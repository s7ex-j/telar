# Guía de modelado 3D

Telar puede construir un objeto 3D a partir de texto y dejarlo listo para tu página. Usa el motor [Sculta](https://github.com/wrong-nebula/sculta), que ya viene dentro del plugin.

**Necesitas:** Node 18 o superior. Nada más: ni Blender ni tarjeta gráfica.

## Pedirlo con tus palabras

- "Crea el modelo 3D de una cafetera de goteo, negra con detalles de acero, y ponla en la portada"
- "No tengo modelo de mi producto. Es una caja de 12 × 8 × 4 cm con tapa deslizante"
- "Hazme este soporte para imprimirlo: 80 mm de ancho, dos agujeros de 4 mm"

Cuanto más concreto, mejor: medidas, materiales, colores y, si tienes, una foto de referencia.

## Usarlo a mano

```bash
node skills/modelado-3d/scripts/modelar.mjs mi-pieza.sculta --salida modelo
```

| Opción | Para qué | Por defecto |
|---|---|---|
| `--formatos glb,stl,step,obj,3mf,svg` | Qué archivos escribir | `glb` |
| `--vista quad` (o `iso`, `front`, `top`, `ninguna`) | Vista previa en PNG | `quad` |
| `--tam 900` | Tamaño de la vista | 900 |
| `--suave 35` | Suaviza las aristas por debajo de ese ángulo; 0 las deja planas | 35 |
| `--guia` o `--guia patterns` | Referencia del lenguaje (en inglés) | |

## Un primer modelo

```
units("cm")
cuerpo = cyl(4, 9, segs=64, z0=0) | shell(0.3, open_top=true) | mat("ceramica", color=(0.8,0.35,0.2), roughness=0.6)
asa = arc_tube(center=(3.9,0,4.5), rx=2.4, rz=2.6, start=-90, end=90, r=0.5) | mat("ceramica", color=(0.8,0.35,0.2), roughness=0.6)
```

Guárdalo como `taza.sculta` y ejecútalo. Cada línea con `=` es una pieza con nombre; después de `|` van las operaciones y el material. El eje Z es el de arriba.

Para ver un objeto completo, abre [la cámara de ejemplo](../skills/modelado-3d/references/ejemplo-camara.sculta): 25 líneas, 12 piezas y sus tornillos.

## Ponerlo en una página

El GLB abre directo en three.js, en metros, con sus materiales y una parte por cada pieza. Puedes girarlas o separarlas por su nombre. Si una pieza debe girar sobre sí misma, agrega `pivot("center")` al guion.

## Límites

- **Sirve para objetos de formas claras.** Comida, personas, animales y telas no están probados; para eso conviene un modelo libre o una foto.
- **La vista previa no es un render final.** El acabado se ve en la página, con las luces de la escena.
- **No pinta texturas como cuero o rayones** con este comando. Los materiales son color, metal, rugosidad y transparencia.
- **No carga otros archivos** (`load`, `include`).
- Sculta es un proyecto joven. Telar incluye una versión fija (0.6.0), así que sus cambios no te afectan hasta que se actualice aquí.

## Licencia

Sculta es MIT, de wrong-nebula y sus colaboradores. La copia, su licencia y su procedencia están en [`skills/modelado-3d/motor`](../skills/modelado-3d/motor/ORIGEN.md).
