"""All times, shared by picture and sound. BLINK = the only blink before the shot (Neela, answer to the caption question). HANG = the seven pieces of washing: [time, kind, place on the cord 0..1]."""
def cues(T):
    T.update(WIDE=.75,TANG=1.25,SPLASH=1.45,HANDS=2.0,CU1=2.45,BLINK=[['Neela',2.62]],CU2=3.0,HANGS=3.3,PLIP=3.75,DRAW=4.0,PLOP=4.5,PEEK=5.0,WAKE=5.5,
        SLAP=[[6.0,0],[6.5,1],[7.0,0],[7.25,1],[7.5,0],[7.75,1]],SHAKE=8.0,STONE=8.5,SCIS=9.0,PAPER=9.5,JUMP=10.25,TWANG=11.5,PULL=[12.0,12.5],UP=13.0,SAG=13.5,CATCH=14.0,
        HANG=[[14.5,0,.07],[15.0,1,.15],[15.25,2,.25],[15.5,3,.74],[15.75,4,.86],[16.0,5,.95],[17.0,6,.5]],PEG=16.5,HEAVE=17.75,NIGHT=18.0,MORN=19.0,SWEEP=19.25,PAT=19.55,
        LOOK=19.75,COUNT=[20.0,20.25,20.5],GLARE=20.8,THUD=21.5,PULLB=21.75,US=22.5,SHEET=23.0)
    assert len(T['HANG'])==7 and len(T['BLINK'])==1 and T['BLINK'][0][1]<T['DRAW']
    return T
if __name__=='__main__':print(cues({}))
