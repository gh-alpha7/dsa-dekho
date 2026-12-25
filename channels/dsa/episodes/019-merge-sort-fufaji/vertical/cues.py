"""A real merge sort drives every picture. python3 cues.py = all checks."""
import random,itertools
A=[150,158,166,175];B=[154,162,183,190]                    # the two lines on the lawn (cm)
START=[166,150,175,158,190,154,183,162]                    # the same eight before any line existed
QUIZ=([1,2,3],[7,8,9])
def merge(a,b):
    """returns the joined line and every comparison [front of a, front of b, who goes]"""
    i=j=0;out=[];log=[]
    while i<len(a) and j<len(b):
        w=a[i] if a[i]<=b[j] else b[j];log.append([a[i],b[j],w]);out.append(w)
        if a[i]<=b[j]:i+=1
        else:j+=1
    return out+a[i:]+b[j:],log
def rounds(x):
    """bottom-up merge sort: the row after every round, and all comparisons so far"""
    R=[x[:]];N=[0];w=1
    while w<len(x):
        y=[];n=N[-1]
        for k in range(0,len(x),2*w):
            m,l=merge(x[k:k+w],x[k+w:k+2*w]);y+=m;n+=len(l)
        x=y;R.append(x[:]);N.append(n);w*=2
    return R,N
def big():
    x=list(range(1024));random.Random(7).shuffle(x);return rounds(x)
def cues(T):
    T['A'],T['B']=A,B;T['log']=merge(A,B)[1];T['out']=merge(A,B)[0];T['r8']=rounds(START)[0]
    R,N=big();T['R']=R;T['N']=N;T['quiz']=QUIZ;return T
def check():
    o,l=merge(A,B);assert o==sorted(A+B) and len(l)==6 and o[-2:]==[183,190]
    R,_=rounds(START);assert len(R)==4 and R[2]==A+B and R[3]==o
    R,N=big();assert len(R)==11 and R[-1]==list(range(1024)) and N[-1]<=9217;print('1024: rounds',len(R)-1,'comparisons here',N[-1])
    assert 1024*1023//2==523776;worst=sum((1024//(2*w))*(2*w-1) for w in [2**i for i in range(10)]);assert worst==9217
    most=0                                                  # the formula, proved small: worst case over every order of 8 people
    for p in itertools.permutations(range(8)):most=max(most,rounds(list(p))[1][-1])
    assert most==sum((8//(2*w))*(2*w-1) for w in (1,2,4))==17
    assert len(merge(*QUIZ)[1])==3 and len(merge(QUIZ[1],QUIZ[0])[1])==3
if __name__=='__main__':check();print('all checks pass')
