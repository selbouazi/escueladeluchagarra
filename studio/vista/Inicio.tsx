// El panel de la escuela: siete botones con lo que cambia en el día a día, y en cada uno lo que hay puesto.
// Lo demás (textos, fotos, disciplinas, datos legales) se cambia en el modo avanzado, que la escuela no ve (sanity.config.tsx).
import { useCallback, useState, type ReactNode } from 'react'
import { useClient, useCurrentUser } from 'sanity'
import { IntentLink, useRouter, useRouterState } from 'sanity/router'
import { REDES, enlaceRed } from '../../src/lib/redes.mjs'
import proyecto from '../proyecto.json'
import { DIAS } from '../schemas/piezas'
import { Clases } from './Clases'
import { avisoPuesto, cierres, clasesDe, foto, hora, horario, useDatos, type Datos } from './datos'
import { fechaCorta, guarda } from './guardar'
import { Hoja, type Pide } from './Hoja'
import { ICONO, RED } from './iconos'
import { esJefe } from './quien'
import './panel.css'

const COSAS: [Exclude<Pide['que'], 'clase'>, string, (d: Datos) => ReactNode][] = [
  ['apertura', 'Horario de apertura', (d) => horario(d.apertura).map(([dias, h]) => <span key={dias}>{dias}: <strong>{h}</strong></span>)],
  ['cierres', 'Días que cerráis', (d) => { const l = cierres(d); return l.length ? <>{l.slice(0, 3).map((e) => <span key={e._key}><strong>{fechaCorta(e.desde)}{e.hasta && e.hasta !== e.desde ? ` al ${fechaCorta(e.hasta)}` : ''}</strong>{e.tipo === 'llama' ? ': por confirmar' : e.tipo === 'horario' ? `: ${hora(e.abre)} a ${hora(e.cierra)}` : ''}</span>)}{l.length > 3 && <span>y {l.length - 3} más</span>}</> : <span>No hay ninguno apuntado</span> }],
  ['aviso', 'Aviso en la web', (d) => avisoPuesto(d) ? <><span className="p-cita">«{d.aviso.texto.es}»</span>{d.aviso.hasta && <span>Hasta el {fechaCorta(d.aviso.hasta)}</span>}</> : <span>No hay ninguno puesto</span>],
  ['telefono', 'Teléfono y WhatsApp', (d) => <><span><strong>{d.contacto?.telefono}</strong></span>{d.contacto?.whatsapp ? <span>WhatsApp: {d.contacto.whatsapp}</span> : <em>Falta el WhatsApp</em>}</>],
  ['redes', 'Redes sociales', (d) => { const hay = REDES.filter((r: any) => enlaceRed(r.id, d.contacto?.redes?.[r.id])); return <><span className="p-redes">{REDES.map((r: any) => <i key={r.id} className={hay.includes(r) ? 'si' : ''}>{RED[r.id]}</i>)}</span><span>{hay.length ? hay.map((r: any) => r.nombre).join(', ') : 'No hay ninguna puesta'}</span></> }],
  ['sitio', 'Ubicación', (d) => <><span><strong>{d.contacto?.calle}</strong></span><span>{d.contacto?.codigoPostal} {d.contacto?.localidad}</span></>],
]

export function Inicio() {
  const { datos: d, error, refresca } = useDatos(), c = useClient({ apiVersion: '2025-02-19' }), router = useRouter(), enClases = useRouterState((s: any) => s?.pantalla === 'clases'), jefe = esJefe(useCurrentUser())
  const [pide, setPide] = useState<Pide | null>(null), [msg, setMsg] = useState<{ t: string; mal?: boolean; des?: () => Promise<void> } | null>(null), pon = useCallback((p: Pide) => { setMsg(null); setPide(p) }, [])
  const hecho = (des: () => Promise<void>) => { setPide(null); refresca(); setMsg({ t: proyecto.seActualizaSola ? 'Guardado. En un minuto sale en la web.' : 'Guardado.', des }) }
  const deshaz = async () => { const f = msg?.des; setMsg({ t: 'Deshaciendo…' }); try { await f?.(); refresca(); setMsg({ t: 'Deshecho. Está como antes.' }) } catch { setMsg({ t: 'No se ha podido deshacer. Mira si tienes internet.', mal: true, des: f }) } }
  const horarioBien = async () => { try { hecho(await guarda(c, [{ id: 'clases', tipo: 'clases', set: { confirmado: true } }])) } catch { setMsg({ t: 'No se ha guardado. Mira si tienes internet y vuelve a probar.', mal: true }) } }
  const n = d ? DIAS.reduce((s, [i]) => s + clasesDe(d, i).length, 0) : 0
  return <main className="p" key={String(enClases)}>
    {enClases && d ? <Clases d={d} pon={pon} vuelve={() => router.navigate({})} bien={horarioBien} /> : <>
      <header className="p-top"><img src={foto(d?.fotos?.escudo, 'escudo').src} alt="" /><h1>¿Qué quieres cambiar?</h1></header>
      <ul className="p-cosas" aria-busy={!d}>
        <li className="p-clases"><button type="button" disabled={!d} onClick={() => { setMsg(null); router.navigate({ pantalla: 'clases' }) }}>{ICONO.clases}<b>Horario de clases</b><span className="p-dato"><span>{d ? `${n} ${n === 1 ? 'clase' : 'clases'} a la semana` : 'Abriendo…'}</span></span>
          <span className="p-tira" aria-hidden="true">{DIAS.map(([i, t]) => <span key={i}><b>{t.slice(0, 3)}</b>{d && clasesDe(d, i).map((q) => <i key={q.clave}><strong>{hora(q.de)}</strong> {q.que.nombre?.es}</i>)}</span>)}</span></button></li>
        {COSAS.map(([que, t, dato]) => <li key={que}><button type="button" disabled={!d} onClick={() => pon({ que })}>{ICONO[que]}<b>{t}</b><span className="p-dato">{d && dato(d)}</span></button></li>)}
      </ul>
      <footer className="p-pie">{proyecto.webUrl && <><a href={proyecto.webUrl} target="_blank" rel="noopener">Ver mi web</a><a href={`${proyecto.webUrl}manual/`} target="_blank" rel="noopener">Ver el manual</a></>}{jefe && <p>Solo lo ves tú, la escuela no: <IntentLink intent="edit" params={{ id: 'textos', type: 'textos' }}>textos, fotos y disciplinas</IntentLink></p>}</footer>
    </>}
    {error && <p className="p-error" role="alert">No hay internet o has salido de tu cuenta. Vuelve a cargar la página.</p>}
    {d && pide && <Hoja d={d} pide={pide} cierra={() => setPide(null)} hecho={hecho} />}
    <div className={`p-msg ${msg?.mal ? 'mal' : ''}`} role="status">{msg && <><b>{msg.t}</b>{msg.des && <button type="button" onClick={deshaz}>Deshacer</button>}<button type="button" onClick={() => setMsg(null)}>Vale</button></>}</div>
  </main>
}
