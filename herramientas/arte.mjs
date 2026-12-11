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
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PALETA, RAMPAS } from '../data/paleta.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PXL = path.join(RAIZ, '.claude/skills/pxl-pixel-art/bin/pxl.js');
const ARTE = path.join(RAIZ, 'arte/pxl');
const SALIDA = path.join(ARTE, 'out');

// Qué archivo de pxl genera qué, y dónde lo pone el juego
const DESTINOS = {
  pacbel: [['pacbel.png', 'assets/sprites/pacbel.png'], ['pacbel.json', 'assets/sprites/pacbel.json']],
  escenario: [['escenario.png', 'assets/escenario/escenario.png'], ['escenario.json', 'assets/escenario/escenario.json']],
  tigre: [['tigre.png', 'assets/sprites/tigre.png'], ['tigre.json', 'assets/sprites/tigre.json']],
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
    // Retoque final de la hoja, ya con el contorno puesto
    const [png, json] = destino.map(([, a]) => path.join(RAIZ, a));
    const arreglados = await retocarHoja(png, json);
    if (arreglados) console.log(`  ${arreglados} píxeles retocados en la hoja final (sueltos y esquinas dobles)`);
  }
}
console.log('Listo.');

// ---------- Retoque de la hoja final ----------
// El contorno selectivo de pxl se pone después de dibujar, y a veces deja un píxel
// suelto en el borde (por ejemplo, en el borde del manto del Pacbel) o una esquina
// doble en una línea fina. Aquí se pasa la revisión de "pxl lint" a cada cuadro de la
// hoja final y se arregla lo que marca: el píxel suelto se funde con el vecino más
// parecido y la esquina doble toma el color que más la rodea.
async function retocarHoja(rutaPng, rutaJson) {
  const pxl = (archivo) => import(pathToFileURL(path.join(RAIZ, '.claude/skills/pxl-pixel-art/src', archivo)).href);
  const { decodePng } = await pxl('node/png.ts');
  const { Img } = await pxl('core/image.ts');
  const { pack } = await pxl('core/color.ts');
  const { lint } = await pxl('core/lint.ts');
  const img = decodePng(fs.readFileSync(rutaPng));
  const { w, rgba } = img;
  const cuadros = Object.values(JSON.parse(fs.readFileSync(rutaJson, 'utf8')).frames).map((c) => c.frame);
  const V8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  const luzDe = (i) => (rgba[i + 3] < 128 ? -999 : 0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2]);
  const clave = (i) => (rgba[i + 3] < 128 ? 'vacío' : `${rgba[i]},${rgba[i + 1]},${rgba[i + 2]}`);
  let total = 0;
  for (const c of cuadros) {
    for (let vuelta = 0; vuelta < 4; vuelta++) {
      const im = new Img(c.w, c.h);
      for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
        const i = ((c.y + y) * w + c.x + x) * 4;
        im.set(x, y, rgba[i + 3] < 128 ? 0 : pack(rgba[i], rgba[i + 1], rgba[i + 2], 255));
      }
      const avisos = lint(im).filter((a) => a.rule === 'orphan' || a.rule === 'jaggy');
      if (!avisos.length) break;
      for (const aviso of avisos) for (const [x, y] of aviso.at) {
        const i = ((c.y + y) * w + c.x + x) * 4;
        const vecinos = V8.filter(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < c.w && y + dy < c.h)
          .map(([dx, dy]) => ((c.y + y + dy) * w + c.x + x + dx) * 4)
          .filter((j) => clave(j) !== clave(i));
        if (!vecinos.length) continue;
        let elegido;
        if (aviso.rule === 'orphan') {
          elegido = vecinos.filter((j) => rgba[j + 3] >= 128).sort((p, q) => Math.abs(luzDe(p) - luzDe(i)) - Math.abs(luzDe(q) - luzDe(i)))[0];
        } else {
          const cuenta = new Map();
          for (const j of vecinos) cuenta.set(clave(j), [...(cuenta.get(clave(j)) ?? []), j]);
          elegido = [...cuenta.values()].sort((p, q) => q.length - p.length)[0][0];
        }
        if (elegido === undefined) continue;
        for (let k = 0; k < 4; k++) rgba[i + k] = rgba[elegido + k];
        total++;
      }
    }
  }
  if (total) fs.writeFileSync(rutaPng, codificarPng(img));
  return total;
}

// PNG RGBA sin pérdida (para guardar la hoja retocada)
function codificarPng({ w, h, rgba }) {
  const crudo = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { crudo[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(crudo, y * (w * 4 + 1) + 1); }
  const tabla = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const v of b) c = tabla[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const trozo = (tipo, datos) => {
    const largo = Buffer.alloc(4); largo.writeUInt32BE(datos.length);
    const td = Buffer.concat([Buffer.from(tipo), datos]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([largo, td, c]);
  };
  const cabecera = Buffer.alloc(13); cabecera.writeUInt32BE(w, 0); cabecera.writeUInt32BE(h, 4); cabecera[8] = 8; cabecera[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', cabecera), trozo('IDAT', zlib.deflateSync(crudo, { level: 9 })), trozo('IEND', Buffer.alloc(0))]);
}
