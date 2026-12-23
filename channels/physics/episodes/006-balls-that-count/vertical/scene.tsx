import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp} from '../kit';
import cue from './cues.json';
const C=cue as any,END=C.end,TAU=Math.PI*2,S=C.seg as Record<string,number[]>,K=C.K as number[][];
type Ctx=CanvasRenderingContext2D;
const PY=-365,LEN=600,R0=44,COLS=[COL.yellow,COL.coral,'#58D66B','#6CCBFF','#FF8FD0'],NAMES=5;
const hitsIn=(s:string)=>K.filter(k=>k[0]>=S[s][0]&&k[0]<S[s][1]);
const H6=hitsIn('r6')[0][0];
const th=(t:number)=>{const f=Math.max(0,Math.min(C.TH.length-1.001,t*C.fps)),k=Math.floor(f),q=f-k;return C.TH[k].map((a:number,i:number)=>lerp(a,C.TH[k+1][i],q));};
const text=(c:Ctx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{if(size<1)return;c.font=`${size}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+size*.36);};
const slab=(c:Ctx,s:string,y:number,size:number,bg:string,ink:string,t:number,a:number,b:number,rot=-.02)=>{
  if(t<a||t>b)return;const z=(a<=0?1:back((t-a)/.2))*(1-cl((t-b+.1)/.1));if(z<=0)return;
  c.save();c.translate(0,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+52;c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const mix=(a:string,b:string,p:number)=>{const h=(s:string,i:number)=>parseInt(s.slice(1+2*i,3+2*i),16);return `rgb(${[0,1,2].map(i=>Math.round(lerp(h(a,i),h(b,i),p))).join(',')})`;};
function ball(c:Ctx,x:number,y:number,r:number,col:string,hot:number,steel=0){
  const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);const f=steel>0?mix(col,'#AEB8D6',steel):col;
  g.addColorStop(0,'#FFFFFF');g.addColorStop(.28,f);g.addColorStop(.72,f);g.addColorStop(1,'rgba(11,15,46,1)');
  if(hot>0){c.save();c.globalAlpha=hot*.8;const q=c.createRadialGradient(x,y,r*.6,x,y,r*2.1);q.addColorStop(0,'#FFFFFF');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.beginPath();c.arc(x,y,r*2.1,0,TAU);c.fill();c.restore();}
  c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle=g;c.fill();if(hot>0){c.globalAlpha=hot*.7;c.fillStyle='#FFFFFF';c.fill();c.globalAlpha=1;}
}
export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(COL.ink);
  const draw=(c:Ctx,t:number)=>{
    const A=th(t),steel=cl((t-S.big[0]-.05)/.45)*(1-cl((t-S.calm[0])/.4)),swell=steel<=0?0:t<S.calm[0]?back((t-S.big[0]-.05)/.45):steel;
    const r=[R0*(1+.26*swell),R0,R0,R0,R0],px=[-176-(r[0]-R0),-88,0,88,176];
    const pos=(a:number[],i:number)=>[px[i]+Math.sin(a[i])*LEN,PY+Math.cos(a[i])*LEN];
    let lk=-1;for(let i=0;i<K.length;i++)if(K[i][0]<=t)lk=i;const since=lk>=0?t-K[lk][0]:9,str=lk>=0?cl(K[lk][2]/1.5):0,chaos=t>H6+1&&t<S.calm[0];
    // background: breathes with every click
    c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,1920);
    const mood=cl((t-S.big[0])/.5)*(1-cl((t-S.calm[0])/.5)),pulse=Math.max(0,1-since/.45)*str;
    const gl=c.createRadialGradient(0,200,30,0,200,1000);gl.addColorStop(0,mix(COL.blue,'#8A1F3C',mood));gl.addColorStop(1,'rgba(11,15,46,0)');c.globalAlpha=.62+.38*pulse;c.fillStyle=gl;c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;
    // floor with reflections
    c.fillStyle='rgba(255,243,220,.10)';c.fillRect(-540,322,1080,5);
    for(let i=0;i<5;i++){const p=pos(A,i),d=cl((235-p[1]+60)/140);c.globalAlpha=.42*(1-d*.6);c.fillStyle=i===0&&steel>.5?'#AEB8D6':COLS[i];c.beginPath();c.ellipse(p[0],334,r[i]*(.95-.2*d),9,0,0,TAU);c.fill();}c.globalAlpha=1;
    // bar and strings
    for(let i=0;i<5;i++){const p=pos(A,i);c.strokeStyle='rgba(255,243,220,.75)';c.lineWidth=3;c.beginPath();c.moveTo(px[i]-13,PY-14);c.lineTo(p[0],p[1]-r[i]*.9);c.lineTo(px[i]+13,PY+14);c.stroke();}
    c.lineCap='round';c.strokeStyle='#5F6CA8';c.lineWidth=16;c.beginPath();c.moveTo(-290,PY-14);c.lineTo(290,PY-14);c.stroke();c.strokeStyle=COL.cream;c.lineWidth=18;c.beginPath();c.moveTo(-320,PY+12);c.lineTo(320,PY+12);c.stroke();
    // trails
    for(let i=0;i<5;i++)for(let k=16;k>0;k--){const q=pos(th(Math.max(0,t-k*.011)),i),p=pos(A,i);if(Math.hypot(q[0]-p[0],q[1]-p[1])<6)continue;c.globalAlpha=.2*(1-k/17);c.fillStyle=i===0&&steel>.5?'#AEB8D6':COLS[i];c.beginPath();c.arc(q[0],q[1],r[i]*(1-k/26),0,TAU);c.fill();}c.globalAlpha=1;
    // light runs through the resting balls
    const ltr=lk>=0&&(()=>{const b=th(Math.max(0,K[lk][0]-.05));return Math.abs(b[0])>=Math.abs(b[4]);})();
    const inAsk=t>=S.ask[0]&&t<S.loop[0],au=t-S.ask[0]-.1,w3=Math.floor(au/.75),wk=au-w3*.75;
    for(let i=0;i<5;i++){const p=pos(A,i),o=ltr?i:4-i;let hot=chaos?0:Math.max(0,1-Math.abs(since-.03-o*.03)/.06)*.9;
      let hop=0;if(inAsk&&au>0){const u=wk-i*.13;if(u>0&&u<.3){hop=Math.sin(u/.3*Math.PI);}}
      ball(c,p[0],p[1],r[i]*(1+.16*hop),COLS[i],Math.max(hot,hop*.55),i===0?steel:0);
      if(i===0&&steel>.3){c.save();c.translate(p[0],p[1]);c.rotate(-A[0]);c.globalAlpha=cl(steel*2-.6);text(c,'2X',0,0,50,COL.ink);c.restore();c.globalAlpha=1;}}
    // sparks at the contact
    if(lk>=0&&since<.4&&str>.15){const u=since/.4,a=K[lk][1],x=(px[a]+px[a+1])/2+Math.sin(A[a])*LEN*0,y=PY+LEN;c.globalAlpha=(1-u)*str;c.strokeStyle='#FFFFFF';c.lineCap='round';for(let j=0;j<10;j++){const g=j*TAU/10+.3,q=eo(u);c.lineWidth=7*(1-u)+1;c.beginPath();c.moveTo(x+Math.cos(g)*(55+60*q),y+Math.sin(g)*(55+60*q));c.lineTo(x+Math.cos(g)*(70+105*q),y+Math.sin(g)*(70+105*q));c.stroke();}c.globalAlpha=1;}
    // the sum
    const Y=456,X=215;let L='',Rr='',tl=0,tr=9e9,op='=',cL=COL.yellow,cR=COL.yellow;
    const rounds:[string,string,string,number][]=[['1','1','r1',0],['2','2','r2',S.m2[1]-.12],['3','3','r3',S.m3[1]-.12],['4','4','r4',S.m4[1]-.12]];
    for(const [l,q,s,a] of rounds)if(t>=a){L=l;Rr=q;tl=a;tr=hitsIn(s)[0][0]+.05;}
    const num=(s:string,x:number,t0:number,col:string,size=186)=>{if(t<t0)return;const z=t0<=0?1:back((t-t0)/.22);c.save();c.translate(x,Y);c.scale(z,z);text(c,s,0,0,size,col);c.restore();};
    const lab=(a:string,b:string,k=1)=>{c.globalAlpha=k;text(c,a,-X,Y+120,48,COL.cream);text(c,b,X,Y+120,48,COL.cream);c.globalAlpha=1;};
    if(t<S.m5[0]+.1){num(L,-X,tl,cL);if(t>=tr){num(Rr,X,tr,cR);num('=',0,tr,'#58D66B',150);}else{text(c,'?',X,Y,165,'rgba(255,243,220,.35)');text(c,'=',0,Y,150,'rgba(255,243,220,.35)');}lab('IN','OUT');}
    else if(t<S.down[1]){const hs=hitsIn('r5').map(h=>h[0]),cr=hs.reduce((q,h)=>q+cl((t-h)/.35),0),e=cr-Math.floor(cr),ph=(Math.floor(cr)%2?1-e*e*(3-2*e):e*e*(3-2*e)),up=Math.sin(ph*Math.PI)*62;   // the two numbers swap sides
      const x=lerp(-X,X,ph),z=back((t-S.m5[0]-.1)/.25);c.save();c.translate(0,Y);c.scale(z,z);text(c,'2',x,-up*.6,186,COL.yellow);text(c,'1',-x,up*.6,186,COL.coral);if(up<20)text(c,'+',0,0,130,'rgba(255,243,220,.6)');c.restore();lab('LEFT','RIGHT');}
    else if(t<S.calm[0]+.28){num('2X',-X,S.big[0]+.25,'#C9D2EE',180);
      if(t<H6+.12){c.globalAlpha=cl((t-S.big[0]-.3)/.2);const z=1+.07*Math.sin(t*9);text(c,'?',X,Y,178*z,COL.yellow);text(c,'=',0,Y,150,COL.cream);c.globalAlpha=1;}
      else{const j=chaos?Math.sin(t*60)*4*Math.max(0,1-since/.2):0;num('=',0,0,COL.coral,150);const u=cl((t-H6-.12)/.2);c.strokeStyle=COL.coral;c.lineWidth=17;c.beginPath();c.moveTo(-42,Y+66);c.lineTo(lerp(-42,42,u),lerp(Y+66,Y-66,u));c.stroke();
        c.save();c.translate(X+30+j,Y);const z=back((t-H6-.2)/.22);c.scale(z,z);text(c,'1 FAST',0,-60,84,COL.yellow);text(c,'3 SLOW',0,34,84,COL.cream);c.restore();}
      lab('IN','OUT',cl((t-S.big[0]-.25)/.2));}
    else{const k=1-cl((t-S.loop[0])/.15),z=back((t-S.calm[0]-.28)/.22)*k;c.save();c.translate(0,Y);c.scale(z,z);text(c,'3',-X,0,186,COL.yellow);text(c,'3',X,0,186,COL.yellow);text(c,'=',0,0,150,'#58D66B');c.restore();lab('IN','OUT',1);
      if(k<=0){num('1',-X,S.loop[0]+.3,COL.yellow);const a=eo((t-S.loop[0]-.3)/.3);c.globalAlpha=a;text(c,'?',X,Y,165,'rgba(255,243,220,.35)');text(c,'=',0,Y,150,'rgba(255,243,220,.35)');c.globalAlpha=1;}
    }
    // words
    const T1=-698,T2=-506,W=(x:string,y:number,z:number,bg:string,ink:string,a:number,b:number,q=-.02)=>slab(c,x,y,z,bg,ink,t,a,b,q),I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral;
    const h2=hitsIn('r2')[0][0],h3=hitsIn('r3')[0][0],h4=hitsIn('r4')[0][0],h5=hitsIn('r5')[0][0];
    W('THESE BALLS',T1,140,YE,I,0,S.m2[0]);W('CAN COUNT',T2,140,CR,I,0,S.m2[0],.012);
    W('2 HIT',T1,140,YE,I,S.m2[0]+.1,S.m3[0]);W('2 FLY',T2,140,CR,I,h2+.05,S.m3[0],.012);
    W('3 HIT',T1,140,YE,I,S.m3[0]+.1,S.r3b[0]-.7);W('3 FLY?',T2,140,CR,I,S.m3[0]+.45,h3+.02,.012);W('3 FLY!',T2,140,'#58D66B',I,h3+.05,S.r3b[0]-.7,.012);
    W('HOW DO',T1,140,CR,I,S.r3b[0]-.68,S.m4[0]);W('THEY KNOW?',T2,140,OR,CR,S.r3b[0]-.55,S.m4[0],.012);
    W('4 HIT 1',T1,140,YE,I,S.m4[0]+.1,h4+.85);W('4 FLY',T2,140,CR,I,h4+.05,h4+.85,.012);
    W('CAN WE FOOL THEM?',T1,122,OR,CR,h4+.87,S.m5[0]+.1);
    W('2 FROM LEFT',T1,125,YE,I,S.m5[0]+.12,h5+.02);W('1 FROM RIGHT',T2,125,OR,CR,S.m5[0]+.4,h5+.02,.012);W('THEY SWAP!',T1,145,'#58D66B',I,h5+.06,S.down[0]);
    W("LET'S FOOL THEM",T1,130,OR,CR,S.down[0]+.02,S.big[0]+.9);W('WEIGHS DOUBLE',T2,125,'#C9D2EE',I,S.big[0]+.3,H6-.78,.012);
    W('WILL 2 FLY?',T1,145,YE,I,S.big[0]+.92,H6+.02);W('SLOW MOTION',T2,88,CR,I,H6-.75,H6+.9,.012);
    W('NOPE!',T1,150,OR,CR,H6+.08,H6+1.1);W('THE COUNT',T1,135,CR,I,H6+1.12,H6+2.75);W('IS BROKEN',T2,135,OR,CR,H6+1.22,H6+2.75,.012);
    W('EQUAL BALLS STOP DEAD',T1,98,CR,I,H6+2.8,S.calm[0]+.25);W('THE BIG ONE KEEPS PUSHING',T2,90,YE,I,H6+3.7,S.calm[0]+.25,.012);
    W('3 = 3: WHICH COLOUR',T1,108,YE,I,S.calm[0]+.3,S.loop[0]+.12);W('FLEW ON BOTH SIDES?',T2,108,CR,I,S.calm[0]+.5,S.loop[0]+.12,.012);
    W('THESE BALLS',T1,140,YE,I,S.loop[0]+.2,99);W('CAN COUNT',T2,140,CR,I,S.loop[0]+.3,99,.012);
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();const k=t>=H6&&t<H6+.35?Math.pow(1-(t-H6)/.35,2)*13:0;c.translate(Math.sin(t*95)*k,Math.cos(t*78)*k);draw(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
