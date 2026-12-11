// Polvo al aterrizar: dos bocanadas bajas que ruedan hacia los lados. Efecto para pixelfx.
import { Particles, P, Rng, fit } from "../../../recursos/pixelfx/pixelfx-main/src/core/index.js";

export const meta = {
  name: "Aterrizaje", desc: "Polvo que rueda a los lados al tocar el suelo", tags: ["dust", "landing"],
  size: [40, 12], origin: [20, 10], duration: 0.5, loop: false, fps: 24, bg: "ground",
  options: { palette: ["#3a4152", "#59627a", "#8a93ab"], seed: 5 },
};

export function create(o) {
  const C = fit(o.palette, 3), R = new Rng(o.seed), ps = new Particles({ rng: R, ground: () => 0 });
  for (let i = 0; i < 10; i++) {
    const s = i % 2 ? 1 : -1;
    ps.spawn(P.DUST, s * R.range(1, 5), -R.range(0, 2), s * R.range(25, 55), -R.range(2, 10), R.range(0.28, 0.48), C[R.chance(0.5) ? 1 : 2], R.range(1.5, 2.6), R.range(0, 0.03));
  }
  let t = 0;
  return { update(dt) { t += dt; ps.update(dt); }, draw(p) { ps.draw(p); } };
}
