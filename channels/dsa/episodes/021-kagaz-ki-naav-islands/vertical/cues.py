from collections import deque
G=['.##.##.#','.#...#.#','.#####..','.......#','.##...##','.##.....','...##.#.','...##.##']   # main terrace, # = water
Q=['##..#','.#.##','..#..','##.##','#####']                                                # quiz terrace
S4=((0,1),(1,0),(0,-1),(-1,0));S8=S4+((1,1),(1,-1),(-1,1),(-1,-1))
def ponds(G,D=S4):
    """tile by tile, row by row; uncoloured water = new boat, BFS colours everything it can reach"""
    R,C=len(G),len(G[0]);col={};out=[]
    for r in range(R):
        for c in range(C):
            if G[r][c]!='#' or (r,c) in col:continue
            dist={(r,c):0};par={};col[r,c]=len(out);h=deque([(r,c)])
            while h:
                a,b=h.popleft()
                for x,y in((a+dx,b+dy) for dx,dy in D):
                    if 0<=x<R and 0<=y<C and G[x][y]=='#' and (x,y) not in col:col[x,y]=len(out);dist[x,y]=dist[a,b]+1;par[x,y]=(a,b);h.append((x,y))
            e=max(dist,key=dist.get);p=[e]
            while p[-1] in par:p.append(par[p[-1]])
            out.append({'start':[r,c],'cells':[[*k,v] for k,v in dist.items()],'path':[list(x) for x in p[::-1]]})
    return out
def cues(T):
    a=ponds(G);assert len(a)==6 and len(ponds(G,S8))==5
    assert [p['start'] for p in a]==[[0,1],[0,7],[3,7],[4,1],[6,3],[6,6]]
    assert a[0]['path'][-1]==[0,4] and [0,2,1] in a[0]['cells']   # the boat comes round to the arm the scan meets later
    b=ponds(Q);assert len(b)==4 and len(ponds(Q,S8))==1
    T.update(G=G,Q=Q,ponds=a,quiz=b)
    if 'a1' in T:   # moments shared by picture and sound
        q=lambda k,f:T[k][0]+(T[k][1]-T[k][0])*f
        d=[q('b2',.74),q('c2',.46),q('c2',.88),q('c3',.17),q('c4',.22),T['c5'][0]-.16]
        f0=q('b3',.04);T['drop']=d;T['fill']=[[f0,(q('b3',.62)-f0)/9]]+[[x+.14,.15] for x in d[1:]]
        S=[(T['b2'][0]-.5,0,0),(q('b2',.45),0,1),(T['c1'][0]-.05,0,2),(q('c1',.07),0,3),(q('c1',.16),0,4),(q('c1',.86),0,5),(q('c1',.96),0,6),(T['c2'][0]+.08,0,7)]
        def run(a,b,p,z):   # every tile between two stops, quickly
            n=z-p;S.extend((a+(b-a)*(i+1)/n,(p+i+1)//8,(p+i+1)%8) for i in range(n))
        run(q('c2',.6),q('c2',.85),7,31);run(T['c3'][0]-.2,T['c3'][0]+.1,31,33);run(T['c4'][0]-.05,q('c4',.16),33,51);run(T['c5'][0]-.4,T['c5'][0]-.22,51,54)
        T['scan']=[[round(x,3),r,c] for x,r,c in S]
        for (_,r,c),p in zip([s for s in S if (s[1],s[2]) in {tuple(p['start']) for p in a}],a):assert [r,c]==p['start']
    return T
if __name__=='__main__':
    t=cues({});[print(p) for p in t['ponds']];print(len(t['ponds']),len(ponds(G,S8)),len(t['quiz']),len(ponds(Q,S8)))
