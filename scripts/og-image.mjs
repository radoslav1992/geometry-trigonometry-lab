// Renders public/og-image.png (1200×630), the picture shown when a page is shared: `npm run og-image`.
// Playwright is not a project dependency. The script uses an installed copy (`npx playwright install chromium`
// or a preinstalled one); set PLAYWRIGHT_MODULE / CHROMIUM_PATH to point at a specific install.
import fs from 'node:fs';
import { createRequire } from 'node:module';

import { circleFigure, HERO } from '../src/lib/circle-figure.mjs';
import { circleValues, fmt } from '../src/lib/math.mjs';
import { glyph } from '../src/lib/notation.mjs';

// The opening of the home page as a picture: the name, the unit circle at 40° and its three values.
const angle = 40, values = circleValues(angle);
const file = path => fs.readFileSync(new URL(`../public/${path}`, import.meta.url)).toString('base64');

const require = createRequire(import.meta.url);
const candidates = [process.env.PLAYWRIGHT_MODULE, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean);
let chromium;
for (const name of candidates) { try { ({ chromium } = require(name)); break; } catch {} }
if (!chromium) throw new Error('Playwright not found. Install it (npx playwright install chromium) or set PLAYWRIGHT_MODULE.');
const executablePath = process.env.CHROMIUM_PATH ?? (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);

const font = (path, range) => `@font-face{font-family:Jost;font-weight:100 900;src:url(data:font/woff2;base64,${file(`fonts/${path}`)})${range ? `;unicode-range:${range}` : ''}}`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  ${font('jost-latin-wght-normal.woff2')}${font('geometry-greek.woff2', 'U+3B8')}
  *{box-sizing:border-box;margin:0}
  body{position:relative;width:1200px;height:630px;overflow:hidden;background:#fff;color:#000;font-family:Jost,sans-serif}
  .circle{position:absolute;right:0;top:9px;width:660px;height:611px;overflow:visible}
  .text{position:absolute;left:56px;top:48px;height:534px;display:flex;flex-direction:column}
  .brand{display:flex;align-items:center;gap:22px;font-size:62px;font-weight:600;letter-spacing:-.02em;line-height:1}
  h1{margin-top:44px;font-size:39px;font-weight:500;line-height:1.16;letter-spacing:-.01em;width:440px}
  .values{margin-top:auto;font-size:42px;font-weight:500;line-height:1.3}
  .values p{display:flex;align-items:center;gap:20px}
  .values span{width:40px}
</style></head><body>
<svg class="circle" viewBox="${HERO.view}">${circleFigure(angle, HERO.options)}</svg>
<div class="text"><div class="brand"><img src="data:image/svg+xml;base64,${file('favicon.svg')}" width="68" height="68">Geometry Lab</div>
<h1>Free interactive geometry and trigonometry tools</h1>
<div class="values">${['sin', 'cos', 'tan'].map(name => `<p><span>${glyph(name)}</span>${name} θ = ${fmt(values[name])}</p>`).join('')}</div></div>
</body></html>`;

const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: new URL('../public/og-image.png', import.meta.url).pathname });
await browser.close();
console.log('Wrote public/og-image.png (1200×630).');
