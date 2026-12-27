// El horario de clases: se elige el día y se toca la clase. En el ordenador se ve la semana entera.
import { useEffect, useRef, useState } from 'react'
import { DIAS } from '../schemas/piezas'
import { clasesDe, dibujo, hora, type Datos } from './datos'
import { hoy } from './guardar'
import type { Pide } from './Hoja'

export function Clases({ d, pon, vuelve, bien }: { d: Datos; pon: (p: Pide) => void; vuelve: () => void; bien: () => void }) {
  const [dia, setDia] = useState<string>(() => { const i = (new Date(`${hoy()}T12:00:00`).getDay() + 6) % 7; return [...DIAS.slice(i), ...DIAS].find(([x]) => clasesDe(d, x).length)?.[0] ?? 'lunes' }), h1 = useRef<HTMLHeadingElement>(null)
  useEffect(() => h1.current?.focus(), [])
  return <>
    <header className="p-top p-top--clases"><button type="button" className="p-vuelve" onClick={vuelve}>← Volver</button><h1 ref={h1} tabIndex={-1}>Horario de clases</h1></header>
    {!d.clases?.confirmado && <div className="p-ojo"><p>La web dice que este horario es orientativo. Cuando esté como queréis, quita esa frase.</p><button type="button" onClick={bien}>Quitar la frase</button></div>}
    <div className="p-dias" role="group" aria-label="Día">{DIAS.map(([i, t]) => { const n = clasesDe(d, i).length; return <button key={i} type="button" aria-pressed={dia === i} onClick={() => setDia(i)}><b>{t.slice(0, 3)}<span className="p-oculto">{t.slice(3)}</span></b> <small>{n}<span className="p-oculto">{n === 1 ? ' clase' : ' clases'}</span></small></button> })}</div>
    <ol className="p-semana">{DIAS.map(([i, t]) => { const l = clasesDe(d, i); return <li key={i} className={i === dia ? 'es' : ''}><h2>{t}</h2>
      {l.map((q) => { const f = dibujo(d, q.que); return <button key={q.clave} type="button" className="p-clase" onClick={() => pon({ que: 'clase', dia: i, clave: q.clave })}><span className={`p-clase__f ${f.foto ? 'cubre' : ''}`}><img src={f.src} alt="" /></span><span className="p-clase__t"><b>{hora(q.de)}</b> <small>a {hora(q.a)}</small> <strong>{q.que.nombre?.es}</strong></span></button> })}
      {!l.length && <p>No hay clases.</p>}
      <button type="button" className="p-mas" onClick={() => pon({ que: 'clase', dia: i })}>+ Añadir clase<span className="p-oculto"> el {t.toLowerCase()}</span></button></li> })}</ol>
  </>
}
