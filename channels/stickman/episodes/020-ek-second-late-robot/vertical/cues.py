"""The rule of the episode: the robot answers every command exactly DELAY seconds after the command has been said."""
DELAY=1.0
def cues(T):
    s=lambda i:T[i][0];e=lambda i:T[i][1];f=lambda i,k:s(i)+k*(e(i)-s(i))
    T['CMD']=[round(e(i),3) for i in('b1','m1','m2','m3','c1','d1','e1')]       # last word of the command
    T['HIT']=[round(x+DELAY,3) for x in T['CMD']]                                  # punch, punch, punch, punch, on the villain, high five, laugh
    C=dict(HOP=f('a2',.62),CLOSE=s('a3')-.08,SPOON=f('a3',.42),TAPE1=f('a3',.62),TAPE2=f('a3',.74),TAPE3=f('a3',.86),SLAP=e('a3')+.08,WAKE=e('a3')+.2,WIDE=e('a3')+.36,
        COIN=e('b1')+.72,JUMP=T['HIT'][3]+.12,GRAB=s('c1')+.02,SLIP=e('c1')+.12,FREE=e('c1')+.46,TURN=s('d2')-.05,DUO=s('e1')-.3)
    for k,v in C.items():T[k]=round(v,3)
    assert e('d2')<T['HIT'][5]-.03 and abs(s('e2')-T['HIT'][6])<.03 and T['HIT'][0]<s('b2') and T['HIT'][3]<s('c1') and T['HIT'][4]<s('d1'),T
    return T
