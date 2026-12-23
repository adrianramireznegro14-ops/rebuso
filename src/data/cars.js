// vmax m/s · acc m/s² · grip m/s² lateral · brake m/s² · nitro segundos de tanque lleno
export const CARS = [
  { id: 'chispa', nombre: 'Chispa 1.3', clase: 'Urbano', precio: 0, vmax: 56, acc: 8.6, grip: 19.5, brake: 23, nitro: 2.6, tierra: 0.6, forma: 'hatch', color: '#e8b21a', desc: 'Pequeño y noble. Perdona casi todo.' },
  { id: 'gavilan', nombre: 'Gavilán S', clase: 'Cupé', precio: 12000, vmax: 61, acc: 9.8, grip: 20.8, brake: 24, nitro: 2.8, tierra: 0.6, forma: 'cupe', color: '#2f6fd0', desc: 'Equilibrado. El primer paso serio.' },
  { id: 'toro', nombre: 'Toro 427', clase: 'Potencia', precio: 24000, vmax: 69, acc: 12, grip: 19.8, brake: 23, nitro: 3.4, tierra: 0.55, forma: 'muscle', color: '#c8321f', desc: 'Vuela en recta y se resiste en curva.' },
  { id: 'duna', nombre: 'Duna RX', clase: 'Rally', precio: 32000, vmax: 64, acc: 12, grip: 23, brake: 26, nitro: 3, tierra: 0.88, forma: 'rally', color: '#1f8a5b', desc: 'Apenas pierde ritmo fuera del asfalto.' },
  { id: 'albatros', nombre: 'Albatros GT', clase: 'Gran turismo', precio: 60000, vmax: 74, acc: 12.8, grip: 24, brake: 28, nitro: 3.4, tierra: 0.6, forma: 'gt', color: '#d9dde2', desc: 'Rápido y estable en curva larga.' },
  { id: 'espectro', nombre: 'Espectro V10', clase: 'Superauto', precio: 110000, vmax: 80, acc: 14.4, grip: 25.8, brake: 31, nitro: 3.8, tierra: 0.55, forma: 'super', color: '#e2571b', desc: 'Motor central y frenos de carreras.' },
  { id: 'cometa', nombre: 'Cometa LM', clase: 'Prototipo', precio: 190000, vmax: 86, acc: 16, grip: 28.5, brake: 35, nitro: 4.2, tierra: 0.5, forma: 'proto', color: '#5aa7b8', desc: 'Nacido para ganar la Copa Leyenda.' },
];
export const carById = (id) => CARS.find((c) => c.id === id);

export const COLORES = ['#e8b21a', '#2f6fd0', '#c8321f', '#1f8a5b', '#d9dde2', '#e2571b', '#17343f', '#7a2e5d', '#5aa7b8', '#24262b'];

export const MEJORAS = [
  { id: 'motor', nombre: 'Motor', desc: 'Velocidad y aceleración', factor: 0.2 },
  { id: 'llantas', nombre: 'Neumáticos', desc: 'Agarre en curva', factor: 0.16 },
  { id: 'frenos', nombre: 'Frenos', desc: 'Frenar más tarde', factor: 0.1 },
  { id: 'nitro', nombre: 'Nitro', desc: 'Tanque más largo', factor: 0.1 },
];
export const NIVEL_MAX = 4;

export function statsDe(carId, ups = {}) {
  const c = carById(carId);
  const m = ups.motor || 0, l = ups.llantas || 0, f = ups.frenos || 0, n = ups.nitro || 0;
  return {
    vmax: c.vmax * (1 + 0.022 * m), acc: c.acc * (1 + 0.05 * m), grip: c.grip * (1 + 0.032 * l),
    brake: c.brake * (1 + 0.07 * f), nitro: c.nitro * (1 + 0.14 * n), tierra: c.tierra,
  };
}
/** Índice de rendimiento: un solo número para comparar autos. */
export function indice(s) {
  return Math.round((s.vmax - 40) * 6.5 + s.acc * 14 + (s.grip - 10) * 14 + s.brake * 2 + s.nitro * 8);
}
export function costoMejora(carId, mejoraId, nivelActual) {
  if (nivelActual >= NIVEL_MAX) return null;
  const base = Math.max(9000, carById(carId).precio || 0);
  const f = MEJORAS.find((m) => m.id === mejoraId).factor;
  return Math.round((base * f * (0.6 + nivelActual * 0.45)) / 50) * 50;
}
