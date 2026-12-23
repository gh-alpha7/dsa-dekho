"""All times of the loop, shared by picture and sound. 120 beats a minute: a beat is 0.5 s."""
def cues(T):
    T.update(SNAP=1.9,PAN=2.5,POP=3.5,PLACE=4.0,BELL=4.5,DINGS=[4.5,4.75,5.0,5.25],HOP=4.75,DROP=5.25,OUT=5.5,LAMP=6.25,FLY=7.25,SLOW=7.6,FLAT=7.75,BEND=[7.72,8.62],HAIR=[1.35,9.17])
    return T
