"""Render the lobby's layered pixel scenery. World coordinates are shared with Lobby.jsx."""
import math
import random
from pathlib import Path

random.seed(63)
out = ['<svg xmlns="http://www.w3.org/2000/svg" width="720" height="320" viewBox="0 0 720 320" shape-rendering="crispEdges">']
def box(x,y,w,h,c):
    out.append(f'<rect x="{int(x)}" y="{int(y)}" width="{max(1,int(w))}" height="{max(1,int(h))}" fill="{c}"/>')
def poly(points,c):
    pts=' '.join(f'{int(x)},{int(y)}' for x,y in points)
    out.append(f'<polygon points="{pts}" fill="{c}"/>')
def pick(colors):return random.choice(colors.split())
def sky(t):
    stops=[(13,19,43),(41,40,78),(91,65,107),(164,104,125),(247,171,135)]
    i=min(3,int(t*4)); k=t*4-i
    return '#'+''.join(f'{round(a*(1-k)+b*k):02x}' for a,b in zip(stops[i],stops[i+1]))
for y in range(185):box(0,y,720,1,sky(y/184))
for _ in range(205):
    x=random.randrange(720); y=random.randrange(137)
    box(x,y,1,1,pick('#aaa1c3 #d9cee2 #76748d'))
    if random.random()<.065:box(x-1,y,3,1,'#f7dcb7');box(x,y-1,1,3,'#ffeacf')
# Stepped crescent silhouette.
for y in range(-11,12):
    for x in range(-11,12):
        if x*x+y*y<123 and (x-5)**2+(y+4)**2>90:box(577+x,39+y,1,1,'#ffe7b0')
for _ in range(42):
    x=random.randrange(720);y=random.randrange(96,156)
    box(x,y,random.randrange(5,45),1,pick('#99718a #a07891 #82627f'))
for base,amp,color,step in [(147,32,'#70587e',6),(158,30,'#534766',4),(169,21,'#343953',3)]:
    heights=[random.randrange(-amp,amp) for _ in range(30)]
    points=[(0,205)]
    for x in range(0,725,step):
        i=x//33;t=x%33/33;y=base+int((heights[i]*(1-t)+heights[i+1]*t)/2)*2
        points.extend([(x,y),(x+step,y)])
    poly(points+[(724,205)],color)
def pine(x,y,h,colors):
    dark,mid,light=colors
    box(x-h*.035,y-h*.22,h*.07,h*.24,dark)
    for off,spread in [(0,.18),(.18,.24),(.36,.29)]:
        top=y-h+h*off;end=top+h*.47
        for yy in range(int(top),int(end),2):
            rad=int((yy-top)/(end-top)*h*spread)//2*2
            box(x-rad,yy,rad*2+1,2,dark)
            if rad>2:box(x-rad+1,yy,rad*.87,2,mid)
            if rad>4 and random.random()<.26:box(x-rad+2,yy,rad*.5,1,light)
for y,colors in [(173,('#38445a','#465069','#585b76')),(186,('#213748','#2b4253','#415362'))]:
    for x in range(-5,740,5):pine(x+random.randrange(4),y+random.randrange(5),random.randrange(12,34),colors)
box(0,184,720,136,'#265347')
for _ in range(9800):
    x=random.randrange(720);y=random.randrange(184,320)
    box(x,y,random.randrange(1,6),1,pick('#315b46 #38614b #274d41 #40694e #2c5847'))
# A sandy fork from the clearing to the two doors and a trail to the board.
for y in range(207,320):
    t=(y-207)/113
    spans=[(247+75*t,15+47*t),(467-146*t,14+58*t),(132+200*t,10+23*t)]
    for center,half in spans:
        left=int(center-half)+random.randint(-3,3);w=int(half*2)
        box(left-2,y,w+4,1,'#645f4d');box(left,y,w,1,pick('#958369 #98866a #948167'))
        for _ in range(w//7):box(random.randrange(left,left+w),y,random.randrange(1,5),1,pick('#827862 #ae9674 #a08c71'))
def rock(x,y,s):
    poly([(x,y),(x+2*s,y-3*s),(x+5*s,y-4*s),(x+7*s,y-2*s),(x+8*s,y),(x+7*s,y+s),(x+s,y+s)],'#344549')
    poly([(x+s,y-s),(x+3*s,y-3*s),(x+5*s,y-3*s),(x+6*s,y-s)],'#6b7473')
def tree(x,y,h):
    pine(x,y,h,('#132c30','#204139','#345748'))
for i in range(77):
    x=random.randrange(720); tree(x,random.randrange(185,198),random.randrange(19,61))
def lamp(x,y):
    box(x-3,y-2,7,3,'#36453e');box(x,y-18,2,17,'#382d32')
    box(x-3,y-23,8,7,'#43373a');box(x-2,y-22,6,5,'#ffba59');box(x,y-22,2,5,'#ffe5a0');box(x-4,y-24,10,2,'#292c32');box(x-3,y-17,8,2,'#2b3033')
def fence(x,y,n):
    box(x,y-7,n*10,2,'#9a8467');box(x,y-4,n*10,2,'#655b4c')
    for a in range(n+1):box(x+10*a,y-10,3,11,'#534739');box(x+10*a,y-10,1,9,'#ad9472')
for x,n in [(152,5),(297,4),(515,6)]:fence(x,211,n)
def cabin(cx,y,roof,lit):
    x=cx-26
    box(x-6,y-2,64,5,'#414b40');box(x,y-28,53,29,'#392f34')
    for i in range(6):
        box(x+2,y-27+i*5,49,4,pick('#a37654 #9a6d4d #ab805c'));box(x+4+i%3,y-24+i*5,44,1,'#74513e')
    for xx in (x+1,x+49):box(xx,y-29,3,30,'#634938')
    box(x+38,y-49,6,19,'#4b4350');box(x+37,y-50,8,3,'#826763')
    for i in range(24):
        w=12+i*2;box(cx-w,y-51+i,w*2,1,roof[0])
        if i%4!=3:
            for a in range(cx-w+1,cx+w-2,7):box(a,y-51+i,5,1,random.choice(roof[1:]))
    box(cx-60//2-5,y-28,71,3,'#392f33')
    for wx in (x+6,x+35):
        box(wx,y-21,12,14,'#4d3832');box(wx+1,y-20,10,10,'#ffd587')
        box(wx+2,y-19,3,4,'#ffedb1');box(wx+5,y-20,2,11,'#865f45');box(wx+1,y-15,10,1,'#a5764e');box(wx-1,y-8,14,2,'#c79e72')
    box(cx-7,y-24,14,25,'#523c32');box(cx-5,y-22,10,23,lit);box(cx-3,y-21,7,21,'#463634');box(cx+2,y-11,1,2,'#ffd883')
    box(cx-9,y,18,2,'#c7aa82');box(cx-12,y+2,24,2,'#9e8d72')
cabin(247,211,('#324651','#496778','#587787','#456271'),'#b9c89a')
cabin(467,211,('#683f43','#a65d50','#b66b56','#985448'),'#fbb677')
# Roofed noticeboard with pinned paper.
box(115,192,4,23,'#674c39');box(139,192,4,23,'#674c39');box(112,187,34,18,'#493a32');box(114,189,30,13,'#936748')
for x,y in [(116,191),(126,190),(133,193)]:box(x,y,7,9,'#debd84');box(x+1,y+3,4,1,'#a88965')
poly([(108,188),(114,182),(144,182),(150,188)],'#775440');box(108,188,42,2,'#3e3531')
for x,y in [(208,221),(503,222),(151,232),(386,224)]:lamp(x,y)
for _ in range(180):
    x=random.randrange(720);y=random.randrange(205,320)
    if abs(x-320)<110 or (205<x<505 and y<235):continue
    if random.random()<.1:rock(x,y,random.choice([1,2]))
    else:
        box(x,y-2,1,3,'#68936a');box(x-1,y-2,3,1,pick('#e2ad6c #b6b1d5 #9cb663 #e6cb8c'))
for side in (0,1):
    for i in range(16):
        y=200+i*8;x=random.randrange(-8,72);tree(720-x if side else x,y,random.randrange(35,76))
for x,y in [(73,303),(615,317),(98,275),(597,267)]:tree(x,y,random.randrange(32,55))
out.append('</svg>')
Path('public/lobby.svg').write_text(''.join(out))
