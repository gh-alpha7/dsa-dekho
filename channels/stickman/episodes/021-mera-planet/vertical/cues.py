"""All times, shared by picture and sound. POPS is the answer to the caption question: six planets, and no other planet ever bursts."""
def cues(T):
    T.update(POPS=[1.0,3.25,5.0,6.25,6.375,8.0],POINT=1.25,RISE=1.5,SIT=1.75,UNDER=2.0,STOMP=2.25,LAND=2.9,HIDE=3.5,WHIS=3.75,GLOVE=5.5,TINY=6.75,EMPTY=8.1,
        STRAW=9.0,DOCK=9.25,SUCK=9.5,TEAR=10.5,THUP=11.0,OUT=11.25,WIDE=12.25,IDEA=13.25,PUFF=13.5,BLOW=14.5,HOME=15.1,LIE=15.6,PLING=16.75,LOOK=17.25,SLIT=17.75,LEAP=18.25,GRAB=18.5)
    assert len(T['POPS'])==6 and max(T['POPS'])<T['STRAW']
    return T
if __name__=='__main__':print(cues({}))
