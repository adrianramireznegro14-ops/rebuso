// Partida guardada, dinero, copas y premios. Funciones sin gráficos: modifican la partida `p` y devuelven un detalle.
import { COPAS, copaById, PUNTOS, RIVALES, MEDALLAS, PREMIO_MEDALLA } from '../data/cups.js';
import { carById, statsDe, costoMejora, CARS, MEJORAS, ESTILOS, sinMejoras, limpiarUps, limpiarEstilo } from '../data/cars.js';
import { personajeById, PERSONAJES, PRENDAS, limpiarPers, limpiarViste } from '../data/personajes.js';
import { trackById, TRAZADO } from '../data/tracks.js';
import { LOGROS } from '../data/achievements.js';
import { rngDe } from './race.js';

export const CLAVE = 'rebufo.partida.v1';
const autoNuevo = (id) => ({ color: carById(id).color, ups: sinMejoras(), estilo: limpiarEstilo(), tiene: {} });
export function nuevaPartida() {
  return {
    v: 1, trazado: TRAZADO, piloto: 'Piloto', num: 27, creditos: 1500, actual: 'chispa', autos: { chispa: autoNuevo('chispa') },
    personaje: 'vale', personajes: {}, copa: null, trofeos: {}, medallas: {}, tiempos: {}, fantasmas: {}, cambio: 0, logros: {}, est: { carreras: 0, victorias: 0, podios: 0, ganado: 0, metros: 0 },
    ajustes: { dificultad: 'normal', volumen: 0.6, musica: true, sombras: true, camara: 0 },
  };
}
export function cargar(texto) {
  const base = nuevaPartida(); if (!texto) return base;
  try {
    const d = JSON.parse(texto); if (!d || d.v !== 1 || typeof d.creditos !== 'number' || !d.autos || !Object.keys(d.autos).length) return base;
    const p = { ...base, ...d, est: { ...base.est, ...d.est }, ajustes: { ...base.ajustes, ...d.ajustes } };
    // pistas nuevas: los tiempos del trazado anterior se guardan aparte; medallas y dinero se conservan
    if ((d.trazado || 1) !== TRAZADO) { p.tiemposAntes = { ...d.tiemposAntes, ...d.tiempos }; p.tiempos = {}; p.fantasmas = {}; p.trazado = TRAZADO; }
    for (const id of Object.keys(p.autos)) if (!carById(id)) delete p.autos[id];
    for (const a of Object.values(p.autos)) { a.ups = limpiarUps(a.ups); a.estilo = limpiarEstilo(a.estilo); a.tiene ||= {}; }
    limpiarPersonajes(p); if (!p.autos[p.actual]) p.actual = Object.keys(p.autos)[0]; if (!p.actual) return base;
    if (p.copa && !copaById(p.copa.id)) p.copa = null; return p;
  } catch { return base; }
}

const pagar = (p, n) => { p.creditos += n; p.est.ganado += n; };
export const statsJugador = (p, id = p.actual) => statsDe(id, p.autos[id]?.ups);

export function comprar(p, id) {
  const c = carById(id); if (!c || p.autos[id] || p.creditos < c.precio) return false;
  p.creditos -= c.precio; p.autos[id] = autoNuevo(id); p.actual = id; return true;
}
export function mejorar(p, id, m) {
  const a = p.autos[id]; if (!a) return false; const costo = costoMejora(id, m, a.ups[m]); if (costo == null || p.creditos < costo) return false;
  p.creditos -= costo; a.ups[m] = (a.ups[m] || 0) + 1; return true;
}
export const tieneEstilo = (a, t, i) => i === 0 || !!a.tiene?.[t + i];
/** Compra un estilo la primera vez y lo pone; si ya es tuyo, solo lo pone. */
export function ponerEstilo(p, id, t, i) {
  const a = p.autos[id], op = ESTILOS.find((e) => e.id === t)?.op[i]; if (!a || !op) return false;
  if (!tieneEstilo(a, t, i)) { if (p.creditos < op[1]) return false; p.creditos -= op[1]; (a.tiene ||= {})[t + i] = 1; }
  a.estilo = { ...limpiarEstilo(a.estilo), [t]: i }; return true;
}
// Personajes: los gratuitos son de todos; los demás se compran una vez.
function limpiarPersonajes(p) {
  const d = p.personajes && typeof p.personajes === 'object' ? p.personajes : {}; p.personajes = {}; for (const c of PERSONAJES) if (d[c.id]) p.personajes[c.id] = { viste: limpiarViste(d[c.id].viste), tiene: { ...d[c.id].tiene } };
  if (!personajeById(p.personaje) || !tienePersonaje(p, p.personaje)) p.personaje = 'vale';
}
export const tienePersonaje = (p, id) => personajeById(id)?.precio === 0 || !!p.personajes[id];
const suyo = (p, id) => (p.personajes[id] ||= { viste: limpiarViste(), tiene: {} });
export const persDe = (p, id = p.personaje) => limpiarPers({ id, viste: p.personajes[id]?.viste });
export function comprarPersonaje(p, id) { const c = personajeById(id); if (!c || tienePersonaje(p, id) || p.creditos < c.precio) return false; p.creditos -= c.precio; suyo(p, id); p.personaje = id; return true; }
export function usarPersonaje(p, id) { if (!personajeById(id) || !tienePersonaje(p, id)) return false; p.personaje = id; return true; }
export const tienePrenda = (p, id, t, i) => i === 0 || !!p.personajes[id]?.tiene[t + i];
/** Compra una prenda la primera vez y la pone; si ya es suya, solo la pone. */
export function ponerPrenda(p, id, t, i) {
  const op = PRENDAS.find((e) => e.id === t)?.op[i]; if (!op || !tienePersonaje(p, id)) return false;
  if (!tienePrenda(p, id, t, i)) { if (p.creditos < op[1]) return false; p.creditos -= op[1]; suyo(p, id).tiene[t + i] = 1; }
  const s = suyo(p, id); s.viste = { ...limpiarViste(s.viste), [t]: i }; return true;
}
export const copaAbierta = (p, id) => { const i = COPAS.findIndex((c) => c.id === id); return i === 0 || p.trofeos[COPAS[i - 1].id] >= 1; };
export function iniciarCopa(p, id) {
  if (!copaAbierta(p, id)) return false;
  p.copa = { id, i: 0, puntos: { [YO]: 0, ...Object.fromEntries(RIVALES.map((r) => [r.nombre, 0])) } }; return true;
}
export const YO = '__yo'; // clave del jugador en la tabla: así un nombre repetido no mezcla puntos
export function tablaCopa(p) {
  const c = p.copa; if (!c) return [];
  return Object.entries(c.puntos).map(([k, pts]) => ({ nombre: k === YO ? p.piloto : k, jugador: k === YO, pts, color: k === YO ? p.autos[p.actual].color : RIVALES.find((r) => r.nombre === k)?.color }))
    .sort((a, b) => b.pts - a.pts || (b.jugador ? 1 : 0) - (a.jugador ? 1 : 0));
}

const CUATRO = ['motor', 'llantas', 'frenos', 'nitro'];
function rivales(copa, semilla, piezas = CUATRO) {
  const rng = rngDe(semilla), [n0, n1] = copa.nivel, [h0, h1] = copa.hab;
  // el orden de fuerza es estable en la copa: hay rivales a batir
  return RIVALES.map((r, i) => {
    const f = 1 - i / (RIVALES.length - 1), carId = copa.rivales[i % copa.rivales.length], nv = Math.round(n0 + (n1 - n0) * f);
    const ups = limpiarUps(Object.fromEntries(piezas.map((k) => [k, nv])));
    return { ...r, carId, ups, estilo: { rin: i % 4, franja: (i * 3 + 1) % 4, neon: 0, lado: (i * 2 + 1) % 8, capo: i % 3 ? 0 : (i + 2) % 8, humo: 0 }, stats: statsDe(carId, ups), hab: h0 + (h1 - h0) * f + (rng() - 0.5) * 0.08 };
  });
}
const yo = (p) => ({ nombre: p.piloto, num: p.num, color: p.autos[p.actual].color, carId: p.actual, ups: p.autos[p.actual].ups, estilo: p.autos[p.actual].estilo, pers: persDe(p), stats: statsJugador(p), hab: 0.8, jugador: true });

/** Configuración de la siguiente carrera de la copa en curso. */
export function carreraCopa(p, semilla = Date.now()) {
  const copa = copaById(p.copa.id), ev = copa.carreras[p.copa.i], rs = rivales(copa, semilla); let parrilla;
  if (p.copa.i === 0) { parrilla = rs.slice().reverse(); parrilla.splice(5, 0, yo(p)); }
  else parrilla = tablaCopa(p).reverse().map((t) => (t.jugador ? yo(p) : rs.find((r) => r.nombre === t.nombre))); // parrilla invertida
  return { tipo: 'copa', copa, pista: trackById(ev.pista), vueltas: ev.vueltas, modo: ev.modo || 'carrera', lluvia: !!ev.lluvia, parrilla, dificultad: p.ajustes.dificultad, semilla };
}
/** Carrera suelta: los rivales se eligen según el auto del jugador. */
export function carreraRapida(p, { pista, modo = 'carrera', lluvia = false, vueltas }, semilla = Date.now()) {
  const cfg = { tipo: 'rapida', pista: trackById(pista), modo, lluvia, vueltas, dificultad: p.ajustes.dificultad, semilla };
  if (modo === 'contrarreloj') return { ...cfg, lluvia: false, vueltas: 3, parrilla: [yo(p)] };
  const i = CARS.findIndex((c) => c.id === p.actual), u = p.autos[p.actual].ups, nv = MEJORAS.reduce((a, m) => a + (u[m.id] || 0), 0) / MEJORAS.length; // los rivales llevan las mismas clases de piezas que tú
  const rs = rivales({ rivales: [CARS[i].id, CARS[i].rival || CARS[Math.max(0, i - 1)].id], nivel: [Math.max(0, nv - 1), Math.min(4, nv + 1)], hab: [-0.3, 0.6] }, semilla, MEJORAS.map((m) => m.id));
  const parrilla = rs.reverse(); parrilla.push(yo(p)); // se sale último
  return { ...cfg, base: 900 + CARS[i].precio * 0.055, parrilla };
}

function cerrarCopa(p, copa, puesto, out, linea) {
  p.copa = null; if (puesto > 3) return;
  const antes = p.trofeos[copa.id]; linea(`${copa.nombre}: ${['campeón', 'subcampeón', 'tercer puesto'][puesto - 1]}`, copa.final[puesto - 1] * (antes ? 0.5 : 1));
  if (!antes || puesto < antes) p.trofeos[copa.id] = puesto;
  if (puesto === 1 && copa.regalo && antes !== 1) {
    const g = copa.regalo; if (p.autos[g]) linea(`Ya tenías el ${carById(g).nombre}: su valor`, carById(g).precio * 0.5);
    else { p.autos[g] = autoNuevo(g); out.regalo = g; }
  }
}
const nuevoCobro = (p) => {
  const out = { lineas: [], logros: [], copa: null, medalla: null, record: false, regalo: null };
  const linea = (txt, n) => { n = Math.round(n / 10) * 10; if (n > 0) { out.lineas.push({ txt, n }); pagar(p, n); } };
  return { out, linea };
};
function sumarPuntos(p, cfg, tabla) {
  tabla.forEach((f, i) => { p.copa.puntos[f.jugador ? YO : f.nombre] += PUNTOS[i]; }); p.copa.i++;
  const t = tablaCopa(p); return { tabla: t, puesto: t.findIndex((x) => x.jugador) + 1, fin: p.copa.i >= cfg.copa.carreras.length, nombre: cfg.copa.nombre, id: cfg.copa.id };
}

/** Aplica el resultado de una carrera. Devuelve líneas de premio, logros nuevos y, si acaba, el cierre de copa. */
export function cobrar(p, cfg, r) {
  const { out, linea } = nuevoCobro(p);
  if (r.modo === 'contrarreloj') {
    if (r.mejor != null) {
      const previo = p.tiempos[r.pista]; if (!previo || r.mejor < previo) { p.tiempos[r.pista] = r.mejor; out.record = true; if (r.grabacion) p.fantasmas[r.pista] = r.grabacion; }
      const m = MEDALLAS[r.pista].findIndex((t) => r.mejor <= t) + 1, tenia = p.medallas[r.pista] || 4;
      if (m > 0 && m < tenia) { p.medallas[r.pista] = m; out.medalla = m; for (let k = tenia - 1; k >= m; k--) linea(`Medalla de ${['oro', 'plata', 'bronce'][k - 1]}`, PREMIO_MEDALLA[k - 1]); }
    }
  } else {
    p.est.carreras++; if (r.puesto === 1) p.est.victorias++; if (r.puesto <= 3) p.est.podios++;
    const base = cfg.tipo === 'copa' ? cfg.copa.premios[r.puesto - 1] : cfg.base * [1, 0.74, 0.55, 0.41, 0.3, 0.22, 0.16, 0.12][r.puesto - 1];
    const dif = { facil: 0.85, normal: 1, dificil: 1.25 }[p.ajustes.dificultad] ?? 1, b1 = cfg.tipo === 'copa' ? cfg.copa.premios[0] : cfg.base;
    linea(`Puesto ${r.puesto}.º`, base * dif);
    if (r.vueltaRapida) linea('Vuelta rápida', b1 * 0.12);
    if (r.golpes === 0) linea('Carrera limpia', b1 * 0.12);
    if (r.salidaPerfecta) linea('Salida perfecta', b1 * 0.05);
    if (r.derrape + r.rebufo > 5) linea('Rebufo y derrape', b1 * Math.min(0.12, (r.derrape + r.rebufo) * 0.003));
  }
  if (cfg.tipo === 'copa' && p.copa) {
    out.copa = sumarPuntos(p, cfg, r.tabla);
    if (out.copa.fin) cerrarCopa(p, cfg.copa, out.copa.puesto, out, linea);
  }
  out.logros = revisarLogros(p, r); out.total = out.lineas.reduce((a, l) => a + l.n, 0); return out;
}
export function revisarLogros(p, r) {
  const n = []; for (const l of LOGROS) if (!p.logros[l.id] && l.cond(p, r)) { p.logros[l.id] = true; pagar(p, l.premio); n.push(l); } return n;
}
/** Abandonar una carrera de copa cuenta como último puesto. */
export function abandonar(p, cfg) {
  const { out, linea } = nuevoCobro(p);
  const orden = cfg.parrilla.filter((e) => !e.jugador).sort((a, b) => b.hab - a.hab);
  out.copa = sumarPuntos(p, cfg, [...orden, cfg.parrilla.find((e) => e.jugador)]);
  if (out.copa.fin) cerrarCopa(p, cfg.copa, out.copa.puesto, out, linea);
  out.logros = revisarLogros(p); out.total = out.lineas.reduce((a, l) => a + l.n, 0); return out;
}
