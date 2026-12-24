import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,V=C.V as Record<string,number>,END=C.end as number,TAU=Math.PI*2,K=C.K,R=C.R,HOLE=C.HOLE,FS=C.FS;
type Ctx=CanvasRenderingContext2D;type P3=[number,number,number];
const I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,PINK='#FF9DB8',PD='#E5668C';
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const sm=(a:number,b:number,t:number)=>io((t-a)/(b-a));
// ---------- view: metres to pixels, seen from above at an angle. x right, y towards the viewer, z up
const S=1060,SE=.42,CE=.9075,CY=-300,ZR=-K/R,PH=-50*Math.PI/180;
const px=(p:P3):[number,number]=>[p[0]*S,CY+p[1]*S*SE-(p[2]-ZR)*S*CE];
const hz=(r:number)=>-K/r;
const HY=px([0,0,hz(HOLE)])[1],SLOT=268;
const rot=(p:P3):P3=>[p[0]*Math.cos(PH)-p[1]*Math.sin(PH),p[0]*Math.sin(PH)+p[1]*Math.cos(PH),p[2]];
/** simulated place at simulation time s */
const at=(A:number[],s:number):P3=>{const n=A.length/3,f=Math.max(0,Math.min(n-1.001,s*FS)),k=Math.floor(f),q=f-k;return rot([0,1,2].map(i=>lerp(A[3*k+i],A[3*k+3+i],q)) as P3);};
const nor=(p:P3):P3=>{const l=Math.hypot(...p)||1;return [p[0]/l,p[1]/l,p[2]/l];};
const cross=(a:P3,b:P3):P3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const upr=(p:P3):P3=>{const d=Math.max(HOLE,Math.hypot(p[0],p[1]));return nor([-K*p[0]/d**3,-K*p[1]/d**3,1]);};
const text=(c:Ctx,s:string,x:number,y:number,z:number,fill:string)=>{c.font=`${z}px Anton`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+z*.36);};
const tag=(c:Ctx,s:string,x:number,y:number,z:number,bg:string,ink:string,k:number,r=0,w0=0)=>{if(k<=0)return;c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.font=`${z}px Anton`;const w=Math.max(w0,c.measureText(s).width+z*.42);c.fillStyle=bg;c.fillRect(-w/2,-z*.66,w,z*1.32);text(c,s,0,0,z,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:Math.min(1.05,back((t-a)/.2))*(1-cl((t-b+.1)/.1));

// ---------- the shop
function shop(c:Ctx,t:number,night:number){
  const g=c.createLinearGradient(0,-960,0,700);g.addColorStop(0,'#07382F');g.addColorStop(.6,'#0E5C4A');g.addColorStop(1,'#137058');c.fillStyle=g;c.fillRect(-900,-1300,1800,2600);
  // shelves with toys, soft
  c.globalAlpha=.5;
  for(const [y,k0] of [[-330,0],[90,7],[470,14]] as number[][]){c.fillStyle='#052B24';c.fillRect(-900,y,1800,20);
    for(let i=0;i<9;i++){const x=-600+i*150+rnd(i,k0)*40,h=70+rnd(i,k0+1)*70,q=Math.floor(rnd(i,k0+2)*4);c.fillStyle=['#1D8A6C','#2C7A8C','#8A6A3A','#7C4660'][(i+k0)%4];c.beginPath();
      if(q===0)c.rect(x-38,y-76,76,76);else if(q===1)c.arc(x,y-44,44,0,TAU);else if(q===2){c.moveTo(x-46,y);c.lineTo(x,y-h);c.lineTo(x+46,y);}else{c.arc(x,y-34,34,0,TAU);c.arc(x,y-86,24,0,TAU);c.arc(x-20,y-106,9,0,TAU);c.arc(x+20,y-106,9,0,TAU);}
      c.fill();}}
  c.globalAlpha=1;
  const l=c.createRadialGradient(0,-60,60,0,-60,860);l.addColorStop(0,'rgba(255,226,150,.42)');l.addColorStop(.5,'rgba(255,214,130,.12)');l.addColorStop(1,'rgba(0,14,14,.55)');c.fillStyle=l;c.fillRect(-900,-1300,1800,2600);
  // counter
  c.fillStyle='#8A4B22';c.fillRect(-900,650,1800,700);c.fillStyle='#B56A33';c.fillRect(-900,650,1800,70);c.fillStyle='rgba(255,226,170,.35)';c.fillRect(-900,650,1800,8);c.fillStyle='rgba(60,25,8,.35)';c.beginPath();c.ellipse(0,690,270,26,0,0,TAU);c.fill();
  if(night>0){c.fillStyle=`rgba(4,8,40,${.62*night})`;c.fillRect(-900,-1300,1800,2600);}
}
// ---------- glass funnel
const RR=[.42,.36,.3,.245,.195,.155,.122,.096,.076,.061,.05];
function half(c:Ctx,r:number,z:number,front:boolean){const [x,y]=px([0,0,z]);c.beginPath();c.ellipse(x,y,r*S,r*S*SE,0,front?0:Math.PI,front?Math.PI:TAU);}
function edge(){const L:[number,number][]=[];for(let i=0;i<=40;i++){const r=lerp(.2545,HOLE,i/40),s=Math.min(1,SE/CE*r*r/K),a=Math.asin(s);L.push(px([r*Math.cos(a),r*Math.sin(a),hz(r)]));}return L;}
const ED=edge();
function glassBack(c:Ctx){
  const [,y]=px([0,0,ZR]);c.fillStyle='rgba(190,255,236,.10)';c.beginPath();c.ellipse(0,y,R*S,R*S*SE,0,0,TAU);c.fill();
  const g=c.createLinearGradient(-260,0,260,0);g.addColorStop(0,'rgba(220,255,246,.34)');g.addColorStop(.3,'rgba(190,255,236,.08)');g.addColorStop(.7,'rgba(190,255,236,.08)');g.addColorStop(1,'rgba(220,255,246,.30)');c.fillStyle=g;
  c.beginPath();ED.forEach(([x,q])=>c.lineTo(x,q));[...ED].reverse().forEach(([x,q])=>c.lineTo(-x,q));c.closePath();c.fill();
  c.strokeStyle='rgba(215,255,244,.42)';c.lineWidth=3;for(const r of RR){half(c,r,hz(r),false);c.stroke();}
  c.strokeStyle='rgba(215,255,244,.14)';for(let k=0;k<16;k++){const a=k*TAU/16;c.beginPath();for(let i=0;i<=30;i++){const r=lerp(R,HOLE,Math.pow(i/30,.6));c.lineTo(...px([r*Math.cos(a),r*Math.sin(a),hz(r)]));}c.stroke();}
}
function glassFront(c:Ctx){
  c.strokeStyle='rgba(225,255,247,.36)';c.lineWidth=3;for(const r of RR.slice(1)){half(c,r,hz(r),true);c.stroke();}
  c.lineCap='round';c.strokeStyle='rgba(240,255,251,.85)';c.lineWidth=5;for(const q of[-1,1]){c.beginPath();ED.slice(7).forEach(([x,y])=>c.lineTo(q*x,y));c.lineTo(q*HOLE*S,HY+34);c.stroke();}
  half(c,HOLE,hz(HOLE)-.036,true);c.stroke();
  const [,y]=px([0,0,ZR]);c.strokeStyle='rgba(240,255,251,.95)';c.lineWidth=9;c.beginPath();c.ellipse(0,y,R*S,R*S*SE,0,0,TAU);c.stroke();c.strokeStyle='rgba(120,220,200,.6)';c.lineWidth=3;c.beginPath();c.ellipse(0,y+8,R*S,R*S*SE,0,0,Math.PI);c.stroke();
  c.strokeStyle='#FFFFFF';c.lineWidth=11;c.beginPath();c.ellipse(0,y,R*S,R*S*SE,0,2.25,2.75);c.stroke();
}
// ---------- coin: a real disc in space. m = middle, T = where it rolls to, N = upright
function disc(c:Ctx,m:P3,T:P3,N:P3,roll:number){
  const B=nor(cross(T,N)),r=C.COIN,h=.0065,ring=(q:number,o:number)=>{c.beginPath();for(let i=0;i<=36;i++){const a=i/36*TAU,u=Math.cos(a)*q,v=Math.sin(a)*q;c.lineTo(...px([0,1,2].map(j=>m[j]+u*T[j]+v*N[j]+o*B[j]) as P3));}c.closePath();};
  const s=B[1]*CE+B[2]*SE>0?1:-1;c.lineJoin='round';
  c.strokeStyle=I;c.lineWidth=11;for(const o of[-h,0,h]){ring(r,o);c.stroke();}
  c.fillStyle='#C67A08';c.strokeStyle='#C67A08';c.lineWidth=3;for(let o=-h;o<=h;o+=h/3){ring(r,o);c.fill();c.stroke();}
  c.fillStyle='#FFD426';ring(r,s*h);c.fill();c.strokeStyle='#FFF3B0';c.lineWidth=2.5;c.stroke();c.strokeStyle='#D98E0C';c.lineWidth=3;ring(r*.72,s*h);c.stroke();
  c.fillStyle='#E79A10';c.beginPath();for(let i=0;i<10;i++){const a=roll+i*Math.PI/5,q=r*(i%2?.22:.52),u=Math.cos(a)*q,v=Math.sin(a)*q;c.lineTo(...px([0,1,2].map(j=>m[j]+u*T[j]+v*N[j]+s*h*B[j]) as P3));}c.closePath();c.fill();
}
/** coin of a simulated run at simulation time s, with a trail of len seconds. Returns its place on the screen */
function coin(c:Ctx,A:number[],s:number,len:number,air=1e9,flat=0):[number,number]{
  const p=at(A,s),q=at(A,s+.004),o=at(A,Math.max(0,s-.004)),n=Math.ceil(len*70);c.lineCap='round';
  for(let pass=0;pass<2;pass++)for(let i=n;i>0;i--){const a=s-len*i/n,b=s-len*(i-1)/n;if(b<=0)continue;const k=1-i/n;c.strokeStyle=pass?`rgba(255,240,150,${.9*k*k})`:`rgba(255,176,20,${.42*k})`;c.lineWidth=pass?3+9*k:10+24*k;c.beginPath();c.moveTo(...px(at(A,Math.max(0,a))));c.lineTo(...px(at(A,b)));c.stroke();}
  let T=nor([q[0]-o[0],q[1]-o[1],q[2]-o[2]]);if(!isFinite(T[0])||Math.hypot(q[0]-o[0],q[1]-o[1],q[2]-o[2])<1e-6)T=nor([-p[0],-p[1],-.2]);
  let N=upr(s>air?at(A,air):p);const d=T[0]*N[0]+T[1]*N[1]+T[2]*N[2];N=nor([N[0]-d*T[0],N[1]-d*T[1],N[2]-d*T[2]]);
  const m=[0,1,2].map(i=>p[i]+C.COIN*N[i]*(1-flat)) as P3;const M=px(m),g=c.createRadialGradient(M[0],M[1],10,M[0],M[1],78);g.addColorStop(0,'rgba(255,226,110,.75)');g.addColorStop(1,'rgba(255,210,60,0)');c.fillStyle=g;c.beginPath();c.arc(M[0],M[1],78,0,TAU);c.fill();disc(c,m,T,N,-s*22);return M;
}
const place=(A:number[],s:number):[number,number]=>px(at(A,s));
// ---------- brass pipe that shoots the coins, its mouth at the start place
function pipe(c:Ctx,sh:number,hid:number){if(hid>=1)return;const a=at(C.A,0),b=at(C.A,.01),T=nor([b[0]-a[0],b[1]-a[1],0]);const f=(q:number):[number,number]=>px([a[0]+T[0]*q,a[1]+T[1]*q,a[2]+C.COIN]);
  c.save();c.translate(sh+hid*420,-hid*160);const [x0,y0]=f(-.17),[x1,y1]=f(-.028);c.lineCap='butt';
  for(const [w,col] of [[74,I],[62,'#A86A17'],[40,'#E0A03A'],[14,'#FFE29A']] as [number,string][]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0-(w<20?14:0));c.lineTo(x1,y1-(w<20?14:0));c.stroke();}
  c.fillStyle='#5B3408';c.strokeStyle=I;c.lineWidth=7;c.beginPath();c.ellipse(x1,y1,17,39,Math.atan2(y1-y0,x1-x0),0,TAU);c.fill();c.stroke();c.strokeStyle='#FFD778';c.lineWidth=5;c.beginPath();c.ellipse(x1,y1,13,34,Math.atan2(y1-y0,x1-x0),0,TAU);c.stroke();
  c.fillStyle='#A86A17';c.strokeStyle=I;c.lineWidth=6;c.beginPath();c.arc(x0,y0,40,0,TAU);c.fill();c.stroke();c.fillStyle='#E0A03A';c.beginPath();c.arc(x0-6,y0-8,22,0,TAU);c.fill();c.restore();}
function claw(c:Ctx,x:number,y:number,o:number){c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
  for(const [w,col] of [[20,I],[10,'#C9D2E6']] as [number,string][]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(0,-900);c.lineTo(0,-62);c.stroke();}
  for(const q of[-1,1]){c.save();c.translate(0,-62);c.rotate(-q*o*.6);for(const [w,col] of [[22,I],[12,'#FF6B4A']] as [number,string][]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(q*56,18,q*40,62);c.lineTo(q*28,84);c.stroke();}c.restore();}
  c.fillStyle='#FF6B4A';c.strokeStyle=I;c.lineWidth=6;c.beginPath();c.arc(0,-66,24,0,TAU);c.fill();c.stroke();c.restore();}
// ---------- pig. mood: 0 wants, 1 happy, 2 surprised, 3 sad
function pig(c:Ctx,t:number,look:[number,number],mood:number,o:{gulp?:number;beard?:number;web?:number;tear?:number}={}){
  const u=o.gulp??9,hop=u<.4?Math.sin(Math.PI*u/.4)*46:0,sq=u<.12?1-.10*Math.sin(Math.PI*u/.12):u>.4&&u<.55?1-.07*Math.sin(Math.PI*(u-.4)/.15):1+.008*Math.sin(t*5);
  c.save();c.translate(0,655-hop);c.scale(2-sq,sq);c.translate(0,-655);c.lineJoin='round';c.lineCap='round';c.strokeStyle=I;
  for(const q of[-1,1]){c.fillStyle=PD;c.lineWidth=8;c.beginPath();c.roundRect(q*115-38,590,76,72,22);c.fill();c.stroke();}
  // ears
  for(const q of[-1,1]){const w=Math.sin(t*3+q)*3;c.fillStyle=PINK;c.lineWidth=8;c.beginPath();c.moveTo(q*105,318);c.quadraticCurveTo(q*150,250+w,q*212,262+w);c.quadraticCurveTo(q*222,330,q*176,372);c.closePath();c.fill();c.stroke();c.fillStyle=PD;c.beginPath();c.moveTo(q*138,324);c.quadraticCurveTo(q*160,286+w,q*194,286+w);c.quadraticCurveTo(q*196,326,q*172,352);c.closePath();c.fill();}
  const g=c.createRadialGradient(-70,360,20,0,460,260);g.addColorStop(0,'#FFD0DD');g.addColorStop(.5,PINK);g.addColorStop(1,'#EE7A9B');c.fillStyle=g;c.lineWidth=9;c.beginPath();c.ellipse(0,452,226,190,0,0,TAU);c.fill();c.stroke();
  c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-138,352,15,34,.75,0,TAU);c.fill();
  // slot
  c.fillStyle='#FFC2D2';c.lineWidth=6;c.beginPath();c.ellipse(0,SLOT+4,78,20,0,0,TAU);c.fill();c.stroke();c.fillStyle='#3A0F22';c.beginPath();c.ellipse(0,SLOT+3,56,10,0,0,TAU);c.fill();
  // cheeks
  c.fillStyle='rgba(255,70,110,.35)';for(const q of[-1,1]){c.beginPath();c.ellipse(q*150,478,36,24,0,0,TAU);c.fill();}
  // eyes
  for(const q of[-1,1]){const x=q*82,y=392;c.strokeStyle=I;
    if(mood===1){c.lineWidth=12;c.beginPath();c.arc(x,y+14,34,Math.PI*1.12,Math.PI*1.88);c.stroke();}
    else{const r=mood===2?56:50;c.fillStyle='#FFFFFF';c.lineWidth=7;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke();const dx=look[0]-x,dy=look[1]-y,l=Math.hypot(dx,dy)||1,m=(r-27)*Math.min(1,l/160),X=x+dx/l*m,Y=y+dy/l*m;c.fillStyle=I;c.beginPath();c.arc(X,Y,mood===2?17:24,0,TAU);c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.arc(X-7,Y-8,8,0,TAU);c.fill();if(mood!==2){c.fillStyle=YE;c.beginPath();c.arc(X+8,Y+8,4.5,0,TAU);c.fill();}
      if(mood===3){c.fillStyle='#F58CAB';c.save();c.beginPath();c.arc(x,y,r-3,0,TAU);c.clip();c.beginPath();c.moveTo(x-70,y-70);c.lineTo(x+70,y-70);c.lineTo(x+70,y-(q>0?2:34));c.lineTo(x-70,y-(q>0?34:2));c.fill();c.lineWidth=7;c.stroke();c.restore();}}}
  // mouth
  if(mood===1){c.fillStyle='#7A1535';c.lineWidth=7;c.beginPath();c.moveTo(-52,536);c.quadraticCurveTo(0,548,52,536);c.quadraticCurveTo(40,598,0,598);c.quadraticCurveTo(-40,598,-52,536);c.fill();c.stroke();c.fillStyle='#FF6B86';c.beginPath();c.ellipse(0,584,24,11,0,0,TAU);c.fill();}
  else if(mood===3){c.lineWidth=10;c.beginPath();c.arc(0,588,38,Math.PI*1.18,Math.PI*1.82);c.stroke();}
  else{const h=mood===2?22:26+4*Math.sin(t*6);c.fillStyle='#7A1535';c.lineWidth=7;c.beginPath();c.ellipse(0,558,mood===2?20:40,h,0,0,TAU);c.fill();c.stroke();if(mood===0){c.fillStyle='#FF6B86';c.beginPath();c.ellipse(0,558+h*.5,24,h*.42,0,0,TAU);c.fill();
    const d=(t*.55)%1;c.fillStyle='#BDEBFF';c.lineWidth=4;c.beginPath();c.moveTo(26,570);c.quadraticCurveTo(22,592+d*22,33,600+d*24);c.quadraticCurveTo(45,592+d*22,38,568);c.closePath();c.fill();c.stroke();}}
  // beard
  const b=o.beard??0;if(b>0){const L=lerp(20,150,b);c.fillStyle='#F6F4EC';c.strokeStyle='#B9B6AA';c.lineWidth=5;c.beginPath();c.moveTo(-128*b-30,505);for(let i=0;i<=10;i++){const q=i/10,x=lerp(-128*b-30,128*b+30,q),y=520+L*Math.sin(Math.PI*q)+(i%2?0:16*b)+Math.sin(t*4+i)*3;c.quadraticCurveTo(x-12,y+10,x,y);}c.lineTo(128*b+30,505);c.quadraticCurveTo(0,545,-128*b-30,505);c.fill();c.stroke();for(let i=1;i<8;i++){const q=i/8,x=lerp(-100*b,100*b,q);c.beginPath();c.moveTo(x*.8,530);c.quadraticCurveTo(x,530+L*.4*Math.sin(Math.PI*q),x*.92,522+L*.8*Math.sin(Math.PI*q));c.stroke();}
    for(const q of[-1,1]){c.fillStyle='#F6F4EC';c.lineWidth=5;c.beginPath();c.moveTo(q*4,508);c.quadraticCurveTo(q*60*b,500,q*(60+60*b),528+18*b);c.quadraticCurveTo(q*50*b,548,q*4,526);c.closePath();c.fill();c.stroke();c.lineWidth=15*b;c.strokeStyle='#F6F4EC';c.beginPath();c.moveTo(q*48,330);c.lineTo(q*116,326);c.stroke();c.strokeStyle='#B9B6AA';}}
  // snout
  c.fillStyle='#FF86A6';c.strokeStyle=I;c.lineWidth=8;c.beginPath();c.ellipse(0,480,72,46,0,0,TAU);c.fill();c.stroke();c.fillStyle='#7A1535';for(const q of[-1,1]){c.beginPath();c.ellipse(q*25,480,11,17,0,0,TAU);c.fill();}
  const w=o.web??0;if(w>0){c.globalAlpha=w;c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;const X=206,Y=268;for(let k=0;k<5;k++){const a=.6+k*.42;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(a)*112,Y+Math.sin(a)*112);c.stroke();}for(const r of[36,68,98]){c.beginPath();for(let k=0;k<5;k++){const a=.6+k*.42;if(k){const m=a-.21;c.quadraticCurveTo(X+Math.cos(m)*r*.84,Y+Math.sin(m)*r*.84,X+Math.cos(a)*r,Y+Math.sin(a)*r);}else c.moveTo(X+Math.cos(a)*r,Y+Math.sin(a)*r);}c.stroke();}c.globalAlpha=1;}
  const e=o.tear??0;if(e>0){const y=lerp(432,600,Math.pow(cl(e),1.6)),k=cl(e*5);c.fillStyle='#7FD4FF';c.strokeStyle=I;c.lineWidth=5;c.save();c.translate(-104,y);c.scale(k,k);c.beginPath();c.moveTo(0,-34);c.bezierCurveTo(10,-10,20,2,20,14);c.arc(0,14,20,0,Math.PI);c.bezierCurveTo(-20,2,-10,-10,0,-34);c.fill();c.stroke();c.restore();}
  c.restore();
  if(u<.9){const k=eo(u/.45);if(u<.45){c.globalAlpha=1-u/.45;c.strokeStyle='#FFF3B0';c.lineWidth=12*(1-u/.45)+2;c.beginPath();c.ellipse(0,SLOT,70+190*k,22+70*k,0,0,TAU);c.stroke();for(let i=0;i<10;i++){const a=-Math.PI*(.05+.9*i/9);c.strokeStyle=YE;c.lineWidth=7;c.beginPath();c.moveTo(Math.cos(a)*(90+70*k),SLOT+Math.sin(a)*(40+50*k));c.lineTo(Math.cos(a)*(110+120*k),SLOT+Math.sin(a)*(50+100*k));c.stroke();}}
    for(let i=0;i<5;i++){const a=rnd(i,5)*.5+i-2,y=SLOT-20-u*(170+90*rnd(i,6)),x=a*78+Math.sin(u*6+i)*14;c.globalAlpha=1-cl((u-.55)/.35);c.save();c.translate(x+(a<0?-60:60),y+70);c.scale(1.2,1.2);c.fillStyle='#FF4D6D';c.beginPath();c.moveTo(0,14);c.bezierCurveTo(-26,-6,-14,-26,0,-12);c.bezierCurveTo(14,-26,26,-6,0,14);c.fill();c.restore();}c.globalAlpha=1;}
}
const simA=(t:number)=>C.S0+C.W0*t-(C.W0-C.W1)*t*t/2/V.DA;
// the speed tag: first inside the circle, then (while the coin is at the back) it hops to a place outside the coin's way, right of the spout
const HOP=(()=>{let t=1.55;while(t<3){const p=at(C.A,simA(t));if(p[1]/Math.hypot(p[0],p[1])<-.86)return t;t+=.01;}return t;})();
const beside=(s:number):[number,number]=>{let r=0,z=0;for(let i=0;i<=40;i++){const p=at(C.A,Math.max(0,s-1.3*i/40));r=Math.max(r,Math.hypot(p[0],p[1]));z+=p[2]/41;}const now=at(C.A,s)[2];z=lerp(now,z,.5);const e=(r+.045)*S,k=e>129?e*SE*Math.sqrt(1-(129/e)**2):0;return [235,px([0,0,z])[1]+k+(e>129?66*cl((e-129)/40):0)];};
const drop=(c:Ctx,x:number,k:number)=>{c.save();c.beginPath();c.rect(-200,HY-60,400,SLOT-HY+62);c.clip();const y=lerp(HY-10,SLOT+34,k),X=x*(1-k);c.strokeStyle='rgba(255,200,60,.6)';c.lineWidth=22;c.beginPath();c.moveTo(x,HY-20);c.lineTo(X,y);c.stroke();c.fillStyle='#FFD426';c.strokeStyle=I;c.lineWidth=6;c.beginPath();c.ellipse(X,y,18,26,0,0,TAU);c.fill();c.stroke();c.restore();};
const DR=.07;
const DROPS=[V.DA,V.DB,...C.DROPS] as number[];
const START=place(C.A,0);
function space(c:Ctx,t:number){const g=c.createLinearGradient(0,-960,0,960);g.addColorStop(0,'#070A2B');g.addColorStop(1,'#1C1F63');c.fillStyle=g;c.fillRect(-900,-1300,1800,2600);for(let i=0;i<130;i++){const r=1.5+3*rnd(i,3);c.globalAlpha=.35+.6*Math.abs(Math.sin(t*1.6+i));c.fillStyle=i%7?'#FFFFFF':'#FFE9A8';c.beginPath();c.arc((rnd(i,1)-.5)*1080,(rnd(i,2)-.5)*1920,r,0,TAU);c.fill();}c.globalAlpha=1;}
const RD=.3,RY=px([0,0,hz(RD)])[1];
const ringP=(a:number):[number,number]=>[Math.cos(a)*RD*S,RY+Math.sin(a)*RD*S*SE];
const EA=V.D+1.3;
const angD=(t:number)=>PH+(t-V.D)*1.5/C.PD*TAU;
export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(I);
  const world=(c:Ctx,t:number)=>{
    const inE=sm(V.E-.05,V.E+.45,t)*(t<V.F?1:0);
    // time runs away
    const lap=t>=V.TL&&t<V.F?cl((t-V.TL)/.35):0,ph=(t-V.TL)*TAU*2.2,night=t>=V.TL&&t<V.E+.3?lap*(.5-.5*Math.cos(ph))*(1-inE):0;
    shop(c,t,night);
    if(inE>0){c.save();c.globalAlpha=inE;space(c,t);c.restore();c.globalAlpha=1;}
    let look:[number,number]=[0,-300],mood=0,gulp=9,beard=0,web=0,tear=0;
    for(const d of DROPS)if(t>=d+DR&&t<d+DR+1)gulp=t-d-DR;
    const G=1-inE;
    if(G>0){c.save();c.globalAlpha=Math.pow(cl(1-inE*2.2),2);glassBack(c);c.restore();}
    // the pig is behind the spout, in front of the back glass
    const coins:(()=>void)[]=[];let tg:null|[number,number,string]=null;
    if(t<V.B){const s=simA(t);if(t<V.DA){const p=at(C.A,s),r=Math.hypot(p[0],p[1]),a=Math.atan2(p[1],p[0]);look=px(p);if(r<.16)look=[Math.cos(t*30)*200,280+Math.sin(t*30)*200].map((v,i)=>lerp(look[i],v,cl((.16-r)/.06))) as [number,number];coins.push(()=>coin(c,C.A,s,.62));
        const L=C.LAPS as number[];let n=0;while(n<L.length&&L[n]<=s)n++;const h=io((t-HOP)/.16),B=beside(s);tg=[lerp(look[0]-Math.cos(a)*182,B[0],h),lerp(px(p)[1]-22-Math.sin(a)*114,B[1],h),(C.MEAN[Math.min(n,19)] as number).toFixed(1)+' KM/H'];
      }else{const k=(t-V.DA)/DR;if(k<1)coins.push(()=>drop(c,0,k));mood=1;look=[260,-600];}
      if(t>V.B-.25)mood=0;}
    else if(t<V.C){const s=(t-V.LB)*C.RB,p=place(C.B,0);look=[p[0],p[1]-40];if(s<=0)coins.push(()=>{});else if(t<V.DB){look=place(C.B,s);mood=2;}else{mood=1;const k=(t-V.DB)/DR;if(k<1){const x=place(C.B,9)[0];coins.push(()=>drop(c,x,k));}}
      if(t>V.C-.15)mood=0;}
    else if(t<V.D){const s=(t-V.LC)*C.RC;look=START;if(s>0){look=place(C.C,Math.min(s,.62));mood=t<V.LC+.75?2:3;if(s<1)coins.push(()=>{coin(c,C.C,s,.2,C.TC);});tear=t>V.LC+.95?(t-V.LC-.95)/.85:0;}}
    else if(t<V.F){const a=angD(t);look=ringP(a);if(t>V.TL)look=ringP(PH+(EA-V.D)*1.5/C.PD*TAU+(t-V.TL)*9);beard=t>V.TL+.3?eo((t-V.TL-.3)/1.6):0;web=cl((t-V.TL-1.1)/.4)*(1-inE);
      if(t<V.TL+.35&&t>V.LD-.35)coins.push(()=>{c.globalAlpha=1-lap;const s=Math.max(0,t-V.D);const D:number[]=C.CIRC;const m=coin(c,D,s*1.5,.62);const u=pop(t,V.D+1.05);if(u>0){const a=angD(t),dx=-Math.sin(a),dy=Math.cos(a)*SE,l=Math.hypot(dx,dy),x=dx/l,y=dy/l,L=(60+110*l)*u;c.lineCap='round';c.lineJoin='round';for(const [w,col] of [[30,I],[16,OR]] as [number,string][]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(m[0]+x*42,m[1]+y*42);c.lineTo(m[0]+x*L,m[1]+y*L);c.moveTo(m[0]+x*(L-26)-y*26,m[1]+y*(L-26)+x*26);c.lineTo(m[0]+x*L,m[1]+y*L);c.lineTo(m[0]+x*(L-26)+y*26,m[1]+y*(L-26)-x*26);c.stroke();}}
        const b=(t-V.LD+.35)/.35;if(b<1){const q=ringP(angD(V.LD-.35));c.fillStyle='#FFFFFF';for(let i=0;i<8;i++){const a=i*TAU/8;c.globalAlpha=1-b;c.beginPath();c.arc(q[0]+Math.cos(a)*80*b,q[1]+Math.sin(a)*60*b,18*(1-b)+4,0,TAU);c.fill();}}c.globalAlpha=1;});
      if(t>=V.E)mood=0;}
    else{const w=(C.LATE as number[]).map((l,i)=>({i,s:(t-l)*C.RF})).filter(o=>o.s>0);
      const on=w.filter(o=>o.s<C.TA).sort((a,b)=>at(C.A,a.s)[1]-at(C.A,b.s)[1]);on.forEach(o=>coins.push(()=>coin(c,C.A,o.s,.55)));
      w.forEach(o=>{const k=(o.s-C.TA)/C.RF/DR;if(k>=0&&k<1)coins.push(()=>drop(c,0,k));});
      const nx=on.length?on.reduce((a,b)=>a.s>b.s?a:b):null;if(nx)look=place(C.A,nx.s);else look=START;
      if(gulp<.42)mood=1;}
    // ring of light and Moon
    const ringOn=t>=V.TL&&t<V.F?lap:0;
    const earth=(k:number)=>{c.save();c.translate(0,RY);const r=104*k;const g=c.createRadialGradient(-30,-35,8,0,0,r);g.addColorStop(0,'#7CC8FF');g.addColorStop(1,'#1D5FD0');c.shadowColor='#8FD3FF';c.shadowBlur=50;c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.shadowBlur=0;c.save();c.clip();c.fillStyle='#5CD07A';for(const [x,y,a,b,q] of [[-50,-20,38,22,.5],[30,20,44,26,-.4],[10,-70,34,14,.1],[-30,60,30,16,.3],[86,-30,22,34,0]] as number[][]){c.beginPath();c.ellipse(x*k,y*k,a*k,b*k,q,0,TAU);c.fill();}c.restore();c.strokeStyle=I;c.lineWidth=6;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.restore();};
    const ring=(a:number,b:number)=>{if(ringOn<=0)return;c.strokeStyle=`rgba(255,196,40,${.35*ringOn})`;c.lineWidth=40*(1-inE)+8;c.beginPath();c.ellipse(0,RY,RD*S,RD*S*SE,0,a,b);c.stroke();c.strokeStyle=`rgba(255,240,150,${.95*ringOn})`;c.lineWidth=lerp(14,6,inE);if(inE>.5)c.setLineDash([4,18]);c.lineCap='round';c.stroke();c.setLineDash([]);};
    const mA=PH+.3+(t-V.E)*1.25,MO=ringP(mA),moon=()=>{if(inE<=0)return;const k=inE,r=lerp(26,50,k);c.save();c.translate(...MO);c.shadowColor='#FFF6D0';c.shadowBlur=45;c.fillStyle='#FFD426';c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.shadowBlur=0;c.globalAlpha=k;c.fillStyle='#E9E6DA';c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.fillStyle='#BDB9AC';for(const [x,y,q] of [[-14,-14,11],[16,4,14],[-8,20,8],[14,-24,6]])c.beginPath(),c.arc(x,y,q,0,TAU),c.fill();c.globalAlpha=1;c.strokeStyle=I;c.lineWidth=5;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.restore();};
    if(inE>0){look=MO;ring(Math.PI,TAU);if(Math.sin(mA)<0)moon();earth(io(inE));}
    // pig, on the counter or on the little Earth
    c.save();if(inE>0){const k=lerp(1,.52,inE);c.translate(0,lerp(0,RY-92-655*.52,inE));c.scale(k,k);const l=look;look=[l[0]/k,(l[1]-lerp(0,RY-92-655*.52,inE))/k];}
    pig(c,t,look,mood,{gulp,beard:t<V.F?beard:0,web,tear});c.restore();
    if(inE>0){ring(0,Math.PI);if(Math.sin(mA)>=0)moon();}
    else{ring(0,TAU);const hid=t<V.B-.4?0:t<V.C?1-sm(V.C-.35,V.C+.1,t)*1:t<V.D-.2?0:t<V.F?sm(V.D-.2,V.D+.15,t):0;const hd=t>=V.B-.4&&t<V.C-.35?sm(V.B-.4,V.B-.1,t):hid;
      pipe(c,t>V.LC-.45&&t<V.LC?5*Math.sin(t*80):t>=V.LC&&t<V.LC+.15?-14*(1-(t-V.LC)/.15):0,hd);coins.forEach(f=>f());
      if(t>V.B-.6&&t<V.LB+.75){const p=place(C.B,0),y=p[1]-22-(1-sm(V.B-.6,V.B+.15,t))*620-sm(V.LB+.25,V.LB+.75,t)*620;const s=(t-V.LB)*C.RB;if(s<=0){c.save();c.translate(0,y-p[1]+22);coin(c,C.B,0,0);c.restore();}claw(c,p[0],y,eo((t-V.LB)/.12));}
      if(t>=V.LB&&t<V.DB)coin(c,C.B,(t-V.LB)*C.RB,.3,C.AIR[0]);
      if(t>=V.LC&&t<V.LC+.3){const u=(t-V.LC)/.3;c.globalAlpha=1-u;c.fillStyle='#FFFFFF';for(let i=0;i<7;i++){const a=.2+i*.35;c.beginPath();c.arc(START[0]+Math.cos(a)*90*u,START[1]+Math.sin(a)*70*u,20*(1-u)+4,0,TAU);c.fill();}c.globalAlpha=1;}
      glassFront(c);}
    if(inE>0&&G>0){c.save();c.globalAlpha=Math.pow(cl(1-inE*2.2),2);glassFront(c);c.restore();c.globalAlpha=1;}
    if(tg)tag(c,tg[2],tg[0],tg[1],58,CR,I,1,0,212);
  };
  const cam=(c:Ctx,t:number)=>{const z=1+.42*sm(4.0,6.4,t)*(1-sm(V.B-.55,V.B-.05,t));if(t<V.B&&z>1){c.translate(0,215);c.scale(z,z);c.translate(0,-215);}
    if(t>V.E-.05&&t<V.F){const k=sm(V.E,V.E+.6,t);c.translate(0,lerp(0,455,k));c.scale(lerp(1,1.34,k),lerp(1,1.34,k));}};
  const words=(c:Ctx,t:number)=>{
    const W=(x:string,l:number,z:number,bg:string,ink:string,a:number,b:number,q=-.012)=>tag(c,x,0,l?-584:-700,z,bg,ink,a<=0&&t<b-.1?1:pop(t,a,b),l?-q:q);
    W('HE WANTS THAT COIN.',0,94,YE,I,0,1.9);W("WHY WON'T IT FALL?",1,94,CR,I,0,1.9);
    W('THE GLASS RUBS IT',0,94,YE,I,1.95,4.05);W('NOW WATCH ITS SPEED',1,86,CR,I,2.35,4.05);
    W('LOWER = FASTER',0,104,OR,CR,4.12,V.DA);
    W('FINALLY!',0,104,YE,I,V.DA+.08,V.B-.05);W('20 LAPS',1,94,CR,I,V.DA+.3,V.B-.05);
    W('WHAT IF NOBODY',0,94,YE,I,V.B+.02,V.DB);W('PUSHES IT?',1,94,CR,I,V.B+.12,V.DB);
    W('0 LAPS.',0,104,OR,CR,V.DB+.06,V.C-.05);W('NO SIDEWAYS SPEED',1,90,CR,I,V.DB+.28,V.C-.05);
    W('NOW A BIG PUSH',0,98,YE,I,V.C+.02,V.LC+.32);W('TOO MUCH.',0,104,OR,CR,V.LC+.36,V.D-.05);W('BYE COIN',1,94,CR,I,V.LC+.7,V.D-.05);
    W('RIGHT PUSH, NO RUBBING',0,86,YE,I,V.D+.02,V.D+1.08);W('SIDEWAYS SPEED',0,98,YE,I,V.D+1.1,V.TL+1.1);W('KEEPS IT UP',1,98,CR,I,V.D+1.3,V.TL+1.1);
    W('3 WEEKS LATER:',0,98,YE,I,V.TL+1.15,V.E+.05);W('STILL UP THERE',1,94,CR,I,V.TL+1.35,V.E+.05);
    W("THAT'S WHY THE MOON",0,94,YE,I,V.E+.12,V.F-.1);W("DOESN'T FALL ON US",1,94,CR,I,V.E+.4,V.F-.1);
    W('OK, ALL AT ONCE!',0,104,OR,CR,V.F+.02,V.F+1.95);W('HOW MANY COINS',0,98,YE,I,V.F+2,END+1);W('DID HE GET IN ALL?',1,94,CR,I,V.F+2.15,END+1);
    if(t>=V.LD&&t<V.E+.2){const p=cl((t-V.TL)/1.5),n=t<V.TL?1:Math.min(1e6,Math.pow(10,6*p)),m=n>=1e6?1e6:Math.max(1,Math.floor(n));tag(c,m===1?'LAP 1':m.toLocaleString('en-US')+' LAPS',0,-25,m>=1e6?84:76,I,YE,pop(t,V.LD,V.E+.2)*(m>=1e6?1+.06*Math.sin(cl((t-V.TL-1.5)/.25)*Math.PI):1));}
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();
    c.save();cam(c,t);world(c,t);c.restore();
    const w=Math.abs(t-V.F);if(w<.12){c.fillStyle=`rgba(255,243,220,${1-w/.12})`;c.fillRect(-540,-960,1080,1920);}
    words(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
