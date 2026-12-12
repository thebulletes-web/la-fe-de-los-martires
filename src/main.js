// Punto de entrada: configuración de Phaser para "La fe de los Mártires".
// Phaser e inkjs se cargan antes como scripts clásicos (lib/) y quedan en
// window.Phaser y window.inkjs.

import { cargarFuente } from './fuente.js';
import { cargarFuenteNitida } from './capaNitida.js';
import { ANCHO, ALTO } from '../data/pantalla.js';
import { Arranque } from './scenes/Arranque.js';
import { Bosque } from './scenes/Bosque.js';
import { Dialogo } from './scenes/Dialogo.js';
import { cuidarElFoco } from './foco.js';

// Versión del juego que se muestra en pantalla
export const VERSION = 'v0.4.2';

// Ampliación entera más grande que cabe en la ventana (×1, ×2, ×3…).
// Nunca se amplía por un número con decimales: los píxeles quedarían desiguales.
// Lo que sobra alrededor queda como borde oscuro.
// El zoom se cuenta en píxeles reales de la pantalla: cada píxel del juego ocupa un número
// entero de ellos (nítido) y en celulares, que tienen muchos píxeles por punto, llena más pantalla
function zoomEntero() {
  const ppp = window.devicePixelRatio || 1;
  return Math.max(1, Math.floor(Math.min(window.innerWidth * ppp / ANCHO, window.innerHeight * ppp / ALTO))) / ppp;
}

const configuracion = {
  type: Phaser.AUTO,
  parent: 'juego',
  width: ANCHO,
  height: ALTO,
  backgroundColor: '#0b0a0f',
  pixelArt: true,          // sin suavizado: píxeles nítidos
  roundPixels: true,
  fps: { target: 60 },
  scale: {
    mode: Phaser.Scale.NONE,             // tamaño fijo, ampliado por un número entero
    zoom: zoomEntero(),
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  // El mando se lee junto con el teclado (src/controles.js)
  input: { gamepad: true },
  callbacks: {
    // Deja la versión disponible para todas las escenas
    preBoot: (juego) => juego.registry.set('version', VERSION),
  },
  scene: [Arranque, Bosque, Dialogo],
};

// Las fuentes deben estar listas antes de dibujar cualquier texto
await Promise.all([cargarFuente(), cargarFuenteNitida()]);
const juego = new Phaser.Game(configuracion);

// Al cambiar el tamaño de la ventana (y al terminar de arrancar) se recalcula la ampliación entera
function ajustarZoom() {
  const zoom = zoomEntero();
  if (juego.scale.zoom !== zoom) juego.scale.setZoom(zoom);
  else juego.scale.refresh();
}
window.addEventListener('resize', ajustarZoom);
juego.events.once('ready', () => {
  ajustarZoom();
  // Teclas que no deben sacar del juego y pausa suave al perder el foco (src/foco.js)
  cuidarElFoco(juego);
});
