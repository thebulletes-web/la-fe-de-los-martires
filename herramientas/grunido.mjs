// Genera assets/sonidos/tigre_grunido.wav: el gruñido bajo del Tigre cuando el
// Pacbel corre o hace el impulso cerca de él. No es un rugido: es un aviso grave y
// contenido, de algo más de un segundo, que sube y se apaga.
//
//   node herramientas/grunido.mjs
//
// Se arma desde cero: una vibración grave (unos 55 Hz) que tiembla de forma
// irregular, como una garganta, más un soplo de aire áspero. Mismo resultado cada
// vez (números al azar con semilla fija).

import fs from 'node:fs';

const TASA = 44100;
const SEGUNDOS = 1.6;
const N = Math.round(TASA * SEGUNDOS);
const SALIDA = new URL('../assets/sonidos/tigre_grunido.wav', import.meta.url);

let semilla = 20261212;
const azar = () => ((semilla = (semilla * 1664525 + 1013904223) >>> 0) / 4294967296);

function pasaBajos(datos, corte) {
  const a = 1 - Math.exp(-2 * Math.PI * corte / TASA);
  let y = 0;
  return datos.map((v) => (y += a * (v - y)));
}

const s = new Float32Array(N);
// Envolvente: entra en 0,25 s, se sostiene y se apaga despacio
const envolvente = (t) => Math.min(1, t / 0.25) * Math.min(1, (SEGUNDOS - t) / 0.7) ** 1.4;

// 1) Garganta: una onda de pulsos graves cuya altura tiembla (aspereza)
let fase = 0;
let temblor = 0;
for (let i = 0; i < N; i++) {
  const t = i / TASA;
  if (i % 200 === 0) temblor = (azar() - 0.5) * 0.22;
  const frecuencia = 52 + 6 * Math.sin(t * 3.1) + 52 * temblor;
  fase += frecuencia / TASA;
  const pulso = Math.pow(Math.abs(Math.sin(Math.PI * fase)), 6) * 2 - 0.35;   // golpes cortos: suena a garganta
  s[i] = pulso * envolvente(t);
}
// 2) Aire áspero: ruido grave que late con la garganta
const ruido = pasaBajos(new Float32Array(N).map(() => azar() * 2 - 1), 420);
for (let i = 0; i < N; i++) {
  const t = i / TASA;
  s[i] += ruido[i] * 2.2 * envolvente(t) * (0.6 + 0.4 * Math.abs(Math.sin(Math.PI * 52 * t)));
}
// 3) Quitar los agudos (que sea un sonido de pecho) y normalizar
const suave = pasaBajos(pasaBajos(s, 900), 900);
let pico = 0;
for (const v of suave) pico = Math.max(pico, Math.abs(v));
for (let i = 0; i < N; i++) suave[i] *= 0.8 / pico;

// WAV mono de 16 bits
const b = Buffer.alloc(44 + N * 2);
b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVEfmt ', 8);
b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
b.writeUInt32LE(TASA, 24); b.writeUInt32LE(TASA * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
b.write('data', 36); b.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, suave[i])) * 32767), 44 + i * 2);
fs.writeFileSync(SALIDA, b);
console.log(`Listo: ${SALIDA.pathname} (${SEGUNDOS} s)`);
