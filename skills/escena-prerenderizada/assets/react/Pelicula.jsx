'use client';
import { useEffect, useRef } from 'react';
import { crearPelicula } from './pelicula.js';

/**
 * Película con scroll para React o Next.js. El texto y el primer cuadro salen del servidor; el resto baja después.
 *
 *   const tomas = [                                               // fuera del componente
 *     { carpeta: '/pelicula/v', total: 48, foco: [.5, .3], si: '(max-aspect-ratio: 1/1)' },
 *     { carpeta: '/pelicula/h', total: 72 },
 *   ];
 *   <Pelicula tomas={tomas}>
 *     <Tramo de={0} a={.1}><h1>…</h1></Tramo>
 *     <Tramo de={.4} a={.5}>…</Tramo>
 *     <Tramo de={.8} a={1} />
 *   </Pelicula>
 *
 * @param {{ tomas: { carpeta: string, total: number, foco?: number[], si?: string }[], children?: import('react').ReactNode, className?: string, style?: import('react').CSSProperties, alAvanzar?: (avance: number) => void }} props
 */
export function Pelicula({ tomas, children, className, style, alAvanzar }) {
  const caja = useRef(null), aviso = useRef(alAvanzar);
  useEffect(() => { aviso.current = alAvanzar; });
  useEffect(() => {
    const p = crearPelicula({
      lienzo: caja.current.querySelector('canvas'), secciones: [...caja.current.querySelectorAll('[data-de]')], tomas,
      alAvanzar: (x) => aviso.current?.(x), // para no redibujar React en cada cuadro, escribir en una ref o en una variable CSS
    });
    return () => p.destruir();
  }, [tomas]);
  const base = tomas.at(-1);
  return (
    <div ref={caja} className={className} style={{ position: 'relative', ...style }}>
      <div aria-hidden="true" style={{ position: 'sticky', top: 0, height: '100svh', overflow: 'hidden' }}>
        <picture>
          {tomas.slice(0, -1).map((t) => <source key={t.carpeta} media={t.si} srcSet={`${t.carpeta}/000.webp`} />)}
          <img src={`${base.carpeta}/000.webp`} alt="" width="1600" height="900" fetchPriority="high" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        </picture>
        <canvas aria-hidden="true" className="telar-pelicula" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
        <style>{'.telar-pelicula:not([data-lista]){opacity:0}'}</style>
      </div>
      <div style={{ position: 'relative', marginTop: '-100svh' }}>{children}</div>
    </div>
  );
}

/**
 * Un tramo de película con su texto fijo mientras se lee. alto: cuánto scroll dura.
 * @param {{ de: number, a: number, alto?: string, className?: string, children?: import('react').ReactNode }} props
 */
export function Tramo({ de, a, alto = '210svh', className, children }) {
  return (
    <section data-de={de} data-a={a} style={{ height: alto }}>
      {children && <div className={className} style={{ position: 'sticky', top: 0, height: '100svh' }}>{children}</div>}
    </section>
  );
}
