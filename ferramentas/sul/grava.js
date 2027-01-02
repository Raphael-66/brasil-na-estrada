// junta tudo em jogo/sul.js
const fs=require('fs'),{REDE,ESTADOS}=require('./car.js'),M=require('./mapa.json'),TR=require('./tr.json'),OUT=process.argv[3]||'/home/user/brasil-na-estrada/jogo/';
const GX=5184,GZ=5344,poli=s=>s.split('M').slice(1).map(q=>q.replace('Z','').split('L').map(p=>p.trim().split(/[ ,]+/).map(Number)));
const dentro=(L,x,y)=>{let c=0;for(const r of L)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c^=1}return c};
const TERRA={BR:Object.values(ESTADOS).map(poli)};for(const k in M.path)TERRA[k]=[poli(M.path[k])];
const em=(k,q)=>{const X=q[0]/518.4+220,Y=198+q[1]/534.4;return TERRA[k].some(L=>dentro(L,X,Y))};
const P={};for(const c of M.C)P[c[0]]=c[2];P.cde='PY';const pais=c=>P[c]||'BR';
// paisagem
const g=[];for(const t of M.bio.split(','))for(let i=0;i<(+t.slice(1)||1);i++)g.push(M.bn[t.charCodeAt(0)-97]);const bio=q=>{const i=Math.floor((q[0]/GX-52.5+82.2)/.2),j=Math.floor((13.1-(-q[1]/GZ-14))/.2);return g[j*244+i]};
const T=Object.fromEntries(fs.readFileSync('cidades.txt','utf8').trim().split('\n').map(l=>{const a=l.split('|');return[a[0],a.slice(1)]}));
const CC=M.C.map(c=>[c[0],c[1],c[2],+c[3],+c[4],+c[5],...T[c[0]]]),by=[],E=[];
for(const e of TR){const Q=e.Q.map(q=>[Math.round(q[0]*4),Math.round(q[1]*4)]),d=(i,k)=>Q[i][k]-Q[i-1][k];for(let i=2;i<Q.length;i++)for(const k of[0,1]){const v=d(i,k)-d(i-1,k);if(v<-128||v>127)throw e.a+e.b+' '+v;by.push(v&255)}
 const B=[];for(let i=0;i<e.Q.length;i+=6){const b=bio(e.Q[i]);if(B.at(-1)!=b&&!B.includes(b))B.push(b)}const pa=pais(e.a),pb=pais(e.b);let f=0;if(pa!=pb){const n=e.Q.length,A=e.Q.map(q=>em(pa,q)?1:0),Z=e.Q.map(q=>em(pb,q)?1:0);let s=Z.reduce((x,y)=>x+y,0),m=-1,l=[];for(let i=0;i<=n;i++){if(s>m){m=s;l=[i]}else if(s==m)l.push(i);if(i<n)s+=A[i]-Z[i]}f=+(l[l.length>>1]/n).toFixed(4);console.log(e.a,e.b,pa,pb,'divisa',f,'km',e.km)}
 E.push([e.a,e.b,e.km,e.n,{s:'simples',d:'dupla',t:'terra'}[e.t],B,[Q.length,Q[0][0],Q[0][1],d(1,0),d(1,1)],f])}
const RI=M.rios;
fs.writeFileSync(OUT+'sul.js',`/* América do Sul: cidades, estradas, contorno dos países e paisagens. Gerado por ferramentas/sul (Natural Earth, domínio público, e relevo Terrain Tiles).
   Carrega depois de rede.js e relevo.js: só acrescenta ao mapa, sem mexer no que já existia no Brasil. */
/* id, nome, país, lon, lat, população aproximada, paisagem, prato, lugar, curiosidade, carga típica */
const SUL=${JSON.stringify(CC)};
/* contorno de cada país nas unidades do mapa (ver ESTADOS) */
const PAISES=${JSON.stringify(M.path)};
/* paisagem do continente em quadrados de 0,2 grau: canto noroeste em -82,2 / 13,1 */
const GRADE={lon:-82.2,lat:13.1,w:244,h:348};REDE.bn=${JSON.stringify(M.bn)};REDE.bio='${M.bio}';
for(const r of ${JSON.stringify(RI)})RIOS.push(r);
for(const[id,n,p,lon,lat,pop,b]of SUL)REDE.c.push([id,n,p,pop,(lon+52.5)*5184,-(lat+14)*5344,b]);
/* o último número é a fração do caminho onde fica a divisa entre os países */
for(const e of ${JSON.stringify(E)})REDE.e.push(e);
REDE.p=btoa(atob(REDE.p)+atob('${Buffer.from(by).toString('base64')}'));
`);console.log('sul.js',(fs.statSync(OUT+'sul.js').size/1024|0)+' KB',E.length,'estradas')
