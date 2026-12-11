// El suelo del bosque: hierba, senderos de tierra y el lago, con baldosas del
// paquete Ninja Adventure (CC0).
//
// Al arrancar se arma un tileset propio ("suelo_bosque") copiando las baldosas
// que se usan. Luego, cada casilla del mapa elige su baldosa mirando a sus
// vecinas, para que las orillas y los bordes del sendero queden bien unidos.

import { BALDOSA } from './medidas.js';

// Baldosas de origen: [col, fila] en baldosas de 16 px
const HIERBA = [[11, 12], [12, 12], [13, 12], [14, 12], [15, 12]];

// Bordes según las vecinas del mismo tipo. Bits: norte 1, este 2, sur 4, oeste 8.
// Las coordenadas son del sendero en TilesetFloor; el agua usa la misma
// plantilla en TilesetWater, desplazada (col - 11, fila - 1).
const BORDES = {
  0: [14, 10], 1: [14, 9], 2: [11, 10], 3: [11, 9],
  4: [14, 7], 5: [14, 8], 6: [11, 7], 7: [11, 8],
  8: [13, 10], 9: [13, 9], 10: [12, 10], 11: [12, 9],
  12: [13, 7], 13: [13, 8], 14: [12, 7], 15: [12, 8],
};

// Esquinas interiores (todo alrededor es del mismo tipo salvo una diagonal):
// sureste, suroeste, noreste, noroeste
const ESQUINAS_SENDERO = [[16, 8], [17, 8], [16, 9], [17, 9]];
const ESQUINAS_AGUA = [[5, 7], [6, 7], [5, 8], [6, 8]];

// La hierba de TilesetWater es más clara que la del bosque, y su agua muy viva
// para este bosque sombrío: se cambian al arrancar
const CAMBIO_COLOR_AGUA = {
  '#71ddee': '#5bbcd6',
  '#79b8ce': '#47879f',
  '#ffffff': '#d9eef3',
  '#adbc3a': '#74a334',
  '#a8a129': '#56864c',
  '#ffcb8d': '#a3754e',
  '#ffad5d': '#a3754e',
  '#d78b4a': '#9c6546',
};

// Oscurecimiento del suelo bajo las zonas de bosque espeso (0 a 1)
const SOMBRA_BOSQUE = 0.62;

// Índices dentro del tileset armado
const I = {
  hierba: 0,                         // 5 variantes
  hierbaOscura: HIERBA.length,       // 5 variantes
  sendero: HIERBA.length * 2,        // 16 bordes + 4 esquinas
  agua: HIERBA.length * 2 + 20,      // 16 bordes + 4 esquinas
};
const TOTAL = I.agua + 20;

// Arma el tileset "suelo_bosque" (una tira de baldosas)
export function crearTilesetSuelo(escena) {
  if (escena.textures.exists('suelo_bosque')) return;
  const suelo = escena.textures.get('ninja_suelo').getSourceImage();
  const agua = escena.textures.get('ninja_agua').getSourceImage();

  const lienzo = escena.textures.createCanvas('suelo_bosque', BALDOSA * TOTAL, BALDOSA);
  const ctx = lienzo.getContext();
  const copiar = (imagen, [col, fila], indice) => {
    ctx.drawImage(imagen, col * BALDOSA, fila * BALDOSA, BALDOSA, BALDOSA, indice * BALDOSA, 0, BALDOSA, BALDOSA);
  };

  HIERBA.forEach((origen, n) => copiar(suelo, origen, I.hierba + n));
  HIERBA.forEach((origen, n) => copiar(suelo, origen, I.hierbaOscura + n));
  for (let mascara = 0; mascara < 16; mascara++) {
    const [col, fila] = BORDES[mascara];
    copiar(suelo, [col, fila], I.sendero + mascara);
    copiar(agua, [col - 11, fila - 1], I.agua + mascara);
  }
  ESQUINAS_SENDERO.forEach((origen, n) => copiar(suelo, origen, I.sendero + 16 + n));
  ESQUINAS_AGUA.forEach((origen, n) => copiar(agua, origen, I.agua + 16 + n));

  // Retoques de color, píxel a píxel
  const datos = ctx.getImageData(0, 0, BALDOSA * TOTAL, BALDOSA);
  const p = datos.data;
  const cambios = Object.fromEntries(Object.entries(CAMBIO_COLOR_AGUA).map(([de, a]) => [parseInt(de.slice(1), 16), a]));
  for (let y = 0; y < BALDOSA; y++) {
    for (let x = 0; x < BALDOSA * TOTAL; x++) {
      const i = (y * BALDOSA * TOTAL + x) * 4;
      const baldosa = Math.floor(x / BALDOSA);
      if (baldosa >= I.agua) {
        const nuevo = cambios[(p[i] << 16) | (p[i + 1] << 8) | p[i + 2]];
        if (nuevo) {
          const n = parseInt(nuevo.slice(1), 16);
          p[i] = n >> 16; p[i + 1] = (n >> 8) & 255; p[i + 2] = n & 255;
        }
      } else if (baldosa >= I.hierbaOscura && baldosa < I.sendero) {
        p[i] *= SOMBRA_BOSQUE; p[i + 1] *= SOMBRA_BOSQUE; p[i + 2] *= SOMBRA_BOSQUE * 1.05;
      }
    }
  }
  ctx.putImageData(datos, 0, 0);
  lienzo.refresh();
}

// Número fijo entre 0 y 1 para una casilla (siempre el mismo para la misma casilla)
export function azar(x, y, semilla = 0) {
  let h = Math.imul(x * 374761393 + y * 668265263 + semilla * 2147483647, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Elige la baldosa de cada casilla. "tipo(x, y)" dice qué hay en una casilla:
// 'agua', 'sendero', 'bosque' o 'hierba'. Devuelve una matriz de índices.
export function elegirBaldosas(ancho, alto, tipo) {
  const es = (x, y, t) => {
    // Fuera del mapa se continúa lo que hay en el borde
    const cx = Math.min(Math.max(x, 0), ancho - 1);
    const cy = Math.min(Math.max(y, 0), alto - 1);
    return tipo(cx, cy) === t;
  };
  const datos = [];
  for (let y = 0; y < alto; y++) {
    const fila = [];
    for (let x = 0; x < ancho; x++) {
      const t = tipo(x, y);
      if (t === 'agua' || t === 'sendero') {
        const base = t === 'agua' ? I.agua : I.sendero;
        const mascara = (es(x, y - 1, t) ? 1 : 0) | (es(x + 1, y, t) ? 2 : 0) | (es(x, y + 1, t) ? 4 : 0) | (es(x - 1, y, t) ? 8 : 0);
        let indice = base + mascara;
        if (mascara === 15) {
          // Esquina interior: la única diagonal que no es del mismo tipo
          const diagonales = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
          const n = diagonales.findIndex(([dx, dy]) => !es(x + dx, y + dy, t));
          if (n >= 0) indice = base + 16 + n;
        }
        fila.push(indice);
      } else {
        // Hierba: casi siempre lisa, a veces con briznas, sin patrón visible
        const r = azar(x, y, 7);
        const variante = r < 0.62 ? 0 : 1 + Math.floor(azar(y, x, 11) * (HIERBA.length - 1));
        fila.push((t === 'bosque' ? I.hierbaOscura : I.hierba) + variante);
      }
    }
    datos.push(fila);
  }
  return datos;
}

// Índices de baldosa de agua (bloquean el paso)
export function indicesAgua() {
  return Array.from({ length: 20 }, (_, n) => I.agua + n);
}
