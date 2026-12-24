"""All times of the loop, shared by picture and sound. 120 beats a minute: a beat is 0.5 s."""
def cues(T):
    T.update(TOK=[0.5,4.5,9.5],                      # Cap is hit, Moustache is hit, Cook is hit
        ZOOM=[[1.75,2.6],[5.0,5.85],[10.0,10.75]],   # the camera pulls back by one man
        PEEK=3.25,DODGE=3.35,SHRUG=3.75,SPECS=5.0,   # Moustache looks up, finger whips away, he shrugs, glasses land
        THINK=6.25,GRAB=6.75,PAN=7.0,TINK=[7.25,7.5],DONG=8.0,LIFT=8.5,GONE=9.0,CLONK=10.0,HANG=3.4,BLOW=11.0,IN=11.4)
    return T
