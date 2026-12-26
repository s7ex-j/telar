// Copia generada por herramientas/armar.mjs. Editar el original en assets/.
/**
 * Película: una secuencia de imágenes que avanza con el scroll. No usa WebGL ni tarjeta gráfica.
 *
 * Cada sección lleva data-de y data-a: el tramo de película (0 a 1) que pasa mientras se lee.
 * Entre una sección y la siguiente la película recorre sola lo que falta.
 *
 * tomas: [{ carpeta, total, foco: [x, y], si: 'consulta de medios' }]; gana la primera que cumpla.
 * Los cuadros se bajan de lo grueso a lo fino: con la octava parte ya se puede recorrer entera.
 * En memoria solo quedan descomprimidos los cercanos; todos juntos pesarían cientos de megas.
 * Movimiento reducido o ahorro de datos: un cuadro fijo por sección. Si nada carga, queda el fondo de CSS.
 */
function crearPelicula({ lienzo, secciones, tomas, alAvanzar }) {
  const CERCA = 8, A_LA_VEZ = 6, raiz = document.documentElement;
  const calma = matchMedia('(prefers-reduced-motion: reduce)'), ahorro = !!navigator.connection?.saveData;
  const lapiz = lienzo.getContext('2d', { alpha: false });
  let toma, fotos, listas, enCola, activas = 0, vuelta = 0;
  let ancho = 0, alto = 0, aqui = 0, pintado = null, id = 0, antes = 0;
  const quieta = () => calma.matches || ahorro;
  const fijo = (s) => (Number(s.dataset.de) + Number(s.dataset.a)) / 2;

  /** Lugar en la película según el scroll: lee la sección y luego viaja a la siguiente. */
  const meta = () => {
    const alta = innerHeight;
    for (let i = 0; i < secciones.length; i++) {
      const s = secciones[i], caja = s.getBoundingClientRect(), de = Number(s.dataset.de), a = Number(s.dataset.a), sigue = secciones[i + 1];
      if (caja.bottom <= 0 && sigue) continue;
      if (quieta()) return caja.bottom < alta / 2 && sigue ? fijo(sigue) : fijo(s);
      const lectura = Math.max(1, caja.height - alta), leido = Math.min(1, Math.max(0, -caja.top / lectura));
      if (caja.bottom >= alta || !sigue) return de + (a - de) * leido;
      const f = 1 - caja.bottom / alta;
      return a + (Number(sigue.dataset.de) - a) * f * f * (3 - 2 * f);
    }
    return 0;
  };
  const cuadroDe = (p) => Math.round(Math.min(1, Math.max(0, p)) * (toma.total - 1));

  const elegir = () => {
    const nueva = tomas.find((x) => !x.si || matchMedia(x.si).matches) ?? tomas.at(-1);
    if (nueva === toma) return;
    listas?.forEach((b) => b.close());
    toma = nueva; fotos = []; listas = new Map(); pintado = null; vuelta++; activas = 0;
    const n = toma.total, orden = new Set([cuadroDe(aqui)]);
    if (quieta()) secciones.forEach((s) => orden.add(cuadroDe(fijo(s))));
    else for (let paso = 8; paso >= 1; paso /= 2) for (let i = 0; i < n; i += paso) orden.add(i);
    if (!quieta()) orden.add(n - 1);
    enCola = [...orden];
    bajar();
  };
  const bajar = () => {
    const mia = vuelta;
    while (activas < A_LA_VEZ && enCola.length) {
      const i = enCola.shift(), foto = new Image();
      activas++;
      const fin = () => { if (mia === vuelta) { activas--; bajar(); } };
      foto.onload = () => { if (mia === vuelta) { fotos[i] = foto; if (Math.abs(i - cuadroDe(aqui)) <= CERCA || !listas.size) despertar(); } fin(); };
      foto.onerror = fin;
      foto.src = `${toma.carpeta}/${String(i).padStart(3, '0')}.webp`;
    }
  };
  /** Descomprime alrededor de c, primero lo más cercano, y suelta lo lejano. */
  const preparar = (c) => {
    const mia = vuelta;
    for (const [i, b] of listas) if (Math.abs(i - c) > CERCA * 2 && i !== pintado) { b.close?.(); listas.delete(i); }
    for (let d = 0; d <= CERCA; d++) for (const i of d ? [c + d, c - d] : [c]) {
      if (!fotos[i] || listas.has(i)) continue;
      listas.set(i, { close() {} }); // reservado mientras se descomprime
      createImageBitmap(fotos[i]).then((b) => {
        if (mia !== vuelta || !listas.has(i)) return b.close();
        listas.set(i, b); despertar();
      }).catch(() => listas.delete(i));
    }
  };
  const masCercano = (c) => {
    let mejor = null;
    for (const [i, b] of listas) if (b.width && (mejor === null || Math.abs(i - c) < Math.abs(mejor - c))) mejor = i;
    return mejor;
  };
  const pintar = (c) => {
    const i = masCercano(c);
    if (i === null || i === pintado) return;
    const b = listas.get(i), [fx, fy] = toma.foco ?? [.5, .5], k = Math.max(ancho / b.width, alto / b.height), w = b.width * k, h = b.height * k;
    lapiz.imageSmoothingQuality = 'high';
    lapiz.drawImage(b, (ancho - w) * fx, (alto - h) * fy, w, h);
    if (pintado === null) { raiz.classList.add('con-pelicula'); lienzo.dataset.lista = ''; }
    pintado = i;
  };
  const ciclo = (ahora) => {
    const dt = Math.min(.05, Math.max(0, (ahora - antes) / 1000)), m = meta();
    antes = ahora;
    aqui = quieta() ? m : aqui + (m - aqui) * (1 - Math.exp(-dt * 9));
    if (Math.abs(m - aqui) < .0008) aqui = m;
    const c = cuadroDe(aqui);
    preparar(c); pintar(c); alAvanzar?.(aqui);
    id = aqui === m ? 0 : requestAnimationFrame(ciclo); // al llegar se detiene: quieta no gasta nada
  };
  const despertar = () => { if (!id) { antes = performance.now(); id = requestAnimationFrame(ciclo); } };
  const medir = () => {
    const caja = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5);
    ancho = lienzo.width = Math.max(1, Math.round(caja.width * d)); alto = lienzo.height = Math.max(1, Math.round(caja.height * d));
    pintado = null; elegir(); despertar();
  };
  const cambiar = () => { toma = undefined; medir(); };
  const mide = new ResizeObserver(medir);
  aqui = meta(); // al recargar a media página, empieza donde toca
  mide.observe(lienzo);
  addEventListener('scroll', despertar, { passive: true });
  calma.addEventListener('change', cambiar);
  return lienzo.pelicula = {
    ir(p) { aqui = p; const c = cuadroDe(p); preparar(c); pintar(c); }, // para filmar o probar
    lista: () => fotos.filter(Boolean).length,
    destruir() {
      cancelAnimationFrame(id); vuelta++; raiz.classList.remove('con-pelicula'); delete lienzo.dataset.lista; mide.disconnect(); listas?.forEach((b) => b.close());
      removeEventListener('scroll', despertar); calma.removeEventListener('change', cambiar);
    },
  };
}
export { crearPelicula };
