// Polvo de un paso al correr o al frenar: unas bocanadas pequeñas que salen hacia
// atrás y se deshacen. Mira al Este (el juego lo voltea). Efecto para pixelfx.
import { Particles, P, Rng, fit } from "../../../recursos/pixelfx/pixelfx-main/src/core/index.js";

export const meta = {
  name: "Polvo", desc: "Bocanadas de polvo de un paso", tags: ["dust"],
  size: [24, 12], origin: [14, 10], duration: 0.42, loop: false, fps: 24, bg: "ground",
  options: { palette: ["#3a4152", "#59627a", "#8a93ab"], seed: 3 },
};

export function create(o) {
  const C = fit(o.palette, 3), R = new Rng(o.seed), ps = new Particles({ rng: R, ground: () => 0 });
  for (let i = 0; i < 5; i++) {
    ps.spawn(P.DUST, R.range(-3, 1), -R.range(0, 2), -R.range(10, 30), -R.range(4, 14), R.range(0.25, 0.4), C[R.chance(0.5) ? 1 : 2], R.range(1.4, 2.4), R.range(0, 0.04));
  }
  let t = 0;
  return { update(dt) { t += dt; ps.update(dt); }, draw(p) { ps.draw(p); } };
}
