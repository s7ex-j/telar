import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const skill = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'modelado-3d');
const comando = join(skill, 'scripts', 'modelar.mjs');
const ejemplo = join(skill, 'references', 'ejemplo-camara.sculta');
const conCarpeta = (f) => () => { const d = mkdtempSync(join(tmpdir(), 'telar-')); try { f(d); } finally { rmSync(d, { recursive: true, force: true }); } };

test('el motor es el que dice ORIGEN.md y no pide permisos', () => {
  const wasm = readFileSync(join(skill, 'motor/wasm/sculta.wasm'));
  assert.ok(readFileSync(join(skill, 'motor/ORIGEN.md'), 'utf8').includes(createHash('sha256').update(wasm).digest('hex')));
  assert.deepEqual(WebAssembly.Module.imports(new WebAssembly.Module(wasm)), []);
});
test('el ejemplo sale como GLB con sus piezas', conCarpeta((d) => {
  execFileSync(process.execPath, [comando, ejemplo, '--salida', d]);
  const glb = readFileSync(join(d, 'ejemplo-camara.glb'));
  assert.equal(glb.subarray(0, 4).toString(), 'glTF');
  const nombres = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12))).nodes.map((n) => n.name);
  for (const pieza of ['cuerpo', 'tapa', 'aro', 'dial_vel']) assert.ok(nombres.includes(pieza), pieza);
  assert.ok(glb.length < 1_000_000, 'el ejemplo pesa más que el tope del modo ligero');
  assert.ok(existsSync(join(d, 'ejemplo-camara.png')));
}));
test('el primer modelo de la guía funciona', conCarpeta((d) => {
  const guia = readFileSync(join(skill, '../../docs/modelado-3d.md'), 'utf8');
  writeFileSync(join(d, 'taza.sculta'), guia.match(/```\n(units[\s\S]*?)```/)[1]);
  execFileSync(process.execPath, [comando, join(d, 'taza.sculta'), '--salida', d, '--vista', 'ninguna', '--formatos', 'glb,stl']);
  assert.ok(existsSync(join(d, 'taza.stl')));
}));
test('un guion roto no escribe nada', conCarpeta((d) => {
  writeFileSync(join(d, 'mal.sculta'), 'a = box(1,1,');
  const r = spawnSync(process.execPath, [comando, join(d, 'mal.sculta'), '--salida', d], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /line 1/);
  assert.ok(!existsSync(join(d, 'mal.glb')));
}));
