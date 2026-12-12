// El tono de la noche: un filtro de color sobre la cámara del mundo.
//
// Oscurece, enfría y apaga los colores de todo lo que ve esa cámara. Los textos
// y la caja de diálogo se dibujan con otras cámaras y no les afecta.
// Los valores de partida están en data/ambiente.js (noche).

// Matriz de color (4 filas de 5 números) a partir de brillo, saturación y tinte
export function matrizNoche({ brillo, saturacion, tinte }) {
  // Saturación como la calcula Phaser: cada canal se mezcla con los otros dos
  const propio = (2 * saturacion) / 3 + 1;
  const ajeno = -0.5 * (propio - 1);
  const fila = (factor, canal) => {
    const f = [ajeno, ajeno, ajeno].map((v, i) => (i === canal ? propio : v) * factor);
    return [...f, 0, 0];
  };
  return [
    ...fila(brillo * tinte.rojo, 0),
    ...fila(brillo * tinte.verde, 1),
    ...fila(brillo * tinte.azul, 2),
    0, 0, 0, 1, 0,
  ];
}

export class Ambiente {
  constructor(escena, camara, valores) {
    this.escena = escena;
    this.filtro = camara.filters.internal.addColorMatrix();
    this.valores = copiar(valores);
    this.transicion = null;
    this.aplicar();
  }

  aplicar() {
    this.filtro.colorMatrix.set(matrizNoche(this.valores));
  }

  // Cambia poco a poco a otros valores (brillo, saturación, tinte) en "duracion"
  // milisegundos. Se pueden dar solo algunos: los demás se quedan como están.
  // El Silencio de la colina también modifica estos valores poco a poco.
  cambiar(nuevos, duracion = 4000) {
    this.transicion?.remove();
    const desde = copiar(this.valores);
    const hasta = copiar({ ...this.valores, ...nuevos, tinte: { ...this.valores.tinte, ...(nuevos.tinte ?? {}) } });
    const mezclar = (a, b, k) => a + (b - a) * k;
    this.transicion = this.escena.tweens.addCounter({
      from: 0,
      to: 1,
      duration: duracion,
      ease: 'Sine.easeInOut',
      onUpdate: (tween) => {
        const k = tween.getValue();
        this.valores.brillo = mezclar(desde.brillo, hasta.brillo, k);
        this.valores.saturacion = mezclar(desde.saturacion, hasta.saturacion, k);
        for (const canal of ['rojo', 'verde', 'azul']) this.valores.tinte[canal] = mezclar(desde.tinte[canal], hasta.tinte[canal], k);
        this.aplicar();
      },
      onComplete: () => { this.transicion = null; },
    });
  }
}

function copiar(v) {
  return { brillo: v.brillo, saturacion: v.saturacion, tinte: { ...v.tinte } };
}
