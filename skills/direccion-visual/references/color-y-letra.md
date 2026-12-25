# Color y letra: recetas

## Escala desde un color base

OKLCH mantiene la luminosidad percibida al cambiar de tono.

```css
:root {
  --h: 18; --c: .17;
  --base-1: oklch(97% calc(var(--c) * .08) var(--h));  /* fondo claro */
  --base-2: oklch(90% calc(var(--c) * .25) var(--h));  /* superficies y bordes */
  --base-3: oklch(62% var(--c) var(--h));              /* detalle */
  --base-4: oklch(45% var(--c) var(--h));              /* acción con texto claro */
  --base-5: oklch(22% calc(var(--c) * .4) var(--h));   /* texto */
}
```

Bajar el croma en los extremos. Los amarillos se ensucian al oscurecer: mover el tono hacia el naranja. Los azules viran a morado al aclarar: moverlos hacia el cian.

## Cómo combinar tonos

- **Un tono y un contrario pequeño:** claro y seguro; depende de la proporción.
- **Vecinos cálidos más un frío oscuro para texto:** comida, oficio, eventos.
- **Dos saturados del mismo brillo:** vibran al tocarse. Separarlos con claro u oscuro.
- **Colores por sección:** cada sección cambia de dominante y el texto y la acción se mantienen.

## Escala de letra

Elegir la razón según la distancia de lectura:

| Uso | Razón | Tamaños aproximados |
|---|---|---|
| Panel o app | 1.2 | 13, 16, 19, 23 |
| Artículo | 1.333 | 17, 23, 30, 40 |
| Portada | 1.5 a 2 | 18, 32, 64, 110 |

`clamp(mín, base + vw, máx)` en titulares. Mantener una parte en `rem` para que el zoom funcione.

## Buscar tipografías con intención

Describir la voz con palabras del tema ("letrero pintado a mano", "manual técnico de los setenta") y buscar por construcción: ancho, remate, contraste, apertura. Descartar la primera opción si es la que se usaría en cualquier proyecto.

Ejes útiles en fuentes variables: `wdth` para titulares que llenan la línea, `opsz` para que el detalle fino aparezca solo en grande, `wght` intermedios para texto claro sobre fondo oscuro.

## Cargar sin saltos

- Solo los pesos usados, en `woff2`, con `font-display: swap`.
- Precargar como máximo la fuente del titular visible.
- Ajustar la de reserva con `size-adjust` y `ascent-override` si el salto se nota.
