# La fe de los Mártires

Videojuego de aventura 2D visto de lado, basado en la novela *La fe de los Mártires* de Lukas Gutiérrez Montoya. Es una aventura de exploración tranquila: sin marcadores, sin números en pantalla y sin menús de más.

**Versión actual: v0.4, «El bosque de lado».** El juego deja la vista desde arriba y pasa a verse de lado, como un juego de plataformas suave. El Pacbel, el más viejo y sabio de los suyos, recorre de Oeste a Este el Bosque de la Frontera Este, de noche: un camino bajo junto al lago y uno alto sobre raíces y rocas, que se separan y se vuelven a juntar, hasta un gran claro al Este. Detrás, siete capas de fondo que se mueven a distinta velocidad: el cielo con la luna, la cordillera Déin Nártex con nieve plateada, el bosque lejano con la copa del Colosal Roble, el bosque medio, árboles grandes y ruinas con musgo, el suelo y, por delante, hierba alta y ramas. En esta versión todavía no hay personajes con quien hablar: el Tigre vuelve en la siguiente (P4b), en el claro del Este.

## Jugar en línea

https://thebulletes-web.github.io/la-fe-de-los-martires/

Controles con teclado:

- Flechas o A/D: caminar.
- Shift (mantener): correr.
- Espacio, W o flecha arriba: saltar. Si sueltas pronto, el salto es más bajo.
- X o K: impulso, un avance corto y rápido. También vale una vez en cada salto, en el aire.
- E: hablar (en esta versión no hay nadie con quien hablar).
- M: silenciar o devolver el sonido.

Con mando (Xbox, PlayStation u otro que el navegador reconozca):

- Palanca izquierda o cruceta: caminar. Con la palanca a fondo, corre.
- Gatillo derecho o botón superior derecho (mantener): correr.
- A (cruz en PlayStation): saltar. X (cuadrado): impulso. B (círculo): hablar.

El sonido empieza con la primera tecla que pulses (los navegadores no dejan sonar una página antes) y entra poco a poco.

## Probarlo en tu computador

El juego usa módulos de JavaScript, así que el navegador no lo abre con doble clic en `index.html`: necesita servirse desde un servidor local.

La forma más sencilla, en Visual Studio Code:

1. Instala la extensión gratuita **Live Server** (de Ritwick Dey).
2. Abre esta carpeta en VS Code.
3. Haz clic derecho sobre `index.html` y elige **Open with Live Server**.

El juego se abre en el navegador y se recarga solo cada vez que guardas un archivo.

## Escribir y corregir los diálogos con Inky

Los diálogos están en `data/dialogos/`, un archivo `.ink` por conversación (por ejemplo `tigre.ink`, que se conserva para cuando el Tigre vuelva en P4b; en v0.4 no se lanza). Se escriben en **Ink**, un lenguaje para historias con opciones, y se editan con **Inky**, el editor gratuito de sus autores.

1. Descarga Inky desde https://github.com/inkle/inky/releases (en la última versión, el archivo para Windows termina en `windows-x64.zip`). Descomprímelo y abre `Inky.exe`. No necesita instalación.
2. En Inky, elige **File → Open…** y abre `data/dialogos/tigre.ink`.
3. A la izquierda está el texto y a la derecha una vista previa donde puedes jugar la conversación con sus opciones.
4. Corrige lo que quieras y guarda con **Ctrl + S**.
5. Recarga el juego en el navegador. **No hace falta exportar nada**: el juego lee el archivo `.ink` directamente y lo compila al cargar.

Convención de escritura (también explicada al inicio de cada archivo):

- Una línea que empieza con un nombre y dos puntos la dice ese personaje, con su retrato: `El Tigre: Acabo de regresar…`
- Una línea sin nombre es del narrador: sin retrato ni nombre, en plateado.
- Las líneas largas se reparten solas en varias cajas de hasta 3 líneas, sin cortar palabras.

Si un diálogo tiene un error de escritura, el juego lo avisa en la consola del navegador (tecla F12). Inky lo marca en rojo.

**Diálogo nuevo:** crea el archivo `data/dialogos/<nombre>.ink` y añade el nombre a `data/dialogos/lista.js`.

**Personaje nuevo:** añádelo a `data/personajes.js` con el nombre exacto que usas antes de los dos puntos.

**Balance oculto:** las variables `esperanza` y `silencio` (declaradas con `VAR` en los `.ink`) se comparten entre todas las conversaciones y se guardan en `src/estado.js`. No se muestran en pantalla: las usarán el Silencio y los finales.

## Tecnología

- Motor: **Phaser 4.2.1** (`lib/phaser.min.js`). El movimiento del Pacbel no usa la física de Phaser: tiene la suya, a paso fijo (120 veces por segundo), para que el salto se sienta igual en cualquier pantalla.
- Diálogos: **inkjs 2.4.0** con compilador incluido (`lib/ink-full.js`). Se quitó solo su última línea, una referencia a un archivo de depuración que no se incluye.
- Fuentes: **Ark Pixel 12px** para los textos del juego y **Pixelify Sans** para la caja de diálogo (`assets/fuentes/`). Fuente, tamaños, colores y opacidad de la caja: `data/cajaDialogo.js`.
- Arte: el Pacbel, las baldosas, los decorados y las capas del fondo están dibujados con código con **pxl** (archivos `.px.js` en `arte/pxl/`), con la paleta del juego. Ver «Retocar el arte».
- Efectos de partículas (destello, luciérnaga, polvo, aterrizaje): hojas generadas con **pixelfx** (MIT), en `assets/efectos/`.
- Música provisional y sonidos: **Ninja Adventure** (CC0), solo los archivos usados.
- Todo está guardado en el repositorio, sin depender de un CDN.
- Sin herramientas de compilación para jugar: solo HTML, JavaScript (módulos ES) y archivos estáticos. Node.js solo hace falta para volver a dibujar el arte.
- Publicado con GitHub Pages desde la rama `main`, carpeta raíz.

## Hoja de escala

Todo el arte respeta estas medidas (en píxeles del juego). La pantalla interna mide **384×216** (`data/pantalla.js`) y se amplía siempre por un número entero (×2, ×3, ×4, ×5…), nunca con decimales: lo que sobra de la ventana queda como borde oscuro. En una pantalla Full HD (1920×1080) se ve a ×5, sin bordes.

| Elemento | Medida | Notas |
| --- | --- | --- |
| Pantalla | 384×216 | 24 baldosas de ancho y 13,5 de alto |
| Baldosa | 16×16 | Una letra del mapa = una baldosa |
| El bosque | 192×24 baldosas (3072×384 px) | 8 pantallas de ancho |
| El Pacbel | 16×32 de cuerpo | El manto puede sobresalir; cada cuadro mide 32×36 (34×38 con el contorno) |
| Salto | unas 2,5 baldosas de alto | Un escalón de media baldosa (8 px) lo sube solo |
| Arbustos nevados | 24×14 y 18×12 | |
| Piedra con musgo | 16×11 | |
| Flor del cielo | 9×14 | Plateada, con halo |
| Árboles grandes cercanos | 200×200 y 170×180 | Capa 5, copa ancha |
| Ruinas | 96×110 y 34×90 | Capa 5, con musgo |
| Copa del Colosal Roble | 300×200 | Capa 3, sobresale por encima de todo |

Estilo: luz de luna desde arriba a la izquierda, rampas de 3 o 4 tonos por color, contorno oscuro solo donde hace falta (contorno selectivo) y el fuego como único acento cálido.

## Retocar el arte

Todo el arte nuevo se dibuja con **pxl** (gratuita, licencia MIT, https://github.com/uilianks/pxl), una herramienta que convierte un archivo de texto con instrucciones de dibujo en imágenes PNG. En este computador está en `.claude/skills/pxl-pixel-art/`; esa carpeta no se sube al repositorio. En otro computador, descarga pxl y ponlo en esa misma carpeta.

| Archivo | Contenido | Sale en |
| --- | --- | --- |
| `arte/pxl/pacbel.px.js` | El Pacbel de lado: cabeza dibujada píxel a píxel y cuerpo por poses; todas sus animaciones | `assets/sprites/pacbel.png` y `.json` |
| `arte/pxl/escenario.px.js` | Baldosas del suelo (tierra, roca, cimas, pendientes, escalón, raíz, agua) y decorados | `assets/escenario/escenario.png` y `.json` |
| `arte/pxl/capas.px.js` | Las capas del fondo y del primer plano | `assets/capas/*.png` |
| `data/paleta.js` | Los colores: qué color es cada letra, y sus rampas | |

Para volver a dibujar después de un cambio, con [Node.js](https://nodejs.org) instalado (gratuito), abre una terminal en la carpeta del juego y escribe:

```
node herramientas/arte.mjs            (todo)
node herramientas/arte.mjs pacbel     (solo el Pacbel)
```

Luego recarga el juego. La herramienta copia la paleta de `data/paleta.js` al dibujo, construye las imágenes y las deja en su sitio. También funde los píxeles sueltos que no aportan nada.

**Retocar al Pacbel.**

- La **cabeza** (`_cabeza`, mirando a la derecha) es una matriz de letras: cada letra es un píxel del color que dice `data/paleta.js` y el punto `.` es transparente. Cambia una letra y vuelve a dibujar. `_cabeza_ojos_cerrados` y `_cabeza_frente` (para el giro) están justo debajo.
- El **cuerpo** se dibuja con la función `pacbel(c, pose)`. Cada animación, al final del archivo, es una lista de poses: dónde van los pies, cuánto se inclina, cuánto vuela el manto (`vuelo`), si la barba se retrasa (`barba`), dónde cae la punta de la capucha (`punta`), etc. Por ejemplo, para que corra más inclinado, sube `inclina` en las poses de `pacbel_correr`.
- Si cambias lo que avanza el pie en cada cuadro de caminar o correr, cambia también `pasoCaminar` o `pasoCorrer` en `data/movimiento.js`, para que los pies no resbalen.
- Para ver un cuadro en letras con su regla de filas y columnas: `node .claude/skills/pxl-pixel-art/bin/pxl.js ascii arte/pxl/pacbel.px.js pacbel_caminar`.
- Para revisar el dibujo: `node .claude/skills/pxl-pixel-art/bin/pxl.js lint arte/pxl/pacbel.px.js` avisa de píxeles sueltos, esquinas dobles y sombras mal puestas.

| Animación | Cuadros |
| --- | --- |
| `pacbel_reposo` | 6, respirando |
| `pacbel_mirar`, `pacbel_acomodar` | 6 cada una: mira hacia atrás o se acomoda la capucha, cada pocos segundos |
| `pacbel_caminar` | 8 |
| `pacbel_correr` | 8, inclinado hacia delante |
| `pacbel_salto_impulso`, `_subida`, `_alto`, `_caida`, `_aterrizaje` | 1, 2, 1, 2 y 2 (al aterrizar se encoge un instante) |
| `pacbel_impulso` | 3, con estela de siluetas plateadas |
| `pacbel_girar`, `pacbel_frenar` | 3 y 4: el manto sigue un momento y se asienta |

## Movimiento del Pacbel: `data/movimiento.js`

Todos los números que deciden cómo se siente moverse están en `data/movimiento.js`, con comentarios. Velocidades en píxeles por segundo y tiempos en milisegundos (una baldosa = 16 px).

| Valor | Qué hace |
| --- | --- |
| `velocidadCaminar`, `velocidadCorrer` | Velocidad máxima al caminar y al correr |
| `tiempoAcelerar`, `tiempoFrenar` | Cuánto tarda en llegar a esa velocidad y en pararse: más alto = más peso |
| `controlEnElAire` | Cuánto se puede corregir en el aire (1 = como en el suelo) |
| `enElAgua` | Lo que frena el agua del lago |
| `subidaSola` | Altura del escalón que sube sin saltar (8 = media baldosa) |
| `velocidadSalto` | Fuerza del salto: más alto = salta más |
| `gravedad`, `gravedadCaida` | Peso al subir y al bajar (cae algo más rápido de lo que sube) |
| `cortarSalto` | Al soltar el salto pronto, cuánto se conserva de la subida (salto de altura variable) |
| `caidaMaxima` | Velocidad máxima de caída |
| `margenBorde` | Tiempo para saltar aún después de salir de un borde |
| `margenSalto` | Un salto pulsado justo antes de tocar el suelo vale igual |
| `velocidadImpulso`, `duracionImpulso`, `pausaImpulso` | Fuerza, duración y espera mínima del impulso |
| `siluetas`, `vidaSilueta` | Cuántas siluetas plateadas deja el impulso y cuánto duran |
| `pasoCaminar`, `pasoCorrer` | Píxeles que avanza por cuadro de animación (los pies no resbalan) |
| `cuadroReposo`, `esperaVariaciones`, `pausaVariaciones` | Ritmo de la respiración y cada cuánto mira atrás o se acomoda la capucha |
| `cuadroGiro`, `cuadrosFrenar`, `velocidadParaFrenar` | Ritmo del giro y del frenazo |
| `cuadrosAterrizaje`, `caidaConPolvo` | Lo que dura el encogerse al aterrizar y desde qué caída levanta polvo |
| `adelantoCamara` | Cuánto se adelanta la cámara hacia donde mira el Pacbel |
| `suavidadCamara`, `suavidadCamaraVertical` | Lo suave que lo sigue (más bajo = más suave) |
| `franjaVertical`, `alturaPacbelEnPantalla` | Cuándo se mueve la cámara en vertical y a qué altura de la pantalla queda el Pacbel |

La animación de caminar y correr avanza con la distancia recorrida, no con el reloj: así los pies nunca resbalan, ni al acelerar ni al frenar.

## La noche: `data/ambiente.js`

Todos los valores de la noche están en `data/ambiente.js`, con comentarios.

**Filtro de color (`noche`).** Se aplica a todo el mundo; las luces, los textos y la caja de diálogo quedan fuera. El arte ya está pintado de noche, así que el filtro es suave.

| Valor | Qué hace |
| --- | --- |
| `brillo` | 1 sin cambio; más bajo, más oscuro |
| `saturacion` | 0 sin cambio; los negativos apagan los colores |
| `tinte` | Cuánto se conserva de cada canal (`rojo`, `verde`, `azul`) |

Para más adelante (el Silencio): `this.cambiarAmbiente({ brillo: 0.3 }, 6000)` en la escena del bosque pasa a otros valores poco a poco, en el tiempo indicado.

**Luces (`luces`).**

| Valor | Qué hace |
| --- | --- |
| `claros` | Los rayos de luna entre las copas: columna del mapa (`x`) y ancho, en baldosas |
| `intensidadClaros` | Fuerza de esa luz |
| `colorLuna` | Color de la luz de luna (también del polvo de los rayos y del brillo del agua) |
| `brilloFlores`, `colorFlores` | Halo plateado de las flores del cielo |
| `pausaDestelloFlores` | Pausa mínima y máxima entre destellos de flores |
| `pausaBrilloAgua` | Pausa entre brillos que se deslizan sobre el lago |

**Partículas (`particulas`).** Pocas y suaves: nada debe tapar al Pacbel.

| Valor | Qué hace |
| --- | --- |
| `luciernagas`, `luciernagasLago` | Luciérnagas en todo el bosque y cuántas de ellas viven junto al lago |
| `pausaHojas` | Pausa entre hojas que caen |
| `polvoPorClaro` | Motas de polvo que flotan en cada rayo de luna |
| `niebla`, `nieblaLago` | Niebla de los bordes de la pantalla y niebla baja sobre el agua |
| `mecerHierba` | Cuánto se mece la hierba |

**Sonido (`sonido`).** Volúmenes de 0 (silencio) a 1 (máximo).

| Valor | Qué hace |
| --- | --- |
| `fundidoEntrada` | Tiempo que tarda todo en llegar a su volumen tras la primera tecla |
| `pasosHierba`, `pasosRoca`, `pasosAgua` | Volumen de los pasos según lo que pisa |
| `aterrizaje` | Volumen del golpe al caer |
| `lago.volumen`, `lago.distanciaPlena`, `lago.distanciaSilencio`, `lago.curva`, `lago.suavizado` | El agua del lago, que solo se oye cerca (distancias en baldosas) |

El volumen de la música está en `data/musica.js`.

## Cambiar la música

La música del bosque se carga siempre del mismo archivo: `assets/musica/bosque.ogg` (y, si el navegador no reproduce OGG, `assets/musica/bosque.mp3`). Para poner tu música basta con reemplazar ese archivo por el tuyo, con el mismo nombre. No hay que tocar el código.

- **Formato:** OGG (Vorbis) es el principal. Añade también una copia en MP3 con el nombre `bosque.mp3` para Safari en Mac y iPhone, que no siempre reproduce OGG. Ahora están los dos.
- **Calidad recomendada:** 44,1 kHz, estéreo, OGG calidad 5 o 6 (unos 160 kbps) y MP3 de 160 a 192 kbps. Más calidad pesa más y tarda más en cargar, sin que se note en un juego.
- **Volumen:** cámbialo en `data/musica.js` (`volumen`, de 0 a 1). Ahí también se elige si se repite (`bucle`).
- **Bucle sin cortes:** la pieza vuelve a empezar al terminar. Para que no se note el salto:
  1. Que la pieza no tenga silencio al principio ni al final: recórtalo.
  2. Que el final enlace con el principio (mismo tempo, mismo acorde o una nota que lleve al primer compás).
  3. Corta en un punto donde la onda pase por cero. En **Audacity** (gratuito): selecciona el tramo, menú **Seleccionar → En cruces por cero** (tecla Z) y recorta.
  4. Exporta en Audacity con **Archivo → Exportar → Exportar como OGG** y luego como MP3.
  5. Evita los fundidos de salida: con bucle se oye el volumen bajar y volver a subir.

Para añadir otra pieza (por ejemplo, para otra zona), añade una entrada en `data/musica.js` con sus archivos.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Página del juego |
| `src/main.js` | Configuración de Phaser, la versión (`VERSION`) y la ampliación entera |
| `src/scenes/Arranque.js` | Carga imágenes, sonidos y diálogos, y crea las texturas hechas con código |
| `src/scenes/Bosque.js` | El bosque: escenario, capas, el Pacbel, la cámara y las conversaciones |
| `src/scenes/Dialogo.js` | La caja de diálogo, reutilizable por todos los personajes |
| `src/escenario.js` | Lee `data/bosque.js`: qué es sólido, pendientes, raíces, agua, y dibuja el suelo eligiendo cada baldosa según sus vecinas |
| `src/fondo.js` | Las capas del fondo y del primer plano, con su desplazamiento (parallax) |
| `src/pacbel.js` | Movimiento, salto, impulso y animación del Pacbel |
| `src/controles.js` | Teclado y mando juntos |
| `src/ambiente.js` | El filtro de color de la noche y `cambiarAmbiente` |
| `src/luces.js` | Rayos de luna, halos y destellos de flores y brillo del agua |
| `src/particulas.js` | Luciérnagas, hojas, polvo de los rayos, niebla, hierba que se mece y polvo de los pasos |
| `src/sonido.js` | Música, pasos según el suelo, el lago y la tecla M |
| `src/sonidoCercano.js` | Sonido en bucle que sale de un punto y solo se oye cerca (reutilizable) |
| `src/capaNitida.js` | Lienzo encima del juego, a resolución real: letras de la caja de diálogo (y, más adelante, retratos) |
| `src/texturasNoche.js` | Texturas de luz, niebla, hojas y motas, dibujadas con código |
| `src/dialogos.js` | Lee y compila los archivos `.ink` |
| `src/estado.js` | Estado de la partida y balance oculto |
| `src/fuente.js` | Texto pixel nítido |
| `src/retratos.js` | Retratos de la caja de diálogo |
| `src/dibujo.js` | Ayudas para dibujar con código (retratos, caja) |
| `data/pantalla.js` | Resolución interna (384×216) y medida de la baldosa |
| `data/bosque.js` | El Bosque de la Frontera Este, editable como texto |
| `data/capas.js` | Las capas del fondo: imagen, velocidad y altura |
| `data/movimiento.js` | Cómo se mueve el Pacbel y cómo lo sigue la cámara |
| `data/ambiente.js` | La noche: color, luces, partículas y volúmenes |
| `data/cajaDialogo.js` | La caja de diálogo: fuente, tamaños, colores y opacidad |
| `data/musica.js` | Lista de música: archivos, volumen y bucle |
| `data/paleta.js` | Paleta del juego y sus rampas |
| `data/personajes.js` | Personajes que hablan: nombre, colores y retrato |
| `data/dialogos/` | Diálogos en Ink y su lista |
| `arte/pxl/` | El arte dibujado con pxl (`.px.js`); `out/` es temporal y no se sube |
| `arte/efectos/` | Los efectos de polvo y aterrizaje, para pixelfx |
| `assets/sprites/` | El Pacbel (hoja PNG y JSON) |
| `assets/escenario/` | Baldosas y decorados (hoja PNG y JSON) |
| `assets/capas/` | Imágenes de las capas del fondo y del primer plano |
| `assets/efectos/` | Hojas de efectos de pixelfx (PNG y JSON) y su licencia |
| `assets/fuentes/` | Fuentes y sus licencias |
| `assets/musica/` | Música (`bosque.ogg` y `bosque.mp3`) |
| `assets/sonidos/` | Pasos, aterrizaje, lago y (para P4b) fuego |
| `assets/retratos/` | Retratos |
| `assets/ninja-adventure/` | Licencia del paquete Ninja Adventure |
| `lib/` | Phaser e inkjs |
| `herramientas/arte.mjs` | Vuelve a dibujar el arte de `arte/pxl/` (`node herramientas/arte.mjs`) |
| `herramientas/efectos.mjs` | Vuelve a generar los efectos de polvo con pixelfx (necesita pixelfx en `F:\recursos\pixelfx\pixelfx-main`) |
| `herramientas/crepitar.mjs` | Genera el sonido del fuego (`node herramientas/crepitar.mjs`) |

### Retratos

Los retratos miden 64×64. Para usar uno real, guarda la imagen en `assets/retratos/` con el `id` del personaje (por ejemplo `el-tigre.png`) y cambia `imagen: false` a `imagen: true` en `data/personajes.js`.

### Editar el bosque: `data/bosque.js`

El bosque son **8 bloques de 24×24 letras**, uno por pantalla, de Oeste a Este. Cada letra es una baldosa de 16×16. Para cambiar el terreno basta con cambiar letras, guardar y recargar: nada es al azar, el bosque sale igual siempre. Todas las filas de un bloque deben medir 24 y cada bloque tener 24 filas.

Terreno:

| Letra | Qué es |
| --- | --- |
| `.` | Aire |
| `#` | Tierra. Si tiene aire encima, lleva hierba (pasos de hierba) |
| `R` | Roca. Si tiene aire encima, roca desnuda con musgo (pasos de roca) |
| `a` `b` | Pendiente suave que sube hacia el Este. Siempre juntas y en la misma fila, `ab`: suben una baldosa en dos |
| `c` `d` | Pendiente suave que baja hacia el Este. Siempre juntas y en la misma fila, `cd` |
| `_` | Escalón bajo (media baldosa): el Pacbel lo sube solo, sin saltar |
| `=` | Raíz gruesa: se atraviesa desde abajo y se pisa desde arriba |
| `~` | Agua poco honda del lago: se camina por dentro, más despacio |

Debajo de una pendiente, un escalón o el agua tiene que haber suelo (`#` o `R`). Una pared de más de media baldosa hay que saltarla; el salto llega a unas 2,5 baldosas.

Cosas (van en la casilla de aire justo encima del suelo):

| Letra | Qué es |
| --- | --- |
| `P` | Dónde empieza el Pacbel |
| `T` | Dónde estará el Tigre (P4b; por ahora no hay nada) |
| `m`, `n` | Arbusto nevado grande y pequeño |
| `f` | Flor del cielo |
| `h` | Mata de hierba que se mece |
| `p` | Piedra con musgo |

Las raíces que cuelgan bajo los salientes, la hierba de las cimas y los bordes de roca cortada salen solos.

### Las capas del fondo: `data/capas.js`

Siete capas, de lejos a cerca. Cada una es una imagen de `assets/capas/` que se puede reemplazar por otra con el mismo nombre (por ejemplo, un fondo pintado a mano), o volver a dibujar con `arte/pxl/capas.px.js`.

| Capa | Imágenes | Velocidad |
| --- | --- | --- |
| 1. Cielo con degradado, luna y estrellas | `cielo.png` | 0 (quieto) |
| 2. Cordillera Déin Nártex con nieve plateada, y nubes | `montanas.png`, `nubes.png` | 0,05 y 0,08 |
| 3. Bosque lejano y copa del Colosal Roble | `bosque_lejano.png`, `pieza_roble.png` | 0,2 y 0,16 |
| 4. Bosque medio | `bosque_medio.png` | 0,38 |
| 5. Árboles grandes y ruinas con musgo | `pieza_arbol_*.png`, `pieza_ruina_*.png` | 0,7 |
| 6. Plano del juego | el suelo de `data/bosque.js` | 1 |
| 7. Primer plano: hierba alta y ramas, semitransparentes | `pieza_hierba_alta.png`, `pieza_rama.png` | 1,3 |

En cada capa:

| Valor | Qué hace |
| --- | --- |
| `velocidad` | Cuánto se desplaza al moverse la cámara: 0 quieta, 1 como el suelo, más de 1 por delante |
| `velocidadY` | Lo mismo en vertical |
| `y` | Altura en la pantalla del borde de arriba de la imagen |
| `repetir` | La imagen se repite a lo ancho, sin fin |
| `relleno` | Color que rellena por debajo de la imagen, para que nunca se vea un hueco |
| `deriva` | Píxeles por segundo que se mueve sola (las nubes) |
| `alfa` | Transparencia (1 = opaca) |
| `piezas` | Imágenes sueltas: `en` es la columna del mapa donde la pieza queda en el centro de la pantalla |

## Derechos

© Lukas Gutiérrez Montoya. **Todos los derechos reservados.** Este no es un proyecto de código abierto. El repositorio es público solo para poder jugar el juego en línea. Consulta el archivo [LICENSE](LICENSE).

Los recursos de terceros se listan en [CREDITOS.md](CREDITOS.md).
