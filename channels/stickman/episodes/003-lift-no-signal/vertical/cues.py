# Floors: 6, 5, 4 are the chase. The lift goes 4 -> 3 (AUNTY) -> 2 -> 1 -> 0. Aunty gets in at floor 3 only.
AUNTY=3
def cues(T):
    q=lambda i,f:T[i][0]+(T[i][1]-T[i][0])*f
    C={}
    C['WIDE']=T['a2'][0]-.12;C['CHASE']=T['a3'][0]-.08
    C['HOP']=[q('a2',f) for f in(.04,.36,.52,.67,.82)]      # five jumps over the building
    C['Z1']=T['b1'][0]-.12;C['H1']=T['b1'][1]+.12           # floor 6: appears behind him, kick
    C['Z2']=T['b2'][0]-.12;C['H2']=T['b2'][1]+.12           # floor 5: in front of him, punch
    C['Z3']=q('b3',.45);C['MISS']=T['b3'][1]+.1             # floor 4: he ducks and dives into the lift
    C['Z4']=T['c1'][0]-.1                                   # into the lift, doors still open
    C['SHUT']=T['c1'][1]-.15;C['DROP']=T['c1'][1]+.1        # doors close, only then the bars fall
    C['TRY']=[T['c1'][1]+.95,q('c2',.5)]
    C['ARR']=T['c2'][1]+.62                                 # doors open at floor AUNTY, his punch stops
    C['SHUT2']=T['d1'][1]-.1
    C['OPEN']=q('e1',.5);C['RISE']=C['OPEN']+.3             # the trunk opens, the bars come back
    e=T['e2'][1];C['F']=[e+.15,e+.42,e+.69,e+1.0]           # four blows in the lift
    C['GR']=e+1.4                                           # ground floor
    C['PUSH']=T['f2'][1]-.12
    for k,v in C.items():T[k]=[round(x,3) for x in v] if isinstance(v,list) else round(v,3)
    T['H']=[T['H1'],T['H2'],*T['F']];T['AUNTY']=AUNTY
    return T
