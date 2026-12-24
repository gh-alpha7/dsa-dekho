import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {STEEL,burst,shake,tag} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end as number,D=Math.PI/180;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);},seg=(t:number,a:number,b:number)=>io((t-a)/(b-a));
const md=(t:number)=>((t%END)+END)%END;
const since=(t:number,h:number)=>{const u=md(t-h);return u>END-1.2?u-END:u;};     // seconds since a hit, also over the cut
const win=(t:number,a:number,b:number,f=.12)=>seg(t,a,a+f)*(1-seg(t,b-f,b));
const ink=(c:C2,f:string,w=14)=>{c.lineWidth=w;c.strokeStyle=COL.ink;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
// The picture contains itself. Man j lives in the glass of man j+1: x -> L + M*x. Man j+3 is man j.
const M=.225,L:V=[0,372],R=262,F:V=L.map(v=>v/(1-M));
const zoom=(t:number)=>{let z=0;for(const [a,b] of q.ZOOM)z+=seg(t,a,b);return z;};
const H:V=[-20,-285],HR=150;                       // head
const [TA,TB,TC]=q.TOK as number[];
const hitOf=(w:number)=>[TA,TB,TC][w];             // man w is hit; man w+1 did it
const SKIN=COL.cream,RED='#FF5B3D';
const redness=(t:number)=>t>=q.DONG?seg(t,q.DONG,q.DONG+.15):1-seg(t,.2,1.5);  // only Cap's finger
// ---------- the flicking hand. x,y = where the finger tip touches, the hand comes from the right
type Hand={x:number,y:number,cock:number,out:number,pinch:number,pan?:boolean,rot?:number};
const HIT:V=[HR*.80+H[0],H[1]-HR*.62];             // spot on the victim's head, in the victim's picture
const inGlass=(p:V)=>[L[0]+M*p[0],L[1]+M*p[1]];
const REST:V=[215,215];
function handOf(w:number,t:number):Hand{           // the hand of man w; it works on man w-1
  const v=(w+2)%3,h=hitOf(v),tip=inGlass(HIT),u=since(t,h);
  const go=(k:number):V=>[lerp(REST[0],tip[0]+4,k),lerp(REST[1],tip[1],k)];
  let k=0,cock=0,out=0,pinch=0,pan=false,rot=0;
  const flick=(uu:number,from:number)=>{             // comes in, bends, trembles, flicks, pulls out
    if(uu<from||uu>1.0)return;k=seg(uu,from,from+.28)*(1-seg(uu,.42,.8));cock=seg(uu,from+.12,from+.3)*(uu<0?1:0);out=uu>=-.035?1-seg(uu,.4,.7):0;if(uu>=-.035)cock=0;};
  if(v===0)flick(u,-1.08);
  if(v===1){const d=t-q.DODGE;if(t<3.8){k=seg(t,2.55,2.95)*(1-eo(d/.12));cock=seg(t,2.7,2.95);}else flick(u,-.66);}
  if(v===2){
    if(t<8.5)flick(t-q.DONG,-.55);
    else if(t<9.12){k=1;pinch=1;const a=seg(t,8.3,8.62),b=io((t-8.7)/.34);pan=t>=8.62&&t<q.GONE;const p=inGlass([PANH[0]+500*(1-a),PANH[1]-60*(1-a)-620*b]);
      return {x:p[0],y:p[1]+0*k,cock:0,out:0,pinch:1,pan,rot:-.2*b};}
    else flick(t-TC,-.4);
    if(t>=8&&t<8.5){rot=Math.sin((t-8)*60)*.22*(1-seg(t,8.1,8.5));}
    if(t>10.7&&t<11.6){const b=win(t,10.88,11.5,.16);return {x:lerp(REST[0],H[0]+105,b),y:lerp(REST[1],H[1]+92,b),cock:0,out:b,pinch:0,rot:.75*b};}
  }
  const p=go(k),sh=cock>.9?Math.sin(t*70)*.9:0;
  return {x:p[0]+sh,y:p[1]+sh*.6,cock,out,pinch,pan,rot};
}
function drawHand(c:C2,w:number,t:number,sx:number,sy:number){
  const h=handOf(w,t),red=w===0?redness(t):0;
  const px=h.x+66,py=h.y+16;                        // palm, right of the tip
  const ex=lerp(sx,px,.45)+165,ey=Math.max(sy,py)-10+Math.abs(px-sx)*.02;
  c.lineCap=c.lineJoin='round';
  for(const [lw,col] of [[62,COL.ink],[40,SKIN]] as [number,string][]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(ex+20,ey-20,ex,ey);c.quadraticCurveTo(lerp(ex,px,.4),lerp(ey,py,.75),px+8,py+4);c.stroke();}
  c.save();c.translate(px,py);c.rotate(h.rot??0);
  const line=(pts:V[],w:number,col:string)=>{for(const [lw,k] of [[w+9,COL.ink],[w,col]] as [number,string][]){c.strokeStyle=k;c.lineWidth=lw;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.stroke();}};
  if(h.pan){c.save();c.translate(-66,-16);c.scale(M,M);c.translate(-PANH[0],-PANH[1]);pan(c);c.restore();}
  const mixc=red>.02?`rgb(${255},${Math.round(lerp(243,91,red))},${Math.round(lerp(220,61,red))})`:SKIN,fat=22+red*7;
  // little fingers folded
  for(const [x,y] of [[6,-32],[24,-24]])line([[x+4,y+14],[x-6,y]],17,SKIN);
  c.beginPath();c.arc(0,0,31,0,7);ink(c,SKIN,9);
  const idle:V[]=[[-14,-12],[-42,-22],[-58,-10]],ck:V[]=[[-14,-14],[-42,-34],[-34,-6]],ot:V[]=[[-14,-14],[-42,-19],[-66,-16]],pi:V[]=[[-14,-14],[-44,-28],[-64,-18]];
  const pts=idle.map((p,i)=>p.map((v,j)=>v*(1-h.cock-h.out-h.pinch)+ck[i][j]*h.cock+ot[i][j]*h.out+pi[i][j]*h.pinch));
  line(pts,fat,mixc);
  const th:V=[lerp(-30,-46,h.cock),lerp(20,-2,h.cock)];if(h.pinch){th[0]=-60;th[1]=4;}
  line([[-8,14],[-28,18],th],20,SKIN);
  c.strokeStyle=COL.ink;c.lineWidth=4;c.beginPath();c.arc(8,4,14,.4,1.6);c.stroke();
  if(red>.5){const pu=.5+.5*Math.sin(t*14);c.strokeStyle=RED;c.lineWidth=4;for(let i=0;i<3;i++){const a=(-150+i*28)*D,r=30+pu*5;c.beginPath();c.moveTo(pts[2][0]+Math.cos(a)*r,pts[2][1]+Math.sin(a)*r);c.lineTo(pts[2][0]+Math.cos(a)*(r+10),pts[2][1]+Math.sin(a)*(r+10));c.stroke();}}
  c.restore();
}
// ---------- saucepan, upside down on the head. origin = head centre
const PANON:V=[H[0],H[1]],PANH:V=[H[0]+262,H[1]-78];
function pan(c:C2){c.save();c.translate(PANON[0],PANON[1]);c.beginPath();c.roundRect(150,-94,170,34,16);ink(c,COL.ink,10);c.beginPath();c.arc(300,-77,7,0,7);c.fillStyle=COL.cream;c.fill();
  c.beginPath();c.moveTo(-172,-46);c.lineTo(-150,-190);c.quadraticCurveTo(-146,-212,-120,-212);c.lineTo(120,-212);c.quadraticCurveTo(146,-212,150,-190);c.lineTo(172,-46);c.closePath();ink(c,STEEL,18);
  c.fillStyle='#FFFFFF';c.globalAlpha=.7;c.beginPath();c.roundRect(-118,-182,26,108,12);c.fill();c.globalAlpha=1;c.beginPath();c.roundRect(-184,-62,368,30,14);ink(c,'#AEB9E4',14);c.restore();}
// ---------- rooms
const BG=[COL.blue,COL.coral,COL.yellow],TABLE=['#0F1E9E','#C93A22','#D99A00'];
function room(c:C2,w:number,t:number){
  c.fillStyle=BG[w];c.fillRect(-1300,-1400,2600,2800);
  c.save();
  if(w===0){c.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<12;i++){c.beginPath();c.moveTo(H[0],H[1]);const a=i*30*D+t*Math.PI/6/END*2;c.arc(H[0],H[1],1700,a,a+15*D);c.fill();}
    c.beginPath();c.roundRect(-480,-560,190,250,14);ink(c,'#0A1670',14);c.beginPath();c.arc(-385,-440,46,0,7);c.fillStyle=COL.yellow;c.fill();c.beginPath();c.arc(-365,-452,40,0,7);c.fillStyle='#0A1670';c.fill();c.strokeStyle=COL.ink;c.lineWidth=9;c.strokeRect(-480,-435,190,0);}
  if(w===1){c.fillStyle='rgba(255,255,255,.09)';for(let x=-1300;x<1300;x+=150)c.fillRect(x,-1400,70,2800);
    c.beginPath();c.rect(-540,-330,250,24);ink(c,COL.yellow,12);const col=[COL.blue,COL.cream,COL.ink,COL.yellow,COL.blue];for(let i=0;i<5;i++){c.beginPath();c.rect(-524+i*44,-330-[130,160,120,150,110][i],38,[130,160,120,150,110][i]);ink(c,col[i],9);}}
  if(w===2){c.fillStyle='rgba(255,91,61,.18)';for(let i=0;i<14;i++)for(let j=0;j<16;j++){c.beginPath();c.arc(-1200+i*180+(j%2)*90,-1300+j*170,26,0,7);c.fill();}
    c.beginPath();c.roundRect(250,-560,270,26,10);ink(c,COL.ink,4);for(const x of[320,455]){c.strokeStyle=COL.ink;c.lineWidth=9;c.beginPath();c.arc(x,-520,14,-1.4,2.6);c.stroke();}
    c.save();c.translate(455,-500);c.rotate(Math.sin(t*Math.PI*2/3)*.05);c.beginPath();c.roundRect(-9,0,18,120,8);ink(c,COL.coral,9);c.beginPath();c.ellipse(0,146,36,44,0,0,7);ink(c,STEEL,10);c.restore();
    if(!(t>=q.GRAB&&t<12)&&!(t<q.HANG)){c.save();c.translate(320,-502);c.rotate(-Math.PI/2);c.scale(.55,.55);c.translate(-PANH[0]-38,-PANH[1]);pan(c);c.restore();}}
  c.restore();
}
// ---------- man w at time t, in his own picture
type Face={laugh:number,look:V,wide:number,lid:number,mouth:'laugh'|'o'|'flat'|'smirk'|'grin'|'blow',brow:number};
function faceOf(w:number,t:number):Face{
  const u=since(t,hitOf(w)),f:Face={laugh:1,look:[0,0],wide:0,lid:0,mouth:'laugh',brow:0};
  const stop=(k:number)=>{f.laugh=1-k;};
  if(u>=0&&u<2.6){stop(1);f.wide=1-seg(u,1.2,1.5);f.mouth='o';
    if(w===0){f.look=u<.5?[0,0]:u<.75?[1,0]:u<1?[-1,0]:[.7,-1];}
    else f.look=u<.35?[0,0]:[.8,-1];
    if(u>2.0){f.mouth='grin';f.look=[0,1];f.wide=0;}}
  if(w===1&&t>=q.PEEK&&t<4.02){stop(1);f.mouth='flat';f.brow=1;f.look=t<3.7?[1,-1]:[0,0];f.wide=t<3.7?.5:0;if(t>=q.SHRUG)f.mouth='smirk';}
  if(w===2&&t>=q.THINK&&t<q.DONG+.1){stop(1);f.brow=1;
    if(t<6.5){f.mouth='flat';f.look=[0,.8];}else if(t<q.GRAB){f.mouth='flat';f.look=[1,-1];f.wide=.5;}
    else if(t<q.PAN+.1){f.mouth='grin';f.look=[1,-.6];}else{f.mouth='smirk';f.lid=.5;f.look=[t<7.7?0:.9,t<7.7?0:-.4];}}
  if(w===0&&t>10.75&&t<11.6){f.laugh=1-win(t,10.88,11.5,.1);if(f.laugh<.5){f.mouth='blow';f.lid=.45;f.look=[1,.8];}}
  return f;
}
function man(c:C2,w:number,t:number){
  const f=faceOf(w,t),u=since(t,hitOf(w)),lg=f.laugh;
  const la=Math.sin(t*Math.PI*8),bob=lg*la*11,hold=u>=0&&u<.09;
  const k=u<0?0:hold?1:Math.exp(-(u-.09)*5)*Math.cos((u-.09)*26);            // knock to the left and spring back
  let hx=H[0]-k*62,hy=H[1]+bob+Math.abs(k)*10,ha=-k*.3+lg*(.05*Math.sin(t*Math.PI*4)-.04),sq=k*.16;
  let shr=0;
  if(w===1){shr=win(t,q.SHRUG,4.05,.1);hy+=shr*16;ha+=.12*shr;}
  const dg=w===2?t-q.DONG:-1;if(dg>=0&&dg<.7){hx+=Math.sin(t*150)*9*(1-dg/.7);}
  const cg=w===2?since(t,q.PAN):-1;if(cg>=0&&cg<.3)sq+=.16*Math.cos(cg*24)*(1-cg/.3);
  const ck=w===2?since(t,q.CLONK):-1;if(ck>=0&&ck<.35)sq+=.2*Math.cos(ck*24)*(1-ck/.35);
  const sy=-70+bob*.6-shr*34;                                                   // shoulders
  c.lineCap=c.lineJoin='round';
  const shirt=[COL.yellow,COL.blue,COL.cream][w];
  // neck, body
  c.strokeStyle=COL.ink;c.lineWidth=74;c.beginPath();c.moveTo(-10,sy+20);c.lineTo(hx,hy);c.stroke();c.strokeStyle=SKIN;c.lineWidth=46;c.stroke();
  c.beginPath();c.moveTo(-128,560);c.lineTo(-138,sy+40);c.quadraticCurveTo(-130,sy-6,-70,sy-8);c.lineTo(56,sy-8);c.quadraticCurveTo(116,sy-6,124,sy+40);c.lineTo(114,560);c.closePath();ink(c,shirt,18);
  if(w===0){c.strokeStyle=COL.ink;c.lineWidth=12;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-126,sy+70+i*62);c.lineTo(114,sy+70+i*62);c.stroke();}}
  if(w===1){c.beginPath();c.moveTo(-34,sy);c.lineTo(20,sy);c.lineTo(4,sy+36);c.lineTo(24,sy+190);c.lineTo(-7,sy+226);c.lineTo(-38,sy+190);c.lineTo(-18,sy+36);c.closePath();ink(c,COL.yellow,10);}
  if(w===2){c.beginPath();c.moveTo(-70,sy);c.lineTo(-52,sy+110);c.lineTo(38,sy+110);c.lineTo(56,sy);c.moveTo(-96,560);c.lineTo(-88,sy+110);c.lineTo(76,sy+110);c.lineTo(84,560);ink(c,COL.coral,12);}
  // table
  c.fillStyle=TABLE[w];c.fillRect(-1300,452,2600,1400);c.fillStyle=COL.ink;c.fillRect(-1300,440,2600,16);
  // head
  c.save();c.translate(hx,hy);c.rotate(ha);c.scale(1+sq,1-sq);
  if(w===1){c.fillStyle=COL.ink;for(const [x,y,r] of [[-128,-54,56],[-104,-116,60],[-46,-150,62],[24,-154,62],[86,-128,60],[126,-66,54]]){c.beginPath();c.arc(x,y,r,0,7);c.fill();}}
  if(w===2)for(const s of[-1,1])for(const [x,y,r] of [[150,6,34],[160,-34,28],[146,40,26]]){c.beginPath();c.arc(s*x,y,r,0,7);ink(c,'#FFFFFF',14);}
  c.beginPath();c.arc(0,0,HR,0,7);ink(c,SKIN,20);
  if(w===1){c.save();c.beginPath();c.arc(0,0,HR-9,0,7);c.clip();c.fillStyle=COL.ink;for(const x of[-90,-30,34,94]){c.beginPath();c.arc(x,-136,46,0,7);c.fill();}c.restore();}
  if(w===2){for(const s of[-1,1]){c.beginPath();c.arc(s*152,2,24,0,7);c.fillStyle='#FFFFFF';c.fill();}}
  // cheeks
  c.fillStyle='rgba(255,91,61,.38)';for(const s of[-1,1]){c.beginPath();c.ellipse(s*96,38,28,20,0,0,7);c.fill();}
  // eyes
  c.strokeStyle=c.fillStyle=COL.ink;
  for(const s of[-1,1]){const x=s*54,y=-22;
    if(lg>.5&&u>.3||lg>.5&&u<0){c.lineWidth=15;c.beginPath();c.moveTo(x-30,y+14);c.quadraticCurveTo(x,y-34,x+30,y+14);c.stroke();}
    else{const r=lerp(30,42,f.wide);c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#FFFFFF';c.fill();c.lineWidth=9;c.stroke();
      c.fillStyle=COL.ink;c.beginPath();c.arc(x+f.look[0]*r*.42,y+f.look[1]*r*.42,lerp(16,11,f.wide),0,7);c.fill();
      if(f.lid>0){c.save();c.beginPath();c.arc(x,y,r+3,0,7);c.clip();c.fillStyle=SKIN;c.fillRect(x-60,y-60,120,60-r+2*r*f.lid*.9);c.fillStyle=COL.ink;c.fillRect(x-60,y-r+2*r*f.lid*.9-2,120,9);c.restore();}
      if(f.brow){c.lineWidth=13;c.beginPath();c.moveTo(x-28,y-52-(s>0?12:0));c.lineTo(x+28,y-52-(s>0?14:-4));c.stroke();}}}
  // tears of laughter
  if(lg>.5)for(const s of[-1,1])for(let i=0;i<2;i++){const p=(t*2+i/2+(s>0?.25:0))%1;c.globalAlpha=1-p*p;c.beginPath();c.ellipse(s*(108+p*88),-14-Math.sin(p*3)*46+p*70,10,15,s*-.7,0,7);ink(c,'#9FE3FF',6);c.globalAlpha=1;}
  // mouth
  const my=w===1?74:62;c.fillStyle=c.strokeStyle=COL.ink;c.lineWidth=12;c.beginPath();
  if(f.mouth==='laugh'){const o=56+la*9,mp=()=>{c.beginPath();c.moveTo(-66,my-22);c.quadraticCurveTo(0,my-12,66,my-22);c.quadraticCurveTo(58,my+o,0,my+o);c.quadraticCurveTo(-58,my+o,-66,my-22);c.closePath();};mp();c.save();c.fill();c.clip();c.fillStyle=RED;c.beginPath();c.ellipse(0,my+o,40,30,0,0,7);c.fill();c.fillStyle='#FFFFFF';c.fillRect(-60,my-24,120,16);c.restore();mp();c.lineWidth=10;c.stroke();}
  else if(f.mouth==='o'){c.ellipse(0,my+10,19,25,0,0,7);c.fill();}
  else if(f.mouth==='blow'){c.ellipse(30,my+4,13,13,0,0,7);c.fill();}
  else if(f.mouth==='flat'){c.moveTo(-32,my+4);c.lineTo(32,my);c.stroke();}
  else if(f.mouth==='smirk'){c.moveTo(-34,my+4);c.quadraticCurveTo(20,my+26,52,my-14);c.stroke();}
  else{c.arc(0,my-26,48,.35,Math.PI-.35);c.stroke();}
  if(w===1){ // moustache and square glasses
    const mw=Math.sin(t*Math.PI*8)*.1*lg+(u>=0?k*.5:0);c.save();c.translate(0,44);c.fillStyle=COL.ink;for(const s of[-1,1]){c.save();c.scale(s,1);c.rotate(mw);c.beginPath();c.moveTo(0,-16);c.quadraticCurveTo(50,-26,86,4);c.quadraticCurveTo(100,14,112,-8);c.quadraticCurveTo(110,40,66,34);c.quadraticCurveTo(24,30,0,12);c.closePath();c.fill();c.restore();}c.restore();
    const a=since(t,TB),fl=a>=0&&a<.5?a/.5:-1,crook=a>=0&&a<3?1-seg(a,2.4,2.7):0;                       // hop, one turn, land crooked
    c.save();c.translate(0,-22-(fl>=0?Math.sin(fl*Math.PI)*235:0)+crook*14);c.rotate(fl>=0?-fl*Math.PI*2+.24*fl:.24*crook);c.strokeStyle=COL.ink;c.lineWidth=13;
    for(const s of[-1,1]){c.beginPath();c.roundRect(s*54-46,-42,92,84,14);c.fillStyle='rgba(159,227,255,.28)';c.fill();c.stroke();}c.beginPath();c.moveTo(-9,-4);c.lineTo(9,-4);c.moveTo(-100,-8);c.lineTo(-138,-16);c.moveTo(100,-8);c.lineTo(138,-16);c.stroke();c.restore();}
  if(w===0){ // plaster, cap, propeller
    c.save();c.translate(52,-84);for(const r of[.75,-.75]){c.save();c.rotate(r);c.beginPath();c.roundRect(-36,-12,72,24,10);ink(c,'#F2B98A',7);c.fillStyle='#FFE3C4';c.fillRect(-11,-9,22,18);c.restore();}c.restore();
    c.save();c.translate(0,-6);c.rotate(-.1);c.beginPath();c.moveTo(-146,-92);c.bezierCurveTo(-140,-226,140,-226,146,-92);c.quadraticCurveTo(0,-140,-146,-92);c.closePath();ink(c,COL.coral,18);
    c.save();c.clip();c.fillStyle=COL.yellow;c.beginPath();c.ellipse(0,-150,34,90,0,0,7);c.fill();c.restore();
    c.beginPath();c.moveTo(-140,-98);c.quadraticCurveTo(-214,-104,-226,-66);c.quadraticCurveTo(-160,-82,-92,-108);c.closePath();ink(c,COL.yellow,14);
    c.strokeStyle=COL.ink;c.lineWidth=12;c.beginPath();c.moveTo(0,-192);c.lineTo(0,-230);c.stroke();
    const sp=u>=0&&u<3?Math.exp(-u*.9):0,ph=md(t)*Math.PI*2+(u>=0&&u<4?12*Math.PI*(1-Math.exp(-u*1.6))/(1-Math.exp(-6.4)):u<0?0:12*Math.PI);
    const pw=Math.cos(ph);if(sp>.25){c.globalAlpha=.5*sp;c.beginPath();c.ellipse(0,-232,108,24,0,0,7);c.fillStyle='#FFFFFF';c.fill();c.globalAlpha=1;}
    for(const s of[-1,1]){c.beginPath();c.ellipse(s*50*pw,-232,Math.abs(50*pw)+6,15,0,0,7);ink(c,s>0?COL.cream:COL.yellow,9);}c.beginPath();c.arc(0,-232,12,0,7);ink(c,COL.ink,2);c.restore();}
  if(w===2){ // pan on the head, in the air, down over the eyes
    let py:number|null=null,rot=0;
    if(t>=q.PAN&&t<8.62)py=0;else if(t>=q.GRAB&&t<q.PAN){const a=(t-q.GRAB)/(q.PAN-q.GRAB);py=-150*(1-a*a)-60*Math.sin(a*Math.PI);rot=.9*(1-a);}
    else if(t>=q.CLONK-.3&&t<q.CLONK)py=-1500*((q.CLONK-t)/.3);else if(t>=q.CLONK||t<3)py=62;else if(t<q.HANG)py=62-1100*seg(t,3,q.HANG);
    if(dg>=0&&dg<.6)rot+=Math.sin(t*120)*.06*(1-dg/.6);
    if(py!==null){c.save();c.translate(0,py);c.rotate(rot);c.translate(-PANON[0],-PANON[1]);pan(c);c.restore();}}
  c.restore();
  // TINK marks
  if(w===2)for(const b of q.TINK){const a=t-b;if(a>=0&&a<.22){c.strokeStyle=COL.ink;c.lineWidth=10;for(let i=0;i<3;i++){const an=(-60+i*30)*D,r=40+a*200;c.beginPath();c.moveTo(130+Math.cos(an)*r,-450+Math.sin(an)*r);c.lineTo(130+Math.cos(an)*(r+34),-450+Math.sin(an)*(r+34));c.stroke();}}}
  if(w===2&&dg>=0&&dg<.6)for(let i=0;i<3;i++){const a=dg-i*.1;if(a<0)continue;c.globalAlpha=cl(1-a/.5);c.strokeStyle=COL.ink;c.lineWidth=12;for(const s of[-1,1]){c.beginPath();c.arc(H[0],H[1]-110,210+a*420,s>0?-.5:Math.PI-.5,s>0?.5:Math.PI+.5);c.stroke();}c.globalAlpha=1;}
  if(w===0){const b=win(t,10.98,11.46,.08);if(b>0)for(let i=0;i<4;i++){const p=(t*3+i/4)%1;c.globalAlpha=b*(1-p)*.9;c.beginPath();c.arc(H[0]+70+p*120,H[1]+70-p*20+Math.sin(i*5)*14,8+p*20,0,7);c.fillStyle='#FFFFFF';c.fill();}c.globalAlpha=1;}
  return {sy};
}
// ---------- picture j, everything in it. deep: how many glasses further down
function world(c:C2,j:number,t:number,deep:number){
  const w=((j%3)+3)%3;room(c,w,t);const {sy}=man(c,w,t);
  // left arm holds the handle
  const hd=[L[0]-R*.72,L[1]+R*.72],gx=hd[0]-105,gy=hd[1]+105;
  const arm=(sx:number,x1:number,y1:number,x2:number,y2:number)=>{for(const [lw,k] of [[62,COL.ink],[40,SKIN]] as [number,string][]){c.strokeStyle=k;c.lineWidth=lw;c.beginPath();c.moveTo(sx,sy+42);c.quadraticCurveTo(x1,y1,x2,y2);c.stroke();}};
  c.strokeStyle=COL.ink;c.lineWidth=66;c.beginPath();c.moveTo(hd[0],hd[1]);c.lineTo(gx-62,gy+62);c.stroke();c.strokeStyle=['#F2B98A',COL.ink,COL.blue][w];c.lineWidth=42;c.stroke();
  arm(-112,-560,250,gx,gy);
  // the glass
  c.save();c.beginPath();c.arc(L[0],L[1],R,0,7);c.clip();
  if(deep>0){c.save();c.translate(L[0],L[1]);c.scale(M,M);world(c,j-1,t,deep-1);c.restore();}else{c.fillStyle=BG[(w+2)%3];c.fillRect(-400,0,800,800);}
  c.restore();
  // the working hand, over the glass picture, then the rim
  const right=(clip:boolean)=>{if(w===2&&t>=6.55&&t<7.75){ // the cook's hand fetches the pan and knocks on it
      const a=seg(t,6.55,q.GRAB),b=seg(t,q.GRAB,q.PAN),d=seg(t,7.58,7.75);let kn=0;for(const x of q.TINK)kn+=Math.max(0,1-Math.abs(t-x)/.09);
      let x=lerp(REST[0],320,a),y=lerp(REST[1],-390,a);x=lerp(x,205,b);y=lerp(y,-455,b);x+=26-kn*30;y-=26-kn*24;x=lerp(x,REST[0],d);y=lerp(y,REST[1],d);
      for(const [lw,k] of [[62,COL.ink],[40,SKIN]] as [number,string][]){c.strokeStyle=k;c.lineWidth=lw;c.beginPath();c.moveTo(100,sy+42);c.quadraticCurveTo(430,40,x,y);c.stroke();}
      c.beginPath();c.arc(x,y,38,0,7);ink(c,SKIN,10);}
    else drawHand(c,w,t,100,sy+42);};
  c.save();right(false);c.restore();
  c.save();c.lineWidth=48;c.strokeStyle=COL.ink;c.beginPath();c.arc(L[0],L[1],R+14,0,7);
  c.stroke();c.lineWidth=26;c.strokeStyle=[COL.cream,COL.yellow,COL.cream][w];c.stroke();
  c.lineWidth=9;c.strokeStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(L[0],L[1],R-7,Math.PI*1.08,Math.PI*1.36);c.stroke();c.restore();
  // hit star on this man
  const u=since(t,hitOf(w));burst(c,HIT[0]+50,HIT[1]-75,u,w===2?215:175,w===2?COL.coral:COL.yellow);
  if(w===2){const d=t-q.DONG;burst(c,PANON[0]+165,H[1]-140,d,130,COL.cream);const k=t-q.CLONK;if(k>=0&&k<.3)burst(c,H[0],H[1]-160,k,150,COL.cream);}
  // small stars circling after the hit
  if(u>.2&&u<1.7)for(let i=0;i<4;i++){const a=u*6+i*Math.PI/2,x=H[0]+Math.cos(a)*200,y=H[1]-(w===0?250:190)+Math.sin(a)*42,s=26*cl((1.7-u)*4);c.beginPath();for(let n=0;n<10;n++){const r=n%2?s*.45:s,b=n*Math.PI/5+a;c.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r);}c.closePath();ink(c,w===2?COL.coral:COL.yellow,8);}
}
function draw(c:C2,t:number){
  const z=zoom(t),j1=Math.floor(z+1e-6)+1,k=Math.pow(M,z-j1),[sx,sy]=shake(t,[...q.TOK,q.DONG,q.CLONK],22);
  c.save();c.translate(sx,sy);c.translate(F[0],F[1]);c.scale(k,k);c.translate(-F[0],-F[1]);
  world(c,j1,t,4);c.restore();
  // speed lines while the camera pulls back
  for(const [a,b] of q.ZOOM){const p=(t-a)/(b-a);if(p>0&&p<1){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=7;c.lineCap='round';for(let i=0;i<22;i++){const an=i*.2856+rnd(i)*.2,r=lerp(1250,560,(p*1.4+rnd(i,2)*.5)%1),l=170*Math.sin(p*Math.PI);c.beginPath();c.moveTo(Math.cos(an)*r,F[1]*.4+Math.sin(an)*r);c.lineTo(Math.cos(an)*(r+l),F[1]*.4+Math.sin(an)*(r+l));c.stroke();}}}
  const tk=t>6?back((t-11.45)/.25):1-seg(t,1.36,1.46);
  if(t>11.45||t<1.55){tag(c,'TAPLI KA KARMA',0,-676,112,COL.ink,COL.yellow,-2,tk);}
}
export default makeScene2D(function*(view){
  const t=createSignal(0);view.fill(COL.blue);
  view.add(<Draw fn={c=>draw(c,Math.min(t(),END))}/>);
  yield* t(END,END,linear);
});
