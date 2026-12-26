import {cl,rnd,eo,lerp} from '../kit';
import {easeInOutCubic} from '@motion-canvas/core';
export type Cx=CanvasRenderingContext2D;export type Pt=number[];
export const TAU=Math.PI*2,I='#2A0A12',W='#FFFFFF',YE='#FFC91F',RED='#E0261C',GREEN='#1E9E4A',CREAM='#FFF0D2',MAR='#6E1023',OR='#FF7A1A',TEAL='#0E6E6B';
export const HEAT=['','#4FB548','#A9CC36','#FFD02B','#FF9A1F','#F96A22','#DB2A1E','#7F0D22'];
export const io=(x:number)=>easeInOutCubic(cl(x));
export const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
export const ol=(c:Cx,f:string|CanvasGradient,w=6)=>{if(w>0){c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();}c.fillStyle=f;c.fill();};
export const poly=(c:Cx,p:Pt[],f:string,w=6)=>{c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.closePath();ol(c,f,w);};
export const ell=(c:Cx,x:number,y:number,rx:number,ry:number,f:string,w=6,rot=0)=>{if(rx<=.2||ry<=.2)return;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);ol(c,f,w);};
export const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number,f:string,lw=6)=>{c.beginPath();c.roundRect(x,y,w,h,r);ol(c,f,lw);};
export const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string)=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign='center';c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
export const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;const f=Math.min(1,(470-Math.abs(x))*2/(w*Math.max(1,z)));c.scale(f,f);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
export const cross=(c:Cx,x:number,y:number,r:number,w=26)=>{if(r<=1)return;for(const [k,col] of [[w*1.8,I],[w,RED]] as [number,string][]){line(c,[[x-r,y-r],[x+r,y+r]],k,col);line(c,[[x+r,y-r],[x-r,y+r]],k,col);}};
export const tick=(c:Cx,x:number,y:number,s:number)=>{if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);ell(c,0,0,30,30,GREEN,6);line(c,[[-13,1],[-3,12],[15,-11]],9,W);c.restore();};
export const lock=(c:Cx,x:number,y:number,s:number)=>{if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.arc(0,-14,17,Math.PI,0);c.lineTo(17,0);c.moveTo(-17,-14);c.lineTo(-17,0);c.lineWidth=17;c.strokeStyle=I;c.stroke();c.lineWidth=8;c.strokeStyle='#E8EDF2';c.stroke();rr(c,-29,-8,58,44,9,YE,6);ell(c,0,10,6,6,I,0);line(c,[[0,12],[0,23]],6,I);c.restore();};
// one flame, origin = bottom centre, about 100 tall
export function flame(c:Cx,x:number,y:number,s:number,t:number,k=0,rot=0){if(s<=.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(s*(1+.08*Math.sin(t*23+k)),s*(1+.14*Math.sin(t*19+k*2)));const w=Math.sin(t*15+k*3)*10;
  for(const [z,f,l] of [[1,'#F0331C',7],[.72,'#FF8A1C',0],[.42,'#FFE04A',0]] as [number,string,number][]){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-52*z,-4,-40*z,-52*z,-18*z,-64*z);c.quadraticCurveTo(-16*z,-46*z,-4*z,-50*z);c.quadraticCurveTo(-8*z,-84*z,w*z+8*z,-112*z);c.quadraticCurveTo(14*z,-74*z,30*z,-56*z);c.bezierCurveTo(50*z,-34*z,40*z,-2,0,0);c.closePath();ol(c,f,l);}c.restore();}
export const puff=(c:Cx,x:number,y:number,dir:number,t:number,s=1)=>{for(let i=0;i<4;i++){const u=(t*1.6+i/4)%1;c.save();c.globalAlpha=(1-u)*.95;ell(c,x+dir*u*150*s,y-u*70*s+Math.sin(t*9+i)*6,(16+u*38)*s,(14+u*32)*s,W,5*(1-u));c.restore();}};
export type Mood='ok'|'evil'|'happy'|'scared'|'boss'|'sleepy';
export interface MO{num?:string|number|null,boss?:number,talk?:boolean,look?:number,rot?:number,sq?:number,arms?:number,bite?:number,big?:number}
// chilli: origin = feet, about 190 tall at scale 1. h = heat look 1..7
export function mirchi(c:Cx,h:number,x:number,y:number,s:number,m:Mood,t:number,o:MO={}){
  if(s<=.01)return;c.save();c.translate(x+(m==='scared'?Math.sin(t*44)*2*s:0),y);c.rotate(o.rot??0);const q=o.sq??0;c.scale(s*(1+q),s*(1-q));const col=HEAT[h],sw=Math.sin(t*4+h)*3;
  for(const a of[-1,1]){line(c,[[a*13,-26],[a*17,-3],[a*27,-2]],13,I);const r=(o.arms??0)*a;line(c,[[a*34,-86],[a*56,-80-22*(o.arms??0)],[a*(62+r*0),-104*(o.arms??0)-58*(1-(o.arms??0))+sw]],12,I);}
  if(h===1){c.beginPath();c.moveTo(0,-150);c.bezierCurveTo(-30,-168,-66,-152,-62,-100);c.bezierCurveTo(-60,-50,-48,-18,-26,-20);c.quadraticCurveTo(-12,-12,0,-20);c.quadraticCurveTo(12,-12,26,-20);c.bezierCurveTo(48,-18,60,-50,62,-100);c.bezierCurveTo(66,-152,30,-168,0,-150);c.closePath();ol(c,col,7);c.lineWidth=5;c.strokeStyle='rgba(20,80,20,.35)';for(const a of[-1,1]){c.beginPath();c.moveTo(a*24,-150);c.quadraticCurveTo(a*40,-90,a*22,-30);c.stroke();}
  }else{const w=50-h*.8,b=8+h*1.5;c.beginPath();c.moveTo(-w,-128);c.bezierCurveTo(-w-2,-164,w+2,-164,w,-128);c.bezierCurveTo(w+3,-66,30,-34,b+16,-14);c.quadraticCurveTo(b+2,-10,b-10,-18);c.bezierCurveTo(-30,-34,-w-4,-70,-w,-128);c.closePath();ol(c,col,7);
    c.save();c.clip();c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.ellipse(-w*.62,-112,8,28,.1,0,TAU);c.fill();if(o.bite)for(const [dx,dy,r] of [[0,0,17],[4,22,15],[2,-22,13]])ell(c,o.bite*(w+2)+dx*o.bite,-70+dy,r,r,'#FFE8B8',5);if(h>=6){c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-60,-34-i*30);c.quadraticCurveTo(-34,-26-i*30,-26,-38-i*30);c.moveTo(60,-40-i*30);c.quadraticCurveTo(36,-30-i*30,30,-42-i*30);c.stroke();}}c.restore();}
  if(h===7)for(const a of[-1,1]){c.beginPath();c.moveTo(a*20,-152);c.quadraticCurveTo(a*48,-166,a*46,-196);c.quadraticCurveTo(a*62,-160,a*40,-140);c.closePath();ol(c,'#F6E3C0',5);}
  c.beginPath();c.moveTo(-34,-146);c.quadraticCurveTo(-20,-166,-7,-164);c.quadraticCurveTo(-8,-184,6+sw,-194);c.lineTo(18+sw,-186);c.quadraticCurveTo(7,-178,8,-164);c.quadraticCurveTo(24,-166,34,-146);c.quadraticCurveTo(20,-140,14,-148);c.quadraticCurveTo(0,-134,-14,-148);c.quadraticCurveTo(-20,-140,-34,-146);c.closePath();ol(c,'#2F8A3A',5);
  // face
  const L=(o.look??0)*4,bl=(t*.4+h*.17)%1>.96;
  for(const a of[-1,1]){const X=a*17;if(m==='happy'||m==='sleepy'||bl){c.lineWidth=5;c.strokeStyle=I;c.lineCap='round';c.beginPath();if(m==='sleepy')c.arc(X,-118,9,.1,Math.PI-.1);else c.arc(X,-112,9,Math.PI*1.1,-.1*Math.PI);c.stroke();}
    else{ell(c,X,-115,12,13,W,4);ell(c,X+L,-114,m==='scared'?3.5:6,m==='scared'?3.5:6,I,0);if(m==='evil'||m==='boss')line(c,[[X-a*13,-122],[X+a*14,-134]],7,I);}}
  if(o.talk||m==='scared'){const k=o.talk?.35+.65*Math.abs(Math.sin(t*16)):.6;ell(c,0,-92,12,7.5*k+2,'#5A0A1E',4);}
  else if(m==='evil'){c.beginPath();c.moveTo(-20,-96);c.quadraticCurveTo(0,-88,20,-96);c.quadraticCurveTo(0,-70,-20,-96);c.closePath();ol(c,W,4);}
  else{c.lineWidth=5;c.strokeStyle=I;c.lineCap='round';c.beginPath();c.arc(0,-97,m==='boss'?8:12,.3,Math.PI-.3);c.stroke();}
  if(o.num!=null&&o.num!==''){const S=o.big??40;text(c,''+o.num,h===1?0:4,-49,S,h===1||h>=5?W:I);}
  if(o.boss){const z=o.boss;c.save();c.translate(0,-116);c.scale(z,z);for(const a of[-1,1])rr(c,a*21-19,-13,38,27,9,'#12131C',5);line(c,[[-6,-6],[6,-6]],7,I);line(c,[[-32,-6],[-24,5]],5,'#8FD8FF');line(c,[[11,-6],[19,5]],5,'#8FD8FF');c.restore();
    c.save();c.translate(0,-150);c.scale(z,z);poly(c,[[-36,-4],[-42,-46],[-20,-26],[0,-56],[20,-26],[42,-46],[36,-4]],YE,6);ell(c,0,-18,7,7,RED,3);c.restore();}
  c.restore();
}
const mix=(a:number[],b:number[],u:number)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],cl(u)))).join(',')})`;
export interface GO{fire?:number,tears?:number,talk?:number,mood?:'ok'|'pain'|'happy'|'shock'|'taste',smoke?:number,rot?:number,look?:number,tongue?:number}
// Gullu: origin = middle of the face, about 150 radius at scale 1. h = how burnt 0..1
export function gullu(c:Cx,x:number,y:number,s:number,h:number,t:number,o:GO={}){
  if(s<=.01)return;const m=o.mood??'ok',sk=mix([224,156,98],[232,40,24],h),dk=mix([196,124,70],[176,16,20],h);
  c.save();c.translate(x+(m==='pain'?Math.sin(t*41)*4*s:0),y);c.rotate(o.rot??0);c.scale(s,s);
  if(o.smoke)for(const a of[-1,1])puff(c,a*160,-10,a,t+a*.2,o.smoke);
  if(o.fire)for(let i=0;i<5;i++)flame(c,(i-2)*58,-150+Math.abs(i-2)*26,(1.75-Math.abs(i-2)*.22)*o.fire,t,i,(i-2)*.26);
  for(const a of[-1,1]){ell(c,a*146,4,30,38,sk,8);ell(c,a*146,4,14,20,dk,0);}
  c.beginPath();c.moveTo(-142,-40);c.bezierCurveTo(-150,-190,150,-190,142,-40);c.bezierCurveTo(152,90,80,160,0,160);c.bezierCurveTo(-80,160,-152,90,-142,-40);c.closePath();ol(c,sk,9);
  c.beginPath();c.moveTo(-146,-30);c.quadraticCurveTo(-150,-110,-110,-128);c.lineTo(110,-128);c.quadraticCurveTo(150,-110,146,-30);c.quadraticCurveTo(122,-60,118,-88);c.quadraticCurveTo(40,-66,20,-92);c.quadraticCurveTo(-50,-60,-118,-88);c.quadraticCurveTo(-122,-60,-146,-30);c.closePath();ol(c,'#241018',7);
  poly(c,[[-128,-112],[-104,-196],[104,-196],[128,-112]],'#FFF7E6',8);line(c,[[-118,-136],[118,-136]],10,RED);text(c,'GULLU',0,-165,42,I);   // paper cap
  for(const a of[-1,1])ell(c,a*92,48,26,18,'rgba(255,70,50,.45)',0);
  const eyeY=-18;
  for(const a of[-1,1]){const X=a*54;
    if(m==='pain'){line(c,[[X+a*26,eyeY-24],[X-a*20,eyeY],[X+a*26,eyeY+20]],12,I);}
    else if(m==='happy'){c.lineWidth=11;c.strokeStyle=I;c.lineCap='round';c.beginPath();c.arc(X,eyeY+12,24,Math.PI*1.1,-.1*Math.PI);c.stroke();}
    else{const R=m==='shock'?40:30;ell(c,X,eyeY,R,R*1.08,W,7);ell(c,X+(o.look??0)*12,eyeY+(m==='taste'?8:2),m==='shock'?7:13,m==='shock'?7:13,I,0);line(c,[[X-24,eyeY-R-14-(m==='shock'?10:0)],[X+24,eyeY-R-14-(m==='shock'?10:0)]],10,I);}}
  ell(c,0,30,17,12,dk,0);line(c,[[-13,34],[-8,37]],6,I);line(c,[[13,34],[8,37]],6,I);
  const k=o.talk??0;
  if(m==='pain'||k>0){const H=28+40*(m==='pain'?.65+.35*Math.abs(Math.sin(t*14)):k);c.beginPath();c.ellipse(0,92,62,H,0,0,TAU);ol(c,'#5A0A1E',8);c.save();c.clip();c.fillStyle=W;c.fillRect(-46,92-H-4,92,20);c.fillStyle='#FF5A6E';c.beginPath();c.ellipse(0,92+H*.8,42,H*.6,0,0,TAU);c.fill();c.restore();}
  else if(m==='shock'){if(k===0)ell(c,0,92,22,26,'#5A0A1E',8);}
  else if(m==='happy'){c.beginPath();c.moveTo(-58,66);c.quadraticCurveTo(0,76,58,66);c.quadraticCurveTo(44,132,0,132);c.quadraticCurveTo(-44,132,-58,66);c.closePath();ol(c,'#5A0A1E',8);c.save();c.clip();c.fillStyle=W;c.fillRect(-60,60,120,22);c.restore();}
  else if(m==='taste'){ell(c,0,82,46,22,'#5A0A1E',8);const T=o.tongue??1;c.beginPath();c.moveTo(-34,82);c.lineTo(-38,82+66*T);c.quadraticCurveTo(0,82+112*T,38,82+66*T);c.lineTo(34,82);c.closePath();ol(c,'#FF5A6E',8);line(c,[[0,90],[0,82+62*T]],6,'#D23350');}
  else{c.lineWidth=10;c.beginPath();c.arc(0,66,34,.3,Math.PI-.3);c.stroke();}
  if(o.tears)for(const a of[-1,1])for(let i=0;i<3;i++){const u=(t*1.8+i/3+(a>0?.15:0))%1,X=a*(88+u*84),Y=0-Math.sin(u*Math.PI)*46+u*90;c.save();c.globalAlpha=o.tears;ell(c,X,Y,15*(1-u*.4),20*(1-u*.4),'#7FD9FF',5,a*-.7);c.restore();}
  c.restore();
}
export function seth(c:Cx,x:number,y:number,s:number,t:number,o:{talk?:boolean,mood?:'ok'|'happy',rot?:number,arm?:number}={}){
  c.save();c.translate(x,y);c.rotate(o.rot??0);c.scale(s,s);
  c.beginPath();c.moveTo(-250,330);c.bezierCurveTo(-250,140,-140,110,0,110);c.bezierCurveTo(140,110,250,140,250,330);c.closePath();ol(c,'#FFF7E6',9);line(c,[[0,130],[0,330]],7,'#D8C8A4');
  c.beginPath();c.arc(0,110,82,.15,Math.PI-.15);c.lineWidth=24;c.strokeStyle=I;c.stroke();c.lineWidth=12;c.strokeStyle=YE;c.stroke();ell(c,0,196,19,19,YE,6);
  for(const a of[-1,1])ell(c,a*138,0,24,32,'#C98A55',8);ell(c,0,0,138,146,'#D99A63',9);ell(c,0,118,72,24,'#C98A55',0);
  c.beginPath();c.moveTo(-126,-62);c.bezierCurveTo(-110,-176,110,-176,126,-62);c.quadraticCurveTo(0,-104,-126,-62);c.closePath();ol(c,'#8C1230',8);line(c,[[-116,-72],[0,-98],[116,-72]],9,YE);
  for(const a of[-1,1]){ell(c,a*50,-14,34,32,W,8);if(o.mood==='happy'){c.lineWidth=9;c.strokeStyle=I;c.beginPath();c.arc(a*50,-6,16,Math.PI*1.1,-.1*Math.PI);c.stroke();}else ell(c,a*50+Math.sin(t*2)*6,-10,11,11,I,0);line(c,[[a*24,-58],[a*78,-64]],15,'#4A3A34');}line(c,[[-16,-14],[16,-14]],8,I);
  ell(c,0,26,26,22,'#C97F4A',7);const k=o.talk?.3+.7*Math.abs(Math.sin(t*14)):.12;ell(c,0,88,38,30*k+4,'#5A0A1E',7);
  c.beginPath();c.moveTo(0,48);c.bezierCurveTo(-50,34,-110,60,-150,20+Math.sin(t*6)*5);c.bezierCurveTo(-130,104,-40,94,0,66);c.bezierCurveTo(40,94,130,104,150,20-Math.sin(t*6)*5);c.bezierCurveTo(110,60,50,34,0,48);c.closePath();ol(c,'#4A3A34',7);c.restore();
}
export function hand(c:Cx,x:number,y:number,s:number,rot=0,skin='#D99A63'){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);rr(c,-46,-1500,92,1420,20,'#FFF7E6',9);rr(c,-54,-110,108,34,10,YE,8);c.beginPath();c.roundRect(-56,-84,112,84,30);ol(c,skin,9);for(let i=0;i<4;i++)rr(c,-56+i*28,-26,28,58-Math.abs(i-1.5)*8,14,skin,7);c.restore();}
// block-print cloth behind everything
export function cloth(c:Cx,bg:string,mo:string,t:number,k=0){c.fillStyle=bg;c.fillRect(-700,-1000,1400,2000);c.fillStyle=mo;for(let j=0;j<11;j++)for(let i=0;i<7;i++){const X=-585+i*195+(j%2)*97,Y=-960+((j*195+t*16)%2145);c.save();c.translate(X,Y);c.rotate((i+j)%2?.5:-.5);if(k===0){c.beginPath();c.moveTo(-30,-14);c.quadraticCurveTo(24,-34,42,24);c.quadraticCurveTo(10,8,-30,-14);c.fill();c.beginPath();c.arc(-36,-18,9,0,TAU);c.fill();}else for(let p=0;p<6;p++){c.rotate(TAU/6);c.beginPath();c.ellipse(0,-26,9,18,0,0,TAU);c.fill();}c.restore();}}
export function rays(c:Cx,a:string,b:string,t:number,y=-60){c.fillStyle=a;c.fillRect(-700,-1000,1400,2000);c.fillStyle=b;for(let i=0;i<18;i+=2){const A=i/18*TAU+t*.22;c.beginPath();c.moveTo(0,y);c.arc(0,y,1400,A,A+TAU/18);c.fill();}}
export const plate=(c:Cx,x:number,y:number,s=1)=>{ell(c,x,y,62*s,17*s,'#E9EEF2',6);ell(c,x,y-2,44*s,10*s,'#C6CFD8',0);};
