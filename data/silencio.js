// Ritmo y aspecto del Silencio en la colina. El valor interno siempre va de 0 a 1.
export const SILENCIO = {
  aumentoPorAvance: 1.05,       // cuánto crece durante el ascenso completo
  transicionAmbiente: 1100,     // ms para acercar el filtro al nuevo valor
  velocidadMinima: 0.62,       // velocidad al llegar a silencio total
  ambiente: {
    brillo: 0.62,
    saturacion: -0.62,
    tinte: { rojo: 0.78, verde: 0.88, azul: 1.08 },
  },
  sonido: {
    lago: [0.08, 0.38],         // el agua se apaga primero
    pasos: [0.35, 0.72],
    musica: [0.38, 0.94],
    tigre: [0.78, 1],
    suavizado: 650,
  },
  particulas: {
    hojas: 0.42,                // dejan de nacer desde este valor
    seDetienen: 0.72,
    seApagan: 0.9,
  },
  flor: {
    baja: 0.17,                 // cada pétalo reduce el valor permanente
    impulso: 0.12,              // alivio temporal adicional de color y música
    duracion: 4800,
    esperanza: 0.08,
  },
  letras: {
    empiezan: 0.2,
    opacidad: 0.58,
  },
  cima: {
    umbral: 0.96,
    duracionCaida: 1800,
    duracionLlegada: 2600,
    duracionBajada: 4800,
    transicionRegreso: 3000,
  },
};
