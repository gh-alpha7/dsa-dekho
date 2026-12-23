# The real functions run here. WR[k]: moment stair k+1 gets its number in chalk (order of the top-down memo function).
# ASKS: 220 evenly spaced samples of the 150,049 questions of the plain recursion, as [asking stair, asked stair].
def cues(T):
    q=lambda i,f:T[i][0]+(T[i][1]-T[i][0])*f
    log=[]
    def plain(n,by):
        log.append((by,n));return n if n<3 else plain(n-1,n)+plain(n-2,n)
    w=plain(25,25);assert (w,len(log))==(121393,150049)
    memo={};calls=[]
    def ways(n):
        calls.append(n)
        if n in memo:return memo[n]
        if n<3:return n
        memo[n]=ways(n-1)+ways(n-2);return memo[n]
    assert ways(25)==w and len(calls)==47 and list(memo)==list(range(3,26))
    five=[];f=lambda n:(five.append(n),n if n<3 else f(n-1)+f(n-2))[1];f(5);assert five.count(3)==2
    broken=lambda n:0 if n==3 or n<0 else 1 if n==0 else broken(n-1)+broken(n-2)
    assert broken(8)==10
    T['WAYS']=[1,2]+[memo[n] for n in range(3,26)]
    a,b=T['d1'][0]+.35,T['d2'][0]-.12
    T['WR']=[round(x,3) for x in [q('c2',.22),q('c2',.5),q('c2',.92),q('c3',.86),q('c4',.44)]+[a+(b-a)*(k/19)**.8 for k in range(20)]]
    assert T['WR']==sorted(T['WR'])
    T['ASKS']=[list(log[int(i*(len(log)-1)/219)]) for i in range(220)]
    T['READ']=round(q('c4',.8),3)
    T['HOPS']=[round(x,3) for x in (q('a2',.5),q('a2',.82))]
    T['QH']=[round(x,3) for x in (T['g1'][0]+.5,q('g1',.42),q('g1',.86))]   # hop to 1-2, slip at 3, jump over
    return T
