# Web de la Escuela Lucha Garra (propuesta)

Astro estático, sin base de datos ni cookies propias. Castellano en `/` y catalán en `/ca/`.

```powershell
npm install
npm run dev
npm run build
```

| Qué | Dónde |
|---|---|
| Todo lo que gestiona la escuela: contacto, redes, horarios, clases, disciplinas, textos, fotos y aviso | El panel (`studio/`, ver `studio/LEEME.md`). Sin panel conectado, `src/data/contenido.json` |
| Si es propuesta o web publicada | `src/data/web.json` |
| Textos fijos (botones pequeños, formulario, páginas legales) | `src/components/` |
| Colores y letra | `src/styles/global.css` |
| Dominio | `DOMINIO`, en `astro.config.mjs` |
| Escudo y fotos (originales en `originales/`, que no está en el repo) | `npm run imagenes` recorta y prepara escudo, fotos, serigrafía del saco e iconos |
| Saco 3D | `src/lib/saco3d.ts` (three.js). Al cambiarlo, `node scripts/saco-fijo.mjs` rehace la imagen fija y `node scripts/saco-ver.mjs` lo golpea y guarda capturas |
| Muñeco de las disciplinas | `blender -b -P blender/muneco.py -- todas 900 96` y `npm run imagenes` |
| Imagen al compartir el enlace | `node scripts/og.mjs`, con la web en marcha en el puerto 4388 |

## Publicar
La web va en Cloudflare (`wrangler.jsonc`), en la cuenta de Suli: https://escuela-lucha-garra.selbouazi.workers.dev

La primera versión se subió a mano. Para que cada cambio en `main` se publique solo, falta conectar este repo en Cloudflare (*Settings* → *Builds*; compilar con `npm run build` y publicar con `npx wrangler deploy`), y para que lo haga también al guardar en el panel, el paso 7 de `studio/LEEME.md`. Después, `seActualizaSola: true` en `studio/proyecto.json`.

Con `"publicado": false` Google no la indexa, el pie avisa de que es una propuesta y existe `/propuesta/`. Con `true`, la compilación se para si falta el dominio, el WhatsApp, el horario de clases confirmado o los datos legales.
Para enseñarla antes: `$env:SITIO='https://la-direccion'; npm run build` (así sale la imagen al pasar el enlace por WhatsApp).

## Comprobar
- `npm run pruebas:panel`: que lo que entra en el panel sale igual en la web (no necesita cuenta de Sanity).
- `npm run dev -- --port 4388` y, en otra ventana, `npm run pruebas`.
- `npm run build` y `npm run auditoria`: accesibilidad, peso, enlaces y Lighthouse.
