// Música y sonidos del bosque.
//
// - Nada suena hasta la primera tecla (los navegadores no dejan sonar una página
//   antes de que la persona haga algo); entonces todo entra con un fundido.
// - La tecla M silencia y devuelve el sonido.
// - Pasos suaves al ritmo del polvo de cada pisada, distintos sobre el sendero.
// - El crepitar suave del fuego del Tigre: solo se oye cerca de él (SonidoCercano,
//   src/sonidoCercano.js) y se apaga con un fundido cuando el Tigre se va.
// Volúmenes en data/ambiente.js (sonido) y data/musica.js.

import { AMBIENTE } from '../data/ambiente.js';
import { MUSICA } from '../data/musica.js';
import { BALDOSA } from './medidas.js';
import { SonidoCercano } from './sonidoCercano.js';

const S = AMBIENTE.sonido;

// Carga la música y los sonidos (se llama desde el preload de Arranque)
export function cargarSonidos(escena) {
  for (const [nombre, pieza] of Object.entries(MUSICA)) escena.load.audio(`musica_${nombre}`, pieza.archivos);
  escena.load.audio('paso_hierba_1', 'assets/sonidos/paso_hierba_1.wav');
  escena.load.audio('paso_hierba_2', 'assets/sonidos/paso_hierba_2.wav');
  escena.load.audio('paso_sendero', 'assets/sonidos/paso_sendero.wav');
  escena.load.audio('fuego', 'assets/sonidos/fuego_crepitar.wav');
}

export class Sonido {
  constructor(escena, nombreMusica) {
    this.escena = escena;
    this.nombreMusica = nombreMusica;
    this.activo = false;
    this.pasoNumero = 0;
    this.fuegoApagado = false;

    const teclado = escena.input.keyboard;
    teclado.once('keydown', () => this.empezar());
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
    // El fuego del Tigre (si ya se fue antes de que empezara el sonido, no se crea)
    if (!this.fuegoApagado) {
      const F = S.fuego;
      this.fuegoCercano = new SonidoCercano(this.escena, 'fuego', {
        volumen: F.volumen,
        distanciaPlena: F.distanciaPlena * BALDOSA,
        distanciaSilencio: F.distanciaSilencio * BALDOSA,
        curva: F.curva,
        suavizado: F.suavizado,
      });
    }
  }

  // Un paso: "sendero" o cualquier otro suelo (hierba)
  paso(suelo) {
    if (!this.activo) return;
    this.pasoNumero++;
    const sendero = suelo === 'sendero';
    const clave = sendero ? 'paso_sendero' : `paso_hierba_${1 + (this.pasoNumero % 2)}`;
    if (!this.escena.cache.audio.exists(clave)) return;
    this.escena.sound.play(clave, {
      volume: (sendero ? S.pasosSendero : S.pasosHierba) * this.fundidoActual(),
      detune: (sendero ? -300 : 0) + (Math.random() - 0.5) * 200,
      rate: sendero ? 1.1 : 1,
    });
  }

  // Dónde está el fuego y quién lo escucha, en cada fotograma (puntos { x, y })
  fuego(oyente, fuente) {
    this.oyenteFuego = oyente;
    this.fuenteFuego = fuente;
  }

  // El Tigre se va: el fuego se apaga con un fundido y no vuelve a sonar
  apagarFuego() {
    this.fuegoApagado = true;
    this.fuegoCercano?.apagar(S.fuego.fundidoSalida);
  }

  fundidoActual() {
    return Math.min(1, this.fundido / S.fundidoEntrada);
  }

  actualizar(dt) {
    if (!this.activo) return;
    this.fundido += dt;
    const f = this.fundidoActual();
    if (this.musica) this.musica.setVolume(this.volumenMusica * f);
    this.fuegoCercano?.actualizar(dt, this.oyenteFuego, this.fuenteFuego, f);
  }
}
