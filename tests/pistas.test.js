import test from 'node:test'; import assert from 'node:assert/strict';
import { TRACKS } from '../src/data/tracks.js'; import { Track } from '../src/core/track.js';
import { CARS, statsDe } from '../src/data/cars.js'; import { crearAuto, paso, ubicar, chocar } from '../src/core/physics.js'; import { Piloto } from '../src/core/ai.js';
for (const def of TRACKS) {
  test(`${def.nombre}: geometría válida`, () => {
    const t = new Track(def), m = t.tangencias;
    m.forEach((k, i) => { const s = m[(i + 1) % m.length]; assert.ok(k.t + s.t <= k.lv + 0.01, `los arcos ${i} y ${i + 1} se pisan (${(k.t + s.t).toFixed(0)} > ${k.lv.toFixed(0)})`); });
    for (let i = 0; i < t.n; i++) { assert.ok(Math.abs(t.k[i]) * (t.lim + 1) < 1, `curva demasiado cerrada en ${i}`); assert.ok(Math.abs(t.slope[i]) < 0.16, `pendiente ${t.slope[i]}`); }
    for (let i = 0; i < t.n; i += 4) for (let j = i + 40; j < t.n; j += 4) { if (i + t.n - j < 40) continue; assert.ok(Math.hypot(t.x[i] - t.x[j], t.z[i] - t.z[j]) > 2 * t.lim + 6, `tramos ${i} y ${j} muy juntos`); }
    for (let s = 0; s > -75; s -= 5) assert.ok(Math.abs(t.k[t.punto(s).i]) < 0.004, 'la parrilla debe estar en recta');
  });
  test(`${def.nombre}: todos los autos dan una vuelta limpia`, () => {
    const t = new Track(def), env = { grip: def.agarre };
    for (const car of CARS) {
      const c = crearAuto(statsDe(car.id)), p = t.punto(0); Object.assign(c, { x: p.x, z: p.z, h: p.h }); ubicar(c, t, true); c.dist = 0;
      const ia = new Piloto(t, c.st, env, 1, () => 0.5); let time = 0, golpes = 0, fuera = 0;
      while (c.dist < t.L && time < 200) { paso(c, ia.decidir(c, [c], 1 / 60), 1 / 60, t, env); time += 1 / 60; if (c.golpe) { golpes++; c.golpe = 0; } if (c.fuera) fuera += 1 / 60; }
      if (process.env.VER) console.log(def.id, car.id, time.toFixed(1), 's', (t.L | 0) + 'm', 'golpes', golpes, 'fuera', fuera.toFixed(1));
      assert.ok(time < 100, `${car.id} tardó ${time}`); assert.equal(golpes, 0, car.id); assert.ok(fuera < 1.5, `${car.id} fuera ${fuera}`);
    }
  });
}
test('un choque separa los autos y conserva el impulso', () => {
  const a = crearAuto(statsDe('chispa')), b = crearAuto(statsDe('toro')); a.vz = 30; b.vz = 10; b.z = 4;
  assert.ok(chocar(a, b) > 15); assert.ok(Math.abs(a.vz + b.vz - 40) < 1e-9); assert.ok(b.vz > a.vz);
});
