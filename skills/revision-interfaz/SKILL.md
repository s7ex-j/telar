---
name: revision-interfaz
description: This skill should be used to review, audit or polish an existing web interface, and as the last step after building one - "revisa mi página", "qué le falta", "audita la accesibilidad", "púlelo", "critica este diseño", "está lista para publicar", "review my UI", "polish this", "accessibility check". Runs a code checker and a browser inspection, then judges screenshots.
---

# Revisión de interfaz

Encontrar lo que falla, ordenarlo por daño y corregirlo.

## 1. Revisor automático

```bash
node "${CLAUDE_PLUGIN_ROOT}/skills/revision-interfaz/scripts/revisar.mjs" <archivo o carpeta>
```

Si la variable no existe, usar la ruta de `scripts/revisar.mjs` junto a este archivo. Requiere Node 18 o superior y nada más. Opciones: `--json`, `--solo-errores`, `--todo`. Muestra tres lugares por regla y omite archivos compilados: apuntarlo al código fuente, no a la carpeta publicada.

- **Error:** alguien no podrá usar la página. Corregir siempre.
- **Aviso:** rinde mal o se siente mal. Corregir salvo razón concreta.
- **Consejo:** se ve genérico. Es una pregunta, no una orden: conservarlo si la dirección lo pide.

Silenciar un caso justificado con un comentario `telar-ignora <regla>: motivo` en la línea anterior.

El revisor lee código, no ve la página. Mide contraste solo cuando texto y fondo están en el mismo bloque, y no juzga variables que cambian con el tema. Cero hallazgos no significa que esté bien.

## 2. Mirar la página

```bash
node "${CLAUDE_PLUGIN_ROOT}/skills/revision-interfaz/scripts/mirar.mjs" <archivo.html o http://localhost:3000>
```

`scripts/mirar.mjs` captura celular, tableta, ventana intermedia, escritorio y movimiento reducido, y mide desbordes, datos pendientes a la vista, contraste real, nombres accesibles, áreas de toque, títulos, imágenes rotas y errores de JavaScript. No opina del contraste sobre imágenes o lienzos: mirarlo en la captura. Necesita Playwright para Node (`npm i -D playwright`); usa el Chromium o Chrome que encuentre. Sin internet las fuentes de Google no cargan y el texto ocupa otro ancho.

Después, abrir las capturas y mirarlas una por una, buscando lo que ninguna medida detecta:

- Cosas encimadas: un botón sobre un dibujo, un letrero que tapa otro, etiquetas que chocan en 390 px.
- Figuras cortadas o piezas sueltas a mitad de una animación.
- Titulares que chocan con la imagen entre 1000 y 1200 px.

Si hay formulario o demostración, usarlos de verdad: llenar mal, corregir, enviar.

Un navegador de pruebas no suele tener GPU: en páginas 3D mostrará la imagen fija. Revisar la escena viva en un navegador normal o decir que falta.

Si no se puede instalar, usar el navegador disponible y cubrir a mano:

- 360 × 740, 768 × 1024, 1100 × 760, 1366 × 680 y 1440 × 900.
- Con todos los desplegables abiertos y cada selector en su opción más larga o más grande.
- Arriba, a media página y al final. En scroll 3D, también en pleno viaje.
- Con movimiento reducido activado.
- Con el texto real más largo y al 200 % de zoom.
- Si hay WebGL, una vez sin él: debe quedar algo útil.

Sin navegador disponible, decirlo en la entrega y no afirmar que se comprobó.

## 3. Juzgar en este orden

1. **Se entiende.** En cinco segundos: qué es, para quién y qué hacer.
2. **Se usa.** Teclado completo, foco visible, etiquetas, errores claros, áreas de toque.
3. **Se lee.** Nada tapado, cortado ni encima de una imagen movida. Titulares sin palabras sueltas.
4. **Se siente firme.** Alineaciones, espacios parejos, sin saltos al cargar.
5. **Tiene carácter.** Hay una idea propia del tema. Tapando el logo, se sabría de quién es.
6. **Se mueve con motivo.** Cada animación explica algo y se puede interrumpir.

## 4. Informar

Para una crítica pedida por el usuario, entregar de tres a siete hallazgos, del más grave al menor:

> **El precio desaparece en móvil.** A 390 px la tarjeta lo corta en "S/ 1". Quien compara no puede decidir. Pasar la tarjeta a dos filas bajo 480 px.

Lugar, consecuencia y arreglo. Decir también qué funciona y conviene conservar. No rellenar con gustos.

## 5. Pulir

Cambiar lo necesario sin rediseñar lo que no se pidió. Repetir los pasos 1 y 2 tras corregir. Terminar cuando no queden errores reales y las capturas nuevas confirmen el arreglo. Si un hallazgo es falso, decir por qué y seguir.
