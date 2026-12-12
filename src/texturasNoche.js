// Texturas de la noche, dibujadas con código: manchas de luz, rayos de luna,
// halos, el brillo del agua, hojas, motas y la niebla (bordes y lago).
// Las luces son blancas y se tiñen al usarlas (luna fría, fuego cálido…).

import { crearTextura } from './dibujo.js';
import { ANCHO, ALTO } from '../data/pantalla.js';

// Curva suave de 1 (centro) a 0 (borde)
const suave = (d) => {
  if (d >= 1) return 0;
  const k = 1 - d;
  return k * k * (3 - 2 * k);
};

// Mancha redonda que se desvanece hacia el borde, de bordes difusos
function mancha(escena, clave, tamano, color, fuerza = 1, curva = suave) {
  crearTextura(escena, clave, tamano, tamano, (ctx) => {
    const datos = ctx.createImageData(tamano, tamano);
    const r = tamano / 2;
    for (let y = 0; y < tamano; y++) {
      for (let x = 0; x < tamano; x++) {
        const a = curva(Math.hypot(x + 0.5 - r, y + 0.5 - r) / r) * fuerza;
        const i = (y * tamano + x) * 4;
        datos.data[i] = color[0];
        datos.data[i + 1] = color[1];
        datos.data[i + 2] = color[2];
        datos.data[i + 3] = Math.round(a * 255);
      }
    }
    ctx.putImageData(datos, 0, 0);
  });
}

export function crearTexturasNoche(escena) {
  // Luz blanca redonda (donde el rayo de luna toca el suelo)
  mancha(escena, 'luz_suave', 128, [255, 255, 255]);

  // Rayo de luna: una columna de luz algo inclinada, de bordes suaves, que se
  // desvanece arriba y se aviva abajo. Se estira al ancho y alto de cada rayo.
  crearTextura(escena, 'rayo_luna', 48, 128, (ctx) => {
    const datos = ctx.createImageData(48, 128);
    for (let y = 0; y < 128; y++) {
      const centro = 24 + (y - 64) * 0.08;
      const alto = (y / 127) ** 0.7 * 0.85 + 0.15;
      for (let x = 0; x < 48; x++) {
        const a = suave(Math.abs(x + 0.5 - centro) / 20) * alto;
        const i = (y * 48 + x) * 4;
        datos.data[i] = datos.data[i + 1] = datos.data[i + 2] = 255;
        datos.data[i + 3] = Math.round(a * 255);
      }
    }
    ctx.putImageData(datos, 0, 0);
  });

  // Niebla baja sobre el agua: una franja suave, más densa abajo
  crearTextura(escena, 'niebla_baja', 64, 16, (ctx) => {
    const datos = ctx.createImageData(64, 16);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 64; x++) {
        const lados = suave(Math.abs(x + 0.5 - 32) / 32);
        const a = lados * Math.sin((y / 15) * Math.PI * 0.5 + 0.2) * (0.7 + 0.3 * Math.sin(x * 0.4));
        const i = (y * 64 + x) * 4;
        datos.data[i] = 170; datos.data[i + 1] = 188; datos.data[i + 2] = 205;
        datos.data[i + 3] = Math.round(Math.max(0, a) * 255);
      }
    }
    ctx.putImageData(datos, 0, 0);
  });
  // Halo pequeño de una flor del cielo
  mancha(escena, 'halo_flor', 14, [255, 255, 255], 1, (d) => suave(d) ** 1.6);
  mancha(escena, 'halo_hongo', 24, [180, 211, 221], 0.6, (d) => suave(d) ** 2);

  // Brillo que se desliza sobre el agua: una raya de 7×1, más clara en el centro
  crearTextura(escena, 'brillo_agua', 7, 1, (ctx) => {
    [0.25, 0.55, 0.85, 1, 0.85, 0.55, 0.25].forEach((a, x) => {
      ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
      ctx.fillRect(x, 0, 1, 1);
    });
  });

  // Hojas que caen: dos formas de 3×2 en verdes de copa
  crearTextura(escena, 'hoja', 6, 2, (ctx) => {
    const p = (c, x, y) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    p('#2f5047', 0, 0); p('#223b37', 1, 0); p('#223b37', 1, 1); p('#3f6656', 2, 1);
    p('#3f6656', 3, 1); p('#2f5047', 4, 1); p('#223b37', 4, 0); p('#19292f', 5, 0);
  });
  const hoja = escena.textures.get('hoja');
  if (!hoja.has('a')) {
    hoja.add('a', 0, 0, 0, 3, 2);
    hoja.add('b', 0, 3, 0, 3, 2);
  }

  // Mota de polvo en la luz: un píxel claro
  crearTextura(escena, 'mota_luz', 1, 1, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 1, 1);
  });

  // Niebla de los bordes: algo más grande que la pantalla (para poder moverla),
  // hecha de manchas suaves que se espesan cerca de los bordes y faltan en el centro
  const margen = 24;
  const w = ANCHO + margen * 2;
  const h = ALTO + margen * 2;
  crearTextura(escena, 'niebla_borde', w, h, (ctx) => {
    const datos = ctx.createImageData(w, h);
    // Ruido suave por suma de ondas (siempre igual: no depende del azar)
    const ruido = (x, y) => (
      Math.sin(x * 0.031 + y * 0.017) + Math.sin(x * 0.013 - y * 0.041 + 1.7)
      + Math.sin((x + y) * 0.023 + 4.1) * 0.7 + Math.sin(x * 0.067 + y * 0.059 + 2.3) * 0.4
    ) / 3.1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        // Cercanía al borde: 1 en el borde, 0 a partir de 90 px hacia dentro
        const borde = Math.min(x, y, w - 1 - x, h - 1 - y) - margen;
        const cerca = Math.max(0, Math.min(1, 1 - borde / 90));
        const a = cerca * cerca * (0.55 + 0.45 * ruido(x, y));
        const i = (y * w + x) * 4;
        datos.data[i] = 150;
        datos.data[i + 1] = 172;
        datos.data[i + 2] = 186;
        datos.data[i + 3] = Math.round(Math.max(0, Math.min(1, a)) * 255);
      }
    }
    ctx.putImageData(datos, 0, 0);
  });
}
