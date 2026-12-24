// Sin opciones: Rebufo.html, para doble clic y sin internet.  --web: dist/, con la parte en línea.  --prueba: dist/, con una nube simulada.
import { build } from 'esbuild'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { raiz, entorno, publicas } from './entorno.mjs';
const web = process.argv.includes('--web'), prueba = process.argv.includes('--prueba'), pub = web ? publicas(entorno()) : { url: '', clave: '' };
const r = await build({ entryPoints: [raiz + 'src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, charset: 'utf8', legalComments: 'none', absWorkingDir: raiz, define: { __URL__: JSON.stringify(pub.url), __CLAVE__: JSON.stringify(pub.clave), __PRUEBA__: String(prueba) } });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const lic = '/* Incluye three.js, licencia MIT, © 2010-2026 three.js authors */';
const html = readFileSync(raiz + 'src/index.html', 'utf8').replace('/*CSS*/', () => readFileSync(raiz + 'src/ui/style.css', 'utf8')).replace('/*JS*/', () => lic + js);
const sal = web || prueba ? 'dist/index.html' : 'Rebufo.html'; if (web || prueba) mkdirSync(raiz + 'dist', { recursive: true });
writeFileSync(raiz + sal, html); console.log(sal, (html.length / 1024).toFixed(0) + ' KB');
if (web) writeFileSync(raiz + 'dist/_headers', `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(self), geolocation=()
  Content-Security-Policy: default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src blob: mediastream:; connect-src ${pub.url} ${pub.url.replace('https', 'wss')}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
`);
