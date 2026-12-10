// Escena Bosque: el Pacbel camina por el pequeño bosque del prólogo
// y encuentra al gran Tigre rojo en la frontera Este.

import { MAPA_BOSQUE } from '../../data/bosque.js';
import { BALDOSA, TIPOS_BALDOSA, TIPOS_QUE_BLOQUEAN } from './Arranque.js';
import { TextoPixel } from '../fuente.js';
import { conversacionTerminada, marcarConversacion } from '../estado.js';

// Velocidad del Pacbel, en píxeles por segundo
const VELOCIDAD = 70;

// Tiempo caminando (en milisegundos) antes de ocultar la ayuda de controles
const TIEMPO_PARA_OCULTAR_AYUDA = 3000;

// Cuánto se acerca la cámara al Pacbel en cada fotograma (0 a 1: más bajo = más suave)
const SUAVIDAD_CAMARA = 0.1;

// Distancia máxima (en píxeles, de pies a pies) para poder hablar con alguien
const DISTANCIA_PARA_HABLAR = 30;

// Hacia dónde apunta cada dirección
const VECTOR_DIRECCION = {
  abajo: { x: 0, y: 1 },
  arriba: { x: 0, y: -1 },
  izquierda: { x: -1, y: 0 },
  derecha: { x: 1, y: 0 },
};

// Capas de dibujo: lo que está más abajo en pantalla se dibuja delante
const PROFUNDIDAD_RESPLANDOR = 5000;
const PROFUNDIDAD_INTERFAZ = 10000;

export class Bosque extends Phaser.Scene {
  constructor() {
    super('Bosque');
  }

  create() {
    const { capa, inicio, tigre, anchoPx, altoPx } = this.construirMapa(MAPA_BOSQUE);

    this.crearPacbel(inicio);
    if (tigre) this.crearTigre(tigre);

    // Los árboles y el agua bloquean el paso
    this.physics.add.collider(this.pacbel, capa);
    this.physics.world.setBounds(0, 0, anchoPx, altoPx);

    // La cámara sigue al Pacbel con suavidad y nunca sale del mapa
    const camara = this.cameras.main;
    camara.setBounds(0, 0, anchoPx, altoPx);
    camara.startFollow(this.pacbel, true, SUAVIDAD_CAMARA, SUAVIDAD_CAMARA);

    this.crearControles();
    this.crearTextos();
    this.enConversacion = false;
  }

  // Convierte el mapa de texto en un mapa de baldosas de Phaser
  construirMapa(mapa) {
    const indicePorTipo = {};
    TIPOS_BALDOSA.forEach((tipo, indice) => { indicePorTipo[tipo] = indice; });

    // Centro de una baldosa, en píxeles
    const centro = (x, y) => ({ x: x * BALDOSA + BALDOSA / 2, y: y * BALDOSA + BALDOSA / 2 });

    let inicio = null;
    let tigre = null;
    const datos = mapa.filas.map((fila, y) => [...fila].map((caracter, x) => {
      const tipo = mapa.leyenda[caracter];
      if (tipo === undefined) {
        console.warn(`Carácter desconocido "${caracter}" en el mapa (${x}, ${y}); se usa suelo.`);
        return indicePorTipo.suelo;
      }
      if (tipo === 'inicio') {
        inicio = centro(x, y);
        return indicePorTipo.suelo;
      }
      if (tipo === 'tigre') {
        tigre = centro(x, y);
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

    return { capa, inicio, tigre, anchoPx: mapaBaldosas.widthInPixels, altoPx: mapaBaldosas.heightInPixels };
  }

  // ---------- El Pacbel ----------

  crearPacbel(inicio) {
    // La figura mide 16×32; sus pies (abajo del todo) quedan en el centro de la baldosa de inicio
    this.sombra = this.add.image(inicio.x, inicio.y + 2, 'sombra');
    this.pacbel = this.physics.add.sprite(inicio.x, inicio.y - 12, 'arastor_abajo');
    this.pacbel.setCollideWorldBounds(true);
    // La caja de choque cubre solo los pies (12×8), para que pase bien entre los árboles
    this.pacbel.body.setSize(12, 8);
    this.pacbel.body.setOffset(2, 24);
    this.direccion = 'abajo';
  }

  // ---------- El Tigre ----------

  crearTigre(posicion) {
    // Sus patas quedan en el borde inferior de la baldosa marcada con G
    const pies = posicion.y + BALDOSA / 2;

    // Resplandor cálido, visible desde lejos entre los árboles
    this.resplandor = this.add.image(posicion.x, posicion.y - 6, 'resplandor_tigre')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(PROFUNDIDAD_RESPLANDOR);
    this.tweens.add({
      targets: this.resplandor,
      alpha: { from: 1, to: 0.75 },
      scale: { from: 1, to: 0.94 },
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // La melena de fuego parpadea suavemente (tres cuadros)
    if (!this.anims.exists('tigre_fuego')) {
      this.anims.create({
        key: 'tigre_fuego',
        frames: [0, 1, 2, 1].map((cuadro) => ({ key: 'tigre_sentado', frame: cuadro })),
        frameRate: 6,
        repeat: -1,
      });
      this.anims.create({
        key: 'tigre_andar',
        frames: [0, 1].map((cuadro) => ({ key: 'tigre_caminando', frame: cuadro })),
        frameRate: 6,
        repeat: -1,
      });
    }
    this.tigre = this.add.sprite(posicion.x, pies, 'tigre_sentado', 0)
      .setOrigin(0.5, 1)
      .setDepth(pies)
      .play('tigre_fuego');

    // Bloquea el paso como un árbol: un cuerpo fijo en la parte baja de la figura
    this.cuerpoTigre = this.add.zone(posicion.x, pies - 7, 26, 14);
    this.physics.add.existing(this.cuerpoTigre, true);
    this.colisionTigre = this.physics.add.collider(this.pacbel, this.cuerpoTigre);

    // Pista mínima para hablar, solo la primera vez
    this.pistaHablar = new TextoPixel(this, posicion.x, pies - 36, 'E', { color: 0xf3e6c8, origenX: 0.5, origenY: 1 })
      .setDepth(PROFUNDIDAD_INTERFAZ)
      .setAlpha(0)
      .setVisible(false);
    this.tigrePartiendo = false;
  }

  // ¿Está el Pacbel cerca del Tigre y mirándolo?
  puedeHablarConTigre() {
    if (!this.tigre || this.tigrePartiendo || conversacionTerminada('tigre')) return false;
    const pies = this.pacbel.body.center;
    const dx = this.cuerpoTigre.x - pies.x;
    const dy = this.cuerpoTigre.y - pies.y;
    const distancia = Math.hypot(dx, dy);
    if (distancia > DISTANCIA_PARA_HABLAR) return false;
    const mirada = VECTOR_DIRECCION[this.direccion];
    return (dx * mirada.x + dy * mirada.y) / distancia > 0.4;
  }

  hablarConTigre() {
    this.enConversacion = true;
    this.pacbel.setVelocity(0, 0);
    this.ocultarPista(true);
    // Si la ayuda de controles sigue en pantalla, se retira para no quedar detrás de la caja
    this.tiempoCaminando = TIEMPO_PARA_OCULTAR_AYUDA;
    this.contarTiempoCaminando(0);
    this.scene.launch('Dialogo', {
      dialogo: 'tigre',
      alTerminar: () => {
        marcarConversacion('tigre');
        this.enConversacion = false;
        this.despedirTigre();
      },
    });
  }

  // El Tigre se levanta, camina hacia el Este y se desvanece entre los árboles
  despedirTigre() {
    this.tigrePartiendo = true;
    // Su claro queda libre
    this.physics.world.removeCollider(this.colisionTigre);
    this.cuerpoTigre.destroy();
    this.time.delayedCall(700, () => {
      // Primero se detiene el parpadeo del resplandor (si no, cancelaría el desplazamiento)
      this.tweens.killTweensOf(this.resplandor);
      this.tigre.play('tigre_andar');
      this.tweens.add({
        targets: [this.tigre, this.resplandor],
        x: '+=64',
        duration: 3200,
      });
      this.tweens.add({
        targets: this.tigre,
        alpha: 0,
        delay: 1400,
        duration: 1800,
      });
      this.tweens.add({
        targets: this.resplandor,
        alpha: 0,
        delay: 1000,
        duration: 2200,
        onComplete: () => {
          this.tigre.destroy();
          this.resplandor.destroy();
          this.tigre = null;
          this.resplandor = null;
        },
      });
    });
  }

  // La pista "E" aparece y desaparece con suavidad
  mostrarPista() {
    if (this.pistaVisible) return;
    this.pistaVisible = true;
    this.tweens.killTweensOf(this.pistaHablar);
    this.pistaHablar.setVisible(true);
    this.tweens.add({ targets: this.pistaHablar, alpha: 0.8, duration: 250 });
  }

  ocultarPista(paraSiempre = false) {
    if (!this.pistaHablar) return;
    if (paraSiempre) {
      this.pistaHablar.destroy();
      this.pistaHablar = null;
      return;
    }
    if (!this.pistaVisible) return;
    this.pistaVisible = false;
    this.tweens.killTweensOf(this.pistaHablar);
    this.tweens.add({
      targets: this.pistaHablar,
      alpha: 0,
      duration: 250,
      onComplete: () => this.pistaHablar?.setVisible(false),
    });
  }

  // ---------- Controles y textos ----------

  crearControles() {
    const teclas = Phaser.Input.Keyboard.KeyCodes;
    this.flechas = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      arriba: teclas.W,
      izquierda: teclas.A,
      abajo: teclas.S,
      derecha: teclas.D,
    });
    // Teclas para hablar: E, Espacio o Enter
    this.teclasAccion = Object.values(this.input.keyboard.addKeys({
      e: teclas.E,
      espacio: teclas.SPACE,
      enter: teclas.ENTER,
    }));
  }

  crearTextos() {
    const { width, height } = this.scale;

    // Ayuda de controles, abajo y pequeña; se oculta tras unos segundos caminando
    this.ayuda = new TextoPixel(this, width / 2, height - 6, 'Flechas o WASD para caminar', {
      color: 0xe8e6df, origenX: 0.5, origenY: 1,
    })
      .setScrollFactor(0, 0, true)
      .setAlpha(0.85)
      .setDepth(PROFUNDIDAD_INTERFAZ);
    this.tiempoCaminando = 0;

    // Versión, en la esquina superior derecha, discreta
    new TextoPixel(this, width - 4, 3, this.registry.get('version'), { color: 0xc8c6bf, origenX: 1 })
      .setScrollFactor(0, 0, true)
      .setAlpha(0.5)
      .setDepth(PROFUNDIDAD_INTERFAZ);
  }

  update(tiempo, delta) {
    // Las teclas de acción se leen siempre, para que una pulsación hecha durante
    // la conversación no se quede guardada y dispare otra acción al terminar
    const accion = this.teclasAccion.map((tecla) => Phaser.Input.Keyboard.JustDown(tecla)).some(Boolean);

    if (this.enConversacion) {
      // Durante la conversación el Pacbel no se mueve
      this.pacbel.setVelocity(0, 0);
      return;
    }

    this.moverPacbel(delta);

    // Hablar con el Tigre
    if (this.pistaHablar !== undefined) {
      const puedeHablar = this.puedeHablarConTigre();
      if (puedeHablar && accion) this.hablarConTigre();
      else if (puedeHablar) this.mostrarPista();
      else this.ocultarPista();
    }
  }

  moverPacbel(delta) {
    // Dirección pedida por el jugador (-1, 0 o 1 en cada eje)
    const izquierda = this.flechas.left.isDown || this.wasd.izquierda.isDown;
    const derecha = this.flechas.right.isDown || this.wasd.derecha.isDown;
    const arriba = this.flechas.up.isDown || this.wasd.arriba.isDown;
    const abajo = this.flechas.down.isDown || this.wasd.abajo.isDown;
    const dx = (derecha ? 1 : 0) - (izquierda ? 1 : 0);
    const dy = (abajo ? 1 : 0) - (arriba ? 1 : 0);

    if (dx !== 0 || dy !== 0) {
      // Normalizar: en diagonal va a la misma velocidad que en línea recta
      const largo = Math.hypot(dx, dy);
      this.pacbel.setVelocity((dx / largo) * VELOCIDAD, (dy / largo) * VELOCIDAD);
      this.actualizarDireccion(dx, dy);
      this.contarTiempoCaminando(delta);
    } else {
      // Al soltar las teclas se detiene en el acto, sin deslizarse
      this.pacbel.setVelocity(0, 0);
    }

    // La sombra acompaña los pies, y lo que está más abajo se dibuja delante
    this.sombra.setPosition(this.pacbel.x, this.pacbel.y + 14);
    this.pacbel.setDepth(this.pacbel.y + 16);
    this.sombra.setDepth(this.pacbel.depth - 1);
  }

  // El Pacbel mira hacia la última dirección en que caminó
  actualizarDireccion(dx, dy) {
    let direccion = this.direccion;
    if (dx !== 0) direccion = dx < 0 ? 'izquierda' : 'derecha';
    else if (dy !== 0) direccion = dy < 0 ? 'arriba' : 'abajo';

    if (direccion !== this.direccion) {
      this.direccion = direccion;
      this.pacbel.setTexture(`arastor_${direccion}`);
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
