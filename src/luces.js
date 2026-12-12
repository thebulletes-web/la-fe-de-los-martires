// Luces de la noche, vistas de lado:
//
// - Rayos de luz de luna que caen entre las copas hasta el suelo, con una mancha
//   suave donde tocan tierra.
// - Halo plateado tenue en las flores del cielo, que de vez en cuando destellan
//   (efecto "destello", de pixelfx).
// - Un brillo se desliza de vez en cuando sobre el agua del lago.
//
// Las luces se suman a la imagen (mezcla aditiva) y se dibujan con la cámara de
// encima, sin el filtro de la noche, para que conserven su color.
// Los valores están en data/ambiente.js.

import { AMBIENTE } from '../data/ambiente.js';
import { SILENCIO } from '../data/silencio.js';
import { BALDOSA } from '../data/pantalla.js';

const L = AMBIENTE.luces;

const PROFUNDIDAD_RAYOS = 1;
const PROFUNDIDAD_HALOS = 2;
const PROFUNDIDAD_DESTELLOS = 3;

// Cabezas de las tres flores de plata (respecto a la base de flor_cielo, 9×14)
const CABEZAS_FLOR = [{ x: 0, y: -10 }, { x: -3, y: -8 }, { x: 3, y: -11 }];

const entre = ([a, b]) => a + Math.random() * (b - a);

export class Luces {
  // ponerEncima(objeto): lo pasa a la cámara de encima (sin filtro)
  constructor(escena, escenario, ponerEncima) {
    this.escena = escena;
    this.escenario = escenario;
    this.silencio = 0;
    this.crearRayos(ponerEncima);
    this.crearFlores(ponerEncima);
    this.crearHongos(ponerEncima);
    this.prepararAgua(ponerEncima);
    this.hastaDestello = entre(L.pausaDestelloFlores);
    this.hastaBrilloAgua = entre(L.pausaBrilloAgua);
  }

  // ---------- Rayos de luna ----------

  crearRayos(ponerEncima) {
    this.claros = L.claros.map((c) => {
      const x = c.x * BALDOSA + BALDOSA / 2;
      const suelo = this.escenario.superficieDebajo(x, 0);
      const ancho = c.ancho * BALDOSA;
      const rayo = this.escena.add.image(x, suelo, 'rayo_luna')
        .setOrigin(0.5, 1)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(L.colorLuna)
        .setAlpha(L.intensidadClaros)
        .setDepth(PROFUNDIDAD_RAYOS)
        .setDisplaySize(ancho * 1.6, suelo);
      const charco = this.escena.add.image(x, suelo, 'luz_suave')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(L.colorLuna)
        .setAlpha(L.intensidadClaros * 1.4)
        .setDepth(PROFUNDIDAD_RAYOS)
        .setDisplaySize(ancho * 2.2, ancho * 0.6);
      ponerEncima(rayo);
      ponerEncima(charco);
      return { x, suelo, ancho, rayo, charco };
    });
  }

  // ---------- Flores del cielo ----------

  crearFlores(ponerEncima) {
    this.flores = this.escenario.flores.map((flor) => {
      const halo = this.escena.add.image(flor.x, flor.y - 9, 'halo_flor')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(L.colorFlores)
        .setAlpha(L.brilloFlores)
        .setDepth(PROFUNDIDAD_HALOS);
      ponerEncima(halo);
      return { x: flor.x, y: flor.y, halo, comida: false };
    });
    this.destellos = [0, 1, 2].map(() => {
      const d = this.escena.add.sprite(0, 0, 'destello', 'destello 0').setVisible(false).setDepth(PROFUNDIDAD_DESTELLOS);
      d.on('animationcomplete', () => d.setVisible(false));
      ponerEncima(d);
      return d;
    });
  }

  crearHongos(ponerEncima) {
    this.hongos = this.escenario.decorados.filter(({ letra }) => letra === 'g').map((hongo) => {
      const halo = this.escena.add.image(hongo.x, hongo.y - 5, 'halo_hongo')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(L.colorHongos)
        .setAlpha(L.brilloHongos)
        .setDepth(PROFUNDIDAD_HALOS);
      ponerEncima(halo);
      return halo;
    });
  }

  aplicarSilencio(valor) {
    this.silencio = Math.max(0, Math.min(1, valor));
    const presencia = 1 - Math.max(0, Math.min(1, this.silencio / 0.62));
    for (const flor of this.flores) flor.halo.setAlpha(L.brilloFlores * presencia * (flor.comida ? 0.25 : 1));
    for (const hongo of this.hongos) hongo.setAlpha(L.brilloHongos * presencia);
    for (const claro of this.claros) {
      const intensidad = L.intensidadClaros * presencia;
      claro.rayo.setAlpha(intensidad);
      claro.charco.setAlpha(intensidad * 1.4);
    }
    if (this.silencio >= 0.94) for (const destello of this.destellos) destello.setVisible(false);
  }

  consumirFlor(x, y) {
    const flor = this.flores.find((actual) => actual.x === x && actual.y === y);
    if (flor) flor.comida = true;
  }

  destellarFlor(vista) {
    if (this.silencio >= 0.94) return;
    const cerca = this.flores.filter((f) => vista.contains(f.x, f.y - 8));
    const libre = this.destellos.find((d) => !d.visible);
    if (!cerca.length || !libre) return;
    const flor = cerca[Math.floor(Math.random() * cerca.length)];
    const cabeza = CABEZAS_FLOR[Math.floor(Math.random() * CABEZAS_FLOR.length)];
    libre.setPosition(flor.x + cabeza.x, flor.y + cabeza.y).setVisible(true).play('destello');
  }

  // ---------- Agua ----------

  prepararAgua(ponerEncima) {
    this.aguas = this.escenario.agua.map(({ x, y }) => ({ x: x * BALDOSA, y: y * BALDOSA + 9 }));
    this.brillosAgua = [0, 1, 2].map(() => {
      const b = this.escena.add.image(0, 0, 'brillo_agua')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(L.colorLuna)
        .setVisible(false)
        .setDepth(PROFUNDIDAD_HALOS);
      ponerEncima(b);
      return b;
    });
  }

  brillarAgua(vista) {
    if (this.silencio >= 0.45) return;
    const cerca = this.aguas.filter((a) => vista.contains(a.x + 8, a.y));
    const libre = this.brillosAgua.find((b) => !b.visible);
    if (!cerca.length || !libre) return;
    const casilla = cerca[Math.floor(Math.random() * cerca.length)];
    const x = casilla.x + 2 + Math.floor(Math.random() * 6);
    const y = casilla.y + Math.floor(Math.random() * 4);
    libre.setPosition(x, y).setAlpha(0).setVisible(true);
    this.escena.tweens.add({ targets: libre, x: x + 9, duration: 2000, ease: 'Sine.easeInOut' });
    this.escena.tweens.add({
      targets: libre, alpha: 0.7, duration: 1000, yoyo: true, ease: 'Sine.easeInOut',
      onComplete: () => libre.setVisible(false),
    });
  }

  // ---------- Cada fotograma ----------

  actualizar(dt, vista) {
    this.hastaDestello -= dt;
    if (this.hastaDestello <= 0) {
      this.destellarFlor(vista);
      this.hastaDestello = entre(L.pausaDestelloFlores);
    }
    this.hastaBrilloAgua -= dt;
    if (this.hastaBrilloAgua <= 0) {
      this.brillarAgua(vista);
      this.hastaBrilloAgua = entre(L.pausaBrilloAgua);
    }
  }
}
