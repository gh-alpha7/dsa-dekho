"""The maze, the right-hand walker and the depth-first search. The scene only draws what is computed here.
python3 cues.py = all checks;  python3 cues.py search = how the maze was found."""
import random
W,H=7,6;DIR=[(0,-1),(1,0),(0,1),(-1,0)]            # up, right, down, left
SEED=345191
def maze(seed):
    q=random.Random(seed);A={(x,y):set() for x in range(W) for y in range(H)}
    def cut(a,b):A[a].add(b);A[b].add(a)
    st=[(q.randrange(W),q.randrange(H))];seen={st[0]}
    while st:
        x,y=st[-1];n=[(x+a,y+b) for a,b in DIR if (x+a,y+b) in A and (x+a,y+b) not in seen]
        if n:b=q.choice(n);cut((x,y),b);seen.add(b);st.append(b)
        else:st.pop()
    for _ in range(q.choice((1,2,3))):
        c=q.choice(sorted(A));d=q.choice(DIR);b=(c[0]+d[0],c[1]+d[1])
        if b in A:cut(c,b)
    ex=(q.randrange(W),0);s=(q.randrange(W),q.randrange(H));order=[0,1,2,3];q.shuffle(order);return A,s,ex,order,q.randrange(4)
def right_hand(A,s,ex,h,n=400):
    """at every step: right if open, else straight, else left, else turn round. The way out is up from ex."""
    p=s;P=[(p,h)]
    for _ in range(n):
        for k in(1,0,3,2):
            d=(h+k)%4;b=(p[0]+DIR[d][0],p[1]+DIR[d][1])
            if p==ex and d==0:return P,'out'
            if b in A[p]:p,h=b,d;break
        P.append((p,h))
    return P,'lost'
def dfs(A,s,ex,order):
    """path of the walker [cell, kind]; kind: new, back. stops at the exit"""
    seen={s};st=[s];P=[[s,'new']];E=[]
    while st:
        u=st[-1]
        if u==ex:return P,E,st
        n=[b for b in((u[0]+DIR[k][0],u[1]+DIR[k][1]) for k in order) if b in A[u] and b not in seen]
        if n:seen.add(n[0]);st.append(n[0]);P.append([n[0],'new'])
        else:
            if P[-1][1]=='new':E.append((len(P)-1,'dead' if len(A[u])==1 else 'wool',u,[v for v in A[u] if len(st)<2 or v!=st[-2]]))
            st.pop()
            if st:P.append([st[-1],'back'])
    return P,E,st
def good(seed):
    A,s,ex,o,h=maze(seed);R,r=right_hand(A,s,ex,h)
    if r!='lost':return
    L=next((i for i in range(1,60) if R[i]==R[0]),0)
    if not 8<=L<=14:return
    P,E,st=dfs(A,s,ex,o)
    if [e[1] for e in E]!=['dead','wool'] or not P or P[-1][0]!=ex:return
    ring={c for c,_ in R[:L]}
    if len(ring)!=L or E[1][3]!=[s]:return
    return A,s,ex,o,h,R,L,P,E,st
def show(g):
    A,s,ex,o,h,R,L,P,E,st=g
    for y in range(H):
        print(''.join('+'+('  ' if (x,y-1) in A[(x,y)] or (y==0 and (x,y)==ex) else '--') for x in range(W))+'+')
        print(''.join((' ' if (x-1,y) in A[(x,y)] else '|')+('S ' if (x,y)==s else '% -2d'%0 if 0 else '  ') for x in range(W))+'|')
    print('+--'*W+'+')
TREE={'A':'BC','B':'DE','C':'FG'}                     # quiz: seven rooms, left door first
def order(u='A'):return [u]+[z for v in TREE.get(u,'') for z in order(v)]
def cues(T):
    A,s,ex,o,h,R,L,P,E,st=good(SEED);q=lambda i,f:T[i][0]+(T[i][1]-T[i][0])*f
    walls=[]
    for x in range(W):
        for y in range(H):
            if (x+1,y) not in A[(x,y)]:walls.append([x+.5,y-.5,x+.5,y+.5])
            if (x,y+1) not in A[(x,y)]:walls.append([x-.5,y+.5,x+.5,y+.5])
            if x==0:walls.append([-.5,y-.5,-.5,y+.5])
            if y==0 and (x,y)!=ex:walls.append([x-.5,-.5,x+.5,-.5])
    a,b=E[0][0],E[1][0];ja=next(i for i in range(a,b) if P[i+1][1]=='new');jb=next(i for i in range(b,len(P)) if P[i+1][1]=='new');n=len(P)-1
    U={}
    for (u,_),(v,_) in zip(P,P[1:]):k=tuple(sorted((u,v)));U[k]=U.get(k,0)+1
    assert max(U.values())==2 and order()[4]=='C' and ja-a==4 and jb-b==3
    T.update(walls=walls,ring=[list(c) for c,_ in R[:L]],P=[[*c,int(k=='new')] for c,k in P],s=list(s),ex=list(ex),
        uses=[[(u[0]+v[0])/2,(u[1]+v[1])/2,k] for (u,v),k in U.items()],marks=[a,ja,b,jb,n],
        go=[[q('b3',.36),q('c1',.16),0,a],[q('c1',.42),q('c1',.97),a,ja],[T['c2'][0]-.1,q('c2',.55),ja,b],[q('c3',.62),T['c3'][1]+.05,b,jb],[T['c4'][0]-.05,q('c4',.8),jb,n]],
        lap=[0,q('a2',.02),q('a2',.34),q('a2',.67)])
    return T
if __name__=='__main__':
    import sys
    if len(sys.argv)<2:
        A,s,ex,o,h,R,L,P,E,st=g=good(SEED);show(g)
        print('always right: back at the start, same direction, after',L,'steps; after 100000 steps:',right_hand(A,s,ex,h,100000)[1])
        print('walking in through the exit opening, always right:',right_hand(A,ex,ex,2)[1])
        c={}
        for (a,_),(b,_) in zip(P,P[1:]):k=frozenset((a,b));c[k]=c.get(k,0)+1
        print('DFS:',len(P)-1,'steps, turns back at',[(e[1],e[2]) for e in E],'most uses of one corridor',max(c.values()))
        t=set()
        for seed in range(3000):                          # any maze: no corridor more than twice, and always out
            A,s,ex,o,h=maze(seed);P,E,st=dfs(A,s,ex,o);c={}
            for (a,_),(b,_) in zip(P,P[1:]):k=frozenset((a,b));c[k]=c.get(k,0)+1
            t.add((max(c.values(),default=0),P[-1][0]==ex))
        print('3000 random mazes, (most uses of a corridor, got out):',sorted(t));print('quiz order',order())
    if 'search' in sys.argv:
        n=0
        for seed in range(2000000):
            g=good(seed)
            if g:
                A,s,ex,o,h,R,L,P,E,st=g;a,b=E[0][0],E[1][0];ba=sum(1 for p in P[a+1:b] if p[1]=='back');bb=sum(1 for p in P[b+1:] if p[1]=='back')
                fin=len(P)-1-b-bb
                if 3<=a<=9 and 2<=ba<=4 and 2<=bb<=5 and 4<=fin<=9 and len(P)<=40 and 1<=s[1]:
                    print('seed',seed,'loop',L,'to dead end',a,'back',ba,'to wool',b-a-ba,'back',bb,'to exit',fin,'start',s,'exit',ex);show(g);n+=1
                    if n==8:break
