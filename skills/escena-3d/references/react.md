# Escenas en React

## Con los componentes de Telar

Para una escena protagonista que no comparte mucho estado con el resto. Copiar `../assets/react/` al proyecto (`Escena.jsx`, `arranque.js`, `escenario.js`, `ejemplo-escena.js`) e instalar `three@0.188.0`.

```jsx
const cargar = () => import('@/telar/mi-escena'); // fuera del componente: si cambia, la escena se vuelve a montar

<Escena cargar={cargar} imagen="/portada.webp" descripcion="Silla de madera" datos={{ color }} style={{ height: '70vh' }} />
```

- Partir de `ejemplo-escena.js`: exporta `montar(lienzo, datos)` y devuelve el escenario, o `null` si no hay GPU.
- `datos.current` trae siempre el último valor de la prop. Leerlo en `pintar`; no volver a montar por un cambio de color.
- three.js queda fuera del paquete inicial y del servidor, y no se descarga si el equipo no puede con él.
- Lo que la escena agregue a `window` se quita en `destruir`, como hace el ejemplo.
- Probados en Next.js 16 con React 19 y TypeScript, en desarrollo (monta dos veces) y en producción.

Para una película con scroll, `<Pelicula>` y `<Tramo>` están en `../../escena-prerenderizada/assets/react/Pelicula.jsx`.

## Con React Three Fiber

Preferirlo si la escena tiene muchas partes que dependen del estado de la app, o si el proyecto ya lo usa.

- No llamar a `setState` dentro de `useFrame`. Modificar refs con `delta`.
- `frameloop="demand"` e `invalidate()` si nada se mueve solo.
- `dpr={[1, 2]}` en `<Canvas>`.
- Crear geometrías y materiales fuera del componente o con `useMemo`.
- `<Suspense>` con una imagen de reserva alrededor de lo que carga.
- R3F libera lo que creó con JSX. Lo creado a mano se libera a mano.
- Mantener emparejadas las versiones mayores: R3F 8 con React 18, R3F 9 con React 19.
