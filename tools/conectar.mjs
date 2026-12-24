// Conecta el juego con Supabase, Netlify y GitHub usando .env.local. Nunca imprime claves.
//   npm run conectar              revisa los accesos, sin cambiar nada
//   npm run conectar base         crea o actualiza las tablas de Supabase
//   npm run conectar correo       desactiva la confirmación de correo y fija la dirección del juego
//   npm run conectar variables    guarda en Netlify las dos variables públicas
//   npm run conectar admin <id>   hace administrador a esa cuenta (con «quitar» al final, deja de serlo)
//   npm run conectar publicar     construye y publica en Netlify
import { readFileSync, readdirSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { raiz, entorno, publicas } from './entorno.mjs';
const e = entorno(), que = process.argv[2] || 'revisar', falta = (...k) => { const f = k.filter((x) => !e[x]); if (f.length) throw new Error('Falta en .env.local: ' + f.join(', ')); };
async function pedir(quien, url, clave, op = {}) { const r = await fetch(url, { ...op, headers: { authorization: 'Bearer ' + clave, 'user-agent': 'instalador-juego', ...(op.body && !op.crudo ? { 'content-type': 'application/json' } : {}), ...op.headers }, body: op.body && !op.crudo ? JSON.stringify(op.body) : op.body, signal: AbortSignal.timeout(45000) }), t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = t; } if (!r.ok) throw new Error(`${quien} respondió ${r.status}: ${String(d?.message || d?.msg || '').slice(0, 300) || (r.status === 401 ? 'la clave no es válida' : 'sin detalle')}`); return d; }
const ref = () => { falta('SUPABASE_URL', 'SUPABASE_ACCESS_TOKEN'); return publicas(e).url.match(/\/\/([a-z0-9]+)\./)[1]; };
const supa = (r, op) => pedir('Supabase', `https://api.supabase.com/v1/projects/${ref()}${r}`, e.SUPABASE_ACCESS_TOKEN, op), net = (r, op) => { falta('NETLIFY_AUTH_TOKEN', 'NETLIFY_SITE_ID'); return pedir('Netlify', 'https://api.netlify.com/api/v1' + r, e.NETLIFY_AUTH_TOKEN, op); }, sitio = () => net('/sites/' + e.NETLIFY_SITE_ID), dir = (s) => s.ssl_url || s.url;
const T = {
  async revisar() {
    const prueba = async (n, fn) => { try { console.log('✔', n + ':', await fn()); } catch (x) { console.log('✘', n + ':', x.message); process.exitCode = 1; } };
    await Promise.all([prueba('Clave pública de Supabase', async () => (publicas(e), 'correcta')), prueba('Supabase', async () => { const p = await supa(''); return `proyecto ${p.name}, ${p.status}`; }), prueba('Correo', async () => ((await supa('/config/auth')).mailer_autoconfirm ? 'confirmación desactivada' : 'confirmación activada')), prueba('Netlify', async () => dir(await sitio())),
      prueba('GitHub', async () => { falta('GITHUB_TOKEN', 'GITHUB_REPO'); const r = await pedir('GitHub', 'https://api.github.com/repos/' + e.GITHUB_REPO, e.GITHUB_TOKEN); if (!r.permissions?.push) throw new Error('la clave no tiene permiso de escritura'); return `${r.full_name}, con permiso de escritura`; })]);
  },
  async base() { for (const f of readdirSync(raiz + 'supabase/migrations').sort()) { await supa('/database/query', { method: 'POST', body: { query: readFileSync(raiz + 'supabase/migrations/' + f, 'utf8') } }); console.log('✔ Aplicado', f); } },
  async admin() {
    const id = process.argv[3] || '', quitar = process.argv[4] === 'quitar'; if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) throw new Error('Escribe el id de la cuenta (Supabase > Authentication > Users). Nunca se asigna por correo.');
    const sql = async (query) => supa('/database/query', { method: 'POST', body: { query } }), [f] = await sql(`select nombre from public.perfiles where id = '${id}'`); if (!f) throw new Error('No hay ninguna cuenta con ese id');
    await sql(quitar ? `delete from public.administradores where id = '${id}'` : `insert into public.administradores (id) values ('${id}') on conflict do nothing`); console.log('✔', f.nombre, quitar ? 'ya no es administrador' : 'es administrador');
  },
  async correo() { const u = dir(await sitio()); const r = await supa('/config/auth', { method: 'PATCH', body: { mailer_autoconfirm: true, site_url: u } }); if (!r.mailer_autoconfirm) throw new Error('Supabase no aplicó el cambio'); console.log('✔ Confirmación de correo desactivada'); },
  async variables() { const p = publicas(e), s = await sitio(), base = `/accounts/${s.account_id}/env`, hay = (await net(`${base}?site_id=${s.id}`)).map((v) => v.key); for (const [key, value] of [['SUPABASE_URL', p.url], ['SUPABASE_PUBLISHABLE_KEY', p.clave]]) { const v = { key, values: [{ value, context: 'all' }] }; await (hay.includes(key) ? net(`${base}/${key}?site_id=${s.id}`, { method: 'PUT', body: v }) : net(`${base}?site_id=${s.id}`, { method: 'POST', body: [v] })); console.log('✔ Netlify tiene', key); } },
  async publicar() {
    execFileSync(process.execPath, [raiz + 'tools/build.mjs', '--web'], { stdio: 'inherit' }); const A = ['index.html', '_headers'].map((n) => { const b = readFileSync(raiz + 'dist/' + n); return { n, b, h: createHash('sha1').update(b).digest('hex') }; });
    const d = await net(`/sites/${e.NETLIFY_SITE_ID}/deploys`, { method: 'POST', body: { files: Object.fromEntries(A.map((a) => ['/' + a.n, a.h])) } }); for (const a of A) if (d.required?.includes(a.h)) await net(`/deploys/${d.id}/files/${a.n}`, { method: 'PUT', body: a.b, crudo: true, headers: { 'content-type': 'application/octet-stream' } });
    for (let i = 0; i < 25; i++) { const s = await net('/deploys/' + d.id); if (s.state === 'ready') return console.log('✔ Publicado en', dir(s)); if (s.state === 'error') throw new Error('Netlify no pudo publicar: ' + s.error_message); await new Promise((f) => setTimeout(f, 1500)); } throw new Error('Netlify sigue procesando; revisa su panel.');
  },
};
if (!T[que]) { console.log('Opciones:', Object.keys(T).join(', ')); process.exitCode = 1; } else await T[que]().catch((x) => { console.error('✘', x.message); process.exitCode = 1; });
