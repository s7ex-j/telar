/**
 * Dos modos. "ligero" (por defecto): landings, cualquier equipo. "estudio": render exigente, para quien tiene GPU.
 * Se elige en <html data-modo="estudio">; ?modo=estudio en la dirección sirve para comparar.
 */
function modoEscenario() {
  const m = new URLSearchParams(location.search).get('modo') ?? document.documentElement.dataset.modo;
  return m === 'estudio' ? 'estudio' : 'ligero';
}
/**
 * Escenario: lo que toda escena web necesita y casi nadie escribe.
 * Mientras carga se ve la imagen fija que el lienzo tiene de fondo en CSS. Si el equipo no
 * tiene aceleración gráfica, o la tiene y no alcanza, esa imagen queda como versión final.
 * Tras unos segundos sin actividad el movimiento propio se apaga y se deja de dibujar: no distrae ni gasta batería.
 * También resuelve tamaño, densidad adaptable, pausa fuera de pantalla, movimiento reducido y limpieza.
 *
 * pintar({ t, dt, escena, camara, ancho, alto, reducido }) corre antes de cada cuadro.
 * dibujar y aligerar son opcionales: los trae acabado.js para el modo estudio.
 * <html> recibe "con-3d" al empezar a dibujar o "sin-3d" si se queda la imagen (y devuelve null).
 */
function crearEscenario({ lienzo, fov = 35, exposicion = 1, transparente = false, sombras = false, reposo = 6, pintar, alMedir, dibujar, aligerar }) {
  const raiz = document.documentElement, estudio = modoEscenario() === 'estudio';
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: transparente, failIfMajorPerformanceCaveat: true, powerPreference: estudio ? 'high-performance' : 'default' });
  } catch {
    raiz.classList.add('sin-3d');
    return null;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposicion;
  renderer.shadowMap.enabled = sombras;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  const consulta = matchMedia('(prefers-reduced-motion: reduce)');
  const tope = matchMedia('(pointer: coarse)').matches ? (estudio ? 1.5 : 1.25) : (estudio ? 2 : 1.5);
  let densidad = Math.min(devicePixelRatio || 1, tope);
  let ancho = 1, alto = 1, t = 0, antes = 0, id = 0, visible = true, lentos = 0, pendiente = false, rendido = false;
  let animo = 1, ultimo = performance.now(); // animo: 1 en movimiento, 0 en reposo

  const cuadro = (dt = 0) => {
    if (rendido) return;
    t += dt * animo; // t se frena con suavidad; dt no, para que lo que está a medio camino termine
    pintar?.({ t, dt, escena, camara, ancho, alto, reducido: consulta.matches });
    if (dibujar) dibujar({ renderer, escena, camara }); else renderer.render(escena, camara);
  };
  const medir = () => {
    const caja = lienzo.getBoundingClientRect();
    ancho = Math.max(1, caja.width); alto = Math.max(1, caja.height);
    renderer.setPixelRatio(densidad);
    renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    alMedir?.({ ancho, alto, camara });
    camara.updateProjectionMatrix();
    cuadro();
  };
  const ciclo = (ahora) => {
    const quieto = performance.now() - ultimo - reposo * 1000; // milisegundos desde que tocaba descansar
    if (quieto > 3000) { id = 0; return; }
    id = requestAnimationFrame(ciclo);
    const real = Math.max(0, (ahora - antes) / 1000); // la marca del primer cuadro puede ser anterior al arranque
    antes = ahora;
    // Si el equipo no llega a ~40 cuadros por segundo de forma sostenida, baja la densidad.
    lentos = real > 0.025 ? lentos + (real > 0.06 ? 4 : 1) : Math.max(0, lentos - 1); // muy lento pesa más: se corrige antes
    if (lentos > 30) {
      lentos = 0;
      if (aligerar?.()); // primero se apaga el acabado; la nitidez, después
      else if (densidad > 0.75) { densidad = real > 0.06 ? 0.75 : Math.max(0.75, densidad - 0.25); medir(); }
      else if (real > 0.04) return rendirse(); // ni así llega a 25: mejor una imagen quieta que una página trabada
    }
    const dt = Math.min(real, 0.05);
    animo += ((quieto > 0 ? 0 : 1) - animo) * (1 - Math.exp(-dt * 2.5));
    cuadro(dt);
  };
  const rendirse = () => {
    cancelAnimationFrame(id); id = 0; rendido = true;
    renderer.setClearColor(0, 0); renderer.clear();
    raiz.classList.remove('con-3d'); raiz.classList.add('sin-3d');
  };
  const decidir = () => {
    cancelAnimationFrame(id); id = 0;
    if (rendido) return;
    if (visible && !document.hidden && !consulta.matches) { antes = performance.now(); id = requestAnimationFrame(ciclo); }
    else if (visible) cuadro();
  };
  /** Avisa que hubo actividad: despierta el ciclo o, con movimiento reducido, dibuja un solo cuadro. */
  const pedir = () => {
    ultimo = performance.now();
    if (id || pendiente || rendido) return;
    if (visible && !document.hidden && !consulta.matches) return decidir();
    pendiente = true;
    requestAnimationFrame(() => { pendiente = false; cuadro(); });
  };

  const pedirMovido = () => { if (!consulta.matches) pedir(); };
  const observaTamano = new ResizeObserver(medir);
  const observaVista = new IntersectionObserver(([e]) => seVe(e));
  const seVe = (e) => { visible = e.isIntersecting; ultimo = performance.now(); decidir(); };
  const perdido = () => rendirse(); // el navegador quitó la GPU: la imagen fija es más segura que reconstruir todo
  const iniciar = () => {
    observaTamano.observe(lienzo); observaVista.observe(lienzo);
    document.addEventListener('visibilitychange', decidir);
    addEventListener('pointermove', pedirMovido, { passive: true });
    consulta.addEventListener('change', decidir);
    lienzo.addEventListener('webglcontextlost', perdido);
    medir(); raiz.classList.add('con-3d'); decidir();
  };
  const destruir = () => {
    cancelAnimationFrame(id);
    observaTamano.disconnect(); observaVista.disconnect();
    document.removeEventListener('visibilitychange', decidir);
    removeEventListener('pointermove', pedirMovido);
    consulta.removeEventListener('change', decidir);
    lienzo.removeEventListener('webglcontextlost', perdido);
    escena.traverse((o) => {
      o.geometry?.dispose();
      for (const m of [o.material].flat().filter(Boolean)) {
        for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
        m.dispose();
      }
    });
    renderer.dispose();
  };
  const api = { renderer, escena, camara, consulta, iniciar, pedir, cuadro, destruir };
  lienzo.escenario = api;
  return api;
}
