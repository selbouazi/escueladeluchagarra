// Pasa src/data/contenido.json a studio/carga/garra.ndjson, para empezar el panel con lo que ya tiene la web. Uso: npm run carga; luego, en studio/, npm run cargar.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
export function documentos(c) {
  const k = (l, t) => l?.map((x, i) => ({ _key: `${t}${i}`, _type: t, ...x })), { opiniones, ...tx } = c.textos, LARGOS = new Set(['portadaTitular', 'portadaTexto', 'clasesTexto', 'infantilTexto', 'infantilValores', 'primeraTexto', 'traer', 'cronometroTexto', 'dondeTexto', 'seoTexto']);
  return [
    ...c.disciplinas.map(({ id, foto, ...d }, i) => ({ _id: `disciplina-${id}`, _type: 'disciplina', orden: (i + 1) * 10, oculta: false, ...d, nombre: { _type: 'corto', ...d.nombre }, ...(d.titular && { titular: { _type: 'corto', ...d.titular } }), ...(d.texto && { texto: { _type: 'largo', ...d.texto } }) })),
    { _id: 'contacto', _type: 'contacto', ...c.contacto },
    { _id: 'apertura', _type: 'apertura', ...Object.fromEntries(DIAS.map((d) => [d, { _type: 'dia', partido: !!c.apertura[d].abre2, ...c.apertura[d] }])), diasEspeciales: k(c.apertura.diasEspeciales, 'diaEspecial').map((e) => ({ ...e, ...(e.motivo && { motivo: { _type: 'corto', ...e.motivo } }) })) },
    { _id: 'clases', _type: 'clases', confirmado: c.clases.confirmado, ...Object.fromEntries(DIAS.map((d) => [d, k(c.clases[d], 'clase').map((q) => ({ ...q, disciplina: { _type: 'reference', _ref: `disciplina-${q.disciplina}` } }))])) },
    { _id: 'textos', _type: 'textos', ...Object.fromEntries(Object.entries(tx).map(([n, v]) => [n, { _type: LARGOS.has(n) ? 'largo' : 'corto', ...v }])), opiniones: k(opiniones, 'opinion') },
    { _id: 'aviso', _type: 'aviso', ...c.aviso }, { _id: 'fotos', _type: 'fotos' },
  ];
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const d = documentos(JSON.parse(fs.readFileSync('src/data/contenido.json', 'utf8'))); fs.mkdirSync('studio/carga', { recursive: true }); fs.writeFileSync('studio/carga/garra.ndjson', d.map((x) => JSON.stringify(x)).join('\n') + '\n'); console.log(`${d.length} documentos en studio/carga/garra.ndjson`); }
