from collections import deque
# '#' locked flat, G/N/M = the three flats where a party starts, U = Uncle's flat; row 0 is the top floor
MAP=['.....U',
     '.N...#','...#..','.#..#.','..#...','....M.','#..#..','G.....']
QUIZ=['.#..','.#.A','.#..','...B']
def cells(m,ch):return [(r,c) for r,l in enumerate(m) for c,x in enumerate(l) if x in ch]
def bfs(m,S):                                    # S: every starting flat goes into the queue at minute 0
    d={s:0 for s in S};own={s:i for i,s in enumerate(S)};frm={};order=list(S);Q=deque(S);pops=0
    while Q:
        r,c=Q.popleft();pops+=1
        for n in((r-1,c),(r,c+1),(r+1,c),(r,c-1)):
            if 0<=n[0]<len(m) and 0<=n[1]<len(m[0]) and m[n[0]][n[1]]!='#' and n not in d:
                d[n]=d[r,c]+1;own[n]=own[r,c];frm[n]=(r,c);order.append(n);Q.append(n)
    return d,own,frm,order,pops
def pack(m,S):
    d,own,frm,order,_=bfs(m,S);return [[r,c,d[r,c],own[r,c],*(frm.get((r,c),(-1,-1)))] for r,c in order]
def check():
    three=[cells(MAP,x)[0] for x in 'GNM'];p=cells(MAP,'U')[0];free=48-len(cells(MAP,'#'))
    assert len(MAP)==8 and all(len(l)==6 for l in MAP) and free==41
    d1=bfs(MAP,three[:1])[0];d3,own,_,_,pops=bfs(MAP,three)
    assert len(d1)==len(d3)==free and pops==free                       # the party reaches everybody; one round visits each flat once
    assert d1[p]==14==max(d1.values()) and list(d1.values()).count(14)==1   # Uncle alone is last, both times
    assert d3[p]==5==max(d3.values()) and list(d3.values()).count(5)==1
    each=[bfs(MAP,[s])[0] for s in three]
    assert all(d3[f]==min(e[f] for e in each)==each[own[f]][f] for f in d3)   # one joint round = the nearest of the three, for every flat
    a,b=cells(QUIZ,'A')[0],cells(QUIZ,'B')[0];z=bfs(QUIZ,[a,b])[0]
    assert len(z)==13 and max(z.values())==6 and list(z.values()).count(6)==1
    assert max(bfs(QUIZ,[a])[0].values())==8 and max(bfs(QUIZ,[b])[0].values())==6 and z[0,0]==6   # through the locks it would look like 4
    return three,p,(a,b)
def cues(T):
    three,p,ab=check()
    T.update(map=MAP,qmap=QUIZ,one=pack(MAP,three[:1]),three=pack(MAP,three),quiz=pack(QUIZ,list(ab)));return T
if __name__=='__main__':
    print(check());d=bfs(MAP,check()[0])[0]
    for r in range(8):print(' '.join(str(d.get((r,c),'#')) for c in range(6)))
