import { defineField, defineType } from 'sanity'
import { REDES, enlaceRed, telefonoInternacional } from '../../src/lib/redes.mjs'

const texto = (name: string, title: string, o: any = {}) => defineField({ name, title, type: 'string', ...o })
const obligatorio = (r: any) => r.required().error('No puede quedar vacío')
const telefono = (v?: string) => (telefonoInternacional(v) === null ? 'No parece un teléfono. Escríbelo así: 690 07 60 67' : true)

export const contacto = defineType({
  name: 'contacto', title: 'Teléfono, dirección y redes', type: 'document',
  groups: [{ name: 'contacto', title: 'Contacto', default: true }, { name: 'redes', title: 'Redes sociales' }, { name: 'donde', title: 'Dirección' }, { name: 'google', title: 'Nota de Google' }, { name: 'legal', title: 'Datos legales' }],
  fields: [
    texto('nombre', 'Nombre de la escuela', { group: 'contacto', validation: obligatorio }),
    texto('otroNombre', 'Otro nombre con el que os buscan', { group: 'contacto' }),
    texto('telefono', 'Teléfono', { group: 'contacto', description: 'Cambia en toda la web a la vez.', validation: (r: any) => [obligatorio(r), r.custom(telefono)] }),
    texto('whatsapp', 'WhatsApp', { group: 'contacto', description: 'Aquí llegan las peticiones de clase. Vacío: la web enseña el mensaje, pero no lo envía.', validation: (r: any) => r.custom(telefono) }),
    texto('email', 'Correo', { group: 'contacto', validation: (r: any) => r.email().error('Revisa el correo') }),
    defineField({
      name: 'redes', title: 'Redes sociales', type: 'object', group: 'redes', description: 'Pega el enlace o escribe el @usuario. Las que dejes vacías no salen en la web.',
      fields: REDES.map(({ id, nombre }: any) => texto(id, nombre, { validation: (r: any) => r.custom((v?: string) => (enlaceRed(id, v) === null ? `Esto no parece una cuenta de ${nombre}` : true)) })),
    }),
    texto('calle', 'Calle y número', { group: 'donde', validation: obligatorio }),
    texto('codigoPostal', 'Código postal', { group: 'donde', validation: (r: any) => r.regex(/^\d{5}$/).error('Son cinco números') }),
    texto('localidad', 'Población', { group: 'donde', validation: obligatorio }),
    texto('provincia', 'Provincia', { group: 'donde', validation: obligatorio }),
    defineField({ name: 'mapaUrl', title: 'Enlace a vuestra ficha de Google Maps', type: 'url', group: 'donde', validation: (r) => r.required().uri({ scheme: ['https'] }) }),
    defineField({ name: 'comoLlegarUrl', title: 'Enlace del botón «Cómo llegar»', type: 'url', group: 'donde', description: 'Se usa mientras haya latitud y longitud. Si no, el botón lleva a la dirección escrita.', validation: (r) => r.required().uri({ scheme: ['https'] }) }),
    defineField({ name: 'lat', title: 'Latitud', type: 'number', group: 'donde', description: 'Punto exacto del mapa. Se borra solo si la escuela cambia la dirección: entonces el mapa busca la dirección escrita.', validation: (r) => r.min(-90).max(90) }),
    defineField({ name: 'lng', title: 'Longitud', type: 'number', group: 'donde', validation: (r) => r.min(-180).max(180) }),
    defineField({
      name: 'valoracion', title: 'Nota en Google', type: 'object', group: 'google', options: { columns: 3 }, description: 'Cópiala de vuestra ficha de Google de vez en cuando: no se actualiza sola.',
      fields: [
        defineField({ name: 'media', title: 'Nota media', type: 'number', validation: (r) => r.required().min(1).max(5) }),
        defineField({ name: 'numero', title: 'Opiniones en total', type: 'number', validation: (r) => r.required().integer().min(1) }),
        defineField({ name: 'cinco', title: 'De cinco estrellas', type: 'number', validation: (r) => r.required().integer().min(0).custom((v, c) => ((v ?? 0) > ((c.parent as any)?.numero ?? Infinity) ? 'No puede haber más que en total' : true)) }),
      ],
    }),
    defineField({ name: 'legal', title: 'Titular de la web', type: 'object', group: 'legal', description: 'La ley pide que salgan en el aviso legal.', fields: [texto('titular', 'Nombre o razón social'), texto('nif', 'NIF'), texto('domicilio', 'Domicilio')] }),
  ],
  preview: { prepare: () => ({ title: 'Teléfono, dirección y redes' }) },
})
