// La paleta del juego: todos los colores con que se dibuja el arte.
//
// Cada color tiene una sola letra (o signo), la misma que se usa en los dibujos de
// arte/pxl/*.px.js. Al ejecutar `node herramientas/arte.mjs`, esta lista se copia a
// arte/pxl/_paleta.px.js y se vuelven a generar todas las imágenes: para cambiar un
// color en todo el arte, cámbialo aquí y vuelve a ejecutar la herramienta.
//
// Las rampas (al final) ordenan cada material de oscuro a claro: pxl las usa para
// sombrear e iluminar y para el contorno selectivo.

export const PALETA = {
  // ---------- Contorno ----------
  k: '#101519',

  // ---------- El Pacbel ----------
  W: '#ffffff',   // brillo
  B: '#f2eaf1',   // piel blanquísima
  b: '#c4bfd3',   // piel en sombra
  o: '#1d2333',   // ojos
  h: '#a6a5b4',   // capucha clara (y sombra del manto)
  g: '#7a798c',   // capucha
  d: '#4f4e60',   // capucha oscura, hueco de la capucha
  M: '#e3e2ea',   // manto claro
  m: '#bdbcca',   // manto
  S: '#cdd6e6',   // barba plateada clara
  s: '#a9b0c0',   // barba
  G: '#5c6375',   // barba en sombra
  p: '#34333f',   // vendas de los pies

  // ---------- El Tigre ----------
  // Pelaje oscuro, rojo muy apagado, con rayas casi negras
  '@': '#1d1016', // rayas
  $: '#351d27',   // pelaje en sombra
  '%': '#40212a', // pelaje
  '&': '#5c2f35', // pelaje con luz de luna
  '+': '#7d4540', // hocico y pecho con luz
  C: '#fce2ca',   // colmillos
  c: '#d2b37d',   // colmillos en sombra
  // Fuego de la melena: el único color cálido de la escena (de oscuro a claro)
  q: '#8f3e56',
  r: '#d14b34',
  R: '#e46d3a',
  O: '#ff9554',
  Y: '#ffe18d',

  // ---------- Cielo de noche (de arriba a abajo) ----------
  1: '#070b17',
  2: '#0c1324',
  3: '#131c33',
  4: '#1d2843',
  5: '#2a3354',
  L: '#463f68',   // lila del horizonte
  l: '#6f6295',   // lila claro
  U: '#f1f3f7',   // luna
  u: '#c2cbe0',   // luna en sombra
  e: '#8b97b8',   // estrellas tenues

  // ---------- Cordillera Déin Nártex ----------
  6: '#1a2238',
  7: '#232d49',
  8: '#2f3b5b',
  n: '#6f7c9c',   // nieve en sombra
  N: '#b4c0d8',   // nieve plateada

  // ---------- Nubes ----------
  9: '#1e2640',
  0: '#2b3452',
  a: '#3c4767',

  // ---------- Bosques del fondo ----------
  i: '#111b26',   // lejano (silueta)
  j: '#162330',
  w: '#19292f',   // medio
  x: '#213833',
  y: '#2c4840',

  // ---------- Árboles cercanos ----------
  z: '#223b37',   // hoja en sombra
  v: '#2f5047',   // hoja
  V: '#3f6656',   // hoja clara
  Z: '#5a8470',   // hoja con luz de luna
  X: '#231e29',   // corteza en sombra
  t: '#342c3a',   // corteza
  T: '#4a3f4f',   // corteza clara

  // ---------- Piedra, ruinas y musgo ----------
  A: '#2c3340',
  D: '#3f4858',
  E: '#5f6a7e',
  Q: '#3e5a48',   // musgo
  K: '#5b7c5f',   // musgo claro

  // ---------- Suelo ----------
  I: '#29463d',   // hierba en sombra
  H: '#3a6152',   // hierba
  J: '#5d8c70',   // puntas de la hierba
  '-': '#24222b', // tierra oscura
  '=': '#36323d', // tierra

  // ---------- Agua del lago ----------
  '~': '#1a2b40',
  '^': '#24405a',
  '*': '#3e6582',
  '!': '#9cbcd2', // brillo

  // ---------- Flores del cielo (plata) ----------
  f: '#a8b8cf',
  F: '#e4ecf5',
};

// Rampas de oscuro a claro (cada letra, un color de arriba)
export const RAMPAS = [
  'kdghmMW',   // capucha y manto
  'bBW',       // piel
  'kGsSW',     // barba
  'kpd',       // pies
  '@$%&+',     // pelaje del Tigre
  'qrROY',     // fuego de la melena
  'cC',        // colmillos
  '12345Ll',   // cielo
  'uU',        // luna
  '678nN',     // montañas y nieve
  '90a',       // nubes
  'kij',       // bosque lejano
  'kwxy',      // bosque medio
  'kzvVZ',     // hojas
  'kXtT',      // corteza
  'kADE',      // piedra
  'kQK',       // musgo
  'kIHJ',      // hierba
  'k-=',       // tierra
  '~^*!',      // agua
  'fF',        // flores
];
