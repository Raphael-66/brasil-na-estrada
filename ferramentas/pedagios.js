/* Gera jogo/pedagios.js: encaixa as praças reais (base aberta do Sem Parar, CC BY 4.0, feita com dados da ANTT e da ARTESP)
   nas estradas do jogo. Uso: node ferramentas/pedagios.js caminho/pracas-de-pedagio.csv */
const fs=require('fs'),p=__dirname+'/../jogo/';const src=['mapa-dados.js','rede.js','relevo.js','sul.js','fronteira.js','paises.js','dados.js','pecas.js','arte.js','pontos.js','brasil.js'].map(f=>fs.readFileSync(p+f,'utf8')).join('\n');globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true})})};
(0,eval)('var PRACAS=[];'+src+';globalThis.BR=Brasil');const b=new BR(),U=5250/111,LONGE=2200;
const L=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').slice(1).map(l=>l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map(x=>x.replace(/,$/,'').replace(/^"|"$/g,'')));
const COD={'Rodovia dos Imigrantes':['SP-160','SP-150'],'Rodovia dos Bandeirantes':['SP-348']},C=[];
for(const r of L){const lat=+r[13],lon=+r[14],rod=r[3];if(!lat)continue;const[x,z]=b.XZ(lon,lat);let I=null,Q=null;for(const v of b.vias){if(v.tipo=='terra')continue;const ig=[...v.rota.via.matchAll(/[A-Z]{2,3}-\d{3}/g)].map(m=>m[0]).concat(COD[v.rota.via]||[]).includes(rod);for(let i=0;i<v.nC;i++){const o={d:Math.hypot(v.C[i*2]-x,v.C[i*2+1]-z)/U,v,s:i/(v.nC-1)*v.L};if(ig&&(!I||o.d<I.d))I=o;if(!Q||o.d<Q.d)Q=o}}
 const m=I&&I.d<36?{...I,ig:1}:Q.d<7?Q:null;if(m)C.push({...m,n:r[5],rod})}
/* primeiro as que são mesmo daquela rodovia e caem mais perto; perto demais de outra, da cidade ou numa estrada curta, fica de fora */
C.sort((a,b)=>(b.ig||0)-(a.ig||0)||a.d-b.d);const S=[];for(const c of C){const v=c.v,a=v.m0+720,z=v.L-v.m1-760;if(z<a)continue;c.s=Math.max(a,Math.min(z,c.s));if(S.some(o=>o.v==v&&Math.abs(o.s-c.s)<LONGE))continue;S.push(c)}
const h=s=>{let n=7;for(const c of s)n=(n*31+c.charCodeAt(0))>>>0;return n};S.sort((a,b)=>a.v.id-b.v.id||a.s-b.s);
fs.writeFileSync(p+'pedagios.js',`/* praças de pedágio: cidade de um lado, cidade do outro, posição na estrada (0 a 1), município, tarifa de carro (inventada).\n   Lugares reais da base aberta do Sem Parar (github.com/Sem-Parar/sem-parar-pedagios, CC BY 4.0), feita com dados da ANTT e da ARTESP.\n   Gerado por ferramentas/pedagios.js */\nconst PRACAS=[\n${S.map(c=>JSON.stringify([c.v.a,c.v.b,+(c.s/c.v.L).toFixed(4),c.n,/Imigrantes/.test(c.v.rota.via)?38:9+h(c.n)%9])).join(',\n')}];\n`);
console.log('praças na base',L.length,'casadas',C.length,'no jogo',S.length,'em',new Set(S.map(c=>c.v)).size,'estradas');
