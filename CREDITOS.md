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
| Pixelcore, usado solo para un estudio visual externo en `arte/luz/`; su motor no forma parte del juego | Shikhar | MIT | https://github.com/xikhar/pixelcore |

## Música y sonidos (Ninja Adventure)

Copiados desde la carpeta `Audio/` del paquete, con otro nombre.

| Archivo en el juego | Archivo original del paquete | Uso |
| --- | --- | --- |
| `assets/musica/bosque.ogg` | `Audio/Musics/22 - Dream.ogg` | Música provisional del bosque, en bucle |
| `assets/musica/bosque.mp3` | La misma pieza, pasada a MP3 por Lukas Gutiérrez Montoya | Copia para Safari |
| `assets/sonidos/paso_hierba_1.wav` | `Audio/Sounds/Elemental/Grass.wav` | Paso sobre la hierba (se alterna con el siguiente) |
| `assets/sonidos/paso_hierba_2.wav` | `Audio/Sounds/Elemental/Grass2.wav` | Paso sobre la hierba |
| `assets/sonidos/paso_roca.wav` | `Audio/Sounds/Hit & Impact/Impact3.wav` | Paso sobre la roca (antes se llamaba `paso_sendero.wav`) |
| `assets/sonidos/paso_agua.wav` | `Audio/Sounds/Elemental/Water1.wav` | Paso dentro del agua del lago |
| `assets/sonidos/lago.wav` | `Audio/Sounds/Ambient/River.wav` | Agua del lago, que solo se oye cerca. Pasado a un solo canal (mono) y 22 050 Hz para que pese menos |

Las láminas de baldosas del paquete (`TilesetFloor.png`, `TilesetWater.png`, `TilesetNature.png`) se usaron hasta la v0.3.1b y se quitaron en la v0.4: el bosque visto de lado está dibujado entero para este juego. Siguen en el historial del repositorio. Se conserva `assets/ninja-adventure/LICENSE.txt` por la música y los sonidos.

## Sonido hecho para el juego

`assets/sonidos/fuego_crepitar.wav` (crepitar suave del fuego del Tigre, bucle de 8 s) lo genera `herramientas/crepitar.mjs`; es obra de Lukas Gutiérrez Montoya. Reemplaza al `Fire2.wav` de Ninja Adventure, que sonaba a golpe. Desde la v0.4.1 vuelve a sonar junto al Tigre: solo cerca de él, y se apaga cuando se va.

`assets/sonidos/tigre_grunido.wav` (gruñido bajo del Tigre, 1,6 s) lo genera `herramientas/grunido.mjs` a partir de pulsos graves y ruido filtrado; es obra de Lukas Gutiérrez Montoya.

## Efectos de partículas (pixelfx)

Efectos escritos para este juego y dibujados con el núcleo de pixelfx (MIT). Cada uno es una hoja PNG con su JSON (cuadros, duración de cada cuadro y si se repite).

| Archivo | Efecto | Uso |
| --- | --- | --- |
| `assets/efectos/brasas.png` y `.json` | Brasas que suben ondulando, se enfrían y se apagan (16×28, 24 cuadros) | Brasas que suben de la melena del Tigre |
| `assets/efectos/destello.png` y `.json` | Estrella plateada diminuta que se abre y se cierra (9×9, 10 cuadros); usa la función `sparkle` de pixelfx | Destellos de las flores del cielo |
| `assets/efectos/luciernaga.png` y `.json` | Punto de luz cuyo halo late despacio (7×7, 24 cuadros) | Luciérnagas |
| `assets/efectos/polvo.png` y `.json` | Nubecilla de polvo que se abre y se deshace (11 cuadros) | Pasos al correr y frenazos. Fuente: `arte/efectos/polvo.js` |
| `assets/efectos/aterrizaje.png` y `.json` | Polvo que sale a los dos lados (13 cuadros) | Al aterrizar. Fuente: `arte/efectos/aterrizaje.js` |
| `assets/efectos/onda.png` y `.json` | Dos anillos de agua que se abren y se apagan (28×8, 15 cuadros); usa la función `ring` de los efectos de agua de pixelfx | Ondas de cada paso dentro del lago. Fuente: `arte/efectos/onda.js` |
| `assets/efectos/LICENCIA-pixelfx.txt` | Licencia MIT de pixelfx y su aviso sobre Hugo Duprez | |

No se usa la fuente Patch Pixel ni nada de VfxSmith.

## Retratos de la novela

`assets/retratos/pacbel.png` y `assets/retratos/tigre.png` son recortes de las ilustraciones de la novela *La fe de los Mártires*, de Lukas Gutiérrez Montoya, con todos los derechos reservados. Se muestran en la caja de diálogo.

## Arte dibujado para el juego

El Tigre (`arte/pxl/tigre.px.js`), el Pacbel (incluidas las animaciones de derrumbe y rescate), las baldosas, la barrera de raíces, los decorados del bosque y todas las capas del fondo son obra de Lukas Gutiérrez Montoya, dibujados con código para este juego (`arte/pxl/`), con la paleta propia del juego. No se copió ni se calcó arte de ningún otro juego. Se dibujan con la herramienta pxl:

| Herramienta | Autor | Licencia | Enlace |
| --- | --- | --- | --- |
| pxl (lenguaje para dibujar pixel art con código) | crsolver y uilianks | MIT. Solo se usa para crear las imágenes: no forma parte del juego ni se sube al repositorio | https://github.com/uilianks/pxl |
