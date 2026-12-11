// Escena Arranque: prepara todo lo que el juego necesita antes de empezar.
//
// - Carga y compila los diálogos (data/dialogos/*.ink) y prepara la fuente pixel.
// - Carga el arte hecho con pxl: el Pacbel y el Tigre (assets/sprites/), las baldosas y los
//   decorados del escenario (assets/escenario/) y las capas (assets/capas/).
// - Carga la música y los sonidos (src/sonido.js).
// - Carga los efectos de pixelfx (assets/efectos/): cada uno es una hoja PNG con
//   su JSON, del que salen los cuadros, su duración y si se repite.
// - Dibuja las texturas de la noche (luces, niebla, hojas…) y los retratos.

import { crearFuentePixel } from '../fuente.js';
import { cargarDialogos, compilarDialogos } from '../dialogos.js';
import { cargarRetratos, asegurarRetrato } from '../retratos.js';
import { PERSONAJES } from '../../data/personajes.js';
import { cargarSonidos } from '../sonido.js';
import { cargarCapas } from '../fondo.js';
import { crearTexturasNoche } from '../texturasNoche.js';

// Efectos de pixelfx que usa el juego (assets/efectos/<nombre>.png y .json)
const EFECTOS = ['destello', 'luciernaga', 'polvo', 'aterrizaje', 'brasas', 'onda'];

export class Arranque extends Phaser.Scene {
  constructor() {
    super('Arranque');
  }

  preload() {
    cargarDialogos(this);
    cargarRetratos(this);
    this.load.atlas('pacbel', 'assets/sprites/pacbel.png', 'assets/sprites/pacbel.json');
    this.load.atlas('tigre', 'assets/sprites/tigre.png', 'assets/sprites/tigre.json');
    this.load.atlas('escenario', 'assets/escenario/escenario.png', 'assets/escenario/escenario.json');
    cargarCapas(this);
    cargarSonidos(this);
    for (const efecto of EFECTOS) {
      this.load.aseprite(efecto, `assets/efectos/${efecto}.png`, `assets/efectos/${efecto}.json`);
    }
  }

  create() {
    crearFuentePixel(this);
    compilarDialogos(this);
    crearTexturasNoche(this);
    this.crearEfectos();
    for (const personaje of Object.values(PERSONAJES)) asegurarRetrato(this, personaje);
    this.scene.start('Bosque');
  }

  // ---------- Efectos de pixelfx ----------
  // Cada JSON trae sus cuadros y la duración de cada uno; si el efecto se repite
  // (meta.pixelfx.loop), la animación también.

  crearEfectos() {
    for (const efecto of EFECTOS) {
      const datos = this.cache.json.get(efecto);
      if (!datos || this.anims.exists(efecto)) continue;
      this.anims.create({
        key: efecto,
        frames: datos.frames.map((cuadro) => ({ key: efecto, frame: cuadro.filename, duration: cuadro.duration })),
        repeat: datos.meta.pixelfx?.loop ? -1 : 0,
      });
    }
  }
}
