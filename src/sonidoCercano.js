// Sonido cercano: un sonido en bucle que sale de un punto del mapa y solo se oye
// cerca de él (un fuego, un río, una campana…).
//
//   const fuego = new SonidoCercano(escena, 'fuego', {
//     volumen: 0.4,            // volumen al lado de la fuente (0 a 1)
//     distanciaPlena: 24,      // a esta distancia o menos suena con todo su volumen (px)
//     distanciaSilencio: 128,  // a esta distancia o más no se oye nada (px)
//     curva: 1.6,              // 1 = sube parejo; más alto = sube más tarde y más suave
//     suavizado: 180,          // ms que tarda el volumen en seguir los cambios (evita saltos)
//     soloHorizontal: false,   // true = solo cuenta la distancia en x (vista lateral)
//   });
//   // en cada fotograma:
//   fuego.actualizar(dt, oyente, fuente, extra);   // oyente y fuente: { x, y }; extra: 0 a 1
//   // cuando la fuente desaparece para siempre:
//   fuego.apagar(3000);                            // fundido y no vuelve a sonar
//
// No sabe nada del bosque ni del Tigre: sirve igual en cualquier escena.

export class SonidoCercano {
  constructor(escena, clave, opciones) {
    this.escena = escena;
    this.opciones = { curva: 1, suavizado: 180, soloHorizontal: false, ...opciones };
    this.nivel = 0;           // volumen actual (ya suavizado)
    this.salida = 1;          // baja de 1 a 0 durante el fundido de apagado
    this.apagando = 0;        // duración del fundido de apagado, en ms (0 = no se apaga)
    this.terminado = false;
    this.sonido = null;
    if (escena.cache.audio.exists(clave)) {
      // Empieza en silencio; el bucle de WebAudio empalma sin cortes
      this.sonido = escena.sound.add(clave, { loop: true, volume: 0 });
      this.sonido.play();
    }
  }

  // De 0 (lejos) a 1 (al lado) según la distancia entre oyente y fuente
  cercania(oyente, fuente) {
    const { distanciaPlena, distanciaSilencio, curva, soloHorizontal } = this.opciones;
    const dx = fuente.x - oyente.x;
    const dy = soloHorizontal ? 0 : fuente.y - oyente.y;
    const distancia = Math.hypot(dx, dy);
    const t = (distanciaSilencio - distancia) / Math.max(1, distanciaSilencio - distanciaPlena);
    return Math.max(0, Math.min(1, t)) ** curva;
  }

  // extra: multiplica el volumen (fundido general de entrada, fuerza de la fuente…)
  actualizar(dt, oyente, fuente, extra = 1) {
    if (this.terminado || !this.sonido) return;
    if (this.apagando) {
      this.salida = Math.max(0, this.salida - dt / this.apagando);
      if (this.salida === 0) {
        this.destruir();
        return;
      }
    }
    const objetivo = oyente && fuente ? this.opciones.volumen * this.cercania(oyente, fuente) * extra : 0;
    // Acercamiento suave al volumen buscado: sin saltos que suenen a chasquido
    const paso = 1 - Math.exp(-dt / this.opciones.suavizado);
    this.nivel += (objetivo - this.nivel) * paso;
    this.sonido.setVolume(this.nivel * this.salida);
  }

  // Se apaga con un fundido de "duracion" ms y no vuelve a sonar
  apagar(duracion = 2000) {
    if (this.terminado || this.apagando) return;
    if (!this.sonido) {
      this.terminado = true;
      return;
    }
    this.apagando = Math.max(1, duracion);
  }

  destruir() {
    this.terminado = true;
    this.sonido?.stop();
    this.sonido?.destroy();
    this.sonido = null;
  }
}
