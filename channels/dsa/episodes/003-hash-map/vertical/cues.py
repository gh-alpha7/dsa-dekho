# B1/B2: line 42 and khaana 73 light up (first visit). D1: dive. R1/R2/D2: the return visit. K: the two checks after a collision.
def cues(T):
    q=lambda i,f:round(T[i][0]+(T[i][1]-T[i][0])*f,3)
    T['N1']=q('c2',.37);T['N2']=q('c2',.715)
    T['B1']=q('c3',.12);T['B2']=q('c3',.42);T['D1']=q('c3',.68)
    T['BACK']=round(T['c4'][0]-.1,3)
    T['R1']=q('c4',.27);T['R2']=q('c4',.52);T['D2']=q('c4',.65)
    T['FALL']=q('d1',.74);T['K']=[q('d2',.7),q('d2',.9)]
    T['PULL']=q('f1',.2)
    return T
