// Controles táctiles: palanca a la izquierda y botones a la derecha.
//
// - Solo aparecen si el aparato tiene pantalla táctil (o con ?tactil en la dirección,
//   para probarlos en el computador con el ratón).
// - Se dibujan en un lienzo propio encima del juego, a la resolución real de la
//   pantalla, con el aspecto de la caja de diálogo: fondo oscuro semitransparente y
//   borde dorado fino. Tamaños y posiciones en data/tactil.js.
// - Mantener la palanca hacia un lado un buen rato hace correr.
// - El botón de sentarse solo aparece cerca del Tigre.
// - Durante un diálogo se ocultan: tocar la caja avanza el texto y las opciones se
//   eligen tocándolas (eso lo hace la escena del diálogo).
// - En el celular: al primer toque pide pantalla completa y horizontal, y si el
//   aparato está en vertical muestra un aviso para girarlo.
//
// Los controles (src/controles.js) leen el estado con leer().

import { ANCHO, ALTO } from '../data/pantalla.js';
import { TACTIL as D } from '../data/tactil.js';

export function hayPantallaTactil() {
  const forzar = new URLSearchParams(location.search).has('tactil');
  return forzar || navigator.maxTouchPoints > 0 || window.matchMedia?.('(pointer: coarse)').matches;
}

let unico = null;

export function controlesTactiles(juego) {
  if (!hayPantallaTactil()) return null;
  unico ??= new ControlesTactiles(juego);
  return unico;
}

class ControlesTactiles {
  constructor(juego) {
    this.juego = juego;
    this.visible = true;
    this.mostrarSentarse = false;
    // Estado de cada control
    this.palanca = { id: null, dx: 0, dy: 0, haciaUnLado: 0 };
    this.pulsados = {};          // nombre del botón → id del toque que lo pulsa
    this.correr = false;

    this.lienzo = document.createElement('canvas');
    Object.assign(this.lienzo.style, { position: 'fixed', left: '0px', top: '0px', pointerEvents: 'none', zIndex: '2' });
    document.body.appendChild(this.lienzo);
    this.ctx = this.lienzo.getContext('2d');
    // El navegador no debe desplazar ni ampliar la página con los dedos
    document.body.style.touchAction = 'none';
    document.documentElement.style.touchAction = 'none';

    window.addEventListener('pointerdown', (e) => this.alTocar(e), { passive: false });
    window.addEventListener('pointermove', (e) => this.alMover(e), { passive: false });
    window.addEventListener('pointerup', (e) => this.alSoltar(e));
    // La pantalla completa solo se concede al levantar el dedo (cuenta como gesto del jugador)
    window.addEventListener('touchend', () => {
      if (!this.primerToque) return;
      this.primerToque = false;
      this.pantallaCompleta();
    });
    window.addEventListener('pointercancel', (e) => this.alSoltar(e));
    this.crearAvisoGirar();
    this.primerToque = true;
  }

  // ---------- Geometría: de la pantalla del juego a la ventana ----------

  get caja() {
    return this.juego.canvas.getBoundingClientRect();
  }

  // Punto de la ventana (clientX, clientY) en píxeles del juego
  aJuego(e) {
    const c = this.caja;
    return { x: ((e.clientX - c.left) / c.width) * ANCHO, y: ((e.clientY - c.top) / c.height) * ALTO };
  }

  botonesVisibles() {
    return Object.entries(D.botones).filter(([nombre]) => nombre !== 'sentarse' || this.mostrarSentarse);
  }

  // ---------- Toques ----------

  alTocar(e) {
    if (!this.visible) return;
    const p = this.aJuego(e);
    for (const [nombre, b] of this.botonesVisibles()) {
      if (Math.hypot(p.x - b.x, p.y - b.y) <= b.radio * D.margenToque) {
        this.pulsados[nombre] = e.pointerId;
        e.preventDefault();
        return;
      }
    }
    // La mitad izquierda de la pantalla es de la palanca
    if (p.x < ANCHO / 2 && this.palanca.id === null) {
      this.palanca.id = e.pointerId;
      this.moverPalanca(p);
      e.preventDefault();
    }
  }

  alMover(e) {
    if (e.pointerId === this.palanca.id) {
      this.moverPalanca(this.aJuego(e));
      e.preventDefault();
    }
  }

  alSoltar(e) {
    if (e.pointerId === this.palanca.id) {
      this.palanca = { id: null, dx: 0, dy: 0, haciaUnLado: 0 };
      this.correr = false;
    }
    for (const [nombre, id] of Object.entries(this.pulsados)) if (id === e.pointerId) delete this.pulsados[nombre];
  }

  moverPalanca(p) {
    const P = D.palanca;
    let dx = (p.x - P.x) / P.radio, dy = (p.y - P.y) / P.radio;
    const largo = Math.hypot(dx, dy);
    if (largo > 1) { dx /= largo; dy /= largo; }
    this.palanca.dx = dx;
    this.palanca.dy = dy;
  }

  // ---------- Lo que leen los controles ----------

  // dt en ms. Devuelve { eje, correr, saltar, impulso, hablar, abajo }
  leer(dt) {
    const P = D.palanca;
    const vacio = { eje: 0, correr: false, saltar: false, impulso: false, hablar: false, abajo: false };
    if (!this.visible) return vacio;
    const dx = this.palanca.dx;
    const eje = Math.abs(dx) > P.zonaMuerta ? Math.sign(dx) : 0;
    // Mantenerla hacia un lado un buen rato hace correr
    if (eje !== 0 && eje === this.palanca.ultimoEje) this.palanca.haciaUnLado += dt;
    else this.palanca.haciaUnLado = 0;
    this.palanca.ultimoEje = eje;
    const correr = eje !== 0 && this.palanca.haciaUnLado >= P.tiempoParaCorrer;
    return {
      eje,
      correr,
      saltar: 'saltar' in this.pulsados,
      impulso: 'impulso' in this.pulsados,
      hablar: 'hablar' in this.pulsados,
      abajo: 'sentarse' in this.pulsados || (this.palanca.dy > 0.75 && Math.abs(dx) < 0.4),
    };
  }

  // Durante un diálogo se ocultan (los toques van a la caja)
  mostrar(visible) {
    if (this.visible === visible) return;
    this.visible = visible;
    if (!visible) {
      this.palanca = { id: null, dx: 0, dy: 0, haciaUnLado: 0 };
      this.pulsados = {};
    }
  }

  // ---------- Dibujo (cada fotograma) ----------

  dibujar() {
    const c = this.caja;
    const ppp = window.devicePixelRatio || 1;
    const ancho = Math.round(window.innerWidth * ppp), alto = Math.round(window.innerHeight * ppp);
    if (this.lienzo.width !== ancho || this.lienzo.height !== alto) {
      this.lienzo.width = ancho;
      this.lienzo.height = alto;
      this.lienzo.style.width = `${window.innerWidth}px`;
      this.lienzo.style.height = `${window.innerHeight}px`;
    }
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ancho, alto);
    if (!this.visible) return;
    // Del juego a píxeles reales
    const escala = (c.width / ANCHO) * ppp;
    ctx.setTransform(escala, 0, 0, escala, c.left * ppp, c.top * ppp);
    ctx.globalAlpha = D.opacidad;
    ctx.lineWidth = D.grosorBorde;

    // Palanca: aro fijo y botón que sigue al dedo
    const P = D.palanca;
    this.circulo(P.x, P.y, P.radio, false);
    this.circulo(P.x + this.palanca.dx * (P.radio - P.radioMando), P.y + this.palanca.dy * (P.radio - P.radioMando), P.radioMando, this.palanca.id !== null);

    for (const [nombre, b] of this.botonesVisibles()) {
      this.circulo(b.x, b.y, b.radio, nombre in this.pulsados);
      this.icono(b.icono, b.x, b.y, b.radio);
    }
    ctx.globalAlpha = 1;
  }

  circulo(x, y, radio, pulsado) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.arc(x, y, radio, 0, Math.PI * 2);
    ctx.fillStyle = pulsado ? D.colorFondoPulsado : D.colorFondo;
    ctx.fill();
    ctx.strokeStyle = D.colorBorde;
    ctx.stroke();
  }

  icono(tipo, x, y, radio) {
    const ctx = this.ctx;
    const r = radio * 0.42;
    ctx.strokeStyle = D.colorIcono;
    ctx.fillStyle = D.colorIcono;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const chevron = (cx, cy, dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(cx - dy * r - dx * r * 0.5, cy + dx * r - dy * r * 0.5);
      ctx.lineTo(cx + dx * r * 0.5, cy + dy * r * 0.5);
      ctx.lineTo(cx + dy * r - dx * r * 0.5, cy - dx * r - dy * r * 0.5);
      ctx.stroke();
    };
    if (tipo === 'salto') chevron(x, y + r * 0.2, 0, -1);
    else if (tipo === 'sentarse') chevron(x, y - r * 0.2, 0, 1);
    else if (tipo === 'impulso') { chevron(x - r * 0.35, y, 1, 0); chevron(x + r * 0.45, y, 1, 0); }
    else if (tipo === 'hablar') for (const dx of [-1, 0, 1]) { ctx.beginPath(); ctx.arc(x + dx * r * 0.75, y, 1.1, 0, Math.PI * 2); ctx.fill(); }
    ctx.lineWidth = D.grosorBorde;
  }

  // ---------- Celular: pantalla completa y horizontal ----------

  pantallaCompleta() {
    const raiz = document.documentElement;
    const pedir = raiz.requestFullscreen ?? raiz.webkitRequestFullscreen;
    if (!pedir || document.fullscreenElement) return;
    Promise.resolve(pedir.call(raiz))
      .then(() => screen.orientation?.lock?.('landscape'))
      .catch(() => {});   // Algunos aparatos (iPhone) no lo permiten: se juega igual
  }

  crearAvisoGirar() {
    const aviso = document.createElement('div');
    aviso.id = 'aviso-girar';
    aviso.textContent = 'Gira el aparato para jugar en horizontal';
    document.body.appendChild(aviso);
    const estilo = document.createElement('style');
    estilo.textContent = `
      #aviso-girar { display: none; }
      @media (orientation: portrait) {
        #aviso-girar {
          display: flex; position: fixed; inset: 0; z-index: 3;
          align-items: center; justify-content: center; text-align: center; padding: 2em;
          background: #0b0a0f; color: #e8dcc0; font: 20px "Pixelify Sans", sans-serif;
        }
      }`;
    document.head.appendChild(estilo);
  }
}
