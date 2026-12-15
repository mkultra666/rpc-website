"""Optimize supplied originals; preserve logo shapes and generated cutout alpha."""
from pathlib import Path
from PIL import Image, ImageOps

OUT=Path(__file__).resolve().parents[1]
def webp(source,name,size):
    im=Image.open(source)
    im.thumbnail(size,Image.Resampling.LANCZOS)
    im.save(OUT/name,quality=90,method=6)

webp('/Users/agustinandueza/Desktop/fondo get.jpg','landscape.webp',(1400,1800))
webp('/Users/agustinandueza/Downloads/1.png','flyer.webp',(1080,1350))
webp('/Users/agustinandueza/.codex/generated_images/01a2753d-dff6-75d2-acc9-85327d6eff05/exec-203c124d-4f2a-4f56-9aad-c8b279d80972.png','blazy-cutout.webp',(1100,1600))
im=Image.open('/Users/agustinandueza/Downloads/GET OUT! of the city.png').convert('RGBA')
im.crop(im.getbbox()).save(OUT/'get-out-logo.png',optimize=True)
# The supplied artist mark is black on white. Preserve its exact silhouette,
# converting luminance to alpha and using white ink for the dark hero.
im=Image.open('/Users/agustinandueza/Downloads/Blazy - Marca-04.png').convert('RGB')
alpha=ImageOps.invert(ImageOps.grayscale(im))
mark=Image.new('RGBA',im.size,'white'); mark.putalpha(alpha)
mark.crop(alpha.point(lambda p:255 if p>30 else 0).getbbox()).save(OUT/'blazy-logo.png',optimize=True)
