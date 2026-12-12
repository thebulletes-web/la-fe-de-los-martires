// Cómo se mueve el Pacbel. Cambia estos números para ajustar la sensación.
//
// Distancias en píxeles del juego (una baldosa = 16), velocidades en píxeles por
// segundo y tiempos en milisegundos.

// Perfil nuevo de P4d. ?mov=antes conserva los valores de la v0.4.2 para comparar.
const ANTES = {
  velocidadCaminar: 66,
  velocidadCorrer: 124,
  tiempoAcelerar: 130,
  tiempoFrenar: 110,
  controlEnElAire: 0.65,
  enElAgua: 0.75,
  subidaSola: 8,
  suavizarEscalon: 90,
  pendienteSubida: 0.86,
  pendienteBajada: 1.1,
  suavizarPendiente: 180,
  velocidadSalto: 272,
  gravedad: 920,
  gravedadCaida: 1350,
  cortarSalto: 0.42,
  caidaMaxima: 330,
  margenBorde: 100,
  margenSalto: 120,
  velocidadImpulso: 270,
  duracionImpulso: 150,
  pausaImpulso: 320,
  siluetas: 3,
  vidaSilueta: 220,
};

export const MOVIMIENTO = new URLSearchParams(location.search).has('mov')
  && new URLSearchParams(location.search).get('mov') === 'antes'
  ? {
      ...ANTES,
      // Valores de animacion y de pendientes que no cambiaron en P4d.
      pasoCaminar: 4,
      pasoCorrer: 6,
      cuadrosConPisada: [0, 4],
      cuadroReposo: 170,
      esperaVariaciones: 4000,
      pausaVariaciones: [4500, 7500],
      cuadroVariacion: 150,
      cuadroGiro: 55,
      cuadrosFrenar: [70, 80, 100, 130],
      velocidadParaFrenar: 45,
      cuadroImpulsoSalto: 60,
      cuadrosAterrizaje: [60, 90],
      caidaConPolvo: 160,
      cuadroSentado: 650,
      adelantoCamara: 36,
      suavidadCamara: 0.08,
      suavidadCamaraVertical: 0.05,
      franjaVertical: [0.3, 0.78],
      alturaPacbelEnPantalla: 0.72,
      tiempoArrancarCorrer: 130,
      tiempoArrancarCaminar: 130,
      tiempoFrenarCorrer: 110,
      tiempoFrenarCaminar: 110,
      tiempoGiro: 55,
      correccionEnElAire: 0.65,
      umbralCaidaAlta: 160,
      cuadrosAterrizajeLigero: [50, 70],
      cuadrosAterrizajePesado: [80, 130],
    }
  : {
  // ---------- Caminar y correr ----------
  velocidadCaminar: 66,
  velocidadCorrer: 124,        // con Shift (o el gatillo derecho del mando)
  tiempoArrancarCaminar: 150,  // el paso normal arranca y cambia de ritmo enseguida
  tiempoArrancarCorrer: 270,   // correr tarda un instante en alcanzar su velocidad
  tiempoAcelerar: 150,         // perfil antiguo; los arranques usan los tiempos anteriores
  tiempoFrenarCaminar: 75,     // caminar frena casi enseguida
  tiempoFrenarCorrer: 230,     // correr derrapa unos 2 o 3 cuadros
  tiempoFrenar: 230,           // compatibilidad con el perfil anterior
  tiempoGiro: 100,             // giro lento: el manto tarda en seguir
  controlEnElAire: 0.38,       // la corrección en el aire es limitada
  correccionEnElAire: 0.38,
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
  velocidadSalto: 248,         // subida rápida y menos flotante
  gravedad: 860,               // mientras sube
  gravedadCaida: 1500,         // cae con más peso que al subir
  cortarSalto: 0.36,           // al soltar la tecla mientras sube, la subida se corta
  caidaMaxima: 360,
  margenBorde: 100,            // aún puede saltar este tiempo después de salir de un borde
  margenSalto: 120,            // un salto pulsado este tiempo antes de tocar el suelo vale igual

  // ---------- Impulso (X o K) ----------
  velocidadImpulso: 238,       // paso largo y rápido, no disparo
  duracionImpulso: 130,
  pausaImpulso: 340,           // tiempo mínimo entre dos impulsos
  siluetas: 2,                 // solo una o dos siluetas tenues
  vidaSilueta: 180,            // lo que tarda cada silueta en desvanecerse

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
  cuadroImpulsoSalto: 50,      // anticipación breve antes de despegar
  cuadrosAterrizaje: [50, 70],
  cuadrosAterrizajeLigero: [50, 70],
  cuadrosAterrizajePesado: [80, 130],
  umbralCaidaAlta: 160,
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
