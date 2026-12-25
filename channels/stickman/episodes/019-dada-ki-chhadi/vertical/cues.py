"""All times, shared by picture and sound. PULL is the only moment at which his own stick leaves his back: the answer depends on it."""
def cues(T):
    T.update(GRAB=.75,WIDE=1.0,TEST=[1.25,1.5],WALK=2.0,TOKS=[2.0,2.5,3.0],HEAP=2.05,JUMP=3.62,POK=[4.0,4.25,4.5],GO1=5.0,TOK1=[5.0,5.5],
        SNIFF=[5.95,6.12],POKE=[6.5,7.0],BAG=7.25,GO2=7.4,TOK2=[7.5,8.0,8.5],FALL=8.0,RAIN=[8.25,8.5,8.75],
        STAMP=[9.0,9.25],ARM=9.4,HANG=10.0,CRUNCH=10.75,YELL=11.25,GO3=11.6,TOK3=[11.6,12.1],
        FEEL=12.5,CLICK=13.0,BLINK=[13.5,13.8],REACH=14.0,PULL=14.5,LOOKS=[14.72,14.86],
        PHOTO=[15.0,15.25,15.5],SHOT=[4.46,6.3,9.75],SLAB=16.0,HOME=16.75,SLAP=16.88,PLANT=17.15,PASS=17.25,CREEP=17.35,ITCH=18.0,FREEZE=18.25,FLEE=18.75,
        HANDLOOK=19.4,HOP=19.72,LANDS=20.0,GO4=20.25,TOK4=[20.25,20.75])
    assert max(T['SHOT'])<T['HANG']<T['PULL']
    return T
if __name__=='__main__':print(cues({}))
