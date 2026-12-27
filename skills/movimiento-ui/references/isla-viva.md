# Un panel que cambia de forma

Para páginas de aplicaciones y programas donde la interfaz es lo que se vende, y para productos con avisos, reproductores o bandejas que crecen y se achican. Ejemplo completo: `assets/isla-viva.html`.

## La idea

Un solo objeto acompaña toda la página y se transforma según lo que se cuenta. El visitante aprende la interfaz antes de llegar al precio. Es HTML real: se puede tocar, se lee en cualquier tamaño y pesa casi nada. Un video del mismo panel no ofrece eso.

## La pieza

1. Una caja con todos los estados superpuestos (`position: absolute; width: max-content`). Solo uno lleva `.activo`.
2. Al cambiar: medir el estado nuevo una vez y escribir su ancho y alto en la caja.
3. La caja transiciona con un resorte en `linear()`: se pasa un 5 % y vuelve. Como es transición, se interrumpe a mitad sin saltar.
4. El contenido viejo sale en 120 ms. El nuevo entra 100 ms después, desde escala 0.94 y un desenfoque corto. Si entran y salen a la vez, se ve sucio.
5. Los estados ocultos llevan `inert`: el teclado no cae en botones que no se ven.
6. El contenido va recortado en una capa interior; así la caja puede tener orejas curvas donde toca el borde.

Animar `width` y `height` se acepta solo aquí: caja pequeña, con `contain: layout`, y con radios que no se deforman. Para todo lo demás sigue la regla de `transform`.

Copiar el bloque `isla:inicio … isla:fin`. `crearIsla(caja)` devuelve `ir(n)` y `ajustar()`; llamar a `ajustar()` cuando cambie un texto dentro.

## La pantalla que se abre

- El marco empieza bajo el titular y crece hasta ocupar la ventana con el primer tramo de scroll. El fondo de adentro mide siempre la ventana completa: el marco lo descubre, no lo estira, y el texto del panel nunca se achica.
- Un paso por idea. Cada paso queda quieto casi la mitad de su recorrido; el cambio ocurre entre pasos.
- El fondo cuenta algo propio del producto. En el ejemplo, un cerro pasa de la mañana a la noche. Se dibuja dos veces, de día y de noche, y después solo cambia la opacidad.
- Ofrecer botones para saltar de paso. Con movimiento reducido se vuelven la forma de recorrerlo.

## Piezas que suelen acompañar

| Pieza | Regla |
|---|---|
| Titular en dos tonos | La afirmación en color pleno; la explicación en el mismo tamaño y tono más suave, con contraste de texto real |
| Selector con píldora | Una sola ficha que se desliza con `transform`; los botones llevan `aria-pressed` |
| Precio que rueda | Una columna de dígitos por cifra; el valor completo va en `aria-label` |
| Barra de compra acoplada | Aparece pasada la portada y se retira donde la compra ya se ve o donde taparía controles |
| Arrastrar y soltar | Sigue al dedo sin transición, avisa al acercarse, vuelve con resorte. Tocar o pulsar Enter hace lo mismo |
| Quitar y agregar piezas | Las que se quedan viajan a su nuevo lugar; las nuevas entran cuando ya hay sitio |

## Medida

- Seis u ocho secciones bastan. Más de doce diluyen la idea, y nadie llega al precio.
- Un objeto protagonista. Si cada sección trae otro, ninguno se recuerda.
- No imitar el sistema operativo ni usar el logo de su fabricante: el producto necesita su propia cara.
