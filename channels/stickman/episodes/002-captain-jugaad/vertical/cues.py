# Rule of the episode: every thing breaks exactly 1.0 s after its hit. H = hits, B = breaks (umbrella, lid, chappal, pillar).
def cues(T):
    q=lambda i,f:round(T[i][0]+(T[i][1]-T[i][0])*f,3)
    T['H']=[round(x,3) for x in (T['a3'][1]-.95,T['b1'][1]+1.15,T['c3'][1]+.5,T['d2'][1]-.1)]
    T['B']=[round(h+1,3) for h in T['H']]
    T['EXIT']=q('b1',.55);T['BACK']=round(T['b1'][1]+.45,3)   # runs to the kitchen, returns with the lid
    T['RUN']=q('c3',.4);T['THROW']=round(T['c3'][1]-.05,3)
    T['LOOK']=q('d1',.42)                                     # goon notices the pillar
    T['POP']=round(T['e1'][0]-.75,3)                          # heads come out of the rubble
    T['FAN']=round(T['e2'][1]+.4,3)                           # the fan lands on the helmet
    return T
