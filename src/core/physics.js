import { clamp, wrapAng } from './track.js';

/** El aire pega el auto al piso: a 60 m/s hay un 20 % más de agarre (más con aerodinámica). */
export const agarreDe = (st, v) => st.grip * (1 + (st.aero ?? 0.2) * Math.min(1.6, (v / 60) ** 2));
/** Giro máximo (rad/s) con el volante a fondo. Frenar o soltar el gas carga el eje delantero y cierra la curva. */
export const giroMax = (agarre, v, carga = 0) => Math.min(v / 7, (agarre * (1.17 + 0.16 * carga)) / Math.max(v, 5));

const CAE = 21, SUBE = 7, rp = { h: 0, m: 0 };
/** Rampas y saltos. `alt` es la altura sobre la pista. Vale igual para los autos de otras personas. Devuelve true si chocó con la espalda de una rampa. */
export function vertical(c, dt, track) {
  track.rampa(c.pr, rp);
  if (!c.aire) {
    if (rp.h - c.alt > 0.7) return true;
    if (c.alt > 0.35 && rp.h < c.alt - 0.35) { c.aire = true; c.tAire = 0; c.vy = clamp(c.vf * c.incl, 0, SUBE); } else { c.alt = rp.h; c.incl = rp.m * Math.cos(wrapAng(c.h - c.pr.h)); }
  }
  if (c.aire) {
    c.vy -= CAE * dt; c.alt += c.vy * dt; c.tAire += dt; c.incl = clamp(c.vy / Math.max(12, Math.abs(c.vf)), -0.16, 0.2) * 0.8;
    if (c.alt <= rp.h) { c.alt = rp.h; c.aire = false; c.caida = Math.max(0, -c.vy); c.salto = c.tAire; c.vy = 0; }
  }
  c.y = c.pr.y + c.alt; return false;
}
/** Deja el auto quieto sobre el piso (al recolocarlo). */
export const aterrizar = (c) => { c.alt = c.vy = c.incl = c.caida = c.salto = 0; c.aire = false; };

export function crearAuto(st) {
  return {
    st, x: 0, z: 0, y: 0, h: 0, vx: 0, vz: 0, yaw: 0, steer: 0, vf: 0, vl: 0, nitro: 0.35, draft: 0,
    nitroOn: false, drift: 0, fuera: false, golpe: 0, carga: 0, impulso: 0, patina: 0, freno: false, throttle: 0,
    alt: 0, vy: 0, aire: false, tAire: 0, incl: 0, caida: 0, salto: 0,
    pr: { i: 0, f: 0, lat: 0, nx: 0, nz: 0, y: 0, slope: 0, h: 0 }, dist: 0, slope: 0,
  };
}

/** in: {gas 0..1, freno 0..1, dir -1..1 (derecha +), mano, nitro} */
export function paso(c, inp, dt, track, env) {
  const st = c.st;
  let sx = Math.sin(c.h), cz = Math.cos(c.h);
  let vf = c.vx * sx + c.vz * cz, vl = -c.vx * cz + c.vz * sx; // vl + = derecha
  const abs = Math.abs(vf);
  c.fuera = !c.aire && Math.abs(c.pr.lat) > track.half + 0.4;
  if (c.aire) return volar(c, inp, dt, track, st);
  const suelo = env.grip * (c.fuera ? st.tierra : 1), mano = inp.mano && abs > 6;
  // reparto de peso: +1 al frenar, 0,55 al soltar el gas; tarda un instante en pasar de un eje a otro
  const cargaObj = vf < 4 ? 0 : inp.freno > 0 ? inp.freno : 0.55 * (1 - inp.gas); c.carga += (cargaObj - c.carga) * Math.min(1, 7 * dt);
  const agarre = agarreDe(st, abs) * suelo * (1 + 0.05 * c.carga);

  // motor, nitro y rebufo
  c.nitroOn = !!inp.nitro && c.nitro > 0.01 && inp.gas > 0.1 && vf > 3;
  if (c.nitroOn) c.nitro = Math.max(0, c.nitro - dt / st.nitro);
  const tope = st.vmax * (1 + 0.075 * c.draft + (c.nitroOn ? 0.13 : 0)) * (c.fuera ? 0.55 + 0.4 * st.tierra : 1);
  let a = 0;
  if (inp.gas > 0) {
    a = st.acc * inp.gas * (1 - Math.pow(Math.max(0, vf) / tope, 2)) * (0.75 + 0.25 * suelo);
    if (c.nitroOn) a += 6; if (c.impulso > 0) a += 7; if (c.patina > 0) a *= 0.35;
    a = Math.max(a, -9);
  }
  c.impulso = Math.max(0, c.impulso - dt); c.patina = Math.max(0, c.patina - dt);
  c.freno = false;
  if (inp.freno > 0) {
    if (vf > 0.6) { a -= st.brake * inp.freno * Math.sqrt(suelo); c.freno = true; } else a -= vf > -11 ? 7 * inp.freno : 0;
  }
  if (inp.gas < 0.05 && inp.freno < 0.05) a -= Math.sign(vf) * Math.min(abs / dt, 1.2 + 0.03 * abs);
  if (mano) a -= Math.sign(vf) * 4;
  if (c.fuera) a -= vf * (1 - st.tierra) * 0.35;
  a -= 9.8 * c.pr.slope * 0.55 * Math.sign(Math.cos(wrapAng(c.h - c.pr.h)));
  vf += a * dt;

  // dirección
  const obj = clamp(inp.dir, -1, 1), vel = Math.abs(obj) < Math.abs(c.steer) || obj * c.steer < 0 ? 13 : 9.5 * (st.giro ?? 1);
  c.steer += clamp(obj - c.steer, -vel * dt, vel * dt);
  let giro = giroMax(agarre, abs, c.carga); if (mano) giro *= 1.5;
  c.yaw += (-c.steer * giro * Math.sign(vf || 1) - c.yaw) * Math.min(1, 16 * (st.giro ?? 1) * dt);

  // agarre lateral
  const maxd = agarre * (mano ? 0.5 : 1) * dt, d = clamp(-vl * 0.5, -maxd, maxd);
  const vxf = vf * sx - vl * cz, vzf = vf * cz + vl * sx;
  c.h = wrapAng(c.h + c.yaw * dt); sx = Math.sin(c.h); cz = Math.cos(c.h);
  vf = vxf * sx + vzf * cz; vl = -vxf * cz + vzf * sx + d;
  c.vx = vf * sx - vl * cz; c.vz = vf * cz + vl * sx; c.vf = vf; c.vl = vl; c.throttle = inp.gas;

  // derrape: carga nitro
  const ang = abs > 12 ? Math.abs(Math.atan2(vl, abs)) : 0;
  c.drift = ang > 0.13 ? Math.min(1, ang / 0.45) : 0;
  let carga = 0.012 + 0.075 * c.draft; if (!c.fuera) carga += 0.17 * c.drift;
  if (!c.nitroOn) c.nitro = Math.min(1, c.nitro + carga * dt);

  mover(c, dt, track);
}

/** En el aire no hay agarre: el auto conserva su impulso y el volante apenas lo orienta. */
function volar(c, inp, dt, track, st) {
  c.steer += clamp(clamp(inp.dir, -1, 1) - c.steer, -9 * dt, 9 * dt); c.yaw += (-c.steer * 0.3 - c.yaw) * Math.min(1, 5 * dt); c.h = wrapAng(c.h + c.yaw * dt); c.throttle = inp.gas; c.freno = false; c.drift = 0; c.carga *= 1 - 3 * dt;
  const n = c.nitroOn = !!inp.nitro && c.nitro > 0.01 && inp.gas > 0.1; if (n) c.nitro = Math.max(0, c.nitro - dt / st.nitro);
  const sx = Math.sin(c.h), cz = Math.cos(c.h); let vf = c.vx * sx + c.vz * cz; const vl = -c.vx * cz + c.vz * sx; vf += (n && vf < st.vmax * 1.13 ? 6 : -1.5) * dt; c.vx = vf * sx - vl * cz; c.vz = vf * cz + vl * sx; c.vf = vf; c.vl = vl;
  mover(c, dt, track);
}

function mover(c, dt, track) {
  c.x += c.vx * dt; c.z += c.vz * dt;
  ubicar(c, track);
  if (vertical(c, dt, track)) { const v = Math.hypot(c.vx, c.vz); c.x -= c.vx * dt * 2; c.z -= c.vz * dt * 2; c.vx *= -0.35; c.vz *= -0.35; c.vf *= -0.35; if (v > 2) c.golpe = Math.max(c.golpe, v * 0.6); ubicar(c, track); }
  // muros
  const lim = track.lim - 1, sob = Math.abs(c.pr.lat) - lim;
  if (sob > 0) {
    const s = Math.sign(c.pr.lat), nx = c.pr.nx * s, nz = c.pr.nz * s;
    c.x -= nx * sob; c.z -= nz * sob;
    const vn = c.vx * nx + c.vz * nz;
    if (vn > 0) {
      c.vx -= nx * vn * 1.25; c.vz -= nz * vn * 1.25;
      const roce = 1 - Math.min(0.35, vn * 0.022) - 0.25 * dt; c.vx *= roce; c.vz *= roce;
      let dir = c.pr.h; if (Math.cos(c.h - dir) < 0) dir += Math.PI;
      c.h = wrapAng(c.h + wrapAng(dir - c.h) * Math.min(0.5, 0.06 + vn * 0.02));
      if (vn > 2) c.golpe = Math.max(c.golpe, vn);
    }
    ubicar(c, track);
  }
}

export function ubicar(c, track, global = false) {
  const antes = c.pr.i + c.pr.f; track.proyectar(c.x, c.z, c.pr, global);
  if (!global) { let d = c.pr.i + c.pr.f - antes; if (d > track.n / 2) d -= track.n; if (d < -track.n / 2) d += track.n; c.dist += d * track.ds; }
  c.y = c.pr.y + c.alt;
}

/** Choque entre autos: cada auto son dos círculos. Devuelve la fuerza del impacto (0 si no hay). */
export function chocar(a, b) {
  if (Math.abs(a.alt - b.alt) > 1.1) return 0; // uno pasa por encima del otro
  const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 30) return 0;
  let fuerza = 0; const R = 1.95, off = 1.2;
  for (const p of [off, -off]) for (const q of [off, -off]) {
    const ax = a.x + Math.sin(a.h) * p, az = a.z + Math.cos(a.h) * p, bx = b.x + Math.sin(b.h) * q, bz = b.z + Math.cos(b.h) * q;
    let nx = bx - ax, nz = bz - az; const d = Math.hypot(nx, nz); if (d >= R || d < 1e-6) continue;
    nx /= d; nz /= d; const pen = (R - d) / 2;
    a.x -= nx * pen; a.z -= nz * pen; b.x += nx * pen; b.z += nz * pen;
    const rel = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
    if (rel > 0) { const j = rel * 0.62; a.vx -= nx * j; a.vz -= nz * j; b.vx += nx * j; b.vz += nz * j; fuerza = Math.max(fuerza, rel); }
  }
  return fuerza;
}
