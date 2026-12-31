#!/usr/bin/env node
// Convierte un guion .sculta en un modelo 3D con el motor incluido. Solo necesita Node 18 o superior.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { loadSculta } from '../motor/lib/index.mjs';

const FORMATOS = ['glb', 'stl', 'obj', 'step', '3mf', 'svg'];
const VISTAS = ['quad', 'iso', 'front', 'back', 'left', 'right', 'top'];
const AYUDA = `Uso:
  node modelar.mjs pieza.sculta [opciones]
  node modelar.mjs --guia [tema]      referencia del lenguaje (temas: patterns, scene, curves, deform, limits)

Opciones:
  --salida <carpeta>   dónde escribir (por defecto, la carpeta actual)
  --formatos <lista>   ${FORMATOS.join(',')} (por defecto glb)
  --vista <nombre>     ${VISTAS.join(', ')} o ninguna (por defecto quad)
  --tam <px>           tamaño de la vista previa (por defecto 900)
  --suave <grados>     aristas suavizadas por debajo de este ángulo; 0 las deja planas (por defecto 35)`;

function fallar(mensaje) {
  console.error(mensaje);
  process.exit(1);
}

let opciones;
try {
  opciones = parseArgs({
    allowPositionals: true,
    options: {
      guia: { type: 'boolean' },
      salida: { type: 'string', default: '.' },
      formatos: { type: 'string', default: 'glb' },
      vista: { type: 'string', default: 'quad' },
      tam: { type: 'string', default: '900' },
      suave: { type: 'string', default: '35' },
      ayuda: { type: 'boolean', short: 'h' },
    },
  });
} catch (error) {
  fallar(`${error.message}\n\n${AYUDA}`);
}
const { values: v, positionals: [archivo] } = opciones;
if (v.ayuda) { console.log(AYUDA); process.exit(0); }

const motor = await loadSculta();
if (v.guia) {
  try {
    console.log(archivo ? motor.specTopic(archivo) : motor.spec());
  } catch (error) {
    fallar(error.message);
  }
  process.exit(0);
}
if (!archivo) fallar(AYUDA);

const formatos = v.formatos.split(',').map((f) => f.trim().toLowerCase()).filter(Boolean);
const desconocido = formatos.find((f) => !FORMATOS.includes(f));
if (desconocido) fallar(`Formato desconocido: ${desconocido}. Disponibles: ${FORMATOS.join(', ')}`);
if (v.vista !== 'ninguna' && !VISTAS.includes(v.vista)) fallar(`Vista desconocida: ${v.vista}. Disponibles: ${VISTAS.join(', ')} o ninguna`);
const tam = Number(v.tam);
const suave = Number(v.suave);
if (!(tam > 0)) fallar(`--tam debe ser un número de píxeles, no "${v.tam}"`);
if (!(suave >= 0 && suave <= 180)) fallar(`--suave debe estar entre 0 y 180, no "${v.suave}"`);

const guion = await readFile(archivo, 'utf8').catch(() => fallar(`No se puede leer ${archivo}`));
const sesion = motor.createSession();
let resultado;
let revision;
try {
  // Va antes del guion para que un smooth() o flat() escrito dentro tenga la última palabra.
  sesion.eval(suave > 0 ? `smooth(${suave})\n` : 'flat()\n');
  resultado = sesion.eval(guion);
  revision = sesion.lint({ profile: 'visual' });
} catch (error) {
  fallar(`El guion falló, no se escribió nada.\n${error.message}`);
}

const piezas = Object.entries(resultado.parts ?? {});
if (!piezas.length) fallar('El guion no creó ninguna pieza.');
const nombre = basename(archivo, extname(archivo));
const carpeta = resolve(v.salida);
await mkdir(carpeta, { recursive: true });
const escritos = [];
async function guardar(extension, datos) {
  const destino = join(carpeta, `${nombre}.${extension}`);
  await writeFile(destino, datos);
  escritos.push(`${destino} (${Math.ceil(datos.length / 1024)} KB)`);
}
try {
  for (const formato of formatos) await guardar(formato, sesion.exportSceneBytes(formato));
  if (v.vista !== 'ninguna') await guardar('png', sesion.exportViewPngBytes({ scene: true, size: tam, view: v.vista }));
} catch (error) {
  fallar(`No se pudo exportar: ${error.message}`);
}

const triangulos = piezas.reduce((suma, [, p]) => suma + (p.tris ?? 0), 0);
console.log(`Piezas (${piezas.length}): ${piezas.map(([n]) => n).join(', ')}`);
console.log(`Triángulos sin contar copias: ${triangulos}`);
if (resultado.boolean_approximate) console.log('Aviso: un corte o unión se resolvió desplazando una pieza. Revisar la vista.');
for (const [n, p] of piezas) if (p.watertight === false) console.log(`Aviso: la pieza ${n} no está cerrada.`);
console.log(`\nRevisión del motor (en inglés):\n${revision.text ?? JSON.stringify(revision)}`);
console.log(`\nEscrito:\n  ${escritos.join('\n  ')}`);
sesion.free();
