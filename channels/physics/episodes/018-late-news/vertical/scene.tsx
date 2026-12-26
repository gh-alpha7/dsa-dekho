import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp} from '../kit';
import cue from './cues.json';
const C=cue as any,V=C.V as Record<string,number>,END=C.end as number,PI=Math.PI,TAU=PI*2,SL=C.SLOW as number,G=C.G as number;
type Ctx=CanvasRenderingContext2D;
const I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,GR='#1FA35A',RD='#D92B1C',BL='#1B34F2',W='#FFFFFF',PK='#FFB3A7';
const RAIN=['#FF4B3E','#FF8A1F','#FFCE1F','#37C268','#2FA8F5','#5A5BF0','#C15BE8'],RAID=['#A31D14','#B4540A','#B98A00','#157A41','#12659E','#2C2CA6','#7C2AA0'];
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const sm=(a:number,b:number,t:number)=>io((t-a)/(b-a));
const text=(c:Ctx,s:string,x:number,y:number,z:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${z}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+z*.36);};
const tag=(c:Ctx,s:string,x:number,y:number,z:number,bg:string,ink:string,k:number,r=0)=>{if(k<=0)return;c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width+z*.42;c.fillStyle=bg;c.fillRect(-w/2,-z*.66,w,z*1.32);text(c,s,0,0,z,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:Math.min(1.05,back((t-a)/.2))*(1-cl((t-b+.1)/.1));
const sh=(c:Ctx,fill:string|CanvasGradient,lw=5)=>{c.fillStyle=fill;c.fill();if(lw){c.strokeStyle=I;c.lineWidth=lw;c.lineJoin='round';c.stroke();}};
const el=(c:Ctx,x:number,y:number,a:number,b:number,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);};

// ---------- sky, a different one for every scene. up = how far the camera has gone up (px)
type Sky={bg:string,a:string,b:string,cl:string};
const S1:Sky={bg:'#FFE3B8',a:'#FFD79B',b:'#FFEFD3',cl:'#FFFFFF'},S2:Sky={bg:'#BDEBDD',a:'#A6E0CF',b:'#D3F5EB',cl:'#FFFFFF'},S3:Sky={bg:'#D9C8FA',a:'#CBB5F6',b:'#E8DCFD',cl:'#FFFFFF'},S4:Sky={bg:'#FFD0C2',a:'#FFBDAA',b:'#FFE2D9',cl:'#FFFFFF'},S5:Sky={bg:'#A9DCFA',a:'#93CFF4',b:'#C6E9FD',cl:'#FFFFFF'};
const cloud=(c:Ctx,x:number,y:number,k:number,f:string,al=1)=>{c.save();c.translate(x,y);c.scale(k,k);c.globalAlpha*=al;const go=(dx:number,dy:number,fill:string)=>{c.fillStyle=fill;c.beginPath();c.ellipse(dx-70,dy+6,56,40,0,0,TAU);c.ellipse(dx,dy-20,74,62,0,0,TAU);c.ellipse(dx+76,dy+4,60,44,0,0,TAU);c.rect(dx-80,dy+4,160,42);c.fill();};go(8,12,'rgba(20,20,80,.13)');go(0,0,f);c.restore();};
function sky(c:Ctx,s:Sky,t:number,up=0){
  c.fillStyle=s.bg;c.fillRect(-560,-980,1120,1960);
  const B:[number,number,number,number][]=[[-380,-640,330,0],[420,-180,350,1],[-460,260,310,1],[300,760,390,0],[480,-860,250,0]];
  B.forEach(([x,y,r,q],i)=>{const X=x+Math.sin(t*TAU*2/END+i)*16,Y=y+Math.cos(t*TAU*2/END+i*2)*16;el(c,X+8,Y+12,r,r);c.fillStyle='rgba(40,20,90,.07)';c.fill();el(c,X,Y,r,r);c.fillStyle=q?s.a:s.b;c.fill();});
  const K:[number,number,number,number][]=[[-360,-300,1.15,1],[330,60,1.4,1],[-300,430,1.5,-1],[380,560,1.05,1],[60,840,1.9,-1],[-420,760,1.2,1]];
  K.forEach(([x,y,k,d],i)=>cloud(c,x+d*34*Math.sin(t*TAU/END*2+i*1.7),y+up,k,s.cl,.92));
}
// ---------- his body: a spring. Y[i] = screen height of weight i, one half turn between two weights
function body(c:Ctx,x:number,Y:(i:number)=>number,n:number,R:number,th:number,top=-1200,bot=1200){
  const r=R*.26,seg=(i:number,front:boolean)=>{const a=Y(i),b=Y(i+1),dir=front?1:-1;c.beginPath();c.moveTo(x-dir*R,a);c.bezierCurveTo(x-dir*R,a+(b-a)/3+dir*r*1.047*1.2,x+dir*R,b-(b-a)/3+dir*r*1.047*1.2,x+dir*R,b);};
  const q=(i:number)=>Math.floor(i/(n-1)*RAIN.length*(n>200?6:1))%7;c.lineCap='round';
  for(const front of [false,true])for(let i=front?0:1;i<n-1;i+=2){const a=Y(i),b=Y(i+1);if(Math.max(a,b)<top||Math.min(a,b)>bot)continue;
    seg(i,front);c.strokeStyle=front?RAID[q(i)]:I;c.lineWidth=th*1.42;c.stroke();seg(i,front);c.strokeStyle=front?RAIN[q(i)]:RAID[q(i)];c.lineWidth=th;c.stroke();
    if(front&&th>9){c.beginPath();c.moveTo(x-R*.55,lerp(a,b,.22)+r*.78-th*.18);c.quadraticCurveTo(x-R*.2,lerp(a,b,.4)+r*1.02-th*.18,x+R*.1,lerp(a,b,.55)+r*.98-th*.18);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=th*.18;c.stroke();}}
}
const tailTip=(c:Ctx,x:number,y:number,R:number,k=1)=>{c.beginPath();c.moveTo(x-R*.62,y+R*.12);c.quadraticCurveTo(x-R*.5,y-R*.5,x-R*.02,y-R*1.0*k);c.quadraticCurveTo(x+R*.55,y-R*.55,x+R*.62,y+R*.12);c.quadraticCurveTo(x,y+R*.4,x-R*.62,y+R*.12);c.closePath();sh(c,PK,Math.max(2,R*.06));};
// ---------- his head. y = the lowest coil; the face hangs just below. r = radius of the face
type Look={eye:'calm'|'shut'|'wide'|'up'|'side',look?:[number,number],cup?:number,stir?:number,spill?:number,hat?:number,steam?:boolean};
function hat(c:Ctx,x:number,y:number,r:number,rot:number){c.save();c.translate(x,y);c.rotate(rot);c.scale(r/100,r/100);c.beginPath();c.moveTo(-44,0);c.bezierCurveTo(-46,-66,46,-66,44,0);c.closePath();sh(c,'#3A2B6B',5);c.fillStyle=OR;c.fillRect(-43,-17,86,15);c.beginPath();c.ellipse(0,2,66,12,0,0,TAU);sh(c,'#3A2B6B',5);c.restore();}
function cupAt(c:Ctx,x:number,y:number,k:number,rot:number,tea=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);
  c.beginPath();c.arc(36,2,15,-1.3,1.5);c.strokeStyle=I;c.lineWidth=14;c.stroke();c.strokeStyle=W;c.lineWidth=6;c.stroke();
  c.beginPath();c.moveTo(-36,-24);c.lineTo(36,-24);c.quadraticCurveTo(34,30,12,32);c.lineTo(-12,32);c.quadraticCurveTo(-34,30,-36,-24);c.closePath();sh(c,W,5);
  c.fillStyle=OR;for(const q of [-17,0,17]){el(c,q,4,5,5);c.fill();}
  c.beginPath();c.ellipse(0,-24,36,8,0,0,TAU);sh(c,tea>0?'#A8622A':'#EDE6F5',4);c.restore();}
function head(c:Ctx,t:number,x:number,y:number,r:number,L:Look){
  c.save();c.translate(x,y+r*.72);c.scale(r/100,r/100);const f=(t*TAU/END);
  // face
  el(c,0,0,100,90);sh(c,PK,6);c.save();el(c,0,0,97,87);c.clip();c.fillStyle='rgba(255,255,255,.28)';el(c,-24,-52,70,34,-.2);c.fill();c.fillStyle='rgba(200,40,70,.13)';el(c,10,86,110,42);c.fill();c.restore();
  c.fillStyle='rgba(255,90,90,.5)';for(const q of [-1,1]){el(c,q*68,20,17,11);c.fill();}
  const blink=(L.eye==='calm'||L.eye==='side')&&Math.sin(f*7+1.3)>.988,lk=L.look||[0,0];
  for(const q of [-1,1]){const ex=q*36,ey=-10,R=L.eye==='wide'?35:29;
    if(L.eye==='shut'||blink){c.strokeStyle=I;c.lineWidth=7;c.lineCap='round';c.beginPath();c.arc(ex,ey-8,20,.35,PI-.35);c.stroke();continue;}
    el(c,ex,ey,R,R*1.05);sh(c,W,5);c.save();el(c,ex,ey,R-2,R*1.05-2);c.clip();const px=ex+lk[0]*13,py=ey+lk[1]*14,pr=L.eye==='wide'?10:15;el(c,px,py,pr,pr*1.1);c.fillStyle=I;c.fill();el(c,px-pr*.35,py-pr*.4,pr*.33,pr*.33);c.fillStyle=W;c.fill();
    if(L.eye==='calm'||L.eye==='side'){c.fillStyle='#F58F86';c.beginPath();c.rect(ex-40,ey-44,80,34);c.fill();c.strokeStyle=I;c.lineWidth=5;c.beginPath();c.moveTo(ex-40,ey-10);c.lineTo(ex+40,ey-10);c.stroke();}c.restore();el(c,ex,ey,R,R*1.05);c.strokeStyle=I;c.lineWidth=5;c.stroke();}
  if(L.eye==='wide'){c.strokeStyle=I;c.lineWidth=7;c.lineCap='round';for(const q of [-1,1]){c.beginPath();c.moveTo(q*18,-58);c.lineTo(q*52,-64);c.stroke();}el(c,0,58,15,19);sh(c,'#8A1F3D',5);}
  // moustache
  c.beginPath();c.moveTo(0,26);c.bezierCurveTo(-14,12,-40,22,-58,40);c.bezierCurveTo(-66,46,-72,40,-70,32);c.bezierCurveTo(-78,52,-52,62,-28,52);c.quadraticCurveTo(-8,46,0,38);c.quadraticCurveTo(8,46,28,52);c.bezierCurveTo(52,62,78,52,70,32);c.bezierCurveTo(72,40,66,46,58,40);c.bezierCurveTo(40,22,14,12,0,26);c.closePath();c.fillStyle='#5B2E1E';c.fill();
  if(L.hat!==0)hat(c,-40,-76,100,-.24);
  // hands, saucer, cup
  const k=L.cup||0,sx=-66,sy=140,cx=lerp(sx,-8,k),cy=lerp(sy-40,58,k),cr=-.75*k*0+.62*k;
  c.lineCap='round';const arm=(x0:number,y0:number,mx:number,my:number,x1:number,y1:number)=>{for(const [w,s] of [[27,I],[17,PK]] as [number,string][]){c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,x1,y1);c.stroke();}};
  arm(-62,62,-122,96,sx-36,sy+6);c.beginPath();c.ellipse(sx,sy+4,62,13,0,0,TAU);sh(c,W,5);c.beginPath();c.ellipse(sx,sy+2,32,6,0,0,TAU);c.fillStyle='#E4DCF2';c.fill();el(c,sx-48,sy+9,14,12);sh(c,PK,5);
  if(L.spill){c.fillStyle='#A8622A';for(let i=0;i<9;i++){const a=-PI*(.12+.76*i/8),d=(70+i%3*42)*eo(L.spill),g=90*L.spill*L.spill;el(c,sx+Math.cos(a)*d*1.1,sy-60+Math.sin(a)*d*1.5+g,9-(i%3)*2,12-(i%3)*2);c.fill();}}
  const js=L.spill?-26*Math.sin(PI*cl(L.spill)):0;
  if(L.stir!==undefined&&k<.02){const a=L.stir;c.strokeStyle=I;c.lineWidth=11;c.beginPath();c.moveTo(cx+Math.cos(a)*14,cy-22+Math.sin(a)*4);c.lineTo(cx+50+Math.cos(a)*9,cy-58);c.stroke();c.strokeStyle='#C9CCE8';c.lineWidth=5;c.stroke();}
  if(L.steam!==false&&k<.05&&!L.spill){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=6;for(const q of [-14,8]){c.beginPath();for(let j=0;j<=10;j++){const yy=cy-42-j*5.4,xx=cx+q+Math.sin(j*.75-t*TAU*24/END)*6;j?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.stroke();}}
  cupAt(c,cx,cy+js,1,cr*-1*-1,L.spill?0:1);
  const hx=k>.02?cx+42:L.stir!==undefined?cx+58+Math.cos(L.stir)*9:cx+40,hy=k>.02?cy+16:L.stir!==undefined?cy-46:cy+4+js;arm(62,62,L.stir!==undefined&&k<.02?66:lerp(70,88,k),L.stir!==undefined&&k<.02?104:lerp(118,104,k),hx,hy);el(c,hx,hy,14,13);sh(c,PK,5);
  c.restore();
}
// ---------- birds. x,y = tip of the beak, which points down to the right; k = size
function bird(c:Ctx,t:number,x:number,y:number,k:number,open:number,mood:'proud'|'oops'|'look',col=['#7B4BE0','#5B2FBF','#F3B6FF']){
  c.save();c.translate(x,y);c.scale(k,k);const fl=Math.sin(t*TAU*75/END),bob=0;c.translate(-104,-30+bob);
  const wing=(q:number,f:string)=>{c.save();c.translate(q<0?-6:-34,-14);c.rotate((q<0?-.25:.15)+fl*.55);c.beginPath();c.moveTo(-26,6);c.bezierCurveTo(-46,-70,-88,-104,-124,-98);c.bezierCurveTo(-120,-60,-96,-6,14,12);c.closePath();sh(c,f,5);c.restore();};
  wing(-1,col[1]);
  c.beginPath();c.moveTo(-70,6);c.lineTo(-128,-6);c.lineTo(-118,16);c.lineTo(-130,34);c.lineTo(-68,28);c.closePath();sh(c,col[1],5);
  el(c,-14,4,72,58,.08);sh(c,col[0],5);c.save();el(c,-14,4,69,55,.08);c.clip();el(c,4,44,58,40);c.fillStyle=col[2];c.fill();c.restore();
  // beak
  const b=(r:number,s:number)=>{c.save();c.translate(50,6);c.rotate(r);c.beginPath();c.moveTo(-4,-15*s);c.quadraticCurveTo(34,-14*s,58,3*s);c.lineTo(-4,8*s);c.closePath();sh(c,YE,5);c.restore();};
  b(.33+open*.75,-1);b(.45-open*.42,1);
  const ex=26,ey=-20;el(c,ex,ey,23,24);sh(c,W,5);const P=mood==='proud'?[4,6]:mood==='oops'?[7,12]:[8,9];el(c,ex+P[0],ey+P[1],mood==='oops'?6:9.5,mood==='oops'?6:10);c.fillStyle=I;c.fill();
  if(mood==='proud'){c.save();el(c,ex,ey,21,22);c.clip();c.fillStyle=col[1];c.fillRect(ex-30,ey-30,60,22);c.restore();}
  c.beginPath();c.moveTo(-10,-52);c.quadraticCurveTo(-26,-84,-40,-80);c.quadraticCurveTo(-30,-66,-26,-50);c.closePath();sh(c,col[1],4);
  wing(1,col[0]);c.restore();
}
const COR=['#FF7A4D','#C94A22','#FFE0B5'];
function apple(c:Ctx,x:number,y:number,r:number){c.save();c.translate(x,y);c.scale(r/60,r/60);c.strokeStyle='#5B2E1E';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(0,-34);c.lineTo(3,-62);c.stroke();c.beginPath();c.moveTo(0,-38);c.bezierCurveTo(-24,-60,-66,-44,-60,4);c.bezierCurveTo(-56,48,-22,66,0,52);c.bezierCurveTo(22,66,56,48,60,4);c.bezierCurveTo(66,-44,24,-60,0,-38);c.closePath();sh(c,'#E8342B',5);c.fillStyle='rgba(255,255,255,.5)';el(c,-30,-10,9,18,.35);c.fill();c.beginPath();c.ellipse(24,-58,20,9,-.45,0,TAU);sh(c,'#37B45F',4);c.restore();}
/** the news: a white letter, open = 0..1 */
function letter(c:Ctx,x:number,y:number,k:number,t:number,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);const f=Math.sin(t*TAU*90/END)*.5;for(const q of [-1,1]){c.save();c.scale(q,1);c.translate(58,-12);c.rotate(-.35+f);el(c,26,-4,30,13);sh(c,'#D8F0FF',4);c.restore();}
  c.beginPath();c.rect(-62,-40,124,80);sh(c,W,6);c.beginPath();c.moveTo(-60,-38);c.lineTo(0,12);c.lineTo(60,-38);c.strokeStyle=I;c.lineWidth=5;c.stroke();el(c,0,8,17,17);sh(c,RD,4);text(c,'!',0,8,24,W);c.restore();}
function fly(c:Ctx,x:number,y:number,k:number,t:number){c.save();c.translate(x,y);c.scale(k,k);const f=Math.abs(Math.cos(t*TAU*70/END));for(const q of [-1,1]){c.save();c.scale(q*(.25+.75*f),1);el(c,24,-16,25,20,-.5);sh(c,YE,4);el(c,18,12,17,14,.5);sh(c,OR,4);c.restore();}c.strokeStyle=I;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(0,-16);c.lineTo(0,16);c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(0,-16);c.lineTo(-9,-30);c.moveTo(0,-16);c.lineTo(9,-30);c.stroke();c.restore();}
const burst=(c:Ctx,x:number,y:number,u:number,r:number)=>{if(u<0||u>1)return;c.save();c.translate(x,y);c.globalAlpha=1-u*u;c.strokeStyle=W;c.lineCap='round';c.lineWidth=16*(1-u)+3;for(let i=0;i<12;i++){const a=i*TAU/12+.2,p=r*(.5+.9*eo(u)),q=p+r*.45*(1-u);c.beginPath();c.moveTo(Math.cos(a)*p,Math.sin(a)*p);c.lineTo(Math.cos(a)*q,Math.sin(a)*q);c.stroke();}c.restore();};

// ---------- the drop of 1.2 m. s = px per metre, x,y0 = where the lowest coil is at rest
const SA=560,XA=80,YA=372;
/** all weights at film time u seconds (already slowed down) after the first saved row */
const rows=(F:number[][],u:number)=>{const q=Math.max(0,Math.min(F.length-1,u*30)),i=Math.floor(q),j=Math.min(F.length-1,i+1),f=q-i;return (k:number)=>F[i][k]+(F[j][k]-F[i][k])*f;};
const rowA=(rel:number,t:number)=>t<=rel?(k:number)=>C.A[0][k]:rows(C.A,t-rel);
const newsA=(rel:number,t:number)=>{const i=Math.max(0,Math.min(C.nA.length-1,(t-rel)*30)),a=Math.floor(i),b=Math.min(C.nA.length-1,a+1);return lerp(C.nA[a],C.nA[b],i-a);};
const stirA=(t:number)=>t*TAU*36/END;

export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(I);
  const TIP=YA-1.2*SA-62,HR=98;                             // where the beak holds him; radius of his face
  // scene 1 and the last scene: the same sky, the same bird
  function first(c:Ctx,t:number){   // t<0 or t in the last scene is not drawn here
    sky(c,S1,(t+END)%END);const Y0=rowA(V.relA,t),fallen=t>V.hitA,q=t-V.hitA,ex=fallen&&t>V.B-.32?Math.pow((t-V.B+.32)/.32,2)*620:0,Y=(k:number)=>YA-Y0(k)*SA+ex;
    bird(c,(t+END)%END,XA,TIP,1.25,1,'oops');
    body(c,XA,Y,61,64,14);tailTip(c,XA,Y(60),64);
    head(c,t,XA,Y(0),HR,fallen?{eye:'wide',look:[0,-.4],spill:cl(q/.8)}:{eye:'calm',look:[-.4,.5],stir:stirA(t)});
    burst(c,XA,YA,q/.35,120);
  }
  function last(c:Ctx,t:number){
    sky(c,S1,t);const r0=t>=V.relF?rowA(V.relF,t):rows(C.F,t-V.F),Y=(k:number)=>YA-r0(k)*SA,rel=t>=V.relF;
    const inn=(1-eo((t-V.F)/.4))*-420;c.save();c.translate(0,inn);
    bird(c,t,XA,TIP,1.25,rel?1:cl((t-V.relF+.1)/.1)*.8,t>V.relF-1.0?'oops':'proud');
    body(c,XA,Y,61,64,14);tailTip(c,XA,Y(60),64);
    const h=V.F+2.6,on=t>h,vy=(Y(0)-YA);
    head(c,t,XA,Y(0),HR,{eye:t<V.F+1.3?'wide':'calm',look:t<V.F+1.3?[0,-.5]:t<h+.4&&t>V.F+1.7?[-.9,-.7]:[-.4,.5],hat:on?1:0,stir:t>V.F+2.9?stirA(t):undefined,steam:t>V.F+1.6});c.restore();
    [['4?',330,-120,W,I],['5?',-300,60,W,I],['6?',345,150,W,I]].forEach(([z,X,Y1,b,f]:any,i)=>tag(c,z,X,Y1+Math.sin(t*5+i*2)*9,104,b,f,pop(t,V.relF-1.5+i*.4,V.relF-.04),i%2?.08:-.08));
    // the butterfly brings his hat back
    if(t>V.F+1.1&&t<h+1.3){const hx=XA-.4*HR,hy=Y(0)-.04*HR;const k=sm(V.F+1.1,h,t),a=on?sm(h,h+1.2,t):0,x=lerp(-640,hx,k),y=lerp(-60,hy,k)-Math.sin(PI*k)*70;if(!on)hat(c,x,y,HR,-.24+.25*Math.sin(t*9)*(1-k));fly(c,lerp(x,640,a),y-64-a*330,1.05,t);}
  }
  function second(c:Ctx,t:number){
    sky(c,S2,t);const x=-200,xb=310,Y0=rowA(V.relB,t),Y=(k:number)=>YA-Y0(k)*SA,op=cl((t-V.relB+.06)/.06),u=Math.max(0,t-V.relB)/SL,d=.5*G*u*u*SA,q=t-V.hitB;
    bird(c,t,x,TIP,1.1,op,op?'oops':'proud');bird(c,t+.2,xb,TIP,1.1,op,op?'look':'proud',COR);
    const y1=TIP+d,y2=YA+72+d;c.strokeStyle=I;c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(xb,y1);c.lineTo(xb,y2-50);c.stroke();c.strokeStyle=W;c.lineWidth=4;c.stroke();apple(c,xb,y2,62);
    if(d>20){c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=7;for(const p of [-46,0,46]){c.beginPath();c.moveTo(xb+p+24*Math.sign(p),y2-80);c.lineTo(xb+p+24*Math.sign(p),y2-80-Math.min(110,d*.7));c.stroke();}}
    body(c,x,Y,61,64,14);tailTip(c,x,Y(60),64);
    head(c,t,x,Y(0),HR,q>0?{eye:'wide',look:[0,-.4],spill:cl(q/.7)}:{eye:'calm',look:d>8?[.95,cl(d/200)*.8+.1]:[-.4,.5],stir:d>8?undefined:stirA(t)});burst(c,x,YA,q/.35,120);
    if(t>V.relB+.9&&q<0){c.save();c.setLineDash([16,12]);c.strokeStyle=W;c.lineWidth=6;c.beginPath();c.moveTo(x+130,YA+72);c.lineTo(490,YA+72);c.stroke();c.restore();}
  }
  function third(c:Ctx,t:number){
    const s=1500,x=0,y=150,R=126,Y0=rowA(V.relC,t),Y=(k:number)=>y-Y0(k)*s,q=t-V.hitC,zs=1+.03*sm(V.C,V.hitC,t);sky(c,S3,t);
    c.save();c.translate(0,y);c.scale(zs,zs);c.translate(0,-y);
    body(c,x,Y,61,R,32);
    head(c,t,x,Y(0),172,q>0?{eye:'wide',look:[0,-.7],spill:cl(q/.8)}:{eye:'calm',look:[-.4,.5],stir:stirA(t)});
    // two equal arrows
    const ar=(X:number,up:number,col:string,lab:string,a:number,b:number)=>{const k=pop(t,a,b);if(k<=0)return;const L=300,yy=y+40,pu=1+.03*Math.sin(t*TAU*30/END);c.save();c.translate(X,yy);c.scale(k*pu,k*pu*-up);c.beginPath();c.moveTo(-30,-L/2);c.lineTo(30,-L/2);c.lineTo(30,L/2-84);c.lineTo(70,L/2-84);c.lineTo(0,L/2);c.lineTo(-70,L/2-84);c.lineTo(-30,L/2-84);c.closePath();sh(c,col,7);c.restore();tag(c,lab,X,yy+up*0+206,54,W,I,k);};
    ar(-372,1,GR,'SPRING',V.C+.35,V.hitC);ar(372,-1,OR,'WEIGHT',V.C+.85,V.hitC+.75);
    // the letter
    const n=t>V.relC?newsA(V.relC,t):9,ly=y-n*s;if(q<0&&ly>-560)letter(c,x,ly-4,1.35,t,.06*Math.sin(t*14));
    else{const k=pop(t,V.hitC+.06);tag(c,'YOU ARE',0,ly-196,86,W,RD,k,-.03);tag(c,'FALLING!',0,ly-84,100,W,RD,k,-.03);}
    burst(c,x,y,q/.35,230);c.restore();
  }
  function fourth(c:Ctx,t:number){
    const s=45,x=-250,yh=470,Rr=34,u=t-V.relD,F=C.D as number[][],r0=rows(F,Math.max(0,u+.8)),Y=(k:number)=>yh-r0(k)*s,q=t-V.hitD,op=cl((t-V.relD+.05)/.05);sky(c,S4,t);
    // ground far below, the house to scale: 6 floors of 3 m and a roof, 20 m in all
    c.fillStyle='#7FC98A';c.fillRect(-560,yh+150,1120,600);c.fillStyle='#5DB06B';c.fillRect(-560,yh+150,1120,10);
    const hx=200,hw=430,g=yh+150,fh=3*s,roof=2*s;
    c.fillStyle='rgba(40,20,90,.12)';c.fillRect(hx-hw/2+16,g-6*fh,hw,6*fh);c.beginPath();c.rect(hx-hw/2,g-6*fh,hw,6*fh);sh(c,'#FFF3DC',6);c.beginPath();c.moveTo(hx-hw/2-26,g-6*fh);c.lineTo(hx,g-6*fh-roof);c.lineTo(hx+hw/2+26,g-6*fh);c.closePath();sh(c,'#C9402F',6);
    const front=u>0?C.nD[Math.min(C.nD.length-1,Math.round(u*30))]*s:1e4;
    for(let f=0;f<6;f++){const wy=g-(f+.55)*fh;c.fillStyle='rgba(120,70,30,.18)';c.fillRect(hx-hw/2,g-(f+1)*fh,hw,4);
      for(let j=0;j<3&&f>0;j++){const wx=hx-130+j*130;
        c.beginPath();c.rect(wx-34,wy-36,68,76);sh(c,'#9BD6F5',5);
        if((f*3+j)%2===0||j===0){const see=u>0,o=see?Math.sin(t*20+f)*2:0,col=['#8D5A3B','#E8B48A','#6B4430','#F1C9A5'][(f+j)%4];c.save();c.beginPath();c.rect(wx-32,wy-34,64,72);c.clip();el(c,wx-4,wy+8+o,23,24);c.fillStyle=col;c.fill();el(c,wx-4,wy-8+o,24,14);c.fillStyle=['#2B1D3A','#5B2E1E','#D98E2B'][(f+j)%3];c.fill();const lookY=cl((wy-(yh-front))/400);for(const e of [-12,4]){el(c,wx+e,wy+8+o,see?6.5:4,see?7:4);c.fillStyle=W;c.fill();el(c,wx+e-2,wy+8+o+(see?-2+4*(1-lookY):0),3,3);c.fillStyle=I;c.fill();}if(see){el(c,wx-6,wy+22+o,5,6);c.fillStyle='#7A1F2F';c.fill();}c.restore();}
        c.strokeStyle=I;c.lineWidth=5;c.strokeRect(wx-34,wy-36,68,76);}}
    bird(c,t,x,yh-20*s-46,.62,op,op?'oops':'proud');
    body(c,x,Y,121,Rr,9);tailTip(c,x,Y(120),Rr);head(c,t,x,Y(0),52,q>0?{eye:'wide',look:[0,-.4],spill:cl(q/.5)}:{eye:'calm',look:[-.4,.5],stir:stirA(t)});burst(c,x,yh,q/.35,95);
    // a big heap of hay in front, so that he lands softly
    c.beginPath();c.moveTo(-560,yh+250);c.bezierCurveTo(-470,yh+90,-330,yh+118,-250,yh+126);c.bezierCurveTo(-150,yh+118,-60,yh+110,30,yh+290);c.lineTo(60,1000);c.lineTo(-560,1000);c.closePath();sh(c,'#F2C23E',6);
    c.strokeStyle='#C98F12';c.lineWidth=6;c.lineCap='round';for(let i=0;i<34;i++){const X=-510+(i*137)%500,Y0=yh+190+(i*61)%290,a=-.9+((i*47)%18)/10,jm=q>.12?Math.max(0,1-(q-.12)/.4)*10*Math.sin(t*60+i):0;c.beginPath();c.moveTo(X,Y0+jm);c.lineTo(X+Math.cos(a)*44,Y0+jm+Math.sin(a)*44);c.stroke();}
    if(q>.14)for(let i=0;i<14;i++){const p=(q-.14)/.75,a=-PI*(.12+.76*i/13),d=(170+(i*53)%120)*eo(p);if(p<1){c.save();c.translate(x+Math.cos(a)*d,yh+130+Math.sin(a)*d+240*p*p);c.rotate(i+p*4);c.strokeStyle=i%2?'#F2C23E':'#C98F12';c.lineWidth=9;c.beginPath();c.moveTo(-18,0);c.lineTo(18,0);c.stroke();c.restore();}}
    // 20 m measure
    const mk=pop(t,V.D+.15);if(mk>0){const mx=-420;c.strokeStyle=I;c.lineWidth=7;c.beginPath();c.moveTo(mx,yh);c.lineTo(mx,yh-20*s*mk);c.moveTo(mx-20,yh);c.lineTo(mx+20,yh);c.moveTo(mx-20,yh-20*s*mk);c.lineTo(mx+20,yh-20*s*mk);c.stroke();tag(c,'20 M',mx,yh-480,58,W,I,mk);}
    const sec=Math.max(0,Math.min(u,V.hitD-V.relD));tag(c,q>=0?'1.1 SECONDS':sec.toFixed(1)+' SECONDS',215,548,78,q>=0?GR:I,q>=0?W:YE,pop(t,V.D+.3)*(q>0?1+.14*Math.exp(-q*9):1));
  }
  // ---------- 1 km. Camera on his head, s px per metre
  const SE=820,XE=165,YE0=270;
  const sipK=(u:number)=>{for(const a of C.SIPS as number[]){const p=(u-a)/C.SIP;if(p>=0&&p<=1)return Math.min(1,sm(0,.24,p),1-sm(.8,1,p));}return 0;};
  function fifth(c:Ctx,t:number){
    const u=t-V.relE,q=t-V.hitE,zk=sm(V.zoom,V.zoom+.95,t),s=.93*Math.pow(SE/.93,zk),pin=(1-1/Math.pow(SE/.93,zk))/(1-.93/SE),x=lerp(-60,XE,zk),y=lerp(520,YE0,zk);
    // sky: from far away ground and clouds, near him only sky
    sky(c,S5,t);
    const far=1-sm(V.zoom+.1,V.zoom+.6,t);
    if(far>0){c.save();c.globalAlpha=far;const gr=y+30*Math.min(s,40)/.93*.6;c.fillStyle='#7FC98A';c.fillRect(-560,gr,1120,1500);const S=s/.93;
      for(const [hx,hh,hw,col] of [[-420,46,60,'#FFF3DC'],[-340,86,46,'#FFB3A7'],[180,64,54,'#FFF3DC'],[250,120,44,'#C9B5F6'],[320,40,80,'#FFD79B'],[420,74,50,'#FFB3A7']] as [number,number,number,string][]){c.beginPath();c.rect(x+(hx+60)*S-hw*S/2,gr-hh*S,hw*S,hh*S);sh(c,col,4);for(let a=0;a<Math.floor(hh/18);a++){c.fillStyle='#9BD6F5';c.fillRect(x+(hx+60)*S-hw*S*.3,gr-hh*S+(8+a*17)*S,hw*S*.6,7*S);}}
      for(const [a,b,k] of [[240,-150,1.1],[-330,-40,.9],[300,-330,.8],[-330,-330,.7]] as [number,number,number][])cloud(c,x+(a+60)*S,y+(b-520)*S,k*S,W,1);c.restore();}
    const gone=q>.0,slow=q>0?q/3:0;                               // after the hit: 3 times slower
    // plane behind him
    const pp=(u-1.35)/2.2;if(pp>0&&pp<1){const X=lerp(640,-300,pp),Yp=-120-60*pp;c.save();c.translate(X,Yp);c.scale(-.8,.8);el(c,0,0,92,22);sh(c,W,5);c.beginPath();c.moveTo(-84,-6);c.lineTo(-112,-52);c.lineTo(-72,-50);c.lineTo(-50,-14);c.closePath();sh(c,OR,5);c.beginPath();c.moveTo(12,4);c.lineTo(-44,52);c.lineTo(-14,52);c.lineTo(40,6);c.closePath();sh(c,OR,5);for(let i=0;i<4;i++){el(c,46-i*24,-6,6,6);c.fillStyle='#4AA8E0';c.fill();}c.restore();}
    const R=Math.max(9,.076*s),th=Math.max(3.2,.019*s);
    const row=C.E[Math.max(0,Math.min(C.E.length-1,Math.floor(Math.max(0,u)*30)))] as number[],shiver=u>6.6&&!gone?(u-6.6)*1.6:0,sx=shiver*Math.sin(t*95);
    if(!gone){const E0=C.E0 as number[],fi=Math.floor(Math.max(0,u)*30+1e-6)-C.Elast,near=u>0&&fi>=0?(C.Eend as number[][])[Math.min(C.Eend.length-1,fi)]:null;body(c,x,k=>y-(near?near[k]:k<40&&u>0?row[k]:E0[k])*s+(k>1?sx*.5*Math.min(1,k/10):0),401,R,th,-1100,1200);
      if(far>.0)bird(c,t,x,y-1000*s-28,.6,0,'proud');
      const w=(a:number,b:number)=>u>a&&u<b,k=sipK(u),fl=w(4.05,5.15);
      const rr=Math.max(26,.112*s);head(c,t,x,y,rr,{eye:k>.45?'shut':u>7.65?'up':fl?'up':'calm',look:u>7.65?[.1,-.95]:fl?[-.7,-.95]:w(1.5,2.05)?[.9,-.4]:[-.4,.5],cup:k,stir:k<.02&&!fl&&u<7.6?stirA(t):undefined,steam:s>200});
      (C.SIPS as number[]).forEach((a,i)=>{const z=pop(u,a+.2,a+C.SIP+.12);if(z>0)tag(c,'SLURP',x+(i%2?205:195),y+(i%2?230:250),72,YE,I,z,i%2?.1:-.1);});}
    // butterfly
    const hx=x-37,hy=y+66-70-52;if(u>3.6){let bx=hx,by=hy,on=1;if(u<4.3){const p=sm(3.6,4.3,u);bx=lerp(600,hx,p);by=lerp(-250,hy,p)-60*Math.sin(p*PI*2);}else if(u<5.0||u>V.hitE-V.relE-1.6){on=.12;}
      else if(u<6.4){const p=(u-5.0)/1.4;bx=hx-190*Math.sin(p*PI);by=hy-110*Math.sin(p*PI)-40*Math.sin(p*TAU);}
      if(!gone)fly(c,bx,by,1.15,on<1?t*.12:t);else{const d=.5*G*Math.pow(slow,2)*SE;hat(c,x-37,y+66-70+d,92,-.24-slow*1.2);fly(c,hx-slow*60,hy-slow*140,1.15,t);}}
    if(gone){   // the pile, 4 m long, shoots past at 80.8 m/s, shown 3 times slower
      const v=80.8*slow*SE,yb=y+v,hh=4*SE;if(yb-hh<1000){c.save();c.beginPath();c.rect(-560,-980,1120,1960);c.clip();for(let a=0;a<hh;a+=44){const Y=yb-a;if(Y<-1000||Y>1000)continue;const i=Math.floor(a/44)%7;c.beginPath();c.moveTo(x-66,Y);c.quadraticCurveTo(x,Y+34,x+66,Y);c.strokeStyle=RAID[i];c.lineWidth=42;c.stroke();c.strokeStyle=RAIN[i];c.lineWidth=32;c.stroke();}
        c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=9;for(let i=0;i<8;i++){const X=x-170+i*48;c.beginPath();c.moveTo(X,-960);c.lineTo(X,960);c.stroke();}c.restore();}
      if(q<.10){c.fillStyle=`rgba(255,255,255,${.9*(1-q/.1)})`;c.fillRect(-560,-980,1120,1960);}burst(c,x,y,q/.45,190);
      const fall=cl(q/.9);c.strokeStyle=`rgba(255,255,255,${.75*(1-fall)})`;c.lineWidth=7;for(const p of [-90,-50,50,90]){c.beginPath();c.moveTo(x+p,y+80);c.lineTo(x+p,960);c.stroke();}}
    // the strip with the whole kilometre
    const mk=eo((t-V.zoom-.85)/.3);if(mk>0){const X=-405+(1-mk)*-260,w=130,y0=-400,y1=520,hh=y1-y0;const my=(m:number)=>y1-m/1000*hh;
      c.save();c.fillStyle='rgba(20,20,80,.16)';c.fillRect(X-w/2+8,y0-52,w,hh+104);c.beginPath();c.rect(X-w/2,y0-60,w,hh+120);sh(c,'#EAF7FF',6);
      for(let m=0;m<=1000;m+=250){c.fillStyle='rgba(11,15,46,.35)';c.fillRect(X-w/2+6,my(m)-2,22,4);}
      const topm=u>0?(gone?0:C.Etop[Math.min(C.Etop.length-1,Math.floor(u*30))]):1000,nm=u>0?(gone?0:C.nE[Math.min(C.nE.length-1,Math.floor(u*30))]):1000;
      if(!gone){const n=60;for(let i=0;i<n;i++){const a=topm*i/n,b=topm*(i+1)/n;c.strokeStyle=RAIN[Math.floor(i/n*7*3)%7];c.lineWidth=13;c.lineCap='butt';c.beginPath();c.moveTo(X,my(a));c.lineTo(X,my(b)-.6);c.stroke();}
        el(c,X,my(0)+6,20,18);sh(c,PK,4);for(const e of [-7,7]){el(c,X+e,my(0)+4,3,3);c.fillStyle=I;c.fill();}hat(c,X-6,my(0)-9,30,-.2);}
      if(u>0&&!gone){letter(c,X,my(nm),.62,t);tag(c,Math.max(0,Math.round(nm))+' M',X+158,Math.max(my(nm),lerp(-110,-330,sm(V.relE+1.15,V.relE+1.45,t))),58,W,RD,pop(t,V.relE+.05));}
      c.restore();
      // the bird lets go
      const o=pop(t,V.relE-.5,V.relE+1.25);if(o>0){const Bx=-222,By=-330;c.save();c.translate(Bx,By);c.scale(o,o);el(c,0,0,150,150);sh(c,'#FFE3B8',8);c.save();el(c,0,0,146,146);c.clip();const op=cl((u+.02)/.06),dy=u>0?Math.min(300,u*520):0;c.strokeStyle=RAID[6];c.lineWidth=34;c.lineCap='butt';c.beginPath();c.moveTo(52,46+dy);c.lineTo(52,300+dy);c.stroke();c.strokeStyle=RAIN[6];c.lineWidth=22;c.stroke();tailTip(c,52,58+dy,24);bird(c,t,52,30,.86,op,op?'oops':'proud');c.restore();c.restore();tag(c,'OOPS!',Bx+30,By+118,70,RD,W,o*(u>0?Math.min(1,back(u/.2)):0),-.08);}}
  }
  const words=(c:Ctx,t:number)=>{
    const w=(s:string,l:number,z:number,bg:string,ink:string,a:number,b:number,cut=false)=>tag(c,s,0,l?-568:-684,z,bg,ink,cut&&t<b-.1?1:pop(t,a,b),l?.01:-.01);
    w('THE BIRD LET GO.',0,104,I,CR,0,V.B-.02,true);w('HE DOESN\u2019T KNOW YET.',1,104,YE,I,0,V.hitA,true);w('NOW HE KNOWS.',1,108,RD,W,V.hitA+.04,V.B-.02);
    w('APPLE ON A STRING:',0,100,I,CR,V.B+.04,V.relB+1.45);w('FALLS AT ONCE',1,104,RD,W,V.relB+.1,V.relB+1.45);
    w('WORM ON A SPRING:',0,100,I,CR,V.relB+1.5,V.C-.02);w('STILL NOTHING',1,104,YE,I,V.relB+1.65,V.hitB);w('NOW!',1,108,RD,W,V.hitB+.03,V.C-.02);
    w('HIS SPRING STILL',0,104,I,CR,V.C+.04,V.C+2.0);w('HOLDS HIM UP',1,104,GR,W,V.C+.25,V.C+2.0);w('THE NEWS TRAVELS',0,104,I,CR,V.C+2.05,V.D-.02);w('COIL BY COIL',1,104,BL,W,V.C+2.25,V.D-.02);
    w('LONGER WORM =',0,104,I,CR,V.D+.04,V.E-.02);w('LATER NEWS',1,104,YE,I,V.D+.25,V.E-.02);
    w('1 KM LONG. REAL TIME.',0,100,I,CR,V.E+.04,V.hitE);w('COUNT HIS SIPS!',1,104,YE,I,V.zoom+.7,V.hitE-1.55);w('HERE IT COMES...',1,104,RD,W,V.hitE-1.5,V.hitE);
    w('0 TO 290 KM/H',0,112,RD,W,V.hitE+.1,V.F-.02);
    w('1 KM WORM: HOW MANY SIPS',0,80,I,CR,V.F+.15,V.relF-.04);w('BEFORE HE KNEW?',1,104,YE,I,V.F+.4,V.relF-.04);
    if(t>=V.relF){tag(c,'THE BIRD LET GO.',0,-684,104,I,CR,pop(t,V.relF),-.01);tag(c,'HE DOESN\u2019T KNOW YET.',0,-568,104,YE,I,pop(t,V.relF),.01);}
    const z=(x:number,y:number,a:number,b:number,cut=false)=>tag(c,'10X SLOWER',x,y,50,W,I,cut&&t<b-.1?1:pop(t,a,b));
    z(330,555,0,V.B-.02,true);if(t>=V.relF)z(330,555,V.relF,END+1);z(30,555,V.B+.1,V.C-.02);z(330,560,V.C+.1,V.D-.02);if(t>V.D)tag(c,'REAL TIME',215,-385,56,W,I,pop(t,V.D+.1,V.E-.02));
    if(t>V.hitE)tag(c,'3X SLOWER',330,555,50,W,I,pop(t,V.hitE+.15,V.F-.02));
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();
    let sx=0,sy=0;for(const [h,g] of [[V.hitA,9],[V.hitB,8],[V.hitC,14],[V.hitD,10],[V.hitE,18]]){const q=t-h;if(q>0&&q<.5){const k=g*Math.pow(1-q/.5,2);sx+=k*Math.sin(t*97);sy+=k*Math.cos(t*83);}}
    c.save();c.translate(sx,sy);(t<V.B?first:t<V.C?second:t<V.D?third:t<V.E?fourth:t<V.F?fifth:last)(c,t);c.restore();
    words(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
