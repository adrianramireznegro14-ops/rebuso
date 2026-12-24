// Cuentas, partida en la nube, récords y salas con Supabase. La clave que va aquí es la pública.
import { createClient } from '@supabase/supabase-js';
import { TRACKS, TRAZADO } from '../data/tracks.js';
// Cada trazado tiene su propia tabla de récords; la base solo admite letras: bahia, bahiab, bahiac…
const tabla = (pista) => pista + (TRAZADO > 1 ? String.fromCharCode(96 + TRAZADO) : '');
const ERR = [[/solo administradores/i, 'Tu cuenta no es de administrador.'], [/invalid login/i, 'Correo o clave incorrectos.'], [/already registered|already been registered/i, 'Ese correo ya tiene cuenta. Entra con tu clave.'], [/password/i, 'La clave debe tener al menos 6 caracteres.'], [/email/i, 'Revisa el correo.'], [/rate limit|too many/i, 'Demasiados intentos. Espera un momento.'], [/database error/i, 'Ese nombre no está disponible. Prueba con otro.'], [/fetch|network/i, 'No hay conexión. Revisa tu internet.']];
const claro = (e) => new Error(ERR.find(([r]) => r.test(e?.message || ''))?.[1] || 'No se pudo completar. Inténtalo otra vez.');
const ok = async (q) => { let r; try { r = await q; } catch (e) { throw claro(e); } if (r.error) throw claro(r.error); return r.data; };

export function crearNubeReal(url, clave) {
  const sb = createClient(url, clave, { auth: { storageKey: 'rebufo.sesion' } });
  const perfil = async (u) => { if (!u) return null; const d = await ok(sb.from('perfiles').select('nombre').eq('id', u.id).maybeSingle()); return d && { id: u.id, nombre: d.nombre }; };
  return {
    sesion: async () => perfil((await sb.auth.getSession()).data.session?.user),
    entrar: async (correo, contra) => perfil((await ok(sb.auth.signInWithPassword({ email: correo, password: contra }))).user),
    crear: async (correo, contra, nombre) => {
      if (!(await ok(sb.rpc('nombre_libre', { n: nombre })))) throw new Error('Ese nombre ya está ocupado.');
      const d = await ok(sb.auth.signUp({ email: correo, password: contra, options: { data: { nombre } } })); if (!d.session) throw new Error('Cuenta creada. Revisa tu correo para confirmarla y luego entra.'); return perfil(d.user);
    },
    cerrar: () => sb.auth.signOut({ scope: 'local' }),
    leerPartida: async (id) => (await ok(sb.from('partidas').select('datos').eq('id', id).maybeSingle()))?.datos || null,
    guardarPartida: (id, datos) => ok(sb.from('partidas').upsert({ id, datos, actualizado: new Date().toISOString() })),
    tiempo: (pista, t) => ok(sb.rpc('registrar_tiempo', { p: tabla(pista), t })),
    records: async (pista) => (await ok(sb.from('tiempos').select('id,tiempo,perfiles(nombre)').eq('pista', tabla(pista)).order('tiempo').limit(20))).map((f) => ({ id: f.id, tiempo: f.tiempo, nombre: f.perfiles?.nombre || 'Piloto' })),
    salas: async () => (await ok(sb.from('salas').select('codigo,pista,jugadores,perfiles(nombre)').order('actualizado', { ascending: false }).limit(12))).map((s) => ({ ...s, nombre: s.perfiles?.nombre || 'Piloto' })),
    anunciar: (codigo, pista, jugadores) => ok(sb.rpc('anunciar_sala', { c: codigo, p: pista, j: jugadores })),
    // administración: la base comprueba el rol en cada llamada
    soyAdmin: () => ok(sb.rpc('soy_admin')), misCambios: (desde) => ok(sb.rpc('mis_cambios', { desde })), confirmarCambios: (hasta) => ok(sb.rpc('confirmar_cambios', { hasta })),
    admin: {
      resumen: () => ok(sb.rpc('admin_resumen')), jugadores: (busca, pagina = 0) => ok(sb.rpc('admin_jugadores', { busca, pagina })),
      jugador: async (id) => { const d = await ok(sb.rpc('admin_jugador', { quien: id })); if (d) d.tiempos = Object.fromEntries(TRACKS.filter((t) => d.tiempos[tabla(t.id)]).map((t) => [t.id, d.tiempos[tabla(t.id)]])); return d; },
      cambiar: (id, tipo, datos) => ok(sb.rpc('admin_cambiar', { quien: id, que: tipo, con: tipo === 'record' ? { ...datos, tabla: tabla(datos.pista) } : datos })),
    },
    async canal(codigo, id) {
      await sb.realtime.setAuth(); const ch = sb.channel('sala:' + codigo, { config: { private: true, broadcast: { self: false }, presence: { key: id } } }); let listo = false, visto = false, fuera = false, desde = 0;
      const c = { alMensaje() {}, alPresencia() {}, alError() {}, enviar: (t, d) => { if (listo) ch.send({ type: 'broadcast', event: 'm', payload: { t, d, de: id } }); }, presenciar: (f) => ch.track(f), salir: () => { fuera = true; return sb.removeChannel(ch); } };
      // La primera lista suele llegar vacía aunque haya gente: hasta los 6 s es provisional.
      const lista = (firme = Date.now() - desde >= 6000) => { visto = true; c.alPresencia(Object.values(ch.presenceState()).map((v) => v[v.length - 1]), !firme); };
      c.abrir = () => ch.on('presence', { event: 'sync' }, () => listo && lista()).on('broadcast', { event: 'm' }, ({ payload: p }) => p && c.alMensaje(p.t, p.d, p.de)).subscribe((s) => {
        if (s === 'SUBSCRIBED') { const vuelve = listo; listo = true; if (vuelve) c.alReconectar?.(); else { desde = Date.now(); setTimeout(() => visto || lista(), 1500); setTimeout(() => fuera || lista(true), 6000); } }
      }), setTimeout(() => listo || fuera || c.alError('No se pudo abrir la sala. Revisa tu internet e inténtalo otra vez.'), 12000); // la librería reintenta sola: Realtime tarda en despertar
      return c;
    },
  };
}
export const crearNube = () => (typeof __URL__ !== 'undefined' && __URL__ ? crearNubeReal(__URL__, __CLAVE__) : null);
