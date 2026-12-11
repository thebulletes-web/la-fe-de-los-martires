// Partículas de la noche, pocas y suaves (cantidades en data/ambiente.js):
//
// - Luciérnagas que vagan despacio, más junto al lago (efecto "luciernaga", de pixelfx).
// - Hojas que caen de vez en cuando de las copas cercanas.
// - Motas de polvo flotando en los claros de luna.
// - Niebla muy suave en los bordes de la pantalla, que se mueve despacio.
//
// Solo se mueven las que están cerca de la cámara.

import { AMBIENTE } from '../data/ambiente.js';
import { BALDOSA } from './medidas.js';
import { azar } from './suelo.js';

const P = AMBIENTE.particulas;

const PROFUNDIDAD_LUCIERNAGAS = 4;
const PROFUNDIDAD_NIEBLA = 50;

const entre = ([a, b]) => a + Math.random() * (b - a);

export class Particulas {
  constructor(escena, bosque, claros, copas, ponerEncima) {
    this.escena = escena;
    this.copas = copas;
    this.crearLuciernagas(bosque, ponerEncima);
    this.crearPolvo(claros, ponerEncima);
    this.crearNiebla(ponerEncima);
    this.hojas = [];
    this.hastaHoja = entre(P.pausaHojas);
  }

  // ---------- Luciérnagas ----------

  crearLuciernagas(bosque, ponerEncima) {
    // Casillas libres (hierba o sendero) y, de ellas, las que quedan junto al agua
    const libres = [];
    const orilla = [];
    for (let y = 1; y < bosque.alto - 1; y++) {
      for (let x = 1; x < bosque.ancho - 1; x++) {
        const t = bosque.tipoSuelo(x, y);
        if (t === 'agua' || t === 'bosque') continue;
        libres.push([x, y]);
        let agua = false;
        for (let dy = -2; dy <= 2 && !agua; dy++) for (let dx = -2; dx <= 2; dx++) if (bosque.tipoSuelo(x + dx, y + dy) === 'agua') agua = true;
        if (agua) orilla.push([x, y]);
      }
    }
    const elegir = (lista, n, semilla) => {
      const salida = [];
      for (let i = 0; i < n && lista.length; i++) salida.push(lista[Math.floor(azar(i, semilla, 71) * lista.length)]);
      return salida;
    };
    const casas = [...elegir(orilla, P.luciernagasLago, 3), ...elegir(libres, P.luciernagas - P.luciernagasLago, 5)];
    this.luciernagas = casas.map(([cx, cy], i) => {
      const sprite = this.escena.add.sprite(0, 0, 'luciernaga', 'luciernaga 0')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(0xd8ee80)
        .setDepth(PROFUNDIDAD_LUCIERNAGAS)
        .setVisible(false);
      sprite.play({ key: 'luciernaga', startFrame: i % 20 });
      ponerEncima(sprite);
      return {
        sprite,
        x: cx * BALDOSA + 8 + (azar(i, 9, 13) - 0.5) * 12,
        y: cy * BALDOSA + 4 + (azar(i, 11, 17) - 0.5) * 10,
        // Vaga en lazos lentos y desiguales
        radio: 10 + azar(i, 3, 19) * 14,
        lentitud: [5200 + azar(i, 1, 23) * 4000, 3900 + azar(i, 2, 29) * 3500, 9000 + azar(i, 4, 31) * 5000],
        fase: azar(i, 7, 37) * 100,
      };
    });
  }

  // ---------- Polvo en los claros de luna ----------

  crearPolvo(claros, ponerEncima) {
    this.polvo = [];
    claros.forEach((claro, n) => {
      for (let i = 0; i < P.polvoPorClaro; i++) {
        const mota = this.escena.add.image(claro.x, claro.y, 'mota_luz')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setTint(AMBIENTE.luces.colorLuna)
          .setDepth(PROFUNDIDAD_LUCIERNAGAS)
          .setVisible(false);
        ponerEncima(mota);
        this.polvo.push({
          mota,
          claro,
          dx: (azar(n, i, 41) - 0.5) * claro.radio * 1.1,
          dy: (azar(i, n, 43) - 0.5) * claro.radio * 0.9,
          lentitud: 7000 + azar(n, i, 47) * 6000,
          fase: azar(i, n, 53) * 100,
        });
      }
    });
  }

  // ---------- Niebla de los bordes ----------

  crearNiebla(ponerEncima) {
    const { width, height } = this.escena.scale;
    this.niebla = this.escena.add.image(width / 2, height / 2, 'niebla_borde')
      .setScrollFactor(0)
      .setAlpha(P.niebla)
      .setDepth(PROFUNDIDAD_NIEBLA);
    ponerEncima(this.niebla);
    this.centroNiebla = { x: width / 2, y: height / 2 };
  }

  // ---------- Hojas ----------

  soltarHoja(vista) {
    const copas = this.copas.filter((c) => c.alfa === 1 && vista.contains((c.izquierda + c.derecha) / 2, c.arriba + 6));
    if (!copas.length) return;
    const copa = copas[Math.floor(Math.random() * copas.length)];
    let hoja = this.hojas.find((h) => !h.visible);
    if (!hoja) {
      hoja = this.escena.add.image(0, 0, 'hoja', 'a');
      this.hojas.push(hoja);
    }
    const x = copa.izquierda + 4 + Math.random() * Math.max(1, copa.derecha - copa.izquierda - 8);
    const y = copa.arriba + 6 + Math.random() * Math.max(1, copa.abajo - copa.arriba - 10);
    const caida = 26 + Math.random() * 22;
    const duracion = 3200 + Math.random() * 1600;
    const lado = Math.random() < 0.5 ? -1 : 1;
    hoja.setFrame(Math.random() < 0.5 ? 'a' : 'b').setPosition(x, y).setAlpha(0.9).setVisible(true).setDepth(copa.base + 1);
    const inicio = { x, y };
    this.escena.tweens.addCounter({
      from: 0,
      to: 1,
      duration: duracion,
      onUpdate: (tween) => {
        const k = tween.getValue();
        // Cae balanceándose de un lado a otro
        hoja.setPosition(Math.round(inicio.x + Math.sin(k * Math.PI * 3) * 4 * lado + k * 6 * lado), Math.round(inicio.y + k * caida));
        hoja.setFlipX(Math.cos(k * Math.PI * 3) > 0);
        if (k > 0.7) hoja.setAlpha(0.9 * (1 - (k - 0.7) / 0.3));
      },
      onComplete: () => hoja.setVisible(false),
    });
  }

  // ---------- Cada fotograma ----------

  actualizar(tiempo, dt, vista) {
    const margen = new Phaser.Geom.Rectangle(vista.x - 30, vista.y - 30, vista.width + 60, vista.height + 60);

    for (const l of this.luciernagas) {
      const t = tiempo + l.fase * 1000;
      const x = l.x + Math.sin((t / l.lentitud[0]) * Math.PI * 2) * l.radio + Math.sin((t / l.lentitud[2]) * Math.PI * 2) * l.radio * 0.5;
      const y = l.y + Math.sin((t / l.lentitud[1]) * Math.PI * 2) * l.radio * 0.6 - Math.abs(Math.sin((t / l.lentitud[2]) * Math.PI)) * 4;
      const dentro = margen.contains(x, y);
      l.sprite.setVisible(dentro);
      if (dentro) l.sprite.setPosition(Math.round(x), Math.round(y));
    }

    for (const p of this.polvo) {
      const t = tiempo + p.fase * 1000;
      const x = p.claro.x + p.dx + Math.sin((t / p.lentitud) * Math.PI * 2) * 4;
      const y = p.claro.y + p.dy + Math.sin((t / (p.lentitud * 0.7)) * Math.PI * 2) * 3;
      const dentro = margen.contains(x, y);
      p.mota.setVisible(dentro);
      if (dentro) p.mota.setPosition(Math.round(x), Math.round(y)).setAlpha(0.25 + 0.35 * (0.5 + 0.5 * Math.sin((t / 1700) * Math.PI * 2)));
    }

    // La niebla va y viene despacio
    this.niebla.setPosition(
      Math.round(this.centroNiebla.x + Math.sin(tiempo / 7300) * 12),
      Math.round(this.centroNiebla.y + Math.sin(tiempo / 9100) * 8),
    );

    this.hastaHoja -= dt;
    if (this.hastaHoja <= 0) {
      this.soltarHoja(vista);
      this.hastaHoja = entre(P.pausaHojas);
    }
  }
}
