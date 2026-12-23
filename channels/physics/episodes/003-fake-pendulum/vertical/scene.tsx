import {makeScene2D} from '@motion-canvas/2d';
import {createSignal, linear} from '@motion-canvas/core';
import {COL, Draw, cl, eo, back, lerp, rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,END=C.end,TAU=Math.PI*2,NP=15,FK=C.fake,PY=-478,A0=C.a0,PX=1000/C.len[14];
type Ctx=CanvasRenderingContext2D;
const mix=(a:string,b:string,p:number)=>{const h=(s:string,i:number)=>parseInt(s.slice(1+i*2,3+i*2),16);return '#'+[0,1,2].map(i=>Math.round(lerp(h(a,i),h(b,i),cl(p))).toString(16).padStart(2,'0')).join('');};
const WARM=(i:number)=>i<7?mix(COL.cream,COL.yellow,i/6):mix(COL.yellow,COL.coral,(i-6)/8);
const COLD='#4A63FF';
const L=(i:number)=>C.len[i]*PX,RB=(i:number)=>7+36*Math.pow(i/14,3);   // ball size only follows the place in the row
// who is cleared, and when (video time)
const E1=[0,2,5,8,14],E2=[1,4,7,10,12],T1=C.s['8.2']+1.0,T2=C.s['17'];
const outAt=(i:number)=>{const a=E1.indexOf(i),b=E2.indexOf(i);return a>=0?T1+a*.16:b>=0?T2+b*.16:999;};
const sim=(t:number)=>{const w=C.warp;for(let i=1;i<w.length;i++)if(t<=w[i][0])return lerp(w[i-1][1],w[i][1],(t-w[i-1][0])/(w[i][0]-w[i-1][0]));return w[w.length-1][1];};
const ang=(s:number,i:number)=>{const f=Math.max(0,s)*C.fps,k=Math.min(C.path.length-2,Math.floor(f));return lerp(C.path[k][i],C.path[k+1][i],Math.min(1,f-k));};
const text=(c:Ctx,s:string,x:number,y:number,size:number,fill:string)=>{if(size<1)return;c.font=`${size}px Anton`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+size*.36);};
const slab=(c:Ctx,s:string,x:number,y:number,size:number,bg:string,ink:string,t:number,a:number,b:number,rot=-.025)=>{
  if(t<a||t>b)return;const z=(a<=0?1:back((t-a)/.22))*(1-cl((t-b+.13)/.13));if(z<=0)return;
  c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+56;c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};

export default makeScene2D(function*(view){
  const T=createSignal(0);
  const world=(c:Ctx,t:number)=>{
    const s=sim(t),M=C.meet,re=cl((t-C.loop)/.6),q=re*re*(3-2*re),after=t>=M&&t<END;
    const A=(i:number)=>i===FK&&t>=C.loop?lerp(ang(s,i),A0,q):ang(s,i);
    // back light: calm while they run, brighter when they gather
    const g=c.createRadialGradient(0,PY,60,0,PY,1350);g.addColorStop(0,COL.blue);g.addColorStop(.55,COL.deep);g.addColorStop(1,'rgba(18,38,184,0)');
    c.globalAlpha=.55;c.fillStyle=g;c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;
    const slow=cl((t-C.warp[2][0])/.3)*(1-cl((t-C.warp[3][0])/.3));
    if(slow>0){c.globalAlpha=.4*slow;c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}
    // the path of every ball, and the middle line where the notes play
    c.lineCap='round';
    for(let i=0;i<NP;i++){c.globalAlpha=.1;c.strokeStyle=COL.cream;c.lineWidth=2;c.beginPath();c.arc(0,PY,L(i),Math.PI/2-A0,Math.PI/2+A0);c.stroke();}
    c.globalAlpha=.25;c.setLineDash([4,18]);c.lineWidth=4;c.beginPath();c.moveTo(0,PY+150);c.lineTo(0,PY+1060);c.stroke();c.setLineDash([]);c.globalAlpha=1;
    const P=[...Array(NP).keys()].map(i=>{const a=A(i);return [Math.sin(a)*L(i),PY+Math.cos(a)*L(i)];});
    // the wave: a faint ribbon through all balls
    c.globalAlpha=.24*(1-cl((t-M+.5)/.4));c.strokeStyle=COL.cream;c.lineWidth=5;c.lineJoin='round';c.beginPath();c.moveTo(P[0][0],P[0][1]);
    for(let i=0;i<NP-1;i++){const h=(P[i+1][1]-P[i][1])/2;c.bezierCurveTo(P[i][0],P[i][1]+h,P[i+1][0],P[i+1][1]-h,P[i+1][0],P[i+1][1]);}c.stroke();c.globalAlpha=1;
    // a light runs down the line: at the start, and one step per note in the question
    const cnt=t<1.2?t/1.0*15:t>=C.card+.2&&t<C.loop?(t-C.card-.2)/.21:-9;
    for(let i=NP-1;i>=0;i--){
      const [x,y]=P[i],o=t>=C.loop?9:t-outAt(i),out=t<M+.05?cl(o/.2):o<900&&t<M+.4?1-cl((t-M-.05)/.3):0,rev=cl((t-M-.1)/.25)*(1-q);
      let col=mix(WARM(i),COLD,t<C.loop?out:0);if(rev>0)col=mix(col,i===FK?COL.coral:COL.yellow,rev);
      let hit=9;for(const h of C.hits)if(h[1]===i&&h[2]>0&&h[3]<=t)hit=Math.min(hit,t-h[3]);
      const fl=Math.max(0,1-hit/.3)*(out>.5?.4:1),step=t<1.2?Math.max(0,1-Math.abs(cnt-i)/2):Math.max(0,cnt-i>=0?1-(cnt-i)/1.6:0),pul=i===FK&&after&&t<C.loop?1+.22*Math.sin((t-M)*8)*Math.exp(-.3*(t-M)):1;
      const r=RB(i)*(1+.22*fl+.4*step)*pul*(i===FK?1+.3*rev:1)*(o>=0&&o<.35?1+.5*Math.sin(o/.35*Math.PI):1);
      // rod
      c.strokeStyle=i===FK&&rev>0?col:COL.cream;c.globalAlpha=lerp(out>.5?.16:.36,1,i===FK?rev:step*.6);c.lineWidth=lerp(3,8,i===FK?rev:0);c.beginPath();c.moveTo(0,PY);c.lineTo(x,y);c.stroke();
      // trail
      if(t>C.rel&&t<M+.4)for(let k=16;k>0;k--){const a=ang(Math.max(0,sim(t-k*.013)),i),p=1-k/17;c.globalAlpha=(out>.5?.12:.3)*p;c.fillStyle=col;c.beginPath();c.arc(Math.sin(a)*L(i),PY+Math.cos(a)*L(i),r*(.3+.6*p),0,TAU);c.fill();}
      const gl=Math.max(fl,step,i===FK?rev:0);
      if(gl>0){c.globalAlpha=.55*gl;const h=c.createRadialGradient(x,y,r*.6,x,y,r*2.6);h.addColorStop(0,col);h.addColorStop(1,'rgba(255,210,31,0)');c.fillStyle=h;c.beginPath();c.arc(x,y,r*2.6,0,TAU);c.fill();}
      c.globalAlpha=1;c.fillStyle=mix(col,'#FFFFFF',Math.max(.6*fl,.7*step));c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.lineWidth=Math.max(2,r*.1);c.strokeStyle=COL.ink;c.stroke();
      c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(x-r*.34,y-r*.36,r*.2,0,TAU);c.fill();
      if(o>=0&&o<.5&&t<C.loop){c.globalAlpha=1-o/.5;c.strokeStyle=COLD;c.lineWidth=7;c.beginPath();c.arc(x,y,r+70*eo(o/.5),0,TAU);c.stroke();c.globalAlpha=1;}
    }
    // spark burst when the 14 meet
    if(t>=M&&t<M+.8){const u=(t-M)/.8;for(let i=0;i<NP;i++)if(i!==FK)for(let k=0;k<6;k++){const a=rnd(k,i)*TAU,r=130*eo(u)*(.4+rnd(k,i+20));c.globalAlpha=1-u;c.fillStyle=k%2?COL.yellow:COL.cream;c.beginPath();c.arc(P[i][0]+Math.cos(a)*r,P[i][1]+Math.sin(a)*r,7*(1-u)+1,0,TAU);c.fill();}c.globalAlpha=1;}
    // the bar that holds them all on the right, then falls
    const d=t>=C.loop?(1-q)*900:t>C.rel-.1?1500*Math.pow(t-C.rel+.1,2)*1.6:0;
    if(d<1100){c.save();c.translate(0,PY);c.rotate(-A0);c.translate(-18,0);c.rotate(d*.0006);c.fillStyle=COL.cream;c.beginPath();(c as any).roundRect(-13-26-d*.55,170,20,900,10);c.fill();c.restore();}
    // axle
    c.fillStyle=COL.cream;c.beginPath();(c as any).roundRect(-150,PY-24,300,30,15);c.fill();c.fillStyle=COL.ink;c.beginPath();c.arc(0,PY-8,8,0,TAU);c.fill();
  };
  const Y=-625,W=C.warp;
  const msgs=(c:Ctx,t:number)=>{
    const S=(s:string,z:number,bg:string,ink:string,a:number,b:number,r=-.02)=>slab(c,s,0,Y,z,bg,ink,t,a,b,r);
    S('14 WILL LINE UP AGAIN',96,COL.yellow,COL.ink,2.2,4.4);
    S("THE FAKE WON'T",120,COL.coral,COL.cream,4.5,6.8,.02);
    S('ITS ROD IS TOO LONG',104,COL.cream,COL.ink,7,9.4);
    S('5 CLEARED. 10 SUSPECTS',92,COLD,COL.cream,T1,12.4,.018);
    S('LOOK NOW!',150,COL.yellow,COL.ink,W[2][0]-1,13.85);
    S('ONE IS IN NEITHER GROUP',90,COL.cream,COL.ink,13.9,15.7,.018);
    S('DID YOU CATCH IT?',112,COL.yellow,COL.ink,16.4,18.6);
    S('5 SUSPECTS LEFT',120,COLD,COL.cream,T2,21.4,.018);
    S('WATCH THE 5 WARM ONES',94,COL.coral,COL.cream,21.7,23.9);
    S('LAST CHANCE TO GUESS',98,COL.yellow,COL.ink,24.2,26.6,.018);
    const M=C.meet,K=C.card,Z=C.loop+.12;
    S('THERE IT IS!',145,COL.coral,COL.cream,M+.08,K-.02);
    slab(c,'3.5 CM TOO LONG',-205,240,76,COL.cream,COL.ink,t,M+.55,K-.02,.02);
    S('WHICH NUMBER IS IT?',108,COL.yellow,COL.ink,K,Z);
    slab(c,'COUNT',-225,200,150,COL.cream,COL.ink,t,K+.25,Z,-.03);
    slab(c,'FROM THE TOP',-205,390,92,COL.cream,COL.ink,t,K+.4,Z,.015);
  };
  const title=(c:Ctx,k:number)=>{if(k<=0)return;c.save();c.translate(0,-(1-k)*500);slab(c,'1 OF 15 IS FAKE',0,-630,140,COL.yellow,COL.ink,.001,0,99,-.025);c.restore();
    c.save();c.translate(-(1-k)*800,0);slab(c,'FIND',-240,60,230,COL.coral,COL.cream,.001,0,99,-.04);slab(c,'IT!',-240,345,230,COL.coral,COL.cream,.001,0,99,.03);c.restore();};
  view.add(<Draw fn={c=>{
    const t=Math.min(T(),END),j=t-C.meet,k=j>0&&j<.35?(1-j/.35)*10:0;c.save();c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,1920);
    c.save();c.translate(Math.sin(t*90)*k,Math.cos(t*77)*k);world(c,t);c.restore();
    msgs(c,t);title(c,t<C.loop?1-eo((t-1.25)/.35):eo((t-C.loop-.15)/.5));
    if(j>=0&&j<.25){c.globalAlpha=.35*(1-j/.25);c.fillStyle=COL.cream;c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}
    c.restore();
  }}/>);
  yield* T(END,END,linear);
});
