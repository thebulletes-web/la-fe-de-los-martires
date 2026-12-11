// Música del juego.
//
// Cada pieza se carga por su nombre de archivo fijo. Para poner otra música basta
// con reemplazar el archivo (mismo nombre); ver "Cambiar la música" en el README.
// Se prueba el primer formato que el navegador sepa reproducir (OGG y, si no, MP3).

export const MUSICA = {
  bosque: {
    archivos: ['assets/musica/bosque.ogg', 'assets/musica/bosque.mp3'],
    // Volumen: 0 = silencio, 1 = máximo
    volumen: 0.45,
    // Vuelve a empezar al terminar
    bucle: true,
  },
};
