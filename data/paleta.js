// Paleta de los dibujos hechos con matrices de letras (data/sprites/).
//
// Cada letra es un color. En las matrices, el punto "." es transparente.
// Son 24 colores, elegidos para armonizar con el paquete Ninja Adventure
// (el contorno, los verdes y los troncos son los mismos del paquete).
//
// Para cambiar un color en todos los dibujos a la vez, cambia su valor aquí.
// Para retocar un píxel, cambia la letra en la matriz del dibujo.

export const PALETA = {
  // Contorno y ojos
  k: '#141b1b',   // contorno oscuro (el mismo del paquete)

  // Piel del Pacbel (blanquísima)
  W: '#ffffff',   // brillo
  B: '#f2eaf1',   // piel
  b: '#c4bfd3',   // piel en sombra

  // Capucha harapienta gris
  h: '#a6a5b4',   // capucha clara
  g: '#7a798c',   // capucha media
  d: '#4f4e60',   // capucha oscura y sombra dentro de la capucha

  // Manto largo gris claro (su tono oscuro es la capucha clara, h)
  M: '#e3e2ea',   // manto claro
  m: '#bdbcca',   // manto medio

  // El Tigre rojo
  R: '#e46d3a',   // pelaje claro
  r: '#d14b34',   // pelaje
  q: '#8f3e56',   // pelaje en sombra
  C: '#fce2ca',   // crema (hocico, pecho, patas)
  c: '#d2b37d',   // crema en sombra

  // Fuego (con R, r y W)
  Y: '#ffe18d',   // fuego amarillo y ojos centelleantes
  O: '#ff9554',   // fuego naranja

  // Hojas de los árboles (del paquete)
  V: '#adbc3a',   // hoja clara
  v: '#74a334',   // hoja
  u: '#4a7f4b',   // hoja en sombra
  n: '#345a52',   // hoja en sombra profunda

  // Troncos
  T: '#bd7959',   // corteza clara
  t: '#965340',   // corteza
  x: '#543c52',   // corteza en sombra
  z: '#5f7160',   // musgo
};
