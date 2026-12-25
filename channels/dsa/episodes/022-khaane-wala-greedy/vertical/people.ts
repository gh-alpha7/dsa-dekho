import {COL,cl,lerp} from '../kit';
import {easeInOutCubic} from '@motion-canvas/core';
export type Cx=CanvasRenderingContext2D;export type Pt=number[];
export const TAU=Math.PI*2,I='#2A0A33',W='#FFFFFF',CR=COL.cream,YE=COL.yellow,RANI='#E6187A',MARI='#FF9F1C',TEAL='#12B5A6',PLUM='#3A0F45',GJ='#8E3B12',SKIN='#C98350',RED='#E0202F',GREEN='#2FBF5B',GOLD='#E9A53A';
export const io=(x:number)=>easeInOutCubic(cl(x));
export const path=(c:Cx,p:Pt[])=>{c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));};
export const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';path(c,p);c.stroke();};
export const ol=(c:Cx,f:string|CanvasGradient,w=6)=>{if(w>0){c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();}c.fillStyle=f;c.fill();};
export const poly=(c:Cx,p:Pt[],f:string,w=6)=>{path(c,p);c.closePath();ol(c,f,w);};
export const ell=(c:Cx,x:number,y:number,rx:number,ry:number,f:string,w=6,rot=0)=>{if(rx<=.2||ry<=.2)return;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);ol(c,f,w);};
export const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number,f:string|CanvasGradient,lw=6)=>{c.beginPath();c.roundRect(x,y,w,h,r);ol(c,f,lw);};
const limb=(c:Cx,p:Pt[],w:number,col:string)=>{line(c,p,w+11,I);line(c,p,w,col);};
export function gj(c:Cx,x:number,y:number,r:number,rot=0){c.save();c.translate(x,y);c.rotate(rot);ell(c,0,0,r,r*.93,GJ,r*.14);c.beginPath();c.ellipse(-r*.34,-r*.38,r*.3,r*.17,-.6,0,TAU);c.fillStyle='rgba(255,214,150,.75)';c.fill();c.fillStyle='#9BE15D';for(const [a,b] of [[.15,-.5],[.42,-.2],[.05,-.12]]){c.fillRect(a*r,b*r,r*.2,r*.11);}c.restore();}
export type Mood='smile'|'chew'|'open'|'shock'|'drool'|'sleep'|'full'|'sad';
export interface BO{b?:number,m?:Mood,look?:number,ph?:number,L?:Pt,R?:Pt,tie?:boolean,btn?:boolean,t:number}
// origin at the feet; b = weddings eaten (0-4)
export function bunty(c:Cx,x:number,y:number,s:number,o:BO){
  const b=o.b??0,t=o.t,m=o.m??'smile',lk=o.look??0,ph=o.ph??-1,rx=44+b*25,ry=64+b*13,by=-112-b*7,w1=ph<0?0:Math.sin(ph)*22,bob=ph<0?Math.sin(t*4)*2:-Math.abs(Math.cos(ph))*7;
  c.save();c.translate(x,y);c.scale(s,s);
  for(const a of[-1,1]){const d=w1*a;limb(c,[[a*20,-72],[a*22+d*.6,-36],[a*22+d,-9]],20,'#F6EFDF');ell(c,a*22+d+6,-6,21,11,'#B3441C',5);}
  c.translate(0,bob);
  const arm=(a:number,h:Pt)=>{const sx=a*(rx*.72),sy=by-ry*.52;limb(c,[[sx,sy],[(sx+h[0])/2+a*20,(sy+h[1])/2+14],h],19,TEAL);ell(c,h[0],h[1],14,14,SKIN,5);};
  const Lh=o.L??[-rx-10,by+34],Rh=o.R??[rx+10,by+34];
  c.beginPath();c.ellipse(0,by,rx,ry,0,0,TAU);ol(c,TEAL);
  c.save();c.beginPath();c.ellipse(0,by,rx-3,ry-3,0,0,TAU);c.clip();c.fillStyle='rgba(0,0,0,.13)';c.beginPath();c.ellipse(rx*.45,by+ry*.35,rx*.9,ry,0,0,TAU);c.rect(-300,-500,600,1000);c.fill('evenodd');c.fillStyle='#FFD98A';c.fillRect(-5,by-ry,10,ry*1.1);c.restore();
  if(o.btn!==false)for(let i=0;i<3;i++)ell(c,0,by-ry*.55+i*ry*.42,5,5,W,2.5);
  if(o.tie)poly(c,[[-9,by-ry+8],[9,by-ry+8],[15,by+4],[0,by+24],[-15,by+4]],RED,4);
  arm(-1,Lh);arm(1,Rh);
  const hy=by-ry-32,ck=m==='chew'?1:m==='full'?.7:b*.13;c.save();c.translate(0,hy);
  for(const a of[-1,1])ell(c,a*(50+ck*8),6,10,13,SKIN,5);
  c.beginPath();c.moveTo(-50,-14);c.bezierCurveTo(-54-ck*26,20,-46-ck*22,52,0,53);c.bezierCurveTo(46+ck*22,52,54+ck*26,20,50,-14);c.bezierCurveTo(46,-62,-46,-62,-50,-14);c.closePath();ol(c,SKIN);
  if(ck>.3){c.fillStyle='rgba(224,70,60,.35)';for(const a of[-1,1]){c.beginPath();c.arc(a*(38+ck*7),20,14,0,TAU);c.fill();}}
  // safa
  c.beginPath();c.moveTo(-60,-14);c.bezierCurveTo(-76,-76,-30,-96,6,-90);c.bezierCurveTo(60,-88,72,-44,60,-14);c.quadraticCurveTo(0,-40,-60,-14);c.closePath();ol(c,MARI);
  c.lineWidth=5;c.strokeStyle='#C96A00';for(let i=0;i<4;i++){c.beginPath();c.moveTo(-54+i*10,-24-i*3);c.quadraticCurveTo(-10+i*14,-74+i*3,52-i*2,-62+i*13);c.stroke();}
  c.beginPath();c.moveTo(4,-86);c.quadraticCurveTo(-4,-124,26,-128);c.quadraticCurveTo(38,-104,20,-84);c.closePath();ol(c,RANI,5);ell(c,10,-60,10,13,RANI,4);
  // face
  const bl=((t+.7)%2.9)<.1||m==='sleep';
  for(const a of[-1,1]){const ex=a*20;if(bl){line(c,[[ex-10,-2],[ex,2],[ex+10,-2]],5,I);}else{const r=m==='shock'?17:14;ell(c,ex,-2,r,r*1.12,W,4);c.fillStyle=I;c.beginPath();c.arc(ex+lk*6,-1+(m==='drool'?4:0),m==='shock'?5:7.5,0,TAU);c.fill();c.fillStyle=W;c.beginPath();c.arc(ex+lk*6+2.5,-4,2.4,0,TAU);c.fill();}
    line(c,[[ex-11*a*-1*-1,m==='sad'?-22+a*0:-25],[ex+11*a,m==='sad'?-18:m==='shock'?-30:-22]],5,I);}
  if(m==='chew'){const z=Math.sin(t*17)*5;line(c,[[-13,27+z*.4],[0,31+z],[13,27+z*.4]],5,I);}
  else if(m==='open'||m==='shock'){const z=m==='open'?.72+.28*Math.abs(Math.sin(t*13)):.75;c.beginPath();c.ellipse(0,28,m==='open'?19:12,17*z,0,0,TAU);ol(c,'#6B1226',5);if(m==='open'){c.fillStyle='#FF7B8A';c.beginPath();c.ellipse(0,28+9*z,10,5*z,0,0,TAU);c.fill();}}
  else if(m==='sad'){c.lineWidth=5;c.strokeStyle=I;c.beginPath();c.arc(0,42,14,Math.PI*1.2,-Math.PI*.2);c.stroke();}
  else{c.lineWidth=5;c.strokeStyle=I;c.beginPath();c.arc(0,14,18,.35,Math.PI-.35);c.stroke();
    if(m==='drool'){const d=6+((t*30)%26);c.beginPath();c.ellipse(13,30+d*.5,5,d*.55+4,0,0,TAU);ol(c,'#9BE7FF',3);ell(c,2,33,9,7,'#FF7B8A',3);}}
  c.restore();c.restore();
}
export interface AO{t:number,look?:number,m?:'talk'|'narrow'|'shock'|'chew'|'shh',gl?:number,lean?:number,R?:Pt,L?:Pt}
export function aunty(c:Cx,x:number,y:number,s:number,o:AO){
  const t=o.t,m=o.m??'narrow',lk=o.look??0,g=o.gl??0;c.save();c.translate(x,y);c.scale(s,s);c.rotate(o.lean??0);
  c.beginPath();c.moveTo(-84,0);c.quadraticCurveTo(-96,-180,-42,-206);c.lineTo(42,-206);c.quadraticCurveTo(96,-180,84,0);c.closePath();ol(c,'#7A2BC4');
  c.save();c.clip();c.fillStyle=GOLD;c.fillRect(-120,-22,240,12);c.fillStyle='#A855F0';c.beginPath();c.moveTo(-60,-210);c.lineTo(10,-210);c.lineTo(90,-60);c.lineTo(90,0);c.lineTo(50,0);c.closePath();c.fill();c.strokeStyle=GOLD;c.lineWidth=7;c.beginPath();c.moveTo(10,-210);c.lineTo(94,-56);c.stroke();c.restore();
  const arm=(a:number,h:Pt)=>{limb(c,[[a*56,-172],[(a*56+h[0])/2+a*26,(-172+h[1])/2+22],h],21,'#7A2BC4');limb(c,[[lerp(a*56,h[0],.86)+a*4,lerp(-172,h[1],.86)+5],h],15,'#D99A68');for(const k of[0,1])ell(c,lerp(a*56,h[0],.8+k*.06)+a*5,lerp(-172,h[1],.8+k*.06)+6,12,5,k?RED:GOLD,2.5);ell(c,h[0],h[1],14,14,'#D99A68',5);};
  if(o.L)arm(-1,o.L);
  c.save();c.translate(0,-252);ell(c,0,-52,27,24,'#2A1626');ell(c,20,-66,8,8,W,3);ell(c,8,-72,8,8,W,3);
  const ck=m==='chew'||m==='shh'?1:.15;c.beginPath();c.moveTo(-52,-12);c.bezierCurveTo(-58-ck*24,22,-46-ck*18,54,0,55);c.bezierCurveTo(46+ck*18,54,58+ck*24,22,52,-12);c.bezierCurveTo(46,-62,-46,-62,-52,-12);c.closePath();ol(c,'#D99A68');
  c.beginPath();c.moveTo(-54,2);c.bezierCurveTo(-66,-66,66,-66,54,2);c.quadraticCurveTo(44,-34,0,-42);c.quadraticCurveTo(-44,-34,-54,2);c.closePath();ol(c,'#2A1626',5);line(c,[[0,-43],[0,-58]],4,RED);
  for(const a of[-1,1]){const sw=Math.sin(t*5+a)*4;poly(c,[[a*56+sw,20],[a*56+sw-11,42],[a*56+sw+11,42]],GOLD,4);ell(c,a*56,16,6,6,RANI,3);}
  c.fillStyle=RED;c.beginPath();c.arc(0,-26,6.5,0,TAU);c.fill();
  for(const a of[-1,1]){const ex=a*22,r=m==='shock'?13:9;ell(c,ex,0,r,m==='narrow'||m==='talk'?6.5:r,W,3);c.fillStyle=I;c.beginPath();c.arc(ex+lk*4,0,5,0,TAU);c.fill();line(c,[[ex-a*12,m==='shock'?-28:-13],[ex+a*12,m==='shock'?-30:-19]],5,I);}
  c.save();c.translate(0,-g*46);c.rotate(g*.35);for(const a of[-1,1]){c.beginPath();c.arc(a*23,0,20,0,TAU);c.fillStyle='rgba(190,235,255,.28)';c.fill();c.lineWidth=6;c.strokeStyle=I;c.stroke();}line(c,[[-4,-2],[4,-2]],6,I);c.restore();
  line(c,[[-3,14],[3,18],[-4,20]],4,'#9C5F34');
  if(m==='talk'){const z=.4+.6*Math.abs(Math.sin(t*12));c.beginPath();c.ellipse(0,36,13,10*z,0,0,TAU);ol(c,'#8E1230',5);}
  else if(m==='shock'){c.beginPath();c.ellipse(0,37,11,14,0,0,TAU);ol(c,'#8E1230',5);}
  else if(m==='shh'||m==='chew'){const z=Math.sin(t*16)*3;ell(c,0,34+z*.5,8,6,RED,3);}
  else line(c,[[-12,37],[0,34],[12,37]],6,RED);
  c.restore();
  if(o.R)arm(1,o.R);
  if(m==='shh'&&o.R)limb(c,[[o.R[0],o.R[1]],[o.R[0]-6,o.R[1]-34]],9,'#D99A68');
  c.restore();
}
