import json,math,base64,numpy as np
from PIL import Image
S='/tmp/claude-0/s/704669116512/scratchpad/sul/'
import re
# ---- relevo ----
M=np.zeros((16*256,10*256),np.float32)
for i,x in enumerate(range(17,27)):
  for j,y in enumerate(range(29,45)):
    a=np.asarray(Image.open(f'{S}dem/{x}-{y}.png').convert('RGB')).astype(np.float32);M[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
M=np.maximum(M,0);n=64*256
px=lambda lon:(lon+180)/360*n-17*256
def py(lat):
  r=math.radians(lat);return (1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n-29*256
src=open('/home/user/brasil-na-estrada/jogo/relevo.js').read()
P=.2;LO=-82.2;LA=13.2;W=244;H=350
AA=np.zeros((H,W));RR=np.zeros((H,W))
for j in range(H):
  y=py(LA-j*P)
  for i in range(W):
    x=px(LO+i*P);q=M[max(0,int(y-6)):int(y+7),max(0,int(x-6)):int(x+7)];AA[j,i]=q.mean();RR[j,i]=np.percentile(q,92)-np.percentile(q,8)
A=np.round(np.sqrt(np.clip(AA,0,2600)/2600)*255).astype(np.uint8);R=np.round(np.sqrt(np.clip(RR,0,1000)/1000)*255).astype(np.uint8)
import subprocess
v=json.loads(subprocess.check_output(['node','-e','const s=require("fs").readFileSync("/home/user/brasil-na-estrada/jogo/relevo.js","utf8");console.log(JSON.stringify(new Function(s+";return{R:RELEVO,I:RIOS}")()))']))
o=v['R'];print('antigo',o['lon'],o['lat'],o['w'],o['h'])
assert abs(o['lon']+75)<1e-9 and o['w']==207
oa=np.frombuffer(base64.b64decode(o['alt']),np.uint8).reshape(o['h'],o['w']);od=np.frombuffer(base64.b64decode(o['des']),np.uint8).reshape(o['h'],o['w'])
i0=round((o['lon']-LO)/P);j0=round((LA-o['lat'])/P);print('desloc',i0,j0,'dif media',np.abs(A[j0:j0+o['h'],i0:i0+o['w']].astype(int)-oa).mean())
A[j0:j0+o['h'],i0:i0+o['w']]=oa;R[j0:j0+o['h'],i0:i0+o['w']]=od
np.savez(S+'rel.npz',A=A,R=R,AA=AA);json.dump(v['I'],open(S+'rios0.json','w'))
