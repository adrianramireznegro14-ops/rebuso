// Todo el sonido se genera en el momento: no hay archivos de audio.
export class Audio2 {
  constructor() { this.vol = 0.6; this.musicaOn = true; }
  iniciar() {
    if (this.x) { this.x.resume(); return; } const X = window.AudioContext; if (!X) return; const x = (this.x = new X());
    this.m = x.createGain(); this.m.gain.value = this.vol; const lim = x.createDynamicsCompressor(); this.m.connect(lim).connect(x.destination);
    const n = x.createBuffer(1, x.sampleRate * 2, x.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.ruidoBuf = n;
    const g = (v = 0) => { const q = x.createGain(); q.gain.value = v; return q; }, osc = (t, f) => { const o = x.createOscillator(); o.type = t; o.frequency.value = f; o.start(); return o; };
    const motor = (tipo) => { const s = g(), f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 2; const a = osc('sawtooth', 60), b = osc(tipo, 30), c = osc('triangle', 120), gb = g(.7), gc = g(.4); a.connect(f); b.connect(gb).connect(f); c.connect(gc).connect(f); const p = x.createStereoPanner(); f.connect(s).connect(p).connect(this.m); return { s, f, a, b, c, p }; };
    this.motor = motor('square'); this.rival = motor('sawtooth');
    const ruido = (tipo, f, q) => { const s = x.createBufferSource(); s.buffer = n; s.loop = true; const fi = x.createBiquadFilter(); fi.type = tipo; fi.frequency.value = f; fi.Q.value = q; const v = g(); s.connect(fi).connect(v).connect(this.m); s.start(); return { v, f: fi }; };
    this.viento = ruido('lowpass', 700, .5); this.goma = ruido('bandpass', 1500, 5); this.tierra = ruido('lowpass', 260, 1); this.gas = ruido('highpass', 2600, .7); this.lluvia = ruido('bandpass', 3800, .4);
    this.mg = g(.0); this.mg.connect(this.m); this.paso = 0; this.sig = x.currentTime + .1; setInterval(() => this._musica(), 60);
  }
  volumen(v) { this.vol = v; if (this.x) this.m.gain.setTargetAtTime(v, this.x.currentTime, .05); }
  _p(par, v, t = .05) { par.setTargetAtTime(v, this.x.currentTime, t); }
  /** Mezcla continua durante la carrera. */
  carrera(J, autos, vmax, lluvia) {
    if (!this.x) return; const v = Math.abs(J.vf), k = v / vmax, m = Math.min(5, Math.floor(k * 6)), dentro = Math.min(1, (k * 6 - m) * .55 + .45), rpm = J.vf < 2 ? .25 + .6 * J.throttle : m === 0 ? .3 + .7 * k * 6 : dentro, f = 46 + rpm * 118;
    this.rpm = rpm; this.marcha = J.vf < -.5 ? 'R' : v < .5 ? 'N' : m + 1; const M = this.motor; this._p(M.a.frequency, f, .03); this._p(M.b.frequency, f / 2, .03); this._p(M.c.frequency, f * 2.01, .03); this._p(M.f.frequency, 380 + rpm * 900 + J.throttle * 900); this._p(M.s.gain, .09 + J.throttle * .09);
    this._p(this.viento.v.gain, Math.min(.22, k * k * .22) * (1 - J.draft * .55)); this._p(this.viento.f.frequency, 400 + k * 900); this._p(this.goma.v.gain, J.fuera ? 0 : Math.min(.3, J.drift * .4 + (J.patina > 0 ? .25 : 0))); this._p(this.goma.f.frequency, 1100 + J.drift * 700); this._p(this.tierra.v.gain, J.fuera ? Math.min(.5, v * .02) : 0); this._p(this.gas.v.gain, J.nitroOn ? .16 : 0); this._p(this.lluvia.v.gain, lluvia ? .05 : 0);
    let b = null, bd = 60; for (const o of autos) if (o !== J && !o.oculto) { const d = Math.hypot(o.x - J.x, o.z - J.z); if (d < bd) { bd = d; b = o; } } const R = this.rival; if (b) { const q = 50 + (b.vf / vmax) * 6 % 1 * 80 + 40; this._p(R.a.frequency, q); this._p(R.b.frequency, q / 2); this._p(R.c.frequency, q * 1.5); this._p(R.f.frequency, 900); const s = ((b.x - J.x) * -Math.cos(J.h) + (b.z - J.z) * Math.sin(J.h)) / Math.max(4, bd); this._p(R.p.pan, Math.max(-.8, Math.min(.8, s))); } this._p(R.s.gain, b ? .1 * (1 - bd / 60) ** 2 : 0);
  }
  callar() { if (!this.x) return; for (const n of [this.motor.s, this.rival.s, this.viento.v, this.goma.v, this.tierra.v, this.gas.v, this.lluvia.v]) this._p(n.gain, 0, .08); }
  tono(f, d = .12, tipo = 'square', v = .14, en = 0, dest = this.m, hasta) { if (!this.x) return; const x = this.x, t = x.currentTime + en, o = x.createOscillator(), g = x.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .02); }
  golpe(f) { if (!this.x) return; const x = this.x, s = x.createBufferSource(), g = x.createGain(), q = x.createBiquadFilter(); s.buffer = this.ruidoBuf; q.type = 'lowpass'; q.frequency.value = 600 + f * 80; g.gain.setValueAtTime(Math.min(.8, .12 + f * .04), x.currentTime); g.gain.exponentialRampToValueAtTime(.001, x.currentTime + .28); s.connect(q).connect(g).connect(this.m); s.start(0, Math.random()); s.stop(x.currentTime + .3); this.tono(90, .2, 'sine', Math.min(.5, f * .03), 0, this.m, 40); }
  sonar(q) { const s = { clic: () => this.tono(520, .05, 'triangle', .12), conteo: () => this.tono(440, .22, 'square', .13), salida: () => this.tono(880, .6, 'square', .15), adelanto: () => { this.tono(660, .07, 'triangle', .16); this.tono(990, .1, 'triangle', .16, .07); }, vuelta: () => { this.tono(784, .1, 'triangle', .2); this.tono(1175, .22, 'triangle', .2, .1); }, dinero: () => { this.tono(1320, .06, 'square', .06); this.tono(1760, .14, 'square', .06, .06); }, trofeo: () => [523, 659, 784, 1047].forEach((f, i) => this.tono(f, .3, 'triangle', .2, i * .13)), mal: () => this.tono(220, .3, 'sawtooth', .1, 0, this.m, 110), eliminado: () => this.tono(330, .4, 'square', .1, 0, this.m, 165) }[q]; s?.(); }
  _musica() {
    const x = this.x; if (!x || x.state !== 'running') return; this._p(this.mg.gain, this.musicaOn ? (this.enCarrera ? .34 : .5) : 0, .3); const T = 60 / (this.enCarrera ? 138 : 104) / 4; if (this.sig < x.currentTime) this.sig = x.currentTime + .05;
    while (this.sig < x.currentTime + .2) { const e = this.sig - x.currentTime, s = this.paso % 16, comp = Math.floor(this.paso / 16) % 8, r = [55, 55, 65.4, 49, 55, 55, 73.4, 82.4][comp]; if (this.musicaOn) {
      if (s % 4 === 0) this.tono(120, .16, 'sine', .5, e, this.mg, 42); if ([0, 3, 6, 8, 11, 14].includes(s)) this.tono(r, .16, 'sawtooth', .1, e, this.mg); if (s % 4 === 2) this.tono(7000, .03, 'square', .022, e, this.mg); if (s === 4 || s === 12) this.tono(210, .1, 'triangle', .22, e, this.mg, 120);
      const mel = [0, 7, 12, 15, 12, 7, 10, 3][(this.paso * 3 + comp) % 8]; if (s % 2 === 0 && comp > 1) this.tono(r * 4 * 2 ** (mel / 12), .14, 'triangle', .07, e, this.mg); } this.sig += T; this.paso++; }
  }
}
