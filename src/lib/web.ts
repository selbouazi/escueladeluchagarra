import datos from '../data/contenido.json';
import web from '../data/web.json';
import { mapas } from './mapa.mjs';
import { REDES, enlaceRed, telefonoInternacional } from './redes.mjs';
export type Lang = 'es' | 'ca';
export type Dos = { es?: string; ca?: string };
// contenido.json lo escribe scripts/cms.mjs con lo que hay en el panel
const C = datos as any, K = C.contacto, DS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
const internacional = telefonoInternacional(K.telefono) || '';
export const horas: [string, string][][] = DS.map((d) => { const h = C.apertura[d]; return !h || h.cerrado ? [] : [[h.abre, h.cierra], [h.abre2, h.cierra2]].filter(([a, b]) => a && b) as [string, string][]; });
export const diasEspeciales = (C.apertura.diasEspeciales ?? []) as { desde: string; hasta?: string; tipo: 'cerrado' | 'llama' | 'horario'; abre?: string; cierra?: string; motivo?: Dos }[];
export const negocio = {
  publicado: web.publicado, propuesta: web.propuesta, nombre: K.nombre as string, otroNombre: K.otroNombre as string, telefono: K.telefono as string, telefonoInternacional: `+${internacional}`, whatsapp: telefonoInternacional(K.whatsapp) || '', email: (K.email ?? '') as string,
  direccion: { calle: K.calle as string, codigoPostal: K.codigoPostal as string, localidad: K.localidad as string, provincia: K.provincia as string, pais: 'ES' }, punto: mapas(K).punto, mapa: (lang: Lang) => mapas(K, lang).mapa, googleMapsUrl: K.mapaUrl as string, googleDestino: mapas(K).comoLlegar,
  valoracion: K.valoracion as { media: number; numero: number; cinco: number },
  legal: K.legal?.titular && K.legal.nif && K.legal.domicilio ? { titular: K.legal.titular as string, nif: K.legal.nif as string, domicilio: K.legal.domicilio as string } : null,
};
/** Solo las redes rellenas en el panel. */
export const redes = REDES.map(({ id, nombre }) => ({ id, nombre, url: enlaceRed(id, K.redes?.[id]) })).filter((r) => r.url) as { id: string; nombre: string; url: string }[];
/** Texto del panel en su idioma; sin catalán, sale en castellano. {marcas} se cambian por su valor. */
export const texto = (lang: Lang) => (d?: Dos): string => ((d?.[lang] || d?.es) ?? '').replace(/\{(\w+)\}/g, (m, k) => ({ cinco: negocio.valoracion.cinco, total: negocio.valoracion.numero, telefono: negocio.telefono } as any)[k] ?? m);
export const lineas = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);
export const textos = C.textos as Record<string, any>, aviso = C.aviso as { activo?: boolean; texto?: Dos; desde?: string; hasta?: string };
type Disciplina = { id: string; nombre: Dos; titular?: Dos; texto?: Dos; muneco?: string; infantil?: boolean; foto?: { src: string } };
export const disciplinas = C.disciplinas as Disciplina[], infantil = disciplinas.find((d) => d.infantil)?.id ?? '';
export const nombres: Record<string, { es: string; ca: string }> = Object.fromEntries(disciplinas.map((d) => [d.id, { es: d.nombre.es!, ca: d.nombre.ca || d.nombre.es! }]));
export const clases = DS.flatMap((d, dia) => ((C.clases[d] ?? []) as { disciplina: string; de: string; a: string }[]).filter((c) => nombres[c.disciplina]).map((c) => ({ dia, de: c.de, a: c.a, id: c.disciplina }))), clasesConfirmadas = !!C.clases.confirmado;
type Foto = { src: string; peq: string; w: number; h: number; pos?: string; alt?: Dos };
const F = (id: string, src: string, peq: string, w: number, h: number): Foto => C.fotos?.[id] ?? { src: `/img/${src}.webp`, peq: `/img/${peq}.webp`, w, h };
export const fotos = { portada: F('portada', 'sala', 'sala-m', 1500, 1729), mural: F('mural', 'mural', 'mural', 912, 577), ring: F('ring', 'ring', 'ring-m', 1300, 942), escudo: F('escudo', 'escudo', 'escudo-m', 768, 809) };
export const rutas = {
  inicio: { es: '/', ca: '/ca/' }, cronometro: { es: '/cronometro/', ca: '/ca/cronometre/' },
  avisoLegal: { es: '/aviso-legal/', ca: '/ca/avis-legal/' }, privacidad: { es: '/privacidad/', ca: '/ca/privacitat/' }, cookies: { es: '/cookies/', ca: '/ca/galetes/' },
  propuesta: { es: '/propuesta/', ca: '/ca/proposta/' },
} as const;
export type Ruta = keyof typeof rutas;
export const tel = `tel:${negocio.telefonoInternacional}`, telUnido = negocio.telefono.replace(/ /g, '\u00a0');
export const direccion = `${negocio.direccion.calle}, ${negocio.direccion.codigoPostal} ${negocio.direccion.localidad} (${negocio.direccion.provincia})`;
export const dias = { es: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], ca: ['Dilluns', 'Dimarts', 'Dimecres', 'Dijous', 'Divendres', 'Dissabte', 'Diumenge'] };
export const hora = (h: string) => h.replace(/^0/, '');
/** «Lunes a viernes» agrupado, para el pie y la sección de cómo llegar. */
export function horario(lang: Lang): [string, string][] {
  const g: { i: number; f: number; t: string }[] = [], es = lang === 'es';
  horas.forEach((tr, i) => { const t = tr.length ? tr.map(([a, b]) => `${hora(a)} a ${hora(b)}`).join(es ? ' y ' : ' i ') : es ? 'Cerrado' : 'Tancat', u = g.at(-1); if (u?.t === t) u.f = i; else g.push({ i, f: i, t }); });
  return g.map(({ i, f, t }) => [i === f ? dias[lang][i] : es ? `${dias.es[i]} a ${dias.es[f].toLowerCase()}` : `De ${dias.ca[i].toLowerCase()} a ${dias.ca[f].toLowerCase()}`, t]);
}
export function jsonLd(site: string, lang: Lang) {
  const D = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], n = negocio, d = n.direccion;
  return {
    '@context': 'https://schema.org', '@type': 'ExerciseGym', '@id': `${site}#escuela`, name: n.nombre, ...(n.otroNombre && { alternateName: n.otroNombre }), url: site, telephone: n.telefonoInternacional, ...(n.email && { email: n.email }),
    description: texto(lang)(textos.portadaTexto), image: `${site}img/compartir-${lang}.jpg`, logo: `${site}img/logo.png`,
    address: { '@type': 'PostalAddress', streetAddress: d.calle, postalCode: d.codigoPostal, addressLocality: d.localidad, addressRegion: d.provincia, addressCountry: d.pais },
    ...(n.punto && { geo: { '@type': 'GeoCoordinates', latitude: n.punto.lat, longitude: n.punto.lng } }), hasMap: n.googleMapsUrl, areaServed: ['Bellvei', 'El Vendrell', 'Calafell', "L'Arboç", 'Santa Oliva'],
    openingHoursSpecification: horas.flatMap((tr, i) => tr.map(([opens, closes]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: D[i], opens, closes }))),
    amenityFeature: { '@type': 'LocationFeatureSpecification', name: lang === 'es' ? 'Entrada accesible en silla de ruedas' : 'Entrada accessible amb cadira de rodes', value: true },
    sameAs: [n.googleMapsUrl, ...redes.map((r) => r.url)],
  };
}
