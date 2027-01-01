/* Paraguai: Ciudad del Este, a Ponte da Amizade e a estrada de terra da fronteira seca.
   Carrega depois de rede.js e relevo.js e antes de dados.js: só acrescenta dados ao mapa. */
{
 const C=Object.fromEntries(REDE.c.map(c=>[c[0],c])),F=C.igu,I=C.c150,X=F[4]-1500,Z=F[5]+20;
 REDE.c.push(['cde','Ciudad del Este','PY',325819,X,Z,'mata']);
 /* o rio Paraná passa entre as duas cidades, e não por dentro de Foz */
 for(const r of RIOS){const i=r.findIndex((p,k)=>k&&p[0]==-54.61&&p[1]==-25.43&&r[k+1]?.[1]==-26.01);if(i>0)r.splice(i+1,0,[-54.715,-25.48],[-54.715,-25.55],[-54.715,-25.63])}
 /* traçado: pontos a cada 32 m, guardados como em rede.js */
 const bytes=[],traco=P=>{/* P: pontos soltos; curva de Catmull-Rom com ondulação de estrada velha */
  const Q=[],n=P.length,g=i=>P[Math.max(0,Math.min(n-1,i))];for(let i=0;i+1<n;i++)for(let k=0;k<200;k++){const t=k/200,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3);Q.push([f(0),f(1)])}Q.push(P[n-1]);
  let L=0;const S=[0];for(let i=1;i<Q.length;i++)S.push(L+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const m=Math.max(4,Math.round(L/32)),R=[];let j=0;
  for(let i=0;i<=m;i++){const s=i/m*L;while(j<S.length-2&&S[j+1]<s)j++;const t=(s-S[j])/(S[j+1]-S[j]||1),a=Q[j],b=Q[j+1],h=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=Math.min(1,Math.max(0,Math.min(s,L-s)-350)/500),o=L>4000?k*(Math.sin(s/160)*36+Math.sin(s/61+2)*9):0;R.push([Math.round((a[0]+(b[0]-a[0])*t-(b[1]-a[1])/h*o)*4),Math.round((a[1]+(b[1]-a[1])*t+(b[0]-a[0])/h*o)*4)])}
  const d=(i,q)=>R[i][q]-R[i-1][q];for(let i=2;i<R.length;i++)for(const q of[0,1])bytes.push(d(i,q)-d(i-1,q)&255);return[R.length,R[0][0],R[0][1],d(1,0),d(1,1)]};
 const sai=(c,a,r=58)=>[c[4]+Math.sin(a)*r,c[5]-Math.cos(a)*r],P={4:X,5:Z};
 REDE.e.push(['cde','igu',10,'Ponte da Amizade','simples',['mata'],traco([sai(P,Math.PI/2),sai(F,-Math.PI/2)])]);
 REDE.e.push(['c150','cde',214,'Estrada da fronteira','terra',['cerrado','mata'],traco([sai(I,-1.35),sai(I,-1.35,330),[I[4]-1300,I[5]+350],[I[4]-2150,I[5]+1900],[I[4]-1950,I[5]+4300],[I[4]-2400,I[5]+6500],[I[4]-2100,I[5]+8500],sai(P,-.35,420),sai(P,-.35)])]);
 REDE.p=btoa(atob(REDE.p)+String.fromCharCode(...bytes));
}
/* mercadoria: [nome da caixa, litros, kg, preço lá, quanto rende a mais, proibida] */
const MERC={
brinq:{n:'Brinquedos',l:50,g:6,p:160,m:1},
bebida:{n:'Bebidas importadas',l:30,g:16,p:380,m:.95},
perfume:{n:'Perfumes',l:16,g:6,p:450,m:1},
tenis:{n:'Tênis',l:80,g:9,p:600,m:1.1},
pneu:{n:'Jogo de pneus',l:250,g:34,p:850,m:1.15},
celular:{n:'Celulares',l:14,g:4,p:1400,m:.85},
cigarro:{n:'Cigarros',l:60,g:12,p:420,m:1.5,x:1}
};
const COTA=500,COTAH=30*24,IMPOSTO=.5,ESCONDE=90;
