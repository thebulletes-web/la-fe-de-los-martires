// La noche del bosque: color, luces, movimiento del mundo, partículas y volúmenes.
//
// Todo lo de aquí se puede cambiar sin tocar el código. Los tiempos van en
// milisegundos y las distancias en píxeles del juego (no de la pantalla).

export const AMBIENTE = {
  // ---------- Filtro de color de la noche ----------
  // Se aplica a todo el mundo (suelo, árboles, personajes). La caja de diálogo y
  // los textos quedan fuera: se ven siempre con sus colores.
  // Más adelante el Silencio podrá cambiar estos valores poco a poco con
  // cambiarAmbiente() (src/ambiente.js).
  noche: {
    // Brillo: 1 = como de día; más bajo = más oscuro
    brillo: 0.46,
    // Saturación: 0 = colores de día; -1 = blanco y negro; valores negativos apagan el color
    saturacion: -0.45,
    // Tinte: cuánto se conserva de cada canal (rojo, verde, azul). Bajar el rojo y
    // subir el azul enfría la imagen
    tinte: { rojo: 0.8, verde: 0.96, azul: 1.24 },
  },

  // ---------- Luces ----------
  luces: {
    // Claros de luna: casillas del mapa (columna, fila, como en data/bosque.js) y
    // radio en casillas. Son manchas suaves de luz fría, de bordes difusos.
    claros: [
      { x: 8, y: 35, radio: 2.6 },
      { x: 12, y: 15, radio: 2.4 },
      { x: 27, y: 32, radio: 2.2 },
      { x: 33, y: 4, radio: 2.5 },
      { x: 41, y: 15, radio: 2.2 },
      { x: 24, y: 3, radio: 2 },
      { x: 48, y: 33, radio: 2.2 },
      { x: 3, y: 24, radio: 1.6 },
    ],
    // Fuerza de la luz de los claros (0 = no se ven; 1 = muy marcados)
    intensidadClaros: 0.26,
    // Color de la luz de luna
    colorLuna: 0x9cbde6,

    // Sombra bajo las copas de los árboles (0 = sin sombra; 1 = negra)
    sombraCopas: 0.32,

    // Luz cálida que el fuego del Tigre echa sobre el suelo
    luzTigre: {
      intensidad: 0.42,      // fuerza (0 a 1)
      radio: 46,             // radio horizontal de la mancha de luz
      pulso: 0.18,           // cuánto late con la melena (0 = fija)
      color: 0xff8c3c,
    },
    // Resplandor grande del Tigre, visible desde lejos entre los árboles
    resplandorTigre: 0.55,

    // Halo plateado de las flores del cielo
    brilloFlores: 0.32,
    colorFlores: 0xc8d8e8,
  },

  // ---------- Movimiento del mundo ----------
  mundo: {
    // Vaivén de las copas: píxeles a cada lado y duración de una ida y vuelta.
    // Cada árbol elige su duración entre el mínimo y el máximo.
    vaivenCopas: 1,
    periodoCopas: [3800, 6400],
    // Brillo que se desliza sobre el agua del lago: pausa entre brillos
    pausaBrilloAgua: [900, 2200],
    // Destello de una flor: pausa entre destellos
    pausaDestelloFlores: [700, 1800],
  },

  // ---------- Partículas (pocas y suaves: nada debe tapar al Pacbel) ----------
  particulas: {
    // Luciérnagas en todo el bosque, y cuántas de ellas viven junto al lago
    luciernagas: 34,
    luciernagasLago: 16,
    // Hojas que caen de las copas: pausa entre hojas (solo cerca de la cámara)
    pausaHojas: [1400, 3200],
    // Motas de polvo flotando en cada claro de luna
    polvoPorClaro: 5,
    // Niebla en los bordes de la pantalla: opacidad (0 = sin niebla)
    niebla: 0.3,
    // Brasas que suben de la melena del Tigre (cuántas animaciones a la vez)
    brasasTigre: 2,
  },

  // ---------- Sonido ----------
  // El volumen de la música está en data/musica.js
  sonido: {
    // Fundido de entrada al empezar a sonar (tras la primera tecla)
    fundidoEntrada: 2500,
    // Pasos sobre la hierba y sobre el sendero
    pasosHierba: 0.22,
    pasosSendero: 0.16,
    // Crepitar del fuego del Tigre. Las distancias van en baldosas (16 px).
    fuego: {
      volumen: 0.4,            // volumen máximo, al lado del Tigre (0 a 1)
      distanciaPlena: 1.5,     // a esta distancia o menos suena con todo su volumen
      distanciaSilencio: 8,    // a esta distancia o más, silencio total
      curva: 1.6,              // 1 = sube parejo al acercarse; más alto = más suave al principio
      suavizado: 200,          // ms que tarda el volumen en seguir al Pacbel (sin saltos)
      fundidoSalida: 3000,     // ms del fundido cuando el Tigre se va
    },
  },
};
