// Una copia del proyecto para compilarla con otros datos, sin tocar los de verdad. La usan pruebas-publicada.mjs y manual.mjs.
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
/** `cambia(carpeta, json)`: `json('src/data/x.json', (v) => …)` abre ese archivo de la copia, lo cambia y lo guarda. */
export const copia = (nombre, cambia) => {
  const d = path.resolve('auditoria', nombre); fs.rmSync(d, { recursive: true, force: true }); for (const x of ['src', 'public', 'astro.config.mjs', 'package.json']) fs.cpSync(x, path.join(d, x), { recursive: true });
  cambia(d, (r, g) => { const a = path.join(d, r), v = JSON.parse(fs.readFileSync(a, 'utf8')); g(v); fs.writeFileSync(a, JSON.stringify(v)); }); return d;
};
/** Compila la carpeta. Devuelve [código de salida, lo que ha dicho]. */
export const compila = (d, env = {}) => new Promise((r) => { let t = ''; const p = spawn(process.execPath, [path.resolve('node_modules/astro/bin/astro.mjs'), 'build'], { cwd: d, env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', ...env } }); p.stdout.on('data', (x) => (t += x)); p.stderr.on('data', (x) => (t += x)); p.on('exit', (c) => r([c, t])); });
