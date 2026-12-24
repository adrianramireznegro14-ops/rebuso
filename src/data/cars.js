// vmax m/s · acc m/s² · grip m/s² lateral · brake m/s² · nitro segundos de tanque lleno
export const CARS = [
  { id: 'chispa', nombre: 'Chispa 1.3', clase: 'Urbano', precio: 0, vmax: 56, acc: 8.6, grip: 19.5, brake: 23, nitro: 2.6, tierra: 0.6, forma: 'hatch', color: '#e8b21a', desc: 'Pequeño y noble. Perdona casi todo.' },
  { id: 'grillo', nombre: 'Grillo Buggy', clase: 'Arenero', precio: 7000, vmax: 58, acc: 9.4, grip: 20, brake: 23, nitro: 2.7, tierra: 0.9, forma: 'buggy', color: '#e2571b', desc: 'Tubos, motor atrás y cero miedo a la tierra.' },
  { id: 'gavilan', nombre: 'Gavilán S', clase: 'Cupé', precio: 12000, vmax: 61, acc: 9.8, grip: 20.8, brake: 24, nitro: 2.8, tierra: 0.6, forma: 'cupe', color: '#2f6fd0', desc: 'Equilibrado. El primer paso serio.' },
  { id: 'mula', nombre: 'Mula 4x4', clase: 'Camioneta', precio: 18000, vmax: 63, acc: 11, grip: 20.6, brake: 24, nitro: 3.2, tierra: 0.92, forma: 'pickup', color: '#7a2e5d', desc: 'Diésel con turbo. Empuja desde abajo y no se atasca.' },
  { id: 'toro', nombre: 'Toro 427', clase: 'Potencia', precio: 24000, vmax: 69, acc: 12, grip: 19.8, brake: 23, nitro: 3.4, tierra: 0.55, forma: 'muscle', color: '#c8321f', desc: 'Vuela en recta y se resiste en curva.' },
  { id: 'duna', nombre: 'Duna RX', clase: 'Rally', precio: 32000, vmax: 64, acc: 12, grip: 23, brake: 26, nitro: 3, tierra: 0.88, forma: 'rally', color: '#1f8a5b', desc: 'Apenas pierde ritmo fuera del asfalto.' },
  { id: 'marquesa', nombre: 'Marquesa 62', clase: 'Clásico', precio: 40000, vmax: 70, acc: 12, grip: 22.6, brake: 25, nitro: 3.1, tierra: 0.58, forma: 'clasico', color: '#17343f', desc: 'Doce cilindros de otra época. Canta más de lo que frena.' },
  { id: 'centella', nombre: 'Centella E', clase: 'Eléctrico', precio: 50000, vmax: 69, acc: 14.6, grip: 23, brake: 28, nitro: 3.6, tierra: 0.6, forma: 'electrico', color: '#5aa7b8', desc: 'Una sola marcha y toda la fuerza desde cero.' },
  { id: 'albatros', nombre: 'Albatros GT', clase: 'Gran turismo', precio: 60000, vmax: 74, acc: 12.8, grip: 24, brake: 28, nitro: 3.4, tierra: 0.6, forma: 'gt', color: '#d9dde2', desc: 'Rápido y estable en curva larga.' },
  { id: 'katana', nombre: 'Katana RS', clase: 'Preparado', precio: 82000, vmax: 77, acc: 13.6, grip: 25, brake: 29, nitro: 4.4, tierra: 0.6, forma: 'tuner', color: '#24262b', desc: 'Seis en línea, turbo enorme y mucho nitro.' },
  { id: 'espectro', nombre: 'Espectro V10', clase: 'Superauto', precio: 110000, vmax: 80, acc: 14.4, grip: 25.8, brake: 31, nitro: 3.8, tierra: 0.55, forma: 'super', color: '#e2571b', desc: 'Motor central y frenos de carreras.' },
  { id: 'cometa', nombre: 'Cometa LM', clase: 'Prototipo', precio: 190000, vmax: 86, acc: 16, grip: 28.5, brake: 35, nitro: 4.2, tierra: 0.5, forma: 'proto', color: '#5aa7b8', desc: 'Nacido para ganar la Copa Leyenda.' },
  { id: 'relampago', nombre: 'Relámpago F', clase: 'Monoplaza', precio: 290000, vmax: 89, acc: 17.4, grip: 30, brake: 39, nitro: 4.2, tierra: 0.45, forma: 'formula', color: '#c8321f', desc: 'Ruedas al aire y alerones de verdad. Lo más rápido que hay.' },
  // Llegados en la 1.5. Van al final para no cambiar los rivales de los anteriores; `rival` dice contra quién corren en carrera rápida.
  { id: 'avispa', nombre: 'Avispa 6R', clase: 'Deportivo alemán', precio: 95000, vmax: 78, acc: 14.4, grip: 25.6, brake: 31, nitro: 3.5, tierra: 0.6, forma: 'trasero', color: '#e8b21a', rival: 'katana', desc: 'Seis cilindros colgados atrás y faros redondos. Frena como pocos.' },
  { id: 'scarlatta', nombre: 'Scarlatta GTB', clase: 'Berlineta italiana', precio: 125000, vmax: 81, acc: 14.8, grip: 26.2, brake: 31, nitro: 3.8, tierra: 0.52, forma: 'berlineta', color: '#c8321f', rival: 'espectro', desc: 'Curvas de escultor y un V8 que grita hasta el corte.' },
  { id: 'centauro', nombre: 'Centauro LT', clase: 'Superligero', precio: 138000, vmax: 81.5, acc: 15.2, grip: 26.8, brake: 32, nitro: 3.7, tierra: 0.5, forma: 'aleta', color: '#e2571b', rival: 'scarlatta', desc: 'Todo carbono. Cambia de dirección antes de que lo pienses.' },
  { id: 'bravio', nombre: 'Bravío SV', clase: 'Superdeportivo V12', precio: 155000, vmax: 84, acc: 15.4, grip: 26, brake: 32, nitro: 4.2, tierra: 0.52, forma: 'cuna', color: '#1f8a5b', rival: 'centauro', desc: 'Una cuña con doce cilindros. No sabe pasar inadvertido.' },
  { id: 'monarca', nombre: 'Monarca W16', clase: 'Hiperauto', precio: 240000, vmax: 88.5, acc: 16.8, grip: 26.6, brake: 33, nitro: 4.8, tierra: 0.52, forma: 'hiper', color: '#2f6fd0', rival: 'cometa', desc: 'Dieciséis cilindros y cuatro turbos. La recta se le queda corta.' },
  { id: 'flecha', nombre: 'Flecha R1', clase: 'Monoplaza', precio: 310000, vmax: 88, acc: 18.2, grip: 30.2, brake: 39.5, nitro: 4.2, tierra: 0.42, forma: 'monoA', color: '#c8321f', rival: 'relampago', desc: 'Morro fino, halo y mucha tracción al salir de las curvas.' },
  { id: 'tormenta', nombre: 'Tormenta R2', clase: 'Monoplaza', precio: 335000, vmax: 88.4, acc: 17.6, grip: 31.2, brake: 40, nitro: 4.1, tierra: 0.42, forma: 'monoB', color: '#17343f', rival: 'flecha', desc: 'Aleta de tiburón y alerones enormes: va pegado al piso.' },
  { id: 'aurora', nombre: 'Aurora R3', clase: 'Monoplaza', precio: 360000, vmax: 88.8, acc: 18, grip: 30.8, brake: 41, nitro: 4.5, tierra: 0.42, forma: 'monoC', color: '#5aa7b8', rival: 'tormenta', desc: 'Pontones estrechos y los mejores frenos de la parrilla.' },
];
/** Orden del concesionario: del más barato al más caro. */
export const POR_PRECIO = [...CARS].sort((a, b) => a.precio - b.precio);
export const carById = (id) => CARS.find((c) => c.id === id);

export const COLORES = ['#e8b21a', '#2f6fd0', '#c8321f', '#1f8a5b', '#d9dde2', '#e2571b', '#17343f', '#7a2e5d', '#5aa7b8', '#24262b', '#ff7a00', '#9bd61c', '#ff4fa3', '#5b2bd9', '#0fb5a6', '#8c1220'];

export const MEJORAS = [
  { id: 'motor', nombre: 'Motor', desc: 'Velocidad y aceleración', factor: 0.2 },
  { id: 'llantas', nombre: 'Neumáticos', desc: 'Agarre en curva', factor: 0.16 },
  { id: 'frenos', nombre: 'Frenos', desc: 'Frenar más tarde', factor: 0.1 },
  { id: 'nitro', nombre: 'Nitro', desc: 'Tanque más largo', factor: 0.1 },
  { id: 'turbo', nombre: 'Turbo', desc: 'Más empuje y silbido; se ve el radiador', factor: 0.16 },
  { id: 'caja', nombre: 'Caja de cambios', desc: 'Velocidad final y cambios más cortos', factor: 0.11 },
  { id: 'escape', nombre: 'Escape', desc: 'Algo de fuerza, petardeo y salidas nuevas', factor: 0.07 },
  { id: 'suspension', nombre: 'Suspensión', desc: 'Responde antes al volante; baja el auto', factor: 0.12 },
  { id: 'aero', nombre: 'Aerodinámica', desc: 'Agarre a alta velocidad; alerón y faldones', factor: 0.13 },
  { id: 'peso', nombre: 'Aligerado', desc: 'Arranca, frena y gira mejor; piezas de carbono', factor: 0.14 },
];
export const NIVEL_MAX = 4;
export const sinMejoras = () => Object.fromEntries(MEJORAS.map((m) => [m.id, 0]));
/** Niveles de confianza: enteros de 0 a 4, aunque la partida sea vieja o venga de otro jugador. */
export const limpiarUps = (u) => Object.fromEntries(MEJORAS.map((m) => [m.id, Math.min(NIVEL_MAX, Math.max(0, Math.floor(+u?.[m.id]) || 0))]));

// Solo apariencia. La opción 0 es la de fábrica; las demás se compran una vez por auto.
export const ESTILOS = [
  { id: 'rin', nombre: 'Rines', op: [['De fábrica', 0], ['Malla', 900], ['Turbina', 1600], ['Dorados', 2600], ['Estrella negra', 2200], ['Aspas cobre', 3200]] },
  { id: 'franja', nombre: 'Franjas', op: [['Sin franjas', 0], ['Dobles', 700], ['Central', 700], ['Laterales', 1100]] },
  { id: 'neon', nombre: 'Neón', op: [['Sin neón', 0], ['Azul', 1800, '#2a9dff'], ['Verde', 1800, '#39ff7a'], ['Magenta', 1800, '#ff3bd0'], ['Ámbar', 1800, '#ffb02a'], ['Rojo', 1800, '#ff3524'], ['Violeta', 1800, '#8a4bff']] },
  { id: 'lado', nombre: 'Pegatina de las puertas', op: [['Ninguna', 0], ['Llamas', 1500], ['Rayo', 1200], ['Damero', 1200], ['Garras', 1400], ['Olas', 1300], ['Estrellas', 1300], ['Salpicado', 1600]] },
  { id: 'capo', nombre: 'Pegatina del capó', op: [['Ninguna', 0], ['Calavera', 1800], ['Estrella', 900], ['Rayo', 900], ['Alas', 1700], ['Corona', 1500], ['Fuego', 1500], ['Diana', 900]] },
  { id: 'tinta', nombre: 'Color de las pegatinas', op: [['Automático', 0], ['Blanco', 300, '#f4f6f8'], ['Negro', 300, '#14171a'], ['Dorado', 600, '#f0b72a'], ['Rojo', 300, '#e0301e'], ['Celeste', 300, '#39b8ff'], ['Rosa', 300, '#ff4fa3'], ['Lima', 300, '#a6ec2e']] },
  { id: 'numero', nombre: 'Número', op: [['Círculo', 0], ['Cuadro negro', 400], ['Solo número', 400], ['Escudo', 700], ['Sin número', 200]] },
  { id: 'acabado', nombre: 'Acabado de la pintura', op: [['Brillante', 0], ['Mate', 2500], ['Metalizado', 2500], ['Perlado', 4500], ['Cromado', 9000]] },
  { id: 'vidrio', nombre: 'Vidrios', op: [['De fábrica', 0], ['Ahumados', 800], ['Azul espejo', 1400], ['Dorado espejo', 2200]] },
  { id: 'luces', nombre: 'Faros', op: [['De fábrica', 0], ['Xenón azul', 900, '#7fb4ff'], ['Amarillos', 900, '#ffd52e'], ['Rojos', 1200, '#ff3b2a'], ['Verdes', 1200, '#4dff88'], ['Violeta', 1200, '#b06bff']] },
  { id: 'humo', nombre: 'Humo de las llantas', op: [['Blanco', 0], ['Rojo', 1500, '#ff4a3a'], ['Azul', 1500, '#3a9bff'], ['Verde', 1500, '#4be36f'], ['Rosa', 1500, '#ff62c0'], ['Dorado', 1500, '#ffc933'], ['Arcoíris', 5000, 'iris']] },
  { id: 'adorno', nombre: 'Adorno', op: [['Ninguno', 0], ['Banderín', 1000], ['Aleta de tiburón', 1300], ['Cuernos', 2400], ['Corona', 6000]] },
];
/** Color o dato extra de la opción elegida (tercer valor de la tabla). */
export const extraDe = (e, id) => ESTILOS.find((s) => s.id === id).op[e?.[id] || 0]?.[2] || null;
export const limpiarEstilo = (e) => Object.fromEntries(ESTILOS.map((s) => [s.id, s.op[e?.[s.id]] && Number.isInteger(e[s.id]) ? e[s.id] : 0]));

/** Agarre extra que da el aire a 60 m/s, como fracción. */
export const AERO = 0.2;
export function statsDe(carId, ups = {}) {
  const c = carById(carId);
  const m = ups.motor || 0, l = ups.llantas || 0, f = ups.frenos || 0, n = ups.nitro || 0;
  const t = ups.turbo || 0, j = ups.caja || 0, e = ups.escape || 0, s = ups.suspension || 0, a = ups.aero || 0, p = ups.peso || 0;
  return {
    vmax: c.vmax * (1 + 0.022 * m + 0.009 * j + 0.003 * e), acc: c.acc * (1 + 0.05 * m + 0.035 * t + 0.012 * j + 0.01 * e + 0.015 * p), grip: c.grip * (1 + 0.032 * l + 0.008 * s + 0.007 * p),
    brake: c.brake * (1 + 0.07 * f + 0.02 * p), nitro: c.nitro * (1 + 0.14 * n), tierra: c.tierra, aero: AERO + 0.02 * a, giro: 1 + 0.06 * s,
  };
}
/** Índice de rendimiento: un solo número para comparar autos. */
export function indice(s) {
  return Math.round((s.vmax - 40) * 6.5 + s.acc * 14 + (s.grip - 10) * 14 + s.brake * 2 + s.nitro * 8 + ((s.aero ?? AERO) - AERO) * 260 + ((s.giro ?? 1) - 1) * 60);
}
export function costoMejora(carId, mejoraId, nivelActual = 0) {
  if (nivelActual >= NIVEL_MAX) return null;
  const base = Math.max(9000, carById(carId).precio || 0);
  const f = MEJORAS.find((m) => m.id === mejoraId).factor;
  return Math.round((base * f * (0.6 + nivelActual * 0.45)) / 50) * 50;
}
