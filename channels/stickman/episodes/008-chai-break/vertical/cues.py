"""The four rings of the bell and everything that hangs on them. Rings 1 to 3 are Jugaad's foot on the string, ring 4 is the bell on his head."""
def cues(T):
    e=lambda i:T[i][1];s=lambda i:T[i][0]
    C=dict(POKE=s('a2')+.25,SIT=s('a3')-.05,KET=s('a3')+.1,SIP=e('a3')+.15,DOWN=s('b1')-.2,
        UP1=e('b1')+.02,LIE1=e('b1')+.72,DROP1=e('b1')+1.3,
        EAT=s('b2')+.5,DUSK=e('b4')+.05,UP2=e('b4')+.3,LIE2=e('b4')+.8,DROP2=e('c1')+.12,
        COAT=s('c2')-.1,GO=e('c4')-.05,REV=s('d1')-.35,SNAP=e('d1')+1.0,BACK=s('d2')-.12)
    BELL=[.02,C['DROP1']+.27,C['DROP2']+.27,C['SNAP']+.19]
    assert len(BELL)==4 and BELL[1]<s('b2') and BELL[2]<s('c2') and BELL[3]<C['BACK'],(BELL,T)
    for k,v in C.items():T[k]=round(v,3)
    T['BELL']=[round(b,3) for b in BELL]
    return T
