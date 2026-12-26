#!/usr/bin/env node
// Revisor de interfaces de Telar. Sin dependencias.
// node revisar.mjs <archivo|carpeta>... [--json] [--solo-errores] [--todo]
// Muestra hasta 3 lugares por regla (--todo los muestra todos) y omite archivos ya compilados.
// Sale con código 1 si hay errores. Para silenciar una línea: comentario "telar-ignora <regla>" en ella o en la anterior.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const TIPOS = new Set(['.html', '.htm', '.css', '.scss', '.js', '.mjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte', '.astro']);
const SALTAR = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage', 'vendor']);
const MARCADO = /\.(html?|jsx|tsx|vue|svelte|astro)$/;

const borrar = (s) => s.replace(/[^\n]/g, ' ');
const sinComentarios = (s) => s.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, borrar).replace(/(^|[\s;{}(,])\/\/[^\n]*/g, (m, a) => a + borrar(m.slice(a.length)));
const lineaDe = (s, i) => { let n = 1; for (let k = 0; k < i; k++) if (s.charCodeAt(k) === 10) n++; return n; };
function* todos(re, s) { for (const m of s.matchAll(re)) yield m; }
const simple = (re, filtro) => function* (a) { for (const m of todos(re, a.limpio)) if (!filtro || filtro(m, a)) yield m.index; };

/** Recorre las etiquetas respetando comillas y llaves anidadas, que en JSX traen ">" y "}" adentro. */
function etiquetas(a) {
  if (a._e) return a._e;
  const s = a.limpio, salida = [];
  for (const m of todos(/<([A-Za-z][\w.-]*)(?=[\s/>])/g, s)) {
    let i = m.index + m[0].length, llaves = 0, comilla = '';
    for (; i < s.length; i++) {
      const c = s[i];
      if (comilla) { if (c === '\\') i++; else if (c === comilla) comilla = ''; }
      else if (c === '"' || c === "'" || (c === '`' && llaves)) comilla = c;
      else if (c === '{') llaves++;
      else if (c === '}') llaves--;
      else if (c === '>' && llaves <= 0) break;
      else if (c === '<' && !llaves) break;
    }
    if (s[i] !== '>') continue;
    const nombre = m[1], atr = s.slice(m.index + m[0].length, i), sola = atr.endsWith('/');
    let dentro = '';
    if (!sola && /^(button|a|canvas)$/.test(nombre)) { const fin = s.indexOf(`</${nombre}>`, i); dentro = fin < 0 ? '' : s.slice(i + 1, fin); }
    salida.push({ nombre, atr, dentro, sola, i: m.index });
  }
  return (a._e = salida);
}
const tiene = (e, ...n) => n.some((x) => new RegExp(`(?:^|\\s)${x}(?=[\\s=/]|$)`, 'i').test(e.atr)) || /\{\s*\.\.\./.test(e.atr);
const valor = (e, n) => e.atr.match(new RegExp(`(?:^|\\s)${n}\\s*=\\s*[{]?["'\`]?([^"'\`}\\s>]+)`, 'i'))?.[1];
const etiqueta = (nombres, falla) => function* (a) { for (const e of etiquetas(a)) if (nombres.includes(e.nombre) && falla(e, a)) yield e.i; };
/** ¿Hay algo que un lector de pantalla pueda leer? Un componente propio (<Icono/>) cuenta como icono. */
// Un elemento vacío con id suele llenarse desde JavaScript: eso lo comprueba mirar.mjs en la página dibujada.
const mudo = (e) => !tiene(e, 'aria-label', 'aria-labelledby', 'title') && !e.dentro
  .replace(/<svg[\s\S]*?<\/svg>/g, (x) => (/<title|aria-label/.test(x) ? 'x' : ''))
  .replace(/<img\b[^>]*\balt\s*=\s*["'][^"']+["'][^>]*>/g, 'x').replace(/<[^>]*aria-label[^>]*>/g, 'x')
  .replace(/<[^>]+>/g, '').trim();

const bloquesCss = (a) => a._b ??= [...todos(/([^{};]*)\{([^{}]*)\}/g, a.limpio)].map((m) => ({ sel: m[1].trim(), cuerpo: m[2], i: m.index + m[1].length }));
const prop = (cuerpo, nombre) => cuerpo.match(new RegExp(`(?:^|[;\\s])${nombre}\\s*:\\s*([^;]+)`, 'i'))?.[1].trim();

const NOMBRES = { white: '#ffffff', black: '#000000' };
/** Color CSS opaco a [r, g, b] de 0 a 1. Devuelve null si es transparente o no se puede saber. */
export function aRgb(v) {
  v = (NOMBRES[v?.trim().toLowerCase()] ?? v ?? '').trim().toLowerCase();
  let h = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/)?.[1];
  if (h) { if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16) / 255); }
  const f = v.match(/^(rgba?|hsla?|oklch)\(([^()]*)\)$/); if (!f) return null;
  const [canales, alfa] = f[2].split('/'), p = canales.trim().split(/[\s,]+/), a = alfa?.trim() ?? (p.length > 3 ? p[3] : '1');
  if (p.length < 3 || (a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a)) !== 1) return null;
  const n = p.slice(0, 3).map(parseFloat); if (n.some(Number.isNaN)) return null;
  const limite = (x) => Math.min(1, Math.max(0, x));
  if (f[1].startsWith('rgb')) return n.map((x, k) => limite(p[k].endsWith('%') ? x / 100 : x / 255));
  if (f[1].startsWith('hsl')) { const [H, S, L] = [n[0], n[1] / 100, n[2] / 100], q = S * Math.min(L, 1 - L); return [0, 8, 4].map((k) => { const t = (k + H / 30 + 36) % 12; return limite(L - q * Math.max(-1, Math.min(t - 3, 9 - t, 1))); }); }
  const L = p[0].endsWith('%') ? n[0] / 100 : n[0], C = p[1].endsWith('%') ? n[1] * 0.004 : n[1], T = (n[2] * Math.PI) / 180, x = C * Math.cos(T), y = C * Math.sin(T);
  const l = (L + 0.3963377774 * x + 0.2158037573 * y) ** 3, m = (L - 0.1055613458 * x - 0.0638541728 * y) ** 3, z = (L - 0.0894841775 * x - 1.291485548 * y) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * z, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * z, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * z]
    .map((c) => limite(c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
}
const luz = (rgb) => rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
export function contraste(a, b) {
  const x = aRgb(a), y = aRgb(b);
  if (!x || !y) return null;
  const [m, n] = [luz(x), luz(y)].sort((p, q) => q - p);
  return (m + 0.05) / (n + 0.05);
}

/** nivel: error (rompe el uso), aviso (rinde o se siente mal), consejo (se ve genérico; puede ser decisión). */
export const REGLAS = [
  // Acceso
  { id: 'zoom-bloqueado', nivel: 'error', que: 'El viewport impide ampliar la página.', busca: simple(/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/gi) },
  { id: 'foco-borrado', nivel: 'error', que: 'Se quita el contorno de foco y no hay :focus-visible que lo reemplace.', busca: function* (a) {
    if (/focus-visible/.test(a.limpio)) return;
    for (const m of todos(/outline\s*:\s*(none|0)\b|\b(?:focus:)?outline-(?:none|hidden)\b/g, a.limpio)) {
      const linea = a.limpio.slice(a.limpio.lastIndexOf('\n', m.index) + 1, (a.limpio.indexOf('\n', m.index) + 1 || a.limpio.length + 1) - 1);
      if (!/focus(-within)?:(ring|border|outline-\d|shadow)/.test(linea)) yield m.index;
    }
  } },
  { id: 'imagen-sin-alt', nivel: 'error', marcado: true, que: 'Imagen sin alt. Si es decorativa, usa alt="".', busca: etiqueta(['img'], (e) => !tiene(e, 'alt')) },
  { id: 'boton-sin-nombre', nivel: 'error', marcado: true, que: 'Botón solo con icono y sin nombre accesible.', busca: etiqueta(['button'], (e) => !e.sola && !(tiene(e, 'id') && !e.dentro.trim()) && mudo(e)) },
  { id: 'campo-sin-etiqueta', nivel: 'error', marcado: true, que: 'Campo sin etiqueta. El placeholder no cuenta: desaparece al escribir.', busca: etiqueta(['input', 'textarea', 'select'], (e, a) => {
    if (/^(hidden|submit|button|reset|image)$/i.test(valor(e, 'type') ?? '') || tiene(e, 'hidden', 'aria-label', 'aria-labelledby', 'title')) return false;
    const antes = a.limpio.slice(0, e.i);
    if (antes.lastIndexOf('<label') > antes.lastIndexOf('</label')) return false;
    const id = valor(e, 'id');
    return !(id && new RegExp(`(?:for|htmlFor)\\s*=\\s*[{]?["'\`]?${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=["'\`}\\s>])`).test(a.limpio));
  }) },
  { id: 'div-boton', nivel: 'error', marcado: true, que: 'Elemento con clic que no se alcanza con teclado. Usa <button>.', busca: etiqueta(['div', 'span', 'li', 'p', 'section'], (e) => /(?:^|\s)(?:onclick|onClick|@click|v-on:click|on:click)\s*=/.test(e.atr) && !tiene(e, 'role')) },
  { id: 'enlace-sin-nombre', nivel: 'error', marcado: true, que: 'Enlace solo con icono y sin nombre accesible.', busca: etiqueta(['a'], (e) => tiene(e, 'href') && !e.sola && !(tiene(e, 'id') && !e.dentro.trim()) && mudo(e)) },
  { id: 'tabindex-positivo', nivel: 'error', marcado: true, que: 'tabindex mayor que 0 altera el orden del teclado en toda la página.', busca: function* (a) { for (const e of etiquetas(a)) if (Number(valor(e, 'tabindex')) > 0) yield e.i; } },
  { id: 'pegar-bloqueado', nivel: 'error', que: 'Se bloquea el pegado: rompe gestores de contraseñas.', busca: simple(/onpaste\s*=\s*["'{][^"'}]*(?:preventDefault|return false)|addEventListener\(\s*['"]paste['"][^)]*preventDefault/gi) },
  { id: 'sin-idioma', nivel: 'error', marcado: true, que: '<html> sin lang: los lectores de pantalla pronuncian mal.', busca: etiqueta(['html', 'Html'], (e) => !tiene(e, 'lang')) },
  { id: 'sin-viewport', nivel: 'error', marcado: true, que: 'Documento sin meta viewport: en el celular se ve encogido.', busca: function* (a) { const i = a.limpio.search(/<head\b/i); if (i >= 0 && /\.html?$/.test(a.ruta) && !/name\s*=\s*["']viewport/i.test(a.limpio)) yield i; } },
  { id: 'contraste-bajo', nivel: 'error', que: 'Texto con contraste menor a 4.5:1 sobre su propio fondo (3:1 si es grande).', busca: function* (a) {
    const vars = {}; // una variable con más de un valor (modo oscuro, temas) no se puede juzgar desde el código
    for (const m of todos(/(--[\w-]+)\s*:\s*([^;{}]+)/g, a.limpio)) { const v = m[2].trim(); vars[m[1]] = m[1] in vars && vars[m[1]] !== v ? null : v; }
    const ver = (v) => v?.replace(/var\((--[\w-]+)\)/g, (x, n) => vars[n] ?? 'desconocido');
    for (const b of bloquesCss(a)) {
      const texto = ver(prop(b.cuerpo, 'color')), fondo = ver(prop(b.cuerpo, 'background(?:-color)?'));
      const r = contraste(texto, fondo); if (!r) continue;
      const px = parseFloat(prop(b.cuerpo, 'font-size')) * (/rem|em/.test(prop(b.cuerpo, 'font-size') ?? '') ? 16 : 1);
      if (r < (px >= 24 ? 3 : 4.5)) yield b.i;
    }
  } },
  { id: 'texto-relleno', nivel: 'error', que: 'Texto de relleno. El diseño se decide con contenido real.', busca: simple(/lorem ipsum/gi) },
  // Movimiento
  { id: 'transicion-total', nivel: 'aviso', que: 'transition: all anima también lo que no querías. Nombra las propiedades.', busca: simple(/transition(?:-property)?\s*:\s*all\b|\btransition-all\b/g) },
  { id: 'anima-maquetacion', nivel: 'aviso', que: 'Animar tamaño o posición obliga a recalcular la página. Usa transform, opacity o clip-path.', busca: simple(/transition(?:-property)?\s*:[^;}"]*?(?<![\w-])(width|height|top|left|right|bottom|margin|padding)(?![\w-])/g) },
  { id: 'sin-movimiento-reducido', nivel: 'aviso', proyecto: true, que: 'Hay animación y nadie consulta prefers-reduced-motion.' },
  { id: 'bucle-infinito', nivel: 'aviso', que: 'Animación sin fin. Si dura más de 5 s junto a contenido, necesita un control de pausa.', busca: simple(/animation(?:-iteration-count)?\s*:[^;}"]*\binfinite\b/g) },
  { id: 'video-sin-control', nivel: 'aviso', marcado: true, que: 'Video que arranca solo y en bucle, sin controles. Agrega un botón de pausa o controls.', busca: etiqueta(['video'], (e, a) => tiene(e, 'autoplay') && tiene(e, 'loop') && !tiene(e, 'controls') && !/\.pause\(/.test(a.limpio)) },
  { id: 'rueda-secuestrada', nivel: 'aviso', que: 'Se cancela la rueda del mouse: el visitante pierde el control del scroll.', busca: simple(/addEventListener\(\s*['"]wheel['"][\s\S]{0,300}?preventDefault/g) },
  // 3D
  { id: 'densidad-sin-tope', nivel: 'aviso', que: 'Densidad de píxeles sin tope: una pantalla 3x dibuja nueve veces más. Usa Math.min(devicePixelRatio, 2).', busca: simple(/setPixelRatio\(\s*(?:window\.)?devicePixelRatio\s*\)/g) },
  { id: 'three-sin-version', nivel: 'aviso', que: 'three.js sin versión fija: cualquier día cambia y rompe la escena.', busca: simple(/https:\/\/(?:cdn\.jsdelivr\.net\/npm|unpkg\.com|esm\.sh)\/three(?:@latest)?(?=[/"'?])/g) },
  { id: 'escena-sin-limpieza', nivel: 'aviso', que: 'Se crea un renderer en un componente y nunca se libera con dispose().', busca: function* (a) { if (/\.(jsx|tsx|vue|svelte)$/.test(a.ruta) && !/\.dispose\(/.test(a.limpio)) yield* simple(/new\s+(?:THREE\.)?WebG(?:L|PU)Renderer\b/g)(a); } },
  { id: 'lienzo-mudo', nivel: 'aviso', marcado: true, que: 'Canvas sin aria-hidden, aria-label ni contenido alterno.', busca: etiqueta(['canvas'], (e) => !/(?:^|\s)aria-/.test(e.atr) && !tiene(e, 'role') && !e.dentro.trim()) },
  // Carga
  { id: 'imagen-sin-medidas', nivel: 'aviso', marcado: true, que: 'Imagen sin width y height: la página salta cuando carga.', busca: etiqueta(['img'], (e) => !(tiene(e, 'width') && tiene(e, 'height')) && !/aspect-|\bh-\d|\bsize-|\bh-full/.test(e.atr) && !/data:|\.svg/.test(valor(e, 'src') ?? '')) },
  // Tamaños
  { id: 'texto-diminuto', nivel: 'aviso', que: 'Texto menor a 12 px.', busca: simple(/font-size\s*:\s*([\d.]+)(px|rem)\b/g, (m) => m[1] * (m[2] === 'rem' ? 16 : 1) < 12) },
  { id: 'alto-100vh', nivel: 'consejo', que: 'En el celular 100vh queda tapado por la barra del navegador. Usa 100svh o 100dvh.', busca: simple(/(?<![\w-])(?:min-)?height\s*:\s*100vh\b|(?<![\w-])(?:min-)?h-screen\b/g, (m, a) => !/height\s*:\s*100[sd]vh/.test(a.limpio.slice(m.index, m.index + 90))) },
  // Señales de plantilla
  { id: 'texto-degradado', nivel: 'consejo', que: 'Texto relleno con degradado: seña común de página generada.', busca: simple(/background-clip\s*:\s*text\b|\bbg-clip-text\b/g, (m, a) => !/-webkit-$/.test(a.limpio.slice(m.index - 8, m.index))) },
  { id: 'degradado-morado', nivel: 'consejo', que: 'Degradado de morado a azul, el más repetido de todos.', busca: simple(/gradient\([^;]*#(?:667eea|764ba2|6366f1|8b5cf6|7c3aed|a855f7)[^;]*|\bfrom-(?:purple|violet|indigo)-\d+[^"'`]*\bto-(?:blue|pink|indigo|purple|cyan)-\d+/gi) },
  { id: 'rotulo-mayusculas', nivel: 'consejo', que: 'Rótulo en mayúsculas espaciadas. Si está sobre cada título, sobra.', busca: function* (a) {
    for (const b of bloquesCss(a)) if (/text-transform\s*:\s*uppercase/.test(b.cuerpo) && /letter-spacing\s*:\s*\.?0?\.?[1-9]/.test(b.cuerpo)) yield b.i;
    yield* simple(/\buppercase\b[^"'`]*\btracking-wide|\btracking-wide\w*[^"'`]*\buppercase\b/g)(a);
  } },
  { id: 'borde-lateral', nivel: 'consejo', que: 'Tarjeta redondeada con franja de color a un lado.', busca: function* (a) { for (const b of bloquesCss(a)) if (/border-left\s*:\s*[3-9]px\s+solid/.test(b.cuerpo) && /border-radius\s*:\s*[^0;]/.test(b.cuerpo)) yield b.i; } },
  { id: 'emoji-icono', nivel: 'consejo', marcado: true, que: 'Emoji como icono: cambia en cada sistema. Usa SVG.', busca: simple(/<(button|h[1-4]|a)\b[^>]*>[^<]*\p{Extended_Pictographic}/giu) },
];

/** Vacía trazos SVG e imágenes incrustadas largas: no tienen nada que revisar y hacen lentísimas las expresiones. */
const sinTrazos = (s) => s.replace(/(\b(?:d|points|src|href|xlink:href)\s*=\s*)(["'])([^"'<>]{60,})\2/g, (m, a, q, v) => a + q + v.slice(0, 40) + '\n'.repeat(v.slice(40).split('\n').length - 1) + q);
export function revisarTexto(ruta, original) {
  const texto = sinTrazos(original);
  const a = { ruta, texto, limpio: sinComentarios(texto) }, lineas = texto.split('\n'), salida = [], vistos = new Set();
  for (const r of REGLAS) {
    if (r.proyecto || (r.marcado && !MARCADO.test(ruta))) continue;
    for (const i of r.busca(a)) {
      const linea = lineaDe(a.limpio, i + (a.limpio.slice(i).match(/^\s*/)[0].length));
      const cerca = `${lineas[linea - 2] ?? ''}\n${lineas[linea - 1]}`;
      if (new RegExp(`telar-ignora[^\\n]*\\b${r.id}\\b`).test(cerca)) continue;
      const repetido = `${r.id}:${r.id === 'zoom-bloqueado' ? linea : i}`; // el viewport puede fallar por dos motivos en una línea
      if (vistos.has(repetido)) continue;
      vistos.add(repetido);
      salida.push({ ruta, linea, regla: r.id, nivel: r.nivel, que: r.que });
    }
  }
  return salida;
}
export function revisar(archivos) { // [{ ruta, texto }]
  const salida = archivos.flatMap((f) => revisarTexto(f.ruta, f.texto));
  const mueve = /@keyframes|requestAnimationFrame|\bgsap\b|framer-motion|motion\/react|\.animate\(/;
  const conMovimiento = archivos.find((f) => mueve.test(sinComentarios(f.texto)));
  if (conMovimiento && !archivos.some((f) => /prefers-reduced-motion|useReducedMotion|motion-(?:reduce|safe):/.test(f.texto))) {
    const r = REGLAS.find((x) => x.proyecto);
    salida.push({ ruta: conMovimiento.ruta, linea: lineaDe(conMovimiento.texto, conMovimiento.texto.search(mueve)), regla: r.id, nivel: r.nivel, que: r.que });
  }
  return salida;
}
/** Código que nadie edita a mano: con huella en el nombre o con líneas enormes. Revisarlo solo repite lo del original. */
export const compilado = (ruta, texto) => /\.(js|mjs|css)$/.test(ruta) && (/[-.](?=[\w-]*\d)[\w-]{8,}\.(js|mjs|css)$/.test(ruta) || texto.split('\n').some((l) => l.length > 5000));

function juntar(ruta) {
  const s = statSync(ruta);
  if (s.isFile()) return [ruta];
  return readdirSync(ruta).filter((n) => !SALTAR.has(n)).flatMap((n) => {
    const p = join(ruta, n);
    return statSync(p).isDirectory() ? juntar(p) : TIPOS.has(extname(p)) && !/\.min\.|\.(test|spec|stories)\./.test(p) ? [p] : [];
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), rutas = args.filter((x) => !x.startsWith('--'));
  if (!rutas.length) { console.error('Uso: node revisar.mjs <archivo|carpeta>... [--json] [--solo-errores]'); process.exit(2); }
  const todosLosArchivos = rutas.flatMap(juntar).map((ruta) => ({ ruta: relative(process.cwd(), ruta) || ruta, texto: readFileSync(ruta, 'utf8') }));
  const archivos = todosLosArchivos.filter((f) => !compilado(f.ruta, f.texto)), omitidos = todosLosArchivos.length - archivos.length;
  let h = revisar(archivos);
  if (args.includes('--solo-errores')) h = h.filter((x) => x.nivel === 'error');
  if (args.includes('--json')) console.log(JSON.stringify(h, null, 2));
  else {
    const orden = { error: 0, aviso: 1, consejo: 2 };
    const grupos = Map.groupBy ? Map.groupBy(h, (x) => x.regla) : h.reduce((m, x) => m.set(x.regla, [...(m.get(x.regla) ?? []), x]), new Map());
    for (const [regla, g] of [...grupos].sort(([, p], [, q]) => orden[p[0].nivel] - orden[q[0].nivel] || q.length - p.length)) {
      console.log(`${g[0].nivel}  ${regla}${g.length > 1 ? ` (${g.length})` : ''}\n  ${g[0].que}`);
      const muestra = args.includes('--todo') ? g : g.slice(0, 3);
      for (const x of muestra) console.log(`    ${x.ruta}:${x.linea}`);
      if (g.length > muestra.length) console.log(`    y ${g.length - muestra.length} más`);
    }
    const n = (k) => h.filter((x) => x.nivel === k).length;
    console.log(`\n${archivos.length} archivo${archivos.length === 1 ? '' : 's'}. Errores: ${n('error')}. Avisos: ${n('aviso')}. Consejos: ${n('consejo')}.${omitidos ? ` Omitidos por estar compilados: ${omitidos}.` : ''}`);
  }
  process.exit(h.some((x) => x.nivel === 'error') ? 1 : 0);
}
