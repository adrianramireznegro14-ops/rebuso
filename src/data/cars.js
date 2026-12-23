// vmax m/s · acc m/s² · grip m/s² lateral · brake m/s² · nitro segundos de tanque lleno
export const CARS = [
  { id: 'chispa', nombre: 'Chispa 1.3', clase: 'Urbano', precio: 0, vmax: 56, acc: 8.6, grip: 19.5, brake: 23, nitro: 2.6, tierra: 0.6, forma: 'hatch', color: '#e8b21a', desc: 'Pequeño y noble. Perdona casi todo.' },
  { id: 'grillo', nombre: 'Grillo Buggy', clase: 'Arenero', precio: 7000, vmax: 58, acc: 9.4, grip: 20, brake: 23, nitro: 2.7, tierra: 0.9, forma: 'buggy', color: '#e2571b', desc: 'Tubos, motor atrás y cero miedo a la tierra.' },
  { id: 'gavilan', nombre: 'Gavilán S', clase: 'Cupé', precio: 12000, vmax: 61, acc: 9.8, grip: 20.8, brake: 24, nitro: 2.8, tierra: 0.6, forma: 'cupe', color: '#2f6fd0', desc: 'Equilibrado. El primer paso serio.' },
  { id: 'mula', nombre: 'Mula 4x4', clase: 'Camioneta', precio: 18000, vmax: 63, acc: 11, grip: 20.6, brake: 24, nitro: 3.2, tierra: 0.92, forma: 'pickup', color: '#7a2e5d', desc: 'Diésel con turbo. Empuja desde abajo y no se atasca.' },
  { id: 'toro', nombre: 'Toro 427', clase: 'Potencia', precio: 24000, vmax: 69, acc: 12, grip: 19.8, brake: 23, nitro: 3.4, tierra: 0.55, forma: 'muscle', color: '#c8321f', desc: 'Vuela en recta y se resiste en curva.' },
  { id: 'duna', nombre: 'Duna RX', clase: 'Rally', precio: 32000, vmax: 64, acc: 12, grip: 23, brake: 26, nitro: 3, tierra: 0.88, forma: 'rally', color: '#1f8a5b', desc: 'Apenas pierde ritmo fuera del asfalto.' },
  { id: 'marquesa', nombre: 'Marquesa 62', clase: 'Clásico', precio: 40000, vmax: 70, acc: 12, grip: 22.6, brake: 25, nitro: 3.1, tierra: 0.58, forma: 'clasico', color: '#17343f', desc: 'Doce cilindros de otra época. Canta más de lo que frena.' },
  { id: 'centella', nombre: 'Centella E', clase: 'Eléctrico', precio: 50000, vmax: 69, acc: 14.6, grip: 23, brake: 28, nitro: 3.6, tierra: 0.6, forma: 'electrico', color: '#5aa7b8', desc: 'Una sola marcha y toda la fuerza desde cero.' },
  { id: 'albatros', nombre: 'Albatros GT', clase: 'Gran turismo', precio: 60000, vmax: 74, acc: 12.8, grip: 24, brake: 28, nitro: 3.4, tierra: 0.6, forma: 'gt', color: '#d9dde2', desc: 'Rápido y estable en curva larga.' },
  { id: 'katana', nombre: 'Katana RS', clase: 'Preparado', precio: 82000, vmax: 77, acc: 13.6, grip: 25, brake: 29, nitro: 4.4, tierra: 0.6, forma: 'tuner', color: '#24262b', desc: 'Seis en línea, turbo enorme y mucho nitro.' },
  { id: 'espectro', nombre: 'Espectro V10', clase: 'Superauto', precio: 110000, vmax: 80, acc: 14.4, grip: 25.8, brake: 31, nitro: 3.8, tierra: 0.55, forma: 'super', color: '#e2571b', desc: 'Motor central y frenos de carreras.' },
  { id: 'cometa', nombre: 'Cometa LM', clase: 'Prototipo', precio: 190000, vmax: 86, acc: 16, grip: 28.5, brake: 35, nitro: 4.2, tierra: 0.5, forma: 'proto', color: '#5aa7b8', desc: 'Nacido para ganar la Copa Leyenda.' },
  { id: 'relampago', nombre: 'Relámpago F', clase: 'Monoplaza', precio: 290000, vmax: 89, acc: 17.4, grip: 30, brake: 39, nitro: 4.2, tierra: 0.45, forma: 'formula', color: '#c8321f', desc: 'Ruedas al aire y alerones de verdad. Lo más rápido que hay.' },
];
export const carById = (id) => CARS.find((c) => c.id === id);

export const COLORES = ['#e8b21a', '#2f6fd0', '#c8321f', '#1f8a5b', '#d9dde2', '#e2571b', '#17343f', '#7a2e5d', '#5aa7b8', '#24262b'];

export const MEJORAS = [
  { id: 'motor', nombre: 'Motor', desc: 'Velocidad y aceleración', factor: 0.2 },
  { id: 'llantas', nombre: 'Neumáticos', desc: 'Agarre en curva', factor: 0.16 },
  { id: 'frenos', nombre: 'Frenos', desc: 'Frenar más tarde', factor: 0.1 },
  { id: 'nitro', nombre: 'Nitro', desc: 'Tanque más largo', factor: 0.1 },
  { id: 'turbo', nombre: 'Turbo', desc: 'Más empuje y silbido; se ve el radiador', factor: 0.16 },
  { id: 'caja', nombre: 'Caja de cambios', desc: 'Velocidad final y cambios más cortos', factor: 0.11 },
  { id: 'escape', nombre: 'Escape', desc: 'Algo de fuerza, petardeo y salidas nuevas', factor: 0.07 },
  { id: 'suspension', nombre: 'Suspensión', desc: 'Responde antes al volante; baja el auto', factor: 0.12 },
  { id: 'aero', nombre: 'Aerodinámica', desc: 'Agarre a alta velocidad; alerón y faldones', factor: 0.13 },
  { id: 'peso', nombre: 'Aligerado', desc: 'Arranca, frena y gira mejor; piezas de carbono', factor: 0.14 },
];
export const NIVEL_MAX = 4;
export const sinMejoras = () => Object.fromEntries(MEJORAS.map((m) => [m.id, 0]));
/** Niveles de confianza: enteros de 0 a 4, aunque la partida sea vieja o venga de otro jugador. */
export const limpiarUps = (u) => Object.fromEntries(MEJORAS.map((m) => [m.id, Math.min(NIVEL_MAX, Math.max(0, Math.floor(+u?.[m.id]) || 0))]));

// Solo apariencia. La opción 0 es la de fábrica; las demás se compran una vez por auto.
export const ESTILOS = [
  { id: 'rin', nombre: 'Rines', op: [['De fábrica', 0], ['Malla', 900], ['Turbina', 1600], ['Dorados', 2600]] },
  { id: 'franja', nombre: 'Franjas', op: [['Sin franjas', 0], ['Dobles', 700], ['Central', 700], ['Laterales', 1100]] },
  { id: 'neon', nombre: 'Neón', op: [['Sin neón', 0], ['Azul', 1800, '#2a9dff'], ['Verde', 1800, '#39ff7a'], ['Magenta', 1800, '#ff3bd0'], ['Ámbar', 1800, '#ffb02a']] },
];
export const limpiarEstilo = (e) => Object.fromEntries(ESTILOS.map((s) => [s.id, s.op[e?.[s.id]] && Number.isInteger(e[s.id]) ? e[s.id] : 0]));

/** Agarre extra que da el aire a 60 m/s, como fracción. */
export const AERO = 0.2;
export function statsDe(carId, ups = {}) {
  const c = carById(carId);
  const m = ups.motor || 0, l = ups.llantas || 0, f = ups.frenos || 0, n = ups.nitro || 0;
  const t = ups.turbo || 0, j = ups.caja || 0, e = ups.escape || 0, s = ups.suspension || 0, a = ups.aero || 0, p = ups.peso || 0;
  return {
    vmax: c.vmax * (1 + 0.022 * m + 0.009 * j + 0.003 * e), acc: c.acc * (1 + 0.05 * m + 0.035 * t + 0.012 * j + 0.01 * e + 0.015 * p), grip: c.grip * (1 + 0.032 * l + 0.008 * s + 0.007 * p),
    brake: c.brake * (1 + 0.07 * f + 0.02 * p), nitro: c.nitro * (1 + 0.14 * n), tierra: c.tierra, aero: AERO + 0.02 * a, giro: 1 + 0.06 * s,
  };
}
/** Índice de rendimiento: un solo número para comparar autos. */
export function indice(s) {
  return Math.round((s.vmax - 40) * 6.5 + s.acc * 14 + (s.grip - 10) * 14 + s.brake * 2 + s.nitro * 8 + ((s.aero ?? AERO) - AERO) * 260 + ((s.giro ?? 1) - 1) * 60);
}
export function costoMejora(carId, mejoraId, nivelActual = 0) {
  if (nivelActual >= NIVEL_MAX) return null;
  const base = Math.max(9000, carById(carId).precio || 0);
  const f = MEJORAS.find((m) => m.id === mejoraId).factor;
  return Math.round((base * f * (0.6 + nivelActual * 0.45)) / 50) * 50;
}
