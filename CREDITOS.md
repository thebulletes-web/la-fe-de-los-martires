# Créditos

Recursos de terceros usados en *La fe de los Mártires*. Todo lo que no aparece aquí es obra de Lukas Gutiérrez Montoya (ver [LICENSE](LICENSE)).

## Arte, sonido y fuentes

| Recurso | Autor | Licencia | Enlace |
| --- | --- | --- | --- |
| Ninja Adventure Asset Pack (solo los archivos listados abajo, en `assets/ninja-adventure/`) | Pixel-boy y AAA | CC0 1.0, dominio público (texto en `assets/ninja-adventure/LICENSE.txt`) | https://pixel-boy.itch.io/ninja-adventure-asset-pack |
| Ark Pixel Font 12px, proporcional, latín (`assets/fuentes/ark-pixel-12px.woff2`), versión 2026.11.10 | TakWolf | SIL Open Font License 1.1 (texto completo en `assets/fuentes/OFL-ark-pixel.txt`) | https://github.com/TakWolf/ark-pixel-font |

## Software

| Recurso | Autor | Licencia | Enlace |
| --- | --- | --- | --- |
| Phaser 4.2.1 (`lib/phaser.min.js`) | Phaser Studio Inc. | MIT (texto en `lib/LICENCIA-phaser.md`) | https://github.com/phaserjs/phaser |
| inkjs 2.4.0, con compilador (`lib/ink-full.js`) | inkle Ltd. y colaboradores de inkjs | MIT (texto en `lib/LICENCIA-inkjs.md`) | https://github.com/y-lohse/inkjs |

## Archivos usados del paquete Ninja Adventure

Se copiaron solo estos archivos, sin cambios, desde la carpeta `Backgrounds/Tilesets/` del paquete. Algunos colores se ajustan al arrancar el juego, en memoria (los archivos quedan intactos).

| Archivo | Qué se usa |
| --- | --- |
| `assets/ninja-adventure/tilesets/TilesetFloor.png` | Hierba (5 variantes), sendero de tierra con sus bordes y esquinas interiores; bajo el bosque, la hierba se oscurece |
| `assets/ninja-adventure/tilesets/TilesetWater.png` | Lago con sus orillas y esquinas interiores; su hierba pasa al verde de TilesetFloor y el agua se oscurece un poco |
| `assets/ninja-adventure/tilesets/TilesetNature.png` | Árboles pequeños (roble, con el tronco pasado a marrón; abeto; árbol seco), arbustos, arbusto grande, piedras, tronco caído (con la madera pasada a marrón), tocón y matas de hierba |
| `assets/ninja-adventure/LICENSE.txt` | Licencia CC0 del paquete |

Los recortes exactos de cada decorado están en `data/decorados.js`; los del suelo, en `src/suelo.js`.

Dibujado para este juego con matrices de letras (obra de Lukas Gutiérrez Montoya, con los colores del paquete como referencia): el Pacbel, el Tigre, los árboles medianos y grandes, las raíces y la flor del cielo (`data/sprites/`).
