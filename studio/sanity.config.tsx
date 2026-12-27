import { defineConfig } from 'sanity'
import { route } from 'sanity/router'
import { structureTool } from 'sanity/structure'
import { esESLocale } from '@sanity/locale-es-es'
import proyecto from './proyecto.json'
import { UNICOS, estructura } from './estructura'
import { schemaTypes } from './schemas'
import { HomeIcon } from '@sanity/icons/Home'
import { Inicio } from './vista/Inicio'
import { ConVista } from './vista/ConVista'
import { Barra } from './vista/Barra'
import { esJefe } from './vista/quien'
import { tema } from './vista/tema'
import './vista/entrada'
import escudo from '../public/img/escudo-m.webp'

const FIJOS = new Set<string>(UNICOS)
const ACCIONES = new Set(['publish', 'discardChanges', 'restore'])
// Cómo se entra, en español y con lo de la escuela delante
const ENTRAR: Record<string, string> = { google: 'Entrar con Google', sanity: 'Con correo y contraseña', github: 'Soy Suli' }

export default defineConfig({
  name: 'garra',
  title: 'Garra · Panel',
  icon: () => <img src={escudo} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />,
  projectId: proyecto.projectId || 'falta-id',
  dataset: proyecto.dataset,
  theme: tema,
  auth: { redirectOnSingle: false, providers: (hay) => Object.entries(ENTRAR).flatMap(([name, title]) => hay.filter((p) => p.name === name).map((p) => ({ ...p, title }))) },
  studio: { components: { navbar: Barra } },
  // La escuela solo tiene «Mi web» (horarios, avisos, teléfono, redes y ubicación). «Lista», con todo lo demás, es de quien hace la web
  tools: (previas, { currentUser }) => [{ name: 'inicio', title: 'Mi web', icon: HomeIcon, component: Inicio, router: route.create('/', [route.create('/:pantalla')]) }, ...(esJefe(currentUser) ? previas : [])],
  plugins: [structureTool({ title: 'Lista', structure: estructura }), esESLocale()],
  // Fuera lo que la escuela no va a usar
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  tasks: { enabled: false },
  announcements: { enabled: false },
  schema: { types: schemaTypes.map((t: any) => (t.type === 'document' ? { ...t, components: { ...t.components, input: ConVista } } : t)), templates: (t) => t.filter(({ schemaType }) => !FIJOS.has(schemaType)) },
  document: {
    // Las pantallas fijas ni se borran ni se duplican
    actions: (a, { schemaType }) => (FIJOS.has(schemaType) ? a.filter(({ action }) => action && ACCIONES.has(action)) : a),
    newDocumentOptions: (o, { creationContext }) => (creationContext.type === 'global' ? o.filter(({ templateId }) => !FIJOS.has(templateId)) : o),
  },
})
