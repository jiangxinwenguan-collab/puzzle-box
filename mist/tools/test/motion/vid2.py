# 前後對照影片：上面改前、下面改後
from PIL import Image,ImageDraw,ImageFont
import glob,json,subprocess,os,sys
fp=[f for f in glob.glob('/usr/share/fonts/**/*',recursive=True) if 'CJK' in f and 'Bold' in f] or [f for f in glob.glob('/usr/share/fonts/**/*',recursive=True) if f.endswith(('.ttc','.otf','.ttf')) and ('wqy' in f or 'CJK' in f)]
F=lambda n:ImageFont.truetype(fp[0],n)
W,P=420,364;H=60+P*2
out=sys.argv[1]
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-crf','20','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
for i,(j,r,n) in ([x for x in enumerate(json.load(open('/tmp/mist/vj.json'))) if x[1][0]]):
  B=Image.new('RGB',(W,H),'#22344a');d=ImageDraw.Draw(B);d.text((W//2,30),n,font=F(28),fill='white',anchor='mm')
  lab=[]
  for t,c in(('改前','#35527c'),('改後','#b03a34')):
    L=Image.new('RGB',(84,40),c);ImageDraw.Draw(L).text((42,20),t,font=F(24),fill='white',anchor='mm');lab.append(L)
  A=[sorted(glob.glob(f'/tmp/mist/v/{i}_{w}/*.jpg')) for w in('old','new')]
  for a,b in zip(*A):
    for k,f in enumerate((a,b)):
      B.paste(Image.open(f).crop((0,30,W,30+P-4)),(0,60+k*P));B.paste(lab[k],(12,60+k*P+12))
    ff.stdin.write(B.tobytes())
ff.stdin.close();ff.wait()
