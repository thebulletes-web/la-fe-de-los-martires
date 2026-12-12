// Vuelve a generar los efectos propios (arte/efectos/*.js: polvo, aterrizaje y onda) con la biblioteca pixelfx.
//
//   node herramientas/efectos.mjs
//
// Necesita pixelfx (MIT) en recursos/pixelfx/pixelfx-main, dentro del proyecto (esa carpeta
// no se sube a GitHub). Cada efecto queda en
// assets/efectos/<nombre>.png con su .json (cuadros y duración de cada uno).

import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ_PROYECTO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PIXELFX = path.join(RAIZ_PROYECTO, 'recursos/pixelfx/pixelfx-main');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { loadEffect, renderFrames, spriteSheet, save } = await import(pathToFileURL(`${PIXELFX}/tools/lib/fxlib.mjs`).href);

for (const nombre of ['polvo', 'aterrizaje', 'onda']) {
  const efecto = await loadEffect(nombre, path.join(RAIZ, 'arte/efectos'));
  const cuadros = renderFrames(efecto, { bg: 'none' });
  const hoja = spriteSheet(efecto, cuadros, nombre);
  save(path.join(RAIZ, `assets/efectos/${nombre}.png`), hoja.png);
  save(path.join(RAIZ, `assets/efectos/${nombre}.json`), JSON.stringify(hoja.json, null, 1));
  console.log(`${nombre}: ${cuadros.n} cuadros`);
}
