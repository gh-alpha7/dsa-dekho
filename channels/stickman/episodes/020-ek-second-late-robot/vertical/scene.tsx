import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {P,Q,Pose,Skin,mix,run,joints,armTo,figure,jugaad,oneSec,burst,dust,shake,tag,R20,TEAL20,chest20,hose20,fist20,palm20,robot20,inventor20,InvFace,hole20,chips20} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,H:number[]=q.HIT,CM:number[]=q.CMD,END=q.end,I=COL.ink;
const G=400,RX=150,RG=372,RS=1.02,JS=1.12,VS=1.02;
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const rp=(t:number,a:number,b:number)=>cl((t-a)/(b-a));
const talk=(id:string,t:number)=>t>q[id][0]&&t<q[id][1];
const inL=(id:string,k:number)=>lerp(q[id][0],q[id][1],k);
const CAP:Cap[]=[
 ['a1',0,'TERA *ROBOT* KHARAB HAI?'],['a1',.5,'LA, MAIN *THEEK* KAR DOON!'],
 ['a2',0,'*PAAGAL* HAI?'],['a2',.4,'YE *TUJHE HI* MAAREGA!'],
 ['a3',0,'TOOTI CHEEZ'],['a3',.36,'MUJHSE *DEKHI NAHI* JAATI!'],
 ['b1',0,'*THEEK* HO GAYA!'],['b1',.54,'AB *MAAR* ISE!'],
 ['b2',0,'ARE HAAN!'],['b2',.27,'MERA HAR *JUGAAD*'],['b2',.56,'*1 SECOND LATE* HOTA HAI!'],
 ['m1',0,'*MAAR!*'],['m2',0,'*MAAR!*'],['m3',0,'*MAAR!!*'],
 ['c1',0,'*PAKAD LIYA!*'],['c1',.56,'AB *MAAR!*'],
 ['d1',0,'SHABAASH ROBOT!'],['d1',.6,'*DE TAALI!*'],['d2',0,'REHNE DE...'],
 ['e1',0,'BOLA THA NA?'],['e1',.45,'*TUJHE HI* MAAREGA!'],
 ['e2',0,'*HA! HA! HA! HA!*'],
];
// ---------- where Captain Jugaad stands. The robot reads this: every blow goes to jx(time of the command)
const JP:[number,number,number][]=[[0,-300,0],[q.HOP,-300,0],[q.HOP+.34,-128,.34],[q.WIDE,-350,.01],[H[0]-.02,-180,.26],[CM[1]+.42,170,.38],[CM[2]+.36,360,.32],[CM[3]+.62,-385,.58],[q.GRAB-.04,0,.46],[q.FREE,-215,.32]];
const jx=(t:number)=>{let x=JP[0][1];for(const [a,X,d] of JP){if(t<a-d)break;x=d?lerp(x,X,io((t-a+d)/d)):X;}return x;};
const moving=(t:number)=>Math.abs(jx(t+.02)-jx(t-.02))/.04;
const TX=H.slice(0,6).map((_,i)=>jx(CM[i]));   // targets
const L=[0,1,2,4,5],SIDE=(i:number)=>L.includes(i)?'l':'r';
const last=(t:number,side:string)=>{for(let i=5;i>=0;i--)if(SIDE(i)===side&&t>H[i]-.4&&t<H[i]+.8)return i;return -1;};
const laughing=(t:number)=>t>H[6];
const ha=(t:number)=>laughing(t)?Math.abs(Math.sin((t-H[6])/(q.e2[1]-H[6])*4*Math.PI)):0;
const alive=(t:number)=>t>=q.WAKE;
const rise=(t:number)=>io(rp(t,q.WIDE+.05,q.WIDE+.55));
// ---------- hands: x, y, turn
type Hd={x:number,y:number,r:number,palm?:boolean,hit?:boolean};
function hand(t:number,side:'l'|'r'):Hd{const l=side==='l',br=Math.sin(t*3+(l?0:1))*8;
  let a:Hd={x:l?-112:412,y:118+br,r:l?.12:-.12};
  if(l&&t<q.CLOSE){const sag=t<q.HOP+.34?lerp(0,34,io(rp(t,q.a2[0],q.HOP)))+Math.max(0,Math.sin(t*5))*3:lerp(34,236,back(rp(t,q.HOP+.34,q.HOP+.6)));return {x:-118,y:-14+sag,r:Math.PI/2-.03+Math.sin(t*4)*.012};}
  if(!l&&t<q.CLOSE)return {x:414,y:196+Math.sin(t*2.4)*5,r:-.05};
  const up=rise(t)*(1-io(rp(t,CM[0]-.1,CM[0]+.35)));
  if(up>0&&t<CM[0]+.4){const w=Math.sin(t*13)*10*up;a={x:lerp(a.x,l?-215:440,up),y:lerp(a.y,l?-330:-20,up)+w,r:lerp(a.r,l?Math.PI-.5:-1.0,up)};}
  if(t>H[6]-.05){const k=eo(rp(t,H[6]-.05,H[6]+.2)),j=ha(t);a={x:lerp(a.x,l?8:292,k),y:lerp(a.y,92-j*16,k),r:lerp(a.r,l?-1.2:1.2,k)};}
  const i=last(t,side);if(i>=0){const u=t-H[i],X=TX[i],Y=i===5?G-28:G-86;const hi=[lerp(X,RX,.16),i===5?-250:-330];
    if(u<-.13){const k=io((u+.4)/.27);return {x:lerp(a.x,hi[0],k),y:lerp(a.y,hi[1],k),r:lerp(a.r,0,k),palm:i===5&&k>.3,hit:true};}
    if(u<0){const k=Math.pow((u+.13)/.13,2);return {x:lerp(hi[0],X,k),y:lerp(hi[1],Y,k),r:0,palm:i===5,hit:true};}
    if(u<.3)return {x:X,y:Y,r:0,palm:i===5,hit:true};
    const k=io((u-.3)/(i===1?.32:.5));return {x:lerp(X,a.x,k),y:lerp(Y,a.y,k)-Math.sin(k*Math.PI)*120,r:lerp(0,a.r,k),palm:i===5&&k<.5,hit:k<.55};}
  return a;}
const drawHand=(c:C2,h:Hd,sh:V,side:'l'|'r')=>{const w=h.palm?[h.x+92,h.y-120]:[h.x+116*Math.sin(h.r),h.y-116*Math.cos(h.r)],d=Math.hypot(w[0]-sh[0],w[1]-sh[1]);hose20(c,sh,w,(side==='l'?1:-1)*Math.max(20,150-d*.22),h.palm?[0,-1]:[Math.sin(h.r),-Math.cos(h.r)]);if(h.palm)palm20(c,h.x,h.y);else fist20(c,h.x,h.y,h.r);};
// ---------- the robot
const chest=(t:number)=>(c:C2)=>{const f=t>q.CLOSE;chest20(c,t,f?1:0,f?[1,1,1]:[],alive(t)&&(t>q.WIDE||f));};
function robot(c:C2,t:number){
  const dead=t<q.WIDE,k=rise(t);let look:V=[0,.3],tilt=0,nod=0,sag=0,sq=0,mouth=0,lid=0;
  if(dead){sag=46;tilt=-.045;nod=.12+(talk('a1',t)&&t>.7?Math.exp(-((t*3.2)%1)*5)*.05:0);}
  else{sag=lerp(46,0,back(k));tilt=lerp(-.045,0,k);nod=lerp(.12,0,k);const d=t-1;look=[Math.max(-1,Math.min(1,(jx(Math.max(q.WIDE,d))-RX)/330)),.65];if(t<q.b1[0]+.3)look=[0,-.1];
    nod+=look[0]*.05+Math.sin(t*2.2)*.012;lid=t>CM[5]&&t<H[5]-.4?.25:0;
    for(let i=0;i<6;i++){const u=t-H[i],s=TX[i]<RX?-1:1;if(u>-.4&&u<.6){const w=u<0?rp(u,-.4,-.13):1;tilt+=s*(u<-.13?-.05*w:lerp(-.05,.1,rp(u,-.13,0)))*(1-io((u-.25)/.35));}if(u>=0&&u<.3)sq+=.05*Math.exp(-u*9)*Math.cos(u*34);}
    mouth=k<1?Math.sin(k*Math.PI)*.8:0;}
  if(laughing(t)){const j=ha(t);sag=-j*20;nod=-.12+j*.16;tilt=Math.sin(t*18)*.02;mouth=.25+j*.75;sq=.04*(1-j);}
  return robot20(c,RX,RG,RS,t,{on:dead?0:1,look,tilt,nod,sag,sq,mouth,lid,happy:laughing(t),chest:chest(t)});}
// ---------- inventor
const NK=(c:C2,x:number,s:number,u:number,hop:number,dir:number,p:Pose,o:Skin)=>{c.save();c.beginPath();c.rect(-900,-1200,1800,1200+G+6);c.clip();figure(c,x,G+lerp(0,318*s,eo(u/.06))-hop,s,dir,p,{...o,air:0});c.restore();hole20(c,x,G+4,u,96,'front');};
function inventor(c:C2,t:number,seat:V){
  const yell=(id:string):InvFace=>Math.sin(t*25)>-.2?'yell':'flat';
  if(t<q.JUMP){let p=[...R20.sit],f:InvFace='flat',hop=0;
    if(t<q.a2[0]){const b=(t*3.2)%1;p=mix(R20.bang,[-8,-10,170,196,60,90,84,10,70,4],b<.25?1-b*4:b<.7?1:1-(b-.7)/.3);if(b<.16)p=[...R20.bang];f='flat';if(t<.05)f='yell';}
    else if(t<q.CLOSE){const k=eo(rp(t,q.a2[0],q.a2[0]+.2));p=mix(R20.sit,[16,12,64,64,-60,-130,84,10,70,4],k);p[3]+=Math.sin(t*17)*8;f=talk('a2',t)?yell('a2'):'what';}
    else if(t<CM[0]+.05){p=[-6,-10,158+Math.sin(t*20)*14,172,-150-Math.sin(t*20)*14,-172,84,10,70,4];hop=Math.abs(Math.sin(t*10))*26;f=talk('b1',t)?yell('b1'):'glee';if(t>inL('b1',.62))p=[14,8,72,66,-50,-120,84,10,70,4];}
    else if(t<H[0]){f=t<CM[0]+.4?'smug':'what';p=[14,16,40,100,-30,40,84,10,70,4];p[1]+=Math.sin(t*5)*4;}
    else if(t<q.m1[0]-.05){f='what';p=[10,10,120,196,110,190,84,10,70,4];}
    else{const i=[1,2,3].find(k=>t<CM[k]+.2)??0;f=i&&talk('m'+i,t)?'yell':'flat';p=[8,6,150,160,40,130,84,10,70,4];if(i&&talk('m'+i,t))p=[24,8,70,64,-60,-130,84,10,70,4];if(t>H[3]-.35){f='flat';p=[-6,4,60,-60,-60,60,84,10,70,4];}}
    for(let i=0;i<4;i++){const u=t-H[i];if(u>0&&u<.4)hop+=Math.sin(u/.4*Math.PI)*34;}
    const s=.8;figure(c,seat[0],seat[1]+(joints(p).low-20)*s,s,-1,p,inventor20(t,f,{air:hop}));return;}
  if(t<q.GRAB-.05){const u=rp(t,q.JUMP,q.GRAB-.05),x=lerp(389,70,u);figure(c,x,lerp(-56,G,u*u),lerp(.8,VS,u),-1,mix([-10,-20,150,170,-140,-160,60,-30,-30,-60],R20.hug,Math.pow(u,3)),inventor20(t,'yell',{air:Math.sin(u*Math.PI)*170}));return;}
  if(t<H[4]){const late=t>q.FREE+.16;let p=[...R20.hug],f:InvFace=talk('c1',t)&&Math.sin(t*25)>-.2?'yell':'shut';if(t>CM[4])f='shut';p[2]+=Math.sin(t*22)*2;
    if(late){f='what';p=mix(R20.hug,[0,14,60,118,20,40,14,4,-14,-10],eo((t-q.FREE-.16)/.12));}if(t>H[4]-.3){p=[...p];p[1]=lerp(14,-46,eo((t-H[4]+.3)/.12));}
    const cloth=t>q.SLIP+.1;figure(c,lerp(70,20,cl((t-q.FREE)/.2)),G,VS,-1,p,inventor20(t,f,{heldA:0,held:cloth?c2=>scarf(c2,t):undefined}));return;}
  const u=t-H[4],hp=ha(t)*34;let f:InvFace=t<q.d1[0]+.4?'dizzy':t<H[5]?'flat':'what';let p=[...P.stand];p[1]=Math.sin(t*5)*(f==='dizzy'?12:2);
  if(t>H[5]&&t<q.DUO)f=u>0?'what':f;if(t>q.DUO){f=talk('e1',t)?(Math.sin(t*25)>-.1?'yell':'smug'):t<H[6]?'smug':'flat';p[1]=talk('e1',t)?6+Math.sin(t*14)*5:4;}
  NK(c,lerp(20,0,eo(u/.05)),VS,u,hp,-1,p,inventor20(t,f));}
const scarf=(c:C2,t:number)=>{const w=(k:number)=>Math.sin(t*10+k*1.5)*8;c.save();c.lineJoin='round';c.beginPath();c.moveTo(-22,-12);c.lineTo(22,-12);c.quadraticCurveTo(30+w(1),70,24+w(2),142);c.lineTo(-24+w(2),142);c.quadraticCurveTo(-16+w(1),70,-22,-12);c.closePath();c.lineWidth=15;c.strokeStyle=I;c.stroke();c.fillStyle=COL.coral;c.fill();c.strokeStyle=COL.cream;c.lineWidth=6;for(const y of[28,66,104]){c.beginPath();c.moveTo(-20+w(1)*y/100,y);c.lineTo(22+w(1)*y/100,y);c.stroke();}c.restore();};
// ---------- Captain Jugaad
function hero(c:C2,t:number){
  const x=jx(t),mv=moving(t)>60;let p:Pose=[...P.stand],dir=1,g=G,air=0,f:Skin['face']='grin';const wag=Math.sin(t*16);const sp=(id:string)=>talk(id,t)?(Math.sin(t*25)>0?'laugh':'grin') as Skin['face']:undefined;
  const skin=(o:Partial<Skin>)=>jugaad(t,t>q.SLIP+.1?{...o,behind:undefined}:o);
  if(t<q.CLOSE){
    if(t<q.HOP){const k=eo(rp(t,.42,.75)),d=eo(rp(t,inL('a1',.55),inL('a1',.55)+.2));p=mix([-12,-6,122,176,104,170,34,-4,-28,-34],[6,2,18,30,-14,-6,14,4,-12,-14],k);p=mix(p,[10,-8,104+wag*5,112+wag*9,-40,40,18,4,-16,-18],d);f=t<.4?'scared':sp('a1')??'grin';if(t>q.a2[0]){p=mix(p,P.guard,.5);f='grin';}
      const pr=rp(t,q.HOP-.22,q.HOP);p=mix(p,P.duck,pr*.7);}
    else{const u=rp(t,q.HOP,q.HOP+.34);g=lerp(G,-14+34-100,u);air=Math.sin(u*Math.PI)*110;p=u<1?mix(P.upper,P.duck,u*u):mix(P.duck,[34,-14,84,92+wag*8,60,100+wag*8,50,-26,8,-48],eo((t-q.HOP-.34)/.2));f='what';if(u>=1){const h=hand(t,'l');g=h.y-98;}}
  }else if(t<H[0]){const c0=inL('b1',.56);p=[...P.stand];p[1]=-22;f=t<q.b1[0]+.3?'grin':'what';
    if(t>c0){const a=eo((t-c0)/.16)*(1-eo((t-CM[0]-.34)/.2));p=mix(p,R20.cover,a);p[2]+=Math.sin(t*50)*2*a;f=a>.6?'scared':'what';}
    if(t>CM[0]+.42&&t<q.COIN){p=[...p];p[1]=t<CM[0]+.58?-26:16;f=t<CM[0]+.58?'what':'grin';}
    if(t>=q.COIN-.02){p=mv?run(t*30):[70,-6,44,24,-40,-20,64,-50,30,-60];f='grin';}}
  else if(t<q.m1[0]-.05){const u=t-H[0];if(t<q.b2[0]+.1){dir=-1;f='scared';p=mix([-16,-10,120,150,-120,-150,40,-20,-30,-60],P.stand,eo((u-.35)/.3));air=u<.35?Math.sin(u/.35*Math.PI)*90:0;p=[...p];p[1]=8;}
    else{const l=t>inL('b2',.52),k=eo((t-inL('b2',.52))/.2);dir=t<inL('b2',.24)?-1:1;p=mix([-4,-8,60,150,-60,-150,14,4,-14,-16],[0,-6,136,176,-44,38,14,4,-12,-14],l?k:0);p[3]+=wag*4;air=Math.abs(Math.sin(t*9))*10;f=sp('b2')??'grin';}}
  else if(t<H[3]+.2){const pose=t<CM[1]+.05?R20.bhangra1:t<CM[2]+.05?R20.bhangra2:R20.disco,b=Math.sin(t*17);if(mv){p=run(t*32);dir=jx(t+.02)>x?1:-1;f='laugh';}
    else if(t<CM[3]+.3){p=pose.map((v,k)=>v+(k<6?b*7:-b*6));air=Math.abs(b)*22;f='laugh';dir=t<CM[1]+.05?1:t<CM[2]+.05?-1:1;}
    else{const y=[...R20.yawn],m=armTo(2,-46,1);y[2]=m[0];y[3]=m[1];p=mix(R20.lean,y,eo((t-H[3]+.45)/.2));f=t>H[3]-.25?'what':'shut';}}
  else if(t<q.GRAB){if(mv)p=run(t*24);f='grin';}
  else if(t<H[4]+.02){dir=-1;
    if(t<q.SLIP){p=[10,-10,30,60,-30,-50,14,4,-14,-16];air=8;f='scared';p[7]+=wag*20;p[9]-=wag*20;}
    else if(t<q.FREE+.02){const u=rp(t,q.SLIP,q.FREE);p=u<.4?mix(P.stand,P.duck,u/.4):mix(P.duck,run(t*28),.35);f='grin';}
    else{dir=1;p=[...R20.wave];const e=t>q.FREE+.3;p[3]+=e?wag*22:0;f=e?'laugh':'grin';}}
  else if(t<H[5]){const u=t-H[4];p=mix(P.laugh,P.stand,eo((u-.6)/.3));f=u<.7?'laugh':sp('d1')??'grin';air=u<.7?Math.abs(Math.sin(u*14))*16:0;
    if(t>q.d1[0]-.1){p=mix(P.stand,P.proud,eo((t-q.d1[0]+.1)/.2));p=mix(p,R20.five,eo((t-inL('d1',.55))/.18));if(t>inL('d1',.55)){air=Math.abs(Math.sin(t*9))*8;}}
    if(t>q.TURN){dir=-1;const k=eo((t-q.TURN)/.2);p=mix(R20.five,[4,12,34,96,-34,-96,10,4,-10,-12],k);f=talk('d2',t)?'shut':'grin';air=0;}}
  if(t>=H[5]){const u=t-H[5];p=[...P.stand];f=t<q.DUO+.5?'dizzy':laughing(t)?'shut':'what';p[1]=f==='dizzy'?Math.sin(t*6)*13:talk('e1',t)?-4:6;NK(c,x,JS,u,ha(t-.05)*34,1,p,skin({face:f}));return;}
  if(g===G){c.fillStyle='rgba(11,15,46,.3)';c.beginPath();c.ellipse(x,G+8,80,12,0,0,7);c.fill();}
  figure(c,x,g,JS,dir,p,skin({face:f,air}));
  if(mv&&t>q.WIDE&&t<q.GRAB){c.strokeStyle='rgba(255,243,220,.8)';c.lineCap='round';c.lineWidth=9;const s=jx(t+.02)>x?-1:1;for(let i=0;i<4;i++){const y=G-70-i*85,a=90+rnd(i,Math.floor(t*20))*50;c.beginPath();c.moveTo(x+s*a,y);c.lineTo(x+s*(a+90+i*16),y);c.stroke();}}}
// ---------- town
const HB=Array.from({length:9},(_,i)=>({x:-720+i*170,w:150+rnd(i,2)*50,h:330+rnd(i,3)*330}));
function town(c:C2,t:number){c.fillStyle='#FF9458';c.fillRect(-1300,-1700,2600,2200);c.fillStyle='#FFAE62';c.fillRect(-1300,-330,2600,800);c.fillStyle='#FFC772';c.fillRect(-1300,-40,2600,500);
  c.fillStyle='rgba(255,240,180,.28)';c.beginPath();c.arc(-260,-330,240+Math.sin(t*2)*8,0,7);c.fill();c.fillStyle='#FFF0B0';c.beginPath();c.arc(-260,-330,165,0,7);c.fill();
  for(const b of HB){c.fillStyle='#EC7565';c.fillRect(b.x-60,G-b.h-170,b.w,b.h+170);}
  HB.forEach((b,i)=>{c.fillStyle=i%2?'#C4507A':'#B14373';c.fillRect(b.x,G-b.h,b.w+30,b.h);c.fillStyle='#8F2F62';c.fillRect(b.x-8,G-b.h-20,b.w+46,24);for(let k=0;k<8;k++){const wy=G-b.h+44+(k>>1)*92;if(wy>G-110)continue;c.fillStyle=rnd(i,k+20)>.45?'#FFE08A':'#8F2F62';c.beginPath();c.roundRect(b.x+22+(k%2)*78,wy,44,56,[22,22,0,0]);c.fill();}});
  // bunting
  c.strokeStyle=I;c.lineWidth=6;c.beginPath();c.moveTo(-900,-470);c.quadraticCurveTo(-80,-280,900,-520);c.stroke();for(let i=0;i<19;i++){const u=(i+.5)/19,x=(1-u)*(1-u)*-900+2*u*(1-u)*-80+u*u*900,y=(1-u)*(1-u)*-470+2*u*(1-u)*-280+u*u*-520,w=Math.sin(t*4+i)*7;c.beginPath();c.moveTo(x-24,y);c.lineTo(x+24,y);c.lineTo(x+w,y+50);c.closePath();c.fillStyle=[COL.yellow,COL.cream,TEAL20,COL.coral][i%4];c.fill();c.lineWidth=5;c.stroke();}
  c.fillStyle='#7C3868';c.fillRect(-1300,G-70,2600,1500);c.fillStyle=I;c.fillRect(-1300,G-76,2600,9);c.strokeStyle='#98507F';c.lineWidth=7;for(const y of[G-30,G+40,G+140,G+280]){c.beginPath();c.moveTo(-1300,y);c.lineTo(1300,y);c.stroke();}for(let i=-9;i<10;i++){c.beginPath();c.moveTo(i*115,G-68);c.lineTo(i*215,G+520);c.stroke();}
  // lamp post
  c.save();c.translate(-452,G);c.lineCap='round';for(const [w,k] of [[34,I],[15,'#4B3A8F']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(0,0);c.lineTo(0,-520);c.stroke();}c.beginPath();c.moveTo(-34,-520);c.lineTo(34,-520);c.lineTo(46,-600);c.lineTo(-46,-600);c.closePath();c.lineWidth=12;c.strokeStyle=I;c.stroke();c.fillStyle='#FFE9A0';c.fill();c.beginPath();c.moveTo(-58,-600);c.lineTo(58,-600);c.lineTo(0,-644);c.closePath();c.stroke();c.fillStyle=COL.coral;c.fill();c.restore();}
// ---------- close-up: the repair
const arm=(c:C2,a:V,e:V,h:V)=>{c.lineCap='round';c.lineJoin='round';for(const [w,k,r] of [[94,I,60],[50,COL.cream,38]] as [number,string,number][]){c.strokeStyle=c.fillStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(e[0],e[1]);c.lineTo(h[0],h[1]);c.stroke();c.beginPath();c.arc(h[0],h[1],r,0,7);c.fill();}
  c.strokeStyle=I;c.lineWidth=9;for(const k of[-1,0,1]){c.beginPath();c.moveTo(h[0]+k*20-10,h[1]-40);c.lineTo(h[0]+k*20-8,h[1]-14);c.stroke();}};
function closeUp(c:C2,t:number){
  const z=1.32+.05*rp(t,q.CLOSE,q.WIDE),on=t>q.WAKE,sl=t-q.SLAP,jol=(h:number,a=14)=>t>h?Math.sin((t-h)*70)*a*Math.exp(-(t-h)*14):0;
  c.fillStyle=TEAL20;c.fillRect(-700,-1100,1400,2200);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(-470,-1100,60,2200);c.fillStyle='rgba(6,40,50,.18)';c.fillRect(400,-1100,300,2200);
  for(const [x,y] of [[-450,-560],[450,-560],[-450,300],[450,300]]){c.beginPath();c.arc(x,y,24,0,7);c.lineWidth=11;c.strokeStyle=I;c.stroke();c.fillStyle='#F2A81D';c.fill();c.beginPath();c.moveTo(x-13,y-9);c.lineTo(x+13,y+9);c.stroke();}
  c.save();c.translate(jol(q.SPOON)+jol(q.SLAP,20),-150+jol(q.TAPE1,8)+jol(q.TAPE2,8)+jol(q.TAPE3,8));c.scale(z,z);c.beginPath();c.roundRect(-336,-296,672,592,48);c.lineWidth=26;c.strokeStyle=I;c.stroke();
  const sp=eo(rp(t,q.SPOON-.34,q.SPOON-.1))*.35+.65*Math.pow(rp(t,q.SPOON-.1,q.SPOON),2);
  chest20(c,t,t>q.SPOON-.34?Math.max(.001,sp):0,[q.TAPE1,q.TAPE2,q.TAPE3].map(h=>rp(t,h-.07,h)),on);c.restore();
  // hands
  const hs:[number,V][]=[[q.CLOSE,[60,330]],[q.SPOON-.42,[40,300]],[q.SPOON-.3,[330,140]],[q.SPOON,[330,-120]],[q.SPOON+.16,[330,-90]],[q.TAPE1,[-235,-60]],[q.TAPE1+.08,[-235,-40]],[q.TAPE2,[235,-60]],[q.TAPE2+.08,[235,-40]],[q.TAPE3,[30,-50]],[q.TAPE3+.08,[60,40]],[q.SLAP-.07,[190,120]],[q.SLAP,[110,-70]],[q.SLAP+.16,[210,150]],[q.WAKE+.05,[200,200]]];
  let h=hs[0][1];for(let i=1;i<hs.length;i++){const [a,b]=[hs[i-1],hs[i]];if(t>=a[0]){const k=io(rp(t,a[0],b[0]));h=[lerp(a[1][0],b[1][0],k),lerp(a[1][1],b[1][1],k)];}}
  const bob=Math.sin(t*9)*5,tk=talk('a3',t)&&Math.sin(t*25)>0,X=-150,s=2,LN=-.21,sh=[X+s*118*Math.sin(LN),1075+bob-s*(188*Math.cos(9*Math.PI/180)+13)-s*118*Math.cos(LN)];
  const dx=(h[0]-sh[0])/s,dy=(h[1]-sh[1])/s,far=Math.hypot(dx,dy)>146,an=Math.atan2(dx,dy)*180/Math.PI,[u1,f1]=far?[an,an]:armTo(dx,dy,1);
  figure(c,X,1075+bob,s,1,[LN*180/Math.PI,-14+Math.sin(t*9)*3,u1,f1,-34,-10,9,9,-9,-9],jugaad(t,{face:t>q.SLAP+.05?'laugh':tk?'laugh':t<q.SPOON-.3?'what':'grin'}));
  if(far)arm(c,sh,[(sh[0]+h[0])/2,(sh[1]+h[1])/2],h);
  for(const [i,m] of [q.SPOON,q.TAPE1,q.TAPE2,q.TAPE3,q.SLAP].entries()){const u=t-m,[x,y]=[[330,-150],[-235,-150],[235,-150],[30,-150],[110,-120]][i];burst(c,x,y,u,i===0||i===4?120:64,i===4?COL.cream:COL.yellow);}
  const w=(m:number,s:string,x:number,y:number,z2:number,l=.4)=>{const u=t-m;if(u>=0&&u<l)tag(c,s,x,y,z2,COL.cream,I,-5,back(u/.12));};
  w(q.SPOON,'KHAT!',-190,-640,140,.42);w(q.TAPE1,'CHAP!',-250,-640,110,q.TAPE2-q.TAPE1);w(q.TAPE2,'CHAP!',0,-640,110,q.TAPE3-q.TAPE2);w(q.TAPE3,'CHAP!',250,-640,110,.3);
  if(sl>=0){tag(c,'HO GAYA!',0,-640,150,COL.yellow,I,-3,back(sl/.14));}
  if(on){const u=t-q.WAKE;c.globalAlpha=Math.max(0,.7-u*4);c.fillStyle='#FFFBD0';c.fillRect(-700,-1100,1400,2200);c.globalAlpha=1;}}
// ---------- camera: [reached at, x, y, zoom, travel]
const K:V[]=[[0,0,-20,1.0,0],[q.a1[1],10,-40,1.05,q.a1[1]],[q.a2[0]+.3,30,-90,1.09,.3],[q.HOP+.35,30,-100,1.12,.4],
 [q.WIDE,0,-60,1.08,0],[q.b1[0]+.2,0,-70,.96,.6],[CM[0]+.4,-70,-10,1.06,.5],[H[0]+.03,-60,20,1.0,.1],[q.b2[0]+.3,-190,110,1.5,.4],[inL('b2',.52)+.16,-190,90,1.66,.16],
 [q.m1[0]+.05,0,-40,.98,.25],[H[3]-.3,-32,-30,.95,.5],[q.GRAB+.2,10,80,1.35,.35],[q.FREE+.1,-90,70,1.25,.3],[H[4]+.03,-60,0,1.05,.12],[q.d1[0]+.1,-40,-40,1.03,.4],[q.TURN+.25,-90,10,1.1,.3],[H[5]+.03,-80,20,1.02,.08],
 [q.DUO+.35,-108,238,1.95,.35],[H[6]-.12,-108,242,2.05,1.9],[H[6]+.1,10,-20,1.0,.2],[END,10,0,1.05,1.4]];
const cam=(t:number)=>{let p=[K[0][1],K[0][2],K[0][3]];for(const [a,x,y,z,d] of K){if(t<a-d)break;const u=d?io((t-a+d)/d):1;p=[lerp(p[0],x,u),lerp(p[1],y,u),lerp(p[2],z,u)];}return p;};
function world(c:C2,t:number){town(c,t);
  for(let i=0;i<6;i++)hole20(c,TX[i],G+4,t-H[i],i>3?100:88);
  c.fillStyle='rgba(11,15,46,.3)';c.beginPath();c.ellipse(RX,RG+4,250,24,0,0,7);c.fill();
  const r=robot(c,t),hl=hand(t,'l'),hr=hand(t,'r');
  if(t<q.JUMP)inventor(c,t,[r.seat[0]+34,r.seat[1]+34]);
  if(!hl.hit)drawHand(c,hl,r.l,'l');if(!hr.hit)drawHand(c,hr,r.r,'r');
  if(t<q.CLOSE){ // smoke, spring
    for(let i=0;i<7;i++){const k=(t*.5+i/7)%1;c.globalAlpha=.75*(1-k);c.fillStyle='#5A4A78';c.beginPath();c.arc(r.chest[0]-60+Math.sin(i*2+t*2)*24*k-k*230,r.chest[1]-70-k*330,22+k*46,0,7);c.fill();}c.globalAlpha=1;
    const b=1+Math.sin(t*14)*.16;c.lineCap='round';c.lineJoin='round';for(const [w,k] of [[20,I],[9,'#C9D2F0']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();for(let i=0;i<=9;i++)c.lineTo(r.chest[0]+20+i*9*b+(i%2?22:-22)*.6,r.chest[1]+30+i*9*b-(i%2?22:-22)*.8);c.stroke();}}
  if(t>CM[0]&&t<q.COIN+.24){const x=-150;c.beginPath();c.ellipse(x,G-8,20,13,0,0,7);c.lineWidth=8;c.strokeStyle=I;c.stroke();c.fillStyle=COL.yellow;c.fill();const w=Math.abs(Math.sin(t*5));c.strokeStyle='#FFF';c.lineWidth=6;c.beginPath();c.moveTo(x-14*w,G-40);c.lineTo(x+14*w,G-40);c.moveTo(x,G-40-16*w);c.lineTo(x,G-40+16*w);c.stroke();}
  const jFirst=t>q.GRAB-.1&&t<H[4];if(jFirst){hero(c,t);inventor(c,t,r.seat);}else{if(t>=q.JUMP)inventor(c,t,r.seat);hero(c,t);}
  if(hl.hit)drawHand(c,hl,r.l,'l');if(hr.hit)drawHand(c,hr,r.r,'r');
  H.slice(0,6).forEach((h,i)=>{const u=t-h;burst(c,TX[i],G-40,u,i>3?230:180,i===5?COL.coral:COL.yellow);dust(c,TX[i],G,u,1);chips20(c,TX[i],G,u);});
  for(const [i,x,s] of [[4,0,VS],[5,TX[5],JS]] as V[]){const u=t-H[i];if(u>.35&&t<(i===4?q.d1[0]+.4:q.DUO+.5))for(let k=0;k<4;k++){const w=t*6+k*1.57;c.save();c.translate(x+Math.cos(w)*92,G-(i===5?140:122)*s+Math.sin(w)*20);c.rotate(w);c.beginPath();for(let j=0;j<10;j++){const r2=j%2?9:21,z=j*.628;c.lineTo(Math.cos(z)*r2,Math.sin(z)*r2);}c.closePath();c.lineWidth=8;c.strokeStyle=I;c.stroke();c.fillStyle=COL.yellow;c.fill();c.restore();}}}
const pop=(c:C2,t:number,h:number,s:string,x:number,y:number,z:number,f=COL.cream,l=.5,r=-5)=>{const u=t-h;if(u>=0&&u<l)tag(c,s,x,y,z,f,f===COL.coral?COL.cream:I,r,(u<.1?1.14-.14*u/.1:1)*(u>l-.1?(l-u)/.1:1));};
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill('#FF9458');
  view.add(<Draw fn={c=>{const t=time();c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();
    if(t>=q.CLOSE&&t<q.WIDE){closeUp(c,t);c.restore();return;}
    const [cx,cy,z]=cam(t),[a,b]=shake(t,H.slice(0,6),34);c.save();c.translate(a,b);c.scale(z,z);c.translate(-cx,-cy);world(c,t);c.restore();
    if(t<q.a2[0])tag(c,'ROBOT KHARAB!',0,-655+Math.min(0,-(t-q.a2[0]+.15)*2600*(t>q.a2[0]-.15?1:0)),138,COL.coral,COL.cream,-3+Math.sin(t*5)*.6,1+.05*Math.max(0,1-t/.2));
    // one clock for every wait
    const C:[number,number,number,number][]=[[0,-250,-620,112],[1,-300,-630,92],[2,0,-630,92],[3,300,-630,92],[4,-330,-640,112],[5,-250,-610,112],[6,-300,-600,118]];
    for(const [i,x,y,s] of C){const u=t-CM[i];if(u>=0&&u<(i===6?.985:1.05))oneSec(c,x,y,u,s*(1+.05*Math.sin(u*Math.PI*8)));}
    pop(c,t,H[0]+.06,'DHOOM!',190,-625,150);pop(c,t,H[1]+.06,'DHOOM!',-300,-625,92,COL.cream,.42);pop(c,t,H[2]+.06,'DHOOM!',0,-625,92,COL.cream,.42);pop(c,t,H[3]+.06,'DHOOM!',290,-625,92,COL.cream,.42);
    pop(c,t,H[4]+.05,'DHADAAM!',0,-620,170,COL.coral,.7);pop(c,t,H[5]+.05,'CHATAAK!',0,-620,170,COL.yellow,.7);
    if(laughing(t)){const d=(q.e2[1]-H[6])/4,n=Math.min(4,Math.floor((t-H[6])/d)+1);for(let i=0;i<n;i++)tag(c,'HA!',-345+i*230,-645+(i%2)*46,118,[COL.yellow,COL.cream,COL.coral,COL.yellow][i],i===2?COL.cream:I,i%2?6:-6,back((t-H[6]-i*d)/.14)*(1+.05*Math.sin(t*20+i)));}
    c.restore();}}/>);
  const caps=captions(view,CAP,q,END,545);
  yield* all(time(END,END,linear),caps());
});
