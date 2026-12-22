# K[k]: both people stand at check k. V[k]: verdict. X[k]: the useless row is thrown out.
def cues(T):
    q=lambda i,f:round(T[i][0]+(T[i][1]-T[i][0])*f,3)
    T['K']=[q('c1',.05),q('d1',.05),q('d2',.05),q('d3',.0),q('e1',.08)]
    T['V']=[q('c1',.72),q('d1',.42),q('d2',.32),q('d3',.12),q('e1',.68)]
    T['X']=[q('c3',.8),q('d1',.82),q('d2',.86),q('d3',.82)]
    a=T['f1'][1]+.1;b=T['f2'][1]+.1        # zoomed-out tower: 39 rows leave one by one
    T['Z']=[round(a+(b-a)*(i/38)**.8,3) for i in range(39)]
    return T
