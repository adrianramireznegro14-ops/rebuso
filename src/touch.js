// Controles táctiles: botones en pantalla, pantalla completa y modo horizontal.
const FL = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const HTML = `<div class="tz izq"><div class="tb" data-t="izq" aria-label="Izquierda">${FL('M15 4 7 12l8 8')}</div><div class="tb" data-t="der" aria-label="Derecha">${FL('m9 4 8 8-8 8')}</div></div>
  <div class="tz der"><div class="tb s" data-t="mano">Derrape</div><div class="tb s n" data-t="nitro">Nitro</div><div class="tb f" data-t="freno">Freno</div><div class="tb g" data-t="gas">Gas</div></div>
  <div class="tm"><div data-al="volver" role="button" aria-label="Volver a la pista">${FL('M4 5v5h5M4.6 10a8 8 0 1 1-.4 4')}</div><div data-al="camara" role="button" aria-label="Cambiar cámara">${FL('M3 7h11v10H3zM14 11l7-4v10l-7-4')}</div><div data-al="pausa" role="button" aria-label="Pausa">${FL('M8 5v14M16 5v14')}</div></div>`;

/** Botón más cercano al dedo, con un margen para no fallar por poco. */
export function botonEn(cajas, x, y, margen = 14) {
  let m = null, md = Infinity;
  for (const c of cajas) { if (x < c.x0 - margen || x > c.x1 + margen || y < c.y0 - margen || y > c.y1 + margen) continue; const d = Math.hypot(x - (c.x0 + c.x1) / 2, y - (c.y0 + c.y1) / 2); if (d < md) { md = d; m = c.id; } }
  return m;
}
/** Suma los botones pulsados a los mandos. Nitro y derrape también aceleran: son del mismo pulgar que el gas. */
export function aplicarToque(v, b) {
  if (b.has('gas') || ((b.has('nitro') || b.has('mano')) && !b.has('freno'))) v.gas = 1; if (b.has('freno')) v.freno = 1; if (b.has('nitro')) v.nitro = true; if (b.has('mano')) v.mano = true;
  const d = (b.has('der') ? 1 : 0) - (b.has('izq') ? 1 : 0); if (d) v.dir = d; return v;
}

export class Tactil {
  constructor(mandos) {
    this.m = mandos; this.dedos = new Map(); this.cajas = []; this.raiz = null; const h = document.documentElement;
    const activar = () => h.classList.add('tactil'); if (matchMedia('(pointer:coarse)').matches) activar(); else addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') activar(); });
    const g = document.createElement('div'); g.id = 'gira'; g.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="20" width="54" height="29" rx="5" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 11c6-5 14-5 20 0m0-7v7h-7" fill="none" stroke="#ffd21f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><h2>Gira el celular</h2><p>Rebufo se juega en horizontal. Si la pantalla no gira, quita el bloqueo de rotación.</p>${this.puedeGirar ? '<button class="btn">Jugar en horizontal</button>' : ''}`;
    g.querySelector('button')?.addEventListener('click', () => this.horizontal()); document.body.append(g);
    const mov = (e) => { const d = this.dedos.get(e.pointerId); if (d) { d.x = e.clientX; d.y = e.clientY; this.leer(); } }, fin = (e) => { if (this.dedos.delete(e.pointerId)) this.leer(); };
    addEventListener('pointermove', mov); addEventListener('pointerup', fin); addEventListener('pointercancel', fin); addEventListener('blur', () => this.soltar()); addEventListener('resize', () => this.medir());
    const vertical = matchMedia('(orientation:portrait)'), parar = () => { if (this.on && (vertical.matches || document.hidden)) { this.soltar(); this.m.al('foco'); } }; vertical.addEventListener('change', parar); document.addEventListener('visibilitychange', parar);
  }
  get on() { return document.documentElement.classList.contains('tactil'); }
  get puedeGirar() { return !!(document.fullscreenEnabled && screen.orientation?.lock); }
  /** Pantalla completa en horizontal. Solo Android lo permite; en iPhone basta con girarlo. */
  async horizontal() { if (!this.on) return; try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* el navegador no lo permite */ } }
  montar(ui) {
    this.soltar(); const d = (this.raiz = document.createElement('div')); d.className = 'tac'; d.innerHTML = HTML; ui.append(d); this.medir();
    d.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); d.addEventListener('contextmenu', (e) => e.preventDefault());
    d.addEventListener('pointerdown', (e) => { const a = e.target.closest('[data-al]'); if (a) return this.m.al(a.dataset.al); if (!e.target.closest('.tz')) return; this.medir(); this.dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.leer(); });
  }
  medir() { this.cajas = this.raiz ? [...this.raiz.querySelectorAll('.tb')].map((b) => { const r = b.getBoundingClientRect(); return { id: b.dataset.t, x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; }).filter((c) => c.x1 > c.x0) : []; }
  soltar() { this.dedos.clear(); this.leer(); }
  leer() { const s = this.m.toque; s.clear(); for (const d of this.dedos.values()) { const b = botonEn(this.cajas, d.x, d.y); if (b) s.add(b); } this.raiz?.querySelectorAll('.tb').forEach((b) => b.classList.toggle('on', s.has(b.dataset.t))); }
}
