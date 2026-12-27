// El panel de la escuela: seis botones grandes y la web entera para tocarla. No hay borradores ni nada de Sanity a la vista.
import { useCallback, useState, type ReactNode } from 'react'
import { useCurrentUser } from 'sanity'
import { IntentLink } from 'sanity/router'
import proyecto from '../proyecto.json'
import { VistaCtx, foto, useDatos, type Lang } from './datos'
import { Hoja, type Pide } from './Hoja'
import { Crono, Aviso, Disciplinas, Donde, Infantil, Opiniones, Pie, Portada, Primera, Semana } from './Secciones'
import './vista.css'

const S = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" aria-hidden="true">{children}</svg>
const BOTONES: [string, Pide | 'clases', ReactNode][] = [
  ['Cambiar las clases', 'clases', <S><path d="M6 11h36v31H6zM6 20h36M15 5v9M33 5v9M14 28h7M27 28h7M14 35h7" /></S>],
  ['Cambiar a qué hora abrimos', { doc: 'apertura', tipo: 'apertura', que: '' }, <S><circle cx="24" cy="24" r="18" /><path d="M24 13v12l8 5" /></S>],
  ['Avisar de que cerramos', { doc: 'apertura', tipo: 'apertura', campo: 'diasEspeciales', que: '' }, <S><path d="M9 22h30v20H9zM16 22v-6a8 8 0 0 1 16 0v6M24 30v5" /></S>],
  ['Poner un aviso', { doc: 'aviso', tipo: 'aviso', que: '' }, <S><path d="M6 19v10h8l18 10V9L14 19zM39 18c3 3 3 9 0 12M15 30l3 11h6" /></S>],
  ['Teléfono y redes', { doc: 'contacto', tipo: 'contacto', que: '' }, <S><path d="M13 4h22v40H13zM21 37h6" /></S>],
  ['Cambiar una foto', { doc: 'fotos', tipo: 'fotos', que: '' }, <S><path d="M5 13h10l4-6h10l4 6h10v28H5z" /><circle cx="24" cy="26" r="8" /></S>],
]

export function Inicio() {
  const { datos: d, error } = useDatos(), [lang, setLang] = useState<Lang>('es'), [pide, setPide] = useState<Pide | null>(null), [msg, setMsg] = useState<{ t: string; des?: () => Promise<void> } | null>(null)
  const pon = useCallback((p: Pide) => { setMsg(null); setPide(p) }, []), web = proyecto.webUrl, yo = useCurrentUser()
  // En el plan gratis de Sanity la escuela también entra como administradora; el modo avanzado es solo para quien hace la web, que entra con GitHub
  const jefe = yo?.provider === 'github' && yo.roles.some((r) => r.name === 'administrator')
  const deshaz = async () => { const f = msg?.des; setMsg({ t: 'Deshaciendo…' }); try { await f?.(); setMsg({ t: 'Deshecho. Está como antes.' }) } catch { setMsg({ t: 'No se ha podido deshacer. Mira si tienes internet.', des: f }) } }
  return <div className="v-pagina v-facil"><div className="vista">
    <header className="v-top"><img src={foto(d?.fotos?.escudo, 'escudo').src} alt="" /><h1>¿Qué quieres cambiar?</h1>{web && <a href={web} target="_blank" rel="noopener">Ver mi web</a>}</header>
    <ul className="v-grandes">{BOTONES.map(([n, p, i]) => <li key={n}><button type="button" disabled={!d} onClick={() => (p === 'clases' ? document.getElementById('v-clases')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) : pon(p))}>{i}<b>{n}</b></button></li>)}</ul>
    {error && <p className="v-tira" role="alert">No hay internet o has salido de tu cuenta. Vuelve a cargar la página.</p>}
    <div className="v-guia"><p><b>O toca lo que quieras cambiar en tu web.</b> Lo que lleva un lápiz se puede tocar.</p><div role="group" aria-label="Idioma">{(['es', 'ca'] as Lang[]).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l === 'es' ? 'Castellano' : 'Catalán'}</button>)}</div></div>
    {d ? <VistaCtx.Provider value={{ lang, pide: pon }}><Aviso d={d} /><Portada d={d} /><Disciplinas d={d} /><div id="v-clases"><Semana d={d} /></div><Infantil d={d} /><Primera d={d} /><Opiniones d={d} /><Crono d={d} /><Donde d={d} /><Pie d={d} />{jefe && <p className="v-avanzado"><IntentLink intent="edit" params={{ id: 'textos', type: 'textos' }}>Modo avanzado</IntentLink> (solo lo ves tú; la escuela no)</p>}</VistaCtx.Provider> : !error && <p className="v-carga">Abriendo tu web…</p>}
    {d && pide && <Hoja key={`${pide.doc}${pide.campo ?? ''}`} d={d} pide={pide} pon={pon} cierra={() => setPide(null)} hecho={(des) => { setPide(null); setMsg({ t: proyecto.seActualizaSola ? 'Guardado. En un minuto sale en la web.' : 'Guardado.', des }) }} />}
    <div className="v-msg" role="status">{msg && <><b>{msg.t}</b>{msg.des && <button type="button" onClick={deshaz}>Deshacer</button>}<button type="button" onClick={() => setMsg(null)}>Vale</button></>}</div>
  </div></div>
}
