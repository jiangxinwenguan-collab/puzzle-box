# 天空、燈光暈、調色：python -I ninth_mix.py bat|mnd 來源 格 輸出
import sys,math,numpy as np,cv2
K,D,FR,OUT=sys.argv[1:5];A=np.load(f'{D}/{K}{FR}.npy');H,W=A.shape[:2];F,HZ=(560,320) if K=='bat' else (1750,250);s=W/400;y,x=np.mgrid[0:H,0:W];el=np.arctan((HZ*s-y)/(F*s));az=np.arctan((x-W/2)/(F*s))
im=cv2.imread('/tmp/bl/hd/qwantani_sunset_puresky.hdr',-1)[:,:,::-1];hh,hw=im.shape[:2];sk=cv2.remap(np.clip(im,0,20),(((az/(2*np.pi)+.44)%1)*hw).astype('f'),((.5-el*1.3/np.pi)*hh).astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP);lu=np.maximum(sk@np.array([.3,.55,.15],'f'),1e-4);cl=np.clip(lu/cv2.GaussianBlur(lu,(0,0),W*.16),0,3)
L=lambda h:np.array([(int(h[i:i+2],16)/255)**2.2 for i in(1,3,5)]);S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));e=np.clip(el/.5,0,1)[...,None];sky=np.zeros((H,W,3))+L('#f0905a');
for a,b,c in((0,.25,'#b0587a'),(.2,.55,'#4a3c7c'),(.5,1,'#141c48')):sky=sky*(1-S(a,b,e))+L(c)*S(a,b,e)
w=S(.95,1.35,cl)[...,None]*.6;sky=sky*(1-w*.3)+w*L('#ff9a7a')*(.2+.7*(1-e));al=A[...,3:4];g=A[...,:3]+sky*(1-al);b=np.clip(A[...,:3]-1.1,0,30).astype('f');g=g+cv2.GaussianBlur(np.minimum(b,6),(0,0),W/130)*.35+cv2.GaussianBlur(b,(0,0),W/24)*.16+cv2.GaussianBlur(b,(0,0),W/8)*.05
if K=='bat':q=np.exp(-((y-HZ*s)/(60*s))**2)[...,None];g=g*(1-.10*q)+L('#8a7aa8')*.10*q
g*=1.12;g=np.clip(g*(2.2*g+.05)/(g*(2.0*g+.6)+.16),0,1)**(1/2.2);l=g.mean(-1,keepdims=True);g=np.clip(l+(g-l)*1.1,0,1);cv2.imwrite(OUT,(g[...,::-1]*255+.5).astype('u1'),[cv2.IMWRITE_JPEG_QUALITY,95]);print('OK',OUT)
