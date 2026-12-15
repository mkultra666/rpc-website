"""Javier Bússola · Happy New Year 2027 — fondo del hero.
Uso: python prepare.py <fondo-original.jpg>   (necesita Pillow)
Los logos sueltos los mandó RPC y viven en la biblioteca compartida assets/logos/ (fiestas, artistas, marcas, venues),
para reusarlos en otras fechas. En esta carpeta solo queda lo propio de la fecha: flyer, fondo y fecha-31dic.png.
"""
import sys
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parent.parent
bg = Image.open(sys.argv[1]).convert('RGB')
bg.thumbnail((3200, 3200), Image.LANCZOS)
bg.save(OUT / 'fondo.webp', quality=88, method=6)
print('fondo.webp', bg.size)
