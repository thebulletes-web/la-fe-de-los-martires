import { AMBIENTE } from '../data/ambiente.js';
import { SILENCIO } from '../data/silencio.js';
import { FRASES_SILENCIO } from '../data/textos/silencio.js';
import { guardarPartida, estado } from './estado.js';
import { TextoPixel } from './fuente.js';
import { PROFUNDIDAD } from './escenario.js';

const limitar = (valor, minimo = 0, maximo = 1) => Math.max(minimo, Math.min(maximo, valor));
const mezclar = (a, b, t) => a + (b - a) * t;

function fragmentar(frase) {
  const letras = Array.from(frase);
  const partes = [];
  for (let i = 0; i < letras.length; i += 6) {
    const texto = letras.slice(i, i + 6).join('').trim();
    if (texto) partes.push(texto);
  }
  return partes;
}

export class Silencio {
  constructor(escena, { escenario, pacbel, ambiente, sonido, particulas, luces, cambiarAmbiente }) {
    this.escena = escena;
    this.escenario = escenario;
    this.pacbel = pacbel;
    this.ambiente = ambiente;
    this.sonido = sonido;
    this.particulas = particulas;
    this.luces = luces;
    this.cambiarAmbiente = cambiarAmbiente;
    this.valor = limitar(Number(estado.variables.silencio) || 0);
    this.ultimoValorGuardado = this.valor;
    this.ultimoGuardado = 0;
    this.ultimoEfectivo = -1;
    this.ultimoX = pacbel.x;
    this.impulsoEsperanza = 0;
    this.floresComidas = new Set();
    this.iniciado = false;
    this.detenido = false;
    this.crearLetras();
  }

  crearLetras() {
    const frases = FRASES_SILENCIO.flatMap(fragmentar);
    const inicio = this.escenario.inicioColina?.x ?? 0;
    const fin = this.escenario.cimaColina?.x ?? this.escenario.anchoPx;
    const distancia = Math.max(1, fin - inicio);
    this.letras = frases.map((texto, i) => {
      const x = inicio + (distancia * (i + 1)) / (frases.length + 1);
      const suelo = this.escenario.superficieDebajo(x, 0);
      const imagen = new TextoPixel(this.escena, x, suelo - 34 - (i % 3) * 13, texto, {
        color: i % 2 ? 0xb9c8d6 : 0xd5d9dc,
        origenX: 0.5,
      }).setDepth(PROFUNDIDAD.decorados + 0.5).setAlpha(0).setVisible(false);
      return { imagen, x, y: imagen.y, orden: (i + 1) / (frases.length + 1), fase: i * 1.7 };
    });
  }

  actualizar(dt, tiempo) {
    if (this.detenido || !this.escenario.colinaAbierta) return;
    const inicio = this.escenario.inicioColina?.x;
    const fin = this.escenario.cimaColina?.x;
    if (inicio == null || fin == null) return;

    if (this.pacbel.x >= inicio) this.iniciado = true;
    const avanceX = this.iniciado ? Math.max(0, this.pacbel.x - Math.max(this.ultimoX, inicio)) : 0;
    this.ultimoX = this.pacbel.x;
    if (avanceX > 0) {
      this.valor = limitar(this.valor + (avanceX / Math.max(1, fin - inicio)) * SILENCIO.aumentoPorAvance);
      estado.variables.silencio = this.valor;
    }

    this.impulsoEsperanza = Math.max(0, this.impulsoEsperanza - dt / SILENCIO.flor.duracion);
    const efectivo = limitar(this.valor - this.impulsoEsperanza * SILENCIO.flor.impulso);
    this.aplicar(efectivo);

    if (this.iniciado) this.comprobarFlores();
    this.moverLetras(tiempo, efectivo, fin - inicio);

    this.ultimoGuardado += dt;
    if (this.ultimoGuardado >= 700 && this.valor !== this.ultimoValorGuardado) {
      guardarPartida();
      this.ultimoValorGuardado = this.valor;
      this.ultimoGuardado = 0;
    }
  }

  aplicar(valor) {
    const nivel = Math.round(valor * 25) / 25;
    if (nivel === this.ultimoEfectivo) return;
    this.ultimoEfectivo = nivel;

    this.cambiarAmbiente({
      brillo: mezclar(AMBIENTE.noche.brillo, SILENCIO.ambiente.brillo, nivel),
      saturacion: mezclar(AMBIENTE.noche.saturacion, SILENCIO.ambiente.saturacion, nivel),
      tinte: Object.fromEntries(['rojo', 'verde', 'azul'].map((canal) => [
        canal, mezclar(AMBIENTE.noche.tinte[canal], SILENCIO.ambiente.tinte[canal], nivel),
      ])),
    }, SILENCIO.transicionAmbiente);
    this.sonido.aplicarSilencio(nivel);
    this.particulas.aplicarSilencio(nivel);
    this.luces.aplicarSilencio(nivel);
    this.pacbel.nivelSilencio = nivel;
    this.pacbel.factorSilencio = mezclar(1, SILENCIO.velocidadMinima, nivel);
  }

  comprobarFlores() {
    const pies = this.pacbel.pies;
    for (const flor of this.escenario.decorados) {
      if (flor.letra !== 'f' || flor.x < this.escenario.inicioColina.x) continue;
      const clave = `${flor.col}:${flor.fila}`;
      if (this.floresComidas.has(clave)) continue;
      if (Math.abs(pies.x - flor.x) > 11 || Math.abs(pies.y - flor.y) > 24) continue;

      this.floresComidas.add(clave);
      flor.imagen?.setAlpha(0.35);
      this.valor = limitar(this.valor - SILENCIO.flor.baja);
      estado.variables.silencio = this.valor;
      estado.variables.esperanza += SILENCIO.flor.esperanza;
      this.impulsoEsperanza = 1;
      this.ultimoValorGuardado = this.valor;
      this.ultimoGuardado = 0;
      guardarPartida();
      this.luces.consumirFlor(flor.x, flor.y);
      this.ultimoEfectivo = -1;
      this.aplicar(limitar(this.valor - SILENCIO.flor.impulso));
      break;
    }
  }

  moverLetras(tiempo, valor, distancia) {
    const umbral = SILENCIO.letras.empiezan;
    const fuerza = limitar((valor - umbral) / Math.max(0.01, 1 - umbral));
    const avance = limitar((this.pacbel.x - this.escenario.inicioColina.x) / Math.max(1, distancia));
    for (const letra of this.letras) {
      const desplegada = limitar((avance - letra.orden + 0.18) / 0.18) * fuerza;
      if (desplegada < 0.03) {
        letra.imagen.setVisible(false);
        continue;
      }
      const fase = tiempo / 1000 + letra.fase;
      letra.imagen.setPosition(
        Math.round(letra.x + Math.sin(fase * 0.4) * 7),
        Math.round(letra.y + Math.sin(fase * 0.55) * 5 + Math.max(0, avance - letra.orden) * 16),
      );
      letra.imagen.setAlpha(SILENCIO.letras.opacidad * desplegada).setVisible(true);
    }
  }

  liberar() {
    this.detenido = true;
    this.valor = 0;
    estado.variables.silencio = 0;
    this.impulsoEsperanza = 0;
    this.aplicar(0);
    this.cambiarAmbiente(AMBIENTE.noche, SILENCIO.cima.transicionRegreso);
    this.pacbel.factorSilencio = 1;
    this.pacbel.nivelSilencio = 0;
    guardarPartida();
    for (const letra of this.letras) letra.imagen.destroy();
  }
}
