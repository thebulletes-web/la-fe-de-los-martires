// El Tigre del claro del Este, visto de lado.
//
// Sentado se arma con capas de la hoja assets/sprites/tigre.png (arte/pxl/tigre.px.js)
// que comparten el mismo origen: cola, cuerpo, cabeza y melena de fuego.
// - Respira (el pecho sube y baja, la cabeza y la melena con él), mueve las orejas de
//   vez en cuando, parpadea y mueve la cola cada 2 a 4 segundos.
// - La melena arde (8 cuadros) y suelta brasas (efecto "brasas", de pixelfx).
// - Mira al frente; cuando el Pacbel se acerca, vuelve la cabeza hacia él y lo sigue
//   con la mirada.
// - Se levanta despacio (5 cuadros), camina con paso largo (8 cuadros) y se desvanece
//   entre los árboles; su luz y su crepitar se van con él.
// - Prudencia: si el Pacbel corre o hace el impulso cerca, se incorpora, gruñe bajo y
//   la melena se aviva. Si el Pacbel se aleja y se queda lejos un momento, se vuelve
//   a sentar. Nunca hace daño.
// - Su fuego da una luz cálida que late con la melena.
//
// Todos los valores están en data/tigre.js.

import { TIGRE } from '../data/tigre.js';
import { MOVIMIENTO } from '../data/movimiento.js';
import { BALDOSA } from '../data/pantalla.js';
import { PROFUNDIDAD } from './escenario.js';
import { SonidoCercano } from './sonidoCercano.js';

const T = TIGRE;

// Cuadros de 130×66 (con el contorno). Los pies apoyan en la fila 64; la fila 65 es el
// contorno de debajo. El punto de apoyo (su centro) es la columna 57.
const ANCLA_X = 57;
const PIE_Y = 65;
// Respiración del cuerpo sentado (4 cuadros): lo que suben la cabeza y la melena
const RESPIRA = [0, 0, 1, 1];
// Cuánto brilla el fuego en cada cuadro de la melena (1 = lo más vivo)
const VIVEZA = [1, 0.8, 0.92, 0.72, 0.95, 0.78, 0.88, 0.7];
// Dónde está la melena, en el cuadro (para la luz y las brasas)
const MELENA = {
  sentado: { centro: [69, 21], brasas: [[67, 9], [72, 7], [62, 13]] },
  de_pie: { centro: [89, 18], brasas: [[91, 5], [85, 9], [78, 13]] },
};
// Dónde está la cabeza, en el cuadro (para el brillo del aviso)
const CABEZA = { sentado: [80, 16], de_pie: [104, 19] };

const PROFUNDIDAD_TIGRE = PROFUNDIDAD.decorados + 1;
const PROFUNDIDAD_LUZ = 1.5;
const PROFUNDIDAD_BRASAS = 3.5;
const PROFUNDIDAD_AVISO = 3.6;

const entre = ([a, b]) => a + Math.random() * (b - a);

export class Tigre {
  // x: su centro; suelo: fila de sus pies. mira: -1 hacia el Oeste (hacia donde llega
  // el Pacbel), 1 hacia el Este. ponerEncima: pasa un objeto a la cámara sin filtro.
  constructor(escena, x, suelo, ponerEncima) {
    this.escena = escena;
    this.x = x;
    this.inicioX = x;
    this.suelo = suelo;
    this.mira = -1;
    this.estado = 'sentado';        // sentado · levantandose · alerta · sentandose · de_pie · caminando · ido
    this.intensidad = 1;            // lo vivo que está su presencia (baja a 0 al irse)
    this.fuego = 1;                 // fuerza del fuego (sube al gruñir)
    this.terminado = false;
    crearAnimaciones(escena);

    // El Tigre entero va en un contenedor: para mirar al Oeste se voltea
    this.figura = escena.add.container(x, suelo).setDepth(PROFUNDIDAD_TIGRE).setScale(this.mira * T.escala, T.escala);
    const capa = (cuadro) => escena.add.image(-ANCLA_X, -PIE_Y, 'tigre', cuadro).setOrigin(0, 0);
    this.cola = capa('tigre_cola_0');
    this.cuerpo = capa('tigre_sentado_0');
    this.cabeza = capa('tigre_cabeza_frente');
    // La melena no lleva contorno: su cuadro es 1 px más chico por cada lado
    this.melena = capa('tigre_melena_0').setPosition(-ANCLA_X + 1, -PIE_Y + 1);
    this.entero = escena.add.sprite(-ANCLA_X, -PIE_Y, 'tigre', 'tigre_de_pie_0').setOrigin(0, 0).setVisible(false);
    this.capas = [this.cola, this.cuerpo, this.cabeza, this.melena];
    this.figura.add([...this.capas, this.entero]);

    // Luz cálida: halo alrededor de la melena y mancha en el suelo
    this.halo = escena.add.image(x, suelo, 'luz_suave').setBlendMode(Phaser.BlendModes.ADD).setTint(T.luz.color)
      .setDisplaySize(T.luz.radio * 2, T.luz.radio * 2).setDepth(PROFUNDIDAD_LUZ);
    this.luzSuelo = escena.add.image(x, suelo, 'luz_suave').setBlendMode(Phaser.BlendModes.ADD).setTint(T.luz.color)
      .setDisplaySize(T.luz.anchoSuelo, T.luz.anchoSuelo * 0.2).setDepth(PROFUNDIDAD_LUZ);
    // Brasas que suben de la melena
    this.brasas = [];
    for (let i = 0; i < T.brasas; i++) {
      const brasa = escena.add.sprite(x, suelo, 'brasas', 'brasas 0').setOrigin(0.5, 26 / 28).setDepth(PROFUNDIDAD_BRASAS);
      if (escena.anims.exists('brasas')) brasa.play({ key: 'brasas', startFrame: (i * 9) % 24 });
      this.brasas.push(brasa);
    }
    // Aviso: brillo suave sobre su cabeza cuando el Pacbel puede hablarle
    this.aviso = escena.add.image(x, suelo, 'luz_suave').setBlendMode(Phaser.BlendModes.ADD).setTint(T.aviso.color)
      .setDisplaySize(T.aviso.tamano, T.aviso.tamano).setDepth(PROFUNDIDAD_AVISO).setAlpha(0);
    this.nivelAviso = 0;
    for (const o of [this.halo, this.luzSuelo, this.aviso, ...this.brasas]) ponerEncima(o);

    // Relojes
    this.tiempo = 0;
    this.hastaCola = entre(T.pausaCola);
    this.hastaOreja = entre(T.pausaOrejas);
    this.oreja = 0;
    this.hastaParpadeo = entre(T.pausaParpadeo);
    this.parpadeo = 0;
    this.bostezo = 0;
    this.calma = 0;
    this.desdeGrunido = Infinity;
    this.colaMoviendose = -1;
    this.cuadroFuego = 0;
    this.hastaLamido = 0;

    this.crepitar = null;   // se crea cuando el sonido ya puede sonar (tras la primera tecla)
    this.colocarLuces();
  }

  // ---------- Lo que la escena pregunta ----------

  // Tranquilo y sentado: se le puede hablar y sentarse frente a él
  get tranquilo() {
    return this.estado === 'sentado';
  }

  // ¿Sigue en el claro (sentado, de pie o alerta)? Mientras esté, no se le atraviesa
  get presente() {
    return !['caminando', 'ido'].includes(this.estado);
  }

  distanciaA(pies) {
    return Math.abs(pies.x - this.x);
  }

  // ---------- Cada fotograma ----------

  // pacbel: el Pacbel (pies, velocidad, impulso); sonido: src/sonido.js;
  // puedeHablar: si la escena deja hablar ahora (para el aviso)
  actualizar(dt, pacbel, sonido, puedeHablar) {
    if (this.estado === 'ido') return;
    this.tiempo += dt;
    this.desdeGrunido += dt;
    if (this.hastaLamido > 0) {
      this.hastaLamido -= dt;
      if (this.hastaLamido <= 0 && this.entero.anims.currentAnim?.key === 'tigre_lamer') {
        this.entero.play('tigre_de_pie');
      }
    }
    const pies = pacbel.pies;
    const distancia = this.distanciaA(pies);

    if (this.estado === 'sentado') this.animarSentado(dt, pies, distancia);
    if (this.estado === 'alerta') {
      // Se calma si el Pacbel se aleja y se queda lejos un momento
      this.calma = distancia > T.distanciaCalma ? this.calma + dt : 0;
      if (this.corre(pacbel) && distancia < T.distanciaPrudencia) this.grunir(sonido);
      if (this.calma > T.tiempoCalma) this.sentarse();
    }
    if (this.estado === 'caminando') this.x += (T.velocidadCaminar * dt) / 1000;

    // Melena: el fuego se aviva al gruñir y vuelve despacio
    const fuegoObjetivo = this.estado === 'alerta' ? T.luz.alerta : 1;
    this.fuego += (fuegoObjetivo - this.fuego) * Math.min(1, dt / 400);
    const cuadro = Math.floor((this.tiempo / 1000) * T.fuegoPorSegundo * (this.estado === 'alerta' ? 1.4 : 1)) % 8;
    this.cuadroFuego = cuadro;
    this.melena.setFrame(`tigre_melena_${cuadro}`);

    // Aviso suave cuando se le puede hablar
    const avisar = puedeHablar && this.tranquilo && distancia <= T.distanciaHablar;
    this.nivelAviso += ((avisar ? 1 : 0) - this.nivelAviso) * Math.min(1, dt / 250);

    this.figura.setPosition(Math.round(this.x), this.suelo).setScale(this.mira * T.escala, T.escala);
    this.colocarLuces();

    // Crepitar: solo cerca, midiendo en horizontal
    if (sonido.activo && !this.crepitar && this.estado !== 'ido') {
      const C = T.crepitar;
      this.crepitar = new SonidoCercano(this.escena, 'fuego_crepitar', {
        volumen: C.volumen, distanciaPlena: C.distanciaPlena * BALDOSA, distanciaSilencio: C.distanciaSilencio * BALDOSA,
        curva: C.curva, suavizado: C.suavizado, soloHorizontal: true,
      });
    }
    this.crepitar?.actualizar(dt, pies, { x: this.x, y: this.suelo - 30 }, sonido.fundidoActual() * Math.min(1, this.fuego));
  }

  // ¿Corre o hace el impulso? (lo que pone alerta al Tigre)
  corre(pacbel) {
    return pacbel.impulso > 0 || Math.abs(pacbel.vx) > MOVIMIENTO.velocidadCaminar * 1.15;
  }

  // Prudencia: lo llama la escena en cada fotograma mientras el Tigre está tranquilo
  vigilar(pacbel, sonido) {
    if (this.tranquilo && this.distanciaA(pacbel.pies) < T.distanciaPrudencia && this.corre(pacbel)) {
      this.alertar(sonido);
    }
  }

  animarSentado(dt, pies, distancia) {
    // Respiración
    const respiro = Math.floor(this.tiempo / T.respiracion) % 4;
    this.cuerpo.setFrame(`tigre_sentado_${respiro}`);
    const sube = RESPIRA[respiro];
    this.cabeza.y = -PIE_Y - sube;
    this.melena.y = -PIE_Y + 1 - sube;

    // Orejas, parpadeo y bostezo
    this.hastaOreja -= dt;
    if (this.hastaOreja <= 0) { this.oreja = T.duracionOreja; this.hastaOreja = entre(T.pausaOrejas); }
    this.oreja -= dt;
    this.hastaParpadeo -= dt;
    if (this.hastaParpadeo <= 0) { this.parpadeo = T.duracionParpadeo; this.hastaParpadeo = entre(T.pausaParpadeo); }
    this.parpadeo -= dt;
    this.bostezo -= dt;

    // ¿Hacia dónde mira? Al Pacbel si está cerca y delante de él; si no, al frente
    const delante = Math.sign(pies.x - this.x) === this.mira;
    const mirarlo = delante && distancia < T.distanciaMirar;
    let cabeza;
    if (this.bostezo > 0) cabeza = 'bostezo';
    else if (mirarlo) {
      cabeza = this.parpadeo > 0 ? 'perfil_parpadeo' : this.oreja > 0 ? 'perfil_oreja' : distancia < T.distanciaMirarAbajo ? 'perfil_abajo' : 'perfil';
    } else {
      cabeza = this.parpadeo > 0 ? 'frente_parpadeo' : this.oreja > 0 ? 'frente_oreja' : 'frente';
    }
    this.cabeza.setFrame(`tigre_cabeza_${cabeza}`);

    // Cola: cada 2 a 4 segundos, un movimiento (8 cuadros) y vuelve a quedarse quieta
    if (this.colaMoviendose >= 0) {
      this.colaMoviendose += dt;
      const cuadro = Math.floor(this.colaMoviendose / 100);
      if (cuadro >= 8) { this.colaMoviendose = -1; this.cola.setFrame('tigre_cola_0'); }
      else this.cola.setFrame(`tigre_cola_${cuadro}`);
    } else {
      this.hastaCola -= dt;
      if (this.hastaCola <= 0) { this.colaMoviendose = 0; this.hastaCola = entre(T.pausaCola); }
    }
  }

  // ---------- Luz y brasas ----------

  // Punto del cuadro (columna, fila) en el mundo
  enMundo([cx, cy]) {
    return { x: this.x + this.mira * (cx - ANCLA_X) * T.escala, y: this.suelo + (cy - PIE_Y) * T.escala };
  }

  colocarLuces() {
    const postura = this.estado === 'sentado' || this.estado === 'sentandose' ? 'sentado' : 'de_pie';
    const m = MELENA[postura];
    const viveza = VIVEZA[this.cuadroFuego] ?? 1;
    const pulso = 1 - T.luz.pulso * (1 - viveza);
    const fuerza = this.intensidad * pulso * this.fuego;
    const centro = this.enMundo(m.centro);
    this.halo.setPosition(centro.x, centro.y).setAlpha(T.luz.intensidad * fuerza);
    this.luzSuelo.setPosition(this.x, this.suelo - 2).setAlpha(T.luz.suelo * fuerza);
    this.brasas.forEach((brasa, i) => {
      const p = this.enMundo(m.brasas[i % m.brasas.length]);
      brasa.setPosition(Math.round(p.x), Math.round(p.y)).setAlpha(this.intensidad);
    });
    const cabeza = this.enMundo(CABEZA[postura]);
    const latido = 0.75 + 0.25 * Math.sin(this.tiempo / 380);
    this.aviso.setPosition(cabeza.x, cabeza.y).setAlpha(T.aviso.intensidad * this.nivelAviso * latido * this.intensidad);
  }

  // ---------- Cambios de postura ----------

  verEntero(animacion, alTerminar) {
    for (const c of this.capas) c.setVisible(false);
    this.entero.setVisible(true).play(animacion);
    if (alTerminar) this.entero.once(Phaser.Animations.Events.ANIMATION_COMPLETE, alTerminar);
  }

  verSentado() {
    this.entero.setVisible(false).stop();
    for (const c of this.capas) c.setVisible(true);
  }

  bostezar() {
    if (this.estado === 'sentado') this.bostezo = 1400;
  }

  lamer() {
    if (!this.entero.visible) return;
    this.hastaLamido = 1000;
    this.entero.play('tigre_lamer');
  }

  terminarLamido() {
    this.hastaLamido = 0;
    if (this.entero.visible && this.entero.anims.currentAnim?.key === 'tigre_lamer') {
      this.entero.play('tigre_de_pie');
    }
  }

  alertar(sonido) {
    if (!this.tranquilo) return;
    this.estado = 'levantandose';
    this.calma = 0;
    this.grunir(sonido);
    this.verEntero('tigre_levantarse_rapido', () => {
      if (this.estado !== 'levantandose') return;
      this.estado = 'alerta';
      this.entero.play('tigre_alerta');
    });
  }

  grunir(sonido) {
    if (this.desdeGrunido < T.pausaGrunido) return;
    this.desdeGrunido = 0;
    if (sonido.activo && this.escena.cache.audio.exists('tigre_grunido')) {
      this.escena.sound.play('tigre_grunido', { volume: T.grunido.volumen * sonido.fundidoActual() });
    }
  }

  sentarse() {
    this.estado = 'sentandose';
    this.verEntero('tigre_sentarse', () => {
      this.estado = 'sentado';
      this.verSentado();
    });
  }

  // Se levanta, se vuelve hacia el Este, camina y se desvanece entre los árboles.
  // Su luz, sus brasas y su crepitar se van con él.
  partir(alTerminar) {
    this.estado = 'levantandose';
    this.verEntero('tigre_levantarse', () => {
      this.estado = 'de_pie';
      this.entero.play('tigre_de_pie');
      this.escena.time.delayedCall(T.esperaAntesDeIrse, () => {
        this.mira = 1;
        this.estado = 'caminando';
        this.entero.play('tigre_caminar');
        const duracion = (T.recorrido / T.velocidadCaminar) * 1000;
        this.crepitar?.apagar(T.crepitar.apagar);
        this.escena.tweens.add({
          targets: this,
          intensidad: 0,
          delay: duracion - T.desvanecer,
          duration: T.desvanecer,
          onUpdate: () => this.figura.setAlpha(this.intensidad),
          onComplete: () => {
            this.estado = 'ido';
            this.destruir();
            this.terminado = true;
            alTerminar?.();
          },
        });
      });
    });
  }

  destruir() {
    for (const o of [this.figura, this.halo, this.luzSuelo, this.aviso, ...this.brasas]) o.destroy();
    this.brasas = [];
  }
}

// Animaciones de la hoja del Tigre (una sola vez por juego)
export function crearAnimaciones(escena) {
  const anims = escena.anims;
  if (anims.exists('tigre_caminar')) return;
  const cuadros = (nombre, n) => Array.from({ length: n }, (_, i) => ({ key: 'tigre', frame: `tigre_${nombre}_${i}` }));
  const levantarse = cuadros('levantarse', 5);
  anims.create({ key: 'tigre_levantarse', frames: levantarse, frameRate: 5 });
  anims.create({ key: 'tigre_levantarse_rapido', frames: levantarse, frameRate: 10 });
  anims.create({ key: 'tigre_sentarse', frames: [...levantarse].reverse(), frameRate: 6 });
  anims.create({ key: 'tigre_de_pie', frames: cuadros('de_pie', 6), frameRate: 8, repeat: -1 });
  anims.create({ key: 'tigre_lamer', frames: cuadros('lamer', 4), frameRate: 4 });
  anims.create({ key: 'tigre_alerta', frames: cuadros('alerta', 6), frameRate: 10, repeat: -1 });
  anims.create({ key: 'tigre_caminar', frames: cuadros('caminar', 8), frameRate: 7, repeat: -1 });
  anims.create({ key: 'brasa_tigre', frames: Array.from({ length: 4 }, (_, i) => ({ key: 'tigre', frame: `brasa_${i}` })), frameRate: 5, repeat: -1 });
}
