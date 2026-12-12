// El Pacbel visto de lado: cómo se mueve y cómo se anima.
//
// Movimiento (valores en data/movimiento.js):
// - Acelera y frena en poco más de una décima de segundo, con peso. Shift corre.
// - Salto de altura variable: si se suelta la tecla mientras sube, la subida se corta.
//   Aún puede saltar un instante después de salir de un borde, y un salto pulsado un
//   poco antes de tocar el suelo también vale.
// - Impulso horizontal corto (X o K), también en el aire una vez por salto, con una
//   pausa breve antes de repetirlo y una estela de siluetas plateadas.
// - Sube solo los escalones bajos y las pendientes suaves; la figura sube el
//   escalón con suavidad.
//
// La física avanza a pasos fijos de 1/120 s, pase lo que pase con los fotogramas, y la
// figura se dibuja entre el paso anterior y el último: igual de fluido a 60, 120 o
// 144 Hz. El cuerpo se mueve de píxel en píxel contra el escenario, sin atravesar nada.
//
// Animación (hoja assets/sprites/pacbel.png, hecha con arte/pxl/pacbel.px.js):
// - Caminar y correr avanzan con la distancia recorrida, no con el reloj: los pies
//   no patinan, ni al acelerar ni al frenar.
// - Girar (3 cuadros, de frente en medio) y frenar (4 cuadros en que el manto sigue y se
//   asienta). Quieto respira y, cada pocos segundos, mira atrás o se acomoda la capucha.
// - Salto: se agacha, sube, punto alto, cae y se encoge un instante al aterrizar.
// - Sentarse (flecha abajo o S, quieto en el suelo): baja en 3 cuadros y respira
//   sentado; al moverse o saltar se levanta.
//
// Avisa a la escena con alPisar(material, x, y), alAterrizar(material, x, y, fuerte)
// y alPolvo(tipo, x, y, dir) para los sonidos y el polvo.

import { MOVIMIENTO } from '../data/movimiento.js';
import { PROFUNDIDAD } from './escenario.js';

const M = MOVIMIENTO;
const PASO = 1000 / 120;                     // ms por paso de física

// Caja del cuerpo, desde los pies (x en el centro, y = fila justo debajo de los pies)
const CAJA = { izq: -4, der: 3, alto: 26 };
// Puntos del cuerpo que no pueden entrar en lo sólido
const PUNTOS_CHOQUE = [CAJA.izq, 0, CAJA.der].flatMap((dx) => [1, 8, 16, CAJA.alto - 1].map((dy) => [dx, dy]));
// En una pendiente, abajo solo cuenta el centro: los lados empiezan 3 px más arriba, para
// que el pie de delante no "choque" con la cuesta (sube menos de 3 px en esos 4 px)
const PUNTOS_CHOQUE_CUESTA = [[0, 1], ...[CAJA.izq, 0, CAJA.der].flatMap((dx) => [3, 8, 16, CAJA.alto - 1].map((dy) => [dx, dy]))];
// En una pendiente el centro de los pies sigue la superficie píxel a píxel: lo que
// cambia la altura de un píxel al siguiente (más es un escalón, que se sube aparte)
const DESNIVEL_PENDIENTE = 2;
// Los pies llegan justo hasta los bordes del cuerpo: al subir un escalón, el pie que lo
// toca queda apoyado en él (si no, el cuerpo quedaba un instante en el aire)
const PIES_X = [CAJA.izq, 0, CAJA.der];

// Cuadro de la hoja: 34×38; los pies acaban en la fila 37 y el cuerpo es la columna 16
const CUADRO_ANCHO = 34;
const CUADRO_SENTARSE = 120;                 // ms de cada cuadro al sentarse y levantarse
const ORIGEN_Y = 37 / 38;

export class Pacbel {
  constructor(escena, escenario, x, y) {
    this.escena = escena;
    this.escenario = escenario;
    this.x = Math.round(x);
    this.y = Math.round(y);
    this.antes = { x: this.x, y: this.y };
    this.vx = 0;
    this.vy = 0;
    this.restoX = 0;
    this.restoY = 0;
    this.acumulado = 0;
    this.dir = 1;                // hacia dónde quiere ir (1 Este, -1 Oeste)
    this.mira = 1;               // hacia dónde mira la figura
    this.enSuelo = true;
    this.margenBorde = 0;
    this.margenSalto = 0;
    this.saltando = false;
    this.impulso = 0;            // ms que quedan de impulso
    this.pausaImpulso = 0;
    this.impulsoUsado = false;
    this.hastaSilueta = 0;
    this.escalon = 0;            // píxeles que la figura va por detrás del cuerpo al subir un escalón
    this.distancia = 0;
    this.caidaMaxima = 0;
    this.factorPendiente = 1;    // 1 en llano; menos cuesta arriba, más cuesta abajo
    this.factorSilencio = 1;
    this.nivelSilencio = 0;

    // Animación
    this.agachado = 0;           // ms del cuadro en que se agacha al saltar
    this.aterrizaje = -1;        // ms desde que aterrizó (-1 = no)
    this.aterrizajePesado = false;
    this.arrancando = -1;
    this.arranqueHacia = 0;
    this.giro = -1;              // ms desde que empezó a girar
    this.frenar = -1;            // ms desde que empezó a frenar
    this.tiempoQuieto = 0;
    this.variacion = null;       // { nombre, t }
    this.hastaVariacion = M.esperaVariaciones;
    this.numeroVariacion = 0;
    this.cuadroAnterior = null;
    this.ejeAnterior = 0;
    this.sentado = null;         // null = de pie; { t, bajando } mientras se sienta o está sentado

    this.alPisar = null;
    this.alAterrizar = null;
    this.alPolvo = null;

    this.figura = escena.add.sprite(this.x, this.y, 'pacbel', 'pacbel_reposo_0')
      .setOrigin(16 / CUADRO_ANCHO, ORIGEN_Y)
      .setDepth(PROFUNDIDAD.pacbel);
  }

  get pies() {
    return { x: this.x, y: this.y };
  }

  // ---------- Choques ----------

  choca(x, y, puntos = PUNTOS_CHOQUE) {
    for (const [dx, dy] of puntos) if (this.escenario.solido(x + dx, y - dy)) return true;
    return false;
  }

  // Altura del suelo bajo el centro de los pies, buscando de "arriba" a "abajo" píxeles
  // más arriba/abajo de y. null si no hay suelo en ese tramo.
  sueloBajoElCentro(x, y, arriba, abajo) {
    const e = this.escenario;
    for (let py = y - arriba; py <= y + abajo; py++) {
      if (e.solido(x, py, true) && !e.solido(x, py - 1, true)) return py;
    }
    return null;
  }

  // ¿Pisa una pendiente? 1 si sube hacia el Este, -1 si baja hacia el Este, 0 si no
  pendienteBajoLosPies(x = this.x, y = this.y) {
    return this.escenario.pendiente(x, y);
  }

  sobreSuelo(x = this.x, y = this.y) {
    return PIES_X.some((dx) => this.escenario.solido(x + dx, y, true));
  }

  // ---------- Movimiento ----------

  // dt en milisegundos; c = estado de los controles (src/controles.js)
  actualizar(dt, c, recien) {
    // Sentado: no se mueve. Moverse o saltar lo levanta (el salto no cuenta: solo se levanta)
    if (this.sentado) {
      if (this.sentado.bajando && (c.eje !== 0 || recien.saltar || recien.impulso)) this.levantarse();
      c = { ...c, eje: 0, saltar: false };
      recien = {};
    }
    if (recien.saltar) this.margenSalto = M.margenSalto;
    let pedirImpulso = recien.impulso;
    this.acumulado += dt;
    while (this.acumulado >= PASO) {
      this.paso(PASO, c, pedirImpulso);
      pedirImpulso = false;
      this.acumulado -= PASO;
    }
    this.animar(dt, c);
    this.dibujar();
  }

  paso(ms, c, pedirImpulso) {
    const s = ms / 1000;
    this.antes.x = this.x;
    this.antes.y = this.y;
    this.margenSalto -= ms;
    this.margenBorde -= ms;
    this.pausaImpulso -= ms;
    const agua = this.escenario.enAgua(this.x, this.y - 2);
    if (c.eje !== 0) this.dir = c.eje;

    // Impulso
    if (pedirImpulso && this.pausaImpulso <= 0 && (this.enSuelo || !this.impulsoUsado)) {
      this.impulso = M.duracionImpulso;
      this.pausaImpulso = M.duracionImpulso + M.pausaImpulso;
      if (!this.enSuelo) this.impulsoUsado = true;
      this.vx = this.dir * M.velocidadImpulso;
      this.vy = 0;
      this.mira = this.dir;
      this.giro = -1;
      this.frenar = -1;
      this.hastaSilueta = 0;
      this.siluetasPuestas = 0;
    }

    if (this.impulso > 0) {
      this.impulso -= ms;
      this.vy = 0;
      this.hastaSilueta -= ms;
      if (this.hastaSilueta <= 0 && this.siluetasPuestas < M.siluetas) {
        this.ponerSilueta();
        this.siluetasPuestas++;
        this.hastaSilueta = M.duracionImpulso / M.siluetas;
      }
      if (this.impulso <= 0) this.vx *= 0.5;   // al terminar conserva algo de impulso
    } else {
      // Caminar o correr
      // En las pendientes, algo más lento cuesta arriba y algo más rápido cuesta abajo,
      // con un cambio suave (factorPendiente se acerca poco a poco al valor que toca)
      const cuesta = this.enSuelo ? this.pendienteBajoLosPies() * Math.sign(this.vx || c.eje) : 0;
      const factor = cuesta > 0 ? M.pendienteSubida : cuesta < 0 ? M.pendienteBajada : 1;
      this.factorPendiente += (factor - this.factorPendiente) * Math.min(1, ms / M.suavizarPendiente);
      const maxima = (c.correr ? M.velocidadCorrer : M.velocidadCaminar) * (agua ? M.enElAgua : 1)
        * this.factorPendiente * this.factorSilencio;
      const objetivo = c.eje * maxima;
      const frenando = objetivo === 0 || Math.sign(objetivo) !== Math.sign(this.vx);
      let ritmo;
      if (!this.enSuelo) {
        ritmo = maxima / (M.tiempoAcelerar / 1000);
      } else if (frenando) {
        const tiempo = c.correr ? M.tiempoFrenarCorrer : M.tiempoFrenarCaminar;
        ritmo = M.velocidadCaminar / (tiempo / 1000);
      } else {
        const tiempo = c.correr ? M.tiempoArrancarCorrer : M.tiempoArrancarCaminar;
        ritmo = maxima / (tiempo / 1000);
      }
      if (!this.enSuelo) ritmo *= M.controlEnElAire ?? M.correccionEnElAire;
      const cambio = ritmo * s;
      // En el aire no se puede dar la vuelta en seco: primero pierde velocidad hacia
      // el lado original y solo después empieza a ganar velocidad hacia el otro lado.
      let objetivoReal = objetivo;
      if (!this.enSuelo && c.eje !== 0 && this.vx !== 0 && Math.sign(c.eje) !== Math.sign(this.vx)) objetivoReal = 0;
      if (Math.abs(objetivoReal - this.vx) <= cambio) this.vx = objetivoReal;
      else this.vx += Math.sign(objetivoReal - this.vx) * cambio;

      // Saltar
      if (this.margenSalto > 0 && (this.enSuelo || this.margenBorde > 0)) {
        this.vy = -M.velocidadSalto;
        this.enSuelo = false;
        this.margenSalto = 0;
        this.margenBorde = 0;
        this.saltando = true;
        this.agachado = M.cuadroImpulsoSalto;
        this.aterrizaje = -1;
        this.frenar = -1;
        this.mira = this.dir;
        this.giro = -1;
      }
      // Salto de altura variable
      if (this.saltando && this.vy < 0 && !c.saltar) {
        this.vy *= M.cortarSalto;
        this.saltando = false;
      }
      // Gravedad
      this.vy = Math.min(this.vy + (this.vy < 0 ? M.gravedad : M.gravedadCaida) * s, M.caidaMaxima);
    }

    const estabaEnSuelo = this.enSuelo;
    const xAntes = this.x;
    this.moverX(this.vx * s);
    if (estabaEnSuelo) this.distancia += Math.abs(this.x - xAntes);
    this.moverY(this.vy * s);

    // ¿Pisa suelo?
    this.enSuelo = this.vy >= 0 && this.sobreSuelo();
    if (this.enSuelo) {
      this.margenBorde = M.margenBorde;
      this.impulsoUsado = false;
      this.saltando = false;
      if (!estabaEnSuelo) {
        // Si cae sobre una pendiente, el centro de los pies se asienta en ella (sin quedar en el aire)
        if (this.escenario.pendiente(this.x, this.y + 2) !== 0) {
          const suelo = this.sueloBajoElCentro(this.x, this.y, 0, 3);
          if (suelo !== null) this.y = suelo;
        }
        this.aterrizar();
      }
    } else {
      this.caidaMaxima = Math.max(this.caidaMaxima, this.vy);
    }
  }

  moverX(cantidad) {
    this.restoX += cantidad;
    let n = Math.round(this.restoX);
    this.restoX -= n;
    const paso = Math.sign(n);
    while (n !== 0) {
      // En el suelo, el centro de los pies sigue la superficie: pendientes sin saltitos,
      // sin flotar al bajar y sin frenar al subir
      if (this.enSuelo && this.vy >= 0) {
        const suelo = this.sueloBajoElCentro(this.x + paso, this.y, DESNIVEL_PENDIENTE, DESNIVEL_PENDIENTE);
        // Basta con que un pie (o el centro) esté sobre una pendiente: así el paso del llano a
        // la cuesta, y de la cuesta al llano, también es continuo
        const e = this.escenario, nx = this.x + paso;
        const enCuesta = suelo !== null && PIES_X.some((dx) => e.pendiente(nx + dx, suelo) !== 0 || e.pendiente(nx + dx, this.y) !== 0);
        if (suelo !== null && enCuesta && !this.choca(this.x + paso, suelo, PUNTOS_CHOQUE_CUESTA)) {
          this.x += paso;
          this.y = suelo;
          n -= paso;
          continue;
        }
      }
      if (!this.choca(this.x + paso, this.y)) {
        this.x += paso;
        // Bajando una pendiente o un escalón: sigue pegado al suelo
        if (this.enSuelo && this.vy >= 0 && !this.sobreSuelo()) {
          for (let k = 1; k <= M.subidaSola + 1; k++) {
            if (this.sobreSuelo(this.x, this.y + k)) {
              this.y += k;
              if (k > 1) this.escalon -= k;
              break;
            }
          }
        }
      } else {
        // ¿Es un escalón bajo o una pendiente? Lo sube solo
        let subio = false;
        for (let k = 1; k <= M.subidaSola; k++) {
          if (!this.choca(this.x + paso, this.y - k)) {
            this.x += paso;
            this.y -= k;
            if (k > 1) this.escalon += k;
            subio = true;
            break;
          }
        }
        if (!subio) {
          this.vx = 0;
          this.restoX = 0;
          if (this.impulso > 0) this.impulso = Math.min(this.impulso, PASO);
          break;
        }
      }
      n -= paso;
    }
  }

  moverY(cantidad) {
    this.restoY += cantidad;
    let n = Math.round(this.restoY);
    this.restoY -= n;
    const paso = Math.sign(n);
    while (n !== 0) {
      if (paso > 0) {
        if (this.sobreSuelo()) { this.vy = 0; this.restoY = 0; break; }
        this.y += 1;
      } else {
        // Al subir, la parte baja de los lados no cuenta: en una pendiente el pie de delante
        // está un poco dentro de la cuesta y, si contara, cortaría el salto
        if (this.choca(this.x, this.y - 1, PUNTOS_CHOQUE_CUESTA)) { this.vy = 0; this.restoY = 0; this.saltando = false; break; }
        this.y -= 1;
      }
      n -= paso;
    }
  }

  aterrizar() {
    const fuerte = this.caidaMaxima > M.caidaConPolvo;
    this.aterrizaje = 0;
    this.aterrizajePesado = this.caidaMaxima > (M.umbralCaidaAlta ?? M.caidaConPolvo);
    this.giro = -1;
    this.alAterrizar?.(this.escenario.material(this.x, this.y), this.x, this.y, fuerte);
    if (fuerte) this.alPolvo?.('aterrizaje', this.x, this.y, this.mira);
    this.caidaMaxima = 0;
  }

  ponerSilueta() {
    const silueta = this.escena.add.image(this.figura.x, this.figura.y, 'pacbel', this.figura.frame.name)
      .setOrigin(this.figura.originX, this.figura.originY)
      .setFlipX(this.figura.flipX)
      .setTint(0xc8d4e6).setTintMode(Phaser.TintModes.FILL)
      .setAlpha(0.5)
      .setDepth(PROFUNDIDAD.pacbel - 1);
    this.escena.tweens.add({ targets: silueta, alpha: 0, duration: M.vidaSilueta, onComplete: () => silueta.destroy() });
  }

  // ---------- Sentarse ----------

  get estaSentado() {
    return !!this.sentado && this.sentado.bajando && this.sentado.t >= 3 * CUADRO_SENTARSE;
  }

  sentarse() {
    if (this.sentado?.bajando || !this.enSuelo || this.impulso > 0) return false;
    this.sentado = { t: 0, bajando: true };
    this.vx = 0;
    this.giro = -1;
    this.frenar = -1;
    this.variacion = null;
    return true;
  }

  levantarse() {
    if (this.sentado?.bajando) this.sentado = { t: Math.max(0, 3 * CUADRO_SENTARSE - this.sentado.t), bajando: false };
  }

  // Mira hacia un lado sin moverse (por ejemplo, hacia quien le habla)
  mirarHacia(x) {
    const lado = Math.sign(x - this.x);
    if (lado) { this.mira = lado; this.dir = lado; }
  }

  // No deja pasar de min a max (un personaje grande que no se atraviesa)
  limitarX(min, max) {
    const x = Phaser.Math.Clamp(this.x, min, max);
    if (x !== this.x) {
      this.x = x;
      this.antes.x = Phaser.Math.Clamp(this.antes.x, min, max);
      this.vx = 0;
      this.restoX = 0;
    }
  }

  // ---------- Animación ----------

  animar(dt, c) {
    const rapidez = Math.abs(this.vx);
    const moviendo = c.eje !== 0;

    // Disparadores en el suelo: girar y frenar
    if (this.enSuelo && this.impulso <= 0) {
      if (moviendo && rapidez < 30 && this.arrancando < 0) {
        this.arrancando = 0;
        this.arranqueHacia = c.eje;
      } else if (!moviendo || rapidez > 30) {
        this.arrancando = -1;
      }
      if (moviendo && c.eje !== this.mira && this.giro < 0) {
        this.giro = 0;
        this.giroHacia = c.eje;
        this.frenar = -1;
      }
      if (!moviendo && this.ejeAnterior !== 0 && rapidez > M.velocidadParaFrenar && this.frenar < 0) {
        this.frenar = 0;
        this.alPolvo?.('polvo', this.x - this.mira * 2, this.y, -this.mira);
      }
    } else if (!this.enSuelo && this.impulso <= 0) {
      if (moviendo) this.mira = c.eje;
      this.giro = -1;
    }
    if (moviendo) this.frenar = -1;
    this.ejeAnterior = c.eje;

    let nombre;
    let cuadro = 0;
    const avanzar = (t) => t + dt;

    // Sentándose, sentado o levantándose
    if (this.sentado) {
      const s = this.sentado;
      s.t += dt;
      const bajada = Math.min(2, Math.floor(s.t / CUADRO_SENTARSE));
      if (s.bajando) {
        if (s.t < 3 * CUADRO_SENTARSE) { nombre = 'sentarse'; cuadro = bajada; }
        else { nombre = 'sentado'; cuadro = Math.floor((s.t - 3 * CUADRO_SENTARSE) / M.cuadroSentado) % 4; }
      } else if (s.t < 3 * CUADRO_SENTARSE) {
        nombre = 'sentarse';
        cuadro = 2 - bajada;
      } else {
        this.sentado = null;
      }
      if (this.sentado) {
        this.tiempoQuieto = 0;
        this.cuadroAnterior = { nombre, cuadro };
        this.figura.setFrame(`pacbel_${nombre}_${cuadro}`);
        return;
      }
    }

    if (this.impulso > 0) {
      nombre = 'impulso';
      cuadro = Math.min(2, Math.floor((1 - this.impulso / M.duracionImpulso) * 3));
    } else if (this.arrancando >= 0 && rapidez < M.velocidadCorrer * 0.72) {
      this.arrancando += dt;
      cuadro = Math.min(2, Math.floor(this.arrancando / 60));
      if (this.arrancando >= 180) this.arrancando = -1;
      nombre = 'arrancar';
    } else if (!this.enSuelo) {
      if (this.agachado > 0) { this.agachado -= dt; nombre = 'salto_impulso'; }
      else if (this.vy < -110) { nombre = 'salto_subida'; cuadro = 0; }
      else if (this.vy < -40) { nombre = 'salto_subida'; cuadro = 1; }
      else if (this.vy <= 40) nombre = 'salto_alto';
      else { nombre = 'salto_caida'; cuadro = this.vy < 160 ? 0 : 1; }
    } else if (this.giro >= 0) {
      this.giro = avanzar(this.giro);
      cuadro = Math.floor(this.giro / M.cuadroGiro);
      if (cuadro >= 2) this.mira = this.giroHacia;
      if (cuadro >= 3) { this.giro = -1; return this.animar(0, c); }
      nombre = 'girar';
    } else if (this.aterrizaje >= 0 && (this.aterrizaje < M.cuadrosAterrizaje[0] || !moviendo)) {
      this.aterrizaje = avanzar(this.aterrizaje);
      const tiempos = this.aterrizajePesado
        ? M.cuadrosAterrizajePesado
        : M.cuadrosAterrizajeLigero;
      cuadro = this.aterrizaje < tiempos[0] ? 0 : 1;
      if (this.aterrizaje >= tiempos[0] + tiempos[1]) this.aterrizaje = -1;
      nombre = this.aterrizajePesado ? 'salto_aterrizaje_pesado' : 'salto_aterrizaje_ligero';
    } else if (this.frenar >= 0) {
      this.frenar = avanzar(this.frenar);
      let t = this.frenar;
      cuadro = 0;
      while (cuadro < 4 && t >= M.cuadrosFrenar[cuadro]) { t -= M.cuadrosFrenar[cuadro]; cuadro++; }
      if (cuadro >= 4) { this.frenar = -1; nombre = 'reposo'; cuadro = 0; }
      else nombre = 'frenar';
    } else if (rapidez > 6) {
      this.aterrizaje = -1;
      const corre = rapidez > M.velocidadCaminar * 1.15;
      nombre = corre ? 'correr' : 'caminar';
      cuadro = Math.floor(this.distancia / (corre ? M.pasoCorrer : M.pasoCaminar)) % 8;
      if (this.cuadroAnterior !== null && cuadro !== this.cuadroAnterior.cuadro && M.cuadrosConPisada.includes(cuadro)) {
        const material = this.escenario.material(this.x, this.y);
        this.alPisar?.(material, this.x, this.y);
        if (corre && material !== 'agua') this.alPolvo?.('polvo', this.x - this.mira * 3, this.y, -this.mira);
      }
    } else {
      nombre = 'reposo';
    }
    if (rapidez > 6 || !this.enSuelo || nombre !== 'reposo') {
      this.tiempoQuieto = 0;
      this.variacion = null;
      this.hastaVariacion = M.esperaVariaciones;
    }

    if (nombre === 'reposo') {
      this.tiempoQuieto += dt;
      if (this.variacion) {
        this.variacion.t += dt;
        cuadro = Math.floor(this.variacion.t / M.cuadroVariacion);
        if (cuadro >= 6) {
          this.variacion = null;
          const [a, b] = M.pausaVariaciones;
          this.hastaVariacion = a + Math.random() * (b - a);
        } else {
          nombre = this.variacion.nombre;
        }
      }
      if (nombre === 'reposo') {
        this.hastaVariacion -= dt;
        if (this.hastaVariacion <= 0) {
          this.variacion = { nombre: this.numeroVariacion++ % 2 === 0 ? 'mirar' : 'acomodar', t: 0 };
        }
        cuadro = Math.floor(this.tiempoQuieto / M.cuadroReposo) % 6;
      }
    }

    this.cuadroAnterior = { nombre, cuadro };
    this.figura.setFrame(`pacbel_${nombre}_${cuadro}`);
  }

  dibujar() {
    const k = this.acumulado / PASO;
    const x = this.antes.x + (this.x - this.antes.x) * k;
    const y = this.antes.y + (this.y - this.antes.y) * k;
    // La figura alcanza al cuerpo después de subir o bajar un escalón
    const resta = (Math.abs(M.subidaSola) / M.suavizarEscalon) * (this.escena.game.loop.delta || 16);
    this.escalon = Math.abs(this.escalon) <= resta ? 0 : this.escalon - Math.sign(this.escalon) * resta;
    this.figura.setFlipX(this.mira < 0);
    this.figura.setOrigin((this.mira < 0 ? 17 : 16) / CUADRO_ANCHO, ORIGEN_Y);
    this.figura.setPosition(Math.round(x), Math.round(y + this.escalon)).setRotation(this.nivelSilencio * 0.06);
  }

  // Posición dibujada (para la cámara)
  get dibujado() {
    return { x: this.figura.x, y: this.figura.y };
  }
}
