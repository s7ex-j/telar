# Modo estudio

Para cuando la calidad de imagen es el producto. Se activa solo a pedido del usuario.

## Acordar antes de empezar

- Quién lo verá y con qué equipo. Si la mayoría llega desde el celular, recomendar ligero y explicar por qué.
- Qué parte merece el detalle. Un objeto excelente vale más que una escena entera regular.
- Que haya con qué: modelos con buena topología, texturas y licencia clara.

## Qué se agrega, en orden de efecto

1. **Luz.** HDR de estudio propio o con licencia, luz principal con sombra de 2048 y contraluz.
2. **Material.** `MeshPhysicalMaterial`: `clearcoat` en esmaltes, `sheen` en telas, `anisotropy` en metal cepillado, `transmission` en vidrio. Mapas de rugosidad con variación: los defectos dan realismo.
3. **Luz horneada.** Rebotes e iluminación global calculados en Blender y guardados en lightmaps. Más calidad que en tiempo real y casi gratis al dibujar.
4. **Posproceso.** Oclusión ambiental, luego profundidad de campo o resplandor. Dos efectos como máximo y sutiles. Dibujar en `HalfFloatType` y dejar `OutputPass` al final.
5. **Densidad.** Más puntos, más segmentos, texturas de 2048 en el protagonista, comprimidas en KTX2.

## WebGPU

Usarlo si se necesita cálculo en la GPU o cientos de miles de elementos simulados. `WebGPURenderer` recurre a WebGL 2 cuando no hay soporte, pero sus materiales propios se escriben en TSL, no en GLSL. Consultar la documentación de la versión instalada.

## Niveles

Escribir la escena con niveles desde el principio, no como parche:

| Nivel | Qué cambia |
|---|---|
| Alto | Todo |
| Medio | Sin posproceso, sombras de 1024, densidad 1.5 |
| Imagen | Captura de la escena en alta calidad |

`escenario.js` cubre la bajada de densidad y el paso a la imagen. El nivel medio se agrega en cada escena: medir el tiempo de cuadro y apagar el posproceso antes de reducir la densidad.

## Lo que no cambia

- Texto y botones utilizables antes de que cargue la escena.
- Scroll nativo, teclado y movimiento reducido.
- Imagen fija de reserva.
- Meta de 60 cuadros por segundo en un equipo medio con tarjeta gráfica, medida en uno real.
- Pausa cuando no se ve: una escena así gasta batería y calienta.

## Alternativa que conviene ofrecer

Si nadie va a tocar el objeto, renderizarlo en Blender y publicarlo como imagen o video da mejor calidad que cualquier escena en vivo, y funciona en modo ligero.
