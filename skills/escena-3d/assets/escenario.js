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
 * También resuelve tamaño, densidad adaptable, pausa fuera de pantalla, movimiento reducido y limpieza.
 *
 * pintar({ t, dt, escena, camara, ancho, alto, reducido }) corre antes de cada cuadro.
 * <html> recibe "con-3d" al empezar a dibujar o "sin-3d" si se queda la imagen (y devuelve null).
 */
function crearEscenario({ lienzo, fov = 35, exposicion = 1, transparente = false, sombras = false, pintar, alMedir }) {
  const raiz = document.documentElement, estudio = modoEscenario() === 'estudio';
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: transparente, failIfMajorPerformanceCaveat: true, powerPreference: estudio ? 'high-performance' : 'default' });
    const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
    const placa = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (/swiftshader|llvmpipe|software|basic render/i.test(placa)) { renderer.dispose(); throw new Error('sin aceleración gráfica'); }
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

  const cuadro = (dt = 0) => {
    if (rendido) return;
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
    lentos = real > 0.025 ? lentos + (real > 0.06 ? 4 : 1) : Math.max(0, lentos - 1); // muy lento pesa más: se corrige antes
    if (lentos > 30) {
      lentos = 0;
      if (densidad > 0.75) { densidad = real > 0.06 ? 0.75 : Math.max(0.75, densidad - 0.25); medir(); }
      else if (real > 0.04) return rendirse(); // ni así llega a 25: mejor una imagen quieta que una página trabada
    }
    cuadro(Math.min(real, 0.05));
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
    medir(); raiz.classList.add('con-3d'); decidir();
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
