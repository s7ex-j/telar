---
name: escena-3d
description: This skill should be used when a web page needs a three.js / WebGL scene - 3D objects, product viewers, draggable galleries, rings of works, GLB models, lighting and materials. Triggers include "ponle 3D", "un modelo 3D", "three.js", "galería 3D", "carrusel 3D", "visor de producto", "React Three Fiber", "WebGL", "3D hero", "3D gallery".
---

# Escena 3D

Construir escenas que se ven bien, responden a la mano y no castigan al teléfono.

## Antes de abrir three.js

- Confirmar que el 3D muestra algo que una foto no puede: el otro lado, el espacio, el material al moverse. Si no, usar foto o CSS (`movimiento-ui`). Si nadie va a tocar el objeto, `escena-prerenderizada` se ve mejor y exige menos.
- Definir la acción: mirar, girar, recorrer o elegir. Una por escena.
- Decidir la versión sin 3D: imagen, lista o color de fondo.
- Si no hay modelo del objeto y es mecánico o geométrico, construirlo con `modelado-3d`.

## Modo

**Ligero** por defecto; **estudio** solo si se pidió. Las plantillas traen los dos: `<html data-modo="estudio">` lo activa y `?modo=estudio` en la dirección permite comparar. Leer el modo con `modoEscenario()` para decidir detalle, luces y materiales.

En ligero: material estándar o básico, una o dos luces, sombra solo si apoya el objeto, sin posproceso, sin motor de física, sin `transmission`. Para estudio, leer `references/modo-estudio.md`: explica `assets/acabado.js` (enfoque, resplandor, viñeta y grano) y `scripts/hornear.py` (luz calculada en Blender).

## Punto de partida

Dos piezas, ya incluidas en cada plantilla:

- `assets/arranque.js` decide si se descarga three.js. Sin GPU o con ahorro de datos no baja nada; si no, espera al evento `load`.
- `assets/escenario.js` crea la escena. Resuelve tamaño, densidad adaptable, pausa fuera de pantalla, movimiento reducido, pérdida de contexto y limpieza. También decide cuándo no usar 3D: si el equipo no tiene aceleración gráfica o no llega a 25 cuadros por segundo, deja la imagen fija.

```js
arrancar(montar);
async function montar() {
const THREE = await import('three');
const e = crearEscenario({
  lienzo, fov: 35, sombras: false, transparente: true,
  alMedir({ ancho, alto, camara }) { /* encuadre según proporción */ },
  pintar({ t, dt, reducido }) { /* mover cosas */ },
});
if (e) { e.escena.add(objeto); e.iniciar(); } // null si no hay WebGL
}
```

- `t` se detiene tras unos segundos sin actividad (`reposo: 6`) y el dibujo se apaga. Usar `t` para el movimiento propio y `dt` para lo que responde a la persona.
- `e.pedir()` tras cada interacción: despierta la escena o, con movimiento reducido, dibuja un cuadro.
- La imagen fija va como fondo CSS del lienzo y se quita con `.con-3d canvas { background: none }`. Es una captura de la propia escena, en WebP y de menos de 120 KB. Regenerarla al cambiar la escena.
- `e.destruir()` al desmontar.
- El archivo espera `THREE` en su ámbito. En un proyecto con empaquetador, agregar `import * as THREE from 'three'` arriba y `export` a la función. Para React, leer `references/react.md`.
- Fijar la versión de three.js. Las plantillas usan 0.188.0.

`assets/anillo-afiches.html` es una galería en anillo con arrastre, inercia, flechas, botones y lista alterna. Copiarla, cambiar obras, paleta, radio y tipografía. No entregarla con el contenido de muestra.

## Publicar

Las plantillas cargan three.js completo desde un CDN (unos 430 KB comprimidos): cómodo para probar, caro para visitantes. Antes de publicar un HTML suelto:

```bash
npm i -D esbuild three@0.188.0
node "${CLAUDE_PLUGIN_ROOT}/skills/escena-3d/scripts/empaquetar.mjs" pagina.html publicar
```

`scripts/empaquetar.mjs` deja solo lo que la escena usa, entre 135 y 150 KB, y copia las imágenes. En proyectos con Vite, Next o Astro, el propio empaquetador lo hace si la escena se importa con `import()` y dentro se usan importaciones con nombre.

## Composición

- Pensar como fotógrafo: sujeto, fondo, luz. Luego interacción.
- `fov` 25-40 para objetos, 45-65 para espacios. Un `fov` alto deforma los productos.
- Encuadrar distinto en vertical: alejar la cámara, subir el objeto, dejar abajo el texto.
- El texto va en HTML, sobre fondo tranquilo u opaco.

## Luz y material

1. Entorno para reflejos: HDR pequeño o `RoomEnvironment`, con intensidad baja (0.2-0.5).
2. Una luz principal con dirección clara, y sombra si el objeto se apoya en algo.
3. Contraluz o relleno solo si la silueta se pierde.

- Rugosidad distinta por material; casi nada real vale 0 o 1.
- `MeshPhysicalMaterial` con `clearcoat` para esmalte, barniz y plástico. `transmission` es cara: un objeto a lo sumo.
- Bordes con un bisel pequeño: atrapan luz.
- Texturas de color con `colorSpace = SRGBColorSpace`. Datos (normales, rugosidad) sin él.
- Si los colores deben ser exactos (afiches, logos), `MeshBasicMaterial` y `NoToneMapping`.

## Interacción

- Arrastrar: seguir el dedo 1:1, soltar con inercia, asentarse en una posición útil.
- Suavizar con `1 - Math.exp(-dt * k)`: se siente igual a 60 y a 120 Hz.
- `touch-action: pan-y` para no bloquear el scroll. No capturar la rueda.
- Todo lo que se hace con el mouse se hace con botones y teclado. Anunciar la selección con `aria-live`.

## Presupuesto

| | Ligero | Estudio |
|---|---|---|
| Llamadas de dibujo | 50 | 300 |
| Triángulos | 100 000 | 1 000 000 |
| Luces con sombra | 2 | 5 |
| Texturas en memoria | 40 MB | 250 MB |
| Modelos y texturas a descargar | 1 MB | 8 MB |
| Densidad de píxeles | 1.5 | 2 |

Son topes de trabajo, no metas. Verificarlos con `renderer.info`. Para reducir modelos y corregir fallas, leer `references/rendimiento.md`.
