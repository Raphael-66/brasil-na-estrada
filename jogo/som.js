/* Som: motor, efeitos e rádio. Tudo sintetizado; melodias originais geradas por escala e ritmo de cada região. */
const RADIOS={
samba:{n:'Rádio Samba de Roda',bpm:104,bumbo:[0,0,0,0,9,0,0,3,0,0,0,0,9,0,0,3],agudo:[6,2,4,6,6,2,4,6,6,2,4,6,6,2,4,6],seco:[0,0,5,0,0,5,0,0,5,0,5,0,0,5,0,0],esc:[0,2,4,5,7,9,11],ac:[0,5,1,4],t:57,o:'triangle'},
baiao:{n:'Rádio Pé de Serra',bpm:100,bumbo:[9,0,0,8,0,0,0,0,9,0,0,8,0,0,0,0],agudo:[5,0,5,3,5,0,5,3,5,0,5,3,5,0,5,3],seco:[0,0,0,0,0,0,6,0,0,0,0,0,0,0,6,0],esc:[0,2,4,6,7,9,10],ac:[0,0,3,4],t:55,o:'sawtooth'},
viola:{n:'Rádio Moda de Viola',bpm:84,bumbo:[8,0,0,0,0,0,6,0,8,0,0,0,0,0,6,0],agudo:[0,0,4,0,4,0,4,0,0,0,4,0,4,0,4,0],seco:[0,0,0,0,5,0,0,0,0,0,0,0,5,0,0,0],esc:[0,2,4,5,7,9,11],ac:[0,3,4,0],t:52,o:'triangle'},
carimbo:{n:'Rádio Carimbó',bpm:120,bumbo:[9,0,0,6,0,0,8,0,9,0,0,6,0,0,8,0],agudo:[5,5,3,5,5,5,3,5,5,5,3,5,5,5,3,5],seco:[0,0,6,0,0,6,0,0,0,0,6,0,0,6,0,6],esc:[0,2,4,5,7,9,10],ac:[0,0,4,4],t:60,o:'square'},
gaucha:{n:'Rádio Galpão',bpm:112,bumbo:[9,0,0,0,7,0,0,0,9,0,0,0,7,0,0,0],agudo:[0,0,5,0,0,0,5,0,0,0,5,0,0,0,5,0],seco:[0,0,0,0,5,0,0,4,0,0,0,0,5,0,0,4],esc:[0,2,3,5,7,8,11],ac:[0,3,4,0],t:57,o:'sawtooth'},
andina:{n:'Rádio Altiplano',bpm:96,bumbo:[9,0,0,0,7,0,7,0,9,0,0,0,7,0,7,0],agudo:[3,0,0,3,3,0,3,0,3,0,0,3,3,0,3,0],seco:[0,0,0,0,4,0,4,0,0,0,0,0,4,0,4,0],esc:[0,3,5,7,10],ac:[0,2,4,0],t:60,o:'triangle'}};
const RADIO_DE={pampa:'gaucha',sul:'gaucha',mata:'samba',litoral:'samba',cerrado:'viola',pantanal:'viola',amazonia:'carimbo',lavrado:'carimbo',cocais:'baiao',caatinga:'baiao',andes:'andina',deserto:'andina',patagonia:'gaucha'};
const Som={ligado:true,radio:true,ctx:null,
 abre(){if(this.ctx){if(this.ctx.state=='suspended')this.ctx.resume().catch(()=>{});return}
  try{const c=this.ctx=new(window.AudioContext||webkitAudioContext)();this.m=c.createGain();this.m.gain.value=this.ligado?.7:0;const k=c.createDynamicsCompressor();this.m.connect(k);k.connect(c.destination);
   this.mus=c.createGain();this.mus.gain.value=0;this.mus.connect(this.m);
   const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.ru=b;
   this.mg=c.createGain();this.mg.gain.value=0;const f=this.mf=c.createBiquadFilter();f.type='lowpass';f.frequency.value=300;this.o1=c.createOscillator();this.o1.type='sawtooth';this.o2=c.createOscillator();this.o2.type='square';const g2=c.createGain();g2.gain.value=.4;this.o1.connect(f);this.o2.connect(g2);g2.connect(f);f.connect(this.mg);this.mg.connect(this.m);this.o1.start();this.o2.start();
   this.vg=c.createGain();this.vg.gain.value=0;const v=c.createBufferSource();v.buffer=b;v.loop=true;const vf=c.createBiquadFilter();vf.type='bandpass';vf.frequency.value=700;vf.Q.value=.5;v.connect(vf);vf.connect(this.vg);this.vg.connect(this.m);v.start();
   setInterval(()=>this.agenda(),60)}catch(e){this.ctx=null}},
 liga(v){this.ligado=v;if(this.ctx)this.m.gain.setTargetAtTime(v?.7:0,this.ctx.currentTime,.05)},
 motor(v,ac,on,rpm){if(!this.ctx)return;const t=this.ctx.currentTime,mar=rpm??v/120,hz=42+Math.min(1.1,mar)*62;this.o1.frequency.setTargetAtTime(hz,t,.06);this.o2.frequency.setTargetAtTime(hz*.5,t,.06);this.mf.frequency.setTargetAtTime(220+ac*260+v*3,t,.08);this.mg.gain.setTargetAtTime(on?.075+ac*.035:0,t,.08);this.vg.gain.setTargetAtTime(on?Math.min(.06,v*.0005):0,t,.1)},
 nota(f,t,d,tipo='triangle',vol=.1,dest){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(dest||this.m);o.start(t);o.stop(t+d+.02);return o},
 chiado(t,d,f,vol,dest,q=1,tp='bandpass'){const c=this.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.ru;b.type=tp;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(dest||this.m);s.start(t,Math.random()*.5,d+.02)},
 fx(n){if(!this.ctx||!this.ligado)return;const t=this.ctx.currentTime+.01,N=(...a)=>this.nota(...a);
  if(n=='clique')N(520,t,.07,'triangle',.08);
  if(n=='marcha'){this.chiado(t,.05,420,.22);N(150,t,.07,'sine',.16)}
  if(n=='foto'){this.chiado(t,.05,3500,.25);this.chiado(t+.08,.07,2400,.2);N(880,t+.1,.2,'triangle',.1);N(1320,t+.18,.3,'triangle',.09)}
  if(n=='dinheiro'){N(988,t,.12,'square',.05);N(1319,t+.09,.3,'square',.05)}
  if(n=='lombada'){const o=N(120,t,.14,'sine',.16);o.frequency.exponentialRampToValueAtTime(60,t+.12);return}
  if(n=='buraco'){const o=N(95,t,.2,'sine',.5);o.frequency.exponentialRampToValueAtTime(38,t+.16);this.chiado(t,.1,300,.3)}
  if(n=='batida'){const o=N(130,t,.35,'sawtooth',.3);o.frequency.exponentialRampToValueAtTime(32,t+.3);this.chiado(t,.45,900,.6,0,.4);this.chiado(t+.1,.5,3200,.2)}
  if(n=='cantada')this.chiado(t,.9,1500,.3,0,3);
  if(n=='agua')this.chiado(t,.5,1100,.45,0,.5);
  if(n=='sirene')for(let i=0;i<2;i++){const o=N(620,t+i*.75,.74,'triangle',.11);o.frequency.linearRampToValueAtTime(1180,t+i*.75+.36);o.frequency.linearRampToValueAtTime(620,t+i*.75+.72)}
  if(n=='radarOk'){N(784,t,.1,'triangle',.08);N(1047,t+.1,.2,'triangle',.08)}
  if(n=='multa'){N(660,t,.16,'square',.06);N(440,t+.17,.3,'square',.06)}
  if(n=='buzina'){N(392,t,.4,'sawtooth',.09);N(494,t,.4,'sawtooth',.09)}
  if(n=='chegada')[523,659,784,1047,784,1047].forEach((f,i)=>N(f,t+i*.12,.35,'triangle',.13));
  if(n=='tanque')for(let i=0;i<6;i++)N(300+i*50,t+i*.09,.1,'sine',.1)},
 est:'samba',passoN:0,prox:0,tocando:false,
 toca(on,est){if(est&&est!=this.est){this.est=est;this.passoN=0}this.tocando=on&&this.radio;if(this.ctx)this.mus.gain.setTargetAtTime(this.tocando?.62:0,this.ctx.currentTime,.25)},
 agenda(){const c=this.ctx;if(!this.tocando||c.state!='running'){this.prox=0;return}if(!this.prox||this.prox<c.currentTime)this.prox=c.currentTime+.05;const E=RADIOS[this.est],d=60/E.bpm/4,M=this.mus;
  while(this.prox<c.currentTime+.3){const n=this.passoN++,s=n%16,bar=(n/16|0),t=this.prox+(s%2?d*.08:0),f=m=>440*2**((m-69)/12),gr=g=>E.esc[((g%7)+7)%7]+12*Math.floor(g/7),ac=E.ac[bar%4];this.prox+=d;
   if(E.bumbo[s]){const o=this.nota(E.bumbo[s]>7?88:120,t,.2,'sine',E.bumbo[s]*.035,M);o.frequency.exponentialRampToValueAtTime(46,t+.14)}
   if(E.agudo[s])this.chiado(t,.045,7200,E.agudo[s]*.012,M,.8,'highpass');if(E.seco[s])this.chiado(t,.08,1900,E.seco[s]*.022,M,1.2);
   if(s%4==0||s==6||s==14)this.nota(f(E.t-24+gr(ac+(s==8?4:s>12?2:0))),t,d*3,'triangle',.17,M);
   if(s==2||s==6||s==10||s==13)for(const q of[0,2,4])this.nota(f(E.t+gr(ac+q)),t,d*1.6,'triangle',.035,M);
   /* frase de 2 compassos repetida e respondida */
   const fr=(bar>>3)%4,R=rng(hashStr(this.est)+fr*31+((bar%4<2)?0:5)+(n%32)*101),toca=R()<(s%4==0?.8:s%2==0?.5:.16);
   if(toca&&bar%8<6){const g=ac+[0,2,4,2,7,5,4,1][R()*8|0];this.nota(f(E.t+12+gr(g)),t,d*(1.5+R()*2.5),E.o,E.o=='triangle'?.13:.05,M)}}}
};
