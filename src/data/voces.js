// Voz de cada motor. base/rango: Hz al ralentí y lo que sube; b y c: ondas acompañantes [tipo, proporción, volumen]; filtro: brillo.
const V = (base, rango, a, b, c, filtro, marchas = 6, vol = 1, q = 2) => ({ base, rango, a, b, c, filtro, marchas, vol, q });
export const VOCES = {
  chispa: V(46, 118, 'sawtooth', ['square', .5, .7], ['triangle', 2.01, .4], 1),
  grillo: V(58, 96, 'square', ['square', .5, .5], ['sawtooth', 1.5, .3], 1.15, 4, .8, 4),
  gavilan: V(50, 138, 'sawtooth', ['square', .5, .55], ['triangle', 3, .35], 1.1),
  mula: V(30, 62, 'square', ['sawtooth', .5, .9], ['square', 1.01, .35], .62, 5, 1.1, 1),
  toro: V(34, 84, 'sawtooth', ['square', .5, 1], ['sawtooth', .75, .55], .8, 5, 1.15, 1.5),
  duna: V(48, 122, 'sawtooth', ['square', .75, .7], ['sawtooth', 1.25, .4], 1.1, 6, 1, 3),
  marquesa: V(56, 150, 'triangle', ['sawtooth', 1.5, .5], ['sawtooth', 3, .3], 1.35, 5, 1.1),
  centella: V(150, 760, 'sine', ['triangle', 2.02, .35], ['sine', 3.98, .22], 3, 1, .75, .7),
  albatros: V(48, 146, 'sawtooth', ['triangle', 1, .7], ['sawtooth', 2, .4], 1.2, 7),
  katana: V(52, 160, 'sawtooth', ['triangle', 1.5, .7], ['sawtooth', 3.01, .28], 1.25, 6, 1, 3),
  espectro: V(60, 205, 'sawtooth', ['sawtooth', 1.25, .5], ['square', 2.5, .22], 1.5, 7, 1, 2.5),
  cometa: V(66, 225, 'sawtooth', ['triangle', 2, .7], ['square', 3, .16], 1.6, 7, .95, 4),
  relampago: V(84, 330, 'sawtooth', ['sawtooth', 1.5, .45], ['square', 2, .2], 2.1, 8, .85, 3),
  avispa: V(54, 172, 'sawtooth', ['triangle', 1.5, .8], ['square', .75, .3], 1.3, 7, 1, 3.2),
  scarlatta: V(62, 238, 'sawtooth', ['sawtooth', 2, .4], ['square', 1.5, .25], 1.7, 7, .95, 2.8),
  centauro: V(50, 192, 'sawtooth', ['square', .5, .5], ['triangle', 2.5, .4], 1.45, 7, .95, 3.6),
  bravio: V(64, 222, 'sawtooth', ['sawtooth', 1.5, .6], ['sawtooth', 3, .22], 1.75, 7, 1.05, 2),
  monarca: V(36, 132, 'sawtooth', ['sawtooth', .75, .8], ['square', 2, .3], 1.05, 7, 1.15, 1.6),
  flecha: V(80, 300, 'sawtooth', ['square', 1.5, .4], ['triangle', 3, .3], 2, 8, .85, 3.4),
  tormenta: V(74, 286, 'sawtooth', ['sawtooth', 1.25, .55], ['square', 2.5, .18], 1.9, 8, .88, 2.6),
  aurora: V(90, 318, 'sawtooth', ['triangle', 1.5, .8], ['sawtooth', 2.02, .22], 2.2, 8, .85, 2.2),
};
export const vozDe = (id) => VOCES[id] || VOCES.chispa;
/** Régimen y marcha a partir de la velocidad: cada auto reparte sus marchas a su manera. */
export function regimen(voz, vf, vmax, gas) {
  const v = Math.abs(vf), n = voz.marchas, x = (v / vmax) * n, m = Math.min(n - 1, Math.floor(x));
  const rpm = n === 1 ? Math.min(1.05, .05 + (v / vmax) * .95) : vf < 2 ? .25 + .6 * gas : m === 0 ? .3 + .7 * x : Math.min(1.05, (x - m) * .55 + .45);
  return { rpm, marcha: vf < -.5 ? 'R' : v < .5 ? 'N' : m + 1 };
}
