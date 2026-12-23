import { Vista } from './render/view.js';
import { Audio2 } from './audio.js';
import { Mandos } from './input.js';
import { Tactil } from './touch.js';
import { Hud } from './ui/hud.js';
import { P as PANT, previa, pausa, resultados } from './ui/menus.js';
import { Carrera, DT } from './core/race.js';
import { ubicar } from './core/physics.js';
import * as G from './core/game.js';

const $ = (s) => document.querySelector(s), ui = $('#ui');
const leer = () => { try { return localStorage.getItem(G.CLAVE); } catch { return null; } };
let p = G.cargar(leer()), fallo = false;
const guardar = () => { try { localStorage.setItem(G.CLAVE, JSON.stringify(p)); } catch { if (!fallo) { fallo = true; alert('No se pudo guardar el progreso en este navegador. Usa Ajustes, Guardar copia.'); } } };

let vista; try { vista = new Vista($('#c')); } catch { ui.innerHTML = '<div class="centro"><h2>No se puede mostrar el juego</h2><p>El navegador tiene desactivada la aceleración 3D (WebGL). Actívala en su configuración o prueba con Edge o Chrome.</p></div>'; throw new Error('sin WebGL'); }
const audio = new Audio2(), mandos = new Mandos(), tactil = new Tactil(mandos);
let est = 'menu', pant = 'inicio', u = {}, cfg = null, C = null, hud = null, acum = 0, finT = 0, ult = 0;

function aplicar() { const a = p.ajustes; audio.volumen(a.volumen); audio.musicaOn = a.musica; vista.sombras = a.sombras; vista.modo = a.camara || 0; const e = Math.min(devicePixelRatio, a.nitidez || 1.75); if (e !== vista.escala) { vista.escala = e; vista.ajustar(); } }
function foco() { const f = ui.querySelector('[data-foco]') || ui.querySelector('.menu button'); f?.focus({ preventScroll: true }); }
function pintarMenu(cambio) {
  const a = cambio ? null : document.activeElement?.dataset?.a, y = ui.scrollTop; ui.className = ''; ui.innerHTML = PANT[pant](p, u); if (cambio) { ui.scrollTop = 0; foco(); } else { ui.scrollTop = y; (a && [...ui.querySelectorAll('[data-a]')].find((b) => b.dataset.a === a && !b.disabled))?.focus({ preventScroll: true }); }
  const v = pant === 'tienda' ? u.ver : p.actual; vista.taller(v, p.autos[v]?.color || G_color(v), p.num); $('#c').style.opacity = ['inicio', 'tienda', 'taller'].includes(pant) ? 1 : .16;
}
import { carById } from './data/cars.js'; const G_color = (id) => carById(id).color;
function ir(q) { est = 'menu'; pant = q; C = hud = null; u.seguro = null; mandos.activo = false; audio.enCarrera = false; audio.callar(); pintarMenu(true); }
function mostrarPrevia(c) { cfg = c; est = 'previa'; ui.className = ''; ui.innerHTML = previa(cfg, p); foco(); }
function empezar() {
  ui.innerHTML = '<div class="velo"><div class="centro"><h2 style="font-size:44px">Preparando la pista…</h2></div></div>'; est = 'carga'; $('#c').style.opacity = 1; const este = cfg;
  setTimeout(() => {
    if (est !== 'carga' || cfg !== este) return; C = new Carrera(cfg); C.record = cfg.modo === 'contrarreloj' ? p.tiempos[cfg.pista.id] : null; vista.cargar(C, p.fantasmas[cfg.pista.id]); ui.className = 'hud'; document.activeElement?.blur();
    hud = new Hud(ui, C, audio, mandos.conMando ? 'Gatillo derecho para acelerar, A para el nitro, X para derrapar' : tactil.on ? 'Gira con la izquierda, acelera con la derecha' : '<kbd>↑</kbd> acelerar  <kbd>← →</kbd> girar  <kbd>Espacio</kbd> nitro  <kbd>X</kbd> derrapar'); tactil.montar(ui); est = 'carrera'; mandos.activo = true; audio.enCarrera = true; acum = 0; finT = 0;
  }, 60);
}
function pausar() { if (est !== 'carrera' || C.final) return; est = 'pausa'; mandos.activo = false; audio.callar(); u.seguro = null; capa(pausa(cfg, u)); }
function capa(html) { ui.querySelector('.capa')?.remove(); const d = document.createElement('div'); d.className = 'capa'; d.style.pointerEvents = 'auto'; d.innerHTML = html; ui.append(d); foco(); }
function seguir() { ui.querySelector('.capa')?.remove(); est = 'carrera'; mandos.activo = true; document.activeElement?.blur(); }
function terminar() {
  C.completar(); const r = C.resumen(); if (r.modo === 'contrarreloj') r.grabacion = C.mejorGrabacion; const o = G.cobrar(p, cfg, r); p.est.metros += Math.max(0, C.jugador.dist); guardar(); mostrarRes(r, o); audio.sonar(o.copa?.fin && o.copa.puesto <= 3 ? 'trofeo' : 'dinero');
}
function mostrarRes(r, o) { est = 'resultado'; mandos.activo = false; audio.callar(); audio.enCarrera = false; ui.className = ''; ui.innerHTML = resultados(cfg, r, o); u.fin = !o.copa || o.copa.fin; foco(); }
const seguro = (k, fn) => { if (u.seguro === k) { u.seguro = null; fn(); } else { u.seguro = k; est === 'pausa' ? capa(pausa(cfg, u)) : pintarMenu(); } };

const A = {
  ir: (q) => ir(q), u: (k, v) => { u[k] = v === '0' ? 0 : isNaN(v) ? v : +v; u.seguro = null; pintarMenu(); },
  copa: () => mostrarPrevia(G.carreraCopa(p)), copaIni: (id) => { const f = () => { if (G.iniciarCopa(p, id)) { guardar(); mostrarPrevia(G.carreraCopa(p)); } }; p.copa ? seguro('cambio', f) : f(); }, copaNo: () => seguro('copa', () => { p.copa = null; guardar(); pintarMenu(true); }),
  rapida: () => mostrarPrevia(G.carreraRapida(p, { pista: u.pista, modo: u.modo, lluvia: !!u.lluvia, vueltas: u.vueltas })), reloj: () => mostrarPrevia(G.carreraRapida(p, { pista: u.pista, modo: 'contrarreloj' })),
  correr: () => { tactil.horizontal(); empezar(); }, seguir, repetir: () => { cfg = { ...G.carreraRapida(p, { pista: cfg.pista.id, modo: cfg.modo, lluvia: cfg.lluvia, vueltas: cfg.vueltas }) }; empezar(); },
  abandonar: () => { if (cfg.tipo !== 'copa') return ir(cfg.modo === 'contrarreloj' ? 'reloj' : 'rapida'); seguro('abandonar', () => { const o = G.abandonar(p, cfg); guardar(); mostrarRes({ abandono: true }, o); }); },
  continuar: () => { if (cfg.tipo === 'copa') return u.fin ? ir('copas') : mostrarPrevia(G.carreraCopa(p)); ir(cfg.modo === 'contrarreloj' ? 'reloj' : 'rapida'); },
  comprar: (id) => { if (G.comprar(p, id)) { G.revisarLogros(p); audio.sonar('dinero'); guardar(); pintarMenu(); } }, usar: (id) => { p.actual = id; guardar(); pintarMenu(); }, mejorar: (m) => { if (G.mejorar(p, p.actual, m)) { G.revisarLogros(p); audio.sonar('dinero'); guardar(); pintarMenu(); } }, color: (k) => { p.autos[p.actual].color = k; guardar(); pintarMenu(); },
  aj: (k, v) => { p.ajustes[k] = v === 'true' ? true : v === 'false' ? false : isNaN(v) ? v : +v; aplicar(); guardar(); pintarMenu(); },
  exportar: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(p)], { type: 'application/json' })); a.download = 'rebufo-partida.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); },
  importar: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = async () => { const t = await i.files[0].text(); let ok = false; try { const d = JSON.parse(t); ok = d.v === 1 && typeof d.creditos === 'number' && !!d.autos; } catch { /* archivo ajeno */ } if (!ok) return alert('Ese archivo no es una copia de Rebufo.'); p = G.cargar(t); aplicar(); guardar(); ir('ajustes'); }; i.click(); },
  borrar: () => seguro('borrar', () => { p = G.nuevaPartida(); u = {}; aplicar(); guardar(); ir('inicio'); }),
};
ui.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; audio.iniciar(); audio.sonar('clic'); const [k, ...r] = b.dataset.a.split(':'); A[k]?.(...r); });
ui.addEventListener('input', (e) => { const k = e.target.dataset.c, v = e.target.value; if (k === 'volumen') { audio.iniciar(); p.ajustes.volumen = +v; audio.volumen(+v); } });
ui.addEventListener('change', (e) => { const k = e.target.dataset.c, v = e.target.value; if (k === 'piloto') p.piloto = v.trim() || 'Piloto'; if (k === 'num') p.num = Math.min(99, Math.max(1, Math.round(+v) || 27)); guardar(); if (k === 'piloto' || k === 'num') e.target.value = p[k]; });
addEventListener('keydown', () => audio.iniciar(), { once: true });
ui.addEventListener('click', () => tactil.horizontal(), { once: true });

function mover(d) {
  const l = [...ui.querySelectorAll('.capa button, .capa input')], els = (l.length ? l : [...ui.querySelectorAll('button,input')]).filter((b) => !b.disabled && b.offsetParent), a = document.activeElement; if (!els.length) return; if (!els.includes(a)) return els[0].focus();
  const r = a.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; let m = null, md = 1e9;
  for (const b of els) { if (b === a) continue; const q = b.getBoundingClientRect(), dx = q.x + q.width / 2 - x, dy = q.y + q.height / 2 - y, [ej, tr] = { arriba: [-dy, dx], abajo: [dy, dx], izq: [-dx, dy], der: [dx, dy] }[d]; if (ej < 4) continue; const c = ej + Math.abs(tr) * 2.2; if (c < md) { md = c; m = b; } } m?.focus();
}
const atras = () => { if (est === 'pausa') seguir(); else if (est === 'previa') ui.querySelector('[data-a^="ir:"]').click(); else if (est === 'menu' && pant !== 'inicio') ir('inicio'); };
addEventListener('keydown', (e) => { if (['carrera', 'carga'].includes(est) || e.target.matches?.('input')) return; const d = { ArrowUp: 'arriba', ArrowDown: 'abajo', ArrowLeft: 'izq', ArrowRight: 'der' }[e.code]; if (d) { e.preventDefault(); mover(d); } });
mandos.al = (a) => {
  if (a === 'foco') return pausar(); if (est === 'carrera') { if (a === 'pausa') pausar(); if (a === 'camara') { vista.modo = p.ajustes.camara = (vista.modo + 1) % 3; vista.camInit = false; guardar(); } if (a === 'volver') recolocar(); return; }
  if (a === 'pausa' || a === 'atras') return atras(); if (a === 'aceptar') { audio.iniciar(); return document.activeElement?.click?.(); } if (['arriba', 'abajo', 'izq', 'der'].includes(a)) mover(a);
};
function recolocar() { const J = C.jugador; if (C.fase !== 'carrera' || J.fin != null) return; const s = J.pr.i, t = C.track; Object.assign(J, { x: t.x[s], z: t.z[s], h: t.h[s], vx: t.tx[s] * 6, vz: t.tz[s] * 6, yaw: 0 }); ubicar(J, t); vista.camInit = false; }

function eventos() {
  for (const e of C.eventos) { hud.evento(e); if (e.t === 'golpe') { if (e.fuerza > 2) { audio.golpe(e.fuerza); vista.chispas(e.fuerza); } } else if (e.t === 'final') { if (cfg.modo !== 'contrarreloj' && e.puesto === 1) audio.sonar('trofeo'); else audio.sonar('vuelta'); } else audio.sonar({ conteo: 'conteo', salida: 'salida', salidaPerfecta: 'adelanto', patina: 'mal', adelanto: 'adelanto', vuelta: 'vuelta', eliminado: 'eliminado' }[e.t]); }
  C.eventos.length = 0;
}
/** Un cuadro del juego. Separado del reloj para poder probarlo paso a paso. */
function cuadro(dt) {
  const v = mandos.leer();
  if (est === 'menu' || est === 'previa') { if (vista.tipo === 'taller' && $('#c').style.opacity !== '0') vista.pintarTaller(dt); return; }
  if (est !== 'carrera') return;
  acum += dt; let k = 0; while (acum >= DT && k++ < 6) { vista.previo(); C.step(juego.piloto || v); acum -= DT; } if (k >= 6) acum = 0; eventos();
  const J = C.jugador; audio.carrera(J, C.autos, J.st.vmax, cfg.lluvia); hud.act(dt); vista.pintar(acum / DT, dt, { mirarAtras: mandos.atras, orbita: C.final });
  if (C.final && (finT += dt) > 3.6) terminar();
}
const juego = (window.rebufo = { cuadro, get C() { return C; }, get p() { return p; }, vista, piloto: null, get est() { return est; }, auto: true });
function bucle(t) { const dt = Math.min(.1, (t - ult) / 1000 || 0); ult = t; if (juego.auto) cuadro(dt); requestAnimationFrame(bucle); }
aplicar(); ir('inicio'); requestAnimationFrame(bucle);
