"""Javier Bússola · Happy New Year 2027 — piezas del hero sacadas del material original de RPC.
Uso: python prepare.py <fondo.jpg>   (necesita Pillow y numpy)
- fondo.webp: el fondo original (6614×2510) reducido a 2600 px de ancho.
- logos: recortes del flyer original (flyer.jpg, sin tocar), con el negro convertido en transparencia
  (luminancia → alfa) para apoyarlos sobre la foto sin el recuadro oscuro.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
flyer = Image.open(OUT / 'flyer.jpg').convert('RGB')

def cutout(box, name, floor=34, white=False):
    a = np.asarray(flyer.crop(box)).astype(np.float32)
    # white=True: el logo está sobre la luz roja; se separa por blancura (canal mínimo) en vez de por brillo
    lum = a.min(axis=2) if white else a.max(axis=2)
    alpha = np.clip((lum - floor) / (255 - floor), 0, 1)
    alpha = np.clip(alpha * 1.6, 0, 1)              # tinta plena = opaca
    rgb = np.full_like(a, 255) if white else np.clip(a / np.maximum(alpha[..., None], .35), 0, 255)
    img = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA')
    img = img.crop(img.getbbox())
    img.save(OUT / name, optimize=True)
    print(name, img.size)

cutout((395, 30, 670, 112), 'temple-logo.png', floor=95, white=True)
cutout((395, 530, 675, 640), 'happy-new-year.png')
cutout((270, 700, 800, 875), 'artist-name.png')
cutout((280, 885, 785, 958), 'himnos.png')
cutout((400, 968, 660, 1015), 'boiler-psy.png')

if len(sys.argv) > 1:
    bg = Image.open(sys.argv[1]).convert('RGB')
    bg.thumbnail((2600, 2600), Image.LANCZOS)
    bg.save(OUT / 'fondo.webp', quality=82, method=6)
    print('fondo.webp', bg.size)
