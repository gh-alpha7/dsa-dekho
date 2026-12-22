# MID: the date changes exactly 15 s after "15 second baad ye hero zero ho jaayega". H: moment each goon is hit.
def cues(T):
    q=lambda i,f:round(T[i][0]+(T[i][1]-T[i][0])*f,3)
    T['MID']=round(T['a1'][1]+15,3)
    T['H']=[q('b1',.35),q('b2',.35),q('b3',.08),q('b3',.27),q('b3',.46),q('b4',.62),q('b4',.62),q('b5',.2),q('b5',.86)]
    assert T['c1'][1]+1<T['MID']<T['d1'][0]-.5
    T['FALL']=round(T['d1'][1]-.05,3)          # hero hits the floor
    T['QUILT']=q('d2',.62)                     # the torn page lands on him
    T['WHAT']=q('e2',.45)                      # goon 10 sees the calendar
    T['FLOP']=round(T['e3'][1]+.22,3)          # goon 10 lies down
    T['WIN']=q('f1',.6)                        # calendar lands as the winner
    return T
