// Escena Bosque: Arastor camina por el pequeño bosque del prólogo.

import { MAPA_BOSQUE } from '../../data/bosque.js';
import { BALDOSA, TIPOS_BALDOSA, TIPOS_QUE_BLOQUEAN } from './Arranque.js';

// Velocidad de Arastor, en píxeles por segundo
const VELOCIDAD = 70;

// Tiempo caminando (en milisegundos) antes de ocultar la ayuda de controles
const TIEMPO_PARA_OCULTAR_AYUDA = 3000;

// Cuánto se acerca la cámara a Arastor en cada fotograma (0 a 1: más bajo = más suave)
const SUAVIDAD_CAMARA = 0.1;

export class Bosque extends Phaser.Scene {
  constructor() {
    super('Bosque');
  }

  create() {
    const { capa, inicio, anchoPx, altoPx } = this.construirMapa(MAPA_BOSQUE);

    this.crearArastor(inicio);

    // Los árboles y el agua bloquean el paso
    this.physics.add.collider(this.arastor, capa);
    this.physics.world.setBounds(0, 0, anchoPx, altoPx);

    // La cámara sigue a Arastor con suavidad y nunca sale del mapa
    const camara = this.cameras.main;
    camara.setBounds(0, 0, anchoPx, altoPx);
    camara.startFollow(this.arastor, true, SUAVIDAD_CAMARA, SUAVIDAD_CAMARA);

    this.crearControles();
    this.crearTextos();
  }

  // Convierte el mapa de texto en un mapa de baldosas de Phaser
  construirMapa(mapa) {
    const indicePorTipo = {};
    TIPOS_BALDOSA.forEach((tipo, indice) => { indicePorTipo[tipo] = indice; });

    let inicio = null;
    const datos = mapa.filas.map((fila, y) => [...fila].map((caracter, x) => {
      const tipo = mapa.leyenda[caracter];
      if (tipo === undefined) {
        console.warn(`Carácter desconocido "${caracter}" en el mapa (${x}, ${y}); se usa suelo.`);
        return indicePorTipo.suelo;
      }
      if (tipo === 'inicio') {
        inicio = { x: x * BALDOSA + BALDOSA / 2, y: y * BALDOSA + BALDOSA / 2 };
        return indicePorTipo.suelo;
      }
      return indicePorTipo[tipo];
    }));

    const mapaBaldosas = this.make.tilemap({ data: datos, tileWidth: BALDOSA, tileHeight: BALDOSA });
    const tileset = mapaBaldosas.addTilesetImage('tileset_bosque', 'tileset_bosque', BALDOSA, BALDOSA, 0, 0);
    const capa = mapaBaldosas.createLayer(0, tileset, 0, 0);
    capa.setCollision(TIPOS_QUE_BLOQUEAN.map((tipo) => indicePorTipo[tipo]));

    if (!inicio) {
      inicio = { x: mapaBaldosas.widthInPixels / 2, y: mapaBaldosas.heightInPixels / 2 };
    }

    return { capa, inicio, anchoPx: mapaBaldosas.widthInPixels, altoPx: mapaBaldosas.heightInPixels };
  }

  crearArastor(inicio) {
    // Los pies de Arastor quedan en el centro de la baldosa de inicio
    this.sombra = this.add.image(inicio.x, inicio.y, 'sombra');
    this.arastor = this.physics.add.sprite(inicio.x, inicio.y - 8, 'arastor_abajo');
    this.arastor.setCollideWorldBounds(true);
    // El cuerpo físico es solo la zona de los pies, para que pueda pasar entre los árboles
    this.arastor.body.setSize(8, 5);
    this.arastor.body.setOffset(2, 15);
    this.direccion = 'abajo';
  }

  crearControles() {
    this.flechas = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      arriba: Phaser.Input.Keyboard.KeyCodes.W,
      izquierda: Phaser.Input.Keyboard.KeyCodes.A,
      abajo: Phaser.Input.Keyboard.KeyCodes.S,
      derecha: Phaser.Input.Keyboard.KeyCodes.D,
    });
  }

  crearTextos() {
    const { width, height } = this.scale;
    const estilo = { fontFamily: 'monospace', fontSize: '8px', color: '#e8e6df' };

    // Ayuda de controles, abajo y pequeña; se oculta tras unos segundos caminando
    this.ayuda = this.add.text(width / 2, height - 10, 'Flechas o WASD para caminar', estilo)
      .setOrigin(0.5, 1)
      .setScrollFactor(0)
      .setAlpha(0.85)
      .setDepth(100);
    this.tiempoCaminando = 0;

    // Versión, en la esquina superior derecha, discreta
    this.add.text(width - 4, 3, this.registry.get('version'), { ...estilo, color: '#c8c6bf' })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setAlpha(0.5)
      .setDepth(100);
  }

  update(tiempo, delta) {
    // Dirección pedida por el jugador (-1, 0 o 1 en cada eje)
    const izquierda = this.flechas.left.isDown || this.wasd.izquierda.isDown;
    const derecha = this.flechas.right.isDown || this.wasd.derecha.isDown;
    const arriba = this.flechas.up.isDown || this.wasd.arriba.isDown;
    const abajo = this.flechas.down.isDown || this.wasd.abajo.isDown;
    const dx = (derecha ? 1 : 0) - (izquierda ? 1 : 0);
    const dy = (abajo ? 1 : 0) - (arriba ? 1 : 0);

    const caminando = dx !== 0 || dy !== 0;
    if (caminando) {
      // Normalizar: en diagonal va a la misma velocidad que en línea recta
      const largo = Math.hypot(dx, dy);
      this.arastor.setVelocity((dx / largo) * VELOCIDAD, (dy / largo) * VELOCIDAD);
      this.actualizarDireccion(dx, dy);
      this.contarTiempoCaminando(delta);
    } else {
      // Al soltar las teclas se detiene en el acto, sin deslizarse
      this.arastor.setVelocity(0, 0);
    }

    // La sombra acompaña los pies
    this.sombra.setPosition(this.arastor.x, this.arastor.y + 8);
  }

  // Arastor mira hacia la última dirección en que caminó
  actualizarDireccion(dx, dy) {
    let direccion = this.direccion;
    if (dx !== 0) direccion = dx < 0 ? 'izquierda' : 'derecha';
    else if (dy !== 0) direccion = dy < 0 ? 'arriba' : 'abajo';

    if (direccion !== this.direccion) {
      this.direccion = direccion;
      this.arastor.setTexture(`arastor_${direccion}`);
    }
  }

  contarTiempoCaminando(delta) {
    if (!this.ayuda) return;
    this.tiempoCaminando += delta;
    if (this.tiempoCaminando >= TIEMPO_PARA_OCULTAR_AYUDA) {
      const ayuda = this.ayuda;
      this.ayuda = null;
      this.tweens.add({
        targets: ayuda,
        alpha: 0,
        duration: 800,
        onComplete: () => ayuda.destroy(),
      });
    }
  }
}
