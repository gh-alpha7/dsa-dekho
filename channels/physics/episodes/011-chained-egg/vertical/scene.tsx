import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,END=C.end as number,TAU=Math.PI*2,V=C.V as Record<string,number>,N=C.N as number,G=9.81,LINE=C.LINE as number,PAN=C.PAN as number,TL=C.TL as number,TH=C.TH as number,FREE=C.FREE as number,S0=C.S0 as number;
type Ctx=CanvasRenderingContext2D;
const Z0=330,OY=-360,I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,PINK='#FF9CCB',GREEN='#7BE07F',BLUE='#6FA8FF';
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const mix=(a:number[],b:number[],p:number)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],cl(p)))).join(',')})`;
/** simulated places at simulation time s: x0,y0,x1,y1 ... in metres */
const at=(n:string,s:number)=>{const P=C.S[n] as number[][],f=Math.max(0,Math.min(P.length-1.001,s*C.FS)),k=Math.floor(f),q=f-k;return P[k].map((a,i)=>lerp(a,P[k+1][i],q));};
const speeds=(n:string,s:number)=>{const h=1/C.FS,a=at(n,Math.max(0,s-h)),b=at(n,s+h),r:number[]=[];for(let i=0;i<=N;i++)r.push(Math.hypot(b[2*i]-a[2*i],b[2*i+1]-a[2*i+1])/(s<h?s+h:2*h));return r;};
const text=(c:Ctx,s:string,x:number,y:number,z:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${z}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+z*.36);};
const tag=(c:Ctx,s:string,x:number,y:number,z:number,bg:string,ink:string,k:number,rot=0)=>{if(k<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width+z*.42;c.fillStyle=bg;c.fillRect(-w/2,-z*.66,w,z*1.32);text(c,s,0,0,z,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:Math.min(1.05,back((t-a)/.2))*(1-cl((t-b+.1)/.1));

// ---------- kitchen
function kitchen(c:Ctx,t:number,pans:number[]){
  const g=c.createLinearGradient(0,-960,0,960);g.addColorStop(0,'#0E4A52');g.addColorStop(.6,'#157078');g.addColorStop(1,'#1B858A');c.fillStyle=g;c.fillRect(-541,-1000,1082,2000);
  c.strokeStyle='rgba(255,255,255,.075)';c.lineWidth=5;for(let y=-960;y<700;y+=120){c.beginPath();c.moveTo(-541,y);c.lineTo(541,y);c.stroke();const o=((y+960)/120)%2?90:0;for(let x=-540+o;x<=540;x+=180){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+120);c.stroke();}}
  const w=c.createRadialGradient(0,-100,100,0,-100,900);w.addColorStop(0,'rgba(255,214,140,.22)');w.addColorStop(1,'rgba(0,10,30,.32)');c.fillStyle=w;c.fillRect(-541,-1000,1082,2000);
  // stove
  c.fillStyle='#2A2F45';c.fillRect(-541,690,1082,300);c.fillStyle='#454C69';c.fillRect(-541,690,1082,16);
  for(let k=0;k<4;k++){c.fillStyle='#171A2B';c.beginPath();c.arc(-330+k*220,800,38,0,TAU);c.fill();c.strokeStyle=CR;c.lineWidth=7;c.beginPath();c.moveTo(-330+k*220,800);c.lineTo(-330+k*220+20,774);c.stroke();}
  for(const x of pans){for(let k=-4;k<=4;k++){const h=26+10*Math.sin(t*23+k*2.1+x);c.fillStyle='#4FB4FF';c.beginPath();c.moveTo(x+k*22-10,690);c.quadraticCurveTo(x+k*22-8,690-h*.6,x+k*22,690-h);c.quadraticCurveTo(x+k*22+8,690-h*.6,x+k*22+10,690);c.fill();}}
}
const PY=OY+PAN*Z0;
function pan(c:Ctx,x:number,r=125){c.fillStyle='#10121F';c.beginPath();c.ellipse(x,PY+4,r,34,0,0,Math.PI);c.lineTo(x-r*.8,PY+52);c.lineTo(x+r*.8,PY+52);c.closePath();c.fill();c.beginPath();c.moveTo(x-r,PY+4);c.quadraticCurveTo(x-r*.95,PY+58,x-r*.7,PY+58);c.lineTo(x+r*.7,PY+58);c.quadraticCurveTo(x+r*.95,PY+58,x+r,PY+4);c.fill();
  c.fillStyle='#4B5270';c.beginPath();c.ellipse(x,PY,r,32,0,0,TAU);c.fill();c.fillStyle='#22263B';c.beginPath();c.ellipse(x,PY+2,r-11,25,0,0,TAU);c.fill();c.fillStyle='rgba(255,196,90,.18)';c.beginPath();c.ellipse(x,PY+4,r-26,17,0,0,TAU);c.fill();}
function beam(c:Ctx){c.fillStyle='#4A2612';c.fillRect(-541,-486,1082,64);c.fillStyle='#A9642F';c.fillRect(-541,-486,1082,50);c.strokeStyle='rgba(74,38,18,.5)';c.lineWidth=4;for(let k=0;k<3;k++){c.beginPath();for(let x=-541;x<=541;x+=30)c.lineTo(x,-476+k*14+Math.sin(x*.012+k*2)*4);c.stroke();}}
/** wooden clip whose jaws end at (x,y); o = how far it is open */
function clip(c:Ctx,x:number,y:number,o:number,s=1,shake=0){c.save();c.translate(x+shake,y);c.scale(s,s);const top=-(y+430)/s;c.strokeStyle='#D9DDE8';c.lineWidth=8;c.beginPath();c.moveTo(0,top-8);c.lineTo(0,-20);c.stroke();
  for(const q of[-1,1]){c.save();c.translate(0,-22);c.rotate(-q*o*.55);c.fillStyle='#F0C27A';c.strokeStyle='#5B3312';c.lineWidth=4;c.beginPath();c.moveTo(q*3,-16);c.lineTo(q*17,-16);c.lineTo(q*15,34);c.lineTo(q*3,38);c.closePath();c.fill();c.stroke();c.restore();}
  c.fillStyle='#8C93A8';c.beginPath();c.arc(0,-22,8,0,TAU);c.fill();c.restore();}
function hook(c:Ctx,x:number,y:number,s=1){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=I;c.lineCap='round';for(const [w,col] of [[22,I],[12,'#E9EDF7']] as [number,string][]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(0,-(y+425)/s);c.lineTo(0,-26);c.arc(0,-8,17,-Math.PI*.5,Math.PI*.95);c.stroke();}c.restore();}

// ---------- chain: 32 links, glow by speed
const GREY=[150,161,186],OG=[255,120,40],BR=[255,236,120];
function chain(c:Ctx,P:number[],sp:number[],X:(m:number)=>number,Y:(m:number)=>number,w:number,z:number,glow=1){
  for(let pass=0;pass<2;pass++)for(let i=0;i<N;i++){if((i%2)!==pass)continue;const x=X(P[2*i]),y=Y(P[2*i+1]),x2=X(P[2*i+2]),y2=Y(P[2*i+3]),l=Math.hypot(x2-x,y2-y),v=(sp[i]+sp[i+1])/2,k=cl((v-1.2)/8)*glow,col=k<.5?mix(GREY,OG,k*2):mix(OG,BR,k*2-1);
    c.save();c.translate((x+x2)/2,(y+y2)/2);c.rotate(Math.atan2(y2-y,x2-x));const h=l/2+w*.32;c.lineCap='round';
    if(k>.12){c.strokeStyle=k<.5?`rgba(255,120,40,${.38*k})`:`rgba(255,214,90,${.42*k})`;c.lineWidth=w*2.6;c.beginPath();c.moveTo(-h*.7,0);c.lineTo(h*.7,0);c.stroke();}
    if(pass===0){const lw=w*.34;for(const [q,cc] of [[lw+5*z,I],[lw,col]] as [number,string][]){c.strokeStyle=cc;c.lineWidth=q;c.beginPath();c.roundRect(-h,-w*.5,2*h,w,w*.5);c.stroke();}}
    else{for(const [q,cc] of [[w*.42+5*z,I],[w*.42,col]] as [number,string][]){c.strokeStyle=cc;c.lineWidth=q;c.beginPath();c.moveTo(-h,0);c.lineTo(h,0);c.stroke();}}
    c.restore();}
}
// ---------- egg. mood: 0 calm, 1 scared, 2 dizzy
function eggShape(c:Ctx){c.beginPath();c.moveTo(0,-58);c.bezierCurveTo(27,-58,46,-14,46,12);c.bezierCurveTo(46,40,25,54,0,54);c.bezierCurveTo(-25,54,-46,40,-46,12);c.bezierCurveTo(-46,-14,-27,-58,0,-58);c.closePath();}
function egg(c:Ctx,x:number,y:number,col:string,rot:number,mood:number,t:number,s=1,ghost=false){c.save();c.translate(x,y);c.rotate(rot);c.scale(s*1.16,s*1.16);eggShape(c);
  if(ghost){c.fillStyle='rgba(255,255,255,.12)';c.fill();c.setLineDash([9,10]);c.lineWidth=5;c.strokeStyle='#FFFFFF';c.stroke();c.setLineDash([]);c.restore();return;}
  c.fillStyle=col;c.fill();c.save();c.clip();c.fillStyle='rgba(11,15,46,.15)';c.beginPath();c.rect(-80,-80,160,160);c.ellipse(-10,-9,45,56,0,0,TAU);c.fill('evenodd');c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-20,-30,8,14,.5,0,TAU);c.fill();c.restore();c.lineWidth=5;c.strokeStyle=I;eggShape(c);c.stroke();
  for(const q of[-1,1]){const r=mood===1?14:12;c.fillStyle='#FFFFFF';c.beginPath();c.arc(q*16,-2,r,0,TAU);c.fill();c.lineWidth=3.5;c.stroke();
    if(mood===2){c.lineWidth=3;c.beginPath();for(let k=0;k<=24;k++){const a=k*.55+t*7*q,d=k*.42;c.lineTo(q*16+Math.cos(a)*d,-2+Math.sin(a)*d);}c.stroke();}
    else{c.fillStyle=I;c.beginPath();c.arc(q*16+(mood?0:1),-2+(mood?5:3),mood===1?5:6,0,TAU);c.fill();}}
  c.fillStyle=I;c.beginPath();if(mood===1){c.ellipse(0,26,8,11,0,0,TAU);c.fill();c.fillStyle=OR;c.beginPath();c.ellipse(0,31,5,5,0,0,TAU);c.fill();}else if(mood===2){c.lineWidth=4;c.moveTo(-13,24);c.quadraticCurveTo(-6,16,0,24);c.quadraticCurveTo(6,32,13,24);c.stroke();}else{c.lineWidth=4;c.moveTo(-8,20);c.lineTo(8,20);c.stroke();}
  c.restore();}
function fried(c:Ctx,x:number,u:number,col:string,t:number){if(u<0)return;const k=Math.min(1.08,back(u/.22)),y=PY-4;
  c.save();c.translate(x,y);c.scale(k,k);c.fillStyle='#FFFFFF';c.strokeStyle=I;c.lineWidth=5;c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,r=1+.10*Math.sin(a*5+1)+.06*Math.sin(a*3+t*5);c.lineTo(Math.cos(a)*92*r,Math.sin(a)*24*r+3);}c.closePath();c.stroke();c.fill();
  const wob=Math.sin(t*16)*2.5*Math.max(.25,1-u);c.fillStyle='#FFB01F';c.beginPath();c.moveTo(-44,3);c.bezierCurveTo(-44,-50+wob,44,-50-wob,44,3);c.bezierCurveTo(36,14,-36,14,-44,3);c.fill();c.lineWidth=4;c.stroke();
  for(const q of[-1,1]){c.fillStyle='#FFFFFF';c.beginPath();c.arc(q*14,-16,9,0,TAU);c.fill();c.lineWidth=3;c.stroke();c.fillStyle=I;c.beginPath();c.arc(q*14,-15,4,0,TAU);c.fill();c.lineWidth=5;c.beginPath();c.moveTo(q*25,-31);c.lineTo(q*6,-24);c.stroke();}
  c.lineWidth=4;c.beginPath();c.arc(0,6,8,Math.PI*1.15,Math.PI*1.85);c.stroke();c.restore();
  // shells, drops, steam
  for(const q of[-1,1]){const v=Math.min(u,.55),sx=x+q*(20+150*v),sy=y-30-420*v+900*v*v,r=q*v*5;c.save();c.translate(sx,Math.min(sy,y+12));c.rotate(r);c.scale(.62,.62);c.fillStyle=col;c.strokeStyle=I;c.lineWidth=7;c.beginPath();c.moveTo(-44,0);for(let i=0;i<=6;i++)c.lineTo(-44+i*14.7,i%2?-13:2);c.bezierCurveTo(44,42,22,54,0,54);c.bezierCurveTo(-22,54,-44,42,-44,0);c.fill();c.stroke();c.restore();}
  if(u<.45)for(let i=0;i<12;i++){const a=-Math.PI*(.08+.84*rnd(i,3)),d=(90+130*rnd(i,4))*eo(u/.45);c.globalAlpha=1-u/.45;c.fillStyle=i%2?'#FFFFFF':'#FFB01F';c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,9-i%4*1.5,0,TAU);c.fill();}
  for(let i=0;i<3;i++){const p=((u*.8+i/3)%1);c.globalAlpha=.32*Math.sin(p*Math.PI)*cl(u*3);c.strokeStyle='#FFFFFF';c.lineWidth=11;c.lineCap='round';c.beginPath();for(let k=0;k<8;k++)c.lineTo(x-55+i*55+Math.sin(k*.9+t*4+i)*11,y-60-p*130-k*10);c.stroke();}c.globalAlpha=1;}
function finish(c:Ctx,y:number,hit:number){c.globalAlpha=.92;for(let r=0;r<2;r++)for(let k=0;k<54;k++){c.fillStyle=(k+r)%2?'#FFFFFF':I;c.fillRect(-540+k*20,y-10+r*10,20,10);}c.globalAlpha=1;if(hit>0){c.globalAlpha=hit*.8;c.fillStyle=YE;c.fillRect(-540,y-12-hit*8,1080,24+hit*16);c.globalAlpha=1;}}
const streaks=(c:Ctx,x:number,y:number,v:number,s=1)=>{const l=cl((v-1)/8)*150*s;if(l<4)return;for(const [d,q] of [[-30,.7],[0,1],[30,.75]]){const g=c.createLinearGradient(0,y-50*s-l*q,0,y-46*s);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,.6)');c.strokeStyle=g;c.lineWidth=7*s;c.lineCap='round';c.beginPath();c.moveTo(x+d*s,y-50*s-l*q);c.lineTo(x+d*s,y-46*s);c.stroke();}};

type Lane={x:number;n:string|null;col:string;w:number;hook?:boolean};
/** one round. s = simulation time, s2 = the time for the pans */
function round(c:Ctx,t:number,s:number,L:Lane[],o:{Z?:number;pans?:boolean;ghost?:number;glow?:number;line?:boolean;shake?:number;hit?:number;rate?:number;chainIn?:number}={}){
  const Z=o.Z??Z0,z=Z/Z0,Y=(m:number)=>OY-m*Z,open=s>0?eo(s/.05):0,TP=Math.sqrt(2*PAN/G),ends=L.map(l=>l.x+(l.n?.24*Z:0));
  kitchen(c,t,o.pans===false?[]:ends);if(o.pans!==false)for(const x of ends)pan(c,x);
  if(o.line!==false)finish(c,Y(-LINE),o.hit??0);beam(c);
  L.forEach((l,q)=>{const X=(m:number)=>l.x+m*Z,ex=ends[q],sh=(o.shake??0)*Math.sin(t*70+q);
    const fall=G/2*s*s,free=!l.n||!l.hook;clip(c,ex,OY-58*z,open,z,sh);
    if(l.n){let P:number[],sp:number[];
      if(l.hook){P=at(l.n,s);sp=speeds(l.n,s);}else{const P0=at(l.n,0);P=P0.map((v,i)=>i%2?Math.max(v-fall,-PAN+.03+.035*((i>>1)%4)):v+(P0[i+1]-fall<-PAN?(rnd(i,9)-.5)*.10:0));sp=P0.filter((_,i)=>i%2===0).map((_,i)=>P0[2*i+1]-fall<-PAN?0:G*s);}
      const u=s-TP;if(free&&u>0)fried(c,ex,u/(o.rate??.4),l.col,t);
      const dy=(1-(o.chainIn??1))*-700;c.save();c.translate(0,dy);chain(c,P,sp,X,Y,l.w*z,z,o.glow??1);c.restore();
      if(!(free&&u>0)){const x=X(P[2*N]),y=Y(P[2*N+1]),a=Math.atan2(Y(P[2*N-3])-y,X(P[2*N-4])-x)-Math.PI/2,lim=l.n==='light'?TL:TH;let r=((a+Math.PI)%TAU+TAU)%TAU-Math.PI;const mood=s>lim+.03&&l.hook?2:s>.02||(o.shake??0)>0?1:0;
        if(s<lim+.02||free)streaks(c,x,y,sp[N],z);egg(c,x,y,l.col,free?0:r,mood,t,z);}
    }else{const u=s-TP;if(u>0)fried(c,ex,u/(o.rate??.4),l.col,t);else{const y=Y(-fall);streaks(c,ex,y,G*s,z);egg(c,ex,y,l.col,0,s>.02?1:0,t,z);}}
    if(l.n){if(l.hook)hook(c,l.x,OY,z*1.25);else clip(c,l.x,OY,open,z*1.3,sh);}
  });
}
const A:Lane={x:-262,n:'light',col:YE,w:11,hook:true},B:Lane={x:235,n:null,col:PINK,w:0};
const seg=(t:number,a:number,b:number,x:number,y:number)=>lerp(x,y,cl((t-a)/(b-a)));
const lead=(c:Ctx,t:number,a:number,b:number,f:number,s:string)=>{const k=pop(t,a,b);if(k<=0)return;const y1=OY+LINE*Z0,y0=OY+f*Z0,x=150;c.strokeStyle=YE;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(x-16,y0);c.lineTo(x+30,y0);c.moveTo(x-16,y1);c.lineTo(x+30,y1);c.moveTo(x+7,y0);c.lineTo(x+7,lerp(y0,y1,eo((t-a)/.2)));c.stroke();tag(c,s,60,y1+66,72,YE,I,k);};
const SC:((c:Ctx,t:number)=>void)[]=[
  (c,t)=>{const s=t<V.F1?seg(t,0,V.F1,S0,TL):t<V.G1?TL:TL+(t-V.G1)*.45;round(c,t,s,[A,B],{rate:.45,hit:t>V.F1?1-cl((t-V.F1)/.5):0});lead(c,t,V.F1+.18,V.G1+.02,G/2*TL*TL,'17 CM AHEAD');},
  (c,t)=>{const s=t<V.D2?0:t<V.F2?seg(t,V.D2,V.F2,0,TH):t<V.G2?TH:TH+(t-V.G2)*.5;round(c,t,s,[{...A,n:'heavy',w:23},B],{rate:.5,hit:t>V.F2?1-cl((t-V.F2)/.5):0,shake:t>V.D2-.35&&t<V.D2?5:0,chainIn:io((t-V.W2+.1)/.4)});
    lead(c,t,V.F2+.18,V.G2+.02,G/2*TH*TH,'38 CM AHEAD');},
  (c,t)=>{const s=t<V.D3?0:seg(t,V.D3,V.E3-.1,0,TH),Z=470;round(c,t,s,[{x:-120,n:'heavy',col:YE,w:23,hook:true}],{Z,pans:false,line:false});
    const y=OY+G/2*s*s*Z,x=215;if(s>0||t>V.D3-.4){c.globalAlpha=cl((t-V.D3+.4)/.2);egg(c,x,y,'',0,0,t,Z/Z0,true);text(c,'PLAIN',x+82,y-28,54,'#FFFFFF','left');text(c,'FALL',x+82,y+32,54,'#FFFFFF','left');c.globalAlpha=1;}
    for(const q of (C.STOP.heavy as number[])){const u=(s-q)*(V.E3-V.D3)/TH;if(u<0||u>.35)continue;const P=at('heavy',q);let b=0;for(let i=0;i<=N;i++)if(P[2*i+1]<P[2*b+1])b=i;c.globalAlpha=1-u/.35;c.strokeStyle='#FFFFFF';c.lineWidth=6;c.beginPath();c.arc(-120+P[2*b]*Z-20,OY-P[2*b+1]*Z,18+60*eo(u/.35),0,TAU);c.stroke();c.globalAlpha=1;}},
  (c,t)=>{const s=t<V.D4?0:t<V.F4?seg(t,V.D4,V.F4,0,FREE):t<V.G4?FREE:FREE+(t-V.G4)*.4;
    round(c,t,s,[{...A,n:'heavy',w:23,hook:false},B],{rate:.4,hit:t>V.F4?1-cl((t-V.F4)/.5):0,shake:t>V.D4-.35&&t<V.D4?5:0});
    const k=1-cl((t-V.W4-.45)/.25);if(k>0){c.save();c.globalAlpha=k;c.translate(-(1-k)*160,(1-k)*-40);hook(c,A.x,OY,1.25);c.restore();}
    const u=(t-V.W4-.4)/.6;if(u>0&&u<1){c.strokeStyle=YE;c.lineWidth=9*(1-u)+1;c.beginPath();c.arc(A.x,OY-10,40+80*eo(u),0,TAU);c.stroke();}},
  (c,t)=>{const s=t<V.D5?0:seg(t,V.D5,V.W6+.15,0,.235);round(c,t,s,[{x:-405,n:'light',col:OR,w:11,hook:true},{x:-60,n:'trap',col:GREEN,w:32,hook:false},{x:290,n:'heavy',col:BLUE,w:23,hook:true}],{shake:t>V.D5-.7&&t<V.D5?5:0,glow:0,line:false});},
];
export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(I);
  const CUT=[0,V.W2,V.W3,V.W4,V.W5,V.W6],HW=.15;
  const draw=(c:Ctx,t:number)=>{
    let i=0;for(let k=1;k<CUT.length;k++)if(t>=CUT[k]-HW)i=k;
    const last=i===5,W=last?END-CUT[5]+HW:2*HW,k=i===0?1:io((t-CUT[i]+HW)/W);
    const put=(n:number,x:number,tt:number)=>{if(Math.abs(x)>1080)return;c.save();c.translate(x,0);c.beginPath();c.rect(-541,-960,1082,1920);c.clip();SC[n](c,tt);c.restore();};
    if(k<1)put(i-1,-1080*k,t);put(last?0:i,1080*(1-k),last?Math.max(0,t-END):t);
    const W1=(x:string,l:number,z:number,bg:string,ink:string,a:number,b:number,q=-.015)=>{const y=l?-556:-684;const p=a<=0&&t<b-.1?1:pop(t,a,b);tag(c,x,0,y,z,bg,ink,p,q);};
    W1('1 EGG DRAGS A CHAIN',0,98,YE,I,0,V.F1);W1('WHO FALLS FASTER?',1,92,CR,I,0,V.F1,.01);
    W1('THE CHAINED ONE!?',0,98,OR,CR,V.F1+.02,V.G1+.1);
    W1('FASTER.',0,104,YE,I,V.G1+.12,V.W2-.1);W1('AND NOT FRIED.',1,96,CR,I,V.G1+.5,V.W2-.1,.01);
    W1('10X HEAVIER CHAIN',0,98,YE,I,V.W2+.1,V.F2);W1('SLOWER NOW?',1,96,CR,I,V.W2+.45,V.F2,.01);
    W1('NO. EVEN FASTER!',0,104,OR,CR,V.F2+.02,V.W3-.1);
    W1('HOW?',0,112,YE,I,V.W3+.05,V.D3+.3);W1('A LINK THAT STOPS',0,98,CR,I,V.D3+.35,V.W4-.12);W1('SPEEDS UP THE REST',1,94,YE,I,V.D3+1.0,V.W4-.12,.01);
    W1('NOW LET GO OF',0,98,YE,I,V.W4+.1,V.D4+.75);W1('CHAIN FALLS TOO',0,98,YE,I,V.D4+.8,V.F4);W1('THE CHAIN TOO',1,98,YE,I,V.W4+.22,V.D4+.75,.01);W1('STILL FASTER?',1,96,CR,I,V.D4+.8,V.F4,.01);
    W1('TIE!',0,120,OR,CR,V.F4+.02,V.W5-.1);W1('NO HOOK, NO BOOST',1,92,CR,I,V.F4+.3,V.W5-.1,.01);
    W1('3 EGGS. 1 GETS FRIED.',0,94,YE,I,V.W5+.1,V.W6-.05);W1('WHICH COLOUR?',1,100,OR,CR,V.W5+.6,V.W6-.05,.01);
    if(t>V.W6+.02){W1('1 EGG DRAGS A CHAIN',0,98,YE,I,V.W6+.04,99);W1('WHO FALLS FASTER?',1,92,CR,I,V.W6+.08,99,.01);}
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();let k=0;const tp=Math.sqrt(2*PAN/G);for(const [h,a] of [[V.F1,8],[V.G1+(tp-TL)/.45,12],[V.F2,14],[V.G2+(tp-TH)/.5,12],[V.F4,8],[V.G4+(tp-FREE)/.4,16]] as number[][])if(t>=h&&t<h+.3)k=a*Math.pow(1-(t-h)/.3,2);c.beginPath();c.rect(-540,-960,1080,1920);c.clip();c.translate(Math.sin(t*95)*k,Math.cos(t*78)*k);draw(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
