"""底圖後製調色：name=(R,G,B 倍率)。算完圖跑一次"""
import sys,numpy as np; from PIL import Image
T=dict(garden=(.60,.80,.40),farm=(.66,.78,.42),parch=(.92,.78,.55),party=(.95,.95,1.0),candy=(.95,.85,.9))
for n in sys.argv[1:] or T:
    I=np.asarray(Image.open(f'/tmp/bl/o/{n}.png').convert('RGB'),np.float32)/255; Image.fromarray((np.clip(I**1.1*np.array(T[n]),0,1)*255).astype('uint8')).save(f'/tmp/bl/o/{n}.webp',quality=74,method=6)
