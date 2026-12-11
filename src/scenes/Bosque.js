// Escena Bosque: el Bosque de la Frontera Este, visto de lado.
//
// El Pacbel lo recorre de Oeste a Este: un camino bajo junto al lago y otro alto
// sobre raíces y rocas, que se separan y se vuelven a unir, hasta un claro amplio
// al Este (donde en P4b estará el Tigre).
//
// Orden de dibujo, de atrás hacia delante:
//   capas del fondo (data/capas.js) · suelo y decorados (data/bosque.js) · el Pacbel ·
//   agua del lago · primer plano semitransparente.
//
// Dos cámaras miran lo mismo a la vez:
// - la del mundo, con el filtro de color de la noche (src/ambiente.js);
// - la de encima, sin filtro: luces (rayos de luna, halos), luciérnagas, niebla y
//   textos. Así las luces conservan su color y los textos se leen siempre igual.
//   La caja de diálogo es otra escena y tampoco lleva filtro.

import { ANCHO, ALTO } from '../../data/pantalla.js';
import { AMBIENTE } from '../../data/ambiente.js';
import { MOVIMIENTO } from '../../data/movimiento.js';
import { Escenario } from '../escenario.js';
import { Fondo } from '../fondo.js';
import { Pacbel } from '../pacbel.js';
import { Controles } from '../controles.js';
import { TextoPixel } from '../fuente.js';
import { Ambiente } from '../ambiente.js';
import { Luces } from '../luces.js';
import { Particulas } from '../particulas.js';
import { Sonido } from '../sonido.js';

const M = MOVIMIENTO;

// Tiempo moviéndose (ms) antes de ocultar la ayuda de controles
const TIEMPO_PARA_OCULTAR_AYUDA = 4000;
const PROFUNDIDAD_INTERFAZ = 10000;

// Distancia máxima (px, de pies a pies) para poder hablar con alguien
const DISTANCIA_PARA_HABLAR = 30;

export class Bosque extends Phaser.Scene {
  constructor() {
    super('Bosque');
  }

  create() {
    const E = new Escenario();
    this.escenario = E;
    this.prepararCamaras();
    this.camaraYMaxima = E.altoPx - ALTO;

    this.fondo = new Fondo(this, this.camaraYMaxima);
    E.dibujar(this);

    const inicio = E.inicio ?? { x: 40, y: E.altoPx / 2 };
    this.pacbel = new Pacbel(this, E, inicio.x, E.superficieDebajo(inicio.x, inicio.y - 16));

    // La noche: luces y partículas
    const encima = (objeto) => this.ponerEncima(objeto);
    this.luces = new Luces(this, E, encima);
    this.particulas = new Particulas(this, E, this.luces.claros, encima);

    // Sonido: empieza con la primera tecla
    this.sonido = new Sonido(this, 'bosque', E.agua);
    this.pacbel.alPisar = (material) => this.sonido.paso(material);
    this.pacbel.alAterrizar = (material) => this.sonido.aterrizaje(material);
    this.pacbel.alPolvo = (tipo, x, y, dir) => this.particulas.polvo(tipo, x, y, dir);

    this.controles = new Controles(this);

    // Personajes con los que se puede hablar: { x, y, dialogo }. En esta versión no hay
    // ninguno; en P4b el Tigre esperará en la casilla T de data/bosque.js.
    this.conversaciones = [];
    this.enConversacion = false;

    // Cámara: empieza centrada en el Pacbel
    this.adelanto = 0;
    this.sueloCamara = this.pacbel.y;
    this.camara = { x: 0, y: 0 };
    this.colocarCamara(0, true);

    // El tono de la noche, sobre la cámara del mundo
    this.ambiente = new Ambiente(this, this.cameras.main, AMBIENTE.noche);

    this.crearTextos();
  }

  // Cámara de encima (sin filtro). Todo lo que se crea va al mundo, salvo lo que se
  // pase a esta cámara con ponerEncima().
  prepararCamaras() {
    this.camaraEncima = this.cameras.add(0, 0, ANCHO, ALTO);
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

  // ---------- Cámara ----------
  // Sigue al Pacbel con suavidad y se adelanta un poco hacia donde mira. En vertical
  // solo se mueve cuando pisa suelo a otra altura (al subir al camino alto o bajar al
  // lago) o si se sale de la franja central. Nunca muestra nada fuera del escenario.

  colocarCamara(dt, deGolpe = false) {
    const p = this.pacbel.dibujado;
    const suave = (k) => (deGolpe ? 1 : 1 - (1 - k) ** (dt / (1000 / 60)));

    this.adelanto += (this.pacbel.mira * M.adelantoCamara - this.adelanto) * suave(0.04);
    const objetivoX = p.x + this.adelanto - ANCHO / 2;

    if (this.pacbel.enSuelo) this.sueloCamara = this.pacbel.y;
    let objetivoY = this.sueloCamara - ALTO * M.alturaPacbelEnPantalla;
    // Si se sale de la franja (una caída larga, un salto alto), la cámara lo sigue
    const [arriba, abajo] = M.franjaVertical;
    const enPantalla = p.y - this.camara.y;
    if (enPantalla > ALTO * abajo) objetivoY = Math.max(objetivoY, p.y - ALTO * abajo);
    if (enPantalla - 30 < ALTO * arriba) objetivoY = Math.min(objetivoY, p.y - 30 - ALTO * arriba);

    this.camara.x += (objetivoX - this.camara.x) * suave(M.suavidadCamara);
    this.camara.y += (objetivoY - this.camara.y) * suave(M.suavidadCamaraVertical);
    this.camara.x = Phaser.Math.Clamp(this.camara.x, 0, this.escenario.anchoPx - ANCHO);
    this.camara.y = Phaser.Math.Clamp(this.camara.y, 0, this.camaraYMaxima);

    const x = Math.round(this.camara.x);
    const y = Math.round(this.camara.y);
    for (const camara of [this.cameras.main, this.camaraEncima]) camara.setScroll(x, y);
  }

  // ---------- Conversaciones ----------

  hablar() {
    const pies = this.pacbel.pies;
    const cerca = this.conversaciones.find((c) => Math.hypot(c.x - pies.x, c.y - pies.y) < DISTANCIA_PARA_HABLAR);
    if (!cerca) return;
    this.enConversacion = true;
    this.scene.launch('Dialogo', {
      dialogo: cerca.dialogo,
      alTerminar: () => {
        this.enConversacion = false;
        cerca.alTerminar?.();
      },
    });
  }

  // ---------- Textos ----------

  crearTextos() {
    // Ayuda de controles, abajo y pequeña; se oculta tras unos segundos moviéndose
    this.ayuda = this.textoInterfaz(ANCHO / 2, ALTO - 5, 'Flechas: caminar · Shift: correr · Espacio: saltar · X: impulso', 0xe8e6df, 0.5, 1, 0.9);
    this.tiempoMoviendose = 0;
    // Versión, en la esquina superior derecha, discreta
    this.textoInterfaz(ANCHO - 4, 3, this.registry.get('version'), 0xd8d6cf, 1, 0, 0.75);
  }

  // Texto fijo en pantalla con una sombra oscura de 1 píxel debajo. Devuelve [sombra, texto].
  textoInterfaz(x, y, texto, color, origenX, origenY, alfa) {
    return [[0, 1, 0x101519], [0, 0, color]].map(([dx, dy, tono]) => this.ponerEncima(new TextoPixel(this, x + dx, y + dy, texto, { color: tono, origenX, origenY })
      .setScrollFactor(0, 0, true)
      .setAlpha(alfa)
      .setDepth(PROFUNDIDAD_INTERFAZ)));
  }

  ocultarAyuda(dt) {
    if (!this.ayuda) return;
    this.tiempoMoviendose += dt;
    if (this.tiempoMoviendose < TIEMPO_PARA_OCULTAR_AYUDA) return;
    const ayuda = this.ayuda;
    this.ayuda = null;
    this.tweens.add({ targets: ayuda, alpha: 0, duration: 800, onComplete: () => ayuda.forEach((parte) => parte.destroy()) });
  }

  // ---------- Cada fotograma ----------

  update(tiempo, delta) {
    // Un tropiezo del navegador no debe convertirse en un salto enorme
    const dt = Math.min(delta, 50);
    const c = this.controles.actualizar();
    const recien = this.controles.recien;

    if (this.enConversacion) {
      // Durante la conversación el Pacbel no se mueve, pero sigue respirando
      this.pacbel.actualizar(dt, { eje: 0, correr: false, saltar: false }, {});
    } else {
      this.pacbel.actualizar(dt, c, recien);
      if (recien.hablar) this.hablar();
      if (c.eje !== 0) this.ocultarAyuda(dt);
    }

    this.colocarCamara(dt);
    const vista = new Phaser.Geom.Rectangle(this.camara.x, this.camara.y, ANCHO, ALTO);
    this.fondo.actualizar(Math.round(this.camara.x), Math.round(this.camara.y), dt);
    this.luces.actualizar(dt, vista);
    this.particulas.actualizar(tiempo, dt, vista);
    this.sonido.actualizar(dt, this.pacbel.pies);
  }
}

