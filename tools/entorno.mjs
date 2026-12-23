// Lee .env.local (si existe) y las variables del sistema. Nunca imprime valores.
import { readFileSync, existsSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
export const raiz = fileURLToPath(new URL('..', import.meta.url));
export function entorno() {
  const e = {}; if (existsSync(raiz + '.env.local')) for (const l of readFileSync(raiz + '.env.local', 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m && m[2]) e[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2'); }
  const r = { ...e }; for (const k of ['SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY']) if (process.env[k]) r[k] = process.env[k];
  if (r.SUPABASE_URL) r.SUPABASE_URL = r.SUPABASE_URL.replace(/\/(rest\/v1\/?)?$/, ''); return r;
}
/** Falla antes de publicar si alguien pegó una clave secreta donde va la pública. */
export function publicas(e) {
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(e.SUPABASE_URL || '')) throw new Error('SUPABASE_URL falta o no tiene la forma https://xxxx.supabase.co');
  const k = e.SUPABASE_PUBLISHABLE_KEY || ''; let ok = k.startsWith('sb_publishable_'); if (!ok && k.startsWith('eyJ')) try { ok = JSON.parse(Buffer.from(k.split('.')[1], 'base64url')).role === 'anon'; } catch { /* no es una clave */ }
  if (!ok) throw new Error('SUPABASE_PUBLISHABLE_KEY falta o no es la clave pública (debe empezar por sb_publishable_)'); return { url: e.SUPABASE_URL, clave: k };
}
