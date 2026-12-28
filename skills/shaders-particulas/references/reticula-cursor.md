# Retícula de puntos que cede bajo el cursor

Un fondo fijo de luces pequeñas que dibuja figuras del tema y se abomba donde pasa el cursor. Ejemplo completo: `landing-narrativa/assets/app-pulida.html`, función `crearMatriz`, entre `matriz:inicio` y `matriz:fin`. Es canvas 2D, sin librerías ni GPU.

## Cómo funciona

1. **Una retícula regular** de celdas de 6 a 9 px. Cada celda guarda un brillo de 0 a 1 en un `Float32Array`.
2. **Las figuras se escriben en la retícula,** no se dibujan como imagen. En el ejemplo son cuerdas simuladas; también sirve muestrear el brillo de un render propio reducido a una celda por píxel.
3. **La lente:** cada punto a menos de unos 125 px del cursor se empuja hacia afuera con `(1 - d / R) ** 2`. Queda un hueco en el centro y las líneas se curvan alrededor. Cerca del borde el punto se aclara y pasa de cuadrado a cruz.
4. **El tema responde, además de la retícula:** las cuerdas se apartan y siguen oscilando al irse el cursor. Esa estela es lo que da ganas de repetirlo.
5. **Clic o toque:** un anillo de brillo que se expande.
6. **Color:** tres tonos por brillo (oscuro, medio, blanco). Se funden al pasar por un aparato o al elegir otro color.

## Usarla en otra página

```js
const fondo = crearMatriz(lienzo, {
  celda: 7, estrellas: 80,
  tono: () => [[20, 20, 170], [107, 114, 255], [255, 255, 255]],
  deriva: () => -scrollY * .55,          // las figuras se van con el scroll
  cuerdas: (W, H) => [{ x: W * .05, y: 80, largo: H * .6, r: 10, b: 1, nudos: [.3, .55] }],
});
fondo.andar(true);
```

`escucha` limita la reacción a un elemento: así la misma función llena una tarjeta o el interior de un botón.

## Reglas

- **Que la figura se reconozca quieta.** Silueta antes que textura: formas delgadas con remates gruesos y aire entre ellas. Si llena todo el ancho, se ve como bloques de puntos.
- Elegir una figura del tema. Una retícula vacía que solo sigue al cursor no dice nada.
- Dejar el centro libre: las figuras van a los lados y el titular no compite con ellas.
- `position:fixed; z-index:-1; pointer-events:none`, y las secciones sin fondo propio para que se vea en toda la página.
- Detenerla fuera de pantalla, con la pestaña oculta y sobre secciones claras. Con movimiento reducido queda un cuadro quieto.
- Si se mueve sola más de cinco segundos, poner un botón de pausa visible.
- Medir el costo por cuadro y bajar a 30 por segundo cuando pasa de 7 ms. Tope de 1.5 en la densidad de píxeles.
- En celular no hay cursor: bajar el brillo detrás del texto y dejar la onda del toque.
