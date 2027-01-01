"""聚會牌桌：實拍絨布＋木框桌，六種顏色（九宮格拉伸用，邊框 0.3 單位＝圖上 45 像素）"""
from kit import *
C=dict(green=(.03,.30,.15),red=(.42,.03,.05),blue=(.04,.14,.42),teal=(.02,.27,.30),plum=(.24,.05,.30),wood=None)
def table(n,c):
    reset(40,600,1100); H=1100/150; amb((.7,.78,1),.45); spot((0,1.2,7.5),(0,.5,0),(1,.88,.68),1500,1.2,62,1); area((-5,4,5),(0,0,0),(1,.9,.75),260,2,5)
    plane(6,10,mat('velour_velvet',1.7,tint=c,gain=2.6,sat=0) if c else mat('black_walnut_veneer_02',2.6,90,gain=2.0,rough=.35),sub=0)
    w=mat('dark_wood',1.6,90,gain=1.5,rough=.3,coat=.5); wv=mat('dark_wood',1.6,0,gain=1.5,rough=.3,coat=.5); g=mat(None,tint=(.95,.62,.22),rough=.28,metal=1)
    for s in (-1,1):
        box((s*1.89,0,.1),(.26,H,.3),w,.08); box((0,s*(H/2-.11),.1),(4,.26,.3),wv,.08)
        box((s*1.735,0,.03),(.022,H-.52,.09),g,.008); box((0,s*(H/2-.265),.03),(3.49,.022,.09),g,.008)
    camtop(H); out('f-'+n,.15,q=82)
for n in sys.argv[1:] or C: table(n,C[n])
