# Escenas en React

## Con el escenario de Telar

Adecuado para una escena protagonista que no comparte estado con el resto.

```jsx
'use client';
import { useEffect, useRef } from 'react';

export function Escena({ alElegir }) {
  const lienzo = useRef(null);
  const elegir = useRef(alElegir);
  useEffect(() => { elegir.current = alElegir; });

  useEffect(() => {
    let e, vivo = true;
    import('./montar-escena.js').then(({ montar }) => {
      if (vivo) e = montar(lienzo.current, (i) => elegir.current?.(i));
    });
    return () => { vivo = false; e?.destruir(); };
  }, []);

  return <canvas ref={lienzo} aria-hidden="true" style={{ width: '100%', height: '100%' }} />;
}
```

- `import()` deja three.js fuera del paquete inicial y del servidor.
- `montar-escena.js` empieza con `import * as THREE from 'three'`, incluye `crearEscenario` y no necesita `arranque.js`, salvo por la comprobación de GPU: conviene copiarla antes del `import()`.
- `montar` crea el escenario, agrega objetos, llama a `iniciar()` y lo devuelve.
- La bandera `vivo` cubre el doble montaje de StrictMode.

## Con React Three Fiber

Preferirlo si la escena tiene muchas partes que dependen del estado de la app, o si el proyecto ya lo usa.

- No llamar a `setState` dentro de `useFrame`. Modificar refs con `delta`.
- `frameloop="demand"` e `invalidate()` si nada se mueve solo.
- `dpr={[1, 2]}` en `<Canvas>`.
- Crear geometrías y materiales fuera del componente o con `useMemo`.
- `<Suspense>` con una imagen de reserva alrededor de lo que carga.
- R3F libera lo que creó con JSX. Lo creado a mano se libera a mano.
- Mantener emparejadas las versiones mayores: R3F 8 con React 18, R3F 9 con React 19.
