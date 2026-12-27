// El panel de la escuela con un Sanity de mentira (sanity.tsx), para hacerle fotos y probarlo sin tocar sus datos. Lo usa scripts/manual.mjs
import { fileURLToPath } from 'node:url'; const a = (f) => fileURLToPath(new URL(f, import.meta.url)), react = a('../node_modules/react'), dom = a('../node_modules/react-dom');
export default { root: a('.'), base: './', logLevel: 'error', oxc: { jsx: { runtime: 'automatic' } }, build: { outDir: a('../../auditoria/panel-prueba'), emptyOutDir: true },
  resolve: { dedupe: ['react', 'react-dom'], alias: [{ find: 'sanity/router', replacement: a('./sanity.tsx') }, { find: /^sanity$/, replacement: a('./sanity.tsx') }, { find: /^react-dom(.*)/, replacement: dom + '$1' }, { find: /^react(\/.*)?$/, replacement: react + '$1' }] } };
