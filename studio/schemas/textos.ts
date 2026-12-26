import { defineArrayMember, defineField, defineType } from 'sanity'
import { enDos } from './piezas'

const G = [['portada', 'Portada'], ['secciones', 'Disciplinas y clases'], ['infantil', 'Boxeo educativo'], ['primera', 'Primera clase'], ['opiniones', 'Opiniones'], ['resto', 'Cronómetro, dónde y pie'], ['google', 'Google']] as const
const en = (group: string) => (name: string, title: string, o: any = {}) => enDos(name, title, { group, ...o })
const [p, s, i, c, o, r, g] = G.map(([n]) => en(n)), POR_LINEA = 'Uno en cada línea.'

export const textos = defineType({
  name: 'textos', title: 'Textos y opiniones', type: 'document',
  groups: G.map(([name, title], k) => ({ name, title, default: k === 0 })),
  fields: [
    p('portadaTitular', 'Titular grande', { largo: true, max: 60, description: 'Cada línea sale en su renglón. Mejor tres líneas cortas.' }),
    p('portadaTexto', 'Texto de debajo', { largo: true, max: 160 }),
    p('boton', 'Botón principal', { max: 26, description: 'Sale en la portada, el menú y el pie.' }),
    s('disciplinasTitulo', 'Título de las disciplinas', { max: 45 }), s('clasesTitulo', 'Título del horario', { max: 40 }), s('clasesTexto', 'Texto del horario', { largo: true, max: 200 }),
    i('infantilTitulo', 'Título', { max: 45 }), i('infantilTexto', 'Texto', { largo: true, max: 200 }), i('infantilBoton', 'Botón', { max: 34 }), i('infantilValores', 'Valores', { largo: true, description: POR_LINEA }),
    c('primeraTitulo', 'Título', { max: 30 }), c('primeraTexto', 'Texto', { largo: true, max: 160 }), c('traerTitulo', 'Título de la lista', { max: 26 }), c('traer', 'Qué traer', { largo: true, description: POR_LINEA }),
    o('opinionesTitulo', 'Título', { max: 60, description: '{cinco} y {total} se cambian solos por los números de «Nota de Google».' }),
    defineField({
      name: 'opiniones', title: 'Opiniones', type: 'array', group: 'opiniones', description: 'Copiadas tal cual de Google. Dos o tres bastan.', validation: (r) => r.max(4),
      of: [defineArrayMember({ name: 'opinion', title: 'Opinión', type: 'object', fields: [defineField({ name: 'texto', title: 'Opinión', type: 'text', rows: 3, validation: (r) => r.required() }), defineField({ name: 'autor', title: 'Quién la escribió', type: 'string', description: 'Solo si te da permiso. Vacío: pone «Opinión en Google».' })], preview: { select: { title: 'texto', subtitle: 'autor' } } })],
    }),
    r('cronometroTitulo', 'Cronómetro: título', { max: 40 }), r('cronometroTexto', 'Cronómetro: texto', { largo: true, max: 180 }), r('dondeTitulo', 'Dónde: título', { max: 40 }), r('dondeTexto', 'Dónde: texto', { largo: true, max: 200, description: 'La dirección sale delante, no hace falta repetirla.' }), r('pieLema', 'Frase grande del pie', { max: 30 }),
    g('seoTitulo', 'Título en Google', { max: 40, description: 'Lo que sale en azul al buscaros. Detrás se añade el nombre de la escuela.' }), g('seoTexto', 'Texto en Google', { largo: true, max: 165, description: '{telefono} se cambia solo por vuestro teléfono.' }),
  ],
  preview: { prepare: () => ({ title: 'Textos y opiniones' }) },
})
