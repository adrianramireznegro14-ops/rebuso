// Empaqueta todo en un único Rebufo.html que se abre con doble clic.
import { build } from 'esbuild'; import { readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url));
const r = await build({ entryPoints: [raiz + 'src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, charset: 'utf8', legalComments: 'none', absWorkingDir: raiz });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const lic = '/* Incluye three.js, licencia MIT, © 2010-2026 three.js authors */';
const html = readFileSync(raiz + 'src/index.html', 'utf8').replace('/*CSS*/', () => readFileSync(raiz + 'src/ui/style.css', 'utf8')).replace('/*JS*/', () => lic + js);
writeFileSync(raiz + 'Rebufo.html', html); console.log('Rebufo.html', (html.length / 1024).toFixed(0) + ' KB');
