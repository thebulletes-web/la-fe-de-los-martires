// Carga y compila los diálogos escritos en Ink (data/dialogos/*.ink).
//
// Usa inkjs (lib/ink-full.js), que incluye el compilador: el juego lee los
// archivos .ink tal como los guarda Inky, sin exportar nada.

import { DIALOGOS } from '../data/dialogos/lista.js';
import { estado } from './estado.js';

// Diálogos ya compilados: nombre → historia en formato JSON de Ink
const compilados = new Map();

// En el preload de Arranque: pide los archivos .ink
export function cargarDialogos(escena) {
  for (const nombre of DIALOGOS) {
    escena.load.text(`dialogo_${nombre}`, `data/dialogos/${nombre}.ink`);
  }
}

// En el create de Arranque: compila todos los diálogos cargados
export function compilarDialogos(escena) {
  for (const nombre of DIALOGOS) {
    const fuente = escena.cache.text.get(`dialogo_${nombre}`);
    if (!fuente) {
      console.error(`No se encontró data/dialogos/${nombre}.ink`);
      continue;
    }
    // Inky a veces guarda una marca invisible al inicio del archivo; se quita
    const compilador = new inkjs.Compiler(fuente.replace(/^﻿/, ''));
    let historia = null;
    try {
      historia = compilador.Compile();
    } catch (error) {
      console.error(`No se pudo compilar "${nombre}.ink".`, error);
    }
    if (historia) {
      compilados.set(nombre, historia.ToJson());
    } else if (compilador.errors.length) {
      console.error(`El diálogo "${nombre}.ink" tiene errores (ábrelo en Inky para verlos):\n${compilador.errors.join('\n')}`);
    }
  }
}

// Crea una historia nueva lista para conversar, con el balance actual de la partida
export function crearHistoria(nombre) {
  const json = compilados.get(nombre);
  if (!json) return null;
  const historia = new inkjs.Story(json);
  for (const [variable, valor] of Object.entries(estado.variables)) {
    if (historia.variablesState.GlobalVariableExistsWithName(variable)) {
      historia.variablesState[variable] = valor;
    }
  }
  return historia;
}

// Al terminar la conversación: recoge el balance que dejó Ink
export function recogerVariables(historia) {
  for (const variable of Object.keys(estado.variables)) {
    if (historia.variablesState.GlobalVariableExistsWithName(variable)) {
      estado.variables[variable] = historia.variablesState[variable];
    }
  }
}
