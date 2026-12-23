import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {P,N,G,Pose,mix,keys,run,fighter,figure,gyaani,chor,neighbour,hammerGoon,ice,shards,advice,flake,burst,shake,tag,zzz,ICE} from './moves';
type C2=CanvasRenderingContext2D;
const q=CU as any,END=q.end;
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const talk=(id:string,t:number)=>t>q[id][0]&&t<q[id][1];
const CAP:Cap[]=[
 ['a1',0,'YE *MUKKA*'],['a1',.38,'NAAK SE *1 INCH* PEHLE'],['a1',.76,'*RUK* GAYA!'],
 ['b1',0,'BETA, *MUKKE* SE PEHLE'],['b1',.52,'*STRETCHING* KIYA KARO!'],
 ['a2',0,'*UNCLE GYAANI* KI SALAAH'],['a2',.5,'BANDE KO WAHIN *JAMA* DETI HAI'],
 ['b2',0,'*KHAALI PET*'],['b2',.4,'LAAT NAHI MAARTE, BETA!'],
 ['a3',0,'AUR *SOMWAAR* AATE HI'],['a3',.45,'SOMWAAR SINGH KI *TAAQAT GAAYAB!*'],
 ['b3',0,'ITNA *OONCHA* MAT KOODO'],['b3',.55,'*GHUTNE* JAAYENGE!'],
 ['c1',0,'AUR *AAKHRI* SALAAH, BETA'],['c1',.5,'JO KARNA HAI, *ABHI* KARO!'],
 ['c2',0,'PEHLI BAAR'],['c2',.36,'*KAAM KI* SALAAH DI!'],
 ['d1',0,'KAISA LAGA, *UNCLE?*'],
 ['d2',0,'*SOMWAAR* AA GAYA!'],['d2',.55,'AB *TU* GAYA!'],
 ['e1',0,'BETA, *KARWAT* LEKE SOYA KARO!'],['e2',0,'ARE! YE *KYUN* BOLA MAINE?!'],
];
const S=1.5,SG=1.3,HX=-212,GX=206;           // ground is y 0 of the world
const UX=290;                                   // uncle steps back here for the last advice
const JX=-150,UP=190;                         // where he hangs in the air
// ---------- hero
type H={x:number,p:Pose,air?:number,rot?:number,power?:number,face?:any,speed?:number};
const tr=(p:Pose,t:number,a=3)=>p.map((v,i)=>v+Math.sin(t*60+i*2)*a);
function hero(t:number):H{
  const a:H={x:HX,p:G.upPunch,face:'fierce',power:1};
  if(t<q.B1)return a;
  if(t<q.K){const u=t-q.B1,w=q.K-t;
    if(w<.3){const k=eo((.3-w)/.3);return {...a,x:lerp(-345,-232,k),p:mix(P.kickWind,G.iceKick,k),air:Math.sin(k*3.14)*40,speed:1};}
    const k=eo(u/.35);return {...a,x:lerp(HX,-345,k)-(u>.35?Math.sin((u-.35)*4.5)*22:0),p:u<.4?mix(P.upper,P.guard,cl(u/.4)):tr(mix(P.guard,P.kickWind,eo((u-.4)/.4)),t,3),air:u<.35?Math.sin(cl(u/.35)*3.14)*70:Math.abs(Math.sin((u-.35)*9))*34};}
  if(t<q.B2)return {...a,x:-232,p:G.iceKick};
  if(t<q.J){const u=t-q.B2,w=q.J-t,L=1.05;
    if(w<L){const k=1-w/L;return {...a,x:lerp(-330,JX,k),air:UP*eo(k),p:mix(P.duck,P.smash,eo(k*1.5)),speed:1};}
    const k=eo(u/.35);return {...a,x:lerp(-232,-330,k),p:u<.35?mix(P.upper,P.guard,k):tr(mix(P.guard,P.duck,eo((u-.35)/.3)),t,2),air:Math.sin(cl(u/.35)*3.14)*60};}
  if(t<q.B3){const f=cl((t-q.FALL)/.24);return {...a,x:JX,p:P.smash,air:UP*(1-f*f)+(t<q.FALL?Math.sin(t*4)*8:0),face:t>q.FALL+.2&&t<q.c1[1]-.5?'fierce':'fierce'};}
  if(t<q.HIT+.34){const u=t-q.HIT,b=eo((t-q.B3)/.3);
    const wind=tr(mix(P.wind,G.upPunch,0),t,2+3*cl(1+u));const p=u<-.1?mix(P.smash,wind,b):mix(P.wind,G.upPunch,cl((u+.1)/.1));
    return {...a,x:u<-.1?lerp(JX,-275,b):lerp(-275,-112,eo((u+.1)/.1)),p,speed:u>-.1?1:0,face:u<-.3?'laugh':'fierce'};}
  if(t<q.MID){const k=eo((t-q.HIT-.34)/.3);const p=mix(G.upPunch,P.proud,k);if(talk('d1',t)){p[2]=lerp(48,140,eo((t-q.d1[0])/.2));p[3]=lerp(168,60,eo((t-q.d1[0])/.2));}return {...a,x:lerp(-112,-320,k),p,face:'laugh'};}
  const u=t-q.MID,pw=1-cl(u/.9);
  if(t<q.TOP){const k=eo(u/.8);const p=mix(P.proud,P.droop,k);p[0]+=Math.sin(u*3.2)*9*k;p[1]+=Math.sin(u*3.2+1)*8*k;return {x:-330+Math.sin(u*3.2)*12*k,p,power:pw,face:u<.3?'what':u<1?'limp':'sleep'};}
  const f=cl((t-q.TOP)/(q.LAND-q.TOP)),r=f*f*Math.PI/2;
  return {x:lerp(-330,-90,Math.sin(r)),p:mix(P.droop,P.lie,cl(f*2)),rot:r,air:74*Math.sin(r)+(f>=1?Math.max(0,Math.sin((t-q.LAND)*14))*22*Math.exp(-(t-q.LAND)*6):0),power:0,face:'sleep'};
}
// ---------- uncle
type U={x:number,y?:number,s?:number,p:Pose,dir?:number,face?:any,rot?:number,air?:number,held?:boolean,heldA?:number};
const mouth=(t:number)=>Math.sin(t*22)>-.1?'laugh':'grin';
function uncle(t:number):U{
  const a:U={x:GX,p:[...G.advise],face:'grin',held:true};const wag=(p:Pose,k=14)=>{p[3]+=Math.sin(t*15)*k;p[1]+=Math.sin(t*7.5)*4;return p;};
  if(t<q.b1[0])return {...a,p:wag([...G.low],7),face:mouth(t)};
  if(t<q.b1[1]+.1){const p=wag([...G.low]),st=cl((t-lerp(q.b1[0],q.b1[1],.45))/.15);return {...a,p:mix(p,mix(G.stretchL,G.stretchR,.5+.5*Math.sin(t*9)),st),face:mouth(t),held:st<.5};}
  if(t<q.b2[0])return {...a,p:mix(G.shrug,P.laugh,.5+.5*Math.sin(t*9)),face:t>q.B1-.1?'what':'laugh',held:false};
  if(t<q.b2[1]+.05)return {...a,p:wag([...G.advise]),face:mouth(t)};
  if(t<q.B2)return {...a,p:mix(P.laugh,P.proud,.5+.5*Math.sin(t*8)),face:'laugh',held:false};
  if(t<q.b3[0])return {...a,face:'what'};
  if(t<q.FALL+.25){const p=wag([...G.advise]);p[1]-=24*eo((t-q.b3[0]-.5)/.4);return {...a,p,face:talk('b3',t)?mouth(t):'grin'};}
  if(t<q.c1[1]+.05){const k=eo((t-q.FALL-.25)/.25);return {...a,x:lerp(GX,UX,k),p:wag(mix(G.advise,G.lean,k)),face:mouth(t)};}
  if(t<q.B3)return {...a,x:UX,p:mix(G.lean,G.shrug,eo((t-q.c1[1])/.25)),face:t>q.c1[1]+.3?'what':'shut',held:false};
  if(t<q.HIT){return {...a,x:UX+Math.sin(t*70)*4,p:mix(G.shrug,P.tremble,eo((t-q.B3)/.2)),face:'scared',held:false};}
  const u=t-q.HIT;
  if(u<.1)return {...a,x:UX+14,p:P.flung,face:'dizzy',rot:.25,held:false};
  if(u<.5){const k=(u-.1)/.4;return {...a,x:lerp(UX,640,k),air:1500*k,s:lerp(SG,.8,k),p:P.flung,rot:.25+k*8,face:'dizzy',held:false};}
  if(u<.85)return {...a,x:9999};
  if(u<2.2){const k=(u-.85)/1.35;return {...a,x:lerp(640,-640,k),air:560+Math.sin(k*3.14)*130,s:.42,p:P.flung,rot:-u*7,face:'dizzy',held:false};}
  if(t<q.THUD){const k=cl((u-2.3)/.3);return {...a,x:150,air:1500*(1-k*k)+(u<2.3?900:0),p:P.flung,rot:1.2+k*.37,face:'scared',held:false};}
  if(t<q.MID+.08){const k=t-q.THUD;return {...a,x:150,p:P.lie,rot:Math.PI/2,air:Math.abs(Math.sin(k*14))*46*Math.exp(-k*7),face:'dizzy',held:false};}
  if(t<q.TOP+.12){const k=eo((t-q.MID-.08)/.25),w=.5+.5*Math.sin(t*10);let p=mix(P.lie,mix(P.laugh,N.zap,w),k),h=false;if(t>lerp(q.d2[0],q.d2[1],.55)){p=[...P.laugh];p[2]=84+Math.sin(t*20)*8;p[3]=88;}if(t>q.d2[1]+.05)p=mix(P.laugh,P.proud,w);
    return {...a,x:150,p,rot:(1-k)*Math.PI/2,air:Math.abs(Math.sin(t*9))*36*k,face:'laugh',held:h};}
  if(t<q.LAND){const k=cl((t-q.LAND+.12)/.12);return {...a,x:lerp(150,95,k),p:mix(P.tremble,P.lie,k),rot:k*Math.PI/2,face:'scared',held:false};}
  {const p=[...G.pinned];const e=t>q.ICE;const w=e?Math.sin(t*26)*34:talk('e1',t)?Math.sin(t*15)*12:Math.sin(t*16)*22;p[2]=104+w*.3;p[3]=104+w;p[1]=12+Math.sin(t*(e?20:7))*(e?14:5);
    return {...a,x:95,p,rot:Math.PI/2,face:talk('e1',t)?mouth(t):t>q.ICE+.1?'scared':t<q.e1[0]-.3?'dizzy':'grin',held:talk('e1',t),heldA:90};}
}
// ---------- the ice blocks: x, width, height, air
function frozen(c:C2,t:number){
  const crk=(b:number)=>cl((t-b+.45)/.42);
  if(t<q.B1)ice(c,HX+38,6,520,650,1,crk(q.B1),1);
  if(t>=q.K-.02&&t<q.B2)ice(c,-213,6,644,650,eo((t-q.K)/.16),crk(q.B2),3);
  if(t>=q.J-.02&&t<q.B3){const h=hero(t);ice(c,JX+6,6-(h.air??0),470,780,eo((t-q.J)/.16),crk(q.B3),6);
    if(t<q.FALL)for(let i=0;i<5;i++){c.fillStyle=ICE;c.strokeStyle=COL.ink;c.lineWidth=8;const x=JX-170+i*88,l=(50+rnd(i)*70)*eo((t-q.J-.1)/.3),y=8-(h.air??0);c.beginPath();c.moveTo(x-20,y);c.lineTo(x,y+l);c.lineTo(x+20,y);c.stroke();c.fill();}}
  shards(c,HX+38,0,520,650,t-q.B1);shards(c,-213,0,644,650,t-q.B2);shards(c,JX,0,470,780,t-q.B3);
}
const VIC:[number,(c:C2,t:number)=>void][]=[
  [-840,(c,t)=>{figure(c,-840,0,1.35,1,P.punch.map((v,i)=>i===0?8:v),hammerGoon({face:'what'}));ice(c,-800,6,440,560,1,0,11);}],
  [-1290,(c,t)=>{figure(c,-1290,0,1.3,1,run(1.2),chor({face:'scared'}));ice(c,-1275,6,370,560,1,0,14);}],
  [-1690,(c,t)=>{const p=[...N.press];p[2]=100;p[3]=150;figure(c,-1690,0,1.25,1,p,neighbour(COL.coral,COL.ink,{face:'what'}));ice(c,-1670,6,330,540,1,0,17);}],
];
// ---------- world
const MON=(t:number)=>cl((t-q.MID)/.5);
function sky(c:C2,t:number,cx:number){
  c.fillStyle=COL.coral;c.fillRect(-540,-960,1080,1920);
  c.fillStyle='#FF7A55';c.beginPath();c.arc(150-cx*.05,60,430,0,7);c.fill();c.fillStyle='#FF9A5E';c.beginPath();c.arc(150-cx*.05,60,310,0,7);c.fill();
  const m=MON(t);if(m>0){c.save();c.beginPath();c.arc(0,-590,m*m*1800,0,7);c.clip();c.fillStyle=COL.blue;c.fillRect(-540,-960,1080,1920);c.fillStyle=COL.deep;c.beginPath();c.arc(150,60,430,0,7);c.fill();
    c.fillStyle=COL.cream;for(let i=0;i<24;i++){c.beginPath();c.arc(rnd(i,3)*1080-540,rnd(i,4)*800-400,3+2*Math.sin(t*3+i),0,7);c.fill();}c.restore();}
  // skyline
  c.save();c.translate(-cx*.25,0);for(let i=-3;i<13;i++){const w=150,h=170+rnd(i+20,5)*300,x=-760+i*w;c.fillStyle=m>.5?COL.ink:'#8E2A2E';c.fillRect(x,440-h,w-8,h+100);c.fillStyle=COL.yellow;for(let a=0;a<3;a++)for(let b=0;b<6;b++)if(rnd(i*31+a*7+b,6)>.55&&b*54<h-60)c.fillRect(x+20+a*42,440-h+26+b*54,20,28);}c.restore();
}
function roof(c:C2){c.fillStyle=COL.ink;c.fillRect(-3400,0,6800,1600);c.fillStyle=COL.cream;c.fillRect(-3400,0,6800,12);
  c.fillStyle='#1C2350';for(let r=0;r<8;r++)for(let i=-14;i<14;i++)c.fillRect(i*210+(r%2)*105,34+r*74,194,60);}
const shade=(c:C2,x:number,w:number)=>{c.fillStyle='rgba(255,243,220,.22)';c.beginPath();c.ellipse(x,14,Math.max(0,w),12,0,0,7);c.fill();};
function clock(c:C2,t:number){
  const k=back((t-q.b1[0]+.1)/.35);if(k<=0)return;const left=Math.ceil(q.MID-t),mon=left<=0,hot=left<=10&&!mon,y=lerp(-1250,-590,k),frac=1-((q.MID-t)%1+1)%1;
  c.save();c.translate(0,y);c.fillStyle=COL.ink;for(const x of[-330,330])c.fillRect(x-9,-900,18,800);
  c.beginPath();c.roundRect(-450,-160,900,310,34);c.fillStyle=COL.ink;c.fill();c.lineWidth=12;c.strokeStyle=mon?COL.yellow:hot&&frac<.5?COL.yellow:COL.cream;c.stroke();
  c.textAlign='center';c.textBaseline='middle';
  if(mon){const z=1+.08*Math.max(0,1-(t-q.MID)/.25);c.fillStyle=COL.cream;c.font='66px Anton';c.fillText('AAJ HAI',0,-106);c.save();c.translate(0,54);c.scale(z,z);c.fillStyle=COL.yellow;c.font='168px Anton';c.fillText('SOMWAAR',0,0);c.restore();}
  else{c.fillStyle=COL.cream;c.font='66px Anton';c.fillText('SOMWAAR AANE MEIN',0,-104);
    const z=1+(hot?.22:.08)*Math.max(0,1-frac/.25);c.save();c.translate(-130,62);c.scale(z,z);c.fillStyle=hot?COL.coral:COL.yellow;c.font='180px Anton';c.fillText(''+left,0,0);c.restore();c.fillStyle=COL.cream;c.font='92px Anton';c.fillText('SECOND',165,62);}
  c.restore();}
// two cards: Sunday hero, Monday hero
function cards(c:C2,t:number){const a=q.a3[0]-.05,b=q.a3[1]+.1;if(t<a||t>b+.2)return;const out=eo((t-b)/.2),k=back((t-a)/.3),k2=back((t-lerp(q.a3[0],q.a3[1],.42))/.3);
  const card=(x:number,kk:number,f:string,fn:()=>void,lab:string,li:string)=>{if(kk<=0)return;c.save();c.translate(x+(x<0?-1:1)*((1-kk)*700+out*800),70);c.rotate((x<0?-3:3)*Math.PI/180);c.fillStyle=COL.ink;c.fillRect(-238,-400,476,790);c.fillStyle=f;c.fillRect(-224,-386,448,762);c.save();c.beginPath();c.rect(-224,-386,448,762);c.clip();fn();c.restore();tag(c,lab,0,-318,76,li,li===COL.yellow?COL.ink:COL.cream,0);c.restore();};
  card(-246,k,COL.coral,()=>{for(let i=0;i<12;i++){c.save();c.translate(0,60);c.rotate(i*Math.PI/6+t*.8);c.fillStyle='#FF8A5E';c.beginPath();c.moveTo(0,0);c.lineTo(-60,-700);c.lineTo(60,-700);c.fill();c.restore();}fighter(c,0,330,1.3,1,tr(P.proud,t,1.5),{kind:'hero',t,power:1,face:'laugh'});},'ITWAAR',COL.yellow);
  card(246,k2,COL.blue,()=>{const p=[...P.limp];p[0]+=Math.sin(t*4)*8;fighter(c,-55,330,1.3,1,p,{kind:'hero',t,power:0,face:'limp'});zzz(c,40,-40,t,1.2);},'SOMWAAR',COL.coral);
}
const boom=(c:C2,u:number,w:string,x:number,y:number,s:number,f:string,rot:number,life=.6)=>{if(u>=0&&u<life)tag(c,w,x,y,s,f,f===COL.coral||f===COL.blue?COL.cream:COL.ink,rot,(u<.12?1.5-.5*u/.12:1)*(u>life-.12?(life-u)/.12:1));};
// camera: time, x, zoom
const Z0=lerp(q.a1[0],q.a1[1],.36);
const K:number[][]=[[0,0,1.06],[.35,0,1],[Z0,0,1.02],[Z0+.35,85,1.5],[q.b1[0]-.12,90,1.62],[q.b1[0]+.2,0,1],[q.b1[1]-.1,20,1.05],[q.a2[0]+.1,20,1.05],[lerp(q.a2[0],q.a2[1],.42),-1230,.82],[lerp(q.a2[0],q.a2[1],.75),-1080,.82],[q.B1-.12,0,1],[q.B2,0,1],[q.J-1.05,0,1],[q.J-.05,0,.86],[q.FALL,0,.88],[q.FALL+.3,0,1],[q.c1[1],20,1.05],[q.HIT-.1,25,1.05],[q.HIT+.35,0,1],[q.LAND,0,1],[q.e1[0],0,1],[q.ICE,-10,1.0],[END,-10,1.03]];
const cam=(t:number)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],p=b[0]>a[0]?io((t-a[0])/(b[0]-a[0])):0;return [lerp(a[1],b[1],p),lerp(a[2],b[2],p)];};
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.coral);
  view.add(<Draw fn={c=>{const t=time(),[cx,z]=cam(t),[sx,sy]=shake(t,[0,q.B1,q.K,q.B2,q.J,q.FALL+.24,q.B3,q.HIT,q.HIT+.06,q.THUD,q.MID,q.LAND,q.ICE],20);
    c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();sky(c,t,cx);
    const h=hero(t),u=uncle(t),far=t>q.HIT+.8&&t<q.HIT+2.25;
    c.save();c.translate(sx,sy);c.translate(0,440);c.scale(z,z);c.translate(-cx,0);
    const drawU=(cc:C2)=>figure(cc,u.x,0,u.s??SG,u.dir??-1,u.p,gyaani(t,{face:u.face,rot:u.rot,air:u.air,heldA:u.heldA,...(u.held?{}:{held:undefined})}));
    if(far)drawU(c);
    roof(c);if(cx<-120)for(const [,f] of VIC)f(c,t);
    const lying=t>q.LAND-.1;if(!far&&u.x<5000){if(!u.air||u.air<300)shade(c,u.x,lying?0:110);drawU(c);}
    shade(c,h.x,lying?0:150*(1-(h.air??0)/500));
    fighter(c,h.x,0,S,1,h.p,{kind:'hero',t:t<q.B1||(t>q.K&&t<q.B2)||(t>q.J&&t<q.B3)||t>q.ICE?1:t,power:h.power,face:h.face,air:h.air,rot:h.rot,speed:h.speed});
    frozen(c,t);
    if(t>q.ICE-.02)ice(c,-140,6,650,310,eo((t-q.ICE)/.18),0,21);
    // advice waves from his mouth
    const my=-372*SG;for(const [id,x1,x0] of [['b1',60,GX-90],['b2',-120,GX-90],['c1',0,UX-150]] as [string,number,number][])if(talk(id,t))advice(c,x0,my+20,x1,t);
    if(talk('b3',t)){c.save();c.translate(GX-70,my);c.rotate(.42);advice(c,0,0,-250,t);c.restore();}
    if(talk('e1',t)){c.save();c.translate(95+240,-150);c.rotate(.9);advice(c,0,0,-230,t);c.restore();}
    // power gathers before the only punch that lands
    if(t>q.B3+.2&&t<q.HIT-.1)for(let i=0;i<10;i++){const k=(t*2.2+i/10)%1,a=i*2.4,r=(1-k)*300;c.strokeStyle=COL.yellow;c.lineWidth=12*k;c.lineCap='round';c.beginPath();c.moveTo(-390+Math.cos(a)*r,-330+Math.sin(a)*r);c.lineTo(-390+Math.cos(a)*r*.75,-330+Math.sin(a)*r*.75);c.stroke();}
    burst(c,205,-470,t-q.HIT,260,COL.yellow);
    if(t<q.b1[0]-.1){ // the inch
      const y=-480,x0=94,x1=134;c.lineCap='round';for(const [w,cc] of [[20,COL.ink],[9,COL.yellow]] as [number,string][]){c.strokeStyle=cc;c.lineWidth=w;for(const x of[x0,x1]){c.beginPath();c.moveTo(x,y-130);c.lineTo(x,y-50);c.stroke();}}
      tag(c,'1 INCH',114,y-178,80,COL.yellow,COL.ink,-3,1+.06*Math.sin(t*12));}
    if(t>q.TOP-1.6)zzz(c,t>q.LAND?100:-250,t>q.LAND?-260:-560,t,1.5);
    if(t>q.THUD&&t<q.MID)for(let i=0;i<4;i++){const a=t*6+i*1.57;c.fillStyle=COL.yellow;c.beginPath();c.arc(390+Math.cos(a)*90,-150+Math.sin(a)*26,13,0,7);c.fill();}
    c.restore();
    // cold air
    const cold=(t<q.B1)||(t>q.K&&t<q.B2)||(t>q.J&&t<q.B3)||t>q.ICE;if(cold)for(let i=0;i<12;i++){const k=(t*.35+rnd(i,8))%1;c.globalAlpha=Math.min(1,k*5,(1-k)*5);flake(c,rnd(i,9)*1000-500+Math.sin(t*2+i)*30,-380+k*800,14+rnd(i,2)*18,t+i);}c.globalAlpha=1;
    if(t<Z0+.3){const o=eo((t-Z0)/.25)*700,p=1+.07*Math.max(0,1-t/.25);tag(c,'MUKKA',-20-o*1.6,-680,150,COL.yellow,COL.ink,-3,p);tag(c,'RUK GAYA!',20+o*1.6,-490,150,COL.blue,COL.cream,2,p+.02*Math.sin(t*9));}
    clock(c,t);cards(c,t);
    if(t>q.a2[0]+.3&&t<q.a2[1]+.1)tag(c,'SAB SALAAH SE JAME',0,-340,84,COL.yellow,COL.ink,-2,back((t-lerp(q.a2[0],q.a2[1],.35))/.2));
    for(const b of[q.B1,q.B2])boom(c,t-b,'KADAAAK!',-120,-330,120,COL.cream,-5,.6);boom(c,t-q.B3,'KADAAAK!',-120,-330,130,COL.yellow,-5,.6);
    boom(c,t-q.K,'JAM GAYA!',160,-330,96,COL.blue,4,.65);boom(c,t-q.J-.05,'HAWA MEIN HI?!',215,-300,60,COL.blue,4,1.);
    boom(c,t-q.FALL-.24,'DHAPP!',-150,360,100,COL.cream,-4,.5);
    boom(c,t-q.HIT,'DHAAAAD!',-90,-290,130,COL.yellow,-5,.75);boom(c,t-q.THUD,'DHAMM!',150,150,120,COL.cream,4,.6);boom(c,t-q.LAND,'DHADAAAM!',0,40,140,COL.yellow,-4,.65);
    if(t>q.ICE+.1)tag(c,'KHUD HI JAM GAYE!',0,-300,104,COL.yellow,COL.ink,-2,back((t-q.ICE-.1)/.25)*(1+.02*Math.sin(t*10)));
    c.restore();
  }}/>);
  const caps=captions(view,CAP,q,END,535);
  yield* all(time(END,END,linear),caps());
});
