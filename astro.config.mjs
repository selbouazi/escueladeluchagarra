// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import web from './src/data/web.json' with { type: 'json' };
import contenido from './src/data/contenido.json' with { type: 'json' };
import manual from './src/data/manual.json' with { type: 'json' };

// Dominio definitivo. Vacío hasta que se registre uno.
const DOMINIO = '';
// Mientras es propuesta vale la dirección donde esté subida: $env:SITIO='https://…'; npm run build
const { SITIO, WORKERS_CI, CF_PAGES_URL, VERCEL_PROJECT_PRODUCTION_URL: V } = process.env;
const site = (web.publicado && DOMINIO) || SITIO || (WORKERS_CI && 'https://escuela-lucha-garra.selbouazi.workers.dev') || (V && `https://${V}`) || CF_PAGES_URL || 'http://localhost:4321';

const { contacto, clases } = contenido;
if (web.publicado && process.argv.includes('build')) {
  const falta = [
    !DOMINIO && 'el dominio (DOMINIO, en astro.config.mjs)', !contacto.whatsapp && 'el WhatsApp donde llegan las peticiones',
    !clases.confirmado && 'confirmar el horario de clases (en el panel)', !(contacto.legal.titular && contacto.legal.nif && contacto.legal.domicilio) && 'los datos del aviso legal',
    // El PDF lleva dentro la dirección del panel. MANUAL lo pone npm run manual, que es quien lo rehace
    !process.env.MANUAL && manual.sitio !== DOMINIO.replace(/\/$/, '') && 'rehacer el manual con la dirección nueva (webUrl, en studio/proyecto.json, y npm run manual)',
  ].filter(Boolean);
  if (falta.length) throw new Error(`Para publicar falta: ${falta.join('; ')}.`);
}
export default defineConfig({
  site, trailingSlash: 'always', devToolbar: { enabled: false }, build: { inlineStylesheets: 'always' },
  // Las copias que hacen las pruebas en auditoria/ no reinician la web local
  vite: { server: { watch: { ignored: ['**/auditoria/**'] } } },
  integrations: [sitemap({ i18n: { defaultLocale: 'es', locales: { es: 'es-ES', ca: 'ca-ES' } }, filter: (u) => !/propuesta|proposta|manual|guia/.test(u) })],
});
