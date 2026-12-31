# Telar

Plugin para que Claude diseñe interfaces web con una idea propia en cada proyecto, también en 3D. Trae once skills, once plantillas y herramientas de revisión. **[Ver la galería en vivo](https://s7ex-j.github.io/telar/)**

[![La cámara rodea una cámara antigua de fuelle, pasa de la luz roja a la del taller y entra por el lente](docs/clips/taller-camaras.avif)](https://s7ex-j.github.io/telar/skills/escena-prerenderizada/assets/taller-camaras.html)

*Una película renderizada en Blender que avanza con el scroll. No necesita tarjeta gráfica. Toca cualquier clip para abrirlo.*

## Instalar

En Claude Code:

```
/plugin marketplace add s7ex-j/telar
/plugin install telar@telar
```

Después pide lo que necesitas con tus palabras. Claude elige la skill según el pedido:

- "Hazme una landing para una panadería de barrio"
- "Que mi producto se vea como en una película al bajar"
- "Quiero un recorrido 3D por mi galería que avance con el scroll"
- "Revisa esta página y dime qué falla"

También puedes llamar una directamente, por ejemplo `/telar:escena-3d`. Hay más ejemplos en [la guía de uso](docs/uso.md).

## Hecho con Telar

[![Guitarra 3D que se rasguea y coloca los dedos en cada acorde del titular](docs/clips/mussc.avif)](https://s7ex-j.github.io/mussc/)

[Mussc](https://s7ex-j.github.io/mussc/), una app para ensayar en grupo. La guitarra sigue los acordes del titular, suena y se rasguea con el cursor. Pesa unos 150 KB y se descarga después de la página.

## Plantillas

Todo lo que se ve está grabado de las plantillas en uso.

| | |
|---|---|
| [![El cursor aparta cuerdas de puntos de luz y una computadora se acerca con un panel de vidrio](docs/clips/app-pulida.avif)](https://s7ex-j.github.io/telar/skills/landing-narrativa/assets/app-pulida.html) **App pulida.** Mueve el cursor por el fondo: las cuerdas de luces ceden y se balancean. Negro, vidrio y un color que cambias tú. | [![Un panel cambia de forma mientras un cerro de casas pasa del día a la noche](docs/clips/isla-viva.avif)](https://s7ex-j.github.io/telar/skills/movimiento-ui/assets/isla-viva.html) **Isla viva.** Un panel que cambia de forma mientras pasa el día. Sin librerías. |
| [![Miles de granos de sal caen y cubren un pescado entero](docs/clips/pescado-sal.avif)](https://s7ex-j.github.io/telar/skills/escena-prerenderizada/assets/pescado-sal.html) **Pescado a la sal.** Película con 85 000 granos que caen al bajar. | [![Un interruptor de teclado se desarma en el aire](docs/clips/teclado-piezas.avif)](https://s7ex-j.github.io/telar/skills/escena-prerenderizada/assets/teclado-piezas.html) **Teclado por piezas.** Se desarma, se arma y suena. Hecho solo con código. |
| [![La cámara cruza salas de color al bajar](docs/clips/recorrido-salas.avif)](https://s7ex-j.github.io/telar/skills/scroll-3d/assets/recorrido-salas.html) **Recorrido por salas.** La cámara camina con el scroll. | [![Un anillo de afiches gira al arrastrarlo](docs/clips/anillo-afiches.avif)](https://s7ex-j.github.io/telar/skills/escena-3d/assets/anillo-afiches.html) **Anillo de afiches.** Se gira con la mano o el teclado. |
| [![Un tejido 3D cede bajo el cursor y se vuelve a tejer con otro diseño](docs/clips/tela-viva.avif)](https://s7ex-j.github.io/telar/skills/shaders-particulas/assets/tela-viva.html) **Tela viva.** Hilos que reaccionan al cursor. | [![Un grano de café se deshace en puntos y forma una taza](docs/clips/grano-a-taza.avif)](https://s7ex-j.github.io/telar/skills/shaders-particulas/assets/grano-a-taza.html) **Del grano a la taza.** Miles de puntos que cambian de forma. |
| [![Una pantalla se separa en capas al bajar](docs/clips/capas-interfaz.avif)](https://s7ex-j.github.io/telar/skills/movimiento-ui/assets/capas-interfaz.html) **Capas de una interfaz.** 3D solo con CSS. | |

La primera es la película de arriba, [taller de cámaras](https://s7ex-j.github.io/telar/skills/escena-prerenderizada/assets/taller-camaras.html). Además, [secciones](https://s7ex-j.github.io/telar/skills/landing-narrativa/assets/secciones.html) reúne seis formas de sección para armar una landing completa sin 3D.

Las cuatro escenas con three.js comparten [`arranque.js`](skills/escena-3d/assets/arranque.js), que evita la descarga en equipos sin GPU, y [`escenario.js`](skills/escena-3d/assets/escenario.js): elige el modo, se detiene cuando nadie interactúa, quita efectos y baja la calidad si el equipo no alcanza, pasa a la imagen fija si aun así va lento, se detiene fuera de pantalla y respeta el movimiento reducido.

## Dos modos de 3D

| | Ligero (por defecto) | Estudio |
|---|---|---|
| Pensado para | Landings y páginas de negocio | Piezas de exhibición y experiencias inmersivas |
| Equipo del visitante | Cualquiera | Con tarjeta gráfica |
| Qué agrega estudio | | Materiales con esmalte, luz horneada, enfoque, resplandor y grano |
| Cómo pedirlo | No hace falta | "En modo estudio", "render profesional" |

Las cuatro plantillas con three.js traen ambos; donde más se nota es en el recorrido por salas y en la taza. Agrega `?modo=estudio` a la dirección para comparar. En los dos modos se ve primero una imagen fija, y esa imagen se queda si el equipo no puede con el 3D.

## Skills

| Skill | Para qué |
|---|---|
| `telar` | Llevar un encargo completo: idea, elección de skills, construcción y cierre |
| `direccion-visual` | Color, tipografía, composición y tokens |
| `landing-narrativa` | Páginas que explican y convencen |
| `interfaz-producto` | Paneles, formularios, tablas y pantallas de app |
| `movimiento-ui` | Transiciones, microinteracciones y 3D con CSS |
| `escena-3d` | Objetos y galerías con three.js |
| `modelado-3d` | Modelos 3D creados desde texto, sin Blender ([guía](docs/modelado-3d.md)) |
| `scroll-3d` | Cámara que avanza con el scroll |
| `escena-prerenderizada` | Películas hechas en Blender que avanzan con el scroll, y dónde conseguir modelos y texturas libres |
| `shaders-particulas` | Telas, partículas y efectos en la GPU |
| `revision-interfaz` | Revisión automática y crítica con capturas |

## Revisar

Son dos herramientas que se complementan:

```bash
node skills/revision-interfaz/scripts/revisar.mjs mi-proyecto/src   # lee el código
node skills/revision-interfaz/scripts/mirar.mjs pagina.html         # abre la página
```

- **`revisar`** busca 31 problemas de accesibilidad, rendimiento, 3D y aspecto genérico. Solo necesita Node 18.
- **`mirar`** captura la página en cuatro vistas y mide desbordes, contraste, nombres accesibles, áreas de toque, imágenes rotas y errores. Necesita Playwright.

Los errores hacen fallar ambos comandos, así que sirven en integración continua.

## Publicar una escena 3D

Las plantillas cargan three.js completo para que abran con doble clic. Antes de publicarlas, este comando baja la descarga de unos 430 KB a unos 140:

```bash
npm i -D esbuild three@0.188.0
node skills/escena-3d/scripts/empaquetar.mjs pagina.html publicar
```

## Modelar un objeto

Telar trae el motor [Sculta](https://github.com/wrong-nebula/sculta) (MIT). Con Node basta:

```bash
node skills/modelado-3d/scripts/modelar.mjs skills/modelado-3d/references/ejemplo-camara.sculta --salida modelo
```

Deja un GLB para three.js y una vista con cuatro ángulos. La [guía de modelado](docs/modelado-3d.md) explica cómo pedirlo y sus límites.

## Rodar una película

Si tienes el producto, basta un video del celular:

```bash
pip install pillow numpy imageio-ffmpeg
python3 skills/escena-prerenderizada/scripts/desde-video.py giro.mp4 pagina/pelicula
```

Elige los cuadros más nítidos, los recorta para computadora y celular, y deja una página de prueba.

También se puede renderizar, con herramientas gratuitas. Blender se instala como un paquete de Python:

```bash
pip install bpy pillow
cd skills/escena-prerenderizada/scripts
python3 taller-camaras.py AntiqueCamera.glb salida --prueba   # ocho momentos en chico
python3 taller-camaras.py AntiqueCamera.glb salida            # película completa
python3 empacar.py salida/h pagina/h                          # a WebP
```

Usa la tarjeta gráfica si es compatible (NVIDIA, AMD, Apple o Intel Arc). Sin ella, en dos núcleos, toma de una a dos horas y media; se puede cortar y retomar. `hornear.py`, en `escena-3d`, calcula la luz de una escena three.js con el mismo Blender.

## React y Next.js

Hay componentes listos para copiar: [`<Pelicula>`](skills/escena-prerenderizada/assets/react/Pelicula.jsx) para las películas y [`<Escena>`](skills/escena-3d/assets/react/Escena.jsx) para three.js. Probados en Next.js 16 con TypeScript.

## ¿Sirve de algo?

Se comparó con y sin el plugin, a ciegas. Perdió dos de tres, se corrigieron las skills y recuperó una. El detalle, con sus límites, está en [docs/comparacion.md](docs/comparacion.md).

## Desarrollo

```bash
npm run probar    # plantillas al día y pruebas del revisor
npm run revisar   # pasa el revisor por las plantillas
npm run armar     # copia los módulos compartidos en las plantillas
```

## Referencias y licencia

El texto y el código son propios, salvo el motor de modelado en `skills/modelado-3d/motor/`, que es [Sculta](https://github.com/wrong-nebula/sculta) con su propia licencia MIT. Las ideas de otros proyectos que influyeron están en [docs/referencias.md](docs/referencias.md).

Código bajo licencia [MIT](LICENSE). Los modelos son CC0: [Antique Camera](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/AntiqueCamera), de Maximillan Kamps para UX3D, y [Barramundi Fish](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/BarramundiFish), de Microsoft. Los negocios y textos de las plantillas son inventados.
