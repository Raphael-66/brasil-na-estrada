# grafo.py: malha real -> cidades e estradas do jogo (graus). Saida geo/rede.json
import json,csv,math,heapq,re,unicodedata,collections,sys
K=111.3
def km(a,b):
    m=math.cos(math.radians((a[1]+b[1])/2));return math.hypot((a[0]-b[0])*m,a[1]-b[1])*K
L=[r[3] for r in json.load(open('geo/r.json')) if len(r[3])>1]
G=collections.defaultdict(dict)
key=lambda p:(round(p[0],2),round(p[1],2))
pos={}
def liga(a,b,w=None):
    ka,kb=key(a),key(b)
    if ka==kb:return
    pos.setdefault(ka,ka);pos.setdefault(kb,kb);d=km(ka,kb)*(w or 1)
    if kb not in G[ka] or G[ka][kb]>d:G[ka][kb]=G[kb][ka]=d
# adensa: pontos no maximo a cada 6 km
for l in L:
    for a,b in zip(l,l[1:]):
        n=max(1,int(km(a,b)/5)+1)
        for i in range(n):liga([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n])
# costura pontas soltas e linhas que quase se tocam
cel=collections.defaultdict(list)
for k in list(G):cel[(int(k[0]//.1),int(k[1]//.1))].append(k)
def perto(p,R):
    r=int(R/K/.1)+1;c=(int(p[0]//.1),int(p[1]//.1));o=[]
    for i in range(-r,r+1):
        for j in range(-r,r+1):
            for q in cel.get((c[0]+i,c[1]+j),[]):
                d=km(p,q)
                if d<=R:o.append((d,q))
    return sorted(o)
for k in list(G):
    if len(G[k])==1:
        viz=set(G[k])|{k}
        for d,q in perto(k,14):
            if q not in viz:liga(k,q,1.3);break
    else:
        for d,q in perto(k,3.2):
            if q!=k and q not in G[k]:liga(k,q,1.3)
# municipios
UF={11:'RO',12:'AC',13:'AM',14:'RR',15:'PA',16:'AP',17:'TO',21:'MA',22:'PI',23:'CE',24:'RN',25:'PB',26:'PE',27:'AL',28:'SE',29:'BA',31:'MG',32:'ES',33:'RJ',35:'SP',41:'PR',42:'SC',43:'RS',50:'MS',51:'MT',52:'GO',53:'DF'}
pop={s['localidade']['id']:int(s['serie']['2022']) for s in json.load(open('geo/pop.json'))[0]['resultados'][0]['series'] if s['serie']['2022'].isdigit()}
M=[dict(n=r['nome'],uf=UF[int(r['codigo_uf'])],p=(float(r['longitude']),float(r['latitude'])),pop=pop.get(r['codigo_ibge'],0)) for r in csv.DictReader(open('geo/mun.csv',encoding='utf-8-sig'))]
porN={(m['n'],m['uf']):m for m in M}
D=open('jogo-v6/dados.js').read()
cid={}
for m in re.finditer(r"^([a-z]{3}):\{n:'([^']+)',uf:'(\w\w)',r:'[^']+',lon:([-\d.]+),lat:([-\d.]+)",D,re.M):cid[m[1]]=dict(n=m[2],uf=m[3],p=(float(m[4]),float(m[5])),fixa=2)
for m in re.finditer(r"^([a-z]{3}):X\('([^']+)','(\w\w)','[^']+',([-\d.]+),([-\d.]+)",D,re.M):cid[m[1]]=dict(n=m[2],uf=m[3],p=(float(m[4]),float(m[5])),fixa=1)
for c in cid.values():
    q=porN.get((c['n'],c['uf']));assert q,c;c['pop']=q['pop'];q['id']=1
R=re.search(r"const ROTAS=\[(.*?)\n\]\.map",D,re.S)[1];rot=[]
for m in re.finditer(r"\['(\w+)','(\w+)',(\d+),'([^']+)','(\w+)',\[([^\]]*)\]",R):rot.append((m[1],m[2],int(m[3]),m[4],m[5]))
# ligacoes a mais, para chegar a cidades grandes que ficavam de fora
EX="""Uruguaiana RS|sma|BR-290|simples;Passo Fundo RS|cxs|BR-285|simples;Passo Fundo RS|Chapecó SC|BR-480|simples;Chapecó SC|Cascavel PR|BR-163|simples;Cascavel PR|igu|BR-277|dupla;Passo Fundo RS|sma|BR-158|simples;Chapecó SC|Lages SC|BR-282|simples;Lages SC|flo|BR-282|simples;Blumenau SC|joi|BR-470|dupla;Blumenau SC|Lages SC|BR-470|simples;Uruguaiana RS|Passo Fundo RS|BR-285|simples;Guarapuava PR|cwb|BR-277|simples;Rio Grande RS|pel|BR-392|dupla;Sant'Ana do Livramento RS|sma|BR-158|simples;Bagé RS|pel|BR-293|simples;Sant'Ana do Livramento RS|Bagé RS|BR-293|simples;
Sorocaba SP|sao|SP-280|dupla;Sorocaba SP|bau|SP-300|dupla;Presidente Prudente SP|bau|SP-270|dupla;Presidente Prudente SP|ldb|SP-425|simples;Presidente Prudente SP|cgr|BR-267|simples;Araçatuba SP|bau|SP-300|dupla;Araçatuba SP|Três Lagoas MS|BR-262|dupla;Três Lagoas MS|cgr|BR-262|simples;Araçatuba SP|sjp|SP-310|simples;Uberaba MG|rao|BR-050|dupla;Uberaba MG|udi|BR-050|dupla;Uberaba MG|bhz|BR-262|simples;Franca SP|rao|SP-334|dupla;Poços de Caldas MG|cpq|SP-342|simples;Pouso Alegre MG|sao|BR-381|dupla;Pouso Alegre MG|bhz|BR-381|dupla;Patos de Minas MG|udi|BR-365|simples;Patos de Minas MG|bhz|BR-262|simples;Cabo Frio RJ|rio|RJ-124|simples;Cabo Frio RJ|cpo|BR-101|simples;Ipatinga MG|bhz|BR-381|simples;Ipatinga MG|gvr|BR-381|simples;Teófilo Otoni MG|gvr|BR-116|simples;Teófilo Otoni MG|vca|BR-116|simples;Cachoeiro de Itapemirim ES|vix|BR-101|simples;Linhares ES|vix|BR-101|simples;Linhares ES|psg|BR-101|simples;
Corumbá MS|cgr|BR-262|simples;Rio Verde GO|gyn|BR-060|dupla;Rio Verde GO|ron|BR-364|simples;Itumbiara GO|gyn|BR-153|dupla;Itumbiara GO|udi|BR-153|dupla;Cáceres MT|cgb|BR-070|simples;Luziânia GO|bsb|BR-040|dupla;Gurupi TO|pmw|BR-153|simples;Araguaína TO|pmw|BR-153|simples;Araguaína TO|itz|BR-153|simples;Barra do Garças MT|cgb|BR-070|simples;Barra do Garças MT|gyn|BR-060|simples;
Irecê BA|fsa|BA-052|simples;Irecê BA|bar|BA-052|simples;Bom Jesus da Lapa BA|bar|BR-242|simples;Bom Jesus da Lapa BA|vca|BR-430|simples;Jequié BA|vca|BR-116|simples;Jequié BA|fsa|BR-116|simples;Paulo Afonso BA|pnz|BR-110|simples;Paulo Afonso BA|mcz|BR-423|simples;Paulo Afonso BA|aju|BR-110|simples;Garanhuns PE|cau|BR-423|simples;Garanhuns PE|Paulo Afonso BA|BR-423|simples;Serra Talhada PE|cau|BR-232|simples;Serra Talhada PE|jdo|BR-116|simples;Patos PB|cpv|BR-230|simples;Patos PB|jdo|BR-230|simples;Patos PB|mvf|BR-110|simples;Caicó RN|nat|BR-226|simples;Caicó RN|Patos PB|BR-427|simples;Sobral CE|for|BR-222|simples;Sobral CE|the|BR-222|simples;Parnaíba PI|the|BR-343|simples;Parnaíba PI|Sobral CE|BR-402|simples;Picos PI|the|BR-316|simples;Picos PI|pnz|BR-407|simples;Picos PI|jdo|BR-230|simples;Floriano PI|the|BR-343|simples;Floriano PI|Picos PI|BR-230|simples;Floriano PI|Balsas MA|BR-230|simples;Balsas MA|itz|BR-010|simples;Iguatu CE|for|BR-116|simples;Iguatu CE|jdo|BR-116|simples;Santa Inês MA|slz|BR-135|simples;Santa Inês MA|itz|BR-222|simples;Santa Inês MA|bel|BR-316|simples;
Altamira PA|mab|BR-230|terra;Altamira PA|stm|BR-230|terra;Paragominas PA|bel|BR-010|simples;Paragominas PA|itz|BR-010|simples;Cruzeiro do Sul AC|rbr|BR-364|simples;Vilhena RO|jpr|BR-364|simples;Vilhena RO|cgb|BR-364|simples;Ariquemes RO|pvh|BR-364|simples;Humaitá AM|pvh|BR-319|simples;Redenção PA|mab|BR-155|simples;Redenção PA|pmw|BR-153|simples;Alta Floresta MT|sin|MT-208|simples"""
nom={}
def acha(s):
    if s in cid:return s
    n,u=s.rsplit(' ',1);m=porN.get((n,u));assert m,s
    if m.get('id')==1:return next(k for k,c in cid.items() if c['n']==n and c['uf']==u)
    if s not in nom:
        i='x%02d'%len(nom);nom[s]=i;cid[i]=dict(n=n,uf=u,p=m['p'],pop=m['pop'],fixa=1);m['id']=1
    return nom[s]
for t in EX.replace('\n','').split(';'):
    a,b,v,tp=t.strip().split('|');rot.append((acha(a),acha(b),None,v,tp))
# ancora cada cidade no grafo
for i,c in cid.items():
    q=perto(c['p'],60)
    if not q:print('sem estrada perto',i,c['n']);continue
    # so nos da componente principal
    c['q']=q
comp={};n=0
for k in G:
    if k in comp:continue
    n+=1;st=[k];comp[k]=n
    while st:
        u=st.pop()
        for w in G[u]:
            if w not in comp:comp[w]=n;st.append(w)
cc=collections.Counter(comp.values());big=cc.most_common(1)[0][0];print('componentes',cc.most_common(4))
for i,c in cid.items():
    c['g']=next((q for d,q in c.get('q',[]) if comp[q]==big),None);c['dg']=km(c['p'],c['g']) if c['g'] else None
    if c['g'] is None or c['dg']>25:print('longe',i,c['n'],c['dg'])
    c.pop('q',None)
def atalho(a,b,meio=[]):
    P=[cid[a]['g'],*meio,cid[b]['g']];novo=[]
    for x,y in zip(P,P[1:]):
        n=int(km(x,y)/5)+1;nx=-(y[1]-x[1]);ny=y[0]-x[0]
        W=[(x[0]+(y[0]-x[0])*i/n+nx*.05*math.sin(math.pi*2*i/n),x[1]+(y[1]-x[1])*i/n+ny*.05*math.sin(math.pi*2*i/n)) for i in range(n+1)]
        for u,w in zip(W,W[1:]):liga(u,w);novo+=[key(u)]
    for k in novo[3:-3]:
        for d,q in perto(k,3.5)[:2]:
            if q not in novo:liga(k,q,1.4);break
us={}
def via(a,b):
    D={a:0};P={};H=[(0,a)]
    while H:
        d,u=heapq.heappop(H)
        if u==b:break
        if d>D[u]:continue
        for w,l in G[u].items():
            e=(u,w) if u<w else (w,u);nd=d+l*(.74 if e in us else 1)
            if nd<D.get(w,1e9):D[w]=nd;P[w]=u;heapq.heappush(H,(nd,w))
    if b not in P:return None
    r=[b]
    while r[-1]!=a:r.append(P[r[-1]])
    return r[::-1]
porn=lambda n:next(k for k,c in cid.items() if c['n']==n)
for a,b in [('Maringá','Dourados'),('Foz do Iguaçu','Dourados'),('Anápolis','Goiânia'),('Goiânia','Campo Grande'),('Sinop','Santarém'),('Imperatriz','Marabá'),('Sorocaba','Bauru'),('Presidente Prudente','Londrina'),('Patos de Minas','Uberlândia'),('Barra do Garças','Goiânia'),('Garanhuns','Caruaru'),('Caicó','Patos'),('Iguatu','Juazeiro do Norte'),('Altamira','Santarém'),('Alta Floresta','Sinop')]:atalho(porn(a),porn(b))
ruim=[]
for a,b,k,v,t in rot:
    if t=='balsa':continue
    A,B=cid[a],cid[b]
    if not A['g'] or not B['g']:ruim.append((A['n'],B['n'],'sem ancora'));continue
    p=via(A['g'],B['g'])
    if not p:ruim.append((A['n'],B['n'],'sem caminho'));continue
    l=sum(km(x,y) for x,y in zip(p,p[1:]));r=km(A['p'],B['p'])
    if l>r*1.75+30:ruim.append((A['n'],B['n'],round(l),round(r)))
    for x,y in zip(p,p[1:]):us.setdefault((x,y) if x<y else (y,x),(v,t))
print('ruins',ruim)
N=collections.defaultdict(set)
for (x,y) in us:N[x].add(y);N[y].add(x)
J=[k for k in N if len(N[k])>2];print('nos usados',len(N),'entroncamentos',len(J),'km',round(sum(km(a,b) for a,b in us)))
json.dump(dict(us=[[a,b,*v] for (a,b),v in us.items()],cid=cid),open('geo/us.json','w'),ensure_ascii=False)
import pickle;pickle.dump((dict(us),cid,M,rot),open('geo/us.pkl','wb'))
