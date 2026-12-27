# Web de la Escuela Lucha Garra (propuesta)

Astro estático, sin base de datos ni cookies propias. Castellano en `/` y catalán en `/ca/`.

```powershell
npm install
npm run dev
npm run build
```

| Qué | Dónde |
|---|---|
| Lo que lleva la escuela: clases, horario, cierres, aviso, teléfono, redes y dirección | El panel, en `/panel/` (`studio/`, ver `studio/LEEME.md`). Sin panel conectado, `src/data/contenido.json` |
| Textos, fotos, disciplinas, opiniones y datos legales | El mismo panel, abajo del todo. Solo lo ve quien entra con GitHub |
| Si es propuesta o web publicada | `src/data/web.json` |
| Textos fijos (botones pequeños, formulario, páginas legales) | `src/components/` |
| Colores y letra | `src/styles/global.css` |
| El panel ya compilado, el que se abre en `/panel/` | `public/panel/`. No se toca a mano: `npm run web` en `studio/` |
| Las dos guías para la escuela, en la web y en PDF: la del panel (`/manual/`) y la de la web (`/guia/`) | Los textos, en `src/pages/manual.astro` y `src/pages/guia.astro`; el aspecto, en `src/components/Guia.astro`. `npm run manual` hace las fotos y los dos PDF; ver `studio/LEEME.md` |
| Dominio | `DOMINIO`, en `astro.config.mjs`, permitirlo en Sanity y rehacer las guías (paso 5 de `studio/LEEME.md`) |
| Escudo y fotos (originales en `originales/`, que no está en el repo) | `npm run imagenes` recorta y prepara escudo, fotos, serigrafía del saco e iconos |
| Saco 3D | `src/lib/saco3d.ts` (three.js). Al cambiarlo, `node scripts/saco-fijo.mjs` rehace la imagen fija y `node scripts/saco-ver.mjs` lo golpea y guarda capturas |
| Muñeco de las disciplinas | `blender -b -P blender/muneco.py -- todas 900 96` y `npm run imagenes` |
| Imagen al compartir el enlace | `node scripts/og.mjs`, con la web en marcha en el puerto 4388 |

## Publicar
La web va en Cloudflare (`wrangler.jsonc`), en la cuenta de Suli: https://escuela-lucha-garra.selbouazi.workers.dev

Cada cambio en `main` se publica solo: Cloudflare compila con `npm run build` y sube con `npx wrangler deploy`. Al guardar en el panel pasa lo mismo, con un aviso (webhook) de Sanity a Cloudflare; ver el paso 7 de `studio/LEEME.md`.

Con `"publicado": false` Google no la indexa, el pie dice que es una propuesta y existe `/propuesta/` (para la escuela: qué hace, cómo se lleva y qué falta). Con `true`, la compilación se para si falta el dominio, el WhatsApp, el horario de clases confirmado, los datos legales o rehacer las guías con la dirección nueva; `npm run pruebas:publicada` ensaya ese día en una copia.

La seguridad y lo que guarda el navegador están en `public/_headers`. Si un día se añade algo de otra web (un vídeo, un mapa distinto), hay que darle permiso ahí, en `Content-Security-Policy`, o no se verá.
Para enseñarla antes: `$env:SITIO='https://la-direccion'; npm run build` (así sale la imagen al pasar el enlace por WhatsApp).

## Comprobar
- `npm run pruebas:panel`: que lo que entra en el panel sale igual en la web (no necesita cuenta de Sanity).
- `npm run dev -- --port 4388` y, en otra ventana, `npm run pruebas`: lo que hace la web (saco, clases, cronómetro, formulario).
- `npm run pruebas:publicada`: que el día que digan que sí salga la web de verdad.
- `npm run build` y `npm run auditoria`: accesibilidad, peso, enlaces y Lighthouse, con las cabeceras de `public/_headers`.
