"""Bake the Circuit Yard tile map. Coordinates also drive app/dashboard/yard-map.js."""
import math,random,subprocess
from pathlib import Path
r=random.Random(112)
out=['<svg xmlns="http://www.w3.org/2000/svg" width="896" height="480" shape-rendering="crispEdges">']
def rect(x,y,w,h,c):
    if w>=1 and h>=1:out.append(f'<rect x="{int(x)}" y="{int(y)}" width="{int(w)}" height="{int(h)}" fill="{c}"/>')
def poly(pts,c):out.append('<polygon points="'+' '.join(f'{int(x)},{int(y)}' for x,y in pts)+'" fill="'+c+'"/>')
def oval(x,y,w,h,c):
    for i in range(-h,h+1,2):
        d=int(w*math.sqrt(max(0,1-(i/h)**2)));rect(x-d,y+i,2*d,2,c)
def choice(colors):return r.choice(colors.split())
def lawn(x,y,w,h):
    rect(x,y,w,h,'#659362')
    for i in range(int(w*h/10)):
        a=x+r.randrange(w);b=y+r.randrange(h)
        rect(a,b,r.randrange(1,5),1,choice('#62905d #709b63 #7da46b #548563'))
        if i%14==0:rect(a,b-2,1,2,'#4f825a');rect(a+2,b-1,1,2,'#87ac70')
def stones(x,y,w,h):
    rect(x,y,w,h,'#998f77')
    for yy in range(y,y+h,8):
        for xx in range(x-12*((yy-y)//8%2),x+w,24):
            l=max(x,xx);rr=min(x+w,xx+23);ww=rr-l
            rect(l,yy,ww,7,choice('#b4aa8a #b9ae90 #bfb398 #b7ad91 #b2a98b'))
            rect(l+1,yy,max(0,ww-2),1,'#c9bda0')
            if ww>7:rect(l+3,yy+5,r.randrange(1,5),1,'#a79e84')
def hedge(x,y,w,h):
    rect(x+3,y+4,w,h,'#536b56');rect(x,y,w,h,'#345f50')
    for yy in range(y+2,y+h-2,3):
        for xx in range(x+2,x+w-3,4):rect(xx,yy,4,3,choice('#50805a #54885c #68965f #628e60'))
def tree(x,y,k=1):
    s=lambda n:max(1,int(n*k))
    oval(x+4,y+3,s(14),s(5),'#4e7b59');rect(x-s(2),y-s(14),s(5),s(16),'#614f44')
    for dx,dy,w,h,c in [(0,-19,16,15,'#315b4a'),(-6,-24,11,10,'#407253'),(6,-24,11,11,'#487b55'),(0,-32,10,8,'#50865b'),(-5,-30,7,5,'#63925e')]:
        oval(x+int(dx*k),y+int(dy*k),s(w),s(h),c)
    for _ in range(s(8)):rect(x+r.randrange(-s(9),s(8)),y-s(26)+r.randrange(-4,5),s(3),s(1),'#80a669')
def flowers(x,y,w,h):
    hedge(x,y,w,h)
    for _ in range(w*h//11):
        a=x+r.randrange(2,w-2);b=y+r.randrange(2,h-2);rect(a,b,2,2,choice('#f7cd89 #e8a5aa #d9cf8d #ffdbab'))
def lamp(x,y):
    oval(x+2,y,5,2,'#817f69');rect(x-1,y-15,3,15,'#475953');rect(x-3,y-18,7,6,'#4a554f');rect(x-2,y-17,5,4,'#f4d48e');rect(x-4,y-19,9,2,'#5f6858')
def roof(x,y,w,c,hi):
    rect(x+4,y+4,w,21,'#554d49');rect(x,y,w,20,'#403f41')
    for yy in range(0,16,4):
        for xx in range(0,w-3,8):
            rect(x+2+xx,y+2+yy,7,3,c);rect(x+2+xx,y+2+yy,5,1,hi)
    rect(x,y+17,w,2,hi)
def room(cx,base,trim,hi,kind):
    x=cx-66;y=56
    rect(x+5,y+6,132,100,'#616c59');rect(x,y,132,100,'#4a4a45');rect(x+3,y+3,126,91,base)
    for yy in range(76,147,7):
        for xx in range(x+5,x+124,12):
            rect(xx,yy,11,6,choice('#b9a987 #ab9a7e #b3a386') if kind=='registry' else base);rect(xx,yy,10,1,hi)
    roof(x-4,y-7,140,trim,hi)
    for side in [x,x+124]:
        rect(side,73,8,79,trim);rect(side+2,74,2,75,hi)
    # Counter wraps the room, leaving an opening into the courtyard.
    for left,w in [(x,43),(cx+23,43)]:
        rect(left,143,w,10,'#5a5149');rect(left,142,w,3,hi)
    rect(cx-22,144,44,10,'#847260');rect(cx-21,147,42,2,'#d8c298')
    if kind=='registry':
        rect(cx-43,101,87,16,'#795141');rect(cx-45,99,91,12,'#c68e60');rect(cx-43,100,87,2,'#ebbd81')
        for xx in [cx-30,cx+15]:rect(xx,102,12,6,'#f3dbab');rect(xx+3,103,6,1,'#a78e72')
        rect(cx+34,100,5,5,'#77594a')
    elif kind=='office':
        for a in [x+11,x+25,x+39]:
            rect(a,76,12,21,'#57666a')
            for z in [77,84,91]:rect(a+1,z,10,5,'#87918a');rect(a+4,z+1,4,1,'#ddd6b5')
        rect(cx-18,107,45,10,'#805c48');rect(cx-19,104,47,8,'#c0936f');rect(cx-11,105,9,4,'#ecdbb9')
    else:
        for xx,j in [(cx-41,0),(cx-25,1),(cx-9,2),(cx+7,3)]:
            rect(xx,84,2,5,'#5c524c');poly([(xx,87),(xx+5,87),(xx+9,90),(xx+7,94),(xx+5,93),(xx+5,100),(xx-2,100),(xx-2,93),(xx-5,94),(xx-6,90)],['#e4aa69','#91c5b4','#b8a1ca','#809cba'][j])
        rect(cx-48,84,69,2,'#72584d');rect(cx+35,82,15,22,'#935f57');rect(cx+37,84,11,18,'#b1d2ce');rect(cx+38,85,4,10,'#d0e1cd')
lawn(0,0,896,480)
for x in range(0,768,16):tree(x+r.randrange(-3,4),44+r.randrange(8),r.uniform(.8,1.2))
# Pale stone track meets the three cutaway buildings and ten service islands.
stones(81,168,606,229)
for cx in [162,384,606]:stones(cx-21,147,43,21)
stones(361,397,46,83)
for xx in [78,686]:rect(xx,167,3,232,'#718372')
for yy in [167,397]:rect(80,yy,608,2,'#8a8f76')
for cx in [125,255,512,645]:flowers(cx-24,158,48,7)
for x,c,h,d,k in [(162,'#a6aaa1','#7ca4ac','#526d78','office'),(384,'#bfaa86','#dfac79','#ac7055','registry'),(606,'#b0a3ae','#c5abc7','#856e90','wardrobe')]:room(x,c,d,h,k)
for cx in [144,264,384,504,624]:
    for cy in [213,315]:
        rect(cx-44,cy-13,88,42,'#918b77');rect(cx-43,cy-14,86,40,'#71827b');rect(cx-41,cy-12,82,36,'#87948a')
        for dx in [-38,30]:
            for dy in [-10,20]:rect(cx+dx,cy+dy,8,2,'#d9cb9f')
        rect(cx-2,cy+25,4,9,'#9d9278')
for xx in [92,676]:
    for yy in [185,280,386]:lamp(xx,yy)
for yy in [267,370]:
    for xx in range(100,673,14):rect(xx,yy,6,1,'#d3c7a5')
for x in [57,711]:
    for y in range(63,466,33):tree(x+r.randrange(-9,10),y,.94)
for x in [109,229,523,645]:flowers(x-28,411,56,12)
# Pool with stepped shoreline and lilies beside the east walk.
for y in range(480):
    left=int(741+6*math.sin(y/27))
    right=int(785+5*math.sin(y/31))
    rect(left-3,y,right-left+6,1,'#b6b18c')
    rect(left,y,right-left,1,'#588f8b')
    if y%4==0:rect(left+r.randrange(2,14),y,r.randrange(3,12),1,'#84b7a3')
# The path joins both landings at the same elevation as the deck.
stones(679,255,53,29)
stones(791,244,73,40)
rect(728,252,66,34,'#604f44')
for x in range(728,794,6):
    rect(x,253,5,30,choice('#ad845e #bb9268 #c19b71'))
    rect(x+1,256,1,24,'#cba77a')
for y in [250,283]:
    rect(725,y,72,3,'#795840')
    rect(725,y,72,1,'#e0b479')
    for x in [726,748,771,793]:
        rect(x,y-3,3,8,'#695241')
        rect(x,y-4,3,2,'#e3bc81')
# The far-bank market has a lit tiled roof, open frontage and little side stall.
rect(800,171,76,72,'#805f4a');rect(806,176,64,59,'#b68d66')
for y in range(181,224,7):
    for x in range(810,867,9):
        rect(x,y,7,5,choice('#9e624e #aa7155 #ba855e #91604f'));rect(x,y,6,1,'#d1a17a')
rect(798,169,80,4,'#d8b276')
poly([(796,172),(814,151),(861,151),(880,172)],'#754e4b')
for x in range(801,879,8):
    poly([(x,170),(x+5,156),(x+9,156),(x+8,170)],'#c2815f')
rect(816,205,44,25,'#59453f');rect(819,208,38,20,'#8d6750')
for x,c in [(822,'#e9bd7d'),(833,'#8dc1a0'),(844,'#c69bc5')]:
    poly([(x,209),(x+5,209),(x+9,213),(x+7,218),(x+5,217),(x+5,224),(x-3,224),(x-3,217),(x-5,218),(x-7,213)],c)
rect(793,230,86,5,'#8d694e');rect(790,235,91,3,'#d0aa7b')
for x,y in [(792,261),(872,267),(813,329),(875,341)]:flowers(x,y,18,16)
for y in [190,250,304]:lamp(786,y+25)
# A brass microchip seal marks the central crossing.
for w,h,col in [(28,9,'#958970'),(25,8,'#d9c49a'),(20,6,'#839382'),(10,4,'#dcca9d')]:
    poly([(384-w,267),(384,267-h),(384+w,267),(384,267+h)],col)
for cx in [144,264,384,504,624]:
    for y in [249,351]:
        rect(cx-16,y,32,2,'#a2967b');rect(cx-5,y,10,2,'#c9ba94')
for x in [110,216,552,659]:
    for y in [389,174]:
        rect(x-8,y,16,3,'#776654');rect(x-8,y-2,16,2,'#c79e73');rect(x-7,y+3,2,2,'#655746');rect(x+5,y+3,2,2,'#655746')
for x in range(0,768,25):
    if not 318<x<442:tree(x+r.randrange(7),475+r.randrange(12),1.1)
# Far-bank shop lettering and a mosaic arrow point across the bridge.
for i in range(6):
    rect(815+i*7,188,4,2,'#f2d49a')
out.append('</svg>');subprocess.run(['node','-e',"require('sharp')(require('fs').readFileSync(0)).png({palette:true,colours:240}).toFile('public/yard/campus.png')"],input=''.join(out).encode(),check=True)
