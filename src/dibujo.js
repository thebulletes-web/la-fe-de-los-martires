// Ayudas para dibujar con código las texturas que no son matrices de letras
// (retratos, caja de diálogo, sombra, polvo…). Las matrices están en src/matrices.js.
//
// Todas las texturas se crean con crearTextura(): si ya existe una textura con
// esa clave (por ejemplo, una imagen real cargada en Arranque), no se dibuja.

// Crea una textura de lienzo, salvo que ya exista
export function crearTextura(escena, clave, ancho, alto, dibujar) {
  if (escena.textures.exists(clave)) return;
  const textura = escena.textures.createCanvas(clave, ancho, alto);
  dibujar(textura.getContext());
  textura.refresh();
}

export function rect(ctx, color, x, y, ancho, alto) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, ancho, alto);
}

export function pixel(ctx, color, x, y) {
  rect(ctx, color, x, y, 1, 1);
}

// Círculo relleno, píxel a píxel (sin suavizado)
export function circulo(ctx, color, cx, cy, radio) {
  ctx.fillStyle = color;
  for (let y = -radio; y <= radio; y++) {
    for (let x = -radio; x <= radio; x++) {
      if (x * x + y * y <= radio * radio + radio * 0.5) ctx.fillRect(cx + x, cy + y, 1, 1);
    }
  }
}

// Elipse rellena, píxel a píxel
export function elipse(ctx, color, cx, cy, radioX, radioY) {
  ctx.fillStyle = color;
  for (let y = -radioY; y <= radioY; y++) {
    for (let x = -radioX; x <= radioX; x++) {
      if ((x * x) / (radioX * radioX) + (y * y) / (radioY * radioY) <= 1.05) ctx.fillRect(cx + x, cy + y, 1, 1);
    }
  }
}

// Llamas alrededor de un centro (la melena del Tigre).
// cuadro cambia la forma de las lenguas de fuego, para animarlas.
// colores: [borde, medio, interior]
export function dibujarLlamas(ctx, cx, cy, radio, cuadro, colores) {
  const fase = cuadro * 2.1;
  const limite = Math.ceil(radio * 2);
  for (let dy = -limite; dy <= limite; dy++) {
    for (let dx = -limite; dx <= limite; dx++) {
      if (dy > radio * 0.6) continue;                  // sin llamas bajo el mentón
      const distancia = Math.hypot(dx, dy) / radio;
      const angulo = Math.atan2(dy, dx);
      // Las lenguas son más largas hacia arriba y ondulan según el cuadro
      const alcance = 1.15
        + 0.16 * Math.sin(angulo * 6 + fase)
        + 0.1 * Math.sin(angulo * 11 - fase * 1.6)
        + 0.45 * Math.max(0, -Math.sin(angulo));
      if (distancia > alcance) continue;
      const t = distancia / alcance;
      const color = t > 0.84 ? colores[0] : t > 0.62 ? colores[1] : colores[2];
      pixel(ctx, color, cx + dx, cy + dy);
    }
  }
}
