# Referencias

Telar se escribió desde cero. No incluye código, textos, prompts ni imágenes de estos proyectos. Esta lista dice qué idea se tomó de cada uno.

| Referencia | Qué aportó | Licencia de origen |
|---|---|---|
| [Impeccable](https://github.com/pbakaus/impeccable), de Paul Bakaus | Acompañar las instrucciones con un revisor determinista de código | Apache 2.0 |
| [Uber Designer, biblioteca](https://uberdesigner.ai/library) | Panorama de formatos: recorridos con scroll, anillos de obras, partículas, telas que reaccionan. También se estudió cómo están hechas tres de sus páginas públicas (Course of Empire, Through the Frescoes y Cell Core): secuencias de imágenes, luz horneada y acabado de cine. De ahí salieron las técnicas de la versión 0.5 | Propia del sitio |
| [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design), de Anthropic | Partir del mundo del tema y evitar los rasgos de página generada | Ver repositorio |
| [Skills de Emil Kowalski](https://github.com/emilkowalski/skills) | Decidir primero si algo merece animarse | MIT |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Graduar decisiones y comprobar en el navegador | MIT |
| [Web Interface Guidelines](https://vercel.com/design/guidelines), de Vercel | Umbrales de interacción: áreas de toque, demora de los indicadores de carga | Ver sitio |
| [Guía de movimiento de Chrome](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/motion.md.txt) | Movimiento reducido con criterio y pausa para lo que dura más de 5 segundos | Ver sitio |
| [Droppy](https://getdroppy.app) | Forma de contar una app: un panel que se transforma a lo largo de la página, pantalla que se abre con el scroll, titulares en dos tonos y compra siempre a mano. También su tono (negro, vidrio y un solo color con grabado) y sus interacciones: fondo de puntos que cede bajo el cursor, menú con cortina, carril arrastrable, compra acoplada. Las plantillas `isla-viva` y `app-pulida` tienen código, producto, textos y dibujos propios | Propia del sitio |
| [Galería 3D con ruta de Blender](https://tympanus.net/codrops/2026/07/07/building-a-scroll-driven-3d-gallery-using-a-blender-camera-path-with-three-js-and-gsap/), Codrops | Cámara sobre una curva y conversión de ejes desde Blender | Ver sitio |

La cámara de `taller-camaras.html` es [Antique Camera](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/AntiqueCamera), de Maximillan Kamps para UX3D, bajo CC0. Se le cambió el lente por un diafragma propio. Se renderizó con [Blender](https://www.blender.org).

El pescado de `pescado-sal.html` es [Barramundi Fish](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/BarramundiFish), de Microsoft, bajo CC0. El interruptor de `teclado-piezas.html` es propio, construido en código.

En las plantillas se usan [three.js](https://threejs.org) (MIT), cargado desde jsDelivr, y fuentes de Google Fonts: Anybody, Archivo, Barlow, Caprasimo, Funnel Display, Funnel Sans, Gabarito, Hanken Grotesk, Inter, Instrument Sans, Karla, National Park, Rethink Sans y Young Serif.
