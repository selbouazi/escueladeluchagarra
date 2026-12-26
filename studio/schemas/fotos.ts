import { defineField, defineType } from 'sanity'
import { enDos } from './piezas'

const foto = (name: string, title: string, description: string, alt = true) => defineField({
  name, title, type: 'image', description: `${description} Vacía: se queda la que trae la web.`, options: { hotspot: true, accept: 'image/*' },
  fields: alt ? [enDos('alt', 'Qué se ve en la foto', { opcional: true, description: 'Para quien usa un lector de pantalla y para Google.' })] : [],
  validation: (r) => r.custom((v: any) => { const m = /-(\d+)x(\d+)-/.exec(v?.asset?._ref ?? ''); return m && +m[1] < (alt ? 1200 : 500) ? 'Es pequeña y se verá borrosa. Prueba con la original.' : true }).warning(),
})
export const fotos = defineType({
  name: 'fotos', title: 'Fotos y escudo', type: 'document',
  description: 'Sube la foto original del móvil; la web la recorta y la aligera. Con el botón de recortar marcas qué parte no puede faltar. Si sale gente, con su permiso.',
  fields: [
    foto('portada', 'Portada', 'La grande, detrás del saco. Mejor de la sala, en vertical o cuadrada.'),
    foto('mural', 'Boxeo educativo', 'Al lado del texto de los peques. Mejor horizontal.'),
    foto('ring', 'Opiniones y pie', 'Sale en dos sitios. Mejor horizontal.', false),
    foto('escudo', 'Escudo', 'En PNG con el fondo transparente. Cambia el del menú y el pie; el del saco 3D va aparte.', false),
  ],
  preview: { prepare: () => ({ title: 'Fotos y escudo' }) },
})
