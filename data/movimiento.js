// Cómo se mueve el Pacbel. Cambia estos números para ajustar la sensación.
//
// Distancias en píxeles del juego (una baldosa = 16), velocidades en píxeles por
// segundo y tiempos en milisegundos.

export const MOVIMIENTO = {
  // ---------- Caminar y correr ----------
  velocidadCaminar: 66,
  velocidadCorrer: 124,        // con Shift (o el gatillo derecho del mando)
  tiempoAcelerar: 130,         // de quieto a la velocidad máxima
  tiempoFrenar: 110,           // de la velocidad máxima a quieto, al soltar
  controlEnElAire: 0.65,       // cuánto se puede corregir en el aire (1 = igual que en el suelo)
  enElAgua: 0.75,              // dentro del agua del lago se va algo más despacio

  // Escalones: altura que el Pacbel sube solo, sin saltar (media baldosa = 8)
  subidaSola: 8,
  // Tiempo en que la figura sube suavemente el escalón (el cuerpo ya está arriba)
  suavizarEscalon: 90,

  // ---------- Pendientes ----------
  // En las pendientes (letras ab y cd de data/bosque.js) el centro de los pies sigue la
  // cuesta píxel a píxel. La velocidad máxima se multiplica por estos números:
  pendienteSubida: 0.86,       // cuesta arriba, algo más lento (1 = igual que en llano)
  pendienteBajada: 1.1,        // cuesta abajo, algo más rápido
  suavizarPendiente: 180,      // ms en que la velocidad pasa de un valor a otro, sin tirones

  // ---------- Salto ----------
  velocidadSalto: 272,         // impulso hacia arriba al saltar (unas 2,5 baldosas de alto)
  gravedad: 920,               // mientras sube
  gravedadCaida: 1350,         // mientras baja (cae algo más rápido que sube: más peso)
  cortarSalto: 0.42,           // al soltar la tecla mientras sube, la subida se corta a esta parte
  caidaMaxima: 330,
  margenBorde: 100,            // aún puede saltar este tiempo después de salir de un borde
  margenSalto: 120,            // un salto pulsado este tiempo antes de tocar el suelo vale igual

  // ---------- Impulso (X o K) ----------
  velocidadImpulso: 270,
  duracionImpulso: 150,
  pausaImpulso: 320,           // tiempo mínimo entre dos impulsos
  siluetas: 3,                 // siluetas plateadas de la estela
  vidaSilueta: 220,            // lo que tarda cada silueta en desvanecerse

  // ---------- Animación ----------
  // El cuadro de caminar y de correr cambia según la distancia recorrida, no según el
  // reloj: así los pies no resbalan. Deben coincidir con lo que retrocede el pie apoyado
  // en cada cuadro de arte/pxl/pacbel.px.js (4 px al caminar, 6 al correr).
  pasoCaminar: 4,
  pasoCorrer: 6,
  cuadrosConPisada: [0, 4],    // cuadros de caminar/correr en que un pie toca el suelo
  cuadroReposo: 170,           // duración de cada cuadro de la respiración
  esperaVariaciones: 4000,     // tiempo quieto antes de mirar atrás o acomodarse la capucha
  pausaVariaciones: [4500, 7500],
  cuadroVariacion: 150,
  cuadroGiro: 55,
  cuadrosFrenar: [70, 80, 100, 130],   // el manto sigue un instante y se asienta
  velocidadParaFrenar: 45,     // por debajo de esta velocidad se detiene sin la animación de frenar
  cuadroImpulsoSalto: 60,      // el cuadro en que se agacha antes de despegar
  cuadrosAterrizaje: [60, 90], // se encoge un instante al tocar el suelo
  caidaConPolvo: 160,          // velocidad de caída a partir de la cual levanta polvo al aterrizar
  cuadroSentado: 650,          // duración de cada cuadro de la respiración sentado

  // ---------- Cámara ----------
  adelantoCamara: 36,          // cuánto se adelanta hacia donde mira el Pacbel
  suavidadCamara: 0.08,        // 0 a 1: más bajo = más suave
  suavidadCamaraVertical: 0.05,
  // La cámara solo se mueve en vertical cuando el Pacbel pisa suelo a otra altura, o
  // si se sale de esta franja de la pantalla (de arriba a abajo, en partes de la altura)
  franjaVertical: [0.3, 0.78],
  alturaPacbelEnPantalla: 0.72, // dónde queda el Pacbel (pies) cuando la cámara está quieta
};
