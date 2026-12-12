// El Tigre, visto de lado, mirando a la derecha (el juego lo voltea cuando mira a
// la izquierda). Enorme y solemne: sentado mide unos 56 px de alto; de pie, unos
// 90 de largo por 56 de alto sin la cola. La cabeza del Pacbel le llega al pecho.
//
// Todo se dibuja con una sola función, tigre(c, pose): cada pose dice dónde están
// la cadera, el hombro, la cabeza y las cuatro patas, y cómo van la cola y el fuego.
// Las animaciones (al final) son listas de poses; levantarse es una mezcla entre la
// pose sentada y la de pie.
//
// Todos los cuadros miden 128×64 (130×66 con el contorno) y comparten el mismo
// origen: los pies apoyan en la fila 63. Sentado, el Tigre se arma con capas que el
// juego pone una encima de otra (cola, cuerpo, melena, cabeza), para que la cabeza
// pueda girarse y el fuego arder por su cuenta. De pie y caminando, cada cuadro va
// completo.
//
// Colores (data/paleta.js): pelaje @ $ % & + (de oscuro a claro), fuego q r R O Y,
// colmillos c C. Luz de luna desde arriba a la izquierda; el fuego de la melena
// calienta el pelaje que tiene cerca.
//
// Para volver a dibujar: node herramientas/arte.mjs tigre

include("_paleta.px.js")
limpiarAlDibujar("k")   // funde los píxeles sueltos (ver herramientas/arte.mjs)

const ANCHO = 128, ALTO = 64
const SUELO = 63
const PELO = "$%&+"          // colores del cuerpo (sin las rayas)

// ---------- Ayudas ----------

const mezcla = (a, b, t) => {
  if (typeof a === "number") return a + (b - a) * t
  if (Array.isArray(a)) return a.map((v, i) => mezcla(v, b[i], t))
  if (a && typeof a === "object") { const o = {}; for (const k in a) o[k] = k in b ? mezcla(a[k], b[k], t) : a[k]; return o }
  return t < 0.5 ? a : b
}
const R = Math.round

// Pinta solo encima de ciertos colores
function sobre(c, x, y, col, donde) { if (c.is(x, y, donde)) c.px(x, y, col) }
function trazo(c, x0, y0, x1, y1, col, donde) {
  x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1)
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1
  let e = dx + dy
  for (;;) {
    sobre(c, x0, y0, col, donde)
    if (x0 === x1 && y0 === y1) break
    const e2 = 2 * e
    if (e2 >= dy) { e += dy; x0 += sx }
    if (e2 <= dx) { e += dx; y0 += sy }
  }
}

// Sombrea una zona del pelaje: luz arriba (borde de arriba de cada columna), sombra abajo
function sombrear(c, x0, x1, parteSombra = 0.42) {
  for (let x = Math.max(0, x0); x <= Math.min(ANCHO - 1, x1); x++) {
    let arriba = -1, abajo = -1
    for (let y = 0; y < ALTO; y++) if (c.is(x, y, PELO)) { if (arriba < 0) arriba = y; abajo = y }
    if (arriba < 0) continue
    const alto = abajo - arriba + 1
    for (let y = arriba; y <= abajo; y++) {
      if (!c.is(x, y, PELO)) continue
      if (y - arriba < 1) c.px(x, y, "&")
      else if (abajo - y < alto * parteSombra) c.px(x, y, "$")
    }
  }
}

// ---------- Poses ----------

// Sentado, mirando a la derecha
const SENTADO = {
  cadera: [40, 50], muslo: [15, 13],
  hombro: [64, 31], grosor: 19,
  pecho: [70, 36, 9, 12],
  cabeza: [79, 19],
  // patas: [raíz, rodilla, pie]; las dos primeras son las de atrás (lejos, cerca)
  patas: [
    [[37, 54], [44, 59], [50, 61]],
    [[44, 54], [52, 59], [58, 61]],
    [[64, 40], [65, 52], [66, 61]],
    [[71, 40], [72, 52], [73, 61]],
  ],
  cola: { base: [27, 60], tipo: "suelo" },
}

// De pie, mirando a la derecha
const DE_PIE = {
  cadera: [38, 32], muslo: [13, 13],
  hombro: [82, 31], grosor: 22,
  pecho: [87, 35, 8, 10],
  cabeza: [103, 21],
  patas: [
    [[33, 40], [27, 51], [29, 61]],
    [[41, 40], [35, 51], [37, 61]],
    [[78, 38], [79, 50], [79, 61]],
    [[85, 38], [86, 50], [86, 61]],
  ],
  cola: { base: [26, 26], tipo: "cuelga" },
}

// ---------- Partes ----------

function pata(c, [raiz, rodilla, pie], lejos) {
  const col = lejos ? "$" : "%"
  if (!lejos) {
    // borde oscuro de 1 px: separa la pata de cerca del cuerpo
    c.line(R(raiz[0]), R(raiz[1]) + 3, R(rodilla[0]), R(rodilla[1]), "@", 9)
    c.line(R(rodilla[0]), R(rodilla[1]), R(pie[0]), R(pie[1]) - 1, "@", 6)
  }
  c.line(R(raiz[0]), R(raiz[1]), R(rodilla[0]), R(rodilla[1]), col, 7)
  c.line(R(rodilla[0]), R(rodilla[1]), R(pie[0]), R(pie[1]) - 1, col, 4)
  // zarpa: ancha y pesada, con los dedos hacia delante
  c.ellipse(R(pie[0]) + 2, R(pie[1]), 4, 2, col)
  if (!lejos) { c.px(R(pie[0]) + 3, R(pie[1]) + 1, "@"); c.px(R(pie[0]) + 5, R(pie[1]) + 1, "@") }
  if (!lejos) {
    c.hline(R(pie[0]) - 1, R(pie[1]) - 2, 3, "&")
    // dos rayas cortas en la pata
    for (const t of [0.3, 0.6]) {
      const x = mezcla(raiz[0], rodilla[0], t), y = mezcla(raiz[1], rodilla[1], t)
      trazo(c, x - 2, y, x + 1, y + 1, "@", "%&")
    }
  }
}

function cola(c, P, fase) {
  const [bx, by] = P.cola.base
  let puntos
  if (P.cola.tipo === "suelo") {
    // tendida en el suelo hacia atrás; la punta se levanta y se curva
    const alza = Math.sin(fase * Math.PI * 2) * 3 + (fase > 0 ? 2 : 0)
    puntos = [[bx, by], [bx - 9, by + 1], [bx - 17, by + 1], [bx - 23, by - 1 - alza * 0.5], [bx - 25 + Math.sin(fase * 6.28) * 2, by - 5 - alza]]
  } else {
    // cuelga desde la grupa en un arco y la punta se curva hacia fuera
    const v = Math.sin(fase * Math.PI * 2) * 2
    puntos = [[bx, by], [bx - 7, by + 6], [bx - 11 + v * 0.4, by + 15], [bx - 11 + v, by + 23], [bx - 15 + v, by + 28]]
  }
  for (let i = 0; i < puntos.length - 1; i++) {
    const [x0, y0] = puntos[i], [x1, y1] = puntos[i + 1]
    c.line(R(x0), R(y0), R(x1), R(y1), i < 3 ? "%" : "$", i < 2 ? 5 : 4)
  }
  // anillos oscuros y punta negra
  for (let i = 1; i < puntos.length - 1; i++) {
    const [x0, y0] = puntos[i], [x1, y1] = puntos[i + 1]
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = y1 - y0, dy = -(x1 - x0), n = Math.hypot(dx, dy) || 1
    trazo(c, mx - (dx / n) * 3, my - (dy / n) * 3, mx + (dx / n) * 3, my + (dy / n) * 3, "@", "%$&")
  }
  const [tx, ty] = puntos[puntos.length - 1]
  c.ellipse(R(tx), R(ty), 2, 2, "@")
}

function cuerpo(c, P) {
  const [hx, hy] = P.cadera, [sx, sy] = P.hombro
  // patas de lejos (detrás del cuerpo)
  pata(c, P.patas[0], true)
  pata(c, P.patas[2], true)
  // tronco: del anca al hombro, con el pecho delante y el anca redonda
  c.line(R(hx), R(hy), R(sx), R(sy), "%", R(P.grosor * 0.8))
  // caja del pecho honda bajo el hombro; la cintura se estrecha hacia el anca
  c.ellipse(R(mezcla(sx, hx, 0.18)), R(mezcla(sy, hy, 0.18) + P.grosor * 0.12), R(P.grosor * 0.62), R(P.grosor * 0.6), "%")
  c.ellipse(R(mezcla(sx, hx, 0.5)), R(mezcla(sy, hy, 0.5) + P.grosor * 0.05), R(P.grosor * 0.5), R(P.grosor * 0.42), "%")
  c.ellipse(R(P.pecho[0]), R(P.pecho[1]), R(P.pecho[2]), R(P.pecho[3]), "%")
  c.ellipse(R(hx), R(hy), R(P.muslo[0]), R(P.muslo[1]), "%")
  // omóplato: marca cada pisada al caminar
  c.ellipse(R(sx + 1), R(sy - P.grosor / 2 + 2 - (P.omoplato || 0)), 6, 4, "%")
  sombrear(c, 0, ANCHO - 1)
  // rayas del lomo: de arriba hacia abajo, algo inclinadas
  const largo = Math.hypot(sx - hx, sy - hy)
  for (let d = 6; d < largo - 2; d += 5) {
    const t = d / largo, x = mezcla(hx, sx, t), y = mezcla(hy, sy, t)
    const nx = (sy - hy) / largo, ny = -(sx - hx) / largo   // normal hacia arriba
    const arriba = [x + nx * P.grosor * 0.55, y + ny * P.grosor * 0.55]
    const fondo = 0.1 + ((d * 7) % 5) / 14
    trazo(c, arriba[0], arriba[1], x + nx * P.grosor * fondo + 2, y + ny * P.grosor * fondo, "@", "$%&")
  }
  // rayas curvas en el anca
  for (const k of [0, 1, 2]) {
    const r = P.muslo[0] - 3 - k * 4
    for (let a = -2.2; a < -0.6; a += 0.12) sobre(c, R(hx + Math.cos(a) * r), R(hy + Math.sin(a) * r * 0.9), "@", "$%&")
  }
  // borde del anca sobre el vientre
  for (let a = 0.2; a < 2.6; a += 0.05) sobre(c, R(hx + Math.cos(a) * P.muslo[0]), R(hy - Math.sin(-a) * P.muslo[1] * 0.98), "@", "$%")
  // patas de cerca
  pata(c, P.patas[1], false)
  pata(c, P.patas[3], false)
}

// ---------- Cabeza ----------

// vista: "perfil" (mira hacia delante) o "frente" (tres cuartos, hacia quien mira)
function cabeza(c, P, h = {}) {
  const [cx0, cy0] = P.cabeza
  const cx = R(cx0), cy = R(cy0)
  const vista = h.vista || "perfil"
  const oreja = h.oreja || 0, ojos = h.ojos ?? 1, boca = h.boca || 0, mirada = h.mirada || 0
  if (vista === "perfil") {
    // orejas (la de lejos asoma detrás)
    const o = oreja ? [-3, 2] : [0, 0]
    // orejas redondeadas (la de lejos asoma detrás)
    c.poly([cx - 9 + o[0], cy - 6, cx - 7 + o[0], cy - 13 + o[1], cx - 3 + o[0], cy - 13 + o[1], cx - 1, cy - 7], "$")
    c.poly([cx - 5 + o[0], cy - 6, cx - 3 + o[0], cy - 13 + o[1], cx + 1 + o[0], cy - 13 + o[1], cx + 3, cy - 7], "%")
    c.px(cx - 2 + o[0], cy - 10 + o[1], "@"); c.px(cx - 1 + o[0], cy - 10 + o[1], "@"); c.px(cx - 2 + o[0], cy - 9 + o[1], "@")
    // cráneo ancho, hocico corto y cuadrado, mandíbula fuerte
    c.ellipse(cx, cy, 11, 9, "%")
    c.ellipse(cx + 9, cy + 3, 7, 5, "%")
    c.rect(cx + 9, cy + 1, 6, 6, "%")
    const abre = boca === 1 ? 5 : boca === 2 ? 2 : 0
    c.ellipse(cx + 4, cy + 8 + Math.round(abre / 2), 8, 3, "$")
    // gorguera: mechones de pelo de la mejilla hacia atrás
    c.poly([cx - 11, cy - 2, cx - 16, cy + 4, cx - 11, cy + 4, cx - 15, cy + 9, cx - 8, cy + 9, cx - 9, cy + 13, cx - 2, cy + 10, cx + 2, cy + 12], "%")
    sombrear(c, cx - 17, cx + 16, 0.32)
    // puente del hocico con luz
    c.hline(cx + 4, cy - 2, 9, "+"); c.hline(cx + 8, cy - 1, 6, "&")
    // bigotera clara
    c.ellipse(cx + 11, cy + 4, 3, 2, "&")
    for (const [x, y] of [[cx + 10, cy + 4], [cx + 12, cy + 5], [cx + 10, cy + 6]]) c.px(x, y, "$")
    // nariz y boca
    c.rect(cx + 14, cy, 2, 3, "@")
    if (abre) {
      c.poly([cx + 15, cy + 5, cx + 3, cy + 6, cx + 13, cy + 5 + abre + 1], "@")
      c.px(cx + 13, cy + 6, "C"); c.px(cx + 13, cy + 7, "c"); c.px(cx + 12, cy + 5 + abre, "C")
      if (boca === 1) c.hline(cx + 6, cy + 6 + Math.floor(abre / 2), 4, "q")
    } else {
      c.line(cx + 14, cy + 4, cx + 7, cy + 6, "@")
    }
    // ojo: brilla apenas (ámbar con un punto de luz)
    if (ojos) {
      // ceja pesada y ojo almendrado que brilla apenas
      c.hline(cx + 2, cy - 4, 6, "@")
      c.hline(cx + 3, cy - 3 + mirada, 3, "O"); c.px(cx + 5, cy - 3 + mirada, "Y"); c.px(cx + 2, cy - 3, "@")
    } else {
      c.hline(cx + 2, cy - 4, 6, "@"); c.hline(cx + 3, cy - 3, 3, "@")
    }
    // rayas de la frente y de la mejilla
    trazo(c, cx - 3, cy - 8, cx, cy - 5, "@", PELO); trazo(c, cx - 7, cy - 6, cx - 4, cy - 2, "@", PELO)
    trazo(c, cx + 1, cy - 8, cx + 2, cy - 6, "@", PELO)
    trazo(c, cx - 4, cy + 2, cx + 2, cy + 3, "@", PELO); trazo(c, cx - 7, cy + 5, cx - 1, cy + 6, "@", PELO); trazo(c, cx - 12, cy + 4, cx - 8, cy + 5, "@", PELO)
  } else {
    // tres cuartos: cara más ancha, dos ojos, nariz al centro
    const o = oreja ? 2 : 0
    c.poly([cx - 10, cy - 3, cx - 8, cy - 11 + o, cx - 3, cy - 7], "%")
    c.poly([cx + 6, cy - 7, cx + 11, cy - 11, cx + 12, cy - 3], "%")
    c.px(cx - 8, cy - 8 + o, "@"); c.px(cx + 10, cy - 8, "@")
    c.ellipse(cx + 1, cy, 12, 10, "%")
    c.poly([cx - 12, cy - 1, cx - 17, cy + 5, cx - 11, cy + 6, cx - 7, cy + 12, cx + 9, cy + 12, cx + 14, cy + 6, cx + 19, cy + 5, cx + 14, cy - 1], "%")
    sombrear(c, cx - 12, cx + 14, 0.3)
    // hocico claro
    c.ellipse(cx + 2, cy + 5, 5, 3, "&")
    c.hline(cx, cy + 3, 5, "+")
    c.rect(cx + 1, cy + 2, 3, 2, "@"); c.px(cx + 2, cy + 4, "@")
    const abre = boca === 2 ? 2 : boca === 1 ? 4 : 0
    if (abre) { c.rect(cx - 1, cy + 6, 7, abre, "@"); c.px(cx - 1, cy + 6, "C"); c.px(cx + 5, cy + 6, "C") }
    else { c.line(cx - 2, cy + 7, cx + 2, cy + 6, "@"); c.line(cx + 2, cy + 6, cx + 6, cy + 7, "@") }
    if (ojos) {
      for (const ex of [cx - 5, cx + 6]) { c.hline(ex - 1, cy - 3, 4, "@"); c.px(ex, cy - 2, "O"); c.px(ex + 1, cy - 2, "Y") }
    } else {
      for (const ex of [cx - 5, cx + 6]) c.hline(ex - 1, cy - 2, 4, "@")
    }
    // rayas de la frente (en V) y de las mejillas
    trazo(c, cx - 1, cy - 8, cx + 1, cy - 5, "@", PELO); trazo(c, cx + 3, cy - 8, cx + 1, cy - 5, "@", PELO)
    trazo(c, cx - 10, cy + 2, cx - 6, cy + 3, "@", PELO); trazo(c, cx + 13, cy + 2, cx + 9, cy + 3, "@", PELO)
  }
}

// ---------- Melena de fuego ----------

// Llamas que suben desde la nuca, el cuello y el lomo. "cuadro" cambia su forma.
function melena(c, P, cuadro, fuerza = 1) {
  const r = c.rng(1000 + cuadro * 37)
  const [cx, cy] = P.cabeza, [sx, sy] = P.hombro, [hx, hy] = P.cadera
  // puntos de donde salen las llamas: detrás de la cabeza, bajando por el cuello
  // hasta el hombro y siguiendo el lomo hasta la mitad
  const raiz = []
  const cuello0 = [cx - 9, cy - 6], cuello1 = [sx + 1, sy - P.grosor / 2 + 1]
  const lomo1 = [mezcla(sx, hx, 0.6), mezcla(sy, hy, 0.6) - P.grosor * 0.45]
  // la cresta: de la nuca al hombro (llamas altas) y por el lomo (cada vez más bajas)
  for (let t = 0; t <= 1; t += 0.07) raiz.push([mezcla(cuello0[0], cuello1[0], t), mezcla(cuello0[1], cuello1[1], t), 17 - t * 5])
  for (let t = 0.1; t <= 1; t += 0.09) raiz.push([mezcla(cuello1[0], lomo1[0], t), mezcla(cuello1[1], lomo1[1], t), 11 - t * 8])
  // el cuello entero arde: llamas más cortas por el costado, delante de la crin
  for (let t = 0.1; t <= 0.9; t += 0.2) for (let u = 0.3; u <= 0.9; u += 0.3) {
    const x = mezcla(mezcla(cuello0[0], cuello1[0], t), cx - 2, u * 0.5), y = mezcla(cuello0[1], cuello1[1], t) + u * 13
    raiz.push([x, y, 8 - u * 4])
  }
  // y bajo la mandíbula, una gorguera de fuego que sube hacia la cara
  for (let t = 0; t <= 1; t += 0.2) raiz.push([cx - 8 + t * 5, cy + 10 + t * 4, 7 - t * 2])
  const tonos = ["q", "r", "R", "O", "Y"]
  // brasa continua que cubre el cuello: de ahí salen las llamas
  const nuca = [cx - 8, cy - 2], cruz = [sx + 1, sy - P.grosor * 0.35]
  c.line(R(nuca[0]), R(nuca[1]), R(cruz[0]), R(cruz[1]), "q", 9)
  c.line(R(nuca[0]), R(nuca[1]), R(cruz[0]), R(cruz[1]), "r", 6)
  c.line(R(nuca[0] + 1), R(nuca[1] - 1), R(cruz[0]), R(cruz[1] - 2), "R", 3)
  c.line(R(cx - 7), R(cy + 6), R(cx - 3), R(cy + 13), "q", 6)
  raiz.forEach(([x, y, alto], i) => {
    const h = alto * fuerza * (0.65 + r() * 0.55)
    const ancho = 2.2 + r() * 1.6
    const vaiven = Math.sin(cuadro * 0.785 + i * 0.9) * 2.2 - 1   // el aire las inclina un poco hacia atrás
    for (let k = 0; k <= h; k++) {
      const t = k / h, w = ancho * Math.pow(1 - t, 0.8)
      const xc = x + vaiven * t * t, yy = R(y - k)
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        if (Math.abs(dx) > w) continue
        const borde = Math.abs(dx) / Math.max(w, 0.5)
        const calor = (1 - t) * 1.15 - borde * 0.55
        const tono = tonos[Math.max(0, Math.min(4, Math.floor(calor * 4.2)))]
        const xx = R(xc + dx)
        // por dentro no pisa el amarillo con colores más oscuros
        if (c.is(xx, yy, "Y") && tono !== "Y") continue
        if (c.is(xx, yy, "O") && "qrR".includes(tono)) continue
        c.px(xx, yy, tono)
      }
    }
  })
  // chispas sueltas por encima
  for (let i = 0; i < 3; i++) {
    const [x, y, alto] = raiz[Math.floor(r() * raiz.length)]
    c.px(R(x + (r() - 0.5) * 4), R(y - alto * fuerza - 2 - r() * 4), r() < 0.5 ? "O" : "Y")
  }
}

// El fuego calienta el pelaje que tiene cerca: el borde de luz se vuelve rojizo
function calentar(c, P) {
  const [cx, cy] = P.cabeza, [sx, sy] = P.hombro
  const zona = (x, y) => Math.hypot(x - mezcla(cx, sx, 0.5), y - mezcla(cy, sy, 0.5)) < 15
  c.recolor({ "&": "q", "+": "q" }, zona, 0.55)
}

// ---------- El Tigre completo ----------

function tigre(c, P, o = {}) {
  if (o.cola !== false) cola(c, P, o.faseCola || 0)
  if (o.cuerpo !== false) { cuerpo(c, P); calentar(c, P) }
  // la melena arde por encima de la nuca, como una crin
  if (o.cabeza !== false) cabeza(c, P, o.cabeza || {})
  if (o.melena !== false) melena(c, P, o.cuadroFuego || 0, o.fuego || 1)
}

const cuadro = (opciones = {}) => ({ w: ANCHO, h: ALTO, ...opciones })
const conContorno = (opciones = {}) => cuadro({ selout: "k", ...opciones })
const respira = (P, b) => ({ ...P, hombro: [P.hombro[0], P.hombro[1] - b], pecho: [P.pecho[0], P.pecho[1] - b * 0.5, P.pecho[2], P.pecho[3] + b * 0.5], cabeza: [P.cabeza[0], P.cabeza[1] - b] })

// ---------- Sentado, en capas ----------
// El juego las apila: cola, cuerpo, cabeza, melena. La respiración sube 1 px el
// pecho, la melena y la cabeza (el juego mueve la cabeza y la melena con el cuerpo).

const RESPIRA = [0, 0, 1, 1]
anim("tigre_sentado", conContorno({ frames: 4, fps: 3 }), (c) => tigre(c, respira(SENTADO, RESPIRA[c.frame]), { cola: false, melena: false, cabeza: false }))
anim("tigre_cola", conContorno({ frames: 8, fps: 10 }), (c) => cola(c, SENTADO, c.frame / 8))
anim("tigre_melena", cuadro({ frames: 8, fps: 10 }), (c) => melena(c, SENTADO, c.frame))

const cabezas = {
  frente: { vista: "frente" },
  frente_oreja: { vista: "frente", oreja: 1 },
  frente_parpadeo: { vista: "frente", ojos: 0 },
  perfil: { vista: "perfil" },
  perfil_abajo: { vista: "perfil", mirada: 1 },
  perfil_oreja: { vista: "perfil", oreja: 1 },
  perfil_parpadeo: { vista: "perfil", ojos: 0 },
  bostezo: { vista: "perfil", boca: 1, ojos: 0 },
  grunido: { vista: "perfil", boca: 2 },
}
for (const [nombre, h] of Object.entries(cabezas)) {
  sprite(`tigre_cabeza_${nombre}`, conContorno(), (c) => cabeza(c, SENTADO, h))
}

// ---------- Levantarse: 5 cuadros, lento y pesado ----------
// Primero adelanta el peso sobre las patas de delante, luego alza las ancas.
const PASOS_LEVANTARSE = [0.12, 0.3, 0.55, 0.8, 1]
anim("tigre_levantarse", conContorno({ frames: 5, fps: 6, loop: false }), (c) => {
  const t = PASOS_LEVANTARSE[c.frame]
  const P = mezcla(SENTADO, DE_PIE, t)
  // las ancas suben al final: la cadera se queda baja más tiempo
  P.cadera = [mezcla(SENTADO.cadera[0], DE_PIE.cadera[0], t), mezcla(SENTADO.cadera[1], DE_PIE.cadera[1], t * t)]
  P.cola = t < 0.6 ? { base: [mezcla(27, 26, t), mezcla(60, 26, t * t)], tipo: "suelo" } : DE_PIE.cola
  tigre(c, P, { cuadroFuego: c.frame * 2, faseCola: 0, cabeza: { vista: "perfil" } })
})

// ---------- De pie: respira y la melena arde (6 cuadros) ----------
anim("tigre_de_pie", conContorno({ frames: 6, fps: 8 }), (c) => {
  const b = [0, 0, 1, 1, 1, 0][c.frame]
  tigre(c, respira(DE_PIE, b), { cuadroFuego: c.frame, faseCola: c.frame / 12, cabeza: { vista: "perfil" } })
})

// Un lametón breve antes de alzar al Pacbel.
anim("tigre_lamer", conContorno({ frames: 4, fps: 4, loop: false }), (c) => {
  const b = [0, 1, 0, 0][c.frame]
  const P = respira(DE_PIE, b)
  tigre(c, P, { cuadroFuego: c.frame, faseCola: c.frame / 12, cabeza: { vista: "perfil", boca: 1 } })
  const largo = [1, 5, 7, 3][c.frame]
  c.poly([113, 28, 116, 28, 117, 28 + largo, 114, 30 + largo], "r")
  c.px(115, 29 + largo, "R")
})

// Alerta: de pie, gruñendo, con la melena avivada
anim("tigre_alerta", conContorno({ frames: 6, fps: 10 }), (c) => {
  const b = [0, 1, 1, 0, 0, 1][c.frame]
  const P = respira(DE_PIE, b)
  P.cabeza = [P.cabeza[0], P.cabeza[1] + 2]    // baja la cabeza
  tigre(c, P, { cuadroFuego: c.frame + 3, fuego: 1.45, faseCola: c.frame / 6, cabeza: { vista: "perfil", boca: 2, oreja: 1 } })
})

// ---------- Caminar: 8 cuadros, paso largo y pausado ----------
// Cada pata apoya el 60% del ciclo y avanza en el aire el resto. El orden es el de
// los felinos: trasera izquierda, delantera izquierda, trasera derecha, delantera
// derecha. El hombro sube sobre la pata delantera que apoya.
const ZANCADA = 7
const DESFASE = [0.5, 0, 0.75, 0.25]   // lejos atrás, cerca atrás, lejos delante, cerca delante
anim("tigre_caminar", conContorno({ frames: 8, fps: 7 }), (c) => {
  const fase = c.frame / 8
  const P = JSON.parse(JSON.stringify(DE_PIE))
  let omoplato = 0
  P.patas = DE_PIE.patas.map((p, i) => {
    const f = (fase + DESFASE[i]) % 1
    let dx, alza
    if (f < 0.6) { dx = ZANCADA - (f / 0.6) * ZANCADA * 2; alza = 0 }
    else { const s = (f - 0.6) / 0.4; dx = -ZANCADA + s * ZANCADA * 2; alza = Math.sin(s * Math.PI) * 4 }
    if (i === 3 && f < 0.6) omoplato = Math.round(Math.sin((f / 0.6) * Math.PI) * 2)
    const [raiz, rodilla, pie] = p
    return [raiz, [rodilla[0] + dx * 0.55, rodilla[1] - alza * 0.6], [pie[0] + dx, pie[1] - alza]]
  })
  // el cuerpo sube y baja un píxel con el paso
  const bob = c.frame % 4 < 2 ? 0 : 1
  P.hombro = [P.hombro[0], P.hombro[1] + bob]; P.cadera = [P.cadera[0], P.cadera[1] + (1 - bob)]
  P.cabeza = [P.cabeza[0], P.cabeza[1] + bob]
  P.omoplato = omoplato
  tigre(c, P, { cuadroFuego: c.frame, faseCola: c.frame / 8, cabeza: { vista: "perfil" } })
})

// ---------- La brasa que deja al irse (provisional) ----------
// Un trozo de su melena que no se apaga: late despacio.
anim("brasa", { w: 11, h: 13, frames: 4, fps: 5 }, (c) => {
  const v = [0, 1, 2, 1][c.frame]
  c.poly([5, 0 + v, 9, 6, 7, 12, 3, 12, 1, 6], "q")
  c.poly([5, 2 + v, 8, 7, 6, 11, 4, 11, 2, 7], "r")
  c.poly([5, 5 + v, 7, 8, 5, 11, 3, 8], "O")
  c.px(5, 8, "Y"); c.px(5, 9, "Y"); c.px(4, 9, "Y")
})

sheet("tigre", ["tigre_*", "brasa"], { pad: 1 })
