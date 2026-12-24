// Funciones compartidas por las pruebas.
import assert from 'node:assert/strict'; import { Carrera } from '../src/core/race.js';
/** Corre la carrera con el piloto automático en el lugar del jugador. */
export function correr(cfg, hab = 0.85) {
  const c = new Carrera(cfg), J = c.jugador; J.ia.hab = hab; let k = 0;
  const parado = { gas: 0, freno: 0, dir: 0 };
  while (!c.final && k++ < 60 * 400) c.step(c.fase === 'conteo' ? parado : J.ia.decidir(J, c.autos, 1 / 60));
  assert.ok(c.final, 'la carrera termina'); c.completar(); return c;
}
