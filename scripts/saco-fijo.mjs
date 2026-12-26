// Imagen fija del saco (antes de cargar el 3D y sin WebGL), sacada del propio 3D. Uso: con la web en marcha, node scripts/saco-fijo.mjs
import { chromium } from 'playwright'; import sharp from 'sharp';
const b = await chromium.launch({ channel: 'chrome' }), p = await (await b.newContext({ viewport: { width: 1000, height: 1100 }, reducedMotion: 'reduce' })).newPage();
await p.goto('http://localhost:4388', { waitUntil: 'load' }); await p.waitForSelector('.con3d');
await p.addStyleTag({ content: `astro-dev-toolbar, .cab, .barra, .portada > :not(.saco, canvas), section ~ * { display: none !important; } html, body, main, .portada { background: none !important; } .portada { height: 1100px; min-height: 0 !important; } .saco { --h: 780px !important; top: 300px !important; left: 380px !important; } .saco > * { visibility: hidden !important; }` });
await p.waitForTimeout(700); const c = await p.locator('[data-saco]').boundingBox(), m = c.height / 1.18, h = 1.65 * m, w = h * 420 / 1650;
const png = await p.screenshot({ omitBackground: true, clip: { x: c.x + c.width / 2 - w / 2, y: c.y + c.height + .02 * m - h, width: w, height: h } }); const r = await sharp(png).resize(420, 1650, { fit: 'fill' }).webp({ quality: 78, alphaQuality: 85, effort: 6 }).toFile('public/img/saco.webp'); console.log('saco', Math.round(r.size / 1024), 'KB', c); await b.close();
