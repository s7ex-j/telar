'use client';
import { useEffect, useRef } from 'react';
import { arrancar } from './arranque.js';

/**
 * Escena de three.js en React o Next.js. three.js se descarga después de la página y solo si el equipo puede con él.
 *
 *   const cargar = () => import('./mi-escena.js');                 // fuera del componente
 *   <Escena cargar={cargar} imagen="/portada.webp" descripcion="Silla de madera que gira" />
 *
 * mi-escena.js exporta montar(lienzo, propsRef) y devuelve el escenario (ver ejemplo-escena.js).
 * Lo que se pase en "datos" llega siempre fresco en propsRef.current, sin volver a montar la escena.
 *
 * @param {{ cargar: () => Promise<any>, imagen?: string, descripcion?: string, datos?: any, className?: string, style?: import('react').CSSProperties }} props
 */
export function Escena({ cargar, imagen, descripcion, datos, className, style }) {
  const lienzo = useRef(null), actual = useRef(datos);
  useEffect(() => { actual.current = datos; lienzo.current?.escenario?.pedir(); });
  useEffect(() => {
    let escenario, vivo = true; // StrictMode monta dos veces: la primera se descarta
    const raiz = document.documentElement, caja = lienzo.current;
    // Un lienzo solo puede tener un contexto WebGL en su vida: cada montaje usa uno nuevo.
    const propio = caja.cloneNode(); caja.replaceWith(propio); lienzo.current = propio;
    arrancar(async () => {
      if (!vivo) return;
      const { montar } = await cargar();
      if (vivo) escenario = await montar(propio, actual);
      if (!vivo) escenario?.destruir();
    });
    return () => { vivo = false; escenario?.destruir(); raiz.classList.remove('con-3d', 'sin-3d'); propio.replaceWith(caja); lienzo.current = caja; };
  }, [cargar]);
  return (
    <div className={className} style={{ position: 'relative', ...style }} role="img" aria-label={descripcion}>
      <canvas ref={lienzo} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', background: imagen ? `url(${imagen}) center / contain no-repeat` : undefined }} />
      <style>{'.con-3d canvas{background:none!important}'}</style>
    </div>
  );
}
