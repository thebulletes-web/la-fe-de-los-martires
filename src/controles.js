// Controles: teclado y mando, leídos juntos en cada fotograma.
//
// Teclado: flechas o A/D caminar · Shift correr · Espacio, W o flecha arriba saltar ·
//          X o K impulso · E hablar · flecha abajo o S sentarse.
// Mando:   palanca izquierda o cruceta para moverse (palanca a fondo = correr) ·
//          A saltar · X impulso · B hablar · abajo (cruceta o palanca) sentarse ·
//          gatillo o botón superior derecho correr.
// Táctil:  src/tactil.js (palanca y botones en pantalla), si el aparato lo tiene.
//
// Para cada acción hay "pulsado" (se mantiene) y "recien" (se pulsó en este fotograma).

import { controlesTactiles } from './tactil.js';

const BOTON = { A: 0, B: 1, X: 2, Y: 3, RB: 5, RT: 7, ARRIBA: 12, ABAJO: 13, IZQUIERDA: 14, DERECHA: 15 };
const ZONA_MUERTA = 0.25;
const PALANCA_A_FONDO = 0.92;

export class Controles {
  constructor(escena) {
    this.escena = escena;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.teclas = escena.input.keyboard.addKeys({
      izquierda: K.LEFT, derecha: K.RIGHT, arriba: K.UP,
      a: K.A, d: K.D, w: K.W, abajo: K.DOWN, s: K.S,
      shift: K.SHIFT, espacio: K.SPACE,
      x: K.X, k: K.K, e: K.E,
    });
    // El navegador no debe desplazar la página con las flechas o el espacio
    escena.input.keyboard.addCapture([K.LEFT, K.RIGHT, K.UP, K.DOWN, K.SPACE]);
    this.antes = {};
    this.estado = { eje: 0, correr: false, saltar: false, impulso: false, hablar: false, abajo: false };
    this.recien = { saltar: false, impulso: false, hablar: false, abajo: false };
    this.tactil = controlesTactiles(escena.game);
  }

  mando() {
    const lista = this.escena.input.gamepad?.gamepads ?? [];
    return lista.find((m) => m && m.connected) ?? null;
  }

  actualizar(dt = 16) {
    const t = this.teclas;
    let eje = (t.derecha.isDown || t.d.isDown ? 1 : 0) - (t.izquierda.isDown || t.a.isDown ? 1 : 0);
    let correr = t.shift.isDown;
    let saltar = t.espacio.isDown || t.w.isDown || t.arriba.isDown;
    let impulso = t.x.isDown || t.k.isDown;
    let hablar = t.e.isDown;
    let abajo = t.abajo.isDown || t.s.isDown;

    const m = this.mando();
    if (m) {
      const boton = (i) => !!m.buttons[i]?.pressed;
      const palanca = m.leftStick?.x ?? m.axes[0]?.getValue?.() ?? 0;
      if (Math.abs(palanca) > ZONA_MUERTA) {
        eje = Math.sign(palanca);
        if (Math.abs(palanca) > PALANCA_A_FONDO) correr = true;
      }
      if (boton(BOTON.IZQUIERDA)) eje = -1;
      if (boton(BOTON.DERECHA)) eje = 1;
      correr ||= boton(BOTON.RB) || boton(BOTON.RT);
      saltar ||= boton(BOTON.A);
      impulso ||= boton(BOTON.X);
      hablar ||= boton(BOTON.B);
      const palancaY = m.leftStick?.y ?? m.axes[1]?.getValue?.() ?? 0;
      abajo ||= boton(BOTON.ABAJO) || (palancaY > 0.7 && Math.abs(palanca) < 0.4);
    }

    if (this.tactil) {
      const d = this.tactil.leer(dt);
      if (d.eje) eje = d.eje;
      correr ||= d.correr;
      saltar ||= d.saltar;
      impulso ||= d.impulso;
      hablar ||= d.hablar;
      abajo ||= d.abajo;
    }

    for (const [nombre, valor] of [['saltar', saltar], ['impulso', impulso], ['hablar', hablar], ['abajo', abajo]]) {
      this.recien[nombre] = valor && !this.antes[nombre];
      this.antes[nombre] = valor;
    }
    this.estado = { eje, correr, saltar, impulso, hablar, abajo };
    return this.estado;
  }
}
