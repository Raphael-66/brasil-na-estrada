const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:360,height:740}});p.on('pageerror',e=>console.log('ERRO',e.stack.slice(0,700)));await p.goto('file://'+__dirname+'/../'+(process.env.J||'jogo')+'/index.html?teste');await p.waitForFunction(()=>window.__T&&__T('pista.on'),null,{timeout:30000});
const T=c=>p.evaluate(c=>__T(c),c),ok=(n,v)=>{console.log(v?'ok   ':'FALHA',n);if(!v)process.exitCode=1},foto=n=>p.waitForTimeout(300).then(()=>p.screenshot({path:n+'.png'}));
const volta=async()=>{await p.reload();await p.waitForFunction(()=>window.__T&&__T("tela=='titulo'"));await T("demo=()=>{};requestAnimationFrame=f=>setTimeout(()=>tela=='cidade'&&f(0),0);1")};
await T("demo=()=>{};requestAnimationFrame=()=>0;for(const k of Object.keys(localStorage))if(!/cfg|deg/.test(k))localStorage.removeItem(k);titulo();1");
ok('sem save mostra Nova carreira',await p.textContent('#novo')=='Nova carreira');
/* carreira da versão 12, com visita perdida e foto guardada */
const id=await T("SITIOS[0].id"),id2=await T("SITIOS[1].id");
await p.evaluate(([a,b])=>{const g=__T("(()=>{const g=novo();g.din=777;g.cid='cwb';g.frota.velho.comb=10;g.pos=null;return g})()");delete g.tur;g.pts={[a]:1};localStorage.setItem('brasil-na-estrada:1',JSON.stringify(g));localStorage.setItem('brasil-na-estrada:1:fotos',JSON.stringify({[b]:'data:,x'}))},[id,id2]);
await volta();ok('carreira antiga vira Save 1',await p.textContent('#continuar')=='Continuar o Save 1');
await p.click('#continuar');ok('dinheiro e cidade mantidos',await T("G.din==777&&G.cid=='cwb'&&tela=='cidade'"));
await T("papeis();multa('Radar',130,4);salvar();1");ok('visitas recuperadas e separadas da carteira',await T("nPts()==2&&pontos()==4&&Array.isArray(G.pts)"));
await volta();await p.click('#continuar');ok('visitas continuam depois de reabrir',await T("nPts()==2&&pontos()==4"));
await T("titulo();1");await p.click('#novo');await p.click('[data-nova="2"]');await p.click('#gIr');ok('Save 2 começa do zero',await T("vaga==2&&G.din==150&&nPts()==0&&!ler(fotosV(2))"));
await T("fecha();G.din=5000;salvar();titulo();1");ok('Save 1 intacto',await T("leV(1).din==777&&leV(2).din==5000"));
await volta();ok('lembra o último save',await p.textContent('#continuar')=='Continuar o Save 2');await foto('s0');await p.click('#novo');await foto('s1');
ok('cabe na tela',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#jTxt *')].every(e=>e.scrollWidth<=e.clientWidth+1||getComputedStyle(e).display=='inline')));
await p.click('[data-joga="1"]');ok('troca para o Save 1',await T("vaga==1&&G.din==777"));
await T("titulo();1");await p.click('#novo');await p.click('[data-apaga="2"]');await foto('s2');await p.click('#jAc button:last-child');ok('voltar não apaga',await T("!!leV(2)"));
await p.click('[data-apaga="2"]');await p.click('#jAc button:first-child');ok('apaga só o Save 2',await T("!leV(2)&&leV(1).din==777&&!!ler(fotosV(1))"));
await p.click('[data-apaga="1"]');await p.click('#jAc button:first-child');await p.click('#jAc button');ok('tudo vazio volta ao começo',await p.textContent('#novo')=='Nova carreira'&&await p.isHidden('#continuar'));
await b.close()})()
