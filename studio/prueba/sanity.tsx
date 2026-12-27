// Un Sanity de mentira, en memoria: lee, guarda, avisa de los cambios y tiene direcciones. ?con=github entra como Suli; ?caso=lleno trae todo puesto; ?caso=vacio, casi nada; window.antes cambia los datos antes de abrir.
import { useSyncExternalStore } from 'react'
import datos from './datos.json'
const Q = new URLSearchParams(location.search), clon = (x: any) => JSON.parse(JSON.stringify(x)), uno = (id: string) => docs.find((d) => d._id === id)
let docs: any[] = clon(datos)
if (Q.get('caso') === 'lleno') {
  Object.assign(uno('contacto'), { whatsapp: '600 00 00 00', email: 'hola@ejemplo.test', redes: { instagram: '@garra', facebook: 'https://www.facebook.com/EscuelaGarra/', tiktok: '@garra', youtube: '', x: '' } })
  Object.assign(uno('aviso'), { activo: true, texto: { es: 'En agosto abrimos solo por la tarde. Las clases de mañana vuelven en septiembre.', ca: 'A l’agost obrim només a la tarda.' }, hasta: '2027-08-31' })
  Object.assign(uno('apertura').lunes, { partido: true, cierra: '13:00', abre2: '16:00', cierra2: '22:00' }); uno('clases').confirmado = true
  uno('clases').sabado = [{ _key: 'sab', _type: 'clase', de: '10:00', a: '11:30', disciplina: { _type: 'reference', _ref: 'disciplina-musculacion' } }]
}
if (Q.get('caso') === 'bien') uno('clases').confirmado = true
const { antes } = window as any; antes?.(uno)
if (Q.get('caso') === 'vacio') { uno('apertura').diasEspeciales = []; for (const d of ['lunes', 'martes', 'miercoles', 'jueves', 'viernes']) uno('clases')[d] = []; uno('contacto').redes = {} }
const oyentes = new Set<() => void>()
Object.assign(window, { docs: () => docs })
const c = {
  fetch: async (q: string, p: any) => { if ((window as any).sinRed) throw new Error('Failed to fetch'); return clon(q.includes('$ids') ? docs.filter((d) => p.ids.includes(d._id)) : docs) },
  listen: () => ({ subscribe: ({ next }: any) => { oyentes.add(next); return { unsubscribe: () => oyentes.delete(next) } } }),
  transaction() {
    const h: ((d: any[]) => void)[] = [], t: any = {
      createIfNotExists: (x: any) => (h.push((d) => d.some((y) => y._id === x._id) || d.push(clon(x))), t),
      createOrReplace: (x: any) => (h.push((d) => { const i = d.findIndex((y) => y._id === x._id); if (i < 0) d.push(clon(x)); else d[i] = clon(x) }), t),
      delete: (id: string) => (h.push((d) => { const i = d.findIndex((y) => y._id === id); if (i >= 0) d.splice(i, 1) }), t),
      patch: (id: string, f: any) => { const s: any = {}, u: string[] = [], p: any = { set: (x: any) => (Object.assign(s, x), p), unset: (x: string[]) => (u.push(...x), p) }; f(p); h.push((d) => { const y = d.find((z) => z._id === id); if (!y) throw new Error(`no existe ${id}`); Object.assign(y, clon(s)); u.forEach((k) => delete y[k]) }); return t },
      commit: async () => { if ((window as any).sinRed) throw new Error('Failed to fetch'); const d = clon(docs); h.forEach((f) => f(d)); docs = d; oyentes.forEach((f) => f()) },
    }
    return t
  },
}
const rutas = new Set<() => void>(), avisa = () => rutas.forEach((f) => f()); addEventListener('popstate', avisa)
export const useClient = () => c, useCurrentUser = () => ({ provider: Q.get('con') ?? 'google', roles: [{ name: 'administrator' }] }), insert = 0, setIfMissing = 0
const router = { navigate: (s: any) => { history.pushState(s, ''); avisa() } }
export const useRouter = () => router, useRouterState = (f: any) => useSyncExternalStore((x) => (rutas.add(x), () => rutas.delete(x)), () => f(history.state ?? {}))
export const IntentLink = ({ children, intent, params, ...p }: any) => <a href="#" {...p}>{children}</a>
export const defineField = (x: any) => x, defineType = defineField, defineArrayMember = defineField
