import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,V=C.V as Record<string,number>,END=C.end as number,TAU=Math.PI*2,PI=Math.PI,S=C.shots as Record<string,{s:number,fr:number[][]}>;
type Ctx=CanvasRenderingContext2D;type P2=[number,number];
const I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,GR='#2FA84F',RG=310,PX=C.PX as number,MUZ=C.MUZ as number,HIT=C.HIT as number,TOP=RG+86;
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const sm=(a:number,b:number,t:number)=>io((t-a)/(b-a));
const rd=(d:number)=>d*PI/180;
const text=(c:Ctx,s:string,x:number,y:number,z:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${z}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+z*.36);};
const tag=(c:Ctx,s:string,x:number,y:number,z:number,bg:string,ink:string,k:number,r=0)=>{if(k<=0)return;c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width+z*.42;c.fillStyle=bg;c.fillRect(-w/2,-z*.66,w,z*1.32);text(c,s,0,0,z,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:Math.min(1.05,back((t-a)/.2))*(1-cl((t-b+.1)/.1));
const sh=(c:Ctx,fill:string|CanvasGradient,lw=6)=>{c.fillStyle=fill;c.fill();if(lw){c.strokeStyle=I;c.lineWidth=lw;c.lineJoin='round';c.stroke();}};
const el=(c:Ctx,x:number,y:number,a:number,b:number,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);};
const pol=(deg:number,r:number):P2=>[r*Math.sin(rd(deg)),-r*Math.cos(rd(deg))];      // deg from the top of the mountain, r in pixels
const place=(a:number,km:number):P2=>pol(a+MUZ,km*PX);
/** place of a shot at film time t: [degrees, km, seconds of flight] */
const now=(k:string,t:number)=>{const q=S[k],u=Math.max(0,Math.min(q.fr.length-1.0001,(t-q.s)*30)),i=Math.floor(u),f=u-i,a=q.fr[i],b=q.fr[i+1];return a.map((x,j)=>x+(b[j]-x)*f);};
const over=(k:string)=>S[k].s+(S[k].fr.length-1)/30;
const conic=(e:number,a:number)=>C.R0*(1+e)/(1+e*Math.cos(rd(a)));

// ---------- camera
type Cam={x:number,y:number,z:number};
const mix=(a:Cam,b:Cam,k:number):Cam=>({x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),z:Math.exp(lerp(Math.log(a.z),Math.log(b.z),k))});
const BASE:Cam={x:0,y:150,z:1.1},NEAR:Cam={x:20,y:900,z:2.2},FAR:Cam={x:80,y:-335,z:.25};
function camera(t:number):Cam{
  let c=BASE;const go=(to:Cam,a:number,b:number,d1=.28,d2=.35)=>{const k=sm(a,a+d1,t)*(1-sm(b,b+d2,t));if(k>0)c=mix(c,to,k);};
  go(NEAR,V.A+.05,V.B-.1);go(NEAR,V.D2+.05,V.E+.2);go(NEAR,V.F+.02,V.F+.45,.2,.2);go(NEAR,V.F2+.05,V.G+.35);
  go(FAR,S.F.s+.05,V.F2-.45,.75,.45);go(FAR,S.G.s+.05,V.H-.2,.75,.5);return c;}

// ---------- the world
function sky(c:Ctx,t:number,n:number){
  c.fillStyle='#FFC933';c.fillRect(-540,-960,1080,1920);
  ['#FFD45C','#FFDE82','#FFE8A8'].forEach((q,i)=>{el(c,0,150,820-i*150+Math.sin(t*1.1+i)*10,820-i*150+Math.cos(t*1.1+i)*10);c.fillStyle=q;c.fill();});
  for(let i=0;i<5;i++){const x=((rnd(i,3)*1300+t*(12+9*i))%1300)-650,y=[-330,-470,690,790,-150][i],s=.7+.5*rnd(i,5);c.fillStyle='rgba(255,255,255,.75)';for(const [dx,dy,r] of [[0,0,44],[46,8,34],[-46,10,32],[12,-22,34]]){el(c,x+dx*s,y+dy*s,r*s,r*s*.8);c.fill();}}
  if(n>0){c.save();c.globalAlpha=n;const g=c.createLinearGradient(0,-960,0,960);g.addColorStop(0,'#0E1440');g.addColorStop(1,'#2A2163');c.fillStyle=g;c.fillRect(-540,-960,1080,1920);
    for(let i=0;i<110;i++){const a=.35+.65*Math.abs(Math.sin(t*1.6+i));c.fillStyle=`rgba(255,240,205,${a})`;el(c,(rnd(i,1)-.5)*1080,(rnd(i,2)-.5)*1920,1.5+3*rnd(i,4),1.5+3*rnd(i,4));c.fill();}c.restore();}
}
const LAND:number[][][]=[[[-150,-215],[-60,-275],[30,-250],[60,-160],[-10,-90],[-30,-10],[-90,-50],[-170,-120]],[[120,-200],[235,-160],[285,-40],[250,60],[190,20],[150,-60],[95,-110]],[[-230,40],[-120,20],[-60,90],[-90,190],[-160,240],[-235,170]],[[40,120],[140,110],[190,190],[120,270],[30,255],[-10,190]]];
function planet(c:Ctx,t:number){
  el(c,0,0,RG,RG);const g=c.createRadialGradient(-90,-120,40,0,0,RG);g.addColorStop(0,'#4FC3F7');g.addColorStop(1,'#1670D8');sh(c,g,0);
  c.save();el(c,0,0,RG,RG);c.clip();
  for(const p of LAND){for(const [d,f] of [[9,'rgba(8,40,110,.35)'],[0,'#56C271']] as [number,string][]){c.beginPath();const n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!i)c.moveTo((p[n-1][0]+a[0])/2+d,(p[n-1][1]+a[1])/2+d);c.quadraticCurveTo(a[0]+d,a[1]+d,m[0]+d,m[1]+d);}c.closePath();c.fillStyle=f;c.fill();}}
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=5;c.lineCap='round';for(let i=0;i<9;i++){const x=-230+rnd(i,11)*460,y=-230+rnd(i,12)*460+Math.sin(t*2+i)*4;c.beginPath();c.moveTo(x-16,y);c.quadraticCurveTo(x-8,y-8,x,y);c.quadraticCurveTo(x+8,y+8,x+16,y);c.stroke();}
  el(c,60,70,RG+30,RG+30);c.strokeStyle='rgba(8,30,100,.0)';const s=c.createRadialGradient(-70,-90,RG*.6,0,0,RG);s.addColorStop(0,'rgba(6,20,90,0)');s.addColorStop(1,'rgba(6,20,90,.38)');c.fillStyle=s;c.fillRect(-RG,-RG,2*RG,2*RG);c.restore();
  el(c,0,0,RG,RG);c.strokeStyle=I;c.lineWidth=7;c.stroke();
}
function mountain(c:Ctx){
  const Q=C.MT as number[][],M:P2[]=[];Q.forEach(([a,h],i)=>{M.push(pol(a,RG+h));const n=Q[i+1];if(n&&n[1]===h)for(let k=1;k<10;k++)M.push(pol(a+(n[0]-a)*k/10,RG+h));});c.beginPath();c.moveTo(...pol(-33,RG-14));M.forEach(p=>c.lineTo(...p));c.lineTo(...pol(33,RG-14));c.closePath();sh(c,'#9A6A4F',7);
  c.save();c.clip();c.fillStyle='rgba(60,25,20,.28)';c.beginPath();c.moveTo(20,-TOP-10);c.lineTo(60,-RG-40);c.lineTo(40,-RG+20);c.lineTo(240,-RG+40);c.lineTo(180,-TOP-10);c.fill();
  c.fillStyle='#FFFFFF';c.beginPath();c.moveTo(-190,-TOP-20);c.lineTo(190,-TOP-20);for(let i=0;i<=12;i++)c.lineTo(...pol(27-i*4.4,TOP-(i%2?14:38)));c.closePath();c.fill();c.restore();
}
function eye(c:Ctx,x:number,y:number,r:number,lx:number,ly:number,q=.5,lid=0,col='#FFF'){
  el(c,x,y,r,r*1.12);sh(c,'#FFF',3.5);const l=Math.hypot(lx,ly)||1,k=Math.min(1,l);el(c,x+lx/l*k*r*(1-q),y+ly/l*k*r*(1-q),q*r,q*r*1.1);sh(c,I,0);
  if(lid>0){c.save();el(c,x,y,r,r*1.12);c.clip();c.fillStyle=col;c.fillRect(x-r-4,y-r*1.12-4,2*r+8,2.24*r*lid+4);c.fillStyle=I;c.fillRect(x-r-4,y-r*1.12+2.24*r*lid-1,2*r+8,3.5);c.restore();}
}
type Pose='smug'|'look'|'shock'|'back'|'oh'|'flat'|'sly'|'chair'|'dazed'|'pillow'|'dance'|'scope';
/** head of the goat, middle of the head at 0,0, looks to the right */
function head(c:Ctx,t:number,p:Pose){
  const flip=p==='back'||p==='oh';c.save();if(flip)c.scale(-1,1);
  for(const [x,f] of [[-9,'#C98A3A'],[7,'#E7AE52']] as [number,string][]){c.beginPath();c.moveTo(x-8,-20);c.bezierCurveTo(x-12,-62,x-52,-60,x-48,-26);c.bezierCurveTo(x-38,-44,x-18,-42,x+9,-20);c.closePath();sh(c,f,4.5);}
  c.save();c.translate(-22,-4);c.rotate((p==='shock'||p==='dazed'?-.5:.35)+Math.sin(t*7)*.08);el(c,-15,3,19,9);sh(c,'#FFF7E6',4.5);el(c,-15,4,11,4);sh(c,'#FF9CB0',0);c.restore();
  c.beginPath();c.moveTo(18,26);c.quadraticCurveTo(26,46,14+Math.sin(t*6)*3,54);c.quadraticCurveTo(6,42,6,28);c.closePath();sh(c,'#FFF7E6',4.5);
  c.beginPath();c.moveTo(-24,-12);c.quadraticCurveTo(-18,-32,6,-31);c.quadraticCurveTo(24,-28,30,-8);c.quadraticCurveTo(52,-6,52,12);c.quadraticCurveTo(48,30,16,30);c.quadraticCurveTo(-22,28,-24,-12);c.closePath();sh(c,'#FFF7E6',5);
  el(c,45,3,4.5,3.5);sh(c,I,0);el(c,-6,14,8,5);sh(c,'rgba(255,110,120,.55)',0);
  c.strokeStyle=I;c.lineWidth=4.5;c.lineCap='round';c.beginPath();
  if(p==='shock'){el(c,34,20,7,8);sh(c,'#8A1F3A',4);}
  else if(p==='oh'){el(c,34,19,5,5.5);sh(c,'#8A1F3A',4);}
  else if(p==='dazed'){c.moveTo(18,19);c.quadraticCurveTo(24,13,30,19);c.quadraticCurveTo(36,25,43,17);c.stroke();}
  else if(p==='pillow'){c.moveTo(20,21);for(let i=1;i<5;i++)c.lineTo(20+i*6,i%2?16:22);c.stroke();}
  else if(p==='dance'){c.moveTo(16,14);c.quadraticCurveTo(30,36,45,14);c.closePath();sh(c,'#8A1F3A',4);}
  else{c.moveTo(22,20);c.quadraticCurveTo(36,24,44,12);c.stroke();}
  if(p==='chair'){c.beginPath();c.roundRect(-12,-20,24,18,6);c.roundRect(14,-20,20,17,6);sh(c,I,3);c.lineWidth=5;c.beginPath();c.moveTo(-14,-14);c.lineTo(34,-14);c.stroke();c.fillStyle='rgba(255,255,255,.6)';c.fillRect(-7,-16,6,5);c.fillRect(18,-16,5,5);}
  else if(p==='dazed'){for(const x of [2,24]){c.beginPath();for(let i=0;i<=26;i++){const a=i*.5+t*9,r=i*.42;const q:P2=[x+Math.cos(a)*r,-10+Math.sin(a)*r];i?c.lineTo(...q):c.moveTo(...q);}c.lineWidth=3;c.stroke();}}
  else if(p==='dance'){c.lineWidth=5;for(const x of [2,24]){c.beginPath();c.arc(x,-6,8,PI*1.1,PI*1.9);c.stroke();}}
  else if(p==='pillow'){c.lineWidth=5;for(const x of [2,24]){c.beginPath();c.moveTo(x-7,-15);c.lineTo(x+5,-9);c.lineTo(x-7,-4);c.stroke();}}
  else{const big=p==='shock'||p==='back'||p==='oh',L:P2=p==='flat'?[.2,-1]:p==='sly'?[-1,.35]:p==='oh'?[.9,.4]:[1,.1],lid=p==='smug'||p==='sly'?.36:0;
    eye(c,2,-11,big?14:11,L[0],L[1],big?.34:.5,lid,'#FFF7E6');eye(c,24,-12,big?13:10,L[0],L[1],big?.34:.5,lid,'#FFF7E6');
    if(p==='sly'||p==='smug'){c.lineWidth=5;c.beginPath();c.moveTo(-10,-28);c.lineTo(10,-24);c.moveTo(18,-25);c.lineTo(36,-30);c.stroke();}}
  c.restore();
}
/** goat stands on 0,0, looks to the right, its behind is at x = -32, 57 above the ground */
function goat(c:Ctx,t:number,p:Pose,o:{hop?:number,rot?:number,stuck?:number}={}){
  c.save();c.translate(0,-(o.hop??0));if(o.rot){c.translate(0,-50);c.rotate(o.rot);c.translate(0,50);}c.lineCap='round';
  if(p==='flat'||p==='sly'){
    for(const x of [-34,-14,26,40]){c.beginPath();c.roundRect(x-13,-9,28,9,4);sh(c,'#FFF7E6',4);}
    el(c,-4,-18,40,15);sh(c,'#FFFFFF',5);c.save();c.translate(42,-19);c.scale(.62,.45);head(c,t,p);c.restore();c.restore();return;}
  if(p==='chair'){
    c.strokeStyle='#8C4B22';c.lineWidth=7;c.beginPath();c.moveTo(-22,0);c.lineTo(20,-30);c.moveTo(24,0);c.lineTo(-20,-30);c.stroke();
    c.strokeStyle=I;c.lineWidth=17;c.beginPath();c.moveTo(-34,-88);c.lineTo(-18,-34);c.lineTo(44,-26);c.stroke();c.strokeStyle=OR;c.lineWidth=10;c.stroke();c.strokeStyle='#FFF';c.setLineDash([9,14]);c.lineCap='butt';c.stroke();c.setLineDash([]);c.lineCap='round';
    c.save();c.translate(2,-52);c.rotate(-.35);el(c,0,0,30,23);sh(c,'#FFFFFF',5);c.restore();
    for(const y of [-44,-36]){c.beginPath();c.moveTo(20,y);c.lineTo(62,y+4);c.strokeStyle=I;c.lineWidth=15;c.stroke();c.strokeStyle='#FFF7E6';c.lineWidth=8;c.stroke();el(c,64,y+3,5,8);sh(c,'#5A4636',3);}
    c.save();c.translate(-2,-96+Math.sin(t*3)*2);c.rotate(-.22);head(c,t,p);c.restore();c.restore();return;}
  const tr=p==='pillow'?Math.sin(t*70)*2.2:0,kick=p==='dance'?Math.sin(t*15)*14:0;c.translate(tr,0);
  [[-20,0],[-6,1],[28,1],[42,0]].forEach(([x,b],i)=>{const d=(i%2?1:-1)*kick;c.beginPath();c.moveTo(x,-38);c.lineTo(x+d*.6,-6-Math.max(0,d));c.strokeStyle=I;c.lineWidth=17;c.stroke();c.strokeStyle=b?'#E9DCC2':'#FFF7E6';c.lineWidth=9;c.stroke();c.beginPath();c.roundRect(x-8+d*.6,-9-Math.max(0,d),17,9,3);sh(c,'#5A4636',3);});
  c.save();c.translate(-30,-72);c.rotate(-.5+Math.sin(t*(p==='dance'?22:8))*.3);el(c,-7,-8,8,14,-.5);sh(c,'#FFFFFF',4.5);c.restore();
  c.beginPath();for(let i=0;i<=11;i++){const a=i*TAU/11,x=11+Math.cos(a)*38,y=-57+Math.sin(a)*23;if(!i)c.moveTo(x,y);else{const m=a-TAU/22;c.quadraticCurveTo(11+Math.cos(m)*52,-57+Math.sin(m)*34,x,y);}}c.closePath();sh(c,'#FFFFFF',5);
  if(o.stuck){melonHalf(c,-36,-60,23,PI/2+.2);}
  if(p==='pillow'){c.strokeStyle='#C0392B';c.lineWidth=5;c.beginPath();c.moveTo(-20,-86);c.quadraticCurveTo(6,-60,-14,-32);c.stroke();c.save();c.translate(-47,-58);c.rotate(.06);c.beginPath();c.moveTo(-17,-34);c.quadraticCurveTo(0,-26,17,-34);c.quadraticCurveTo(12,0,17,34);c.quadraticCurveTo(0,26,-17,34);c.quadraticCurveTo(-12,0,-17,-34);c.closePath();sh(c,'#FF9CC2',5);c.fillStyle='#FFF';for(const [x,y] of [[-5,-14],[6,2],[-4,16]]){el(c,x,y,3.5,3.5);c.fill();}c.restore();}
  c.save();c.translate(50,-104+Math.sin(t*(p==='dance'?15:4))*(p==='dance'?6:2));if(p==='dance')c.rotate(Math.sin(t*15)*.18);head(c,t,p);
  if(p==='scope'){c.save();c.translate(30,-12);c.rotate(-.08+Math.sin(t*2)*.05);c.beginPath();c.roundRect(-4,-9,28,18,4);sh(c,'#C98A3A',4);c.beginPath();c.roundRect(22,-12,28,24,4);sh(c,'#E7AE52',4);c.restore();}
  if(p==='dazed')for(let i=0;i<3;i++){const a=t*6+i*TAU/3;star(c,Math.cos(a)*46,-50+Math.sin(a)*12,10,YE);}
  c.restore();c.restore();
}
function star(c:Ctx,x:number,y:number,r:number,f:string,n=5,q=.45,lw=3){c.beginPath();for(let i=0;i<n*2;i++){const a=i*PI/n-PI/2,s=i%2?r*q:r;c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);}c.closePath();sh(c,f,lw);}
function melonHalf(c:Ctx,x:number,y:number,r:number,a:number){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.arc(0,0,r,0,PI);c.closePath();sh(c,'#1E8A3E',4);c.beginPath();c.arc(0,0,r-6,0,PI);c.closePath();sh(c,'#FF4D5E',0);c.fillStyle=I;for(const [u,v] of [[-8,5],[0,9],[8,5]]){el(c,u,v,1.8,3);c.fill();}c.restore();}
function melon(c:Ctx,x:number,y:number,r:number,a:number){c.save();c.translate(x,y);c.rotate(a);el(c,0,0,r,r);sh(c,'#4CC764',0);c.save();c.clip();c.strokeStyle='#17733A';c.lineWidth=r*.24;for(const k of [-.62,0,.62]){c.beginPath();for(let i=0;i<=8;i++)c.lineTo(r*(k+(i%2?.09:-.09)),-r+i*r/4);c.stroke();}c.restore();el(c,0,0,r,r);c.strokeStyle=I;c.lineWidth=r*.22;c.stroke();el(c,-r*.35,-r*.45,r*.2,r*.13,-.6);c.fillStyle='rgba(255,255,255,.8)';c.fill();c.restore();}
function station(c:Ctx,x:number,y:number,a:number,s:number,t:number){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  c.strokeStyle=I;c.lineWidth=8;c.beginPath();c.moveTo(-58,0);c.lineTo(58,0);c.stroke();
  for(const q of [-1,1]){c.beginPath();c.rect(q*50-20,-34,40,68);sh(c,'#2F6BFF',4.5);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2.5;c.beginPath();c.moveTo(q*50,-32);c.lineTo(q*50,32);for(const v of [-12,11]){c.moveTo(q*50-18,v);c.lineTo(q*50+18,v);}c.stroke();}
  c.beginPath();c.roundRect(-24,-25,48,50,14);sh(c,'#F2F5FF',5);el(c,0,-2,15,15);sh(c,'#8FE0FF',4);el(c,0,1,9,9);sh(c,'#FFD9B0',2.5);c.fillStyle=I;el(c,-3,0,1.5,2);c.fill();el(c,3.5,0,1.5,2);c.fill();c.strokeStyle=I;c.lineWidth=2;c.beginPath();c.arc(0,2,4,.3,PI-.3);c.stroke();c.save();c.translate(11,4);c.rotate(Math.sin(t*14)*.5);c.lineWidth=5;c.beginPath();c.moveTo(0,0);c.lineTo(5,-11);c.stroke();c.restore();c.restore();}
/** cannon: 0,0 is the muzzle, it points to the right */
function cannon(c:Ctx,rec:number,hot:number){c.save();c.translate(-rec,0);
  c.beginPath();c.moveTo(0,-18);c.lineTo(-52,-21);c.quadraticCurveTo(-74,-18,-74,0);c.quadraticCurveTo(-74,18,-52,21);c.lineTo(0,18);c.closePath();sh(c,hot>0?`rgb(${Math.round(lerp(226,255,hot))},${Math.round(lerp(58,130,hot))},60)`:'#E23A3F',5.5);c.beginPath();c.roundRect(-12,-23,14,46,5);sh(c,YE,5);c.beginPath();c.rect(-46,-20.5,8,41);sh(c,YE,3.5);
  el(c,-48,24,21,21);sh(c,'#8C4B22',5.5);el(c,-48,24,6,6);sh(c,YE,3);c.strokeStyle=I;c.lineWidth=3;for(let i=0;i<3;i++){const a=i*PI/3;c.beginPath();c.moveTo(-48+Math.cos(a)*6,24+Math.sin(a)*6);c.lineTo(-48+Math.cos(a)*18,24+Math.sin(a)*18);c.moveTo(-48-Math.cos(a)*6,24-Math.sin(a)*6);c.lineTo(-48-Math.cos(a)*18,24-Math.sin(a)*18);c.stroke();}c.restore();}
function barrel(c:Ctx,x:number,k:number,t:number){c.save();c.translate(x,0);c.rotate(Math.sin(t*40)*.09*k);const s=1+.25*k;c.scale(s,s);c.beginPath();c.moveTo(-13,-32);c.quadraticCurveTo(-20,-16,-13,0);c.lineTo(13,0);c.quadraticCurveTo(20,-16,13,-32);c.closePath();sh(c,'#A8683A',4.5);c.strokeStyle=I;c.lineWidth=3;c.beginPath();c.moveTo(-16,-24);c.lineTo(16,-24);c.moveTo(-16,-8);c.lineTo(16,-8);c.stroke();star(c,0,-16,8,OR,7,.5,0);c.restore();}
const stand=(c:Ctx,at:number,k:number,fn:()=>void)=>{c.save();c.rotate(rd(at+MUZ));c.translate(0,-RG);c.scale(k,k);fn();c.restore();};
function crab(c:Ctx,t:number,hat:number,m:number){const j=m*Math.sin(t*60)*2;c.translate(j,0);c.strokeStyle=I;c.lineWidth=5;c.lineCap='round';for(const q of [-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(q*18,-14);c.lineTo(q*(32+i*4),-14+i*3);c.lineTo(q*(36+i*3),0);c.stroke();}
  for(const q of [-1,1]){c.save();c.translate(q*32,-26);c.rotate(q*(.2+Math.sin(t*5+q)*.2));c.beginPath();c.arc(0,-6,11,-PI*.35,PI*1.35);c.lineTo(0,-8);c.closePath();sh(c,'#E8322F',4.5);c.restore();}
  el(c,0,-18,27,17);sh(c,'#FF4B3E',5);for(const q of [-1,1])eye(c,q*9,-30,8,0,-1,.45);c.strokeStyle=I;c.lineWidth=3.5;c.beginPath();if(hat>0)c.arc(0,-6,6,PI*1.15,PI*1.85);else c.arc(0,-16,7,.3,PI-.3);c.stroke();
  if(hat>0){c.save();c.translate(0,-35);c.scale(hat,hat);c.beginPath();c.arc(0,0,24,PI,0);c.closePath();sh(c,'#4CC764',4.5);c.strokeStyle='#17733A';c.lineWidth=5;for(const x of [-10,2,13]){c.beginPath();c.moveTo(x,-3);c.lineTo(x*.7,-18);c.stroke();}el(c,0,0,25,5);sh(c,'#FF4D5E',3.5);c.restore();}}
function penguin(c:Ctx,t:number,m:number,look:P2){c.translate(m*Math.sin(t*50)*1.6,0);for(const q of [-1,1]){el(c,q*10,-3,11,5);sh(c,'#FF9A2B',3.5);}
  c.beginPath();c.moveTo(-25,-6);c.bezierCurveTo(-32,-60,-20,-78,0,-78);c.bezierCurveTo(20,-78,32,-60,25,-6);c.closePath();sh(c,'#28336B',5);c.beginPath();c.moveTo(-16,-7);c.bezierCurveTo(-20,-44,-19,-62,0,-58);c.bezierCurveTo(19,-62,20,-44,16,-7);c.closePath();sh(c,'#FFFFFF',0);
  for(const q of [-1,1]){c.save();c.translate(q*24,-46);c.rotate(q*(m>0?-2.45+Math.sin(t*20)*.12:-.25+Math.sin(t*3)*.12));el(c,0,15,7,18);sh(c,'#28336B',4);c.restore();}
  for(const q of [-1,1])eye(c,q*8,-54,7.5,look[0],look[1],.5);c.beginPath();c.moveTo(-7,-45);c.lineTo(7,-45);c.lineTo(0,-36);c.closePath();sh(c,'#FF9A2B',3);}
function cat(c:Ctx,t:number){const b=1+.04*Math.sin(t*2.6);c.save();c.scale(1,b);c.beginPath();c.moveTo(-42,0);c.bezierCurveTo(-52,-44,20,-46,32,-14);c.lineTo(34,0);c.closePath();sh(c,'#FF9A3D',5);c.strokeStyle='#C9621A';c.lineWidth=5;c.lineCap='round';for(const x of [-26,-12,2]){c.beginPath();c.moveTo(x,-30);c.lineTo(x+3,-19);c.stroke();}
  c.strokeStyle=I;c.lineWidth=14;c.beginPath();c.moveTo(-40,-6);c.quadraticCurveTo(-20,2,2,-6);c.stroke();c.strokeStyle='#FF9A3D';c.lineWidth=7;c.stroke();c.restore();
  c.beginPath();c.moveTo(12,-24);c.lineTo(13,-39);c.lineTo(24,-32);c.lineTo(34,-32);c.lineTo(44,-39);c.lineTo(47,-22);c.quadraticCurveTo(50,-1,29,-1);c.quadraticCurveTo(10,-2,12,-24);c.closePath();sh(c,'#FF9A3D',4.5);c.strokeStyle=I;c.lineWidth=3.5;for(const x of [22,37]){c.beginPath();c.arc(x,-20,5,.2,PI-.2);c.stroke();}el(c,30,-13,3,2);sh(c,'#FF6B8A',0);}
function bonk(c:Ctx,x:number,y:number,u:number,seed:number,word=true){if(u<0||u>1.1)return;
  const k=eo(u/.18)*(1-cl((u-.55)/.2));if(k>0&&word){c.save();c.translate(x-46,y-54);c.rotate(-.2);c.scale(k,k);star(c,0,0,62,YE,11,.72,5);text(c,'BONK!',0,0,33,OR);c.restore();}
  for(let i=0;i<16;i++){const a=PI*.55+rnd(i,seed)*PI*1.1,v=90+150*rnd(i,seed+1),X=x+Math.cos(a)*v*u,Y=y-Math.abs(Math.sin(a))*v*u*.9+230*u*u,al=1-cl((u-.6)/.5);if(Y>0&&X>-104)continue;c.save();c.globalAlpha=al;c.translate(X,Y);c.rotate(u*8*(rnd(i,3)-.5));if(i%3){c.beginPath();c.moveTo(-8,5);c.lineTo(8,5);c.lineTo(0,-9);c.closePath();sh(c,'#FF4D5E',2.5);}else{el(c,0,0,2.5,4.5);sh(c,I,0);}c.restore();}}
function puff(c:Ctx,x:number,y:number,a:number,u:number){if(u<0||u>1)return;c.save();c.translate(x,y);c.rotate(a);for(let i=0;i<9;i++){const r=(9+15*rnd(i,41))*(.5+eo(u)*1.2),d=8+70*eo(u)*rnd(i,42);el(c,d,(rnd(i,43)-.5)*62*eo(u),r,r);c.fillStyle=`rgba(255,255,255,${.95*(1-u)})`;c.fill();}if(u<.25){star(c,20,0,42*(1-u*2),YE,8,.5,4);}c.restore();}

export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(I);
  const hits:[number,number][]=[[V.A,1],[V.D2,2],[V.F2,3]];
  const ducked=(t:number)=>Math.max(sm(V.E+.62,V.E+.95,t)*(1-sm(V.F-.05,V.F+.12,t)),0);
  const pose=(t:number):Pose=>t<V.A?'smug':t<V.A+.75?'shock':t<V.B-.15?'back':t<S.C.s-.1?'smug':t<S.D.s+.5?'smug':t<V.D2?'scope':t<V.D2+.42?'shock':t<V.E+.05?'oh':t<V.E+.75?'smug':t<C.laps[0]+.35?'flat':t<V.F?'sly':t<S.F.s+.75?'smug':t<V.F2?'chair':t<V.G+.1?'dazed':t<V.H-.25?'pillow':'smug';
  const you=(c:Ctx,t:number,z:number)=>{    // goat, cannon, barrel in the world
    const d=ducked(t);let rec=0,pf=-1;for(const k of ['B','C','D','E','F','G','H']){const u=t-S[k].s;if(u>=0&&u<.5){rec=26*Math.exp(-u*9);pf=u/.5;}}if(t<.6)pf=.12+t/.6;
    const [mx,my]=pol(MUZ,C.R0*PX),cn=(dy:number)=>{c.save();c.translate(mx,my+dy);c.rotate(rd(MUZ));const load=Math.max(...[V.F+.1,V.G+.1].map(a=>t>a&&t<a+.45?1:0));cannon(c,rec,load);c.restore();};
    if(d>0)cn(d*58);mountain(c);if(d<=0)cn(0);
    c.save();c.translate(0,-TOP);const bk=t>C.laps[0]+.3&&t<V.F+.4?1:0,ld=t>V.F&&t<V.F+.5?sm(V.F,V.F+.4,t):t>V.G+.05&&t<V.G+.55?sm(V.G+.05,V.G+.45,t):0;
    barrel(c,-82,bk*(.6+.4*Math.sin(t*9)),t);
    let hop=0,rot=0;for(const [a] of hits){const u=t-a;if(u>=0&&u<.5){hop=58*Math.sin(PI*u/.5);rot=.5*Math.sin(PI*u/.5);}}
    if(t>V.H-.25&&t<V.H+.5)hop=18*Math.abs(Math.sin((t-V.H)*9));
    goat(c,t,pose(t),{hop,rot,stuck:t>V.D2+.03&&t<V.E+.1?1:0});
    if(ld>0&&ld<1){c.save();c.translate(lerp(-82,70,ld),-30-110*Math.sin(PI*ld));c.rotate(ld*5);barrel(c,0,0,t);c.restore();}
    for(const [a,n] of hits)bonk(c,-48,-57,t-a,n*10,true);c.restore();
    if(pf>=0){puff(c,mx,my,rd(MUZ),pf);}
  };
  const path=(c:Ctx,e:number,a0:number,a1:number,z:number,mode:number)=>{   // mode 0 dotted old path, 1 glowing trail
    if(a1<=a0)return;const seg=(b0:number,b1:number)=>{c.beginPath();const n=Math.max(2,Math.ceil((b1-b0)/2));for(let i=0;i<=n;i++){const a=b0+(b1-b0)*i/n;c.lineTo(...place(a,conic(e,a)));}};
    c.lineCap='round';c.lineJoin='round';if(mode===0){seg(a0,a1);c.setLineDash([2/z,17/z]);c.strokeStyle=z<.6?'rgba(255,220,120,.85)':'rgba(11,15,46,.55)';c.lineWidth=7/z;c.stroke();c.setLineDash([]);return;}
    const N=18;for(let i=0;i<N;i++){const f=(i+1)/N;seg(lerp(a0,a1,i/N),lerp(a0,a1,f));c.lineCap='butt';c.strokeStyle=`rgba(255,80,50,${.35+.65*f})`;c.lineWidth=(9+15*f)/z;c.stroke();}
    seg(lerp(a0,a1,.7),a1);c.lineCap='round';c.strokeStyle='rgba(255,243,220,.9)';c.lineWidth=4/z;c.stroke();};
  const E=C.ec as Record<string,number>;
  const flights=(c:Ctx,t:number,z:number)=>{
    const mr=Math.max(26,15/z);
    // old paths
    if(t>over('B')&&t<V.E)path(c,E.B,2,S.B.fr[S.B.fr.length-1][0],z,0);if(t>over('C')&&t<V.E)path(c,E.C,2,S.C.fr[S.C.fr.length-1][0],z,0);
    if(t>S.G.s-.3&&t<V.H-.1)path(c,E.F,3,357,z,0);
    for(const k of ['A','B','C','D','E','F','G','H']){const q=S[k];if(t<q.s||t>over(k))continue;const [a,km]=now(k,t),e=k==='A'||k==='H'?E.D:k==='E'?E.D:E[k];
      if(k==='D'){          // the straight line without gravity, and how far the melon has fallen from it
        const [ux,uy]=[Math.cos(rd(MUZ)),Math.sin(rd(MUZ))],[mx,my]=pol(MUZ,C.R0*PX),v=6.5219*PX,sec=now(k,t)[2],al=1-sm(S.D.s+2.35,S.D.s+2.6,t);
        if(al>0){c.save();c.globalAlpha=al;const L=Math.min(sec,1130)*v;c.setLineDash([12,12]);c.strokeStyle=I;c.lineWidth=5;c.beginPath();c.moveTo(mx,my);c.lineTo(mx+ux*L,my+uy*L);c.stroke();c.setLineDash([]);
          for(let s=500;s<=1100;s+=290){if(sec<s)break;const g=eo((sec-s)/200),f=S.D.fr.reduce((b,x)=>Math.abs(x[2]-s)<Math.abs(b[2]-s)?x:b),[px,py]=place(f[0],f[1]),X=mx+ux*v*f[2],Y=my+uy*v*f[2],l=Math.hypot(px-X,py-Y),dx=(px-X)/l,dy=(py-Y)/l,h=Math.max(0,l*g-8),w=Math.min(13,l*.5);
            for(const [lw,co] of [[13,I],[7,'#FFFFFF']] as [number,string][]){c.strokeStyle=co;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(X,Y);c.lineTo(X+dx*h,Y+dy*h);c.moveTo(X+dx*h-dx*w-dy*w,Y+dy*h-dy*w+dx*w);c.lineTo(X+dx*h,Y+dy*h);c.lineTo(X+dx*h-dx*w+dy*w,Y+dy*h-dy*w-dx*w);c.stroke();}}c.restore();}}
      const from=k==='E'?Math.max(a>360?a-250:0,a-250):k==='A'?0:0;path(c,e,Math.max(from,0),a,z,1);
      if(k==='D'){const g=sm(S.D.s+1.75,S.D.s+2,t);if(g>0){c.save();c.globalAlpha=g;c.strokeStyle='#FFFFFF';c.lineWidth=13;c.lineCap='round';c.beginPath();c.arc(0,0,RG+2,rd(MUZ-90),rd(MUZ-90+a));c.stroke();c.restore();}
        const [x0,y0]=pol(a+MUZ,RG),[x1,y1]=place(a,km-430);c.strokeStyle=I;c.lineWidth=5;c.setLineDash([3,10]);c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.setLineDash([]);const [tx,ty]=pol(a+MUZ,178);tag(c,'3,000 KM UP',tx,ty,46,I,CR,pop(t,S.D.s+2.75,V.D2-.35));}
      melon(c,...place(a,km),mr,rd(a*3));
    }
    if(t>=V.S&&t<=over('S')){const [a,km]=now('S',t);path(c,E.D,Math.max(0,a-90),a,z,1);const [x,y]=place(a,km),u=(t-V.S)/.35;station(c,x,y,rd(a+MUZ),.95*Math.min(1,back(u)),t);if(u<1)for(let i=0;i<8;i++){const b=i*TAU/8;star(c,x+Math.cos(b)*(20+70*eo(u)),y+Math.sin(b)*(20+70*eo(u)),13*(1-u),'#FFFFFF',4,.35,2);}}
    // splash in the sea, and on the crab
    const u=(t-over('B'))/.7;if(u>=0&&u<1){const at=S.B.fr[S.B.fr.length-1][0];stand(c,at,1,()=>{for(let i=0;i<11;i++){const w=(rnd(i,51)-.5)*110*u,h=(70+90*rnd(i,52))*u-190*u*u;if(h<4)continue;el(c,w,-h,9*(1-u)+2,12*(1-u)+2);sh(c,'#BFEFFF',3);}});}
    stand(c,C.CRAB,1,()=>bonk(c,0,-46,t-over('C'),60,false));
  };
  const beasts=(c:Ctx,t:number)=>{const q=t-V.H,hl=(a:number)=>1+.32*Math.max(0,Math.sin(PI*cl((q-a)/.4)));
    const D=t>S.D.s&&t<V.D2?now('D',t)[0]:-99,near=D>105&&D<200;
    stand(c,C.CRAB,hl(.9),()=>crab(c,t,t>over('C')?Math.min(1,back((t-over('C'))/.2)):0,t>V.H?1:0));
    stand(c,C.PENG,hl(1.4),()=>penguin(c,t,t>V.H+1.4?1:0,near?[cl((150-D)/40+.5)*2-1,-1]:[.2,.3]));
    stand(c,C.CAT,hl(1.9),()=>cat(c,t));};
  const zzz=(c:Ctx,t:number,cam:Cam)=>{if(cam.z<.8)return;for(let i=0;i<3;i++){const u=(t*.45+i/3)%1,[x,y]=place(C.CAT-9,C.R+900);c.save();c.globalAlpha=Math.sin(PI*u);text(c,'Z',x-30*u-10,y-50*u,20+18*u,I);c.restore();}};
  const inset=(c:Ctx,t:number)=>{        // round window with the goat while the melon is far away
    const g=t<V.G,a=g?S.F.s+.75:S.G.s+.75,b=g?V.F2-.45:V.H-.2,k=back((t-a)/.25)*(1-cl((t-b)/.15));if(t<a||k<=0)return;const X=-20,Y=45,r=205;
    c.save();c.translate(X,Y);c.scale(k,k);el(c,0,0,r+9,r+9);sh(c,I,0);el(c,0,0,r,r);c.fillStyle='#8FD8F5';c.fill();c.save();el(c,0,0,r,r);c.clip();const n=g?.5-.5*Math.cos((t-a)*3.1):0;c.fillStyle=`rgba(20,24,80,${.75*n})`;c.fillRect(-r,-r,2*r,2*r);
    c.fillStyle='#FFFFFF';c.strokeStyle=I;c.lineWidth=7;c.beginPath();c.moveTo(-r,84);c.quadraticCurveTo(0,64,r,84);c.lineTo(r,r+20);c.lineTo(-r,r+20);c.closePath();c.fill();c.stroke();
    const u=t-a;let p:Pose,ro=0,ho=0;if(g)p=u<.5?'flat':u<1.05?'back':'chair';else{p=t<S.G.s+2.0?'pillow':'dance';if(p==='dance')ho=16*Math.abs(Math.sin(t*11));}
    c.translate(-16,80);c.scale(1.62,1.62);if(!g&&p==='dance'){const w=t-S.G.s-2.0;c.save();c.translate(-47-150*w,-58-200*w+260*w*w);c.rotate(-w*9);c.beginPath();c.roundRect(-17,-32,34,64,9);sh(c,'#FF9CC2',5);c.restore();}
    goat(c,t,p,{hop:ho,rot:ro});c.restore();el(c,0,0,r,r);c.strokeStyle=CR;c.lineWidth=9;c.stroke();c.restore();
    if(g){const h=Math.max(1,Math.floor(now('F',t)[2]/3600));tag(c,'HOUR '+h,X,Y+r+56,66,YE,I,k);}};
  const gauge=(c:Ctx,t:number)=>{const k=pop(t,V.H+.35);if(k<=0)return;c.save();c.translate(372,-366);c.scale(k,k);const R=92;c.beginPath();c.arc(0,0,R+14,PI,0);c.lineTo(R+14,26);c.lineTo(-R-14,26);c.closePath();sh(c,I,0);['#56C271','#A5D64A',YE,'#FF9A3D',OR].forEach((f,i)=>{c.beginPath();c.moveTo(0,0);c.arc(0,0,R,PI+i*PI/5,PI+(i+1)*PI/5);c.closePath();c.fillStyle=f;c.fill();});const a=-PI/2+Math.sin((t-V.H)*3.1-1.2)*1.35;c.strokeStyle=I;c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*72,Math.sin(a)*72);c.stroke();el(c,0,0,17,17);sh(c,CR,6);c.restore();};
  const words=(c:Ctx,t:number)=>{
    const W=(x:string,l:number,z:number,bg:string,ink:string,a:number,b:number,q=-.012)=>tag(c,x,0,l?-566:-682,z,bg,ink,a<=0&&t<b-.1?1:pop(t,a,b),l?-q:q);
    W('HE FIRES FORWARD.',0,104,I,CR,0,V.B-.05);W('IT HITS HIM FROM BEHIND.',1,88,OR,CR,0,V.B-.05);
    W('HOW?',0,112,I,CR,V.B,V.C-.03);W('START SLOW',1,92,OR,CR,V.B+.25,V.C-.03);
    W('FASTER = FARTHER',0,104,I,CR,V.C+.02,V.D-.05);
    W('IT FALLS THE WHOLE TIME',0,88,I,CR,V.D+.55,S.D.s+1.72);
    W('BUT THE GROUND',0,100,I,CR,S.D.s+1.75,V.D2-.05);W('CURVES AWAY',1,100,OR,CR,S.D.s+1.95,V.D2-.05);
    W('OH.',0,112,I,CR,V.D2+.42,V.E-.02);W('IT WAS ME.',1,100,OR,CR,V.D2+.75,V.E-.02);
    W('SO HE DUCKS',0,108,I,CR,V.E+.05,C.laps[0]-.05);
    W('NOW IT KEEPS FALLING',0,92,I,CR,C.laps[0]-.02,V.S-.03);W('AND KEEPS MISSING',1,92,OR,CR,C.laps[0]+.35,V.S-.03);
    W('SPACE STATIONS',0,100,I,CR,V.S+.02,V.F);W('FLY LIKE THIS',1,96,OR,CR,V.S+.18,V.F);
    W('MORE POWDER!',0,112,OR,CR,V.F+.03,S.F.s+1);W('IT SLOWS DOWN...',0,96,CR,I,S.F.s+1.1,S.F.s+2.5);W('...AND TURNS ROUND',0,96,OR,CR,S.F.s+2.55,V.F2-.05);
    W('1 DAY LATER',0,116,I,CR,V.F2+.02,V.G);
    W('EVEN MORE POWDER!',0,100,OR,CR,V.G+.03,S.G.s+.95);W('THIS ONE NEVER',0,100,CR,I,S.G.s+1.15,V.H-.05);W('COMES BACK',1,104,OR,CR,S.G.s+1.4,V.H-.05);
    W('WHO CAN HE NEVER HIT?',0,104,OR,CR,V.H+.05,END+1);W('CANNON STAYS LEVEL. ANY SPEED.',1,64,I,CR,V.H+.6,END+1);
    for(const [k,s,b] of [['B','3 KM/S',V.C],['C','5 KM/S',V.D-.1],['D','6.5 KM/S',V.D2],['F','8.7 KM/S',S.F.s+1],['G','9.5 KM/S',S.G.s+.95]] as [string,string,number][]){if(k==='F'||k==='G')W(s,1,96,CR,I,S[k].s-.05,b);else tag(c,s,372,-418,66,CR,I,pop(t,S[k].s-.05,b),.05);}
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();
    const cam=camera(t),n=cl((.75-cam.z)/.4);let sx=0,sy=0;for(const [a] of hits){const u=t-a;if(u>=0&&u<.35){const k=16*(1-u/.35);sx=k*Math.sin(u*90);sy=k*Math.cos(u*77);}}
    sky(c,t,n);c.save();c.translate(cam.x+sx,cam.y+sy);c.scale(cam.z,cam.z);
    planet(c,t);beasts(c,t);if(ducked(t)>0){you(c,t,cam.z);flights(c,t,cam.z);}else{flights(c,t,cam.z);you(c,t,cam.z);}zzz(c,t,cam);
    if(t>=S.E.s+.3&&t<V.S){const l=C.laps.findIndex((x:number)=>t<x),m=l<0?2:l+1,a=l>0?C.laps[l-1]:S.E.s+.3;tag(c,'LAP '+m,0,10,118,I,YE,pop(t,l<0?0:a),-.03);}
    if(t>V.H){([['CRAB',C.CRAB,.9,196,-70],['PENGUIN',C.PENG,1.4,196,0],['CAT',C.CAT,1.9,200,0]] as [string,number,number,number,number][]).forEach(([s,a,d,r,dx])=>{const [x,y]=pol(a+MUZ,r);tag(c,s,x+dx*.3,y,62,YE,I,pop(t,V.H+d),0);});}
    c.restore();inset(c,t);gauge(c,t);
    for(const [a,d] of [[V.D2,.1],[V.F2,.1]]){const w=(t-a)/d;if(w>=0&&w<1){c.fillStyle=`rgba(255,250,235,${.5*(1-w)})`;c.fillRect(-540,-960,1080,1920);}}
    words(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
