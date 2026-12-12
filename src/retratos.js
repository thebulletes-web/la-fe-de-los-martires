// Retratos de la caja de diálogo.
//
// Los personajes con imagen: true usan su imagen pintada de assets/retratos/ (la caja
// la dibuja a resolución real, ver src/scenes/Dialogo.js). Si no tienen imagen, o si
// la imagen falta o no se pudo cargar, se usa un retrato provisional de 64×64 dibujado
// con código: un rostro simple sobre el color de fondo del personaje.

import { PERSONAJES } from '../data/personajes.js';
import { crearTextura, rect, pixel, circulo, elipse, dibujarLlamas } from './dibujo.js';

export const TAMANO_RETRATO = 64;

export function claveRetrato(personaje) {
  return `retrato_${personaje.id}`;
}

// En el preload de Arranque: carga los retratos que tienen imagen real
export function cargarRetratos(escena) {
  for (const personaje of Object.values(PERSONAJES)) {
    if (personaje.imagen) {
      escena.load.image(claveRetrato(personaje), `assets/retratos/${personaje.archivo ?? `${personaje.id}.png`}`);
    }
  }
}

// Devuelve la clave del retrato; si no existe todavía, dibuja el provisional
export function asegurarRetrato(escena, personaje) {
  const clave = claveRetrato(personaje);
  crearTextura(escena, clave, TAMANO_RETRATO, TAMANO_RETRATO, (ctx) => {
    rect(ctx, personaje.colorFondo, 0, 0, TAMANO_RETRATO, TAMANO_RETRATO);
    const dibujar = DIBUJOS[personaje.id] ?? dibujarRostroGenerico;
    dibujar(ctx);
  });
  return clave;
}

// ---------- Rostros provisionales ----------

const DIBUJOS = {
  'el-tigre': dibujarRostroTigre,
  'el-pacbel': dibujarRostroPacbel,
};

function dibujarRostroTigre(ctx) {
  // Melena de fuego
  dibujarLlamas(ctx, 32, 36, 20, 0, ['#c2301a', '#ff7a1a', '#ffd23f']);
  // Orejas
  circulo(ctx, '#2a0a08', 18, 20, 6);
  circulo(ctx, '#2a0a08', 46, 20, 6);
  circulo(ctx, '#b8321f', 18, 20, 4);
  circulo(ctx, '#b8321f', 46, 20, 4);
  // Cabeza
  circulo(ctx, '#2a0a08', 32, 36, 18);
  circulo(ctx, '#b8321f', 32, 36, 17);
  circulo(ctx, '#d9502e', 32, 32, 12);
  // Rayas
  for (const [x, y, alto] of [[17, 30, 8], [20, 27, 6], [47, 30, 8], [44, 27, 6], [31, 21, 5], [34, 21, 5]]) {
    rect(ctx, '#3a0d0a', x, y, 2, alto);
  }
  // Hocico y pecho claros
  elipse(ctx, '#f2d7b8', 32, 45, 9, 6);
  // Ojos que brillan
  for (const x of [24, 40]) {
    elipse(ctx, '#2a0a08', x, 34, 4, 3);
    elipse(ctx, '#fff6b0', x, 34, 3, 2);
    rect(ctx, '#2a0a08', x, 32, 1, 5);      // pupila rasgada
  }
  // Nariz y boca
  rect(ctx, '#2a0a08', 30, 40, 5, 2);
  rect(ctx, '#2a0a08', 32, 42, 1, 4);
  rect(ctx, '#2a0a08', 28, 46, 4, 1);
  rect(ctx, '#2a0a08', 33, 46, 4, 1);
}

function dibujarRostroPacbel(ctx) {
  // Capucha harapienta
  circulo(ctx, '#16161b', 32, 30, 24);
  rect(ctx, '#16161b', 10, 40, 44, 24);
  circulo(ctx, '#8b8d92', 32, 30, 23);
  rect(ctx, '#8b8d92', 11, 40, 42, 24);
  circulo(ctx, '#a9abb0', 26, 20, 9);
  rect(ctx, '#5d5f65', 46, 30, 6, 34);
  // Jirones en el borde de la capucha
  for (const x of [12, 19, 27, 36, 44, 50]) {
    rect(ctx, personajeFondo('el-pacbel'), x, 60, 3, 4);
    pixel(ctx, '#16161b', x + 1, 59);
  }
  // Abertura de la capucha, en sombra
  elipse(ctx, '#2a2c33', 32, 36, 15, 18);
  // Rostro blanquísimo
  elipse(ctx, '#fbfbf8', 32, 38, 12, 15);
  rect(ctx, '#dcdde3', 41, 30, 2, 16);
  // Ojos grandes
  for (const x of [26, 38]) {
    elipse(ctx, '#1c2233', x, 37, 4, 5);
    rect(ctx, '#ffffff', x - 2, 34, 2, 2);  // brillo
  }
  // Boca pequeña
  rect(ctx, '#b9bac2', 30, 47, 4, 1);
}

function dibujarRostroGenerico(ctx) {
  circulo(ctx, '#1a1a1f', 32, 34, 18);
  circulo(ctx, '#9a9aa2', 32, 34, 17);
  rect(ctx, '#1a1a1f', 25, 31, 3, 4);
  rect(ctx, '#1a1a1f', 37, 31, 3, 4);
  rect(ctx, '#1a1a1f', 29, 42, 7, 1);
}

function personajeFondo(id) {
  return Object.values(PERSONAJES).find((p) => p.id === id)?.colorFondo ?? '#000000';
}
