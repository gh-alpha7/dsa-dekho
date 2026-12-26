import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {Pose,shake,tag,burst,dust,ladder8,Face18,act22,Act22,helm22,spear22,stuck22,aim22,outline22,even22,archer22,back22,Mood22} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end as number,PI=Math.PI,TAU=PI*2,I=COL.ink,G=430,S=1.05,V1:V=q.V1,V2:V=q.V2,V3:V=q.V3,DR:V[]=q.DRAW;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);},raw=(t:number,a:number,b:number)=>cl((t-a)/(b-a)),seg=(t:number,a:number,b:number)=>io((t-a)/(b-a));
const out=(c:C2,f:string,w=8)=>{c.lineWidth=w*2;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const pathOf=(c:C2,L:V[])=>{c.beginPath();L.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();};
// ---------- the pose, its outline (chalk line = line of the arrows = door), the picture frame
const DANCE:Pose=[-4,4,128,158,-76,-150,80,-16,-5,-2];
const world=(L:V[])=>L.map(p=>[p[0]*S,G+p[1]*S,p[2],p[3]]);
const OUT=world(outline22(DANCE,21,300)),PIN=world(outline22(DANCE,21,100));
const R0=[-330,-262,330,G],RECT=[[R0[0],R0[3]],[R0[0],R0[1]],[R0[2],R0[1]],[R0[2],R0[3]]],FR=even22(RECT,300),FPIN=even22(RECT,100);
const room=(L:V[],M:V[])=>L.map(p=>{let d=10;for(;d<150;d+=5){const x=p[0]+p[2]*d,y=p[1]+p[3]*d;if(M.some(m=>Math.hypot(m[0]-x,m[1]-y)<8&&m[2]*p[2]+m[3]*p[3]<.2))break;}return Math.max(.36,Math.min(.74,d/2/78));});
const PSZ=room(PIN,OUT);
const along=(L:V[],k:number):V=>{const n=L.length,i=Math.min(n-1,Math.floor(cl(k)*n)),a=L[i%n],b=L[(i+1)%n],u=cl(k)*n-i;return [lerp(a[0],b[0],cl(u)),lerp(a[1],b[1],cl(u))];};
const pen=(t:number,i:number)=>{const [a,b]=DR[i];const u=raw(t,a,b);return u<.5?u*u*1.6+u*.2:1-((1-u)*(1-u)*1.6+(1-u)*.2);};
function chalk(c:C2,L:V[],k:number){if(k<=0)return;c.lineJoin=c.lineCap='round';const go=()=>{c.beginPath();const n=Math.floor(k*L.length);for(let i=0;i<=Math.min(n,L.length-1);i++)i?c.lineTo(L[i][0],L[i][1]):c.moveTo(L[i][0],L[i][1]);const e=along(L,k);if(k>=1)c.closePath();else c.lineTo(e[0],e[1]);};
  go();c.lineWidth=17;c.strokeStyle='rgba(110,60,10,.35)';c.stroke();c.lineWidth=11;c.strokeStyle='#FFFFFF';c.stroke();}
// ---------- volley 1: 97 places on the wall, away from the man; pot, balloon and helmet have their own
const POT:V=[-300,-585],BAL:V=[235,-650],HELM:V=[330,-300];
const HIT1:V[]=(()=>{const L:V[]=[POT,BAL,HELM];let i=0;while(L.length<100){i++;const x=rnd(i,1)*1240-620,y=rnd(i,2)*860-470;if((x/205)**2+((y-170)/375)**2<1||Math.hypot(x-HELM[0],y-HELM[1])<120)continue;if(L.length<95&&L.some(p=>Math.hypot(p[0]-x,p[1]-y)<52))continue;L.push([x,y]);}return L;})();
const wob=(u:number)=>u<0?0:Math.sin(u*70)*.28*Math.exp(-u*11);
function flying(c:C2,tx:number,ty:number,u:number,i:number,far=1){const x0=far?(tx<0?-1:1)*(560+rnd(i,31)*380):tx*.5+(rnd(i,31)-.5)*1100,y0=1050,k=u,bu=(q:number)=>far?Math.sign(x0)*Math.sin(q*PI)*170:0,x=lerp(x0,tx,k)+bu(k),y=lerp(y0,ty,k)-Math.sin(k*PI)*(far?60:260),k2=Math.max(0,k-.06),X=lerp(x0,tx,k2)+bu(k2),Y=lerp(y0,ty,k2)-Math.sin(k2*PI)*(far?60:260);c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));const z=lerp(2.3,1,k);c.scale(z,z);stuck22(c,i,74);c.restore();}
/** arrows in the wall. fall = time at which they all rattle down */
function volley(c:C2,t:number,T:V,at:(i:number)=>V,fall:number,fly=.24,size:V|null=null){for(let i=0;i<T.length;i++){const h=T[i],p=at(i);if(t<h-fly)continue;if(t<h){flying(c,p[0],p[1],(t-h+fly)/fly,i);continue;}
  let a=p[2]+wob(t-h),x=p[0],y=p[1];const u=t-fall-rnd(i,7)*.13;if(u>0){const fl=G+18+rnd(i,8)*150,y1=y+1900*u*u;y=Math.min(fl,y1);x+=(rnd(i,9)-.5)*90*Math.min(u,.5);a=lerp(a,rnd(i,6)*.5-.25+(i%2?PI:0),cl(u*2.4));}
  c.save();c.translate(x,y);c.rotate(a);const z=size?lerp(size[i],.8,cl(u*3)):1;c.scale(z,z);stuck22(c,i,i<3&&T===V1?80:62);c.restore();}}
const at1=(i:number):V=>[HIT1[i][0],HIT1[i][1],Math.atan2(HIT1[i][1]-120,HIT1[i][0]*1.1)*.0+PI/2+(rnd(i,5)-.5)*1.1-HIT1[i][0]*.0009];
const at2=(i:number):V=>[PIN[i][0],PIN[i][1],Math.atan2(PIN[i][3],PIN[i][2])];
const at3=(i:number):V=>[FPIN[i][0],FPIN[i][1],Math.atan2(FPIN[i][3],FPIN[i][2])];
// ---------- scenery
function sky(c:C2,t:number){const g=c.createLinearGradient(0,-1400,0,200);g.addColorStop(0,'#1E9BE8');g.addColorStop(1,'#BDF0FF');c.fillStyle=g;c.fillRect(-2000,-2400,4000,4400);c.fillStyle='#FFFFFF';for(const [x,y,s] of [[-420,-760,1.2],[300,-980,1.5],[560,-690,.8]])for(const [a,b,r] of [[0,0,56],[-60,14,38],[58,16,42],[16,-26,40]]){c.beginPath();c.arc(x+a*s+t*7,y+b*s,r*s,0,TAU);c.fill();}}
const WT=-500;
function stone(c:C2){c.fillStyle='#F3B24A';c.fillRect(-1300,WT,2600,G-WT+4);for(let r=0;r<11;r++){const y=WT+r*85;for(let i=-9;i<10;i++){const x=i*150+(r%2?75:0),k=rnd(i+20,r);c.fillStyle=k<.25?'#FFC566':k>.8?'#E39E36':'#F3B24A';c.fillRect(x+5,y+5,140,75);c.fillStyle='rgba(255,240,200,.45)';c.fillRect(x+5,y+5,140,6);}}c.strokeStyle='rgba(150,85,15,.55)';c.lineWidth=5;c.beginPath();for(let r=0;r<11;r++){const y=WT+r*85;c.moveTo(-1300,y);c.lineTo(1300,y);for(let i=-9;i<10;i++){const x=i*150+(r%2?75:0);c.moveTo(x,y);c.lineTo(x,y+85);}}c.stroke();}
function wall(c:C2){c.beginPath();c.moveTo(-1300,G);c.lineTo(-1300,WT);for(let x=-1300;x<1300;x+=200){c.lineTo(x,WT-85);c.lineTo(x+116,WT-85);c.lineTo(x+116,WT);c.lineTo(x+200,WT);}c.lineTo(1300,G);c.closePath();c.lineWidth=16;c.strokeStyle=I;c.stroke();c.fillStyle='#F3B24A';c.fill();stone(c);c.fillStyle='#FFC566';for(let x=-1300;x<1300;x+=200)c.fillRect(x+7,WT-78,102,18);c.fillStyle='rgba(150,85,15,.4)';c.fillRect(-1300,WT-2,2600,9);}
function ground(c:C2){c.fillStyle='#FFDF9E';c.fillRect(-2000,G,4000,1800);c.fillStyle='rgba(170,95,20,.35)';c.fillRect(-2000,G,4000,26);c.fillStyle=I;c.fillRect(-2000,G-4,4000,8);c.fillStyle='rgba(205,140,50,.5)';for(let i=0;i<60;i++){c.beginPath();c.ellipse(rnd(i,41)*2200-1100,G+60+rnd(i,42)*700,14+rnd(i,43)*30,5,0,0,TAU);c.fill();}}
function outside(c:C2,t:number){const g=c.createLinearGradient(0,-300,0,300);g.addColorStop(0,'#35B6F2');g.addColorStop(1,'#E2FAFF');c.fillStyle=g;c.fillRect(-700,-700,1400,1300);c.fillStyle='#FFF6B8';c.beginPath();c.arc(120,-60,60,0,TAU);c.fill();c.fillStyle='#8FE388';c.beginPath();c.moveTo(-700,190);c.quadraticCurveTo(-200,60,120,170);c.quadraticCurveTo(400,90,700,200);c.lineTo(700,600);c.lineTo(-700,600);c.fill();c.fillStyle='#4FC463';c.fillRect(-700,265,1400,400);c.fillStyle='#FFE7B0';c.beginPath();c.moveTo(-90,G+8);c.lineTo(90,G+8);c.lineTo(40,265);c.lineTo(10,265);c.fill();}
function pot(c:C2,x:number,y:number){c.save();c.translate(x,y);c.beginPath();c.ellipse(0,-46,54,48,0,0,TAU);out(c,'#D9572B',8);c.beginPath();c.roundRect(-34,-108,68,20,8);out(c,'#F07A45',8);c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-22,-60,8,18,.4,0,TAU);c.fill();c.restore();}
function shards(c:C2,x:number,y:number,u:number,col:string,n=11){if(u<0||u>.8)return;for(let i=0;i<n;i++){const a=i*TAU/n+.3,v=380+rnd(i,51)*340;c.save();c.translate(x+Math.cos(a)*v*u,y+Math.sin(a)*v*u-250*u+1500*u*u);c.rotate(a+u*14);c.beginPath();c.moveTo(-18,-12);c.lineTo(20,-8);c.lineTo(2,20);c.closePath();out(c,col,5);c.restore();}}
// ---------- people
const KNEES:Pose=[2,2,40,152,-40,-152,16,-22,-16,22],PATS:Pose=[0,10,30,-30,-30,30,10,2,-10,-2],STAND:Pose=[0,0,20,36,-20,-8,10,0,-12,-6],LOOKP:Pose=[-6,-6,30,140,-30,-60,12,2,-14,-10],KISS:Pose=[-10,-4,60,172,-34,-50,16,0,-14,-12],MWAH:Pose=[-14,-14,116,124,-60,-90,20,0,-18,-14],POKE:Pose=[12,4,84,88,-40,-20,26,0,-20,-32],JUMPP:Pose=[4,-6,128,158,-76,-150,60,-40,-10,-60],WAVEP:Pose=[0,-4,112,150,-40,-20,12,2,-12,-6],HELLO:Pose=[-4,2,40,60,-30,-150,10,0,-12,-6];
const UP:Pose=[-8,-4,150,170,-40,-20,22,0,-22,-20],SLASH:Pose=[20,4,74,70,-60,-30,44,4,-30,-44],RAGE:Pose=[10,-4,40,130,-40,-130,20,-10,-20,-16],LIFT:Pose=[-12,-6,60,150,-60,-150,86,-20,-6,-4],STAMP:Pose=[16,8,30,90,-30,-90,34,-6,-22,-26],PAINT:Pose=[10,2,80,84,-50,-120,30,0,-26,-26],DROP:Pose=[8,10,10,4,-14,-10,12,0,-12,-8],RUNP:Pose=[40,-20,80,84,-60,-20,60,-30,-40,-90],RUNQ:Pose=[40,-20,80,84,-60,-20,-20,-70,50,-10],SPLAT:Pose=[0,0,120,165,-120,-165,40,10,-40,-10],HMM:Pose=[6,8,40,168,-24,60,12,0,-12,-6],NO:Pose=DANCE;
const LEANP:Pose=[34,10,80,70,40,60,10,0,-10,0],HAMM:Pose=[8,-14,120,150,60,120,10,-4,-10,-6];
type KF=[number,number,number,number,Pose,number?];
const MK:KF[]=[[0,0,G,0,KNEES],[1.75,0,G,0,KNEES],[1.87,0,G,0,PATS],[3.25,0,G,0,STAND],[3.5,0,G,0,STAND],[3.68,0,G,0,DANCE],[9.0,0,G,0,DANCE],[9.25,0,G,0,STAND],[9.5,-318,G,0,LOOKP,2],[q.KISS-.14,-318,G,0,LOOKP],[q.KISS,-318,G,0,KISS],[q.KISS+.08,-318,G,0,KISS],[q.KISS+.2,-318,G,0,MWAH],[10.08,-318,G,0,MWAH],[10.18,-318,G,0,LOOKP],[q.TOK,-288,G,0,POKE,1],[10.42,-288,G,0,POKE],[10.6,-318,G,0,LOOKP],[11.45,-318,G,0,LOOKP],[11.6,-170,G-120,0,JUMPP],[q.HOP,0,G,0,DANCE,1],[11.86,0,G,0,DANCE],[q.WAVE,0,G-45,0,DANCE],[12.12,0,G-60,0,WAVEP],[12.4,0,G-60,0,WAVEP],[12.58,300,G-60,0,STAND,1]];
const CK:KF[]=[[0,338,G,0,UP],[.68,338,G,0,UP],[.75,330,G,0,SLASH,1],[1.2,345,G,0,SLASH],[1.45,350,G,0,STAND],[1.75,352,G,0,RAGE],[q.ANGRY,320,G,0,RAGE],[2.64,320,G,0,LIFT],[2.7,320,G,0,LIFT],[q.STOMP,310,G,0,STAMP,1],[2.86,310,G,0,STAMP],[q.CHALK,322,G,0,HMM],[3.12,322,G,0,HMM],[3.25,330,G,0,PAINT],[5.2,330,G,0,PAINT],[q.WALL,352,G,0,UP],[6.42,352,G,0,UP],[6.5,340,G,0,SLASH,1],[6.9,345,G,0,SLASH],[7.2,365,G,0,STAND],[8.7,365,G,0,STAND],[8.9,405,G,0,DROP],[11.3,405,G,0,DROP],[11.5,415,G,0,STAND],[12.4,435,G,0,STAND],[12.62,470,G,-.08,RAGE],[12.75,480,G,-.1,RAGE],[q.BONK,28,G,0,SPLAT,1],[13.55,28,G,0,SPLAT],[13.8,150,G,.12,DROP],[q.THINK,232,G,0,HMM],[q.POSE,232,G,0,HMM],[14.52,232,G,0,DANCE],[14.6,232,G,0,DANCE],[14.72,110,G-120,0,DANCE],[14.86,0,G-22,0,DANCE,1],[14.9,0,G,0,DANCE,1]];
function kf(K:KF[],t:number):{x:number,y:number,r:number,p:Pose}{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i],u=cl((t-a[0])/Math.max(.001,b[0]-a[0])),k=b[5]===1?u*u:b[5]===2?io(u):eo(u);return {x:lerp(a[1],b[1],k),y:lerp(a[2],b[2],k),r:lerp(a[3],b[3],k),p:a[4].map((v,n)=>lerp(v,b[4][n],k))};}
const around=(t:number,T:V,at:(i:number)=>V,cx:number,cy:number):V=>{let i=0;while(i<T.length-1&&T[i]<t)i++;const p=at(i),d=Math.hypot(p[0]-cx,p[1]-cy)||1;return [(p[0]-cx)/d,(p[1]-cy)/d];};
function mFace(t:number):Face18{
  if(t<q.FIRE[0])return {look:[Math.sin(t*20)*.9,-.1],turn:.05,mouth:'clack',big:1.1};if(t<q.EYE)return {shut:1,turn:.05,mouth:'clack'};if(t<1.87)return {shut:[1,0],turn:.05,look:[0,.2],mouth:'flat'};
  if(t<3.45)return {look:[.7,.1],turn:.6,mouth:'o'};if(t<6.6)return {look:[t<5.2?.8:0,0],turn:.4,mouth:'grin',shut:t<3.62?0:t<3.95?2:0};
  if(t<9.05){const l=around(t,V2,at2,0,30);return {look:t<8.75?[l[0]*1.05,l[1]]:[0,0],turn:t<8.75?.3+l[0]*.4:.2,mouth:t<8.75?'grin':'smug',big:1.04};}
  if(t<9.6)return {look:[.9,-.1],turn:.8,mouth:'o'};if(t<q.KISS)return {look:[.9,-.1],turn:.8,mouth:'soft'};if(t<10.1)return {shut:2,turn:.6,mouth:'gulp'};if(t<10.5)return {look:[1,.2],turn:.8,mouth:'soft'};if(t<11.45)return {look:[1,.1],turn:.8,mouth:'o',big:1.05};return {look:[.2,0],turn:.3,mouth:'grin',shut:t>12.1&&t<12.6?2:0};}
function cFace(t:number):Face18{const red=t<1.6?0:t<q.ANGRY?.4:t<3.2?1:t<5.2?.45:0,b=1;
  if(t<.7)return {look:[1,0],turn:.7,mouth:'smug',brow:b};if(t<1.2)return {look:[1,-.1],turn:.8,mouth:'aaa',brow:b};if(t<1.62)return {look:[.3,-1],turn:.3,mouth:'o',big:1.05};if(t<3.2)return {look:[t<q.ANGRY?1:0,.1],turn:t<q.ANGRY?.7:.1,mouth:'rage',brow:b,red};
  if(t<5.2)return {look:[1,.1],turn:.8,mouth:t>4.7?'aaa':'clack',brow:b,red};if(t<6.5)return {look:[1,0],turn:.7,mouth:'smug',brow:b};if(t<7)return {look:[1,0],turn:.8,mouth:'aaa',brow:b};if(t<8.75)return {look:[1,0],turn:.8,mouth:'smug',brow:.6};
  if(t<11)return {look:t<9.25?[1,.1]:[.9,.1],turn:.8,mouth:'aaa',big:1.08};if(t<12.4)return {look:[1,.1],turn:.8,mouth:'o',big:1.1};if(t<q.BONK)return {look:[1,0],turn:.9,mouth:'rage',brow:b,red:.8};if(t<13.95)return {spin:t*13,mouth:'o',turn:.2};
  if(t<14.18)return {look:[1,.2],turn:.8,mouth:'flat',lid:.25};if(t<q.POSE)return {look:[0,0],turn:.05,mouth:t>14.3?'o':'flat',big:t>14.3?1.08:1};if(t<q.KLANG-.1)return {look:[.2,0],turn:.2,mouth:'smug',brow:.5};
  if(t<15.3)return {shut:2,turn:.2,mouth:'clack'};if(t<15.72)return {look:[0,.7],turn:.2,mouth:'rage',brow:b,red:.4};if(t<DR[1][0])return {look:[.4,-1],turn:.4,mouth:'o'};
  if(t<17.25){const p=along(FR,pen(t,1)),d=Math.hypot(p[0]+20,p[1]+10);return {look:[(p[0]+20)/d,(p[1]+10)/d],turn:.2+.5*(p[0]+20)/d,mouth:t<16.6?'flat':t<17.1?'o':'aaa',big:1+.12*raw(t,16.4,17.2)};}
  if(t<18.35)return {look:[0,.6],turn:.1+Math.sin(t*28)*.9,mouth:'aaa',big:1.1};if(t<q.LOOSE){const l=around(t,V3,at3,0,0);return {look:l,turn:.2+l[0]*.5,mouth:'clack',big:1.12};}if(t<q.HOME)return {look:[0,.6],turn:.1,mouth:'aaa',big:1.15};
  if(t<20.45)return {look:[Math.sin(t*9)>0?1:.2,.1],turn:.2,mouth:'flat',lid:.35,brow:1};if(t<21.2)return {look:[1,.3],turn:.4,mouth:'flat',lid:.4,brow:1};if(t<21.95)return {look:[.9,.5],turn:.6,mouth:'flat',lid:.3,brow:.5};if(t<22.4)return {look:[1,0],turn:.7,mouth:'o'};return {look:[t<23?1:.8,t<23?0:.6],turn:.6,mouth:t>23.05?'aaa':'grin',shut:t>23.05?2:0,big:1.45};}
const hand=(a:any)=>a.to(a.j.fF) as V;
function steam(c:C2,x:number,y:number,t:number,a:number){for(const s of[-1,1])for(let i=0;i<4;i++){const u=((t*2.6+i/4)%1);c.globalAlpha=(1-u)*a;c.fillStyle='#FFFFFF';c.beginPath();c.arc(x+s*(74+u*90),y-10-u*34,10+u*24,0,TAU);c.fill();}c.globalAlpha=1;}
function stars(c:C2,x:number,y:number,t:number){for(let i=0;i<5;i++){const a=t*8+i*TAU/5;c.save();c.translate(x+Math.cos(a)*112,y+Math.sin(a)*30);c.beginPath();for(let k=0;k<10;k++){const r=k%2?10:24,e=k*TAU/10+t*4;c.lineTo(Math.cos(e)*r,Math.sin(e)*r);}c.closePath();out(c,COL.yellow,4);c.restore();}}
function man(c:C2,t:number){const o=kf(MK,t),a:Act22={x:o.x,y:o.y,s:S,dir:1,rot:o.r,p:o.p,f:mFace(t)};
  if(t<q.EYE){const k=t<q.FIRE[0]?1:1.3;a.x+=Math.sin(t*50)*3*k;a.p=[...o.p];for(const [i,s] of [[6,1],[7,-1],[8,-1],[9,1]])a.p[i]+=Math.sin(t*44+i)*7*s;}
  if(t>1.87&&t<2.0)a.p=[...o.p].map((v,i)=>i>1&&i<6?v+Math.sin(t*50+i)*22:v);
  if(t>=q.TOK-.08&&t<10.42)a.F=[lerp(-160,-118,back((t-q.TOK+.08)/.1)),92];
  if(t>q.WAVE+.1&&t<12.4){a.p=[...o.p];a.p[3]+=Math.sin(t*26)*30;}
  if(t>3.68&&t<6.7)a.y+=0;const z=t>11.86&&t<13.2?lerp(1,.66,eo((t-11.86)/.2)):1;a.s=S*z;act22(c,0,a,t);
  if(t>q.KISS+.1&&t<10.2)heart(c,-200+60*(t-q.KISS),-40-160*(t-q.KISS),1);
  if(t>3.68&&t<4.0)glint(c,28,58,(t-3.68)/.32);}
function heart(c:C2,x:number,y:number,s:number){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,26);c.bezierCurveTo(-60,-14,-26,-50,0,-20);c.bezierCurveTo(26,-50,60,-14,0,26);c.closePath();out(c,'#FF3D6E',6);c.restore();}
function glint(c:C2,x:number,y:number,u:number){const k=Math.sin(cl(u)*PI)*70;c.save();c.translate(x,y);c.rotate(u*1.2);c.fillStyle='#FFFFFF';c.strokeStyle=I;c.lineWidth=6;c.beginPath();for(let n=0;n<8;n++){const e=n*PI/4,R=n%2?k*.2:k;c.lineTo(Math.cos(e)*R,Math.sin(e)*R);}c.closePath();c.stroke();c.fill();c.restore();}
function boss(c:C2,t:number){const o=kf(CK,t),stuck=t>=14.86,dir=stuck||(t>=q.THINK-.1&&t>14.5)?1:-1,a:Act22={x:o.x,y:o.y,s:S,dir,rot:o.r,p:o.p,f:cFace(t)};
  if(t>q.STOMP-.3&&t<3.2||t>1.75&&t<q.ANGRY)a.x+=Math.sin(t*70)*2.5;
  if(t>12.7&&t<q.BONK){const r=Math.sin(t*46);a.p=RUNP.map((v,i)=>lerp(v,RUNQ[i],.5+.5*r));a.y-=Math.abs(r)*14;}
  if(t>=q.BONK&&t<13.55){a.s=S;const u=t-q.BONK;a.y+=0;c.save();c.translate(28,G);c.scale(1+.14*Math.exp(-u*9),1);c.translate(-28,-G);}
  if(stuck){const w=t>15.25&&t<15.75?1:t>16.6&&t<17.3?.6:t>17.95&&t<18.5?.9:t>=18.5&&t<q.HOME?.35:0;a.rot=Math.sin(t*34)*.035*w+(t<15.2?.06*Math.sin((t-14.9)*60)*Math.exp(-(t-14.9)*12):0);a.p=[...DANCE];a.p[7]+=Math.sin(t*30)*16*w;a.p[2]+=Math.sin(t*36)*8*w;a.p[4]-=Math.sin(t*36)*8*w;}
  // spear
  const helm=t<1.36,sp=t<q.BONK&&!stuck;let tip:V|null=null;
  if(t>=3.12&&t<5.2){tip=t<DR[0][0]?[lerp(160,OUT[0][0],seg(t,3.12,DR[0][0])),lerp(200,OUT[0][1],seg(t,3.12,DR[0][0]))]:t<DR[0][1]?along(OUT,pen(t,0)):(()=>{const e=[150,120],k=eo((t-DR[0][1])/.09);let d=0;for(const h of q.TAP)d+=Math.exp(-Math.pow((t-h)*22,2));return [lerp(OUT[0][0],168,k)-d*26+26,lerp(OUT[0][1],e[1],k)];})();
    a.F=[lerp(a.x-60,tip[0],.36),lerp(G-250,tip[1],.36)];const d=Math.hypot(a.F[0]-a.x,a.F[1]-(G-300)),m=185;if(d>m){a.F=[a.x+(a.F[0]-a.x)*m/d,G-300+(a.F[1]-G+300)*m/d];}}
  
  if(sp&&!tip&&t<12.5){const up=t<.72?1-seg(t,.66,.72):t>6.2&&t<6.5?seg(t,6.25,6.38)*(1-seg(t,6.42,6.5)):0,idle=(t>1.3&&t<3.12)||(t>7.05)?1:0;if(up>.5)a.F=[a.x-122,G-440];else if(idle)a.F=[a.x-132,G-235];else a.F=[a.x-108,G-330];}
  const A=act22(c,1,a,t,helm);if(t>=q.BONK&&t<13.55)c.restore();
  if(sp){const h=hand(A);let ang:number;
    if(tip)spear22(c,tip,h,Math.max(560,Math.hypot(h[0]-tip[0],h[1]-tip[1])+90),1);
    else{ang=t<1.4?lerp(-1.65,-1.85,seg(t,.66,.76))+seg(t,1.1,1.4)*.15:t<3.12?-1.7:t<6.6?lerp(-1.65,-1.85,seg(t,6.42,6.51)):t<8.7?lerp(-1.85,-1.7,seg(t,6.9,7.2)):t<12.5?lerp(-1.7,-1.82,seg(t,8.7,8.9)):lerp(-1.82,-3.1,seg(t,12.6,12.75));
      const L=t>12.6?lerp(230,330,seg(t,12.6,12.75)):230;c.save();if(t>12.6){c.beginPath();c.rect(-52,-900,2000,2000);c.clip();}spear22(c,[h[0]+Math.cos(ang)*L,h[1]+Math.sin(ang)*L],h,560,t<q.CHALK?0:back((t-q.CHALK)/.14));c.restore();}}
  const hd=A.to(A.j.hd) as V;if(t>q.ANGRY-.2&&t<3.15)steam(c,hd[0],hd[1],t,cl((t-2.3)*6));if(t>13.35&&t<13.98)stars(c,hd[0],hd[1]-92,t);
  if(t>14.3&&t<14.55){c.save();c.translate(hd[0]+100,hd[1]-110);const k=back((t-14.3)/.12);c.scale(k,k);c.strokeStyle=COL.yellow;c.lineWidth=11;c.lineCap='round';for(let i=0;i<7;i++){const e=-PI*1.15+i*PI*1.3/6;c.beginPath();c.moveTo(Math.cos(e)*50,Math.sin(e)*50);c.lineTo(Math.cos(e)*72,Math.sin(e)*72);c.stroke();}c.beginPath();c.arc(0,0,36,0,TAU);out(c,COL.yellow,6);c.restore();}
  if(t>1.36&&t<q.V1[2]){const u=(t-1.36)/(q.V1[2]-1.36);c.save();c.translate(lerp(a.x-6,HELM[0],u),lerp(G-405,HELM[1]+16,u)-Math.sin(u*PI)*70);c.rotate(-u*.5);c.scale(-S,S);helm22(c,t);c.restore();}
  return A;}
function pinned(c:C2,t:number){const u0=t-q.V1[2];if(u0<0)return;const u=Math.max(0,t-q.STOMP-.06),y=Math.min(G+40,HELM[1]+16+1900*u*u);if(t>3.6)return;c.save();c.translate(HELM[0]+u*30,y);c.rotate(-.5+wob(u0)*.8+Math.min(u*3,.5));c.scale(-S,S);helm22(c,t);c.restore();}
// the man on top of the wall
function topMan(c:C2,t:number):V|null{if(t<q.TOP-.05||t>19.6)return null;const p=t<DR[1][0]?[lerp(160,FR[0][0],seg(t,15.85,DR[1][0])),lerp(-420,FR[0][1],seg(t,15.85,DR[1][0]))]:t<DR[1][1]?along(FR,pen(t,1)):[lerp(FR[0][0],420,seg(t,DR[1][1],17.3)),lerp(FR[0][1],-800,seg(t,DR[1][1],17.3))];
  const x=t>17.1?258:lerp(170,p[0]*.55+60,seg(t,15.85,16.05)),u=back((t-q.TOP+.05)/.22),a:Act22={x,y:lerp(60,-395,u)+seg(t,17.1,17.3)*185,s:S,dir:p[0]<x?-1:1,p:t<17.3?LEANP:STAND,f:t<DR[1][1]?{look:[.7,.8],turn:.6,mouth:'soft',lid:.3}:{look:[.3,.6],turn:.3,mouth:'smug',lid:.3}},dx=p[0]-x,dy=p[1]+640,d=Math.hypot(dx,dy)||1;
  a.F=t<17.1?[x+dx/d*120,-690+dy/d*110]:[x+120,-520];const h=a.F;if(t>17.2)spear22(c,[p[0],p[1]],h,900,1,true);act22(c,0,a,t);return t>17.2?null:[p[0],p[1],h[0],h[1]];}
// ---------- the hole and what is behind it
function hole(c:C2,t:number){c.save();pathOf(c,OUT);c.clip();outside(c,t);
  const u=raw(t,q.DOOR,q.THUD);if(u<1){const k=1-u*u;c.save();c.translate(0,G);c.scale(1,Math.max(.03,k));c.translate(0,-G);pathOf(c,OUT);c.save();c.clip();stone(c);c.fillStyle=`rgba(60,25,0,${.55*u})`;c.fillRect(-700,-700,1400,1300);c.restore();pathOf(c,OUT);c.lineWidth=12;c.strokeStyle=I;c.stroke();c.restore();}
  if(t<13.3&&t>11.86){man(c,t);}
  if(t>=q.BONK-.02&&t<13.7){const f=(t-q.BONK)/.45,z=lerp(1,.25,eo(f)),x=lerp(0,-70,f),y=lerp(120,-120,f);if(f<1){c.save();c.translate(x,y);c.scale(z,z);c.rotate(-.5);spear22(c,[-150,0],[200,0],480,1);c.restore();}}
  if(t>=q.THUD)dust(c,0,G,t-q.THUD,1.5);
  pathOf(c,OUT);c.lineWidth=44;c.strokeStyle='#A3621A';c.stroke();c.lineWidth=16;c.strokeStyle='#7A430C';c.stroke();c.restore();}
function crack(c:C2,L:V[],k:number){if(k<=0)return;c.strokeStyle=I;c.lineWidth=9;c.lineJoin='round';c.beginPath();const n=Math.floor(k*L.length);for(let i=0;i<n;i++){const j=(i%4-1.5)*3.4*(i%2?1:-1);const p=L[i];i?c.lineTo(p[0]+p[2]*j,p[1]+p[3]*j):c.moveTo(p[0],p[1]);}c.stroke();}
function motes(c:C2,t:number,a:number,b:number,L:V[]){for(let i=0;i<26;i++){const s=a+rnd(i,61)*(b-a),u=t-s;if(u<0||u>.55)continue;const p=L[Math.floor(rnd(i,62)*L.length)];c.globalAlpha=1-u/.55;c.fillStyle='#FFF0CF';c.beginPath();c.arc(p[0]+(rnd(i,63)-.5)*30,p[1]+700*u*u,5+rnd(i,64)*8,0,TAU);c.fill();}c.globalAlpha=1;}
// ---------- the yard
function yard(c:C2,t:number){sky(c,t);
  if(t<q.V1[1]){const y=BAL[1]+Math.sin(t*4)*8;c.strokeStyle=I;c.lineWidth=5;c.beginPath();c.moveTo(BAL[0],y+58);c.quadraticCurveTo(BAL[0]+18,y+110,BAL[0]-4,WT-60);c.stroke();c.beginPath();c.ellipse(BAL[0],y,50,60,0,0,TAU);out(c,'#FF3347',8);c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.ellipse(BAL[0]-18,y-22,8,16,.5,0,TAU);c.fill();}
  const sp=topMan(c,t);wall(c);ground(c);
  const open=t>=q.DOOR,loose=t>=q.LOOSE;
  const slab=()=>{if(open)hole(c,t);chalk(c,OUT,pen(t,0));if(!open)crack(c,OUT,t<q.KISS?0:t<q.TOK?.09*raw(t,q.KISS,q.TOK):lerp(.09,1,raw(t,q.TOK,10.92)));
    if(t>q.CROWD&&t<17.3)volley(c,t,V2,at2,q.BONK+.04,.24,PSZ);chalk(c,FR,pen(t,1));};
  if(t<q.V1[0])pot(c,POT[0],POT[1]);pot(c,-500,POT[1]);
  if(t<5){volley(c,t,V1,at1,q.STOMP+.02);pinned(c,t);shards(c,POT[0],POT[1]-40,t-q.V1[0],'#D9572B');shards(c,BAL[0],BAL[1],t-q.V1[1],'#FF3347',7);burst(c,BAL[0],BAL[1],t-q.V1[1],70);}
  if(!loose){slab();motes(c,t,9.75,11.2,OUT);
    if(t<11.86)man(c,t);boss(c,t);
    if(t>17.9)volley(c,t,V3,at3,99,.2);}
  else{const u=(t-q.LOOSE)/(q.HOME-q.LOOSE);c.save();pathOf(c,RECT);c.clip();outside(c,t);c.restore();dust(c,0,G,t-q.LOOSE,1.4);c.save();const z=1+u*u*.75;c.translate(0,G);c.rotate(Math.sin(u*9)*.05);c.scale(z,z);c.translate(0,-G+u*u*120);pathOf(c,RECT);out(c,'#F3B24A',10);c.save();c.clip();stone(c);c.restore();slab();boss(c,t);volley(c,t,V3,at3,99);c.restore();}
  if(sp)spear22(c,[sp[0],sp[1]],[sp[2],sp[3]],1150,1,true);
  dust(c,310,G,t-q.STOMP,1.3);burst(c,28,150,t-q.BONK,190);for(const s of[-1,1])burst(c,s*178,s<0?118:86,t-q.KLANG,84);
  for(const [h,x] of [[q.TOK,-116]] as V[]){const u=t-h;if(u>0&&u<.25){c.strokeStyle='#FFFFFF';c.lineWidth=8;c.beginPath();c.arc(x+8,92,16+u*200,0,TAU);c.globalAlpha=1-u*4;c.stroke();c.globalAlpha=1;}}
  const l=t-q.TING;if(l>=0&&l<.4){const p=PIN[99];glint(c,p[0],p[1],l/.4);}}
// ---------- the hundred faces, exactly 10 x 10
function crowd(c:C2,t:number,m:Mood22,a:number,ohh:number,nod:V){const g=c.createLinearGradient(0,-960,0,960);g.addColorStop(0,'#35B6F2');g.addColorStop(.45,'#D9F7FF');g.addColorStop(1,'#FFDF9E');c.fillStyle=g;c.fillRect(-540,-960,1080,1920);
  for(let r=0;r<10;r++)for(let i=0;i<10;i++){const s=.74+r*.012,d=(rnd(i,r+70))*.05,on=t>ohh+d,u=t-a;let n=0;for(const h of nod)n+=Math.exp(-Math.pow((t-h-d*.4)*17,2));
    const x=(i-4.5)*103+(r%2?20:-20),y=-800+r*178+(m==='proud'?-Math.abs(Math.sin(u*13+(i+r)*.5))*22:on?-Math.sin(raw(t,ohh+d,ohh+d+.16)*PI)*34:0);
    archer22(c,x,y,s,m==='proud'?'proud':on?'ohh':'blank',{nod:n,blink:!on&&t>ohh-.17&&t<ohh-.1,look:on?[0,-.3]:[((i*7+r*3)%3-1)*.8,0],thumb:m==='proud'?back((u-.02)/.16):0});}}
/** backs of the front row, screen units */
function backs(c:C2,t:number){const k=t<2.1?1-seg(t,1.75,2.0):t>6.2&&t<10?1-seg(t,7.6,8.4):t>17.9&&t<19.75?1:0;if(k<=0)return;const f=q.FIRE as V,pull=Math.max(...f.map(h=>t<h?seg(t,h-.3,h-.05):1-raw(t,h,h+.06)));for(let i=0;i<5;i++)back22(c,(i-2)*232,lerp(1180,700,k)+Math.abs(i-2)*-14+Math.sin(t*5+i*2)*5,1,t<.75?1:pull,i);}
// ---------- at home
const HP:V=[-290,-160],HS=.48;
function home(c:C2,t:number){const g=c.createLinearGradient(0,-960,0,G);g.addColorStop(0,'#0F6E80');g.addColorStop(1,'#2A9C9C');c.fillStyle=g;c.fillRect(-1500,-1500,3000,1500+G);c.fillStyle='rgba(255,255,255,.08)';for(let x=-1200;x<1200;x+=120)c.fillRect(x,-1500,60,1500+G);c.fillStyle='#A8622A';c.fillRect(-1500,G,3000,1500);c.fillStyle='#C67A3A';for(let i=0;i<8;i++)c.fillRect(-1500,G+14+i*92,3000,78);c.fillStyle='#FFFFFF';c.fillRect(-1500,G-46,3000,46);c.fillStyle=I;c.fillRect(-1500,G-50,3000,7);c.fillRect(-1500,G-3,3000,7);
  c.beginPath();c.ellipse(0,G+90,420,54,0,0,TAU);out(c,'#7A3FD1',7);c.beginPath();c.ellipse(0,G+90,330,38,0,0,TAU);c.lineWidth=8;c.strokeStyle='#FFD21F';c.stroke();
  // window with archers
  const wx=300,wy=-170,w=250,wh=330;c.save();c.beginPath();c.rect(wx-w/2,wy-wh/2,w,wh);c.fillStyle='#7FD8FF';c.fill();c.clip();c.fillStyle='#8FE388';c.fillRect(wx-w,wy+90,w*2,200);
  const A=[[0,0],[-1,.12],[1,.2],[-.5,.32],[.5,.4],[-1,.5],[1,.56],[0,.62]];for(let i=7;i>=0;i--){const row=i<3?0:i<5?1:2,[ox,dl]=A[i],u=back((t-q.PEEP-dl)/.2);if(t<q.PEEP+dl)continue;const on=t>q.OHH3+rnd(i,71)*.05;let n=0;for(const z of q.NOD3)n+=Math.exp(-Math.pow((t-z)*17,2));
    archer22(c,wx+ox*(row===1?74:78),lerp(wy+260,wy+82-row*88,u),.56,on?'ohh':'blank',{look:[-1,.35],nod:n});}
  c.restore();c.beginPath();c.rect(wx-w/2,wy-wh/2,w,wh);c.lineWidth=32;c.strokeStyle=I;c.stroke();c.lineWidth=17;c.strokeStyle='#FFFFFF';c.stroke();c.beginPath();c.rect(wx-w/2-24,wy+wh/2,w+48,22);out(c,'#FFFFFF',7);
  // the picture
  const tilt=t<q.STRAIGHT?-.09+Math.sin((t-19.7)*16)*.03*Math.exp(-(t-19.7)*4):-.09*(1-back((t-q.STRAIGHT)/.16)),ny=HP[1]-222;
  c.strokeStyle=I;c.lineWidth=6;c.beginPath();c.moveTo(HP[0]-110,HP[1]-150);c.lineTo(HP[0],ny);c.lineTo(HP[0]+110,HP[1]-150);c.stroke();
  c.save();c.translate(HP[0],ny);c.rotate(tilt);c.translate(0,HP[1]-ny);c.scale(HS,HS);c.translate(0,-(R0[1]+R0[3])/2);c.fillStyle='rgba(0,20,40,.3)';c.fillRect(R0[0]+26,R0[1]+36,660,692);volley(c,t,V3,at3,99);pathOf(c,RECT);out(c,'#F3B24A',14);c.save();c.clip();stone(c);c.restore();c.save();pathOf(c,OUT);c.clip();c.fillStyle='#1D8490';c.fillRect(-700,-700,1400,1300);pathOf(c,OUT);c.lineWidth=40;c.strokeStyle='#A3621A';c.stroke();c.restore();chalk(c,OUT,1);chalk(c,FR,1);boss(c,t);c.restore();
  c.fillStyle=STEELN;c.beginPath();c.arc(HP[0],ny,11,0,TAU);out(c,'#C9D2F0',6);
  // the chalk line round himself, the man
  const D2=pen(t,2);chalk(c,OUT,D2);
  const lad=t<q.IDEA+.1,lx=-60,ly=170;if(t<q.IDEA+.35){const k=raw(t,q.IDEA,q.IDEA+.3);c.save();c.translate(lx-20,G);c.rotate(-k*k*1.7);c.globalAlpha=1-raw(t,q.IDEA+.2,q.IDEA+.35);ladder8(c,G-ly+10);c.restore();}
  const a:Act22={x:lx,y:ly,s:S,dir:-1,p:HAMM,f:{look:[.8,-.4],turn:.7,mouth:'soft'}};let tip:V|null=null;
  if(t<20.3){const n=q.NAIL as V;let d=0;for(const z of n)d+=Math.exp(-Math.pow((t-z)*(t<z?16:9),2));a.F=[lerp(-160,HP[0]+76,d),lerp(ny-60,ny+22,d)];a.f.shut=0;}
  else if(t<20.62){a.F=[lerp(-140,HP[0]+172,seg(t,20.34,q.STRAIGHT)),HP[1]+40];a.f={look:[1,.1],turn:.8,mouth:'flat',shut:[1,0]};}
  else if(t<q.IDEA){a.p=t<q.KISS2+.06?KISS:MWAH;a.f={shut:2,turn:.7,mouth:t<q.KISS2+.06?'gulp':'grin'};}
  else{const u=raw(t,q.IDEA,21.18);a.dir=1;a.x=lerp(lx,0,u);a.y=lerp(ly,G,u*u)-Math.sin(u*PI)*50;a.p=JUMPP.map((v,i)=>lerp(v,DANCE[i],seg(t,21.14,21.26)));
    const idle=Math.sin(t*3)*1.2;if(t<DR[2][1]+.1)a.p=a.p.map((v,i)=>i<2?v+idle:v);a.f=t<21.24?{look:[-.2,-.3],turn:.1,mouth:'grin'}:t<q.EYE2?{shut:2,turn:.3,mouth:t<DR[2][1]?'soft':'grin'}:t<q.EYE2+.16?{shut:[1,0],look:[1,-.2],turn:.4,mouth:'grin'}:{look:t<q.RING?[1,-.3]:[Math.sin(t*20)*.9,-.1],turn:t<q.RING?.5:.05,mouth:t<q.RING?'grin':'clack',big:1.1};
    if(t>q.EYE2+.16)a.x+=Math.sin(t*50)*3;
    if(t>21.18)tip=t<DR[2][0]?[lerp(-230,OUT[0][0],seg(t,21.18,DR[2][0])),lerp(200,OUT[0][1],seg(t,21.18,DR[2][0]))]:t<DR[2][1]?along(OUT,D2):[lerp(OUT[0][0],-190,seg(t,DR[2][1],22.45)),lerp(OUT[0][1],-60,seg(t,DR[2][1],22.45))];}
  const m=act22(c,0,a,t);const h=hand(m);
  if(t<20.3){c.save();c.translate(h[0],h[1]);let d=0;for(const z of q.NAIL as V)d+=Math.exp(-Math.pow((t-z)*(t<z?16:9),2));c.rotate(lerp(.5,-.35,d));c.beginPath();c.roundRect(-8,-92,16,120,6);out(c,'#A8622A',6);c.beginPath();c.roundRect(-44,-118,80,40,8);out(c,'#C9D2F0',7);c.restore();for(const z of q.NAIL as V)burst(c,HP[0],ny,t-z,46);}
  if(t>q.STRAIGHT&&t<q.STRAIGHT+.35)glint(c,HP[0]+150,HP[1]-150,(t-q.STRAIGHT)/.35);
  if(t>q.KISS2+.04&&t<q.IDEA+.15)heart(c,-190-160*(t-q.KISS2),-190-180*(t-q.KISS2),1);
  if(tip&&t<22.9){const B=[h[0],h[1]];const dl=raw(t,22.7,22.9);spear22(c,[tip[0]-dl*200,tip[1]+dl*dl*900],[B[0]-dl*300,B[1]+dl*dl*900],560,1);}
  if(t>=DR[2][1]&&t<DR[2][1]+.3)glint(c,OUT[0][0],OUT[0][1],(t-DR[2][1])/.3);}
const STEELN='#C9D2F0';
// ---------- camera: [time, x, y, zoom, duration]; duration 0 = cut
const CAM:V[]=[[0,0,10,1.15,0],[.72,0,-110,.96,.3],[1.6,40,110,1.4,.3],[q.ANGRY,250,40,1.5,0],[3.08,60,70,1.12,.3],[3.6,0,110,1.3,.4],[4.62,60,110,1.2,.2],[q.WALL,0,20,1.0,0],[6.7,0,110,1.5,1.6],[8.72,70,90,1.12,.14],[9.25,-10,110,1.12,.3],[9.7,-70,110,1.34,1.2],[10.98,0,60,1.02,.2],[11.75,0,150,1.7,.4],[12.6,110,90,1.02,.25],[13.3,40,110,1.25,.4],[14.3,90,110,1.42,.3],[14.7,0,110,1.35,.2],[15.6,0,-170,.9,.25],[q.NONO,0,60,1.3,0],[18.3,0,30,1.1,.3],[q.HOME,-170,-60,1.32,0],[21.0,0,10,1.15,.4]];
const cam=(t:number):V=>{let v=CAM[0].slice(1,4);for(const k of CAM.slice(1))if(t>=k[0]){const u=k[4]?io((t-k[0])/k[4]):1;v=[lerp(v[0],k[1],u),lerp(v[1],k[2],u),lerp(v[2],k[3],u)];}return v;};
/** ring of 24 arrow heads round the picture. k 0 = outside, 1 = in */
function ring(c:C2,t:number,k:number){if(k<=0)return;for(let i=0;i<24;i++){const a=(i+.5)*TAU/24,x=Math.cos(a),y=Math.sin(a),r=1/Math.max(Math.abs(x)/540,Math.abs(y)/960),R=lerp(r+220,r-74+Math.sin(i*2.4)*22,k)+Math.sin(t*34+i*1.9)*4,py=y*R;c.save();c.translate(x*R,py);c.rotate(Math.atan2(150-py,-x*R));aim22(c,i);c.restore();}}
export default makeScene2D(function*(view){const time=createSignal(0);view.fill('#FFDF9E');
  view.add(<Draw fn={c=>{const t=Math.min(time(),END-.001);c.save();
    if(t>=q.PROUD&&t<q.ANGRY)crowd(c,t,'proud',q.PROUD,99,[]);
    else if(t>=q.CROWD&&t<q.WALL)crowd(c,t,'blank',q.CROWD,q.OHH,q.NOD);
    else if(t>=q.CROWD2&&t<q.NONO)crowd(c,t,'blank',q.CROWD2,q.OHH2,q.NOD2);
    else{let sx=0,sy=0;for(const [h,a] of [[q.FIRE[0],10],[q.STOMP,26],[q.TAP[0],7],[q.TAP[1],7],[q.FIRE[1],10],[q.TING,10],[q.THUD,20],[q.BONK,30],[q.KLANG,22],[q.FIRE[2],10],[q.LOOSE,14],[q.NAIL[0],10],[q.NAIL[1],10]] as V[]){const [x,y]=shake(t,[h],a);sx+=x;sy+=y;}if(t>6.7&&t<8.5||t>18.5&&t<19.4){sx+=Math.sin(t*90)*3;sy+=Math.cos(t*77)*3;}
      const [cx,cy,z]=cam(t);c.save();c.translate(sx,sy);c.scale(z,z);c.translate(-cx,-cy);if(t<q.HOME)yard(c,t);else home(c,t);c.restore();if(t<q.HOME)backs(c,t);}
    if(t>q.HOME-.06&&t<q.HOME+.08){c.globalAlpha=t<q.HOME?(t-q.HOME+.06)/.06:1-(t-q.HOME)/.08;c.fillStyle='#FFFFFF';c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}
    ring(c,t,t<q.FIRE[0]?1:t<q.FIRE[0]+.12?1-(t-q.FIRE[0])/.12:t>=q.RING?back((t-q.RING)/.2):0);
    const m=t<q.FIRE[0]?1:t<q.FIRE[0]+.12?1-(t-q.FIRE[0])/.12:t>=q.RING+.1?back((t-q.RING-.1)/.16):0;if(m>0){const w=1+.03*Math.sin(t*26);tag(c,'100 VS 1',0,-575,170,COL.yellow,I,-4,m*w);}
    c.restore();}}/>);
  yield* time(END,END,linear);});
