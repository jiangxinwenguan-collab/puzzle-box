import json,zlib,base64
H=json.load(open('/tmp/ex/data.json'));b=open('/tmp/ex/data.bin','rb').read();H['size']=len(b)
H['arr']={k:v for k,v in H['arr'].items()}
s=base64.b64encode(zlib.compress(b,9)).decode()
open('/home/user/puzzle-box/app/29zy1-avatar3-data.js','w').write('/* 動漫立體人偶的模型資料（自動產生，不要手改）。頭部改自 pixiv Inc. VRM 範例（VRM Public License 1.0），身體衣鞋 MakeHuman（CC0），見 LICENSES-avatar.md */\nwindow.AVD3={H:'+json.dumps(H,separators=(',',':'))+',B:"'+s+'"};\n')
print(len(s))
