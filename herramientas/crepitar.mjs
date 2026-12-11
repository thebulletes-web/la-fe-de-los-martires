// Genera assets/sonidos/fuego_crepitar.wav: el crepitar suave de una fogata, en bucle.
//
//   node herramientas/crepitar.mjs
//
// Los fuegos del paquete Ninja Adventure son golpes cortos (de 0,6 a 1,25 s), así que
// este se arma desde cero: un soplo de aire tenue y chasquidos pequeños de madera.
// Sin graves. Todo se escribe "en círculo" (lo que se pasa del final vuelve al
// principio), así que el bucle empalma sin cortes ni chasquidos.
// Mismo resultado cada vez (números al azar con semilla fija).

import fs from 'node:fs';

const TASA = 44100;
const SEGUNDOS = 8;
const N = TASA * SEGUNDOS;
const SALIDA = new URL('../assets/sonidos/fuego_crepitar.wav', import.meta.url);

let semilla = 20261211;
const azar = () => ((semilla = (semilla * 1664525 + 1013904223) >>> 0) / 4294967296);

const s = new Float32Array(N);

// Filtro de un polo, aplicado dos vueltas para que el estado empalme en círculo
function pasaBajos(datos, corte) {
  const a = 1 - Math.exp(-2 * Math.PI * corte / TASA);
  let y = 0;
  const salida = new Float32Array(datos.length);
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    for (let i = 0; i < datos.length; i++) { y += a * (datos[i] - y); salida[i] = y; }
  }
  return salida;
}

// 1) Soplo de aire: ruido entre ~500 y ~3000 Hz que respira despacio
const ruido = new Float32Array(N).map(() => azar() * 2 - 1);
const alto = pasaBajos(ruido, 3000);
const bajo = pasaBajos(ruido, 500);
for (let i = 0; i < N; i++) {
  const t = i / N;
  const respiro = 0.75 + 0.25 * Math.sin(2 * Math.PI * 3 * t) * Math.sin(2 * Math.PI * 5 * t + 1);
  s[i] = (alto[i] - bajo[i]) * 0.09 * respiro;
}

// 2) Chasquidos: ráfagas muy breves de ruido agudo, a veces en grupitos
function chasquido(centro, fuerza, duracion, brillo) {
  const largo = Math.round(duracion * TASA);
  let previo = 0;
  for (let k = 0; k < largo; k++) {
    const env = Math.exp(-k / (largo / 5)) * Math.min(1, k / 12);
    const blanco = azar() * 2 - 1;
    const agudo = blanco - previo * brillo;   // resta lo grave
    previo = blanco;
    s[(centro + k) % N] += agudo * env * fuerza;
  }
}
let t = 0;
while (t < SEGUNDOS) {
  t += 0.05 + azar() ** 2 * 0.35;
  const centro = Math.floor(t * TASA) % N;
  const grande = azar() < 0.12;
  chasquido(centro, grande ? 0.32 : 0.08 + azar() * 0.12, grande ? 0.012 : 0.003 + azar() * 0.004, 0.6 + azar() * 0.35);
  if (azar() < 0.3) {
    const extra = 1 + Math.floor(azar() * 3);
    for (let e = 0; e < extra; e++) chasquido((centro + Math.floor((0.008 + azar() * 0.03) * TASA)) % N, 0.05 + azar() * 0.07, 0.003, 0.8);
  }
}

// 3) Quitar cualquier resto de graves (por debajo de ~180 Hz) y normalizar
const graves = pasaBajos(s, 180);
let pico = 0;
for (let i = 0; i < N; i++) { s[i] -= graves[i]; pico = Math.max(pico, Math.abs(s[i])); }
for (let i = 0; i < N; i++) s[i] *= 0.7 / pico;

// WAV mono de 16 bits
const b = Buffer.alloc(44 + N * 2);
b.write('RIFF', 0); b.writeUInt32LE(36 + N * 2, 4); b.write('WAVEfmt ', 8);
b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
b.writeUInt32LE(TASA, 24); b.writeUInt32LE(TASA * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
b.write('data', 36); b.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(s[i] * 32767), 44 + i * 2);
fs.writeFileSync(SALIDA, b);
console.log(`Escrito ${SALIDA.pathname} (${SEGUNDOS} s)`);
