"""A real Union Find. python3 cues.py = all checks."""
import random
class UF:
    def __init__(s,n):s.bada=list(range(n));s.size=[1]*n
    def path(s,x):
        """x and everyone above, asking only 'who is your elder?'"""
        r=[x]
        while s.bada[x]!=x:x=s.bada[x];r.append(x)
        return r
    def find(s,x):return s.path(x)[-1]
    def union(s,a,b):
        """the smaller family goes under the bigger one: exactly one arrow changes. False = already one family"""
        a,b=s.find(a),s.find(b)
        if a==b:return False
        if s.size[a]<s.size[b]:a,b=b,a
        s.bada[b]=a;s.size[a]+=s.size[b];return True
QUIZ=[(0,1),(2,3),(1,2),(0,3)]          # A-B, C-D, B-C, A-D among six people
def groups(n,E):                        # the same answer without Union Find, by plain DFS
    G={i:[] for i in range(n)};seen=set();k=0
    for a,b in E:G[a].append(b);G[b].append(a)
    for i in range(n):
        if i in seen:continue
        k+=1;st=[i]
        while st:
            x=st.pop()
            if x not in seen:seen.add(x);st+=G[x]
    return k
def tallest(n):
    """tallest possible tree with n people under 'small under big': to grow by one step a family must at least double"""
    need=[1]
    while need[-1]*2<=n:need.append(need[-1]*2)
    return len(need)-1,need
def check():
    # the story: Golu 0, Papa 1, Tauji 2, Dadi=Nani 3, Monu 4, Mummy 5
    f=UF(6);f.bada=[1,2,3,3,5,3];assert f.path(0)==[0,1,2,3] and f.path(4)==[4,5,3]
    u=UF(6);did=[u.union(a,b) for a,b in QUIZ];left=len({u.find(i) for i in range(6)});assert did==[True,True,True,False] and left==3==groups(6,QUIZ)
    h,need=tallest(10**6);assert h==19 and need[-1]==524288 and need[-1]*2>10**6
    # the worst case really happens (always join equals), and random joins never beat floor(log2 n)
    n=2**19;w=UF(n);step=1
    while step<n:
        for i in range(0,n,2*step):w.union(i,i+step)
        step*=2
    assert max(len(w.path(i))-1 for i in range(n))==19
    r=random.Random(5)
    for n in range(1,400):
        w=UF(n)
        for _ in range(3*n):w.union(r.randrange(n),r.randrange(n))
        assert max(len(w.path(i))-1 for i in range(n))<=n.bit_length()-1
    # one marriage between two families changes one arrow; asking again by DFS visits everybody
    w=UF(30)
    for i in range(1,18):w.union(r.randrange(i),i)
    for i in range(19,30):w.union(r.randrange(18,i),i)
    old=w.bada[:];assert w.union(4,25) and sum(a!=b for a,b in zip(old,w.bada))==1
    return did,left,h,need
# the two families of the marriage scene: [x, y, parent]; 18 people and 12 people, all 30 drawn
def family(cx,top,row,kids,first):
    F=[[cx,top,first]];n=len(kids);P=[]
    for i in range(n):P.append(first+len(F));F.append([cx+(i-(n-1)/2)*100,row,first])
    for i,k in enumerate(kids):
        x=F[P[i]-first][0]
        for dx,dy in {1:[(0,125)],2:[(-24,115),(24,190)],3:[(-26,115),(26,150),(-22,215)]}[k]:F.append([x+dx,row+dy,P[i]])
    return F
def village():
    A=family(-255,-420,-90,[3,2,3,2,2],0);B=family(275,-250,-40,[2,2,1,2],18);V=A+B;assert (len(A),len(B))==(18,12)
    heart=(17,23)                                     # one of each family marries (a grandchild and a child)
    G={i:[] for i in range(30)}
    for i,(x,y,p) in enumerate(V):
        if p!=i:G[i].append(p);G[p].append(i)
    G[heart[0]].append(heart[1]);G[heart[1]].append(heart[0])
    seen=[];walk=[]                                   # a real DFS, with every step back
    def go(x):
        seen.append(x);walk.append([x,len(seen)])
        for y in G[x]:
            if y not in seen:go(y);walk.append([x,len(seen)])
    go(5);assert len(seen)==30 and len(walk)==59
    f=UF(30);f.bada=[p for _,_,p in V];f.size=[1]*30;f.size[0]=18;f.size[18]=12
    old=f.bada[:];assert f.union(*heart) and [i for i in range(30) if old[i]!=f.bada[i]]==[18] and f.bada[18]==0
    return V,heart,walk
def cues(T):
    T['need']=tallest(10**6)[1];T['quiz']=QUIZ;T['people'],T['heart'],T['walk']=village()
    return T
if __name__=='__main__':print(check());print(village()[1:])
