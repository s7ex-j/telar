---
name: modelado-3d
description: This skill should be used when a page needs a 3D model that does not exist yet and it has to be built - product mockups, devices, cameras, appliances, packaging, furniture, mechanical parts - exported as GLB for three.js or as STL, STEP, OBJ or 3MF. Triggers include "modela", "crea el modelo 3D de", "no tengo modelo", "hazme un GLB", "pieza 3D", "para imprimir en 3D", "sculta", "model this object", "make a 3D model". Runs with Node only, without Blender or a GPU.
---

# Modelado 3D

Construir un objeto escribiendo un guion de texto. El motor, [Sculta](motor/ORIGEN.md), va incluido: no hay que instalar nada y no usa Blender ni tarjeta gráfica.

## Cuándo sirve

| El objeto | Camino |
|---|---|
| Mecánico o geométrico: aparato, envase, mueble, pieza, accesorio | Modelarlo aquí |
| Orgánico: comida, personas, animales, plantas, telas | No modelarlo aquí. Buscar un modelo libre (`escena-prerenderizada`) o usar fotos |
| El producto real de la persona, con su marca y sus texturas | Pedir su modelo, fotos o un video. Uno aproximado no lo reemplaza |

La vista previa del motor es para revisar la forma, no para publicarla como imagen final.

## Trabajar

```bash
M="${CLAUDE_PLUGIN_ROOT}/skills/modelado-3d/scripts/modelar.mjs"
node "$M" --guia              # el lenguaje completo; leerlo antes de escribir
node "$M" --guia patterns     # objetos de varias piezas
node "$M" pieza.sculta --salida modelo --formatos glb
```

`scripts/modelar.mjs` escribe el modelo y una vista `pieza.png` con cuatro ángulos, y lista lo que el motor encuentra raro. `references/ejemplo-camara.sculta` es una cámara completa para ver cómo se arma un objeto.

1. Dividir el objeto en piezas reales con nombre: cuerpo, tapa, lente, botón. Medidas verdaderas, con `units("cm")` o `units("mm")`.
2. Escribir primero la silueta: perfiles con `fillet2d` y `extrude2d`, o `revolve` para lo redondo.
3. Dar un material a cada pieza con `mat(...)`. Acabados distintos es lo que la hace creíble.
4. Ejecutar, **mirar el PNG** y corregir solo las líneas que fallan. Dos o tres vueltas.
5. Añadir lo pequeño: biseles, tornillos con `inst`, moleteados con `radial`, ranuras con `cut`.

Que el guion corra sin errores no significa que el objeto se vea bien. Los avisos `PART_INTERSECTION` y `FLOATING_SHELL` son normales cuando una pieza encaja en otra a propósito; revisar los demás.

## Reglas del lenguaje

- El eje Z es el de arriba. Las formas nacen centradas en el origen salvo `at=` o `z0=`.
- `#` comenta. `//` es división entera.
- Nombres que empiezan con `_` son auxiliares. Quitar lo que no deba exportarse con `del("nombre")`.
- Los cortes necesitan una pieza que atraviese de sobra.
- Aplicar `bevel` antes de `shell`.
- Este comando no carga archivos externos (`load`, `include`): el guion se escribe entero.

## Llevarlo a la página

El GLB sale en metros, con un nodo por pieza y su nombre, así que three.js puede mover cada una:

```js
const { scene } = await new GLTFLoader().loadAsync('modelo/pieza.glb');
scene.getObjectByName('dial_vel').rotation.y += 0.2; // Z del guion es Y en three.js
```

- Si una pieza va a girar sobre sí misma, escribir `pivot("center")` en el guion. Si no, gira alrededor del origen.
- Con entorno (`RoomEnvironment`) los metales se ven; sin él salen negros.
- `transmission` es cara en el teléfono: dejarla en una pieza como mucho.
- Mantener el GLB bajo 1 MB en modo ligero. Bajar `segs` es lo que más reduce.

Para la escena, seguir con `escena-3d`. Para una película con scroll, el mismo GLB entra en `escena-prerenderizada` si el equipo ya tiene Blender; si no, no instalarlo por esto y quedarse en three.js.

Para imprimir o mandar a un taller: `--formatos stl`, `3mf` o `step`, y revisar que no avise de piezas abiertas.
