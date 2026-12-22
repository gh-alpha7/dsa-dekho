# Extra moments worked out from the voice timing. Gets T, returns T.
def cues(T):
    s=[round(T['d1'][0]+.95,3), round(T['d3'][0]+.85,3)]
    a=T['d4'][1]+.02; b=T['e1'][0]-.12      # step 3 .. step 31 landing
    w=[]
    for i in range(28):                       # gaps between steps 3..31
        k=i+3
        w.append(.42*(.82**i)+.09 if k<25 else .13+.035*(k-25))
    f=(b-a)/sum(w); t=a; s.append(round(t,3))
    for x in w: t+=x*f; s.append(round(t,3))
    assert len(s)==31
    T['steps']=s
    return T
