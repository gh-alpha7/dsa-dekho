// The tale's own world: a living Mithila (Madhubani) line painting. Double outlines, hatching, every gap filled, a flower border. Moves in small steps, as if redrawn by hand.
import {cl,lerp,rnd} from '../kit';
import {mc} from './people';
type C2=CanvasRenderingContext2D;export type V=[number,number];type P=()=>void;
export const INK='#2A1410',PAPER='#F8E8C8',RED='#C8321F',BLUE='#2A56A8',SKY='#5C9BD6',GREEN='#2F7F45',LEAF='#6BB04A',YEL='#F2B01E',PINK='#E4588C',PURP='#5A2A86';
export const step=(t:number)=>Math.floor(t*9)/9;
export const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fill();};
export const line=(c:C2,p:number[][],w:number,col=INK)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();};
/** filled shape with the double outline; inside() draws clipped into it */
export function dbl(c:C2,p:P,f:string,w=13,inside?:P){c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();p();c.fillStyle=f;c.fill();if(inside){c.save();c.clip();inside();c.restore();}
  c.beginPath();p();c.strokeStyle=INK;c.lineWidth=w;c.stroke();c.strokeStyle=PAPER;c.lineWidth=w*.42;c.stroke();c.restore();}
const hatch=(c:C2,x0:number,x1:number,y0:number,y1:number,gap:number,sl:number,w:number,col:string)=>{for(let x=x0-Math.abs(sl);x<x1+Math.abs(sl);x+=gap)line(c,[[x,y0],[x+sl,y1]],w,col);};
/** limb: thick line with double outline and rings */
export function limb(c:C2,a:V,b:V,bend:number,w:number,f:string,rings=5){const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,e:V=[mx-dy/d*bend,my+dx/d*bend];
  c.lineCap='round';for(const [k,col] of [[w+11,INK],[w+5,PAPER],[w+1,INK],[w-3,f]] as [number,string][]){c.strokeStyle=col;c.lineWidth=k;c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(e[0],e[1],b[0],b[1]);c.stroke();}
  for(let i=1;i<=rings;i++){const u=i/(rings+1),X=(1-u)*(1-u)*a[0]+2*u*(1-u)*e[0]+u*u*b[0],Y=(1-u)*(1-u)*a[1]+2*u*(1-u)*e[1]+u*u*b[1],tx=2*(1-u)*(e[0]-a[0])+2*u*(b[0]-e[0]),ty=2*(1-u)*(e[1]-a[1])+2*u*(b[1]-e[1]),q=Math.hypot(tx,ty)||1;line(c,[[X-ty/q*w*.36,Y+tx/q*w*.36],[X+ty/q*w*.36,Y-tx/q*w*.36]],2.6,INK);}}
export const heartP=(c:C2,x:number,y:number,r:number)=>{c.moveTo(x,y+r*.95);c.bezierCurveTo(x-r*1.5,y-r*.05,x-r*.85,y-r*1.15,x,y-r*.42);c.bezierCurveTo(x+r*.85,y-r*1.15,x+r*1.5,y-r*.05,x,y+r*.95);c.closePath();};
export function heart(c:C2,x:number,y:number,r:number,t:number,glow=1){const b=1+.12*Math.max(0,Math.sin(t*9))+.06*Math.max(0,Math.sin(t*9-1.1));if(glow>0){const g=c.createRadialGradient(x,y,r*.3,x,y,r*3.4);g.addColorStop(0,`rgba(255,120,60,${.75*glow})`);g.addColorStop(1,'rgba(255,120,60,0)');c.fillStyle=g;c.fillRect(x-r*4,y-r*4,r*8,r*8);}
  dbl(c,()=>heartP(c,x,y,r*b),'#E0263A',Math.max(5,r*.16),()=>{for(let i=0;i<5;i++)oval(c,x-r*.55+i*r*.28,y-r*.1+(i%2)*r*.2,r*.06,r*.06,YEL);});}
export function jamun(c:C2,x:number,y:number,s:number,r=0){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);oval(c,0,0,22,29,INK);oval(c,0,0,18,25,PURP);oval(c,-6,-9,4.5,8,'#C9A2EA',.3);line(c,[[0,-27],[2,-40]],4,INK);c.restore();}
export function flower(c:C2,x:number,y:number,r:number,a:string,b:string,n=8,rot=0){c.save();c.translate(x,y);c.rotate(rot);for(let i=0;i<n;i++){c.rotate(6.283/n);oval(c,0,-r*.62,r*.27,r*.42,INK);oval(c,0,-r*.62,r*.18,r*.33,a);}oval(c,0,0,r*.34,r*.34,INK);oval(c,0,0,r*.25,r*.25,b);c.restore();}
export function fish(c:C2,x:number,y:number,s:number,t:number,f=RED,face=1,rot=0){c.save();c.translate(x,y);c.scale(s*face,s);c.rotate(rot+Math.sin(t*6+x*.01)*.06);const w=Math.sin(t*10+x)*10;
  dbl(c,()=>{c.moveTo(-58,0);c.quadraticCurveTo(-92,-20,-112,-46+w);c.quadraticCurveTo(-92,0,-112,46+w);c.quadraticCurveTo(-92,20,-58,0);c.closePath();},YEL,8);
  dbl(c,()=>{c.moveTo(-68,0);c.quadraticCurveTo(0,-66,80,0);c.quadraticCurveTo(0,66,-68,0);c.closePath();},f,9,()=>{for(let i=0;i<5;i++)for(let j=-2;j<3;j++){c.strokeStyle=PAPER;c.lineWidth=3;c.beginPath();c.arc(-44+i*18,j*17+(i%2)*8,10,-1.2,1.2);c.stroke();}});
  oval(c,48,-6,13,13,INK);oval(c,48,-6,10,10,PAPER);oval(c,51,-6,5,5,INK);line(c,[[30,-26],[34,0],[28,26]],4,INK);c.restore();}
/** river from y down; dark 0..1 */
export function river(c:C2,t:number,y:number,dark=0,flow=1){const A=mc('#3E7CC2','#1B2358',dark),B=mc('#5FA2DA','#2A3576',dark),E=mc('#CFE6F2','#6E78B8',dark);c.fillStyle=A;c.fillRect(-1400,y,2800,2200);
  for(let j=0;j<17;j++){const Y=y+j*66,w=132,off=((j%2)*66+t*flow*(18+j*3)*(j%2?1:-1))%w;c.fillStyle=j%2?A:B;c.beginPath();c.moveTo(-1400,Y+90);for(let i=-9;i<11;i++){const X=i*w+off;c.lineTo(X,Y+10);c.arc(X+w/2,Y+10+Math.sin(t*3+j)*3,w/2,Math.PI,0);}c.lineTo(1400,Y+90);c.fill();
    for(let i=-9;i<11;i++){const X=i*w+off+w/2,Q=Y+10+Math.sin(t*3+j)*3;for(const [r,l,col] of [[66,6,INK],[50,4,E],[34,3,INK],[17,4,E]] as [number,number,string][]){c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.arc(X,Q,r,Math.PI,0);c.stroke();}}}}
export function sun(c:C2,x:number,y:number,r:number,t:number,sad=0){c.save();c.translate(x,y);c.save();c.rotate(t*.12);for(let i=0;i<18;i++){c.rotate(.349);dbl(c,()=>{c.moveTo(-r*.17,-r*1.04);c.quadraticCurveTo(-r*.1,-r*1.35,(i%2?.1:-.1)*r,-r*1.58);c.quadraticCurveTo(r*.14,-r*1.3,r*.17,-r*1.04);c.closePath();},i%2?RED:YEL,6);}c.restore();
  dbl(c,()=>c.arc(0,0,r,0,7),YEL,11);for(let i=0;i<20;i++){const a=i*.314;oval(c,Math.cos(a)*r*.84,Math.sin(a)*r*.84,4,4,RED);}
  for(const d of [-1,1]){oval(c,d*r*.33,-r*.12,r*.2,r*.12,INK);oval(c,d*r*.33,-r*.12,r*.16,r*.085,PAPER);oval(c,d*r*.33,-r*.1,r*.07,r*.08,INK);line(c,[[d*r*.13,-r*.33],[d*r*.35,-r*.38],[d*r*.56,-r*.27]],5);}
  line(c,[[0,-r*.15],[-r*.08,r*.17],[r*.05,r*.18]],4);c.strokeStyle=RED;c.lineWidth=8;c.beginPath();sad>.5?c.arc(0,r*.6,r*.24,Math.PI+.5,-.5):c.arc(0,r*.28,r*.26,.4,Math.PI-.4);c.stroke();oval(c,0,-r*.48,r*.06,r*.09,RED);c.restore();}
/** handmade paper sky, filled with small flowers and leaves */
export function sky(c:C2,t:number,dark=0,k=0){c.fillStyle=mc(PAPER,'#8E86A8',dark);c.fillRect(-1400,-1700,2800,3400);for(let i=0;i<130;i++){const x=-1000+rnd(i,41+k)*2000,y=-1300+rnd(i,42+k)*2000;c.globalAlpha=.5;line(c,[[x,y],[x+rnd(i,43)*26-13,y+rnd(i,44)*16]],1.6,'#D9BD8C');}c.globalAlpha=1;
  for(let i=0;i<13;i++)for(let j=0;j<12;j++){const x=-1020+i*172+(j%2)*86,y=-1300+j*140,r=rnd(i+j*17,k);if(r<.5)flower(c,x,y,21,r<.25?RED:PINK,YEL,6,r*6+Math.sin(t*1.5+i)*.1);else{for(const d of [-1,0,1]){c.save();c.translate(x,y);c.rotate(d*.7+r*6);oval(c,0,-19,7,16,INK);oval(c,0,-19,4.5,12.5,LEAF);c.restore();}}}}
/** the jamun tree: trunk foot at x,y */
export function tree(c:C2,x:number,y:number,s:number,t:number,fruit=1,shake=0){c.save();c.translate(x,y);c.scale(s,s);c.rotate(Math.sin(t*1.2)*.006+Math.sin(t*30)*.012*shake);
  dbl(c,()=>{c.moveTo(-92,20);c.quadraticCurveTo(-46,-60,-56,-300);c.quadraticCurveTo(-90,-420,-210,-500);c.lineTo(-180,-545);c.quadraticCurveTo(-60,-470,-12,-430);c.quadraticCurveTo(70,-480,180,-560);c.lineTo(212,-516);c.quadraticCurveTo(80,-420,58,-300);c.quadraticCurveTo(50,-60,104,20);c.closePath();},'#A5592B',15,()=>{for(let j=0;j<22;j++){c.strokeStyle=j%2?INK:YEL;c.lineWidth=4;c.beginPath();for(let i=-8;i<9;i++)c.lineTo(i*26,14-j*26+(i%2?9:-9));c.stroke();}});
  const Q:V[]=[[-230,-560],[220,-570],[-100,-720],[120,-740],[0,-590],[-300,-690],[300,-700],[10,-860]];
  for(const [i,q] of Q.entries()){c.save();c.translate(q[0],q[1]);c.rotate(Math.sin(t*1.4+i)*.03);dbl(c,()=>c.arc(0,0,146,0,7),i%2?GREEN:'#3F9150',13);for(const [r,n] of [[118,17],[74,11],[34,6]] as V[])for(let k=0;k<n;k++){c.save();c.rotate(k*6.283/n+i);c.translate(0,-r);oval(c,0,0,14,25,INK);oval(c,0,0,10.5,21,k%2?LEAF:'#A9CF4E');line(c,[[0,16],[0,-16]],2.4,INK);c.restore();}flower(c,0,0,17,YEL,RED,6);c.restore();}
  if(fruit>0)for(let i=0;i<24*fruit;i++){const q=Q[i%8],a=i*2.4,sw=Math.sin(t*2+i)*4;jamun(c,q[0]+Math.cos(a)*88+sw,q[1]+Math.sin(a)*80+40,1.15,sw*.03);}c.restore();}
export type Mg={t:number,open?:number,look?:V,brow?:number,puff?:number,happy?:boolean,tear?:number,lady?:boolean,juice?:number,lid?:number,noLegs?:boolean,sad?:number};
const G1='#4E9A4B',G2='#357A3E';
/** head only, hinge of the jaw at 0,0, looks to the right, about 320 long */
export function magarHead(c:C2,o:Mg){const op=o.open??0,lk=o.look??[0,0],pf=o.puff??0,G=o.lady?'#6FA83A':G1;
  // inside of the mouth
  c.save();c.fillStyle='#8E1B2C';c.beginPath();c.moveTo(-10,-20);const ta=-op*.62;c.lineTo(Math.cos(ta)*292+Math.sin(ta)*0,Math.sin(ta)*292-12);c.lineTo(285,16);c.lineTo(-10,40);c.fill();
  if(op>.12){c.save();c.rotate(ta*.35);dbl(c,()=>{c.moveTo(10,14);c.quadraticCurveTo(120,-26*op-6,226,4);c.quadraticCurveTo(140,34,10,30);c.closePath();},o.juice?PURP:PINK,7);c.restore();}
  // lower jaw
  const tooth=(x:number,y:number,h:number)=>{c.fillStyle='#FFFDF2';c.strokeStyle=INK;c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(x-12,y);c.lineTo(x,y+h);c.lineTo(x+12,y);c.closePath();c.fill();c.stroke();};
  for(let i=0;i<8;i++)tooth(66+i*28,14,-26);
  const sg=(o.sad??0)*26;dbl(c,()=>{c.moveTo(-60,10);c.lineTo(20,14);c.quadraticCurveTo(160,10,292,6+sg);c.quadraticCurveTo(322,24+sg,290,46+sg);c.quadraticCurveTo(130,82+pf*50,-60,66);c.closePath();},'#D9C24A',11,()=>{for(let i=0;i<12;i++)line(c,[[-40+i*28,0],[-52+i*28,100]],3.4,INK);});
  // upper jaw
  c.save();c.rotate(ta);for(let i=0;i<8;i++)tooth(54+i*29,-10,27);
  dbl(c,()=>{c.moveTo(-70,-20);c.quadraticCurveTo(-50,-100,0,-108);c.quadraticCurveTo(70,-120,104,-70);c.quadraticCurveTo(190,-56,262,-74);c.quadraticCurveTo(318,-78,316,-38);c.quadraticCurveTo(312,-8,284,-10);c.quadraticCurveTo(140,-2+sg*.4,30,-6);c.lineTo(-30,16);c.closePath();},G,12,()=>{for(let j=0;j<4;j++)for(let i=0;i<15;i++){c.strokeStyle=j%2?YEL:INK;c.lineWidth=3.2;c.beginPath();c.arc(110+i*18+(j%2)*9,-66+j*19,9,0,Math.PI);c.stroke();}});
  oval(c,286,-58,11,7,INK);oval(c,286,-58,6,3,RED);
  if(pf>.02){dbl(c,()=>c.ellipse(84,-6,92*pf,62*pf,0,0,7),'#7DBB55',10,()=>{for(let i=0;i<7;i++)oval(c,30+i*18,-6+(i%2)*18,5,5,RED);});}
  // eye
  const b=((o.t+.4)%3.1)<.12;c.save();c.translate(34,-78);dbl(c,()=>c.ellipse(0,0,46,42,0,0,7),'#FFFDF2',11);if(o.happy||b){c.beginPath();c.ellipse(0,0,40,36,0,0,7);c.fillStyle=G;c.fill();c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.arc(0,o.happy?10:-6,22,o.happy?Math.PI+.3:.3,o.happy?-.3:Math.PI-.3);c.stroke();}
  else{oval(c,lk[0]*17,lk[1]*15,19,22,RED);oval(c,lk[0]*19,lk[1]*17,13,16,INK);oval(c,lk[0]*19+5,lk[1]*17-6,4.5,4.5,'#FFFFFF');const L=o.lid??0;if(L>0){c.save();c.beginPath();c.ellipse(0,0,41,37,0,0,7);c.clip();c.fillStyle=G2;const q=(o.sad??0)*20;c.beginPath();c.moveTo(-52,-50);c.lineTo(52,-50);c.lineTo(52,-38+46*L-q);c.lineTo(-52,-38+46*L+q);c.fill();line(c,[[-48,-38+46*L+q],[48,-38+46*L-q]],7);c.restore();}}
  const bw=o.brow??0;c.strokeStyle=INK;c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(-50,-30-bw*15);c.quadraticCurveTo(-4,-62,46,-34+bw*15);c.stroke();
  if(o.lady){for(let i=0;i<3;i++)line(c,[[30+i*7,-22+i*8],[50+i*9,-34+i*10]],5);flower(c,-52,-30,34,PINK,YEL,8);oval(c,72,-18,8,8,RED);}
  if(o.tear){const u=o.tear;dbl(c,()=>{const Y=44+u*66;c.moveTo(8,Y-30);c.quadraticCurveTo(-14,Y+4,8,Y+12);c.quadraticCurveTo(30,Y+4,8,Y-30);c.closePath();},'#9AD4F2',6);}
  c.restore();
  if(o.juice)for(const [X,Y] of [[150,8],[206,30],[250,14],[110,38]])oval(c,X,Y,10,7,PURP);c.restore();c.restore();}
/** where the rider sits, in the crocodile's own units */
export const SEAT:V=[-60,-104];
/** the crocodile from the side, looking right; water line about y=30. 480 units to the left, 480 to the right */
export function magar(c:C2,x:number,y:number,s:number,o:Mg&{rot?:number,face?:number}){const t=o.t,w=Math.sin(t*4);c.save();c.translate(x,y);c.scale(s*(o.face??1),s);c.rotate(o.rot??0);
  if(!o.noLegs)for(const [X,k] of [[-230,0],[70,1.6]] as V[]){const a=Math.sin(t*6+k)*26;limb(c,[X,36],[X-30+a,104],14,38,G2,3);for(let i=-1;i<2;i++)line(c,[[X-30+a,108],[X-12+a+i*16,128]],8);}
  const top=(u:number):V=>{const A:V=[-250,-60],B:V=[-100,-150],C:V=[130,-92];return [(1-u)*(1-u)*A[0]+2*u*(1-u)*B[0]+u*u*C[0],(1-u)*(1-u)*A[1]+2*u*(1-u)*B[1]+u*u*C[1]];};
  for(let i=0;i<9;i++){const p=top(i/9);dbl(c,()=>{c.moveTo(p[0]-20,p[1]+12);c.lineTo(p[0]-2,p[1]-28);c.lineTo(p[0]+22,p[1]+8);c.closePath();},i%2?RED:YEL,7);}
  dbl(c,()=>{c.moveTo(-500,-96+w*16);c.quadraticCurveTo(-400,-10+w*8,-250,-60);c.quadraticCurveTo(-100,-150,130,-92);c.lineTo(150,66);c.quadraticCurveTo(-60,112,-250,62);c.quadraticCurveTo(-430,50,-500,-96+w*16);c.closePath();},G1,14,()=>{for(let j=0;j<8;j++)for(let i=0;i<24;i++){const X=-480+i*30+(j%2)*15,Y=-120+j*26;c.strokeStyle=j%3===1?YEL:INK;c.lineWidth=4;c.beginPath();c.arc(X,Y,14,0,Math.PI);c.stroke();if(j%2)oval(c,X,Y+2,3,3,PAPER);}
    c.fillStyle='#D9C24A';c.beginPath();c.moveTo(-420,70);c.quadraticCurveTo(-100,20,160,40);c.lineTo(160,120);c.lineTo(-420,120);c.fill();c.strokeStyle=INK;c.lineWidth=4;c.stroke();for(let i=0;i<20;i++)line(c,[[-400+i*28,30],[-408+i*28,110]],3.2);});
  c.translate(150,0);c.rotate(Math.sin(t*2)*.025);magarHead(c,o);c.restore();}
export type Bn={t:number,L?:V,R?:V,look?:V,brow?:number,smile?:number,open?:number,tilt?:number,heart?:number,hole?:number,sweat?:number,happy?:boolean,wide?:number,legs?:boolean,tail?:number,shy?:number};
const FUR='#C4712E',FACE='#F6D5A6';
/** the monkey, sitting; seat at x,y, 300 tall. heart 0..1 glowing heart in the chest, hole 0..1 heart-shaped empty hole */
export function bandar(c:C2,x:number,y:number,s:number,o:Bn){const t=o.t,lk=o.look??[0,0],br=Math.sin(t*3)*2,sm=o.smile??1,op=o.open??0,wd=o.wide??0;c.save();c.translate(x,y);c.scale(s,s);
  const tw=Math.sin(t*2.4)*10;for(const [w,col] of [[31,INK],[25,PAPER],[21,INK],[17,FUR]] as [number,string][]){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(-34,-24);c.bezierCurveTo(-150,-10,-170+tw,-120,-120+tw,-160);c.bezierCurveTo(-80+tw,-190,-60+tw,-130,-104+tw,-128);c.stroke();}
  if(o.legs!==false)for(const d of [-1,1]){limb(c,[d*26,-26],[d*78,-6],d*-26,30,FUR,2);oval(c,d*92,-2,25,14,INK);oval(c,d*92,-2,20,10,FACE);}
  dbl(c,()=>{c.moveTo(-40,-150+br);c.quadraticCurveTo(-84,-50,-52,-8);c.quadraticCurveTo(0,14,52,-8);c.quadraticCurveTo(84,-50,40,-150+br);c.closePath();},FUR,12,()=>{hatch(c,-90,90,-160,10,13,-14,3.4,INK);dbl(c,()=>c.ellipse(0,-66,46,60,0,0,7),FACE,8);});
  const hx=0,hy=-78+br*.5;if(o.hole)dbl(c,()=>heartP(c,hx,hy,30*o.hole!),'#2B1030',8,()=>{for(let i=0;i<4;i++)oval(c,hx-14+i*9,hy-6+(i%2)*10,2,2,'#C9A2EA');});if(o.heart){c.save();c.globalAlpha=cl(o.heart*2);heart(c,hx,hy,28*Math.min(1,.5+o.heart*.5),t,o.heart);c.restore();}
  c.save();c.translate(0,-150);c.rotate(o.tilt??0);c.translate(0,150);const Y=-216+br;
  for(const d of [-1,1]){dbl(c,()=>c.arc(d*82,Y+4,29,0,7),FUR,10);oval(c,d*82,Y+4,15,15,PINK);line(c,[[d*82-5,Y-4],[d*82+5,Y+12]],3);}
  dbl(c,()=>c.ellipse(0,Y,80,76,0,0,7),FUR,12,()=>{for(let i=-9;i<10;i++)line(c,[[i*9,Y-80],[i*7,Y-40]],3.4,INK);});for(const d of [-1,0,1])line(c,[[d*8,Y-74],[d*16,Y-100]],8,INK);
  c.beginPath();c.moveTo(0,Y-30);c.bezierCurveTo(16,Y-62,74,Y-50,62,Y+2);c.bezierCurveTo(58,Y+40,40,Y+66,0,Y+66);c.bezierCurveTo(-40,Y+66,-58,Y+40,-62,Y+2);c.bezierCurveTo(-74,Y-50,-16,Y-62,0,Y-30);c.closePath();c.fillStyle=FACE;c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke();
  const b=((t+1)%3.4)<.12;for(const d of [-1,1]){const X=d*29,E=Y-8;if(o.happy||b){c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.arc(X,E+(o.happy?8:-4),15,o.happy?Math.PI+.2:.2,o.happy?-.2:Math.PI-.2);c.stroke();}
    else{oval(c,X,E,23+3*wd,25+5*wd,INK);oval(c,X,E,19+3*wd,21+5*wd,'#FFFDF2');oval(c,X+lk[0]*8,E+lk[1]*8,11-2*wd,13-2*wd,INK);oval(c,X+lk[0]*8+3,E+lk[1]*8-5,3.6,3.6,'#FFFFFF');}
    const bw=-(o.brow??0);line(c,[[X-d*17,Y-44-bw*9],[X+d*17,Y-44+bw*9]],7);oval(c,d*46,Y+24,11,7,'rgba(228,88,140,.55)');}
  oval(c,-7,Y+18,4,3,INK);oval(c,7,Y+18,4,3,INK);
  if(op>.1){oval(c,0,Y+42,17+6*op,5+19*op,INK);oval(c,0,Y+44,13+5*op,2+16*op,RED);}else{c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.moveTo(-24,Y+38-sm*4);c.quadraticCurveTo(0,Y+38+sm*20,24,Y+38-sm*4);c.stroke();}
  if(o.sweat){const u=o.sweat%1;dbl(c,()=>{const X=66,Q=Y-50+u*60;c.moveTo(X,Q-20);c.quadraticCurveTo(X-14,Q+4,X,Q+8);c.quadraticCurveTo(X+14,Q+4,X,Q-20);c.closePath();},'#9AD4F2',5);}
  c.restore();
  for(const [d,H] of [[-1,o.L??[-60,-40]],[1,o.R??[60,-40]]] as [number,V][]){limb(c,[d*42,-134+br],H,d*-22,28,FUR,4);oval(c,H[0],H[1],21,21,INK);oval(c,H[0],H[1],16,16,FACE);}
  c.restore();}
/** crocodile seen from above, bent along pts (head first), with the monkey left to the scene */
export function magarTop(c:C2,pts:V[],t:number){const n=pts.length,W=(u:number)=>u<.2?lerp(30,54,u/.2):u<.62?lerp(74,82,(u-.2)/.42):lerp(76,8,(u-.62)/.38);
  const side=(d:number)=>pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],q=Math.hypot(x,y)||1,w=W(i/(n-1));return [p[0]-y/q*w*d,p[1]+x/q*w*d] as V;});const A=side(1),B=side(-1);
  for(const [i,d] of [[Math.round(n*.3),1],[Math.round(n*.3),-1],[Math.round(n*.56),1],[Math.round(n*.56),-1]]){const S=d>0?A:B,p=pts[i],q=S[i],k=1.75+.2*Math.sin(t*9+i+d);limb(c,q,[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],10*d,34,G2,2);}
  dbl(c,()=>{A.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));[...B].reverse().forEach(q=>c.lineTo(q[0],q[1]));c.closePath();},G1,15,()=>{for(let i=2;i<n-1;i++){line(c,[A[i],pts[Math.max(0,i-1)],B[i]],4,i%2?INK:YEL);}});
  for(let i=4;i<n-2;i++)oval(c,pts[i][0],pts[i][1],8,8,i%2?RED:PAPER);const h=Math.round(n*.17);for(const S of [A,B]){const q=S[h],p=pts[h],X=lerp(p[0],q[0],.72),Y=lerp(p[1],q[1],.72);oval(c,X,Y,23,23,INK);oval(c,X,Y,18,18,'#FFFDF2');oval(c,X,Y,9,9,INK);const N=lerp(pts[0][0],S[0][0],.5),M=lerp(pts[0][1],S[0][1],.5);oval(c,N,M,6,6,INK);}}
export function lotus(c:C2,x:number,y:number,s:number,t:number){c.save();c.translate(x,y+Math.sin(t*2+x)*4);c.scale(s,s);dbl(c,()=>c.ellipse(0,20,92,20,0,0,7),GREEN,8);for(const a of [-1,1,-.55,.55,0]){c.save();c.rotate(a*.95);dbl(c,()=>{c.moveTo(0,16);c.quadraticCurveTo(-30,-30,0,-78);c.quadraticCurveTo(30,-30,0,16);c.closePath();},Math.abs(a)>.7?PINK:'#F49AB8',7);line(c,[[0,4],[0,-46]],3,RED);c.restore();}c.restore();}
/** flower border at the edge of the paper, always on top, does not move with the camera */
export function border(c:C2,t:number){c.save();c.fillStyle=RED;const W=40;c.fillRect(-540,-960,W,1920);c.fillRect(540-W,-960,W,1920);c.fillRect(-540,-960,1080,W+14);c.fillRect(-540,906,1080,60);
  for(const d of [-1,1]){for(let i=0;i<25;i++){const y=-920+i*78;flower(c,d*520,y,19,i%2?YEL:PAPER,i%2?RED:BLUE,7,t*.3*d+i);}line(c,[[d*499,-905],[d*499,905]],7);line(c,[[d*491,-898],[d*491,898]],3);}
  for(let i=0;i<14;i++)for(const y of [-934,934])flower(c,-507+i*78,y,20,i%2?PAPER:YEL,i%2?BLUE:RED,7,i);for(const y of [-1,1]){line(c,[[-499,y*905],[499,y*905]],7);line(c,[[-491,y*897],[491,y*897]],3);}c.restore();}
export function cloudBox(c:C2,x:number,y:number,a:number,b:number,k:number,f:P){if(k<=0)return;c.save();c.translate(x,y);c.scale(k,k);const p=()=>{for(let i=0;i<=60;i++){const q=i/60*6.283,r=1+.055*Math.abs(Math.sin(q*5));i?c.lineTo(Math.cos(q)*a*r,Math.sin(q)*b*r):c.moveTo(Math.cos(q)*a*r,Math.sin(q)*b*r);}c.closePath();};dbl(c,p,'#FFF8E6',13,f);c.restore();}
