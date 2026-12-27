// La ventana que se abre al tocar un botón del panel. Una cosa por ventana, botones grandes y un solo «Guardar».
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useClient } from 'sanity'
import { DIAS, HORAS } from '../schemas/piezas'
import { mapas } from '../../src/lib/mapa.mjs'
import { REDES, enlaceRed, telefonoInternacional } from '../../src/lib/redes.mjs'
import { avisoPuesto, cierres, dibujo, hora, type Datos } from './datos'
import { clave, fechaLarga, guarda, hoy, minutos, suma, type Cambio } from './guardar'
import { RED } from './iconos'

/** Qué se abre. `dia` y `clave`: de qué día y qué clase; sin `clave`, una nueva. */
export type Pide = { que: 'clase' | 'apertura' | 'cierres' | 'aviso' | 'telefono' | 'redes' | 'sitio'; dia?: string; clave?: string }
type E = { d: Datos; pide: Pide }
type Listo = { titulo: string; ayuda?: string; cuerpo: ReactNode; error?: string | null; cambios: () => Cambio[]; tocado: boolean; sinPreguntar?: boolean; quitar?: { texto: string; seguro: string; cambios: () => Cambio[] }; guardar?: string }

/* ---------- Piezas ---------- */
const Campo = ({ t, ayuda, children }: { t: string; ayuda?: string; children: ReactNode }) => <label className="h-campo"><b>{t}</b>{ayuda && <small>{ayuda}</small>}{children}</label>
const Opciones = <T extends string>({ v, pon, o, t }: { v: T | T[]; pon: (v: T) => void; o: readonly (readonly [T, string])[]; t: string }) => <div className="h-ops" role="group" aria-label={t}>{o.map(([id, n]) => <button key={id} type="button" aria-pressed={Array.isArray(v) ? v.includes(id) : v === id} onClick={() => pon(id)}>{n}</button>)}</div>
const Hora = ({ t, v, pon }: { t: string; v?: string; pon: (v: string) => void }) => <label className="h-hora"><span>{t}</span><select value={v ?? ''} onChange={(e) => pon(e.target.value)}>{!v && <option value="">Elige</option>}{HORAS.map((h) => <option key={h} value={h}>{hora(h)}</option>)}</select></label>
const Interruptor = ({ v, pon, si, no }: { v: boolean; pon: (v: boolean) => void; si: string; no: string }) => <button type="button" role="switch" aria-checked={v} className="h-int" onClick={() => pon(!v)}><i />{v ? si : no}</button>
/** Varias casillas de texto a la vez. Los espacios de más no cuentan como cambio. */
const sinEspacios = (v: Record<string, string>): Record<string, string> => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x.trim()]))
function useCasillas(ini: Record<string, string>) { const [v, setV] = useState(ini), [v0] = useState(() => JSON.stringify(sinEspacios(ini))), limpio = sinEspacios(v); return { v, limpio, toca: JSON.stringify(limpio) !== v0, pon: (k: string) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }) } }

/* ---------- Una ventana por cosa ---------- */
function Clase({ d, pide }: E): Listo {
  const dia0 = pide.dia!, lista: any[] = d.clases?.[dia0] ?? [], q = lista.find((x) => x._key === pide.clave)
  const [dis, setDis] = useState<string | undefined>(q?.disciplina?._ref), [dias, setDias] = useState([dia0]), [de, setDe] = useState<string>(q?.de ?? '18:00'), [dura, setDura] = useState(q ? minutos(q.a) - minutos(q.de) : 60)
  const a = suma(de, dura), una = (k = clave()) => ({ _key: k, _type: 'clase', disciplina: { _type: 'reference', _ref: dis }, de, a }), duras = [...new Set([45, 60, 75, 90, 120, dura])].filter((x) => x > 0).sort((x, y) => x - y)
  const C = (set: any): Cambio[] => [{ id: 'clases', tipo: 'clases', set }], mas = (i: string, x: any) => [...(d.clases?.[i] ?? []), x]
  return { titulo: q ? 'Cambiar la clase' : 'Añadir clase', tocado: !q || dis !== q.disciplina?._ref || dias[0] !== dia0 || de !== q.de || a !== q.a, sinPreguntar: !q && !dis, error: !dis ? 'Elige qué clase es.' : !dias.length ? 'Elige el día.' : a <= de ? 'Elige cuánto dura.' : null,
    cambios: () => C(!q ? Object.fromEntries(dias.map((i) => [i, mas(i, una())])) : dias[0] === dia0 ? { [dia0]: lista.map((x) => (x._key === q._key ? una(q._key) : x)) } : { [dia0]: lista.filter((x) => x._key !== q._key), [dias[0]]: mas(dias[0], una(q._key)) }),
    quitar: q && { texto: 'Quitar esta clase', seguro: 'Sí, quitarla', cambios: () => C({ [dia0]: lista.filter((x) => x._key !== q._key) }) },
    cuerpo: <><h3>¿Qué clase es?</h3><div className="h-figs" role="group" aria-label="Qué clase es">{d.disciplinas.filter((x) => !x.oculta || x._id === dis).map((x) => { const f = dibujo(d, x); return <button key={x._id} type="button" aria-pressed={dis === x._id} onClick={() => setDis(x._id)}><img className={f.foto ? 'cubre' : ''} src={f.src} alt="" /><b>{x.nombre?.es}</b></button> })}</div><p>¿No está? Pídesela a quien os lleva la web.</p>
      <h3>{q ? '¿Qué día?' : '¿Qué días?'}</h3>{!q && <p>Si se repite, marca todos los días.</p>}<Opciones t="Día" v={dias} pon={(i) => setDias(q ? [i] : dias.includes(i) ? dias.filter((x) => x !== i) : [...dias, i])} o={DIAS as readonly (readonly [string, string])[]} />
      <h3>¿A qué hora?</h3><div className="h-fila"><Hora t="Empieza" v={de} pon={setDe} /><p className="h-dice">Acaba a las <b>{hora(a)}</b></p></div>
      <h3>¿Cuánto dura?</h3><Opciones t="Duración" v={String(dura)} pon={(v) => setDura(+v)} o={duras.map((x) => [String(x), x === 60 ? '1 hora' : x === 90 ? 'Hora y media' : x === 120 ? '2 horas' : `${x} min`] as const)} /></> }
}

function Apertura({ d }: E): Listo {
  const ini = () => Object.fromEntries(DIAS.map(([i]) => [i, { _type: 'dia', ...d.apertura?.[i] }])) as Record<string, any>, [s, setS] = useState(ini), [v0] = useState(() => JSON.stringify(ini()))
  const pon = (i: string, x: any) => setS((q) => ({ ...q, [i]: { ...q[i], ...x } })), malo = DIAS.find(([i]) => { const h = s[i]; return !h.cerrado && (!h.abre || !h.cierra || h.abre >= h.cierra || (h.partido && (!h.abre2 || !h.cierra2 || h.abre2 <= h.cierra || h.abre2 >= h.cierra2))) })
  return { titulo: '¿A qué hora abrís?', tocado: JSON.stringify(s) !== v0, error: malo ? `Revisa las horas del ${malo[1].toLowerCase()}.` : null, cambios: () => [{ id: 'apertura', tipo: 'apertura', set: s }],
    cuerpo: <ul className="h-dias">{DIAS.map(([i, t]) => { const h = s[i]; return <li key={i}><h3>{t}</h3><Interruptor v={!h.cerrado} pon={(x) => pon(i, { cerrado: !x, ...(x && !h.abre ? { abre: '09:00', cierra: '21:00' } : {}) })} si="Abierto" no="Cerrado" />
      {!h.cerrado && <div className="h-fila"><Hora t="Abre" v={h.abre} pon={(x) => pon(i, { abre: x })} /><Hora t="Cierra" v={h.cierra} pon={(x) => pon(i, { cierra: x })} />{h.partido && <><Hora t="Vuelve a abrir" v={h.abre2} pon={(x) => pon(i, { abre2: x })} /><Hora t="Cierra" v={h.cierra2} pon={(x) => pon(i, { cierra2: x })} /></>}<button type="button" className="h-enlace" onClick={() => pon(i, h.partido ? { partido: false } : { partido: true, abre2: h.abre2 ?? suma(h.cierra, 120), cierra2: h.cierra2 ?? suma(h.cierra, 360) })}>{h.partido ? 'No cierra a mediodía' : 'Cierra a mediodía'}</button></div>}
      {i === 'lunes' && <button type="button" className="h-enlace h-enlace--todo" onClick={() => setS((q) => ({ ...q, ...Object.fromEntries(['martes', 'miercoles', 'jueves', 'viernes'].map((x) => [x, { ...q.lunes }])) }))}>Poner lo mismo de martes a viernes</button>}</li> })}</ul> }
}

function Cierres({ d }: E): Listo {
  const todos: any[] = d.apertura?.diasEspeciales ?? [], vivos = cierres(d), [des, setDes] = useState(''), [has, setHas] = useState(''), [tipo, setTipo] = useState<'cerrado' | 'horario' | 'llama'>('cerrado'), [ab, setAb] = useState('09:00'), [ci, setCi] = useState('13:00'), [fuera, setFuera] = useState<string[]>([])
  const n = des && { _key: clave(), _type: 'diaEspecial', desde: des, ...(has && has !== des && { hasta: has }), tipo, ...(tipo === 'horario' && { abre: ab, cierra: ci }) }
  return { titulo: '¿Qué días cerráis?', ayuda: 'Festivos, vacaciones o días con otro horario. La web lo dice sola cuando llega el día.', tocado: !!des || fuera.length > 0, error: has && has < des ? 'El último día tiene que ir después del primero.' : n && tipo === 'horario' && ab >= ci ? 'Revisa las horas.' : null, cambios: () => [{ id: 'apertura', tipo: 'apertura', set: { diasEspeciales: [...todos.filter((e) => !fuera.includes(e._key)), ...(n ? [n] : [])] } }],
    cuerpo: <><div className="h-fila"><Campo t="Primer día"><input type="date" min={hoy()} value={des} onChange={(e) => setDes(e.target.value)} /></Campo><Campo t="Último día" ayuda="Solo si son varios."><input type="date" min={des || hoy()} value={has} onChange={(e) => setHas(e.target.value)} /></Campo></div>
      <h3>¿Qué pasa esos días?</h3><Opciones t="Qué pasa" v={tipo} pon={setTipo} o={[['cerrado', 'Está cerrado'], ['horario', 'Abre a otras horas'], ['llama', 'No es seguro, que llamen']]} />{tipo === 'horario' && <div className="h-fila"><Hora t="Abre" v={ab} pon={setAb} /><Hora t="Cierra" v={ci} pon={setCi} /></div>}
      {vivos.length > 0 && <><h3>Ya apuntados</h3><ul className="h-lista">{vivos.map((e) => { const f = fuera.includes(e._key); return <li key={e._key} className={f ? 'fuera' : ''}><span><b>{fechaLarga(e.desde)}{e.hasta && e.hasta !== e.desde ? ` al ${fechaLarga(e.hasta)}` : ''}</b>{e.motivo?.es ? `${e.motivo.es}. ` : ''}{e.tipo === 'horario' ? `De ${hora(e.abre)} a ${hora(e.cierra)}` : e.tipo === 'llama' ? 'Que llamen antes' : 'Cerrado'}</span><button type="button" onClick={() => setFuera(f ? fuera.filter((x) => x !== e._key) : [...fuera, e._key])}>{f ? 'Dejarlo' : 'Quitar'}</button></li> })}</ul></>}</> }
}

function Aviso({ d }: E): Listo {
  const puesto = avisoPuesto(d), a = puesto ? d.aviso : {}, [es, setEs] = useState<string>(a.texto?.es ?? ''), [ca, setCa] = useState<string>(a.texto?.ca ?? ''), [dos, setDos] = useState(!!a.texto?.ca), [h, setH] = useState<string>(a.hasta ?? ''), toca = es !== (a.texto?.es ?? '') || ca !== (a.texto?.ca ?? '') || h !== (a.hasta ?? '')
  return { titulo: puesto ? 'El aviso de la web' : 'Poner un aviso', ayuda: 'Sale arriba del todo, lo primero que se lee.', tocado: !puesto || toca, sinPreguntar: !toca, guardar: puesto ? 'Guardar' : 'Poner el aviso', error: !es.trim() ? 'Escribe el aviso.' : h && h < hoy() ? 'Ese día ya ha pasado.' : null,
    cambios: () => [{ id: 'aviso', tipo: 'aviso', set: { activo: true, texto: { _type: 'corto', es: es.trim(), ca: dos ? ca.trim() : '' }, ...(h && { hasta: h }) }, unset: ['desde', ...(h ? [] : ['hasta'])] }], quitar: puesto ? { texto: 'Quitar el aviso', seguro: 'Sí, quitarlo', cambios: () => [{ id: 'aviso', tipo: 'aviso', set: { activo: false } }] } : undefined,
    cuerpo: <><Campo t="¿Qué quieres decir?" ayuda={es.length > 110 ? 'Es largo. Mejor una frase corta.' : undefined}><textarea rows={3} value={es} onChange={(e) => setEs(e.target.value)} placeholder="En agosto abrimos solo por la tarde" /></Campo>
      {dos ? <Campo t="En catalán" ayuda={ca && ca === a.texto?.ca && es !== a.texto?.es ? 'Has cambiado el de arriba: revisa también este.' : 'Si lo dejas vacío, sale en castellano.'}><textarea rows={3} value={ca} onChange={(e) => setCa(e.target.value)} /></Campo> : <button type="button" className="h-enlace" onClick={() => setDos(true)}>Escribirlo también en catalán</button>}
      <Campo t="¿Hasta qué día?" ayuda="Se quita solo al acabar ese día. Vacío: hasta que lo quites tú."><input type="date" min={hoy()} value={h} onChange={(e) => setH(e.target.value)} /></Campo></> }
}

function Telefono({ d }: E): Listo {
  const c = d.contacto ?? {}, k = useCasillas({ telefono: c.telefono ?? '', whatsapp: c.whatsapp ?? '', email: c.email ?? '' }), v = k.limpio, t = telefonoInternacional(v.telefono)
  return { titulo: 'Teléfono y WhatsApp', ayuda: 'Cambia en toda la web a la vez.', tocado: k.toca, error: !v.telefono ? 'Falta el teléfono.' : t === null ? 'El teléfono no parece correcto.' : telefonoInternacional(v.whatsapp) === null ? 'El WhatsApp no parece correcto.' : v.email && !/^\S+@\S+\.\w{2,}$/.test(v.email) ? 'Revisa el correo.' : null, cambios: () => [{ id: 'contacto', tipo: 'contacto', set: v }],
    cuerpo: <><Campo t="Teléfono"><input type="tel" value={k.v.telefono} onChange={k.pon('telefono')} /></Campo>
      <Campo t="WhatsApp" ayuda="Aquí os escribe quien quiere probar una clase."><input type="tel" value={k.v.whatsapp} onChange={k.pon('whatsapp')} /></Campo>{!v.whatsapp && t && <button type="button" className="h-enlace" onClick={() => k.pon('whatsapp')({ target: { value: v.telefono } })}>Es el mismo: {v.telefono}</button>}
      <Campo t="Correo" ayuda="Si lo dejas vacío, no sale."><input type="email" value={k.v.email} onChange={k.pon('email')} autoCapitalize="none" /></Campo></> }
}

/** «https://www.facebook.com/EscuelaGarra/» se enseña como «EscuelaGarra»: es más corto y lleva al mismo sitio. */
const usuario = (id: string, v = '') => { const u = enlaceRed(id, v); if (!u) return v; const p = new URL(u).pathname.split('/').filter(Boolean), n = p[0]?.replace(/^@/, ''); return p.length === 1 && enlaceRed(id, n) === u ? n : v }
function Redes({ d }: E): Listo {
  const k = useCasillas(Object.fromEntries(REDES.map((r: any) => [r.id, usuario(r.id, d.contacto?.redes?.[r.id])]))), mal = REDES.find((r: any) => enlaceRed(r.id, k.v[r.id]) === null)
  return { titulo: 'Redes sociales', ayuda: 'Escribe vuestro usuario o pega el enlace. Las que dejes vacías no salen en la web.', tocado: k.toca, error: mal ? `Revisa ${mal.nombre}: escribe el usuario, como @garra, o pega el enlace.` : null, cambios: () => [{ id: 'contacto', tipo: 'contacto', set: { redes: k.limpio } }],
    cuerpo: <ul className="h-redes">{REDES.map((r: any) => { const u = enlaceRed(r.id, k.v[r.id]); return <li key={r.id}>{RED[r.id]}<Campo t={r.nombre}><input value={k.v[r.id]} onChange={k.pon(r.id)} autoCapitalize="none" autoCorrect="off" spellCheck={false} /></Campo>{u && <a className="h-enlace" href={u} target="_blank" rel="noopener noreferrer">Comprobar que es la vuestra</a>}</li> })}</ul> }
}

const PROVINCIA: Record<string, string> = { '08': 'Barcelona', '17': 'Girona', '25': 'Lleida', '43': 'Tarragona' }
function Sitio({ d }: E): Listo {
  const c = d.contacto ?? {}, k = useCasillas({ calle: c.calle ?? '', codigoPostal: c.codigoPostal ?? '', localidad: c.localidad ?? '' }), v = k.limpio, url = mapas(k.toca ? v : c).mapa, [ve, setVe] = useState(url)
  useEffect(() => { const t = setTimeout(() => setVe(url), 900); return () => clearTimeout(t) }, [url])
  // Al cambiar la dirección se borra el punto exacto, y el mapa de la web busca la nueva
  return { titulo: '¿Dónde estáis?', tocado: k.toca, error: !Object.values(v).every(Boolean) ? 'No puede quedar nada vacío.' : /^\d{5}$/.test(v.codigoPostal) ? null : 'El código postal son cinco números.', cambios: () => [{ id: 'contacto', tipo: 'contacto', set: { ...v, provincia: PROVINCIA[v.codigoPostal.slice(0, 2)] ?? c.provincia }, unset: ['lat', 'lng'] }],
    cuerpo: <><Campo t="Calle y número"><input value={k.v.calle} onChange={k.pon('calle')} /></Campo><div className="h-fila"><Campo t="Código postal"><input inputMode="numeric" value={k.v.codigoPostal} onChange={k.pon('codigoPostal')} /></Campo><Campo t="Población"><input value={k.v.localidad} onChange={k.pon('localidad')} /></Campo></div>
      <iframe key={ve} className="h-mapa" src={ve} title="Mapa de Google con vuestra dirección" referrerPolicy="no-referrer-when-downgrade" /><p>{k.toca ? 'Mira que el punto rojo esté en su sitio. Si os mudáis, avisad también a quien os lleva la web: hay frases que hablan del polígono.' : 'Este es el punto que sale en la web.'}</p></> }
}

const VENTANA: Record<Pide['que'], (e: E) => Listo> = { clase: Clase, apertura: Apertura, cierres: Cierres, aviso: Aviso, telefono: Telefono, redes: Redes, sitio: Sitio }

export function Hoja({ d, pide, cierra, hecho }: E & { cierra: () => void; hecho: (deshacer: () => Promise<void>) => void }) {
  // Los datos son los de cuando se abrió: si llega un cambio de fuera, no se mueve lo que se está escribiendo
  const [usa] = useState(() => VENTANA[pide.que]), [d0] = useState(d), h = usa({ d: d0, pide }), c = useClient({ apiVersion: '2025-02-19' }), ref = useRef<HTMLDialogElement>(null), [va, setVa] = useState(false), [mal, setMal] = useState(''), [pregunta, setPregunta] = useState<'' | 'salir' | 'quitar'>('')
  const sal = () => { if (va) return; if (h.tocado && !h.sinPreguntar && !pregunta) setPregunta('salir'); else cierra() }
  useEffect(() => { ref.current!.showModal(); ref.current!.querySelector<HTMLElement>('h2')?.focus() }, [])
  const haz = async (f: () => Cambio[]) => { setVa(true); setMal(''); try { hecho(await guarda(c, f())) } catch (e: any) { setVa(false); setMal(/permission|403|Insufficient/i.test(String(e?.message)) ? 'Tu cuenta no tiene permiso para cambiar la web.' : 'No se ha guardado. Mira si tienes internet y vuelve a probar.') } }
  return <dialog ref={ref} className="hoja" aria-labelledby="hoja-t" onCancel={(e) => { e.preventDefault(); sal() }}>
    <form onSubmit={(e) => { e.preventDefault(); if (va) return; if (h.error) { setPregunta(''); return setMal(h.error) } haz(h.cambios) }}>
      <header><h2 id="hoja-t" tabIndex={-1}>{h.titulo}</h2><button type="button" className="h-x" onClick={sal} aria-label="Cerrar">✕</button></header>
      <div className="h-cuerpo" onInput={() => mal && setMal('')} onClick={() => mal && setMal('')}>{h.ayuda && <p>{h.ayuda}</p>}{h.cuerpo}{h.quitar && <button type="button" className="h-quitar" onClick={() => setPregunta('quitar')}>{h.quitar.texto}</button>}</div>
      <footer>{mal && <p className="h-mal" role="alert">{mal}</p>}
        {pregunta === 'salir' ? <><p>No has guardado los cambios.</p><button type="button" className="h-b h-b--no" onClick={cierra}>Salir sin guardar</button><button type="submit" className="h-b" disabled={va}>{va ? 'Guardando…' : 'Guardar'}</button></>
          : pregunta === 'quitar' ? <><p>¿Seguro? Después puedes deshacerlo.</p><button type="button" className="h-b h-b--no" onClick={() => setPregunta('')}>No, dejarlo</button><button type="button" className="h-b" disabled={va} onClick={() => haz(h.quitar!.cambios)}>{va ? 'Un momento…' : h.quitar!.seguro}</button></>
          : <><button type="button" className="h-b h-b--no" onClick={sal}>Cancelar</button><button type="submit" className="h-b" disabled={va || !h.tocado}>{va ? 'Guardando…' : h.guardar ?? 'Guardar'}</button></>}</footer>
    </form>
  </dialog>
}
