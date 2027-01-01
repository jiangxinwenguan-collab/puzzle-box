import sys,os;import fetch,os
from PIL import Image,ImageDraw
import concurrent.futures as f
Image.MAX_IMAGE_PIXELS=None
def g(a):
    p=fetch.A+'p/'+a+'.jpg'
    try:
        if not os.path.exists(p): fetch.save(fetch.files(a)['tonemapped']['url'],p)
        q=fetch.A+'p/s_'+a+'.jpg'
        if not os.path.exists(q): Image.open(p).convert('RGB').resize((640,320)).save(q)
        return a
    except Exception as e: print('ERR',a,repr(e)[:100])
if __name__=='__main__':
    A=sys.argv[2:]
    with f.ThreadPoolExecutor(6) as p: A=[a for a in p.map(g,A) if a]
    S=Image.new('RGB',(3*644,-(-len(A)//3)*324))
    for i,a in enumerate(A):
        m=Image.open(fetch.A+'p/s_'+a+'.jpg');d=ImageDraw.Draw(m);d.text((5,5),a,fill='red')
        for k in range(0,360,45): d.line((k*640/360,310,k*640/360,320),fill='red');d.text((k*640/360+2,300),str(k),fill='red')
        S.paste(m,(i%3*644,i//3*324))
    S.save(sys.argv[1],quality=80)
