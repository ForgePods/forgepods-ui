"""Bake the Rift Gate and its ten room landscapes into local pixel-art assets."""
import math, random, subprocess
from pathlib import Path
R=random.Random(772)
W,H=640,360
def scene():
    return ['<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" shape-rendering="crispEdges">']
def box(x,y,w,h,c):
    if w>=1 and h>=1:art.append(f'<rect x="{int(x)}" y="{int(y)}" width="{int(w)}" height="{int(h)}" fill="{c}"/>')
def poly(points,c):art.append('<polygon points="'+' '.join(f'{int(x)},{int(y)}' for x,y in points)+'" fill="'+c+'"/>')
def mix(a,b,t):
    return '#'+''.join(f'{int(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t):02x}' for i in (1,3,5))
def sky(a,b):
    for y in range(360):box(0,y,640,1,mix(a,b,min(1,y/228)))
def disc(x,y,r,c):
    for j in range(-r,r+1,2):
        w=int(max(0,r*r-j*j)**.5);box(x-w,y+j,w*2,2,c)
def ridge(y,amp,c):
    hs=[R.randrange(-amp,amp+1) for _ in range(42)]
    for x in range(0,640,2):
        t=x%18/18;v=y+hs[x//18]*(1-t)+hs[x//18+1]*t;box(x,v,2,360-v,c)
def crystal(x,y,h,c):
    w=h*.28;poly([(x-w,y-3),(x-w*.8,y-h*.7),(x,y-h),(x+w*.8,y-h*.72),(x+w,y-4),(x,y)],c)
    poly([(x-w,y-3),(x-w*.8,y-h*.7),(x,y-h),(x,y)],mix(c,'#fff4d9',.39))
def floor(y,c):
    box(0,y,640,360-y,c)
    yy=y
    while yy<360:
        ht=5+(yy-y)//22;w=ht*4
        for x in range(-w+(yy%3)*w//3,640,w):
            box(x,yy,w-1,ht-1,mix(c,'#a59ba2',R.uniform(.04,.20)));box(x+2,yy+1,w-5,1,mix(c,'#bba196',.22));box(x+7,yy+3,5,1,c)
        yy+=ht
def light(x,y):
    box(x-5,y-2,11,2,'#4f3c42');box(x-4,y,9,8,'#d37e53');box(x-2,y+1,5,6,'#ffe6a7');box(x-5,y+8,11,2,'#523f40')
def stars():
    for _ in range(240):
        x=R.randrange(640);y=R.randrange(198);box(x,y,1,1,R.choice(['#bac4ce','#bca7ba','#e6ceb0']))
def bake(key):
    subprocess.run(['node','-e',"require('sharp')(require('fs').readFileSync(0)).png({palette:true,colours:250}).toFile(process.argv[1])",'public/rift/'+key+'.png'],input=(''.join(art)+'</svg>').encode(),check=True)
art=scene();sky('#171831','#f49877');stars()
disc(360,86,44,'#f4b68c');disc(354,77,39,'#453550')
for y in range(106,130,5):box(315,y,90,2,'#bb8587')
ridge(141,23,'#766078');ridge(163,26,'#5b4d69')
for x in range(4,640,11):
    h=R.randrange(9,40);box(x,174-h,7,h,'#4b445d');box(x+2,170-h,3,6,'#4b445d');box(x+3,178-h,1,2,'#e4ae85')
ridge(183,18,'#39394d')
# The rift runs behind the elevated concourse.
for y in range(181,224):box(0,y,640,1,mix('#a36669','#51475e',(y-181)/43))
for _ in range(620):box(R.randrange(640),R.randrange(184,224),R.randrange(2,19),1,R.choice(['#af7a76','#d9967c','#805f70']))
for x in range(0,640,22):box(x,213,3,17,'#30333e')
box(0,212,640,2,'#9d8279');box(0,218,640,2,'#554751')
floor(226,'#47424d')
# Platform edge, copper conduits, central mosaic.
for y,c in [(228,'#b89980'),(232,'#716172'),(284,'#373740'),(286,'#a18670'),(289,'#3a3941'),(334,'#8c7164')]:box(0,y,640,2,c)
for x in range(6,640,15):box(x,286,4,2,'#d6b495')
for radius,c in [(53,'#363644'),(50,'#a38269'),(47,'#56525e'),(38,'#433f50'),(32,'#b79273'),(29,'#5c515a'),(14,'#c7aa83'),(10,'#544a58')]:
    poly([(320-radius,306),(320,306-radius*.34),(320+radius,306),(320,306+radius*.34)],c)
# Jagged basalt arch, hanging crystals and chain lamps.
for x in range(0,640,4):
    d=abs(x-320)/320;h=int(9+43*d**4+7*math.sin(x/21)+4*math.cos(x/9))
    box(x,0,4,h,'#242636');box(x,h-3,4,3,'#42394d')
for x in [10,28,63,185,457,584,625]:
    h=R.randrange(14,42);poly([(x-7,12),(x+8,10),(x+3,h+8)],'#343041')
for x,y in [(78,72),(235,45),(478,53),(592,75)]:
    for yy in range(3,y,4):box(x,yy,2,3,'#443943')
    light(x,y)
for x in [16,36,602,622]:
    crystal(x,232,R.randrange(20,44),'#8b6b96')
# Copper-canopy station master's booth.
for x in [105,181]:box(x,169,5,65,'#523e42');box(x,169,2,65,'#b28a69')
poly([(95,172),(106,158),(181,158),(195,172)],'#553d46')
for x in range(102,189,7):poly([(x,169),(x+4,159),(x+7,159),(x+5,169)],'#c48366')
box(94,170,103,4,'#d09b72');box(96,174,99,3,'#61464b')
box(99,219,94,19,'#644749');box(96,215,99,5,'#d7aa7c');box(98,220,96,3,'#8f6352')
for x in [104,129,154,179]:box(x,226,10,7,'#916955')
# Baggage and banners.
for x,y in [(75,234),(62,237),(202,238)]:
    box(x,y-11,16,12,'#543e3d');box(x+1,y-10,14,9,'#976d52');box(x+4,y-10,2,10,'#604941');box(x+11,y-10,2,10,'#604941')
for x in [32,603]:
    box(x,136,2,82,'#a58e76');poly([(x+2,137),(x+23,137),(x+23,170),(x+13,164),(x+2,171)],'#704457')
    poly([(x+7,148),(x+13,143),(x+19,148),(x+13,154)],'#dda77a')
# Brass arch frames remain recessed until a room key activates a doorway.
for x in [307,422,538]:
    poly([(x-26,232),(x-26,181),(x-20,169),(x-10,161),(x+10,161),(x+21,169),(x+26,181),(x+26,232)],'#393645')
    poly([(x-22,230),(x-22,182),(x-16,172),(x-8,166),(x+8,166),(x+17,173),(x+22,182),(x+22,230)],'#6c5c64')
    poly([(x-17,231),(x-17,184),(x-12,177),(x-6,172),(x+6,172),(x+13,177),(x+17,184),(x+17,231)],'#343745')
    for yy in [183,198,215]:
        for xx in [x-24,x+19]:box(xx,yy,6,2,'#aa8d7f');box(xx+1,yy+2,4,1,'#584b57')
    for yy in range(180,230,4):box(x-12,yy,25,1,'#454552')
    box(x-30,231,60,3,'#877470');box(x-34,234,68,3,'#5d535c')
    crystal(x,168,11,'#82758d')
# Permit ledger, copper call bell and wall of room keys.
box(108,182,18,22,'#443a3c');box(109,183,16,20,'#a47b58')
for x in [112,118,123]:
    for y in [187,195]:
        box(x,y,2,2,'#f0cb86');box(x,y+2,1,4,'#d3ac73');box(x+1,y+4,2,1,'#dfbb80')
box(158,212,12,3,'#f1d3aa');box(164,213,1,2,'#826553');disc(180,213,3,'#e9b86f');box(176,214,9,2,'#78584b')
bake('exchange')
themes=[
('ember','#332634','#e88757','#ffbe6c'),('tide','#124050','#6eb8ad','#9be9d0'),('moss','#213d36','#9ba875','#d8c67a'),('lunar','#191933','#73669d','#d2c9ff'),('frost','#354f75','#c7d9d4','#c2fdff'),('bloom','#603958','#edb0ae','#ffd0d6'),('dune','#795043','#efbd77','#ffdf9a'),('arcade','#231b48','#98568e','#56eedf'),('storm','#212a4b','#7e89ac','#e4d39b'),('archive','#483139','#a67e68','#e8bc7a')]
for key,a,b,c in themes:
    art=scene();sky(a,b)
    if key in ['lunar','arcade','storm','frost']:stars()
    disc(422,75,29,c);ridge(166,31,mix(a,b,.55));ridge(188,24,mix(a,b,.36))
    for x in range(12,640,35):
        y=209+R.randrange(-12,10);h=R.randrange(28,61)
        if key in ['ember','frost']:crystal(x,y,h,c if key=='frost' else '#bc644e')
        elif key=='moss' or key=='bloom':
            box(x-3,y-h,7,h,'#584447');disc(x,y-h,18,c if key=='bloom' else '#73975e');disc(x-11,y-h+6,13,b);disc(x+10,y-h-7,12,mix(b,c,.45))
        elif key=='tide':
            for n in range(4):poly([(x,y),(x+n*2,y-h+n*4),(x+n*4,y-h+7),(x+6,y)],mix(a,c,n*.17))
            box(x-6,y+3,23,1,c)
        elif key=='dune':poly([(x-30,y),(x,y-h),(x+29,y)],b);poly([(x,y-h),(x+29,y),(x+5,y)],mix(a,b,.5))
        elif key=='arcade':
            box(x-6,y-h,16,h,a)
            for row in range(y-h+3,y,6):box(x-4,row,3,2,c);box(x+2,row,4,2,'#f58dc4')
        elif key=='archive':
            box(x-13,y-h,30,h,'#483738')
            for sy in range(y-h+3,y-10,12):
                for k in range(5):box(x-11+k*5,sy+k%3,3,8,R.choice([c,b,'#738476','#8d6274']))
                box(x-12,sy+9,29,2,'#a68462')
        elif key=='storm':poly([(x,y-h),(x+8,y-h),(x-1,y-24),(x+5,y-24),(x-9,y)],c)
        else:disc(x,y-6,h//4,'#756b88');disc(x-4,y-9,3,a)
    floor(221,mix(a,'#66606a',.23))
    for x in [11,608]:
        box(x,0,18,222,mix(a,'#282534',.5));box(x+3,0,3,222,mix(a,b,.65));light(x+8,119)
    for k in range(4):box(0,213+k*2,640,2,mix(a,c,k*.15))
    poly([(158,240),(452,240),(514,336),(108,336)],c);poly([(161,242),(449,242),(508,333),(114,333)],mix(a,b,.34))
    for x in range(128,499,12):box(x,329,5,2,c)
    bake(key)
