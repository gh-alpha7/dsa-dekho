"""One price list for the bill, and the moments when each thing breaks."""
ITEMS=[('2 CHAI',20,'START'),('MEZ',2000,'TBL'),('PANKHA',3000,'FANL'),('TV',13000,'TV'),('ROUTER',1980,'ROU'),('PLATE',50,'PL')]
def cues(T):
    e=lambda i:T[i][1]
    C={'REW':T['a1'][0]+.60*(e('a1')-T['a1'][0])}
    C['REWE']=e('a1')+.1;C['START']=C['REWE']
    C['SL1']=T['b2'][0]+.12;C['SL2']=T['b3'][0]+.1      # hands on the bill
    C['FLIP']=e('c1')+.1;C['TBL']=C['FLIP']+.5          # table flies, table crashes
    C['ZAP']=T['c2'][0]-.12
    C['THR']=e('c2')+.05;C['WRAP']=C['THR']+.3;C['FANL']=C['WRAP']+.62
    C['TV']=C['FANL']+.68;C['ROU']=C['TV']+.74
    C['SET']=T['d1'][0]-.35                             # everybody back in one picture
    C['FULL']=T['d1'][0]-.1
    C['GIVE']=e('e2')+.05;C['RIP']=C['GIVE']+1.0        # Jugaad's rule: one second late
    C['SINK']=e('f1')+.35;C['PL']=e('f3')+.3
    assert sum(p for _,p,_ in ITEMS[:5])==20000 and sum(p for _,p,_ in ITEMS)==20050
    assert max(ITEMS,key=lambda i:i[1])[0]=='TV' and abs(C['RIP']-C['GIVE']-1)<1e-9
    assert C['ROU']+.55<C['SET'],C
    for k,v in C.items():T[k]=round(v,3)
    T['items']=[[n,p,T[k]] for n,p,k in ITEMS]
    return T
