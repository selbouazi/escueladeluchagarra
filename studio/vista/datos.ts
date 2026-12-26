import { createContext, useContext, useEffect, useState } from 'react'
import { useClient } from 'sanity'
import proyecto from '../proyecto.json'
import { DIAS } from '../schemas/piezas'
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

/** Todo lo del panel, con lo que aún está sin publicar por encima. Se refresca solo. */
export function useDatos(): { datos: Datos | null; error: boolean } {
  const cliente = useClient({ apiVersion: '2025-02-19' })
  const [datos, setDatos] = useState<Datos | null>(null), [error, setError] = useState(false)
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
    trae()
    const s = cliente.listen('*[_type in $t]', { t: TIPOS }, { includeResult: false, visibility: 'query' }).subscribe({ next: () => { clearTimeout(t); t = setTimeout(trae, 350) }, error: () => vivo && setError(true) })
    return () => { vivo = false; clearTimeout(t); s.unsubscribe() }
  }, [cliente])
  return { datos, error }
}

/** Foto del panel (o la que trae la web) con el punto que no puede faltar. */
export function foto(f: any, id?: string): { src?: string; style?: { objectPosition: string }; propia: boolean } {
  const m = /^image-(\w+)-(\d+)x(\d+)-(\w+)$/.exec(f?.asset?._ref ?? '')
  if (!m) return { src: id && DE_LA_WEB[id], propia: false }
  const [, n, w, h, ext] = m, c = f.crop ?? { left: 0, right: 0, top: 0, bottom: 0 }, an = 1 - c.left - c.right, al = 1 - c.top - c.bottom
  const rect = [c.left * +w, c.top * +h, +w * an, +h * al].map(Math.round).join(','), q = (v: number) => `${Math.round(Math.min(1, Math.max(0, v)) * 100)}%`
  return { src: `https://cdn.sanity.io/images/${proyecto.projectId}/${proyecto.dataset}/${n}-${w}x${h}.${ext}?rect=${rect}&w=1200&fit=max&auto=format`, style: f.hotspot && { objectPosition: `${q((f.hotspot.x - c.left) / an)} ${q((f.hotspot.y - c.top) / al)}` }, propia: true }
}

export const hora = (h?: string) => (h ?? '--:--').replace(/^0/, '')
export const lineas = (s?: string) => (s ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
/** «Lunes a viernes», igual que en la web. */
export function horario(a: any): [string, string][] {
  const g: { i: number; f: number; t: string }[] = []
  DIAS.forEach(([d], i) => { const h = a?.[d], t = !h || h.cerrado ? 'Cerrado' : `${hora(h.abre)} a ${hora(h.cierra)}${h.partido && h.abre2 ? ` y ${hora(h.abre2)} a ${hora(h.cierra2)}` : ''}`, u = g[g.length - 1]; if (u?.t === t) u.f = i; else g.push({ i, f: i, t }) })
  return g.map(({ i, f, t }) => [i === f ? DIAS[i][1] : `${DIAS[i][1]} a ${DIAS[f][1].toLowerCase()}`, t])
}

/** Dónde se está viendo: en la portada (tocar lleva a la pantalla) o dentro de una pantalla (tocar lleva al campo). */
export type Ctx = { lang: Lang; tipo?: string; id?: string; abre?: (campo: string) => void; mas?: (dia: string) => void; pide?: (p: { doc: string; tipo: string; campo?: string; que: string }) => void }
export const VistaCtx = createContext<Ctx>({ lang: 'es' })
export const useTexto = (d: Datos) => {
  const { lang } = useContext(VistaCtx), v = d.contacto?.valoracion ?? {}
  return (x: any): string => (x?.[lang]?.trim() || x?.es || '').replace(/\{(\w+)\}/g, (m: string, k: string) => ({ cinco: v.cinco, total: v.numero, telefono: d.contacto?.telefono } as any)[k] ?? m)
}
