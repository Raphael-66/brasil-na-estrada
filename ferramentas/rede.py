import pickle,json,math,heapq,collections
us,cid,M,rot=pickle.load(open('geo/us.pkl','rb'));B=json.load(open('geo/bio.json'))
def km(a,b):
    m=math.cos(math.radians((a[1]+b[1])/2));return math.hypot((a[0]-b[0])*m,a[1]-b[1])*111.3
bio=lambda p:B['nomes'][B['g'][min(B['h']-1,max(0,int((6.1-p[1])/.2)))*B['w']+min(B['w']-1,max(0,int((p[0]+74.8)/.2)))]]
N=collections.defaultdict(set)
for x,y in us:N[x].add(y);N[y].add(x)
C={k:c for k,c in cid.items() if c['g'] and k!='mcp'}
# ancora no no usado mais perto
for k,c in C.items():c['g']=min(N,key=lambda q:km(q,c['p'])) if c['g'] not in N else c['g']
cel=collections.defaultdict(list)
for q in N:cel[(int(q[0]//.25),int(q[1]//.25))].append(q)
def prox(p,R):
    c=(int(p[0]//.25),int(p[1]//.25));b=(R,None)
    for i in(-1,0,1):
        for j in(-1,0,1):
            for q in cel.get((c[0]+i,c[1]+j),[]):
                d=km(p,q)
                if d<b[0]:b=(d,q)
    return b
nc=0
for m in sorted(M,key=lambda m:-m['pop']):
    if m.get('id') or m['pop']<9000:continue
    S=36 if m['pop']>280000 else 52 if m['pop']>90000 else 74
    if any(km(m['p'],c['p'])<S or km(m['p'],c['g'])<S for c in C.values()):continue
    d,q=prox(m['p'],13)
    if q is None or any(km(q,c['g'])<S for c in C.values()):continue
    C['c%03d'%nc]=dict(n=m['n'],uf=m['uf'],p=m['p'],pop=m['pop'],fixa=0,g=q);m['id']=1;nc+=1
print('cidades',len(C),'novas por populacao',nc)
dono={c['g']:k for k,c in C.items()}
J=sorted([k for k in N if len(N[k])>2],key=lambda k:-len(N[k]));nt=0
for j in J:
    if j in dono:continue
    d,k=min((km(j,c['g']),k) for k,c in C.items())
    if d<34:dono[j]=k;continue
    b=min((m for m in M if not m.get('id') and km(m['p'],j)<45),key=lambda m:km(m['p'],j)-min(20,m['pop']/4000),default=None)
    if not b:dono[j]=k;continue
    b['id']=1;i='j%02d'%nt;nt+=1;C[i]=dict(n=b['n'],uf=b['uf'],p=b['p'],pop=b['pop'],fixa=0,g=j,jn=1);dono[j]=i
print('entroncamentos virando cidade',nt)
E={};lac=0
for s in list(dono):
    for v in N[s]:
        p=[s,v]
        while p[-1] not in dono:
            n=[w for w in N[p[-1]] if w!=p[-2]]
            if len(n)!=1:break
            p.append(n[0])
        if p[-1] not in dono:continue
        a,b=dono[s],dono[p[-1]]
        if a==b:lac+=1;continue
        if a>b:a,b=b,a;p=p[::-1]
        l=sum(km(x,y) for x,y in zip(p,p[1:]))+km(p[0],C[a]['g'])+km(p[-1],C[b]['g']);t=collections.Counter(us[(x,y) if x<y else(y,x)] for x,y in zip(p,p[1:])).most_common(1)[0][0]
        if (a,b) not in E or E[a,b]['km']>l:E[a,b]=dict(a=a,b=b,km=l,via=t[0],tipo=t[1],P=p)
print('estradas',len(E),'km',round(sum(e['km'] for e in E.values())),'lacos',lac)
g=collections.Counter();[g.update((a,b)) for a,b in E];print('graus',collections.Counter(g.values()),[C[k]['n'] for k in C if not g[k]])
K=sorted(E.values(),key=lambda e:e['km']);print('curtas',[(C[e['a']]['n'],C[e['b']]['n'],round(e['km'])) for e in K[:12]],'longas',[(C[e['a']]['n'],C[e['b']]['n'],round(e['km'])) for e in K[-8:]])
c=km;print('grau alto',[(C[k]['n'],n) for k,n in g.most_common(8)])
a=next(iter(C));vis={a};st=[a];ad=collections.defaultdict(list)
for x,y in E:ad[x]+=[y];ad[y]+=[x]
while st:
    for w in ad[st.pop()]:
        if w not in vis:vis.add(w);st.append(w)
print('ligadas',len(vis),'de',len(C),[c['n'] for k,c in C.items() if k not in vis])
for k in list(C):
    if not g[k]:del C[k]
for e in E.values():
    b=[]
    for p in e['P'][::4]:
        q=bio(p)
        if not b or b[-1]!=q:b.append(q)
    e['bio']=b[:6]
for c in C.values():c['b']=bio(c['g'])
json.dump(dict(C=C,E=list(E.values())),open('geo/rede.json','w'),ensure_ascii=False)
