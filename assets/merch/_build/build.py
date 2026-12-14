"""Rebuild with Python 3, Pillow and numpy. Bases are generated, logos are originals."""
from pathlib import Path
import os, math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
ASSETS = OUT.parent
S = 1200
FONT = os.environ.get('MERCH_FONT')
BLUE, LIME, PURPLE, PINK, GOLD = '#168BFF', '#9DFF00', '#B46CFF', '#F141D2', '#FFB627'

def blank(): return Image.new('RGBA', (S,S))
def base(name): return Image.open(HERE/'bases'/f'{name}.webp').convert('RGBA').resize((S,S), Image.Resampling.LANCZOS)
def logo(name, color=None):
    im = Image.open(ASSETS/name).convert('RGBA')
    im = im.crop(im.getbbox())
    if color:
        fill = Image.new('RGBA', im.size, color); fill.putalpha(im.getchannel('A')); im = fill
    return im
def alien():
    im = Image.open(ASSETS/'RPC.png').convert('RGBA').crop((155,180,465,595))
    a = np.array(im); white = np.min(a[:,:,:3],axis=2)>235
    # Only remove white connected to the crop edge, keeping chrome highlights.
    from collections import deque
    seen = np.zeros(white.shape,bool); q=deque()
    h,w=white.shape
    for x in range(w): q.extend([(0,x),(h-1,x)])
    for y in range(h): q.extend([(y,0),(y,w-1)])
    while q:
        y,x=q.popleft()
        if not (0<=y<h and 0<=x<w) or seen[y,x] or not white[y,x]: continue
        seen[y,x]=True; q.extend([(y-1,x),(y+1,x),(y,x-1),(y,x+1)])
    a[seen,3]=0
    return Image.fromarray(a).crop(Image.fromarray(a[:,:,3]).getbbox())
def put(layer, im, box):
    x,y,w,h=box; im=ImageOps.contain(im,(w,h),Image.Resampling.LANCZOS)
    layer.alpha_composite(im,(int(x+(w-im.width)/2),int(y+(h-im.height)/2)))
def text(layer, value, y, size=50, color='white', x=600, width=900):
    font=ImageFont.truetype(FONT,size)
    while font.getlength(value)>width: size-=1; font=ImageFont.truetype(FONT,size)
    ImageDraw.Draw(layer).text((x,y),value,font=font,fill=color,anchor='mt')
def mandala(layer,cx,cy,r):
    d=ImageDraw.Draw(layer)
    for radius in [r,r*.88,r*.62,r*.35]:
        d.ellipse((cx-radius,cy-radius,cx+radius,cy+radius),outline=PURPLE,width=3)
    for k in range(24):
        a=k*math.pi/12
        pts=[]
        for t in np.linspace(0,2*math.pi,90):
            rr=r*(.45+.43*math.sin(t/2)); ang=a+.11*math.sin(t)
            pts.append((cx+rr*math.cos(ang),cy+rr*math.sin(ang)))
        d.line(pts, fill=PINK if k%2 else PURPLE,width=2)
def print_on(im,layer,warp=2):
    # Ink inherits fabric light and weave; horizontal displacement follows folds.
    a=np.array(layer); b=np.array(im).astype(float)
    for y in range(S): a[y]=np.roll(a[y],int(warp*math.sin(y/38)),axis=0)
    shade=np.clip(.76+b[:,:,:3].mean(axis=2)/180,.75,1.04)
    a[:,:,:3]=np.clip(a[:,:,:3]*shade[:,:,None],0,255).astype('uint8')
    im.alpha_composite(Image.fromarray(a))
    return im
def save(name,im):
    im=im.convert('RGB')
    im.save(OUT/f'{name}.webp',quality=88,method=6)
    for colors in (256,192,128,96,64,48,32):
        im.quantize(colors=colors,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).save(OUT/f'{name}.png',optimize=True)
        if (OUT/f'{name}.png').stat().st_size<400000: break
    print(name,(OUT/f'{name}.png').stat().st_size,(OUT/f'{name}.webp').stat().st_size)

def build_tote():
    l=blank()
    put(l,alien(),(370,580,165,235))
    wordmark=logo('RPC LOGO BLANCO.png','#111821').crop((90,0,220,118))
    put(l,wordmark,(560,580,280,235))
    save('tote-rpc',print_on(base('tote'),l,2))

def contact_sheet():
    files=sorted(OUT.glob('*.webp')); sheet=Image.new('RGB',(1200,900),'#07101D')
    for i,p in enumerate(files): sheet.paste(Image.open(p).resize((300,300)),((i%4)*300,(i//4)*300))
    sheet.save(HERE/'contact-sheet.webp',quality=86)

if '--only-tote' in sys.argv:
    build_tote()
    contact_sheet()
    sys.exit(0)

if not FONT:
    sys.exit('Set MERCH_FONT to the real Gotham Bold/Black .otf or .ttf. No fallback font is used.')
if 'gotham' not in ' '.join(ImageFont.truetype(FONT,20).getname()).lower():
    sys.exit('MERCH_FONT must be Gotham; refusing to substitute another typeface.')

a=alien()
l=blank(); put(l,a,(455,270,290,340)); text(l,'RPC',610,100,BLUE); text(l,'30 AÑOS',715,66,LIME); text(l,'1996 — 2026',795,26)
save('remera-30',print_on(base('shirt'),l))
l=blank(); mandala(l,600,510,205); put(l,logo('psychedelic temple.png',PURPLE),(390,730,420,120))
save('remera-temple',print_on(base('shirt'),l))
l=blank(); d=ImageDraw.Draw(l); d.rectangle((395,320,805,350),fill='#FF3B1F'); text(l,'TRANCE',390,100,width=420); text(l,'RESISTANCE',500,90,'#FF3B1F',width=430); text(l,'BUENOS AIRES / UNDERGROUND',635,25,width=420)
# Deterministic photocopy distress, confined to the printed ink.
rng=np.random.default_rng(1996); ar=np.array(l); ar[rng.random((S,S))<.035,3]=0
save('remera-resistance',print_on(base('shirt'),Image.fromarray(ar)))
l=blank(); put(l,a,(650,420,120,150)); text(l,'RPC',585,36,BLUE,x=710,width=140)
save('buzo-rpc',print_on(base('hoodie'),l))
l=blank(); put(l,a,(490,330,220,275)); ar=np.array(l); ar[::3,:,3]=(ar[::3,:,3]*.72).astype('uint8')
save('gorra-rpc',print_on(base('cap'),Image.fromarray(ar),1))
# Keep the generated chrome ring/chain. Replace the circular blank with the
# exact official alien silhouette, enlarged as a die-cut chrome pendant.
yy,xx=np.mgrid[:S,:S]; glow=np.exp(-((xx-600)**2+(yy-650)**2)/(2*280**2))
bg=np.zeros((S,S,3),dtype='uint8')
for c,(v,g) in enumerate([(7,2),(16,18),(29,40)]): bg[:,:,c]=v+glow*g
im=Image.fromarray(bg).convert('RGBA'); ring=np.array(base('keyring'))
mask=np.clip((ring[:,:,:3].min(axis=2).astype(float)-38)*5,0,255); mask[580:]=0; ring[:,:,3]=mask.astype('uint8')
im.alpha_composite(Image.fromarray(ring)); l=blank(); put(l,a,(375,565,450,550)); im.alpha_composite(l)
save('llavero-alien',im)
l=blank(); mandala(l,600,600,350); d=ImageDraw.Draw(l)
for inset in (160,180): d.rectangle((inset,inset,1200-inset,1200-inset),outline=PURPLE,width=3)
put(l,logo('psychedelic temple.png', 'white'),(345,535,510,140))
save('bandana-temple',print_on(base('bandana'),l,3))
build_tote()
l=blank(); text(l,'STAGE BOILER',615,75,LIME,x=505,width=680); text(l,'RPC  /  ALL NIGHT LONG',710,25,'white',x=505,width=600)
save('pulsera-boiler',print_on(base('lanyard'),l,1))
l=blank(); d=ImageDraw.Draw(l)
for cx,cy,c in [(295,300,PURPLE),(900,300,GOLD),(595,610,'#07101D'),(295,905,'#111821'),(900,905,'#111821')]: d.ellipse((cx-165,cy-165,cx+165,cy+165),fill=c)
put(l,logo('psychedelic temple.png'),(160,245,270,110)); put(l,logo('Magic logo.png'),(765,220,270,160)); put(l,logo('get out of the city logo.png'),(465,485,260,250)); put(l,logo('JBwhite.png'),(170,780,250,250)); text(l,'TRANCE',855,50,'white',x=900,width=270); text(l,'RESISTANCE',915,42,'#FF3B1F',x=900,width=280)
save('stickers',print_on(base('stickers'),l,0))
l=blank(); put(l,logo('RPC LOGO BLANCO.png'),(410,470,380,210)); text(l,'REUSE. RAVE. REPEAT.',760,28,width=390)
save('vaso-rpc',print_on(base('cup'),l,1))
l=blank(); d=ImageDraw.Draw(l); d.rectangle((270,145,930,1050),outline=GOLD,width=3)
text(l,'ARCHIVO RPC / BUENOS AIRES',190,28,GOLD,width=590); put(l,logo('Magic logo.png'),(350,300,500,300)); text(l,'MAGIC',635,100,GOLD); text(l,'2000',740,150,GOLD); text(l,'NICETO CLUB',945,45,GOLD)
save('poster-magic',print_on(base('poster'),l,0))

contact_sheet()
