// Una carrera: { pista, modo, vueltas?, lluvia? }.  hab = habilidad de los rivales [peor, mejor]
export const COPAS = [
  { id: 'barrio', nombre: 'Copa Barrio', lema: 'Donde empiezan todos', color: '#e8b21a', rivales: ['chispa'], nivel: [0, 0], hab: [-0.6, 0.2],
    premios: [2600, 1900, 1400, 1000, 750, 550, 400, 300], final: [6000, 3500, 2000],
    carreras: [{ pista: 'bahia' }, { pista: 'puerto', vueltas: 2 }, { pista: 'salar' }] },
  { id: 'costera', nombre: 'Copa Costera', lema: 'Lluvia, puerto y primera eliminación', color: '#5aa7b8', rivales: ['gavilan', 'chispa'], nivel: [0, 2], hab: [-0.35, 0.45],
    premios: [4200, 3100, 2300, 1700, 1250, 900, 700, 500], final: [10000, 6000, 3500],
    carreras: [{ pista: 'bahia', lluvia: true }, { pista: 'puerto', modo: 'eliminacion' }, { pista: 'sierra' }] },
  { id: 'gt', nombre: 'Gran Turismo', lema: 'Potencia contra agarre', color: '#c8321f', rivales: ['toro', 'duna'], nivel: [0, 2], hab: [-0.1, 0.65], regalo: 'duna',
    premios: [7500, 5600, 4200, 3100, 2300, 1700, 1200, 900], final: [18000, 11000, 6500],
    carreras: [{ pista: 'salar' }, { pista: 'sierra', lluvia: true }, { pista: 'centro' }, { pista: 'cumbre' }] },
  { id: 'nocturna', nombre: 'Liga Nocturna', lema: 'La ciudad no frena', color: '#7a2e5d', rivales: ['albatros'], nivel: [0, 3], hab: [0.1, 0.8],
    premios: [13000, 9800, 7300, 5400, 4000, 3000, 2200, 1600], final: [32000, 20000, 12000],
    carreras: [{ pista: 'centro' }, { pista: 'puerto', lluvia: true }, { pista: 'centro', modo: 'eliminacion' }, { pista: 'cumbre' }] },
  { id: 'leyenda', nombre: 'Copa Leyenda', lema: 'Los mejores autos, las seis pistas', color: '#e2571b', rivales: ['espectro', 'cometa'], nivel: [0, 2], hab: [0.3, 1], regalo: 'cometa',
    premios: [22000, 16500, 12000, 9000, 6800, 5000, 3800, 2800], final: [60000, 38000, 22000],
    carreras: [{ pista: 'salar' }, { pista: 'cumbre' }, { pista: 'puerto' }, { pista: 'sierra', lluvia: true }, { pista: 'bahia', modo: 'eliminacion' }, { pista: 'centro' }] },
];
export const copaById = (id) => COPAS.find((c) => c.id === id);
export const PUNTOS = [12, 9, 7, 5, 4, 3, 2, 1];
export const RIVALES = [
  { nombre: 'Maite Ordóñez', num: 7, color: '#c8321f', pers: { id: 'vale', viste: { carisma: 2, baile: 5, cabeza: 1, traje: 4 } } }, { nombre: 'Bruno Sáez', num: 22, color: '#2f6fd0', pers: { id: 'teo', viste: { carisma: 1, cara: 1 } } },
  { nombre: 'Kenji Mora', num: 86, color: '#d9dde2', pers: { id: 'robot', viste: { baile: 3 } } }, { nombre: 'Lía Fontana', num: 11, color: '#1f8a5b', pers: { id: 'kira', viste: { carisma: 1, baile: 2, cara: 3 } } },
  { nombre: 'Tobías Rey', num: 54, color: '#e2571b', pers: { id: 'ramiro', viste: { cabeza: 4 } } }, { nombre: 'Noa Villar', num: 3, color: '#7a2e5d', pers: { id: 'zuri', viste: { carisma: 3, baile: 4, cabeza: 2 } } },
  { nombre: 'Iker Duarte', num: 91, color: '#5aa7b8', pers: { id: 'teo', viste: { traje: 6, cabeza: 3, baile: 1 } } },
];
// Tiempos por vuelta (s) para oro, plata y bronce en contrarreloj
export const MEDALLAS = {
  bahia: [49, 53.5, 61], puerto: [60.5, 66, 76], salar: [59, 64.5, 73], sierra: [61, 67, 75], centro: [58.5, 64, 73], cumbre: [73.5, 80, 90.5],
};
export const PREMIO_MEDALLA = [5000, 2500, 1200]; // oro, plata, bronce; se cobra una vez
