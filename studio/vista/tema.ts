import { buildLegacyTheme } from 'sanity'
import './letra.css'
const LETRA = "Archivo, system-ui, -apple-system, 'Segoe UI', sans-serif"
/** Papel, tinta y el rojo solo para publicar y para los errores: como en la web. */
export const tema = buildLegacyTheme({
  '--font-family-base': LETRA, '--black': '#161313', '--white': '#ffffff', '--gray': '#5a5353', '--gray-base': '#5a5353', '--component-bg': '#f7f7f6', '--component-text-color': '#161313',
  '--brand-primary': '#161313', '--focus-color': '#161313', '--default-button-color': '#5a5353', '--default-button-primary-color': '#cf0a20', '--default-button-danger-color': '#a70518', '--state-info-color': '#5a5353', '--state-danger-color': '#a70518', '--main-navigation-color': '#161313', '--main-navigation-color--inverted': '#f7f7f6',
})
// La web es clara: el panel también, aunque el móvil esté en modo oscuro
try { localStorage.setItem('sanityStudio:ui:colorScheme', 'light') } catch { /* sin almacenamiento, manda el sistema */ }
