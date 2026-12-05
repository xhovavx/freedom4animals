# freedom4animals.org — website proposal

A new official website direction for **Freedom for Animals (עמותת חופש לבעלי החיים)**.
Hebrew-first, built to support any number of languages, free to host on Vercel.

- **Hebrew** at `/` (right-to-left), **English** at `/en/`, **Russian** at `/ru/`, **French** at `/fr/`
- Pages in every language: Home, About, Campaigns (+ 4 campaign pages), Get involved, Donate, Contact, Accessibility statement, 404
- No framework and no dependencies: a ~150-line Node script turns the text files into plain HTML pages

## How it's organised

| Path | What it is |
|---|---|
| `site.config.mjs` | **Languages, social links, contact details, donation link, photo links** |
| `src/locales/he.json` | **All Hebrew text.** `en.json`, `ru.json`, `fr.json` hold the other languages |
| `src/templates.mjs` | Page layouts |
| `public/assets/styles.css` | Design system: colours, type, layout (RTL and LTR from one file) |
| `public/assets/main.js` | Menu, animations, donation picker, forms |
| `public/config.js` | **Form key and donation-platform URLs** (editable on GitHub, no rebuild logic needed) |
| `public/brand/` | Logos (Hebrew-first and English-first versions), emblem, icons |
| `public/og/` | Social share images per language (regenerate with `scripts/og.mjs`) |
| `scripts/build.mjs` | Builds everything into `dist/`, plus `sitemap.xml` (with hreflang), `robots.txt`, `llms.txt` |

## Run locally

```bash
node scripts/build.mjs          # Node 18+; no npm install needed
npx serve dist                  # or: python3 -m http.server -d dist
```

## Deploy on Vercel (free)

1. On vercel.com: **Add New → Project**, pick this repository.
2. Leave settings as they are: `vercel.json` already sets the build command (`node scripts/build.mjs`) and output folder (`dist`).
3. Every push to `main` redeploys automatically.

## Add a language (e.g. Arabic)

1. Copy `src/locales/en.json` to `src/locales/ar.json` and translate the values (keep the keys).
2. In `site.config.mjs`, un-comment the `ar` line (it already has `dir: 'rtl'`).
3. Push. The language switcher, URLs (`/ar/...`), hreflang tags and sitemap update automatically.
   Any string not yet translated falls back to the language set in `fallback`, and the build lists those strings.

## Before launch

- **Translations**: Russian and French are first drafts and need a native speaker's review. English should be checked by the team.
- **Photos**: they currently load from the existing sites (`site.config.mjs → images`). Copy the originals into `public/images/` and change the paths to `/images/<file>`, so the new site doesn't depend on the old one. Better still: hand-pick 8–10 strong, consented investigation photos.
- **Donations**: set `donateUrl` (and `donateMonthlyUrl`) in `public/config.js` to the real platform (Israel Toremet / Drove / etc.). If the platform accepts the amount in the URL, set `donateAmountParam`.
- **Forms**: get a free key at https://web3forms.com with the organisation's email and paste it into `public/config.js → web3formsKey`. Until then, forms open the visitor's email app addressed to contact@freedom4animals.org.
- **Facts**: every figure on the site comes from the current freedom4animals.org and pigs.freedom4animals.org, plus the FAO livestock-emissions estimate (14.5%). The team should confirm each one and add newer results.
- **Domain**: in Vercel → Project → Settings → Domains, add `freedom4animals.org` only once the new site is approved, since it replaces the current WordPress site.

## Design notes

- Brand green `#48BC59` sampled from the logo, with ink `#0C1510`, lime `#D7F75B` for energy and blush `#F7B9B1` for the pigs campaign.
- One typeface, **Rubik**, covers Hebrew, Latin and Cyrillic, so every language keeps the same voice.
- All CSS uses logical properties (`margin-inline-start`, etc.): Hebrew mirrors correctly with no separate stylesheet.
- Accessibility: skip link, keyboard navigation, visible focus, reduced-motion support, alt text, and an accessibility statement (IS 5568 / WCAG 2.1 AA).
