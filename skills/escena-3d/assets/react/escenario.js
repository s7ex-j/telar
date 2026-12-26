// Copia generada por herramientas/armar.mjs. Editar el original en assets/.
import * as THREE from 'three';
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
/**
 * Acabado de cine para el modo estudio: enfoque, resplandor, viñeta y grano en un solo paso final.
 * Se pasa a crearEscenario en "dibujar". Necesita tarjeta gráfica: en ligero no se crea.
 *
 *   const cine = crearAcabado(THREE, { apertura: .02, resplandor: .35 });
 *   crearEscenario({ dibujar: cine.dibujar, aligerar: cine.aligerar, ... });
 *   cine.foco = 3.2; // metros de la cámara a lo que debe verse nítido, en cada cuadro
 *
 * apertura: ancho máximo del desenfoque, en fracción del alto. margen: cuántos metros alrededor del foco quedan nítidos.
 * transparente: true si el escenario lo es; la página se sigue viendo detrás y no se aplica viñeta.
 * umbral: brillo desde el que algo resplandece (1 = blanco). Los valores buenos son los que nadie nota.
 */
function crearAcabado(THREE, { apertura = .012, margen = .6, resplandor = .3, umbral = 1, vineta = .35, grano = .035, transparente = false } = {}) {
  const NIVELES = 4, lienzo = new THREE.Vector2(), malla = new THREE.Mesh(new THREE.BufferGeometry());
  malla.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  malla.frustumCulled = false;
  const plano = new THREE.Scene().add(malla), fija = new THREE.Camera();
  const paso = (cuerpo, uniforms, extra) => new THREE.ShaderMaterial({
    uniforms, defines: transparente ? { CLARO: 1 } : {}, depthTest: false, depthWrite: false, ...extra,
    vertexShader: 'varying vec2 v; void main() { v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; ${cuerpo}`,
  });
  const u = (o) => Object.fromEntries(Object.entries(o).map(([k, value]) => [k, { value }]));
  const optica = `uniform sampler2D fondo; uniform float cerca, lejos, foco, margen, radio;
    float hondo(vec2 p) { float z = texture2D(fondo, p).r; return cerca * lejos / (lejos - z * (lejos - cerca)); }
    float borroso(float d) { float f = max(0., abs(d - foco) - margen); return clamp(f / d * 1.6, 0., 1.) * radio; }`;
  const comun = { fondo: null, cerca: .1, lejos: 100, foco: 3, margen, radio: 0 };

  // Desenfoque a media resolución: muestras en espiral; lo de atrás no se derrama sobre lo que está adelante.
  const enfoque = paso(`${optica} uniform sampler2D imagen; uniform vec2 punto;
    void main() {
      float d = hondo(v), c = borroso(d), n = 1., borde = c; vec4 suma = min(texture2D(imagen, v), 12.);
      for (int i = 1; i < 40; i++) {
        float r = sqrt(float(i) / 40.) * radio, a = float(i) * 2.39996;
        vec2 p = v + vec2(cos(a), sin(a)) * r * punto;
        float ds = hondo(p), cs = borroso(ds);
        if (ds > d) cs = min(cs, c * 2.);
        float m = smoothstep(r - 1., r + 1., cs);
        suma += mix(suma / n, min(texture2D(imagen, p), 12.), m); n += 1.; borde = max(borde, m * cs);
      }
      #ifdef CLARO
        gl_FragColor = suma / n;
      #else
        gl_FragColor = vec4(suma.rgb / n, borde / max(radio, .001));
      #endif
    }`, u({ ...comun, imagen: null, punto: new THREE.Vector2() }));
  const brillo = paso(`uniform sampler2D imagen; uniform float umbral;
    void main() { vec3 c = min(texture2D(imagen, v).rgb, 12.); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(umbral * .7, umbral * 1.6, l), 1.); }`, u({ imagen: null, umbral }));
  const baja = paso(`uniform sampler2D imagen; uniform vec2 punto;
    void main() { vec3 c = texture2D(imagen, v).rgb * 4.; for (int i = 0; i < 4; i++) c += texture2D(imagen, v + (vec2(i / 2, i - i / 2 * 2) * 2. - 1.) * punto).rgb; gl_FragColor = vec4(c / 8., 1.); }`, u({ imagen: null, punto: new THREE.Vector2() }));
  const sube = paso(`uniform sampler2D imagen; uniform vec2 punto;
    void main() { vec3 c = vec3(0.); for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) c += texture2D(imagen, v + vec2(x, y) * punto).rgb * float((2 - abs(x)) * (2 - abs(y))); gl_FragColor = vec4(c / 16., 1.); }`,
  u({ imagen: null, punto: new THREE.Vector2() }), { blending: THREE.AdditiveBlending });
  const final = paso(`${optica} uniform sampler2D imagen, suave, halo; uniform float enfocar, resplandor, vineta, grano, semilla, aspecto; uniform vec2 paso;
    float suyo(vec2 p) { float d = hondo(p); return d > lejos * .95 ? 0. : borroso(d); }
    float azar(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    void main() {
      #ifdef CLARO
        vec4 nitido = texture2D(imagen, v), blando = texture2D(suave, v);
        // El vacío no se desenfoca solo: recibe lo que se derrama de un vecino borroso. Así los bordes nítidos siguen nítidos.
        float c0 = suyo(v), k = c0;
        if (hondo(v) > lejos * .95) for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996; k = max(k, suyo(v + vec2(cos(a), sin(a)) * paso * radio * sqrt((float(i) + .5) / 12.))); }
        k = smoothstep(.06, .35, k / max(radio, .001)) * enfocar;
        vec4 m = mix(nitido, blando, k); gl_FragColor = vec4(m.rgb / max(m.a, .001), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor = vec4((gl_FragColor.rgb + (azar(gl_FragCoord.xy + semilla) - .5) * grano) * m.a + sqrt(max(vec3(0.), texture2D(halo, v).rgb * resplandor)) * .5, m.a); return;
      #endif
      vec4 s = texture2D(suave, v); vec3 c = mix(texture2D(imagen, v).rgb, s.rgb, smoothstep(.04, .3, s.a) * enfocar);
      c += texture2D(halo, v).rgb * resplandor;
      vec2 p = (v - .5) * vec2(min(aspecto, 1.5), 1.); c *= 1. - vineta * smoothstep(.25, 1., length(p));
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      float l = dot(gl_FragColor.rgb, vec3(.3, .6, .1)); // el grano se nota en los medios, no en negros ni blancos
      gl_FragColor.rgb += (azar(gl_FragCoord.xy + semilla) - .5) * grano * (.35 + 2.6 * l * (1. - l));
    }`, u({ ...comun, imagen: null, suave: null, halo: null, enfocar: 1, resplandor, vineta, grano, semilla: 0, aspecto: 1, paso: new THREE.Vector2() }), { toneMapped: true });

  const opciones = { type: THREE.HalfFloatType, depthBuffer: false };
  const base = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1) });
  const medio = new THREE.WebGLRenderTarget(1, 1, opciones), halos = Array.from({ length: NIVELES }, () => new THREE.WebGLRenderTarget(1, 1, opciones));
  let nivel = 2; // 2: todo; 1: sin enfoque; 0: sin acabado
  const lanzar = (r, material, destino) => { malla.material = material; r.setRenderTarget(destino); r.render(plano, fija); };

  return {
    foco: 3,
    get nivel() { return nivel; },
    dibujar({ renderer: r, escena, camara }) {
      if (!nivel) return r.render(escena, camara);
      r.getDrawingBufferSize(lienzo);
      const { x: w, y: h } = lienzo;
      if (base.width !== w || base.height !== h) {
        base.setSize(w, h); medio.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
        halos.forEach((t, i) => t.setSize(Math.max(1, w >> (i + 1)), Math.max(1, h >> (i + 1))));
      }
      const solo = r.autoClear; // los pasos que suman no deben borrar lo anterior
      r.setRenderTarget(base); r.render(escena, camara);
      if (nivel === 2) {
        const e = enfoque.uniforms;
        e.imagen.value = base.texture; e.fondo.value = base.depthTexture; e.cerca.value = camara.near; e.lejos.value = camara.far;
        e.foco.value = this.foco; e.radio.value = apertura * h; e.punto.value.set(1 / w, 1 / h);
        lanzar(r, enfoque, medio);
      }
      brillo.uniforms.imagen.value = base.texture; lanzar(r, brillo, halos[0]);
      for (let i = 1; i < NIVELES; i++) { baja.uniforms.imagen.value = halos[i - 1].texture; baja.uniforms.punto.value.set(1 / halos[i - 1].width, 1 / halos[i - 1].height); lanzar(r, baja, halos[i]); }
      r.autoClear = false;
      for (let i = NIVELES - 1; i > 0; i--) { sube.uniforms.imagen.value = halos[i].texture; sube.uniforms.punto.value.set(1 / halos[i].width, 1 / halos[i].height); lanzar(r, sube, halos[i - 1]); }
      r.autoClear = solo;
      const f = final.uniforms;
      f.imagen.value = base.texture; f.suave.value = medio.texture; f.halo.value = halos[0].texture; f.enfocar.value = nivel === 2 ? 1 : 0;
      for (const n of ['fondo', 'cerca', 'lejos', 'foco', 'radio']) f[n].value = enfoque.uniforms[n].value;
      f.semilla.value = (f.semilla.value + 17.13) % 512; f.aspecto.value = w / h; f.paso.value.set(1 / w, 1 / h);
      lanzar(r, final, null);
    },
    /** Lo llama el escenario si el equipo no llega: quita el enfoque y luego el resto, antes de bajar la nitidez. */
    aligerar() { if (!nivel) return false; nivel--; return true; },
    destruir() { for (const t of [base, medio, ...halos]) t.dispose(); base.depthTexture.dispose(); malla.geometry.dispose(); for (const m of [enfoque, brillo, baja, sube, final]) m.dispose(); },
  };
}
export { THREE, modoEscenario, crearEscenario, crearAcabado };
