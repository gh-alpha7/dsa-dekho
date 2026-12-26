import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {Cx,Pt,TAU,I,W,YE,RED,GREEN,CREAM,MAR,OR,TEAL,HEAT,io,line,ell,rr,poly,text,chip,cross,tick,lock,flame,puff,Mood,MO,mirchi,gullu,seth,hand,cloth,rays,plate,ol} from './art';
const cue=C as any,END=cue.end as number,START=cue.start as number[],LEFT=cue.left as number[],RIGHT=cue.right as number[],QZ=cue.quiz as number[];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
const CAP:Cap[]=[
 ['a1',0,'*PAANI! PAANI!*'],['a1',.45,'MUH MEIN *AAG LAG GAYI!*'],
 ['a2',0,'GULLU KI *NAYI NAUKRI*'],['a2',.62,'KA *PEHLA MINUTE!*'],
 ['b1',0,'*7 MIRCHIYAN!*'],['b1',.4,'*FEEKI SE TEEKHI*'],['b1',.68,'LINE MEIN LAGA!'],
 ['b2',0,'BAS *2 MIRCHI* CHAKHO'],['b2',.48,'AUR BATAO'],['b2',.65,'*ZYADA TEEKHI* KAUN'],
 ['b3',0,'SABKO *SABSE* CHAKHA?'],['b3',.46,'TOH MUH JALEGA'],['b3',.72,'*21 BAAR!*'],
 ['c1',0,'BACHNA HAI?'],['c1',.32,'TOH EK MIRCHI KO'],['c1',.66,'*BOSS* BANA DO'],
 ['c2',0,'MUJHSE FEEKI, *BAAYEIN!*'],['c2',.5,'MUJHSE TEEKHI, *DAAYEIN!*'],
 ['c3',0,'BOSS, *APNI ASLI JAGAH* PE!'],['c3',.56,'AB *KABHI NAHI* HILEGI'],
 ['c4',0,'AUR *BAAYEIN* WALI'],['c4',.34,'*DAAYEIN* WALI SE'],['c4',.62,'*KABHI NAHI* TAKRAYEGI!'],
 ['d1',0,'DONO TARAF, *NAYA BOSS*'],['d1',.42,'WAHI NIYAM'],['d1',.68,'*LINE TAIYAAR!*'],
 ['d2',0,'21 NAHI'],['d2',.45,'*SIRF 10 BAAR!*'],
 ['d3',0,'YAHI HAI *QUICK SORT*'],['d3',.56,'BOSS, YAANI *PIVOT*'],
 ['e1',0,'PAR BOSS'],['e1',.35,'*SHIMLA MIRCH* BAN GAYI TOH?'],
 ['e2',0,'*SABSE FEEKI!*'],['e2',.24,'6 KI 6 *DAAYEIN*'],['e2',.5,'HAR BAAR *AISA BOSS?*'],['e2',.76,'TOH PHIR *21!*'],
 ['e3',0,'LINE PEHLE SE *SAHI* HO'],['e3',.44,'BOSS *HAMESHA PEHLI?*'],['e3',.78,'*WAHI HAAL!*'],
 ['e4',0,'ISLIYE BOSS'],['e4',.32,'*PARCHI SE* CHUNO'],['e4',.74,'*RANDOM!*'],
 ['f1',0,'SHABAASH GULLU!'],['f1',.33,'AB SABKO *MIXER* MEIN DAAL'],['f1',.7,'*CHUTNEY BANANI HAI!*'],
 ['f2',0,'*KYAAA?!*'],
 ['g1',0,'*AB TUM*'],['g1',.4,'*1 ROUND* HO CHUKA HAI'],
 ['g2',0,'BATAO, *BOSS KAUN THI?*'],
];
const Y=-650,pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1)),slam=(t:number,a:number,f=1.5)=>t<a?0:lerp(f,1,eo((t-a)/.16)),bump=(t:number,a:number,d=.2)=>t<a||t>a+d?0:Math.sin((t-a)/d*Math.PI);
const tB=cue.b1[0]-.14,tT=cue.b2[0]-.12,tV=cue.b3[0]-.12,tC=cue.c1[0]-.12,tN=cue.d3[0]-.1,tE=cue.e1[0]-.14,tS=cue.e3[0]-.12,tR=cue.e4[0]-.12,tF=cue.f1[0]-.2,tK=cue.f2[0]-.06,tQ=cue.g1[0]-.2;
const px=(k:number)=>-390+k*130;
export default makeScene2D(function*(view){
  const time=createSignal(0);
  const meter=(c:Cx,n:number,x:number,y:number,t:number,s=1,hit=0)=>{c.save();c.translate(x,y);c.scale(s*(1+.16*hit),s*(1+.16*hit));rr(c,-120,-52,240,104,26,I,0);flame(c,-68,42,.78+.3*hit,t);text(c,''+n,40,0,84,n>10?'#FF6A4A':YE);c.restore();};
  // ---------- 1. fire
  function hook(c:Cx,t:number){
    rays(c,YE,'#FFB400',t*2,-60);const dr=t>cue.a2[0]-.08,u=eo((t-cue.a2[0]+.08)/.3),z=1+.05*Math.sin(t*3)+.12*bump(t,q('a1',.45),.3);
    if(!dr){
      c.save();c.translate(-130,40);c.scale(z,z);gullu(c,0,0,2.02,1,t,{mood:'pain',tears:1,smoke:1.25,fire:t>q('a1',.45)?1.1*eo((t-q('a1',.45))/.2):.45,rot:Math.sin(t*22)*.025});c.restore();
      for(let i=0;i<11;i++){const k=(t*1.9+.35+i/11)%1,a=-.42+Math.sin(i*2.4)*.16+Math.sin(t*9+i)*.04;c.save();c.globalAlpha=Math.min(1,(1-k)*4);flame(c,-95+Math.cos(a)*k*560,235+Math.sin(a)*k*560,.75+k*2.1,t,i,a+1.5);c.restore();}   // straight out of the mouth
      mirchi(c,7,342,440+Math.sin(t*8)*8,2.05,'evil',t,{look:-1,arms:.6+.4*Math.sin(t*9),rot:-.08});
      chip(c,'7 MIRCHI, 1 MUH',0,Y,142,RED,W,1+.02*Math.sin(t*10),-.02);
    }else{
      const g=lerp(0,-26,u),lev=cl((t-cue.a2[0]-.1)/2);gullu(c,-20,130+g,1.95,1-.45*lev,t,{mood:'pain',smoke:1,tears:.6,rot:-.1*u});
      // the jug pours into his mouth
      const jx=lerp(700,250,u),jy=-250+Math.sin(t*16)*6;c.save();c.translate(jx,jy);c.rotate(-1.15);rr(c,-105,-140,210,290,46,'#BFE9F7',10);c.save();c.beginPath();c.roundRect(-105,-140,210,290,46);c.clip();c.rotate(1.15);c.fillStyle='#39AEE8';c.fillRect(-400,lerp(-120,140,lev),800,500);c.restore();c.beginPath();c.arc(118,10,62,-1.4,1.4);c.lineWidth=34;c.strokeStyle=I;c.stroke();c.lineWidth=17;c.strokeStyle='#BFE9F7';c.stroke();c.restore();
      if(u>.9){const w=Math.sin(t*20)*6;c.beginPath();c.moveTo(118,-262);c.quadraticCurveTo(8+w,-200,-28,250);c.lineTo(46,256);c.quadraticCurveTo(66-w,-120,168,-214);c.closePath();ol(c,'#39AEE8',8);for(let i=0;i<10;i++){const k=(t*2+i/10)%1,a=-Math.PI*rnd(i,3);ell(c,8+Math.cos(a)*k*230,280+Math.sin(a)*k*150+k*k*120,13*(1-k)+4,15*(1-k)+4,'#7FD9FF',5);}}
      chip(c,'NAYI NAUKRI',0,Y,142,I,YE,slam(t,cue.a2[0]-.05),-.02);chip(c,'PEHLA MINUTE!',0,-486,92,RED,W,slam(t,q('a2',.62)),.02);
    }
  }
  // ---------- 2. the job
  function counter(c:Cx,y:number){c.fillStyle='#8A4A1E';c.fillRect(-700,y,1400,1200);c.fillStyle='#A65C28';c.fillRect(-700,y,1400,34);c.fillStyle=I;c.fillRect(-700,y-7,1400,8);c.strokeStyle='rgba(60,20,8,.35)';c.lineWidth=6;for(let i=0;i<6;i++){c.beginPath();c.moveTo(-700,y+110+i*90);c.lineTo(700,y+110+i*90);c.stroke();}}
  function job(c:Cx,t:number){
    cloth(c,MAR,'#87203A',t,0);const hit=bump(t,tB+.32,.3);c.save();c.translate(0,-hit*16);
    seth(c,-150,-300,1.12,t,{talk:t<cue.b1[1],rot:.03*Math.sin(t*7)});gullu(c,320,-190,.82,.25,t,{mood:t>q('b1',.55)?'shock':'ok',look:-1,tongue:0});c.restore();counter(c,60);
    START.forEach((h,k)=>{const a=tB+.3+k*.07,u=cl((t-a)/.22),y=lerp(-900,300,eo(u))-60*bump(t,q('b1',.4)+k*.06,.28);if(t>a)mirchi(c,h,px(k),y,1.02,h>=5?'evil':h===1?'happy':'ok',t+k,{num:h,sq:.18*bump(t,a+.2,.16)});});
    const ar=eo((t-q('b1',.4))/.45);if(ar>0){const X=lerp(-440,440,ar);for(const [w,k] of [[34,I],[20,'']] as [number,string][]){const g=c.createLinearGradient(-440,0,440,0);HEAT.slice(1).forEach((h,i)=>g.addColorStop(i/6,h));c.lineWidth=w;c.lineCap='round';c.strokeStyle=k||g;c.beginPath();c.moveTo(-440,392);c.lineTo(X,392);c.moveTo(X-34,362);c.lineTo(X,392);c.lineTo(X-34,422);c.stroke();}}
    chip(c,t<q('b1',.4)?'7 MIRCHI':'FEEKI SE TEEKHI',0,Y,t<q('b1',.4)?150:132,YE,I,t<q('b1',.4)?slam(t,tB+.15):slam(t,q('b1',.4)));
  }
  // ---------- 3. one test
  function test(c:Cx,t:number){
    cloth(c,TEAL,'#178480',t,1);const b1=q('b2',.14),b2=q('b2',.32),w=q('b2',.66),don=t>b2+.12,win=t>w;counter(c,250);
    gullu(c,0,-185,1.5,win?.8:don?.55:.2,t,{mood:win?'pain':'taste',tongue:.8+.2*Math.sin(t*9),look:t<b2?-1:1,fire:win?eo((t-w)/.2)*.9:0,smoke:don?1:0,tears:win?1:0});
    for(const [h,x,b] of [[2,-318,b1],[5,318,b2]] as Pt[]){const L=bump(t,b,.42),g=win&&h===5?1+.14*Math.abs(Math.sin((t-w)*9)):1;mirchi(c,h,lerp(x,x*.33,L),410-L*170,2.05*g*pop(t,tT+(h===2?.05:.14)),win?(h===5?'evil':'happy'):t>b?'ok':'scared',t,{num:h,bite:t>b+.2?(x<0?1:-1):0,arms:win&&h===5?.8:0});}
    if(win){const a=-.35+.08*Math.sin(t*12);c.save();c.translate(318,-60);c.scale(pop(t,w),pop(t,w));poly(c,[[-34,-70],[34,-70],[34,-6],[70,-6],[0,72],[-70,-6],[-34,-6]],RED,8);c.restore();}
    if(!win)chip(c,'1 TEST = 2 MIRCHI',0,Y,124,W,I,slam(t,tT+.1));else chip(c,'YE WALI!',0,Y,150,RED,W,slam(t,w));
    if(win)meter(c,1,-360,-500,t,1,bump(t,w,.25));
  }
  // ---------- 4. everybody against everybody
  const PAIR:Pt[]=[];for(let g=1;g<=3;g++)for(let i=0;i<7;i++)PAIR.push([i,(i+g)%7]);
  function every(c:Cx,t:number){
    rays(c,'#B3161C','#C9241F',t,-70);const a0=tV+.25,a1=q('b3',.74),n=Math.round(21*Math.pow(cl((t-a0)/(a1-a0)),1.15)),P=(i:number):Pt=>{const a=i/7*TAU-Math.PI/2;return [Math.cos(a)*365,-45+Math.sin(a)*355];};
    PAIR.slice(0,n).forEach(([a,b],i)=>{const A=P(a),B=P(b),l=i===n-1&&n<21;line(c,[A,B],l?22:13,I);line(c,[A,B],l?13:6,l?W:YE);});
    const f=n/21;gullu(c,0,-10,.8+.06*f,f,t,{mood:'pain',fire:f*.85,smoke:.6+f*.5,tears:1});
    START.forEach((h,i)=>{const p=P(i);mirchi(c,h,p[0],p[1]+92,.92*pop(t,tV+.03+i*.03),n>14?'scared':'evil',t+i,{num:h});});
    const d=t>a1;if(!d)meter(c,n,0,Y+6,t,1.25);else chip(c,'21 BAAR!',0,Y,150,YE,I,slam(t,a1,1.9)*(1+.02*Math.sin(t*16)),-.02);
  }
  // ---------- 5. the boss
  const RX=(k:number)=>px(k),FY=330,SY=60;
  const T0=q('c2',.1),TH=(i:number)=>[.2,.32,.44,.6,.74,.88].map(f=>q('c2',f))[i];
  const LOSER=[...LEFT.map(v=>v),...RIGHT.map(v=>v)];   // the order in which they are tasted against the boss: first left ones, then right ones
  const d1=q('d1',.08),d2x=q('d1',.42),dz=q('d1',.7),t10=q('d2',.45);
  const slotA=(h:number)=>LEFT.includes(h)?LEFT.indexOf(h):4+RIGHT.indexOf(h);
  function partition(c:Cx,t:number){
    cloth(c,t<cue.d1[0]-.05?'#F2A20C':'#F2A20C','#FFBB33',t,1);counter(c,250);
    const up=eo((t-q('c1',.42))/.3),down=io((t-cue.c3[0]-.05)/.28),lk=q('c3',.3),pul=q('c3',.5),wall=q('c4',.0),on2=t>d1;
    const cnt=t<T0?0:t<d1?LOSER.filter((_,i)=>t>TH(i)+.16).length:6+[d1+.2,d1+.45,d1+.32,d1+.57].filter(x=>t>x+.1).length;
    const lastHit=Math.max(0,...LOSER.map((_,i)=>TH(i)+.16),0);const hit=t<d1?Math.max(...LOSER.map((_,i)=>bump(t,TH(i)+.16,.22))):Math.max(...[.3,.42,.55,.67].map(x=>bump(t,d1+x,.2)));
    // plates
    for(let k=0;k<7;k++)plate(c,RX(k),FY+4,pop(t,tC+.1+k*.03));
    const f=cnt/21;gullu(c,t>=cue.d2[0]-.05?0:-300,t>=cue.d2[0]-.05?-60+Math.abs(Math.sin(t*9))*-34:-395,t>=cue.d2[0]-.05?.92:.74,f*1.2,t,{mood:t>=cue.d2[0]-.05?'happy':t<T0?'shock':hit>0.05?'pain':t>cue.c3[0]?(t>d1&&t<dz?'pain':'happy'):'taste',fire:hit*.9,smoke:t<cue.d1[1]&&cnt?.6:0,rot:t>=cue.d2[0]-.05?Math.sin(t*9)*.16:0,look:1,tongue:.6});
    if(t<cue.d2[0]-.05)meter(c,cnt,325,-440,t,1.05,hit);
    // brick wall and the tests that never happen
    const wl=eo((t-wall)/.4)*(1-io((t-cue.d1[0]+.1)/.2));
    if(wl>0){const h=470*wl;c.save();c.beginPath();c.rect(-75,FY-10-h,150,h);c.clip();c.fillStyle='#C2492C';c.fillRect(-75,-300,150,700);c.strokeStyle='#F5D9C0';c.lineWidth=7;for(let j=0;j<14;j++){const y=FY-10-j*42;c.beginPath();c.moveTo(-75,y);c.lineTo(75,y);const o=j%2?0:38;c.moveTo(-38+o,y);c.lineTo(-38+o,y-42);c.moveTo(38+o,y);c.lineTo(38+o,y-42);c.stroke();}c.restore();c.lineWidth=8;c.strokeStyle=I;c.strokeRect(-75,FY-10-h,150,h);}
    const cut=q('c4',.62);if(t>wall+.2&&t<cue.d1[0]-.05){let i=0;for(const a of[0,1,2])for(const b of[4,5,6]){const u=cl((t-wall-.25-i*.09)/.2),k=cl((t-cut-i*.05)/.3);if(u>0&&k<1){const A=RX(a),B=RX(b),top=-150-(b-a)*26;c.save();c.globalAlpha=1-k;const pts:Pt[]=[];for(let j=0;j<=24*u;j++){const v=j/24;pts.push([lerp(A,B,v),lerp(145,145,v)+(top-145)*Math.sin(v*Math.PI)*.62]);}line(c,pts,13,I);line(c,pts,6,k>0?RED:W);c.restore();if(k>0)flame(c,(A+B)/2,145+(top-145)*.62+20,.7*(1-k)+.2,t,i);}i++;}
      if(t>cut)cross(c,0,-120,58*back((t-cut)/.2),22);}
    // everybody except the boss
    START.forEach((h,k)=>{if(h===4)return;const i=LOSER.indexOf(h),a=TH(i),u=cl((t-a)/.3),sl=slotA(h);let x=lerp(RX(k),RX(sl),io(u)),y=lerp(SY,FY,io(u))-Math.sin(u*Math.PI)*90,m:Mood=u<1&&u>0?'scared':t>=cue.d2[0]-.05?'happy':'ok',boss=0;
      if(on2){const v=io((t-d1-.3)/.35),to=h-1;x=lerp(RX(sl),RX(to),v);y=FY-Math.sin(v*Math.PI)*(h===2||h===6?150:sl===to?0:60);if(h===2||h===6){boss=pop(t,d1)*(1-.0*v);m='boss';}}
      const jp=t>=cue.d2[0]-.05?Math.abs(Math.sin(t*9+h*.5))*24:t<T0?Math.abs(Math.sin(t*6+k))*7:0;mirchi(c,h,x,y-jp,1.02,m,t+k,{num:h,boss,arms:t>=cue.d2[0]-.05?.9:0,look:t>q('c1',.42)&&u<=0?(k<3?1:-1):0});});
    // the boss
    const gr=t>pul&&t<cue.c4[0]-.1?Math.sin(cl((t-pul)/(cue.c4[0]-.1-pul))*Math.PI):0;
    {const y=lerp(lerp(SY,-120,up),FY,down)-(t>=cue.d2[0]-.05?Math.abs(Math.sin(t*9+2))*24:0),s=lerp(lerp(1.02,1.75,up),1.12,down);c.save();c.translate(0,y);c.scale(1-.12*gr,1+.24*gr);mirchi(c,4,0,0,s,up>.5?'boss':'ok',t,{num:4,boss:pop(t,q('c1',.66)),talk:t>cue.c2[0]&&t<cue.c2[1],arms:t>cue.c2[0]&&t<cue.c2[1]?.5+.5*Math.sin(t*10):0,rot:gr?.05*Math.sin(t*30)*gr:0,sq:.2*bump(t,cue.c3[0]+.3,.18)});c.restore();
      if(t>T0-.1&&t<cue.c2[1]+.05){const L=t<q('c2',.5),ax=L?-1:1;c.save();c.translate(ax*250,-214);c.scale(ax*.8*(1+.12*Math.sin(t*18)),.8);poly(c,[[-90,-26],[10,-26],[10,-66],[96,0],[10,66],[10,26],[-90,26]],L?GREEN:RED,8);c.restore();}
    }
    const sl2=(h:number)=>t>=dz?pop(t,dz+Math.abs(h-4)*.05):0;for(let h=1;h<=7;h++)lock(c,RX(h-1),FY+58,(h===4?pop(t,lk):sl2(h))*1.05);
    if(t>pul-.25&&t<cue.c4[0]+.15){const g=eo((t-pul+.25)/.25),off=io((t-cue.c4[0]+.12)/.2);hand(c,6*Math.sin(t*30)*gr,lerp(-500,FY-232-78*gr,g)-off*900,1.15);}
    // words
    if(t<q('c1',.66))chip(c,'BACHNA HAI?',0,Y,140,I,YE,slam(t,tC+.1));
    else if(t<cue.c2[0]-.05)chip(c,'TU BOSS!',0,Y,156,RED,W,slam(t,q('c1',.66)));
    else if(t<q('c2',.5))chip(c,'FEEKI: BAAYEIN',0,Y,130,GREEN,W,slam(t,cue.c2[0]-.05));
    else if(t<cue.c3[0]-.05)chip(c,'TEEKHI: DAAYEIN',0,Y,130,RED,W,slam(t,q('c2',.5)));
    else if(t<cue.c4[0]-.05)chip(c,'JAGAH PAKKI!',0,Y,146,YE,I,slam(t,cue.c3[0]-.05));
    else if(t<cut)chip(c,'YE 9 TEST?',0,Y,138,W,I,slam(t,cue.c4[0]-.05));
    else if(t<cue.d1[0]-.05)chip(c,'9 TEST BACHE!',0,Y,138,GREEN,W,slam(t,cut));
    else if(t<dz)chip(c,'2 NAYE BOSS',0,Y,140,RED,W,slam(t,cue.d1[0]-.05));
    else if(t<cue.d2[0]-.05)chip(c,'LINE TAIYAAR!',0,Y,140,GREEN,W,slam(t,dz));
    else{const z=slam(t,cue.d2[0]-.05);c.save();c.translate(-225,-620);c.scale(z,z);text(c,'21',0,0,210,I);c.restore();{const u=eo((t-cue.d2[0]-.12)/.2);if(u>0){const p=[[-355,-545],[lerp(-355,-95,u),lerp(-545,-695,u)]];line(c,p,34,W);line(c,p,20,RED);}}if(t>t10){c.save();c.translate(205,-620);const k=slam(t,t10,2);c.scale(k,k);ell(c,0,0,128,128,RED,10);text(c,'10',0,0,190,W);c.restore();}else flame(c,205,-560,1.2,t);
      chip(c,'BOSS HAR BAAR BEECH WALI',0,-400,78,I,YE,pop(t,cue.d2[0]+.1));}
  }
  // ---------- 6. its name
  function name(c:Cx,t:number){
    cloth(c,TEAL,'#178480',t,0);const N:[number,number,number][]=[[4,0,-196],[2,-235,70],[6,235,70],[1,-365,350],[3,-125,350],[5,125,350],[7,365,350]];
    const E:[number,number][]=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]];E.forEach(([a,b],i)=>{const u=cl((t-tN-.2-(i<2?0:.18))/.2);const A=N[a],B=N[b],p=[[A[1],A[2]+20],[lerp(A[1],B[1],u),lerp(A[2]+20,B[2]-80,u)]];if(u>0){line(c,p,20,I);line(c,p,10,YE);}});
    const pv=q('d3',.56);N.forEach(([h,x,y],i)=>{const b=h===4||h===2||h===6;mirchi(c,h,x,y+60,(b?1.32:1.08)*pop(t,tN+.05+i*.05)*(1+(b?.12*bump(t,pv+i*.08,.3):0)),b?'boss':'happy',t+i,{num:h,boss:b?1:0});});
    chip(c,'QUICK SORT',0,Y,154,YE,I,slam(t,tN+.12,1.8),-.015);chip(c,'BOSS = PIVOT',0,-480,82,RED,W,slam(t,pv,1.7),.015);
  }
  // ---------- 7. the wrong boss
  function shimla(c:Cx,t:number){
    const two=q('e2',.0)-.05,st=q('e2',.5);
    if(t<two){rays(c,'#7CCB5C','#92D873',t,0);const sg=q('e1',.42),dr=back((t-sg)/.3),sl=t>sg?Math.sin(t*3)*14:0;ell(c,0,440,330,44,'#4E9A3A',0);mirchi(c,1,0,445,3.5*pop(t,tE+.12),'happy',t,{arms:.4+.4*Math.sin(t*8)});
      if(t>sg){const y=lerp(-800,18,cl(dr))+sl;c.save();c.translate(0,y);c.rotate(-.1+.04*Math.sin(t*5));for(const a of[-1,1])rr(c,a*150-130,-90,260,180,50,'#12131C',12);line(c,[[-24,-40],[24,-40]],22,I);for(const a of[-1,1])line(c,[[a*150-70,-46],[a*150-20,40]],18,'#8FD8FF');c.restore();c.save();c.translate(30,y-140);c.rotate(.14+.05*Math.sin(t*5));poly(c,[[-190,-10],[-216,-210],[-100,-120],[0,-240],[100,-120],[216,-210],[190,-10]],YE,13);ell(c,0,-70,24,24,RED,7);c.restore();}
      chip(c,t<sg?'BOSS KAUN BANA?':'SHIMLA MIRCH!',0,Y,136,t<sg?I:W,t<sg?YE:I,t<sg?slam(t,tE+.12):slam(t,sg));chip(c,'SABSE FEEKI',-230,-500,76,RED,W,pop(t,tE+.4),-.06);return;}
    if(t<st){cloth(c,'#F2A20C','#FFBB33',t,1);counter(c,250);c.save();const go=q('e2',.24);
      for(let k=0;k<7;k++)plate(c,RX(k),334,1);const O=[1,...START.filter(h=>h!==1)];O.forEach((h,k)=>{const a=go+k*.05,u=io((t-a)/.3),x0=k===0?0:(k<4?RX(k-1):RX(k)),x=lerp(x0,RX(k),k?u:io((t-go)/.4)),y=330-(k?Math.sin(u*Math.PI)*120:0);mirchi(c,h,x,y,k?1.02:1.12,k?(t>a+.3?'evil':'ok'):'boss',t+k,{num:h,boss:k?0:1});});
      // nothing on the left but a rolling bush
      gullu(c,0,-300,1.05,.5+.3*cl((t-go)/.5),t,{mood:t>go?'shock':'taste',look:1,tongue:.6});c.restore();
      if(t>go){const u=(t-go)/(st-go);c.save();c.translate(-470+u*170,62-Math.abs(Math.sin(u*9))*50);c.rotate(t*5);for(let i=0;i<7;i++){c.rotate(.9);c.beginPath();c.ellipse(0,0,54,24+i*4,0,0,TAU);c.lineWidth=6;c.strokeStyle='#8A5A22';c.stroke();}c.restore();chip(c,'BAAYEIN: 0',-250,-90,74,W,I,pop(t,go+.05));chip(c,'DAAYEIN: 6',250,-90,74,RED,W,pop(t,go+.2));}
      chip(c,t<go?'SABSE FEEKI BOSS':'EK TARAF SAB!',0,Y,136,t<go?GREEN:RED,W,t<go?1:slam(t,go));return;}
    // 6+5+4+3+2+1
    rays(c,'#B3161C','#C9241F',t,100);const dn=q('e2',.76),n=(k:number)=>st+.05+k*(dn-st-.1)/6;let sum=0;
    for(let k=0;k<6;k++){const u=eo((t-n(k))/.18),m=6-k;if(u<=0)continue;sum+=m;const y=-440+k*138;for(let j=0;j<m;j++){const z=pop(t,n(k)+j*.02);c.save();c.translate(px(k+1+j),y+92);flame(c,0,8,.98*z,t,j+k*3);c.restore();}mirchi(c,k+1,px(k),y+104,.66*u,'boss',t+k,{boss:1});}
    if(t<dn)meter(c,sum,0,Y+6,t,1.25,bump(t,n(Math.min(5,Math.floor((t-st)/((dn-st-.1)/6)))),.15));else chip(c,'PHIR SE 21!',0,Y,148,YE,I,slam(t,dn,1.8),-.02);
    gullu(c,-245,306,.8,1,t,{mood:'pain',fire:t>dn?1:.5,tears:1,smoke:1});
  }
  // ---------- 8. the line that was right already
  function sorted(c:Cx,t:number){
    cloth(c,'#2B4C9B','#36599F',t,1);counter(c,250);const f=q('e3',.44),e=q('e3',.8),st=(e-f)/6;let k=t<f?-1:Math.min(5,Math.floor((t-f)/st));
    for(let i=0;i<7;i++){const h=i+1,b=k>=0&&i<=k,w=k>=0&&i>k?bump(t,f+k*st,st*.9):0;plate(c,RX(i),334,1);mirchi(c,h,RX(i)+w*16,330-w*46-(k<0?80*bump(t,tS+.25+i*.06,.28):0),1.02*pop(t,tS+.02+i*.025),b?'boss':k<0?'happy':'scared',t+i,{num:h,boss:b?pop(t,f+i*st):0,rot:w*.12});if(b)lock(c,RX(i),388,pop(t,f+i*st));if(k>=0&&i>k)flame(c,RX(i)+w*16,112-w*46,.55+.35*w,t,i);if(k<0)tick(c,RX(i),388,pop(t,q('e3',.12)+i*.05)*1.05);}
    if(k<0){chip(c,'LINE SAHI HAI!',0,Y,140,GREEN,W,slam(t,tS+.12));gullu(c,0,-270,1.35,.1,t,{mood:'happy',rot:Math.sin(t*7)*.08});}
    else{gullu(c,-10,-106,.62,.4+k*.12,t,{mood:'pain',fire:.3+k*.16,tears:1,smoke:1});
      chip(c,'SORTED LINE +',0,-690,92,W,I,slam(t,f,1.2));chip(c,'HAMESHA PEHLI BOSS',0,-565,92,YE,I,pop(t,f+.18));chip(c,'= SABSE BURA HAAL',0,-428,104,RED,W,slam(t,q('e3',.72),1.35));}
  }
  // ---------- 9. draw a slip
  function lot(c:Cx,t:number){
    rays(c,'#7B2FA8','#8C3DBC',t,60);const a=q('e4',.3),o=q('e4',.72),u=eo((t-a)/.25),v=io((t-a-.25)/.4);
    const slip=(x:number,y:number,r:number,s:string,z=1,col=CREAM)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);rr(c,-52,-36,104,72,6,col,6);if(s)text(c,s,0,3,52,I);c.restore();};
    const sh=t<a?Math.sin(t*34)*14:0;c.save();c.translate(sh,0);
    if(t<a+1.2||true){const hy=lerp(-900,lerp(170,-190,v),u);if(v<=0||v>0){if(v>0)slip(0,hy+60,.05*Math.sin(t*8),t>o?'5':'?',lerp(1,2.9,eo((t-o+.35)/.35)),YE);hand(c,0,hy-lerp(14,84,eo((t-o+.35)/.35)),1.35);}}
    c.beginPath();c.moveTo(-170,-20);c.lineTo(170,-20);c.quadraticCurveTo(168,20,220,60);c.quadraticCurveTo(290,440,180,450);c.lineTo(-180,450);c.quadraticCurveTo(-290,440,-220,60);c.quadraticCurveTo(-168,20,-170,-20);c.closePath();c.fillStyle='rgba(210,240,250,.5)';c.fill();c.lineWidth=12;c.strokeStyle=I;c.stroke();
    [1,2,3,4,6,7].forEach((n,i)=>slip(-150+(i%3)*150+sh*(i%2?1:-1),260+Math.floor(i/3)*105+Math.sin(t*20+i)*(t<a?14:2),(rnd(i,2)-.5)*.9,''+n,1.15));if(v<=0)slip(20,190,.2,'5',1.15);
    line(c,[[-190,130],[-215,300]],16,'rgba(255,255,255,.75)');c.restore();
    if(t>o)mirchi(c,5,365,440,1.75*pop(t,o+.05),'boss',t,{num:5,boss:1,arms:.8});
    if(t<o)chip(c,'BOSS KI LOTTERY',0,Y,132,W,I,slam(t,tR+.12));else chip(c,'RANDOM PIVOT!',0,Y,144,YE,I,slam(t,o,1.8),-.02);
  }
  // ---------- 10. chutney
  function mixer(c:Cx,t:number){
    cloth(c,MAR,'#87203A',t,0);const show=q('f1',.33),run=q('f1',.72),j=t>run?Math.sin(t*70)*7:0;
    seth(c,t<show?0:-235,t<show?-130:-60,lerp(1.5,1.1,io((t-show)/.25)),t,{talk:t<cue.f1[1],mood:'happy',rot:.05*Math.sin(t*8)});if(t<show)for(const a of[-1,1]){const k=Math.abs(Math.sin(t*11))*110;hand(c,a*(38+k),165,1.05,a*2.55);}
    counter(c,300);
    if(t<show){chip(c,'SHABAASH GULLU!',0,Y,136,YE,I,slam(t,tF+.12));for(let i=0;i<16;i++){const u=(t*.7+rnd(i))%1;c.save();c.translate(-480+rnd(i,1)*960,-560+u*980);c.rotate(t*5+i);c.fillStyle=HEAT[1+i%7];c.fillRect(-13,-8,26,16);c.restore();}return;}
    c.save();c.translate(190+j,lerp(-900,0,eo((t-show)/.25)));
    rr(c,-150,250,300,190,30,'#E8EDF2',10);ell(c,0,350,48,48,t>run?RED:'#9AA6B2',8);line(c,[[0,350],[t>run?28:0,t>run?330:316]],12,I);
    c.beginPath();c.moveTo(-190,-230);c.lineTo(190,-230);c.lineTo(125,250);c.lineTo(-125,250);c.closePath();c.fillStyle='rgba(220,244,250,.45)';c.fill();c.save();c.clip();
    if(t>run){const u=eo((t-run)/.5);c.fillStyle='#C9271C';c.beginPath();c.moveTo(-220,260);for(let i=0;i<=12;i++)c.lineTo(-220+i*37,lerp(260,-60,u)+Math.sin(t*30+i*1.3)*22);c.lineTo(230,260);c.fill();c.strokeStyle='#FF7A4A';c.lineWidth=12;for(let i=0;i<4;i++){c.beginPath();c.ellipse(0,40+i*60,120-i*14,20,0,t*30+i,t*30+i+2.2);c.stroke();}}
    c.restore();[1,2,3,4,5,6,7].forEach((h,i)=>{const a=show+.22+i*.1,u=cl((t-a)/.34);if(t<a||t>run+.12)return;const x=lerp(-430,-80+(i%3)*80,u),y=lerp(100,230-Math.floor(i/3)*120,u*u)-Math.sin(u*Math.PI)*430;mirchi(c,h,x,y,.82,'scared',t+i,{num:h,rot:u<1?u*TAU:0,talk:true});});
    c.beginPath();c.moveTo(-190,-230);c.lineTo(190,-230);c.lineTo(125,250);c.lineTo(-125,250);c.closePath();c.lineWidth=11;c.strokeStyle=I;c.stroke();line(c,[[-140,-170],[-108,90]],15,'rgba(255,255,255,.8)');if(t>run)rr(c,-205,-290,410,66,20,RED,10);c.restore();
    chip(c,t<run?'SAB MIXER MEIN!':'GHRRRRR!',0,Y,140,t<run?W:RED,t<run?I:W,t<run?slam(t,show):slam(t,run)*(1+.03*Math.sin(t*40)));
  }
  function kya(c:Cx,t:number){
    rays(c,'#5A7FC9','#6A8ED6',t,-100);const u=back((t-tK)/.25),d=eo((t-tK-.06)/.22);const sh=t<tK+.5?Math.sin(t*50)*8:0;
    counter(c,400);c.save();c.translate(sh,-150);const s=1.95*lerp(.8,1,cl(u));
    // jaw falls down to the counter
    c.save();c.scale(s,s);const J=lerp(96,268,d);c.beginPath();c.moveTo(-72,80);c.lineTo(-64,J);c.quadraticCurveTo(0,J+56,64,J);c.lineTo(72,80);c.closePath();ol(c,'#E08A58',9);c.restore();
    gullu(c,0,0,s,.18,t,{mood:'shock',talk:-1});c.save();c.scale(s,s);c.beginPath();c.moveTo(-54,72);c.lineTo(-48,J-8);c.quadraticCurveTo(0,J+28,48,J-8);c.lineTo(54,72);c.quadraticCurveTo(0,54,-54,72);c.closePath();ol(c,'#5A0A1E',8);c.save();c.clip();c.fillStyle=W;c.fillRect(-50,58,100,20);c.fillStyle='#FF5A6E';c.beginPath();c.ellipse(0,J+4,40,58,0,0,TAU);c.fill();c.restore();c.restore();c.restore();
    c.save();c.translate(375,400+Math.sin(t*3)*3);poly(c,[[-85,-110],[85,-110],[62,0],[-62,0]],'#EAF6FA',9);c.beginPath();c.ellipse(0,-110,85,24,0,0,TAU);ol(c,'#C9271C',9);text(c,'CHUTNEY',0,-46,38,I);c.restore();
    chip(c,'KYAAA?!',0,Y,152,YE,I,slam(t,tK+.02,2)*(1+.02*Math.sin(t*14)),-.03);
  }
  // ---------- 11. quiz
  function quiz(c:Cx,t:number){
    cloth(c,TEAL,'#178480',t,1);counter(c,130);const LK:Record<number,number>={10:1,20:2,50:3,60:4,70:5,80:6,90:7},ask=cue.g2[0]-.05,hot=t>ask?Math.floor((t-ask)*3.6)%7:-1;
    QZ.forEach((v,k)=>{const z=pop(t,tQ+.15+k*.05),h=k===hot;plate(c,RX(k),214,z);mirchi(c,LK[v],RX(k),210-(h?46*Math.abs(Math.sin((t-ask)*3.6*Math.PI)):0),1.1*z,h?'boss':'ok',t+k,{});
      if(z>0){c.save();c.translate(RX(k),300);c.scale(z,z);rr(c,-59,-44,118,88,14,h?YE:CREAM,7);text(c,''+v,0,0,70,I);c.restore();}
      if(t>ask)text(c,'?',RX(k),-70-(h?26:0),h?120:76,h?YE:W);});
    chip(c,'NUMBER = TEEKHAPAN',0,408,62,I,YE,pop(t,tQ+.5));
    if(t<ask){gullu(c,0,-320,1.05,.15,t,{mood:'ok',look:Math.sin(t*4)});chip(c,'1 ROUND HO CHUKA',0,Y,126,W,I,slam(t,tQ+.12));}
    else{gullu(c,0,-330,.98,.15,t,{mood:'shock',look:Math.sin(t*4),rot:.06*Math.sin(t*5)});chip(c,'BOSS KAUN THI?',0,Y,142,YE,I,slam(t,ask,1.4)*(1+.02*Math.sin(t*8)));}
  }
  view.add(<Draw fn={c=>{const t=time();
    const SC:[number,(c:Cx,t:number)=>void,number][]=[[0,hook,0],[tB,job,1],[tT,test,1],[tV,every,2],[tC,partition,1],[tN,name,1],[tE,shimla,1],[tS,sorted,1],[tR,lot,1],[tF,mixer,1],[tK,kya,2],[tQ,quiz,1]];
    SC.forEach(([a,f,k],i)=>{const D=.26,e=i+1<SC.length?SC[i+1][0]+(SC[i+1][2]===1?D:0):1e9;if(t<a||t>=e)return;if(k!==1||t>a+D){f(c,t);return;}
      const y=lerp(1050,-1150,io((t-a)/D));c.save();c.beginPath();c.moveTo(-700,1100);for(let j=0;j<=28;j++)c.lineTo(-700+j*50,y+(j%2?-70:50)*(1+.3*Math.sin(t*30+j)));c.lineTo(700,1100);c.closePath();c.save();c.lineWidth=90;c.strokeStyle=RED;c.stroke();c.lineWidth=44;c.strokeStyle=YE;c.stroke();c.restore();c.clip();f(c,t);c.restore();});   // flames burn the old picture away
  }}/>);
  yield* all(time(END,END,linear),captions(view,CAP,cue,END,532)());
});
