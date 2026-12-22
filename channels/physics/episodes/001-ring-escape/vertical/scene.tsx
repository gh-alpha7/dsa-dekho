import {makeScene2D} from '@motion-canvas/2d';
import {createSignal, linear} from '@motion-canvas/core';
import {COL, Draw, cl, eo, back, lerp, rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,END=C.end,ESC=C.esc,N=8,CY=-90,TAU=Math.PI*2;
const mix=(a:string,b:string,p:number)=>{const h=(s:string,i:number)=>parseInt(s.slice(1+i*2,3+i*2),16);return `rgb(${[0,1,2].map(i=>Math.round(lerp(h(a,i),h(b,i),p))).join(',')})`;};
const RC=(i:number)=>i<4?mix(COL.yellow,COL.coral,i/3):mix(COL.coral,COL.cream,(i-3)/4);
// real time until the escape, then slow motion
const sim=(t:number)=>t<=ESC?t:Math.min(ESC+.95,ESC+(t-ESC)*.5);
const pos=(s:number)=>{const f=Math.max(0,s)*C.fps,i=Math.min(C.path.length-2,Math.floor(f)),u=Math.min(1,f-i),a=C.path[i],b=C.path[i+1];return [lerp(a[0],b[0],u),lerp(a[1],b[1],u)];};
const text=(c:CanvasRenderingContext2D,s:string,x:number,y:number,size:number,fill:string,align:CanvasTextAlign='center')=>{if(size<1)return;c.font=`${size}px Anton`;c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+size*.36);};
const slab=(c:CanvasRenderingContext2D,s:string,y:number,size:number,bg:string,ink:string,t:number,a:number,b:number,rot=-.025)=>{
  if(t<a||t>b)return;const z=(a<=0?1+.06*(1-cl(t/.25)):back((t-a)/.22))*(1-cl((t-b+.14)/.14));if(z<=0)return;
  c.save();c.translate(0,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+64;c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};

export default makeScene2D(function*(view){
  const T=createSignal(0);
  const ring=(c:CanvasRenderingContext2D,i:number,s:number,alpha:number,z=1)=>{
    const [R,w,a0,half]=C.rings[i],a=a0+w*s;
    const hs=C.hits.filter((h:any)=>h[1]===i&&h[0]<=s&&s-h[0]<.6);
    const trace=()=>{c.beginPath();const n=110;for(let k=0;k<=n;k++){const b=a+half+(TAU-2*half)*k/n;let d=0;
      for(const h of hs){const q=s-h[0],ph=Math.atan2(h[3],h[2]);const e=Math.abs(((b-ph)%TAU+TAU+Math.PI)%TAU-Math.PI)*R/85;d+=15*Math.exp(-7*q)*Math.sin(q*34)*Math.exp(-e*e);}
      const r=(R+d)*z;k?c.lineTo(Math.cos(b)*r,Math.sin(b)*r):c.moveTo(Math.cos(b)*r,Math.sin(b)*r);}};
    const fl=Math.max(0,...hs.map((h:any)=>1-(s-h[0])/.28));
    c.lineCap='round';c.lineJoin='round';trace();
    c.strokeStyle=RC(i);c.globalAlpha=alpha*(.12+.25*fl);c.lineWidth=C.H*2+22+14*fl;c.stroke();
    c.globalAlpha=alpha;c.lineWidth=C.H*2;c.strokeStyle=fl>0?mix2(RC(i),fl):RC(i);c.stroke();c.globalAlpha=1;};
  const mix2=(rgb:string,p:number)=>{const v=rgb.match(/\d+/g)!.map(Number);return `rgb(${v.map(x=>Math.round(lerp(x,255,p*.8))).join(',')})`;};
  const world=(c:CanvasRenderingContext2D,t:number,s:number)=>{
    const cur=C.brk.filter((b:number)=>b<=s).length,last=cur>=7&&s<ESC;
    // light behind the ring that is holding the ball
    const R=cur<N?C.rings[cur][0]:460,late=s>25&&s<ESC?Math.pow(1-(s%1),2):0;
    const g=c.createRadialGradient(0,0,R*.2,0,0,R*1.9);g.addColorStop(0,COL.blue);g.addColorStop(.5,COL.deep);g.addColorStop(1,'rgba(18,38,184,0)');
    c.globalAlpha=.42;c.fillStyle=g;c.fillRect(-540,-960,1080,2000);c.globalAlpha=1;
    if(late){const h=c.createRadialGradient(0,0,250,0,0,1000);h.addColorStop(0,'rgba(255,91,61,0)');h.addColorStop(1,COL.coral);c.globalAlpha=.4*late;c.fillStyle=h;c.fillRect(-540,-960,1080,2000);c.globalAlpha=1;}
    for(let i=N-1;i>=cur;i--){const b=i?C.brk[i-1]:-9;ring(c,i,s,i===cur?lerp(.62,1,i?cl((s-b)/.2):1):.62);}
    // broken rings fall apart
    C.brk.forEach((b:number,i:number)=>{const u=s-b;if(u<0||u>1.1)return;const [R,w,a0,half]=C.rings[i],n=14+i*4;
      for(let k=0;k<n;k++){const a=a0+w*b+half+(TAU-2*half)*(k+.5)/n,sp=150+260*rnd(k,i),x=Math.cos(a)*(R+sp*u),y=Math.sin(a)*(R+sp*u)+700*u*u,l=(TAU-2*half)*R/n*.42*(1-u/1.1);
        c.save();c.translate(x,y);c.rotate(a+Math.PI/2+(rnd(k,i+9)-.5)*9*u);c.globalAlpha=1-u/1.1;c.strokeStyle=RC(i);c.lineWidth=C.H*2;c.lineCap='round';c.beginPath();c.moveTo(-l,0);c.lineTo(l,0);c.stroke();c.restore();}
      const q=cl(u/.45);if(q<1){c.globalAlpha=(1-q)*.7;c.strokeStyle=COL.cream;c.lineWidth=20*(1-q);c.beginPath();c.arc(0,0,R+q*90,0,TAU);c.stroke();c.globalAlpha=1;}});
    // sparks, more of them on the ends of a gap
    for(const h of C.hits){const u=(s-h[0])/(h[4]?.55:.3);if(u<0||u>=1)continue;const n=h[4]?16:6,an=Math.atan2(-h[3],-h[2]);
      for(let k=0;k<n;k++){const a=an+(rnd(k,h[0])-.5)*(h[4]?5:2.4),r=(h[4]?150:75)*eo(u)*(.4+rnd(k,h[0]+3));c.globalAlpha=1-u;c.fillStyle=k%2?COL.yellow:COL.cream;c.beginPath();c.arc(h[2]+Math.cos(a)*r,h[3]+Math.sin(a)*r,(h[4]?8:5)*(1-u)+1,0,TAU);c.fill();}}
    c.globalAlpha=1;
    // trail and ball
    for(let k=34;k>0;k--){const q=s-k*.011;if(q<0)continue;const [x,y]=pos(q),p=1-k/35;c.globalAlpha=.5*p;c.fillStyle=mix(COL.coral,COL.yellow,p);c.beginPath();c.arc(x,y,C.BR*(.25+.7*p),0,TAU);c.fill();}
    c.globalAlpha=1;const [x,y]=pos(s);const gl=c.createRadialGradient(x,y,8,x,y,70);gl.addColorStop(0,'rgba(255,243,220,.75)');gl.addColorStop(1,'rgba(255,210,31,0)');c.fillStyle=gl;c.beginPath();c.arc(x,y,70,0,TAU);c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(x,y,C.BR,0,TAU);c.fill();
  };
  const hud=(c:CanvasRenderingContext2D,t:number,s:number)=>{
    const left=Math.max(0,C.limit-Math.min(t,ESC)),late=t>25&&t<ESC,p=late?Math.pow(1-(t%1),3):0;
    const bx=t>=ESC?1+.25*Math.exp(-5*(t-ESC)):1+.12*p;
    c.save();c.translate(0,-672);c.scale(bx,bx);text(c,(Math.floor(left*10+1e-6)/10).toFixed(1),0,0,150,t>=ESC?COL.yellow:late?COL.coral:COL.cream);c.restore();
    const cur=C.brk.filter((b:number)=>b<=s).length;
    for(let i=0;i<N;i++){const x=(i-3.5)*104,b=C.brk[i],done=s>=b&&t<C.card,on=i===cur,z=on?1.12+.05*Math.sin(t*7):done?1+.5*Math.exp(-7*(s-b)):1;
      c.save();c.translate(x,416);c.scale(z,z);c.beginPath();c.arc(0,0,36,0,TAU);
      if(on){c.fillStyle=RC(i);c.fill();}else{c.fillStyle=COL.ink;c.fill();c.lineWidth=5;c.strokeStyle=RC(i);c.globalAlpha=done?.4:.75;c.stroke();}
      text(c,''+(i+1),0,0,44,on?COL.ink:RC(i));c.globalAlpha=1;
      if(done){c.strokeStyle=COL.cream;c.lineWidth=7;c.lineCap='round';const u=cl((s-b)/.15);c.beginPath();c.moveTo(-26,26);c.lineTo(-26+52*u,26-52*u);c.stroke();}
      c.restore();}
  };
  const SY=541;
  const msgs=(c:CanvasRenderingContext2D,t:number)=>{
    slab(c,'CAN IT GET OUT?',SY,88,COL.yellow,COL.ink,t,0,2.6);
    slab(c,'96 OF 100 TRIES FAIL',SY,80,COL.coral,COL.cream,t,2.6,5.4,.018);
    slab(c,'20 SECONDS LEFT',SY,80,COL.cream,COL.ink,t,10,12);
    slab(c,'HALF TIME. 5 RINGS LEFT',SY,72,COL.yellow,COL.ink,t,15,16.6,.018);
    slab(c,'LAST RING!',SY,88,COL.coral,COL.cream,t,C.brk[6],C.brk[6]+1.7);
    slab(c,'SO CLOSE!',SY,88,COL.yellow,COL.ink,t,C.close,C.close+1.3,.02);
  };
  const question=(c:CanvasRenderingContext2D,t:number)=>{
    const u=t-C.card;if(u<0)return;const o=1-cl((t-C.loop)/.2);c.globalAlpha=o;
    const z=(d:number)=>back((u-d)/.25);
    // the eight rings again, numbered from the smallest; a light runs through them
    const sw=(u*5)%11;c.save();c.translate(0,CY);const k=eo(u/.35);
    for(let i=N-1;i>=0;i--){const R=C.rings[i][0]*k,d=Math.max(0,1-Math.abs(sw-i)/1.3);c.globalAlpha=o*(.22+.55*d);c.strokeStyle=RC(i);c.lineWidth=10+12*d;c.beginPath();c.arc(0,0,R,0,TAU);c.stroke();}
    c.globalAlpha=o;c.restore();
    const box=(s:string,y:number,size:number,bg:string,ink:string,q:number,rot:number)=>{if(q<=0)return;c.save();c.translate(0,y);c.rotate(rot);c.scale(q,q);c.font=`${size}px Anton`;const w=c.measureText(s).width+70;c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
    box('WHICH RING',-215,170,COL.yellow,COL.ink,z(0),-.03);
    box('HELD LONGEST?',10,140,COL.coral,COL.cream,z(.25),.02);
    box('1 = SMALLEST',180,84,COL.cream,COL.ink,z(.55),-.02);
    c.globalAlpha=1;
  };
  view.add(<Draw fn={c=>{
    const t=Math.min(T(),END),s=sim(t);c.save();
    c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,1920);
    if(t<C.loop){
      const hit=C.brk.filter((b:number)=>b<=s&&s-b<.3).pop(),k=hit===undefined?0:(1-(s-hit)/.3)*10;
      c.save();c.translate(Math.sin(t*90)*k,CY+Math.cos(t*77)*k);world(c,t,s);c.restore();
      hud(c,t,s);msgs(c,t);
      if(t>=ESC&&t<ESC+.25){c.globalAlpha=.6*(1-(t-ESC)/.25);c.fillStyle=COL.cream;c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}
      if(t>=ESC&&t<C.card+.1){const u=t-ESC;slab(c,'IT GOT OUT!',-170,170,COL.yellow,COL.ink,t,ESC+.1,C.card,-.04);slab(c,'0.2 SECONDS LEFT',30,104,COL.cream,COL.ink,t,ESC+.45,C.card,.02);}
      question(c,t);
    }else{ // pop back into the first frame
      const p=eo((t-C.loop)/(END-C.loop-.03));c.save();c.translate(0,CY);c.scale(p,p);world(c,0,0);c.restore();
      question(c,t);c.save();c.globalAlpha=1;c.translate(0,(1-p)*500);
      slab(c,'CAN IT GET OUT?',SY,88*1.06,COL.yellow,COL.ink,.001,0,2.6);c.restore();
      c.save();hud2(c,p);c.restore();
    }
    c.restore();
  }}/>);
  const hud2=(c:CanvasRenderingContext2D,p:number)=>{text(c,(30*p).toFixed(1),0,-672,150,COL.cream);c.save();c.translate(0,(1-p)*500);
    for(let i=0;i<N;i++){c.save();c.translate((i-3.5)*104,416);if(!i)c.scale(1.12,1.12);c.beginPath();c.arc(0,0,36,0,TAU);c.fillStyle=i?COL.ink:RC(0);c.fill();if(i){c.lineWidth=5;c.strokeStyle=RC(i);c.globalAlpha=.75;c.stroke();}text(c,''+(i+1),0,0,44,i?RC(i):COL.ink);c.restore();}c.restore();};
  yield* T(END,END,linear);
});
