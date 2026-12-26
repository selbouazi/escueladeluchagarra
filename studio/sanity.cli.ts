import { defineCliConfig } from 'sanity/cli'
import proyecto from './proyecto.json'

export default defineCliConfig({
  api: { projectId: proyecto.projectId || 'falta-id', dataset: proyecto.dataset },
  // El panel se publica en https://<studioHost>.sanity.studio
  studioHost: proyecto.studioHost || undefined,
  deployment: { appId: 'w86sksto2bfr26gbkjrelphn' },
  // El panel usa el escudo, los muñecos y las redes de la web, que están fuera de studio/
  vite: (config) => ({ ...config, server: { ...config.server, fs: { ...config.server?.fs, allow: ['..'] } } }),
})
