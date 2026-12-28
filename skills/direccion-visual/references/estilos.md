# Familias de estilo

Leer antes de proponer ideas. El tema decide **qué** se muestra; la familia decide **con qué tono**. Son dos elecciones distintas: el mismo restaurante puede ser un cartel pintado o una ficha sobria.

## Cómo elegir

1. **Si el usuario mandó una página de referencia, esa es la familia.** Conservar su temperatura, su letra, su densidad y su movimiento. Lo propio entra en el producto, los textos, los dibujos y la composición, no en "alegrarla" o llevarla a otro estilo. No reutilizar su marca, frases ni ilustraciones.
2. Si no hay referencia, las tres ideas de la dirección salen de **tres familias distintas**, y al menos una es sobria.
3. Mirar los últimos trabajos del mismo usuario y no repetir familia sin motivo.
4. Dentro de una familia, mantenerla entera. Un sistema sobrio con una ilustración de caricatura no es original: son dos páginas pegadas.

**Vicio propio a vigilar:** sin instrucción, este plugin tiende a bandas de color vivo, letra muy gruesa e ilustración alegre. Es una familia entre nueve, no el punto de partida.

## Las familias

| Familia | Sirve para | Color | Letra | Imagen | Movimiento |
|---|---|---|---|---|---|
| **Sistema** | Apps, software, aparatos | Negro o blanco reales, grises; un color eléctrico encerrado dentro de la pantalla | La del sistema o una neutra, 600-650, ajustada; titulares centrados en dos tonos | El producto en su aparato, vidrio, una sola clase de dibujo | Resortes cortos, enfoque, un acercamiento largo |
| **Cartel vivo** | Comida, eventos, comercio de barrio | Dos o tres colores saturados a sangre | Con cuerpo y acento local, muy grande | Ilustración, maquetas, objetos de juguete | Rebote, piezas que se arman |
| **Cine** | Objetos, oficios, automóviles, viajes | Oscuro, un tono de luz por escena | Condensada o fina, poca | Render o foto con luz dramática | Cámara que viaja con el scroll |
| **Editorial** | Medios, cultura, ensayos, marcas con historia | Papel y tinta, un color de apoyo | Serif de texto excelente, columnas, notas | Fotografía grande con pie | Casi ninguno; se pasa página |
| **Técnico** | Ingeniería, datos, laboratorios, infraestructura | Fondo claro frío, líneas finas, un color de medida | Grotesca estrecha y cifras tabulares | Planos, cortes, cotas, gráficos reales | Trazos que se dibujan, valores que cambian |
| **Artesano** | Talleres, textiles, cerámica, papel | El del material sin teñir más uno de tinte | Con rasgo de mano o de imprenta | Textura en primer plano, macro | Lento, con peso |
| **Lujo callado** | Hoteles, joyería, arquitectura | Uno o dos tonos próximos, sin blanco puro | Fina o clásica, pequeña, con mucho aire | Una foto por pantalla | Fundidos largos |
| **Crudo** | Estudios, música, moda joven | Primarios sin suavizar o blanco y negro | Una sola, a tamaños extremos | Recortes, capturas, bordes visibles | Cortes secos, desplazamientos bruscos |
| **Institucional claro** | Salud, educación, gobierno, finanzas | Fondo blanco, un color serio, señales claras | Legible, 18 px o más, pesos medios | Personas reales, pasos, documentos | Solo respuesta a la acción |

## La familia sistema en detalle

La más pedida para aplicaciones y la más fácil de hacer mal. Ejemplo: `landing-narrativa/assets/app-pulida.html`.

- **El color vive dentro de la pantalla.** La página es negra o blanca. Un único color pleno ocupa fondos de escritorio, tarjetas destacadas y la acción. No hay degradados de adorno fuera del titular de portada.
- **Titulares en dos tonos:** la afirmación en blanco, la consecuencia en gris, mismo tamaño y peso. En la portada, la consecuencia puede ir del color de la página a blanco. Centrados, dos líneas.
- **Texto de tarjeta corrido:** frase en negrita y explicación en gris, seguidas en el mismo párrafo. Sin icono encima.
- **Un solo tipo de dibujo** en toda la página. En el ejemplo, grabado blanco sobre azul; se obtiene de cualquier render o foto propia con `escena-prerenderizada/scripts/grabar.py`.
- **Vidrio solo en lo que flota:** panel, barra, avisos. Fondo al 70-75 %, desenfoque de 30 px, saturación 1.6, borde interior de 1 px blanco al 13 % y brillo arriba. Sobre negro no se nota: necesita algo detrás.
- **El fondo negro no está vacío.** Una retícula fija de puntos dibuja figuras del tema a los lados y cede bajo el cursor (`shaders-particulas/references/reticula-cursor.md`). Es lo primero que la persona descubre al mover el mouse.
- **Todo responde al cursor:** menú que despliega una cortina desenfocada, dock que se agranda, tarjetas con un resplandor de puntos que sigue al puntero, carril que se arrastra, botón de compra con su propia retícula. Cada una tiene su equivalente con teclado y con el dedo.
- **Radios continuos:** 24 px en paneles, 32 en tarjetas, píldora en botones. Los interiores siguen al exterior.
- **Aparatos genéricos** dibujados en CSS, sin logo ni forma registrada de un fabricante.
- **La compra siempre a mano:** píldora acoplada abajo que se transforma para elegir sistema, y se retira cuando llega el precio o cuando taparía algo que se lee o se toca.
- **La luz se enciende al comprar:** precio y preguntas pasan a blanco, y la barra cambia con ellos.
- **Movimiento:** `cubic-bezier(.32,.72,0,1)` para desplazar, resorte corto para fichas, titulares que se enfocan al llegar. Nada rebota más de un 5 %.
- **Densidad:** una idea por pantalla y mucho negro alrededor. Si parece vacío a 1440 px, agrandar el producto antes que agregar cosas.

Fallas típicas: gris azulado en vez de negro, degradado morado, tres tarjetas iguales con icono, vidrio sobre nada, titular a la izquierda con el aparato inclinado a la derecha.
