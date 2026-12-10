# La fe de los Mártires

Videojuego de aventura 2D con vista desde arriba, basado en la novela *La fe de los Mártires* de Lukas Gutiérrez Montoya.

**Versión actual: v0.1.** Arastor, el protagonista del prólogo, camina por un pequeño bosque. Todavía no hay arte definitivo: todo se dibuja con formas simples desde el código.

## Jugar en línea

https://thebulletes-web.github.io/la-fe-de-los-martires/

Controles: flechas o WASD para caminar.

## Probarlo en tu computador

El juego usa módulos de JavaScript, así que el navegador no lo abre con doble clic en `index.html`: necesita servirse desde un servidor local.

La forma más sencilla, en Visual Studio Code:

1. Instala la extensión gratuita **Live Server** (de Ritwick Dey).
2. Abre esta carpeta en VS Code.
3. Haz clic derecho sobre `index.html` y elige **Open with Live Server**.

El juego se abre en el navegador y se recarga solo cada vez que guardas un archivo.

## Tecnología

- Motor: **Phaser 4.2.1** (`lib/phaser.min.js`, guardado en el repositorio, sin CDN).
- Sin herramientas de compilación: solo HTML, JavaScript (módulos ES) y archivos estáticos.
- Publicado con GitHub Pages desde la rama `main`, carpeta raíz.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html` | Página del juego |
| `src/main.js` | Configuración de Phaser y la versión (`VERSION`) |
| `src/scenes/Arranque.js` | Crea las texturas provisionales |
| `src/scenes/Bosque.js` | El bosque donde camina Arastor |
| `data/bosque.js` | Mapa del bosque, editable como texto |
| `assets/` | Arte y sonido (vacía por ahora) |
| `lib/` | Phaser |

### Cambiar el arte provisional

Cada textura tiene un nombre: `suelo`, `flor`, `agua`, `arbol`, `arastor_abajo`, `arastor_arriba`, `arastor_izquierda`, `arastor_derecha` y `sombra`. Para usar una imagen real, guárdala en `assets/` y cárgala con el mismo nombre en `preload()` de la escena Arranque. Por ejemplo:

```js
this.load.image('arbol', 'assets/arbol.png');
```

La lógica del juego no cambia: la escena Arranque solo dibuja las texturas que no se hayan cargado.

### Editar el mapa

`data/bosque.js` tiene el bosque como filas de texto, una letra por baldosa: `T` árbol, `~` agua, `.` suelo, `*` flores y `A` el punto de inicio de Arastor. Todas las filas deben tener el mismo largo.

## Derechos

© Lukas Gutiérrez Montoya. **Todos los derechos reservados.** Este no es un proyecto de código abierto. El repositorio es público solo para poder jugar el juego en línea. Consulta el archivo [LICENSE](LICENSE).

Los recursos de terceros, si los hay, se listan en [CREDITOS.md](CREDITOS.md).
