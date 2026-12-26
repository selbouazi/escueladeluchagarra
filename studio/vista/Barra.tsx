// En «Mi web» se quita la barra de Sanity. En el modo avanzado se deja la suya, con la vuelta.
import type { NavbarProps } from 'sanity'
import { useRouter, useRouterState } from 'sanity/router'
export function Barra(props: NavbarProps) {
  const tool = useRouterState((s: any) => s?.tool), router = useRouter()
  if (!tool || tool === 'inicio') return null
  return <><button type="button" onClick={() => router.navigate({ tool: 'inicio' })} style={{ width: '100%', minHeight: 48, border: 0, background: '#cf0a20', color: '#fff', font: '700 17px Archivo, sans-serif', cursor: 'pointer' }}>← Volver al panel fácil</button>{props.renderDefault(props)}</>
}
