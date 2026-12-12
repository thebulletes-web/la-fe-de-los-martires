// El plano jugable del bosque, visto de lado: baldosas de 16×16 y decorados.
//
// El juego elige cada baldosa según sus vecinas (src/escenario.js):
//   cima_*      suelo con hierba encima (aire arriba); _i / _d / _id = bordes a la izquierda / derecha
//   roca_cima_* roca desnuda con musgo encima (letra R del mapa)
//   tierra_*    justo debajo de la cima
//   roca_*      roca maciza, más adentro
//   lado_i / lado_d   borde de roca cortada, encima de cualquier baldosa con aire a un lado
//   abajo       borde inferior (con aire debajo); de él cuelgan las raíces (raiz_*)
//   pendiente_a/b (sube hacia el Este), pendiente_c/d (baja), escalon, plataforma (raíz), agua_sup, agua
//
// Luz de luna desde arriba a la izquierda. Para retocar: node herramientas/arte.mjs escenario

include("_paleta.px.js")
limpiarAlDibujar("k")   // funde los píxeles sueltos (ver herramientas/arte.mjs)

const T = 16

// ---------- Texturas de base ----------

// Corte de roca: estratos ondulados (empalman a lo ancho, cada 16 px) con alguna
// piedra redondeada incrustada y una grieta. Luz desde arriba a la izquierda.
function piedras(c, semilla, oscuro) {
  const r = c.rng(semilla)
  const base = oscuro ? "A" : "D", luz = oscuro ? "D" : "E", veta = oscuro ? "k" : "A"
  c.rect(0, 0, T, T, base)
  // dos estratos por baldosa, a alturas que dependen de la variante
  for (const y0 of [3 + Math.floor(r() * 2), 10 + Math.floor(r() * 2)]) {
    const fase = Math.floor(r() * 4)
    for (let x = 0; x < T; x++) {
      const y = y0 + Math.round(Math.sin(((x + fase * 4) / T) * Math.PI * 2) * 1.2)
      c.px(x, y, veta)
      if ((x + fase) % 5 !== 0) c.px(x, y - 1, luz)
    }
  }
  // una piedra incrustada
  const px = 3 + Math.floor(r() * 9), py = 5 + Math.floor(r() * 3)
  c.ellipse(px, py, 2, 1, luz); c.px(px - 1, py - 1, oscuro ? "E" : "E"); c.hline(px - 1, py + 2, 4, veta)
  // grieta corta
  const gx = 1 + Math.floor(r() * 14)
  c.line(gx, 12, gx + (r() < 0.5 ? -1 : 1), 15, veta)
}

// Tierra con alguna piedrecita y raicillas, sin manchas al azar
function tierra(c, semilla) {
  const r = c.rng(semilla)
  c.rect(0, 0, T, T, "=")
  // vetas horizontales oscuras
  for (let i = 0; i < 3; i++) {
    const y = 3 + i * 5 + Math.floor(r() * 2)
    const x = Math.floor(r() * 8)
    c.hline(x, y, 4 + Math.floor(r() * 5), "-")
  }
  // una piedra empotrada
  const px = 2 + Math.floor(r() * 10), py = 4 + Math.floor(r() * 8)
  c.rect(px, py, 3, 2, "D"); c.hline(px, py, 2, "E"); c.hline(px, py + 2, 3, "-")
  // raicilla
  const rx = 1 + Math.floor(r() * 13)
  c.line(rx, 0, rx + 1, 4, "-")
}

// Hierba en la parte de arriba de una baldosa: borde irregular de briznas
function hierbaArriba(c, semilla, y0 = 0, izq = false, der = false) {
  const r = c.rng(semilla)
  for (let x = 0; x < T; x++) {
    if ((izq && x < 2) || (der && x > T - 3)) continue
    const alto = 3 + Math.floor(r() * 2)
    c.vline(x, y0 + 4 - alto + 1, alto, "H")
    if (r() < 0.45) c.px(x, y0 + 4 - alto + 1, "J")
  }
  c.hline(izq ? 1 : 0, y0 + 4, T - (izq ? 1 : 0) - (der ? 1 : 0), "I")
  c.hline(izq ? 1 : 0, y0 + 5, T - (izq ? 1 : 0) - (der ? 1 : 0), "I")
  // bordes redondeados: la hierba cae por el lado
  if (izq) { c.vline(0, y0 + 3, 4, "I"); c.vline(1, y0 + 2, 3, "H") }
  if (der) { c.vline(T - 1, y0 + 3, 4, "I"); c.vline(T - 2, y0 + 2, 3, "H") }
}

// ---------- Baldosas ----------

for (let v = 0; v < 3; v++) {
  sprite(`roca_${v}`, { w: T, h: T }, (c) => piedras(c, 11 + v, true))
  sprite(`tierra_${v}`, { w: T, h: T }, (c) => { tierra(c, 21 + v); c.rect(0, 12, T, 4, "-"); piedrasAbajo(c, 31 + v) })
  for (const [sufijo, izq, der] of [["", false, false], ["_i", true, false], ["_d", false, true], ["_id", true, true]]) {
    sprite(`cima${sufijo}_${v}`, { w: T, h: T }, (c) => {
      tierra(c, 41 + v)
      c.rect(0, 0, T, 6, "_")
      hierbaArriba(c, 51 + v, 0, izq, der)
    })
    sprite(`roca_cima${sufijo}_${v}`, { w: T, h: T }, (c) => {
      piedras(c, 61 + v * 3, false)
      c.rect(0, 0, T, 2, "_")
      // canto de piedra con musgo encima
      c.hline(izq ? 1 : 0, 2, T - (izq ? 1 : 0) - (der ? 1 : 0), "E")
      const r = c.rng(71 + v)
      for (let x = 0; x < T; x++) if (r() < 0.55 && !(izq && x === 0) && !(der && x === T - 1)) c.vline(x, 1, 1 + Math.floor(r() * 2), r() < 0.5 ? "Q" : "K")
    })
  }
}

// la tierra se vuelve roca hacia abajo
function piedrasAbajo(c, semilla) {
  const r = c.rng(semilla)
  let x = -Math.floor(r() * 4)
  while (x < T) {
    const w = 4 + Math.floor(r() * 4)
    c.rect(x, 12, w - 1, 4, "A")
    c.hline(x + 1, 12, Math.max(1, w - 3), "D")
    x += w
  }
}

// Bordes que se ponen encima: corte de roca a un lado y borde inferior
sprite("lado_i", { w: T, h: T }, vline(0, 0, T, "k"), vline(1, 0, T, "A"), (c) => { for (let y = 2; y < T; y += 5) c.px(2, y, "A") })
sprite("lado_d", { w: T, h: T }, vline(T - 1, 0, T, "k"), vline(T - 2, 0, T, "-"), (c) => { for (let y = 1; y < T; y += 4) c.px(T - 3, y, "A") })
sprite("abajo", { w: T, h: T }, hline(0, T - 1, T, "k"), hline(0, T - 2, T, "-"), (c) => { for (let x = 1; x < T; x += 5) c.px(x, T - 3, "A") })

// Pendientes suaves: suben 8 píxeles por baldosa
function pendiente(c, alto0, alto1) {
  // alto0 / alto1: fila de la superficie a la izquierda y a la derecha
  tierra(c, 81 + alto0)
  for (let x = 0; x < T; x++) {
    const ys = Math.round(alto0 + ((alto1 - alto0) * x) / (T - 1))
    c.vline(x, 0, ys, "_")
    c.vline(x, ys, 2, "H")
    if (x % 3 !== 1) c.px(x, ys - 1, x % 2 ? "J" : "H")
    c.vline(x, ys + 2, 2, "I")
  }
}
sprite("pendiente_a", { w: T, h: T }, (c) => pendiente(c, 15, 8))
sprite("pendiente_b", { w: T, h: T }, (c) => pendiente(c, 7, 0))
sprite("pendiente_c", { w: T, h: T }, (c) => pendiente(c, 0, 7))
sprite("pendiente_d", { w: T, h: T }, (c) => pendiente(c, 8, 15))

// Escalón bajo: media baldosa
sprite("escalon", { w: T, h: T }, (c) => {
  piedras(c, 91, false)
  c.rect(0, 0, T, 8, "_")
  hierbaArriba(c, 92, 7)
})

// Raíz gruesa que hace de plataforma (se sube desde abajo)
sprite("plataforma", { w: T, h: T },
  rect(0, 1, T, 5, "t"), hline(0, 1, T, "T"), hline(0, 5, T, "X"), hline(0, 6, T, "k"),
  (c) => { c.px(3, 3, "X"); c.px(4, 3, "X"); c.px(10, 2, "T"); c.px(11, 4, "X"); c.line(6, 7, 7, 10, "X"); c.line(13, 7, 13, 9, "X") })

// Agua del lago (el juego la dibuja semitransparente, por delante del Pacbel)
sprite("agua_sup", { w: T, h: T }, rect(0, 2, T, 14, "^"), hline(0, 2, T, "*"), (c) => {
  for (let x = 1; x < T; x += 6) { c.hline(x, 1, 3, "*"); c.px(x + 1, 1, "!") }
  c.rect(0, 8, T, 8, "~")
})
sprite("agua", { w: T, h: T }, rect(0, 0, T, T, "~"), hline(2, 6, 4, "^"), hline(10, 12, 3, "^"))

// ---------- Decorados del plano ----------

// Raíces que cuelgan bajo los salientes
for (let v = 0; v < 3; v++) {
  sprite(`raiz_${v}`, { w: T, h: 12 }, (c) => {
    const r = c.rng(101 + v)
    for (let n = 0; n < 2 + v % 2; n++) {
      let x = 2 + Math.floor(r() * 12)
      const largo = 4 + Math.floor(r() * 8)
      for (let y = 0; y < largo; y++) {
        c.px(x, y, y < 2 ? "t" : "X")
        if (r() < 0.25) x += r() < 0.5 ? -1 : 1
      }
    }
  })
}

// La entrada al cerro queda cerrada por raíces entrelazadas hasta hablar con el Tigre.
sprite("raices_barrera", { w: 72, h: 44, selout: "k" }, (c) => {
  c.line(2, 39, 20, 7, "t", 4)
  c.line(14, 43, 35, 3, "X", 3)
  c.line(26, 42, 48, 5, "t", 4)
  c.line(42, 42, 68, 11, "X", 3)
  c.line(4, 25, 68, 29, "t", 3)
  c.line(6, 32, 63, 17, "X", 3)
  c.line(4, 37, 19, 34, "H", 2)
  c.line(53, 8, 68, 13, "H", 2)
}, grid(23, 30, "_"))

// Arbustos nevados: hojas oscuras con nieve plateada encima
function arbusto(c, w, h, semilla) {
  const r = c.rng(semilla)
  c.ellipse(Math.floor(w / 2), h - Math.floor(h / 2) - 1, Math.floor(w / 2) - 1, Math.floor(h / 2), "v")
  c.ellipse(Math.floor(w / 2) + 2, h - Math.floor(h / 2), Math.floor(w / 2) - 3, Math.floor(h / 2) - 1, "z")
  // nieve sobre las copas, de la izquierda (luz) hacia la derecha
  for (let x = 1; x < w - 1; x++) {
    for (let y = 0; y < h; y++) {
      if (c.is(x, y, "vz")) {
        c.px(x, y, "N")
        if (r() < 0.6 && c.is(x, y + 1, "vz")) c.px(x, y + 1, x < w / 2 ? "N" : "n")
        break
      }
    }
  }
  c.hline(1, h - 1, w - 2, "z")
}
sprite("mata_nevada_0", { w: 22, h: 12, selout: "k" }, (c) => arbusto(c, 22, 12, 7))
sprite("mata_nevada_1", { w: 16, h: 10, selout: "k" }, (c) => arbusto(c, 16, 10, 9))

// Flor del cielo: tallo fino con tres flores de plata
sprite("flor_cielo", { w: 9, h: 14 },
  line(4, 13, 4, 5, "I"), line(4, 9, 2, 6, "I"), line(4, 8, 7, 4, "I"),
  px(4, 3, "F"), px(3, 4, "f"), px(5, 4, "f"), px(4, 4, "F"), px(4, 5, "f"),
  px(1, 5, "F"), px(2, 5, "f"), px(1, 6, "f"),
  px(7, 3, "F"), px(8, 3, "f"), px(7, 2, "f"),
  px(3, 12, "H"), px(5, 12, "H"))

// Matas de hierba que se mecen (el juego las inclina desde la base)
for (let v = 0; v < 3; v++) {
  sprite(`hierba_${v}`, { w: 9, h: 8 }, (c) => {
    const r = c.rng(121 + v)
    for (let i = 0; i < 5; i++) {
      const x = 1 + i * 2 - (i > 2 ? 1 : 0), alto = 4 + Math.floor(r() * 4)
      c.line(x, 7, x + (i < 2 ? -1 : i > 3 ? 1 : 0), 8 - alto, i % 2 ? "I" : "H")
      c.px(x + (i < 2 ? -1 : i > 3 ? 1 : 0), 8 - alto, "J")
    }
  })
}

// Piedra con musgo
sprite("piedra_musgo", { w: 14, h: 9, selout: "k" },
  ellipse(7, 5, 6, 4, "D"), ellipse(6, 4, 4, 2, "E"), rect(1, 7, 12, 2, "A"),
  hline(3, 1, 6, "Q"), hline(4, 0, 3, "K"), px(2, 2, "Q"), px(9, 2, "Q"))

// Robledal vivo: seis formas distintas y detalles reactivos.
function roble(c, w, h, variante) {
  const r = c.rng(300 + variante)
  const cx = Math.round(w / 2)
  c.rect(cx - 4, Math.round(h * 0.42), 8, Math.round(h * 0.58), "t")
  c.vline(cx - 3, Math.round(h * 0.42), Math.round(h * 0.58), "X")
  c.poly([cx - 12, h - 1, cx - 5, h - 7, cx - 1, h - 1], "t")
  c.poly([cx + 1, h - 1, cx + 6, h - 8, cx + 13, h - 1], "t")
  const copay = variante === 5 ? 9 : 20 + variante * 2
  for (let i = 0; i < 12; i++) {
    const x = cx - w / 3 + Math.floor(r() * (w * 2 / 3))
    const y = copay + Math.floor(r() * Math.max(12, h * 0.22))
    c.ellipse(x, y, 8 + Math.floor(r() * 8), 5 + Math.floor(r() * 5), i % 3 ? "v" : "z")
  }
  c.line(cx, Math.round(h * 0.48), cx - w * 0.28, Math.round(h * 0.22), "t", 3)
  c.line(cx, Math.round(h * 0.42), cx + w * 0.31, Math.round(h * 0.18), "t", 3)
  c.hline(cx - 5, h - 1, 11, "X")
}
sprite("roble_joven", { w: 34, h: 70, selout: "k" }, (c) => roble(c, 34, 70, 0))
sprite("roble_adulto", { w: 48, h: 82, selout: "k" }, (c) => roble(c, 48, 82, 1))
sprite("roble_anciano", { w: 58, h: 96, selout: "k" }, (c) => {
  roble(c, 58, 96, 2)
  c.poly([18, 76, 24, 58, 31, 95, 18, 95], "X")
  c.line(24, 82, 20, 88, "Q")
})
sprite("roble_retorcido", { w: 52, h: 88, selout: "k" }, (c) => {
  roble(c, 52, 88, 3)
  c.poly([22, 88, 28, 68, 25, 38, 34, 45, 31, 70, 35, 88], "t")
})
sprite("roble_hueco", { w: 54, h: 86, selout: "k" }, (c) => {
  roble(c, 54, 86, 4)
  c.ellipse(27, 68, 7, 10, "k")
  c.ellipse(27, 66, 4, 7, "1")
})
sprite("roble_caido", { w: 70, h: 30, selout: "k" }, (c) => {
  c.ellipse(36, 18, 34, 9, "t")
  c.hline(5, 22, 61, "X")
  c.ellipse(10, 14, 8, 7, "v")
  c.line(52, 14, 68, 5, "t", 3)
})

// Robles con rostro casi imperceptible.
sprite("roble_rostro", { w: 58, h: 96, selout: "k" }, (c) => {
  roble(c, 58, 96, 2)
  c.px(24, 54, "z"); c.px(34, 54, "z")
  c.line(27, 66, 31, 66, "X")
  c.px(23, 68, "Q"); c.px(35, 67, "Q")
})

sprite("hongos", { w: 18, h: 11, selout: "k" }, (c) => {
  c.ellipse(5, 4, 5, 3, "Q")
  c.rect(4, 6, 3, 5, "S")
  c.ellipse(13, 7, 4, 2, "K")
  c.rect(12, 8, 2, 3, "S")
})
sprite("rana", { w: 12, h: 8, selout: "k" }, (c) => {
  c.ellipse(6, 5, 5, 3, "H")
  c.px(3, 3, "F"); c.px(9, 3, "F")
})
sprite("ave", { w: 13, h: 8, selout: "k" },
  ellipse(6, 5, 6, 3, "v"), line(10, 5, 13, 4, "v"),
  px(11, 4, "F"), px(8, 2, "k"))
sprite("ardilla", { w: 12, h: 9, selout: "k" },
  ellipse(6, 6, 5, 3, "D"), ellipse(9, 3, 4, 4, "D"),
  px(10, 2, "k"), px(11, 6, "D"), hline(2, 8, 7, "D"))

// Hoja con todo, para el juego (assets/escenario/escenario.png y .json)
sheet("escenario", ["roca_*", "tierra_*", "cima*", "lado_*", "abajo", "pendiente_*", "escalon", "plataforma", "agua*", "raiz_*", "raices_barrera", "mata_nevada_*", "flor_cielo", "hierba_*", "piedra_musgo", "roble_*", "hongos", "rana", "ave", "ardilla"], { pad: 1 })
