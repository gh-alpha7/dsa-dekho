import math
def cues(T):
    e=lambda i:T[i][1]
    C={}
    C['B1']=e('a2')+.25;C['K']=e('b2')+.05          # first ice breaks, kick stops
    C['B2']=e('a3')+.25;C['J']=e('b3')+.05          # second ice breaks, jump stops in the air
    C['FALL']=T['c1'][0]+.1;C['B3']=e('c1')+.55     # the block drops, then the last ice breaks
    C['HIT']=e('c2')+.5                             # the only punch that lands
    C['MID']=T['d2'][0]-.17                         # Monday
    C['THUD']=C['HIT']+2.6                          # Uncle falls back from the sky
    C['TOP']=e('d2')+.35;C['LAND']=C['TOP']+.45     # the sleeping hero topples on him
    C['ICE']=e('e1')+.1
    shown=lambda t:math.ceil(C['MID']-t)
    assert shown(C['HIT']-.2)==shown(C['HIT'])==shown(C['HIT']+.2)==4,C
    for k,v in C.items():T[k]=round(v,3)
    return T
