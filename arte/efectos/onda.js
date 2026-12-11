// Ondas en el agua del lago a cada paso del Pacbel: dos anillos bajos que se abren
// y se apagan. Pequeño (28×8), en los colores del agua de la noche. Efecto para
// pixelfx, con los anillos de su familia "water" (ring), sin el chapoteo.
import { fit, ease } from "../../../recursos/pixelfx/pixelfx-main/src/core/index.js";
import { ring } from "../../../recursos/pixelfx/pixelfx-main/src/fx/water/_lib.js";

export const meta = {
  name: "Onda", desc: "Ondas pequeñas de un paso en agua poco honda", tags: ["water", "ripples"],
  size: [28, 8], origin: [14, 4], duration: 0.7, loop: false, fps: 20, bg: "ground",
  // Rampa del agua del juego (data/paleta.js), de hondo a brillo
  options: { palette: ["#0f1a2a", "#1a2b40", "#24405a", "#30536f", "#3e6582", "#6d93ae", "#9cbcd2", "#d6e6f0"], seed: 4 },
};

export function create(o) {
  const C = fit(o.palette, 8);
  let t = 0;
  return {
    update(dt) { t += dt; },
    draw(p) {
      for (const [retraso, fuerza] of [[0, 1], [0.16, 0.6]]) {
        const a = t - retraso;
        if (a <= 0) continue;
        const vida = a / (meta.duration - retraso);
        if (vida >= 1) continue;
        const r = 2 + 10 * ease.outCubic(vida);
        ring(p, 0, 0, r, 0.28, fuerza * Math.pow(1 - vida, 1.3), C, { n: 1, seed: o.seed + retraso * 10 });
      }
    },
  };
}
