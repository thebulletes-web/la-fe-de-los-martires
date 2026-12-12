# Vadenér

Videojuego de aventura 2D visto de lado, basado en la novela *La fe de los Mártires* de Lukas Gutiérrez Montoya. Es una aventura de exploración tranquila: sin marcadores, sin números en pantalla y sin menús de más.

**Versión actual: v0.5.1, «Luz y raíces firmes».** Conserva P5, «La colina y el Silencio»: tras el encuentro con el Tigre, el Pacbel puede subir una colina; el Silencio apaga poco a poco el mundo, que se deshace en letras de la novela. Esta revisión corrige los apoyos de los robles y añade luz lunar tenue que también se atenúa con el Silencio.

Lo que trajo la v0.4.1, «El Tigre majestuoso»: El Pacbel, el más viejo y sabio de los suyos, recorre de Oeste a Este el Bosque de la Frontera Este, de noche, visto de lado: un camino bajo junto a dos lagos hundidos, uno alto sobre raíces y rocas, saltos entre rocas y raíces y una subida opcional a un rincón alto con flores del cielo. Detrás, siete capas de fondo con la luna, la cordillera Déin Nártex y la copa del Colosal Roble. En el claro del Este espera el **Tigre**: grande, oscuro, con una melena de fuego que es la única luz cálida del bosque. No se le vence: se le encuentra. Si el Pacbel corre cerca, el Tigre se incorpora y gruñe; hay que alejarse y volver caminando. Sentarse frente a él (flecha abajo) o guardar la distancia y hablarle (E) son las dos maneras de empezar la conversación. Al terminar se levanta, se va hacia el Este entre los árboles y deja una brasa de su melena. En celulares y tabletas hay controles táctiles.

## Jugar en línea

https://thebulletes-web.github.io/la-fe-de-los-martires/

Controles con teclado:

- Flechas o A/D: caminar.
- Shift (mantener): correr.
- Espacio, W o flecha arriba: saltar. Si sueltas pronto, el salto es más bajo.
- X o K: impulso, un avance corto y rápido. También vale una vez en cada salto, en el aire.
- E: hablar (cerca del Tigre; un brillo suave sobre él avisa de que se puede).
- Flecha abajo o S: sentarse (y levantarse al moverse).
- M: silenciar o devolver el sonido.

Con mando (Xbox, PlayStation u otro que el navegador reconozca):

- Palanca izquierda o cruceta: caminar. Con la palanca a fondo, corre.
- Gatillo derecho o botón superior derecho (mantener): correr.
- A (cruz en PlayStation): saltar. X (cuadrado): impulso. B (círculo): hablar. Abajo: sentarse.

En celular o tableta (se ven solo en aparatos con pantalla táctil):

- Palanca a la izquierda: caminar. Si la mantienes un momento hacia un lado, corre.
- Botones a la derecha: saltar (flecha arriba), impulso (doble flecha), hablar (tres puntos) y, solo cerca del Tigre, sentarse (flecha abajo).
- En el diálogo: toca la caja para seguir y toca una opción para elegirla.
- Con el primer toque el juego pasa a pantalla completa. Si el aparato está en vertical, pide girarlo.

Partida guardada: el juego recuerda en el navegador si ya hablaste con el Tigre y si recogiste la brasa, y el Tigre no vuelve a aparecer. Para empezar de cero, abre el juego con `?nueva` al final de la dirección (por ejemplo https://thebulletes-web.github.io/la-fe-de-los-martires/?nueva).

**Comparar el movimiento anterior.** Añade `?mov=antes` a la dirección para cargar el perfil de movimiento de la v0.4.2. Los valores nuevos de P4d están en `data/movimiento.js`; la zona reutilizable para hablar está en `data/interacciones.js` y `src/interaccion.js`.

**Robledal vivo.** La variedad y las posiciones nuevas se leen en `data/bosque.js` y `data/vida.js`. Las letras `j`, `J`, `O`, `o`, `H`, `C` representan robles; `Q` un roble con rostro; `g` hongos; `r` una rana; `A` un ave; y `S` una ardilla. Las piezas nuevas se generan con `node herramientas/arte.mjs escenario` y `node herramientas/arte.mjs capas`.

**La colina y el Silencio.** El camino aparece al terminar la conversación con el Tigre; las raíces que lo cierran no llevan rótulos ni flechas. Al ascender, el valor oculto `estado.variables.silencio` (0–1) atenúa el color, la música, los sonidos y las partículas, y revela fragmentos de texto. Tocar las flores del cielo reduce ese valor y devuelve por un momento algo de color y música. Si llevas la brasa, su halo cálido sigue al Pacbel sin apagarse.

Los valores ajustables están comentados en `data/silencio.js`: ritmo e intensidad del ascenso, aspecto final, límites de audio y partículas, efecto de los pétalos y tiempos de la secuencia de la cima. Las cuatro frases que se deshacen en letras se editan en `data/textos/silencio.js`; el narrador y el Tigre, en `data/dialogos/colina.ink`. `?colina` permite probar desde el pie del cerro con el encuentro ya visto; `?nueva` borra la partida guardada.

Se evaluó **Pixelcore** como herramienta externa en `arte/luz/`, sin sustituir Phaser ni incluir su motor en el juego. Su render de prueba quedó más liso y con menos relieve y contraste que el pixel art propio, así que no se usó para producir las capas finales. Estas se regeneran con pxl; `luz_bosque.png` aporta un resplandor lunar estático y tenue, que `cambiarAmbiente` apaga gradualmente durante el Silencio.

Para repetir el estudio Pixelcore, instala localmente su skill MIT en `.claude/skills/pixelcore/` (no se sube al repositorio). Desde la raíz, sirve el proyecto en una terminal:

```
python -m http.server 8765
```

En otra terminal, desde la misma carpeta, ejecuta el render. Si usas Edge en Windows y no tienes Chrome instalado, primero configura la ruta:

```
$env:CHROME = Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'
node .claude\skills\pixelcore\scripts\shot.mjs http://127.0.0.1:8765/arte/luz/index.html --out arte/luz/pixelcore-formas.png --view final,light --scale 1 --gpu swiftshader --strict
```

El comando escribe el render `final` y la vista `_light.png` en `arte/luz/`; `plan.json`, `main.js` y `DECISIONS.md` contienen el estudio y su decisión de estilo.

El sonido empieza con el primer toque, clic o tecla (los navegadores no dejan sonar una página antes) y entra poco a poco. En celulares, si el aparato lo sigue bloqueando, arriba aparece «Toca para activar el sonido». Al volver al juego después de cambiar de aplicación o bloquear la pantalla, el sonido se reanuda.

### Teclas que no sacan del juego

Mientras se juega, el navegador no hace nada con estas teclas (el juego las bloquea): Tab, Alt sola, F1, F3, F5, F6, F7, F8, F9, F10, Espacio, flechas, Retroceso, Re Pág, Av Pág, Inicio, Fin, la tecla de menú y los atajos Ctrl+S, Ctrl+P, Ctrl+F, Ctrl+G, Ctrl+H, Ctrl+J, Ctrl+D, Ctrl+O, Ctrl+U, Ctrl+R, Ctrl+E, Ctrl+K y Ctrl+L. La página nunca se desplaza y el juego recupera el foco solo (también al hacer clic o tocar en él). F11 (pantalla completa) y F12 (herramientas del navegador) siguen funcionando.

Una página no puede bloquear la tecla de Windows, Alt+Tab, Ctrl+W, Ctrl+T, Ctrl+N, Alt+F4 ni Esc al salir de pantalla completa. Si por una de ellas la ventana pierde el foco, el juego entra en una **pausa suave** con el aviso «Pulsa una tecla o toca para continuar» y, al volver, sigue exactamente donde estaba, también en mitad de una conversación. La tecla o el toque que despierta el juego no cuenta como jugada. Esta pausa está en `src/foco.js` y se puede usar desde cualquier parte (por ejemplo, en combate) con `pausa.pausar('combate')` y `pausa.reanudar('combate')`.

## Probarlo en tu computador

El juego usa módulos de JavaScript, así que el navegador no lo abre con doble clic en `index.html`: necesita servirse desde un servidor local.

La forma más sencilla, en Visual Studio Code:

1. Instala la extensión gratuita **Live Server** (de Ritwick Dey).
2. Abre esta carpeta en VS Code.
3. Haz clic derecho sobre `index.html` y elige **Open with Live Server**.

El juego se abre en el navegador y se recarga solo cada vez que guardas un archivo.

**Probar los controles táctiles desde el computador.** Añade `?tactil` al final de la dirección (por ejemplo `http://127.0.0.1:5500/?tactil`): aparecen la palanca y los botones y se manejan con el ratón (clic y arrastrar). Para verlo con tamaño de celular, en Chrome o Edge pulsa F12, luego el icono del celular (o Ctrl+Shift+M), elige un modelo y ponlo en horizontal; ahí los toques del ratón cuentan como dedos.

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
| `arte/pxl/tigre.px.js` | El Tigre de lado: cuerpo, cabeza, cola y melena por separado (sentado) y animaciones enteras (levantarse, de pie, alerta, caminar); la brasa | `assets/sprites/tigre.png` y `.json` |
| `arte/pxl/escenario.px.js` | Baldosas del suelo (tierra, roca, cimas, pendientes, escalón, raíz, agua) y decorados | `assets/escenario/escenario.png` y `.json` |
| `arte/pxl/capas.px.js` | Las capas del fondo y del primer plano | `assets/capas/*.png` |
| `data/paleta.js` | Los colores: qué color es cada letra, y sus rampas | |

Para volver a dibujar después de un cambio, con [Node.js](https://nodejs.org) instalado (gratuito), abre una terminal en la carpeta del juego y escribe:

```
node herramientas/arte.mjs            (todo)
node herramientas/arte.mjs pacbel     (solo el Pacbel)
node herramientas/arte.mjs tigre      (solo el Tigre)
node herramientas/arte.mjs escenario  (baldosas y decorados)
node herramientas/arte.mjs capas      (capas y piezas del fondo)
node herramientas/validar-arboles.mjs (auditoría de apoyos)
```

Luego recarga el juego. La herramienta copia la paleta de `data/paleta.js` al dibujo, construye las imágenes y las deja en su sitio. También funde los píxeles sueltos que no aportan nada y, al final, repasa la hoja ya terminada (con el contorno puesto) para quitar los píxeles sueltos y las esquinas dobles que quedan, como los del borde del manto del Pacbel; dice cuántos retocó.

**Retocar al Pacbel.**

- La **cabeza** (`_cabeza`, mirando a la derecha) es una matriz de letras: cada letra es un píxel del color que dice `data/paleta.js` y el punto `.` es transparente. Cambia una letra y vuelve a dibujar. `_cabeza_ojos_cerrados` y `_cabeza_frente` (para el giro) están justo debajo.
- El **cuerpo** se dibuja con la función `pacbel(c, pose)`. Cada animación, al final del archivo, es una lista de poses: dónde van los pies, cuánto se inclina, cuánto vuela el manto (`vuelo`), si la barba se retrasa (`barba`), dónde cae la punta de la capucha (`punta`), etc. Por ejemplo, para que corra más inclinado, sube `inclina` en las poses de `pacbel_correr`.
- Si cambias lo que avanza el pie en cada cuadro de caminar o correr, cambia también `pasoCaminar` o `pasoCorrer` en `data/movimiento.js`, para que los pies no resbalen.
- **Brazos**: cada pose puede llevar `brazos: { cerca: [hombro, codo], lejos: [hombro, codo] }`, en grados (0 = colgando, 90 = horizontal hacia delante, negativos hacia atrás). El brazo cercano va por delante con la manga gris (`g`); el lejano, detrás del manto, más oscuro. Al caminar y correr se balancean al revés que las piernas (`balanceo`); sin `brazos`, quedan dentro del manto. `recoge` sube el borde del manto (se ven más las piernas) y `abre` levanta su borde delantero con el paso.
- Para comprobar que un cuadro se lee, míralo como sombra negra: deben distinguirse brazos y piernas.
- Para ver un cuadro en letras con su regla de filas y columnas: `node .claude/skills/pxl-pixel-art/bin/pxl.js ascii arte/pxl/pacbel.px.js pacbel_caminar`.
- Para revisar el dibujo: `node .claude/skills/pxl-pixel-art/bin/pxl.js lint arte/pxl/pacbel.px.js` avisa de píxeles sueltos, esquinas dobles y sombras mal puestas.

| Animación | Cuadros |
| --- | --- |
| `pacbel_reposo` | 6, respirando |
| `pacbel_mirar`, `pacbel_acomodar` | 6 cada una: mira hacia atrás o se acomoda la capucha, cada pocos segundos |
| `pacbel_caminar` | 8 |
| `pacbel_correr` | 8, torso casi erguido, zancada larga y brazos amplios |
| `pacbel_salto_impulso`, `_subida`, `_alto`, `_caida`, `_aterrizaje` | 1, 2, 1, 2 y 2 (al aterrizar se encoge un instante) |
| `pacbel_impulso` | 3, brazos atrás, con estela de siluetas plateadas |
| `pacbel_girar`, `pacbel_frenar` | 3 y 4: el manto sigue un momento y se asienta |

**Retocar al Tigre.** Está dibujado mirando a la derecha, con dos poses (`SENTADO` y `DE_PIE`: dónde van cadera, hombro, cabeza, patas y cola). La función `tigre(c, pose, cuadro)` dibuja cola, cuerpo, cabeza y, encima, la melena de fuego. Sentado se arma por capas en el juego (cuerpo que respira, cola, cabeza que gira y melena que arde), para que cada parte vaya a su ritmo. Los colores del Tigre están en `data/paleta.js` (`@ $ % & +` el pelaje, `q r R O Y` el fuego).

| Animación del Tigre | Cuadros |
| --- | --- |
| `tigre_sentado` | 4, respirando |
| `tigre_cola` | 8, el latigazo de la cola |
| `tigre_melena` | 8, el fuego |
| `tigre_cabeza_*` | De perfil, de frente (hacia el Pacbel), mirando abajo, oreja, parpadeo, bostezo y gruñido |
| `tigre_levantarse` | 5, lentos y pesados (al revés, se sienta) |
| `tigre_de_pie`, `tigre_alerta` | 6 cada una; en alerta la melena arde más y gruñe |
| `tigre_caminar` | 8, los hombros marcan cada paso |

## El Tigre: `data/tigre.js`

Todo lo que se puede ajustar del Tigre está en ese archivo, con comentarios:

- **Tamaño**: `escala` (1 = el dibujo: ~56 px sentado, ~90×56 de pie). Mejor con números enteros.
- **Dónde está**: la letra `T` de `data/bosque.js`.
- **Luz**: `luz` (color, `intensidad` del halo, `suelo` para la mancha en el suelo y los troncos, `pulso` para cuánto late con el fuego, `alerta` para cuánto se aviva al gruñir) y `brasas` (cuántas columnas de brasas suben).
- **Sonido**: `crepitar` (volumen y distancias en baldosas: a `distanciaPlena` suena entero, a `distanciaSilencio` ya no se oye) y `grunido` (volumen).
- **La prueba**: `distanciaPrudencia` (correr más cerca lo alerta), `distanciaCalma` y `tiempoCalma` (cuánto alejarse y cuánto esperar para que se calme), `distanciaHablar`, `distanciaSentarse`, `distanciaMinima`.
- **Ritmos**: respiración, cola, orejas, parpadeo, cuándo gira la cabeza, cómo se va (`velocidadCaminar`, `recorrido`, `desvanecer`).
- **El brillo de aviso** (`aviso`) y la brasa que deja (`brasa`).

Lo que pasó se guarda en `src/estado.js`: `acercamiento` ("sentarse" o "distancia", también disponible en `tigre.ink`), la conversación hecha y el objeto `brasa_de_su_melena`. Los textos nuevos de `data/dialogos/tigre.ink` (los nudos `sentarse`, `distancia` y `brasa`) están marcados `// PROVISIONAL`.

## Controles táctiles: `data/tactil.js`

Posición y tamaño de la palanca y de cada botón (en píxeles del juego, la pantalla mide 384×216), cuánto hay que inclinar la palanca, cuánto mantenerla para correr, el margen extra del toque y los colores (fondo semitransparente y borde dorado fino, como la caja de diálogo). Se dibujan a la resolución real de la pantalla.

## Movimiento del Pacbel: `data/movimiento.js`

Todos los números que deciden cómo se siente moverse están en `data/movimiento.js`, con comentarios. Velocidades en píxeles por segundo y tiempos en milisegundos (una baldosa = 16 px).

| Valor | Qué hace |
| --- | --- |
| `velocidadCaminar`, `velocidadCorrer` | Velocidad máxima al caminar y al correr |
| `tiempoAcelerar`, `tiempoFrenar` | Cuánto tarda en llegar a esa velocidad y en pararse: más alto = más peso |
| `controlEnElAire` | Cuánto se puede corregir en el aire (1 = como en el suelo) |
| `enElAgua` | Lo que frena el agua del lago |
| `subidaSola` | Altura del escalón que sube sin saltar (8 = media baldosa) |
| `pendienteSubida`, `pendienteBajada` | En las pendientes, cuánto cambia la velocidad máxima: algo más lento cuesta arriba (0,86) y algo más rápido cuesta abajo (1,1) |
| `suavizarPendiente` | Tiempo en que la velocidad pasa de un valor a otro al entrar o salir de una pendiente |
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

**Pendientes.** En el suelo, el centro de los pies del Pacbel sigue la superficie de la pendiente píxel a píxel (`src/pacbel.js`): no se sube como un escalón ni se baja cayendo. Basta con que un pie toque una pendiente para seguirla, así el paso del llano a la cuesta es continuo. El escenario se sigue escribiendo igual, con `ab` y `cd`.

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
| `src/escenario.js` | Lee `data/bosque.js`, dibuja el suelo y avisa si los árboles del mapa no apoyan en suelo sólido |
| `src/fondo.js` | Las capas del fondo y del primer plano, con su desplazamiento (parallax) y luz ambiental |
| `src/pacbel.js` | Movimiento, salto, impulso, sentarse y animación del Pacbel |
| `src/tigre.js` | El Tigre: capas, miradas, luz, sonido, la prueba y su partida |
| `src/tactil.js` | Controles táctiles, pantalla completa y aviso de girar el aparato |
| `src/controles.js` | Teclado, mando y controles táctiles juntos |
| `src/ambiente.js` | El filtro de color de la noche y `cambiarAmbiente` |
| `src/luces.js` | Rayos de luna, halos y destellos de flores y brillo del agua |
| `src/particulas.js` | Luciérnagas, hojas, polvo de los rayos, niebla, hierba que se mece y polvo de los pasos |
| `src/sonido.js` | Música, pasos según el suelo, el lago, la tecla M y el desbloqueo del sonido en celulares |
| `src/sonidoCercano.js` | Sonido en bucle que sale de un punto y solo se oye cerca (reutilizable) |
| `src/capaNitida.js` | Lienzo encima del juego, a resolución real: letras y retratos de la caja de diálogo |
| `src/foco.js` | Teclas bloqueadas, foco del juego y pausa suave |
| `src/texturasNoche.js` | Texturas de luz, niebla, hojas y motas, dibujadas con código |
| `src/dialogos.js` | Lee y compila los archivos `.ink` |
| `src/estado.js` | Estado de la partida y balance oculto; lo guarda en el navegador |
| `src/fuente.js` | Texto pixel nítido |
| `src/retratos.js` | Retratos de la caja de diálogo |
| `src/dibujo.js` | Ayudas para dibujar con código (retratos, caja) |
| `data/pantalla.js` | Resolución interna (384×216) y medida de la baldosa |
| `data/bosque.js` | El Bosque de la Frontera Este, editable como texto |
| `data/capas.js` | Las capas del fondo: imagen, velocidad y altura |
| `data/tigre.js` | El Tigre: tamaño, ritmos, luz, sonido y la prueba |
| `data/tactil.js` | Controles táctiles: posiciones, tamaños y colores |
| `data/movimiento.js` | Cómo se mueve el Pacbel y cómo lo sigue la cámara |
| `data/ambiente.js` | La noche: color, luces, partículas y volúmenes |
| `data/cajaDialogo.js` | La caja de diálogo: fuente, tamaños, colores y opacidad |
| `data/musica.js` | Lista de música: archivos, volumen y bucle |
| `data/paleta.js` | Paleta del juego y sus rampas |
| `data/personajes.js` | Personajes que hablan: nombre, colores y retrato |
| `data/dialogos/` | Diálogos en Ink y su lista |
| `arte/pxl/` | El arte dibujado con pxl (`.px.js`); `out/` es temporal y no se sube |
| `arte/luz/` | Estudio visual aislado de Pixelcore; no se carga en el juego |
| `arte/efectos/` | Los efectos de polvo, aterrizaje y ondas del agua, para pixelfx |
| `assets/sprites/` | El Pacbel y el Tigre (hojas PNG y JSON) |
| `assets/escenario/` | Baldosas y decorados (hoja PNG y JSON) |
| `assets/capas/` | Imágenes de las capas del fondo y del primer plano |
| `assets/efectos/` | Hojas de efectos de pixelfx (PNG y JSON) y su licencia |
| `assets/fuentes/` | Fuentes y sus licencias |
| `assets/musica/` | Música (`bosque.ogg` y `bosque.mp3`) |
| `assets/sonidos/` | Pasos, aterrizaje, lago, el fuego y el gruñido del Tigre |
| `assets/retratos/` | Retratos (`pacbel.png` y `tigre.png`, para P4c) |
| `assets/ninja-adventure/` | Licencia del paquete Ninja Adventure |
| `lib/` | Phaser e inkjs |
| `herramientas/arte.mjs` | Vuelve a dibujar el arte de `arte/pxl/` (`node herramientas/arte.mjs`) |
| `herramientas/validar-arboles.mjs` | Comprueba los apoyos de los árboles del mapa y de las piezas del fondo |
| `recursos/` | Tus paquetes de recursos (Ninja Adventure, pixelfx, música propia). No se sube a GitHub (está en `.gitignore`) y el juego no carga nada de aquí: lo que usa se copia a `assets/` |
| `herramientas/efectos.mjs` | Vuelve a generar los efectos de polvo con pixelfx (necesita pixelfx en `recursos/pixelfx/pixelfx-main`, que no se sube) |
| `herramientas/crepitar.mjs` | Genera el sonido del fuego (`node herramientas/crepitar.mjs`) |
| `herramientas/grunido.mjs` | Genera el gruñido del Tigre (`node herramientas/grunido.mjs`) |

### Retratos

Los retratos de la caja de diálogo son imágenes pintadas (de las ilustraciones de la novela). No pasan por el juego de 384×216: se dibujan encima, con los píxeles reales de la pantalla y suavizados (`src/capaNitida.js`), siempre alineados con la caja, en cualquier ventana, en pantalla completa y en celular. Llevan un marco dorado fino y un oscurecido en los bordes; al cambiar de personaje hay un fundido corto y, mientras habla, el retrato «respira» apenas. Ajustes en `data/cajaDialogo.js` (`retrato`: tamaño, marco, oscurecido, fundido y respiración).

**Agregar el retrato de un personaje nuevo:**

1. Prepara una imagen **cuadrada** de al menos 300×300 píxeles (PNG o JPG). Se ve a unos 64×64 píxeles del juego, que en pantalla grande son unos 300 píxeles reales; si no es cuadrada, se recorta por los lados, sin deformarla.
2. Guárdala en `assets/retratos/`, con un nombre sin tildes ni espacios (por ejemplo `ermitano.png`).
3. En `data/personajes.js`, agrega al personaje con el nombre EXACTO que usa en los `.ink` y pon `imagen: true` y `archivo: 'ermitano.png'`.

Si la imagen falta o no se puede abrir, la caja usa un retrato provisional dibujado por el juego. El narrador no tiene retrato.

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
| `~` | Agua poco honda del lago: se camina por dentro, más despacio, y cada paso deja ondas |

Debajo de una pendiente, un escalón o el agua tiene que haber suelo (`#` o `R`). Una pared de más de media baldosa hay que saltarla; el salto llega a unas 2,5 baldosas.

Cosas (van en la casilla de aire justo encima del suelo):

| Letra | Qué es |
| --- | --- |
| `P` | Dónde empieza el Pacbel |
| `T` | Dónde se sienta el Tigre |
| `m`, `n` | Arbusto nevado grande y pequeño |
| `f` | Flor del cielo |
| `h` | Mata de hierba que se mece |
| `p` | Piedra con musgo |

Las raíces que cuelgan bajo los salientes, la hierba de las cimas, los bordes de roca cortada y las raíces que asoman en las orillas del lago salen solos.

**Lagos hundidos.** Cada lago está una fila más abajo que la orilla: la orilla termina en un escalón `_` de cada lado (el Pacbel baja y sube solo) y el agua `~` queda en el fondo, a la altura de sus rodillas. Lago 1: columnas 31 a 46, fila 20. Lago 2: columnas 112 a 126, fila 19.

**Saltos (v0.4.1).** Contando columnas desde el Oeste (cada pantalla son 24 columnas, la primera es la 0):

- Raíces sobre el lago 1 (columnas 36-37, fila 17, y 40-41, fila 16): escalones opcionales por encima del agua.
- Rocas a distinta altura en el camino bajo (columnas 63 a 70, filas 14 a 16): dos rocas y una más alta que se saltan.
- Saltos cortos sobre el agua: en el camino alto, sobre el lago 1 (columnas 34-36) y sobre el lago 2 (raíces de las columnas 121-123).
- Subida opcional (pantalla 7, columnas 147 a 157): rocas en la fila 10, raíz en la fila 8, rocas en la fila 6 y el rincón alto en la fila 4, con flores del cielo y la copa del Colosal Roble detrás. Si el Pacbel cae, vuelve al camino bajo; no hay pozos.

### Las capas del fondo: `data/capas.js`

Siete capas de escena y una capa de luz ambiental, de lejos a cerca. Cada imagen de `assets/capas/` se puede reemplazar por otra con el mismo nombre (por ejemplo, un fondo pintado a mano), o volver a dibujar con `arte/pxl/capas.px.js`.

| Capa | Imágenes | Velocidad |
| --- | --- | --- |
| 1. Cielo con degradado, luna y estrellas | `cielo.png` | 0 (quieto) |
| 2. Cordillera Déin Nártex con nieve plateada, y nubes | `montanas.png`, `nubes.png` | 0,05 y 0,08 |
| 3. Bosque lejano y copa del Colosal Roble | `bosque_lejano.png`, `pieza_roble.png` | 0,2 y 0,16 |
| Luz ambiental lunar (se atenúa con el Silencio) | `luz_bosque.png` | 0,38 |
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
