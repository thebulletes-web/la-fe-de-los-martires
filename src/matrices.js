// Convierte las matrices de letras (data/sprites/*.js) en texturas de Phaser.
//
// Cada letra es un color de data/paleta.js y el punto "." es transparente.
// Así, retocar un píxel es cambiar una letra: el juego vuelve a crear las
// texturas cada vez que arranca.

import { PALETA } from '../data/paleta.js';

// Colores de la paleta ya convertidos a [rojo, verde, azul]
const RGB = {};
for (const [letra, hex] of Object.entries(PALETA)) {
  if (!hex) continue;
  const n = parseInt(hex.slice(1), 16);
  RGB[letra] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Pinta una matriz en un contexto de lienzo, en la posición (x0, y0)
function pintarMatriz(ctx, matriz, x0 = 0, y0 = 0) {
  const alto = matriz.length;
  const ancho = matriz[0].length;
  const imagen = ctx.createImageData(ancho, alto);
  for (let y = 0; y < alto; y++) {
    const fila = matriz[y];
    for (let x = 0; x < ancho; x++) {
      const color = RGB[fila[x]];
      if (!color) continue;
      const i = (y * ancho + x) * 4;
      imagen.data[i] = color[0];
      imagen.data[i + 1] = color[1];
      imagen.data[i + 2] = color[2];
      imagen.data[i + 3] = 255;
    }
  }
  // putImageData reemplaza los píxeles: se pinta en un lienzo aparte y luego se copia
  const temporal = document.createElement('canvas');
  temporal.width = ancho;
  temporal.height = alto;
  temporal.getContext('2d').putImageData(imagen, 0, 0);
  ctx.drawImage(temporal, x0, y0);
}

// Avisa en la consola si una matriz tiene filas de distinto largo o letras sin color
function revisarMatriz(nombre, matriz) {
  const ancho = matriz[0].length;
  matriz.forEach((fila, y) => {
    if (fila.length !== ancho) console.warn(`${nombre}: la fila ${y} mide ${fila.length} y debería medir ${ancho}.`);
    for (const letra of fila) {
      if (letra !== '.' && !RGB[letra]) console.warn(`${nombre}: la letra "${letra}" de la fila ${y} no está en data/paleta.js.`);
    }
  });
}

// Una textura con un solo dibujo
export function texturaDeMatriz(escena, clave, matriz) {
  if (escena.textures.exists(clave)) return;
  revisarMatriz(clave, matriz);
  const textura = escena.textures.createCanvas(clave, matriz[0].length, matriz.length);
  pintarMatriz(textura.getContext(), matriz);
  textura.refresh();
}

// Una tira de cuadros (para animaciones). Los cuadros se numeran 0, 1, 2…
export function tiraDeMatrices(escena, clave, cuadros) {
  if (escena.textures.exists(clave)) return;
  const ancho = cuadros[0][0].length;
  const alto = cuadros[0].length;
  const textura = escena.textures.createCanvas(clave, ancho * cuadros.length, alto);
  const ctx = textura.getContext();
  cuadros.forEach((matriz, n) => {
    revisarMatriz(`${clave} cuadro ${n + 1}`, matriz);
    pintarMatriz(ctx, matriz, n * ancho, 0);
    textura.add(n, 0, n * ancho, 0, ancho, alto);
  });
  textura.refresh();
}
