/* Por dentro do carro: painel, volante, colunas, teto e limpador, montados pelas medidas do vidro de cada carro.
   De dentro o carro de fora some e fica só o capô dele, que amassa junto. */
function medeCabine(corpo,M){const pv=[],pl=[];for(const m of corpo.children)if(m.isMesh&&(m.material==M.vidro||m.material==M.lataria)){const a=m.geometry.attributes.position.array,L=m.material==M.vidro?pv:pl;for(let i=0;i<a.length;i+=3)L.push([a[i],a[i+1],a[i+2]])}
 let y0=1e9,y1=-1e9,zf=1e9;for(const p of pv){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}const meio=(y0+y1)/2;for(const p of pv)if(p[1]<meio)zf=Math.min(zf,p[2]);
 /* o vidro começa enterrado na lataria: vale a altura do capô */
 let yc=y0;for(const p of pl)if(Math.abs(p[2]-zf)<.5&&p[1]<y0+.28)yc=Math.max(yc,p[1]);y0=Math.min(yc,y1-.3);
 let zt=1e9,xt=.3,xb=.4;for(const p of pv){if(p[1]>y1-.2*(y1-y0)){zt=Math.min(zt,p[2]);xt=Math.max(xt,Math.abs(p[0]))}if(p[1]<meio)xb=Math.max(xb,Math.abs(p[0]))}
 /* carro baixo ganha teto mais alto por dentro, senão o painel tampa a pista */
 y1=Math.max(y1,y0+.58);const ez=Math.max(zf+.98,Math.min(zf+1.2,zt+.5));zt=Math.max(zt,ez-.42);return{y0,y1,zf,zt,xt,xb,ex:-xb*.44,ey:y0+Math.max(.37,(y1-y0)*.6),ez}}
/* medidas do volante, a partir dos olhos: fica sempre à frente do painel, com folga */
const VOL3=alto=>alto?{r:.2,y:-.352,z:-.47,t:-.55}:{r:.172,y:-.348,z:-.5,t:-.36},PAI3={z:-.68,y:-.318,t:-.34,w:.35,h:.15};
function fazCabine(mundo,corpo,C,cor){const alto=C.c>6,q=medeCabine(corpo,mundo.m),{y0,y1,zf,zt,xt,xb,ex,ey,ez}=q,g=new THREE.Group(),F=new Forja(5);
 /* acabamento: antigo com chapa da cor do carro, de luxo com couro, e o resto em plástico de dois tons */
 const antigo=/^(velho|besouro|perua|brazilia|chevetao|unno|goll|opalla)$/.test(C.k),luxo=!alto&&C.p>=18000,pre=alto?'#454b50':'#353a3f',meio=antigo?cor:luxo?'#8a5a34':alto?'#6a7075':'#5b636a',cz='#565e65',esc='#15181a',prata='#b9c0c4';
 const zd=ez+PAI3.z+.02,top=Math.max(y0+.05,ey-.4),px=ex,py=ey+PAI3.y,ps=ez+PAI3.z+.045;
 const barra=(m,c0,a,b,w,d)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize())),c=A.add(B).multiplyScalar(.5);F.box(m,c0,w,v.length(),d,[c.x,c.y,c.z],[e.x,e.y,e.z])};
 /* painel: tampo, faixa do meio e parte de baixo recuada */
 const L=xb*.97;F.casco('fosco',pre,[[zf+.03,L*.95,y0-.5,y0-.1,L*.93,Math.min(top,y0+.015)],[zf+.14,L,y0-.5,top-.06,L*.98,top-.01],[zd-.05,L,y0-.5,top-.05,L*.98,top],[zd,L,y0-.5,top-.05,L*.98,top-.022]]);
 F.box('fosco',meio,L*1.96,.085,.02,[0,top-.085,zd+.004]);F.box('fosco',prata,L*1.96,.005,.024,[0,top-.04,zd+.004]);F.box('fosco',prata,L*1.96,.005,.024,[0,top-.13,zd+.004]);
 F.box('fosco','#26292c',xb*2,.05,1.9,[0,y0-.48,zd+.95]);
 /* central: rádio, botões e saídas de ar */
 const cx=Math.min(ex+PAI3.w/2+.16,xb*.35);F.box('fosco',esc,.2,.17,.02,[cx,top-.115,zd+.014]);F.box('painel','#0c2a22',.1,.032,.004,[cx,top-.065,zd+.026]);for(let k=0;k<5;k++)F.box('painel','#45c79f',.01,.006+k%3*.006,.003,[cx-.03+k*.015,top-.067,zd+.029]);for(const l of[-1,1])F.cil('fosco',prata,.012,.014,.018,[cx+l*.073,top-.066,zd+.032],[Math.PI/2,0,0],12);for(let k=0;k<5;k++)F.box('fosco','#4a5157',.026,.016,.008,[cx-.064+k*.032,top-.104,zd+.027]);for(let k=0;k<3;k++)F.cil('fosco','#59616a',.017,.019,.016,[cx-.055+k*.055,top-.155,zd+.03],[Math.PI/2,0,0],12);
 const ar=(x,w)=>{F.box('fosco',esc,w,.056,.012,[x,top-.085,zd+.016]);for(let k=0;k<4;k++)F.box('fosco','#656d74',w-.014,.004,.012,[x,top-.066-k*.0125,zd+.022],[.5,0,0])};ar(-L*.9,Math.min(.11,(L+ex-PAI3.w/2)*1.1+.05));ar(L*.88,.12);
 /* porta-luvas do passageiro */
 const gx=(cx+.1+L*.8)/2,gw=Math.max(.12,L*.8-cx-.16);F.box('fosco',esc,gw+.01,.006,.012,[gx,top-.15,zd+.006]);F.box('fosco',cz,gw,.13,.012,[gx,top-.222,zd+.004]);F.box('fosco',prata,.05,.01,.012,[gx,top-.172,zd+.014]);
 /* portas: peitoril, puxador e revestimento */
 for(const l of[-1,1]){F.box('fosco',pre,.05,.05,2,[l*xb*.985,y0+.015,zd+1]);F.box('fosco',meio,.03,.16,1.9,[l*xb*.985,y0-.1,zd+.98]);F.box('fosco',pre,.04,.34,1.9,[l*xb*.985,y0-.33,zd+.98]);F.box('fosco',esc,.045,.03,.24,[l*(xb*.985-.035),y0-.06,zd+.5]);barra('fosco',cz,[l*xb*.94,y0-.02,zf+.07],[l*xt*.97,y1+.02,zt+.03],.055,.05)}
 /* console com o câmbio */
 F.box('fosco',pre,.2,.24,.8,[0,y0-.36,zd+.42]);F.box('fosco',meio,.16,.012,.3,[0,y0-.235,zd+.26]);barra('fosco',prata,[0,y0-.24,zd+.26],[0,y0-.11,zd+.28],.014,.014);F.bola('fosco',esc,.026,[0,y0-.1,zd+.282],1);
 /* forro do teto */
 F.box('fosco','#a8a498',xt*2,.035,1.7,[0,y1+.012,zt+.87]);F.box('fosco','#8b877c',xt*2,.04,.05,[0,y1+.008,zt+.03]);
 /* caixa dos mostradores: base no painel, moldura e aba contra o sol */
 const W=PAI3.w,H=PAI3.h;F.box('fosco',pre,W*.86,Math.max(.04,py-H*.3-top+.06),.07,[px,(py-H*.3+top-.06)/2,zd-.03]);{const e=new THREE.Euler(PAI3.t,0,0),P=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).applyEuler(e);return[px+v.x,py+v.y,ps-.005+v.z]};F.box('fosco',esc,W+.02,H+.02,.03,P(0,0,-.02),[PAI3.t,0,0]);F.box('fosco',cz,W+.036,.014,.05,P(0,H/2+.014,.006),[PAI3.t,0,0]);F.box('fosco',cz,W+.036,.01,.03,P(0,-H/2-.012,-.006),[PAI3.t,0,0]);for(const l of[-1,1])F.box('fosco',cz,.01,H+.03,.036,P(l*(W/2+.013),0,-.002),[PAI3.t,0,0]);
  const t=new THREE.Mesh(mundo.gMost||(mundo.gMost=new THREE.PlaneGeometry(W,H)),mundo.m.mostra);t.position.set(...P(0,0,.001));t.rotation.x=PAI3.t;g.add(t)}
 const fixo=mundo.monta('cabine',F.fim());g.add(fixo);
 /* volante: a coluna fica parada e o aro gira com as rodas */
 const D=VOL3(alto),V=new THREE.Group(),v=new Forja(2),r=D.r,co=new Forja(4),aro=luxo?'#2b2422':antigo?'#26292b':'#2e3337';v.add('fosco',new THREE.TorusGeometry(r,antigo?.0115:.015,8,36),aro);if(luxo)for(const a of[.35,Math.PI-.35])v.box('fosco',meio,.05,.033,.033,[Math.cos(a)*r,Math.sin(a)*r,0],[0,0,a+Math.PI/2]);
 for(const a of antigo?[0,Math.PI]:[-.12,Math.PI+.12,-Math.PI/2])v.box('fosco',antigo?prata:cz,r*.97,antigo?.016:.03,.011,[Math.cos(a)*r*.5,Math.sin(a)*r*.5,-.008],[0,0,a]);v.cil('fosco',aro,r*.22,r*.26,.03,[0,0,-.003],[Math.PI/2,0,0],18);v.cil('fosco',antigo?cor:prata,.017,.017,.006,[0,0,.014],[Math.PI/2,0,0],14);
 const vg=mundo.monta('volante',v.fim());co.cil('fosco',esc,.03,.036,.15,[0,0,-.1],[Math.PI/2,0,0],12);for(const l of[-1,1]){co.box('fosco',esc,.1,.009,.009,[l*.075,-.012,-.05],[0,0,l*.05]);co.box('fosco','#3a4045',.018,.012,.012,[l*.125,-.0095,-.05],[0,0,l*.05])}V.add(vg,mundo.monta('coluna',co.fim()));V.position.set(ex,ey+D.y,ez+D.z);V.rotation.x=D.t;g.add(V);
 /* limpadores: só trabalham na chuva */
 const Lp=new THREE.Group(),h=Math.hypot(y1-y0,zt-zf),lim=[];Lp.position.set(0,y0+.02,zf-.02);Lp.rotation.x=Math.atan2(zt-zf,y1-y0);for(const x of[-xb*.62,xb*.12]){const w=new Forja(3),t=h*.82;w.box('fosco','#101314',.012,t,.01,[0,t/2,0]);w.box('fosco','#050606',.02,t*.72,.014,[0,t*.62,.008]);const o=mundo.monta('limpador',w.fim());o.position.x=x;Lp.add(o);lim.push(o)}g.add(Lp);
 /* capô: os triângulos da frente do carro de verdade, sem teto, colunas nem retrovisores */
 const capo=new THREE.Group();for(const m of corpo.children){if(!m.isMesh||m.material==mundo.m.vidro||/luz/.test(Object.keys(mundo.m).find(k=>mundo.m[k]==m.material)||''))continue;const A=m.geometry.attributes,a=A.position.array,I=[];for(let i=0;i<a.length;i+=9)if((a[i+2]+a[i+5]+a[i+8])/3<zf+.25&&Math.max(a[i+1],a[i+4],a[i+7])<y0+.1)I.push(i);if(!I.length)continue;const G=new THREE.BufferGeometry();for(const k of['position','normal','color']){const o=A[k].array,n=new Float32Array(I.length*9);I.forEach((i,j)=>n.set(o.subarray(i,i+9),j*9));G.setAttribute(k,new THREE.BufferAttribute(n,3))}const c=new THREE.Mesh(G,m.material);c.receiveShadow=true;c.frustumCulled=false;capo.add(c)}
 g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.userData.fixo=1;o.frustumCulled=false}});g.add(capo);return Object.assign(g,{q,vol:vg,roda3d:V,fixo,lim,tl:0})}
/* mostradores: velocímetro, conta-giros, velocidade em número, marcha e limite da via, numa tela só */
function pintaMostra(T,s){const c=T.image,x=c.getContext('2d'),v=Math.round(Math.abs(s.v)),lim=Math.round(s.limite||60),passou=s.v>lim+7,ch=[v,Math.round(s.rpm*40),s.mg,lim,s.carro].join();if(T.ch==ch)return;T.ch=ch;
 x.setTransform(1,0,0,1,0,0);x.fillStyle='#0a100e';x.fillRect(0,0,700,300);const M=Math.ceil(CARROS[s.carro].vmax*1.15/40)*40,A=f=>(135+Math.min(1,Math.max(0,f))*270)*Math.PI/180;x.textAlign='center';x.textBaseline='middle';
 const dial=(X,f,n,rot,red,uni)=>{const Y=150,R=132;x.fillStyle='#121c19';x.beginPath();x.arc(X,Y,R,0,7);x.fill();x.strokeStyle='#5c6b66';x.lineWidth=4;x.stroke();x.lineWidth=9;x.strokeStyle='#e2452f';x.beginPath();x.arc(X,Y,R-11,A(red),A(1));x.stroke();for(let i=0;i<=n*2;i++){const a=A(i/n/2),g=i%2?14:24;x.strokeStyle='#eef5f1';x.lineWidth=i%2?3:5;x.beginPath();x.moveTo(X+Math.cos(a)*(R-8),Y+Math.sin(a)*(R-8));x.lineTo(X+Math.cos(a)*(R-8-g),Y+Math.sin(a)*(R-8-g));x.stroke()}x.fillStyle='#eef5f1';x.font='700 27px Estrada,sans-serif';rot.forEach((t,i)=>{const a=A(i/(rot.length-1));x.fillText(t,X+Math.cos(a)*(R-50),Y+Math.sin(a)*(R-50)+2)});x.fillStyle='#9db3ab';x.font='700 24px Estrada,sans-serif';x.fillText(uni,X,Y+88);const a=A(f);x.strokeStyle='#ff7a2b';x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(X-Math.cos(a)*16,Y-Math.sin(a)*16);x.lineTo(X+Math.cos(a)*(R-30),Y+Math.sin(a)*(R-30));x.stroke();x.lineCap='butt';x.fillStyle='#39443f';x.beginPath();x.arc(X,Y,15,0,7);x.fill()};
 dial(142,v/M,M/20,Array.from({length:M/40+1},(_,i)=>i*40),.999,'km/h');dial(558,s.rpm,8,[0,1,2,3,4,5,6,7,8],.86,'x1000');
 x.fillStyle=passou?'#ff6a55':'#ffffff';x.font='900 84px Estrada,sans-serif';x.fillText(v,350,56);x.fillStyle='#9db3ab';x.font='700 28px Estrada,sans-serif';x.fillText('km/h',350,106);
 x.fillStyle='#fff';x.beginPath();x.arc(350,162,40,0,7);x.fill();x.strokeStyle='#d3231f';x.lineWidth=9;x.beginPath();x.arc(350,162,35,0,7);x.stroke();x.fillStyle='#111';x.font=`900 ${lim>99?31:36}px Estrada,sans-serif`;x.fillText(lim,350,165);
 x.fillStyle='#f4c518';x.font='900 40px Estrada,sans-serif';x.fillText(s.mg||'R',350,229);T.needsUpdate=true}
