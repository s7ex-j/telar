# Guía de uso

## Cómo funciona

Una **skill** es una carpeta con instrucciones que Claude abre cuando el pedido coincide con su descripción. Un **plugin** es un paquete de skills que se instala de una vez. Telar es un plugin.

No hace falta memorizar comandos. Si Claude no usa la skill que esperabas, nómbrala: "usa scroll-3d para esto".

## Pedir bien

Tres datos cambian mucho el resultado:

1. **Qué es y para quién:** "taller de cerámica, para gente que nunca ha usado un torno".
2. **Qué debe hacer el visitante:** "reservar una clase de prueba".
3. **Qué material real hay:** textos, fotos, precios, colores.

También puedes fijar la dosis de movimiento y de 3D, de 0 a 3: "movimiento 1, profundidad 0".

## Elegir el modo de 3D

- **Ligero:** es el normal. Claude lo usa si no dices nada.
- **Estudio:** pídelo por su nombre: "hazlo en modo estudio". Conviene cuando el 3D es el producto y no un apoyo, y el público tiene buenos equipos.

Si lo que buscas es imagen de cine para todo público, no hace falta estudio: pide una **escena prerenderizada**. El trabajo pesado se hace una vez, antes de publicar.

Para fijarlo en una página, escribe `<html lang="es" data-modo="estudio">`.

## Ejemplos

| Pedido | Skills que intervienen |
|---|---|
| "Rediseña el punto de venta de mi restaurante, se usa en tablet" | `telar`, `interfaz-producto`, `revision-interfaz` |
| "Portafolio con mis proyectos en una galería 3D" | `telar`, `direccion-visual`, `escena-3d` |
| "Que el logo se arme con partículas al entrar" | `shaders-particulas` |
| "Que mi producto se vea como en un comercial, pero que cargue en cualquier celular" | `escena-prerenderizada` |
| "Tengo un video de mi producto girando, úsalo en la portada" | `escena-prerenderizada` |
| "¿De dónde saco un modelo 3D gratis para mi página?" | `escena-prerenderizada` |
| "Hazla sobria, tipo macOS" o "algo como esta página: (enlace)" | `telar`, `direccion-visual`, `landing-narrativa` |
| "Una página para mi app, con un panel que cambie de forma" | `movimiento-ui`, `landing-narrativa` |
| "No tengo el modelo 3D de mi producto, créalo" | `modelado-3d`, `escena-3d` |
| "El menú se siente lento" | `movimiento-ui` |
| "¿Está lista para publicar?" | `revision-interfaz` |

## Crear un modelo 3D

Si necesitas un objeto que no tienes, Telar puede construirlo sin Blender. Está explicado en la [guía de modelado](modelado-3d.md).

## Adaptar una plantilla

| Plantilla | Qué cambiar |
|---|---|
| Tela viva | Las funciones de `disenos`: reciben hilo y pasada, devuelven un color |
| Del grano a la taza | `grano`, `montana` y `taza`: devuelven posición, normal y color de un punto |
| Recorrido por salas | `salas` (color, lado, pieza), `piezas` (perfiles de torno) y las secciones del HTML |
| Anillo de afiches | `obras` y `dibujos`, o cargar imágenes propias con `TextureLoader` |
| Taller de cámaras | `scripts/taller-camaras.py` (modelo, luces, puntos de cámara) y volver a renderizar; en el HTML, `data-de` y `data-a` |
| Pescado a la sal | `scripts/pescado-sal.py`: forma del montículo, cantidad de granos y tiempos; en el HTML, la receta |
| Teclado por piezas | `scripts/teclado-piezas.py`: cada pieza es una función, y `ALTOS` dice cuánto se separa |
| App pulida | `DATOS` (lo que lista el panel), `PASOS` (qué muestra en cada frase), `cuerdas` (las figuras del fondo), `PROGRAMAS` (el dock), `TINTES` y los fondos, que se hacen con `grabar.py` |
| Isla viva | Los `.estado` de la isla, las frases con su `data-hora`, la tabla `DIA` (cielo y luz) y `dibujarCerro` |
| Capas de una interfaz | El HTML de cada `.capa` y su altura `--z` |

## Silenciar una regla del revisor

```css
/* telar-ignora rotulo-mayusculas: así está en el letrero del local */
.letrero { text-transform: uppercase; letter-spacing: .1em; }
```
