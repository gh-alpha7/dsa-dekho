import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,V=C.V as Record<string,number>,END=C.end as number,W=C.W as number,R=C.R as number,PI=Math.PI,TAU=PI*2;
type Ctx=CanvasRenderingContext2D;type P2=[number,number];
const I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,WH='#FFFFFF',PK='#FF6FA8',BL='#2C6BFF',RED='#E8432E';
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const sm=(a:number,b:number,t:number)=>io((t-a)/(b-a));
const text=(c:Ctx,s:string,x:number,y:number,z:number,fill:string)=>{c.font=`${z}px Anton`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+z*.36);};
const tag=(c:Ctx,s:string,x:number,y:number,z:number,bg:string,ink:string,k:number,r=0)=>{if(k<=0)return;c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width+z*.44;c.fillStyle=bg;c.fillRect(-w/2,-z*.66,w,z*1.32);text(c,s,0,0,z,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:Math.min(1.06,back((t-a)/.2))*(1-cl((t-b+.1)/.1));
const sh=(c:Ctx,fill:string|null,lw=5)=>{if(fill){c.fillStyle=fill;c.fill();}if(lw){c.strokeStyle=I;c.lineWidth=lw;c.lineJoin='round';c.stroke();}};
const el=(c:Ctx,x:number,y:number,a:number,b:number,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);};
/** two title lines */
const title=(c:Ctx,t:number,a:number,b:number,l1:string,l2:string,z1=88,z2=108,gap=.12)=>{tag(c,l1,0,-690,z1,I,CR,pop(t,a,b),-.012);tag(c,l2,0,-690+z1*.66+z2*.68,z2,YE,I,pop(t,a+gap,b),.012);};

// ---------- cameras: q = how much from above (1 = straight down), s = px per metre
type Cam={x:number,y:number,s:number,q:number};
const RIDE:Cam={x:0,y:62,s:278,q:.8},OWL:Cam={x:0,y:48,s:262,q:1};
const pj=(m:Cam,x:number,y:number,z=0):P2=>[m.x+x*m.s,m.y-y*m.s*m.q-z*m.s*Math.sqrt(1-m.q*m.q)];
const rot=(x:number,y:number,a:number):P2=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const seat=(deg:number,ra:number):P2=>{const a=deg*PI/180+ra;return [Math.sin(a)*R,-Math.cos(a)*R];};

// ---------- the park
const PATCH=Array.from({length:30},(_,i)=>[rnd(i,1)*TAU,2.5+rnd(i,2)*3.4,.18+rnd(i,3)*.35] as number[]);
const FLO=Array.from({length:34},(_,i)=>[rnd(i,5)*TAU,2.45+rnd(i,6)*3.6,i%4] as number[]);
type Item=[number,number,string,number];
const ITEMS:Item[]=[[.2,3.6,'tree',1],[.62,2.75,'picnic',1],[1.0,3.7,'tree',1.15],[1.42,2.9,'bush',1],[1.8,3.75,'tree',.95],[2.15,2.85,'pond',1],[2.75,3.6,'tree',1.1],[3.1,2.7,'bush',.8],[3.5,3.55,'tree',.95],[3.95,2.8,'bench',1],[4.4,3.7,'tree',1.15],[4.75,2.75,'bush',1],[5.15,3.0,'balls',1],[5.55,3.7,'tree',1.05],[5.95,2.75,'bush',.85],[.45,4.6,'tree',1.2],[1.3,4.7,'tree',1.1],[2.4,4.6,'tree',1.2],[3.25,4.7,'tree',1.1],[4.1,4.7,'tree',1.2],[5.0,4.6,'tree',1.1],[5.8,4.8,'tree',1.2]];
const LEAF=[['#3FA65B','#58BF6C'],['#2F9468','#49B083'],['#7DB83A','#98CF55']];
function item(c:Ctx,t:number,m:Cam,k:string,x:number,y:number,z:number,i:number){
  const [X,Y]=pj(m,x,y);if(Math.abs(X)>760||Y<-1200||Y>1250)return;const s=m.s/278*z,up=Math.sqrt(1-m.q*m.q);c.save();c.translate(X,Y);c.scale(s,s);
  const shd=(a:number,b:number)=>{el(c,10,12,a,b);c.fillStyle='rgba(20,70,30,.14)';c.fill();};
  if(k==='tree'){const h=200*up,L=LEAF[i%3];shd(112,80*m.q);if(h>20){c.fillStyle='#7A4A2E';c.fillRect(-14,-h,28,h);c.strokeStyle=I;c.lineWidth=5;c.strokeRect(-14,-h,28,h);}
    c.beginPath();for(let j=0;j<=48;j++){const a=j/48*TAU,r=108+9*Math.sin(a*8+i);j?c.lineTo(Math.cos(a)*r,-h+Math.sin(a)*r*.96):c.moveTo(Math.cos(a)*r,-h+Math.sin(a)*r*.96);}c.closePath();sh(c,L[0],5);el(c,-18,-h-22,70,62);c.fillStyle=L[1];c.fill();
    if(i%3===0)for(let j=0;j<6;j++){el(c,Math.cos(j*2.1)*62,-h+Math.sin(j*2.1)*58,10,10);sh(c,RED,3);}}
  if(k==='bush'){shd(66,40);for(const [a,b,r] of [[-36,0,34],[36,2,32],[0,-16,42]]){el(c,a,b,r,r*.86);sh(c,'#58B96A',5);}for(const [a,b] of [[-30,-8],[6,-26],[36,-4],[0,4]]){el(c,a,b,8,8);sh(c,'#FF9CC4',3);}}
  if(k==='picnic'){c.save();c.scale(1,m.q);c.rotate(.3);c.beginPath();c.rect(-80,-62,160,124);sh(c,WH,5);c.fillStyle='rgba(232,67,46,.75)';for(let a=0;a<4;a++)c.fillRect(-72+a*40,-60,20,120);for(let a=0;a<3;a++)c.fillRect(-78,-54+a*40,156,18);c.restore();c.beginPath();c.rect(-26,-40,60,40);sh(c,'#C98B4B',5);c.beginPath();c.arc(4,-40,24,PI,0);c.strokeStyle=I;c.lineWidth=6;c.stroke();}
  if(k==='pond'){el(c,0,0,112,82*m.q);sh(c,'#74CDEE',5);el(c,0,6,90,58*m.q);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=4;c.stroke();for(const q of [0,1,2]){const a=t*.6+q*1.1,dx=Math.cos(a)*56,dy=Math.sin(a)*36*m.q;el(c,dx,dy,q?14:20,q?10:14);sh(c,q?'#FFE27A':WH,4);el(c,dx+(q?9:14),dy-(q?9:14),q?8:11,q?8:11);sh(c,q?'#FFE27A':WH,4);c.fillStyle=OR;c.fillRect(dx+(q?15:23),dy-(q?11:16),9,5);}}
  if(k==='bench'){shd(70,26);c.beginPath();c.rect(-70,-34,140,20);sh(c,'#D98A45',5);c.beginPath();c.rect(-70,-8,140,18);sh(c,'#D98A45',5);}
  if(k==='balls'){shd(40,24);el(c,-18,-10,30,30);sh(c,BL,5);c.beginPath();c.arc(-18,-10,30,-.6,.9);sh(c,YE,5);el(c,34,4,18,18);sh(c,OR,5);}
  c.restore();
}
function ground(c:Ctx,t:number,m:Cam,wa:number){
  c.fillStyle='#A6DE84';c.fillRect(-560,-980,1120,1960);
  for(const [a,r,z] of PATCH){const [x,y]=rot(Math.cos(a)*r,Math.sin(a)*r,wa),[X,Y]=pj(m,x,y);el(c,X,Y,z*m.s*1.3,z*m.s*m.q);c.fillStyle=z>.33?'#9EDA7C':'#ABE28A';c.fill();}
  // sandy ring round the ride with footprints of stones
  const dz=-.42*Math.sqrt(1-m.q*m.q)*m.s;el(c,m.x,m.y-dz,2.18*m.s,2.18*m.s*m.q);c.fillStyle='#F1D9A2';c.fill();
  for(let i=0;i<26;i++){const [x,y]=rot(Math.cos(i*TAU/26)*2.02,Math.sin(i*TAU/26)*2.02,wa),[X,Y]=pj(m,x,y);el(c,X,Y-dz,i%2?11*m.s/278:7*m.s/278,(i%2?11:7)*m.q*m.s/278);c.fillStyle='#E6CB90';c.fill();}
  for(const [a,r,k] of FLO){const [x,y]=rot(Math.cos(a)*r,Math.sin(a)*r,wa),[X,Y]=pj(m,x,y);const f=['#FFFFFF','#FFD21F','#FF8FB6','#FFFFFF'][k],z=m.s/278;for(let j=0;j<5;j++){el(c,X+Math.cos(j*TAU/5)*7*z,Y+Math.sin(j*TAU/5)*7*z,5*z,5*z);c.fillStyle=f;c.fill();}el(c,X,Y,4*z,4*z);c.fillStyle='#F2A21B';c.fill();}
}
const items=(c:Ctx,t:number,m:Cam,wa:number,front:boolean)=>ITEMS.map(([a,r,k,z],i)=>{const [x,y]=rot(Math.cos(a)*r,Math.sin(a)*r,wa);return {x,y,k,z,i};}).filter(o=>(o.y<-.2)===front).sort((a,b)=>b.y-a.y).forEach(o=>item(c,t,m,o.k,o.x,o.y,o.z,o.i));

// ---------- the ride. ra = how far it has turned, dir = turning direction for the arrows in the middle
function deck(c:Ctx,t:number,m:Cam,ra:number,dir:number){
  const up=Math.sqrt(1-m.q*m.q),cy=m.y+.42*up*m.s,r=1.72*m.s,th=.2*up*m.s,k=m.s/278;
  el(c,m.x+8,cy+th+12*k,r*1.03,r*m.q*1.03);c.fillStyle='rgba(60,40,10,.25)';c.fill();
  el(c,m.x,cy+th,r,r*m.q);sh(c,'#B4271A',6*k);if(th>4){c.fillStyle='#B4271A';c.fillRect(m.x-r,cy,2*r,th);c.strokeStyle=I;c.lineWidth=6*k;c.beginPath();c.moveTo(m.x-r,cy);c.lineTo(m.x-r,cy+th);c.moveTo(m.x+r,cy);c.lineTo(m.x+r,cy+th);c.stroke();}
  c.save();c.translate(m.x,cy);c.scale(1,m.q);
  for(let i=0;i<12;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-ra+i*TAU/12,-ra+(i+1)*TAU/12);c.closePath();c.fillStyle=i%2?'#FF8A6B':'#FFE9C4';c.fill();}
  c.beginPath();c.arc(0,0,r,0,TAU);sh(c,null,7*k);c.beginPath();c.arc(0,0,r*.93,0,TAU);c.strokeStyle='rgba(180,39,26,.55)';c.lineWidth=5*k;c.stroke();
  for(let i=0;i<24;i++){const a=-ra+(i+.5)*TAU/24;el(c,Math.cos(a)*r*.965,Math.sin(a)*r*.965,5*k,5*k);c.fillStyle=(i+Math.floor(t*3+.5))%2?YE:WH;c.fill();}
  // middle plate: two arrows chase each other in the turning direction
  c.beginPath();c.arc(0,0,.4*m.s,0,TAU);sh(c,dir<0?RED:'#FFC933',6*k);const h=.26*m.s,a0=-t*1.5*dir;
  for(const o of [0,PI]){c.strokeStyle=dir<0?WH:I;c.lineWidth=15*k;c.lineCap='butt';const a=a0+o;c.beginPath();c.arc(0,0,h,a,a-1.75*dir,dir>0);c.stroke();const e=a-1.75*dir;c.save();c.translate(Math.cos(e)*h,Math.sin(e)*h);c.rotate(e-dir*PI/2);c.beginPath();c.moveTo(34*k,0);c.lineTo(-6*k,-24*k);c.lineTo(-6*k,24*k);c.closePath();c.fillStyle=dir<0?WH:I;c.fill();c.restore();}
  c.restore();
}

// ---------- the four. Mouth at 0,0
type St={o:number,look:P2,m:'sad'|'joy'|'smug'|'shock'|'sleep'|'calm'|'hope'|'proud'|'angry',fat?:number,chew?:number,hold?:P2|null,arms?:number,lick?:number};
function eye(c:Ctx,x:number,y:number,r:number,s:St,lid:string,t:number){
  const m=s.m;if(m==='sleep'||m==='joy'||(m!=='shock'&&Math.sin(t*TAU*7/END+x*.001+r)>.992)){c.strokeStyle=I;c.lineWidth=7;c.lineCap='round';c.beginPath();if(m==='joy')c.arc(x,y+8,r*.72,PI+.3,-.3);else c.arc(x,y-6,r*.72,.3,PI-.3);c.stroke();return;}
  const g=m==='shock'?1.16:1;el(c,x,y,r*g,r*g*1.06);sh(c,WH,5);c.save();el(c,x,y,r*g-2,r*g*1.06-2);c.clip();
  const p=m==='shock'?r*.34:m==='sad'||m==='hope'?r*.66:r*.52,px=x+s.look[0]*r*.42,py=y+s.look[1]*r*.42;el(c,px,py,p,p*1.08);c.fillStyle=I;c.fill();el(c,px-p*.34,py-p*.4,p*.36,p*.36);c.fillStyle=WH;c.fill();if(m==='sad'||m==='hope'){el(c,px+p*.36,py+p*.4,p*.2,p*.2);c.fill();}
  if(m==='smug'||m==='calm'){c.fillStyle=lid;const h=m==='smug'?r*.92:r*.5;c.fillRect(x-r*1.3,y-r*1.4,r*2.6,h);c.strokeStyle=I;c.lineWidth=5;c.beginPath();c.moveTo(x-r*1.3,y-r*1.4+h);c.lineTo(x+r*1.3,y-r*1.4+h);c.stroke();}
  c.restore();el(c,x,y,r*g,r*g*1.06);sh(c,null,5);
  if(m==='sad'||m==='angry'){c.strokeStyle=I;c.lineWidth=8;c.lineCap='round';const d=Math.sign(x)*(m==='sad'?1:-1);c.beginPath();c.moveTo(x-r*.8*Math.sign(x),y-r*1.45-d*Math.sign(x)*9);c.lineTo(x+r*.8*Math.sign(x),y-r*1.45+d*Math.sign(x)*9);c.stroke();}
}
/** o = 0 shut .. 1 wide open */
function mouth(c:Ctx,s:St,w:number,h:number,t:number,teeth=0){
  const o=s.o;if(o>.06){el(c,0,0,w*(.7+.3*o),h*o);sh(c,'#7A1530',6);c.save();el(c,0,0,w*(.7+.3*o)-3,h*o-3);c.clip();el(c,0,h*o*.75,w*.62,h*.5);c.fillStyle='#FF7F92';c.fill();if(teeth)for(const q of [-1,1]){c.beginPath();c.rect(q*w*.5-11,h*o-32,22,30);sh(c,WH,4);}c.restore();return;}
  c.strokeStyle=I;c.lineWidth=7;c.lineCap='round';c.beginPath();
  if(s.chew){const k=Math.sin(t*26)*5;c.moveTo(-w*.42,k);c.quadraticCurveTo(0,8-k*1.6,w*.42,k);c.stroke();return;}
  if(s.m==='sad'){for(let j=0;j<=12;j++){const x=lerp(-w*.42,w*.42,j/12),y=9-12*Math.sin(j/12*PI)+Math.sin(j*2+t*30)*2;j?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();return;}
  if(s.m==='shock'){el(c,0,4,12,15);sh(c,'#7A1530',5);return;}
  if(s.m==='smug'){c.moveTo(-w*.3,4);c.quadraticCurveTo(w*.1,20,w*.5,-10);c.stroke();}else{c.moveTo(-w*.42,-2);c.quadraticCurveTo(0,s.m==='joy'||s.m==='proud'?30:14,w*.42,-2);c.stroke();}
  if(s.lick){const x=lerp(-w*.3,w*.42,.5+.5*Math.sin(t*9));el(c,x,8,13,11);sh(c,'#FF7F92',4);}
}
const cheeks=(c:Ctx,x:number,y:number,k=1)=>{for(const q of [-1,1]){el(c,q*x,y,18*k,12*k);c.fillStyle='rgba(255,80,110,.35)';c.fill();}};
function hippo(c:Ctx,t:number,s:St){const B='#9A84E0',D='#7C66C8',L='#C3B3F5',f=s.fat||0;
  el(c,0,104,(92+18*f),(62+10*f));sh(c,B,6);el(c,0,116,62+16*f,42+8*f);c.fillStyle=L;c.fill();
  for(const q of [-1,1]){el(c,q*50,-128,20,23);sh(c,B,5);el(c,q*50,-126,9,12);c.fillStyle='#FFB3C9';c.fill();}
  el(c,0,-72,74,66);sh(c,B,6);const j=s.o;el(c,0,18+26*j,94,46+34*j);sh(c,D,6);
  c.save();c.translate(0,20+8*j);mouth(c,s,74,58,t,1);c.restore();
  // upper lip lies over the open mouth
  c.beginPath();c.moveTo(-96,4-10*j);c.bezierCurveTo(-104,-62-14*j,-52,-66-14*j,0,-60-14*j);c.bezierCurveTo(52,-66-14*j,104,-62-14*j,96,4-10*j);c.bezierCurveTo(60,18-16*j,-60,18-16*j,-96,4-10*j);c.closePath();sh(c,L,6);
  for(const q of [-1,1]){el(c,q*32,-32-14*j,10,8);c.fillStyle=I;c.fill();}
  for(const q of [-1,1])eye(c,q*30,-92-6*j,23,s,B,t);cheeks(c,76,-20,1);
  if(s.m==='sad'){const u=(t*.9)%1;for(const q of [-1,1]){const y=-66+u*74;c.beginPath();c.moveTo(q*56,y-22);c.quadraticCurveTo(q*56+15,y+4,q*56,y+9);c.quadraticCurveTo(q*56-15,y+4,q*56,y-22);sh(c,'#59C3F5',3);}}
}
function fox(c:Ctx,t:number,s:St){const B='#F58A2C',D='#D66A12',f=s.fat||0;
  c.save();c.translate(58+14*f,120);c.rotate(.5+.14*Math.sin(t*TAU*30/END));c.beginPath();c.moveTo(0,20);c.bezierCurveTo(60,20,84,-30,52,-92);c.bezierCurveTo(20,-60,-10,-30,0,20);c.closePath();sh(c,B,6);c.beginPath();c.moveTo(52,-92);c.bezierCurveTo(30,-72,26,-62,24,-52);c.quadraticCurveTo(46,-40,70,-48);c.quadraticCurveTo(68,-70,52,-92);c.closePath();sh(c,CR,4);c.restore();
  el(c,0,98+6*f,62+30*f,58+18*f);sh(c,B,6);el(c,0,108+6*f,40+28*f,42+16*f);c.fillStyle=CR;c.fill();
  for(const q of [-1,1]){c.beginPath();c.moveTo(q*30,-88);c.lineTo(q*78,-146);c.lineTo(q*84,-62);c.closePath();sh(c,B,6);c.beginPath();c.moveTo(q*48,-88);c.lineTo(q*70,-122);c.lineTo(q*74,-74);c.closePath();c.fillStyle='#5A2A1A';c.fill();}
  const w=1+.1*f;c.beginPath();c.moveTo(0,-104);c.bezierCurveTo(62*w,-106,96*w,-62,92*w,-16);c.quadraticCurveTo(52*w,8,34,36);c.quadraticCurveTo(0,58,-34,36);c.quadraticCurveTo(-52*w,8,-92*w,-16);c.bezierCurveTo(-96*w,-62,-62*w,-106,0,-104);c.closePath();sh(c,B,6);
  c.beginPath();c.moveTo(88*w,-14);c.quadraticCurveTo(52*w,8,34,33);c.quadraticCurveTo(0,55,-34,33);c.quadraticCurveTo(-52*w,8,-88*w,-14);c.quadraticCurveTo(-40,-40,0,-22);c.quadraticCurveTo(40,-40,88*w,-14);c.closePath();c.fillStyle=CR;c.fill();
  c.save();c.translate(0,10+6*s.o);mouth(c,s,44,36,t);c.restore();el(c,0,-24,16,11);c.fillStyle=I;c.fill();
  for(const q of [-1,1])eye(c,q*36,-56,22,s,D,t);if(f>.3)cheeks(c,64,-8,1);
}
function turtle(c:Ctx,t:number,s:St){const B='#35B8A6',D='#1F8F80';const br=s.m==='sleep'?Math.sin(t*2.4)*3:0;
  el(c,0,70,104,74+br);sh(c,'#D9552F',6);c.save();el(c,0,70,101,71+br);c.clip();for(const [x,y,r] of [[0,86,34],[-66,72,30],[66,72,30],[-36,130,30],[36,130,30]]){c.beginPath();for(let j=0;j<6;j++)c.lineTo(x+Math.cos(j*TAU/6+.5)*r,y+Math.sin(j*TAU/6+.5)*r);c.closePath();sh(c,'#F47C4E',5);}c.restore();
  for(const q of [-1,1]){el(c,q*72,130,24,16,q*.4);sh(c,B,5);}
  c.save();c.translate(0,br*.7);if(s.m==='sleep')c.rotate(-.09);el(c,0,-28,76,66);sh(c,B,6);el(c,-22,-66,26,14,-.3);c.fillStyle='rgba(255,255,255,.3)';c.fill();
  c.save();c.translate(0,6+4*s.o);mouth(c,s,46,36,t);c.restore();for(const q of [-1,1])eye(c,q*32,-46,23,s,D,t);cheeks(c,54,-12,.9);c.restore();
  if(s.m==='sleep')for(let i=0;i<3;i++){const u=(((t+40)*.45+i/3)%1);c.save();c.globalAlpha*=Math.sin(u*PI);text(c,'Z',46+u*46+Math.sin(u*6)*8,-104-u*84,34+u*22,I);c.restore();}
}
function frog(c:Ctx,t:number,s:St){const B='#8FD62E',D='#66AD12';
  for(const q of [-1,1]){el(c,q*62,112,38,22,q*.3);sh(c,D,5);}el(c,0,78,68,56);sh(c,B,6);c.beginPath();c.moveTo(-44,56);c.lineTo(44,56);c.lineTo(52,118);c.quadraticCurveTo(0,140,-52,118);c.closePath();sh(c,WH,5);
  // hat
  const hy=-74;c.beginPath();c.moveTo(-34,hy+6);c.lineTo(-38,hy-34);c.bezierCurveTo(-76,hy-44,-58,hy-96,-24,hy-82);c.bezierCurveTo(-12,hy-112,22,hy-110,28,hy-82);c.bezierCurveTo(62,hy-94,74,hy-42,38,hy-34);c.lineTo(34,hy+6);c.closePath();sh(c,WH,6);c.beginPath();c.moveTo(-37,hy-14);c.lineTo(37,hy-14);c.strokeStyle=I;c.lineWidth=5;c.stroke();
  for(const q of [-1,1]){el(c,q*52,-58,32,32);sh(c,B,6);}
  el(c,0,-6,92,58);sh(c,B,6);c.save();el(c,0,-6,89,55);c.clip();el(c,0,42,84,34);c.fillStyle='#D6F39A';c.fill();c.restore();el(c,0,-6,92,58);sh(c,null,6);
  for(const q of [-1,1]){el(c,q*10,-28,4,4);c.fillStyle=I;c.fill();eye(c,q*52,-60,23,s,D,t);}cheeks(c,68,4,.9);c.save();c.translate(0,8);mouth(c,s,66,40,t);c.restore();
  const arm=(x0:number,x:number,y:number)=>{c.lineCap='round';for(const [w,f] of [[28,I],[17,B]] as [number,string][]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x0,66);c.quadraticCurveTo((x0+x)/2+Math.sign(x0)*24,80,x,y);c.stroke();}el(c,x,y,17,16);sh(c,B,5);};
  if(s.arms){const w=Math.sin(t*22)*9;arm(-58,-124,-40+w);arm(58,124,-40-w);}else{arm(-58,-66,104);if(s.hold){donut(c,s.hold[0],s.hold[1],1,0);arm(58,s.hold[0]+26,s.hold[1]+24);}else arm(58,70,100);}
}
const SPR=['#FFFFFF','#FFD21F','#2FD0C8','#5A5BF0'];
function donut(c:Ctx,x:number,y:number,k:number,r:number){c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);
  const ring=(a:number,b:number,f:string,w:number)=>{c.beginPath();c.arc(0,0,a,0,TAU);c.arc(0,0,b,0,TAU,true);c.fillStyle=f;c.fill();if(w){c.strokeStyle=I;c.lineWidth=w;c.beginPath();c.arc(0,0,a,0,TAU);c.stroke();c.beginPath();c.arc(0,0,b,0,TAU);c.stroke();}};
  ring(42,13,'#E9A85B',5);c.beginPath();for(let j=0;j<=60;j++){const a=j/60*TAU,q=36+2.4*Math.sin(a*7);j?c.lineTo(Math.cos(a)*q,Math.sin(a)*q):c.moveTo(q,0);}c.closePath();c.arc(0,0,16.5,0,TAU,true);c.fillStyle=PK;c.fill();
  for(let i=0;i<13;i++){const a=i*2.4,q=22+(i*5)%11;c.save();c.translate(Math.cos(a)*q,Math.sin(a)*q);c.rotate(i*1.7);c.fillStyle=SPR[i%4];c.fillRect(-5,-1.8,10,3.6);c.restore();}
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=4;c.lineCap='round';c.beginPath();c.arc(0,0,30,3.5,4.4);c.stroke();c.restore();}
const burst=(c:Ctx,x:number,y:number,u:number,r:number)=>{if(u<0||u>1)return;c.save();c.translate(x,y);c.globalAlpha=1-u*u;c.strokeStyle=WH;c.lineCap='round';c.lineWidth=15*(1-u)+3;for(let i=0;i<12;i++){const a=i*TAU/12+.2,p=r*(.6+.8*eo(u));c.beginPath();c.moveTo(Math.cos(a)*p,Math.sin(a)*p);c.lineTo(Math.cos(a)*(p+r*.4*(1-u)),Math.sin(a)*(p+r*.4*(1-u)));c.stroke();}c.restore();};
type Who='frog'|'fox'|'hippo'|'turtle';const FN={frog,fox,hippo,turtle};
function riders(c:Ctx,t:number,m:Cam,ra:number,S:Record<Who,St>,lean=0,kk=1){
  (Object.keys(FN) as Who[]).map(w=>({w,p:seat(C.SEAT[w],ra)})).sort((a,b)=>b.p[1]-a.p[1]).forEach(({w,p})=>{const [X,Y]=pj(m,p[0],p[1]),k=m.s/278*.98*kk;c.save();c.translate(X,Y);c.rotate(lean);const q=S[w].chew?1+.03*Math.sin(t*26):1;c.scale(k*q,k/q);
    el(c,0,142,86,20);c.fillStyle='rgba(60,20,10,.22)';c.fill();FN[w](c,t,S[w]);c.restore();});
}
// ---------- flights. u = 0..1 of the flight
const at=(n:string,k:'A'|'B',u:number)=>{const a=C.P[n][k] as number[][],q=cl(u)*(a.length-1),i=Math.min(a.length-2,Math.floor(q)),f=q-i;return [0,1,2].map(j=>lerp(a[i][j],a[i+1][j],f));};
function trail(c:Ctx,m:Cam,n:string,k:'A'|'B',u:number,col:string,w:number,al=1){if(u<=0||al<=0)return;c.save();c.globalAlpha*=al;c.lineCap='round';c.lineJoin='round';for(const [W2,f] of [[w+12,WH],[w,col]] as [number,string][]){c.strokeStyle=f;c.lineWidth=W2;c.beginPath();for(let i=0;i<=60;i++){const p=at(n,k,cl(u)*i/60),[X,Y]=pj(m,p[0],p[1]);i?c.lineTo(X,Y):c.moveTo(X,Y);}c.stroke();}c.restore();}
function aim(c:Ctx,m:Cam,t:number,deg:number,len:number,k:number,col=WH){if(k<=0)return;const a=deg*PI/180,[x0,y0]=pj(m,0,-R),[x1,y1]=pj(m,-Math.sin(a)*len*k,-R+Math.cos(a)*len*k);const L=Math.hypot(x1-x0,y1-y0),r=Math.atan2(y1-y0,x1-x0);c.save();c.translate(x0,y0);c.rotate(r);
  for(const [w,f] of [[21,I],[11,col]] as [number,string][]){c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.setLineDash([22,30]);c.lineDashOffset=-t*60;c.beginPath();c.moveTo(70,0);c.lineTo(Math.max(71,L-34),0);c.stroke();}c.setLineDash([]);c.beginPath();c.moveTo(L,0);c.lineTo(L-46,-30);c.lineTo(L-46,30);c.closePath();sh(c,col,6);c.restore();}
const bubble=(c:Ctx,s:string,x:number,y:number,z:number,k:number,tx:number,ty:number)=>{if(k<=0)return;c.save();c.translate(x,y);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width/2+z*.4,h=z*.82;c.beginPath();c.roundRect(-w,-h,2*w,2*h,z*.4);sh(c,WH,8);c.beginPath();const q=Math.sign(ty);c.moveTo(tx*.35-26,q*(h-4));c.lineTo(tx,ty);c.lineTo(tx*.35+26,q*(h-4));c.closePath();c.fillStyle=WH;c.fill();c.beginPath();c.moveTo(tx*.35-26,q*(h-2));c.lineTo(tx,ty);c.lineTo(tx*.35+26,q*(h-2));sh(c,null,8);text(c,s,0,0,z,I);c.restore();};
const lk=(w:Who,p:number[],ra=0,k:number=1):P2=>{const s=seat(C.SEAT[w],ra),dx=p[0]-s[0],dy=p[1]-s[1],d=Math.hypot(dx,dy)||1;return [dx/d*k,-dy/d*k];};
const camTag=(c:Ctx,s:string,slow:string,x:number,y:number,k:number,t:number,z=44)=>{if(k<=0)return;c.save();c.translate(x,y);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width+z*1.5,w2=slow?c.measureText(slow).width+z*.6:0,x0=-(w+w2)/2;c.fillStyle=I;c.fillRect(x0,-z*.7,w,z*1.4);c.fillStyle=(((t+.3)%1)+1)%1<.6?'#FF3B30':'#7A1A18';c.beginPath();c.arc(x0+z*.6,0,z*.24,0,TAU);c.fill();text(c,s,x0+w/2+z*.38,0,z,WH);if(slow){c.fillStyle=WH;c.fillRect(x0+w,-z*.7,w2,z*1.4);text(c,slow,x0+w+w2/2,0,z,I);}c.restore();};
const heart=(c:Ctx,x:number,y:number,k:number)=>{c.save();c.translate(x,y);c.scale(k,k);c.beginPath();c.moveTo(0,26);c.bezierCurveTo(-50,-8,-26,-42,0,-16);c.bezierCurveTo(26,-42,50,-8,0,26);c.closePath();sh(c,'#FF3B6B',5);c.restore();};
/** an owl's face, r = 100 */
function owl(c:Ctx,t:number,lens?:string){const B='#A8693C',D='#7E4A26';
  for(const q of [-1,1]){c.beginPath();c.moveTo(q*30,-88);c.quadraticCurveTo(q*70,-100,q*92,-142);c.quadraticCurveTo(q*108,-80,q*88,-36);c.closePath();sh(c,D,5);}
  el(c,0,190,118,170);sh(c,D,6);el(c,0,200,80,140);c.fillStyle='#E6BE8E';c.fill();for(let j=0;j<4;j++)for(let i=-2;i<=2;i++){c.beginPath();c.arc(i*30+(j%2)*15-7,118+j*30,13,.2,PI-.2);c.strokeStyle=B;c.lineWidth=5;c.stroke();}
  el(c,0,0,112,100);sh(c,B,6);el(c,0,14,84,72);c.fillStyle='#E6BE8E';c.fill();
  c.strokeStyle=I;c.lineWidth=9;c.beginPath();c.moveTo(-10,-10);c.quadraticCurveTo(0,-20,10,-10);c.stroke();
  for(const q of [-1,1]){el(c,q*48,-8,40,40);c.fillStyle=q>0&&lens?lens:'#FFF7D6';c.fill();c.strokeStyle=I;c.lineWidth=10;c.stroke();c.strokeStyle='#D9A31A';c.lineWidth=4;c.stroke();if(!lens||q<0){el(c,q*48+3,-4,19,20);c.fillStyle=I;c.fill();el(c,q*48-4,-12,7,7);c.fillStyle=WH;c.fill();c.fillStyle=B;c.beginPath();c.arc(q*48,-8,35,PI+.25,-.25);c.closePath();c.fill();}}
  c.beginPath();c.moveTo(-14,26);c.lineTo(14,26);c.lineTo(0,54);c.closePath();sh(c,'#F2A21B',5);}

export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(I);
  const base=():Record<Who,St>=>({frog:{o:0,look:[0,-1],m:'calm'},fox:{o:0,look:[-.8,.5],m:'smug'},hippo:{o:0,look:[0,1],m:'hope'},turtle:{o:0,look:[.8,0],m:'sleep'}});
  /** the frog's hand before a throw at time r: aims, pulls back, throws */
  const hand=(t:number,r:number,from:number):P2|null=>{if(t<from||t>=r)return null;const a=eo((t-from)/.25),b=sm(r-.4,r-.14,t),e=cl((t-r+.14)/.14);return [lerp(lerp(66,52,a)+30*b,0,e*e),lerp(lerp(lerp(120,56,a),92,b),0,e*e)];};
  const gulp=(c:Ctx,x:number,y:number,t:number,h:number,s='GULP!')=>tag(c,s,x,y,66,WH,I,pop(t,h+.02,h+.75),.08);
  const wA=(t:number)=>-W*t/3+2.9;                                                     // how far the park has turned, seen from the ride
  function rideScene(c:Ctx,t:number,wa:number,S:Record<Who,St>,mid:()=>void,over:()=>void,dir=1,lean=0){
    ground(c,t,RIDE,wa);items(c,t,RIDE,wa,false);deck(c,t,RIDE,0,dir);mid();riders(c,t,RIDE,0,S,lean);over();items(c,t,RIDE,wa,true);}
  const flying=(c:Ctx,m:Cam,n:string,k:'A'|'B',u:number)=>{if(u<0||u>=1)return;const p=at(n,k,u),[X,Y]=pj(m,p[0],p[1],p[2]);donut(c,X,Y,m.s/278*1.12*(1+p[2]*.2*m.q),u*5);};

  // ---------- 1: hippo hungry, fox fat
  function first(c:Ctx,t:number,ti:number){
    const S=base(),d=V.h1-V.r1,u1=(t-V.r1)/d,u2=(t-V.r2)/d,n=u2>=0?2:1,u=n===2?u2:u1,air=u>=0&&u<1,p=at('hippo','B',u);
    const h1=t-V.h1,h2=t-V.h2,sad=t>V.h2+.05;
    S.frog={o:0,look:air?lk('frog',p):[0,-1],m:t>V.bub?'angry':t>V.h1&&t<V.h1+.5?'shock':'calm',hold:hand(t,V.r1,-2)||hand(t,V.r2,V.h1+.35),arms:t>V.bub&&t<V.owl+.4?1:0};
    if(h2>0&&t<V.bub)S.frog.m='shock';
    const near=(h:number)=>sm(h-.6,h-.45,t)*(t<h?1:0);
    S.fox={o:Math.max(near(V.h1),near(V.h2)),look:air?lk('fox',p):h2>0?[-.7,-.6]:[-.8,.5],m:'smug',fat:(h1>0?.45*eo(h1/.3):0)+(h2>0?.55*eo(h2/.3):0),chew:(h1>0&&h1<.6)||(h2>0&&h2<.7)?1:0,lick:h2>.75?1:0};
    const op=t<V.h1+.1?1:t<V.h1+.6?1-sm(V.h1+.1,V.h1+.3,t):sad?1-sm(V.h2,V.h2+.2,t):sm(V.h1+.6,V.h1+.85,t);
    S.hippo={o:op*(.92+.08*Math.sin(t*12)),look:air?lk('hippo',p):[0,1],m:sad||(h1>.1&&h1<.6)?'sad':'hope'};
    const ak=t<V.h1?1:t<V.h1+.35?1-cl((t-V.h1)/.2):t<V.h2+.2?sm(V.h1+.35,V.h1+.75,t):1-cl((t-V.h2-.2)/.2);
    const [fx,fy]=pj(RIDE,...seat(C.SEAT.fox,0));
    rideScene(c,ti,wA(t),S,()=>{
      if(ak>.02)aim(c,RIDE,ti,0,2*R-.34,ak);if(u1>0&&n===1)trail(c,RIDE,'hippo','B',u1,PK,17,1-cl((t-V.h1-.5)/.3));if(u2>0)trail(c,RIDE,'hippo','B',u2,PK,17,1-cl((t-4.1)/.3));},()=>{
      flying(c,RIDE,'hippo','B',u);burst(c,fx,fy,h1/.35,95);burst(c,fx,fy,h2/.35,95);},1);
    gulp(c,fx-75,fy-215,t,V.h1);gulp(c,fx-75,fy-215,t,V.h2);
    if(t>V.h2)title(c,t,V.h2+.06,V.owl-.05,'SAME THROW.','SAME FOX.');else title(c,t,-9,V.h2+.05,'HE AIMS AT THE HIPPO.','THE FOX EATS.',88,126);
    camTag(c,'RIDE CAM','3X SLOWER',0,566,t<V.owl?1:0,ti);
    bubble(c,'IT CURVED!',-215,205,76,pop(t,V.bub+.1,V.owl+.3),70,125);
  }
  // the owl pops up, the camera flies into her glasses
  function owlIn(c:Ctx,t:number){const a=t-V.owl;if(a<0)return;const z=sm(V.C-.42,V.C-.02,t),k=3.05*Math.pow(9.5,z),y=lerp(1000,170,Math.min(1.03,back(a/.32))),lx=48*3.05,ly=y-8*3.05,X=lerp(lx,0,z),Y=lerp(ly,0,z);
    c.save();c.globalAlpha=cl(a/.2)*.35;c.fillStyle=I;c.fillRect(-560,-980,1120,1960);c.restore();
    c.save();c.translate(X-48*k,Y+8*k);c.scale(k,k);owl(c,t,'#A6DE84');c.restore();
    c.save();el(c,X,Y,35*k,35*k);c.clip();const s=lerp(.26,1,z);c.translate(X*(1-z),Y*(1-z));c.scale(s,s);above(c,t);c.restore();
    if(z<=0||t<V.C){c.save();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.09*35*k;c.lineCap='round';c.beginPath();c.arc(X,Y,27*k,3.5,4.2);c.stroke();c.restore();}
    bubble(c,"NO, IT DIDN'T.",0,-470,104,pop(t,V.owl+.3,V.C-.25),-20,190);}
  // ---------- 2: from straight above
  const D3=V.h3-V.go3;
  function above(c:Ctx,t:number){
    const u=t<V.r3?-1:t<V.go3?0.0001:(t-V.go3)/D3,re=C.P.hippo.T as number,ra=t<V.r3?(t-V.r3)/3*W:t<V.go3?0:Math.max(0,t-V.go3)/D3*re*W,S=base(),p=at('hippo','A',Math.max(0,u)),h=t-V.h3,frz=t>=V.r3&&t<V.go3;
    S.frog={o:0,look:t>=V.go3?lk('frog',p,ra):[0,-1],m:h>0?'shock':'calm',hold:hand(t,V.r3,0)};
    S.fox={o:sm(V.h3-.6,V.h3-.2,t)*(h<0?1:0),look:lk('fox',p,ra),m:'smug',fat:1+(h>0?.25*eo(h/.3):0),chew:h>0&&h<.7?1:0,lick:frz||h>.7?1:0};
    S.hippo={o:h<0?.92+.08*Math.sin(t*14):0,look:lk('hippo',p,ra),m:h>-.3?'sad':'hope'};
    ground(c,t,OWL,0);items(c,t,OWL,0,false);items(c,t,OWL,0,true);deck(c,t,OWL,ra,1);
    // where the hippo was at the moment of the throw
    const [hx,hy]=pj(OWL,0,R);if(t>V.go3+.25){c.save();c.setLineDash([16,14]);c.globalAlpha=pop(t,V.go3+.25);el(c,hx,hy,74,74);c.strokeStyle=I;c.lineWidth=13;c.stroke();c.strokeStyle=WH;c.lineWidth=7;c.stroke();c.restore();}
    const e=at('hippo','A',1),[x0,y0]=pj(OWL,0,-R),[ex,ey]=pj(OWL,e[0],e[1]),ang=Math.atan2(ey-y0,ex-x0),L=Math.hypot(ex-x0,ey-y0);
    const lineK=sm(V.r3+1.25,V.r3+1.6,t);
    if(u>0)trail(c,OWL,'hippo','A',u<=.001?0:u,PK,17);riders(c,t,OWL,ra,S);
    if(lineK>0){c.save();for(const [w,f] of [[17,I],[9,WH]] as [number,string][]){c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.setLineDash([20,26]);c.beginPath();c.moveTo(x0+Math.cos(ang)*60,y0+Math.sin(ang)*60);c.lineTo(x0+Math.cos(ang)*L*lineK,y0+Math.sin(ang)*L*lineK);c.stroke();}c.restore();}
    if(frz||t<V.go3+.2){const al=1-cl((t-V.go3)/.2),q=145;   // px per 3 m/s, both arrows to the same scale
      const arrow=(X:number,Y:number,a:number,len:number,k:number,col:string)=>{if(k<=0)return;const l=len*Math.min(1,k);c.save();c.globalAlpha=al;c.translate(X,Y);c.rotate(a);c.beginPath();c.moveTo(0,-15);c.lineTo(l-46,-15);c.lineTo(l-46,-38);c.lineTo(l,0);c.lineTo(l-46,38);c.lineTo(l-46,15);c.lineTo(0,15);c.closePath();sh(c,col,7);c.restore();};
      const k1=eo((t-V.r3-.1)/.3),k2=eo((t-V.r3-.65)/.3),mv=sm(V.r3+1.1,V.r3+1.4,t);
      if(t>V.r3+.1)arrow(x0+q*mv,y0,-PI/2,q*3,k1,OR);if(t>V.r3+.65)arrow(x0,y0,0,q,k2,BL);
      c.save();c.globalAlpha=al;tag(c,'HIS THROW',-215,60,72,OR,WH,pop(t,V.r3+.15));tag(c,"+ THE RIDE'S SPEED",150,y0+112,66,BL,WH,pop(t,V.r3+.7));c.restore();}
    if(t>=V.r3)flying(c,OWL,'hippo','A',Math.max(0,u));
    const [fx,fy]=pj(OWL,...seat(C.SEAT.fox,ra));burst(c,fx,fy,h/.35,95);gulp(c,Math.min(330,fx),fy+165,t,V.h3);
    // dark lens edge
    c.save();c.strokeStyle=I;c.lineWidth=60;c.beginPath();c.roundRect(-565,-985,1130,1970,210);c.stroke();c.restore();
    title(c,t,V.C-.02,V.r3+.02,'SAME THROW,','SEEN FROM ABOVE',88,100,.05);title(c,t,V.go3+.05,V.D+.05,'IT FLIES STRAIGHT.','THE SEATS MOVE.',92,108,.85);
    camTag(c,'OWL CAM',t<V.r3?'3X SLOWER':frz?'FROZEN':'6X SLOWER',0,frz&&t>V.r3+.6?672:t<V.go3+.2&&t>V.r3?672:566,t>=V.C-.02&&!(t>V.r3&&t<V.go3+.2)?1:0,t);
  }
  // ---------- 3: aims at the turtle
  function third(c:Ctx,t:number){
    const S=base(),u=(t-V.r4)/(V.h4-V.r4),air=u>=0&&u<1,p=at('turtle','B',u),h=t-V.h4,ak=sm(V.D+.75,V.D+1.15,t),wk=t>V.D+1.15,miss=u>.42;
    S.frog={o:0,look:air?lk('frog',p):h>0?[0,-1]:lerp(0,1,ak)>.5?[-.75,-.6]:[0,-1],m:h>0?'proud':'calm',hold:hand(t,V.r4,V.D+.3)};
    S.turtle={o:wk?(miss?1-sm(.55,.8,u):sm(V.D+1.3,V.D+1.5,t)):0,look:air?lk('turtle',p):h>0?[.7,-.7]:[.6,.7],m:!wk?'sleep':h>0?(h>.2?'sad':'shock'):'hope'};
    S.hippo={o:h<0?sm(.25,.6,u):0,look:air?lk('hippo',p):[0,1],m:h>.75?'joy':h>0?'joy':u>.4?'hope':'sad',chew:h>0&&h<.7?1:0,fat:h>0?.6*eo(h/.3):0};
    S.fox={o:h>0?0:0,look:air?lk('fox',p):h>0?[-.7,-.7]:[-.8,.5],m:h>0?'shock':'smug',fat:1};
    const [hx,hy]=pj(RIDE,0,R);
    rideScene(c,t,wA(t),S,()=>{
      const a=lerp(0,40,ak);aim(c,RIDE,t,a,lerp(2*R-.34,2.0,ak),(t<V.D+.3?cl((t-V.D)/.25):1)*(1-cl((t-V.h4)/.2)));
      if(u>0)trail(c,RIDE,'turtle','B',u,PK,17,1-cl((t-V.h4-.7)/.3));},()=>{flying(c,RIDE,'turtle','B',u);burst(c,hx,hy,h/.35,105);
      if(h>.1)for(let i=0;i<7;i++){const q=((h*.9+i*.143)%1);c.save();c.globalAlpha=1-q;heart(c,hx+(i%2?1:-1)*(95+i*13)+Math.sin(q*6+i)*12,hy-10-q*120,.6+.3*(i%3));c.restore();}});
    gulp(c,hx+190,hy+95,t,V.h4);
    title(c,t,V.D+.1,V.h4,'SO HE AIMS','AT THE TURTLE.',88,112);if(h>=0)title(c,t,V.h4+.05,V.E+.1,'THE HIPPO','EATS!',88,126);camTag(c,'RIDE CAM','3X SLOWER',0,566,1,t);
  }
  // ---------- 4: one for himself, both cameras at once
  const M1:Cam={x:0,y:-192,s:150,q:1},M2:Cam={x:0,y:392,s:150,q:1};
  function split(c:Ctx,t:number){
    const Tf=V.h5-V.r5,u=(t-V.r5)/Tf,air=u>=0&&u<1,ra=clampRa(t),h=t-V.h5,inn=(1-eo((t-V.E)/.35)),out=Math.pow(cl((t-V.F+.05)/.3),2);
    function clampRa(q:number){return W*(Math.min(q,V.h5)-V.r5)/2;}
    const pB=at('self','B',u),pA=at('self','A',u);
    const mk=(p:number[],r:number):Record<Who,St>=>{const S=base(),o=sm(.72,.9,u)*(h<0?1:0);
      S.frog={o,look:air?lk('frog',p,r):[-.6,-.6],m:h>0?'joy':'proud',hold:hand(t,V.r5,V.E+.3),chew:h>0&&h<.7?1:0};
      S.fox={o:0,look:lk('fox',p,r),m:air?'calm':'smug',fat:1};S.hippo={o:0,look:lk('hippo',p,r),m:h>0?'joy':'calm',fat:.6};S.turtle={o:0,look:lk('turtle',p,r),m:air||h>0?'calm':'hope'};return S;};
    const pan=(m:Cam,y0:number,y1:number,dx:number,ride:boolean)=>{c.save();c.translate(dx,0);c.beginPath();c.rect(-560,y0,1120,y1-y0);c.clip();
      const wa=ride?-ra+.9:.9,r=ride?0:ra,k=ride?'B':'A' as 'A'|'B',p=ride?pB:pA;ground(c,t,m,wa);items(c,t,m,wa,false);items(c,t,m,wa,true);deck(c,t,m,r,1);
      if(!ride){c.fillStyle='rgba(20,40,160,.10)';c.fillRect(-560,y0,1120,y1-y0);}
      trail(c,m,'self',k,u,ride?PK:YE,15);riders(c,t,m,r,mk(p,r));
      flying(c,m,'self',k,u);const [fx,fy]=pj(m,...seat(0,r));burst(c,fx,fy,h/.35,62);
      c.restore();};
    c.save();c.translate(0,0);pan(M1,-985,78,(-inn-out)*1120,true);pan(M2,78,985,(inn+out)*1120,false);
    {const nod=h>.3?Math.sin((h-.3)*9)*Math.exp(-(h-.3)*.8)*22:0;c.save();c.translate(-395+(inn+out)*1120,640+nod);c.scale(.92,.92);owl(c,t);c.restore();}
    c.fillStyle=I;c.fillRect(-560+(inn+out)*1120,71,1120,14);
    const on=inn<.02&&out<=0;
    if(on){camTag(c,'RIDE CAM',"",-330,-440,1,t,40);camTag(c,'OWL CAM',"",-338,135,1,t,40);tag(c,'2X SLOWER',385,-440,40,WH,I,1);
      tag(c,'A LOOP',345,-30,62,PK,WH,pop(t,V.h5-.55)*(1+.06*Math.sin(t*8)));tag(c,'STRAIGHT',345,560,62,YE,I,pop(t,V.h5-.3)*(1-.06*Math.sin(t*8)));}
    c.restore();
    title(c,t,V.E+.1,V.h5+.2,'CAN HE THROW ONE','TO HIMSELF?',84,100);title(c,t,V.h5+.25,V.F,'SAME DONUT.','BOTH ARE RIGHT.',84,104,.55);
  }
  // ---------- 5: the other way
  const f0=wA(V.F),wF=(t:number)=>{const a=V.F+.45,b=V.F+1.45,x=cl((t-a)/(b-a)),S=x*x*x-x*x*x*x/2;return f0-W/3*((t-V.F)-2*((b-a)*S+Math.max(0,t-b)));};   // slows down, then runs back at the same speed
  function other(c:Ctx,t:number){
    const S=base(),u=Math.min(t,V.iris)-V.r6,uu=u/(3*C.P.other.T),turn=sm(V.F+.45,V.F+1.45,t),ask=t>V.ask;
    S.frog={o:0,look:[0,-1],m:'calm',hold:hand(t,V.r6,V.ask+.2)};const q=(d:number)=>ask?sm(V.ask+d,V.ask+d+.2,t)*(.9+.1*Math.sin(t*11+d*9)):0;
    S.hippo={o:q(.7),look:[0,1],m:'hope',fat:.6};S.fox={o:q(1.1),look:[-.8,.5],m:ask?'hope':'smug',fat:1};S.turtle={o:q(1.5),look:[.8,.5],m:'hope'};
    const lean=.13*Math.sin(PI*cl((t-V.F-.35)/1.3));
    const [hx,hy]=pj(RIDE,0,R),[fx,fy]=pj(RIDE,...seat(C.SEAT.fox,0)),[tx,ty]=pj(RIDE,...seat(C.SEAT.turtle,0));
    const ak=sm(V.ask+.05,V.ask+.45,t);
    rideScene(c,t,wF(t),S,()=>{if(ak>0)aim(c,RIDE,t,0,2*R-.34,ak);if(uu>0)trail(c,RIDE,'other','B',uu,PK,17);},()=>{if(uu>=0&&t<V.iris)flying(c,RIDE,'other','B',uu);},turn>.5?-1:1,lean);
    // big arrow round the ride, turning the new way (clockwise from above)
    const k=pop(t,V.F+.6),puls=1+.05*Math.sin(t*9);if(k>0){const rr=1.93*RIDE.s,cy=RIDE.y+.42*.6*RIDE.s+14,run=t*1.3;c.save();c.translate(0,cy);c.scale(1,RIDE.q);c.globalAlpha=Math.min(1,k);
      const a0=PI*.5-.95,a1=PI*.5+.95;for(const [w,f] of [[54,I],[38,RED]] as [number,string][]){c.strokeStyle=f;c.lineWidth=w*puls;c.lineCap='butt';c.beginPath();c.arc(0,0,rr,a0-(w>50?.015:0),lerp(a0,a1,eo((t-V.F-.6)/.5)));c.stroke();}
      const e=lerp(a0,a1,eo((t-V.F-.6)/.5));c.save();c.translate(Math.cos(e)*rr,Math.sin(e)*rr);c.rotate(e+PI/2);c.beginPath();c.moveTo(86,0);c.lineTo(-4,-60);c.lineTo(-4,60);c.closePath();sh(c,RED,8);c.restore();
      for(let i=0;i<5;i++){const v=((run+i/5)%1),a=lerp(a0+.1,a1-.12,v);if(t<V.F+1.1)continue;c.save();c.globalAlpha=Math.sin(v*PI);c.translate(Math.cos(a)*rr,Math.sin(a)*rr);c.rotate(a+PI/2);c.strokeStyle=WH;c.lineWidth=9;c.beginPath();c.moveTo(-10,-13);c.lineTo(8,0);c.lineTo(-10,13);c.stroke();c.restore();}c.restore();}
    title(c,t,V.F+.12,V.ask-.02,'NOW IT TURNS','THE OTHER WAY.',88,110);if(t>=V.ask)title(c,t,V.ask,END,'SAME THROW AT THE HIPPO.','WHO EATS?',80,130);
    const w=(i:number)=>Math.sin(t*5+i*2)*7;tag(c,'HIPPO?',hx+205,hy+10+w(0),70,WH,I,pop(t,V.ask+.75));tag(c,'FOX?',fx-55,fy+190+w(1),70,WH,I,pop(t,V.ask+1.15));tag(c,'TURTLE?',tx+50,ty+190+w(2),70,WH,I,pop(t,V.ask+1.55));
  }
  function iris(c:Ctx,t:number){   // the donut grows into the camera; through its hole the first scene
    const p=(t-V.iris)/(END-V.iris-.1),u=(V.iris-V.r6)/(3*C.P.other.T),q=at('other','B',u),[x,y]=pj(RIDE,q[0],q[1],q[2]),e=eo(p*1.4),X=lerp(x,0,e),Y=lerp(y,0,e),k=1.12*Math.pow(86,Math.max(0,p));
    if(p<1){donut(c,X,Y,k,u*5+p*1.2);c.save();el(c,X,Y,12.5*k,12.5*k);c.clip();}else c.save();
    const s=lerp(.25,1,eo(p));if(p<1){c.translate(X,Y);c.scale(s,s);}first(c,t-END,t-END);c.restore();
  }
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();c.lineCap='butt';
    if(t<V.C){first(c,t,t);owlIn(c,t);}
    else if(t<V.D)above(c,t);
    else if(t<V.E+.35){third(c,t);const k=(t-V.D)/.32;if(k<1){c.save();el(c,0,0,1130*(1-io(k)),1130*(1-io(k)));c.clip();above(c,V.D-.001);c.restore();el(c,0,0,1130*(1-io(k)),1130*(1-io(k)));c.strokeStyle=I;c.lineWidth=22;c.stroke();}if(t>=V.E)split(c,t);}
    else if(t<V.F-.05)split(c,t);
    else{other(c,t);if(t<V.F+.25)split(c,t);if(t>=V.iris)iris(c,t);}
    c.restore();}}/>);
  yield* T(END,END,linear);
});
