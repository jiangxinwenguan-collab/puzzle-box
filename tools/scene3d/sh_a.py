"""方塊、數字磚、六角片、車、木箱、水管"""
from piece import *
from sheets import sheet,add
B=sheet('block',168)
def facet(w,z0,zr,zt,rim,top,r,m,m2=None,rec=0):
    """寶石切面：直邊、圓角、斜面升到中央平台。rim＝外圈平邊寬、top＝平台離邊多遠、rec＝平台再往下凹多深"""
    pr=[(.05,z0),(0,z0+.05,0),(0,zr-.07,0)]+arc(0,zr-.07,.07,zr,5)+[(rim,zr,0),(rim+.015,zr-.03,0),(rim+.03,zr-.01,1),(top-.02,zt-.012,1),(top,zt,1)]
    if rec: pr+=[(top+.03,zt,1),(top+.05,zt-rec,1)]
    loft(rr(w,w,r),pr,[m,m2 or m])
def blk():   # 上漆木塊，切成四個斜面
    facet(.95,-.46,.10,.40,.085,.52,.13,tint(.26,.8,'white_oak_veneer',1.5,(0,0,90),.5,1.2,.25))
def rock(): o=tile(.9,.9,.24,-.46,.3,.2,[tm('rock_boulder_dry',1.4,gain=.9,bump=.8)]); rough(o,.14,.5,3)
def bomb(pu):
    m=cm((.16,.06,.36) if pu else (.022,.024,.032),.16,.25,1,bump=.1,bs=6); ball(.70,m,(0,-.1,0)); lathe([(.0,0),(.2,0),(.2,.17),(.15,.2),(.0,.2)],[brass()],ax='z').matrix_world=Matrix.Translation((.34,.40,.34))@Vector((.55,.72,.3)).to_track_quat('Z','Y').to_matrix().to_4x4()
    tube([(.44,.52,.40),(.52,.72,.46),(.66,.80,.42),(.80,.76,.40)],.045,tm('hessian_230',.3,(1,.86,.6),1.3)); ball(.07,cm((1,.55,.12),em=9),(.82,.76,.40))
add(B,'tyblk',blk,t=True); add(B,'tyrock',rock); add(B,'tybomb/#232338',lambda:bomb(0)); add(B,'tybomb/#3a1a78',lambda:bomb(1))
# 數字合併：每升一級換一種真材料
M=sheet('merge',240)
def num(m,m2=None): facet(.95,-.46,.14,.40,.075,.27,.15,m,m2)
V='walnut_veneer'
MT=[lambda:(tm('white_oak_veneer',2.2,(1,.74,.40),1.35,coat=.5),),lambda:(tm(V,2.0,(1,.46,.24),1.45,coat=.5),),lambda:(tm('clay_plaster',3,(1,.36,.16),1.35,ro=.35,coat=.6,bump=.4),),lambda:(tm('marble_cliff_03',2.6,(.06,.66,.34),1.7,ro=.12,coat=1,bump=0),),lambda:(cm((.86,.36,.18),.22,1,bump=.12,bs=7),cm((.80,.32,.15),.34,1,bump=.2,bs=16)),
 lambda:(cm((.62,.008,.02),.07,coat=1,sss=.15,bump=.03,bs=3),),lambda:(cm((.80,.82,.86),.2,1,bump=.05),cm((.72,.74,.78),.36,1,bump=.16,bs=22)),lambda:(cm((.20,.03,.62),.07,coat=1,sss=.15,bump=.03,bs=3),),lambda:(cm((.01,.10,.66),.07,coat=1,sss=.15,bump=.03,bs=3),),lambda:(gold(.16),cm((1,.62,.16),.42,1,bump=.15,bs=20)),lambda:(cm((.10,.52,.72),.05,coat=1,sss=.15,bump=.05,bs=3),),lambda:(cm((.035,.02,.07),.08,coat=1,bump=.05,bs=3),)]
for i,f in enumerate(MT):
    def g(f=f,i=i):
        num(*f())
        if i==11: loft(rr(.70,.70,.05),[(0,.30),(0,.425,0),(.035,.425,0),(.035,.30,0)],[gold()],cap=False,back=False)
    add(M,f'tytile/l{i}',g)
C=sheet('tile',240)
def cer(): # 釉陶磚，金線嵌邊
    tile(.95,.95,.19,-.46,.26,.15,[tint(.10,1,'marble_cliff_03',2.4,(0,0,0),.34,1.7,.03,lv=.88)]); loft(rr(.77,.77,.13),[(0,.2),(0,.275,0),(.012,.285,0),(.038,.285,0),(.05,.275,0),(.05,.2,0)],[gold(.2)],cap=False,back=False)
def cerg(): tile(.95,.95,.19,-.46,.26,.15,[gold(.24)]); loft(rr(.77,.77,.13),[(0,.2),(0,.275,0),(.012,.285,0),(.038,.285,0),(.05,.275,0),(.05,.2,0)],[cm((1,.95,.8),.1,coat=1)],cap=False,back=False)
add(C,'tycer/#ffc02a',cerg); add(C,'tycer',cer,t=True)
# 數獨：象牙牌、漆牌
def iv(m): tile(.93,.93,.17,-.42,.26,.14,[m],rec=(.16,.022,0))
add(C,'t2iv/given',lambda:iv(tm('white_maple_veneer',2.6,(1,.88,.66),1.3,ro=.28,coat=.5,bump=.06,sss=.1))); add(C,'t2iv/key',lambda:iv(tm('white_maple_veneer',2.6,(1,.76,.48),1.25,ro=.3,coat=.4,bump=.08)))
add(C,'t2iv/mine',lambda:iv(cm((.012,.27,.26),.10,coat=1,bump=.03))); add(C,'t2iv/bad',lambda:iv(cm((.62,.03,.03),.10,coat=1,bump=.03))); add(C,'t2iv/keyon',lambda:iv(cm((1,.50,.06),.16,coat=1,em=.12)))
def mahj(): o=tile(.93,.90,.15,-.10,.30,.12,[cm((.93,.88,.76),.16,coat=.8,sss=.15,bump=.015)]); o.location.y=.03; q=tile(.93,.90,.15,-.62,-.12,.04,[cm((.01,.20,.12),.12,coat=1)]); q.location.y=-.05
add(C,'t3pc',mahj,tilt=.10)
H=sheet('hex',200)
def hexa(): loft(ngon(.935,6,90,.07),[(.05,-.34),(0,-.30,0),(0,.04,0)]+arc(0,.04,.06,.10,5)+[(.075,.10,0),(.09,.075,0),(.105,.095,1),(.29,.32,1),(.31,.335,1)],[tint(.10,1,nb=.04,ns=3,lv=.9)])
add(H,'tyhex',hexa,t=True)
def hw(k):
    m=[lambda:tm('walnut_veneer',1.8,(1,.8,.6),1.4,coat=.3),lambda:tm('dark_wood',2,gain=1.2),lambda:tm('marble_01',2,(.6,.85,1),1.2,ro=.15,coat=1)][k](); b=[lambda:tm('dark_wood',1.6,(.8,.6,.5),1.1),lambda:tm('dark_wood',2,gain=.5),lambda:cm((.35,.6,.75),.2)][k]()
    loft(ngon(1.04,6,90,.05),[(.02,-.3),(0,-.28,0),(0,.14,0)]+arc(0,.14,.05,.19,4)+[(.085,.19,0)]+arc(.085,.19,.125,.13,4,0)+[(.135,-.12,0),(.16,-.13,1)],[m,b])
for k in range(3): add(H,f'tyhwl/{k}',lambda k=k:hw(k))
