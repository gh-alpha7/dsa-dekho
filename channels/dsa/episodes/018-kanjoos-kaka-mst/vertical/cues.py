"""A real Kruskal on ten villages. python3 cues.py = all checks (all 10 crore trees take about 10 s, needs gcc)."""
import math,random,itertools
P=[(-367,240),(108,340),(-9,-161),(343,124),(357,-395),(-327,55),(-84,-400),(344,-75),(-381,-417),(119,-37)]
KM=lambda a,b:round(math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1])/9)
WIRES=sorted((KM(a,b),a,b) for a in range(10) for b in range(a+1,10))
QUIZ=[(1,0,1),(2,1,2),(3,0,2),(4,2,3),(5,1,3)]          # A-B 1, B-C 2, A-C 3, C-D 4, B-D 5
def twenty():
    """20 villages in a box of 400 x 330, and the wires Kruskal lays"""
    r=random.Random(11);V=[]
    while len(V)<20:
        x,y=r.randint(-205,205),r.randint(-150,150)
        if all(math.hypot(x-a,y-b)>62 for a,b in V):V.append((x,y))
    W=sorted((math.hypot(V[a][0]-V[b][0],V[a][1]-V[b][1]),a,b) for a in range(20) for b in range(a+1,20));assert len(W)==190
    E=[[a,b] for _,a,b,ok,_ in kruskal(20,W) if ok];assert len(E)==19
    return {'V':V,'E':E}
def kruskal(n,W):
    """returns every wire picked up: [km, a, b, laid?, group of each village afterwards]"""
    up=list(range(n));size=[1]*n;log=[];laid=0
    def find(x):
        while up[x]!=x:x=up[x]
        return x
    for w,a,b in W:
        x,y=find(a),find(b);ok=x!=y
        if ok:
            if size[x]<size[y]:x,y=y,x
            up[y]=x;size[x]+=size[y];laid+=1
        log.append([w,a,b,ok,[find(i) for i in range(n)]])
        if laid==n-1:break
    return log
def tree(code,n=10):
    """Pruefer code -> tree; every code is a different tree, so there are n**(n-2)"""
    d=[1+code.count(i) for i in range(n)];E=[]
    for c in code:
        l=d.index(1);E.append([l,c]);d[l]=0;d[c]-=1
    E.append([i for i in range(n) if d[i]==1]);return E
def cues(T):
    L=kruskal(10,WIRES);T['P']=P;T['log']=L;T['tray']=[w for w,_,_ in WIRES][:14];T['quiz']=QUIZ
    r=random.Random(4);T['tries']=[tree([r.randrange(10) for _ in range(8)]) for _ in range(40)]
    g=L[-2][4];T['side']=[int(x!=g[0]) for x in g]       # the two parts just before the last wire
    T['cross']=sorted([w,a,b] for w,a,b in WIRES if g[a]!=g[b])
    # light runs from village 9 along the laid wires: [from, to, step]
    G=[(a,b) for _,a,b,ok,_ in L if ok];seen={9:0};order=[];q=[9]
    while q:
        x=q.pop(0)
        for a,b in G:
            y=b if a==x else a if b==x else None
            if y is not None and y not in seen:seen[y]=seen[x]+1;order.append([x,y,seen[x]]);q.append(y)
    assert len(order)==9;T['light']=order
    T['big']=twenty();return T
def check():
    assert len(WIRES)==45;L=kruskal(10,WIRES);laid=[l for l in L if l[3]]
    assert len(L)==12 and len(laid)==9 and sum(l[0] for l in laid)==263 and [l[0] for l in L if not l[3]]==[31,40,42]
    assert len({l[0] for l in L})==12 and sum(w==43 for w,_,_ in WIRES)==1
    T=cues({});assert sorted(T['side']).count(0)==2 and len(T['cross'])==16 and T['cross'][0][0]==43<T['cross'][1][0]
    K=[l for l in kruskal(4,QUIZ) if l[3]];assert sum(l[0] for l in K)==7
    ok=[sum(w for w,_,_ in S) for S in itertools.combinations(QUIZ,3) if len({kruskal(4,sorted(S))[-1][4][i] for i in range(4)})==1]
    assert min(ok)==7 and ok.count(7)==1
    print('83 lakh years:',20**18/1e9/31557600/1e5)
    import subprocess,tempfile,os
    d=tempfile.mkdtemp();open(d+'/a.c','w').write('''#include <stdio.h>
int W[10][10]={%s};int main(){long n=0,ties=0;int best=1<<30;for(int x=0;x<100000000;x++){int c[8],d[10],y=x,s=0,used=0;for(int i=0;i<10;i++)d[i]=1;
for(int i=0;i<8;i++){c[i]=y%%10;y/=10;d[c[i]]++;}for(int i=0;i<8;i++){int l=0;while(d[l]!=1||(used>>l&1))l++;s+=W[l][c[i]];used|=1<<l;d[c[i]]--;}
int u=-1;for(int i=0;i<10;i++)if(!(used>>i&1)){if(u<0)u=i;else s+=W[u][i];}n++;if(s<best){best=s;ties=1;}else if(s==best)ties++;}printf("%%ld %%d %%ld",n,best,ties);}'''%','.join('{'+','.join(str(KM(a,b)) for b in range(10))+'}' for a in range(10)))
    subprocess.run(['gcc','-O2','-o',d+'/a',d+'/a.c'],check=True);o=subprocess.check_output(d+'/a',text=True);print('trees, best, how many best:',o);assert o=='100000000 263 1'
if __name__=='__main__':check();print('all checks pass')
