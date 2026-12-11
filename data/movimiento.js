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

  // Al echar a andar desde quieto: un cuadro de impulso (se inclina y adelanta un pie)
  duracionImpulso: 90,

  // Al detenerse, el manto, la capucha y la barba siguen moviéndose y se asientan
  // poco a poco: cuatro cuadros, cada uno algo más largo que el anterior
  duracionFrenar: [80, 100, 120, 150],

  // Respiración en reposo: duración de cada uno de los dos cuadros
  duracionRespiracion: 900,

  // Parpadeo: pausas entre parpadeos (se repiten en este orden) y lo que dura cada uno
  pausasParpadeo: [3200, 4700, 2600],
  duracionParpadeo: 130,

  // Variaciones en reposo: tras este tiempo quieto empieza a mirar a los lados o a
  // acomodarse la capucha, con una pausa entre variaciones elegida entre estos dos valores
  esperaVariaciones: 3500,
  pausaVariaciones: [3500, 6500],
  // Lo que dura cada mirada a un lado y cada cuadro de acomodar la capucha
  duracionMirada: 750,
  duracionAcomodar: 200,

  // Si el Tigre está a menos de esta distancia (de pies a pies), el Pacbel vuelve
  // la cabeza hacia él cuando está quieto
  distanciaMirarTigre: 70,

  // Motas de polvo al pisar: cuánto tardan en desvanecerse
  duracionPolvo: 320,
};

// Cómo se mueve el Tigre sentado
export const MOVIMIENTO_TIGRE = {
  // Cuadros por segundo del fuego de la melena (6 cuadros)
  fuegoPorSegundo: 9,
  // Respiración: duración de inspirar y de espirar (el pecho y la cabeza suben un píxel)
  duracionRespiracion: 1300,
  // Pausas entre movimientos de cola: se elige una al azar entre estos dos valores
  pausaCola: [2000, 4000],
  // Pausas entre movimientos de oreja, y lo que dura cada uno
  pausaOrejas: [2500, 6000],
  duracionOreja: 220,
  // Parpadeo: pausas y duración
  pausaParpadeo: [2600, 4800],
  duracionParpadeo: 140,
  // Si el Pacbel se acerca a menos de esta distancia, el Tigre lo mira
  distanciaMirar: 110,
  // Diferencia horizontal a partir de la cual gira la cabeza a un lado
  margenGiro: 14,
};
