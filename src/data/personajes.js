// Personajes del podio. Solo apariencia y festejo: nada de aquí cambia el rendimiento del auto.
export const PERSONAJES = [
  { id: 'vale', nombre: 'Vale', precio: 0, desc: 'Creció entre llantas y grasa de taller.', tipo: 'humano', piel: '#c98a5e', pelo: '#2a1a14', corte: 'cola', traje: '#c8321f', ancho: .94, alto: .98 },
  { id: 'teo', nombre: 'Teo', precio: 0, desc: 'Nunca llega tarde, salvo a desayunar.', tipo: 'humano', piel: '#e6b08a', pelo: '#6b3d1e', corte: 'corto', traje: '#2f6fd0', ancho: 1, alto: 1 },
  { id: 'kira', nombre: 'Kira', precio: 3000, desc: 'Pelo eléctrico y manos de cirujana.', tipo: 'humano', piel: '#f0c7a4', pelo: '#ff4fa3', corte: 'puntas', traje: '#24262b', ancho: .92, alto: 1.02 },
  { id: 'ramiro', nombre: 'Don Ramiro', precio: 5000, desc: 'Cuarenta años corriendo y contándolo.', tipo: 'humano', piel: '#b97a50', pelo: '#d9dde2', corte: 'calvo', bigote: true, traje: '#17343f', ancho: 1.2, alto: .96 },
  { id: 'zuri', nombre: 'Zuri', precio: 6500, desc: 'Campeona de barrio, reina de la noche.', tipo: 'humano', piel: '#6b4028', pelo: '#17100d', corte: 'afro', traje: '#e8b21a', ancho: .96, alto: 1.03 },
  { id: 'michi', nombre: 'Michi', precio: 15000, desc: 'Siete vidas y ninguna multa.', tipo: 'gato', piel: '#f2a24b', pelo: '#fff1dc', corte: 'nada', traje: '#5b2bd9', ancho: .95, alto: .92 },
  { id: 'robot', nombre: 'Tuerca 7', precio: 20000, desc: 'Aprendió a festejar con un manual.', tipo: 'robot', piel: '#b9c2ca', pelo: '#39b8ff', corte: 'nada', traje: '#5b6269', ancho: 1.05, alto: 1 },
  { id: 'calaca', nombre: 'La Calaca', precio: 26000, desc: 'Corre como si no hubiera mañana.', tipo: 'calaca', piel: '#f3eee0', pelo: '#e0301e', corte: 'nada', traje: '#14171a', ancho: .9, alto: 1.04 },
  { id: 'rex', nombre: 'Comandante Rex', precio: 40000, desc: 'Brazos cortos, pie pesado.', tipo: 'rex', piel: '#4fae5a', pelo: '#ffd21f', corte: 'nada', traje: '#7a2e5d', ancho: 1.18, alto: 1.06 },
];
export const personajeById = (id) => PERSONAJES.find((c) => c.id === id);
// La opción 0 viene con el personaje; las demás se compran una vez por personaje.
export const PRENDAS = [
  { id: 'carisma', nombre: 'Carisma', nota: 'Sube su alegría en el podio', op: [['Tranquilo', 0], ['Alegre', 1500], ['Eufórico', 4000], ['Leyenda', 9000]] },
  { id: 'baile', nombre: 'Festejo', op: [['Saludo', 0], ['Saltos', 1200], ['Giro', 1800], ['Robot', 2200], ['Ola', 2200], ['Puños arriba', 2800]] },
  { id: 'traje', nombre: 'Traje', op: [['El suyo', 0], ['Rojo', 800, '#c8321f'], ['Azul', 800, '#2f6fd0'], ['Verde', 800, '#1f8a5b'], ['Blanco', 800, '#e9edf0'], ['Negro', 800, '#1b1e22'], ['Plateado', 3000, '#aeb8c0'], ['Dorado', 6000, '#e0a51f']] },
  { id: 'cabeza', nombre: 'Cabeza', op: [['Nada', 0], ['Gorra', 700], ['Audífonos', 1100], ['Casco', 1600], ['Sombrero', 1800], ['Corona', 7000]] },
  { id: 'cara', nombre: 'Lentes', op: [['Sin lentes', 0], ['De sol', 600], ['De piloto', 900], ['Estrella', 1500]] },
  { id: 'espalda', nombre: 'Espalda', op: [['Nada', 0], ['Capa', 2000], ['Propulsor', 4500], ['Alas', 8000]] },
  { id: 'efecto', nombre: 'Lluvia del ganador', op: [['Confeti', 0], ['Estrellas', 2500], ['Fuegos artificiales', 4000], ['Billetes', 6000]] },
];
export const limpiarViste = (v) => Object.fromEntries(PRENDAS.map((s) => [s.id, Number.isInteger(v?.[s.id]) && s.op[v[s.id]] ? v[s.id] : 0]));
/** Personaje de confianza, aunque venga de otro jugador o de una partida vieja. */
export const limpiarPers = (d) => ({ id: personajeById(d?.id) ? d.id : 'vale', viste: limpiarViste(d?.viste) });
/** De 0 a 1: el primero estalla, el segundo celebra y el tercero sonríe. El carisma suma. */
export const alegriaDe = (puesto, pers) => Math.min(1, [.82, .56, .34][puesto - 1] + .06 * (pers?.viste?.carisma || 0));
