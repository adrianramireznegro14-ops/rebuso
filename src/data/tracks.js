// Cada vértice: [x, z, radio de la curva, altura]. El trazado son rectas unidas por arcos.
// La meta queda sobre la primera recta (entre los vértices 0 y 1).
export const TRACKS = [
  {
    id: 'bahia', nombre: 'Bahía Salina', lema: 'Curvas abiertas junto al mar', dificultad: 1,
    ancho: 15, escape: 5, agarre: 1, ambiente: 'costa', vueltas: 3,
    puntos: [[-250, 0, 60, 3], [250, 0, 70, 3], [335, 180, 60, 7], [150, 260, 50, 10], [120, 420, 60, 8], [-120, 440, 60, 5], [-180, 260, 50, 4], [-360, 200, 70, 3]],
  },
  {
    id: 'puerto', nombre: 'Puerto Viejo', lema: 'Ángulos rectos entre contenedores', dificultad: 2,
    ancho: 14, escape: 3.5, agarre: 1, ambiente: 'puerto', vueltas: 3,
    puntos: [[-200, 0, 30, 2], [220, 0, 28, 2], [220, 160, 28, 2], [90, 160, 25, 2], [90, 300, 28, 4], [260, 300, 30, 5], [260, 440, 35, 4], [-60, 440, 35, 2], [-60, 280, 28, 2], [-200, 280, 30, 2]],
  },
  {
    id: 'salar', nombre: 'Salar Blanco', lema: 'Rectas largas a fondo', dificultad: 2,
    ancho: 17, escape: 7, agarre: 0.97, ambiente: 'desierto', vueltas: 2,
    puntos: [[-400, 0, 90, 2], [400, 0, 100, 2], [520, 220, 90, 5], [300, 380, 80, 9], [60, 260, 90, 6], [-140, 400, 90, 3], [-420, 380, 90, 2], [-540, 180, 80, 2]],
  },
  {
    id: 'sierra', nombre: 'Sierra Quebrada', lema: 'Horquillas y desniveles entre pinos', dificultad: 3,
    ancho: 13.5, escape: 4.5, agarre: 1, ambiente: 'sierra', vueltas: 3,
    puntos: [[-150, 0, 50, 2], [240, 0, 45, 6], [300, 150, 40, 15], [110, 170, 24, 24], [120, 255, 24, 28], [320, 270, 40, 34], [340, 420, 50, 37], [60, 440, 50, 30], [-20, 300, 40, 22], [-180, 330, 50, 14], [-280, 150, 60, 5]],
  },
  {
    id: 'centro', nombre: 'Centro Nocturno', lema: 'Muros cerca y frenadas al límite', dificultad: 4,
    ancho: 13.5, escape: 2.5, agarre: 1.02, ambiente: 'ciudad', vueltas: 3,
    puntos: [[-180, 0, 26, 2], [200, 0, 24, 2], [200, 120, 24, 2], [320, 120, 26, 2], [320, 330, 28, 2], [120, 330, 24, 2], [120, 220, 22, 2], [-20, 220, 22, 2], [-20, 360, 26, 2], [-180, 360, 28, 2]],
  },
  {
    id: 'cumbre', nombre: 'Cumbre Nevada', lema: 'Poco agarre, mucha paciencia', dificultad: 5,
    ancho: 15, escape: 5, agarre: 0.8, ambiente: 'nieve', vueltas: 2,
    puntos: [[-250, 0, 60, 12], [200, -20, 60, 8], [380, 100, 55, 3], [330, 280, 45, 9], [160, 260, 40, 17], [80, 400, 40, 27], [240, 540, 50, 34], [60, 640, 55, 40], [-160, 560, 50, 42], [-130, 400, 45, 37], [-300, 300, 50, 26], [-400, 130, 60, 17]],
  },
];
export const trackById = (id) => TRACKS.find((t) => t.id === id);
