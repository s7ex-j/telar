---
name: movimiento-ui
description: This skill should be used when adding or fixing interface motion without WebGL - transitions, microinteractions, scroll reveals, page transitions, gestures, CSS 3D layers. Triggers include "anima este botón", "transiciones", "microinteracciones", "animación al hacer scroll", "se siente tosco", "va lento", "vista explotada", "3D con CSS", "tilt", "isla dinámica", "panel que crece", "arrastrar y soltar", "página para mi app", "page transition", "dynamic island", "morphing panel", "animate this".
---

# Movimiento de interfaz

Usar movimiento para explicar qué cambió, de dónde vino y qué se puede hacer.

## Decidir si se anima

1. ¿Cuántas veces al día se ve? Cien: no animar. Decenas: menos de 150 ms. Rara vez: se permite lucir.
2. ¿Qué explica? Origen, relación, avance o resultado. Sin respuesta, no va.
3. ¿Viene del teclado? Entonces, instantáneo.

## Tiempos y curvas

| Caso | Duración | Curva |
|---|---|---|
| Presionar, pasar encima | 80-150 ms | `ease-out` |
| Menú, aviso, desplegable | 150-220 ms | `cubic-bezier(.2,.8,.2,1)` |
| Panel, diálogo | 220-320 ms | `cubic-bezier(.2,.8,.2,1)` |
| Mover algo ya visible | 200-400 ms | `cubic-bezier(.6,0,.2,1)` |
| Secuencia protagonista | 600-1400 ms | A medida |

- Entrar desacelerando. Salir más rápido y más simple que al entrar.
- Lo que sale de un botón crece desde ese botón: ajustar `transform-origin`.
- Escalar desde 0.95, nunca desde 0.
- Escalonar grupos con 20-50 ms y un tope de unos 300 ms en total.
- Arrastres y gestos: resorte que conserva la velocidad del dedo.
- Todo se puede interrumpir. Usar transiciones para lo que se abre y cierra; `@keyframes` para lo que corre una vez.

## Herramienta más simple que alcance

1. **Transiciones CSS** con `@starting-style` y `transition-behavior: allow-discrete` para entrar y salir de `display: none`, `<dialog>` y `popover`.
2. **View Transitions** para pasar de una vista a otra conservando un elemento. Sin soporte, el cambio es instantáneo y nada se rompe.
3. **`animation-timeline: scroll()` o `view()`** dentro de `@supports`, para efectos de scroll no esenciales.
4. **Web Animations API** para lo que depende de medidas.
5. **GSAP o Motion** si ya están en el proyecto o hay una secuencia larga que controlar.

## Rendimiento

- Animar `transform`, `opacity`, `clip-path` y, con cuidado, `filter`.
- Nombrar las propiedades: nunca `transition: all`.
- Medir una vez antes de animar. No mezclar lecturas y escrituras en el mismo cuadro.
- `will-change` justo antes y retirarlo después.
- En scroll: `passive: true`, un solo `requestAnimationFrame` y una variable CSS.

## 3D sin WebGL

Suficiente para tarjetas que se inclinan, vistas explotadas y pilas de pantallas. Tres piezas:

```css
.vista   { perspective: 1200px; }
.objeto  { transform-style: preserve-3d; transform: rotateX(50deg) rotateZ(-34deg); }
.capa    { transform: translateZ(calc(var(--p) * var(--z) * 1px)); }
```

`overflow`, `filter`, `opacity` menor a 1 y `mask` en `.objeto` aplanan la escena. Ponerlos en las capas o en `.vista`.

Copiar y adaptar `assets/capas-interfaz.html`: una pantalla que se separa en capas con el scroll, con HTML real, texto nítido y sin librerías. Cambiar el contenido de las capas, sus alturas `--z`, los pasos y la paleta. Para objetos con volumen (casas, paquetes, una calle), leer `references/cajas-3d.md`.

## Un panel que cambia de forma

Para la página de una app, o para avisos y bandejas que crecen y se achican: copiar `assets/isla-viva.html` y leer `references/isla-viva.md`. Incluye resorte en CSS, pantalla que se abre con el scroll, arrastrar y soltar, selector con píldora, precio que rueda y barra de compra acoplada.

## Una sección que avanza con el scroll

1. La sección mide `calc(100svh + pasos * 60svh)`; dentro, un `sticky` de `100svh`.
2. Avance = `-caja.top / (alto - innerHeight)`, entre 0 y 1, en un solo `requestAnimationFrame`, escrito en una variable CSS.
3. Los pasos están en el HTML como lista, en orden. La animación los muestra; no los crea.
4. Sin JavaScript o con movimiento reducido: alto automático y todos los pasos visibles, uno bajo otro.
5. Mantener cada paso quieto un tramo para que se lea; mover solo entre pasos.

## Movimiento reducido

- Bajo `prefers-reduced-motion: reduce`, cambiar recorridos por cortes o fundidos cortos. Conservar los cambios de color.
- Dejar siempre el estado final visible. Nada queda en `opacity: 0`.
- Lo que se mueve solo más de 5 segundos se detiene por su cuenta o lleva un botón de pausa. Vale para todos, no solo con movimiento reducido. Una secuencia que corre una vez y termina no necesita botón; conviene ofrecer "Repetir".
