// Capturas en auditoria/. Uso: con la web en marcha, node scripts/capturas.mjs [http://localhost:4388]
import { chromium } from 'playwright'; const u = process.argv[2] ?? 'http://localhost:4388', b = await chromium.launch({ channel: 'chrome' });
await Promise.all([['pc', 1440, 900, '/'], ['movil', 390, 844, '/'], ['pc-crono', 1440, 900, '/cronometro/'], ['movil-crono', 390, 844, '/cronometro/'], ['pc-propuesta', 1440, 900, '/propuesta/'], ['movil-propuesta', 390, 844, '/propuesta/'], ['medio', 1024, 768, '/'], ['movil-ca', 360, 640, '/ca/']].map(async ([n, w, h, r]) => {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); await p.goto(u + r, { waitUntil: 'networkidle' }); await p.waitForTimeout(600); await p.screenshot({ path: `auditoria/${n}.png` });
  await p.evaluate(() => document.querySelectorAll('[loading=lazy]').forEach((i) => (i.loading = 'eager'))); await p.waitForFunction(() => [...document.images].every((i) => i.complete)); await p.waitForTimeout(300); await p.screenshot({ path: `auditoria/${n}-toda.jpg`, type: 'jpeg', quality: 70, fullPage: true });
  if (r === '/' && w !== 1024) { let i = 0; for (const s of ['#que-se-entrena', '#clases', '#peques', '#primera', '.cro', '.opi', '#donde', '.pie']) await p.locator(s).first().screenshot({ path: `auditoria/${n}-${++i}.png` }); }
  const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); console.log(n, d > 0 ? `DESBORDA ${d}` : 'ok');
})); await b.close();
