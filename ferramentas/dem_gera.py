import json,base64,math,sys
import numpy as np
from PIL import Image
S='./'
M=np.zeros((9*256,9*256),np.float32)
for i,x in enumerate(range(18,27)):
  for j,y in enumerate(range(30,39)):
    a=np.asarray(Image.open(f'{S}dem/z6/{x}-{y}.png').convert('RGB')).astype(np.float32);M[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
M=np.maximum(M,0);n=64*256
px=lambda lon:(lon+180)/360*n-18*256
def py(lat):
  r=math.radians(lat);return (1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n-30*256
P=.2;LO=-75.;LA=6.2;W=207;H=204
A=np.zeros((H,W),np.uint8);R=np.zeros((H,W),np.uint8);AA=np.zeros((H,W));RR=np.zeros((H,W))
for j in range(H):
  la=LA-j*P;y=py(la)
  for i in range(W):
    x=px(LO+i*P);q=M[max(0,int(y-6)):int(y+7),max(0,int(x-6)):int(x+7)]
    AA[j,i]=q.mean();RR[j,i]=np.percentile(q,92)-np.percentile(q,8)
A=np.round(np.sqrt(np.clip(AA,0,2600)/2600)*255).astype(np.uint8);R=np.round(np.sqrt(np.clip(RR,0,1000)/1000)*255).astype(np.uint8)
def em(lon,lat):
  i=round((lon-LO)/P);j=round((LA-lat)/P);return round(AA[j,i]),round(RR[j,i])
for n_,lo,la in[('Brasilia',-47.9,-15.8),('S Paulo',-46.6,-23.5),('Manaus',-60,-3.1),('Serra do Mar PR',-48.9,-25.4),('Mantiqueira',-44.8,-22.4),('Pantanal',-57,-18),('Chap Diamantina',-41.4,-13),('Neblina',-66,.8),('Serra Gaucha',-51,-29.2),('Recife',-35,-8)]:print(n_,em(lo,la))
# rios
def rdp(p,e):
  if len(p)<3:return p
  a,b=np.array(p[0]),np.array(p[-1]);d=b-a;l=np.hypot(*d) or 1;q=np.array(p)-a
  D=np.abs(d[0]*q[:,1]-d[1]*q[:,0])/l;k=int(D.argmax())
  return rdp(p[:k+1],e)[:-1]+rdp(p[k:],e) if D[k]>e else[p[0],p[-1]]
LG={'Amazonas':84,'Negro':56,'Madeira':42,'Tapajós':46,'Xingu':44,'Tocantins':38,'Araguaia':30,'São  Francisco':34,'Paraná':44,'Paranaíba':24,'Grande':24,'Uruguay':28,'Japurá':34,'Purús':30,'Branco':28,'Guaporé':22,'Mamoré':24,'Juruena':26,'Jequitinhonha':18,'Paraiba':16,'Culuene':18,'Caquetá':34,'Indaiá':16}
out=[]
for f in json.load(open(S+'dem/t'))['features']:
  nm=f['properties'].get('name')
  if nm not in LG or not f['geometry']:continue
  g=f['geometry'];LL=[g['coordinates']] if g['type']=='LineString' else g['coordinates']
  for L in LL:
    c=[]
    for p in L+[None]:
      if p and -74<p[0]<-34.5 and -33<p[1]<5:c.append([p[0],p[1]])
      else:
        if len(c)>2:
          s=rdp(c,.05);out.append([LG[nm]]+[[round(a,2),round(b,2)] for a,b in s])
        c=[]
out.append([30,[-57.7,-16],[-57.5,-19],[-58,-22.5]])
print(len(out),'rios',sum(len(o)-1 for o in out),'pontos')
open(S+'jogo/relevo.js','w').write('/* Relevo real do Brasil: altitude e desnível medidos por satélite (Terrain Tiles da AWS: SRTM, GMTED e ETOPO1),\n   resumidos a cada 0,2 grau. Rios: Natural Earth (domínio público). Gerado por programa. */\nconst RELEVO={lon:-75,lat:6.2,p:.2,w:%d,h:%d,alt:"%s",des:"%s"};\n/* largura em metros do jogo e pontos lon/lat */\nconst RIOS=%s;\n'%(W,H,base64.b64encode(A.tobytes()).decode(),base64.b64encode(R.tobytes()).decode(),json.dumps(out,separators=(',',':'))))
