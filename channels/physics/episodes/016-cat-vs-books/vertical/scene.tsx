import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp} from '../kit';
import cue from './cues.json';
const C=cue as any,V=C.V as Record<string,any>,END=C.end as number,PI=Math.PI,TAU=PI*2,H=C.H as number,FL=C.FLOOR as number,PRE=C.PRE as number;
type Ctx=CanvasRenderingContext2D;type Film={t0:number,f:number[][][],paw:(number[]|0)[],mid:number[][]};type Cam={s:number,x:number,y:number};
const I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,GR='#1FA35A',RD='#D92B1C',FUR='#1D1A38';
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const sm=(a:number,b:number,t:number)=>io((t-a)/(b-a));
const text=(c:Ctx,s:string,x:number,y:number,z:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${z}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+z*.36);};
const tag=(c:Ctx,s:string,x:number,y:number,z:number,bg:string,ink:string,k:number,r=0)=>{if(k<=0)return;c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width+z*.42;c.fillStyle=bg;c.fillRect(-w/2,-z*.66,w,z*1.32);text(c,s,0,0,z,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:Math.min(1.05,back((t-a)/.2))*(1-cl((t-b+.1)/.1));
const sh=(c:Ctx,fill:string|CanvasGradient,lw=5)=>{c.fillStyle=fill;c.fill();if(lw){c.strokeStyle=I;c.lineWidth=lw;c.lineJoin='round';c.stroke();}};
const el=(c:Ctx,x:number,y:number,a:number,b:number,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);};
const paws=(c:Ctx,x:number,y:number,r:number,f:string)=>{c.fillStyle=f;el(c,x,y+r*.25,r*.55,r*.45);c.fill();for(const [a,b] of [[-.62,-.25],[-.22,-.62],[.22,-.62],[.62,-.25]]){el(c,x+a*r,y+b*r,r*.2,r*.26,a*.5);c.fill();}};

// ---------- books. k = place counted from the top (0 = top)
const BK:[string,string,string][]=[['#FFD21F','#D99A00',I],['#FF5B3D','#B8301A',CR],['#2FB56A','#157A41',CR],['#3B63F5','#1D37B0',CR],['#FF8FC2','#C94E8A',I]];
function book(c:Ctx,m:Cam,b:number[],k:number,lwk=1){
  const [f,d]=BK[k%5],s=m.s,w=s,h=H*s,lw=Math.max(1.6,s*.012)*lwk;c.save();c.translate(m.x+b[0]*s,m.y+b[1]*s);c.rotate(b[2]);
  c.fillStyle=f;c.fillRect(-w/2,-h/2,w,h);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(-w/2,-h/2,w,h*.2);c.fillStyle='rgba(0,0,40,.13)';c.fillRect(-w/2,h*.28,w,h*.22);
  c.fillStyle=d;for(const x of [-.41,-.36,.33,.38])c.fillRect(x*w,-h/2,w*.022,h);
  if(s>200){c.fillStyle=d;c.beginPath();c.roundRect(-w*.2,-h*.14,w*.4,h*.28,h*.14);c.fill();paws(c,-w*.27,0,h*.24,d);}
  c.strokeStyle=I;c.lineWidth=lw;c.strokeRect(-w/2+lw/2,-h/2+lw/2,w-lw,h-lw);c.restore();
}
function room(c:Ctx,m:Cam,t:number){
  c.fillStyle='#C7B3F7';c.fillRect(-560,-980,1120,1960);
  const B:[number,number,number,string][]=[[-360,-560,330,'#D3C3FA'],[400,-120,360,'#BCA5F2'],[-430,300,300,'#BCA5F2'],[260,820,380,'#D3C3FA'],[470,-820,260,'#D3C3FA']];
  B.forEach(([x,y,r,f],i)=>{const X=x+Math.sin(t*TAU*2/END+i)*14,Y=y+Math.cos(t*TAU*2/END+i*2)*14;el(c,X+9,Y+13,r,r);c.fillStyle='rgba(60,30,130,.10)';c.fill();el(c,X,Y,r,r);c.fillStyle=f;c.fill();});
  const pic=(x:number,y:number,w:number,h:number,k:number)=>{c.save();c.translate(m.x+x*m.s,m.y+y*m.s);c.scale(m.s/100,m.s/100);c.fillStyle='rgba(50,25,110,.22)';c.fillRect(-w/2+3,-h/2+4,w,h);c.fillStyle='#8A5A33';c.fillRect(-w/2,-h/2,w,h);c.strokeStyle=I;c.lineWidth=1.6;c.strokeRect(-w/2,-h/2,w,h);c.fillStyle=k?'#FFE3A8':'#BFEBE6';c.fillRect(-w/2+5,-h/2+5,w-10,h-10);c.strokeRect(-w/2+5,-h/2+5,w-10,h-10);
    if(!k){c.save();c.scale(Math.min(1,w/66),Math.min(1,w/66));el(c,-3,0,15,9);sh(c,OR,1.6);c.beginPath();c.moveTo(10,0);c.lineTo(22,-8);c.lineTo(22,8);c.closePath();sh(c,OR,1.6);el(c,-10,-2,2.2,2.2);c.fillStyle=I;c.fill();c.restore();}else paws(c,0,2,15,'#8A5A33');c.restore();};
  pic(.88,-1.55,66,48,0);pic(-1.75,-3.3,60,74,1);pic(-1.3,-5.2,50,40,0);
  // floor and table
  const fy=m.y+FL*m.s,e=m.x,y=m.y,s=m.s;c.fillStyle='#8E6BD6';c.fillRect(-560,fy,1120,1200);c.fillStyle='#7655BE';c.fillRect(-560,fy,1120,Math.max(5,s*.03));
  for(let i=1;i<7;i++){c.fillStyle='rgba(60,30,130,.16)';c.fillRect(-560,fy+i*i*s*.05+s*.08,1120,3);}
  const lw=Math.max(2.5,s*.016);for(const x of [-.42,-3.3]){c.beginPath();c.moveTo(e+(x-.1)*s,y);c.lineTo(e+(x+.13)*s,y);c.lineTo(e+(x+.08)*s,fy+s*.03);c.lineTo(e+(x-.05)*s,fy+s*.03);c.closePath();sh(c,'#8F552B',lw);}
  c.beginPath();c.rect(-700,y,e+700,s*.2);sh(c,'#C57F43',lw);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(-700,y+lw/2,e+700-lw/2,s*.03);c.strokeStyle='rgba(90,45,10,.45)';c.lineWidth=Math.max(1.5,s*.008);for(const [a,b,d] of [[-1.9,-1.1,.09],[-.95,-.3,.13],[-.55,-.1,.08]]){c.beginPath();c.moveTo(e+a*s,y+d*s);c.quadraticCurveTo(e+(a+b)/2*s,y+(d-.025)*s,e+b*s,y+d*s);c.stroke();}
}
// ---------- the cat. x,y = where she sits, s = pixels per book length
type Mood='smug'|'stare'|'happy'|'awe'|'focus';
function cat(c:Ctx,t:number,x:number,y:number,s:number,m:Mood,tilt:number,look:[number,number],tail=1){
  c.save();c.translate(x,y);c.scale(s/100,s/100);const w=Math.sin(t*TAU*27/END*tail)*9;
  c.lineCap='round';c.lineJoin='round';c.strokeStyle=FUR;c.lineWidth=15;c.beginPath();c.moveTo(-26,-9);c.quadraticCurveTo(-62,-6,-60+w*.4,-42);c.quadraticCurveTo(-58+w,-68,-44+w*1.5,-72);c.stroke();c.strokeStyle='#FFFFFF';c.lineWidth=12;c.beginPath();c.moveTo(-50+w*1.3,-70);c.lineTo(-44+w*1.5,-72);c.stroke();
  c.beginPath();c.moveTo(-40,0);c.bezierCurveTo(-46,-42,-30,-72,-16,-84);c.lineTo(18,-84);c.bezierCurveTo(32,-66,40,-38,36,0);c.closePath();c.fillStyle=FUR;c.fill();
  c.beginPath();c.moveTo(-11,-76);c.quadraticCurveTo(4,-34,17,-76);c.closePath();c.fillStyle='#FFFFFF';c.fill();
  c.strokeStyle='#3A3566';c.lineWidth=2.4;c.beginPath();c.moveTo(-24,-4);c.quadraticCurveTo(-34,-30,-14,-34);c.stroke();
  for(const q of [-7,17]){el(c,q,-4,11,6.5);sh(c,'#FFFFFF',1.8);}
  // head
  c.translate(3,-104);c.rotate(tilt);
  for(const q of [-1,1]){c.beginPath();c.moveTo(q*38,-12);c.quadraticCurveTo(q*40,-46,q*31,-52);c.quadraticCurveTo(q*16,-42,q*8,-28);c.closePath();c.fillStyle=FUR;c.fill();c.beginPath();c.moveTo(q*33,-20);c.quadraticCurveTo(q*34,-38,q*29,-42);c.quadraticCurveTo(q*20,-36,q*16,-28);c.closePath();c.fillStyle='#FF9DB5';c.fill();}
  el(c,0,0,41,34);c.fillStyle=FUR;c.fill();
  const cz=m==='happy',bl=!cz&&Math.sin(t*TAU*4/END+3)>.985;
  for(const q of [-1,1]){const ex=q*17,ey=-4,r=m==='awe'?14.5:13;
    if(cz||bl){c.strokeStyle=YE;c.lineWidth=4;c.beginPath();if(cz)c.arc(ex,ey+5,9,PI+.35,-.35);else{c.moveTo(ex-10,ey);c.lineTo(ex+10,ey);}c.stroke();continue;}
    el(c,ex,ey,r,r);c.fillStyle='#FFE14A';c.fill();c.save();c.clip();const pw=m==='awe'||m==='stare'?.62:.42;el(c,ex+look[0]*5,ey+look[1]*5,r*pw,r*.72);c.fillStyle='#0A0820';c.fill();el(c,ex+look[0]*5-3,ey+look[1]*5-4,2.8,2.8);c.fillStyle='#FFF';c.fill();
    if(m==='smug'||m==='focus'){c.fillStyle=FUR;c.beginPath();c.moveTo(ex-20,ey-20);c.lineTo(ex+20,ey-20);c.lineTo(ex+20,ey-(m==='focus'?q>0?3:9:5));c.lineTo(ex-20,ey-(m==='focus'?q>0?9:3:5));c.closePath();c.fill();}c.restore();}
  c.fillStyle='#FFFFFF';for(const q of [-1,1]){el(c,q*7,14,9.5,7.5);c.fill();}
  if(m==='awe'){el(c,0,22,6.5,8.5);c.fillStyle='#8A1F3D';c.fill();}
  c.strokeStyle='#2A2440';c.lineWidth=2;c.beginPath();if(m==='smug'||cz){c.arc(-6,13,6,.2,PI*.85);c.moveTo(11.5,15);c.arc(6,13,6,.15*PI,PI*.95);}else if(m!=='awe'){c.moveTo(-6,19);c.lineTo(0,16);c.lineTo(6,19);}c.stroke();
  c.beginPath();c.moveTo(-5,6);c.lineTo(5,6);c.lineTo(0,11.5);c.closePath();c.fillStyle='#FF7FA0';c.fill();
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.5;for(const q of [-1,1])for(const a of [-3,3,9]){c.beginPath();c.moveTo(q*18,12+a*.4);c.lineTo(q*46,8+a*1.6);c.stroke();}
  c.restore();
}
function arm(c:Ctx,x0:number,y0:number,x1:number,y1:number,s:number){   // shoulder to the tip of the paw
  const k=s/100,d=Math.hypot(x1-x0,y1-y0),mx=(x0+x1)/2,my=(y0+y1)/2-Math.max(0,.62*s-d)*.35,X=x1-7*k;c.lineCap='round';c.lineJoin='round';
  c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=20*k;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,X-8*k,y1);c.stroke();c.strokeStyle=FUR;c.lineWidth=17*k;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,X-8*k,y1);c.stroke();
  const a=.0;c.save();c.translate(X,y1);c.rotate(a);c.beginPath();c.roundRect(-17*k,-7*k,24*k,14*k,7*k);sh(c,'#FFFFFF',1.7*k);c.strokeStyle=I;c.lineWidth=1.3*k;for(const q of [-2.2,2.2]){c.beginPath();c.moveTo(6*k,q*k);c.lineTo(1.5*k,q*k);c.stroke();}c.restore();
}
/** where the paw is in frame i: on the book, on its way, or null = down */
function reach(F:Film,i:number):number[]|null{
  const P=F.paw,n=9,g=(j:number)=>j>=0&&j<P.length&&P[j]?P[j] as number[]:null;const now=g(i);if(now)return now;
  let a=0,b=0;for(let d=1;d<=n&&!a;d++)if(g(i-d))a=d;for(let d=1;d<=n&&!b;d++)if(g(i+d))b=d;if(!a&&!b)return null;
  const R=[-1.16,-.12];if(a&&b){const p=g(i-a)!,q=g(i+b)!,k=io(a/(a+b));return [lerp(p[0],q[0],k)-.07*Math.sin(PI*k),lerp(p[1],q[1],k)];}
  const p=(a?g(i-a):g(i+b))!,k=io((a||b)/(n+1));return [lerp(p[0],R[0],k),lerp(p[1],R[1],k)];
}
const idx=(F:Film,t:number)=>Math.max(0,Math.min(F.f.length-1,Math.round((t-F.t0)*30)));
const FULL:Cam={s:145,x:-70,y:440},BASE:Cam={s:330,x:70,y:225},NEAR:Cam={s:420,x:-430,y:2130};
const mix=(a:Cam,b:Cam,k:number):Cam=>{const s=a.s*Math.pow(b.s/a.s,k),q=Math.abs(b.s-a.s)<1?k:(s-a.s)/(b.s-a.s);return {s,x:lerp(a.x,b.x,q),y:lerp(a.y,b.y,q)};};
function camera(t:number):Cam{
  if(t<V.B)return mix(BASE,{s:352,x:52,y:235},sm(.9,3.4,t));
  if(t<V.C)return mix(BASE,{s:195,x:-200,y:150},sm(V.over+.1,V.over+.95,t));
  if(t<V.D)return BASE;
  if(t<V.full)return mix(BASE,FULL,sm(V.D+.05,V.full-.1,t));
  if(t<V.P){const k=sm(V.Q-.15,V.Q+.45,t)*(1-sm(V.P-.55,V.P-.08,t)),n={...NEAR,y:NEAR.y+16*Math.sin((t-V.Q)*1.3),x:NEAR.x+5*Math.sin((t-V.Q)*1.7)};
    const s=lerp(FULL.s,n.s,k),q=(s-FULL.s)/(n.s-FULL.s);return {s,x:lerp(FULL.x,n.x,q),y:lerp(FULL.y,n.y,q)};}
  return mix(FULL,{s:100,x:-340,y:290},sm(V.P+.55,V.P+1.85,t));
}
function edge(c:Ctx,m:Cam,top:number,on:number,t:number,thin=0,air=1){   // the line over the table edge; the air past it is tinted
  if(air)c.fillStyle=`rgba(255,255,255,${.13+.1*on})`;if(air)c.fillRect(m.x,top,560-m.x+4,Math.min(980,m.y+FL*m.s)-top);
  c.save();c.setLineDash(thin?[]:[20,14]);c.lineDashOffset=-t*34*19/END;c.lineCap='butt';c.strokeStyle=I;c.lineWidth=thin?9:12;c.beginPath();c.moveTo(m.x,m.y);c.lineTo(m.x,top);c.globalAlpha=thin?.9:.6;c.stroke();c.globalAlpha=1;c.strokeStyle=on>0?'#5CFF9A':'#FFFFFF';c.lineWidth=(thin?4:7)+5*on;c.stroke();c.restore();
}
function dot(c:Ctx,m:Cam,p:number[],r:number,k:number,t:number){
  if(k<=0)return;const x=m.x+p[0]*m.s,y=m.y+p[1]*m.s,bad=p[0]>0,f=bad?'#FF2A1A':'#19C964';
  if(y<m.y){c.strokeStyle='#FFFFFF';c.lineWidth=r*.55;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x,m.y-4);c.stroke();c.strokeStyle=f;c.lineWidth=r*.28;c.stroke();}
  const w=(t*1.6)%1;el(c,x,y,r*(1+w*1.2),r*(1+w*1.2));c.strokeStyle=f;c.globalAlpha=1-w;c.lineWidth=r*.25;c.stroke();c.globalAlpha=1;
  el(c,x,y,r*k,r*k);c.fillStyle='#FFFFFF';c.fill();c.strokeStyle=I;c.lineWidth=r*.16;c.stroke();el(c,x,y,r*.68*k,r*.68*k);c.fillStyle=f;c.fill();
}
/** fast build-up from 5 to 40 books: every new one goes in at the bottom */
function growing(t:number):{b:number[][],n:number}{
  const p=cl((t-V.D-.25)/(V.full-V.D-.4)),q=5+35*Math.pow(p,1.35),n=Math.min(40,Math.floor(q+1e-6)),f=n>=40?0:io((q-n)*1.0),S=C.S as number,b:number[][]=[],g=1-sm(V.D,V.D+.5,t);let e=f*S/(2*(n+1));
  for(let k=n;k>=1;k--){e+=S/(2*k);const x=k<=5&&n===5?lerp(e,C.ends5[5-k],g):e;b.push([x-.5,-H*(n-k+.5)-H*f,0]);}
  if(f>0)b.unshift([f*S/(2*(n+1))-.5-(1-f)*.9,-H/2,0]);return {b,n:n+(f>.5?1:0)};
}
function thud(c:Ctx,m:Cam,F:any,t:number){for(const h of F.hits){const u=t-h[0];if(u<0||u>.3||h[3]<4)continue;const w=u/.3,X=m.x+h[4]*m.s,Y=m.y+h[5]*m.s;for(let i=0;i<3;i++){const a=-PI*(.2+.3*i);el(c,X+Math.cos(a)*60*eo(w),Y+Math.sin(a)*38*eo(w),13*(1-w)+2,13*(1-w)+2);c.fillStyle=`rgba(255,255,255,${.8*(1-w)})`;c.fill();}}}

export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(I);
  const words=(c:Ctx,t:number,next:boolean)=>{
    if(next){tag(c,'PUSHED OFF THE TABLE.',0,-684,100,I,CR,1,-.012);tag(c,'IT STAYS.',0,-566,108,YE,I,1,.012);return;}   // the first scene again, behind the flying cover
    const w=(s:string,l:number,z:number,bg:string,ink:string,a:number,b:number)=>tag(c,s,0,l?-566:-684,z,bg,ink,a<=0&&t<b-.1?1:pop(t,a,b),l?.012:-.012);
    for(const [a,b,e] of [[0,2.1,V.B-.02]]){w('PUSHED OFF THE TABLE.',0,100,I,CR,a,e);w('IT STAYS.',1,108,YE,I,a,b);}
    w('NO GLUE.',1,108,OR,CR,2.12,V.B-.02);
    w('CAN ANY PILE DO THIS?',0,96,I,CR,V.B,V.over);w('TRY EQUAL STEPS',1,100,'#1B34F2',CR,V.B+.45,V.over);
    w('DOT PAST THE EDGE',0,104,I,CR,V.over+.02,V.C-.02);w('= CRASH',1,108,RD,CR,V.over+.3,V.C-.02);
    const s=V.push[4]+.62;
    w('TOP BOOK FIRST.',0,104,I,CR,V.C+.05,s);w('THEN SMALLER STEPS',1,100,'#1B34F2',CR,V.push[1]-.1,s);
    w('11+6+4+3+2 = 26 CM',0,100,I,CR,s+.15,V.D-.02);w('BOOK = 25 CM',1,100,GR,'#FFFFFF',s+.6,V.D-.02);
    w('GO FURTHER?',0,104,I,CR,V.D+.02,V.full);w('ADD BOOKS BELOW',1,100,'#1B34F2',CR,V.D+.35,V.full);
    w('40 BOOKS. NO GLUE.',0,104,I,CR,V.full+.02,V.Q-.02);w('2 WHOLE BOOKS OUT',1,96,OR,CR,V.full+.7,V.Q-.02);
    w('HOW MANY BOOKS ARE',0,100,I,CR,V.Q+.1,V.P-.3);w('FULLY PAST THE EDGE?',1,100,RD,CR,V.Q+.35,V.P-.3);
    w('ONE MORE PUSH.',0,108,I,CR,V.P-.28,V.over2+.75);w('BYE BYE.',0,108,RD,CR,V.over2+.78,END+1);
  };
  const play=(c:Ctx,t:number)=>{    // t<0: what happens just before the first frame
    const m=camera(Math.max(0,t));let sx=0,sy=0;const shake=(a:number,g:number)=>{const q=t-a;if(q>0&&q<.6){const k=g*(1-q/.6);sx+=k*Math.sin(t*90);sy+=k*Math.cos(t*73);}};
    for(const F of [C.B,C.D])for(const h of F.hits)if(h[3]>7&&h[2]===0||h[1]===-1&&h[3]>7)shake(h[0],3.2);
    c.save();c.translate(Math.max(-14,Math.min(14,sx)),Math.max(-14,Math.min(14,sy)));room(c,m,(t+END)%END);
    const cx=m.x-1.44*m.s,cy=m.y;let F:Film|null=null,bs:number[][]=[],mood:Mood='stare',tilt=0,look:[number,number]=[.9,0],pw:number[]|null=null;
    if(t<V.B){F=C.A;const on=t>=V.past?1-cl((t-V.past-.1)/.7):0;edge(c,m,-500,on,t);mood=t<V.past?'focus':t<1.5?'smug':'stare';tilt=t>1.5?.22*sm(1.5,1.9,t)*(t<2.8?1:lerp(1,-1,sm(2.8,3.1,t))):0;look=t>1.4?[.7,-.1]:[.9,.2];}
    else if(t<V.C){F=C.B;edge(c,m,-500,0,t);mood=t<V.over?'focus':t<V.over+.9?'awe':'happy';look=t<V.over?[.7,.6]:[.9,.8];}
    else if(t<V.D){F=C.C;edge(c,m,-500,t>V.push[4]+.3?1-cl((t-V.push[4]-.4)/.7):0,t);const s=V.push[4]+.6;mood=t>s?'happy':t<V.push[0]-.25?'stare':'focus';tilt=t>s?Math.sin((t-s)*6)*.07:0;look=[.9,lerp(-.1,.7,cl((t-V.push[0])/3.5))];}
    else if(t<V.full){edge(c,m,-500,0,t);bs=growing(t).b;mood='awe';look=[.6,-.9];tilt=-.12*sm(V.D,V.D+1,t);}
    else{F=C.D;edge(c,m,-500,0,t,m.s>300?1:0);mood=t<V.P-.6?'awe':t<V.over2+.1?'focus':t<V.over2+1.5?'awe':'happy';look=t<V.P-.6?[.6,-.9]:t<V.over2?[.9,.5]:[.9,-.4];tilt=t<V.P-.6?-.12:0;}
    if(F){const i=idx(F,t);bs=F.f[i];pw=reach(F,i);}
    const sd=t>=V.full&&t<V.P-.3?0:1;const under=t>=V.D&&t<V.full;if(under)book(c,m,bs[0],bs.length-1);   // the new book passes behind her
    cat(c,(t+END)%END,cx,cy,m.s,mood,tilt,look);
    // measure: two books laid end to end from the edge
    if(t>V.full&&t<V.Q+.1)for(const j of [0,1]){const k=pop(t,V.full+.75+j*.35,V.Q-.05);if(k>0){const y=m.y-6*m.s-38;c.save();c.translate(m.x+(j+.5)*m.s,y);c.scale(k,k);c.beginPath();c.rect(-m.s/2+2,-24,m.s-4,48);c.fillStyle='rgba(255,255,255,.92)';c.fill();c.strokeStyle=RD;c.lineWidth=5;c.stroke();text(c,'BOOK '+(j+1),0,0,36,RD);c.restore();}}
    const n=bs.length;for(let i=under?1:0;i<n;i++)book(c,m,bs[i],n-1-i);
    if(F===C.D&&m.s>300)edge(c,m,-500,0,t,1,0);   // in the close-up the line lies over the books, so you can count
    if(pw&&sd)arm(c,cx+.2*m.s,cy-.56*m.s,m.x+pw[0]*m.s,m.y+pw[1]*m.s,m.s);
    if(F===C.B||F===C.D)thud(c,m,F,t);
    // the middle of the pile
    if(t>=V.B&&t<V.D&&F){const md=F.mid[idx(F,t)],k=t<V.C?pop(t,V.B+.5,V.over+.8):pop(t,V.push[0]-.1);dot(c,m,md,22,k,t);
      if(t<V.over){const q=pop(t,V.B+.7,V.over-.05);if(q>0){const x=m.x+md[0]*m.s,y=m.y+md[1]*m.s;c.strokeStyle=I;c.lineWidth=6;c.beginPath();c.moveTo(x,y-26);c.lineTo(x+30,-165);c.stroke();tag(c,'MIDDLE OF THE PILE',150,-202,60,'#FFFFFF',I,q);}}}
    if(F===C.D&&(t<V.Q-.1||t>V.P-.1))dot(c,m,F!.mid[idx(F!,t)],17,pop(t,V.full+.2,V.over2+1.3),t);
    // small labels
    if(t<V.B){const k=pop(t,1.35,V.B-.1);if(k>0){const x=m.x+.86*m.s,b=Math.sin(t*9)*7;tag(c,'NO TABLE UNDER IT',m.x+.56*m.s,440,60,'#FFFFFF',I,k);c.strokeStyle='#FFFFFF';c.lineWidth=13*k;c.lineCap='round';c.lineJoin='round';const y1=m.y-.6*m.s+34+b;c.beginPath();c.moveTo(x,388);c.lineTo(x,y1);c.moveTo(x-26,y1+28);c.lineTo(x,y1);c.lineTo(x+26,y1+28);c.stroke();}
      const q=pop(t,2.0,V.B-.1);if(q>0)text(c,'?',cx+.05*m.s+20,cy-1.78*m.s+Math.sin(t*5)*8,110*q,I);}
    if(t>=V.C&&t<V.D){const i=idx(C.C,t);for(let j=0;j<5;j++){const b=C.C.f[i][4-j],k=pop(t,V.push[j]+.3);if(k>0){const s=C.CM[j]+' CM';if(j===0)tag(c,s,m.x+(b[0]+.22)*m.s,m.y-(5*H)*m.s-46,56,'#FFFFFF',I,k);else{c.save();c.translate(m.x+(b[0]+.5)*m.s+14,m.y+b[1]*m.s);c.scale(k,k);c.font='46px Anton';c.textAlign='left';c.textBaseline='alphabetic';c.lineJoin='round';c.strokeStyle='#FFFFFF';c.lineWidth=11;c.strokeText(s,0,17);c.fillStyle=I;c.fillText(s,0,17);c.restore();}}}}
    if(t>=V.C&&t<V.D)for(let j=0;j<5;j++)tag(c,(j===0?'TOP BOOK: ':j===4?'ALL 5: ':`TOP ${j+1}: `)+C.CM[j]+' CM',205,440,80,j%2?'#FFFFFF':YE,I,pop(t,V.push[j],j<4?V.push[j+1]-.02:V.push[4]+.75));
    if(t>=V.D&&t<V.full+.6){const g=t<V.full?growing(t).n:40;tag(c,g+' BOOKS',250,lerp(330,560,sm(V.D,V.D+.6,t)),84,g===40?OR:'#FFFFFF',g===40?CR:I,pop(t,V.D+.1,V.full+.6));}
    if(t>V.Q+.6&&t<V.P-.5){const u=(V.P-.5-t),q=Math.min(4,Math.ceil(u)),f=1-(u%1);tag(c,'SHE PUSHES IN '+q,205,470,76,YE,I,Math.min(1,pop(t,V.Q+.6))*(1+.1*Math.exp(-f*9)));}
    c.restore();
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();
    const w=cl((t-V.W)/(END-V.W-.035)),x=lerp(1420,-1420,w),swap=t>=V.W&&x<0;
    play(c,swap?t-END:t);
    words(c,t,swap);
    if(t>V.W&&w<1){c.save();c.translate(x,0);c.rotate(-.05);c.beginPath();c.rect(-690,-1100,1380,2200);sh(c,OR,14);c.fillStyle='#B8301A';c.fillRect(-690,-1100,130,2200);c.strokeStyle=CR;c.lineWidth=12;c.strokeRect(-490,-900,1110,1800);paws(c,60,-40,260,CR);c.restore();}
    c.restore();}}/>);
  yield* T(END,END,linear);
});
