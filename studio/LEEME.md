# Panel de Garra

Está en la dirección de la web, en `/panel/`: https://escuela-lucha-garra.selbouazi.workers.dev/panel/. Se puede guardar en la pantalla de inicio del móvil, como una aplicación.

Lo abre la escuela desde el móvil o el ordenador. Solo tiene lo que cambia en el día a día: ni textos, ni fotos, ni diseño, ni nada de Sanity a la vista.

1. **Siete botones**, y en cada uno se lee lo que hay puesto ahora.
2. Se toca uno y se abre una ventana con una sola cosa y un botón: **Guardar**. Las clases tienen su propia pantalla, con los siete días.
3. Queda publicado al momento y se puede **deshacer**.

## Qué cambia la escuela
| Botón | Qué se cambia |
|---|---|
| Horario de clases | Qué clase es, qué días, a qué hora y cuánto dura |
| Horario de apertura | Las horas de cada día, y si cierra a mediodía |
| Días que cerráis | Festivos, vacaciones y días con otro horario |
| Aviso en la web | Una frase arriba de todo, hasta el día que se diga |
| Teléfono y WhatsApp | Teléfono, WhatsApp y correo |
| Redes sociales | Instagram, Facebook, TikTok, YouTube y X |
| Ubicación | La dirección. El mapa y «Cómo llegar» van detrás |

## Las guías
Son dos, en la web y en PDF (hojas de A5, para imprimirlas como cuadernillo), con fotos y los pasos numerados encima:
- **La del panel:** `/manual/` y `/manual-garra.pdf` (16 hojas). Explica los siete botones. Enlazada abajo del todo del panel.
- **La de la web:** `/guia/` y `/guia-web-garra.pdf` (12 hojas). Qué ve quien entra, qué os llega y quién cambia cada cosa. Enlazada en `/propuesta/` y al final de la otra.

Las fotos y los dos PDF se hacen solos: `npm run manual`, en la raíz (unos 20 segundos, con internet). **Hay que rehacerlos si cambia algo que se vea en el panel o en la web, un texto de las guías o la dirección.** Los textos están en `src/pages/manual.astro` y `src/pages/guia.astro`; el aspecto, en `src/components/Guia.astro`; qué se fotografía y dónde va cada número, en `scripts/manual.mjs`. Las fotos del panel salen del de prueba (`studio/prueba/`), que funciona sin cuenta y con datos inventados, y las de la web, de una copia con el WhatsApp puesto y el horario confirmado: no toca nada de verdad.

## Qué cambia solo Suli
Abajo del todo sale *textos, fotos y disciplinas*, solo para quien entra con GitHub. Abre los formularios normales de Sanity, que sí tienen borradores y botón *Publicar*: los textos en castellano y catalán, cómo sale en Google, las opiniones y la nota, las fotos y el escudo, las disciplinas, los datos legales y el punto exacto del mapa.

No está en ningún lado del panel: el diseño, el saco 3D, el cronómetro, los textos pequeños del formulario y las páginas legales (salvo los datos del titular).

A la escuela no se le enseña, pero **no es un candado**. En el plan gratis de Sanity solo puede guardar quien es administrador, así que con su cuenta también podría entrar en sanity.io/manage. El panel no enlaza ahí y no le hace falta para nada.

## Cómo funciona
El aspecto del panel está en `vista/`: `Inicio.tsx` (los siete botones), `Clases.tsx` (el horario de clases), `Hoja.tsx` (las ventanas), `guardar.ts` (guardar y deshacer), `quien.ts` (quién ve el modo avanzado), `entrada.ts` (la pantalla de entrar en español; Sanity solo la tiene en inglés), `iconos.tsx` y `panel.css`.

Los dibujos de los botones están en `src/lib/iconos.mjs`, porque los usan también las guías.

Del modo avanzado: `Barra.tsx` (esconde la barra de Sanity en el panel de la escuela, y aquí pone el botón de volver), `ConVista.tsx` y `Secciones.tsx` (la web dibujada al lado del formulario) y `vista.css`. Es una copia de las secciones de la web, no la web misma: si cambia el diseño de una sección, hay que cambiarla también ahí.

Cuando la escuela cambia la dirección se borra el punto exacto, y el mapa busca la dirección escrita (`src/lib/mapa.mjs`). Se puede volver a fijar en el modo avanzado, con la latitud y la longitud.

Al compilar, `scripts/cms.mjs` lee lo publicado y escribe `src/data/contenido.json`. Si Sanity no responde o algo está mal rellenado, la web se queda con lo último bueno.

## Puesta en marcha (una vez)
Hechos todos el 26 y 27/12/2026. Proyecto «Garra» (`tzaw1yph`), en la cuenta de Suli; el panel se sirve desde la propia web. La escuela está invitada: falta que acepte. **Si se cambia algo de `studio/`,** `npm run web` deja el panel nuevo en `public/panel/`; se sube al repo y sale con la web.

1. **Entrar:** en `studio/`, `npm install` y `node sanity.mjs login` (con la cuenta de Suli, GitHub).
2. **Crear el proyecto** y copiar su ID en `proyecto.json`. Tiene que ser público porque la web lo lee sin clave; no hay nada privado dentro.
   `node sanity.mjs projects create "Garra" --dataset=production --dataset-visibility=public`
3. **Cargar lo que ya tiene la web:** en la raíz, `npm run carga`; en `studio/`, `npm run cargar`. No pisa lo que ya haya en el panel.
4. **Probarlo:** en `studio/`, `npm run dev` y abrir http://localhost:3333. Para verlo en la web local, `npm run cms` en la raíz.
5. **Publicar el panel:** `npm run web` en `studio/` y subir los cambios. La dirección de la web tiene que estar permitida en el proyecto: `node sanity.mjs cors add https://la-direccion --credentials`. **Al poner el dominio definitivo hay que repetirlo con él**, o no dejará entrar. Y cambiar `webUrl` en `proyecto.json`, y repetir `npm run web` aquí y `npm run manual` en la raíz: las guías llevan la dirección impresa y en el código para la cámara.
   `npm run deploy` lo publica también en https://garra-bellvei.sanity.studio, pero ahí Sanity lo enseña dentro de su propia página.
6. **Invitar a la escuela:** `node sanity.mjs users invite su-correo --role administrator` (o sanity.io/manage → proyecto → *Members*). En el plan gratis los demás papeles solo miran, no cambian nada. Entran con Google o con correo y contraseña, no con GitHub: así no ven el modo avanzado. Tienen que aceptar la invitación que les llega al correo. Hazlo con ellos, en su móvil, y guarda el panel en la pantalla de inicio. Para ver quién tiene acceso: `node sanity.mjs users list`.
7. **Que la web se actualice sola:** cuando la web esté en un hosting, crear ahí un *deploy hook* y ponerlo en sanity.io/manage → *API* → *Webhooks* (dataset `production`; create, update y delete; método POST). Poner también la dirección de la web en `webUrl` de `proyecto.json` y volver a publicar el panel: sale el botón «Ver mi web».
