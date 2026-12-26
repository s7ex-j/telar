---
name: interfaz-producto
description: This skill should be used when designing or building app screens - dashboards, forms, tables, settings, kanban boards, POS, admin panels. Triggers include "haz un dashboard", "mejora este formulario", "pantalla de la app", "panel de administración", "tabla de datos", "estado vacío", "punto de venta", "app UI", "admin panel", "form design".
---

# Interfaz de producto

Diseñar pantallas que alguien usa muchas veces al día. Se juzgan por rapidez y claridad; la personalidad vive en los detalles.

## Entender la tarea

Anotar quién la usa, cada cuánto, con qué dispositivo y qué la interrumpe. Un cajero en hora punta necesita botones grandes y cero sorpresas. Un analista necesita densidad y teclado.

Definir **la pregunta principal** de la pantalla. Se responde sin scroll ni clics.

## Jerarquía

- Un solo botón principal por vista.
- Las acciones cerca de lo que afectan.
- Lo frecuente visible, lo raro en un menú, lo peligroso separado.
- Densidad pareja: decidir la altura de fila una vez (32, 40 o 48 px) y sostenerla.
- Tarjetas solo para objetos que se mueven, se abren o se comparan. Para lo demás, bastan espacio y líneas.

## Diseñar todos los estados

Construirlos junto con el caso ideal. Detalle en `references/estados.md`.

- **Carga:** nada antes de 200 ms; luego un esqueleto con la forma final.
- **Vacío:** qué irá ahí y el botón para empezar.
- **Poco y demasiado:** un elemento, mil elementos, un nombre de 60 letras.
- **Error:** qué pasó, qué se conservó y qué hacer.
- **Sin conexión o sin permiso:** qué se puede seguir haciendo.

## Formularios

- Etiqueta visible siempre. El ejemplo va como ayuda, no como etiqueta.
- Una columna, en el orden en que la persona tiene los datos.
- `type`, `inputmode` y `autocomplete` correctos. Letra de 16 px o más en móvil.
- Validar al salir del campo y al enviar. No regañar mientras escribe.
- Botón de enviar activo: al fallar, llevar el foco al primer error.
- Aceptar formatos sueltos (espacios, guiones) y limpiarlos por dentro.
- Conservar lo escrito ante cualquier fallo.
- Reservar el alto del mensaje de error. Si aparece al salir del campo y mueve el botón, el clic se pierde.

## Tablas y cifras

- Texto a la izquierda, números a la derecha con cifras tabulares, encabezado alineado con su columna.
- Encabezado fijo. La primera columna también, si hay scroll horizontal.
- Orden, filtros y página en la URL para poder compartirlos.
- Cifra con su comparación y su periodo: "S/ 4 210, 12 % más que el martes pasado".
- En móvil, elegir las dos o tres columnas que importan. No encoger la tabla.

## Acciones

- Responder en menos de 100 ms, aunque el resultado tarde.
- Preferir deshacer a preguntar "¿seguro?". Confirmar solo lo irreversible, con el nombre de lo que se borra.
- Teclado completo: Tab en orden, Escape cierra, Enter confirma, foco de vuelta al origen al cerrar.
- Áreas de toque de 44 px en móvil y 24 px como mínimo en escritorio.
- Usar `<dialog>`, `popover`, `<details>` y `<select>` nativos antes de rehacerlos.

## Movimiento

Dosis 0 o 1. Lo que ocurre cien veces al día no se anima. Ver `movimiento-ui`.
