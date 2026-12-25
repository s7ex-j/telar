// Copia escenario.js dentro de cada plantilla 3D, para que cada una siga siendo un solo archivo.
// node herramientas/armar.mjs            escribe
// node herramientas/armar.mjs --revisar  falla si alguna quedó desactualizada
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const fuente = readFileSync(join(raiz, 'skills/escena-3d/assets/escenario.js'), 'utf8').trim();
const marca = /\/\* escenario:inicio \*\/[\s\S]*?\/\* escenario:fin \*\//;
let viejas = 0;
for (const skill of readdirSync(join(raiz, 'skills'))) {
  const dir = join(raiz, 'skills', skill, 'assets');
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.html'))) {
    const ruta = join(dir, f), html = readFileSync(ruta, 'utf8');
    if (!marca.test(html)) continue;
    const nuevo = html.replace(marca, () => `/* escenario:inicio */\n${fuente}\n/* escenario:fin */`);
    if (nuevo === html) continue;
    viejas++;
    if (process.argv.includes('--revisar')) console.error(`desactualizada: ${skill}/${f}`);
    else { writeFileSync(ruta, nuevo); console.log(`armada: ${skill}/${f}`); }
  }
}
if (viejas && process.argv.includes('--revisar')) process.exit(1);
