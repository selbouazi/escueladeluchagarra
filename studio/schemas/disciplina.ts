import { defineField, defineType } from 'sanity'
import { enDos } from './piezas'

export const disciplina = defineType({
  name: 'disciplina', title: 'Disciplina', type: 'document',
  fields: [
    enDos('nombre', 'Nombre', { max: 18 }),
    defineField({ name: 'oculta', title: 'Esconder en la web', type: 'boolean', initialValue: false, description: 'Se quita de toda la web, también sus clases, sin perder nada.' }),
    defineField({ name: 'infantil', title: 'Es la clase infantil', type: 'boolean', initialValue: false, description: 'Tiene su propia sección, y el formulario pide la edad. Solo puede serlo una.' }),
    enDos('titular', 'Con qué se pelea', { max: 40, opcional: true, hidden: ({ document }: any) => !!document?.infantil, description: 'Por ejemplo: «Puños, codos, rodillas y tibias».' }),
    enDos('texto', 'Descripción', { largo: true, max: 180, opcional: true, hidden: ({ document }: any) => !!document?.infantil }),
    defineField({
      name: 'muneco', title: 'Postura del muñeco 3D', type: 'string', initialValue: 'boxeo', hidden: ({ document }) => !!document?.infantil,
      options: { list: [{ value: 'boxeo', title: 'Puñetazo' }, { value: 'muaythai', title: 'Rodillazo' }, { value: 'k1', title: 'Patada alta' }, { value: 'mma', title: 'Entrada a las piernas' }, { value: 'bjj', title: 'Guardia en el suelo' }, { value: 'musculacion', title: 'Levantando la barra' }] },
    }),
    defineField({ name: 'foto', title: 'Foto en lugar del muñeco', type: 'image', options: { hotspot: true, accept: 'image/*' }, hidden: ({ document }) => !!document?.infantil, description: 'Opcional. Si sale gente, con su permiso; si son menores, con el de su familia.' }),
    defineField({ name: 'orden', title: 'Orden', type: 'number', initialValue: 50, description: 'La del número más bajo sale primero.', validation: (r) => r.required().error('Pon un número') }),
  ],
  orderings: [{ name: 'orden', title: 'Orden en la web', by: [{ field: 'orden', direction: 'asc' }] }],
  preview: { select: { title: 'nombre.es', t: 'titular.es', o: 'oculta', i: 'infantil', media: 'foto' }, prepare: ({ title, t, o, i, media }) => ({ title, subtitle: o ? 'Escondida' : i ? 'Clase infantil' : t, media }) },
})
