// Estado de la partida: lo que el jugador ha hecho hasta ahora.
//
// Nada de esto se muestra en pantalla. Se guarda en el navegador (localStorage) cada
// vez que cambia algo importante, así que al recargar la página la partida sigue:
// por ejemplo, si el Pacbel ya habló con el Tigre, el Tigre no vuelve a aparecer.
//
// Para empezar de cero, abre el juego con ?nueva al final de la dirección
// (por ejemplo .../la-fe-de-los-martires/?nueva).

const CLAVE = 'la-fe-de-los-martires:partida';
const VERSION_PARTIDA = 2;

export const estado = {
  // Variables que se comparten con los archivos .ink (mismo nombre que su VAR):
  // antes de cada conversación se le pasan a Ink y al terminar se recogen.
  variables: {
    // Balance oculto que usarán el Silencio y los finales
    esperanza: 0,
    silencio: 0,
    // Cómo se acercó el Pacbel al Tigre: "sentarse" (se sentó frente a él) o
    // "distancia" (le habló de pie, guardando la distancia). Vacío = aún no.
    acercamiento: '',
  },

  // Conversaciones que ya terminaron (por nombre de diálogo)
  conversaciones: new Set(),

  // Objetos que el Pacbel lleva consigo (en P7 abrirán entradas de las Crónicas)
  objetos: new Set(),

  // Escenas importantes que ya se vieron
  escenas: new Set(),
};

export function conversacionTerminada(nombre) {
  return estado.conversaciones.has(nombre);
}

export function marcarConversacion(nombre) {
  estado.conversaciones.add(nombre);
  guardarPartida();
}

export function tieneObjeto(nombre) {
  return estado.objetos.has(nombre);
}

export function guardarObjeto(nombre) {
  estado.objetos.add(nombre);
  guardarPartida();
}

export function marcarEscenaVista(nombre) {
  estado.escenas.add(nombre);
  guardarPartida();
}

export function guardarPartida() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify({
      version: VERSION_PARTIDA,
      variables: estado.variables,
      conversaciones: [...estado.conversaciones],
      objetos: [...estado.objetos],
      escenas: [...estado.escenas],
    }));
  } catch {
    // Sin almacenamiento (modo privado estricto): la partida no se guarda, pero se juega igual
  }
}

function cargarPartida() {
  try {
    if (new URLSearchParams(location.search).has('nueva')) {
      localStorage.removeItem(CLAVE);
      return;
    }
    const guardada = JSON.parse(localStorage.getItem(CLAVE) ?? 'null');
    if (!guardada) return;
    Object.assign(estado.variables, guardada.variables ?? {});
    if ((guardada.version ?? 1) < VERSION_PARTIDA) {
      estado.variables.silencio = guardada.variables?.silencio ? 0.1 : 0;
    }
    estado.variables.silencio = Math.max(0, Math.min(1, Number(estado.variables.silencio) || 0));
    estado.conversaciones = new Set(guardada.conversaciones ?? []);
    estado.objetos = new Set(guardada.objetos ?? []);
    estado.escenas = new Set(guardada.escenas ?? []);
  } catch {
    // Datos dañados o sin almacenamiento: se empieza de cero
  }
}

cargarPartida();
