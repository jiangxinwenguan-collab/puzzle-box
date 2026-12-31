import sys;sys.path.insert(0,__file__.replace('\\','/').rsplit('/',1)[0])
from m2 import *
w=World('t',(30,30,9),3);k=Kit(w);T=lambda key,big=True,r=.5:w.layer(key,big,GEN+key+'_0.png',GEN+key+'_1.png' if os.path.exists(GEN+key+'_1.png') else None,r)
WM=T('marb_w');GR=T('granite');k.ORN=T('orn',False)
g=w.quad((-15,-15,0),(30,0,0),(0,30,0),w.layer('g',False,(.35,.35,.36)))
0 and k.sculpt(sphinx(),.0125,15000,GR,.9,(0,0,0),0,1.06,'s',3)
k.figure((3,0,0),0,2.18,WM,3,tri=3600);k.figure((4,0,0),0,2.18,WM,4,tri=3600);k.figure((6.5,0,0),0,2.15,WM,21,False,6000,'n',.10)
for s in(-1,1):k.wing((6.5,.05,1.41),0,s,WM,1.12)
w.light('AREA',(-3,-6,6),900,(1,.97,.92),2,(45,0,-25));w.sky((.6,.7,.9),.35)
V=[((-.9,-3.6,1.9),(0,-.9,1.35),44),((3.5,-3.6,1.6),(3.5,0,1.15),40),((3.35,-1.0,2.12),(3,0,1.98),30)]
for i in (1,2):w.preview(ROOT+f'/sc{i}.jpg',V[i][0],V[i][1],fov=V[i][2],spp=40,res=(760,760),exp=-.4)
