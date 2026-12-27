# Panel de Garra

Está en la dirección de la web, en `/panel/`: https://escuela-lucha-garra.selbouazi.workers.dev/panel/. Se puede guardar en la pantalla de inicio del móvil, como una aplicación.

Lo abre la escuela desde el móvil o el ordenador. Está pensado para quien no sabe de ordenadores: no hay menús, ni borradores, ni nada de Sanity a la vista.

1. **Seis botones grandes:** clases, a qué hora abrimos, avisar de que cerramos, poner un aviso, teléfono y redes, y fotos.
2. Debajo está **la web dibujada**. Lo que lleva un lápiz se toca y se cambia.
3. Se abre una ventana con una sola cosa y un botón: **Guardar**. Queda publicado al momento y se puede **deshacer**.

El *Modo avanzado* (al final de la página, solo para quien entra con GitHub, que es Suli) abre los formularios normales de Sanity, que sí tienen borradores y botón *Publicar*.

## Qué se puede cambiar
| Pantalla | Qué se cambia |
|---|---|
| Horario de clases | Las clases de cada día, de lunes a domingo |
| Horario de apertura y festivos | Horas de cada día, horario partido, festivos y vacaciones |
| Aviso en la web | Una frase arriba de todo, con fecha de inicio y de fin |
| Disciplinas | Nombre, explicación, muñeco o foto, orden; añadir, esconder o borrar |
| Fotos y escudo | Portada, boxeo educativo, ring y escudo |
| Textos y opiniones | Los títulos y textos de cada sección, en castellano y catalán, y cómo sale en Google |
| Teléfono, dirección y redes | Teléfono, WhatsApp, correo, dirección, Instagram, Facebook, TikTok, YouTube, X, nota de Google y datos legales |

No está en el panel: el diseño, el saco 3D, el cronómetro, los textos pequeños del formulario y las páginas legales (salvo los datos del titular).

## Cómo funciona
El aspecto del panel está en `vista/`: `Inicio.tsx` (portada), `Hoja.tsx` (las ventanas de cambiar), `guardar.ts` (guardar y deshacer), `entrada.ts` (la pantalla de entrar en español; Sanity solo la tiene en inglés), `Barra.tsx` (esconde la barra de Sanity), `ConVista.tsx` (vista en el modo avanzado), `Secciones.tsx`, `vista.css` y `tema.ts`. Es una copia de las secciones de la web, no la web misma: si cambia el diseño de una sección, hay que cambiarla también ahí.

Al compilar, `scripts/cms.mjs` lee lo publicado y escribe `src/data/contenido.json`. Si Sanity no responde o algo está mal rellenado, la web se queda con lo último bueno.

## Puesta en marcha (una vez)
Hechos todos el 26 y 27/12/2026. Proyecto «Garra» (`tzaw1yph`), en la cuenta de Suli; el panel se sirve desde la propia web. La escuela está invitada: falta que acepte. **Si se cambia algo de `studio/`,** `npm run web` deja el panel nuevo en `public/panel/`; se sube al repo y sale con la web.

1. **Entrar:** en `studio/`, `npm install` y `node sanity.mjs login` (con la cuenta de Suli, GitHub).
2. **Crear el proyecto** y copiar su ID en `proyecto.json`. Tiene que ser público porque la web lo lee sin clave; no hay nada privado dentro.
   `node sanity.mjs projects create "Garra" --dataset=production --dataset-visibility=public`
3. **Cargar lo que ya tiene la web:** en la raíz, `npm run carga`; en `studio/`, `npm run cargar`. No pisa lo que ya haya en el panel.
4. **Probarlo:** en `studio/`, `npm run dev` y abrir http://localhost:3333. Para verlo en la web local, `npm run cms` en la raíz.
5. **Publicar el panel:** `npm run web` en `studio/` y subir los cambios. La dirección de la web tiene que estar permitida en el proyecto: `node sanity.mjs cors add https://la-direccion --credentials`. **Al poner el dominio definitivo hay que repetirlo con él**, o no dejará entrar.
   `npm run deploy` lo publica también en https://garra-bellvei.sanity.studio, pero ahí Sanity lo enseña dentro de su propia página.
6. **Invitar a la escuela:** `node sanity.mjs users invite su-correo --role administrator` (o sanity.io/manage → proyecto → *Members*). En el plan gratis los demás papeles solo miran, no cambian nada. Entran con Google o con correo y contraseña, no con GitHub: así no ven el modo avanzado. Tienen que aceptar la invitación que les llega al correo. Hazlo con ellos, en su móvil, y guarda el panel en la pantalla de inicio. Para ver quién tiene acceso: `node sanity.mjs users list`.
7. **Que la web se actualice sola:** cuando la web esté en un hosting, crear ahí un *deploy hook* y ponerlo en sanity.io/manage → *API* → *Webhooks* (dataset `production`; create, update y delete; método POST). Poner también la dirección de la web en `webUrl` de `proyecto.json` y volver a publicar el panel: sale el botón «Ver mi web».
