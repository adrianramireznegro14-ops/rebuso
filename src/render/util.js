import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
/** Comparte vértices para que la luz pase de una cara a otra sin aristas. */
export const redondear = (g) => { g.deleteAttribute('normal'); const q = mergeVertices(g, 1e-3); q.computeVertexNormals(); return q; };
export const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Une piezas [geometría, color, {p,r,s,n}] en una sola geometría con color por vértice. Con n se conservan las normales (superficies curvas). */
export function unir(piezas) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  return mergeGeometries(piezas.map(([g, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], n: curvo } = {}]) => {
    g = g.index ? g.toNonIndexed() : g.clone(); m.compose(new THREE.Vector3(...p), q.setFromEuler(e.set(...r)), new THREE.Vector3(...s)); g.applyMatrix4(m);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k);
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (!curvo) g.computeVertexNormals(); return g;
  }));
}
export function lienzo(w, h, fn, { repetir = true, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function liberar(obj) {
  obj.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); });
}
export function ruido(semilla) {
  const h = (x, z) => { let n = Math.imul(x, 374761393) + Math.imul(z, 668265263) + semilla * 1274126177; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const v = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), f = suave(0, 1, x - xi), g = suave(0, 1, z - zi), a = h(xi, zi), b = h(xi + 1, zi), c = h(xi, zi + 1), d = h(xi + 1, zi + 1); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };
  return (x, z) => v(x, z) * 0.6 + v(x * 2.1 + 9, z * 2.1) * 0.28 + v(x * 4.3, z * 4.3 + 5) * 0.12;
}
export { THREE };
