# Recursos libres

Materia prima que se puede usar en proyectos comerciales. Las condiciones cambian: abrir la página de licencia antes de descargar.

## Dónde buscar

| Qué | Fuente | Licencia |
|---|---|---|
| Modelos, texturas, cielos HDR | [Poly Haven](https://polyhaven.com/license) | CC0 en todo lo descargable |
| Materiales y HDR | [ambientCG](https://docs.ambientcg.com/license) | CC0 |
| Modelos GLB con buen material | [glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets) | Distinta en cada modelo: leer su README |
| HDR y materiales desde npm | [@pmndrs/assets](https://github.com/pmndrs/assets) | CC0 |
| Pinturas, objetos, fotos antiguas | [The Met, acceso abierto](https://www.metmuseum.org/hubs/open-access) | CC0 si la obra lleva la marca "OA" |
| Escaneos y colecciones | [Smithsonian Open Access](https://www.si.edu/openaccess) | CC0 si la ficha lo dice |
| Modelos de toda clase | [Sketchfab](https://sketchfab.com) | Distinta en cada modelo: filtrar por licencia |

Si el entorno no llega a un sitio, probar npm y GitHub, que suelen estar permitidos, o pedir al usuario que descargue el archivo.

## Leer la licencia

| Licencia | Uso comercial | Obliga a |
|---|---|---|
| CC0, dominio público | Sí | Nada |
| CC BY | Sí | Nombrar autor, enlace y cambios |
| CC BY-SA | Sí | Lo mismo, y publicar la obra derivada con la misma licencia |
| CC BY-NC | No | No usar en la página de un negocio |
| CC BY-ND | Sí, sin cambios | No modificar: casi nunca sirve |
| "Editorial" | No | Descartar |

- La licencia cubre el archivo, no las marcas que aparecen en él. Un logo sigue siendo de su dueño: taparlo, borrarlo o dejarlo fuera de cuadro.
- Una pintura antigua es de dominio público; la foto de esa pintura puede no serlo. Tomarla de un museo que libere también la imagen.
- Productos reconocibles, personajes y edificios con derechos necesitan permiso aunque el modelo sea gratis.
- Sin licencia escrita, no se usa.

## Registrar

Guardar un `TERCEROS.md` en el proyecto, también para CC0: dentro de un año nadie recordará de dónde salió.

```
| Archivo | Autor | Origen | Licencia | Cambios |
```

## Elegir bien

- Mirar el modelo sin textura: si los bordes son filos perfectos, se verá falso de cerca.
- Texturas de 2048 o más para planos de detalle, con mapa de rugosidad. La rugosidad variada es lo que se lee como material real.
- Un solo objeto excelente. Llenar la escena con modelos de distinta calidad los empeora a todos.
- Girarlo entero antes de escribir el guion: su mejor ángulo decide las tomas.

## Con herramientas de generación

Una imagen o un modelo generado sirve si no existe algo libre adecuado. Suele costar créditos del usuario: preguntar antes, decir cuántos y empezar por una sola prueba. Revisar manos, letras y simetrías, y no presentar como foto real lo que no lo es.
