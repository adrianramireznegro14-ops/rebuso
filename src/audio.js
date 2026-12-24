// Todo el sonido se genera en el momento: no hay archivos de audio.
import { vozDe, regimen } from './data/voces.js';
export class Audio2 {
  constructor() { this.vol = 0.6; this.musicaOn = true; }
  iniciar() {
    if (this.x) { this.x.resume(); return; } const X = window.AudioContext; if (!X) return; const x = (this.x = new X());
    this.m = x.createGain(); this.m.gain.value = this.vol; const lim = x.createDynamicsCompressor(); this.m.connect(lim).connect(x.destination);
    const n = x.createBuffer(1, x.sampleRate * 2, x.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.ruidoBuf = n;
    const g = (v = 0) => { const q = x.createGain(); q.gain.value = v; return q; }, osc = (t, f) => { const o = x.createOscillator(); o.type = t; o.frequency.value = f; o.start(); return o; };
    const motor = (tipo) => { const s = g(), f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 2; const a = osc('sawtooth', 60), b = osc(tipo, 30), c = osc('triangle', 120), gb = g(.7), gc = g(.4); a.connect(f); b.connect(gb).connect(f); c.connect(gc).connect(f); const p = x.createStereoPanner(); f.connect(s).connect(p).connect(this.m); return { s, f, a, b, c, p, gb, gc }; };
    this.motor = motor('square'); this.rival = motor('sawtooth');
    const ruido = (tipo, f, q) => { const s = x.createBufferSource(); s.buffer = n; s.loop = true; const fi = x.createBiquadFilter(); fi.type = tipo; fi.frequency.value = f; fi.Q.value = q; const v = g(); s.connect(fi).connect(v).connect(this.m); s.start(); return { v, f: fi }; };
    this.viento = ruido('lowpass', 700, .5); this.goma = ruido('bandpass', 1500, 5); this.tierra = ruido('lowpass', 260, 1); this.gas = ruido('highpass', 2600, .7); this.lluvia = ruido('bandpass', 3800, .4);
    this.turbo = ruido('bandpass', 2000, 14);
    this.mg = g(.0); this.mg.connect(this.m); this.paso = 0; this.sig = x.currentTime + .1; setInterval(() => this._musica(), 60);
  }
  volumen(v) { this.vol = v; if (this.x) this.m.gain.setTargetAtTime(v * (this.bajo ? .4 : 1), this.x.currentTime, .05); }
  /** Baja el juego mientras alguien habla, para que se entienda. */
  bajar(on) { if (!!this.bajo === on) return; this.bajo = on; if (this.x) this.m.gain.setTargetAtTime(this.vol * (on ? .4 : 1), this.x.currentTime, on ? .08 : .4); }
  _p(par, v, t = .05) { par.setTargetAtTime(v, this.x.currentTime, t); }
  _voz(M, z, rpm, brillo) {
    if (M.voz !== z) { M.voz = z; M.a.type = z.a; M.b.type = z.b[0]; M.c.type = z.c[0]; M.f.Q.value = z.q; this._p(M.gb.gain, z.b[2], .02); this._p(M.gc.gain, z.c[2], .02); }
    const f = z.base + rpm * z.rango; this._p(M.a.frequency, f, .03); this._p(M.b.frequency, f * z.b[1], .03); this._p(M.c.frequency, f * z.c[1], .03); this._p(M.f.frequency, Math.min(9000, brillo * z.filtro));
  }
  _soplido(t0, d, tipo, f, q, v) { if (!this.x) return; const x = this.x, s = x.createBufferSource(), g = x.createGain(), w = x.createBiquadFilter(), t = x.currentTime + t0; s.buffer = this.ruidoBuf; w.type = tipo; w.frequency.value = f; w.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(w).connect(g).connect(this.m); s.start(t, Math.random()); s.stop(t + d + .02); }
  _petardeo(n, nivel) { for (let i = 0; i < n; i++) this._soplido(i * .07 + Math.random() * .05, .07, 'lowpass', 500 + nivel * 260, 3, .1 + nivel * .06); }
  _descarga(nivel) { this._soplido(0, .22 + nivel * .05, 'highpass', 2600, 1, .05 + nivel * .03); this.soplo = 0; }
  /** Acelerón de muestra en el taller y el concesionario. */
  probar(carId, ups = {}) {
    if (!this.x || this.enCarrera) return; clearInterval(this.demo); let t = 0; const J = { vf: 0, throttle: 0, draft: 0, drift: 0, patina: 0, info: { carId, ups } }, z = vozDe(carId); this.gasAntes = 0;
    this.demo = setInterval(() => { t += .04; if (this.enCarrera || t > 1.9) { clearInterval(this.demo); if (!this.enCarrera) this.callar(); return; } J.throttle = t < .55 || (t > .85 && t < 1.35) ? 1 : 0; if (z.marchas === 1) J.vf = 60 * Math.min(1, t < 1.35 ? t * .7 : 1.9 - t); this.carrera(J, [], 60, false); this.viento.v.gain.cancelScheduledValues(0); this._p(this.viento.v.gain, 0); }, 40);
  }
  /** Mezcla continua durante la carrera. */
  carrera(J, autos, vmax, lluvia) {
    if (!this.x) return; const v = Math.abs(J.vf), k = v / vmax, u = J.info?.ups || {}, voz = vozDe(J.info?.carId), { rpm, marcha } = regimen(voz, J.vf, vmax, J.throttle), gas = J.throttle, esc = u.escape || 0, tb = u.turbo || 0, x = this.x.currentTime;
    if (typeof marcha === 'number' && typeof this.marcha === 'number' && marcha > this.marcha) { this.corte = x + .11 - .018 * (u.caja || 0); if (esc) this._petardeo(1, esc); } // cambio: el motor respira
    if (gas < .1 && this.gasAntes > .5 && rpm > .5) { if (esc) this._petardeo(1 + esc, esc); if (this.soplo > .45) this._descarga(tb); } this.gasAntes = gas;
    this.rpm = rpm; this.marcha = marcha; this._voz(this.motor, voz, rpm, (380 + rpm * 900 + gas * 900) * (1 + esc * .13)); this._p(this.motor.s.gain, x < (this.corte || 0) ? .04 : (.09 + gas * .09) * voz.vol * (1 + esc * .07), .02);
    this.soplo = (this.soplo || 0) + ((tb ? gas * rpm : 0) - (this.soplo || 0)) * .05; this._p(this.turbo.f.frequency, 1500 + this.soplo * 4200); this._p(this.turbo.v.gain, this.soplo * tb * .018);
    this._p(this.viento.v.gain, Math.min(.22, k * k * .22) * (1 - J.draft * .55)); this._p(this.viento.f.frequency, 400 + k * 900); this._p(this.goma.v.gain, J.fuera ? 0 : Math.min(.3, J.drift * .4 + (J.patina > 0 ? .25 : 0))); this._p(this.goma.f.frequency, 1100 + J.drift * 700); this._p(this.tierra.v.gain, J.fuera ? Math.min(.5, v * .02) : 0); this._p(this.gas.v.gain, J.nitroOn ? .16 : 0); this._p(this.lluvia.v.gain, lluvia ? .05 : 0);
    let b = null, bd = 60; for (const o of autos) if (o !== J && !o.oculto) { const d = Math.hypot(o.x - J.x, o.z - J.z); if (d < bd) { bd = d; b = o; } } const R = this.rival; if (b) { const vb = vozDe(b.info?.carId); this._voz(R, vb, regimen(vb, b.vf, b.st?.vmax || vmax, 1).rpm, 900 * vb.filtro); const s = ((b.x - J.x) * -Math.cos(J.h) + (b.z - J.z) * Math.sin(J.h)) / Math.max(4, bd); this._p(R.p.pan, Math.max(-.8, Math.min(.8, s))); } this._p(R.s.gain, b ? .1 * (1 - bd / 60) ** 2 : 0);
  }
  callar() { if (!this.x) return; for (const n of [this.motor.s, this.rival.s, this.viento.v, this.goma.v, this.tierra.v, this.gas.v, this.lluvia.v, this.turbo.v]) this._p(n.gain, 0, .08); }
  tono(f, d = .12, tipo = 'square', v = .14, en = 0, dest = this.m, hasta) { if (!this.x) return; const x = this.x, t = x.currentTime + en, o = x.createOscillator(), g = x.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .02); }
  golpe(f) { if (!this.x) return; const x = this.x, s = x.createBufferSource(), g = x.createGain(), q = x.createBiquadFilter(); s.buffer = this.ruidoBuf; q.type = 'lowpass'; q.frequency.value = 600 + f * 80; g.gain.setValueAtTime(Math.min(.8, .12 + f * .04), x.currentTime); g.gain.exponentialRampToValueAtTime(.001, x.currentTime + .28); s.connect(q).connect(g).connect(this.m); s.start(0, Math.random()); s.stop(x.currentTime + .3); this.tono(90, .2, 'sine', Math.min(.5, f * .03), 0, this.m, 40); }
  sonar(q) { const s = { publico: () => { for (let i = 0; i < 9; i++) this._soplido(i * .32, 1.1 + Math.random() * .8, 'bandpass', 900 + Math.random() * 900, .7, .07 + Math.random() * .06); for (let i = 0; i < 40; i++) this._soplido(.2 + Math.random() * 3.4, .05, 'highpass', 1800, 1, .05); }, clic: () => this.tono(520, .05, 'triangle', .12), conteo: () => this.tono(440, .22, 'square', .13), salida: () => { this.tono(880, .7, 'square', .15); this.tono(1320, .7, 'square', .06); this._soplido(0, .8, 'bandpass', 900, .8, .2); }, presenta: () => { this._soplido(0, 1.4, 'bandpass', 500, .7, .12); [196, 262, 330, 392].forEach((f, i) => this.tono(f, .5, 'sawtooth', .05, i * .16)); }, adelanto: () => { this.tono(660, .07, 'triangle', .16); this.tono(990, .1, 'triangle', .16, .07); }, vuelta: () => { this.tono(784, .1, 'triangle', .2); this.tono(1175, .22, 'triangle', .2, .1); }, dinero: () => { this.tono(1320, .06, 'square', .06); this.tono(1760, .14, 'square', .06, .06); }, trofeo: () => [523, 659, 784, 1047].forEach((f, i) => this.tono(f, .3, 'triangle', .2, i * .13)), mal: () => this.tono(220, .3, 'sawtooth', .1, 0, this.m, 110), eliminado: () => this.tono(330, .4, 'square', .1, 0, this.m, 165) }[q]; s?.(); }
  _musica() {
    const x = this.x; if (!x || x.state !== 'running') return; this._p(this.mg.gain, this.musicaOn ? (this.enCarrera ? .34 : .5) : 0, .3); const T = 60 / (this.enCarrera ? 138 : 104) / 4; if (this.sig < x.currentTime) this.sig = x.currentTime + .05;
    while (this.sig < x.currentTime + .2) { const e = this.sig - x.currentTime, s = this.paso % 16, comp = Math.floor(this.paso / 16) % 8, r = [55, 55, 65.4, 49, 55, 55, 73.4, 82.4][comp]; if (this.musicaOn) {
      if (s % 4 === 0) this.tono(120, .16, 'sine', .5, e, this.mg, 42); if ([0, 3, 6, 8, 11, 14].includes(s)) this.tono(r, .16, 'sawtooth', .1, e, this.mg); if (s % 4 === 2) this.tono(7000, .03, 'square', .022, e, this.mg); if (s === 4 || s === 12) this.tono(210, .1, 'triangle', .22, e, this.mg, 120);
      const mel = [0, 7, 12, 15, 12, 7, 10, 3][(this.paso * 3 + comp) % 8]; if (s % 2 === 0 && comp > 1) this.tono(r * 4 * 2 ** (mel / 12), .14, 'triangle', .07, e, this.mg); } this.sig += T; this.paso++; }
  }
}
