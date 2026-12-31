# Cambios

## 0.9.0

- **Skill nueva, `modelado-3d`:** crea objetos 3D a partir de un guion de texto y los exporta para three.js o para imprimir. No necesita Blender, tarjeta gráfica ni instalar nada además de Node.
- El motor es [Sculta](https://github.com/wrong-nebula/sculta) 0.6.0 (MIT), incluido sin cambios, con un comando propio en español.
- Guía de modelado y un ejemplo completo: una cámara de fotos.

## 0.8.1

- **El revisor abre los desplegables y encuentra controles que se salen de su caja o quedan tapados.** Antes solo medía si la página entera se desbordaba. También mira dos tamaños más exigentes: celular de 360 px y laptop de 1366 × 680.
- **App pulida:** selectores que caben en cualquier ancho, cuerdas que se reconocen como un quipu, vidrio sin manchas y pausa en la barra superior. La compra acoplada se retira cuando taparía algo.
- **App pulida:** el teclado conserva el foco al abrir «Descargar».
- **Isla viva:** el selector de equipos cabe en celulares de 360 px.

## 0.8.0

- **App pulida, rehecha.** El fondo es una retícula de luces con cuerdas simuladas que ceden, se abomban y se balancean al mover el cursor, en toda la página. Los celulares de la portada cambian su color.
- **Más interacciones en la misma plantilla:** menú con cortina desenfocada, dock que se agranda, carril que se arrastra, resplandor de puntos en las tarjetas, color de la página a elección, compra acoplada que se transforma, precio con equipos y celulares, y botón de pausa.
- **Guía nueva:** cómo hacer un fondo de puntos que reacciona al cursor, sin GPU ni librerías.
- La familia de estilo «sistema» explica el fondo vivo y la respuesta al cursor.

## 0.7.0

- **Plantilla nueva, Isla viva:** la página de una app inventada, contada por un panel que cambia de forma. Trae pantalla que se abre con el scroll, archivos que se arrastran, piezas que se quitan y se agregan, precio que rueda y barra de compra acoplada. HTML, CSS y JavaScript, sin librerías.
- **Plantilla nueva, App pulida:** otra app inventada en un tono opuesto, sobrio y de sistema. Negro, vidrio, un solo color, computadora que se acerca con el scroll y un panel que busca, filtra y recibe lo que copias de la página.
- **Nueve familias de estilo.** Telar tendía siempre a lo colorido e ilustrado. Ahora elige entre tonos distintos y, si le das una página de referencia, respeta la suya.
- `grabar.py`: convierte un render o una foto en un grabado de un solo color.
- Guía para construir el panel que cambia de forma.

## 0.6.1

Lo que se aprendió al hacer con Telar una página real, la de [Ollada](https://github.com/s7ex-j/ollada).

- **Antes del render largo,** se montan los cuadros de prueba en la página con el texto encima. La guía dice cuánto espacio dejar para el titular.
- **Maquetas:** cómo rodar un lugar o un servicio con módulos construidos en código.
- **Capturas de una app:** cuándo recortarlas en celular y cuándo rehacer la función en la página.
- **Prueba del recorrido:** cada pantalla de la página muestra una idea entera.
- El revisor detecta fotos deformadas o demasiado recortadas, y agrupa los archivos que no cargan.

## 0.6.0 (26 de diciembre de 2026)

- **Comparación a ciegas con y sin el plugin.** Mostró que las reglas volvían tímidas las portadas; se corrigieron las skills y se repitió la prueba. Resultados en `docs/comparacion.md`.
- **Video a película:** `desde-video.py` convierte un video del celular en una secuencia para el scroll, eligiendo los cuadros más nítidos.
- **Dos plantillas nuevas:** pescado a la sal y teclado por piezas.
- **Más nitidez:** los cuadros pasan de 1280 × 720 a 1600 × 900, y el render usa la tarjeta gráfica si es compatible.
- **Acabado de cine** en las cuatro plantillas de three.js. Ahora admite lienzos transparentes.
- **React y Next.js:** componentes `<Pelicula>` y `<Escena>`.
- Guías nuevas: qué hacer sin fotos, y cajas y letras con volumen en CSS.
- `revisar.mjs` ya no se cuelga con dibujos SVG grandes. `mirar.mjs` encuentra el navegador instalado, agrega una ventana intermedia y avisa si quedaron datos por confirmar a la vista.
- La película ya no falla si React la desmonta antes de medir la pantalla.
- Galería en vivo en s7ex-j.github.io/telar.

## 0.5.0 (25 de diciembre de 2026)

- **Skill nueva, `escena-prerenderizada`:** películas hechas en Blender que avanzan con el scroll, con calidad de cine y sin exigir tarjeta gráfica. Incluye el reproductor `pelicula.js`, los scripts para renderizar y empacar, y una guía de modelos, texturas y pinturas de uso libre.
- **Plantilla nueva:** taller de cámaras.
- **Modo estudio:** `acabado.js` agrega enfoque, resplandor, viñeta y grano; `hornear.py` calcula en Blender la luz que rebota. El recorrido por salas usa ambos.
- El escenario quita efectos antes de bajar la nitidez cuando el equipo no alcanza.

## 0.4.1 (25 de diciembre de 2026)

- Las capturas fijas se reemplazan por clips de cada plantilla en uso, en AVIF animado.
- Se agrega Mussc, la primera página completa hecha con Telar.
- Del grano a la taza: la montaña ya no toca el texto.

## 0.4.0 (25 de diciembre de 2026)

- `mirar.mjs` mide el contraste y los nombres accesibles sobre la página ya dibujada.
- `revisar.mjs` agrupa los hallazgos por regla, omite archivos compilados y deja de acusar campos ocultos y elementos que se llenan con JavaScript.
- Verificadas en un navegador todas las recetas GLSL y el ejemplo de React.

## 0.3.0 (24 de diciembre de 2026)

Resultado de una auditoría completa.

- **Carga:** three.js se descarga después de la página, y no se descarga sin GPU o con ahorro de datos. `empaquetar.mjs` reduce la escena publicada a unos 140 KB.
- **Movimiento:** las escenas descansan tras unos segundos sin actividad.
- **Revisor:** entiende JSX con llaves anidadas, mide contraste en `oklch`, `rgb` y `hsl`, y ya no acusa a páginas con modo oscuro. Cuatro reglas nuevas.
- **`mirar.mjs`:** captura la página y mide desbordes, áreas de toque y errores.
- **Landings:** seis formas de sección y guía para publicar.
- **Skills:** descripciones sin solaparse, una referencia rota corregida y aviso de no reutilizar el aspecto de las plantillas.
- Pruebas para las propias skills.

## 0.2.0 (24 de diciembre de 2026)

- Dos modos de 3D: ligero, por defecto, y estudio.
- Imagen fija mientras carga la escena, y como versión final en equipos sin aceleración gráfica o demasiado lentos.
- Recorrido por salas más liviano en modo ligero: dos luces en lugar de cinco.

## 0.1.0 (24 de diciembre de 2026)

- Nueve skills: dirección, landing, producto, movimiento, escena 3D, scroll 3D, shaders y revisión.
- Cinco plantillas interactivas.
- Revisor automático con 27 reglas y sus pruebas.
