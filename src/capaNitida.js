// Capa nítida: un lienzo HTML encima del juego, a la resolución real de la pantalla.
//
// El juego se dibuja a 384×216 y se amplía; las letras finas, ampliadas así, cuestan
// de leer. Lo que se dibuja en esta capa (textos y retratos pintados) se
// pinta directamente con los píxeles de la pantalla, alineado con el juego: se ve
// nítido con cualquier tamaño de ventana y en pantalla completa (F11).
//
// Las posiciones y tamaños se dan en píxeles del juego, como en el resto del
// código; la capa los amplía al dibujar. No recibe el ratón: los clics llegan al
// juego como siempre.
//
//   const capa = capaNitida(juego);
//   const t = capa.texto({ x, y, lineas: ['Hola'], color: '#fff', tamano: 13, interlineado: 17 });
//   t.visibles = 3;                 // letra por letra (Infinity = todo)
//   capa.imagen({ fuente: imagenHTML, x, y, ancho: 64, alto: 64 });   // para los retratos
//     opcionales: alfa (0 a 1), zoom (1 = llena el recuadro; más = se acerca, recortado
//     dentro del recuadro), vineta (0 a 1: oscurece los bordes), marco: { color, grosor }
//   capa.alfa = 0.5;                // transparencia de toda la capa
//   capa.dibujar();                 // en cada fotograma
//   capa.limpiar();                 // quita todo
//
// Los elementos devueltos son objetos simples: cambiar sus campos (color, visibles,
// oculto…) se nota en el siguiente dibujar().

import { ANCHO, ALTO } from '../data/pantalla.js';
import { CAJA_DIALOGO } from '../data/cajaDialogo.js';

// Carga la fuente de la caja de diálogo. Se llama una vez, antes de crear el juego.
export async function cargarFuenteNitida() {
  const { familia, archivo, grosores } = CAJA_DIALOGO.fuente;
  try {
    const fuente = new FontFace(familia, `url(${archivo})`, { weight: grosores });
    await fuente.load();
    document.fonts.add(fuente);
  } catch (error) {
    console.error(`No se pudo cargar la fuente ${archivo}. La caja de diálogo usará una fuente del sistema.`, error);
  }
}

let unica = null;

// La capa es una sola para todo el juego
export function capaNitida(juego) {
  unica ??= new CapaNitida(juego);
  return unica;
}

// Texto de la propiedad "font" del lienzo para un estilo y un tamaño en píxeles reales
function fuenteCss({ estilo = 'normal', grosor = 400, familia = CAJA_DIALOGO.fuente.familia }, tamanoReal) {
  return `${estilo} ${grosor} ${tamanoReal}px "${familia}", sans-serif`;
}

class CapaNitida {
  constructor(juego) {
    this.juego = juego;
    this.elementos = [];
    this.alfa = 1;
    this.lienzo = document.createElement('canvas');
    Object.assign(this.lienzo.style, {
      position: 'fixed',
      left: '0px',
      top: '0px',
      pointerEvents: 'none',
      zIndex: '1',
    });
    document.body.appendChild(this.lienzo);
    this.ctx = this.lienzo.getContext('2d');
    // Lienzo aparte para medir textos (en píxeles del juego)
    this.ctxMedida = document.createElement('canvas').getContext('2d');
    this.vacia = true;
  }

  // ---------- Medir y partir textos (en píxeles del juego) ----------

  medir(texto, estilo) {
    // Se mide a 10× y se divide: más preciso que medir a 13 px
    this.ctxMedida.font = fuenteCss(estilo, estilo.tamano * 10);
    return this.ctxMedida.measureText(texto).width / 10;
  }

  // Reparte un texto en líneas que no pasen de anchoMax, sin cortar palabras
  partirEnLineas(texto, anchoMax, estilo) {
    const lineas = [];
    for (const parrafo of String(texto).split('\n')) {
      let linea = '';
      for (const palabra of parrafo.split(/ +/)) {
        const prueba = linea ? `${linea} ${palabra}` : palabra;
        if (linea && this.medir(prueba, estilo) > anchoMax) {
          lineas.push(linea);
          linea = palabra;
        } else {
          linea = prueba;
        }
      }
      lineas.push(linea);
    }
    return lineas;
  }

  // ---------- Elementos ----------

  // Texto de una o varias líneas. "visibles" cuenta caracteres, y cada salto de
  // línea cuenta como uno (así el ritmo de letra por letra es parejo).
  texto(opciones) {
    const elemento = {
      tipo: 'texto',
      x: 0, y: 0, lineas: [], color: '#ffffff',
      tamano: 13, interlineado: 17, grosor: 400, estilo: 'normal',
      sombra: null, visibles: Infinity, oculto: false,
      ...opciones,
    };
    elemento.largo = elemento.lineas.reduce((suma, linea) => suma + [...linea].length + 1, 0);
    this.elementos.push(elemento);
    return elemento;
  }

  // Imagen (un retrato, por ejemplo): fuente es una imagen o lienzo HTML.
  // suavizado: false conserva los píxeles duros al ampliar (pixel art); true, para
  // imágenes pintadas. La imagen se escala igual a lo ancho y a lo alto (nunca se
  // deforma) hasta cubrir el recuadro; lo que sobre se recorta.
  imagen(opciones) {
    const elemento = {
      tipo: 'imagen', x: 0, y: 0, ancho: 0, alto: 0, suavizado: true, oculto: false,
      alfa: 1, zoom: 1, vineta: 0, marco: null, colorVineta: '6, 6, 8',
      ...opciones,
    };
    this.elementos.push(elemento);
    return elemento;
  }

  quitar(elemento) {
    this.elementos = this.elementos.filter((e) => e !== elemento);
  }

  limpiar() {
    this.elementos = [];
    this.dibujar();
  }

  // ---------- Dibujo ----------

  // Pone el lienzo justo encima del juego, al tamaño real en píxeles de la pantalla
  ajustar() {
    const caja = this.juego.canvas.getBoundingClientRect();
    const ppp = window.devicePixelRatio || 1;
    const ancho = Math.round(caja.width * ppp);
    const alto = Math.round(caja.height * ppp);
    if (this.lienzo.width !== ancho || this.lienzo.height !== alto) {
      this.lienzo.width = ancho;
      this.lienzo.height = alto;
      this.vacia = true;
    }
    const estilo = this.lienzo.style;
    const izquierda = `${caja.left}px`;
    const arriba = `${caja.top}px`;
    if (estilo.left !== izquierda) estilo.left = izquierda;
    if (estilo.top !== arriba) estilo.top = arriba;
    estilo.width = `${caja.width}px`;
    estilo.height = `${caja.height}px`;
    // Píxeles reales por cada píxel del juego
    this.escala = ancho / ANCHO;
    this.escalaY = alto / ALTO;
  }

  dibujar() {
    if (!this.elementos.length && this.vacia) return;
    this.ajustar();
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.lienzo.width, this.lienzo.height);
    this.vacia = !this.elementos.length || this.alfa <= 0;
    if (this.vacia) return;
    ctx.globalAlpha = Math.min(1, this.alfa);
    for (const elemento of this.elementos) {
      if (elemento.oculto) continue;
      if (elemento.tipo === 'texto') this.dibujarTexto(elemento);
      else if (elemento.tipo === 'imagen') this.dibujarImagen(elemento);
    }
  }

  dibujarTexto(t) {
    const ctx = this.ctx;
    const e = this.escala;
    ctx.font = fuenteCss(t, t.tamano * e);
    ctx.textBaseline = 'middle';
    const desplazamiento = t.sombra ? Math.max(1, Math.round(t.sombra.desplazamiento * e)) : 0;
    let restantes = t.visibles;
    t.lineas.forEach((linea, numero) => {
      if (restantes <= 0) return;
      const letras = [...linea];
      const parte = restantes >= letras.length ? linea : letras.slice(0, restantes).join('');
      restantes -= letras.length + 1;
      const x = Math.round(t.x * e);
      const y = Math.round((t.y + numero * t.interlineado + t.interlineado / 2) * this.escalaY);
      if (t.sombra) {
        ctx.fillStyle = t.sombra.color;
        ctx.fillText(parte, x + desplazamiento, y + desplazamiento);
      }
      ctx.fillStyle = t.color;
      ctx.fillText(parte, x, y);
    });
  }

  dibujarImagen(i) {
    if (!i.fuente || i.alfa <= 0) return;
    const ctx = this.ctx;
    const x = Math.round(i.x * this.escala);
    const y = Math.round(i.y * this.escalaY);
    const w = Math.round((i.x + i.ancho) * this.escala) - x;
    const h = Math.round((i.y + i.alto) * this.escalaY) - y;
    const anchoFuente = i.fuente.naturalWidth || i.fuente.width;
    const altoFuente = i.fuente.naturalHeight || i.fuente.height;
    if (!anchoFuente || !altoFuente) return;

    ctx.save();
    ctx.globalAlpha = Math.min(1, this.alfa) * i.alfa;
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    // La misma escala a lo ancho y a lo alto: cubre el recuadro, centrada
    const escala = Math.max(w / anchoFuente, h / altoFuente) * i.zoom;
    const wi = anchoFuente * escala, hi = altoFuente * escala;
    ctx.imageSmoothingEnabled = i.suavizado;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(i.fuente, x + (w - wi) / 2, y + (h - hi) / 2, wi, hi);
    // Oscurecido suave en los bordes, para fundirse con el fondo casi negro
    if (i.vineta > 0) {
      const cx = x + w / 2, cy = y + h / 2;
      const degradado = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.3, cx, cy, Math.hypot(w, h) / 2);
      degradado.addColorStop(0, `rgba(${i.colorVineta}, 0)`);
      degradado.addColorStop(0.55, `rgba(${i.colorVineta}, ${0.25 * i.vineta})`);
      degradado.addColorStop(1, `rgba(${i.colorVineta}, ${i.vineta})`);
      ctx.fillStyle = degradado;
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();

    // Marco fino alrededor, por fuera de la imagen
    if (i.marco) {
      const g = Math.max(1, Math.round(i.marco.grosor * this.escala));
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.alfa) * i.alfa;
      ctx.fillStyle = i.marco.color;
      ctx.fillRect(x - g, y - g, w + 2 * g, g);
      ctx.fillRect(x - g, y + h, w + 2 * g, g);
      ctx.fillRect(x - g, y, g, h);
      ctx.fillRect(x + w, y, g, h);
      ctx.restore();
    }
  }
}
