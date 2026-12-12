// Escena Bosque: el Bosque de la Frontera Este, visto de lado.
//
// El Pacbel lo recorre de Oeste a Este: un camino bajo junto al lago y otro alto
// sobre raíces y rocas, que se separan y se vuelven a unir, hasta un claro amplio
// al Este, donde espera el Tigre (letra T de data/bosque.js).
//
// El encuentro con el Tigre es una prueba, sin combate:
// - Prudencia: si el Pacbel corre o hace el impulso cerca, el Tigre se incorpora y
//   gruñe; hay que alejarse un poco y volver caminando.
// - Calma: sentarse frente a él (flecha abajo) o hablarle de pie (E) empieza la
//   conversación de data/dialogos/tigre.ink; cuál de las dos fue, se guarda.
// - Al terminar, el Tigre se va hacia el Este y deja una brasa de su melena.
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
import { SILENCIO } from '../../data/silencio.js';
import { Escenario } from '../escenario.js';
import { Fondo } from '../fondo.js';
import { Pacbel } from '../pacbel.js';
import { Controles } from '../controles.js';
import { TextoPixel } from '../fuente.js';
import { Ambiente } from '../ambiente.js';
import { Luces } from '../luces.js';
import { Particulas } from '../particulas.js';
import { Sonido } from '../sonido.js';
import { crearAnimaciones, Tigre } from '../tigre.js';
import { TIGRE } from '../../data/tigre.js';
import { estado, conversacionTerminada, marcarConversacion, tieneObjeto, guardarObjeto, marcarEscenaVista } from '../estado.js';
import { PROFUNDIDAD } from '../escenario.js';
import { INTERACCIONES } from '../../data/interacciones.js';
import { ZonaInteraccion } from '../interaccion.js';
import { Vida } from '../vida.js';
import { Silencio } from '../silencio.js';

const M = MOVIMIENTO;

// Tiempo moviéndose (ms) antes de ocultar la ayuda de controles
const TIEMPO_PARA_OCULTAR_AYUDA = 4000;
const PROFUNDIDAD_INTERFAZ = 10000;

// Nombre del objeto que deja el Tigre (provisional; en P7 abrirá una entrada de las Crónicas)
const OBJETO_BRASA = 'brasa_de_su_melena';

export class Bosque extends Phaser.Scene {
  constructor() {
    super('Bosque');
  }

  create() {
    crearAnimaciones(this);
    this.accesoPruebaColina = new URLSearchParams(location.search).has('colina');
    if (this.accesoPruebaColina) estado.conversaciones.add('tigre');
    const E = new Escenario();
    E.colinaAbierta = conversacionTerminada('tigre');
    this.escenario = E;
    this.prepararCamaras();
    this.camaraYMaxima = E.altoPx - ALTO;

    this.fondo = new Fondo(this, this.camaraYMaxima);
    E.dibujar(this);

    const inicio = this.accesoPruebaColina && E.inicioColina ? E.inicioColina : E.inicio ?? { x: 40, y: E.altoPx / 2 };
    this.pacbel = new Pacbel(this, E, inicio.x, E.superficieDebajo(inicio.x, inicio.y - 16));
    this.vida = new Vida(this, E, this.pacbel);

    // La noche: luces y partículas
    const encima = (objeto) => this.ponerEncima(objeto);
    this.luces = new Luces(this, E, encima);
    this.particulas = new Particulas(this, E, this.luces.claros, this.pacbel, encima);

    // Sonido: empieza con la primera tecla
    this.sonido = new Sonido(this, 'bosque', E.agua);
    // En el agua del lago, cada paso deja ondas en la superficie (a la altura de las rodillas)
    const ondas = (material, x, y) => { if (material === 'agua') this.particulas.polvo('onda', x, E.superficieAgua(x, y), 1); };
    this.pacbel.alPisar = (material, x, y) => { this.sonido.paso(material); ondas(material, x, y); };
    this.pacbel.alAterrizar = (material, x, y) => { this.sonido.aterrizaje(material); ondas(material, x, y); };
    this.pacbel.alPolvo = (tipo, x, y, dir) => this.particulas.polvo(tipo, x, y, dir);

    this.controles = new Controles(this);

    this.enConversacion = false;
    this.zonaTigre = new ZonaInteraccion(INTERACCIONES.tigre);
    this.yendoAHablar = null;

    // El Tigre, sentado en la casilla T, si el Pacbel aún no habló con él
    this.tigre = null;
    this.brasa = null;
    if (E.tigre) {
      const suelo = E.superficieDebajo(E.tigre.x, E.tigre.y - 16);
      this.lugarTigre = { x: E.tigre.x, y: suelo };
      if (!conversacionTerminada('tigre')) this.tigre = new Tigre(this, E.tigre.x, suelo, encima);
      else if (!tieneObjeto(OBJETO_BRASA)) this.crearBrasa();
    }
    this.esperaDialogo = null;

    // Cámara: empieza centrada en el Pacbel
    this.adelanto = 0;
    this.sueloCamara = this.pacbel.y;
    this.camara = { x: 0, y: 0 };
    this.colocarCamara(0, true);

    // El tono de la noche, sobre la cámara del mundo
    this.ambiente = new Ambiente(this, this.cameras.main, AMBIENTE.noche);
    this.silencio = new Silencio(this, {
      escenario: E,
      pacbel: this.pacbel,
      ambiente: this.ambiente,
      sonido: this.sonido,
      particulas: this.particulas,
      luces: this.luces,
      cambiarAmbiente: (valores, duracion) => this.cambiarAmbiente(valores, duracion),
    });
    this.crearLuzBrasa();
    this.cinematicaColina = null;
    this.tigreRescate = null;
    this.rescate = null;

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
  // data/ambiente.js) en "duracion" milisegundos.
  cambiarAmbiente(valores, duracion) {
    this.fondo.cambiarAmbiente(valores, duracion);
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

  // ---------- El Tigre ----------

  // ¿Se le puede hablar ahora? Tranquilo, cerca y con el Pacbel en el suelo
  puedeHablarConTigre() {
    const t = this.tigre;
    return !!t && t.tranquilo && !this.enConversacion && this.pacbel.enSuelo
      && this.zonaTigre.dentro(this.pacbel.pies, { x: t.x, y: t.suelo });
  }

  // E (o el botón de hablar): el Pacbel se acerca solo hasta una distancia cómoda.
  // La zona es reutilizable y no exige alinearse en un punto exacto.
  hablar() {
    if (!this.puedeHablarConTigre()) return;
    const acercamiento = this.pacbel.sentado ? 'sentarse' : 'distancia';
    this.yendoAHablar = {
      objetivo: this.zonaTigre.posicionComoda(this.pacbel, { x: this.tigre.x }),
      acercamiento,
    };
    this.pacbel.levantarse();
    this.retirarAyuda();
  }

  hablarConTigre(acercamiento) {
    this.enConversacion = true;
    this.esperaDialogo?.remove();
    this.esperaDialogo = null;
    estado.variables.acercamiento = acercamiento;
    this.pacbel.mirarHacia(this.tigre.x);
    this.retirarAyuda();
    this.scene.launch('Dialogo', {
      dialogo: 'tigre',
      // Las marcas de tigre.ink mueven a los personajes
      alEtiqueta: (marca) => {
        if (marca === 'tigre_bostezo') this.tigre?.bostezar();
        if (marca === 'pacbel_sentarse') this.pacbel.sentarse();
      },
      alTerminar: () => {
        marcarConversacion('tigre');
        this.escenario.abrirColina();
        this.enConversacion = false;
        this.tigre.partir(() => {
          this.tigre = null;
          this.crearBrasa();
        });
      },
    });
  }

  // Cada fotograma: barrera, prudencia, sentarse frente a él y su partida
  actualizarTigre(dt) {
    const t = this.tigre;
    if (!t) return;
    const p = this.pacbel;
    // No se le atraviesa: el Pacbel se queda delante (o detrás, si llegara por el otro lado)
    if (t.presente) {
      if (p.x < t.x) p.limitarX(0, t.x - TIGRE.distanciaMinima);
      else p.limitarX(t.x + TIGRE.distanciaMinima + 20, this.escenario.anchoPx);
    }
    if (!this.enConversacion) t.vigilar(p, this.sonido);
    t.actualizar(dt, p, this.sonido, !this.enConversacion && p.enSuelo && !p.sentado);

    // Sentado frente a él, tranquilo y cerca: tras un momento empieza la conversación
    const cerca = t.distanciaA(p.pies) <= TIGRE.distanciaSentarse;
    if (!this.enConversacion && t.tranquilo && cerca && p.estaSentado && !this.esperaDialogo) {
      this.esperaDialogo = this.time.delayedCall(TIGRE.esperaTrasSentarse, () => {
        this.esperaDialogo = null;
        if (this.tigre?.tranquilo && this.pacbel.estaSentado && !this.enConversacion) this.hablarConTigre('sentarse');
      });
    }
    if (!p.sentado && this.esperaDialogo) { this.esperaDialogo.remove(); this.esperaDialogo = null; }
  }

  // ---------- La brasa que deja el Tigre (provisional) ----------

  crearBrasa() {
    if (!this.lugarTigre || tieneObjeto(OBJETO_BRASA)) return;
    const { x, y } = this.lugarTigre;
    const B = TIGRE.brasa;
    const figura = this.add.sprite(x, y + 1, 'tigre', 'brasa_0').setOrigin(0.5, 1).setDepth(PROFUNDIDAD.decorados + 1).play('brasa_tigre');
    const halo = this.ponerEncima(this.add.image(x, y - 6, 'luz_suave').setBlendMode(Phaser.BlendModes.ADD).setTint(B.color).setDisplaySize(44, 44).setAlpha(0));
    this.tweens.add({ targets: halo, alpha: B.intensidad, duration: 1400 });
    this.tweens.add({ targets: halo, scale: halo.scale * 1.25, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    figura.setAlpha(0);
    this.tweens.add({ targets: figura, alpha: 1, duration: 1400 });
    this.brasa = { x, y, figura, halo };
  }

  actualizarBrasa() {
    const b = this.brasa;
    if (!b || this.enConversacion) return;
    const p = this.pacbel.pies;
    if (Math.abs(p.x - b.x) > TIGRE.brasa.distanciaTocar || Math.abs(p.y - b.y) > 20) return;
    // Al tocarla: un destello cálido, la guarda y el narrador dice una línea
    this.brasa = null;
    guardarObjeto(OBJETO_BRASA);
    this.crearLuzBrasa();
    this.destelloCalido(b.x, b.y - 8);
    this.tweens.add({ targets: b.figura, alpha: 0, y: b.y - 10, duration: 500, onComplete: () => b.figura.destroy() });
    this.tweens.add({ targets: b.halo, alpha: 0, duration: 900, onComplete: () => b.halo.destroy() });
    this.enConversacion = true;
    this.pacbel.mirarHacia(b.x);
    this.scene.launch('Dialogo', {
      dialogo: 'tigre',
      nudo: 'brasa',
      alEtiqueta: (marca) => { if (marca === 'destello') this.destelloCalido(this.pacbel.x, this.pacbel.y - 14, 0.5); },
      alTerminar: () => { this.enConversacion = false; },
    });
  }

  destelloCalido(x, y, fuerza = 1) {
    const luz = this.ponerEncima(this.add.image(x, y, 'luz_suave').setBlendMode(Phaser.BlendModes.ADD)
      .setTint(TIGRE.brasa.color).setDisplaySize(30, 30).setAlpha(0.9 * fuerza).setDepth(4));
    this.tweens.add({ targets: luz, scale: luz.scale * 5, alpha: 0, duration: 900, ease: 'Cubic.Out', onComplete: () => luz.destroy() });
  }

  crearLuzBrasa() {
    if (!tieneObjeto(OBJETO_BRASA) || this.luzBrasa) return;
    this.luzBrasa = this.ponerEncima(this.add.image(0, 0, 'luz_suave')
      .setBlendMode(Phaser.BlendModes.ADD).setTint(TIGRE.brasa.color)
      .setDisplaySize(42, 42).setAlpha(0.22).setDepth(4));
  }

  actualizarLuzBrasa() {
    if (this.luzBrasa) this.luzBrasa.setPosition(this.pacbel.x, this.pacbel.y - 15);
  }

  iniciarCima() {
    if (this.cinematicaColina || !this.escenario.cimaColina) return;
    this.enConversacion = true;
    this.yendoAHablar = null;
    this.pacbel.vx = 0;
    this.pacbel.vy = 0;
    this.pacbel.figura.setRotation(0);
    this.silencio.valor = 1;
    estado.variables.silencio = 1;
    this.silencio.aplicar(1);
    this.cinematicaColina = { fase: 'caida', reloj: 0 };
  }

  iniciarRescate() {
    if (this.tigreRescate) return;
    const p = this.pacbel;
    const x = p.x + 220;
    const t = new Tigre(this, x, p.y, (objeto) => this.ponerEncima(objeto));
    t.mira = -1;
    t.estado = 'rescatando';
    t.verEntero('tigre_caminar');
    this.tigreRescate = t;
    this.rescate = { fase: 'llegada', reloj: 0, inicioX: x, destinoX: p.x + 36 };
    this.sonido.aplicarSilencio(0.44);
    this.cambiarAmbiente({ brillo: 0.8, saturacion: -0.4 }, 2200);
  }

  levantarPacbel() {
    if (!this.rescate) return;
    if (this.rescate.fase === 'llegada') {
      this.rescate.levantarPendiente = true;
      return;
    }
    this.rescate.fase = 'alza';
    this.rescate.reloj = 0;
    this.silencio.liberar();
    marcarEscenaVista('colina');
  }

  iniciarBajada() {
    if (!this.rescate || !this.tigreRescate) return;
    this.rescate.fase = 'bajada';
    this.rescate.reloj = 0;
    this.pacbel.figura.setFrame('pacbel_sentado_1');
    this.colocarPacbelSobreTigre();
    this.rescate.inicioX = this.tigreRescate.x;
    this.rescate.finX = this.rescate.inicioX - ANCHO - 80;
    this.rescate.inicioY = this.tigreRescate.suelo;
    this.cinematicaColina.fase = 'bajada';
    this.cinematicaColina.reloj = 0;
  }

  actualizarCinematicaColina(dt) {
    const c = this.cinematicaColina;
    if (!c) return;

    if (c.fase === 'caida') {
      c.reloj += dt;
      const cuadro = Math.min(3, Math.floor((c.reloj / SILENCIO.cima.duracionCaida) * 4));
      this.pacbel.figura.setFrame(`pacbel_derrumbe_${cuadro}`);
      if (c.reloj >= SILENCIO.cima.duracionCaida) {
        c.fase = 'dialogo';
        c.reloj = 0;
        this.scene.launch('Dialogo', {
          dialogo: 'colina',
          nudo: 'cima',
          alEtiqueta: (marca) => {
            if (marca === 'tigre_llega') this.iniciarRescate();
            if (marca === 'tigre_lame') this.tigreRescate?.lamer();
            if (marca === 'tigre_levanta') {
              this.tigreRescate?.terminarLamido();
              this.levantarPacbel();
            }
          },
          alTerminar: () => this.iniciarBajada(),
        });
      }
    }

    if (this.rescate && this.tigreRescate && c.fase === 'dialogo') {
      this.actualizarMovimientoRescate(dt);
    }

    if (c.fase === 'bajada') {
      c.reloj += dt;
      const t = this.tigreRescate;
      const r = this.rescate;
      const avance = Math.min(1, c.reloj / SILENCIO.cima.duracionBajada);
      t.x = r.inicioX + (r.finX - r.inicioX) * avance;
      t.suelo = this.escenario.superficieDebajo(t.x, t.suelo);
      this.colocarPacbelSobreTigre();
      t.actualizar(dt, this.pacbel, this.sonido, false);
      if (avance >= 1) this.terminarBajada();
    }

    if (c.fase === 'fundido') {
      c.reloj += dt;
      if (c.reloj >= 1000) {
        c.fase = 'dialogoFinal';
        this.scene.launch('Dialogo', {
          dialogo: 'colina',
          nudo: 'final',
          alTerminar: () => this.mostrarFinColina(),
        });
      }
    }
  }

  actualizarMovimientoRescate(dt) {
    const t = this.tigreRescate;
    const r = this.rescate;
    if (r.fase === 'llegada') {
      r.reloj += dt;
      const avance = Math.min(1, r.reloj / SILENCIO.cima.duracionLlegada);
      t.x = r.inicioX + (r.destinoX - r.inicioX) * avance;
      t.suelo = this.pacbel.y;
      if (avance >= 1) {
        r.fase = 'espera';
        r.reloj = 0;
        t.entero.play('tigre_de_pie');
        if (r.levantarPendiente) this.levantarPacbel();
      }
    } else if (r.fase === 'alza') {
      r.reloj += dt;
      const cuadro = Math.min(2, Math.floor(r.reloj / 350));
      this.pacbel.figura.setFrame(`pacbel_alzado_${cuadro}`);
      this.colocarPacbelSobreTigre();
      if (r.reloj >= 1050) {
        r.fase = 'montado';
        r.reloj = 0;
        this.pacbel.figura.setFrame('pacbel_sentado_1');
      }
    } else if (r.fase === 'montado') {
      this.colocarPacbelSobreTigre();
    }
    t.actualizar(dt, this.pacbel, this.sonido, false);
  }

  colocarPacbelSobreTigre() {
    const t = this.tigreRescate;
    this.pacbel.x = t.x + 9;
    this.pacbel.y = t.suelo - 31;
    this.pacbel.antes.x = this.pacbel.x;
    this.pacbel.antes.y = this.pacbel.y;
    this.pacbel.mira = -1;
    this.pacbel.figura.setFlipX(true).setOrigin(17 / 34, 37 / 38).setPosition(this.pacbel.x, this.pacbel.y);
  }

  terminarBajada() {
    marcarEscenaVista('colina');
    this.cinematicaColina.fase = 'fundido';
    this.cinematicaColina.reloj = 0;
    this.fondoFinal = this.ponerEncima(this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x000000)
      .setScrollFactor(0).setDepth(PROFUNDIDAD_INTERFAZ - 1).setAlpha(0));
    this.tweens.add({ targets: this.fondoFinal, alpha: 1, duration: 1000 });
  }

  mostrarFinColina() {
    this.cinematicaColina.fase = 'fin';
    this.finColina = true;
    this.textoInterfaz(ANCHO / 2, ALTO / 2 - 12, 'La demo termina aquí.', 0xe8e6df, 0.5, 0.5, 1);
    this.textoInterfaz(ANCHO / 2, ALTO / 2 + 12, 'Pulsa una tecla o toca para volver a empezar.', 0xd8d6cf, 0.5, 0.5, 0.9);
    this.input.keyboard.once('keydown', () => this.reiniciarDemo());
    this.input.once('pointerdown', () => this.reiniciarDemo());
  }

  reiniciarDemo() {
    const url = new URL(location.href);
    url.searchParams.delete('colina');
    url.searchParams.set('nueva', '');
    location.assign(url);
  }

  // ---------- Textos ----------

  crearTextos() {
    // Ayuda de controles, abajo y pequeña; se oculta tras unos segundos moviéndose.
    // Con controles táctiles no hace falta: los botones están a la vista.
    this.ayuda = this.controles.tactil ? null : this.textoInterfaz(ANCHO / 2, ALTO - 5, 'Flechas: caminar · Shift: correr · Espacio: saltar · X: impulso', 0xe8e6df, 0.5, 1, 0.9);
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

  // La ayuda se retira de golpe (por ejemplo, al empezar una conversación)
  retirarAyuda() {
    this.tiempoMoviendose = TIEMPO_PARA_OCULTAR_AYUDA;
    this.ocultarAyuda(0);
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
    if (this.finColina) return;
    const c = this.controles.actualizar(dt);
    const recien = this.controles.recien;

    if (this.cinematicaColina) {
      this.actualizarCinematicaColina(dt);
    } else {
      if (this.enConversacion) {
        // Durante la conversación el Pacbel no se mueve, pero sigue respirando
        this.pacbel.actualizar(dt, { eje: 0, correr: false, saltar: false }, {});
      } else if (this.yendoAHablar) {
        const ruta = this.yendoAHablar;
        const diferencia = ruta.objetivo - this.pacbel.x;
        if (Math.abs(diferencia) > 3) {
          const caminar = { eje: Math.sign(diferencia), correr: false, saltar: false };
          this.pacbel.actualizar(dt, caminar, {});
        } else {
          this.pacbel.mirarHacia(this.tigre.x);
          this.pacbel.actualizar(dt, { eje: 0, correr: false, saltar: false }, {});
          const acercamiento = ruta.acercamiento;
          this.yendoAHablar = null;
          this.hablarConTigre(acercamiento);
        }
      } else {
        this.pacbel.actualizar(dt, c, recien);
        if (recien.abajo && c.eje === 0) this.pacbel.sentarse();
        if (recien.hablar) this.hablar();
        if (c.eje !== 0) this.ocultarAyuda(dt);
      }

      if (!this.escenario.colinaAbierta && this.escenario.puertaColina) {
        this.pacbel.limitarX(0, this.escenario.puertaColina.x - 12);
      }
      this.actualizarTigre(dt);
      this.actualizarBrasa();
      this.silencio.actualizar(dt, tiempo);
      if (this.escenario.colinaAbierta && this.escenario.cimaColina
        && this.pacbel.x >= this.escenario.cimaColina.x - 10) this.iniciarCima();
    }
    this.actualizarLuzBrasa();

    // Controles táctiles: ocultos durante un diálogo; el de sentarse, solo cerca del Tigre
    const tactil = this.controles.tactil;
    if (tactil) {
      tactil.mostrar(!this.enConversacion && !this.cinematicaColina);
      tactil.mostrarSentarse = !!this.tigre?.tranquilo && this.tigre.distanciaA(this.pacbel.pies) <= TIGRE.distanciaSentarse * 1.3 && !this.pacbel.sentado;
      tactil.dibujar();
    }

    if (!this.cinematicaColina || this.cinematicaColina.fase === 'bajada') this.colocarCamara(dt);
    const vista = new Phaser.Geom.Rectangle(this.camara.x, this.camara.y, ANCHO, ALTO);
    this.fondo.actualizar(Math.round(this.camara.x), Math.round(this.camara.y), dt);
    this.luces.actualizar(dt, vista);
    this.particulas.actualizar(tiempo, dt, vista);
    this.sonido.actualizar(dt, this.pacbel.pies);
    if (!this.cinematicaColina && this.silencio.valor < SILENCIO.particulas.seDetienen) this.vida.actualizar(dt);
  }
}

