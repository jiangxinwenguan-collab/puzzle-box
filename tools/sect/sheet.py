import sys
from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);L=[Image.open(x).convert('RGB') for x in f];w,h=L[0].size
O=Image.new('RGB',(w*c,h*-(-len(L)//c)))
for i,m in enumerate(L):O.paste(m,(i%c*w,i//c*h))
O.save(o,quality=88)
