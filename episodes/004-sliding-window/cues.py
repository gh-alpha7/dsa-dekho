# S[k]: moment the train starts moving to window k (1..9). CNT: the five trees counted one by one. BACK: train returns to the best window.
def cues(T):
    q=lambda i,f:round(T[i][0]+(T[i][1]-T[i][0])*f,3)
    T['CNT']=[round(q('b2',.5)+(T['b2'][1]-q('b2',.5))*k*.17,3) for k in range(5)]
    a=q('d1',.52);b=T['d2'][0]-.55
    S=[0,q('c1',.08),a,q('d1',.8)];n=6;f=(b-S[3])/(n+.0)
    S+=[round(S[3]+f*(k+1),3) for k in range(n)]
    T['S']=S;T['BACK']=q('d2',.02);T['BEST']=q('d2',.5)
    T['STOP']=q('e1',.42)
    return T
