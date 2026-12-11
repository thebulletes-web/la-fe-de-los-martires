// Generado por herramientas/arte.mjs a partir de data/paleta.js. No editar a mano.
pal({
  "0": "#2b3452",
  "1": "#070b17",
  "2": "#0c1324",
  "3": "#131c33",
  "4": "#1d2843",
  "5": "#2a3354",
  "6": "#1a2238",
  "7": "#232d49",
  "8": "#2f3b5b",
  "9": "#1e2640",
  "k": "#101519",
  "W": "#ffffff",
  "B": "#f2eaf1",
  "b": "#c4bfd3",
  "o": "#1d2333",
  "h": "#a6a5b4",
  "g": "#7a798c",
  "d": "#4f4e60",
  "M": "#e3e2ea",
  "m": "#bdbcca",
  "S": "#cdd6e6",
  "s": "#a9b0c0",
  "G": "#5c6375",
  "p": "#34333f",
  "@": "#1d1016",
  "$": "#351d27",
  "%": "#40212a",
  "&": "#5c2f35",
  "+": "#7d4540",
  "C": "#fce2ca",
  "c": "#d2b37d",
  "q": "#8f3e56",
  "r": "#d14b34",
  "R": "#e46d3a",
  "O": "#ff9554",
  "Y": "#ffe18d",
  "L": "#463f68",
  "l": "#6f6295",
  "U": "#f1f3f7",
  "u": "#c2cbe0",
  "e": "#8b97b8",
  "n": "#6f7c9c",
  "N": "#b4c0d8",
  "a": "#3c4767",
  "i": "#111b26",
  "j": "#162330",
  "w": "#19292f",
  "x": "#213833",
  "y": "#2c4840",
  "z": "#223b37",
  "v": "#2f5047",
  "V": "#3f6656",
  "Z": "#5a8470",
  "X": "#231e29",
  "t": "#342c3a",
  "T": "#4a3f4f",
  "A": "#2c3340",
  "D": "#3f4858",
  "E": "#5f6a7e",
  "Q": "#3e5a48",
  "K": "#5b7c5f",
  "I": "#29463d",
  "H": "#3a6152",
  "J": "#5d8c70",
  "-": "#24222b",
  "=": "#36323d",
  "~": "#1a2b40",
  "^": "#24405a",
  "*": "#3e6582",
  "!": "#9cbcd2",
  "f": "#a8b8cf",
  "F": "#e4ecf5",
})
ramps("kdghmMW", "bBW", "kGsSW", "kpd", "@$%&+", "qrROY", "cC", "12345Ll", "uU", "678nN", "90a", "kij", "kwxy", "kzvVZ", "kXtT", "kADE", "kQK", "kIHJ", "k-=", "~^*!", "fF")

// Luz (0 a 1) de cada color, para limpiarSueltos
const _LUZ = {"0":0.2,"1":0.04,"2":0.07,"3":0.11,"4":0.16,"5":0.2,"6":0.13,"7":0.18,"8":0.23,"9":0.15,"k":0.08,"W":1,"B":0.93,"b":0.76,"o":0.14,"h":0.65,"g":0.48,"d":0.31,"M":0.89,"m":0.74,"S":0.84,"s":0.69,"G":0.39,"p":0.2,"@":0.08,"$":0.14,"%":0.16,"&":0.22,"+":0.32,"C":0.9,"c":0.71,"q":0.32,"r":0.4,"R":0.51,"O":0.65,"Y":0.88,"L":0.26,"l":0.41,"U":0.95,"u":0.79,"e":0.59,"n":0.48,"N":0.75,"a":0.28,"i":0.1,"j":0.13,"w":0.15,"x":0.2,"y":0.26,"z":0.21,"v":0.28,"V":0.36,"Z":0.48,"X":0.12,"t":0.18,"T":0.26,"A":0.2,"D":0.28,"E":0.41,"Q":0.32,"K":0.45,"I":0.25,"H":0.34,"J":0.5,"-":0.14,"=":0.2,"~":0.16,"^":0.23,"*":0.37,"!":0.72,"f":0.71,"F":0.92}
// contorno: si el dibujo lleva contorno (selout), el aire de alrededor cuenta como ese color
function limpiarSueltos(c, umbral = 0.22, contorno = null) {
  const vacio0 = (k) => !k || k === "."
  const leer = (x, y) => { const k = c.key(x, y); return vacio0(k) && contorno ? contorno : k }
  const vacio = vacio0
  const cambios = []
  for (let y = 1; y < c.h - 1; y++) for (let x = 1; x < c.w - 1; x++) {
    const k = c.key(x, y)
    if (vacio(k)) continue
    if (!contorno && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => vacio(c.key(x + dx, y + dy)))) continue
    const cuenta = {}
    let solo = true
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue
      const v = leer(x + dx, y + dy)
      if (v === k) solo = false
      if (!vacio(v) && v !== contorno) cuenta[v] = (cuenta[v] || 0) + 1
    }
    if (!solo) continue
    const dif = (v) => Math.abs((_LUZ[k] ?? 0) - (_LUZ[v] ?? 0))
    const mejor = Object.keys(cuenta).sort((p, q) => dif(p) - dif(q) || cuenta[q] - cuenta[p])[0]
    if (mejor && Math.abs((_LUZ[k] ?? 0) - (_LUZ[mejor] ?? 0)) < umbral) cambios.push([x, y, mejor])
  }
  for (const [x, y, k] of cambios) c.px(x, y, k)
}
// Llamada al principio de un dibujo: todo lo que se pinte con una función se limpia al final
function limpiarAlDibujar(contorno = null) {
  const envolver = (f) => (...args) => {
    const i = args.length - 1
    if (typeof args[i] === "function") { const g = args[i]; args[i] = (c, ...r) => { const v = g(c, ...r); limpiarSueltos(c, 0.22, contorno); return v } }
    return f(...args)
  }
  sprite = envolver(sprite); scene = envolver(scene); anim = envolver(anim)
}
