// El Pacbel en el mundo: cómo se mueve y cómo se anima.
//
// - Acelera y frena en una décima de segundo, más o menos (data/movimiento.js).
//   En diagonal va a la misma velocidad que en línea recta.
// - El cuadro de caminar avanza con la distancia recorrida, no con el reloj:
//   así los pies nunca resbalan.
// - Al echar a andar se ve un cuadro de impulso; al girar, un cuadro intermedio; al
//   detenerse, el manto, la capucha y la barba se asientan en cuatro cuadros (frenar).
// - Quieto, respira y parpadea; cada pocos segundos mira a los lados o se acomoda la
//   capucha. Si el Tigre está cerca, vuelve la cabeza hacia él.
// - Cada vez que un pie toca el suelo salen unas motas de polvo que se desvanecen
//   y se avisa a la escena (alPisar), que hace sonar el paso.
//
// Las texturas son las tiras "arastor_<animación>" creadas en Arranque.

import { MOVIMIENTO } from '../data/movimiento.js';

const M = MOVIMIENTO;

// Hacia dónde apunta cada dirección
export const VECTOR_DIRECCION = {
  abajo: { x: 0, y: 1 },
  arriba: { x: 0, y: -1 },
  izquierda: { x: -1, y: 0 },
  derecha: { x: 1, y: 0 },
};

const CUADROS_CAMINAR = 6;

// Velocidad por debajo de la cual se considera que no avanza (px/s)
const CASI_QUIETO = 4;

// Tiempo sin moverse (ms) para darlo por detenido, por ejemplo al chocar con algo
const TIEMPO_PARA_QUIETO = 60;

// Caja de choque: solo los pies (en píxeles dentro del cuadro de 16×32)
const CAJA = { ancho: 10, alto: 6, x: 3, y: 26 };

export class Pacbel {
  constructor(escena, x, piesY) {
    this.escena = escena;

    this.sombra = escena.add.image(x, piesY, 'sombra').setOrigin(0.5, 0.6).setDepth(1);
    this.figura = escena.physics.add.sprite(x, piesY, 'arastor_reposo_abajo', 0).setOrigin(0.5, 1);
    this.figura.setCollideWorldBounds(true);
    this.figura.body.setSize(CAJA.ancho, CAJA.alto);
    this.figura.body.setOffset(CAJA.x, CAJA.y);

    this.direccion = 'abajo';
    this.velocidad = { x: 0, y: 0 };
    this.distancia = 0;           // distancia recorrida desde que empezó a caminar
    this.cuadroCaminar = 0;
    this.estado = 'reposo';       // reposo · caminar · frenar
    this.tiempoEstado = 0;        // tiempo en el estado actual (ms)
    this.giro = null;             // { nombre, resta } mientras se ve el cuadro de giro
    this.parpadeoNumero = 0;
    this.hastaParpadeo = M.pausasParpadeo[0];
    this.posicionAnterior = { x: this.figura.body.x, y: this.figura.body.y };
    this.tiempoSinAvanzar = TIEMPO_PARA_QUIETO;

    this.impulso = 0;             // tiempo que queda del cuadro de impulso
    this.hastaVariacion = M.esperaVariaciones;
    this.variacion = null;        // { pasos: [[animación, cuadro, duración]…], resta }
    this.numeroVariacion = 0;
    // Punto al que vuelve la cabeza estando quieto (el Tigre, si está cerca), o null
    this.mirarA = null;
    // Se llama en cada pisada con la posición de los pies: alPisar(x, y)
    this.alPisar = null;

    // Motas de polvo reutilizables
    this.motas = [];
  }

  get pies() {
    return { x: this.figura.body.center.x, y: this.figura.body.bottom };
  }

  detener() {
    this.velocidad.x = 0;
    this.velocidad.y = 0;
    this.figura.setVelocity(0, 0);
  }

  // dx, dy: dirección pedida (-1, 0 o 1). dt en milisegundos.
  actualizar(dx, dy, dt) {
    // ---- Velocidad: se acerca a la pedida, sin pasar nunca de la máxima ----
    const quiere = dx !== 0 || dy !== 0;
    const largo = Math.hypot(dx, dy) || 1;
    const objetivo = { x: (dx / largo) * M.velocidad, y: (dy / largo) * M.velocidad };
    const paso = M.velocidad * (dt / (quiere ? M.aceleracion : M.frenado));
    const difX = objetivo.x - this.velocidad.x;
    const difY = objetivo.y - this.velocidad.y;
    const dif = Math.hypot(difX, difY);
    if (dif <= paso) {
      this.velocidad.x = objetivo.x;
      this.velocidad.y = objetivo.y;
    } else {
      this.velocidad.x += (difX / dif) * paso;
      this.velocidad.y += (difY / dif) * paso;
    }
    this.figura.setVelocity(this.velocidad.x, this.velocidad.y);

    // ---- Distancia real recorrida en el último paso (tras los choques) ----
    const cuerpo = this.figura.body;
    const avance = Math.hypot(cuerpo.x - this.posicionAnterior.x, cuerpo.y - this.posicionAnterior.y);
    this.posicionAnterior.x = cuerpo.x;
    this.posicionAnterior.y = cuerpo.y;
    // La física avanza 60 veces por segundo; en pantallas más rápidas hay fotogramas
    // sin movimiento. Solo se considera quieto tras un rato sin avanzar.
    if (avance > 0.01) this.tiempoSinAvanzar = 0;
    else this.tiempoSinAvanzar += dt;

    // ---- Dirección a la que mira ----
    if (quiere) this.mirarHacia(dx, dy);
    if (this.giro) {
      this.giro.resta -= dt;
      if (this.giro.resta <= 0) this.giro = null;
    }

    // ---- Estado ----
    const avanzando = this.tiempoSinAvanzar < TIEMPO_PARA_QUIETO && Math.hypot(this.velocidad.x, this.velocidad.y) > CASI_QUIETO;
    if (avanzando) {
      if (this.estado !== 'caminar') {
        // Desde quieto, primero el impulso
        this.impulso = this.estado === 'reposo' ? M.duracionImpulso : 0;
        this.estado = 'caminar';
        this.distancia = 0;
        this.cuadroCaminar = -1;
      }
      this.distancia += avance;
    } else if (this.estado === 'caminar') {
      // Se acaba de detener (o choca contra algo): el manto sigue un instante
      this.cambiarEstado('frenar');
    }
    this.tiempoEstado += dt;
    if (this.estado === 'frenar' && this.tiempoEstado >= TOTAL_FRENAR) {
      this.cambiarEstado('reposo');
    }

    this.dibujar(dt);

    // La sombra acompaña los pies; lo que está más abajo en pantalla se dibuja delante
    const pies = this.pies;
    this.sombra.setPosition(Math.round(pies.x), Math.round(pies.y));
    this.figura.setDepth(pies.y);
  }

  cambiarEstado(estado) {
    this.estado = estado;
    this.tiempoEstado = 0;
    if (estado === 'reposo') {
      this.variacion = null;
      this.hastaVariacion = M.esperaVariaciones;
    }
  }

  // Elige la dirección: en diagonal manda la horizontal (se ve de lado)
  mirarHacia(dx, dy) {
    let nueva = this.direccion;
    if (dx !== 0) nueva = dx < 0 ? 'izquierda' : 'derecha';
    else if (dy !== 0) nueva = dy < 0 ? 'arriba' : 'abajo';
    if (nueva === this.direccion) return;
    this.giro = { nombre: nombreGiro(this.direccion, nueva), resta: M.duracionGiro };
    this.direccion = nueva;
  }

  dibujar(dt) {
    const d = this.direccion;
    if (this.giro) {
      this.mostrar(this.giro.nombre, 0);
      return;
    }
    if (this.estado === 'caminar') {
      if (this.impulso > 0) {
        this.impulso -= dt;
        this.mostrar(`impulso_${d}`, 0);
        return;
      }
      const cuadro = Math.floor(this.distancia / M.pasoPorCuadro) % CUADROS_CAMINAR;
      if (cuadro !== this.cuadroCaminar) {
        this.cuadroCaminar = cuadro;
        if (M.cuadrosConPisada.includes(cuadro)) this.levantarPolvo();
      }
      this.mostrar(`caminar_${d}`, cuadro);
      return;
    }
    if (this.estado === 'frenar') {
      let cuadro = 0;
      let acumulado = M.duracionFrenar[0];
      while (cuadro < M.duracionFrenar.length - 1 && this.tiempoEstado >= acumulado) acumulado += M.duracionFrenar[++cuadro];
      this.mostrar(`frenar_${d}`, cuadro);
      return;
    }
    // Reposo con el Tigre cerca: vuelve la cabeza hacia él
    const mirada = this.mirarA ? nombreMirada(d, this.mirarA.x - this.pies.x, this.mirarA.y - this.pies.y) : null;
    if (mirada) {
      this.variacion = null;
      this.hastaVariacion = M.esperaVariaciones;
      this.mostrar(mirada, 0);
      return;
    }
    // Variación en curso: mirar a los lados o acomodarse la capucha
    if (this.variacion) {
      const v = this.variacion;
      v.resta -= dt;
      while (v.resta <= 0 && v.pasos.length > 1) {
        v.pasos.shift();
        v.resta += v.pasos[0][2];
      }
      if (v.resta > 0 && v.pasos[0][0]) {
        this.mostrar(v.pasos[0][0], v.pasos[0][1]);
        return;
      }
      if (v.resta <= 0) {
        this.variacion = null;
        this.hastaVariacion = M.pausaVariaciones[0] + Math.random() * (M.pausaVariaciones[1] - M.pausaVariaciones[0]);
      }
    } else {
      this.hastaVariacion -= dt;
      if (this.hastaVariacion <= 0) this.empezarVariacion(d);
    }
    // Reposo: respira (dos cuadros) y parpadea cada pocos segundos
    this.hastaParpadeo -= dt;
    if (this.hastaParpadeo <= -M.duracionParpadeo) {
      this.parpadeoNumero = (this.parpadeoNumero + 1) % M.pausasParpadeo.length;
      this.hastaParpadeo = M.pausasParpadeo[this.parpadeoNumero];
    }
    const parpadea = this.hastaParpadeo <= 0 && this.escena.textures.exists(`arastor_parpadeo_${d}`);
    if (parpadea) this.mostrar(`parpadeo_${d}`, 0);
    else this.mostrar(`reposo_${d}`, Math.floor(this.tiempoEstado / M.duracionRespiracion) % 2);
  }

  // Elige la siguiente variación del reposo según hacia dónde mira
  empezarVariacion(d) {
    const pausa = 260;
    const mirar = {
      abajo: [['mirar_abajo_derecha', 0, M.duracionMirada], [null, 0, pausa], ['mirar_abajo_izquierda', 0, M.duracionMirada]],
      arriba: [['mirar_arriba_izquierda', 0, M.duracionMirada], [null, 0, pausa], ['mirar_arriba_derecha', 0, M.duracionMirada]],
      derecha: [['mirar_derecha_atras', 0, M.duracionMirada]],
      izquierda: [['mirar_izquierda_atras', 0, M.duracionMirada]],
    }[d];
    const acomodar = d === 'arriba' ? null : [
      [`acomodar_${d}`, 0, M.duracionAcomodar],
      [`acomodar_${d}`, 1, M.duracionAcomodar * 1.6],
      [`acomodar_${d}`, 0, M.duracionAcomodar],
    ];
    this.numeroVariacion++;
    const pasos = acomodar && this.numeroVariacion % 3 === 0 ? acomodar : mirar;
    // Al final, un instante de reposo antes de volver a contar
    this.variacion = { pasos: [...pasos, [null, 0, pausa]], resta: pasos[0][2] };
  }

  mostrar(animacion, cuadro) {
    const clave = `arastor_${animacion}`;
    const f = this.figura;
    if (f.texture.key !== clave) f.setTexture(clave, cuadro);
    else if (f.frame.name !== cuadro) f.setFrame(cuadro);
  }

  // Dos o tres motas que se abren un poco y se desvanecen
  levantarPolvo() {
    const escena = this.escena;
    const pies = this.pies;
    // El pie que pisa queda algo detrás del cuerpo
    const atras = { x: -Math.sign(this.velocidad.x), y: -Math.sign(this.velocidad.y) };
    this.alPisar?.(pies.x, pies.y);
    const cuantas = this.cuadroCaminar === 0 ? 3 : 2;
    for (let i = 0; i < cuantas; i++) {
      let mota = this.motas.find((m) => !m.visible);
      if (!mota) {
        mota = escena.add.image(0, 0, 'polvo').setDepth(2);
        this.motas.push(mota);
      }
      const lado = i === 0 ? -1 : i === 1 ? 1 : 0;
      const x = Math.round(pies.x + atras.x * 3 + lado * 3);
      const y = Math.round(pies.y - 1 + atras.y * 2);
      mota.setPosition(x, y).setAlpha(0.8).setVisible(true);
      escena.tweens.add({
        targets: mota,
        x: x + lado * 2 + atras.x * 2,
        y: y - 2 - (i === 2 ? 1 : 0),
        alpha: 0,
        duration: M.duracionPolvo,
        onComplete: () => mota.setVisible(false),
      });
    }
  }
}

const TOTAL_FRENAR = M.duracionFrenar.reduce((a, b) => a + b, 0);

// Cuadro con la cabeza vuelta hacia un punto (dx, dy desde los pies), o null si ya lo mira
function nombreMirada(direccion, dx, dy) {
  if (direccion === 'abajo' || direccion === 'arriba') {
    const delante = direccion === 'abajo' ? dy > 0 : dy < 0;
    if (delante && Math.abs(dx) < Math.abs(dy) * 0.6) return null;
    return `mirar_${direccion}_${dx > 0 ? 'derecha' : 'izquierda'}`;
  }
  const detras = direccion === 'derecha' ? dx < -6 : dx > 6;
  return detras ? `mirar_${direccion}_atras` : null;
}

// Nombre del cuadro intermedio al girar de una dirección a otra
function nombreGiro(desde, hacia) {
  const vertical = (d) => d === 'abajo' || d === 'arriba';
  if (vertical(desde) && !vertical(hacia)) return `giro_${desde}_${hacia}`;
  if (!vertical(desde) && vertical(hacia)) return `giro_${hacia}_${desde}`;
  // Media vuelta: de lado a lado se pasa por delante; de arriba a abajo, por un lado
  if (!vertical(desde)) return `giro_abajo_${hacia}`;
  return `giro_${hacia}_derecha`;
}
