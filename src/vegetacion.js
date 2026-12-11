// Reparte árboles, matas, flores y decorados sobre el mapa de letras.
//
// Todo se decide con números "al azar" que salen de la posición y de una semilla
// fija (azar() de suelo.js): el bosque sale idéntico en cada recarga.
//
// Devuelve una lista de "cosas que están de pie". Cada una dice qué dibujo usa,
// dónde toca el suelo (base) y, si bloquea, su caja de choque.

import { BALDOSA } from './medidas.js';
import { azar } from './suelo.js';
import { ARBOLES } from '../data/sprites/arboles.js';
import { ARBOLES_PEQUENOS, DECORADOS, MATAS } from '../data/decorados.js';
import { FLOR_DEL_CIELO } from '../data/sprites/flores.js';

// Una zona de bosque con más casillas que esto es "espesa": bloquea entera
const CASILLAS_ZONA_PEQUENA = 4;

// Separación mínima entre las bases de dos árboles, según su tamaño (px)
const SEPARACION = { grande: 22, mediano: 17, pequeno: 12 };

const TIPOS = ['roble', 'abeto', 'viejo'];

// Cada zona de unas 5×5 casillas tiene una especie que domina; así se forman arboledas
function especie(cx, cy, semilla) {
  const zona = azar(Math.floor(cx / 5), Math.floor(cy / 5), semilla + 31);
  const r = azar(cx, cy, semilla + 37);
  const dominante = Math.floor(zona * TIPOS.length);
  return TIPOS[r < 0.6 ? dominante : (dominante + 1 + Math.floor(azar(cy, cx, semilla + 41) * 2)) % 3];
}

// Datos de dibujo de un árbol: textura, cuadro, base y tronco
function datosArbol(tipo, tamano) {
  if (tamano === 'pequeno') {
    const p = ARBOLES_PEQUENOS[`${tipo}_pequeno`];
    return {
      textura: `arbol_${tipo}_pequeno`, cuadro: undefined,
      ancho: p.ancho * BALDOSA, alto: p.alto * BALDOSA,
      base: { x: p.base[0], y: p.base[1] }, tronco: { ancho: p.choque[0], alto: p.choque[1] },
    };
  }
  const nombre = `${tipo}_${tamano}`;
  const a = ARBOLES[nombre];
  return {
    textura: `arbol_${nombre}`, cuadro: undefined,
    ancho: a.matriz[0].length, alto: a.matriz.length,
    base: a.base, tronco: a.tronco,
  };
}

// mapa: { filas, leyenda, semilla }. Devuelve { tipo(x, y), bloqueadas, cosas, inicio, tigre }
export function repartirBosque(mapa) {
  const { filas, leyenda } = mapa;
  const semilla = mapa.semilla ?? 1;
  const alto = filas.length;
  const ancho = filas[0].length;
  const letra = (x, y) => (x >= 0 && y >= 0 && x < ancho && y < alto ? filas[y][x] : 'T');
  const que = (x, y) => {
    const t = leyenda[letra(x, y)];
    if (t === undefined) {
      console.warn(`Carácter desconocido "${letra(x, y)}" en el mapa (${x}, ${y}); se usa hierba.`);
      return 'hierba';
    }
    return t;
  };

  // ---- Zonas de bosque: grupos de casillas T juntas ----
  const zona = filas.map((f) => [...f].map(() => -1));
  const tamanosZona = [];
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      if (que(x, y) !== 'bosque' || zona[y][x] >= 0) continue;
      const id = tamanosZona.length;
      let cuenta = 0;
      const pila = [[x, y]];
      zona[y][x] = id;
      while (pila.length) {
        const [cx, cy] = pila.pop();
        cuenta++;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= ancho || ny >= alto) continue;
          if (zona[ny][nx] >= 0 || que(nx, ny) !== 'bosque') continue;
          zona[ny][nx] = id;
          pila.push([nx, ny]);
        }
      }
      tamanosZona.push(cuenta);
    }
  }
  const espesa = (x, y) => zona[y]?.[x] >= 0 && tamanosZona[zona[y][x]] > CASILLAS_ZONA_PEQUENA;

  // Cuántas casillas de bosque hay seguidas hacia el norte (la propia incluida):
  // un árbol en el borde norte de una zona no puede ser muy alto, o taparía el claro
  const fondoNorte = (x, y) => {
    let n = 0;
    while (n < 8 && que(x, y - n) === 'bosque') n++;
    return n;
  };
  // Distancia (en casillas) al claro más cercano, hasta 3
  const hondura = (x, y) => {
    for (let r = 1; r <= 3; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) === r && que(x + dx, y + dy) !== 'bosque') return r;
        }
      }
    }
    return 4;
  };

  const cosas = [];
  const bloqueadas = [];
  const basesArboles = [];
  let inicio = null;
  let tigre = null;

  // Alrededor del inicio y del Tigre no puede caer ninguna copa: deben verse enteros
  const despejados = [];
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const t = que(x, y);
      if (t === 'tigre') despejados.push({ izquierda: x * BALDOSA - 36, derecha: x * BALDOSA + 52, arriba: y * BALDOSA - 40, abajo: y * BALDOSA + 30 });
      if (t === 'inicio') despejados.push({ izquierda: x * BALDOSA - 16, derecha: x * BALDOSA + 32, arriba: y * BALDOSA - 24, abajo: y * BALDOSA + 24 });
    }
  }
  const tapaDespejado = (r) => despejados.some((d) => r.izquierda < d.derecha && r.derecha > d.izquierda && r.arriba < d.abajo && r.abajo > d.arriba);

  const ponerArbol = (tipo, tamano, bx, by, conTronco) => {
    const d = datosArbol(tipo, tamano);
    const sep = SEPARACION[tamano];
    if (basesArboles.some((b) => Math.abs(b.x - bx) < Math.max(sep, b.sep) && Math.abs(b.y - by) < Math.max(sep, b.sep) * 0.8)) return false;
    const copa = { izquierda: bx - d.base.x, arriba: by - d.base.y, derecha: bx - d.base.x + d.ancho, abajo: by - d.tronco.alto - 4 };
    if (tapaDespejado({ ...copa, abajo: by + 2 })) return false;
    basesArboles.push({ x: bx, y: by, sep });
    cosas.push({
      clase: 'arbol',
      textura: d.textura, cuadro: d.cuadro,
      x: bx, y: by,
      origenX: d.base.x / d.ancho, origenY: d.base.y / d.alto,
      // Rectángulo de la copa (para volverla transparente si tapa al Pacbel)
      copa,
      choque: conTronco ? { x: bx, y: by - d.tronco.alto / 2 + 1, ancho: d.tronco.ancho, alto: d.tronco.alto } : null,
    });
    return true;
  };

  // ---- Árboles ----
  // Primero los grandes, luego medianos y pequeños llenan los huecos
  const candidatos = [];
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      if (que(x, y) !== 'bosque') continue;
      const denso = espesa(x, y);
      if (denso) bloqueadas.push([x, y]);
      const norte = fondoNorte(x, y);
      const h = hondura(x, y);
      const r = azar(x, y, semilla + 3);
      let tamano;
      if (!denso) tamano = r < 0.45 ? 'grande' : r < 0.85 ? 'mediano' : 'pequeno';
      else if (h >= 3) tamano = r < 0.7 ? 'grande' : 'mediano';
      else if (h === 2) tamano = r < 0.4 ? 'grande' : r < 0.9 ? 'mediano' : 'pequeno';
      else tamano = r < 0.55 ? 'mediano' : 'pequeno';
      // En el bosque espeso, un árbol no puede asomar más de unas 2 casillas sobre el
      // claro del norte (los sueltos sí: se puede pasar por detrás de su copa)
      if (denso && tamano === 'grande' && norte < 4) tamano = 'mediano';
      if (denso && tamano === 'mediano' && norte < 2) tamano = 'pequeno';
      // Posición algo desordenada dentro de la casilla
      const jx = Math.round((azar(x, y, semilla + 5) - 0.5) * (denso ? 12 : 6));
      const jy = Math.round((azar(x, y, semilla + 7) - 0.5) * (denso ? 10 : 4));
      candidatos.push({ x, y, tamano, bx: x * BALDOSA + 8 + jx, by: y * BALDOSA + 10 + jy, denso });
    }
  }
  const orden = { grande: 0, mediano: 1, pequeno: 2 };
  candidatos.sort((a, b) => orden[a.tamano] - orden[b.tamano] || azar(a.x, a.y, semilla + 9) - azar(b.x, b.y, semilla + 9));
  for (const c of candidatos) {
    const tipo = especie(c.x, c.y, semilla);
    // En zonas pequeñas cada casilla tiene su árbol; si no cabe, se prueba uno menor
    if (ponerArbol(tipo, c.tamano, c.bx, c.by, !c.denso)) continue;
    if (!c.denso) {
      if (c.tamano !== 'pequeno') ponerArbol(tipo, c.tamano === 'grande' ? 'mediano' : 'pequeno', c.bx, c.by, true);
    } else if (c.tamano === 'grande') {
      ponerArbol(tipo, 'mediano', c.bx, c.by, false) || ponerArbol(tipo, 'pequeno', c.bx, c.by, false);
    } else if (c.tamano === 'mediano') {
      ponerArbol(tipo, 'pequeno', c.bx, c.by, false);
    }
  }

  // ---- Decorados, flores, matas, inicio y Tigre ----
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const t = que(x, y);
      const x0 = x * BALDOSA;
      const y0 = y * BALDOSA;
      if (t === 'inicio') inicio = { x: x0 + 8, y: y0 + 8 };
      else if (t === 'tigre') tigre = { x: x0 + 8, y: y0 + 8 };
      else if (DECORADOS[t]) {
        const d = DECORADOS[t];
        const variantes = d.variantes ?? [null];
        const n = Math.floor(azar(x, y, semilla + 13) * variantes.length);
        const v = variantes[n];
        const anchoPx = v ? (v.px ? v.px[2] : v.ancho * BALDOSA) : 32;
        const altoPx = v ? (v.px ? v.px[3] : v.alto * BALDOSA) : 16;
        const bx = x0 + 8 + Math.round((azar(x, y, semilla + 15) - 0.5) * 4);
        const by = y0 + 12 + Math.round((azar(x, y, semilla + 17) - 0.5) * 3);
        cosas.push({
          clase: t,
          textura: v ? `deco_${t}_${n}` : `arbol_${d.matriz}`,
          cuadro: undefined,
          x: bx, y: by,
          origenX: d.base[0] / anchoPx, origenY: d.base[1] / altoPx,
          // Los decorados del suelo (raíces) se dibujan bajo todo lo que está de pie
          plano: !d.choque,
          espejo: azar(x, y, semilla + 19) < 0.5,
          choque: d.choque ? { x: bx, y: by - d.choque[1] / 2 + 1, ancho: d.choque[0], alto: d.choque[1] } : null,
        });
      } else if (t === 'flor') {
        // Una o dos flores del cielo por casilla
        const cuantas = azar(x, y, semilla + 23) < 0.45 ? 2 : 1;
        for (let i = 0; i < cuantas; i++) {
          const bx = x0 + 8 + Math.round((azar(x + i * 7, y, semilla + 25) - 0.5) * 10);
          const by = y0 + 10 + Math.round((azar(x, y + i * 7, semilla + 27) - 0.5) * 8);
          cosas.push({
            clase: 'flor', textura: 'flor_del_cielo', x: bx, y: by,
            origenX: FLOR_DEL_CIELO.base.x / 16, origenY: FLOR_DEL_CIELO.base.y / 16,
            espejo: azar(bx, by, semilla) < 0.5,
          });
        }
      }
      // Matas de hierba sobre la hierba libre
      if (t === 'hierba' && azar(x, y, semilla + 29) < MATAS.densidad) {
        const n = Math.floor(azar(y, x, semilla + 33) * MATAS.variantes.length);
        cosas.push({
          clase: 'mata', textura: 'ninja_naturaleza', cuadro: `mata_${n}`,
          x: x0 + 8 + Math.round((azar(x, y, semilla + 35) - 0.5) * 8),
          y: y0 + 10 + Math.round((azar(y, x, semilla + 39) - 0.5) * 8),
          origenX: MATAS.base[0] / 16, origenY: MATAS.base[1] / 16,
          espejo: azar(x, y, semilla + 43) < 0.5,
        });
      }
    }
  }

  // Tipo de suelo de cada casilla (para elegir baldosas)
  const tipoSuelo = (x, y) => {
    const t = que(x, y);
    if (t === 'agua' || t === 'sendero') return t;
    // Suelo en sombra solo dentro del bosque (rodeado de bosque), para que no se vean cuadros
    if (t === 'bosque') {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (que(x + dx, y + dy) !== 'bosque') return 'hierba';
      return 'bosque';
    }
    return 'hierba';
  };

  return { ancho, alto, tipoSuelo, bloqueadas, cosas, inicio, tigre };
}
