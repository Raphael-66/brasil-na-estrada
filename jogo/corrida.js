/* O carro solto pelo mapa, em passo fixo. Posição livre (x, z, rumo): dá para sair da estrada, virar em qualquer
   cruzamento e dar ré. A estrada só empresta aderência, limite de velocidade e uma ajudinha opcional nas curvas.
   Distâncias em metros do jogo, velocidade em km/h. Não desenha nada: isso fica em mundo.js. */
const AJ={DT:1/60,KV:.36,VOLANTE:6.5,ADER:17,GIRO:.95,RECENTRA:.55,AJUDA:.35,FREIO:95,ACEL:34,ARRASTO:13,FORA:60,VFORA:42,RE:22,HORA:.0165,NPC:12};
/* comprimento e largura dos veículos do trânsito */
const DIM={viatura:[4.2,1.8]};for(const q of TRAF)DIM[q.t]=[q.c,q.l];Object.assign(DIM,{moto:[2.1,.8],caminhao:[9,2.5],boiadeiro:[9,2.5],onibus:[10.5,2.5]});
/* lombada: meia largura, altura e a velocidade que passa macio */
const LOMB={c:1.15,a:.14,v:32},lombH=q=>Math.abs(q)<LOMB.c?LOMB.a*Math.cos(q/LOMB.c*Math.PI/2)**2:0;
const SUAVE=['x','z','y','h','rola','empina','desl','st','t','lomY','lomP'];
class Corrida{
 constructor(br,mundo,ev){this.br=br;this.mundo=mundo;this.ev=ev;this.inp={e:0,d:0,a:0,f:0};this.on=false;this.pausa=false;this.calmo=false;this.ajuda=true;this.arv=new Map();this.carros=[];this.l=null;this.gps=null;this.tp=0}
 /* o: {x,z,h,carro,cor,mel,comb,saude,hora,chuva,seed,peso} */
 iniciar(o){this.aduJa=null;Object.assign(this,{pc:null,chuva:false,molha:0,aqua:0,temp:.4,ferveu:0,kmG:0,tPoca:0,seed:7,peso:0},o);this.R=rng(this.seed);const C=this.C=CARROS[this.carro];this.veste();Object.assign(this,{v:0,st:0,inv:2,tremor:0,pulo:0,flash:0,t:0,socorro:0,fora:false,canta:false,batidas:0,multas:0,kmT:0,patio:null,patioJa:null,postoJa:null,avisoP:null,parado:0,agua:0,conf:0,ader:1,kx:0,kz:0,kw:0,gira:0,tBat:0,mg:1,tm:0,ta:0,rpm:.15,rv:this.h,rola:0,empina:0,desl:0,p0:null});
  this.carros.length=0;this.canc=new Map();this.cheia=new Map();this.pg=null;this.ab=null;this.tPol=20;this.tVt=60+this.R()*120;this.tExc=this.tCon=this.tBa=0;this.prfJa=null;this.tRol=15;this.br.cuida(this.x,this.z,1e9,1700);this.local();this.y=this.chao();for(let i=0;i<AJ.NPC;i++)this.nasce(true);this.on=true;this.pausa=false;this.ac=0;this.mundo?.montar(this)}
 veste(){const C=this.C=CARROS[this.carro];this.comp=C.c;this.larg=C.l;this.massa=MASSA[this.carro]+C.kg*(this.peso||0);if(!this.pc)this.pc=montaPc(this.carro,this.saude??100,this.mel||{});this.refaz(1)}
 /* recalcula o carro a partir das peças; v=1 quando a lataria mudou */
 refaz(v){const q=this.q=deriva(this.carro,this.pc);this.vmax=q.vmax;this.acel=q.acel;this.mar=q.mar;this.giro=q.giro;this.freio=q.freio;this.barro=q.barro;this.kml=q.kml;this.saude=saudeDe(this.pc);if(this.mg>q.mar)this.mg=q.mar;if(v){this.av=avDe(this.pc);this.avn=(this.avn||0)+1}}
 conserta(){this.pc=montaPc(this.carro);this.refaz(1)}
 /* põe o carro na pista mais próxima (guincho, início) */
 naPista(x=this.x,z=this.z){let e=null;for(let r=60;r<900&&!e;r*=1.9)e=this.br.perto(x,z,r);if(!e)return;const d=e.v.anel||(this.gps?.via==e.v?this.gps.dir:1)<0?-1:1,p=this.br.ponto(e.v,e.s,d*(e.v.anel?2:e.v.faixas.at(-1)));this.x=p.x;this.z=p.z;this.h=p.h+(d<0?Math.PI:0);this.v=0;this.st=0;this.kx=this.kz=this.kw=this.gira=0;this.rv=this.h;this.mg=1;this.inv=2;this.agua=0;this.carros=this.carros.filter(c=>(c.x-p.x)**2+(c.z-p.z)**2>900);this.local();this.y=this.chao()}
 /* ---------- câmbio ---------- */
 topo(g){const n=this.mar;return this.vmax*(g>=n?1.07:Math.pow(g/n,1.12))}
 ideal(v){let g=1;while(g<this.mar&&v>this.topo(g)*.92)g++;return g}
 /* d: +1 sobe, -1 desce; ré só com o carro quase parado */
 marcha(d){const g=this.mg+d;if(g<0||g>this.mar)return false;if((g==0||this.mg==0)&&Math.abs(this.v)>6)return false;this.mg=g;this.tm=.2*this.q.cam;this.ev('marcha');if(g==3&&this.naPorta())this.ev('q3');return true}
 naPorta(){const o=this.br.casaQ;if(!o||this.demo||Math.abs(this.v)>1.5)return false;const a=this.x-o.x,b=this.z-o.z,c=Math.cos(o.h),s=Math.sin(o.h),f=-a*s+b*c,l=a*c+b*s;return f>2&&f<11&&Math.abs(l)<4}
 cambio(dt,ac){this.tm=Math.max(0,this.tm-dt);const v=Math.abs(this.v);if(!this.manual){if(this.v<-.5)this.mg=0;else{if(this.mg<1)this.mg=1;this.ta-=dt;const r=v/this.topo(this.mg);if(this.ta<0&&this.mg<this.mar&&r>(ac>.6?.92:.72)){this.mg++;this.tm=.22*this.q.cam;this.ta=.6;this.ev('marcha')}else if(this.ta<0&&this.mg>1&&v<this.topo(this.mg-1)*.6){this.mg--;this.ta=.35}}}else if(this.reduz!==false&&this.mg>1&&this.tm<=0&&!(v<1.5&&this.naPorta())&&v<this.topo(this.mg-1)*.5){this.mg--;this.tm=.1;this.ev('marcha')}const r=this.mg?v/this.topo(this.mg):v/AJ.RE;this.rpm+=(Math.min(1.12,Math.max(.14+ac*.1*(v<4),r))-this.rpm)*Math.min(1,dt*11)}
 /* força do motor conforme a marcha */
 forca(){if(!this.manual)return this.tm>0?.3:1;if(this.tm>0)return .15;const v=Math.abs(this.v),r=v/this.topo(this.mg||1),i=this.ideal(v);return this.mg>i?Math.pow(.62,this.mg-i):r>.92?Math.max(0,(1.03-r)/.11):1.1}
 /* em que via o carro está e de que lado */
 local(){const e=this.br.perto(this.x,this.z,30,this.l?.v.id??-1);this.l=e;if(e){const c=Math.cos(this.h-e.th);e.dir=c>=0?1:-1;e.px=e.la*e.dir;e.psi=volta(this.h-e.th-(c<0?Math.PI:0));e.k=this.br.em(e.v,e.v.K,e.s)*e.dir;this.limite=this.br.limEm(e.v,e.s);if(e.v.adu?.some(q=>Math.abs(q.s-e.s)<60))this.limite=40;const p=this.noPrf(e,100,90);if(p)this.limite=Math.min(this.limite,LIMPRF);const g=this.br.pedEm(e.v,e.s,170);if(g&&e.a<30){const q=(g.s-e.s)*e.dir;if(q>-30)this.limite=Math.min(this.limite,40)}}return e}
 /* posto da polícia desta via: a metros antes dele, b metros depois, no sentido em que se anda */
 noPrf(e,a,b){return e.v.prf?.find(p=>{const d=(p.s+20-e.s)*e.dir;return d<a&&d>-b})}
 chao(){const e=this.l;if(e&&e.a<1.2)return e.y+.03;const pi=this.br.piso(e);if(pi!=null)return pi;const h=this.mundo?.altura(this.x,this.z)??this.br.alt(this.x,this.z);return e&&e.a<4?h+(e.y-h)*(1-(e.a-1.2)/2.8):h}
 /* na chuva o volante deixa pedir mais curva do que o pneu segura: é aí que o carro escapa */
 giroMax(){const V=Math.abs(this.v)*AJ.KV,g=(this.chuva?Math.sqrt(this.ader)*(1+Math.max(0,Math.abs(this.v)-45)*.011):this.ader)*this.giro;return Math.min(AJ.GIRO*Math.min(1.15,this.giro),AJ.ADER*g/Math.max(V,1))*Math.min(1,V/5)}
 buraco(d){const b=this.q.bur;for(const[k,v]of[['sus',.8],['pne',.45],['rod',0]])if(v)this.pc[k][1]=Math.max(0,this.pc[k][1]-d*v*b);this.refaz()}
 /* batida: f = força sentida, em km/h perdidos de uma vez; (px,pz) = onde encostou; (nx,nz) = para onde empurrou */
 bater(f,px,pz,nx,nz,com){const s=Math.sin(this.h),c=Math.cos(this.h),lx=(px-this.x)*c+(pz-this.z)*s,lz=-(px-this.x)*s+(pz-this.z)*c,lon=Math.abs(nx*s-nz*c),zona=lon>.6?lz<0?'f':'t':lx<0?'e':'d';if(f<6)return;
  const[L,pt]=estraga(this.carro,this.pc,zona,f);this.refaz(1);if(pt&&!this.socorro){this.socorro=1;this.ult={f,zona,com,L};this.tremor=1;this.mundo?.faiscas(this,px,pz,f);this.ev('pt',com);return}if(this.tBat>0&&f<(this.ult?.f||0)*1.3)return;this.tBat=.45;this.batidas++;this.tremor=Math.min(1,.35+f/70);this.conf+=3+f*.12;this.ult={f,zona,com,L};this.ev('batida',com=='objeto'||com=='grade'?com:{f:'frente',t:'tras',e:'lado',d:'lado'}[zona]);this.mundo?.faiscas(this,px,pz,f)}
 /* velocidade real no chão, em m/s: o que o motor empurra mais o que a pancada deixou */
 vel(){const V=this.v*AJ.KV;return[Math.sin(this.rv)*V+this.kx,-Math.cos(this.rv)*V+this.kz]}
 /* choque entre corpos com peso, no ponto (px,pz). o = {x,z,vx,vz,w,m,I} ou null para coisa presa no chão. Devolve os m/s que o carro perdeu */
 choque(px,pz,nx,nz,o,at=.3){const[ux,uz]=this.vel(),m=this.massa,I=m*(this.comp**2+this.larg**2)/12,rx=px-this.x,rz=pz-this.z,w=this.kw,qx=o?px-o.x:0,qz=o?pz-o.z:0,im=o?1/o.m:0,iI=o?1/o.I:0;
  const vx=ux-w*rz-(o?o.vx-o.w*qz:0),vz=uz+w*rx-(o?o.vz+o.w*qx:0),vn=vx*nx+vz*nz;if(vn>=-.02)return 0;const tx=-nz,tz=nx,a=rx*nz-rz*nx,b=qx*nz-qz*nx,a2=rx*tz-rz*tx,b2=qx*tz-qz*tx,j=-(1+(vn<-3?.16:0))*vn/(1/m+im+a*a/I+b*b*iI),vt=vx*tx+vz*tz,jt=Math.max(-at*j,Math.min(at*j,-vt/(1/m+im+a2*a2/I+b2*b2*iI))),Jx=nx*j+tx*jt,Jz=nz*j+tz*jt;
  this.kw=Math.max(-5,Math.min(5,w+(rx*Jz-rz*Jx)/I));if(o){o.vx-=Jx*im;o.vz-=Jz*im;o.w=Math.max(-5,Math.min(5,o.w-(qx*Jz-qz*Jx)*iI))}this.impulso(ux+Jx/m,uz+Jz/m);return j/m}
 /* separa a velocidade nova: o que aponta para onde o bico olha volta para as rodas, o resto vira derrapagem */
 impulso(x,z){const s=Math.sin(this.h),c=-Math.cos(this.h);if(Math.abs(this.kw)>1.5)this.gira=1;const f=this.gira?0:x*s+z*c;this.v=f/AJ.KV;this.rv=this.h;this.kx=x-f*s;this.kz=z-f*c}
 /* derrapagem e rodopio perdem força no atrito */
 desliza(dt){const k=Math.hypot(this.kx,this.kz);if(k>0){const n=Math.max(0,k-9.5*this.ader*dt)/k;this.x+=this.kx*dt;this.z+=this.kz*dt;this.kx*=n;this.kz*=n}
  if(this.kw){const d=this.kw*dt;this.h+=d;this.rv+=d;this.kw*=Math.exp(-1.5*dt);this.kw-=Math.sign(this.kw)*Math.min(Math.abs(this.kw),1.6*this.ader*dt)}
  if(this.gira&&Math.abs(this.kw)<.5){this.gira=0;this.impulso(this.kx,this.kz)}}
 /* radiador ruim: o motor esquenta; fervendo, ele se estraga até parar */
 calor(dt,ac){const a=Math.min(1.6,.35+(this.rpm*.34+ac*.2)/this.q.frio);this.temp+=(a-this.temp)*Math.min(1,dt*(a>this.temp?.045:.09));if(this.temp>1){const m=this.pc.mot;m[1]=Math.max(0,m[1]-(this.temp-.9)*1.6*dt);if(!this.ferveu){this.ferveu=1;this.ev('ferveu')}if((this.tCal=(this.tCal||0)+dt)>1){this.tCal=0;this.refaz()}}else if(this.temp<.85)this.ferveu=0}
 /* poças nascem sempre nos mesmos lugares da estrada, depois de uns segundos de chuva */
 pocaEm(v,n){if(v.cid||v.tipo=='terra'||n<1||n*26>v.L-60)return null;const h=Math.abs(Math.sin(n*12.9898+v.id*78.233)*43758.5453)%1;return h<.17?{s:n*26+h*60,d:v.faixas[n%v.faixas.length]*(h*100%1<.5?-1:1)+(h*1000%1-.5)*1.4,r:1.5+h*9}:null}
 poca(e,pista,dt){this.aqua=Math.max(0,this.aqua-dt);this.tPoca=Math.max(0,this.tPoca-dt);if(this.molha<7||!pista||e.v.cid)return;const n=Math.floor(e.s/26);for(const k of[n-1,n]){const p=this.pocaEm(e.v,k);if(!p||Math.abs(p.s-e.s)>p.r+1||Math.abs(p.d-e.la)>p.r+.5)continue;const v=Math.abs(this.v);if(v<25)continue;this.v-=Math.sign(this.v)*(v>60?46:20)*dt;if(this.tPoca<=0){this.tPoca=1.2;const forte=v>74*Math.sqrt(this.q.chuva)+(this.C.c>6?22:0);if(forte){this.aqua=.75;this.kw+=(p.d>e.la?1:-1)*e.dir*(.25+(v-74)*.006)}this.tremor=Math.max(this.tremor,.25);this.ev('poca',forte);this.mundo?.espirra?.(this,v)}}}
 sitioEm(){const e=this.l;if(!e||!e.v.sit)return null;return e.v.sit.find(p=>!p.falhou&&e.la*p.l>0&&e.s>p.s-70&&e.s<p.s+72&&Math.abs(e.la)<e.v.half+31)||null}
 postoEm(){const e=this.l;if(!e||!e.v.postos)return null;return e.v.postos.find(p=>e.la*p.l>0&&e.s>p.s-45&&e.s<p.s+105&&Math.abs(e.la)<e.v.half+32)}
 passo(dt){if((this.tCui=(this.tCui||0)+1)%30==1)this.br.cuida(this.x,this.z,this.mundo?2:1e9);const a=this.p0||(this.p0={});for(const k of SUAVE)a[k]=this[k];for(const c of this.carros){c.ax=c.x;c.ay=c.y;c.az=c.z;c.ah=c.h}
  const I=this.inp,e=this.local(),V0=this.v;this.t+=dt;this.hora+=dt*AJ.HORA;let freia=I.f,ac=I.a,g=I.d-I.e;if(this.comb<=0||!this.q.anda)ac=0;if(this.gira){ac=freia=0;g*=.3}
  const patio=this.br.cidadePerto(this.x,this.z),cid=patio[1]<RCID+40?patio[0]:null;this.cid=cid;const po=this.postoEm(),si=this.sitioEm(),pat=cid?cid.patios.find(p=>(p.x-this.x)**2+(p.z-this.z)**2<121):null,pz=e&&this.br.pedEm(e.v,e.s),pista=!!e&&(e.a<.9||!!pz&&Math.abs(e.la)<this.br.pedLarg(pz,e.s)),fora=!pista&&!po&&!si&&!pat&&!(cid&&patio[1]<68&&patio[1]>50);
  if(this.chuva)this.molha=Math.min(30,this.molha+dt);else this.molha=Math.max(0,this.molha-dt*.7);const Q=this.q;this.poca(e,pista,dt);this.ader=(this.chuva?Math.min(.9,.66*Q.chuva):1)*Q.ader*(this.aqua>0?.38:1)*(pista?(e.v.tipo=='terra'?.86:1):fora?.72:.95);this.fora=fora&&Math.abs(this.v)>5;
  const carga=1/(1+this.peso*.38),vr=this.v/this.vmax;
  /* freio, e ré quando já está parado */
  this.cambio(dt,ac);
  if(this.manual&&this.mg==0){if(freia)this.v=Math.min(0,this.v+AJ.FREIO*this.ader*freia*dt);else if(ac)this.v=this.v>0?Math.max(0,this.v-AJ.FREIO*dt):Math.max(-AJ.RE,this.v-AJ.ACEL*.8*ac*dt);else this.v=Math.abs(this.v)<AJ.ARRASTO*dt?0:this.v-Math.sign(this.v)*AJ.ARRASTO*dt}
  else if(freia){if(this.v>1){this.v=Math.max(0,this.v-AJ.FREIO*this.ader*(this.freio)*freia*dt);this.parado=0}else if(this.manual)this.v=this.v>0?0:Math.min(0,this.v+AJ.FREIO*dt);else if((this.parado+=dt)>.28)this.v=Math.max(-AJ.RE,this.v-AJ.ACEL*.8*dt)}
  else if(ac){this.parado=0;this.v+=(this.v<0?AJ.FREIO*.7:AJ.ACEL*this.acel*carga*this.forca()*(1-Math.pow(Math.max(0,vr),2.2)))*ac*dt}else{this.parado=0;const q=AJ.ARRASTO*(this.manual?.55+this.rpm*.9:1)*dt;this.v=Math.abs(this.v)<q?0:this.v-Math.sign(this.v)*q}
  /* marcha curta demais segura o carro: freio-motor */
  if(this.manual&&this.mg){const e=this.v-this.topo(this.mg);if(e>0)this.v-=Math.min(e,(26+e*.9)*dt)}
  const vf=AJ.VFORA*(this.barro);if(fora&&this.v>vf){this.v-=AJ.FORA*dt;this.tremor=Math.max(this.tremor,.2)}this.v=Math.min(this.vmax,this.v);
  const V=this.v*AJ.KV,gm=this.giroMax();this.st+=(g-this.st)*Math.min(1,(I.ana?13:AJ.VOLANTE)*(.55+.45*this.giro)*dt);let w=this.st*gm*(this.v<0?-1:1)+Q.puxa*Math.min(1,V/9);
  /* na estrada, o volante volta sozinho e a ajuda faz parte da curva */
  if(pista&&!e.v.cid&&this.v>18&&Math.abs(e.psi)<.6){if(this.ajuda)w+=e.k*V*AJ.AJUDA;w-=AJ.RECENTRA*e.psi}
  this.h+=w*dt;this.conf+=Math.max(0,Math.abs(w*V)-9)*dt*.25+Math.max(0,(V0-this.v)/dt-70)*dt*.05;this.canta=this.v>30&&!fora&&(Math.abs(volta(this.h-this.rv))>.13||Math.abs(this.st)>.93&&this.v>88)||this.gira>0;
  /* o carro tem peso: a trajetória demora um pouco a seguir o bico, mais ainda no barro, na chuva e freando em curva */
  const gr=this.ader*(freia>.6&&Math.abs(this.v)>45&&Math.abs(this.st)>.5?.45:1)*this.giro;this.desl=volta(this.h-this.rv);let dr=this.desl*Math.min(1,(Math.abs(this.v)<14||this.v<0?30:3+11*gr*gr)*dt);
  /* piso molhado: a trajetória só vira o que o pneu aguenta. Passou disso, o bico entra na curva e o carro segue reto; insistiu, roda */
  this.solta=0;if(this.chuva&&V>6){const lat=AJ.ADER*this.ader*this.giro*(freia>.5?.62:1)*1.04/V*dt;if(Math.abs(dr)>lat){this.solta=Math.min(1,Math.abs(this.desl)*2.5);dr=Math.sign(dr)*lat;this.v-=Math.sign(this.v)*Math.abs(this.desl)*26*dt}if(Math.abs(this.desl)>.44&&V>12&&!this.gira&&!this.demo){const[ux,uz]=this.vel();this.kw=Math.sign(this.desl)*(1.7+V*.05);this.impulso(ux,uz);this.conf+=10;this.ev('rodou')}}
  if(!this.gira){this.rv+=dr;if(Math.abs(this.desl)>.5)this.rv=this.h-Math.sign(this.desl)*.5}
  const ai=(this.v-V0)*AJ.KV/dt;this.rola+=(Math.max(-1,Math.min(1,w*V/15))-this.rola)*Math.min(1,dt*5);this.empina+=(Math.max(-1,Math.min(1,ai/22))-this.empina)*Math.min(1,dt*6);
  const ds=V*dt;this.x+=Math.sin(this.rv)*ds;this.z-=Math.cos(this.rv)*ds;this.desliza(dt);
  /* guarda-corpo das pontes */
  if(e&&e.pt){const lim=e.v.half+.2,f=this.local();if(f&&f.v==e.v&&Math.abs(f.la)>lim){const s=Math.sign(f.la),q=(Math.abs(f.la)-lim);this.x-=Math.cos(f.th)*q*s;this.z-=Math.sin(f.th)*q*s;if(f.px*f.psi>0){this.h-=f.psi*1.4}if(this.tBat<=0&&Math.abs(this.v)>35&&f.px*f.psi>0)this.bater(7+Math.abs(Math.sin(f.psi)*this.v)*.6,this.x+Math.cos(f.th)*s,this.z+Math.sin(f.th)*s,-Math.cos(f.th)*s,-Math.sin(f.th)*s,'grade');this.kx=this.kz=0;this.v*=.985}}
  this.colide();this.trafego(dt);this.itens(e,Math.abs(ds));this.lombadas(this.l);this.pedagio(dt);this.policia(dt,this.l);
  this.inv=Math.max(0,this.inv-dt);this.tBat=Math.max(0,this.tBat-dt);this.tremor=Math.max(0,this.tremor-dt*1.9);this.pulo=Math.max(0,this.pulo-dt*3.5);this.flash=Math.max(0,this.flash-dt*4);
  const km=Math.abs(ds)*(e&&e.a<30?e.v.kmM:1/48);this.kmT+=km;if((this.kmG+=km)>6){gasta(this.pc,this.kmG,this.carro=='velho'?1.4:1);this.kmG=0;this.refaz()}this.calor(dt,ac);if(Q.vaza)this.comb=Math.max(0,this.comb-Q.vaza*dt);this.comb=Math.max(0,this.comb-km/(this.kml*(this.v>105?.88:1)*(1-Math.min(.3,this.peso*.16))));
  const y=this.chao();this.y+=(y-this.y)*Math.min(1,dt*18);if(y<.05&&!(e&&e.a<1)){this.v*=1-2.5*dt;if((this.agua+=dt)>.9&&!this.socorro){this.socorro=1;this.ev('agua')}}else this.agua=0;
  /* pátios da cidade e postos da estrada: entrar devagar já para o carro */
  if(pat&&this.patioJa!=pat&&!this.ab?.fuga&&Math.abs(this.v)<55&&(pat.x-this.x)**2+(pat.z-this.z)**2<56){this.patioJa=pat;this.v=0;this.ev('patio',pat)}else if(!pat)this.patioJa=null;
  /* aduana: avisa uma vez por travessia, um pouco antes da cobertura */
  if(e?.v.adu&&!this.demo&&!this.ab){const q=e.v.adu.find(q=>!q.so&&(q.pa||!q.py==e.dir>0)&&(q.s-e.s)*e.dir>12&&(q.s-e.s)*e.dir<46);if(q&&this.aduJa!=q){this.aduJa=q;q.dir=e.dir;this.ev('aduana',q)}else if(this.aduJa&&(!q&&(Math.abs(this.aduJa.s-e.s)>70||(this.aduJa.pa?this.aduJa.dir!=e.dir:!this.aduJa.py!=e.dir>0))))this.aduJa=null}else if(!e?.v.adu)this.aduJa=null;
  if(po&&Math.abs(e.la)>e.v.half+6&&e.s>po.s&&e.s<po.s+64){if(this.postoJa!=po&&!this.ab?.fuga&&Math.abs(this.v)<60){this.postoJa=po;this.v=0;this.ev('posto',po)}}else if(!po)this.postoJa=null;
  if(si&&Math.abs(e.la)>e.v.half+6.5&&Math.abs(e.s-si.s)<36){if(this.sitioJa!=si&&!this.ab?.fuga&&Math.abs(this.v)<60){this.sitioJa=si;this.v=0;this.ev('sitio',si)}}else if(!si)this.sitioJa=null;
  if(cid!=this.cidJa){this.cidJa=cid;if(cid)this.ev('cidade',cid.id)}
  if(Math.abs(this.v)<1.5&&!this.socorro){if(!this.q.anda){this.socorro=1;this.ev('quebrou')}else if(this.comb<=0){this.socorro=1;this.ev('seco')}}
  if((this.tp-=dt)<0){this.tp=.4;this.rumo()}}
 /* ---------- pedágio ----------
    Cabine: parou na cancela, pagou, abriu. Faixa da tag: com a tag em dia a cancela abre sozinha e ninguém para. g = metros da frente do carro até a linha de parada */
 abre(p,d,i,t){this.canc.set(p.id+d+i,this.t+t)}
 pedagio(dt){const e=this.l,v=e?.v,p=v?.ped?.length?this.br.pedEm(v,e.s,430):null;this.enche(p);if(!p||e.a>30){this.pg=null;return}
  const q=(p.s-e.s)*e.dir,tag=this.tagOk||this.demo;let G=this.pg;if(Math.abs(q)>150){this.pg=null;if(q>0&&q<235&&this.avisoG!=p){this.avisoG=p;this.ev('avisoPed',p)}else if(q<0)this.avisoG=null;return}
  if(!G||G.p!=p||G.d!=e.dir)G=this.pg={p,d:e.dir,ok:q<-4,g0:null,av:0};const F=PEDF(v);let i=0;for(let k=1;k<F.length;k++)if(Math.abs(F[k]-e.px)<Math.abs(F[i]-e.px))i=k;if(!G.ok||q>3)G.i=i;G.q=q;const ult=i==F.length-1,g=q-(this.comp/2-2.5),cabe=e.px>.9&&Math.cos(e.psi)>.6;
  if(!G.ok&&cabe){if(ult&&tag){if(q<34){G.ok=1;G.tag=1}}
   else if(g<2.4&&g>-.9&&this.v>=0&&this.v<32&&!this.ab){if(!ult){this.v=0;G.ok=1;this.ev('pedagio',p)}else if(!G.av){this.v=0;G.av=1;this.ev('semTag',p)}}
   if(g>10)G.av=0}
  if(G.ok&&G.i!=null&&q>-this.comp/2-5)this.abre(p,e.dir,G.i,.5);
  /* a frente do carro passou da cancela */
  if(G.g0!=null&&G.g0>-1.1&&g<=-1.1&&!G.fim){G.fim=1;if(G.tag)this.ev('tag',p);else if(!G.ok){G.ok=1;this.abre(p,e.dir,i,8);if(!this.demo){this.tremor=Math.max(this.tremor,.5);this.fura(p)}}}
  if(g>8)G.fim=0;G.g0=g}
 /* furou: a viatura de plantão vem atrás. Sem viatura, a câmera multa */
 fura(p){const e=this.l,c=this.carros.find(c=>c.est==p&&!c.sol&&c.dir==e.dir);if(!c||this.ab){this.ev('evasao',p);return}c.est=null;this.aborda('pedagio',c,Math.abs(this.v));c.fp=p.v.faixas.at(-1);this.ab.p=p}
 /* a fila: toda cabine tem carro esperando quando o jogador chega */
 enche(p){for(const[k]of this.cheia)if(k!=p){const a=k.x-this.x,b=k.z-this.z;if(a*a+b*b>440*440)this.cheia.delete(k)}if(!p||this.cheia.has(p))return;this.cheia.set(p,1);const e=this.l,F=PEDF(p.v),perto=Math.abs(p.s-e.s)<70;
  /* viatura de plantão logo depois das cabines, uma para cada sentido */
  for(const d of[1,-1]){const s=p.s+d*46,f=PEDX(p.v)+1.9,[c,l]=DIM.viatura,o=this.br.ponto(p.v,s,f*d);if((o.x-this.x)**2+(o.z-this.z)**2>100)this.carros.push({t:'viatura',est:p,c,l,v:0,vc:70,via:p.v,s,dir:d,f,x:o.x,z:o.z,y:o.y+.02,h:o.h+(d<0?Math.PI:0),id:this.nid=(this.nid||0)+1,esp:0})}
  for(const d of[1,-1])for(let i=0;i<F.length-1;i++){let q=null;for(let n=0;n<(d==e.dir?3:2);n++){const t=sorteiaT(this.R),[c,l]=DIM[t];q=q==null?c/2-2.5:q+c/2+1.8;const s=p.s-d*q,o=this.br.ponto(p.v,s,F[i]*d);q+=c/2;if(perto&&(o.x-this.x)**2+(o.z-this.z)**2<300||this.carros.some(k=>(k.x-o.x)**2+(k.z-o.z)**2<((k.c+c)/2+1)**2))continue;const b=p.v.faixas[this.R()*p.v.faixas.length|0];this.carros.push({t,c,l,v:0,vc:c>6?52+this.R()*14:60+this.R()*16,via:p.v,s,dir:d,f:F[i],x:o.x,z:o.z,y:o.y,h:o.h+(d<0?Math.PI:0),id:this.nid=(this.nid||0)+1,esp:0,pg:{p,i,b,t:0}})}}}
 /* motorista do trânsito dentro da praça: escolhe a fila menor, para, paga e volta para a faixa. Devolve a velocidade máxima */
 naPraca(c,p,dt){const d=c.dir,q=(p.s-c.s)*d,v=c.via,F=PEDF(v),n=F.length-1;let P=c.pg;
  if(!P||P.p!=p){if(q<100)return 45;const K=Array(n).fill(0);for(const o of this.carros)if(o.pg?.p==p&&o.dir==d&&o.pg.i<n&&(p.s-o.s)*d>-4)K[o.pg.i]+=o.c;P=c.pg={p,b:c.f,t:0,i:c.id%5==0?n:K.indexOf(Math.min(...K))}}
  if(q<-106){c.f=P.b;c.pg=null;return 999}
  c.f=this.br.pedLat(p,c.s,d,P.b,F[P.i]);if(P.ok&&q>-c.c/2-5)this.abre(p,d,P.i,.3);let m=q>0?36+Math.max(0,q-20)*.35:44;if(P.ok)return m;
  const e=this.l,eu=e&&e.v==v&&e.dir==d?(p.s-e.s)*d:null,ep=this.pg?.i;if(P.i==n){if(q<34)P.ok=1;return m}
  const g=q-(c.c/2-2.5);m=Math.min(m,g<.5?0:3+g*2.1);if(g<.8&&c.v<2&&(P.t+=dt)>2.8){/* as outras cabines só andam se ainda sobrar fila */let fila=0,livre=1;for(const o of this.carros){if(o==c||o.via!=v||o.dir!=d)continue;const r=(p.s-o.s)*d;if(o.pg?.p==p&&o.pg.i==P.i&&r>q&&r<48)fila++;if(r<4&&r>-24-o.c/2&&o.pg?.ok||o.pg?.i==n&&r<34&&r>-24)livre=0}
   if(eu!=null&&(eu<1&&eu>-24-this.comp/2&&this.pg?.ok||ep==n&&eu>0&&eu<45&&this.v>12))livre=0;const meu=eu!=null&&ep==P.i&&eu>q&&eu<38+c.c;if(livre&&(meu||fila>1))P.ok=1}return m}
 /* lombadas: altura sob um ponto da via, a próxima à frente e o tranco de quem passa correndo */
 altLomb(v,s){let y=0;if(v.lomb)for(const l of v.lomb)if(Math.abs(l-s)<LOMB.c)y=lombH(l-s);return y}
 lombEm(d){const e=this.l;if(e?.v.lomb&&e.a<1)for(const l of e.v.lomb){const q=(l-e.s)*(this.v<0?-e.dir:e.dir);if(q>-1.5&&q<d)return Math.max(0,q)}return null}
 lombadas(e){const v=e&&e.a<1?e.v:null,ant=this.sLo;this.sLo=v?.lomb?e.s:null;if(!v?.lomb){this.lomY=this.lomP=0;return}const m=this.comp*.31,k=Math.cos(e.psi),f=this.altLomb(v,e.s+e.dir*m*k),t=this.altLomb(v,e.s-e.dir*m*k);this.lomY=(f+t)/2;this.lomP=Math.atan2(f-t,2*m);
  if(ant==null||Math.abs(ant-e.s)>20)return;for(const l of v.lomb)if((ant-l)*(e.s-l)<=0&&ant!=e.s){const V=Math.abs(this.v);if(V<=LOMB.v){if(V>4)this.ev('lombada',0);continue}const x=Math.min(1.6,(V-LOMB.v)/40);this.buraco(1.5+5*x);this.pulo=Math.min(1,.45+x);this.conf+=1+4*x;this.tremor=Math.max(this.tremor,.25+.5*x);this.v*=1-.14*Math.min(1,x);this.ev('lombada',x)}}
 /* buracos, fotos, bichos e radares da via atual */
 itens(e,ds){if(!e||!e.v.obj)return;const v=e.v,s=e.s;for(const o of v.obj){const q=o.s-s;if(q<-130)continue;if(q>130)break;if(o.x2&&o.t!='bicho')continue;
   if(o.t=='bicho'){if(!o.go&&Math.abs(q)<118&&q*e.dir>0)o.go=1;if(o.go&&Math.abs(o.d)<v.half+14)o.d+=o.l*(o.go>1?11:3.4)*AJ.DT;if(o.go&&Math.abs(q)>125){o.go=0;o.d=o.d0}}
   if(Math.abs(q)<2.1){const a=Math.abs(o.d-e.la);if(o.t=='buraco'&&Math.abs(q)<1.3&&a<o.w+.75){o.x2=1;if(this.v>18){this.buraco(v.tipo=='terra'?3:5);this.pulo=1;this.conf+=2;this.tremor=Math.max(this.tremor,.5);this.ev('buraco')}}
    else if(o.t=='foto'&&a<2.1){o.x2=1;this.ev('foto',o.b)}else if(o.t=='bicho'&&a<1.5&&o.go==1){o.go=2;this.v*=.35;this.conf+=6;this.tremor=.5;this.ev('bicho',o.n)}}}
  const ant=this.sAnt;this.sAnt=s;if(this.vAnt!=v){this.vAnt=v;return}if(ant==null||ds>20)return;
  for(const r of v.radares)if(r.d==e.dir&&(ant-r.s)*(s-r.s)<=0&&ant!=s&&e.a<3){if(this.v>this.limite+7){this.multas++;this.flash=1;this.ev('multa',this.v>this.limite*1.2?MULTA2:MULTA)}else if(this.radarJa!=r)this.ev('radarOk');this.radarJa=r}
  for(const p of v.postos)if(this.avisoP!=p&&Math.abs(p.s+30-s-e.dir*190)<8){this.avisoP=p;this.ev('avisoPosto',p.l*e.dir>0?'direita':'esquerda')}}
 /* ---------- batidas com o cenário ---------- */
 solidos(i,j){const k=i*65536+j;let L=this.arv.get(k);if(!L){if(this.arv.size>60)this.arv.clear();L=[];for(const p of this.br.plantas(i,j))if(p[6]>0)L.push({x:p[1],z:p[3],r:p[6]});for(const o of this.br.est3.get(this.br.chave(i*96+48,j*96+48))||[])if(o.hw)L.push({x:o.x,z:o.z,hw:o.hw*(o.e||1),hd:o.hd*(o.e||1),c:Math.cos(o.h),s:Math.sin(o.h)});else if(o.r)L.push(o);this.arv.set(k,L)}return L}
 colide(){const m=this.comp/2-.9,i0=Math.floor((this.x-16)/96),i1=Math.floor((this.x+16)/96),j0=Math.floor((this.z-16)/96),j1=Math.floor((this.z+16)/96),sx=Math.sin(this.h),cz=-Math.cos(this.h),r=this.larg/2;
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(const o of this.solidos(i,j)){const dx=o.x-this.x,dz=o.z-this.z;if(dx*dx+dz*dz>400)continue;for(const q of m>2?[m,0,-m]:[m,-m]){const px=this.x+sx*q,pz=this.z+cz*q;let nx,nz,pen;
   if(o.hw){const a=px-o.x,b=pz-o.z,u=a*o.c+b*o.s,w=-a*o.s+b*o.c,cu=Math.max(-o.hw,Math.min(o.hw,u)),cw=Math.max(-o.hd,Math.min(o.hd,w));let du=u-cu,dw=w-cw,d=Math.hypot(du,dw);if(d>=r)continue;if(d<1e-4){if(o.hw-Math.abs(u)<o.hd-Math.abs(w)){du=Math.sign(u)||1;dw=0;pen=o.hw-Math.abs(u)+r}else{du=0;dw=Math.sign(w)||1;pen=o.hd-Math.abs(w)+r}}else{du/=d;dw/=d;pen=r-d}nx=du*o.c-dw*o.s;nz=du*o.s+dw*o.c}
   else{const a=px-o.x,b=pz-o.z,d=Math.hypot(a,b)||.01;pen=r+o.r-d;if(pen<=0)continue;nx=a/d;nz=b/d}
   this.x+=nx*pen;this.z+=nz*pen;const cx=px-nx*r,cy=pz-nz*r,dv=this.choque(cx,cy,nx,nz,null);if(dv)this.bater(dv/AJ.KV,cx,cy,nx,nz,'objeto')}}}
 /* ---------- trânsito ---------- */
 nasce(ini){const R=this.R,br=this.br;for(let n=0;n<5;n++){const a=this.h+(R()<.78?(R()-.5)*1.7:R()*6.28),d=ini?60+R()*330:230+R()*170,e=br.perto(this.x+Math.sin(a)*d,this.z-Math.cos(a)*d,45);if(!e||e.v.radial!=null||e.v.L<80)continue;const v=e.v,dir=v.anel?-1:R()<.5?1:-1,f=v.anel?1.6:v.faixas[R()*v.faixas.length|0];if(!v.anel&&(e.s<30||e.s>v.L-30)||v.ped?.length&&br.pedEm(v,e.s,135))continue;
   const pm=!v.anel&&!v.cid&&v.tipo!='terra'&&this.t>(this.tVt??100)&&R()<.06&&!this.carros.some(c=>c.t=='viatura'),t=pm?'viatura':sorteiaT(R),[c,l]=DIM[t],p=br.ponto(v,e.s,f*dir);if((p.x-this.x)**2+(p.z-this.z)**2<2200||this.carros.some(q=>(p.x-q.x)**2+(p.z-q.z)**2<((q.v==null?0:q.c+c)*.5+(q.via==v&&q.dir==dir?24:16))**2))continue;
   if(pm)this.tVt=this.t+150+R()*200;this.carros.push({t,c,l,v:0,vc:(this.chuva?.86:1)*(v.cid?40:c>6?52+R()*14:60+R()*16)*(v.tipo=='terra'?.72:1),via:v,s:e.s,dir,f,x:p.x,z:p.z,y:p.y,h:p.h+(dir<0?Math.PI:0),id:this.nid=(this.nid||0)+1,esp:0});return}}
 trafego(dt){const br=this.br,q=this._p||(this._p={}),eu={x:this.x,z:this.z,h:this.h,c:this.comp,v:this.v,id:0};
  for(let i=this.carros.length-1;i>=0;i--){const c=this.carros[i],dx=c.x-this.x,dz=c.z-this.z;if(dx*dx+dz*dz>190000){this.carros.splice(i,1);continue}
   if(c.pol&&(this.ab?.fuga?this.persegue(c,dt):this.segue(c,dt)))continue;
   if(c.blq&&!c.sol){if(!this.ab?.bl&&dx*dx+dz*dz>22500)this.carros.splice(i,1);else this.encosta(c,dx,dz);continue}
   if(c.est&&!c.sol){this.encosta(c,dx,dz);continue}
   if(c.sol){this.solto(c,dt);this.encosta(c,dx,dz);continue}
   const V=c.v*AJ.KV,sx=Math.sin(c.h),cz=-Math.cos(c.h);let alvo=c.vc;const kk=Math.abs(br.em(c.via,c.via.K,c.s+c.dir*14));if(kk>.006)alvo=Math.min(alvo,Math.sqrt(7.5/kk)/AJ.KV);if(c.via.cid)alvo=Math.min(alvo,c.via.anel?34:40);if(c.via.lomb)for(const l of c.via.lomb){const d=(l-c.s)*c.dir;if(d>-c.c/2-1&&d<36)alvo=Math.min(alvo,17+Math.max(0,d-c.c/2-1)*1.3)}
   let freio=0;const para=(g,vo)=>{if(g>7+V*1.6)return;freio=1;alvo=Math.min(alvo,g<2.6?0:Math.max(0,vo+(g-4.5)*2.2))},vl=c.via,AN=vl.anel;
   for(const o of this.carros){if(o==c||o.sol||o.via!=vl||o.dir!=c.dir||Math.abs(o.f-c.f)>2.5)continue;let d=(o.s-c.s)*c.dir;if(AN){const T=vl.L;d=((d%T)+T)%T;if(d>T/2)continue}if(d<0||d==0&&o.id>c.id)continue;para(d-(c.c+o.c)/2,o.v)}
   /* sair da rotatória só com espaço na estrada; entrar só com a rotatória livre */
   const pr=vl.ped?.length?br.pedEm(vl,c.s,150):null;if(pr){alvo=Math.min(alvo,this.naPraca(c,pr,dt));if(c.pg){const r=(pr.s-c.s)*c.dir;if(r<3)for(const o of this.carros){if(o==c||o.sol||o.est||o.pg&&(!o.pg.ok||(pr.s-o.s)*c.dir>-1)||o.via!=vl||o.dir!=c.dir||Math.abs(o.f-c.f)<=2.5)continue;const d=(o.s-c.s)*c.dir;if(d>0&&d<60)para(d-(c.c+o.c)/2,o.v)}}}else if(c.pg){c.f=c.pg.b;c.pg=null}
   if(AN&&c.prox&&c.arco<16){const n=c.prox,dr=n.v.a==c.cid.id?1:-1;for(const o of this.carros)if(o!=c&&o.via==n.v&&o.dir==dr){const q=dr>0?o.s:n.v.L-o.s;if(q<24)para(c.arco+q-(c.c+o.c)/2,o.v)}}
   /* anéis de fora: a preferência no cruzamento é de quem vem pela rodovia */
   if(AN){const C=br.cidadePerto(c.x,c.z)[0],Rg=vl.L/(2*Math.PI);if(Rg>RUA1+20)for(const S of C.sai){const T=2*Math.PI;let g=(S.a-Math.atan2(c.x-C.x,-(c.z-C.z)))*c.dir%T;if(g<0)g+=T;g*=Rg;if(g>34||g<7)continue;const ux=Math.sin(S.a),uz=-Math.cos(S.a);for(const o of[eu,...this.carros]){if(o==c||o.via==vl)continue;const dx=o.x-C.x,dz=o.z-C.z,al=dx*ux+dz*uz;if(Math.abs(dx*uz-dz*ux)>9||al<0)continue;const apr=(al-Rg)*((Math.sin(o.h)*ux-Math.cos(o.h)*uz)>0?-1:1);if(apr>-9-o.c/2&&apr<16+Math.abs(o.v)*.55){para(Math.max(0,g-9-c.c/2),0);break}}}}
   if(!AN&&vl.rota){const r=c.dir>0?vl.L-c.s:c.s;if(r<34){const C=br.porId[c.dir>0?vl.b:vl.a],a0=C.sai.find(s=>s.v==vl).a,T=2*Math.PI;alvo=Math.min(alvo,22+r*.7);if(r>5)for(const o of[eu,...this.carros]){if(o==c)continue;const dx=o.x-C.x,dz=o.z-C.z,R=Math.hypot(dx,dz);if(Math.abs(R-RUA1)>6.5)continue;let g=(Math.atan2(dx,-dz)-a0)%T;if(g>Math.PI)g-=T;if(g<-Math.PI)g+=T;g*=RUA1;if(g>-9-(c.c+o.c)/2&&g<15+o.c/2+(c.c>6?8:0))para(Math.max(0,r-9-c.c/2),0)}}}
   for(const o of[eu,...this.carros]){if(o==c)continue;if(o!=eu&&!o.sol&&o.via==vl&&o.dir==c.dir)continue;const a=o.x-c.x,b=o.z-c.z,al=a*sx+b*cz,fr=al-(c.c+o.c)/2;if(al<=0||fr>8+V*1.5)continue;if(Math.abs(a*cz*-1+b*sx)>1.9+Math.max(0,fr)*.02)continue;const mesmo=Math.cos(o.h-c.h);if(!o.sol){if(mesmo<-.3&&o!=eu)continue;if(mesmo<.5&&mesmo>-.3&&o.id>c.id&&o!=eu&&!o.blq)continue}freio=1;alvo=Math.min(alvo,fr<3?0:Math.max(0,o.v*mesmo)*.95)}
   if(freio&&c.v<2&&!c.pg){if((c.esp+=dt)>(dx*dx+dz*dz<400?14:7)){this.carros.splice(i,1);continue}}else c.esp=0;
   /* com a sirene atrás, encosta no acostamento para a viatura passar */
   if(c.pg)c.f0=null;else if(!AN&&vl.faixas){c.f0=c.f0??c.f;let af=c.f0;const V_=this.ab?.c;if(V_&&V_!=c&&V_.via==vl&&V_.dir==c.dir){const d=(c.s-V_.s)*c.dir;if(d>-12&&d<75){af=vl.half+1.5;alvo=Math.min(alvo,26)}}if(c.f!=af)c.f+=Math.max(-2.4*dt,Math.min(2.4*dt,af-c.f))}else c.f0=null;
   c.v+=Math.max(-90*dt,Math.min(26*dt,alvo-c.v));if(alvo==0&&c.v<1.5)c.v=0;c.s+=c.dir*c.v*AJ.KV*dt;
   /* fim da estrada: entra na rotatória e escolhe outra saída */
   if(c.via.anel){c.arco-=c.v*AJ.KV*dt;if(c.arco!=null&&c.arco<=0&&c.prox){const n=c.prox;c.via=n.v;c.dir=n.v.a==c.cid.id?1:-1;c.s=c.dir>0?4:n.v.L-4;c.f=n.v.faixas[c.id%n.v.faixas.length];c.f0=null;c.vc=c.vc0||62;c.arco=null}}
   else if(c.s<5||c.s>c.via.L-5){const cid=br.porId[c.s<5?c.via.a:c.via.b],de=cid.sai.find(s=>s.v==c.via),op=cid.sai.filter(s=>s.v!=c.via&&s.v.N);if(!cid.aneis?.[0]?.N){this.carros.splice(i,1);continue}const n=op.length?op[this.R()*op.length|0]:de,a0=de.a;let arc=(a0-n.a)%(2*Math.PI);if(arc<=.05)arc+=2*Math.PI;c.cid=cid;c.prox=n;c.via=cid.aneis[0];c.s=((a0+4*Math.PI)%(2*Math.PI))*RUA1-5;c.arco=arc*RUA1-9;c.dir=-1;c.f=1.6;c.vc0=c.vc}
   br.ponto(c.via,c.s,c.f*c.dir,q);if(c.volta>0)c.volta-=dt;const k=Math.min(1,dt*(c.via.cid?4.5:14)*(c.volta>0?Math.max(.1,1-c.volta/3):1)),ox=c.x,oz=c.z;c.x+=(q.x-c.x)*k;c.z+=(q.z-c.z)*k;const bx=q.x-c.x,bz=q.z-c.z;c.y+=(q.y+(c.via.lomb?this.altLomb(c.via,c.s+c.dir*c.c*.3)*.5+this.altLomb(c.via,c.s-c.dir*c.c*.3)*.5:0)-c.y)*k;const fa=c.fa??c.f;c.fa=c.f;const hq=q.h+(c.dir<0?Math.PI:0)+(c.pg&&c.v>1?Math.atan2(c.f-fa,c.v*AJ.KV*dt):0);c.h+=volta(hq-c.h)*Math.min(1,dt*(c.via.cid?4:12));
   this.encosta(c,dx,dz);
   if(!isFinite(c.x+c.z))this.carros.splice(i,1)}
  if(this.carros.length<AJ.NPC+(this.pg?4:0)&&this.R()<dt*3)this.nasce()}
 /* carro do trânsito solto depois da pancada: desliza, roda e para. Se foi leve, respira e volta para a pista; se foi feia, fica ali com o pisca ligado */
 solto(c,dt){const o=c.sol,k=Math.hypot(o.vx,o.vz),n=k?Math.max(0,k-8.5*(this.chuva?.75:1)*dt)/k:0;c.x+=o.vx*dt;c.z+=o.vz*dt;c.h+=o.w*dt;o.vx*=n;o.vz*=n;o.w*=Math.exp(-1.6*dt);o.w-=Math.sign(o.w)*Math.min(Math.abs(o.w),1.5*dt);c.v=0;c.y+=((this.mundo?.altura(c.x,c.z)??this.br.alt(c.x,c.z))-c.y)*Math.min(1,dt*8);const e=this.br.perto(c.x,c.z,30,c.via.id);if(e&&e.a<1.2)c.y=e.y;
  for(const q of this.carros){if(q==c)continue;const X=q.x-c.x,Z=q.z-c.z,R=(c.c+q.c)/2;if(X*X+Z*Z>R*R)continue;const s1=Math.sin(c.h),c1=-Math.cos(c.h),s2=Math.sin(q.h),c2=-Math.cos(q.h);for(const a of[-.3,0,.3])for(const b of[-.3,0,.3]){const x=X+s2*b*q.c-s1*a*c.c,z=Z+c2*b*q.c-c1*a*c.c,d=Math.hypot(x,z)||.01,r=(c.l+q.l)/2;if(d>=r)continue;const nx=x/d,nz=z/d,m1=MASSA[c.t],m2=MASSA[q.t],w=m1/(m1+m2);q.x+=nx*(r-d)*w;q.z+=nz*(r-d)*w;c.x-=nx*(r-d)*(1-w);c.z-=nz*(r-d)*(1-w);const u=q.sol||{vx:s2*q.v*AJ.KV,vz:c2*q.v*AJ.KV,w:0},vn=(o.vx-u.vx)*nx+(o.vz-u.vz)*nz;if(vn>.6){const J=vn*1.25;o.vx-=nx*J*(1-w);o.vz-=nz*J*(1-w);u.vx+=nx*J*w;u.vz+=nz*J*w;u.w+=(nx*c2-nz*s2)*b*J*.5;if(!q.sol){q.sol=u;q.par=0}}}}
  if(k<.3&&Math.abs(o.w)<.1&&(c.par=(c.par||0)+dt)>3&&!c.pt&&(c.x-this.x)**2+(c.z-this.z)**2>60&&e&&e.v==c.via&&!c.via.anel){c.s=e.s;c.sol=null;c.par=0;c.volta=3}}
 /* contato do jogador com um veículo do trânsito */
 encosta(c,dx,dz){if(dx*dx+dz*dz>=220||this.inv>0)return;const sx=Math.sin(c.h),cz=-Math.cos(c.h),hx=Math.sin(this.h),hz=-Math.cos(this.h),A=this.comp>6?[this.comp/2-1.1,this.comp/4,0,-this.comp/4,-this.comp/2+1.1]:[this.comp/2-.8,0,-this.comp/2+.8],B=c.c>6?[c.c/2-1.1,c.c/4,0,-c.c/4,-c.c/2+1.1]:[c.c/2-.8,-c.c/2+.8],ra=this.larg/2,r=ra+c.l/2-.12;let hit=null;
  for(const a of A)for(const b of B){const x=this.x+hx*a-c.x-sx*b,z=this.z+hz*a-c.z-cz*b,d=Math.hypot(x,z);if(d<r&&(!hit||d<hit[0]))hit=[d,x/(d||1),z/(d||1),a]}if(!hit)return;
  const[d,nx,nz,a]=hit,m=MASSA[c.t]+(c.c>6&&c.t!='onibus'?4000:0),o=c.sol||{vx:sx*c.v*AJ.KV,vz:cz*c.v*AJ.KV,w:0},p=Object.assign(o,{x:c.x,z:c.z,m,I:m*(c.c**2+c.l**2)/12}),x0=o.vx,z0=o.vz,cx=this.x+hx*a-nx*ra,cy=this.z+hz*a-nz*ra,q=c.sol?m/(m+this.massa):1;this.x+=nx*(r-d)*q;this.z+=nz*(r-d)*q;if(c.sol){c.x-=nx*(r-d)*(1-q);c.z-=nz*(r-d)*(1-q)}
  const dv=this.choque(cx,cy,nx,nz,p);if(!dv)return;const d2=Math.hypot(o.vx-x0,o.vz-z0),f2=d2/AJ.KV;if(c.sol||f2>5||Math.abs(o.w)>.25){if(f2>6){const lx=(cx-c.x)*-cz+(cy-c.z)*sx,lz=-((cx-c.x)*sx+(cy-c.z)*cz),zn=Math.abs(nx*sx+nz*cz)>.6?lz<0?'f':'t':lx<0?'e':'d';c.av=c.av||{f:0,t:0,e:0,d:0};c.av[zn]=Math.min(1,c.av[zn]+f2/70);c.avn=(c.avn||0)+1;if(f2>38)c.pt=1}if(!c.sol){c.sol=o;c.par=0}}
  if(dv/AJ.KV>9&&Math.abs(this.v)>20){this.tBa=2;if(this.ab?.fuga&&a>=0)this.bateuFuga(c)}this.bater(dv/AJ.KV,cx,cy,nx,nz,c.t)}
 /* ---------- polícia ----------
    Viatura que vê infração liga a sirene e vem atrás; no posto, de vez em quando mandam encostar. ab = abordagem em andamento.
    Quem não encosta entra em fuga: ver fuga.js */
 policia(dt,e){this.tPol=Math.max(0,this.tPol-dt);this.tBa=Math.max(0,this.tBa-dt);const v=Math.abs(this.v),A=this.ab;if(this.demo)return;
  if(A){A.t+=dt;this.rastro();if(A.fuga){this.fuga(dt,v);return}if(A.c&&A.c.sol)A.c.sol=null;
   if(v<2.5&&A.t>1.2){if((A.par+=dt)>.9){this.fimAb();this.ev('abordagem',A)}}else A.par=0;
   /* continuou pisando: virou fuga */
   if(this.ab){if(A.t>1&&v>30&&this.inp.a>.3&&this.inp.f<.1)A.tf+=dt;if(A.tf>5||A.t>45)this.comecaFuga()}return}
  const via=e&&e.a<.9&&!e.v.cid;this.tExc=via&&v>this.limite*1.15+4?this.tExc+dt:0;this.tCon=via&&e.px<-.9&&v>25?this.tCon+dt:0;
  let inf=this.tBa>0?'bat':this.tCon>4?'contra':this.tExc>.9?'vel':null;const pr=e&&e.v.prf?this.noPrf(e,190,60):null;
  if(!pr)this.prfJa=null;else if(this.prfJa!=pr&&this.tPol<=0&&(pr.s+20-e.s)*e.dir>90){this.prfJa=pr;if(this.R()<(this.irreg?.5:this.muamba?.34:.2)){this.aborda('fisc',null,v);return}}
  if(this.tPol>0)return;let vt=null,m=125*125;for(const c of this.carros)if(c.t=='viatura'&&!c.sol&&!c.est){const d=(c.x-this.x)**2+(c.z-this.z)**2;if(d<m){m=d;vt=c}}
  if(inf&&(vt||pr&&Math.abs(pr.s+20-e.s)<90)){this.aborda(inf,vt,v);return}
  /* viatura por perto: raramente pede os documentos sem motivo */
  if(vt&&m<50*50&&via&&(this.tRol-=dt)<0){this.tRol=14;if(this.R()<(this.irreg?.2:this.muamba?.12:.06))this.aborda('fisc',vt,v)}}
 aborda(m,c,v){this.ab={m,c,t:0,tf:0,par:0,v:Math.round(v),lim:this.limite};if(c){c.pol=1;c.fp=c.f}this.ev('sirene',this.ab)}
 fimAb(){const c=this.ab?.c;if(c){c.pol=0;c.f=c.fp;c.vc=70;c.v=Math.min(c.v,70);c.volta=2}this.ab=null;this.tPol=50;this.tExc=this.tCon=this.tBa=0}
 /* perseguição: fica uns dez metros atrás do jogador, pela mesma via */
 segue(c,dt){const e=this.l,br=this.br;if(!this.ab||c.sol||!e||e.v!=c.via||c.via.anel)return false;
  if(c.dir!=e.dir){if((e.s-c.s)*e.dir<14){c.v=Math.max(18,c.v-45*dt);c.s+=c.dir*c.v*AJ.KV*dt}else{c.dir=e.dir;c.volta=1.6;c.v=12}}
  if(c.dir==e.dir){const g=(e.s-c.s)*c.dir-9-(this.comp+c.c)/2,q=Math.abs(this.v)+Math.max(-40,Math.min(55,g*1.5));c.v+=Math.max(-95*dt,Math.min(60*dt,Math.max(0,Math.min(165,q))-c.v));c.s+=c.dir*c.v*AJ.KV*dt;const fx=c.via.faixas,lat=Math.max(Math.min(...fx)*.6,Math.min(c.via.half-.6,Math.abs(e.px)));c.f+=(lat-c.f)*Math.min(1,dt*1.5)}
  if(c.s<6||c.s>c.via.L-6)return false;if(c.volta>0)c.volta-=dt;const p=br.ponto(c.via,c.s,c.f*c.dir,this._p2||(this._p2={})),k=Math.min(1,dt*(c.volta>0?4:14));c.x+=(p.x-c.x)*k;c.y+=(p.y-c.y)*k;c.z+=(p.z-c.z)*k;c.h+=volta(p.h+(c.dir<0?Math.PI:0)-c.h)*Math.min(1,dt*(c.volta>0?4:12));this.encosta(c,c.x-this.x,c.z-this.z);return true}
 /* ---------- GPS ---------- */
 destino(id){this.arvore=id?this.br.rotasAte(id):null;this.alvoId=id;this.gps=null;this.rumo()}
 rumo(){const A=this.arvore;if(!A){this.gps=null;return}const br=this.br,[c,d,dr]=br.cidadePerto(this.x,this.z);let e=this.l;if(!e||e.a>20){e=null;for(let r=60;r<1000&&!e;r*=1.9)e=br.perto(this.x,this.z,r)}
  const P=[];let dist=0,txt='',km=0;const anda=(v,s,dir,fim)=>{const k=v.faixas?v.faixas.at(-1):2.5;while(P.length<70&&(fim-s)*dir>0){const q=br.ponto(v,s,this.faixaG(v,s,dir,k)*dir);P.push([q.x,q.z,q.y]);s+=dir*9}},anel=(c,a0,a1)=>{let arc=(a0-a1)%(2*Math.PI);if(arc<=.02)arc+=2*Math.PI;for(let q=7;q<arc*RUA1-3&&P.length<70;q+=7){const a=a0-q/RUA1;P.push([c.x+Math.sin(a)*(RUA1+1.6),c.z-Math.cos(a)*(RUA1+1.6),c.y])}},patio=c=>c.patios[0];
  const sq=A.q,poeS=()=>{const p=br.ponto(sq.v,sq.s,sq.l*(sq.v.half+12));P.push([p.x,p.z,p.y])};
  if(sq&&e&&e.v==sq.v&&!(e.v.a==c.id&&d<RCID*.35)){const v=e.v,q=sq.s-e.s,dir=q>=0?1:-1,g=Math.abs(q);anda(v,e.s+dir*8,dir,sq.s-dir*24);if(P.length<69)poeS();this.gps={via:v,dir};Object.assign(this.gps,{P,dist:g,km:Math.round(g*v.kmM),txt:e.dir!=dir&&e.a<2&&g>60?'Faça o retorno':g<420?`Entre à ${sq.l*dir>0?'direita':'esquerda'}`:`Siga pela ${viaCurta(v.rota)}`});return}
  let cid,a0;if(e&&e.v.rota&&!(e.v.a==A.id&&e.s<8)&&!(e.v.b==A.id&&e.s>e.v.L-8)){const v=e.v,da=e.s+A.D[v.a],db=v.L-e.s+A.D[v.b];let dir=db<da?1:-1;const ou=this.gps?.via==v&&this.gps.dir!=dir&&Math.abs(da-db)<160?this.gps.dir:dir;dir=ou;cid=br.porId[dir>0?v.b:v.a];dist=dir>0?db:da;const r=dir>0?v.L-e.s:e.s;txt=e.dir!=dir&&e.a<2&&d>RCID?'Faça o retorno':r<260+cid.ex?cid.id==A.id?`Entrada de ${CIDADES[cid.id].n}`:'Rotatória à frente':`Siga pela ${viaCurta(v.rota)}`;km=dir>0?(v.L-e.s)*v.kmM:e.s*v.kmM;anda(v,e.s+dir*8,dir,dir>0?v.L-2:2);a0=cid.sai.find(s=>s.v==v).a;this.gps={via:v,dir}}
  else{cid=c;if(d>RCID+60){dist=d;txt='Volte para a estrada'}a0=Math.atan2(this.x-c.x,-(this.z-c.z));this.gps={via:null,dir:0};dist+=A.D[c.id]||0;if(d>RUA1+14&&d<RCID+60){const q=c.raios.reduce((m,a)=>Math.abs(volta(a-a0))<Math.abs(volta(m-a0))?a:m,c.raios[0]);for(let r=dr-6;r>RUA1+4;r-=8)P.push([c.x+Math.sin(q)*r,c.z-Math.cos(q)*r,c.y]);a0=q}}
  let n=0,cc=cid;while(cc&&P.length<70&&n++<4){if(cc.id==A.id){const p=patio(cc);anel(cc,a0,p.a);P.push([cc.x+Math.sin(p.a)*67,cc.z-Math.cos(p.a)*67,cc.y],[p.x,p.z,cc.y]);if(!txt||cc==c&&d<RCID)txt='Pare no Terminal';break}const v=A.pai[cc.id];if(!v)break;const s=cc.sai.find(s=>s.v==v);if(cc==c&&d<RCID&&!this.gps.via)txt=`Saída para ${CIDADES[s.o.id].n}`;anel(cc,a0,s.a);const dir=v.a==cc.id?1:-1;if(sq&&v==sq.v){anda(v,dir>0?6:v.L-6,dir,sq.s-dir*24);if(P.length<69)poeS();break}anda(v,dir>0?6:v.L-6,dir,dir>0?v.L-2:2);km+=0;cc=s.o;a0=cc.sai.find(s=>s.v==v).a}
  /* quilômetros reais até o fim */
  let u=cid?.id,g=0;while(u&&u!=A.id&&g++<250){const v=A.pai[u];if(!v)break;if(sq&&v==sq.v){km+=(v.a==u?sq.s:v.L-sq.s)*v.kmM;break}km+=v.rota.km;u=v.a==u?v.b:v.a}Object.assign(this.gps,{P,dist,txt,km:Math.round(km)})}
 /* faixa que o GPS indica: na praça, a da tag para quem tem, senão a primeira cabine */
 faixaG(v,s,d,k){const p=v.ped?.length?this.br.pedEm(v,s):null;return p?this.br.pedLat(p,s,d,k,this.tagOk||this.demo?PEDF(v).at(-1):PEDF(v)[0]):k}
 /* motorista automático (abertura e testes): segue o GPS ou a própria via */
 piloto(o={}){if(this.ab&&!o.foge)return{...this.piloto({...o,foge:1}),a:0,f:.6};const V=Math.max(4,this.v*AJ.KV),olha=Math.max(7,V*.62);let t=null;if(this.gps?.P?.length){let m=1e9,k=0;this.gps.P.forEach((p,i)=>{const d=(p[0]-this.x)**2+(p[1]-this.z)**2;if(i<14&&d<m){m=d;k=i}});for(let i=k;i<this.gps.P.length;i++){t=this.gps.P[i];if(Math.hypot(t[0]-this.x,t[1]-this.z)>olha&&Math.cos(Math.atan2(t[0]-this.x,-(t[1]-this.z))-this.h)>-.2)break}}
  else if(this.l){const e=this.l,S=e.s+e.dir*olha,p=this.br.ponto(e.v,S,(this.faixaG(e.v,S,e.dir,e.v.faixas.at(-1))+(o.d||0))*e.dir);t=[p.x,p.z]}if(!t)return{e:0,d:0,a:.5,f:0};
  if(this.l&&this.l.v.rota&&this.l.a<1&&this.gps?.dir==this.l.dir&&(this.l.s-this.l.v.L/2)*this.l.dir<this.l.v.L/2-90){const e=this.l,S=e.s+e.dir*olha,p=this.br.ponto(e.v,S,(this.faixaG(e.v,S,e.dir,e.v.faixas.at(-1))+(o.d||0))*e.dir);t=[p.x,p.z]}
  const a=volta(Math.atan2(t[0]-this.x,-(t[1]-this.z))-this.h),d=Math.hypot(t[0]-this.x,t[1]-this.z);let w=2*V*Math.sin(a)/Math.max(d,4);if(this.l&&this.l.a<.9&&!this.l.v.cid&&this.v>18&&Math.abs(this.l.psi)<.6)w-=(this.ajuda?this.l.k*V*AJ.AJUDA:0)-AJ.RECENTRA*this.l.psi;const g=Math.max(-1,Math.min(1,w/Math.max(.08,this.giroMax())));
  let lim=o.lim||Math.min(this.vmax,this.limite||60);if(this.l){const e=this.l;if(e.v.cid)lim=Math.min(lim,36);else{const r=e.dir>0?e.v.L-e.s:e.s;if(r<190)lim=Math.min(lim,30+r*.35);for(let q=8;q<70;q+=9){const k=Math.abs(this.br.em(e.v,e.v.K,e.s+e.dir*q));if(k>.003)lim=Math.min(lim,Math.sqrt(AJ.ADER*(this.ader||1)*this.giro*.62/k)/AJ.KV+q*.25)}}}
  if(this.pg&&!this.pg.ok&&this.pg.q>-3&&!(this.tagOk||this.demo)){const g=this.pg.q-(this.comp/2-2.5);lim=Math.min(lim,9+Math.max(0,g-1)*1.1)}
  if(this.lombEm(5+V*1.6)!=null)lim=Math.min(lim,26);
  const al=this.arvore&&this.gps?.P?.at(-1);if(al&&Math.hypot(al[0]-this.x,al[1]-this.z)<45&&this.gps.P.length<9)lim=Math.min(lim,24);if(Math.abs(a)>.7)lim=Math.min(lim,22);
  const sx=Math.sin(this.h),cz=-Math.cos(this.h);for(const c of this.carros){const A=c.x-this.x,B=c.z-this.z,f=A*sx+B*cz-(c.c+this.comp)/2,l=Math.abs(-A*cz+B*sx);if(f>-1&&f<10+V*1.5&&l<2.1+f*.01&&Math.cos(c.h-this.h)>-.3)lim=Math.min(lim,f<4?0:c.v*.95+Math.max(0,f-8)*.8)}
  return{e:Math.max(0,-g),d:Math.max(0,g),a:this.v<lim-1?1:0,f:this.v>lim+3?1:0}}
 quadro(dt){if(!this.on)return;if(!this.pausa){this.ac=Math.min(.12,this.ac+dt);while(this.ac>=AJ.DT&&!this.pausa){this.passo(AJ.DT);this.ac-=AJ.DT}}if(this.mundo)this.entre(()=>this.mundo.quadro(this,this.pausa?0:dt))}
 /* desenha entre o passo anterior e o atual: sem isso o carro treme em telas de 90 e 120 Hz */
 entre(f){const a=this.p0,q=this.ac/AJ.DT,g=this._g||(this._g={});if(!a||q>1||Math.hypot(a.x-this.x,a.z-this.z)>4||Math.abs(volta(this.h-a.h))>.5){f();return}for(const k of SUAVE)g[k]=this[k];for(const k of SUAVE)this[k]=k=='h'?a.h+volta(g.h-a.h)*q:a[k]+(g[k]-a[k])*q;
  for(const c of this.carros){c.bx=c.x;c.by=c.y;c.bz=c.z;c.bh=c.h;if(c.ax!=null){c.x=c.ax+(c.x-c.ax)*q;c.y=c.ay+(c.y-c.ay)*q;c.z=c.az+(c.z-c.az)*q;c.h=c.ah+volta(c.h-c.ah)*q}}try{f()}finally{for(const k of SUAVE)this[k]=g[k];for(const c of this.carros){c.x=c.bx;c.y=c.by;c.z=c.bz;c.h=c.bh}}}
}
