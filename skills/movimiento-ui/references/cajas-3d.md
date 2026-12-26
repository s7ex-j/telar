# Cajas y maquetas en CSS 3D

Para una casa, un paquete, un bus o una cuadra completa sin librerías. Vista de maqueta:

```css
.mesa  { transform-style: preserve-3d; transform: rotateX(58deg) rotateZ(-38deg); } /* sin perspective: isométrica */
.caja  { position: absolute; left: calc(var(--x) * 1px); top: calc(var(--y) * 1px); width: calc(var(--a) * 1px); height: calc(var(--f) * 1px); transform-style: preserve-3d; }
.caja > * { position: absolute; background: var(--c); }
.techo { inset: 0; transform: translateZ(calc(var(--h) * 1px)); }
.sur   { left: 0; top: 100%; width: 100%; height: calc(var(--h) * 1px); transform-origin: top; transform: translateZ(calc(var(--h) * 1px)) rotateX(-90deg); filter: brightness(.86); }
.oeste { right: 100%; top: 0; height: 100%; width: calc(var(--h) * 1px); transform-origin: right; transform: translateZ(calc(var(--h) * 1px)) rotateY(-90deg); filter: brightness(.7); }
```

```html
<div class="caja" style="--x:40; --y:60; --a:120; --f:90; --h:140; --c:#e07a5f"><i class="techo"></i><i class="sur"></i><i class="oeste"></i></div>
```

- `--a` es el ancho, `--f` el fondo y `--h` la altura. Desde este ángulo solo se ven tres caras: no crear las otras tres.
- Una sola luz: el techo con el color puro y los costados más oscuros. El filtro va en la cara, nunca en `.caja`: la aplana.
- **Letreros y personas** que miran a quien ve: dentro de la mesa, deshacer el giro con `rotateZ(38deg) rotateX(-58deg)` y `transform-origin: bottom`. Separarlos unos píxeles de la pared, o se hunden en ella.
- **Sombra:** un plano en `z = 0`, oscuro, translúcido y corrido hacia el lado contrario a la luz.
- **Mover algo:** animar `transform` de la caja completa. Un bus que avanza son tres caras, no treinta.
- **Presupuesto para gama baja:** unas 80 caras y dos cosas moviéndose a la vez. Más que eso, dibujarlo en un lienzo o renderizarlo.
- **Tamaño:** la maqueta llena su mitad de la pantalla y se corta en los bordes. Entera y flotando en el centro se ve de juguete.

## Un objeto grande a la altura del ojo

Para un bus, un camión o una fachada que llena la portada, usar perspectiva en lugar de isometría:

- Contenedor con `perspective: 1400px` y `perspective-origin: 60% 70%` (el punto hacia donde fugan las líneas); el objeto, con `rotateY(-28deg)`.
- Dos caras bastan: costado y frente. El frente usa `transform-origin: left; transform: rotateY(90deg)` en el borde del costado.
- El texto va dentro de la cara, con hasta unos 30 grados de giro para que se lea. Es el `h1` de verdad.
- Decidir primero hacia dónde mira: la puerta, la vitrina o el rótulo deben quedar del lado visible.
- En 390 px no encoger el objeto: mostrar solo su parte más reconocible, a la misma escala.

## Volumen para letras gigantes

Con una fuente gorda y redonda, un filtro SVG da relieve sin imágenes: `feGaussianBlur` sobre `SourceAlpha`, `feSpecularLighting` con una luz lejana arriba a la izquierda, recortar con `feComposite` y sumar al texto. Más una sombra grande y suave del color del fondo oscurecido. Una vez por página, sin animar el filtro.
