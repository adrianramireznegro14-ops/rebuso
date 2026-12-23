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
    async canal(codigo, id) {
      const b = new BroadcastChannel('sala:' + codigo), M = new Map(); let mia = null; const c = { alMensaje() {}, alPresencia() {}, alError() {}, enviar: (t, d) => b.postMessage({ t, d, de: id }), presenciar: (f) => { mia = f; M.set(id, f); b.postMessage({ p: 'soy', f }); c.alPresencia([...M.values()]); }, salir: () => { b.postMessage({ p: 'chao', id }); b.close(); } };
      b.onmessage = ({ data: m }) => { if (m.p === 'quien') { if (mia) b.postMessage({ p: 'soy', f: mia }); } else if (m.p === 'soy') { M.set(m.f.id, m.f); if (mia) c.alPresencia([...M.values()]); } else if (m.p === 'chao') { M.delete(m.id); c.alPresencia([...M.values()]); } else c.alMensaje(m.t, m.d, m.de); };
      addEventListener('pagehide', () => b.postMessage({ p: 'chao', id })); c.abrir = () => { b.postMessage({ p: 'quien' }); setTimeout(() => c.alPresencia([...M.values()]), 300); }; return c;
    },
  };
}
