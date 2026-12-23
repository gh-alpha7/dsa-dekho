// Flour pictures on a black stone slab: white lines that draw themselves, with haldi yellow and kumkum red.
import {COL,cl,eo,lerp,rnd} from '../kit';
type C2=CanvasRenderingContext2D;
export const FL='#F6EFE2',SL='#1E1B28',HAL='#F7B52B',KUM='#E4472F',TAU=Math.PI*2;
export const dot=(c:C2,x:number,y:number,r:number,f:string)=>{if(r<=0)return;c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill();};
export const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fill();};
export function slab(c:C2,t:number){c.fillStyle=SL;c.fillRect(-700,-1100,1400,2200);const g=c.createRadialGradient(0,-120,80,0,-120,950);g.addColorStop(0,'rgba(120,100,130,.42)');g.addColorStop(1,'rgba(20,16,30,0)');c.fillStyle=g;c.fillRect(-700,-1100,1400,2200);
  for(let i=0;i<130;i++){c.globalAlpha=.10+.22*rnd(i,3);dot(c,rnd(i,1)*1160-580,rnd(i,2)*1940-970,1.5+rnd(i,4)*3,FL);}
  for(let i=0;i<22;i++){const u=(t*.05+rnd(i,6))%1;c.globalAlpha=.5*Math.sin(u*Math.PI);dot(c,rnd(i,7)*1100-550+Math.sin(t*.7+i)*30,lerp(700,-900,u),3+rnd(i,8)*3,HAL);}c.globalAlpha=1;}
/** a line of flour along the points, drawn up to the share u */
export function fline(c:C2,P:number[][],w:number,u:number,col=FL,puff=true){if(u<=0)return;const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=D[D.length-1]*Math.min(1,u);
  c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(P[0][0],P[0][1]);let e=P[0];
  for(let i=1;i<P.length;i++){if(D[i]<=L){c.lineTo(P[i][0],P[i][1]);e=P[i];}else{const k=(L-D[i-1])/((D[i]-D[i-1])||1);e=[lerp(P[i-1][0],P[i][0],k),lerp(P[i-1][1],P[i][1],k)];c.lineTo(e[0],e[1]);break;}}c.stroke();
  c.globalAlpha*=.6;for(let d=0,k=0;d<L;d+=w*1.3,k++){let i=1;while(i<D.length-1&&D[i]<d)i++;const q=(d-D[i-1])/((D[i]-D[i-1])||1),x=lerp(P[i-1][0],P[i][0],q),y=lerp(P[i-1][1],P[i][1],q);dot(c,x+(rnd(k,1)-.5)*w*2.6,y+(rnd(k,2)-.5)*w*2.6,w*.13*(1+rnd(k,3)),col);}c.globalAlpha/=.6;
  if(puff&&u<1)for(let i=0;i<7;i++)dot(c,e[0]+(rnd(i,9)-.5)*w*4,e[1]+(rnd(i,8)-.5)*w*4,w*.3,col);}
export const arcP=(x:number,y:number,a:number,b:number,s:number,e:number,n=26)=>Array.from({length:n+1},(_,i)=>{const g=lerp(s,e,i/n);return [x+Math.cos(g)*a,y+Math.sin(g)*b];});
export const ring=(c:C2,x:number,y:number,r:number,u:number,t:number,col=HAL)=>{if(u<=0)return;const g=c.createRadialGradient(x,y,r*.6,x,y,r*1.7);g.addColorStop(0,'rgba(247,181,43,.38)');g.addColorStop(1,'rgba(247,181,43,0)');c.save();c.globalAlpha*=Math.min(1,u);c.fillStyle=g;c.fillRect(x-r*2,y-r*2,r*4,r*4);c.restore();fline(c,arcP(x,y,r*(1+.02*Math.sin(t*4)),r*(1+.02*Math.sin(t*4)),-1.6,-1.6+TAU*Math.min(1,u)),14,1,col,false);};
/** the toy bird, looking left. o.body, o.head = how visible each part is */
export function bird(c:C2,x:number,y:number,s:number,o:{body?:number,head?:number,hx?:number,hy?:number,hr?:number,t?:number}={}){const b=o.body??1,h=o.head??1,A=c.globalAlpha;c.save();c.translate(x,y);c.scale(s,s);
  if(b>0){c.globalAlpha=A*b;c.strokeStyle=FL;c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(4,48);c.lineTo(4,86);c.stroke();c.fillStyle=HAL;c.beginPath();c.moveTo(38,-6);c.lineTo(128,-34);c.lineTo(120,18);c.lineTo(48,30);c.fill();oval(c,6,8,66,46,HAL,.12);c.strokeStyle=SL;c.lineWidth=6;c.beginPath();c.arc(20,2,28,.2,2.5);c.stroke();c.beginPath();c.arc(20,-6,16,.3,2.4);c.stroke();for(let i=0;i<4;i++)dot(c,-28+i*10,26+Math.sin(i)*4,4,KUM);c.strokeStyle=SL;c.lineWidth=4;c.beginPath();c.moveTo(84,-16);c.lineTo(118,-24);c.moveTo(86,4);c.lineTo(116,4);c.stroke();}
  if(h>0){c.globalAlpha=A*h;c.translate(-46+(o.hx??0),-44+(o.hy??0));c.rotate(o.hr??0);c.fillStyle=KUM;c.beginPath();c.moveTo(-30,-8);c.lineTo(-74,6);c.lineTo(-28,16);c.fill();dot(c,0,0,38,HAL);c.fillStyle=KUM;c.beginPath();c.moveTo(-8,-34);c.lineTo(2,-66);c.lineTo(12,-38);c.lineTo(28,-58);c.lineTo(24,-26);c.fill();dot(c,-12,-6,11,FL);dot(c,-14,-6,6,SL);}
  c.restore();c.globalAlpha=A;}
type M={beard?:boolean,bow?:boolean,point?:number,aim?:number,crown?:string,look?:number,seed?:number,t:number,col?:string,down?:number};
/** a figure in flour, feet at y, about 330 high, facing right */
export function man(c:C2,x:number,y:number,s:number,o:M){const t=o.t,br=Math.sin(t*1.8+(o.seed??0))*3,col=o.col??FL;c.save();c.translate(x,y);c.scale(s,s);c.lineCap=c.lineJoin='round';const L=(p:number[][],w:number,k:string)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();};
  const pt=o.point??0,am=o.aim??0;
  L([[-20,-100],[-28,-8]],30,col);L([[20,-100],[28,-8]],30,col);L([[-28,-6],[-6,-4]],16,col);L([[28,-6],[50,-4]],16,col);
  c.fillStyle=col;c.beginPath();c.moveTo(-44,-150);c.lineTo(44,-150);c.lineTo(56,-52);c.quadraticCurveTo(0,-34,-56,-52);c.closePath();c.fill();L([[-8,-146],[-14,-56]],5,SL);L([[14,-146],[24,-54]],5,SL);
  c.beginPath();c.moveTo(-46,-228+br);c.quadraticCurveTo(0,-246+br,46,-228+br);c.lineTo(38,-142);c.lineTo(-38,-142);c.closePath();c.fillStyle=col;c.fill();L([[-40,-146],[40,-146]],9,o.crown??KUM);L([[-36,-222+br],[30,-152]],6,SL);
  dot(c,0,-272+br,38,col);
  if(o.beard){c.fillStyle=col;c.beginPath();c.moveTo(-26,-262+br);c.quadraticCurveTo(4,-150+br+Math.sin(t*2)*4,38,-262+br);c.fill();L([[-4,-250+br],[6,-206+br]],4,SL);L([[12,-250+br],[12,-212+br]],4,SL);dot(c,-6,-318+br,17,col);L([[-18,-306+br],[8,-306+br]],6,KUM);L([[8,-298+br],[8,-284+br]],6,KUM);}
  else{c.fillStyle=o.crown??HAL;c.beginPath();c.moveTo(-34,-290+br);c.lineTo(-32,-322+br);c.lineTo(-14,-306+br);c.lineTo(2,-336+br);c.lineTo(18,-306+br);c.lineTo(34,-322+br);c.lineTo(36,-290+br);c.closePath();c.fill();}
  dot(c,14,-276+br,5,SL);if(!o.beard)L([[10,-256+br+(o.down?2:0)],[24,-258+br+(o.down?6:0)]],5,SL);
  if(am>0){const a=-.62;L([[-34,-214],[lerp(-30,-52,am),-196],[lerp(10,-4,am),-226]],20,col);L([[34,-214],[112,-262]],20,col);c.save();c.translate(112,-262);c.rotate(a);c.strokeStyle=HAL;c.lineWidth=11;c.beginPath();c.arc(-52,0,96,-1.05,1.05);c.stroke();L([[-4,-83],[lerp(-4,-122,am),0],[-4,83]],4,FL);L([[lerp(0,-122,am),0],[66,0]],7,KUM);c.restore();}
  else{const e=pt>0?[lerp(52,128,pt),lerp(-130,-262,pt)]:[52,-126+br];L([[34,-216+br],[(34+e[0])/2+12*(1-pt),(-216+e[1])/2+10],e],20,col);L([[-36,-216+br],[-56,-166],[-50,-122]],20,col);
    if(o.beard)L([[-50,-190],[-52,-2]],9,HAL);if(o.bow){c.strokeStyle=HAL;c.lineWidth=10;c.beginPath();c.arc(-6,-126,82,-.95,.95);c.stroke();L([[42,-193],[42,-59]],4,FL);}}
  c.restore();}
const TR:[number[][],number,number][]=[[[[270,430],[262,250],[285,80],[262,-90]],34,0],[[[276,120],[380,10],[420,-90]],20,.35],[[[262,-60],[170,-170],[20,-232]],18,.45],[[[262,-90],[290,-230]],18,.5],[[[272,190],[180,120],[150,60]],14,.4]];
/** the tree; u 0..1 draws it, blow 0..1 lets the wind take it */
export function tree(c:C2,t:number,u:number,blow=0){if(u<=0||blow>=1)return;c.save();const A=1-blow;c.globalAlpha=A;for(const [p,w,d] of TR)fline(c,p,w,(u-d*.6)/.45,FL);
  for(let i=0;i<64;i++){const a=rnd(i,1)*TAU,r=Math.sqrt(rnd(i,2)),cx=i%4===0?400:i%4===1?140:290,cy=i%4===0?-110:i%4===1?-190:-250,x=cx+Math.cos(a)*r*150,y=cy+Math.sin(a)*r*100,k=eo((u-.5-rnd(i,3)*.35)/.15);if(k<=0||(Math.abs(x)<120&&y<-215))continue;const b=blow*(1+rnd(i,4));c.save();c.translate(x+b*500,y+Math.sin(b*5+i)*60-b*60);c.rotate(a+Math.sin(t*1.6+i)*.15+b*5);oval(c,0,0,30*k,13*k,i%7===0?HAL:FL);c.strokeStyle=SL;c.lineWidth=3;c.beginPath();c.moveTo(-20*k,0);c.lineTo(20*k,0);c.stroke();c.restore();}
  c.restore();if(blow>0)dust(c,270,-60,blow,60,1);}
export function dust(c:C2,x:number,y:number,u:number,n:number,s:number,col=FL){if(u<=0||u>=1)return;const A=c.globalAlpha;for(let i=0;i<n;i++){const a=rnd(i,5)*TAU,r=(60+rnd(i,6)*330)*eo(u)*s;c.globalAlpha=A*(1-u)*.9;dot(c,x+Math.cos(a)*r+u*160*s,y+Math.sin(a)*r-u*40,(4+rnd(i,7)*11)*(1-u*.5)*s,i%5===0?HAL:col);}c.globalAlpha=A;}
export function flower(c:C2,x:number,y:number,r:number,a:number,k:number){c.save();c.translate(x,y);c.rotate(a);for(let i=0;i<8;i++){c.rotate(TAU/8);oval(c,r*.6,0,r*.5,r*.3,k%2?HAL:'#FF8A1F');}dot(c,0,0,r*.42,k%2?KUM:HAL);c.restore();}
void COL;void cl;
