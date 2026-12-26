# Modo estudio

Para cuando la calidad de imagen es el producto. Se activa solo a pedido del usuario.

## Acordar antes de empezar

- Quién lo verá y con qué equipo. Si la mayoría llega desde el celular, recomendar ligero y explicar por qué.
- Qué parte merece el detalle. Un objeto excelente vale más que una escena entera regular.
- Que haya con qué: modelos con buena topología, texturas y licencia clara.

## Qué se agrega, en orden de efecto

1. **Luz.** HDR de estudio propio o con licencia, luz principal con sombra de 2048 y contraluz.
2. **Material.** `MeshPhysicalMaterial`: `clearcoat` en esmaltes, `sheen` en telas, `anisotropy` en metal cepillado, `transmission` en vidrio. Mapas de rugosidad con variación: los defectos dan realismo.
3. **Luz horneada.** Rebotes calculados en Blender y guardados en una imagen. Es lo que más acerca a un render y casi no cuesta al dibujar. Ver abajo.
4. **Acabado.** `assets/acabado.js`: enfoque, resplandor, viñeta y grano. Ver abajo.
5. **Densidad.** Más puntos, más segmentos, texturas de 2048 en el protagonista, comprimidas en KTX2.

## Hornear la luz

Sirve para lo que no se mueve. `scripts/hornear.py` recibe la escena en GLB con sus luces y devuelve la geometría con un segundo juego de UV y una imagen con la luz indirecta.

1. Dar nombre a cada malla y exportar mallas y luces con `GLTFExporter`. Los focos deben apuntar hacia su -Z.
2. Hornear. Con `pip install bpy` no hace falta instalar Blender:

```bash
python3 "${CLAUDE_PLUGIN_ROOT}/skills/escena-3d/scripts/hornear.py" escena.glb salida/ --tam 1024 --muestras 256
```

3. Convertir `luz.png` a WebP y cargar las dos cosas:

```js
luz.flipY = false; luz.channel = 1; luz.colorSpace = THREE.SRGBColorSpace;
malla.geometry = horneada.geometry;
malla.material.lightMap = luz; malla.material.lightMapIntensity = 0.55; // el valor que imprime el script
```

4. Quitar o bajar casi a cero la luz de relleno: la imitaba y ahora se sumaría. Las luces directas se quedan, porque dan brillo y sombra en vivo.

`../scroll-3d/assets/recorrido-salas.html` lo usa en su función `hornear()`.

## Acabado de cine

```js
const cine = estudio ? crearAcabado(THREE, { apertura: .01, margen: .9, resplandor: .07, umbral: 1.6 }) : null;
crearEscenario({ dibujar: cine && ((x) => cine.dibujar(x)), aligerar: cine?.aligerar, /* … */ });
cine.foco = camara.position.distanceTo(sujeto); // en cada cuadro
```

- Si el lienzo es transparente y la página se ve detrás, agregar `transparente: true`. Así lo usan `anillo-afiches.html`, `tela-viva.html` y `grano-a-taza.html`.
- `margen` debe cubrir el objeto entero. Un producto medio borroso parece un error.
- `umbral` por encima de 1: solo resplandecen luces y brillos. Si brilla una pieza blanca, subirlo.
- El foco viaja con la mirada; no salta.
- Si el equipo no alcanza, el escenario apaga el enfoque, luego el resto, y solo después baja la densidad.

## WebGPU

Usarlo si se necesita cálculo en la GPU o cientos de miles de elementos simulados. `WebGPURenderer` recurre a WebGL 2 cuando no hay soporte, pero sus materiales propios se escriben en TSL, no en GLSL. Consultar la documentación de la versión instalada.

## Niveles

Escribir la escena con niveles desde el principio, no como parche:

| Nivel | Qué cambia |
|---|---|
| Alto | Todo |
| Medio | Sin acabado, sombras de 1024, densidad 1.5 |
| Imagen | Captura de la escena en alta calidad |

`escenario.js` apaga el acabado, baja la densidad y pasa a la imagen, en ese orden. Las sombras del nivel medio se ajustan en cada escena.

## Lo que no cambia

- Texto y botones utilizables antes de que cargue la escena.
- Scroll nativo, teclado y movimiento reducido.
- Imagen fija de reserva.
- Meta de 60 cuadros por segundo en un equipo medio con tarjeta gráfica, medida en uno real.
- Pausa cuando no se ve: una escena así gasta batería y calienta.

## Alternativa que conviene ofrecer

Si nadie va a tocar el objeto, `escena-prerenderizada` da mejor calidad que cualquier escena en vivo y funciona en modo ligero.
