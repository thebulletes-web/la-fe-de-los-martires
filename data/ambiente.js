// La noche del bosque: color, luces, partículas y volúmenes.
//
// Todo lo de aquí se puede cambiar sin tocar el código. Los tiempos van en
// milisegundos; las posiciones, en columnas del mapa (data/bosque.js).

export const AMBIENTE = {
  // ---------- Filtro de color de la noche ----------
  // Se aplica a todo el mundo (capas, suelo, el Pacbel). Las luces, las luciérnagas,
  // los textos y la caja de diálogo quedan fuera. El arte ya está pintado de noche,
  // así que el filtro es suave. Más adelante el Silencio podrá cambiarlo poco a poco
  // con cambiarAmbiente() (src/ambiente.js).
  noche: {
    brillo: 0.96,              // 1 = sin cambio; más bajo = más oscuro
    saturacion: -0.08,         // 0 = sin cambio; negativo = colores más apagados
    tinte: { rojo: 0.95, verde: 1, azul: 1.06 },
  },

  // ---------- Luces ----------
  luces: {
    // Claros de luna: rayos de luz fría que caen entre las copas (columna y ancho en baldosas)
    claros: [
      { x: 6, ancho: 3 }, { x: 25, ancho: 2.5 }, { x: 41, ancho: 3 }, { x: 63, ancho: 2 },
      { x: 84, ancho: 3.5 }, { x: 109, ancho: 2.5 }, { x: 131, ancho: 3 }, { x: 170, ancho: 5 },
      { x: 198, ancho: 3 }, { x: 222, ancho: 4 },
    ],
    intensidadClaros: 0.16,    // fuerza de la luz de los rayos (0 a 1)
    colorLuna: 0x9cbde6,
    brilloFlores: 0.3,         // halo plateado de las flores del cielo
    colorFlores: 0xc8d8e8,
    brilloHongos: 0.2,         // halo tenue en los hongos del suelo
    colorHongos: 0xa9d0dc,
    pausaDestelloFlores: [700, 1800],
    pausaBrilloAgua: [500, 1400],   // brillos que se deslizan sobre el agua
  },

  // ---------- Partículas (pocas y suaves: nada debe tapar al Pacbel) ----------
  particulas: {
    luciernagas: 30,
    luciernagasLago: 16,       // de ellas, cuántas viven junto al lago
    pausaHojas: [900, 2200],   // hojas que caen de las copas (cerca de la cámara)
    polvoPorClaro: 6,          // motas de polvo flotando en cada rayo de luna
    niebla: 0.32,              // niebla en los bordes de la pantalla (0 = sin niebla)
    nieblaLago: 0.22,          // niebla baja sobre el agua
    mecerHierba: 0.12,         // cuánto se inclina la hierba (en radianes)
  },

  // ---------- Sonido ----------
  // El volumen de la música está en data/musica.js
  sonido: {
    fundidoEntrada: 2500,      // fundido al empezar a sonar (tras la primera tecla)
    pasosHierba: 0.22,
    pasosRoca: 0.16,
    pasosAgua: 0.2,
    aterrizaje: 0.26,
    // El lago suena solo cerca del agua (distancias en baldosas, desde la orilla más cercana)
    lago: {
      volumen: 0.32,
      distanciaPlena: 2,
      distanciaSilencio: 14,
      curva: 1.4,
      suavizado: 300,
    },
  },
};
