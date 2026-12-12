// Capas del fondo y del primer plano, cada una a su velocidad (parallax).
// Qué capas hay, sus velocidades y dónde van las piezas: data/capas.js.
//
// Todas se dibujan fijas en la pantalla y se colocan a mano en cada fotograma según
// la posición de la cámara: así cada capa puede tener su velocidad horizontal y
// vertical, repetirse a lo ancho y rellenar hasta abajo para no dejar huecos.

import { CAPAS } from '../data/capas.js';
import { ANCHO, ALTO, BALDOSA } from '../data/pantalla.js';
import { AMBIENTE } from '../data/ambiente.js';
import { SILENCIO } from '../data/silencio.js';

// Profundidades: el fondo por detrás del escenario, el primer plano por delante de todo
const PROFUNDIDAD_FONDO = 0;
const PROFUNDIDAD_DELANTE = 40;

export function cargarCapas(escena) {
  const imagenes = new Set();
  for (const capa of CAPAS) {
    if (typeof capa !== 'object') continue;
    if (capa.imagen) imagenes.add(capa.imagen);
    for (const pieza of capa.piezas ?? []) imagenes.add(pieza.imagen);
  }
  for (const nombre of imagenes) escena.load.image(`capa_${nombre}`, `assets/capas/${nombre}.png`);
}

export class Fondo {
  // camaraYMaxima: scrollY de la cámara cuando está abajo del todo
  constructor(escena, camaraYMaxima) {
    this.escena = escena;
    this.camaraYMaxima = camaraYMaxima;
    this.capas = [];
    let profundidad = PROFUNDIDAD_FONDO;
    for (const datos of CAPAS) {
      if (typeof datos !== 'object') continue;     // 'escenario' marca dónde va el plano jugable
      const base = datos.delante ? PROFUNDIDAD_DELANTE : profundidad;
      profundidad += 0.01;
      const capa = { datos, objetos: [], deriva: 0, transicionLuz: null };
      const alfa = datos.alfa ?? 1;
      if (datos.imagen) {
        const clave = `capa_${datos.imagen}`;
        const fuente = escena.textures.get(clave).getSourceImage();
        if (datos.repetir) {
          capa.imagen = escena.add.tileSprite(0, 0, ANCHO, fuente.height, clave).setOrigin(0, 0);
        } else {
          capa.imagen = escena.add.image(0, 0, clave).setOrigin(0, 0);
        }
        capa.imagen.setScrollFactor(0).setDepth(base).setAlpha(alfa);
        capa.alto = fuente.height;
        if (datos.relleno) {
          capa.relleno = escena.add.rectangle(0, 0, ANCHO, ALTO, Phaser.Display.Color.HexStringToColor(datos.relleno).color)
            .setOrigin(0, 0).setScrollFactor(0).setDepth(base - 0.001);
        }
      }
      for (const pieza of datos.piezas ?? []) {
        const imagen = escena.add.image(0, 0, `capa_${pieza.imagen}`).setOrigin(0.5, 0).setScrollFactor(0).setDepth(base).setAlpha(alfa);
        capa.objetos.push({ pieza, imagen });
      }
      this.capas.push(capa);
    }
  }

  // Todos los objetos de las capas (para que la escena elija con qué cámara se ven)
  get objetos() {
    return this.capas.flatMap((c) => [c.imagen, c.relleno, ...c.objetos.map((o) => o.imagen)].filter(Boolean));
  }

  // camX, camY: scroll de la cámara; dt en ms
  actualizar(camX, camY, dt) {
    const centro = camX + ANCHO / 2;
    for (const capa of this.capas) {
      const d = capa.datos;
      const bajada = (this.camaraYMaxima - camY) * (d.velocidadY ?? 0);
      if (capa.imagen) {
        const y = Math.round((d.y ?? 0) + bajada);
        capa.imagen.y = y;
        if (d.repetir) {
          capa.deriva += ((d.deriva ?? 0) * dt) / 1000;
          capa.imagen.tilePositionX = Math.round(camX * d.velocidad + capa.deriva);
        }
        if (capa.relleno) {
          capa.relleno.y = y + capa.alto - 1;
          capa.relleno.height = Math.max(0, ALTO - capa.relleno.y);
          capa.relleno.setSize(ANCHO, capa.relleno.height);
        }
      }
      for (const { pieza, imagen } of capa.objetos) {
        // "en": la columna del mapa en que la pieza queda en el centro de la pantalla
        const x = ANCHO / 2 + (pieza.en * BALDOSA - centro) * d.velocidad;
        imagen.x = Math.round(x);
        imagen.y = Math.round(pieza.y + bajada);
        imagen.setVisible(x + imagen.width / 2 > 0 && x - imagen.width / 2 < ANCHO);
      }
    }
  }

  cambiarAmbiente(valores, duracion = 4000) {
    const brilloNoche = AMBIENTE.noche.brillo;
    const brilloSilencio = SILENCIO.ambiente.brillo;
    const brillo = valores.brillo ?? brilloNoche;
    const presencia = Math.max(0, Math.min(1, (brillo - brilloSilencio) / (brilloNoche - brilloSilencio)));
    for (const capa of this.capas) {
      if (!capa.datos.luzAmbiente || !capa.imagen) continue;
      capa.transicionLuz?.remove();
      const desde = capa.imagen.alpha;
      const hasta = (capa.datos.alfa ?? 1) * presencia;
      capa.transicionLuz = this.escena.tweens.addCounter({
        from: desde,
        to: hasta,
        duration: duracion,
        ease: 'Sine.easeInOut',
        onUpdate: (tween) => capa.imagen.setAlpha(tween.getValue()),
        onComplete: () => { capa.transicionLuz = null; },
      });
    }
  }
}
