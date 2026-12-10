// Personajes que hablan en los diálogos.
//
// La clave es el nombre EXACTO que se escribe en los archivos .ink antes de los
// dos puntos ("El Tigre: …").
//
//   id           nombre del archivo del retrato, sin tildes ni espacios
//   colorFondo   fondo del retrato provisional
//   colorNombre  color del nombre sobre la caja de diálogo
//   imagen       false = retrato provisional dibujado por el juego
//                true  = usar assets/retratos/<id>.png (64 × 64 píxeles)
//
// Para usar un retrato real: guarda la imagen como assets/retratos/<id>.png
// (por ejemplo assets/retratos/el-tigre.png) y cambia imagen a true.
// El juego no busca la imagen mientras diga false, para no llenar la consola
// del navegador de avisos de "archivo no encontrado".
//
// Un personaje que no esté en esta lista también puede hablar: usa un retrato
// provisional gris y su nombre en blanco.

export const PERSONAJES = {
  'El Tigre': {
    id: 'el-tigre',
    colorFondo: '#4a1410',
    colorNombre: '#ff9d5c',
    imagen: false,
  },
  'El Pacbel': {
    id: 'el-pacbel',
    colorFondo: '#2b3142',
    colorNombre: '#c9d4e6',
    imagen: false,
  },
};

// Devuelve los datos de un personaje por su nombre (o unos datos genéricos)
export function buscarPersonaje(nombre) {
  return PERSONAJES[nombre] ?? {
    id: crearId(nombre),
    colorFondo: '#34343c',
    colorNombre: '#ece6d8',
    imagen: false,
  };
}

// "El Viejo Ermitaño" → "el-viejo-ermitano"
export function crearId(nombre) {
  return nombre
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
