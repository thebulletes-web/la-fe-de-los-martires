// Punto de entrada: configuración de Phaser para "La fe de los Mártires".
// Phaser e inkjs se cargan antes como scripts clásicos (lib/) y quedan en
// window.Phaser y window.inkjs.

import { cargarFuente } from './fuente.js';
import { Arranque } from './scenes/Arranque.js';
import { Bosque } from './scenes/Bosque.js';
import { Dialogo } from './scenes/Dialogo.js';

// Versión del juego que se muestra en pantalla
export const VERSION = 'v0.2';

// Resolución interna: todo se dibuja a 480×270 y luego se escala a la ventana
const ANCHO = 480;
const ALTO = 270;

const configuracion = {
  type: Phaser.AUTO,
  parent: 'juego',
  width: ANCHO,
  height: ALTO,
  backgroundColor: '#0b0a0f',
  pixelArt: true,          // sin suavizado: píxeles nítidos
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,               // ocupa la ventana manteniendo la proporción
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false },
  },
  callbacks: {
    // Deja la versión disponible para todas las escenas
    preBoot: (juego) => juego.registry.set('version', VERSION),
  },
  scene: [Arranque, Bosque, Dialogo],
};

// La fuente pixel debe estar lista antes de dibujar cualquier texto
await cargarFuente();
new Phaser.Game(configuracion);
