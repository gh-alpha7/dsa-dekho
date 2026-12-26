import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {Cx,Pt,TAU,I,W,YE,RED,BLUE,GREEN,CREAM,SAND,WATER,Mood,io,line,ell,rr,text,chip,cross,tick,zig,an,fork,boat,river,foam,palm,splash,heart} from './art';
const cue=C as any,END=cue.end as number,WHO=cue.who as string[],FIGHT=cue.fight as [string,string][],RING=cue.ring as Record<string,number>,QZ=cue.quiz as [string,string][];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
const CAP:Cap[]=[
 ['a1',0,'*2 NAAV, 8 SAWAARI*'],['a1',.4,'EK *GALAT SEAT*'],['a1',.68,'AUR KISI KA *DINNER!*'],
 ['a2',0,'BAKRI JI...'],['a2',.5,'*PAAS AAIYE NA!*'],['a3',0,'BHAIYA!'],['a3',.38,'*DOOSRI NAAV!*'],
 ['b1',0,'NIYAM EK'],['b1',.34,'*2 DUSHMAN*'],['b1',.58,'*EK NAAV* MEIN NAHI'],
 ['b2',0,'SHER *BAKRI* KO KHAAYE'],['b2',.3,'BAKRI *GHAAS* KO'],['b2',.52,'BILLI *CHUHE* KO'],['b2',.72,'KUL *8 DUSHMANIYAN!*'],
 ['c1',0,'TOH BAS'],['c1',.2,'*EK KO* BITHAO'],['c1',.55,'SHER, *LAAL NAAV* MEIN'],
 ['c2',0,'USKE DUSHMAN?'],['c2',.36,'*NEELI MEIN!*'],['c2',.6,'*BAKRI* AUR *MURGA*'],
 ['c3',0,'AB INKE DUSHMAN?'],['c3',.34,'WAPAS *LAAL MEIN!*'],['c3',.6,'*GHAAS, GAAJAR, BILLI*'],
 ['c4',0,'SHER KE SAATH *BILLI?*'],['c4',.6,'ARE, *MAUSI HAI!*'],
 ['c5',0,'AUR JO BACHE?'],['c5',.36,'*CHUHA, MACHHLI*'],['c5',.7,'*NEELI MEIN!*'],
 ['c6',0,'*EK KO* BITHAYA'],['c6',.36,'BAAKI SABKI SEAT'],['c6',.66,'*APNE AAP SET!*'],
 ['d1',0,'YE WAHI *BFS* HAI'],['d1',.46,'BAS, HAR GHERE PE'],['d1',.74,'*RANG PALAT DO*'],
 ['d2',0,'*2 RANG* MEIN SAB SET?'],['d2',.44,'TOH NAAM HAI'],['d2',.6,'*BIPARTITE GRAPH*'],
 ['e1',0,'*RUKO!*'],['e1',.36,'MAIN BHI *CHALUNGA!*'],
 ['e2',0,'KUTTA!'],['e2',.2,'LAAL MEIN? *BILLI*'],['e2',.6,'NEELI MEIN? *MURGA!*'],
 ['e3',0,'AUR BILLI MURGA BHI'],['e3',.26,'AAPAS MEIN *DUSHMAN!*'],['e3',.5,'*3 KA CHAKKAR*'],['e3',.7,'2 NAAV MEIN *NAMUMKIN!*'],
 ['e4',0,'*3, 5, 7...*'],['e4',.34,'CHAKKAR *ODD*'],['e4',.56,'TOH *2 RANG*'],['e4',.72,'*KABHI KAAFI NAHI!*'],
 ['f1',0,'KOI BAAT NAHI'],['f1',.5,'*MAIN TAIR LUNGA!*'],
 ['g1',0,'*AB TUM*'],['g1',.22,'*6 BANDAR, 7 JHAGDE*'],['g1',.58,'SIRF *EK* MITA SAKTE HO'],
 ['g2',0,'*KAUNSA* MITAOON'],['g2',.42,'KI *2 NAAV* KAAFI HON?'],
];
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1));
const slam=(t:number,a:number,f=1.6)=>t<a?0:lerp(f,1,eo((t-a)/.16));
const Y=-668,TC=[RED,BLUE];
const tB=cue.b1[0]-.16,tS=cue.c1[0]-.12,tD=cue.d1[0]-.12,tE=cue.e1[0]-.16,tT=cue.e3[0]-.1,tO=cue.e4[0]-.1,tF=cue.f1[0]-.12,tG=cue.g1[0]-.16;
// ---------- where everybody waits, sits, and when they jump
const GR:Record<string,Pt>={ghaas:[0,0],bakri:[1,0],gaajar:[2,0],chuha:[3,0],sher:[0,1],murga:[1,1],billi:[2,1],machhli:[3,1]};
const SEAT:Record<string,number>={ghaas:0,gaajar:1,sher:2,billi:3,bakri:0,chuha:1,murga:2,machhli:3};
const gx=(k:number)=>-339+k*226,sx=(k:number)=>-291+k*194;
const J:Record<string,number>={sher:q('c1',.6),bakri:q('c2',.6),murga:q('c2',.8),ghaas:q('c3',.58),gaajar:q('c3',.72),billi:q('c3',.87),chuha:q('c5',.38),machhli:q('c5',.54)};
const RY=-322,BY=322,side=(n:string)=>RING[n]%2,bobR=(t:number)=>Math.sin(t*2.1)*6,bobB=(t:number)=>Math.sin(t*2.1+1.6)*6;
const seatY=(n:string,t:number)=>side(n)?BY+26+bobB(t):RY+26+bobR(t);
function pos(n:string,t:number){const [k,r]=GR[n],m=io((t-tS)/.5),x=gx(k),y=lerp(r?290:-120,r?116:-44,m),s=lerp(1.38,.76,m),u=cl((t-J[n]+.2)/.4);
  if(u<=0)return {x,y,s,u};const e=io(u);return {x:lerp(x,sx(SEAT[n]),e),y:lerp(y,seatY(n,t),e)-Math.sin(u*Math.PI)*110,s:lerp(s,.96,e),u};}
const anchor=(n:string,t:number):Pt=>{const p=pos(n,t);const a:Pt=[p.x,p.y-72*p.s];const u=io((t-J[n]-.1)/.25);return side(n)?[a[0],lerp(a[1],p.y-120*p.s,u)]:[a[0],lerp(a[1],RY+116+bobR(t),u)];};
const LT:number[]=(()=>{const say:Record<string,number>={'sher-bakri':q('b2',.12),'bakri-ghaas':q('b2',.38),'billi-chuha':q('b2',.6)};let k=0;return FIGHT.map(([a,b])=>say[a+'-'+b]??q('b2',.74)+(k++)*.09);})();
export default makeScene2D(function*(view){
  const time=createSignal(0);
  // ---------- 1. dinner?
  function hook(c:Cx,t:number){
    const pin=io((t-cue.a2[0]+.1)/.4)*(1-io((t-cue.a3[0]-.05)/.3)),jp=q('a3',.3),u=cl((t-jp)/.55),b=Math.sin(t*2.6)*9,rk=Math.sin(t*2.6+.8)*.012,ask=cue.a3[1]-.02;
    c.save();c.scale(1+.06*pin,1+.06*pin);c.translate(0,-10*pin);
    const g=c.createLinearGradient(0,-960,0,-330);g.addColorStop(0,'#59C6F5');g.addColorStop(1,'#D9F5FF');c.fillStyle=g;c.fillRect(-700,-1000,1400,800);ell(c,390,-800,80,80,YE,0);
    c.fillStyle='#4DBD5A';c.beginPath();c.moveTo(-700,-330);for(let i=0;i<=8;i++)c.quadraticCurveTo(-700+i*170-85,-470-rnd(i,4)*60,-700+i*170,-400);c.lineTo(700,-300);c.fill();c.fillStyle=SAND;c.fillRect(-700,-372,1400,60);palm(c,-470,-350,.8,t);
    river(c,t,-320);
    // the others wait on the far bank
    ['murga','ghaas','gaajar','billi','chuha','machhli'].forEach((n,i)=>an(c,n,-370+i*76,-330-Math.abs(Math.sin(t*5+i))*9,.46,'ok',t+i,{look:.6}));
    const fy=-300+Math.sin(t*2.1)*4;if(u>=1)an(c,'bakri',300,fy+12,.95,'happy',t);boat(c,300,fy,340,86,BLUE,'NEELI NAAV',t);foam(c,300,fy+88,300,t);
    c.save();c.translate(0,b);c.rotate(rk);
    const g1=q('a1',.4),g2=q('a1',.68),hit=(a:number)=>t<a?0:Math.exp(-7*(t-a)),lean=(t>cue.a2[0]?lerp(.55,1,eo((t-cue.a2[0])/.3)):.55*back((t-g1)/.25)*(t>g1?1:0))*(1-u),sad=u>.6;
    an(c,'sher',-205+lean*44,262,3.15,sad?'scared':'evil',t,{talk:t>cue.a2[0]&&t<cue.a2[1]||undefined,look:sad?.8:1,rot:lean*.09});
    if(!sad){c.save();c.translate(-205+lean*44,140);c.rotate(lean*.09);c.beginPath();c.moveTo(-92,-36);c.quadraticCurveTo(0,20,92,-36);c.lineTo(58,96);c.lineTo(-58,96);c.closePath();c.lineWidth=9;c.strokeStyle=I;c.stroke();c.fillStyle=W;c.fill();for(let i=0;i<4;i++)for(let j=0;j<2;j++)if((i+j)%2){c.fillStyle='rgba(234,58,46,.6)';c.fillRect(-52+i*26,14+j*34,26,34);}c.restore();}
    fork(c,-428+(t>g2&&!sad?18:0),70+(sad?70:Math.sin(t*9)*10)-150*hit(g2),1.7+.5*hit(g2),sad?-.9:-.12+.5*hit(g2));
    if(u<=0){const h=t>cue.a3[0]?-Math.abs(Math.sin((t-cue.a3[0])*16))*26:0;an(c,'bakri',235+lean*22,262+h-90*hit(g1)*Math.sin(Math.min(1,(t-g1)/.3)*Math.PI),2.55,'scared',t,{look:-1,rot:.05+lean*.1,talk:t>cue.a3[0]});}
    boat(c,0,212,1000,214,RED,'LAAL NAAV',t);c.restore();foam(c,0,428+b,900,t);
    if(u>0&&u<1){const e=io(u);an(c,'bakri',lerp(235,300,e),lerp(262,fy+12,e)-Math.sin(u*Math.PI)*170,lerp(2.55,.95,e),'scared',t,{rot:u*TAU,talk:true});}
    c.restore();
    if(t<cue.a2[0]-.05)chip(c,'KISKA DINNER?',0,-620,166,t>g2?RED:YE,t>g2?W:I,1+.025*Math.sin(t*7),t>g2?.025:-.025);
    else if(t<cue.a3[0])chip(c,'KHATRA!',0,-640,150,RED,W,slam(t,cue.a2[0]-.05,1.15),-.02);
    else if(t<ask)chip(c,'BHAAGO!',0,-640,150,I,W,slam(t,cue.a3[0]),.02);
    else chip(c,'8 KO BITHAOGE KAISE?',0,-640,118,YE,I,slam(t,ask));
  }
  // ---------- 2. rule, seating, the dog, the swim: one river
  const moodOf=(n:string,t:number):Mood=>{if(t<cue.b2[0])return 'ok';let m:Mood='ok';FIGHT.forEach(([a,b],i)=>{if(t>LT[i]&&t<J[n]){const prey=a==='sher'||a==='bakri'?b:a==='gaajar'?a:a==='murga'?a:b;if(n===a||n===b)m=n===prey?'scared':m==='scared'?m:'evil';}});return t>J[n]+.2?'happy':m;};
  function stage(c:Cx,t:number){
    const m=io((t-tS)/.5),dog=t>=tE,sw=t>=tF,all6=t>cue.c6[0]-.05;
    river(c,t);
    if(m<1){c.save();c.translate(0,-m*0);c.globalAlpha=1-m;c.fillStyle='#8FD9F7';c.fillRect(-700,-1000,1400,560);c.fillStyle='#4DBD5A';c.fillRect(-700,-540,1400,120);palm(c,-420,-430,.95,t);palm(c,400,-430,.85,t+1);c.fillStyle=SAND;c.fillRect(-700,-440,1400,1500);c.fillStyle='rgba(190,130,50,.35)';for(let i=0;i<40;i++)c.fillRect(-540+rnd(i,1)*1080,-420+rnd(i,2)*1100,14,6);c.restore();}
    // sand island where the others wait; it sinks when all are seated
    const isl=m*(1-io((t-J.machhli-.15)/.35));if(isl>0){c.save();c.globalAlpha=isl;ell(c,0,30,500,150,SAND,10);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=8;c.beginPath();c.ellipse(0,30,516+Math.sin(t*3)*5,164,0,0,TAU);c.stroke();c.restore();}
    const slide=(1-eo((t-tS)/.55))*1200,rb=bobR(t),bb=bobB(t);
    const seated=(n:string)=>t>=J[n]+.2;
    const hiss=dog&&t>q('e2',.36)&&t<q('e2',.62),cry=dog&&t>q('e2',.8)&&t<tT;
    const mood=(n:string):Mood=>sw?(n==='gaajar'||n==='ghaas'?'love':'happy'):hiss&&n==='billi'?'angry':cry&&n==='murga'?'scared':dog?'ok':moodOf(n,t);
    const draw=(n:string)=>{const p=pos(n,t),hop=sw?Math.abs(Math.sin(t*7+SEAT[n]*1.1))*22:t<cue.b2[0]?Math.max(0,Math.sin(t*6.6+GR[n][0]*.9+GR[n][1]*3.1))*34:0;an(c,n,p.x+(p.u>=1?slide*(side(n)?1:-1):0),p.y-hop,p.s*(hiss&&n==='billi'||cry&&n==='murga'?1.22:1),mood(n),t+SEAT[n],{look:dog&&!sw?0:0,talk:sw&&(SEAT[n]%2===0)});};
    // red boat
    WHO.filter(n=>!side(n)&&seated(n)).forEach(draw);
    const D=dog&&!sw?dogPos(t):null;if(D&&D.b===0)drawDog(c,D,t);
    if(m>0)boat(c,-slide,RY+rb,920,116,RED,'LAAL NAAV',t),foam(c,-slide,RY+rb+118,820,t);
    // lines
    FIGHT.forEach(([a,b],i)=>{const u=cl((t-LT[i])/.22);if(u<=0)return;const sa=t>J[a],sb=t>J[b],hot=(sa!==sb)&&t>tS,ok=sa&&sb;const A=anchor(a,t),B=anchor(b,t);const p=hot?.5+.5*Math.sin(t*16):0;
      if(dog){c.globalAlpha=.55;line(c,[A,B],7,W);c.globalAlpha=1;return;}
      if(ok&&all6){line(c,[A,B],17,I);line(c,[A,B],9,'#7DF0A2');}else zig(c,A,B,hot?(p>.5?YE:RED):ok?CREAM:RED,(t<tS?9:7)+p*4,t,u);});
    WHO.filter(n=>!seated(n)).forEach(draw);
    WHO.filter(n=>side(n)&&seated(n)).forEach(draw);if(D&&D.b===1)drawDog(c,D,t);
    if(m>0)boat(c,slide,BY+bb,920,116,BLUE,'NEELI NAAV',t),foam(c,slide,BY+bb+118,820,t);
    if(D&&D.b===2)drawDog(c,D,t);
    if(all6&&!dog)FIGHT.forEach(([a,b],i)=>{const A=anchor(a,t),B=anchor(b,t),k=.34+(i%3)*.16;tick(c,lerp(A[0],B[0],k),lerp(A[1],B[1],k),pop(t,cue.c6[0]+.1+i*.13));});
    for(const n of WHO){const u=(t-J[n]-.18)/.5;splash(c,sx(SEAT[n]),(side(n)?BY:RY)+110,u,.6);}
    // words on top
    if(t<cue.b2[0]-.05){chip(c,'8 KO BITHAOGE KAISE?',0,Y,112,YE,I,t<q('b1',.3)?1:0);chip(c,'DUSHMAN = ALAG NAAV',0,Y,112,RED,W,slam(t,q('b1',.3)));}
    else if(t<tS){const n=LT.filter(x=>t>x).length;if(!n)chip(c,'KAUN KISKO KHAAYE?',0,Y,116,RED,W,1);else chip(c,n+(n===1?' DUSHMANI':' DUSHMANIYAN'),0,Y,124,RED,W,Math.max(.01,1+.14*(1-cl((t-Math.max(cue.b2[0],...LT.filter(x=>t>x)))/.15))));}
    else if(!dog){
      const a=cue.c2[0]-.05,b=cue.c3[0]-.05,d=cue.c5[0]-.05,e=cue.c6[0]-.05;
      if(t<a)chip(c,'SIRF EK KO BITHAO',0,Y,112,RED,W,slam(t,tS+.15));else if(t<b)chip(c,'SHER KE DUSHMAN: NEELI',0,Y,104,BLUE,W,slam(t,a));else if(t<d)chip(c,'UNKE DUSHMAN: LAAL',0,Y,112,RED,W,slam(t,b));else if(t<e)chip(c,'PHIR SE: NEELI',0,Y,116,BLUE,W,slam(t,d));else chip(c,'SAB APNE AAP SET!',0,Y,120,GREEN,W,slam(t,e));
      const k=q('c4',.05),kx=cue.c5[0]-.12;if(t>k&&t<kx+.15){const z=back((t-k)/.25)*(1-io((t-kx)/.15)),bow=io((t-q('c4',.55))/.25);c.save();c.translate(0,-20);c.scale(z,z);ell(c,0,0,366,366,'#FFB8D2',12);c.save();c.beginPath();c.arc(0,0,360,0,TAU);c.clip();for(let i=0;i<14;i++){c.fillStyle='rgba(255,255,255,.4)';const A=i/14*TAU+t*.4;c.beginPath();c.moveTo(0,0);c.arc(0,0,420,A,A+.2);c.fill();}
        an(c,'billi',165,230,2.05,bow>.3?'happy':'ok',t,{look:-1});an(c,'sher',lerp(-150,-165,bow),lerp(230,260,bow),2.05,bow>.3?'happy':'evil',t,{look:1,rot:bow*.42});c.restore();
        for(let i=0;i<4;i++){const u=(t*.8+i*.25)%1;if(bow>.3)heart(c,-40+i*52,-120-u*150,24*Math.sin(u*Math.PI));}
        chip(c,bow<=0?'KHAA JAAYEGA?':'MAUSI JI!',0,-268,96,bow<=0?I:'#E5338A',W,bow<=0?1:slam(t,q('c4',.55)),-.03);c.restore();}
    }else if(!sw){
      if(t<cue.e2[0]-.05)chip(c,'EK AUR SAWAARI!',0,Y,120,YE,I,slam(t,tE+.1));else if(t<q('e2',.56))chip(c,'LAAL MEIN?',0,Y,130,RED,W,slam(t,cue.e2[0]-.05));else chip(c,'NEELI MEIN?',0,Y,130,BLUE,W,slam(t,q('e2',.56)));
      if(hiss)chip(c,'HISSSS!',290,-534,60,I,W,pop(t,q('e2',.36)),.06);if(cry)chip(c,'KUKDOO KOO!',312,56,70,I,YE,pop(t,q('e2',.8)),-.05);
    }else{
      const u=(t-tF)/(tG-tF),x=lerp(-560,330,eo(u*1.25)),sy=74+Math.sin(t*9)*9,dv=(t-tF-.15);
      c.save();c.beginPath();c.rect(-600,-300,1200,sy+300-6);c.clip();an(c,'kutta',x,sy+62,1.65,'happy',t,{x:'swim',talk:t<cue.f1[1],rot:-.08+Math.sin(t*9)*.05});c.restore();
      foam(c,x,sy-4,270,t*2);for(const a of[-1,1]){const p=Math.sin(t*13+(a>0?Math.PI:0));ell(c,x+a*96+p*18,sy-14-Math.max(0,p)*34,25,21,'#FFE9CB',7);splash(c,x+a*110,sy,(t*2.1+(a>0?.5:0))%1,.42);}
      for(let i=0;i<3;i++){c.globalAlpha=.6-.17*i;line(c,[[x-190-i*70,sy-20+i*4],[x-150-i*70,sy+4],[x-190-i*70,sy+28]],10,W);c.globalAlpha=1;}
      splash(c,-420,60,dv/.7,1.3);for(let i=0;i<5;i++){const v=(t*.7+i*.2)%1;heart(c,-40+i*22,RY-190-v*90,17*Math.sin(v*Math.PI));}
      if(t<cue.f1[1])chip(c,'KOI TENSION NAHI!',0,Y,118,YE,I,slam(t,tF+.1));else chip(c,'SABSE COOL SAWAARI!',0,Y,116,YE,I,slam(t,cue.f1[1])*(1+.02*Math.sin(t*12)),-.015);
    }
  }
  function dogPos(t:number){ // b: 0 behind the red rim, 1 behind the blue rim, 2 free
    const r0=q('e2',.1),r1=q('e2',.24),r2=q('e2',.44),r3=q('e2',.56),b0=q('e2',.6),b1=q('e2',.72),b2=q('e2',.9),b3=cue.e2[1]+.12,M:Pt=[-40,96],R:Pt=[0,RY+20+bobR(t)],B:Pt=[0,BY+20+bobB(t)];
    const arc=(a:Pt,b:Pt,u:number,h:number):Pt=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)-Math.sin(u*Math.PI)*h];
    if(t<cue.e2[0]){const u=eo((t-tE-.05)/.75);return {b:2,p:[lerp(-640,-40,u),96-Math.abs(Math.sin(t*14))*(1-u)*46] as Pt,m:'happy' as Mood,rot:.1*(1-u)};}
    if(t<r0)return {b:2,p:M,m:'happy' as Mood,rot:0};if(t<r1)return {b:2,p:arc(M,R,(t-r0)/(r1-r0),150),m:'happy' as Mood,rot:0};if(t<r2)return {b:0,p:R,m:(t>q('e2',.36)?'scared':'happy') as Mood,rot:0};
    if(t<r3)return {b:2,p:arc(R,M,(t-r2)/(r3-r2),120),m:'scared' as Mood,rot:-TAU*(t-r2)/(r3-r2)};if(t<b0)return {b:2,p:M,m:'ok' as Mood,rot:0};
    if(t<b1)return {b:2,p:arc(M,B,(t-b0)/(b1-b0),110),m:'happy' as Mood,rot:0};if(t<b2)return {b:1,p:B,m:(t>q('e2',.8)?'scared':'happy') as Mood,rot:0};
    return {b:2,p:arc(B,M,cl((t-b2)/(b3-b2)),140),m:'scared' as Mood,rot:TAU*cl((t-b2)/(b3-b2))};
  }
  function drawDog(c:Cx,D:{b:number,p:Pt,m:Mood,rot:number},t:number){
    if(D.b===2&&(t<q('e2',.1)||t>q('e2',.44))){c.save();c.globalAlpha=1;rr(c,-300,78,520,40,18,'#A8713C',8);line(c,[[-270,98],[180,98]],5,'#7A4E25');foam(c,-40,124,540,t);c.restore();}
    c.save();c.translate(D.p[0],D.p[1]-90);c.rotate(D.rot);an(c,'kutta',0,90,D.b===2?1.25:1.05,D.m,t,{talk:t<cue.e1[1]});
    if(t<q('e2',.1)){rr(c,62,10,86,72,10,YE,7);line(c,[[88,10],[88,-8],[122,-8],[122,10]],8,I);line(c,[[62,44],[148,44]],6,I);}c.restore();
  }
  // ---------- 3. the BFS rings, then two columns
  const AG:Record<string,number>={sher:0,bakri:186,murga:-24,ghaas:214,gaajar:128,billi:34,chuha:80,machhli:2},RD=[0,148,276,402];
  const COLY=(k:number)=>-432+k*212,ORD:Record<string,number>={ghaas:0,gaajar:1,sher:2,billi:3,bakri:0,chuha:1,murga:2,machhli:3};
  function rings(c:Cx,t:number){
    const f=q('d1',.46),fl=(k:number)=>q('d1',.66)+k*.17,m=io((t-cue.d2[0]+.1)/.55),nm=q('d2',.6),cy=-70;
    c.fillStyle=COL.blue;c.fillRect(-600,-1000,1200,2000);
    for(let k=3;k>=0;k--){const on=eo((t-fl(k))/.22),r=(k===0?74:RD[k]+64)*eo((t-tD-k*.1)/.35);c.save();c.globalAlpha=1-m;c.fillStyle=t>fl(k)?(k%2?'#7FB0FF':'#FF9C8F'):k%2?'#2A45F5':'#1B34D8';c.beginPath();c.arc(0,cy,r*(1+.03*Math.sin(on*Math.PI)),0,TAU);c.fill();c.lineWidth=4;c.strokeStyle='rgba(255,255,255,.5)';c.stroke();c.restore();}
    if(m>0){c.save();c.globalAlpha=m;c.fillStyle='#FFD0C9';c.fillRect(-460,-538,360,878);c.fillStyle='#BBD3FF';c.fillRect(100,-538,360,878);c.restore();}
    const P=(n:string):Pt=>{const a=AG[n]/180*Math.PI,k=RING[n],r=RD[k];return [lerp(Math.cos(a)*r,side(n)?280:-280,m),lerp(cy+Math.sin(a)*r,COLY(ORD[n]),m)];};
    FIGHT.forEach(([a,b],i)=>{const A=P(a),B=P(b),g=m>.95;line(c,[A,B],g?18:12,I);line(c,[A,B],g?10:6,g?(Math.floor(t*6)%8===i?YE:'#7DF0A2'):W);});
    WHO.forEach(n=>{const k=RING[n],[x,y]=P(n),a=pop(t,tD+.12+k*.16);if(a<=0)return;const on=t>fl(k),z=a*(on?1+.35*(1-cl((t-fl(k))/.2)):1)*lerp(1,1.42,m);c.save();c.translate(x,y);c.scale(z,z);ell(c,0,0,56,56,on?TC[k%2]:k===0?COL.coral:YE,7);if(on)an(c,n,0,46,.55,'happy',t+k);else text(c,''+k,0,0,66,I);c.restore();});
    if(m<.5)chip(c,t<f?'BFS: GHERA 0, 1, 2, 3':t<fl(0)?'EK CHEEZ BADLI...':'LAAL, NEELA, LAAL, NEELA',0,Y,t<f?112:104,t<f?COL.coral:t<fl(0)?W:YE,t<f?W:I,t<f?pop(t,tD+.1):slam(t,t<fl(0)?f:fl(0),1.3));
    else if(t<nm)chip(c,'HAR LINE: LAAL SE NEELA',0,Y,108,W,I,slam(t,cue.d2[0]+.2,1.3));
    else{chip(c,'BIPARTITE',0,Y,150,YE,I,slam(t,nm));chip(c,'BI = 2 HISSE',0,400,70,I,YE,pop(t,nm+.35));}
  }
  // ---------- 4. three enemies
  function tri(c:Cx,t:number){
    const st=q('e3',.74),K:Pt=[0,-350],B:Pt=[-275,160],M:Pt=[275,160],l3=q('e3',.12),go=q('e3',.48),n=Math.floor((t-go)/.36),dc=t<go?-1:n%2,sh=t>st&&t<st+.3?Math.sin(t*90)*12:0;
    c.save();c.translate(sh,0);c.fillStyle='#FFE27A';c.fillRect(-700,-1000,1400,2000);c.fillStyle='rgba(255,150,30,.28)';for(let i=0;i<16;i+=2){const a=i/16*TAU+t*.25;c.beginPath();c.moveTo(0,-60);c.arc(0,-60,1300,a,a+TAU/16);c.fill();}
    const bad0=dc===0,bad1=dc===1,seg=(a:Pt,b:Pt,u:number,bad:boolean)=>zig(c,a,b,bad?(Math.sin(t*34)>0?W:RED):RED,bad?17:11,t,u);
    seg(K,B,cl((t-tT-.15)/.2),bad0);seg(K,M,cl((t-tT-.3)/.2),bad1);seg(B,M,cl((t-l3)/.3),false);
    const disc=(p:Pt,n:string,col:string,md:Mood,z:number)=>{c.save();c.translate(p[0],p[1]);c.scale(z,z);ell(c,0,0,148,148,col,11);an(c,n,0,112,1.42,md,t);c.restore();};
    const cg=(a:number)=>t>go-.3?a:-1;disc(B,'billi',cg(0)===0?RED:W,bad0||t>l3&&t<go?'angry':'ok',pop(t,tT+.05)*(bad0?1.08:1));disc(M,'murga',cg(1)===1?BLUE:W,bad1||t>l3&&t<go?'scared':'ok',pop(t,tT+.12)*(bad1?1.08:1));disc(K,'kutta',dc<0?W:TC[dc],dc<0?'ok':'scared',pop(t,tT)*(1+(dc<0?0:.1*(1-cl(((t-go)%.36)/.15)))));
    if(dc>=0){const p=dc?M:B;cross(c,(K[0]+p[0])/2,(K[1]+p[1])/2,44*back(((t-go)%.36)/.14),20);}
    c.restore();
    if(t<go)chip(c,'BILLI AUR MURGA BHI!',0,Y,112,RED,W,pop(t,tT+.1));else if(t<st)chip(c,'KUTTA: '+(dc?'NEELA?':'LAAL?'),0,Y,130,TC[Math.max(0,dc)],W,1);
    else chip(c,'NAMUMKIN!',0,Y,156,RED,W,slam(t,st,2),-.02);
  }
  function odd(c:Cx,t:number){
    c.fillStyle='#10243E';c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<9;i++)for(let j=0;j<16;j++)if((i+j)%2)c.fillRect(-560+i*130,-960+j*130,130,130);
    [[3,-250,-370,130,q('e4',0)],[5,240,-350,150,q('e4',.12)],[7,0,130,232,q('e4',.24)]].forEach(([n,x,y,r,a])=>{const z=pop(t,a-.05);if(z<=0)return;c.save();c.translate(x,y);c.scale(z,z);const p=(i:number):Pt=>{const A=(i+.5)/n*TAU+Math.PI/2;return [Math.cos(A)*r,Math.sin(A)*r];};
      const dt=.62/n,done=t>a+.1+n*dt,k=n===7?50:42;for(let i=0;i<n;i++){const last=i===n-1,A=p(i),B=p((i+1)%n);if(last&&done)zig(c,A,B,Math.sin(t*26)>0?YE:RED,13,t);else{line(c,[A,B],16,I);line(c,[A,B],8,W);}}
      for(let i=0;i<n;i++){const [X,Yy]=p(i),on=t>a+.1+i*dt,cl2=done&&(i===0||i===n-1)?1+.13*Math.sin(t*26):1;ell(c,X,Yy,k*cl2,k*cl2,on?TC[i%2]:'#5C6F8C',7);}
      text(c,''+n,0,0,n===3?76:n===5?110:180,W);if(done){const A=p(n-1),B=p(0);cross(c,(A[0]+B[0])/2,(A[1]+B[1])/2,(n===7?34:26)*back((t-a-.1-n*dt)/.2),14);}c.restore();});
    const o=q('e4',.34),e=q('e4',.72);if(t<o)chip(c,'CHAKKAR MEIN KITNE?',0,Y,110,W,I,pop(t,tO+.1));else if(t<e)chip(c,'ODD CHAKKAR',0,Y,132,YE,I,slam(t,o));else chip(c,'2 RANG KAAFI NAHI',0,Y,124,RED,W,slam(t,e));
  }
  // ---------- 5. quiz
  const MP:Record<string,Pt>={A:[-350,-400],B:[0,-470],C:[350,-370],D:[-40,-120],E:[-330,170],F:[330,150]},CP:Record<string,string>={A:'#EA3A2E',B:'#FFD21F',C:'#2468E8',D:'#17A65B',E:'#E5338A',F:'#F2F4F8'};
  function quiz(c:Cx,t:number){
    const ask=cue.g2[0],f0=q('g1',.4);c.fillStyle='#2E9E57';c.fillRect(-600,-1000,1200,2000);c.fillStyle='#278A4B';for(let i=0;i<26;i++){c.save();c.translate(-560+rnd(i,1)*1120,-960+rnd(i,2)*1500);c.rotate(rnd(i,3)*6+Math.sin(t*1.4+i)*.12);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(70,-60,170,0);c.quadraticCurveTo(70,60,0,0);c.fill();c.restore();}
    const hot=t>ask?Math.floor((t-ask)*3.2)%7:-1,mid=(i:number):Pt=>{const [a,b]=QZ[i].map(k=>MP[k]);return [(a[0]+b[0])/2,(a[1]+b[1])/2];};
    QZ.forEach(([a,b],i)=>zig(c,MP[a],MP[b],i===hot?YE:RED,i===hot?13:9,t,cl((t-f0-i*.09)/.2)));
    'ABCDEF'.split('').forEach((n,i)=>{const [x,y]=MP[n],z=pop(t,tG+.15+i*.07);if(z>0)an(c,'bandar',x,y+98+Math.sin(t*4+i)*4,1.36*z,t>f0+.3?'angry':'ok',t+i*.7,{x:CP[n]});});
    QZ.forEach((_,i)=>{const [x,y]=mid(i),z=pop(t,f0+.12+i*.09)*(i===hot?1.25:1);if(z<=0)return;c.save();c.translate(x,y);c.scale(z,z);ell(c,0,0,42,42,i===hot?W:YE,8);text(c,''+(i+1),0,0,60,I);c.restore();});
    if(t<ask)chip(c,t<f0?'6 BANDAR':'6 BANDAR, 7 JHAGDE',0,Y,118,YE,I,slam(t,t<f0?tG+.12:f0,1.3));else chip(c,'KAUNSA MITAOON?',0,Y,132,YE,I,slam(t,ask,1.3)*(1+.02*Math.sin(t*8)));
    chip(c,'NUMBER COMMENT KARO',0,384,80,I,W,pop(t,ask+.35)*(1+.03*Math.sin(t*6.5)));
  }
  view.add(<Draw fn={c=>{const t=time();
    const SC:[number,(c:Cx,t:number)=>void,number][]=[[0,hook,0],[tB,stage,1],[tD,rings,1],[tE,stage,1],[tT,tri,2],[tO,odd,1],[tF,stage,1],[tG,quiz,1]];
    SC.forEach(([a,f,k],i)=>{const e=i+1<SC.length?SC[i+1][0]+(SC[i+1][2]===1?.34:0):1e9;if(t<a||t>=e)return;const tt=i+1<SC.length?Math.min(t,SC[i+1][0]-.001):t;if(k!==1||t>a+.34){f(c,tt);return;}
      const x=lerp(-700,760,io((t-a)/.34));c.save();c.beginPath();c.moveTo(-700,-1000);for(let j=0;j<=20;j++)c.lineTo(x+Math.sin(j*1.1+t*12)*34,-1000+j*100);c.lineTo(-700,1000);c.closePath();c.save();c.lineWidth=60;c.strokeStyle='#C9F4FF';c.stroke();c.restore();c.clip();f(c,t);c.restore();});   // a wave washes the old picture away
  }}/>);
  yield* all(time(END,END,linear),captions(view,CAP,cue,END,532)());
});
