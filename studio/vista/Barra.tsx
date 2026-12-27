// En «Mi web» se quita la barra de Sanity. En el modo avanzado se deja la suya, con la vuelta.
// La escuela no tiene modo avanzado: si abre un enlace de ahí, va a su portada.
import { useEffect } from 'react'
import { useCurrentUser, type NavbarProps } from 'sanity'
import { useRouter, useRouterState } from 'sanity/router'
import { esJefe } from './quien'

export function Barra(props: NavbarProps) {
  const fuera = useRouterState((s: any) => (s?.tool ? s.tool !== 'inicio' : !!s?.intent)), router = useRouter(), jefe = esJefe(useCurrentUser()), echa = fuera && !jefe
  useEffect(() => { if (echa) router.navigate({ tool: 'inicio' }, { replace: true }) }, [echa, router])
  if (!fuera || !jefe) return null
  return <><button type="button" onClick={() => router.navigate({ tool: 'inicio' })} style={{ width: '100%', minHeight: 48, border: 0, background: '#cf0a20', color: '#fff', font: '700 17px Archivo, sans-serif', cursor: 'pointer' }}>← Volver al panel de la escuela</button>{props.renderDefault(props)}</>
}
