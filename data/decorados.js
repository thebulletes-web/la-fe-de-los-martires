// Catálogo de lo que adorna el bosque: de dónde sale cada dibujo y qué parte bloquea el paso.
//
// Los recortes vienen de assets/ninja-adventure/tilesets/TilesetNature.png
// (paquete Ninja Adventure, CC0; ver CREDITOS.md). Se dan en baldosas de 16 px:
// col y fila de la esquina superior izquierda, y ancho y alto en baldosas.
//
// "base" es el punto del dibujo que toca el suelo (en píxeles, desde su esquina
// superior izquierda): sirve para ordenar qué se dibuja delante.
// "choque" es la caja que bloquea el paso, centrada en la base: [ancho, alto]
// en píxeles. Sin choque, se puede pisar.
// Si un dibujo no cae justo en la cuadrícula de 16 px, su recorte se da en
// píxeles: px: [x, y, ancho, alto].
// "colores" cambia colores del paquete al arrancar, para que armonicen con lo demás.

// Árboles pequeños del paquete (los medianos y grandes están en data/sprites/arboles.js).
// "colores" cambia un color del paquete por otro al arrancar (el tronco naranja
// del roble pequeño pasa al marrón de los troncos dibujados con matrices).
export const ARBOLES_PEQUENOS = {
  roble_pequeno: { col: 3, fila: 18, ancho: 3, alto: 3, base: [24, 45], choque: [10, 5], colores: { '#e46d3a': '#bd7959' } },
  abeto_pequeno: { col: 2, fila: 0, ancho: 2, alto: 2, base: [16, 29], choque: [8, 5] },
  viejo_pequeno: { col: 4, fila: 0, ancho: 2, alto: 2, base: [16, 29], choque: [10, 5] },
};

// Decorados que se colocan con una letra del mapa (ver data/bosque.js).
// Si hay varias variantes, cada sitio elige una de forma fija (siempre la misma).
export const DECORADOS = {
  arbusto: {
    variantes: [
      { col: 0, fila: 10, ancho: 1, alto: 1 },
      { col: 1, fila: 10, ancho: 1, alto: 1 },
      { col: 2, fila: 10, ancho: 1, alto: 1 },
      { col: 6, fila: 10, ancho: 1, alto: 1 },
    ],
    base: [8, 14],
    choque: [12, 6],
  },
  arbusto_grande: {
    variantes: [{ px: [112, 224, 32, 32] }],
    base: [16, 27],
    choque: [24, 8],
  },
  piedra: {
    variantes: [
      { col: 7, fila: 12, ancho: 1, alto: 1 },
      { col: 8, fila: 12, ancho: 1, alto: 1 },
      { col: 6, fila: 12, ancho: 1, alto: 1 },
    ],
    base: [8, 14],
    choque: [12, 6],
  },
  tronco_caido: {
    variantes: [{ col: 5, fila: 8, ancho: 1, alto: 1 }],
    base: [8, 13],
    choque: [14, 6],
    // Su madera naranja pasa a los marrones de los troncos
    colores: { '#e67c44': '#bd7959', '#eecf9b': '#d2b37d', '#a16240': '#965340' },
  },
  tocon: {
    variantes: [{ col: 0, fila: 8, ancho: 2, alto: 2 }],
    base: [16, 24],
    choque: [20, 8],
  },
  // Las raíces se dibujan con matriz (data/sprites/arboles.js): el paquete no las trae
  raices: {
    matriz: 'raices',
    base: [16, 12],
    choque: null,
  },
};

// Matas de hierba que se reparten solas sobre la hierba (sin letra en el mapa)
export const MATAS = {
  variantes: [
    { col: 3, fila: 10 }, { col: 4, fila: 10 }, { col: 5, fila: 10 },
    { col: 7, fila: 10 }, { col: 9, fila: 10 }, { col: 4, fila: 11 },
    { col: 5, fila: 11 }, { col: 8, fila: 11 }, { col: 9, fila: 11 },
  ],
  base: [8, 14],
  // Proporción de baldosas de hierba que llevan una mata (0 a 1)
  densidad: 0.12,
};

