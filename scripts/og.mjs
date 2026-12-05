// Generates social share images (public/og/og-<lang>.png) from the locale files.
// Dev-only helper: needs Playwright locally (`npx playwright install chromium`). Not run on Vercel.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cfg from '../site.config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright');
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'public', f)).toString('base64');

for (const l of cfg.locales) {
  const t = JSON.parse(fs.readFileSync(path.join(root, 'src/locales', `${l.code}.json`), 'utf8'));
  const h = t.home.hero;
  const logo = b64((cfg.logos[l.code] || cfg.logos.default).slice(1));
  await page.setContent(`<!doctype html><html lang="${l.code}" dir="${l.dir}"><head>
  <link href="https://fonts.googleapis.com/css2?family=Rubik:wght@500;900&display=swap" rel="stylesheet">
  <style>
    body{margin:0;width:1200px;height:630px;background:#faf7f1;font-family:Rubik,sans-serif;display:flex;align-items:center;gap:56px;padding:0 80px;box-sizing:border-box;position:relative;overflow:hidden}
    h1{font-size:${l.code === 'he' ? 112 : 92}px;line-height:.92;letter-spacing:-.03em;margin:0;font-weight:900;color:#0c1510}
    h1 span{display:block} .hl{background:#d7f75b;width:fit-content;padding:0 .06em}
    p{font-size:30px;font-weight:500;color:#1d6a2e;margin:28px 0 0}
    img{width:330px;height:330px;flex:none}
    .bar{position:absolute;inset-inline:0;bottom:0;height:22px;background:#48bc59}
  </style></head><body>
  <img src="${logo}"><div><h1><span>${h.line1}</span><span>${h.line2}</span><span class="hl">${h.highlight}</span></h1><p>${t.meta.siteName} · freedom4animals.org</p></div><div class="bar"></div></body></html>`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(root, 'public/og', `og-${l.code}.png`) });
  console.log('✓ og-' + l.code);
}
await browser.close();
