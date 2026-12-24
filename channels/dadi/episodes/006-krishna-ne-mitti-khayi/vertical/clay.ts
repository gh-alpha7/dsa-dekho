// The story world of this episode: painted clay toys, moved by hand in small jerks (12 pictures a second).
import {cl,lerp,rnd,back} from '../kit';
import {mc,ln} from './people';
type C2=CanvasRenderingContext2D;export type V=[number,number];
export const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fill();};
export const step=(t:number)=>Math.floor(t*12)/12;
const INK='#2A1218';
/** one lump of clay: light from the upper left, soft dark side, dents of the thumb. d = thickness of the rim */
export function lump(c:C2,path:()=>void,f:string,d=16,o:{flat?:boolean,sh?:boolean}={}){c.save();if(o.sh!==false){c.shadowColor='rgba(50,14,10,.38)';c.shadowBlur=14;c.shadowOffsetY=8;}
  c.fillStyle=f;c.beginPath();path();c.fill();c.shadowColor='transparent';if(!o.flat){c.clip();c.lineJoin='round';
    const dk=mc(f,'#3A1020',.55),lt=mc(f,'#FFF6DC',.75);
    for(const [w,a] of [[2.9,.07],[2.4,.07],[1.9,.08],[1.4,.09],[.9,.1],[.5,.1]]){c.save();c.translate(-d*.32,-d*.42);c.globalAlpha=a;c.strokeStyle=dk;c.lineWidth=d*w;c.beginPath();path();c.stroke();c.restore();}
    for(const [w,a] of [[1.6,.08],[1.15,.1],[.75,.13],[.4,.15]]){c.save();c.translate(d*.22,d*.3);c.globalAlpha=a;c.strokeStyle=lt;c.lineWidth=d*w;c.beginPath();path();c.stroke();c.restore();}}c.restore();}
export const ball=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0,d?:number)=>lump(c,()=>c.ellipse(x,y,Math.max(1,a),Math.max(1,b),r,0,7),f,d??Math.min(a,b)*.42);
/** roll of clay along a curve through one middle point */
export function roll(c:C2,a:V,m:V,b:V,w:number,f:string){const s=(W:number,col:string,dx=0,dy=0,al=1)=>{c.save();c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=W;c.lineCap='round';c.beginPath();c.moveTo(a[0]+dx,a[1]+dy);c.quadraticCurveTo(m[0]+dx,m[1]+dy,b[0]+dx,b[1]+dy);c.stroke();c.restore();};
  s(w,mc(f,'#3A1020',.32));s(w*.84,f,-w*.05,-w*.07);s(w*.3,mc(f,'#FFF6DC',.7),-w*.17,-w*.2,.5);}
let TX:HTMLCanvasElement|null=null;
/** finger marks and grain over the whole picture, a new one with every jerk */
export function grain(c:C2,t:number){if(!TX){TX=document.createElement('canvas');TX.width=TX.height=512;const w=TX.getContext('2d')!;for(let i=0;i<900;i++){w.fillStyle=i%2?'rgba(255,240,210,.10)':'rgba(60,20,10,.10)';w.beginPath();w.arc(rnd(i,1)*512,rnd(i,2)*512,1+rnd(i,3)*2.4,0,7);w.fill();}
    for(let i=0;i<9;i++){const x=rnd(i,4)*512,y=rnd(i,5)*512;w.save();w.translate(x,y);w.rotate(rnd(i,6)*6);w.lineWidth=2.4;w.strokeStyle='rgba(70,25,15,.07)';for(let q=1;q<7;q++){w.beginPath();w.ellipse(0,0,q*6,q*9,0,.3,5.6);w.stroke();}w.restore();}}
  const k=Math.floor(t*4);c.save();c.translate(rnd(k,1)*120,rnd(k,2)*120);c.fillStyle=c.createPattern(TX,'repeat')!;c.fillRect(-760,-1200,1520,2300);c.restore();}
const kidEye=(c:C2,x:number,y:number,d:number,r:number,lk:V,shut:boolean,wide:number)=>{if(shut){c.strokeStyle=INK;c.lineWidth=r*.34;c.lineCap='round';c.beginPath();c.arc(x,y-r*.3,r*.95,.25,Math.PI-.25);c.stroke();return;}
  const W=r*1.12,H=r*(1.22+.14*wide);c.save();c.beginPath();c.ellipse(x,y,W,H,0,0,7);c.fillStyle='#FFFDF6';c.fill();c.clip();const ex=x+lk[0]*r*.32,ey=y+lk[1]*r*.3,R=r*.88;oval(c,ex,ey,R,R*1.1,INK);oval(c,ex+R*.3,ey-R*.42,R*.32,R*.34,'#FFFFFF');oval(c,ex-R*.32,ey+R*.42,R*.16,R*.16,'rgba(255,255,255,.75)');c.restore();
  c.strokeStyle=INK;c.lineWidth=r*.24;c.lineCap='round';c.beginPath();c.ellipse(x,y,W,H,0,Math.PI*1.12,Math.PI*1.88);c.stroke();ln(c,[[x+d*W*.92,y-H*.36],[x+d*W*1.3,y-H*.55]],r*.2,INK);};
const eye=(c:C2,x:number,y:number,d:number,r:number,lk:V,shut:boolean,star:number,t:number,wide=0)=>{if(shut){c.strokeStyle=INK;c.lineWidth=r*.34;c.lineCap='round';c.beginPath();c.arc(x,y-r*.3,r*.95,.25,Math.PI-.25);c.stroke();return;}
  const W=r*(1.35+.1*wide),H=r*(1+.32*wide);c.fillStyle='#FFF9EC';c.beginPath();c.moveTo(x-W,y+r*.12);c.quadraticCurveTo(x-W*.2,y-H*1.35,x+W,y);c.quadraticCurveTo(x+W*.1,y+H*1.15,x-W,y+r*.12);if(d<0){}c.fill();c.save();c.clip();const ex=x+lk[0]*r*.38,ey=y-r*.05+lk[1]*r*.3,R=r*(.78+.1*wide);oval(c,ex,ey,R,R,INK);
  if(star>0){c.globalAlpha=star;oval(c,ex,ey,R*.93,R*.93,'#1B2C86');oval(c,ex,ey+R*.5,R*.8,R*.4,'#4B63D8');for(let i=0;i<9;i++){const a=i*2.4+t*.5,q=Math.sqrt(i/9)*R*.82;spark(c,ex+Math.cos(a)*q,ey+Math.sin(a)*q,R*(.09+.06*Math.abs(Math.sin(t*4+i))),'#FFF3B0');}oval(c,ex+R*.3,ey-R*.36,R*.26,R*.26,'#FFF6D0');oval(c,ex+R*.42,ey-R*.42,R*.22,R*.22,'#1B2C86');c.globalAlpha=1;}
  else{oval(c,ex+R*.32,ey-R*.36,R*.3,R*.3,'#FFFFFF');oval(c,ex-R*.3,ey+R*.32,R*.14,R*.14,'rgba(255,255,255,.7)');}c.restore();
  c.strokeStyle=INK;c.lineWidth=r*.26;c.lineCap='round';c.beginPath();c.moveTo(x-W*(d<0?1.12:1),y+(d<0?-r*.1:r*.12));c.quadraticCurveTo(x,y-H*1.42,x+W*(d>0?1.12:1),y+(d>0?-r*.1:0));c.stroke();};
/** four-pointed star */
export function spark(c:C2,x:number,y:number,r:number,f:string,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=f;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,R=i%2?r*.42:r*1.5;c.lineTo(Math.cos(a)*R,Math.sin(a)*R);}c.closePath();c.fill();c.restore();}
const mor=(c:C2,x:number,y:number,s:number,r:number)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);ln(c,[[0,0],[0,-60]],7,'#C9A03A');ball(c,0,-88,30,44,'#2F9E6B');ball(c,0,-84,20,28,'#E0B23A');ball(c,0,-80,14,18,'#1F7FC4');ball(c,0,-76,7,9,'#1B2C86');c.restore();};
export type Kan={t:number,L:V,R:V,look?:V,open?:number,shut?:boolean,smile?:number,tilt?:number,mud?:number,sky?:number,brow?:number,sit?:boolean,wide?:number,noArms?:boolean,only?:'R',fr?:number};
/** little Krishna as a clay toy, about 330 tall with the feather, ground at x,y. Mouth centre is at (0,-164) */
export function kanha(c:C2,x:number,y:number,s:number,o:Kan){const t=o.t,B='#6FA3E6',B2='#4F7FC8',Y='#FFC531',lk=o.look??[0,0],op=o.open??0,j=(rnd(Math.floor(t*12),1)-.5)*1.6,sm=o.smile??1;c.save();c.translate(x,y);c.scale(s,s);
  if(o.sit)for(const d of [-1,1]){roll(c,[d*26,-40],[d*74,-46],[d*52,-14],36,Y);ball(c,d*36,-12,24,13,B);}else for(const d of [-1,1]){roll(c,[d*22,-60],[d*24,-34],[d*22,-12],24,B2);ball(c,d*26,-9,23,12,B);ln(c,[[d*22-13,-24],[d*22+13,-24]],6,Y);}
  ball(c,0,-92,42,50,B);lump(c,()=>{c.moveTo(-46,-84);c.quadraticCurveTo(0,-66,46,-84);c.quadraticCurveTo(62,-46,36,-34);c.quadraticCurveTo(0,-24,-36,-34);c.quadraticCurveTo(-62,-46,-46,-84);c.closePath();},Y,14);lump(c,()=>{c.moveTo(-10,-74);c.lineTo(10,-74);c.lineTo(15,-22);c.lineTo(-15,-22);c.closePath();},'#E8562E',8);
  for(let i=0;i<9;i++){const u=i/8*2-1;ball(c,u*36,-128+(1-u*u)*42,8,8,i%2?'#FFFDF0':'#E8402F',0,4);}
  c.save();c.translate(0,-134);c.rotate(o.tilt??0);c.translate(0,134);const hy=-196+j;
  for(const [X,Y0,r] of [[-60,-6,26],[60,-6,26],[-66,-34,26],[66,-34,26],[-44,-62,28],[44,-62,28],[0,-74,32],[-24,-72,27],[24,-72,27]])ball(c,X,hy+Y0,r,r,'#2B2140');
  mor(c,26+((o.fr??0)>0?24:0),hy-84+((o.fr??0)>0?24:0),.9,(o.fr??.35)+Math.sin(t*2.2)*.05);
  for(const d of [-1,1]){ball(c,d*67,hy+10,13,15,B2);ball(c,d*70,hy+30,8,8,'#FFC531',0,4);}
  ball(c,0,hy,68,63,B,0,18);for(let i=0;i<5;i++)ball(c,-40+i*20,hy-50-Math.abs(i-2)*-5,17,15,'#2B2140',0,6);
  ln(c,[[-34,hy-37],[0,hy-46],[34,hy-37]],7,'#FFC531');ball(c,0,hy-42,8,8,'#E8402F',0,4);
  const bl=o.shut||((t+.5)%3.4)<.12;for(const d of [-1,1]){kidEye(c,d*27,hy-1,d,15,lk,bl,o.wide??0);const b=o.brow??1;ln(c,[[d*43,hy-25-(1-b)*-2],[d*16,hy-28-(b-1)*7]],5.5,'#2B2140');c.globalAlpha=.55;oval(c,d*45,hy+21,13,9,'#F28AA0');c.globalAlpha=1;}
  lump(c,()=>{c.moveTo(0,hy-34);c.lineTo(5,hy-18);c.lineTo(0,hy-10);c.lineTo(-5,hy-18);c.closePath();},'#FFE27A',3,{sh:false});
  oval(c,0,hy+13,6,4.5,B2);
  if((o.mud??0)>0){c.globalAlpha=o.mud!;for(const [X,Y0,a,b] of [[-23,34,12,7],[24,36,10,7],[8,50,13,6],[-9,49,9,6],[34,27,5,4],[-35,26,5,4]])oval(c,X,hy+Y0,a,b,'#8A5230');c.globalAlpha=1;}
  if(op>.05){const w=13+13*op,h=4+18*op;c.save();c.beginPath();c.ellipse(0,hy+33,w,h,0,0,7);c.fillStyle='#6A1524';c.fill();c.clip();const k=o.sky??0;if(k<1){oval(c,0,hy+33+h*.75,w*.7,h*.5,'#F0808A');}
      if(k>0){c.globalAlpha=k;const g=c.createRadialGradient(0,hy+33,1,0,hy+33,w);g.addColorStop(0,'#5B6BE8');g.addColorStop(1,'#141A5E');c.fillStyle=g;c.fillRect(-w,hy+33-h,2*w,2*h);for(let i=0;i<14;i++){const a=i*2.4+t*.3,q=Math.sqrt(i/14);spark(c,Math.cos(a)*q*w*.95,hy+33+Math.sin(a)*q*h*.95,.9+1.1*Math.abs(Math.sin(t*3+i)),'#FFF3B0');}oval(c,w*.35,hy+33-h*.35,3.4,3.4,'#FFF6D0');c.globalAlpha=1;}c.restore();c.strokeStyle='#C8506A';c.lineWidth=4;c.beginPath();c.ellipse(0,hy+33,w+1,h+1,0,0,7);c.stroke();}
  else{c.strokeStyle='#7A2A40';c.lineWidth=5.5;c.lineCap='round';c.beginPath();c.moveTo(-13,hy+32-2*sm);c.quadraticCurveTo(0,hy+32+11*sm,13,hy+32-2*sm);c.stroke();}
  c.restore();if(!o.noArms)kanhaArms(c,o.L,o.R,o.only);c.restore();}
export function kanhaArms(c:C2,L:V,R:V,only?:'R'){for(const [d,H] of [[-1,L],[1,R]] as [number,V][]){if(only&&d<0)continue;const a:V=[d*37,-116],m:V=[(a[0]+H[0])/2+d*15,(a[1]+H[1])/2+8];roll(c,a,m,H,20,'#6FA3E6');ball(c,H[0],H[1],14,14,'#6FA3E6',0,6);const q=.78,bx=(1-q)*(1-q)*a[0]+2*q*(1-q)*m[0]+q*q*H[0],by=(1-q)*(1-q)*a[1]+2*q*(1-q)*m[1]+q*q*H[1];ball(c,bx,by,12,7,'#FFC531',Math.atan2(H[1]-m[1],H[0]-m[0])+1.57,4);}}
export type Mai={t:number,L:V,R:V,look?:V,open?:number,shut?:boolean,smile?:number,tilt?:number,star?:number,brow?:number,wide?:number,noArms?:boolean,cry?:number};
const SK='#D98E5F';
/** Yashoda kneeling, about 440 tall, ground at x,y. Face centre is at (0,-342) */
export function maiya(c:C2,x:number,y:number,s:number,o:Mai){const t=o.t,lk=o.look??[0,0],j=(rnd(Math.floor(t*12),5)-.5)*1.8,sm=o.smile??1,op=o.open??0,O='#E8472F',G='#2F9E6B';c.save();c.translate(x,y);c.scale(s,s);
  lump(c,()=>{c.moveTo(-66,-180);c.quadraticCurveTo(-120,-120,-176,-26);c.quadraticCurveTo(-180,4,-140,4);c.lineTo(140,4);c.quadraticCurveTo(180,4,176,-26);c.quadraticCurveTo(120,-120,66,-180);c.closePath();},G,30);
  for(let i=-5;i<=5;i++){ball(c,i*30,-24+Math.abs(i)*.6,10,10,'#FFC531',0,5);}c.strokeStyle='#FFE9B0';c.lineWidth=5;c.beginPath();c.moveTo(-150,-52);c.quadraticCurveTo(0,-36,150,-52);c.stroke();for(let i=-3;i<=3;i++)for(let q=0;q<5;q++)oval(c,i*38+Math.cos(q*1.257)*9,-92+Math.abs(i)*7+Math.sin(q*1.257)*9,5.5,5.5,'#FFE9B0');
  lump(c,()=>{c.moveTo(-74,-262);c.quadraticCurveTo(0,-286,74,-262);c.quadraticCurveTo(70,-210,76,-166);c.quadraticCurveTo(0,-146,-76,-166);c.quadraticCurveTo(-70,-210,-74,-262);c.closePath();},'#FFB62E',20);
  lump(c,()=>{c.moveTo(-84,-266);c.quadraticCurveTo(-30,-240,30,-160);c.quadraticCurveTo(70,-120,120,-60);c.quadraticCurveTo(60,-40,10,-70);c.quadraticCurveTo(-50,-150,-90,-200);c.closePath();},O,18);
  c.save();c.translate(0,-262);c.rotate(o.tilt??0);c.translate(0,262);const hy=-342+j;
  lump(c,()=>{c.moveTo(-60,hy+78);c.quadraticCurveTo(-118,hy+40,-100,hy-34);c.quadraticCurveTo(-76,hy-112,0,hy-112);c.quadraticCurveTo(76,hy-112,100,hy-34);c.quadraticCurveTo(118,hy+40,64,hy+84);c.closePath();},O,24);
  c.save();c.fillStyle='#B9663C';c.fillRect(-20,hy+54,40,34);c.restore();ball(c,0,hy-8,82,82,'#33192A',0,20);ball(c,0,hy+4,72,70,SK,0,20);
  c.fillStyle='#33192A';c.beginPath();c.arc(0,hy-2,76,Math.PI*1.02,Math.PI*1.98);c.quadraticCurveTo(46,hy-44,0,hy-60);c.quadraticCurveTo(-46,hy-44,-76,hy-6);c.fill();
  c.strokeStyle='#FFC531';c.lineWidth=9;c.beginPath();c.arc(0,hy-4,93,Math.PI*1.08,Math.PI*1.92);c.stroke();ln(c,[[0,hy-96],[0,hy-52]],5,'#FFC531');ball(c,0,hy-46,9,11,'#FFC531',0,5);
  oval(c,0,hy-24,8,8,'#D6202B');for(const d of [-1,1]){ball(c,d*72,hy+26,10,10,'#FFC531',0,5);ball(c,d*72,hy+44,7,9,'#E8402F',0,4);}
  const bl=o.shut||((t+1.3)%3.7)<.12;for(const d of [-1,1]){eye(c,d*29,hy+2,d,16,lk,bl,o.star??0,t,o.wide??0);const b=o.brow??1;ln(c,[[d*48,hy-23+(b-1)*3],[d*18,hy-25-(b-1)*8]],6,'#33192A');c.globalAlpha=.45;oval(c,d*47,hy+27,15,10,'#F0654A');c.globalAlpha=1;
    if((o.cry??0)>0){const u=o.cry!;ball(c,d*34,hy+18+u*26,6,8,'#BFE6FF',0,3);}}
  oval(c,0,hy+20,7,5,'#B9663C');c.strokeStyle='#FFC531';c.lineWidth=4;c.beginPath();c.arc(12,hy+25,8,0,7);c.stroke();
  if(op>.05){oval(c,0,hy+44,9+6*op,3+13*op,'#6A1524');oval(c,0,hy+48+6*op,6+4*op,2+5*op,'#F0808A');}else{c.strokeStyle='#8A2030';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-17,hy+41-2*sm);c.quadraticCurveTo(0,hy+42+13*sm,17,hy+41-2*sm);c.stroke();}
  c.restore();if(!o.noArms)maiyaArms(c,o.L,o.R);c.restore();}
export function maiyaArms(c:C2,L:V,R:V,out=30){for(const [d,H] of [[-1,L],[1,R]] as [number,V][]){const a:V=[d*72,-244],m:V=[(a[0]+H[0])/2+d*out,(a[1]+H[1])/2+16];roll(c,a,m,H,27,SK);roll(c,a,[lerp(a[0],m[0],.3),lerp(a[1],m[1],.3)],[lerp(a[0],m[0],.6),lerp(a[1],m[1],.6)],40,'#FFB62E');ball(c,H[0],H[1],18,18,SK,0,7);
    for(const q of [.74,.82]){const bx=(1-q)*(1-q)*a[0]+2*q*(1-q)*m[0]+q*q*H[0],by=(1-q)*(1-q)*a[1]+2*q*(1-q)*m[1]+q*q*H[1];ball(c,bx,by,16,6,q<.8?'#E8402F':'#FFC531',Math.atan2(H[1]-m[1],H[0]-m[0])+1.57,4);}}}
/** a playmate: k picks colours */
export function dost(c:C2,x:number,y:number,s:number,o:{t:number,k:number,L:V,R:V,look?:V,open?:number,hop?:number}){const t=o.t,k=o.k,F=['#E8702E','#C23A6A','#7A55B8'][k%3],P=['#2F8F8A','#FFC531','#F2643A'][k%3],S=['#C97A4C','#B5663E','#DB9364'][k%3],lk=o.look??[0,0],op=o.open??0;c.save();c.translate(x,y-(o.hop??0));c.scale(s,s);
  for(const d of [-1,1]){roll(c,[d*20,-60],[d*24,-34],[d*20,-12],24,S);ball(c,d*24,-9,22,12,S);}
  ball(c,0,-94,42,48,F);lump(c,()=>{c.moveTo(-44,-80);c.quadraticCurveTo(0,-64,44,-80);c.quadraticCurveTo(56,-46,34,-36);c.quadraticCurveTo(0,-28,-34,-36);c.quadraticCurveTo(-56,-46,-44,-80);c.closePath();},'#FFF3DC',12);
  for(const [d,H] of [[-1,o.L],[1,o.R]] as [number,V][]){roll(c,[d*36,-118],[(d*36+H[0])/2+d*12,(-118+H[1])/2+8],H,20,S);ball(c,H[0],H[1],14,14,S,0,6);}
  const hy=-190;for(const d of [-1,1])ball(c,d*62,hy+8,13,15,S);ball(c,0,hy,64,60,S,0,17);
  lump(c,()=>{c.moveTo(-68,hy-14);c.quadraticCurveTo(-70,hy-78,0,hy-80);c.quadraticCurveTo(70,hy-78,68,hy-14);c.quadraticCurveTo(0,hy-46,-68,hy-14);c.closePath();},P,16);roll(c,[-62,hy-26],[0,hy-60],[62,hy-34],15,mc(P,'#FFFFFF',.3));ball(c,46,hy-70,16,20,P,.5);
  for(const d of [-1,1]){kidEye(c,d*25,hy+2,d,13,lk,((t+k)%3)<.12,.3);ln(c,[[d*40,hy-20],[d*15,hy-24]],5,'#33192A');}
  oval(c,0,hy+15,5,4,mc(S,'#5A2010',.4));if(op>.05){oval(c,0,hy+34,10+5*op,3+13*op,'#6A1524');oval(c,0,hy+38+6*op,6+3*op,2+5*op,'#F0808A');}else{c.strokeStyle='#6A2A20';c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(0,hy+26,12,.4,Math.PI-.4);c.stroke();}c.restore();}
export function hut(c:C2,x:number,y:number,s:number,k=0){c.save();c.translate(x,y);c.scale(s,s);lump(c,()=>c.roundRect(-130,-170,260,176,22),['#E9A06A','#F0B77E','#DE8C5C'][k%3],24);lump(c,()=>{c.moveTo(-44,4);c.lineTo(-44,-84);c.quadraticCurveTo(0,-140,44,-84);c.lineTo(44,4);c.closePath();},'#6A2C22',10);
  for(const d of [-1,1])for(let q=0;q<6;q++)oval(c,d*88+Math.cos(q*1.047)*17,-90+Math.sin(q*1.047)*17,7,7,'#FFF6E0');for(const d of [-1,1])oval(c,d*88,-90,6,6,'#D6202B');for(let i=-5;i<=5;i++)oval(c,i*22,-18,5,5,'#FFF6E0');
  lump(c,()=>{c.moveTo(-176,-146);c.quadraticCurveTo(-110,-262,0,-300);c.quadraticCurveTo(110,-262,176,-146);c.quadraticCurveTo(0,-176,-176,-146);c.closePath();},['#B5663A','#A85A44','#C47A3E'][k%3],26);c.save();c.globalAlpha=.4;for(let i=-4;i<=4;i++)ln(c,[[i*6,-286],[i*36,-166]],6,'#6A2C22');c.restore();c.restore();}
export function tree(c:C2,x:number,y:number,s:number,k:number,t:number){c.save();c.translate(x,y);c.scale(s,s);roll(c,[0,0],[-14,-80],[4,-170],40,'#8A4F30');for(let i=0;i<11;i++){const a=i*2.4+k,r=Math.sqrt(i/11)*92;ball(c,4+Math.cos(a)*r+Math.sin(t*1.4+i)*2,-236+Math.sin(a)*r*.8,48,44,['#3F9A55','#58B062','#2F8450'][(i+k)%3]);}for(let i=0;i<6;i++)ball(c,-60+i*26,-250+Math.sin(i*2)*50,11,11,'#FFB62E',0,5);c.restore();}
export function cow(c:C2,x:number,y:number,s:number,t:number,f=1){c.save();c.translate(x,y);c.scale(s*f,s);for(const X of [-62,-34,40,66])roll(c,[X,-70],[X,-40],[X,-10],26,'#F2E4CC');c.save();const w=Math.sin(t*3)*14;roll(c,[-92,-130],[-128,-110],[-116+w,-50],12,'#F2E4CC');ball(c,-116+w,-44,12,18,'#7A4A30');c.restore();ball(c,0,-108,102,60,'#FFF6E6',0,24);ball(c,-30,-126,30,20,'#C9824E',.3);ball(c,40,-90,20,15,'#C9824E');
  const n=Math.sin(t*2)*.05;c.save();c.translate(84,-140);c.rotate(n);for(const d of [-1,1]){roll(c,[14+d*20,-44],[14+d*46,-66],[14+d*32,-92],13,'#C98F45');ball(c,16+d*48,-28,22,11,'#F2E4CC',d*.4);}ball(c,16,-14,42,48,'#FFF6E6');ball(c,18,18,31,23,'#F2B5A0');for(const d of [-1,1]){oval(c,18+d*11,18,4,5,'#8A4A40');oval(c,16+d*20,-18,7,9,INK);oval(c,18+d*20,-21,2.5,2.5,'#FFFFFF');}oval(c,16,-42,7,7,'#D6202B');c.restore();roll(c,[74,-104],[92,-84],[118,-104],12,'#E8402F');ball(c,96,-84,12,14,'#FFC531',0,5);c.restore();}
export const sky=(c:C2,a:string,b:string)=>{const g=c.createLinearGradient(0,-960,0,420);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(-900,-1500,1800,3000);};
export const hill=(c:C2,y:number,h:number,ph:number,f:string,d=40)=>lump(c,()=>{c.moveTo(-900,1500);for(let i=0;i<=36;i++){const X=-900+i*50;c.lineTo(X,y-Math.sin(i*.24+ph)*h);}c.lineTo(900,1500);c.closePath();},f,d);
export function cloud(c:C2,x:number,y:number,s:number){c.save();c.translate(x,y);c.scale(s,s);for(const [X,Y,r] of [[-80,6,40],[70,8,44],[-30,-18,54],[28,-22,50],[0,12,46]])ball(c,X,Y,r*1.2,r,'#FFFDF4');c.restore();}
/** the village: clay ground, huts, trees */
export function gaon(c:C2,t:number,p=0){sky(c,'#5FB4DE','#FFE9B8');ball(c,300-p*20,-640,92,92,'#FFD04A');cloud(c,-300-p*30+Math.sin(t*.3)*20,-560,1.1);cloud(c,160-p*30,-420,.8);
  c.save();c.translate(-p*30,0);hill(c,60,56,.6,'#8CC48A');tree(c,-440,130,1,1,t);hut(c,-190,140,1.0,1);tree(c,470,120,1.1,2,t);c.restore();
  c.save();c.translate(-p*60,0);hill(c,190,26,2.2,'#D9A566');hut(c,330,280,1.35,0);c.restore();hill(c,330,16,4,'#C98650');for(let i=0;i<16;i++)oval(c,-640+rnd(i,1)*1280-p*70,390+rnd(i,2)*520,16+rnd(i,3)*26,6+rnd(i,4)*8,'rgba(110,50,25,.2)');
  for(let i=0;i<11;i++){const X=-560+i*112+rnd(i,7)*40-p*90,Y=720+(i%3)*90;for(let q=-2;q<3;q++)roll(c,[X,Y],[X+q*9,Y-30],[X+q*20+Math.sin(t*2+i+q)*3,Y-56-(2-Math.abs(q))*14],11,q%2?'#4C9A4A':'#3F8550');if(i%2===0)for(let q=0;q<3;q++)ball(c,X-26+q*27,Y-74-(q%2)*22,16,15,['#FFB31F','#FF7A2E'][(i/2+q)%2],0,7);}}
export function mountains(c:C2,t:number,up=1){sky(c,'#2B3A9A','#C9A0E0');for(let i=0;i<40;i++)spark(c,-600+rnd(i,1)*1200,-940+rnd(i,2)*560,3+4*Math.abs(Math.sin(t*2+i)),'#FFF3C0');
  for(const [X,H,W,f,q] of [[-420,560,330,'#8A78C8',0],[400,640,360,'#7A6CC0',.1],[-60,860,430,'#6A66C8',.2],[-330,430,300,'#5C86C8',.3],[320,470,330,'#5C94C4',.35],[0,320,360,'#4FA0B0',.4]] as [number,number,number,string,number][]){const k=back((up-q*.6)/.55),Y=520,h=H*k;lump(c,()=>{c.moveTo(X-W,Y+400);c.lineTo(X-W,Y);c.quadraticCurveTo(X-W*.35,Y-h*.55,X-26,Y-h);c.quadraticCurveTo(X,Y-h-24,X+26,Y-h);c.quadraticCurveTo(X+W*.35,Y-h*.55,X+W,Y);c.lineTo(X+W,Y+400);c.closePath();},f,36);
    lump(c,()=>{c.moveTo(X-W*.27,Y-h*.62);c.quadraticCurveTo(X-W*.1,Y-h*.82,X-26,Y-h);c.quadraticCurveTo(X,Y-h-24,X+26,Y-h);c.quadraticCurveTo(X+W*.1,Y-h*.82,X+W*.27,Y-h*.62);c.quadraticCurveTo(X+W*.18,Y-h*.7,X+W*.12,Y-h*.6);c.quadraticCurveTo(X,Y-h*.72,X-W*.1,Y-h*.58);c.quadraticCurveTo(X-W*.18,Y-h*.7,X-W*.27,Y-h*.62);c.closePath();},'#FFFDF6',14,{sh:false});}
  for(let i=0;i<7;i++)cloud(c,-560+i*190+Math.sin(t+i)*14,560+(i%2)*60,1.3);hill(c,640,20,1,'#E8E6F6');}
export function ocean(c:C2,t:number){sky(c,'#3E58C4','#FFC48A');ball(c,-230,-420,120,120,'#FF9A4A');const F=['#7CC8E8','#54AEDD','#3A92CF','#2A78BC','#2164A6','#1B5090'];
  F.forEach((f,j)=>{const y=-120+j*125,a=22+j*9,ph=t*(1.6+j*.2)*(j%2?1:-1)+j;lump(c,()=>{c.moveTo(-900,1500);for(let i=0;i<=60;i++){const X=-900+i*30;c.lineTo(X,y-Math.abs(Math.sin(X*.0075*(1-.05*j)+ph))*a*1.7);}c.lineTo(900,1500);c.closePath();},f,22+j*3);for(let i=0;i<9;i++){const X=-800+i*200+((ph*40)%200);ball(c,X,y+34+j*4,24+j*3,7+j,'#EAF8FF',0,4);}
    if(j===2)for(const [X,k] of [[330,0],[-360,1.6]]){const v=(t*.8+k)%2;if(v<1){c.save();c.translate(X+v*160-80,y+40-Math.sin(v*Math.PI)*190);c.rotate(-1.1+v*2.2);ball(c,0,0,66,28,'#F27A3A');lump(c,()=>{c.moveTo(-52,0);c.lineTo(-104,-34);c.lineTo(-92,0);c.lineTo(-104,34);c.closePath();},'#FFC531',8);oval(c,38,-7,6,6,INK);c.restore();}}});}
export function space(c:C2,t:number,st:number){const g=c.createRadialGradient(0,-60,40,0,-60,1250);g.addColorStop(0,'#5A4FD0');g.addColorStop(.45,'#2A2A90');g.addColorStop(1,'#0C0F40');c.fillStyle=g;c.fillRect(-900,-1500,1800,3000);
  for(let i=0;i<5;i++){c.save();c.translate(0,-60);c.rotate(i*1.257+t*.12);c.globalAlpha=.3;c.strokeStyle=['#C58CF0','#7CC8F0','#F29AC0'][i%3];c.lineCap='round';for(let q=0;q<26;q++){const a=q*.13,r=70+q*26;oval(c,Math.cos(a)*r,Math.sin(a)*r,16+q*1.7,16+q*1.7,c.strokeStyle as string);}c.restore();}
  for(let i=0;i<110;i++){const a=rnd(i,1)*6.283,r=Math.sqrt(rnd(i,2))*900,k=back((st-rnd(i,3)*.6)/.3);if(k<=0)continue;const R=(6+rnd(i,4)*15)*k*(.75+.25*Math.sin(t*5+i));spark(c,Math.cos(a)*r*.75,-60+Math.sin(a)*r,R,['#FFF3B0','#FFFFFF','#FFC9DA','#BFE6FF'][i%4],t*.4+i);}}
export function moon(c:C2,x:number,y:number,r:number){const g=c.createRadialGradient(x,y,r*.6,x,y,r*2.4);g.addColorStop(0,'rgba(255,240,190,.55)');g.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=g;c.fillRect(x-r*2.5,y-r*2.5,r*5,r*5);ball(c,x,y,r,r,'#FFF0C0',0,r*.3);for(const [X,Y,R] of [[-.35,-.2,.2],[.25,.3,.26],[.3,-.4,.13],[-.2,.45,.12]])ball(c,x+X*r,y+Y*r,R*r,R*r,'#EBD594',0,R*r*.4);}
export {cl,lerp,rnd,back};
