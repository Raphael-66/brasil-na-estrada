/* Lugares da beira da estrada: posto completo, posto da Polícia Rodoviária, radar e a viatura.
   Nos modelos, x cresce para longe da estrada e z para trás de quem vem por aquele lado. */
/* põe um modelo dentro de outro, virado e deslocado */
const leva=(F,f,x,z,a=0,y=0)=>{const A=new Forja(F.R()*1e4|0);f(A);const c=Math.cos(a),s=Math.sin(a);for(const m in A.g){const B=A.g[m],D=F.b(m);for(let i=0;i<B.p.length;i+=3){D.p.push(B.p[i]*c+B.p[i+2]*s+x,B.p[i+1]+y,-B.p[i]*s+B.p[i+2]*c+z);D.n.push(B.n[i]*c+B.n[i+2]*s,B.n[i+1],-B.n[i]*s+B.n[i+2]*c)}D.c.push(...B.c)}};
const gente=(F,x,z,a,o={})=>leva(F,f=>{const ca=o.camisa||'#d8402f',cl=o.calca||'#2f3a4a',pe=o.pele||['#8a5a3c','#c68a5e','#5f3b27','#e0ab82'][F.R()*4|0],h=o.senta?-.42:0;
 for(const s of[-1,1]){if(o.senta){f.box('fosco',cl,.16,.16,.46,[s*.1,.48,-.2]);f.box('fosco',cl,.14,.46,.15,[s*.1,.24,-.4])}else f.box('fosco',cl,.17,.82,.19,[s*.1,.43,0]);f.box('fosco','#1d1a18',.16,.09,.28,[s*.1,.05,o.senta?-.44:-.04]);
  const b=o.braco&&s>0;f.box('fosco',ca,.12,.34,.14,[s*.28,1.27+h+(b?.06:0),b?-.14:0],b?[1.2,0,0]:[0,0,s*.1]);f.box('fosco',pe,.1,.32,.11,[s*.3,b?1.36+h:.98+h,b?-.42:-.02],b?[1.45,0,0]:[0,0,s*.06])}
 f.casco('fosco',ca,[[-.13,.19,.82+h,1.2+h,.22,1.45+h],[.13,.19,.82+h,1.2+h,.22,1.45+h]]);f.cil('fosco',pe,.06,.06,.12,[0,1.49+h,0],null,6);f.bola('fosco',pe,[.125,.15,.14],[0,1.64+h,0],1);f.bola('fosco',o.bone||'#1f1713',[.135,.09,.15],[0,1.74+h,.015],1);if(o.bone)f.box('fosco',o.bone,.2,.025,.16,[0,1.71+h,-.17]);if(o.colete)f.box('fosco',o.colete,.42,.08,.3,[0,1.12+h,0])},x,z,a);
/* uma folha só com todos os letreiros do lugar; cada letreiro vira um retângulo com o seu pedaço */
const folha3=(W,H,des)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const P=pincel(c.getContext('2d'));const R=des(P,c.getContext('2d')),T=Tex.tela(c);T.anisotropy=8;return{mat:new THREE.MeshStandardMaterial({map:T,roughness:.6,emissive:0xffffff,emissiveMap:T,emissiveIntensity:.32}),
 q:(r,w,h,x,y,z,ry=0)=>{const[a,b,l,k]=R[r],g=new THREE.PlaneGeometry(w,h),U=g.attributes.uv;for(let i=0;i<4;i++)U.setXY(i,(a+U.getX(i)*l)/W,1-(b+(1-U.getY(i))*k)/H);return g.rotateY(ry).translate(x,y,z)}}};
const prateleiras=(P,X,x,y,w,h)=>{const R=rng(5);P.r('#f7efdc',x,y,w,h);for(let j=0;j<4;j++){const b=y+h*(.27+j*.2);for(let i=x+8;i<x+w-16;){const l=9+R()*13,k=h*(.07+R()*.07);P.r(['#d8402f','#f4c518','#2c6fb5','#0d8a4f','#e8833a','#8a4fa8','#f4f4ee'][R()*7|0],i,b-k,l,k);i+=l+2}P.r('#a88a5c',x+4,b,w-8,5)}for(let i=1;i<5;i++)P.r('#59656b',x+w/5*i-3,y,6,h);X.strokeStyle='#59656b';X.lineWidth=8;X.strokeRect(x+4,y+4,w-8,h-8)};
const POSTOS=[['POSTO BRASIL','#0d8a4f','#f4c518'],['POSTO ESTRELA','#b8281f','#ffffff'],['AUTO POSTO IPÊ','#1b4f9c','#f4c518']];
const LUGARES={
posto(F,mu,v){const fo=v>2?FORA[v-3]:'',[nome,c1,c2]=fo?[{GY:'SERVICE STATION',SR:'BENZINESTATION',GF:'STATION SERVICE'}[fo]||'ESTACIÓN DEL SUR',...[['#1b4f9c','#ffffff'],['#b8281f','#f4c518'],['#0d6e7a','#ffffff']][v%3]]:POSTOS[v],br='#f4f1e8';
 const A=folha3(1024,1024,(P,X)=>{P.r(c1,0,0,1024,120);P.t('#fff',nome,512,64,84);P.r('#2c6fb5',0,124,1024,92);P.t('#fff','CONVENIÊNCIA E LANCHONETE',512,172,56);P.r('#2a2f33',0,220,512,92);P.t('#f4c518','BORRACHARIA',256,268,60);P.r('#f4f1e8',516,220,508,92);P.t('#1b4f9c','BANHEIRO  E  BANHO',770,268,44);
   P.r(c1,0,320,320,700);P.r('#fff',14,334,292,118);P.t(c1,fo?PAIS[fo].n.split(' ')[0].toUpperCase():nome.split(' ')[0]=='AUTO'?'IPÊ':nome.split(' ')[1],160,396,62);let y=470;for(const[n,p]of[['GASOLINA',(v>2?PAIS[FORA[v-3]].gas:GAS).toFixed(2)],['ETANOL','4,29'],['DIESEL','5,79'],['GNV','4,90']]){P.r('#14181a',14,y,292,126);P.t('#fff',n,160,y+30,34);P.t('#ffcf33',String(p).replace('.',','),160,y+84,62);y+=134}
   prateleiras(P,X,330,320,690,320);
   P.r('#1f3b52',330,650,230,370);P.r('#dff3ff',342,662,206,346);for(let j=0;j<5;j++)for(let i=0;i<8;i++)P.r(['#d8402f','#0d8a4f','#f4c518','#7a3b1c','#2c6fb5'][(i*3+j)%5],348+i*25,676+j*66,17,46);
   P.r('#3b2a1c',570,650,220,370);P.t('#f4c518','CARDÁPIO',680,690,36);[['Café','4'],['Pão de queijo','6'],['Pastel','9'],['Coxinha','8'],['Prato feito','24'],['Suco','7']].forEach(([n,p],i)=>{P.t('#fff',n,655,742+i*46,24);P.t('#ffcf33',p,760,742+i*46,26)});
   P.r('#f4c518',800,650,220,180);P.t('#17130a','ÓLEO',910,705,54);P.t('#17130a','E FILTRO',910,775,40);P.r('#fff',800,840,220,180);P.t('#b8281f','GELO',910,900,60);P.t('#2c6fb5','E GÁS',910,970,50);
   return{nome:[0,0,1024,120],loja:[0,124,1024,92],borra:[0,220,512,92],banho:[516,220,508,92],totem:[0,320,320,700],vitrine:[330,320,690,320],bebida:[330,650,230,370],menu:[570,650,220,370],oleo:[800,650,220,180],gelo:[800,840,220,180]}});
 const L=[],q=(...a)=>L.push(A.q(...a)),E=-Math.PI/2;
 /* cobertura das bombas */
 for(const x of[-3.5,3.5])for(const z of[-7,7]){F.box('fosco','#e6e3da',.42,5,.42,[x,2.5,z]);F.box('fosco',c2,.5,1,.5,[x,.5,z]);F.box('fosco','#23272a',.52,.22,.52,[x,.62,z])}
 F.box('fosco',c1,11,1.1,19,[0,5.4,0]);F.box('fosco',c2,11.14,.2,19.14,[0,4.92,0]);F.box('fosco','#f6f4ec',10.6,.1,18.6,[0,4.78,0]);for(const z of[-6,-2,2,6])for(const x of[-2.6,2.6])F.box('luzF','#fff1cf',1.1,.05,1.1,[x,4.71,z]);
 q('nome',9,1.05,0,5.42,9.54);q('nome',9,1.05,0,5.42,-9.54,Math.PI);q('nome',9,1.05,-5.54,5.42,0,E);
 /* bombas com mostrador, bicos e mangueiras */
 for(const z of[-5,5]){F.box('fosco','#d6d1c5',1.5,.2,5,[0,.1,z]);for(const s of[-1,1])F.cil('fosco',c2,.07,.07,.9,[0,.6,z+s*2.3],null,8);for(const s of[-1.05,1.05]){F.box('fosco',br,.75,1.9,.95,[0,1.15,z+s]);F.box('fosco',c1,.79,.36,.99,[0,2.02,z+s]);F.box('fosco','#3a4046',.79,.3,.99,[0,.36,z+s]);for(const l of[-1,1]){F.box('luz','#bfe8ff',.03,.34,.6,[l*.385,1.62,z+s]);for(const[k,c]of[[-.28,'#d8402f'],[0,'#f4c518'],[.28,'#2f9a57']]){F.box('fosco',c,.1,.2,.12,[l*.42,1.16,z+s+k]);F.box('borracha','#17191b',.05,.6,.05,[l*.45,.82,z+s+k],[0,0,l*.14])}}}
  F.box('fosco','#c0392b',.24,.5,.2,[0,.48,z+.02]);F.cil('fosco','#2f6a94',.16,.14,.5,[0,.45,z-.34],null,8)}
 /* loja */
 F.box('parede','#f2eee2',7,3.9,15,[17,1.95,0]);F.box('fosco','#2c6fb5',7.3,.95,15.3,[17,4.1,0]);F.box('fosco','#e6e1d4',6.6,.1,14.6,[17,4.6,0]);F.box('pedra2','#a99e90',1.9,.16,15.6,[12.8,.08,0]);
 q('loja',13,.9,13.33,4.12,0,E);for(const z of[-4.9,4.9])q('vitrine',4.7,2.3,13.47,1.6,z,E);
 F.box('vidro','#22343e',.08,2.5,2.5,[13.48,1.3,0]);F.box('fosco','#e9ecec',.12,2.6,.1,[13.46,1.3,0]);for(const z of[-1.3,1.3])F.box('fosco','#e9ecec',.14,2.6,.12,[13.46,1.3,z]);F.box('fosco','#e9ecec',.14,.14,2.7,[13.46,2.65,0]);
 for(let i=0;i<15;i++)F.box('palha',i%2?'#fbfaf4':c1,1.9,.06,1,[12.6,3.22,-7+i],[0,0,.2]);q('menu',1,1.6,13.44,1.7,-1.95,E);
 q('bebida',1,1.9,12.98,1.05,7.1,E);F.box('fosco','#1f3b52',.7,2,1.06,[13.36,1,7.1]);F.box('fosco','#f2f5f6',.8,1,1.5,[13,.5,-7.1]);q('gelo',1.3,.8,12.58,.55,-7.1,E);
 for(const[x,z]of[[15.4,-4],[18.6,3]]){F.box('fosco','#cfd3d4',1.3,.8,1.1,[x,5,z]);F.cil('fosco','#3a4046',.38,.38,.06,[x,5.42,z],null,12)}F.cil('fosco','#2c6fb5',.9,.9,1.2,[19,5.2,-5.4],null,14);F.cil('fosco','#dfe3e4',.05,.05,3,[14.2,6,6.6],null,5);
 q('banho',4.4,.8,17,2.7,7.54);F.box('madeira','#2f6a94',1,2.1,.08,[15.6,1.05,7.53]);F.box('madeira','#b04a6a',1,2.1,.08,[18.4,1.05,7.53]);
 /* mesas na calçada */
 for(const[x,z,k]of[[11.6,10.6,'#f4c518'],[14.6,11.8,'#d8402f']]){F.cil('fosco','#fbfaf4',.55,.55,.05,[x,.74,z],null,12);F.cil('fosco','#dfe3e4',.05,.05,2.3,[x,1.15,z],null,6);F.cone('palha',k,1.5,.55,[x,2.45,z],null,8);for(let i=0;i<4;i++){const a=i*1.571+.5,X=x+Math.sin(a)*.95,Z=z+Math.cos(a)*.95;leva(F,f=>{f.box('fosco','#fbfaf4',.42,.05,.42,[0,.44,0]);f.box('fosco','#fbfaf4',.42,.46,.05,[0,.68,.2]);for(const s of[-1,1])for(const t of[-1,1])f.box('fosco','#e8e6de',.04,.44,.04,[s*.18,.22,t*.18])},X,Z,a)}F.cil('fosco','#8a4a1c',.05,.04,.24,[x+.2,.88,z],null,6);F.cil('fosco','#f4f4ee',.05,.04,.1,[x-.2,.81,z+.1],null,6)}
 gente(F,11.6+Math.sin(.5)*.95,10.6+Math.cos(.5)*.95,.5,{senta:1,camisa:'#3f7fb8'});gente(F,11.6-Math.sin(.5)*.95,10.6-Math.cos(.5)*.95,.5+Math.PI,{senta:1,camisa:'#e8833a',bone:'#2f6a3a'});
 /* borracharia aberta, com pilhas de pneu */
 F.box('parede','#d9cdb4',.2,3.5,8,[19.6,1.75,20]);for(const s of[-1,1])F.box('parede','#d9cdb4',6.4,3.5,.2,[16.4,1.75,20+s*4]);F.box('telha','#9a5a3a',7.4,.14,8.8,[16.2,3.65,20],[0,0,-.07]);F.box('fosco','#2a2f33',.2,.9,8.4,[13,3.35,20]);q('borra',5,.86,12.88,3.36,20,E);
 const pn=(x,y,z,d)=>F.add('borracha',new THREE.TorusGeometry(.3,.13,6,12),'#202224',[x,y,z],d?[0,d,0]:[1.571,0,0]);for(const[x,z,n]of[[13.3,17,5],[13.3,23.2,4],[14.1,23.2,3],[18.6,17.4,6],[18.6,18.3,5]])for(let i=0;i<n;i++)pn(x+(i%2)*.05,.14+i*.25,z);pn(12.9,.44,18.4,1.2);F.box('madeira','#8a6238',.9,.9,2.4,[18.8,.45,21.6]);F.box('fosco','#c0392b',.9,.7,.5,[18.7,1.25,21.2]);F.cil('fosco','#c0392b',.35,.35,1.3,[17,.6,22.9],[0,0,1.571],12);gente(F,15.2,19.4,1.2,{camisa:'#2c4a6a',calca:'#2c4a6a',bone:'#d8402f'});
 F.box('fosco','#d8402f',.4,1.3,.4,[11.4,.65,16.6]);F.cil('fosco','#dfe3e4',.16,.16,.06,[11.2,1.1,16.6],[0,0,1.571],12);q('oleo',1.1,.9,11.18,2,15.2,E);F.box('fosco','#8a8f90',.08,2.4,.08,[11.26,1.2,15.2]);
 /* totem de preços perto da pista */
 F.box('fosco','#3a4046',2.9,.4,1,[-7.4,.2,-26]);F.box('fosco',c1,2.5,6.3,.5,[-7.4,3.4,-26]);q('totem',2.4,5.25,-7.4,3.7,-25.74);q('totem',2.4,5.25,-7.4,3.7,-26.26,Math.PI);
 /* movimento: carros, caminhão e gente */
 leva(F,f=>VEIC[['carroB','carroC','carroA'][v%3]](f),2.7,5,0);leva(F,f=>VEIC.picape(f,['#e9e4da','#3a4046','#c9382f'][v]),10.4,-3.2,E);leva(F,f=>VEIC[v==1?'carroA':'minivan'](f,['#7d8f96','#c3c9cd','#2f6a94'][v]),10.4,3.2,E);leva(F,f=>VEIC.caminhao(f,['#d9822b','#3f7fb8','#b8281f'][v]),17,-24,v==2?Math.PI:0);
 gente(F,1.35,6.2,E*-1,{camisa:c1,calca:'#23272a',bone:c2,braco:1});gente(F,-1.6,-3.2,E,{camisa:c1,calca:'#23272a',bone:c2});gente(F,12.2,-1.5,2.3,{camisa:'#f4f1e8'});gente(F,12.5,.9,-.9,{camisa:'#8a4fa8',calca:'#3a3f6a'});gente(F,14.8,-21,.4,{camisa:'#e9d9a8',bone:'#3a2a1c',calca:'#41586a'});
 /* canteiro, lixeiras, postes de luz */
 for(const z of[-19,13.5]){F.box('pedra2','#b5aa9c',1.6,.34,5,[-7.6,.17,z]);F.box('fosco','#5b4030',1.3,.1,4.7,[-7.6,.34,z]);for(let i=0;i<5;i++){F.bola('folha',['#4f8a3c','#6aa648','#3f7a35'][i%3],[.48,.42,.48],[-7.6,.66,z-1.9+i*.95],1,null,null,.2);if(i%2)F.bola('folha',['#f05a6a','#ffd23a'][i>>1&1],.16,[-7.9,1,z-1.9+i*.95],0)}}
 for(const[x,z,k]of[[11.9,-8.4,'#2f9a57'],[11.9,-9.1,'#d8402f'],[5.1,0,'#3a4046']])F.cil('fosco',k,.26,.22,.85,[x,.43,z],null,10);for(const z of[-33,31]){F.cil('fosco','#aab0b2',.09,.14,7.4,[7,3.7,z],null,7);for(const s of[-1,1]){F.box('fosco','#8a8f90',1,.14,.4,[7+s*.8,7.35,z]);F.box('luzF','#fff1cf',.8,.03,.3,[7+s*.8,7.27,z])}}
 for(const[x,z]of[[10.2,24.4],[10.6,25.2],[12,-16]]){F.cone('fosco','#f0641e',.2,.66,[x,.36,z],null,8);F.box('fosco','#f0641e',.44,.06,.44,[x,.03,z])}
 const G=F.fim(),k='tposto'+v;this_mat(mu,k,A.mat);G[k]=mu.junta(L);return G},
/* posto da Polícia Rodoviária: prédio baixo azul e amarelo, cobertura sobre a faixa de parada, viaturas, cones e agentes */
prf(F,mu,v=0){const nomeP=['POLÍCIA RODOVIÁRIA','POLICÍA DE CARRETERAS','TRAFFIC POLICE','POLITIE','GENDARMERIE'][v]||'POLICÍA',az='#1b3f8f',am='#f6c21a',E=-Math.PI/2;
 const A=folha3(1024,256,P=>{P.r(az,0,0,1024,120);P.t('#fff',nomeP,512,50,v==1?66:72);P.r(am,0,98,1024,16);P.r('#fff',0,128,420,120);P.t('#c62f22','FISCALIZAÇÃO',210,166,46);P.t('#111','Reduza a velocidade',210,216,32);P.r('#c62f22',440,128,240,120);P.t('#fff','PARE',560,190,78);return{nome:[0,0,1024,120],aviso:[0,128,420,120],pare:[440,128,240,120]}}),L=[],q=(...a)=>L.push(A.q(...a));
 F.box('parede','#f4f4ef',8,3.3,9,[4,1.65,0]);F.box('fosco',az,8.06,.8,9.06,[4,.6,0]);F.box('fosco',am,8.08,.16,9.08,[4,1.08,0]);F.box('fosco',az,8.5,.8,9.5,[4,3.6,0]);F.box('fosco',am,8.54,.14,9.54,[4,3.2,0]);
 for(const z of[-3,3]){F.box('vidro','#22343e',.08,1.2,2,[-.02,2,z]);F.box('fosco','#fbfaf4',.12,1.2,.08,[-.04,2,z])}F.box('vidro','#22343e',.08,2.2,1.3,[-.02,1.15,0]);for(const s of[-1,1])F.box('luz','#ffe2a8',2.6,1,.08,[4,2,s*4.52]);
 /* cobertura sobre a faixa de parada */
 for(const z of[-3.6,3.6])for(const x of[-6.6,-.9])F.box('fosco','#dfe3e4',.3,4.5,.3,[x,2.25,z]);F.box('fosco',az,7.4,.7,9.6,[-3.9,4.75,0]);F.box('fosco',am,7.46,.14,9.66,[-3.9,4.38,0]);for(const z of[-2.4,2.4])F.box('luzF','#fff1cf',1.4,.05,.9,[-3.9,4.3,z]);
 q('nome',7,.7,-3.9,4.78,4.84);q('nome',7,.7,-3.9,4.78,-4.84,Math.PI);q('nome',8,.72,-.28,3.62,0,E);
 /* viaturas, agentes, cones e placas */
 leva(F,VEIC.viatura,-1.5,-15,0);leva(F,VEIC.viatura,2.6,-15,0);const fa={camisa:'#243a66',calca:'#1f2c44',bone:'#1b3f8f',colete:am};gente(F,-7.2,2.4,0,{...fa,braco:1});gente(F,-5.9,-5.6,.5,fa);gente(F,-2.4,-11.4,2.4,fa);
 for(const z of[-19,-16,-13,-10,-7,9,12,15,18,21]){F.cone('fosco','#f0641e',.22,.74,[-7.9,.4,z],null,8);F.cil('fosco','#fff',.12,.15,.14,[-7.9,.44,z],null,8);F.box('fosco','#f0641e',.48,.06,.48,[-7.9,.03,z])}
 for(const x of[-5,-2.4])F.box('fosco','#8a8f90',.07,1.5,.07,[x,.75,24]);q('aviso',3,.9,-3.7,1.5,24.06);F.box('fosco','#8a8f90',.07,1.6,.07,[-7.3,.8,5.2]);q('pare',1.1,.6,-7.3,1.7,5.26);
 F.cil('fosco','#dfe3e4',.05,.08,7.6,[-.5,3.8,9],null,6);F.box('palha','#0d8a4f',.03,1.2,1.8,[-.5,6.9,9.95]);F.add('palha',G3.box,'#f6c21a',[-.5,6.9,9.95],[.785,0,0],[.04,.8,.8]);F.bola('fosco','#1b3f8f',[.04,.26,.26],[-.5,6.9,9.95],1);
 F.cil('fosco','#c0392b',.06,.12,10,[7,8,-3],null,5);for(const y of[9,11])F.box('fosco','#dfe3e4',1.5,.04,.04,[7,y,-3]);F.box('fosco','#cfd3d4',1.2,.7,1,[5,4.3,2]);
 const G=F.fim();this_mat(mu,'tprf'+v,A.mat);G['tprf'+v]=mu.junta(L);return G},
/* praça de pedágio: ilhas, cabines com atendente, cobertura sobre a pista toda e a faixa da tag separada. Cada sentido é o mesmo desenho, girado */
praca(F,mu,v){const X0=v?[3.7,9,14.3,19.8]:[3.7,9,14.5],X=X0.at(-1)+3.3,n=X0.length-1,vd='#0b7a45',am='#f6c21a',az='#1f5fc4',E=Math.PI/2;
 const A=folha3(1024,512,P=>{P.r(vd,0,0,1024,130);P.t('#fff','PEDÁGIO',512,70,112);P.r(vd,0,140,300,150);P.t('#fff','CABINE',150,190,66);P.p('#fff',110,232,190,232,150,280);P.r(az,310,140,300,150);P.t('#fff','TAG',460,188,84);P.p('#fff',420,236,500,236,460,284);P.r('#fbfaf4',620,140,400,150);P.t('#c62f22','PARE',820,188,72);P.t('#111','e pague aqui',820,256,48);P.r(az,0,300,1024,100);P.t('#fff','SÓ COM TAG, SEM PARAR',512,354,72);P.r('#fbfaf4',0,410,600,100);P.t(vd,'ADMINISTRAÇÃO',300,464,62);return{ped:[0,0,1024,130],cab:[0,140,300,150],tag:[310,140,300,150],pare:[620,140,400,150],so:[0,300,1024,100],adm:[0,410,600,100]}}),L=[],q=(...a)=>L.push(A.q(...a));
 const lado=(F,s)=>{const Q=(k,w,h,x,y,z,r=0)=>q(k,w,h,x*s,y,z*s,r+(s<0?Math.PI:0));
  for(let i=0;i<=n;i++){const c=X0[i],x=i?c-2.65:.45,t=i==n,w=i?1.4:.9;F.box('pedra2','#c9c4b8',w,.24,14,[x,.12,0]);for(const z of[6.2,6.8])F.box('fosco',z>6.5?'#17130a':am,w+.02,.5,.5,[x,.3,z]);for(const z of[4.6,5.5]){F.cil('fosco',am,.09,.09,1,[x,.7,z],null,8);F.cil('fosco','#17130a',.095,.095,.2,[x,.85,z],null,8)}
   if(!t){F.box('fosco','#fbfaf4',1.15,1.05,2.3,[x,.75,0]);F.box('fosco',vd,1.18,.28,2.34,[x,1.02,0]);for(const a of[-.53,.53])for(const z of[-1.1,1.1])F.box('fosco','#e9e6dd',.08,1.25,.08,[x+a,1.85,z]);for(const z of[-1.1,1.1])F.box('vidro','#9fc4d2',1,1.15,.03,[x,1.85,z]);F.box('fosco','#fbfaf4',1.35,.16,2.6,[x,2.53,0]);F.box('luz','#ffe9b8',1.02,.04,2,[x,2.43,0]);gente(F,x,.1,E,{camisa:['#2c6fb5','#0b7a45','#d8742c'][i%3],calca:'#23272a',braco:i%2});F.box('fosco','#3a4046',.3,.5,.3,[x+.45,1.3,-1.6]);F.box('fosco','#3a4046',.1,1.1,.1,[x+.45,.75,-1.6]);Q('pare',1.35,.5,x,1.5,4.65)}
   else{F.box('fosco','#3a4046',.5,1.2,.5,[x,.8,0]);F.box('fosco',az,.56,.3,.56,[x,1.2,0]);F.box('fosco',az,w,.06,9,[x,.27,0]);for(let z=-4;z<4;z+=1.3)F.box('fosco','#dfe3e4',.08,.9,.08,[x,.7,z+.4]);F.box('fosco','#dfe3e4',.06,.14,8.4,[x,1.05,0]);F.box('fosco','#e9e6dd',.35,.18,.5,[c,4.75,1.4]);F.box('fosco','#8a8f90',.06,.5,.06,[c,5,1.4])}
   F.box('fosco','#e0641e',.5,1,.5,[c-1.85-.15,.62,-3.5]);if(i)F.cil('fosco','#dfe3e4',.16,.18,7.4,[x,3.9,-5.6],null,10);if(i)F.cil('fosco','#dfe3e4',.16,.18,7.4,[x,3.9,3.4],null,10);
   Q(t?'tag':'cab',3,1.5,c,8.4,6.12);F.box('luzF','#fff1cf',1.5,.05,.6,[c,7.48,-1.5])}
  const xe=X0[n]+2.9;F.box('pedra2','#c9c4b8',.6,.24,14,[xe,.12,0]);for(const z of[-5.6,3.4])F.cil('fosco','#dfe3e4',.16,.18,7.4,[xe,3.9,z],null,10);F.box('fosco',am,.12,.35,13,[xe,.75,0]);for(const z of[-6,-3,0,3,6])F.box('fosco','#8a8f90',.1,.7,.1,[xe,.45,z]);
  Q('ped',11,1.4,X*.5,10,5.9);F.box('fosco','#0b7a45',11.1,1.5,.2,[X*.5,10,5.78])};
 lado(F,1);leva(F,f=>lado(f,-1),0,0,Math.PI);
 /* cobertura */
 F.box('fosco','#f4f4ef',X*2+1,1.7,12,[0,8.4,0]);F.box('fosco',vd,X*2+1.08,.22,12.08,[0,7.6,0]);F.box('fosco',am,X*2+1.08,.12,12.08,[0,9.22,0]);
 /* administração, do lado de fora */
 const bx=X+6.5;F.box('parede','#f4f4ef',5,3.2,8,[bx,1.6,0]);F.box('fosco',vd,5.4,.5,8.4,[bx,3.35,0]);F.box('fosco',vd,5.05,.5,8.05,[bx,.4,0]);for(const z of[-2.6,2.6])F.box('vidro','#22343e',.08,1.1,1.8,[bx-2.5,1.9,z]);F.box('vidro','#22343e',.08,2.1,1.1,[bx-2.5,1.1,0]);F.box('luz','#ffe2a8',2.2,.9,.08,[bx,2,4.02]);q('adm',4.2,.7,bx-2.56,2.95,0,-E);leva(F,VEIC.carroA,bx+.4,8,E);
 const G=F.fim(),k='tpraca'+v;this_mat(mu,k,A.mat);G[k]=mu.junta(L);return G},
/* agente da viatura de plantão no pedágio, com cones em volta */
guarda(F){gente(F,-.9,-.4,0,{camisa:'#243a66',calca:'#1f2c44',bone:'#1b3f8f',colete:'#f6c21a',braco:1});for(const[x,z]of[[-2.4,1],[-2.4,-3],[-2.4,-8]]){F.cone('fosco','#f0641e',.22,.74,[x,.4,z],null,8);F.box('fosco','#f0641e',.48,.06,.48,[x,.03,z])}return F.fim()},
/* radar fixo: poste listrado e duas caixas com câmera e flash viradas para quem vem */
radar(F){for(let i=0;i<7;i++)F.box('fosco',i%2?'#17130a':'#f6c21a',.34,.34,.34,[0,.17+i*.34,0]);F.cil('fosco','#aab0b2',.09,.11,2.6,[0,3.6,0],null,8);F.box('pedra2','#a99e90',.9,.14,.9,[0,.07,0]);
 F.box('fosco','#e9ebec',.95,.75,.7,[0,3.3,0]);F.box('fosco','#f6c21a',.99,.12,.72,[0,3.68,0]);F.cil('vidro','#14202a',.2,.2,.14,[-.2,3.3,.36],[1.571,0,0],14);F.cil('fosco','#2b2f33',.26,.26,.08,[-.2,3.3,.35],[1.571,0,0],14);F.box('luzT','#ff5a3a',.2,.2,.05,[.27,3.38,.36]);F.box('fosco','#3a4046',1.5,.07,.07,[-.5,4.85,0]);F.box('fosco','#e9ebec',.5,.34,.6,[-1.2,4.72,.05]);F.cil('vidro','#14202a',.12,.12,.1,[-1.2,4.72,.38],[1.571,0,0],12);return F.fim()}};
const this_mat=(mu,k,m)=>{mu.m[k]=m};
/* viatura: sedã branco com faixas azul e amarela e giroflex que pisca */
VEIC.viatura=F=>{VEIC.carroA(F,'#f4f6f7');for(const s of[-1,1]){F.box('fosco','#1b3f8f',.03,.26,3.5,[s*.85,.6,0]);F.box('fosco','#f6c21a',.032,.07,3.5,[s*.85,.76,0])}F.box('fosco','#1b3f8f',1.1,.03,.5,[0,.985,-1.35],[.05,0,0]);F.box('fosco','#23272a',1.2,.06,.34,[0,1.49,.35]);F.box('giroV','#ff2a1a',.52,.16,.3,[-.32,1.59,.35]);F.box('giroA','#2a5cff',.52,.16,.3,[.32,1.59,.35]);F.box('fosco','#e9ebec',.12,.17,.3,[0,1.59,.35]);F.box('fosco','#23272a',1,.34,.06,[0,.52,-2.12])};
const letreiroViatura=(mu,G)=>{if(!mu.m.tviat){const A=mu.fViat=folha3(256,64,P=>{P.r('#1b3f8f',0,0,256,64);P.t('#fff','POLÍCIA',128,34,50);return{p:[0,0,256,64]}});mu.m.tviat=A.mat}const q=mu.fViat.q;G.tviat=mu.junta([q('p',1.15,.27,.875,.61,.1,Math.PI/2),q('p',1.15,.27,-.875,.61,.1,-Math.PI/2),q('p',.8,.2,0,.72,2.1)])};
