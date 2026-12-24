// Cambios que manda el administrador. Cada partida guarda el número del último aplicado (`p.cambio`), así ninguno cuenta dos veces.
import { carById, sinMejoras, limpiarEstilo, limpiarUps, ESTILOS, MEJORAS, NIVEL_MAX } from '../data/cars.js';
import { personajeById, PRENDAS, limpiarViste } from '../data/personajes.js';
import { copaById } from '../data/cups.js';
import { TRACKS } from '../data/tracks.js';
import { tienePersonaje } from './game.js';
import { plata } from '../ui/fmt.js';
const ent = (n, a, b) => (Number.isFinite(n) ? Math.min(b, Math.max(a, Math.round(n))) : null);
const persona = (p, id) => (p.personajes[id] ||= { viste: limpiarViste(), tiene: {} });
/** Cada tipo cambia la partida y devuelve lo que se le cuenta al jugador (null = no se pudo). */
const HACER = {
  dinero(p, { modo, n }) { n = ent(n, -1e9, 1e9); if (n == null) return null; const antes = p.creditos; p.creditos = Math.max(0, modo === 'fijar' ? n : p.creditos + n); const d = p.creditos - antes; return d >= 0 ? `Recibiste ${plata(d)}` : `Se descontaron ${plata(-d)}`; },
  auto(p, { id, dar }) {
    const c = carById(id); if (!c) return null; if (dar) { if (!p.autos[id]) p.autos[id] = { color: c.color, ups: sinMejoras(), estilo: limpiarEstilo(), tiene: {} }; return `Tienes el ${c.nombre}`; }
    delete p.autos[id]; if (!Object.keys(p.autos).length) p.autos.chispa = { color: carById('chispa').color, ups: sinMejoras(), estilo: limpiarEstilo(), tiene: {} }; if (!p.autos[p.actual]) p.actual = Object.keys(p.autos)[0]; return `Se retiró el ${c.nombre}`;
  },
  mejoras(p, { auto, id, nivel }) { const a = p.autos[auto], n = ent(nivel, 0, NIVEL_MAX); if (!a || n == null) return null; if (id === 'todas') a.ups = limpiarUps(Object.fromEntries(MEJORAS.map((m) => [m.id, n]))); else { const m = MEJORAS.find((x) => x.id === id); if (!m) return null; a.ups[id] = n; return `${carById(auto).nombre}: ${m.nombre} en nivel ${n}`; } return `${carById(auto).nombre}: todas las piezas en nivel ${n}`; },
  estilo(p, { auto, t, i, dar }) {
    const a = p.autos[auto]; if (!a) return null; if (t === 'todos') { a.tiene = {}; if (dar) for (const s of ESTILOS) s.op.forEach((_, k) => k && (a.tiene[s.id + k] = 1)); else a.estilo = limpiarEstilo(); return `${carById(auto).nombre}: ${dar ? 'todos los estilos y pegatinas' : 'se retiraron los estilos'}`; }
    const s = ESTILOS.find((x) => x.id === t), o = i > 0 && s?.op[i]; if (!o) return null; if (dar) (a.tiene ||= {})[t + i] = 1; else { delete a.tiene?.[t + i]; if (a.estilo?.[t] === i) a.estilo[t] = 0; } return `${carById(auto).nombre}: ${dar ? 'tienes' : 'se retiró'} ${s.nombre.toLowerCase()}, ${o[0]}`;
  },
  personaje(p, { id, dar }) { const c = personajeById(id); if (!c) return null; if (dar) persona(p, id); else { delete p.personajes[id]; if (!tienePersonaje(p, p.personaje)) p.personaje = 'vale'; } return dar ? `Tienes a ${c.nombre}` : `Se retiró a ${c.nombre}`; },
  prenda(p, { id, t, i, dar }) {
    const c = personajeById(id); if (!c || !tienePersonaje(p, id)) return null; const q = persona(p, id); if (t === 'todas') { q.tiene = {}; if (dar) for (const s of PRENDAS) s.op.forEach((_, k) => k && (q.tiene[s.id + k] = 1)); else q.viste = limpiarViste(); return `${c.nombre}: ${dar ? 'todas las mejoras' : 'se retiraron las mejoras'}`; }
    const s = PRENDAS.find((x) => x.id === t), o = i > 0 && s?.op[i]; if (!o) return null; if (dar) q.tiene[t + i] = 1; else { delete q.tiene[t + i]; if (q.viste[t] === i) q.viste[t] = 0; } return `${c.nombre}: ${dar ? 'tienes' : 'se retiró'} ${s.nombre.toLowerCase()}, ${o[0]}`;
  },
  trofeo(p, { id, puesto }) { const c = copaById(id), n = ent(puesto, 0, 3); if (!c || n == null) return null; if (n) p.trofeos[id] = n; else delete p.trofeos[id]; return n ? `${c.nombre}: ${n}.º puesto` : `Se retiró el trofeo de ${c.nombre}`; },
  medalla(p, { pista, n }) { const t = TRACKS.find((x) => x.id === pista), k = ent(n, 0, 3); if (!t || k == null) return null; if (k) p.medallas[pista] = k; else delete p.medallas[pista]; return k ? `${t.nombre}: medalla de ${['oro', 'plata', 'bronce'][k - 1]}` : `Se retiró la medalla de ${t.nombre}`; },
  record(p, { pista }) { const t = TRACKS.find((x) => x.id === pista); if (!t) return null; delete p.tiempos[pista]; delete p.fantasmas[pista]; return `Se borró tu récord de ${t.nombre}`; },
};
/** Aplica en orden los cambios que esta partida todavía no tiene. Devuelve los avisos para el jugador. */
export function aplicarCambios(p, lista) {
  const avisos = []; for (const c of [...lista].sort((a, b) => a.id - b.id)) { if (!(c.id > (p.cambio || 0))) continue; let t = null; try { t = Object.hasOwn(HACER, c.tipo) ? HACER[c.tipo](p, c.datos || {}) : null; } catch { /* un cambio dañado no detiene a los demás */ } p.cambio = c.id; if (t) avisos.push(t); } return avisos;
}
/** El mismo texto, para el historial del administrador: se prueba sobre una partida de mentira. */
export function describir(c, partida) { const p = structuredClone(partida); const d = c.datos || {}; if (d.auto && !p.autos[d.auto] && carById(d.auto)) p.autos[d.auto] = { ups: sinMejoras(), estilo: limpiarEstilo(), tiene: {} }; if (c.tipo === 'prenda' && personajeById(d.id)) persona(p, d.id); if (c.tipo === 'dinero') return d.modo === 'fijar' ? `Dinero fijado en ${plata(+d.n || 0)}` : `${d.n < 0 ? 'Quitar' : 'Dar'} ${plata(Math.abs(+d.n || 0))}`; try { return HACER[c.tipo](p, d) || c.tipo; } catch { return c.tipo; } }
