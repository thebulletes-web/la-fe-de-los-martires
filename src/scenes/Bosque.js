// Escena Bosque: el Pacbel camina por el pequeño bosque del prólogo
// y encuentra al gran Tigre rojo en la frontera Este.
//
// Orden de dibujo: el suelo abajo; encima, todo lo que está de pie (árboles,
// decorados, el Pacbel, el Tigre) ordenado por su base: lo que toca el suelo
// más abajo en pantalla se dibuja delante. Así la copa de un árbol tapa al
// Pacbel cuando pasa por detrás, y esa copa se vuelve semitransparente.
//
// Dos cámaras siguen al Pacbel a la vez:
// - la del mundo, con el filtro de color de la noche (src/ambiente.js);
// - la de encima, sin filtro: luces (claros de luna, fuego del Tigre, halos),
//   luciérnagas, niebla y textos. Así las luces conservan su color y los textos
//   se leen siempre igual. La caja de diálogo es otra escena y tampoco lleva filtro.

import { MAPA_BOSQUE } from '../../data/bosque.js';
import { BALDOSA } from '../medidas.js';
import { elegirBaldosas, indicesAgua } from '../suelo.js';
import { repartirBosque } from '../vegetacion.js';
import { Pacbel, VECTOR_DIRECCION } from '../pacbel.js';
import { TextoPixel } from '../fuente.js';
import { conversacionTerminada, marcarConversacion } from '../estado.js';
import { AMBIENTE } from '../../data/ambiente.js';
import { MOVIMIENTO } from '../../data/movimiento.js';
import { Ambiente } from '../ambiente.js';
import { Luces, partirArbol, mecerCopas } from '../luces.js';
import { Particulas } from '../particulas.js';
import { Tigre } from '../tigre.js';
import { Sonido } from '../sonido.js';

// Tiempo caminando (en milisegundos) antes de ocultar la ayuda de controles
const TIEMPO_PARA_OCULTAR_AYUDA = 3000;

// Cuánto se acerca la cámara al Pacbel en cada fotograma (0 a 1: más bajo = más suave)
const SUAVIDAD_CAMARA = 0.1;

// Distancia máxima (en píxeles, de pies a pies) para poder hablar con alguien
const DISTANCIA_PARA_HABLAR = 30;

// Transparencia de una copa que tapa al Pacbel (0 invisible, 1 opaca) y rapidez del cambio
const ALFA_COPA = 0.45;
const RAPIDEZ_ALFA = 10;

// Capas de dibujo
const PROFUNDIDAD_SUELO_DECORADO = 0.5;   // raíces: sobre el suelo, bajo todo lo demás
const PROFUNDIDAD_INTERFAZ = 10000;

export class Bosque extends Phaser.Scene {
  constructor() {
    super('Bosque');
  }

  create() {
    this.prepararCamaras();
    const bosque = repartirBosque(MAPA_BOSQUE);
    this.bosque = bosque;
    const anchoPx = bosque.ancho * BALDOSA;
    const altoPx = bosque.alto * BALDOSA;

    const choques = this.construirSuelo(bosque);
    const inicio = bosque.inicio ?? { x: anchoPx / 2, y: altoPx / 2 };
    this.pacbel = new Pacbel(this, inicio.x, inicio.y + 6);
    this.colocarCosas(bosque.cosas);
    if (bosque.tigre) this.crearTigre(bosque.tigre);

    // La noche: luces, movimiento del mundo y partículas
    const encima = (objeto) => this.ponerEncima(objeto);
    this.luces = new Luces(this, bosque, bosque.cosas, encima);
    this.particulas = new Particulas(this, bosque, this.luces.claros, this.copas, encima);

    // Sonido: empieza con la primera tecla
    this.sonido = new Sonido(this, 'bosque');
    this.pacbel.alPisar = (x, y) => this.sonido.paso(bosque.tipoSuelo(Math.floor(x / BALDOSA), Math.floor(y / BALDOSA)));

    // El agua y el bosque espeso bloquean como baldosas; los troncos y decorados, con su caja
    this.physics.add.collider(this.pacbel.figura, choques);
    this.physics.add.collider(this.pacbel.figura, this.obstaculos);
    this.physics.world.setBounds(0, 0, anchoPx, altoPx);

    // Las dos cámaras siguen al Pacbel con suavidad, igual, y nunca salen del mapa
    for (const camara of [this.cameras.main, this.camaraEncima]) {
      camara.setBounds(0, 0, anchoPx, altoPx);
      camara.startFollow(this.pacbel.figura, true, SUAVIDAD_CAMARA, SUAVIDAD_CAMARA, 0, 12);
      camara.centerOn(this.pacbel.figura.x, this.pacbel.figura.y - 12);
    }
    // El tono de la noche, sobre la cámara del mundo
    this.ambiente = new Ambiente(this, this.cameras.main, AMBIENTE.noche);

    this.crearControles();
    this.crearTextos();
    this.enConversacion = false;
  }

  // Cámara de encima (sin filtro). Todo lo que se crea va al mundo, salvo lo que se
  // pase a esta cámara con ponerEncima().
  prepararCamaras() {
    const { width, height } = this.scale;
    this.camaraEncima = this.cameras.add(0, 0, width, height);
    this.events.on('addedtoscene', (objeto) => {
      if (!objeto.encima) objeto.cameraFilter |= this.camaraEncima.id;
    });
  }

  ponerEncima(objeto) {
    objeto.encima = true;
    objeto.cameraFilter = this.cameras.main.id;
    for (const hijo of objeto.list ?? []) this.ponerEncima(hijo);
    return objeto;
  }

  // Cambia poco a poco el tono de la noche (brillo, saturación, tinte; ver
  // data/ambiente.js) en "duracion" milisegundos. Para el Silencio; aún no se usa.
  cambiarAmbiente(valores, duracion) {
    this.ambiente.cambiar(valores, duracion);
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
    this.arboles = [];
    for (const c of cosas) {
      const imagen = this.add.image(c.x, c.y, c.textura, c.cuadro)
        .setOrigin(c.origenX, c.origenY)
        .setDepth(c.plano ? PROFUNDIDAD_SUELO_DECORADO : c.y)
        .setFlipX(Boolean(c.espejo));
      if (c.choque) {
        const caja = this.add.zone(c.choque.x, c.choque.y, c.choque.ancho, c.choque.alto);
        this.obstaculos.add(caja);
      }
      if (c.copa) {
        // La copa y el tronco por separado: la copa se mece
        const arbol = partirArbol(this, c, imagen);
        this.arboles.push(arbol);
        this.copas.push({ imagenes: [arbol.copa, arbol.tronco], base: c.y, ...c.copa, alfa: 1 });
      }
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
      for (const imagen of copa.imagenes) imagen.setAlpha(copa.alfa);
    }
  }

  // ---------- El Tigre ----------

  crearTigre(posicion) {
    // Sus patas quedan en el borde inferior de la casilla marcada con G
    const pies = posicion.y + BALDOSA / 2;
    this.tigre = new Tigre(this, posicion.x, pies, (objeto) => this.ponerEncima(objeto));

    // Bloquea el paso como un árbol: un cuerpo fijo en la parte baja de la figura
    this.cuerpoTigre = this.add.zone(posicion.x, pies - 6, 24, 12);
    this.physics.add.existing(this.cuerpoTigre, true);
    this.colisionTigre = this.physics.add.collider(this.pacbel.figura, this.cuerpoTigre);

    // Pista mínima para hablar, solo la primera vez
    this.pistaHablar = this.ponerEncima(new TextoPixel(this, posicion.x, pies - 38, 'E', { color: 0xf3e6c8, origenX: 0.5, origenY: 1 })
      .setDepth(PROFUNDIDAD_INTERFAZ)
      .setAlpha(0)
      .setVisible(false));
  }

  // ¿Está el Pacbel cerca del Tigre y mirándolo?
  puedeHablarConTigre() {
    if (!this.tigre || this.tigre.partiendo || conversacionTerminada('tigre')) return false;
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
    // Su claro queda libre
    this.physics.world.removeCollider(this.colisionTigre);
    this.cuerpoTigre.destroy();
    this.tigre.partir();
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
    return [[0, 1, 0x141b1b], [0, 0, color]].map(([dx, dy, tono]) => this.ponerEncima(new TextoPixel(this, x + dx, y + dy, texto, { color: tono, origenX, origenY })
      .setScrollFactor(0, 0, true)
      .setAlpha(alfa)
      .setDepth(PROFUNDIDAD_INTERFAZ)));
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
    this.animarNoche(tiempo, dt);
  }

  // Tigre, luces, copas, partículas y sonido
  animarNoche(tiempo, dt) {
    const vista = this.cameras.main.worldView;
    const pies = this.pacbel.pies;
    const tigre = this.tigre && !this.tigre.terminado ? this.tigre : null;

    if (tigre) tigre.actualizar(dt, pies);
    // Quieto cerca del Tigre, el Pacbel vuelve la cabeza hacia él
    const cercaTigre = tigre && !tigre.partiendo && Math.hypot(tigre.x - pies.x, tigre.pies - pies.y) < MOVIMIENTO.distanciaMirarTigre;
    this.pacbel.mirarA = cercaTigre ? { x: tigre.x, y: tigre.pies - 6 } : null;

    this.luces.actualizar(dt, vista);
    mecerCopas(this.arboles, tiempo, vista);
    this.particulas.actualizar(tiempo, dt, vista);

    // El fuego suena más fuerte cuanto más cerca está el Pacbel
    let nivelFuego = 0;
    if (tigre) {
      const cercania = Math.max(0, 1 - Math.hypot(tigre.x - pies.x, tigre.pies - pies.y) / AMBIENTE.sonido.distanciaFuego);
      nivelFuego = cercania ** 1.6 * tigre.intensidad;
    }
    this.sonido.fuego(nivelFuego);
    this.sonido.actualizar(dt);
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
