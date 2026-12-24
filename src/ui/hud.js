import { tiempo, esc } from './fmt.js';
import { wrapAng } from '../core/track.js';
export class Hud {
  constructor(raiz, c, audio, ayuda) {
    this.c = c; this.a = audio; const cr = c.modo === 'contrarreloj', el = c.modo === 'eliminacion';
    raiz.innerHTML = `<div class="h hp">${cr ? '' : `<div class="g num"><span id="hp"></span><small>/${c.autos.length}</small></div>`}<p id="hl"></p></div>
      ${cr ? '' : '<div class="h torre num" id="ht"></div>'}<div class="h ht"><div class="g num" id="hr"></div><p class="num" id="hb"></p><p class="num" id="hd"></p></div>
      ${el ? '<div class="h elim"><div class="g num" id="he"></div><p>para eliminar al último</p></div>' : ''}
      <canvas class="h mapa" id="hm" width="380" height="380"></canvas><div class="h msg" id="hg" aria-live="polite"></div><div class="h contra g" id="hc" hidden>Sentido contrario</div>
      <div class="h hv"><div class="reb" id="hx">En rebufo</div><div class="g num"><span class="mar" id="hq"></span><span id="hs"></span></div><p>km/h</p><div class="rpm"><i id="hz"></i></div><div class="nit" id="hn"><i id="hi"></i></div><p>Nitro</p></div>
      <div class="h ayuda" id="hy">${ayuda}</div><div class="h sem" id="hsem" aria-hidden="true" hidden><i></i><i></i><i></i></div>
      <div class="h pres" id="hpr"><p>${{ copa: esc(c.cfg.copa?.nombre || ''), linea: 'En línea' }[c.cfg.tipo] || (cr ? 'Contrarreloj' : 'Carrera rápida')}</p><div class="g">${esc(c.cfg.pista.nombre)}</div><p>${el ? 'Eliminación' : c.vueltas === 1 ? '1 vuelta' : `${c.vueltas} vueltas`}${c.cfg.lluvia ? ', lluvia' : ''}</p></div>`; this.raiz = raiz; raiz.classList.remove('previo');
    this.e = {}; for (const id of ['hp', 'hl', 'ht', 'hr', 'hb', 'hd', 'he', 'hm', 'hg', 'hc', 'hx', 'hq', 'hs', 'hz', 'hn', 'hi', 'hy', 'hsem']) this.e[id] = raiz.querySelector('#' + id); this.u = {}; this.msgT = 0; this.prox = 0; this.contra = 0;
    const t = c.track, X = [...t.x], Z = [...t.z], x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), s = 330 / Math.max(x1 - x0, z1 - z0); this.pm = (x, z) => [190 - (x - (x0 + x1) / 2) * s, 190 - (z - (z0 + z1) / 2) * s];
    const f = (this.fondo = document.createElement('canvas')); f.width = f.height = 380; const g = f.getContext('2d'); g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < t.n; i += 2) g.lineTo(...this.pm(t.x[i], t.z[i])); g.closePath(); g.strokeStyle = '#0b161dd0'; g.lineWidth = 22; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.stroke();
    const a = t.punto(0, -14), b = t.punto(0, 14); g.beginPath(); g.moveTo(...this.pm(a.x, a.z)); g.lineTo(...this.pm(b.x, b.z)); g.strokeStyle = '#ff5a43'; g.lineWidth = 8; g.stroke();
  }
  p(id, v) { if (this.u[id] !== v && this.e[id]) { this.u[id] = v; this.e[id].textContent = v; } }
  mensaje(txt, sub = '', dur = 2, clase = '') { this.e.hg.innerHTML = `<div class="g ${clase}">${esc(txt)}</div>${sub ? `<p>${esc(sub)}</p>` : ''}`; this.msgT = dur; }
  /** Tarjeta con el nombre de la pista mientras la cámara recorre la parrilla. */
  presentar(on) { this.raiz.classList.toggle('previo', on); }
  _luces(n, verde) { const s = this.e.hsem; s.hidden = false; s.classList.toggle('va', !!verde); [...s.children].forEach((l, i) => l.classList.toggle('on', i < n)); }
  evento(e) {
    if (e.t === 'conteo') this._luces(4 - e.n); if (e.t === 'salida') { this._luces(3, true); this.finLuces = 1.1; }
    const m = (...a) => this.mensaje(...a);
    if (e.t === 'conteo') m(String(e.n), e.n === 1 ? '' : 'Acelera justo antes de la salida', 1, 'cuenta'); if (e.t === 'salida') { m('¡Ya!', '', .9, 'cuenta am'); this.quitar = 4; } if (e.t === 'salidaPerfecta') m('Salida perfecta', '', 1.6, 'am'); if (e.t === 'patina') m('Aceleraste muy pronto', 'Las llantas patinan', 1.6);
    if (e.t === 'vuelta') m(e.ultima ? 'Última vuelta' : e.mejor ? 'Tu mejor vuelta' : 'Vuelta', tiempo(e.tiempo), 2.4, e.mejor ? 'am' : ''); if (e.t === 'salto') m(`Salto de ${e.tiempo.toFixed(1).replace('.', ',')} s`, 'Ganas nitro', 1.3, 'am'); if (e.t === 'eliminado' && !e.jugador) m(e.nombre, 'Eliminado', 2);
    if (e.t === 'final') { const c = this.c; m(c.modo === 'contrarreloj' ? 'Sesión terminada' : c.jugador.elim ? 'Eliminado' : e.puesto === 1 ? '¡Victoria!' : `${e.puesto}.º puesto`, '', 9, e.puesto === 1 ? 'am' : ''); }
  }
  act(dt) {
    const c = this.c, J = c.jugador, e = this.e; this.p('hp', J.puesto); this.p('hs', Math.round(Math.abs(J.vf) * 3.6)); this.p('hq', String(this.a.marcha ?? '')); e.hz.style.transform = `scaleX(${Math.min(1, this.a.rpm ?? 0).toFixed(2)})`; e.hi.style.transform = `scaleX(${J.nitro.toFixed(3)})`; e.hn.classList.toggle('on', J.nitroOn); e.hx.style.opacity = J.draft > .15 ? Math.min(1, .35 + J.draft) : 0;
    this.p('hl', c.modo === 'eliminacion' ? `Quedan ${c.autos.filter((a) => !a.elim).length}` : `Vuelta ${Math.min(Math.max(1, J.vuelta), c.vueltas)} de ${c.vueltas}`);
    this.p('hr', tiempo(c.modo === 'contrarreloj' ? J.tVuelta : Math.max(0, J.fin ?? c.t))); this.p('hb', J.tiempos.length ? `Mejor ${tiempo(Math.min(...J.tiempos))}` : c.record ? `Récord ${tiempo(c.record)}` : ''); if (e.he) this.p('he', Math.max(0, Math.ceil(c.sigElim - Math.max(0, c.t))));
    if (this.finLuces && (this.finLuces -= dt) <= 0) { e.hsem.hidden = true; this.finLuces = 0; }
    this.msgT -= dt; if (this.msgT <= 0 && e.hg.firstChild) e.hg.textContent = ''; if (this.quitar && (this.quitar -= dt) <= 0) { e.hy.hidden = true; this.quitar = 0; }
    this.contra = Math.cos(wrapAng(J.h - J.pr.h)) < -.3 && J.vf > 4 && J.fin == null ? this.contra + dt : 0; e.hc.hidden = this.contra < .7;
    this.prox -= dt; if (this.prox > 0) return; this.prox = .2;
    if (e.ht) { const L = c.track.L; e.ht.innerHTML = c.orden.map((a) => { const d = a.dist - J.dist, dif = a === J || a.elim ? '' : a.fin != null ? tiempo(a.fin) : Math.abs(d) > L ? `${d > 0 ? '−' : '+'}${Math.floor(Math.abs(d) / L)} v` : `${d > 0 ? '−' : '+'}${(Math.abs(d) / Math.max(18, (a.vf + J.vf) / 2)).toFixed(1)}`; return `<div style="--k:${a.info.color}" class="${a === J ? 'yo' : ''}${a.elim ? ' x' : ''}"><b>${a.puesto}</b><span>${esc(a.info.nombre)}</span><span>${dif}</span></div>`; }).join(''); }
    const g = e.hm.getContext('2d'); g.clearRect(0, 0, 380, 380); g.drawImage(this.fondo, 0, 0); for (const a of [...c.orden].reverse().sort((a) => (a === J ? 1 : -1))) { if (a.oculto) continue; g.beginPath(); g.arc(...this.pm(a.x, a.z), a === J ? 14 : 10, 0, 7); g.fillStyle = a === J ? '#ffd21f' : a.info.color; g.fill(); g.lineWidth = 3; g.strokeStyle = '#0b161d'; g.stroke(); }
  }
}
