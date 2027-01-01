"""分幾個程序平行算：python3 run.py 程式.py 輸出資料夾 像素 取樣 [名稱,…]；不給名稱就全部"""
import subprocess,sys,importlib
f,o,px,sm=sys.argv[1:5];L=sys.argv[5].split(',') if len(sys.argv)>5 else subprocess.run([sys.executable,'-c',f"import sys;sys.argv=['x'];import {f[:-3]} as m;print('@'+','.join(getattr(m,'P',None) or m.B))"],capture_output=True,text=True).stdout.split('@')[1].strip().split(',')
N=min(4,len(L));ps=[subprocess.Popen([sys.executable,f,','.join(L[i::N]),o]+([px] if px!='-' else [])+[sm],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True) for i in range(N)]
for p in ps:
    t=p.communicate()[0];print('\n'.join(l for l in t.split('\n') if l.startswith('OK')));print(t[t.index('FAIL'):][:900] if 'FAIL' in t else '',end='\n' if 'FAIL' in t else '')
