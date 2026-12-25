# Recetas GLSL

Fragmentos para `ShaderMaterial` de three.js con WebGL2. `vUv` es la coordenada de textura.

## Ruido de valor

```glsl
float azar(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x),
             mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y);
}
```

## Revelar o deshacer una imagen

`uAvance` va de 0 a 1. El borde encendido sigue al ruido.

```glsl
float n = ruido(vUv * 9.) * .7 + ruido(vUv * 34.) * .3;
float corte = uAvance * 1.1 - .05;
if (n > corte) discard;
float borde = smoothstep(corte - .05, corte, n);
color = mix(color, uBrasa, borde);
```

## Medio tono de imprenta

```glsl
mat2 giro = mat2(.8, -.6, .6, .8);
vec2 g = giro * gl_FragCoord.xy / uPaso;
float gris = dot(texture2D(uImagen, vUv).rgb, vec3(.299, .587, .114));
float d = length(fract(g) - .5), r = sqrt(1. - gris) * .7;
float tinta = 1. - smoothstep(r - fwidth(d), r + fwidth(d), d);
color = mix(uPapel, uTinta, tinta);
```

`uPaso` en píxeles del dispositivo: multiplicar por la densidad.

## Imagen que cubre su marco

Equivale a `object-fit: cover`. `uProp` es el ancho sobre alto del marco dividido entre el de la imagen.

```glsl
vec2 uv = vUv - .5;
uv *= uProp > 1. ? vec2(1., 1. / uProp) : vec2(uProp, 1.);
uv += .5;
```

## Ondas desde un toque

`uGolpe.xy` es el punto y `uGolpe.z` el tiempo desde el toque.

```glsl
float d = distance(p.xy, uGolpe.xy), t = uGolpe.z;
float frente = exp(-pow((d - t * 1.6) * 4., 2.));
p.z += frente * sin((d - t * 1.6) * 14.) * .18 * exp(-t * 1.4);
```

## Contraluz de superficie

```glsl
float filo = pow(1. - max(0., dot(normalize(vNormal), normalize(-vPosicion))), 3.);
color += uFilo * filo;
```

## Agregar un efecto a un material estándar

Conserva luces y sombras de three.js.

```js
material.onBeforeCompile = (s) => {
  s.uniforms.uT = uT;
  s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace(
    '#include <begin_vertex>',
    '#include <begin_vertex>\n transformed.z += sin(position.x * 3. + uT) * .1;');
};
```

Recalcular también la normal si el desplazamiento es grande. Para sombras correctas, repetir el cambio en `customDepthMaterial`.
