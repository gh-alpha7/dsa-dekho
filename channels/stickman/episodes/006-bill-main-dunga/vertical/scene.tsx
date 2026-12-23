import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {P,Q,N,A5,BL,Pose,mix,keys,figure,jugaad,nari,chacha,aimAt,slip,table6,fan,fanBlade,tvset,tapeNote,plate,stack,dust,router,zapFx,oneSec,burst,shake,tag} from './moves';
type C2=CanvasRenderingContext2D;
const q=CU as any,END=q.end,IT=q.items as [string,number,number][];
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const talk=(id:string,t:number)=>t>q[id][0]&&t<q[id][1];
const CAP:Cap[]=[
 ['a1',0,'*₹20* KA BILL'],['a1',.4,'*₹20,000* KA KAISE HUA?!'],
 ['a2',0,'INDIA KI SABSE'],['a2',.32,'*KHATARNAAK* LADAI:'],['a2',.68,'*BILL MAIN DUNGA!*'],
 ['b1',0,'DO CHAI. *BEES RUPAYE.*'],['b2',0,'*MAIN* DUNGA!'],['b3',0,'NAHI! *MAIN* DUNGI!'],
 ['c1',0,'AAJ *MERI* BAARI HAI!'],['c2',0,'PICHHLI BAAR BHI'],['c2',.45,'*TUNE* DIYA THA!'],
 ['d1',0,'HO GAYA, *BEES HAZAAR.*'],['d2',0,'*AAP* DIJIYE NA.'],['d3',0,'NAHI NAHI, *AAP* DIJIYE!'],
 ['e1',0,'PHONE SE DE DETI,'],['e1',.42,'PAR *ROUTER* HI TOOT GAYA!'],['e2',0,'YE LO, EKDAM *PAKKA* NOTE!'],
 ['f1',0,'*BARTAN* UDHAR HAIN.'],['f2',0,'YE PLATE *MAIN* DHOUNGA!'],['f3',0,'NAHI! *MAIN* DHOUNGI!'],['f4',0,'*PACHAAS* AUR.'],
];
const S=1.2,G=440,TT=G-190;                              // figure scale, ground, table top
const JX=-300,NX=300,FX=215,FY=-265,TVX=900,TVY=0,RX=1150,RY=130;
const rs=(n:number)=>'₹'+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',');
const mouth=(t:number)=>Math.sin(t*24)>-.1?'laugh':'grin';
const jit=(p:Pose,t:number,a=2)=>p.map((v,i)=>v+Math.sin(t*55+i*2)*a);
// during the opening everything is broken; then time runs backwards
const RW=(t:number)=>io((t-q.REW)/(q.REWE-q.REW));
const since=(t:number,at:number)=>t<q.REWE?1.3*(1-RW(t))-.001:t-at;
// ---------- the shop
function shop(c:C2,t:number){
  c.fillStyle=COL.blue;c.fillRect(-1400,-1300,4200,1800);
  c.fillStyle=COL.deep;for(let i=-9;i<20;i++)for(let j=0;j<4;j++)if((i+j)%2===0)c.fillRect(i*130,G-420+j*105,130,105);
  c.fillStyle=COL.yellow;c.fillRect(-1400,G-440,4200,20);
  // window with bunting
  for(const x of[-330]){c.beginPath();c.roundRect(x-130,-300,260,230,14);c.fillStyle='#6FC8FF';c.fill();c.lineWidth=16;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#FFFFFF';c.beginPath();c.arc(x-30+Math.sin(t*.5)*20,-170,30,0,7);c.arc(x+10+Math.sin(t*.5)*20,-185,40,0,7);c.arc(x+50+Math.sin(t*.5)*20,-168,28,0,7);c.fill();c.fillStyle=COL.ink;c.fillRect(x-6,-300,12,230);}
  c.fillStyle='#1A1440';c.fillRect(-1400,G,4200,900);c.fillStyle='#2B2160';for(let i=-14;i<28;i++)c.fillRect(i*150+((i%2)*0),G,75,46);c.fillStyle=COL.cream;c.fillRect(-1400,G-4,4200,9);
}
const shade=(c:C2,x:number,w=110)=>{c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,G+16,w,13,0,0,7);c.fill();};
function fanAt(c:C2,t:number){const u=since(t,q.WRAP);
  const fall=.34,x=FX;
  if(u<fall){const k=Math.max(0,u/fall),y=u<0?FY:lerp(FY,G-40,k*k);c.save();c.translate(x,y);if(u>=0){c.strokeStyle=COL.ink;c.lineWidth=16;c.beginPath();c.moveTo(0,-90);c.lineTo(0,0);c.stroke();}c.rotate(k*.5);const ph=u<0?t*13:t*13;fan(c,ph,3,u<0);c.restore();if(u>=0){c.strokeStyle=COL.ink;c.lineWidth=16;c.beginPath();c.moveTo(x,-1300);c.lineTo(x,FY-90);c.stroke();}return;}
  c.strokeStyle=COL.ink;c.lineWidth=16;c.lineCap='round';c.beginPath();c.moveTo(x,-1300);c.lineTo(x,FY-90);c.lineTo(x+22,FY-60);c.stroke();
  const b=Math.abs(Math.sin((u-fall)*15))*36*Math.exp(-(u-fall)*6);
  c.save();c.translate(x+10,G-26-b);for(const r of[.12,2.75]){c.save();c.rotate(r);fanBlade(c,190);c.restore();}c.beginPath();c.ellipse(0,-14,46,34,.3,0,7);c.lineWidth=16;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=COL.coral;c.fill();c.restore();
}
/** the third blade: from the floor by the fan into the tv */
function bladeFly(c:C2,t:number){if(t<q.FANL||t>q.TV+.02)return;const k=cl((t-q.FANL)/(q.TV-q.FANL)),x=lerp(FX,TVX-30,k),y=lerp(G-60,-110,k)-Math.sin(k*Math.PI)*190;c.save();c.translate(x,y);
  c.strokeStyle='#FFFFFF';c.lineWidth=8;c.globalAlpha=.7;for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,130+i*26,t*20+i,t*20+i+1.3);c.stroke();}c.globalAlpha=1;c.rotate(t*24);c.translate(-95,0);fanBlade(c,190);c.restore();}
function tvAt(c:C2,t:number){const u=since(t,q.TV),intro=t<q.REWE;
  // shelf
  c.fillStyle=COL.yellow;c.strokeStyle=COL.ink;c.lineWidth=9;for(const [x,y,w] of [[TVX,TVY,400],[RX,RY,190]]){c.beginPath();c.rect(x-w/2,y,w,24);c.stroke();c.fill();}
  const ru=since(t,q.ROU),dx=intro?-1330*(1-RW(t)):0;
  // router
  c.save();if(ru<0){c.translate(RX,RY);router(c,t);}else{const k=cl(ru/.42);c.translate(RX+dx*1.0+k*70+(intro?-70:0),lerp(RY,G-12,k*k)-Math.sin(k*3.14)*90);c.rotate(k*3.0);if(k>=1){c.globalAlpha=1;}c.translate(0,34);router(c,0);c.strokeStyle=COL.coral;c.lineWidth=15;c.lineCap='round';c.beginPath();c.moveTo(-50,-100);c.lineTo(50,-10);c.moveTo(50,-100);c.lineTo(-50,-10);c.stroke();}c.restore();
  // tv: hit, wobbles, tips over the edge, takes the router with it
  c.save();const w=.34,f=.46;let x=TVX,y=TVY,r=0;if(u>w){const k=cl((u-w)/f);x=TVX+k*190;y=lerp(TVY,G-70,k*k);r=k*1.9;if(k>=1)y-=Math.abs(Math.sin((u-w-f)*14))*30*Math.exp(-(u-w-f)*6);}else if(u>=0)r=Math.sin(u*50)*.07;
  if(intro){x=lerp(0,TVX,RW(t));y=lerp(G-10,TVY,RW(t))-Math.sin(RW(t)*3.14)*300;r=lerp(-.16,0,RW(t))+RW(t)*(1-RW(t))*8;}
  c.translate(x,y);if(u>w&&!intro){c.translate(0,-100);c.rotate(r);c.translate(0,100);}else c.rotate(r);tvset(c,t,u>=0?eo(u/.1):0);c.restore();
  if(u>=0&&(u<2||intro)){c.strokeStyle=COL.yellow;c.lineWidth=9;c.lineCap='round';for(let i=0;i<5;i++){const s=Math.floor(t*14)+i,a=rnd(s,2)*6.28,R=90+rnd(s,3)*90;const px=x+Math.cos(a)*R,py=y-120+Math.sin(a)*R;c.beginPath();c.moveTo(px,py);c.lineTo(px+18,py+14);c.lineTo(px+4,py+24);c.lineTo(px+26,py+44);c.stroke();}}
}
function counter(c:C2){c.fillStyle=COL.coral;c.strokeStyle=COL.ink;c.lineWidth=11;c.beginPath();c.rect(570,G-175,250,175);c.stroke();c.fill();c.fillStyle=COL.yellow;c.beginPath();c.rect(550,G-200,290,30);c.stroke();c.fill();tag(c,'CASH',695,G-88,66,COL.cream,COL.ink,0);}
function glasses(c:C2,t:number){const u=since(t,q.FLIP);for(const s of[-1,1]){c.save();if(u<0)c.translate(s*105,TT-14);else{const k=cl(u/.5);c.translate(s*(105+k*110),lerp(TT-14,G-14,k*k)-Math.sin(k*3.14)*260);c.rotate(s*(k<1?k*7:1.57));}
  c.beginPath();c.moveTo(-17,-52);c.lineTo(17,-52);c.lineTo(13,0);c.lineTo(-13,0);c.closePath();c.lineWidth=11;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#FFFFFF';c.fill();if(u<.05){c.fillStyle='#B5652A';c.fillRect(-14,-40,28,36);}c.restore();
  if(u>0&&u<.5)for(let i=0;i<6;i++){c.fillStyle='#B5652A';c.beginPath();c.arc(s*(105+u*200)+(rnd(i,s+3)-.5)*150*u*2,TT-60-Math.sin(u*6.28)*230*rnd(i,4)+u*u*500,10,0,7);c.fill();}}}
// ---------- people. each returns what figure() needs
type F={x:number,dir:number,p:Pose,face:any,air?:number,rot?:number};
const TUG=(t:number)=>Math.sin(t*17)*26*cl((t-q.SL2-.3)*4);
const slipAt=(t:number)=>[TUG(t),TT-90-10*Math.sin(t*9)];
function jug(t:number):F{
  if(t<q.REWE){const k=1-RW(t),tg=Math.sin(t*19)*24*k;return {x:-250+tg*.7-(1-k)*50,dir:1,p:mix(BL.duel,aimAt(BL.tug,tg-34,90,-250+tg*.7,G,S,1),cl(k*3)),face:'fierce'};}
  const a:F={x:JX,dir:1,p:BL.duel,face:'fierce'};
  if(t<q.SL1-.16){const p=[...BL.duel];p[3]+=Math.sin(t*23)*9;p[2]+=Math.sin(t*9)*6;return {...a,p};}
  if(t<q.FLIP){const x=JX+45*eo((t-q.SL1+.16)/.16),[sx,sy]=slipAt(t);if(t<q.SL2+.3){const k=eo((t-q.SL1+.16)/.16);return {...a,x,p:mix(BL.duel,aimAt(Q.slam,-52,TT-14,x,G,S,1),k),face:talk('b2',t)?mouth(t):'fierce'};}
    const k=eo((t-q.SL2-.3)/.25),xx=x+TUG(t)*.5;return {...a,x:xx,p:mix(aimAt(Q.slam,-52,TT-14,xx,G,S,1),aimAt(BL.tug,sx-30,sy,xx,G,S,1),k),face:talk('c1',t)?mouth(t):'fierce'};}
  if(t<q.THR-.75){const u=t-q.FLIP;return {...a,x:lerp(-255,-330,eo(u/.3)),p:keys(u,[[0,BL.tug],[.16,P.flung],[.5,P.flung],[.75,N.look]]),face:u<.8?'scared':'what',air:Math.max(0,Math.sin(cl(u/.45)*3.14)*50)};}
  if(t<q.WRAP+.3){const w=cl((t-q.THR+.75)/.2);const p=mix(N.look,BL.swing,w);if(t<q.THR){p[2]+=Math.sin(t*26)*18;p[3]+=Math.cos(t*26)*26;}const th=eo((t-q.THR)/.12);return {...a,x:-230,p:mix(p,Q.throwIt,th),face:'fierce'};}
  if(t<q.SET)return {...a,x:-230,p:mix(Q.throwIt,N.carry,eo((t-q.WRAP-.3)/.2)),face:'scared'};
  if(t<q.d2[0]-.1){return {...a,x:-335,p:BL.sorry,face:'what'};}
  if(t<q.d3[1]+.2){const give=t<q.d3[0]?eo((t-q.d2[0]+.1)/.2):1-eo((t-q.d3[0]-.45)/.2)*0;const back2=t>q.d3[0]+.5?eo((t-q.d3[0]-.5)/.25):0;return {...a,x:-335,p:mix(mix(BL.sorry,BL.offer,give),BL.refuse,back2),face:talk('d2',t)?mouth(t):back2>.5?'scared':'grin'};}
  if(t<q.e2[0]-.05)return {...a,x:-335,p:N.look,face:'grin'};
  if(t<q.SINK){const u=t-q.GIVE,k=eo((t-q.e2[0]+.05)/.25);let p=mix(BL.sorry,aimAt(BL.offer,-185,150,-335,G,S,1),k);let f:any=talk('e2',t)?mouth(t):'grin';if(u>.1)p=mix(p,P.proud,eo((u-.1)/.25));if(t>q.RIP+.1){p=mix(P.proud,BL.sorry,eo((t-q.RIP-.1)/.2));f='what';}return {...a,x:-335,p,face:f};}
  return sink(t,-1);
}
function nar(t:number):F{
  if(t<q.REWE){const k=1-RW(t),tg=Math.sin(t*19)*24*k;return {x:250+tg*.7+(1-k)*50,dir:-1,p:mix(BL.duel,aimAt(BL.tug,tg+34,90,250+tg*.7,G,S,-1),cl(k*3)),face:'fierce'};}
  const a:F={x:NX,dir:-1,p:BL.duel,face:'fierce'};
  if(t<q.SL2-.16){const p=[...BL.duel];p[3]+=Math.sin(t*21+2)*9;p[2]+=Math.sin(t*8+1)*6;return {...a,p,face:t>q.SL1&&t<q.SL1+.5?'what':'fierce'};}
  if(t<q.FLIP){const x=NX-45*eo((t-q.SL2+.16)/.16),[sx,sy]=slipAt(t);const k0=eo((t-q.SL2+.16)/.16),k=eo((t-q.SL2-.3)/.25),xx=x+TUG(t)*.5;return {...a,x:xx,p:mix(mix(BL.duel,aimAt(Q.slam,52,TT-14,xx,G,S,-1),k0),aimAt(BL.tug,sx+30,sy,xx,G,S,-1),k),face:talk('b3',t)?mouth(t):'fierce'};}
  if(t<q.ZAP){const u=t-q.FLIP;return {...a,x:lerp(255,330,eo(u/.3)),p:keys(u,[[0,BL.tug],[.16,P.flung],[.5,P.flung],[.7,Q.hold]]),face:u<.6?'scared':'laugh',air:Math.max(0,Math.sin(cl(u/.45)*3.14)*50)};}
  if(t<q.FANL-.1){const k=eo((t-q.ZAP)/.2);return {...a,x:430,dir:t<q.c2[1]?1:-1,p:t<q.c2[1]?mix(N.zap,BL.offer,k):mix(BL.offer,N.look,eo((t-q.c2[1])/.2)),face:talk('c2',t)?mouth(t):'what'};}
  if(t<q.SET){const d=t<q.TV+.1?eo((t-q.FANL+.1)/.15):1-eo((t-q.TV-.1)/.25);return {...a,x:430,dir:1,p:mix(N.carry,P.duck,d),face:'scared'};}
  if(t<q.d3[0]-.05)return {...a,x:335,p:mix(BL.sorry,BL.refuse,eo((t-q.d2[0]-.45)/.25)),face:'what'};
  if(t<q.d3[1]+.15)return {...a,x:335,p:jit(BL.refuse,t,1.5),face:mouth(t)};
  if(t<q.e2[0]){const k=eo((t-q.d3[1]-.15)/.2);const p=mix(BL.refuse,N.reach,k);p[1]=-14+Math.sin(t*6)*5;return {...a,x:335,p,face:talk('e1',t)?(Math.sin(t*24)>-.1?'what':'scared'):'what'};}
  if(t<q.SINK)return {...a,x:335,p:t>q.RIP+.1?mix(BL.sorry,P.laugh,eo((t-q.RIP-.1)/.2)):t>q.f1[0]?BL.sorry:BL.sorry,face:t>q.RIP+.1&&t<q.f1[0]?'laugh':'what'};
  return sink(t,1);
}
function sink(t:number,s:number):F{ // both pull at one plate over the sink
  const tg=Math.sin(t*18)*22*cl((t-q.f3[0])*5),x=s*250+tg*.5,on=s<0?q.f2[0]-.05:q.f3[0]-.05,k=eo((t-on)/.18),me=s<0?'f2':'f3';
  if(t<q.PL){const scrub=[...BL.offer];scrub[3]+=Math.sin(t*16+s)*16;return {x,dir:-s,p:mix(scrub,aimAt(BL.tug,s*78+tg,70,x,G,S,-s),k),face:talk(me,t)?mouth(t):k>0?'fierce':'shut'};}
  const u=t-q.PL;return {x:s*(250+60*eo(u/.25)),dir:-s,p:keys(u,[[0,BL.tug],[.12,P.flung],[.4,P.flung],[.62,BL.sorry]]),air:Math.max(0,Math.sin(cl(u/.4)*3.14)*40),face:t<q.f4[0]?'scared':'what'};
}
function own(t:number):(F&{s?:number,g?:number})|null{
  const m=(id:string)=>talk(id,t)?mouth(t):null;
  if(t<q.REWE)return null;
  if(t<q.FLIP+.1){const k=back((t-q.b1[0]+.35)/.3);if(k<=0)return null;const tr=t>q.SL1;return {x:0,dir:1,p:tr?[...N.look]:mix(BL.sorry,A5.watch,.5),face:m('b1')??(tr?'what':'grin'),g:lerp(1100,G-16,k)};}
  if(t<q.SET){const u=t-q.FLIP;if(t<q.ZAP)return {x:lerp(0,-20,eo(u/.3)),dir:1,p:N.carry,face:'scared',g:G-16};const d=t>q.TV-.25&&t<q.ROU+.3;return {x:690,dir:t>q.FANL+.3?1:-1,p:d?N.carry:t>q.WRAP?N.look:BL.sorry,face:t>q.WRAP?'scared':'grin',g:G-14};}
  if(t<q.SINK){const lookR=(t>q.d2[1]&&t<q.d3[0]+.6)||(t>q.e1[0]-.2&&t<q.e2[0]);let p:Pose=[0,6,60,140,-60,-150,8,3,-8,-8],f:any=m('d1')??m('f1')??'grin',dir=lookR?1:-1;
    if(t<q.d2[0])p=[2,6,54,150,-14,-4,8,3,-8,-8];
    if(t>q.e1[0]+.1&&t<q.e2[0]){p=[4,4+Math.sin(t*9)*9,60+Math.sin(t*9)*10,140,-60-Math.sin(t*9)*10,-150,8,3,-8,-8];f=t>lerp(q.e1[0],q.e1[1],.42)?'what':'grin';}
    if(t>q.e2[0]+.3){dir=-1;const k=eo((t-q.e2[1]+.1)/.2);p=aimAt([0,8,0,0,-14,-4,8,3,-8,-8],lerp(-90,-120,k),lerp(180,130,k),0,G-16,1.12,-1);if(t>q.RIP)f='what';}
    if(t>q.f1[0]-.1){p=BL.pointAway;f=m('f1')??'grin';dir=1;}
    return {x:0,dir,p,face:f,g:G-16};}
  if(t<q.PL+.25)return null;
  const k=back((t-q.PL-.25)/.3);return {x:0,dir:1,p:[0,4,50,150,-50,-150,0,0,0,0],face:m('f4')??'grin',g:lerp(900,G-20,k)};
}
// ---------- the bill, a roll of paper in front of everything
function bill(c:C2,t:number){
  let done=IT.filter(i=>t>=i[2]&&t>=q.REWE),tot=0;const intro=t<q.REWE;
  for(const [,p,at] of done)tot+=at===q.START?p:p*eo((t-at)/.4);
  if(intro){tot=t<q.REW?20000:lerp(20000,20,RW(t));done=[];}
  const full=eo((t-q.FULL)/.35)*(1-eo((t-q.d3[1]-.05)/.25)),n=1+4*full,H=374+n*90;
  const hit=IT.reduce((a,i)=>i[2]>q.START+.1&&t>=i[2]&&t<i[2]+.35?1-(t-i[2])/.35:a,0),z0=intro&&t<.3?1+.12*(1-eo(t/.3)):1;
  c.save();c.translate(0,-960);const W=455;
  c.beginPath();c.moveTo(-W,-20);c.lineTo(W,-20);c.lineTo(W,H);for(let i=1;i<=26;i++)c.lineTo(W-i*W/13,H+(i%2?-20:0));c.closePath();c.lineWidth=14;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#FFFFFF';c.fill();
  c.textBaseline='middle';
  // total, y inside the safe area
  c.save();c.translate(0,292);c.fillStyle=hit>0?COL.yellow:COL.cream;c.fillRect(-W+7,-66,2*W-14,132);
  c.textAlign='left';c.fillStyle=COL.ink;c.font='92px Anton';c.fillText('BILL',-W+36,4);
  c.translate(W-36,4);const z=(1+.16*hit)*z0;c.scale(z,z);c.textAlign='right';c.fillStyle=COL.coral;c.font='130px Anton';c.fillText(rs(tot),0,0);c.restore();
  // lines
  c.font='76px Anton';c.save();c.beginPath();c.rect(-W,358,2*W,H-358-22);c.clip();
  if(intro){const y=410;c.textAlign='left';c.fillStyle=COL.ink;c.fillText('2 CHAI',-W+36,y);c.textAlign='right';c.fillText('₹20',W-36,y);
    if(t<q.REW){c.strokeStyle=COL.coral;c.lineWidth=12;c.lineCap='round';c.beginPath();c.moveTo(W-160,y+22);c.lineTo(W-24,y-24);c.stroke();}}
  const L=done.length;done.forEach((it,i)=>{const shown=full>0?Math.min(L,1+Math.ceil(4*full)):1,first=L-shown;if(i<first)return;const row=full>0?i-first*(1-0):0,a=back((t-it[2])/.2);let y=410+row*90;if(full<=0&&i===L-1)y+=(1-Math.min(1,a))*-60;
    if(410+row*90+30>H-22)return;c.globalAlpha=cl(a);c.textAlign='left';c.fillStyle=COL.ink;c.fillText((it[0]==='2 CHAI'?'':'+ ')+it[0],-W+36,y);c.textAlign='right';c.fillText(rs(it[1]),W-36,y);c.globalAlpha=1;});
  c.restore();c.restore();
}
const boom=(c:C2,u:number,w:string,x:number,y:number,s:number,f:string,rot:number,life=.6)=>{if(u>=0&&u<life)tag(c,w,x,y,s,f,f===COL.coral||f===COL.blue?COL.cream:COL.ink,rot,(u<.12?1.5-.5*u/.12:1)*(u>life-.12?(life-u)/.12:1));};
// camera: time, x, y, zoom
const K:number[][]=[[0,0,50,1.17],[q.REW,0,50,1.12],[q.REWE,0,0,1],[q.a2[0]+.1,0,60,1],[lerp(q.a2[0],q.a2[1],.6),0,90,1.24],[q.a2[1],0,90,1.26],[q.b1[0],0,0,1],[q.SL1-.1,0,0,1],[q.SL1+.05,0,40,1.1],[q.SL2+.1,0,40,1.14],[q.FLIP,0,40,1.12],[q.TBL,0,0,1],[q.ZAP,20,0,1],[q.ZAP+.25,430,0,1.08],[q.c2[1]-.15,430,0,1.1],[q.THR-.05,60,0,1],[q.FANL,130,0,1],[q.TV,760,0,1],[q.ROU,960,0,1],[q.SET-.02,960,0,1]];
const K2:number[][]=[[q.SET,0,0,1],[q.d3[1],0,0,1],[q.e1[0]+.05,185,40,1.22],[q.e1[1],185,40,1.26],[q.e2[0]+.15,-140,30,1.16],[q.RIP,-140,30,1.22],[q.f1[0]-.1,0,0,1.02],[q.SINK-.001,0,0,1.05]];
const K3:number[][]=[[q.SINK,0,0,1.12],[q.f2[0],0,0,1],[q.PL,0,0,1],[q.PL+.3,0,0,1],[END,0,20,1.05]];
const cam=(t:number)=>{const k=t<q.SET?K:t<q.SINK?K2:K3;let i=0;while(i<k.length-1&&t>=k[i+1][0])i++;const a=k[i],b=k[Math.min(i+1,k.length-1)],p=b[0]>a[0]?io((t-a[0])/(b[0]-a[0])):0;return [1,2,3].map(j=>lerp(a[j],b[j],p));};
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.blue);
  view.add(<Draw fn={c=>{const t=time(),[cx,cy,z]=cam(t),[sx,sy]=shake(t,[0,q.SL1,q.SL2,q.TBL,q.ZAP,q.WRAP,q.FANL,q.TV,q.ROU,q.RIP,q.PL],20);
    c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();c.fillStyle=COL.blue;c.fillRect(-540,-960,1080,1920);
    const inSink=t>=q.SINK,after=t>=q.SET&&!inSink;
    c.save();c.translate(sx,sy+G);c.scale(z,z);c.translate(-cx,-G+0);c.translate(0,cy*.6);
    const bars=t<q.REWE?(RW(t)>.9?5:0):t<q.ROU?5:0;
    const J=jug(t),A=nar(t),O=own(t);
    const drawO=()=>{if(!O)return;c.save();c.beginPath();c.rect(-3000,-3000,6000,3000+G+14);c.clip();figure(c,O.x,O.g??G,1.12,O.dir,O.p,chacha({face:O.face,...(after&&t<q.d2[0]?{held:(cc:C2)=>{cc.beginPath();cc.moveTo(-16,-46);cc.lineTo(16,-46);cc.lineTo(12,4);cc.lineTo(-12,4);cc.closePath();cc.lineWidth=11;cc.strokeStyle=COL.ink;cc.stroke();cc.fillStyle='#FFFFFF';cc.fill();}}:{})}));c.restore();};
    const hj=()=>figure(c,J.x,G,S,J.dir,J.p,jugaad(t,{face:J.face,air:J.air,rot:J.rot}));
    const hn=()=>figure(c,A.x,G,S,A.dir,A.p,nari(t,bars,{face:A.face,air:A.air,rot:A.rot,...(after&&t>q.d3[1]+.2&&t<q.e2[0]?{held:(cc:C2)=>{cc.translate(4,-44);cc.beginPath();cc.roundRect(-30,-48,60,96,9);cc.lineWidth=20;cc.strokeStyle=COL.ink;cc.stroke();cc.fillStyle=COL.yellow;cc.fill();}}:{})}));
    if(!inSink){
      shop(c,t);tvAt(c,t);
      if(t>=q.REWE&&t<q.SET&&O&&O.x>400)drawO();
      if(!after||true)counter(c);
      if(O&&O.x<400)drawO();
      const intro=t<q.REWE,tu=since(t,q.FLIP);
      if(tu>=.5||intro){c.save();c.translate(0,TT);table6(c,Math.max(tu,intro?tu:tu));c.restore();}
      fanAt(c,t);
      shade(c,J.x);shade(c,A.x);
      if(!(tu>=.5||intro)){c.save();c.translate(0,TT);table6(c,tu);c.restore();}
      glasses(c,t);
      if(t>q.THR-.75&&t<q.SET){hn();const h=hj();const thr=t-q.THR;let wx,wy;   // wallet on a rope
        if(thr<0){const a=t*24;wx=h.fist[0]+Math.cos(a)*95;wy=h.fist[1]-50+Math.sin(a)*42;}else{const k=cl(thr/.3);wx=lerp(h.fist[0],FX,k);wy=lerp(h.fist[1]-60,FY,k)-Math.sin(k*3.14)*60;if(t>q.WRAP)wy=lerp(FY,G-80,Math.pow(cl((t-q.WRAP)/.34),2));}
        for(const [w,k] of [[17,COL.ink],[8,COL.yellow]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(h.fist[0],h.fist[1]);c.quadraticCurveTo((h.fist[0]+wx)/2,(h.fist[1]+wy)/2+(thr>.3?10:50),wx,wy);c.stroke();}
        c.save();c.translate(wx,wy);c.rotate(t<q.WRAP?t*9:.4);c.beginPath();c.roundRect(-42,-30,84,60,8);c.lineWidth=16;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#8A3B12';c.fill();c.fillStyle=COL.yellow;c.fillRect(-42,-9,84,14);c.restore();
      }else{hj();hn();}
      // the small bill in their hands
      if(intro){const tg=Math.sin(t*19)*24*(1-RW(t));c.save();c.translate(tg,lerp(90,TT-40,RW(t)));c.rotate(Math.sin(t*19)*.06);const w=lerp(2.15,1.1,RW(t));c.scale(w,w);slip(c,86,92,'BILL');c.restore();}
      else if(t<q.FLIP){const on=t>q.SL2+.3,[a,b]=slipAt(t),k=eo((t-q.SL2-.3)/.25);c.save();c.translate(on?a*k:0,on?lerp(TT-36,b,k):TT-36+(t>q.SL1&&t<q.SL2?14:0));const w=on?lerp(1.1,2.3,k):1.1;c.scale(w,t>q.SL1&&!on?.7:w);slip(c,78,84);c.restore();}
      else if(t<q.THR){const u=t-q.FLIP;const f=t<q.ZAP?[lerp(0,A.x-150,cl(u/.5)),lerp(TT-90,30,cl(u/.5))-Math.sin(cl(u/.5)*3.14)*120]:[A.x+190,120];if(t<q.ZAP||t>q.ZAP+.12){c.save();c.translate(f[0],f[1]);c.rotate(t<q.ZAP&&u<.5?u*12:0);slip(c,80,96);c.restore();}}
      else if(after&&t>q.d2[0]-.1&&t<q.d3[1]+.2){const go=eo((t-q.d2[0]+.05)/.35),bk=eo((t-q.d3[0]-.2)/.4);const x=lerp(lerp(-180,150,go),-150,bk);c.save();c.translate(x,170-Math.sin((bk>0?bk:go)*3.14)*70);c.rotate(Math.sin(t*12)*.12);c.scale(1.3,1.3);slip(c,92,96,'BILL');c.restore();}
      if(t<q.a2[1]+.1&&t>q.a2[0]){const k=cl((t-q.a2[0]-.3)*3);c.strokeStyle=COL.yellow;c.lineCap='round';for(const [w,cc] of [[22,COL.ink],[11,COL.yellow]] as [number,string][]){c.strokeStyle=cc;c.lineWidth=w*k;c.beginPath();const s=Math.floor(t*15);for(let i=0;i<=8;i++){const X=lerp(-165,165,i/8);c.lineTo(X,115+(i%8?(rnd(i,s%40)-.5)*70:0));}if(k>0)c.stroke();}}
      if(after){ // phone without signal
        const k=back((t-q.d3[1]-.25)/.2);if(k>0&&t<q.e2[0]){c.save();const jt=t>lerp(q.e1[0],q.e1[1],.42)?1+.12*Math.abs(Math.sin((t-q.e1[0])*9)):1;c.translate(60,-165);c.rotate((jt-1)*1.1*Math.sin(t*20));c.scale(k*jt*.95,k*jt*.95);c.beginPath();c.arc(0,0,104,0,7);c.lineWidth=14;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=COL.cream;c.fill();c.strokeStyle=COL.ink;c.lineWidth=17;c.lineCap='round';for(const r of[30,58,86]){c.beginPath();c.arc(0,48,r,-Math.PI*.76,-Math.PI*.24);c.stroke();}c.fillStyle=COL.ink;c.beginPath();c.arc(0,48,11,0,7);c.fill();c.strokeStyle=COL.coral;c.lineWidth=24;c.beginPath();c.moveTo(-68,-66);c.lineTo(68,66);c.moveTo(68,-66);c.lineTo(-68,66);c.stroke();c.restore();}
        // the note
        if(t>q.e2[0]&&t<q.RIP+.8){const g=eo((t-q.GIVE+.25)/.25),a=back((t-q.e2[0]-.05)/.25);c.save();c.translate(-160+g*10,150-g*15);c.scale(a,a);c.rotate(-.06+Math.sin(t*6)*.04);tapeNote(c,t-q.RIP);c.restore();}
        oneSec(c,-160,-95,t<q.RIP?t-q.GIVE:-1,82);
      }
      bladeFly(c,t);
      zapFx(c,330,G,t-q.ZAP,1);zapFx(c,430,G,t-q.ZAP,1);
      if(intro&&t<q.REW)for(let i=0;i<3;i++)for(let j=0;j<4;j++){const k=(t*.5+j/4+i*.3)%1;c.globalAlpha=(1-k)*.5;c.fillStyle=COL.cream;c.beginPath();c.arc([-430,20,300][i]+Math.sin(k*7+i)*22,G-90-k*300,18+k*34,0,7);c.fill();}c.globalAlpha=1;
      dust(c,0,G,t-q.TBL,1.3);dust(c,FX,G,t-q.FANL,1.3);dust(c,1090,G,t-q.ROU-.02,1.4);
      burst(c,0,TT-30,t-q.SL1,150,COL.yellow);burst(c,0,TT-30,t-q.SL2,170,COL.coral);burst(c,0,G-60,t-q.TBL,240,COL.yellow);burst(c,FX,FY,t-q.WRAP,130,COL.coral);burst(c,FX,G-60,t-q.FANL,220,COL.yellow);burst(c,TVX-30,-110,t-q.TV,250,COL.coral);burst(c,RX,RY-30,t-q.ROU,210,COL.yellow);
      boom(c,t-q.SL1,'THAP!',-170,-10,96,COL.yellow,-6,.5);boom(c,t-q.SL2,'THAP!',170,-10,96,COL.coral,6,.5);
      boom(c,t-q.TBL,'DHADAAM!',0,-165,130,COL.yellow,-4,.8);boom(c,t-q.WRAP,'ARE!',-110,-90,110,COL.coral,-5,.45);boom(c,t-q.FANL,'KHATAAK!',40,-60,130,COL.yellow,4,.55);
      boom(c,t-q.TV,'PHOOT!',850,-270,140,COL.yellow,-4,.7);boom(c,t-q.ROU,'TOOT!',980,-110,130,COL.coral,4,.7);boom(c,t-q.RIP,'CHARRR!',-150,-190,120,COL.coral,-4,.7);
    }else{
      // kitchen
      c.fillStyle=COL.yellow;c.fillRect(-900,-1200,1800,1800);c.fillStyle='#FFDF63';for(let i=-8;i<8;i++)for(let j=-10;j<4;j++)if((i+j)%2===0)c.fillRect(i*110,j*110,110,110);
      c.fillStyle=COL.ink;c.fillRect(-900,G,1800,900);
      const snap=t-q.PL,ln=Math.sin(t*2.3)*.35+(snap>0?Math.sin(snap*9)*.6*Math.exp(-snap*.8):0);stack(c,-440,G,37,ln);stack(c,445,G,34,-ln);stack(c,-300,G,16,-ln*.4);stack(c,310,G,19,ln*.4);
      if(O&&O.g)drawO();
      c.beginPath();c.rect(-205,G-170,410,170);c.lineWidth=12;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=COL.blue;c.fill();c.beginPath();c.rect(-225,G-196,450,34);c.stroke();c.fillStyle='#C9D2F0';c.fill();
      for(let i=0;i<13;i++){const x=-190+i*32;c.beginPath();c.arc(x,G-200-Math.abs(Math.sin(i*2+t*2))*16,17+rnd(i)*13,0,7);c.fillStyle='#FFFFFF';c.fill();c.lineWidth=4;c.strokeStyle='#6FC8FF';c.stroke();}
      for(let i=0;i<7;i++){const k=(t*.35+rnd(i,3))%1;c.globalAlpha=1-k;c.beginPath();c.arc(-180+i*60+Math.sin(k*8+i)*20,G-220-k*420,10+rnd(i,4)*14,0,7);c.strokeStyle='#FFFFFF';c.lineWidth=6;c.stroke();}c.globalAlpha=1;
      shade(c,J.x);shade(c,A.x);hj();hn();
      const tg=Math.sin(t*18)*22*cl((t-q.f3[0])*5),up=eo((t-q.f2[0]+.1)/.2);if(snap<.75){c.save();c.beginPath();c.rect(-900,-2000,1800,2000+G);c.clip();c.translate(snap<0?tg:0,lerp(G-215,70,up));c.scale(1,lerp(.35,1,up));plate(c,96,snap);c.restore();}
      burst(c,0,70,snap,230,COL.coral);boom(c,snap,'KADAAK!',0,-110,140,COL.coral,-4,.75);
    }
    c.restore();
    if(t>q.REW&&t<q.REWE){c.save();c.globalAlpha=.85;c.fillStyle='rgba(255,255,255,.28)';for(let i=0;i<7;i++){const y=-900+((t*2600+i*277)%1900);c.fillRect(-540,y,1080,10+i*4);}c.globalAlpha=1;for(const x of[-70,50])for(const [g,k] of [[16,COL.ink],[0,COL.yellow]] as [number,string][]){c.fillStyle=k;c.strokeStyle=k;c.lineWidth=g*2;c.lineJoin='round';c.beginPath();c.moveTo(x-60,-240);c.lineTo(x+50,-320);c.lineTo(x+50,-160);c.closePath();c.fill();if(g)c.stroke();}c.restore();}
    bill(c,t);
    c.restore();
  }}/>);
  const caps=captions(view,CAP,q,END,545);
  yield* all(time(END,END,linear),caps());
});
