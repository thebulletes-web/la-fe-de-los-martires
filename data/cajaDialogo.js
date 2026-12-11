// La caja de diálogo: fuente, tamaños, colores y opacidad, en un solo lugar.
//
// El texto de la caja (nombre, diálogo y opciones) no se dibuja dentro del juego
// de 480×270: se dibuja encima, a la resolución real de la pantalla
// (src/capaNitida.js), para que se lea nítido a cualquier tamaño de ventana.
// Aun así, las medidas de aquí van en píxeles del juego, como todo lo demás:
// la capa las amplía sola.

export const CAJA_DIALOGO = {
  // ---------- Caja (se dibuja en el juego) ----------
  caja: { x: 8, y: 174, ancho: 464, alto: 88 },
  relleno: 10,               // margen interior
  colorFondo: 0x060608,
  opacidadFondo: 0.9,        // 1 = opaco del todo
  colorBorde: 0xb8995a,      // borde dorado de 1 píxel
  opacidadBorde: 0.9,
  colorMarcoRetrato: 0x9a917f,

  // ---------- Letras (se dibujan a resolución real) ----------
  // Pixelify Sans (SIL OFL 1.1, ver CREDITOS.md). Es variable: admite cualquier
  // grosor entre 400 (normal) y 700 (negrita).
  fuente: {
    familia: 'PixelifySans',
    archivo: 'assets/fuentes/pixelify-sans.ttf',
    grosores: '400 700',
  },
  tamano: 13,                // tamaño de letra, en píxeles del juego
  interlineado: 17,          // distancia entre líneas, en píxeles del juego
  grosorTexto: 500,
  grosorNombre: 600,
  lineasPorCaja: 3,
  letrasPorSegundo: 45,      // velocidad del texto letra por letra

  // Sombra oscura detrás de las letras: desplazamiento en píxeles del juego
  sombra: { color: '#050407', desplazamiento: 1 },

  // ---------- Colores del texto ----------
  colorTexto: '#f0ebe0',
  // Narrador: plateado suave, sin inclinar. Pixelify Sans no trae cursiva propia;
  // si algún día se usa una fuente que sí la tenga, poner aquí 'italic'.
  colorNarrador: '#c4cad6',
  estiloNarrador: 'normal',
  colorOpcion: '#9a9488',
  colorOpcionElegida: '#ffe9c4',
  // El color del nombre de cada personaje está en data/personajes.js (colorNombre)
};
