"""Waves of cold, bursts of ice and the ice that climbs up Uncle. Picture and sound both read them from here."""
X=[-185,-380,-575,-770,-960]          # groom, Nari, Jugaad, aunty, neighbour
def cues(T):
    s=lambda i:T[i][0];e=lambda i:T[i][1]
    C=dict(MOTH=1.35,W1=e('u1')-.12,DROP=s('u2')-.2,CRK=s('k1')+.12,M1=e('u3')-.2,M2=e('u4')-.15,ARR=s('u5')+.56*(e('u5')-s('u5')),M3=e('u5')+.28,
        QM=s('u6')+.52*(e('u6')-s('u6')),DARK=s('u6')+.68*(e('u6')-s('u6')),FZ=e('u6')+.08,W2=e('k5')-.1,TRAY=e('k5')+.72,GULP=e('k5')+1.18,TEAR=e('a4')+.1)
    for k,v in C.items():T[k]=round(v,3)
    T['F1']=[round(C['W1']+.1+(330-x)/1500,3) for x in X]      # when the first wave reaches each guest
    T['F2']=[round(C['W2']+.05+(35-x)/2600,3) for x in X]      # the boy's wave
    T['UP']=[round(s(k)+.35,3) for k in('k2','k3','k4')]       # Uncle's ice climbs a step
    assert T['F1'][-1]<s('a2')+.1 and T['F2'][-1]<C['TRAY'] and C['GULP']<s('a4') and T['end']<=40,T
    return T
