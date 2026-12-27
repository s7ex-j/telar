---
name: shaders-particulas
description: This skill should be used when an effect needs custom GPU code - cloth, waves, morphing particles, halftone, procedural textures, reveal and dissolve transitions. Triggers include "partículas", "shader", "GLSL", "que la imagen se deshaga", "tela que se mueve", "fondo animado", "efecto líquido", "morphing", "particle morph", "cursor-reactive background", "TSL", "WebGPU".
---

# Shaders y partículas

Escribir efectos propios en la GPU, atados al tema y no de adorno.

## Elegir el efecto por el significado

Preguntar qué material o proceso del tema se comporta así. Un taller textil tiene hilos; una cafetería, granos que se vuelven taza. Una nube de puntos genérica detrás de un titular no dice nada.

## Plantillas

- `assets/tela-viva.html`: tela con hilos calculados, que cede bajo el cursor y se vuelve a tejer fila por fila al cambiar de diseño. Cada diseño es una función `(x, y) => color`.
- `assets/grano-a-taza.html`: miles de puntos que pasan por tres formas con el scroll. Cada forma es una función que devuelve posición, normal y color.

Copiar, cambiar formas, paleta y texto. Recetas sueltas en `references/recetas.md`.

Para un fondo que reacciona al cursor sin GPU, leer `references/reticula-cursor.md`: una retícula de puntos que se abomba bajo el cursor.

## Partículas

- Guardar todas las formas como atributos y mezclar en el shader de vértices. No mover puntos con JavaScript.
- Dar normal a cada punto e iluminarlo: sin luz se ve ruido, con luz se ve volumen.
- Atenuar los puntos que miran hacia atrás.
- Salida escalonada: `clamp(fase * 1.6 - azar * .6, 0., 1.)`. Se lee como corriente.
- Desorden máximo a mitad del cambio con `4 * a * (1 - a)` y cero en los extremos.
- Reposo alrededor de cada forma para que se alcance a reconocer.
- Ligero: 12 000 puntos en móvil y 24 000 en escritorio. Estudio: hasta el triple. A menos puntos, más grandes; el tamaño depende de la altura del lienzo.

Formas: calcularlas con fórmulas, o muestrear un modelo con `MeshSurfaceSampler`. Desde una imagen, leer los píxeles y usar el brillo como probabilidad.

## Superficies

- Mover vértices y recalcular la normal restando alturas vecinas. Sin eso, la luz no acompaña el relieve.
- Suavizar bordes de patrones con `fwidth`. Fundir el detalle cuando es menor que un píxel, o parpadea.
- Cerrar cada `ShaderMaterial` con `#include <colorspace_fragment>`.

## Cursor

- Convertir el puntero a coordenadas del objeto con un rayo contra un plano.
- Suavizar posición y fuerza por separado. La fuerza nace de la velocidad y se apaga sola.
- En táctil no hay "pasar encima": dejar un movimiento propio suave o responder al arrastre.

## Costo

- El trabajo por píxel es lo más caro. Mover cálculos al vértice cuando se pueda.
- Evitar bucles largos y ruido de muchas octavas a pantalla completa. Hornear el ruido en una textura.
- `discard` y transparencias superpuestas cuestan más en móviles.

## WebGPU y TSL

Usar `WebGLRenderer` con GLSL por defecto. Pasar a `WebGPURenderer` con TSL si se necesitan cientos de miles de partículas simuladas o cálculo en GPU. Consultar la documentación de la versión instalada: esa parte de three.js cambia seguido.

## Comprobar

Antes de publicar, empaquetar como indica `escena-3d`. El movimiento propio debe depender de `t`, que se detiene solo; así el fondo no distrae de la lectura.

Ver el inicio, la mitad y el final de cada transición en capturas. Revisar la consola: un error de compilación deja la pantalla vacía sin otro aviso.
