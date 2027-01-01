/* Estado da viagem, telas e ligação entre a estrada e a interface. */
{
const $=i=>document.getElementById(i),brl=v=>'R$ '+Math.round(v).toLocaleString('pt-BR'),CHAVE='brasil-na-estrada:1';
const CAP=Object.keys(CIDADES).filter(k=>!CIDADES[k].extra),TODAS=Object.keys(CIDADES);
const novo=()=>({v:1,carro:'besouro',cor:CORES[0],din:400,cid:'sao',comb:45,saude:100,hora:8,km:0,vis:{},alb:{},sab:{},cargas:[],ofertas:[],mel:{},buff:0,bat:0,mul:0,ent:0,n:0,fim:0,regs:{}});
let G=null,tela='titulo',cor=null,dest=null,rotaSel=null,mapaTodo=false,esc={carro:'besouro',cor:CORES[0]};
const CFG={som:true,radio:true,auto:matchMedia('(pointer:coarse)').matches,calmo:matchMedia('(prefers-reduced-motion:reduce)').matches};
const ler=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},grava=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const normaliza=s=>s&&s.v==1&&CIDADES[s.cid]?Object.assign(novo(),s):null;
const salvar=()=>{grava(CHAVE,G);window.claude?.hot?.snapshot?.(()=>({G}))};
const tanque=()=>CARROS[G.carro].tanque*(G.mel.tanque?1.4:1),vagas=()=>CARROS[G.carro].vagas+(G.mel.bagageiro?1:0),alcance=()=>G.comb*CARROS[G.carro].kml;
const dia=()=>Math.floor(G.hora/24)+1,relog=h=>{h=(h%24+24)%24;return String(h|0).padStart(2,'0')+'h'+String(Math.floor(h%1*6)*10).padStart(2,'0')};
const viz=c=>ROTAS.filter(r=>r.a==c||r.b==c).map(r=>({r,id:r.a==c?r.b:r.a})),balsa=r=>BALSA[[r.a,r.b].sort().join('-')];
const capV=()=>CAP.filter(c=>G.vis[c]).length,totV=()=>TODAS.filter(c=>G.vis[c]).length;
/* caminho mais curto */
function dist(de){const D={[de]:0},ant={},Q=new Set(TODAS);while(Q.size){let u=null;for(const k of Q)if(D[k]!=null&&(u==null||D[k]<D[u]))u=k;if(u==null)break;Q.delete(u);for(const{r,id}of viz(u)){const n=D[u]+(r.km||700);if(D[id]==null||n<D[id]){D[id]=n;ant[id]=u}}}return{D,ant}}
const primeiro=(de,para)=>{const{ant}=dist(de);let c=para;while(ant[c]&&ant[c]!=de)c=ant[c];return c};
function geraOfertas(){const R=rng(G.n*7919+hashStr(G.cid)),{D}=dist(G.cid),L=TODAS.filter(c=>D[c]>=60&&D[c]<1500&&c!='mcp');G.ofertas=[];for(let i=0;i<3&&L.length;i++){const lim=[450,900,1500][i],F=L.filter(c=>D[c]<lim),c=(F.length?F:L)[R()*(F.length||L.length)|0];L.splice(L.indexOf(c),1);G.ofertas.push({de:G.cid,para:c,n:CIDADES[G.cid].carga,km:D[c],val:Math.round((60+D[c]*.78)/5)*5,ok:100})}}
function mostra(t){tela=t;document.body.dataset.tela=t;for(const s of document.querySelectorAll('.tela'))s.hidden=s.id!=t;$('hud').hidden=t!='estrada';$('aviso').hidden=true;scrollTo(0,0);document.querySelectorAll('.rola').forEach(e=>e.scrollTop=0)}
let tAviso;function aviso(t,k=''){const a=$('aviso');a.textContent=t;a.className=k;a.hidden=false;clearTimeout(tAviso);tAviso=setTimeout(()=>a.hidden=true,2600)}
/* janela: acoes = [[texto, função, classe]] */
let voltaFoco;function janela(tit,html,acoes,k=''){voltaFoco=document.activeElement;$('jTit').textContent=tit;$('jCab').className='placa '+k;$('jTxt').innerHTML=html;const b=$('jAc');b.innerHTML='';for(const[t,f,c]of acoes){const e=document.createElement('button');e.textContent=t;e.className=c||'';e.onclick=()=>{Som.fx('clique');f()};b.append(e)}$('janela').hidden=false;b.firstChild?.focus({preventScroll:true})}
const fecha=()=>{$('janela').hidden=true;voltaFoco?.focus?.({preventScroll:true})};
const barra=(p,k)=>`<span class="barra ${k||''}${p<25?' baixa':''}"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></span>`;

/* ---------- Título ---------- */
function desenhaCarro(cv,t,k){const d=2,w=cv.clientWidth||150,h=cv.clientHeight||120;cv.width=w*d;cv.height=h*d;const x=cv.getContext('2d'),im=spriteCarro(t,k,false).im,s=Math.min(cv.width/im.width,cv.height/im.height);x.drawImage(im,(cv.width-im.width*s)/2,cv.height-im.height*s,im.width*s,im.height*s)}
function titulo(){mostra('titulo');const s=normaliza(ler(CHAVE));$('continuar').hidden=!s;if(s)$('continuar').textContent=`Continuar em ${CIDADES[s.cid].n}`;$('novo').className=s?'claro':'';demo()}
function demo(){const L=[['nat','jpa',16.2],['bsb','gyn',9],['rio','vix',15.5],['fsa','pnz',16.8],['flo','joi',10]],[a,b,h]=L[Math.random()*L.length|0],r=ROTAS.find(r=>r.a==a&&r.b==b)||ROTAS[5];pista.ev=()=>{};pista.iniciar({rota:r,de:r.a,para:r.b,seed:Date.now()%9999,hora:h,chuva:false,carro:'besouro',cor:CORES[0],mel:{bagageiro:1},comb:999,saude:100});pista.demo=true;pista.v=70;pista.inv=0;cor=null}
function garagem(){mostra('garagem');$('carros').innerHTML=Object.entries(CARROS).map(([k,c])=>`<button class="carro" data-c="${k}" aria-pressed="${esc.carro==k}"><canvas></canvas><b>${c.n}</b><span>${c.d}</span><small>${c.vmax} km/h · ${String(c.kml).replace('.',',')} km/L · ${c.vagas} ${c.vagas>1?'vagas':'vaga'}</small></button>`).join('');
 $('cores').innerHTML=CORES.map((k,i)=>`<button class="cor" style="background:${k}" data-k="${k}" aria-pressed="${esc.cor==k}" aria-label="Cor ${['amarela','azul','vermelha','verde','creme'][i]}"></button>`).join('');
 for(const b of $('carros').children){desenhaCarro(b.firstChild,b.dataset.c,esc.cor);b.onclick=()=>{esc.carro=b.dataset.c;Som.fx('clique');garagem()}}
 for(const b of $('cores').children)b.onclick=()=>{esc.cor=b.dataset.k;garagem()};
 const s=$('partida');if(!s.options.length){s.innerHTML=['Sul','Sudeste','Centro-Oeste','Nordeste','Norte'].map(r=>`<optgroup label="${r}">${TODAS.filter(c=>CIDADES[c].r==r&&c!='mcp').map(c=>`<option value="${c}">${CIDADES[c].n} (${CIDADES[c].uf})</option>`).join('')}</optgroup>`).join('');s.value='sao'}}
function comeca(){G=novo();G.carro=esc.carro;G.cor=esc.cor;G.cid=$('partida').value;G.comb=tanque();G.vis[G.cid]=1;geraOfertas();salvar();cidade();
 janela('Boa viagem!',`<p>Seu objetivo é carimbar o passaporte nas <b>27 capitais</b>. No caminho há mais 36 grandes cidades para conhecer.</p><p>Pegue encomendas para ganhar dinheiro, cuide da gasolina e escolha a próxima estrada no mapa.</p>`,[['Vamos lá',fecha]])}

/* ---------- Cidade ---------- */
function cidade(){const C=CIDADES[G.cid];mostra('cidade');pista.on=false;Som.toca(false);Som.motor(0,0,false);
 $('cNome').textContent=C.n;$('cUf').textContent=C.uf;$('cPonto').textContent=C.ponto;$('cFato').textContent=C.fato;
 const cv=$('postal');requestAnimationFrame(()=>{cv.width=Math.max(300,cv.clientWidth)*Math.min(2,devicePixelRatio||1);cv.height=Math.max(150,cv.clientHeight)*Math.min(2,devicePixelRatio||1);postal(cv,G.cid,G.hora%24)});pinta()}
function pinta(){const C=CIDADES[G.cid],T=tanque(),falta=T-G.comb,cheio=Math.ceil(falta*GAS),cons=Math.ceil((100-G.saude)*2.2);
 $('cDia').textContent=`Dia ${dia()}, ${relog(G.hora)}`;$('cDin').textContent=brl(G.din);$('cCap').textContent=`${capV()} de 27 capitais`;
 $('bComb').innerHTML=barra(G.comb/T*100);$('tComb').textContent=`Dá para uns ${Math.round(alcance())} km`;$('bSaude').innerHTML=barra(G.saude,'azul');$('tSaude').textContent=G.saude>80?'Carro em ordem':G.saude>40?'Precisa de cuidado':'Quase parando';
 const ab=$('abastece'),pg=Math.min(cheio,G.din);ab.textContent=falta<.5?'Tanque cheio':pg<cheio?`Abastecer ${brl(pg)}`:`Encher por ${brl(cheio)}`;ab.disabled=falta<.5||G.din<1;
 const cs=$('conserta'),pc=Math.min(cons,G.din);cs.textContent=G.saude>99?'Nada a consertar':`Consertar por ${brl(pc)}`;cs.disabled=G.saude>99||G.din<1;
 const co=$('come');co.innerHTML=`<b>${C.prato}</b><span>${G.sab[G.cid]?'Você já provou este prato':'Próxima viagem: fotos valem o dobro'}</span><em>${G.sab[G.cid]&&G.buff?'Provado':brl(25)}</em>`;co.disabled=G.buff||G.din<25;
 const nn=noite(G.hora)>.3;$('dorme').innerHTML=`<b>Dormir na pousada</b><span>${nn?'Saia de manhã, com a estrada clara':'Descansar até amanhã cedo'}</span><em>${brl(50)}</em>`;$('dorme').disabled=G.din<50;
 $('bico').innerHTML=`<b>Fazer um bico</b><span>Cinco horas de trabalho na cidade</span><em>+ ${brl(90)}</em>`;
 const linha=(c,i,b)=>`<li><div><b>${c.n[0].toUpperCase()+c.n.slice(1)}</b><span>para ${CIDADES[c.para].n} (${CIDADES[c.para].uf}), ${c.km} km${c.ok<100?`, ${c.ok}% inteira`:''}</span></div><em>${brl(c.val*c.ok/100)}</em>${b}</li>`;
 $('ofertas').innerHTML=G.ofertas.map((c,i)=>linha(c,i,`<button data-i="${i}" ${G.cargas.length>=vagas()?'disabled':''}>Levar</button>`)).join('')||'<li class="nada">Nenhuma encomenda nova por aqui. Siga viagem.</li>';
 $('levando').innerHTML=G.cargas.map((c,i)=>linha(c,i,`<button class="claro" data-i="${i}">Largar</button>`)).join('');$('vagas').textContent=`No carro: ${G.cargas.length} de ${vagas()} ${vagas()>1?'vagas':'vaga'}`;
 for(const b of $('ofertas').querySelectorAll('button'))b.onclick=()=>{G.cargas.push(G.ofertas.splice(b.dataset.i,1)[0]);Som.fx('clique');salvar();pinta()};
 for(const b of $('levando').querySelectorAll('button'))b.onclick=()=>{const c=G.cargas.splice(b.dataset.i,1)[0];if(c.de==G.cid)G.ofertas.push(c);salvar();pinta()};
 $('oficina').innerHTML=Object.entries(MELHORIAS).map(([k,m])=>`<li><div><b>${m.n}</b><span>${m.d}</span></div>${G.mel[k]?'<em>Instalado</em>':`<button data-k="${k}" ${G.din<m.p?'disabled':''}>${brl(m.p)}</button>`}</li>`).join('');
 for(const b of $('oficina').querySelectorAll('button'))b.onclick=()=>{G.din-=MELHORIAS[b.dataset.k].p;G.mel[b.dataset.k]=1;Som.fx('dinheiro');salvar();pinta()}}
const abastecer=()=>{const q=Math.min(tanque()-G.comb,G.din/GAS);G.comb+=q;G.din=Math.max(0,G.din-Math.ceil(q*GAS));Som.fx('tanque')};
const consertar=()=>{const p=Math.min(Math.ceil((100-G.saude)*2.2),G.din);G.saude=Math.min(100,G.saude+p/2.2+.5);G.din-=p;Som.fx('dinheiro')};

/* ---------- Mapa ---------- */
const mx=c=>(CIDADES[c].lon+74.5)*10,my=c=>(5.8-CIDADES[c].lat)*10;
function mapa(){mostra('mapa');rotaSel=null;const V=viz(G.cid);
 const ufs=new Set(TODAS.filter(c=>G.vis[c]).map(c=>CIDADES[c].uf));
 $('mLista').innerHTML=V.sort((p,q)=>p.r.km-q.r.km).map(({r,id})=>{const c=CIDADES[id],cg=G.cargas.some(k=>k.para==id),cam=G.cargas.some(k=>k.para!=id&&primeiro(G.cid,k.para)==id);return`<button data-id="${id}" aria-pressed="false"><b>${c.n} <small>${c.uf}</small></b><span>${r.km?r.km+' km, '+r.via:r.via}</span>${G.vis[id]?'<i>Visitada</i>':c.extra?'':'<i class="cap">Capital nova</i>'}${cg?'<i class="cg">Entrega aqui</i>':cam?'<i class="cg">Caminho da entrega</i>':''}</button>`}).join('');
 for(const b of $('mLista').children)b.onclick=()=>escolhe(b.dataset.id);
 desenhaMapa(ufs);$('mIr').disabled=true;$('mIr').textContent='Escolha o destino';$('mInfo').innerHTML=`<p>Você está em <b>${CIDADES[G.cid].n}</b>. Combustível para uns <b>${Math.round(alcance())} km</b>.</p>`}
function desenhaMapa(ufs=new Set(TODAS.filter(c=>G.vis[c]).map(c=>CIDADES[c].uf))){const V=viz(G.cid),sv=$('mSvg'),W=sv.clientWidth||340,H=sv.clientHeight||300,asp=W/H;
 let x0=0,x1=402,y0=0,y1=398;if(!mapaTodo){const P=[G.cid,...V.map(v=>v.id)];x0=Math.min(...P.map(mx));x1=Math.max(...P.map(mx));y0=Math.min(...P.map(my));y1=Math.max(...P.map(my));const q=Math.max(14,(x1-x0)*.2,(y1-y0)*.17);x0-=q;x1+=q;y0-=q*.8;y1+=q*.8}
 let w=x1-x0,h=y1-y0;if(w/h<asp){const n=h*asp;x0-=(n-w)/2;w=n}else{const n=w/asp;y0-=(n-h)/2;h=n}
 const u=w/W;sv.setAttribute('viewBox',`${x0} ${y0} ${w} ${h}`);const viz1=new Set(V.map(v=>v.id));
 let s=Object.entries(ESTADOS).map(([k,d])=>`<path d="${d}" class="uf${ufs.has(k)?' foi':''}" stroke-width="${u}"/>`).join('');
 for(const r of ROTAS){const at=r.a==G.cid||r.b==G.cid,sel=rotaSel==r;s+=`<path d="M${mx(r.a)} ${my(r.a)}L${mx(r.b)} ${my(r.b)}" class="via${at?' at':''}${sel?' sel':''}${r.tipo=='balsa'?' agua':''}" stroke-width="${u*(sel?7:at?4.5:2)}" ${r.tipo=='balsa'?`stroke-dasharray="${u*6} ${u*7}"`:''}/>`}
 const cor=(c)=>c==G.cid?'aqui':G.vis[c]?'foi':CIDADES[c].extra?'ext':'cap',rot=[];
 for(const c of TODAS)s+=`<circle cx="${mx(c)}" cy="${my(c)}" r="${u*(c==G.cid?9:viz1.has(c)?8:CIDADES[c].extra?3:4.5)}" class="p ${cor(c)}" stroke-width="${u*2}"/>`;
 for(const c of[G.cid,...viz1]){if(mapaTodo&&W<500&&c!=G.cid&&c!=dest)continue;const dir=c==G.cid?1:mx(c)>=mx(G.cid)?1:-1,nm=CIDADES[c].n,lw=nm.length*u*7.4;let X=mx(c)+dir*u*13,Y=my(c)+u*4.5,d=dir;if(d>0&&X+lw>x0+w){d=-1;X=mx(c)-u*13}else if(d<0&&X-lw<x0){d=1;X=mx(c)+u*13}let t=0;while(t++<8&&rot.some(k=>Math.abs(k.Y-Y)<u*15&&!(d>0?X+lw<k.a||X>k.b:X<k.a||X-lw>k.b)))Y+=u*8;rot.push({Y,a:d>0?X:X-lw,b:d>0?X+lw:X});s+=`<text x="${X}" y="${Y}" font-size="${u*14}" text-anchor="${d>0?'start':'end'}" stroke-width="${u*4}">${nm}</text>`}
 for(const k of G.cargas)s+=`<path d="M${mx(k.para)} ${my(k.para)}m0 ${-u*9}l${-u*6} ${-u*11}h${u*12}z" class="ent" stroke-width="${u*1.5}"/>`;
 for(const c of viz1)s+=`<circle cx="${mx(c)}" cy="${my(c)}" r="${u*20}" fill="transparent" data-id="${c}" class="toque"/>`;
 sv.innerHTML=s;for(const e of sv.querySelectorAll('.toque'))e.onclick=()=>escolhe(e.dataset.id);$('mZoom').textContent=mapaTodo?'Ver de perto':'Ver o Brasil todo'}
function escolhe(id){Som.fx('clique');dest=id;const{r}=viz(G.cid).find(v=>v.id==id),c=CIDADES[id];rotaSel=r;desenhaMapa();for(const b of $('mLista').children)b.setAttribute('aria-pressed',b.dataset.id==id);
 const ir=$('mIr');ir.disabled=false;const B=balsa(r);
 if(B){ir.textContent=`Embarcar para ${c.n}`;ir.disabled=G.din<B.p;$('mInfo').innerHTML=`<p><b>${c.n}</b>: a viagem é de balsa pelo rio Amazonas. Leva cerca de ${B.h} horas e custa <b>${brl(B.p)}</b>.${G.din<B.p?' Falta dinheiro: faça um bico ou uma entrega antes.':''}</p>`;return}
 ir.textContent=`Dirigir até ${c.n}`;const bi=G.cid==r.a?r.bio:[...r.bio].reverse(),f=alcance(),np=Math.max(1,Math.round(r.km/260));
 $('mInfo').innerHTML=`<p><b>${r.km} km</b> de ${r.tipo=='dupla'?'pista dupla':r.tipo=='terra'?'estrada com muita terra e buraco':'pista simples, com carros vindo de frente'}. Paisagem: ${[...new Set(bi)].map(b=>BIOMAS[b].n).join(', ')}.</p><p class="${f<r.km?'alerta':''}">${f<r.km?`A gasolina dá para ${Math.round(f)} km: pare num posto do caminho.`:`Gasolina suficiente, e ${np>1?`há uns ${np} postos`:'pode haver um posto'} no caminho.`}</p>`}

/* ---------- Estrada ---------- */
const pista=new Corrida($('pista'),()=>{});
const inp={e:0,d:0,a:0,f:0};
function partir(){const r=rotaSel,B=balsa(r);if(B){G.din-=B.p;G.hora+=B.h;const de=G.cid;janela('Viagem de balsa',`<p>Rede armada no convés, rio que não acaba mais e açaí no fim da tarde. Foram ${B.h} horas até ${CIDADES[dest].n}.</p>`,[['Desembarcar',()=>{fecha();chegar(dest,{km:0,fotos:0,bat:1,mul:0,ganho:0,novas:[]})}]],'azul');return}
 cor={fotos:0,ganho:0,novas:[],multas:0,ini:JSON.parse(JSON.stringify(G))};G.n++;Som.abre();
 const R=rng(G.n*131+hashStr(G.cid+dest)),bm=r.bio,molha=bm.includes('amazonia')?.5:bm.includes('caatinga')?.06:.24;
 pista.demo=false;pista.ev=evento;pista.calmo=CFG.calmo;pista.iniciar({rota:r,de:G.cid,para:dest,seed:G.n*997+hashStr(r.a+r.b),hora:G.hora,chuva:R()<molha,carro:G.carro,cor:G.cor,mel:G.mel,comb:G.comb,saude:G.saude});pista.socorro=0;pista.postoJa=-1;pista.avisoP=-1;pista.flash=0;
 mostra('estrada');pista.dimensiona();$('hDest').textContent=CIDADES[dest].n;$('hVia').textContent=r.via;$('hLim').textContent=pista.limite;$('toques').hidden=!CFG.auto;
 estacao();Som.toca(true);if(Som.radio)setTimeout(()=>tela=='estrada'&&aviso('No ar: '+RADIOS[Som.est].n,'radio'),3800);
 aviso(G.n==1?(CFG.auto?'O carro acelera sozinho. Use as setas e o freio.':'Setas ou WASD para dirigir'):pista.chuva?'Pista molhada: vá com calma':r.tipo=='simples'?'Pista simples: cuidado ao ultrapassar':r.tipo=='terra'?'Estrada de terra: desvie dos buracos':'Boa viagem!')}
function estacao(){let b=pista.seg(pista.z).a,e=RADIO_DE[b];if(b=='litoral'&&CIDADES[pista.para].r=='Nordeste')e='baiao';if(e!=Som.est)Som.toca(Som.tocando,e)}
function evento(t,d){const s=pista;
 if(t=='foto'){const L=ALBUM[d],fal=[0,1,2,3].filter(i=>!G.alb[d+i]),i=fal.length?fal[Math.random()*fal.length|0]:Math.random()*4|0,nova=!G.alb[d+i],v=(nova?40:20)*(G.buff?2:1);G.alb[d+i]=1;G.din+=v;cor.fotos++;cor.ganho+=v;if(nova)cor.novas.push(L[i][0]);Som.fx('foto');aviso(`Foto: ${L[i][0]} (+${brl(v)})`,'bom')}
 else if(t=='batida'){Som.fx('batida');G.bat++;for(const c of G.cargas)c.ok=Math.max(20,c.ok-12);aviso(d=='frente'?'Batida de frente! Volte para a sua faixa':'Batida! Guarde distância','mau');navigator.vibrate?.(120)}
 else if(t=='buraco'){Som.fx('buraco');navigator.vibrate?.(40)}
 else if(t=='bicho'){Som.fx('buzina');aviso(`Ufa! ${d=='tatu'?'O tatu':'A capivara'} escapou`)}
 else if(t=='multa'){G.din=Math.max(0,G.din-d);G.mul++;cor.multas+=d;Som.fx('multa');aviso(`Multa por velocidade: ${brl(d)}`,'mau')}
 else if(t=='radarOk'){cor.ganho+=10;G.din+=10;aviso('Passou no limite (+R$ 10)','bom')}
 else if(t=='avisoPosto')aviso('Posto à frente: entre pela faixa azul à direita','azul');
 else if(t=='posto')posto();
 else if(t=='seco'||t=='quebrou')guincho(t);
 else if(t=='chegou'){Som.fx('chegada');aviso(`Bem-vindo a ${CIDADES[s.para].n}!`,'bom');setTimeout(()=>{if(tela!='estrada')return;G.comb=s.comb;G.saude=s.saude;G.hora+=s.rota.km/78;G.km+=s.rota.km;chegar(s.para,{km:s.rota.km,fotos:cor.fotos,bat:s.batidas,mul:cor.multas,ganho:cor.ganho,novas:cor.novas})},2600)}}
function posto(){pista.pausa=true;solta();G.comb=pista.comb;G.saude=pista.saude;const T=tanque(),f=Math.min(Math.ceil((T-G.comb)*GAS),G.din),c=Math.min(Math.ceil((100-G.saude)*2.2),G.din);const sai=()=>{fecha();pista.comb=G.comb;pista.saude=G.saude;pista.pausa=false;pista.inv=2};
 janela('Posto na estrada',`<p>Gasolina</p>${barra(G.comb/T*100)}<p>Carro</p>${barra(G.saude,'azul')}<p>Você tem <b>${brl(G.din)}</b> e faltam <b>${Math.round(pista.rota.km-pista.kmFeito())} km</b>.</p>`,[...(f>0&&T-G.comb>.5?[[`Abastecer ${brl(f)}`,()=>{abastecer();posto()}]]:[]),...(c>0&&G.saude<99?[[`Consertar ${brl(c)}`,()=>{consertar();posto()}]]:[]),['Voltar para a estrada',sai,'claro']],'azul')}
function guincho(t){pista.pausa=true;solta();const p=Math.min(GUINCHO,G.din);G.din-=p;if(t=='seco')pista.comb=Math.max(pista.comb,tanque()*.35);else{pista.saude=45;for(const c of G.cargas)c.ok=Math.max(20,c.ok-10)}G.hora+=3;pista.hora+=3;
 janela(t=='seco'?'Acabou a gasolina':'O carro parou',`<p>${p>=GUINCHO?`O guincho veio e cobrou <b>${brl(p)}</b>.`:'Um caminhoneiro parou e ajudou com o que você tinha.'} ${t=='seco'?'Você ganhou combustível para seguir.':'O conserto de emergência aguenta até a cidade.'} Foram três horas de espera.</p>`,[['Seguir viagem',()=>{fecha();pista.socorro=0;pista.pausa=false;pista.inv=2}]],'amarela')}
function pausar(){if(tela!='estrada'||pista.pausa||pista.fim)return;pista.pausa=true;solta();Som.toca(false);opcoes()}
function opcoes(){const na=tela=='estrada',lig=(k,t)=>[`${t}: ${CFG[k]?'ligado':'desligado'}`,()=>{CFG[k]=!CFG[k];aplica();opcoes()},'claro'];
 janela(na?'Parada rápida':'Opções',na?'<p>A estrada espera.</p>':'<p>Teclado: setas ou WASD, espaço freia, P pausa. No celular, use os botões na tela. Controle também funciona.</p>',[[na?'Continuar':'Pronto',()=>{fecha();if(na){pista.pausa=false;Som.toca(true)}}],lig('som','Som'),lig('radio','Rádio'),lig('auto','Acelerar sozinho'),lig('calmo','Menos tremor'),...(na?[['Desistir e voltar à cidade',()=>{G=cor.ini;G.n++;salvar();fecha();cidade()},'claro']]:[])])}
function aplica(){Som.liga(CFG.som);Som.radio=CFG.radio;pista.calmo=CFG.calmo;$('toques').hidden=!CFG.auto;grava(CHAVE+':cfg',CFG)}
function chegar(id,R){const C=CIDADES[id],L=[];const nova=!G.vis[id];G.cid=id;if(nova){const p=C.extra?80:150;G.vis[id]=1;G.din+=p;L.push([C.extra?'Cidade nova no passaporte':'Carimbo de capital',p])}
 if(R.ganho)L.push([`${R.fotos} ${R.fotos==1?'foto':'fotos'} e direção no limite`,R.ganho]);if(R.mul)L.push(['Multas',-R.mul]);
 if(R.km&&!R.bat&&!R.mul){G.din+=60;L.push(['Direção limpa, sem batida nem multa',60])}
 for(const c of G.cargas.filter(c=>c.para==id)){const v=Math.round(c.val*c.ok/100);G.din+=v;G.ent++;L.push([`Entrega: ${c.n}`,v])}G.cargas=G.cargas.filter(c=>c.para!=id);
 if(CAP.filter(c=>CIDADES[c].r==C.r).every(c=>G.vis[c])&&!G.regs[C.r]){G.regs[C.r]=1;G.din+=300;L.push([`Todas as capitais: ${C.r}`,300])}
 G.buff=0;geraOfertas();salvar();cidade();
 const fim=capV()==27&&!G.fim;const seg=()=>{fecha();if(fim){G.fim=1;salvar();final()}};
 janela(`Você chegou a ${C.n}`,`${nova?`<div class="carimbo"><b>${C.n}</b><span>${C.uf}, dia ${dia()}</span></div>`:''}<ul class="contas">${L.map(([t,v])=>`<li><span>${t[0].toUpperCase()+t.slice(1)}</span><b class="${v<0?'menos':''}">${v<0?'− ':'+ '}${brl(Math.abs(v))}</b></li>`).join('')||'<li><span>Viagem tranquila, sem novidades.</span></li>'}</ul>${R.novas.length?`<p>No álbum: ${R.novas.join(', ')}.</p>`:''}`,[['Conhecer a cidade',seg]])}
function final(){Som.abre();Som.fx('chegada');janela('Você rodou o Brasil inteiro!',`<div class="carimbo g"><b>27 capitais</b><span>${G.km.toLocaleString('pt-BR')} km em ${dia()} dias</span></div><p>${G.ent} entregas, ${Object.keys(G.alb).length} de 40 registros no álbum e ${Object.keys(G.sab).length} pratos provados. ${totV()<63?`Ainda há ${63-totV()} cidades esperando a sua visita.`:'Todas as 63 cidades visitadas!'}</p>`,[['Continuar viajando',fecha]])}

/* ---------- Diário ---------- */
function diario(){mostra('diario');$('dRes').innerHTML=[[capV()+' de 27','capitais'],[totV()+' de 63','cidades'],[G.km.toLocaleString('pt-BR')+' km','rodados'],[G.ent,G.ent==1?'entrega':'entregas'],[Object.keys(G.sab).length,'pratos provados']].map(([a,b])=>`<li><b>${a}</b>${b}</li>`).join('');
 $('dPass').innerHTML=['Norte','Nordeste','Centro-Oeste','Sudeste','Sul'].map(r=>`<section><h3>${r}</h3><ul>${TODAS.filter(c=>CIDADES[c].r==r).sort((a,b)=>(CIDADES[a].extra||0)-(CIDADES[b].extra||0)).map(c=>`<li class="${G.vis[c]?'ok':''}${CIDADES[c].extra?'':' capital'}">${CIDADES[c].n}</li>`).join('')}</ul></section>`).join('');
 $('dAlb').innerHTML=Object.entries(ALBUM).map(([b,L])=>`<section><h3><i style="background:${BIOMAS[b].chao[0]}"></i>${BIOMAS[b].n}<small>${L.filter((_,i)=>G.alb[b+i]).length} de 4</small></h3><ul>${L.map(([n,t],i)=>G.alb[b+i]?`<li class="ok"><b>${n}</b>${t}</li>`:'').join('')}</ul></section>`).join('')}

/* ---------- Entrada ---------- */
const TEC={ArrowLeft:'e',a:'e',ArrowRight:'d',d:'d',ArrowUp:'a',w:'a',ArrowDown:'f',s:'f',' ':'f'},baixo=new Set(),dedos={e:0,d:0,f:0};
function solta(){baixo.clear();for(const k in dedos)dedos[k]=0;document.querySelectorAll('#toques button').forEach(b=>b.classList.remove('on'))}
addEventListener('keydown',e=>{if(tela!='estrada')return;const k=TEC[e.key.length==1?e.key.toLowerCase():e.key];if(!$('janela').hidden)return;if(k){baixo.add(k);e.preventDefault()}else if(/^(p|escape)$/i.test(e.key))pausar();else if(/^h$/i.test(e.key))Som.fx('buzina')});
addEventListener('keyup',e=>{const k=TEC[e.key.length==1?e.key.toLowerCase():e.key];if(k)baixo.delete(k)});
addEventListener('blur',()=>{solta()});document.addEventListener('visibilitychange',()=>{if(document.hidden)pausar()});
for(const b of document.querySelectorAll('#toques button')){const k=b.dataset.k,on=v=>e=>{e.preventDefault();if(v)try{b.setPointerCapture(e.pointerId)}catch(_){}dedos[k]=v;b.classList.toggle('on',!!v)};b.addEventListener('pointerdown',on(1));for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,on(0));b.addEventListener('contextmenu',e=>e.preventDefault())}
addEventListener('pointerdown',e=>{Som.abre();if(e.pointerType=='touch'&&!CFG.auto&&!CFG.tocou){CFG.auto=CFG.tocou=true;aplica()}},true);addEventListener('keydown',()=>Som.abre(),true);
function leEntrada(){let g={e:0,d:0,a:0,f:0};const p=navigator.getGamepads?.()?.find?.(q=>q);if(p){const x=p.axes[0]||0;if(Math.abs(x)>.18){g[x<0?'e':'d']=Math.min(1,Math.abs(x))}g.a=p.buttons[7]?.value||p.buttons[0]?.value||0;g.f=p.buttons[6]?.value||p.buttons[1]?.value||0}
 for(const k of['e','d','a','f'])inp[k]=Math.max(baixo.has(k)?1:0,dedos[k]||0,g[k]);if(CFG.auto&&!inp.f)inp.a=1;Object.assign(pista.inp,inp)}
let ult=performance.now(),tHud=0;
function laço(t){requestAnimationFrame(laço);const dt=Math.min(.1,(t-ult)/1000);ult=t;if(!pista.on||!(tela=='estrada'||tela=='titulo'))return;
 if(pista.demo){const alvo=pista.faixas[pista.dupla?1:1],q=(alvo-pista.px)/900;pista.inp={e:Math.max(0,Math.min(1,-q)),d:Math.max(0,Math.min(1,q)),a:pista.v<88?1:0,f:0};const c=pista.carros.find(c=>c.d>0&&Math.abs(c.x-pista.px)<1200&&c.z>pista.z&&c.z-pista.z<5000);if(c)pista.v=Math.min(pista.v,c.v);pista.saude=100;pista.radares.length=0;if(pista.fim)demo()}else if(!pista.pausa)leEntrada();
 pista.quadro(dt);
 if(tela=='estrada'){Som.motor(pista.v,pista.inp.a,!pista.pausa);if((tHud+=dt)>.1){tHud=0;hud()}}}
function hud(){const s=pista,f=s.kmFeito();$('hKm').textContent=Math.max(0,Math.ceil(s.rota.km-f))+' km';$('hVel').textContent=Math.round(s.v);$('hVelC').classList.toggle('passou',s.v>s.limite+7);$('hComb').style.width=s.comb/tanque()*100+'%';$('hComb').parentNode.classList.toggle('baixa',s.comb/tanque()<.2);$('hSau').style.width=s.saude+'%';$('hSau').parentNode.classList.toggle('baixa',s.saude<30);$('hDin').textContent=brl(G.din);$('hProg').style.width=f/s.rota.km*100+'%';estacao()}
addEventListener('resize',()=>{pista.dimensiona();if(tela=='mapa')desenhaMapa()});new ResizeObserver(()=>{pista.dimensiona()}).observe($('pista'));
/* ---------- Botões ---------- */
const B=(i,f)=>$(i).onclick=()=>{Som.abre();Som.fx('clique');f()};
B('novo',garagem);B('continuar',()=>{G=normaliza(ler(CHAVE));cidade()});B('opc',opcoes);B('gVoltar',titulo);
B('gIr',()=>{if(normaliza(ler(CHAVE)))janela('Começar de novo?','<p>A viagem salva será apagada.</p>',[['Começar nova viagem',()=>{fecha();comeca()}],['Voltar',fecha,'claro']],'amarela');else comeca()});
B('abastece',()=>{abastecer();salvar();pinta()});B('conserta',()=>{consertar();salvar();pinta()});
B('come',()=>{G.din-=25;G.sab[G.cid]=1;G.buff=1;Som.fx('dinheiro');salvar();pinta()});B('dorme',()=>{G.din-=50;G.hora=(Math.floor(G.hora/24)+(G.hora%24<5?0:1))*24+7;salvar();cidade()});B('bico',()=>{G.din+=90;G.hora+=5;Som.fx('dinheiro');salvar();cidade()});
B('cMapa',mapa);B('cDiario',diario);B('cOpc',opcoes);B('mVoltar',cidade);B('mZoom',()=>{mapaTodo=!mapaTodo;desenhaMapa()});B('mIr',partir);B('dVoltar',cidade);B('cTitulo',titulo);$('pausa').onclick=pausar;
Object.assign(CFG,ler(CHAVE+':cfg')||{});aplica();
if(/[?&]teste/.test(location.search)||window.__teste)window.__T=c=>eval(c);
const ini=()=>titulo();Promise.race([Promise.all([document.fonts.load('900 20px Estrada'),document.fonts.load('400 16px Estrada'),document.fonts.load('700 16px Estrada')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}).then(()=>{window.claude?.hot?.ready?.(d=>{if(d?.G&&!ler(CHAVE))grava(CHAVE,d.G)});ini();requestAnimationFrame(laço)});
}
