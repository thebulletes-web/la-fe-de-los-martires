// Escena Dialogo: la caja de conversación que usan todos los personajes.
//
// Se abre encima de la escena que esté en juego:
//
//   this.scene.launch('Dialogo', {
//     dialogo: 'tigre',               // data/dialogos/tigre.ink
//     nudo: 'brasa',                  // opcional: empieza en ese nudo (=== brasa ===)
//     alEtiqueta: (marca) => { … },   // opcional: marcas "# algo" de cada línea, al mostrarla
//     alTerminar: () => { … },        // se llama al cerrar la conversación
//   });
//
// Convención de los archivos .ink:
//   "Nombre: texto"  → lo dice ese personaje, con su retrato y su nombre.
//   "texto"          → narrador: sin retrato ni nombre, en plateado.
//
// La caja (fondo, borde, retrato, marcas) se dibuja en el juego; las letras, encima,
// a la resolución real de la pantalla (src/capaNitida.js). Fuente, tamaños, colores
// y opacidad: data/cajaDialogo.js.
//
// Controles: E, Espacio o Enter (o clic) para avanzar. Si el texto aún se está
// escribiendo, lo muestra completo. Las opciones se eligen con flechas
// arriba/abajo o W/S y se confirman con E, Espacio o Enter, o con el ratón.

import { capaNitida } from '../capaNitida.js';
import { crearHistoria, recogerVariables } from '../dialogos.js';
import { buscarPersonaje } from '../../data/personajes.js';
import { CAJA_DIALOGO as D } from '../../data/cajaDialogo.js';
import { asegurarRetrato } from '../retratos.js';
import { crearTextura, rect } from '../dibujo.js';

// ---------- Medidas de la caja (pantalla de 384×216) ----------
const CAJA = D.caja;
const RELLENO = D.relleno;
const R = D.retrato;
const TAMANO_RETRATO = R.tamano;
// Texto de un personaje: a la derecha del retrato
const TEXTO_PERSONAJE = {
  x: CAJA.x + RELLENO + TAMANO_RETRATO + 10,
  ancho: CAJA.ancho - RELLENO * 2 - TAMANO_RETRATO - 10,
};
// Texto del narrador y opciones: ocupan todo el ancho
const TEXTO_ANCHO_COMPLETO = { x: CAJA.x + 16, ancho: CAJA.ancho - 32 };
const SANGRIA_OPCION = 10;           // espacio para la marca de la opción elegida

// Estilos de letra
const BASE = { tamano: D.tamano, interlineado: D.interlineado, sombra: D.sombra };
const ESTILO_TEXTO = { ...BASE, grosor: D.grosorTexto };
const ESTILO_NOMBRE = { ...BASE, grosor: D.grosorNombre };
const ESTILO_NARRADOR = { ...BASE, grosor: D.grosorTexto, estilo: D.estiloNarrador };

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
    this.nudo = datos.nudo ?? null;
    this.alEtiqueta = datos.alEtiqueta ?? (() => {});
    this.alTerminar = datos.alTerminar ?? (() => {});
  }

  create() {
    this.historia = crearHistoria(this.nombreDialogo);
    if (this.historia && this.nudo) this.historia.ChoosePathString(this.nudo);
    if (!this.historia) {
      console.error(`No se puede abrir el diálogo "${this.nombreDialogo}".`);
      this.terminar();
      return;
    }

    this.capa = capaNitida(this.game);
    this.capa.limpiar();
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
      this.capa.limpiar();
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
    fondo.fillStyle(D.colorFondo, D.opacidadFondo);
    fondo.fillRect(cx + 1, cy + 1, w - 2, h - 2);
    fondo.fillStyle(D.colorBorde, D.opacidadBorde);
    fondo.fillRect(cx + 1, cy, w - 2, 1);
    fondo.fillRect(cx + 1, cy + h - 1, w - 2, 1);
    fondo.fillRect(cx, cy + 1, 1, h - 2);
    fondo.fillRect(cx + w - 1, cy + 1, 1, h - 2);

    // Retrato: en la capa nítida (ver mostrarRetrato)
    this.retrato = null;           // { id, elemento } del que se ve ahora

    // Letras (en la capa nítida)
    this.nombre = null;
    this.texto = null;

    this.indicador = this.add.image(CAJA.x + CAJA.ancho - 12, CAJA.y + CAJA.alto - 8, 'indicador_seguir').setVisible(false);
    this.tweens.add({ targets: this.indicador, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });

    this.marcador = this.add.image(0, 0, 'marcador_opcion').setOrigin(0, 0).setVisible(false);

    this.caja.add([fondo, this.indicador, this.marcador]);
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
      for (const marca of this.historia.currentTags ?? []) this.alEtiqueta(marca.trim());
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
    const lineas = this.capa.partirEnLineas(texto, ancho, personaje ? ESTILO_TEXTO : ESTILO_NARRADOR);
    const cajas = [];
    for (let i = 0; i < lineas.length; i += D.lineasPorCaja) {
      cajas.push({ hablante, personaje, lineas: lineas.slice(i, i + D.lineasPorCaja) });
    }
    return cajas;
  }

  mostrarCaja({ hablante, personaje, lineas }) {
    this.modo = 'texto';
    this.limpiarOpciones();
    this.quitarTextos();

    const alto = D.interlineado;
    if (personaje) {
      this.mostrarRetrato(personaje);
      const y = CAJA.y + RELLENO - 3;
      this.nombre = this.capa.texto({ ...ESTILO_NOMBRE, x: TEXTO_PERSONAJE.x, y, lineas: [hablante], color: personaje.colorNombre });
      this.texto = this.capa.texto({ ...ESTILO_TEXTO, x: TEXTO_PERSONAJE.x, y: y + alto + 1, lineas, color: D.colorTexto });
    } else {
      // Narrador: sin retrato ni nombre, en plateado y centrado en la caja
      this.ocultarRetrato();
      const y = CAJA.y + Math.round((CAJA.alto - lineas.length * alto) / 2);
      this.texto = this.capa.texto({ ...ESTILO_NARRADOR, x: TEXTO_ANCHO_COMPLETO.x, y, lineas, color: D.colorNarrador });
    }
    this.escribir();
  }

  // El texto aparece letra por letra
  escribir() {
    this.letrasVisibles = 0;
    this.texto.visibles = 0;
    this.indicador.setVisible(false);
    this.escribiendo = true;
    this.relojEscritura?.remove();
    this.relojEscritura = this.time.addEvent({
      delay: 1000 / D.letrasPorSegundo,
      loop: true,
      callback: () => {
        this.letrasVisibles++;
        this.texto.visibles = this.letrasVisibles;
        if (this.letrasVisibles >= this.texto.largo) this.terminarEscritura();
      },
    });
  }

  terminarEscritura() {
    this.relojEscritura?.remove();
    this.relojEscritura = null;
    this.escribiendo = false;
    this.texto.visibles = Infinity;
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
    this.quitarTextos();
    this.ocultarRetrato();
    this.indicador.setVisible(false);

    const alto = D.interlineado;
    const separacion = 4;
    const x = TEXTO_ANCHO_COMPLETO.x + SANGRIA_OPCION;
    const ancho = TEXTO_ANCHO_COMPLETO.ancho - SANGRIA_OPCION;
    const textos = this.historia.currentChoices.map((opcion) => this.capa.partirEnLineas(opcion.text, ancho, ESTILO_TEXTO));
    const altoTotal = textos.reduce((suma, lineas) => suma + lineas.length * alto, 0) + separacion * (textos.length - 1);
    let y = CAJA.y + Math.round((CAJA.alto - altoTotal) / 2);

    this.opciones = textos.map((lineas, indice) => {
      const texto = this.capa.texto({ ...ESTILO_TEXTO, x, y, lineas, color: D.colorOpcion });
      const altoTexto = lineas.length * alto;
      // Zona para elegir con el ratón
      const zona = this.add.zone(TEXTO_ANCHO_COMPLETO.x, y - 1, TEXTO_ANCHO_COMPLETO.ancho, altoTexto + 2)
        .setOrigin(0, 0)
        .setInteractive({ useHandCursor: true });
      zona.on('pointerover', () => this.elegir(indice));
      zona.on('pointerdown', () => this.confirmar(indice));
      this.caja.add(zona);
      const opcion = { texto, zona, y };
      y += altoTexto + separacion;
      return opcion;
    });
    this.elegir(0);
  }

  elegir(indice) {
    if (this.modo !== 'opciones') return;
    this.seleccion = indice;
    this.opciones.forEach((opcion, i) => { opcion.texto.color = i === indice ? D.colorOpcionElegida : D.colorOpcion; });
    const elegida = this.opciones[indice];
    this.marcador.setPosition(TEXTO_ANCHO_COMPLETO.x, elegida.y + Math.round((D.interlineado - 5) / 2)).setVisible(true);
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
      this.capa.quitar(texto);
      zona.destroy();
    }
    this.opciones = [];
    this.marcador.setVisible(false);
  }

  quitarTextos() {
    for (const t of [this.nombre, this.texto]) if (t) this.capa.quitar(t);
    this.nombre = null;
    this.texto = null;
  }

  // ---------- Retrato ----------

  // Imagen del retrato: la pintada (assets/retratos/) o, si falta, la provisional
  fuenteRetrato(personaje) {
    const fuente = this.textures.get(asegurarRetrato(this, personaje)).getSourceImage();
    // Las imágenes pintadas se suavizan; el retrato provisional es pixel art
    return { fuente, suavizado: fuente instanceof HTMLImageElement };
  }

  // Muestra el retrato de un personaje; si cambia de personaje, fundido corto
  mostrarRetrato(personaje) {
    if (this.retrato?.id === personaje.id) return;
    this.ocultarRetrato();
    const elemento = this.capa.imagen({
      ...this.fuenteRetrato(personaje),
      x: CAJA.x + RELLENO, y: CAJA.y + RELLENO, ancho: TAMANO_RETRATO, alto: TAMANO_RETRATO,
      vineta: R.vineta, marco: { color: R.colorMarco, grosor: R.grosorMarco }, alfa: 0,
    });
    this.tweens.add({ targets: elemento, alfa: 1, duration: R.fundido });
    this.retrato = { id: personaje.id, elemento };
  }

  ocultarRetrato() {
    if (!this.retrato) return;
    const { elemento } = this.retrato;
    this.retrato = null;
    this.tweens.killTweensOf(elemento);
    this.tweens.add({ targets: elemento, alfa: 0, duration: R.fundido, onComplete: () => this.capa.quitar(elemento) });
  }

  // Las letras siguen a la caja (también en sus fundidos) en cada fotograma
  update(tiempo) {
    if (!this.capa) return;
    // El retrato "respira" mientras habla: se acerca y se aleja casi sin notarse
    if (this.retrato) {
      const fase = (tiempo % R.respiracion.periodo) / R.respiracion.periodo;
      this.retrato.elemento.zoom = 1 + R.respiracion.cuanto * (0.5 - 0.5 * Math.cos(fase * Math.PI * 2));
    }
    this.capa.alfa = this.caja?.alpha ?? 1;
    this.capa.dibujar();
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
