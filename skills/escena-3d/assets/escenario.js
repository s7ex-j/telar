/**
 * Escenario: lo que toda escena web necesita y casi nadie escribe.
 * Tamaño, densidad de píxeles adaptable, pausa fuera de pantalla,
 * movimiento reducido, pérdida de contexto y limpieza.
 *
 * pintar({ t, dt, escena, camara, ancho, alto, reducido }) corre antes de cada cuadro.
 * Devuelve null si no hay WebGL; en ese caso <html> recibe la clase "sin-3d".
 */
function crearEscenario({ lienzo, fov = 35, exposicion = 1, transparente = false, sombras = false, pintar, alMedir }) {
  const raiz = document.documentElement;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: transparente, powerPreference: 'high-performance' });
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
  const tope = matchMedia('(pointer: coarse)').matches ? 1.5 : 2;
  let densidad = Math.min(devicePixelRatio || 1, tope);
  let ancho = 1, alto = 1, t = 0, antes = 0, id = 0, visible = true, lentos = 0, pendiente = false;

  const cuadro = (dt = 0) => {
    t += dt;
    pintar?.({ t, dt, escena, camara, ancho, alto, reducido: consulta.matches });
    renderer.render(escena, camara);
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
    id = requestAnimationFrame(ciclo);
    const real = Math.max(0, (ahora - antes) / 1000); // la marca del primer cuadro puede ser anterior al arranque
    antes = ahora;
    // Si el equipo no llega a ~40 cuadros por segundo de forma sostenida, baja la densidad.
    lentos = real > 0.025 && real < 0.5 ? lentos + 1 : Math.max(0, lentos - 1);
    if (lentos > 45 && densidad > 1) { densidad = Math.max(1, densidad - 0.25); lentos = 0; medir(); }
    cuadro(Math.min(real, 0.05));
  };
  const decidir = () => {
    cancelAnimationFrame(id); id = 0;
    if (visible && !document.hidden && !consulta.matches) { antes = performance.now(); id = requestAnimationFrame(ciclo); }
    else if (visible) cuadro();
  };
  /** Pide un cuadro suelto. Con movimiento reducido no hay ciclo: cada interacción pide el suyo. */
  const pedir = () => {
    if (id || pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => { pendiente = false; cuadro(); });
  };

  const observaTamano = new ResizeObserver(medir);
  const observaVista = new IntersectionObserver(([e]) => { visible = e.isIntersecting; decidir(); });
  const perdido = (e) => { e.preventDefault(); cancelAnimationFrame(id); id = 0; };
  const iniciar = () => {
    observaTamano.observe(lienzo); observaVista.observe(lienzo);
    document.addEventListener('visibilitychange', decidir);
    consulta.addEventListener('change', decidir);
    lienzo.addEventListener('webglcontextlost', perdido);
    lienzo.addEventListener('webglcontextrestored', decidir);
    medir(); decidir();
  };
  const destruir = () => {
    cancelAnimationFrame(id);
    observaTamano.disconnect(); observaVista.disconnect();
    document.removeEventListener('visibilitychange', decidir);
    consulta.removeEventListener('change', decidir);
    lienzo.removeEventListener('webglcontextlost', perdido);
    lienzo.removeEventListener('webglcontextrestored', decidir);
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
