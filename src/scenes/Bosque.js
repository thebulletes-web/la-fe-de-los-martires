// Escena Bosque: el Pacbel camina por el pequeño bosque del prólogo
// y encuentra al gran Tigre rojo en la frontera Este.
//
// Orden de dibujo: el suelo abajo; encima, todo lo que está de pie (árboles,
// decorados, el Pacbel, el Tigre) ordenado por su base: lo que toca el suelo
// más abajo en pantalla se dibuja delante. Así la copa de un árbol tapa al
// Pacbel cuando pasa por detrás, y esa copa se vuelve semitransparente.

import { MAPA_BOSQUE } from '../../data/bosque.js';
import { BALDOSA } from '../medidas.js';
import { elegirBaldosas, indicesAgua } from '../suelo.js';
import { repartirBosque } from '../vegetacion.js';
import { Pacbel, VECTOR_DIRECCION } from '../pacbel.js';
import { TextoPixel } from '../fuente.js';
import { conversacionTerminada, marcarConversacion } from '../estado.js';

// Tiempo caminando (en milisegundos) antes de ocultar la ayuda de controles
const TIEMPO_PARA_OCULTAR_AYUDA = 3000;

// Cuánto se acerca la cámara al Pacbel en cada fotograma (0 a 1: más bajo = más suave)
const SUAVIDAD_CAMARA = 0.1;

// Distancia máxima (en píxeles, de pies a pies) para poder hablar con alguien
const DISTANCIA_PARA_HABLAR = 30;

// Transparencia de una copa que tapa al Pacbel (0 invisible, 1 opaca) y rapidez del cambio
const ALFA_COPA = 0.45;
const RAPIDEZ_ALFA = 10;

// El Tigre: ritmo del fuego, pausas entre movimientos de cola y entre parpadeos (ms)
const CUADROS_POR_SEGUNDO_FUEGO = 8;
const PAUSAS_COLA = [3800, 6200, 4600];
const PAUSAS_PARPADEO_TIGRE = [2900, 4300, 3600];
const DURACION_PARPADEO_TIGRE = 140;
// Dónde va la cola respecto a la esquina del Tigre sentado (32×32)
const POSICION_COLA = { x: 23, y: 14 };

// Capas de dibujo
const PROFUNDIDAD_SUELO_DECORADO = 0.5;   // raíces: sobre el suelo, bajo todo lo demás
const PROFUNDIDAD_RESPLANDOR = 5000;
const PROFUNDIDAD_INTERFAZ = 10000;

export class Bosque extends Phaser.Scene {
  constructor() {
    super('Bosque');
  }

  create() {
    const bosque = repartirBosque(MAPA_BOSQUE);
    const anchoPx = bosque.ancho * BALDOSA;
    const altoPx = bosque.alto * BALDOSA;

    const choques = this.construirSuelo(bosque);
    const inicio = bosque.inicio ?? { x: anchoPx / 2, y: altoPx / 2 };
    this.pacbel = new Pacbel(this, inicio.x, inicio.y + 6);
    this.colocarCosas(bosque.cosas);
    if (bosque.tigre) this.crearTigre(bosque.tigre);

    // El agua y el bosque espeso bloquean como baldosas; los troncos y decorados, con su caja
    this.physics.add.collider(this.pacbel.figura, choques);
    this.physics.add.collider(this.pacbel.figura, this.obstaculos);
    this.physics.world.setBounds(0, 0, anchoPx, altoPx);

    // La cámara sigue al Pacbel con suavidad y nunca sale del mapa
    const camara = this.cameras.main;
    camara.setBounds(0, 0, anchoPx, altoPx);
    camara.startFollow(this.pacbel.figura, true, SUAVIDAD_CAMARA, SUAVIDAD_CAMARA, 0, 12);
    camara.centerOn(this.pacbel.figura.x, this.pacbel.figura.y - 12);

    this.crearControles();
    this.crearTextos();
    this.enConversacion = false;
  }

  // Suelo visible (hierba, sendero, lago) y una capa invisible con lo que bloquea
  construirSuelo(bosque) {
    const datos = elegirBaldosas(bosque.ancho, bosque.alto, bosque.tipoSuelo);
    const mapa = this.make.tilemap({ data: datos, tileWidth: BALDOSA, tileHeight: BALDOSA });
    const tileset = mapa.addTilesetImage('suelo_bosque', 'suelo_bosque', BALDOSA, BALDOSA, 0, 0);
    const suelo = mapa.createLayer(0, tileset, 0, 0).setDepth(0);
    suelo.setCollision(indicesAgua());

    // Capa invisible: las casillas de bosque espeso bloquean enteras
    const capaBosque = mapa.createBlankLayer('bosque_espeso', tileset, 0, 0, bosque.ancho, bosque.alto);
    for (const [x, y] of bosque.bloqueadas) capaBosque.putTileAt(0, x, y);
    capaBosque.setCollision(0).setVisible(false);

    return [suelo, capaBosque];
  }

  // Árboles, decorados, flores y matas, ordenados por su base
  colocarCosas(cosas) {
    this.obstaculos = this.physics.add.staticGroup();
    this.copas = [];
    for (const c of cosas) {
      const imagen = this.add.image(c.x, c.y, c.textura, c.cuadro)
        .setOrigin(c.origenX, c.origenY)
        .setDepth(c.plano ? PROFUNDIDAD_SUELO_DECORADO : c.y)
        .setFlipX(Boolean(c.espejo));
      if (c.choque) {
        const caja = this.add.zone(c.choque.x, c.choque.y, c.choque.ancho, c.choque.alto);
        this.obstaculos.add(caja);
      }
      if (c.copa) this.copas.push({ imagen, base: c.y, ...c.copa, alfa: 1 });
    }
    this.obstaculos.refresh();
  }

  // Vuelve semitransparente la copa que tapa al Pacbel
  aclararCopas(delta) {
    const pies = this.pacbel.pies;
    // Zona del cuerpo del Pacbel (16×28 sobre los pies)
    const izquierda = pies.x - 6;
    const derecha = pies.x + 6;
    const arriba = pies.y - 28;
    const abajo = pies.y - 2;
    const paso = Math.min(1, (delta / 1000) * RAPIDEZ_ALFA);
    for (const copa of this.copas) {
      const tapa = copa.base > pies.y
        && copa.izquierda < derecha && copa.derecha > izquierda
        && copa.arriba < abajo && copa.abajo > arriba;
      const objetivo = tapa ? ALFA_COPA : 1;
      if (copa.alfa === objetivo) continue;
      copa.alfa += (objetivo - copa.alfa) * paso;
      if (Math.abs(copa.alfa - objetivo) < 0.02) copa.alfa = objetivo;
      copa.imagen.setAlpha(copa.alfa);
    }
  }

  // ---------- El Tigre ----------

  crearTigre(posicion) {
    // Sus patas quedan en el borde inferior de la casilla marcada con G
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

    if (!this.anims.exists('tigre_fuego')) {
      // La melena arde: cuatro cuadros
      this.anims.create({
        key: 'tigre_fuego',
        frames: this.anims.generateFrameNumbers('tigre_sentado', { start: 0, end: 3 }),
        frameRate: CUADROS_POR_SEGUNDO_FUEGO,
        repeat: -1,
      });
      // Camina hacia el Este: cuatro cuadros
      this.anims.create({
        key: 'tigre_andar',
        frames: this.anims.generateFrameNumbers('tigre_caminando', { start: 0, end: 3 }),
        frameRate: 8,
        repeat: -1,
      });
      // Movimiento de cola: alzada, sacudida, alzada y vuelta al reposo
      this.anims.create({
        key: 'tigre_coletazo',
        frames: [1, 2, 1, 2, 1, 0].map((cuadro) => ({ key: 'tigre_cola', frame: cuadro })),
        frameRate: 7,
      });
    }

    this.tigre = this.add.sprite(posicion.x, pies, 'tigre_sentado', 0)
      .setOrigin(0.5, 1)
      .setDepth(pies)
      .play('tigre_fuego');
    const esquinaX = posicion.x - 16;
    const esquinaY = pies - 32;
    this.colaTigre = this.add.sprite(esquinaX + POSICION_COLA.x, esquinaY + POSICION_COLA.y, 'tigre_cola', 0)
      .setOrigin(0, 0)
      .setDepth(pies - 0.1);
    this.parpadoTigre = this.add.image(esquinaX, esquinaY, 'tigre_parpado')
      .setOrigin(0, 0)
      .setDepth(pies + 0.1)
      .setVisible(false);
    this.programarCola(0);
    this.programarParpadeoTigre(0);

    // Bloquea el paso como un árbol: un cuerpo fijo en la parte baja de la figura
    this.cuerpoTigre = this.add.zone(posicion.x, pies - 6, 24, 12);
    this.physics.add.existing(this.cuerpoTigre, true);
    this.colisionTigre = this.physics.add.collider(this.pacbel.figura, this.cuerpoTigre);

    // Pista mínima para hablar, solo la primera vez
    this.pistaHablar = new TextoPixel(this, posicion.x, pies - 38, 'E', { color: 0xf3e6c8, origenX: 0.5, origenY: 1 })
      .setDepth(PROFUNDIDAD_INTERFAZ)
      .setAlpha(0)
      .setVisible(false);
    this.tigrePartiendo = false;
  }

  // De vez en cuando, la cola se mueve
  programarCola(numero) {
    this.temporizadorCola = this.time.delayedCall(PAUSAS_COLA[numero % PAUSAS_COLA.length], () => {
      if (!this.colaTigre?.visible) return;
      this.colaTigre.play('tigre_coletazo');
      this.programarCola(numero + 1);
    });
  }

  // Parpadea cada pocos segundos
  programarParpadeoTigre(numero) {
    this.temporizadorParpadeo = this.time.delayedCall(PAUSAS_PARPADEO_TIGRE[numero % PAUSAS_PARPADEO_TIGRE.length], () => {
      if (!this.parpadoTigre || this.tigrePartiendo) return;
      this.parpadoTigre.setVisible(true);
      this.time.delayedCall(DURACION_PARPADEO_TIGRE, () => this.parpadoTigre?.setVisible(false));
      this.programarParpadeoTigre(numero + 1);
    });
  }

  // ¿Está el Pacbel cerca del Tigre y mirándolo?
  puedeHablarConTigre() {
    if (!this.tigre || this.tigrePartiendo || conversacionTerminada('tigre')) return false;
    const pies = this.pacbel.pies;
    const dx = this.cuerpoTigre.x - pies.x;
    const dy = this.cuerpoTigre.y - pies.y;
    const distancia = Math.hypot(dx, dy);
    if (distancia > DISTANCIA_PARA_HABLAR) return false;
    const mirada = VECTOR_DIRECCION[this.pacbel.direccion];
    return (dx * mirada.x + dy * mirada.y) / distancia > 0.4;
  }

  hablarConTigre() {
    this.enConversacion = true;
    this.pacbel.detener();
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
      // De pie: la cola y los párpados sueltos ya no hacen falta
      this.colaTigre.destroy();
      this.colaTigre = null;
      this.parpadoTigre.destroy();
      this.parpadoTigre = null;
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
    this.ayuda = this.textoInterfaz(width / 2, height - 6, 'Flechas o WASD para caminar', 0xe8e6df, 0.5, 1, 0.9);
    this.tiempoCaminando = 0;

    // Versión, en la esquina superior derecha, discreta
    this.textoInterfaz(width - 4, 3, this.registry.get('version'), 0xd8d6cf, 1, 0, 0.75);
  }

  // Texto fijo en pantalla con una sombra oscura de 1 píxel debajo, para que se lea
  // sobre cualquier fondo (también sobre las copas claras). Devuelve [sombra, texto].
  textoInterfaz(x, y, texto, color, origenX, origenY, alfa) {
    return [[0, 1, 0x141b1b], [0, 0, color]].map(([dx, dy, tono]) => new TextoPixel(this, x + dx, y + dy, texto, { color: tono, origenX, origenY })
      .setScrollFactor(0, 0, true)
      .setAlpha(alfa)
      .setDepth(PROFUNDIDAD_INTERFAZ));
  }

  update(tiempo, delta) {
    // Las teclas de acción se leen siempre, para que una pulsación hecha durante
    // la conversación no se quede guardada y dispare otra acción al terminar
    const accion = this.teclasAccion.map((tecla) => Phaser.Input.Keyboard.JustDown(tecla)).some(Boolean);
    // Un tropiezo del navegador no debe convertirse en un salto enorme
    const dt = Math.min(delta, 50);

    if (this.enConversacion) {
      // Durante la conversación el Pacbel no camina, pero sigue respirando
      this.pacbel.actualizar(0, 0, dt);
      this.pacbel.detener();
    } else {
      this.moverPacbel(dt);
      // Hablar con el Tigre
      if (this.pistaHablar !== undefined) {
        const puedeHablar = this.puedeHablarConTigre();
        if (puedeHablar && accion) this.hablarConTigre();
        else if (puedeHablar) this.mostrarPista();
        else this.ocultarPista();
      }
    }
    this.aclararCopas(dt);
  }

  moverPacbel(dt) {
    // Dirección pedida por el jugador (-1, 0 o 1 en cada eje)
    const izquierda = this.flechas.left.isDown || this.wasd.izquierda.isDown;
    const derecha = this.flechas.right.isDown || this.wasd.derecha.isDown;
    const arriba = this.flechas.up.isDown || this.wasd.arriba.isDown;
    const abajo = this.flechas.down.isDown || this.wasd.abajo.isDown;
    const dx = (derecha ? 1 : 0) - (izquierda ? 1 : 0);
    const dy = (abajo ? 1 : 0) - (arriba ? 1 : 0);
    this.pacbel.actualizar(dx, dy, dt);
    if (dx !== 0 || dy !== 0) this.contarTiempoCaminando(dt);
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
        onComplete: () => ayuda.forEach((parte) => parte.destroy()),
      });
    }
  }
}
