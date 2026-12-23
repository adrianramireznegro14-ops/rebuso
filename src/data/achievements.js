// cond(p, r): p = partida guardada (ya actualizada), r = resumen de la carrera (puede faltar)
export const LOGROS = [
  { id: 'primera', nombre: 'Primera bandera', desc: 'Termina una carrera', premio: 500, cond: (p) => p.est.carreras >= 1 },
  { id: 'victoria', nombre: 'Lo más alto', desc: 'Gana una carrera', premio: 1000, cond: (p) => p.est.victorias >= 1 },
  { id: 'salida', nombre: 'Reflejos', desc: 'Haz una salida perfecta', premio: 800, cond: (p, r) => !!r?.salidaPerfecta },
  { id: 'limpia', nombre: 'Guante blanco', desc: 'Gana sin un solo golpe', premio: 2000, cond: (p, r) => r?.puesto === 1 && r.golpes === 0 && r.modo !== 'contrarreloj' },
  { id: 'sombra', nombre: 'La sombra', desc: 'Pasa 45 s en rebufo en una carrera', premio: 1500, cond: (p, r) => r?.rebufo >= 45 },
  { id: 'lateral', nombre: 'De costado', desc: 'Derrapa 15 s en una carrera', premio: 1500, cond: (p, r) => r?.derrape >= 15 },
  { id: 'remontada', nombre: 'Remontada', desc: 'Gana saliendo desde el último puesto', premio: 3000, cond: (p, r) => r?.puesto === 1 && r.salio === 8 },
  { id: 'superviviente', nombre: 'Queda uno', desc: 'Gana una eliminación', premio: 2500, cond: (p, r) => r?.modo === 'eliminacion' && r.puesto === 1 },
  { id: 'trescientos', nombre: 'Trescientos', desc: 'Supera los 300 km/h', premio: 3000, cond: (p, r) => r?.vmax * 3.6 >= 300 },
  { id: 'copa', nombre: 'Vitrina estrenada', desc: 'Gana una copa', premio: 3000, cond: (p) => Object.values(p.trofeos).includes(1) },
  { id: 'coleccion', nombre: 'Garaje lleno', desc: 'Reúne 5 autos', premio: 10000, cond: (p) => Object.keys(p.autos).length >= 5 },
  { id: 'taller', nombre: 'Al límite', desc: 'Lleva un auto al máximo', premio: 5000, cond: (p) => Object.values(p.autos).some((a) => ['motor', 'llantas', 'frenos', 'nitro'].every((k) => a.ups[k] >= 4)) },
  { id: 'reloj', nombre: 'Contra el reloj', desc: 'Oro en las 6 contrarreloj', premio: 15000, cond: (p) => Object.values(p.medallas).filter((m) => m === 1).length >= 6 },
  { id: 'leyenda', nombre: 'Leyenda', desc: 'Gana la Copa Leyenda', premio: 50000, cond: (p) => p.trofeos.leyenda === 1 },
];
