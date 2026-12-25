import test from 'node:test';
import assert from 'node:assert/strict';
import { revisar, revisarTexto, contraste, REGLAS } from '../skills/revision-interfaz/scripts/revisar.mjs';

const ids = (texto, ruta = 'x.html') => revisarTexto(ruta, texto).map((h) => h.regla);
// [regla, lo que debe marcar, lo que no debe marcar, archivo]
const casos = [
  ['zoom-bloqueado', '<meta name="viewport" content="width=device-width, user-scalable=no">', '<meta name="viewport" content="width=device-width, maximum-scale=10">'],
  ['foco-borrado', 'a{outline:none}', 'a{outline:none} a:focus-visible{outline:2px solid}', 'x.css'],
  ['imagen-sin-alt', '<img src="a.png">', '<img src="a.png" alt=""><img\n alt="b > c" src="a">'],
  ['boton-sin-nombre', '<button><svg><path/></svg></button>', '<button aria-label="Cerrar"><svg/></button><button><svg></svg> Guardar</button><button onClick={() => x()}>Ir</button>', 'x.jsx'],
  ['campo-sin-etiqueta', '<input placeholder="Correo">', '<label for="c">Correo</label><input id="c"><label>Edad <input></label><input type="hidden">'],
  ['div-boton', '<div class="b" onClick={abrir}>Abrir</div>', '<button onClick={abrir}>Abrir</button><div role="button" tabindex="0" onclick="x()">a</div>', 'x.jsx'],
  ['pegar-bloqueado', '<input aria-label="a" onpaste="return false">', '<input aria-label="a" onpaste="limpiar()">'],
  ['sin-idioma', '<html><body></body></html>', '<html lang="es"><body></body></html>'],
  ['sin-viewport', '<head><title>a</title></head>', '<head><meta name="viewport" content="width=device-width"></head>'],
  ['contraste-bajo', ':root{--g:#aaa} p{color:var(--g);background:#fff}', 'p{color:#333;background:#fff} h1{color:#8a8a8a;background:#fff;font-size:40px}', 'x.css'],
  ['texto-relleno', '<p>Lorem ipsum dolor</p>', '<p>Pan de hoy</p>'],
  ['transicion-total', 'a{transition:all .2s}', 'a{transition:opacity .2s}', 'x.css'],
  ['anima-maquetacion', 'a{transition:opacity .2s, height .3s}', 'a{transition:border-top-color .2s,opacity .2s} b{transition:transform .2s;height:10px}', 'x.css'],
  ['bucle-infinito', 'a{animation:gira 2s linear infinite}', 'a{animation:gira 2s linear}', 'x.css'],
  ['rueda-secuestrada', "addEventListener('wheel', (e) => { e.preventDefault() })", "addEventListener('wheel', mover, { passive: true })", 'x.js'],
  ['densidad-sin-tope', 'r.setPixelRatio(window.devicePixelRatio)', 'r.setPixelRatio(Math.min(devicePixelRatio, 2))', 'x.js'],
  ['three-sin-version', 'import "https://unpkg.com/three/build/three.module.js"', 'import "https://unpkg.com/three@0.188.0/build/three.module.js"', 'x.js'],
  ['escena-sin-limpieza', 'const r = new THREE.WebGLRenderer()', 'const r = new THREE.WebGLRenderer(); return () => r.dispose()', 'x.tsx'],
  ['lienzo-mudo', '<canvas id="a"></canvas>', '<canvas aria-hidden="true"></canvas><canvas>Mapa de rutas</canvas>'],
  ['texto-diminuto', 'a{font-size:10px}', 'a{font-size:.8125rem}', 'x.css'],
  ['alto-100vh', 'a{height:100vh}', 'a{height:100vh;height:100svh} b{max-height:100vh}', 'x.css'],
  ['texto-degradado', 'a{-webkit-background-clip:text;background-clip:text}', 'a{background-clip:padding-box}', 'x.css'],
  ['degradado-morado', 'a{background:linear-gradient(90deg,#667eea,#764ba2)}', 'a{background:linear-gradient(90deg,#a3143f,#f0ae1c)}', 'x.css'],
  ['rotulo-mayusculas', 'a{text-transform:uppercase;letter-spacing:.12em}', 'a{text-transform:uppercase} b{letter-spacing:-.02em}', 'x.css'],
  ['borde-lateral', 'a{border-left:4px solid red;border-radius:12px}', 'a{border-left:1px solid red;border-radius:12px}', 'x.css'],
  ['emoji-icono', '<h2>🚀 Rápido</h2>', '<h2>Rápido, 3 días</h2>'],
];
for (const [regla, mal, bien, ruta] of casos) test(regla, () => {
  assert.ok(ids(mal, ruta).includes(regla), 'debía marcarlo');
  assert.ok(!ids(bien, ruta).includes(regla), 'no debía marcarlo');
});
test('todas las reglas de archivo tienen caso', () => {
  assert.deepEqual(REGLAS.filter((r) => !r.proyecto).map((r) => r.id).filter((id) => !casos.some((c) => c[0] === id)), []);
});
test('movimiento reducido se busca en todo el proyecto', () => {
  const anima = { ruta: 'a.js', texto: 'requestAnimationFrame(f)' };
  assert.equal(revisar([anima])[0].regla, 'sin-movimiento-reducido');
  assert.equal(revisar([anima, { ruta: 'b.css', texto: '@media (prefers-reduced-motion: reduce){}' }]).length, 0);
});
test('comentarios y excepciones', () => {
  assert.deepEqual(ids('/* a{transition:all 1s} */', 'x.css'), []);
  assert.deepEqual(ids('/* telar-ignora transicion-total: prueba */\na{transition:all 1s}', 'x.css'), []);
});
test('la línea reportada es la correcta', () => assert.equal(revisarTexto('x.css', 'b{}\n\na{transition:all 1s}')[0].linea, 3));
test('contraste negro sobre blanco', () => assert.equal(Math.round(contraste('#000', '#fff')), 21));
