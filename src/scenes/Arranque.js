// Escena Arranque: prepara todo lo que el juego necesita antes de empezar.
//
// - Carga y compila los diálogos (data/dialogos/*.ink).
// - Prepara la fuente pixel.
// - Crea las texturas. Todavía no hay arte, así que cada textura se dibuja con
//   formas simples. Cuando exista el arte definitivo, basta con cargar una imagen
//   con la MISMA clave en preload() (por ejemplo this.load.image('arbol', 'assets/arbol.png')):
//   crearTextura() respeta las texturas que ya existen y no las vuelve a dibujar.

import { crearTextura, crearTira, rect, pixel, circulo, elipse, dibujarFilas, espejo, dibujarLlamas } from '../dibujo.js';
import { crearFuentePixel } from '../fuente.js';
import { cargarDialogos, compilarDialogos } from '../dialogos.js';
import { cargarRetratos, asegurarRetrato } from '../retratos.js';
import { PERSONAJES } from '../../data/personajes.js';

// Medida de una baldosa del mapa, en píxeles
export const BALDOSA = 16;

// Orden de las baldosas dentro del tileset del bosque (el índice importa)
export const TIPOS_BALDOSA = ['suelo', 'flor', 'agua', 'arbol'];

// Tipos de baldosa que no se pueden atravesar
export const TIPOS_QUE_BLOQUEAN = ['agua', 'arbol'];

// Paleta provisional
const COLOR = {
  suelo: '#3d7436',
  sueloOscuro: '#346630',
  hierba: '#4f8a43',
  flor: '#dfe4ea',
  florSombra: '#9ba5b0',
  agua: '#2c5a96',
  aguaClara: '#4a7fc0',
  copa: '#1e4a25',
  copaClara: '#2d6531',
  copaSombra: '#163a1c',
  tronco: '#5a3a22',
};

// Colores de las llamas: [borde, medio, interior]
const LLAMAS = ['#c2301a', '#ff7a1a', '#ffd23f'];

export class Arranque extends Phaser.Scene {
  constructor() {
    super('Arranque');
  }

  preload() {
    cargarDialogos(this);
    cargarRetratos(this);
    // Aquí se cargarán las demás imágenes reales cuando existan.
  }

  create() {
    crearFuentePixel(this);
    compilarDialogos(this);

    this.crearBaldosas();
    this.crearTilesetBosque();
    this.crearPacbel();
    this.crearTigre();
    for (const personaje of Object.values(PERSONAJES)) asegurarRetrato(this, personaje);

    this.scene.start('Bosque');
  }

  // ---------- Baldosas del bosque (16×16) ----------

  crearBaldosas() {
    crearTextura(this, 'suelo', BALDOSA, BALDOSA, (ctx) => dibujarSuelo(ctx));

    crearTextura(this, 'flor', BALDOSA, BALDOSA, (ctx) => {
      dibujarSuelo(ctx);
      // Flores plateadas: pétalos claros con centro gris
      for (const [x, y] of [[3, 4], [10, 3], [7, 10], [12, 12]]) {
        pixel(ctx, COLOR.flor, x, y - 1);
        pixel(ctx, COLOR.flor, x - 1, y);
        pixel(ctx, COLOR.flor, x + 1, y);
        pixel(ctx, COLOR.flor, x, y + 1);
        pixel(ctx, COLOR.florSombra, x, y);
      }
    });

    crearTextura(this, 'agua', BALDOSA, BALDOSA, (ctx) => {
      rect(ctx, COLOR.agua, 0, 0, BALDOSA, BALDOSA);
      // Pequeñas ondas
      rect(ctx, COLOR.aguaClara, 2, 4, 4, 1);
      rect(ctx, COLOR.aguaClara, 9, 9, 5, 1);
      rect(ctx, COLOR.aguaClara, 3, 13, 3, 1);
    });

    crearTextura(this, 'arbol', BALDOSA, BALDOSA, (ctx) => {
      dibujarSuelo(ctx);
      // Tronco
      rect(ctx, COLOR.tronco, 7, 11, 2, 5);
      // Copa redonda con sombra y brillo
      circulo(ctx, COLOR.copaSombra, 8, 7, 7);
      circulo(ctx, COLOR.copa, 8, 6, 6);
      circulo(ctx, COLOR.copaClara, 6, 4, 2);
    });
  }

  // Junta las baldosas en una sola tira para que el mapa de Phaser la use como tileset
  crearTilesetBosque() {
    if (this.textures.exists('tileset_bosque')) return;
    const tileset = this.textures.createCanvas('tileset_bosque', BALDOSA * TIPOS_BALDOSA.length, BALDOSA);
    const ctx = tileset.getContext();
    TIPOS_BALDOSA.forEach((tipo, indice) => {
      const imagen = this.textures.get(tipo).getSourceImage();
      ctx.drawImage(imagen, indice * BALDOSA, 0, BALDOSA, BALDOSA);
    });
    tileset.refresh();
  }

  // ---------- El Pacbel (16×32) ----------
  // Esbelto, piel blanquísima, ojos grandes y capucha harapienta gris.
  // Una textura por dirección. Las claves conservan el nombre "arastor_…" de la
  // v0.1 para que el arte definitivo se pueda guardar con ese nombre.

  crearPacbel() {
    const cuerpo = PACBEL.cuerpo;
    crearTextura(this, 'arastor_abajo', 16, 32, (ctx) => dibujarFilas(ctx, [...PACBEL.cabezaFrente, ...cuerpo], PALETA_PACBEL));
    crearTextura(this, 'arastor_arriba', 16, 32, (ctx) => dibujarFilas(ctx, [...PACBEL.cabezaEspalda, ...cuerpo], PALETA_PACBEL));
    crearTextura(this, 'arastor_derecha', 16, 32, (ctx) => dibujarFilas(ctx, [...PACBEL.cabezaLado, ...cuerpo], PALETA_PACBEL));
    crearTextura(this, 'arastor_izquierda', 16, 32, (ctx) => dibujarFilas(ctx, espejo([...PACBEL.cabezaLado, ...cuerpo]), PALETA_PACBEL));

    // Sombra suave bajo los pies
    crearTextura(this, 'sombra', 12, 4, (ctx) => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(2, 0, 8, 4);
      ctx.fillRect(0, 1, 12, 2);
    });
  }

  // ---------- El Tigre (32×32) ----------

  crearTigre() {
    // Sentado, de frente. Tres cuadros: solo cambia el fuego de la melena.
    crearTira(this, 'tigre_sentado', 32, 32, 3, (ctx, cuadro) => {
      dibujarLlamas(ctx, 16, 13, 9, cuadro, LLAMAS);
      dibujarFilas(ctx, TIGRE.cola, PALETA_TIGRE, 24, 21);
      dibujarFilas(ctx, TIGRE.cuerpo, PALETA_TIGRE, 7, 19);
      dibujarFilas(ctx, TIGRE.cabeza, PALETA_TIGRE, 8, 7);
    });

    // Caminando hacia la derecha (el Este). Dos cuadros: patas alternadas.
    crearTira(this, 'tigre_caminando', 32, 32, 2, (ctx, cuadro) => dibujarTigreDeLado(ctx, cuadro));

    // Resplandor cálido de la melena, visible desde lejos (por bandas, al estilo pixel)
    const RADIO = 96;
    crearTextura(this, 'resplandor_tigre', RADIO * 2, RADIO * 2, (ctx) => {
      for (let y = 0; y < RADIO * 2; y++) {
        for (let x = 0; x < RADIO * 2; x++) {
          const distancia = Math.hypot(x - RADIO + 0.5, y - RADIO + 0.5) / RADIO;
          if (distancia >= 1) continue;
          const intensidad = Math.round((1 - distancia) ** 2 * 10) / 10;   // 10 bandas
          if (intensidad <= 0) continue;
          ctx.fillStyle = `rgba(255, 140, 50, ${(intensidad * 0.5).toFixed(2)})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    });
  }
}

// ---------- Dibujos con letras ----------

function dibujarSuelo(ctx) {
  rect(ctx, COLOR.suelo, 0, 0, BALDOSA, BALDOSA);
  // Manchas y briznas en posiciones fijas
  for (const [x, y] of [[2, 2], [11, 5], [5, 12], [14, 14], [8, 8]]) pixel(ctx, COLOR.sueloOscuro, x, y);
  for (const [x, y] of [[4, 6], [13, 2], [9, 13], [1, 10]]) {
    pixel(ctx, COLOR.hierba, x, y);
    pixel(ctx, COLOR.hierba, x, y - 1);
  }
}

// k contorno · h capucha · H capucha clara · g capucha en sombra · p piel · P piel en sombra · o ojos
const PALETA_PACBEL = {
  k: '#16161b',
  h: '#8b8d92',
  H: '#a9abb0',
  g: '#5d5f65',
  p: '#fbfbf8',
  P: '#dcdde3',
  o: '#1c2233',
};

const PACBEL = {
  // Filas 0–10: cabeza (cambia según hacia dónde mira)
  cabezaFrente: [
    '......kkkk......',
    '....kkhhhhkk....',
    '...khhHHhhhhk...',
    '..khHHhhhhhhgk..',
    '..khHkkkkkkhgk..',
    '..khkppppppkgk..',
    '..khkoopPookgk..',
    '..khkoopPookgk..',
    '..khkppppPpkgk..',
    '..khkkpppPkkgk..',
    '...khhkkkkhgk...',
  ],
  cabezaEspalda: [
    '......kkkk......',
    '....kkhhhhkk....',
    '...khhHHhhhhk...',
    '..khHHhhhhhhgk..',
    '..khHhhhhhhhgk..',
    '..khHhhhhhhhgk..',
    '..khhhhhhhhhgk..',
    '..khhhhhhhhhgk..',
    '..kghhhhhhhggk..',
    '..kgghhhhhhggk..',
    '...kgghhhhggk...',
  ],
  cabezaLado: [
    '.....kkkk.......',
    '...kkhhhhkk.....',
    '..khhHHhhhhk....',
    '.khHHhhhhhhhk...',
    '.khHhhhkkkkkk...',
    '.khhhhkppppPk...',
    '.kghhhkpppook...',
    '.kghhhkpppook...',
    '.kghhhkppppPk...',
    '.kgghhkkpppk....',
    '..kgghhhkkk.....',
  ],
  // Filas 11–31: manto harapiento, manos, piernas delgadas y pies
  cuerpo: [
    '..khhhhhhhhhgk..',
    '..khHhhhhhhhgk..',
    '..kgHhhhhhhhgk..',
    '...kHhhhhhhgk...',
    '...khhhhhhhgk...',
    '...khHhhhhhgk...',
    '...khhhhhhhgk...',
    '..pkhhhhhhhgkp..',
    '..Pkhhhhhhhgkp..',
    '...khhhhhhhgk...',
    '...khHhhhhhgk...',
    '...khhhhhhhgk...',
    '..khhhhhhhhhgk..',
    '..khhhhhhhhhgk..',
    '..khhhhhhhhhgk..',
    '..khhhhhhhhhgk..',
    '..kh.hhhhh.hk...',
    '...k.kpkkpk.k...',
    '.....kpkkpk.....',
    '.....kpkkpk.....',
    '.....ppkkpp.....',
  ],
};

// k contorno · r rojo · R rojo claro · s rayas · w crema · e ojos que brillan
const PALETA_TIGRE = {
  k: '#2a0a08',
  r: '#b8321f',
  R: '#d9502e',
  s: '#3a0d0a',
  w: '#f2d7b8',
  e: '#fff6b0',
};

const TIGRE = {
  cabeza: [
    '..kk........kk..',
    '.kRrk......kRrk.',
    '.krrrkkkkkkrrrk.',
    'krrsrrRRRRrrsrrk',
    'krsrrRRRRRRrrsrk',
    'krrreekRRkeerrrk',
    'krrreekRRkeerrrk',
    'ksrrrrRwwRrrrrsk',
    '.krrrwwkkwwrrrk.',
    '.ksrrwwwwwwrrsk.',
    '..krrrwwwwrrrk..',
    '...kkrrrrrrkk...',
  ],
  cuerpo: [
    '...krrrwwwwrrrk...',
    '..krsrrwwwwrrsrk..',
    '..krrsrwwwwrsrrk..',
    '.krrrrrwwwwrrrrrk.',
    '.ksrrrrwwwwrrrrsk.',
    '.krsrrrrwwrrrrsrk.',
    'krrrsrrrrrrrrsrrrk',
    'krsrrrrkrrkrrrrsrk',
    'krrrrrkwwkkwwkrrrk',
    'krrrrkwwwkkwwwkrrk',
    '.kkkkkkkkkkkkkkkk.',
  ],
  cola: [
    '..kk',
    '.krk',
    '.krk',
    'krk.',
    'krk.',
    'rk..',
  ],
};

// El Tigre de perfil, mirando a la derecha. cuadro 0 o 1: patas alternadas.
function dibujarTigreDeLado(ctx, cuadro) {
  const p = PALETA_TIGRE;
  // Cola, curvada hacia arriba
  for (const [x, y] of [[5, 19], [4, 18], [3, 17], [3, 16], [3, 15], [4, 14]]) {
    pixel(ctx, p.k, x - 1, y);
    pixel(ctx, p.r, x, y);
  }
  // Patas (se alternan entre cuadros)
  const patas = cuadro === 0 ? [[8, 0], [12, 1], [19, 1], [23, 0]] : [[9, 1], [11, 0], [20, 0], [22, 1]];
  for (const [x, alzada] of patas) {
    rect(ctx, p.k, x - 1, 23, 4, 7 - alzada);
    rect(ctx, p.r, x, 23, 2, 6 - alzada);
  }
  // Cuerpo
  elipse(ctx, p.k, 15, 20, 11, 5);
  elipse(ctx, p.r, 15, 20, 10, 4);
  rect(ctx, p.w, 9, 23, 13, 1);
  for (const x of [9, 12, 15, 18]) rect(ctx, p.s, x, 16, 1, 4);
  // Melena de fuego y cabeza
  dibujarLlamas(ctx, 24, 14, 7, cuadro + 3, LLAMAS);
  circulo(ctx, p.k, 25, 15, 6);
  circulo(ctx, p.r, 25, 15, 5);
  rect(ctx, p.k, 22, 8, 2, 2);                // oreja
  rect(ctx, p.w, 28, 16, 3, 2);               // hocico
  pixel(ctx, p.k, 30, 16);                    // nariz
  rect(ctx, p.e, 27, 13, 2, 1);               // ojo que brilla
}
