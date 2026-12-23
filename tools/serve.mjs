// Solo para desarrollo: sirve el juego con una nube simulada (dos pestañas = dos jugadores), reconstruido en cada recarga.
import { createServer } from 'node:http'; import { readFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url));
createServer((q, s) => { try { execFileSync(process.execPath, [raiz + 'tools/build.mjs', '--prueba']); s.setHeader('content-type', 'text/html; charset=utf-8'); s.setHeader('cache-control', 'no-store'); s.end(readFileSync(raiz + 'dist/index.html')); } catch (e) { s.statusCode = 500; s.end(String(e.stderr || e)); } }).listen(5178, '127.0.0.1', () => console.log('http://localhost:5178'));
