---
name: revision-interfaz
description: This skill should be used to review, audit or polish an existing web interface, or as the last step after building one - "revisa mi página", "qué le falta", "audita la accesibilidad", "púlelo", "critica este diseño", "está lista para publicar", "review my UI", "polish this", "accessibility check". Runs an automatic checker, then inspects screenshots.
---

# Revisión de interfaz

Encontrar lo que falla, ordenarlo por daño y corregirlo.

## 1. Revisor automático

```bash
node "${CLAUDE_PLUGIN_ROOT}/skills/revision-interfaz/scripts/revisar.mjs" <archivo o carpeta>
```

Si la variable no existe, usar la ruta de `scripts/revisar.mjs` junto a este archivo. Requiere Node 18 o superior y nada más. Opciones: `--json`, `--solo-errores`.

- **Error:** alguien no podrá usar la página. Corregir siempre.
- **Aviso:** rinde mal o se siente mal. Corregir salvo razón concreta.
- **Consejo:** se ve genérico. Es una pregunta, no una orden: conservarlo si la dirección lo pide.

Silenciar un caso justificado con un comentario `telar-ignora <regla>: motivo` en la línea anterior.

El revisor lee código, no ve la página. Solo mide contraste cuando texto y fondo están en el mismo bloque y en hexadecimal. Cero hallazgos no significa que esté bien.

## 2. Mirar la página

Abrirla en el navegador disponible y capturar:

- 390 × 780, 768 × 1024 y 1440 × 900.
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

Cambiar lo necesario sin rediseñar lo que no se pidió. Repetir los pasos 1 y 2 tras corregir. Terminar cuando no haya errores y las capturas nuevas confirmen el arreglo.
