// Que una tecla equivocada no saque del juego, y una pausa suave si aun así se pierde el foco.
//
// - Teclas bloqueadas mientras se juega (el navegador no hace lo suyo con ellas): Tab,
//   Alt solo, F1, F3, F5 a F10, Espacio, flechas, Retroceso, Re Pág, Av Pág, Inicio, Fin
//   y los atajos de Ctrl que abren barras o ventanas (Ctrl+S, P, F, G, H, J, D, O, U, R, E,
//   K, L). Quedan libres F11 (pantalla completa) y F12 (herramientas del navegador).
// - Lo que una página no puede bloquear (tecla de Windows, Alt+Tab, Ctrl+W, Ctrl+T,
//   Ctrl+N, Esc al salir de pantalla completa) hace que la ventana pierda el foco: el
//   juego entra en una pausa suave con el aviso "Pulsa una tecla o toca para continuar"
//   y sigue exactamente donde estaba al volver (también la conversación).
// - El lienzo del juego recupera el foco solo, y al hacer clic o tocar en él.
//
// La pausa se puede usar desde cualquier escena (por ejemplo, en combate):
//   import { pausa } from '../foco.js';
//   pausa.pausar('combate');   pausa.reanudar('combate');
// Mientras haya algún motivo de pausa, las escenas del juego quedan detenidas.

const TECLAS_BLOQUEADAS = new Set([
  'Tab', 'Alt', 'AltLeft', 'AltRight', 'ContextMenu',
  'F1', 'F3', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10',
  'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'Backspace', 'PageUp', 'PageDown', 'Home', 'End',
]);
// Con Ctrl (o Cmd en Mac): guardar, imprimir, buscar, historial, descargas, favoritos,
// abrir, código fuente, recargar, barra de direcciones…
const CTRL_BLOQUEADAS = new Set(['KeyS', 'KeyP', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyD', 'KeyO', 'KeyU', 'KeyR', 'KeyE', 'KeyK', 'KeyL']);
// Nunca se bloquean: pantalla completa y herramientas del navegador
const TECLAS_LIBRES = new Set(['F11', 'F12']);

// Escenas que se detienen en la pausa (las demás, como Arranque, siguen)
const ESCENAS_DEL_JUEGO = ['Bosque', 'Dialogo'];

class Pausa {
  constructor() {
    this.motivos = new Set();
    this.detenidas = [];
    this.juego = null;
  }

  get activa() {
    return this.motivos.size > 0;
  }

  // Detiene el juego por un motivo ('foco', 'combate'…); se puede pausar por varios a la vez
  pausar(motivo = 'juego') {
    const antes = this.activa;
    this.motivos.add(motivo);
    if (antes || !this.juego) return;
    this.detenidas = ESCENAS_DEL_JUEGO
      .map((clave) => this.juego.scene.getScene(clave))
      .filter((escena) => escena && escena.sys.isActive());
    for (const escena of this.detenidas) escena.scene.pause();
    this.juego.events.emit('pausa', true);
  }

  reanudar(motivo = 'juego') {
    if (!this.motivos.delete(motivo) || this.activa) return;
    for (const escena of this.detenidas) if (escena.sys.isPaused()) escena.scene.resume();
    this.detenidas = [];
    this.juego?.events.emit('pausa', false);
  }
}

export const pausa = new Pausa();

// Se llama una vez, cuando el juego está listo
export function cuidarElFoco(juego) {
  pausa.juego = juego;
  const lienzo = juego.canvas;
  lienzo.tabIndex = 0;
  lienzo.style.outline = 'none';
  const enfocar = () => { if (document.activeElement !== lienzo) lienzo.focus({ preventScroll: true }); };
  enfocar();

  // ---------- Teclas que el navegador no debe usar ----------
  const bloquear = (e) => {
    if (TECLAS_LIBRES.has(e.code)) return;
    const conCtrl = e.ctrlKey || e.metaKey;
    if (TECLAS_BLOQUEADAS.has(e.code) || e.key === 'Alt' || (conCtrl && CTRL_BLOQUEADAS.has(e.code))) e.preventDefault();
  };
  // Se bloquea después de que Phaser lea la tecla (Phaser ignora las teclas ya bloqueadas)
  window.addEventListener('keydown', bloquear);
  // Alt y F10 abren el menú del navegador al soltarlos: también se bloquea al soltar
  window.addEventListener('keyup', (e) => { if (e.key === 'Alt' || e.code === 'F10') e.preventDefault(); });
  // Clic derecho o toque largo: sin menú del navegador
  lienzo.addEventListener('contextmenu', (e) => e.preventDefault());
  // La página nunca se desplaza
  window.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
  window.addEventListener('scroll', () => window.scrollTo(0, 0));

  // ---------- Pausa suave al perder el foco ----------
  const aviso = document.createElement('div');
  aviso.id = 'aviso-pausa';
  aviso.textContent = 'Pulsa una tecla o toca para continuar';
  Object.assign(aviso.style, {
    display: 'none', position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
    zIndex: 5, padding: '8px 18px', borderRadius: '3px', pointerEvents: 'none',
    background: 'rgba(11, 10, 15, 0.8)', border: '1px solid rgba(201, 169, 106, 0.7)',
    color: '#e8dcc0', font: '16px "Pixelify Sans", sans-serif',
  });
  document.body.appendChild(aviso);
  juego.events.on('pausa', (activa) => { aviso.style.display = activa && pausa.motivos.has('foco') ? 'block' : 'none'; });

  const perderFoco = () => pausa.pausar('foco');
  window.addEventListener('blur', perderFoco);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') perderFoco(); });

  // Volver: la tecla o el toque que despierta el juego no cuenta como jugada. Se reanuda
  // al soltarla, así no salta ni avanza la conversación sin querer.
  let despertando = false;
  const alPulsar = (e) => {
    enfocar();
    if (!pausa.motivos.has('foco')) return;
    despertando = true;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const alSoltar = (e) => {
    if (!despertando) return;
    despertando = false;
    e.preventDefault();
    e.stopImmediatePropagation();
    // Las teclas del juego se sueltan del todo antes de seguir (nada queda "pulsado")
    for (const escena of pausa.detenidas) escena.input?.keyboard?.resetKeys();
    pausa.reanudar('foco');
  };
  window.addEventListener('keydown', alPulsar, { capture: true });
  window.addEventListener('pointerdown', alPulsar, { capture: true });
  window.addEventListener('keyup', alSoltar, { capture: true });
  window.addEventListener('pointerup', alSoltar, { capture: true });
  window.addEventListener('focus', enfocar);
}
