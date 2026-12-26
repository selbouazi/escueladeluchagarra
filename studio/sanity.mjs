// Lanza Sanity con la sesión de Suli (GitHub), guardada aparte en ~/.sanity-suli, para no usar por error la de otro cliente. Uso: node sanity.mjs <orden>
import { spawn } from 'node:child_process'; import { homedir } from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
const casa = path.join(homedir(), '.sanity-suli'), aqui = path.dirname(fileURLToPath(import.meta.url))
spawn(process.execPath, [path.join(aqui, 'node_modules/sanity/bin/sanity'), ...process.argv.slice(2)], { cwd: aqui, stdio: 'inherit', env: { ...process.env, USERPROFILE: casa, HOME: casa } }).on('exit', (c) => process.exit(c ?? 1))
