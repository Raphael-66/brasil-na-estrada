/* O Brasil inteiro como um mapa só: litoral, rios, cidades com ruas, estradas com curvas e relevo.
   Nada de desenho aqui: só números. Unidades em metros do jogo; x = leste, -z = norte.
   Escala: 1 km real vale cerca de 6 m, e cada cidade vira uma roda de ruas em volta de uma rotatória. */
const GRAU_X=648,GRAU_Z=668,LON0=-52.5,LAT0=-14,CEL=32,CG=128,PASSO=4,RUA1=58,RUA2=150,RCID=205;
const SERRA={sul:1,mata:1,cerrado:.7,pampa:.6,litoral:.5,caatinga:.7,lavrado:.5,amazonia:.55,cocais:.5,pantanal:.3};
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
 constructor(){
  this.x0=(-74.8-LON0)*GRAU_X;this.z0=-(6.1-LAT0)*GRAU_Z;this.W=Math.ceil(41.4*GRAU_X/CEL);this.H=Math.ceil(40.6*GRAU_Z/CEL);this.biomas=Object.keys(BIOMAS);
  this.litoral();this.posiciona();this.rios();this.vias=[];this.tracado();this.malha();this.grades();for(const v of this.vias)this.nivela(v);this.itens()}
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
 mar(x,z){return this.le(this.gMar,x,z)}
 posiciona(){const L=this.cid=Object.keys(CIDADES).map(id=>{const c=CIDADES[id],[x,z]=this.XZ(c.lon,c.lat);return{id,x,z,ox:x,oz:z,cap:!c.extra}});this.porId={};for(const c of L)this.porId[c.id]=c;
  for(let n=0;n<160;n++){for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],b=L[j],dx=a.x-b.x,dz=a.z-b.z,d=Math.hypot(dx,dz)||1;if(d<1150){const k=(1150-d)/2/d*.5;a.x+=dx*k;a.z+=dz*k;b.x-=dx*k;b.z-=dz*k}}
   for(const c of L){const m=this.mar(c.x,c.z);if(m>-245){const e=40,gx=this.mar(c.x+e,c.z)-this.mar(c.x-e,c.z),gz=this.mar(c.x,c.z+e)-this.mar(c.x,c.z-e),g=Math.hypot(gx,gz)||1,k=Math.min(60,m+245)*.6;c.x-=gx/g*k;c.z-=gz/g*k}}}}
 cidadePerto(x,z){let m=1e9,r=null;for(const c of this.cid){const d=(c.x-x)**2+(c.z-z)**2;if(d<m){m=d;r=c}}return[r,Math.sqrt(m)]}
 /* rio = distância até a margem (negativo dentro d'água) */
 rios(){this.gRio=new Float32Array(this.W*this.H).fill(1e4);for(const[w,...P]of RIOS)this.rio(w,P.map(p=>this.XZ(...p)),.1)}
 altitude(x,z){return 2600*noRelevo(RALT,x/GRAU_X+LON0,LAT0-z/GRAU_Z)}
 desnivel(x,z){return noRelevo(RDES,x/GRAU_X+LON0,LAT0-z/GRAU_Z)}
 rio(w,P,tort){for(let n=0;n<3;n++){const Q=[P[0]];for(let i=0;i+1<P.length;i++){const[a,b]=P[i],[c,d]=P[i+1],l=Math.hypot(c-a,d-b),k=(RV(a*.013+n*9,b*.013)-.5)*2*tort;if(l>90)Q.push([(a+c)/2-(d-b)*k,(b+d)/2+(c-a)*k]);Q.push(P[i+1])}P=Q}
  const g=this.gRio,W=this.W,F=6;for(let i=0;i+1<P.length;i++){const[a,b]=P[i],[c,d]=P[i+1],ux=c-a,uz=d-b,l2=ux*ux+uz*uz||1,i0=Math.floor((Math.min(a,c)-this.x0-w)/CEL)-F,i1=Math.ceil((Math.max(a,c)-this.x0+w)/CEL)+F,j0=Math.floor((Math.min(b,d)-this.z0-w)/CEL)-F,j1=Math.ceil((Math.max(b,d)-this.z0+w)/CEL)+F;
   for(let j=Math.max(0,j0);j<=Math.min(this.H-1,j1);j++)for(let k=Math.max(0,i0);k<=Math.min(W-1,i1);k++){const x=this.x0+(k+.5)*CEL,z=this.z0+(j+.5)*CEL,t=Math.max(0,Math.min(1,((x-a)*ux+(z-b)*uz)/l2)),e=Math.hypot(x-a-ux*t,z-b-uz*t)-w/2;if(e<g[j*W+k])g[j*W+k]=e}}}
 /* ---------- estradas e ruas ---------- */
 novaVia(o,P){ /* P = pontos a cada PASSO metros */
  const n=P.length,v=Object.assign({id:this.vias.length,N:n,X:new Float32Array(n),Z:new Float32Array(n),Th:new Float32Array(n),K:new Float32Array(n),Y:new Float32Array(n),pt:new Uint8Array(n),D:PASSO},o);for(let i=0;i<n;i++){v.X[i]=P[i][0];v.Z[i]=P[i][1]}
  const c=v.anel;for(let i=0;i<n;i++){const a=c?(i+n-1)%n:Math.max(0,i-1),b=c?(i+1)%n:Math.min(n-1,i+1);const t=Math.atan2(v.X[b]-v.X[a],-(v.Z[b]-v.Z[a]));v.Th[i]=i?v.Th[i-1]+volta(t-v.Th[i-1]):t}
  for(let i=0;i<n;i++)v.K[i]=c?1/c.r:(v.Th[Math.min(n-1,i+1)]-v.Th[Math.max(0,i-1)])/(Math.min(n-1,i+1)-Math.max(0,i-1))/v.D;v.L=(c?n:n-1)*v.D;this.vias.push(v);return v}
 tracado(){
  /* saídas de cada cidade, espalhadas em volta da rotatória */
  this.est=ROTAS.filter(r=>r.tipo!='balsa');for(const c of this.cid){const S=this.est.filter(r=>r.a==c.id||r.b==c.id).map(r=>{const o=this.porId[r.a==c.id?r.b:r.a];return{r,o,a:Math.atan2(o.x-c.x,-(o.z-c.z))}}).sort((p,q)=>p.a-q.a),m=Math.min(.82,2*Math.PI/S.length*.86);
   for(let n=0;n<80&&S.length>1;n++)for(let i=0;i<S.length;i++){const p=S[i],q=S[(i+1)%S.length];let d=q.a-p.a;while(d<=0)d+=2*Math.PI;if(S.length==2&&i)d=2*Math.PI-d<m?2*Math.PI-d:d;if(d<m){const k=(m-d)*.25;p.a-=k;q.a+=k}}
   c.sai=S;c.y=0}
  for(const r of this.est){const A=this.porId[r.a],B=this.porId[r.b],ga=A.sai.find(s=>s.r==r).a,gb=B.sai.find(s=>s.r==r).a,R=rng(hashStr(r.a+r.b)),rad=(c,a,q)=>[c.x+Math.sin(a)*q,c.z-Math.cos(a)*q],P=[rad(A,ga,RUA1),rad(A,ga,260)],F=rad(B,gb,260),l=Math.hypot(F[0]-P[1][0],F[1]-P[1][1]),n=Math.max(2,Math.round(l/205)),ux=(F[0]-P[1][0])/l,uz=(F[1]-P[1][1])/l,meio=[];
   let lado=R()<.5?-1:1;for(let i=1;i<n;i++){const t=(i+(R()-.5)*.45)/n,q=SERRA[r.bio[Math.min(r.bio.length-1,t*r.bio.length|0)]],o=lado*(42+R()*92)*(.5+q*.65)+(RV(t*l/1500+r.km,3)-.5)*Math.min(l*.3,700)*Math.sin(Math.PI*t);lado=R()<.78?-lado:lado;meio.push([P[1][0]+ux*l*t-uz*o,P[1][1]+uz*l*t+ux*o])}
   /* desvia das outras cidades e do mar */
   for(let k=0;k<14;k++)for(const p of meio){const[c,d]=this.cidadePerto(...p),m=c==A||c==B?330:420;if(d<m){const q=(m-d)/Math.max(d,1)*.7;p[0]+=(p[0]-c.x)*q;p[1]+=(p[1]-c.z)*q}const s=this.mar(...p);if(s>-85){const e=40,gx=this.mar(p[0]+e,p[1])-this.mar(p[0]-e,p[1]),gz=this.mar(p[0],p[1]+e)-this.mar(p[0],p[1]-e),g=Math.hypot(gx,gz)||1,q=Math.min(70,s+85);p[0]-=gx/g*q;p[1]-=gz/g*q}}
   const C=[...P,...meio,F,rad(B,gb,RUA1)];for(let k=0;k<30;k++){let w=0,m=1.3;for(let i=2;i<C.length-2;i++){const a=Math.abs(volta(Math.atan2(C[i+1][0]-C[i][0],C[i+1][1]-C[i][1])-Math.atan2(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1])));if(a>m){m=a;w=i}}if(!w)break;if(m>1.5)C.splice(w,1);else{const a=C[w-1],b=C[w+1],c=C[w];c[0]+=((a[0]+b[0])/2-c[0])*.3;c[1]+=((a[1]+b[1])/2-c[1])*.3}}
   /* linha quebrada → pontos a cada 4 m → cantos arredondados */
   const reamostra=C=>{const Q=[C[0]];let falta=PASSO;for(let i=0;i+1<C.length;i++){let[a,b]=C[i];const[c,d]=C[i+1];let s=Math.hypot(c-a,d-b);while(s>=falta){const k=falta/s;a+=(c-a)*k;b+=(d-b)*k;Q.push([a,b]);s=Math.hypot(c-a,d-b);falta=PASSO}falta-=s}return Q};
   let Q=reamostra(C);for(let k=0;k<3;k++){const n=Q.length,sx=[0],sz=[0];for(const p of Q){sx.push(sx.at(-1)+p[0]);sz.push(sz.at(-1)+p[1])}Q=Q.map((p,i)=>{const w=Math.min(i,n-1-i,k<2?13:8);return[(sx[i+w+1]-sx[i-w])/(2*w+1),(sz[i+w+1]-sz[i-w])/(2*w+1)]})}/* alivia cantos fechados demais (raio menor que 62 m) */
   for(let k=0;k<160;k++){if(k%8==0)Q=reamostra(Q);const n=Q.length,m=new Uint8Array(n);let t=0;for(let i=9;i<n-9;i++){const a=Q[i-5],b=Q[i],c=Q[i+5];if(Math.abs(volta(Math.atan2(c[0]-b[0],c[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1])))>20/70){t=1;for(let q=-8;q<=8;q++)m[i+q]=1}}if(!t)break;const S=Q;Q=S.map((p,i)=>m[i]&&i>5&&i<n-6?[(S[i-4][0]+S[i+4][0]+p[0])/3,(S[i-4][1]+S[i+4][1]+p[1])/3]:p)}
   Q=reamostra(Q);const fimQ=rad(B,gb,RUA1);if(Math.hypot(Q.at(-1)[0]-fimQ[0],Q.at(-1)[1]-fimQ[1])>1)Q.push(fimQ);
   const v=this.novaVia({tipo:r.tipo,rota:r,a:r.a,b:r.b,half:r.tipo=='dupla'?8:r.tipo=='terra'?4.2:4.2,limite:r.tipo=='dupla'?110:r.tipo=='terra'?60:80,faixas:r.tipo=='dupla'?[6,2.3]:[2.1]},Q);v.kmM=r.km/v.L;
   for(let s=520+R()*400;s<v.L-520;s+=1100+R()*900){const i=Math.round(s/PASSO),x=v.X[i],z=v.Z[i],t=v.Th[i]+(R()-.5)*.7,[,d]=this.cidadePerto(x,z);if(d<480||this.mar(x,z)>-160)continue;const P=[];for(let q=-6;q<=6;q++)P.push([x+Math.cos(t)*q*55+Math.sin(t)*Math.sin(q*1.1)*q*5,z+Math.sin(t)*q*55-Math.cos(t)*Math.sin(q*1.1)*q*5]);this.rio(13+R()*12,P,.12)}A.sai.find(s=>s.r==r).v=v;B.sai.find(s=>s.r==r).v=v}
  /* ruas da cidade: dois anéis e ruas radiais nos vazios */
  for(const c of this.cid){const rua={tipo:'rua',cid:c,half:5,limite:60,faixas:[2.5],kmM:1/6.3};c.raios=c.sai.map(s=>s.a);for(let k=0;k<9;k++){const A=c.raios.map(a=>(a+4*Math.PI)%(2*Math.PI)).sort((a,b)=>a-b);let m=A.length?0:9,w=0;A.forEach((a,i)=>{const d=(A[(i+1)%A.length]-a+2*Math.PI)%(2*Math.PI)||2*Math.PI;if(d>m){m=d;w=a+d/2}});if(m<1.32)break;c.raios.push(w);const P=[];for(let q=RUA1;q<=RUA2+.1;q+=PASSO)P.push([c.x+Math.sin(w)*q,c.z-Math.cos(w)*q]);this.novaVia({...rua,radial:w},P)}
   c.aneis=[RUA1,RUA2].map(r=>{const n=Math.round(2*Math.PI*r/PASSO);return this.novaVia({...rua,anel:{r},D:2*Math.PI*r/n},Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI;return[c.x+Math.sin(a)*r,c.z-Math.cos(a)*r]}))});
   /* pátios: terminal, oficina, posto e porto, um em cada vão */
   const A=c.raios.map(a=>(a+4*Math.PI)%(2*Math.PI)).sort((a,b)=>a-b),V=A.map((a,i)=>{const d=(A[(i+1)%A.length]-a+2*Math.PI)%(2*Math.PI);return[d,a+d/2]}).sort((p,q)=>q[0]-p[0]);c.patios=['terminal','oficina','posto',...(ROTAS.some(r=>r.tipo=='balsa'&&(r.a==c.id||r.b==c.id))?['porto']:[])].map((t,i)=>{const a=V[i%V.length][1];return{t,a,cid:c,x:c.x+Math.sin(a)*74,z:c.z-Math.cos(a)*74}})}}
 ponto(v,s,d=0,o={}){let f=s/v.D,i,j;if(v.anel){f=((f%v.N)+v.N)%v.N;i=f|0;j=(i+1)%v.N;f-=i;const a=(i+f)/v.N*2*Math.PI,r=v.anel.r-d;o.x=v.cid.x+Math.sin(a)*r;o.z=v.cid.z-Math.cos(a)*r;o.h=a+Math.PI/2;o.y=v.Y[i];return o}
  f=Math.max(0,Math.min(v.N-1.001,f));i=f|0;f-=i;const h=o.h=v.Th[i]+(v.Th[i+1]-v.Th[i])*f;o.x=v.X[i]+(v.X[i+1]-v.X[i])*f+Math.cos(h)*d;o.z=v.Z[i]+(v.Z[i+1]-v.Z[i])*f+Math.sin(h)*d;o.y=v.Y[i]+(v.Y[i+1]-v.Y[i])*f;return o}
 em(v,a,s){let f=s/v.D;if(v.anel)f=((f%v.N)+v.N)%v.N;f=Math.max(0,Math.min(v.N-1.001,f));const i=f|0;return a[i]+(a[i+1]-a[i])*(f-i)}
 /* índice espacial: célula -> amostras de estrada */
 malha(){let n=0;for(const v of this.vias)n+=Math.ceil(v.N/2);const W=this.W;this.cab=new Int32Array(W*this.H).fill(-1);this.prox=new Int32Array(n);this.aV=new Uint16Array(n);this.aI=new Uint16Array(n);let k=0;for(const v of this.vias)for(let i=0;i<v.N;i+=2){const p=Math.floor((v.Z[i]-this.z0)/CEL)*W+Math.floor((v.X[i]-this.x0)/CEL);this.prox[k]=this.cab[p];this.cab[p]=k;this.aV[k]=v.id;this.aI[k]=i;k++}}
 /* via mais próxima (pela beirada do asfalto); pref = via que ganha empate */
 perto(x,z,R=40,pref=-1,so=-1){const i0=Math.floor((x-R-this.x0)/CEL),i1=Math.floor((x+R-this.x0)/CEL),j0=Math.floor((z-R-this.z0)/CEL),j1=Math.floor((z+R-this.z0)/CEL);let m=1e9,bv=null,bi=0;if(i0<0||j0<0||i1>=this.W||j1>=this.H)return null;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)for(let k=this.cab[j*this.W+i];k>=0;k=this.prox[k]){const v=this.vias[this.aV[k]],q=this.aI[k];if(so>=0&&v.id!=so)continue;const dx=x-v.X[q],dz=z-v.Z[q],e=Math.sqrt(dx*dx+dz*dz)-v.half-(v.id==pref?2.5:0);if(e<m){m=e;bv=v;bi=q}}
  if(!bv)return null;const v=bv;if(v.anel){const dx=x-v.cid.x,dz=z-v.cid.z,a=(Math.atan2(dx,-dz)+2*Math.PI)%(2*Math.PI),la=v.anel.r-Math.hypot(dx,dz);return{v,s:a*v.anel.r,la,a:Math.abs(la)-v.half,y:v.Y[0],th:a+Math.PI/2,pt:0}}
  let s=bi*v.D,la=0,th=0,al=0;const q=this._q||(this._q={});for(let n=0;n<2;n++){this.ponto(v,s,0,q);th=q.h;const dx=x-q.x,dz=z-q.z;al=dx*Math.sin(th)-dz*Math.cos(th);la=dx*Math.cos(th)+dz*Math.sin(th);s+=al}const fora=s<0?-s:s>v.L?s-v.L:0;s=Math.max(0,Math.min(v.L,s));const ab=fora>.5?Math.hypot(la,fora):Math.abs(la);if(ab-v.half>R)return null;return{v,s,la,a:ab-v.half,y:this.em(v,v.Y,s),th,pt:v.pt[Math.min(v.N-1,Math.round(s/v.D))]}}
 /* distância grossa às estradas e mistura de biomas */
 grades(){const W=this.W,H=this.H,B=this.biomas,d=new Float32Array(W*H).fill(1e9),rot=new Uint8Array(W*H).fill(255);for(const v of this.vias)for(let i=0;i<v.N;i+=3){const p=Math.floor((v.Z[i]-this.z0)/CEL)*W+Math.floor((v.X[i]-this.x0)/CEL),t=i/v.N;let b=v.rota?v.rota.bio[Math.min(v.rota.bio.length-1,t*v.rota.bio.length|0)]:CIDADES[v.cid.id].b;d[p]=0;rot[p]=B.indexOf(b)}
  this.gEst=this.distancia(d,rot);const q=CG/CEL,w=this.GW=Math.ceil(W/q),h=this.GH=Math.ceil(H/q);this.pb=B.map(()=>new Float32Array(w*h));for(let j=0;j<h;j++)for(let i=0;i<w;i++){let k=rot[Math.min(H-1,j*q+2)*W+Math.min(W-1,i*q+2)];if(k==255)k=0;this.pb[k][j*w+i]=1}
  for(const g of this.pb)for(let n=0;n<2;n++){const o=g.slice();for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){const p=j*w+i;g[p]=(o[p]*4+(o[p-1]+o[p+1]+o[p-w]+o[p+w])*2+o[p-w-1]+o[p-w+1]+o[p+w-1]+o[p+w+1])/16}}
  this.lagos=new Map();this.alturaCid()}
 /* pesos dos biomas num ponto: [[id,peso],...] */
 mescla(x,z){const a=(x-this.x0)/CG-.5+(RV(x/46,z/46)-.5)*.5,b=(z-this.z0)/CG-.5+(RV(x/46+50,z/46)-.5)*.5,w=this.GW,i=Math.max(0,Math.min(w-2,Math.floor(a))),j=Math.max(0,Math.min(this.GH-2,Math.floor(b))),u=Math.max(0,Math.min(1,a-i)),v=Math.max(0,Math.min(1,b-j)),p=j*w+i,L=[];for(let k=0;k<this.pb.length;k++){const g=this.pb[k],q=(g[p]*(1-u)+g[p+1]*u)*(1-v)+(g[p+w]*(1-u)+g[p+w+1]*u)*v;if(q>.03)L.push([this.biomas[k],q])}let t=0;for(const l of L)t+=l[1];for(const l of L)l[1]/=t;return L}
 bioma(x,z){let m=0,r='cerrado';for(const[b,p]of this.mescla(x,z))if(p>m){m=p;r=b}return r}
 /* ---------- relevo ---------- */
 baseLivre(x,z,L){let A=0;for(const[b,p]of L)A+=SERRA[b]*p;const al=this.altitude(x,z);let h=4.2+19*Math.pow(Math.min(1,al/1150),.8)+(8+14*A)*(.35+1.1*Math.min(1,this.desnivel(x,z)*1.6))*Math.max(0,FBM(x/560,z/560,2)-.2);const m=this.mar(x,z);if(m>-420)h=3.5+(h-3.5)*suave(0,420,-m);const r=this.le(this.gRio,x,z);if(r<240)h=4.4+(h-4.4)*suave(0,240,r);return h}
 alturaCid(){for(const c of this.cid)c.y=Math.min(17,this.baseLivre(c.x,c.z,this.mescla(c.x,c.z)))}
 base(x,z,L,C){const[c,d]=C||this.cidadePerto(x,z);if(d<RCID+10)return c.y;const h=this.baseLivre(x,z,L||this.mescla(x,z));return d<430?c.y+(h-c.y)*suave(RCID+10,430,d):h}
 nivela(v){const Y=v.Y;for(let i=0;i<v.N;i++){Y[i]=this.base(v.X[i],v.Z[i]);if(!v.cid){const[,d]=this.cidadePerto(v.X[i],v.Z[i]);v.pt[i]=d>RCID+45&&(this.le(this.gRio,v.X[i],v.Z[i])<15||this.mar(v.X[i],v.Z[i])>-16)?1:0}}
  if(v.cid)return;const o=Y.slice();for(let i=6;i<v.N-6;i++){let s=0;for(let k=-6;k<=6;k++)s+=o[i+k];Y[i]=s/13}for(let i=4;i<v.N-4;i++)if(v.pt[i]==0&&v.pt[i-3]==1&&v.pt[i+3]==1)v.pt[i]=1}
 lago(x,z){const C=420,i=Math.floor(x/C),j=Math.floor(z/C);let r=null;for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const k=a*4096+b;let l=this.lagos.get(k);if(l===undefined){const R=rng((a*7919+b*104729)>>>0);const X=(a+.2+R()*.6)*C,Z=(b+.2+R()*.6)*C,q=18+R()*26;l=null;if(X>this.x0+200&&Z>this.z0+200){const bi=this.bioma(X,Z),pr={pantanal:.95,amazonia:.6,lavrado:.55,cocais:.5,litoral:.45,pampa:.5}[bi]||.3,e=this.le(this.gEst,X,Z),[,d]=this.cidadePerto(X,Z);if(R()<pr&&e>q*1.5+34&&d>360+q&&this.mar(X,Z)<-150&&this.baseLivre(X,Z,this.mescla(X,Z))<(bi=='pantanal'?12:10))l={x:X,z:Z,r:q}}this.lagos.set(k,l)}if(l){const e=Math.hypot(x-l.x,z-l.z)/l.r;if(e<2&&(!r||e<r[0]))r=[e,l]}}return r}
 /* altura do chão; inf recebe o que foi calculado no caminho */
 alt(x,z,inf={}){const L=inf.L=this.mescla(x,z),C=this.cidadePerto(x,z),dc=inf.dc=C[1],ge=inf.ge=this.le(this.gEst,x,z);let h=this.base(x,z,L,C),a=60;const e=ge<115?this.perto(x,z,56):null;inf.e=e;if(e){a=e.a;h=e.y+(h-e.y)*suave(1,30,a)}inf.a=a;
  const fc=suave(RCID-15,RCID+60,dc),f=suave(4.5,48,a)*fc;if(f>0){const ds=this.desnivel(x,z),d=(FBM(x/105,z/105,3)-.42)*1.9*f*(.55+1.1*Math.min(1,ds*1.8));for(const[b,p]of L)h+=d*AMPB[b]*p;const far=suave(85,480,ge)*fc;/* as montanhas ficam onde elas existem de verdade: o desnível real regula a altura das serras */
   if(far>0){const q=Math.min(1,.16+ds*1.9);for(const[b,p]of L){const t=BIOMAS[b].forma;h+=(MORRO[t]||MORRO0)(x,z)*MONTB[t]*p*far*q}const e=Math.max(0,ds-.22);if(e>0)h+=Math.pow(1-Math.abs(2*FBM(x/330+9,z/330,4)-1),2.4)*200*Math.min(1,e*1.5)*far}}
  if(a<4.5)h-=.24;const pt=e&&e.pt;
  const m=inf.m=this.mar(x,z)+(RV(x/30,z/30)-.5)*16;if(m>-50&&fc>0){const k=suave(-50,58,m)*fc*(pt?1:suave(6,40,a));h=h*(1-k)-6*k}
  let r=this.le(this.gRio,x,z);if(r<40){r+=(RV(x/17,z/17)-.5)*7;const k=(1-suave(-5,15,r))*fc*(pt||a>60?1:suave(3,26,a));h=h*(1-k)-3.2*k}inf.r=r;
  const l=ge>40?this.lago(x,z):null;if(l){const k=1-suave(.72,1.4,l[0]);h=h*(1-k)-2.5*k}return h}
 /* ---------- o que fica na beira da estrada ---------- */
 itens(){this.est3=new Map();this.postos=[];const poe=(x,z,o)=>{const k=this.chave(x,z);let L=this.est3.get(k);L||this.est3.set(k,L=[]);o.x=x;o.z=z;L.push(o);return o};this.poe=poe;
  for(const v of this.vias)if(v.rota){const R=rng(v.rota.km*31+hashStr(v.a+v.b)),L=v.L,D=v.D,half=v.half,M=300;v.postos=[];v.radares=[];v.obj=[];v.placas=[];v.vilas=[];v.curvas=[];
   const seco=(s,g)=>{for(let q=s-g;q<=s+g;q+=12)if(v.pt[Math.max(0,Math.min(v.N-1,Math.round(q/D)))])return false;return true},so=(s,d)=>{const p=this.ponto(v,s,d);const e=this.perto(p.x,p.z,30);return!e||e.v==v||e.a>12},livre=(s,g=110)=>v.postos.every(p=>Math.abs(p.s-s)>g);
   /* curvas fechadas */
   for(let i=0;i<v.N;){const k=v.K[i];if(Math.abs(k)>.0052){let j=i,m=0;while(j<v.N&&v.K[j]*k>0&&Math.abs(v.K[j])>.004){m=Math.max(m,Math.abs(v.K[j]));j++}if(j-i>6)v.curvas.push({s:i*D,f:j*D,raio:1/m,lado:Math.sign(k)});i=j+1}else i++}
   const np=Math.max(1,Math.round(v.rota.km/240));for(let k=0;k<np;k++)for(let j=0;j<20;j++){const s=L*(k+.5+(R()-.5)*(.3+j*.05))/np,l=R()<.5?-1:1;if(s<M+80||s>L-M-80||!seco(s,70)||!livre(s,330)||!so(s-30,l*(half+14))||!so(s,l*(half+22))||!so(s+34,l*(half+22))||this.lagoPerto(this.ponto(v,s,l*(half+18)),50))continue;v.postos.push({s,l,v});break}
   for(const p of v.postos){this.postos.push(p);const q=this.ponto(v,p.s,p.l*(half+15));p.x=q.x;p.z=q.z;p.h=q.h}
   for(let s=M+60+R()*160;s<L-M;s+=420+R()*420){const l=R()<.5?-1:1;if(!seco(s,40)||!livre(s,150)||!so(s,l*40)||this.lagoPerto(this.ponto(v,s,l*(half+24)),62))continue;v.vilas.push({s,l})}
   if(v.tipo!='terra')for(let s=M+150;s<L-M;s+=620+R()*700)if(livre(s))for(const d of[1,-1])v.radares.push({s:s+d*9,d});
   const mb=v.tipo=='terra'?52:v.tipo=='dupla'?210:140;for(let s=M;s<L-M;s+=mb*(.5+R()))if(seco(s,20))v.obj.push({t:'buraco',s,d:(R()*2-1)*(half-1),w:.5+R()*.38,g:R()*6});
   for(let s=M+R()*200;s<L-M;s+=330+R()*360){const p=this.ponto(v,s);v.obj.push({t:'foto',s,d:(R()<.5?-1:1)*v.faixas.at(-1),b:this.bioma(p.x,p.z)})}
   for(let s=M+300+R()*400;s<L-M-100;s+=900+R()*900)if(livre(s,90)&&seco(s,40)){const l=R()<.5?-1:1,p=this.ponto(v,s),b=this.bioma(p.x,p.z);v.obj.push({t:'bicho',s,d0:l*(half+4.5),d:l*(half+4.5),l:-l,go:0,n:b=='caatinga'||b=='cerrado'?'tatu':'capivara'});for(const d of[1,-1])v.placas.push([s-d*95,d,'pBicho'])}
   v.obj.sort((a,b)=>a.s-b.s);for(const p of v.postos)for(const d of[1,-1])v.placas.push([p.s-d*190,d,'pPosto']);for(const c of v.curvas)if(c.raio<125){v.placas.push([c.s-52,1,c.lado>0?'pCurvaD':'pCurvaE']);v.placas.push([c.f+52,-1,c.lado>0?'pCurvaE':'pCurvaD'])}
   for(const r of v.radares){v.placas.push([r.s-r.d*130,r.d,v.tipo=='dupla'?'pRadar110':'pRadar'])}for(let s=M;s<L-M;s+=340)v.placas.push([s,R()<.5?1:-1,'km']);
   for(const[s,d,n]of v.placas){if(s<230||s>L-230||!seco(s,8))continue;const p=this.ponto(v,s,d*(half+2.7));poe(p.x,p.z,{t:'placa',n,h:p.h+(d<0?Math.PI:0),y:p.y})}for(const r of v.radares){const p=this.ponto(v,r.s,r.d*(half+2));poe(p.x,p.z,{t:'placa',n:'radar',h:p.h+(r.d<0?Math.PI:0),y:p.y})}
   for(const c of v.curvas)if(c.raio<135)for(let s=c.s+4;s<c.f;s+=16)if(s>250&&s<L-250&&seco(s,8)){const p=this.ponto(v,s,-c.lado*(half+3.4));if(so(s,-c.lado*(half+3.4))&&!v.postos.some(q=>q.l==-c.lado&&s>q.s-45&&s<q.s+100))poe(p.x,p.z,{t:'seta',l:c.lado,h:p.h,y:p.y})}
   for(const q of v.postos){const p=this.ponto(v,q.s+30,q.l*(half+15));poe(p.x,p.z,{t:'posto',p:q,h:p.h+(q.l<0?Math.PI:0),y:p.y});const o=this.ponto(v,q.s+30,q.l*(half+29));poe(o.x,o.z,{t:'caixa',hw:3.5,hd:7.5,h:p.h})}
   for(const q of v.vilas){const c=this.ponto(v,q.s,q.l*(half+14));poe(c.x,c.z,{t:'fogueira',h:0,r:1.4});const n=4+(R()*3|0);for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2,p=this.ponto(v,q.s+a*27,q.l*(half+30-Math.abs(a)*7+R()*2));poe(p.x,p.z,{t:'casa',k:(i+(q.s|0))%6,h:p.h-q.l*Math.PI/2-a*.35*q.l,hw:3.3,hd:2.6})}for(const t of[-9,9]){const A=this.ponto(v,q.s+t,q.l*(half+21)),B=this.ponto(v,q.s+t*.6,q.l*(half+6.5));poe(A.x,A.z,{t:'bandeiras',b:[B.x,B.z]})}}
   for(let s=250;s<L-250;s+=46)if(seco(s,10)&&so(s,-half-7)&&!v.postos.some(p=>p.l<0&&s>p.s-50&&s<p.s+110)&&!v.vilas.some(q=>q.l<0&&Math.abs(q.s-s)<32)){const p=this.ponto(v,s,-half-7);poe(p.x,p.z,{t:'poste',h:p.h,r:.25})}
   /* pórticos com o nome das cidades */
   for(const[s,d,c]of[[238,1,v.b],[L-238,-1,v.a]]){const p=this.ponto(v,s);poe(p.x,p.z,{t:'portico',h:p.h+(d<0?Math.PI:0),y:p.y,half,a:CIDADES[c].n,b:`${v.rota.km} km`});const q=this.ponto(v,s+d*9);poe(q.x,q.z,{t:'portico',h:q.h+(d<0?0:Math.PI),y:q.y,half,a:'Bem-vindo',b:'a '+CIDADES[d>0?v.a:v.b].n})}}
  /* cidades */
  for(const c of this.cid){const R=rng(hashStr(c.id)),cap=c.cap,pol=(a,r)=>[c.x+Math.sin(a)*r,c.z-Math.cos(a)*r];poe(c.x,c.z,{t:'marco',id:c.id,y:c.y,r:9});
   for(const[r,f,w]of[[88,1,13.5],[121,-1,13.5],[178,1,15],[199,-1,16]])for(let a=0;a<2*Math.PI-.5*w/r;a+=w/r){const[x,z]=pol(a,r),e=this.perto(x,z,26);if(e&&e.a<7.4||c.patios.some(p=>Math.hypot(p.x-x,p.z-z)<17)||R()<(cap?.06:.2))continue;const tall=cap?r<130?R()*6|0:[0,3,5][R()*3|0]:-1;if(tall>=0||R()<.34)poe(x,z,{t:'predio',k:tall<0?5:tall,h:a,hw:4.6,hd:4.6,e:cap&&r<100?1.1:1});else poe(x,z,{t:'casa',k:R()*6|0,h:a+(f>0?0:Math.PI),hw:3.3,hd:2.6})}
   for(const[r,q,l]of[[RUA1,8,-1],[RUA2,18,-1],[RUA2,18,1]])for(let i=0;i<q;i++){const a=(i+.5)/q*2*Math.PI,[x,z]=pol(a,r-l*7),e=this.perto(x,z,20);if(e&&e.a<1.2||c.patios.some(p=>Math.hypot(p.x-x,p.z-z)<11))continue;poe(x,z,{t:'luminaria',h:a+(l>0?Math.PI/2:-Math.PI/2),luz:1,r:.25})}
   for(const p of c.patios){poe(p.x,p.z,{t:'patio',p,y:c.y});const[x,z]=pol(p.a,92);poe(x,z,{t:'galpao',p,h:p.a,hw:8,hd:5})}
   for(const s of c.sai){const a=s.a-.17,[x,z]=pol(a,RUA1+8);poe(x,z,{t:'saida',h:a+Math.PI/2+.5,nome:CIDADES[s.o.id].n,via:s.r.via.split(' ')[0].replace(',',''),r:.3})}}}
 lagoPerto(p,m){const l=this.lago(p.x,p.z);return l&&(l[0]-1)*l[1].r<m}
 chave(x,z){return Math.floor(x/96)*4096+Math.floor(z/96)+2e6}
 /* árvores, bichos e pedras de um quadrado de 96 m */
 plantas(i,j){const R=rng((i*92821+j*68917+977)>>>0),L=[],x0=i*96,z0=j*96,inf={};const mx=x0+48,mz=z0+48;if(mx<this.x0+300||mz<this.z0+300||mx>this.x0+this.W*CEL-300||mz>this.z0+this.H*CEL-300||this.mar(mx,mz)>90)return L;const B=this.mescla(mx,mz);let den=0,fl=0;for(const[b,p]of B){den+=BIOMAS[b].dens*p;if(BIOMAS[b].forma=='floresta')fl+=p}const n=Math.round(den*(30+fl*16)),per=this.est3.get(this.chave(mx,mz))||[];
  for(let k=0;k<n+4;k++){const x=x0+R()*96,z=z0+R()*96,r1=R(),r2=R(),r3=R(),r4=R();const h=this.alt(x,z,inf);if(h<.6||inf.a<6.5||inf.dc<RCID+14)continue;if(per.some(o=>(o.x-x)**2+(o.z-z)**2<(o.t=='posto'?1300:o.hw?140:o.t=='fogueira'?240:30)))continue;if(inf.e?.v.postos?.some(p=>inf.e.la*p.l>0&&inf.e.s>p.s-45&&inf.e.s<p.s+105&&inf.a<32))continue;
   if(k>=n){if(r1<.45)L.push(['pedra',x,h-.15,z,r2*6,.4+r3*1.1,0]);continue}const bm=BIOMAS[inf.L.length>1&&r4>inf.L[0][1]?inf.L[1][0]:inf.L[0][0]];let t=bm.flora[r1*bm.flora.length|0];if(/lagoa|casa|barraca/.test(t))t='arbusto';if(inf.m>-62)t=/coq|arb|cap/.test(t)?t:'coqueiro';if(t=='cerca'&&(!inf.e||inf.a>20))t='capim';
   const fixo=t=='cerca'||t=='catavento',e=fixo?1:.78+r3*.55;L.push([t,x,h-.06,z,t=='cerca'?-inf.e.th+Math.PI/2:r2*6.3,e,/capim|arbusto|xique/.test(t)?0:t=='cerca'?-1:t=='boi'?.9:.42*e])}return L}
 /* caminho mais curto até uma cidade: D em metros a partir de cada uma */
 rotasAte(id){const D={[id]:0},pai={},Q=new Set(this.cid.map(c=>c.id));while(Q.size){let u=null;for(const k of Q)if(D[k]!=null&&(u==null||D[k]<D[u]))u=k;if(u==null)break;Q.delete(u);for(const s of this.porId[u].sai){const n=D[u]+s.v.L+120;if(D[s.o.id]==null||n<D[s.o.id]){D[s.o.id]=n;pai[s.o.id]=s.v}}}return{id,D,pai}}
}
