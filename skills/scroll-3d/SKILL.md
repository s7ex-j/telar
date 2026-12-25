---
name: scroll-3d
description: This skill should be used when scroll drives a 3D camera or scene - walkthroughs, flying through a space, rooms, product stories told by scrolling. Triggers include "la cámara avanza con el scroll", "recorrido 3D", "scroll cinematográfico", "volar a través", "scrollytelling 3D", "página inmersiva", "scroll-driven camera", "walkthrough", "immersive scroll".
---

# Scroll 3D

Contar una historia moviendo la cámara con el scroll, sin quitarle el control al visitante.

## Guion antes que código

Escribir una tabla. Si una parada no dice nada nuevo, eliminarla.

| Parada | Qué se ve | Qué se lee | Cómo se llega |
|---|---|---|---|
| 0 | La enfilada de arcos | Título | |
| 1 | Tinaja a la izquierda | Ficha a la derecha | Cruza el primer arco |

- Entre tres y seis paradas. Cada una con lugar para el texto en el encuadre.
- Alternar viaje y reposo. La gente lee quieta y mira en movimiento.
- Dejar ver el destino siguiente: un arco, una luz, un color.

## Estructura

- Lienzo con `position: fixed`; encima, secciones HTML normales con el texto.
- Fichas con `position: sticky`: quietas mientras se lee, y la cámara camina cuando salen.
- Altura por sección: 150-200svh para parada y viaje. El scroll es el nativo.
- Texto sobre fondo opaco. Lo que hay detrás cambia y el contraste no se puede prometer.

Copiar y adaptar `assets/recorrido-salas.html`: salas de color unidas por arcos, piezas a torno, focos con sombra, una parada por sección. Para otro tema, reemplazar `construir()`, `paradas` y `tramo()`; conservar `lugar()` y el suavizado.

## Cámara

- Dos curvas: por dónde va el ojo y hacia dónde mira. Con una sola, la mirada se siente robótica.
- `CatmullRomCurve3` con tipo `'centripetal'` para que no haga lazos.
- Un tramo por par de paradas. Así, mover una parada no altera las demás.
- Suavizar cada tramo con `f*f*(3-2f)` para salir y llegar sin tirones.
- Perseguir la meta con `1 - Math.exp(-dt * 5)`. Más lento se siente pesado; más rápido, nervioso.
- Pasar por el centro de puertas y túneles, a la altura de los ojos (1.6 en metros).
- Evitar giros de más de 90° por tramo y el balanceo lateral: marean.

Si la curva viene de Blender, exportar puntos y convertir ejes: `(x, y, z)` pasa a `(x, z, -y)`.

## Rutas distintas

- **Recorrido:** la cámara atraviesa un espacio.
- **Objeto central:** la cámara orbita y el objeto cambia o se abre.
- **Descenso:** pisos o capas en vertical.
- **Hilera sobre una curva:** muchas piezas; crece la más cercana.
- **Transformación:** la cámara casi no se mueve y la forma cambia (`shaders-particulas`).

Elegir según el tema. Un edificio se recorre; un reloj se abre.

## Modo

En ligero, dos luces acompañan a la cámara: una en la sala actual y otra en la siguiente. Cada sala nueva se enciende al acercarse. En estudio, cada sala tiene su foco y sus sombras finas. La plantilla trae ambos. Además, en estudio carga `assets/recorrido-salas-horneado.glb` y `assets/recorrido-salas-luz.webp`, con los rebotes de luz calculados en Blender, y el acabado de cine de `escena-3d`. Al mover o cambiar piezas hay que hornear otra vez. Si el recorrido es fijo y muy detallado, usar `escena-prerenderizada`: se ve mejor y exige menos.

## Reglas

- No interceptar la rueda ni alargar el scroll para lucir el efecto.
- Enlaces, búsqueda en la página y botón atrás funcionan. Al recargar a media página, la cámara aparece en su sitio.
- Movimiento reducido: cortar de parada en parada, sin viaje.
- Sin WebGL: las secciones se leen completas sobre un color.
- Probar con rueda, panel táctil, dedo, barra de desplazamiento y tecla Fin.
- Luces y sombras calculadas una vez si solo se mueve la cámara.
- Antes de publicar, empaquetar como indica `escena-3d`.
