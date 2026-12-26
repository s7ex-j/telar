import test from 'node:test';
import assert from 'node:assert/strict';
import { revisar, revisarTexto, contraste, aRgb, compilado, REGLAS } from '../skills/revision-interfaz/scripts/revisar.mjs';

const ids = (texto, ruta = 'x.html') => revisarTexto(ruta, texto).map((h) => h.regla);
// [regla, lo que debe marcar, lo que no debe marcar, archivo]
const casos = [
  ['zoom-bloqueado', '<meta name="viewport" content="width=device-width, user-scalable=no">', '<meta name="viewport" content="width=device-width, maximum-scale=10">'],
  ['foco-borrado', 'a{outline:none}', 'a{outline:none} a:focus-visible{outline:2px solid}', 'x.css'],
  ['imagen-sin-alt', '<img src="a.png">', '<img src="a.png" alt=""><img\n alt="b > c" src="a">'],
  ['boton-sin-nombre', '<button><svg><path/></svg></button>', '<button aria-label="Cerrar"><svg/></button><button><svg></svg> Guardar</button><button onClick={() => x()}>Ir</button>', 'x.jsx'],
  ['campo-sin-etiqueta', '<input placeholder="Correo">', '<label for="c">Correo</label><input id="c"><label>Edad <input></label><input type="hidden">'],
  ['div-boton', '<div class="b" onClick={abrir}>Abrir</div>', '<button onClick={abrir}>Abrir</button><div role="button" tabindex="0" onclick="x()">a</div>', 'x.jsx'],
  ['enlace-sin-nombre', '<a href="/x"><svg/></a>', '<a href="/x"><svg/> Inicio</a><a href="/y"><img src="l.png" alt="Inicio"></a><a id="ancla"></a>'],
  ['tabindex-positivo', '<div tabindex="3">a</div>', '<div tabindex="0">a</div><div tabIndex={-1}>b</div>', 'x.jsx'],
  ['video-sin-control', '<video autoplay loop muted src="a.mp4"></video>', '<video autoplay loop muted controls src="a.mp4"></video><video loop src="b.mp4"></video>'],
  ['imagen-sin-medidas', '<img alt="" src="a.jpg">', '<img alt="" src="a.jpg" width="4" height="3"><img alt="" src="logo.svg"><img alt="" src="b.jpg" className="aspect-video w-full">', 'x.jsx'],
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

test('JSX con llaves anidadas y flechas', () => {
  const x = '<button className="p" onClick={() => { if (a > b) { cerrar({ x: 1 }) } }}><Icono /></button>';
  assert.deepEqual(ids(x, 'x.jsx'), ['boton-sin-nombre']);
  assert.deepEqual(ids('<label>Nombre <input value={v} onChange={(e) => { set({ v: e.target.value }) }} /></label>', 'x.jsx'), []);
  assert.deepEqual(ids('<button {...props}><Icono /></button>', 'x.jsx'), []);
});
test('no acusa a un tema oscuro definido con las mismas variables', () => {
  assert.deepEqual(ids(':root{--f:#fff} @media (prefers-color-scheme:dark){:root{--f:#111}} p{color:#222;background:var(--f)}', 'x.css'), []);
});
test('mide contraste en oklch, rgb y hsl, e ignora transparencias', () => {
  for (const [c, f] of [['oklch(75% .02 90)', 'oklch(97% .01 90)'], ['rgb(150 150 150)', '#fff'], ['hsl(0 0% 60%)', 'white']]) assert.ok(ids(`p{color:${c};background:${f}}`, 'x.css').includes('contraste-bajo'), c);
  assert.deepEqual(ids('p{color:rgb(0 0 0/.3);background:#fff}', 'x.css'), []);
});
test('conversión de color contra valores conocidos', () => {
  const cerca = (v, hex) => aRgb(v).forEach((c, i) => assert.ok(Math.abs(c - aRgb(hex)[i]) < 0.006, `${v} no da ${hex}`));
  cerca('oklch(62.796% 0.25768 29.234)', '#ff0000'); cerca('oklch(45.201% 0.31321 264.05)', '#0000ff'); cerca('hsl(120 100% 25%)', '#008000');
});
test('foco con anillo de Tailwind es válido', () => assert.deepEqual(ids('<a href="/" className="outline-none focus:ring-2">Ir</a>', 'x.jsx'), []));

test('casos tomados de proyectos reales', () => {
  assert.deepEqual(ids('<input type="file" id="foto" accept="image/*" hidden>'), []);
  assert.deepEqual(ids('<a id="marca" href="#inicio"></a>'), []);
  assert.equal(ids('<meta name="viewport" content="maximum-scale=1, user-scalable=no">').length, 1);
});
test('distingue archivos compilados', () => {
  assert.ok(compilado('assets/index-DU8yalzm.js', '')); assert.ok(compilado('a.css', 'x'.repeat(6000)));
  assert.ok(!compilado('src/mi-componente.js', 'a')); assert.ok(!compilado('css/app-escritorio.css', 'a')); assert.ok(!compilado('pagina.html', 'x'.repeat(6000)));
});

test('una página con dibujos SVG enormes se revisa rápido', () => {
  const trazo = Array.from({ length: 9000 }, (_, i) => `M${i} ${i * 2}c1.5-2.25 3-4 5-6`).join('');
  const html = `<html lang="es"><style>.a{color:#777;background:#888}</style>${`<svg aria-hidden="true"><path d="${trazo}"/></svg>`.repeat(4)}</html>`;
  const t = performance.now(), h = revisarTexto('x.html', html);
  assert.ok(performance.now() - t < 3000, 'tardó demasiado');
  assert.ok(h.length > 0, 'debe seguir encontrando el resto');
});
