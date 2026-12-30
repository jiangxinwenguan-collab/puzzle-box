import sys,re
s=open('dl.py',encoding='utf8').read().split("os.chdir(")[0];exec(s)
for a in sys.argv[1:]:
    k,n=a.split(':')
    try: print(a,(model if k=='m' else tex)(n) or 'ok')
    except Exception as e: print(a,e)
