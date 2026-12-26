"""The red bus moves first (SLIDE), the yellow one only when it is pushed (PUSH). Picture and sound read the same moments."""
def cues(T):
    s=lambda i:T[i][0];e=lambda i:T[i][1];f=lambda i,k:s(i)+k*(e(i)-s(i))
    C=dict(POP=s('b1')-.12,LAY=f('b1',.42),SIT=e('b1')+.2,RACK=e('b1')+.82,TOSS=e('b2')-.05,SHUT=e('b3')-.12,PUNCH=e('b3')+.32,BRAWL=e('b3')+.55,SLIDE=e('b3')+.62,
        PEACE=s('c1')-.03,STALL=e('c2')+.1,WIDE=f('c3',.5),OUT=s('d1')-.05,CHAP1=f('d1',.62),CHAP2=e('d1')+.02,PUSH=e('d3')+.42,W1=e('d4')+.12,W2=e('d4')+.5,CRASH=e('d4')+.95,CLEAR=s('e1')-.3)
    for k,v in C.items():T[k]=round(v,3)
    assert T['RACK']<s('b2')+.1 and T['CRASH']+.9<T['CLEAR'],T
    return T
