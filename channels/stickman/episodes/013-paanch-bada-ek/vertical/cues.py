"""All times, shared by picture and sound. GONE/BACK is the only place where Ek Dandi may disappear: the answer (4) depends on it."""
GONE=[5.15,8.78,10.05,15.5]; BACK=[6.3,9.42,10.5,16.88]
def cues(T):
    assert len(GONE)==len(BACK)==4 and all(g<b for g,b in zip(GONE,BACK)) and all(b<g for b,g in zip(BACK,GONE[1:]))
    T.update(GONE=GONE,BACK=BACK,TURN=[.42,.2,.2,.24],CRACK=.75,LAND=1.25,PUNCH=1.75,KICK=2.25,SWEEP=2.8,UP=3.25,NOD=[3.55,3.75],ALL=4.0,BONK=5.45,OUT=5.65,SIT=6.05,
             LOOKS=[6.5,6.95,7.4],WAIT=7.8,SEE=8.1,MAL=8.88,TURN4=9.08,TAP=[9.66,9.84],SLAP=10.32,CLOUD=10.45,CRAWL=10.95,PULL=11.55,POP=12.05,TALLY=12.6,SIGN=13.05,NO=13.3,TOK=13.8,
             DOG=14.55,STICK=14.95,SNIFF=[16.0,16.17,16.34],CHOMP=16.85,CARRY=17.15,DROP=17.75,GRIN=18.15,WIND=18.6,THROW=18.9,CLANG=19.02,FLIP=19.45,BACKDOG=19.6,ARR=19.95)
    return T
if __name__=='__main__':print(cues({}))
