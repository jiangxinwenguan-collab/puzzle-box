import sys;from PIL import Image
out,cols,*L=sys.argv[1:];cols=int(cols);I=[Image.open('/tmp/mist/o/'+n) for n in L];w,h=I[0].size
o=Image.new('RGB',(w*cols,h*((len(L)+cols-1)//cols)))
for i,m in enumerate(I):o.paste(m.convert('RGB').resize((w,h)),(i%cols*w,i//cols*h))
o.save('/tmp/mist/o/'+out)
