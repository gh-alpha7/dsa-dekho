import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,V=C.V as Record<string,number>,END=C.end as number,PI=Math.PI,TAU=PI*2,U=64,OY=-385,R=C.ROW as number,YL=11*R,FL=C.FLOOR as number,GY=OY+FL*U,HB=C.HB*U,H0=C.H0*U;
type Ctx=CanvasRenderingContext2D;type P=[number,number];
const I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,RED='#FF3B30',HUN='#93A6E6';
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const sm=(a:number,b:number,t:number)=>io((t-a)/(b-a));
const text=(c:Ctx,s:string,x:number,y:number,z:number,f:string)=>{c.font=`${z}px Anton`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=f;c.fillText(s,x,y+z*.36);};
const tag=(c:Ctx,s:string,x:number,y:number,z:number,bg:string,ink:string,k:number,r=0)=>{if(k<=0)return;c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width+z*.42;c.fillStyle=bg;c.fillRect(-w/2,-z*.66,w,z*1.32);text(c,s,0,0,z,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:Math.min(1.05,back((t-a)/.2))*(1-cl((t-b+.1)/.1));
const el=(c:Ctx,x:number,y:number,a:number,b:number,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);};
const cyc=(t:number,n:number,p=0)=>Math.sin(t*TAU*n/END+p);      // n whole swings per film, so the loop closes
const X=(x:number)=>x*U,Y=(y:number)=>OY+y*U,BX=(k:number)=>(k-6)*U;

// ---------- the simulation at film time t (t<0: just before the first frame)
const F0=C.F0 as number,idx=(t:number)=>Math.max(0,Math.min(C.air.length-1,Math.round((t-F0)*30)));
const hitsOf:number[][]=Array.from({length:78},()=>[]);for(const h of C.hits as number[][])hitsOf[h[1]*(h[1]+1)/2+h[2]].push(h[0]);
const flash=(i:number,t:number)=>{let m=0;for(const h of hitsOf[i]){if(h>t)break;if(t-h<.5)m=Math.max(m,Math.exp(-(t-h)*7));}return m;};
const eaten=(k:number,t:number)=>{let n=C.n0[k];for(const e of C.eat[k] as number[]){if(e>t)break;n+=t-e>.25?1:back((t-e)/.25);}return n;};
const lastEat=(k:number,t:number)=>{let q=9;for(const e of C.eat[k] as number[]){if(e>t)break;q=t-e;}return q;};
const left=(t:number)=>{let n=0;for(const d of C.drops as number[])if(d<=t)n++;return 200-C.d0-n;};

// ---------- one bird. Its beak tip is exactly where the simulation catches the berry
function bird(c:Ctx,k:number,n:number,t:number,look:P,o:{open:number,sad:number,joy:number,q:number,shut?:boolean,hop?:number}){
  const g=Math.max(0,n)*HB,H=H0+g,sq=o.q<.3?Math.sin(o.q/.3*PI)*.10:0,hop=o.joy*Math.abs(Math.sin(t*9))*16+(o.hop||0);
  c.save();c.translate(BX(k),GY-hop);c.scale(1+sq,1-sq*.35);c.lineJoin='round';c.lineCap='round';
  const f=n>.5?YE:HUN,d=n>.5?'#E0A800':'#6C80C8',top=-H;
  c.strokeStyle='#F28A1E';c.lineWidth=4;for(const q of [-9,9]){c.beginPath();c.moveTo(q,-6);c.lineTo(q,0);c.moveTo(q-6,0);c.lineTo(q+6,0);c.stroke();}
  // beak, opened upwards
  const a=o.open;c.beginPath();c.moveTo(-2-16*a,top);if(a>.2)c.lineTo(0,top+7);c.lineTo(2+16*a,top);c.lineTo(12,top+19);c.lineTo(-12,top+19);c.closePath();c.fillStyle='#FF9A2E';c.fill();
  if(a>.2){c.save();c.clip();c.beginPath();c.moveTo(-11*a,top-2);c.lineTo(11*a,top-2);c.lineTo(0,top+15);c.closePath();c.fillStyle='#A3203F';c.fill();c.restore();}
  c.beginPath();c.moveTo(-2-16*a,top);if(a>.2)c.lineTo(0,top+7);c.lineTo(2+16*a,top);c.lineTo(12,top+19);c.lineTo(-12,top+19);c.closePath();c.strokeStyle=I;c.lineWidth=2.4;c.stroke();
  // body, one stripe of the sweater per berry
  c.beginPath();c.roundRect(-25,top+13,50,H-18,22);c.fillStyle=f;c.fill();c.save();c.clip();
  const y0=top+47;if(g>0){for(let i=0;i<Math.ceil(n);i++){c.fillStyle=i%2?CR:OR;c.fillRect(-25,y0+g-(i+1)*HB,50,HB+.6);}c.fillStyle='rgba(11,15,46,.16)';c.fillRect(13,y0,14,g);}
  c.fillStyle='rgba(255,255,255,.25)';c.fillRect(-25,top+13,9,32);c.restore();
  c.beginPath();c.roundRect(-25,top+13,50,H-18,22);c.strokeStyle=I;c.lineWidth=2.6;c.stroke();
  for(const q of [-1,1]){el(c,q*23,y0+3-(o.joy*8),5.5,11,q*(-.35-o.joy*1.2));c.fillStyle=d;c.fill();c.strokeStyle=I;c.lineWidth=2;c.stroke();}
  // eyes
  const hero=k===0,r=hero?11.5:9.5,ey=top+31,bl=!hero&&!(k===12&&t>V.last)&&cyc(t,5+k%4,k*1.7+3)>.985;
  for(const q of [-1,1]){const ex=q*11.5;
    if(o.shut||bl){c.strokeStyle=I;c.lineWidth=3;c.beginPath();c.arc(ex,ey+4,7,PI+.4,-.4);c.stroke();continue;}
    el(c,ex,ey,r,r);c.fillStyle='#FFF';c.fill();c.strokeStyle=I;c.lineWidth=2;c.stroke();el(c,ex+look[0]*4,ey+look[1]*4,r*.58,r*.58);c.fillStyle=I;c.fill();el(c,ex+look[0]*4-2.2,ey+look[1]*4-2.6,2.3,2.3);c.fillStyle='#FFF';c.fill();
    if(o.sad>0){c.strokeStyle=I;c.lineWidth=2.8;c.beginPath();c.moveTo(q*4,ey-r-6);c.lineTo(q*20,ey-r+2);c.globalAlpha=o.sad;c.stroke();c.globalAlpha=1;}}
  if(o.sad>.5){const u=(t*24/END*1.0%1+1)%1;el(c,19,ey+9+u*13,2.8,4);c.fillStyle='#BFF1FF';c.globalAlpha=1-u;c.fill();c.globalAlpha=1;}
  c.restore();
}
function face(c:Ctx,x:number,y:number,z:number,t:number,look:P,open:number){   // round close-up of the hungry bird
  c.save();c.translate(x,y);c.scale(z,z);el(c,0,0,124,124);c.fillStyle='#5CFFF0';c.fill();el(c,0,0,113,113);c.fillStyle='#7F8BEA';c.fill();c.save();c.clip();c.scale(3.1,3.1);c.translate(-BX(0),-GY+31);bird(c,0,0,t,look,{open,sad:1,joy:0,q:9});c.restore();c.restore();}
const LC=['#FFD95A','#FF7F6B','#FF9FE0','#7FF0FF'];
function berry(c:Ctx,x:number,y:number,i:number,al=1,glow=0){
  c.save();c.translate(X(x),Y(y));c.globalAlpha=al;if(glow>0){const g=c.createRadialGradient(0,0,8,0,0,60);g.addColorStop(0,`rgba(255,240,170,${.85*glow})`);g.addColorStop(1,'rgba(255,240,170,0)');c.fillStyle=g;el(c,0,0,60,60);c.fill();}
  c.rotate(x*2.2+i);el(c,0,0,17.9,17.9);c.fillStyle=RED;c.fill();c.strokeStyle='#5E0A1E';c.lineWidth=2;c.stroke();el(c,-5.5,-6,5,3.6,-.7);c.fillStyle='rgba(255,255,255,.75)';c.fill();c.fillStyle='#9BE15D';el(c,5,-13,7,3.4,.5);c.fill();c.restore();
}
function sky(c:Ctx,t:number,cam:Cam){
  const g=c.createLinearGradient(0,-960,0,960);g.addColorStop(0,'#1A2A7A');g.addColorStop(.7,'#4A53B8');g.addColorStop(1,'#8C86E0');c.fillStyle=g;c.fillRect(-560,-980,1120,1960);
  const px=-cam.fx*.25*(cam.s-.6),py=-(cam.fy)*.12*(cam.s-1);el(c,330+px,-330+py,150,150);c.fillStyle='rgba(255,243,220,.10)';c.fill();el(c,330+px,-330+py,108,108);c.fillStyle='#FFF3DC';c.fill();el(c,300+px,-355+py,20,20);c.fillStyle='rgba(180,160,190,.35)';c.fill();el(c,365+px,-300+py,30,30);c.fill();
}
function land(c:Ctx){
  c.fillStyle='#A9B4F2';c.beginPath();c.moveTo(-1400,1500);c.lineTo(-1400,GY-60);c.quadraticCurveTo(-900,GY-190,-500,GY-50);c.quadraticCurveTo(0,GY-10,420,GY-70);c.quadraticCurveTo(900,GY-200,1400,GY-40);c.lineTo(1400,1500);c.closePath();c.fill();
}
function tree(c:Ctx,t:number,dim:number){
  const a=YL/R/2+1;c.save();c.beginPath();c.moveTo(X(C.SIDE/R/-2-1),Y(C.SIDE));c.lineTo(X(-C.SIDE/R/-2+1),Y(C.SIDE));c.lineTo(X(a),Y(YL));c.lineTo(X(-a),Y(YL));c.closePath();c.fillStyle='#0B4F4A';c.fill();c.clip();
  for(let j=0;j<5;j++){const y1=Y(-.7+(j+1)*(YL+.7)/5),y0=y1-120;c.beginPath();c.moveTo(-460,y0);const n=26;for(let i=0;i<=n;i++)c.lineTo(-460+920*i/n,y1+(i%2?16:-16));c.lineTo(460,y0);c.closePath();const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(20,120,95,0)');g.addColorStop(1,'rgba(38,160,115,.55)');c.fillStyle=g;c.fill();}
  c.restore();
  c.strokeStyle='rgba(255,255,255,.62)';c.lineWidth=C.RS*2*U;c.lineCap='butt';for(let i=0;i<14;i++){const x=X(i-6.5);c.beginPath();c.moveTo(x,Y(YL));c.lineTo(x,GY+3);c.stroke();}
  for(const q of [-1,1]){const x0=X(q*(C.SIDE/R/2+1)),y0=Y(C.SIDE),x1=X(q*a),y1=Y(YL);c.lineCap='round';c.strokeStyle=I;c.lineWidth=13;c.beginPath();c.moveTo(x0+q*3.6,y0-2);c.lineTo(x1+q*3.6,y1-2);c.stroke();c.strokeStyle=CR;c.lineWidth=8;c.stroke();c.setLineDash([16,20]);c.lineCap='butt';c.strokeStyle=OR;c.stroke();c.setLineDash([]);}
  for(let r=0,i=0;r<12;r++)for(let k=0;k<=r;k++,i++){const x=X(k-r/2),y=Y(r*R),f=flash(i,t),col=LC[(r*2+k*3)%4],h=20+26*f+2*cyc(t,8,i);
    c.globalAlpha=(.34+.5*f)*dim;el(c,x,y,h,h);c.fillStyle=col;c.fill();c.globalAlpha=(.30+.4*f)*dim;el(c,x,y,h*.62,h*.62);c.fill();c.globalAlpha=1;el(c,x,y,C.RL*U,C.RL*U);c.fillStyle=f>.4?'#FFF':col;c.fill();c.strokeStyle=I;c.lineWidth=1.4;c.stroke();}
  // the bucket the berries come from
  c.save();c.translate(0,Y(-1.5)-26+2*cyc(t,20));c.fillStyle='#2F6BFF';c.strokeStyle=I;c.lineWidth=4;c.beginPath();c.moveTo(-46,-48);c.lineTo(46,-48);c.lineTo(28,20);c.lineTo(-28,20);c.closePath();c.fill();c.stroke();c.fillStyle='#FFF';c.fillRect(-41,-34,82,9);c.restore();
}
// ---------- camera: world point (fx,fy) is shown at (px,py)
type Cam={s:number,fx:number,fy:number,px:number,py:number};
const FULL:Cam={s:1,fx:0,fy:0,px:0,py:0},HERO:Cam={s:3.6,fx:-384,fy:GY,px:-300,py:590},ASK:Cam={s:1.17,fx:0,fy:GY,px:0,py:520};
const mix=(a:Cam,b:Cam,k:number):Cam=>{const s=a.s*Math.pow(b.s/a.s,k),q=Math.abs(b.s-a.s)<.01?k:(s-a.s)/(b.s-a.s),e=(m:Cam)=>[m.px-m.fx*m.s,m.py-m.fy*m.s],A=e(a),B=e(b);return {s,fx:0,fy:0,px:lerp(A[0],B[0],q),py:lerp(A[1],B[1],q)};};
const path=(p:any,t:number):P|null=>{const i=(t-p.t0)*30;if(i<0||i>p.xy.length-1)return null;const a=Math.floor(i),b=Math.min(a+1,p.xy.length-1),f=i-a;return [lerp(p.xy[a][0],p.xy[b][0],f),lerp(p.xy[a][1],p.xy[b][1],f)];};
const soft=(p:any,t:number):P=>{let x=0,y=0,w=0;for(let j=-9;j<=9;j++){const q=path(p,Math.max(p.t0,Math.min(p.t0+(p.xy.length-1.01)/30,t+j/30)))!;x+=q[0];y+=q[1];w++;}return [x/w,y/w];};
function camera(t:number):Cam{
  if(t<V.near0)return mix({...HERO,s:HERO.s*(1+.05*cl(t/V.out))},FULL,sm(V.out,V.out+.9,t));
  if(t<V.freeze+.8){const q=soft(C.near,t),k=sm(V.near0,V.near0+.6,t)*(1-sm(V.freeze+.05,V.freeze+.75,t));return mix(FULL,{s:2.1,fx:X(q[0]),fy:Y(q[1]),px:-90,py:80},k);}
  if(t<V.last)return FULL;
  if(t<V.fed+1.9){const q=soft(C.last,t),k=sm(V.last+.1,V.last+.9,t),f={s:2.05,fx:X(q[0]),fy:Y(Math.min(q[1],11.6)),px:lerp(0,-150,sm(V.last,V.fed-2,t)),py:60};const m=mix(FULL,f,k),h={...HERO,s:3.1,px:-170,py:570};const j=sm(V.fed-1.15,V.fed-.1,t);const z=mix(m,h,j);return mix(z,ASK,sm(V.fed+1.25,V.fed+1.9,t));}
  return {...ASK,s:ASK.s+.012*cyc(t,3)-.012*cyc(V.fed+1.9,3)};
}
// ---------- the ways: x after r lights
const WAYS:number[][]=[];for(let m=0;m<4096;m++){let n=0;for(let j=0;j<12;j++)n+=m>>j&1;if(n===6)WAYS.push(Array.from({length:12},(_,j)=>m>>j&1?.5:-.5));}
WAYS.sort((a,b)=>rnd(a.reduce((s,v,i)=>s+(v>0?1<<i:0),0))-rnd(b.reduce((s,v,i)=>s+(v>0?1<<i:0),0)));
function way(c:Ctx,w:number[],upto=1,end=GY-H0){const L=Math.max(0,upto*13.2);let x=0;c.beginPath();c.moveTo(0,Y(-1));c.lineTo(0,Y(-.42));for(let r=0;r<12&&r<L;r++){const f=cl(L-r);c.lineTo(X(x+w[r]*f),Y(r*R+lerp(-.42,R-.42,f)));x+=w[r];}if(L>12)c.lineTo(X(x),lerp(Y(12*R-.42),end,cl(L-12)));c.stroke();}

export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(I);
  const words=(c:Ctx,t:number)=>{
    const w=(s:string,l:number,z:number,bg:string,ink:string,a:number,b:number)=>tag(c,s,0,l?-558:-690,z,bg,ink,a<=0&&t<b-.1?1:pop(t,a,b),l?.012:-.012);
    w('HE NEEDS JUST 1 BERRY.',0,96,I,CR,0,V.out+.1);if(t<V.out+.1)w(left(t)+' STILL TO FALL',1,104,YE,I,0,V.out+.1);
    w('AT EVERY LIGHT:',0,100,I,CR,V.out+.15,V.near0+.2);w('LEFT OR RIGHT?',1,104,YE,I,V.out+.55,V.near0+.2);
    const nl=(C.nlefts as number[]).filter(x=>x<=t).length;w(nl+' × LEFT',0,104,I,CR,V.near0+.25,V.near-.02);w('HE NEEDS 12',1,104,YE,I,V.near0+.5,V.near-.02);w('THEN RIGHT.',0,104,I,CR,V.near+.02,V.freeze+.1);w('SO CLOSE!',1,108,OR,CR,V.near+.3,V.freeze+.1);
    w('TO HIM: 1 WAY',0,104,I,CR,V.freeze+.15,V.many-.02);w('LEFT 12 TIMES',1,104,YE,I,V.freeze+.4,V.many-.02);
    const n=Math.round(1+923*Math.pow(cl((t-V.many-.2)/1.2),2));w('TO THE MIDDLE BIRD:',0,96,I,CR,V.many,V.go);if(t>=V.many)w(n+(n===1?' WAY':' WAYS'),1,104,YE,I,V.many+.15,V.go);
    w('IN '+C.PCT+' OF 100 TRIES',0,100,I,CR,V.go+.05,V.last-.72);w('HE GETS NOTHING',1,100,OR,CR,V.go+.4,V.last-.72);
    const m=(C.lefts as number[]).filter(x=>x<=t).length;w(m<12?'THE LAST BERRY.':'12 OF 12!',0,104,I,CR,V.last-.7,V.fed);if(t>=V.last-.6)w(m===0?'HE NEEDS 12 LEFTS':m+' × LEFT',1,m===0?100:104,YE,I,V.last-.55,V.fed);
    w('HE GOT IT!',0,106,YE,I,V.fed+.05,V.ask-.02);
    w('WHICH BIRD',0,108,I,CR,V.ask,END+1);w('GOT NOTHING?',1,104,OR,CR,V.ask+.3,END+1);
  };
  const play=(c:Ctx,t:number)=>{
    const cam=camera(Math.max(0,t)),i=idx(t),fr=t>=V.freeze&&t<V.go,ex=sm(V.freeze,V.freeze+.35,t)*(1-sm(V.go-.3,V.go,t)),L=sm(V.last,V.last+.6,t)*(1-sm(V.fed-.1,V.fed+.3,t));sky(c,t,cam);
    c.save();c.translate(cam.px-cam.fx*cam.s,cam.py-cam.fy*cam.s);c.scale(cam.s,cam.s);land(c);
    c.fillStyle='#F4F3FF';c.beginPath();c.moveTo(-1400,1500);c.lineTo(-1400,GY+2);c.lineTo(1400,GY+2);c.lineTo(1400,1500);c.closePath();c.fill();
    for(const [a,b,q,e] of [[-330,120,150,16],[60,75,120,11],[330,170,190,20],[-90,235,230,22],[-420,300,170,18],[380,330,150,15]]){el(c,a,GY+b,q,e);c.fillStyle='rgba(150,165,240,.28)';c.fill();}
    tree(c,t,1-.55*ex);if(L>0){c.fillStyle=`rgba(8,10,45,${.45*L})`;c.fillRect(-1400,-1400,2800,GY+1400);}
    if(ex>0){c.lineJoin='round';c.lineCap='round';
      if(t>=V.many-.05){const n=1+923*Math.pow(cl((t-V.many-.2)/1.2),2);c.strokeStyle=`rgba(255,225,80,${.13*ex})`;c.lineWidth=3.4;for(let q=0;q<n;q++)way(c,WAYS[q],1,GY-H0-C.fz[6]*HB);const u=cl((t-V.many)/.5);c.strokeStyle='#FFF';c.lineWidth=6;c.globalAlpha=ex*(1-cl((t-V.many-.9)/.4));way(c,WAYS[Math.min(923,Math.floor(n)-1)],n<2?u:1,GY-H0-C.fz[6]*HB);c.globalAlpha=1;}
      const u=cl((t-V.freeze-.35)/1.0);if(u>0){const w=Array(12).fill(-.5);c.globalAlpha=ex*(t>V.many?.8:1);c.strokeStyle=I;c.lineWidth=17;way(c,w,u);c.strokeStyle='#5CFFF0';c.lineWidth=10;way(c,w,u);c.globalAlpha=1;}}
    // berries and birds
    const air=C.air[i] as number[][];const hot=t<V.near0?null:t<V.freeze+.3?C.near.i:t>=V.last-.1?199:null;
    for(const [n,x,y] of air)if(n!==hot)berry(c,x,y,n,1-.86*ex);
    for(let k=12;k>=0;k--){const n=eaten(k,t),bx=k-6,by=FL-C.H0-HB/U*n;let near=9,lk:P=[.1,-.9];
      for(const [m,x,y] of air){if(y>by+.2)continue;const d=Math.hypot(x-bx,(y-by)*.6);if(d<near){near=d;const q=Math.hypot(x-bx,y-by)||1;lk=[(x-bx)/q,(y-by)/q];}}
      const same=air.some(([m,x,y])=>Math.abs(x-bx)<.5&&y>YL&&by-y<3);const q=lastEat(k,t);let open=same?1:q<.15?1-q/.15:(k===0||n<.5)?.62+.3*cyc(t,40,k):.12,sad=k===0?1:0,joy=0,shut=false;
      if(k===0&&t<V.many+0&&t>V.near&&t<V.freeze+.4)lk=[.9,-.2];
      if(k===0&&t>=V.fed){sad=0;joy=1-sm(V.fed+2.6,V.fed+3.2,t);open=q<.15?1-q/.15:.1;shut=true;}
      if(k===12&&t>=V.fed)sad=1,lk=[-.9,.1];
      if(k>0&&k<12&&t>=V.fed-.2){lk=[k<7?-.9:-.95,-.1];open=.12;if(t>V.ask)lk=[.5*cyc(t,9,k*2),-.2];}
      bird(c,k,n,t,lk,{open,sad,joy,q,shut,hop:k===0&&t<V.out?11*Math.abs(cyc(t,38))*(1-sm(V.out-.3,V.out,t)):0});}
    for(const [p,a,b] of [[C.near,V.near0,V.freeze+.3],[C.last,V.last-.1,V.fed+.02]] as [any,number,number][]){if(t<a||t>b)continue;const j=Math.floor((t-p.t0)*30);c.lineCap='round';c.lineJoin='round';for(let q=Math.max(1,j-26);q<=Math.min(j,p.xy.length-1);q++){const e=1-(j-q)/27;c.strokeStyle=`rgba(255,236,150,${.75*e})`;c.lineWidth=3+13*e;c.beginPath();c.moveTo(X(p.xy[q-1][0]),Y(p.xy[q-1][1]));c.lineTo(X(p.xy[q][0]),Y(p.xy[q][1]));c.stroke();}const q=path(p,Math.min(t,p.t0+(p.xy.length-1)/30));if(q&&t<p.t0+(p.xy.length-1)/30+.02)berry(c,q[0],q[1],p.i,1,1);}
    if(ex>0){const x0=-368,y0=-215,z=pop(t,V.freeze+.5,V.go-.02);if(z>0){c.lineCap='round';c.strokeStyle='#5CFFF0';c.lineWidth=5;c.setLineDash([2,13]);c.beginPath();c.moveTo(x0-20,y0+120);c.lineTo(BX(0)-4,GY-H0-24);c.stroke();c.setLineDash([]);const v=sm(V.many+.3,V.many+1.4,t);face(c,x0,y0,z,t,[.85,lerp(.1,-.25,v)],lerp(.75,.12,v));}}
    // what he is thinking of
    const th=t<0?1:1-cl((t-V.out+.15)/.2);if(th>0){const x0=BX(0)+62,y0=GY-178+2.5*cyc(t,14);for(const [a,b,q] of [[-39,86,5],[-28,66,8]]){el(c,x0+a,y0+b,q*th,q*th);c.fillStyle='#FFF';c.fill();c.strokeStyle=I;c.lineWidth=2;c.stroke();}
      c.save();c.translate(x0,y0);c.scale(th,th);const B:[number,number,number][]=[[-40,4,32],[38,4,33],[-14,-24,34],[20,-24,32],[-14,28,32],[18,28,32]];for(const [a,b,q] of B){el(c,a,b,q+2.4,q+2.4);c.fillStyle=I;c.fill();}for(const [a,b,q] of B){el(c,a,b,q,q);c.fillStyle='#FFF';c.fill();}c.scale(1.9,1.9);c.translate(0,-OY);berry(c,0,0,.3+.12*cyc(t,20));c.restore();}
    // he is the one: a bouncing arrow
    const ar=pop(t,V.go+.5,V.last);if(ar>0){const y=GY-H0-44-Math.abs(cyc(t,38))*12-6,z=1.15;c.save();c.translate(BX(0),y);c.scale(z*ar,z*ar);c.beginPath();c.moveTo(0,30);c.lineTo(-28,-4);c.lineTo(-11,-4);c.lineTo(-11,-40);c.lineTo(11,-40);c.lineTo(11,-4);c.lineTo(28,-4);c.closePath();c.fillStyle='#5CFFF0';c.fill();c.strokeStyle=I;c.lineWidth=4;c.stroke();c.restore();}
    if(t>=V.fed&&t<V.fed+1.3){const u=(t-V.fed)/1.3;for(let q=0;q<16;q++){const a=q/16*TAU,d=(50+70*rnd(q))*eo(u*1.4),x=BX(0)+Math.cos(a)*d,y=GY-H0-20+Math.sin(a)*d*.9+u*u*60;c.save();c.translate(x,y);c.rotate(a+u*5);c.fillStyle=LC[q%4];c.globalAlpha=1-u*u;c.fillRect(-5,-3,10,6);c.restore();}}
    if(t>=V.ask-.5)for(let k=0;k<13;k++){const z=pop(t,V.ask-.4+k*.045);if(z>0)text(c,String(k+1),BX(k),GY+36,36*z,I);}
    // the question hops from bird to bird
    if(t>=V.ask+.55&&t<V.ask+2.75){const u=Math.min(12,(t-V.ask-.55)/.16),k=Math.floor(u),f=Math.min(1,(u-k)*1.6),h=(q:number)=>GY-H0-HB*C.total[Math.min(12,q)]-34,x=lerp(BX(k),BX(Math.min(12,k+1)),io(f)),y=lerp(h(k),h(k+1),io(f))-22*Math.sin(PI*f),z=pop(t,V.ask+.55,V.ask+2.72);c.save();c.translate(x,y);c.scale(z,z);el(c,0,0,25,25);c.fillStyle=OR;c.fill();c.strokeStyle=I;c.lineWidth=3;c.stroke();text(c,'?',0,0,36,CR);c.restore();}
    c.restore();
    {const z=pop(t,V.last+1.1,V.lefts-.05);if(z>0){const a=path(C.last,t),d=a?cl(a[1]/YL):1;face(c,-392,-318,.92*z,t,[lerp(.75,.95,d),lerp(-.5,.55,d)],.55+.35*Math.abs(cyc(t,34)));}}
    for(let q=0;q<46;q++){const n=2+q%4,p=((rnd(q)+(t+END)/END*n)%1),x=(rnd(q,1)-.5)*1140+24*cyc(t,3+q%3,q),r=3+5*rnd(q,2);el(c,x,-980+1960*p,r,r);c.fillStyle='rgba(255,255,255,.55)';c.fill();}
    if(t>=V.go&&t<V.last+.4){const n=t<V.last?left(t):0;tag(c,n+' TO FALL',322,-300,74,'#FFFFFF',I,t<V.last-.1?pop(t,V.go+.2):0);}
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();
    const w=cl((t-V.W)/(END-V.W-.03)),lead=-1040+4400*w,tail=lead-2360,swap=t>V.W&&tail>-1000;
    play(c,swap?t-END:t);words(c,swap?0:t);
    if(t>V.W&&w<1){c.beginPath();c.moveTo(-600,tail);for(let i=0;i<=12;i++)c.quadraticCurveTo(-600+i*100-50,tail-70-40*(i%2),-600+i*100,tail);c.lineTo(600,lead);for(let i=12;i>=0;i--)c.quadraticCurveTo(-600+i*100+50,lead+80+50*(i%3),-600+i*100,lead);c.closePath();c.fillStyle='#F7F6FF';c.fill();c.strokeStyle='#B9C0F5';c.lineWidth=10;c.stroke();for(let i=0;i<40;i++){el(c,(rnd(i,5)-.5)*1080,lerp(tail,lead,.04+.92*rnd(i,6)),12+26*rnd(i,7),9+18*rnd(i,7));c.fillStyle='#DDE1FF';c.fill();}}
    c.restore();}}/>);
  yield* T(END,END,linear);
});
