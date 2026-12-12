// Música y sonidos del bosque.
//
// - Nada suena hasta el primer toque, clic o tecla (los navegadores no dejan sonar una
//   página antes de que la persona haga algo); entonces todo entra con un fundido. El
//   audio se reanuda dentro de ese mismo toque (en iPhone y iPad tiene que ser así).
//   Si aun así sigue bloqueado, un aviso discreto pide tocar la pantalla.
// - Al volver al juego (tras cambiar de app o bloquear la pantalla) el audio se reanuda.
// - La tecla M silencia y devuelve el sonido.
// - Pasos al ritmo de los pies: distintos sobre hierba, sobre roca y dentro del agua.
//   Al aterrizar, un paso más fuerte.
// - El lago suena solo cerca del agua (SonidoCercano, src/sonidoCercano.js).
// Volúmenes en data/ambiente.js (sonido) y data/musica.js.

import { AMBIENTE } from '../data/ambiente.js';
import { MUSICA } from '../data/musica.js';
import { BALDOSA } from '../data/pantalla.js';
import { SILENCIO } from '../data/silencio.js';
import { SonidoCercano } from './sonidoCercano.js';

const S = AMBIENTE.sonido;
const limitar = (valor) => Math.max(0, Math.min(1, valor));
const atenuar = (valor, [inicio, fin]) => 1 - limitar((valor - inicio) / Math.max(0.01, fin - inicio));

// Carga la música y los sonidos (se llama desde el preload de Arranque)
export function cargarSonidos(escena) {
  // Safari (iPhone, iPad y Mac) recibe primero el .mp3: no siempre lee bien el .ogg
  const d = escena.sys.game.device;
  const safari = d.os.iOS || d.os.iPad || d.browser.safari;
  for (const [nombre, pieza] of Object.entries(MUSICA)) {
    const archivos = safari ? [...pieza.archivos].sort((a, b) => b.endsWith('.mp3') - a.endsWith('.mp3')) : pieza.archivos;
    escena.load.audio(`musica_${nombre}`, archivos);
  }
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
    this.silencioObjetivo = 0;
    this.silencioActual = 0;
    this.pasoNumero = 0;
    this.aguas = aguas.map(({ x, y }) => ({ x: x * BALDOSA + BALDOSA / 2, y: (y + 1) * BALDOSA }));

    const teclado = escena.input.keyboard;
    escena.input.gamepad?.once('down', () => this.empezar());
    teclado.on('keydown-M', () => { escena.sound.mute = !escena.sound.mute; });

    // Primer toque, clic o tecla: se despierta el audio dentro del mismo gesto. Se sigue
    // escuchando siempre, por si el aparato lo vuelve a dormir (llamada, pantalla bloqueada)
    this.alGesto = () => this.despertar();
    for (const evento of ['pointerdown', 'touchend', 'keydown', 'click']) window.addEventListener(evento, this.alGesto, true);
    this.alVolver = () => { if (document.visibilityState === 'visible') this.despertar(); };
    document.addEventListener('visibilitychange', this.alVolver);
    escena.events.once('shutdown', () => {
      for (const evento of ['pointerdown', 'touchend', 'keydown', 'click']) window.removeEventListener(evento, this.alGesto, true);
      document.removeEventListener('visibilitychange', this.alVolver);
      this.aviso?.remove();
    });
    this.revisarBloqueo = escena.time.addEvent({ delay: 800, loop: true, callback: () => this.mostrarAviso() });
  }

  // Reanuda el audio del navegador (debe llamarse dentro de un toque o tecla) y empieza
  despertar() {
    const sonido = this.escena.sound;
    const contexto = sonido.context;
    if (contexto && contexto.state !== 'running') contexto.resume().catch(() => {});
    this.intentado = true;
    this.empezar();
    this.mostrarAviso();
  }

  // ¿El navegador deja sonar? (sin audio web, no hay nada que desbloquear)
  get bloqueado() {
    const contexto = this.escena.sound.context;
    return !!contexto && contexto.state !== 'running';
  }

  // "Toca para activar el sonido": en pantallas táctiles desde el principio; en el
  // computador, solo si tras una tecla o clic el sonido siguió bloqueado
  mostrarAviso() {
    const tactil = navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches;
    const ver = this.bloqueado && (this.intentado || tactil);
    if (ver && !this.aviso) {
      this.aviso = document.createElement('div');
      this.aviso.id = 'aviso-sonido';
      this.aviso.textContent = 'Toca para activar el sonido';
      Object.assign(this.aviso.style, {
        position: 'fixed', left: '50%', top: '10px', transform: 'translateX(-50%)', zIndex: 4,
        padding: '4px 12px', borderRadius: '3px', pointerEvents: 'none',
        background: 'rgba(11, 10, 15, 0.7)', border: '1px solid rgba(201, 169, 106, 0.6)',
        color: '#e8dcc0', font: '14px "Pixelify Sans", sans-serif', opacity: '0.85',
      });
      document.body.appendChild(this.aviso);
    } else if (!ver && this.aviso) {
      this.aviso.remove();
      this.aviso = null;
    }
  }

  empezar() {
    const sonido = this.escena.sound;
    if (sonido.locked) {
      if (!this.esperandoDesbloqueo) sonido.once('unlocked', () => this.empezar());
      this.esperandoDesbloqueo = true;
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
      volume: (volumenes[material] ?? S.pasosHierba) * fuerza * this.fundidoEntrada()
        * atenuar(this.silencioActual, SILENCIO.sonido.pasos),
      detune: (material === 'roca' ? -300 : 0) + (Math.random() - 0.5) * 200,
      rate: material === 'roca' ? 1.1 : 1,
    });
  }

  aterrizaje(material) {
    this.paso(material, S.aterrizaje / Math.max(0.01, S.pasosHierba));
  }

  fundidoEntrada() {
    return Math.min(1, this.fundido / S.fundidoEntrada);
  }

  fundidoActual() {
    return this.fundidoEntrada() * atenuar(this.silencioActual, SILENCIO.sonido.tigre);
  }

  aplicarSilencio(valor) {
    this.silencioObjetivo = limitar(valor);
  }

  // oyente: los pies del Pacbel
  actualizar(dt, oyente) {
    if (!this.activo) return;
    this.fundido += dt;
    const pasoSuave = 1 - Math.exp(-dt / SILENCIO.sonido.suavizado);
    this.silencioActual += (this.silencioObjetivo - this.silencioActual) * pasoSuave;
    if (this.musica) this.musica.setVolume(this.volumenMusica * this.fundidoEntrada()
      * atenuar(this.silencioActual, SILENCIO.sonido.musica));
    if (this.lago) {
      // La fuente es la casilla de agua más cercana al Pacbel
      const distancia = (a) => Math.hypot(a.x - oyente.x, a.y - oyente.y);
      const fuente = this.aguas.reduce((mejor, a) => (distancia(a) < distancia(mejor) ? a : mejor), this.aguas[0]);
      this.lago.actualizar(dt, oyente, fuente, this.fundidoEntrada()
        * atenuar(this.silencioActual, SILENCIO.sonido.lago));
    }
  }
}
