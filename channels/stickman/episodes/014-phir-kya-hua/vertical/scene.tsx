import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {P,N,G,Pose,Skin,mix,figure,gyaani,nari,jugaad,neighbour,aunty,ice,shards,flake,shake,tag,ICE,moth9,kid14,fingers14,thali14,dulha14,gulab14,led14,KidFace} from './moves';
type C2=CanvasRenderingContext2D;
const q=CU as any,END=q.end;
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const talk=(id:string,t:number)=>t>q[id][0]&&t<q[id][1];
const inL=(id:string,f:number)=>lerp(q[id][0],q[id][1],f);
const CAP:Cap[]=[
 ['a1',0,'IS *UNCLE* KO HARANE KE LIYE'],['a1',.5,'BAS *3 SHABD* KAAFI HAIN!'],
 ['u1',0,'BETA, *MEETHA*'],['u1',.42,'KHAANE KE *BAAD* KHAATE HAIN!'],
 ['a2',0,'INKI *SALAAH* SE'],['a2',.5,'SAB *JAM* JAATE HAIN'],
 ['u2',0,'EK *LADKE* NE'],['u2',.38,'MEETHA *PEHLE* KHA LIYA THA!'],
 ['u3',0,'PHIR, USKA *PET DUKHA!*'],
 ['a3',0,'*POOCH LO,*'],['a3',.4,'TOH BARF *PIGHALTI* HAI!'],
 ['u4',0,'PHIR, *DOCTOR* AAYA!'],
 ['u5',0,'PHIR, USI DOCTOR KI *SHAADI* HUI'],['u5',.62,'AAJ! *YAHIN!*'],
 ['u6',0,'AAGE TOH ABHI *HUA HI NAHI!*'],['u6',.66,'*PATA NAHI!*'],
 ['g1',0,'SHAABAASH BETA!'],['g1',.45,'AB *GULAB JAMUN* MERA!'],
 ['k5',0,'BETA, *MEETHA*'],['k5',.42,'KHAANE KE *BAAD* KHAATE HAIN!'],
 ['a4',0,'UNCLE SE HI *SEEKHA* HAI!'],
];
const GY=430,KX=35,KS=.58,UX=372,US=1.15,TX=165,CH=172;   // ground, boy, uncle, tray, counter height
const X=[-185,-380,-575,-770,-960];
const gx=(i:number,t:number)=>i?X[i]:lerp(X[0],-228,eo((t-q.FZ-.3)/.4));   // the groom makes room for the stool
// ---------- who is frozen when
const thaw=[q.M1,q.M2,q.M2+.12,q.M3,q.M3+.1];
const frozen=(i:number,t:number)=>(t>=q.F1[i]&&t<thaw[i])||t>=q.F2[i];
const sinceF=(i:number,t:number)=>t>=q.F2[i]?t-q.F2[i]:t-q.F1[i];
// ---------- guests
const fr:Pose[]=[[14,4,100,104,-24,-6,16,2,-20,-28],[-4,-8,60,96,122,160,12,4,-12,-12],[-8,-4,52,92,-60,-130,16,6,-16,-20],[],[4,-14,50,96,-40,-12,12,4,-12,-14]];
const idle=(i:number,t:number):Pose=>[2+Math.sin(t*3+i)*2,Math.sin(t*2.3+i*2)*5,i?44:46,i?94:98,-16,-8,9,4,-9,-10];
const asks=['k1','k2','k3','k4'];
function gpose(i:number,t:number):{p:Pose,air:number,face:Skin['face'],plate:boolean}{
  if(frozen(i,t))return {p:fr[i],air:0,face:i===0?'laugh':i===1?'what':'scared',plate:i!==0};
  if(t<q.F1[i]){const k=i===0?eo((t-q.u1[0]-.1)/.5):0;return {p:mix(idle(i,t),fr[i]||idle(i,t),k),air:0,face:i===0?'laugh':'grin',plate:i!==0||k<.2};}
  const u=t-thaw[i];let p=idle(i,t),air=0,face:Skin['face']='grin',plate=true;
  if(u<.6){p=mix(P.laugh,p,eo((u-.25)/.3));air=Math.sin(cl(u/.45)*Math.PI)*70;face='what';}
  for(const id of asks){const a=q[id][0]-.08,b=q[id][1]+.1;if(t>a&&t<b&&u>.2){const k=eo((t-a)/.18)*eo((b-t)/.18);const big=id==='k4'?1:.6;p=mix(p,[24,-8,70,120,-50,-20,34,2,-24,-40],k*big);air=Math.abs(Math.sin((t-a)*9))*(id==='k4'?46:20);face='laugh';}}
  if(i===0){ // the groom shows what hangs between his flowers
    const k=eo((t-q.ARR-.1)/.25)*(1-eo((t-q.k4[0]+.2)/.2));if(k>0){p=mix(p,[-4,-6,-42,-14,-130,-168+Math.sin(t*16)*20,12,4,-12,-14],k);face='grin';if(k>.4)plate=false;}
    const r=eo((t-inL('g1',.5))/.35);if(r>0){p=mix(p,fr[0],r);face='laugh';plate=false;}}
  if(t>q.FZ+.25&&!(i===0&&t>inL('g1',.5))){const k=eo((t-q.FZ-.25)/.2)*(t>q.k5[0]+.3?1-eo((t-q.k5[0]-.3)/.3):1);p=mix(p,[-6,-16,150,176,-150,-176,16,2,-16,-18],k);air=Math.abs(Math.sin((t-q.FZ)*8+i))*54*k;face=t>q.k5[0]+.3?'what':'laugh';plate=false;}
  return {p,air,face,plate};
}
function guest(c:C2,i:number,t0:number){
  const z=frozen(i,t0),t=z?1:t0,g=gpose(i,t0),x=gx(i,t0),pl=g.plate?thali14:undefined;
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,8,80*(1-g.air/300),11,0,0,7);c.fill();
  const o={face:g.face,air:g.air,held:pl} as Partial<Skin>;
  if(i===0)figure(c,x,0,1,1,g.p,dulha14(o));
  else if(i===1)figure(c,x,0,.96,1,g.p,nari(t,5,o));
  else if(i===2)figure(c,x,0,1,1,g.p,jugaad(t,o));
  else if(i===3)aunty(c,x,-g.air*.6,.98,1,{t,arm:z?80:g.air>4?120:55,head:z?-8:Math.sin(t*3)*4,face:z?'what':'calm',col:'#7A3FD1',talk:!z&&asks.some(a=>talk(a,t0))});
  else figure(c,x,0,1.02,1,g.p,neighbour(COL.coral,null,o));
  if(z){const u=sinceF(i,t0),soft=t0<thaw[i]&&t0>thaw[i]-.4?(t0-thaw[i]+.4)/.4:0;ice(c,x+(i===0?42:i===1?4:6),6,i===0?262:184,i===1?450:i===0?420:440,back(u/.16),soft,i*3+1);}
}
// ---------- the boy
const stool=(t:number)=>eo((t-q.k5[0]+.3)/.25);
const gulpK=(t:number)=>cl((t-q.GULP+.32)/.32);
function kid(c:C2,t:number){
  let p:Pose=[0,0,14,20,-14,-8,9,4,-9,-8],face:KidFace='grin',front=false,dir=1,held:any,puff=0,frost=0,air=0,heldA=0;
  const say=(id:string)=>talk(id,t);
  if(t<q.u1[0]){front=true;p=[-3,-6+Math.sin(t*5)*3,60,172,-128,150,9,4,-9,-8];p[4]=-30;p[5]=-10;face=say('a1')?'talk':'sly';held=fingers14(3);p[2]+=Math.sin(t*7)*5;}
  else if(t<q.a2[0]-.1){const d=cl((t-q.W1-.05)/.12)*(1-eo((t-q.W1-.5)/.2));face=t>q.W1?'what':'grin';p=mix([4,-18,30,120,-20,-8,9,4,-9,-8],[10,24,40,150,30,140,30,-20,-10,-40],d);frost=eo((t-q.W1-.12)/.15);}
  else if(t<q.u2[0]-.05){front=true;frost=1-cl((t-q.a2[1])/.2);const k=eo((t-q.a2[0])/.25);p=mix([0,0,14,20,-14,-8,9,4,-9,-8],[2,-4,112+Math.sin(t*9)*6,196+Math.sin(t*9)*8,-60,-150,9,4,-9,-8],k);face=say('a2')?'talk':'sly';}
  else if(t<q.k1[0]-.05){face='what';const s=Math.sin(t*46)*2.2*cl((t-inL('u2',.4))*2);p=[-6+s,-14,20,60,-20,-50,6,2,-6,-4];}
  else if(t<q.u6[1]){face='grin';p=[2,-14,20,70,-24,-60,9,4,-9,-8];
    if(t>q.a3[0]-.1&&t<q.a3[1]+.1){front=true;p=[0,-4,96,150,-30,-10,9,4,-9,-8];face=say('a3')?'talk':'happy';air=Math.abs(Math.sin((t-q.a3[0])*8))*14;held=(cc:C2)=>{cc.beginPath();const m=1.7-.6*cl((t-q.a3[0])/1.6);cc.moveTo(-36*m,-6);cc.lineTo(-22*m,-60*m);cc.lineTo(20*m,-70*m);cc.lineTo(40*m,-10);cc.closePath();cc.lineWidth=16;cc.strokeStyle=COL.ink;cc.stroke();cc.fillStyle=ICE;cc.fill();for(let i=0;i<2;i++){const d=(t*2+i*.5)%1;cc.globalAlpha=1-d;cc.beginPath();cc.arc(-12+i*26,10+d*d*150,10,0,7);cc.fillStyle='#4FB8FF';cc.fill();}};}
    asks.forEach((id,i)=>{const a=q[id][0],b=q[id][1];if(t>a-.08&&t<b+.12){const k=eo((t-a+.08)/.15);p=mix(p,[14,-26,76,130,-70,-130,9,4,-9,-8],k);face='talk';air=Math.abs(Math.sin((t-a)*10))*(10+i*8);}});}
  else if(t<q.k5[0]-.3){p=[-4,-14,150,178,-150,-178,12,2,-12,-10];p[2]+=Math.sin(t*14)*10;p[4]-=Math.sin(t*14)*10;face='happy';air=Math.abs(Math.sin((t-q.FZ)*8))*40;if(t<q.FZ+.25){p=[2,-14,20,70,-24,-60,9,4,-9,-8];face='what';air=0;}}
  else if(t<q.TRAY-.12){dir=-1;p=[...G.advise];p[2]=112;p[3]=158;p[3]+=say('k5')?Math.sin(t*15)*13:0;face=say('k5')?'talk':'sly';held=fingers14(1);}
  else{const g=gulpK(t),near=t<q.GULP-.32;dir=1;front=t>q.GULP-.05;p=[2,2,near?86:lerp(70,100,g),near?88:lerp(80,205,g),-16,-8,9,4,-9,-8];
    if(t>q.GULP){const d=eo((t-q.GULP-.12)/.2);p=mix(p,[0,0,50,-70,-50,70,9,4,-9,-8],d);puff=back((t-q.GULP)/.2)*(t>q.TEAR+.55?1:1);}
    face=t>q.GULP?(say('a4')?'talk':'chew'):near?'sly':'what';
    if(!near&&t<q.GULP)held=(cc:C2)=>{cc.translate(10,-14);gulab14(cc,40);};}
  const st=stool(t);air+=92*st+(st>0&&st<1?Math.sin(st*Math.PI)*60:0);
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(KX,8+(t<q.a1[1]?62:0),t<q.a1[1]?86:52,9,0,0,7);c.fill();
  if(st>0){c.save();c.translate(KX,0);c.scale(1,st);c.lineCap='round';for(const [w,k] of [[24,COL.ink],[11,'#C98A3A']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-34,-80);c.lineTo(-44,-4);c.moveTo(34,-80);c.lineTo(44,-4);c.moveTo(-40,-34);c.lineTo(40,-34);c.stroke();}c.beginPath();c.roundRect(-54,-94,108,20,6);c.lineWidth=12;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=COL.coral;c.fill();c.restore();}
  const near0=1-io((t-q.a1[1]+.05)/.3);
  const r=figure(c,KX-10*near0,62*near0,lerp(KS,.98,near0),dir,p,kid14(t,{face,front,puff,frost,air,held,heldA}));
  // ice creeps up his legs, the question bursts it
  const cr=cl((t-inL('u2',.3))/(q.CRK-inL('u2',.3)));if(cr>0&&t<q.CRK)ice(c,KX,6,112,26+cr*104,1,t>q.k1[0]?cl((t-q.k1[0])/.12):0,4);
  return r;
}
// ---------- uncle
const mouth=(t:number)=>Math.sin(t*22)>-.1?'laugh':'grin';
const lvl=(t:number)=>{let l=0;const S=[.2,.42,.68];q.UP.forEach((u:number,i:number)=>{l=lerp(l,S[i],back((t-u)/.25));});return t>=q.FZ-.03?lerp(l,1,back((t-q.FZ+.03)/.14)):l;};
function uncle(c:C2,t:number){
  let p:Pose=[...G.advise],face:Skin['face']='grin',held=true;const wag=(k=13)=>{p[3]+=Math.sin(t*15)*k;p[1]+=Math.sin(t*7.5)*4;};
  if(t<q.u1[0]){const b=Math.sin(t*3.2);p[0]=-6-b*5;p[1]=-6-b*5;p[3]=166+Math.sin(t*6)*8;face='shut';}
  else if(t<q.u1[1]+.1){wag();const k=eo((t-inL('u1',.75))/.3);p=mix(p,G.lean,k*.8);face=mouth(t);}
  else if(t<q.u2[0]-.1){p=mix(G.shrug,P.laugh,.5+.5*Math.sin(t*9));face='laugh';held=false;}
  else if(t<q.u2[1]+.05){const k=eo((t-q.u2[0]+.1)/.3);p=mix(G.advise,[30,10,44,140,-30,-110,34,2,-12,-24],k);wag(8);face=mouth(t);}
  else{
    p=[...G.advise];face='grin';
    if(asks.some(a=>t>q[a][0]&&t<q[a][1]+.12)){p=mix(G.shrug,P.tremble,talk('k4',t)||talk('k3',t)?.8:.3);face='what';held=false;}
    else if(['u3','u4','u5'].some(a=>talk(a,t))){wag();face=mouth(t);if(talk('u5',t)&&t>q.ARR){p=[-6,0,84,92,-30,-10,12,4,-12,-12];face='laugh';}}
    else if(t>q.u6[0]-.05&&t<q.FZ){const k=t>inL('u6',.6);p=k?mix(P.tremble,G.shrug,.6+.4*Math.sin(t*20)):[-14,-20,40,150,-40,-120,10,4,-10,-10];face=k?'scared':talk('u6',t)&&Math.sin(t*22)>0?'laugh':'what';held=false;}
    else if(t>=q.FZ){p=[...G.advise];face=t>q.GULP?'grin':'what';}
    const l=lvl(t);if(t<q.FZ){const s=Math.sin(t*52)*2.6*l;p=p.map((v,i)=>i>5?[10,4,-10,-10][i-6]:v+s);}
  }
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(UX,8,100,12,0,0,7);c.fill();
  const r=figure(c,UX,0,US,-1,p,gyaani(t>=q.FZ?1:t,{face,...(held?{}:{held:undefined})}));
  const l=lvl(t);if(l>0)ice(c,UX-6,6,250,l*545,1,0,8);
  const h=r.head;
  if(t>q.k3[0]&&t<q.FZ)for(let i=0;i<3;i++){const k=(t*1.3+i/3)%1;c.globalAlpha=1-k;c.fillStyle='#8FD8FF';c.strokeStyle=COL.ink;c.lineWidth=5;c.beginPath();c.arc(h[0]+60+k*40+i*8,h[1]-46+k*k*90-i*10,11,0,7);c.stroke();c.fill();}c.globalAlpha=1;
  if(t<q.u1[0])for(let i=0;i<4;i++){const k=(t*.8+i/4)%1;c.globalAlpha=.9*(1-k)*Math.min(1,k*6);c.fillStyle='#E4F6FF';c.beginPath();c.arc(h[0]-58-k*105,h[1]+66-k*20+Math.sin(i*3+t*4)*9,14+k*30,0,7);c.fill();if(i%2)flake(c,h[0]-80-k*110,h[1]+40-k*50,15,t*2+i);}c.globalAlpha=1;
  if(t>q.TEAR){const k=eo((t-q.TEAR)/.6),x=h[0]-34,y=h[1]+14+k*22;c.fillStyle='#4FB8FF';c.strokeStyle=COL.ink;c.lineWidth=7;c.beginPath();c.moveTo(x,y-30);c.quadraticCurveTo(x+20,y,x,y+13);c.quadraticCurveTo(x-20,y,x,y-30);c.stroke();c.fill();if(k>.95)flake(c,x,y-4,13,0,'#FFFFFF');}
  return r;
}
// ---------- counter with the pyramid
function counter(c:C2,t:number){
  c.lineJoin='round';c.beginPath();c.rect(TX-86,-CH+14,172,CH-14);c.lineWidth=14;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#FFF3DC';c.fill();
  c.save();c.clip();for(let i=0;i<6;i++){c.fillStyle=i%2?'#FFD9E6':'#FFF3DC';c.fillRect(TX-86+i*29,-CH,29,CH);}c.fillStyle=COL.yellow;for(let i=0;i<4;i++){c.beginPath();c.arc(TX-64+i*43,-CH+14,24,0,Math.PI);c.fill();}c.restore();
  c.beginPath();c.roundRect(TX-100,-CH-2,200,20,6);c.lineWidth=12;c.stroke();c.fillStyle='#C98A3A';c.fill();
  const pull=eo((t-q.TRAY)/.25),x=TX-46*pull,eaten=t>q.GULP-.32?1:0;
  c.beginPath();c.ellipse(x,-CH-10,84,13,0,0,7);c.lineWidth=11;c.stroke();c.fillStyle='#DCE6FF';c.fill();
  const rows=[4,3,2,1];let y=-CH-32;rows.forEach((n,r)=>{for(let i=0;i<n;i++){if(eaten&&r===3)continue;c.save();c.translate(x+(i-(n-1)/2)*39,y-r*33);gulab14(c,20);c.restore();}});
}
// ---------- cold waves
function wave(c:C2,x:number,y:number,k:number,s=1){c.save();c.globalAlpha=k;c.lineCap='round';for(let i=0;i<4;i++){const r=(120-i*4)*s,xx=x+i*46*s;for(const [w,cc] of [[30,COL.ink],[17,i%2?ICE:'#FFFFFF']] as [number,string][]){c.strokeStyle=cc;c.lineWidth=w*s*(1-i*.15);c.beginPath();c.arc(xx+r*.7,y,r,Math.PI-.62,Math.PI+.62);c.stroke();}}
  for(let i=0;i<9;i++)flake(c,x+150*s+i*34*s,y+Math.sin(i*2.7)*66*s,(13+rnd(i)*14)*s,x*.01+i);c.restore();}
// ---------- the board of bulbs, screen space
const BY=-468,BW=920,BH=520;
const man=(c:C2,x:number,y:number,s:number,arms:number[][],skirt=false)=>{c.moveTo(x+38*s,y-120*s);c.arc(x,y-120*s,38*s,0,6.283);c.moveTo(x,y-82*s);c.lineTo(x,y+30*s);if(skirt){c.lineTo(x-56*s,y+128*s);c.lineTo(x+56*s,y+128*s);c.lineTo(x,y+30*s);}else{c.lineTo(x-44*s,y+128*s);c.moveTo(x,y+30*s);c.lineTo(x+44*s,y+128*s);}for(const a of arms){c.moveTo(x,y-50*s);for(let i=0;i<a.length;i+=2)c.lineTo(x+a[i]*s,y+a[i+1]*s);}};
const word=(c:C2,s:string,x:number,y:number,size:number,col:string,t:number)=>{c.save();c.font=`${size}px Anton`;c.textAlign='center';c.textBaseline='middle';c.lineJoin=c.lineCap='round';c.globalAlpha=.25;c.strokeStyle=col;c.lineWidth=26;c.strokeText(s,x,y);c.globalAlpha=1;c.fillStyle=col;c.fillText(s,x,y);c.setLineDash([.1,17]);c.lineDashOffset=-Math.floor(t*7)*8;c.strokeStyle='#FFFFFF';c.globalAlpha=.85;c.lineWidth=5;c.strokeText(s,x,y);c.restore();};
function pics(c:C2,t:number){
  const wipe=(a:number,fn:()=>void)=>{const k=eo((t-a)/.35);if(k<=0)return;c.save();c.beginPath();c.rect(-BW/2,-BH/2,BW*k,BH);c.clip();fn();c.restore();};
  if(t<q.u3[0])wipe(q.u2[0],()=>{const e=t>inL('u2',.62);led14(c,COL.yellow,t,()=>{c.beginPath();man(c,-190,60,1.15,[[70,-90,120,-70],[60,-30,120,-50]]);});
    led14(c,'#FF9A5E',t,()=>{c.beginPath();if(e){c.arc(100,-10,150,-2.35,2.35);for(let i=0;i<3;i++)c.arc(-5+((i%2)?-8:14),70-i*76,42,1.4,-1.4,true);}else c.arc(100,-10,150,0,6.283);},18,29);
    led14(c,'#FFFFFF',t,()=>{c.beginPath();c.arc(100,-10,108,-1.35,-.5);},13);});
  else if(t<q.u4[0])wipe(q.u3[0],()=>{const w=Math.sin(t*20)*7;led14(c,COL.yellow,t,()=>{c.beginPath();c.arc(0,-165,62,0,6.283);c.moveTo(0,-100);c.moveTo(-38,215);c.lineTo(-38,150);c.moveTo(38,215);c.lineTo(38,150);c.moveTo(-60,-70);c.lineTo(-170,20);c.lineTo(-104,60);c.moveTo(60,-70);c.lineTo(170,20);c.lineTo(104,60);c.moveTo(-20,-138);c.arc(0,-130,20,3.3,6.1);c.moveTo(-22,-178);c.lineTo(-21,-177);c.moveTo(22,-178);c.lineTo(23,-177);});
    led14(c,'#FF9A5E',t,()=>{c.beginPath();c.arc(0,30,122,0,6.283);},17,27);led14(c,'#FF4D6D',t,()=>{c.beginPath();c.moveTo(-76+w,50);c.lineTo(-40+w,-14);c.lineTo(-8+w,60);c.lineTo(26+w,-14);c.lineTo(72+w,50);},20,22);
    for(const s of[-1,1])led14(c,'#FF4D6D',t,()=>{c.beginPath();for(const r of[0,60]){c.moveTo(s*(230+r),-60);c.lineTo(s*(275+r),-10);c.lineTo(s*(230+r),40);c.lineTo(s*(275+r),90);}},14,24);});
  else if(t<q.u5[0])wipe(q.u4[0],()=>{const b=Math.abs(Math.sin(t*7))*12;led14(c,'#7FE3FF',t,()=>{c.beginPath();man(c,-170,20-b,1.45,[[-64,10],[70,0,96,44]]);});
    led14(c,'#FFFFFF',t,()=>{c.beginPath();c.moveTo(-216,-60-b);c.lineTo(-250,110-b);c.lineTo(-90,110-b);c.lineTo(-124,-60-b);},13);
    led14(c,'#FF4D6D',t,()=>{c.beginPath();c.moveTo(-196,-78-b);c.quadraticCurveTo(-190,10-b,-170,20-b);c.quadraticCurveTo(-150,10-b,-144,-78-b);c.moveTo(-170,20-b);c.lineTo(-170,46-b);c.moveTo(-154,62-b);c.arc(-170,62-b,16,0,6.283);},15,20);
    led14(c,COL.yellow,t,()=>{c.beginPath();c.rect(-46,84-b,150,104);c.moveTo(0,84-b);c.lineTo(0,56-b);c.lineTo(58,56-b);c.lineTo(58,84-b);});
    word(c,'DOCTOR',210,-110,130,COL.yellow,t);});
  else if(t<q.ARR)wipe(q.u5[0],()=>{const s=1+.1*Math.sin(t*12);led14(c,'#7FE3FF',t,()=>{c.beginPath();man(c,-210,40,1.35,[[-50,10],[80,-20,110,-60]]);});led14(c,'#FF7AB6',t,()=>{c.beginPath();man(c,210,40,1.35,[[50,10],[-80,-20,-110,-60]],true);});
    led14(c,'#FF4D6D',t,()=>{c.beginPath();c.moveTo(0,-40*s);c.bezierCurveTo(-90*s,-110*s,-60*s,-190*s,0,-140*s);c.bezierCurveTo(60*s,-190*s,90*s,-110*s,0,-40*s);},17,24);
    for(const x of[-210,210])led14(c,COL.yellow,t,()=>{c.beginPath();c.moveTo(x-46,-54);c.quadraticCurveTo(x,70,x+46,-54);},17,22);});
  else if(t<q.u6[0]){const b=Math.sin(t*14)*16;word(c,'AAJ! YAHIN!',0,-142,142,COL.yellow,t);led14(c,'#FF4D6D',t,()=>{c.beginPath();c.moveTo(-50,-30+b);c.lineTo(50,-30+b);c.lineTo(50,90+b);c.lineTo(120,90+b);c.lineTo(0,215+b);c.lineTo(-120,90+b);c.lineTo(-50,90+b);c.closePath();},20,26);}
  else if(t<q.QM){for(let i=0;i<3;i++){const on=Math.floor(t*6)%3===i;c.fillStyle=on?COL.yellow:'#5A4A2A';c.beginPath();c.arc(-160+i*160,0,on?46:34,0,7);c.fill();if(on){c.globalAlpha=.2;c.beginPath();c.arc(-160+i*160,0,80,0,7);c.fill();c.globalAlpha=1;}}}
  else if(t<q.FZ){const d=t>q.DARK&&Math.sin(t*47)>.2?.25:1;c.globalAlpha=d;word(c,'?',Math.sin(t*30)*5,34,400,'#FF4D6D',t);c.globalAlpha=1;}
  else if(t>PARTY){const k=back((t-PARTY)/.3),R=118*k*(1+.05*Math.sin(t*13));led14(c,'#FF9A5E',t,()=>{c.beginPath();c.arc(0,0,R,0,6.283);},19,27);led14(c,'#FFFFFF',t,()=>{c.beginPath();c.arc(0,0,R*.68,-2.6,-1.7);},13);led14(c,COL.yellow,t,()=>{c.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6+t*.5;c.moveTo(Math.cos(a)*165*k,Math.sin(a)*165*k);c.lineTo(Math.cos(a)*225*k,Math.sin(a)*225*k);}},16,29);}
}
const PARTY=q.FZ+.85;
function board(c:C2,t:number){
  const k=back((t-q.DROP)/.4),up=eo((t-q.k5[0]+.35)/.3);if(k<=0||up>=1)return;const y=lerp(-1300,BY,k)-up*900+Math.sin(t*2)*4;
  c.save();c.translate(0,y);c.strokeStyle=COL.ink;c.lineWidth=16;for(const x of[-330,330]){c.beginPath();c.moveTo(x,-900);c.lineTo(x,-BH/2);c.stroke();}
  c.beginPath();c.roundRect(-BW/2,-BH/2,BW,BH,30);c.fillStyle='#0A0C22';c.fill();c.lineWidth=16;c.strokeStyle='#E8A91C';c.stroke();
  const dark=t>q.FZ&&t<PARTY;c.save();c.clip();c.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<19;i++)for(let j=0;j<10;j++){c.beginPath();c.arc(-BW/2+28+i*48,-BH/2+40+j*49,7,0,7);c.fill();}pics(c,t);c.restore();
  for(let i=0;i<44;i++){const a=i/44*2*(BW+BH);let x,yy;if(a<BW){x=-BW/2+a;yy=-BH/2;}else if(a<BW+BH){x=BW/2;yy=-BH/2+a-BW;}else if(a<2*BW+BH){x=BW/2-(a-BW-BH);yy=BH/2;}else{x=-BW/2;yy=BH/2-(a-2*BW-BH);}
    const on=!dark&&(i+Math.floor(t*6))%3>0;c.fillStyle=on?'#FFF1A8':'#6B4A10';c.beginPath();c.arc(x,yy,on?11:9,0,7);c.fill();}
  if(t>q.FZ&&t<q.FZ+.5)for(let i=0;i<16;i++){const u=t-q.FZ,a=rnd(i)*6.28;c.fillStyle=COL.yellow;c.globalAlpha=1-u*2;c.beginPath();c.arc(rnd(i,2)*700-350+Math.cos(a)*u*300,rnd(i,3)*360-180+Math.sin(a)*u*300+u*u*900,9,0,7);c.fill();}
  c.restore();
}
// ---------- tent
function tent(c:C2,t:number,cx:number){
  const g=c.createLinearGradient(0,-960,0,500);g.addColorStop(0,'#3A0F4F');g.addColorStop(1,'#A3205F');c.fillStyle=g;c.fillRect(-540,-960,1080,1920);
  c.save();c.translate(-cx*.35,0);for(let i=-7;i<7;i++){const x=i*210;c.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.10)';c.beginPath();c.moveTo(x,-960);c.quadraticCurveTo(x+60,-300,x+10,440);c.lineTo(x+200,440);c.quadraticCurveTo(x+260,-300,x+210,-960);c.fill();}
  for(let r=0;r<3;r++)for(let i=-6;i<7;i++){const x0=i*300+r*90,y0=-880+r*190;c.strokeStyle='rgba(20,5,40,.5)';c.lineWidth=5;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x0+150,y0+150,x0+300,y0);c.stroke();
    for(let k=1;k<7;k++){const f=k/7,x=x0+300*f,y=y0+300*f*(1-f)*1+0;const on=Math.sin(t*5+k*2+i+r)>-.3;c.fillStyle=on?['#FFD21F','#FFF3DC','#FF9A5E'][k%3]:'#7A3A5A';c.beginPath();c.arc(x,y+6,on?10:7,0,7);c.fill();}}
  c.restore();
}
function floor(c:C2){c.fillStyle='#2A0B33';c.fillRect(-3000,0,6000,1600);c.fillStyle='#D12B4B';c.fillRect(-3000,0,6000,74);c.fillStyle='#E8A91C';c.fillRect(-3000,0,6000,9);c.fillRect(-3000,66,6000,8);}
// ---------- camera
const K:number[][]=[[0,205,1.4],[q.a1[1],196,1.47],[q.u1[0]+.12,90,1.12],[q.W1,60,1.12],[q.F1[4],-520,.92],[q.F1[4]+.12,-520,.92],[q.a2[0]+.12,60,1.55],[q.a2[1],50,1.62],[q.u2[0]+.15,165,1.3],[q.u2[1],150,1.38],[q.k1[0]+.12,70,1.62],[q.k1[1],70,1.66],[q.u3[0]+.18,70,1.08],[q.M1+.2,60,1.1],[q.a3[0]+.12,0,1.5],[q.a3[1],0,1.56],[q.k2[0]+.1,115,1.2],[q.k2[1],115,1.23],[q.u4[0]+.2,-70,.9],[q.u4[1]+.1,-85,.9],[q.k3[0]+.12,-60,.98],[q.k3[1],-40,1.02],[q.u5[0]+.2,90,1.1],[q.ARR,90,1.12],[q.ARR+.25,-140,1.4],[q.M3-.02,-145,1.46],[q.k4[0]+.1,-235,.68],[q.k4[1],-235,.71],[q.u6[0]+.2,150,1.16],[q.FZ-.05,165,1.3],[q.FZ+.3,165,1.24],[q.FZ+.75,-120,.8],[inL('g1',.4),-120,.82],[inL('g1',.6),10,1.12],[q.g1[1],10,1.14],[q.k5[0]+.12,40,1.4],[q.W2-.05,30,1.46],[q.W2+.3,-200,.76],[q.TRAY-.2,-200,.77],[q.TRAY+.1,212,1.5],[END,206,1.62]];
const cam=(t:number)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],p=b[0]>a[0]?io((t-a[0])/(b[0]-a[0])):0;return [lerp(a[1],b[1],p),lerp(a[2],b[2],p)];};
const CONF=['#FFD21F','#FF5B3D','#36CFA8','#FFF3DC','#7FE3FF'];
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill('#3A0F4F');
  view.add(<Draw fn={c=>{const t=time(),[cx,z]=cam(t),[sx,sy]=shake(t,[q.F1[0],q.F1[1],q.F1[2],q.F1[3],q.F1[4],q.CRK,q.M1,q.M2,q.M3,q.k4[0]+.05,q.FZ,q.FZ+.05,q.F2[0],q.F2[2],q.F2[4]],16);
    c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();tent(c,t,cx);board(c,t);
    c.save();c.translate(sx,sy);c.translate(0,GY);c.scale(z,z);c.translate(-cx,0);floor(c);
    for(let i=4;i>=0;i--)guest(c,i,t);
    X.forEach((x,i)=>shards(c,x,0,190,430,t-thaw[i]));
    uncle(c,t);counter(c,t);
    if(t<q.a1[1]+.3){const f=q.MOTH,u=t-f,k=cl(t/f),mx=lerp(60,258,io(k)),my=-430+Math.sin(k*9)*46-20*k,land=-322;c.save();if(u<0){c.translate(mx,my);c.rotate(Math.sin(t*7)*.3);c.scale(1.7,1.7);moth9(c,t);}
      else{const y=u<.18?my:Math.min(land+0,my+1500*(u-.18)**2),d=u-.18-Math.sqrt(Math.max(0,(land-my)/1500));const bx=258-(d>0?eo(d/.5)*50:0),by=d>0?land+Math.abs(Math.sin(cl(d/.5)*Math.PI))*-44+eo(d/.5)*0:y;c.translate(bx,by);c.rotate(d>0?-eo(d/.5)*Math.PI/2:0);c.scale(1.7,1.7);moth9(c,1);c.lineJoin='round';c.beginPath();c.roundRect(-36,-36,72,66,10);c.fillStyle='rgba(150,220,255,.5)';c.fill();c.lineWidth=12;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=6;c.strokeStyle='#FFFFFF';c.stroke();}c.restore();}
    kid(c,t);shards(c,KX,0,100,120,t-q.CRK);
    if(t>q.W1&&t<q.F1[4]+.1){const x=330-(t-q.W1-.1)*1500;wave(c,x-90,-350,cl((t-q.W1)/.08)*cl((q.F1[4]+.1-t)/.12));}
    if(t>q.W2&&t<q.F2[4]+.1){const x=35-(t-q.W2-.05)*2600;wave(c,x-90,-300,cl((t-q.W2)/.05)*cl((q.F2[4]+.1-t)/.1),.8);}
    if(t>q.ARR+.15&&t<q.k4[0]-.1){const u=t-q.ARR-.15,k=back(u/.25),rr=(44+5*Math.sin(t*14))*k;c.lineCap='round';for(const [w,cc] of [[17,COL.ink],[9,COL.yellow]] as [number,string][]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();c.arc(X[0]+2,-226,rr,0,7);c.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4+.4;c.beginPath();c.moveTo(X[0]+2+Math.cos(a)*(rr+20),-226+Math.sin(a)*(rr+20));c.lineTo(X[0]+2+Math.cos(a)*(rr+38),-226+Math.sin(a)*(rr+38));c.stroke();}}}
    if(t>q.u1[0]+.15&&t<q.u1[1]){const k=back((t-q.u1[0]-.15)/.2)*cl((q.u1[1]-t)/.1);tag(c,'DULHA',X[0]+10,-462,62,COL.coral,COL.cream,-3,k);}
    // plates in the air
    const gu=t-q.FZ-.35;if(gu>0&&t<q.k5[0])X.forEach((x,i)=>{if(i===3)return;c.save();const dn=gu>1.27;c.translate(x+30+i*6,dn?6:-330-900*gu+900*gu*gu);if(!dn){c.rotate(gu*(7+i));c.scale(1,Math.abs(Math.cos(gu*9+i))*.8+.2);}thali14(c);c.restore();});
    c.restore();
    if(gu>-.1&&t<q.W2)for(let i=0;i<60;i++){const u=gu+.1,x=rnd(i,1)*1100-550+Math.sin(u*3+i)*40,y=-1000-rnd(i,2)*900+u*(560+rnd(i,3)*300);if(y>420)continue;c.save();c.translate(x,y);c.rotate(u*5+i);c.scale(1,Math.cos(u*9+i));c.fillStyle=CONF[i%5];c.fillRect(-13,-8,26,16);c.restore();}
    // words
    if(t<q.a1[1]+.15){const o=eo((t-q.a1[1])/.15)*900,p=1+.06*Math.max(0,1-t/.2);tag(c,'3 SHABD',-o,-615,182,COL.yellow,COL.ink,-3,p);tag(c,'KAAFI HAIN!',o,-424,108,COL.coral,COL.cream,2,p*(1+.02*Math.sin(t*8)));}
    const ask=(id:string,y:number,s:number,rot:number)=>{const u=t-q[id][0];if(u<0||t>q[id][1]+.2)return;tag(c,'PHIR KYA HUA?',0,y,s,COL.yellow,COL.ink,rot,back(u/.2)*(1+.02*Math.sin(t*20)));};
    ask('k1',535,104,-2);ask('k2',535,130,2);ask('k3',518,156,-2);
    {const u=t-q.k4[0];if(u>0&&t<q.k4[1]+.3){const j=()=>Math.sin(t*50)*5*cl(1-u);tag(c,'PHIR KYA',j(),-560,222,COL.yellow,COL.ink,-3,back(u/.18));tag(c,'HUA?!',-j(),-250,270,COL.coral,COL.cream,3,back((u-.3)/.18));}}
    if(t>q.FZ&&t<q.FZ+.7)tag(c,'KADAAAK!',0,-470,190,COL.cream,COL.ink,-5,(t-q.FZ<.12?1.5-.5*(t-q.FZ)/.12:1)*cl((q.FZ+.7-t)/.1));
    c.restore();
  }}/>);
  const caps=captions(view,CAP,q,END,545);
  yield* all(time(END,END,linear),caps());
});
