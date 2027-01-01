/* Fuga da polícia. Começa quando o jogador não encosta (ab.fuga=1) e acaba quando ele some da vista ou é cercado.
   As viaturas seguem o rastro que o carro deixou: assim valem também no mato, nas ruas e nas rotatórias, sem atravessar nada.
   ab.est = estrelas (1 a 5), ab.visto = alguma viatura enxerga o carro, ab.some = segundos fora da vista. */
const FUGA={QUER:[0,1,2,3,3,4],SOBE:20,ESPERA:e=>6+e*2};
Object.assign(Corrida.prototype,{
 rastro(){const A=this.ab,T=A.tr||(A.tr=[]),u=T[T.length-1],d=u?Math.hypot(this.x-u.x,this.z-u.z):0;if(!u||d>4){T.push({x:this.x,z:this.z,y:this.y,f:!this.l||this.l.a>1.5?1:0,d:u?u.d+d:0});if(T.length>240)T.shift()}A.D=u?u.d+d:0},
 /* ponto do rastro a td metros do começo */
 noRastro(td,o){const A=this.ab,T=A.tr,n=T.length;let i=n-1;while(i>0&&T[i].d>td)i--;const a=T[i],b=T[i+1]||{x:this.x,z:this.z,y:this.y,f:a.f,d:Math.max(A.D,a.d+.01)},k=Math.max(0,Math.min(1,(td-a.d)/(b.d-a.d||1)));o.x=a.x+(b.x-a.x)*k;o.z=a.z+(b.z-a.z)*k;o.y=a.y+(b.y-a.y)*k;o.f=a.f;if(Math.hypot(b.x-a.x,b.z-a.z)>.5)o.h=Math.atan2(b.x-a.x,-(b.z-a.z));else o.h=T[i-1]?Math.atan2(a.x-T[i-1].x,-(a.z-T[i-1].z)):this.h;return o},
 pertoRastro(c,r){let m=r*r,t=null;for(const p of this.ab.tr){const d=(p.x-c.x)**2+(p.z-c.z)**2;if(d<m){m=d;t=p.d}}return t},
 comecaFuga(){const A=this.ab;Object.assign(A,{fuga:1,est:/pedagio|bat|contra|aduana/.test(A.m)?2:1,tE:0,some:0,visto:1,tR:2,tB:8,tH:0,par:0,Dv:A.D});this.ev('fuga',A)},
 sobeEst(max){const A=this.ab;if(A.est>=max)return;A.est++;A.tE=0;this.ev('estrela',A)},
 /* bateu de frente em alguém durante a fuga */
 bateuFuga(c){const A=this.ab;if(A.tH>0)return;A.tH=6;this.sobeEst(c.t=='viatura'?5:4)},
 fuga(dt,v){const A=this.ab,e=this.l,P=this.carros.filter(c=>c.pol);A.tH=Math.max(0,A.tH-dt);
  /* quem enxerga: menos longe no mato, na cidade e à noite */
  const h=this.hora%24,mato=!e||e.a>9,R=(mato?48:this.cid?62:112)*(h<5.5||h>18.5?.78:1);let m=1e9,perto=null;for(const c of this.carros)if((c.pol||c.blq)&&!c.sol){const d=Math.hypot(c.x-this.x,c.z-this.z);if(d<m){m=d;if(c.pol)perto=c}}
  if(perto)A.c=perto;A.visto=m<R?1:0;if(A.visto){A.Dv=A.D;A.some=Math.max(0,A.some-dt*3);if((A.tE+=dt)>FUGA.SOBE)this.sobeEst(3)}else if((A.some+=dt)>FUGA.ESPERA(A.est)){this.fimFuga();this.tPol=90;this.ev('despistou',A);return}
  /* cercado: quase parado com viatura encostada */
  if((v<12||this.v<0)&&m<12+this.comp/2){if((A.par+=dt)>(v<2.5?1:2.2)){this.fimFuga();this.ev('pego',A);return}}else A.par=Math.max(0,A.par-dt);
  /* reforço: quem está de plantão no pedágio, ou uma viatura que chega por trás */
  if((A.tR-=dt)<0&&A.visto&&P.length<FUGA.QUER[A.est]){A.tR=5;const g=this.carros.find(c=>c.est&&!c.sol&&(c.x-this.x)**2+(c.z-this.z)**2<3600);if(g){g.est=null;g.pol=1;g.fp=g.f;g.td=null}
   else{let td=A.D-95;for(const c of P)if(c.td!=null)td=Math.min(td,c.td-24);if(td>A.tr[0].d+3){const o=this.noRastro(td,{}),[c,l]=DIM.viatura,s=this.br.perto(o.x,o.z,30,e?.v.id??-1);if(s&&(o.x-this.x)**2+(o.z-this.z)**2>3600)this.carros.push({t:'viatura',pol:1,td,lo:0,c,l,v:Math.max(40,v),vc:70,via:s.v,s:s.s,dir:1,f:s.la,fp:s.v.faixas?s.v.faixas.at(-1):1.6,x:o.x,z:o.z,y:o.y,h:o.h,id:this.nid=(this.nid||0)+1,esp:0});else A.tR=1}else A.tR=1}}
  /* bloqueio na pista, de três estrelas para cima */
  if(A.bl){if(!e||e.v!=A.bl.v)A.bl=null;else if((e.s-A.bl.s)*A.bl.d>12){A.bl=null;this.sobeEst(5)}}
  if(A.est>2&&A.visto&&!A.bl&&(A.tB-=dt)<0)A.tB=this.bloqueio(A)?26:1.5},
 /* viaturas atravessadas 330 m à frente. Fecha a mão do jogador; com cinco estrelas, a pista toda. O acostamento fica livre */
 bloqueio(A){const e=this.l,v=e?.v,br=this.br;if(!e||!v.rota||v.cid||v.anel||e.a>1)return false;const d=e.dir,s=e.s+d*330;if(s<90||s>v.L-90||v.ped?.length&&br.pedEm(v,s,160))return false;for(const L of[v.prf,v.postos,v.sit])if(L?.some(p=>Math.abs(p.s+20-s)<90))return false;const m=br.ponto(v,s,0),q=br.perto(m.x,m.z,20,v.id);if(!q||q.pt)return false;
  const[c,l]=DIM.viatura;for(const k of A.est>4?[1,-1]:[1])v.faixas.forEach((f,i)=>{const S=s+d*(k<0?11:0)+i*d*3,o=br.ponto(v,S,f*d*k);this.carros.push({t:'viatura',blq:1,c,l,v:0,vc:70,via:v,s:S,dir:d*k,f,x:o.x,z:o.z,y:o.y+.02,h:o.h+Math.PI/2+(i%2?.25:-.2),id:this.nid=(this.nid||0)+1,esp:0})});
  A.bl={v,s,d};this.ev('bloqueio',A);return true},
 persegue(c,dt){const A=this.ab;if(c.sol){this.solto(c,dt);c.tz=(c.tz||0)+dt;if(c.tz>4.5){c.sol=null;c.tz=0;c.zb=1;c.td=null}this.encosta(c,c.x-this.x,c.z-this.z);return true}
  if(c.td==null){const t=this.pertoRastro(c,c.zb?45:14);if(t==null){if(c.zb){c.pol=0;c.zb=0;this.devolve(c);return true}return this.segue(c,dt)}c.td=Math.min(t,A.D-8);c.volta=1.6;c.lo=0;c.zb=0}
  const q=this._pg||(this._pg={}),q2=this._pg2||(this._pg2={}),KV=AJ.KV,V=c.v*KV;this.noRastro(c.td,q);this.noRastro(c.td+4+V*.5,q2);
  let n=0;for(const o of this.carros)if(o!=c&&o.pol&&!o.sol&&o.td!=null&&(o.td>c.td||o.td==c.td&&o.id<c.id))n++;
  const g0=5+V*.22+n*8+(this.comp+c.c)/2,gap=A.D-c.td-g0;let cap=Math.min(150+A.est*4,Math.max(62,this.vmax)*(.87+.03*A.est));if(q.f||q2.f)cap=Math.min(cap,AJ.VFORA*this.barro*.8);
  const k=Math.abs(volta(q2.h-q.h))/(4+V*.5);if(k>.004)cap=Math.min(cap,Math.max(20,Math.sqrt(15*(this.chuva?.8:1)/k)/KV));
  let alvo=Math.abs(this.v)+Math.max(-45,Math.min(60,gap*1.6));if(!A.visto){cap=Math.min(cap,62);if(c.td>=A.Dv-3)alvo=0}
  /* desvia do trânsito e não atropela ninguém */
  const sx=Math.sin(c.h),cz=-Math.cos(c.h);let lo=n%2?1.5:0;for(const o of[this,...this.carros]){if(o==c||o.pol&&!o.sol)continue;const a=o.x-c.x,b=o.z-c.z,al=a*sx+b*cz,la=-a*cz+b*sx,cc=o.c||o.comp;if(al<=0||al>14+V*1.1||Math.abs(la)>2.7)continue;const fr=al-(c.c+cc)/2,me=Math.cos(o.h-c.h)*(o.v||0);if(o!=this)lo=c.lo+(la>0?-2:2);if(Math.abs(la)<1.95)cap=Math.min(cap,o==this?Math.max(0,me+(fr-4)*2.4):Math.max(fr<2?0:6,me+Math.max(0,fr-3)*3))}
  c.lo+=Math.max(-3.6*dt,Math.min(3.6*dt,Math.max(-3.2,Math.min(3.2,lo))-c.lo));
  c.v+=Math.max(-115*dt,Math.min(44*dt,Math.max(0,Math.min(cap,alvo))-c.v));c.td=Math.min(A.D-3,c.td+c.v*KV*dt);this.noRastro(c.td,q);if(c.volta>0)c.volta-=dt;
  const w=Math.min(1,dt*(c.volta>0?4:12)),x=q.x+Math.cos(q.h)*c.lo,z=q.z+Math.sin(q.h)*c.lo;c.x+=(x-c.x)*w;c.z+=(z-c.z)*w;c.y+=(q.y-c.y)*w;c.h+=volta(q.h-c.h)*Math.min(1,dt*(c.volta>0?4:8));
  /* onde ela está na malha, para o trânsito abrir caminho */
  if((c.tq=(c.tq||0)+1)%12==1){const e=this.br.perto(c.x,c.z,25,c.via.id);if(e){c.via=e.v;c.s=e.s;c.dir=Math.cos(c.h-e.th)>=0?1:-1;c.f=e.la*c.dir}}else c.s+=c.dir*c.v*KV*dt;
  this.encosta(c,c.x-this.x,c.z-this.z);return true},
 /* viatura volta a ser trânsito comum; longe da estrada, sai de cena */
 devolve(c){const e=this.br.perto(c.x,c.z,40,c.via.id);c.pol=0;c.td=null;c.zb=0;if(!e||e.v.anel||e.v.cid||!e.v.faixas){const i=this.carros.indexOf(c);if(i>=0)this.carros.splice(i,1);return}c.via=e.v;c.s=e.s;c.dir=Math.cos(c.h-e.th)>=0?1:-1;c.f=e.v.faixas.at(-1);c.f0=null;c.vc=68;c.v=Math.min(c.v,50);c.volta=3;c.esp=0},
 fimFuga(){for(const c of this.carros.filter(c=>c.pol))this.devolve(c);this.ab=null;this.tPol=60;this.tExc=this.tCon=this.tBa=0}
});
