/* O Brasil inteiro como um mapa só: litoral, rios, cidades com ruas, estradas com curvas e relevo.
   Nada de desenho aqui: só números. Unidades em metros do jogo; x = leste, -z = norte.
   Escala: 1 km real vale cerca de 48 m. O traçado das estradas vem pronto de rede.js, um ponto a cada 32 m;
   cada estrada e cada cidade só "acorda" (ganha pontos a cada 4 m, altura, postos, placas) quando o carro chega perto. */
const GRAU_X=5184,GRAU_Z=5344,LON0=-52.5,LAT0=-14,CEL=256,BL=512,PASSO=4,RUA1=58,RUA2=150,RUA3=255,RCID=205,ACORDA=3000;
const SERRA={sul:1,mata:1,cerrado:.7,pampa:.6,litoral:.5,caatinga:.7,lavrado:.5,amazonia:.55,cocais:.5,pantanal:.3};
/* o que é sólido nos pátios da beira da estrada: [para fora, para trás, meia largura, meio comprimento], em metros a partir do centro do modelo */
const CAIXAS={posto:[[17,0,3.5,7.5],[0,-5,.9,2.3],[0,5,.9,2.3],[16.5,20,3.2,4],[17,-24,1.4,5],[10.4,-3.2,2.1,1],[10.4,3.2,2.1,1],[2.7,5,1,2.1]],prf:[[4,0,4.2,4.6],[-1.5,-15,1,2.2],[2.6,-15,1,2.2]]};
const suave=(a,b,x)=>{x=(x-a)/(b-a);return x<=0?0:x>=1?1:x*x*(3-2*x)},volta=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI};
/* ruído de valor em malha de 256 células, contínuo em qualquer lugar do mapa */
const RV=(()=>{const R=rng(2024),g=new Float32Array(65536);for(let i=0;i<65536;i++)g[i]=R();return(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const i=a&255,j=(b&255)<<8,k=(a+1)&255,l=((b+1)&255)<<8;return(g[j|i]*(1-u)+g[j|k]*u)*(1-v)+(g[l|i]*(1-u)+g[l|k]*u)*v}})();
const FBM=(x,y,o)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*RV(x+i*37.3,y+i*71.7);t+=a;a*=.5;x*=2.07;y*=2.07}return s/t};
/* relevo real (relevo.js): altitude em metros e desnível local de 0 a 1 */
const DEC=t=>{const b=atob(t),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a},RALT=DEC(RELEVO.alt),RDES=DEC(RELEVO.des);
const noRelevo=(g,lon,lat)=>{const E=RELEVO,a=Math.max(0,Math.min(E.w-1.01,(lon-E.lon)/E.p)),b=Math.max(0,Math.min(E.h-1.01,(E.lat-lat)/E.p)),i=a|0,j=b|0,u=a-i,v=b-j,p=j*E.w+i,q=((g[p]*(1-u)+g[p+1]*u)*(1-v)+(g[p+E.w]*(1-u)+g[p+E.w+1]*u)*v)/255;return q*q};
const AMPB={sul:16,mata:17,cerrado:9,pampa:12,litoral:8,caatinga:7,lavrado:5,amazonia:8,cocais:5,pantanal:2.5},MONTB={serra:170,coxilha:56,chapada:120,plano:9,floresta:30,inselberg:180};
const MORRO={chapada:(x,z)=>{const a=FBM(x/420,z/420,4);return suave(.5,.56,a)*.7+suave(.6,.66,a)*.3},inselberg:(x,z)=>suave(.6,.84,FBM(x/190,z/190,3)),serra:(x,z)=>.18+Math.pow(1-Math.abs(2*FBM(x/330+9,z/330,4)-1),2.4)};
const MORRO0=(x,z)=>.2+FBM(x/420,z/420,3)*.9;

class Brasil{
 constructor(fora){
  this.x0=(-74.8-LON0)*GRAU_X;this.z0=-(6.1-LAT0)*GRAU_Z;this.W=Math.ceil(41.4*GRAU_X/CEL);this.H=Math.ceil(40.6*GRAU_Z/CEL);this.biomas=Object.keys(BIOMAS);
  this.blocos=new Map();this.idx=new Map();this.segE=new Map();this.segR=new Map();this.tr=new Map();this.est3=new Map();this.lagos=new Map();this.postos=[];this.vias=[];this.fila=[];this.litoral();if(fora)return;
  this.posiciona();this.biomasGrade();this.rios();this.estradas();this.cidades();for(const c of this.cid)c.y=Math.min(24,this.baseLivre(c.x,c.z,this.mescla(c.x,c.z)))}
 XZ(lon,lat){return[(lon-LON0)*GRAU_X,-(lat-LAT0)*GRAU_Z]}
 /* ---------- grades ---------- */
 le(g,x,z){const a=(x-this.x0)/CEL-.5,b=(z-this.z0)/CEL-.5,W=this.W,i=Math.max(0,Math.min(W-2,Math.floor(a))),j=Math.max(0,Math.min(this.H-2,Math.floor(b))),u=Math.max(0,Math.min(1,a-i)),v=Math.max(0,Math.min(1,b-j)),p=j*W+i;return(g[p]*(1-u)+g[p+1]*u)*(1-v)+(g[p+W]*(1-u)+g[p+W+1]*u)*v}
 /* transformada de distância (duas passadas), levando um rótulo junto */
 distancia(d,rot){const W=this.W,H=this.H,c=CEL,g=CEL*1.4142,t=(p,q,k)=>{if(d[q]+k<d[p]){d[p]=d[q]+k;if(rot)rot[p]=rot[q]}};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=j*W+i;if(i)t(p,p-1,c);if(j){t(p,p-W,c);if(i)t(p,p-W-1,g);if(i<W-1)t(p,p-W+1,g)}}
  for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--){const p=j*W+i;if(i<W-1)t(p,p+1,c);if(j<H-1){t(p,p+W,c);if(i<W-1)t(p,p+W+1,g);if(i)t(p,p+W-1,g)}}return d}
 /* mar = distância com sinal até a praia (positivo dentro do mar) */
 litoral(){const W=this.W,H=this.H,T=new Uint8Array(W*H);
  for(const k in ESTADOS)for(const s of ESTADOS[k].split('M').slice(1)){const P=s.replace('Z','').split('L').map(p=>{const[a,b]=p.trim().split(/[ ,]+/).map(Number),[x,z]=this.XZ(a/10-74.5,5.8-b/10);return[(x-this.x0)/CEL,(z-this.z0)/CEL]}).filter(p=>p.length==2&&!isNaN(p[0]+p[1]));let y0=1e9,y1=-1;for(const p of P){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
   for(let j=Math.max(0,Math.floor(y0));j<=Math.min(H-1,Math.ceil(y1));j++){const y=j+.5,X=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=y)!=(b[1]<=y))X.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))}X.sort((a,b)=>a-b);for(let i=0;i+1<X.length;i+=2)for(let k=Math.max(0,Math.round(X[i]-.55));k<Math.min(W,Math.round(X[i+1]+.55));k++)T[j*W+k]=1}}
  this.terra=T;const a=new Float32Array(W*H),b=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=j*W+i,lon=(this.x0+(i+.5)*CEL)/GRAU_X+LON0,lat=-(this.z0+(j+.5)*CEL)/GRAU_Z+LAT0,mar=!T[p]&&(lat<-28?lon>-53.35:lon>-51.5);a[p]=mar?0:1e9;b[p]=mar?1e9:0}
  this.distancia(a);this.distancia(b);this.gMar=a;for(let p=0;p<a.length;p++)a[p]=b[p]>0?b[p]-CEL/2:CEL/2-a[p]}
 mar(x,z){return this.le(this.gMar,x+(RV(x/310,z/310)-.5)*210,z+(RV(x/310+40,z/310)-.5)*210)}
 posiciona(){this.porId={};this.cid=REDE.c.map(([id,,,pop,x,z])=>{const c={id,x,z,pop,cap:!CIDADES[id].extra};c.ex=pop>520000?RUA3-RUA2:0;c.porte=c.cap||pop>300000?2:pop>70000?1:0;return this.porId[id]=c})}
 /* [cidade, distância descontando o anel extra das metrópoles, distância real] */
 cidadePerto(x,z){const L=this.campo(x,z).c;let m=1e18,r=null;for(const c of L){const d=(c.x-x)**2+(c.z-z)**2;if(d<m){m=d;r=c}}const d=Math.sqrt(m);return[r,d<=RUA2?d:Math.max(RUA2,d-r.ex),d]}
 /* ---------- blocos de 512 m feitos na hora: distância às estradas e aos rios, cidades por perto ---------- */
 kb(i,j){return(i+600)*1200+j+600}
 poeSeg(M,a,b,c,d,w,v){const i0=Math.floor(Math.min(a,c)/BL),i1=Math.floor(Math.max(a,c)/BL),j0=Math.floor(Math.min(b,d)/BL),j1=Math.floor(Math.max(b,d)/BL);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=this.kb(i,j);let L=M.get(k);L||M.set(k,L=[]);L.push(a,b,c,d,w,v)}}
 campo(x,z){const i=Math.floor(x/BL),j=Math.floor(z/BL),k=this.kb(i,j);if(k===this._uk)return this._ub;let B=this.blocos.get(k);if(!B){if(this.blocos.size>900)this.blocos.clear();B={x:i*BL,z:j*BL,e:this.dist_(this.segE,i,j,500),r:this.dist_(this.segR,i,j,500)};const cx=B.x+256,cz=B.z+256,T=this.cid;let m=1e18;for(const c of T){const d=(c.x-cx)**2+(c.z-cz)**2;if(d<m)m=d}m=Math.sqrt(m);const L=[];for(const c of T){const d=Math.hypot(c.x-cx,c.z-cz);if(d<m+725)L.push([d,c])}L.sort((a,b)=>a[0]-b[0]);B.c=L.map(l=>l[1]);
   const c=B.c[0];if(L[0][0]<1400)for(let b=0;b<17;b++)for(let a=0;a<17;a++){const d=Math.max(0,Math.hypot(B.x+a*32-c.x,B.z+b*32-c.z)-RUA2-c.ex),p=b*17+a;if(d<B.e[p])B.e[p]=d}this.blocos.set(k,B)}this._uk=k;return this._ub=B}
 dist_(M,i,j,max){const g=new Float32Array(289).fill(max),x0=i*BL,z0=j*BL;for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const L=M.get(this.kb(a,b));if(!L)continue;for(let n=0;n<L.length;n+=6){const ax=L[n],az=L[n+1],ux=L[n+2]-ax,uz=L[n+3]-az,w=L[n+4],l2=ux*ux+uz*uz||1;for(let q=0;q<17;q++)for(let p=0;p<17;p++){const x=x0+p*32-ax,z=z0+q*32-az;let t=(x*ux+z*uz)/l2;t=t<0?0:t>1?1:t;const X=x-ux*t,Z=z-uz*t,e=Math.sqrt(X*X+Z*Z)-w,k=q*17+p;if(e<g[k])g[k]=e}}}return g}
 no_(B,g,x,z){const a=(x-B.x)/32,b=(z-B.z)/32,i=Math.min(15,a|0),j=Math.min(15,b|0),u=a-i,v=b-j,p=j*17+i;return(g[p]*(1-u)+g[p+1]*u)*(1-v)+(g[p+17]*(1-u)+g[p+18]*u)*v}
 /* distância (grossa) até a estrada mais próxima, e até a margem do rio (negativa dentro d'água) */
 estr(x,z){const B=this.campo(x,z);return this.no_(B,B.e,x,z)}
 agua(x,z){const B=this.campo(x,z);return this.no_(B,B.r,x,z)}
 rios(){for(const[w,...P]of RIOS)this.rio(w*2,P.map(p=>this.XZ(...p)),.16)}
 altitude(x,z){return 2600*noRelevo(RALT,x/GRAU_X+LON0,LAT0-z/GRAU_Z)}
 desnivel(x,z){return noRelevo(RDES,x/GRAU_X+LON0,LAT0-z/GRAU_Z)}
 rio(w,P,tort){for(let n=0;n<7;n++){const Q=[P[0]];let m=0;for(let i=0;i+1<P.length;i++){const[a,b]=P[i],[c,d]=P[i+1],l=Math.hypot(c-a,d-b);if(l>150){const k=(RV(a*.0031+n*9,b*.0031)-.5)*2*tort;Q.push([(a+c)/2-(d-b)*k,(b+d)/2+(c-a)*k]);m=1}Q.push(P[i+1])}P=Q;if(!m)break}for(let i=0;i+1<P.length;i++)this.poeSeg(this.segR,...P[i],...P[i+1],w/2,0)}
 /* ---------- estradas e ruas ---------- */
 estradas(){const B=DEC(REDE.p);let o=0;for(const c of this.cid){c.sai=[];c.y=0}for(const r of ROTAS){if(r.tipo=='balsa')continue;const[n,x,z,dx,dz]=r.t,C=new Float64Array(n*2),q=v=>v>127?v-256:v;let px=x,pz=z,vx=dx,vz=dz;C[0]=px/4;C[1]=pz/4;for(let i=1;i<n;i++){if(i>1){vx+=q(B[o++]);vz+=q(B[o++])}px+=vx;pz+=vz;C[i*2]=px/4;C[i*2+1]=pz/4}
   let L=0;const id=this.vias.length,T=r.tipo,A=this.porId[r.a],Z=this.porId[r.b];for(let i=0;i+1<n;i++){L+=Math.hypot(C[i*2+2]-C[i*2],C[i*2+3]-C[i*2+1]);this.poeSeg(this.segE,C[i*2],C[i*2+1],C[i*2+2],C[i*2+3],0,id)}
   const v={id,C,nC:n,N:0,L,D:PASSO,tipo:T,rota:r,a:r.a,b:r.b,m0:A.ex,m1:Z.ex,half:T=='dupla'?8:4.2,limite:T=='dupla'?110:T=='terra'?60:80,faixas:T=='dupla'?[6,2.3]:[2.1],postos:[],prf:[],zonas:[],radares:[],obj:[],placas:[],vilas:[],curvas:[]};v.kmM=r.km/L;this.vias.push(v);
   A.sai.push({r,o:Z,v,a:Math.atan2(C[0]-A.x,-(C[1]-A.z))});Z.sai.push({r,o:A,v,a:Math.atan2(C[n*2-2]-Z.x,-(C[n*2-1]-Z.z))});
   /* riachos que a estrada atravessa */
   const R=rng(hashStr(r.a+r.b)+5);for(let s=700+R()*700;s<L-700;s+=1500+R()*1900){const i=Math.round(s/L*(n-1)),x=C[i*2],z=C[i*2+1],t=Math.atan2(C[i*2+2]-C[i*2-2],-(C[i*2+3]-C[i*2-1]))+(R()-.5)*.7;if(this.mar(x,z)>-260)continue;const P=[];for(let q=-7;q<=7;q++)P.push([x+Math.cos(t)*q*62+Math.sin(t)*Math.sin(q*1.1)*q*5,z+Math.sin(t)*q*62-Math.cos(t)*Math.sin(q*1.1)*q*5]);this.rio(13+R()*14,P,.1)}}
  for(const c of this.cid)c.sai.sort((a,b)=>a.a-b.a)}
 /* ruas radiais nos vãos entre as saídas, e os pátios. As ruas em si só acordam de perto */
 cidades(){for(const c of this.cid){c.raios=c.sai.map(s=>s.a);c.radiais=[];for(let k=0;k<9;k++){const A=c.raios.map(a=>(a+4*Math.PI)%(2*Math.PI)).sort((a,b)=>a-b);let m=A.length?0:9,w=0;A.forEach((a,i)=>{const d=(A[(i+1)%A.length]-a+2*Math.PI)%(2*Math.PI)||2*Math.PI;if(d>m){m=d;w=a+d/2}});if(m<1.32)break;c.raios.push(w);c.radiais.push(w)}
   /* pátios: terminal, oficina, posto e porto, um em cada vão */
   const A=c.raios.map(a=>(a+4*Math.PI)%(2*Math.PI)).sort((a,b)=>a-b),V=A.map((a,i)=>{const d=(A[(i+1)%A.length]-a+2*Math.PI)%(2*Math.PI);return[d,a+d/2]}).sort((p,q)=>q[0]-p[0]);c.patios=['terminal','oficina','posto',...(ROTAS.some(r=>r.tipo=='balsa'&&(r.a==c.id||r.b==c.id))?['porto']:[])].map((t,i)=>{const a=V[i%V.length][1];return{t,a,cid:c,x:c.x+Math.sin(a)*74,z:c.z-Math.cos(a)*74}})}}
 /* ---------- acordar: o que está a menos de 3 km do carro ganha detalhe, um pouco por quadro ---------- */
 cuida(x,z,ms=1e9,R=ACORDA){if(this._cx==null||R!=this._cR||Math.hypot(x-this._cx,z-this._cz)>150){this._cx=x;this._cz=z;this._cR=R;const V=new Set(),n=Math.ceil(R/BL),i0=Math.floor(x/BL),j0=Math.floor(z/BL);for(let i=i0-n;i<=i0+n;i++)for(let j=j0-n;j<=j0+n;j++){const L=this.segE.get(this.kb(i,j));if(L)for(let k=5;k<L.length;k+=6){const v=this.vias[L[k]];if(!v.N&&!V.has(v)&&Math.hypot(L[k-5]-x,L[k-4]-z)<R)V.add(v)}}
   const C=this.cid.filter(c=>!c.ok&&Math.hypot(c.x-x,c.z-z)<R+300).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));this.fila=[...C,...V]}
  const t0=ms<1e8?performance.now():0;while(this.ger||this.fila.length){if(!this.ger){const o=this.fila.shift();if(o.sai?o.ok:o.N)continue;this.ger=o.sai?this.acordaCid(o):this.acordaVia(o);this.gerO=o}if(this.ger.next().done)this.ger=null;if(ms<1e8&&performance.now()-t0>ms)return false}return true}
 acorda(v){if(v.N)return v;if(this.ger&&this.gerO==v){while(!this.ger.next().done);this.ger=null;return v}for(const _ of this.acordaVia(v));return v}
 /* pontos a cada 4 m: curva B-spline pelos pontos de 32 m (a curvatura fica contínua, e o volante agradece) */
 *acordaVia(v){const C=v.C,n=v.nC,S=8,N=(n-1)*S+1,X=new Float64Array(N),Z=new Float64Array(N),g=(i,k)=>i<0?2*C[k]-C[2+k]:i>=n?2*C[n*2-2+k]-C[n*2-4+k]:C[i*2+k];for(let i=0;i<n;i++)for(let j=0;j<S&&i*S+j<N;j++){const t=j/S,a=(1-t)**3/6,b=(3*t**3-6*t*t+4)/6,c=(-3*t**3+3*t*t+3*t+1)/6,d=t**3/6;X[i*S+j]=a*g(i-1,0)+b*g(i,0)+c*g(i+1,0)+d*g(i+2,0);Z[i*S+j]=a*g(i-1,1)+b*g(i,1)+c*g(i+1,1)+d*g(i+2,1)}yield;
  let L=0;for(let i=1;i<N;i++)L+=Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]);const w={X,Z,D:L/(N-1),L,m0:v.m0,m1:v.m1,Th:new Float32Array(N),K:new Float32Array(N),Y:new Float32Array(N),pt:new Uint8Array(N)};this.forma(w,N);yield;yield*this.nivela(w,N);
  Object.assign(v,w);v.N=N;v.kmM=v.rota.km/L;this.indexa(v);yield;yield*this.itens(v)}
 forma(v,n){const c=v.anel;for(let i=0;i<n;i++){const a=c?(i+n-1)%n:Math.max(0,i-1),b=c?(i+1)%n:Math.min(n-1,i+1);const t=Math.atan2(v.X[b]-v.X[a],-(v.Z[b]-v.Z[a]));v.Th[i]=i?v.Th[i-1]+volta(t-v.Th[i-1]):t}for(let i=0;i<n;i++)v.K[i]=c?1/c.r:(v.Th[Math.min(n-1,i+1)]-v.Th[Math.max(0,i-1)])/(Math.min(n-1,i+1)-Math.max(0,i-1))/v.D}
 indexa(v){for(let i=0;i<v.N;i+=2){const k=this.k6(Math.floor(v.X[i]/64),Math.floor(v.Z[i]/64));let L=this.idx.get(k);L||this.idx.set(k,L=[]);L.push(v,i)}const fim=v.anel?v.N:v.N-1;for(let i=0;i<fim;i+=12){const j=Math.min(fim,i+12),m=Math.min(v.N-1,(i+j)>>1),k=this.chave(v.X[m],v.Z[m]);let L=this.tr.get(k);L||this.tr.set(k,L=[]);L.push([v,i,j])}}
 k6(i,j){return(i+4096)*8192+j+4096}
 *acordaCid(c){const rua={tipo:'rua',cid:c,half:5,limite:60,faixas:[2.5],kmM:1/48},R=c.ex?RUA3:RUA2,V=[];for(const w of c.radiais){const P=[];for(let q=RUA1;q<=R+.1;q+=PASSO)P.push([c.x+Math.sin(w)*q,c.z-Math.cos(w)*q]);V.push([{...rua,radial:w},P])}
  c.aneis=(c.ex?[RUA1,RUA2,RUA3]:[RUA1,RUA2]).map(r=>{const n=Math.round(2*Math.PI*r/PASSO),q=[{...rua,anel:{r},D:2*Math.PI*r/n},Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI;return[c.x+Math.sin(a)*r,c.z-Math.cos(a)*r]})];V.push(q);return q});
  for(const q of V){const[o,P]=q,n=P.length,v=Object.assign({id:this.vias.length,N:n,X:new Float64Array(n),Z:new Float64Array(n),Th:new Float32Array(n),K:new Float32Array(n),Y:new Float32Array(n).fill(c.y),pt:new Uint8Array(n),D:PASSO},o);P.forEach((p,i)=>{v.X[i]=p[0];v.Z[i]=p[1]});this.forma(v,n);v.L=(o.anel?n:n-1)*v.D;this.vias.push(v);this.indexa(v);q.v=v;yield}c.aneis=c.aneis.map(q=>q.v);yield*this.itensCid(c);c.ok=1}

 ponto(v,s,d=0,o={}){let f=s/v.D,i,j;if(v.anel){f=((f%v.N)+v.N)%v.N;i=f|0;j=(i+1)%v.N;f-=i;const a=(i+f)/v.N*2*Math.PI,r=v.anel.r-d;o.x=v.cid.x+Math.sin(a)*r;o.z=v.cid.z-Math.cos(a)*r;o.h=a+Math.PI/2;o.y=v.Y[i];return o}
  f=Math.max(0,Math.min(v.N-1.001,f));i=f|0;f-=i;const h=o.h=v.Th[i]+(v.Th[i+1]-v.Th[i])*f;o.x=v.X[i]+(v.X[i+1]-v.X[i])*f+Math.cos(h)*d;o.z=v.Z[i]+(v.Z[i+1]-v.Z[i])*f+Math.sin(h)*d;o.y=v.Y[i]+(v.Y[i+1]-v.Y[i])*f;return o}
 em(v,a,s){let f=s/v.D;if(v.anel)f=((f%v.N)+v.N)%v.N;f=Math.max(0,Math.min(v.N-1.001,f));const i=f|0;return a[i]+(a[i+1]-a[i])*(f-i)}
 /* via mais próxima (pela beirada do asfalto); pref = via que ganha empate */
 perto(x,z,R=40,pref=-1,so=-1){const i0=Math.floor((x-R)/64),i1=Math.floor((x+R)/64),j0=Math.floor((z-R)/64),j1=Math.floor((z+R)/64);let m=1e9,bv=null,bi=0;for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const L=this.idx.get(this.k6(i,j));if(L)for(let k=0;k<L.length;k+=2){const v=L[k],q=L[k+1];if(so>=0&&v.id!=so)continue;const dx=x-v.X[q],dz=z-v.Z[q],e=Math.sqrt(dx*dx+dz*dz)-v.half-(v.id==pref?2.5:0);if(e<m){m=e;bv=v;bi=q}}}
  if(!bv)return null;const v=bv;if(v.anel){const dx=x-v.cid.x,dz=z-v.cid.z,a=(Math.atan2(dx,-dz)+2*Math.PI)%(2*Math.PI),la=v.anel.r-Math.hypot(dx,dz);return{v,s:a*v.anel.r,la,a:Math.abs(la)-v.half,y:v.Y[0],th:a+Math.PI/2,pt:0}}
  let s=bi*v.D,la=0,th=0,al=0;const q=this._q||(this._q={});for(let n=0;n<2;n++){this.ponto(v,s,0,q);th=q.h;const dx=x-q.x,dz=z-q.z;al=dx*Math.sin(th)-dz*Math.cos(th);la=dx*Math.cos(th)+dz*Math.sin(th);s+=al}const fora=s<0?-s:s>v.L?s-v.L:0;s=Math.max(0,Math.min(v.L,s));const ab=fora>.5?Math.hypot(la,fora):Math.abs(la);if(ab-v.half>R)return null;return{v,s,la,a:ab-v.half,y:this.em(v,v.Y,s),th,pt:v.pt[Math.min(v.N-1,Math.round(s/v.D))]}}
 /* distância grossa às estradas e mistura de biomas */
 biomasGrade(){const w=this.GW=207,h=this.GH=203;this.pb=this.biomas.map(()=>new Float32Array(w*h));let p=0;for(const t of REDE.bio.split(',')){const k=this.biomas.indexOf(REDE.bn[t.charCodeAt(0)-97]),n=+t.slice(1)||1;for(let i=0;i<n;i++)this.pb[k][p++]=1}
  for(const g of this.pb){const o=g.slice();for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const p=j*w+i;g[p]=(o[p]*4+(o[p-1]+o[p+1]+o[p-w]+o[p+w])*2+o[p-w-1]+o[p-w+1]+o[p+w-1]+o[p+w+1])/16}}}
 /* pesos dos biomas num ponto: [[id,peso],...] */
 mescla(x,z){const a=(x-this.x0)/(.2*GRAU_X)-.5+(RV(x/260,z/260)-.5)*.7,b=(z-this.z0)/(.2*GRAU_Z)-.5+(RV(x/260+50,z/260)-.5)*.7,w=this.GW,i=Math.max(0,Math.min(w-2,Math.floor(a))),j=Math.max(0,Math.min(this.GH-2,Math.floor(b))),u=Math.max(0,Math.min(1,a-i)),v=Math.max(0,Math.min(1,b-j)),p=j*w+i,L=[];for(let k=0;k<this.pb.length;k++){const g=this.pb[k],q=(g[p]*(1-u)+g[p+1]*u)*(1-v)+(g[p+w]*(1-u)+g[p+w+1]*u)*v;if(q>.03)L.push([this.biomas[k],q])}let t=0;for(const l of L)t+=l[1];for(const l of L)l[1]/=t;return L}
 bioma(x,z){let m=0,r='cerrado';for(const[b,p]of this.mescla(x,z))if(p>m){m=p;r=b}return r}
 /* ---------- relevo ---------- */
 baseLivre(x,z,L){let A=0;for(const[b,p]of L)A+=SERRA[b]*p;const al=this.altitude(x,z);const ds=Math.min(1,this.desnivel(x,z)*1.6);let h=4.2+24*Math.pow(Math.min(1,al/1150),.8)+(8+14*A)*(.35+1.1*ds)*Math.max(0,FBM(x/560,z/560,2)-.2)+(5+52*A*ds)*Math.max(0,FBM(x/2300+7,z/2300,2)-.34);const m=this.mar(x,z);if(m>-420)h=3.5+(h-3.5)*suave(0,420,-m);const r=this.agua(x,z);if(r<240)h=4.4+(h-4.4)*suave(0,240,r);return h}
 base(x,z,L,C){const[c,d]=C||this.cidadePerto(x,z);if(d<RCID+10)return c.y;const h=this.baseLivre(x,z,L||this.mescla(x,z));return d<430?c.y+(h-c.y)*suave(RCID+10,430,d):h}
 *nivela(v,N){const Y=v.Y,y=[],P=4;for(let i=0;i<N+P;i+=P){const k=Math.min(N-1,i);y.push(this.base(v.X[k],v.Z[k]));if(i%128==0)yield}for(let i=0;i<N;i++){const k=i/P|0,f=i/P-k;Y[i]=y[k]*(1-f)+y[k+1]*f}
  for(let i=0;i<N;i++){const x=v.X[i],z=v.Z[i];v.pt[i]=(this.agua(x,z)<15||this.mar(x,z)>-16)&&this.cidadePerto(x,z)[1]>RCID+45?1:0;if(i%400==0)yield}
  /* rampa de no máximo 8%: corta os morros e aterra a descida das cidades altas */
  const g=.08*v.D;for(let i=1;i<N;i++)Y[i]=Math.min(Y[i],Y[i-1]+g);for(let i=N-2;i>=0;i--)Y[i]=Math.min(Y[i],Y[i+1]+g);yield;const ya=y[0],yb=this.base(v.X[N-1],v.Z[N-1]),p0=(RCID+30+v.m0-RUA1)/v.D,p1=(RCID+30+v.m1-RUA1)/v.D;for(let i=0;i<N;i++)Y[i]=Math.max(Y[i],i<p0?ya:ya-(i-p0)*g,N-1-i<p1?yb:yb-(N-1-i-p1)*g);
  const o=Y.slice();for(let i=6;i<N-6;i++){let s=0;for(let k=-6;k<=6;k++)s+=o[i+k];Y[i]=s/13}for(let i=4;i<N-4;i++)if(v.pt[i]==0&&v.pt[i-3]==1&&v.pt[i+3]==1)v.pt[i]=1}
 lago(x,z){const C=420,i=Math.floor(x/C),j=Math.floor(z/C);let r=null;for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const k=a*4096+b;let l=this.lagos.get(k);if(l===undefined){if(this.lagos.size>6000)this.lagos.clear();const R=rng((a*7919+b*104729)>>>0);const X=(a+.2+R()*.6)*C,Z=(b+.2+R()*.6)*C,q=18+R()*26;l=null;if(X>this.x0+200&&Z>this.z0+200){const bi=this.bioma(X,Z),pr={pantanal:.95,amazonia:.6,lavrado:.55,cocais:.5,litoral:.45,pampa:.5}[bi]||.3,e=this.estr(X,Z),[,d]=this.cidadePerto(X,Z);if(R()<pr&&e>q*1.5+34&&d>360+q&&this.mar(X,Z)<-150&&this.baseLivre(X,Z,this.mescla(X,Z))<(bi=='pantanal'?12:10))l={x:X,z:Z,r:q}}this.lagos.set(k,l)}if(l){const e=Math.hypot(x-l.x,z-l.z)/l.r;if(e<2&&(!r||e<r[0]))r=[e,l]}}return r}
 /* altura do chão; inf recebe o que foi calculado no caminho */
 alt(x,z,inf={}){const L=inf.L=this.mescla(x,z),C=this.cidadePerto(x,z),dc=inf.dc=C[1],ge=inf.ge=this.estr(x,z);let h=this.base(x,z,L,C),a=60;const e=ge<115?this.perto(x,z,56):null;inf.e=e;if(e){a=e.a;h=e.y+(h-e.y)*suave(1,30,a)}inf.a=a;
  const fc=suave(RCID-15,RCID+60,dc),f=suave(4.5,48,a)*fc;if(f>0){const ds=this.desnivel(x,z),d=(FBM(x/105,z/105,3)-.42)*1.9*f*(.55+1.1*Math.min(1,ds*1.8));for(const[b,p]of L)h+=d*AMPB[b]*p;const far=suave(85,480,ge)*fc;/* as montanhas ficam onde elas existem de verdade: o desnível real regula a altura das serras */
   if(far>0){const q=Math.min(1,.16+ds*1.9);for(const[b,p]of L){const t=BIOMAS[b].forma;h+=(MORRO[t]||MORRO0)(x,z)*MONTB[t]*p*far*q}const e=Math.max(0,ds-.22);if(e>0)h+=Math.pow(1-Math.abs(2*FBM(x/330+9,z/330,4)-1),2.4)*200*Math.min(1,e*1.5)*far}}
  if(a<4.5)h-=.24;const pt=e&&e.pt;
  const m=inf.m=this.mar(x,z)+(RV(x/30,z/30)-.5)*16;if(m>-50&&fc>0){const k=suave(-50,58,m)*fc*(pt?1:suave(6,40,a));h=h*(1-k)-6*k}
  let r=this.agua(x,z);if(r<40){r+=(RV(x/17,z/17)-.5)*9;const k=(1-suave(-5,15,r))*fc*(pt||a>60?1:suave(3,26,a));h=h*(1-k)-3.2*k}inf.r=r;
  const l=ge>40?this.lago(x,z):null;if(l){const k=1-suave(.72,1.4,l[0]);h=h*(1-k)-2.5*k}
  /* pátio do posto e da polícia: terreno aplainado no nível da estrada, sem mato por cima do piso */
  if(e&&e.v.zonas)for(const q of e.v.zonas)if(e.la*q.l>0){const d=Math.hypot(Math.max(0,e.la*q.l-q.w),Math.max(0,q.a-e.s,e.s-q.b));if(d<20){const k=1-suave(0,20,d);h=h*(1-k)+(e.y-.16)*k;if(d<3)inf.a=Math.min(inf.a,1)}}return h}
 /* ---------- o que fica na beira da estrada ---------- */
 poe(x,z,o){const k=this.chave(x,z);let L=this.est3.get(k);L||this.est3.set(k,L=[]);o.x=x;o.z=z;L.push(o);return o}
 /* outra estrada passando por perto (pelo traçado grosso, que existe sempre) */
 outra(x,z,id,m){const i=Math.floor(x/BL),j=Math.floor(z/BL);for(let a=Math.floor((x-m)/BL);a<=Math.floor((x+m)/BL);a++)for(let b=Math.floor((z-m)/BL);b<=Math.floor((z+m)/BL);b++){const L=this.segE.get(this.kb(a,b));if(L)for(let n=0;n<L.length;n+=6){if(L[n+5]==id)continue;const ux=L[n+2]-L[n],uz=L[n+3]-L[n+1],X=x-L[n],Z=z-L[n+1],t=Math.max(0,Math.min(1,(X*ux+Z*uz)/(ux*ux+uz*uz||1)));if(Math.hypot(X-ux*t,Z-uz*t)<m)return true}}return false}
 *itens(v){const poe=(x,z,o)=>this.poe(x,z,o);{const R=rng(v.rota.km*31+hashStr(v.a+v.b)),D=v.D,half=v.half,m0=v.m0,Lr=v.L,L=Lr-v.m1,M=300+m0;
   const seco=(s,g)=>{for(let q=s-g;q<=s+g;q+=12)if(v.pt[Math.max(0,Math.min(v.N-1,Math.round(q/D)))])return false;return true},so=(s,d)=>{const p=this.ponto(v,s,d);return!this.outra(p.x,p.z,v.id,22)},livre=(s,g=110)=>v.postos.every(p=>Math.abs(p.s-s)>g);
   /* curvas fechadas */
   for(let i=0;i<v.N;){const k=v.K[i];if(Math.abs(k)>.0052){let j=i,m=0;while(j<v.N&&v.K[j]*k>0&&Math.abs(v.K[j])>.004){m=Math.max(m,Math.abs(v.K[j]));j++}if(j-i>6)v.curvas.push({s:i*D,f:j*D,raio:1/m,lado:Math.sign(k)});i=j+1}else i++}
   yield;const np=Math.max(1,Math.round(v.rota.km/115));for(let k=0;k<np;k++)for(let j=0;j<20;j++){const s=m0+(L-m0)*(k+.5+(R()-.5)*(.3+j*.05))/np,l=R()<.5?-1:1;if(s<M+80||s>L-380||!seco(s,70)||!livre(s,330)||!so(s-30,l*(half+14))||!so(s,l*(half+22))||!so(s+34,l*(half+22))||this.lagoPerto(this.ponto(v,s,l*(half+18)),50))continue;v.postos.push({s,l,v});break}
   for(const p of v.postos){p.k=hashStr(v.a+v.b+Math.round(p.s))%3;v.zonas.push({l:p.l,a:p.s-8,b:p.s+70,w:half+39});this.postos.push(p);const q=this.ponto(v,p.s,p.l*(half+15));p.x=q.x;p.z=q.z;p.h=q.h}
   /* postos da Polícia Rodoviária: um a cada 150 km de estrada asfaltada, mais ou menos */
   if(v.tipo!='terra'){const Q=rng(v.rota.km*17+hashStr(v.b+v.a)),n=Math.floor(v.rota.km/150+Q()*.9);for(let k=0;k<n;k++)for(let j=0;j<16;j++){const s=m0+(L-m0)*(k+.5+(Q()-.5)*(.4+j*.04))/n,l=Q()<.5?-1:1;if(s<M+180||s>L-460||!seco(s+20,60)||!livre(s,330)||!so(s,l*(half+14))||!so(s+20,l*(half+22))||!so(s+44,l*(half+14))||this.lagoPerto(this.ponto(v,s+20,l*(half+14)),44)||v.prf.some(q=>Math.abs(q.s-s)<900))continue;v.prf.push({s,l,v});v.zonas.push({l,a:s-12,b:s+54,w:half+24});break}}
   const semPrf=(s,g)=>v.prf.every(p=>Math.abs(p.s+20-s)>g);
   for(let s=M+60+R()*160;s<L-300;s+=800+R()*1300){const l=R()<.5?-1:1;if(!seco(s,40)||!livre(s,150)||!semPrf(s,110)||!so(s,l*40)||this.lagoPerto(this.ponto(v,s,l*(half+24)),62))continue;v.vilas.push({s,l})}
   if(v.tipo!='terra')for(let s=M+150;s<L-300;s+=950+R()*1500)if(livre(s)&&semPrf(s,260))for(const d of[1,-1])v.radares.push({s:s+d*9,d});
   const mb=v.tipo=='terra'?52:v.tipo=='dupla'?420:230;for(let s=M;s<L-300;s+=mb*(.5+R()))if(seco(s,20))v.obj.push({t:'buraco',s,d:(R()*2-1)*(half-1),w:.5+R()*.38,g:R()*6});
   for(let s=M+R()*200;s<L-300;s+=620+R()*700){const p=this.ponto(v,s);v.obj.push({t:'foto',s,d:(R()<.5?-1:1)*v.faixas.at(-1),b:this.bioma(p.x,p.z)})}
   for(let s=M+300+R()*400;s<L-400;s+=1500+R()*1700)if(livre(s,90)&&seco(s,40)){const l=R()<.5?-1:1,p=this.ponto(v,s),b=this.bioma(p.x,p.z);v.obj.push({t:'bicho',s,d0:l*(half+4.5),d:l*(half+4.5),l:-l,go:0,n:b=='caatinga'||b=='cerrado'?'tatu':'capivara'});for(const d of[1,-1])v.placas.push([s-d*95,d,'pBicho'])}
   v.obj.sort((a,b)=>a.s-b.s);for(const p of v.postos)for(const d of[1,-1])v.placas.push([p.s-d*190,d,'pPosto']);for(const p of v.prf)for(const d of[1,-1])v.placas.push([p.s+20-d*300,d,'pPRF'],[p.s+20-d*165,d,'p60']);for(const c of v.curvas)if(c.raio<125){v.placas.push([c.s-52,1,c.lado>0?'pCurvaD':'pCurvaE']);v.placas.push([c.f+52,-1,c.lado>0?'pCurvaE':'pCurvaD'])}
   for(const r of v.radares){v.placas.push([r.s-r.d*130,r.d,v.tipo=='dupla'?'pRadar110':'pRadar'])}for(let s=M;s<L-300;s+=480)v.placas.push([s,R()<.5?1:-1,'km']);
   yield;for(const[s,d,n]of v.placas){if(s<230+m0||s>L-230||!seco(s,8))continue;const p=this.ponto(v,s,d*(half+2.7));poe(p.x,p.z,{t:'placa',n,h:p.h+(d<0?Math.PI:0),y:p.y})}for(const r of v.radares){const p=this.ponto(v,r.s,r.d*(half+2));poe(p.x,p.z,{t:'radar',h:p.h+(r.d<0?Math.PI:0),y:p.y,r:.3})}
   for(const c of v.curvas)if(c.raio<135)for(let s=c.s+4;s<c.f;s+=16)if(s>250+m0&&s<L-250&&seco(s,8)){const p=this.ponto(v,s,-c.lado*(half+3.4));if(so(s,-c.lado*(half+3.4))&&!v.postos.some(q=>q.l==-c.lado&&s>q.s-45&&s<q.s+100)&&!v.zonas.some(q=>q.l==-c.lado&&s>q.a-6&&s<q.b+6))poe(p.x,p.z,{t:'seta',l:c.lado,h:p.h,y:p.y})}
   for(const q of v.postos){const p=this.ponto(v,q.s+30,q.l*(half+15));poe(p.x,p.z,{t:'posto',p:q,h:p.h+(q.l<0?Math.PI:0),y:p.y});for(const[dx,dz,hw,hd]of CAIXAS.posto){const o=this.ponto(v,q.s+30-q.l*dz,q.l*(half+15+dx));poe(o.x,o.z,{t:'caixa',hw,hd,h:p.h})}}
   for(const q of v.prf){const p=this.ponto(v,q.s+20,q.l*(half+13));poe(p.x,p.z,{t:'prf',p:q,h:p.h+(q.l<0?Math.PI:0),y:p.y});for(const[dx,dz,hw,hd]of CAIXAS.prf){const o=this.ponto(v,q.s+20-q.l*dz,q.l*(half+13+dx));poe(o.x,o.z,{t:'caixa',hw,hd,h:p.h})}}
   for(const q of v.vilas){const c=this.ponto(v,q.s,q.l*(half+14));poe(c.x,c.z,{t:'fogueira',h:0,r:1.4});const n=4+(R()*3|0);for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2,p=this.ponto(v,q.s+a*27,q.l*(half+30-Math.abs(a)*7+R()*2));poe(p.x,p.z,{t:'casa',k:(i+(q.s|0))%6,h:p.h-q.l*Math.PI/2-a*.35*q.l,hw:3.3,hd:2.6})}for(const t of[-9,9]){const A=this.ponto(v,q.s+t,q.l*(half+21)),B=this.ponto(v,q.s+t*.6,q.l*(half+6.5));poe(A.x,A.z,{t:'bandeiras',b:[B.x,B.z]})}}
   yield;for(let s=250+m0,n=0;s<L-250;s+=46)if(++n%40==0?(yield,0):seco(s,10)&&so(s,-half-7)&&!v.postos.some(p=>p.l<0&&s>p.s-50&&s<p.s+110)&&!v.zonas.some(q=>q.l<0&&s>q.a-4&&s<q.b+4)&&!v.vilas.some(q=>q.l<0&&Math.abs(q.s-s)<32)){const p=this.ponto(v,s,-half-7);poe(p.x,p.z,{t:'poste',h:p.h,r:.25})}
   /* pórticos com o nome das cidades */
   for(const[s,d,c]of[[238+m0,1,v.b],[L-238,-1,v.a]]){const p=this.ponto(v,s);poe(p.x,p.z,{t:'portico',h:p.h+(d<0?Math.PI:0),y:p.y,half,a:CIDADES[c].n,b:`${v.rota.km} km`});const q=this.ponto(v,s+d*9);poe(q.x,q.z,{t:'portico',h:q.h+(d<0?0:Math.PI),y:q.y,half,a:'Bem-vindo',b:'a '+CIDADES[d>0?v.a:v.b].n})}}
 }
 *itensCid(c){const poe=(x,z,o)=>this.poe(x,z,o),R=rng(hashStr(c.id)),cap=c.porte>1,peq=!c.porte,pol=(a,r)=>[c.x+Math.sin(a)*r,c.z-Math.cos(a)*r];poe(c.x,c.z,{t:'marco',id:c.id,y:c.y,r:9});
   /* a cidade pode acordar antes das estradas: as saídas são retas até sair do anel de fora */
   const longe=(x,z,m)=>{const e=this.perto(x,z,26);if(e&&!e.v.rota&&e.a<m)return false;return!this.outra(x,z,-1,m+8)};
   for(const[r,f,w]of[[88,1,13.5],[121,-1,13.5],[178,1,15],[c.ex?226:199,-1,c.ex?15:16],...(c.ex?[[199,1,15],[284,1,16],[305,-1,17]]:[])])for(let a=0;a<2*Math.PI-.5*w/r;a+=w/r){const[x,z]=pol(a,r);if(!longe(x,z,7.4)||c.patios.some(p=>Math.hypot(p.x-x,p.z-z)<17)||R()<(cap?.06:peq?.42:.2))continue;const tall=cap?r<130||c.ex&&r<200?R()*6|0:[0,3,5][R()*3|0]:-1;if(tall>=0&&(r<250||R()<.5)||!peq&&R()<.34)poe(x,z,{t:'predio',k:tall<0?5:tall,h:a,hw:4.6,hd:4.6,e:cap&&r<100?1.1:1});else poe(x,z,{t:'casa',k:R()*6|0,h:a+(f>0?0:Math.PI),hw:3.3,hd:2.6});if((a*r/w|0)%12==0)yield}
   for(const[r,q,l]of[[RUA1,8,-1],[RUA2,18,-1],[RUA2,18,1],...(c.ex?[[RUA3,28,-1]]:[])])for(let i=0;i<q;i++){const a=(i+.5)/q*2*Math.PI,[x,z]=pol(a,r-l*7);if(!longe(x,z,1.2)||c.patios.some(p=>Math.hypot(p.x-x,p.z-z)<11))continue;poe(x,z,{t:'luminaria',h:a+(l>0?Math.PI/2:-Math.PI/2),luz:1,r:.25})}yield;
   for(const p of c.patios){poe(p.x,p.z,{t:'patio',p,y:c.y});const[x,z]=pol(p.a,92);poe(x,z,{t:'galpao',p,h:p.a,hw:8,hd:5})}
   for(const s of c.sai){const a=s.a-.17,[x,z]=pol(a,RUA1+8);poe(x,z,{t:'saida',h:a+Math.PI/2+.5,nome:CIDADES[s.o.id].n,via:viaCurta(s.r),r:.3})}}
 lagoPerto(p,m){const l=this.lago(p.x,p.z);return l&&(l[0]-1)*l[1].r<m}
 /* altura do piso de concreto do posto e da polícia, ou nada se estiver fora dele */
 piso(e){if(e?.v.zonas)for(const q of e.v.zonas)if(e.la*q.l>0&&e.la*q.l<q.w-1.5&&e.s>q.a+1.5&&e.s<q.b-1.5)return e.y+.035;return null}
 chave(x,z){return Math.floor(x/96)*4096+Math.floor(z/96)+2e6}
 /* árvores, bichos e pedras de um quadrado de 96 m */
 plantas(i,j){const R=rng((i*92821+j*68917+977)>>>0),L=[],x0=i*96,z0=j*96,inf={};const mx=x0+48,mz=z0+48;if(mx<this.x0+300||mz<this.z0+300||mx>this.x0+this.W*CEL-300||mz>this.z0+this.H*CEL-300||this.mar(mx,mz)>90)return L;const B=this.mescla(mx,mz);let den=0,fl=0;for(const[b,p]of B){den+=BIOMAS[b].dens*p;if(BIOMAS[b].forma=='floresta')fl+=p}const n=Math.round(den*(30+fl*16)),per=this.est3.get(this.chave(mx,mz))||[];
  for(let k=0;k<n+4;k++){const x=x0+R()*96,z=z0+R()*96,r1=R(),r2=R(),r3=R(),r4=R();const h=this.alt(x,z,inf);if(h<.6||inf.a<6.5||inf.dc<RCID+14)continue;if(per.some(o=>(o.x-x)**2+(o.z-z)**2<(o.t=='posto'?1300:o.hw?140:o.t=='fogueira'?240:30)))continue;if(inf.e?.v.postos?.some(p=>inf.e.la*p.l>0&&inf.e.s>p.s-45&&inf.e.s<p.s+105&&inf.a<32))continue;
   if(k>=n){if(r1<.45)L.push(['pedra',x,h-.15,z,r2*6,.4+r3*1.1,0]);continue}const bm=BIOMAS[inf.L.length>1&&r4>inf.L[0][1]?inf.L[1][0]:inf.L[0][0]];let t=bm.flora[r1*bm.flora.length|0];if(/lagoa|casa|barraca/.test(t))t='arbusto';if(inf.m>-62)t=/coq|arb|cap/.test(t)?t:'coqueiro';if(t=='cerca'&&(!inf.e||inf.a>20))t='capim';
   const fixo=t=='cerca'||t=='catavento',e=fixo?1:.78+r3*.55;L.push([t,x,h-.06,z,t=='cerca'?-inf.e.th+Math.PI/2:r2*6.3,e,/capim|arbusto|xique/.test(t)?0:t=='cerca'?-1:t=='boi'?.9:.42*e])}return L}
 /* caminho mais curto até uma cidade: D em metros a partir de cada uma */
 rotasAte(id){const D={[id]:0},pai={},Q=new Set(this.cid.map(c=>c.id));while(Q.size){let u=null;for(const k of Q)if(D[k]!=null&&(u==null||D[k]<D[u]))u=k;if(u==null)break;Q.delete(u);for(const s of this.porId[u].sai){const n=D[u]+s.v.L+120;if(D[s.o.id]==null||n<D[s.o.id]){D[s.o.id]=n;pai[s.o.id]=s.v}}}return{id,D,pai}}
}
