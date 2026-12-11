# Créditos

Recursos de terceros usados en *La fe de los Mártires*. Todo lo que no aparece aquí es obra de Lukas Gutiérrez Montoya (ver [LICENSE](LICENSE)).

## Arte, sonido y fuentes

| Recurso | Autor | Licencia | Enlace |
| --- | --- | --- | --- |
| Ninja Adventure Asset Pack (solo los archivos listados abajo, en `assets/ninja-adventure/`) | Pixel-boy y AAA | CC0 1.0, dominio público (texto en `assets/ninja-adventure/LICENSE.txt`) | https://pixel-boy.itch.io/ninja-adventure-asset-pack |
| Música y sonidos de Ninja Adventure Asset Pack (solo los archivos listados abajo, en `assets/musica/` y `assets/sonidos/`) | Pixel-boy y AAA | CC0 1.0, dominio público | https://pixel-boy.itch.io/ninja-adventure-asset-pack |
| Pixelify Sans, fuente variable (`assets/fuentes/pixelify-sans.ttf`), para las letras de la caja de diálogo | Stefie Justprince y los autores del proyecto Pixelify Sans | SIL Open Font License 1.1 (texto completo en `assets/fuentes/OFL-pixelify-sans.txt`) | https://github.com/eifetx/Pixelify-Sans |
| Ark Pixel Font 12px, proporcional, latín (`assets/fuentes/ark-pixel-12px.woff2`), versión 2026.11.10 | TakWolf | SIL Open Font License 1.1 (texto completo en `assets/fuentes/OFL-ark-pixel.txt`) | https://github.com/TakWolf/ark-pixel-font |

## Software

| Recurso | Autor | Licencia | Enlace |
| --- | --- | --- | --- |
| Phaser 4.2.1 (`lib/phaser.min.js`) | Phaser Studio Inc. | MIT (texto en `lib/LICENCIA-phaser.md`) | https://github.com/phaserjs/phaser |
| pixelfx (núcleo de dibujo y herramienta de hojas de sprites), usado para generar los efectos de `assets/efectos/` | Patch y Hugo Duprez | MIT (texto y avisos en `assets/efectos/LICENCIA-pixelfx.txt`) | https://github.com/patch-gg/pixelfx |
| inkjs 2.4.0, con compilador (`lib/ink-full.js`) | inkle Ltd. y colaboradores de inkjs | MIT (texto en `lib/LICENCIA-inkjs.md`) | https://github.com/y-lohse/inkjs |

## Archivos usados del paquete Ninja Adventure

Se copiaron solo estos archivos, sin cambios, desde la carpeta `Backgrounds/Tilesets/` del paquete. Algunos colores se ajustan al arrancar el juego, en memoria (los archivos quedan intactos).

| Archivo | Qué se usa |
| --- | --- |
| `assets/ninja-adventure/tilesets/TilesetFloor.png` | Hierba (5 variantes), sendero de tierra con sus bordes y esquinas interiores; bajo el bosque, la hierba se oscurece |
| `assets/ninja-adventure/tilesets/TilesetWater.png` | Lago con sus orillas y esquinas interiores; su hierba pasa al verde de TilesetFloor y el agua se oscurece un poco |
| `assets/ninja-adventure/tilesets/TilesetNature.png` | Árboles pequeños (roble, con el tronco pasado a marrón; abeto; árbol seco), arbustos, arbusto grande, piedras, tronco caído (con la madera pasada a marrón), tocón y matas de hierba |
| `assets/ninja-adventure/LICENSE.txt` | Licencia CC0 del paquete |

## Música y sonidos (Ninja Adventure)

Copiados sin cambios desde la carpeta `Audio/` del paquete, con otro nombre.

| Archivo en el juego | Archivo original del paquete | Uso |
| --- | --- | --- |
| `assets/musica/bosque.ogg` | `Audio/Musics/22 - Dream.ogg` | Música provisional del bosque, en bucle |
| `assets/sonidos/paso_hierba_1.wav` | `Audio/Sounds/Elemental/Grass.wav` | Paso sobre la hierba (se alterna con el siguiente) |
| `assets/sonidos/paso_hierba_2.wav` | `Audio/Sounds/Elemental/Grass2.wav` | Paso sobre la hierba |
| `assets/sonidos/paso_sendero.wav` | `Audio/Sounds/Hit & Impact/Impact3.wav` | Paso sobre el sendero |

## Sonido hecho para el juego

`assets/sonidos/fuego_crepitar.wav` (crepitar suave del fuego del Tigre, bucle de 8 s) lo genera `herramientas/crepitar.mjs`; es obra de Lukas Gutiérrez Montoya. Reemplaza al `Fire2.wav` de Ninja Adventure, que sonaba a golpe.

## Efectos de partículas (pixelfx)

Tres efectos escritos para este juego y dibujados con el núcleo de pixelfx (MIT). Cada uno es una hoja PNG con su JSON (cuadros, duración de cada cuadro y si se repite).

| Archivo | Efecto | Uso |
| --- | --- | --- |
| `assets/efectos/brasas.png` y `.json` | Brasas que suben ondulando, se enfrían y se apagan (16×28, 24 cuadros) | Brasas de la melena del Tigre |
| `assets/efectos/destello.png` y `.json` | Estrella plateada diminuta que se abre y se cierra (9×9, 10 cuadros); usa la función `sparkle` de pixelfx | Destellos de las flores del cielo |
| `assets/efectos/luciernaga.png` y `.json` | Punto de luz cuyo halo late despacio (7×7, 24 cuadros) | Luciérnagas |
| `assets/efectos/LICENCIA-pixelfx.txt` | Licencia MIT de pixelfx y su aviso sobre Hugo Duprez | |

No se usa la fuente Patch Pixel ni nada de VfxSmith.

Los recortes exactos de cada decorado están en `data/decorados.js`; los del suelo, en `src/suelo.js`.

Dibujado para este juego con matrices de letras (obra de Lukas Gutiérrez Montoya, con los colores del paquete como referencia): el Pacbel, el Tigre, los árboles medianos y grandes, las raíces y la flor del cielo (`data/sprites/`).
