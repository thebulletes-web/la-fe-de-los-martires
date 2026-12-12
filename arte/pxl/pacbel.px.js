// El Pacbel visto de lado, mirando al Este (el juego lo voltea para el Oeste).
//
// Es el más viejo y sabio de los Pacbel: piel blanquísima, ojos grandes, nariz
// menuda, barba larga gris plateada, capucha harapienta gris y manto largo.
//
// Cada cuadro se dibuja con la función pacbel(c, pose): la pose dice dónde están
// los pies, cuánto se agacha o se inclina, y cómo van el manto, la barba y la
// capucha. Las animaciones (al final) son listas de poses.
//
// Para retocarlo: cambia los números de una pose o de la función, y ejecuta
//   node herramientas/arte.mjs pacbel
// Las vistas ampliadas quedan en arte/pxl/out/_preview/ (pacbel_caminar.png…).
//
// Cuadro: 32×36 (más 1 píxel de contorno por lado: 34×38). Los pies tocan la
// fila 35 (36 con contorno); el centro del cuerpo es la columna 15 (16).

include("_paleta.px.js")
limpiarAlDibujar("k")   // funde los píxeles sueltos (ver herramientas/arte.mjs)

const ANCHO = 32, ALTO = 36
const AX = 15        // columna central del cuerpo
const SUELO = 35     // fila donde apoyan los pies
const BAJO = 32      // fila del borde del manto

// Pose por defecto: de pie, quieto
const BASE = {
  bob: 0,           // cuánto baja el cuerpo (negativo: sube)
  inclina: 0,       // cuánto adelanta la cabeza respecto a los pies (correr, impulso)
  pies: [{ x: -2, y: 0 }, { x: 2, y: 0 }],   // [trasero, delantero]: x desde el centro, y = altura sobre el suelo
  piernasArriba: 0, // las piernas se recogen bajo el manto (salto)
  vuelo: 0,         // cuánto se abre el manto hacia atrás
  alza: 0,          // cuánto sube la punta trasera del manto
  ola: 0,           // fase de los jirones del borde (0, 1, 2)
  bordeDelante: 0,  // el borde delantero del manto se adelanta (frenar) o se recoge
  barba: 0,         // la punta de la barba se desplaza (negativo: hacia atrás)
  barbaAlza: 0,     // la barba sube (caída)
  punta: { x: 0, y: 0 },  // punta de la capucha
  ojo: "abierto",   // abierto · cerrado
  cabeza: 1,        // 1 = mira al Este; -1 = mira atrás
  frente: false,    // de frente (cuadro central del giro)
  mano: null,       // { x, y } mano al acomodarse la capucha
  capuchaBaja: 0,   // la capucha baja un píxel al acomodarla
  manto: 0,         // el borde del manto baja (sentado: se extiende sobre el suelo)
  recoge: 0,        // el borde del manto sube (al correr y saltar: se ven más las piernas)
  abre: 0,          // el borde delantero del manto se abre hacia arriba con el paso
  // Brazos: null = dentro del manto. Si no, ángulos en grados de cada brazo
  // (0 = colgando, positivo = hacia delante, 90 = horizontal delante, 180 = arriba)
  // y del codo (cuánto se dobla el antebrazo hacia delante).
  // cerca = el brazo del lado que se ve; lejos = el del otro lado (más oscuro, detrás).
  brazos: null,     // { cerca: [hombro, codo], lejos: [hombro, codo] }
}

// Brazo: manga gris oscura (más que el manto, para que se distinga) y mano blanca.
// Hombro en (hx, hy); brazo de 6 y antebrazo de 5: largos, para que asomen del manto.
function brazo(c, hx, hy, angulo, codo, manga, borde) {
  const rad = (g) => (g * Math.PI) / 180
  const ex = hx + Math.sin(rad(angulo)) * 6, ey = hy + Math.cos(rad(angulo)) * 6
  const mx = ex + Math.sin(rad(angulo + codo)) * 5, my = ey + Math.cos(rad(angulo + codo)) * 5
  const R = Math.round
  c.line(R(hx), R(hy), R(ex), R(ey), borde, 3)
  c.line(R(ex), R(ey), R(mx), R(my), borde, 3)
  c.line(R(hx), R(hy), R(ex), R(ey), manga, 2)
  c.line(R(ex), R(ey), R(mx), R(my), manga, 2)
  // Mano blanca que sale de la manga
  const ux = R(mx + Math.sin(rad(angulo + codo)) * 1.5), uy = R(my + Math.cos(rad(angulo + codo)) * 1.5)
  c.rect(ux - 1, uy - 1, 2, 2, "B")
  c.px(ux, uy, "b")
}

function pacbel(c, pose) {
  const P = { ...BASE, ...pose }
  if (P.frente) return pacbelDeFrente(c, P)
  const b = P.bob
  // Inclinación: todo lo que está por encima del borde del manto se corre hacia delante
  const X = (x, y) => Math.round(x + (P.inclina * (BAJO - y)) / 26)
  const poly = (pts, col) => {
    const q = []
    for (let i = 0; i < pts.length; i += 2) q.push(X(pts[i], pts[i + 1]), pts[i + 1])
    c.poly(q, col)
  }
  const px = (x, y, col) => c.px(X(x, y), y, col)
  const linea = (x0, y0, x1, y1, col) => c.line(X(x0, y0), y0, X(x1, y1), y1, col)

  // ---------- Piernas y pies (debajo de todo) ----------
  const cadera = BAJO - 3 - P.piernasArriba - P.recoge
  P.pies.forEach((pie, i) => {
    const fx = AX + pie.x, fy = SUELO - pie.y - P.piernasArriba
    const col = i === 0 ? "p" : "d"
    // Piernas de 2 píxeles: se leen bajo el manto aunque sea pequeño
    c.line(AX + (i === 0 ? -1 : 1), cadera, fx, fy - 1, col, 2)
    c.hline(fx - 1, fy, 4, col)                 // pie con la punta hacia delante
  })

  // ---------- Brazo lejano (detrás del manto: asoma cuando se separa del cuerpo) ----------
  const hombro = (dx) => [X(AX + dx, 17), 17 + b]
  if (P.brazos) {
    const [hx, hy] = hombro(-2)
    brazo(c, hx, hy, P.brazos.lejos[0], P.brazos.lejos[1], "d", "p")
  }

  // ---------- Manto ----------
  const BJ = BAJO + P.manto - P.recoge
  const v = P.vuelo, a = P.alza
  const atras = AX - 6 - v           // punta trasera del borde
  const delante = AX + 5 + P.bordeDelante
  const yAtras = BJ - a
  const yDelante = BJ - P.abre        // el borde delantero se abre con el paso
  poly([AX - 5, 14 + b, AX + 3, 14 + b, AX + 3, 19 + b, delante, yDelante, AX + 1, BJ, atras, yAtras, AX - 6 - Math.round(v / 2), 24 + b, AX - 7, 18 + b], "m")
  // luz de la luna desde atrás y arriba
  poly([AX - 5, 14 + b, AX - 1, 14 + b, AX - 2, 19 + b, AX - 4, 26 + b, AX - 6 - Math.round(v / 2), 24 + b, AX - 7, 18 + b], "M")
  // sombra delante y abajo
  poly([AX + 2, 19 + b, AX + 3, 19 + b, delante, yDelante, AX + 1, BJ, AX + 1, 25 + b], "h")
  // pliegues
  linea(AX - 1, 21 + b, AX - 2, BJ - 1, "h")
  linea(AX - 3, 16 + b, AX - 1, 24 + b, "h")
  linea(AX - 1, 24 + b, AX + 1, 25 + b, "h")
  linea(AX - 4, 26 + b, Math.round((AX - 4 + atras) / 2), yAtras + Math.round(a / 2) - 1, "h")
  // jirones del borde: dientes que se mueven con la ola
  for (let x = atras + 1; x < delante; x++) {
    if ((x + P.ola) % 3 === 0) {
      const yb = Math.round(BJ - (a * (delante - x)) / Math.max(1, delante - atras))
      c.px(x, yb, "_")
    }
  }

  // ---------- Cabeza (capucha, cara, barba) ----------
  cabeza(c, P, X)

  // ---------- Brazo cercano (por delante de todo) ----------
  if (P.brazos) {
    const [hx, hy] = hombro(0)
    brazo(c, hx, hy, P.brazos.cerca[0], P.brazos.cerca[1], "g", "d")
  }
}

// Capucha y cara, dibujadas a mano (16×13), mirando al Este. La luz viene de atrás y arriba.
sprite("_cabeza", `
  ......gggg......
  ....gghhhhgg....
  ...ghhhhhhhgd...
  ..ghhhhhhhgdB...
  .ghhhhhhhgdBBB..
  ghhhhhhhgdBBBBB.
  ghhhhhhgdBBWoBB.
  ghhhhhhgdBBooBBB
  gghhhhggdBBooBb.
  dgghhgggdbBBBb..
  .dggggggdbbBb...
  ..dddggggdbb....
  ....ddddddd.....`)
sprite("_cabeza_ojos_cerrados", { base: "_cabeza" }, grid(11, 6, "BB\nGG\nBB"))
// De frente (cuadro central del giro)
sprite("_cabeza_frente", `
  ....ggggggg....
  ..gghhhhhhhgg..
  .ghhhhhhhhhhgg.
  ghhhhhhhhhhhggd
  ghhhdddddddggdd
  ghhdBBBBBBBdgdd
  ghdBWoBBBWoBdgd
  ghdBooBBBooBdgd
  ghdBooBbBooBdgd
  dgdbBBBBBBBbdgd
  .ddbbBBBBBbbdd.
  ..dddddddddd...`)

function cabeza(c, P, X) {
  const b = P.bob + P.capuchaBaja
  const d = P.cabeza                       // 1 mira al Este, -1 mira atrás
  const t = P.punta
  const poly = (pts, col) => {
    const q = []
    for (let i = 0; i < pts.length; i += 2) q.push(X(pts[i], pts[i + 1]), pts[i + 1])
    c.poly(q, col)
  }
  // Barba larga (por delante del manto); su punta se mece
  const sw = P.barba, ba = P.barbaAlza
  if (d === 1) {
    poly([AX + 1, 13 + b, AX + 7, 13 + b, AX + 8, 18 + b - ba, AX + 7 + sw, 23 + b - ba * 2, AX + 6 + sw, 28 + b - ba * 3, AX + 5 + sw, 28 + b - ba * 3, AX + 2, 19 + b], "S")
    poly([AX + 1, 15 + b, AX + 4, 15 + b, AX + 5 + sw, 25 + b - ba * 2, AX + 5 + sw, 28 + b - ba * 3, AX + 2, 19 + b], "s")
    c.line(X(AX + 1, 14 + b), 14 + b, X(AX + 4 + sw, 27 + b - ba * 3), 27 + b - ba * 3, "G")
    c.line(X(AX + 6, 16 + b), 16 + b, X(AX + 6 + sw, 22 + b - ba), 22 + b - ba, "s")
  } else {
    poly([AX + 1, 14 + b, AX + 5, 14 + b, AX + 5, 20 + b, AX + 4, 24 + b, AX + 3, 24 + b, AX + 1, 18 + b], "s")
    poly([AX + 2, 14 + b, AX + 4, 14 + b, AX + 4, 19 + b, AX + 3, 20 + b], "S")
  }
  // Punta de la capucha, caída hacia atrás (o hacia delante si mira atrás)
  const tx = (x) => (d === 1 ? x : 2 * (AX + 1) - x)
  // cae por la espalda, sobre el manto
  // (pegada a la espalda: si se separa, de lado parece una oreja o una crin)
  poly([tx(AX - 3), 6 + b, tx(AX - 7), 10 + b, tx(AX - 8 + t.x * d), 17 + b + t.y, tx(AX - 8 + t.x * d), 21 + b + t.y, tx(AX - 6), 19 + b, tx(AX - 5), 14 + b], "g")
  c.line(X(tx(AX - 6), 14), 14 + b, X(tx(AX - 8 + t.x * d), 20), 20 + b + t.y, "d")
  // Capucha y cara
  const nombre = P.ojo === "cerrado" ? "_cabeza_ojos_cerrados" : "_cabeza"
  c.stamp(nombre, X(AX - 7, 10) + (d === 1 ? 0 : -1), 4 + b, d === 1 ? {} : { flip: "x" })
  // Mano que acomoda la capucha
  if (P.mano) {
    const m = P.mano
    c.line(X(AX + 2, 17), 17 + P.bob, X(AX + m.x, m.y), m.y + P.bob, "m")
    c.rect(X(AX + m.x, m.y), m.y + P.bob - 1, 2, 2, "B")
  }
}

// Cuadro central del giro: de frente
function pacbelDeFrente(c, P) {
  const b = P.bob
  P.pies.forEach((pie, i) => {
    const fx = AX + (i === 0 ? -2 : 2)
    c.line(fx, BAJO - 1, fx, SUELO - 1, i === 0 ? "p" : "d")
    c.hline(fx - 1, SUELO, 3, i === 0 ? "p" : "d")
  })
  c.poly([AX - 4, 13 + b, AX + 5, 13 + b, AX + 7 + P.vuelo, BAJO, AX - 6 - P.vuelo, BAJO], "m")
  c.poly([AX - 4, 13 + b, AX - 1, 13 + b, AX - 3, BAJO, AX - 6 - P.vuelo, BAJO], "M")
  c.poly([AX + 3, 16 + b, AX + 5, 13 + b, AX + 7 + P.vuelo, BAJO, AX + 3, BAJO], "h")
  for (let x = AX - 5; x <= AX + 6; x += 3) c.px(x, BAJO, "_")
  // barba al centro
  c.poly([AX - 2, 14 + b, AX + 4, 14 + b, AX + 3, 22 + b, AX + 2, 26 + b, AX, 26 + b, AX - 1, 22 + b], "S")
  c.poly([AX - 2, 14 + b, AX, 14 + b, AX, 24 + b, AX - 1, 22 + b], "s")
  c.stamp("_cabeza_frente", AX - 6, 4 + b)
}

// ---------- Animaciones ----------

const dibujo = (poses, opciones = {}) => ({ w: ANCHO, h: ALTO, frames: poses.length, selout: "k", ...opciones })
const animacion = (nombre, fps, poses) => anim(nombre, dibujo(poses, { fps }), (c) => pacbel(c, poses[c.frame]))

// Reposo: 6 cuadros con respiración; el manto y la barba se mueven apenas
animacion("pacbel_reposo", 6, [0, 0, 1, 1, 1, 0].map((bob, i) => ({
  bob, ola: i < 3 ? 0 : 1, barba: i === 3 || i === 4 ? -1 : 0, punta: { x: 0, y: bob },
})))

// Mira hacia atrás y vuelve
animacion("pacbel_mirar", 6, [
  {}, { punta: { x: 1, y: 0 } }, { cabeza: -1, punta: { x: 0, y: 0 } }, { cabeza: -1, ojo: "cerrado" }, { cabeza: -1 }, { punta: { x: -1, y: 0 } },
])

// Se acomoda la capucha
animacion("pacbel_acomodar", 6, [
  { mano: { x: 4, y: 14 } }, { mano: { x: 5, y: 10 } }, { mano: { x: 5, y: 7 }, capuchaBaja: 1, ojo: "cerrado" },
  { mano: { x: 5, y: 7 }, capuchaBaja: 1, punta: { x: 1, y: 1 } }, { mano: { x: 5, y: 10 }, punta: { x: 0, y: 1 } }, { punta: { x: -1, y: 0 } },
])

// Caminar: 8 cuadros. El pie apoyado retrocede 4 px por cuadro (pasoPorCuadro en data/movimiento.js)
const pieCaminar = { x: [6, 2, -2, -6, -5, -1, 3, 6], y: [0, 0, 0, 0, 1, 2, 2, 1] }
const bobCaminar = [1, 1, 0, 0, 1, 1, 0, 0]
// Los brazos se balancean al revés que las piernas: el brazo cercano va con la pierna lejana
const balanceo = (pieLejano, amplitud, codo) => {
  const g = (pieLejano / 8) * amplitud
  return { cerca: [g, codo + Math.max(0, g) * 0.4], lejos: [-g, codo + Math.max(0, -g) * 0.4] }
}
animacion("pacbel_caminar", 12, bobCaminar.map((bob, i) => {
  const j = (i + 4) % 8
  return {
    bob, inclina: 1, vuelo: 2 + (i % 4 === 1 ? 1 : 0), alza: 1, ola: i % 3, recoge: 1,
    abre: Math.max(0, Math.round(pieCaminar.x[i] / 3)),
    pies: [{ x: pieCaminar.x[j], y: pieCaminar.y[j] }, { x: pieCaminar.x[i], y: pieCaminar.y[i] }],
    brazos: balanceo(pieCaminar.x[j], 55, 15),
    barba: -1, punta: { x: 0, y: bobCaminar[(i + 7) % 8] },
  }
}))

// Correr: 8 cuadros, inclinado hacia delante. El pie apoyado retrocede 6 px por cuadro
const pieCorrer = { x: [8, 2, -4, -8, -5, 0, 5, 9], y: [0, 0, 0, 1, 3, 4, 3, 1] }
const bobCorrer = [1, 0, -1, -1, 1, 0, -1, -1]
// Torso casi erguido (inclinación leve), cabeza sobre los hombros, zancada larga y brazos
// amplios: el delantero adelante y arriba, el otro atrás
animacion("pacbel_correr", 16, bobCorrer.map((bob, i) => {
  const j = (i + 4) % 8
  return {
    bob, inclina: 3, vuelo: 3 + (i % 2), alza: 1 + (i % 4 === 2 ? 1 : 0), ola: i % 3, recoge: 3,
    abre: Math.max(0, Math.round(pieCorrer.x[i] / 2.5)),
    pies: [{ x: pieCorrer.x[j], y: pieCorrer.y[j] }, { x: pieCorrer.x[i], y: pieCorrer.y[i] }],
    brazos: balanceo(pieCorrer.x[j], 100, 35),
    barba: -1, punta: { x: -1 + (i % 2), y: 1 + (i % 2) },
  }
}))

// Salto, por partes: impulso, subida (2), punto alto, caída (2), aterrizaje (2)
// Brazos: al agacharse bajan y van atrás; al subir se levantan; arriba, abiertos para
// equilibrarse; al caer, un poco hacia arriba; al aterrizar bajan con el cuerpo.
animacion("pacbel_salto_impulso", 10, [
  { bob: 2, pies: [{ x: -3, y: 0 }, { x: 3, y: 0 }], vuelo: 1, punta: { x: 0, y: 1 }, brazos: { cerca: [-45, 10], lejos: [-55, 10] } },
])
animacion("pacbel_salto_subida", 10, [
  { bob: -1, inclina: 1, piernasArriba: 1, recoge: 2, pies: [{ x: -4, y: 1 }, { x: 3, y: 3 }], vuelo: 1, alza: -1, barba: -1, punta: { x: 0, y: 2 }, brazos: { cerca: [95, -10], lejos: [-100, 10] } },
  { bob: -1, inclina: 1, piernasArriba: 1, recoge: 2, pies: [{ x: -3, y: 2 }, { x: 3, y: 4 }], vuelo: 2, alza: 0, ola: 1, barba: -1, punta: { x: 0, y: 1 }, brazos: { cerca: [105, -10], lejos: [-110, 10] } },
])
animacion("pacbel_salto_alto", 10, [
  { piernasArriba: 1, recoge: 3, pies: [{ x: -4, y: 2 }, { x: 4, y: 4 }], vuelo: 3, alza: 2, ola: 2, punta: { x: 0, y: 0 }, brazos: { cerca: [100, 0], lejos: [-105, 0] } },
])
animacion("pacbel_salto_caida", 10, [
  { piernasArriba: 1, recoge: 2, pies: [{ x: -3, y: 1 }, { x: 4, y: 2 }], vuelo: 3, alza: 3, ola: 0, barbaAlza: 1, punta: { x: 0, y: -1 }, brazos: { cerca: [118, -5], lejos: [-120, 5] } },
  { piernasArriba: 1, recoge: 2, pies: [{ x: -3, y: 0 }, { x: 3, y: 1 }], vuelo: 4, alza: 4, ola: 1, barbaAlza: 1, punta: { x: 0, y: -1 }, brazos: { cerca: [125, -5], lejos: [-125, 5] } },
])
animacion("pacbel_salto_aterrizaje", 12, [
  { bob: 3, pies: [{ x: -4, y: 0 }, { x: 4, y: 0 }], vuelo: 3, alza: 1, ola: 2, punta: { x: 0, y: 2 }, brazos: { cerca: [45, 15], lejos: [-40, 5] } },
  { bob: 1, pies: [{ x: -3, y: 0 }, { x: 3, y: 0 }], vuelo: 1, alza: 0, ola: 0, punta: { x: 0, y: 1 }, brazos: { cerca: [12, 10], lejos: [-10, 5] } },
])
// Arranque de P4d: 2 o 3 cuadros de impulso antes de ganar velocidad.
animacion("pacbel_arrancar", 12, [
  { bob: 1, inclina: 1, pies: [{ x: -3, y: 0 }, { x: 3, y: 0 }], vuelo: 1, punta: { x: 0, y: 1 }, brazos: { cerca: [-20, 5], lejos: [15, 5] } },
  { bob: 0, inclina: 2, pies: [{ x: -5, y: 1 }, { x: 4, y: 0 }], vuelo: 2, alza: 1, punta: { x: -1, y: 1 }, brazos: { cerca: [-45, 10], lejos: [35, 10] } },
  { bob: 0, inclina: 3, pies: [{ x: -6, y: 1 }, { x: 5, y: 1 }], vuelo: 3, alza: 1, punta: { x: -1, y: 0 }, brazos: { cerca: [-55, 10], lejos: [45, 10] } },
])
// Aterrizaje ligero y pesado, con distinta duración de flexión.
animacion("pacbel_salto_aterrizaje_ligero", 12, [
  { bob: 2, pies: [{ x: -3, y: 0 }, { x: 3, y: 0 }], vuelo: 2, punta: { x: 0, y: 1 }, brazos: { cerca: [35, 10], lejos: [-30, 5] } },
  { bob: 1, pies: [{ x: -2, y: 0 }, { x: 2, y: 0 }], vuelo: 1, punta: { x: 0, y: 0 }, brazos: { cerca: [10, 8], lejos: [-10, 5] } },
])
animacion("pacbel_salto_aterrizaje_pesado", 12, [
  { bob: 4, piernasArriba: 1, recoge: 2, pies: [{ x: -5, y: 0 }, { x: 5, y: 0 }], vuelo: 4, alza: 2, punta: { x: 0, y: 2 }, brazos: { cerca: [55, 15], lejos: [-50, 10] } },
  { bob: 3, piernasArriba: 1, recoge: 1, pies: [{ x: -4, y: 0 }, { x: 4, y: 0 }], vuelo: 3, punta: { x: 0, y: 1 }, brazos: { cerca: [35, 12], lejos: [-35, 8] } },
])

// Impulso: 3 cuadros, el manto estirado hacia atrás (las siluetas las pone el juego)
// Brazos hacia atrás y el cuerpo estirado hacia delante
animacion("pacbel_impulso", 12, [
  { inclina: 5, bob: 1, recoge: 2, pies: [{ x: -7, y: 1 }, { x: 4, y: 1 }], vuelo: 6, alza: 4, ola: 0, barba: -2, punta: { x: -2, y: 0 }, brazos: { cerca: [-70, -10], lejos: [-85, -10] } },
  { inclina: 6, bob: 1, recoge: 2, pies: [{ x: -8, y: 2 }, { x: 3, y: 2 }], vuelo: 7, alza: 5, ola: 1, barba: -3, punta: { x: -2, y: -1 }, brazos: { cerca: [-80, -10], lejos: [-95, -10] } },
  { inclina: 4, bob: 1, recoge: 2, pies: [{ x: -6, y: 1 }, { x: 4, y: 1 }], vuelo: 5, alza: 4, ola: 2, barba: -2, punta: { x: -2, y: 0 }, brazos: { cerca: [-65, -10], lejos: [-80, -10] } },
])

// Girar: de lado, de frente, de lado (el juego voltea la imagen en el cuadro central)
animacion("pacbel_girar", 14, [
  { bob: 1, vuelo: 2, alza: 1, barba: -1, punta: { x: 1, y: 0 } },
  { frente: true, bob: 1, vuelo: 1 },
  { bob: 0, vuelo: 3, alza: 2, ola: 1, bordeDelante: -1, barba: 1, punta: { x: -2, y: 1 } },
])

// Frenar: se echa atrás con el pie delante; el manto y la barba siguen hacia delante y se asientan
animacion("pacbel_frenar", 12, [
  { inclina: -2, bob: 1, pies: [{ x: -2, y: 0 }, { x: 6, y: 0 }], vuelo: 0, bordeDelante: 3, alza: 0, ola: 0, barba: 2, punta: { x: 2, y: 1 } },
  { inclina: -1, bob: 1, pies: [{ x: -2, y: 0 }, { x: 5, y: 0 }], vuelo: 0, bordeDelante: 2, ola: 1, barba: 1, punta: { x: 2, y: 0 } },
  { inclina: 0, bob: 0, pies: [{ x: -2, y: 0 }, { x: 4, y: 0 }], vuelo: 1, bordeDelante: 1, ola: 2, barba: 1, punta: { x: 1, y: 0 } },
  { bob: 0, pies: [{ x: -2, y: 0 }, { x: 3, y: 0 }], vuelo: 0, bordeDelante: 0, ola: 0, barba: 0, punta: { x: 0, y: 0 } },
])

// Sentarse (3 cuadros) y sentado (4, respirando): baja el cuerpo y el manto se
// extiende sobre la hierba; asoma la punta de un pie. Se sienta frente al Tigre.
const SENTADO = (bob, manto, extra = {}) => ({ bob, manto, pies: [{ x: 6, y: 0 }], vuelo: 2 + manto, bordeDelante: 3 + manto, ola: 0, ...extra })
animacion("pacbel_sentarse", 8, [
  { bob: 2, manto: 0, pies: [{ x: -1, y: 0 }, { x: 4, y: 0 }], vuelo: 1, bordeDelante: 1, barba: -1, punta: { x: 0, y: 1 } },
  SENTADO(5, 1, { barba: -1, punta: { x: 1, y: 1 }, ola: 1 }),
  SENTADO(7, 2, { punta: { x: 1, y: 0 }, ola: 2 }),
])
animacion("pacbel_sentado", 3, [
  SENTADO(7, 3), SENTADO(7, 3), SENTADO(8, 3, { barba: 0, punta: { x: 0, y: 1 } }), SENTADO(8, 3, { ojo: "cerrado" }),
])

// Se derrumba de rodillas y se recoge sobre la hierba, al llegar a la cima.
const derrumbe = [
  SENTADO(1, 0, { barba: -1 }),
  SENTADO(4, 1, { barbaAlza: 1, punta: { x: -1, y: 1 } }),
  SENTADO(6, 2, { ojo: "cerrado", barbaAlza: 1 }),
  SENTADO(8, 3, { ojo: "cerrado", barbaAlza: 2 }),
]
anim("pacbel_derrumbe", dibujo(derrumbe, { fps: 4 }), (c) => pacbel(c, derrumbe[c.frame]),
  frame(), frame(), frame(), frame())
animacion("pacbel_alzado", 5, [
  { bob: 5, piernasArriba: 2, recoge: 2, pies: [{ x: -4, y: 2 }, { x: 4, y: 3 }], vuelo: 3, brazos: { cerca: [95, 10], lejos: [-100, 10] }, punta: { x: 0, y: 1 } },
  { bob: 3, piernasArriba: 2, recoge: 1, pies: [{ x: -4, y: 2 }, { x: 4, y: 3 }], vuelo: 2, brazos: { cerca: [80, 5], lejos: [-85, 5] }, punta: { x: 0, y: 0 } },
  { bob: 1, piernasArriba: 1, pies: [{ x: -3, y: 1 }, { x: 3, y: 2 }], vuelo: 1, brazos: { cerca: [45, 0], lejos: [-50, 0] } },
])

// Hoja con todo, para el juego (assets/sprites/pacbel.png y .json)
sheet("pacbel", ["pacbel_*"], { pad: 1 })
