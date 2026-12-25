# Rendimiento y fallas comunes

## Bajar el costo, en orden de efecto

1. **Píxeles:** topar `devicePixelRatio` en 2 (1.5 en táctil) y reducir el lienzo si no ocupa todo.
2. **Cuadros:** no dibujar si nada cambió, si está fuera de pantalla o si la pestaña está oculta.
3. **Llamadas:** `InstancedMesh` para repetidos, `BatchedMesh` para distintos con igual material, unir lo estático.
4. **Sombras:** una luz con sombra; mapa de 1024; `shadowMap.autoUpdate = false` si nada se mueve.
5. **Efectos de pantalla completa:** cada pase vuelve a pintar todo. Uno o ninguno en móvil.

## Modelos

```bash
npx @gltf-transform/cli optimize entrada.glb salida.glb --compress meshopt --texture-compress webp
```

- Texturas de 1024 o menos salvo el protagonista. Una de 2048 ocupa unos 22 MB en memoria con mipmaps, pese lo que pese el archivo. KTX2 la mantiene comprimida en la tarjeta gráfica.
- Hornear luz y sombra en Blender para escenarios fijos.
- Cargar tras el contenido principal y mostrar una imagen mientras tanto.
- Usar solo modelos con licencia clara y anotar su autor.

## Si algo se ve mal

| Síntoma | Causa probable |
|---|---|
| Todo negro | Sin luz ni entorno, o cámara dentro del objeto |
| Colores lavados | Textura sin `SRGBColorSpace`, o conversión aplicada dos veces |
| `ShaderMaterial` muy oscuro | Falta `#include <colorspace_fragment>` |
| Rayas en superficies | `shadow.bias` o `normalBias`, o dos caras en el mismo plano |
| Desaparece al acercarse a un borde | `frustumCulled` con vértices movidos en el shader |
| Borroso | `setSize` sin `setPixelRatio`, o tamaño CSS distinto al del lienzo |
| Se acelera en pantallas de 120 Hz | Movimiento por cuadro en vez de por `dt` |
| Memoria que sube al navegar | Falta `destruir()` |

## Probar sin esperar

`document.querySelector('canvas').escenario.cuadro(1)` avanza un segundo y dibuja. Sirve para capturas repetibles: detener el ciclo, avanzar al momento buscado, capturar.
