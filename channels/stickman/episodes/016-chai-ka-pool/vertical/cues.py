"""All moments of the story. Picture and sound both read them from here."""
def cues(T):
    s=lambda i:T[i][0];e=lambda i:T[i][1];f=lambda i,k:s(i)+k*(e(i)-s(i))
    C=dict(SINK=f('a2',.75),ATT=f('b1',.76),TOK=e('b1')+.42,SNAP=e('b1')+.9,
        CAL=f('b2',.42),GNG=e('b2')+.12,SLAP=e('b2')+.95,
        IN=s('c1')-.12,CALM=f('c1',.36),PARTY=f('c1',.62),TASTE=f('c2',.05),DR0=f('c2',.62),DR1=e('c2')+.95,
        LOOM=s('d1')-.12,DEF=e('d1')+.08,THUD=e('d1')+.82,WIN=s('d3')-.15,OUT=e('d3')+.75,
        POUR=f('e1',.45),FULL=e('e1')+.55,PUFF=e('e1')+.3,LIFT=e('e1')+.8,RIM=s('e2')-.18,
        BURP=e('e2')+.08,TURN=e('e2')+.4,FACE=e('e3')+.35)
    for k,v in C.items():T[k]=round(v,3)
    T['PLOP']=[round(C['SLAP']+.72+i*.04,3) for i in range(12)]   # each man meets the tea
    assert T['PLOP'][-1]<C['IN']+.03 and C['DR1']<C['LOOM'] and T['end']<=40,T
    return T
