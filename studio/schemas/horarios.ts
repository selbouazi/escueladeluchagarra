import { defineArrayMember, defineField, defineType } from 'sanity'
import { DIAS, HORAS, enDos, siHace, trasDe } from './piezas'

const hora = (name: string, title: string, o: any = {}) => defineField({ name, title, type: 'string', options: { list: HORAS }, ...o })
const fecha = (f?: string) => (f ? f.split('-').reverse().join('/') : '¿qué día?')

export const clase = defineType({
  name: 'clase', title: 'Clase', type: 'object', options: { columns: 2 },
  fields: [
    defineField({ name: 'disciplina', title: 'Disciplina', type: 'reference', to: [{ type: 'disciplina' }], options: { disableNew: true }, validation: (r) => r.required().error('Elige la disciplina') }),
    hora('de', 'Empieza', { validation: (r: any) => r.required().error('Falta la hora') }),
    hora('a', 'Acaba', { validation: (r: any) => r.custom(trasDe('de')) }),
  ],
  preview: { select: { d: 'disciplina.nombre.es', de: 'de', a: 'a' }, prepare: ({ d, de, a }) => ({ title: `${de ?? '--:--'} · ${d ?? 'Elige la disciplina'}`, subtitle: a ? `Hasta las ${a}` : '' }) },
})

export const clases = defineType({
  name: 'clases', title: 'Horario de clases', type: 'document',
  description: 'Añade, cambia o quita las clases de cada día. No hace falta ponerlas en orden: la web las ordena por hora.',
  fields: [
    defineField({ name: 'confirmado', title: 'El horario es el de verdad', type: 'boolean', initialValue: false, description: 'Actívalo cuando lo hayas repasado. Mientras esté apagado, la web avisa de que es un horario de muestra.' }),
    ...DIAS.map(([name, title]) => defineField({ name, title, type: 'array', of: [defineArrayMember({ type: 'clase' })] })),
  ],
  preview: { prepare: () => ({ title: 'Horario de clases' }) },
})

const abierto = (p: any) => !p?.cerrado, partido = (p: any) => !p?.cerrado && !!p?.partido
export const dia = defineType({
  name: 'dia', title: 'Día', type: 'object', options: { columns: 2 },
  fields: [
    defineField({ name: 'cerrado', title: 'Cerrado todo el día', type: 'boolean', initialValue: false }),
    defineField({ name: 'partido', title: 'Cierra a mediodía', type: 'boolean', initialValue: false, hidden: ({ parent }) => !abierto(parent) }),
    hora('abre', 'Abre', { hidden: ({ parent }: any) => !abierto(parent), validation: (r: any) => r.custom(siHace(abierto)) }),
    hora('cierra', 'Cierra', { hidden: ({ parent }: any) => !abierto(parent), validation: (r: any) => r.custom(trasDe('abre', abierto)) }),
    hora('abre2', 'Vuelve a abrir', { hidden: ({ parent }: any) => !partido(parent), validation: (r: any) => r.custom(trasDe('cierra', partido)) }),
    hora('cierra2', 'Cierra por la noche', { hidden: ({ parent }: any) => !partido(parent), validation: (r: any) => r.custom(trasDe('abre2', partido)) }),
  ],
})

const otro = (p: any) => p?.tipo === 'horario'
export const diaEspecial = defineType({
  name: 'diaEspecial', title: 'Día especial', type: 'object',
  fields: [
    defineField({ name: 'desde', title: 'Día', type: 'date', options: { dateFormat: 'DD/MM/YYYY' }, validation: (r) => r.required().error('Elige el día') }),
    defineField({ name: 'hasta', title: 'Hasta', type: 'date', options: { dateFormat: 'DD/MM/YYYY' }, description: 'Solo si son varios días, por ejemplo en vacaciones.', validation: (r) => r.custom((v, c) => (v && (c.parent as any)?.desde > v ? 'Tiene que ser después del primer día' : true)) }),
    defineField({ name: 'tipo', title: 'Qué pasa ese día', type: 'string', initialValue: 'cerrado', options: { layout: 'radio', list: [{ value: 'cerrado', title: 'Cerrado' }, { value: 'horario', title: 'Abierto con otro horario' }, { value: 'llama', title: 'No es seguro: la web pide que llamen antes' }] }, validation: (r) => r.required().error('Elige una opción') }),
    hora('abre', 'Abre', { hidden: ({ parent }: any) => !otro(parent), validation: (r: any) => r.custom(siHace(otro)) }),
    hora('cierra', 'Cierra', { hidden: ({ parent }: any) => !otro(parent), validation: (r: any) => r.custom(trasDe('abre', otro)) }),
    enDos('motivo', 'Motivo', { opcional: true, description: 'Para acordaros vosotros: Navidad, vacaciones… No sale en la web.' }),
  ],
  preview: { select: { d: 'desde', h: 'hasta', t: 'tipo', m: 'motivo.es', a: 'abre', c: 'cierra' }, prepare: ({ d, h, t, m, a, c }) => ({ title: `${fecha(d)}${h && h !== d ? ` al ${fecha(h)}` : ''}${m ? ` · ${m}` : ''}`, subtitle: t === 'horario' ? `De ${a ?? '?'} a ${c ?? '?'}` : t === 'llama' ? 'La web pide que llamen antes' : 'Cerrado' }) },
})

export const apertura = defineType({
  name: 'apertura', title: 'Horario de apertura y festivos', type: 'document',
  groups: [{ name: 'semana', title: 'Cada semana', default: true }, { name: 'especial', title: 'Festivos y vacaciones' }],
  fields: [
    ...DIAS.map(([name, title]) => defineField({ name, title, type: 'dia', group: 'semana', validation: (r) => r.required() })),
    defineField({ name: 'diasEspeciales', title: 'Festivos, vacaciones y días con otro horario', type: 'array', of: [defineArrayMember({ type: 'diaEspecial' })], group: 'especial', description: 'Los que ya han pasado no molestan: la web los ignora.' }),
  ],
  preview: { prepare: () => ({ title: 'Horario de apertura y festivos' }) },
})

export const aviso = defineType({
  name: 'aviso', title: 'Aviso en la web', type: 'document',
  description: 'Una frase en lo más alto de la web. Por ejemplo: «En agosto abrimos solo por la tarde».',
  fields: [
    defineField({ name: 'activo', title: 'Enseñar el aviso', type: 'boolean', initialValue: false }),
    enDos('texto', 'Aviso', { max: 110, opcional: true }),
    defineField({ name: 'desde', title: 'Desde', type: 'date', options: { dateFormat: 'DD/MM/YYYY' }, description: 'Vacío: sale ya.' }),
    defineField({ name: 'hasta', title: 'Hasta', type: 'date', options: { dateFormat: 'DD/MM/YYYY' }, description: 'Se quita solo al acabar este día. Vacío: sale hasta que lo apagues.', validation: (r) => r.custom((v, c) => (v && (c.document as any)?.desde > v ? 'Tiene que ser después de «Desde»' : true)) }),
  ],
  validation: (r) => r.custom((d: any) => (d?.activo && !d?.texto?.es?.trim() ? 'Escribe el aviso o apágalo' : true)),
  preview: { prepare: () => ({ title: 'Aviso en la web' }) },
})
