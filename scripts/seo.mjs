// SEO, social sharing and LLM helpers used by build.mjs.
// No dependencies. Everything adapts to the site's address automatically:
//  - SITE_URL env var wins (set it in Vercel if you ever need to force an address)
//  - otherwise Vercel's production domain (the custom domain once it is connected)
//  - otherwise siteUrl from site.config.mjs
// While the site only lives on *.vercel.app (or on a preview deployment), pages are marked
// noindex so search engines don't index a temporary copy. Connecting the real domain
// in Vercel turns indexing on with the next deploy, with no code change.

export function resolveSiteUrl(cfg) {
  const env = process.env;
  const raw = env.SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) || cfg.siteUrl;
  return raw.replace(/\/+$/, '');
}

export function isIndexable(siteUrl) {
  const env = process.env;
  if (env.SEO_INDEX === '1') return true;
  if (env.SEO_INDEX === '0') return false;
  if (env.VERCEL_ENV && env.VERCEL_ENV !== 'production') return false;
  return !/\.vercel\.app$/.test(new URL(siteUrl).host);
}

const attr = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const pick = (html, re) => (html.match(re) || [])[1] || '';
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

// Better share images for specific pages (designed campaign cards instead of raw photos).
const OG_OVERRIDES = (cfg) => ({
  'campaigns/pigs/': cfg.images.pigTruck,
});

const CRUMB_KEYS = {
  'about/': 'nav.about',
  'campaigns/': 'nav.campaigns',
  'get-involved/': 'nav.involved',
  'donate/': 'nav.donate',
  'contact/': 'nav.contact',
  'accessibility/': 'footer.a11y',
};

/** Adds robots, full Open Graph / Twitter tags, JSON-LD, manifest and LLM links to a rendered page. */
export function enhancePage(html, { ctx, cfg, route, indexable, isNotFound = false, buildDate }) {
  const { locale, t } = ctx;
  const siteUrl = cfg.siteUrl;
  const pageUrl = siteUrl + ctx.href(route);
  const title = unesc(pick(html, /<title>([^<]*)<\/title>/));
  const description = unesc(pick(html, /<meta name="description" content="([^"]*)"/));
  const siteName = t('meta.siteName');

  // Share image
  let ogImage = OG_OVERRIDES(cfg)[route] || unesc(pick(html, /<meta property="og:image" content="([^"]*)"/));
  const isLocalOg = ogImage.startsWith(siteUrl + '/og/');
  ogImage = encodeURI(decodeURI(ogImage));
  html = html.replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${attr(ogImage)}">`);

  const ogAlt = isLocalOg
    ? `${t('home.hero.line1')} ${t('home.hero.line2')} ${t('home.hero.highlight')} · ${siteName}`
    : title;

  const twitterHandle = (cfg.social.find((s) => s.id === 'x')?.url || '').split('/').pop();
  const altLocales = cfg.locales.filter((l) => l.code !== locale.code);

  const tags = [
    `<meta name="robots" content="${indexable && !isNotFound ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, follow'}">`,
    `<meta property="og:image:secure_url" content="${attr(ogImage)}">`,
    `<meta property="og:image:alt" content="${attr(ogAlt)}">`,
    ...(isLocalOg ? ['<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta property="og:image:type" content="image/png">'] : []),
    ...altLocales.map((l) => `<meta property="og:locale:alternate" content="${l.ogLocale}">`),
    `<meta name="twitter:title" content="${attr(title)}">`,
    `<meta name="twitter:description" content="${attr(description)}">`,
    `<meta name="twitter:image" content="${attr(ogImage)}">`,
    `<meta name="twitter:image:alt" content="${attr(ogAlt)}">`,
    ...(twitterHandle ? [`<meta name="twitter:site" content="@${attr(twitterHandle)}">`] : []),
    `<meta name="application-name" content="${attr(siteName)}">`,
    `<meta name="apple-mobile-web-app-title" content="${attr(siteName)}">`,
    `<meta name="format-detection" content="telephone=no">`,
    `<link rel="manifest" href="/site.webmanifest">`,
    `<link rel="alternate" type="text/plain" href="${siteUrl}/llms.txt" title="LLM summary">`,
    `<link rel="preconnect" href="https://pigs.freedom4animals.org" crossorigin>`,
  ];

  // Structured data: one @graph per page
  const orgId = `${siteUrl}/#organization`;
  const siteId = `${siteUrl}/#website`;
  const graph = [
    {
      '@type': ['NGO', 'Organization'],
      '@id': orgId,
      name: siteName,
      alternateName: ['Freedom for Animals', 'חופש לבעלי החיים', 'עמותת חופש לבעלי החיים'],
      url: siteUrl + '/',
      logo: { '@type': 'ImageObject', url: `${siteUrl}/brand/logo-en.png`, width: 480, height: 480 },
      image: `${siteUrl}/og/og-en.png`,
      description: t('meta.description'),
      slogan: `${t('home.hero.line1')} ${t('home.hero.line2')} ${t('home.hero.highlight')}`,
      email: cfg.contact.email,
      telephone: cfg.contact.phoneIntl,
      areaServed: { '@type': 'Country', name: 'Israel' },
      address: { '@type': 'PostalAddress', addressCountry: 'IL' },
      knowsAbout: ['animal rights', 'animal welfare', 'live animal exports', 'live shipments', 'pig farming', 'plant-based diet', 'climate change', 'veganism'],
      contactPoint: [{ '@type': 'ContactPoint', contactType: 'general inquiries', email: cfg.contact.email, telephone: cfg.contact.phoneIntl, availableLanguage: ['Hebrew', 'English'] }],
      sameAs: [...cfg.social.map((s) => s.url), ...Object.values(cfg.campaignSites || {}).map((s) => s.url)],
    },
    {
      '@type': 'WebSite',
      '@id': siteId,
      url: siteUrl + '/',
      name: siteName,
      inLanguage: cfg.locales.map((l) => l.code),
      publisher: { '@id': orgId },
    },
    {
      '@type': route === 'contact/' ? 'ContactPage' : route === 'about/' ? 'AboutPage' : route === 'campaigns/' ? 'CollectionPage' : 'WebPage',
      '@id': pageUrl + '#webpage',
      url: pageUrl,
      name: title,
      description,
      inLanguage: locale.code,
      isPartOf: { '@id': siteId },
      about: { '@id': orgId },
      primaryImageOfPage: { '@type': 'ImageObject', url: ogImage },
      dateModified: buildDate,
      ...(route ? { breadcrumb: { '@id': pageUrl + '#breadcrumb' } } : {}),
    },
  ];

  if (route) {
    const items = [{ name: t('nav.home'), url: siteUrl + ctx.href('') }];
    if (route.startsWith('campaigns/')) items.push({ name: t('nav.campaigns'), url: siteUrl + ctx.href('campaigns/') });
    if (route.startsWith('campaigns/') && route !== 'campaigns/') {
      const slug = route.split('/')[1];
      items.push({ name: t(`campaigns.items.${slug}.title`), url: pageUrl });
    } else if (CRUMB_KEYS[route] && route !== 'campaigns/') {
      items.push({ name: t(CRUMB_KEYS[route]), url: pageUrl });
    }
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': pageUrl + '#breadcrumb',
      itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
    });
  }

  if (route.startsWith('campaigns/') && route !== 'campaigns/') {
    const slug = route.split('/')[1];
    const k = `campaigns.items.${slug}`;
    const site = (cfg.campaignSites || {})[slug];
    graph.push({
      '@type': 'Project',
      '@id': pageUrl + '#campaign',
      name: t(`${k}.title`),
      description: t(`${k}.short`),
      slogan: t(`${k}.tagline`),
      url: pageUrl,
      image: ogImage,
      parentOrganization: { '@id': orgId },
      ...(site ? { sameAs: [site.url, ...(site.social || []).map((s) => s.url)] } : {}),
    });
  }

  if (route === 'donate/') {
    graph.push({
      '@type': 'DonateAction',
      name: t('donate.title'),
      recipient: { '@id': orgId },
      target: { '@type': 'EntryPoint', urlTemplate: cfg.links.donate },
    });
  }

  tags.push(`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`);

  // Remove the older single-object JSON-LD from the home template (now part of the graph)
  html = html.replace(/\n\s*<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"NGO"[\s\S]*?<\/script>/, '');

  return html.replace('</head>', `  ${tags.join('\n  ')}\n</head>`);
}

/** robots.txt: welcomes search engines, social previews and AI assistants. */
export function robotsTxt(siteUrl, indexable) {
  const ai = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot'];
  return [
    indexable ? '# Freedom for Animals — search engines and AI assistants are welcome.' : '# Temporary address: pages carry noindex until the real domain is connected.',
    'User-agent: *',
    'Allow: /',
    '',
    ...ai.flatMap((bot) => [`User-agent: ${bot}`, 'Allow: /', '']),
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');
}

export function webManifest(cfg, dict) {
  const l = cfg.locales[0];
  return JSON.stringify(
    {
      name: dict.meta.siteName,
      short_name: dict.meta.siteName,
      description: dict.meta.description,
      lang: l.code,
      dir: l.dir,
      start_url: '/',
      scope: '/',
      display: 'standalone',
      background_color: '#FAF7F1',
      theme_color: '#0C1510',
      icons: [
        { src: '/favicon.png', sizes: '48x48', type: 'image/png' },
        { src: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
        { src: '/brand/logo-he.png', sizes: '480x480', type: 'image/png', purpose: 'any' },
      ],
    },
    null,
    2
  );
}

// ───────────── LLM files ─────────────
const md = (s) => String(s).replace(/\u2060/g, '');

function campaignMarkdown(ctx, cfg, slug, siteUrl) {
  const { t, tl, has } = ctx;
  const k = `campaigns.items.${slug}`;
  const L = (x) => (has(`campaigns.labels.${x}`) ? t(`campaigns.labels.${x}`) : x);
  const out = [`### ${md(t(`${k}.title`))}`, '', `URL: ${siteUrl}${ctx.href(`campaigns/${slug}/`)}`, '', `*${md(t(`${k}.tagline`))}*`, '', md(t(`${k}.intro`)), ''];
  const facts = tl(`${k}.facts`, true);
  if (facts.length) out.push(`**${md(L('facts'))}:**`, ...facts.map((f) => `- ${md(f.value)}: ${md(f.label)}`), '');
  out.push(`**${md(L('problem'))}:**`, ...tl(`${k}.problem`).map((p) => md(p)), '');
  out.push(`**${md(L('action'))}:**`, ...tl(`${k}.action`).map((p) => `- ${md(p)}`), '');
  const inv = tl(`${k}.investigations`, true);
  if (inv.length) out.push(`**${md(L('investigations'))}:**`, ...inv.map((v) => `- ${md(v.when)}: ${md(v.title)}. ${md(v.text)}${v.video ? ` (${v.video})` : ''}`), '');
  const wins = tl(`${k}.wins`, true);
  if (wins.length) out.push(`**${md(L('wins'))}:**`, ...wins.map((w) => `- ${md(w)}`), '');
  out.push(`**${md(L('you'))}:**`, ...tl(`${k}.you`).map((p) => `- ${md(p)}`), '');
  const site = (cfg.campaignSites || {})[slug];
  if (site) out.push(`Campaign website: ${site.url}`, '');
  return out.join('\n');
}

export function llmsTxt({ cfg, ctxFor, campaigns, siteUrl }) {
  const he = ctxFor('he');
  const en = ctxFor('en') || he;
  const page = (c, r) => siteUrl + c.href(r);
  return [
    `# ${en.t('meta.siteName')} (${he.t('meta.siteName')})`,
    '',
    `> ${en.t('meta.description')}`,
    '',
    `Freedom for Animals is a registered Israeli nonprofit (amuta). Its approach rests on love, compassion, nonviolence and truth. It works through field investigations, legislation and lobbying (including at the UN), and education. Donations from Israeli taxpayers qualify for a tax credit under Section 46.`,
    '',
    '## Key facts',
    ...en.tl('home.stats.items').map((s) => `- ${s.value}: ${s.label}`),
    '',
    '## Campaigns',
    ...campaigns.map((c) => `- [${en.t(`campaigns.items.${c.slug}.title`)}](${page(en, `campaigns/${c.slug}/`)}): ${en.t(`campaigns.items.${c.slug}.short`)}`),
    '',
    '## Pages',
    `- [Home](${page(en, '')})`,
    `- [About](${page(en, 'about/')})`,
    `- [Get involved](${page(en, 'get-involved/')})`,
    `- [Donate](${page(en, 'donate/')})`,
    `- [Contact](${page(en, 'contact/')}): ${cfg.contact.email}, ${cfg.contact.phone}`,
    '',
    '## Languages',
    ...cfg.locales.map((l) => `- ${l.name}: ${siteUrl}${l.code === cfg.locales[0].code ? '/' : `/${l.code}/`}`),
    '',
    '## Social channels',
    ...cfg.social.map((s) => `- ${s.label}: ${s.url}`),
    '',
    '## Optional',
    `- [Full text of the site in English and Hebrew](${siteUrl}/llms-full.txt)`,
    '',
  ].join('\n');
}

export function llmsFullTxt({ cfg, ctxFor, campaigns, siteUrl }) {
  const sections = [];
  for (const code of ['en', 'he']) {
    const c = ctxFor(code);
    if (!c) continue;
    const { t, tl } = c;
    sections.push(
      `# ${md(t('meta.siteName'))} — ${c.locale.name}`,
      '',
      md(t('meta.description')),
      '',
      `## ${md(t('home.mission.label'))}`,
      '',
      md(t('home.mission.title')),
      '',
      md(t('home.mission.text')),
      '',
      ...tl('about.story.paras').map(md).flatMap((p) => [p, '']),
      `## ${md(t('home.stats.title'))}`,
      ...tl('home.stats.items').map((s) => `- ${md(s.value)}: ${md(s.label)}`),
      '',
      `## ${md(t('home.approach.title'))}`,
      ...tl('home.approach.items').map((a) => `- **${md(a.title)}**: ${md(a.text)}`),
      '',
      `## ${md(t('home.wins.title'))}`,
      ...tl('home.wins.items').map((w) => `- ${md(w.when)}: ${md(w.title)}. ${md(w.text)}`),
      '',
      `## ${md(t('nav.campaigns'))}`,
      '',
      ...campaigns.map((cp) => campaignMarkdown(c, cfg, cp.slug, siteUrl)),
      `## ${md(t('donate.label'))}`,
      '',
      md(t('donate.text')),
      '',
      md(t('common.section46')),
      '',
      `${siteUrl}${c.href('donate/')}`,
      '',
      `## ${md(t('nav.contact'))}`,
      '',
      `- ${cfg.contact.email}`,
      `- ${cfg.contact.phone}`,
      ...cfg.social.map((s) => `- ${s.label}: ${s.url}`),
      '',
      '---',
      ''
    );
  }
  return sections.join('\n');
}
