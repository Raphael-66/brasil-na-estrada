/* A estrada: simulação em passo fixo + desenho pseudo-3D. Conversa com o jogo só por eventos (ev). */
const AJ={ /* ajustes de sensação */
 SEG:200, VIS:280, UKMH:75, DT:1/60,
 VIRA:3100, RESP:7.5, CENTRIF:.30, FREIO:95, ACEL:34, ARRASTO:13, FORA:70, VFORA:45};
class Corrida{
 constructor(cv,ev){this.cv=cv;this.x=cv.getContext('2d');this.ev=ev;this.inp={e:0,d:0,a:0,f:0};this.on=false;this.pausa=false;this.calmo=false}
 /* o: {rota,de,para,seed,hora,chuva,carro,cor,mel,tanque,comb,saude} */
 iniciar(o){
  Object.assign(this,o);const R=this.R=rng(o.seed),r=o.rota,C=CARROS[o.carro];
  this.dupla=r.tipo=='dupla';this.terra=r.tipo=='terra';this.half=this.dupla?2700:2000;this.faixas=this.dupla?[-1800,0,1800]:[-1000,1000];
  this.vmax=C.vmax+(o.mel.motor?12:0);this.acel=C.acel*(o.mel.motor?1.2:1);this.res=C.res;
  this.limite=this.dupla?110:this.terra?60:80;
  this.px=this.dupla?0:1000;this.vx=0;this.v=0;this.z=0;this.inv=0;this.tremor=0;this.pulo=0;this.batidas=0;this.multas=0;this.fotos=0;this.t=0;this.fim=false;this.ganho=0;this.incl=0;this.part=[];this.postoJa=-1;
  const seg=30+r.km/20,N=this.N=Math.round(seg*(this.dupla?92:this.terra?58:78)*AJ.UKMH/AJ.SEG)+160;this.total=(N-100)*AJ.SEG;
  const bios=o.de==r.a?r.bio:[...r.bio].reverse(),A=CIDADES[o.de],Z=CIDADES[o.para];this.bios=bios;
  this.mar=r.mar?(Z.lat>A.lat?1:-1):0;
  /* traçado */
  const S=this.S=[];let y=0;const serr={sul:1,mata:1.15,cerrado:.65,pampa:.6,litoral:.5,caatinga:.6,lavrado:.4,amazonia:.45,cocais:.4,pantanal:.12};
  const add=(a,h,l,c,dy)=>{const y0=y,n=a+h+l;for(let i=0;i<n&&S.length<N+AJ.VIS+20;i++){const k=i<a?(i/a)**2:i<a+h?1:1-((i-a-h)/l)**2,u=i/n,ny=y0+dy*(1-Math.cos(u*Math.PI))/2;S.push({c:c*Math.max(0,k),y0:y,y1:ny,s:null,b:null});y=ny}};
  add(10,40,10,0,0);
  while(S.length<N+AJ.VIS+20){const bi=bios[Math.min(bios.length-1,S.length/N*bios.length|0)],q=serr[bi],n=40+R()*70|0,fim=S.length>N-190;
   const c=fim||R()<.35?0:(R()<.5?-1:1)*(1.2+R()*3.4)*(.55+q*.5),dy=fim?-y*.5:(R()-.5)*n*150*q-y*.25;add(n>>1,n,n>>1,c,dy)}
  this.L=S.length;
  const pos=(i,n,x,v=0)=>{const s=S[i|0];if(s)(s.s||(s.s=[])).push({n,x,v})};
  /* bioma por segmento, com transição suave, e paisagem */
  for(let i=0;i<this.L;i++){const f=Math.min(.9999,i/N)*bios.length,k=f|0,fr=f-k,s=S[i];s.a=bios[k];s.n=bios[Math.min(k+1,bios.length-1)];s.m=fr>.82?Math.round((fr-.82)/.18*12)/12:0;
   const urb=i<45||i>N-170,B=BIOMAS[R()<s.m?s.n:s.a],H=this.half;
   if(urb){if(i%7==0)for(const l of[-1,1])if(!(this.mar==l&&i>60))pos(i,i%21==0?'loja':'predio',l*(H+2900+R()*1500),R()*6|0);if(i%16==4)pos(i,'poste',(H+900))}
   else{for(const l of[-1,1]){if(R()<B.dens*.5){const n=B.flora[R()*B.flora.length|0];pos(i,n,l*(H+1900+R()*R()*9000),R()*8|0)}}
    if(i%40==0)pos(i,'poste',-(H+1300));if(i%90==50)pos(i,'km',H+500)}
   if(Math.abs(s.c)>2.6&&(i<2||Math.abs(S[i-1].c)<=2.6)&&i>70)pos(i-25,s.c>0?'pCurvaD':'pCurvaE',H+800)}
  /* postos: um a cada ~260 km; em trecho curto, um no meio */
  this.postos=[];const np=Math.max(1,Math.round(r.km/260));for(let j=0;j<np;j++){const i=(N*(j+.5+(R()-.5)*.25)/np)|0;if(i<220||i>N-260)continue;this.postos.push(i);S[i-150]&&pos(i-150,'pPosto',this.half+900);pos(i-40,'pPosto',this.half+2100);pos(i+45,'posto',this.half+4600);for(let k=-60;k<85;k++){const s=S[i+k];if(s){s.p=k>=0&&k<70?2:1;if(s.s)s.s=s.s.filter(q=>q.x<this.half||q.n=='posto'||q.n=='pPosto')}}}
  const livre=i=>this.postos.every(p=>Math.abs(p-i)>110);
  /* radares */
  this.radares=[];for(let i=330;i<N-260;i+=520+R()*500|0)if(!this.terra&&livre(i)){this.radares.push({i,ok:0});pos(i-110,this.dupla?'pRadar110':'pRadar',this.half+800);pos(i,'radar',this.half+600)}
  /* buracos, fotos, bichos */
  this.obj=[];const nb=this.terra?34:this.dupla?75:58;for(let i=150;i<N-200;i+=nb*(.5+R())|0){if(R()<.25&&!this.terra)continue;this.obj.push({t:'buraco',z:i*AJ.SEG,x:(R()*2-1)*(this.half-450),w:430+R()*300})}
  const nf=Math.max(2,Math.round(seg/14));for(let j=0;j<nf;j++){const i=150+(N-400)*(j+.2+R()*.6)/nf;this.obj.push({t:'foto',z:i*AJ.SEG,x:this.faixas[this.dupla?R()*3|0:1]+(R()-.5)*300,w:620,b:S[i|0].a})}
  for(let i=420;i<N-320;i+=420+R()*560|0){const i2=i|0,l=R()<.5?-1:1,b=S[i2].a;this.obj.push({t:'bicho',z:i2*AJ.SEG,x:l*(this.half+900),w:620,d:-l,go:0,n:b=='caatinga'||b=='cerrado'?'tatu':'capivara'});pos(i2-90,'pBicho',this.half+800)}
  this.obj.sort((a,b)=>a.z-b.z);
  /* trânsito */
  this.carros=[];const nv=this.dupla?8:this.terra?2:4,no=this.dupla?0:this.terra?1:2;
  for(let i=0;i<nv;i++)this.carros.push(this.novo(1,7000+i*52000/nv+R()*3000));for(let i=0;i<no;i++)this.carros.push(this.novo(-1,24000+i*42000));
  this.on=true;this.pausa=false;this.ac=0;this.fundo=null;this.dimensiona()}
 novo(d,dz){const R=this.R,t=d>0?['carroA','carroB','caminhao','boiadeiro','onibus','moto','carroA','caminhao'][R()*8|0]:['fCarro','fCarro','fCaminhao','fOnibus'][R()*4|0];
  return{d,t,w:VEI[t][2],z:this.z+dz,x:d>0?this.faixas[this.dupla?R()*3|0:1]:-1000,v:(d>0?(!this.dupla?52+R()*5:/cam|boi|oni/.test(t)?50+R()*16:62+R()*20):60)*(this.terra?.6:1),bat:0}}
 dimensiona(){const c=this.cv,d=Math.min(devicePixelRatio||1,innerWidth>900?1.5:2);const w=c.clientWidth,h=c.clientHeight;if(!w)return;c.width=w*d;c.height=h*d;this.W=w;this.H=h;this.dpr=d;
  this.hz=h*(h>w?.36:.44);const Hb=h-this.hz,cy=Hb*(h>w?.66:.76),half=Math.min(w*.62,cy*2);this.camH=2000*cy/half;this.pz=900*Math.sqrt(this.camH/1000);this.K=cy*this.pz/this.camH;this.cy=cy;this.fundo=null}
 seg(z){return this.S[Math.max(0,Math.min(this.L-1,z/AJ.SEG|0))]}
 alt(z){const i=Math.max(0,Math.min(this.L-1,z/AJ.SEG|0)),s=this.S[i],f=z/AJ.SEG-i;return s.y0+(s.y1-s.y0)*Math.max(0,Math.min(1,f))}
 kmFeito(){return Math.min(1,this.z/this.total)*this.rota.km}
 horaAgora(){return this.hora+this.kmFeito()/78}
 bater(d,n){if(this.inv>0)return;this.inv=1.5;this.batidas++;this.tremor=1;this.dano(d);this.ev('batida',n);for(let i=0;i<14;i++)this.part.push({x:this.W/2+(Math.random()-.5)*80,y:this.hz+this.cy-50,vx:(Math.random()-.5)*380,vy:-Math.random()*300,t:.7,k:i%2?'#ffd35a':'#eee'})}
 dano(d){this.saude=Math.max(0,this.saude-d/this.res)}
 passo(dt){
  const I=this.inp,s=this.seg(this.z),vr=this.v/this.vmax,ant=this.z,grip=this.chuva?.72:this.terra?.85:1;this.t+=dt;
  let freia=I.f,ac=I.a;if(this.comb<=0||this.saude<=0){ac=0}
  if(this.fim){ac=this.v<40?1:0;freia=0;I.e=I.d=0;this.px+=((this.dupla?0:1000)-this.px)*dt*2}
  if(freia)this.v-=AJ.FREIO*grip*dt;else if(ac)this.v+=AJ.ACEL*this.acel*(1-Math.pow(vr,2.2))*dt;else this.v-=AJ.ARRASTO*dt;
  const fora=Math.abs(this.px)>this.half+150&&!s.p;this.fora=fora&&this.v>5;if(fora&&this.v>AJ.VFORA){this.v-=AJ.FORA*dt;this.tremor=Math.max(this.tremor,.18)}
  if(!ac&&(this.comb<=0||this.saude<=0))this.v-=18*dt;
  this.v=Math.max(0,Math.min(this.vmax,this.v));
  const alvo=(I.d-I.e)*AJ.VIRA*Math.min(1,this.v/38);this.vx+=(alvo-this.vx)*Math.min(1,AJ.RESP*grip*dt);this.incl+=((I.d-I.e)*Math.min(1,vr*1.4)-this.incl)*Math.min(1,8*dt);
  this.px+=(this.vx-s.c*AJ.CENTRIF*this.v*vr*(this.chuva?10.5:8.5))*dt;const lim=this.half+1500;this.px=Math.max(-lim,Math.min(lim,this.px));
  this.z+=this.v*AJ.UKMH*dt;this.inv=Math.max(0,this.inv-dt);this.tremor=Math.max(0,this.tremor-dt*1.9);this.pulo=Math.max(0,this.pulo-dt*4);
  if(!this.fim){const km=(this.z-ant)/this.total*this.rota.km,kml=CARROS[this.carro].kml*(this.v>105?.88:1);this.comb=Math.max(0,this.comb-km/kml)}
  /* objetos */
  for(const o of this.obj){if(o.x2)continue;const dz=o.z-this.z;if(dz>20000)break;
   if(o.t=='bicho'){if(!o.go&&dz<15500&&dz>0)o.go=1;if(o.go){o.x+=o.d*(o.go>1?3200:950)*dt}}
   if(dz<=0&&dz>-Math.max(400,this.z-ant+1)){const q=Math.abs(o.x-this.px);
    if(o.t=='buraco'&&q<o.w*.55+260){o.x2=1;if(this.v>18){this.dano((this.terra?3:5)*(this.mel.susp?.5:1));this.pulo=1;this.tremor=Math.max(this.tremor,.5);this.ev('buraco')}}
    else if(o.t=='foto'&&q<880){o.x2=1;this.fotos++;this.ev('foto',o.b)}
    else if(o.t=='bicho'&&q<620&&o.go==1){o.go=2;this.v*=.35;this.tremor=.5;this.ev('bicho',o.n)}}}
  /* radar */
  for(const r of this.radares)if(!r.ok&&this.z>=r.i*AJ.SEG){r.ok=1;if(this.v>this.limite+7){this.multas++;this.flash=1;this.ev('multa',this.v>this.limite*1.2?MULTA2:MULTA)}else this.ev('radarOk')}
  /* posto */
  for(const p of this.postos){const d=this.z/AJ.SEG-p;if(d>0&&d<70&&this.px>this.half-150&&this.postoJa!=p){this.postoJa=p;this.v=0;this.px=this.faixas[this.faixas.length-1];this.ev('posto');return}if(d>-150&&d<-147&&this.avisoP!=p){this.avisoP=p;this.ev('avisoPosto')}}
  /* trânsito */
  for(const c of this.carros){const pz=c.z;let v=c.v;if(c.d>0)for(const o of this.carros)if(o!=c&&o.d>0&&Math.abs(o.x-c.x)<700&&o.z>c.z&&o.z-c.z<3600)v=Math.min(v,(o.vr||o.v)*.96);c.vr=v;
   c.z+=c.d*v*AJ.UKMH*dt;const a=pz-ant,b=c.z-this.z,larg=(c.w+800)*.46;
   if(Math.abs(c.x-this.px)<larg&&this.inv<=0&&!this.fim&&(Math.abs(b)<330||(a>0&&b<0))){if(c.d<0){this.v*=.12;this.bater(20,'frente')}else if(this.v>v){const dif=this.v-v;this.v=v*.55;this.z=Math.min(this.z,c.z-340);this.bater(4+dif*.16,'tras')}}
   if(a>0&&b<=0&&c.d>0&&!this.fim)this.ev('passou');
   if(b<-3000||b>90000){const nz=c.d>0?42000+this.R()*22000:62000+this.R()*26000;if(this.z+nz<(this.N-120)*AJ.SEG||c.d<0&&this.z<this.total-30000)Object.assign(c,this.novo(c.d,nz));else if(b<-3000)c.z=-1e9}}
  for(let i=this.part.length;i--;){const p=this.part[i];p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=900*dt;if(p.t<=0)this.part.splice(i,1)}
  if(!this.fim&&this.v<1.5&&!this.socorro){if(this.saude<=0){this.socorro=1;this.ev('quebrou')}else if(this.comb<=0){this.socorro=1;this.ev('seco')}}
  if(!this.fim&&this.z>=this.total){this.fim=true;this.ev('chegou')}
  if(this.z>(this.L-AJ.VIS-5)*AJ.SEG)this.v=0}
 quadro(dt){if(!this.on)return;if(!this.pausa){this.ac=Math.min(.25,this.ac+dt);while(this.ac>=AJ.DT&&!this.pausa){this.passo(AJ.DT);this.ac-=AJ.DT}}this.desenha()}
 /* ------ desenho ------ */
 corte(s,i){const a=BIOMAS[s.a],b=BIOMAS[s.n],q=(i>>2)&1;return{g:mix(a.chao[q],b.chao[q],s.m),e:mix(a.borda,b.borda,s.m)}}
 desenhaFundo(s,hora){
  const x=this.x,W=this.W,hz=this.hz,A=BIOMAS[s.a],Bn=BIOMAS[s.n],[a0,b0]=ceuHora(A,hora),[a1,b1]=ceuHora(Bn,hora);let a=mix(a0,a1,s.m),b=mix(b0,b1,s.m);if(this.chuva){a=mix(a,'#6a7884',.62);b=mix(b,'#a5b0b5',.62)}
  const n=this.n=noite(hora);this.fog=b;const g=x.createLinearGradient(0,0,0,hz+60);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,W,hz+this.H*.12);
  const des=this.desl||0;
  if(!this.chuva){if(n>.3){x.fillStyle='#fff';x.globalAlpha=(n-.3)*1.2>1?1:(n-.3)*1.2;for(let i=0;i<70;i++){const q=(i*i%7)/5+.7;x.fillRect(((i*137.5+des*.1)%W+W)%W,(i*71.3)%(hz*.8),q,q)}x.globalAlpha=1;x.fillStyle='#fdf6dc';x.beginPath();x.arc(W*.78,hz*.3,16,0,TAU);x.fill()}
   else{const h=(hora%24+24)%24,sy=hz*(.98-.85*Math.sin(Math.max(0,Math.min(1,(h-5.4)/13))*Math.PI));x.fillStyle='rgba(255,246,214,.25)';x.beginPath();x.arc(W*.72,sy,46,0,TAU);x.fill();x.fillStyle=h>16.5||h<7?'#ffc36a':'#fff6d8';x.beginPath();x.arc(W*.72,sy,26,0,TAU);x.fill()}}
  /* nuvens */
  x.fillStyle=this.chuva?'rgba(90,100,110,.5)':`rgba(255,255,255,${.62-n*.5})`;for(let i=0;i<6;i++){const cx=((i*263+des*.25+this.t*3)%(W+300)+W+300)%(W+300)-150,cy=hz*(.16+(i*37%50)/100),e=26+i*53%22;for(let j=0;j<4;j++){x.beginPath();x.ellipse(cx+j*e*.8,cy-(j==1||j==2?e*.3:0),e,e*.42,0,0,TAU);x.fill()}}
  /* serras em duas camadas */
  const forma=s.m>.5?Bn.forma:A.forma;
  for(let c=0;c<2;c++){let k=mix(mix(A.serra[c],Bn.serra[c],s.m),b,c?.12:.38);k=mix(k,'#10163c',n*.72);x.fillStyle=k;x.beginPath();x.moveTo(0,hz+70);const am=this.H*(c?.055:.1),of=des*(c?.55:.3);
   for(let px=0;px<=W+12;px+=12){const u=(px+of)*(c?.011:.006)+c*9;let h=0;
    if(forma=='serra')h=.55+.5*Math.sin(u)+.25*Math.sin(u*2.7)+.1*Math.sin(u*6.1);else if(forma=='chapada'){const q=Math.sin(u)+.4*Math.sin(u*2.1);h=.22+Math.max(0,Math.min(.85,q*2.4))}
    else if(forma=='inselberg')h=.14+1.1*Math.pow(Math.max(0,Math.sin(u*1.1)),5)+.5*Math.pow(Math.max(0,Math.sin(u*1.9+2)),7);else if(forma=='floresta')h=.42+.09*Math.sin(u*9)+.06*Math.sin(u*23)+.12*Math.sin(u*1.4);
    else if(forma=='plano')h=.16+.05*Math.sin(u*8)+.04*Math.sin(u*19);else h=.3+.2*Math.sin(u)+.08*Math.sin(u*2.3);x.lineTo(px,hz+4-am*h)}
   x.lineTo(W,hz+70);x.fill();
   if(c==0){const f=this.z/this.total;if(f>.72){const q=Math.min(1,(f-.72)/.26),w=Math.min(W*.8,430)*(.3+.7*q*q),M=marco(this.para).im;x.globalAlpha=Math.min(1,q*4);x.drawImage(M,0,0,M.width,M.height*.77,W*.5-w/2-(des*.05%30),hz+6-w*.48,w,w*.4812);x.globalAlpha=1;if(n>.1){/* escurece com a noite no véu final */}}}}
 }
 quad(k,x1,y1,w1,x2,y2,w2){const x=this.x;x.fillStyle=k;x.beginPath();x.moveTo(x1-w1,y1);x.lineTo(x1+w1,y1);x.lineTo(x2+w2,y2);x.lineTo(x2-w2,y2);x.fill()}
 faixa(k,xa,xb,y1,xc,xd,y2){const x=this.x;x.fillStyle=k;x.beginPath();x.moveTo(xa,y1);x.lineTo(xb,y1);x.lineTo(xd,y2);x.lineTo(xc,y2);x.fill()}
 desenha(){
  const x=this.x,{W,H,hz,K,pz}=this;if(!W)return;const tr=this.calmo?0:this.tremor**2*9;x.setTransform(this.dpr,0,0,this.dpr,0,0);
  const hora=this.horaAgora(),base=this.z/AJ.SEG|0,f0=this.z/AJ.SEG-base,s0=this.S[Math.min(base,this.L-1)];
  this.desl=(this.desl||0)+(this.pausa?0:s0.c*this.v*.012);
  if(tr)x.translate(Math.sin(this.t*71)*tr,Math.cos(this.t*83)*tr);
  this.desenhaFundo(s0,hora);
  /* câmera: o carro fica no plano pz; a câmera começa atrás dele */
  const camZ=this.z-pz,i0=Math.max(0,Math.floor(camZ/AJ.SEG)),cy=this.camH+this.alt(this.z),cx=this.px*.86,half=this.half;
  const P=this.P||(this.P=Array.from({length:AJ.VIS+40},()=>({}))),n=Math.min(AJ.VIS+10,this.L-1-i0);
  /* curva acumulada: zero no plano do carro */
  let dx=0,acx=0,maxy=H+40;const mar=this.mar;
  for(let j=0;j<=n;j++){const i=i0+j,s=this.S[i],z=Math.max(60,i*AJ.SEG-camZ),q=K/z,p=P[j];if(i>base){dx+=s.c*(i==base+1?1-f0:1);acx+=dx}
   p.e=q;p.x=W/2+(acx-cx)*q;p.y=Math.round((hz+(cy-s.y0)*q)*this.dpr)/this.dpr;p.i=i}
  for(let j=0;j<n;j++){const a=P[j],b=P[j+1],s=this.S[a.i];a.cl=maxy;if(b.y>=maxy||b.y>=a.y){continue}
   const y1=Math.min(a.y,maxy),y2=b.y,neb=Math.pow(j/AJ.VIS,2)*(this.chuva?.95:.8),c=this.corte(s,a.i),alt=(a.i>>2)&1,m=k=>mix(k,this.fog,neb);
   x.fillStyle=m(c.g);x.fillRect(-20,y2,W+40,y1-y2);
   const r1=half*a.e,r2=half*b.e;
   if(mar){const t=mar,fa=(v,p)=>p.x+t*v*p.e,L=t>0?W+30:-30;if(a.i>70&&a.i<this.N+AJ.VIS){this.faixa(m(alt?'#f0dcaa':'#ead4a0'),fa(half+1500,a),L,y1,fa(half+1500,b),L,y2);this.faixa(m('#e9fbfb'),fa(half+5600+Math.sin(this.t*1.4+a.i*.25)*260,a),L,y1,fa(half+5600+Math.sin(this.t*1.4+a.i*.25+.25)*260,b),L,y2);this.faixa(m(alt?'#2fa9c0':'#2aa0b8'),fa(half+6100,a),L,y1,fa(half+6100,b),L,y2)}}
   this.quad(m(c.e),a.x,y1,r1*1.16+2,b.x,y2,r2*1.16+2);
   const asf=this.terra?(alt?'#b0603a':'#a85a35'):(alt?'#575a60':'#53565c');
   this.quad(m(asf),a.x,y1,r1,b.x,y2,r2);
   if(s.p){this.faixa(m(s.p==2?(alt?'#1b5fa8':'#2f78c4'):'#63666c'),a.x+r1,a.x+r1+1500*a.e,y1,b.x+r2,b.x+r2+1500*b.e,y2)}
   if(!this.terra&&j<190){const lw=70,ln=(v,k)=>this.quad(m(k),a.x+v*a.e,y1,lw*a.e,b.x+v*b.e,y2,lw*b.e);
    ln(-half+150,'#eef0ee');if(!s.p)ln(half-150,'#eef0ee');
    if(this.dupla){if(a.i%8<4){ln(-900,'#eef0ee');ln(900,'#eef0ee')}}else{const perto=Math.abs(s.c)>2||s.y1-s.y0>26;if(perto){ln(-95,'#f4bf1a');ln(95,'#f4bf1a')}else if(a.i%8<4)ln(0,'#f4bf1a')}
    if(this.dupla&&j<140&&a.i%2==0){const gx=a.x-(half+500)*a.e,h=430*a.e,gx2=b.x-(half+500)*b.e;if(h>1.5){x.fillStyle=m('#c4cacc');x.beginPath();x.moveTo(gx,y1-h);x.lineTo(gx2,y2-430*b.e);x.lineTo(gx2,y2-250*b.e);x.lineTo(gx,y1-h*.55);x.fill();x.fillRect(gx-25*a.e,y1-h*.6,50*a.e,h*.6)}}}
   if(a.i==this.N-100){for(let k=0;k<12;k++)this.faixa(k%2?'#fff':'#0b6b42',a.x-r1+k*r1/6,a.x-r1+(k+1)*r1/6,y1,b.x-r2+k*r2/6,b.x-r2+(k+1)*r2/6,y2-3)}
   maxy=Math.min(maxy,y2)}
  /* de trás para frente */
  const ent=this.ent||(this.ent=[]);ent.length=0;for(const o of this.obj)if(!(o.x2&&o.t=='foto')&&o.z>camZ+80&&o.z<camZ+n*AJ.SEG)ent.push(o);for(const c of this.carros)if(c.z>camZ+120&&c.z<camZ+(n-1)*AJ.SEG)ent.push(c);ent.sort((a,b)=>a.z-b.z);
  this.luz=this.luz||[];this.luz.length=0;let e=ent.length-1,feito=false;
  const por=(z)=>{const fj=(z-i0*AJ.SEG)/AJ.SEG,j=Math.max(0,Math.min(n-1,fj|0)),t=fj-j,a=P[j],b=P[j+1],zz=Math.max(60,z-camZ);return{e:K/zz,x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,cl:a.cl,j}};
  for(let j=n-1;j>=0;j--){const a=P[j],s=this.S[a.i],zi=a.i*AJ.SEG;
   while(e>=0&&ent[e].z>=zi){const o=ent[e--];if(!feito&&o.z<this.z){this.jogador();feito=true}this.ente(o,por(o.z))}
   if(!feito&&zi<this.z){this.jogador();feito=true}
   if(s.s)for(const q of s.s){const im=sprite(q.n,q.v),w=im.w*a.e;if(w<2)continue;const X=a.x+q.x*a.e;if(X+w<0||X-w>W)continue;this.cola(im.im,X-w/2,a.y-im.h*a.e,w,im.h*a.e,a.cl,Math.min(1,(AJ.VIS-j)/40))}}
  if(!feito)this.jogador();
  this.veu(hora);
  for(const p of this.part){x.globalAlpha=Math.min(1,p.t*2);x.fillStyle=p.k;x.fillRect(p.x,p.y,5,5)}x.globalAlpha=1;
  if(this.flash>0){x.fillStyle=`rgba(255,255,255,${this.calmo?this.flash*.3:this.flash*.8})`;x.fillRect(-20,-20,W+40,H+40);this.flash-=.07}}
 cola(im,X,Y,w,h,cl,al=1){const x=this.x;let v=1;if(Y+h>cl+1){v=(cl-Y)/h;if(v<=0)return}x.globalAlpha=al;x.drawImage(im,0,0,im.width,Math.max(1,im.height*v),X,Y,w,h*v);x.globalAlpha=1}
 ente(o,p){const x=this.x,X=p.x+o.x*p.e;
  if(o.t=='buraco'){if(p.y>p.cl+1)return;const w=o.w*p.e;if(w<2)return;x.fillStyle='#2b2826';x.beginPath();x.ellipse(X,p.y,w/2,Math.max(1,w*.5*this.camH/Math.max(300,this.K/p.e)*.9),0,0,TAU);x.fill();x.fillStyle=this.terra?'#7d4a2c':'#3d3a38';x.beginPath();x.ellipse(X,p.y+w*.02,w*.38,Math.max(.6,w*.3*this.camH/Math.max(300,this.K/p.e)),0,0,TAU);x.fill();return}
  if(o.t=='foto'||o.t=='bicho'){const im=sprite(o.t=='foto'?'foto':o.n),w=im.w*p.e,h=im.h*p.e,fl=o.t=='foto'?(180+Math.sin(this.t*4)*60)*p.e:o.go?Math.abs(Math.sin(this.t*14))*50*p.e:0;
   if(o.t=='bicho'&&o.d>0&&p.y-h<p.cl){x.save();x.translate(X,0);x.scale(-1,1);this.cola(im.im,-w/2,p.y-h-fl,w,h,p.cl);x.restore()}else this.cola(im.im,X-w/2,p.y-h-fl,w,h,p.cl);return}
  const im=sprite(o.t),w=im.w*p.e,h=im.h*p.e;this.cola(im.im,X-w/2,p.y-h,w,h,p.cl,Math.min(1,(AJ.VIS-p.j)/30));if(p.y-h*.3<p.cl)this.luz.push(X,p.y-h*(o.d<0?.3:.24),w,o.d)}
 jogador(){const x=this.x,im=spriteCarro(this.carro,this.cor,this.mel.bagageiro),q=this.K/this.pz,w=im.w*q,h=im.h*q,X=this.W/2+(this.px-this.px*.86)*q,tre=this.v>3&&!this.calmo?Math.sin(this.t*55)*(this.fora||this.terra?2:.6):0,Y=this.hz+this.cy+tre-Math.sin(this.pulo*Math.PI)*w*.09;
  this.carX=X;if(this.inv>0&&(this.t*14|0)%2&&!this.calmo)x.globalAlpha=.55;x.save();x.translate(X,Y);x.rotate(this.incl*.035);x.transform(1,0,-this.incl*.07,1,0,0);x.drawImage(im.im,-w/2,-h,w,h);
  if(this.inp.f&&this.v>1&&!this.fim){x.globalAlpha=.75;x.fillStyle='#ff3a2a';for(const d of[-.34,.34]){x.beginPath();x.ellipse(d*w,-w*(this.carro=='besouro'?.3:.41),w*.055,w*.06,0,0,TAU);x.fill()}}x.restore();x.globalAlpha=1;if(this.n>.3)this.luz.push(X,Y-w*(this.carro=='besouro'?.3:.41),w,1);
  if((this.fora||this.terra)&&this.v>25&&!this.pausa&&!this.calmo&&Math.random()<.5)this.part.push({x:X+(Math.random()-.5)*w*.8,y:Y-4,vx:(Math.random()-.5)*90,vy:-90-Math.random()*90,t:.4,k:'#c98a5a'})}
 veu(hora){const x=this.x,{W,H,hz}=this,n=this.n;
  if(this.chuva){x.strokeStyle='rgba(225,238,245,.45)';x.lineWidth=1.3;x.beginPath();for(let i=0;i<80;i++){const X=(i*97.3+this.t*240)%(W+60)-30,Y=(i*61.7+this.t*1300*(1+i%3*.2))%H;x.moveTo(X,Y);x.lineTo(X-5,Y+22)}x.stroke();x.fillStyle='rgba(120,135,145,.16)';x.fillRect(-20,-20,W+40,H+40)}
  if(n>.03){const r=(this.mel.farol?1.35:1)*Math.max(W*.42,H*.36),cx=this.carX,cy=hz+this.cy*.34,a=n*(this.mel.farol?.66:.78),g=x.createRadialGradient(cx,cy,r*.1,cx,cy,r);g.addColorStop(0,`rgba(10,14,44,${a*.12})`);g.addColorStop(.55,`rgba(10,14,44,${a*.55})`);g.addColorStop(1,`rgba(10,14,44,${a})`);x.fillStyle=g;x.fillRect(-20,-20,W+40,H+40);
   x.globalCompositeOperation='lighter';for(let i=0;i<this.luz.length;i+=4){const X=this.luz[i],Y=this.luz[i+1],w=this.luz[i+2],f=this.luz[i+3]<0;if(w<3)continue;for(const d of w<330?[-.34,.34]:[-.34,.34]){const R=w*(f?.34:.15),q=x.createRadialGradient(X+d*w,Y,0,X+d*w,Y,R);q.addColorStop(0,f?`rgba(255,240,190,${n*.9})`:`rgba(255,50,30,${n*.8})`);q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(X+d*w-R,Y-R,R*2,R*2)}}x.globalCompositeOperation='source-over'}}
}
