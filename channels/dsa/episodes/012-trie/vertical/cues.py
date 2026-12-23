"""The real trie behind the picture: names in a tree, one letter per branch. python3 cues.py = all checks, with 1 crore names."""
NAMES=['MEENA','MOHIT','PAPA','PLUMBER','PREETI','PRINCE','PRIYA','RAHUL','ROHAN','AMIT']
def trie(names):
    root={}
    for n in names:
        d=root
        for ch in n:d=d.setdefault(ch,{})
        d['$']=n
    return root
def count(d):return sum(1+count(v) for k,v in d.items() if k!='$')   # letters written on the tree
def under(d):return [v if k=='$' else None for k,v in d.items() if k=='$']+[x for k,v in d.items() if k!='$' for x in under(v)]
def walk(root,pre):
    d,s=root,0
    for ch in pre:
        if ch not in d:return s,[]
        d=d[ch];s+=1
    return s,sorted(under(d))
def check():
    t=trie(NAMES)
    R=[walk(t,p) for p in('P','PR','PRI')]
    assert R==[(1,['PAPA','PLUMBER','PREETI','PRINCE','PRIYA']),(2,['PREETI','PRINCE','PRIYA']),(3,['PRINCE','PRIYA'])]
    q=trie(['RAM','RAVI','RAVINA']);assert count(q)==7 and len('RAMRAVIRAVINA')==13
    return R
def cues(T):
    check();q=lambda k,f:round(T[k][0]+(T[k][1]-T[k][0])*f,3)
    T.update(press=q('a1',.86),cut=[q('b2',.8),q('b3',.82),q('b4',.36)]);return T
if __name__=='__main__':
    import itertools
    print(check());A='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    print('letters on the quiz tree:',count(trie(['RAM','RAVI','RAVINA'])),'written separately: 13')
    # 1 crore different 5-letter names as an array trie: how many steps to reach P-R-I, and how many names hang there
    names=itertools.islice((''.join(x) for x in itertools.product('PRIYANSKMTDHEOLUGBVJCFWZQX',repeat=5)),10**7)
    kids={};n=0;ids=[0]
    next_id=1
    for w in names:                              # keep only 3 levels, enough for the prefix
        cur=0
        for ch in w[:3]:
            k=(cur,ch)
            if k not in kids:kids[k]=next_id;next_id+=1
            cur=kids[k]
        n+=1
    cur=steps=0
    for ch in 'PRI':cur=kids[(cur,ch)];steps+=1
    print(n,'names, steps to reach PRI:',steps)
