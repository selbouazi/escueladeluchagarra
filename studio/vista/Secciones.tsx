// Las secciones de la web, dibujadas con lo que hay en el panel. Cada trozo que se puede cambiar es un <Toca>.
import { useContext, type ReactNode } from 'react'
import { IntentLink } from 'sanity/router'
import { DIAS } from '../schemas/piezas'
import { REDES, enlaceRed } from '../../src/lib/redes.mjs'
import { MUNECOS, VistaCtx, foto, hora, horario, lineas, useTexto, type Datos } from './datos'

type P = { d: Datos }
/** Un trozo que se toca para cambiarlo. `campo`: ruta dentro del documento. */
export function Toca({ doc, tipo = doc, campo, que, boton, className = '', children }: { doc: string; tipo?: string; campo?: string; que: string; boton?: boolean; className?: string; children?: ReactNode }) {
  const c = useContext(VistaCtx), cls = `${boton ? 'v-boton' : 'v-toca'} ${className}`, titulo = `Cambiar ${que}`
  if (c.pide) return <button type="button" className={cls} aria-label={typeof children === 'string' ? `${children}. ${titulo}` : undefined} onClick={() => c.pide!({ doc, tipo, campo, que })}>{children}</button>
  if (c.abre && c.id === doc) return campo ? <button type="button" className={cls} title={titulo} onClick={() => c.abre!(campo)}>{children}</button> : boton ? null : <span className={className}>{children}</span>
  return <IntentLink intent="edit" params={{ id: doc, type: tipo, ...(campo ? { path: campo } : {}) }} className={cls} title={titulo}>{children}</IntentLink>
}

export function Aviso({ d }: P) {
  const t = useTexto(d), a = d.aviso, hay = a?.activo && t(a?.texto), dentro = useContext(VistaCtx).id === 'aviso'
  if (!hay && !dentro) return null
  return <Toca doc="aviso" campo="texto.es" que="el aviso" className={`v-aviso ${hay ? '' : 'v-aviso--no'}`}>{t(a?.texto) || 'Escribe el aviso y saldrá aquí'}{!hay && <small>Ahora no sale en la web</small>}</Toca>
}

export function Portada({ d }: P) {
  const t = useTexto(d), f = foto(d.fotos?.portada, 'portada'), l = lineas(t(d.textos?.portadaTitular)), e = foto(d.fotos?.escudo, 'escudo')
  return <section className="v-portada">
    <img className="v-portada__f" src={f.src} style={f.style} alt="" />
    <header className="v-cab"><Toca doc="fotos" campo="escudo" que="el escudo" className="v-cab__e"><img src={e.src} alt="Escudo" /></Toca><Toca doc="contacto" campo="telefono" que="el teléfono" className="v-cab__t">{d.contacto?.telefono || 'Sin teléfono'}</Toca></header>
    <div className="v-portada__t">
      <h2 className="v-h1" style={{ '--l': Math.max(13, ...l.map((q) => q.length)) } as any}><Toca doc="textos" campo="portadaTitular.es" que="el titular">{l.map((q, i) => <span key={i}>{q}</span>)}</Toca></h2>
      <p><Toca doc="textos" campo="portadaTexto.es" que="el texto">{t(d.textos?.portadaTexto)}</Toca></p>
      <Toca doc="textos" campo="boton.es" que="el texto del botón" className="v-corte v-corte--rojo">{t(d.textos?.boton)}</Toca>
    </div>
    <Toca doc="fotos" campo="portada" que="la foto" boton className="v-esquina">Cambiar foto</Toca>
  </section>
}

function Ficha({ q, d }: { q: any; d: Datos }) {
  const t = useTexto(d), f = q.infantil ? foto(d.fotos?.mural, 'mural') : foto(q.foto)
  return <><span className={`v-dis__f ${f.src ? 'v-dis__f--foto' : ''}`}><img src={f.src ?? MUNECOS[q.muneco ?? 'boxeo']} style={f.style} alt="" /></span><b>{t(q.nombre) || 'Sin nombre'}</b>{q.oculta ? <small>Escondida</small> : q.infantil ? <small>Clase infantil</small> : <small>{t(q.titular)}</small>}</>
}
const MAS = <><i>+</i><b>Añadir</b><small>Otra disciplina</small></>
export function Disciplinas({ d }: P) {
  const t = useTexto(d), { pide } = useContext(VistaCtx)
  return <section className="v-sec"><Titulo><Toca doc="textos" campo="disciplinasTitulo.es" que="el título">{t(d.textos?.disciplinasTitulo)}</Toca></Titulo>
    <ul className="v-dis">{d.disciplinas.filter((q) => pide || !q.infantil).map((q) => <li key={q._id} className={q.oculta ? 'v-off' : ''}><Toca doc={q._id} tipo="disciplina" que={q.nombre?.es ?? 'la disciplina'}><Ficha q={q} d={d} /></Toca></li>)}
      <li>{pide ? <button type="button" className="v-toca v-dis__mas" onClick={() => pide({ doc: '', tipo: 'disciplina', que: '' })}>{MAS}</button> : <IntentLink intent="create" params={{ type: 'disciplina' }} className="v-toca v-dis__mas">{MAS}</IntentLink>}</li></ul></section>
}
export function Disciplina({ d, q }: { d: Datos; q: any }) {
  const t = useTexto(d), f = foto(q.foto), T = (c: string, que: string, x: ReactNode) => <Toca doc={q._id} tipo="disciplina" campo={c} que={que}>{x}</Toca>
  if (q.infantil) return <Infantil d={d} />
  return <section className={`v-sec v-una ${q.oculta ? 'v-off' : ''}`}><img className={f.src ? 'v-una__foto' : ''} src={f.src ?? MUNECOS[q.muneco ?? 'boxeo']} style={f.style} alt="" /><div><Titulo>{T('nombre.es', 'el nombre', t(q.nombre) || 'Nombre')}</Titulo><h4>{T('titular.es', 'con qué se pelea', t(q.titular) || 'Con qué se pelea')}</h4><p>{T('texto.es', 'la descripción', t(q.texto) || 'Descripción')}</p>{q.oculta && <p className="v-nota">Está escondida: no sale en la web.</p>}</div></section>
}

export function Semana({ d }: P) {
  const c = useContext(VistaCtx), t = useTexto(d), nom = new Map(d.disciplinas.map((q) => [q._id, q]))
  return <section className="v-sec v-negro"><Titulo><Toca doc="textos" campo="clasesTitulo.es" que="el título">{t(d.textos?.clasesTitulo)}</Toca></Titulo>
    {!d.clases?.confirmado && <p className="v-nota">La web avisa de que este horario es de muestra. Cuando esté repasado, <Toca doc="clases" campo="confirmado" que="el estado del horario">marca que es el de verdad</Toca>.</p>}
    <ol className="v-sem">{DIAS.map(([id, dia]) => <li key={id}><h4>{dia}</h4>
      {[...(d.clases?.[id] ?? [])].sort((a: any, b: any) => (a.de ?? '99').localeCompare(b.de ?? '99')).map((q: any) => { const s = nom.get(q.disciplina?._ref); return <Toca key={q._key} doc="clases" campo={`${id}[_key=="${q._key}"]`} que="esta clase" className={`v-clase ${s?.oculta ? 'v-off' : ''}`}><b>{hora(q.de)}</b><span>{s ? t(s.nombre) : 'Elige la disciplina'}</span><small>{s?.oculta ? 'Escondida' : `hasta las ${hora(q.a)}`}</small></Toca> })}
      {c.mas ? <button type="button" className="v-clase v-clase--mas" onClick={() => c.mas!(id)}>+ Añadir clase</button> : <Toca doc="clases" campo={id} que={`las clases del ${dia.toLowerCase()}`} className="v-clase v-clase--mas">+ Añadir clase</Toca>}
    </li>)}</ol></section>
}

export function Infantil({ d }: P) {
  const t = useTexto(d), f = foto(d.fotos?.mural, 'mural')
  return <section className="v-sec"><div className="v-dos"><div><Titulo><Toca doc="textos" campo="infantilTitulo.es" que="el título">{t(d.textos?.infantilTitulo)}</Toca></Titulo><p><Toca doc="textos" campo="infantilTexto.es" que="el texto">{t(d.textos?.infantilTexto)}</Toca></p><Toca doc="textos" campo="infantilBoton.es" que="el botón" className="v-corte v-corte--rojo">{t(d.textos?.infantilBoton)}</Toca></div>
    <div className="v-foto"><img src={f.src} style={f.style} alt="" /><Toca doc="fotos" campo="mural" que="la foto" boton className="v-esquina">Cambiar foto</Toca></div></div>
    <Toca doc="textos" campo="infantilValores.es" que="los valores" className="v-valores">{lineas(t(d.textos?.infantilValores)).map((v) => <span key={v}>{v}</span>)}</Toca></section>
}

export function Primera({ d }: P) {
  const t = useTexto(d)
  return <section className="v-sec v-rojo"><div className="v-dos"><div><Titulo><Toca doc="textos" campo="primeraTitulo.es" que="el título">{t(d.textos?.primeraTitulo)}</Toca></Titulo><p><Toca doc="textos" campo="primeraTexto.es" que="el texto">{t(d.textos?.primeraTexto)}</Toca></p></div>
    <div><h4><Toca doc="textos" campo="traerTitulo.es" que="el título de la lista">{t(d.textos?.traerTitulo)}</Toca></h4><Toca doc="textos" campo="traer.es" que="la lista" className="v-lista">{lineas(t(d.textos?.traer)).map((l) => <span key={l}>{l}</span>)}</Toca>
      <p className="v-nota">Las peticiones llegan por WhatsApp a <Toca doc="contacto" campo="whatsapp" que="el WhatsApp">{d.contacto?.whatsapp || 'ningún número todavía: ponlo aquí'}</Toca>.</p></div></div></section>
}

export function Opiniones({ d }: P) {
  const { pide } = useContext(VistaCtx), t = useTexto(d), f = foto(d.fotos?.ring, 'ring'), v = d.contacto?.valoracion
  return <section className="v-sec"><div className="v-dos"><div className="v-foto"><img src={f.src} style={f.style} alt="" /><Toca doc="fotos" campo="ring" que="la foto" boton className="v-esquina">Cambiar foto</Toca></div>
    <div><Titulo><Toca doc="textos" campo="opinionesTitulo.es" que="el título">{t(d.textos?.opinionesTitulo)}</Toca></Titulo>{(d.textos?.opiniones ?? []).map((o: any) => <blockquote key={o._key}><Toca doc="textos" campo={`opiniones[_key=="${o._key}"]`} que="la opinión">«{o.texto}»</Toca><small>{o.autor ? `${o.autor}, en Google` : 'Opinión en Google'}</small></blockquote>)}
      {pide && (d.textos?.opiniones ?? []).length < 4 && <Toca doc="textos" campo="opiniones" que="las opiniones" boton>+ Añadir opinión</Toca>}
      <p><Toca doc="contacto" campo="valoracion.media" que="la nota de Google">Nota media: {String(v?.media ?? '?').replace('.', ',')} sobre 5, con {v?.numero ?? '?'} opiniones</Toca></p></div></div></section>
}

export function Crono({ d }: P) {
  const t = useTexto(d)
  return <section className="v-sec v-negro"><Titulo><Toca doc="textos" campo="cronometroTitulo.es" que="el título">{t(d.textos?.cronometroTitulo)}</Toca></Titulo><p><Toca doc="textos" campo="cronometroTexto.es" que="el texto">{t(d.textos?.cronometroTexto)}</Toca></p></section>
}

export function Redes({ d }: P) {
  const hay = REDES.map((r: any) => ({ ...r, v: enlaceRed(r.id, d.contacto?.redes?.[r.id]) }))
  return <ul className="v-redes">{hay.map((r: any) => <li key={r.id}><Toca doc="contacto" campo={`redes.${r.id}`} que={r.nombre} className={`v-corte ${r.v ? '' : 'v-corte--no'}`}>{r.v ? r.nombre : `+ ${r.nombre}`}</Toca></li>)}</ul>
}
export function Horas({ d }: P) {
  const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date()), es = (f: string) => f.split('-').reverse().slice(0, 2).join('/')
  const esp = (d.apertura?.diasEspeciales ?? []).filter((e: any) => e.desde && (e.hasta || e.desde) >= hoy).sort((a: any, b: any) => a.desde.localeCompare(b.desde)).slice(0, 6)
  return <><Toca doc="apertura" campo="lunes" que="el horario de apertura" className="v-horas">{horario(d.apertura).map(([a, b]) => <span key={a}><b>{a}</b>{b}</span>)}</Toca>
    {esp.length > 0 && <Toca doc="apertura" campo="diasEspeciales" que="los días especiales" className="v-horas v-horas--esp">{esp.map((e: any) => <span key={e._key}><b>{es(e.desde)}{e.hasta && e.hasta !== e.desde ? ` al ${es(e.hasta)}` : ''}{e.motivo?.es ? ` · ${e.motivo.es}` : ''}</b>{e.tipo === 'horario' ? `${hora(e.abre)} a ${hora(e.cierra)}` : e.tipo === 'llama' ? 'Llamar antes' : 'Cerrado'}</span>)}</Toca>}</>
}
export function Donde({ d }: P) {
  const t = useTexto(d), c = d.contacto ?? {}, e = foto(d.fotos?.escudo, 'escudo')
  return <section className="v-sec"><div className="v-dos"><div><Titulo><Toca doc="textos" campo="dondeTitulo.es" que="el título">{t(d.textos?.dondeTitulo)}</Toca></Titulo><p><Toca doc="textos" campo="dondeTexto.es" que="el texto">{t(d.textos?.dondeTexto)}</Toca></p><Horas d={d} /></div>
    <div className="v-mapa"><img src={e.src} alt="" /><h3><Toca doc="contacto" campo="calle" que="la dirección">{c.calle?.replace(/, /g, ',\u00a0')}<br />{c.localidad}</Toca></h3><Toca doc="contacto" campo="telefono" que="el teléfono" className="v-tel">{c.telefono || 'Sin teléfono'}</Toca><Redes d={d} /></div></div></section>
}
export function Pie({ d }: P) {
  const t = useTexto(d)
  return <footer className="v-sec v-negro v-pie"><h3 className="v-h1" style={{ '--l': 20 } as any}><Toca doc="textos" campo="pieLema.es" que="la frase del pie">{t(d.textos?.pieLema)}</Toca></h3><Toca doc="contacto" campo="legal.titular" que="los datos legales" boton>Datos legales</Toca><Toca doc="textos" campo="seoTitulo.es" que="cómo sale en Google" boton>Cómo sale en Google</Toca></footer>
}
export function Google({ d }: P) {
  const t = useTexto(d)
  return <section className="v-sec v-google"><small>Así sale al buscaros en Google</small><b><Toca doc="textos" campo="seoTitulo.es" que="el título en Google">{t(d.textos?.seoTitulo)} | {d.contacto?.nombre}</Toca></b><p><Toca doc="textos" campo="seoTexto.es" que="el texto en Google">{t(d.textos?.seoTexto)}</Toca></p></section>
}
const Titulo = ({ children }: { children: ReactNode }) => <h3 className="v-h2">{children}</h3>
