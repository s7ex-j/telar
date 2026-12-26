import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REGLAS } from '../skills/revision-interfaz/scripts/revisar.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..'), leer = (...p) => readFileSync(join(raiz, ...p), 'utf8');
const skills = readdirSync(join(raiz, 'skills'));

for (const s of skills) test(`skill ${s}`, () => {
  const t = leer('skills', s, 'SKILL.md'), cabeza = t.match(/^---\n([\s\S]*?)\n---/)[1];
  assert.equal(cabeza.match(/^name: (.+)$/m)[1], s);
  const d = cabeza.match(/^description: (.+)$/m)[1];
  assert.ok(d.length <= 1024, `descripción de ${d.length} caracteres`);
  assert.ok(!/[<>]/.test(d));
  assert.ok(t.split(/\s+/).length < 1500, 'demasiado larga: mover detalle a references');
  for (const [, ruta] of t.matchAll(/`((?:\.\.\/[\w-]+\/)?(?:references|assets|scripts)\/[\w.-]+)`/g)) assert.ok(existsSync(join(raiz, 'skills', s, ruta)), `no existe ${ruta}`);
  for (const dir of ['references', 'assets', 'scripts']) { // nada huérfano: todo archivo se menciona
    if (existsSync(join(raiz, 'skills', s, dir))) for (const f of readdirSync(join(raiz, 'skills', s, dir)).filter((x) => !/\.webp$/.test(x))) assert.ok(t.includes(f), `${dir}/${f} no se menciona`);
  }
});
test('la documentación dice lo que hay', () => {
  const l = leer('README.md');
  for (const s of skills) assert.ok(l.includes(`\`${s}\``), `falta ${s} en el README`);
  assert.ok(l.includes(`busca ${REGLAS.length} problemas`), `son ${REGLAS.length} reglas`);
  for (const [, ruta] of l.matchAll(/\]\((?!https?:)([^)#]+)\)/g)) assert.ok(existsSync(join(raiz, ruta)), `enlace roto: ${ruta}`);
});
test('versiones iguales', () => assert.equal(JSON.parse(leer('package.json')).version, JSON.parse(leer('.claude-plugin/plugin.json')).version));
test('imágenes fijas livianas', () => {
  for (const s of skills) { const d = join(raiz, 'skills', s, 'assets'); if (existsSync(d)) for (const f of readdirSync(d).filter((x) => x.endsWith('.webp'))) assert.ok(statSync(join(d, f)).size < 125_000, f); }
});
test('película completa y liviana', () => {
  const html = ['taller-camaras', 'pescado-sal', 'teclado-piezas'].map((n) => leer(`skills/escena-prerenderizada/assets/${n}.html`)).join('\n');
  for (const [, carpeta, total] of html.matchAll(/carpeta: '([^']+)', total: (\d+)/g)) {
    const d = join(raiz, 'skills/escena-prerenderizada/assets', carpeta), fs = readdirSync(d).sort();
    assert.deepEqual(fs, Array.from({ length: Number(total) }, (_, i) => `${String(i).padStart(3, '0')}.webp`), carpeta);
    assert.ok(fs.reduce((n, f) => n + statSync(join(d, f)).size, 0) < 4_000_000, `${carpeta} pesa demasiado`);
  }
});
