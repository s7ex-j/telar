import { THREE, crearEscenario, crearAcabado, modoEscenario } from './escenario.js';

/** Un objeto que mira al cursor. Reemplazar la geometría por el modelo propio y conservar la estructura. */
export function montar(lienzo, datos) {
  const cine = modoEscenario() === 'estudio' ? crearAcabado(THREE, { transparente: true, margen: .8, resplandor: .05 }) : null;
  const pieza = new THREE.Mesh(new THREE.TorusKnotGeometry(.9, .32, 180, 28), new THREE.MeshStandardMaterial({ roughness: .35 }));
  const meta = { x: 0, y: 0 };
  const e = crearEscenario({
    lienzo, transparente: true, fov: 30, dibujar: cine && ((x) => cine.dibujar(x)), aligerar: cine?.aligerar,
    alMedir({ camara }) { camara.position.set(0, 0, 7); },
    pintar({ dt, reducido, camara }) {
      if (cine) cine.foco = camara.position.z - 1;
      pieza.material.color.set(datos.current?.color ?? '#d8482f');
      const k = reducido ? 1 : 1 - Math.exp(-dt * 5);
      pieza.rotation.x += (meta.x - pieza.rotation.x) * k; pieza.rotation.y += (meta.y - pieza.rotation.y) * k;
    },
  });
  if (!e) return null; // sin GPU: queda la imagen
  const sol = new THREE.DirectionalLight('#fff', 3); sol.position.set(-3, 4, 5);
  e.escena.add(pieza, sol, new THREE.HemisphereLight('#fff', '#445', 1.2));
  const mover = (ev) => { meta.y = (ev.clientX / innerWidth - .5) * 1.6; meta.x = (ev.clientY / innerHeight - .5) * 1.2; e.pedir(); };
  addEventListener('pointermove', mover, { passive: true });
  const { destruir } = e;
  e.destruir = () => { removeEventListener('pointermove', mover); cine?.destruir(); destruir(); };
  e.iniciar();
  return e;
}
