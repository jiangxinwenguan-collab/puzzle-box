# 從 m2.py 抽出共用造型 → src/kit2.py（羅浮宮各展廳共用）
import re
s=open('src/m2.py',encoding='utf8').read();i=s.index('def build():\n');B=s[i:].split('\nTT=dict')[0].split('\n')
def block(name):
    a=next(n for n,l in enumerate(B) if l.startswith(f'    def {name}('));b=a+1
    while b<len(B) and (B[b].startswith('        ') or not B[b].strip()):b+=1
    return '\n'.join(B[a:b])
a=next(n for n,l in enumerate(B) if l.startswith('    T=lambda key'));b=next(n for n,l in enumerate(B) if 'SKY=w.layer' in l)
c=next(n for n,l in enumerate(B) if l.startswith('    BASE='));pf=next(l for l in B if l.startswith('    PF='))
F='column door window plinth on bench vitrine crown coffin obelisk slab jar rope easel board sofa'.split()
o='# 由 mk2.py 從 m2.py 抽出來的共用造型，不要手改\nfrom m2 import *\nfrom types import SimpleNamespace\ndef lib(w):\n    k=Kit(w);P=w.put\n'+'\n'.join(B[a:b+1])+'\n'+B[c]+'\n'+pf+'\n'+'\n'.join(block(f) for f in F)+'\n    return SimpleNamespace(**{a:b for a,b in locals().items() if a!="w"})\n'
o=re.sub(r"(    WM=T)",r"\1",o);open('src/kit2.py','w',encoding='utf8',newline='\n').write(o);print(len(o))
