// El Bosque de la Frontera Este, visto de lado.
//
// Cada bloque es una pantalla de ancho (24 baldosas de 16 px), de Oeste a Este.
// Las pantallas se ponen una al lado de la otra; todas tienen 24 filas, de arriba
// (fila 0) a abajo (fila 23). Para cambiar el terreno basta con cambiar letras.
//
// Letras del terreno:
//   .  aire
//   #  tierra: si tiene aire encima, lleva hierba (pasos de hierba)
//   R  roca: si tiene aire encima, roca desnuda con musgo (pasos de roca)
//   a  pendiente suave que sube hacia el Este, mitad baja   ┐ siempre en pareja y en la
//   b  pendiente suave que sube hacia el Este, mitad alta   ┘ misma fila: "ab" sube 1 fila
//   c  pendiente suave que baja hacia el Este, mitad alta   ┐ siempre en pareja y en la
//   d  pendiente suave que baja hacia el Este, mitad baja   ┘ misma fila: "cd" baja 1 fila
//   _  escalón bajo (media baldosa): el Pacbel lo sube solo, sin saltar
//   =  raíz gruesa: plataforma que se atraviesa desde abajo y se pisa desde arriba
//   ~  agua poco honda del lago (media baldosa): se camina por dentro
//   Debajo de una pendiente, un escalón o el agua tiene que haber suelo (# o R).
//
// Letras de cosas (van en la casilla de aire justo encima del suelo):
//   P  dónde empieza el Pacbel
//   T  dónde estará el Tigre (P4b; por ahora no hay nada)
//   m  arbusto nevado grande      n  arbusto nevado pequeño
//   f  flor del cielo             h  mata de hierba que se mece
//   p  piedra con musgo
//   j  roble joven            J  roble adulto
//   O  roble anciano          o  roble retorcido
//   H  roble hueco            C  roble caído
//   Q  roble con rostro       g  hongos brillantes
//   r  rana                    A  ave nocturna
//   S  ardilla
//   B  raíces que cierran la colina hasta hablar con el Tigre
//   U  comienzo de la colina     V  cima y final del recorrido
//
// Las raíces que cuelgan bajo los salientes salen solas.
// Los claros de luna, las luciérnagas y demás están en data/ambiente.js; las capas
// del fondo, en data/capas.js.

function crearPantallaColina(filaInicial, posicionesRampa, decorados, rocas, ponerEntrada = true) {
  const celdas = Array.from({ length: 24 }, () => Array(24).fill('.'));
  const filasSuelo = Array(24);
  const rampas = new Set(posicionesRampa);
  let filaSuelo = filaInicial;

  const rellenarColumna = (x, desde, superficie) => {
    filasSuelo[x] = superficie;
    for (let y = desde; y < 24; y++) celdas[y][x] = y === superficie ? '#' : 'R';
  };

  for (let x = 0; x < 24; x++) {
    if (rampas.has(x)) {
      const filaRampa = filaSuelo - 1;
      celdas[filaRampa][x] = 'a';
      celdas[filaRampa][x + 1] = 'b';
      rellenarColumna(x, filaSuelo, filaSuelo);
      rellenarColumna(x + 1, filaSuelo, filaSuelo);
      filasSuelo[x] = filaRampa + 1;
      filasSuelo[x + 1] = filaRampa + 1;
      filaSuelo = filaRampa;
      x++;
    } else {
      rellenarColumna(x, filaSuelo, filaSuelo);
    }
  }

  for (const [x, letra] of Object.entries(decorados)) {
    const columna = Number(x);
    const fila = filasSuelo[columna] - 1;
    if (celdas[fila]?.[columna] === '.') celdas[fila][columna] = letra;
  }
  for (const x of rocas) {
    const fila = filasSuelo[x] - 1;
    if (celdas[fila]?.[x] === '.') celdas[fila][x] = 'R';
  }

  if (ponerEntrada) {
    celdas[filasSuelo[0] - 1][0] = 'B';
    celdas[filasSuelo[2] - 1][2] = 'U';
  }
  return celdas.map((fila) => fila.join(''));
}

export const PANTALLAS = [
  // Pantalla 1 · prado del Oeste, con ruinas
  [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    'R.......................',
    'R.......................',
    'R.......................',
    'R.......................',
    'RR......................',
    'RR......................',
    'RR......................',
    'RR................======',
    'RR...S......n.f.==......',
    'RR.mP.f.h.ab##J##cd....g',
    '####################cdO.',
    '######################cd',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
  ],
  // Pantalla 2 · bajada al lago; arriba, las raíces
  [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    'p.h..h..........n.f.....',
    '#RRR##RRR#...R##RRR#====',
    'RRRRRRRRRR...RRRRRRR....',
    '........................',
    '................==......',
    '............==..........',
    'cdr.....................',
    '##cd.nh................f',
    '#######_~~~~~~~~~~~~~g_#',
    '########################',
    '########################',
    '########################',
  ],
  // Pantalla 3 · orilla del lago bajo el camino alto
  [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '..m.f...j.....p...n..h.Q',
    '##RRR##RRR##RRR##RRR##RR',
    'RRRRRRRRRRRR.......h....',
    '...................R....',
    '.................R.R..f.',
    '.............h.._#######',
    '........abRRRRRR########',
    '.h.p.nab##########H#####',
    '########################',
    '########################',
    '########################',
    '########################',
  ],
  // Pantalla 4 · los caminos se unen en un claro
  [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    'R........f.m..f.h.......',
    '....hab############cdn..',
    '...ab################cd.',
    '.ab#####################',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
  ],
  // Pantalla 5 · se separan otra vez: rocas altas
  [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '.......hf...p..m..h.....',
    '....RRR##RRR##RRR##RRR..',
    '....RRRRRRRRRRRRRRRRRR..',
    '..==....................',
    '...h.f.g..h.............',
    'RRRRRR###cd.............',
    '###########cd.f.........',
    '#############cd...Q.....',
    '################_~~~~~g~',
    '########################',
    '########################',
    '########################',
    '########################',
  ],
  // Pantalla 6 · segunda orilla del lago
  [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '....o...h.f...m..h.f.n.h',
    '.===..RR##RRR##RRR##RRR#',
    '......RRRRRRRRRRRRRRRRRR',
    '........................',
    '........................',
    '........................',
    '..............ab########',
    '.......m.h.fab##########',
    '~~~~~~_##########J######',
    '########################',
    '########################',
    '########################',
    '########################',
  ],
  // Pantalla 7 · subida hacia el Este
  [
    '........................',
    '........................',
    '........................',
    '.......f.fh.f...........',
    '.......RRRRRRR..........',
    '....p...........r.......',
    '....RR..................',
    '........................',
    '.......===..............',
    '....h...................',
    '...RRR..................',
    '........................',
    '#R......................',
    'RR......................',
    '........n...h.....f...h.',
    '....ab##################',
    '..ab####################',
    '###############A########',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
  ],
  // Pantalla 8 · el claro del Este (aquí estará el Tigre)
  [
    '........................',
    '........................',
    '........................',
    '........................',
    '.......................R',
    '.......................R',
    '.......................R',
    '.......................R',
    '......................RR',
    '......................RR',
    '......................RR',
    '......................RR',
    '.....................#RR',
    '.....................#RR',
    '..f.m...T...f..h..f..#RR',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
    '########################',
  ],
  // Pantalla 9 · la colina empieza detrás de las raíces
  crearPantallaColina(15, [4, 9, 14, 19], { 6: 'f', 12: 'p', 18: 'f', 22: 'h' }, [7, 17]),
  // Pantalla 10 · último ascenso, rocas y cima abierta al cielo
  (() => {
    const filas = crearPantallaColina(11, [4, 9, 14, 19], { 2: 'f', 8: 'h', 12: 'f', 18: 'p' }, [7, 17], false).map((fila) => [...fila]);
    const filaCima = filas[6].findIndex((letra, x) => x >= 18 && letra === '.');
    filas[6][filaCima >= 0 ? filaCima : 22] = 'V';
    return filas.map((fila) => fila.join(''));
  })(),
];
