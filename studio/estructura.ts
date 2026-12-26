import type { StructureResolver } from 'sanity/structure'
import { BellIcon } from '@sanity/icons/Bell'
import { CalendarIcon } from '@sanity/icons/Calendar'
import { ClockIcon } from '@sanity/icons/Clock'
import { ImagesIcon } from '@sanity/icons/Images'
import { PinIcon } from '@sanity/icons/Pin'
import { TextIcon } from '@sanity/icons/Text'
import { UsersIcon } from '@sanity/icons/Users'

export const UNICOS = ['clases', 'apertura', 'contacto', 'textos', 'fotos', 'aviso'] as const

/** El menú del panel, por orden de uso: lo que más se cambia, arriba. */
export const estructura: StructureResolver = (S) => {
  const fijo = (tipo: (typeof UNICOS)[number], titulo: string, icono: any) => S.listItem().id(tipo).title(titulo).icon(icono).child(S.document().schemaType(tipo).documentId(tipo).title(titulo))
  return S.list().title('Todas las pantallas').items([
    fijo('clases', 'Horario de clases', CalendarIcon),
    fijo('apertura', 'Horario de apertura y festivos', ClockIcon),
    fijo('aviso', 'Aviso en la web', BellIcon),
    S.divider(),
    S.listItem().id('disciplinas').title('Disciplinas').icon(UsersIcon).child(S.documentTypeList('disciplina').title('Disciplinas').defaultOrdering([{ field: 'orden', direction: 'asc' }])),
    fijo('fotos', 'Fotos y escudo', ImagesIcon),
    fijo('textos', 'Textos y opiniones', TextIcon),
    S.divider(),
    fijo('contacto', 'Teléfono, dirección y redes', PinIcon),
  ])
}
