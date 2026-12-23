"""When and where every arrow meets its cork. M = moment of the hit, H = its height over the ground (always x = 0, exactly between the two men), F = flight time.
Both flights are curves that end at (0, H) at the time M, coming in level from the left and from the right. LAND = when the pair lies on the stack."""
RH=54.;G=5200.;HOLD=.06
def cues(T):
    M=[.4,1.5,2.25]+[3.0+i*.25 for i in range(7)]+[4.625+i*.125 for i in range(12)]
    P=[]
    for i,m in enumerate(M):
        h=300. if i==0 else 330. if i==1 else 205. if i==2 else max(330.,i*RH+120.)
        d=h-(i+.5)*RH;hold=.1 if i==0 else HOLD
        P.append(dict(M=m,H=h,F=.4 if i==0 else .2 if i<3 else .17,HOLD=hold,LAND=round(m+hold+(2*d/G)**.5,3),dx=[14,-16,8,-10,20,-4][i%6],rot=[1.5,-2,1,-1.2,2.2,-.8][i%6]))
    for a,b in zip(P,P[1:]):assert b['H']>(P.index(b))*RH+40 and a['LAND']<b['LAND']           # never through the wall, always in order
    n=len(P);HOLE=16
    T.update(P=P,RH=RH,G=G,N=n,TOP=n*RH,HOLE=HOLE,KITE=12,KT=M[12],HOP=[6.12,6.48],KN=[7.0,7.16],KN2=[7.5,7.66],CLIMB=8.0,SLIP=9.0,NOSE=10.25,GRAB=10.75,CLICK=11.0,
      RATTLE=11.4,TUG=11.85,PLOP=13.0,CRACK=13.2,FALL=13.6,BOOM=14.2,CLEAR=14.85,SWAP=15.0,SEE=15.4,AIM=15.8,FIRE=16.9,TOK=17.25,H2=300.,DOWN=17.7,PIN=18.45)
    assert T['TOP']>1100
    return T
if __name__=='__main__':
    for p in cues({})['P']:print(p)
