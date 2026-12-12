// El escenario visto de lado: lee las letras de data/bosque.js, dice qué es sólido
// (píxel a píxel, con pendientes y escalones) y dibuja el plano jugable.
//
// - El suelo se compone una sola vez en una textura del tamaño del mapa: cada baldosa
//   se elige según sus vecinas (hierba si tiene aire encima, roca cortada a los
//   lados, raíces colgando si tiene aire debajo…). Arte: arte/pxl/escenario.px.js.
// - El agua del lago se dibuja aparte, semitransparente y por delante del Pacbel.
// - Los decorados (arbustos nevados, flores del cielo, hierba, piedras) se colocan
//   donde dicen sus letras. La hierba se mece (ver Particulas).
//
// Nada es al azar: las variantes de cada baldosa salen de su posición.

import { PANTALLAS } from '../data/bosque.js';
import { BALDOSA } from '../data/pantalla.js';

const SOLIDOS = '#R';
const PENDIENTES = 'abcd';
// Fila de la superficie (0 a 15) en cada columna de una pendiente, igual que el arte
const SUPERFICIE = {
  a: (x) => Math.round(15 - (7 * x) / 15),
  b: (x) => Math.round(7 - (7 * x) / 15),
  c: (x) => Math.round((7 * x) / 15),
  d: (x) => Math.round(8 + (7 * x) / 15),
};
const ALTO_ESCALON = 8;      // el escalón ocupa la mitad de abajo
const ALTO_AGUA = 8;         // el agua ocupa la mitad de abajo
export const MARCADORES_ARBOLES = new Set(['j', 'J', 'O', 'o', 'H', 'C', 'Q']);
const DECORADOS = {
  m: 'mata_nevada_0', n: 'mata_nevada_1', f: 'flor_cielo', h: 'hierba', p: 'piedra_musgo',
  j: 'roble_joven', J: 'roble_adulto', O: 'roble_anciano',
  o: 'roble_retorcido', H: 'roble_hueco', C: 'roble_caido',
  g: 'hongos', Q: 'roble_rostro',   r: 'rana', A: 'ave', S: 'ardilla',
};

// Profundidades de dibujo dentro del mundo
export const PROFUNDIDAD = { suelo: 10, raices: 11, decorados: 12, pacbel: 20, agua: 30 };

// Número fijo a partir de una posición (para elegir variantes sin azar)
const elegir = (x, y, n) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % n;

export class Escenario {
  constructor(avisarArboles = (mensaje) => console.warn(mensaje)) {
    // Une las pantallas en filas completas
    const filas = PANTALLAS[0].map((_, y) => PANTALLAS.map((pantalla) => pantalla[y]).join(''));
    this.filas = filas;
    this.alto = filas.length;
    this.ancho = filas[0].length;
    this.anchoPx = this.ancho * BALDOSA;
    this.altoPx = this.alto * BALDOSA;
    filas.forEach((fila, y) => {
      if (fila.length !== this.ancho) console.error(`data/bosque.js: la fila ${y} mide ${fila.length} y debería medir ${this.ancho}.`);
    });

    // Cosas marcadas con letras
    this.inicio = null;
    this.tigre = null;
    this.puertaColina = null;
    this.inicioColina = null;
    this.cimaColina = null;
    this.decorados = [];
    this.agua = [];
    for (let y = 0; y < this.alto; y++) {
      for (let x = 0; x < this.ancho; x++) {
        const letra = filas[y][x];
        const pie = { x: x * BALDOSA + BALDOSA / 2, y: (y + 1) * BALDOSA };
        if (letra === 'P') this.inicio = pie;
        else if (letra === 'T') this.tigre = pie;
        else if (letra === 'B') this.puertaColina = pie;
        else if (letra === 'U') this.inicioColina = pie;
        else if (letra === 'V') this.cimaColina = pie;
        else if (DECORADOS[letra]) this.decorados.push({ letra, ...pie, col: x, fila: y });
        else if (letra === '~') this.agua.push({ x, y });
      }
    }
    // Las cosas apoyan sobre la superficie real de la baldosa de abajo (pendientes, escalones)
    for (const d of this.decorados) d.y = this.superficieDebajo(d.x, d.y - BALDOSA);
    for (const clave of ['puertaColina', 'inicioColina', 'cimaColina']) {
      const punto = this[clave];
      if (punto) punto.y = this.superficieDebajo(punto.x, punto.y - BALDOSA);
    }
    validarArboles(this, avisarArboles);
  }

  letra(x, y) {
    if (x < 0 || x >= this.ancho) return 'R';      // los bordes del mapa son paredes
    if (y < 0) return '.';
    if (y >= this.alto) return 'R';
    return this.filas[y][x];
  }

  esSolida(letra) {
    return SOLIDOS.includes(letra);
  }

  // ¿Es sólido este píxel? Las raíces (=) solo cuentan si se pide (al caer sobre ellas)
  solido(px, py, conPlataformas = false) {
    const tx = Math.floor(px / BALDOSA), ty = Math.floor(py / BALDOSA);
    const letra = this.letra(tx, ty);
    if (SOLIDOS.includes(letra)) return true;
    const lx = px - tx * BALDOSA, ly = py - ty * BALDOSA;
    if (PENDIENTES.includes(letra)) return ly >= SUPERFICIE[letra](lx);
    if (letra === '_') return ly >= ALTO_ESCALON;
    if (letra === '=') return conPlataformas && ly === 1;
    return false;
  }

  // ¿Hay una pendiente justo bajo este punto de los pies (en su baldosa o en la de abajo)?
  // 1 si sube hacia el Este (a, b), -1 si baja hacia el Este (c, d), 0 si no
  pendiente(px, py) {
    const tx = Math.floor(px / BALDOSA);
    for (const ty of [Math.floor((py - 1) / BALDOSA), Math.floor(py / BALDOSA)]) {
      const l = this.letra(tx, ty);
      if (l === 'a' || l === 'b') return 1;
      if (l === 'c' || l === 'd') return -1;
    }
    return 0;
  }

  // Fila (en píxeles) de la primera superficie sólida a partir de "desde" hacia abajo
  superficieDebajo(px, desde) {
    for (let py = Math.max(0, Math.floor(desde)); py < this.altoPx; py++) {
      if (this.solido(px, py, true)) return py;
    }
    return this.altoPx;
  }

  // ¿Este píxel está dentro del agua del lago?
  enAgua(px, py) {
    const tx = Math.floor(px / BALDOSA), ty = Math.floor(py / BALDOSA);
    return this.letra(tx, ty) === '~' && py - ty * BALDOSA >= BALDOSA - ALTO_AGUA;
  }

  // Fila de la superficie del agua sobre un punto del lecho
  superficieAgua(px, py) {
    const ty = Math.floor((py - 1) / BALDOSA);
    return ty * BALDOSA + (BALDOSA - ALTO_AGUA);
  }

  // Qué se pisa en este punto: 'hierba', 'roca' o 'agua'
  material(px, py) {
    if (this.enAgua(px, py - 1)) return 'agua';
    const tx = Math.floor(px / BALDOSA), ty = Math.floor(py / BALDOSA);
    const letra = this.letra(tx, ty);
    if (letra === 'R' || letra === '_') return 'roca';
    if (letra === '=') return 'roca';
    return 'hierba';
  }

  // Columnas del mapa que tienen agua (para las luciérnagas y el sonido del lago)
  columnasDeAgua() {
    return [...new Set(this.agua.map((a) => a.x))].sort((a, b) => a - b);
  }

  // ---------- Dibujo ----------

  // Compone el suelo en una textura y coloca raíces, agua y decorados
  dibujar(escena) {
    const lienzo = escena.add.renderTexture(0, 0, this.anchoPx, this.altoPx).setOrigin(0, 0).setDepth(PROFUNDIDAD.suelo);
    const sello = (frame, x, y) => lienzo.stamp('escenario', frame, x, y, { originX: 0, originY: 0 });
    const aire = (x, y) => {
      const l = this.letra(x, y);
      return !SOLIDOS.includes(l) && !PENDIENTES.includes(l) && l !== '_';
    };
    this.raices = [];
    for (let y = 0; y < this.alto; y++) {
      for (let x = 0; x < this.ancho; x++) {
        const letra = this.letra(x, y);
        const px = x * BALDOSA, py = y * BALDOSA;
        const v = elegir(x, y, 3);
        if (PENDIENTES.includes(letra)) { sello(`pendiente_${letra}`, px, py); continue; }
        if (letra === '_') { sello('escalon', px, py); continue; }
        if (letra === '=') { sello('plataforma', px, py); continue; }
        if (!SOLIDOS.includes(letra)) continue;

        // bajo el agua no crece hierba: lecho de tierra
        const bajoAgua = this.letra(x, y - 1) === '~';
        const arriba = !bajoAgua && aire(x, y - 1) && !PENDIENTES.includes(this.letra(x, y - 1));
        // Junto al escalón de la orilla del lago también se ve el corte de roca
        const lado = (lx) => aire(lx, y) || this.letra(lx, y) === '_';
        const izq = lado(x - 1), der = lado(x + 1), abajo = aire(x, y + 1);
        // Orilla del lago: raíces que asoman sobre el agua desde el borde de la tierra
        for (const [dx, borde] of [[-1, 0], [1, BALDOSA]]) {
          if (this.letra(x + dx, y) === '_' && this.letra(x + 2 * dx, y) === '~' && aire(x, y - 1)) {
            this.raices.push({ x: px + borde - (dx > 0 ? 6 : 10), y: py + 1, v: elegir(x, y, 3), orilla: true });
          }
        }
        if (arriba) {
          const lados = `${izq ? '_i' : ''}${der ? (izq ? 'd' : '_d') : ''}`;
          sello(`${letra === 'R' ? 'roca_cima' : 'cima'}${lados}_${v}`, px, py);
        } else {
          // ¿cuánto hay hasta el aire de arriba? cerca de la superficie, tierra; más hondo, roca
          const cerca = bajoAgua || aire(x, y - 2) || PENDIENTES.includes(this.letra(x, y - 1)) || this.letra(x, y - 1) === '_';
          sello(cerca && letra === '#' ? `tierra_${v}` : `roca_${v}`, px, py);
          if (izq) sello('lado_i', px, py);
          if (der) sello('lado_d', px, py);
        }
        if (abajo) {
          sello('abajo', px, py);
          if (elegir(x, y + 7, 4) !== 0) this.raices.push({ x: px, y: py + BALDOSA, v: elegir(x, y + 3, 3) });
        }
      }
    }
    // Lecho del lago: el fondo del agua es barro oscuro, no el cielo de atrás
    for (const { x, y } of this.agua) {
      lienzo.fill(0x1a2b40, 1, x * BALDOSA, y * BALDOSA + (BALDOSA - ALTO_AGUA), BALDOSA, ALTO_AGUA);
      lienzo.fill(0x24222b, 1, x * BALDOSA, y * BALDOSA + BALDOSA - 3, BALDOSA, 3);
    }
    lienzo.render();
    this.lienzo = lienzo;

    // Raíces que cuelgan (aparte, para que se puedan mecer un poco)
    this.raices = this.raices.map(({ x, y, v, orilla }) => escena.add.image(x, y, 'escenario', `raiz_${v}`).setOrigin(0, 0)
      .setDepth(orilla ? PROFUNDIDAD.decorados : PROFUNDIDAD.raices));

    if (this.puertaColina && !this.colinaAbierta) {
      this.barreraColina = escena.add.image(this.puertaColina.x, this.puertaColina.y, 'escenario', 'raices_barrera')
        .setOrigin(0.5, 1).setDepth(PROFUNDIDAD.pacbel + 1);
    }

    // Agua del lago, por delante del Pacbel
    this.aguas = this.agua.map(({ x, y }) => escena.add.image(x * BALDOSA, y * BALDOSA + (BALDOSA - ALTO_AGUA) - 2, 'escenario', 'agua_sup')
      .setOrigin(0, 0).setCrop(0, 0, BALDOSA, ALTO_AGUA + 2).setAlpha(0.72).setDepth(PROFUNDIDAD.agua));

    // Decorados
    this.hierbas = [];
    this.flores = [];
    for (const d of this.decorados) {
      let frame = DECORADOS[d.letra];
      if (d.letra === 'h') frame = `hierba_${elegir(d.col, d.fila, 3)}`;
      const imagen = escena.add.image(d.x, d.y + 1, 'escenario', frame).setOrigin(0.5, 1).setDepth(PROFUNDIDAD.decorados);
      d.imagen = imagen;
      if (d.letra === 'm' || d.letra === 'n' || d.letra === 'p') imagen.y += 1;      // el contorno queda en el suelo
      if (d.letra === 'h') this.hierbas.push(imagen);
      if (d.letra === 'f') this.flores.push(imagen);
    }
    // Además de las matas marcadas, briznas que se mecen en una de cada cuatro baldosas con hierba
    for (let x = 0; x < this.ancho; x++) {
      if (elegir(x, 5, 4) !== 0) continue;
      for (let y = 1; y < this.alto; y++) {
        if (this.letra(x, y) === '#' && aire(x, y - 1) && this.letra(x, y - 1) === '.') {
          this.hierbas.push(escena.add.image(x * BALDOSA + 4 + elegir(x, y, 8), y * BALDOSA + 2, 'escenario', `hierba_${elegir(x, y + 1, 3)}`)
            .setOrigin(0.5, 1).setDepth(PROFUNDIDAD.decorados));
        }
      }

    }
  }

  abrirColina() {
    this.colinaAbierta = true;
    this.barreraColina?.setVisible(false);
  }
}

export function validarArboles(escenario, avisar = (mensaje) => console.warn(mensaje)) {
  let validos = true;
  for (const arbol of escenario.decorados) {
    if (!MARCADORES_ARBOLES.has(arbol.letra)) continue;
    const filaApoyo = Math.floor(arbol.y / BALDOSA);
    const colApoyo = Math.floor(arbol.x / BALDOSA);
    const desplazamiento = arbol.y - (arbol.fila + 1) * BALDOSA;
    const apoya = escenario.solido(arbol.x, arbol.y, true)
      && !escenario.solido(arbol.x, arbol.y - 1, true);
    if (desplazamiento > BALDOSA / 2 || !apoya) {
      validos = false;
      avisar(`data/bosque.js: árbol ${arbol.letra} en (${arbol.col}, ${arbol.fila}) no apoya sobre suelo/plataforma; base calculada en (${colApoyo}, ${filaApoyo}), desplazamiento ${Math.round(desplazamiento)} px.`);
    }
  }
  return validos;
}

