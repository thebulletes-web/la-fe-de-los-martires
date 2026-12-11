// La flor del cielo, píxel a píxel (16×16): tres florecitas plateadas.
//
// Cada letra es un color de data/paleta.js y el punto "." es transparente.
// Para retocar un píxel, cambia su letra (todas las filas deben medir 16).
// El juego la convierte en la textura "flor_del_cielo" al arrancar.

export const FLOR_DEL_CIELO = {
  // Punto que toca el suelo, dentro del dibujo
  base: { x: 7, y: 14 },
  matriz: [
    '................',
    '................',
    '....W...........',
    '...WMM..........',
    '..WMgMm.........',
    '...Mmm.....W....',
    '....m.....MgM...',
    '....u......m....',
    '....u...W..u....',
    '.....u.MgM.u....',
    '...v.uvum.u.....',
    '...uvu..u.uuv...',
    '......u.uu.v....',
    '.....nuuun......',
    '......nnn.......',
    '................',
  ],
};
