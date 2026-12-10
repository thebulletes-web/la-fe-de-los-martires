// Estado de la partida: lo que el jugador ha hecho hasta ahora.
//
// Nada de esto se muestra en pantalla. Todavía no se guarda entre sesiones:
// al recargar la página, la partida empieza de nuevo.

export const estado = {
  // Balance oculto que usarán el Silencio y los finales.
  // Son las mismas variables que se declaran con VAR en los archivos .ink:
  // antes de cada conversación se le pasan a Ink y al terminar se recogen.
  variables: {
    esperanza: 0,
    silencio: 0,
  },

  // Conversaciones que ya terminaron (por nombre de diálogo)
  conversaciones: new Set(),
};

export function conversacionTerminada(nombre) {
  return estado.conversaciones.has(nombre);
}

export function marcarConversacion(nombre) {
  estado.conversaciones.add(nombre);
}
