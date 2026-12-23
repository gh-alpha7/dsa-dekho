import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp} from '../kit';
import cue from './cues.json';
const C=cue as any,END=C.end as number,TAU=Math.PI*2,K=C.K as number[][];
type Ctx=CanvasRenderingContext2D;
const TABLE=430,BH=36,R=50,CM=19,GAP=192,GREEN='#58D66B',COLS=[COL.yellow,COL.coral,GREEN,'#6CCBFF','#FF8FD0'];
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const at=(A:any[],t:number)=>{const f=Math.max(0,Math.min(A.length-1.001,t*C.fps)),k=Math.floor(f),q=f-k;return Array.isArray(A[k])?A[k].map((v:number,i:number)=>lerp(v,A[k+1][i],q)):lerp(A[k],A[k+1],q);};
const near=(A:any[],t:number)=>A[Math.max(0,Math.min(A.length-1,Math.round(t*C.fps)))];
const text=(c:Ctx,s:string,x:number,y:number,size:number,fill:string)=>{c.font=`${size}px Anton`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+size*.36);};
const slab=(c:Ctx,s:string,y:number,size:number,bg:string,ink:string,t:number,a:number,b:number,rot=-.02)=>{
  if(t<a||t>b)return;const z=(a<=0?1:back((t-a)/.2))*(1-cl((t-b+.1)/.1));if(z<=0)return;
  c.save();c.translate(0,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+52;c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
// where the cans and the board are: k 0 = away, 1 = under the board
const cansIn=(t:number)=>t>C.off-.36&&t<C.off?1-Math.pow((t-C.off+.36)/.36,2):t<C.off?io((t-.1)/1.25):t<C.cut?0:t<C.r2?1:0;
const lift=(t:number)=>t<C.off?(t<.4?0:t<C.T0?back((t-.4)/.3)+.14*Math.sin(cl((t-.5)/.9)*Math.PI):1):t<C.cut?1-cl((t-C.off+.02)/.1):t<C.r2?1:0;
const lamp=(t:number)=>t<C.cut?1:t<C.cut+.1?.05:t<C.r1?1-io((t-C.cut-.75)/1.05):t<C.lit?0:cl((t-C.lit)/.07);
const flip=(t:number)=>t<C.off?cl((t-C.sync-1.0)/.35):t<C.cut?1-cl((t-C.off-.1)/.3):t<C.r2?1:0;
function can(c:Ctx,x:number,rot:number){c.save();c.translate(x,TABLE-R);c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(0,R+4,R*1.05,9,0,0,TAU);c.fill();c.rotate(rot);
  c.beginPath();c.arc(0,0,R-1,0,TAU);c.fillStyle='#8F9BC4';c.fill();c.beginPath();c.arc(0,0,R-9,0,TAU);c.fillStyle='#DCE3F7';c.fill();c.lineWidth=4;c.strokeStyle='#8F9BC4';c.beginPath();c.arc(0,0,R-17,0,TAU);c.stroke();
  c.fillStyle='#8F9BC4';c.beginPath();c.ellipse(0,-10,9,15,0,0,TAU);c.fill();c.fillStyle='#5F6CA8';c.beginPath();c.ellipse(0,14,13,9,0,0,TAU);c.fill();c.restore();}
function metronome(c:Ctx,i:number,x:number,y:number,th:number,glow:number,num:string,fl:number,hit:number){
  c.save();c.translate(x,y);
  if(glow>0){const g=c.createRadialGradient(0,-170,20,0,-170,230);g.addColorStop(0,`rgba(255,243,220,${.5*glow})`);g.addColorStop(1,'rgba(255,243,220,0)');c.fillStyle=g;c.fillRect(-240,-420,480,440);}
  c.lineJoin='round';const body=()=>{c.beginPath();c.moveTo(-82,0);c.lineTo(-38,-330);c.lineTo(38,-330);c.lineTo(82,0);c.closePath();};
  body();c.lineWidth=12;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=COLS[i];c.fill();
  c.save();body();c.clip();c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.moveTo(-90,0);c.lineTo(-44,-340);c.lineTo(-24,-340);c.lineTo(-58,0);c.fill();c.fillStyle='rgba(11,15,46,.2)';c.fillRect(34,-340,60,340);c.restore();
  // dial
  c.beginPath();c.moveTo(-34,-112);c.lineTo(-17,-306);c.lineTo(17,-306);c.lineTo(34,-112);c.closePath();c.fillStyle=COL.ink;c.fill();c.strokeStyle='rgba(255,243,220,.55)';c.lineWidth=3;for(let k=0;k<8;k++){const Y=-290+k*22;c.beginPath();c.moveTo(-8,Y);c.lineTo(8,Y);c.stroke();}
  // number plate turns over
  c.save();c.translate(0,-54);c.scale(1,Math.max(.04,Math.abs(Math.cos(fl*Math.PI))));c.fillStyle=fl>.5?GREEN:COL.cream;c.beginPath();c.roundRect(-58,-38,116,76,8);c.fill();c.lineWidth=5;c.strokeStyle=COL.ink;c.stroke();text(c,fl>.5?'207':num,0,2,66,COL.ink);c.restore();
  c.fillStyle=COL.ink;c.fillRect(-90,-8,180,12);c.restore();}
function rod(c:Ctx,i:number,x:number,y:number,th:number,hit:number){c.save();c.translate(x,y-118);c.rotate(-th);c.lineCap='round';
  c.strokeStyle=COL.ink;c.lineWidth=19;c.beginPath();c.moveTo(0,0);c.lineTo(0,-330);c.stroke();c.strokeStyle='#F4F6FF';c.lineWidth=9;c.beginPath();c.moveTo(0,0);c.lineTo(0,-330);c.stroke();
  c.beginPath();c.moveTo(-30,-272);c.lineTo(30,-272);c.lineTo(21,-216);c.lineTo(-21,-216);c.closePath();c.lineWidth=11;c.strokeStyle=COL.ink;c.lineJoin='round';c.stroke();c.fillStyle=hit>.05?'#FFFFFF':COLS[i];c.fill();c.beginPath();c.arc(0,-334,13+hit*9,0,TAU);c.lineWidth=8;c.stroke();c.fillStyle=COLS[i];c.fill();
  c.beginPath();c.arc(0,0,14,0,TAU);c.fillStyle='#F4F6FF';c.fill();c.lineWidth=6;c.stroke();c.restore();}
export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(COL.ink);
  const draw=(c:Ctx,t:number)=>{
    const th=at(C.TH,t),bx=(at(C.X,t) as number)*CM*(t>C.T0&&t<C.T0+.1?(t-C.T0)/.1:1),up=lift(t),kIn=cansIn(t),L=lamp(t),n=near(C.G,t) as number,who=near(C.WHO,t) as number[];
    const top=TABLE-BH-up*2*R,X=(i:number)=>(i-2)*GAP+bx;
    const last=[9,9,9,9,9],dir=[0,0,0,0,0];for(const [a,j,d] of K){if(a>t)break;last[j]=t-a;dir[j]=d;}
    // room
    c.fillStyle='#1B1230';c.fillRect(-540,-960,1080,1920);
    const beat=n===5?Math.max(0,1-Math.min(...last)/.22):0;
    const g=c.createRadialGradient(0,60,40,0,60,880);g.addColorStop(0,`rgba(255,176,84,${.5+.16*beat})`);g.addColorStop(.55,'rgba(190,80,70,.28)');g.addColorStop(1,'rgba(27,18,48,0)');c.fillStyle=g;c.fillRect(-540,-960,1080,1920);
    c.fillStyle='#7A3B22';c.fillRect(-540,TABLE,1080,600);c.fillStyle='#96502F';c.fillRect(-540,TABLE,1080,14);c.fillStyle='rgba(0,0,0,.16)';for(let k=0;k<4;k++)c.fillRect(-540,TABLE+70+k*95,1080,5);
    c.save();c.translate(0,TABLE);c.scale(.88,.88);c.translate(0,-TABLE);
    // shadow of the board, cans
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-500+bx,TABLE+2,1000,12);
    for(const s of[-1,1]){const x=lerp(s*(t<C.T0?572:800),s*300,kIn)+bx/2;if(kIn>0||t<C.T0)can(c,x,(lerp(s*(t<C.T0?572:800),s*300,kIn)+bx/2)/R);}
    // board
    c.lineJoin='round';c.beginPath();c.roundRect(-505+bx,top,1010,BH,8);c.lineWidth=10;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#E0A15A';c.fill();c.fillStyle='rgba(120,60,20,.45)';for(let k=0;k<6;k++)c.fillRect(-470+bx+k*165,top+10+(k%2)*10,120,4);
    for(let i=0;i<5;i++)metronome(c,i,X(i),top,th[i],n>=2&&who[i]?(.45+.55*cl(1-last[i]/.3))*(n/5):0,''+C.bpm[i],flip(t),0);
    for(let i=0;i<5;i++)rod(c,i,X(i),top,th[i],Math.max(0,1-last[i]/.13));
    c.restore();
    // arrow: how the board moves
    if(t>3.7&&t<C.sync+.3){const v=((at(C.X,t+.02) as number)-(at(C.X,t-.02) as number))/.04*CM,len=Math.max(-300,Math.min(300,v*.75)),s=Math.sign(len),a=Math.abs(len);if(a>26){c.lineCap='round';for(const [w,k] of [[40,COL.ink],[22,COL.yellow]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-len*.5,TABLE+66);c.lineTo(len*.5,TABLE+66);c.moveTo(len*.5-s*34,TABLE+36);c.lineTo(len*.5,TABLE+66);c.lineTo(len*.5-s*34,TABLE+96);c.stroke();}}}
    // night
    if(L<1){c.fillStyle=`rgba(3,4,14,${1-L})`;c.fillRect(-540,-960,1080,1920);}
    const dark=t>=C.r1&&t<C.lit;
    if(dark)for(const [a,j] of K){const u=t-a;if(a<C.r1||(a<C.r2)!==(t<C.r2)||u<0||u>.2)continue;const x=(j-2)*GAP*.88,y=80,k=1-u/.2;c.save();c.globalAlpha=k;const h=c.createRadialGradient(x,y,4,x,y,130);h.addColorStop(0,'#FFFFFF');h.addColorStop(.25,'rgba(255,243,220,.55)');h.addColorStop(1,'rgba(255,243,220,0)');c.fillStyle=h;c.fillRect(x-130,y-130,260,260);c.strokeStyle='#FFFFFF';c.lineWidth=8*k+1;c.lineCap='round';for(let q=0;q<8;q++){const b=q*TAU/8+.2,r=34+u*330;c.beginPath();c.moveTo(x+Math.cos(b)*r*.7,y+Math.sin(b)*r*.7);c.lineTo(x+Math.cos(b)*r*1.1,y+Math.sin(b)*r*1.1);c.stroke();}c.restore();}
    // counter
    if(t>C.T0+.1&&t<C.cut){const z=back((t-C.T0-.1)/.2)*(1+.07*beat);c.save();c.translate(0,-275);c.scale(z,z);text(c,'IN STEP',-150,4,92,COL.cream);text(c,n+' OF 5',165,0,150,n===5?GREEN:COL.yellow);c.restore();}
    if(!dark&&L>.5){c.globalAlpha=cl((L-.5)*3);text(c,'TICKS A MINUTE',0,(t>3.7&&t<C.sync+.3)||(t>=C.cut&&t<C.cut+1.15)?-1200:TABLE+78,62,COL.cream);c.globalAlpha=1;}
    if(t>C.T0+.1&&t<C.cut)text(c,'SIMULATION, PUSH X10',0,578,40,'rgba(255,243,220,.8)');
    // words
    const T1=-690,T2=-486,W=(x:string,y:number,z:number,bg:string,ink:string,a:number,b:number,q=-.02)=>slab(c,x,y,z,bg,ink,t,a,b,q),I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,S=C.sync,O=C.off;
    W('5 SPEEDS. 5 TICKS.',T1,122,CR,I,0,C.T0+.2);W('2 CANS FIX IT',T2,150,YE,I,0,C.T0+.2,.012);
    W('NOBODY',T1,150,CR,I,C.T0+.25,3.7);W('TOUCHES THEM',T2,140,OR,CR,C.T0+.45,3.7,.012);
    W('LOOK AT THE BOARD',T1,120,YE,I,3.75,S+.02);W('EACH SWING PUSHES IT',T2,106,CR,I,4.7,S+.02,.012);
    W('ONE TICK!',T1,175,GREEN,I,S+.05,S+1.05);
    W('FASTEST ALONE: 190',T1,112,CR,I,S+1.1,O);W('TOGETHER: 207!',T2,138,GREEN,I,S+1.45,O,.012);
    W('NO CANS NOW',T1,140,OR,CR,O+.05,O+2.9);W('HOW LONG WILL IT LAST?',T2,98,CR,I,O+.6,O+2.9,.012);
    W('5 SPEEDS AGAIN',T1,132,CR,I,O+2.95,C.cut);
    W('NOW LISTEN',T1,165,YE,I,C.cut+.2,C.r1);W('ONE ROUND HAS NO CANS',T2,102,CR,I,C.cut+.75,C.r1,.012);W('A LITTLE LATER',TABLE+90,70,CR,I,C.cut+.02,C.cut+1.1,0);
    W('ROUND 1',T1,170,CR,I,C.r1,C.r2-.02);W('ROUND 2',T1,170,YE,I,C.r2,C.lit);
    if(dark){W('CANS OR NO CANS?',T2,104,'#0B0F2E',CR,C.r1+.3,C.r2-.02,.012);W('CANS OR NO CANS?',T2,104,'#0B0F2E',YE,C.r2+.2,C.lit,.012);}
    W('5 SPEEDS. 5 TICKS.',T1,122,CR,I,C.lit+.05,99);W('2 CANS FIX IT',T2,150,YE,I,C.lit+.12,99,.012);
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();const h=[C.off+.08].reduce((q,a)=>t>=a&&t<a+.3?Math.pow(1-(t-a)/.3,2)*14:q,0);c.translate(0,Math.cos(t*85)*h);draw(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
