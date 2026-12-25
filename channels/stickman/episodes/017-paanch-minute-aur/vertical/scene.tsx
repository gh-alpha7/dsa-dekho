import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {chappal,dandi,hand16,burst,shake,tag,zzz,dust} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end as number,D=Math.PI/180,TAU=Math.PI*2;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);},seg=(t:number,a:number,b:number)=>io((t-a)/(b-a)),raw=(t:number,a:number,b:number)=>cl((t-a)/(b-a));
const ol=(c:C2,f:string,w=10)=>{c.lineWidth=w*2;c.strokeStyle=COL.ink;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const hx=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mixc=(a:string,b:string,p:number)=>{const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],cl(p))).toString(16).padStart(2,'0')).join('');};
const three=(a:string,b:string,d:string,p:number)=>p<.45?mixc(a,b,p/.45):mixc(b,d,(p-.45)/.55);
// ---------- the one number: minutes since 7:00
const mins=(t:number)=>{const f=Math.max(0,Math.min(q.MINS.length-1,t*30)),i=Math.floor(f);return lerp(q.MINS[i],q.MINS[Math.min(i+1,q.MINS.length-1)],f-i);};
const C=[-40,-150],R=350,LEN=202,BED=455;
const ringing=(t:number)=>t<q.PUSH||(t>=q.TICKS[4]&&t<q.KICK)||t>=q.RING;
// tiny shiver on top of the exact angle; zero from 6.2 s until the man reaches for him
const wob=(t:number)=>{if(ringing(t))return Math.sin(t*TAU*15)*1.3;if(t>=q.TEN&&t<6.2){const u=t-q.TEN;return Math.sin(u*17)*9*Math.pow(1-u/.45,1.5);}if(t>q.GRIN&&t<q.GRAB)return Math.sin((t-q.GRIN)*TAU*4)*3*Math.sin(raw(t,q.GRIN,q.GRAB)*Math.PI);
  if(t>q.PUSH+.07&&t<1.1){const u=t-q.PUSH-.07;return Math.sin(u*45)*6*Math.exp(-u*7);}return 0;};
const angOf=(t:number)=>mins(t)*6+wob(t);
const on=(a:number,r:number)=>[C[0]+Math.sin(a*D)*r,C[1]-Math.cos(a*D)*r];
// ---------- sky, sun, town: all from the minutes
function sky(c:C2,t:number,d:number){
  const g=c.createLinearGradient(0,-960,0,330);g.addColorStop(0,three('#4A35A8','#2F8FF0','#FFA200',d));g.addColorStop(.6,three('#E0609F','#8FD3FF','#FFC928',d));g.addColorStop(1,three('#FFA98F','#D9F3FF','#FFEFA0',d));c.fillStyle=g;c.fillRect(-1500,-1700,3000,2300);
  if(d<.3){c.fillStyle='#FFFFFF';for(let i=0;i<26;i++){c.globalAlpha=(1-d/.3)*(.45+.4*Math.sin(t*TAU*.5+i));c.beginPath();c.arc(rnd(i)*1200-600,-930+rnd(i,3)*560,3+rnd(i,5)*4,0,7);c.fill();}c.globalAlpha=1;}
  const k=io(d),sx=lerp(452,418,k),sy=lerp(215,-500,k),r=lerp(82,112,k);
  const h=c.createRadialGradient(sx,sy,r*.6,sx,sy,r*4.2);h.addColorStop(0,'rgba(255,240,150,.85)');h.addColorStop(1,'rgba(255,220,90,0)');c.fillStyle=h;c.fillRect(sx-600,sy-600,1200,1200);
  c.save();c.translate(sx,sy);c.rotate(t*TAU/12);for(let i=0;i<12;i++){c.rotate(TAU/12);const l=(26+34*d)*(1+.18*Math.sin(t*TAU+i*2.1));c.beginPath();c.moveTo(-17,-r-22);c.lineTo(17,-r-22);c.lineTo(0,-r-24-l);c.closePath();ol(c,mixc('#FFD21F','#FF7A1E',d),6);}c.restore();
  c.beginPath();c.arc(sx,sy,r,0,7);ol(c,mixc('#FFB45E','#FFF07A',d),10);
  for(let i=0;i<4;i++){const w=1500,x=(((i*390+mins(t)*(13+i*2.2))%w)+w)%w-750,y=[-640,-420,-90,-790][i],s=[1,.8,.7,.8][i];c.save();c.translate(x+Math.sin(t*TAU/6+i)*8,y);c.scale(s,s);c.globalAlpha=.92;c.fillStyle=three('#FFC2C8','#FFFFFF','#FFF6CF',d);c.beginPath();c.arc(-62,0,42,0,7);c.arc(0,-24,58,0,7);c.arc(66,0,44,0,7);c.rect(-62,0,128,43);c.fill();c.restore();}c.globalAlpha=1;
  // town
  const f=three('#7A3F92','#5F8FC8','#E08A2C',d),f2=three('#5B2F80','#4476B4','#C96F1E',d);
  for(const [x,y,w,z] of [[-620,40,150,0],[-470,130,120,1],[-350,80,130,0],[-220,150,170,1],[-50,110,150,0],[100,160,130,1],[230,100,140,0],[370,170,120,1],[490,60,170,0]] as V[]){c.fillStyle=z?f2:f;c.fillRect(x,y,w,500);c.fillStyle=d<.25?'#FFE27A':'rgba(255,255,255,.28)';for(let r0=0;r0<3;r0++)for(let j=0;j<3;j++)if(rnd(x+j,r0)>.45)c.fillRect(x+20+j*38,y+26+r0*52,18,26);}
  c.fillStyle=f2;c.beginPath();c.roundRect(-600,-30,100,74,12);c.fill();
}
const SHIRT=[(c:C2)=>{c.beginPath();c.moveTo(-30,0);c.lineTo(30,0);c.lineTo(58,26);c.lineTo(40,46);c.lineTo(32,38);c.lineTo(32,98);c.lineTo(-32,98);c.lineTo(-32,38);c.lineTo(-40,46);c.lineTo(-58,26);c.closePath();ol(c,'#5B7BFF',7);},
  (c:C2)=>{c.beginPath();c.moveTo(-44,0);c.lineTo(44,0);c.lineTo(50,70);c.lineTo(8,70);c.lineTo(0,42);c.lineTo(-8,70);c.lineTo(-50,70);c.closePath();ol(c,'#FF8FD0',7);c.fillStyle='#FFFFFF';for(const [x,y] of [[-26,24],[22,18],[30,48],[-32,54]]){c.beginPath();c.arc(x,y,7,0,7);c.fill();}},
  (c:C2)=>{c.beginPath();c.rect(-46,0,92,96);ol(c,'#FFFFFF',7);c.fillStyle='#17B53A';c.fillRect(-46,64,92,10);c.fillRect(-46,80,92,7);},
  (c:C2)=>{c.beginPath();c.moveTo(-22,0);c.lineTo(6,0);c.lineTo(8,62);c.lineTo(40,72);c.lineTo(38,92);c.lineTo(-20,92);c.closePath();ol(c,COL.coral,7);}];
const lineY=(x:number)=>228+26*(1-Math.pow(x/560,2));
function roof(c:C2,t:number,d:number){
  c.beginPath();c.rect(-1500,300,3000,170);ol(c,three('#B8617F','#D98B6A','#E8A05A',d),9);c.strokeStyle='rgba(11,15,46,.28)';c.lineWidth=5;for(let r=0;r<4;r++){c.beginPath();c.moveTo(-1500,340+r*36);c.lineTo(1500,340+r*36);for(let x=-1500;x<1500;x+=110){c.moveTo(x+(r%2)*55,304+r*36);c.lineTo(x+(r%2)*55,340+r*36);}c.stroke();}
  c.fillStyle=three('#7E4A78','#B9795F','#F2BE73',d);c.fillRect(-1500,470,3000,1500);c.fillStyle=COL.ink;c.fillRect(-1500,464,3000,10);
  c.strokeStyle='rgba(11,15,46,.16)';c.lineWidth=6;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-1500,560+i*90);c.lineTo(1500,560+i*90);c.stroke();}
  c.strokeStyle=COL.ink;c.lineWidth=8;c.beginPath();for(let x=-700;x<=700;x+=50)c.lineTo(x,lineY(x));c.stroke();
  const m=mins(t);[[-470,30,0],[-290,62,1],[-120,94,3],[60,122,2],[220,150,1]].forEach(([x,at,k],i)=>{const z=back((m-at)/14);if(m<at)return;c.save();c.translate(x,lineY(x));c.rotate(Math.sin(t*TAU*.5+i)*.05);c.scale(z,z);SHIRT[k](c);c.fillStyle=COL.yellow;for(const s of[-1,1]){c.beginPath();c.rect(s*22-6,-14,12,26);ol(c,COL.yellow,4);}c.restore();});
}
// ---------- the clock
function clock(c:C2,t:number){
  const r=ringing(t),j=r?Math.sin(t*TAU*15):0;
  c.lineCap='round';for(const s of[-1,1])for(const [w,k] of [[56,COL.ink],[34,COL.yellow]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(C[0]+s*190,C[1]+270);c.lineTo(C[0]+s*280,C[1]+560);c.stroke();}
  // hammer and bells
  c.save();c.translate(C[0],C[1]-R+10);c.rotate(j*.42);c.beginPath();c.rect(-9,-76,18,74);ol(c,'#C9D2F0',7);c.beginPath();c.roundRect(-42,-104,84,38,12);ol(c,'#C9D2F0',8);c.restore();
  for(const s of[-1,1]){c.save();c.translate(C[0],C[1]);c.rotate(s*(33+(r?Math.sin(t*TAU*15+s)*2.4:0))*D);c.translate(0,-R-4);if(r)for(const g of[-1,1]){c.globalAlpha=.3;c.beginPath();c.arc(g*16,-20,92,Math.PI,0);c.closePath();c.fillStyle=COL.yellow;c.fill();}c.globalAlpha=1;
    c.beginPath();c.rect(-10,-30,20,40);ol(c,'#C9D2F0',7);c.beginPath();c.arc(0,-20,88,Math.PI,0);c.closePath();ol(c,COL.yellow,11);c.beginPath();c.arc(0,-112,13,0,7);ol(c,COL.coral,7);c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=10;c.beginPath();c.arc(0,-20,62,Math.PI*1.15,Math.PI*1.4);c.stroke();c.restore();
    if(r)for(let i=0;i<3;i++){const k=(t*3+i/3)%1;c.globalAlpha=1-k;c.strokeStyle=COL.cream;c.lineWidth=13;const x=C[0]+s*225,y=C[1]-R+20;c.beginPath();const a=s>0?-.55:Math.PI+.55;c.arc(x,y,105+k*110,a-.42,a+.42);c.stroke();c.globalAlpha=1;}}
  c.beginPath();c.arc(C[0],C[1],R,0,7);ol(c,COL.blue,12);c.beginPath();c.arc(C[0],C[1],R-34,0,7);ol(c,COL.cream,9);
  const m=mins(t);
  c.fillStyle=COL.ink;for(let i=0;i<60;i++){c.save();c.translate(C[0],C[1]);c.rotate(i*6*D);const b=i%5===0;c.fillRect(b?-5:-2.5,-R+42,b?10:5,b?22:14);c.restore();}
  c.textAlign='center';c.textBaseline='middle';
  for(let i=1;i<=12;i++){let h=0;for(const [a,n] of q.HOPS as V[])if(n===i){const u=t-a;if(u>=0&&u<.26)h=Math.max(h,Math.sin(u/.26*Math.PI));}
    const p=on(i*30,245+h*30);c.save();c.translate(p[0],p[1]+4);c.rotate(h*.35*(i%2?1:-1));c.scale(1+h*.35,1+h*.35);c.font='70px Anton';c.fillStyle=h>.1?COL.blue:COL.ink;c.fillText(String(i),0,0);c.restore();}
  // hour hand: an ordinary hand
  c.save();c.translate(C[0],C[1]);c.rotate((210+m*.5)*D);c.beginPath();c.moveTo(-13,26);c.lineTo(-10,-100);c.lineTo(-30,-100);c.lineTo(0,-156);c.lineTo(30,-100);c.lineTo(10,-100);c.lineTo(13,26);c.closePath();c.fillStyle=COL.ink;c.fill();c.restore();
}
function hero(c:C2,t:number){const a=angOf(t),v=Math.abs(mins(t+1/60)-mins(t-1/60))*6;
  if(v>5){const s=mins(t+1/60)>mins(t)?-1:1;for(let i=6;i>0;i--){c.globalAlpha=.13;c.fillStyle=COL.coral;c.beginPath();c.moveTo(C[0],C[1]);c.arc(C[0],C[1],LEN,(a-90)*D,(a-90+s*i*Math.min(14,v*.5))*D,s<0);c.closePath();c.fill();}c.globalAlpha=1;}
  let tg:V=[0,-300],lid=0,big=1.35,wd=44,fr:V|null=null;                 // tg: what he looks at, in the picture; fr: straight at us etc.
  if(t<q.PUSH){tg=[300,-380];big=1.75;}
  else if(t<1.0){fr=[Math.cos(t*30)*.7,Math.sin(t*30)*.7];big=1.5;}
  else if(t<1.12)tg=[0,-900];
  else if(t<q.TICKS[4]-.04){tg=[330,420];const n=q.TICKS.filter((x:number)=>t>x).length;lid=.48-.04*n;big=1.35+.05*n;}
  else if(t<q.KICK-.35){fr=[0,-.1];lid=.12;big=1.6;}
  else if(t<q.KICK){tg=[-500,-380];big=1.85;}
  else if(t<3.62){tg=[500,300];big=1.8;}
  else if(t<q.FALL){fr=[0,.1];big=2;}
  else if(t<q.TEN+.3){fr=[Math.cos(t*26)*.8,Math.sin(t*26)*.8];big=1.9;}
  else if(t<q.UP){tg=[350,350];lid=.35;}
  else if(t<q.GRAB){tg=[330,60];big=t>q.GRIN?2:1.6;}
  else if(t<q.BACK+.35){fr=[Math.cos(-t*26)*.8,Math.sin(-t*26)*.8];big=1.9;}
  else if(t<10.95){tg=[330,t<q.DROP?60:380];big=1.45;}
  else if(t<q.RING){fr=[0,0];lid=.5;big=1.75;}
  else if(t<q.ARM+.12){fr=[0,0];lid=.4*(1-seg(t,q.RING,q.RING+.15));big=1.75;}
  else tg=[300,-380],big=1.75;
  let lk=fr;if(!lk){const e=on(a,LEN-52),x=tg[0]-e[0],y=tg[1]-e[1],l=Math.hypot(x,y)||1,b=-a*D;lk=[(x*Math.cos(b)-y*Math.sin(b))/l,(x*Math.sin(b)+y*Math.cos(b))/l];}
  const bl=(t>1.02&&t<1.1)||(t>10.88&&t<10.95)?1:0;
  const f=on(a+180,34);dandi(c,f[0],f[1],a,{len:LEN+34,look:lk,lid:bl?.95:lid,big,wd});
  c.beginPath();c.arc(C[0],C[1],20,0,7);ol(c,COL.yellow,8);
  if(t>q.TEN&&t<6.5||t>q.BACK&&t<q.YAWN+.2){const e=on(a,LEN-30);for(let i=0;i<3;i++)star(c,e[0]+Math.cos(t*8+i*2.1)*95,e[1]+Math.sin(t*8+i*2.1)*22-42,17);}
}
function star(c:C2,x:number,y:number,r:number){c.beginPath();for(let i=0;i<10;i++){const a=i*.628-.3,k=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}c.closePath();ol(c,COL.yellow,5);}
// ---------- the sleeper
const tube=(c:C2,p:V[],w:number,col:string,u=1)=>{c.lineCap=c.lineJoin='round';for(const [x,k] of [[20,COL.ink],[0,col]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w+x;c.beginPath();for(let i=0;i<=24;i++){const v=i/24*u,n=1-v;c.lineTo(n*n*n*p[0][0]+3*n*n*v*p[1][0]+3*n*v*v*p[2][0]+v*v*v*p[3][0],n*n*n*p[0][1]+3*n*n*v*p[1][1]+3*n*v*v*p[2][1]+v*v*v*p[3][1]);}c.stroke();}};
const elbow=(c:C2,a:V,b:V,o:V,col:string)=>tube(c,[a,[lerp(a[0],o[0],.67),lerp(a[1],o[1],.67)],[lerp(b[0],o[0],.67),lerp(b[1],o[1],.67)],b],30,col);
const sitOf=(t:number)=>t<q.UP?0:t<q.DROP?back((t-q.UP)/.24):1-Math.pow(raw(t,q.DROP,q.WHUMP),1.8);
const hot=(t:number)=>cl((mins(t)-70)/110);
const skin=(t:number)=>mixc(COL.cream,'#FF6B4A',hot(t)*.85);
function face(c:C2,t:number,x:number,y:number,r:number,rot:number){
  const col=skin(t);c.save();c.translate(x,y);c.rotate(rot);c.scale(r/100,r/100);c.lineCap='round';c.lineJoin='round';
  // tuft of hair
  const up=t>=q.LATE&&t<q.GRAB+.3?back((t-q.LATE)/.16):0;for(const [w,k] of [[34,COL.cream],[20,COL.ink]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;for(let i=-1;i<2;i++){c.beginPath();c.moveTo(i*24,-84);c.quadraticCurveTo(i*(34+6*up)+8*(1-up),-122-up*26,i*lerp(46,34,up)+lerp(38,0,up),lerp(-128,-190,up)+Math.abs(i)*16);c.stroke();}}
  c.beginPath();c.arc(0,0,100,0,7);ol(c,col,11);
  if(hot(t)>.3){c.fillStyle='rgba(200,30,20,.35)';for(const s of[-1,1]){c.beginPath();c.ellipse(s*62,30,22,14,0,0,7);c.fill();}}
  c.strokeStyle=c.fillStyle=COL.ink;c.lineWidth=10;
  const beam=t>=q.BACK&&t<q.YAWN,yawn=t>=q.YAWN&&t<q.WHUMP,awake=t>=q.OPEN&&t<q.BACK+.0;
  if(awake){const sq=t<q.LATE?.72:0,b=t<q.LATE?25:t<q.LOOK?41*back((t-q.LATE)/.13)+2:36,sly=t>=q.GRIN?.42:sq,op=raw(t,q.OPEN,q.OPEN+.1);
    let l:V=t<q.LATE?[.35,-.7]:t<q.UP+.1?[-.55,-.6]:t<q.LOOK?[-.45+Math.sin((t-q.UP)*18)*.35,-.35]:t<q.GRAB?[-.72,-.45]:[Math.sin(angOf(t)*D)*.7,-Math.cos(angOf(t)*D)*.7];
    for(const s of[-1,1]){c.beginPath();c.ellipse(s*43,-14,b,Math.max(4,b*1.1*op),0,0,7);ol(c,'#FFFFFF',6);c.save();c.beginPath();c.ellipse(s*43,-14,b,Math.max(4,b*1.1*op),0,0,7);c.clip();c.fillStyle=COL.ink;c.beginPath();c.arc(s*43+l[0]*b*.55,-14+l[1]*b*.6,t<q.LOOK&&t>=q.LATE?11:15,0,7);c.fill();if(sly>0){c.fillStyle=col;c.fillRect(s*40-60,-14-b*1.2,120,b*2.4*sly*.8);c.fillStyle=COL.ink;c.fillRect(s*40-60,-14-b*1.2+b*2.4*sly*.8,120,9);}c.restore();}
    if(t>=q.GRIN){c.beginPath();for(const s of[-1,1]){c.moveTo(s*66,-72+Math.sin((t-q.GRIN)*TAU*4+s)*4);c.lineTo(s*20,-54);}c.stroke();}}
  else{c.beginPath();for(const s of[-1,1]){if(beam){c.moveTo(s*40-24,-8);c.quadraticCurveTo(s*40,-42,s*40+24,-8);}else{c.moveTo(s*40-24,-16);c.quadraticCurveTo(s*40,8,s*40+24,-16);}}c.stroke();}
  c.strokeStyle=c.fillStyle=COL.ink;c.lineWidth=10;const shake0=ringing(t)?Math.sin(t*TAU*10)*5:0;
  if(yawn){const k=Math.sin(raw(t,q.YAWN,q.WHUMP)*Math.PI*.86+.2);c.beginPath();c.ellipse(0,44,18+16*k,8+40*k,0,0,7);ol(c,'#5A1020',7);c.fillStyle=COL.coral;c.beginPath();c.ellipse(0,44+26*k,15*k,10*k,0,0,7);c.fill();}
  else if(beam||(t>=q.GRIN&&t<q.BACK)){const w=beam?52:lerp(20,50,eo((t-q.GRIN)/.3));c.beginPath();c.moveTo(-w,30);c.quadraticCurveTo(0,42,w,30-(beam?0:12));c.quadraticCurveTo(w*.6,82,0,82);c.quadraticCurveTo(-w*.6,82,-w,30);c.closePath();ol(c,'#FFFFFF',7);c.lineWidth=5;c.strokeStyle=COL.ink;c.beginPath();for(let i=-1;i<2;i++){c.moveTo(i*w*.42,36);c.lineTo(i*w*.4,78);}c.stroke();}
  else if(t>=q.LATE&&t<q.GRIN){c.beginPath();c.ellipse(0,60,t<q.LOOK?26:14,t<q.LOOK?32:14,0,0,7);c.fill();}
  else if(ringing(t)){c.beginPath();c.moveTo(-34,46);for(let i=1;i<=4;i++)c.lineTo(-34+i*17,46+(i%2?-12:0)+shake0*.6);c.stroke();}
  else{c.beginPath();c.arc(0,30,26,.35,Math.PI-.35);c.stroke();if(t<q.OPEN){const k=.5+.5*Math.sin(t*TAU*.5);c.beginPath();c.arc(30,40-k*4,12+22*k,0,7);c.lineWidth=5;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='rgba(190,235,255,.75)';c.fill();}}
  if(hot(t)>.55||(t>=q.LATE&&t<q.LOOK))for(let i=0;i<4;i++){const k=((t*.9+i*.27)%1),sx=[-94,-66,68,95][i],sy=[0,-84,-84,-10][i];c.globalAlpha=1-k*.7;c.beginPath();c.moveTo(sx,sy+k*70-15);c.quadraticCurveTo(sx+13,sy+k*70+8,sx,sy+k*70+12);c.quadraticCurveTo(sx-13,sy+k*70+8,sx,sy+k*70-15);ol(c,'#8FDCFF',4);c.globalAlpha=1;}
  c.restore();}
function thumb(c:C2,x:number,y:number,col:string,k=1){c.save();c.translate(x,y);c.scale(k,k);c.beginPath();c.roundRect(-20,-104,34,90,17);ol(c,col,10);c.beginPath();c.roundRect(-44,-44,88,84,26);ol(c,col,10);c.fillStyle=col;c.fillRect(-10,-52,14,30);c.strokeStyle=COL.ink;c.lineWidth=6;for(let i=0;i<3;i++){c.beginPath();c.moveTo(8,-20+i*20);c.lineTo(40,-20+i*20);c.stroke();}c.restore();}
const ball=(c:C2,p:V,col:string,r=31)=>{c.beginPath();c.arc(p[0],p[1],r,0,7);ol(c,col,10);};
function headAt(t:number):V{const s=sitOf(t),br=Math.sin(t*TAU*.5)*4*(1-s),j=ringing(t)?[Math.sin(t*TAU*13)*7,Math.cos(t*TAU*11)*5]:[0,0];return [lerp(362,345,s)+j[0]*(1-s),lerp(352,95,s)+br+j[1]*(1-s)-(t>q.UP&&t<q.GRAB?Math.abs(Math.sin((t-q.UP)*14))*10*(1-raw(t,q.LOOK-.1,q.LOOK+.1)):0)];}
function bed(c:C2,t:number){const j=ringing(t)?Math.abs(Math.sin(t*TAU*7))*9:0,w=t-q.WHUMP,sag=w>0&&w<.5?Math.sin(w*20)*16*Math.exp(-w*7):0,y=BED-j+sag;
  for(const x of[-455,455]){c.beginPath();c.roundRect(x-26,y-46,52,212,14);ol(c,'#C97B3A',10);c.beginPath();c.arc(x,y-54,24,0,7);ol(c,COL.coral,9);}
  c.beginPath();c.roundRect(-500,y,1000,46,16);ol(c,'#C97B3A',10);c.save();c.beginPath();c.roundRect(-440,y+4,880,38,8);c.clip();c.strokeStyle='#FFE9BF';c.lineWidth=9;for(let i=-20;i<24;i++){c.beginPath();c.moveTo(i*44,y);c.lineTo(i*44+44,y+46);c.moveTo(i*44+44,y);c.lineTo(i*44,y+46);c.stroke();}c.restore();
  // pillow
  c.beginPath();c.roundRect(258,y-66,214,74,34);ol(c,'#FFFFFF',10);return y;}
function sheet(c:C2,t:number,y:number){const s=cl(sitOf(t)),b=Math.sin(t*TAU*.5)*7*(1-s),rt=lerp(282,225,s),g=t>q.WHUMP?seg(t,q.WHUMP,q.WHUMP+.3):t<q.UP?1:0,rr=lerp(rt,282,g*(1-s)),j=ringing(t)?Math.sin(t*TAU*9)*6:0;
  const path=()=>{c.beginPath();c.moveTo(-438,y+6);c.quadraticCurveTo(-458,y-104+j,-388,y-112-j);c.quadraticCurveTo(-300,y-66,-190,y-88-b);c.quadraticCurveTo(-60,y-150-b*1.6+j,60,y-124-b);c.quadraticCurveTo(180,y-150-b-j,rr-22,y-104-b);c.quadraticCurveTo(rr+26,y-50,rr+4,y+6);c.lineTo(rr-24,y+62);for(let x=rr-24,i=0;x>-420;x-=66,i++)c.quadraticCurveTo(x-33,y+62+(i%2?16:-10)+Math.sin(t*TAU*.5+i)*3,Math.max(-424,x-66),y+58);c.closePath();};
  path();ol(c,'#17A79A',11);c.save();path();c.clip();c.strokeStyle='#FFF3DC';c.lineWidth=17;for(let i=0;i<9;i++){const x=-400+i*84;c.beginPath();c.moveTo(x,y-190);c.quadraticCurveTo(x+34,y-60,x+4,y+90);c.stroke();}c.restore();
  if(hot(t)>.4)for(let i=0;i<7;i++){const k=(t*.8+i/7)%1;c.globalAlpha=(1-k)*.75*cl((hot(t)-.4)*3);c.strokeStyle='#FFFFFF';c.lineWidth=11;c.lineCap='round';c.beginPath();const x=-390+i*98;for(let n=0;n<=8;n++)c.lineTo(x+Math.sin(n*.9+t*7)*12,y-130-k*110-n*9);c.stroke();c.globalAlpha=1;}}
// finger from the right (cover), foot from the left (kick)
function tapArm(c:C2,t:number){let k=0,fy=-300,x=0,rel=0;const s=t>6?t-END:t;
  if(s>=-.6&&s<1.05){k=s<0?eo((s+.6)/.5):1-seg(s,.78,1.04);if(k<=0)return;
    const a=angOf(t),e=on(a,LEN-52);if(s<.5){x=e[0]+34+lerp(70,0,seg(s,-.2,-.04));fy=e[1];}else if(s<.56){x=C[0]-40;fy=-292;}else{x=C[0]+10+Math.sin(cl((s-.56)/.22)*Math.PI)*8;fy=-310;rel=1;}
    const pat=rel?Math.abs(Math.sin(cl((s-.56)/.24)*TAU))*26:0,wx=x+165,wy=fy+34-pat;
    const w=[lerp(300,wx,k),lerp(420,wy,k)];tube(c,[[215,420],[lerp(220,360,k),lerp(420,200,k)],[lerp(300,500,k),lerp(420,-260,k)],w],40,skin(t));hand16(c,w[0],w[1],rel?-.15:0,-.62,{point:true});return;}
}
function kickLeg(c:C2,t:number){const a=2.7,b=3.75;if(t<a||t>b)return;const out=eo((t-a)/.22)*(1-seg(t,3.5,b)),u=t-q.KICK,w=t<3.05?0:t<q.KICK-.07?seg(t,3.02,3.15):1-raw(t,q.KICK-.07,q.KICK);
  const hit=t>=q.KICK-.07?1:0,feel=t<3.05&&t>2.85?Math.sin((t-2.85)*TAU*5)*34:0,tip=on(angOf(Math.max(q.KICK,Math.min(t,3.4))),LEN-52);
  let p:V=t<q.KICK-.07?[lerp(-250,-420,w),lerp(-330,-300,w)+feel]:[lerp(-420,tip[0]-56,1-w),lerp(-300,tip[1]+34,1-w)];if(u>.12)p=[lerp(p[0],-300,seg(u,.12,.3)),p[1]];void hit;
  const e=[lerp(-400,p[0],out),lerp(420,p[1],out)];tube(c,[[-395,410],[lerp(-400,-500,out),lerp(420,230,out)],[lerp(-400,-500,out),lerp(420,p[1]+60,out)],e],46,skin(t));
  c.save();c.translate(e[0],e[1]);c.rotate(-.12);c.beginPath();c.moveTo(-28,24);c.quadraticCurveTo(-26,-60,0,-118);c.quadraticCurveTo(34,-128,34,-60);c.quadraticCurveTo(18,-20,36,20);c.quadraticCurveTo(38,56,0,52);c.quadraticCurveTo(-26,50,-28,24);c.closePath();ol(c,skin(t),10);for(let i=0;i<4;i++){c.beginPath();c.arc(-2+i*12,-124+i*7,i===3?14:10,0,7);ol(c,skin(t),i===3?6:5);}c.restore();}
function sitter(c:C2,t:number,h:V,y:number){const s=cl(sitOf(t)),col=skin(t);if(s<.02)return;
  // body in a vest
  const n=[lerp(330,h[0],s),h[1]+90*s],hip=[285,y-20];c.beginPath();c.moveTo(n[0]-52,n[1]);c.lineTo(n[0]+52,n[1]);c.quadraticCurveTo(n[0]+70,(n[1]+hip[1])/2,hip[0]+90,hip[1]);c.lineTo(hip[0]-60,hip[1]);c.quadraticCurveTo(n[0]-76,(n[1]+hip[1])/2,n[0]-52,n[1]);c.closePath();ol(c,'#FFFFFF',11);c.strokeStyle='#5B7BFF';c.lineWidth=9;for(let i=1;i<5;i++){const v=i/5;c.beginPath();c.moveTo(lerp(n[0]-50,hip[0]-52,v),lerp(n[1],hip[1],v));c.lineTo(lerp(n[0]+52,hip[0]+80,v),lerp(n[1],hip[1],v));c.stroke();}
  void col;}
function arms(c:C2,t:number,h:V){const s=cl(sitOf(t));if(s<.25)return;const col=skin(t),L=[h[0]-58,h[1]+128],Rr=[h[0]+62,h[1]+128];let l:V,r:V;
  const rest=[[h[0]-110,h[1]+265],[h[0]+110,h[1]+265]],hd=[[h[0]-82,h[1]-78],[h[0]+82,h[1]-78]],k=1-seg(t,q.LOOK-.05,q.LOOK+.2);
  l=[lerp(rest[0][0],hd[0][0],k),lerp(rest[0][1],hd[0][1],k)];r=[lerp(rest[1][0],hd[1][0],k),lerp(rest[1][1],hd[1][1],k)];
  if(t>=q.GRAB-.18&&t<q.BACK+.25){const g=on(angOf(t),128),z=seg(t,q.GRAB-.18,q.GRAB)*(1-seg(t,q.BACK+.02,q.BACK+.25));l=[lerp(rest[0][0],g[0],z),lerp(rest[0][1],g[1],z)];}
  if(t>=q.BACK&&t<q.YAWN+.1){const z=back((t-q.BACK-.06)/.2)*(1-seg(t,q.YAWN,q.YAWN+.1));elbow(c,Rr,[h[0]+108,lerp(rest[1][1],h[1]+160,cl(z))],[h[0]+150,h[1]+270],col);elbow(c,L,l,[h[0]-170,h[1]+190],col);ball(c,l,col);thumb(c,h[0]+108,lerp(rest[1][1],h[1]+150,cl(z)),col,1.05);return;}
  if(t>=q.YAWN){const z=eo((t-q.YAWN)/.22);l=[lerp(rest[0][0],h[0]-150,z),lerp(rest[0][1],h[1]-130,z)];r=[lerp(rest[1][0],h[0]+130,z),lerp(rest[1][1],h[1]-140,z)];}
  const up=t>=q.YAWN||t<q.LOOK;elbow(c,L,l,up?[h[0]-190,h[1]+60]:[h[0]-160,h[1]+210],col);elbow(c,Rr,r,up?[h[0]+180,h[1]+60]:[h[0]+160,h[1]+210],col);ball(c,l,col);ball(c,r,col);}
// ---------- camera: [time, zoom, x, y]
const CAM:V[]=[[0,1,0,0],[.62,1,0,0],[1.0,1.42,-30,-255],[2.2,1.5,-30,-265],[2.32,1,0,0],[3.14,1,0,0],[3.27,1.12,-30,-120],[3.45,1.5,0,-300],[3.95,1.58,20,-300],[4.12,1,0,0],[5.75,1,0,0],[6.0,1.03,0,0],[6.24,1.7,290,230],[6.68,1.8,290,230],[6.84,1.06,20,-10],[7.2,1.1,30,-30],[7.32,1.26,85,-90],[7.88,1.3,85,-90],[8.02,1,0,0],[9.5,1,0,0],[9.62,1.07,45,-20],[10.05,1.08,45,-20],[10.2,1.18,60,0],[10.6,1.18,60,0],[10.76,1,0,0],[10.86,1,0,0],[10.98,1.5,-40,-280],[11.24,1.54,-40,-280],[11.36,1,0,0],[12,1,0,0]];
const cam=(t:number)=>{let i=1;while(i<CAM.length-1&&t>CAM[i][0])i++;const a=CAM[i-1],b=CAM[i],k=seg(t,a[0],b[0]);return [1,2,3].map(n=>lerp(a[n],b[n],k));};
function draw(c:C2,t:number){
  const d=cl(mins(t)/180),[z,x,y]=cam(t),[sx,sy]=shake(t,[q.PUSH,q.KICK,q.LATE,q.WHUMP],20),r=ringing(t)?5*seg(Math.min(t,END-t),.04,.3):0;
  c.save();c.translate(sx+Math.sin(t*TAU*14)*r,sy+Math.cos(t*TAU*12)*r);c.scale(z,z);c.translate(-x,-y);
  sky(c,t,d);roof(c,t,d);clock(c,t);hero(c,t);
  const u=t-q.KICK;if(u<0||u>.2)kickLeg(c,t);
  for(const [x,y,o] of [[60,668,1.25],[190,690,1.75]]){c.save();c.translate(x,y);c.rotate(o);c.scale(.8,.8);chappal(c);c.restore();}
  const by=bed(c,t),h=headAt(t),s=sitOf(t);
  dust(c,350,BED,t-q.WHUMP,.9);sitter(c,t,h,by);tapArm(c,t);sheet(c,t,by);
  face(c,t,h[0],h[1],lerp(98,104,cl(s)),lerp(.22,0,cl(s))+(t>q.YAWN&&t<q.WHUMP?-.2*Math.sin(raw(t,q.YAWN,q.WHUMP)*Math.PI):0));arms(c,t,h);
  if(u>=0&&u<=.2)kickLeg(c,t);
  const e=on(0,LEN-52);burst(c,e[0]-24,e[1],u,185);burst(c,e[0]+30,e[1],t-q.PUSH,130,COL.cream);
  if((t>.95&&t<2.2)||(t>10.95&&t<q.RING)||(t>5.8&&t<6.2))zzz(c,430,270,t,1.1);
  if(t>=q.LATE&&t<q.UP+.35){const k=back((t-q.LATE)/.14);c.save();c.translate(h[0]+10,h[1]-285);c.scale(k,k);c.rotate(-.2);c.font='190px Anton';c.textAlign='center';c.textBaseline='middle';c.lineWidth=26;c.lineJoin='round';c.strokeStyle=COL.ink;c.strokeText('!',0,0);c.fillStyle='#FFFFFF';c.fillText('!',0,0);c.restore();}
  c.restore();
  if(t>q.GRAB&&t<q.BACK||t>4.3&&t<5.6){const a=t<6?Math.sin(raw(t,4.3,5.6)*Math.PI):Math.sin(raw(t,q.GRAB,q.BACK)*Math.PI);c.strokeStyle='#FFFFFF';c.lineCap='round';c.lineWidth=8;c.globalAlpha=.6*a;for(let i=0;i<20;i++){const an=i*.314+rnd(i,Math.floor(t*30))*.25,R0=lerp(620,900,rnd(i,2+Math.floor(t*30)));c.beginPath();c.moveTo(-40+Math.cos(an)*R0,-150+Math.sin(an)*R0);c.lineTo(-40+Math.cos(an)*(R0+210),-150+Math.sin(an)*(R0+210));c.stroke();}c.globalAlpha=1;}
  const k=t>6?back((t-q.RING-.05)/.22):1-seg(t,.92,1.02);if((t>q.RING+.05||t<1.02)&&k>.02)tag(c,'5 MINUTE AUR',0,-696,104,COL.ink,COL.yellow,-2,k);
}
export default makeScene2D(function*(view){const t=createSignal(0);view.fill(COL.blue);view.add(<Draw fn={c=>draw(c,Math.min(t(),END))}/>);yield* t(END,END,linear);});
