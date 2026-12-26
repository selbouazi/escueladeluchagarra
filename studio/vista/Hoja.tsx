// La ventana que se abre al tocar algo. Una pregunta por ventana, botones grandes y un solo «Guardar».
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useClient } from 'sanity'
import { DIAS, HORAS } from '../schemas/piezas'
import { REDES, enlaceRed, telefonoInternacional } from '../../src/lib/redes.mjs'
import { MUNECOS, foto, hora, type Datos } from './datos'
import { clave, fechaLarga, guarda, hoy, minutos, suma, type Cambio } from './guardar'

export type Pide = { doc: string; tipo: string; campo?: string; que: string }
type E = { d: Datos; pide: Pide; pon: (p: Pide) => void }
type Listo = { titulo: string; ayuda?: string; cuerpo: ReactNode; error?: string | null; cambios?: () => Cambio[] | Promise<Cambio[]>; tocado?: boolean; quitar?: { texto: string; seguro: string; cambios: () => Cambio[] }; guardar?: string }

/* ---------- Piezas ---------- */
const Campo = ({ t, ayuda, children }: { t: string; ayuda?: string; children: ReactNode }) => <label className="h-campo"><b>{t}</b>{ayuda && <small>{ayuda}</small>}{children}</label>
const Opciones = <T extends string>({ v, pon, o, t }: { v?: T; pon: (v: T) => void; o: [T, string][]; t: string }) => <div className="h-ops" role="group" aria-label={t}>{o.map(([id, n]) => <button key={id} type="button" aria-pressed={v === id} onClick={() => pon(id)}>{n}</button>)}</div>
const Hora = ({ t, v, pon }: { t: string; v?: string; pon: (v: string) => void }) => <label className="h-hora"><span>{t}</span><select value={v ?? ''} onChange={(e) => pon(e.target.value)}>{!v && <option value="">Elige</option>}{HORAS.map((h) => <option key={h} value={h}>{hora(h)}</option>)}</select></label>
const Interruptor = ({ v, pon, si, no }: { v: boolean; pon: (v: boolean) => void; si: string; no: string }) => <button type="button" role="switch" aria-checked={v} className="h-int" onClick={() => pon(!v)}><i />{v ? si : no}</button>

/** Un texto en castellano y catalán. */
function useDos(v: any, largo: boolean) {
  const [es, setEs] = useState<string>(v?.es ?? ''), [ca, setCa] = useState<string>(v?.ca ?? '')
  const toca = es !== (v?.es ?? '') || ca !== (v?.ca ?? ''), viejo = es !== (v?.es ?? '') && ca === (v?.ca ?? '') && !!ca
  const C = largo ? 'textarea' : 'input'
  return { es, ca, toca, valor: { _type: largo ? 'largo' : 'corto', es: es.trim(), ca: ca.trim() }, ui: (t = 'En castellano') => <><Campo t={t}><C value={es} onChange={(e: any) => setEs(e.target.value)} {...(largo ? { rows: Math.min(7, Math.max(3, es.split('\n').length + 1)) } : {})} /></Campo><Campo t="En catalán" ayuda={viejo ? 'Has cambiado el castellano: revisa también este.' : 'Si lo dejas vacío, sale el castellano.'}><C value={ca} onChange={(e: any) => setCa(e.target.value)} {...(largo ? { rows: Math.min(7, Math.max(2, ca.split('\n').length + 1)) } : {})} /></Campo></> }
}

/* ---------- Una ventana por cosa ---------- */
const LARGOS = new Set(['portadaTitular', 'portadaTexto', 'clasesTexto', 'infantilTexto', 'infantilValores', 'primeraTexto', 'traer', 'cronometroTexto', 'dondeTexto', 'seoTexto'])
const POR_LINEA: Record<string, string> = { portadaTitular: 'Cada línea sale en su renglón. Mejor tres líneas cortas.', infantilValores: 'Escribe uno en cada línea.', traer: 'Escribe una cosa en cada línea.', opinionesTitulo: 'No borres {cinco} ni {total}: se cambian solos por los números de Google.' }
function Texto({ d, pide }: E): Listo {
  const c = pide.campo!.split('.')[0], l = LARGOS.has(c), t = useDos(d.textos?.[c], l)
  return { titulo: `Cambiar ${pide.que}`, ayuda: POR_LINEA[c], cuerpo: t.ui(), tocado: t.toca, error: t.es.trim() ? null : 'Escribe algo en castellano.', cambios: () => [{ id: 'textos', tipo: 'textos', set: { [c]: t.valor } }] }
}
function Buscador({ d }: E): Listo {
  const a = useDos(d.textos?.seoTitulo, false), b = useDos(d.textos?.seoTexto, true)
  return { titulo: 'Cómo sales en Google', ayuda: 'Lo que lee la gente al buscaros. Google tarda unos días en cambiarlo.', tocado: a.toca || b.toca, error: a.es.trim() && b.es.trim() ? null : 'Escribe el título y el texto en castellano.', cambios: () => [{ id: 'textos', tipo: 'textos', set: { seoTitulo: a.valor, seoTexto: b.valor } }],
    cuerpo: <><h3>Título</h3>{a.ui()}<h3>Texto</h3><p>No borres {'{telefono}'}: se cambia solo por vuestro teléfono.</p>{b.ui()}</> }
}
function Opinion({ d, pide }: E): Listo {
  const k = /"(.+)"/.exec(pide.campo!)?.[1], todas: any[] = d.textos?.opiniones ?? [], o = todas.find((q) => q._key === k), [t, setT] = useState(o?.texto ?? ''), [a, setA] = useState(o?.autor ?? ''), nueva = { _key: k ?? clave(), _type: 'opinion', texto: t.trim(), ...(a.trim() && { autor: a.trim() }) }, C = (x: any[]) => [{ id: 'textos', tipo: 'textos', set: { opiniones: x } }]
  return { titulo: o ? 'Cambiar la opinión' : 'Añadir una opinión', ayuda: 'Cópiala tal cual de Google.', tocado: t !== (o?.texto ?? '') || a !== (o?.autor ?? ''), error: t.trim() ? null : 'Pega aquí la opinión.', cambios: () => C(o ? todas.map((q) => (q._key === k ? nueva : q)) : [...todas, nueva]), quitar: o && { texto: 'Quitar esta opinión', seguro: 'Sí, quitarla', cambios: () => C(todas.filter((q) => q._key !== k)) },
    cuerpo: <><Campo t="Qué dice"><textarea rows={4} value={t} onChange={(e) => setT(e.target.value)} /></Campo><Campo t="Quién la escribió" ayuda="Solo si te da permiso. Si no, déjalo vacío."><input value={a} onChange={(e) => setA(e.target.value)} /></Campo></> }
}

function Clase({ d, pide }: E): Listo {
  const m = /^(\w+)(?:\[_key=="(.+)"\])?/.exec(pide.campo!)!, dia0 = m[1], lista: any[] = d.clases?.[dia0] ?? [], q = lista.find((x) => x._key === m[2])
  const [dis, setDis] = useState<string | undefined>(q?.disciplina?._ref), [dia, setDia] = useState(dia0), [de, setDe] = useState<string>(q?.de ?? '18:00'), [dura, setDura] = useState(q ? minutos(q.a) - minutos(q.de) : 60)
  const a = suma(de, dura), n = { _key: q?._key ?? clave(), _type: 'clase', disciplina: { _type: 'reference', _ref: dis }, de, a }, duras = [...new Set([45, 60, 75, 90, 120, dura])].filter((x) => x > 0).sort((x, y) => x - y)
  const C = (set: any) => [{ id: 'clases', tipo: 'clases', set }]
  return { titulo: q ? 'Cambiar la clase' : 'Añadir una clase', tocado: !q || dis !== q.disciplina?._ref || dia !== dia0 || de !== q.de || a !== q.a, error: !dis ? 'Elige qué clase es.' : a <= de ? 'Elige cuánto dura.' : null,
    cambios: () => C(dia === dia0 ? { [dia]: q ? lista.map((x) => (x._key === q._key ? n : x)) : [...lista, n] } : { [dia0]: lista.filter((x) => x._key !== q?._key), [dia]: [...(d.clases?.[dia] ?? []), n] }), quitar: q && { texto: 'Quitar esta clase', seguro: 'Sí, quitarla', cambios: () => C({ [dia0]: lista.filter((x) => x._key !== q._key) }) },
    cuerpo: <><h3>¿Qué clase es?</h3><div className="h-figs" role="group" aria-label="Qué clase es">{d.disciplinas.filter((x) => !x.oculta || x._id === dis).map((x) => { const f = x.infantil ? foto(d.fotos?.mural, 'mural') : foto(x.foto); return <button key={x._id} type="button" aria-pressed={dis === x._id} onClick={() => setDis(x._id)}><img className={f.src ? 'cubre' : ''} src={f.src ?? MUNECOS[x.muneco ?? 'boxeo']} alt="" /><b>{x.nombre?.es}</b></button> })}</div>
      <h3>¿Qué día?</h3><Opciones t="Día" v={dia} pon={setDia} o={DIAS.map(([i, t]) => [i, t] as [string, string])} />
      <h3>¿A qué hora?</h3><div className="h-fila"><Hora t="Empieza" v={de} pon={setDe} /><p className="h-dice">Acaba a las <b>{hora(a)}</b></p></div>
      <h3>¿Cuánto dura?</h3><Opciones t="Duración" v={String(dura)} pon={(v) => setDura(+v)} o={duras.map((x) => [String(x), x === 60 ? '1 hora' : x === 90 ? 'Hora y media' : x === 120 ? '2 horas' : `${x} min`])} /></> }
}
function Confirmar({ d }: E): Listo {
  const si = !!d.clases?.confirmado
  return { titulo: si ? 'El horario está repasado' : '¿Está bien el horario de clases?', ayuda: si ? 'La web lo enseña como el de verdad.' : 'La web avisa de que es de muestra. Repásalo y, si está bien, quitamos el aviso.', cuerpo: null, tocado: true, guardar: si ? 'Volver a avisar de que es de muestra' : 'Sí, es el de verdad', cambios: () => [{ id: 'clases', tipo: 'clases', set: { confirmado: !si } }] }
}

function Apertura({ d }: E): Listo {
  const ini = () => Object.fromEntries(DIAS.map(([i]) => [i, { _type: 'dia', ...d.apertura?.[i] }])) as Record<string, any>, [s, setS] = useState(ini), [v0] = useState(() => JSON.stringify(ini()))
  const pon = (i: string, x: any) => setS((q) => ({ ...q, [i]: { ...q[i], ...x } })), malo = DIAS.find(([i]) => { const h = s[i]; return !h.cerrado && (!h.abre || !h.cierra || h.abre >= h.cierra || (h.partido && (!h.abre2 || !h.cierra2 || h.abre2 <= h.cierra || h.abre2 >= h.cierra2))) })
  return { titulo: '¿A qué hora abrís?', tocado: JSON.stringify(s) !== v0, error: malo ? `Revisa las horas del ${malo[1].toLowerCase()}.` : null, cambios: () => [{ id: 'apertura', tipo: 'apertura', set: s }],
    cuerpo: <><ul className="h-dias">{DIAS.map(([i, t]) => { const h = s[i]; return <li key={i}><h3>{t}</h3><Interruptor v={!h.cerrado} pon={(x) => pon(i, { cerrado: !x, ...(x && !h.abre ? { abre: '09:00', cierra: '21:00' } : {}) })} si="Abierto" no="Cerrado" />
      {!h.cerrado && <div className="h-fila"><Hora t="Abre" v={h.abre} pon={(x) => pon(i, { abre: x })} /><Hora t="Cierra" v={h.cierra} pon={(x) => pon(i, { cierra: x })} />{h.partido && <><Hora t="Vuelve a abrir" v={h.abre2} pon={(x) => pon(i, { abre2: x })} /><Hora t="Cierra" v={h.cierra2} pon={(x) => pon(i, { cierra2: x })} /></>}<button type="button" className="h-enlace" onClick={() => pon(i, h.partido ? { partido: false } : { partido: true, abre2: h.abre2 ?? suma(h.cierra, 120), cierra2: h.cierra2 ?? suma(h.cierra, 360) })}>{h.partido ? 'No cierra a mediodía' : 'Cierra a mediodía'}</button></div>}</li> })}</ul>
      <button type="button" className="h-enlace" onClick={() => setS((q) => ({ ...q, ...Object.fromEntries(['martes', 'miercoles', 'jueves', 'viernes'].map((i) => [i, { ...q.lunes }])) }))}>Poner de martes a viernes lo mismo que el lunes</button></> }
}
function Especiales({ d }: E): Listo {
  const todos: any[] = d.apertura?.diasEspeciales ?? [], [des, setDes] = useState(''), [has, setHas] = useState(''), [tipo, setTipo] = useState<'cerrado' | 'horario' | 'llama'>('cerrado'), [ab, setAb] = useState('09:00'), [ci, setCi] = useState('13:00'), [mot, setMot] = useState(''), [fuera, setFuera] = useState<string[]>([])
  const vivos = todos.filter((e) => (e.hasta || e.desde) >= hoy()).sort((a, b) => a.desde.localeCompare(b.desde)), n = des && { _key: clave(), _type: 'diaEspecial', desde: des, ...(has && has !== des && { hasta: has }), tipo, ...(tipo === 'horario' && { abre: ab, cierra: ci }), ...(mot.trim() && { motivo: { _type: 'corto', es: mot.trim() } }) }
  return { titulo: '¿Qué días cerráis?', ayuda: 'Festivos, vacaciones o días con otro horario. La web lo avisa sola cuando llegue el día.', tocado: !!des || fuera.length > 0, error: has && has < des ? 'El último día tiene que ir después del primero.' : tipo === 'horario' && ab >= ci ? 'Revisa las horas.' : null, cambios: () => [{ id: 'apertura', tipo: 'apertura', set: { diasEspeciales: [...todos.filter((e) => !fuera.includes(e._key)), ...(n ? [n] : [])] } }],
    cuerpo: <><div className="h-fila"><Campo t="Primer día"><input type="date" min={hoy()} value={des} onChange={(e) => setDes(e.target.value)} /></Campo><Campo t="Último día" ayuda="Solo si son varios."><input type="date" min={des || hoy()} value={has} onChange={(e) => setHas(e.target.value)} /></Campo></div>
      <h3>¿Qué pasa esos días?</h3><Opciones t="Qué pasa" v={tipo} pon={setTipo} o={[['cerrado', 'Está cerrado'], ['horario', 'Abre a otras horas'], ['llama', 'No es seguro, que llamen']]} />{tipo === 'horario' && <div className="h-fila"><Hora t="Abre" v={ab} pon={setAb} /><Hora t="Cierra" v={ci} pon={setCi} /></div>}
      <Campo t="Motivo" ayuda="Para acordaros vosotros. No sale en la web."><input value={mot} onChange={(e) => setMot(e.target.value)} placeholder="Vacaciones, fiesta mayor…" /></Campo>
      {vivos.length > 0 && <><h3>Ya apuntados</h3><ul className="h-lista">{vivos.map((e) => { const f = fuera.includes(e._key); return <li key={e._key} className={f ? 'fuera' : ''}><span><b>{fechaLarga(e.desde)}{e.hasta && e.hasta !== e.desde ? ` al ${fechaLarga(e.hasta)}` : ''}</b>{e.motivo?.es ? `${e.motivo.es}. ` : ''}{e.tipo === 'horario' ? `De ${hora(e.abre)} a ${hora(e.cierra)}` : e.tipo === 'llama' ? 'Que llamen antes' : 'Cerrado'}</span><button type="button" onClick={() => setFuera(f ? fuera.filter((x) => x !== e._key) : [...fuera, e._key])}>{f ? 'Dejarlo' : 'Quitar'}</button></li> })}</ul></>}</> }
}
function Aviso({ d }: E): Listo {
  const a = d.aviso ?? {}, t = useDos(a.texto, true), [h, setH] = useState<string>(a.hasta ?? ''), puesto = !!a.activo && !!a.texto?.es
  return { titulo: puesto ? 'El aviso de la web' : 'Poner un aviso en la web', ayuda: 'Sale arriba del todo, lo primero que se lee. Por ejemplo: «En agosto abrimos solo por la tarde».', tocado: !puesto || t.toca || h !== (a.hasta ?? ''), guardar: puesto ? 'Guardar' : 'Poner el aviso', error: !t.es.trim() ? 'Escribe el aviso.' : h && h < hoy() ? 'Ese día ya ha pasado.' : null,
    cambios: () => [{ id: 'aviso', tipo: 'aviso', set: { activo: true, texto: { ...t.valor, _type: 'corto' }, ...(h && { hasta: h }) }, unset: ['desde', ...(h ? [] : ['hasta'])] }], quitar: puesto ? { texto: 'Quitar el aviso', seguro: 'Sí, quitarlo', cambios: () => [{ id: 'aviso', tipo: 'aviso', set: { activo: false } }] } : undefined,
    cuerpo: <>{t.ui('Qué quieres decir')}<Campo t="¿Hasta qué día?" ayuda="Se quita solo al acabar ese día. Vacío: hasta que lo quites tú."><input type="date" min={hoy()} value={h} onChange={(e) => setH(e.target.value)} /></Campo></> }
}

function Contacto({ d }: E): Listo {
  const c = d.contacto ?? {}, [v, setV] = useState<Record<string, string>>(() => ({ telefono: c.telefono ?? '', whatsapp: c.whatsapp ?? '', email: c.email ?? '', ...Object.fromEntries(REDES.map((r: any) => [r.id, c.redes?.[r.id] ?? ''])) })), [v0] = useState(v), pon = (k: string) => (e: any) => setV({ ...v, [k]: e.target.value })
  const mal = !v.telefono.trim() ? 'Falta el teléfono.' : telefonoInternacional(v.telefono) === null ? 'El teléfono no parece correcto.' : telefonoInternacional(v.whatsapp) === null ? 'El WhatsApp no parece correcto.' : v.email.trim() && !/^\S+@\S+\.\w{2,}$/.test(v.email.trim()) ? 'Revisa el correo.' : REDES.filter((r: any) => enlaceRed(r.id, v[r.id]) === null).map((r: any) => `Revisa ${r.nombre}: pega el enlace o escribe el usuario.`)[0]
  return { titulo: 'Teléfono y redes', ayuda: 'Lo que dejes vacío no sale en la web.', tocado: JSON.stringify(v) !== JSON.stringify(v0), error: mal ?? null, cambios: () => [{ id: 'contacto', tipo: 'contacto', set: { telefono: v.telefono.trim(), whatsapp: v.whatsapp.trim(), email: v.email.trim(), redes: Object.fromEntries(REDES.map((r: any) => [r.id, v[r.id].trim()])) } }],
    cuerpo: <><Campo t="Teléfono"><input id="h-telefono" type="tel" value={v.telefono} onChange={pon('telefono')} /></Campo><Campo t="WhatsApp" ayuda="Aquí os llegan las peticiones de clase."><input id="h-whatsapp" type="tel" value={v.whatsapp} onChange={pon('whatsapp')} placeholder="690 07 60 67" /></Campo><Campo t="Correo"><input id="h-email" type="email" value={v.email} onChange={pon('email')} /></Campo><h3>Redes sociales</h3><p>Escribe el usuario, como @garra, o pega el enlace.</p>{REDES.map((r: any) => <Campo key={r.id} t={r.nombre}><input id={`h-${r.id}`} value={v[r.id]} onChange={pon(r.id)} autoCapitalize="none" spellCheck={false} /></Campo>)}</> }
}
/** Varias casillas sencillas del mismo documento. */
function useCasillas(o: any, l: [string, string, any?][]) { const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(l.map(([k]) => [k, String(o?.[k] ?? '').replace('.', l.find((x) => x[0] === k)?.[2]?.inputMode ? ',' : '.')]))), [v0] = useState(v); return { v, toca: JSON.stringify(v) !== JSON.stringify(v0), ui: l.map(([k, t, p]) => <Campo key={k} t={t}><input value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} {...p} /></Campo>) } }
function Direccion({ d }: E): Listo {
  const k = useCasillas(d.contacto, [['calle', 'Calle y número'], ['codigoPostal', 'Código postal'], ['localidad', 'Población'], ['provincia', 'Provincia']]), v = k.v
  return { titulo: 'La dirección', ayuda: 'Si os mudáis de verdad, avisa también a quien os lleva la web: hay que mover el punto del mapa.', cuerpo: k.ui, tocado: k.toca, error: !Object.values(v).every((x) => x.trim()) ? 'No puede quedar nada vacío.' : /^\d{5}$/.test(v.codigoPostal.trim()) ? null : 'El código postal son cinco números.', cambios: () => [{ id: 'contacto', tipo: 'contacto', set: Object.fromEntries(Object.entries(v).map(([a, b]) => [a, b.trim()])) }] }
}
function Nota({ d }: E): Listo {
  const N = { inputMode: 'decimal' }, k = useCasillas(d.contacto?.valoracion, [['media', 'Nota media', N], ['numero', 'Opiniones en total', N], ['cinco', 'Cuántas son de cinco estrellas', N]]), n = Object.fromEntries(Object.entries(k.v).map(([a, b]) => [a, Number(b.replace(',', '.'))]))
  return { titulo: 'La nota de Google', ayuda: 'Cópiala de vuestra ficha de Google. No se actualiza sola.', cuerpo: k.ui, tocado: k.toca, error: !(n.media >= 1 && n.media <= 5) ? 'La nota va de 1 a 5.' : !(Number.isInteger(n.numero) && n.numero > 0 && Number.isInteger(n.cinco) && n.cinco >= 0) ? 'Escribe cuántas opiniones hay.' : n.cinco > n.numero ? 'No puede haber más de cinco estrellas que en total.' : null, cambios: () => [{ id: 'contacto', tipo: 'contacto', set: { valoracion: n } }] }
}
function Legales({ d }: E): Listo {
  const k = useCasillas(d.contacto?.legal, [['titular', 'Nombre o empresa'], ['nif', 'NIF'], ['domicilio', 'Domicilio']])
  return { titulo: 'Datos legales', ayuda: 'La ley pide que salgan en el aviso legal de la web.', cuerpo: k.ui, tocado: k.toca, error: null, cambios: () => [{ id: 'contacto', tipo: 'contacto', set: { legal: Object.fromEntries(Object.entries(k.v).map(([a, b]) => [a, b.trim()])) } }] }
}

/** Elegir una foto y tocar el punto que no se puede cortar. */
function useFoto(f: any) {
  const c = useClient({ apiVersion: '2025-02-19' }), [arch, setArch] = useState<File | null>(null), [url, setUrl] = useState(''), [p, setP] = useState<{ x: number; y: number } | null>(f?.hotspot ? { x: f.hotspot.x, y: f.hotspot.y } : null), [p0] = useState(p), [mal, setMal] = useState('')
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const elige = (e: any) => { const a: File | undefined = e.target.files?.[0]; if (!a) return; if (!/^image\/(jpeg|png|webp)$/.test(a.type)) return setMal('Ese archivo no vale. Elige una foto normal.'); if (a.size > 25e6) return setMal('Pesa demasiado. Prueba con otra.'); setMal(''); setArch(a); setUrl(URL.createObjectURL(a)); setP({ x: .5, y: .5 }) }
  const actual = foto(f && { ...f, crop: undefined, hotspot: undefined }), src = url || (actual.propia ? actual.src : '')
  return { arch, mal, toca: !!arch || JSON.stringify(p) !== JSON.stringify(p0), sube: async () => { const hs = p && { hotspot: { _type: 'sanity.imageHotspot', x: p.x, y: p.y, width: .4, height: .4 } }; if (!arch) { const { crop, ...r } = f ?? {}; return { ...r, ...hs } } const a = await c.assets.upload('image', arch, { filename: `foto.${arch.type.split('/')[1]}` }); return { _type: 'image', asset: { _type: 'reference', _ref: a._id }, ...hs } },
    ui: (sinPunto?: boolean) => <>{src && <div className="h-foto">{sinPunto ? <img src={src} alt="Así es la foto" /> : <button type="button" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); if (e.detail) setP({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }) }}><img src={src} alt="Toca lo más importante de la foto" />{p && <i style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} />}</button>}</div>}{src && !sinPunto && <p>Toca lo más importante de la foto. Esa parte no se cortará.</p>}
      <label className="h-elige"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={elige} />{src ? 'Elegir otra foto' : 'Elegir una foto'}</label>{mal && <p className="h-mal" role="alert">{mal}</p>}</> }
}
const FOTOS: [string, string][] = [['portada', 'La grande de arriba'], ['mural', 'Boxeo educativo'], ['ring', 'Opiniones y pie'], ['escudo', 'El escudo']]
function Fotos({ d, pon }: E): Listo {
  return { titulo: '¿Qué foto quieres cambiar?', cuerpo: <div className="h-figs h-figs--fotos">{FOTOS.map(([id, n]) => { const f = foto(d.fotos?.[id], id); return <button key={id} type="button" onClick={() => pon({ doc: 'fotos', tipo: 'fotos', campo: id, que: n })}><img className={id === 'escudo' ? '' : 'cubre'} src={f.src} style={f.style} alt="" /><b>{n}</b></button> })}</div> }
}
function UnaFoto({ d, pide }: E): Listo {
  const id = pide.campo!, v = d.fotos?.[id], f = useFoto(v), ahora = foto(v, id), esc = id === 'escudo', [alt, setAlt] = useState<string>(v?.alt?.es ?? ''), conAlt = id === 'portada' || id === 'mural'
  return { titulo: esc ? 'Cambiar el escudo' : 'Cambiar la foto', ayuda: esc ? 'Mejor en PNG con el fondo transparente. El del saco 3D no cambia.' : 'Si sale gente, con su permiso. Si son menores, con el de su familia.', tocado: f.toca || alt !== (v?.alt?.es ?? ''), error: f.arch || v ? (f.arch && conAlt && !alt.trim() ? 'Escribe qué se ve en la foto.' : null) : 'Elige una foto.',
    cambios: async () => { const i = await f.sube(); return [{ id: 'fotos', tipo: 'fotos', set: { [id]: { ...i, ...(alt.trim() && { alt: { _type: 'corto', es: alt.trim() } }) } } }] }, quitar: v ? { texto: 'Volver a la foto de antes', seguro: 'Sí, volver', cambios: () => [{ id: 'fotos', tipo: 'fotos', unset: [id] }] } : undefined,
    cuerpo: <>{!f.arch && !v && <div className="h-foto"><img src={ahora.src} alt="La foto que hay ahora" /></div>}{f.ui(esc)}{conAlt && (f.arch || v) && <Campo t="¿Qué se ve en la foto?" ayuda="Para quien no puede verla. Por ejemplo: «El ring y los sacos»."><input value={alt} onChange={(e) => setAlt(e.target.value)} /></Campo>}</> }
}

const POSTURAS: [string, string][] = [['boxeo', 'Puñetazo'], ['muaythai', 'Rodillazo'], ['k1', 'Patada'], ['mma', 'A las piernas'], ['bjj', 'En el suelo'], ['musculacion', 'Barra']]
function Disciplina({ d, pide }: E): Listo {
  const q = d.disciplinas.find((x) => x._id === pide.doc), [id] = useState(q?._id ?? `disciplina-${clave()}`), n = useDos(q?.nombre, false), t = useDos(q?.titular, false), x = useDos(q?.texto, true), [fig, setFig] = useState<string>(q?.muneco ?? 'boxeo'), [con, setCon] = useState<'fig' | 'foto'>(q?.foto?.asset ? 'foto' : 'fig'), f = useFoto(q?.foto), [ver, setVer] = useState(!q?.oculta)
  const otras = d.disciplinas.filter((y) => y._id !== id), pos0 = q ? d.disciplinas.indexOf(q) : otras.length, [pos, setPos] = useState(pos0), ini = q?.foto?.asset ? 'foto' : 'fig'
  return { titulo: q ? q.nombre?.es : 'Añadir una disciplina', tocado: !q || n.toca || t.toca || x.toca || fig !== (q.muneco ?? 'boxeo') || con !== ini || f.toca || ver !== !q.oculta || pos !== pos0, error: !n.es.trim() ? 'Escribe el nombre.' : con === 'foto' && !f.arch && !q?.foto?.asset ? 'Elige una foto o vuelve al muñeco.' : null,
    cambios: async () => { const img = con === 'foto' && !q?.infantil ? await f.sube() : null, fila = [...otras]; fila.splice(pos, 0, { _id: id }); return [{ id, tipo: 'disciplina', set: { nombre: n.valor, titular: t.valor, texto: x.valor, muneco: fig, oculta: !ver, orden: (pos + 1) * 10, ...(img && { foto: img }), ...(!q && { infantil: false }) }, unset: img ? [] : ['foto'] }, ...fila.flatMap((y, i) => (y._id !== id && y.orden !== (i + 1) * 10 ? [{ id: y._id, tipo: 'disciplina', set: { orden: (i + 1) * 10 } }] : []))] },
    cuerpo: <><h3>Nombre</h3>{n.ui()}{!q?.infantil && <><h3>¿Con qué se pelea?</h3>{t.ui()}<h3>Explicación</h3>{x.ui()}<h3>¿Qué sale al lado?</h3><Opciones t="Imagen" v={con} pon={setCon} o={[['fig', 'Un muñeco'], ['foto', 'Una foto']]} />{con === 'fig' ? <div className="h-figs" role="group" aria-label="Postura">{POSTURAS.map(([i, t2]) => <button key={i} type="button" aria-pressed={fig === i} onClick={() => setFig(i)}><img src={MUNECOS[i]} alt="" /><b>{t2}</b></button>)}</div> : f.ui()}</>}
      <h3>¿En qué lugar sale?</h3><Opciones t="Lugar" v={String(pos)} pon={(v) => setPos(+v)} o={[...Array(otras.length + 1).keys()].map((i) => [String(i), `${i + 1}.º`])} />
      <h3>¿Se ve en la web?</h3><Interruptor v={ver} pon={setVer} si="Sí, se ve" no="No, está escondida" />{!ver && <p>Tampoco salen sus clases. No se borra nada.</p>}</> }
}

const cual = ({ doc, tipo, campo = '' }: Pide): ((e: E) => Listo) => tipo === 'disciplina' ? Disciplina : doc === 'textos' ? (campo.startsWith('opiniones[') || campo === 'opiniones' ? Opinion : campo.startsWith('seo') ? Buscador : Texto) : doc === 'clases' ? (campo === 'confirmado' ? Confirmar : Clase) : doc === 'apertura' ? (campo === 'diasEspeciales' ? Especiales : Apertura) : doc === 'aviso' ? Aviso : doc === 'fotos' ? (campo ? UnaFoto : Fotos) : campo === 'calle' ? Direccion : campo.startsWith('valoracion') ? Nota : campo.startsWith('legal') ? Legales : Contacto

export function Hoja({ d, pide, pon, cierra, hecho }: E & { cierra: () => void; hecho: (deshacer: () => Promise<void>) => void }) {
  const [usa] = useState(() => cual(pide)), [foto0] = useState(d), h = usa({ d: foto0, pide, pon }), c = useClient({ apiVersion: '2025-02-19' }), ref = useRef<HTMLDialogElement>(null), [va, setVa] = useState(false), [mal, setMal] = useState(''), [pregunta, setPregunta] = useState<'' | 'salir' | 'quitar'>('')
  const conCambios = !!h.cambios && !!h.tocado && !['Poner el aviso'].includes(h.guardar ?? ''), sal = () => { if (va) return; if (conCambios && h.guardar !== 'Sí, es el de verdad' && !pregunta) setPregunta('salir'); else cierra() }
  useEffect(() => { const e = ref.current!; e.showModal(); const k = pide.doc === 'contacto' && e.querySelector<HTMLInputElement>(`#h-${pide.campo?.split('.').pop()}`); if (k) { k.focus(); k.scrollIntoView({ block: 'center' }) } else e.querySelector<HTMLElement>('h2')?.focus() }, [])
  const haz = async (f: () => Cambio[] | Promise<Cambio[]>) => { setVa(true); setMal(''); try { const des = await guarda(c, await f()); hecho(des) } catch (e: any) { setVa(false); setMal(/permission|403|Insufficient/i.test(String(e?.message)) ? 'Tu cuenta no tiene permiso para cambiar la web.' : 'No se ha guardado. Mira si tienes internet y vuelve a probar.') } }
  return <dialog ref={ref} className="hoja" aria-labelledby="hoja-t" onCancel={(e) => { e.preventDefault(); sal() }}>
    <form onSubmit={(e) => { e.preventDefault(); if (!h.cambios || va) return; if (h.error) return setMal(h.error); haz(h.cambios) }}>
      <header><h2 id="hoja-t" tabIndex={-1}>{h.titulo}</h2><button type="button" className="h-x" onClick={sal} aria-label="Cerrar">✕</button></header>
      <div className="h-cuerpo" onInput={() => mal && setMal('')} onClick={() => mal && setMal('')}>{h.ayuda && <p>{h.ayuda}</p>}{h.cuerpo}{h.quitar && <button type="button" className="h-quitar" onClick={() => setPregunta('quitar')}>{h.quitar.texto}</button>}</div>
      <footer>{mal && <p className="h-mal" role="alert">{mal}</p>}
        {pregunta === 'salir' ? <><p>No has guardado los cambios.</p><button type="button" className="h-b h-b--no" onClick={cierra}>Salir sin guardar</button><button type="submit" className="h-b" onClick={() => setPregunta('')}>Guardar</button></>
          : pregunta === 'quitar' ? <><p>¿Seguro? Después puedes deshacerlo.</p><button type="button" className="h-b h-b--no" onClick={() => setPregunta('')}>No, dejarlo</button><button type="button" className="h-b" disabled={va} onClick={() => haz(h.quitar!.cambios)}>{va ? 'Un momento…' : h.quitar!.seguro}</button></>
          : h.cambios ? <><button type="button" className="h-b h-b--no" onClick={sal}>Cancelar</button><button type="submit" className="h-b" disabled={va || !h.tocado}>{va ? 'Guardando…' : h.guardar ?? 'Guardar'}</button></> : <button type="button" className="h-b h-b--no" onClick={cierra}>Cerrar</button>}</footer>
    </form>
  </dialog>
}
