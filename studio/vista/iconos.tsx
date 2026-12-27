// Los dibujos del panel, todos de línea.
import type { ReactNode } from 'react'
import { TRAZO } from '../../src/lib/iconos.mjs'
const S = ({ v = 48, g = 3.5, children }: { v?: number; g?: number; children: ReactNode }) => <svg viewBox={`0 0 ${v} ${v}`} fill="none" stroke="currentColor" strokeWidth={g} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{children}</svg>

export const ICONO: Record<string, ReactNode> = {
  ...Object.fromEntries(Object.entries(TRAZO).map(([k, d]) => [k, <S key={k}><path d={d} /></S>])),
  lapiz: <S v={24} g={2}><path d="M4 20v-4L16 4l4 4L8 20z" /></S>,
}
export const RED: Record<string, ReactNode> = {
  instagram: <S v={24} g={2}><rect x="2.500" y="2.500" width="19" height="19" rx="5.500" /><circle cx="12" cy="12" r="4.300" /><path d="M17.300 6.700h.01" /></S>,
  facebook: <S v={24} g={2}><path d="M17.500 2.500h-3a5 5 0 0 0-5 5v3h-3v4h3v7h4v-7h3l1-4h-4v-3a1 1 0 0 1 1-1h3z" /></S>,
  tiktok: <S v={24} g={2}><path d="M13.500 2.500v13.200a3.800 3.800 0 1 1-3.800-3.800M13.500 2.500c.3 3.300 2.300 5.300 5.500 5.600" /></S>,
  youtube: <S v={24} g={2}><rect x="1.500" y="5" width="21" height="14" rx="4" /><path d="m10 9 5 3-5 3z" /></S>,
  x: <S v={24} g={2}><path d="M3.500 3.500h4.200l12.800 17h-4.200zM20 3.500l-7.300 8M10.800 13.500l-6.800 7" /></S>,
}
