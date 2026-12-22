import {makeScene2D} from '@motion-canvas/2d';
import {createSignal, linear} from '@motion-canvas/core';
import {COL, Draw, cl, eo, back, lerp, rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,END=C.end,R=C.R,FY=C.finY,TAU=Math.PI*2;
type Ctx=CanvasRenderingContext2D;
// yellow, red, white, blue, green: the kit has no green, and its blue is too dark on this background
const MC=[COL.yellow,COL.coral,'#FFFFFF','#4C9BFF','#2FE08A'],NAME=['YELLOW','RED','WHITE','BLUE','GREEN'];
const sim=(t:number)=>{const w=C.warp;for(let i=1;i<w.length;i++)if(t<=w[i][0])return lerp(w[i-1][1],w[i][1],(t-w[i-1][0])/(w[i][0]-w[i-1][0]));return w[w.length-1][1];};
const at=(L:any[],f:number,j:number)=>{f=Math.max(0,Math.min(L.length-1.001,f));const i=Math.floor(f);return lerp(L[i][j],L[i+1][j],f-i);};
const px=(s:number,m:number)=>at(C.path,s*C.fps,2*m),py=(s:number,m:number)=>at(C.path,s*C.fps,2*m+1);
const text=(c:Ctx,s:string,x:number,y:number,size:number,fill:string)=>{if(size<1)return;c.font=`${size}px Anton`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+size*.36);};
const slab=(c:Ctx,s:string,y:number,size:number,bg:string,ink:string,t:number,a:number,b:number,rot=-.025)=>{
  if(t<a||t>b)return;const z=(a<=0?1:back((t-a)/.22))*(1-cl((t-b+.13)/.13));if(z<=0)return;
  c.save();c.translate(0,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+60;c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const ball=(c:Ctx,x:number,y:number,r:number,m:number)=>{
  c.fillStyle=MC[m];c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  c.fillStyle='rgba(11,15,46,.22)';c.beginPath();c.arc(x,y,r,.15,Math.PI-.15);c.arc(x,y-r*.45,r*1.08,Math.PI-.75,.75,true);c.fill();
  c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(x-r*.34,y-r*.38,r*.2,0,TAU);c.fill();
  c.lineWidth=r*.13;c.strokeStyle=COL.ink;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();};
const crown=(c:Ctx,x:number,y:number,k:number)=>{c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=COL.yellow;c.strokeStyle=COL.ink;c.lineWidth=5;c.lineJoin='round';c.beginPath();c.moveTo(-27,0);c.lineTo(-32,-32);c.lineTo(-13,-17);c.lineTo(0,-40);c.lineTo(13,-17);c.lineTo(32,-32);c.lineTo(27,0);c.closePath();c.stroke();c.fill();c.restore();};

export default makeScene2D(function*(view){
  const T=createSignal(0);
  const world=(c:Ctx,t:number,s:number)=>{
    const f=t*30,cy=at(C.cam,f,0),z=at(C.cam,f,1),top=cy-960/z-80,bot=cy+960/z+80,vis=(y:number,m=0)=>y>top-m&&y<bot+m;
    c.save();c.scale(z,z);c.translate(0,-cy);
    // the board: one colour band for each part, its name painted on the wall
    const g=c.createLinearGradient(-500,0,500,0);g.addColorStop(0,'#16279a');g.addColorStop(.5,'#1d3ae0');g.addColorStop(1,'#16279a');
    c.fillStyle=g;c.globalAlpha=.55;c.fillRect(-500,top,1000,bot-top);
    C.sec.forEach((q:any,i:number)=>{const y0=q[1]-(i?0:900),y1=i<C.sec.length-1?C.sec[i+1][1]:C.floor;if(i%2&&y1>top&&y0<bot){c.fillStyle=COL.ink;c.globalAlpha=.38;c.fillRect(-500,y0,1000,y1-y0);}});
    c.globalAlpha=1;
    C.sec.forEach((q:any,i:number)=>{if(i&&vis(q[1],200)){c.globalAlpha=.3;text(c,q[0],0,q[1]-62,96,COL.cream);c.globalAlpha=1;}});
    c.fillStyle=COL.cream;for(const x of[-512,500])c.fillRect(x,top,12,Math.min(bot,C.floor)-top);
    // finish line and the pit below it
    if(vis(FY,600)){for(let i=0;i<20;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?COL.ink:COL.cream;c.fillRect(-500+i*50,FY-25+j*25+R,50,25);}
      c.fillStyle=COL.ink;c.fillRect(-540/z,C.floor,1080/z,900);c.fillStyle=COL.cream;c.fillRect(-512,C.floor,1024,14);c.globalAlpha=.3;text(c,'FINISH',0,FY+190,170,COL.cream);c.globalAlpha=1;}
    // bars and spinners
    c.lineCap='round';c.lineWidth=C.TH*2;
    for(const b of C.bars)if(vis(b[1],320)){c.strokeStyle=COL.cream;c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(b[2],b[3]);c.stroke();}
    for(const w of C.spin)if(vis(w[1],200)){const a=w[4]+w[3]*s;c.globalAlpha=.12;c.fillStyle=COL.cream;c.beginPath();c.arc(w[0],w[1],w[2]+9,0,TAU);c.fill();c.globalAlpha=1;
      c.strokeStyle=COL.cream;for(const q of[0,Math.PI/2]){const u=Math.cos(a+q)*w[2],v=Math.sin(a+q)*w[2];c.beginPath();c.moveTo(w[0]-u,w[1]-v);c.lineTo(w[0]+u,w[1]+v);c.stroke();}
      c.fillStyle=COL.ink;c.beginPath();c.arc(w[0],w[1],15,0,TAU);c.fill();c.lineWidth=7;c.stroke();c.lineWidth=C.TH*2;}
    // pegs take the colour of the last marble that touched them
    C.pegs.forEach((p:any,i:number)=>{if(!vis(p[1],80))return;let h:any=null;for(const q of C.paint[i]||[])if(q[0]<=s)h=q;
      const u=h?s-h[0]:9,k=1+.35*Math.exp(-9*u)*(p[3]?.6:1.6),big=p[3]===1;
      if(h&&u<.5){c.globalAlpha=.6*(1-u/.5);c.strokeStyle=MC[h[1]];c.lineWidth=8;c.beginPath();c.arc(p[0],p[1],p[2]+70*eo(u/.5),0,TAU);c.stroke();c.globalAlpha=1;}
      c.beginPath();c.arc(p[0],p[1],p[2]*k,0,TAU);
      if(big){c.fillStyle=h?MC[h[1]]:COL.deep;c.fill();c.lineWidth=9;c.strokeStyle=COL.cream;c.stroke();c.beginPath();c.arc(p[0],p[1],p[2]*.45*k,0,TAU);c.fillStyle=h?COL.ink:COL.cream;c.fill();}
      else{c.fillStyle=h?MC[h[1]]:'#93A3FF';c.fill();}});
    // trails, marbles, sparks
    for(let m=0;m<5;m++){for(let k=26;k>0;k--){const q=s-k*.013;if(q<0)continue;const p=1-k/27;c.globalAlpha=.4*p;c.fillStyle=MC[m];c.beginPath();c.arc(px(q,m),py(q,m),R*(.2+.7*p),0,TAU);c.fill();}c.globalAlpha=1;}
    for(const h of C.hits){const u=(s-h[0])/.3;if(u<0||u>=1||h[4]<260||!vis(h[3]))continue;const a0=Math.atan2(py(h[0],h[1])-h[3],px(h[0],h[1])-h[2]);
      for(let k=0;k<7;k++){const a=a0+(rnd(k,h[0])-.5)*2.6,r=95*eo(u)*(.4+rnd(k,h[0]+3));c.globalAlpha=1-u;c.fillStyle=k%2?COL.cream:MC[h[1]];c.beginPath();c.arc(h[2]+Math.cos(a)*r,h[3]+Math.sin(a)*r,6*(1-u)+1,0,TAU);c.fill();}}
    c.globalAlpha=1;
    for(let m=0;m<5;m++)ball(c,px(s,m),py(s,m),R,m);
    if(t>=C.lead&&t<C.win){const m=s>=sim(C.passed)?1:4;crown(c,px(s,m),py(s,m)-R-8,1*back((t-C.lead)/.3));}
    if(t>=C.win)crown(c,px(s,1),py(s,1)-R-8,1.25);
    c.restore();
  };
  const hud=(c:Ctx,t:number,s:number)=>{   // live order, and how far down the board everyone is
    const a=eo((t-2)/.35)*(1-cl((t-C.win-.1)/.25));if(a<=0)return;
    c.save();c.translate(0,-(1-a)*330);c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,392);
    const o=[0,1,2,3,4].sort((p,q)=>at(C.rank,t*30,q)-at(C.rank,t*30,p));
    for(const m of o){const r=at(C.rank,t*30,m),x=(r-2)*170;ball(c,x,-692,52,m);text(c,`${Math.round(r)+1}`,x,-694,58,COL.ink);}
    c.lineCap='round';c.lineWidth=10;c.strokeStyle=COL.blue;c.beginPath();c.moveTo(-440,-606);c.lineTo(420,-606);c.stroke();
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?COL.cream:COL.ink;c.fillRect(432+i*13,-632+j*13,13,13);}
    for(const m of o)ball(c,lerp(-440,420,cl(py(s,m)/FY)),-606,17,m);
    c.restore();};
  const SY=535;
  const msgs=(c:Ctx,t:number)=>{
    slab(c,'5 MARBLES. 1 WINNER',SY,88,COL.cream,COL.ink,t,2.1,4.5,.018);
    slab(c,'GREEN TAKES THE LEAD',SY,84,MC[4],COL.ink,t,C.lead+.1,C.lead+2.6);
    slab(c,'THEY ARE CATCHING UP!',SY,84,COL.cream,COL.ink,t,9,11.3,.018);
    slab(c,'HALF TIME: RED IS LAST',SY,80,COL.coral,COL.cream,t,C.half,C.half+1.45);
    slab(c,'LAST AT HALF TIME WINS 2 IN 100',SY,68,COL.cream,COL.ink,t,C.half+1.5,C.half+4.1,.018);
    slab(c,'4 MARBLES CHASING GREEN',SY,80,COL.yellow,COL.ink,t,C.half+4.5,C.half+6.6,-.018);
    slab(c,'GREEN HAS LED FOR 15 SECONDS',SY,70,MC[4],COL.ink,t,C.lead+15,C.lead+17.2);
    slab(c,'IS IT OVER?',SY,100,COL.yellow,COL.ink,t,C.lead+17.4,C.warp[2][0]+.2,.02);
  };
  const results=(c:Ctx,t:number)=>{
    const w=C.win;if(t<w)return;const o=1-cl((t-C.card)/.15);if(o<=0)return;c.globalAlpha=o;
    slab(c,'RED WINS!',-560,190,COL.coral,COL.cream,t,w+.12,99,-.03);
    slab(c,'BY 0.05 SECONDS',-370,104,COL.cream,COL.ink,t,w+.5,99,.018);
    slab(c,'GREEN LED FOR 19.9 SECONDS',SY,72,MC[4],COL.ink,t,w+1.7,C.card,-.018);
    c.globalAlpha=1;};
  const question=(c:Ctx,t:number)=>{
    const u=t-C.card;if(u<0)return;const o=(1-cl((t-C.loop)/.15));if(o<=0)return;c.globalAlpha=.84*cl(u/.15)*o;c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,1920);c.globalAlpha=o;
    slab(c,'WHO CAME 3RD?',-400,150,COL.yellow,COL.ink,t,C.card,99,-.03);
    const q=[1,4,-1],cyc=[0,2,3][Math.floor(u*5)%3];
    q.forEach((m,i)=>{const z=back((u-.25-.2*i)/.25);if(z<=0)return;const x=(i-1)*310,y=-10+(i===2?Math.sin(u*7)*14:0);c.save();c.translate(x,y);c.scale(z,z);
      ball(c,0,0,125,m<0?cyc:m);if(m<0){c.lineWidth=16;c.lineJoin='round';c.strokeStyle=COL.cream;c.font='190px Anton';c.textAlign='center';c.strokeText('?',0,68);text(c,'?',0,0,190,COL.ink);}else if(!i)crown(c,0,-128,2.2);
      c.restore();c.save();c.translate(x,205);c.scale(z,z);text(c,['1ST','2ND','3RD'][i],0,0,90,COL.cream);c.restore();});
    slab(c,'COMMENT THE COLOUR',400,84,COL.cream,COL.ink,t,C.card+.95,99,.018);c.globalAlpha=1;};
  const title=(c:Ctx,k:number)=>{if(k<=0)return;c.save();c.translate(0,-(1-k)*700);
    slab(c,'PICK A',-600,190,COL.yellow,COL.ink,.001,0,99,-.03);slab(c,'COLOUR',-335,250,COL.yellow,COL.ink,.001,0,99,-.03);c.restore();};
  view.add(<Draw fn={c=>{
    const t=Math.min(T(),END);c.save();c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,1920);
    if(t<C.loop){const s=sim(t),j=t-C.win,k=j>0&&j<.35?(1-j/.35)*12:0;
      c.save();c.translate(Math.sin(t*90)*k,Math.cos(t*77)*k);world(c,t,s);c.restore();
      title(c,1-eo((t-1.8)/.3));hud(c,t,s);msgs(c,t);results(c,t);
      if(j>=0&&j<.25){c.globalAlpha=.3*(1-j/.25);c.fillStyle=COL.cream;c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}
      question(c,t);
    }else{   // the whole race rewinds into the first frame
      const u=cl((t-C.loop)/(END-C.loop-.04)),p=u*u*(3-2*u),v=C.card*(1-p);world(c,v,sim(v));question(c,t);title(c,eo((u-.55)/.45));}
    c.restore();
  }}/>);
  yield* T(END,END,linear);
});
