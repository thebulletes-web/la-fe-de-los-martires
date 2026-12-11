// Mapa del bosque del prólogo (60 × 40 casillas de 16 × 16 píxeles).
//
// Cada carácter es una casilla. Para editar el bosque basta con cambiar letras,
// manteniendo todas las filas del mismo largo (60).
//
//   T  zona de bosque. No es un árbol exacto: el juego reparte árboles de varios
//      tipos y tamaños, algo desordenados y con las copas solapadas. Siempre salen
//      igual, porque se colocan con una semilla fija. Si la zona es grande
//      (más de 4 casillas juntas), toda ella bloquea el paso, para que el Pacbel no
//      quede atrapado entre troncos. Si es pequeña, solo bloquean los troncos y se
//      puede pasar por detrás de las copas.
//   ~  agua del lago (bloquea el paso; las orillas se ajustan solas)
//   .  hierba (de vez en cuando lleva una mata, también colocada con semilla fija)
//   ,  sendero de tierra (sus bordes se ajustan solos)
//   *  flores del cielo, plateadas (se pueden pisar)
//   b  arbusto pequeño          (bloquea)
//   B  arbusto grande           (bloquea)
//   o  piedra                   (bloquea)
//   l  tronco caído             (bloquea)
//   u  tocón                    (bloquea)
//   r  raíces que asoman        (se pueden pisar)
//   A  punto de inicio del Pacbel (sobre hierba)
//   G  el gran Tigre rojo, sentado (sobre hierba; ocupa unas 2 casillas de ancho)
//
// Todo lo que no es T, ~ ni , lleva hierba debajo.

export const MAPA_BOSQUE = {
  nombre: 'Bosque del prólogo',

  leyenda: {
    'T': 'bosque',
    '~': 'agua',
    '.': 'hierba',
    ',': 'sendero',
    '*': 'flor',
    'b': 'arbusto',
    'B': 'arbusto_grande',
    'o': 'piedra',
    'l': 'tronco_caido',
    'u': 'tocon',
    'r': 'raices',
    'A': 'inicio',
    'G': 'tigre',
  },

  // Semilla de la colocación de árboles y matas: cámbiala para otro bosque con la misma forma
  semilla: 1,

  filas: [
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "TTT......TTT....b*TTTb.....TTT....B.TTT......TTT....b.TTT.TT",
  "TT........b*............................*.o...............TT",
  "TT...*.o....l............bT.......*..................T....TT",
  "TT.......r.T..b........TTTTTTT.......*...*...*......TTT..TTT",
  "TT....u.TTTTTTT.......TTTTTTTTT....o..*...*...*....TTTTT.TTT",
  "TTT...TTTTTTTTTTT....TTTTTTTTTTTB..*.o~~~~~~~*.*.o.TTTTT.TTT",
  "TTT...TTTTTTTTTTT.....TTTTTTTTT.....*~~~~~~~~~..*..TTTTT..TT",
  "TTT.*TTTTTTTTTTTTT....rTTTTTTT...*..~~~~~~~~~~~..*.TTTTT..TT",
  "TT....TTTTTTTTTTTb......r.T*......*.~~~~~~~~~~~...TTTTTTT.TT",
  "TT....TTTTTTTTTTT....*....B........*~~~~~~~~~~~*..*TTTTT..TT",
  "TT.....rTTTTTTT*.l..T.........b..o..*~~~~~~~~~..*..TTTTT..TT",
  "TTb......*.T..................T......*~~~~~~~*.o...TTTTT.TTT",
  "TTT*.......B....................*.....*...*...*....TTTTT.TTT",
  "TTTb..b...............r...*........rT..*...*........TTT*.TTT",
  "TTT...T...........o.*.T............TTT..............TTTT.TTT",
  "TT.....l......*....TTTTTTT........TTTTT....*....o..TT......T",
  "TTb.....*.........TTTTTTTTT........TTT.............T...*...T",
  "TT*....u..T.....bTTTTTTTTTTT...*....T.......T..,,,,,,,,,.G.T",
  "TT.....TTTTTTT....TTTTTTTTT....................,...T.......T",
  "TTTb..TTTTTTTTT....TTTTTTT..,,,,,,,,,,,,,,,,,,,,...TT..*...T",
  "TTT...TTTTTTTTT....b..T..,,,,.............*.........TTTTTTTT",
  "TTT...TTTTTTTTT..........,.....T....*........TTTTTTT.....TTT",
  "TT...TTTTTTTTTTT.....,,,,,.TTTTTTTTT........TTTTTTTTT.....TT",
  "TT..o.TTTTTTTTTb.....,..*TTTTTTTTTTTTTB....TTTTTTTTTTTb...TT",
  "TT....TTTTTTTTT...*..,...TTTTTTTTTTTTT.....TTTTTTTTTTT....TT",
  "TT....TTTTTTTTT......,.bTTTTTTTTTTTTTTTB.*TTTTTTTTTTTTT..rTT",
  "TTTb..*TTTTTTT...,,,,,...TTTTTTTTTTTTT.....TTTTTTTTTTTb...TT",
  "TTT....r..T....T.,.......TTTTTTTTTTTTTb.o.TTTTTTTTTTTT..rTTT",
  "TTT........,,,,,,,.....*.u.TTTTTTTTTr.....b.TTTTTTTTTb...TTT",
  "TT....,,,,,,.....*T........b...T.............TTTTTTT.....TTT",
  "TT....,....*.TTTTTTTTTTTb........o......*......BT..b.l....TT",
  "TT...*,.....TTTTTTTTTTTTT.....o...*...b.T.r...............TT",
  "TT.o..A......TTTTTTTTTTT....*........TTTTTTTu............*TT",
  "TTT...............T...*.....Tu......TTTTTTTTT......*l.....TT",
  "TTTr......r.....*...............b....TTTTTTT.*............TT",
  "TTT....TTTT..r.B.rTTTT..b.b..TTTT......*TTTT..r.b..TTTT..TTT",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
  ],
};
