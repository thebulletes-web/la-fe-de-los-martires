// Medidas de la pantalla del juego.
//
// Todo se dibuja a 384×216 píxeles y se amplía por un número entero (×2, ×3, ×5…)
// para llenar la ventana. Nunca por un número con decimales: los píxeles quedarían
// desiguales. Lo que sobra alrededor queda como borde oscuro.

// Resolución interna
export const ANCHO = 384;
export const ALTO = 216;

// Medida de una baldosa del escenario, en píxeles (ver data/bosque.js)
export const BALDOSA = 16;
