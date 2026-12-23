import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,END=C.end,TAU=Math.PI*2,D=Math.PI/180;
type Ctx=CanvasRenderingContext2D;
const CY=22,PX=470,RB=C.r*PX,W=C.W as any[],F=C.freeze as number[],ST=C.start as number[],BK=C.back as number[];
const YEL=COL.yellow,ORA=COL.coral,GLOW=[COL.blue,'#5B2BD9','#0E7C86'];
const seg=(t:number)=>{for(const w of W)if(t<w[1])return w;return W[W.length-1];};
const at=(P:number[][],s:number)=>{const f=Math.max(0,s)*C.fps,k=Math.min(P.length-2,Math.floor(f)),q=Math.min(1,f-k);return [lerp(P[k][0],P[k+1][0],q)*PX,CY-lerp(P[k][1],P[k+1][1],q)*PX];};
const text=(c:Ctx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{if(size<1)return;c.font=`${size}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+size*.36);};
const slab=(c:Ctx,s:string,x:number,y:number,size:number,bg:string,ink:string,t:number,a:number,b:number,rot=-.02)=>{
  if(t<a||t>b)return;const z=(a<=0?1:back((t-a)/.2))*(1-cl((t-b+.1)/.1));if(z<=0)return;
  c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+52;c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const ball=(c:Ctx,x:number,y:number,r:number,f:string,hot=0)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();if(hot>0){c.globalAlpha*=hot*.6;c.fillStyle='#FFFFFF';c.fill();c.globalAlpha=1;}c.lineWidth=5;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(x-r*.34,y-r*.36,r*.2,0,TAU);c.fill();};
// the three things that fit into the gap
function thing(c:Ctx,n:number,s:number,t:number){c.save();c.scale(s,s);c.lineCap='round';c.lineJoin='round';
  if(n===0){for(const [w,k] of [[32,COL.ink],[20,'#C9793A'],[5,'#F0B27A']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(6,-190);c.bezierCurveTo(-16,-70,18,60,-4,190);c.stroke();}}
  if(n===1){c.rotate(t*.5);c.strokeStyle='#6FD47F';c.lineWidth=7;for(let i=0;i<10;i++){const a=i*TAU/10;c.beginPath();c.moveTo(Math.cos(a)*24,Math.sin(a)*24);c.lineTo(Math.cos(a)*42,Math.sin(a)*42);c.stroke();c.fillStyle='#6FD47F';c.beginPath();c.arc(Math.cos(a)*44,Math.sin(a)*44,7,0,TAU);c.fill();}c.beginPath();c.arc(0,0,29,0,TAU);c.fill();c.lineWidth=5;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#2FA84F';for(const [x,y] of [[-9,-7],[10,2],[-3,13]]){c.beginPath();c.arc(x,y,6,0,TAU);c.fill();}}
  if(n===2){c.strokeStyle='#8FE3FF';c.lineWidth=5;for(let i=0;i<3;i++){c.save();c.rotate(i*TAU/6);c.beginPath();c.ellipse(0,0,46,17,0,0,TAU);c.stroke();const a=t*5+i*2;c.fillStyle='#FFFFFF';c.beginPath();c.arc(Math.cos(a)*46,Math.sin(a)*17,7,0,TAU);c.fill();c.restore();}c.fillStyle=ORA;c.beginPath();c.arc(0,0,12,0,TAU);c.fill();}
  c.restore();}
function lens(c:Ctx,n:number,t:number,k:number,bx:number,by:number){if(k<=0)return;const x=175,y=-105,R=212;
  c.save();c.globalAlpha=cl(k);c.strokeStyle=COL.cream;c.lineWidth=5;c.setLineDash([12,12]);const a=Math.atan2(y-by,x-bx);c.beginPath();c.moveTo(bx+Math.cos(a)*(RB+14),by+Math.sin(a)*(RB+14));c.lineTo(x-Math.cos(a)*R*k,y-Math.sin(a)*R*k);c.stroke();c.setLineDash([]);
  c.strokeStyle=COL.cream;c.lineWidth=6;c.beginPath();c.arc(bx,by,RB+13,0,TAU);c.stroke();
  c.translate(x,y);c.scale(k,k);c.beginPath();c.arc(0,0,R,0,TAU);c.fillStyle='#16205C';c.fill();c.save();c.clip();
  // left edges of the two balls, hugely enlarged: the orange one starts a gap further right
  const g=n===0?46:98,E=900;
  c.fillStyle=ORA;c.beginPath();c.arc(g/2+E,0,E,0,TAU);c.fill();c.fillStyle='rgba(11,15,46,.25)';c.fill();c.fillStyle=ORA;c.beginPath();c.arc(g/2+E,0,E,0,TAU);c.fill();
  c.fillStyle=YEL;c.beginPath();c.arc(-g/2-E,0,E,0,TAU);c.fill();c.lineWidth=7;c.strokeStyle=COL.ink;c.stroke();c.beginPath();c.arc(g/2+E,0,E,0,TAU);c.stroke();
  thing(c,n,1.02,t);c.restore();
  c.lineWidth=20;c.strokeStyle=COL.ink;c.beginPath();c.arc(0,0,R,0,TAU);c.stroke();c.lineWidth=11;c.strokeStyle=COL.cream;c.stroke();const L=['A HAIR','A VIRUS','AN ATOM'][n];c.font='64px Anton';const lw=c.measureText(L).width+36;c.fillStyle=COL.cream;c.fillRect(-lw/2,R-34,lw,84);text(c,L,0,R+8,64,COL.ink);c.restore();}
const LO=-10.6,HI=-.6,MX=(l:number)=>lerp(-430,430,cl((l-LO)/(HI-LO)));
const gapAt=(r:any,s:number)=>{const f=Math.round(s*C.fps);let q=0,n=0;for(let i=-5;i<=5;i++){const k=Math.max(0,Math.min(r.gap.length-1,f+i));q+=r.gap[k];n++;}return q/n;};
function meter(c:Ctx,r:any,s:number,t:number,hot:number){const y=528;
  c.lineCap='round';c.strokeStyle='rgba(255,243,220,.28)';c.lineWidth=12;c.beginPath();c.moveTo(-430,y);c.lineTo(430,y);c.stroke();
  const x=lerp(MX(gapAt(r,s)),MX(gapAt(C.R[0],0)),eo((t-C.loop)/.5));c.strokeStyle=YEL;c.beginPath();c.moveTo(-430,y);c.lineTo(x,y);c.stroke();
  for(const [n,l] of [['ATOM',-10],['VIRUS',-7],['HAIR',-4],['BALL',-.77]] as [string,number][]){const X=MX(l),on=x>=X-8;c.fillStyle=on?YEL:COL.cream;c.beginPath();c.arc(X,y,11,0,TAU);c.fill();text(c,n,X,y+49,46,on?YEL:COL.cream);}
  c.save();c.translate(x,y);const z=1+.35*hot+.06*Math.sin(t*12);c.scale(z,z);c.beginPath();c.moveTo(0,2);c.lineTo(-22,-34);c.lineTo(22,-34);c.closePath();c.fillStyle=ORA;c.lineWidth=8;c.strokeStyle=COL.ink;c.lineJoin='round';c.stroke();c.fill();c.restore();}
export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(COL.ink);
  const draw=(c:Ctx,t:number)=>{
    const w=seg(t),p=cl((t-w[0])/(w[1]-w[0])),e=w[5]==='back'?p*p*(3-2*p):p,s=lerp(w[3],w[4],e),n=w[2],R=C.R[n],kind=w[5],apart=s>=R.split,dim=t>=C.bars?cl((t-C.bars)/.25)*(1-cl((t-C.loop)/.4)):0;
    const loopIn=t>=C.loop?cl((t-C.loop)/.6):0;
    c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,1920);
    const gl=c.createRadialGradient(0,CY,40,0,CY,900);gl.addColorStop(0,loopIn>.5?GLOW[0]:GLOW[n]);gl.addColorStop(1,'rgba(11,15,46,0)');c.globalAlpha=.75;c.fillStyle=gl;c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;
    let last=9,lx=0,ly=0;const cnt=C.HA.filter((h:any)=>h[0]<=s+1e-6).length;
    // ring, a bright spot where a ball hits
    c.beginPath();c.arc(0,CY,PX+7,0,TAU);c.lineWidth=14;c.strokeStyle=COL.cream;c.stroke();c.fillStyle='rgba(11,15,46,.45)';c.fill();
    if(kind!=='back')for(const [H,col] of [[C.nA,YEL],[C.nB,ORA]] as [any[],string][])for(const h of H){if(h[2]!==n||h[0]>t||t-h[0]>.45)continue;const u=(t-h[0])/.45,P=at(H===C.nA?C.A:R.B,h[3]),a=Math.atan2(P[1]-CY,P[0]);c.globalAlpha=1-u;c.strokeStyle=col;c.lineCap='round';c.lineWidth=26*(1-u)+6;c.beginPath();c.arc(0,CY,PX+7,a-.16-u*.35,a+.16+u*.35);c.stroke();c.save();c.beginPath();c.arc(0,CY,PX,0,TAU);c.clip();c.lineWidth=7*(1-u);c.beginPath();c.arc(Math.cos(a)*PX,CY+Math.sin(a)*PX,40+150*eo(u),0,TAU);c.stroke();c.restore();c.globalAlpha=1;if(t-h[0]<last)last=t-h[0];}
    // counter in the middle of the ring
    const hitZ=Math.max(0,1-last/.2),fz=F[n],sp=t-fz,FD=[.5,.6,.95][n],big=sp>=0&&sp<FD+.14&&t<C.bars?1:0,gone=apart&&kind!=='back'?1-cl((sp-FD)/.13):1,LK=(()=>{const a=t-ST[n]+(n===0?.3:0);const len=n===0?2.25:1.75;return a<0||a>len?0:Math.min(n===0?1:back(a/.25),1-cl((a-len+.2)/.2));})();
    if(!dim){c.globalAlpha=(big?1:.34*(1-LK*.7))*gone;const v=Math.min(cnt,apart&&kind!=='back'&&big?R.bounces:cnt);const zz=(1+.18*hitZ)*(big?1+.25*Math.max(0,1-sp/.25):1);const ox=big?[235,190,-130][n]*eo(sp/.14):0;c.save();c.translate(ox,CY-20);c.scale(zz,zz);text(c,''+v,0,0,big?330:300,big?COL.cream:COL.cream);c.restore();c.globalAlpha=(big?1:.45*(1-LK*.7))*gone;text(c,v===1?'BOUNCE':'BOUNCES',big?[235,190,-130][n]*eo(sp/.14):0,CY+175,64,COL.cream);c.globalAlpha=1;}
    // paths
    c.lineJoin='round';c.lineCap='round';
    const path=(P:number[][],a:number,b:number,col:string,wd:number,al:number)=>{if(b-a<.01)return;c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=wd;c.beginPath();for(let x=a;x<b;x+=1/60){const q=at(P,x);x===a?c.moveTo(q[0],q[1]):c.lineTo(q[0],q[1]);}const q=at(P,b);c.lineTo(q[0],q[1]);c.stroke();c.globalAlpha=1;};
    path(C.A,0,Math.min(s,R.split),COL.cream,3,.22*(1-dim*.5));
    if(apart){path(R.B,R.split-.6,s,ORA,7,.6*(1-dim*.6));path(C.A,R.split-.6,s,YEL,7,.6*(1-dim*.6));}
    const a=at(C.A,s),b=at(R.B,s);
    if(kind!=='freeze'||true)for(const [P,col] of [[R.B,ORA],[C.A,YEL]] as [number[][],string][])for(let k=14;k>0;k--){const dd=(kind==='back'?-1:1)*k*.012*(kind==='slow'||kind==='freeze'?.7:kind==='fast'?2:1),q=at(P,Math.max(0,s-dd));c.globalAlpha=.3*(1-k/15)*(1-dim*.7);c.fillStyle=col;c.beginPath();c.arc(q[0],q[1],RB*(1-k/22),0,TAU);c.fill();}c.globalAlpha=1;
    if(LK>0&&kind!=='back')lens(c,n,t,LK,a[0],a[1]);if(t>END-.24)lens(c,0,t-END,eo((t-END+.24)/.2),a[0],a[1]);
    c.globalAlpha=1-dim*.6;ball(c,b[0],b[1],RB,ORA,0);c.globalAlpha=1-dim*.6;ball(c,a[0],a[1],RB,YEL,Math.max(0,.6-last*3));c.globalAlpha=1;
    // split: ring of light round each ball
    if(sp>=0&&sp<.9&&t<C.bars){const u=sp/.9;for(const [q,col] of [[a,YEL],[b,ORA]] as [number[],string][]){c.globalAlpha=1-u;c.strokeStyle='#FFFFFF';c.lineWidth=12*(1-u)+2;c.beginPath();c.arc(q[0],q[1],RB+12+70*eo(u),0,TAU);c.stroke();}c.globalAlpha=1;}
    // rewind marks
    if(kind==='back'&&t<END-.24){for(const x of[-75,65])for(const [g,k] of [[14,COL.ink],[0,COL.cream]] as [number,string][]){c.fillStyle=c.strokeStyle=k;c.lineWidth=g*2;c.lineJoin='round';c.beginPath();c.moveTo(x-70,CY);c.lineTo(x+60,CY-90);c.lineTo(x+60,CY+90);c.closePath();c.fill();if(g)c.stroke();}
      c.globalAlpha=.2;c.fillStyle=COL.cream;for(let i=0;i<6;i++)c.fillRect(-540,-960+((t*3000+i*330)%1920),1080,8+i*4);c.globalAlpha=1;}
    if(kind==='fast'){c.save();c.translate(400,-385);for(const x of[-34,12]){c.fillStyle=COL.cream;c.beginPath();c.moveTo(x+40,0);c.lineTo(x,-28);c.lineTo(x,28);c.closePath();c.fill();}c.restore();}
    // bars
    if(dim>0&&t<C.ask+.15){const u=t-C.bars,o=1-cl((t-C.ask)/.15);c.globalAlpha=o;text(c,'IN THIS DROP',0,-235,84,COL.cream);
      C.R.forEach((r:any,i:number)=>{const k=eo((u-.15-i*.28)/.35),y=-105+i*135,W2=k*r.bounces/14*500;if(k<=0)return;c.save();c.translate(-352,y);thing(c,i,i===0?.27:1,t);c.restore();c.fillStyle=[ORA,'#6FD47F','#8FE3FF'][i];c.fillRect(-285,y-48,W2,96);text(c,r.name,-268,y,60,COL.ink,'left');if(i===0&&W2<200){}c.globalAlpha=o*cl(k*2-1);text(c,''+r.bounces,-285+W2+48,y,92,COL.cream);c.globalAlpha=o;});
      text(c,'BOUNCES UNTIL FULLY APART',0,300,56,COL.cream);c.globalAlpha=1;}
    if(t>C.ask&&t<C.loop+.1){const u=t-C.ask,z=back(u/.25)*(1-cl((t-C.loop)/.1));c.save();c.translate(0,CY);c.scale(z,z);for(const q of[-1,1]){const y=Math.sin(u*5+q)*14;c.setLineDash([22,18]);c.lineDashOffset=-u*40;c.beginPath();c.arc(q*165,y,140,0,TAU);c.fillStyle='rgba(11,15,46,.75)';c.fill();c.lineWidth=11;c.strokeStyle=COL.cream;c.stroke();c.setLineDash([]);text(c,'?',q*165,y,170,Math.floor(u*2.5+(q>0?1:0))%2?YEL:ORA);}text(c,'LEFT',-165,220,80,COL.cream);text(c,'RIGHT',165,220,80,COL.cream);c.restore();}
    meter(c,R,s,t,big?Math.max(0,1-sp/.4):0);
    // words
    const S=(x:string,y:number,z:number,bg:string,ink:string,p0:number,p1:number,r=-.02)=>slab(c,x,0,y,z,bg,ink,t,p0,p1,r);
    const T1=-676,T2=-512,hold=F[0]+.5;
    if(loopIn>.35)slab(c,'THIS IS 2 BALLS',0,T1,130,YEL,COL.ink,t,C.loop+.2,99,-.02);
    S('THIS IS 2 BALLS',T1,130,YEL,COL.ink,0,1.45);S('ONE HAIR APART',T1,128,COL.cream,COL.ink,1.5,F[0]-.02);S('WHEN ARE THEY FULLY APART?',T2,84,ORA,COL.cream,2.2,F[0]-.02,.012);
    S('BOUNCE 6',T1,130,YEL,COL.ink,F[0],hold+.15);S('FULLY APART',T2,100,COL.cream,COL.ink,F[0]+.1,hold+.15,.012);S('SAME DROP',T1,128,COL.cream,COL.ink,hold+.17,BK[0]);S('TWO PATHS',T2,100,ORA,COL.cream,hold+.45,BK[0],.012);
    S('AGAIN',T1,130,COL.cream,COL.ink,BK[0]+.02,ST[1]);S('1,000X CLOSER',T2,100,YEL,COL.ink,BK[0]+.1,ST[1]+.1,.012);
    S('ONE VIRUS APART',T1,124,'#6FD47F',COL.ink,ST[1]+.04,F[1]-.02);S('1,000 TIMES LONGER?',T2,100,ORA,COL.cream,ST[1]+1.0,F[1]-.02,.012);
    S('BOUNCE 9',T1,130,YEL,COL.ink,F[1],BK[1]);S('ONLY 3 MORE',T2,102,ORA,COL.cream,F[1]+.35,BK[1],.012);
    S('NOW: ONE ATOM APART',T1,112,'#8FE3FF',COL.ink,BK[1]+.02,F[2]-.02);S('A MILLION TIMES CLOSER',T2,92,YEL,COL.ink,ST[2]+.9,ST[2]+3.2,.012);S('WATCH THE POINTER',T2,100,ORA,COL.cream,ST[2]+3.25,F[2]-.02,.012);
    S('BOUNCE 14',T1,130,YEL,COL.ink,F[2],C.bars);S('FULLY APART',T2,100,COL.cream,COL.ink,F[2]+.35,C.bars,.012);
    S('A MILLION TIMES CLOSER:',T1,94,COL.cream,COL.ink,C.bars+1.0,C.ask);S('8 MORE BOUNCES',T2,102,YEL,COL.ink,C.bars+1.3,C.ask,.012);
    S('LAST FREEZE:',T1,125,YEL,COL.ink,C.ask+.03,C.loop+.1);S('WHICH BALL WAS ON THE LEFT?',T2,82,COL.cream,COL.ink,C.ask+.2,C.loop+.1,.012);
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();const i=F.findIndex(f=>t>=f&&t<f+.3),k=i>=0?Math.pow(1-(t-F[i])/.3,2)*14:0;c.translate(Math.sin(t*95)*k,Math.cos(t*78)*k);draw(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
