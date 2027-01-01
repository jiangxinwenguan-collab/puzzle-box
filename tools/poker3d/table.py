"""橢圓撲克桌：皮革桌邊（荷官那側留缺口）、胡桃木圈、絨布、投注線、荷官籌碼盤、後面的木牆與壁燈。
畫面寬 4 單位＝遊戲裡的桌面寬；直的拉長縮短靠中間那一段（程式用九宮格，上 300／770、下 250／770 不變形）。
python table.py [寬] [取樣]   → /tmp/bl/o/poker.webp"""
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../scene3d'))
from kit import *
import bmesh
WD=int(sys.argv[1]) if len(sys.argv)>1 else 1000; SM=int(sys.argv[2]) if len(sys.argv)>2 else 64
H=770/374*4; TH=R(35); CT,ST=math.cos(TH),math.sin(TH)
Y=lambda px,z=0:((770/2-px)/374*4-z*ST)/CT        # 遊戲裡離上緣幾點 → 桌面座標
s=reset(SM,WD,round(WD*H/4)); s.view_settings.look='AgX - Medium High Contrast'; amb((.60,.62,.75),.42)
RX=1.92; TOP=Y(112); BOT=Y(668)
def path(r,gap=0,n=96):
    """跑道形：半徑 r、上面留 gap 寬的缺口；從缺口右邊順時針繞到左邊"""
    d=RX-r; yt=TOP-RX; yb=BOT+RX; p=[]
    a0=math.asin(min(.99,gap/r)) if gap else 0
    for i in range(n+1): a=a0+(math.pi/2-a0)*i/n; p.append((r*math.sin(a),yt+r*math.cos(a)))
    for i in range(1,24): p.append((r,yt+(yb-yt)*i/24))
    for i in range(2*n+1): a=math.pi/2+math.pi*i/(2*n); p.append((r*math.sin(a),yb+r*math.cos(a)))
    for i in range(1,24): p.append((-r,yb+(yt-yb)*i/24))
    for i in range(n+1): a=-math.pi/2+(math.pi/2-a0)*i/n; p.append((r*math.sin(a),yt+r*math.cos(a)))
    return p
def sweep(p,prof,m,z=0,closed=False,uv=1):
    """沿路徑掃一個剖面 [(往外,往上)…]"""
    N=len(p); K=len(prof); V=[]; F=[]; L=0; U=[]
    for i,(x,y) in enumerate(p):
        a=p[(i-1)%N] if closed or i else p[i]; b=p[(i+1)%N] if closed or i<N-1 else p[i]; t=Vector((b[0]-a[0],b[1]-a[1])).normalized(); nr=Vector((-t.y,t.x))
        if i: L+=math.hypot(x-p[i-1][0],y-p[i-1][1])
        for k,(o,h) in enumerate(prof): V.append((x+nr.x*o,y+nr.y*o,z+h)); U.append((L*uv,k/(K-1)*.5*uv))
    for i in range(N if closed else N-1):
        for k in range(K-1): j=(i+1)%N; F.append((i*K+k,j*K+k,j*K+k+1,i*K+k+1))
    me=bpy.data.meshes.new('s'); me.from_pydata(V,[],F); u=me.uv_layers.new()
    for l in me.loops: u.data[l.index].uv=U[l.vertex_index]
    o=bpy.data.objects.new('s',me); bpy.context.collection.objects.link(o); me.materials.append(m)
    for q in me.polygons: q.use_smooth=True
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); return o
def disc(p,m,z):
    me=bpy.data.meshes.new('d'); me.from_pydata([(x,y,z) for x,y in p],[],[tuple(range(len(p)))]); u=me.uv_layers.new()
    for l in me.loops: v=me.vertices[l.vertex_index].co; u.data[l.index].uv=(v.x,v.y)
    o=bpy.data.objects.new('d',me); bpy.context.collection.objects.link(o); me.materials.append(m)
    if me.polygons[0].normal.z<0: me.flip_normals()
    return o
felt=mat('velour_velvet',1.5,tint=(.014,.215,.125),gain=1.55,sat=0,rough=.95); lea=mat('brown_leather',.85,tint=(.62,.33,.22),gain=.95,rough=.36,coat=.25,bump=1.2)
wal=mat('black_walnut_veneer_02',1.1,gain=.55,tint=(1,.80,.62),rough=.22,coat=.6); brs=mat(None,tint=(.95,.66,.27),rough=.24,metal=1); gold=mat(None,tint=(.80,.58,.24),rough=.8); thr=mat(None,tint=(.80,.62,.40),rough=.7); blk=mat(None,tint=(.018,.018,.022),rough=.35,coat=.4)
RO=RX-.15                                         # 桌邊中心線
inner=RX-.30; track=inner-.11
# 桌面板、木圈、絨布
disc(path(RX-.10),wal,-.05)
sweep(path(inner+.03),[(-.15,.0),(-.15,.018),(-.13,.028),(.0,.028),(.04,.0)],wal,-.01,uv=.9)
disc(path(track),felt,.0)
sweep(path(track+.004),[(-.012,.0),(-.010,.022),(.0,.030),(.010,.022),(.012,.0)],brs)
b=track-.40; sweep(path(b),[(-.011,.002),(.011,.002)],gold); sweep(path(b-.045),[(-.004,.002),(.004,.002)],gold)
# 皮革桌邊：圓鼓鼓的剖面，兩端收圓；內外各一條車線
GAP=.66; P=path(RO,GAP); pr=[(.15*math.cos(a),.145*max(0,math.sin(a))**.8) for a in [math.pi*i/20 for i in range(21)]]; pr=[(.152,-.16)]+pr+[(-.152,-.02)]
sweep(P,pr,lea,.0)
for e in (P[0],P[-1]): o=ball((e[0],e[1],0),.15,lea,(1,1,.95))
def stitches(off,h):
    L=0; q=path(RO+off,GAP)
    for a,c in zip(q,q[1:]):
        L+=math.hypot(c[0]-a[0],c[1]-a[1])
        if L>=.062: L=0; o=box((c[0],c[1],h),(.036,.010,.010),thr,.003); o.rotation_euler[2]=math.atan2(c[1]-a[1],c[0]-a[0])
stitches(.076,.124); stitches(-.076,.124)
# 荷官前面：木邊、籌碼盤
ty=TOP-.62; W=1.44
box((0,ty,.012),(W+.07,.42,.03),brs,.012); box((0,ty,.016),(W,.36,.035),blk,.01)
cs=[(.72,.03,.05),(.72,.03,.05),(.05,.16,.55),(.05,.16,.55),(.03,.36,.16),(.03,.36,.16),(.03,.03,.04),(.03,.03,.04),(.85,.50,.06),(.85,.50,.06)]
wh=mat(None,tint=(.92,.90,.84),rough=.4); ms={c:mat(None,tint=c,rough=.38,coat=.2) for c in set(cs)}
for i,c in enumerate(cs):
    x=-W/2+.08+(W-.16)*i/9; n=13-[0,2,1,4,0,3,2,0,5,1][i]
    for k in range(n): o=cyl((x,ty-.155+k*.024,.045),.062,.021,ms[c] if k%4 else wh,(90,0,0),.003,28)
# 地毯、木牆、壁燈
fl=-2.2; car=mat('floral_jacquard',1.9,tint=(.62,.13,.17),gain=1.5,rough=.95); plane(16,24,car,(0,0,fl))
wy=Y(100,fl); wood=mat('dark_wood',2.2,90,gain=.75,sat=.8,rough=.35,coat=.35)
box((0,wy,0),(12,.2,9),wood,0)
for x in (-1.72,-.62,.62,1.72): box((x,wy-.13,.5),(.09,.1,8),wood,.02)
for x0,x1 in ((-1.62,-.72),(-.52,.52),(.72,1.62)):
    for z0 in (-1.95,):
        for a,bb in (((x0+x1)/2,z0),((x0+x1)/2,z0+1.9)): box((a,wy-.12,bb),(x1-x0,.05,.035),brs,.01)
        for xx in (x0,x1): box((xx,wy-.12,z0+.95),(.035,.05,1.9),brs,.01)
sh=glow((1,.72,.38),5)
for x in (-1.17,1.17):
    cyl((x,wy-.30,-.98),.10,.34,sh,(0,0,0),.02); cyl((x,wy-.30,-1.18),.13,.04,brs); cyl((x,wy-.30,-.78),.13,.04,brs); pt((x,wy-.60,-.98),(1,.66,.32),26,.12)
# 燈：桌子上方一盞暖色吊燈，兩側壓暗；左上一點冷光勾皮革的邊
spot((0,.3,7.5),(0,-.1,0),(1,.90,.72),1000,1.1,50,1); spot((0,TOP+.3,5.5),(0,TOP-.5,0),(1,.88,.68),240,.7,46,1); area((-4.5,3.5,3.5),(0,0,0),(.75,.85,1),70,1.5,5); area((4,-4,3),(0,-2,0),(1,.8,.6),60,1.5,3)
for x in (-2.6,2.6): area((x,1,1.5),(x*.9,0,fl),(1,.74,.5),75,1.2,6)
area((0,-6.5,2.5),(0,-5.4,fl),(1,.74,.5),60,4,1)
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); s.camera=o; c.type='ORTHO'; c.ortho_scale=H if H>4 else 4; c.sensor_fit='VERTICAL'
o.location=(0,-ST*20,CT*20); o.rotation_euler=(TH,0,0)
out('poker',.1,q=80)
