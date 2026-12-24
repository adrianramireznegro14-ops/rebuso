// Quién sube al podio al terminar una carrera.
import { limpiarPers, alegriaDe } from '../data/personajes.js';
/** Los tres primeros que llegaron. En línea no sube quien se retiró; con menos de tres, suben los que haya. */
export function podioDe(c) {
  if (c.modo === 'contrarreloj') return [];
  return c.orden.filter((a) => a.fin != null && (c.modo === 'eliminacion' || !a.elim)).slice(0, 3).map((a, i) => { const pers = limpiarPers(a.info.pers); return { puesto: i + 1, nombre: a.info.nombre, num: a.info.num, color: a.info.color, carId: a.info.carId, ups: a.info.ups, estilo: a.info.estilo, jugador: !!a.info.jugador, pers, alegria: alegriaDe(i + 1, pers) }; });
}
