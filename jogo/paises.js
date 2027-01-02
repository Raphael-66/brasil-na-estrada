/* As regras de cada país: limite de velocidade em km/h (rua, pista simples, pista dupla, terra), pedágio, combustível e multa.
   Limites: lei de trânsito de cada país (AR lei 24.449; UY lei 18.191; PY lei 5016; CL lei 18.290, art. 145; PE decreto 025-2021-MTC;
   EC regulamento da LOTTTSV; CO lei 2251; BO código de trânsito, art. 114). VE, GY e SR: tabelas internacionais, sem o texto da lei.
   s = sigla que aparece ao lado da cidade (três letras, para não confundir Peru com Pernambuco).
   ped = [tarifa de carro em R$, distância entre praças em km nas pistas duplas, nas simples]: valores aproximados de 2026, praças em pontos aproximados.
   gas = litro em R$, aproximado de 2026. mul = multa por excesso de velocidade em R$ [leve, grave]; onde não achei o valor oficial, é estimativa (x:1). */
const PAIS={
BR:{s:'BRA',n:'Brasil',em:'no Brasil',ola:'Bem-vindo',lim:[60,100,110,60],gas:6},
AR:{s:'ARG',n:'Argentina',em:'na Argentina',ola:'Bienvenido',lim:[60,110,130,60],ped:[9,230,420],gas:7.7,mul:[1050,2100]},
UY:{s:'URU',n:'Uruguai',em:'no Uruguai',ola:'Bienvenido',lim:[45,90,110,60],ped:[25,130,190],gas:12.2,mul:[650,1300]},
PY:{s:'PAR',n:'Paraguai',em:'no Paraguai',ola:'Bienvenido',lim:[50,110,110,60],ped:[8,150,260],gas:5.8,mul:[400,800],x:1},
BO:{s:'BOL',n:'Bolívia',em:'na Bolívia',ola:'Bienvenido',lim:[40,80,80,60],ped:[5,110,180],gas:3.1,mul:[100,200],x:1},
CL:{s:'CHI',n:'Chile',em:'no Chile',ola:'Bienvenido',lim:[50,100,120,60],ped:[22,130,300],gas:8.6,mul:[400,800]},
PE:{s:'PER',n:'Peru',em:'no Peru',ola:'Bienvenido',lim:[50,100,100,60],ped:[13,110,200],gas:8.1,mul:[1450,1900]},
EC:{s:'EQU',n:'Equador',em:'no Equador',ola:'Bienvenido',lim:[50,100,100,60],ped:[6,100,130],gas:4.6,mul:[760,2500]},
CO:{s:'COL',n:'Colômbia',em:'na Colômbia',ola:'Bienvenido',lim:[50,90,120,60],ped:[19,90,130],gas:7.1,mul:[850,850]},
VE:{s:'VEN',n:'Venezuela',em:'na Venezuela',ola:'Bienvenido',lim:[40,80,120,60],ped:[4,150,300],gas:2.7,mul:[120,240],x:1},
GY:{s:'GUI',n:'Guiana',em:'na Guiana',ola:'Welcome',lim:[40,80,80,60],gas:5.6,mul:[200,400],x:1},
SR:{s:'SUR',n:'Suriname',em:'no Suriname',ola:'Welkom',lim:[40,80,80,60],gas:6.5,mul:[150,300],x:1},
GF:{s:'GFR',n:'Guiana Francesa',em:'na Guiana Francesa',ola:'Bienvenue',lim:[50,80,110,60],gas:11.5,mul:[800,1600],x:1}
};
const TIPOV={simples:1,dupla:2,terra:3},paisC=c=>CIDADES[c].pais||'BR',limP=(p,t)=>PAIS[p].lim[TIPOV[t]||0],FORA=Object.keys(PAIS).slice(1);
const regraP=p=>{const[u,s,d]=PAIS[p].lim;return d>s?`${u} na cidade, ${s} na pista simples e ${d} na dupla`:`${u} na cidade e ${s} na estrada`};
/* bandeiras: faixas [cor, x0, y0, x1, y1] em frações do pano e enfeites redondos [cor, x, y, raio] */
const BAND={
AR:[[['#74acdf',0,.667,1,1],['#fbfbf7',0,.333,1,.667],['#74acdf',0,0,1,.333]],[['#f6b40e',.5,.5,.11]]],
UY:[[['#fbfbf7',0,0,1,1],['#1f4fa3',.42,.78,1,.89],['#1f4fa3',.42,.56,1,.67],['#1f4fa3',0,.33,1,.44],['#1f4fa3',0,.11,1,.22]],[['#f6b40e',.2,.76,.13]]],
PY:[[['#d2232a',0,.667,1,1],['#f6f4ee',0,.333,1,.667],['#1d4fa0',0,0,1,.333]],[['#3d9a4c',.5,.5,.12]]],
BO:[[['#d52b1e',0,.667,1,1],['#f9e300',0,.333,1,.667],['#007a3d',0,0,1,.333]],[]],
CL:[[['#fbfbf7',0,.5,1,1],['#d52b1e',0,0,1,.5],['#0039a6',0,.5,.34,1]],[['#ffffff',.17,.75,.11]]],
PE:[[['#d91023',0,0,.333,1],['#fbfbf7',.333,0,.667,1],['#d91023',.667,0,1,1]],[]],
EC:[[['#ffdd00',0,.5,1,1],['#034ea2',0,.25,1,.5],['#ed1c24',0,0,1,.25]],[['#8a6a3a',.5,.55,.14]]],
CO:[[['#fcd116',0,.5,1,1],['#003893',0,.25,1,.5],['#ce1126',0,0,1,.25]],[]],
VE:[[['#fcd116',0,.667,1,1],['#00247d',0,.333,1,.667],['#cf142b',0,0,1,.333]],[['#fff',.3,.46,.035],['#fff',.37,.53,.035],['#fff',.45,.57,.035],['#fff',.55,.57,.035],['#fff',.63,.53,.035],['#fff',.7,.46,.035]]],
GY:[[['#009e49',0,0,1,1]],[]],
SR:[[['#377e3f',0,.8,1,1],['#fbfbf7',0,.7,1,.8],['#b40a2d',0,.3,1,.7],['#fbfbf7',0,.2,1,.3],['#377e3f',0,0,1,.2]],[['#ecc81d',.5,.5,.13]]],
GF:[[['#0055a4',0,0,.333,1],['#fbfbf7',.333,0,.667,1],['#ef4135',.667,0,1,1]],[]]
};
