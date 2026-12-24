// Nube simulada para desarrollo: cada pestaña es un jugador (sesión en sessionStorage) y hablan por BroadcastChannel.
const L = (k, d) => JSON.parse(localStorage.getItem('prueba.' + k) || JSON.stringify(d)), G = (k, v) => localStorage.setItem('prueba.' + k, JSON.stringify(v));
export function crearNubePrueba() {
  const yo = () => JSON.parse(sessionStorage.getItem('prueba.yo') || 'null'), soy = (u) => { sessionStorage.setItem('prueba.yo', JSON.stringify(u)); return u; };
  return {
    sesion: async () => yo(), entrar: async (c, k) => { const u = L('usuarios', {})[c]; if (!u || u.k !== k) throw new Error('Correo o clave incorrectos.'); return soy({ id: u.id, nombre: u.nombre }); },
    crear: async (c, k, nombre) => { const U = L('usuarios', {}); if (Object.values(U).some((u) => u.nombre.toLowerCase() === nombre.toLowerCase())) throw new Error('Ese nombre ya está ocupado.'); U[c] = { id: crypto.randomUUID(), nombre, k }; G('usuarios', U); return soy({ id: U[c].id, nombre }); },
    cerrar: async () => sessionStorage.removeItem('prueba.yo'), leerPartida: async (id) => L('partida.' + id, null), guardarPartida: async (id, d) => G('partida.' + id, d),
    tiempo: async (p, t) => { const T = L('tiempos', {}), u = yo(); (T[p] ||= {})[u.id] = { id: u.id, nombre: u.nombre, tiempo: Math.min(t, T[p][u.id]?.tiempo ?? 1e9) }; G('tiempos', T); }, records: async (p) => Object.values(L('tiempos', {})[p] || {}).sort((a, b) => a.tiempo - b.tiempo),
    salas: async () => Object.values(L('salas', {})).filter((s) => Date.now() - s.t < 50000), anunciar: async (codigo, pista, jugadores) => { const S = L('salas', {}); S[codigo] = { codigo, pista, jugadores, nombre: yo().nombre, t: Date.now() }; G('salas', S); },
    // administración simulada: es administrador quien se llame «Jefe»
    soyAdmin: async () => yo()?.nombre === 'Jefe', misCambios: async (desde) => L('cambios', []).filter((c) => c.jugador === yo().id && c.id > desde), confirmarCambios: async (hasta) => G('cambios', L('cambios', []).map((c) => (c.jugador === yo().id && c.id <= hasta && !c.aplicado ? { ...c, aplicado: new Date().toISOString() } : c))),
    admin: {
      resumen: async () => { const U = Object.values(L('usuarios', {})), P = U.map((u) => L('partida.' + u.id, null)).filter(Boolean); return { jugadores: U.length, hoy: P.length, dinero: P.reduce((a, p) => a + p.creditos, 0), carreras: P.reduce((a, p) => a + p.est.carreras, 0), salas: 0, records: 0, cambios: L('cambios', []).reverse().slice(0, 40) }; },
      jugadores: async (q) => { const U = Object.entries(L('usuarios', {})).filter(([c, u]) => (c + u.nombre).toLowerCase().includes((q || '').toLowerCase())); return U.map(([correo, u]) => { const p = L('partida.' + u.id, null); return { id: u.id, nombre: u.nombre, correo, creado: new Date().toISOString(), visto: p && new Date(p.sello).toISOString(), dinero: p?.creditos || 0, autos: Object.keys(p?.autos || {}).length, carreras: p?.est.carreras || 0, victorias: p?.est.victorias || 0, pendientes: L('cambios', []).filter((c) => c.jugador === u.id && !c.aplicado).length, admin: u.nombre === 'Jefe', total: U.length }; }); },
      jugador: async (id) => { const [correo, u] = Object.entries(L('usuarios', {})).find(([, x]) => x.id === id); return { id, nombre: u.nombre, correo, datos: L('partida.' + id, null), tiempos: Object.fromEntries(Object.entries(L('tiempos', {})).filter(([, t]) => t[id]).map(([k, t]) => [k, t[id].tiempo])), cambios: L('cambios', []).filter((c) => c.jugador === id).reverse() }; },
      cambiar: async (id, tipo, datos) => { const C = L('cambios', []), n = Date.now(); C.push({ id: n, jugador: id, nombre: Object.values(L('usuarios', {})).find((u) => u.id === id).nombre, tipo, datos, creado: new Date().toISOString(), aplicado: null }); G('cambios', C); if (tipo === 'record') { const T = L('tiempos', {}); delete T[datos.pista]?.[id]; G('tiempos', T); } return n; },
    },
    async canal(codigo, id) {
      const b = new BroadcastChannel('sala:' + codigo), M = new Map(); let mia = null; const c = { alMensaje() {}, alPresencia() {}, alError() {}, enviar: (t, d) => b.postMessage({ t, d, de: id }), presenciar: (f) => { mia = f; M.set(id, f); b.postMessage({ p: 'soy', f }); c.alPresencia([...M.values()]); }, salir: () => { b.postMessage({ p: 'chao', id }); b.close(); } };
      b.onmessage = ({ data: m }) => { if (m.p === 'quien') { if (mia) b.postMessage({ p: 'soy', f: mia }); } else if (m.p === 'soy') { M.set(m.f.id, m.f); if (mia) c.alPresencia([...M.values()]); } else if (m.p === 'chao') { M.delete(m.id); c.alPresencia([...M.values()]); } else c.alMensaje(m.t, m.d, m.de); };
      addEventListener('pagehide', () => b.postMessage({ p: 'chao', id })); c.abrir = () => { b.postMessage({ p: 'quien' }); setTimeout(() => c.alPresencia([...M.values()]), 300); }; return c;
    },
  };
}
