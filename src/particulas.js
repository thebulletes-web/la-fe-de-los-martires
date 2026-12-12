// Partículas de la noche, pocas y suaves (cantidades en data/ambiente.js):
//
// - Luciérnagas que vagan despacio sobre el suelo, más junto al lago (efecto
//   "luciernaga", de pixelfx).
// - Hojas que caen de las copas, cerca de la cámara.
// - Motas de polvo flotando en los rayos de luna.
// - Niebla suave en los bordes de la pantalla y una franja baja sobre el lago.
// - La hierba que se mece.
// - El polvo de los pasos, del frenado y del aterrizaje (efectos "polvo" y
//   "aterrizaje", escritos para pixelfx en arte/efectos/).
//
// Solo se mueven las que están cerca de la cámara.

import { AMBIENTE } from '../data/ambiente.js';
import { SILENCIO } from '../data/silencio.js';
import { ANCHO, ALTO, BALDOSA } from '../data/pantalla.js';
import { PROFUNDIDAD } from './escenario.js';

const P = AMBIENTE.particulas;

const PROFUNDIDAD_LUCIERNAGAS = 4;
const PROFUNDIDAD_NIEBLA = 50;

const entre = ([a, b]) => a + Math.random() * (b - a);
// Número fijo entre 0 y 1 a partir de unos enteros (las luciérnagas viven siempre en el mismo sitio)
const fijo = (a, b, c) => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

export class Particulas {
  constructor(escena, escenario, claros, pacbel, ponerEncima) {
    this.escena = escena;
    this.escenario = escenario;
    this.pacbel = pacbel;
    this.ponerEncima = ponerEncima;
    this.silencioObjetivo = 0;
    this.silencio = 0;
    this.crearLuciernagas();
    this.crearPolvoDeLuz(claros);
    this.crearNiebla();
    this.hojas = [];
    this.hastaHoja = entre(P.pausaHojas);
    this.polvos = [];
  }

  // ---------- Luciérnagas ----------

  crearLuciernagas() {
    const agua = this.escenario.columnasDeAgua();
    const columnas = [];
    for (let i = 0; i < P.luciernagas; i++) {
      if (i < P.luciernagasLago && agua.length) columnas.push(agua[Math.floor(fijo(i, 1, 3) * agua.length)] + (fijo(i, 2, 5) - 0.5) * 6);
      else columnas.push(2 + fijo(i, 3, 7) * (this.escenario.ancho - 4));
    }
    this.luciernagas = columnas.map((col, i) => {
      const x = col * BALDOSA;
      const suelo = this.escenario.superficieDebajo(x, 0);
      const sprite = this.escena.add.sprite(0, 0, 'luciernaga', 'luciernaga 0')
        .setBlendMode(Phaser.BlendModes.ADD).setTint(0xd8ee80).setDepth(PROFUNDIDAD_LUCIERNAGAS).setVisible(false);
      sprite.play({ key: 'luciernaga', startFrame: i % 20 });
      this.ponerEncima(sprite);
      return {
        sprite, x, y: suelo - 12 - fijo(i, 4, 11) * 36,
        radio: 10 + fijo(i, 5, 13) * 14,
        lentitud: [5200 + fijo(i, 6, 17) * 4000, 3900 + fijo(i, 7, 19) * 3500, 9000 + fijo(i, 8, 23) * 5000],
        fase: fijo(i, 9, 29) * 100,
      };
    });
  }

  // ---------- Polvo en los rayos de luna ----------

  crearPolvoDeLuz(claros) {
    this.polvoLuz = [];
    claros.forEach((claro, n) => {
      for (let i = 0; i < P.polvoPorClaro; i++) {
        const mota = this.escena.add.image(0, 0, 'mota_luz')
          .setBlendMode(Phaser.BlendModes.ADD).setTint(AMBIENTE.luces.colorLuna).setDepth(PROFUNDIDAD_LUCIERNAGAS).setVisible(false);
        this.ponerEncima(mota);
        this.polvoLuz.push({
          mota, x: claro.x + (fijo(n, i, 41) - 0.5) * claro.ancho, y: claro.suelo - 10 - fijo(i, n, 43) * 70,
          lentitud: 7000 + fijo(n, i, 47) * 6000, fase: fijo(i, n, 53) * 100,
        });
      }
    });
  }

  // ---------- Niebla ----------

  crearNiebla() {
    this.niebla = this.escena.add.image(ANCHO / 2, ALTO / 2, 'niebla_borde').setScrollFactor(0).setAlpha(P.niebla).setDepth(PROFUNDIDAD_NIEBLA);
    this.ponerEncima(this.niebla);
    // Franja baja sobre cada tramo de agua
    this.nieblasLago = [];
    const agua = this.escenario.columnasDeAgua();
    let inicio = null;
    agua.forEach((col, i) => {
      if (inicio === null) inicio = col;
      if (agua[i + 1] !== col + 1) {
        const fila = this.escenario.agua.find((a) => a.x === col).y;
        const x = ((inicio + col + 1) / 2) * BALDOSA;
        const n = this.escena.add.image(x, (fila + 1) * BALDOSA - 4, 'niebla_baja')
          .setDisplaySize((col - inicio + 8) * BALDOSA, 28).setAlpha(P.nieblaLago).setDepth(PROFUNDIDAD.agua + 1);
        this.nieblasLago.push({ imagen: n, x });
        inicio = null;
      }
    });
  }

  // ---------- Hojas ----------

  soltarHoja(vista) {
    let hoja = this.hojas.find((h) => !h.visible);
    if (!hoja) {
      hoja = this.escena.add.image(0, 0, 'hoja', 'a').setDepth(PROFUNDIDAD.decorados + 0.5);
      this.hojas.push(hoja);
    }
    const x = vista.x + Math.random() * vista.width;
    const y = vista.y + Math.random() * 30;
    const caida = 120 + Math.random() * 80;
    const duracion = 5200 + Math.random() * 2400;
    const lado = Math.random() < 0.5 ? -1 : 1;
    hoja.setFrame(Math.random() < 0.5 ? 'a' : 'b').setPosition(x, y).setAlpha(0.9).setVisible(true);
    this.escena.tweens.addCounter({
      from: 0, to: 1, duration: duracion,
      onUpdate: (tween) => {
        const k = tween.getValue();
        hoja.setPosition(Math.round(x + Math.sin(k * Math.PI * 5) * 6 * lado + k * 20 * lado), Math.round(y + k * caida));
        hoja.setFlipX(Math.cos(k * Math.PI * 5) > 0);
        if (k > 0.75) hoja.setAlpha(0.9 * (1 - (k - 0.75) / 0.25));
      },
      onComplete: () => hoja.setVisible(false),
    });
  }

  // ---------- Polvo de los pasos ----------
  // tipo: 'polvo' (paso al correr, frenar) o 'aterrizaje'; dir: hacia dónde sale

  polvo(tipo, x, y, dir) {
    if (this.silencio >= SILENCIO.particulas.seDetienen) return;
    let p = this.polvos.find((s) => !s.visible && s.tipo === tipo);
    if (!p) {
      p = this.escena.add.sprite(0, 0, tipo, `${tipo} 0`).setDepth(PROFUNDIDAD.pacbel + 1);
      p.tipo = tipo;
      p.on('animationcomplete', () => p.setVisible(false));
      this.polvos.push(p);
    }
    // El origen del efecto es el pie; el polvo de un paso sale hacia atrás (al Oeste si dir = -1)
    const datos = this.escena.cache.json.get(tipo)?.meta?.pixelfx;
    const [w, h] = datos?.frameSize ?? [24, 12];
    const [ox, oy] = datos?.pivot ?? [w / 2, h - 2];
    p.setOrigin((dir < 0 ? ox : w - ox) / w, oy / h).setFlipX(dir > 0).setPosition(x, y).setVisible(true).play(tipo);
    // Las ondas van sobre la superficie del agua, por delante de ella
    if (tipo === 'onda') p.setDepth(PROFUNDIDAD.agua + 1);
  }

  aplicarSilencio(valor) {
    this.silencioObjetivo = Math.max(0, Math.min(1, valor));
  }

  // ---------- Cada fotograma ----------

  actualizar(tiempo, dt, vista) {
    this.silencio += (this.silencioObjetivo - this.silencio) * (1 - Math.exp(-dt / 700));
    const movimiento = 1 - Math.max(0, Math.min(1,
      (this.silencio - SILENCIO.particulas.seDetienen) / (1 - SILENCIO.particulas.seDetienen)));
    const visibilidad = 1 - Math.max(0, Math.min(1,
      (this.silencio - SILENCIO.particulas.seDetienen) / (SILENCIO.particulas.seApagan - SILENCIO.particulas.seDetienen)));
    const tiempoQuieto = tiempo * movimiento;
    const margen = new Phaser.Geom.Rectangle(vista.x - 30, vista.y - 30, vista.width + 60, vista.height + 60);

    for (const l of this.luciernagas) {
      const t = tiempoQuieto + l.fase * 1000;
      let x = l.x + Math.sin((t / l.lentitud[0]) * Math.PI * 2) * l.radio + Math.sin((t / l.lentitud[2]) * Math.PI * 2) * l.radio * 0.5;
      let y = l.y + Math.sin((t / l.lentitud[1]) * Math.PI * 2) * l.radio * 0.6 - Math.abs(Math.sin((t / l.lentitud[2]) * Math.PI)) * 4;
      const dx = x - this.pacbel.x;
      const dy = y - this.pacbel.y;
      if (dx * dx + dy * dy < 28 * 28) {
        const fuerza = 28 / Math.max(28, Math.sqrt(dx * dx + dy * dy));
        x += Math.sign(dx || 1) * fuerza * 12;
      }
      const dentro = margen.contains(x, y);
      l.sprite.setVisible(dentro && visibilidad > 0.02);
      if (dentro && visibilidad > 0.02) l.sprite.setPosition(Math.round(x), Math.round(y)).setAlpha(visibilidad);
    }

    for (const p of this.polvoLuz) {
      const t = tiempoQuieto + p.fase * 1000;
      const x = p.x + Math.sin((t / p.lentitud) * Math.PI * 2) * 4;
      const y = p.y + Math.sin((t / (p.lentitud * 0.7)) * Math.PI * 2) * 6;
      const dentro = margen.contains(x, y);
      p.mota.setVisible(dentro && visibilidad > 0.02);
      if (dentro && visibilidad > 0.02) p.mota.setPosition(Math.round(x), Math.round(y))
        .setAlpha((0.25 + 0.35 * (0.5 + 0.5 * Math.sin((t / 1700) * Math.PI * 2))) * visibilidad);
    }

    // La niebla va y viene despacio
    this.niebla.setPosition(Math.round(ANCHO / 2 + Math.sin(tiempoQuieto / 7300) * 12), Math.round(ALTO / 2 + Math.sin(tiempoQuieto / 9100) * 8));
    this.niebla.setAlpha(P.niebla * (1 - this.silencio * 0.4));
    for (const n of this.nieblasLago) n.imagen.x = Math.round(n.x + Math.sin(tiempoQuieto / 6100) * 10);

    // La hierba se mece, cada mata a su ritmo
    for (const h of this.escenario.hierbas) {
      if (!margen.contains(h.x, h.y)) continue;
      const balanceo = P.mecerHierba * movimiento;
      h.rotation = Math.sin(tiempoQuieto / 1300 + h.x * 0.07) * balanceo + Math.sin(tiempoQuieto / 610 + h.x * 0.19) * balanceo * 0.3;
    }

    for (const hoja of this.hojas) {
      if (hoja.visible) hoja.setAlpha(0.9 * visibilidad);
    }
    this.hastaHoja -= dt;
    if (this.silencio < SILENCIO.particulas.hojas && this.hastaHoja <= 0) {
      this.soltarHoja(vista);
      this.hastaHoja = entre(P.pausaHojas);
    }
  }
}
