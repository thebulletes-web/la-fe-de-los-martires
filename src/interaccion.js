// Zona reutilizable para acercarse y activar personajes u objetos.
// El escenario decide qué hace al llegar a la posición cómoda.

export class ZonaInteraccion {
  constructor(configuracion) {
    this.activacion = configuracion.radioActivacion;
    this.aviso = configuracion.radioAviso ?? this.activacion;
    this.distanciaComoda = configuracion.distanciaComoda;
  }

  dentro(punto, objetivo) {
    return Math.abs(punto.x - objetivo.x) <= this.activacion
      && Math.abs(punto.y - objetivo.y) <= this.activacion;
  }

  avisar(punto, objetivo) {
    return Math.abs(punto.x - objetivo.x) <= this.aviso
      && Math.abs(punto.y - objetivo.y) <= this.aviso;
  }

  posicionComoda(personaje, objetivo) {
    const lado = personaje.x < objetivo.x ? -1 : 1;
    return Math.round(objetivo.x + lado * this.distanciaComoda);
  }
}
