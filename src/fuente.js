// Texto pixel nítido para todo el juego.
//
// Fuente: Ark Pixel 12px (licencia SIL OFL 1.1, ver CREDITOS.md).
//
// El navegador suaviza los bordes de las letras al dibujarlas, y en un juego
// escalado eso se ve borroso. Por eso, al arrancar, cada letra se dibuja una vez,
// se limpia píxel a píxel (cada píxel queda lleno o vacío) y se guarda en una
// textura. TextoPixel compone los textos con esas letras ya limpias.
// La cursiva (para el narrador) se hace igual: desplazando las filas de arriba
// de cada letra un píxel a la derecha.

export const FAMILIA_FUENTE = 'ArkPixel';
const ARCHIVO_FUENTE = 'assets/fuentes/ark-pixel-12px.woff2';
const TAMANO = 12;            // tamaño para el que está diseñada la fuente
const CLAVE_TEXTURA = 'fuente_pixel';
const MARGEN = 1;             // espacio libre a la izquierda de cada letra en la textura
const EXTRA_CURSIVA = 2;      // cuánto se inclina, como máximo, la cursiva
const UMBRAL = 110;           // opacidad (0–255) a partir de la cual un píxel cuenta como lleno

// Letras que se preparan: ASCII, letras latinas con tildes y signos tipográficos
const CARACTERES = (() => {
  let texto = '';
  for (let codigo = 32; codigo <= 126; codigo++) texto += String.fromCharCode(codigo);
  for (let codigo = 0xa1; codigo <= 0xff; codigo++) texto += String.fromCharCode(codigo);
  return texto + '…—–“”‘’•';
})();

// Medidas de la fuente, calculadas en crearFuentePixel()
const metricas = {
  alto: 0,                // alto de cada letra en la textura
  altoLinea: 0,           // distancia entre líneas de texto
  glifos: new Map(),      // carácter → { avance, visible, normal, cursiva }
};
const avisados = new Set();

// Carga el archivo de la fuente. Se llama una vez, antes de crear el juego.
export async function cargarFuente() {
  try {
    const fuente = new FontFace(FAMILIA_FUENTE, `url(${ARCHIVO_FUENTE})`);
    await fuente.load();
    document.fonts.add(fuente);
  } catch (error) {
    console.error(`No se pudo cargar la fuente ${ARCHIVO_FUENTE}. El texto usará una fuente del sistema.`, error);
  }
}

export function altoLinea() {
  return metricas.altoLinea;
}

// Prepara la textura con todas las letras. Se llama una vez en la escena Arranque.
export function crearFuentePixel(escena) {
  if (escena.textures.exists(CLAVE_TEXTURA)) return;

  const lienzo = document.createElement('canvas');
  lienzo.width = 64;
  lienzo.height = 32;
  const ctx = lienzo.getContext('2d', { willReadFrequently: true });
  ctx.font = `${TAMANO}px "${FAMILIA_FUENTE}", monospace`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffffff';

  // Altura real de las letras, de la tilde más alta a la cola más baja
  let ascenso = 0;
  let descenso = 0;
  for (const caracter of CARACTERES) {
    const medida = ctx.measureText(caracter);
    ascenso = Math.max(ascenso, Math.ceil(medida.actualBoundingBoxAscent));
    descenso = Math.max(descenso, Math.ceil(medida.actualBoundingBoxDescent));
  }
  const alto = ascenso + descenso;
  metricas.alto = alto;
  metricas.altoLinea = alto + 1;

  // 1) Dibujar y limpiar cada letra
  const letras = [];
  for (const caracter of CARACTERES) {
    const avance = Math.round(ctx.measureText(caracter).width);
    const ancho = avance + MARGEN * 2;
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    ctx.fillText(caracter, MARGEN, ascenso);
    const datos = ctx.getImageData(0, 0, ancho, alto).data;

    // Mapa de píxeles llenos (true) o vacíos (false)
    const llenos = [];
    let visible = false;
    for (let y = 0; y < alto; y++) {
      llenos.push([]);
      for (let x = 0; x < ancho; x++) {
        const lleno = datos[(y * ancho + x) * 4 + 3] >= UMBRAL;
        llenos[y].push(lleno);
        visible ||= lleno;
      }
    }
    letras.push({ caracter, avance, ancho, llenos, visible });
  }

  // 2) Acomodar todas las letras (normales y cursivas) en una sola textura
  const ANCHO_TEXTURA = 512;
  const anchoCelda = (letra) => letra.ancho + EXTRA_CURSIVA;
  let x = 0;
  let y = 0;
  const posiciones = [];
  for (const variante of ['normal', 'cursiva']) {
    for (const letra of letras) {
      if (x + anchoCelda(letra) > ANCHO_TEXTURA) {
        x = 0;
        y += alto;
      }
      posiciones.push({ letra, variante, x, y });
      x += anchoCelda(letra);
    }
  }
  const textura = escena.textures.createCanvas(CLAVE_TEXTURA, ANCHO_TEXTURA, y + alto);
  const ctxTextura = textura.getContext();

  for (const { letra, variante, x: px, y: py } of posiciones) {
    const ancho = anchoCelda(letra);
    const imagen = ctxTextura.createImageData(ancho, alto);
    for (let fila = 0; fila < alto; fila++) {
      // En cursiva, las filas altas se corren a la derecha (las colas no se mueven)
      const desplazamiento = variante === 'cursiva' && fila < ascenso
        ? Math.min(EXTRA_CURSIVA, Math.floor((ascenso - 1 - fila) / 4))
        : 0;
      for (let columna = 0; columna < letra.ancho; columna++) {
        if (!letra.llenos[fila][columna]) continue;
        const i = (fila * ancho + columna + desplazamiento) * 4;
        imagen.data[i] = imagen.data[i + 1] = imagen.data[i + 2] = imagen.data[i + 3] = 255;
      }
    }
    ctxTextura.putImageData(imagen, px, py);
    const nombreCuadro = `${variante}_${letra.caracter.codePointAt(0)}`;
    textura.add(nombreCuadro, 0, px, py, ancho, alto);

    const glifo = metricas.glifos.get(letra.caracter) ?? { avance: letra.avance, visible: letra.visible };
    glifo[variante] = nombreCuadro;
    metricas.glifos.set(letra.caracter, glifo);
  }
  textura.refresh();
}

function buscarGlifo(caracter) {
  if (caracter === '\t') caracter = ' ';
  const glifo = metricas.glifos.get(caracter);
  if (glifo) return glifo;
  if (!avisados.has(caracter)) {
    avisados.add(caracter);
    console.warn(`La fuente no tiene el carácter "${caracter}"; se muestra "?" en su lugar.`);
  }
  return metricas.glifos.get('?');
}

// Ancho en píxeles de una línea de texto
export function medirTexto(texto) {
  let ancho = 0;
  for (const caracter of texto) ancho += buscarGlifo(caracter).avance;
  return ancho;
}

// Reparte un texto en líneas que no pasen de anchoMax, sin cortar palabras
export function partirEnLineas(texto, anchoMax) {
  const lineas = [];
  for (const parrafo of String(texto).split('\n')) {
    let linea = '';
    for (const palabra of parrafo.split(/ +/)) {
      const prueba = linea ? `${linea} ${palabra}` : palabra;
      if (linea && medirTexto(prueba) > anchoMax) {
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

// Un texto en pantalla hecho con la fuente pixel.
// Admite varias líneas separadas con "\n" y puede mostrarse letra por letra.
//
//   new TextoPixel(escena, x, y, 'Hola', { color: 0xffffff, cursiva: false, origenX: 0, origenY: 0 })
//
// origenX / origenY: 0 = el punto (x, y) es la esquina superior izquierda,
// 0.5 = el centro, 1 = el borde derecho / inferior.
export class TextoPixel extends Phaser.GameObjects.Container {
  constructor(escena, x, y, texto = '', opciones = {}) {
    super(escena, x, y);
    this.color = opciones.color ?? 0xffffff;
    this.cursiva = opciones.cursiva ?? false;
    this.origenX = opciones.origenX ?? 0;
    this.origenY = opciones.origenY ?? 0;
    this.letras = [];
    this.largo = 0;          // cantidad de caracteres (cuenta también espacios y saltos de línea)
    this.anchoTexto = 0;
    this.altoTexto = 0;
    escena.add.existing(this);
    this.setTexto(texto);
  }

  setTexto(texto) {
    this.removeAll(true);
    this.letras = [];
    this.contenido = String(texto);
    const lineas = String(texto).split('\n');
    const alto = metricas.altoLinea;
    this.anchoTexto = Math.max(0, ...lineas.map(medirTexto));
    this.altoTexto = lineas.length * alto;
    const dx = -Math.round(this.anchoTexto * this.origenX);
    const dy = -Math.round(this.altoTexto * this.origenY);
    const variante = this.cursiva ? 'cursiva' : 'normal';

    let indice = 0;
    lineas.forEach((linea, numeroLinea) => {
      let cursor = 0;
      for (const caracter of linea) {
        const glifo = buscarGlifo(caracter);
        if (glifo.visible) {
          const letra = new Phaser.GameObjects.Image(
            this.scene, dx + cursor - MARGEN, dy + numeroLinea * alto, CLAVE_TEXTURA, glifo[variante],
          );
          letra.setOrigin(0, 0).setTint(this.color);
          letra.indice = indice;
          this.add(letra);
          this.letras.push(letra);
        }
        cursor += glifo.avance;
        indice++;
      }
      indice++; // el salto de línea también cuenta, para que el ritmo sea parejo
    });
    this.largo = indice;
    return this;
  }

  // Muestra solo los primeros n caracteres (para escribir letra por letra)
  mostrarHasta(n) {
    for (const letra of this.letras) letra.setVisible(letra.indice < n);
    return this;
  }

  setColor(color) {
    this.color = color;
    for (const letra of this.letras) letra.setTint(color);
    return this;
  }
}
