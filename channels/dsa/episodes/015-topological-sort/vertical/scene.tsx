import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end as number,ORDER=cue.order as string[],WEAR=cue.wear as number[],SNAP=cue.snap as Record<string,number>,ENTER=cue.enter as Record<string,number>,TRIES=cue.tries as string[][];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;type Pt=number[];
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,GREEN='#58D66B',I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,WALL='#FF6B4A',FLOOR='#D9432A',SUIT='#2F4BE0',STEEL='#A9DCEB',WOOD='#8A4B22';
const CAP:Cap[]=[
 ['a1',0,'ROBOT KO BOLA'],['a1',.26,'*TAYYAR HO JA!*'],['a1',.48,'USNE *CHADDI*'],['a1',.7,'PANT KE *UPAR* PEHEN LI'],
 ['a2',0,'AUR MOZE?'],['a2',.45,'*JOOTON KE UPAR!*'],
 ['a3',0,'KAPDE 8, ORDER *40 HAZAAR*'],['a3',.4,'SAHI, SIRF *192!*'],['a3',.64,'TOH ROBOT KO'],['a3',.76,'*SAHI ORDER* MILE KAISE?'],
 ['b1',0,'HAR KAPDE PE LIKHO'],['b1',.38,'PEHLE *KITNE KAPDON KA* INTEZAAR'],
 ['b2',0,'CHADDI? *ZERO*'],['b2',.5,'BELT? *2*'],['b2',.68,'*PANT* AUR *SHIRT* KA'],
 ['b3',0,'AB *LINE* MEIN WAHI LAGEGA'],['b3',.6,'JISKA *ZERO* HAI'],
 ['c1',0,'CHADDI PEHNI?'],['c1',.28,'PANT KA INTEZAAR *KHATAM*'],['c1',.73,'*LINE MEIN LAGO!*'],
 ['c2',0,'SHIRT PEHNI? *TIE FREE*'],['c2',.5,'PAR BELT?'],['c2',.6,'ABHI *1 BAAKI*, RUKO!'],
 ['c3',0,'PHIR MOZE. PHIR *PANT*'],['c3',.4,'AUR AB *BELT* BHI FREE'],['c3',.82,'*JOOTE* BHI!'],
 ['c4',0,'TIE, BELT, JOOTE'],['c4',.32,'AUR AAKHIR MEIN, *COAT*'],['c4',.79,'*HERO!*'],
 ['d1',0,'ISE KEHTE HAIN'],['d1',.48,'*TOPOLOGICAL SORT*'],
 ['d2',0,'LINE WAHI, *BFS* WALI'],['d2',.28,'BAS EK *GUARD* BADH GAYA'],['d2',.46,'*ZERO* NAHI, TOH *ENTRY* NAHI!'],
 ['g1',0,'AB *TUM* BATAO'],['g1',.26,'SIRF CHADDI, PANT, MOZE, JOOTE'],['g1',.8,'*NIYAM WAHI*'],
 ['g2',0,'PEHENNE KE *SAHI ORDER*, KITNE?'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0.01)return;c.save();c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;z=Math.min(z,(478-Math.abs(x))*2/(w-size*.6));c.translate(x,y);c.rotate(rot);c.scale(z,z);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1));
const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
const ol=(c:Cx,f:string,w=8)=>{c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const cross=(c:Cx,x:number,y:number,r:number,z=1,w=20,col='#FFFFFF')=>{if(z<=0.01)return;r*=z;for(const [l,k] of [[w*2,I],[w,col]] as [number,string][]){line(c,[[x-r,y-r],[x+r,y+r]],l*z,k);line(c,[[x+r,y-r],[x-r,y+r]],l*z,k);}};
const tick=(c:Cx,x:number,y:number,r:number,z=1,w=20)=>{if(z<=0.01)return;r*=z;for(const [l,k] of [[w*2,I],[w,GREEN]] as [number,string][])line(c,[[x-r,y],[x-r*.25,y+r*.75],[x+r,y-r*.8]],l*z,k);};

// ---------- robot. Origin at the waist, about 860 tall at scale 1. pose = elbow and hand of the right side, mirrored
type Pose=number[];
const HIPS:Pose=[232,-75,128,12],DOWN:Pose=[176,-85,190,30],SHY:Pose=[192,-45,34,62],CHEER:Pose=[215,-215,235,-355],TPOSE:Pose=[190,-120,222,-40];
const mix=(a:Pose,b:Pose,u:number)=>a.map((v,i)=>lerp(v,b[i],cl(u)));
type Mood='proud'|'shy'|'dizzy'|'happy'|'cool'|'strict';
const arm=(c:Cx,p:Pose,k:number,w:number,col:string,to=1)=>{const s=[k*108,-178],e=[k*p[0],p[1]],h=[lerp(k*p[0],k*p[2],to),lerp(p[1],p[3],to)];line(c,[s,e,h],w+15,I);line(c,[s,e,h],w,col);};
function bare(c:Cx,p:Pose,mood:Mood,t:number,cap=false){
  c.save();
  line(c,[[0,-425],[0,-470]],12,I);c.beginPath();c.arc(0,-482,17,0,7);ol(c,Math.sin(t*9)>0?YE:OR,8);
  for(const k of[-1,1]){line(c,[[k*54,40],[k*54,330]],71,I);line(c,[[k*54,40],[k*54,330]],56,STEEL);c.strokeStyle=I;c.lineWidth=5;c.beginPath();c.moveTo(k*54-28,195);c.lineTo(k*54+28,195);c.stroke();
    c.beginPath();c.roundRect(k*66-54,322,108,54,24);ol(c,'#6FA9BC');}
  c.beginPath();c.rect(-26,-250,52,50);ol(c,'#6FA9BC');
  c.beginPath();c.roundRect(-104,-218,208,300,44);ol(c,STEEL);c.fillStyle='#6FA9BC';for(const y of[-120,-92,-64])c.fillRect(-44,y,88,12);
  for(const k of[-1,1])arm(c,p,k,40,STEEL);
  // head
  for(const k of[-1,1]){c.beginPath();c.roundRect(k*130-16,-368,32,62,12);ol(c,OR);}
  c.beginPath();c.roundRect(-122,-428,244,184,50);ol(c,STEEL);c.beginPath();c.roundRect(-96,-402,192,132,34);c.fillStyle=I;c.fill();
  c.strokeStyle=c.fillStyle=mood==='dizzy'?YE:'#7DF9FF';c.lineWidth=11;c.lineCap=c.lineJoin='round';const bl=(t%2.3)<.1?.15:1;
  for(const k of[-1,1]){const x=k*42,y=-350;c.beginPath();
    if(mood==='proud'||mood==='happy'){c.arc(x,y+8,17,Math.PI,0);c.stroke();}
    else if(mood==='dizzy'){for(let i=0;i<=26;i++){const a=i*.42+t*7*k,r=i*.82;i?c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):c.moveTo(x,y);}c.lineWidth=6;c.stroke();c.lineWidth=11;}
    else if(mood==='shy'){c.ellipse(x+Math.sin(t*4)*7,y,11,14*bl,0,0,7);c.fill();c.fillStyle='#FF8FD0';c.beginPath();c.arc(k*68,-316,12,0,7);c.fill();c.fillStyle='#7DF9FF';}
    else{c.ellipse(x,y,13,16*bl,0,0,7);c.fill();if(mood==='strict'){c.beginPath();c.moveTo(x-18*k*-1,y-20);c.lineTo(x-18*k,y-30+20);c.stroke();}}}
  c.beginPath();
  if(mood==='proud'||mood==='happy'||mood==='cool'){c.arc(0,-318,30,.25,Math.PI-.25);c.stroke();}
  else if(mood==='shy'){c.moveTo(-18,-302);c.quadraticCurveTo(-9,-312,0,-302);c.quadraticCurveTo(9,-292,18,-302);c.stroke();}
  else if(mood==='dizzy'){c.ellipse(0,-298,15,10+Math.sin(t*12)*3,0,0,7);c.stroke();}
  else{c.moveTo(-20,-300);c.lineTo(20,-300);c.stroke();}
  if(cap){c.beginPath();c.moveTo(-118,-412);c.quadraticCurveTo(-140,-500,0,-506);c.quadraticCurveTo(140,-500,118,-412);c.closePath();ol(c,'#C9A56B');c.beginPath();c.roundRect(-136,-428,272,30,14);ol(c,I);c.beginPath();c.arc(0,-458,17,0,7);ol(c,YE,6);}
  c.restore();
}
const hands=(c:Cx,p:Pose)=>{for(const k of[-1,1]){c.beginPath();c.arc(k*p[2],p[3],29,0,7);ol(c,'#6FA9BC',8);}};
// ---------- the clothes, drawn on the robot's own coordinates
const CEN:Record<string,Pt>={CHADDI:[0,50,.5],PANT:[0,152,.33],BELT:[0,-8,.5],SHIRT:[0,-82,.32],TIE:[0,-118,.56],COAT:[0,-76,.31],MOZE:[0,300,.5],JOOTE:[0,352,.52]};
const heart=(c:Cx,x:number,y:number,s:number)=>{c.beginPath();c.moveTo(x,y+s);c.bezierCurveTo(x-s*1.7,y-s*.2,x-s*.8,y-s*1.3,x,y-s*.4);c.bezierCurveTo(x+s*.8,y-s*1.3,x+s*1.7,y-s*.2,x,y+s);c.fillStyle=OR;c.fill();};
function wear(c:Cx,g:string,p:Pose,over=false,pull=0){
  c.save();c.lineJoin=c.lineCap='round';
  if(g==='CHADDI'){const u=-20-pull*62;c.beginPath();c.moveTo(-113,-14);c.quadraticCurveTo(0,u,113,-14);c.lineTo(117,46);c.quadraticCurveTo(62,62,26,116);c.lineTo(-26,116);c.quadraticCurveTo(-62,62,-117,46);c.closePath();ol(c,YE);
    c.strokeStyle=OR;c.lineWidth=13;c.beginPath();c.moveTo(-104,-2);c.quadraticCurveTo(0,u+13,104,-2);c.stroke();for(const [x,y] of [[-66,32],[0,30],[66,32],[-26,72],[26,72]])heart(c,x,y,13);}
  if(g==='PANT'){c.beginPath();c.moveTo(-116,-24);c.lineTo(116,-24);c.lineTo(112,332);c.lineTo(10,332);c.lineTo(0,122);c.lineTo(-10,332);c.lineTo(-112,332);c.closePath();ol(c,SUIT);c.strokeStyle='#1B2FA8';c.lineWidth=6;for(const k of[-1,1]){c.beginPath();c.moveTo(k*60,120);c.lineTo(k*61,322);c.moveTo(k*106,20);c.lineTo(k*76,46);c.stroke();}}
  if(g==='BELT'){c.beginPath();c.roundRect(-121,-27,242,37,8);ol(c,WOOD);c.beginPath();c.roundRect(-30,-34,60,51,9);ol(c,YE,7);c.fillStyle=WOOD;c.fillRect(-14,-18,28,19);}
  if(g==='SHIRT'){for(const k of[-1,1])arm(c,p,k,58,'#FFFFFF',.74);c.beginPath();c.moveTo(-70,-222);c.lineTo(70,-222);c.lineTo(114,-188);c.lineTo(114,52);c.lineTo(-114,52);c.lineTo(-114,-188);c.closePath();ol(c,'#FFFFFF');
    c.strokeStyle='#B9C6E8';c.lineWidth=5;c.beginPath();c.moveTo(0,-190);c.lineTo(0,48);c.stroke();c.fillStyle=I;for(const y of[-140,-90,-40,12]){c.beginPath();c.arc(0,y,6,0,7);c.fill();}
    for(const k of[-1,1]){c.beginPath();c.moveTo(0,-198);c.lineTo(k*58,-236);c.lineTo(k*66,-178);c.closePath();ol(c,'#FFFFFF',6);}}
  if(g==='TIE'){c.beginPath();c.moveTo(-17,-172);c.lineTo(17,-172);c.lineTo(33,-62);c.lineTo(0,-24);c.lineTo(-33,-62);c.closePath();ol(c,'#E8336D',7);c.strokeStyle=CR;c.lineWidth=8;c.beginPath();c.moveTo(-18,-112);c.lineTo(20,-132);c.moveTo(-24,-74);c.lineTo(25,-98);c.stroke();c.beginPath();c.moveTo(-26,-210);c.lineTo(26,-210);c.lineTo(17,-172);c.lineTo(-17,-172);c.closePath();ol(c,'#E8336D',7);}
  if(g==='COAT'){for(const k of[-1,1])arm(c,p,k,66,SUIT,.62);for(const k of[-1,1]){c.beginPath();c.moveTo(k*62,-228);c.lineTo(k*124,-192);c.lineTo(k*127,84);c.lineTo(k*26,84);c.lineTo(k*2,2);c.lineTo(k*4,-34);c.closePath();ol(c,SUIT);
      c.beginPath();c.moveTo(k*62,-228);c.lineTo(k*90,-150);c.lineTo(k*66,-134);c.lineTo(k*4,-34);c.closePath();ol(c,'#1B2FA8',6);}
    c.beginPath();c.arc(0,-14,11,0,7);ol(c,YE,5);c.fillStyle=CR;c.beginPath();c.moveTo(62,-108);c.lineTo(100,-108);c.lineTo(94,-134);c.lineTo(82,-118);c.lineTo(72,-136);c.closePath();c.fill();}
  if(g==='MOZE')for(const k of[-1,1]){const e=over?9:0,w=over?Math.sin(pull*9+k)*7:0;c.beginPath();c.moveTo(k*54-38-e,214);c.lineTo(k*54+38+e,214);c.lineTo(k*54+36+e,316);c.quadraticCurveTo(k*(66)+56+e+(k>0?22+w:0),322,k*66+54+e+(k>0?26+w:0),352);c.quadraticCurveTo(k*66+50,384+e,k*66,384+e);c.quadraticCurveTo(k*66-50,384+e,k*66-54-e-(k<0?26+w:0),352);c.quadraticCurveTo(k*66-56-e-(k<0?22+w:0),322,k*54-36-e,316);c.closePath();ol(c,GREEN);
      c.save();c.clip();c.fillStyle='#FFFFFF';for(const y of[232,264,296])c.fillRect(k*54-60,y,120,13);c.fillStyle='#1F8F46';c.beginPath();c.arc(k*150,360,46,0,7);c.fill();c.restore();}
  if(g==='JOOTE')for(const k of[-1,1]){c.beginPath();c.moveTo(k*54-44,306);c.lineTo(k*54+44,306);c.quadraticCurveTo(k*66+62,326,k*66+(k>0?78:62),368);c.lineTo(k*66-(k<0?78:62),368);c.quadraticCurveTo(k*66-62,326,k*54-44,306);c.closePath();ol(c,WOOD);c.beginPath();c.roundRect(k*66-70-(k<0?12:0),364,152,22,9);ol(c,CR,7);c.strokeStyle=CR;c.lineWidth=6;for(const y of[322,340]){c.beginPath();c.moveTo(k*60-18,y);c.lineTo(k*60+18,y+4);c.stroke();}}
  c.restore();
}
function robot(c:Cx,x:number,y:number,s:number,worn:string[],p:Pose,mood:Mood,t:number,o:{rot?:number,pull?:number,sock?:number,cap?:boolean,glass?:number}={}){
  c.save();c.translate(x,y);c.rotate(o.rot??0);c.scale(s,s);bare(c,p,mood,t,o.cap);
  worn.forEach((g,i)=>wear(c,g,p,g==='MOZE'&&worn.indexOf('JOOTE')>=0&&worn.indexOf('JOOTE')<i,g==='CHADDI'?o.pull??0:g==='MOZE'?o.sock??0:0));hands(c,p);
  if(o.glass!==undefined&&o.glass>0){const gy=lerp(-900,-352,o.glass);c.fillStyle=I;for(const k of[-1,1]){c.beginPath();c.roundRect(k*50-44,gy-26,88,58,[8,8,30,30]);ol(c,'#1A1A1A',9);c.strokeStyle='#FFFFFF';c.lineWidth=7;c.beginPath();c.moveTo(k*50-22,gy+10);c.lineTo(k*50-4,gy-12);c.stroke();}line(c,[[-122,gy-18],[122,gy-18]],14,I);}
  c.restore();
}
// ---------- one garment as an icon in a round tag
function icon(c:Cx,g:string,x:number,y:number,r:number,bg=CR,z=1,rot=0){if(z<=.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z*r/74,z*r/74);c.beginPath();c.arc(0,0,74,0,7);ol(c,bg,9);const k=CEN[g];c.scale(k[2],k[2]);c.translate(-k[0],-k[1]);wear(c,g,TPOSE);c.restore();}
function badge(c:Cx,x:number,y:number,n:number|string,z=1,r=35){if(z<=.01)return;c.save();c.translate(x,y);c.scale(z,z);c.beginPath();c.arc(0,0,r,0,7);ol(c,n===0?GREEN:n==='?'?CR:YE,8);text(c,''+n,0,0,r*1.45,I);c.restore();}
const SLOT:Record<string,Pt>={CHADDI:[-385,-505],PANT:[-385,-298],JOOTE:[-385,-91],MOZE:[-385,116],TIE:[385,-505],SHIRT:[385,-298],BELT:[385,-91],COAT:[385,116]};
const RULES:[string,string][]=[['CHADDI','PANT'],['PANT','JOOTE'],['MOZE','JOOTE'],['SHIRT','TIE'],['SHIRT','BELT'],['BELT','COAT'],['TIE','COAT'],['PANT','BELT']];
const bez=(a:Pt,m:Pt,b:Pt,u:number)=>[(1-u)**2*a[0]+2*u*(1-u)*m[0]+u*u*b[0],(1-u)**2*a[1]+2*u*(1-u)*m[1]+u*u*b[1]];
function curve(a:string,b:string):[Pt,Pt,Pt]{const A=SLOT[a],B=SLOT[b];if(a==='PANT'&&b==='BELT')return[[-303,-280],[0,-150],[284,-104]];
  if(a==='SHIRT'&&b==='TIE')return[[446,-362],[512,-408],[466,-456]];if(a==='BELT'&&b==='COAT')return[[446,-30],[520,8],[474,46]];const k=A[0]<0?1:-1,d=Math.sign(B[1]-A[1]),far=Math.abs(B[1]-A[1])>300;return far?[[A[0]+k*76,A[1]+20],[A[0]+k*245,(A[1]+B[1])/2],[B[0]+k*100,B[1]-14]]:[[A[0]+k*66,A[1]+d*42],[A[0]+k*160,(A[1]+B[1])/2],[B[0]+k*90,B[1]-d*48]];}
function arrow(c:Cx,k:[Pt,Pt,Pt],u:number,col:string,w=13){if(u<=0)return;const p:Pt[]=[];for(let i=0;i<=20;i++)p.push(bez(k[0],k[1],k[2],i/20*u));const e=p[20],f=p[17],a=Math.atan2(e[1]-f[1],e[0]-f[0]);
  const head=(s:number,cc:string)=>{c.save();c.translate(e[0],e[1]);c.rotate(a);c.beginPath();c.moveTo(s*1.15,0);c.lineTo(-s*.75,-s);c.lineTo(-s*.75,s);c.closePath();c.lineJoin='round';c.lineWidth=6;c.strokeStyle=c.fillStyle=cc;c.fill();c.stroke();c.restore();};
  line(c,p,w+12,I);head(w*2+4,I);line(c,p,w,col);head(w*2-5,col);}
const NUM:Record<string,number>={CHADDI:0,SHIRT:0,MOZE:0,PANT:1,TIE:1,BELT:2,JOOTE:2,COAT:2};

export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(WALL);
  const tB=cue.b1[0]-.18,tD=cue.d1[0]-.14,tF=cue.d2[0]-.14,tG=cue.g1[0]-.16,tK=q('a3',.62);
  const WRONG=['SHIRT','TIE','COAT','PANT','BELT','CHADDI','JOOTE','MOZE'];
  const wearAt=(g:string)=>WEAR[ORDER.indexOf(g)];
  function room(c:Cx){c.fillStyle=WALL;c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,255,255,.07)';for(let i=-5;i<5;i+=2)c.fillRect(i*110,-1000,110,1400);}
  const floor=(c:Cx,y:number)=>{c.fillStyle=FLOOR;c.fillRect(-600,y,1200,1000);c.fillStyle=I;c.fillRect(-600,y-5,1200,10);};
  function hook(c:Cx,t:number){
    const t2=cue.a2[0]-.1,t3=cue.a3[0]-.12;room(c);
    // camera: whole robot, then his feet, then back
    const z1=io((t-q('a1',.62))/.35)*(1-io((t-t2)/.25)),z2=io((t-t2)/.3)*(1-io((t-t3)/.28));
    const z=1+z1*1.3+z2*1.05,fx=0,fy=lerp(lerp(0,85,z1),330,z2);
    c.save();c.translate(0,-z2*95);c.scale(z,z);c.translate(-fx,-fy);floor(c,395);
    if(t<t3+.3){c.save();c.globalAlpha=.25;c.fillStyle=YE;for(let i=0;i<14;i++){c.save();c.translate(0,-60);c.rotate(i*TAU/14+t*.25);c.beginPath();c.moveTo(0,0);c.lineTo(1300,-110);c.lineTo(1300,110);c.fill();c.restore();}c.restore();floor(c,395);}
    const pl=t<.95?Math.sin(cl((t-.05)/.75)*Math.PI*.98)*(t<.8?1:0):Math.max(0,Math.sin((t-q('a1',.64))*13))*(t>q('a1',.64)&&t<t2?.8*Math.exp(-(t-q('a1',.64))*1.1):0);
    if(t<t3){const j=Math.abs(Math.sin(t*5.2))*10;c.fillStyle='rgba(11,15,46,.28)';c.beginPath();c.ellipse(0,440,190,22,0,0,7);c.fill();robot(c,0,40-j,1.04,WRONG,HIPS,'proud',t,{rot:Math.sin(t*5.2)*.022,pull:pl,sock:t});}
    else{ // the orders fly past
      const n=Math.min(TRIES.length-1,Math.floor((t-t3)/((tK-.95-t3)/TRIES.length))),st=(tK-.95-t3)/TRIES.length,u=((t-t3)%st)/st,diz=t>tK-.1,run=n<TRIES.length-1;
      c.fillStyle='rgba(11,15,46,.28)';c.beginPath();c.ellipse(0,440,190,22,0,0,7);c.fill();
      robot(c,0,90,.88,TRIES[n],mix(run?(n%2?CHEER:HIPS):DOWN,diz?DOWN:DOWN,diz?1:run?0:1),diz||run?'dizzy':'shy',t,{rot:diz?Math.sin(t*6)*.07:run?(n%2?.05:-.05)*(1-u):0,sock:t});
      if(diz)for(let i=0;i<5;i++){const a=t*4+i*TAU/5;chip(c,'?',Math.cos(a)*225,-395+Math.sin(a)*34,60,Math.sin(a)>0?YE:CR,I,.9+.25*Math.sin(a));}
    }
    c.restore();
    if(t<t2){chip(c,'ROBOT, TAYYAR HO JA!',0,-655,112,I,YE,t<.3?1+.05*Math.sin(t/.3*Math.PI):1-io((t-q('a1',.45)+.1)/.1),-.025);chip(c,'CHADDI PANT KE UPAR?!',0,-655,98,YE,I,pop(t,q('a1',.45),t2)*(1+.03*Math.sin(t*14)),.02);}
    if(t>t2&&t<t3+.1){chip(c,'MOZE JOOTON KE UPAR?!',0,-655,96,YE,I,pop(t,q('a2',.42),t3),-.02);chip(c,'AUR MOZE?',0,-655,150,I,CR,pop(t,t2+.05,q('a2',.42)),.02);const zz=back((t-q('a2',.6))/.2)*(t>q('a2',.6)?1:0)*(1-io((t-t3+.1)/.1));cross(c,-330,-350,80,zz,28);cross(c,330,-350,80,zz,28);}
    if(t>t3){const u=cl((t-t3)/(q('a3',.3)-t3)),n=Math.round(40320*Math.pow(u,1.6));
      chip(c,(u<1?n.toLocaleString('en-IN'):'40,320')+' ORDER',0,-705,120,I,YE,pop(t,t3+.02,tK-.02),-.015);
      const s=q('a3',.42);chip(c,'SAHI: SIRF 192',0,-543,112,GREEN,I,t>s?lerp(1.8,1,back((t-s)/.2))*(1-io((t-tK+.12)/.1)):0,.02);chip(c,'8 NIYAM KE HISAAB SE',0,-430,56,CR,I,pop(t,s+.2,tK-.02),.02);
      chip(c,'SAHI ORDER',0,-702,116,I,CR,pop(t,q('a3',.72),tB+.1),-.02);chip(c,'KAISE?',0,-540,132,YE,I,pop(t,q('a3',.88),tB+.1)*(1+.04*Math.sin(t*12)),.02);}
  }
  const LX=(i:number)=>-215+i*158,LY=398,RX=0,RY=-18,RS=.8;
  function board(c:Cx,t:number){
    const in0=io((t-tB)/.3),RY=lerp(90,-18,in0),RS=lerp(.88,.8,in0),LAST=TRIES[TRIES.length-1];room(c);floor(c,lerp(395,292,in0));
    const tl=cue.b3[0]-.05,hero=q('c4',.79),strip=io((t-tl)/.3);
    if(strip>0){c.save();c.translate(-1100*(1-strip),0);c.fillStyle=I;c.fillRect(-600,312,1200,172);c.fillStyle=YE;for(let i=0;i<16;i++)c.fillRect(-560+i*76,318,40,8);chip(c,'LINE',-412,LY,72,YE,I,1,-.05);c.restore();}
    // arrows
    for(const [a,b] of RULES){const i=RULES.findIndex(r=>r[0]===a&&r[1]===b),sn=SNAP[a+'-'+b],lit=(b==='BELT'&&t>q('b2',a==='PANT'?.68:.84)&&t<cue.b3[0]+.1)||(t>wearAt(a)+.2&&t<sn);const k=curve(a,b);if(t<tB+.75+i*.13)continue;
      if(t<sn)arrow(c,k,io((t-tB-.75-i*.13)/.35),lit?YE:CR,lit?18:13);
      else if(t<sn+.45){const v=(t-sn)/.45;c.globalAlpha=1-v;for(let j=0;j<8;j++){const p=bez(k[0],k[1],k[2],(j+.5)/8);c.save();c.translate(p[0]+(rnd(j,i)-.5)*130*v,p[1]+(rnd(j,i+9)-.5)*110*v+90*v*v);c.rotate(v*6*(rnd(j)-.5));c.fillStyle=I;c.fillRect(-17,-11,34,22);c.fillStyle=YE;c.fillRect(-12,-6,24,12);c.restore();}c.globalAlpha=1;}}
    // the robot
    const on=ORDER.filter(g=>t>=wearAt(g)+.3),last=on.length?wearAt(on[on.length-1])+.3:0,hop=t-last<.3&&on.length?Math.sin((t-last)/.3*Math.PI)*22:0;
    const gone=(g:string)=>tB+.05+LAST.slice().reverse().indexOf(g)*.075;const still=LAST.filter(g=>t<gone(g));
    const p=t>hero?mix(DOWN,HIPS,(t-hero)/.25):on.length?mix(SHY,DOWN,(t-wearAt('CHADDI')-.3)/.3):mix(DOWN,SHY,(t-tB-.55)/.25);
    if(t>hero){c.save();c.globalAlpha=.35*io((t-hero)/.3);c.fillStyle=YE;c.beginPath();c.rect(-600,-1000,1200,1287);c.clip();for(let i=0;i<14;i++){c.save();c.translate(0,-120);c.rotate(i*TAU/14+t*.4);c.beginPath();c.moveTo(0,0);c.lineTo(1300,-110);c.lineTo(1300,110);c.fill();c.restore();}c.restore();}
    c.fillStyle='rgba(11,15,46,.28)';c.beginPath();c.ellipse(0,290,150,16,0,0,7);c.fill();
    const big=t>hero?back((t-hero)/.3):0;
    robot(c,RX,RY-hop-big*62,RS*(1+.18*big),still.length?still:on,p,t>hero?'cool':on.length?'happy':'shy',t,{rot:t>hero?Math.sin(t*6)*.02:Math.sin(t*2.6)*.012,glass:t>hero+.12?eo((t-hero-.12)/.28):undefined});
    // the clothes
    const lineIdx=(g:string)=>{let k=0;for(const h of ORDER){if(h===g)break;k+=1-io((t-wearAt(h))/.25);}return k;};
    for(const g of ORDER){const S=SLOT[g],side=S[0]<0?-1:1,go=gone(g),en=ENTER[g],w=wearAt(g),i=Object.keys(SLOT).indexOf(g),K=CEN[g],body:Pt=[RX+RS*K[0],RY+RS*K[1]];
      if(t<go||t>hero+.0&&false)continue;
      if(t>=en&&t<hero+9){const fade=1;c.globalAlpha=.55*fade;c.setLineDash([16,14]);c.strokeStyle=CR;c.lineWidth=6;c.beginPath();c.arc(S[0],S[1],70,0,7);c.stroke();c.setLineDash([]);c.globalAlpha=1;if(t>w+.3)tick(c,S[0],S[1],34,back((t-w-.3)/.2),15);}
      // badge and its number
      const nb=g==='CHADDI'?q('b2',.2):g==='BELT'?q('b2',.6):cue.b2[1]-.12+i*.055;let n=NUM[g],ch=nb;for(const [a,b] of RULES)if(b===g&&t>=SNAP[a+'-'+b]){n--;ch=Math.max(ch,SNAP[a+'-'+b]);}
      const bz=t<tB+1.2+i*.08?0:t<nb?pop(t,tB+1.2+i*.08):1+.75*Math.max(0,1-(t-ch)/.3);
      const hot=(g==='BELT'&&t>q('b2',.48)&&t<cue.b3[0])||(g==='CHADDI'&&t<q('b2',.36)&&t>cue.b2[0])||(n===0&&t>nb&&t<en);
      const bg=n===0&&t>nb?'#C9F7CF':hot?YE:CR;
      if(t<go+.4){const u=1-eo((t-go)/.4);icon2(c,g,S,body,u,CR);chip(c,g,S[0],S[1]+99,42,I,CR,1-u);}
      else if(t<en){let x=S[0],y=S[1],r=74*(hot?1.06+.04*Math.sin(t*12):1);
        if(g==='BELT'&&t>cue.stop-.35){const a=cue.stop-.35,d=t-a;const f=d<.35?io(d/.35):d<.95?1:1-io((d-.95)/.3);x=lerp(S[0],208,f);y=lerp(S[1],222,f)-Math.sin(f*Math.PI)*30+(d>.35&&d<.75?Math.sin(d*60)*6:0);}
        icon(c,g,x,y,r,bg);if(Math.abs(y-S[1])<2)chip(c,g,S[0],S[1]+99,42,I,CR);badge(c,x+side*62,y-45,t<nb?'?':n,bz*(t<nb?1+.1*Math.max(0,Math.sin(t*7-i*.8)):1));}
      else if(t<w){const u=io((t-en)/.3),x=lerp(S[0],LX(lineIdx(g)),u),y=lerp(S[1],LY,u)-Math.sin(u*Math.PI)*150;icon(c,g,x,y,lerp(74,66,u),'#C9F7CF',1,Math.sin(u*Math.PI)*side*.4+(u>=1?Math.sin(t*9+i)*.05:0));if(u>=1)badge(c,x+46,y-44,0,1,24);}
      else if(t<w+.3){const u=eo((t-w)/.3);icon2(c,g,[LX(0),LY],body,u,'#C9F7CF');}
    }
    // the belt is sent back
    const s=cue.stop;chip(c,'RUKO!',-20,110,110,I,YE,pop(t,s,s+.85),-.05);
    // headlines
    const Y=-672;
    chip(c,'PEHLE YE',-190,Y,92,I,CR,pop(t,tB+.35,cue.b2[0]-.08),-.02);if(t>tB+.5&&t<cue.b2[0]-.08)arrow(c,[[-5,Y],[50,Y],[95,Y]],io((t-tB-.5)/.2),YE,16);chip(c,'PHIR WO',300,Y,92,I,YE,pop(t,tB+.6,cue.b2[0]-.08),.02);
    chip(c,'CHADDI: 0 KA INTEZAAR',0,Y,88,I,CR,pop(t,cue.b2[0]+.02,q('b2',.46)),-.015);chip(c,'BELT: 2 KA INTEZAAR',0,Y,96,YE,I,pop(t,q('b2',.48),cue.b3[0]),.015);
    chip(c,'0 = LINE MEIN LAGO',0,Y,108,GREEN,I,pop(t,cue.b3[0]+.02,cue.c1[0]-.05),-.015);
    const say:[number,number,string,string][]=[[cue.c1[0],SNAP['CHADDI-PANT'],'CHADDI PEHNI',CR],[SNAP['CHADDI-PANT'],cue.c2[0]-.05,'PANT: 1 SE 0!',GREEN],[cue.c2[0],SNAP['SHIRT-TIE'],'SHIRT PEHNI',CR],[SNAP['SHIRT-TIE'],SNAP['SHIRT-BELT']-.03,'TIE: 1 SE 0!',GREEN],[SNAP['SHIRT-BELT'],cue.c3[0]-.05,'BELT: ABHI 1 BAAKI',YE],[cue.c3[0],WEAR[3],'MOZE PEHNE',CR],[WEAR[3],SNAP['PANT-BELT'],'PANT PEHNI',CR],[SNAP['PANT-BELT'],SNAP['PANT-JOOTE'],'BELT: 0!',GREEN],[SNAP['PANT-JOOTE'],cue.c4[0]-.05,'JOOTE: 0!',GREEN],[cue.c4[0],WEAR[5],'TIE',CR],[WEAR[5],WEAR[6],'BELT',CR],[WEAR[6],WEAR[7]-.6,'JOOTE',CR],[WEAR[7]-.58,hero,'AUR COAT',CR]];
    say.forEach(([a,b,s,k],i)=>chip(c,s,0,Y,k===CR?112:122,k===CR?I:k,k===CR?CR:I,pop(t,a,b),i%2?.015:-.015));
    chip(c,'HERO!',0,Y,190,YE,I,pop(t,hero,tD+.3)*(1+.04*Math.sin(t*14)),-.04);
    const f=t-hero;if(f>0&&f<1.8)for(let i=0;i<80;i++){const a=rnd(i)*TAU,v=300+rnd(i,2)*640;c.save();c.translate(Math.cos(a)*v*eo(f*1.2),-160+Math.sin(a)*v*eo(f*1.2)+f*f*330);c.rotate(f*9+i);c.fillStyle=[YE,CR,GREEN,SUIT][i%4];c.fillRect(-15,-9,30,18);c.restore();}
  }
  // between tag (u=0) and body (u=1)
  function icon2(c:Cx,g:string,S:Pt,B:Pt,u:number,bg:string){const K=CEN[g];c.save();c.translate(lerp(S[0],B[0],u),lerp(S[1],B[1],u)-Math.sin(u*Math.PI)*60);c.rotate(Math.sin(u*Math.PI)*.35);if(u<.9){c.save();c.scale(1-u,1-u);c.beginPath();c.arc(0,0,74,0,7);ol(c,bg,9);c.restore();}const s=lerp(K[2],RS,u);c.scale(s,s);c.translate(-K[0],-K[1]);wear(c,g,u>.5?DOWN:TPOSE);c.restore();}
  // ---------- the name: every arrow points forward
  function name(c:Cx,t:number){
    c.fillStyle=COL.blue;c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<9;i++)c.fillRect(-600,-900+i*220,1200,100);
    const a=tD+.12,X=(i:number)=>-427+i*122,Y=-70;
    ORDER.forEach((g,i)=>icon(c,g,X(i),Y,54,CR,pop(t,a+i*.07)));ORDER.forEach((g,i)=>badge(c,X(i),Y+84,i+1,pop(t,a+.1+i*.07),28));
    RULES.map(r=>r.map(g=>ORDER.indexOf(g))).sort((p,r)=>p[0]-r[0]).forEach(([i,j],k)=>{const x=X(i)+12,y=X(j)-12;arrow(c,[[x,Y-64],[(x+y)/2,Y-64-(j-i)*74],[y,Y-78]],io((t-tD-.6-k*.1)/.3),k%2?YE:CR,9);});
    chip(c,'TOPOLOGICAL',0,-665,148,YE,I,t>q('d1',.48)?lerp(1.6,1,back((t-q('d1',.48))/.2)):0,-.02);chip(c,'SORT',0,-478,148,I,YE,t>q('d1',.8)?lerp(1.6,1,back((t-q('d1',.8))/.2)):0,.02);
    chip(c,'HAR TEER AAGE KI TARAF',0,108,64,I,CR,pop(t,q('d1',.88)));
    c.fillStyle=COL.deep;c.fillRect(-600,470,1200,600);robot(c,Math.sin(t*3)*14,338,.34,ORDER,mix(HIPS,CHEER,.5+.5*Math.sin(t*9)),'cool',t,{glass:1});
  }
  // ---------- the same line as in BFS, plus a guard
  const PP:Pt[]=[[-370,-440],[-160,-490],[-190,-250],[60,-330],[70,-520],[290,-430],[300,-210],[-385,-190]],PE=[[0,1],[0,2],[1,3],[2,3],[1,4],[3,5],[3,6],[0,7],[4,5]],PD=[0,1,1,2,2,3,3,1],BO=[0,1,2,7,3,4,5,6];
  function guard(c:Cx,t:number){
    room(c);floor(c,292);c.fillStyle=I;c.fillRect(-600,312,1200,172);c.fillStyle=YE;for(let i=0;i<16;i++)c.fillRect(-560+i*76,318,40,8);chip(c,'LINE',-412,LY,72,YE,I,1,-.05);
    const g=q('d2',.3),h=q('d2',.5),sw=io((t-g+.05)/.3),st=tF+.15,dt=.17;
    // BFS: whoever is reached goes straight into the line
    if(sw<1){c.save();c.globalAlpha=1-sw;for(const [a,b] of PE)line(c,[PP[a],PP[b]],12,'rgba(11,15,46,.55)');
      for(const [a,b] of PE){const u=cl((t-st-PD[a]*.25)/.3);if(PD[a]<PD[b]&&u>0)line(c,[PP[a],[lerp(PP[a][0],PP[b][0],u),lerp(PP[a][1],PP[b][1],u)]],16,YE);}
      PP.forEach(([x,y],i)=>{const on=t>st+PD[i]*.25;c.beginPath();c.arc(x,y,62*(on?1+.3*Math.max(0,1-(t-st-PD[i]*.25)/.25):1),0,7);ol(c,on?YE:CR,9);c.fillStyle=I;c.beginPath();c.arc(x,y-14,17,0,7);c.fill();c.beginPath();c.arc(x,y+36,29,Math.PI,0);c.fill();});
      BO.forEach((n,k)=>{if(k>3)return;const e=st+PD[n]*.25+.08+k*.05,u=io((t-e)/.3);if(u<=0)return;const x=lerp(PP[n][0],LX(k),u),y=lerp(PP[n][1],LY,u);c.beginPath();c.arc(x,y,54,0,7);ol(c,YE,9);c.fillStyle=I;c.beginPath();c.arc(x,y-12,15,0,7);c.fill();c.beginPath();c.arc(x,y+30,25,Math.PI,0);c.fill();});c.restore();}
    chip(c,'YE THI BFS KI LINE',0,-672,110,I,YE,pop(t,tF+.1,g-.1),-.015);chip(c,'JO MILA, SEEDHA ANDAR',0,-85,72,CR,I,pop(t,tF+.45,g-.1),.015);
    if(t>g-.05){
      icon(c,'SHIRT',LX(0),LY,62,'#C9F7CF',pop(t,g));icon(c,'MOZE',LX(1),LY,62,'#C9F7CF',pop(t,g+.08));
      // the guard lands
      const y=lerp(-900,8,back((t-g)/.32)),no=t>h-.05&&t<h+.75;robot(c,-10,y,.72,[],no?[205,-150,232,-250]:DOWN,'strict',t,{cap:true,rot:no?Math.sin(t*18)*.03:Math.sin(t*7)*.018});
      const up=io((t-h-1.25)/.22),bx=150,by=350;c.save();c.translate(bx,by);line(c,[[0,-60],[0,120]],34,I);line(c,[[0,-60],[0,120]],18,CR);c.rotate(-up*1.15);c.fillStyle=I;c.fillRect(-10,-52,400,44);for(let i=0;i<6;i++){c.fillStyle=i%2?'#FFFFFF':OR;c.fillRect(-2+i*64,-44,64,28);}c.restore();
      chip(c,'+ 1 GUARD',0,-672,150,YE,I,pop(t,g+.05,h-.05),-.02);
      // 1 is sent back, 0 goes in
      const a=t-h+.25;if(a>0){const f=a<.35?io(a/.35):a<1.1?1:1-io((a-1.1)/.3),X=lerp(680,385,f),Y=205+(a>.35&&a<.75?Math.sin(a*60)*6:0);icon(c,'BELT',X,Y,86,YE);badge(c,X+62,Y-64,1,1,42);cross(c,X-8,Y+10,44,a>.35?back((a-.35)/.2):0,22);}
      const b=t-h-1.15;if(b>0){const f=io(b/.3),w=io((b-.32)/.45),X=lerp(lerp(680,400,f),LX(2),w),Y=lerp(200,LY,w);icon(c,'PANT',X,Y,lerp(86,64,w),'#C9F7CF');badge(c,X+lerp(62,46,w),Y-lerp(64,44,w),0,1,lerp(42,26,w));}
      chip(c,'1? ENTRY NAHI!',0,-672,132,I,YE,pop(t,h-.03,h+1.2),.015);chip(c,'0 = ENTRY',0,-672,160,GREEN,I,pop(t,h+1.22),-.02);
    }
  }
  // ---------- quiz
  function quiz(c:Cx,t:number){
    c.fillStyle=YE;c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,91,61,.16)';for(let i=0;i<9;i++)for(let j=0;j<12;j++){c.beginPath();c.arc(-520+i*130+(j%2)*65,-900+j*150,18,0,7);c.fill();}
    const P:Record<string,Pt>={CHADDI:[-350,-330],PANT:[-20,-330],MOZE:[-20,-20],JOOTE:[340,-175]},O=['CHADDI','PANT','MOZE','JOOTE'],at=[q('g1',.36),q('g1',.46),q('g1',.6),q('g1',.7)],tn=q('g1',.82);
    const u=(i:number)=>io((t-tn-i*.1)/.3);arrow(c,[[-240,-330],[-190,-330],[-150,-330]],u(0),OR,18);arrow(c,[[88,-290],[160,-262],[222,-226]],u(1),OR,18);arrow(c,[[88,-60],[160,-86],[222,-122]],u(2),OR,18);
    O.forEach((g,i)=>{const z=pop(t,at[i])*(1+.03*Math.sin(t*5+i*1.5));icon(c,g,P[g][0],P[g][1],100,CR,z);chip(c,g,P[g][0],P[g][1]+138,58,I,CR,pop(t,at[i]+.05));});
    chip(c,'AB TUM BATAO',0,-655,150,I,YE,pop(t,tG+.1,at[0]-.05),-.02);chip(c,'SIRF YE 4',0,-655,150,I,CR,pop(t,at[0]-.03,tn-.03),.015);chip(c,'NIYAM WAHI',0,-655,150,OR,CR,pop(t,tn,cue.g2[0]-.03),-.015);
    chip(c,'KITNE SAHI ORDER?',0,-655,122,I,YE,pop(t,cue.g2[0])*(1+.025*Math.sin(t*8)),-.015);
    // four empty places, tried in every order
    const s0=tG+.12,per=.34,n=Math.max(0,Math.floor((t-tn)/per)),all4:string[][]=[];const go=(a:string[],r:string[])=>{if(!r.length)all4.push(a);r.forEach(x=>go([...a,x],r.filter(y=>y!==x)));};go([],O);
    for(let i=0;i<4;i++){const x=-285+i*190,z=pop(t,s0+i*.07);if(z<=0)continue;c.save();c.translate(x,325);c.scale(z,z);c.beginPath();c.roundRect(-84,-84,168,168,22);ol(c,CR,10);if(t<tn+.1)text(c,'?',0,0,110,OR);else{const g=all4[(n*7+3)%24][i],v=back(((t-tn)%per)/.16),K=CEN[g];c.scale(1.02*v,1.02*v);c.scale(K[2],K[2]);c.translate(-K[0],-K[1]);wear(c,g,TPOSE);}c.restore();badge(c,x-72,258,i+1,z,26);}
  }
  view.add(<Draw fn={c=>{const t=time();
    if(t<tB)hook(c,t);else if(t<tD+.35)board(c,t);
    const wipe=(a:number,f:(c:Cx,t:number)=>void,b:number,k:number)=>{if(t<a||t>b+.36)return;const p=eo((t-a)/.32);c.save();c.beginPath();if(k===0)c.arc(0,-60,1250*p,0,7);else if(k===1)c.rect(540-1080*p,-960,1080*p,1920);else c.rect(-540,960-1920*p,1080,1920*p);c.clip();f(c,t);c.restore();};
    wipe(tD,name,tF,0);wipe(tF,guard,tG,1);wipe(tG,quiz,1e9,2);
  }}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
