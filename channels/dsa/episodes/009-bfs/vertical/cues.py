"""The network of friends and the real BFS. Every number in the episode is computed and asserted here."""
import random,sys
C,R=5,6;YOU,PAPA=27,2
def graph():
    r=random.Random(586045);E=set()
    for i in range(C*R):
        a,b=divmod(i,C)
        if b<C-1 and r.random()<.66:E.add((i,i+1))
        if a<R-1 and r.random()<.66:E.add((i,i+C))
        if a<R-1 and b<C-1 and r.random()<.25:E.add((i,i+C+1) if r.random()<.5 else (i+1,i+C))
    return sorted(E)
def bfs(adj,s):
    day={s:0};told={s:None};line=[s]
    for u in line:                      # the line grows at the back while it is read from the front: a queue
        for v in adj[u]:
            if v not in day:day[v]=day[u]+1;told[v]=u;line.append(v)
    return day,told,line
def numbers():
    E=graph();adj=[[] for _ in range(C*R)]
    for a,b in E:adj[a].append(b);adj[b].append(a)
    day,told,line=bfs(adj,YOU);assert len(line)==30
    new=[sum(d==k for d in day.values()) for k in range(1,7)];assert new==[3,6,6,5,5,4]
    ch=[PAPA]
    while ch[-1]!=YOU:ch.append(told[ch[-1]])
    assert ch==[2,8,13,18,23,27] and day[PAPA]==5
    # nobody on the chain could have been told by two people on the same first day
    ways={YOU:1}
    for v in line[1:]:ways[v]=sum(ways[u] for u in adj[v] if day[u]==day[v]-1)
    assert ways[PAPA]==1
    sys.setrecursionlimit(5000);seen=[0]*30
    def paths(u):
        if u==PAPA:return 1
        seen[u]=1;n=sum(paths(v) for v in adj[u] if not seen[v]);seen[u]=0;return n
    n=paths(YOU);assert n==60109
    g=[[j for j in range(25) if abs(i//5-j//5)+abs(i%5-j%5)==1] for i in range(25)]
    quiz=bfs(g,12)[0];assert max(quiz.values())==4
    return E,adj,day,told,line,ch,n,[quiz[i] for i in range(25)]
def cues(T):
    q=lambda k,f:T[k][0]+(T[k][1]-T[k][0])*f
    E,adj,day,told,line,ch,n,quiz=numbers()
    T['E']=[list(e) for e in E];T['day']=[day[i] for i in range(30)];T['told']=[told[i] if told[i] is not None else -1 for i in range(30)]
    T['chain']=ch;T['quiz']=quiz;T['paths']=n
    T['D']=[round(x,3) for x in (q('b1',.12),q('b2',.12),q('b2',.62),q('b4',.05),q('b4',.36),q('b4',.68))]     # start of day 0..5
    T['ASK']=[round(x,3) for x in (q('c2',.05),q('c2',.62),q('c3',.42),q('c4',.1))]   # Sharma ji, chai, sir, friend
    r=random.Random(4);rt=[]                # some of the 60,109 routes, walked at random, for the picture
    while len(rt)<16:
        p=[YOU]
        while p[-1]!=PAPA:
            o=[v for v in adj[p[-1]] if v not in p]
            if not o:break
            p.append(r.choice(o))
        if p[-1]==PAPA and 8<=len(p)<=20:rt.append(p)
    T['routes']=rt
    return T
if __name__=='__main__':
    E,adj,day,told,line,ch,n,quiz=numbers();print('friendships',len(E),'paths',n,'chain',ch,'suspects',adj[YOU]);print([adj[i] for i in ch])
