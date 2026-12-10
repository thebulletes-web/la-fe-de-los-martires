# La fe de los Mártires

Videojuego de aventura 2D con vista desde arriba, basado en la novela *La fe de los Mártires* de Lukas Gutiérrez Montoya. Es una aventura de exploración y lectura: sin marcadores, sin números en pantalla y sin menús de más.

**Versión actual: v0.2.** El Pacbel, protagonista del prólogo, explora el bosque y encuentra a un gran Tigre rojo en la frontera Este. Conversa con él y toma la primera decisión del juego. Todavía no hay arte definitivo: todo se dibuja con formas simples desde el código.

## Jugar en línea

https://thebulletes-web.github.io/la-fe-de-los-martires/

Controles:

- Flechas o WASD: caminar.
- E, Espacio o Enter: hablar y avanzar el texto. Si el texto todavía se está escribiendo, la primera pulsación lo muestra completo.
- En las respuestas: flechas arriba/abajo (o W/S) para elegir y E, Espacio o Enter para confirmar. También se puede elegir con el ratón.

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
- Una línea sin nombre es del narrador: sin retrato ni nombre, en cursiva.
- Las líneas largas se reparten solas en varias cajas de hasta 3 líneas, sin cortar palabras.

Si un diálogo tiene un error de escritura, el juego lo avisa en la consola del navegador (tecla F12). Inky lo marca en rojo.

**Diálogo nuevo:** crea el archivo `data/dialogos/<nombre>.ink` y añade el nombre a `data/dialogos/lista.js`.

**Personaje nuevo:** añádelo a `data/personajes.js` con el nombre exacto que usas antes de los dos puntos.

**Balance oculto:** las variables `esperanza` y `silencio` (declaradas con `VAR` en los `.ink`) se comparten entre todas las conversaciones y se guardan en `src/estado.js`. No se muestran en pantalla: las usarán el Silencio y los finales.

## Tecnología

- Motor: **Phaser 4.2.1** (`lib/phaser.min.js`).
- Diálogos: **inkjs 2.4.0** con compilador incluido (`lib/ink-full.js`). Se quitó solo su última línea, una referencia a un archivo de depuración que no se incluye.
- Fuente: **Ark Pixel 12px** (`assets/fuentes/`).
- Todo está guardado en el repositorio, sin depender de un CDN.
- Sin herramientas de compilación: solo HTML, JavaScript (módulos ES) y archivos estáticos.
- Publicado con GitHub Pages desde la rama `main`, carpeta raíz.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Página del juego |
| `src/main.js` | Configuración de Phaser y la versión (`VERSION`) |
| `src/scenes/Arranque.js` | Carga los diálogos y crea las texturas provisionales |
| `src/scenes/Bosque.js` | El bosque, el Pacbel y el Tigre |
| `src/scenes/Dialogo.js` | La caja de diálogo, reutilizable por todos los personajes |
| `src/dialogos.js` | Lee y compila los archivos `.ink` |
| `src/estado.js` | Estado de la partida y balance oculto |
| `src/fuente.js` | Texto pixel nítido (normal y cursiva) |
| `src/retratos.js` | Retratos de la caja de diálogo |
| `src/dibujo.js` | Ayudas para dibujar las texturas provisionales |
| `data/bosque.js` | Mapa del bosque, editable como texto |
| `data/personajes.js` | Personajes que hablan: nombre, colores y retrato |
| `data/dialogos/` | Diálogos en Ink y su lista |
| `assets/fuentes/` | Fuente pixel y su licencia |
| `assets/retratos/` | Retratos reales (vacía por ahora) |
| `lib/` | Phaser e inkjs |

### Cambiar el arte provisional

Cada textura tiene un nombre: `suelo`, `flor`, `agua`, `arbol`, `sombra`, `resplandor_tigre` y:

- El Pacbel (16×32): `arastor_abajo`, `arastor_arriba`, `arastor_izquierda`, `arastor_derecha`. Conservan el nombre de la v0.1.
- El Tigre (cuadros de 32×32): `tigre_sentado` (3 cuadros del fuego de la melena) y `tigre_caminando` (2 cuadros).

Para usar una imagen real, guárdala en `assets/` y cárgala con el mismo nombre en `preload()` de la escena Arranque. Por ejemplo:

```js
this.load.image('arbol', 'assets/arbol.png');
this.load.spritesheet('tigre_sentado', 'assets/tigre_sentado.png', { frameWidth: 32, frameHeight: 32 });
```

La lógica del juego no cambia: la escena Arranque solo dibuja las texturas que no se hayan cargado.

### Retratos

Los retratos miden 64×64. Para usar uno real, guarda la imagen en `assets/retratos/` con el `id` del personaje (por ejemplo `el-tigre.png`) y cambia `imagen: false` a `imagen: true` en `data/personajes.js`.

### Editar el mapa

`data/bosque.js` tiene el bosque como filas de texto, una letra por baldosa: `T` árbol, `~` agua, `.` suelo, `*` flores, `A` el punto de inicio del Pacbel y `G` el Tigre. Todas las filas deben tener el mismo largo.

## Derechos

© Lukas Gutiérrez Montoya. **Todos los derechos reservados.** Este no es un proyecto de código abierto. El repositorio es público solo para poder jugar el juego en línea. Consulta el archivo [LICENSE](LICENSE).

Los recursos de terceros se listan en [CREDITOS.md](CREDITOS.md).
