// Zero-dependency static site generator.
// Reads site.config.mjs + src/locales/*.json, renders src/templates.mjs into dist/.
// Run:  node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cfg from '../site.config.mjs';
import * as T from '../src/templates.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const defaultLocale = cfg.locales[0];

fs.rmSync(dist, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), dist, { recursive: true });

// Images uploaded straight into public/ (e.g. through GitHub's web upload) are
// also placed where the pages expect them: logos/emblem in /brand, share images in /og.
for (const file of fs.readdirSync(path.join(root, 'public'))) {
  const dir = /^og-.*\.(png|jpe?g)$/.test(file) ? 'og'
    : /^(logo-.*|emblem|apple-touch-icon)\.(png|webp)$/.test(file) ? 'brand' : null;
  if (!dir) continue;
  const target = path.join(dist, dir, file);
  if (!fs.existsSync(target)) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(root, 'public', file), target);
  }
}

const dicts = Object.fromEntries(
  cfg.locales.map((l) => [l.code, JSON.parse(fs.readFileSync(path.join(root, 'src/locales', `${l.code}.json`), 'utf8'))])
);

// Campaign content files: src/locales/campaigns/<slug>/<lang>.json hold { labels, item }.
// They are merged over the main locale file, so each campaign's text can live in its own file.
const campaignsDir = path.join(root, 'src/locales/campaigns');
if (fs.existsSync(campaignsDir)) {
  for (const slug of fs.readdirSync(campaignsDir)) {
    for (const l of cfg.locales) {
      const file = path.join(campaignsDir, slug, `${l.code}.json`);
      if (!fs.existsSync(file)) continue;
      const { labels = {}, item } = JSON.parse(fs.readFileSync(file, 'utf8'));
      const c = (dicts[l.code].campaigns ||= {});
      c.labels = { ...(c.labels || {}), ...labels };
      if (item) (c.items ||= {})[slug] = item;
    }
  }
}

const get = (obj, key) => key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
const missing = {};

function makeCtx(locale) {
  const chain = [];
  for (let l = locale; l; l = cfg.locales.find((x) => x.code === l.fallback)) {
    if (chain.includes(l.code)) break;
    chain.push(l.code);
  }
  if (!chain.includes(defaultLocale.code)) chain.push(defaultLocale.code);

  const lookup = (key) => {
    for (const code of chain) {
      const v = get(dicts[code], key);
      if (v !== undefined) {
        if (code !== locale.code) (missing[locale.code] ||= new Set()).add(key);
        return v;
      }
    }
    return undefined;
  };
  const hrefFor = (l, route = '') => (l.code === defaultLocale.code ? '/' : `/${l.code}/`) + route;
  return {
    locale,
    cfg,
    allLocales: cfg.locales,
    t: (key) => {
      const v = lookup(key);
      if (v === undefined) throw new Error(`Missing translation key "${key}" in every locale`);
      return v;
    },
    tl: (key, optional = false) => {
      const v = lookup(key);
      if (v === undefined && optional) return [];
      if (!Array.isArray(v)) throw new Error(`Expected a list at "${key}"`);
      return v;
    },
    has: (key) => lookup(key) !== undefined,
    href: (route = '') => hrefFor(locale, route),
    hrefFor,
  };
}

const write = (rel, html) => {
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};

const routes = [];
for (const locale of cfg.locales) {
  const pages = [
    ['', (c) => T.home(c)],
    ['about/', (c) => T.about(c)],
    ['campaigns/', (c) => T.campaignsIndex(c)],
    ...T.CAMPAIGNS.map((camp) => [`campaigns/${camp.slug}/`, (c) => T.campaignPage(c, camp)]),
    ['get-involved/', (c) => T.involved(c)],
    ['donate/', (c) => T.donate(c)],
    ['contact/', (c) => T.contact(c)],
    ['accessibility/', (c) => T.accessibility(c)],
  ];
  for (const [route, render] of pages) {
    const ctx = makeCtx(locale);
    ctx.route = route;
    const out = ctx.href(route).replace(/^\//, '') + 'index.html';
    write(out, render(ctx));
    if (locale === defaultLocale) routes.push(route);
  }
}

// 404 (default language)
{
  const ctx = makeCtx(defaultLocale);
  ctx.route = '';
  write('404.html', T.notFound(ctx));
}

// sitemap.xml with hreflang alternates
const hrefFor = (l, r) => cfg.siteUrl + (l.code === defaultLocale.code ? '/' : `/${l.code}/`) + r;
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${cfg.locales
  .flatMap((l) =>
    routes.map(
      (r) => `  <url>
    <loc>${hrefFor(l, r)}</loc>
${cfg.locales.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.code}" href="${hrefFor(a, r)}"/>`).join('\n')}
  </url>`
    )
  )
  .join('\n')}
</urlset>
`;
write('sitemap.xml', sitemap);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${cfg.siteUrl}/sitemap.xml\n`);

// llms.txt — a plain summary for AI assistants
{
  const he = makeCtx(defaultLocale);
  const en = makeCtx(cfg.locales.find((l) => l.code === 'en') || defaultLocale);
  const lines = [
    `# ${en.t('meta.siteName')} (${he.t('meta.siteName')})`,
    '',
    `> ${en.t('meta.description')}`,
    '',
    '## Campaigns',
    ...T.CAMPAIGNS.map((c) => `- [${en.t(`campaigns.items.${c.slug}.title`)}](${cfg.siteUrl}/en/campaigns/${c.slug}/): ${en.t(`campaigns.items.${c.slug}.short`)}`),
    '',
    '## Key pages',
    `- [About](${cfg.siteUrl}/en/about/)`,
    `- [Get involved](${cfg.siteUrl}/en/get-involved/)`,
    `- [Donate](${cfg.siteUrl}/en/donate/)`,
    `- [Contact](${cfg.siteUrl}/en/contact/): ${cfg.contact.email}`,
    '',
    `Languages: ${cfg.locales.map((l) => `${l.name} (${l.code === defaultLocale.code ? '/' : '/' + l.code + '/'})`).join(', ')}`,
    '',
  ];
  write('llms.txt', lines.join('\n'));
}

const pageCount = routes.length * cfg.locales.length + 1;
console.log(`✓ Built ${pageCount} pages in ${cfg.locales.length} languages → dist/`);
for (const [code, keys] of Object.entries(missing)) {
  console.warn(`  ⚠ ${code}: ${keys.size} string(s) fall back to another language, e.g. ${[...keys].slice(0, 3).join(', ')}`);
}
