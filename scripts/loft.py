"""Generate the Lantern Loft interior at its native pixel resolution.
Run from the frontend root. Uses the sharp module installed with Next.js.
"""
import math
import random
import subprocess
from pathlib import Path
random.seed(19)
out=['<svg xmlns="http://www.w3.org/2000/svg" width="640" height="256" shape-rendering="crispEdges">']
def rect(x,y,w,h,c):
    if w>0 and h>0: out.append(f'<rect x="{int(x)}" y="{int(y)}" width="{int(w)}" height="{int(h)}" fill="{c}"/>')
def poly(points,c):
    out.append('<polygon points="'+' '.join(f'{int(x)},{int(y)}' for x,y in points)+'" fill="'+c+'"/>')
def mix(a,b,t):
    return '#'+''.join(f'{round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t):02x}' for i in (0,2,4))
def color(s):return random.choice(s.split())
def beam(x1,y1,x2,y2,w,c):
    poly([(x1,y1),(x2,y2),(x2+w,y2),(x1+w,y1)],c)
# Sky visible through the arched conservatory windows.
for y in range(138):rect(0,y,640,1,mix('141d40','a68a9a',min(1,y/136)))
for x in range(640):
    a=13+8*math.sin(x/55)+6*math.sin(x/35)
    for i in range(8):
        rect(x,a+i*1.7,1,2,mix('2e4d68','5f8391',i/10+.13*math.sin(x/70)))
for _ in range(380):
    x=random.randrange(640);y=random.randrange(102)
    rect(x,y,1,1,color('#e0d4b7 #a9bfce #8290ab'))
for y in range(-10,11):
    for x in range(-11,12):
        if x*x+y*y<103 and (x-5)**2+(y+3)**2>77:rect(385+x,37+y,1,1,'#ffe4a2')
for base,amp,c in [(92,21,'#666683'),(104,23,'#545e76'),(113,18,'#374d62')]:
    heights=[random.randint(-amp,amp) for _ in range(34)]
    for x in range(0,640,2):
        t=x%24/24; y=base+heights[x//24]*(1-t)+heights[x//24+1]*t
        rect(x,y,2,139-y,c)
for x in range(0,640,3):
    h=random.randrange(9,27)
    poly([(x-5,135),(x,135-h),(x+5,135)],'#293f4c')
# Window jambs, arch stones and brass muntins.
for x in range(0,641,80):
    for d in range(40):
        y=int(22*(1-d/40)**2)
        for xx in [x+d,x-d-1]:
            rect(xx,0,1,y+6,'#2c2d41');rect(xx,y+5,1,3,'#69594e');rect(xx,y+8,1,1,'#b0906b')
    rect(x-4,0,9,134,'#282e39');rect(x-2,8,2,123,'#7f6d5e');rect(x+2,15,1,115,'#ad9370')
    rect(x+39,9,2,124,'#494656')
for y in [54,96,131]:
    rect(0,y,640,2,'#494553');rect(0,y+2,640,1,'#ac9072')
rect(0,132,640,12,'#393842');rect(0,132,640,3,'#bd9470');rect(0,136,640,2,'#7a6258')
for x in range(0,640,12):rect(x,140,8,3,'#685148')
# Parquet with knots and nails.
for y in range(144,256,7):
    for x in range(-36+(y//7%2)*21,641,43):
        c=color('#68504b #765a50 #795c51 #70544c #79594e')
        rect(x,y,42,6,c);rect(x,y+6,43,1,'#51423e');rect(x+1,y,40,1,'#98735f')
        rect(x+6,y+3,random.randrange(3,16),1,'#664c46')
        rect(x+1,y+4,1,1,'#463a39')
# Teal runner and woven borders.
poly([(160,143),(468,143),(536,256),(104,256)],'#342f39')
poly([(166,144),(463,144),(530,256),(111,256)],'#ab8c64')
poly([(169,144),(460,144),(525,256),(116,256)],'#375755')
for yy in range(145,256):
    t=(yy-144)/112
    left=int(170-54*t);right=int(459+65*t)
    for x in [left+2,right-4]:rect(x,yy,2,1,'#a49372')
    if yy%5==0:
        for xx in range(left+9,right-6,8):rect(xx,yy,2,1,'#496660')
for s,c in [(28,'#a99571'),(24,'#355455'),(14,'#728575'),(10,'#355455')]:
    poly([(320,217-s/2),(320+s,217),(320,217+s/2),(320-s,217)],c)
# Shelves full of books and drawers.
def shelf(x,y,w):
    rect(x-2,y-2,w+4,57,'#302a31');rect(x,y,w,53,'#563d39')
    for row in range(3):
        xx=x+3;line=y+row*17+13
        while xx<x+w-5:
            h=random.randint(6,12);bw=random.randint(2,4);col=color('#826780 #799289 #a36d55 #a59369 #667d8b')
            rect(xx,line-h,bw,h,col);rect(xx,line-h+2,bw,1,'#d2ae84');xx+=bw+1
        rect(x-1,line,w+2,3,'#a37858');rect(x,line+3,w,2,'#64493b')
    for xx in [x-2,x+w-1]:rect(xx,y,3,56,'#84614b')
def plant(x,y,s):
    rect(x-5*s,y-6*s,10*s,7*s,'#9a6850');rect(x-6*s,y-7*s,12*s,2*s,'#c8986b')
    for d in [-5,-3,0,3,5]:
        h=random.randrange(9,16)
        poly([(x,y-7*s),(x+(d-2)*s,y-h*s),(x+d*s,y-(h+4)*s),(x+(d+2)*s,y-h*s)],color('#446659 #679278 #789b75'))
shelf(14,89,50);shelf(580,89,42)
plant(78,151,1);plant(565,151,1);plant(21,216,2);plant(619,215,2)
# Ceiling trusses, hanging lanterns with layered translucent light.
for x in range(0,640,160):
    beam(x,0,x+51,34,5,'#42343a');beam(x+128,0,x+50,34,5,'#56413f')
    rect(x,0,160,5,'#3a3239');rect(x,5,160,2,'#8a6954')
for x,y in [(90,46),(242,28),(405,27),(551,49)]:
    rect(x,0,1,y,'#4a3d37')
    for size,alpha in [(23,.035),(17,.06),(11,.1)]:
        out.append(f'<circle cx="{x}" cy="{y+6}" r="{size}" fill="#ffd384" opacity="{alpha}"/>')
    poly([(x-8,y),(x-4,y-4),(x+4,y-4),(x+8,y)],'#4c3b34');rect(x-5,y,11,10,'#e7ac63')
    rect(x-3,y+2,7,7,'#ffe5a3');rect(x,y,1,10,'#9c6e4b');rect(x-6,y+10,13,2,'#564139')
# Telescope on a brass tripod.
beam(50,171,39,192,2,'#c6a473');beam(51,171,60,192,2,'#a98260');rect(50,167,2,23,'#83654c')
poly([(35,169),(61,155),(65,161),(38,174)],'#bc986e');poly([(57,155),(64,152),(69,161),(62,164)],'#485465')
# Foreground railing marking the entrance.
for a,b in [(0,92),(551,640)]:
    rect(a,243,b-a,4,'#483837');rect(a,242,b-a,1,'#bc9170')
    for x in range(a,b,13):rect(x,244,3,12,'#795b4b')
    for x in [a,b-5]:rect(x,238,6,18,'#6e5145');rect(x-1,236,8,3,'#be9870')
out.append('</svg>')
subprocess.run(['node','-e',"require('sharp')(require('fs').readFileSync(0)).png({palette:true,colours:224}).toFile('public/loft.png')"],input=''.join(out).encode(),check=True)
