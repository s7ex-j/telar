---
name: telar
description: This skill should be used first when the user wants a whole web page or site designed, built or redesigned - "hazme una landing", "diseña una página", "crea una web para mi negocio", "rediseña mi sitio", "que no parezca hecha con IA", "una web con 3D", "modo estudio", "modo ligero", "build a website", "make a landing page". It sets direction and mode, then loads the other Telar skills. For a single aspect (a color palette, one animation, one 3D object, a review) use that specific skill instead.
---

# Telar: dirigir el diseño de una interfaz

Llevar un encargo de la idea a una página terminada. Esta skill decide; las demás ejecutan.

## 1. Leer el encargo

Sacar del pedido, del repositorio y de los archivos del usuario:

- **Qué es y para quién.** Un solo público principal.
- **Qué debe pasar.** La acción que justifica la página.
- **Con qué se cuenta.** Textos, fotos, logo, colores, componentes existentes. Si ya hay un sistema de diseño, respetarlo pesa más que cualquier idea nueva.
- **Dónde corre.** HTML suelto, React, Next, Astro. Usar lo que el proyecto ya usa.

Preguntar solo lo que cambia el resultado y no se puede deducir, en una sola tanda. Lo más útil suele ser: qué debe hacer el visitante, qué fotos y textos reales hay, y una página que le guste o que deteste. Si no hay respuesta, elegir, decirlo y seguir.

**Datos que faltan** (dirección, horario, número, enlace de la tienda): no inventarlos ni dejarlos a la vista con corchetes o "por confirmar". Redactar la página para que se vea terminada sin ellos, juntar los valores en un solo objeto vacío al inicio del script, ocultar lo que dependa de ellos y listarlos en la entrega. **La acción principal nunca se oculta:** el botón conserva su nombre real; si aún no tiene destino, al pulsarlo lo dice y ofrece una salida útil (copiar el mensaje, por ejemplo), y en la entrega va primero, como lo que impide publicar.

## 2. Fijar la dirección

Leer `direccion-visual/references/estilos.md`. **Si el usuario mandó una página de referencia, respetar su familia de estilo**: colores, letra, densidad y movimiento van hacia ella, no hacia lo que este plugin suele hacer. Sin referencia, pensar tres ideas centrales de tres familias distintas y descartar la primera, que suele ser la de todos. Con la elegida, escribir estas líneas antes del código. Mostrarlas al usuario si el trabajo es grande.

1. **Mundo:** objetos, materiales, oficios y palabras propias del tema.
2. **Idea central:** la única cosa que alguien recordará.
3. **Color y letra:** paleta con nombre y valor, tipografías con su papel.
4. **Portada:** qué ocupa la mitad o más de la primera pantalla.
5. **Segundo momento:** dónde vuelve la idea más abajo, hecha de otra forma y con la misma fuerza. Si es una demostración, se ve llena y grande desde el inicio, con un ejemplo ya puesto.
6. **Dosis:** movimiento 0-3 y profundidad 0-3.

| Dosis | Movimiento | Profundidad |
|---|---|---|
| 0 | Solo cambios de estado | Plano |
| 1 | Respuesta a cada acción | Capas y sombras con sentido |
| 2 | Una secuencia protagonista | 3D con CSS o un objeto WebGL |
| 3 | La página se cuenta con movimiento | Escena 3D completa |

Una herramienta de trabajo diario rara vez pasa de 1 y 1. Una campaña o un portafolio admite 3 y 3. Tener 3D disponible no es motivo para usarlo.

**Prueba de la dirección:** cambiar el nombre del negocio por el de otro rubro. Si el plan sigue sirviendo igual, es genérico: rehacer las líneas 1 y 2.

**Prueba de la portada:** mirarla un segundo, en chico y sin leer el párrafo.

- ¿Se entiende la idea sin tocar ni esperar nada? Lo interactivo suma; no puede ser el único que explica.
- ¿El protagonista es enorme? Si cabe en una tarjeta, agrandarlo hasta que incomode y recién ahí decidir. Quedarse corto es el error más frecuente al seguir reglas.
- ¿Muestra lo que la persona quiere, no lo que teme? A quien le asusta la aguja no se lo recibe con una aguja.

**Prueba del recorrido:** en 1440 × 900, bajar de a una pantalla. Cada parada muestra una idea entera, con su titular y su demostración en el mismo encuadre. Si hay que bajar para entender la que se está viendo, sobra alto o falta una decisión.

## Las plantillas no son un estilo

Los archivos de `assets/` enseñan una técnica con un negocio inventado. Al adaptarlos deben cambiar la paleta, la letra, el encuadre, las formas y todo el texto. Si alguien que vio la plantilla la reconoce en el resultado, falta trabajo. No usar la misma técnica 3D en dos proyectos seguidos del mismo usuario sin motivo.

## 3. Elegir el modo

Aplica cuando la profundidad es 2 o 3. Decidirlo aquí y decirlo al usuario en una línea.

| | Ligero (por defecto) | Estudio |
|---|---|---|
| Para qué | Landings, negocios, portafolios | Piezas de exhibición, visores exigentes, experiencias inmersivas |
| Quién lo ve | Cualquiera, en cualquier equipo | Público con tarjeta gráfica y buena conexión |
| Técnicas | CSS 3D, imágenes ya renderizadas, un objeto WebGL sencillo | Materiales físicos, sombras finas, posproceso, muchos puntos |
| Prioridad | Que la página cargue y responda rápido | Que la imagen sea excelente |

- Usar **ligero** salvo que el usuario pida "estudio", "render profesional", "con GPU" o "calidad máxima". Que pida algo llamativo no basta: lo llamativo sale de la dirección, el color y el encuadre.
- Si piden que se vea "de cine" pero el público es general, no saltar a estudio: `escena-prerenderizada` da esa calidad en ligero.
- En **estudio**, leer `../escena-3d/references/modo-estudio.md`.
- En los dos: el texto aparece antes que el 3D, el scroll es el nativo y hay una imagen fija para quien no pueda con la escena.

## 4. Elegir las skills

| Hace falta | Skill |
|---|---|
| Color, letra, retícula, tono | `direccion-visual` |
| Página que convence o cuenta | `landing-narrativa` |
| Panel, formulario, tabla, app | `interfaz-producto` |
| Transiciones, gestos, 3D con CSS | `movimiento-ui` |
| Objeto o galería en three.js | `escena-3d` |
| Crear un modelo 3D que no existe | `modelado-3d` |
| Cámara que avanza con el scroll | `scroll-3d` |
| Calidad de cine sin exigir GPU, modelos y texturas libres | `escena-prerenderizada` |
| Telas, partículas, efectos propios | `shaders-particulas` |
| Revisar algo ya hecho | `revision-interfaz` |

Cargarlas con la herramienta Skill (`telar:nombre`) o, si no está, leer `../nombre/SKILL.md`. Casi todo encargo pasa por `direccion-visual`, una de contenido y `revision-interfaz`. Las de 3D, solo si la dirección ya las pidió: para decidirlo basta "3D en una landing" de `landing-narrativa`. Si la página tiene formulario, leer además "Formularios" de `interfaz-producto`.

**Material antes que código.** Una página simple con una imagen excelente se ve profesional. Resolver de dónde saldrá antes de construir:

- Hay fotos: elegir la mejor y usarla grande.
- No hay: `../direccion-visual/references/sin-fotos.md`.
- El producto merece verse como en un comercial: `escena-prerenderizada`, con modelos libres o un video del celular.

## 5. Construir en este orden

1. Contenido real en HTML semántico. Debe entenderse sin estilos.
2. Tokens: colores, escala de letra, espacios, radios, duraciones.
3. Composición en 390 px y en 1440 px a la vez.
4. Estados: foco, carga, vacío, error, textos largos.
5. Movimiento y 3D al final, sobre una página que ya funciona sin ellos.
6. Si hay three.js, empaquetar antes de publicar (`escena-3d`).

## 6. Cerrar

Usar `revision-interfaz`. Ver capturas propias antes de entregar; leer el código no basta. Corregir y repetir, hasta tres vueltas; un falso aviso no obliga a otra. En la última, volver a la prueba de la portada: una página sin errores puede seguir siendo tímida.

Entregar con una frase sobre la idea central y, si hay, lo que quedó pendiente (fotos de muestra, textos por confirmar).
