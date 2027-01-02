/* Por dentro do carro: painel, volante, colunas, teto e limpador, montados pelas medidas do vidro de cada carro.
   De dentro o carro de fora some e fica só o capô dele, que amassa junto. */
function medeCabine(corpo,M,alto){const pv=[],pl=[];for(const m of corpo.children)if(m.isMesh&&(m.material==M.vidro||m.material==M.lataria)){const a=m.geometry.attributes.position.array,L=m.material==M.vidro?pv:pl;for(let i=0;i<a.length;i+=3)L.push([a[i],a[i+1],a[i+2]])}
 let y0=1e9,y1=-1e9,zf=1e9;for(const p of pv){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}const meio=(y0+y1)/2;for(const p of pv)if(p[1]<meio)zf=Math.min(zf,p[2]);
 /* o vidro começa enterrado na lataria: vale a altura do capô */
 let yc=y0;for(const p of pl)if(Math.abs(p[2]-zf)<.5&&p[1]<y0+.28)yc=Math.max(yc,p[1]);y0=Math.min(yc,y1-.3);
 let zt=1e9,xt=.3,xb=.4;for(const p of pv){if(p[1]>y1-.2*(y1-y0)){zt=Math.min(zt,p[2]);xt=Math.max(xt,Math.abs(p[0]))}if(p[1]<meio)xb=Math.max(xb,Math.abs(p[0]))}
 /* carro baixo ganha teto mais alto por dentro, senão o painel tampa a pista */y1=Math.max(y1,y0+.56);const ez=Math.max(zf+.78,Math.min(zf+1.15,zt+.36),alto?zf+1.1:-1e9);return{y0,y1,zf,zt,xt,xb,ex:-xb*.44,ey:y0+Math.max(.36,(y1-y0)*.6),ez}}
function fazCabine(mundo,corpo,C){const alto=C.c>6,q=medeCabine(corpo,mundo.m,alto),{y0,y1,zf,zt,xt,xb,ex,ey,ez}=q,g=new THREE.Group(),F=new Forja(5),pre='#3b4147',cz='#525a61',top=y0+.05,zv=ez-.56,zd=zv-.07;
 const barra=(F,m,cor,a,b,w,d)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize())),c=A.add(B).multiplyScalar(.5);F.box(m,cor,w,v.length(),d,[c.x,c.y,c.z],[e.x,e.y,e.z])};
 /* painel, portas e assoalho */
 F.casco('fosco',pre,[[zf+.03,xb*.93,y0-.5,y0-.1,xb*.9,y0+.015],[zd-.1,xb*.99,y0-.5,top-.06,xb*.97,top],[zd,xb*.99,y0-.5,top-.1,xb*.97,top-.035]]);
 F.box('fosco',cz,xb*1.9,.035,.03,[0,top-.075,zd+.005]);F.box('fosco','#24282b',xb*2,.05,1.9,[0,y0+.005,zd+.95]);
 for(const l of[-1,1]){F.box('fosco',cz,.05,.16,2.2,[l*xb*.98,y0+.02,zd+.9]);barra(F,'fosco',cz,[l*xb*.93,y0-.03,zf+.06],[l*xt*.97,y1+.02,zt+.03],.065,.06)}
 /* rádio e saídas de ar */
 F.box('fosco','#0d0f10',.24,.085,.03,[Math.min(xb*.3,.25),top-.1,zd+.02]);F.box('painel','#2fae8c',.1,.028,.01,[Math.min(xb*.3,.25),top-.09,zd+.038]);for(const x of[xb*.72,-xb*.9])F.box('fosco','#0d0f10',.12,.05,.02,[x,top-.1,zd+.02]);
 /* forro do teto e quebra-sol */
 F.box('fosco','#8d8a80',xt*2,.035,1.7,[0,y1-.005,zt+.87]);F.box('fosco',cz,xt*2,.05,.05,[0,y1-.01,zt+.03]);
 /* mostradores virados para o motorista */
 const my=Math.max(y0+.03,ey-(alto?.42:.31)),mz=zd+.045,inc=-.42;F.box('fosco','#1a1e21',.29,.14,.05,[ex,my-.008,mz-.03],[inc,0,0]);F.box('fosco',cz,.3,.012,.05,[ex,my+.064,mz-.034],[.1,0,0]);F.box('fosco',pre,.27,Math.max(.05,my-y0),.07,[ex,(my+y0)/2-.05,mz-.06]);
 const pont=[];for(const[i,x]of[[0,ex-.068],[1,ex+.068]]){const D=new THREE.Group(),f=new Forja(1);f.add('painel',new THREE.CircleGeometry(.068,20),'#0b1512');for(let k=0;k<9;k++){const a=(225-k*33.75)*Math.PI/180;f.box('painel',i&&k>6?'#e0452f':'#cfe8dc',.016,.004,.002,[Math.cos(a)*.056,Math.sin(a)*.056,.003],[0,0,a])}D.add(mundo.monta('mostrador',f.fim()));const n=new Forja(1);n.box('painel','#ff7a2b',.052,.005,.002,[.024,0,.006]);n.box('painel','#3a4046',.014,.014,.003,[0,0,.007]);const N=mundo.monta('ponteiro',n.fim());D.add(N);pont.push(N);D.position.set(x,my,mz+.004);D.rotation.x=inc;D.scale.setScalar(.84);g.add(D)}
 g.add(mundo.monta('cabine',F.fim()));
 /* volante: gira com as rodas */
 const V=new THREE.Group(),v=new Forja(2),r=alto?.215:.18;v.add('fosco',new THREE.TorusGeometry(r,.016,7,28),'#3a4045');for(const a of[0,Math.PI,-Math.PI/2])v.box('fosco','#4a5157',r*.95,.034,.014,[Math.cos(a)*r*.5,Math.sin(a)*r*.5,-.012],[0,0,a]);v.cil('fosco','#3f464b',.052,.058,.03,[0,0,-.005],[Math.PI/2,0,0],16);v.box('painel','#f4c518',.03,.012,.004,[0,r,.016]);const vg=mundo.monta('volante',v.fim());V.add(vg);V.position.set(ex,Math.min(ey-.4,y0-.03),zv);V.rotation.x=alto?-.75:-.38;g.add(V);
 /* limpadores: só trabalham na chuva */
 const L=new THREE.Group(),h=Math.hypot(y1-y0,zt-zf),lim=[];L.position.set(0,y0+.02,zf-.02);L.rotation.x=Math.atan2(zt-zf,y1-y0);for(const x of[-xb*.62,xb*.12]){const w=new Forja(3),t=h*.82;w.box('fosco','#101314',.012,t,.01,[0,t/2,0]);w.box('fosco','#050606',.02,t*.72,.014,[0,t*.62,.008]);const o=mundo.monta('limpador',w.fim());o.position.x=x;L.add(o);lim.push(o)}g.add(L);
 /* capô: os triângulos da frente do carro de verdade, sem teto, colunas nem retrovisores */
 const capo=new THREE.Group();for(const m of corpo.children){if(!m.isMesh||m.material==mundo.m.vidro||/luz/.test(Object.keys(mundo.m).find(k=>mundo.m[k]==m.material)||''))continue;const A=m.geometry.attributes,a=A.position.array,I=[];for(let i=0;i<a.length;i+=9)if((a[i+2]+a[i+5]+a[i+8])/3<zf+.25&&Math.max(a[i+1],a[i+4],a[i+7])<y0+.1)I.push(i);if(!I.length)continue;const G=new THREE.BufferGeometry();for(const k of['position','normal','color']){const o=A[k].array,n=new Float32Array(I.length*9);I.forEach((i,j)=>n.set(o.subarray(i,i+9),j*9));G.setAttribute(k,new THREE.BufferAttribute(n,3))}const c=new THREE.Mesh(G,m.material);c.receiveShadow=true;c.frustumCulled=false;capo.add(c)}
 g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.userData.fixo=1;o.frustumCulled=false}});g.add(capo);return Object.assign(g,{q,pont,vol:vg,lim,tl:0})}
