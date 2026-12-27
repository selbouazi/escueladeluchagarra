// Los dibujos del panel, todos de línea.
import type { ReactNode } from 'react'
const S = ({ v = 48, g = 3.5, children }: { v?: number; g?: number; children: ReactNode }) => <svg viewBox={`0 0 ${v} ${v}`} fill="none" stroke="currentColor" strokeWidth={g} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{children}</svg>

export const ICONO: Record<string, ReactNode> = {
  clases: <S><path d="M6 11h36v31H6zM6 20h36M15 5v9M33 5v9M14 28h7M27 28h7M14 35h7" /></S>,
  apertura: <S><circle cx="24" cy="24" r="18" /><path d="M24 13v12l8 5" /></S>,
  cierres: <S><path d="M9 22h30v20H9zM16 22v-6a8 8 0 0 1 16 0v6M24 30v5" /></S>,
  aviso: <S><path d="M6 19v10h8l18 10V9L14 19zM39 18c3 3 3 9 0 12M15 30l3 11h6" /></S>,
  telefono: <S><path d="M13 4h22v40H13zM21 37h6" /></S>,
  redes: <S><circle cx="12" cy="24" r="6" /><circle cx="35" cy="11" r="6" /><circle cx="35" cy="37" r="6" /><path d="m17.500 21 12-7M17.500 27l12 7" /></S>,
  sitio: <S><path d="M24 44S9 30 9 19a15 15 0 0 1 30 0c0 11-15 25-15 25z" /><circle cx="24" cy="19" r="5" /></S>,
  lapiz: <S v={24} g={2}><path d="M4 20v-4L16 4l4 4L8 20z" /></S>,
}
export const RED: Record<string, ReactNode> = {
  instagram: <S v={24} g={2}><rect x="2.500" y="2.500" width="19" height="19" rx="5.500" /><circle cx="12" cy="12" r="4.300" /><path d="M17.300 6.700h.01" /></S>,
  facebook: <S v={24} g={2}><path d="M17.500 2.500h-3a5 5 0 0 0-5 5v3h-3v4h3v7h4v-7h3l1-4h-4v-3a1 1 0 0 1 1-1h3z" /></S>,
  tiktok: <S v={24} g={2}><path d="M13.500 2.500v13.200a3.800 3.800 0 1 1-3.800-3.800M13.500 2.500c.3 3.300 2.300 5.300 5.500 5.600" /></S>,
  youtube: <S v={24} g={2}><rect x="1.500" y="5" width="21" height="14" rx="4" /><path d="m10 9 5 3-5 3z" /></S>,
  x: <S v={24} g={2}><path d="M3.500 3.500h4.200l12.800 17h-4.200zM20 3.500l-7.300 8M10.800 13.500l-6.800 7" /></S>,
}
