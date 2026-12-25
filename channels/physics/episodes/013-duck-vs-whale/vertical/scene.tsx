import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,V=C.V as Record<string,number>,END=C.end as number,TAU=Math.PI*2,PI=Math.PI;
type Ctx=CanvasRenderingContext2D;type P2=[number,number];
const I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,CY='#43D3F5';
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const sm=(a:number,b:number,t:number)=>io((t-a)/(b-a));
const FL=470,WX=-440,DW=170,PX=1000;              // ice level, face of the wall, width of the duck, pixels per metre of free room
const text=(c:Ctx,s:string,x:number,y:number,z:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${z}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+z*.36);};
const tag=(c:Ctx,s:string,x:number,y:number,z:number,bg:string,ink:string,k:number,r=0,w0=0)=>{if(k<=0)return;c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.font=`${z}px Anton`;const w=Math.max(w0,c.measureText(s).width+z*.42);c.fillStyle=bg;c.fillRect(-w/2,-z*.66,w,z*1.32);text(c,s,0,0,z,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:Math.min(1.05,back((t-a)/.2))*(1-cl((t-b+.1)/.1));
const sh=(c:Ctx,fill:string|CanvasGradient,lw=8)=>{c.fillStyle=fill;c.fill();if(lw){c.strokeStyle=I;c.lineWidth=lw;c.stroke();}};
const el=(c:Ctx,x:number,y:number,a:number,b:number,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);};

function sky(c:Ctx,t:number){
  const g=c.createLinearGradient(0,-960,0,FL-60);g.addColorStop(0,'#173A78');g.addColorStop(.45,'#3E8FB8');g.addColorStop(.78,'#F6A9A8');g.addColorStop(1,'#FFD9A8');c.fillStyle=g;c.fillRect(-700,-1000,1400,2000);
  const s=c.createRadialGradient(210,250,10,210,250,420);s.addColorStop(0,'rgba(255,244,200,.95)');s.addColorStop(.18,'rgba(255,226,150,.55)');s.addColorStop(1,'rgba(255,200,150,0)');c.fillStyle=s;c.fillRect(-700,-300,1400,900);
  for(const [y,h,col,k] of [[FL-30,330,'#7C9BC9',1],[FL-20,200,'#A9C3E2',2]] as [number,number,string,number][]){c.fillStyle=col;c.beginPath();c.moveTo(-700,y+40);for(let i=0;i<=14;i++){const x=-700+i*100,q=y-h*(.35+.65*rnd(i,k))*(i%2?1:.55);c.lineTo(x,q);}c.lineTo(700,y+40);c.fill();
    c.fillStyle='rgba(255,255,255,.75)';for(let i=1;i<14;i+=2){const x=-700+i*100,q=y-h*(.35+.65*rnd(i,k));c.beginPath();c.moveTo(x,q);c.lineTo(x-26,q+42);c.lineTo(x-6,q+30);c.lineTo(x+10,q+46);c.lineTo(x+28,q+40);c.fill();}}
  for(let i=0;i<13;i++){const x=-620+i*104+rnd(i,9)*40,h=60+rnd(i,8)*50;c.fillStyle='#1F5C6B';for(let k=0;k<3;k++){c.beginPath();c.moveTo(x-34+k*7,FL-28-k*h*.28);c.lineTo(x,FL-38-h*.45-k*h*.28);c.lineTo(x+34-k*7,FL-28-k*h*.28);c.fill();}}
  const f=c.createLinearGradient(0,FL-30,0,960);f.addColorStop(0,'#E9F8FF');f.addColorStop(.25,'#A9DDF0');f.addColorStop(1,'#3C8DB6');c.fillStyle=f;c.fillRect(-700,FL-30,1400,900);
  const st=Math.max(1-sm(1.4,1.9,t),sm(V.E-.1,V.E+.6,t)*(1-sm(V.F-.6,V.F,t)),sm(V.H-.1,V.H+.8,t));if(st>0){c.fillStyle=`rgba(14,20,66,${.42*st})`;c.fillRect(-700,-1000,1400,2000);c.strokeStyle=`rgba(255,255,255,${.5*st})`;c.lineCap='round';for(let i=0;i<40;i++){const u=(rnd(i,31)+t*(.9+.6*rnd(i,33)))%1,x=700-u*1500,y=-900+rnd(i,32)*1500+u*260,l=26+50*rnd(i,34);c.lineWidth=2+3*rnd(i,35);c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y-l*.18);c.stroke();}}
  c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=4;for(let i=0;i<16;i++){const x=-600+rnd(i,4)*1200,y=FL+30+rnd(i,5)*440,w=40+rnd(i,6)*130;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y-8);c.stroke();}
  c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<46;i++){const x=((rnd(i,1)*1200+t*(14+20*rnd(i,3))+Math.sin(t+i)*18)%1200)-600,y=((rnd(i,2)*2000+t*(60+70*rnd(i,3)))%2000)-1000;c.beginPath();c.arc(x,y,2.5+4*rnd(i,3),0,TAU);c.fill();}
}
function wall(c:Ctx){
  for(let r=0;r<4;r++)for(let k=0;k<4;k++){const w=150,x=WX-w*(k+1)+(r%2&&k===0?0:0)-(r%2?0:0),y=FL-64*(r+1);const ww=r%2&&k===0?75:w,xx=r%2?(k===0?WX-75:WX-75-w*k):x;c.beginPath();c.roundRect(xx+3,y+3,ww-6,58,14);sh(c,k===0?'#F4FBFF':'#DCEFFA',7);c.fillStyle='rgba(110,170,215,.4)';c.beginPath();c.roundRect(xx+12,y+42,ww-24,12,6);c.fill();}
  c.fillStyle='#FFFFFF';c.strokeStyle=I;c.lineWidth=7;c.beginPath();c.moveTo(WX-600,FL-252);c.lineTo(WX-600,FL-272);c.quadraticCurveTo(WX-60,FL-292,WX-8,FL-272);c.quadraticCurveTo(WX+4,FL-250,WX-22,FL-244);c.quadraticCurveTo(WX-50,FL-226,WX-76,FL-246);c.closePath();c.fill();c.stroke();
}
// look: where it looks (own coordinates). lid 0 open .. 1 shut. small = shocked
function eye(c:Ctx,x:number,y:number,r:number,look:P2,lid=0,small=0,lidCol=''){
  el(c,x,y,r,r*1.08);sh(c,'#FFFFFF',Math.max(5,r*.14));const dx=look[0]-x,dy=look[1]-y,l=Math.hypot(dx,dy)||1,q=lerp(.5,.26,small)*r,X=x+dx/l*(r-q-r*.1),Y=y+dy/l*(r-q-r*.1);
  el(c,X,Y,q,q);sh(c,I,0);el(c,X-q*.3,Y-q*.35,q*.3,q*.3);sh(c,'#FFFFFF',0);
  if(lid>0){c.save();el(c,x,y,r,r*1.08);c.clip();c.fillStyle=lidCol;c.strokeStyle=I;c.lineWidth=Math.max(5,r*.14);c.beginPath();c.rect(x-r*1.3,y-r*1.5,r*2.6,r*1.5-r*1.08+r*2.16*lid);c.fill();c.stroke();c.restore();}
}
/** duck: tail at x=0, beak at x=DW, stands on y=0. m: 0 calm, 1 stare, 2 squeezed, 3 happy, 4 gulp */
function duck(c:Ctx,x:number,col:string,dark:string,m:number,t:number,flip=false,hot=0){
  c.save();c.translate(x,FL);if(flip){c.translate(DW,0);c.scale(-1,1);}c.lineJoin='round';c.lineCap='round';
  if(hot>0){const g=c.createRadialGradient(85,-80,20,85,-80,190);g.addColorStop(0,`rgba(255,240,140,${.9*hot})`);g.addColorStop(1,'rgba(255,190,60,0)');c.fillStyle=g;c.fillRect(-140,-290,450,420);}
  c.beginPath();c.moveTo(6,-104);c.quadraticCurveTo(2,-2,80,-3);c.quadraticCurveTo(156,-4,152,-62);c.quadraticCurveTo(140,-92,100,-90);c.quadraticCurveTo(52,-86,6,-104);c.closePath();const g=c.createLinearGradient(0,-110,0,0);g.addColorStop(0,col);g.addColorStop(1,dark);sh(c,g,7);
  c.beginPath();c.moveTo(38,-60);c.quadraticCurveTo(60,-22,104,-46);c.quadraticCurveTo(84,-74,38,-60);sh(c,dark,5);
  c.beginPath();c.moveTo(138,-132);c.quadraticCurveTo(160,-136,DW-3,m===2?-124:-118);c.quadraticCurveTo(160,-98,136,-100);c.closePath();sh(c,'#FF7A2B',6);
  if(m===4||m===1){c.beginPath();c.moveTo(142,-112);c.lineTo(162,-110);c.lineWidth=4;c.strokeStyle=I;c.stroke();}
  el(c,100,-122,48,46);sh(c,col,7);el(c,82,-150,13,7,-.6);c.fillStyle='rgba(255,255,255,.7)';c.fill();
  if(m===3){c.strokeStyle=I;c.lineWidth=8;c.beginPath();c.arc(114,-122,15,PI*1.1,PI*1.9);c.stroke();}
  else if(m===2){c.strokeStyle=I;c.lineWidth=8;c.beginPath();c.moveTo(102,-140);c.lineTo(124,-128);c.lineTo(102,-116);c.stroke();}
  else eye(c,114,-128,m===4?25:22,[600,-260],0,m===4?1:0);
  c.fillStyle='rgba(255,90,60,.45)';el(c,96,-100,11,7);c.fill();
  if(m===4){const d=(t*.9)%1;c.fillStyle='#8FE0FF';c.beginPath();c.arc(58,-150+d*26,8,0,TAU);c.fill();c.strokeStyle=I;c.lineWidth=4;c.stroke();}
  c.restore();
}
function sled(c:Ctx,w:number,h:number){c.lineCap='round';c.strokeStyle=I;c.lineWidth=22;c.beginPath();c.moveTo(34,-26);c.quadraticCurveTo(36,-9,60,-9);c.lineTo(w,-9);c.stroke();c.strokeStyle='#D9E3F2';c.lineWidth=9;c.stroke();
  for(let x=80;x<w-20;x+=170){c.beginPath();c.rect(x,-46,18,32);sh(c,'#8C1C2B',6);}
  c.beginPath();c.roundRect(18,-74,w-18,34,10);sh(c,'#E23A3F',7);c.beginPath();c.roundRect(4,-h,30,h-22,13);sh(c,'#E23A3F',7);c.fillStyle='#FFB9A8';c.fillRect(11,-h+16,6,h-60);}
type G=(c:Ctx,s:number,t:number)=>void;       // s = shock 0..1
const dog:G=(c,s,t)=>{const L:P2=[-300,-20];sled(c,330,150);
  c.save();c.translate(0,-72);const w=Math.sin(t*(s>.5?0:14))*.25;c.strokeStyle=I;c.lineWidth=30;c.beginPath();c.moveTo(276,-60);c.quadraticCurveTo(330,-90,322+w*60,-150);c.stroke();c.strokeStyle='#FFF';c.lineWidth=16;c.stroke();
  c.beginPath();c.moveTo(110,0);c.quadraticCurveTo(100,-150,190,-170);c.quadraticCurveTo(300,-150,296,0);c.closePath();sh(c,'#C97B3C');c.beginPath();c.moveTo(116,-4);c.quadraticCurveTo(112,-110,160,-130);c.quadraticCurveTo(196,-80,184,-4);c.closePath();sh(c,'#FFF6E8',0);
  c.beginPath();c.roundRect(100,-30,86,30,14);sh(c,'#FFF6E8',7);c.beginPath();c.roundRect(214,-34,90,34,16);sh(c,'#C97B3C',7);
  const hy=-215-s*10;el(c,170,hy,84,78);sh(c,'#D98A48');c.beginPath();c.moveTo(150,hy-76);c.quadraticCurveTo(110,hy-20,116,hy+30);c.quadraticCurveTo(150,hy+10,168,hy-76);c.closePath();sh(c,'#FFF6E8',0);
  el(c,112,hy+26,58,40);sh(c,'#FFF6E8');el(c,66,hy+6,20,16);sh(c,I,0);
  c.strokeStyle=I;c.lineWidth=7;if(s<.5){c.beginPath();c.moveTo(78,hy+36);c.quadraticCurveTo(110,hy+60,146,hy+34);c.stroke();}else{el(c,104,hy+46,15,16);sh(c,'#7A1535',6);}
  eye(c,132,hy-28,s>.5?30:25,L,s<.5?.36:0,s,'#D98A48');
  c.save();c.translate(214,hy-54);c.rotate(-.12-s*.7+Math.sin(t*5)*.04);c.beginPath();c.moveTo(-24,0);c.quadraticCurveTo(50,-12,52,70);c.quadraticCurveTo(40,120,4,104);c.quadraticCurveTo(-22,60,-24,0);c.closePath();sh(c,'#7A431C');c.restore();
  c.strokeStyle='#E23A3F';c.lineWidth=16;c.beginPath();c.moveTo(134,hy+70);c.quadraticCurveTo(190,hy+88,238,hy+48);c.stroke();c.restore();};
const bull:G=(c,s,t)=>{const L:P2=[-300,120];sled(c,820,165);c.save();c.translate(0,-72);
  for(const x of [210,330,600,700]){c.beginPath();c.roundRect(x,-150,74,150,18);sh(c,x===330||x===600?'#3B241B':'#54342A');c.beginPath();c.roundRect(x-2,-30,78,30,8);sh(c,'#1E1210',6);}
  c.beginPath();c.moveTo(170,-300);c.quadraticCurveTo(220,-560,400,-520);c.quadraticCurveTo(560,-440,760,-440);c.quadraticCurveTo(840,-380,800,-130);c.quadraticCurveTo(500,-60,230,-120);c.quadraticCurveTo(160,-180,170,-300);c.closePath();const g=c.createLinearGradient(0,-540,0,-60);g.addColorStop(0,'#8A5540');g.addColorStop(1,'#4E2F26');sh(c,g,9);
  c.save();c.translate(0,-s*18);
  for(const q of [0,1]){c.beginPath();c.moveTo(150+q*130,-470);c.quadraticCurveTo(q?380:70,-490,q?372:66,-590);c.quadraticCurveTo(q?330:120,-540,190+q*50,-520);c.closePath();sh(c,'#FFF0CF');}
  c.beginPath();c.moveTo(296,-440);c.quadraticCurveTo(370,-470,390,-410);c.quadraticCurveTo(350,-370,296,-400);c.closePath();sh(c,'#6B4133');
  c.beginPath();c.moveTo(120,-440);c.quadraticCurveTo(210,-540,304,-440);c.quadraticCurveTo(320,-330,270,-250);c.quadraticCurveTo(200,-200,110,-240);c.quadraticCurveTo(80,-330,120,-440);c.closePath();sh(c,'#7A4A39',9);
  c.beginPath();c.moveTo(170,-508);c.quadraticCurveTo(210,-540,254,-506);c.quadraticCurveTo(240,-440,214,-455);c.quadraticCurveTo(190,-430,170,-508);sh(c,'#2B1712',6);
  el(c,170,-262,92,56);sh(c,'#E9B79E',9);el(c,130,-272,13,17);sh(c,I,0);el(c,196,-272,13,17);sh(c,I,0);c.strokeStyle=I;c.lineWidth=18;c.beginPath();c.arc(162,-240,30,.15,PI-.15);c.stroke();c.strokeStyle='#FFD21F';c.lineWidth=9;c.stroke();
  eye(c,146,-376,s>.5?42:34,L,s<.5?.38:0,s,'#7A4A39');eye(c,240,-376,s>.5?42:34,L,s<.5?.38:0,s,'#7A4A39');c.strokeStyle=I;c.lineWidth=14;if(s<.5){c.beginPath();c.moveTo(108,-430);c.lineTo(178,-404);c.moveTo(280,-430);c.lineTo(212,-404);c.stroke();}
  if(s<.5)for(let k=0;k<3;k++){const u=(t*1.3+k/3)%1;c.fillStyle=`rgba(255,255,255,${.75*(1-u)})`;el(c,110-u*110,-250+u*20,14+30*u,12+20*u);c.fill();}
  c.restore();c.restore();};
const whale:G=(c,s,t)=>{const L:P2=[-260,-60];sled(c,1500,180);c.save();c.translate(0,-74);const br=Math.sin(t*3)*5;
  c.beginPath();c.moveTo(46,-300);c.bezierCurveTo(60,-620,330,-800-br,700,-790-br);c.bezierCurveTo(1100,-780,1400,-600,1700,-330);c.lineTo(1700,-40);c.quadraticCurveTo(900,20,420,-4);c.quadraticCurveTo(40,-40,46,-300);c.closePath();const g=c.createLinearGradient(0,-800,0,0);g.addColorStop(0,'#3E7FC4');g.addColorStop(1,'#235493');sh(c,g,10);
  c.save();c.clip();c.beginPath();c.moveTo(20,-250);c.quadraticCurveTo(300,-190,520,-240);c.quadraticCurveTo(900,-200,1700,-150);c.lineTo(1700,40);c.lineTo(0,40);c.closePath();sh(c,'#DCEBF7',8);c.strokeStyle='rgba(60,110,165,.55)';c.lineWidth=6;for(let k=0;k<6;k++){c.beginPath();c.moveTo(60+k*22,-196+k*34);c.quadraticCurveTo(400,-150+k*34,1000,-160+k*36);c.stroke();}
  c.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<16;i++){el(c,260+rnd(i,21)*760,-720+rnd(i,22)*380,8+16*rnd(i,23),7+10*rnd(i,23));c.fill();}c.restore();
  c.strokeStyle=I;c.lineWidth=12;c.lineCap='round';if(s<.5){c.beginPath();c.moveTo(50,-248);c.quadraticCurveTo(250,-190,470,-290);c.stroke();}else{c.beginPath();c.moveTo(50,-248);c.quadraticCurveTo(250,-215,430,-222);c.stroke();el(c,150,-196,44,34);sh(c,'#7A1535',9);}
  eye(c,330,-400,s>.5?72:54,L,s<.5?.36:0,s,'#3A78BC');c.fillStyle='rgba(255,130,150,.4)';el(c,470,-330,48,26);c.fill();
  c.save();c.translate(640,-120);c.rotate(.35+Math.sin(t*4)*.08);c.beginPath();c.moveTo(-60,-20);c.quadraticCurveTo(80,20,120,170);c.quadraticCurveTo(-30,140,-90,20);c.closePath();sh(c,'#2A5E9F',9);c.restore();
  c.restore();};
const ship:G=(c,s,t)=>{c.save();c.beginPath();c.moveTo(4,-900);c.lineTo(40,-40);c.quadraticCurveTo(60,10,140,10);c.lineTo(1700,10);c.lineTo(1700,-780);c.lineTo(420,-780);c.quadraticCurveTo(160,-800,4,-900);c.closePath();const g=c.createLinearGradient(0,-900,0,0);g.addColorStop(0,'#2B3757');g.addColorStop(1,'#141B33');sh(c,g,11);c.save();c.clip();c.fillStyle='#C5303A';c.fillRect(-20,-230,1800,300);c.fillStyle='#FFF3DC';c.fillRect(-20,-250,1800,22);c.strokeStyle='rgba(255,255,255,.13)';c.lineWidth=5;for(let y=-820;y<-260;y+=110){c.beginPath();c.moveTo(0,y);c.lineTo(1700,y);c.stroke();}c.fillStyle='rgba(255,255,255,.2)';for(let i=0;i<60;i++){el(c,60+(i%12)*60,-790+Math.floor(i/12)*110,5,5);c.fill();}c.restore();
  el(c,250,-560,46,46);sh(c,'#0D1226',9);c.strokeStyle='#C9D2E6';c.lineWidth=16;c.lineCap='round';c.beginPath();c.moveTo(250,-550);c.lineTo(250,-420);c.moveTo(200,-450);c.quadraticCurveTo(250,-390,300,-450);c.moveTo(222,-510);c.lineTo(278,-510);c.stroke();
  c.beginPath();c.roundRect(4,-180,34,150,13);sh(c,'#E23A3F',7);c.restore();};
const GUEST:G[]=[()=>{},dog,bull,whale,ship],KG=['100 G','10 KG','1,000 KG','100,000 KG','10,000,000 KG'],TX=[85,175,230,260,250];
const guest=(c:Ctx,n:number,X:number,s:number,t:number)=>{const f=WX+DW+PX*X;if(n===0){duck(c,f,'#FF9CC2','#EE6C9E',s>.5?3:0,t,true);}else{c.save();c.translate(f,FL);GUEST[n](c,s,t);c.restore();}};
function burst(c:Ctx,x:number,y:number,u:number,col:string,k=1){if(u<0||u>1)return;c.save();c.translate(x,y);c.strokeStyle=col;c.lineCap='round';c.lineWidth=9*(1-u)+1;for(let i=0;i<8;i++){const a=i*TAU/8+.3;c.beginPath();c.moveTo(Math.cos(a)*(22+40*u)*k,Math.sin(a)*(22+40*u)*k);c.lineTo(Math.cos(a)*(34+80*eo(u))*k,Math.sin(a)*(34+80*eo(u))*k);c.stroke();}c.restore();}
const ROWS=['3','31','314','3141'];
function board(c:Ctx,done:number,newAt:number,t:number,q:boolean){
  const h=q?575:480;c.fillStyle='#6B3E1E';c.strokeStyle=I;c.lineWidth=7;for(const x of[-455,-275]){c.beginPath();c.rect(x-12,-490,24,FL+440);c.fill();c.stroke();}
  c.beginPath();c.roundRect(-488,-505,250,h,18);sh(c,'#A8683A',8);c.beginPath();c.roundRect(-474,-491,222,h-28,10);sh(c,'#24346B',5);
  text(c,'BUMPS',-363,-448,52,'#BFE6FF');
  for(let i=0;i<(q?5:4);i++){const y=-363+i*95;c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=3;c.beginPath();c.moveTo(-462,y+48);c.lineTo(-264,y+48);c.stroke();
    if(i<done){const k=i===done-1?lerp(1.22,1,eo((t-newAt)/.3)):1;c.save();c.translate(-456,y);c.scale(k,k);text(c,ROWS[i],0,0,84,i===done-1&&t-newAt<1?YE:CR,'left');c.restore();}
    if(q&&i===4)text(c,'?',-456,y,84+8*Math.sin(t*8),YE,'left');}
}
const pig=(c:Ctx,x:number,y:number,s:number,col:string)=>{c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=col;c.lineWidth=26;c.lineCap='round';c.beginPath();c.moveTo(-105,-52);c.quadraticCurveTo(-90,-88,-50,-86);c.lineTo(108,-90);c.moveTo(-42,-86);c.quadraticCurveTo(-42,40,-84,92);c.moveTo(42,-88);c.quadraticCurveTo(26,60,46,84);c.quadraticCurveTo(66,104,96,74);c.stroke();c.restore();};
const B=C.bouts as any[],H=C.H,ST=C.STEP as number;
const last=(h:number[][],t:number)=>{let o=null as null|number[];for(const q of h){if(q[0]<=t)o=q;else break;}return o;};
const cm=(m:number)=>{const v=m*100;return v>=10?v.toFixed(0)+' CM':v>=.995?v.toFixed(v<2.05?0:1)+' CM':v*10>=.995?(v*10).toFixed(v*10<2.05?0:1)+' MM':(v*10).toFixed(1)+' MM';};
export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(I);
  /** one round. returns number of bumps so far */
  const round=(c:Ctx,b:any,t:number,o:{off?:number;up?:number;hold?:boolean}={}):number=>{
    const k=Math.max(0,Math.min(b.fr.length-1,Math.round((t-b.start)*30))),[X,n,xs]=b.fr[k],lo=Math.min(...xs),hi=Math.max(...xs),fast=cl((b.n===3?1.2:b.n)*0+ (n>12&&X<.03?1:0));
    const s=t>b.close-(b.n?.1:-.1)?1:0,hop=0;
    const h=last(b.hits,t),u=h?(t-h[0])/.3:9,rate=X<.02&&b.n>1,am=b.n>1?5*cl(1-X/.03):0,jx=am*Math.sin(t*97),jy=am*Math.cos(t*83);
    c.save();c.translate(jx,jy);wall(c);
    guest(c,b.n,X+(o.off??0),s,t);
    if(hi-lo>.02&&!o.hold)for(let i=xs.length-1;i>0;i--){c.save();c.globalAlpha=.13;duck(c,WX+PX*xs[i],YE,'#F5A60A',1,t);c.restore();}
    const m=o.hold?2:t>b.last-.02||(b.n&&X>.12&&s)?3:X<.045?2:1;duck(c,WX+PX*xs[0],YE,'#F5A60A',m,t,false,b.n===3?cl((n-60)/500)*cl((3135-n)/60):b.n===2?.7*cl((n-20)/60)*cl((308-n)/20):0);
    if(h)burst(c,h[1]?WX+4:WX+DW+PX*X,FL-118,u,h[1]?CY:'#FFFFFF',b.n===3?1.2:1);
    c.restore();
    tag(c,KG[b.n],Math.max(WX+DW+PX*(X+(o.off??0))+TX[b.n],-60),FL+66,56,I,CR,1);if(t<b.close-.4||b.n===0)tag(c,"100 G",-190,FL+66,56,YE,I,b.n===0||t<V.A?1:0);
    return n;};
  const live=(c:Ctx,n:number,t:number,at:number,up=0)=>{if(n<=0)return;const k=1+.22*(1-eo((t-at)/.16)),z=n>999?118:n>99?140:165;c.save();c.translate(-352,lerp(186,112,up));c.scale(k,k);c.font=`${z}px Anton`;c.textAlign='center';c.lineJoin='round';c.strokeStyle=I;c.lineWidth=26;c.strokeText(''+n,0,z*.36);text(c,''+n,0,0,z,YE);c.restore();};
  const dial=(c:Ctx,t:number)=>{const R=400,cy=150,k=back((t-V.G)/.3),k2=1-sm(V.H-.2,V.H,t);if(k<=0||k2<=0)return;c.save();c.translate(0,cy);c.scale(k*k2,k*k2);
    const p=(a:number,r:number):P2=>[Math.cos(a)*r,-Math.sin(a)*r];
    c.beginPath();c.arc(0,0,R+58,PI,0);c.lineTo(R+58,34);c.lineTo(-R-58,34);c.closePath();sh(c,'rgba(13,22,66,.94)',9);
    const q=t-V.G2,i=Math.max(0,Math.min(C.CL.length-1,Math.round((t-H.start)*30))),a=t<H.start?C.CL[0]:C.CL[i],n=t<H.start?0:H.fr[i][1] as number;
    for(let j=1;j<=n;j++){const dim=q>=0&&q<1.75&&j>10?.35:1;c.fillStyle=j%2?`rgba(255,200,20,${.95*dim})`:`rgba(255,122,43,${.95*dim})`;c.beginPath();c.moveTo(0,0);c.arc(0,0,R,-(j-1)*ST,-j*ST,true);c.closePath();c.fill();}
    for(let j=1;j<=31;j++){const on=j<=n;c.strokeStyle=on?'#FFFFFF':'rgba(190,220,255,.4)';c.lineWidth=on?6:3;c.beginPath();c.moveTo(...p(j*ST,120));c.lineTo(...p(j*ST,R));c.stroke();}
    c.strokeStyle=CR;c.lineWidth=7;c.beginPath();c.arc(0,0,R,PI,0);c.closePath();c.stroke();
    if(q<0){c.strokeStyle=CY;c.lineWidth=15;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(...p(a,R+14));c.stroke();el(c,...p(a,R+14),20,20);sh(c,CY,5);}
    el(c,0,0,118,118);c.save();c.beginPath();c.rect(-200,-200,400,200);c.clip();el(c,0,0,118,118);sh(c,I,0);c.restore();text(c,''+n,0,-58,80,YE);
    // the radius, bent along the edge
    if(q>=0){const u=[cl((q-.1)/.55),cl((q-1.8)/.35),cl((q-2.2)/.35),cl((q-2.6)/.15)*(PI-3)],cols=[YE,OR,CY,'#FF9CC2'];
      c.lineCap='butt';for(let j=0;j<4;j++){if(u[j]<=0)continue;c.strokeStyle=cols[j];c.lineWidth=30;c.beginPath();c.arc(0,0,R+22,-j,-(j+u[j]),true);c.stroke();if(j<3&&u[j]>.6){const [x,y]=p(j+.5,R-72);el(c,x,y,46,46);sh(c,cols[j],6);text(c,''+(j+1),x,y,60,I);}}
      if(q<.75){c.strokeStyle=YE;c.lineWidth=18;c.beginPath();c.moveTo(0,-9);c.lineTo(R,-9);c.stroke();}
      if(u[3]>.08){const [x,y]=p(PI-.16,R-66);tag(c,'.14',x+6,y-6,54,'#FF9CC2',I,1);}}
    c.restore();};
  const world=(c:Ctx,t:number)=>{
    sky(c,t);const done=t<V.C-.05?0:t<V.D-.05?1:t<V.E-.05?2:t<V.F-.12?3:4,nt=[0,V.C,V.D,V.E,V.F-.12][done];
    if(t<V.G)board(c,t<V.B?0:done,nt,t,false);else if(t>=V.H)board(c,4,0,t,true);
    if(t<V.B){const b=B[0],hold=t>=V.A,n=round(c,b,Math.min(t,V.A),{off:hold?Math.pow(cl((t-1.42)/.36),2)*1.6:0,hold});if(n&&t<1.42)live(c,n,t,(last(b.hits,t)??[0])[0]);return;}
    if(t<V.F+.25){const b=B.slice(1).find(q=>t<q.end)??B[4];const k=b.n?sm(b.close-1.3,b.close-.3,t)*(1-sm(b.close+.9,b.close+1.9,t)):0,z=1+.3*k;c.save();c.translate(-490,FL+60);c.scale(z,z);c.translate(490,-FL-60);const n=round(c,b,t);c.restore();
      const h=last(b.hits,t);live(c,n,t,h?h[0]:0,k);return;}
    if(t<V.G){wall(c);duck(c,WX+200,YE,'#F5A60A',3,t);return;}
    if(t<V.H){c.save();c.translate(0,150);if(t<H.start){wall(c);duck(c,WX+200,YE,'#F5A60A',1,t);}else if(t<V.G2)round(c,H,t);else{wall(c);duck(c,WX+PX*H.fr[H.fr.length-1][2][0],YE,'#F5A60A',3,t);}c.restore();dial(c,t);return;}
    const q=t-V.H,X=lerp(1.1,.36,1-Math.pow(1-cl(q/(END-V.H)),1.45));wall(c);guest(c,4,X,0,t);const dk=cl(q/1.2)*.25;c.fillStyle=`rgba(8,12,40,${dk})`;c.beginPath();c.moveTo(WX+DW+PX*X,FL-30);c.lineTo(-540,FL+20);c.lineTo(-540,960);c.lineTo(540,960);c.lineTo(540,FL-30);c.fill();
    duck(c,WX+200,YE,'#F5A60A',q>.5?4:1,t);tag(c,KG[4],Math.min(300,WX+DW+PX*X+230),FL+66,56,I,CR,pop(t,V.H+.5));tag(c,'100 G',-190,FL+66,56,YE,I,1);
  };
  const reveal=(c:Ctx,t:number)=>{const k=sm(V.F,V.F+.35,t)*(1-sm(V.G-.2,V.G,t));if(k<=0)return;c.save();c.globalAlpha=k;c.fillStyle='rgba(10,16,52,.86)';c.fillRect(-540,-960,1080,1920);c.restore();
    c.save();c.translate(lerp(-363,0,k),lerp(-265,40,k));c.scale(lerp(.4,1,k),lerp(.4,1,k));c.beginPath();c.roundRect(-400,-500,800,1000,40);sh(c,'#A8683A',10);c.beginPath();c.roundRect(-368,-468,736,936,24);sh(c,'#24346B',7);
    const D=V.F+1.15,glow=cl((t-D-.5)/.3);if(glow>0)pig(c,185,-235,1.35*back(glow),YE);
    ROWS.forEach((r,i)=>{const y=-350+i*232,z=205,t0=D+(i-1)*.16,u=i?cl((t-t0)/.22):0;c.font=`${z}px Anton`;const w=c.measureText('3').width,g=52*eo((t-t0)/.15)*(i?1:0),col=u>=1?YE:CR;text(c,'3',-320,y,z,i===0&&t>D+.5?YE:col,'left');if(r.length>1)text(c,r.slice(1),-320+w+6+g,y,z,col,'left');if(u>0){el(c,-320+w+6+g/2,y+z*.36-15-420*(1-u)*(1-u),17,17);sh(c,OR,5);}});
    c.restore();};
  const words=(c:Ctx,t:number)=>{
    const W=(x:string,l:number,z:number,bg:string,ink:string,a:number,b:number,q=-.012,w0=0)=>tag(c,x,0,l?-584:-700,z,bg,ink,a<=0&&t<b-.1?1:pop(t,a,b),l?-q:q,w0);
    const room=(b:any,a:number,e:number)=>{const X=b.fr[Math.max(0,Math.min(b.fr.length-1,Math.round((t-b.start)*30)))][0] as number;W('ROOM LEFT: '+cm(t>=b.close-.05?b.least/1000:Math.max(b.least/1000,X)),1,84,CR,I,a,e,-.008,640);};
    W('CAN A RUBBER DUCK',0,100,YE,I,0,1.28);W('STOP A WHALE?',1,100,CR,I,0,1.28);
    W("LET'S START SMALL",0,96,OR,CR,1.3,2.3);W('WHALE COMES LAST',1,88,CR,I,1.36,2.3);
    W('SAME WEIGHT',0,100,YE,I,2.32,V.C-.03);W('PERFECT ICE, PERFECT BOUNCES',1,66,CR,I,2.7,V.C-.03);
    const [,,c1,c2,c3]=B;
    W('DOG: 100X HEAVIER',0,96,YE,I,V.C+.02,c1.close+.55);room(c1,V.C+.4,c1.close+.55);
    W('EVERY HIT ON THE DOG',0,88,YE,I,c1.close+.6,V.D-.03);W('SHOVES IT BACK',1,96,OR,CR,c1.close+.8,V.D-.03);
    W('BULL: 100X HEAVIER AGAIN',0,80,YE,I,V.D+.02,c2.close+.6);room(c2,V.D+.35,c2.close+.6);
    W('BULL STOPPED',0,100,OR,CR,c2.close+.65,14.35);W('313 BUMPS',0,100,YE,I,14.6,c2.last-.02);W('ONE MORE...',1,100,CR,I,14.75,c2.last-.02);W('BONK!',0,130,OR,CR,c2.last,V.E-.02);
    W('NOW THE WHALE',0,104,YE,I,V.E+.02,c3.close+.3);room(c3,V.E+.35,c3.close+.3);
    W("DUCK'S TOP SPEED:",0,96,YE,I,c3.close+.35,c3.close+1.65);W('1,800 KM/H',1,108,OR,CR,c3.close+.5,c3.close+1.65);
    W('YES, HE CAN!',0,120,YE,I,c3.close+1.7,V.F+.1);
    W('WAIT...',0,104,CR,I,V.F+.4,V.F+1.6);W("IT'S PI!",0,130,YE,I,V.F+1.65,V.G-.02);
    W('WHERE IS THE CIRCLE?',0,92,YE,I,V.G+.05,V.G+1.7);W('31 EQUAL STEPS FIT',0,96,YE,I,V.G+1.75,V.G2+.02);W('IN HALF A CIRCLE',1,96,CR,I,V.G+1.95,V.G2+.02);
    W('1 RADIUS =',0,96,YE,I,V.G2+.06,V.G2+1.76);W('ABOUT 10 STEPS',1,96,CR,I,V.G2+.25,V.G2+1.76);W('HALF A CIRCLE =',0,96,YE,I,V.G2+1.8,V.H-.02);W('3.14 X ITS RADIUS',1,96,CR,I,V.G2+2.1,V.H-.02);
    W('SHIP: 100X HEAVIER AGAIN',0,80,YE,I,V.H+.05,END+1);W('HOW MANY BUMPS?',1,100,OR,CR,V.H+.6,END+1);
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();world(c,t);reveal(c,t);
    for(const [a,d] of [[V.A,.1],[V.F,.0001],[B[3].last,.16],[V.F+1.65,.2],[V.H,.12]]){const w=(t-a)/d;if(w>=0&&w<1){c.fillStyle=`rgba(255,250,235,${.6*(1-w)})`;c.fillRect(-540,-960,1080,1920);}}
    words(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
