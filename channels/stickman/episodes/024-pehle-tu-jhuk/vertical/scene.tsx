import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {Pose,rig18,shake,tag,burst,dust,pop21,Face18,Act24,actor24,DUEL24,tails24,gun24,flag24,Flag24,wash24,uncle24,wear24,basket24,mohalla24,YEL24,BLU24} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end as number,PI=Math.PI,TAU=PI*2,I=COL.ink,G=600,S=1.65,X=560,HZ=-40;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);},raw=(t:number,a:number,b:number)=>cl((t-a)/(b-a)),seg=(t:number,a:number,b:number)=>io((t-a)/(b-a));
const out=(c:C2,f:string,w=8)=>{c.lineWidth=w*2;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const ps=(g:number)=>1.3*(g-HZ)/510;   // size of somebody who stands at ground line g
const HANG=q.HANG as V[],SLAP=q.SLAP as V[],KN=.5;
const bounce=(u:number)=>u<0?0:1+.8*Math.exp(-6*u)*Math.sin(20*u);
// ---------- how heavy the cord is, 0..~120
const W8=[8,8,13,10,18,7,92];
const load=(t:number)=>{let s=0;for(const [h,k] of HANG){const g=k===2||k===4?raw(t,18.75,18.8):0;s+=W8[k]*bounce(t-h)*(1-g);}
  const v=t-q.HEAVE;if(v>0)s*=lerp(1,.5,eo(v/.25))-.12*Math.exp(-5*v)*Math.sin(18*v);const w=t-q.SWEEP;if(w>0)s*=Math.max(0,1-w/.25);return s;};
const spring=(t:number)=>{const w=t-q.SWEEP-.25;return w>0?-26*Math.exp(-6*w)*Math.sin(20*w+.6):0;};
const trem=(t:number)=>t>q.NIGHT&&t<q.MORN?5:t>14.5&&t<q.NIGHT?2+load(t)*.05:t>19&&t<20.7?3:t>20.7&&t<21.5?.8:t>=21.5?4:t>13.4&&t<14?5:0;
// ---------- the two
const WIDE:Pose=[2,0,20,40,-22,-34,24,8,-26,-12],AIM:Pose=[-3,2,90,90,-34,-60,26,6,-28,-14],LEAN:Pose=[-24,14,90,90,-60,-100,44,14,-4,-34],KNEE:Pose=[-14,6,90,90,-50,-120,46,-18,-18,-52],
  mixP=(a:Pose,b:Pose,k:number)=>a.map((v,i)=>lerp(v,b[i],k));
const pull=(t:number,w:number)=>{const a=q.PULL[0],b=q.PULL[1],p=(h:number)=>seg(t,h-.1,h+.08)*(1-seg(t,h+.34,h+.5));return w?p(b)-.35*p(a):p(a)-.35*p(b);};
const lastSlap=(t:number)=>{let r=-1;for(const [h,w] of SLAP)if(t>=h-.12)r=w;return r;};
function faceOf(w:number,t:number):Face18{const F:Face18={look:[.95,0],turn:.75,mouth:'flat',brow:1};
  if(t<q.DRAW)return {...F,red:.12};
  if(t<q.PEEK)return {...F,shut:1,mouth:'clack',brow:0};
  if(t<q.PEEK+.2)return {...F,shut:w?[0,1]:[1,0],look:[.6,-.5],brow:0,mouth:'flat'};
  if(t<q.WAKE)return {...F,look:[.7,-.7],brow:0,mouth:'o'};
  if(t<q.SHAKE){const l=lastSlap(t),toMe=l>=0&&l!==w;return {...F,look:[toMe?.3:1,-.6],turn:toMe?.4:.95,brow:0,mouth:'o'};}
  if(t<q.JUMP)return {...F,look:[.8,-.6],turn:.85,brow:0,mouth:t>q.PAPER?'flat':'o'};
  if(t<q.TWANG)return {...F,look:[.8+Math.sin(t*24)*.2,-.3+Math.cos(t*24)*.4],brow:0,mouth:'clack'};
  if(t<q.PULL[0]-.1)return {...F,look:[.9,.1],brow:0,mouth:'o'};
  if(t<q.UP){const p=pull(t,w);return p>.3?{...F,mouth:'rage',red:.45}:{...F,mouth:'clack',look:[.9,.1],brow:0};}
  if(t<q.SAG)return F;
  if(t<q.CATCH)return w?{...F,brow:0,mouth:'tongue',look:[1,.5],big:1.08}:{...F,brow:0,mouth:'clack',look:[.8,.9],red:.35};
  if(t<14.5)return w?{...F,mouth:'flat',look:[1,-.3],brow:0}:{...F,mouth:'rage',red:.4};
  if(t<15)return {...F,look:[lerp(.95,.8,seg(t,14.55,14.8)),lerp(0,.8,seg(t,14.6,14.85))],brow:0,mouth:'flat'};
  if(t<q.HANG[6][0])return {...F,look:[.8,t<15.6?-.2:.4],brow:0,mouth:t<15.5?'o':'clack',red:raw(t,15.2,17)*.45};
  if(t<17.38)return {...F,look:[.7,.9],brow:0,mouth:'clack',red:.75,big:1.05};
  if(t<q.HEAVE)return {...F,mouth:'rage',red:.75};
  if(t<q.NIGHT)return {...F,mouth:'aaa',red:.7};
  if(t<q.MORN)return {...F,lid:.38,mouth:'flat',red:.15};
  if(t<q.LOOK)return {...F,lid:t<q.SWEEP?.45:0,mouth:t<q.SWEEP?'flat':'o',brow:0,look:!w&&t>q.PAT-.1?[.9,-.1]:[.7,.2]};
  if(t<q.COUNT[2]-.08)return {...F,lid:.42,brow:0,mouth:'soft',look:w?[.95,.1]:[.95,.1]};
  if(t<q.GLARE)return {...F,brow:0,mouth:'gulp',look:[1,.4],big:1.05};
  if(t<q.THUD)return {...F,lid:.36*seg(t,q.GLARE,q.GLARE+.3),brow:1,mouth:'flat'};
  if(t<q.US)return {...F,look:[t<22?.9:.8,t<22?.7:-.1],turn:.7,brow:0,mouth:'o',big:1+.08*seg(t,21.9,22.1)};
  return {look:[-.25,.1],turn:.05,mouth:'clack',big:1.1};}
function duel(w:number,t:number){const d=w?-1:1,x0=w?X:-X,L=t>=q.TWANG?load(t):0,tr=trem(t),p=t>=q.PULL[0]-.1?pull(t,w):0;
  let P=t<q.DRAW?WIDE:AIM;if(p>0)P=mixP(P,LEAN,p);const kn=cl(L/110);if(t>14.5)P=mixP(P,KNEE,kn);
  let x=x0-d*Math.max(0,p)*40+d*Math.max(0,-p)*50+Math.sin(t*57+w)*tr*.6,fy=70+L*.75+spring(t)+Math.sin(t*49+w*2)*tr;
  if(!w&&t>q.SAG)fy+=165*seg(t,q.SAG,q.SAG+.3)*(1-eo((t-q.CATCH)/.08))-60*Math.exp(-(Math.max(0,t-q.CATCH-.02))*6)*(t>q.CATCH+.02?1:0);
  for(const [h,s] of SLAP){const u=t-h;if(u>0&&u<.4&&s!==w)x-=d*10*Math.exp(-u*9);}
  if(t>q.JUMP&&t<q.TWANG)x+=Math.sin(t*41+w*2)*8*raw(t,q.JUMP,10.7);
  const a:Act24={x,y:G,s:S,dir:d,p:P,f:faceOf(w,t)};
  if(t<q.DRAW){const n=t>q.HANDS?1:.5;a.F=[x+d*112,338+Math.sin(t*19+w)*6*n];a.B=[x-d*128,330+Math.sin(t*13+w)*3];}
  else{const u=raw(t,q.DRAW,q.DRAW+.07);const rec=Math.max(0,1-(t-q.DRAW-.12)/.35)*(t>q.DRAW+.07?1:0);a.F=[lerp(x0+d*112,x+d*(172-rec*40),u),lerp(338,fy-rec*40,u)];a.bF=1;a.B=null;}
  if(!w&&t>q.LOOK+.05&&t<q.THUD+.06)a.B=[x+262+Math.sin(t*3)*2,lerp(250,-62,back((t-q.LOOK-.05)/.2))];
  if(w&&a.f.red)a.f.red*=.45;return a;}
const slope=(t:number)=>Math.atan2(sagY(t)*2.2,584);
const gunAt=(w:number,t:number)=>{const a=duel(w,t),d=w?-1:1,F=a.F!,s=1.15,r=t<q.TWANG?0:cl(slope(t))*.8;const rec=t>q.DRAW+.07&&t<q.DRAW+.5?-.35*Math.max(0,1-(t-q.DRAW-.12)/.35):0,e=r+rec;const mx=98*s,my=-14*s;
  return {F,r:e,s,d,M:[F[0]+d*(mx*Math.cos(e)-my*Math.sin(e)),F[1]+mx*Math.sin(e)+my*Math.cos(e)]};};
function sagY(t:number){return 10+load(t)*.95;}
/** cord from mouth to mouth: point at u 0..1 */
const cord=(t:number,u:number):V=>{const a=gunAt(0,t).M,b=gunAt(1,t).M,v=t-q.TWANG,vib=v>0?Math.exp(-v*5)*Math.sin(v*70)*34:0,p2=t>q.PULL[0]-.1&&t<q.UP?(pull(t,1)-pull(t,0))*34:0;let e=0;for(const [h,k,hu] of HANG){const z=t-h;if(z>0&&z<.6)e+=(1-Math.abs(u-hu))*9*Math.exp(-z*6)*Math.sin(z*34);}
  return [lerp(a[0],b[0],u)+p2*4*u*(1-u),lerp(a[1],b[1],u)+(sagY(t)+vib+e)*4*u*(1-u)];};
const tw=(c:C2,f:()=>void)=>{for(const [w,k] of [[17,I],[7,'#FFF3DC']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();f();c.stroke();}};
function bird(c:C2,t:number,flap:boolean){c.beginPath();c.ellipse(0,-46,42,32,0,0,TAU);out(c,COL.coral,7);c.beginPath();c.moveTo(-38,-54);c.lineTo(-66,-46);c.lineTo(-36,-40);c.closePath();out(c,COL.yellow,5);c.fillStyle='#FFFFFF';c.beginPath();c.arc(-18,-58,10,0,TAU);c.fill();c.fillStyle=I;c.beginPath();c.arc(-21,-58,5,0,TAU);c.fill();c.save();c.translate(12,-46);c.rotate(flap?Math.sin(t*50)*.9-.4:.2);c.beginPath();c.ellipse(10,0,27,14,0,0,TAU);out(c,'#C93A22',5);c.restore();}
function fighter24(c:C2,w:number,t:number){const a=duel(w,t),d=w?-1:1,g=gunAt(w,t);c.fillStyle='rgba(60,20,60,.32)';c.beginPath();c.ellipse(a.x-d*20,G+4,250,30,0,0,TAU);c.fill();
  const wind=t<4?.7:.4;
  const r=actor24(c,DUEL24[w],a,(c2,j)=>{tails24(w,t,wind)(c2,j);},(c2,j)=>{if(t<q.DRAW+.03){c2.save();c2.translate(j.hip[0]+34,j.hip[1]-6);c2.rotate(1.35);c2.scale(.8,.8);gun24(c2,w);c2.beginPath();c2.moveTo(20,-34);c2.lineTo(84,-34);c2.lineTo(84,8);c2.lineTo(20,8);c2.closePath();out(c2,'#8A4B1C',6);c2.restore();}});
  if(t>=q.DRAW+.03){c.save();c.translate(g.F[0],g.F[1]);c.scale(d,1);c.rotate(g.r);c.scale(g.s,g.s);gun24(c,w,Math.max(0,1-(t-q.DRAW)/.5));c.beginPath();c.arc(-4,6,25,0,TAU);out(c,w?BLU24:YEL24,8);c.restore();}
  const hd=r.to(r.j.hd) as V;
  if(!w&&a.B&&t>q.LOOK){let n=0;for(const h of q.COUNT)if(t>=h)n++;const B=a.B;c.save();c.translate(B[0],B[1]);for(const [lw,k] of [[46,I],[25,YEL24]] as [number,string][])for(let i=0;i<n;i++){const e=(i-(n-1)/2)*.4;const z=i===n-1?back((t-q.COUNT[i])/.12):1;c.strokeStyle=k;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.moveTo(Math.sin(e)*16,-14);c.lineTo(Math.sin(e)*(20+68*z),-14-68*z);c.stroke();}c.beginPath();c.arc(0,0,37,0,TAU);out(c,YEL24,10);c.restore();}
  if(!w&&t>q.PEG&&t<q.LOOK){c.save();c.translate(hd[0]+96,hd[1]+22);c.rotate(.25+Math.sin((t-q.PEG)*30)*.3*Math.exp(-(t-q.PEG)*6));c.beginPath();c.roundRect(-8,-12,70,14,5);out(c,'#F2C98A',6);c.beginPath();c.roundRect(-8,4,70,14,5);out(c,'#F2C98A',6);c.restore();}
  if(w&&t>18.42&&t<21.4){const u=back((t-18.42)/.2),fl=t>q.SWEEP?raw(t,q.SWEEP,q.SWEEP+.7):0;c.save();const hx=hd[0]+Math.sin(r.j.ha)*d*200*S,hy=hd[1]-202*S*Math.cos(r.j.ha);c.translate(hx,hy+4);c.scale(u,u);
    if(fl<1){c.save();c.translate(-fl*700,-fl*700-Math.sin(t*5)*2);bird(c,t,fl>0);c.restore();}
    c.beginPath();c.moveTo(-74,-34);c.quadraticCurveTo(0,-14,74,-34);c.quadraticCurveTo(60,14,0,14);c.quadraticCurveTo(-60,14,-74,-34);c.closePath();out(c,'#B9762F',8);c.strokeStyle='#6E3F12';c.lineWidth=5;for(let i=0;i<8;i++){c.beginPath();c.moveTo(-62+i*16,-22+(i%2)*8);c.lineTo(-46+i*14,-4-(i%2)*6);c.stroke();}c.restore();}
  if(!w&&t>18.3&&t<q.LOOK+.1){const e=r.to(r.j.sh) as V,F=g.F,k=raw(t,18.3,18.7);c.strokeStyle=`rgba(255,255,255,${.9*k})`;c.lineWidth=4;const cx=e[0]+60,cy=e[1]+40;for(let i=0;i<4;i++){const a2=.25+i*.42;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a2)*130,cy+Math.sin(a2)*130);c.stroke();}for(const R of[45,80,115]){c.beginPath();for(let i=0;i<4;i++){const a2=.25+i*.42;c[i?'lineTo':'moveTo'](cx+Math.cos(a2)*R*(i%2?.92:1),cy+Math.sin(a2)*R*(i%2?.92:1));}c.stroke();}}
  const sw=t>15.5&&t<18||t>13.45&&t<14.1&&!w||t<4&&t>.7;if(sw)for(let i=0;i<2;i++){const u=((t*1.3+i*.5+w*.3)%1);c.save();c.globalAlpha=1-u;c.translate(hd[0]-d*(120+i*34+u*30),hd[1]-40+u*u*170);c.beginPath();c.moveTo(0,-18);c.quadraticCurveTo(14,4,0,10);c.quadraticCurveTo(-14,4,0,-18);c.closePath();out(c,'#9BE7FF',5);c.restore();}
  return r;}
// ---------- the flags
function flagState(w:number,t:number){const d=w?-1:1,M=gunAt(w,t).M,k=back((t-q.PLOP-w*.03)/.24);let x=-150*d,y=-120+Math.sin(t*4+w*2)*10,rot=Math.sin(t*3+w)*.05,sc=.98,sh:Flag24['shape']='flag',ey:Flag24['eyes']='open',look:V=[.8,0];
  const droop=1-seg(t,q.WAKE-.05,q.WAKE+.15);y+=droop*40;rot+=droop*.12;
  if(t<q.WAKE)ey='sleep';else if(t<5.72)look=[1,0],ey='open';else ey='rage';
  if(t>q.WAKE&&t<5.95){const u=raw(t,5.7,5.85);sc*=1+.1*Math.sin(u*PI);}
  for(const [h,s] of SLAP){const u=t-h;if(s===w){const a=raw(t,h-.17,h-.05),b=raw(t,h-.05,h+.02),e=raw(t,h+.06,h+.24);const wd=a*(1-b),hit=b*(1-e);x+=d*(-46*wd+150*hit);rot+=-.5*wd+.55*hit;y+=-26*wd;}
    else if(u>0&&u<.5){const e=Math.exp(-u*8);x-=d*62*e;rot-=.5*e;if(u<.22)ey='ouch';}}
  if(t>=q.SHAKE&&t<q.JUMP){const T3=[q.STONE,q.SCIS,q.PAPER],n=T3.filter((h:number)=>t>=h).length,nx=T3[n]??99,s0=n?T3[n-1]:q.SHAKE,u=t-s0;x=-172*d;rot=0;ey='rage';
    if(n===0){sh='stone';y=-120-Math.abs(Math.sin((t-q.SHAKE)*PI*4))*70;}
    else if(n<3&&t>nx-.24){sh='stone';y=-120-Math.abs(Math.sin((nx-t)/.12*PI))*52;}
    else{sh=n===1?'stone':n===2?'scissors':'flag';const z=back(u/.12);sc=.98*(1+.28*(1-z));y=-120+16*Math.exp(-u*14);if(n===3){ey=u<.22?'shy':u<.5?'shy':'rage';look=u<.45?[0,1]:[1,0];}}}
  return {x:lerp(M[0]+d*40,x,cl(k)),y:lerp(M[1],y,cl(k)),rot:rot*d,sc:sc*Math.max(.05,k),sh,ey,look,d};}
function flags(c:C2,t:number){if(t<q.PLOP)return;const order=lastSlap(t)===1?[0,1]:[1,0];
  if(t<q.JUMP+.12){for(const w of order){const f=flagState(w,t),M=gunAt(w,t).M;let fx=f.x,fy=f.y;if(t>q.JUMP){const u=raw(t,q.JUMP,q.JUMP+.12);fx=lerp(fx,-40*f.d,u);}const at=[fx-f.d*132*f.sc*Math.cos(f.rot),fy-f.d*132*f.sc*Math.sin(f.rot)];tw(c,()=>{c.moveTo(M[0],M[1]);c.bezierCurveTo(M[0]+f.d*70,M[1]+20,at[0]-f.d*90,at[1]+20,at[0],at[1]);});
      c.save();c.translate(fx,fy);c.rotate(f.rot);c.scale(f.d*f.sc,f.sc);flag24(c,{who:w,shape:f.sh,eyes:f.ey,look:f.look,t,wave:t<q.WAKE?.6:1});c.restore();}
    for(const [h,s] of SLAP){const d=s?-1:1;burst(c,d*110,-130,t-h,h<6.9?120:92);}
    [q.STONE,q.SCIS,q.PAPER].forEach((h:number,i:number)=>{const u=t-h;if(u>=0&&u<.3){c.strokeStyle='#FFFFFF';c.lineCap='round';c.lineWidth=11*(1-u/.3);for(let k=0;k<8;k++){const a=k*TAU/8+.4,r=120+u*420;c.beginPath();c.moveTo(Math.cos(a)*r*.5,-120+Math.sin(a)*r);c.lineTo(Math.cos(a)*(r*.5+30),-120+Math.sin(a)*(r+54));c.stroke();}}});}
  if(t>=q.JUMP+.02&&t<q.TWANG){const u=raw(t,q.JUMP,10.55),v=raw(t,q.JUMP,q.TWANG),cy=lerp(-120,60,seg(t,10.9,q.TWANG)),R=lerp(60,190,eo(u))*(1-.45*seg(t,11.25,q.TWANG)),cx=Math.sin(t*17)*34*(1-v);
    for(const w of[0,1]){const M=gunAt(w,t).M,d=w?-1:1;tw(c,()=>{c.moveTo(M[0],M[1]);for(let i=1;i<=14;i++){const z=i/14;c.lineTo(lerp(M[0],cx,z),lerp(M[1],cy,z)+Math.sin(z*PI*4*(1+v)+t*30*d)*lerp(46,12,v)*Math.sin(z*PI));}});}
    c.save();c.translate(cx,cy);for(let i=0;i<11;i++){const a=i*TAU/11+t*9,r=R*(.72+.14*Math.sin(i*3.1+t*21));c.beginPath();c.ellipse(Math.cos(a)*r*.62,Math.sin(a)*r*.56,R*.48,R*.34,a+t*5,0,TAU);out(c,i%2?'#FFC400':'#1E6BFF',6);}
    c.beginPath();c.arc(0,0,R*.62,0,TAU);c.fillStyle='#FFFFFF';c.fill();c.lineWidth=13;c.lineCap='round';for(let i=0;i<5;i++){c.strokeStyle=['#FFC400','#1E6BFF',I,'#F08A00','#0F47C0'][i];c.beginPath();c.arc(0,0,R*(.14+.1*i),t*23+i*1.3,t*23+i*1.3+3.6);c.stroke();}
    for(let i=0;i<6;i++){const f=Math.floor(t*11)+i*7,a=rnd(f,3)*TAU,r=R*(.95+rnd(f,4)*.35);c.save();c.translate(Math.cos(a)*r,Math.sin(a)*r*.9);c.rotate(a);if(i<2){for(const b of[0]){c.beginPath();c.roundRect(-30,-26,60,54,20);out(c,i?'#1E6BFF':'#FFC400',7);c.strokeStyle=I;c.lineWidth=5;for(const y of[-9,8]){c.beginPath();c.moveTo(8,y);c.lineTo(28,y);c.stroke();}}}
      else{c.beginPath();for(let k=0;k<10;k++){const b=k*PI/5,z=k%2?13:31;c.lineTo(Math.cos(b)*z,Math.sin(b)*z);}c.closePath();out(c,i%2?COL.coral:'#FFFFFF',6);}c.restore();}c.restore();}
  if(t>=q.TWANG){tw(c,()=>{for(let i=0;i<=30;i++){const p=cord(t,i/30);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}});
    const p=cord(t,KN),v=t-q.TWANG;c.save();c.translate(p[0],p[1]);const z=back(v/.2);c.scale(z*.92,z*.92);c.rotate(Math.sin(t*2)*.03+(t<q.UP&&t>q.PULL[0]-.1?(pull(t,1)-pull(t,0))*.2:0));knot(c,t);c.restore();if(v<1.1&&v>.05)for(let i=0;i<4;i++){const a=t*7+i*TAU/4;c.save();c.translate(p[0]+Math.cos(a)*150,p[1]-150+Math.sin(a)*28);c.beginPath();for(let k=0;k<10;k++){const b=k*PI/5,r=k%2?9:21;c.lineTo(Math.cos(b)*r,Math.sin(b)*r);}c.closePath();out(c,COL.yellow,5);c.restore();}burst(c,p[0],p[1],v,170);}}
function knot(c:C2,t:number){const ey:Flag24['eyes']=t<12.9?'dizzy':t<q.HANG[6][0]?'shy':'sleep';
  for(const w of[0,1]){const s=w?1:-1,A=w?'#1E6BFF':'#FFC400';c.beginPath();c.moveTo(0,8);c.bezierCurveTo(s*40,60,s*96,96,s*112,62);c.lineTo(s*84,40);c.bezierCurveTo(s*60,26,s*30,10,0,-8);c.closePath();out(c,w?'#0F47C0':'#F08A00',7);
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(s*20,-110,s*190,-150,s*186,-46);c.bezierCurveTo(s*180,30,s*60,40,0,0);c.closePath();out(c,A,8);c.save();c.translate(s*108,-52);c.rotate(s*.24);c.scale(.8,.8);if(w)c.scale(-1,1);const lw=t>14.5&&t<17;face(c,w,ey,t,lw?[0,.9]:[w?.7:.7,.2]);c.restore();}
  c.beginPath();c.roundRect(-34,-34,68,70,22);out(c,'#FFC400',8);c.save();c.clip();c.fillStyle='#1E6BFF';c.save();c.rotate(.7);c.fillRect(-70,-14,140,28);c.restore();c.restore();}
import {face24} from './moves';
const face=(c:C2,w:number,e:Flag24['eyes'],t:number,look:V)=>face24(c,{who:w,shape:'flag',eyes:e,t,look});
// ---------- washing on the cord
const sweepX=(t:number)=>lerp(330,-290,raw(t,q.SWEEP,q.SWEEP+.25));
function washing(c:C2,t:number){for(const [h,k,u] of HANG){if(t<h-.16)continue;if((k===2||k===4)&&t>18.78)continue;const p=cord(Math.max(t,q.TWANG),u);if(t>q.SWEEP&&p[0]>sweepX(t))continue;const v=t-h,f=raw(t,h-.16,h),sc=k===6?.8:.86;c.save();c.translate(p[0],p[1]+(1-f)*(k===6?-420:-240));c.scale(sc,sc*(v>0&&v<.3?1+.16*Math.exp(-v*10)*Math.cos(v*30):1));wash24(c,k,t,v<0?.6*(1-f):Math.sin(v*13)*.26*Math.exp(-v*3.2)*(k===6?.2:1)+Math.sin(t*2+k)*.02);c.restore();
    if(v>0&&t<18)for(let i=0;i<(k===6?5:2);i++){const z=(t*1.6+i*.37+k*.21)%1;c.save();c.globalAlpha=1-z*.6;c.translate(p[0]+(rnd(i+k*9,Math.floor(t*1.6+i*.37+k*.21))-.5)*(k===6?210:50),p[1]+(k===6?218:104)+z*z*190);c.fillStyle='#BFF0FF';c.beginPath();c.ellipse(0,0,6,10,0,0,TAU);c.fill();c.restore();}
    if(v>=0&&v<.25){c.strokeStyle='#BFF0FF';c.lineCap='round';c.lineWidth=8*(1-v/.25);for(let i=0;i<7;i++){const a=-PI*(.1+.8*i/6),r=40+v*340;c.beginPath();c.moveTo(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r);c.lineTo(p[0]+Math.cos(a)*(r+26),p[1]+Math.sin(a)*(r+26));c.stroke();}}}}
// ---------- the uncle and his tub
const TUB:V=[110,312];
function tub(c:C2,t:number){const s=ps(TUB[1]);c.save();c.translate(TUB[0],TUB[1]);c.scale(s,s);c.fillStyle='rgba(60,20,60,.3)';c.beginPath();c.ellipse(0,2,170,20,0,0,TAU);c.fill();
  for(const [x,y,r,k] of [[-60,-124,48,'#FF5FA2'],[56,-126,50,'#7A3FD1'],[0,-140,54,'#FFFFFF']] as [number,number,number,string][]){c.beginPath();c.ellipse(x,y,r*1.1,r*.7,0,0,TAU);out(c,t>16.9&&t<19?'#E6F8FF':k,6);}
  for(let i=0;i<9;i++){c.beginPath();c.arc(-112+i*28,-108-(i%3)*9-Math.abs(Math.sin(t*2+i))*4,20,0,TAU);c.fillStyle='#FFFFFF';c.fill();c.lineWidth=4;c.strokeStyle='#A9D8F0';c.stroke();}
  c.beginPath();c.moveTo(-142,-106);c.lineTo(142,-106);c.lineTo(112,0);c.lineTo(-112,0);c.closePath();out(c,'#36B7C9',8);c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.roundRect(-110,-84,22,56,10);c.fill();c.fillStyle='#1F8795';c.fillRect(-124,-44,248,10);c.restore();
  const v=t-q.SPLASH;if(v>0&&v<.5)for(let i=0;i<14;i++){const a=(i/13-.5)*2,x=TUB[0]+a*260*v*2,y=TUB[1]-95-(700+rnd(i,3)*300)*v+2400*v*v;c.fillStyle='#BFF0FF';c.strokeStyle='#3A86B0';c.lineWidth=4;c.beginPath();c.ellipse(x,y,9,13,0,0,TAU);c.fill();c.stroke();}}
const POST=225,RY=-92;
function ownLine(c:C2,t:number){for(const s of[-1,1]){c.strokeStyle=I;c.lineWidth=26;c.lineCap='round';c.beginPath();c.moveTo(s*POST,262);c.lineTo(s*POST,RY-22);c.stroke();c.strokeStyle='#A8622A';c.lineWidth=13;c.stroke();}
  const u=t-q.TANG;if(u<0){const g=raw(t,.3,.9)*26+(t>1.0?Math.sin(t*50)*3:0);tw(c,()=>{c.moveTo(-POST,RY);c.quadraticCurveTo(0,RY+g*2,POST,RY);});}
  else for(const s of[-1,1]){const w=Math.sin(u*11)*.7*Math.exp(-u*2.4);tw(c,()=>{c.moveTo(s*POST,RY);c.quadraticCurveTo(s*(POST-26)+w*50,RY+90,s*(POST-14)+w*110,RY+190);});}}
const STANDU:Pose=[2,2,20,30,-20,-30,10,4,-12,-8];
type Un={a:Act24,dry:boolean,clip?:number};
function uncleState(t:number):Un|null{const sm=ps(300);
  if(t<q.DRAW+.12){const a:Act24={x:-10,y:300,s:sm,dir:1,p:STANDU,f:{look:[.7,-.5],turn:.5,mouth:'soft'}};
    if(t<q.WIDE){a.f={look:[Math.sin(t*9)>0?-.9:.9,0],turn:.15,mouth:'clack',big:1.12};a.F=[95,60];a.B=[-85,120];}else if(t<q.TANG){a.x=-40;a.F=[122,RY+24];a.B=[52,RY+24];a.f={look:[.9,.2],turn:.7,mouth:'soft'};}
    else if(t<q.HANDS){const u=t-q.TANG;a.f=u<.24?{look:[.7,.6],turn:.6,mouth:'o'}:{look:[u<.5?-.8:.8,.7],turn:u<.5?0:.7,mouth:'clack',big:1.06};a.F=[58,120];a.B=[-78,120];}
    else a.f={look:[t<q.PLIP?Math.sin(t*2)*.3:0,t<q.HANGS?0:-.7],turn:.2,mouth:'gulp',big:1.05};return {a,dry:false};}
  if(t<14.25){const up=seg(t,11.7,12.1),d=Math.sin(t*31)*(t<11.6?3:0),h=26+lerp(0,130,up)-(t>14?seg(t,14,14.25)*240:0);const l=lastSlap(t);
    const a:Act24={x:TUB[0]-4+d,y:TUB[1]+226-h,s:sm,dir:-1,p:STANDU,f:{look:t<11.6?[l===0?-.9:.9,-.3]:[.3,-.2],turn:.2,mouth:t<12.6?'o':'tongue',big:t>12.6?1.08:1}};if(t>12.6&&t<14){a.F=[TUB[0]-120,150+Math.sin(t*14)*14];a.B=[TUB[0]+100,150-Math.sin(t*14)*14];}return {a,dry:false,clip:TUB[1]-90};}
  const s2=ps(405);
  if(t>=14.85&&t<18.62){const N=HANG.filter(z=>z[0]>14.6),i=N.findIndex(z=>t<z[0]+.09),z=N[i<0?N.length-1:i],zp=N[Math.max(0,(i<0?N.length:i)-1)],px=cord(t,z[2])[0],x0=i===0?-160:cord(t,zp[2])[0],x=lerp(x0,px,seg(t,z[0]-.17,z[0]-.04))*.82,pop=back((t-14.85)/.14),lv=seg(t,17.4,17.7);
    const e=Math.abs(t-z[0])<.14,cy=cord(t,z[2])[1];const a:Act24={x,y:405+(1-pop)*420-lv*105,s:lerp(s2,sm,lv),dir:x<px||z[2]>.5?1:-1,p:STANDU,f:{look:[.3,.7],turn:.3,mouth:'tongue'}};if(t>17.1)a.f={shut:2,turn:.2,mouth:'grin'};
    a.F=[px+22,e?cy-6:cy-130];a.B=[px-32,e?cy-6:cy-130];if(t>17.1&&!lv){a.F=[a.x+165,40];a.B=[a.x-165,40];}if(lv>0){a.x=lerp(0,-20,lv);a.F=null;a.B=null;a.f=t>18?{shut:1,turn:.2,mouth:'gulp'}:{shut:2,turn:.2,mouth:'grin'};}
    if(t>16.2&&t<16.72){const u=seg(t,16.25,16.42);a.x=lerp(200,-290,u);a.dir=-1;a.F=[-452,8];a.B=null;a.f={look:[.9,0],turn:.7,mouth:'tongue'};}else if(t>=16.72&&t<17.1){a.x=lerp(-290,0,seg(t,16.74,16.9));a.F=[110,-150];a.B=[-110,-150];}
    return {a,dry:false};}
  if(t>=q.MORN-.22&&t<21.2){const a:Act24={x:300,y:405,s:s2,dir:-1,p:STANDU,f:{look:[.5,.4],turn:.4,mouth:'grin'}};
    if(t<q.SWEEP-.02){a.F=[232,185];a.B=[372,185];a.f={shut:2,turn:.3,mouth:'grin'};}
    else if(t<q.LOOK+.05){a.x=t<q.SWEEP+.25?sweepX(t)+20:-270;a.F=t<q.PAT-.1?[a.x-90,60]:[-452+Math.abs(Math.sin((t-q.PAT)*15))*36,10];a.B=[a.x+20,150];a.f={shut:2,turn:.7,mouth:'grin'};}
    else{const u=seg(t,q.LOOK+.05,20.05);a.x=lerp(-270,-60,u);a.y=lerp(405,300,u)+seg(t,20.05,20.25)*600;a.s=ps(Math.min(405,lerp(405,300,u)));a.dir=1;a.B=[a.x,a.y-150];a.F=[a.x+40,a.y-150];if(t>20.25)return null;}
    return {a,dry:true};}
  if(t>=q.THUD-.12){const u=back((t-q.THUD+.12)/.16),w=Math.abs(Math.sin((t-21.6)*10))*8*(t<22.4?1:0),a:Act24={x:-150,y:385+(1-u)*500,s:ps(385),dir:1,p:STANDU,f:{shut:t<22.2?2:0,look:[0,.1],turn:.1,mouth:'grin'}};a.F=[60,-70-w+(1-u)*500];a.B=[-330,-20-w+(1-u)*500];if(t>22.8){a.F=[0,-190];a.B=[-300,-190];}return {a,dry:true};}
  return null;}
function uncle(c:C2,t:number){const U=uncleState(t);if(!U)return;const {a,dry}=U;c.save();if(U.clip!==undefined){c.beginPath();c.rect(-900,-1400,1800,1400+U.clip);c.clip();}else{c.fillStyle='rgba(60,20,60,.3)';if(a.y<460){c.beginPath();c.ellipse(a.x,a.y+3,110*a.s,16*a.s,0,0,TAU);c.fill();}}
  const r=actor24(c,uncle24(dry),a,undefined,wear24(dry,t));
  if(dry)for(const h of ['F','B'] as const){const e=h==='F'?r.j.eF:r.j.eB,s=r.to(r.j.sh) as V,z=r.to(e) as V;for(const [w,k] of [[50,I],[33,'#2FB865']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w*a.s;c.lineCap='round';c.beginPath();c.moveTo(lerp(s[0],z[0],.35),lerp(s[1],z[1],.35));c.lineTo(lerp(s[0],z[0],.86),lerp(s[1],z[1],.86));c.stroke();}}
  if(t<q.TANG+.2&&t>=q.WIDE-.1||t<q.WIDE){const u=t-q.TANG,cv=t<q.WIDE,fx=cv?112:u>0?lerp(88,TUB[0],u/.2):88,fy=cv?72:u>0?RY+20+u*u*7000:RY+20+raw(t,.3,.9)*20;if(u<.2){c.save();c.translate(fx,Math.min(fy,190));c.rotate(u>0?u*3:Math.sin(t*5)*.03);c.scale(.82,.82);wash24(c,2,t);c.restore();}}
  if(dry&&t>q.SWEEP&&t<20.3){const hx=a.x+(t<q.LOOK+.05?20:10),hy=a.y-a.s*190;for(const [x,y,k] of [[-40,10,'#FF6B4A'],[42,8,'#FFFFFF'],[0,-26,'#FF5FA2'],[4,26,'#FFD21F']] as [number,number,string][]){const z=raw(t,q.SWEEP,q.SWEEP+.2);c.beginPath();c.ellipse(hx+x,hy+y,58*z+1,42*z+1,.2,0,TAU);out(c,k,7);}}
  c.restore();}
// ---------- soap bubble
const bub=(t:number):V=>{const u=seg(t,1.5,q.HANGS);return [lerp(TUB[0],0,u)+Math.sin(t*3)*22*(1-u*.7),lerp(190,-150,u)+Math.sin(t*5)*6,lerp(16,56,seg(t,1.5,2.1))];};
function bubbleAt(c:C2,x:number,y:number,r:number,t:number){c.save();c.translate(x,y);c.scale(1+.04*Math.sin(t*9),1-.04*Math.sin(t*9));c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle='rgba(220,250,255,.38)';c.fill();c.lineWidth=r*.12+3;c.strokeStyle=I;c.stroke();c.lineWidth=r*.09;c.strokeStyle='#FFFFFF';c.beginPath();c.arc(0,0,r*.9,0,TAU);c.stroke();c.strokeStyle='#FF8FD0';c.beginPath();c.arc(0,0,r*.72,.4,1.7);c.stroke();c.fillStyle='#FFFFFF';c.beginPath();c.ellipse(-r*.36,-r*.4,r*.17,r*.28,.6,0,TAU);c.fill();c.restore();}
// ---------- lane, sky, time of day. night 0..1
const night=(t:number)=>seg(t,18.12,18.3)*(1-seg(t,18.68,18.9)),morn=(t:number)=>seg(t,18.6,18.9);
const mixC=(a:string,b:string,k:number)=>{const h=(s:string,i:number)=>s[0]==='#'?parseInt(s.slice(1+i*2,3+i*2),16):+s.slice(4,-1).split(',')[i];return `rgb(${[0,1,2].map(i=>Math.round(lerp(h(a,i),h(b,i),k))).join()})`;};
function house(c:C2,x0:number,x1:number,top:number,base:number,wall:string,trim:string,n:number,seed:number){const w=x1-x0,k=(base-HZ)/300;c.beginPath();c.rect(x0,top,w,base-top);out(c,wall,7);c.beginPath();c.rect(x0-12,top-26*k-10,w+24,34*k+10);out(c,trim,7);
  const cw=w/n,fh=170*k+60;for(let y=top+60*k+20,r=0;y<base-60;y+=fh,r++)for(let i=0;i<n;i++){const cx=x0+cw*(i+.5),door=y+fh>base-60,ww=Math.min(cw*.5,120*k+30),hh=door?base-y:fh*.56;c.beginPath();c.rect(cx-ww/2,y,ww,hh);out(c,door?'#5A2A2A':'#3B2A5E',5);if(!door){c.fillStyle=trim;for(const s of[-1,1])c.fillRect(cx+(s<0?-ww*.72:ww*.5),y,ww*.22,hh);if((i+r+seed)%3===0){c.fillStyle='#FFE38A';c.fillRect(cx-ww/2,y,ww,hh);c.fillStyle=I;c.fillRect(cx-3,y,6,hh);}}else{c.fillStyle=trim;c.beginPath();c.arc(cx+ww*.28,y+hh*.55,5*k+3,0,TAU);c.fill();}}}
function lane(c:C2,t:number){const n=night(t),m=morn(t),g=c.createLinearGradient(0,-1100,0,HZ);g.addColorStop(0,mixC(mixC('#FF7A59','#1B1B5E',n),'#4FC3F7',m));g.addColorStop(.6,mixC(mixC('#FFB36B','#3B3B96',n),'#BDEBFF',m));g.addColorStop(1,mixC(mixC('#FFE7A8','#7A6BC9',n),'#FFF6D0',m));c.fillStyle=g;c.fillRect(-1800,-1800,3600,1800+HZ+4);
  if(n>.2)for(let i=0;i<50;i++){c.globalAlpha=n*(.5+.5*Math.sin(t*12+i));c.fillStyle='#FFFFFF';c.beginPath();c.arc((rnd(i,5)-.5)*1500,-1200+rnd(i,6)*900,3+rnd(i,7)*5,0,TAU);c.fill();}c.globalAlpha=1;
  const sy=t<18?-250:t<18.3?lerp(-250,160,raw(t,18,18.25)):lerp(160,-420,eo((t-18.62)/.45));if(t<18.3||t>18.6){c.save();c.beginPath();c.rect(-1800,-1800,3600,1800+HZ);c.clip();c.beginPath();c.arc(0,sy,150,0,TAU);c.fillStyle='rgba(255,255,255,.35)';c.fill();c.beginPath();c.arc(0,sy,112,0,TAU);c.fillStyle=t>18.5?'#FFE15A':'#FFF3C4';c.fill();c.restore();}
  if(t>18.1&&t<18.8){const u=raw(t,18.12,18.78),a=PI*(1-u);c.beginPath();c.arc(Math.cos(a)*420,-250-Math.sin(a)*330,70,0,TAU);c.fillStyle='#FFFBE0';c.fill();c.beginPath();c.arc(Math.cos(a)*420+30,-270-Math.sin(a)*330,60,0,TAU);c.fillStyle=mixC('#FFB36B','#2B2B78',n);c.fill();}
  for(const [x,w,h,k] of [[-190,110,120,'#C96A8A'],[-90,70,80,'#E08A7A'],[10,90,140,'#B85F8E'],[110,120,96,'#D97A80']] as [number,number,number,string][]){c.fillStyle=k;c.fillRect(x-w/2-20,HZ-h,w+30,h+6);}
  for(const [x,y,z] of [[-330,-1010,1],[300,-880,.8],[60,-1180,.9]]){c.fillStyle=n>.5?'rgba(120,120,200,.5)':'rgba(255,255,255,.55)';const X2=x+Math.sin(t*.3+x)*20+t*6;for(const [a,b,e] of [[-80,0,50],[-20,-26,70],[56,-6,56],[110,10,36]]){c.beginPath();c.arc(X2+a*z,y+b*z,e*z,0,TAU);c.fill();}c.fillRect(X2-90*z,y,210*z,44*z);}
  const s=c.createLinearGradient(0,HZ,0,1400);s.addColorStop(0,'#F9CE8E');s.addColorStop(.4,'#F3B569');s.addColorStop(1,'#D98A46');c.fillStyle=s;c.fillRect(-1800,HZ,3600,2200);
  c.fillStyle='rgba(255,236,190,.6)';c.beginPath();c.moveTo(-70,HZ);c.lineTo(70,HZ);c.lineTo(900,1500);c.lineTo(-900,1500);c.closePath();c.fill();
  house(c,-420,-205,-420,80,'#B0527A','#FFB38A',2,1);house(c,205,430,-370,80,'#8E4E9C','#FFC59A',2,2);house(c,-760,-400,-730,170,'#8A3F7D','#FF9A76',2,0);house(c,410,780,-800,170,'#6B3F96','#FFB07C',2,1);house(c,-1500,-800,-1150,300,'#6A3080','#FF8A6B',3,2);house(c,800,1500,-1080,300,'#54318A','#FFA070',3,0);
  c.strokeStyle='rgba(160,90,40,.4)';c.lineCap='round';c.lineWidth=16;for(const d of[-1,1]){c.beginPath();c.moveTo(d*26,HZ+20);c.lineTo(d*430,1500);c.stroke();}
  for(let i=0;i<26;i++){const y=190+rnd(i,21)*1000,z=(y-HZ)/500;c.fillStyle=i%2?'rgba(150,80,40,.45)':'rgba(255,245,215,.7)';c.beginPath();c.ellipse((rnd(i,22)-.5)*1500,y,14*z,6*z,0,0,TAU);c.fill();}}
// ---------- pigeons on the wire: they came to watch
const wireY=(x:number)=>-505+(1-(x/420)**2)*62;
function pigeons(c:C2,t:number){c.strokeStyle=I;c.lineWidth=7;c.beginPath();for(let x=-420;x<=420;x+=30)c.lineTo(x,wireY(x));c.stroke();const l=lastSlap(t),n=night(t)>.5;
  [-250,-150,-60,90,210].forEach((x,i)=>{const h=t>q.DRAW&&t<q.DRAW+.7?raw(t,q.DRAW,q.DRAW+.7):0,h2=t>q.TWANG&&t<q.TWANG+.5?raw(t,q.TWANG,q.TWANG+.5):0,up=Math.sin(h*PI)*(110+i*22)+Math.sin(h2*PI)*(50+i*9),d=t<4?(Math.sin(t*2.2+i*.4)>0?1:-1):t<q.JUMP&&l>=0?(l?-1:1):x<0?1:-1;
    c.save();c.translate(x+Math.sin(h*PI*2)*50,wireY(x)-up);c.scale(d*1.15,1.15);c.beginPath();c.moveTo(-18,-20);c.lineTo(-58,-6);c.lineTo(-52,8);c.lineTo(-14,-6);c.closePath();out(c,'#5E6B8F',5);c.beginPath();c.ellipse(0,-24,30,23,-.2,0,TAU);out(c,'#8F9DC4',5);c.save();c.translate(-6,-26);if(up>4)c.rotate(Math.sin(t*46+i)*1.1-.6);c.beginPath();c.ellipse(-8,0,22,12,.1,0,TAU);out(c,'#5E6B8F',4);c.restore();c.beginPath();c.arc(21,-52,16,0,TAU);out(c,'#7486B8',5);c.fillStyle='#2FB8A0';c.fillRect(10,-40,20,8);c.beginPath();c.moveTo(35,-54);c.lineTo(50,-48);c.lineTo(34,-44);c.closePath();out(c,COL.yellow,3);
    if(n){c.lineWidth=4;c.strokeStyle=I;c.beginPath();c.moveTo(18,-54);c.lineTo(30,-54);c.stroke();}else{c.beginPath();c.arc(24,-55,8,0,TAU);c.fillStyle='#FFFFFF';c.fill();c.fillStyle=I;c.beginPath();c.arc(26,-54,4,0,TAU);c.fill();}c.restore();});}
// ---------- the queue
const QUE=Array.from({length:14},(_,i)=>{const g=300*Math.pow(.83,i)-14;return [(i%2?-1:1)*lerp(250,26,Math.pow(Math.min(1,i/12),.6))+(i%2?-10:0),g];});
function queue(c:C2,t:number){if(t<q.PULLB-.3)return;for(let i=QUE.length-1;i>=0;i--){const [x,g]=QUE[i],s=ps(g),u=back((t-q.PULLB+.2-i*.03)/.2);if(t<q.PULLB-.2+i*.03)continue;const hop=Math.abs(Math.sin(t*6+i*1.7))*10*s,y=g-hop+(1-u)*200*s,a:Act24={x,y,s,dir:i%2?-1:1,p:STANDU,f:{look:[0,.2],turn:.15,mouth:i%3?'grin':'soft'}};a.F=[x+a.dir*62*s,y-448*s];a.B=[x-a.dir*62*s,y-448*s];
    c.fillStyle='rgba(60,20,60,.25)';c.beginPath();c.ellipse(x,g+3,100*s,13*s,0,0,TAU);c.fill();c.save();c.beginPath();c.rect(-900,-1500,1800,1500+g+10);c.clip();actor24(c,mohalla24(i),a);c.save();c.translate(x,y-440*s);c.scale(s*.98,s*.98);basket24(c,i);c.restore();c.restore();}}
/** one very wide sheet falls over both */
function sheet(c:C2,t:number){if(t<q.SHEET-.22)return;const f=1-eo(raw(t,q.SHEET-.22,q.SHEET)),v=t-q.SHEET,b=v>0?Math.exp(-v*7)*Math.sin(v*26)*22:0,y0=-f*1100+b,hs=duel(0,t),hb=duel(1,t),w=(x:number)=>Math.sin(x*.016+t*2.4)*7;
  const jit=Math.sin(t*50)*3,L:V[]=[[-1000,250],[-X-270,60],[-X-285,-165],[-X-110,-285],[-X+110,-285],[-X+285,-165],[-X+290,75],[-110,112],[110,112],[X-255,70],[X-172,-110],[X-125,-330],[X-75,-412],[X+75,-412],[X+125,-330],[X+172,-110],[X+240,60],[1000,250]];
  c.save();c.translate(jit,y0);const P=()=>{c.beginPath();c.moveTo(-860,330);for(let i=1;i<L.length;i++){const a=L[i-1],e=L[i];c.quadraticCurveTo(a[0],a[1],(a[0]+e[0])/2,(a[1]+e[1])/2);}c.lineTo(860,330);for(let x=860;x>=-860;x-=43)c.lineTo(x,(Math.abs(x)>330?470:360)+w(x)+(Math.round(x/43)%2?12:-10));c.closePath();};P();out(c,'#FFF9EA',9);c.save();c.clip();
  c.lineWidth=20;for(const [k,d] of [['#FF6B4A',70],['#1FB5A3',118]] as [string,number][]){c.strokeStyle=k;c.beginPath();for(let x=-900;x<=900;x+=30)c.lineTo(x,(Math.abs(x)>330?470:360)-d+w(x));c.stroke();}
  c.strokeStyle='rgba(90,90,140,.35)';c.lineWidth=9;for(const [x,y,h] of [[-X-90,-130,480],[-X+20,-60,400],[-X+130,-90,440],[-210,120,190],[0,140,170],[210,120,190],[X-120,-150,480],[X+10,-90,420],[X+110,-170,480]]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14,y+h*.5,x-6,y+h);c.stroke();}
  c.restore();if(v>.42){const u=raw(v,.42,.62);c.save();c.translate(X-20+(1-u)*-500,-402-(1-u)*420);bird(c,t,u<1);c.restore();}c.restore();}
// ---------- the queue in its own picture
const QUB=Array.from({length:26},(_,i)=>{const y=520*Math.pow(.885,i)*1.75-470+(-0);return [Math.sin(i*.82+1.1)*lerp(330,30,Math.pow(i/25,.7)),y];});
function queueShot(c:C2,t:number){const u=raw(t,q.PULLB+.1,q.US),z=lerp(1.75,1,eo(u*1.5));c.save();c.scale(z,z);c.translate(0,lerp(-250,0,eo(u*1.5)));c.save();c.translate(0,-440);lane(c,t);c.restore();
  for(let i=QUB.length-1;i>=0;i--){const [x,y]=QUB[i],s=1.02*(y+480)/900,hop=Math.abs(Math.sin(t*7+i*1.3))*16*s,yy=y-hop,a:Act24={x,y:yy,s,dir:i%2?-1:1,p:STANDU,f:{look:[0,.3],turn:.15,mouth:(['grin','soft','tongue'] as const)[i%3]}};a.F=[x+a.dir*64*s,yy-448*s];a.B=[x-a.dir*64*s,yy-448*s];
    c.fillStyle='rgba(60,20,60,.25)';c.beginPath();c.ellipse(x,y+3,110*s,15*s,0,0,TAU);c.fill();actor24(c,mohalla24(i+2),a);c.save();c.translate(x,yy-440*s);c.rotate(Math.sin(t*7+i)*.05);c.scale(s,s);basket24(c,i);c.restore();}
  const w=Math.abs(Math.sin(t*10))*12,a:Act24={x:-235,y:790,s:1.45,dir:1,p:STANDU,f:{shut:2,turn:.2,mouth:'grin'}};a.F=[-20,190-w];a.B=[-390,420];const rr=actor24(c,uncle24(true),a,undefined,wear24(true,t));const sh=rr.to(rr.j.sh) as V;for(const e of[rr.j.eF,rr.j.eB]){const k=rr.to(e) as V;for(const [lw,f] of [[72,I],[48,'#2FB865']] as [number,string][]){c.strokeStyle=f;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.moveTo(lerp(sh[0],k[0],.35),lerp(sh[1],k[1],.35));c.lineTo(lerp(sh[0],k[0],.86),lerp(sh[1],k[1],.86));c.stroke();}}
  c.restore();}
// ---------- the close-ups
const HEADP:Pose=[0,0,146,199,-14,-6,9,4,-9,-10];
function bigFace(c:C2,w:number,hx:number,hy:number,s:number,f:Face18,t:number){const j=rig18(HEADP),d=w?-1:1;actor24(c,DUEL24[w],{x:hx-d*j.hd[0]*s,y:hy-j.hd[1]*s,s,dir:d,p:HEADP,f},tails24(w,t,.6));}
const drop=(c:C2,x:number,y:number,s:number,k='#BFF0FF')=>{c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,-26);c.bezierCurveTo(22,8,16,24,0,24);c.bezierCurveTo(-16,24,-22,8,0,-26);c.closePath();out(c,k,4);c.fillStyle='#FFFFFF';c.beginPath();c.ellipse(-5,8,3,6,0,0,TAU);c.fill();c.restore();};
function rays(c:C2,a:string,b:string,t:number){c.fillStyle=a;c.fillRect(-540,-960,1080,1920);c.fillStyle=b;for(let i=0;i<14;i++){const e=i*TAU/14+t*.25;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(e)*1500,Math.sin(e)*1500);c.lineTo(Math.cos(e+.2)*1500,Math.sin(e+.2)*1500);c.closePath();c.fill();}}
function cover(c:C2,t:number){const z=1+t*.05,tr=Math.sin(t*62)*4;c.save();c.scale(1.04,1.04);c.translate(0,110);lane(c,t);c.save();c.translate(0,130);c.scale(.96,.96);ownLine(c,.5);uncle(c,.5);tub(c,t);c.restore();c.restore();
  c.save();c.scale(z,z);bigFace(c,0,-392+tr,60,4.3,{look:[1,.12],turn:1.1,brow:1,mouth:'flat',red:.14},t);bigFace(c,1,392-tr,80,4.3,{look:[1,.12],turn:1.1,brow:1,mouth:'flat',red:.0},t);c.restore();
  drop(c,-455,-60+t*330,1.7);drop(c,470,30+t*240,1.4);}
function closeHand(c:C2,t:number){const u=t-q.HANDS;rays(c,'#FF8A5B','#FF9E6E',t);c.save();c.scale(1.06+u*.1,1.06+u*.1);c.translate(0,Math.sin(t*20)*2);
  c.beginPath();c.moveTo(-330,-1100);c.lineTo(330,-1100);c.lineTo(420,1100);c.lineTo(-420,1100);c.closePath();out(c,'#E07B00',12);c.beginPath();c.moveTo(-310,30);c.lineTo(330,30);c.lineTo(420,1100);c.lineTo(-420,1100);c.closePath();out(c,YEL24,12);c.beginPath();c.rect(-352,-80,704,120);out(c,'#3A2030',12);c.beginPath();c.roundRect(-250,-100,170,160,20);out(c,'#FFFFFF',12);
  c.save();c.translate(120,60);c.rotate(1.35);c.scale(3.7,3.7);gun24(c,0);c.beginPath();c.moveTo(24,-52);c.lineTo(122,-52);c.lineTo(122,26);c.lineTo(24,14);c.closePath();out(c,'#8A4B1C',4);c.strokeStyle='#FFE2A8';c.lineWidth=3;c.setLineDash([8,7]);c.beginPath();c.moveTo(32,-42);c.lineTo(112,-42);c.lineTo(112,16);c.lineTo(32,6);c.stroke();c.setLineDash([]);c.restore();
  const W=(i:number)=>Math.sin(t*26+i*1.25)*34;for(const pass of[0,1]){c.strokeStyle=c.fillStyle=pass?YEL24:I;const e=pass?0:30;c.lineCap=c.lineJoin='round';c.lineWidth=150+e;c.beginPath();c.moveTo(720,-560);c.lineTo(400,-250);c.stroke();c.lineWidth=66+e;for(let i=0;i<4;i++){const x=330-i*84,y=-150+i*8;c.beginPath();c.moveTo(x+40,y-60);c.quadraticCurveTo(x-18,y+40,x-30+W(i)*.5,y+128+W(i));c.stroke();}c.beginPath();c.moveTo(140,-250);c.quadraticCurveTo(10,-260,-60,-190+W(5)*.5);c.stroke();c.beginPath();c.ellipse(240,-226,170+e/2,104+e/2,-.25,0,TAU);c.fill();}
  c.strokeStyle='rgba(11,15,46,.55)';c.lineWidth=9;for(let i=0;i<3;i++){c.beginPath();c.moveTo(300-i*84,-190);c.lineTo(286-i*84,-140);c.stroke();}c.restore();}
function closeNeela(c:C2,t:number){const b=(q.BLINK[0] as any)[1] as number,u=t-b,lid=u<0?0:u<.05?u/.05:u<.13?1:Math.max(0,1-(u-.13)/.06);rays(c,'#8E4EC6','#9C60D2',t);const sh=Math.sin(t*55)*3;bigFace(c,1,40+sh,40,6.4,{look:[.7,.02],turn:.35,brow:1,mouth:lid>.3?'clack':'flat',lid},t);
  const bx=lerp(600,-600,raw(t,q.CU1-.05,q.CU2)),by=440+Math.sin(t*6)*24;bubbleAt(c,bx,by,92,t);}
function closePeela(c:C2,t:number){rays(c,'#E8436A','#F0567A',-t);const sh=Math.sin(t*70)*5;bigFace(c,0,-30+sh,60,6.6,{look:[.7,0],turn:.35,brow:1,mouth:'clack',big:1.04,red:.3},t);drop(c,-205+sh,120+(t-3)*320,1.6);}
function glare(c:C2,t:number){const w=t<21.19?0:1,u=t-(w?21.19:20.98);rays(c,w?'#8E4EC6':'#E8436A',w?'#9C60D2':'#F0567A',t);c.save();c.scale(1+u*.25,1+u*.25);bigFace(c,w,w?40:-40,50,6.5,{look:[.95,.1],turn:.5,brow:1,mouth:'flat',lid:.3+.16*eo(u/.15)},t);c.restore();}
// ---------- camera: [time, x, y, zoom, duration]; duration 0 = cut
const CAM:V[]=[[0,0,-60,.76,0],[q.HANGS,0,-120,.92,0],[q.HANGS+.05,0,-140,1.02,.45],[q.DRAW-.05,0,-40,.74,.1],[q.PLOP-.05,0,-60,.8,.2],[q.WAKE-.1,0,-90,.98,.3],[6.15,0,-80,.84,.25],[6.85,0,-100,1.12,.2],[q.SHAKE-.05,0,-100,1.32,.2],[q.JUMP,0,-50,.86,.18],[11.4,0,0,.76,.15],[12.9,0,-30,.74,.2],[q.SAG-.04,0,10,.82,.14],[14.4,0,30,.8,.2],[14.85,0,0,.76,.2],[16.2,-330,30,1.25,.16],[16.78,0,20,.76,.14],[16.9,0,60,.75,.15],[17.95,0,-100,.72,.3],[q.MORN,0,-20,.76,.3],[q.LOOK,0,-40,.78,.2],[q.GLARE,0,-50,.82,.7],[q.THUD-.05,0,20,.8,.12],[q.PULLB,0,-90,.7,.5],[q.US-.05,0,-80,.73,.25],[q.SHEET,0,-50,.72,.3]];
const cam=(t:number):V=>{let v=CAM[0].slice(1,4);for(const k of CAM.slice(1))if(t>=k[0]){const u=k[4]?io((t-k[0])/k[4]):1;v=[lerp(v[0],k[1],u),lerp(v[1],k[2],u),lerp(v[2],k[3],u)];}return v;};
const HIT:V[]=[[q.TANG,10],[q.SPLASH,12],[q.DRAW,26],[q.PLOP,8],...SLAP.map(s=>[s[0],s[0]<6.9?14:10]),[q.STONE,12],[q.SCIS,12],[q.PAPER,12],[q.TWANG,28],[q.PULL[0],12],[q.PULL[1],12],...HANG.map(h=>[h[0],h[1]===6?30:7]),[q.THUD,24],[q.SHEET,16]];
export default makeScene2D(function*(view){const time=createSignal(0);view.fill('#FFB36B');
  view.add(<Draw fn={c=>{const t=Math.min(time(),END-.001);c.save();
    if(t<q.WIDE)cover(c,t);else if(t>=q.HANDS&&t<q.CU1)closeHand(c,t);else if(t>=q.CU1&&t<q.CU2)closeNeela(c,t);else if(t>=q.CU2&&t<q.HANGS)closePeela(c,t);else if(t>=q.PULLB+.1&&t<q.US)queueShot(c,t);else if(t>=20.98&&t<21.4)glare(c,t);
    else{let sx=0,sy=0;for(const [h,a] of HIT){const [x,y]=shake(t,[h],a);sx+=x;sy+=y;}let [cx,cy,z]=cam(t);if(t<1.05)z=lerp(1.9,z,eo((t-q.WIDE)/.28));
      c.save();c.translate(sx,sy);c.scale(z,z);c.translate(-cx,-cy);lane(c,t);pigeons(c,t);if(t<q.THUD)ownLine(c,t);const U=uncleState(t),fr=!!U&&U.clip===undefined&&U.a.y>302&&t>14;
      queue(c,t);if(!fr)uncle(c,t);if(t<20.9)tub(c,t);if(fr)uncle(c,t);
      if(t>=q.THUD-.1){c.save();c.translate(0,lerp(-700,432,raw(t,q.THUD-.1,q.THUD)));c.translate(80,70);c.scale(1.25,1.25);basket24(c,3);c.restore();dust(c,80,508,t-q.THUD,1.6);}
      if(t>1.5&&t<q.PLIP){const b=bub(t);bubbleAt(c,b[0],b[1],b[2],t);}pop21(c,...(bub(q.PLIP).slice(0,2) as [number,number]),t-q.PLIP,66,7);
      fighter24(c,0,t);fighter24(c,1,t);flags(c,t);washing(c,t);sheet(c,t);
      const n=night(t);if(n>0){c.globalCompositeOperation='multiply';c.fillStyle=`rgba(70,70,170,${n*.75})`;c.fillRect(-1800,-1800,3600,4000);c.globalCompositeOperation='source-over';}
      c.restore();
      if(t>q.DRAW&&t<q.DRAW+.3){c.strokeStyle='#FFFFFF';c.lineWidth=12;c.lineCap='round';for(let i=0;i<22;i++){const a=i*TAU/22+.1,r=560+rnd(i,9)*160;c.globalAlpha=1-(t-q.DRAW)/.3;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r*1.3);c.lineTo(Math.cos(a)*(r+500),Math.sin(a)*(r+500)*1.3);c.stroke();}c.globalAlpha=1;}
      const f=t-q.DRAW-.07;if(f>0&&f<.16){c.globalAlpha=1-f/.16;c.fillStyle='#FFFFFF';c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}}
    const k=t<q.WIDE+.85?1:Math.max(0,1-(t-q.WIDE-.85)/.12),w=t<q.WIDE?1+.015*Math.sin(t*30):1;if(k>0){const small=eo((t-q.WIDE)/.2);tag(c,'PALAK MAT',-60*(1-small),lerp(-640,-650,small),lerp(150,104,small),COL.yellow,I,-3,k*w);tag(c,'JHAPAKNA!',lerp(30,0,small),lerp(-430,-505,small),lerp(170,112,small),COL.coral,'#FFFFFF',-3,k*w);}
    c.restore();}}/>);
  yield* time(END,END,linear);});
