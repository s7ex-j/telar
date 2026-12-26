"""Convierte un video (del celular, por ejemplo) en una película para pelicula.js.

  pip install pillow numpy imageio-ffmpeg        (usa el ffmpeg del equipo si ya existe)
  python3 desde-video.py giro.mp4 pagina/pelicula --cuadros 90 --desde 1.5 --hasta 9

De cada tramo del video elige el cuadro más nítido, porque al grabar a mano siempre hay algunos movidos.
Salen las carpetas h/ (apaisada, 1600 × 900) y v/ (vertical, 720 × 1280), y prueba.html para verla con el scroll.
--foco x,y dice qué parte conservar al recortar (0 a 1; por defecto el centro). --solo h o --solo v hace una sola.
--reves la recorre hacia atrás.
"""
import argparse, json, os, re, shutil, subprocess, sys
import numpy as np
from PIL import Image

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('video'); p.add_argument('salida')
p.add_argument('--cuadros', type=int, default=90); p.add_argument('--desde', type=float, default=0); p.add_argument('--hasta', type=float)
p.add_argument('--foco', default='.5,.5'); p.add_argument('--foco-vertical'); p.add_argument('--calidad', type=int, default=72)
p.add_argument('--solo', choices=['h', 'v']); p.add_argument('--reves', action='store_true')
a = p.parse_args()

ff = shutil.which('ffmpeg')
if not ff:
    try: import imageio_ffmpeg; ff = imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError: sys.exit('Falta ffmpeg: pip install imageio-ffmpeg')
if not os.path.exists(a.video): sys.exit(f'No existe {a.video}')

tramo = ['-ss', str(a.desde)] + (['-to', str(a.hasta)] if a.hasta else [])
info = subprocess.run([ff, '-hide_banner', '-i', a.video], capture_output=True, text=True).stderr
if 'Video:' not in info: sys.exit('Ese archivo no tiene video.')
if re.search(r'arib-std-b67|smpte2084', info): print('Aviso: el video es HDR y los colores pueden salir lavados. Grabar sin HDR, o convertirlo antes a SDR.')


def leer(filtro, modo):
    """Abre el video en un solo sentido y entrega cuadro por cuadro. ffmpeg ya endereza los del celular."""
    prueba = subprocess.run([ff, '-v', 'error', *tramo, '-i', a.video, '-vf', filtro, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True).stdout
    if not prueba: sys.exit('No se pudo leer ese tramo del video.')
    import io; w, h = Image.open(io.BytesIO(prueba)).size; canales = 1 if modo == 'gray' else 3
    t = subprocess.Popen([ff, '-v', 'error', *tramo, '-i', a.video, '-vf', filtro, '-fps_mode', 'passthrough', '-pix_fmt', modo, '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    while len(b := t.stdout.read(w * h * canales)) == w * h * canales: yield np.frombuffer(b, np.uint8).reshape((h, w) if canales == 1 else (h, w, 3))
    t.wait()


# 1. Nitidez de cada cuadro, en chico: cuánto cambia cada punto respecto de sus vecinos
nitidez = []
for g in leer('scale=480:-2', 'gray'):
    g = g.astype(np.int16); nitidez.append(float(np.abs(4 * g[1:-1, 1:-1] - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:]).mean()))
n = len(nitidez)
if n < 24: sys.exit(f'El tramo solo tiene {n} cuadros. Hace falta al menos un segundo de video.')
total = min(a.cuadros, n)
if total < a.cuadros: print(f'El tramo tiene {n} cuadros: la película tendrá {total}.')
# 2. El mejor de cada tramo, sin alejarse del centro para que el avance siga parejo
elegidos = []
for i in range(total):
    c = (i + .5) * n / total; medio = max(.5, n / total * .4); r = range(max(0, int(np.ceil(c - medio))), min(n, int(c + medio) + 1)) or [int(c)]
    elegidos.append(max(r, key=lambda k: nitidez[k]))
elegidos = sorted(set(elegidos)); total = len(elegidos); lugar = {k: i for i, k in enumerate(elegidos)}
cerca = max(12, round(n / total * 4)) # se compara con sus vecinos: una pared lisa no está movida, solo es lisa
movidos = sum(nitidez[k] < .55 * max(nitidez[max(0, k - cerca):k + cerca + 1]) for k in elegidos)

# 3. Recortar y guardar
def par(t): return [float(x) for x in t.split(',')]
foco = {'h': par(a.foco), 'v': par(a.foco_vertical or a.foco)}; medidas = {'h': (1600, 900), 'v': (720, 1280)}; tomas = [a.solo] if a.solo else ['h', 'v']; pesos = {t: 0 for t in tomas}
for t in tomas:
    d = os.path.join(a.salida, t); os.makedirs(d, exist_ok=True)
    for f in os.listdir(d):
        if re.fullmatch(r'\d{3}\.webp', f): os.remove(os.path.join(d, f)) # de una corrida anterior
for k, m in enumerate(leer('null', 'rgb24')):
    if k not in lugar: continue
    im = Image.fromarray(m); i = lugar[k]; i = total - 1 - i if a.reves else i
    for t in tomas:
        w, h = medidas[t]; e = min(im.width / w, im.height / h); cw, ch = w * e, h * e; x, y = (im.width - cw) * foco[t][0], (im.height - ch) * foco[t][1]
        s = min(1, e) # nunca agrandar: solo pesaría más
        ruta = os.path.join(a.salida, t, f'{i:03d}.webp'); im.resize((round(w * s), round(h * s)), Image.LANCZOS, (x, y, x + cw, y + ch)).save(ruta, quality=a.calidad, method=6); pesos[t] += os.path.getsize(ruta)

aqui = os.path.dirname(os.path.abspath(__file__)); modulo = open(os.path.join(aqui, '..', 'assets', 'pelicula.js'), encoding='utf-8').read()
lista = [{'carpeta': t, 'total': total, 'foco': [.5, .5], **({'si': '(max-aspect-ratio: 1/1)'} if t == 'v' and len(tomas) == 2 else {})} for t in reversed(tomas)]
open(os.path.join(a.salida, 'prueba.html'), 'w', encoding='utf-8').write(f'''<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Prueba de la película</title>
<style>body{{margin:0;background:#111}}canvas{{position:fixed;inset:0;width:100%;height:100%}}section{{height:600vh}}</style>
<canvas id="c" aria-hidden="true"></canvas><section data-de="0" data-a="1"></section>
<script>{modulo}
crearPelicula({{ lienzo: document.getElementById('c'), secciones: [...document.querySelectorAll('section')], tomas: {json.dumps(lista)} }});</script></html>''')
print(f'{total} cuadros de {n}. ' + ', '.join(f'{t}/: {pesos[t] / 1e6:.2f} MB' for t in tomas) + f'. Abrir {os.path.join(a.salida, "prueba.html")}')
if movidos: print(f'{movidos} cuadros salieron movidos incluso escogiendo: grabar más lento o con más luz.')
