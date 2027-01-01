/* fuga da polícia. Uso: node testes/fuga.js contas  |  telas <saida>  |  peso */
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const modo=process.argv[2],sai=process.argv[3]||'fuga';const p=await b.newPage({viewport:{width:360,height:740},hasTouch:true,deviceScaleFactor:modo=='telas'?1.5:1});p.on('pageerror',e=>console.log('ERRO',e.stack.slice(0,900)));await p.goto('file://'+__dirname+'/../jogo/index.html?teste');await p.waitForFunction(()=>window.__T&&__T('pista.on'),null,{timeout:30000});
await p.evaluate(()=>__T(`(()=>{requestAnimationFrame=()=>0;demo=()=>{};
/* põe o carro na estrada com uma viatura atrás e a sirene ligada */
window.poeF=(car,o={})=>{G=novo();G.din=o.din??3000;G.carro=car;if(car!='velho'){G.frota[car]={comb:CARROS[car].tanque,saude:100,mel:{},cor:CORES[1],pc:montaPc(car)};if(o.so)delete G.frota.velho}const v=window.VF||(window.VF=br.vias.filter(v=>v.rota&&v.tipo=='simples'&&v.L>9000).find(v=>{br.acorda(v);return!v.ped?.length}));br.acorda(v);const s=o.s==9999?v.L-1300:o.s||1500,q=br.ponto(v,s,v.faixas.at(-1));$('janela').hidden=true;pista.ev=(t,d)=>{EV.push(t+(d?.est?d.est:''));evento(t,d)};window.EV=[];pista.iniciar({x:q.x,z:q.z,h:q.h,carro:car,cor:CORES[1],mel:{},pc:A().pc,comb:40,hora:o.hora||11,seed:o.seed||3});G.hora=pista.hora;papeis();pista.demo=false;pista.destino(v.b);mostra('estrada');pista.v=70;if(o.vazia){pista.carros.length=0;pista.nasce=()=>{}}else delete pista.nasce;const r=br.ponto(v,s-40,v.faixas.at(-1));pista.carros.push({t:'viatura',c:4.2,l:1.8,v:70,vc:70,via:v,s:s-40,dir:1,f:v.faixas.at(-1),x:r.x,z:r.z,y:r.y,h:r.h,id:9999,esp:0});pista.aborda(o.m||'vel',pista.carros.at(-1),110)};
window.corre=(n,f)=>{let t=0,mx=0,mn=1e9,at=0;for(;t<n*60;t++){const I=f?f(t/60):null;pista.inp=I||{...pista.piloto({foge:1,lim:pista.cid?60:999})};pista.passo(1/60);pista.comb=40;if(pista.ab){mx=Math.max(mx,pista.carros.filter(c=>c.pol).length);at=Math.max(at,pista.ab.est||0)}for(const c of pista.carros)if(c.pol&&!c.sol)mn=Math.min(mn,Math.hypot(c.x-pista.x,c.z-pista.z));if(pista.pausa||!pista.ab&&t>60)break}hud();return JSON.stringify({seg:+(t/60).toFixed(0),fim:EV.filter(e=>/despi|pego|aborda|pt/.test(e)).join(),estrelas:at,viaturas:mx,perto:+mn.toFixed(1),bat:EV.filter(e=>e.startsWith('batida')).length,bloq:EV.filter(e=>e.startsWith('bloq')).length,din:G.din,multas:G.mab.map(m=>m.n+' '+m.v).join(' / '),pts:pontos(),jan:$('janela').hidden?'':$('jTit').textContent+': '+[...$('jAc').children].map(b=>b.textContent).join(' | ')})}})()`));
const r=async(n,c)=>console.log(n,await p.evaluate(c=>__T('(()=>{'+c+'})()'),c));
if(modo=='contas'){const so=process.argv[3],R=(n,c)=>!so||n.startsWith(so)?r(n,c):0;
 await R('a encostou',`poeF('besouro');return corre(20,()=>({e:pista.piloto({foge:1}).e,d:pista.piloto({foge:1}).d,a:0,f:.6}))`);
 for(const c of['velho','besouro','picape','caminhao','onca'])await R('b reta '+c,`poeF('${c}',{seed:4});return corre(150)`);
 await R('b reta vazia',`poeF('besouro',{vazia:1});return corre(150)`);
 await R('b noite',`poeF('besouro',{hora:22});return corre(150)`);
 for(const c of['velho','besouro','picape'])await R('c mato '+c,`poeF('${c}',{vazia:1});return corre(90,t=>{if(t<9)return null;if(t>24)return{e:0,d:0,a:0,f:pista.v>1?1:0};return{e:0,d:t<9.7?1:0,a:1,f:0}})`);
 await R('d desistiu',`poeF('besouro',{vazia:1});return corre(60,t=>t<15?null:{...pista.piloto({foge:1}),a:0,f:.7})`);
 await R('d desistiu cedo',`poeF('besouro',{vazia:1,m:'vel'});return corre(60,t=>t<8?null:{...pista.piloto({foge:1}),a:0,f:.7})`);
 await R('f desvia do bloqueio',`poeF('besouro',{vazia:1});corre(7);pista.ab.est=3;pista.bloqueio(pista.ab);const B=pista.ab.bl,at=()=>pista.ab?.bl==B?(B.s-pista.l.s)*B.d:999;let m=0;const x=corre(20,()=>{const q=at();m=q<8&&q>-8?Math.max(m,Math.abs(pista.l.la)):m;return pista.piloto({foge:1,lim:q<160?70:999,d:q<110&&q>-10?pista.l.v.half-pista.l.v.faixas.at(-1)+2.6:0})});return x+' la '+m.toFixed(1)+' '+EV.filter(e=>/estrela|batida/.test(e))`);
 await R('e cidade',`poeF('besouro',{s:9999});return corre(150)+' '+CIDADES[perto1()].n`);
}
if(modo=='patio'){
 const fim=`pista.ab.est=3;const a=pista.ab;pista.fimFuga();pego(a);const t=()=>$('jTit').textContent+': '+[...$('jAc').children].map(b=>b.textContent).join(' | ');const L=[t()]`,est=`JSON.stringify({din:G.din,carro:G.carro,frota:Object.keys(G.frota),apre:Object.keys(G.apre),mab:G.mab.map(m=>m.n+' '+m.v),tela,jan:$('janela').hidden,cid:G.cid})`;
 await r('paga',`poeF('besouro');corre(12);${fim};$('jAc').children[0].click();return L+' '+${est}`);
 await r('deixa e tira depois',`poeF('besouro');corre(12);${fim};$('jAc').children[1].click();L.push(${est});const v=normaliza(JSON.parse(JSON.stringify(G)));G=v;papeis();G.din=5000;cidade('vei');const b=document.querySelector('[data-p]');L.push(b.textContent);b.click();return L.join('\\n  ')+'\\n  '+${est}`);
 await r('sem dinheiro e sem outro',`poeF('velho',{din:20});corre(12);${fim};$('jAc').children[0].click();return L+' '+${est}`);
 await r('sem dinheiro com outro',`poeF('besouro',{din:20});corre(12);${fim};$('jAc').children[0].click();return L+' '+${est}`);
 await r('secou na fuga',`poeF('besouro');corre(8);evento('seco');return pista.ab+' '+$('jTit').textContent`);
 await r('pausa na fuga',`poeF('besouro');corre(8);pausa();return [...$('jAc').children].map(b=>b.textContent).join(' | ')`);
}
if(modo=='telas'){const q=process.argv.slice(4),t=async(n,c)=>{if(q.length&&!q.includes(n))return;await p.evaluate(c=>__T('(()=>{'+c+`;hud();mundo.posicoes(pista,1/60);mundo.carrega(pista.x,pista.z,true);mundo.mudou=1;for(let i=0;i<8;i++)mundo.quadro(pista,1/60)})()`),c);await p.screenshot({path:sai+n+'.png'});console.log(n,await p.evaluate(()=>document.documentElement.scrollWidth))};
 await t('1sirene',`poeF('besouro');corre(3);$('aviso').hidden=true`);
 await t('2fuga',`poeF('besouro',{vazia:1,m:'pedagio'});pista.ab.p={n:'X',v:10};corre(18);$('aviso').hidden=true`);
 await t('3tras',`poeF('besouro',{vazia:1,m:'bat'});corre(9);mundo.olha.x=2.8;mundo.olha.on=1;$('aviso').hidden=true`);
 await t('4bloqueio',`mundo.olha.x=0;mundo.olha.on=0;poeF('besouro',{vazia:1});corre(7);pista.ab.est=5;pista.bloqueio(pista.ab);const B=pista.ab.bl;for(let i=0;i<900&&B.s-pista.l.s>62;i++){pista.inp=pista.piloto({foge:1,lim:90});pista.passo(1/60)}`);
 await t('5perdeu',`poeF('besouro',{vazia:1});corre(10);pista.ab.visto=0;pista.ab.some=4;$('aviso').hidden=true`);
 await t('6pego',`poeF('besouro');corre(12);pista.ab.est=3;const a=pista.ab;pista.fimFuga();pego(a)`);
 await t('7garagem',`$('jAc').children[1].click();cidade('vei')`);
}
if(modo=='peso'){const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:4});await r('5 estrelas',`poeF('besouro');corre(8);pista.ab.est=5;pista.ab.tB=1;mundo.auto=false;mundo.nivela?.('media');const L=[];for(let i=0;i<900&&pista.ab;i++){pista.inp=pista.piloto({foge:1,lim:999});const t=performance.now();pista.passo(1/60);mundo.posicoes(pista,1/60);L.push(performance.now()-t)}L.sort((a,b)=>a-b);return JSON.stringify({n:L.length,meio:L[L.length>>1].toFixed(1),p95:L[L.length*.95|0].toFixed(1),max:L.at(-1).toFixed(1),acima16:L.filter(x=>x>16).length})`)}
await b.close()})()
