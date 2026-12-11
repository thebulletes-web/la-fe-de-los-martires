// Cómo se mueve el Pacbel. Cambia estos números para ajustar la sensación al caminar.
//
// Todas las distancias van en píxeles del juego (no de la pantalla) y los tiempos
// en milisegundos.

export const MOVIMIENTO = {
  // Velocidad al caminar, en píxeles por segundo (en diagonal es la misma)
  velocidad: 60,

  // Tiempo para llegar a la velocidad máxima desde quieto
  aceleracion: 100,

  // Tiempo para frenar del todo al soltar las teclas
  frenado: 90,

  // Distancia que avanza el pie apoyado en cada cuadro de la animación de caminar.
  // El cuadro cambia según la distancia recorrida, no según el reloj: así los pies
  // nunca resbalan sobre el suelo, ni al acelerar ni al frenar.
  // Debe coincidir con lo que avanza el pie en data/sprites/pacbel.js (3 px).
  pasoPorCuadro: 3,

  // Cuadros de la animación de caminar en que un pie toca el suelo (salen motas de polvo)
  cuadrosConPisada: [0, 3],

  // Cuánto dura el cuadro intermedio al girar (por ejemplo, de mirar abajo a mirar a un lado)
  duracionGiro: 70,

  // Al detenerse, el manto y el borde de la capucha siguen un instante: dos cuadros
  duracionFrenar: [90, 90],

  // Respiración en reposo: duración de cada uno de los dos cuadros
  duracionRespiracion: 900,

  // Parpadeo: pausas entre parpadeos (se repiten en este orden) y lo que dura cada uno
  pausasParpadeo: [3200, 4700, 2600],
  duracionParpadeo: 130,

  // Motas de polvo al pisar: cuánto tardan en desvanecerse
  duracionPolvo: 320,
};
