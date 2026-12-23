"""Times and thread positions, shared by picture and sound."""
N=14
def cues(T):
    t=2.1;g=.36;tie=[]
    for i in range(N):tie.append(round(t,3));t+=g;g=max(.15,g*.925)
    assert tie[-1]<5.2,tie
    T.update(PULL=1.3,TIE=tie,X=[-390+84*i for i in range(N)],DONE=5.2,CLIMB=5.9,PLANT=6.5,STROKE=[6.95,7.3],TW=[7.6,8.1],INH=8.6,
             POP=[round(9.15+i*.145,3) for i in range(N)],HOLD=11.2,PHEW=11.45,SNZ=12.1,WHIRL=12.7,THUD=14.0,FLAG=14.95,BELL=15.6,FACE=16.15,DUCK=17.2,PAW=17.75,HUSH=17.95,DROP=18.72)
    return T
if __name__=='__main__':print(cues({}))
