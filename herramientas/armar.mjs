// Copia los módulos compartidos dentro de cada plantilla que los usa, para que cada una siga siendo un solo archivo.
// node herramientas/armar.mjs            escribe
// node herramientas/armar.mjs --revisar  falla si alguna quedó desactualizada
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const bloques = [['arranque', 'escena-3d'], ['escenario', 'escena-3d'], ['acabado', 'escena-3d'], ['pelicula', 'escena-prerenderizada']].map(([n, skill]) => ({
  n, fuente: readFileSync(join(raiz, `skills/${skill}/assets/${n}.js`), 'utf8').trim(),
  marca: new RegExp(`/\\* ${n}:inicio \\*/[\\s\\S]*?/\\* ${n}:fin \\*/`),
}));
let viejas = 0;
const guardar = (ruta, nuevo, nombre) => {
  if (existsSync(ruta) && readFileSync(ruta, 'utf8') === nuevo) return;
  viejas++;
  if (process.argv.includes('--revisar')) console.error(`desactualizada: ${nombre}`);
  else { writeFileSync(ruta, nuevo); console.log(`armada: ${nombre}`); }
};
// Las mismas piezas como módulos, para React y cualquier empaquetador.
const fuente = (n) => bloques.find((b) => b.n === n).fuente, aviso = '// Copia generada por herramientas/armar.mjs. Editar el original en assets/.\n';
guardar(join(raiz, 'skills/escena-3d/assets/react/arranque.js'), `${aviso}${fuente('arranque')}\nexport { arrancar };\n`, 'react/arranque.js');
guardar(join(raiz, 'skills/escena-3d/assets/react/escenario.js'), `${aviso}import * as THREE from 'three';\n${fuente('escenario')}\n${fuente('acabado')}\nexport { THREE, modoEscenario, crearEscenario, crearAcabado };\n`, 'react/escenario.js');
guardar(join(raiz, 'skills/escena-prerenderizada/assets/react/pelicula.js'), `${aviso}${fuente('pelicula')}\nexport { crearPelicula };\n`, 'react/pelicula.js');
for (const skill of readdirSync(join(raiz, 'skills'))) {
  const dir = join(raiz, 'skills', skill, 'assets');
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.html'))) {
    const ruta = join(dir, f), html = readFileSync(ruta, 'utf8');
    const nuevo = bloques.reduce((h, b) => h.replace(b.marca, () => `/* ${b.n}:inicio */\n${b.fuente}\n/* ${b.n}:fin */`), html);
    guardar(ruta, nuevo, `${skill}/${f}`);
  }
}
if (viejas && process.argv.includes('--revisar')) process.exit(1);
