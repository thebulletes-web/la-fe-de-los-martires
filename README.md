# La fe de los Mártires

Videojuego de aventura 2D con vista desde arriba, basado en la novela *La fe de los Mártires* de Lukas Gutiérrez Montoya. Es una aventura de exploración y lectura: sin marcadores, sin números en pantalla y sin menús de más.

**Versión actual: v0.3.1b, «La noche del bosque».** El Pacbel, protagonista del prólogo, explora el bosque y encuentra a un gran Tigre rojo en la frontera Este. Conversa con él y toma la primera decisión del juego. En esta versión el bosque es de noche: colores fríos y apagados, claros de luna, luciérnagas, niebla en los bordes y el fuego del Tigre como única luz cálida. Hay música y sonidos, el Pacbel tiene barba y más vida al moverse, y el Tigre respira, mueve las orejas y la cola y mira al Pacbel cuando se acerca.

## Jugar en línea

https://thebulletes-web.github.io/la-fe-de-los-martires/

Controles:

- Flechas o WASD: caminar.
- E, Espacio o Enter: hablar y avanzar el texto. Si el texto todavía se está escribiendo, la primera pulsación lo muestra completo.
- En las respuestas: flechas arriba/abajo (o W/S) para elegir y E, Espacio o Enter para confirmar. También se puede elegir con el ratón.
- M: silenciar o devolver el sonido.

El sonido empieza con la primera tecla que pulses (los navegadores no dejan sonar una página antes) y entra poco a poco.

## Probarlo en tu computador

El juego usa módulos de JavaScript, así que el navegador no lo abre con doble clic en `index.html`: necesita servirse desde un servidor local.

La forma más sencilla, en Visual Studio Code:

1. Instala la extensión gratuita **Live Server** (de Ritwick Dey).
2. Abre esta carpeta en VS Code.
3. Haz clic derecho sobre `index.html` y elige **Open with Live Server**.

El juego se abre en el navegador y se recarga solo cada vez que guardas un archivo.

## Escribir y corregir los diálogos con Inky

Los diálogos están en `data/dialogos/`, un archivo `.ink` por conversación (por ejemplo `tigre.ink`). Se escriben en **Ink**, un lenguaje para historias con opciones, y se editan con **Inky**, el editor gratuito de sus autores.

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

- Motor: **Phaser 4.2.1** (`lib/phaser.min.js`).
- Diálogos: **inkjs 2.4.0** con compilador incluido (`lib/ink-full.js`). Se quitó solo su última línea, una referencia a un archivo de depuración que no se incluye.
- Fuentes: **Ark Pixel 12px** para los textos del juego y **Pixelify Sans** para la caja de diálogo (`assets/fuentes/`). Fuente, tamaño, colores y opacidad de la caja: `data/cajaDialogo.js`.
- Baldosas y decorados del bosque, música provisional y sonidos: **Ninja Adventure** (CC0), solo los archivos usados (`assets/ninja-adventure/`, `assets/musica/`, `assets/sonidos/`).
- Efectos de partículas (brasas, destello, luciérnaga): hojas generadas con **pixelfx** (MIT), en `assets/efectos/`.
- Todo está guardado en el repositorio, sin depender de un CDN.
- Sin herramientas de compilación: solo HTML, JavaScript (módulos ES) y archivos estáticos.
- Publicado con GitHub Pages desde la rama `main`, carpeta raíz.

## Hoja de escala

Todo el arte respeta estas medidas (en píxeles del juego). La pantalla interna mide 480×270 y se amplía siempre por un número entero (×2, ×3, ×4…), nunca con decimales: lo que sobra de la ventana queda como borde oscuro.

| Elemento | Medida | Notas |
| --- | --- | --- |
| Baldosa | 16×16 | Una letra del mapa = una baldosa |
| El Pacbel | 16×32 | Cabeza de unos 10 px; llega a un tercio de un árbol grande |
| El Tigre sentado | 32×32 | Por capas: melena, cuerpo y cabeza; la cola aparte (12×14) |
| El Tigre caminando | 40×24 | |
| Árbol pequeño | 32×32 a 48×48 | Del paquete Ninja Adventure |
| Árbol mediano | 48×64 | Dibujado con matriz |
| Árbol grande | 64×96 | Dibujado con matriz |
| Arbustos | 16 a 32 | Del paquete |
| Piedras | 16 | Del paquete |
| Flor del cielo | 16×16 | Dibujada con matriz, plateada |

Estilo de lo dibujado con matrices: contorno oscuro de 1 px, 2 o 3 tonos por color, luz desde arriba a la izquierda y sombra ovalada suave bajo los pies.

## Retocar un píxel

El Pacbel, el Tigre, los árboles medianos y grandes, las raíces y la flor del cielo están dibujados con **matrices de letras** en `data/sprites/`:

| Archivo | Contenido |
| --- | --- |
| `data/sprites/pacbel.js` | El Pacbel: reposo, parpadeo, mirar a los lados, acomodar la capucha, impulso, caminar (6 cuadros por dirección), frenar (4) y giro |
| `data/sprites/tigre.js` | El Tigre: cuerpo (respiración), cabeza (3 giros, orejas, ojos cerrados), melena de fuego (6 cuadros por giro), cola y caminando |
| `data/sprites/arboles.js` | Robles, abetos y árboles viejos medianos y grandes, y las raíces |
| `data/sprites/flores.js` | La flor del cielo |
| `data/paleta.js` | Los 24 colores: qué color es cada letra |

Cada cuadro es una lista de filas de texto. Cada letra es un píxel y el punto `.` es transparente. Por ejemplo, en esta fila de la cara del Pacbel, `k` es el contorno, `W` el brillo, `B` la piel y `d` la sombra de la capucha:

```js
.khdWWkWBWkBddk.,
```

Para retocar un píxel:

1. Abre el archivo en VS Code y busca el cuadro (cada uno empieza con un comentario, por ejemplo `// caminar_derecha, cuadro 3 de 6`).
2. Cuenta la fila (de arriba abajo, desde 0) y la columna (de izquierda a derecha, desde 0) del píxel.
3. Cambia esa letra por la del color que quieres (mira `data/paleta.js`). No borres ni añadas letras: todas las filas de un cuadro deben medir lo mismo (16 en el Pacbel).
4. Guarda y recarga el juego. Las texturas se vuelven a crear al arrancar.

Si una fila queda de otro largo o usas una letra que no está en la paleta, el juego lo avisa en la consola del navegador (F12) y dice qué cuadro y qué fila.

Para cambiar un color en todos los dibujos a la vez, cambia su valor en `data/paleta.js`.

Consejo: VS Code tiene la opción **Ver → Ajuste de línea** (Alt + Z). Desactívala para que las filas no se partan y el dibujo se vea entero.

## Movimiento del Pacbel

Los números que deciden cómo se siente caminar están en `data/movimiento.js`: velocidad, tiempo de aceleración y de frenado, el cuadro de impulso al echar a andar, los cuatro cuadros de frenar, cuánto dura el cuadro de giro, el ritmo de la respiración y del parpadeo, las variaciones en reposo (mirar a los lados, acomodarse la capucha), a qué distancia vuelve la cabeza hacia el Tigre y las motas de polvo. En el mismo archivo, `MOVIMIENTO_TIGRE` tiene los ritmos del Tigre: fuego, respiración, cola, orejas, parpadeo y a qué distancia mira al Pacbel.

El balanceo de la cabeza con retraso, la inclinación al caminar, el vaivén de los brazos y el ondeo del manto y la barba están dibujados en los cuadros de `data/sprites/pacbel.js`.

El cuadro de caminar avanza con la distancia recorrida (`pasoPorCuadro`: 3 px por cuadro), no con el reloj: así los pies nunca resbalan sobre el suelo, ni al acelerar ni al frenar. Si cambias el dibujo de los pasos, ajusta ese número a lo que avanza el pie en cada cuadro.

## La noche: `data/ambiente.js`

Todos los valores de la noche están en `data/ambiente.js`, con comentarios. Los tiempos van en milisegundos y las distancias en píxeles del juego.

**Filtro de color (`noche`).** Se aplica a todo el mundo; la caja de diálogo y los textos quedan fuera.

| Valor | Qué hace |
| --- | --- |
| `brillo` | 1 es como de día; más bajo, más oscuro |
| `saturacion` | 0 deja los colores como de día; los negativos los apagan (-1 es blanco y negro) |
| `tinte` | Cuánto se conserva de cada canal (`rojo`, `verde`, `azul`). Bajar el rojo y subir el azul enfría la imagen |

Para más adelante (el Silencio): `this.cambiarAmbiente({ brillo: 0.3 }, 6000)` en la escena del bosque pasa a otros valores poco a poco, en el tiempo indicado. Se pueden dar solo algunos valores; los demás se quedan como están.

**Luces (`luces`).**

| Valor | Qué hace |
| --- | --- |
| `claros` | Los claros de luna: columna y fila de la casilla (como en `data/bosque.js`) y radio en casillas |
| `intensidadClaros` | Fuerza de la luz de los claros (0 no se ven, 1 muy marcados) |
| `colorLuna` | Color de la luz de luna (también del polvo de los claros y del brillo del agua) |
| `sombraCopas` | Oscuridad de la sombra bajo las copas (0 sin sombra, 1 negra) |
| `luzTigre.intensidad` | Fuerza de la luz cálida que el fuego del Tigre echa sobre el suelo |
| `luzTigre.radio` | Tamaño de esa mancha de luz |
| `luzTigre.pulso` | Cuánto late esa luz con la melena (0 fija) |
| `luzTigre.color` | Color de esa luz |
| `resplandorTigre` | Fuerza del resplandor grande del Tigre, el que se ve desde lejos entre los árboles |
| `brilloFlores` | Fuerza del halo plateado de las flores del cielo |
| `colorFlores` | Color de ese halo |

**Movimiento del mundo (`mundo`).**

| Valor | Qué hace |
| --- | --- |
| `vaivenCopas` | Píxeles que se mece cada copa a cada lado (0 quietas) |
| `periodoCopas` | Duración mínima y máxima de una ida y vuelta; cada árbol elige la suya |
| `pausaBrilloAgua` | Pausa mínima y máxima entre brillos sobre el lago |
| `pausaDestelloFlores` | Pausa mínima y máxima entre destellos de flores |

**Partículas (`particulas`).** Pocas y suaves: nada debe tapar al Pacbel.

| Valor | Qué hace |
| --- | --- |
| `luciernagas` | Luciérnagas en todo el bosque |
| `luciernagasLago` | Cuántas de ellas viven junto al lago |
| `pausaHojas` | Pausa mínima y máxima entre hojas que caen de las copas cercanas |
| `polvoPorClaro` | Motas de polvo que flotan en cada claro de luna |
| `niebla` | Opacidad de la niebla de los bordes de la pantalla (0 sin niebla) |
| `brasasTigre` | Cuántas columnas de brasas suben de la melena del Tigre |

**Sonido (`sonido`).** Volúmenes de 0 (silencio) a 1 (máximo).

| Valor | Qué hace |
| --- | --- |
| `fundidoEntrada` | Tiempo que tarda todo en llegar a su volumen tras la primera tecla |
| `pasosHierba` | Volumen de los pasos sobre la hierba |
| `pasosSendero` | Volumen de los pasos sobre el sendero |
| `fuego.volumen` | Volumen del crepitar del fuego del Tigre estando a su lado |
| `fuego.distanciaPlena` | Distancia (en baldosas) a la que ya suena con todo su volumen |
| `fuego.distanciaSilencio` | Distancia (en baldosas) a partir de la cual no se oye nada |
| `fuego.curva` | Cómo sube al acercarse (1 = parejo; más alto = más suave al principio) |
| `fuego.suavizado` | Milisegundos que tarda el volumen en seguir al Pacbel |
| `fuego.fundidoSalida` | Milisegundos del fundido cuando el Tigre se va |

El volumen de la música está en `data/musica.js`.

## Cambiar la música

La música del bosque se carga siempre del mismo archivo: `assets/musica/bosque.ogg` (y, si el navegador no reproduce OGG, `assets/musica/bosque.mp3`). Para poner tu música basta con reemplazar ese archivo por el tuyo, con el mismo nombre. No hay que tocar el código.

- **Formato:** OGG (Vorbis) es el principal. Añade también una copia en MP3 con el nombre `bosque.mp3` para Safari en Mac y iPhone, que no siempre reproduce OGG. Ahora solo está el OGG.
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
| `src/medidas.js` | Resolución interna y medida de la baldosa |
| `src/scenes/Arranque.js` | Carga el paquete y los diálogos, y crea todas las texturas |
| `src/scenes/Bosque.js` | El bosque, el orden de dibujo, las copas transparentes, las dos cámaras y la conversación con el Tigre |
| `src/scenes/Dialogo.js` | La caja de diálogo, reutilizable por todos los personajes |
| `src/pacbel.js` | Movimiento y animación del Pacbel |
| `src/tigre.js` | El Tigre: capas, respiración, mirada, fuego, su luz y su partida |
| `src/ambiente.js` | El filtro de color de la noche y `cambiarAmbiente` |
| `src/luces.js` | Claros de luna, sombras, halos y destellos de flores, brillo del agua y vaivén de las copas |
| `src/particulas.js` | Luciérnagas, hojas, polvo de los claros y niebla |
| `src/sonido.js` | Música, pasos, fuego y la tecla M |
| `src/sonidoCercano.js` | Sonido en bucle que sale de un punto y solo se oye cerca (reutilizable) |
| `src/capaNitida.js` | Lienzo encima del juego, a resolución real: letras de la caja de diálogo (y, más adelante, retratos) |
| `src/texturasNoche.js` | Texturas de luz, sombra, niebla, hojas y motas, dibujadas con código |
| `src/suelo.js` | Hierba, senderos y lago: elige cada baldosa según sus vecinas |
| `src/vegetacion.js` | Reparte árboles, matas, flores y decorados (con semilla fija) |
| `src/matrices.js` | Convierte las matrices de letras en texturas |
| `src/dialogos.js` | Lee y compila los archivos `.ink` |
| `src/estado.js` | Estado de la partida y balance oculto |
| `src/fuente.js` | Texto pixel nítido (normal y cursiva) |
| `src/retratos.js` | Retratos de la caja de diálogo |
| `src/dibujo.js` | Ayudas para dibujar con código (retratos, caja, sombra) |
| `data/bosque.js` | Mapa del bosque, editable como texto |
| `data/decorados.js` | Qué recorte del paquete usa cada decorado y qué parte bloquea |
| `data/movimiento.js` | Cómo se mueven el Pacbel y el Tigre |
| `data/ambiente.js` | La noche: color, luces, movimiento del mundo, partículas y volúmenes |
| `data/cajaDialogo.js` | La caja de diálogo: fuente, tamaños, colores y opacidad |
| `data/musica.js` | Lista de música: archivo, volumen y bucle |
| `data/paleta.js` | Paleta de los dibujos con matrices |
| `data/sprites/` | El Pacbel, el Tigre, los árboles y la flor, píxel a píxel |
| `data/personajes.js` | Personajes que hablan: nombre, colores y retrato |
| `data/dialogos/` | Diálogos en Ink y su lista |
| `assets/ninja-adventure/` | Las tres láminas de baldosas usadas del paquete y su licencia |
| `assets/fuentes/` | Fuentes y sus licencias |
| `assets/musica/` | Música (`bosque.ogg`) |
| `assets/sonidos/` | Pasos y fuego |
| `assets/efectos/` | Hojas de efectos de pixelfx (PNG y JSON) y su licencia |
| `assets/retratos/` | Retratos reales (vacía por ahora) |
| `lib/` | Phaser e inkjs |
| `herramientas/crepitar.mjs` | Genera el sonido del fuego (`node herramientas/crepitar.mjs`) |

### Retratos

Los retratos miden 64×64. Para usar uno real, guarda la imagen en `assets/retratos/` con el `id` del personaje (por ejemplo `el-tigre.png`) y cambia `imagen: false` a `imagen: true` en `data/personajes.js`.

### Editar el mapa

`data/bosque.js` tiene el bosque como filas de texto, una letra por baldosa. Todas las filas deben tener el mismo largo (60).

| Letra | Qué es |
| --- | --- |
| `T` | Zona de bosque: el juego reparte árboles de varios tipos y tamaños, con las copas solapadas. Las zonas grandes bloquean enteras; en las pequeñas solo bloquean los troncos |
| `~` | Agua del lago (bloquea; las orillas se ajustan solas) |
| `.` | Hierba (a veces con una mata) |
| `,` | Sendero de tierra (sus bordes se ajustan solos) |
| `*` | Flores del cielo, plateadas |
| `b` | Arbusto pequeño (bloquea) |
| `B` | Arbusto grande (bloquea) |
| `o` | Piedra (bloquea) |
| `l` | Tronco caído (bloquea) |
| `u` | Tocón (bloquea) |
| `r` | Raíces que asoman (se pisan) |
| `A` | Punto de inicio del Pacbel |
| `G` | El Tigre |

Los árboles y las matas se colocan con una semilla fija (`semilla` en el mismo archivo): el bosque sale idéntico en cada recarga. Cambiar la semilla da otro reparto con la misma forma.

## Derechos

© Lukas Gutiérrez Montoya. **Todos los derechos reservados.** Este no es un proyecto de código abierto. El repositorio es público solo para poder jugar el juego en línea. Consulta el archivo [LICENSE](LICENSE).

Los recursos de terceros se listan en [CREDITOS.md](CREDITOS.md).
