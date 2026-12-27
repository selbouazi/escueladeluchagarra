// Cómo se escribe una guía. Hay dos: la del panel (src/pages/manual.astro) y la de la web (src/pages/guia.astro). Las pinta src/components/Guia.astro
// y de ahí salen también los PDF (npm run manual): cada hoja es una página de A5, la portada es la 1 y el índice la 2.
import type M from '../data/manual.json'; import type { TRAZO } from './iconos.mjs';
export type Foto = keyof typeof M.fotos;
/** fotos con sus pasos. `desde`: por qué número empiezan. `mensaje`: un WhatsApp de ejemplo. `codigo`: el código para la cámara, en grande. `lista`: sin números, para lo que no va en orden. */
export type Parte = { fotos?: Foto[]; pie?: string; h?: string; desde?: number; mensaje?: string[]; codigo?: boolean; lista?: boolean; pasos: string[] };
/** forma: «una», la foto y al lado los pasos; «dos», dos fotos y los pasos; «columnas», cada foto con los suyos debajo. Con `boton` sale en el índice como botón (`ancha`, el grande); sin él, en la lista de debajo, salvo que vaya `dentro` de otra. */
export type Hoja = { id: string; icono: keyof typeof TRAZO; t: string; dice: string; boton?: string; ancha?: boolean; dentro?: boolean; forma?: 'una' | 'dos' | 'columnas'; partes?: Parte[]; dudas?: [string, string][]; notas?: (string | false)[]; cambia?: string };
export const DIBUJO = {
  compartir: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9H5v12h14V9h-3M12 15V2M7.500 6.500 12 2l4.500 4.500"/></svg>',
  puntos: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="4"/></svg>',
};
/** El WhatsApp de ejemplo: es el que hace el formulario de la web con esos datos (lo comprueba npm run pruebas). */
export const MENSAJE = ['Hola, quiero pedir mi primera clase en Garra.', 'Me llamo Marta.', 'Quiero probar: Boxeo', 'Experiencia: Es mi primera vez', 'Me va bien: por la tarde'];
/** Una dirección sin https. `partida`, para escribirla: solo se parte por los puntos y las barras, que por un guion no se sabe si es suyo. */
export const corta = (url: string) => url.replace(/^https?:\/\/(www\.)?|\/$/g, ''), partida = (s: string) => s.split(/(?<=[./])/).map((t) => `<span class="entero">${t}</span>`).join('<wbr>');
