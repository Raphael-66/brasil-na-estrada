import json,math,base64,numpy as np
S='/tmp/claude-0/s/704669116512/scratchpad/sul/'
exec(open(S+'cid.py').read())
F=json.load(open(S+'paises.json'))['features']
def rdp(p,e):
  if len(p)<3:return p
  a,b=np.array(p[0]),np.array(p[-1]);d=b-a;l=math.hypot(*d);q=np.array(p)-a
  D=np.abs(d[0]*q[:,1]-d[1]*q[:,0])/l if l>1e-9 else np.hypot(q[:,0],q[:,1]);k=int(D.argmax())
  return rdp(p[:k+1],e)[:-1]+rdp(p[k:],e) if D[k]>e else [p[0],p[-1]]
N=dict(ARG='AR',URY='UY',PRY='PY',BOL='BO',CHL='CL',PER='PE',ECU='EC',COL='CO',VEN='VE',GUY='GY',SUR='SR',FRA='GF',PAN='PA_',TTO='TT_')
path={};poli={};brasil=None
for f in F:
  k=f['properties']['ADM0_A3'];g=f['geometry'];PP=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
  if k=='BRA':brasil=max((p[0] for p in PP),key=len)
  if k not in N or N[k] in('TT_',):continue
  out='';L=[]
  for p in PP:
    r=p[0];xs=[q[0] for q in r];ys=[q[1] for q in r]
    if k=='FRA' and not(-55<min(xs)<-51 and 1<min(ys)<6):continue
    if min(xs)<-83 and k!='PAN' or max(ys)>14:continue
    area=abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]))/2)
    if area<.05:continue
    L.append(r);s=rdp([list(q) for q in r],.018 if k!='CHL' else .03)
    out+='M'+'L'.join('%.1f %.1f'%((q[0]+74.5)*10,(5.8-q[1])*10) for q in s[:-1])+'Z'
  path[N[k]]=out;poli[N[k]]=L
print({k:len(v) for k,v in path.items()},sum(map(len,path.values())))
# fronteira de terra do Brasil: pontos do contorno perto de outro pais
def dentro(r,x,y):
  c=False
  for (a,b),(c1,d) in zip(r,r[1:]):
    if (b>y)!=(d>y) and x<(c1-a)*(y-b)/(d-b)+a:c=not c
  return c
def pais(x,y):
  for k,L in poli.items():
    for r in L:
      if dentro(r,x,y):return k
  return None
div=[]
allp=np.array([q[:2] for L in poli.values() for r in L for q in r])
for q in brasil:
  div.append([round(q[0],2),round(q[1],2)] if np.min(np.hypot(allp[:,0]-q[0],allp[:,1]-q[1]))<.02 else None)
seg=[];c=[]
for q in div+[None]:
  if q:c.append(q)
  elif c:
    if len(c)>1:seg.append(rdp(c,.03))
    c=[]
print('divisa',[len(s) for s in seg],[s[0] for s in seg],[s[-1] for s in seg])
# ---- biomas ----
v=np.load(S+'rel.npz');AA=v['AA']
src=open('/home/user/brasil-na-estrada/jogo/rede.js').read()
import subprocess
RD=json.loads(subprocess.check_output(['node','-e','const s=require("fs").readFileSync("/home/user/brasil-na-estrada/jogo/rede.js","utf8");console.log(JSON.stringify(new Function(s+";return{bn:REDE.bn,bio:REDE.bio}")()))']))
bn=RD['bn']+['andes','deserto','patagonia'];g=[]
for t in RD['bio'].split(','):g+=[ord(t[0])-97]*int(t[1:] or 1)
old=np.array(g).reshape(203,207)
I0=37;J0=35;W=244;H=348;LO=-74.8-.2*I0;LA=6.1+.2*J0
ix={b:i for i,b in enumerate(bn)}
inBR=lambda x,y:dentro(brasil,x,y)
coast=[]
for k,L in poli.items():
  for r in L:coast+=[q[:2] for q in r]
def alt(x,y):
  j=min(349,max(0,round((13.2-y)/.2)));i=min(243,max(0,round((x+82.2)/.2)));return AA[j,i]
B=np.zeros((H,W),int);nb=0
def crista(y): # longitude aproximada da crista dos Andes
  T=[(11,-73),(8,-73),(5,-74),(1,-77.3),(-2,-78.8),(-6,-78),(-10,-76.5),(-14,-73),(-17.5,-69.5),(-22,-67.8),(-28,-69),(-33,-70),(-38,-71),(-46,-72.5),(-56,-72)]
  for (a,b),(c,d) in zip(T,T[1:]):
    if y<=a and y>=c:return b+(d-b)*(a-y)/(a-c)
  return T[0][1] if y>11 else T[-1][1]
for j in range(H):
  y=LA-(j+.5)*.2
  for i in range(W):
    x=LO+(i+.5)*.2;oi,oj=i-I0,j-J0;o=0<=oi<207 and 0<=oj<203
    perto=o and (inBR(x,y) or inBR(x+.25,y) or inBR(x-.25,y) or inBR(x,y+.25) or inBR(x,y-.25) or x>-48 )
    if perto:B[j,i]=old[oj,oi];nb+=1;continue
    h=alt(x,y);w=x<crista(y)
    if h>2750 and y>-36:b='andes'
    elif y<-50:b='patagonia'
    elif y<-36.0 and (x<-71.4):b='sul'
    elif y<-38.2 :b='patagonia'
    elif y<-31 and w:b='pampa' if y<-33 else 'caatinga'
    elif w and y<-3.6:b='deserto'
    elif y<-24 and x<-65.9:b='patagonia'
    elif y<-31.3:b='pampa'
    elif y<-27.5 and x>-60:b='pampa'
    elif y<-19 and x<-58.2:b='caatinga'
    elif y<-22 and x>-56.8:b='mata'
    elif y<-19:b='pantanal'
    elif y<-15.8 and h<1500:b='cerrado'
    elif h>900 and y<-3:b='mata'
    elif y>7.6 and (x<-61 ) and h<350 and (y>9.3 or x<-71):b='litoral'
    elif h>700 and y>-3 and x<-66:b='mata'
    elif y>2.6 and -72.5<x<-59.3 and h<1500:b='lavrado'
    elif w and y>-3.6 and h<700:b='mata'
    else:b='amazonia'
    B[j,i]=ix[b]
s=[];f=B.ravel();i=0
while i<len(f):
  k=i
  while k<len(f) and f[k]==f[i]:k+=1
  s.append(chr(97+f[i])+(str(k-i) if k-i>1 else ''));i=k
bio=','.join(s);print('bio',len(bio),'do brasil',nb)
# ---- rios ----
LG={'Amazonas':84,'Paraná':60,'Uruguay':34,'Paraguay':34,'Orinoco':64,'Magdalena':40,'Marañón':50,'Ucayali':50,'Salado':18,'Colorado':20,'Negro':28,'Pilcomayo':18,'Meta':26,'Madre de Dios':24,'Mamoré':30,'Chubut':14,'Santa Cruz':18,'Bío-Bío':20,'Caquetá':34,'Desaguadero':16,'Madeira':42,'Japurá':34,'Purús':30}
R=[]
for f in json.load(open(S+'rios.json'))['features']:
  nm=f['properties']['name'];ge=f['geometry']
  if nm not in LG:continue
  for L in([ge['coordinates']] if ge['type']=='LineString' else ge['coordinates']):
    c=[]
    for p in L+[None]:
      ok=p and -82<p[0]<-34 and -56<p[1]<13 and not(-74<p[0]<-34.5 and -33<p[1]<5)
      if ok:c.append([p[0],p[1]])
      else:
        if c and p and p is not None:c.append([p[0],p[1]])
        if len(c)>2:R.append([LG[nm]]+[[round(a,2),round(b,2)] for a,b in rdp(c,.03)])
        c=[]
R+=[[150,[-57.9,-34.0],[-58.35,-33.9]]][:0]
print('rios',len(R),sum(len(r)-1 for r in R))
for c in C:
  p=pais(float(c[3]),float(c[4]))
  if p!=c[2]:print('conferir',c[0],c[2],p)
A=v['A'];D=v['R']
txt=open('/home/user/brasil-na-estrada/jogo/relevo.js').read();cab=txt[:txt.index('const RELEVO')];rab=txt[txt.index('/* largura em metros'):]
if 'América do Sul' not in cab:cab=cab.replace('Relevo real do Brasil','Relevo real da América do Sul')
open(S+'relevo.js','w').write(cab+'const RELEVO={lon:-82.2,lat:13.2,p:.2,w:244,h:350,alt:"%s",des:"%s"};\n'%(base64.b64encode(A.tobytes()).decode(),base64.b64encode(D.tobytes()).decode())+rab)
json.dump(dict(path=path,div=seg,bn=bn,bio=bio,rios=R,C=C,E=E),open(S+'mapa.json','w'),ensure_ascii=False)
