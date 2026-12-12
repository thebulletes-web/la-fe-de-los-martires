// Vida y reacciones pequeñas del robledal.

import { VIDA } from '../data/vida.js';
import { PROFUNDIDAD } from './escenario.js';

export class Vida {
  constructor(escena, escenario, pacbel) {
    this.escena = escena;
    this.escenario = escenario;
    this.pacbel = pacbel;
    this.tiempo = 0;
  }

  actualizar(dt) {
    this.tiempo += dt;
    const p = this.pacbel.pies;
    const corriendo = Math.abs(this.pacbel.vx) > 90;

    for (const d of this.escenario.decorados) {
      if (!d.imagen) continue;
      const distancia = Math.abs(d.x - p.x);
      if (d.letra === 'Q') {
        const cerca = distancia < VIDA.radioRostro;
        d.imagen.setAlpha(cerca ? 0.82 : 0.22);
        d.imagen.setScale(cerca ? 1.02 : 1);
        d.imagen.setTint(cerca ? 0xcfd5dc : 0x98a0a8);
      } else if (d.letra === 'g') {
        d.imagen.setAlpha(distancia < VIDA.radioHongos ? 1 : 0.72);
        d.imagen.setTint(distancia < VIDA.radioHongos ? 0xbbe0a2 : 0x83a79a);
      } else if ((d.letra === 'm' || d.letra === 'n') && distancia < VIDA.reacciones.matorral) {
        d.imagen.rotation = Math.sin(this.tiempo / 90) * VIDA.reacciones.matorral;
      } else if (d.letra === 'r' && distancia < VIDA.reacciones.criatura && corriendo) {
        this.huir(d.imagen, 28);
        d.letra = '.';
      } else if (d.letra === 'S' && distancia < VIDA.reacciones.criatura && corriendo) {
        this.huir(d.imagen, 52);
        d.letra = '.';
      } else if (d.letra === 'A' && distancia < VIDA.reacciones.criatura && corriendo) {
        this.levantar(d.imagen);
        d.letra = '.';
      }
    }
  }

  huir(imagen, distancia) {
    if (imagen.getData('huyendo')) return;
    imagen.setData('huyendo', true);
    this.escena.tweens.add({
      targets: imagen,
      x: imagen.x + (this.pacbel.x < imagen.x ? distancia : -distancia),
      y: imagen.y - 8,
      duration: 260,
      ease: 'Quad.Out',
      onComplete: () => this.escena.tweens.add({
        targets: imagen,
        alpha: 0,
        duration: 700,
        onComplete: () => imagen.destroy(),
      }),
    });
  }

  levantar(imagen) {
    if (imagen.getData('huyendo')) return;
    imagen.setData('huyendo', true);
    this.escena.tweens.add({
      targets: imagen,
      x: imagen.x + 36,
      y: imagen.y - 32,
      alpha: 0,
      duration: 650,
      ease: 'Cubic.Out',
      onComplete: () => imagen.destroy(),
    });
  }
}
