// Música y sonidos del bosque.
//
// - Nada suena hasta la primera tecla (los navegadores no dejan sonar una página
//   antes de que la persona haga algo); entonces todo entra con un fundido.
// - La tecla M silencia y devuelve el sonido.
// - Pasos al ritmo de los pies: distintos sobre hierba, sobre roca y dentro del agua.
//   Al aterrizar, un paso más fuerte.
// - El lago suena solo cerca del agua (SonidoCercano, src/sonidoCercano.js).
// Volúmenes en data/ambiente.js (sonido) y data/musica.js.

import { AMBIENTE } from '../data/ambiente.js';
import { MUSICA } from '../data/musica.js';
import { BALDOSA } from '../data/pantalla.js';
import { SonidoCercano } from './sonidoCercano.js';

const S = AMBIENTE.sonido;

// Carga la música y los sonidos (se llama desde el preload de Arranque)
export function cargarSonidos(escena) {
  for (const [nombre, pieza] of Object.entries(MUSICA)) escena.load.audio(`musica_${nombre}`, pieza.archivos);
  escena.load.audio('paso_hierba_1', 'assets/sonidos/paso_hierba_1.wav');
  escena.load.audio('paso_hierba_2', 'assets/sonidos/paso_hierba_2.wav');
  escena.load.audio('paso_roca', 'assets/sonidos/paso_roca.wav');
  escena.load.audio('paso_agua', 'assets/sonidos/paso_agua.wav');
  escena.load.audio('lago', 'assets/sonidos/lago.wav');
  // El Tigre: crepitar de la melena (solo cerca) y gruñido bajo
  escena.load.audio('fuego_crepitar', 'assets/sonidos/fuego_crepitar.wav');
  escena.load.audio('tigre_grunido', 'assets/sonidos/tigre_grunido.wav');
}

export class Sonido {
  // aguas: casillas de agua del mapa ({ x, y } en baldosas); el lago suena cerca de ellas
  constructor(escena, nombreMusica, aguas = []) {
    this.escena = escena;
    this.nombreMusica = nombreMusica;
    this.activo = false;
    this.pasoNumero = 0;
    this.aguas = aguas.map(({ x, y }) => ({ x: x * BALDOSA + BALDOSA / 2, y: (y + 1) * BALDOSA }));

    const teclado = escena.input.keyboard;
    teclado.once('keydown', () => this.empezar());
    escena.input.gamepad?.once('down', () => this.empezar());
    teclado.on('keydown-M', () => { escena.sound.mute = !escena.sound.mute; });
  }

  empezar() {
    const sonido = this.escena.sound;
    if (sonido.locked) {
      sonido.once('unlocked', () => this.empezar());
      return;
    }
    if (this.activo) return;
    this.activo = true;
    this.fundido = 0;

    const pieza = MUSICA[this.nombreMusica];
    const clave = `musica_${this.nombreMusica}`;
    if (pieza && this.escena.cache.audio.exists(clave)) {
      this.musica = sonido.add(clave, { loop: pieza.bucle, volume: 0 });
      this.musica.play();
      this.volumenMusica = pieza.volumen;
    }
    if (this.aguas.length) {
      const L = S.lago;
      this.lago = new SonidoCercano(this.escena, 'lago', {
        volumen: L.volumen,
        distanciaPlena: L.distanciaPlena * BALDOSA,
        distanciaSilencio: L.distanciaSilencio * BALDOSA,
        curva: L.curva,
        suavizado: L.suavizado,
      });
    }
  }

  // Un paso: material 'hierba', 'roca' o 'agua'
  paso(material, fuerza = 1) {
    if (!this.activo) return;
    this.pasoNumero++;
    const claves = { hierba: `paso_hierba_${1 + (this.pasoNumero % 2)}`, roca: 'paso_roca', agua: 'paso_agua' };
    const volumenes = { hierba: S.pasosHierba, roca: S.pasosRoca, agua: S.pasosAgua };
    const clave = claves[material] ?? claves.hierba;
    if (!this.escena.cache.audio.exists(clave)) return;
    this.escena.sound.play(clave, {
      volume: (volumenes[material] ?? S.pasosHierba) * fuerza * this.fundidoActual(),
      detune: (material === 'roca' ? -300 : 0) + (Math.random() - 0.5) * 200,
      rate: material === 'roca' ? 1.1 : 1,
    });
  }

  aterrizaje(material) {
    this.paso(material, S.aterrizaje / Math.max(0.01, S.pasosHierba));
  }

  fundidoActual() {
    return Math.min(1, this.fundido / S.fundidoEntrada);
  }

  // oyente: los pies del Pacbel
  actualizar(dt, oyente) {
    if (!this.activo) return;
    this.fundido += dt;
    const f = this.fundidoActual();
    if (this.musica) this.musica.setVolume(this.volumenMusica * f);
    if (this.lago) {
      // La fuente es la casilla de agua más cercana al Pacbel
      const distancia = (a) => Math.hypot(a.x - oyente.x, a.y - oyente.y);
      const fuente = this.aguas.reduce((mejor, a) => (distancia(a) < distancia(mejor) ? a : mejor), this.aguas[0]);
      this.lago.actualizar(dt, oyente, fuente, f);
    }
  }
}
