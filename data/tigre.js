// El Tigre del claro del Este: tamaño, ritmos, luz, sonido y la prueba.
//
// Su dibujo está en arte/pxl/tigre.px.js (hoja assets/sprites/tigre.png). Dónde se
// sienta: la letra T de data/bosque.js. Las distancias van en píxeles del juego (una
// baldosa = 16) y se miden en horizontal, de los pies del Pacbel al centro del Tigre.
// Los tiempos, en milisegundos.

export const TIGRE = {
  // ---------- Tamaño ----------
  // 1 = el tamaño del dibujo (sentado ~56 px de alto; de pie ~90×56). Con números
  // enteros (1, 2) los píxeles quedan parejos; con decimales se ven desiguales: para
  // cambiar su tamaño de verdad conviene cambiar el dibujo.
  escala: 1,

  // ---------- Ritmos sentado ----------
  respiracion: 900,            // duración de cada cuadro de la respiración (4 cuadros)
  pausaCola: [2000, 4000],     // la cola se mueve cada 2 a 4 segundos
  pausaOrejas: [3500, 8000],
  duracionOreja: 260,
  pausaParpadeo: [2500, 6000],
  duracionParpadeo: 140,
  fuegoPorSegundo: 10,         // cuadros por segundo de la melena (8 cuadros)
  distanciaMirar: 170,         // a esta distancia vuelve la cabeza hacia el Pacbel
  distanciaMirarAbajo: 80,     // más cerca, baja la mirada hacia él

  // ---------- Al irse ----------
  velocidadCaminar: 20,        // px por segundo: paso largo y pausado
  esperaAntesDeIrse: 900,      // tras levantarse, una pausa antes de echar a andar
  recorrido: 150,              // px que camina hacia el Este antes de desaparecer
  desvanecer: 3200,            // ms del fundido entre los árboles (empieza a mitad de camino)

  // ---------- Encuentro y prueba ----------
  distanciaHablar: 80,         // con E (o el botón de hablar) a esta distancia o menos, se habla
  distanciaSentarse: 80,       // sentado (flecha abajo) a esta distancia o menos, empieza el diálogo
  distanciaMinima: 50,         // el Pacbel no puede acercarse más (no lo atraviesa)
  esperaTrasSentarse: 900,     // ms sentado antes de que empiece el diálogo
  // Prudencia: si el Pacbel corre o hace el impulso a esta distancia, el Tigre se
  // incorpora, gruñe bajo y la melena se aviva. Nunca hace daño.
  distanciaPrudencia: 120,
  distanciaCalma: 130,         // para que se calme hay que alejarse a esta distancia…
  tiempoCalma: 1400,           // …y quedarse lejos este tiempo; luego se vuelve a sentar
  pausaGrunido: 2200,          // ms mínimos entre dos gruñidos

  // ---------- Luz cálida ----------
  // Ilumina el suelo y los troncos cercanos y late con la melena. Es la única luz
  // cálida del bosque: suave, para no teñirlo todo de amarillo.
  luz: {
    color: 0xff8a4a,
    intensidad: 0.13,          // halo alrededor de la melena (0 a 1)
    radio: 70,                 // tamaño del halo
    suelo: 0.26,               // mancha de luz en el suelo
    anchoSuelo: 170,
    pulso: 0.3,                // cuánto late con el fuego (0 = fija)
    alerta: 1.6,               // cuánto se aviva cuando gruñe
  },
  brasas: 3,                   // columnas de brasas que suben de la melena (efecto "brasas")

  // Brillo suave sobre el Tigre cuando el Pacbel puede hablarle (sin letras ni flechas)
  aviso: { color: 0xffc89a, intensidad: 0.32, tamano: 46 },

  // ---------- Sonido ----------
  // El crepitar de la melena (assets/sonidos/fuego_crepitar.wav) solo se oye cerca,
  // midiendo la distancia en horizontal. Distancias en baldosas.
  crepitar: {
    volumen: 0.42,
    distanciaPlena: 2.5,
    distanciaSilencio: 11,
    curva: 1.6,
    suavizado: 220,
    apagar: 3000,              // fundido cuando el Tigre se va
  },
  grunido: { volumen: 0.6 },   // assets/sonidos/tigre_grunido.wav

  // ---------- La brasa que deja (provisional) ----------
  brasa: { color: 0xff9a5a, intensidad: 0.3, distanciaTocar: 12 },
};
