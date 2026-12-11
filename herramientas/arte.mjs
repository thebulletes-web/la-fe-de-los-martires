// Vuelve a generar todo el arte del juego con pxl.
//
//   node herramientas/arte.mjs            todo
//   node herramientas/arte.mjs pacbel     solo arte/pxl/pacbel.px.js
//
// 1. Copia la paleta de data/paleta.js a arte/pxl/_paleta.px.js (los dibujos la incluyen).
// 2. Construye cada arte/pxl/<nombre>.px.js con pxl (en arte/pxl/out/, con vistas
//    ampliadas en arte/pxl/out/_preview/ para revisarlas).
// 3. Copia al juego las hojas y capas que usa (ver DESTINOS abajo).
//
// pxl está en .claude/skills/pxl-pixel-art (necesita Node 22.18 o más nuevo).

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PALETA, RAMPAS } from '../data/paleta.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PXL = path.join(RAIZ, '.claude/skills/pxl-pixel-art/bin/pxl.js');
const ARTE = path.join(RAIZ, 'arte/pxl');
const SALIDA = path.join(ARTE, 'out');

// Qué archivo de pxl genera qué, y dónde lo pone el juego
const DESTINOS = {
  pacbel: [['pacbel.png', 'assets/sprites/pacbel.png'], ['pacbel.json', 'assets/sprites/pacbel.json']],
  escenario: [['escenario.png', 'assets/escenario/escenario.png'], ['escenario.json', 'assets/escenario/escenario.json']],
  capas: 'capas',   // cada escena de capas.px.js va a assets/capas/<nombre>.png
};

// 1. Paleta (y una ayuda común a todos los dibujos)
function luz(hex) {
  const n = parseInt(hex.slice(1, 7), 16);
  return Math.round(((0.2126 * (n >> 16)) + (0.7152 * ((n >> 8) & 255)) + (0.0722 * (n & 255))) / 2.55) / 100;
}
// Píxeles sueltos: rodeados de otros colores, sin vecino de su color y con poco contraste.
// Son ruido (pxl lint los marca como "orphan"): se funden con el color vecino más parecido.
const LIMPIAR = `// contorno: si el dibujo lleva contorno (selout), el aire de alrededor cuenta como ese color
function limpiarSueltos(c, umbral = 0.22, contorno = null) {
  const vacio0 = (k) => !k || k === "."
  const leer = (x, y) => { const k = c.key(x, y); return vacio0(k) && contorno ? contorno : k }
  const vacio = vacio0
  const cambios = []
  for (let y = 1; y < c.h - 1; y++) for (let x = 1; x < c.w - 1; x++) {
    const k = c.key(x, y)
    if (vacio(k)) continue
    if (!contorno && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => vacio(c.key(x + dx, y + dy)))) continue
    const cuenta = {}
    let solo = true
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue
      const v = leer(x + dx, y + dy)
      if (v === k) solo = false
      if (!vacio(v) && v !== contorno) cuenta[v] = (cuenta[v] || 0) + 1
    }
    if (!solo) continue
    const dif = (v) => Math.abs((_LUZ[k] ?? 0) - (_LUZ[v] ?? 0))
    const mejor = Object.keys(cuenta).sort((p, q) => dif(p) - dif(q) || cuenta[q] - cuenta[p])[0]
    if (mejor && Math.abs((_LUZ[k] ?? 0) - (_LUZ[mejor] ?? 0)) < umbral) cambios.push([x, y, mejor])
  }
  for (const [x, y, k] of cambios) c.px(x, y, k)
}
// Llamada al principio de un dibujo: todo lo que se pinte con una función se limpia al final
function limpiarAlDibujar(contorno = null) {
  const envolver = (f) => (...args) => {
    const i = args.length - 1
    if (typeof args[i] === "function") { const g = args[i]; args[i] = (c, ...r) => { const v = g(c, ...r); limpiarSueltos(c, 0.22, contorno); return v } }
    return f(...args)
  }
  sprite = envolver(sprite); scene = envolver(scene); anim = envolver(anim)
}`;
const lineas = Object.entries(PALETA).map(([letra, color]) => `  ${JSON.stringify(letra)}: ${JSON.stringify(color)},`);
fs.writeFileSync(path.join(ARTE, '_paleta.px.js'), [
  '// Generado por herramientas/arte.mjs a partir de data/paleta.js. No editar a mano.',
  'pal({', ...lineas, '})',
  `ramps(${RAMPAS.map((r) => JSON.stringify(r)).join(', ')})`, '',
  '// Luz (0 a 1) de cada color, para limpiarSueltos',
  `const _LUZ = ${JSON.stringify(Object.fromEntries(Object.entries(PALETA).map(([k, c]) => [k, luz(c)])))}`,
  LIMPIAR, '',
].join('\n'));

// 2 y 3. Construir y copiar
const pedidos = process.argv.slice(2);
const nombres = pedidos.length ? pedidos : Object.keys(DESTINOS);
for (const nombre of nombres) {
  const archivo = path.join(ARTE, `${nombre}.px.js`);
  if (!fs.existsSync(archivo)) { console.error(`No existe ${archivo}`); process.exitCode = 1; continue; }
  console.log(`Construyendo ${nombre}…`);
  execFileSync(process.execPath, [PXL, 'build', archivo, '--out', SALIDA], { stdio: 'inherit' });
  const destino = DESTINOS[nombre];
  if (destino === 'capas') {
    const carpeta = path.join(SALIDA, 'scenes');
    for (const png of fs.readdirSync(carpeta).filter((f) => f.endsWith('.png'))) {
      fs.copyFileSync(path.join(carpeta, png), path.join(RAIZ, 'assets/capas', png));
    }
    // Piezas sueltas (árboles, ruinas, ramas…)
    const sprites = path.join(SALIDA, 'sprites');
    if (fs.existsSync(sprites)) {
      for (const png of fs.readdirSync(sprites).filter((f) => f.endsWith('.png') && f.startsWith('pieza_'))) {
        fs.copyFileSync(path.join(sprites, png), path.join(RAIZ, 'assets/capas', png));
      }
    }
  } else {
    for (const [de, a] of destino) fs.copyFileSync(path.join(SALIDA, de), path.join(RAIZ, a));
  }
}
console.log('Listo.');
