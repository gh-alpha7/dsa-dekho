"""Moments of the race, all tied to the spoken lines."""
def cues(T):
    s=lambda i:T[i][0];e=lambda i:T[i][1]
    C={'WHIP':e('a1')+.05,'BACK':e('a2')+.12}
    C['LINK']=s('b2')+.15                                   # waves reach her shirt
    n=(e('b3')-s('b3'))
    for i,k in enumerate((.0,.2,.42)):C[f'N{3-i}']=s('b3')+n*k
    C['GO']=s('b3')+n*.68
    C['Z1']=e('b3')+.05;C['Z2']=C['Z1']+.42;C['Z3']=C['Z2']+.42
    C['CLOSE']=e('b4')+.1;C['PRESS']=e('c1')+.03;C['WING']=C['PRESS']+.5
    C['LIFT']=s('c2')+.75*(e('c2')-s('c2'))                 # feet leave the ground
    C['SKY']=s('c3')-.12;C['STALL']=s('d1')-.18
    C['GRAB']=s('d1')+.25;C['SHAD']=s('d2')+.1;C['SN']=e('d2')+.5
    C['AIR']=C['SN']+.38;C['COURT']=s('e1')-.15
    C['LOOK']=e('e3')+.1;C['BAN']=s('e4')+.45
    assert C['Z3']<s('b4') and C['LINK']+.6<s('b3') and C['AIR']<s('d3')
    for k,v in C.items():T[k]=round(v,3)
    return T
