// Trae del panel (Sanity) lo publicado y lo deja en src/data/contenido.json; las fotos, en public/img/cms/. Uso: npm run cms (npm run build lo hace solo).
// Si el panel no está configurado o no responde, no toca nada: la web se compila con lo último que hay. Una parte vacía o mal rellenada tampoco pisa lo que había.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { pathToFileURL } from 'node:url'; import sharp from 'sharp';
import { REDES, enlaceRed, telefonoInternacional } from '../src/lib/redes.mjs';
const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'], ARCHIVO = 'src/data/contenido.json', FOTOS = 'public/img/cms';
const FOTO = 'crop, hotspot, alt{es, ca}, "url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height';
export const CONSULTA = `{
  "contacto": *[_id == "contacto"][0], "apertura": *[_id == "apertura"][0], "textos": *[_id == "textos"][0], "aviso": *[_id == "aviso"][0],
  "clases": *[_id == "clases"][0]{ confirmado, ${DIAS.map((d) => `${d}[]{ "disciplina": disciplina._ref, de, a }`).join(', ')} },
  "disciplinas": *[_type == "disciplina" && oculta != true] | order(orden asc, _createdAt asc){ _id, nombre, titular, texto, muneco, infantil, foto{ ${FOTO} } },
  "fotos": *[_id == "fotos"][0]{ ${['portada', 'mural', 'ring', 'escudo'].map((f) => `${f}{ ${FOTO} }`).join(', ')} }
}`;
/** Quita lo interno de Sanity (_id, _type…), los nulos y los textos vacíos o con espacios de más. */
export const limpia = (v) => Array.isArray(v) ? v.map(limpia).filter((x) => x !== undefined) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith('_')).map(([k, x]) => [k, limpia(x)]).filter(([, x]) => x !== undefined)) : typeof v === 'string' ? v.trim() || undefined : v ?? undefined;
export const idDe = (ref) => String(ref ?? '').replace(/^disciplina-/, ''), H = /^([01]\d|2[0-3]):[0-5]\d$/;
/** Lo del panel, con la forma de contenido.json. `antes`: lo que hay ahora. Devuelve también las fotos por bajar y los avisos. */
export function procesa(panel, antes) {
  const o = structuredClone(antes), avisos = [], bajar = [], di = (t) => avisos.push(t);
  const foto = (f, id) => { if (!f?.url || !f.w) return undefined; const c = f.crop ?? { left: 0, right: 0, top: 0, bottom: 0 }, r = { left: Math.round(c.left * f.w), top: Math.round(c.top * f.h), width: Math.round(f.w * (1 - c.left - c.right)), height: Math.round(f.h * (1 - c.top - c.bottom)) };
    const n = `${id}-${createHash('sha1').update(f.url + JSON.stringify(r)).digest('hex').slice(0, 10)}`, max = id === 'escudo' ? 768 : id === 'portada' ? 1500 : 1300, peq = id === 'escudo' ? 260 : 820, w = Math.min(max, r.width), h = Math.round((w * r.height) / r.width); bajar.push({ n, url: `${f.url}?rect=${r.left},${r.top},${r.width},${r.height}&w=${max}&fit=max`, w: max, peq });
    const p = f.hotspot && [(f.hotspot.x - c.left) / (1 - c.left - c.right), (f.hotspot.y - c.top) / (1 - c.top - c.bottom)].map((q) => `${Math.round(Math.min(1, Math.max(0, q)) * 100)}%`).join(' ');
    return { src: `/img/cms/${n}.webp`, peq: `/img/cms/${n}-m.webp`, w, h, ...(p && { pos: p }), ...(limpia(f.alt)?.es && { alt: limpia(f.alt) }) }; };
  const k = limpia(panel.contacto);
  if (k) { const n = { ...antes.contacto, ...k, whatsapp: k.whatsapp ?? '', email: k.email ?? '', otroNombre: k.otroNombre ?? '', redes: {}, legal: { titular: '', nif: '', domicilio: '', ...k.legal }, valoracion: { ...antes.contacto.valoracion, ...k.valoracion } };
    for (const { id, nombre } of REDES) { const v = k.redes?.[id] ?? ''; if (enlaceRed(id, v) === null) di(`${nombre} no sale: «${v}» no parece una cuenta`); n.redes[id] = enlaceRed(id, v) ?? ''; }
    if (!telefonoInternacional(n.telefono)) { di('el teléfono está mal escrito; se deja el de antes'); n.telefono = antes.contacto.telefono; } if (telefonoInternacional(n.whatsapp) === null) { di('el WhatsApp está mal escrito; no sale'); n.whatsapp = ''; }
    if (typeof k.lat !== 'number' || typeof k.lng !== 'number') { delete n.lat; delete n.lng; } // han cambiado la dirección: el mapa la busca
    for (const u of ['mapaUrl', 'comoLlegarUrl']) if (!/^https:\/\//.test(n[u])) n[u] = antes.contacto[u]; o.contacto = n; }
  const ap = limpia(panel.apertura);
  if (ap) { o.apertura = {}; for (const d of DIAS) { const q = ap[d]; if (!q) { o.apertura[d] = antes.apertura[d]; continue; } const bien = (a, b) => H.test(a) && H.test(b) && a < b; if (q.cerrado) o.apertura[d] = { cerrado: true }; else if (!bien(q.abre, q.cierra)) { di(`el horario del ${d} está incompleto; se deja el de antes`); o.apertura[d] = antes.apertura[d]; } else o.apertura[d] = { cerrado: false, abre: q.abre, cierra: q.cierra, ...(q.partido && bien(q.abre2, q.cierra2) && { abre2: q.abre2, cierra2: q.cierra2 }) }; }
    o.apertura.diasEspeciales = (ap.diasEspeciales ?? []).filter((e) => e.desde && (e.tipo !== 'horario' || (H.test(e.abre) && H.test(e.cierra)))).map(({ desde, hasta, tipo = 'cerrado', abre, cierra, motivo }) => ({ desde, ...(hasta && { hasta }), tipo, ...(tipo === 'horario' && { abre, cierra }), ...(motivo && { motivo }) })).sort((a, b) => a.desde.localeCompare(b.desde)); }
  const ds = (panel.disciplinas ?? []).filter((d) => limpia(d.nombre)?.es);
  if (ds.length) { let inf = false; o.disciplinas = ds.map((d) => { const { infantil, foto: f, muneco = 'boxeo', ...r } = limpia(d), id = idDe(d._id), es = infantil && !inf; if (es) inf = true; const im = !es && foto(d.foto, 'disciplina'); return { id, ...r, ...(es ? { infantil: true } : { muneco }), ...(im && { foto: im }) }; }); }
  const cl = panel.clases; if (cl) { const ids = new Set(o.disciplinas.map((d) => d.id)); o.clases = { confirmado: !!cl.confirmado }; for (const d of DIAS) o.clases[d] = (cl[d] ?? []).map((c) => ({ disciplina: idDe(c.disciplina), de: c.de, a: c.a })).filter((c) => ids.has(c.disciplina) && H.test(c.de) && H.test(c.a)).sort((a, b) => a.de.localeCompare(b.de)); }
  const tx = limpia(panel.textos); if (tx) o.textos = { ...antes.textos, ...tx, opiniones: tx.opiniones?.filter((q) => q.texto) ?? [] };
  const av = limpia(panel.aviso); if (av) o.aviso = { activo: false, ...av };
  if (panel.fotos) { o.fotos = {}; for (const id of ['portada', 'mural', 'ring', 'escudo']) { const f = foto(panel.fotos[id], id); if (f) o.fotos[id] = f; } }
  return { contenido: o, bajar, avisos };
}
async function main() {
  const p = JSON.parse(fs.readFileSync('studio/proyecto.json', 'utf8')), id = process.env.SANITY_PROJECT_ID || p.projectId, ds = process.env.SANITY_DATASET || p.dataset;
  if (!id) return console.log('· Panel sin conectar (studio/proyecto.json): se usa src/data/contenido.json.');
  const r = await fetch(`https://${id}.api.sanity.io/v2025-02-19/data/query/${ds}?perspective=published`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query: CONSULTA }), signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`Sanity respondió ${r.status}`); const antes = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')), { contenido, bajar, avisos } = procesa((await r.json()).result, antes);
  fs.mkdirSync(FOTOS, { recursive: true }); const van = new Set(bajar.flatMap(({ n }) => [`${n}.webp`, `${n}-m.webp`]));
  // Si falla una foto se corta aquí, antes de escribir: la web no se queda apuntando a una imagen que no existe
  await Promise.all(bajar.map(async ({ n, url, w, peq }) => { if (fs.existsSync(path.join(FOTOS, `${n}-m.webp`))) return; const q = await fetch(url, { signal: AbortSignal.timeout(30000) }); if (!q.ok) throw new Error(`una foto respondió ${q.status}`); const b = Buffer.from(await q.arrayBuffer()); await sharp(b).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 74, alphaQuality: 90 }).toFile(path.join(FOTOS, `${n}.webp`)); await sharp(b).rotate().resize({ width: peq, withoutEnlargement: true }).webp({ quality: 70, alphaQuality: 90 }).toFile(path.join(FOTOS, `${n}-m.webp`)); }));
  fs.writeFileSync(ARCHIVO, JSON.stringify(contenido, null, 2) + '\n'); for (const f of fs.readdirSync(FOTOS)) if (!van.has(f)) fs.rmSync(path.join(FOTOS, f));
  avisos.forEach((a) => console.warn(`· Panel: ${a}.`)); console.log(`· Panel: ${contenido.disciplinas.length} disciplinas, ${DIAS.reduce((s, d) => s + contenido.clases[d].length, 0)} clases y ${bajar.length} fotos.`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => console.warn(`· Panel: no se ha podido leer (${e.message}). Se usa src/data/contenido.json.`));
