---
name: telar
description: This skill should be used when the user asks to design, build or redesign a web interface end to end - "diseña una página", "hazme una web", "crea una landing", "rediseña esta pantalla", "que no parezca hecha con IA", "una web con 3D", "build a website", "design this UI". Sets the direction, picks which other Telar skills to use, and closes with a visual check.
---

# Telar: dirigir el diseño de una interfaz

Llevar un encargo de la idea a una página terminada. Esta skill decide; las demás ejecutan.

## 1. Leer el encargo

Sacar del pedido, del repositorio y de los archivos del usuario:

- **Qué es y para quién.** Un solo público principal.
- **Qué debe pasar.** La acción que justifica la página.
- **Con qué se cuenta.** Textos, fotos, logo, colores, componentes existentes. Si ya hay un sistema de diseño, respetarlo pesa más que cualquier idea nueva.
- **Dónde corre.** HTML suelto, React, Next, Astro. Usar lo que el proyecto ya usa.

Preguntar solo lo que cambia el resultado y no se puede deducir. Si falta el tema, proponer uno concreto y decirlo.

## 2. Fijar la dirección en cinco líneas

Escribirlas antes del código. Mostrarlas al usuario si el trabajo es grande.

1. **Mundo:** objetos, materiales, oficios y palabras propias del tema.
2. **Idea central:** la única cosa que alguien recordará.
3. **Color y letra:** paleta con nombre y valor, tipografías con su papel.
4. **Composición:** cómo entra la vista y por dónde sigue.
5. **Dosis:** movimiento 0-3 y profundidad 0-3.

| Dosis | Movimiento | Profundidad |
|---|---|---|
| 0 | Solo cambios de estado | Plano |
| 1 | Respuesta a cada acción | Capas y sombras con sentido |
| 2 | Una secuencia protagonista | 3D con CSS o un objeto WebGL |
| 3 | La página se cuenta con movimiento | Escena 3D completa |

Una herramienta de trabajo diario rara vez pasa de 1 y 1. Una campaña o un portafolio admite 3 y 3. Tener 3D disponible no es motivo para usarlo.

**Prueba de la dirección:** cambiar el nombre del negocio por el de otro rubro. Si el plan sigue sirviendo igual, es genérico: rehacer las líneas 1 y 2.

## 3. Elegir el modo

Aplica cuando la profundidad es 2 o 3. Decidirlo aquí y decirlo al usuario en una línea.

| | Ligero (por defecto) | Estudio |
|---|---|---|
| Para qué | Landings, negocios, portafolios | Piezas de exhibición, visores exigentes, experiencias inmersivas |
| Quién lo ve | Cualquiera, en cualquier equipo | Público con tarjeta gráfica y buena conexión |
| Técnicas | CSS 3D, imágenes ya renderizadas, un objeto WebGL sencillo | Materiales físicos, sombras finas, posproceso, muchos puntos |
| Prioridad | Que la página cargue y responda rápido | Que la imagen sea excelente |

- Usar **ligero** salvo que el usuario pida "estudio", "render profesional", "con GPU" o "calidad máxima". Que pida algo llamativo no basta: lo llamativo sale de la dirección, el color y el encuadre.
- En **estudio**, leer `escena-3d/references/modo-estudio.md`.
- En los dos: el texto aparece antes que el 3D, el scroll es el nativo y hay una imagen fija para quien no pueda con la escena.

## 4. Elegir las skills

| Hace falta | Skill |
|---|---|
| Color, letra, retícula, tono | `direccion-visual` |
| Página que convence o cuenta | `landing-narrativa` |
| Panel, formulario, tabla, app | `interfaz-producto` |
| Transiciones, gestos, 3D con CSS | `movimiento-ui` |
| Objeto o galería en three.js | `escena-3d` |
| Cámara que avanza con el scroll | `scroll-3d` |
| Telas, partículas, efectos propios | `shaders-particulas` |
| Revisar algo ya hecho | `revision-interfaz` |

Usar las mínimas. Casi todo encargo pasa por `direccion-visual`, una de contenido y `revision-interfaz`.

## 5. Construir en este orden

1. Contenido real en HTML semántico. Debe entenderse sin estilos.
2. Tokens: colores, escala de letra, espacios, radios, duraciones.
3. Composición en 390 px y en 1440 px a la vez.
4. Estados: foco, carga, vacío, error, textos largos.
5. Movimiento y 3D al final, sobre una página que ya funciona sin ellos.

## 6. Cerrar

Usar `revision-interfaz`. Ver capturas propias antes de entregar; leer el código no basta. Corregir y repetir hasta que no queden errores.

Entregar con una frase sobre la idea central y, si hay, lo que quedó pendiente (fotos de muestra, textos por confirmar).
