#!/usr/bin/env node
// Abre la página en un navegador, la captura en varios tamaños y mide lo que el código no muestra.
// node mirar.mjs <archivo.html | http://...> [--salida carpeta] [--alturas 0,50,100]
// Requiere Playwright: npm i -D playwright && npx playwright install chromium
import { mkdirSync, existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const args = process.argv.slice(2), opcion = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const destino = args.find((x, i) => !x.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!destino) { console.error('Uso: node mirar.mjs <archivo.html | http://...> [--salida carpeta] [--alturas 0,50,100]'); process.exit(2); }
let chromium;
for (const base of [process.cwd(), import.meta.dirname ?? '.']) for (const n of ['playwright', 'playwright-core', '@playwright/test']) {
  try { chromium ??= createRequire(join(base, 'x.js'))(n).chromium; } catch { /* probar el siguiente */ }
}
if (!chromium) { console.error('Falta Playwright: npm i -D playwright && npx playwright install chromium'); process.exit(2); }

const url = existsSync(destino) ? pathToFileURL(resolve(destino)).href : destino;
const salida = opcion('--salida', 'capturas'), alturas = opcion('--alturas', '0,50,100').split(',').map(Number);
mkdirSync(salida, { recursive: true });
const VISTAS = [
  { n: 'celular', width: 360, height: 740, tactil: true }, { n: 'tableta', width: 768, height: 1024, tactil: true },
  { n: 'intermedia', width: 1100, height: 760 }, { n: 'laptop', width: 1366, height: 680 }, { n: 'escritorio', width: 1440, height: 900 }, { n: 'sin-movimiento', width: 1440, height: 900, reducido: true },
];

/** Corre dentro de la página. */
function medir(tactil) {
  const h = [], visible = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const quien = (e) => `<${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}> "${(e.textContent || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
  const ancho = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > ancho + 1) {
    const culpable = [...document.body.querySelectorAll('*')].find((e) => visible(e) && e.getBoundingClientRect().right > ancho + 1 && !e.closest('svg'));
    h.push(`error: la página se desborda ${document.documentElement.scrollWidth - ancho} px a lo ancho${culpable ? `, por ${quien(culpable)}` : ''}`);
  }
  const n1 = [...document.querySelectorAll('h1')].filter(visible).length;
  if (n1 !== 1) h.push(`aviso: hay ${n1} títulos h1 visibles; conviene uno`);
  let previo = 0;
  for (const t of document.querySelectorAll('h1,h2,h3,h4,h5,h6')) { if (!visible(t)) continue; const k = +t.tagName[1]; if (previo && k > previo + 1) h.push(`aviso: salto de h${previo} a h${k} en ${quien(t)}`); previo = k; }
  const marca = document.body.innerText.match(/[^\n]{0,24}(?:por confirmar|\[[^\]\n]{3,40}\]|lorem ipsum|XXX)[^\n]{0,16}/i);
  if (marca) h.push(`error: dato pendiente a la vista: "${marca[0].trim()}". Quitarlo de la página y avisar en la entrega`);
  if (!document.title.trim()) h.push('error: falta el título de la página');
  if (!document.querySelector('meta[name=description]')?.content) h.push('aviso: falta la descripción para buscadores');
  const minimo = tactil ? 44 : 24;
  for (const e of document.querySelectorAll('a[href],button,input,select,textarea,summary,[role=button]')) {
    if (!visible(e) || e.type === 'hidden') continue;
    if (e.matches('a') && getComputedStyle(e).display === 'inline') continue; // enlaces dentro de un párrafo
    const r = e.getBoundingClientRect(), caja = e.closest('label')?.getBoundingClientRect() ?? r;
    if (Math.max(r.height, caja.height) < minimo - 0.5 || Math.max(r.width, caja.width) < minimo - 0.5) h.push(`aviso: área de toque de ${Math.round(r.width)}×${Math.round(r.height)} px en ${quien(e)}; mínimo ${minimo}`);
  }
  // Nombres accesibles, ya con lo que JavaScript haya escrito.
  for (const e of document.querySelectorAll('a[href],button,[role=button],input,select,textarea')) {
    if (!visible(e) || /^(hidden|submit|button|reset)$/.test(e.type) && e.matches('input')) continue;
    const ref = e.getAttribute('aria-labelledby')?.split(' ').some((id) => document.getElementById(id)?.textContent.trim());
    const nombre = e.getAttribute('aria-label')?.trim() || ref || e.title || [...(e.labels ?? [])].some((l) => l.textContent.trim())
      || (!e.matches('input,select,textarea') && (e.textContent.trim() || e.querySelector('img[alt]:not([alt=""]),svg title,[aria-label]')));
    if (!nombre) h.push(`error: sin nombre accesible: ${e.outerHTML.replace(/\s+/g, ' ').slice(0, 70)}`);
  }
  // Contraste con los colores que de verdad se pintan. Si detrás hay imagen, lienzo o transparencia, no opina.
  const pincel = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const color = (c) => { pincel.clearRect(0, 0, 1, 1); pincel.fillStyle = c; pincel.fillRect(0, 0, 1, 1); return [...pincel.getImageData(0, 0, 1, 1).data]; };
  const luz = (c) => c.slice(0, 3).map((x) => (x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4).reduce((t, x, k) => t + x * [0.2126, 0.7152, 0.0722][k], 0);
  const fijos = [...document.querySelectorAll('canvas,video')].map((e) => e.getBoundingClientRect());
  const vistos = new Set(), nodos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (nodos.nextNode()) {
    const e = nodos.currentNode.parentElement;
    if (!nodos.currentNode.data.trim() || vistos.has(e) || !visible(e) || e.closest('script,style,noscript,svg,canvas,[disabled],[aria-disabled=true],[aria-hidden=true]')) continue;
    vistos.add(e);
    let fondo = null, dudoso = false;
    for (let p = e; p && !fondo && !dudoso; p = p.parentElement) {
      const s = getComputedStyle(p), c = color(s.backgroundColor);
      if (s.backgroundImage !== 'none' || Number(s.opacity) < 1) dudoso = true;
      else if (c[3] === 255) fondo = c;
      else if (c[3] > 0) dudoso = true;
    }
    const r = e.getBoundingClientRect(), s = getComputedStyle(e), texto = color(s.color);
    const propio = (() => { for (let p = e; p && p !== document.body; p = p.parentElement) if (color(getComputedStyle(p).backgroundColor)[3] === 255) return true; return false; })();
    if (dudoso || texto[3] < 255 || (!propio && fijos.some((f) => f.left < r.right && f.right > r.left))) continue;
    const [a, b] = [luz(texto), luz(fondo ?? [255, 255, 255])].sort((x, y) => y - x), k = (a + 0.05) / (b + 0.05), px = parseFloat(s.fontSize);
    const pide = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5;
    if (k < pide) h.push(`error: contraste ${k.toFixed(1)}:1 en ${quien(e)}; necesita ${pide}:1`);
  }
  for (const i of document.images) if (i.complete && !i.naturalWidth && i.src) h.push(`error: imagen rota ${i.src.split('/').pop()}`);
  for (const e of document.querySelectorAll('h1,h2,h3,p,a,button,span,b,strong,td')) if (visible(e) && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX === 'hidden') h.push(`aviso: texto cortado en ${quien(e)}`);
  return h;
}

/** Controles que se salen de su caja o quedan debajo de otra cosa. Abre los desplegables, porque lo que falla suele estar dentro. */
async function medirControles() {
  const h = new Map(), y0 = scrollY, espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const quien = (e) => `<${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''}> "${(e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
  const plegados = [...document.querySelectorAll('details')].map((d) => [d, d.open, d.getAttribute('name')]);
  for (const [d] of plegados) { d.removeAttribute('name'); d.open = true; } await espera(700);
  const suelto = (e) => /absolute|fixed/.test(getComputedStyle(e).position);
  const listos = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button]')].filter((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !e.closest('[inert],[aria-hidden=true]') && getComputedStyle(e).display !== 'inline');
  for (const e of listos) {
    const r = e.getBoundingClientRect(); if (r.width < 2 || suelto(e)) continue;
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowX)) break; // un carril se desborda a propósito
      const c = p.getBoundingClientRect(), giro = Math.max(0, r.width - e.offsetWidth) / 2, sale = Math.max(r.right - c.right, c.left - r.left) - giro; // un giro leve agranda el rectángulo, no el botón
      if (s.display !== 'contents' && s.display !== 'inline' && sale > 2) { h.set(p, `error: ${quien(e)} se sale ${Math.round(sale)} px de su caja, <${p.tagName.toLowerCase()}${p.id ? `#${p.id}` : p.className ? `.${String(p.className).split(' ')[0]}` : ''}>`); break; }
      if (suelto(p)) break;
    }
  }
  for (const e of listos) {
    let fijo = false, corre = false; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); fijo ||= /fixed|sticky/.test(s.position); corre ||= /auto|scroll/.test(s.overflowX) && p !== document.body && p !== document.documentElement; }
    if (fijo || corre || e.disabled) continue;
    e.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise(requestAnimationFrame);
    const r = e.getBoundingClientRect(), y = r.top + r.height / 2;
    for (const x of [r.left + 6, r.left + r.width / 2, r.right - 6]) {
      const t = document.elementFromPoint(x, y); if (!t || e.contains(t) || t.contains(e) || t.closest('label')?.contains(e)) continue;
      h.set(e, `error: ${quien(e)} queda tapado por ${quien(t)}`); break;
    }
  }
  for (const [d, abierto, nombre] of plegados) { d.open = abierto; if (nombre !== null) d.setAttribute('name', nombre); }
  scrollTo({ top: y0, behavior: 'instant' }); return [...h.values()];
}

/** Fotos estiradas, o recortadas hasta perder más de la mitad. Corre al final, cuando ya cargaron las diferidas. */
function medirFotos() {
  const h = [];
  for (const i of document.images) {
    const w = i.clientWidth, a = i.clientHeight, s = getComputedStyle(i).objectFit;
    if (!i.naturalWidth || w < 40 || a < 40) continue;
    const k = (w / a) / (i.naturalWidth / i.naturalHeight), f = i.currentSrc.startsWith('data:') ? 'imagen incrustada' : i.currentSrc.split('/').pop().slice(0, 40);
    if (s === 'fill' && Math.abs(k - 1) > 0.06) h.push(`error: imagen deformada: ${f}; falta height:auto u object-fit`);
    else if (s === 'cover' && Math.min(k, 1 / k) < 0.5) h.push(`aviso: se ve menos de la mitad de ${f}; confirmar que el recorte sea a propósito`);
  }
  return h;
}

/** Playwright pide su versión exacta de Chromium. Si no está, sirve otra ya instalada o el Chrome del equipo. */
async function abrir() {
  const pide = process.env.NAVEGADOR;
  if (pide) return chromium.launch({ executablePath: pide });
  try { return await chromium.launch(); } catch (e) {
    const casas = [process.env.PLAYWRIGHT_BROWSERS_PATH, '/opt/pw-browsers', join(homedir(), '.cache/ms-playwright'), join(homedir(), 'Library/Caches/ms-playwright'), join(homedir(), 'AppData/Local/ms-playwright')].filter((d) => d && existsSync(d));
    const dentro = ['chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-win/chrome.exe', 'chrome-win64/chrome.exe', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium'];
    for (const c of casas) for (const n of readdirSync(c).filter((x) => /^chromium-\d/.test(x)).sort().reverse()) for (const d of dentro)
      if (existsSync(join(c, n, d))) try { return await chromium.launch({ executablePath: join(c, n, d) }); } catch { /* probar el siguiente */ }
    for (const channel of ['chrome', 'msedge']) try { return await chromium.launch({ channel }); } catch { /* probar el siguiente */ }
    console.error(`No se pudo abrir un navegador. Instala uno con: npx playwright install chromium\n${e.message.split('\n')[0]}`); process.exit(2);
  }
}
const navegador = await abrir();
let errores = 0;
for (const v of VISTAS) {
  const ctx = await navegador.newContext({ viewport: { width: v.width, height: v.height }, hasTouch: !!v.tactil, reducedMotion: v.reducido ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage(), consola = new Set(), perdidos = new Set();
  p.on('pageerror', (e) => consola.add(`error: fallo de JavaScript: ${e.message}`));
  p.on('requestfailed', (r) => perdidos.add(r.url()));
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(1500);
  const lista = await p.evaluate(medir, !!v.tactil);
  for (const y of alturas) {
    await p.evaluate((q) => scrollTo({ top: (q / 100) * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' }), y);
    await p.waitForTimeout(900);
    await p.screenshot({ path: join(salida, `${v.n}-${y}.jpg`), type: 'jpeg', quality: 80 });
  }
  // Agrupados: cien cuadros que faltan no deben tapar los demás hallazgos.
  if (perdidos.size) consola.add(`aviso: no cargó ${[...perdidos][0].slice(0, 100)}${perdidos.size > 1 ? ` y ${perdidos.size - 1} archivos más` : ''}`);
  const todo = [...new Set([...consola, ...lista, ...await p.evaluate(medirFotos), ...await p.evaluate(medirControles)])].sort((a, b) => b.startsWith('error') - a.startsWith('error'));
  errores += todo.filter((x) => x.startsWith('error')).length;
  console.log(`\n${v.n} (${v.width}×${v.height}): ${todo.length ? '' : 'sin hallazgos'}`); todo.slice(0, 20).forEach((x) => console.log(`  ${x}`)); if (todo.length > 20) console.log(`  y ${todo.length - 20} más`);
  await ctx.close();
}
await navegador.close();
console.log(`\nCapturas en ${salida}/. Míralas: los números no dicen si se ve bien.`);
process.exit(errores ? 1 : 0);
