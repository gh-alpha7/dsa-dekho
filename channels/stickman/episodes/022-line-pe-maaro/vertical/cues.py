"""All times, shared by picture and sound. DRAW = the closed chalk lines round somebody (answer to the caption question). V1, V2, V3 = the hits of the three volleys, 100 each."""
def cues(T):
    T.update(FIRE=[.75,6.5,18.25],EYE=1.75,PROUD=2.0,ANGRY=2.5,STOMP=2.75,CHALK=3.0,DRAW=[[3.25,4.65],[16.0,17.0],[21.3,22.3]],TAP=[4.75,5.0],
        CROWD=5.25,OHH=5.5,NOD=[5.75,6.0],WALL=6.25,TING=8.75,STEP=9.25,KISS=9.75,TOK=10.25,DOOR=11.0,THUD=11.4,HOP=11.75,WAVE=12.0,RUN=12.75,BONK=13.25,
        THINK=14.0,POSE=14.4,JUMP=14.75,KLANG=15.0,TOP=15.75,CROWD2=17.25,OHH2=17.5,NOD2=[17.75,17.9],NONO=18.0,LOOSE=19.5,HOME=19.75,NAIL=[19.75,20.0],STRAIGHT=20.5,KISS2=20.75,IDEA=21.0,
        PEEP=21.75,OHH3=22.5,NOD3=[22.75,22.9],EYE2=23.0,RING=23.25)
    # volley 1: number 0 hits the pot, 1 the balloon, 2 the helmet, the other 97 the wall
    T['V1']=[1.0,1.25,1.5]+[round(.95+.78*i/96,4) for i in range(97)]
    # volley 2: along the line, faster and faster, the hundredth closes it. volley 3: the same round the frame, twice as fast
    T['V2']=[round(6.75+1.75*(i/98)**.62,4) for i in range(99)]+[T['TING']]
    T['V3']=[round(18.5+.85*(i/99)**.75,4) for i in range(100)]
    assert len(T['V1'])==len(T['V2'])==len(T['V3'])==100 and len(T['DRAW'])==3
    return T
if __name__=='__main__':print(cues({}))
