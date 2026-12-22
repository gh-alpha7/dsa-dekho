import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {P,Q,N,Pose,mix,keys,run,punch,kick,uppercut,figure,nari,chor,neighbour,aunty,trunk,router,bars,zapFx,burst,shake,tag,STEEL} from './moves';
type C2=CanvasRenderingContext2D;
const q=CU as any,END=q.end,F:number[]=q.F;
const FH=640,gy=(f:number)=>-f*FH,CX=920;         // one floor is 640 high; lift shaft x -400..400, corridor 420..1420
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const CAP:Cap[]=[
 ['a1',0,'ISKO *HARANA* HAI?'],['a1',.42,'*LIFT* MEIN BULA LO!'],
 ['a2',0,'*NETWORK NARI!*'],['a2',.33,'SIGNAL *FULL*, TOH...'],['a2',.62,'KAHIN BHI *TELEPORT*'],
 ['a3',0,'AUR YE *CHOR*'],['a3',.4,'SABKE *ROUTER* LE BHAAGA!'],
 ['b1',0,'*HELLO!*'],['b2',0,'IDHAR BHI, *HELLO!*'],['b3',0,'YE *HAR JAGAH* KAISE?!'],
 ['c1',0,'AB *KAHAN* BHAAGEGA?'],
 ['c2',0,'MADAM, IS LIFT MEIN'],['c2',.5,'*NETWORK NAHI AATA*'],
 ['d1',0,'BETA, *NEECHE* JA RAHI HAI NA?'],['d2',0,'JEE, *AUNTY*'],
 ['d3',0,'*PETI* MEIN KYA HAI, BETA?'],
 ['e1',0,'*ROUTER* HAIN, AUNTY'],['e1',.5,'DEKHO, SAB *CHAALU* HAIN!'],['e2',0,'*THANK YOU*, AUNTY!'],
 ['f1',0,'AUNTY, YE *UPAR* JA RAHI HAI NA?'],
 ['f2',0,'NAHI, BETA'],['f2',.4,'*TERA FLOOR* AA GAYA'],
];
const box=(c:C2,x:number,y:number,w:number,h:number,f:string,e=10)=>{c.fillStyle=COL.ink;c.fillRect(x-e,y-e,w+2*e,h+2*e);c.fillStyle=f;c.fillRect(x,y,w,h);};
const talk=(id:string,t:number)=>t>q[id][0]&&t<q[id][1];
// ---------- lift
const DOWN0=q.SHUT+.35,DOWN1=q.ARR-.1,DOWN2=q.SHUT2+.35,DOWN3=q.GR-.08;
const lift=(t:number)=>{if(t<q.WIDE||t<DOWN0)return 4;if(t<DOWN1)return lerp(4,3,io((t-DOWN0)/(DOWN1-DOWN0)));if(t<DOWN2)return 3;
  const k=cl((t-DOWN2)/(DOWN3-DOWN2));return lerp(3,0,k<.08?k*k/.08*.52:k>.94?1-Math.pow((1-k)/.06,2)*.031:lerp(.0416,.969,(k-.08)/.86));};
const door=(t:number)=>{ // 0 shut, 1 open
  if(t<q.WIDE)return 1-eo((t-.1)/.3);
  const s=(a:number)=>eo((t-a)/.25);if(t<q.ARR-.02)return 1-s(q.SHUT);if(t<q.GR)return s(q.ARR)*(1-s(q.SHUT2));return s(q.GR);};
const sig=(t:number)=>{ // the bars, 0..5
  if(t<q.WIDE)return Math.max(0,5-Math.max(0,t-.3)/.16);
  if(t<q.DROP)return 5;if(t<q.RISE)return Math.max(0,5-(t-q.DROP)/.15);return Math.min(5,(t-q.RISE)/.13);};
// ---------- building
const WALL=[COL.cream,'#FF8A6E',COL.yellow,COL.coral,'#5B6EFF',COL.yellow,COL.coral];
const FLAT=[[COL.yellow,COL.ink],[COL.blue,COL.coral],[COL.cream,null],[COL.deep,COL.yellow],[COL.yellow,COL.ink],[COL.blue,null],[COL.deep,COL.ink]] as [string,string|null][];
function floor(c:C2,k:number,t:number){
  const g=gy(k),d=k===0;
  c.fillStyle=WALL[k];c.fillRect(420,g-FH,1000,FH);c.fillStyle='rgba(11,15,46,.13)';c.fillRect(420,g-150,1000,150);
  // stairs at the far end
  c.fillStyle=COL.ink;c.fillRect(1235,g-440,185,440);if(!d){c.fillStyle=STEEL;for(let i=0;i<6;i++)c.fillRect(1250+i*28,g-150+i*27,170-i*28,14);}tag(c,d?'EXIT':'SEEDHI',1327,g-492,52,COL.cream,COL.ink);
  // big floor number by the lift
  c.fillStyle=COL.ink;c.font='210px Anton';c.textAlign='center';c.textBaseline='middle';const no=d||(k===1&&t>q.GR);if(!no)c.fillText(''+k,545,g-405);c.font='46px Anton';if(!no)c.fillText('FLOOR',545,g-566);
  // flat with a neighbour whose wifi is gone
  if(!d)for(const [x,i] of [[760,0],[1040,1]]){box(c,x-85,g-430,170,430,i?COL.deep:'#8B3A2A',10);
    const see=t>q.WIDE&&t<q.DROP&&(i?k!==6||t>q.CHASE+1.5:k!==6||t>q.CHASE+.9);if(see){c.fillStyle=COL.ink;c.fillRect(x-85,g-430,170,430);const [s,h]=FLAT[(k+i*3)%7];const p=[...N.press];p[2]=38;p[3]=128+Math.sin(t*9+k+i)*10;p[1]=Math.sin(t*4+k*2+i)*10;
      c.save();c.beginPath();c.rect(x-85,g-430,170,430);c.clip();figure(c,x-26,g,.78,1,p,neighbour(s,h,{face:'what'}));c.fillStyle='rgba(11,15,46,.35)';c.fillRect(x-85,g-430,170,430);c.restore();}
    else{c.fillStyle=COL.yellow;c.beginPath();c.arc(x+58,g-200,11,0,7);c.fill();c.fillStyle=COL.cream;c.fillRect(x-42,g-385,84,48);c.fillStyle=COL.ink;c.font='38px Anton';c.fillText(`${k}0${i+1}`,x,g-360);}}
  c.fillStyle=COL.ink;c.fillRect(-440,g,1880,26);if(k<6||true){c.fillStyle=COL.cream;c.fillRect(420,g+2,1000,8);}
}
function building(c:C2,t:number,lo:number,hi:number){
  c.fillStyle=COL.ink;c.fillRect(-440,gy(7),1880,7*FH+30);
  c.fillStyle='#1A2050';c.fillRect(-400,gy(7),800,7*FH);
  for(let k=Math.max(0,lo);k<=Math.min(6,hi);k++){floor(c,k,t);c.fillStyle=COL.ink;c.fillRect(-440,gy(k)-14,40,40);c.fillStyle=COL.coral;c.fillRect(-440,gy(k)-FH/2-60,40,120);
    c.fillStyle='rgba(201,210,240,.25)';for(const x of[-392,376])c.fillRect(x,gy(k)-FH,14,FH);}
  if(hi>=6){box(c,-460,gy(7)-40,1920,46,COL.coral);
    c.strokeStyle=COL.cream;c.lineWidth=16;c.lineCap='round';const X=1180,Y=gy(7)-40;c.beginPath();c.moveTo(X-90,Y);c.lineTo(X,Y-300);c.lineTo(X+90,Y);c.moveTo(X-60,Y-100);c.lineTo(X+30,Y-200);c.moveTo(X+60,Y-100);c.lineTo(X-30,Y-200);c.stroke();
    for(let i=0;i<3;i++){const k=(t*1.3+i/3)%1;c.globalAlpha=1-k;c.strokeStyle=COL.yellow;for(const a of[0,Math.PI]){c.beginPath();c.arc(X,Y-300,40+k*190,a-.6,a+.6);c.stroke();}}c.globalAlpha=1;}
}
function sky(c:C2,t:number){c.fillStyle=COL.cream;for(let i=0;i<30;i++){const r=3+2*Math.sin(t*4+i);c.beginPath();c.arc(rnd(i,1)*1200-600,rnd(i,2)*1900-950,Math.max(1,r),0,7);c.fill();}}
function cabin(c:C2,t:number,f:number,num:number){const g=gy(f);
  c.strokeStyle=STEEL;c.lineWidth=12;for(const x of[-40,40]){c.beginPath();c.moveTo(x,g-600);c.lineTo(x,g-2600);c.stroke();}
  c.fillStyle=COL.ink;c.fillRect(-396,g-612,792,640);c.fillStyle=STEEL;c.fillRect(-376,g-590,752,590);
  c.fillStyle='rgba(27,52,242,.14)';for(let i=0;i<4;i++)c.fillRect(-366+i*188,g-440,168,430);c.fillStyle=COL.ink;c.fillRect(-376,g-215,752,14);
  c.fillStyle=COL.coral;c.fillRect(-376,g-14,752,14);
  // display everybody stares at
  const mv=(t>DOWN0&&t<DOWN1)||(t>DOWN2&&t<DOWN3);c.fillStyle=COL.ink;c.fillRect(-150,g-592,300,132);if(t<q.WIDE){bars(c,0,g-475,100,sig(t));}else{c.fillStyle=COL.coral;c.font='118px Anton';c.textAlign='center';c.textBaseline='middle';c.fillText(''+num,-52,g-520);
  c.save();c.translate(70,g-526+(mv?((t*60)%30)-15:0));c.fillStyle=COL.yellow;c.beginPath();c.moveTo(-34,-14);c.lineTo(34,-14);c.lineTo(0,32);c.closePath();c.fill();c.fillRect(-12,-38,24,28);c.restore();}
  // button panel
  box(c,-352,g-400,64,150,COL.cream,7);c.fillStyle=t>q.f1[0]&&t<END?COL.coral:COL.ink;c.beginPath();c.moveTo(-320,g-385);c.lineTo(-300,g-350);c.lineTo(-340,g-350);c.closePath();c.fill();c.fillStyle=COL.yellow;c.beginPath();c.moveTo(-320,g-270);c.lineTo(-300,g-305);c.lineTo(-340,g-305);c.closePath();c.fill();
}
function doorDraw(c:C2,t:number,f:number){const g=gy(f),o=door(t),h=590*(1-o);c.fillStyle=COL.ink;c.fillRect(368,g-600,40,h+10);c.save();c.beginPath();c.rect(376,g-592,24,h);c.clip();c.fillStyle=COL.yellow;c.fillRect(376,g-592,24,h);c.fillStyle=COL.ink;for(let i=-1;i<14;i++){c.beginPath();const y=g-592+h-i*56;c.moveTo(376,y);c.lineTo(400,y-24);c.lineTo(400,y-50);c.lineTo(376,y-26);c.fill();}c.restore();}
// ---------- people
type A={x:number,g:number,p:Pose,dir:number,face:any,rot?:number,air?:number,hide?:boolean,carry?:boolean};
const L6=gy(6),L5=gy(5),L4=gy(4);
const X6=940,X5=1040,X4=1010,CH=40,NA=-215,TR=155;
const carryRun=(ph:number):Pose=>{const r=run(ph);return [...N.carry.slice(0,6),...r.slice(6)].map((v,i)=>i===0?10:v);};
const SPOT:[number,number,number][]=[[NA+70,CH,1],[CH+185,CH,-1],[NA+70,CH,1],[CH+170,CH,-1]];
function thief(t:number):A{
  const a:A={x:CH,g:gy(lift(t)),p:P.stand,dir:-1,face:'grin'};
  if(t<q.WIDE)return {...a,x:175,p:mix(P.laugh,Q.point,.5+.5*Math.sin(t*7)),face:'laugh',air:Math.abs(Math.sin(t*11))*14};
  if(t<q.Z1+.12){const s=t-q.CHASE;const k=cl((s-.15)/(q.Z1-q.CHASE-.05));return {...a,g:L6,dir:1,x:lerp(600,X6,k),p:carryRun(s*17),face:'grin',carry:true,air:Math.abs(Math.sin(s*17))*8};}
  const u1=t-q.H1,u2=t-q.H2;
  const thrown=(u:number,x0:number,g0:number,x1:number,g1:number,up:number):A=>{ // over the edge, down the stairs, back in from the right
    if(u<.1)return {...a,g:g0,x:x0+u*60,dir:1,p:P.flung,face:'dizzy',rot:.15};
    if(u<.42){const k=(u-.1)/.32;return {...a,g:g0,x:lerp(x0,1560,k),dir:1,p:P.flung,rot:k*5,air:Math.sin(k*2.4)*170,face:'dizzy'};}
    if(u<.92){const k=cl((u-.42)/.45);return {...a,g:g1,x:lerp(1540,x1,eo(k)),p:mix(P.flung,P.lie,k),rot:-(1-k)*9-Math.PI/2*k,air:Math.abs(Math.sin(k*8))*70*(1-k),face:'dizzy'};}
    const j=cl((u-.92)/up);return {...a,g:g1,x:x1,p:mix(P.lie,N.carry,io(j)),rot:-(1-io(j))*Math.PI/2,face:j<1?'dizzy':'scared',carry:true};};
  if(u1<.1)return {...a,g:L6,x:X6+(u1>0?u1*60:0),dir:u1>0?1:-1,p:u1>0?P.flung:mix(N.carry,P.tremble,0),face:u1>0?'dizzy':'scared',carry:u1<0,rot:u1>0?.12:0};
  if(u2<0){const r=thrown(u1,X6,L6,X5,L5,.22);return r;}
  if(t<q.Z3+.1){const r=thrown(u2,X5,L5,X4,L4,.25);if(u2>1.2){r.p=[...N.carry];r.p[1]=Math.sin(t*9)*24;}return r;}
  if(t<q.MISS+.18){const d=eo((t-q.MISS+.16)/.12),p=mix(N.carry,P.duck,d);p[2]=lerp(158,120,d);p[3]=lerp(176,150,d);return {...a,g:L4,x:X4,dir:t<q.MISS-.2?1:-1,p,face:'scared',carry:true};}
  if(t<q.c1[0]+.1){const k=cl((t-q.MISS-.18)/.5);return {...a,g:L4,x:lerp(X4,CH,k),p:k<1?carryRun(t*30):N.carry,face:'scared',carry:true};}
  if(t<q.DROP+.6){const d=cl((t-q.c1[0]-.1)/.3);const p=mix(N.carry,P.tremble,d);p[1]=t>q.DROP?-10:6;return {...a,p,face:'scared',x:CH+Math.sin(t*55)*3*(1-cl((t-q.DROP)*3))};}
  if(t<q.c2[1]+.1){const k=eo((t-q.DROP-.6)/.25),p=mix(P.tremble,t>q.c2[0]?Q.point:P.laugh,k);if(t>q.c2[0]){p[2]=70+Math.sin(t*13)*22;p[3]=120+Math.sin(t*13)*26;p[1]=Math.sin(t*6)*6;}return {...a,p,face:t<q.c2[0]?'laugh':'grin',air:t<q.c2[0]?Math.abs(Math.sin(t*13))*10:0};}
  if(t<q.ARR+.45){const s=t-q.c2[1]-.1,z=t-q.ARR;const p=keys(s,[[0,P.guard],[.22,P.wind],[.42,P.wind],[.52,mix(P.wind,P.punch,.72)]]);return {...a,x:CH-20*cl(s*2)+(s<.42?Math.sin(t*50)*3:0),p,face:z>0?'what':'fierce'};}
  const quiet=(o:Partial<A>={}):A=>{const p=[...N.look];p[1]+=Math.sin(t*2.2)*3;return {...a,x:CH-20,dir:1,p,face:'shut',...o};};
  if(t<q.d3[0]){const k=eo((t-q.ARR-.45)/.2);let p=mix(mix(P.wind,P.punch,.72),[...N.wave.slice(0,2),130,190,...N.wave.slice(4)],k);
    if(k<1)return {...a,x:CH-20,p,dir:-1,face:'grin'};
    if(t<q.d2[0]){p=[...N.wave];p[2]=130;p[3]=196+Math.sin(t*20)*8;return {...a,x:CH-20,dir:1,p,face:'grin'};}
    if(t<q.d2[1]){p=mix(P.stand,N.bow,Math.sin(cl((t-q.d2[0])/(q.d2[1]-q.d2[0]))*Math.PI));return {...a,x:CH-20,dir:1,p,face:'grin'};}
    const w=t-q.d2[1]-.62;if(w>0&&w<.55){const j=Math.sin(cl(w/.55)*Math.PI);return {...a,x:CH-20,dir:-1,p:mix(N.look,P.guard,cl(j*1.6)),face:'fierce'};}
    return quiet({face:'grin'});}
  if(t<q.e2[0]+.1){const k=eo((t-q.e1[0]+.1)/.3),p=mix(N.look,N.show,k);p[1]+=talk('e1',t)?Math.sin(t*14)*5:0;if(t>q.OPEN){const o=eo((t-q.OPEN)/.2);p[2]=lerp(64,128,o);p[3]=lerp(58,128,o);p[0]=lerp(22,-6,o);}return {...a,x:CH-20,dir:1,p,face:t>q.OPEN?'laugh':'grin'};}
  if(t<F[0]){const k=eo((t-q.e2[0]-.1)/.2);return {...a,x:CH-20,dir:-1,p:mix(N.show,P.tremble,k),face:'scared',air:Math.sin(cl((t-q.e2[0]-.1)/.25)*Math.PI)*30};}
  if(t<q.GR){let i=0;while(i<3&&t>=F[i+1])i++;const u=t-F[i],s=SPOT[i][2],o=Math.exp(-u*6);if(i<3)return {...a,x:CH+s*eo(u/.2)*45,dir:-s,p:mix(P.limp,P.flung,cl(o*1.6)),rot:s*o*.35,air:i===2?0:o*30,face:'dizzy'};
    const k=cl((u-.1)/.4);return {...a,x:lerp(CH,-60,k),dir:1,p:mix(P.flung,P.limp,k),rot:-k*Math.PI*2,air:Math.sin(k*Math.PI)*110,face:'dizzy'};}
  if(t<q.f1[0]-.1){const p=[...P.limp];p[0]+=Math.sin(t*9)*8;return {...a,x:-60,dir:1,p,face:'dizzy'};}
  if(t<q.PUSH){const k=eo((t-q.f1[0]+.1)/.25);const w=t>q.f1[0]+.25&&t<q.f2[0]?1:0;const p=mix(P.tremble,N.press,w);p[3]+=w*Math.sin(t*22)*14;p[1]+=Math.sin(t*5)*8;return {...a,x:-60-k*50+Math.sin(t*60)*3,dir:w?-1:1,p,face:'scared'};}
  {const k=eo((t-q.PUSH-.05)/.4);return {...a,x:lerp(-110,500,k),g:0,dir:1,p:k<.95?mix(P.tremble,P.flung,.7):P.tremble,rot:k<.95?-.25:0,face:'scared',air:Math.sin(k*Math.PI)*40};}
}
/** where Nari is. s = sparkle of a failed jump */
function hero(t:number):A{
  const a:A={x:NA,g:gy(lift(t)),p:P.guard,dir:1,face:'fierce'};
  const fail=(u:number,b:Pose):Pose=>keys(u,[[-.35,b],[-.12,P.duck],[0,N.zap],[.2,N.zap],[.45,b]]);
  if(t<q.WIDE){const p=t<.8?fail(t-.42,N.zap):fail(t-1.35,P.stand);return {...a,x:-165,p,face:t<.42?'fierce':'what',air:Math.max(0,Math.sin(cl((t-.42)/.3)*Math.PI)*40)+Math.max(0,Math.sin(cl((t-1.35)/.3)*Math.PI)*40)};}
  if(t<q.CHASE)return {...a,hide:true};
  if(t<q.Z1)return {...a,hide:true};
  if(t<q.Z2){const u=t-q.H1;if(u>.55)return {...a,hide:true};const p=u<-.42?[...N.wave]:kick(u);if(u<-.42)p[3]=164+Math.sin(t*26)*26;return {...a,g:L6,x:X6-205,p,face:'grin'};}
  if(t<q.Z3){const u=t-q.H2;if(u>.55)return {...a,hide:true};const near=u>-.36;const p=near?punch(u):[...N.wave];if(!near)p[3]=164+Math.sin(t*26)*26;return {...a,g:L5,x:near?X5-205:X5-330,p,face:'grin'};}
  if(t<q.Z4){const u=t-q.MISS,near=u>-.4;const p=near?kick(u):[...N.wave];if(!near)p[3]=164+Math.sin(t*26)*26;return {...a,g:L4,x:near?X4+175:X4+225,dir:-1,p,face:u>.12?'what':'grin',hide:u>.55};}
  if(t<q.TRY[0]-.4){const p=mix(P.guard,N.press,eo((t-q.c1[0])/.2)*(1-eo((t-q.DROP)/.25)));return {...a,p,face:t>q.DROP+.4?'what':'grin'};}
  if(t<q.c2[1]+.05){const i=t<q.c2[0]+.3?0:1,u=t-q.TRY[i];const p=fail(u,i?N.reach:P.guard);return {...a,p,face:u>0?'what':'fierce',air:Math.sin(cl(u/.3)*Math.PI)*46};}
  if(t<q.ARR+.45){return {...a,x:NA-15*eo((t-q.c2[1])/.3),p:mix(N.reach,P.tremble,eo((t-q.c2[1])/.2)),face:'scared'};}
  if(t<q.RISE+.35){const w=t-q.d2[1]-.62;const p=[...N.look];p[1]+=Math.sin(t*2.5+1)*3;let face='shut',dir=1;const k=eo((t-q.ARR-.45)/.2);
    if(t<q.d2[1]+.2)return {...a,p:mix(P.tremble,P.stand,k),face:'grin'};
    if(w<-.05||(w>.75&&t<q.d3[0]+.2))return {...a,p:mix(N.look,N.reach,eo((t-q.d2[1]-.2)/.2)),face:'what'};
    if(w<.55&&w>=-.05)return {...a,p:mix(N.reach,P.guard,eo((w+.05)/.15)),face:'fierce'};
    if(t>q.RISE)face='what';return {...a,p,dir,face};}
  if(t<F[0]-.2){const p=t<q.e2[0]-.05?[...P.proud]:[...N.wave];if(t>=q.e2[0]-.05)p[3]=164+Math.sin(t*22)*24;return {...a,p,face:'grin',air:Math.sin(cl((t-q.RISE-.35)/.3)*Math.PI)*40};}
  if(t<F[3]+.24){let i=0;while(i<3&&t>=F[i+1]-.15)i++;const u=t-F[i],[x,,d]=SPOT[i];const m=[punch,kick,kick,uppercut][i];return {...a,x:i===3?CH+140:x-(i===0?35:35),dir:d,p:m(u<0?Math.max(-.17,u):u),face:'fierce'};}
  if(t<q.GR+.12)return {...a,hide:true};
  {const p=[...N.wave];p[3]=164+Math.sin(t*20)*24;return {...a,g:0,x:895,dir:-1,p,face:'grin'};}
}
function trunkAt(t:number){ // {x,y,rot,open} or null when it is in his hands
  const fl=(u:number,x0:number,g0:number,x1:number,g1:number)=>{if(u<.42){const k=cl((u-.05)/.37);return {x:lerp(x0,1620,k),y:g0-470-Math.sin(k*2.6)*60+k*120,rot:k*4,open:0};}const k=cl((u-.42)/.5);return {x:lerp(1600,x1,eo(k)),y:g1-Math.abs(Math.cos(k*7))*220*(1-k)-(k>=1?0:0),rot:(1-k)*6,open:0};};
  if(t>=q.H1&&t<q.H1+.95)return fl(t-q.H1,X6,L6,X5-20,L5);if(t>=q.H2&&t<q.H2+.95)return fl(t-q.H2,X5,L5,X4-20,L4);
  if(t<q.c1[0]+.1)return null;const g=gy(lift(t));
  if(t<q.GR-.35){const k=cl((t-q.c1[0]-.1)/.3);return {x:lerp(CH,TR,k),y:lerp(g-470,g,k*k),rot:0,open:back((t-q.OPEN)/.25)*(t>q.OPEN?1:0)};}
  if(t<q.GR+.12)return null;return {x:1005,y:4,rot:0,open:1};
}
const routers=(t:number,big:number)=>(c:C2)=>{for(let i=0;i<5;i++){const k=back((t-q.OPEN-.06*i)/.3);if(k<=0)continue;const a=(i-2)*.36;c.save();c.translate(Math.sin(a)*200*k*big,-70-Math.cos(a)*150*k*big+(i%2?-52*k*big:0)+Math.sin(t*5+i)*5);c.rotate(a*.6);c.scale(.78*big,.78*big);router(c,t,i);c.restore();}};
const shade=(c:C2,x:number,g:number,w=90)=>{c.fillStyle='rgba(11,15,46,.3)';c.beginPath();c.ellipse(x,g+4,w,11,0,0,7);c.fill();};
function people(c:C2,t:number){
  const g=gy(lift(t));const h=thief(t),n=hero(t),tr=trunkAt(t),lit=sig(t);
  const drawN=()=>{if(n.hide)return;shade(c,n.x,n.g);figure(c,n.x,n.g,1,n.dir,n.p,nari(t,lit,{face:n.face,rot:n.rot,air:n.air}));};
  const drawT=()=>{if(t<q.CHASE&&t>q.WIDE)return;shade(c,h.x,h.g,h.rot?130:90);const by:any=t<q.WIDE?undefined:h.carry?(k:C2)=>{k.translate(6,-14);trunk(k);}:undefined;figure(c,h.x,h.g,1.02,h.dir,h.p,chor({face:h.face,rot:h.rot,air:h.air,held:by}));};
  // crowd on the ground floor
  if(t>q.GR-.4){const cr:[number,number,number,string,string|null][]=[[785,1.06,2,COL.deep,null],[600,1,0,COL.blue,COL.coral],[695,.66,1,COL.coral,COL.yellow]];
    
    for(const [x,s,i,sh,cp] of cr){const p=[...N.press];p[2]=122+Math.sin(t*11+i*2)*16;p[3]=150+Math.sin(t*11+i*2)*16;p[4]=-60;p[5]=-150;const step=eo((t-q.PUSH-.3)/.4)*20;figure(c,x-step,0,s,-1,p,neighbour(sh,cp,{face:'fierce',air:Math.abs(Math.sin(t*8+i))*10}));}
  }
  const heroFront=t>F[0]-.2&&t<q.GR;
  if(t>q.ARR){const w=eo((t-q.ARR-.12)/(q.d1[0]+.35-q.ARR)),x0=lerp(720,290,cl((t-q.ARR-.12)/.62));const fl=gy(3),inn=t<DOWN2?fl:g;
    const moving=t<q.ARR+.74,pt=t>q.f2[0]&&t<END?1:0,pu=eo((t-q.PUSH)/.1)*(1-eo((t-q.PUSH-.4)/.2));
    const ax=t>q.GR+.15?lerp(300,215,eo((t-q.GR-.15)/.3)):moving?x0:300;
    const hd=t<q.d2[1]?4:t<q.d3[0]-.1?-22:t<q.OPEN?14:-2;
    const d=t>q.f2[0]+.35&&t<q.PUSH-.12?1:-1;
    if(!(moving&&x0>400&&t<q.ARR))aunty(c,ax-(pu*80),inn,1,d,{t,walk:moving?t*13:undefined,head:hd,talk:talk('d1',t)||talk('d3',t)||talk('f2',t),arm:t>q.d3[0]-.1&&t<q.OPEN?62:pt?(d>0?92:lerp(60,95,pu)):t>q.OPEN&&t<q.GR?120:18,face:t>q.OPEN&&t<q.f1[0]?'what':'calm'});}
  if(tr&&t>q.OPEN)0;
  if(heroFront){drawT();drawN();}else{drawN();drawT();}
  if(tr){c.save();c.translate(tr.x,tr.y);if(tr.rot){c.translate(0,-48);c.rotate(tr.rot);c.translate(0,48);}trunk(c,cl(tr.open),routers(t,t>q.GR?.6:t>F[0]-.2?.66:.84));c.restore();}
}
// ---------- the five jumps of the wide shot: x, floor
const HOPS:[number,number,Pose][]=[[680,6,N.wave],[1150,4,P.kick],[600,3,P.proud],[1080,5,P.punch],[850,6,N.wave]];
function hops(c:C2,t:number){
  for(let i=0;i<5;i++){const [x,f,p]=HOPS[i],s=1.24,a=q.HOP[i],b=q.HOP[i+1]??q.CHASE;
    if(i<4&&t>q.HOP[i+1]-.02){const u=t-q.HOP[i+1],[x2,f2]=HOPS[i+1];if(u<.4){c.save();c.globalAlpha=1-u/.4;c.lineCap='round';for(const [w,cc] of [[46,COL.ink],[24,COL.yellow]] as [number,string][]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();c.moveTo(x,gy(f)-250);for(let j=1;j<6;j++)c.lineTo(lerp(x,x2,j/6)+(j%2?90:-90),lerp(gy(f),gy(f2),j/6)-250);c.lineTo(x2,gy(f2)-250);c.stroke();}c.restore();}}
    if(t>=a&&t<b){const pp=[...p];pp[3]+=p===N.wave?Math.sin(t*22)*24:0;c.save();figure(c,x,gy(f),s,i%2?-1:1,pp,nari(t,5,{face:i%2?'fierce':'grin',air:Math.sin(cl((t-a)/.3)*Math.PI)*40}));c.restore();}
    zapFx(c,x,gy(f),t-a,1.7);}
}
const boom=(c:C2,u:number,w:string,x:number,y:number,s:number,f:string,rot:number,life=.6)=>{if(u>=0&&u<life)tag(c,w,x,y,s,f,f===COL.coral||f===COL.blue?COL.cream:COL.ink,rot,(u<.12?1.5-.5*u/.12:1)*(u>life-.12?(life-u)/.12:1));};
const puff=(c:C2,x:number,g:number,u:number)=>{if(u<0||u>.75)return;const k=u/.75;c.globalAlpha=1-k;for(let i=0;i<9;i++){c.fillStyle=i%2?COL.ink:COL.cream;c.beginPath();c.arc(x+(rnd(i,1)-.5)*190,g-40-k*(120+rnd(i,2)*220),12+k*32,0,7);c.fill();}c.globalAlpha=1;};
function fx(c:C2,t:number){const g=gy(lift(t));
  for(const [x,gg,z] of [[X6-205,L6,q.Z1],[X6-205,L6,q.H1+.55],[X5-330,L5,q.Z2],[X5-205,L5,q.H2-.36],[X5-205,L5,q.H2+.55],[X4+225,L4,q.Z3],[X4+175,L4,q.MISS+.55],[NA,L4,q.Z4],[895,0,q.GR+.12]])zapFx(c,x,gg,t-z);
  F.forEach((f,i)=>zapFx(c,i===3?CH+140:SPOT[i][0]-35,g,t-f+.15,.9));zapFx(c,CH+140,g,t-F[3]-.24);
  burst(c,X6-10,L6-220,t-q.H1,190,COL.yellow);boom(c,t-q.H1,'DHAAAD!',840,L6-520,120,COL.yellow,-6,.55);
  burst(c,X5-20,L5-280,t-q.H2,200,COL.cream);boom(c,t-q.H2,'PHATAAK!',850,L5-520,116,COL.coral,5,.55);
  boom(c,t-q.MISS,'WHOOSH!',1050,L4-540,110,COL.cream,-4,.5);
  if(t<q.WIDE){for(const z of[.42,1.35]){puff(c,-165,g,t-z);boom(c,t-z,'PHUSS!',0,g-80,96,COL.cream,-7,.6);}}
  for(const z of q.TRY){puff(c,NA,g,t-z);boom(c,t-z,'PHUSS!',NA-5,g-540,80,COL.cream,-7,.75);}
  F.forEach((f,i)=>burst(c,CH+SPOT[i][2]*-20,g-[290,230,240,330][i],t-f,180,i%2?COL.coral:COL.yellow));boom(c,t-F[0],'DHISHOOM!',-60,g-530,112,COL.coral,-5,.5);boom(c,t-F[3],'TADAAAK!',-20,g-530,118,COL.yellow,5,.4);
  // music notes in the silence
  if(t>q.d2[1]&&t<q.d3[0])for(let i=0;i<4;i++){const k=((t-q.d2[1])*.55+i/4)%1;c.save();c.globalAlpha=Math.min(1,k*6)*(1-k);c.translate(-260+i*150+Math.sin(t*3+i)*20,g-440-k*90);c.fillStyle=c.strokeStyle=COL.blue;c.lineWidth=9;c.beginPath();c.ellipse(0,0,17,13,-.3,0,7);c.fill();c.beginPath();c.moveTo(14,-2);c.lineTo(14,-58);c.lineTo(38,-46);c.stroke();c.restore();}
  // waves out of the open trunk
  if(t>q.OPEN&&t<q.e2[1])for(let i=0;i<4;i++){const k=((t-q.OPEN)*1.1+i/4)%1;if((t-q.OPEN)*1.1+i/4<1&&i)continue;c.globalAlpha=(1-k)*.9;c.strokeStyle=COL.yellow;c.lineWidth=16;c.beginPath();c.arc(TR,g-150,90+k*430,Math.PI*1.08,Math.PI*1.92);c.stroke();c.globalAlpha=1;}
  // sweat of the thief at the end
  if(t>q.f1[0]&&t<q.PUSH)for(let i=0;i<3;i++){const k=(t*1.8+i/3)%1;c.globalAlpha=1-k;c.fillStyle=COL.blue;c.beginPath();c.arc(-110+(i-1)*58,g-440-k*50,10,0,7);c.fill();c.globalAlpha=1;}
}
// ---------- camera: time, look-at x, floor, zoom. Ground stays at y 385 on the screen
const LX=[q.H1+.14,q.H1+.5,q.H2+.14,q.H2+.5];
const K:number[][]=[[0,5,4,1.3],[q.WIDE-.02,5,4,1.36],[q.WIDE,490,3.12,.42],[q.CHASE-.02,490,3.12,.42],[q.CHASE,CX-60,6,1.08],[q.Z1,CX,6,1.08],[LX[0],CX,6,1.08],[LX[1],CX,5,1.08],[LX[2],CX,5,1.08],[LX[3],CX,4,1.08],[q.MISS+.18,CX,4,1.08],[q.MISS+.62,10,4,1.1]];
const K2:number[][]=[[q.DROP,10,1.1],[q.TRY[0],-30,1.16],[q.c2[1],-10,1.14],[q.ARR-.25,0,1.1],[q.ARR+.05,140,.95],[q.d1[1]-.1,140,.95],[q.d2[1]-.2,10,1.08],[q.d3[0],10,1.14],[q.OPEN,30,1.14],[q.e2[0]-.1,30,1.14],[q.e2[0]+.15,0,1.1],[q.GR-.1,0,1.1],[q.GR+.3,365,.72],[q.f1[0],365,.72],[q.f1[0]+.3,330,.74],[END,390,.76]];
const seg=(k:number[][],t:number)=>{let i=0;while(i<k.length-1&&t>=k[i+1][0])i++;const a=k[i],b=k[Math.min(i+1,k.length-1)],p=b[0]>a[0]?io((t-a[0])/(b[0]-a[0])):0;return a.slice(1).map((v,j)=>lerp(v,b[j+1],p));};
const cam=(t:number)=>{if(t<q.DROP)return seg(K,t);const [x,z]=seg(K2,t);return [x,lift(t),z];};
function hud(c:C2,t:number){
  const lit=sig(t);
  if(t<q.WIDE){const p=1+.05*Math.max(0,1-t/.25);tag(c,'ISKO HARANA HAI?',0,-680,112,COL.yellow,COL.ink,-2,p);tag(c,'LIFT MEIN BULAO!',0,-532,112,COL.coral,COL.cream,2,1+.03*Math.sin(t*9));if(lit<=0)tag(c,'ZERO SIGNAL',20,-190,58,COL.cream,COL.ink,-3,back((t-1.1)/.2));return;}
  if(t<q.CHASE){tag(c,'NETWORK NARI',0,-680,128,COL.yellow,COL.ink,-2,back((t-q.WIDE)/.22));return;}
  const pop=1+.18*Math.max(0,Math.sin(cl((t-q.DROP-.75)/.3)*Math.PI))+.18*Math.max(0,Math.sin(cl((t-q.RISE-.65)/.3)*Math.PI));
  c.save();c.translate(0,-610);c.scale(pop,pop);const low=lit<1,j=low&&t<q.ARR?Math.sin(t*50)*3*cl(1-(t-q.DROP-.8)*2):0;c.translate(j,0);
  box(c,-330,-92,660,172,low?COL.coral:COL.ink,10);bars(c,-205,58,130,lit,COL.yellow,low?'rgba(11,15,46,.45)':'rgba(255,243,220,.25)');
  c.fillStyle=COL.cream;c.textAlign='left';c.textBaseline='middle';c.font='50px Anton';c.fillText('NARI KA SIGNAL',-95,-44);c.fillStyle=low?COL.cream:COL.yellow;c.font='94px Anton';c.fillText(low?'ZERO':lit>=5?'FULL':'...',-95,30);c.restore();
  if(t>q.CHASE&&t<q.Z1)tag(c,'CHOR',0,-425,84,COL.coral,COL.cream,-3,back((t-q.CHASE-.15)/.2)*(1-cl((t-q.Z1+.12)/.12)));
  if(t>q.PUSH+.3)tag(c,'WIFI WAPAS DO!',0,-425,100,COL.coral,COL.cream,2,(t-q.PUSH-.3<.12?1.5-.5*(t-q.PUSH-.3)/.12:1+.03*Math.sin(t*14)));else if(t>q.GR)tag(c,'GROUND FLOOR',0,-425,96,COL.yellow,COL.ink,-2,back((t-q.GR)/.2));
}
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.blue);
  view.add(<Draw fn={c=>{const t=time(),[cx,f,z]=cam(t),[sx,sy]=shake(t,[...q.H,q.H1+.8,q.H2+.8,q.GR],22),wide=t>=q.WIDE&&t<q.CHASE;
    sky(c,t);const oy=wide?470:385;
    c.save();c.translate(sx,sy);c.translate(0,oy);c.scale(z,z);c.translate(-cx,-gy(f));
    if(gy(0)-gy(f)<1400/z){c.fillStyle=COL.deep;c.fillRect(-3000,8,6000,2600);}
    building(c,t,wide?0:Math.floor(f)-2,wide?6:Math.ceil(f)+2);
    if(gy(0)-gy(f)<1400/z){c.fillStyle=COL.deep;c.fillRect(-3000,20,6000,2600);c.fillStyle=COL.ink;c.fillRect(-3000,14,6000,12);c.fillRect(-3000,330,6000,700);c.fillStyle=COL.yellow;for(let i=0;i<14;i++)c.fillRect(-900+i*210,520,120,22);}
    const L=lift(t);cabin(c,t,L,Math.round(L));
    if(wide){doorDraw(c,t,L);hops(c,t);}
    else{people(c,t);doorDraw(c,t,L);fx(c,t);}
    c.restore();hud(c,t);
  }}/>);
  const caps=captions(view,CAP,q,END,535);
  yield* all(time(END,END,linear),caps());
});
