"""Convierte los cuadros PNG de rodar.py en WebP para la web e informa el peso.

  pip install pillow
  python3 empacar.py salida/h pagina/pelicula/h --calidad 62
"""
import argparse, os, re
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

args = argparse.ArgumentParser()
args.add_argument('origen'); args.add_argument('destino')
args.add_argument('--calidad', type=int, default=62); args.add_argument('--ancho', type=int, help='reduce a este ancho')
a = args.parse_args()

cuadros = sorted(f for f in os.listdir(a.origen) if re.fullmatch(r'\d{3}\.png', f))
faltan = sorted(set(range(len(cuadros))) - {int(f[:3]) for f in cuadros})
if not cuadros or faltan: raise SystemExit(f'Secuencia incompleta: faltan {faltan[:8] or "todos"}. Volver a lanzar el render.')
os.makedirs(a.destino, exist_ok=True)


def convertir(f):
    im = Image.open(os.path.join(a.origen, f)).convert('RGB')
    if a.ancho and im.width > a.ancho: im = im.resize((a.ancho, round(im.height * a.ancho / im.width)), Image.LANCZOS)
    ruta = os.path.join(a.destino, f[:3] + '.webp'); im.save(ruta, quality=a.calidad, method=6)
    return os.path.getsize(ruta)


with ThreadPoolExecutor() as p: pesos = list(p.map(convertir, cuadros))
print(f'{len(pesos)} cuadros, {sum(pesos) / 1e6:.2f} MB. Promedio {sum(pesos) / len(pesos) / 1e3:.0f} KB, el mayor {max(pesos) / 1e3:.0f} KB.')
