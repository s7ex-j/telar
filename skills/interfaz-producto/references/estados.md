# Estados y sus textos

## Mensajes

| Situación | Evitar | Usar |
|---|---|---|
| Sin datos aún | "No hay datos" | "Aquí verás tus ventas del día. Registra la primera." |
| Búsqueda sin resultado | "0 resultados" | "Nada coincide con «lavnada». Prueba con menos letras o quita el filtro Agotados." |
| Falla de red | "Error 500" | "No pudimos guardar. Tu pedido sigue aquí. Reintentar" |
| Campo inválido | "Campo inválido" | "Faltan 2 dígitos en el teléfono" |
| Sin permiso | "Acceso denegado" | "Solo un administrador cambia precios. Pídeselo a quien abrió la cuenta." |
| Éxito | "¡Operación exitosa!" | "Pedido enviado a cocina" |

## Carga

- 0-200 ms: no mostrar nada.
- 200 ms-1 s: indicador en el mismo lugar de la acción. Una vez visible, sostenerlo unos 300 ms para que no parpadee.
- 1-10 s: esqueleto o avance por partes.
- Más de 10 s: progreso real, permiso para irse y aviso al terminar.

El botón conserva su ancho y su texto mientras carga, con el indicador al lado.

## Actualización optimista

Usarla cuando casi siempre funciona y se puede revertir (marcar, ordenar, favorito). Si falla, volver al estado anterior y decirlo junto al elemento. No usarla en pagos ni envíos.

## Estados de un control

Reposo, encima, presionado, foco, activo, deshabilitado, cargando, error. El foco se distingue del seleccionado. El deshabilitado explica por qué, cerca y en texto.
