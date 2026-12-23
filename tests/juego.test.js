import test from 'node:test'; import assert from 'node:assert/strict';
import * as G from '../src/core/game.js'; import { Carrera } from '../src/core/race.js'; import { COPAS } from '../src/data/cups.js'; import { CARS } from '../src/data/cars.js'; import { TRACKS } from '../src/data/tracks.js'; import { VOCES } from '../src/data/voces.js'; import { Audio2 } from '../src/audio.js';
/** Corre la carrera con el piloto automático en el lugar del jugador. */
export function correr(cfg, hab = 0.85) {
  const c = new Carrera(cfg), J = c.jugador; J.ia.hab = hab; let k = 0;
  const parado = { gas: 0, freno: 0, dir: 0 };
  while (!c.final && k++ < 60 * 400) c.step(c.fase === 'conteo' ? parado : J.ia.decidir(J, c.autos, 1 / 60));
  assert.ok(c.final, 'la carrera termina'); c.completar(); return c;
}
test('comprar y mejorar descuenta lo justo y respeta el saldo', () => {
  const p = G.nuevaPartida(); assert.equal(G.comprar(p, 'gavilan'), false); p.creditos = 12000; assert.ok(G.comprar(p, 'gavilan')); assert.equal(p.creditos, 0); assert.equal(p.actual, 'gavilan');
  assert.equal(G.comprar(p, 'gavilan'), false); assert.equal(G.mejorar(p, 'gavilan', 'motor'), false);
  p.creditos = 1e6; for (let i = 0; i < 4; i++) assert.ok(G.mejorar(p, 'gavilan', 'motor')); assert.equal(G.mejorar(p, 'gavilan', 'motor'), false);
});
test('partida dañada o ajena no rompe el juego', () => {
  for (const s of ['', '{', 'null', '[]', '{"v":1}', '{"v":1,"creditos":5,"autos":{}}', '{"v":1,"creditos":5,"autos":{"xx":{}}}']) assert.ok(G.cargar(s).autos.chispa);
  const p = G.nuevaPartida(); p.creditos = 77; assert.deepEqual(G.cargar(JSON.stringify(p)), p);
});
test('todas las copas se completan: puntos, premios, trofeo y desbloqueo', () => {
  const p = G.nuevaPartida(); p.piloto = 'Bruno Sáez'; // nombre repetido a propósito
  for (const [i, copa] of COPAS.entries()) {
    p.autos.cometa = { color: '#fff', ups: { motor: 4, llantas: 4, frenos: 4, nitro: 4 } }; p.actual = 'cometa';
    if (i) assert.ok(G.copaAbierta(p, copa.id)); if (COPAS[i + 1]) assert.ok(!G.copaAbierta(p, COPAS[i + 1].id)); assert.ok(G.iniciarCopa(p, copa.id));
    for (const [k] of copa.carreras.entries()) {
      const cfg = G.carreraCopa(p, 100 + k); assert.equal(cfg.parrilla.length, 8); assert.ok(cfg.parrilla.every(Boolean));
      const c = correr(cfg, 1), r = c.resumen(), antes = p.creditos; assert.equal(new Set(c.autos.map((a) => a.puesto)).size, 8);
      if (r.modo === 'eliminacion') assert.equal(r.tabla.filter((x) => x.eliminado).length, 9 - Math.max(2, r.puesto));
      const o = G.cobrar(p, cfg, r); assert.equal(p.creditos - antes, o.total + o.logros.reduce((a, l) => a + l.premio, 0)); assert.equal(o.copa.tabla.reduce((a, t) => a + t.pts, 0), 43 * (k + 1));
      assert.equal(o.copa.fin, k === copa.carreras.length - 1);
    }
    assert.equal(p.copa, null); assert.ok(p.trofeos[copa.id] >= 1, copa.id + ' sin trofeo');
  }
});
test('contrarreloj: guarda récord, fantasma y paga cada medalla una vez', () => {
  const p = G.nuevaPartida(), cfg = G.carreraRapida(p, { pista: 'bahia', modo: 'contrarreloj' }, 1), c = correr(cfg, 1), r = { ...c.resumen(), grabacion: c.mejorGrabacion };
  assert.equal(c.jugador.tiempos.length, 3); assert.ok(Math.abs(c.mejorGrabacion.length / 10 - r.mejor) < 0.3);
  const o = G.cobrar(p, cfg, r); assert.ok(o.medalla >= 1); assert.equal(o.lineas.length, 4 - o.medalla); assert.ok(o.record); assert.equal(G.cobrar(p, cfg, r).total, 0);
});
test('salida: perfecta, normal y quemada', () => {
  const cfg = G.carreraRapida(G.nuevaPartida(), { pista: 'bahia' }, 1), v = (desde) => { const c = new Carrera(cfg); while (c.t < 1.5) c.step({ gas: c.t >= desde ? 1 : 0, freno: 0, dir: 0 }); return c.jugador.vf; };
  assert.ok(v(-0.3) > v(-0.9) + 3); assert.ok(v(-2) < v(-0.9) - 2);
});
test('ir en reversa no suma vueltas', () => {
  const c = new Carrera(G.carreraRapida(G.nuevaPartida(), { pista: 'bahia', modo: 'contrarreloj' }, 1)); for (let i = 0; i < 1200; i++) c.step({ gas: 0, freno: 1, dir: 0 });
  assert.equal(c.jugador.vuelta, 0); assert.ok(c.jugador.dist < -50);
});
if (process.env.VER) test('equilibrio', () => {
  const autos = { barrio: ['chispa', 0], costera: ['gavilan', 1], gt: ['toro', 2], nocturna: ['albatros', 1], leyenda: ['espectro', 2] };
  for (const copa of COPAS) for (const hab of [-1, 0, 0.8]) {
    const p = G.nuevaPartida(), [id, n] = autos[copa.id]; p.actual = id; p.autos = { [id]: { color: '#fff', ups: { motor: n, llantas: n, frenos: n, nitro: n } } }; p.trofeos = Object.fromEntries(COPAS.map((c) => [c.id, 3])); G.iniciarCopa(p, copa.id);
    const res = []; let tot = 0, o; for (let k = 0; k < copa.carreras.length; k++) { const cfg = G.carreraCopa(p, 7 + k), c = correr(cfg, hab), r = c.resumen(); o = G.cobrar(p, cfg, r); tot += o.total; res.push(`${r.puesto}(${r.golpes}g)`); }
    console.log(copa.id, id + '+' + n, 'hab', hab, res.join(' '), 'copa', o.copa.puesto, 'ganó', tot);
  }
});
test('piezas y estilos: partidas viejas, compras y límites', () => {
  const v = G.cargar(JSON.stringify({ v: 1, creditos: 5000, actual: 'chispa', autos: { chispa: { color: '#fff', ups: { motor: 2, llantas: 0, frenos: 0, nitro: 0 } } } })); assert.equal(v.autos.chispa.ups.motor, 2); assert.equal(v.autos.chispa.ups.turbo, 0);
  assert.ok(G.mejorar(v, 'chispa', 'turbo')); assert.equal(v.autos.chispa.ups.turbo, 1); assert.ok(v.creditos < 5000);
  v.creditos = 1000; assert.equal(G.ponerEstilo(v, 'chispa', 'neon', 1), false); assert.ok(G.ponerEstilo(v, 'chispa', 'rin', 1)); assert.equal(v.creditos, 100); assert.ok(G.ponerEstilo(v, 'chispa', 'rin', 0)); assert.ok(G.ponerEstilo(v, 'chispa', 'rin', 1)); assert.equal(v.creditos, 100); assert.equal(G.ponerEstilo(v, 'chispa', 'rin', 99), false);
});
test('cada auto tiene su propia voz y su propia forma', () => {
  assert.equal(new Set(CARS.map((c) => c.forma)).size, CARS.length); assert.ok(CARS.every((c) => VOCES[c.id])); assert.equal(new Set(CARS.map((c) => JSON.stringify(VOCES[c.id]))).size, CARS.length);
});
test('sin sonido activado, ningún efecto detiene el juego', () => {
  const a = new Audio2(), J = { vf: 30, throttle: 1, draft: 0, drift: 0, info: { carId: 'toro', ups: { escape: 4, turbo: 4 } } };
  for (const s of ['clic', 'conteo', 'salida', 'presenta', 'adelanto', 'vuelta', 'dinero', 'trofeo', 'mal', 'eliminado']) a.sonar(s); a.carrera(J, [], 60, false); a.probar('toro'); a.golpe(9); a.callar();
});
