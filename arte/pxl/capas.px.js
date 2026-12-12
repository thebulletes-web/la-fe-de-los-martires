// Capas del fondo y del primer plano del Bosque de la Frontera Este.
//
// Cada escena es una imagen de assets/capas/ (mismo nombre). Las que se repiten
// a lo ancho (montañas, nubes, bosques) empalman su borde derecho con el izquierdo.
// Las piezas sueltas (pieza_*) se colocan una a una desde data/capas.js.
//
// Para retocar: cambia este archivo y ejecuta  node herramientas/arte.mjs capas
// Luz de luna desde arriba a la izquierda.

include("_paleta.px.js")
limpiarAlDibujar()   // funde los píxeles sueltos (ver herramientas/arte.mjs)

// Dibuja fn(dx) tres veces (a la izquierda, en su sitio y a la derecha) para que la
// imagen empalme al repetirse
const envolver = (c, fn) => { for (const dx of [-c.w, 0, c.w]) fn(dx) }

// ---------- 1. Cielo ----------
scene("cielo", { w: 384, h: 216, bg: "1" },
  grad(0, 0, 384, 216, "12345L", "v", 0.6),
  (c) => {
    const r = c.rng(5)
    // estrellas: más hacia arriba, algunas en cruz
    for (let i = 0; i < 120; i++) {
      const x = Math.floor(r() * 384), y = Math.floor(r() * r() * 170)
      if (c.is(x, y, "12")) c.px(x, y, r() < 0.3 ? "U" : "e")
    }
    for (const [x, y] of [[40, 22], [150, 12], [228, 40], [350, 18], [95, 60]]) {
      c.px(x, y, "U"); c.px(x - 1, y, "e"); c.px(x + 1, y, "e"); c.px(x, y - 1, "e"); c.px(x, y + 1, "e")
    }
    // luna
    c.circ(300, 42, 13, "u")
    c.circ(298, 40, 12, "F")
    c.circ(304, 47, 3, "u"); c.circ(293, 36, 2, "u"); c.px(301, 34, "u"); c.px(296, 49, "u")
  }, glow("F", { r: 22, strength: 0.2 }))

// ---------- 2. Cordillera Déin Nártex, con nieve plateada ----------
// Perfil de una cordillera: la altura más alta de todos los picos en cada columna,
// con laderas quebradas (no rectas). Empalma a lo ancho.
function cordillera(c, picos, colorRoca, colorSombra, alto, conNieve) {
  const W = c.w
  const quiebre = (x, k) => Math.round(Math.sin(x * 0.21 + k) * 2 + Math.sin(x * 0.53 + k * 2) * 1.4 + Math.sin(x * 0.07 + k) * 3)
  const cima = []
  for (let x = 0; x < W; x++) {
    let y = alto
    for (const [px, py, ancho] of picos) {
      for (const dx of [-W, 0, W]) {
        const d = Math.abs(x - (px + dx))
        if (d < ancho) y = Math.min(y, py + Math.round(((alto - py) * d) / ancho) + quiebre(x, px))
      }
    }
    cima.push(Math.max(0, y))
  }
  for (let x = 0; x < W; x++) {
    const y = cima[x]
    c.vline(x, y, alto - y, colorRoca)
    // ladera en sombra: donde el perfil baja hacia la derecha
    const baja = cima[(x + 1) % W] > y || cima[(x + 2) % W] > y
    if (baja) c.vline(x, y + 1, alto - y, colorSombra)
    if (conNieve) {
      // nieve cerca de las cumbres: plateada al sol de la luna (izquierda), en sombra a la derecha
      const pico = picos.reduce((m, p) => Math.min(m, p[1]), alto)
      const linea = pico + 26 + quiebre(x, 9) * 2
      if (y < linea) {
        const largo = Math.min(linea - y, 4 + Math.abs(quiebre(x, 4)) * 2)
        c.vline(x, y, largo, baja ? "n" : "N")
      }
    }
  }
}
scene("montanas", { w: 768, h: 120 },
  (c) => cordillera(c, [[60, 30, 90], [200, 12, 120], [330, 40, 80], [470, 6, 130], [620, 28, 100], [730, 44, 70]], "7", "6", 120, true),
  (c) => cordillera(c, [[130, 62, 70], [280, 70, 60], [410, 58, 80], [560, 66, 70], [700, 72, 60]], "8", "7", 120, false))

// ---------- Nubes en capas ----------
scene("nubes", { w: 768, h: 64 }, (c) => {
  const banco = (x, y, largo, alto, col, luz) => envolver(c, (dx) => {
    for (let i = 0; i < largo; i += 14) c.ellipse(x + dx + i, y - Math.round(alto * Math.sin((i / largo) * Math.PI)), 12, 5, col)
    c.rect(x + dx - 6, y, largo + 6, 3, col)
    c.hline(x + dx + 4, y - alto - 3, Math.round(largo * 0.6), luz)
  })
  banco(20, 30, 160, 6, "9", "0")
  banco(260, 44, 220, 8, "0", "a")
  banco(540, 24, 150, 5, "9", "0")
  banco(600, 52, 120, 4, "0", "a")
})

// ---------- 3. Bosque lejano (silueta) ----------
function abeto(c, x, base, alto, col, luz) {
  for (let y = 0; y < alto; y++) {
    const ancho = Math.round((y / alto) * (alto / 3.2)) + ((y % 4) < 2 ? 1 : 0)
    c.hline(x - ancho, base - alto + y, ancho * 2 + 1, col)
    if (luz && y % 4 === 1) c.px(x - ancho, base - alto + y, luz)
  }
}
scene("bosque_lejano", { w: 512, h: 96 }, (c) => {
  const r = c.rng(3)
  c.rect(0, 73, 512, 3, "a")
  c.hline(0, 76, 512, "j")
  envolver(c, (dx) => {
    const r2 = c.rng(3)
    for (let x = 0; x < 512; x += 9) {
      const alto = 34 + Math.floor(r2() * 30)
      if (r2() < 0.65) abeto(c, x + dx, 96, alto, "j", null)
      else c.ellipse(x + dx, 96 - alto + 14, 10, 14, "j")
    }
  })
  c.rect(0, 80, 512, 16, "j")
})
// El Colosal Roble: su copa asoma por encima de todo
sprite("pieza_roble", { w: 300, h: 200 }, (c) => {
  // Lejos, entre la cordillera y el bosque lejano: tonos del aire de la noche
  // (7 base, 6 sombra, 8 luz) y un borde lila de luna. Nada aleatorio: semilla fija.
  const r = c.rng(31)
  // tronco ancho con raíces que se abren y ramas gruesas
  c.poly([128, 200, 140, 118, 160, 118, 174, 200], "7")
  c.poly([150, 122, 160, 118, 174, 200, 158, 200], "6")
  c.poly([112, 200, 136, 176, 142, 200], "7"); c.poly([160, 200, 168, 176, 190, 200], "6")
  c.line(146, 128, 96, 92, "7", 6); c.line(154, 126, 206, 86, "6", 6); c.line(150, 120, 150, 70, "7", 5)
  // copa: racimos grandes, cada uno con sombra abajo a la derecha y luz arriba a la izquierda
  const racimos = [[150, 66, 70], [92, 88, 44], [212, 86, 46], [114, 50, 40], [190, 44, 42], [150, 28, 34], [60, 104, 26], [246, 104, 28]]
  for (let k = 0; k < 40; k++) {
    const [x, y, rad] = racimos[k % racimos.length]
    const ang = r() * Math.PI * 2, d = r() * rad * 0.7
    racimos.push([Math.round(x + Math.cos(ang) * d), Math.round(y + Math.sin(ang) * d * 0.6), 12 + Math.floor(r() * 10)])
  }
  for (const [x, y, rad] of racimos) c.ellipse(x, y, rad, Math.round(rad * 0.62), "7")
  for (const [x, y, rad] of racimos) c.ellipse(x + Math.round(rad * 0.25), y + Math.round(rad * 0.28), Math.round(rad * 0.7), Math.round(rad * 0.4), "6")
  for (const [x, y, rad] of racimos.slice(8)) if (x < 170 && y < 80) c.ellipse(x - Math.round(rad * 0.3), y - Math.round(rad * 0.25), Math.round(rad * 0.45), Math.round(rad * 0.22), "8")
  // borde con luz de luna arriba, lila tenue
  for (let x = 0; x < 300; x++) {
    for (let y = 0; y < 200; y++) {
      if (c.is(x, y, "*")) { c.px(x, y, x < 190 ? "l" : "L"); break }
    }
  }
})

// ---------- 4. Bosque medio ----------
function copaRedonda(c, x, y, r, col, luz, sombra) {
  c.ellipse(x, y, r, Math.round(r * 0.8), col)
  c.ellipse(x - Math.round(r * 0.3), y - Math.round(r * 0.3), Math.round(r * 0.6), Math.round(r * 0.45), luz)
  c.ellipse(x + Math.round(r * 0.4), y + Math.round(r * 0.35), Math.round(r * 0.55), Math.round(r * 0.35), sombra)
}
scene("bosque_medio", { w: 512, h: 128 }, (c) => {
  envolver(c, (dx) => {
    const r = c.rng(8)
    for (let x = 10; x < 512; x += 34 + Math.floor(r() * 14)) {
      const alto = 60 + Math.floor(r() * 40)
      if (r() < 0.45) {
        abeto(c, x + dx, 128, alto, "x", "y")
      } else {
        c.rect(x + dx - 2, 128 - alto + 20, 4, alto - 20, "w")
        copaRedonda(c, x + dx, 128 - alto + 18, 16 + Math.floor(r() * 6), "x", "y", "w")
      }
    }
  })
  c.rect(0, 116, 512, 12, "w")
})

// ---------- 5. Árboles grandes cercanos y ruinas con musgo ----------
// Copa amplia hecha de racimos; cada racimo con luz arriba a la izquierda
function arbolGrande(c, cx, w, h, semilla) {
  const r = c.rng(semilla)
  const base = h - 1
  c.ellipse(cx, base - 1, 21, 3, "X")
  // tronco con raíces que se abren
  c.poly([cx - 9, base, cx - 5, base - 30, cx - 6, 90, cx + 6, 90, cx + 5, base - 30, cx + 10, base], "t")
  c.poly([cx - 18, base, cx - 8, base - 8, cx - 6, base], "t")
  c.poly([cx + 6, base, cx + 9, base - 9, cx + 20, base], "t")
  c.poly([cx - 6, 90, cx - 5, base - 30, cx - 9, base, cx - 4, base], "T")
  c.line(cx + 4, 100, cx + 4, base - 6, "X")
  c.vline(cx - 3, 106, Math.max(1, base - 114), "T")
  c.line(cx - 13, base - 2, cx - 7, base - 8, "T")
  c.line(cx + 10, base - 2, cx + 16, base - 8, "T")
  // ramas
  c.line(cx - 2, 110, cx - 40, 80, "t", 3); c.line(cx + 2, 104, cx + 46, 74, "t", 3)
  // masa de la copa, en sombra
  for (const [dx, dy, rx, ry] of [[0, 62, w / 2 - 14, 34], [-w / 4, 74, w / 4, 22], [w / 4, 72, w / 4, 22], [0, 40, w / 3, 24]]) c.ellipse(cx + Math.round(dx), dy, Math.round(rx), ry, "z")
  // racimos de hojas
  const racimos = []
  for (let i = 0; i < 44; i++) {
    const a = r() * Math.PI, d = r()
    racimos.push([cx + Math.round(Math.cos(a) * (w / 2 - 20) * (0.2 + d * 0.8)), Math.round(66 - Math.sin(a) * 42 * (0.3 + d * 0.7)) + Math.floor(r() * 14), 8 + Math.floor(r() * 8)])
  }
  racimos.sort((p, q) => p[1] - q[1])
  for (const [x, y, rr] of racimos) {
    c.ellipse(x, y, rr, Math.round(rr * 0.7), "v")
    c.ellipse(x + 2, y + 3, rr - 2, Math.round(rr * 0.5), "z")
    if (rr > 9) c.ellipse(x - 3, y - 2, rr - 7, Math.round(rr * 0.3), "V")
  }
  // luz de luna en los bordes de arriba a la izquierda, y un poco de nieve
  for (let x = 0; x < c.w; x++) {
    for (let y = 0; y < c.h; y++) {
      if (c.is(x, y, "vzV")) {
        if (x < cx + 30) c.px(x, y, (x + y) % 5 === 0 ? "N" : "Z")
        break
      }
    }
  }
}
sprite("pieza_arbol_0", { w: 200, h: 200, selout: "k" }, (c) => arbolGrande(c, 100, 200, 200, 1))
sprite("pieza_arbol_1", { w: 170, h: 180, selout: "k" }, (c) => arbolGrande(c, 85, 170, 180, 4))
sprite("pieza_roble_joven", { w: 130, h: 150, selout: "k" }, (c) => arbolGrande(c, 65, 130, 150, 12))
sprite("pieza_roble_adulto", { w: 190, h: 190, selout: "k" }, (c) => arbolGrande(c, 95, 190, 190, 15))
sprite("pieza_roble_anciano", { w: 220, h: 210, selout: "k" }, (c) => {
  arbolGrande(c, 110, 220, 210, 18)
  c.ellipse(108, 92, 9, 13, "X")
  c.px(104, 88, "z"); c.px(112, 88, "z")
})
sprite("pieza_roble_retorcido", { w: 180, h: 195, selout: "k" }, (c) => {
  arbolGrande(c, 90, 180, 195, 21)
  c.poly([78, 194, 88, 145, 82, 95, 104, 110, 98, 150, 106, 194], "t")
})
sprite("pieza_roble_hueco", { w: 175, h: 188, selout: "k" }, (c) => {
  arbolGrande(c, 88, 175, 188, 24)
  c.ellipse(88, 140, 8, 12, "k")
})
sprite("pieza_roble_caido", { w: 180, h: 54, selout: "k" }, (c) => {
  c.ellipse(90, 51, 88, 2, "X")
  c.ellipse(90, 28, 86, 19, "t")
  c.hline(8, 38, 164, "X")
  c.ellipse(28, 20, 18, 10, "v")
})

// Ruinas: un arco roto y una columna, de piedra con musgo que cuelga
function bloque(c, x, y, w, h) {
  c.rect(x, y, w, h, "D")
  c.hline(x, y, w, "E"); c.vline(x, y, h, "E")
  c.hline(x, y + h - 1, w, "A"); c.vline(x + w - 1, y, h, "A")
}
function musgo(c, x, y, w, semilla) {
  const r = c.rng(semilla)
  c.hline(x, y, w, "Q")
  for (let i = 0; i < w; i++) if (r() < 0.4) c.vline(x + i, y, 1 + Math.floor(r() * 4), r() < 0.5 ? "Q" : "K")
}
sprite("pieza_ruina_0", { w: 96, h: 110, selout: "k" }, (c) => {
  // dos pilares de bloques y el arranque del arco (roto a la derecha)
  for (let y = 30; y < 110; y += 10) { bloque(c, 6, y, 16, 10); bloque(c, 70, y + 20 > 100 ? y : y + 20, 18, 10) }
  for (const [x, y] of [[8, 20], [20, 12], [34, 7], [48, 8]]) bloque(c, x, y, 14, 10)
  bloque(c, 70, 40, 18, 10)
  musgo(c, 6, 30, 16, 2); musgo(c, 8, 20, 50, 3); musgo(c, 70, 40, 18, 4)
  c.hline(26, 13, 9, "E")
  c.vline(8, 40, 12, "E")
})
sprite("pieza_ruina_1", { w: 34, h: 90, selout: "k" }, (c) => {
  bloque(c, 2, 0, 30, 8)
  for (let y = 8; y < 82; y += 12) bloque(c, 6, y, 22, 12)
  bloque(c, 0, 82, 34, 8)
  musgo(c, 2, 0, 30, 5); musgo(c, 6, 44, 22, 6)
  c.line(14, 20, 18, 34, "A"); c.line(18, 34, 16, 40, "A")   // grieta
  c.hline(9, 9, 15, "E")
  c.vline(7, 18, 8, "E")
})

// ---------- 7. Primer plano (el juego lo dibuja semitransparente) ----------
sprite("pieza_hierba_alta", { w: 48, h: 44 }, (c) => {
  const r = c.rng(12)
  for (let i = 0; i < 16; i++) {
    const x = 3 + i * 3 + Math.floor(r() * 2), alto = 18 + Math.floor(r() * 24), curva = Math.floor(r() * 9) - 4
    c.line(x, 43, x + curva, 43 - alto, i % 3 ? "z" : "v", 2)
  }
})
sprite("pieza_rama", { w: 110, h: 48 }, (c) => {
  const r = c.rng(21)
  c.line(0, 4, 108, 10, "X", 4)
  // ramitas que cuelgan, cubiertas de hojas pequeñas
  for (let x0 = 8; x0 < 104; x0 += 9 + Math.floor(r() * 6)) {
    const y0 = 5 + Math.round(x0 / 18), largo = 14 + Math.floor(r() * 26)
    let x = x0
    for (let y = y0; y < y0 + largo && y < 48; y++) {
      c.px(x, y, "X")
      if (y % 2 === 0) { c.px(x - 1, y, "z"); c.px(x + 1, y + 1, y % 4 ? "v" : "z") }
      if (r() < 0.2) x += r() < 0.5 ? -1 : 1
    }
  }
})

scene("luz_bosque", { w: 384, h: 216 }, (c) => {
  const rayo = (x, ancho, apertura) => {
    c.poly([x, 38, x + ancho, 38, x + apertura + ancho, 168, x + apertura, 168], "a")
    c.poly([x + 2, 38, x + ancho - 2, 38, x + apertura + ancho - 8, 162, x + apertura + 8, 162], "n")
    c.poly([x + 4, 38, x + ancho - 4, 38, x + apertura + ancho - 15, 150, x + apertura + 15, 150], "u")
  }
  rayo(36, 7, 42)
  rayo(158, 6, 32)
  rayo(298, 8, 48)
  c.poly([0, 145, 384, 140, 384, 164, 0, 170], "a")
  c.poly([0, 151, 384, 147, 384, 155, 0, 161], "n")
})
