// Las capas del fondo y del primer plano, de lejos a cerca.
//
// Cada capa es una imagen de assets/capas/ (se dibujan con arte/pxl/capas.px.js y se
// pueden reemplazar por otra imagen con el mismo nombre).
//
//   velocidad    cuánto se desplaza al moverse la cámara en horizontal:
//                0 = quieta (el cielo), 1 = como el suelo, más de 1 = por delante
//   velocidadY   lo mismo en vertical (al subir al camino alto o bajar al lago)
//   y            fila de la pantalla donde queda el borde de arriba de la imagen
//                cuando la cámara está abajo del todo (junto al lago)
//   repetir      la imagen se repite a lo ancho, sin fin
//   relleno      color que rellena desde el borde de abajo de la imagen hasta el
//                final de la pantalla (para que nunca se vea un hueco)
//   deriva       píxeles por segundo que se mueve sola (nubes)
//   alfa         transparencia (1 = opaca)
//   piezas       imágenes sueltas: "en" es la columna del mapa (data/bosque.js) donde la
//                pieza queda en el centro de la pantalla; "y" como arriba
//
// El plano jugable (6) es el escenario de data/bosque.js.

export const CAPAS = [
  // 1. Cielo nocturno con degradado, luna y estrellas
  { imagen: 'cielo', velocidad: 0, velocidadY: 0, y: 0 },
  // 2. La cordillera Déin Nártex, con nieve plateada, y nubes en capas
  { imagen: 'montanas', velocidad: 0.05, velocidadY: 0.03, y: 36, repetir: true, relleno: '#1a2238' },
  { imagen: 'nubes', velocidad: 0.08, velocidadY: 0.04, y: 22, repetir: true, deriva: 2.5, alfa: 0.85 },
  // 3. Bosque lejano en silueta y la copa del Colosal Roble asomando sobre todo
  { velocidad: 0.16, velocidadY: 0.1, piezas: [{ imagen: 'pieza_roble', en: 150, y: 23 }] },
  { imagen: 'bosque_lejano', velocidad: 0.2, velocidadY: 0.14, y: 64, repetir: true, relleno: '#162330' },
  // Luz estática suave de luna; se apaga con el Silencio
  { imagen: 'luz_bosque', velocidad: 0.38, velocidadY: 0.26, y: 0, repetir: true, alfa: 0.08, luzAmbiente: true },
  // 4. Bosque medio, por delante de los rayos
  { imagen: 'bosque_medio', velocidad: 0.38, velocidadY: 0.26, y: 50, repetir: true, relleno: '#19292f' },
  // 5. Árboles grandes cercanos y ruinas con musgo
  {
    velocidad: 0.7, velocidadY: 0.55, piezas: [
      { imagen: 'pieza_ruina_0', en: 8, y: 52 },
      { imagen: 'pieza_arbol_0', en: 22, y: -18 },
      { imagen: 'pieza_roble_joven', en: 46, y: 84 },
      { imagen: 'pieza_ruina_1', en: 66, y: 70 },
      { imagen: 'pieza_roble_retorcido', en: 86, y: -48 },
      { imagen: 'pieza_ruina_0', en: 104, y: 56 },
      { imagen: 'pieza_roble_hueco', en: 122, y: 38 },
      { imagen: 'pieza_roble_anciano', en: 150, y: -46 },
      { imagen: 'pieza_ruina_1', en: 168, y: 68 },
      { imagen: 'pieza_roble_caido', en: 184, y: 92 },
      { imagen: 'pieza_roble_hueco', en: 198, y: -34 },
      { imagen: 'pieza_roble_anciano', en: 210, y: -46 },
    ],
  },
  // 6. (el plano jugable)
  'escenario',
  // 7. Primer plano: hierba alta en los bordes, sin ramas sobre las copas
  {
    velocidad: 1.3, velocidadY: 1.15, alfa: 0.55, delante: true, piezas: [
      { imagen: 'pieza_hierba_alta', en: 14, y: 176 },
      { imagen: 'pieza_hierba_alta', en: 34, y: 180 },
      { imagen: 'pieza_hierba_alta', en: 58, y: 180 },
      { imagen: 'pieza_hierba_alta', en: 92, y: 178 },
      { imagen: 'pieza_hierba_alta', en: 120, y: 178 },
      { imagen: 'pieza_hierba_alta', en: 140, y: 180 },
      { imagen: 'pieza_hierba_alta', en: 172, y: 180 },
      { imagen: 'pieza_hierba_alta', en: 197, y: 180 },
    ],
  },
];
