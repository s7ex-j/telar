---
name: escena-prerenderizada
description: This skill should be used when a page needs film-quality 3D that plays with scroll without demanding a GPU - image sequences rendered in Blender, a camera that moves around a product as you scroll, macro shots, cinematic product intros. Triggers include "que se vea como una película", "secuencia de imágenes con el scroll", "render de Blender", "como las páginas de Apple", "calidad de cine sin GPU", "producto que gira al bajar", "tengo un video de mi producto", "producto que se desarma", "de dónde saco modelos gratis", "image sequence", "scroll video", "exploded view", "prerendered scroll", "free 3D assets".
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

Costo: entre 1 y 4 MB de imágenes por formato. Cualquier cambio de luz o encuadre obliga a renderizar de nuevo. Decirlo al usuario antes de empezar.

## Elegir de dónde sale la imagen

| Hay | Camino |
|---|---|
| El producto real y un celular | **Video.** El más rápido y el más creíble: `scripts/desde-video.py` |
| Un modelo libre parecido | **Render** con `scripts/rodar.py` |
| Un objeto mecánico o geométrico | **Render** con piezas construidas en código, como `scripts/teclado-piezas.py` |

### Con un video

Pedir al usuario: diez segundos en apaisado, luz de ventana, fondo liso, sin HDR. Mover la cámara muy lento alrededor del producto quieto, o girarlo sobre una base. Un solo movimiento, sin cortes ni zoom.

```bash
pip install pillow numpy imageio-ffmpeg
python3 "${CLAUDE_PLUGIN_ROOT}/skills/escena-prerenderizada/scripts/desde-video.py" giro.mp4 pagina/pelicula --cuadros 90 --desde 1 --hasta 9
```

Elige el cuadro más nítido de cada tramo, recorta las dos versiones y deja `prueba.html` para verla. Con `--foco x,y` y `--foco-vertical x,y` se corrige el recorte. Seguir en el paso 5.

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
- Dejar en cada toma una zona tranquila para el texto. En la portada, medirla antes de mover la cámara: con un titular grande, el objeto empieza pasado el 40 % del ancho en horizontal, y deja libre el 40 % de abajo en vertical. Si no cabe, quitar partes de la escena antes que achicar el protagonista.

## 3. Rodar

`scripts/rodar.py` trae luces, cámara con recorrido suave, materiales y el render por cuadros. Hay tres películas completas para copiar y cambiar:

| Script | Enseña |
|---|---|
| `scripts/taller-camaras.py` | Recorrer un modelo, cambiar la luz, abrir una pieza |
| `scripts/pescado-sal.py` | Miles de granos que caen, sin simulación |
| `scripts/teclado-piezas.py` | Construir piezas en código, separarlas y volver a armarlas |

Un lugar o un servicio (mercado, taller, ruta de reparto) también se puede rodar como **maqueta**: módulos simples repetidos con variaciones de tamaño y color, un objeto protagonista que la recorre y letreros con texto real en 3D. No pide modelos ajenos, rinde rápido porque casi no hay reflejos, y muestra algo que una pantalla de la app no puede. Usar el color `Standard` en vez de AgX si los colores deben coincidir con los de la marca.

```bash
pip install bpy pillow
python3 mi-pelicula.py modelo.glb salida/ --prueba   # ocho momentos en chico
python3 mi-pelicula.py modelo.glb salida/            # todos los cuadros
```

1. Rodar siempre primero la prueba, mirarla y corregir. **Montar esos cuadros en la página con el texto real encima** antes de lanzar el render completo: un titular que tapa el objeto se descubre ahí gratis y después cuesta una hora. Medir ahí cuánto tarda un cuadro y avisar el total. Con una tarjeta compatible (NVIDIA, AMD, Apple, Intel Arc) el script la usa solo. Sin ella, un cuadro de 1600 × 900 toma cerca de 40 segundos en dos núcleos.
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

Meta: 45 KB por cuadro en horizontal (1600 × 900) y 30 en vertical (630 × 1120). Si se pasa, bajar la calidad antes que la cantidad. No agregar grano en el render, porque multiplica el peso: va en CSS, y además disimula las franjas de los degradados oscuros.

**Grabado de un solo color:** `scripts/grabar.py` convierte un render o una foto propia en líneas blancas transparentes; el color lo pone el CSS. Sirve para fondos de pantalla y tarjetas de una página sobria. Rodar con luz lateral y fondo negro.

## 5. Montar la página

Copiar la plantilla más cercana (`assets/taller-camaras.html`, `assets/pescado-sal.html` o `assets/teclado-piezas.html`; sus cuadros están en `assets/taller-camaras/`, `assets/pescado-sal/` y `assets/teclado-piezas/`) y cambiar negocio, textos, paleta y letra. En React o Next.js, copiar `assets/react/` y usar `<Pelicula>`. Todas usan `assets/pelicula.js`:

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
- Los últimos cuadros se funden con el color de la página mediante una capa CSS (`#fin` en las plantillas).
- Si la escena tiene un fondo liso que sigue en la página, medir su color en un cuadro ya renderizado y usar ese valor en el CSS: el que se escribió en el material no sale igual.
- El primer cuadro va también como fondo CSS y con `preload`: se ve al instante y queda si algo falla.
- El módulo baja de lo grueso a lo fino, mantiene descomprimidos solo los cuadros cercanos y se detiene al llegar.
- Con movimiento reducido o ahorro de datos muestra un cuadro por sección.

## Revisar

- Texto legible sobre todos los cuadros que pasan detrás, no solo el primero.
- Bajar rápido, subir y recargar a media página: el cuadro corresponde al texto.
- Celular en vertical y apaisado, y una ventana casi cuadrada (1040 × 990), que es donde el recorte acerca el objeto al título. Se corrige con `foco`.
- Logos y marcas dentro del modelo fuera de cuadro.
- Cerrar con `revision-interfaz`.
