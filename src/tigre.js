// El gran Tigre rojo, sentado en la frontera Este.
//
// Se arma con capas de 32×32 que comparten el mismo punto de apoyo
// (data/sprites/tigre.js): melena de fuego detrás, cola, cuerpo y cabeza delante.
// - Respira: el pecho sube y baja, y la cabeza sube un píxel al inspirar.
// - Mueve una oreja de vez en cuando, parpadea y mueve la cola cada 2 a 4 segundos.
// - La melena arde en 6 cuadros y suelta brasas (efecto "brasas", de pixelfx). Se
//   dibuja sin el filtro de la noche (es el único fuego del bosque) y por eso trae
//   un juego de cuadros para cada giro de la cabeza, que deja libre la cabeza.
// - Si el Pacbel se acerca, vuelve la cabeza hacia él.
// - Su fuego ilumina el suelo con una luz cálida que late con la melena y se va con él.
// Los ritmos están en data/movimiento.js y las luces en data/ambiente.js.

import { MOVIMIENTO_TIGRE } from '../data/movimiento.js';
import { AMBIENTE } from '../data/ambiente.js';

const T = MOVIMIENTO_TIGRE;
const LUZ = AMBIENTE.luces.luzTigre;

// Dónde va la cola respecto a la esquina del Tigre sentado (32×32)
const POSICION_COLA = { x: 23, y: 14 };
// Cuánto brilla el fuego en cada uno de los 6 cuadros de la melena (1 = lo más vivo)
const VIVEZA_MELENA = [1, 0.82, 0.94, 0.7, 0.9, 0.78];
// Las luces del Tigre se dibujan con la cámara de encima, en este orden
const PROFUNDIDAD_LUZ = 1.5;
const PROFUNDIDAD_MELENA = 3.4;
const PROFUNDIDAD_BRASAS = 3.5;

const entre = ([a, b]) => a + Math.random() * (b - a);

export class Tigre {
  constructor(escena, x, pies, ponerEncima) {
    this.escena = escena;
    this.x = x;
    this.pies = pies;
    this.partiendo = false;
    // Lo vivo que está su fuego (baja a 0 al irse): lo usan la luz y el sonido
    this.intensidad = 1;
    crearAnimaciones(escena);

    // Capas del Tigre sentado
    this.melena = escena.add.sprite(x, pies, 'tigre_melena', 6).setOrigin(0.5, 1).setDepth(PROFUNDIDAD_MELENA);
    this.cola = escena.add.sprite(x - 16 + POSICION_COLA.x, pies - 32 + POSICION_COLA.y, 'tigre_cola', 0).setOrigin(0, 0).setDepth(pies - 0.1);
    this.cuerpo = escena.add.sprite(x, pies, 'tigre_cuerpo', 0).setOrigin(0.5, 1).setDepth(pies);
    this.cabeza = escena.add.sprite(x, pies, 'tigre_cabeza', 4).setOrigin(0.5, 1).setDepth(pies + 0.1);
    this.capas = [this.melena, this.cola, this.cuerpo, this.cabeza];

    // Resplandor grande, visible desde lejos entre los árboles
    this.resplandor = escena.add.image(x, pies - 14, 'resplandor_tigre')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(AMBIENTE.luces.resplandorTigre)
      .setDepth(PROFUNDIDAD_LUZ);
    // Luz cálida sobre el suelo, que late con la melena
    this.luz = escena.add.image(x, pies - 4, 'luz_suave')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(LUZ.color)
      .setScale((LUZ.radio * 2) / 128, (LUZ.radio * 1.4) / 128)
      .setDepth(PROFUNDIDAD_LUZ);
    // Brasas que suben de la melena
    this.brasas = [];
    for (let i = 0; i < AMBIENTE.particulas.brasasTigre; i++) {
      const b = escena.add.sprite(x + (i % 2 ? 5 : -5), pies - 14 - i * 2, 'brasas', 'brasas 0')
        .setOrigin(0.5, 26 / 28)
        .setDepth(PROFUNDIDAD_BRASAS);
      b.play({ key: 'brasas', startFrame: (i * 11) % 24 });
      this.brasas.push(b);
    }
    for (const o of [this.melena, this.resplandor, this.luz, ...this.brasas]) ponerEncima(o);
    this.cuadroFuego = 0;
    this.latir();

    // Relojes de los movimientos
    this.tiempo = 0;
    this.hastaCola = entre(T.pausaCola);
    this.hastaOreja = entre(T.pausaOrejas);
    this.oreja = 0;
    this.hastaParpadeo = entre(T.pausaParpadeo);
    this.parpadeo = 0;
    this.giro = 0;
  }

  latir() {
    if (!this.luz) return;
    const viveza = VIVEZA_MELENA[this.cuadroFuego] ?? 1;
    this.luz.setAlpha(LUZ.intensidad * (1 - LUZ.pulso * (1 - viveza)) * this.intensidad);
  }

  // piesPacbel: { x, y } de los pies del Pacbel
  actualizar(dt, piesPacbel) {
    if (this.partiendo) return;
    this.tiempo += dt;

    // Respiración: inspira (cuadro 1) y espira (cuadro 0)
    const respiro = Math.floor(this.tiempo / T.duracionRespiracion) % 2;
    this.cuerpo.setFrame(respiro);
    this.cabeza.y = this.pies - respiro;
    this.melena.y = this.pies - respiro;

    // Mira al Pacbel si está cerca
    const dx = piesPacbel.x - this.x;
    const cerca = Math.hypot(dx, piesPacbel.y - this.pies) < T.distanciaMirar;
    this.giro = !cerca ? 0 : dx < -T.margenGiro ? -1 : dx > T.margenGiro ? 1 : 0;

    // Oreja
    this.hastaOreja -= dt;
    if (this.hastaOreja <= 0) {
      this.oreja = T.duracionOreja;
      this.hastaOreja = entre(T.pausaOrejas);
    }
    if (this.oreja > 0) this.oreja -= dt;

    // Parpadeo
    this.hastaParpadeo -= dt;
    if (this.hastaParpadeo <= 0) {
      this.parpadeo = T.duracionParpadeo;
      this.hastaParpadeo = entre(T.pausaParpadeo);
    }
    if (this.parpadeo > 0) this.parpadeo -= dt;

    // Melena: cuadro del fuego según el reloj, en el juego de cuadros de este giro
    const fuego = Math.floor((this.tiempo / 1000) * T.fuegoPorSegundo) % 6;
    if (fuego !== this.cuadroFuego) {
      this.cuadroFuego = fuego;
      this.latir();
    }
    this.melena.setFrame((this.giro + 1) * 6 + fuego);

    // Cuadro de la cabeza = (giro + 1) × 4 + orejas × 2 + ojos cerrados
    this.cabeza.setFrame((this.giro + 1) * 4 + (this.oreja > 0 ? 2 : 0) + (this.parpadeo > 0 ? 1 : 0));

    // Cola
    this.hastaCola -= dt;
    if (this.hastaCola <= 0) {
      this.cola.play('tigre_coletazo');
      this.hastaCola = entre(T.pausaCola);
    }
  }

  // Se levanta, camina hacia el Este y se desvanece entre los árboles; su luz se va con él
  partir() {
    this.partiendo = true;
    const escena = this.escena;
    escena.time.delayedCall(700, () => {
      for (const capa of this.capas) capa.destroy();
      this.capas = [];
      this.andando = escena.add.sprite(this.x, this.pies, 'tigre_caminando', 0).setOrigin(0.5, 1).setDepth(this.pies).play('tigre_andar');
      const luces = [this.resplandor, this.luz, ...this.brasas];
      escena.tweens.add({ targets: [this.andando, ...luces], x: '+=64', duration: 3200 });
      escena.tweens.add({ targets: this.andando, alpha: 0, delay: 1400, duration: 1800 });
      escena.tweens.add({
        targets: this,
        intensidad: 0,
        delay: 1000,
        duration: 2200,
        onUpdate: () => {
          this.resplandor.setAlpha(AMBIENTE.luces.resplandorTigre * this.intensidad);
          for (const b of this.brasas) b.setAlpha(this.intensidad);
          this.latir();
        },
        onComplete: () => {
          for (const o of [this.andando, ...luces]) o.destroy();
          this.luz = null;
          this.terminado = true;
        },
      });
    });
  }
}

function crearAnimaciones(escena) {
  if (escena.anims.exists('tigre_andar')) return;
  // Camina hacia el Este: cuatro cuadros
  escena.anims.create({
    key: 'tigre_andar',
    frames: escena.anims.generateFrameNumbers('tigre_caminando', { start: 0, end: 3 }),
    frameRate: 8,
    repeat: -1,
  });
  // Movimiento de cola: alzada, sacudida, alzada y vuelta al reposo
  escena.anims.create({
    key: 'tigre_coletazo',
    frames: [1, 2, 1, 2, 1, 0].map((cuadro) => ({ key: 'tigre_cola', frame: cuadro })),
    frameRate: 7,
  });
}
