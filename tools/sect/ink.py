"""水墨淡彩：python3 ink.py yard out.webp [寬]。輪廓從深度和法線抓，遠的線淡、近的線濃；顏色壓成一塊一塊，紙紋和暈染最後加"""
import sys,numpy as np,cv2,OpenEXR
n,out=sys.argv[1:3];F=OpenEXR.File(f'/tmp/bl/sect/{n}.exr');P={k:c.pixels for p in F.parts for k,c in p.channels.items()}
g=lambda *s:next((P[q] for q in P for k in s if k in q),None)
C=g('Combined')[...,:3];Z=g('Depth');Z=Z[...,0] if Z.ndim>2 else Z;N=g('Normal');N=np.stack([g('Normal.'+a) for a in 'XYZ'],-1) if N.ndim<3 else N
C=np.nan_to_num(C).clip(0,1).astype(np.float32);C=np.where(C<=.0031308,C*12.92,1.055*C**(1/2.4)-.055).astype(np.float32);Z=np.minimum(Z.astype(np.float32),90);N=N.astype(np.float32);h,w=Z.shape;k=w/800
rs=np.random.RandomState(4)
def nz(s,o=4):
    a=np.zeros((h,w),np.float32);q=0
    for i in range(o):
        m=max(2,int(s*2**i));a+=cv2.resize(rs.rand(int(m*h/w)+2,m+2).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)/2**i;q+=1/2**i
    return a/q
# 上色：保邊平滑，再分層
D=C.copy()
for _ in range(3):D=cv2.bilateralFilter(D,0,.10,5*k)
H=cv2.cvtColor(D,cv2.COLOR_RGB2HSV);v=H[...,2];L=7;q=v*L;v2=(np.floor(q)+np.clip((q-np.floor(q)-.35)/.3,0,1))/L;H[...,2]=v*.45+v2*.55;H[...,1]*=.96;D=cv2.cvtColor(H,cv2.COLOR_HSV2RGB);D=D*.74+C*.26;D=D**.84
# 提亮、暖紙色
D=np.clip(D,0,1)**.86;wash=nz(5);D=D*(1-.10*(wash[...,None]-.5)*2)
# 遠處往紙色退
far=np.clip((Z-14)/46,0,1)[...,None];pap=np.array([.955,.935,.885],np.float32);sky=(Z>=89)[...,None];yy=np.linspace(0,1,h,dtype=np.float32)[:,None,None]
D=D*(1-far*.40)+pap*far*.40;D=np.where(sky,D*(.45+.25*(1-yy))+pap*(.55-.25*(1-yy)),D)
# 線
def sob(a):return np.hypot(cv2.Sobel(a,cv2.CV_32F,1,0,ksize=3),cv2.Sobel(a,cv2.CV_32F,0,1,ksize=3))
lz=np.log(np.maximum(Z,.3));e=np.clip(sob(lz)*3.2-.30,0,1);en=np.clip(sum(sob(N[...,i]) for i in range(3))*.30-.42,0,1)*.62;g_=cv2.cvtColor(C,cv2.COLOR_RGB2GRAY);ec=np.clip(sob(cv2.GaussianBlur(g_,(0,0),.8*k))*1.25-.42,0,1)*.42
E=np.maximum(np.maximum(e,en),ec);E=cv2.GaussianBlur(E,(0,0),.75*k);E=np.clip(E*1.5,0,1)*(1-.72*np.clip((Z-7)/34,0,1))*(.62+.62*nz(26,3));E=np.clip(E,0,.92)[...,None];ink=np.array([.15,.14,.17],np.float32);D=D*(1-E)+ink*E
# 紙紋
t=cv2.GaussianBlur(rs.rand(h,w).astype(np.float32),(0,0),.7)-.5;D=D*(1+t[...,None]*.16);D=np.clip(D,0,1)
cv2.imwrite(out,(D[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80] if out.endswith('webp') else [])
