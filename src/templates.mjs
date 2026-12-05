// Page templates. Each page is a function of (ctx) → HTML string.
// ctx = { locale, t, href, cfg, route, icons }
import { social as socialIcons } from './icons.mjs';

export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ext = (label) => `target="_blank" rel="noopener" aria-label="${esc(label)}"`;

// Simple inline icons
const I = {
  arrow: '<svg class="ico ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  heart: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.1 4.6 2.7 1-1.6 2.5-2.7 4.6-2.7 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z" fill="currentColor"/></svg>',
  globe: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.8 12h18.4M12 2.8c2.6 2.6 3.8 5.8 3.8 9.2s-1.2 6.6-3.8 9.2c-2.6-2.6-3.8-5.8-3.8-9.2S9.4 5.4 12 2.8z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  menu: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  close: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  check: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mail: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 6l8.5 7 8.5-7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  phone: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3h3l1.6 4.4-2.1 1.4a12 12 0 006.1 6.1l1.4-2.1L21 14.4v3c0 1.4-1.2 2.6-2.6 2.6C10 20 4 14 4 5.6 4 4.2 5.2 3 6.6 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  doc: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z M14 3v4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
};

// Brush-stroke underline (echoes the heart stroke in the logo)
const brush = '<svg class="brush" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 28C70 12 150 8 220 12s120 10 176 4" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round"/><path d="M30 34c80-10 170-12 300-8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity=".55"/></svg>';

// Photo with a designed fallback if the image can't load
const photo = (src, alt = '', cls = '', loading = 'lazy') =>
  `<figure class="photo ${cls}"><img src="${esc(encodeURI(src))}" alt="${esc(alt)}" loading="${loading}" decoding="async" onerror="this.parentNode.classList.add('is-missing');this.remove()"><span class="photo-fallback" aria-hidden="true"></span></figure>`;

export const CAMPAIGNS = [
  { slug: 'pigs', img: 'pigHero', theme: 'blush', link: 'pigsCampaign' },
  { slug: 'live-shipments', img: 'shipments', invImg: 'shipmentsInv', theme: 'rust', link: 'livePetition' },
  { slug: 'free-sea', img: 'beach', theme: 'sea', link: 'petitions' },
  { slug: 'food-for-climate', img: 'climate', theme: 'leaf', link: 'veganGuide' },
];

const socialList = (cfg, cls = '', list = cfg.social) =>
  `<ul class="social ${cls}">${list
    .map((s) => `<li><a href="${esc(s.url)}" ${ext(s.label)}>${socialIcons[s.id] || ''}</a></li>`)
    .join('')}</ul>`;

// ───────────────────────── Layout ─────────────────────────
export function layout(ctx, { title, description, body, pageClass = '', image }) {
  const { locale, t, href, cfg, route, allLocales } = ctx;
  const siteName = t('meta.siteName');
  const fullTitle = title ? `${title} · ${siteName}` : `${siteName} — ${t('home.hero.line1')} ${t('home.hero.line2')} ${t('home.hero.highlight')}`;
  const desc = description || t('meta.description');
  const url = cfg.siteUrl + href(route);
  const ogImage = image || cfg.siteUrl + `/og/og-${locale.code}.png`;
  const logo = cfg.logos[locale.code] || cfg.logos.default;

  const nav = [
    ['about/', 'nav.about'],
    ['campaigns/', 'nav.campaigns'],
    ['get-involved/', 'nav.involved'],
    ['contact/', 'nav.contact'],
  ];
  const isActive = (r) => (route.startsWith(r) ? ' aria-current="page"' : '');

  const langLinks = allLocales
    .map(
      (l) =>
        `<li><a href="${ctx.hrefFor(l, route)}" hreflang="${l.code}" lang="${l.code}"${l.code === locale.code ? ' aria-current="true"' : ''}>${esc(l.name)}</a></li>`
    )
    .join('');

  const alternates = allLocales
    .map((l) => `<link rel="alternate" hreflang="${l.code}" href="${cfg.siteUrl}${ctx.hrefFor(l, route)}">`)
    .join('\n  ');

  return `<!DOCTYPE html>
<html lang="${locale.code}" dir="${locale.dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="theme-color" content="#0C1510">
  <link rel="canonical" href="${url}">
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="${cfg.siteUrl}${ctx.hrefFor(allLocales[0], route)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(siteName)}">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${esc(encodeURI(ogImage))}">
  <meta property="og:locale" content="${locale.ogLocale}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.png" type="image/png">
  <link rel="apple-touch-icon" href="/brand/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:ital,wght@0,400;0,500;0,700;0,800;0,900;1,800&display=swap">
  <link rel="stylesheet" href="/assets/styles.css">
  <link rel="stylesheet" href="/assets/campaign.css">
  <script src="/config.js" defer></script>
  <script src="/assets/main.js" defer></script>
</head>
<body class="${pageClass}">
  <a class="skip" href="#main">${esc(t('nav.skip'))}</a>
  <header class="site-header" data-header>
    <div class="wrap header-inner">
      <a class="brand" href="${href('')}" aria-label="${esc(siteName)} — ${esc(t('nav.home'))}">
        <img src="${logo}" alt="" width="52" height="52">
        <span class="brand-name">${esc(siteName)}</span>
      </a>
      <nav class="main-nav" aria-label="${esc(t('nav.menu'))}">
        <ul>${nav.map(([r, k]) => `<li><a href="${href(r)}"${isActive(r)}>${esc(t(k))}</a></li>`).join('')}</ul>
      </nav>
      <div class="header-actions">
        <details class="lang">
          <summary aria-label="${esc(t('nav.language'))}">${I.globe}<span>${esc(locale.short)}</span></summary>
          <ul>${langLinks}</ul>
        </details>
        <a class="btn btn-lime btn-sm" href="${href('donate/')}">${I.heart}<span>${esc(t('nav.donate'))}</span></a>
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-nav" data-menu-open>${I.menu}<span class="sr">${esc(t('nav.menu'))}</span></button>
      </div>
    </div>
  </header>

  <div class="mobile-nav" id="mobile-nav" hidden data-mobile-nav>
    <div class="mobile-nav-top">
      <img src="${logo}" alt="" width="56" height="56">
      <button class="menu-btn" type="button" data-menu-close>${I.close}<span class="sr">${esc(t('nav.close'))}</span></button>
    </div>
    <ul class="mobile-links">
      <li><a href="${href('')}">${esc(t('nav.home'))}</a></li>
      ${nav.map(([r, k]) => `<li><a href="${href(r)}">${esc(t(k))}</a></li>`).join('')}
      <li><a href="${href('donate/')}" class="is-donate">${esc(t('nav.donate'))}</a></li>
    </ul>
    <ul class="mobile-langs">${langLinks}</ul>
    ${socialList(cfg, 'social-light')}
  </div>

  <main id="main">
${body}
  </main>

  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div class="footer-brand">
        <img src="${logo}" alt="${esc(siteName)}" width="120" height="120" loading="lazy">
        <p>${esc(t('footer.about'))}</p>
        ${socialList(cfg, 'social-light')}
      </div>
      <div>
        <h2 class="footer-h">${esc(t('footer.explore'))}</h2>
        <ul class="footer-links">
          ${nav.map(([r, k]) => `<li><a href="${href(r)}">${esc(t(k))}</a></li>`).join('')}
          <li><a href="${href('donate/')}">${esc(t('nav.donate'))}</a></li>
        </ul>
      </div>
      <div>
        <h2 class="footer-h">${esc(t('nav.campaigns'))}</h2>
        <ul class="footer-links">
          ${CAMPAIGNS.map((c) => `<li><a href="${href('campaigns/' + c.slug + '/')}">${esc(t(`campaigns.items.${c.slug}.title`))}</a></li>`).join('')}
        </ul>
      </div>
      <div>
        <h2 class="footer-h">${esc(t('nav.contact'))}</h2>
        <ul class="footer-links">
          <li><a href="mailto:${cfg.contact.email}">${I.mail}<span dir="ltr">${cfg.contact.email}</span></a></li>
          <li><a href="tel:${cfg.contact.phoneIntl}">${I.phone}<span dir="ltr">${cfg.contact.phone}</span></a></li>
        </ul>
        <p class="footer-46">${esc(t('common.section46'))}</p>
      </div>
    </div>
    <div class="wrap footer-bottom">
      <span>© ${new Date().getFullYear()} ${esc(t('footer.rights'))}</span>
      <a href="${href('accessibility/')}">${esc(t('footer.a11y'))}</a>
      <ul class="footer-langs">${langLinks}</ul>
    </div>
    <div class="footer-mega" aria-hidden="true">${esc(t('home.hero.line1'))}</div>
  </footer>
</body>
</html>`;
}

// ───────────────────────── Shared blocks ─────────────────────────
const sectionHead = (label, title, text = '', cls = '') => `
      <header class="sec-head ${cls}">
        <p class="label">${esc(label)}</p>
        <h2 class="h2">${esc(title)}</h2>
        ${text ? `<p class="lede">${esc(text)}</p>` : ''}
      </header>`;

const campaignCard = (ctx, c, i) => {
  const { t, href, cfg } = ctx;
  const k = `campaigns.items.${c.slug}`;
  return `
        <a class="camp-card theme-${c.theme} reveal" href="${href('campaigns/' + c.slug + '/')}" style="--d:${i * 80}ms">
          ${photo(cfg.images[c.img], '', 'camp-photo')}
          <span class="camp-status">${esc(t(k + '.status'))}</span>
          <span class="camp-body">
            <span class="camp-num">0${i + 1}</span>
            <span class="camp-title">${esc(t(k + '.title'))}</span>
            <span class="camp-short">${esc(t(k + '.short'))}</span>
            <span class="camp-more">${esc(t('common.learnMore'))} ${I.arrow}</span>
          </span>
        </a>`;
};

const newsletter = (ctx) => {
  const { t } = ctx;
  return `
    <section class="newsletter" aria-labelledby="nl-title">
      <div class="wrap nl-inner">
        <div>
          <h2 id="nl-title" class="h2">${esc(t('home.newsletter.title'))}</h2>
          <p class="lede">${esc(t('home.newsletter.text'))}</p>
        </div>
        <form class="nl-form" data-form="newsletter" data-success="${esc(t('home.newsletter.success'))}" data-error="${esc(t('common.error'))}" data-sending="${esc(t('common.sending'))}">
          <label class="sr" for="nl-email">${esc(t('home.newsletter.placeholder'))}</label>
          <input id="nl-email" name="email" type="email" required placeholder="${esc(t('home.newsletter.placeholder'))}" autocomplete="email" dir="auto">
          <button class="btn btn-ink" type="submit">${esc(t('home.newsletter.cta'))} ${I.arrow}</button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>`;
};

const pageHero = (label, title, text, cls = '') => `
    <section class="page-hero ${cls}">
      <div class="wrap">
        <p class="label">${esc(label)}</p>
        <h1 class="h1">${esc(title)}</h1>
        ${text ? `<p class="lede lede-lg">${esc(text)}</p>` : ''}
      </div>
    </section>`;

// ───────────────────────── Pages ─────────────────────────
export function home(ctx) {
  const { t, href, cfg, tl } = ctx;
  const ticker = tl('home.ticker');
  const tickerHtml = ticker.map((s) => `<span>${esc(s)}</span><span class="tick-dot" aria-hidden="true">✦</span>`).join('');
  const stats = tl('home.stats.items');
  const approach = tl('home.approach.items');
  const approachImgs = ['investigations', 'legislation', 'education'];
  const wins = tl('home.wins.items');
  const involve = tl('home.involve.items');
  const involveLinks = [href('donate/'), href('get-involved/') + '#join', cfg.links.petitions, cfg.links.veganGuide];

  const body = `
    <section class="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <p class="eyebrow reveal">${esc(t('home.hero.eyebrow'))}</p>
          <h1 class="display">
            <span class="reveal" style="--d:60ms">${esc(t('home.hero.line1'))}</span>
            <span class="reveal" style="--d:140ms">${esc(t('home.hero.line2'))}</span>
            <span class="hl-line reveal" style="--d:220ms"><span class="hl">${esc(t('home.hero.highlight'))}</span>${brush}</span>
          </h1>
          <p class="lede lede-lg reveal" style="--d:300ms">${esc(t('home.hero.sub'))}</p>
          <div class="cta-row reveal" style="--d:380ms">
            <a class="btn btn-ink btn-lg" href="${href('get-involved/')}">${esc(t('home.hero.ctaPrimary'))} ${I.arrow}</a>
            <a class="btn btn-ghost btn-lg" href="${href('campaigns/')}">${esc(t('home.hero.ctaSecondary'))}</a>
          </div>
        </div>
        <div class="hero-art reveal" style="--d:200ms">
          ${photo(cfg.images.pigHero, t('home.spotlight.quote'), 'hero-photo', 'eager')}
          <img class="hero-emblem" src="/brand/emblem.png" alt="" width="280" height="275">
          <div class="spin-badge" aria-hidden="true">
            <svg viewBox="0 0 200 200" direction="ltr"><defs><path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>
              <text><textPath href="#circ" textLength="486" lengthAdjust="spacing">FREEDOM ✦ FOR ✦ ANIMALS ✦ FREEDOM ✦ FOR ✦ ANIMALS ✦</textPath></text></svg>
            <span>${I.heart}</span>
          </div>
          <p class="hero-caption">${esc(t('home.spotlight.quote'))}</p>
        </div>
      </div>
    </section>

    <div class="ticker" aria-label="${esc(t('home.wins.label'))}">
      <div class="ticker-track"><div class="ticker-row">${tickerHtml}</div><div class="ticker-row" aria-hidden="true">${tickerHtml}</div></div>
    </div>

    <section class="spotlight" aria-labelledby="spot-title">
      <div class="spot-media">
        ${photo(cfg.images.pigTruck, t('home.spotlight.quote'), 'spot-photo')}
      </div>
      <div class="wrap spot-inner">
        <div class="spot-copy">
          <p class="badge-new reveal"><span class="pulse" aria-hidden="true"></span>${esc(t('common.newCampaign'))} · ${esc(t('home.spotlight.kicker'))}</p>
          <p class="spot-quote reveal">${esc(t('home.spotlight.quote'))}</p>
          <h2 id="spot-title" class="display display-sm reveal">${esc(t('home.spotlight.title'))}</h2>
          <p class="lede reveal">${esc(t('home.spotlight.text'))}</p>
          <div class="cta-row reveal">
            <a class="btn btn-blush btn-lg" href="${cfg.links.pigsCampaign}" ${ext(t('home.spotlight.cta') + ' ' + t('common.opensNew'))}>${I.heart} ${esc(t('home.spotlight.cta'))}</a>
            <a class="btn btn-ghost-light btn-lg" href="${href('campaigns/pigs/')}">${esc(t('home.spotlight.secondary'))} ${I.arrow}</a>
          </div>
        </div>
      </div>
    </section>

    <section class="mission">
      <div class="wrap mission-grid">
        <div>
          <p class="label">${esc(t('home.mission.label'))}</p>
          <h2 class="statement reveal">${esc(t('home.mission.title'))}</h2>
        </div>
        <div class="mission-text reveal">
          <p class="lede">${esc(t('home.mission.text'))}</p>
          <a class="link-arrow" href="${href('about/')}">${esc(t('home.mission.cta'))} ${I.arrow}</a>
        </div>
      </div>
    </section>

    <section class="stats" aria-labelledby="stats-title">
      <div class="wrap">
        <header class="sec-head">
          <p class="label">${esc(t('home.stats.label'))}</p>
          <h2 id="stats-title" class="h2">${esc(t('home.stats.title'))}</h2>
        </header>
        <ul class="stats-grid">
          ${stats.map((s, i) => `<li class="stat reveal" style="--d:${i * 70}ms"><span class="stat-value" data-count="${esc(s.value)}" dir="ltr">${esc(s.value)}</span><span class="stat-label">${esc(s.label)}</span></li>`).join('')}
        </ul>
      </div>
    </section>

    <section class="campaigns-sec">
      <div class="wrap">
        <div class="sec-head-row">
          ${sectionHead(t('home.campaigns.label'), t('home.campaigns.title'), t('home.campaigns.text'))}
          <a class="link-arrow" href="${href('campaigns/')}">${esc(t('common.allCampaigns'))} ${I.arrow}</a>
        </div>
        <div class="camp-grid">${CAMPAIGNS.map((c, i) => campaignCard(ctx, c, i)).join('')}</div>
      </div>
    </section>

    <section class="approach">
      <div class="wrap">
        ${sectionHead(t('home.approach.label'), t('home.approach.title'))}
        <ol class="approach-list">
          ${approach
            .map(
              (a, i) => `<li class="approach-item reveal" style="--d:${i * 90}ms">
            ${photo(cfg.images[approachImgs[i]], '', 'approach-photo')}
            <span class="approach-num">0${i + 1}</span>
            <h3 class="h3">${esc(a.title)}</h3>
            <p>${esc(a.text)}</p>
          </li>`
            )
            .join('')}
        </ol>
      </div>
    </section>

    <section class="wins" aria-labelledby="wins-title">
      <div class="wrap">
        <header class="sec-head">
          <p class="label">${esc(t('home.wins.label'))}</p>
          <h2 id="wins-title" class="h2">${esc(t('home.wins.title'))}</h2>
        </header>
      </div>
      <ol class="wins-track" tabindex="0" aria-labelledby="wins-title">
        ${wins.map((w, i) => `<li class="win reveal" style="--d:${i * 60}ms"><span class="win-when">${esc(w.when)}</span><h3 class="win-title">${esc(w.title)}</h3><p>${esc(w.text)}</p><span class="win-check">${I.check}</span></li>`).join('')}
      </ol>
    </section>

    <section class="involve">
      <div class="wrap">
        ${sectionHead(t('home.involve.label'), t('home.involve.title'))}
        <div class="involve-grid">
          ${involve
            .map((it, i) => {
              const extLink = i >= 2;
              return `<a class="involve-tile tile-${i + 1} reveal" style="--d:${i * 70}ms" href="${involveLinks[i]}" ${extLink ? 'target="_blank" rel="noopener"' : ''}>
            <span class="tile-title">${esc(it.title)}</span>
            <span class="tile-text">${esc(it.text)}</span>
            <span class="tile-cta">${esc(it.cta)} ${I.arrow}</span>
          </a>`;
            })
            .join('')}
        </div>
      </div>
    </section>

    ${newsletter(ctx)}

    <section class="social-band">
      <div class="wrap social-inner">
        <div>
          <h2 class="h2">${esc(t('home.social.title'))}</h2>
          <p class="lede">${esc(t('home.social.text'))}</p>
        </div>
        ${socialList(cfg, 'social-xl')}
      </div>
    </section>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: t('meta.siteName'),
    alternateName: ['Freedom for Animals', 'חופש לבעלי החיים'],
    url: cfg.siteUrl,
    logo: cfg.siteUrl + '/brand/logo-en.png',
    email: cfg.contact.email,
    telephone: cfg.contact.phoneIntl,
    areaServed: 'IL',
    sameAs: cfg.social.map((s) => s.url),
  };

  return layout(ctx, {
    body: body + `\n    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
    pageClass: 'page-home',
  });
}

export function campaignsIndex(ctx) {
  const { t } = ctx;
  const body = `
    ${pageHero(t('campaigns.index.label'), t('campaigns.index.title'), t('campaigns.index.text'))}
    <section class="campaigns-sec campaigns-sec-page">
      <div class="wrap">
        <div class="camp-grid camp-grid-2">${CAMPAIGNS.map((c, i) => campaignCard(ctx, c, i)).join('')}</div>
      </div>
    </section>
    ${newsletter(ctx)}`;
  return layout(ctx, { title: t('nav.campaigns'), description: t('campaigns.index.text'), body });
}

export function campaignPage(ctx, c) {
  const { t, tl, href, cfg } = ctx;
  const k = `campaigns.items.${c.slug}`;
  const L = (x) => t('campaigns.labels.' + x);
  const wins = tl(k + '.wins', true);
  const site = (cfg.campaignSites || {})[c.slug];
  const hasSecondary = site && ctx.has(k + '.ctaSecondary');
  const primaryHref = c.slug === 'pigs' ? cfg.links.pigsCampaign : cfg.links[c.link];
  const facts = tl(k + '.facts', true);
  const investigations = tl(k + '.investigations', true);
  const others = CAMPAIGNS.filter((o) => o.slug !== c.slug);

  const body = `
    <section class="camp-hero theme-${c.theme}">
      ${photo(cfg.images[c.img], '', 'camp-hero-photo', 'eager')}
      <div class="wrap camp-hero-inner">
        <a class="back-link" href="${href('campaigns/')}">${I.arrow}<span>${esc(t('common.backToCampaigns'))}</span></a>
        <p class="camp-status camp-status-inline">${esc(t(k + '.status'))}</p>
        <h1 class="display display-md">${esc(t(k + '.title'))}</h1>
        <p class="camp-tagline">${esc(t(k + '.tagline'))}</p>
      </div>
    </section>

    <section class="camp-intro">
      <div class="wrap camp-intro-grid">
        <p class="statement statement-sm reveal">${esc(t(k + '.intro'))}</p>
        <div class="camp-cta-card theme-${c.theme} reveal">
          <a class="btn btn-ink btn-lg btn-block" href="${primaryHref}" target="_blank" rel="noopener">${c.slug === 'pigs' ? I.heart : ''} ${esc(t(k + '.cta'))} ${I.arrow}</a>
          <a class="btn btn-ghost btn-lg btn-block" href="${href('donate/')}">${esc(t('common.donateNow'))}</a>
          ${hasSecondary ? `<a class="link-arrow" href="${site.url}" target="_blank" rel="noopener">${esc(t(k + '.ctaSecondary'))} ${I.arrow}</a>` : ''}
        </div>
      </div>
    </section>

    ${
      facts.length
        ? `<section class="camp-facts theme-${c.theme}">
      <div class="wrap">
        <h2 class="label">${esc(L('facts'))}</h2>
        <ul class="camp-facts-grid">${facts.map((f, i) => `<li class="reveal" style="--d:${i * 70}ms"><span class="fact-value">${esc(f.value)}</span><span class="fact-label">${esc(f.label)}</span></li>`).join('')}</ul>
      </div>
    </section>`
        : ''
    }

    <section class="camp-detail">
      <div class="wrap camp-cols">
        <article class="camp-col reveal">
          <h2 class="label">${esc(L('problem'))}</h2>
          ${tl(k + '.problem').map((p) => `<p class="lede">${esc(p)}</p>`).join('')}
        </article>
        <article class="camp-col reveal">
          <h2 class="label">${esc(L('action'))}</h2>
          <ul class="check-list">${tl(k + '.action').map((p) => `<li>${I.check}<span>${esc(p)}</span></li>`).join('')}</ul>
        </article>
        <article class="camp-col camp-col-you theme-${c.theme} reveal">
          <h2 class="label">${esc(L('you'))}</h2>
          <ol class="num-list">${tl(k + '.you').map((p) => `<li><span>${esc(p)}</span></li>`).join('')}</ol>
          ${site && site.volunteer ? `<a class="btn btn-lime btn-block" href="${site.volunteer}" target="_blank" rel="noopener">${esc(t('campaigns.labels.volunteer'))} ${I.arrow}</a>` : ''}
          ${site && site.social ? `<p class="camp-follow">${esc(L('follow'))}</p>${socialList(cfg, 'social-light', site.social)}` : ''}
        </article>
      </div>
    </section>

    ${
      investigations.length
        ? `<section class="camp-inv">
      <div class="wrap camp-inv-grid">
        <div class="camp-inv-media reveal">${photo(cfg.images[c.invImg] || cfg.images[c.img], '', 'camp-inv-photo')}</div>
        <div>
          <h2 class="h2">${esc(L('investigations'))}</h2>
          <ol class="inv-list">${investigations
            .map(
              (v, i) => `<li class="reveal" style="--d:${i * 80}ms"><span class="win-when">${esc(v.when)}</span><h3 class="h3">${esc(v.title)}</h3><p>${esc(v.text)}</p>${v.video ? `<a class="link-arrow" href="${esc(v.video)}" target="_blank" rel="noopener">${esc(L('watch'))} ${I.arrow}</a>` : ''}</li>`
            )
            .join('')}</ol>
        </div>
      </div>
    </section>`
        : ''
    }

    ${
      wins.length
        ? `<section class="camp-wins">
      <div class="wrap">
        <h2 class="h2">${esc(L('wins'))}</h2>
        <ul class="camp-wins-list">${wins.map((w, i) => `<li class="reveal" style="--d:${i * 80}ms">${I.check}<span>${esc(w)}</span></li>`).join('')}</ul>
      </div>
    </section>`
        : ''
    }

    ${
      ctx.has(k + '.credit')
        ? `<p class="wrap camp-credit">${esc(t(k + '.credit'))}${site ? ` <a href="${site.url}" target="_blank" rel="noopener" dir="ltr">${esc(site.url.replace(/^https?:\/\/(www\.)?/, ''))}</a>` : ''}</p>`
        : ''
    }

    <section class="campaigns-sec campaigns-more">
      <div class="wrap">
        <h2 class="h2">${esc(t('common.allCampaigns'))}</h2>
        <div class="camp-grid camp-grid-3">${others.map((o) => campaignCard(ctx, o, CAMPAIGNS.indexOf(o))).join('')}</div>
      </div>
    </section>
    ${newsletter(ctx)}`;
  return layout(ctx, {
    title: t(k + '.title'),
    description: t(k + '.short') + ' ' + t(k + '.intro'),
    body,
    pageClass: 'page-campaign',
    image: cfg.images[c.img],
  });
}

export function about(ctx) {
  const { t, tl, cfg } = ctx;
  const values = tl('about.values.items');
  const body = `
    ${pageHero(t('about.label'), t('about.title'), t('about.text'), 'page-hero-emblem')}
    <section class="story">
      <div class="wrap story-grid">
        <h2 class="h2">${esc(t('about.story.title'))}</h2>
        <div class="story-text">${tl('about.story.paras').map((p, i) => `<p class="${i === 0 ? 'lede lede-lg' : 'lede'} reveal">${esc(p)}</p>`).join('')}</div>
      </div>
    </section>
    <section class="values">
      <div class="wrap">
        <h2 class="h2">${esc(t('about.values.title'))}</h2>
        <ul class="values-grid">${values.map((v, i) => `<li class="value reveal" style="--d:${i * 80}ms"><span class="value-word">${esc(v.title)}</span><span>${esc(v.text)}</span></li>`).join('')}</ul>
      </div>
    </section>
    <section class="approach approach-compact">
      <div class="wrap">
        ${sectionHead(t('home.approach.label'), t('home.approach.title'))}
        <ol class="approach-list">
          ${tl('home.approach.items').map((a, i) => `<li class="approach-item reveal" style="--d:${i * 90}ms">${photo(cfg.images[['investigations', 'legislation', 'education'][i]], '', 'approach-photo')}<span class="approach-num">0${i + 1}</span><h3 class="h3">${esc(a.title)}</h3><p>${esc(a.text)}</p></li>`).join('')}
        </ol>
      </div>
    </section>
    <section class="about-split">
      <div class="wrap about-split-grid">
        <div class="panel panel-green reveal">
          <h2 class="h3">${esc(t('about.partners.title'))}</h2>
          <p>${esc(t('about.partners.text'))}</p>
          <a class="link-arrow" href="${cfg.links.wfa}" target="_blank" rel="noopener">World Federation for Animals ${I.arrow}</a>
        </div>
        <div class="panel panel-cream reveal">
          <h2 class="h3">${esc(t('about.reports.title'))}</h2>
          <p>${esc(t('about.reports.text'))}</p>
          <ul class="report-list">
            <li><a href="${cfg.links.report2023}" target="_blank" rel="noopener">${I.doc}<span>${esc(t('about.reports.y2023'))}</span></a></li>
            <li><a href="${cfg.links.report2022}" target="_blank" rel="noopener">${I.doc}<span>${esc(t('about.reports.y2022'))}</span></a></li>
          </ul>
        </div>
      </div>
    </section>
    ${newsletter(ctx)}`;
  return layout(ctx, { title: t('nav.about'), description: t('about.text'), body });
}

const field = (id, label, type = 'text', extra = '') => `
          <div class="field">
            <label for="${id}">${esc(label)}</label>
            ${type === 'textarea' ? `<textarea id="${id}" name="${id}" rows="5" dir="auto" ${extra}></textarea>` : `<input id="${id}" name="${id}" type="${type}" dir="auto" ${extra}>`}
          </div>`;

const formAttrs = (ctx, kind) =>
  `data-form="${kind}" data-success="${esc(ctx.t('common.sent'))}" data-error="${esc(ctx.t('common.error'))}" data-sending="${esc(ctx.t('common.sending'))}"`;

export function involved(ctx) {
  const { t, tl, href, cfg } = ctx;
  const ways = tl('involved.ways');
  const wayHref = { volunteer: '#join', petitions: cfg.links.petitions, vegan: cfg.links.veganGuide, share: '#follow' };
  const f = (x) => t('involved.form.' + x);
  const body = `
    ${pageHero(t('involved.label'), t('involved.title'), t('involved.text'), 'page-hero-green')}
    <section class="ways">
      <div class="wrap ways-grid">
        ${ways
          .map((w, i) => {
            const u = wayHref[w.id];
            const isExt = u.startsWith('http');
            return `<a class="way reveal tile-${i + 1}" style="--d:${i * 70}ms" href="${u}" ${isExt ? 'target="_blank" rel="noopener"' : ''}>
          <span class="way-num">0${i + 1}</span>
          <span class="tile-title">${esc(w.title)}</span>
          <span class="tile-text">${esc(w.text)}</span>
          <span class="tile-cta">${esc(w.cta)} ${I.arrow}</span>
        </a>`;
          })
          .join('')}
      </div>
    </section>
    <section class="form-sec" id="join">
      <div class="wrap form-grid">
        <div>
          <h2 class="h2">${esc(f('title'))}</h2>
          <p class="lede">${esc(f('text'))}</p>
          <img class="form-emblem" src="/brand/emblem.png" alt="" width="280" height="275" loading="lazy">
        </div>
        <form class="card-form" ${formAttrs(ctx, 'volunteer')}>
          <input type="hidden" name="subject" value="Volunteer sign-up (${ctx.locale.code})">
          ${field('name', f('name'), 'text', 'required autocomplete="name"')}
          <div class="field-row">
            ${field('email', f('email'), 'email', 'required autocomplete="email"')}
            ${field('phone', f('phone'), 'tel', 'autocomplete="tel"')}
          </div>
          <fieldset class="field chips">
            <legend>${esc(f('interest'))}</legend>
            ${tl('involved.form.interests').map((x, i) => `<label class="chip"><input type="checkbox" name="interest" value="${esc(x)}"><span>${esc(x)}</span></label>`).join('')}
          </fieldset>
          ${field('message', f('message'), 'textarea')}
          <button class="btn btn-ink btn-lg" type="submit">${esc(f('submit'))} ${I.arrow}</button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>
    <section class="social-band" id="follow">
      <div class="wrap social-inner">
        <div>
          <h2 class="h2">${esc(t('home.social.title'))}</h2>
          <p class="lede">${esc(t('home.social.text'))}</p>
        </div>
        ${socialList(cfg, 'social-xl')}
      </div>
    </section>`;
  return layout(ctx, { title: t('nav.involved'), description: t('involved.text'), body });
}

export function donate(ctx) {
  const { t, tl, cfg } = ctx;
  const d = (x) => t('donate.' + x);
  const amounts = cfg.donationAmounts;
  const body = `
    <section class="donate-hero">
      <div class="wrap donate-grid">
        <div class="donate-copy">
          <p class="label">${esc(d('label'))}</p>
          <h1 class="display display-md">${esc(d('title'))}</h1>
          <p class="lede lede-lg">${esc(d('text'))}</p>
          <p class="note-46">${I.check}<span>${esc(t('common.section46'))}</span></p>
        </div>
        <form class="donate-card" data-donate action="${cfg.links.donate}" method="get" target="_blank">
          <div class="seg" role="radiogroup" aria-label="${esc(d('once'))} / ${esc(d('monthly'))}">
            <label><input type="radio" name="freq" value="once" checked><span>${esc(d('once'))}</span></label>
            <label><input type="radio" name="freq" value="monthly"><span>${esc(d('monthly'))}</span></label>
          </div>
          <div class="amounts" role="radiogroup" aria-label="${esc(d('label'))}">
            ${amounts.map((a, i) => `<label class="amount"><input type="radio" name="amount" value="${a}" ${i === 2 ? 'checked' : ''}><span dir="ltr">${a}${esc(d('currency'))}</span></label>`).join('')}
            <label class="amount amount-other"><span class="sr">${esc(d('other'))}</span><input type="number" name="custom" min="10" step="1" inputmode="numeric" placeholder="${esc(d('other'))}" dir="auto"></label>
          </div>
          <button class="btn btn-lime btn-lg btn-block" type="submit">${I.heart} <span data-donate-label data-template="${esc(d('cta'))}">${esc(d('cta'))}</span></button>
          <p class="donate-secure">${esc(d('secure'))}</p>
        </form>
      </div>
    </section>
    <section class="donate-impact">
      <div class="wrap">
        <h2 class="h2">${esc(d('impactTitle'))}</h2>
        <ul class="impact-grid">${tl('donate.impact').map((x, i) => `<li class="reveal" style="--d:${i * 80}ms"><span class="approach-num">0${i + 1}</span><h3 class="h3">${esc(x.title)}</h3><p>${esc(x.text)}</p></li>`).join('')}</ul>
      </div>
    </section>
    <section class="donate-pigs">
      ${photo(cfg.images.pig3, '', 'donate-pigs-photo')}
      <div class="wrap donate-pigs-inner">
        <h2 class="display display-sm">${esc(d('pigsTitle'))}</h2>
        <p class="lede">${esc(d('pigsText'))}</p>
        <a class="btn btn-blush btn-lg" href="${cfg.links.pigsCampaign}" target="_blank" rel="noopener">${I.heart} ${esc(d('pigsCta'))}</a>
      </div>
    </section>`;
  return layout(ctx, { title: d('label'), description: d('text'), body, pageClass: 'page-donate' });
}

export function contact(ctx) {
  const { t, cfg } = ctx;
  const f = (x) => t('contact.form.' + x);
  const body = `
    ${pageHero(t('contact.label'), t('contact.title'), t('contact.text'))}
    <section class="form-sec form-sec-top">
      <div class="wrap form-grid">
        <div class="contact-details">
          <h2 class="h3">${esc(t('contact.details'))}</h2>
          <ul class="contact-list">
            <li><a href="mailto:${cfg.contact.email}">${I.mail}<span dir="ltr">${cfg.contact.email}</span></a></li>
            <li><a href="tel:${cfg.contact.phoneIntl}">${I.phone}<span dir="ltr">${cfg.contact.phone}</span></a></li>
          </ul>
          <p>${esc(t('contact.media'))}</p>
          <h2 class="h3">${esc(t('common.follow'))}</h2>
          ${socialList(cfg)}
        </div>
        <form class="card-form" ${formAttrs(ctx, 'contact')}>
          ${field('name', f('name'), 'text', 'required autocomplete="name"')}
          ${field('email', f('email'), 'email', 'required autocomplete="email"')}
          ${field('subject', f('subject'), 'text')}
          ${field('message', f('message'), 'textarea', 'required')}
          <button class="btn btn-ink btn-lg" type="submit">${esc(f('submit'))} ${I.arrow}</button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>`;
  return layout(ctx, { title: t('nav.contact'), description: t('contact.text'), body });
}

export function accessibility(ctx) {
  const { t, tl, cfg } = ctx;
  const body = `
    ${pageHero(t('footer.a11y'), t('accessibility.title'), '')}
    <section class="prose-sec">
      <div class="wrap prose">
        ${tl('accessibility.paras').map((p) => `<p>${esc(p)}</p>`).join('')}
        <p><a href="mailto:${cfg.contact.email}" dir="ltr">${cfg.contact.email}</a></p>
        <p class="muted">${esc(t('accessibility.updated'))}</p>
      </div>
    </section>`;
  return layout(ctx, { title: t('accessibility.title'), body });
}

export function notFound(ctx) {
  const { t, href } = ctx;
  const body = `
    <section class="nf">
      <div class="wrap nf-inner">
        <img src="/brand/emblem.png" alt="" width="220" height="216">
        <h1 class="display display-md">${esc(t('notFound.title'))}</h1>
        <p class="lede lede-lg">${esc(t('notFound.text'))}</p>
        <div class="cta-row">
          <a class="btn btn-ink btn-lg" href="${href('')}">${esc(t('notFound.cta'))}</a>
          <a class="btn btn-ghost btn-lg" href="${href('donate/')}">${esc(t('common.donate'))}</a>
        </div>
      </div>
    </section>`;
  return layout(ctx, { title: '404', body });
}
