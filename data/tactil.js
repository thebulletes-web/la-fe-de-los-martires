// Controles táctiles (celular y tableta).
//
// Solo aparecen si el aparato tiene pantalla táctil. Para verlos en el computador,
// abre el juego con ?tactil al final de la dirección (por ejemplo
// http://127.0.0.1:5500/?tactil): se manejan con el ratón.
//
// Posiciones y tamaños en píxeles del juego (la pantalla mide 384×216), como todo lo
// demás; se dibujan a la resolución real de la pantalla, nítidos.

export const TACTIL = {
  // Palanca para moverse, a la izquierda
  palanca: {
    x: 54, y: 158,             // centro
    radio: 30,                 // tamaño del aro
    radioMando: 12,            // tamaño del botón que se arrastra
    zonaMuerta: 0.25,          // inclinación mínima para caminar (0 a 1)
    tiempoParaCorrer: 700,     // ms con la palanca hacia un lado antes de echar a correr
  },

  // Botones, a la derecha. "icono": salto (flecha arriba), impulso (doble flecha),
  // hablar (tres puntos), sentarse (flecha abajo).
  botones: {
    saltar: { x: 346, y: 166, radio: 17, icono: 'salto' },
    impulso: { x: 306, y: 190, radio: 13, icono: 'impulso' },
    hablar: { x: 312, y: 140, radio: 13, icono: 'hablar' },
    // Solo aparece cerca del Tigre
    sentarse: { x: 270, y: 190, radio: 13, icono: 'sentarse' },
  },
  margenToque: 1.35,           // un toque cuenta aunque caiga un poco fuera del botón

  // Aspecto: como la caja de diálogo (fondo oscuro semitransparente, borde dorado fino)
  colorFondo: 'rgba(14, 15, 22, 0.42)',
  colorFondoPulsado: 'rgba(60, 52, 40, 0.55)',
  colorBorde: 'rgba(201, 169, 106, 0.75)',
  colorIcono: 'rgba(240, 228, 205, 0.85)',
  grosorBorde: 1,              // en píxeles del juego
  opacidad: 0.85,
};
