const fs=require('fs'),{REDE,ESTADOS}=require('./car.js'),M=require('./mapa.json'),R=require('./r.json');
const GX=5184,GZ=5344,XZ=(a,b)=>[(a+52.5)*GX,-(b+14)*GZ],C={};for(const c of REDE.c)C[c[0]]=[c[4],c[5]];for(const c of M.C)C[c[0]]=XZ(+c[3],+c[4]);
const P=.02,LO=-82.4,LA=13.4,W=2420,H=3480,X0=(LO+52.5)*GX,Z0=-(LA+14)*GZ,SX=P*GX,SZ=P*GZ,g=new Float32Array(W*H).fill(70),B=new Uint8Array(W*H);
const poli=s=>s.split('M').slice(1).map(q=>q.replace('Z','').split('L').map(p=>{const[a,b]=p.trim().split(/[ ,]+/).map(Number);return[((a/10-74.5)-LO)/P,(LA-(5.8-b/10))/P]}));
for(const s of[...Object.values(ESTADOS),...Object.values(M.path)])for(const L of poli(s)){let a=1e9,b=-1;for(const p of L){a=Math.min(a,p[1]);b=Math.max(b,p[1])}for(let j=Math.max(0,a|0);j<=Math.min(H-1,b+1);j++){const y=j+.5,X=[];for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];if((p[1]<=y)!=(q[1]<=y))X.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]))}X.sort((x,y)=>x-y);for(let i=0;i+1<X.length;i+=2)for(let k=Math.max(0,Math.round(X[i]));k<=Math.min(W-1,Math.round(X[i+1]));k++)g[j*W+k]=7}}
const terra=g.slice();const poe=(i,j,v)=>{if(i<0||j<0||i>=W||j>=H)return;const p=j*W+i;if(v<g[p])g[p]=v};
for(const r of R){const k=r[1]&&r[2]?1:r[0]=='Major Highway'?1:r[0]=='Road'?1.3:1.6,L=r[3];for(let n=0;n+1<L.length;n++){const[a,b]=L[n],[c,d]=L[n+1],m=Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b))/P*2)+1;for(let t=0;t<=m;t++){const i=((a+(c-a)*t/m)-LO)/P|0,j=(LA-(b+(d-b)*t/m))/P|0;poe(i,j,k);for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])poe(i+u,j+v,k+1)}}}
const cel=(x,z)=>[(x-X0)/SX|0,(z-Z0)/SZ|0],bloq=(x,z,r=1)=>{const[i,j]=cel(x,z);for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(i+a>=0&&i+a<W&&j+b>=0&&j+b<H)B[(j+b)*W+i+a]|=1};
// estradas que ja existem
const buf=Buffer.from(REDE.p,'base64');let o=0;const velhas=[];for(const e of REDE.e){let[n,x,z,dx,dz]=e[6];const s=v=>v>127?v-256:v,Q=[[x/4,z/4]];for(let i=1;i<n;i++){if(i>1){dx+=s(buf[o++]);dz+=s(buf[o++])}x+=dx;z+=dz;Q.push([x/4,z/4])}velhas.push({a:e[0],b:e[1],Q});for(const q of Q)bloq(q[0],q[1])}
// fila de prioridade
function caminho(A,Zz,ca,cb){const[ai,aj]=cel(...A),[zi,zj]=cel(...Zz),mg=150,i0=Math.max(0,Math.min(ai,zi)-mg),i1=Math.min(W-1,Math.max(ai,zi)+mg),j0=Math.max(0,Math.min(aj,zj)-mg),j1=Math.min(H-1,Math.max(aj,zj)+mg),w=i1-i0+1,h=j1-j0+1,D=new Float64Array(w*h).fill(1e18),V=new Int32Array(w*h).fill(-1),HP=[];
 const livre=new Map();const passa=(i,j)=>{const x=X0+(i+.5)*SX,z=Z0+(j+.5)*SZ;const b=B[j*W+i];if(!b)return 1;for(const c of[ca,cb])if(c){const d=Math.hypot(x-c[0],z-c[1]);if(d<430||d<760&&!(b&1))return 1}return 0};
 const push=(d,p)=>{let i=HP.length;HP.push([d,p]);while(i){const q=i-1>>1;if(HP[q][0]<=d)break;HP[i]=HP[q];i=q}HP[i]=[d,p]},pop=()=>{const t=HP[0],l=HP.pop();if(HP.length){let i=0;for(;;){let c=2*i+1;if(c>=HP.length)break;if(c+1<HP.length&&HP[c+1][0]<HP[c][0])c++;if(HP[c][0]>=l[0])break;HP[i]=HP[c];i=c}HP[i]=l}return t};
 const s=(aj-j0)*w+ai-i0,f=(zj-j0)*w+zi-i0;D[s]=0;push(0,s);while(HP.length){const[d,p]=pop();if(d>D[p])continue;if(p==f)break;const i=p%w,j=p/w|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const u=i+a,v=j+b;if(u<0||v<0||u>=w||v>=h)continue;if(!passa(u+i0,v+j0))continue;const q=v*w+u,e=d+g[(v+j0)*W+u+i0]*Math.hypot(a,b);if(e<D[q]){D[q]=e;V[q]=p;push(e,q)}}}
 if(D[f]>1e17)return null;const L=[];for(let p=f;p!=-1;p=V[p])L.push([X0+(p%w+i0+.5)*SX,Z0+((p/w|0)+j0+.5)*SZ]);L.reverse();return L}
const discos=(x)=>{};const novas=[],falhas=[];
// cidades viram obstaculo para as estradas dos outros
const BC=[];for(const k in C)BC.push([k,...C[k]]);
const disco=(k,v)=>{const[x,z]=C[k],[i,j]=cel(x,z);for(let a=-7;a<=7;a++)for(let b=-7;b<=7;b++){if(Math.hypot(a*SX,b*SZ)<640&&i+a>=0&&j+b>=0&&i+a<W&&j+b<H)B[(j+b)*W+i+a]|=2}};
for(const k in C)disco(k,1);
const km=L=>{let s=0;for(let i=1;i<L.length;i++){const la=-(L[i][1]/GZ)-14;s+=Math.hypot((L[i][0]-L[i-1][0])/GX*Math.cos(la/57.3),(L[i][1]-L[i-1][1])/GZ)*111}return s};
const liso=(Q,s)=>{const n=Q.length,r=Math.ceil(s*2.5);return Q.map((p,i)=>{if(!i||i==n-1)return p;const m=Math.min(r,i,n-1-i);let a=0,b=0,w=0;for(let k=-m;k<=m;k++){const e=Math.exp(-k*k/2/s/s);a+=Q[i+k][0]*e;b+=Q[i+k][1]*e;w+=e}return[a/w,b/w]})},
 passo=(Q,d)=>{const S=[0];for(let i=1;i<Q.length;i++)S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const L=S.at(-1),m=Math.max(4,Math.round(L/d)),R=[];let j=0;for(let i=0;i<=m;i++){const s=i/m*L;while(j<S.length-2&&S[j+1]<s)j++;const t=(s-S[j])/(S[j+1]-S[j]||1);R.push([Q[j][0]+(Q[j+1][0]-Q[j][0])*t,Q[j][1]+(Q[j+1][1]-Q[j][1])*t])}return R};
// curtas primeiro
const ED=M.E.map(e=>({a:e[0],b:e[1],t:e[2],n:e[3],via:e[4]?e[4].split(';').map(p=>XZ(...p.split(',').map(Number))):[]}));
for(const e of ED)e.d=Math.hypot(C[e.a][0]-C[e.b][0],C[e.a][1]-C[e.b][1]);ED.sort((a,b)=>a.d-b.d);
const B0=B.slice();for(let vez=0;vez<40;vez++){B.set(B0);novas.length=0;falhas.length=0;for(const e of ED){const S=[C[e.a],...e.via,C[e.b]];let L=[];let ok=1;for(let i=0;i+1<S.length;i++){const q=caminho(S[i],S[i+1],i==0?C[e.a]:null,i+2==S.length?C[e.b]:null);if(!q){ok=0;falhas.push([e.a,e.b,'trecho',i]);break}L.push(...(i?q.slice(1):q))}if(!ok)continue;
 // tira idas e voltas no ponto de passagem
 const vis=new Map(),T=[];for(const p of L){const k=p.join();if(vis.has(k)){while(T.length>vis.get(k)+1)vis.delete(T.pop().join());}else{vis.set(k,T.length);T.push(p)}}
 e.km=km(T);e.Q=liso(passo(T,40),5.5);for(const q of e.Q)if(Math.hypot(q[0]-C[e.a][0],q[1]-C[e.a][1])>420&&Math.hypot(q[0]-C[e.b][0],q[1]-C[e.b][1])>420)bloq(q[0],q[1],1);novas.push(e)}
const mal=ED.filter(e=>falhas.some(f=>f[0]==e.a&&f[1]==e.b)||e.km>1.72*e.d/48&&!(e.furou>4));if(!mal.length)break;for(const e of mal){e.furou=(e.furou||0)+1;ED.splice(ED.indexOf(e),1);ED.unshift(e)}if(vez==39)console.log('desistiu')}
console.log('falhas',falhas);
// angulos de saida em cada cidade
const S={};const dir=(c,p)=>Math.atan2(p[0]-c[0],-(p[1]-c[1]));for(const v of velhas)for(const[k,Q]of[[v.a,v.Q],[v.b,v.Q.slice().reverse()]])(S[k]??=[]).push({f:1,a:dir(C[k],Q[0])});
for(const e of novas)for(const[k,Q,l]of[[e.a,e.Q,'aa'],[e.b,e.Q.slice().reverse(),'ab']]){const p=Q.find(q=>Math.hypot(q[0]-C[k][0],q[1]-C[k][1])>470)||Q[Q.length>>1];const o={a:dir(C[k],p),e,l};o.a0=o.a;(S[k]??=[]).push(o)}
const volta=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI};
const apert=[];for(const k in S){const L=S[k];if(!L.some(x=>!x.f))continue;const alvo=Math.min(1.15,6.283/L.length*.93);for(let n=0;n<4000;n++)for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const d=volta(L[i].a-L[j].a),f=alvo-Math.abs(d);if(f>0){const s=d>=0?1:-1,m=Math.min(f,.02);if(!L[i].f)L[i].a+=s*m*(L[j].f?1:.5);if(!L[j].f)L[j].a-=s*m*(L[i].f?1:.5)}}let m=9;for(let i=0;i<L.length;i++)for(let j=0;j<i;j++)m=Math.min(m,Math.abs(volta(L[i].a-L[j].a)));let g=0;for(const x of L)if(!x.f){x.e[x.l]=x.a;g=Math.max(g,Math.abs(volta(x.a-x.a0)))}if(m<.85||g>.9)apert.push([k,L.length,(m*57.3).toFixed(0),'giro',(g*57.3).toFixed(0)])}
console.log('apertadas',apert.map(x=>x.join(' ')).join(' | '));
const sai=(c,a,r)=>[c[0]+Math.sin(a)*r,c[1]-Math.cos(a)*r];
for(const e of novas){const A=C[e.a],Z=C[e.b]; let melhor=null;const Q0=e.Q;for(const ra of[560,760,980,1250])for(const rb of[560,760,980,1250]){if(ra+rb>e.d*.8&&ra+rb>1120)continue;const I=Q0.filter(q=>Math.hypot(q[0]-A[0],q[1]-A[1])>ra&&Math.hypot(q[0]-Z[0],q[1]-Z[1])>rb);const ca=[58,98,138,178,218,258,298].map(r=>sai(A,e.aa,r)),cb=[298,258,218,178,138,98,58].map(r=>sai(Z,e.ab,r));
 const ponta=ca.length;let Q=passo([...ca,...I,...cb],32);const s=4;const ini=Q.slice(0,5),fim=Q.slice(-5);Q=liso(Q,s);for(let i=0;i<5;i++){const t=i/5;Q[i]=[ini[i][0]*(1-t)+Q[i][0]*t,ini[i][1]*(1-t)+Q[i][1]*t];const j=Q.length-1-i;Q[j]=[fim[4-i][0]*(1-t)+Q[j][0]*t,fim[4-i][1]*(1-t)+Q[j][1]*t]}e.Q=passo(Q,32);
 const curv=()=>{let mx=0;for(let i=1;i<e.Q.length-1;i++){const a=Math.atan2(e.Q[i][0]-e.Q[i-1][0],e.Q[i][1]-e.Q[i-1][1]),b=Math.atan2(e.Q[i+1][0]-e.Q[i][0],e.Q[i+1][1]-e.Q[i][1]);mx=Math.max(mx,Math.abs(volta(b-a))/32)}return mx};e.cv=curv();for(let v=0;v<8&&e.cv>.0108;v++){const n=e.Q.length,q=liso(e.Q,4);e.Q=passo(e.Q.map((p,i)=>i<9||i>n-10?p:q[i]),32);e.cv=curv()}if(!melhor||e.cv<melhor[0]-1e-4)melhor=[e.cv,e.Q];if(melhor[0]<.0115)break}e.cv=melhor[0];e.Q=melhor[1]}
// confere cruzamentos e estradas coladas
const todas=[...velhas.map(v=>({...v,v:1})),...novas],G=new Map();todas.forEach((e,n)=>e.Q.forEach((p,i)=>{const k=Math.floor(p[0]/100)*1e5+Math.floor(p[1]/100);let l=G.get(k);l||G.set(k,l=[]);l.push(n,i)}));
const ruim={};todas.forEach((e,n)=>{if(e.v)return;e.Q.forEach((p,i)=>{const a=Math.floor(p[0]/100),b=Math.floor(p[1]/100);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const l=G.get((a+u)*1e5+b+v);if(l)for(let k=0;k<l.length;k+=2){const m=l[k],j=l[k+1],f=todas[m],q=f.Q[j],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(m==n?Math.abs(i-j)<9:0)continue;if(d>90)continue;const com=[e.a,e.b].filter(c=>c==f.a||c==f.b);if(m!=n&&com.some(c=>Math.hypot(p[0]-C[c][0],p[1]-C[c][1])<270))continue;const K=[e.a+'-'+e.b,f.a+'-'+f.b].join(' x ');ruim[K]=Math.min(ruim[K]??99,d)}}for(const c in C)if(c!=e.a&&c!=e.b&&Math.hypot(p[0]-C[c][0],p[1]-C[c][1])<420)ruim[e.a+'-'+e.b+' na cidade '+c]=1})});
console.log('coladas',ruim);console.log('curva forte',novas.filter(e=>e.cv>.0115).map(e=>e.a+'-'+e.b+' '+e.cv.toFixed(4)).join(', '));
let marp={};for(const e of novas){let n=0;for(const q of e.Q){const[i,j]=cel(...q);if(terra[j*W+i]>10)n++}if(n>6)marp[e.a+'-'+e.b]=n*32|0;const r=e.km/(e.d/48);if(r>1.75)console.log('volta grande',e.a,e.b,e.km|0,'reta',e.d/48|0)}console.log('sobre o mar (m)',marp);
console.log('total km',novas.reduce((s,e)=>s+e.km,0)|0,'pontos',novas.reduce((s,e)=>s+e.Q.length,0));
fs.writeFileSync('tr.json',JSON.stringify(novas.map(e=>({a:e.a,b:e.b,t:e.t,n:e.n,km:Math.max(8,Math.round(e.km)),Q:e.Q.map(q=>[+q[0].toFixed(2),+q[1].toFixed(2)])}))));
