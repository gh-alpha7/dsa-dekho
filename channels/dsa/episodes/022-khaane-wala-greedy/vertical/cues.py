from itertools import combinations
# name: start hour, end hour, lane on the board, colour
W=[('L',8,23,0),('E',10,14,1),('C',15.5,18.5,1),('H',19.25,23.5,1),('A',9,12,2),('F',12.25,16,2),('G',17,21,2),('S',11.5,13,3),('D',19,22.5,3),('B',12.5,15,4),('T',18,19.5,4)]
QUIZ=[('P',9,18),('Q',10,14),('R',13,16),('S',15,19),('T',20,23)]
ok=lambda a,b:a[2]<b[1] or b[2]<a[1]          # no overlap, and never end = start, so no doubt about touching
def pick(ws,key):
    out=[]
    for w in sorted(ws,key=key):
        if all(ok(w,o) for o in out):out.append(w)
    return [w[0] for w in out]
def best(ws):
    r=[[w[0] for w in c] for k in range(len(ws)+1) for c in combinations(ws,k) if all(ok(a,b) for a,b in combinations(c,2))]
    m=max(map(len,r));return m,[x for x in r if len(x)==m]
START,SHORT,END=(lambda w:w[1]),(lambda w:w[2]-w[1]),(lambda w:w[2])
def cues(T):
    assert len(W)==11 and len({w[2] for w in W})==11
    assert not any(a[2]==b[1] for a in W+QUIZ for b in W+QUIZ if (a in W)==(b in W))
    assert pick(W,START)==['L'] and sorted(pick(W,SHORT))==['S','T'] and pick(W,END)==['A','B','C','D'] and best(W)[0]==4
    n={w[0]:w for w in W}
    assert not ok(n['S'],n['A']) and not ok(n['S'],n['B']) and not ok(n['T'],n['C']) and not ok(n['T'],n['D'])
    assert min(SHORT(w) for w in W if w[0] not in 'ST')>1.5
    assert len(pick(QUIZ,END))==3==best(QUIZ)[0] and len(pick(QUIZ,START))==2==len(pick(QUIZ,SHORT))
    # who is cut by each pick
    left=list(W);cut=[]
    while left:
        p=min(left,key=END);cut.append([p[0],[w[0] for w in left if w!=p and not ok(w,p)]]);left=[w for w in left if ok(w,p)]
    T.update(W=[list(w) for w in W],cut=cut,quiz=[list(w) for w in QUIZ]);return T
if __name__=='__main__':
    t=cues({});print(t['cut']);print('best',best(W));print('start',pick(W,START),'short',pick(W,SHORT),'end',pick(W,END));print('quiz',pick(QUIZ,END),pick(QUIZ,START),pick(QUIZ,SHORT),best(QUIZ))
