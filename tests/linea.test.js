import test from 'node:test'; import assert from 'node:assert/strict';
import { Sala, ficha, limpiarCfg, aplicar, MAX, VERSION } from '../src/online/sala.js';
import { Carrera, DT } from '../src/core/race.js'; import { Piloto } from '../src/core/ai.js';
function red() {
  const S = new Map(); let reloj = 0; const cola = []; const aviso = () => { const l = [...S.values()].filter((c) => c.f).map((c) => structuredClone(c.f)); for (const c of [...S.values()]) c.alPresencia(l); };
  return { ahora: () => reloj, pasar(ms) { reloj += ms; while (cola.length && cola[0].t <= reloj) { const m = cola.shift(); for (const [id, c] of [...S]) if (id !== m.de) c.alMensaje(m.tipo, structuredClone(m.d), m.de); } },
    caer(id) { S.delete(id); aviso(); },
    entrar(id, crear) { const c = { alPresencia() {}, alMensaje() {}, enviar: (tipo, d) => cola.push({ t: reloj + 80, tipo, d: d === undefined ? undefined : JSON.parse(JSON.stringify(d)), de: id }), presenciar: (f) => { c.f = structuredClone(f); aviso(); }, salir: () => { S.delete(id); aviso(); } }; const s = new Sala({ canal: c, codigo: 'ABCDE', crear, yo: { id, nombre: 'P-' + id, num: 5, color: '#112233', carId: 'chispa' }, cfg: { pista: 'bahia', vueltas: 1 }, ahora: () => reloj }); s.log = []; s.al = (t, d) => { s.log.push(t); if (t === 'error') s.err = d; if (t === 'cargar') { s.carrera = new Carrera(d); s.listo(); } }; S.set(id, c); c.alPresencia([...S.values()].filter((x) => x.f).map((x) => structuredClone(x.f))); return s; } };
}
const correr = (R, salas, seg, cada = () => {}) => { const ia = new Map(); for (let k = 0; k < seg * 60; k++) { R.pasar(1000 * DT); for (const s of salas) { if (s.fase !== 'carrera' || s.cerrada) continue; const C = s.carrera, J = C.jugador; if (!ia.has(s)) ia.set(s, new Piloto(C.track, J.info.stats, C.env, .8, Math.random)); C.step(ia.get(s).decidir(J, C.autos, DT, 1)); s.emitir(J); if (k % 60 === 0) s.latido(); } cada(k); } };
test('tres jugadores corren y todos ven la misma clasificación', () => {
  const R = red(), a = R.entrar('a', true), b = R.entrar('b'), c = R.entrar('c'); R.pasar(200); assert.equal(a.anfitrion, true); assert.equal(b.anfitrion, false); assert.equal(b.miembros.length, 3); a.configurar({ vueltas: 1, lluvia: true }); R.pasar(100); assert.equal(c.cfg.lluvia, true);
  assert.equal(b.empezar(), false); assert.equal(a.empezar(), true); let peor = 0;
  correr(R, [a, b, c], 90, (k) => { if (k > 600 && k < 1500) { const real = b.carrera.jugador, visto = a.carrera.autos.find((x) => x.info.id === 'b'); peor = Math.max(peor, Math.hypot(real.x - visto.x, real.z - visto.z)); } });
  const orden = (s) => s.carrera.orden.map((x) => x.info.id).join(''); for (const s of [a, b, c]) assert.ok(s.carrera.autos.every((x) => x.fin != null), 'todos terminan'); assert.equal(orden(a), orden(b)); assert.equal(orden(b), orden(c)); assert.ok(peor < 25, `error de posición ${peor.toFixed(1)} m`);
  assert.equal(a.carrera.resumen().tabla.length, 3); for (const s of [a, b, c]) s.volver(false); R.pasar(200); assert.equal(a.empezar(), true);
});
test('si el anfitrión se desconecta, otro hereda la sala y la carrera sigue', () => {
  const R = red(), a = R.entrar('a', true), b = R.entrar('b'), c = R.entrar('c'); R.pasar(200); a.empezar(); correr(R, [a, b, c], 8); R.caer('a'); correr(R, [b, c], 10); assert.equal(b.anfitrion, true); assert.ok(b.carrera.autos.find((x) => x.info.id === 'a').elim); assert.equal(c.carrera.orden.at(-1).info.id, 'a');
});
test('código inexistente, sala llena y quien llega tarde', () => {
  const R = red(); assert.match(R.entrar('x').err, /No existe/); R.entrar('p0', true); for (let i = 1; i < MAX; i++) R.entrar('p' + i); assert.match(R.entrar('z').err, /llena/);
  const Q = red(), a = Q.entrar('a', true), b = Q.entrar('b'); Q.pasar(200); a.empezar(); correr(Q, [a, b], 3); const t = Q.entrar('t'); Q.pasar(200); assert.equal(t.fase, 'sala'); assert.equal(t.ocupada, true); correr(Q, [a, b], 2); assert.equal(a.fase, 'carrera');
});
test('los datos ajenos se limpian', () => {
  const f = ficha({ id: 'q', nombre: 'x'.repeat(99), num: 'NaN', color: 'red;background:url(x)', carId: '__proto__' }); assert.equal(f.nombre.length, 16); assert.equal(f.color, '#8899aa'); assert.equal(f.carId, 'chispa'); assert.equal(ficha({}), null);
  assert.deepEqual(limpiarCfg({ pista: 'no', vueltas: 9999 }), { pista: 'bahia', vueltas: 2, lluvia: false }); assert.equal(aplicar({}, [1, 2, null, 4, 5, 6, 7, 8, 9, 0, 1, 1]), false); assert.equal(aplicar({}, 'x'), false);
});
test('el invitado espera si la primera lista llega vacía', () => {
  const crear = () => { const c = { enviar() {}, salir() {}, presenciar: (f) => { c.f = f; } }; return [c, new Sala({ canal: c, codigo: 'ABCDE', crear: false, yo: { id: 'b', nombre: 'B', num: 5, color: '#112233', carId: 'chispa' } })]; };
  const [c, s] = crear(); c.alPresencia([], true); assert.equal(s.cerrada, false); assert.equal(s.dentro, false); c.alPresencia([{ id: 'a', desde: 0, v: VERSION }], true); assert.ok(s.dentro); assert.equal(c.f.desde, 1);
  const [d, z] = crear(); let err; z.al = (t, m) => { if (t === 'error') err = m; }; d.alPresencia([], true); d.alPresencia([], false); assert.match(err, /No existe/);
});
test('todos salen en el mismo instante aunque sus relojes no coincidan', () => {
  let t = 0; const cola = [], S = new Map(), desfase = { a: 0, b: 7300, c: -52000 }, demora = { a: 0, b: 60, c: 340 };
  const aviso = () => { const l = [...S.values()].filter((c) => c.f).map((c) => structuredClone(c.f)); for (const c of S.values()) c.alPresencia(l); };
  const entrar = (id, crear) => { const c = { alPresencia() {}, enviar: (tipo, d) => { for (const o of S.keys()) if (o !== id) cola.push({ t: t + demora[id] + demora[o], para: o, tipo, d: d && structuredClone(d), de: id }); }, presenciar: (f) => { c.f = structuredClone(f); aviso(); }, salir() {} }; const s = new Sala({ canal: c, codigo: 'ABCDE', crear, yo: { id, nombre: id, num: 1, color: '#112233', carId: 'chispa' }, cfg: { pista: 'bahia', vueltas: 1 }, ahora: () => t + desfase[id] }); s.al = (k, d) => { if (k === 'cargar') { s.carrera = new Carrera(d); s.listo(); } }; S.set(id, c); c.alPresencia([...S.values()].filter((x) => x.f).map((x) => structuredClone(x.f))); return s; };
  const a = entrar('a', true), b = entrar('b'), c = entrar('c'), pasar = (ms) => { for (let k = 0; k < ms; k += 10) { t += 10; for (const m of cola.filter((q) => q.t <= t)) { cola.splice(cola.indexOf(m), 1); S.get(m.para).alMensaje(m.tipo, m.d, m.de); } if (t % 1000 === 0) [a, b, c].forEach((s) => s.latido()); } };
  pasar(4000); assert.ok(a.empezar()); pasar(3000); const real = [a, b, c].map((s) => s.inicio - desfase[s.yo.id]); assert.ok(Math.max(...real) - Math.min(...real) <= 20, 'salidas: ' + real.join()); assert.ok(real[0] > t - 3000);
});
