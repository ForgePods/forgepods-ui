"""Bake the three walkable Circuit Yard interiors into local pixel art."""
import random
import subprocess

rng = random.Random(48)
def rect(x,y,w,h,c):
    art.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>')
def poly(pts,c):
    art.append('<polygon points="'+' '.join(f'{x},{y}' for x,y in pts)+'" fill="'+c+'"/>')
def framed(x,y,w,h,edge,face):
    rect(x+2,y+3,w,h,'#393638');rect(x,y,w,h,edge);rect(x+2,y+2,w-4,h-4,face)
def rug(x,y,w,h,edge,c):
    rect(x,y,w,h,edge);rect(x+2,y+2,w-4,h-4,c)
    for u in range(x+4,x+w-5,7):
        rect(u,y+4,3,1,edge);rect(u,y+h-5,3,1,edge)
    for u in range(x+1,x+w-2,4):
        rect(u,y+h,2,2,edge);rect(u,y-2,2,2,edge)
def plant(x,y):
    rect(x-4,y-3,8,6,'#b18063');rect(x-5,y-5,10,3,'#d5a277')
    for dx,dy,c in [(-5,-8,'#638258'),(3,-11,'#719b70'),(-2,-13,'#97ad78')]:
        poly([(x,y-4),(x+dx-3,y+dy-2),(x+dx,y+dy-4),(x+dx+3,y+dy)],c)
def shelf(x,y,w):
    framed(x,y,w,25,'#503c3a','#654c43')
    for row in [2,13]:
        for dx in range(3,w-6,5):
            ht=rng.randrange(5,9);rect(x+dx,y+row+9-ht,4,ht,rng.choice(['#a88c6f','#63838a','#99809b','#b16e60']))
            rect(x+dx+1,y+row+8-ht+3,2,1,'#ddc6a1')
        rect(x+1,y+row+9,w-2,2,'#b88c65')
def filebank(x,y,w):
    framed(x,y,w,33,'#34444d','#63777b')
    for dx in range(3,w-9,12):
        for dy in [3,12,21]:
            rect(x+dx,y+dy,10,8,'#455c65');rect(x+dx,y+dy,10,1,'#97a8a3');rect(x+dx+3,y+dy+2,4,2,'#dfd6ad')
def paper(x,y):
    rect(x,y,11,7,'#796a59');rect(x-1,y-1,11,7,'#e8d9ad');rect(x+1,y+1,7,1,'#bcae90');rect(x+1,y+3,4,1,'#bcae90')
def lamp(x,y):
    rect(x-3,y+4,7,2,'#725941');rect(x,y-3,2,8,'#c7a16c');poly([(x-7,y),(x-4,y-6),(x+4,y-6),(x+7,y)],'#edc387');rect(x-5,y,11,1,'#fbdda5')
def desk(x,y,w):
    framed(x,y,w,17,'#624b41','#ba8864');rect(x+2,y+2,w-4,1,'#e8b988');rect(x+2,y+12,w-4,3,'#957159')
    paper(x+7,y+4);lamp(x+w-10,y+5)
def shirt(x,y,c):
    poly([(x-3,y),(x+3,y),(x+8,y+3),(x+6,y+7),(x+4,y+6),(x+4,y+12),(x-4,y+12),(x-4,y+6),(x-6,y+7),(x-8,y+3)],c)
    rect(x-1,y+1,3,2,'#ddd0ad')
for kind in ['create','office','wardrobe']:
    art=['<svg xmlns="http://www.w3.org/2000/svg" width="384" height="240" shape-rendering="crispEdges">']
    base,wall,trim,accent,rugc={'create':('#93745e','#825e50','#b78a65','#dab480','#786055'),'office':('#7a8582','#576974','#859695','#bfbd9b','#496d71'),'wardrobe':('#a98a88','#776078','#aa879b','#e1b59e','#906e89')}[kind]
    rect(0,0,384,240,'#242c31');framed(27,17,330,198,'#393b40',wall)
    rect(32,43,320,162,'#544e4d')
    for y in range(44,204,7):
        for x in range(32-10*((y//7)%2),352,21):
            a=max(32,x);b=min(352,x+20)
            rect(a,y,b-a,6,base)
            if b-a>8:rect(a+2,y+1,rng.randrange(3,b-a-2),1,trim)
    rect(31,19,322,4,trim);rect(31,38,322,3,accent)
    for x in [31,346]:
        rect(x,43,6,162,wall);rect(x+1,44,1,160,accent)
    for x in [28,215]:
        rect(x,202,141,7,wall);rect(x,202,141,2,accent)
    rect(169,202,46,8,base);rect(169,208,46,2,trim)
    rug(173,181,38,17,accent,rugc)
    plant(45,188);plant(335,188)
    if kind=='create':
        rug(145,101,94,72,accent,rugc)
        shelf(42,49,44);shelf(297,49,44)
        framed(155,27,75,19,'#634c41','#d0b080')
        for i in range(5):
            rect(161+i*12,32,8,8,'#f0d8ab');rect(162+i*12,34,5,1,'#b89369')
        desk(145,75,94);rect(187,78,9,8,'#dac393')
        for x in [62,293]:
            for y in [106,132]:
                framed(x,y,30,10,'#715849','#c89a6d')
        for x in [130,254]:
            for y in [117,150]:
                rect(x,y-4,2,8,'#a68258');rect(x-2,y+4,6,2,'#715f50');rect(x-1,y-5,4,2,'#e1bf87')
            rect(x,118,1,30,'#a86652')
    elif kind=='office':
        rug(106,104,172,65,accent,rugc)
        for x in [41,77,275,311]:filebank(x,47,31)
        for x in [44,298]:shelf(x,99,40);shelf(x,137,40)
        framed(169,26,46,19,'#404e55','#b9ccb9');rect(174,30,10,10,'#789996');rect(189,31,18,2,'#748783');rect(189,36,13,1,'#748783')
        desk(138,78,103);paper(194,83);paper(208,80)
    else:
        rug(90,106,204,59,accent,rugc)
        for x in [52,296]:
            framed(x,51,36,43,'#6e5267','#a68297')
            for dx in range(3,34,5):rect(x+dx,54,2,35,'#8c6c84')
            rect(x+3,52,30,2,'#dec5a9')
        framed(170,32,44,41,'#9b795c','#a6c9c8');poly([(174,60),(194,36),(202,36),(181,64)],'#c7ddcf')
        for x,c in [(114,'#91c4a4'),(166,'#ddb177'),(218,'#aabe79'),(270,'#b39dc8')]:
            rect(x-10,95,21,3,'#785e57');rect(x,77,2,20,'#a58165');shirt(x,77,c);rect(x-3,74,6,3,'#d5b48c')
        for x in [52,303]:framed(x,125,27,13,'#755969','#ba94a0')
    # Details stay baked into a single texture; only usable objects get hit targets.
    for x in [104,264]:
        framed(x,24,18,12,'#514442','#c1cdb8')
        rect(x+8,26,2,9,trim);rect(x+2,29,14,1,trim)
    if kind=='create':
        desk(54,162,49);paper(78,165);rect(89,164,4,4,'#413b47')
        framed(278,159,39,21,'#735943','#cba474')
        for dx in range(3,33,7):
            rect(278+dx,162,5,12,'#f0dca9');rect(279+dx,166,3,1,'#ad9373')
        for x in [159,222]:
            for y in range(112,161,10):poly([(x,y),(x+2,y+2),(x,y+4),(x-2,y+2)],accent)
        for x in [114,258]:
            rect(x,55,1,14,'#835c48');poly([(x-4,66),(x+5,66),(x+3,73),(x-2,73)],'#edc582')
        for x in [55,308]:plant(x,81)
    elif kind=='office':
        framed(266,155,45,21,'#465653','#8a9a89');paper(270,161)
        rect(292,161,11,7,'#46545b');rect(295,156,5,8,'#627677')
        rect(293,154,9,3,'#bc966e');rect(293,167,10,2,'#d1bd91')
        for y in [58,68,78]:
            rect(287,y,7,2,'#e6c58a');rect(310,y,7,2,'#cab2b6')
        framed(110,56,20,17,'#515f65','#b7bb9d');paper(115,61)
        for x in range(125,266,10):rect(x,157,4,1,'#9aada1')
    else:
        rug(150,124,84,41,'#d6ad96','#886777')
        for x in [158,222]:
            for y in range(129,164,6):rect(x,y,3,2,'#d8b29f')
        for x in [132,252]:
            rect(x,139,2,10,'#51494f');rect(x-4,147,10,2,'#806977')
            framed(x-4,135,10,5,'#594d59','#eaca95')
        for x in [107,159,211,263]:
            rect(x,96,14,1,'#c8a690')
        # Cutting table, spools, tailor's shears and swatch stack.
        desk(56,162,39)
        for i,c in enumerate(['#9cae98','#dca87d','#bd9fc6']):
            rect(60+i*5,164,3,5,c)
        rect(76,166,7,1,'#dfd6bd');rect(81,165,3,1,'#605459')
    art.append('</svg>')
    subprocess.run(['node','-e',"require('sharp')(require('fs').readFileSync(0)).png({palette:true}).toFile(process.argv[1])",'public/yard/interior-'+kind+'.png'],input=''.join(art).encode(),check=True)
