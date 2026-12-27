import type { SanityClient } from 'sanity'

export type Cambio = { id: string; tipo: string; set?: Record<string, any>; unset?: string[] }
/**
 * Guarda y publica a la vez: en este panel no hay borradores. Devuelve cómo deshacerlo.
 * Si alguien dejó un borrador en el modo avanzado, se cambia también, para que al publicarlo no vuelva lo viejo.
 */
export async function guarda(c: SanityClient, cambios: Cambio[]): Promise<() => Promise<void>> {
  const ids = cambios.flatMap((x) => [x.id, `drafts.${x.id}`]), previos: any[] = await c.fetch('*[_id in $ids]', { ids }, { perspective: 'raw' }), hay = new Map(previos.map((d) => [d._id, d]))
  const tx = c.transaction()
  for (const x of cambios) {
    if (!hay.has(x.id)) tx.createIfNotExists({ _id: x.id, _type: x.tipo })
    for (const id of [x.id, ...(hay.has(`drafts.${x.id}`) ? [`drafts.${x.id}`] : [])]) tx.patch(id, (p) => { let q = p; if (x.set) q = q.set(x.set); if (x.unset?.length) q = q.unset(x.unset); return q })
  }
  await tx.commit({ visibility: 'sync' })
  return async () => { const t = c.transaction(); for (const id of ids) { const d = hay.get(id); if (d) { const { _rev, _updatedAt, ...r } = d; t.createOrReplace(r) } else if (!id.startsWith('drafts.')) t.delete(id) } await t.commit({ visibility: 'sync' }) }
}
export const clave = () => crypto.randomUUID().replace(/-/g, '').slice(0, 12)
export const suma = (h: string, min: number) => { const [a, b] = h.split(':').map(Number), t = Math.min(a * 60 + b + min, 23 * 60 + 45); return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` }
export const minutos = (h?: string) => { const [a, b] = (h ?? '0:0').split(':').map(Number); return a * 60 + b }
export const fechaLarga = (f: string) => new Date(`${f}T12:00:00`).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })
export const fechaCorta = (f: string) => new Date(`${f}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'long' })
export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date())
