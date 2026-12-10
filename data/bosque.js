// Mapa del bosque del prólogo (60 × 40 baldosas de 16 × 16 píxeles).
//
// Cada carácter es una baldosa. Para editar el bosque basta con cambiar letras,
// manteniendo todas las filas del mismo largo:
//
//   T  árbol   (bloquea el paso)
//   ~  agua    (bloquea el paso)
//   .  suelo de bosque
//   *  flores plateadas (decorativas, se pueden pisar)
//   A  punto de inicio del Pacbel (sobre suelo)
//   G  el gran Tigre rojo, sentado (sobre suelo; ocupa unas 2 baldosas de ancho)

export const MAPA_BOSQUE = {
  nombre: 'Bosque del prólogo',

  leyenda: {
    'T': 'arbol',
    '~': 'agua',
    '.': 'suelo',
    '*': 'flor',
    'A': 'inicio',
    'G': 'tigre',
  },

  filas: [
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "TTT......TTT.....*TTT......TTT......TTT......TTT......TTT.TT",
  "TT.........*............................*.................TT",
  "TT...*....................T.......*..................T....TT",
  "TT.........T...........TTTTTTT.......*...*...*......TTT..TTT",
  "TT......TTTTTTT.......TTTTTTTTT.......*...*...*....TTTTT.TTT",
  "TTT...TTTTTTTTTTT....TTTTTTTTTTT...*..~~~~~~~*.*...TTTTT.TTT",
  "TTT...TTTTTTTTTTT.....TTTTTTTTT.....*~~~~~~~~~..*..TTTTT..TT",
  "TTT.*TTTTTTTTTTTTT.....TTTTTTT...*..~~~~~~~~~~~..*.TTTTT..TT",
  "TT....TTTTTTTTTTT.........T*......*~~~~~~~~~~~~~..TTTTTTT.TT",
  "TT....TTTTTTTTTTT....*.............*~~~~~~~~~~~*..*TTTTT..TT",
  "TT......TTTTTTT*....T...............*~~~~~~~~~..*..TTTTT..TT",
  "TT.......*.T..................T......*~~~~~~~*.....TTTTT.TTT",
  "TTT*............................*.....*...*...*....TTTTT.TTT",
  "TTT.......................*.........T..*...*........TTT*.TTT",
  "TTT...T.............*.T............TTT..............TTTT.TTT",
  "TT............*....TTTTTTT........TTTTT....*.......TT......T",
  "TT......*.........TTTTTTTTT........TTT.............T...*...T",
  "TT*.......T......TTTTTTTTTTT...*....T.......T............G.T",
  "TT.....TTTTTTT....TTTTTTTTT........................T.......T",
  "TTT...TTTTTTTTT....TTTTTTT.........................TT..*...T",
  "TTT...TTTTTTTTT.......T...................*.........TTTTTTTT",
  "TTT...TTTTTTTTT................T....*........TTTTTTT.....TTT",
  "TT...TTTTTTTTTTT...........TTTTTTTTT........TTTTTTTTT.....TT",
  "TT....TTTTTTTTT.........*TTTTTTTTTTTTT.....TTTTTTTTTTT....TT",
  "TT....TTTTTTTTT...*......TTTTTTTTTTTTT.....TTTTTTTTTTT....TT",
  "TT....TTTTTTTTT.........TTTTTTTTTTTTTTT..*TTTTTTTTTTTTT...TT",
  "TTT...*TTTTTTT...........TTTTTTTTTTTTT.....TTTTTTTTTTT....TT",
  "TTT.......T....T.........TTTTTTTTTTTTT....TTTTTTTTTTTT...TTT",
  "TTT....................*...TTTTTTTTT........TTTTTTTTT....TTT",
  "TT...............*T............T.............TTTTTTT.....TTT",
  "TT.........*.TTTTTTTTTTT................*.......T.........TT",
  "TT...*......TTTTTTTTTTTTT.........*.....T.................TT",
  "TT....A......TTTTTTTTTTT....*........TTTTTTT.............*TT",
  "TTT...............T...*.....T.......TTTTTTTTT......*......TT",
  "TTT.............*....................TTTTTTT.*............TT",
  "TTT....TTTT.......TTTT.......TTTT......*TTTT.......TTTT..TTT",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  ],
};
