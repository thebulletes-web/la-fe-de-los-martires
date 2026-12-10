// Escena Arranque: crea todas las texturas del juego.
//
// Todavía no hay arte, así que cada textura se dibuja con formas simples.
// Cuando exista el arte definitivo, basta con cargar una imagen con la MISMA
// clave en preload() (por ejemplo this.load.image('arbol', 'assets/arbol.png')):
// crearTextura() respeta las texturas que ya existen y no las vuelve a dibujar.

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
  blanco: '#f2f0ea',
  blancoSombra: '#c9c6bf',
  capucha: '#8a8c91',
  capuchaOscura: '#5f6166',
  rostro: '#2a2a30',
  contorno: '#1a1a1f',
};

export class Arranque extends Phaser.Scene {
  constructor() {
    super('Arranque');
  }

  preload() {
    // Aquí se cargarán las imágenes reales cuando existan.
  }

  create() {
    this.crearBaldosas();
    this.crearTilesetBosque();
    this.crearArastor();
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

  // ---------- Arastor (12×20): delgado, blanco, con capucha gris ----------
  // Una textura por dirección; el rostro dentro de la capucha indica hacia dónde mira.

  crearArastor() {
    crearTextura(this, 'arastor_abajo', 12, 20, (ctx) => {
      dibujarCuerpoArastor(ctx);
      rect(ctx, COLOR.rostro, 5, 3, 2, 3);   // rostro de frente, en sombra
    });
    crearTextura(this, 'arastor_arriba', 12, 20, (ctx) => {
      dibujarCuerpoArastor(ctx);
      rect(ctx, COLOR.capuchaOscura, 5, 7, 2, 4); // capucha cayendo por la espalda
    });
    crearTextura(this, 'arastor_izquierda', 12, 20, (ctx) => {
      dibujarCuerpoArastor(ctx);
      rect(ctx, COLOR.rostro, 3, 3, 2, 3);
    });
    crearTextura(this, 'arastor_derecha', 12, 20, (ctx) => {
      dibujarCuerpoArastor(ctx);
      rect(ctx, COLOR.rostro, 7, 3, 2, 3);
    });
    // Sombra suave bajo los pies
    crearTextura(this, 'sombra', 10, 4, (ctx) => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(2, 0, 6, 4);
      ctx.fillRect(0, 1, 10, 2);
    });
  }
}

// ---------- Ayudas de dibujo ----------

// Crea una textura de lienzo, salvo que ya exista (por ejemplo, una imagen real cargada)
function crearTextura(escena, clave, ancho, alto, dibujar) {
  if (escena.textures.exists(clave)) return;
  const textura = escena.textures.createCanvas(clave, ancho, alto);
  dibujar(textura.getContext());
  textura.refresh();
}

function rect(ctx, color, x, y, ancho, alto) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, ancho, alto);
}

function pixel(ctx, color, x, y) {
  rect(ctx, color, x, y, 1, 1);
}

// Círculo relleno, píxel a píxel (sin suavizado)
function circulo(ctx, color, cx, cy, radio) {
  ctx.fillStyle = color;
  for (let y = -radio; y <= radio; y++) {
    for (let x = -radio; x <= radio; x++) {
      if (x * x + y * y <= radio * radio + radio * 0.5) ctx.fillRect(cx + x, cy + y, 1, 1);
    }
  }
}

function dibujarSuelo(ctx) {
  rect(ctx, COLOR.suelo, 0, 0, BALDOSA, BALDOSA);
  // Manchas y briznas en posiciones fijas
  for (const [x, y] of [[2, 2], [11, 5], [5, 12], [14, 14], [8, 8]]) pixel(ctx, COLOR.sueloOscuro, x, y);
  for (const [x, y] of [[4, 6], [13, 2], [9, 13], [1, 10]]) {
    pixel(ctx, COLOR.hierba, x, y);
    pixel(ctx, COLOR.hierba, x, y - 1);
  }
}

function dibujarCuerpoArastor(ctx) {
  // Contorno oscuro para que destaque sobre el verde
  rect(ctx, COLOR.contorno, 3, 0, 6, 1);
  rect(ctx, COLOR.contorno, 2, 1, 8, 7);
  rect(ctx, COLOR.contorno, 3, 7, 6, 12);
  rect(ctx, COLOR.contorno, 2, 15, 8, 4);
  // Túnica blanca, larga y esbelta
  rect(ctx, COLOR.blanco, 4, 8, 4, 10);
  rect(ctx, COLOR.blanco, 3, 15, 6, 3);
  rect(ctx, COLOR.blancoSombra, 7, 9, 1, 9);
  // Capucha gris
  rect(ctx, COLOR.capucha, 3, 1, 6, 7);
  rect(ctx, COLOR.capuchaOscura, 3, 1, 1, 7);
  rect(ctx, COLOR.capucha, 4, 7, 4, 2);
  // Pies
  rect(ctx, COLOR.contorno, 4, 18, 1, 1);
  rect(ctx, COLOR.contorno, 7, 18, 1, 1);
}
