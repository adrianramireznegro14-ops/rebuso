import test from 'node:test'; import assert from 'node:assert/strict';
import { botonEn, aplicarToque } from '../src/touch.js';
const nuevo = () => ({ gas: 0, freno: 0, dir: 0, mano: false, nitro: false });
test('el dedo elige el botón más cercano y respeta el margen', () => {
  const c = [{ id: 'izq', x0: 0, x1: 80, y0: 0, y1: 80 }, { id: 'der', x0: 92, x1: 172, y0: 0, y1: 80 }];
  assert.equal(botonEn(c, 40, 40), 'izq'); assert.equal(botonEn(c, 84, 40), 'izq'); assert.equal(botonEn(c, 88, 40), 'der'); assert.equal(botonEn(c, 300, 40), null);
});
test('nitro y derrape aceleran; el freno manda sobre ellos', () => {
  assert.deepEqual(aplicarToque(nuevo(), new Set(['nitro', 'der'])), { gas: 1, freno: 0, dir: 1, mano: false, nitro: true });
  assert.equal(aplicarToque(nuevo(), new Set(['mano'])).gas, 1); assert.equal(aplicarToque(nuevo(), new Set(['mano', 'freno'])).gas, 0);
  assert.equal(aplicarToque(nuevo(), new Set(['izq', 'der'])).dir, 0);
});
