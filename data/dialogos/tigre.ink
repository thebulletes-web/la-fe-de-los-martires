// ==========================================================================
// Encuentro con el Tigre (prólogo)
//
// CÓMO ESCRIBIR LOS DIÁLOGOS (vale para todos los archivos .ink del juego)
//
// - Una línea que empieza con un nombre y dos puntos la dice ese personaje,
//   y aparece con su retrato:
//       El Tigre: Acabo de regresar de un largo viaje.
// - Una línea sin nombre es del narrador: sin retrato ni nombre, en cursiva.
// - Las opciones (* [texto]) son las respuestas que elige el jugador.
// - Las líneas largas se reparten solas en varias cajas: no hace falta
//   cortarlas a mano.
// - Las líneas que empiezan con // son comentarios: el juego no las muestra.
// - esperanza y silencio son el balance oculto de la partida: se comparten
//   entre todos los diálogos y no se ven en pantalla.
//
// Para probar los cambios, guarda el archivo en Inky y recarga el juego.
// No hace falta exportar nada: el juego lee este archivo directamente.
// ==========================================================================

VAR esperanza = 0
VAR silencio = 0

En la frontera Este, un gran Tigre rojo de ojos centelleantes aparece de repente.
Su melena no ondea como el fuego. Es fuego.
* [Mantener la distancia]
    ~ silencio = silencio + 1
    El Pacbel actúa con prudencia y mantiene su distancia.
    El Tigre se muestra amigable. Tras un largo bostezo, se sienta, mostrando toda su magnificencia.
    Enternecido, el Pacbel lo imita y se sienta frente a él.
* [Sentarse frente a él y mirarlo a los ojos]
    ~ esperanza = esperanza + 1
    El Pacbel se sienta sobre la hierba y lo mira directamente a los ojos.
    El Tigre apenas se inmuta, pero descubre la nobleza de aquel que lo mira.
- El Pacbel: ¿De dónde provienes, eminente amigo? ¿Perteneces a estas tierras maravillosas o sólo estás de paso?
El Tigre: Acabo de regresar de un largo viaje, atraído por un bello resplandor que hace tiempo vagó por el cielo.
El Tigre: Y avisado por una voz lejana que estremeció mi corazón. Ahora, frente a mis ojos, veo la causa de aquello que fue.
El Pacbel: ¡Es obvio que perteneces a esta tierra, tanto como yo! Por tu presencia el bosque se siente acogido.
El Pacbel: No obstante, nunca he visto un bello resplandor como el que tú viste…
El Tigre: Ya veo, joven viajero. Pero tendrías que creerme cuando digo que he llegado a tiempo.
El Tigre: Quizá algún día nuestros caminos puedan cruzarse.
Con una leve reverencia, el Pacbel le abre paso al magnífico Tigre.
-> END
