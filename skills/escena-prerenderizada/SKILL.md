---
name: escena-prerenderizada
description: This skill should be used when a page needs film-quality 3D that plays with scroll without demanding a GPU - image sequences rendered in Blender, a camera that moves around a product as you scroll, macro shots, cinematic product intros. Triggers include "que se vea como una película", "secuencia de imágenes con el scroll", "render de Blender", "como las páginas de Apple", "calidad de cine sin GPU", "producto que gira al bajar", "de dónde saco modelos gratis", "image sequence", "prerendered scroll", "free 3D assets".
---

# Escena prerenderizada

La imagen se calcula una vez, con tiempo, y el visitante solo ve fotos que cambian con el scroll. Da luz, vidrio y desenfoque de cine en cualquier equipo, dentro del modo ligero.

## Cuándo conviene

| Situación | Usar |
|---|---|
| El recorrido es siempre el mismo y la calidad manda | Esta skill |
| El visitante gira, elige colores o arrastra | `escena-3d` |
| Espacio simple que se recorre, y descarga mínima | `scroll-3d` |
| Movimiento que corre solo, sin scroll | Un video corto |

Costo: entre 2 y 4 MB de imágenes por formato. Cualquier cambio de luz o encuadre obliga a renderizar de nuevo. Decirlo al usuario antes de empezar.

## 1. Conseguir el modelo

Es lo que más pesa en el resultado: un objeto escaneado o modelado al detalle ya trae los defectos que lo hacen creíble. Leer `references/recursos-libres.md` para fuentes y licencias. Anotar autor, enlace y licencia al descargar, no al publicar. Si las herramientas de generación conectadas gastan créditos del usuario, pedir permiso y decir el costo antes.

## 2. Escribir el guion

Tres o cuatro tomas; cada una enseña algo que la anterior no mostraba.

| Momento | Toma | Luz | Texto |
|---|---|---|---|
| 0 – .1 | Objeto entero, a un lado | Una sola, de color | Título |
| .4 – .5 | Detalle de cerca | Se enciende el resto | Primera razón |
| .7 – .75 | De frente al protagonista | Reflejos dibujados | Segunda razón |
| .8 – 1 | La cámara entra en él | Queda el color de la página | Nada |

- Que algo cambie además de la cámara: una luz que se enciende, una pieza que se abre.
- Que el último cuadro sea del color de fondo de la sección siguiente: la película desemboca en la página sin corte.
- Dejar en cada toma una zona tranquila para el texto.

## 3. Rodar

`scripts/rodar.py` trae luces, cámara con recorrido suave, materiales y el render por cuadros. `scripts/taller-camaras.py` es la película completa de la plantilla: copiarla y cambiar modelo, luces y puntos de cámara.

```bash
pip install bpy pillow
python3 mi-pelicula.py modelo.glb salida/ --prueba   # ocho momentos en chico
python3 mi-pelicula.py modelo.glb salida/            # todos los cuadros
```

1. Rodar siempre primero la prueba, mirarla y corregir. Medir ahí cuánto tarda un cuadro y avisar el total. Sin tarjeta gráfica, uno de 1280 × 720 toma unos 40 segundos.
2. Fondo casi negro y pocas luces: una principal, un contraluz frío y una en la pared para separar el objeto.
3. En metal y vidrio lo que se ve es el reflejo de la luz. Usar paneles rectangulares y moverlos hasta que dibujen la forma.
4. Desenfoque visible pero con el sujeto entero nítido. El foco también viaja entre tomas.
5. Rodar aparte la versión vertical, con la cámara más lejos y el objeto arriba. Recortar la horizontal deja fuera lo importante.
6. El render se puede cortar: al relanzarlo sigue donde quedó.

Cantidad: 90-100 cuadros en horizontal y 60-70 en vertical para una película de cuatro tomas.

## 4. Empacar

`scripts/empacar.py` convierte a WebP y muestra el peso:

```bash
python3 "${CLAUDE_PLUGIN_ROOT}/skills/escena-prerenderizada/scripts/empacar.py" salida/h pagina/pelicula/h --calidad 62
```

Meta: 40 KB por cuadro en horizontal y 25 en vertical. Si se pasa, bajar la calidad antes que la cantidad. No agregar grano en el render, porque multiplica el peso: va en CSS, y además disimula las franjas de los degradados oscuros.

## 5. Montar la página

Copiar `assets/taller-camaras.html` y cambiar negocio, textos, paleta y letra. Usa `assets/pelicula.js`:

```js
crearPelicula({
  lienzo, secciones, // cada sección: data-de y data-a, el tramo de película que pasa mientras se lee
  tomas: [
    { carpeta: 'pelicula/v', total: 64, foco: [.5, .3], si: '(max-aspect-ratio: 1/1)' },
    { carpeta: 'pelicula/h', total: 96, foco: [.75, .5] },
  ],
});
```

- Entre el `data-a` de una sección y el `data-de` de la siguiente la película viaja sola.
- `foco` dice qué parte se conserva si la pantalla recorta la imagen.
- El primer cuadro va también como fondo CSS y con `preload`: se ve al instante y queda si algo falla.
- El módulo baja de lo grueso a lo fino, mantiene descomprimidos solo los cuadros cercanos y se detiene al llegar.
- Con movimiento reducido o ahorro de datos muestra un cuadro por sección.

## Revisar

- Texto legible sobre todos los cuadros que pasan detrás, no solo el primero.
- Bajar rápido, subir y recargar a media página: el cuadro corresponde al texto.
- Celular en vertical y apaisado.
- Logos y marcas dentro del modelo fuera de cuadro.
- Cerrar con `revision-interfaz`.
