// Luces de la noche y movimiento tranquilo del mundo:
//
// - Claros de luna fijos: manchas de luz fría con bordes difusos (sobre ellas el
//   Pacbel se ve algo más claro, porque la luz cae también sobre él).
// - Sombras suaves en el suelo bajo las copas.
// - Halo plateado tenue en las flores del cielo, que de vez en cuando destellan.
// - Las copas se mecen muy poco, cada árbol a su ritmo.
// - Un brillo se desliza de vez en cuando sobre el agua del lago.
//
// Las luces se suman a la imagen (mezcla aditiva) y se dibujan con la cámara de
// encima, sin el filtro de la noche, para que conserven su color.
// Los valores están en data/ambiente.js.

import { AMBIENTE } from '../data/ambiente.js';
import { FLOR_DEL_CIELO } from '../data/sprites/flores.js';
import { BALDOSA } from './medidas.js';

const L = AMBIENTE.luces;
const MUNDO = AMBIENTE.mundo;

// Profundidad de las sombras: sobre el suelo y las raíces, bajo todo lo que está de pie
const PROFUNDIDAD_SOMBRAS = 0.7;
// Las luces se dibujan con la cámara de encima; entre ellas, este orden
const PROFUNDIDAD_CLAROS = 1;
const PROFUNDIDAD_HALOS = 2;
const PROFUNDIDAD_DESTELLOS = 3;

// Cabezas de las tres florecitas, respecto al punto de apoyo de la flor
const CABEZAS_FLOR = [[4, 4], [11, 6], [8, 9]].map(([x, y]) => ({ x: x - FLOR_DEL_CIELO.base.x, y: y - FLOR_DEL_CIELO.base.y }));

const entre = ([a, b]) => a + Math.random() * (b - a);

export class Luces {
  // ponerEncima(objeto): lo pasa a la cámara de encima (sin filtro)
  constructor(escena, bosque, cosas, ponerEncima) {
    this.escena = escena;
    this.ponerEncima = ponerEncima;
    this.crearClaros(ponerEncima);
    this.crearSombras(bosque, cosas);
    this.crearFlores(cosas, ponerEncima);
    this.prepararAgua(bosque, ponerEncima);
    this.hastaDestello = entre(MUNDO.pausaDestelloFlores);
    this.hastaBrilloAgua = entre(MUNDO.pausaBrilloAgua);
  }

  // ---------- Claros de luna ----------

  crearClaros(ponerEncima) {
    this.claros = L.claros.map((c) => {
      const x = c.x * BALDOSA + BALDOSA / 2;
      const y = c.y * BALDOSA + BALDOSA / 2;
      const radio = c.radio * BALDOSA;
      const luz = this.escena.add.image(x, y, 'luz_suave')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(L.colorLuna)
        .setAlpha(L.intensidadClaros)
        .setDepth(PROFUNDIDAD_CLAROS)
        // Algo más ancha que alta, como luz que cae en el suelo visto desde arriba
        .setScale((radio * 2) / 128, (radio * 1.7) / 128);
      ponerEncima(luz);
      return { x, y, radio };
    });
  }

  // ---------- Sombras bajo las copas ----------
  // Todas se dibujan una sola vez en una textura del tamaño del mapa

  crearSombras(bosque, cosas) {
    const ancho = bosque.ancho * BALDOSA;
    const alto = bosque.alto * BALDOSA;
    const lienzo = this.escena.add.renderTexture(0, 0, ancho, alto).setOrigin(0, 0).setDepth(PROFUNDIDAD_SOMBRAS);
    const sello = this.escena.make.image({ key: 'sombra_suave', add: false });
    for (const c of cosas) {
      if (!c.copa) continue;
      const anchoCopa = c.copa.derecha - c.copa.izquierda;
      sello.setScale((anchoCopa * 0.95) / 64, (anchoCopa * 0.42) / 64);
      lienzo.draw(sello, (c.copa.izquierda + c.copa.derecha) / 2, c.y - 2);
    }
    lienzo.render?.();
    lienzo.setAlpha(L.sombraCopas);
    sello.destroy();
  }

  // ---------- Flores del cielo ----------

  crearFlores(cosas, ponerEncima) {
    this.flores = [];
    for (const c of cosas) {
      if (c.clase !== 'flor') continue;
      const lado = c.espejo ? -1 : 1;
      const halo = this.escena.add.image(c.x, c.y - 7, 'halo_flor')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(L.colorFlores)
        .setAlpha(L.brilloFlores)
        .setDepth(PROFUNDIDAD_HALOS);
      ponerEncima(halo);
      this.flores.push({ x: c.x, y: c.y, lado });
    }
    // Unos pocos destellos reutilizables (efecto "destello", de pixelfx)
    this.destellos = [0, 1, 2].map(() => {
      const d = this.escena.add.sprite(0, 0, 'destello', 'destello 0')
        .setVisible(false)
        .setDepth(PROFUNDIDAD_DESTELLOS);
      d.on('animationcomplete', () => d.setVisible(false));
      ponerEncima(d);
      return d;
    });
  }

  destellarFlor(vista) {
    const cerca = this.flores.filter((f) => vista.contains(f.x, f.y));
    const libre = this.destellos.find((d) => !d.visible);
    if (!cerca.length || !libre) return;
    const flor = cerca[Math.floor(Math.random() * cerca.length)];
    const cabeza = CABEZAS_FLOR[Math.floor(Math.random() * CABEZAS_FLOR.length)];
    libre.setPosition(flor.x + cabeza.x * flor.lado, flor.y + cabeza.y).setVisible(true).play('destello');
  }

  // ---------- Agua ----------

  prepararAgua(bosque, ponerEncima) {
    // Casillas de agua rodeadas de agua (el brillo no debe salirse por la orilla)
    this.aguas = [];
    for (let y = 1; y < bosque.alto - 1; y++) {
      for (let x = 1; x < bosque.ancho - 1; x++) {
        const agua = (dx, dy) => bosque.tipoSuelo(x + dx, y + dy) === 'agua';
        if (agua(0, 0) && agua(-1, 0) && agua(1, 0) && agua(0, -1) && agua(0, 1)) this.aguas.push({ x: x * BALDOSA, y: y * BALDOSA });
      }
    }
    this.brillosAgua = [0, 1, 2].map(() => {
      const b = this.escena.add.image(0, 0, 'brillo_agua')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(L.colorLuna)
        .setVisible(false)
        .setDepth(PROFUNDIDAD_CLAROS);
      ponerEncima(b);
      return b;
    });
  }

  brillarAgua(vista) {
    const cerca = this.aguas.filter((a) => vista.contains(a.x, a.y));
    const libre = this.brillosAgua.find((b) => !b.visible);
    if (!cerca.length || !libre) return;
    const casilla = cerca[Math.floor(Math.random() * cerca.length)];
    const x = casilla.x + 2 + Math.floor(Math.random() * 6);
    const y = casilla.y + 3 + Math.floor(Math.random() * 10);
    libre.setPosition(x, y).setAlpha(0).setVisible(true);
    // Se desliza despacio, aparece y se apaga
    this.escena.tweens.add({ targets: libre, x: x + 9, duration: 2200, ease: 'Sine.easeInOut' });
    this.escena.tweens.add({
      targets: libre,
      alpha: 0.75,
      duration: 1100,
      yoyo: true,
      ease: 'Sine.easeInOut',
      onComplete: () => libre.setVisible(false),
    });
  }

  // ---------- Cada fotograma ----------

  actualizar(dt, vista) {
    this.hastaDestello -= dt;
    if (this.hastaDestello <= 0) {
      this.destellarFlor(vista);
      this.hastaDestello = entre(MUNDO.pausaDestelloFlores);
    }
    this.hastaBrilloAgua -= dt;
    if (this.hastaBrilloAgua <= 0) {
      this.brillarAgua(vista);
      this.hastaBrilloAgua = entre(MUNDO.pausaBrilloAgua);
    }
  }
}

// ---------- Vaivén de las copas ----------
// Cada árbol se dibuja con dos imágenes de la misma textura: la copa (arriba) y el
// tronco (abajo). Solo la copa se mece, un píxel a cada lado.

export function partirArbol(escena, c, imagen) {
  const alto = imagen.height;
  const arriba = c.y - c.origenY * alto;
  const corte = Math.max(1, Math.min(alto - 1, Math.round(c.copa.abajo - arriba)));
  const tronco = escena.add.image(c.x, c.y, c.textura, c.cuadro)
    .setOrigin(c.origenX, c.origenY)
    .setDepth(c.y)
    .setFlipX(Boolean(c.espejo))
    .setCrop(0, corte, imagen.width, alto - corte);
  imagen.setCrop(0, 0, imagen.width, corte);
  return {
    copa: imagen,
    tronco,
    x: c.x,
    // Cada árbol con su propio ritmo y su propio momento
    periodo: entre(MUNDO.periodoCopas),
    fase: Math.random() * Math.PI * 2,
    desplazado: 0,
  };
}

export function mecerCopas(arboles, tiempo, vista) {
  for (const a of arboles) {
    if (!vista.contains(a.x, a.copa.y - 20)) continue;
    const d = Math.round(Math.sin((tiempo / a.periodo) * Math.PI * 2 + a.fase) * MUNDO.vaivenCopas);
    if (d === a.desplazado) continue;
    a.desplazado = d;
    a.copa.x = a.x + d;
  }
}
