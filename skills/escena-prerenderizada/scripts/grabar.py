#!/usr/bin/env python3
"""Convierte un render o una foto en un grabado: líneas blancas, más gruesas donde hay más luz, sobre fondo transparente.

    python3 grabar.py entrada.png salida.webp [--ancho 1800] [--paso 5.4] [--curva 28] [--gama 1]

El color lo pone el CSS: background: #1a1ae6 url(salida.webp). Funciona mejor con luz lateral y fondo negro.
Requiere numpy y pillow.
"""
import argparse
import numpy as np
from PIL import Image, ImageFilter

a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('entrada'); a.add_argument('salida')
a.add_argument('--ancho', type=int, default=1800, help='ancho final en píxeles')
a.add_argument('--paso', type=float, default=5.4, help='distancia entre líneas; menos de 4 produce moiré al achicar')
a.add_argument('--curva', type=float, default=28, help='cuánto se doblan las líneas con el relieve')
a.add_argument('--gama', type=float, default=1, help='mayor que 1 aclara menos los tonos medios')
a.add_argument('--calidad', type=int, default=62)
o = a.parse_args()

K = 2  # se dibuja al doble y se reduce: bordes suaves
gris = Image.open(o.entrada).convert('L')
W, H = o.ancho * K, round(o.ancho * gris.height / gris.width) * K
gris = gris.resize((W, H), Image.LANCZOS)
luz = np.asarray(gris).astype('f4') / 255
tope = np.percentile(luz[luz > .02], 98) if (luz > .02).any() else 1
luz = np.clip(luz / tope, 0, 1) ** o.gama * .86
relieve = np.asarray(gris.filter(ImageFilter.GaussianBlur(7 * K))).astype('f4') / 255
y, x = np.mgrid[0:H, 0:W].astype('f4')
paso = o.paso * K


def trazo(fase, tono, separacion):
    """Cobertura de tinta de un juego de líneas paralelas."""
    onda = abs(2 * ((fase / separacion) % 1) - 1)
    return np.clip((tono - onda) * separacion / 2 * .9 + .5, 0, 1)


tinta = trazo(y + relieve * o.curva * K + .10 * x, luz * 1.02, paso) * (luz > .03)
tinta = np.maximum(tinta, trazo(y - relieve * o.curva * K - .55 * x, (luz - .6) * 1.5, paso * 1.25))  # segundo juego cruzado en las luces
alfa = Image.fromarray((tinta * 255).astype('u1')).resize((W // K, H // K), Image.LANCZOS)
final = Image.new('RGBA', alfa.size, (255, 255, 255, 0)); final.putalpha(alfa)
final.save(o.salida, quality=40, alpha_quality=o.calidad, method=6)
print(f'{o.salida}: {final.width} × {final.height}')
