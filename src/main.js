import { Vista } from './render/view.js';
import { Audio2 } from './audio.js';
import { Mandos } from './input.js';
import { Tactil } from './touch.js';
import { Hud } from './ui/hud.js';
import { podioDe } from './core/podio.js';
import { pintarPodio, puntoPodio } from './render/podio.js';
import { PA } from './ui/admin.js';
import { P as PANT, podio, previa, pausa, resultados } from './ui/menus.js';
import { PL, etiquetas, panelVoz } from './ui/linea.js';
import { EnLinea } from './online/enlinea.js';
import { ESPERA_SALIDA } from './online/sala.js';
import { Carrera, DT } from './core/race.js';
import { ubicar, aterrizar } from './core/physics.js';
import * as G from './core/game.js';

const $ = (s) => document.querySelector(s), ui = $('#ui');
const leer = () => { try { return localStorage.getItem(G.CLAVE); } catch { return null; } };
let p = G.cargar(leer()), fallo = false, enlinea = null; Object.assign(PANT, PL, PA);
const guardar = () => { p.sello = Date.now(); enlinea?.guardo(p); try { localStorage.setItem(G.CLAVE, JSON.stringify(p)); } catch { if (!fallo) { fallo = true; alert('No se pudo guardar el progreso en este navegador. Usa Ajustes, Guardar copia.'); } } };

let vista; try { vista = new Vista($('#c')); } catch { ui.innerHTML = '<div class="centro"><h2>No se puede mostrar el juego</h2><p>El navegador tiene desactivada la aceleración 3D (WebGL). Actívala en su configuración o prueba con Edge o Chrome.</p></div>'; throw new Error('sin WebGL'); }
const audio = new Audio2(), mandos = new Mandos(), tactil = new Tactil(mandos);
let est = 'menu', pant = 'inicio', u = {}, cfg = null, C = null, hud = null, acum = 0, finT = 0, ult = 0, intro = 0;
const INTRO = 3.6, sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

function aplicar() { const a = p.ajustes; audio.volumen(a.volumen); audio.musicaOn = a.musica; vista.sombras = a.sombras; vista.modo = a.camara || 0; const e = Math.min(devicePixelRatio, a.nitidez || 1.75); if (e !== vista.escala) { vista.escala = e; vista.ajustar(); } }
function foco() { const f = ui.querySelector('[data-foco]') || ui.querySelector('.menu button'); f?.focus({ preventScroll: true }); }
function pintarMenu(cambio) {
  const act = document.activeElement, a = cambio ? null : act?.dataset?.a, f = cambio ? null : act?.dataset?.f, y = ui.scrollTop; ui.className = ''; ui.innerHTML = PANT[pant](p, u); if (cambio) { ui.scrollTop = 0; foco(); } else { ui.scrollTop = y; if (f) { const i = ui.querySelector(`[data-f=${f}]`); if (i) { i.focus({ preventScroll: true }); const v = i.value; i.value = ''; i.value = v; } } (a && [...ui.querySelectorAll('[data-a]')].find((b) => b.dataset.a === a && !b.disabled))?.focus({ preventScroll: true }); }
  const v = pant === 'tienda' ? u.ver : p.actual; if (pant === 'personajes') vista.vestidor(G.persDe(p, u.pj)); else vista.taller(v, p.autos[v]?.color || G_color(v), p.num, p.autos[v]); $('#c').style.opacity = ['inicio', 'tienda', 'taller', 'personajes'].includes(pant) ? 1 : pant === 'admin' ? 0 : .16;
}
import { carById } from './data/cars.js'; const G_color = (id) => carById(id).color;
function ir(q) { est = 'menu'; pant = q; C = hud = null; u.seguro = null; mandos.activo = false; audio.enCarrera = false; audio.callar(); pintarMenu(true); }
function mostrarPrevia(c) { cfg = c; est = 'previa'; ui.className = ''; ui.innerHTML = previa(cfg, p); foco(); }
function empezar() {
  ui.innerHTML = '<div class="velo"><div class="centro"><h2 style="font-size:44px">Preparando la pista…</h2></div></div>'; est = 'carga'; $('#c').style.opacity = 1; const este = cfg;
  setTimeout(() => {
    if (est !== 'carga' || cfg !== este) return; C = new Carrera(cfg); C.espera = cfg.tipo === 'linea'; C.record = cfg.modo === 'contrarreloj' ? p.tiempos[cfg.pista.id] : null; vista.cargar(C, p.fantasmas[cfg.pista.id]); ui.className = 'hud'; document.activeElement?.blur();
    hud = new Hud(ui, C, audio, mandos.conMando ? 'Gatillo derecho para acelerar, A para el nitro, X para derrapar' : tactil.on ? 'Gira con la izquierda, acelera con la derecha' : '<kbd>↑</kbd> acelerar  <kbd>← →</kbd> girar  <kbd>Espacio</kbd> nitro  <kbd>X</kbd> derrapar'); tactil.montar(ui); est = 'carrera'; mandos.activo = true; audio.enCarrera = true; acum = 0; finT = 0; intro = C.espera || sinMovimiento.matches ? 0 : INTRO; if (intro) { hud.presentar(true); audio.sonar('presenta'); }
    if (cfg.tipo === 'linea') panelVoz(ui, enlinea); if (C.espera) { hud.mensaje('Esperando a los demás', '', 60); const s = enlinea.sala; if (!s || s.fase === 'sala') return ir('linea'); s.carrera = C; if (s.fase === 'carrera') arrancar(s.inicio); else s.listo(); }
  }, 60);
}
/** En línea: `en` es la hora exacta (reloj propio) en que empieza la cuenta para todos. */
const arrancar = (en) => { if (!C?.espera) return; C.inicio = en ?? Date.now(); hud.mensaje('', '', 0); if (C.inicio - Date.now() > 900) { hud.presentar(true); audio.sonar('presenta'); } };
/** Antes de la cuenta: la cámara recorre la parrilla. k va de 0 a 1; null = todavía falta gente. */
function presentacion(dt, v, k) { const J = C.jugador; J.throttle = v.gas; audio.carrera(J, C.autos, J.st.vmax, cfg.lluvia); vista.pintar(1, dt, { intro: k == null || sinMovimiento.matches ? k == null || null : k }); }
const saltar = (e) => { if (est === 'carrera' && intro > .2 && !e.repeat) intro = .01; }; addEventListener('keydown', saltar); addEventListener('pointerdown', saltar);
const QUIETO = { gas: 0, freno: 0, dir: 0, mano: false, nitro: false };
function pausar() { if (est !== 'carrera' || C.final) return; if (cfg.tipo === 'linea') { if (!ui.querySelector('.capa')) { mandos.activo = false; C.quieto = true; capa(pausa(cfg, u)); } return; } est = 'pausa'; mandos.activo = false; audio.callar(); u.seguro = null; capa(pausa(cfg, u)); }
function capa(html) { ui.querySelector('.capa')?.remove(); const d = document.createElement('div'); d.className = 'capa'; d.style.pointerEvents = 'auto'; d.innerHTML = html; ui.append(d); foco(); }
function seguir() { ui.querySelector('.capa')?.remove(); est = 'carrera'; C.quieto = false; mandos.activo = true; document.activeElement?.blur(); }
function terminar() {
  if (cfg.tipo !== 'linea') C.completar(); const r = C.resumen(); if (r.modo === 'contrarreloj') r.grabacion = C.mejorGrabacion; const o = G.cobrar(p, cfg, r); p.est.metros += Math.max(0, C.jugador.dist); guardar(); if (o.record) enlinea.record(r.pista, r.mejor); const l = podioDe(C), fin = o.copa?.fin && o.copa.puesto <= 3; if (l.length) mostrarPodio(l, () => mostrarRes(r, o)); else mostrarRes(r, o); if (cfg.tipo === 'linea') enlinea.sala?.volver(false); audio.sonar(l.length ? 'publico' : 'dinero'); if (fin || l.some((d) => d.jugador)) audio.sonar('trofeo');
}
let subidos = [], despues = null;
/** Ceremonia con los tres primeros. El botón se enfoca tarde: quien termina con el nitro apretado no la salta sin querer. */
function mostrarPodio(l, fn) {
  est = 'podio'; subidos = l; despues = fn; mandos.activo = false; audio.callar(); audio.enCarrera = false; hud = null; ui.className = ''; ui.innerHTML = podio(l, cfg); document.activeElement?.blur(); vista.podio(l); const este = l; setTimeout(() => { if (est === 'podio' && subidos === este) ui.querySelector('.podio .btn')?.focus({ preventScroll: true }); }, 1800);
}
function mostrarRes(r, o) { est = 'resultado'; mandos.activo = false; audio.callar(); audio.enCarrera = false; ui.className = ''; ui.innerHTML = resultados(cfg, r, o); u.fin = !o.copa || o.copa.fin; foco(); }
const seguro = (k, fn) => { if (u.seguro === k) { u.seguro = null; fn(); } else { u.seguro = k; est === 'pausa' ? capa(pausa(cfg, u)) : pintarMenu(); } };

const cantidad = (t) => Math.round(+String(t || '').replace(/[^\d]/g, '')) || 0;
const A = {
  verRes: () => { if (est === 'podio') { const f = despues; despues = null; f?.(); } },
  comprarPers: (id) => { if (G.comprarPersonaje(p, id)) { audio.sonar('dinero'); guardar(); pintarMenu(); } }, usarPers: (id) => { if (G.usarPersonaje(p, id)) { guardar(); pintarMenu(); } }, prenda: (id, t, i) => { const antes = p.creditos; if (G.ponerPrenda(p, id, t, +i)) { if (p.creditos < antes) audio.sonar('dinero'); guardar(); pintarMenu(); } },
  // administración: cada orden viaja a la base, que decide si se permite
  adBuscar: () => enlinea.adBuscar(u.f?.adq || ''), adPagina: (d) => enlinea.adBuscar(u.f?.adq || '', Math.max(0, (enlinea.ad.pagina || 0) + +d)), adVer: (id) => { u.seguro = null; enlinea.adVer(id); }, adCerrar: () => { enlinea.ad.jugador = null; enlinea.adResumen(); enlinea.adBuscar(u.f?.adq || ''); },
  ad: (tipo, ...d) => enlinea.adCambiar(tipo, Object.fromEntries(d.map((x) => { const [k, v] = x.split('='); return [k, k === 'dar' ? v === '1' : k === 'nivel' ? +v : v]; }))),
  adDinero: (que, n) => { n = n ? +n : cantidad(u.f?.adn); if (!n && que !== 'fijar') { enlinea.error = 'Escribe una cantidad.'; return pintarMenu(); } if (n > 1e9) { enlinea.error = 'El máximo por cambio es $ 1.000.000.000.'; return pintarMenu(); } if (u.f) u.f.adn = ''; enlinea.adCambiar('dinero', { modo: que === 'fijar' ? 'fijar' : 'sumar', n: que === 'quitar' ? -n : n }); },
  adNivel: (auto, id, n) => enlinea.adCambiar('mejoras', { auto, id, nivel: +n }), adEstilo: (auto, t, i, d) => enlinea.adCambiar('estilo', { auto, t, i: +i, dar: d === '1' }), adQuitarAuto: (id) => seguro('adq' + id, () => enlinea.adCambiar('auto', { id, dar: false })), adPers: (id, d) => enlinea.adCambiar('personaje', { id, dar: d === '1' }), adPrenda: (id, t, i, d) => enlinea.adCambiar('prenda', { id, t, i: +i, dar: d === '1' }), adTrofeo: (id, n) => enlinea.adCambiar('trofeo', { id, puesto: +n }), adMedalla: (pista, n) => enlinea.adCambiar('medalla', { pista, n: +n }),
  ir: (q) => { if (q === 'personajes') u.pj = p.personaje; if (q === 'admin') { if (!enlinea.admin) return; enlinea.adResumen(); enlinea.adBuscar(u.f?.adq || ''); } if (q === 'linea') { enlinea.error = ''; enlinea.verSalas(); } if (q === 'records') enlinea.verRecords(u.rec || 'bahia'); ir(q); }, u: (k, v) => { u[k] = v === '0' ? 0 : isNaN(v) ? v : +v; u.seguro = null; pintarMenu(); },
  copa: () => mostrarPrevia(G.carreraCopa(p)), copaIni: (id) => { const f = () => { if (G.iniciarCopa(p, id)) { guardar(); mostrarPrevia(G.carreraCopa(p)); } }; p.copa ? seguro('cambio', f) : f(); }, copaNo: () => seguro('copa', () => { p.copa = null; guardar(); pintarMenu(true); }),
  rapida: () => mostrarPrevia(G.carreraRapida(p, { pista: u.pista, modo: u.modo, lluvia: !!u.lluvia, vueltas: u.vueltas })), reloj: () => mostrarPrevia(G.carreraRapida(p, { pista: u.pista, modo: 'contrarreloj' })),
  correr: () => { tactil.horizontal(); empezar(); }, seguir, repetir: () => { cfg = { ...G.carreraRapida(p, { pista: cfg.pista.id, modo: cfg.modo, lluvia: cfg.lluvia, vueltas: cfg.vueltas }) }; empezar(); },
  abandonar: () => { if (cfg.tipo === 'linea') { enlinea.sala?.volver(true); return ir('sala'); } if (cfg.tipo !== 'copa') return ir(cfg.modo === 'contrarreloj' ? 'reloj' : 'rapida'); seguro('abandonar', () => { const o = G.abandonar(p, cfg); guardar(); mostrarRes({ abandono: true }, o); }); },
  continuar: () => { if (cfg.tipo === 'linea') return ir(enlinea.sala ? 'sala' : 'linea'); if (cfg.tipo === 'copa') return u.fin ? ir('copas') : mostrarPrevia(G.carreraCopa(p)); ir(cfg.modo === 'contrarreloj' ? 'reloj' : 'rapida'); },
  comprar: (id) => { if (G.comprar(p, id)) { G.revisarLogros(p); audio.sonar('dinero'); guardar(); pintarMenu(); } }, usar: (id) => { p.actual = id; guardar(); pintarMenu(); }, mejorar: (m) => { if (G.mejorar(p, p.actual, m)) { G.revisarLogros(p); audio.sonar('dinero'); guardar(); pintarMenu(); if (['motor', 'turbo', 'escape'].includes(m)) audio.probar(p.actual, p.autos[p.actual].ups); } },
  estilo: (t, i) => { const antes = p.creditos; if (G.ponerEstilo(p, p.actual, t, +i)) { if (p.creditos < antes) audio.sonar('dinero'); guardar(); pintarMenu(); } }, oir: (id) => audio.probar(id, p.autos[id]?.ups), color: (k) => { p.autos[p.actual].color = k; guardar(); pintarMenu(); },
  aj: (k, v) => { p.ajustes[k] = v === 'true' ? true : v === 'false' ? false : isNaN(v) ? v : +v; aplicar(); guardar(); pintarMenu(); },
  exportar: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(p)], { type: 'application/json' })); a.download = 'rebufo-partida.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); },
  importar: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = async () => { const t = await i.files[0].text(); let ok = false; try { const d = JSON.parse(t); ok = d.v === 1 && typeof d.creditos === 'number' && !!d.autos; } catch { /* archivo ajeno */ } if (!ok) return alert('Ese archivo no es una copia de Rebufo.'); p = G.cargar(t); if (p0()) { if (p.dueno !== p0()) p.cambio = 0; p.dueno = p0(); } aplicar(); guardar(); ir('ajustes'); }; i.click(); },
  mic: () => enlinea.voz?.alternar(), oirVoz: () => { const v = enlinea.voz; if (!v) return; p.ajustes.voces = !v.escuchar; guardar(); v.oir(!v.escuchar); }, callarA: (id) => enlinea.voz?.callar(id),
  modoCuenta: (m) => { enlinea.modo = m; enlinea.error = ''; pintarMenu(); }, entrar: () => enlinea.entrar(u.f), crearCuenta: () => enlinea.crear(u.f), cerrarSesion: () => enlinea.cerrarSesion(), partida: (q) => enlinea.elegir(q === 'nube'),
  crearSala: () => enlinea.abrir(), unirse: (c) => enlinea.abrir(c || u.f.codigo || '?'), salirSala: () => enlinea.salirSala(), empezarSala: () => enlinea.sala?.empezar(), cfgSala: (k, v) => enlinea.sala?.configurar({ [k]: k === 'pista' ? v : +v }), verRec: (k) => { u.rec = k; enlinea.verRecords(k); pintarMenu(); },
  borrar: () => seguro('borrar', () => { const hasta = p.cambio; p = G.nuevaPartida(); p.cambio = hasta || 0; { const d = p0(); u = { l: enlinea }; if (d) p.dueno = d; } aplicar(); guardar(); ir('inicio'); }),
};
ui.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; audio.iniciar(); if (est !== 'carrera') audio.sonar('clic'); else if (b.closest('.voz')) b.blur(); enlinea.voz?.despertar(); const [k, ...r] = b.dataset.a.split(':'); A[k]?.(...r); });
const p0 = () => enlinea?.yo?.id;
ui.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset?.f) (pant === 'admin' ? (e.target.dataset.f === 'adq' ? A.adBuscar : () => A.adDinero('dar')) : e.target.dataset.f === 'codigo' ? A.unirse : enlinea.modo === 'crear' ? A.crearCuenta : A.entrar)(); });
ui.addEventListener('input', (e) => { if (e.target.dataset.f) (u.f ||= {})[e.target.dataset.f] = e.target.value; const k = e.target.dataset.c, v = e.target.value; if (k === 'volumen') { audio.iniciar(); p.ajustes.volumen = +v; audio.volumen(+v); } });
ui.addEventListener('change', (e) => { const k = e.target.dataset.c, v = e.target.value; if (k === 'piloto') p.piloto = v.trim() || 'Piloto'; if (k === 'num') p.num = Math.min(99, Math.max(1, Math.round(+v) || 27)); guardar(); if (k === 'piloto' || k === 'num') e.target.value = p[k]; });
addEventListener('keydown', () => audio.iniciar(), { once: true });
ui.addEventListener('click', () => tactil.horizontal(), { once: true });

function mover(d) {
  const l = [...ui.querySelectorAll('.capa button, .capa input')], els = (l.length ? l : [...ui.querySelectorAll('button,input')]).filter((b) => !b.disabled && b.offsetParent), a = document.activeElement; if (!els.length) return; if (!els.includes(a)) return els[0].focus();
  const r = a.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; let m = null, md = 1e9;
  for (const b of els) { if (b === a) continue; const q = b.getBoundingClientRect(), dx = q.x + q.width / 2 - x, dy = q.y + q.height / 2 - y, [ej, tr] = { arriba: [-dy, dx], abajo: [dy, dx], izq: [-dx, dy], der: [dx, dy] }[d]; if (ej < 4) continue; const c = ej + Math.abs(tr) * 2.2; if (c < md) { md = c; m = b; } } m?.focus();
}
const atras = () => { if (est === 'podio') A.verRes(); else if (est === 'pausa') seguir(); else if (est === 'previa') ui.querySelector('[data-a^="ir:"]').click(); else if (est === 'menu' && pant === 'sala') enlinea.salirSala(); else if (est === 'menu' && pant !== 'inicio') ir(pant === 'records' ? 'linea' : 'inicio'); };
addEventListener('keydown', (e) => { if (['carrera', 'carga'].includes(est) || e.target.matches?.('input')) return; const d = { ArrowUp: 'arriba', ArrowDown: 'abajo', ArrowLeft: 'izq', ArrowRight: 'der' }[e.code]; if (d) { e.preventDefault(); mover(d); } });
mandos.al = (a) => {
  if (a === 'foco') return enlinea.voz?.pidiendo ? undefined : pausar(); if (a === 'mic') { if (enlinea.voz?.puede && !document.activeElement?.matches?.('input')) A.mic(); return; } if (est === 'carrera') { if (a === 'pausa') { if (C.quieto) seguir(); else pausar(); } if (a === 'camara') { vista.modo = p.ajustes.camara = (vista.modo + 1) % 3; vista.camInit = false; guardar(); } if (a === 'volver') recolocar(); return; }
  if (a === 'pausa' || a === 'atras') return atras(); if (a === 'aceptar') { audio.iniciar(); return document.activeElement?.click?.(); } if (['arriba', 'abajo', 'izq', 'der'].includes(a)) mover(a);
};
/** Aviso breve sobre cualquier menú: lo que mandó el administrador. */
function avisar(l) { document.querySelector('.tostada')?.remove(); const d = document.createElement('div'); d.className = 'tostada'; d.setAttribute('role', 'status'); const b = document.createElement('b'); b.textContent = 'El administrador cambió tu partida'; d.append(b); for (const t of l.slice(0, 5)) { const q = document.createElement('p'); q.textContent = t; d.append(q); } if (l.length > 5) { const q = document.createElement('p'); q.textContent = `Y ${l.length - 5} cambios más`; d.append(q); } document.body.append(d); audio.sonar('dinero'); if (est === 'menu') pintarMenu(); setTimeout(() => d.remove(), 8000); }
function recolocar() { const J = C.jugador; if (C.fase !== 'carrera' || J.fin != null) return; const s = J.pr.i, t = C.track; Object.assign(J, { x: t.x[s], z: t.z[s], h: t.h[s], vx: t.tx[s] * 6, vz: t.tz[s] * 6, yaw: 0 }); aterrizar(J); ubicar(J, t); vista.camInit = false; }

function eventos() {
  for (const e of C.eventos) { hud.evento(e); if (e.t === 'salida') vista.salida(); if (e.t === 'salto') audio.golpe(4 + e.tiempo * 5); if (e.t === 'golpe') { if (e.fuerza > 2) { audio.golpe(e.fuerza); vista.chispas(e.fuerza); } } else if (e.t === 'final') { if (cfg.modo !== 'contrarreloj' && e.puesto === 1) audio.sonar('trofeo'); else audio.sonar('vuelta'); } else audio.sonar({ conteo: 'conteo', salida: 'salida', salidaPerfecta: 'adelanto', patina: 'mal', adelanto: 'adelanto', vuelta: 'vuelta', eliminado: 'eliminado' }[e.t]); }
  C.eventos.length = 0;
}
/** Un cuadro del juego. Separado del reloj para poder probarlo paso a paso. */
function cuadro(dt) {
  const v = mandos.leer();
  if (est === 'menu' || est === 'previa') { if (vista.tipo === 'taller' && $('#c').style.opacity !== '0') vista.pintarTaller(dt); return; }
  if (est === 'podio') { pintarPodio(vista, dt, sinMovimiento.matches); ui.querySelectorAll('.pn').forEach((e, i) => { const q = puntoPodio(vista, i); if (!q) return; e.classList.toggle('ver', q.visto || sinMovimiento.matches); e.style.left = (q.x * 100).toFixed(2) + '%'; e.style.top = Math.min(q.y * innerHeight, innerHeight - (tactil.on ? 66 : 120)).toFixed(1) + 'px'; }); return; }
  if (est !== 'carrera') return;
  if (C.espera) { const falta = C.inicio == null ? null : (C.inicio - Date.now()) / 1000; if (falta == null || falta > 0) return presentacion(dt, v, falta == null ? null : Math.max(0, 1 - falta / (ESPERA_SALIDA / 1000))); C.espera = false; acum = -falta - dt; hud.presentar(false); }
  if (intro > 0) { intro -= dt; if (intro > 0) return presentacion(dt, v, 1 - intro / INTRO); hud.presentar(false); }
  const linea = cfg.tipo === 'linea', tope = linea ? 7200 : 6; if (!C.espera) acum += dt; let k = 0; while (acum >= DT && k++ < tope) { vista.previo(); C.step(C.quieto ? QUIETO : juego.piloto || v); acum -= DT; } if (k >= tope) acum = 0; if (linea) dt = Math.min(dt, .1); eventos();
  const J = C.jugador; audio.carrera(J, C.autos, J.st.vmax, cfg.lluvia); hud.act(dt); vista.pintar(acum / DT, dt, { mirarAtras: mandos.atras, orbita: C.final }); if (linea) { if (!C.espera) enlinea.sala?.emitir(J); etiquetas(ui, C, vista, enlinea.voz); if (C.final) { finT += dt; if (finT > 4 && hud.msgT < 1) hud.mensaje('Esperando a los demás', '', 5); if (finT > 3.6 && (finT > 60 || C.autos.every((a) => a.fin != null || a.elim))) terminar(); } return; }
  if (C.final && (finT += dt) > 3.6) terminar();
}
const juego = (window.rebufo = { cuadro, get C() { return C; }, get p() { return p; }, vista, piloto: null, get est() { return est; }, auto: true });
function bucle(t) { const dt = Math.min(est === 'carrera' && cfg.tipo === 'linea' ? 120 : .1, (t - ult) / 1000 || 0); ult = t; if (juego.auto) cuadro(dt); requestAnimationFrame(bucle); }
enlinea = u.l = new EnLinea({ partida: () => p, guardar, reemplazar: (d) => { p = G.cargar(JSON.stringify(d)); aplicar(); guardar(); }, pintar: (q) => { if (est === 'menu' && (q ? pant === q : pant !== 'ajustes')) pintarMenu(); }, libre: () => est === 'menu', avisar, ir, alVoz: () => { const v = enlinea.voz, corre = ['carrera', 'carga'].includes(est) && cfg?.tipo === 'linea'; audio.bajar(!!v?.hablan.size); if (corre && hud) { panelVoz(ui, enlinea); if (v?.error) { hud.mensaje('Micrófono', v.error, 4); v.error = ''; } } else if (est === 'menu' && pant === 'sala') ui.querySelectorAll('.mv[data-a]').forEach((b) => b.classList.toggle('habla', !!v?.hablan.has(b.dataset.a.slice(8)))); }, pantalla: () => (est === 'menu' ? pant : ''), cargar: (c) => { cfg = c; mandos.activo = false; empezar(); }, arrancar });
juego.enlinea = enlinea; aplicar(); ir('inicio'); requestAnimationFrame(bucle);
