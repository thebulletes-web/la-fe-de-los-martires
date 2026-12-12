import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CAPAS } from '../data/capas.js';
import { ANCHO, ALTO, BALDOSA } from '../data/pantalla.js';
import { Escenario, MARCADORES_ARBOLES } from '../src/escenario.js';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const errores = [];
const escenario = new Escenario((mensaje) => errores.push(mensaje));
const arbolesMapa = escenario.decorados.filter(({ letra }) => MARCADORES_ARBOLES.has(letra));
let piezasArboreasFondo = 0;

function altoPng(nombre) {
  const png = readFileSync(`${raiz}assets/capas/${nombre}.png`);
  if (png.toString('ascii', 1, 4) !== 'PNG' || png.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error(`assets/capas/${nombre}.png no tiene una cabecera PNG válida.`);
  }
  return png.readUInt32BE(20);
}

for (const capa of CAPAS) {
  if (typeof capa !== 'object') continue;
  for (const pieza of capa.piezas ?? []) {
    if (!/^pieza_(?:arbol|roble)/.test(pieza.imagen)) continue;
    piezasArboreasFondo++;
    const alto = altoPng(pieza.imagen);
    const velocidadY = pieza.velocidadY ?? capa.velocidadY ?? 0;
    const x = pieza.en * BALDOSA + BALDOSA / 2;
    for (const camaraY of new Set([0, Math.max(0, escenario.altoPx - ALTO)])) {
      const base = Math.round(pieza.y + alto + (escenario.altoPx - ALTO - camaraY) * velocidadY);
      const baseMundo = base + camaraY;
      const suelo = escenario.superficieDebajo(x, baseMundo);
      if (suelo - baseMundo > 1) {
        errores.push(`data/capas.js: ${pieza.imagen} en columna ${pieza.en} flota ${Math.round(suelo - baseMundo)} px; base mundo=${baseMundo}, suelo=${suelo}, cámara Y=${camaraY}.`);
      }
    }
  }
}

const ramasDelante = CAPAS.some((capa) =>
  typeof capa === 'object'
  && capa.delante
  && (capa.piezas ?? []).some(({ imagen }) => imagen === 'pieza_rama'),
);
if (ramasDelante) errores.push('data/capas.js: pieza_rama está delante de las copas y puede dibujarse sobre ellas.');

if (errores.length) {
  console.error(errores.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Validación correcta: bases de ${arbolesMapa.length} árboles del mapa y ${piezasArboreasFondo} piezas arbóreas del fondo revisadas (${ANCHO}×${ALTO}).`);
}
