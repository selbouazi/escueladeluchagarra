// Deja el panel compilado en public/panel/, para que se abra en la dirección de la web (…/panel/) y no dentro de la página de Sanity. Uso: npm run web
// La dirección de la web tiene que estar permitida en el proyecto: node sanity.mjs cors add https://la-direccion --credentials
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
const aqui = path.dirname(fileURLToPath(import.meta.url)), D = path.join(aqui, '../public/panel')
const { status } = spawnSync(process.execPath, [path.join(aqui, 'sanity.mjs'), 'build', D, '--yes'], { cwd: aqui, stdio: 'inherit', env: { ...process.env, SANITY_STUDIO_BASEPATH: '/panel' } })
if (status) process.exit(status)
// Los iconos son los de la web; así se puede guardar en el móvil como una aplicación
for (const f of ['favicon.ico', 'favicon.svg', 'favicon-96.png', 'favicon-192.png', 'favicon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest']) fs.rmSync(path.join(D, 'static', f), { force: true })
fs.writeFileSync(path.join(D, 'panel.webmanifest'), JSON.stringify({ name: 'Garra: mi web', short_name: 'Mi web', lang: 'es', start_url: '/panel/', scope: '/panel/', display: 'standalone', background_color: '#161313', theme_color: '#161313', icons: [192, 512].map((n) => ({ src: `/img/icono-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any' })) }))
const f = path.join(D, 'index.html'), h = fs.readFileSync(f, 'utf8').replace(/<link href="[^"]*\/static\/(favicon|apple-touch|manifest)[^>]*>/g, '')
  .replace('<title>Sanity Studio</title>', '<link href="/favicon.ico" rel="icon" sizes="any"/><link href="/apple-touch-icon.png" rel="apple-touch-icon"/><link href="/panel/panel.webmanifest" rel="manifest"/><meta name="theme-color" content="#161313"/><title>Garra · Panel</title>').replace('<html lang="en">', '<html lang="es">').replace(', maximum-scale=1', '') // que se pueda ampliar con los dedos
if (!h.includes('panel.webmanifest') || !h.includes('src="/panel/static/')) throw new Error('El panel ha salido distinto de lo esperado: mira public/panel/index.html')
fs.writeFileSync(f, h); fs.writeFileSync(path.join(D, '404.html'), h) // 404.html: para que se pueda recargar en cualquier pantalla del panel
console.log('Panel listo en public/panel/')
