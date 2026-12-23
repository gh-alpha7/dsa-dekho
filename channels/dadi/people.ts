// Dadi, Mithi, her friends and the rooftop things, shared by the channel. Only add here: a change alters reviewed episodes.
// Origin = ground under the figure, y goes up as negative. Hands are given in the figure's own units.
import {COL,cl,lerp} from '../kit';
type C2=CanvasRenderingContext2D;type V=[number,number];
export const SKIN='#D79A6B',SKIN2='#C6875A',HAIR='#2B1620',SILVER='#E4E1EA';
const hx=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const mc=(a:string,b:string,p:number)=>{const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],cl(p))).toString(16).padStart(2,'0')).join('');};
const dot=(c:C2,x:number,y:number,r:number,f:string)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill();};
const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill();};
export const ln=(c:C2,p:number[][],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();};
/** arm with a bent elbow; bend > 0 pushes the elbow outwards */
function arm(c:C2,sh:V,h:V,bend:number,w:number,sleeve:string,skin:string,bangle=false){
  const mx=(sh[0]+h[0])/2,my=(sh[1]+h[1])/2,dx=h[0]-sh[0],dy=h[1]-sh[1],d=Math.hypot(dx,dy)||1;
  const e:V=[mx-dy/d*bend,my+dx/d*bend];
  c.lineCap='round';c.lineJoin='round';c.strokeStyle=skin;c.lineWidth=w;c.beginPath();c.moveTo(sh[0],sh[1]);c.quadraticCurveTo(e[0],e[1],h[0],h[1]);c.stroke();
  c.strokeStyle=sleeve;c.lineWidth=w*1.45;c.beginPath();c.moveTo(sh[0],sh[1]);c.lineTo(lerp(sh[0],e[0],.55),lerp(sh[1],e[1],.55));c.stroke();
  if(bangle){const bx=lerp(e[0],h[0],.8),by=lerp(e[1],h[1],.8);const a=Math.atan2(h[1]-e[1],h[0]-e[0]);c.save();c.translate(bx,by);c.rotate(a);ln(c,[[0,-w*.62],[0,w*.62]],8,COL.yellow);c.restore();}
  dot(c,h[0],h[1],w*.72,skin);
}
const blink=(t:number,k:number)=>{const u=(t+k*1.37)%3.7;return u<.13?.12:1;};
function mouth(c:C2,x:number,y:number,talk:number,smile:number,w:number){
  if(talk>.12){c.fillStyle='#6A1524';c.beginPath();c.ellipse(x,y+2,w*(.62+.2*smile),w*.18+w*.72*talk,0,0,7);c.fill();oval(c,x,y+w*(.18+.45*talk),w*.36,w*.2*talk+1,COL.coral);}
  else{c.strokeStyle='#6A1524';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x-w,y-smile*2);c.quadraticCurveTo(x,y+smile*w*.95,x+w,y-smile*2);c.stroke();}
}
export type Girl={t:number,L:V,R:V,talk?:number,smile?:number,cross?:number,puff?:number,look?:V,frock?:string,trim?:string,bob?:boolean,run?:number,bendL?:number,bendR?:number,seed?:number,tilt?:number};
/** Mithi: two plaits, yellow ribbons, blue frock. bob:true draws a friend with short hair instead. About 355 units tall. */
export function girl(c:C2,x:number,y:number,s:number,o:Girl){
  const t=o.t,sm=o.smile??1,cr=o.cross??0,pf=o.puff??0,fr=o.frock??COL.blue,tr=o.trim??COL.yellow,k=o.seed??0,lk=o.look??[0,0],r=o.run;
  const br=Math.sin(t*2.6+k)*2.5,hop=r===undefined?0:-Math.abs(Math.sin(r))*20;
  c.save();c.translate(x,y+hop*s);c.scale(s,s);
  for(const d of [-1,1]){const f=r===undefined?0:Math.sin(r+(d>0?Math.PI:0));const fx=d*24+f*46,fy=r===undefined?-hop:-Math.max(0,f)*20;
    ln(c,[[d*24,-85],[d*24+f*24,-45],[fx,-12+fy]],22,SKIN);oval(c,fx+4*(lk[0]>=0?1:-1),-7+fy,23,12,HAIR);}
  const sw=Math.sin(t*2.1+k)*7+(r===undefined?0:Math.sin(r)*16),hy=-277+br;c.save();c.translate(0,-200);c.rotate(o.tilt??0);c.translate(0,200);
  if(!o.bob)for(const d of [-1,1]){const px=d*98+sw,py=-158+br+Math.abs(sw)*-.6;
    c.strokeStyle=HAIR;c.lineWidth=27;c.lineCap='round';c.beginPath();c.moveTo(d*58,hy-4);c.quadraticCurveTo(d*108,hy+30,px,py);c.stroke();
    for(let i=1;i<4;i++){const q=i/4,X=(1-q)*(1-q)*d*58+2*q*(1-q)*d*108+q*q*px,Y=(1-q)*(1-q)*(hy-4)+2*q*(1-q)*(hy+30)+q*q*py;ln(c,[[X-10,Y-5],[X+9,Y+5]],3,'#5A3546');}
    c.fillStyle=COL.yellow;for(const e of [-1,1]){c.beginPath();c.moveTo(px,py);c.lineTo(px+e*30,py-15);c.lineTo(px+e*28,py+17);c.closePath();c.fill();}dot(c,px,py,8,'#E0A800');ln(c,[[px,py+8],[px+sw*.4,py+26]],12,HAIR);}
  dot(c,0,hy-6,81,HAIR);if(o.bob){c.fillStyle=HAIR;c.beginPath();c.roundRect(-82,hy-10,164,82,28);c.fill();}
  c.restore();
  // frock
  c.fillStyle=fr;c.beginPath();c.moveTo(-36,-208);c.quadraticCurveTo(0,-198,36,-208);c.quadraticCurveTo(48,-150,92+sw*.4,-66);c.quadraticCurveTo(0,-44,-92+sw*.4,-66);c.quadraticCurveTo(-48,-150,-36,-208);c.fill();
  c.strokeStyle=tr;c.lineWidth=11;c.beginPath();c.moveTo(-86+sw*.4,-77);c.quadraticCurveTo(0,-56,86+sw*.4,-77);c.stroke();
  for(let i=0;i<5;i++)dot(c,-48+i*24+sw*.2,-108+Math.abs(i-2)*-3,5.5,COL.cream);
  c.strokeStyle=COL.cream;c.lineWidth=9;c.beginPath();c.moveTo(-30,-204);c.quadraticCurveTo(0,-180,30,-204);c.stroke();
  // head
  c.save();c.translate(0,-200);c.rotate(o.tilt??0);c.translate(0,200);
  dot(c,-70,hy+8,13,SKIN2);dot(c,70,hy+8,13,SKIN2);dot(c,0,hy,72,SKIN);
  if(pf>0)for(const d of [-1,1])oval(c,d*50,hy+28,30*pf,27*pf,SKIN);
  c.fillStyle=HAIR;c.beginPath();c.arc(0,hy-2,75,Math.PI*1.04,Math.PI*1.96);if(o.bob){c.quadraticCurveTo(40,hy-34,0,hy-32);c.quadraticCurveTo(-40,hy-34,-74,hy-12);}else{c.quadraticCurveTo(48,hy-40,0,hy-62);c.quadraticCurveTo(-48,hy-40,-74,hy-12);}c.fill();
  const b=blink(t,k+1);
  for(const d of [-1,1]){const ex=d*28+lk[0]*7,ey=hy+4+lk[1]*7;oval(c,ex,ey,10.5,13*b,HAIR);if(b>.5)dot(c,ex+3.5,ey-5,3.8,'#FFFFFF');
    ln(c,[[d*42+lk[0]*4,hy-21+lk[1]*4-(1-sm)*2],[d*17+lk[0]*4,hy-25+lk[1]*4+(1-sm)*7.5]],6,HAIR);
    c.globalAlpha=.3+.25*pf;oval(c,d*48,hy+27,15+6*pf,10+5*pf,COL.coral);c.globalAlpha=1;}
  oval(c,lk[0]*9,hy+17+lk[1]*4,5,4,SKIN2);mouth(c,lk[0]*8,hy+37+lk[1]*3,o.talk??0,sm,17-4*pf);c.restore();
  // arms: cross = 0..1 folds them
  const L:V=[lerp(o.L[0],34,cr),lerp(o.L[1],-142,cr)],R:V=[lerp(o.R[0],-34,cr),lerp(o.R[1],-160,cr)];
  arm(c,[-36,-190],L,lerp(o.bendL??14,46,cr),20,fr,SKIN);arm(c,[36,-190],R,lerp(o.bendR??-14,-46,cr),20,fr,SKIN);
  c.restore();
}
export type Old={t:number,L:V,R:V,talk?:number,look?:V,smile?:number,bendL?:number,bendR?:number,tilt?:number};
/** Dadi, sitting cross-legged: silver bun, round glasses, cream saree with a coral border, one bangle. About 420 units tall. */
export function dadi(c:C2,x:number,y:number,s:number,o:Old){
  const t=o.t,br=Math.sin(t*1.7)*3,lk=o.look??[0,0],hy=-338+br;const edge='#E9D3AA';
  c.save();c.translate(x,y);c.scale(s,s);
  oval(c,0,-40,182,48,COL.cream);c.strokeStyle=COL.coral;c.lineWidth=13;c.beginPath();c.ellipse(0,-40,172,39,0,.25,Math.PI-.25);c.stroke();
  c.strokeStyle=edge;c.lineWidth=6;c.beginPath();c.moveTo(-110,-52);c.quadraticCurveTo(-10,-8,96,-58);c.stroke();
  c.fillStyle=COL.coral;c.beginPath();c.roundRect(-84,-262+br,168,90,44);c.fill();
  c.fillStyle=COL.cream;c.beginPath();c.moveTo(-88,-215+br);c.quadraticCurveTo(-78,-272+br,-20,-272+br);c.quadraticCurveTo(62,-180,112,-104);c.quadraticCurveTo(150,-60,120,-40);c.lineTo(-124,-40);c.quadraticCurveTo(-120,-140,-88,-215+br);c.fill();
  c.strokeStyle=COL.coral;c.lineWidth=15;c.lineCap='round';c.beginPath();c.moveTo(-16,-270+br);c.quadraticCurveTo(58,-182,112,-102);c.stroke();
  c.strokeStyle=edge;c.lineWidth=5;for(const q of [0,1,2]){c.beginPath();c.moveTo(-60+q*16,-250+br);c.quadraticCurveTo(-30+q*30,-150,-40+q*46,-66);c.stroke();}
  c.save();c.translate(0,-262);c.rotate(o.tilt??0);c.translate(0,262);
  dot(c,-52,hy-58,38,SILVER);c.strokeStyle='#BDB8CB';c.lineWidth=5;c.beginPath();c.arc(-52,hy-58,22,.4,5);c.stroke();dot(c,-34,hy-46,7,COL.yellow);
  c.fillStyle=SKIN2;c.fillRect(-22,hy+50,44,40);dot(c,0,hy-4,79,SILVER);dot(c,-71,hy+10,13,SKIN2);dot(c,71,hy+10,13,SKIN2);dot(c,0,hy+2,72,SKIN);
  c.fillStyle=SILVER;c.beginPath();c.arc(0,hy-2,76,Math.PI*1.03,Math.PI*1.97);c.quadraticCurveTo(44,hy-52,6,hy-60);c.quadraticCurveTo(-46,hy-52,-76,hy-10);c.fill();
  c.strokeStyle='#BDB8CB';c.lineWidth=4;for(const d of [-1,1]){c.beginPath();c.moveTo(d*8,hy-66);c.quadraticCurveTo(d*44,hy-58,d*62,hy-30);c.stroke();}
  const b=blink(t,2);
  for(const d of [-1,1]){const gx=d*30+lk[0]*4,gy=hy+4+lk[1]*4;c.globalAlpha=.35;dot(c,gx,gy,25,'#FFFFFF');c.globalAlpha=1;
    oval(c,gx+lk[0]*7,gy+lk[1]*7,8.5,10*b,HAIR);if(b>.5)dot(c,gx+lk[0]*7+3,gy+lk[1]*7-4,3,'#FFFFFF');
    c.strokeStyle=COL.ink;c.lineWidth=6;c.beginPath();c.arc(gx,gy,26,0,7);c.stroke();ln(c,[[d*42+lk[0]*4,hy-34],[d*18+lk[0]*4,hy-36]],6,SILVER);
    ln(c,[[d*60,hy+22],[d*66,hy+30]],3.5,SKIN2);c.strokeStyle=SKIN2;c.lineWidth=4;c.beginPath();c.arc(d*30,hy+38,14,d>0?-.9:Math.PI-.5,d>0?.5:Math.PI+.9);c.stroke();
    c.globalAlpha=.28;oval(c,d*46,hy+34,14,9,COL.coral);c.globalAlpha=1;}
  ln(c,[[-4+lk[0]*4,hy+2],[4+lk[0]*4,hy+2]],6,COL.ink);oval(c,lk[0]*8,hy+20,7,6,SKIN2);mouth(c,lk[0]*7,hy+42,o.talk??0,o.smile??1,18);c.restore();
  arm(c,[-78,-228+br],o.L,o.bendL??34,25,COL.coral,SKIN,true);arm(c,[78,-228+br],o.R,o.bendR??-34,25,COL.coral,SKIN);
  c.restore();
}
/** Paper kite, centre x,y, half size r. tear 0..1 opens a rip */
export function kite(c:C2,x:number,y:number,r:number,rot:number,a:string,b:string,tear=0,t=0){
  c.save();c.translate(x,y);c.rotate(rot);
  const half=(d:number)=>{c.save();c.translate(d*tear*r*.16,tear*r*.05*(d+1));c.rotate(d*tear*.2);
    c.fillStyle=d<0?a:b;c.beginPath();c.moveTo(0,-r);const n=tear>0?7:1;for(let i=1;i<=n;i++)c.lineTo(tear>0&&i<n?(i%2?1:-1)*r*.07:0,-r+2*r*i/n);c.lineTo(d*r*.92,0);c.closePath();c.fill();
    c.strokeStyle='#6B3A22';c.lineWidth=r*.035;c.beginPath();c.moveTo(0,-r*.12);c.quadraticCurveTo(d*r*.5,-r*.45,d*r*.92,0);c.stroke();c.restore();};
  half(-1);half(1);if(!tear)ln(c,[[0,-r],[0,r]],r*.035,'#6B3A22');
  c.fillStyle=b;const w=Math.sin(t*7)*r*.08;c.beginPath();c.moveTo(0,r*.94);c.lineTo(-r*.2+w,r*1.3);c.lineTo(r*.2+w,r*1.3);c.closePath();c.fill();c.restore();
}
/** twisted thread along points */
export function thread(c:C2,p:number[][],w:number,col=COL.coral,dark='#B8301A'){
  ln(c,p,w,col);if(w<9)return;let acc=0;c.strokeStyle=dark;c.lineWidth=w*.17;c.lineCap='round';
  for(let i=1;i<p.length;i++){const dx=p[i][0]-p[i-1][0],dy=p[i][1]-p[i-1][1],d=Math.hypot(dx,dy);if(!d)continue;const ux=dx/d,uy=dy/d;
    for(let q=(w-acc%w)%w;q<d;q+=w){const X=p[i-1][0]+ux*q,Y=p[i-1][1]+uy*q,h=w*.36;c.beginPath();c.moveTo(X-ux*h*.8-uy*h,Y-uy*h*.8+ux*h);c.lineTo(X+ux*h*.8+uy*h,Y+uy*h*.8-ux*h);c.stroke();}acc+=d;}
}
/** frayed end at x,y; a = direction the thread points to */
export function fray(c:C2,x:number,y:number,a:number,w:number,t:number,col=COL.coral){c.save();c.translate(x,y);c.rotate(a);for(let i=-2;i<=2;i++){const s=Math.sin(t*5+i)*w*.12;c.strokeStyle=i%2?'#B8301A':col;c.lineWidth=w*.24;c.lineCap='round';c.beginPath();c.moveTo(-w*.3,i*w*.16);c.quadraticCurveTo(w*.7,i*w*.2,w*(1.7-Math.abs(i)*.2),i*w*.52+s);c.stroke();}c.restore();}
/** points of a hanging curve from a to b; sag in pixels */
export const hang=(a:number[],b:number[],sag:number,n=24,wob=0,t=0)=>Array.from({length:n+1},(_,i)=>{const q=i/n;return [lerp(a[0],b[0],q),lerp(a[1],b[1],q)+4*sag*q*(1-q)+Math.sin(q*Math.PI*3+t*60)*wob*Math.sin(q*Math.PI)];});
/** knot */
export function knot(c:C2,x:number,y:number,r:number,t:number){c.save();c.translate(x,y);c.rotate(Math.sin(t*2)*.05);
  thread(c,[[-r*.3,r*.3],[-r*1.05,r*1.25]],r*.4);thread(c,[[r*.3,r*.3],[r*1.1,r*1.15]],r*.4);dot(c,0,0,r,'#B8301A');
  for(let i=0;i<3;i++){c.save();c.rotate(-.7+i*.7);c.strokeStyle=i%2?'#FF7A5E':COL.coral;c.lineWidth=r*.42;c.beginPath();c.ellipse(0,0,r*.86,r*.36,0,0,7);c.stroke();c.restore();}c.restore();}
export function diya(c:C2,x:number,y:number,s:number,t:number,k=0){c.save();c.translate(x,y);c.scale(s,s);const f=1+Math.sin(t*9+k)*.08+Math.sin(t*23+k)*.05,l=Math.sin(t*3+k)*4;
  const g=c.createRadialGradient(0,-50,5,0,-50,190);g.addColorStop(0,'rgba(255,210,31,.55)');g.addColorStop(1,'rgba(255,210,31,0)');c.fillStyle=g;c.fillRect(-190,-240,380,380);
  for(const [m,col] of [[1,COL.coral],[.62,COL.yellow],[.3,COL.cream]] as [number,string][]){c.fillStyle=col;c.beginPath();c.moveTo(l,-22-78*f*m);c.quadraticCurveTo(30*m,-30,0,-12);c.quadraticCurveTo(-30*m,-30,l,-22-78*f*m);c.fill();}
  c.fillStyle='#A8431F';c.beginPath();c.moveTo(-58,-18);c.quadraticCurveTo(0,58,58,-18);c.quadraticCurveTo(0,2,-58,-18);c.fill();c.restore();}
