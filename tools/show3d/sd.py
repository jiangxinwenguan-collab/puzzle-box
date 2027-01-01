# 有號距離場小工具（y 朝上、+z 朝前），給 chars.py 用
import numpy as np
A=np.asarray
def ln(p): return np.sqrt((p*p).sum(-1))
def sph(p,c,r): return ln(p-A(c))-r
def ell(p,c,r):
    r=A(r,float); q=p-A(c); k0=ln(q/r); k1=ln(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a=A(a,float); b=A(b,float); d=b-a; h=np.clip(((p-a)@d)/(d@d),0,1); return ln(p-a-h[...,None]*d)-(ra+(rb-ra)*h)
def rbox(p,c,h,r):
    q=np.abs(p-A(c))-(A(h)-r); return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def su(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def ss(a,b,k): return -su(-a,b,k)          # a 挖掉 b
def si(a,b,k): return -su(-a,-b,k)
def U(k,*L):
    d=L[0]
    for x in L[1:]: d=su(d,x,k)
    return d
def rot(p,c,ax,ang):
    """把 p 繞 c 反轉 ang（等於把形狀轉 ang）"""
    c=A(c,float); q=p-c; s,k=np.sin(-ang),np.cos(-ang); x,y,z=q[...,0],q[...,1],q[...,2]
    if ax=='x': y,z=y*k-z*s,y*s+z*k
    elif ax=='y': x,z=x*k+z*s,-x*s+z*k
    else: x,y=x*k-y*s,x*s+y*k
    return np.stack([x,y,z],-1)+c
def tor(p,c,R,r,ax='y'):
    q=p-A(c); i={'x':(1,2,0),'y':(0,2,1),'z':(0,1,2)}[ax]; a=np.hypot(q[...,i[0]],q[...,i[1]])-R; return np.hypot(a,q[...,i[2]])-r
def mir(p): q=p.copy(); q[...,0]=np.abs(q[...,0]); return q
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t): return A(a,float)+(A(b,float)-A(a,float))*t[...,None]
def hx(h): v=int(h[1:],16); return A([v>>16,v>>8&255,v&255])/255.
_r=np.random.RandomState(3).rand(64,64,64)
def noise(p,f):
    q=p*f+100; i=np.floor(q).astype(int); t=q-i; t=t*t*(3-2*t); i&=63; j=(i+1)&63
    x0,y0,z0=i[...,0],i[...,1],i[...,2]; x1,y1,z1=j[...,0],j[...,1],j[...,2]; tx,ty,tz=t[...,0],t[...,1],t[...,2]
    l=lambda a,b,t:a+(b-a)*t
    return l(l(l(_r[x0,y0,z0],_r[x1,y0,z0],tx),l(_r[x0,y1,z0],_r[x1,y1,z0],tx),ty),l(l(_r[x0,y0,z1],_r[x1,y0,z1],tx),l(_r[x0,y1,z1],_r[x1,y1,z1],tx),ty),tz)
