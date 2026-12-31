# 從 m3.py 抽出共用造型 → src/kit3.py（埃及館、繪畫館共用）
s=open('src/m3.py',encoding='utf8').read();i=s.index('def build():\n');B=s[i:].split('\ndef LION')[0].split('\n')
def block(n):
    a=next(j for j,l in enumerate(B) if l.startswith(f'    def {n}('));b=a+1
    while b<len(B) and (B[b].startswith('        ') or not B[b].strip()):b+=1
    return '\n'.join(B[a:b])
flat=next(l for l in B if l.startswith('    flat='))
o='# 由 mk3.py 從 m3.py 抽出來的共用造型，不要手改\nfrom m3 import *\ndef lib3(w,q,FL,TW,WS,LS,FA):\n    k=q.k;P=q.P;SM,KM=q.SM,q.KM;V=Vector;zf=lambda n:n*.1-.005;MB,BZ=(.80,.765,.69),(.17,.235,.20)\n'+block('q4')+'\n'+flat+'\n'+'\n'.join(block(n) for n in('up','steps','arc','ped','scan','lady','seat'))+'\n    return SimpleNamespace(**{a:b for a,b in locals().items() if a!="w"})\n'
open('src/kit3.py','w',encoding='utf8',newline='\n').write(o)
