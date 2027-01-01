/* Peças: cada veículo tem o seu motor e o seu catálogo; algumas peças servem em mais de um.
   Estado de um carro: pc = {encaixe: [id da peça, conserto de 0 a 100]}. Sem desenho e sem tela aqui. */
const ENCAIXE={
f:{n:'Frente',g:'lat',d:'Para-choque, capô e grade. Protege o que está atrás dela.'},
t:{n:'Traseira',g:'lat',d:'Tampa e para-choque de trás.'},
e:{n:'Lado esquerdo',g:'lat',d:'Portas e para-lamas da esquerda.'},
d:{n:'Lado direito',g:'lat',d:'Portas e para-lamas da direita.'},
vid:{n:'Para-brisa',g:'lat',d:'Trincado, incomoda os passageiros.'},
far:{n:'Faróis',g:'lat',d:'Quebrados, a noite fica escura.'},
ch:{n:'Chassi',g:'lat',d:'O esqueleto do carro. Só alinha, não troca: se chegar a zero, é perda total.'},
mot:{n:'Motor',g:'mec',d:'Força e velocidade. Se chegar a zero, o carro para.'},
rad:{n:'Radiador',g:'mec',d:'Segura a temperatura. Furado, o motor ferve e se estraga.'},
cam:{n:'Câmbio',g:'mec',d:'Troca de marchas. Ruim, demora e tranca.'},
fre:{n:'Freios',g:'mec',d:'Quanto pior, mais longe o carro para.'},
sus:{n:'Suspensão',g:'mec',d:'Torta, o carro puxa para um lado.'},
pne:{n:'Pneus',g:'mec',d:'Carecas, escorregam na chuva.'},
bat:{n:'Bateria',g:'mec',d:'Fraca, apaga os faróis.'},
esc:{n:'Escape',g:'mec',d:'Furado, gasta mais e faz barulho.'},
tan:{n:'Tanque',g:'mec',d:'Furado, vaza combustível.'},
bag:{n:'Bagageiro',g:'ace',d:'Mais lugar no teto.'},
rod:{n:'Rodas',g:'ace',d:'A cara do carro.'},
aer:{n:'Aerofólio',g:'ace',d:'Segura o carro em curva rápida.'}
};
const DANIFICA=Object.keys(ENCAIXE).filter(k=>ENCAIXE[k].g!='ace');
/* motor de cada veículo: tipo, onde fica e potência de fábrica */
const MOTOR={
velho:{t:'Boxer de 4 cilindros, refrigerado a ar',at:1,cv:24},besouro:{t:'Boxer de 4 cilindros, refrigerado a ar',at:1,cv:46},perua:{t:'Boxer de 4 cilindros, refrigerado a ar',at:1,cv:58},
minivan:{t:'4 cilindros em linha, refrigerado a água',at:0,cv:103},picape:{t:'4 cilindros em linha, refrigerado a água',at:0,cv:92},onca:{t:'V6 de 3 litros, refrigerado a água',at:0,cv:240},
caminhao:{t:'Diesel de 6 cilindros em linha',at:0,cv:210},boiadeiro:{t:'Diesel de 6 cilindros em linha',at:0,cv:260},onibus:{t:'Diesel de 6 cilindros, montado atrás',at:1,cv:320}
};
for(const k in LINHA)MOTOR[k]={t:{brazilia:'Boxer de 4 cilindros, refrigerado a ar',opalla:'6 cilindros em linha, refrigerado a água',mareia:'5 cilindros em linha com turbo',oniks:'3 cilindros em linha, refrigerado a água',agabe:'3 cilindros em linha, refrigerado a água',cuide:'3 cilindros em linha, refrigerado a água',railuque:'Turbodiesel de 4 cilindros',camarao:'V8 de 6 litros, refrigerado a água',mustangue:'V8 de 5 litros, refrigerado a água',porxe:'Boxer de 6 cilindros, montado atrás',mercedao:'Diesel de 6 cilindros em linha'}[k]||'4 cilindros em linha, refrigerado a água',at:LINHA[k].at||(k=='brazilia'?1:0),cv:LINHA[k].mt[1]};
const POP=['unno','goll','seuta','cuide','oniks','agabe','chevetao','fiorina','istrada'],MED=['corolao','civico','golfe','daster','renegado','mareia'],V8=['camarao','mustangue'],NOVOS=[...POP,...MED,'opalla','railuque',...V8,'porxe'],FORTE=['golfe',...V8,'porxe'];
const AR=['velho','besouro','perua','brazilia'],BES=['velho','besouro'],LIN=['minivan','picape','onca',...NOVOS],LEVE=[...AR,...LIN],CAM=['caminhao','boiadeiro','mercedao'],BASE=['minivan','picape'],PES=[...CAM,'onibus'];
const PECAS={},ORIG={};
/* s encaixe, n nome, c carros em que serve, p preço, fx efeito, o = de fábrica nestes carros */
const pç=(id,s,n,c,p,fx={},o=[])=>{PECAS[id]={s,n,c,p,fx};for(const k of o)(ORIG[k]||(ORIG[k]={}))[s]=id};
/* motores */
pç('m12','mot','Boxer 1.2 cansado',BES,380,{cv:24},['velho']);pç('m13','mot','Boxer 1.3',BES,900,{cv:46},['besouro']);pç('m15','mot','Boxer 1.5',AR,1400,{cv:58},['perua']);pç('m16','mot','Boxer 1.6',AR,2100,{cv:68});pç('m16d','mot','Boxer 1.6 de dupla carburação',AR,3600,{cv:88,kml:.9});
pç('l16','mot','1.6 de oito válvulas',[...BASE,...POP.filter(k=>k!='goll')],2200,{cv:92},['picape']);pç('l18','mot','1.8 flex',[...BASE,...POP],2900,{cv:103},['minivan']);pç('l20','mot','2.0 de dezesseis válvulas',[...BASE,...POP,...MED.filter(k=>!/golfe|mareia|renegado|civico/.test(k))],5200,{cv:140,kml:.93},['corolao','daster']);pç('l18t','mot','1.8 turbo',BASE,9200,{cv:180,kml:.84});pç('l25d','mot','2.5 turbodiesel',['picape'],11500,{cv:150,kml:1.25});
pç('v6','mot','V6 3.0',['onca'],14000,{cv:240},['onca']);pç('v6t','mot','V6 3.0 biturbo',['onca'],24000,{cv:330,kml:.85});
pç('d210','mot','Diesel 210 cv',CAM,9000,{cv:210},['caminhao']);pç('d260','mot','Diesel 260 cv',CAM,13000,{cv:260},['boiadeiro']);pç('d320','mot','Diesel turbo 320 cv',CAM,19500,{cv:320});pç('d380','mot','Diesel turbo intercooler 380 cv',CAM,29000,{cv:380,kml:.95});
pç('o320','mot','Diesel traseiro 320 cv',['onibus'],21000,{cv:320},['onibus']);pç('o380','mot','Diesel traseiro 380 cv',['onibus'],29000,{cv:380});pç('o430','mot','Diesel traseiro 430 cv',['onibus'],39000,{cv:430,kml:.94});
/* motores dos carros de paródia */
pç('m16v','mot','Boxer 1.6 de ventoinha deitada',['brazilia'],1900,{cv:60},['brazilia']);
pç('e10','mot','1.0 de oito válvulas',['unno','seuta'],1300,{cv:60},['unno']);pç('e10s','mot','1.0 com injeção',['unno','seuta'],1700,{cv:70},['seuta']);pç('e14c','mot','1.4 a álcool',['chevetao'],1500,{cv:72},['chevetao']);pç('e16','mot','1.6 quadrado, o famoso',['goll','chevetao'],2400,{cv:92},['goll']);pç('e14','mot','1.4 flex',['fiorina','istrada','unno','seuta'],2300,{cv:88},['fiorina','istrada']);
pç('e3a','mot','1.0 de três cilindros',['cuide','oniks','agabe'],2500,{cv:75},['cuide']);pç('e3b','mot','1.0 de doze válvulas',['cuide','oniks','agabe'],2700,{cv:81},['oniks','agabe']);pç('e3t','mot','1.0 turbo',['cuide','oniks','agabe'],6400,{cv:116,kml:1.04});
pç('l20v','mot','2.0 de comando variável',['civico','corolao'],6200,{cv:155},['civico']);pç('l15t','mot','1.5 turbo',['civico','corolao'],9800,{cv:175,kml:1.06});pç('l13t','mot','1.3 turbo flex',['renegado','daster'],8800,{cv:185},['renegado']);pç('g20t','mot','2.0 turbo',['golfe','civico'],14500,{cv:220,kml:.92},['golfe']);pç('g20x','mot','2.0 turbo, remapeado',['golfe'],21000,{cv:290,kml:.85});
pç('m5t','mot','2.0 turbo de cinco cilindros',['mareia'],8500,{cv:182},['mareia']);pç('m5x','mot','Cinco cilindros com turbo grande',['mareia'],15500,{cv:280,kml:.8});pç('s41','mot','4.1 de seis cilindros',['opalla'],5600,{cv:140},['opalla']);pç('s41p','mot','4.1 com três carburadores',['opalla'],9800,{cv:205,kml:.82});
pç('d28','mot','2.8 turbodiesel',['railuque'],14500,{cv:204},['railuque']);pç('d28x','mot','2.8 turbodiesel remapeado',['railuque'],19500,{cv:250});pç('v8','mot','V8 aspirado',V8,26000,{cv:450},V8);pç('v8x','mot','V8 com compressor',V8,42000,{cv:640,kml:.8});pç('b6','mot','Boxer de seis cilindros',['porxe'],38000,{cv:390},['porxe']);pç('b6t','mot','Boxer de seis, biturbo',['porxe'],62000,{cv:540,kml:.88});
pç('d147','mot','Diesel 147 cv, o eterno',['mercedao'],6200,{cv:147},['mercedao']);
/* radiador */
pç('ro','rad','Radiador de óleo',AR,160,{},AR);pç('ro2','rad','Radiador de óleo com ventoinha',AR,420,{frio:1.6});pç('ra','rad','Radiador de água',LIN,340,{},LIN);pç('ra2','rad','Radiador de alumínio',LIN,780,{frio:1.6});pç('rp','rad','Radiador de carga pesada',PES,1700,{},PES);pç('rp2','rad','Radiador com intercooler',PES,3400,{frio:1.6});
/* câmbio */
pç('c4','cam','Câmbio de 4 marchas',AR,420,{},AR);pç('c4c','cam','4 marchas, relação curta',AR,760,{ac:1.14,vm:-7});pç('c4l','cam','4 marchas, relação longa',AR,760,{ac:.93,vm:8,kml:1.08});pç('c5a','cam','5 marchas adaptado',AR,1500,{ac:1.08,vm:4,kml:1.06,mar:5});
pç('c5','cam','Câmbio de 5 marchas',LIN,980,{},LIN);pç('c5c','cam','5 marchas, relação curta',LIN,1500,{ac:1.14,vm:-8});pç('c5l','cam','5 marchas, relação longa',LIN,1500,{ac:.93,vm:10,kml:1.08});pç('c6','cam','Câmbio de 6 marchas',LIN,2900,{ac:1.08,vm:5,kml:1.06,mar:6});
pç('k6','cam','Câmbio de 6 marchas pesado',PES,4200,{},PES);pç('k6s','cam','6 marchas reduzido, para serra',PES,6200,{ac:1.18,vm:-6});pç('k8','cam','Câmbio de 8 marchas',PES,9800,{ac:1.12,vm:5,kml:1.08,mar:8});
/* freios */
pç('ft','fre','Freio a tambor',AR,180,{},AR);pç('fd','fre','Disco na frente',LEVE,520,{fr:1.25},LIN);pç('fdv','fre','Disco ventilado nas quatro',LEVE,1350,{fr:1.5});pç('fa','fre','Freio a ar',PES,1900,{},PES);pç('fab','fre','Freio a ar com ABS',PES,4600,{fr:1.25,chF:1.15});
/* suspensão */
pç('sa','sus','Suspensão de fábrica',AR,260,{},AR);pç('sl','sus','Suspensão de fábrica',LIN,480,{},LIN);pç('sr','sus','Suspensão reforçada',LEVE,820,{bur:.5,ba:1.15});pç('sb','sus','Suspensão rebaixada',LEVE,980,{gi:1.1,ba:.6,bur:1.4,alt:-.09});pç('so','sus','Suspensão elevada',LEVE,1250,{gi:.96,ba:1.6,bur:.55,alt:.12});
pç('sm','sus','Feixe de molas',CAM,2100,{},CAM);pç('so2','sus','Suspensão a ar de ônibus',['onibus'],3400,{},['onibus']);pç('spr','sus','Feixe de molas reforçado',CAM,4200,{bur:.5,ba:1.2});pç('spa','sus','Suspensão pneumática',PES,6900,{bur:.45,gi:1.07,mac:.6});
/* pneus: aro 15 serve em todo carro pequeno, aro 22 em todo pesado */
pç('p15r','pne','Recauchutado aro 15',LEVE,120,{ad:.93,chF:.84,dur:.6},['velho']);pç('p15','pne','Pneu comum aro 15',LEVE,280,{},['besouro','perua','brazilia','minivan','picape',...NOVOS.filter(k=>!FORTE.includes(k))]);pç('p15c','pne','Pneu de chuva aro 15',LEVE,520,{chF:1.28});pç('p15s','pne','Pneu esportivo aro 15',LEVE,760,{ad:1.13,chF:.97,dur:.75,ba:.85},['onca',...FORTE]);pç('p15m','pne','Pneu misto aro 15',LEVE,600,{ad:.97,chF:1.1,ba:1.4});
pç('p22','pne','Pneu rodoviário aro 22',PES,1900,{},PES);pç('p22c','pne','Pneu de chuva aro 22',PES,3100,{chF:1.28});pç('p22m','pne','Pneu borrachudo aro 22',PES,2900,{ad:.97,chF:1.08,ba:1.45});
/* elétrica, escapamento, tanque, faróis */
pç('b45','bat','Bateria de 45 Ah',LEVE,150,{},LEVE);pç('b60','bat','Bateria de 60 Ah',LEVE,290,{dur:2});pç('b150','bat','Par de baterias de 24 V',PES,680,{},PES);
pç('ea','esc','Escapamento de fábrica',AR,110,{},AR);pç('es','esc','Escapamento esportivo',LEVE,480,{ac:1.07,vm:2,som:1});pç('el','esc','Escapamento de fábrica',LIN,240,{},LIN);pç('ep','esc','Escapamento de fábrica',PES,760,{},PES);pç('ev','esc','Escapamento vertical cromado',CAM,1900,{ac:1.06,som:1});
pç('ta','tan','Tanque de fábrica',AR,170,{},AR);pç('ta2','tan','Tanque maior',AR,450,{tq:1.4});pç('tl','tan','Tanque de fábrica',LIN,260,{},LIN);pç('tl2','tan','Tanque maior',LIN,620,{tq:1.4});pç('tp','tan','Tanque de fábrica',PES,1100,{},PES);pç('tp2','tan','Tanque duplo',PES,2400,{tq:1.4});
pç('fz','far','Faróis de fábrica',AR,90,{},AR);pç('fl','far','Faróis de fábrica',LIN,220,{},LIN);pç('fp','far','Faróis de fábrica',PES,420,{},PES);pç('fm','far','Faróis de milha',[...LEVE,...PES],480,{mi:1});
/* acessórios */
pç('bt','bag','Bagageiro de teto',['besouro','velho','perua','brazilia','minivan','picape',...POP,...MED,'opalla','railuque'],500,{bag:1});
pç('r0','rod','Roda de ferro',LEVE,120,{},LEVE);pç('r1','rod','Liga leve',LEVE,680,{roda:1,ac:1.02});pç('r2','rod','Roda dourada',LEVE,820,{roda:2,ac:1.02});pç('r3','rod','Roda preta',LEVE,760,{roda:3,ac:1.02});pç('rp0','rod','Roda de ferro',PES,500,{},PES);pç('rp1','rod','Alumínio polido',PES,2900,{roda:1,kml:1.02});
pç('ae','aer','Aerofólio',['besouro','velho','brazilia','minivan','picape','onca',...NOVOS.filter(k=>!LINHA[k].d.aero)],640,{gi:1.05,vm:-1,aero:1});
/* lataria: própria de cada modelo; o besouro velho aproveita a do reformado e os caminhões dividem a cabine */
for(const[k,c,n,q]of[['bs',BES,'do besouro',1],['pr',['perua'],'da perua',1.3],['mv',['minivan'],'da minivan',1.7],['pk',['picape'],'da picape',1.9],['oc',['onca'],'da Onça',3],['cm',['caminhao','boiadeiro'],'da cabine',6],['on',['onibus'],'do ônibus',8],...Object.keys(LINHA).map(k=>['_'+k,[k],(/^(brazilia|fiorina|mareia|istrada|railuque)$/.test(k)?'da ':'do ')+LINHA[k].f.n,k=='mercedao'?4.5:Math.round(Math.min(7,Math.max(.9,LINHA[k].f.p/7500))*10)/10])]){pç('f'+k,'f','Frente '+n,c,160*q,{},c);pç('e'+k,'e','Lado esquerdo '+n,c,190*q,{},c);pç('d'+k,'d','Lado direito '+n,c,190*q,{},c);pç('t'+k,'t',k=='cm'?'Traseira da carroceria':'Traseira '+n,c,150*q,{},c);pç('v'+k,'vid','Para-brisa '+n,c,90*q,{},c);pç('h'+k,'ch','Chassi '+n,c,420*q,{},c)}
pç('fq','f','Frente com quebra-mato',['picape','istrada','railuque','daster','renegado',...CAM],1100,{dur:1.8});
const servem=(id)=>PECAS[id].c,catalogo=(car,s)=>Object.keys(PECAS).filter(id=>PECAS[id].s==s&&PECAS[id].c.includes(car)).sort((a,b)=>PECAS[a].p-PECAS[b].p);
/* carro novo, ou carro de viagem salva antes das peças existirem */
function montaPc(car,saude=100,mel={}){const pc={},O=ORIG[car],g=100-saude;for(const s of Object.keys(ENCAIXE)){if(!O[s])continue;const i=Object.keys(ENCAIXE).indexOf(s),q=ENCAIXE[s].g=='ace'||s=='ch'&&g<60?100:Math.max(8,Math.round(100-g*(.7+(i*7%10)/15)));pc[s]=[O[s],q]}
 const pz=PES.includes(car);if(mel.motor){const L=catalogo(car,'mot'),i=L.indexOf(O.mot);pc.mot=[L[Math.min(L.length-1,i+1)],pc.mot[1]]}if(mel.susp)pc.sus=[car=='onibus'?'spa':pz?'spr':'sr',pc.sus[1]];if(mel.tanque)pc.tan=[pz?'tp2':AR.includes(car)?'ta2':'tl2',pc.tan[1]];if(mel.farol)pc.far=['fm',pc.far[1]];if(mel.bagageiro&&!pz)pc.bag=['bt',100];return pc}
const melDe=pc=>({tanque:PECAS[pc.tan[0]].fx.tq>1?1:0,farol:pc.far[0]=='fm'?1:0,bagageiro:pc.bag?1:0});
const PESO_S={mot:3,cam:1.5,ch:2,fre:1.5,sus:1.5,pne:1.5,rad:1,f:1,t:1,e:1,d:1,vid:.5,far:.5,bat:.5,esc:.5,tan:.7};
const saudeDe=pc=>{let a=0,b=0;for(const k in PESO_S){a+=pc[k][1]*PESO_S[k];b+=PESO_S[k]}const m=Math.min(pc.mot[1],pc.cam[1],pc.ch[1]);return Math.min(a/b,m<25?m*1.2+5:100)};
const avDe=pc=>{const q=k=>1-pc[k][1]/100;return{f:q('f'),t:q('t'),e:q('e'),d:q('d'),v:q('vid'),l:q('far')}};
/* como o carro anda com as peças que tem e no estado em que elas estão */
function deriva(car,pc){const C=CARROS[car],F={vm:0,ac:1,kml:1,fr:1,gi:1,ad:1,chF:1,ba:1,bur:1,tq:1,frio:1,mac:1,mar:C.mar,alt:0,roda:0};for(const s in pc){const x=PECAS[pc[s][0]].fx;for(const k in x)if(k=='vm'||k=='alt')F[k]+=x[k];else if(k=='mar'||k=='roda')F[k]=x[k];else if(typeof F[k]=='number')F[k]*=x[k];else F[k]=x[k]}
 const c=s=>pc[s][1]/100,cv=PECAS[pc.mot[0]].fx.cv,r=cv/MOTOR[car].cv,m=c('mot'),base=LIN.includes(car)?1.25:1;
 return{cv,vmax:(C.vmax*Math.cbrt(r)+F.vm)*(.72+.28*Math.min(1,m*1.35)),acel:C.acel*Math.pow(r,.8)*F.ac*(.5+.5*Math.min(1,m*1.35)),kml:C.kml*F.kml*Math.pow(r,-.18)*(.86+.14*c('esc'))*(.88+.12*m),freio:C.freio*F.fr/base*(.5+.5*Math.min(1,c('fre')*1.3)),giro:C.giro*F.gi*(.84+.16*Math.min(1,c('sus')*1.3)),
  ader:F.ad*(.88+.12*Math.min(1,c('pne')*1.4)),chuva:F.chF*(.72+.28*Math.min(1,c('pne')*1.25)),barro:C.barro*F.ba,tanque:C.tanque*F.tq,mar:F.mar,bur:F.bur,frio:F.frio*(.12+.88*Math.min(1,c('rad')*1.6)),mac:F.mac*(1+.5*(1-c('sus'))),puxa:(c('e')-c('d'))*.05*(1-c('sus'))+(c('sus')<.45?(.45-c('sus'))*.16*(car.length%2?1:-1):0),
  cam:c('cam')<.4?1+(.4-c('cam'))*4:1,luz:(c('bat')<.1?.12:1)*(.12+.88*Math.min(1,c('far')*1.8)),vaza:c('tan')<.3?(.3-c('tan'))*.5:0,alt:F.alt,roda:F.roda,aero:F.aero,som:F.som,anda:pc.mot[1]>0&&pc.cam[1]>0}}
/* pancada: f em km/h perdidos de uma vez, zona f/t/e/d. Devolve [peças que mais sofreram, perda total?] */
function estraga(car,pc,zona,f){const C=CARROS[car],M=MOTOR[car],q=Math.max(0,f-5)/Math.pow(C.res,.45),tira={},T=(s,v)=>{tira[s]=(tira[s]||0)+v*q};T(zona,1.35);
 if(zona=='f'){T('far',f>14?1.5:.3);if(f>30)T('vid',.9);if(!M.at){T('rad',1);T('mot',.42);T('bat',.45)}else T('tan',.3);T('sus',.38);T('pne',.12)}
 else if(zona=='t'){T('esc',1.1);if(M.at){T('mot',.6);T('rad',.8)}else T('tan',.5);T('cam',.3);T('sus',.2)}
 else{T('sus',.7);T('pne',.55);T('cam',.16);if(f>35)T('vid',.5);T('fre',.2)}
 if(f>45)tira.ch=(f-45)*1.35;const L=[];for(const s in tira){const d=tira[s]/(PECAS[pc[s][0]].fx.dur||1);if(d<.5)continue;const a=pc[s][1];pc[s][1]=Math.max(0,a-d);L.push([s,a-pc[s][1],pc[s][1]])}
 return[L.sort((a,b)=>b[1]-a[1]),pc.ch[1]<=0]}
/* uso normal: km rodados gastam pneu, freio e motor bem devagar */
function gasta(pc,km,x=1){for(const[s,v]of[['pne',.007],['fre',.0045],['mot',.0024],['sus',.002],['cam',.0015],['esc',.002],['bat',.002],['rad',.0015]])pc[s][1]=Math.max(s=='mot'||s=='cam'?3:0,pc[s][1]-km*v*x/(PECAS[pc[s][0]].fx.dur||1))}
const custoP=(pc,s)=>{const[id,c]=pc[s],p=PECAS[id].p;return c>=99.5?0:Math.max(5,Math.ceil(c<=10&&s!='ch'?p:(100-c)/100*p*(s=='ch'?1.2:.55)))};
const custoT=pc=>DANIFICA.reduce((a,s)=>a+custoP(pc,s),0),vendeP=([id,c])=>Math.round(PECAS[id].p*.3*c/100);
const ORDEM=['mot','cam','rad','pne','fre','sus','bat','ch','tan','far','esc','f','vid','e','d','t'];
