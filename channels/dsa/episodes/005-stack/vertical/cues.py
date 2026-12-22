# EV[i]: moment bracket i of the puzzle is read. The matcher below decides push, pop or mismatch; the scene uses the same times.
S='{([])[())}'
def cues(T):
    q=lambda i,f:round(T[i][0]+(T[i][1]-T[i][0])*f,3)
    T['EV']=[q('b1',.45),q('b2',.1),q('b2',.68),q('b3',.12),q('c2',.32),q('c2',.5),q('c2',.68),q('c2',.86),q('d1',.2),q('d3',.6)]
    # OFF[i]: moment the closing bracket really takes the bangle off
    T['FIX']=q('d3',.1)
    T['OFF']={'3':q('b3',.62),'4':T['EV'][4],'7':T['EV'][7],'8':q('d3',.28),'9':T['EV'][9]}
    st=[];P={')':'(',']':'[','}':'{'};B=[]
    for i,c in enumerate(S):
        if i==8:assert P[c]!=S[st[-1]];c=']'      # the planted mistake, fixed on screen at FIX
        if c in P:
            o=st.pop();assert S[o]==P[c];B.append([o,i,len(st)])
        else:st.append(i)
    assert not st
    T['B']=sorted(B)                              # [opened at, closed at, height on the arm]
    T['TICK']=[round(T['a2'][1]+k,3) for k in range(3)]
    return T
