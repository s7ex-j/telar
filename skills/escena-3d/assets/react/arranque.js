// Copia generada por herramientas/armar.mjs. Editar el original en assets/.
/**
 * Arranque: decide si vale la pena descargar three.js.
 * Sin aceleración gráfica o con ahorro de datos no se descarga nada y queda la imagen fija.
 * En los demás casos espera a que la página termine de cargar. Si la descarga falla, también queda la imagen.
 */
function arrancar(montar) {
  const quieta = () => document.documentElement.classList.add('sin-3d');
  if (navigator.connection?.saveData) return quieta();
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!gl) return quieta();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const placa = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (/swiftshader|llvmpipe|software|basic render/i.test(placa)) return quieta();
  const ir = () => montar().catch((error) => { console.warn('La escena 3D no cargó:', error); quieta(); });
  const luego = () => (window.requestIdleCallback ? requestIdleCallback(ir, { timeout: 1500 }) : setTimeout(ir, 200));
  if (document.readyState === 'complete') luego();
  else addEventListener('load', luego, { once: true });
}
export { arrancar };
