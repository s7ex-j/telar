#!/usr/bin/env node
// Prepara una plantilla de Telar para publicar: deja solo la parte de three.js que usa, comprimida y servida desde tu sitio.
// node empaquetar.mjs pagina.html [carpeta-de-salida]
// Requiere esbuild y three instalados en la carpeta actual: npm i -D esbuild three@0.188.0
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';

const [entrada, salida = 'publicar'] = process.argv.slice(2);
if (!entrada) { console.error('Uso: node empaquetar.mjs pagina.html [carpeta-de-salida]'); process.exit(2); }
let esbuild;
try { esbuild = createRequire(join(process.cwd(), 'x.js'))('esbuild'); } catch { console.error('Falta instalar: npm i -D esbuild three@0.188.0'); process.exit(2); }

const html = readFileSync(entrada, 'utf8'), nombre = basename(entrada).replace(/\.html?$/, '');
const partes = html.match(/<script type="module">([\s\S]*?)arrancar\(montar\);([\s\S]*?)<\/script>/);
if (!partes) { console.error('No encuentro "arrancar(montar);" en un <script type="module">. ¿Es una plantilla 3D de Telar?'); process.exit(1); }
const [, cabeza, cuerpo] = partes, importes = [];
const codigo = cuerpo
  .replace(/^const (\w+) = await import\('([^']+)'\);$/gm, (_, n, m) => { importes.push(`import * as ${n} from '${m}';`); return ''; })
  .replace(/^const (\{[^}]+\}) = await import\('([^']+)'\);$/gm, (_, n, m) => { importes.push(`import ${n} from '${m}';`); return ''; });
// Lo que el arranque declara y la escena también usa (por ejemplo, la lista de obras) viaja en ambos lados.
const compartido = cabeza.replace(/\/\* arranque:inicio \*\/[\s\S]*?\/\* arranque:fin \*\//, '');

const armado = await esbuild.build({
  stdin: { contents: `${importes.join('\n')}\n${compartido}\nexport ${codigo.trim()}`, resolveDir: process.cwd(), loader: 'js' },
  bundle: true, minify: true, format: 'esm', target: 'es2022', write: false, legalComments: 'none',
});
const js = armado.outputFiles[0].contents;
mkdirSync(salida, { recursive: true });
writeFileSync(join(salida, `${nombre}.js`), js);
writeFileSync(join(salida, `${nombre}.html`), html
  .replace(/<script type="importmap">[\s\S]*?<\/script>\n?/, '')
  .replace(partes[0], () => `<script type="module">${cabeza}arrancar(() => import('./${nombre}.js').then((m) => m.montar()));\n</script>`));
for (const f of readdirSync(dirname(resolve(entrada)))) if (f.startsWith(nombre) && /\.(webp|jpe?g|png|avif|glb|ktx2)$/.test(f)) copyFileSync(join(dirname(entrada), f), join(salida, f));
console.log(`${salida}/${nombre}.html listo. JavaScript de la escena: ${Math.round(gzipSync(js).length / 1024)} KB comprimidos.`);
