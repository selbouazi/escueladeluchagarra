// En cada pantalla, encima de los campos: cómo queda en la web, con lo que se está escribiendo. Tocar un trozo lleva a su campo.
import { useMemo, useState, type ReactNode } from 'react'
import { insert, setIfMissing, type ObjectInputProps } from 'sanity'
import { useRouter } from 'sanity/router'
import { randomKey } from '@sanity/util/content'
import { VistaCtx, foto, useDatos, type Datos, type Lang } from './datos'
import { Aviso, Crono, Disciplina, Donde, Google, Infantil, Opiniones, Pie, Portada, Primera, Semana, Disciplinas } from './Secciones'
import './vista.css'

const TEXTOS: Record<string, (d: Datos) => ReactNode> = {
  portada: (d) => <Portada d={d} />, secciones: (d) => <><Disciplinas d={d} /><Semana d={d} /></>, infantil: (d) => <Infantil d={d} />, primera: (d) => <Primera d={d} />,
  opiniones: (d) => <Opiniones d={d} />, resto: (d) => <><Crono d={d} /><Donde d={d} /><Pie d={d} /></>, google: (d) => <Google d={d} />,
}
function trozo(tipo: string, grupo: string, d: Datos, v: any): ReactNode {
  if (tipo === 'textos') return (TEXTOS[grupo] ?? TEXTOS.portada)(d)
  if (tipo === 'clases') return <Semana d={d} />
  if (tipo === 'aviso') return <><Aviso d={d} /><Portada d={d} /></>
  if (tipo === 'disciplina') return <Disciplina d={d} q={v} />
  if (tipo === 'fotos') return <div className="v-cuatro">{[['portada', 'Portada'], ['mural', 'Boxeo educativo'], ['ring', 'Opiniones y pie'], ['escudo', 'Escudo']].map(([id, n]) => { const f = foto(d.fotos?.[id], id); return <figure key={id} className={id === 'escudo' ? 'v-negro' : ''}><img src={f.src} style={f.style} alt="" /><figcaption>{n}<small>{f.propia ? 'Subida por vosotros' : 'La que trae la web'}</small></figcaption></figure> })}</div>
  if (tipo === 'contacto') return grupo === 'google' ? <Opiniones d={d} /> : grupo === 'legal' ? null : <Donde d={d} />
  return <Donde d={d} />
}

export function ConVista(props: ObjectInputProps) {
  const { datos } = useDatos(), router = useRouter(), [ver, setVer] = useState(() => props.schemaType.name === 'clases' || window.innerWidth > 700), [lang, setLang] = useState<Lang>('es')
  const v = props.value as any, tipo = props.schemaType.name, id = String(v?._id ?? '').replace(/^drafts\./, '') || tipo, grupo = props.groups?.find((g) => g.selected)?.name ?? ''
  // Lo que se está escribiendo va por delante de lo guardado
  const d = useMemo(() => { if (!datos) return null; const yo = { ...v, _id: id }; return tipo === 'disciplina' ? { ...datos, disciplinas: datos.disciplinas.some((q) => q._id === id) ? datos.disciplinas.map((q) => (q._id === id ? yo : q)) : [...datos.disciplinas, yo] } : { ...datos, [tipo]: yo } }, [datos, v, id, tipo])
  // La ruta la abre el propio Sanity; antes se pone la pestaña donde está el campo
  const abre = (campo: string) => {
    const g = (props.schemaType.fields.find((f) => f.name === campo.split(/[.[]/)[0]) as any)?.group, suyo = Array.isArray(g) ? g[0] : g
    if (suyo && suyo !== grupo && grupo !== 'all-fields') props.onFieldGroupSelect(suyo)
    router.navigateIntent('edit', { id, type: tipo, path: campo })
  }
  const mas = props.readOnly ? undefined : (dia: string) => { const _key = randomKey(12); props.onChange([setIfMissing([], [dia]), insert([{ _type: 'clase', _key }], 'after', [dia, -1])]); setTimeout(() => abre(`${dia}[_key=="${_key}"]`), 80) }
  const parte = d && trozo(tipo, grupo, d, { ...v, _id: id })
  // El horario es ancho y se edita en la propia vista: va arriba. En el resto, campos a la izquierda y la web a la derecha
  return <div className="v-caja"><div className={`v-par ${tipo === 'clases' || !ver || !parte ? 'v-par--alto' : ''}`}>
    <div className="vista v-dentro">
      <div className="v-barra">{parte && <><span>Así queda en la web</span><button type="button" onClick={() => setLang(lang === 'es' ? 'ca' : 'es')}>{lang === 'es' ? 'Ver en catalán' : 'Ver en castellano'}</button><button type="button" aria-expanded={ver} onClick={() => setVer(!ver)}>{ver ? 'Esconder' : 'Enseñar'}</button></>}</div>
      {ver && parte && <VistaCtx.Provider value={{ lang, tipo, id, abre, mas: tipo === 'clases' ? mas : undefined }}>{parte}</VistaCtx.Provider>}
    </div>
    <div className="v-campos">{props.renderDefault(props)}</div>
  </div></div>
}
