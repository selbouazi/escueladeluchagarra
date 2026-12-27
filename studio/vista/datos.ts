import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useClient } from 'sanity'
import proyecto from '../proyecto.json'
import { DIAS } from '../schemas/piezas'
import { hoy } from './guardar'
import sala from '../../public/img/sala.webp'
import mural from '../../public/img/mural.webp'
import ring from '../../public/img/ring.webp'
import escudo from '../../public/img/escudo.webp'
import boxeo from '../../public/img/m-boxeo.webp'
import muaythai from '../../public/img/m-muaythai.webp'
import k1 from '../../public/img/m-k1.webp'
import mma from '../../public/img/m-mma.webp'
import bjj from '../../public/img/m-bjj.webp'
import musculacion from '../../public/img/m-musculacion.webp'

export const MUNECOS: Record<string, string> = { boxeo, muaythai, k1, mma, bjj, musculacion }
const DE_LA_WEB: Record<string, string> = { portada: sala, mural, ring, escudo }
const TIPOS = ['clases', 'apertura', 'contacto', 'textos', 'fotos', 'aviso', 'disciplina']

export type Datos = { clases: any; apertura: any; contacto: any; textos: any; fotos: any; aviso: any; disciplinas: any[]; pendientes: { id: string; tipo: string; nombre?: string }[] }
export type Lang = 'es' | 'ca'

/** Todo lo del panel, con lo que aún está sin publicar por encima. Se refresca solo; `refresca` es para no esperar al aviso de Sanity después de guardar. */
export function useDatos(): { datos: Datos | null; error: boolean; refresca: () => void } {
  const cliente = useClient({ apiVersion: '2025-02-19' })
  const [datos, setDatos] = useState<Datos | null>(null), [error, setError] = useState(false), pide = useRef(() => {})
  useEffect(() => {
    let vivo = true, t: ReturnType<typeof setTimeout>, vez = 0
    const trae = async () => {
      const v = ++vez
      try {
        const todos: any[] = await cliente.fetch('*[_type in $t && !(_id in path("versions.**"))]', { t: TIPOS }, { perspective: 'raw' })
        if (!vivo || v !== vez) return
        const m = new Map<string, any>(), borr = todos.filter((d) => d._id.startsWith('drafts.'))
        for (const d of [...todos.filter((q) => !q._id.startsWith('drafts.')), ...borr]) m.set(d._id.replace('drafts.', ''), { ...d, _id: d._id.replace('drafts.', '') })
        const uno = (id: string) => m.get(id) ?? {}
        setDatos({ clases: uno('clases'), apertura: uno('apertura'), contacto: uno('contacto'), textos: uno('textos'), fotos: uno('fotos'), aviso: uno('aviso'), disciplinas: [...m.values()].filter((d) => d._type === 'disciplina').sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)), pendientes: borr.map((d) => ({ id: d._id.replace('drafts.', ''), tipo: d._type, nombre: d.nombre?.es })) })
        setError(false)
      } catch { if (vivo) setError(true) }
    }
    pide.current = trae
    trae()
    const s = cliente.listen('*[_type in $t]', { t: TIPOS }, { includeResult: false, visibility: 'query' }).subscribe({ next: () => { clearTimeout(t); t = setTimeout(trae, 350) }, error: () => vivo && setError(true) })
    return () => { vivo = false; clearTimeout(t); s.unsubscribe() }
  }, [cliente])
  return { datos, error, refresca: useCallback(() => pide.current(), []) }
}

/** Foto del panel (o la que trae la web) con el punto que no puede faltar. */
export function foto(f: any, id?: string): { src?: string; style?: { objectPosition: string }; propia: boolean } {
  const m = /^image-(\w+)-(\d+)x(\d+)-(\w+)$/.exec(f?.asset?._ref ?? '')
  if (!m) return { src: id && DE_LA_WEB[id], propia: false }
  const [, n, w, h, ext] = m, c = f.crop ?? { left: 0, right: 0, top: 0, bottom: 0 }, an = 1 - c.left - c.right, al = 1 - c.top - c.bottom
  const rect = [c.left * +w, c.top * +h, +w * an, +h * al].map(Math.round).join(','), q = (v: number) => `${Math.round(Math.min(1, Math.max(0, v)) * 100)}%`
  return { src: `https://cdn.sanity.io/images/${proyecto.projectId}/${proyecto.dataset}/${n}-${w}x${h}.${ext}?rect=${rect}&w=1200&fit=max&auto=format`, style: f.hotspot && { objectPosition: `${q((f.hotspot.x - c.left) / an)} ${q((f.hotspot.y - c.top) / al)}` }, propia: true }
}

/** El muñeco o la foto de una disciplina, para reconocerla de un vistazo. */
export function dibujo(d: Datos, q: any): { src?: string; foto: boolean } { const f = q?.infantil ? foto(d.fotos?.mural, 'mural') : foto(q?.foto); return { src: f.src ?? MUNECOS[q?.muneco ?? 'boxeo'], foto: !!f.src } }
/** Las clases de un día, por hora. Las de una disciplina escondida no salen: en la web tampoco. */
export function clasesDe(d: Datos, dia: string): { clave: string; de: string; a: string; que: any }[] {
  const m = new Map(d.disciplinas.filter((q) => !q.oculta).map((q) => [q._id, q]))
  return (d.clases?.[dia] ?? []).filter((q: any) => m.has(q.disciplina?._ref)).map((q: any) => ({ clave: q._key, de: q.de, a: q.a, que: m.get(q.disciplina._ref) })).sort((x: any, y: any) => (x.de ?? '').localeCompare(y.de ?? ''))
}
/** Los días especiales que aún no han pasado. */
export const cierres = (d: Datos): any[] => (d.apertura?.diasEspeciales ?? []).filter((e: any) => e.desde && (e.hasta || e.desde) >= hoy()).sort((a: any, b: any) => a.desde.localeCompare(b.desde))
export const avisoPuesto = (d: Datos) => !!d.aviso?.activo && !!d.aviso.texto?.es && (!d.aviso.hasta || d.aviso.hasta >= hoy())

export const hora = (h?: string) => (h ?? '--:--').replace(/^0/, '')
export const lineas = (s?: string) => (s ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
/** «Lunes a viernes», igual que en la web. */
export function horario(a: any): [string, string][] {
  const g: { i: number; f: number; t: string }[] = []
  DIAS.forEach(([d], i) => { const h = a?.[d], t = !h || h.cerrado ? 'Cerrado' : `${hora(h.abre)} a ${hora(h.cierra)}${h.partido && h.abre2 ? ` y ${hora(h.abre2)} a ${hora(h.cierra2)}` : ''}`, u = g[g.length - 1]; if (u?.t === t) u.f = i; else g.push({ i, f: i, t }) })
  return g.map(({ i, f, t }) => [i === f ? DIAS[i][1] : `${DIAS[i][1]} a ${DIAS[f][1].toLowerCase()}`, t])
}

/** Modo avanzado: qué pantalla está abierta. Tocar algo suyo lleva a su campo; tocar otra cosa, a su pantalla. */
export type Ctx = { lang: Lang; tipo?: string; id?: string; abre?: (campo: string) => void; mas?: (dia: string) => void }
export const VistaCtx = createContext<Ctx>({ lang: 'es' })
export const useTexto = (d: Datos) => {
  const { lang } = useContext(VistaCtx), v = d.contacto?.valoracion ?? {}
  return (x: any): string => (x?.[lang]?.trim() || x?.es || '').replace(/\{(\w+)\}/g, (m: string, k: string) => ({ cinco: v.cinco, total: v.numero, telefono: d.contacto?.telefono } as any)[k] ?? m)
}
