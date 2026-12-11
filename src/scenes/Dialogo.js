// Escena Dialogo: la caja de conversación que usan todos los personajes.
//
// Se abre encima de la escena que esté en juego:
//
//   this.scene.launch('Dialogo', {
//     dialogo: 'tigre',               // data/dialogos/tigre.ink
//     alTerminar: () => { … },        // se llama al cerrar la conversación
//   });
//
// Convención de los archivos .ink:
//   "Nombre: texto"  → lo dice ese personaje, con su retrato y su nombre.
//   "texto"          → narrador: sin retrato ni nombre, en cursiva.
//
// Controles: E, Espacio o Enter (o clic) para avanzar. Si el texto aún se está
// escribiendo, lo muestra completo. Las opciones se eligen con flechas
// arriba/abajo o W/S y se confirman con E, Espacio o Enter, o con el ratón.

import { TextoPixel, partirEnLineas, altoLinea } from '../fuente.js';
import { crearHistoria, recogerVariables } from '../dialogos.js';
import { buscarPersonaje } from '../../data/personajes.js';
import { asegurarRetrato, TAMANO_RETRATO } from '../retratos.js';
import { crearTextura, rect } from '../dibujo.js';

// ---------- Medidas de la caja (pantalla de 480×270) ----------
const CAJA = { x: 8, y: 178, ancho: 464, alto: 84 };
const RELLENO = 10;
const LINEAS_POR_CAJA = 3;
// Texto de un personaje: a la derecha del retrato
const TEXTO_PERSONAJE = {
  x: CAJA.x + RELLENO + TAMANO_RETRATO + 10,
  ancho: CAJA.ancho - RELLENO * 2 - TAMANO_RETRATO - 10,
};
// Texto del narrador y opciones: ocupan todo el ancho
const TEXTO_ANCHO_COMPLETO = { x: CAJA.x + 16, ancho: CAJA.ancho - 32 };
const SANGRIA_OPCION = 10;           // espacio para la marca de la opción elegida

// ---------- Colores ----------
// Fondo casi negro semitransparente, con un borde dorado fino de 1 píxel
const COLOR_FONDO = 0x060608;
const OPACIDAD_FONDO = 0.84;
const COLOR_BORDE = 0xb8995a;
const OPACIDAD_BORDE = 0.85;
const COLOR_MARCO_RETRATO = 0x9a917f;
const COLOR_TEXTO = 0xf0ebe0;
const COLOR_NARRADOR = 0xd2cab8;
const COLOR_OPCION = 0x8f897e;
const COLOR_OPCION_ELEGIDA = 0xffe9c4;

// Letras por segundo al escribir
const LETRAS_POR_SEGUNDO = 45;

// Teclas
const TECLAS_AVANZAR = ['KeyE', 'Space', 'Enter', 'NumpadEnter'];
const TECLAS_ARRIBA = ['ArrowUp', 'KeyW'];
const TECLAS_ABAJO = ['ArrowDown', 'KeyS'];

export class Dialogo extends Phaser.Scene {
  constructor() {
    super('Dialogo');
  }

  init(datos) {
    this.nombreDialogo = datos.dialogo;
    this.alTerminar = datos.alTerminar ?? (() => {});
  }

  create() {
    this.historia = crearHistoria(this.nombreDialogo);
    if (!this.historia) {
      console.error(`No se puede abrir el diálogo "${this.nombreDialogo}".`);
      this.terminar();
      return;
    }

    this.crearTexturasDeLaCaja();
    this.crearCaja();

    this.modo = 'texto';          // 'texto' | 'opciones' | 'fin'
    this.cajasPendientes = [];
    this.opciones = [];

    this.input.keyboard.on('keydown', (evento) => this.alPulsarTecla(evento));
    this.input.on('pointerdown', (puntero, objetosTocados) => {
      if (this.modo === 'texto' && objetosTocados.length === 0) this.avanzar();
    });
    // Al cerrarse, la escena suelta los controles para la próxima conversación
    this.events.once('shutdown', () => {
      this.input.keyboard.off('keydown');
      this.input.off('pointerdown');
      this.relojEscritura?.remove();
    });

    // La caja aparece con un fundido breve
    this.caja.setAlpha(0);
    this.tweens.add({ targets: this.caja, alpha: 1, duration: 150 });
    this.siguiente();
  }

  // ---------- Construcción ----------

  crearTexturasDeLaCaja() {
    // Triángulo que indica que se puede seguir
    crearTextura(this, 'indicador_seguir', 5, 3, (ctx) => {
      rect(ctx, '#e8dcc0', 0, 0, 5, 1);
      rect(ctx, '#e8dcc0', 1, 1, 3, 1);
      rect(ctx, '#e8dcc0', 2, 2, 1, 1);
    });
    // Marca de la opción elegida
    crearTextura(this, 'marcador_opcion', 3, 5, (ctx) => {
      rect(ctx, '#ffe9c4', 0, 0, 1, 5);
      rect(ctx, '#ffe9c4', 1, 1, 1, 3);
      rect(ctx, '#ffe9c4', 2, 2, 1, 1);
    });
  }

  crearCaja() {
    this.caja = this.add.container(0, 0);

    // Fondo casi negro semitransparente con un borde dorado fino (rectángulos de
    // 1 píxel, sin suavizado). Esquinas sobrias: el píxel de cada esquina queda
    // vacío, lo que las redondea apenas.
    const { x: cx, y: cy, ancho: w, alto: h } = CAJA;
    const fondo = this.add.graphics();
    fondo.fillStyle(COLOR_FONDO, OPACIDAD_FONDO);
    fondo.fillRect(cx + 1, cy + 1, w - 2, h - 2);
    fondo.fillStyle(COLOR_BORDE, OPACIDAD_BORDE);
    fondo.fillRect(cx + 1, cy, w - 2, 1);
    fondo.fillRect(cx + 1, cy + h - 1, w - 2, 1);
    fondo.fillRect(cx, cy + 1, 1, h - 2);
    fondo.fillRect(cx + w - 1, cy + 1, 1, h - 2);

    this.retrato = this.add.image(CAJA.x + RELLENO, CAJA.y + RELLENO, '__DEFAULT').setOrigin(0, 0).setVisible(false);
    this.marcoRetrato = this.add.graphics().setVisible(false);
    this.marcoRetrato.fillStyle(COLOR_MARCO_RETRATO, 0.6);
    const { x, y } = this.retrato;
    this.marcoRetrato.fillRect(x - 1, y - 1, TAMANO_RETRATO + 2, 1);
    this.marcoRetrato.fillRect(x - 1, y + TAMANO_RETRATO, TAMANO_RETRATO + 2, 1);
    this.marcoRetrato.fillRect(x - 1, y, 1, TAMANO_RETRATO);
    this.marcoRetrato.fillRect(x + TAMANO_RETRATO, y, 1, TAMANO_RETRATO);

    this.nombre = new TextoPixel(this, TEXTO_PERSONAJE.x, CAJA.y + 8, '').setVisible(false);
    this.texto = null;

    this.indicador = this.add.image(CAJA.x + CAJA.ancho - 12, CAJA.y + CAJA.alto - 8, 'indicador_seguir').setVisible(false);
    this.tweens.add({ targets: this.indicador, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });

    this.marcador = this.add.image(0, 0, 'marcador_opcion').setOrigin(0, 0).setVisible(false);

    this.caja.add([fondo, this.marcoRetrato, this.retrato, this.nombre, this.indicador, this.marcador]);
  }

  // ---------- Avance de la conversación ----------

  // Muestra la siguiente caja: primero las pendientes, luego pide más texto a Ink
  siguiente() {
    if (this.cajasPendientes.length) {
      this.mostrarCaja(this.cajasPendientes.shift());
      return;
    }
    while (this.historia.canContinue) {
      const linea = this.historia.Continue().trim();
      if (!linea) continue;
      this.cajasPendientes = this.prepararCajas(linea);
      this.mostrarCaja(this.cajasPendientes.shift());
      return;
    }
    if (this.historia.currentChoices.length) {
      this.mostrarOpciones();
      return;
    }
    this.terminar();
  }

  // Convierte una línea de Ink en una o varias cajas de hasta 3 líneas
  prepararCajas(linea) {
    const { hablante, texto } = separarHablante(linea);
    const personaje = hablante ? buscarPersonaje(hablante) : null;
    const ancho = personaje ? TEXTO_PERSONAJE.ancho : TEXTO_ANCHO_COMPLETO.ancho;
    const lineas = partirEnLineas(texto, ancho);
    const cajas = [];
    for (let i = 0; i < lineas.length; i += LINEAS_POR_CAJA) {
      cajas.push({ hablante, personaje, lineas: lineas.slice(i, i + LINEAS_POR_CAJA) });
    }
    return cajas;
  }

  mostrarCaja({ hablante, personaje, lineas }) {
    this.modo = 'texto';
    this.limpiarOpciones();
    this.texto?.destroy();

    const alto = altoLinea();
    if (personaje) {
      this.retrato.setTexture(asegurarRetrato(this, personaje)).setVisible(true);
      this.retrato.setDisplaySize(TAMANO_RETRATO, TAMANO_RETRATO);
      this.marcoRetrato.setVisible(true);
      this.nombre.setTexto(hablante).setColor(Phaser.Display.Color.HexStringToColor(personaje.colorNombre).color).setVisible(true);
      this.texto = new TextoPixel(this, TEXTO_PERSONAJE.x, CAJA.y + 8 + alto + 2, lineas.join('\n'), { color: COLOR_TEXTO });
    } else {
      // Narrador: sin retrato ni nombre, en cursiva y centrado en la caja
      this.retrato.setVisible(false);
      this.marcoRetrato.setVisible(false);
      this.nombre.setVisible(false);
      const y = CAJA.y + Math.round((CAJA.alto - lineas.length * alto) / 2);
      this.texto = new TextoPixel(this, TEXTO_ANCHO_COMPLETO.x, y, lineas.join('\n'), { color: COLOR_NARRADOR, cursiva: true });
    }
    this.caja.add(this.texto);
    this.escribir();
  }

  // El texto aparece letra por letra
  escribir() {
    this.letrasVisibles = 0;
    this.texto.mostrarHasta(0);
    this.indicador.setVisible(false);
    this.escribiendo = true;
    this.relojEscritura?.remove();
    this.relojEscritura = this.time.addEvent({
      delay: 1000 / LETRAS_POR_SEGUNDO,
      loop: true,
      callback: () => {
        this.letrasVisibles++;
        this.texto.mostrarHasta(this.letrasVisibles);
        if (this.letrasVisibles >= this.texto.largo) this.terminarEscritura();
      },
    });
  }

  terminarEscritura() {
    this.relojEscritura?.remove();
    this.relojEscritura = null;
    this.escribiendo = false;
    this.texto.mostrarHasta(Infinity);
    this.indicador.setVisible(true);
  }

  avanzar() {
    if (this.modo !== 'texto') return;
    if (this.escribiendo) this.terminarEscritura();
    else this.siguiente();
  }

  // ---------- Opciones de respuesta ----------

  mostrarOpciones() {
    this.modo = 'opciones';
    this.texto?.destroy();
    this.texto = null;
    this.retrato.setVisible(false);
    this.marcoRetrato.setVisible(false);
    this.nombre.setVisible(false);
    this.indicador.setVisible(false);

    const alto = altoLinea();
    const separacion = 4;
    const x = TEXTO_ANCHO_COMPLETO.x + SANGRIA_OPCION;
    const ancho = TEXTO_ANCHO_COMPLETO.ancho - SANGRIA_OPCION;
    const textos = this.historia.currentChoices.map((opcion) => partirEnLineas(opcion.text, ancho).join('\n'));
    const altoTotal = textos.reduce((suma, t) => suma + t.split('\n').length * alto, 0) + separacion * (textos.length - 1);
    let y = CAJA.y + Math.round((CAJA.alto - altoTotal) / 2);

    this.opciones = textos.map((contenido, indice) => {
      const texto = new TextoPixel(this, x, y, contenido, { color: COLOR_OPCION });
      // Zona para elegir con el ratón
      const zona = this.add.zone(TEXTO_ANCHO_COMPLETO.x, y - 1, TEXTO_ANCHO_COMPLETO.ancho, texto.altoTexto + 2)
        .setOrigin(0, 0)
        .setInteractive({ useHandCursor: true });
      zona.on('pointerover', () => this.elegir(indice));
      zona.on('pointerdown', () => this.confirmar(indice));
      this.caja.add([texto, zona]);
      const opcion = { texto, zona, y };
      y += texto.altoTexto + separacion;
      return opcion;
    });
    this.elegir(0);
  }

  elegir(indice) {
    if (this.modo !== 'opciones') return;
    this.seleccion = indice;
    this.opciones.forEach((opcion, i) => opcion.texto.setColor(i === indice ? COLOR_OPCION_ELEGIDA : COLOR_OPCION));
    const elegida = this.opciones[indice];
    this.marcador.setPosition(TEXTO_ANCHO_COMPLETO.x, elegida.y + Math.round((altoLinea() - 5) / 2)).setVisible(true);
  }

  moverSeleccion(paso) {
    const total = this.opciones.length;
    this.elegir((this.seleccion + paso + total) % total);
  }

  confirmar(indice) {
    if (this.modo !== 'opciones') return;
    this.limpiarOpciones();
    this.historia.ChooseChoiceIndex(indice);
    this.siguiente();
  }

  limpiarOpciones() {
    for (const { texto, zona } of this.opciones) {
      texto.destroy();
      zona.destroy();
    }
    this.opciones = [];
    this.marcador.setVisible(false);
  }

  // ---------- Teclado ----------

  alPulsarTecla(evento) {
    const tecla = evento.code;
    if (TECLAS_AVANZAR.includes(tecla)) {
      if (evento.repeat) return;   // mantener la tecla pulsada no salta cajas
      if (this.modo === 'texto') this.avanzar();
      else if (this.modo === 'opciones') this.confirmar(this.seleccion);
    } else if (this.modo === 'opciones' && TECLAS_ARRIBA.includes(tecla)) {
      this.moverSeleccion(-1);
    } else if (this.modo === 'opciones' && TECLAS_ABAJO.includes(tecla)) {
      this.moverSeleccion(1);
    }
  }

  // ---------- Final ----------

  terminar() {
    if (this.modo === 'fin') return;
    this.modo = 'fin';
    if (this.historia) recogerVariables(this.historia);
    const cerrar = () => {
      this.scene.stop();
      this.alTerminar();
    };
    if (this.caja) {
      this.indicador.setVisible(false);
      this.tweens.add({ targets: this.caja, alpha: 0, duration: 200, onComplete: cerrar });
    } else {
      cerrar();
    }
  }
}

// "El Tigre: Ya veo…" → { hablante: 'El Tigre', texto: 'Ya veo…' }
// Una línea sin nombre (o con dos puntos dentro de una frase) es del narrador.
function separarHablante(linea) {
  const coincidencia = linea.match(/^([^:.,;!?¡¿"«»…]{1,30}):\s+(.+)$/s);
  if (coincidencia) return { hablante: coincidencia[1].trim(), texto: coincidencia[2].trim() };
  return { hablante: null, texto: linea };
}
