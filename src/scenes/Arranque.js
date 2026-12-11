// Escena Arranque: prepara todo lo que el juego necesita antes de empezar.
//
// - Carga y compila los diálogos (data/dialogos/*.ink).
// - Prepara la fuente pixel.
// - Carga las baldosas del paquete Ninja Adventure (assets/ninja-adventure/).
// - Convierte en texturas los dibujos hechos con matrices de letras
//   (data/sprites/): el Pacbel, el Tigre, los árboles medianos y grandes, las raíces
//   y la flor del cielo.
// - Carga la música y los sonidos (src/sonido.js).
// - Carga los efectos de pixelfx (assets/efectos/): cada uno es una hoja PNG con
//   su JSON, del que salen los cuadros, su duración y si se repite.
// - Dibuja las texturas de la noche (luces, sombras, niebla…).

import { crearTextura } from '../dibujo.js';
import { crearFuentePixel } from '../fuente.js';
import { cargarDialogos, compilarDialogos } from '../dialogos.js';
import { cargarRetratos, asegurarRetrato } from '../retratos.js';
import { texturaDeMatriz, tiraDeMatrices } from '../matrices.js';
import { crearTilesetSuelo } from '../suelo.js';
import { BALDOSA } from '../medidas.js';
import { PERSONAJES } from '../../data/personajes.js';
import { PACBEL } from '../../data/sprites/pacbel.js';
import { TIGRE } from '../../data/sprites/tigre.js';
import { ARBOLES } from '../../data/sprites/arboles.js';
import { FLOR_DEL_CIELO } from '../../data/sprites/flores.js';
import { ARBOLES_PEQUENOS, DECORADOS, MATAS } from '../../data/decorados.js';
import { cargarSonidos } from '../sonido.js';
import { crearTexturasNoche } from '../texturasNoche.js';

// Efectos de pixelfx que usa el juego (assets/efectos/<nombre>.png y .json)
const EFECTOS = ['brasas', 'destello', 'luciernaga'];

const CARPETA_PAQUETE = 'assets/ninja-adventure/tilesets';

export class Arranque extends Phaser.Scene {
  constructor() {
    super('Arranque');
  }

  preload() {
    cargarDialogos(this);
    cargarRetratos(this);
    this.load.image('ninja_naturaleza', `${CARPETA_PAQUETE}/TilesetNature.png`);
    this.load.image('ninja_suelo', `${CARPETA_PAQUETE}/TilesetFloor.png`);
    this.load.image('ninja_agua', `${CARPETA_PAQUETE}/TilesetWater.png`);
    cargarSonidos(this);
    for (const efecto of EFECTOS) this.load.aseprite(efecto, `assets/efectos/${efecto}.png`, `assets/efectos/${efecto}.json`);
  }

  create() {
    crearFuentePixel(this);
    compilarDialogos(this);

    crearTilesetSuelo(this);
    this.crearPacbel();
    this.crearTigre();
    this.crearArboles();
    this.crearDecorados();
    this.crearFlorDelCielo();
    this.crearSombraYPolvo();
    crearTexturasNoche(this);
    this.crearEfectos();
    for (const personaje of Object.values(PERSONAJES)) asegurarRetrato(this, personaje);

    this.scene.start('Bosque');
  }

  // ---------- El Pacbel (16×32) ----------
  // Una tira por animación: "arastor_caminar_abajo", "arastor_reposo_derecha"…
  // También quedan las texturas sueltas "arastor_abajo", "arastor_arriba",
  // "arastor_izquierda" y "arastor_derecha" (el Pacbel quieto), como en la v0.1.

  crearPacbel() {
    for (const [nombre, cuadros] of Object.entries(PACBEL.animaciones)) {
      tiraDeMatrices(this, `arastor_${nombre}`, cuadros);
    }
    for (const direccion of ['abajo', 'arriba', 'izquierda', 'derecha']) {
      texturaDeMatriz(this, `arastor_${direccion}`, PACBEL.animaciones[`reposo_${direccion}`][0]);
    }
  }

  // ---------- El Tigre ----------

  crearTigre() {
    for (const [nombre, cuadros] of Object.entries(TIGRE.animaciones)) {
      tiraDeMatrices(this, `tigre_${nombre}`, cuadros);
    }

    // Resplandor cálido de la melena, visible desde lejos (por bandas, al estilo pixel)
    const RADIO = 96;
    crearTextura(this, 'resplandor_tigre', RADIO * 2, RADIO * 2, (ctx) => {
      for (let y = 0; y < RADIO * 2; y++) {
        for (let x = 0; x < RADIO * 2; x++) {
          const distancia = Math.hypot(x - RADIO + 0.5, y - RADIO + 0.5) / RADIO;
          if (distancia >= 1) continue;
          const intensidad = Math.round((1 - distancia) ** 2 * 10) / 10;   // 10 bandas
          if (intensidad <= 0) continue;
          ctx.fillStyle = `rgba(255, 140, 50, ${(intensidad * 0.28).toFixed(2)})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    });
  }

  // ---------- Árboles ----------
  // Medianos y grandes: matrices. Pequeños: recortes del paquete, copiados a su
  // propia textura para poder cambiarles algún color. Todos se llaman "arbol_<nombre>".

  crearArboles() {
    for (const [nombre, arbol] of Object.entries(ARBOLES)) {
      texturaDeMatriz(this, `arbol_${nombre}`, arbol.matriz);
    }
    for (const [nombre, recorte] of Object.entries(ARBOLES_PEQUENOS)) {
      this.copiarRecorte(`arbol_${nombre}`, recorte, recorte.colores);
    }
  }

  // ---------- Decorados del paquete ----------

  crearDecorados() {
    for (const [nombre, decorado] of Object.entries(DECORADOS)) {
      (decorado.variantes ?? []).forEach((recorte, n) => this.copiarRecorte(`deco_${nombre}_${n}`, recorte, decorado.colores));
    }
    MATAS.variantes.forEach((recorte, n) => this.agregarRecorte(`mata_${n}`, { ...recorte, ancho: 1, alto: 1 }));
  }

  // Añade un cuadro con nombre a la textura del paquete
  agregarRecorte(nombre, { col, fila, ancho = 1, alto = 1 }) {
    const textura = this.textures.get('ninja_naturaleza');
    if (textura.has(nombre)) return;
    textura.add(nombre, 0, col * BALDOSA, fila * BALDOSA, ancho * BALDOSA, alto * BALDOSA);
  }

  // Copia un recorte del paquete a una textura propia, cambiando colores si se pide
  // El recorte se da en baldosas (col, fila, ancho, alto) o, si no cae justo en la
  // cuadrícula, en píxeles (px: [x, y, ancho, alto]).
  copiarRecorte(clave, { col, fila, ancho = 1, alto = 1, px }, colores = {}) {
    if (this.textures.exists(clave)) return;
    const [x, y, w, h] = px ?? [col * BALDOSA, fila * BALDOSA, ancho * BALDOSA, alto * BALDOSA];
    const origen = this.textures.get('ninja_naturaleza').getSourceImage();
    const lienzo = this.textures.createCanvas(clave, w, h);
    const ctx = lienzo.getContext();
    ctx.drawImage(origen, x, y, w, h, 0, 0, w, h);
    const cambios = Object.entries(colores).map(([de, a]) => [parseInt(de.slice(1), 16), parseInt(a.slice(1), 16)]);
    if (cambios.length) {
      const datos = ctx.getImageData(0, 0, w, h);
      const p = datos.data;
      for (let i = 0; i < p.length; i += 4) {
        const color = (p[i] << 16) | (p[i + 1] << 8) | p[i + 2];
        const cambio = cambios.find(([de]) => de === color);
        if (!cambio) continue;
        p[i] = cambio[1] >> 16; p[i + 1] = (cambio[1] >> 8) & 255; p[i + 2] = cambio[1] & 255;
      }
      ctx.putImageData(datos, 0, 0);
    }
    lienzo.refresh();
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

  // ---------- La flor del cielo (matriz de data/sprites/flores.js) ----------

  crearFlorDelCielo() {
    texturaDeMatriz(this, 'flor_del_cielo', FLOR_DEL_CIELO.matriz);
  }

  // ---------- Sombra ovalada y motas de polvo ----------

  crearSombraYPolvo() {
    // Sombra suave bajo los pies: un óvalo de 14×5, más oscuro en el centro
    crearTextura(this, 'sombra', 14, 5, (ctx) => {
      ctx.fillStyle = 'rgba(10, 14, 20, 0.22)';
      ctx.fillRect(3, 0, 8, 5);
      ctx.fillRect(1, 1, 12, 3);
      ctx.fillRect(0, 2, 14, 1);
      ctx.fillStyle = 'rgba(10, 14, 20, 0.18)';
      ctx.fillRect(3, 1, 8, 3);
    });
    // Mota de polvo: 2×2 píxeles color tierra clara
    crearTextura(this, 'polvo', 2, 2, (ctx) => {
      ctx.fillStyle = '#c9a77c';
      ctx.fillRect(0, 0, 2, 2);
      ctx.fillStyle = '#e6cfa6';
      ctx.fillRect(0, 0, 1, 1);
    });
  }
}
