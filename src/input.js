import { aplicarToque } from './touch.js';
// Teclado, mando y pantalla táctil. El mando se lee en cada cuadro.
export class Mandos {
  constructor() {
    this.k = new Set(); this.toque = new Set(); this.v = { gas: 0, freno: 0, dir: 0, mano: false, nitro: false }; this.atras = false; this.activo = false; this.al = () => {}; this.prev = {}; this.conMando = false;
    addEventListener('keydown', (e) => {
      if (e.target.matches?.('input[type=text],input[type=number],input[type=email],input[type=password]')) return;
      if (this.activo && /^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return; this.k.add(e.code); this.conMando = false;
      const a = { Escape: 'pausa', KeyP: 'pausa', KeyC: 'camara', KeyR: 'volver', KeyT: 'mic' }[e.code]; if (a) this.al(a, e);
    });
    addEventListener('keyup', (e) => this.k.delete(e.code)); addEventListener('blur', () => { this.k.clear(); this.al('foco'); });
  }
  leer() {
    const k = this.k, t = (...c) => c.some((q) => k.has(q)), v = this.v;
    v.gas = t('ArrowUp', 'KeyW') ? 1 : 0; v.freno = t('ArrowDown', 'KeyS') ? 1 : 0; v.dir = (t('ArrowRight', 'KeyD') ? 1 : 0) - (t('ArrowLeft', 'KeyA') ? 1 : 0); v.mano = t('KeyX', 'KeyM'); v.nitro = t('Space', 'KeyN'); this.atras = t('KeyB', 'KeyV'); if (this.toque.size) aplicarToque(v, this.toque);
    const g = [...(navigator.getGamepads?.() || [])].find((q) => q?.connected && q.mapping === 'standard'); if (g) {
      const b = (i) => g.buttons[i]?.value || 0, x = g.axes[0], m = Math.abs(x) < .12 ? 0 : Math.sign(x) * ((Math.abs(x) - .12) / .88) ** 1.4, d = b(15) - b(14);
      if (b(7) > .05 || b(6) > .05 || m || b(0)) this.conMando = true; v.gas = Math.max(v.gas, b(7)); v.freno = Math.max(v.freno, b(6)); if (!v.dir) v.dir = d || m; v.mano ||= b(2) > .5; v.nitro ||= b(0) > .5; this.atras ||= b(4) > .5;
      const una = (n, on, a) => { if (on && !this.prev[n]) this.al(a); this.prev[n] = on; };
      una('st', b(9) > .5, 'pausa'); una('y', b(3) > .5, 'camara'); una('a', b(0) > .5, 'aceptar'); una('b', b(1) > .5, 'atras'); const ey = g.axes[1]; una('u', b(12) > .5 || ey < -.6, 'arriba'); una('d', b(13) > .5 || ey > .6, 'abajo'); una('l', b(14) > .5 || x < -.6, 'izq'); una('r', b(15) > .5 || x > .6, 'der');
    }
    return v;
  }
}
