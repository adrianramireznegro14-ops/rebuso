// Convierte los vértices de una pista en muestras uniformes con tangente, curvatura, límites y trazada ideal.
const PASO = 2.5;
export const RAMPA = { largo: 13, ancho: 5.4, alto: 1.7, bisel: 1.2 };
export const wrapAng = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function trazar(puntos) {
  const n = puntos.length, pts = [], marcas = [];
  for (let i = 0; i < n; i++) {
    const p = puntos[i], a = puntos[(i + n - 1) % n], b = puntos[(i + 1) % n];
    let ux = a[0] - p[0], uz = a[1] - p[1], vx = b[0] - p[0], vz = b[1] - p[1];
    const lu = Math.hypot(ux, uz), lv = Math.hypot(vx, vz); ux /= lu; uz /= lu; vx /= lv; vz /= lv;
    const ang = Math.acos(clamp(ux * vx + uz * vz, -1, 1)), t = p[2] / Math.tan(ang / 2);
    const bx = ux + vx, bz = uz + vz, bl = Math.hypot(bx, bz), dc = p[2] / Math.sin(ang / 2);
    const cx = p[0] + (bx / bl) * dc, cz = p[1] + (bz / bl) * dc;
    const a0 = Math.atan2(p[1] + uz * t - cz, p[0] + ux * t - cx), a1 = Math.atan2(p[1] + vz * t - cz, p[0] + vx * t - cx);
    const da = wrapAng(a1 - a0), pasos = Math.max(6, Math.ceil(Math.abs(da) * p[2]));
    marcas.push({ idx: pts.length + (pasos >> 1), y: p[3] || 0, t, lu, lv, fin: pts.length + pasos });
    for (let k = 0; k <= pasos; k++) { const q = a0 + (da * k) / pasos; pts.push([cx + Math.cos(q) * p[2], cz + Math.sin(q) * p[2]]); }
  }
  return { pts, marcas };
}

export class Track {
  constructor(def) {
    this.def = def; this.half = def.ancho / 2;
    const { pts, marcas } = trazar(def.puntos);
    this.tangencias = marcas; // para validar que los arcos caben en sus rectas
    const m = pts.length, acum = [0];
    for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % m]; acum.push(acum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const total = acum[m], n = Math.round(total / PASO);
    // la meta va al 62 % de la primera recta: deja sitio detrás para la parrilla
    let finArco0 = 0; finArco0 = acum[marcas[0].fin];
    const iniArco1 = acum[marcas[0].fin + 1], meta = finArco0 + (iniArco1 - finArco0) * 0.62;
    const alturas = marcas.map((k) => ({ s: ((acum[k.idx] - meta) % total + total) % total, y: k.y })).sort((a, b) => a.s - b.s);
    let X = new Float64Array(n), Z = new Float64Array(n), Y = new Float64Array(n);
    let j = 0;
    for (let i = 0; i < n; i++) {
      const s = (meta + (i / n) * total) % total;
      if (s < acum[j]) j = 0; while (acum[j + 1] <= s) j++;
      const f = (s - acum[j]) / Math.max(1e-9, acum[j + 1] - acum[j]), a = pts[j % m], b = pts[(j + 1) % m];
      X[i] = a[0] + (b[0] - a[0]) * f; Z[i] = a[1] + (b[1] - a[1]) * f;
      const sr = (i / n) * total; let h = alturas.findIndex((q) => q.s > sr); if (h < 0) h = 0;
      const q1 = alturas[h], q0 = alturas[(h + alturas.length - 1) % alturas.length];
      let d = q1.s - q0.s; if (d <= 0) d += total; let e = sr - q0.s; if (e < 0) e += total;
      const c = 0.5 - 0.5 * Math.cos(Math.PI * clamp(e / d, 0, 1)); Y[i] = q0.y + (q1.y - q0.y) * c;
    }
    const suavizar = (A, veces) => { for (let v = 0; v < veces; v++) { const B = A.slice(); for (let i = 0; i < n; i++) A[i] = (B[(i + n - 1) % n] + 2 * B[i] + B[(i + 1) % n]) / 4; } };
    suavizar(X, 14); suavizar(Z, 14); suavizar(Y, 60);
    this.n = n; this.x = X; this.z = Z; this.y = Y;
    const arr = () => new Float64Array(n);
    this.tx = arr(); this.tz = arr(); this.nx = arr(); this.nz = arr(); this.k = arr(); this.slope = arr(); this.h = arr();
    let L = 0;
    for (let i = 0; i < n; i++) { const b = (i + 1) % n; L += Math.hypot(X[b] - X[i], Z[b] - Z[i]); }
    this.L = L; this.ds = L / n;
    for (let i = 0; i < n; i++) {
      const a = (i + n - 1) % n, b = (i + 1) % n; let tx = X[b] - X[a], tz = Z[b] - Z[a]; const l = Math.hypot(tx, tz); tx /= l; tz /= l;
      this.tx[i] = tx; this.tz[i] = tz; this.nx[i] = -tz; this.nz[i] = tx; // n apunta a la derecha
      this.h[i] = Math.atan2(tx, tz); this.slope[i] = (Y[b] - Y[a]) / l;
    }
    for (let i = 0; i < n; i++) this.k[i] = wrapAng(this.h[(i + 1) % n] - this.h[(i + n - 1) % n]) / (2 * this.ds); // + = izquierda
    this.lim = this.half + def.escape;
    this._ponerRampas(def); this._trazada();
  }

  /** Cada rampa: s donde empieza, lateral y muestras que ocupa. */
  _ponerRampas(def) {
    const o = { i: 0 }; this.rampas = (def.rampas || []).map(([v, f, lat]) => { const a = def.puntos[v], b = def.puntos[(v + 1) % def.puntos.length]; this.proyectar(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, o, true); return { s: (o.i + o.f) * this.ds, lat, ...RAMPA }; });
  }
  /** Altura de la rampa bajo un punto proyectado; deja en out {h, m}: altura y pendiente. Fuera de rampas es 0. */
  rampa(pr, out) {
    out.h = out.m = 0; for (const r of this.rampas) {
      const d = (((pr.i + pr.f) * this.ds - r.s) % this.L + this.L) % this.L; if (d > r.largo) continue; const l = Math.abs(pr.lat - r.lat) - r.ancho / 2; if (l > r.bisel) continue;
      const k = l > 0 ? 1 - l / r.bisel : 1, t = d / r.largo; out.h = r.alto * t ** 1.5 * k; out.m = (1.5 * r.alto * Math.sqrt(t) * k) / r.largo;
    } return out;
  }

  _trazada() {
    const { n, x, z, nx, nz } = this, max = this.half - 1.7, o = new Float64Array(n);
    for (const paso of [24, 12, 6, 3, 1]) for (let it = 0; it < 160; it++) for (let i = 0; i < n; i++) {
      const a = (i + n - paso) % n, b = (i + paso) % n;
      const mx = (x[a] + nx[a] * o[a] + x[b] + nx[b] * o[b]) / 2 - x[i], mz = (z[a] + nz[a] * o[a] + z[b] + nz[b] * o[b]) / 2 - z[i];
      o[i] = clamp(o[i] + 0.6 * (mx * nx[i] + mz * nz[i] - o[i]), -max, max);
    }
    const kk = new Float64Array(n), q = 3;
    for (let i = 0; i < n; i++) {
      const P = (j) => { j = (j + n) % n; return [x[j] + nx[j] * o[j], z[j] + nz[j] * o[j]]; };
      const a = P(i - q), b = P(i), c = P(i + q);
      const h1 = Math.atan2(b[0] - a[0], b[1] - a[1]), h2 = Math.atan2(c[0] - b[0], c[1] - b[1]);
      kk[i] = Math.abs(wrapAng(h2 - h1)) / (0.5 * Math.hypot(c[0] - a[0], c[1] - a[1]));
    }
    this.line = o; this.lineK = kk;
    // tramo en el aire: ahí no se puede frenar, así que el piloto automático que salta llega ya frenado
    this.vuelo = new Uint8Array(n); for (const r of this.rampas) { const i0 = Math.round(r.s / this.ds); for (let k = 0; k * this.ds < r.largo + 48; k++) this.vuelo[(i0 + k) % n] = 1; }
  }

  /** Velocidad posible en cada punto de la trazada para un auto dado. */
  perfil(st, env, salta = false) {
    const { n, lineK, ds } = this, v = new Float64Array(n), g = st.grip * env.grip * 0.95, b = st.brake * Math.sqrt(env.grip) * 0.82;
    for (let i = 0; i < n; i++) { const q = Math.max(lineK[i], 1e-5) - (g * (st.aero ?? 0.2) * 0.9) / 3600; v[i] = q > 1e-5 ? Math.min(st.vmax * 1.3, Math.sqrt(g / q)) : st.vmax * 1.3; }
    for (let p = 0; p < 2; p++) for (let i = n - 1; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[(i + 1) % n] ** 2 + (salta && this.vuelo[i] ? 0 : 2 * b * ds)));
    return v;
  }

  /** Proyecta (x,z) sobre la pista buscando cerca del índice previo. Guarda i, f, lat, y, slope en out. */
  proyectar(px, pz, out, global = false) {
    const { n, x, z } = this; let mejor = 1e18, bi = 0;
    const r = global ? n >> 1 : 10, c = global ? 0 : out.i;
    for (let k = -r; k <= r; k++) { const i = (((c + k) % n) + n) % n, d = (x[i] - px) ** 2 + (z[i] - pz) ** 2; if (d < mejor) { mejor = d; bi = i; } }
    let al = ((px - x[bi]) * this.tx[bi] + (pz - z[bi]) * this.tz[bi]) / this.ds;
    if (al < 0) { bi = (bi + n - 1) % n; al += 1; }
    const f = clamp(al, 0, 1), b = (bi + 1) % n;
    const cx = x[bi] + (x[b] - x[bi]) * f, cz = z[bi] + (z[b] - z[bi]) * f;
    let nX = this.nx[bi] + (this.nx[b] - this.nx[bi]) * f, nZ = this.nz[bi] + (this.nz[b] - this.nz[bi]) * f; const l = Math.hypot(nX, nZ); nX /= l; nZ /= l;
    out.i = bi; out.f = f; out.lat = (px - cx) * nX + (pz - cz) * nZ; out.nx = nX; out.nz = nZ;
    out.y = this.y[bi] + (this.y[b] - this.y[bi]) * f; out.slope = this.slope[bi]; out.h = Math.atan2(nZ, -nX);
    return out;
  }
  punto(s, lat = 0) {
    const n = this.n, q = ((((s / this.ds) % n) + n) % n), i = Math.floor(q) % n, f = q - Math.floor(q), b = (i + 1) % n;
    return { x: this.x[i] + (this.x[b] - this.x[i]) * f + this.nx[i] * lat, z: this.z[i] + (this.z[b] - this.z[i]) * f + this.nz[i] * lat, y: this.y[i] + (this.y[b] - this.y[i]) * f, h: this.h[i], i };
  }
}
