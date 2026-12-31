# 由 mk3.py 從 m3.py 抽出來的共用造型，不要手改
from m3 import *
def lib3(w,q,FL,TW,WS,LS,FA):
    k=q.k;P=q.P;SM,KM=q.SM,q.KM;V=Vector;zf=lambda n:n*.1-.005;MB,BZ=(.80,.765,.69),(.17,.235,.20)
    def q4(a,b,c,d,L,n,sc=2.4,lw=1.,uv=None,off=(0,0)):
        a,b,c,d=map(V,(a,b,c,d));u=(b-a);v=(d-a);o=k.grid([[a,b],[d,c]],uv or [[(off[0],off[1]),(off[0]+u.length/sc,off[1])],[(off[0],off[1]+v.length/sc),(off[0]+u.length/sc,off[1]+v.length/sc)]],L,lambda p:V(n),False);o['lw']=lw;return o
    flat=lambda x0,y0,x1,y1,z,L=FL,sc=2.4,lw=1.:q4((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z),L,(0,0,1),sc,lw,[[(x0/sc,y0/sc),(x1/sc,y0/sc)],[(x0/sc,y1/sc),(x1/sc,y1/sc)]])
    def up(x0,y0,x1,y1,z0,z1,L,n,sc=2.4,lw=1.):
        ln=math.hypot(x1-x0,y1-y0);s=(x0+y0);return q4((x0,y0,z0),(x1,y1,z0),(x1,y1,z1),(x0,y0,z1),L,n,sc,lw,[[(s/sc,z0/sc),((s+ln)/sc,z0/sc)],[(s/sc,z1/sc),((s+ln)/sc,z1/sc)]])
    def steps(ax,u0,u1,v0,sg,n0,n1,L=TW,label=None):
        """ax 走的方向；每階 10 公分高、28 公分深"""
        for i in range(n0,n1):
            a=v0+sg*.28*(i-n0);b=a+sg*.28;z0,z1=(zf(i) if i else 0),zf(i+1)
            if ax=='y':q4((u0,a,z0),(u1,a,z0),(u1,a,z1),(u0,a,z1),L,(0,-sg,0),1.2);q4((u0,a-sg*.018,z1),(u1,a-sg*.018,z1),(u1,b,z1),(u0,b,z1),WS,(0,0,1),1.2,off=(i*.37,i*.21));q4((u0,a-sg*.018,z1-.025),(u1,a-sg*.018,z1-.025),(u1,a-sg*.018,z1),(u0,a-sg*.018,z1),WS,(0,-sg,0),1.2,.5)
            else:q4((a,u0,z0),(a,u1,z0),(a,u1,z1),(a,u0,z1),L,(-sg,0,0),1.2);q4((a-sg*.018,u0,z1),(b,u0,z1),(b,u1,z1),(a-sg*.018,u1,z1),WS,(0,0,1),1.2,off=(i*.37,i*.21))
    def arc(o,d,n,B,wo,z0,hs,z1,t,L=FA,back=None,label=None,lw=.7):
        """一個開間：o 左下、d 沿牆、n 朝中庭；back=有底的壁龕"""
        o,d,n=V((*o,0)),V((*d,0)),V((*n,0));u0,u1=(B-wo)/2,(B+wo)/2;R=wo/2;c=B/2;m=14;C=[(c-R*math.cos(math.pi*i/m),z0+hs+R*math.sin(math.pi*i/m)) for i in range(m+1)];p=lambda u,z,e=0.:o+d*u+n*e+Z3*z;s0=(o.x+o.y)
        for e,nn in((0,n),(-t,-n)) if back is None else ((0,n),):
            f=lambda a,b,c_,d_:q4(p(*a,e),p(*b,e),p(*c_,e),p(*d_,e),L,nn,2.4,lw,[[((s0+a[0])/2.4,a[1]/2.4),((s0+b[0])/2.4,b[1]/2.4)],[((s0+d_[0])/2.4,d_[1]/2.4),((s0+c_[0])/2.4,c_[1]/2.4)]])
            f((0,z0),(u0,z0),(u0,z1),(0,z1));f((u1,z0),(B,z0),(B,z1),(u1,z1))
            for i in range(m):f(C[i],C[i+1],(C[i+1][0],z1),(C[i][0],z1))
        K=[(u0,z0)]+C+[(u1,z0)];l=[0]
        for a,b in zip(K,K[1:]):l.append(l[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
        mid=p(c,z0+hs*.6);o_=k.grid([[p(*a,0) for a in K],[p(*a,-t) for a in K]],[[(x/1.6,0) for x in l],[(x/1.6,t/1.6) for x in l]],L,lambda g:mid-g,False);o_['lw']=lw
        if back is not None:o_=k.grid([[p(*a,-t) for a in K],[p(a[0],z0,-t) for a in K]],[[((s0+a[0])/2.4,a[1]/2.4) for a in K],[((s0+a[0])/2.4,z0/2.4) for a in K]],back,lambda g:n,False);o_['lw']=lw
        A=[p(c-(R+.02)*math.cos(math.pi*i/20),z0+hs+(R+.02)*math.sin(math.pi*i/20)) for i in range(21)];ct=p(c,z0+hs);x=k.sweep(A,[n]*21,[(a-ct).normalized() for a in A],[(0,0),(.05,0),(.05,.06),(.035,.07),(.035,.13),(.07,.15),(.07,.20),(0,.22)],LS,1.,0,False,True);x['lw']=.6
        rot=math.degrees(math.atan2(d.y,d.x))
        for a,b in((0,u0),(u1,B)):
            for zz,hh,ex in((z0+hs-.07,.05,.05),(z0+hs-.02,.06,.08),(z0+.16,.32,.04)):
                g=t if back is None else 0;cc=o+d*(a+b)/2+n*((ex-(g+ex if g else 0))/2);x=w.box((*cc.xy,zz),(b-a+.02,(g+2*ex) if g else ex*2,hh),LS,1.3,rot,bev=.006);x['lw']=.5
        kc=p(c,z0+hs+R+.14,.05);x=w.box(kc,(.20,.20,.34),LS,1.,rot,bev=.012);x['lw']=.6
        return p(c,z0,0)
    def ped(x,y,z,sx,sy,h,L=WS,rot=0,label='雕像基座'):
        with w.obj(label,rot):w.box((x,y,z+.05),(sx+.10,sy+.10,.11),L,.9,rot);w.box((x,y,z+h/2+.02),(sx,sy,h-.10),L,.9,rot);w.box((x,y,z+h-.035),(sx+.07,sy+.07,.07),L,.9,rot)
        return z+h
    def scan(n,x,y,z,rot,s,col=MB,key='marble',label=None,tri=5000,rx=0):
        with w.obj(label or '石像',rot):return stonify(w,P(n,x,y,rot,z=z,s=s,tri=tri,rx=rx),col,key,.45 if key=='marble' else .38)
    def lady(x,y,z,rot,H,seed,h=.7,L=WS,head=True,label='女神石像',S_=SM,tri=4200):z=ped(x,y,z,.40*H,.40*H,h,L,rot) if h else z;k.figure((x,y,z),rot,H,S_,seed,head,tri,label)
    def seat(x,y,z,rot,ln=1.6):
        with w.obj('石長椅',rot):
            c,s_=math.cos(math.radians(rot)),math.sin(math.radians(rot));w.box((x,y,z+.41),(ln,.46,.09),WS,1.2,rot)
            for u in(-ln*.36,ln*.36):w.box((x+c*u,y+s_*u,z+.19),(.15,.38,.39),WS,1.2,rot)
    return SimpleNamespace(**{a:b for a,b in locals().items() if a!="w"})
