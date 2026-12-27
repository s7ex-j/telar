---
name: direccion-visual
description: This skill should be used when choosing or fixing the look of a web interface - color palette, typography, grid, spacing, tone. Triggers include "elige una paleta", "qué tipografía uso", "se ve genérico", "se ve plano", "dale personalidad", "define el estilo", "sistema de diseño", "tokens", "algo como esta página", "estilo Apple", "estilo macOS", "más sobrio", "minimalista", "make it look distinctive", "pick fonts", "color palette".
---

# Dirección visual

Convertir un tema en decisiones de color, letra y composición que no servirían para otro proyecto.

## Partir del mundo, no de un estilo

Listar de seis a diez cosas físicas del tema: materiales, herramientas, envases, letreros, papeles, luz del lugar. De ahí salen las decisiones. Una ferretería tiene etiquetas de precio, cajones numerados y acero; no "azul confianza".

Elegir **una** para que sea el gesto principal. Llevarlo a una escala que sorprenda. El resto de la página se mantiene callado para que se note; callado no significa bandas de color con título y lista una tras otra.

## Elegir la familia de estilo

El mundo dice qué se muestra; la familia, con qué tono: sistema, cartel vivo, cine, editorial, técnico, artesano, lujo callado, crudo o institucional claro. Leer `references/estilos.md` antes de fijar paleta y letra. Una referencia del usuario manda sobre cualquier preferencia de esta guía.

## Color

- Empezar por la proporción: un color que domina (60-90 %), uno que apoya, uno que señala acciones. Decidir después los tonos.
- Permitir que el dominante sea un color de verdad. El blanco o el casi negro son opciones, no el punto de partida.
- Tomar los tonos del mundo del tema y verificar contraste: 4.5:1 en texto, 3:1 en texto grande, bordes de controles e iconos.
- Teñir los grises hacia el color dominante.
- Dar al color de acción un solo significado. Si también decora, deja de señalar. En una sección pintada de ese mismo color, el botón se invierte (fondo del color del texto) y conserva forma y tamaño.
- En modo oscuro, rehacer la paleta: bajar la saturación de fondos y subir la luminosidad de acentos. No invertir.

Para construir escalas, leer `references/color-y-letra.md`.

Sin fotos ni ilustraciones, leer `references/sin-fotos.md` antes de elegir la composición.

## Letra

- Una familia con rango (ancho, peso, óptica) o dos claramente distintas. Nunca dos parecidas.
- Elegir por el tema y por los caracteres que se usarán: tildes, eñes, cifras, moneda.
- Pocos tamaños y muy separados. Si dos niveles se confunden, eliminar uno.
- Titulares: interlineado 0.9-1.1, tracking entre 0 y -0.03em según la fuente (las condensadas aguantan menos), `text-wrap: balance`. Revisar que las tildes de mayúsculas no choquen con la línea de arriba.
- Cuerpo: 16-20 px, 45-75 caracteres por línea, interlineado 1.45-1.65.
- `font-variant-numeric: tabular-nums` en precios, tablas y contadores.

## Composición

- Alinear a pocos ejes y respetarlos. Una ruptura intencional se nota solo si lo demás está en orden.
- Agrupar con espacio antes que con cajas. El espacio dentro de un grupo es menor que el que lo separa del siguiente.
- Variar el ritmo: una sección densa necesita una con aire al lado.
- Radios anidados: el interior mide el exterior menos el relleno.
- Sombras con una sola fuente de luz. Más altura, más desenfoque y menos opacidad.

## Señales de plantilla

Ninguna está prohibida; cada una exige una razón propia del encargo:

- Degradado morado a azul, manchas borrosas de fondo, vidrio esmerilado en todo.
- Fondo crema con serif de alto contraste y acento terracota; fondo casi negro con un solo acento neón.
- Rótulo pequeño en mayúsculas sobre cada título.
- Tres tarjetas iguales con icono, título y dos líneas.
- Una palabra del titular en cursiva o en otro color.
- Numeración 01, 02, 03 donde no hay secuencia.
- Todo entra subiendo y apareciendo.

Al quitar una, no pasar a la siguiente más común. Volver a la lista del mundo.

## Salida

Entregar tokens en CSS y una frase de uso por token:

```css
:root {
  --grana: #a8123f;  /* dominante: fondos de sección */
  --lana:  #ece6dc;  /* texto sobre grana */
  --qolle: #f0ae1c;  /* solo acciones */
  --paso-0: 1.0625rem; --paso-1: 1.5rem; --paso-2: 3rem; --paso-3: clamp(3rem, 7vw, 6rem);
  --aire-1: .5rem; --aire-2: 1rem; --aire-3: 2rem; --aire-4: 5rem;
}
```
