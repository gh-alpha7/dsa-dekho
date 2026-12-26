// Stickman rig and fight moves shared by the channel. Only add here: changing a move changes reviewed episodes.
// Angles in degrees: 0 = straight down, + = forward (the way the figure faces), 180 = up.
// Pose: [lean, head, armF upper, armF fore, armB upper, armB fore, legF thigh, legF shin, legB thigh, legB shin]
import {COL,cl,eo,lerp} from '../kit';
type C2=CanvasRenderingContext2D;
export type Pose=number[];
export const P:Record<string,Pose>={
  stand:[0,0,14,24,-14,-6,9,4,-9,-10],
  proud:[-6,-4,48,168,-48,-168,16,6,-16,-18],
  guard:[9,4,42,128,20,118,32,-4,-20,-42],
  wind:[-16,2,-62,42,58,120,14,-26,-24,-34],
  punch:[27,8,92,92,-46,40,52,2,-40,-48],
  upWind:[34,14,-28,62,40,110,72,-24,20,-64],
  upper:[-14,-22,176,180,-34,-10,8,-6,-14,-30],
  kickWind:[-6,4,46,120,-50,10,84,-20,-8,-14],
  kick:[-44,-6,30,70,-78,-60,97,97,-6,-12],
  duck:[58,10,128,196,120,190,92,-58,48,-78],
  dive:[74,-30,96,92,84,96,-8,-24,-30,-44],
  flung:[-34,-20,120,150,-120,-150,58,20,-48,-10],
  tremble:[-8,6,52,164,44,160,18,-14,2,-16],
  limp:[44,48,6,2,2,-4,34,-26,16,-34],
  lie:[0,0,16,26,-10,-4,5,2,-5,-4],
  laugh:[-20,-24,30,112,-30,-118,14,4,-14,-14],
  smash:[-18,-6,168,205,40,96,24,2,-26,-34],
  droop:[20,34,8,4,-2,-6,10,-6,-8,-20],
};
export const mix=(a:Pose,b:Pose,p:number)=>a.map((v,i)=>lerp(v,b[i],p));
/** pose keyframes: [[time,pose],...], eased */
export const keys=(t:number,k:[number,Pose][])=>{if(t<=k[0][0])return k[0][1];
  for(let i=1;i<k.length;i++)if(t<k[i][0])return mix(k[i-1][1],k[i][1],eo((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1];};
export const HOLD=.1; // frozen frames at contact
/** a blow. u = seconds from contact. wind-up, contact, frozen frames, recoil */
const blow=(u:number,w:Pose,h:Pose)=>keys(u,[[-.44,P.guard],[-.17,w],[-.07,w],[0,h],[HOLD+.1,h],[.42,P.guard]]);
export const punch=(u:number)=>blow(u,P.wind,P.punch);
export const kick=(u:number)=>blow(u,P.kickWind,P.kick);
export const uppercut=(u:number)=>blow(u,P.upWind,P.upper);
export const duck=(u:number)=>keys(u,[[-.42,P.guard],[-.24,P.duck],[.34,P.duck],[.6,P.guard]]);
export const run=(ph:number):Pose=>{const s=Math.sin(ph),k=Math.cos(ph);
  return [18,6,-46*s+10,-46*s+90,46*s+10,46*s+90,48*s+8,48*s-26-26*k,-48*s+8,-48*s-26+26*k];};
/** thrown away after a hit. u = seconds from contact, gives offset and spin */
export const fly=(u:number,dir:number,v=1500,up=900)=>{const k=Math.max(0,u-HOLD);return {x:dir*v*k,air:Math.max(0,up*k-1500*k*k)+8,rot:-dir*k*11};};

export type Look={kind:'hero'|'goon',t:number,num?:number,face?:'fierce'|'happy'|'scared'|'limp'|'sleep'|'laugh'|'what'|'dizzy',power?:number,speed?:number,rot?:number,air?:number,cape?:boolean};
const D=Math.PI/180;
/** x = hip, g = ground line. Feet (or whatever is lowest) always touch the ground, plus `air`. Returns head and fist positions. */
export function fighter(c:C2,x:number,g:number,s:number,dir:number,p:Pose,o:Look){
  const hero=o.kind==='hero',m=hero?(o.power??1):.25;
  const v=(a:number,l:number)=>[Math.sin(a*D)*l,Math.cos(a*D)*l],add=(a:number[],b:number[])=>[a[0]+b[0],a[1]+b[1]];
  const hip=[0,0],up=(l:number)=>[Math.sin(p[0]*D)*l,-Math.cos(p[0]*D)*l];
  const sh=up(118),nk=up(140),hd=add(nk,[Math.sin((p[0]+p[1])*D)*44,-Math.cos((p[0]+p[1])*D)*44]);
  const eF=add(sh,v(p[2],74)),fF=add(eF,v(p[3],74)),eB=add(sh,v(p[4],74)),fB=add(eB,v(p[5],74));
  const kF=add(hip,v(p[6],94)),tF=add(kF,v(p[7],94)),kB=add(hip,v(p[8],94)),tB=add(kB,v(p[9],94));
  const r=o.rot??0,rt=(q:number[])=>{const X=q[0]*dir,cx=0,cy=-60;return [cx+X*Math.cos(r)-(q[1]-cy)*Math.sin(r),cy+X*Math.sin(r)+(q[1]-cy)*Math.cos(r)];};
  const low=Math.max(...[tF,tB,kF,kB,hip,fF,fB,eF,eB].map(q=>rt(q)[1]+13),rt(hd)[1]+46);
  const oy=g-low*s-(o.air??0);
  const body=hero?COL.cream:COL.ink,edge=hero?COL.ink:COL.cream,E=hero?12:9;
  c.save();c.translate(x,oy);c.scale(s,s);c.translate(0,-60);c.rotate(r);c.translate(0,60);c.scale(dir,1);c.lineCap='round';c.lineJoin='round';
  if(hero&&o.cape!==false){const w=(o.speed??0),q=(k:number)=>Math.sin(o.t*9+k*1.7)*(6+k*5)*(.3+m*.7);
    c.beginPath();c.moveTo(sh[0]+8,sh[1]-10);const L=lerp(118,190,m),b=lerp(18,84+w*90,m);
    c.quadraticCurveTo(sh[0]-b*.7,sh[1]+30,sh[0]-b-30+q(1),sh[1]+L+q(2)-w*60);c.lineTo(sh[0]-b*.2+q(2),sh[1]+L+14-w*30);c.quadraticCurveTo(sh[0]-10,sh[1]+60,sh[0]-6,sh[1]+4);c.closePath();
    c.lineWidth=E*1.4;c.strokeStyle=edge;c.stroke();c.fillStyle=COL.yellow;c.fill();}
  const limb=(a:number[],b:number[],d:number[],w:number)=>{c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineWidth=w;c.stroke();};
  const dot=(q:number[],rr:number)=>{c.beginPath();c.arc(q[0],q[1],rr,0,7);c.fill();};
  const aw=22+8*m,lw=24+6*m;
  const mid=(a:number[],b:number[])=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const px=Math.cos(p[0]*D),py=Math.sin(p[0]*D),W=13+34*m,w2=13+9*m; // torso widths
  const torso=()=>{c.beginPath();c.moveTo(sh[0]-W*px,sh[1]-W*py);c.lineTo(sh[0]+W*px,sh[1]+W*py);c.lineTo(hip[0]+w2*px,hip[1]+w2*py);c.lineTo(hip[0]-w2*px,hip[1]-w2*py);c.closePath();};
  for(const pass of[0,1]){const x2=pass?0:E*2;c.strokeStyle=c.fillStyle=pass?body:edge;
    limb(sh,eB,fB,aw+x2);dot(fB,15+7*m+x2/2);if(m>.3)dot(mid(sh,eB),19*m+x2/2+4);
    limb(hip,kB,tB,lw+x2);limb(hip,kF,tF,lw+x2);
    limb(tB,tB,[tB[0]+20,tB[1]],lw+x2);limb(tF,tF,[tF[0]+20,tF[1]],lw+x2);
    torso();c.lineWidth=14+x2;c.stroke();c.fill();limb(sh,sh,nk,18+x2);dot(hd,46+x2/2);
  }
  if(hero){c.strokeStyle=COL.coral;c.lineWidth=20;c.beginPath();c.moveTo(-(w2+7)*px,-(w2+7)*py-6);c.lineTo((w2+7)*px,(w2+7)*py-6);c.stroke();}
  // front arm over the body
  for(const pass of[0,1]){const x2=pass?0:E*2;c.strokeStyle=c.fillStyle=pass?body:edge;if(!pass){c.save();}
    limb(sh,eF,fF,aw+x2);dot(fF,16+8*m+x2/2);if(m>.3)dot(mid(sh,eF),19*m+x2/2+4);if(!pass)c.restore();}
  if(!hero){const q=mid(sh,hip);c.save();c.translate(q[0],q[1]-6);c.scale(dir,1);c.rotate(-r);c.fillStyle=COL.cream;c.beginPath();c.arc(0,0,37,0,7);c.fill();
    c.fillStyle=COL.ink;c.font='54px Anton';c.textAlign='center';c.textBaseline='middle';c.fillText(''+(o.num??''),0,3);c.restore();}
  // face
  const f=o.face??(hero?'fierce':'happy');c.save();c.translate(hd[0],hd[1]);c.rotate((p[0]+p[1])*D);
  if(!hero){c.fillStyle=COL.coral;c.beginPath();c.rect(-44,-20,90,27);c.fill();c.beginPath();c.moveTo(-42,-8);c.lineTo(-74,-22);c.lineTo(-70,8);c.closePath();c.fill();}
  const ink=hero?COL.ink:COL.cream;c.strokeStyle=c.fillStyle=ink;c.lineWidth=6;
  const shut=f==='sleep'||f==='limp'||f==='laugh';
  for(const ex of[2,28]){
    if(f==='dizzy'){c.lineWidth=5;c.beginPath();c.moveTo(ex-7,-14);c.lineTo(ex+7,0);c.moveTo(ex+7,-14);c.lineTo(ex-7,0);c.stroke();c.lineWidth=6;}
    else if(shut){c.beginPath();if(f==='laugh')c.arc(ex,-3,8,Math.PI,0);else c.arc(ex,-9,8,0,Math.PI);c.stroke();}
    else{c.beginPath();c.arc(ex,-6,f==='scared'||f==='what'?9:6.5,0,7);c.fill();}
    if(f==='fierce'){c.beginPath();c.moveTo(ex-10,-22);c.lineTo(ex+9,-15+(ex<10?0:-6));c.stroke();}
  }
  if(hero){ // moustache droops as the power goes
    c.lineWidth=16;const d=lerp(26,-10,m);c.beginPath();c.moveTo(16,12);c.quadraticCurveTo(-2,14,-12,14+d*.8);c.moveTo(16,12);c.quadraticCurveTo(34,14,43,14+d*.8);c.stroke();
    if(f==='limp'||f==='sleep'){c.lineWidth=5;c.beginPath();c.arc(17,29,5,0,7);c.stroke();}
  }else{c.lineWidth=6;c.beginPath();
    if(f==='laugh'){c.arc(16,14,15,0,Math.PI);c.closePath();c.fill();}
    else if(f==='what'||f==='sleep'){c.arc(18,24,6,0,7);c.stroke();}
    else if(f==='scared'){c.moveTo(2,25);c.lineTo(9,19);c.lineTo(16,25);c.lineTo(23,19);c.lineTo(30,25);c.stroke();}
    else if(f==='dizzy'){c.arc(16,26,9,0,7);c.fill();}
    else{c.arc(16,12,13,.3,Math.PI-.3);c.stroke();}}
  c.restore();c.restore();
  const w=(q:number[])=>{const a=rt(q);return [x+a[0]*s,oy+a[1]*s];};
  return {head:w(hd),fist:w(fF),foot:w(tF)};
}
/** star burst with frozen flash. u = seconds from contact */
export function burst(c:C2,x:number,y:number,u:number,size=170,col=COL.yellow){
  if(u<0||u>.34)return;const k=u<HOLD?1:1-(u-HOLD)/.24,n=10;c.save();c.translate(x,y);
  for(const [q,f] of [[1.18,COL.ink],[1,u<.035?'#FFFFFF':col],[.5,COL.cream]] as [number,string][]){c.fillStyle=f;c.beginPath();
    for(let i=0;i<n*2;i++){const a=i*Math.PI/n+.2,r=size*q*(i%2?.5:1)*(.55+.45*k)*(i%4?1:1.2);c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.globalAlpha=k<.3?k/.3:1;c.fill();}
  c.strokeStyle=COL.cream;c.lineWidth=9*k;c.lineCap='round';for(let i=0;i<8;i++){const a=i*.785+.4,r=size*(1.1+u*3.4);c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(a)*(r+50*k),Math.sin(a)*(r+50*k));c.stroke();}
  c.restore();
}
/** screen shake for a list of hit times */
export const shake=(t:number,hits:number[],amp=20)=>{let x=0,y=0;for(const h of hits){const u=t-h;if(u>=0&&u<.32){const k=amp*Math.pow(1-u/.32,2);x+=Math.sin(u*95)*k;y+=Math.cos(u*78)*k;}}return [x,y];};
/** word on a coloured slab, drawn on the canvas */
export function tag(c:C2,txt:string,x:number,y:number,size:number,fill:string,ink:string,rot=0,k=1){
  if(k<=0)return;c.save();c.translate(x,y);c.rotate(rot*D);c.scale(k,k);c.font=`${size}px Anton`;c.textAlign='center';c.textBaseline='middle';
  const w=c.measureText(txt).width+size*.5,h=size*1.36;c.fillStyle=fill;c.fillRect(-w/2,-h/2,w,h);c.fillStyle=ink;c.fillText(txt,0,size*.05);c.restore();
}
/** z z z rising from a sleeper */
export function zzz(c:C2,x:number,y:number,t:number,s=1,ph=0){c.save();c.fillStyle=COL.cream;c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<3;i++){const k=((t*.45+i/3+ph)%1+1)%1;c.globalAlpha=Math.min(1,k*5)*cl((1-k)*3);c.font=`${(30+44*k)*s}px Anton`;c.fillText('Z',x+(k*62+Math.sin(k*7)*10)*s,y-k*150*s);}c.restore();}

// ---- added with 002: a rig for any costume, and Captain Jugaad's things
export const Q:Record<string,Pose>={
  shield:[-10,-4,128,150,60,140,34,-6,-26,-40],
  brace:[-12,4,78,100,58,96,36,-6,-28,-36],
  overhead:[-10,-10,150,178,120,168,22,0,-22,-30],
  slam:[24,8,112,118,96,112,44,-8,-30,-44],
  ram:[64,20,-30,-20,-40,-30,40,-20,-34,-60],
  point:[4,0,86,90,-16,-10,12,2,-10,-12],
  hold:[-8,-14,160,176,-46,40,14,2,-14,-16],
  throwIt:[26,6,96,84,-60,-20,48,2,-36,-50],
};
export type Skin={body:string,edge:string,E?:number,m?:number,rot?:number,air?:number,face?:'grin'|'fierce'|'scared'|'dizzy'|'what'|'laugh'|'shut',ink?:string,
  behind?:(c:C2,neck:number[])=>void,vest?:(c:C2)=>void,hat?:(c:C2)=>void,held?:(c:C2)=>void,heldA?:number};
/** Like fighter, but the costume comes in as drawing functions. held is drawn in the front hand: up = -y, heldA degrees tilts it forward. */
export function figure(c:C2,x:number,g:number,s:number,dir:number,p:Pose,o:Skin){
  const m=o.m??.4,E=o.E??11,v=(a:number,l:number)=>[Math.sin(a*D)*l,Math.cos(a*D)*l],add=(a:number[],b:number[])=>[a[0]+b[0],a[1]+b[1]];
  const hip=[0,0],up=(l:number)=>[Math.sin(p[0]*D)*l,-Math.cos(p[0]*D)*l],sh=up(118),nk=up(140),ha=(p[0]+p[1])*D,hd=add(nk,[Math.sin(ha)*44,-Math.cos(ha)*44]);
  const eF=add(sh,v(p[2],74)),fF=add(eF,v(p[3],74)),eB=add(sh,v(p[4],74)),fB=add(eB,v(p[5],74)),kF=v(p[6],94),tF=add(kF,v(p[7],94)),kB=v(p[8],94),tB=add(kB,v(p[9],94));
  const r=o.rot??0,rt=(q:number[])=>{const X=q[0]*dir;return [X*Math.cos(r)-(q[1]+60)*Math.sin(r),-60+X*Math.sin(r)+(q[1]+60)*Math.cos(r)];};
  const low=Math.max(...[tF,tB,kF,kB,hip,fF,fB,eF,eB].map(q=>rt(q)[1]+13),rt(hd)[1]+46),oy=g-low*s-(o.air??0);
  c.save();c.translate(x,oy);c.scale(s,s);c.translate(0,-60);c.rotate(r);c.translate(0,60);c.scale(dir,1);c.lineCap='round';c.lineJoin='round';
  if(o.behind)o.behind(c,nk);
  const limb=(a:number[],b:number[],d:number[],w:number)=>{c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.lineWidth=w;c.stroke();};
  const dot=(q:number[],rr:number)=>{c.beginPath();c.arc(q[0],q[1],rr,0,7);c.fill();};
  const aw=22+8*m,lw=24+6*m,W=14+32*m,w2=14+10*m;
  const torso=()=>{c.beginPath();c.moveTo(-W,-118);c.lineTo(W,-118);c.lineTo(w2,0);c.lineTo(-w2,0);c.closePath();};
  for(const pass of[0,1]){const x2=pass?0:E*2;c.strokeStyle=c.fillStyle=pass?o.body:o.edge;
    limb(sh,eB,fB,aw+x2);dot(fB,16+6*m+x2/2);limb(hip,kB,tB,lw+x2);limb(hip,kF,tF,lw+x2);limb(tB,tB,[tB[0]+20,tB[1]],lw+x2);limb(tF,tF,[tF[0]+20,tF[1]],lw+x2);
    c.save();c.rotate(p[0]*D);torso();c.lineWidth=14+x2;c.stroke();c.fill();c.restore();limb(sh,sh,nk,18+x2);dot(hd,46+x2/2);}
  if(o.vest){c.save();c.rotate(p[0]*D);torso();c.clip();o.vest(c);c.restore();}
  c.save();c.translate(hd[0],hd[1]);c.rotate(ha);
  const f=o.face??'grin';c.strokeStyle=c.fillStyle=o.ink??o.edge;c.lineWidth=6;
  for(const ex of[0,29]){
    if(f==='dizzy'){c.beginPath();c.moveTo(ex-8,-14);c.lineTo(ex+8,2);c.moveTo(ex+8,-14);c.lineTo(ex-8,2);c.stroke();}
    else if(f==='laugh'||f==='shut'){c.beginPath();if(f==='laugh')c.arc(ex,-2,8,Math.PI,0);else c.arc(ex,-9,8,0,Math.PI);c.stroke();}
    else{c.beginPath();c.arc(ex,-6,f==='scared'||f==='what'?10:7,0,7);c.fill();}
    if(f==='fierce'){c.beginPath();c.moveTo(ex-10,-24);c.lineTo(ex+10,-16+(ex<10?0:-6));c.stroke();}}
  c.beginPath();
  if(f==='grin'){c.arc(15,10,15,.1,Math.PI-.1);c.stroke();}
  else if(f==='laugh'){c.arc(15,12,16,0,Math.PI);c.closePath();c.fill();}
  else if(f==='what'||f==='dizzy'){c.arc(16,24,8,0,7);c.fill();}
  else if(f==='scared'){c.moveTo(0,25);c.lineTo(8,18);c.lineTo(16,25);c.lineTo(24,18);c.lineTo(32,25);c.stroke();}
  else{c.moveTo(4,22);c.lineTo(28,20);c.stroke();}
  if(o.hat)o.hat(c);c.restore();
  if(o.held){c.save();c.translate(fF[0],fF[1]);c.rotate((o.heldA??0)*D);o.held(c);c.restore();}
  for(const pass of[0,1]){const x2=pass?0:E*2;c.strokeStyle=c.fillStyle=pass?o.body:o.edge;limb(sh,eF,fF,aw+x2);dot(fF,17+7*m+x2/2);}
  c.restore();
  const w=(q:number[])=>{const a=rt(q);return [x+a[0]*s,oy+a[1]*s];};return {head:w(hd),fist:w(fF),foot:w(tF)};
}
export const STEEL='#C9D2F0';
const ol=(c:C2,fill:string,w=9)=>{c.lineWidth=w;c.strokeStyle=COL.ink;c.lineJoin='round';c.stroke();c.fillStyle=fill;c.fill();};
/** Captain Jugaad: upside-down kadhai as helmet, taped glasses, coral vest, checked gamcha */
export const jugaad=(t:number,o:Partial<Skin>={}):Skin=>({body:COL.cream,edge:COL.ink,m:.3,
  behind:(c,n)=>{const w=(k:number)=>Math.sin(t*9+k*1.6)*(5+k*5);c.beginPath();c.moveTo(n[0],n[1]-6);c.quadraticCurveTo(n[0]-60,n[1]-20+w(1),n[0]-122,n[1]+16+w(2));c.lineTo(n[0]-112,n[1]+54+w(2));c.quadraticCurveTo(n[0]-50,n[1]+26+w(1),n[0],n[1]+24);c.closePath();ol(c,COL.coral,16);
    c.strokeStyle=COL.cream;c.lineWidth=5;for(const k of[.45,.65,.85]){c.beginPath();c.moveTo(n[0]-122*k,n[1]-6+20*k+w(k*2));c.lineTo(n[0]-116*k,n[1]+26+22*k+w(k*2));c.stroke();}},
  vest:c=>{c.fillStyle=COL.coral;c.fillRect(-60,-130,120,122);c.fillStyle=COL.cream;c.fillRect(2,-130,9,122);c.fillStyle=COL.ink;c.fillRect(-60,-16,120,18);c.fillStyle=COL.yellow;c.fillRect(-20,-62,18,24);},
  hat:c=>{c.lineWidth=6;c.strokeStyle=COL.ink;for(const e of[0,30]){c.beginPath();c.arc(e,-6,15,0,7);c.stroke();}
    c.beginPath();c.arc(0,-20,54,Math.PI,0);c.closePath();ol(c,STEEL,9);for(const s of[-1,1]){c.beginPath();c.arc(s*60,-24,11,0,7);c.lineWidth=8;c.stroke();}
    c.save();c.translate(-8,-46);c.rotate(-.35);c.fillStyle=COL.yellow;c.fillRect(-24,-7,48,14);c.rotate(1.3);c.fillRect(-20,-7,40,14);c.restore();},...o});
/** the hammer goon: monkey cap, striped vest */
export const hammerGoon=(o:Partial<Skin>={}):Skin=>({body:COL.ink,edge:COL.cream,ink:COL.cream,E:8,m:.75,
  vest:c=>{c.fillStyle=COL.cream;for(let i=0;i<4;i++)c.fillRect(-60,-108+i*28,120,12);},
  hat:c=>{c.beginPath();c.arc(0,-14,51,Math.PI*1.02,-.02);c.closePath();c.lineWidth=7;c.strokeStyle=COL.cream;c.stroke();c.fillStyle=COL.coral;c.fill();c.fillStyle=COL.cream;c.fillRect(-54,-28,108,13);c.beginPath();c.arc(-4,-70,15,0,7);c.fill();},...o});
/** long wooden mallet, handle end at 0,0 */
export function mallet(c:C2){c.beginPath();c.rect(-10,-190,20,214);ol(c,COL.yellow,10);c.beginPath();c.roundRect(-112,-292,224,126,20);ol(c,COL.coral,12);c.fillStyle=COL.ink;c.fillRect(-84,-292,14,126);c.fillRect(70,-292,14,126);c.fillStyle=COL.cream;c.font='66px Anton';c.textAlign='center';c.textBaseline='middle';}
/** umbrella, hand at 0,0. bad 0..1 = turned inside out */
export function umbrella(c:C2,bad=0,squash=0){
  c.strokeStyle=COL.ink;c.lineCap='round';c.lineWidth=12;c.beginPath();c.moveTo(0,-150);c.lineTo(0,26);c.arc(-14,26,14,0,Math.PI);c.stroke();
  const R=165,top=-172+squash*40,h=lerp(108-squash*50,-96,bad),n=6;
  for(let i=0;i<n;i++){const x0=-R+i*2*R/n,x1=x0+2*R/n,e=(x:number)=>top+h*(1-(1-Math.abs(x)/R)*.12)+(bad>.5?((i*37)%23)-10:0);
    c.beginPath();c.moveTo(0,top);c.quadraticCurveTo(x0*.8,top+h*.12,x0,e(x0));if(bad<.5)c.quadraticCurveTo((x0+x1)/2,e(x0)-26,x1,e(x1));else c.lineTo((x0+x1)/2,top+h*.4),c.lineTo(x1,e(x1));
    c.quadraticCurveTo(x1*.8,top+h*.12,0,top);c.closePath();ol(c,i%2?COL.cream:COL.coral,8);}
  c.beginPath();c.moveTo(0,top);c.lineTo(0,top-24);c.lineWidth=10;c.stroke();
}
/** cooker lid held towards the enemy. half: 0 whole, -1/1 only the upper or lower half */
export function lid(c:C2,half=0){c.save();if(half){c.beginPath();c.moveTo(-160,0);for(let i=0;i<=8;i++)c.lineTo(-160+i*40,(i%2?16:-16));c.lineTo(160,half*220);c.lineTo(-160,half*220);c.closePath();c.clip();}
  c.beginPath();c.ellipse(0,0,86,122,0,0,7);ol(c,STEEL,11);c.beginPath();c.ellipse(4,0,62,92,0,0,7);c.lineWidth=5;c.strokeStyle=COL.ink;c.stroke();
  c.beginPath();c.roundRect(-20,-16,120,32,12);ol(c,COL.ink,4);c.beginPath();c.rect(-6,-76,24,34);ol(c,COL.yellow,7);c.beginPath();c.arc(6,-80,15,0,7);ol(c,COL.coral,7);c.restore();}
/** chappal seen from above, toe up. bad = strap snapped */
export function chappal(c:C2,bad=0){c.beginPath();c.moveTo(0,-84);c.bezierCurveTo(52,-84,50,-30,34,8);c.bezierCurveTo(30,40,40,78,0,80);c.bezierCurveTo(-40,78,-30,40,-34,8);c.bezierCurveTo(-50,-30,-52,-84,0,-84);c.closePath();ol(c,COL.coral,10);
  c.beginPath();c.ellipse(0,42,19,24,0,0,7);c.fillStyle=COL.cream;c.fill();
  c.strokeStyle=COL.ink;c.lineWidth=17;c.lineCap='round';for(const s of[-1,1]){c.beginPath();if(bad){c.moveTo(s*36,4);c.quadraticCurveTo(s*(50+20*bad),-40*bad,s*(66+26*bad),-60*bad);}else{c.moveTo(0,-46);c.quadraticCurveTo(s*24,-34,s*36,4);}c.stroke();}
}
/** one full second, drawn as a filling clock. u = seconds since the hit */
export function oneSec(c:C2,x:number,y:number,u:number,size=74){if(u<0||u>1.05)return;const k=Math.min(1,u/.12);c.save();c.translate(x,y);c.scale(k,k);
  c.beginPath();c.arc(0,0,size,0,7);ol(c,COL.cream,12);c.beginPath();c.moveTo(0,0);c.arc(0,0,size-8,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,u));c.closePath();c.fillStyle=COL.coral;c.fill();
  c.fillStyle=COL.ink;c.font=`${size*.62}px Anton`;c.textAlign='center';c.textBaseline='middle';c.fillText(Math.min(1,u).toFixed(1),0,4);c.restore();}

// ---- added with 003: Network Nari, a thief, aunty, neighbours, routers, teleport
export const N:Record<string,Pose>={
  carry:[-4,-2,158,176,146,172,14,2,-12,-14],
  wave:[-4,-6,122,160,-30,-14,12,4,-12,-12],
  zap:[-6,-10,120,60,-120,-60,34,-10,-34,10],
  reach:[-6,-24,138,158,-20,-10,10,4,-10,-10],
  look:[-3,-24,8,8,-8,-6,8,3,-8,-8],
  bow:[16,10,60,150,40,150,8,2,-8,-10],
  show:[22,10,64,58,20,50,20,2,-16,-22],
  press:[-4,-6,96,104,-30,-20,14,4,-12,-14],
};
/** eyes on a coloured mask band, or plain eyes. Used when the hat covers the eyes that figure() drew */
const eyesOn=(c:C2,face:string|undefined,col:string)=>{c.strokeStyle=c.fillStyle=col;c.lineWidth=6;c.lineCap='round';for(const ex of[0,29]){c.beginPath();
  if(face==='dizzy'){c.moveTo(ex-8,-14);c.lineTo(ex+8,2);c.moveTo(ex+8,-14);c.lineTo(ex-8,2);c.stroke();}
  else if(face==='laugh'){c.arc(ex,-2,8,Math.PI,0);c.stroke();}else if(face==='shut'){c.arc(ex,-9,8,0,Math.PI);c.stroke();}
  else{c.arc(ex,-6,face==='scared'||face==='what'?11:7,0,7);c.fill();}}};
/** five signal bars, x centre, y base line, lit 0..5 */
export function bars(c:C2,x:number,y:number,s:number,lit:number,on=COL.yellow,off='rgba(255,243,220,.28)',edge=0){
  for(let i=0;i<5;i++){const h=(i+1)*.2*s,w=s*.17,x0=x+(i-2)*s*.23-w/2,k=cl(lit-i);if(edge){c.fillStyle=COL.ink;c.fillRect(x0-edge,y-h-edge,w+2*edge,h+2*edge);}
    c.fillStyle=off;c.fillRect(x0,y-h,w,h);c.fillStyle=on;c.fillRect(x0,y-h*k,w,h*k);}}
/** Network Nari: hair bun with an aerial, yellow top whose bars show her signal (0..5) */
export const nari=(t:number,sig:number,o:Partial<Skin>={}):Skin=>({body:COL.cream,edge:COL.ink,m:.22,
  behind:(c,n)=>{const w=(k:number)=>Math.sin(t*8+k*1.5)*(5+k*5);for(const d of[0,1]){c.beginPath();c.moveTo(n[0],n[1]-4);c.quadraticCurveTo(n[0]-70,n[1]+6+w(1),n[0]-128-d*20,n[1]+44+d*46+w(2));c.lineTo(n[0]-104-d*20,n[1]+76+d*46+w(2));c.quadraticCurveTo(n[0]-50,n[1]+40+w(1),n[0],n[1]+24);c.closePath();ol(c,COL.coral,14);}},
  vest:c=>{c.fillStyle=COL.yellow;c.fillRect(-60,-130,120,122);c.fillStyle=COL.ink;c.fillRect(-60,-14,120,16);bars(c,2,-34,46,sig,COL.ink,'rgba(11,15,46,.22)');},
  hat:c=>{c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,51,Math.PI*.72,Math.PI*1.86);c.quadraticCurveTo(10,-30,-22,-20);c.quadraticCurveTo(-34,8,-30,40);c.closePath();c.fill();
    c.beginPath();c.arc(-22,-58,24,0,7);c.fill();c.lineCap='round';c.lineWidth=9;c.strokeStyle=COL.ink;c.beginPath();c.moveTo(-22,-70);c.lineTo(-22+(sig<1?14:0),-112);c.stroke();
    c.beginPath();c.arc(-22+(sig<1?14:0),-114,12,0,7);ol(c,sig<1?STEEL:COL.coral,7);
    if(sig>=1){c.lineWidth=6;for(let i=0;i<2;i++){const k=(t*1.6+i/2)%1;c.globalAlpha=1-k;c.strokeStyle=COL.yellow;for(const a of[0,Math.PI]){c.beginPath();c.arc(-22,-114,20+k*34,a-.7,a+.7);c.stroke();}}c.globalAlpha=1;}
    c.fillStyle=COL.coral;c.save();c.rotate(-.12);c.fillRect(-46,-34,84,10);c.restore();},...o});
/** a generic thief: cap, eye band, striped shirt */
export const chor=(o:Partial<Skin>={}):Skin=>({body:COL.ink,edge:COL.cream,ink:COL.cream,E:8,m:.35,
  vest:c=>{for(let i=0;i<6;i++){c.fillStyle=i%2?COL.ink:COL.coral;c.fillRect(-60,-128+i*22,120,22);}},
  hat:c=>{c.fillStyle=COL.yellow;c.fillRect(-46,-22,93,32);eyesOn(c,o.face,COL.ink);c.beginPath();c.arc(-2,-20,50,Math.PI,0);c.closePath();c.lineWidth=7;c.strokeStyle=COL.cream;c.stroke();c.fillStyle=COL.blue;c.fill();c.fillRect(30,-31,44,13);c.strokeRect(30,-31,44,13);},...o});
/** a neighbour with a coloured shirt; held phone shows a crossed wifi sign */
export const neighbour=(shirt:string,cap:string|null,o:Partial<Skin>={}):Skin=>({body:COL.cream,edge:COL.ink,m:.3,
  vest:c=>{c.fillStyle=shirt;c.fillRect(-60,-130,120,132);},hat:c=>{c.fillStyle=cap??COL.ink;c.beginPath();c.arc(0,-6,50,Math.PI*1.02,Math.PI*1.9);c.quadraticCurveTo(0,-38,-49,-8);c.closePath();c.fill();},held:c=>{c.translate(6,-42);deadPhone(c);},...o});
export function deadPhone(c:C2){c.beginPath();c.roundRect(-30,-48,60,96,9);ol(c,COL.ink,12);c.beginPath();c.roundRect(-23,-40,46,80,5);c.fillStyle=COL.cream;c.fill();c.strokeStyle=COL.ink;c.lineWidth=6;c.lineCap='round';
  for(const r of[10,21]){c.beginPath();c.arc(0,12,r,-Math.PI*.78,-Math.PI*.22);c.stroke();}c.strokeStyle=COL.coral;c.lineWidth=8;c.beginPath();c.moveTo(-15,-20);c.lineTo(15,20);c.stroke();}
/** aunty in a sari, drawn whole. arm: angle of the front arm, 0 down, 90 forward */
export function aunty(c:C2,x:number,g:number,s:number,dir:number,o:{t:number,arm?:number,head?:number,talk?:boolean,walk?:number,face?:'calm'|'what',col?:string,phone?:boolean}){
  const D2=Math.PI/180,b=o.walk?Math.abs(Math.sin(o.walk))*9:0;c.save();c.translate(x,g-b);c.scale(s*dir,s);c.lineJoin=c.lineCap='round';const col=o.col??COL.blue;
  c.fillStyle=COL.ink;const st=o.walk?Math.sin(o.walk)*16:0;for(const q of[-22+st,24-st]){c.beginPath();c.ellipse(q,b-8,26,10,0,0,7);c.fill();}
  c.beginPath();c.moveTo(-46,-190);c.lineTo(44,-190);c.quadraticCurveTo(70,-90,72,-12);c.lineTo(-72,-12);c.quadraticCurveTo(-68,-100,-46,-190);c.closePath();ol(c,col,12);
  c.fillStyle=COL.yellow;c.fillRect(-70,-34,140,14);
  c.beginPath();c.moveTo(-44,-292);c.lineTo(40,-292);c.lineTo(46,-186);c.lineTo(-48,-186);c.closePath();ol(c,COL.coral,12);
  c.beginPath();c.moveTo(-46,-296);c.lineTo(-14,-296);c.lineTo(48,-196);c.lineTo(-48,-180);c.closePath();ol(c,col,8);c.strokeStyle=COL.yellow;c.lineWidth=8;c.beginPath();c.moveTo(-10,-292);c.lineTo(46,-200);c.stroke();
  // shopping bag on the back arm
  c.strokeStyle=COL.ink;c.lineWidth=36;c.beginPath();c.moveTo(-42,-270);c.lineTo(-62,-196);c.stroke();c.strokeStyle=COL.cream;c.lineWidth=22;c.stroke();
  c.save();c.translate(-66,-186);c.rotate(Math.sin(o.t*3)*.05);c.strokeStyle=COL.ink;c.lineWidth=7;c.beginPath();c.arc(0,20,24,Math.PI,0);c.stroke();c.beginPath();c.moveTo(-6,20);c.lineTo(8,-34);c.lineTo(22,-30);c.lineTo(20,20);c.closePath();ol(c,COL.cream,7);c.beginPath();c.roundRect(-38,18,76,88,8);ol(c,COL.yellow,9);c.restore();
  // head
  c.save();c.translate(4,-342);c.rotate((o.head??0)*D2);c.beginPath();c.arc(-38,-14,25,0,7);ol(c,COL.ink,2);c.beginPath();c.arc(0,0,46,0,7);ol(c,COL.cream,12);
  c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,48,Math.PI*.86,Math.PI*1.84);c.quadraticCurveTo(-6,-26,-47,18);c.closePath();c.fill();
  c.lineWidth=5;c.strokeStyle=COL.ink;for(const e of[2,33]){c.beginPath();c.arc(e,-4,14,0,7);c.stroke();c.beginPath();c.arc(e+2,-4,o.face==='what'?7:5,0,7);c.fill();}
  c.beginPath();if(o.talk&&Math.sin(o.t*24)>-.2){c.ellipse(18,23,9,6+3*Math.sin(o.t*24),0,0,7);c.fill();}else{c.arc(17,14,10,.4,Math.PI-.4);c.stroke();}c.restore();
  const a=(o.arm??20)*D2,fx=38+Math.sin(a)*112,fy=-272+Math.cos(a)*112;for(const [w,k] of [[36,COL.ink],[22,COL.cream]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(34,-272);c.lineTo(fx,fy);c.stroke();}
  if(o.phone){c.translate(fx+6,fy-36);deadPhone(c);}
  c.restore();}
/** router on its own battery pack, lights on. base at 0,0 */
export function router(c:C2,t:number,i=0){c.lineCap='round';for(const s of[-1,1]){c.strokeStyle=COL.ink;c.lineWidth=13;c.beginPath();c.moveTo(s*36,-58);c.lineTo(s*50,-124);c.stroke();}
  c.beginPath();c.roundRect(-46,-24,92,24,5);ol(c,COL.coral,8);c.fillStyle=COL.cream;c.fillRect(-32,-15,14,5);c.fillRect(18,-15,14,5);c.fillRect(22.5,-19.5,5,14);
  c.beginPath();c.roundRect(-62,-70,124,46,10);ol(c,COL.cream,9);for(let k=0;k<4;k++){c.fillStyle=Math.sin(t*14+k*2+i*1.7)>-.5?COL.yellow:COL.coral;c.beginPath();c.arc(-36+k*24,-47,8,0,7);c.lineWidth=4;c.strokeStyle=COL.ink;c.fill();c.stroke();}}
/** steel trunk, bottom centre at 0,0. open 0..1 */
export function trunk(c:C2,open=0,inside?:(c:C2)=>void){const W=92,H=96;c.lineJoin='round';
  c.save();c.translate(-W,-H);c.rotate(-open*1.9);c.beginPath();c.roundRect(0,-34,W*2,36,8);ol(c,STEEL,10);c.fillStyle=COL.coral;c.fillRect(20,-30,14,28);c.fillRect(W*2-34,-30,14,28);c.restore();
  if(inside&&open>0)inside(c);
  c.beginPath();c.rect(-W,-H,W*2,H);ol(c,STEEL,10);c.fillStyle=COL.coral;c.fillRect(-W+20,-H+4,14,H-8);c.fillRect(W-34,-H+4,14,H-8);c.beginPath();c.rect(-15,-H-6,30,34);ol(c,COL.yellow,7);}
/** teleport flash at x, ground g. u = seconds from the jump; col of the beam */
export function zapFx(c:C2,x:number,g:number,u:number,s=1){if(u<-.1||u>.42)return;const k=cl((u+.1)/.52),w=(1-k)*150*s;c.save();c.globalAlpha=1-k*k;c.fillStyle=COL.yellow;c.fillRect(x-w/2,g-470*s,w,470*s);c.fillStyle='#FFFFFF';c.fillRect(x-w/5,g-470*s,w*.4,470*s);
  c.lineCap='round';for(const [lw,cc] of [[22,COL.ink],[12,COL.yellow]] as [number,string][]){c.strokeStyle=cc;c.lineWidth=lw*s;for(const a of[0,Math.PI])for(const r of[.6,1]){c.beginPath();c.arc(x,g-230*s,(90+k*230)*r*s,a-.65,a+.65);c.stroke();}}
  c.fillStyle=COL.cream;for(let i=0;i<14;i++){const a=i*2.4,r=(60+k*250)*s,z=(1-k)*24*s;c.fillRect(x+Math.cos(a)*r-z/2,g-230*s+Math.sin(a)*r-z/2,z,z);}c.restore();}

// ---- added with 004: Uncle Gyaani, ice, advice waves
export const G:Record<string,Pose>={
  upPunch:[22,4,114,114,-46,40,44,2,-36,-44],
  low:[2,4,-14,142,-20,-8,10,4,-10,-10],
  advise:[-2,2,84,166,-20,-8,10,4,-10,-10],
  lean:[12,4,40,140,-30,-110,20,2,-12,-18],
  iceKick:[-44,-6,30,70,24,96,97,97,-6,-12],
  stretchL:[-20,-8,36,-40,184,172,14,2,-14,-6],
  stretchR:[20,8,36,-40,184,172,14,2,-14,-6],
  shrug:[-8,-8,40,120,-40,-120,8,2,-8,-8],
  pinned:[0,14,104,100,30,60,5,2,-5,-4],
};
export const ICE='#BDEBFF';
/** Uncle Gyaani: round glasses, white side hair, blue diamond sweater, coral muffler, one finger always up */
export const gyaani=(t:number,o:Partial<Skin>={}):Skin=>({body:COL.yellow,edge:COL.ink,E:11,m:.45,
  behind:(c,n)=>{const w=Math.sin(t*7)*8;c.beginPath();c.moveTo(n[0],n[1]);c.lineTo(n[0]-58,n[1]+30+w);c.lineTo(n[0]-50,n[1]+100+w);c.lineTo(n[0]-18,n[1]+94+w);c.lineTo(n[0]-14,n[1]+30);c.closePath();ol(c,COL.coral,14);},
  vest:c=>{c.fillStyle=COL.blue;c.fillRect(-60,-130,120,132);c.fillStyle=COL.cream;for(let i=0;i<3;i++)for(let j=-1;j<2;j++){c.beginPath();const x=j*34,y=-88+i*34;c.moveTo(x,y-13);c.lineTo(x+11,y);c.lineTo(x,y+13);c.lineTo(x-11,y);c.fill();}c.fillStyle=COL.coral;c.fillRect(-60,-134,120,24);},
  hat:c=>{for(const [x,y,r] of [[-42,-6,17],[-46,12,15],[-36,-24,14]]){c.beginPath();c.arc(x,y,r,0,7);ol(c,'#FFFFFF',14);}for(const [x,y,r] of [[-42,-6,17],[-46,12,15],[-36,-24,14]]){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#FFFFFF';c.fill();}
    c.beginPath();c.ellipse(52,6,13,9,0,0,7);c.fillStyle=COL.yellow;c.fill();c.strokeStyle=COL.ink;c.lineWidth=9;c.beginPath();c.ellipse(52,6,14,10,0,-1.9,1.9);c.stroke();
    c.strokeStyle=COL.ink;c.lineWidth=6;for(const e of[0,30]){c.beginPath();c.arc(e,-6,16,0,7);c.stroke();}c.beginPath();c.moveTo(-16,-8);c.lineTo(-40,-12);c.stroke();},
  held:c=>{c.lineCap='round';for(const [w,k] of [[34,COL.ink],[14,COL.yellow]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(0,0);c.lineTo(0,-44);c.stroke();}},...o});
const jag=(i:number)=>{const x=Math.sin(i*127.1+7)*43758.5;return x-Math.floor(x);};
/** block of ice, bottom centre x,g. k 0..1 grows from the ground, crack 0..1. Draw it over the frozen figure */
export function ice(c:C2,x:number,g:number,w:number,h:number,k:number,crack=0,seed=0){if(k<=0)return;
  c.save();c.translate(x,g);c.scale(1,Math.max(.02,k));c.lineJoin='round';const pt:number[][]=[],n=5;
  for(let i=0;i<=n;i++)pt.push([-w/2+w*i/n,-h+(i%2?-34:12)+jag(i+seed)*20]);for(let i=1;i<4;i++)pt.push([w/2+(i%2?16:-6),-h+h*i/4]);pt.push([w/2+14,0],[-w/2-14,0]);for(let i=3;i>0;i--)pt.push([-w/2-(i%2?16:-6),-h+h*i/4]);
  const path=()=>{c.beginPath();pt.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();};
  path();c.fillStyle='rgba(150,220,255,.34)';c.fill();c.lineWidth=22;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=10;c.strokeStyle='#FFFFFF';c.stroke();
  c.save();path();c.clip();c.fillStyle='rgba(255,255,255,.3)';for(const [a,b] of [[.12,.1],[.27,.04]]){c.beginPath();c.moveTo(-w/2+w*a,0);c.lineTo(-w/2+w*(a+b),0);c.lineTo(-w/2+w*(a+b)+h*.34,-h-40);c.lineTo(-w/2+w*a+h*.34,-h-40);c.fill();}
  if(crack>0){c.lineCap='round';for(const [lw,cc] of [[13,COL.ink],[5,'#FFFFFF']] as [number,string][]){c.strokeStyle=cc;c.lineWidth=lw;for(let i=0;i<7;i++){const a=i*.9+seed;c.beginPath();c.moveTo(0,-h*.55);for(let j=1;j<6;j++){const r=j/5*crack*Math.max(w,h)*.7,b=a+(jag(i*7+j+seed)-.5)*.7;c.lineTo(Math.cos(b)*r,-h*.55+Math.sin(b)*r);}c.stroke();}}}
  c.restore();c.restore();}
/** the block bursts. u = seconds since */
export function shards(c:C2,x:number,g:number,w:number,h:number,u:number){if(u<0||u>.8)return;c.save();c.lineJoin='round';c.globalAlpha=cl((.8-u)*5);
  for(let i=0;i<22;i++){const a=jag(i)*6.28,v=500+jag(i+50)*900,px=x+(jag(i+9)-.5)*w+Math.cos(a)*v*u,py=Math.min(g-8,g-jag(i+20)*h+Math.sin(a)*v*u-300*u+1700*u*u),s=18+jag(i+70)*46;c.save();c.translate(px,py);c.rotate(a+u*9);c.beginPath();c.moveTo(-s,s*.5);c.lineTo(0,-s);c.lineTo(s*.8,s*.6);c.closePath();ol(c,i%3?ICE:'#FFFFFF',8);c.restore();}c.restore();}
/** cold breath of advice travelling from x0 to x1. k = phase in seconds */
export function advice(c:C2,x0:number,y0:number,x1:number,t:number,a=1){const d=Math.sign(x1-x0);c.save();c.lineCap='round';for(let i=0;i<4;i++){const k=((t*1.5+i/4)%1+1)%1,x=lerp(x0,x1,k),r=40+k*130;c.globalAlpha=a*Math.min(1,k*6)*cl((1-k)*3);for(const [w,cc] of [[24,COL.ink],[13,'#FFFFFF']] as [number,string][]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();const m=d<0?Math.PI:0;c.arc(x-d*r*.6,y0,r,m-.6,m+.6);c.stroke();}}c.restore();}
/** snowflake */
export function flake(c:C2,x:number,y:number,r:number,rot:number,col='#FFFFFF'){c.save();c.translate(x,y);c.rotate(rot);c.strokeStyle=col;c.lineWidth=r*.2;c.lineCap='round';for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);c.moveTo(-r*.28,-r*.9);c.lineTo(0,-r*.6);c.lineTo(r*.28,-r*.9);c.stroke();}c.restore();}

// ---- added with 005: joints, arm IK, bow and quiver, the archer
/** hand, foot and head positions of `figure`, relative to the hip, facing right */
export const joints=(p:Pose)=>{const v=(a:number,l:number)=>[Math.sin(a*D)*l,Math.cos(a*D)*l],add=(a:number[],b:number[])=>[a[0]+b[0],a[1]+b[1]],up=(l:number)=>[Math.sin(p[0]*D)*l,-Math.cos(p[0]*D)*l];
  const sh=up(118),nk=up(140),ha=(p[0]+p[1])*D,hd=add(nk,[Math.sin(ha)*44,-Math.cos(ha)*44]),eF=add(sh,v(p[2],74)),fF=add(eF,v(p[3],74)),eB=add(sh,v(p[4],74)),fB=add(eB,v(p[5],74)),kF=v(p[6],94),tF=add(kF,v(p[7],94)),kB=v(p[8],94),tB=add(kB,v(p[9],94));
  const low=Math.max(...[tF,tB,kF,kB,[0,0],fF,fB,eF,eB].map(q=>q[1]+13),hd[1]+46);return {sh,nk,hd,ha,fF,fB,tF,tB,low};};
/** two-bone IK: arm angles [upper, fore] that bring the hand to x,y measured from the shoulder. bend = 1 or -1 */
export const armTo=(x:number,y:number,bend=1)=>{const d=Math.min(147,Math.max(12,Math.hypot(x,y))),a=Math.atan2(x,y),b=Math.acos(d/148);return [(a-b*bend)/D,(a+b*bend)/D];};
/** bow with the grip at 0,0, shooting right. pull = how far the string is drawn back from rest, in units */
export function bow(c:C2,pull:number,nock?:number[],col=COL.coral){const b=pull*.16,h=132-pull*.12;c.save();c.lineCap='round';c.lineJoin='round';
  const s=nock??[-34-b,0];for(const [w,k] of [[11,COL.ink],[5,COL.cream]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-34-b,-h);c.lineTo(s[0],s[1]);c.lineTo(-34-b,h);c.stroke();}
  for(const [w,k] of [[34,COL.cream],[25,COL.ink],[14,col]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-34-b,-h);c.quadraticCurveTo(18,-h*.62,0,0);c.quadraticCurveTo(18,h*.62,-34-b,h);c.stroke();}
  c.restore();}
export const A5:Record<string,Pose>={
  aim:[-5,-7,-84,76,87,84,30,6,-30,-16],
  loose:[-9,-4,-104,-64,92,92,28,6,-28,-16],
  watch:[2,14,34,146,-16,-4,9,2,-11,-8],
  limbo:[-88,-6,-196,-168,-262,-228,56,-24,26,-40],
  crouch:[26,10,60,120,-30,10,60,-30,20,-52],
  reach:[2,-4,158,214,-20,4,12,2,-14,-10],
  admire:[-8,-10,70,96,-24,0,14,2,-14,-10],
};
/** where the quiver sits: x on the back, mouth, bottom, all along the torso */
export const QV={x:-62,top:-168,bot:-22};
/** archer: ink stickman, red headband with a long tail, quiver. cheek 0..1 = how full the mouth is, chew = phase in radians */
export const archer=(t:number,lean:number,cheek:number,chew:number,o:Partial<Skin>={}):Skin=>({body:COL.ink,edge:COL.cream,E:9,m:.12,ink:COL.cream,
  behind:c=>{c.save();c.rotate(lean*D);const x=QV.x,y=QV.top,b=QV.bot;c.lineCap='round';c.strokeStyle=COL.cream;c.lineWidth=8;c.lineJoin='round';
    const body=()=>{c.beginPath();c.moveTo(x-31,y);c.lineTo(x+31,y);c.lineTo(x+20,b-8);c.quadraticCurveTo(x,b+8,x-20,b-8);c.closePath();};body();c.lineWidth=27;c.strokeStyle=COL.cream;c.stroke();c.lineWidth=11;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#A9541F';c.fill();
    c.save();body();c.clip();c.fillStyle=COL.yellow;c.fillRect(x-40,y+22,80,13);c.fillRect(x-40,b-36,80,13);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x-40,y,22,160);c.restore();
    c.beginPath();c.ellipse(x,y,33,13,0,0,7);c.fillStyle='#5A2408';c.fill();c.lineWidth=7;c.strokeStyle=COL.yellow;c.stroke();c.restore();},
  hat:c=>{const w=Math.sin(t*Math.PI*3)*9;
    if(cheek>0){const s=Math.sin(chew),q=cheek*(1+.13*s),h=cheek*(1-.13*s); // the cheek pushes the outline of the face out
      const e=()=>{c.beginPath();c.ellipse(26,24+3*s,45*q,33*h,.15,0,7);};e();c.lineWidth=18;c.strokeStyle=COL.cream;c.stroke();c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,46,0,7);c.fill();e();c.fill();
      c.fillStyle=COL.cream;for(const ex of[2,30]){c.beginPath();c.arc(ex,-7,8,0,7);c.fill();}
      c.strokeStyle=COL.cream;c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(38+12*q,21+4*s);c.quadraticCurveTo(44+12*q,15-5*s,52+12*q,21+4*s);c.stroke();
      c.beginPath();c.arc(20,26+3*s,19*q,.5,2.3);c.stroke();}
    c.fillStyle=COL.coral;c.beginPath();c.moveTo(-40,-26);c.quadraticCurveTo(-80,-50+w,-128,-26-w);c.lineTo(-116,-4-w);c.quadraticCurveTo(-78,-24+w,-42,-12);c.closePath();c.fill();
    c.save();c.beginPath();c.arc(0,0,48,0,7);c.clip();c.fillRect(-50,-36,100,19);c.restore();},...o});

// ---- added with 006: shop owner, table, ceiling fan, tv, taped note, plates, aiming a hand at a point
export const BL:Record<string,Pose>={
  duel:[12,4,40,96,-34,20,26,-4,-22,-34],
  tug:[-24,-2,100,92,96,90,40,20,-10,-30],
  offer:[12,6,78,92,-20,-10,16,4,-14,-18],
  refuse:[-12,-10,70,130,60,140,14,2,-16,-20],
  swing:[-10,-8,170,190,-50,-20,24,2,-24,-36],
  sorry:[8,16,16,40,-10,30,8,2,-8,-10],
  pointAway:[-4,0,90,92,-18,-8,8,3,-8,-8],
};
/** bend the front arm so that the fist is at world point wx,wy. x,g,s,dir as given to figure() */
export const aimAt=(p0:Pose,wx:number,wy:number,x:number,g:number,s:number,dir:number,bend=1):Pose=>{const p=[...p0],j=joints(p),[a,b]=armTo((wx-x)/s*dir-j.sh[0],(wy-g)/s+j.low-j.sh[1],bend);p[2]=a;p[3]=b;return p;};
/** shop owner: white hair, big moustache, blue apron, coral towel on the shoulder */
export const chacha=(o:Partial<Skin>={}):Skin=>({body:'#E9A24B',edge:COL.ink,E:11,m:.42,
  vest:c=>{c.fillStyle=COL.cream;c.fillRect(-60,-130,120,132);c.fillStyle=COL.blue;c.fillRect(-26,-96,60,100);c.fillStyle=COL.coral;c.fillRect(-40,-130,22,86);},
  hat:c=>{c.fillStyle='#FFFFFF';for(const [x,y,r] of [[-44,-8,15],[-45,10,13],[-36,-26,13]]){c.beginPath();c.arc(x,y,r,0,7);c.lineWidth=12;c.strokeStyle=COL.ink;c.stroke();}for(const [x,y,r] of [[-44,-8,15],[-45,10,13],[-36,-26,13]]){c.beginPath();c.arc(x,y,r,0,7);c.fill();}
    c.lineCap='round';for(const [w,k] of [[23,COL.ink],[13,'#FFFFFF']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-4,18);c.quadraticCurveTo(6,6,16,13);c.quadraticCurveTo(28,6,40,18);c.stroke();}},...o});
/** small paper bill, centre 0,0 */
export function slip(c:C2,w=64,h=84,txt='₹20'){c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(w/2,-h/2);c.lineTo(w/2,h/2);for(let i=1;i<=6;i++)c.lineTo(w/2-i*w/6,h/2-(i%2?9:0));c.closePath();ol(c,'#FFFFFF',7);c.fillStyle=COL.ink;for(let i=0;i<2;i++)c.fillRect(-w*.32,-h*.34+i*13,w*.64,5);c.font=`${h*.34}px Anton`;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,0,h*.12);}
const legs=(c:C2,x0:number,x1:number)=>{for(const x of[x0,x1]){c.beginPath();c.rect(x-9,10,18,170);ol(c,COL.coral,8);}};
/** table, top at 0,0, ground 190 below. u = seconds since it was pulled over (<0 whole); it lands at .5 */
export function table6(c:C2,u:number){c.save();c.lineJoin='round';
  const half=(s:number)=>{c.beginPath();c.moveTo(0,-12);c.lineTo(s*150,-12);c.lineTo(s*150,14);c.lineTo(0,14);for(let i=0;i<3;i++)c.lineTo(s*(i%2?0:12),14-i*9);c.closePath();ol(c,COL.yellow,9);c.beginPath();c.rect(s*112-9,14,18,164);ol(c,COL.coral,8);};
  if(u<.5){const k=Math.max(0,u/.5);c.translate(0,-Math.sin(k*Math.PI)*230+k*60);c.rotate(k*Math.PI);legs(c,-112,112);c.beginPath();c.roundRect(-150,-12,300,26,8);ol(c,COL.yellow,9);}
  else{const b=Math.abs(Math.sin((u-.5)*16))*34*Math.exp(-(u-.5)*7);for(const s of[-1,1]){c.save();c.translate(s*(24+60*eo((u-.5)/.25)),172-b);c.rotate(s*(-.12)+Math.PI);half(-s);c.restore();}}
  c.restore();}
/** ceiling fan, hub at 0,0. ph = rotation */
export function fanBlade(c:C2,l:number){c.beginPath();c.moveTo(0,-9);c.lineTo(l*.3,-9);c.lineTo(l*.42,-23);c.lineTo(l,-19);c.lineTo(l,19);c.lineTo(l*.42,23);c.lineTo(l*.3,9);c.lineTo(0,9);c.closePath();ol(c,COL.cream,8);}
export function fan(c:C2,ph:number,blades=3,rod=true){if(rod){c.strokeStyle=COL.ink;c.lineWidth=16;c.beginPath();c.moveTo(0,-1200);c.lineTo(0,0);c.stroke();}
  const a=[0,1,2].slice(0,blades).map(i=>ph+i*2.094).sort((p,q)=>Math.sin(p)-Math.sin(q));for(const b of a){c.save();c.scale(Math.cos(b)||.01,1);c.translate(0,Math.sin(b)*14);fanBlade(c,205);c.restore();}
  c.beginPath();c.ellipse(0,0,46,34,0,0,7);ol(c,COL.coral,9);}
/** tv, bottom centre 0,0. crack 0..1 */
export function tvset(c:C2,t:number,crack=0){c.lineCap='round';c.strokeStyle=COL.ink;c.lineWidth=10;c.beginPath();c.moveTo(-40,-262);c.lineTo(0,-212);c.lineTo(56,-272);c.stroke();
  c.beginPath();c.roundRect(-150,-214,300,214,22);ol(c,COL.coral,11);c.save();c.beginPath();c.roundRect(-128,-194,212,174,20);c.clip();
  if(crack<=0){const k=['#FFFFFF',COL.yellow,'#6FC8FF','#6FD47F',COL.blue];for(let i=0;i<6;i++){c.fillStyle=k[(i+Math.floor(t*3))%5];c.fillRect(-128+i*36,-194,37,174);}c.fillStyle=COL.ink;c.beginPath();c.arc(-22,-107+Math.sin(t*9)*14,38,0,7);c.fill();c.fillStyle=COL.cream;c.beginPath();c.arc(-34,-114+Math.sin(t*9)*14,6,0,7);c.arc(-10,-114+Math.sin(t*9)*14,6,0,7);c.fill();}
  else{c.fillStyle=COL.ink;c.fillRect(-128,-194,212,174);c.strokeStyle=COL.cream;c.lineWidth=6;for(let i=0;i<9;i++){const a=i*.7;c.beginPath();c.moveTo(-30,-110);c.lineTo(-30+Math.cos(a)*62*crack,-110+Math.sin(a+.2)*62*crack);c.lineTo(-30+Math.cos(a+.18)*150*crack,-110+Math.sin(a+.18)*150*crack);c.stroke();}}
  c.restore();c.beginPath();c.roundRect(-128,-194,212,174,20);c.strokeStyle=COL.ink;c.lineWidth=8;c.stroke();for(const y of[-160,-112]){c.beginPath();c.arc(116,y,14,0,7);ol(c,COL.yellow,6);}}
/** invented cartoon note held together by tape. rip = seconds since it tore (<0 whole) */
export function tapeNote(c:C2,rip=-1){const W=118,H=58;for(const s of[-1,1]){c.save();if(rip>=0){c.translate(s*(14+rip*130),rip*rip*900-rip*120);c.rotate(s*rip*2.4);}
  c.save();c.beginPath();c.moveTo(0,-H-20);for(let i=0;i<=8;i++)c.lineTo(i%2?9:-9,-H-20+i*(H+20)/4);c.lineTo(s*(W+20),H+20);c.lineTo(s*(W+20),-H-20);c.closePath();c.clip();
  c.beginPath();c.roundRect(-W,-H,W*2,H*2,8);ol(c,'#6FD47F',11);c.strokeStyle=COL.ink;c.lineWidth=5;c.strokeRect(-W+14,-H+14,W*2-28,H*2-28);c.beginPath();c.arc(0,0,34,0,7);ol(c,COL.cream,6);c.fillStyle=COL.ink;c.beginPath();c.arc(-11,-6,5,0,7);c.arc(11,-6,5,0,7);c.fill();c.lineWidth=5;c.beginPath();c.arc(0,4,15,.2,Math.PI-.2);c.stroke();
  for(const [x,y,r,l] of [[-78,-20,.5,70],[70,24,-.4,80],[-60,36,-.2,64],[78,-34,.3,60],[0,-42,.08,76],[0,42,-.1,76]]){c.save();c.translate(x,y);c.rotate(r);c.beginPath();c.rect(-l/2,-10,l,20);ol(c,COL.yellow,4);c.restore();}
  c.restore();c.restore();}}
/** plate seen from the front. snap = seconds since it broke (<0 whole) */
export function plate(c:C2,r=92,snap=-1){for(const s of[-1,1]){c.save();if(snap>=0){c.translate(s*(16+snap*110),snap*snap*1100-snap*160);c.rotate(s*snap*2.6);}
  c.beginPath();c.arc(0,0,r,-Math.PI/2,Math.PI/2,s<0);if(snap>=0)for(let i=1;i<6;i++)c.lineTo(i%2?12:-8,r-i*r/3);c.closePath();if(snap>=0)ol(c,'#FFFFFF',9);else{c.fillStyle='#FFFFFF';c.fill();}
  c.save();c.clip();c.strokeStyle=COL.coral;c.lineWidth=10;c.beginPath();c.arc(0,0,r*.72,0,7);c.stroke();c.restore();c.restore();}
  if(snap<0){c.beginPath();c.arc(0,0,r,0,7);c.lineWidth=9;c.strokeStyle=COL.ink;c.stroke();}}
/** wobbling stack of plates, base centre x,g */
export function stack(c:C2,x:number,g:number,n:number,lean:number){for(let i=0;i<n;i++){const k=i/n;c.beginPath();c.ellipse(x+lean*k*k*120+((i*37)%13-6),g-i*20-10,86-((i*29)%17),15,0,0,7);ol(c,i%4===2?COL.coral:i%4===0?COL.yellow:'#FFFFFF',7);}}
/** dust puff at x,g. u = seconds since */
export function dust(c:C2,x:number,g:number,u:number,s=1){if(u<0||u>.7)return;c.save();c.globalAlpha=1-u/.7;c.fillStyle=COL.cream;for(let i=0;i<12;i++){const a=Math.PI*(i/11),r=(60+u*420)*s*(.7+.3*((i*7)%5)/4);c.beginPath();c.arc(x+Math.cos(a)*r,g-10-Math.sin(a)*r*.45,(34-u*30)*s,0,7);c.fill();}c.restore();}

// ---- added with 007: weightless stickmen, space suits, toy blasters
export const Z7:Record<string,Pose>={
  duel:[40,-6,90,90,-40,30,30,-30,-30,-62],
  float:[-4,-4,90,90,-70,-20,52,-6,-16,-58],
  loose:[-14,-10,90,90,-128,-150,70,20,-44,-84],
  fist:[26,-6,90,90,-70,150,20,-40,-40,-90],
  hold:[22,0,90,90,130,130,34,-14,-22,-60],
  sit:[-4,2,30,112,18,96,82,8,72,2],
  shrug:[-2,8,64,140,-64,-140,82,8,72,2],
  uncap:[6,14,34,118,62,132,82,8,72,2],
  soar:[-20,-14,150,176,130,170,40,70,-30,-60],
};
/** like figure, but without ground: the shoulders sit at x,y and the body turns round them. dir may be a fraction while he turns round. Returns a function rig point -> picture */
export function floater(c:C2,x:number,y:number,s:number,dir:number,rot:number,p:Pose,o:Skin){
  const j=joints(p),sx=0,sy=-118;c.save();c.translate(x,y);c.rotate(rot);c.translate(-sx*dir*s,-sy*s);figure(c,0,j.low*s,s,dir,p,o);c.restore();
  return (q:number[])=>{const X=(q[0]-sx)*dir*s,Y=(q[1]-sy)*s;return [x+X*Math.cos(rot)-Y*Math.sin(rot),y+X*Math.sin(rot)+Y*Math.cos(rot)];};
}
/** round toy blaster, hand at 0,0, muzzle at 0,-96. hot 0..1 = just fired */
export function toyBlaster(c:C2,hot=0,col='#36CFA8'){c.save();c.lineJoin=c.lineCap='round';
  c.beginPath();c.roundRect(-13,-14,46,26,10);ol(c,COL.ink,6);c.beginPath();c.ellipse(-6,-42,27,36,0,0,7);ol(c,col,9);c.fillStyle=COL.cream;c.beginPath();c.arc(-6,-42,11,0,7);c.fill();
  c.beginPath();c.rect(-13,-90,14,18);ol(c,COL.ink,5);c.beginPath();c.arc(-6,-94,14+hot*9,0,7);ol(c,hot>0?COL.yellow:'#D6408F',7);c.restore();}
/** glass bubble helmet and springy antenna, drawn round the head. ant: 0 = torn off, 1 = there */
export function helmet(c:C2,t:number,ant=1,wob=1){c.lineCap='round';c.lineJoin='round';
  if(ant){const w=Math.sin(t*17)*13*wob;c.strokeStyle=COL.cream;c.lineWidth=8;c.beginPath();c.moveTo(0,-66);c.quadraticCurveTo(-10,-92,w,-116);c.stroke();c.beginPath();c.arc(w,-122,14,0,7);c.fillStyle='#36CFA8';c.fill();c.lineWidth=6;c.stroke();}
  else{c.strokeStyle=COL.cream;c.lineWidth=8;c.beginPath();c.moveTo(0,-66);c.lineTo(5,-80);c.lineTo(-4,-86);c.stroke();}
  c.beginPath();c.arc(0,0,67,0,7);c.fillStyle='rgba(190,225,255,.20)';c.fill();c.strokeStyle=COL.cream;c.lineWidth=9;c.stroke();
  c.strokeStyle='#FFFFFF';c.lineWidth=9;c.beginPath();c.arc(0,0,52,-2.7,-1.95);c.stroke();}
/** space suit skin: bubble helmet, chest box, belt */
export const suit=(col:string,t:number,ant:number,o:Partial<Skin>={}):Skin=>({body:col,edge:COL.ink,ink:COL.ink,E:9,m:.42,
  behind:(c,n)=>{c.save();c.translate(n[0]-34,n[1]+58);c.beginPath();c.roundRect(-24,-34,46,84,14);ol(c,COL.cream,9);c.restore();},
  vest:c=>{c.fillStyle=COL.cream;c.fillRect(-14,-104,52,44);c.fillStyle=COL.ink;c.fillRect(-6,-96,36,9);c.fillStyle='#36CFA8';c.fillRect(-6,-80,14,13);c.fillStyle='#D6408F';c.fillRect(14,-80,14,13);c.fillStyle=COL.ink;c.fillRect(-60,-14,120,14);},
  hat:c=>helmet(c,t,ant),...o});
/** plain green bottle without a label, hand at 0,0, mouth at 0,-104. cap = closed, foam 0..1 = level of foam */
export function softDrink(c:C2,cap:boolean,foam=.25){c.save();c.lineJoin='round';const b=()=>{c.beginPath();c.moveTo(-24,30);c.lineTo(-24,-34);c.quadraticCurveTo(-24,-58,-10,-70);c.lineTo(-10,-98);c.lineTo(10,-98);c.lineTo(10,-70);c.quadraticCurveTo(24,-58,24,-34);c.lineTo(24,30);c.closePath();};b();ol(c,'#2FA84F',9);
  c.save();b();c.clip();c.fillStyle='#8BE3A0';c.fillRect(-24,-46,48,80*foam);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-18,-40,7,62);c.restore();if(cap){c.beginPath();c.rect(-15,-112,30,16);ol(c,COL.coral,7);}c.restore();}

// ---- added with 008: Break Bhai, his helper, big bell, ladder, tea things
export const B8:Record<string,Pose>={
  flop:[0,-60,150,162,146,156,10,2,-8,-20],
  sofa:[-14,6,54,140,-70,-110,80,20,96,-6],
  sip:[-8,-6,62,160,-60,-100,80,20,96,-6],
  crack:[6,8,60,120,40,130,14,4,-14,-10],
  climb:[6,-6,150,168,120,140,70,-16,14,-30],
  squat:[4,4,46,118,20,100,86,-72,100,-64],
  chew:[4,6,58,156,20,96,86,-72,100,-64],
  lean:[-14,4,44,150,-40,30,34,-4,-6,-6],
  cheek:[16,-14,64,158,-30,-10,26,4,-16,-18],
  bye:[8,14,62,136,24,70,10,2,-10,-12],
  carry1:[2,2,24,-6,28,84,10,2,-10,-12],
};
/** Break Bhai: huge and black, bowler hat, curled moustache, yellow braces. coat = he is off duty */
export const breakBhai=(o:Partial<Skin>={},coat=false):Skin=>({body:COL.ink,edge:COL.cream,ink:COL.cream,E:8,m:1.25,
  behind:c=>{const r=50+((o.m??1.25)-1.25)*70;c.beginPath();c.ellipse(26,-48,r+8,r+4,0,0,7);c.lineWidth=30;c.strokeStyle=COL.cream;c.stroke();c.lineWidth=14;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=coat?COL.blue:COL.coral;c.fill();},
  vest:c=>{c.fillStyle=coat?COL.blue:COL.coral;c.fillRect(-90,-140,180,150);if(coat){c.fillStyle=COL.cream;c.beginPath();c.moveTo(-6,-140);c.lineTo(34,-140);c.lineTo(12,-70);c.closePath();c.fill();c.fillStyle=COL.yellow;for(const y of[-52,-26]){c.beginPath();c.arc(14,y,6,0,7);c.fill();}}
    else{c.fillStyle=COL.yellow;for(const x of[-30,18]){c.save();c.translate(x,-62);c.fillRect(-7,-80,14,160);c.restore();}c.fillRect(-90,-18,180,20);}},
  hat:c=>{c.lineCap='round';for(const [w,k] of [[20,COL.ink],[11,COL.cream]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(14,12);c.quadraticCurveTo(-8,20,-18,10);c.quadraticCurveTo(-26,0,-16,-4);c.moveTo(14,12);c.quadraticCurveTo(36,20,48,10);c.quadraticCurveTo(58,0,48,-6);c.stroke();}
    c.beginPath();c.arc(-2,-38,32,Math.PI,0);c.closePath();ol(c,COL.yellow,7);c.fillStyle=COL.coral;c.fillRect(-34,-48,64,11);c.beginPath();c.roundRect(-52,-41,100,12,6);ol(c,COL.yellow,7);},...o});
/** his small helper: a paper cap and a towel */
export const chhotu=(o:Partial<Skin>={}):Skin=>({body:COL.ink,edge:COL.cream,ink:COL.cream,E:10,m:.25,
  vest:c=>{c.fillStyle='#36CFA8';c.fillRect(-60,-130,120,132);},
  hat:c=>{c.beginPath();c.moveTo(-46,-24);c.lineTo(40,-24);c.lineTo(28,-66);c.lineTo(-34,-66);c.closePath();ol(c,'#FFFFFF',8);c.fillStyle=COL.coral;c.fillRect(-42,-38,78,9);},...o});
/** brass bell, hangs from 0,0, 230 high. swing in radians, sq = squash 1 is normal, clap 9 = no clapper */
export function bigBell(c:C2,swing=0,sq=1,clap=0){c.save();c.rotate(swing);c.scale(2-sq,sq);c.lineJoin='round';
  if(Math.abs(clap)<5){c.strokeStyle=COL.ink;c.lineWidth=14;c.beginPath();c.moveTo(clap*22,150);c.lineTo(clap*46,226);c.stroke();c.beginPath();c.arc(clap*48,232,20,0,7);ol(c,COL.coral,8);}
  c.beginPath();c.arc(0,16,18,0,7);c.lineWidth=20;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=8;c.strokeStyle=COL.yellow;c.stroke();
  const b=()=>{c.beginPath();c.moveTo(-28,34);c.quadraticCurveTo(0,22,28,34);c.bezierCurveTo(84,60,66,150,122,206);c.lineTo(-122,206);c.bezierCurveTo(-66,150,-84,60,-28,34);c.closePath();};b();ol(c,'#F2A81D',12);
  c.save();b();c.clip();c.fillStyle='#FFD96A';c.beginPath();c.ellipse(-34,110,16,74,.16,0,7);c.fill();c.fillStyle='#C97A12';c.fillRect(-140,158,280,13);c.fillStyle='rgba(120,60,0,.25)';c.beginPath();c.moveTo(60,20);c.lineTo(150,220);c.lineTo(70,220);c.closePath();c.fill();c.restore();
  c.beginPath();c.roundRect(-134,196,268,24,12);ol(c,'#F2A81D',10);c.restore();}
/** ladder with its feet at 0,0, h high */
export function ladder8(c:C2,h:number){c.lineCap='round';for(const [w,k] of [[26,COL.ink],[13,'#C98A3A']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();for(const s of[-1,1]){c.moveTo(s*42,0);c.lineTo(s*34,-h);}for(let y=46;y<h-10;y+=62){c.moveTo(-36,-y);c.lineTo(36,-y);}c.stroke();}}
/** tea cup, bottom at 0,0. full = tea and steam */
export function cup8(c:C2,t:number,full=true,s=1){c.save();c.scale(s,s);c.beginPath();c.arc(30,-28,14,-1.4,1.6);c.lineWidth=16;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=6;c.strokeStyle='#FFFFFF';c.stroke();
  c.beginPath();c.moveTo(-32,-56);c.lineTo(32,-56);c.quadraticCurveTo(28,-2,14,0);c.lineTo(-14,0);c.quadraticCurveTo(-28,-2,-32,-56);c.closePath();ol(c,'#FFFFFF',9);c.fillStyle=COL.coral;c.fillRect(-28,-36,56,8);
  if(full){c.fillStyle='#B5652A';c.beginPath();c.ellipse(0,-56,27,7,0,0,7);c.fill();c.strokeStyle='#FFFFFF';c.lineCap='round';for(let i=0;i<3;i++){const k=(t*.9+i/3)%1;c.globalAlpha=Math.sin(k*Math.PI)*.9;c.lineWidth=8;c.beginPath();c.moveTo(-16+i*16,-70-k*60);c.quadraticCurveTo(-4+i*16,-84-k*60,-16+i*16,-98-k*60);c.stroke();}c.globalAlpha=1;}c.restore();}
/** kettle, hand on top at 0,0 */
export function kettle8(c:C2,tip=0){c.save();c.rotate(tip);c.beginPath();c.arc(0,34,34,Math.PI,0);c.lineWidth=18;c.strokeStyle=COL.ink;c.stroke();c.beginPath();c.moveTo(34,64);c.lineTo(84,34);c.lineTo(92,46);c.lineTo(44,96);c.closePath();ol(c,STEEL,9);c.beginPath();c.ellipse(0,74,52,42,0,0,7);ol(c,STEEL,10);c.beginPath();c.arc(0,30,9,0,7);ol(c,COL.coral,6);c.restore();}
/** steel tiffin, bottom centre at 0,0. open = the boxes stand side by side */
export function tiffin8(c:C2,open:boolean,t=0){const box=(x:number,y:number,food?:string)=>{if(food){c.beginPath();c.ellipse(x,y-42,44,20+Math.sin(t*3+x)*2,0,Math.PI,0);ol(c,food,8);}c.beginPath();c.roundRect(x-50,y-44,100,44,9);ol(c,STEEL,9);};
  if(open){box(-62,0,'#FFFFFF');box(62,0,COL.yellow);box(0,14,'#4FAE3C');}else{for(let i=0;i<3;i++)box(0,-i*42);c.beginPath();c.moveTo(-58,-4);c.lineTo(-58,-142);c.arc(0,-142,58,Math.PI,0);c.lineTo(58,-4);c.lineWidth=8;c.strokeStyle=COL.ink;c.stroke();}}

// ---- added with 009: arrow that spears a cork, trumpet pop-gun, floppy-hat gunman, kite, moth
/** arrow pointing right, tip at 0,0, 230 long */
export function arrow9(c:C2){c.save();c.lineCap='round';c.lineJoin='round';
  for(const [w,k] of [[26,COL.cream],[17,COL.ink],[8,'#E9A24B']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-216,0);c.lineTo(-26,0);c.stroke();}
  c.beginPath();c.moveTo(0,0);c.lineTo(-44,-21);c.lineTo(-33,0);c.lineTo(-44,21);c.closePath();c.lineWidth=16;c.strokeStyle=COL.cream;c.stroke();ol(c,STEEL,7);
  for(const s of[-1,1]){c.beginPath();c.moveTo(-218,0);c.lineTo(-234,s*24);c.lineTo(-194,s*24);c.lineTo(-172,0);c.closePath();ol(c,COL.coral,6);}c.restore();}
/** cork flying to the left, front face at 0,0, 84 long */
export function cork9(c:C2){c.save();c.lineJoin='round';c.beginPath();c.moveTo(0,-23);c.lineTo(78,-29);c.quadraticCurveTo(88,0,78,29);c.lineTo(0,23);c.quadraticCurveTo(-7,0,0,-23);c.closePath();c.lineWidth=17;c.strokeStyle=COL.cream;c.stroke();ol(c,'#D89A55',8);
  c.fillStyle='#8A4B1B';for(const [x,y,r] of [[20,-9,4],[44,10,5],[60,-12,4],[30,12,3],[70,6,3]]){c.beginPath();c.arc(x,y,r,0,7);c.fill();}c.restore();}
/** invented pop-gun like a brass trumpet, hand at 0,0, mouth at 0,-118. load = cork in the mouth */
export function popGun(c:C2,load:boolean,hot=0){c.save();c.lineJoin=c.lineCap='round';if(load){c.save();c.translate(0,-160);c.rotate(Math.PI/2);cork9(c);c.restore();}
  c.beginPath();c.roundRect(-12,-12,48,26,11);ol(c,'#8A3B12',7);c.beginPath();c.roundRect(-17,-74,34,74,12);ol(c,COL.blue,8);c.fillStyle=COL.cream;c.fillRect(-13,-48,26,9);
  c.beginPath();c.moveTo(-13,-70);c.quadraticCurveTo(-15,-98,-46-hot*10,-118);c.lineTo(46+hot*10,-118);c.quadraticCurveTo(15,-98,13,-70);c.closePath();ol(c,COL.yellow,8);
  c.beginPath();c.arc(25,-40,11,0,7);c.lineWidth=7;c.strokeStyle=COL.ink;c.stroke();c.restore();}
/** the gunman: cream, floppy blue hat, drooping moustache, coral waistcoat */
export const topiwala=(t:number,o:Partial<Skin>={}):Skin=>({body:COL.cream,edge:COL.ink,ink:COL.ink,E:9,m:.3,
  vest:c=>{c.fillStyle='#7A3FD1';c.fillRect(-60,-130,120,96);c.fillStyle=COL.yellow;for(const y of[-104,-78,-52]){c.beginPath();c.arc(12,y,5,0,7);c.fill();}},
  hat:c=>{const w=Math.sin(t*8)*4;c.strokeStyle=COL.ink;c.lineCap='round';c.lineWidth=12;c.beginPath();c.moveTo(17,13);c.quadraticCurveTo(0,10,-8,32);c.moveTo(17,13);c.quadraticCurveTo(36,10,43,32);c.stroke();
    c.beginPath();c.moveTo(-88,-10+w);c.quadraticCurveTo(-52,-34,-42,-34);c.quadraticCurveTo(-40,-92,4,-88);c.quadraticCurveTo(44,-86,44,-34);c.quadraticCurveTo(66,-32,94,-14-w);c.quadraticCurveTo(0,-30,-88,-10+w);c.closePath();c.lineWidth=20;c.strokeStyle=COL.cream;c.stroke();ol(c,COL.blue,8);
    c.save();c.clip();c.fillStyle=COL.yellow;c.fillRect(-44,-48,90,13);c.restore();},...o});
/** paper kite, centre 0,0 */
export function kite9(c:C2,t:number){c.save();c.lineJoin='round';c.strokeStyle=COL.cream;c.lineWidth=7;c.beginPath();c.moveTo(0,74);c.quadraticCurveTo(Math.sin(t*9)*40,130,Math.sin(t*9+1)*34,190);c.stroke();
  c.beginPath();c.moveTo(0,-78);c.lineTo(72,0);c.lineTo(0,78);c.lineTo(-72,0);c.closePath();ol(c,'#D6408F',9);c.beginPath();c.moveTo(0,-78);c.lineTo(72,0);c.lineTo(0,0);c.closePath();c.fillStyle=COL.yellow;c.fill();c.lineWidth=6;c.strokeStyle=COL.ink;c.beginPath();c.moveTo(0,-78);c.lineTo(0,78);c.moveTo(-72,0);c.quadraticCurveTo(0,-40,72,0);c.stroke();c.restore();}
/** moth */
export function moth9(c:C2,t:number){const f=.35+.65*Math.abs(Math.sin(t*30));c.save();for(const s of[-1,1]){c.save();c.scale(s*f,1);c.beginPath();c.ellipse(20,-8,22,15,-.5,0,7);ol(c,COL.cream,6);c.beginPath();c.ellipse(14,12,13,10,.5,0,7);ol(c,COL.cream,6);c.restore();}c.beginPath();c.ellipse(0,0,6,17,0,0,7);c.fillStyle=COL.ink;c.fill();c.restore();}

// ---- added with 010: phone with one big aeroplane button, samosa, Nari as an aeroplane, samosa stall
export const T10:Record<string,Pose>={
  sprint:[58,-34,30,20,-40,-70,96,-40,-10,-62],
  wings:[0,-6,90,92,-90,-92,10,6,-12,-10],
  plane:[0,-42,90,96,-90,-96,10,4,-14,-10],
  brag:[-4,2,96,120,-40,20,14,4,-14,-16],
  showUp:[-8,-6,104,166,-44,40,8,3,-8,-8],
  hips:[4,2,40,-60,-46,50,10,4,-10,-12],
};
/** generic aeroplane seen from above, nose up, about 2 units wide */
export function planeShape(c:C2,s:number){c.beginPath();for(const [x,y] of [[0,-1],[.13,-.8],[.15,-.3],[1,.22],[1,.42],[.15,.16],[.11,.66],[.4,.9],[.4,1.04],[0,.92],[-.4,1.04],[-.4,.9],[-.11,.66],[-.15,.16],[-1,.42],[-1,.22],[-.15,-.3],[-.13,-.8]])c.lineTo(x*s,y*s);c.closePath();}
/** invented phone, centre 0,0, 300 x 540. press 0..1, on = mode is on */
export function phone10(c:C2,bat:number,press=0,on=false){c.save();c.lineJoin='round';c.beginPath();c.roundRect(-150,-270,300,540,44);ol(c,COL.cream,22);c.beginPath();c.roundRect(-126,-244,252,488,26);c.fillStyle=on?COL.deep:COL.blue;c.fill();
  c.fillStyle=COL.cream;c.font='74px Anton';c.textAlign='right';c.textBaseline='middle';c.fillText(bat+'%',22,-186);c.strokeStyle=COL.cream;c.lineWidth=7;c.beginPath();c.roundRect(38,-212,66,44,8);c.stroke();c.fillRect(107,-200,8,20);c.fillStyle=COL.coral;c.fillRect(45,-205,Math.max(8,52*bat/100),30);
  const k=1-press*.12;c.save();c.translate(0,50);c.beginPath();c.arc(0,12,108,0,7);c.fillStyle=COL.ink;c.fill();c.translate(0,press*12);c.scale(k,k);c.beginPath();c.arc(0,0,106,0,7);ol(c,on?COL.yellow:COL.coral,10);c.rotate(.6);planeShape(c,66);c.fillStyle=on?COL.ink:COL.cream;c.fill();c.restore();c.restore();}
/** samosa, centre 0,0, about 100 wide */
export function samosa10(c:C2,s=1){c.save();c.scale(s,s);c.lineJoin='round';c.beginPath();c.moveTo(0,-50);c.quadraticCurveTo(34,-12,56,34);c.quadraticCurveTo(0,52,-56,34);c.quadraticCurveTo(-34,-12,0,-50);c.closePath();ol(c,'#F0A02C',11);c.strokeStyle='#B5652A';c.lineWidth=6;c.lineCap='round';c.beginPath();for(let i=-3;i<4;i++){c.moveTo(i*14,24-Math.abs(i));c.lineTo(i*14+4,36-Math.abs(i)*1.5);}c.moveTo(-4,-26);c.quadraticCurveTo(-8,-6,-22,8);c.stroke();c.restore();}
/** Nari's skin with a propeller on her hair bun. k 0..1 = how far it has popped out */
export const nariPlane=(t:number,sig:number,k:number,food=false,o:Partial<Skin>={}):Skin=>{const n=nari(t,sig,o);return {...n,hat:c=>{n.hat!(c);if(k>0){c.save();c.translate(-6,-50);c.scale(k,k);c.strokeStyle=COL.ink;c.lineWidth=12;c.beginPath();c.moveTo(0,0);c.lineTo(0,-34);c.stroke();const w=96*(.35+.65*Math.abs(Math.sin(t*34)));c.globalAlpha=.35;c.fillStyle=COL.cream;c.beginPath();c.ellipse(0,-36,104,20,0,0,7);c.fill();c.globalAlpha=1;c.beginPath();c.ellipse(-w/2,-36,w/2,12,0,0,7);ol(c,COL.coral,9);c.beginPath();c.ellipse(w/2,-36,w/2,12,0,0,7);ol(c,COL.coral,9);c.beginPath();c.arc(0,-36,13,0,7);ol(c,COL.yellow,8);c.restore();}
  if(food){c.save();c.translate(50,24);c.rotate(1.3);samosa10(c,.78);c.restore();}}};};
/** Nari flying head first. x,y = shoulders, dir = flight direction, climb in radians (+ = nose up) */
export function flyNari(c:C2,x:number,y:number,s:number,dir:number,climb:number,t:number,o:{food?:boolean,face?:Skin['face'],sig?:number}={}){const p=[...T10.plane];p[2]+=Math.sin(t*21)*4;p[4]+=Math.cos(t*19)*4;p[7]+=Math.sin(t*13)*8;p[9]+=Math.cos(t*13)*8;
  return floater(c,x,y,s,dir,dir*(Math.PI/2-climb),p,nariPlane(t,o.sig??0,1,o.food,{face:o.face??'scared'}));}
/** samosa stall, front edge centre at x, ground g. Draw the owner between back and front */
export function stall10(c:C2,x:number,g:number,part:'back'|'front',t:number){c.save();c.translate(x,g);c.lineJoin='round';
  if(part==='back'){c.fillStyle='#8B2D1C';c.fillRect(-230,-560,460,560);c.fillStyle=COL.ink;for(const s of[-1,1])c.fillRect(s*236-13,-600,26,600);}
  else{c.beginPath();c.rect(-265,-170,530,170);ol(c,COL.yellow,11);c.fillStyle=COL.coral;for(let i=0;i<5;i++)c.fillRect(-250+i*108,-140,54,132);c.beginPath();c.rect(-285,-200,570,34);ol(c,COL.cream,11);
    for(let i=0;i<6;i++){c.beginPath();c.moveTo(-300+i*100,-640);c.lineTo(-200+i*100,-640);c.lineTo(-200+i*100,-540);c.arc(-250+i*100,-540,50,0,Math.PI);c.closePath();ol(c,i%2?COL.cream:COL.coral,9);}}
  c.restore();}

// ---- added with 013: Ek Dandi, a stick-loving dog, headband fighters, scribble brawl
/** Ek Dandi: one straight line, foot at x,y. ang in degrees, 0 = upright, + = leaning right. turn 0..1 = how much of his flat side we see, 0 = gone. look = [x,y] -1..1, lid 0 open..1 shut, big = size of the eyes */
export function dandi(c:C2,x:number,y:number,ang:number,o:{len?:number,turn?:number,look?:number[],lid?:number,big?:number,wd?:number}={}){
  const L=o.len??380,k=o.turn??1,W=(o.wd??38)*Math.max(0,k);if(k<=.004)return;const lk=o.look??[0,0],lid=o.lid??0,b=o.big??1;
  c.save();c.translate(x,y);c.rotate(ang*D);const e=Math.min(9,2+W*.2);
  c.fillStyle=COL.ink;c.beginPath();c.roundRect(-W/2-e,-L-e,W+2*e,L+2*e,Math.min(13,W/2+e));c.fill();c.fillStyle=COL.coral;c.beginPath();c.roundRect(-W/2,-L,W,L,Math.min(7,W/2));c.fill();
  if(k>.5){c.fillStyle='rgba(255,255,255,.28)';c.fillRect(-W/2+4,-L*.72,5,L*.66);}
  c.save();c.translate(0,-L+52);c.scale(Math.max(.02,k),1);for(const s of[-1,1]){c.save();c.translate(s*12.5*Math.max(1,b*.92),0);c.beginPath();c.ellipse(0,0,12*b,Math.max(2.5,15*b*(1-lid)),0,0,7);c.lineWidth=6;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#FFFFFF';c.fill();
    if(lid<.8){c.beginPath();c.ellipse(lk[0]*5*b,lk[1]*6*b+lid*3,6.4,6.4*Math.min(1,1.5*(1-lid)),0,0,7);c.fillStyle=COL.ink;c.fill();}c.restore();}c.restore();c.restore();}
/** glint that runs along the edge when he turns away. u = seconds since he was gone */
export function ting(c:C2,x:number,y:number,ang:number,u:number,len=380){if(u<-.02||u>.4)return;const k=cl((u+.02)/.42),r=(1-k)*135;c.save();c.translate(x,y);c.rotate(ang*D);c.translate(0,-len*.5-len*.35*k);c.rotate(k*1.5);
  for(const [q,f] of [[1.35,COL.ink],[1,COL.yellow]] as [number,string][]){c.fillStyle=f;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,R=(i%2?.26:1)*r*q;c.lineTo(Math.cos(a)*R,Math.sin(a)*R);}c.closePath();c.fill();}c.restore();}
/** black fighter with a coloured headband and belt */
export const bandGoon=(t:number,col:string,o:Partial<Skin>={}):Skin=>({body:COL.ink,edge:COL.cream,ink:COL.cream,E:7,m:.42,
  behind:(c,n)=>{},vest:c=>{c.fillStyle=col;c.fillRect(-60,-20,120,22);},
  hat:c=>{const w=Math.sin(t*11)*8;c.fillStyle=col;c.save();c.beginPath();c.arc(0,0,47,0,7);c.clip();c.fillRect(-50,-39,100,19);c.restore();
    for(const d of[0,18]){c.beginPath();c.moveTo(-40,-32);c.quadraticCurveTo(-66,-44+d+w,-92+d*.4,-30+d*1.6-w);c.lineTo(-84+d*.4,-14+d*1.6-w);c.quadraticCurveTo(-62,-26+d+w,-40,-20);c.closePath();c.fill();}},...o});
/** small brown street dog, feet at x,g, faces dir. step = run phase, tail = wag phase, tilt = head in radians, mouth 0..1 open, shut = eyes closed. inMouth draws in the mouth, origin = mouth. Returns the mouth position */
export function dog13(c:C2,x:number,g:number,s:number,dir:number,o:{step?:number,tail?:number,tilt?:number,mouth?:number,shut?:boolean,happy?:boolean,ear?:number,low?:number,sit?:number,inMouth?:(c:C2)=>void}={}){
  const F='#D98A45',F2='#A85F25',b=o.step!==undefined?Math.abs(Math.sin(o.step))*14:0,low=o.low??0,si=o.sit??0,line=(p:number[][],w:number,k:string)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();};
  c.save();c.translate(x,g-b);c.scale(s*dir,s);c.lineCap=c.lineJoin='round';
  const tw=Math.sin(o.tail??0)*.75;for(const [w,k] of [[34,COL.ink],[18,F]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-92,-100+si*50);c.quadraticCurveTo(-130,-130+si*50,-128+Math.sin(tw)*62,-190+si*46+Math.abs(tw)*16);c.stroke();}
  const lg=(px:number,ph:number,k:string)=>{const a=o.step!==undefined?Math.sin(o.step+ph)*34:0,l=[[px,-66],[px+a*.5+(si&&px<0?20:0),-34],[px+a+(si&&px<0?34:0),-10+(o.step!==undefined?b*.7:0)]];line(l,38,COL.ink);line(l,22,k);};
  lg(-58,0,F2);lg(44,2.4,F2);
  const body=()=>{c.beginPath();c.moveTo(-92,-92+si*44);c.quadraticCurveTo(-90,-134+si*44,-40,-130+si*20);c.lineTo(40,-140+low*14);c.quadraticCurveTo(84,-130,72,-80);c.quadraticCurveTo(40,-48,-40,-54);c.quadraticCurveTo(-96,-50,-92,-92+si*44);c.closePath();};
  body();c.lineWidth=18;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=F;c.fill();c.save();body();c.clip();c.fillStyle='#FFFFFF';c.beginPath();c.ellipse(70,-78,34,40,0,0,7);c.fill();c.fillStyle=F2;c.beginPath();c.ellipse(-46,-126+si*30,34,20,.2,0,7);c.fill();c.restore();
  lg(-78,3,F);lg(62,.4,F);
  const hx=70,hy=-172+low*62;c.save();c.translate(hx,hy);c.rotate(o.tilt??0);const e=o.ear??0,m=o.mouth??0;
  // jaw, then the thing in the mouth, then the snout
  c.save();c.translate(20,18);c.rotate(m*.62);c.beginPath();c.roundRect(-10,-4,66,24,12);c.lineWidth=16;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#FFFFFF';c.fill();if(m>.2||o.happy){c.fillStyle='#FF7C9C';c.beginPath();c.ellipse(34,4,20,8,0,0,7);c.fill();}c.restore();
  if(o.inMouth){c.save();c.translate(62,20);c.scale(dir,1);c.rotate(-(o.tilt??0)*dir);c.scale(1/s,1/s);o.inMouth(c);c.restore();}
  c.beginPath();c.arc(0,-8,52,0,7);c.lineWidth=16;c.strokeStyle=COL.ink;c.stroke();c.beginPath();c.roundRect(4,-20,88,38,19);c.stroke();c.fillStyle=F;c.beginPath();c.arc(0,-8,52,0,7);c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.roundRect(4,-20,88,38,19);c.fill();
  c.fillStyle=COL.ink;c.beginPath();c.ellipse(86,-18,16,13,0,0,7);c.fill();
  if(o.shut||o.happy){c.strokeStyle=COL.ink;c.lineWidth=7;c.beginPath();if(o.happy)c.arc(18,-32,11,Math.PI,0);else c.arc(18,-38,11,0,Math.PI);c.stroke();}else{c.fillStyle='#FFFFFF';c.beginPath();c.ellipse(18,-36,14,17,0,0,7);c.lineWidth=5;c.strokeStyle=COL.ink;c.stroke();c.fill();c.fillStyle=COL.ink;c.beginPath();c.arc(22,-34,8.5,0,7);c.fill();}
  c.save();c.translate(-26,-44);c.rotate(-.25-e*1.1);c.beginPath();c.moveTo(-20,0);c.quadraticCurveTo(-44,40,-26,66);c.quadraticCurveTo(4,62,18,6);c.closePath();c.lineWidth=14;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=F2;c.fill();c.restore();
  c.restore();c.restore();
  const ti=o.tilt??0,X=hx+62*Math.cos(ti)-20*Math.sin(ti),Y=hy+62*Math.sin(ti)+20*Math.cos(ti);return [x+X*s*dir,g-b+Y*s];}
/** a brawl as a child's scribble: k 0..1 grows. Fists, feet and stars look out of it */
export function scribble(c:C2,x:number,y:number,r:number,t:number,k:number,cols:string[]){const f=Math.floor(t*14),h=(i:number)=>{const q=Math.sin(i*127.1+f*31.7+3)*43758.5453;return q-Math.floor(q);};
  c.save();c.translate(x,y);c.scale(k,k);c.lineCap=c.lineJoin='round';
  for(let i=0;i<9;i++){const a=i*.7+Math.sin(t*9+i*2)*.4,R=r*(1.02+.22*Math.sin(t*15+i*1.9)),p=[Math.cos(a)*R*1.08,Math.sin(a)*R*.9],q=[Math.cos(a)*r*.5,Math.sin(a)*r*.5];for(const [w,kc] of [[44,COL.cream],[28,COL.ink]] as [number,string][]){c.strokeStyle=c.fillStyle=kc;c.lineWidth=w;c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(p[0],p[1]);c.stroke();if(i%3===2){c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]-Math.sin(a)*34,p[1]+Math.cos(a)*34);c.stroke();}else{c.beginPath();c.arc(p[0],p[1],w*.72,0,7);c.fill();}}}
  c.fillStyle='#FFFFFF';c.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,R=r*(.93+.1*Math.sin(a*7+f));c.lineTo(Math.cos(a)*R*1.08,Math.sin(a)*R*.88);}c.fill();
  for(let j=0;j<11;j++){c.strokeStyle=j%2?COL.ink:cols[(j/2)%cols.length];c.lineWidth=j%2?12:15;c.beginPath();const pt=(i:number)=>{const a=h(j*31+i)*6.28,R=r*Math.sqrt(h(j*17+i+300))*.98;return [Math.cos(a)*R*1.08,Math.sin(a)*R*.9];};let u=pt(0);c.moveTo(u[0],u[1]);for(let i=1;i<17;i++){const v=pt(i),n=pt(i+1);c.quadraticCurveTo(v[0],v[1],(v[0]+n[0])/2,(v[1]+n[1])/2);}c.stroke();}
  for(let i=0;i<6;i++){const u=(t*1.9+i/6)%1,a=i*2.3+Math.floor(t*1.9+i/6)*1.1,R=r*(.8+u*.9),z=48*Math.sin(Math.PI*u);c.save();c.translate(Math.cos(a)*R,Math.sin(a)*R*.85);c.rotate(t*6+i);c.beginPath();for(let n=0;n<10;n++){const b=n*Math.PI/5,q=n%2?z*.45:z;c.lineTo(Math.cos(b)*q,Math.sin(b)*q);}c.closePath();c.lineWidth=12;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=COL.yellow;c.fill();c.restore();}
  c.restore();}

// ---- added with 014: a small boy, the groom, a board of light bulbs, sweets, plates
export type KidFace='grin'|'what'|'sly'|'talk'|'chew'|'happy';
/** the small boy (use figure with s about .58): big round head, tuft of hair, green kurta. front = looks at the viewer, puff 0..1 = full cheeks, frost 0..1 = ice on the tuft */
export const kid14=(t:number,o:{face?:KidFace,front?:boolean,puff?:number,frost?:number}&Omit<Partial<Skin>,'face'>={}):Skin=>{const {face='grin',front=false,puff=0,frost=0,...r}=o;return {body:COL.cream,edge:COL.ink,E:15,m:.28,
  vest:c=>{c.fillStyle='#2FC79A';c.fillRect(-60,-130,120,134);c.fillStyle=COL.yellow;c.fillRect(-4,-130,9,78);c.fillRect(-60,-12,120,14);},
  hat:c=>{const X=front?0:15;c.lineCap='round';c.lineJoin='round';
    for(const s of front?[-1,1]:[-1]){c.beginPath();c.arc(s*66,-8,17,0,7);ol(c,COL.cream,13);}
    c.beginPath();c.arc(0,-18,70,0,7);ol(c,COL.cream,15);
    if(puff>0)for(const s of[-1,1]){c.beginPath();c.arc(X+s*46,16,31*puff,0,7);ol(c,COL.cream,9);c.beginPath();c.arc(X+s*38,12,27*puff,0,7);c.fillStyle=COL.cream;c.fill();}
    c.fillStyle=COL.ink;c.beginPath();c.arc(0,-18,74,Math.PI*1.03,Math.PI*1.97);c.quadraticCurveTo(40,-62,X-2,-58);c.quadraticCurveTo(-40,-56,-73,-24);c.closePath();c.fill();
    c.strokeStyle=COL.ink;c.lineWidth=13;for(const [a,b] of [[-20,-26],[2,-34],[24,-24]]){c.beginPath();c.moveTo(a*.4,-86);c.quadraticCurveTo(a*.8,-86+b*.8,a+Math.sin(t*6+a)*4,-90+b);c.stroke();}
    if(frost>0){c.save();c.translate(2,-104);c.scale(frost,frost);c.beginPath();c.moveTo(-40,18);c.lineTo(-30,-14);c.lineTo(-12,2);c.lineTo(2,-34);c.lineTo(16,2);c.lineTo(34,-12);c.lineTo(42,18);c.closePath();ol(c,ICE,9);c.restore();}
    c.fillStyle='rgba(255,91,61,.45)';for(const s of[-1,1]){c.beginPath();c.arc(X+s*41,10,12,0,7);c.fill();}
    c.fillStyle=c.strokeStyle=COL.ink;c.lineWidth=8;const w=face==='what';
    for(const s of[-1,1]){const x=X+s*24;if(face==='happy'||face==='chew'){c.beginPath();c.arc(x,-10,12,Math.PI*1.08,-.08*Math.PI);c.stroke();}
      else{c.beginPath();c.ellipse(x,-16,w?13:11,w?17:face==='sly'?9:14,0,0,7);c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.arc(x+4,-21,4.5,0,7);c.fill();c.fillStyle=COL.ink;}
      if(face==='sly'){c.beginPath();c.moveTo(x-14,-36+s*5);c.lineTo(x+14,-36-s*5);c.stroke();}}
    c.beginPath();if(face==='talk'){c.ellipse(X,22,15,7+9*Math.abs(Math.sin(t*13)),0,0,7);c.fill();}
    else if(face==='what'){c.arc(X,24,8,0,7);c.fill();}else if(face==='chew'){c.ellipse(X+Math.sin(t*16)*4,22,11,4+3*Math.sin(t*16),0,0,7);c.fill();}
    else if(face==='happy'){c.arc(X,14,20,0,Math.PI);c.closePath();c.fill();}else{c.arc(X+(face==='sly'?8:0),10,17,.15,Math.PI-(face==='sly'?1.1:.15));c.stroke();}},...r};};
/** n fingers held up, for `held` */
export const fingers14=(n:number)=>(c:C2)=>{c.lineCap='round';for(const [w,k] of [[34,COL.ink],[14,COL.cream]] as [number,string][])for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.42;c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(Math.sin(a)*14,-Math.cos(a)*10);c.lineTo(Math.sin(a)*66,-Math.cos(a)*66);c.stroke();}};
/** wedding plate, held flat. food 0..1 */
export function thali14(c:C2){c.save();c.beginPath();c.ellipse(18,-12,58,13,0,0,7);ol(c,'#FFFFFF',8);c.beginPath();c.ellipse(18,-14,34,6,0,0,7);c.lineWidth=4;c.strokeStyle='#B9C2E8';c.stroke();c.restore();}
/** the groom: gold coat, flower garland, and a stethoscope between the flowers. Always drawn with it */
export const dulha14=(o:Partial<Skin>={}):Skin=>({body:COL.cream,edge:COL.ink,E:11,m:.85,
  vest:c=>{c.fillStyle='#E8A91C';c.fillRect(-60,-130,120,134);c.fillStyle='#C27F0A';c.fillRect(-3,-130,6,134);
    const U=(k:number)=>{const a=Math.PI*k;return [Math.cos(a)*37,-120+Math.sin(a)*66];};
    c.lineCap='round';for(const [w,k] of [[15,COL.ink],[7,'#DCE6FF']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-16,-124);c.quadraticCurveTo(-15,-84,0,-70);c.quadraticCurveTo(15,-84,16,-124);c.moveTo(0,-70);c.lineTo(0,-30);c.stroke();}
    for(let i=0;i<=12;i++){const [x,y]=U(i/12);c.beginPath();c.arc(x,y,9.5,0,7);c.lineWidth=4;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=i%2?COL.coral:'#FFE46B';c.fill();}
    c.beginPath();c.arc(0,-24,17,0,7);ol(c,'#DCE6FF',7);c.beginPath();c.arc(0,-24,7,0,7);c.fillStyle=COL.blue;c.fill();},
  hat:c=>{c.fillStyle=COL.ink;c.beginPath();c.arc(0,-6,50,Math.PI*.95,Math.PI*1.93);c.quadraticCurveTo(28,-44,6,-32);c.quadraticCurveTo(-22,-24,-32,-6);c.quadraticCurveTo(-34,8,-49,8);c.closePath();c.fill();
    c.beginPath();c.moveTo(16,10);c.quadraticCurveTo(0,8,-6,18);c.quadraticCurveTo(8,20,16,15);c.quadraticCurveTo(26,20,38,18);c.quadraticCurveTo(32,8,16,10);c.fill();},...o});
/** one gulab jamun, centre 0,0 */
export function gulab14(c:C2,r=24){c.beginPath();c.arc(0,0,r,0,7);ol(c,'#8A3B12',7);c.fillStyle='#C9662A';c.beginPath();c.arc(-r*.12,-r*.15,r*.68,0,7);c.fill();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.ellipse(-r*.34,-r*.42,r*.24,r*.13,-.6,0,7);c.fill();}
/** line art out of light bulbs. path builds the whole path once */
export function led14(c:C2,col:string,t:number,path:()=>void,w=15,gap=25){c.save();c.lineCap='round';c.lineJoin='round';path();
  c.setLineDash([.1,gap]);c.globalAlpha=.22;c.strokeStyle=col;c.lineWidth=w*2.5;c.stroke();c.globalAlpha=1;c.lineWidth=w;c.stroke();
  c.setLineDash([.1,gap*3-.1]);c.lineDashOffset=-Math.floor(t*7)*gap;c.strokeStyle='#FFFFFF';c.lineWidth=w*.7;c.stroke();c.restore();}

// ---- added with 016: Somwaar Singh from the front as a giant, his hands, tiny gang men, ribbed tea glass, spoon, matchstick, kettle arm
const oL=(c:C2,f:string,w:number)=>{c.lineWidth=w;c.strokeStyle=COL.ink;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
/** body of the giant. x,y = middle of the shoulder line. pow 1 = full strength, 0 = no tea */
export function singhBody16(c:C2,x:number,y:number,s:number,pow:number,t:number,back=false){c.save();c.translate(x,y);c.scale(s,s);const W=lerp(165,325,pow),w=Math.sin(t*4)*10*pow;
  const cape=(k:number)=>{c.beginPath();c.moveTo(-W*.5,-40);c.quadraticCurveTo(-W-60*pow,10,-W-lerp(-20,110,pow)+w,700);c.lineTo(W+lerp(-20,110,pow)+w,700);c.quadraticCurveTo(W+60*pow,10,W*.5,-40);c.closePath();oL(c,COL.yellow,k);};
  if(!back)cape(18);
  c.beginPath();c.moveTo(-W*.35,-60);c.quadraticCurveTo(-W,-50,-W,60);c.lineTo(-W*.68,700);c.lineTo(W*.68,700);c.lineTo(W,60);c.quadraticCurveTo(W,-50,W*.35,-60);c.closePath();oL(c,COL.cream,18);
  c.strokeStyle='rgba(11,15,46,.55)';c.lineWidth=11;c.lineCap='round';c.beginPath();for(const k of[-1,1]){c.moveTo(k*18,150);c.quadraticCurveTo(k*W*.5,lerp(200,185,pow),k*W*.7,lerp(170,90,pow));}c.moveTo(0,70);c.lineTo(0,330);c.stroke();
  if(back)cape(18);else{c.beginPath();c.moveTo(-W*.5,-52);c.quadraticCurveTo(0,60,W*.5,-52);c.lineTo(W*.42,-74);c.quadraticCurveTo(0,20,-W*.42,-74);c.closePath();oL(c,COL.yellow,14);}
  c.restore();}
export type Mouth16='shut'|'talk'|'o'|'pucker'|'laugh'|'smile'|'sad';
/** head of the giant, centre x,y, radius 170 */
export function singhHead16(c:C2,x:number,y:number,s:number,o:{t:number,pow:number,look?:number[],lid?:number,mouth?:Mouth16,tilt?:number,back?:boolean,brow?:number,big?:number}){const {t,pow}=o,lk=o.look??[0,0],lid=o.lid??0,b=o.big??1,m=o.mouth??'shut',br=o.brow??0;
  c.save();c.translate(x,y);c.rotate(o.tilt??0);c.scale(s,s);c.lineCap=c.lineJoin='round';
  const tache=()=>{const d=lerp(120,-70,pow),e=lerp(150,235,pow);c.beginPath();c.moveTo(0,42);for(const k of[1,-1]){if(k<0)c.moveTo(0,42);c.bezierCurveTo(k*60,14,k*120,40,k*e,64+d);c.bezierCurveTo(k*(e-lerp(10,70,pow)),76+d*.5,k*120,122+Math.max(0,d)*.35,0,84);}c.closePath();c.lineWidth=10;c.strokeStyle=COL.cream;c.stroke();c.fillStyle=COL.ink;c.fill();};
  if(o.back)tache();
  for(const k of[-1,1]){c.beginPath();c.ellipse(k*170,6,30,44,0,0,7);oL(c,COL.cream,16);}
  c.beginPath();c.ellipse(0,0,170,178,0,0,7);oL(c,COL.cream,18);
  if(o.back){c.strokeStyle='rgba(11,15,46,.5)';c.lineWidth=11;c.beginPath();c.moveTo(-60,120);c.quadraticCurveTo(0,140,60,120);c.moveTo(-46,92);c.quadraticCurveTo(0,108,46,92);c.stroke();c.restore();return;}
  c.fillStyle='rgba(255,91,61,.35)';for(const k of[-1,1]){c.beginPath();c.arc(k*112,52,30,0,7);c.fill();}
  for(const k of[-1,1]){const X=k*62,rx=44*b,ry=52*b;c.save();c.translate(X,-34);c.beginPath();c.ellipse(0,0,rx,ry,0,0,7);c.fillStyle='#FFFFFF';c.fill();c.save();c.clip();
    c.fillStyle=COL.ink;c.beginPath();c.arc(lk[0]*21*b,lk[1]*25*b,24*Math.sqrt(b),0,7);c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.arc(lk[0]*21*b-8,lk[1]*25*b-9,8,0,7);c.fill();
    if(lid>0){c.fillStyle='#F0D9AE';c.fillRect(-90,-ry-4,180,ry*2*lid+4);c.fillStyle=COL.ink;c.fillRect(-90,-ry+ry*2*lid-5,180,10);}c.restore();c.beginPath();c.ellipse(0,0,rx,ry,0,0,7);c.lineWidth=11;c.strokeStyle=COL.ink;c.stroke();
    c.lineWidth=24;c.beginPath();c.moveTo(-k*36,-ry-18+br*-20);c.lineTo(k*44,-ry-22+br*14);c.stroke();c.restore();}
  c.lineWidth=12;c.beginPath();c.arc(0,10,20,.2,Math.PI-.2);c.stroke();
  c.fillStyle=COL.ink;c.beginPath();if(m==='talk'){c.ellipse(0,116,46,14+20*Math.abs(Math.sin(t*14)),0,0,7);c.fill();}else if(m==='o'){c.ellipse(0,122,26,32,0,0,7);c.fill();}
  else if(m==='laugh'){c.arc(0,98,56,0,Math.PI);c.closePath();c.fill();c.fillStyle=COL.coral;c.beginPath();c.ellipse(0,136,30,14,0,0,7);c.fill();}
  else if(m==='smile'){c.arc(0,84,48,.4,Math.PI-.4);c.stroke();}else if(m==='sad'){c.arc(0,152,34,Math.PI+.5,-.5);c.stroke();}
  else if(m==='pucker'){for(const [r,f] of [[46,COL.coral],[17,COL.ink]] as [number,string][]){c.beginPath();c.ellipse(0,124,r*1.1,r,0,0,7);oL(c,f,r>20?11:1);}c.strokeStyle='rgba(11,15,46,.6)';c.lineWidth=6;for(let i=0;i<6;i++){const a=i*Math.PI/3+.5;c.beginPath();c.moveTo(Math.cos(a)*25,124+Math.sin(a)*23);c.lineTo(Math.cos(a)*38,124+Math.sin(a)*34);c.stroke();}}
  tache();c.restore();}
/** arm from shoulder to hand, one bend. b = how far the elbow stands out */
export function arm16(c:C2,a:number[],h:number[],w:number,b:number){const mx=(a[0]+h[0])/2,my=(a[1]+h[1])/2,l=Math.hypot(h[0]-a[0],h[1]-a[1])||1,e=[mx-(h[1]-a[1])/l*b,my+(h[0]-a[0])/l*b];c.lineCap=c.lineJoin='round';for(const [k,f] of [[34,COL.ink],[0,COL.cream]] as [number,string][]){c.strokeStyle=f;c.lineWidth=w+k;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(e[0],e[1]);c.lineTo(h[0],h[1]);c.stroke();}}
/** giant hand, wrist at 0,0, fingers to the right. curl 0 flat, 1 fist. walk = phase of creeping fingers */
export function hand16(c:C2,x:number,y:number,rot:number,s:number,o:{point?:boolean,curl?:number,walk?:number}={}){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,Math.abs(s));c.lineCap='round';const cu=o.curl??0;
  const fg=(i:number,pass:number)=>{const y0=-54+i*36,L=(o.point?(i===0?150:34):lerp(120-Math.abs(i-1.3)*12,30,cu)),w=o.walk===undefined?0:Math.sin(o.walk+i*1.6)*20;c.beginPath();c.moveTo(86,y0);c.quadraticCurveTo(86+L*.6,y0-14+w*1.2-(o.walk===undefined?0:26),86+L,y0+(o.walk===undefined?0:14)+w);c.lineWidth=pass?34:58;c.strokeStyle=pass?COL.cream:COL.ink;c.stroke();};
  c.beginPath();c.ellipse(46,0,76,80,0,0,7);oL(c,COL.cream,24);for(let i=0;i<4;i++){fg(i,0);fg(i,1);}c.beginPath();c.ellipse(40,0,70,72,0,0,7);c.fillStyle=COL.cream;c.fill();
  for(const p of[0,1]){c.beginPath();c.moveTo(20,62);c.lineTo(o.point||cu>.5?74:104,o.point||cu>.5?58:92);c.lineWidth=p?36:60;c.strokeStyle=p?COL.cream:COL.ink;c.stroke();}c.restore();}
export const CAP16=[COL.yellow,COL.coral,'#5B7BFF','#FFFFFF','#FF8FD0','#17B53A','#B06CFF',COL.coral,'#5B7BFF','#FFFFFF','#FF8FD0','#B06CFF'];
/** man i of the gang: 0 = leader with the crown, 5 = the only green cap */
export const gang16=(i:number,o:Partial<Skin>={}):Skin=>({body:COL.ink,edge:COL.cream,ink:COL.cream,E:15,m:.25,hat:c=>{
  if(i===0){c.beginPath();c.moveTo(-46,-26);c.lineTo(-56,-96);c.lineTo(-26,-64);c.lineTo(0,-108);c.lineTo(26,-64);c.lineTo(56,-96);c.lineTo(46,-26);c.closePath();oL(c,COL.yellow,20);}
  else{c.beginPath();c.arc(0,-16,52,Math.PI,0);c.lineTo(80,-16);c.lineTo(80,-2);c.lineTo(-52,-2);c.closePath();oL(c,CAP16[i],16);}},...o});
/** draw a gang man; belly 0..1 = full of tea, cheek 0..1. With rot the shoulders sit at x, g-90*s/.27 */
export function tiny16(c:C2,i:number,x:number,g:number,s:number,dir:number,p:Pose,o:Partial<Skin>&{belly?:number,cheek?:number,spin?:number}={}){const {belly=0,cheek=0,spin,...r}=o,sk=gang16(i,r),b=62*belly;
  const j=joints(p),y=g-j.low*s;c.save();if(spin){c.translate(x,y-60*s);c.rotate(spin);c.translate(-x,-y+60*s);}
  const h0=sk.hat!;if(cheek>0)sk.hat=c2=>{h0(c2);for(const e of[-16,40]){c2.beginPath();c2.arc(e+2,20,21*cheek,0,7);c2.lineWidth=7;c2.strokeStyle=COL.cream;c2.stroke();c2.fillStyle=COL.ink;c2.fill();}};
  figure(c,x,g,s,dir,p,sk);
  if(b>1){c.beginPath();c.ellipse(x+12*s*dir,y-52*s,(34+b)*s,(34+b*.95)*s,0,0,7);c.lineWidth=15*s*1.6;c.strokeStyle=COL.cream;c.stroke();c.fillStyle=COL.ink;c.fill();c.fillStyle=COL.cream;c.beginPath();c.arc(x+22*s*dir,y-44*s,7*s,0,7);c.fill();c.strokeStyle='rgba(255,243,220,.7)';c.lineWidth=8*s;c.beginPath();c.arc(x+12*s*dir,y-52*s,(12+b)*s,-2.5,-1.7);c.stroke();}
  c.restore();}
export const TEA='#C4682A';
/** half width of the glass at height h above its base (0..560) */
export const gw16=(h:number)=>lerp(128,168,cl(h/560));
/** ribbed tea glass, base centre x,g, 560 high. Draw back, men, then front. lev = height of the tea above the base */
export function glass16(c:C2,x:number,g:number,part:'back'|'tea'|'front',lev:number,t:number){c.save();c.translate(x,g);c.lineJoin=c.lineCap='round';const H=560,
  out=()=>{c.beginPath();c.moveTo(-gw16(H),-H);c.lineTo(-gw16(0),-14);c.quadraticCurveTo(-gw16(0)+4,8,-gw16(0)+30,10);c.lineTo(gw16(0)-30,10);c.quadraticCurveTo(gw16(0)-4,8,gw16(0),-14);c.lineTo(gw16(H),-H);};
  if(part==='back'){out();c.ellipse(0,-H,gw16(H),24,0,0,Math.PI,true);c.fillStyle='rgba(225,245,255,.26)';c.fill();c.beginPath();c.ellipse(0,-H,gw16(H),24,0,Math.PI,0);c.lineWidth=17;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=7;c.strokeStyle='#FFFFFF';c.stroke();
    if(lev>36){c.beginPath();c.ellipse(0,-lev,gw16(lev)-8,20,0,0,7);c.fillStyle='#E39A52';c.fill();}}
  else if(part==='tea'){if(lev>36){const n=16,w=gw16(lev)-8;c.beginPath();c.moveTo(-w,-lev);for(let i=0;i<=n;i++){const u=i/n*2-1;c.lineTo(u*w,-lev+20*Math.sqrt(Math.max(0,1-u*u))+Math.sin(t*7+i*1.3)*3);}c.lineTo(gw16(30)-8,-30);c.quadraticCurveTo(0,-16,-gw16(30)+8,-30);c.closePath();c.globalAlpha=.74;c.fillStyle=TEA;c.fill();c.globalAlpha=1;
    c.strokeStyle='#F6C083';c.lineWidth=6;c.beginPath();for(let i=0;i<=n;i++){const u=i/n*2-1;c.lineTo(u*w,-lev+20*Math.sqrt(Math.max(0,1-u*u))+Math.sin(t*7+i*1.3)*3);}c.stroke();}}
  else{c.save();out();c.closePath();c.clip();for(let i=-3;i<=3;i++){const a=i/3.5;c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=9;c.beginPath();c.moveTo(a*gw16(300),-300);c.lineTo(a*gw16(0),-26);c.stroke();}c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=13;c.beginPath();c.moveTo(-gw16(H)+30,-H+60);c.lineTo(-gw16(330)+28,-330);c.stroke();c.fillStyle='rgba(225,245,255,.8)';c.fillRect(-170,-24,340,40);c.restore();
    out();c.lineWidth=19;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=8;c.strokeStyle='#FFFFFF';c.stroke();c.beginPath();c.ellipse(0,-H,gw16(H),24,0,0,Math.PI);c.lineWidth=17;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=7;c.strokeStyle='#FFFFFF';c.stroke();}
  c.restore();}
/** steel spoon, middle at 0,0, bowl on the left, 440 long */
export function spoon16(c:C2){c.beginPath();c.moveTo(-150,-7);c.lineTo(205,-10);c.quadraticCurveTo(224,0,205,10);c.lineTo(-150,7);c.closePath();oL(c,STEEL,14);c.beginPath();c.moveTo(-140,-8);c.quadraticCurveTo(-190,-14,-236,-12);c.quadraticCurveTo(-200,30,-140,8);c.closePath();oL(c,STEEL,14);}
export function match16(c:C2,l=230){c.beginPath();c.rect(0,-8,l,16);oL(c,'#F2C98A',12);c.beginPath();c.ellipse(0,0,24,17,0,0,7);oL(c,COL.coral,12);}
/** round biscuit as a raft, seen from the side */
export function biscuit16(c:C2,x:number,y:number,rot=0,flat=1){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.ellipse(0,7,47,lerp(47,15,flat),0,0,7);oL(c,'#A8682A',9);c.beginPath();c.ellipse(0,0,47,lerp(47,14,flat),0,0,7);oL(c,'#F0B95E',8);c.fillStyle='#A8682A';for(const [a,b] of [[-24,-.3],[0,-.4],[24,-.3],[-12,.3],[13,.3]]){c.beginPath();c.ellipse(a,b*lerp(47,14,flat),4,lerp(4,2,flat),0,0,7);c.fill();}c.restore();}
/** arm of the tea seller with kettle; spout end at 0,0. pour 0..1 */
export function kettle16(c:C2,pour:number){c.save();c.rotate(-.5*pour);c.translate(150,-30);c.lineCap=c.lineJoin='round';for(const [w,k] of [[96,COL.ink],[66,'#E9A24B']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(60,-150);c.lineTo(560,-330);c.stroke();}
  c.save();c.translate(60,-150);c.rotate(-.35);for(const [a,f] of [[90,COL.coral],[118,COL.yellow],[146,COL.coral]] as [number,string][]){c.beginPath();c.roundRect(a,-50,20,100,8);oL(c,f,9);}c.beginPath();c.rect(230,-64,420,128);oL(c,COL.blue,16);c.restore();
  c.beginPath();c.arc(70,-70,82,Math.PI,0);c.lineWidth=36;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=14;c.strokeStyle=COL.coral;c.stroke();
  c.beginPath();c.moveTo(0,10);c.lineTo(-140,-4);c.lineTo(-150,30);c.lineTo(0,90);c.closePath();oL(c,STEEL,16);c.beginPath();c.ellipse(72,40,128,104,0,0,7);oL(c,STEEL,18);c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(24,0,20,46,.5,0,7);c.fill();c.beginPath();c.ellipse(72,-60,62,16,0,0,7);oL(c,'#9AA6D6',13);
  c.beginPath();c.arc(66,-152,44,0,7);oL(c,'#E9A24B',15);c.restore();}

// ---- added with 018: a rig with a big head, big eyes and long arms; laddoo and belan
export type Face18={look?:number[],turn?:number,lid?:number,shut?:boolean|number[],brow?:number,mouth?:'tongue'|'grin'|'rage'|'o'|'aaa'|'clack'|'smug'|'soft'|'gulp'|'flat',big?:number,red?:number,spin?:number};
export type Dress18={body:string,edge:string,vest:(c:C2)=>void,mask?:string,hat:(c:C2)=>void,tash?:number,W?:number};
export const HD18=70;
/** where hands, shoulder and head are, foot line = 0, y up is negative. pose as in P */
export const rig18=(p:Pose)=>{const v=(a:number,l:number)=>[Math.sin(a*D)*l,Math.cos(a*D)*l],add=(a:number[],b:number[])=>[a[0]+b[0],a[1]+b[1]],up=(l:number)=>[Math.sin(p[0]*D)*l,-Math.cos(p[0]*D)*l];
  const kF=v(p[6],92),tF=add(kF,v(p[7],92)),kB=v(p[8],92),tB=add(kB,v(p[9],92)),low=Math.max(tF[1],tB[1],kF[1],kB[1],14)+15,sh=up(108),ha=(p[0]*.55+p[1])*D,nk=up(126),hd=add(nk,[Math.sin(ha)*62,-Math.cos(ha)*62]);
  const eF=add(sh,v(p[2],95)),fF=add(eF,v(p[3],95)),eB=add(sh,v(p[4],95)),fB=add(eB,v(p[5],95)),m=(q:number[])=>[q[0],q[1]-low];
  return {hip:m([0,0]),sh:m(sh),nk:m(nk),hd:m(hd),ha,eF:m(eF),fF:m(fF),eB:m(eB),fB:m(fB),kF:m(kF),tF:m(tF),kB:m(kB),tB:m(tB)};};
/** draw at the feet (0,0), facing +x. wheel = phase of whirling legs, or undefined */
export function toon18(c:C2,p:Pose,d:Dress18,f:Face18,wheel?:number){
  const j=rig18(p),E=9,limb=(a:number[],b:number[],e:number[],w:number)=>{c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(e[0],e[1]);c.lineWidth=w;c.stroke();},dot=(q:number[],r:number)=>{c.beginPath();c.arc(q[0],q[1],r,0,7);c.fill();};
  c.save();c.lineCap=c.lineJoin='round';const W=d.W??40;
  const torso=()=>{c.beginPath();c.moveTo(-W,-108);c.lineTo(W,-108);c.lineTo(W*.72,6);c.lineTo(-W*.72,6);c.closePath();};
  for(const pass of[0,1]){const x=pass?0:E*2;c.strokeStyle=c.fillStyle=pass?d.body:d.edge;
    limb(j.sh,j.eB,j.fB,25+x);dot(j.fB,20+x/2);
    if(wheel===undefined){limb(j.hip,j.kB,j.tB,28+x);limb(j.tB,j.tB,[j.tB[0]+26,j.tB[1]],28+x);limb(j.hip,j.kF,j.tF,28+x);limb(j.tF,j.tF,[j.tF[0]+26,j.tF[1]],28+x);}}
  if(wheel!==undefined){const h=j.hip,r=Math.max(60,-h[1]-16),cy=h[1]+r*.12;c.save();c.translate(h[0],cy);c.scale(1.05,.88);c.globalAlpha=.34;c.fillStyle=d.edge;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.globalAlpha=1;
    for(let i=0;i<5;i++){c.save();c.rotate(wheel+i*TA/5);for(const pass of[0,1]){c.strokeStyle=pass?d.body:d.edge;c.lineWidth=pass?20:36;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.5,-14,r*.86,8);c.lineTo(r*.86-4,30);c.stroke();}c.restore();}
    c.strokeStyle=d.edge;c.lineWidth=7;for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,r*(.98-.13*i),wheel*1.3+i*2,wheel*1.3+i*2+1.3);c.stroke();}c.restore();}
  c.save();c.translate(j.hip[0],j.hip[1]);c.rotate(p[0]*D);torso();c.lineWidth=16+E*2;c.strokeStyle=d.edge;c.stroke();torso();c.lineWidth=16;c.strokeStyle=c.fillStyle=d.body;c.stroke();c.fill();c.beginPath();c.roundRect(-W-8,-116,W*2+16,130,16);c.clip();torso();c.lineWidth=16;c.save();c.beginPath();c.moveTo(-W-8,-116);c.lineTo(W+8,-116);c.lineTo(W*.72+8,14);c.lineTo(-W*.72-8,14);c.closePath();c.clip();d.vest(c);c.restore();c.restore();
  const front=()=>{for(const pass of[0,1]){const x=pass?0:E*2;c.strokeStyle=c.fillStyle=pass?d.body:d.edge;limb(j.sh,j.eF,j.fF,25+x);dot(j.fF,20+x/2);}},raised=p[2]>145&&p[3]>150&&p[3]<200;if(raised)front();   // a raised arm goes behind the head
  c.save();c.translate(j.hd[0],j.hd[1]);c.rotate(j.ha);c.scale(f.big??1,f.big??1);const R=HD18,fx=(f.turn??.6)*20,lk=f.look??[.5,0];
  c.beginPath();c.arc(0,0,R,0,7);c.lineWidth=E*2;c.strokeStyle=d.edge;c.stroke();c.fillStyle=d.body;c.fill();if(f.red){c.globalAlpha=f.red*.8;c.fillStyle='#FF4A2E';c.fill();c.globalAlpha=1;}
  if(d.mask){c.save();c.beginPath();c.arc(0,0,R,0,7);c.clip();c.beginPath();c.roundRect(-R-4,-40,R*2+8,50,14);c.fillStyle=d.mask;c.fill();c.restore();}
  const ink=COL.ink,line=d.mask?d.edge:ink,sh2=Array.isArray(f.shut)?f.shut:[f.shut?1:0,f.shut?1:0];
  [-1,1].forEach((s,i)=>{const ex=fx+s*25,ey=-15;
    if(sh2[i]){c.beginPath();c.arc(ex,ey+(sh2[i]>1?8:-4),14,sh2[i]>1?Math.PI:0,sh2[i]>1?0:Math.PI);c.lineWidth=8;c.strokeStyle=d.mask?ink:ink;c.stroke();return;}
    const oval=()=>{c.beginPath();c.ellipse(ex,ey,20,25,0,0,7);};oval();c.lineWidth=9;c.strokeStyle=ink;c.stroke();c.fillStyle='#FFFFFF';c.fill();c.save();oval();c.clip();
    if(f.spin!==undefined){c.strokeStyle=ink;c.lineWidth=5;c.beginPath();for(let n=0;n<26;n++){const a=n*.55+f.spin*(s),r=n*.85;c.lineTo(ex+Math.cos(a)*r,ey+Math.sin(a)*r);}c.stroke();}
    else{c.fillStyle=ink;c.beginPath();c.arc(ex+lk[0]*10,ey+lk[1]*13,(f.big??1)>1.05?8:11,0,7);c.fill();}
    if(f.lid){c.fillStyle=d.mask??d.body;c.fillRect(ex-24,ey-28,48,54*f.lid);c.fillStyle=ink;c.fillRect(ex-24,ey-28+54*f.lid,48,6);}c.restore();
    if(f.brow){c.lineWidth=11;c.strokeStyle=d.mask?d.edge:ink;c.beginPath();c.moveTo(ex-s*17,ey-28+f.brow*13);c.lineTo(ex+s*19,ey-32-f.brow*9);c.stroke();}});
  const mx=fx,my=d.tash!==undefined?42:32,m=f.mouth??'flat';c.strokeStyle=line;c.fillStyle=line;c.lineWidth=8;
  const cave=(w:number,h:number,y=my)=>{c.beginPath();c.moveTo(mx-w,y-h*.35);c.quadraticCurveTo(mx,y-h*.15,mx+w,y-h*.35);c.quadraticCurveTo(mx+w*.7,y+h*.65,mx,y+h*.65);c.quadraticCurveTo(mx-w*.7,y+h*.65,mx-w,y-h*.35);c.closePath();c.lineWidth=7;c.strokeStyle=line;c.stroke();c.fillStyle='#6A1224';c.fill();};
  if(m==='tongue'){cave(27,34);c.beginPath();c.roundRect(mx-13,my+2,26,34,13);c.lineWidth=6;c.strokeStyle=ink;c.stroke();c.fillStyle='#FF6F8B';c.fill();c.beginPath();c.moveTo(mx,my+8);c.lineTo(mx,my+24);c.lineWidth=3;c.stroke();}
  else if(m==='grin'||m==='rage'||m==='clack'){const w=m==='clack'?22:28,h=m==='rage'?26:22;c.beginPath();c.roundRect(mx-w,my-h/2+(m==='rage'?2:0),w*2,h,m==='grin'?[3,3,14,14]:7);c.lineWidth=7;c.strokeStyle=line===ink?ink:d.edge;c.stroke();c.fillStyle='#FFFFFF';c.fill();c.strokeStyle=ink;c.lineWidth=3.5;c.beginPath();for(let i=-1;i<2;i++){c.moveTo(mx+i*w*.5,my-h/2);c.lineTo(mx+i*w*.5,my+h/2);}if(m!=='grin'){c.moveTo(mx-w,my+2);c.lineTo(mx+w,my+2);}c.stroke();}
  else if(m==='o'||m==='gulp'){c.beginPath();c.ellipse(mx,my+2,m==='o'?13:8,m==='o'?17:8,0,0,7);c.fill();}
  else if(m==='aaa'){c.beginPath();c.ellipse(mx+10,my-2,31,34,0,0,7);c.lineWidth=8;c.strokeStyle=ink;c.stroke();c.fillStyle='#6A1224';c.fill();c.fillStyle='#FF6F8B';c.beginPath();c.ellipse(mx+8,my+18,18,11,0,0,7);c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.roundRect(mx-10,my-34,40,11,4);c.fill();}
  else if(m==='smug'){c.beginPath();c.moveTo(mx-18,my+2);c.quadraticCurveTo(mx+8,my+16,mx+28,my-8);c.stroke();}
  else if(m==='soft'){c.beginPath();c.arc(mx,my-6,18,.25,Math.PI-.25);c.stroke();}
  else{c.beginPath();c.moveTo(mx-16,my+2);c.lineTo(mx+16,my);c.stroke();}
  if(d.tash!==undefined){const w=d.tash,y=m==='aaa'?2:18;c.strokeStyle=ink;c.fillStyle=ink;for(const s of[-1,1]){c.beginPath();c.moveTo(mx,y-6);c.bezierCurveTo(mx+s*20,y-16,mx+s*44,y+4,mx+s*60,y-22+w);c.bezierCurveTo(mx+s*56,y+14+w*.4,mx+s*24,y+20,mx,y+8);c.closePath();c.lineWidth=4;c.stroke();c.fill();}}
  d.hat(c);c.restore();
  if(!raised)front();c.restore();return j;}
const TA=Math.PI*2;
/** golden laddoo with pistachio, centre 0,0 */
export function laddoo18(c:C2,r=50){c.beginPath();c.arc(0,0,r,0,7);ol(c,'#FFB01F',18);c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();c.fillStyle='#FFD25A';c.beginPath();c.arc(-r*.25,-r*.3,r*.72,0,7);c.fill();c.fillStyle='#E88A0C';for(let i=0;i<17;i++){const a=i*2.4,q=r*.94*Math.sqrt((i+.5)/17);c.beginPath();c.arc(Math.cos(a)*q,Math.sin(a)*q,r*.09,0,7);c.fill();}c.fillStyle='#4FB848';for(const [x,y,a] of [[-.3,-.35,.5],[.25,.1,-.6],[-.1,.5,1.2],[.45,-.4,.2]]){c.save();c.translate(x*r,y*r);c.rotate(a);c.fillRect(-r*.15,-r*.05,r*.3,r*.1);c.restore();}c.restore();}
/** rolling pin, held at 0,0, points to -y */
export function belan18(c:C2){c.beginPath();c.roundRect(-9,-206,18,232,9);ol(c,'#8A4B1C',16);c.beginPath();c.roundRect(-25,-172,50,146,17);ol(c,'#E2A25A',16);c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.roundRect(-15,-160,9,118,5);c.fill();c.strokeStyle='#B9762F';c.lineWidth=4;for(const y of[-128,-88,-58]){c.beginPath();c.moveTo(4,y);c.lineTo(14,y+14);c.stroke();}}

// ---- added with 019: Dada ji, his hooked cane, cloth bag, mango, plaster, big old hand
export const SKIN19='#E7A56C';
/** walking cane with a bent handle. Grip (top of the straight part) at 0,0, tip at 0,len, handle bends to side (-1 left, 1 right) */
export function cane19(c:C2,len=230,side=1,w=15){c.save();c.lineCap=c.lineJoin='round';for(const [q,k] of [[w+13,COL.ink],[w,'#8E4B1E']] as [number,string][]){c.strokeStyle=k;c.lineWidth=q;c.beginPath();c.moveTo(0,len);c.lineTo(0,0);c.arc(side*24,0,24,side>0?Math.PI:0,side>0?0:Math.PI,side<0);c.lineTo(side*48,12);c.stroke();}
  c.strokeStyle='#C98146';c.lineWidth=w*.28;c.beginPath();c.moveTo(-w*.18,8);c.lineTo(-w*.18,len-26);c.stroke();c.strokeStyle=COL.cream;c.lineWidth=w;c.lineCap='butt';c.beginPath();c.moveTo(0,len-20);c.lineTo(0,len-8);c.stroke();c.restore();}
/** cloth bag, hangs from 0,0. full 0..1 */
export function bag19(c:C2,full=0,sw=0){c.save();c.rotate(sw);c.lineJoin=c.lineCap='round';for(const [w,k] of [[17,COL.ink],[7,'#2FA58A']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-34,72);c.quadraticCurveTo(-20,4,0,0);c.quadraticCurveTo(20,4,34,72);c.stroke();}
  c.beginPath();c.moveTo(-50,68);c.lineTo(50,68);c.quadraticCurveTo(66+full*8,150,48,176);c.quadraticCurveTo(0,190,-48,176);c.quadraticCurveTo(-66-full*8,150,-50,68);c.closePath();ol(c,'#35BFA0',10);c.fillStyle='#FFFFFF';c.fillRect(-52,100,106,9);c.fillStyle=COL.coral;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-48+i*24,122);c.lineTo(-36+i*24,146);c.lineTo(-24+i*24,122);c.closePath();c.fill();}c.restore();}
/** ripe mango, hangs from its stalk at 0,0 */
export function mango19(c:C2,s=1){c.save();c.scale(s,s);c.strokeStyle=COL.ink;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(0,-4);c.lineTo(0,14);c.stroke();c.beginPath();c.moveTo(0,10);c.bezierCurveTo(44,8,42,62,10,84);c.bezierCurveTo(-14,94,-46,58,-32,28);c.quadraticCurveTo(-22,8,0,10);c.closePath();ol(c,'#FFB51F',9);c.fillStyle='#FF7A3C';c.beginPath();c.ellipse(16,34,13,20,-.3,0,7);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-16,38,5,13,.2,0,7);c.fill();c.restore();}
/** crossed plaster */
export function plaster19(c:C2,s=1){c.save();c.scale(s,s);for(const r of[.7,-.7]){c.save();c.rotate(r);c.beginPath();c.roundRect(-26,-8,52,16,8);ol(c,'#FFD9B0',5);c.restore();}c.restore();}
export type DadaFace='slit'|'bliss'|'up'|'laugh'|'glad';
/** Dada ji for `figure`: white clothes, blue waistcoat, bald, white moustache. lens 0 = glasses on the forehead, 1 = on the nose. blink 0..1. cane = his own stick hangs on his back */
export const dada19=(t:number,o:{f?:DadaFace,lens?:number,blink?:number,look?:number[],cane?:boolean,sway?:number,lean?:number}&Partial<Skin>={}):Skin=>{const {f='slit',lens=0,blink=0,look=[1,.1],cane=false,sway=0,lean=26,...r}=o;return {body:'#FFFFFF',edge:COL.ink,E:9,m:.34,
  behind:(c,n)=>{if(!cane)return;c.save();c.translate(n[0]-Math.cos(lean*D)*39,n[1]-Math.sin(lean*D)*39+6);c.rotate(lean*D*.92+sway);cane19(c,218,1,14);c.restore();},
  vest:c=>{c.fillStyle=COL.blue;c.fillRect(-60,-130,120,104);c.fillStyle='#FFFFFF';c.beginPath();c.moveTo(10,-130);c.lineTo(48,-130);c.lineTo(26,-84);c.closePath();c.fill();c.fillStyle=COL.yellow;for(const y of[-72,-50]){c.beginPath();c.arc(20,y,4.5,0,7);c.fill();}},
  hat:c=>{c.lineCap=c.lineJoin='round';const W='#FFFFFF';
    c.beginPath();c.arc(0,0,50,0,7);ol(c,SKIN19,9);
    for(const p of[0,1])for(const [x,y,q] of [[-44,2,15],[-38,20,14],[-46,-14,13]]){c.beginPath();c.arc(x,y,q,0,7);if(p){c.fillStyle=W;c.fill();}else{c.lineWidth=13;c.strokeStyle=COL.ink;c.stroke();}}
    c.beginPath();c.ellipse(-20,4,10,13,0,0,7);ol(c,SKIN19,6);
    c.strokeStyle='rgba(90,40,10,.55)';c.lineWidth=4;for(const y of[-36,-28])if(lens>.6){c.beginPath();c.moveTo(-4,y);c.quadraticCurveTo(14,y-5,30,y+2);c.stroke();}
    c.beginPath();c.ellipse(50,6,14,11,.2,0,7);ol(c,'#DE9056',7);
    c.strokeStyle=c.fillStyle=COL.ink;c.lineWidth=6.5;
    if(lens<.75)for(const e of[6,33]){c.beginPath();if(f==='bliss'||f==='laugh')c.arc(e,-3,9,Math.PI*1.05,-.05*Math.PI);else if(f==='up')c.arc(e,-9,9,.2,Math.PI-.2);else{c.moveTo(e-9,-6);c.lineTo(e+9,-6);}c.stroke();}
    // moustache, mouth below it
    if(f==='laugh'||f==='bliss'||f==='up'){c.beginPath();c.ellipse(26,33,f==='laugh'?14:9,f==='laugh'?13:8,0,0,7);c.fillStyle='#7A1B22';c.fill();c.lineWidth=5;c.stroke();}
    c.beginPath();c.moveTo(28,16);c.bezierCurveTo(12,6,-2,14,-14,34);c.quadraticCurveTo(8,38,28,26);c.quadraticCurveTo(46,38,62,32);c.bezierCurveTo(54,14,42,8,28,16);c.closePath();ol(c,W,7);
    // glasses
    const gy=lerp(-40,-6,lens),R=lerp(15,23,lens);for(const e of[2,38]){const x=e+lerp(-2,0,lens);c.beginPath();c.arc(x,gy,R,0,7);c.fillStyle=lens>.5?'#FFFFFF':'rgba(215,240,255,.9)';c.fill();
      if(lens>.75){c.save();c.clip();c.fillStyle=COL.ink;c.beginPath();c.arc(x+look[0]*7,gy+look[1]*8,9.5,0,7);c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.arc(x+look[0]*7-3,gy+look[1]*8-4,3,0,7);c.fill();if(blink>0){c.fillStyle=SKIN19;c.fillRect(x-30,gy-30,60,lerp(4,56,blink));c.fillStyle=COL.ink;c.fillRect(x-30,gy-30+lerp(4,56,blink)-3,60,5);}c.restore();}
      c.beginPath();c.arc(x,gy,R,0,7);c.lineWidth=7;c.strokeStyle=COL.ink;c.stroke();}
    c.lineWidth=6;c.beginPath();c.moveTo(2-R,gy);c.lineTo(-24,lerp(-34,0,lens));c.stroke();
    for(const e of[4,36]){c.beginPath();c.ellipse(e,lerp(-17,-35,lens),12,5,-.1,0,7);ol(c,W,4);}},...r};};
/** big old hand from the left, wrist at 0,0. part 'back' = arm and palm (behind the stick), 'front' = fingers. grab 0 open .. 1 closed */
export function hand19(c:C2,part:'back'|'front',grab:number,t:number){c.save();c.lineCap=c.lineJoin='round';
  const fin=(i:number)=>{const y=-66+i*42,L=lerp(150-Math.abs(i-1.4)*14,60,grab),tr=Math.sin(t*26+i)*3*(1-grab);for(const [w,k] of [[56,COL.ink],[36,SKIN19]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(120,y);c.quadraticCurveTo(120+L*.6,y-16+tr,120+L,y+tr+lerp(10,0,grab));c.stroke();}
    c.strokeStyle='rgba(90,40,10,.6)';c.lineWidth=4;for(const q of[.42,.52]){c.beginPath();c.moveTo(120+L*q,y-12);c.quadraticCurveTo(126+L*q,y,120+L*q,y+12);c.stroke();}};
  const wide=()=>{const f:number[][]=[[96,-58,-.62,128],[134,-26,-.2,150],[134,16,.14,142],[104,54,.5,112],[20,-70,-1.35,96]];for(const [w,k] of [[58,COL.ink],[36,SKIN19]] as [number,string][])f.forEach(([x,y,a0,L],i)=>{const a=a0*(1-grab*.8)+Math.sin(t*24+i)*.05,b=a+(i<2?.35:i<4?-.25:.7);c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x-20,y*.7);c.quadraticCurveTo(x+Math.cos(a)*L*.5,y+Math.sin(a)*L*.5,x+Math.cos(a)*L*.5+Math.cos(b)*L*.5,y+Math.sin(a)*L*.5+Math.sin(b)*L*.5);c.stroke();});};
  if(part==='back'){c.beginPath();c.roundRect(-700,-74,640,148,20);ol(c,'#FFFFFF',14);c.beginPath();c.roundRect(-90,-84,48,168,16);ol(c,'#FFFFFF',14);c.beginPath();c.roundRect(-50,-46,120,92,30);ol(c,SKIN19,14);c.beginPath();c.ellipse(70,0,88,94,0,0,7);ol(c,SKIN19,14);c.fillStyle=SKIN19;c.fillRect(-40,-38,60,76);
    if(grab<.5){wide();c.beginPath();c.ellipse(70,0,78,84,0,0,7);c.fillStyle=SKIN19;c.fill();}}
  else{if(grab>=.5)for(let i=0;i<4;i++)fin(i);c.strokeStyle='rgba(90,40,10,.6)';c.lineWidth=5;for(const [x,y] of [[40,-34],[52,-8],[38,18]]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+24,y-9,x+44,y+2);c.stroke();}}
  c.restore();}

// ---- added with 020: a big teal robot with hose arms and an open chest, its small inventor, holes in the paving
export const R20:Record<string,Pose>={
  bhangra1:[-4,-8,152,176,-150,-176,64,-34,-8,-14],
  bhangra2:[8,10,96,176,-60,-170,12,4,-58,18],
  disco:[-12,-10,146,146,-44,40,34,10,-26,-10],
  lean:[-16,6,30,120,-40,-70,34,14,8,-4],
  yawn:[-18,-18,60,158,-40,-70,34,14,8,-4],
  hug:[14,4,84,88,74,86,24,0,-24,-30],
  cover:[34,20,130,196,120,186,64,-40,20,-50],
  wave:[-4,-4,120,172,-20,-10,12,4,-10,-10],
  five:[-8,-14,152,172,-30,-20,14,4,-12,-12],
  sit:[2,0,50,110,-30,40,84,10,70,4],
  bang:[14,10,130,150,60,90,84,10,70,4],
};
export const TEAL20='#1FB5A3',TEALD20='#127F78';
/** inside of the robot's chest, 640 x 560, centre 0,0. spoon 0..1 = pushed into the gap, tape = list of 0..1, on = current flows */
export function chest20(c:C2,t:number,spoon:number,tape:number[],on:boolean){c.save();c.lineJoin=c.lineCap='round';
  c.beginPath();c.roundRect(-320,-280,640,560,40);c.fillStyle='#1C1240';c.fill();c.save();c.clip();
  for(const [x,y,r,d] of [[-190,-170,70,1],[-88,-196,44,-1.6],[210,190,84,.8]]){c.save();c.translate(x,y);c.rotate(on?t*4*d:.3);c.fillStyle='#4B3A8F';for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.fillRect(-12,-r-14,24,28);}c.beginPath();c.arc(0,0,r,0,7);c.fill();c.fillStyle='#1C1240';c.beginPath();c.arc(0,0,r*.38,0,7);c.fill();c.restore();}
  for(const [i,k] of [COL.coral,COL.yellow,'#6FD47F'].entries()){for(const s of[-1,1]){c.beginPath();c.moveTo(s*340,-120+i*110);c.bezierCurveTo(s*(300-i*20),-20,s*330,20+i*30,s*250,10);c.lineWidth=26;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=14;c.strokeStyle=k;c.stroke();}}
  for(const s of[-1,1]){c.beginPath();c.roundRect(s*220-58,-62,116,124,16);ol(c,'#F2A81D',12);c.fillStyle=on?'#FFF3DC':'#6B4310';c.beginPath();c.roundRect(s*186-14,-40,28,80,8);c.fill();c.fillStyle=COL.ink;c.beginPath();c.arc(s*240,0,13,0,7);c.fill();}
  if(!on){for(const s of[-1,1]){c.strokeStyle=COL.yellow;c.lineWidth=9;const f=Math.floor(t*13)+s;if(rnd20(f)>.35){c.beginPath();c.moveTo(s*158,-10);for(let i=1;i<4;i++)c.lineTo(s*(158-i*26),(rnd20(f+i)-.5)*70);c.stroke();}}}
  c.restore();
  if(spoon>0){c.save();c.translate(0,lerp(330,0,spoon));c.rotate(lerp(.5,-.03,spoon)+(on?Math.sin(t*60)*.006:0));spoon20(c);c.restore();}
  tape.forEach((k,i)=>{if(k<=0)return;c.save();c.translate([-178,178,20][i],[0,0,2][i]);c.rotate([1.35,1.75,1.5][i]);c.scale(1,lerp(1.8,1,k));c.beginPath();c.rect(-96,-24,192,48);ol(c,COL.yellow,8);c.strokeStyle='rgba(11,15,46,.22)';c.lineWidth=5;c.beginPath();c.moveTo(-90,-8);c.lineTo(90,-8);c.stroke();c.restore();});
  if(on){c.globalAlpha=.35+.25*Math.sin(t*20);c.fillStyle='#FFF3A8';c.beginPath();c.ellipse(0,0,290,76,0,0,7);c.globalCompositeOperation='lighter';c.globalAlpha*=.35;c.fill();}
  c.restore();}
const rnd20=(i:number)=>{const x=Math.sin(i*91.7+3)*43758.5;return x-Math.floor(x);};
/** steel spoon lying flat, bowl on the left, 520 long, centre 0,0 */
export function spoon20(c:C2){c.save();c.lineJoin=c.lineCap='round';c.beginPath();c.moveTo(-110,-13);c.lineTo(228,-19);c.quadraticCurveTo(262,0,228,19);c.lineTo(-110,13);c.closePath();ol(c,STEEL,12);c.beginPath();c.ellipse(-176,0,88,54,0,0,7);ol(c,STEEL,12);
  c.beginPath();c.ellipse(-178,4,64,36,0,0,7);c.fillStyle='#96A3CF';c.fill();c.beginPath();c.ellipse(-192,12,38,18,0,0,7);c.fillStyle='#FFFFFF';c.fill();c.restore();}
/** hose arm from a to b. bow = how far it bulges, d = unit vector in which it leaves b */
export function hose20(c:C2,a:number[],b:number[],bow:number,d:number[]=[0,-1]){const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=mx-(b[1]-a[1])/l*bow,y=my+(b[0]-a[0])/l*bow;c.save();c.lineCap='butt';
  const p=()=>{c.beginPath();c.moveTo(a[0],a[1]);c.bezierCurveTo((a[0]+x*2)/3,(a[1]+y*2)/3,b[0]+d[0]*Math.min(110,l*.4),b[1]+d[1]*Math.min(110,l*.4),b[0]-d[0]*14,b[1]-d[1]*14);};p();c.lineWidth=84;c.strokeStyle=COL.ink;c.stroke();p();c.lineWidth=60;c.strokeStyle='#F2A81D';c.stroke();p();c.setLineDash([9,19]);c.strokeStyle='#A8620B';c.stroke();c.restore();}
/** robot fist, centre 0,0, knuckles point down before rot */
export function fist20(c:C2,x:number,y:number,rot:number,s=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.beginPath();c.roundRect(-52,-122,104,60,14);ol(c,TEALD20,13);c.beginPath();c.roundRect(-104,-82,208,176,54);ol(c,TEAL20,15);
  c.save();c.clip();c.fillStyle='rgba(255,255,255,.28)';c.fillRect(-92,-76,34,150);c.fillStyle='rgba(6,40,50,.22)';c.fillRect(-110,58,220,50);c.restore();
  c.strokeStyle=COL.ink;c.lineWidth=11;c.lineCap='round';c.beginPath();for(const k of[-50,0,50]){c.moveTo(k,26);c.lineTo(k,86);}c.stroke();c.beginPath();c.roundRect(-70,-30,132,48,24);ol(c,TEAL20,11);c.restore();}
/** flat open robot hand, palm down, fingers to the left. Lower edge at 0 */
export function palm20(c:C2,x:number,y:number,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.roundRect(40,-134,104,60,14);ol(c,TEALD20,13);for(let i=0;i<4;i++){c.beginPath();c.roundRect(-172+i*7,-62+i*13-20,150,34,17);ol(c,TEAL20,10);}c.beginPath();c.roundRect(-44,-92,190,92,34);ol(c,TEAL20,14);c.beginPath();c.roundRect(-20,-40,96,34,17);ol(c,TEALD20,9);c.restore();}
/** the robot without arms: feet at x,g, 790 high. on 0..1 = eyes lit, look [x,y], mouth 0..1 = grille, sq = squash, tilt = body, nod = head tilt. chest draws into the hatch (640 x 560 units).
 *  Returns shoulder points and the seat on its shoulder */
export function robot20(c:C2,x:number,g:number,s:number,t:number,o:{on:number,look?:number[],mouth?:number,lid?:number,tilt?:number,nod?:number,sag?:number,sq?:number,happy?:boolean,chest:(c:C2)=>void}){
  const {on,look=[0,0],mouth=0,lid=0,tilt=0,nod=0,sag=0,sq=0}=o;c.save();c.translate(x,g);c.scale(s*(1+sq*.4),s*(1-sq));c.lineJoin=c.lineCap='round';
  for(const k of[-1,1]){c.beginPath();c.moveTo(k*84,-190+sag);c.quadraticCurveTo(k*(108+sag*.8),-120,k*94,-50);c.lineWidth=86;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=62;c.strokeStyle='#F2A81D';c.stroke();c.save();c.lineCap='butt';c.setLineDash([9,19]);c.strokeStyle='#A8620B';c.stroke();c.restore();
    c.beginPath();c.moveTo(k*94-82,0);c.quadraticCurveTo(k*94-82,-74,k*94,-74);c.quadraticCurveTo(k*94+82,-74,k*94+82,0);c.closePath();ol(c,TEALD20,14);}
  c.translate(0,sag);c.translate(0,-170);c.rotate(tilt);c.translate(0,170);
  // body
  for(const k of[-1,1]){c.beginPath();c.arc(k*184,-520,52,0,7);ol(c,TEALD20,14);}
  c.beginPath();c.moveTo(-150,-590);c.quadraticCurveTo(-196,-590,-192,-530);c.lineTo(-150,-196);c.quadraticCurveTo(-144,-160,-110,-160);c.lineTo(110,-160);c.quadraticCurveTo(144,-160,150,-196);c.lineTo(192,-530);c.quadraticCurveTo(196,-590,150,-590);c.closePath();ol(c,TEAL20,16);
  c.save();c.clip();c.fillStyle='rgba(255,255,255,.25)';c.fillRect(-176,-590,30,430);c.fillStyle='rgba(6,40,50,.2)';c.fillRect(120,-600,90,460);c.fillStyle=COL.coral;c.fillRect(-220,-236,440,26);c.restore();
  for(const [a,b] of [[-126,-190],[126,-190]]){c.beginPath();c.arc(a,b,9,0,7);c.fillStyle=COL.ink;c.fill();}
  // hatch and its door
  c.save();c.translate(0,-410);c.beginPath();c.moveTo(112,-96);c.lineTo(188,-128);c.lineTo(188,72);c.lineTo(112,96);c.closePath();ol(c,TEALD20,11);c.beginPath();c.roundRect(-116,-102,232,204,16);ol(c,COL.ink,10);c.save();c.scale(.345,.345);o.chest(c);c.restore();c.restore();
  // neck and head
  c.beginPath();c.rect(-46,-640,92,60);ol(c,'#F2A81D',12);c.save();c.translate(0,-620);c.rotate(nod);
  c.strokeStyle=COL.ink;c.lineWidth=16;c.beginPath();c.moveTo(-70,-160);c.lineTo(-92,-214);c.stroke();c.beginPath();c.moveTo(-92,-206);c.lineTo(-146,-250);c.quadraticCurveTo(-100,-268,-60,-250);c.closePath();ol(c,COL.coral,11);
  c.beginPath();c.moveTo(-104,-172);c.lineTo(104,-172);c.quadraticCurveTo(134,-172,138,-140);c.lineTo(150,-30);c.quadraticCurveTo(150,0,120,0);c.lineTo(-120,0);c.quadraticCurveTo(-150,0,-150,-30);c.lineTo(-138,-140);c.quadraticCurveTo(-134,-172,-104,-172);c.closePath();ol(c,TEAL20,16);
  c.save();c.clip();c.fillStyle='rgba(255,255,255,.25)';c.fillRect(-160,-172,34,180);c.fillStyle='rgba(6,40,50,.2)';c.fillRect(112,-180,60,200);c.restore();
  for(const k of[-1,1]){c.save();c.translate(k*62,-112);c.beginPath();c.arc(0,0,52,0,7);ol(c,TEALD20,12);c.beginPath();c.arc(0,0,38,0,7);c.fillStyle=on>.5?'#FFF3A8':'#33275E';c.fill();
    if(on>.5){if(o.happy){c.lineWidth=11;c.strokeStyle=COL.ink;c.beginPath();c.arc(0,10,20,Math.PI,0);c.stroke();}else{c.beginPath();c.arc(look[0]*19,look[1]*19,16,0,7);c.fillStyle=COL.ink;c.fill();c.fillStyle='#FFF';c.beginPath();c.arc(look[0]*19-5,look[1]*19-6,5,0,7);c.fill();}
      if(lid>0){c.save();c.beginPath();c.arc(0,0,40,0,7);c.clip();c.fillStyle=TEALD20;c.fillRect(-44,-44,88,84*lid);c.restore();}}
    else{c.strokeStyle='#A99BE0';c.lineWidth=10;c.beginPath();c.moveTo(-15,-15);c.lineTo(15,15);c.moveTo(15,-15);c.lineTo(-15,15);c.stroke();}c.restore();}
  const mh=22+mouth*34;c.beginPath();c.roundRect(-74,-32-mh*.5,148,mh,10);ol(c,on>.5&&mouth>.05?COL.coral:'#33275E',9);c.lineWidth=7;c.strokeStyle=COL.ink;c.beginPath();for(let i=-2;i<3;i++){c.moveTo(i*26,-32-mh*.5);c.lineTo(i*26,-32+mh*.5);}c.stroke();
  c.restore();c.restore();
  const w=(px:number,py:number)=>{const X=px*Math.cos(tilt)-(py+170)*Math.sin(tilt),Y=-170+px*Math.sin(tilt)+(py+170)*Math.cos(tilt)+sag;return [x+X*s*(1+sq*.4),g+Y*s*(1-sq)];};
  return {l:w(-184,-520),r:w(184,-520),seat:w(196,-566),head:w(0,-720),chest:w(0,-410)};}
export type InvFace='yell'|'shut'|'what'|'smug'|'dizzy'|'flat'|'glee';
/** the small inventor: purple coat, two tufts of white hair, big green goggles */
export const inventor20=(t:number,f:InvFace,o:Partial<Skin>={}):Skin=>({body:'#7A3FD1',edge:COL.ink,E:11,m:.28,ink:'rgba(0,0,0,0)',
  behind:c=>{const w=Math.sin(t*8)*8;c.beginPath();c.moveTo(-22,-112);c.quadraticCurveTo(-60,-30,-66+w,44);c.lineTo(20,36);c.lineTo(22,-112);c.closePath();ol(c,'#7A3FD1',18);},
  vest:c=>{c.fillStyle=COL.cream;c.beginPath();c.moveTo(-2,-130);c.lineTo(34,-130);c.lineTo(16,-60);c.closePath();c.fill();c.fillStyle=COL.yellow;for(const y of[-46,-22]){c.beginPath();c.arc(16,y,6,0,7);c.fill();}},
  hat:c=>{for(const s of[-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(s*30,-26+i*4);c.quadraticCurveTo(s*(66+i*3),-54+i*26,s*(82-i*3),-46+i*28+Math.sin(t*10+i)*3);c.quadraticCurveTo(s*60,-12+i*14,s*34,2+i*4);c.closePath();ol(c,'#FFFFFF',9);}
    c.beginPath();c.arc(0,0,46,0,7);ol(c,COL.cream,10);c.strokeStyle=COL.ink;c.lineWidth=9;c.beginPath();c.moveTo(-44,-12);c.lineTo(46,-12);c.stroke();
    for(const e of[-3,33]){c.beginPath();c.arc(e,-9,19,0,7);ol(c,'#B8F28A',7);c.fillStyle=c.strokeStyle=COL.ink;c.lineWidth=6;c.beginPath();
      if(f==='shut'||f==='glee'){c.arc(e,f==='glee'?-4:-13,9,f==='glee'?Math.PI:0,f==='glee'?0:Math.PI);c.stroke();}else if(f==='dizzy'){c.moveTo(e-7,-16);c.lineTo(e+7,-2);c.moveTo(e+7,-16);c.lineTo(e-7,-2);c.stroke();}else{c.arc(e+(f==='smug'?4:2),-9,f==='what'?5:8,0,7);c.fill();if(f==='flat'){c.fillStyle='#7FBF52';c.fillRect(e-16,-27,32,14);c.fillStyle=COL.ink;c.fillRect(e-17,-15,34,5);}}}
    c.strokeStyle=COL.ink;c.lineWidth=6;if(f==='yell'||f==='glee'){c.beginPath();c.moveTo(-2,16);c.lineTo(34,16);c.quadraticCurveTo(34,40,16,40);c.quadraticCurveTo(-2,40,-2,16);c.closePath();ol(c,'#8B1E2D',6);}
    else if(f==='what'||f==='dizzy'){c.beginPath();c.ellipse(16,26,8,10,0,0,7);c.fill();}else if(f==='smug'||f==='shut'){c.beginPath();c.arc(14,14,15,.2,Math.PI-.4);c.stroke();}else{c.beginPath();c.moveTo(2,26);c.lineTo(28,24);c.stroke();}},...o});
/** hole in the paving at x,g. u = seconds since the hit */
export function hole20(c:C2,x:number,g:number,u:number,w=100,part:'all'|'front'='all'){if(u<0)return;const k=eo(u/.08);c.save();c.translate(x,g);c.lineJoin='round';
  if(part==='all'){c.strokeStyle=COL.ink;c.lineWidth=8;c.lineCap='round';for(let i=0;i<7;i++){const a=i*.9+.3,r=w*(1.25+rnd20(i+x)*.5)*k;c.beginPath();c.moveTo(Math.cos(a)*w*.8,Math.sin(a)*w*.24);c.lineTo(Math.cos(a+.1)*r*.95,Math.sin(a+.1)*r*.3-3);c.lineTo(Math.cos(a)*r*1.15,Math.sin(a)*r*.33);c.stroke();}
    c.beginPath();c.ellipse(0,0,w*k,w*.3*k,0,0,7);c.fillStyle=COL.ink;c.fill();}
  for(let i=0;i<9;i++){const a=part==='all'?i/9*6.28:Math.PI*(i+.5)/9;if(part==='front'&&i>8)continue;const X=Math.cos(a)*w*1.02*k,Y=Math.sin(a)*w*.32*k;c.save();c.translate(X,Y);c.rotate(rnd20(i*3+x)*1.6-.8);c.beginPath();c.moveTo(-20,10);c.lineTo(-13,-15);c.lineTo(14,-17);c.lineTo(22,9);c.closePath();ol(c,i%2?'#B9698F':'#D48AA6',7);c.restore();}
  c.restore();}
/** paving stones thrown up at x,g */
export function chips20(c:C2,x:number,g:number,u:number,n=11){if(u<0||u>.95)return;for(let i=0;i<n;i++){const vx=(rnd20(i+x)-.5)*1100,vy=-700-rnd20(i*7+x)*650,y=g-10+vy*u+2100*u*u;if(y>g+8)continue;c.save();c.translate(x+vx*u,y);c.rotate(u*(rnd20(i*5)*22-11));const r=13+rnd20(i*9)*17;c.beginPath();c.moveTo(-r,r*.6);c.lineTo(-r*.6,-r);c.lineTo(r*.8,-r*.8);c.lineTo(r,r*.7);c.closePath();ol(c,i%2?'#B9698F':'#D48AA6',7);c.restore();}}

// ---- added with 021: tiny kings with helmet, crown and cape, placed by any joint; planets that are bubbles, a sun that is a lemon slice
export type King21={x:number,y:number,s:number,dir:number,rot:number,p:Pose,f:Face18,t:number,cape?:number,at?:'hip'|'fF'|'tF',F?:number[]|null,B?:number[]|null,bendF?:number,bendB?:number};
export const GOLD21='#FF8420',MINT21='#48E5C2';
const DRESS21:Dress18[]=[0,1].map(w=>({body:w?MINT21:GOLD21,edge:COL.ink,W:36,vest:(c:C2)=>{c.fillStyle=w?'#6B3FD6':'#C4163C';c.fillRect(-60,-30,120,50);c.fillStyle='#FFFFFF';c.fillRect(-60,-38,120,9);c.beginPath();c.arc(0,-66,13,0,7);c.fill();},
  hat:(c:C2)=>{c.beginPath();c.arc(0,0,90,0,7);c.fillStyle='rgba(200,230,255,.16)';c.fill();c.lineWidth=13;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=7;c.strokeStyle='#EAF4FF';c.stroke();c.strokeStyle='#FFFFFF';c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(0,0,74,-2.75,-2.1);c.stroke();
    c.beginPath();c.moveTo(-50,-78);c.lineTo(-62,-144);c.lineTo(-29,-116);c.lineTo(0,-158);c.lineTo(29,-116);c.lineTo(62,-144);c.lineTo(50,-78);c.quadraticCurveTo(0,-98,-50,-78);c.closePath();oL(c,w?'#FFFFFF':'#FFD21F',16);
    for(const [x,y] of [[-62,-146],[0,-160],[62,-146]]){c.beginPath();c.arc(x,y,9,0,7);oL(c,w?'#FF7BC0':COL.coral,9);}}}));
/** draws a king and returns a function rig point -> picture. F, B: picture points for front and back hand. cape = direction it flies, 0 = down */
export function king21(c:C2,w:number,k:King21,mid?:(c:C2,j:ReturnType<typeof rig18>)=>void){
  const p=[...k.p],j0=rig18(p),a=j0[k.at??'hip'],C=Math.cos(k.rot),S=Math.sin(k.rot);
  const inv=(x:number,y:number)=>{const X=x*C+y*S,Y=-x*S+y*C;return [X*k.dir/k.s,Y/k.s];};
  const ik=(q:number[],b:number)=>{const l=inv(q[0]-k.x,q[1]-k.y),x=l[0]+a[0]-j0.sh[0],y=l[1]+a[1]-j0.sh[1],d=Math.min(188,Math.max(20,Math.hypot(x,y))),e=Math.atan2(x,y),h=Math.acos(d/190)*b;return [(e-h)/D,(e+h)/D];};
  if(k.F){[p[2],p[3]]=ik(k.F,k.bendF??1);}if(k.B){[p[4],p[5]]=ik(k.B,k.bendB??1);}
  c.save();c.translate(k.x,k.y);c.rotate(k.rot);c.scale(k.dir*k.s,k.s);c.translate(-a[0],-a[1]);
  const v=inv(Math.sin(k.cape??0)*k.s,Math.cos(k.cape??0)*k.s),n=[j0.nk[0]-6,j0.nk[1]+16],u=[-v[1],v[0]],P2=(l:number,s:number)=>{const wv=Math.sin(k.t*9-l*.018)*l*.09;return [n[0]+v[0]*l+u[0]*(s+wv),n[1]+v[1]*l+u[1]*(s+wv)];};
  c.beginPath();const A=P2(0,-24),B=P2(95,-62),E=P2(205,-86),M=P2(182,0),F2=P2(205,86),G2=P2(95,62),H=P2(0,24);c.moveTo(A[0],A[1]);c.quadraticCurveTo(B[0],B[1],E[0],E[1]);c.quadraticCurveTo(M[0],M[1],F2[0],F2[1]);c.quadraticCurveTo(G2[0],G2[1],H[0],H[1]);c.closePath();oL(c,w?'#8A5BF0':'#D91E48',18);
  const j=toon18(c,p,DRESS21[w],k.f);if(mid)mid(c,j);c.restore();
  return {j,to:(q:number[])=>{const X=(q[0]-a[0])*k.dir*k.s,Y=(q[1]-a[1])*k.s;return [k.x+X*C-Y*S,k.y+X*S+Y*C];}};
}
export const PC21:[string,string][]=[['#FF6B4A','#FFA27A'],['#8A5BF0','#B594FF'],['#3D8BFF','#8CC2FF'],['#FF9A2E','#FFCB74'],['#FF6FB5','#FFB0D8'],['#7BE04A','#C6F79B'],['#2FC7C0','#94EFE6'],['#F2E3C2','#FFFFFF']];
/** glossy planet = bubble. ring = with a ring, sx/sy = squash */
export function planet21(c:C2,x:number,y:number,r:number,k:number,o:{ring?:boolean,sx?:number,sy?:number,rot?:number,a?:number}={}){if(r<=0)return;const [d,l]=PC21[k%8],E=Math.max(3,r*.055);
  c.save();c.translate(x,y);c.scale(o.sx??1,o.sy??1);c.rotate(o.rot??-.3);
  const ring=(a:number,b:number)=>{c.beginPath();c.ellipse(0,0,r*1.6,r*.4,0,a,b);c.lineCap='butt';c.lineWidth=r*.2+E*2;c.strokeStyle=COL.ink;c.stroke();c.lineWidth=r*.2;c.strokeStyle=l;c.stroke();};
  if(o.ring)ring(Math.PI,Math.PI*2);
  c.beginPath();c.arc(0,0,r,0,7);c.globalAlpha=o.a??1;c.fillStyle=d;c.fill();c.save();c.clip();c.fillStyle=l;c.globalAlpha=.6;for(const [a,h] of k%3===1?[[-.75,.2],[-.3,.12],[.12,.3],[.7,.16]]:k%3===2?[[-.5,.34],[.25,.18],[.62,.2]]:[[-.62,.16],[-.2,.26],[.42,.2]])c.fillRect(-r,a*r,r*2,h*r);
  c.globalAlpha=.28;c.fillStyle='#1B0720';c.beginPath();c.arc(0,0,r*1.02,0,7);c.arc(-r*.28,-r*.3,r*1.12,0,7,true);c.fill('evenodd');c.restore();c.globalAlpha=1;
  c.beginPath();c.arc(0,0,r,0,7);c.lineWidth=E*2;c.strokeStyle=COL.ink;c.stroke();
  c.rotate(-(o.rot??-.3));c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.ellipse(-r*.42,-r*.46,r*.24,r*.13,-.75,0,7);c.fill();c.beginPath();c.arc(-r*.62,-r*.14,r*.06,0,7);c.fill();c.rotate(o.rot??-.3);
  if(o.ring)ring(0,Math.PI);c.restore();}
/** lemon slice, seen as a sun while glow = 1 */
export function lemon21(c:C2,x:number,y:number,r:number,rot:number,sy:number,glow:number,t:number){c.save();c.translate(x,y);
  if(glow>0){c.save();c.globalAlpha=glow;const g=c.createRadialGradient(0,0,r*.9,0,0,r*2.1);g.addColorStop(0,'rgba(255,190,40,.75)');g.addColorStop(.4,'rgba(255,130,40,.28)');g.addColorStop(1,'rgba(255,120,40,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r*2.1,0,7);c.fill();
    c.rotate(t*.12);c.fillStyle='rgba(255,214,70,.5)';for(let i=0;i<20;i++){c.rotate(Math.PI/10);const l=r*(1.2+.06*Math.sin(t*5+i*2.4));c.beginPath();c.moveTo(-r*.07,-r*1.04);c.lineTo(0,-l);c.lineTo(r*.07,-r*1.04);c.fill();}c.restore();}
  c.scale(1,sy);c.rotate(rot);c.beginPath();c.arc(0,0,r,0,7);c.lineWidth=16;c.strokeStyle=lerp(0,1,glow)>.5?'#FFB51F':COL.ink;c.stroke();c.fillStyle='#FFC81F';c.fill();c.beginPath();c.arc(0,0,r*.9,0,7);c.fillStyle=glow>.5?'#FFE98A':'#FFF8D8';c.fill();
  for(let i=0;i<9;i++){c.save();c.rotate(i*Math.PI*2/9);c.beginPath();c.moveTo(0,-r*.1);c.lineTo(-r*.255,-r*.7);c.quadraticCurveTo(0,-r*.95,r*.255,-r*.7);c.closePath();c.lineJoin='round';c.lineWidth=r*.05;c.strokeStyle=c.fillStyle='#FFD736';c.stroke();c.fill();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=r*.022;c.lineCap='round';c.beginPath();c.moveTo(-r*.05,-r*.38);c.lineTo(-r*.1,-r*.62);c.moveTo(r*.06,-r*.5);c.lineTo(r*.09,-r*.7);c.stroke();c.restore();}
  c.restore();}
/** burst of a bubble: ring, drops in its colour */
export function pop21(c:C2,x:number,y:number,u:number,r:number,k:number){if(u<0||u>.5)return;const q=eo(u/.5);c.save();c.translate(x,y);c.globalAlpha=cl((.5-u)*5);c.strokeStyle='#FFFFFF';c.lineWidth=r*.16*(1-q)+1;c.beginPath();c.arc(0,0,r*(1+q*.7),0,7);c.stroke();
  for(let i=0;i<14;i++){const a=i*Math.PI/7+.2,d=r*(.9+q*(1.1+.5*(i%3)));c.beginPath();c.arc(Math.cos(a)*d,Math.sin(a)*d+u*u*500,r*(.17-.05*(i%3))*(1-q*.6),0,7);c.lineWidth=Math.max(2,r*.05);c.strokeStyle=COL.ink;c.stroke();c.fillStyle=PC21[k%8][i%2];c.fill();}c.restore();}

// ---- added with 022: the thin man with the yellow scarf, a commander with shoulder plates, archers with green caps, chalk spear, colourful arrows, the outline of a pose
export const MAN22:Dress18={body:'#FFFFFF',edge:COL.ink,W:36,vest:c=>{c.fillStyle=COL.blue;c.fillRect(-60,-130,120,104);c.fillStyle='#FFFFFF';c.beginPath();c.moveTo(-14,-130);c.lineTo(26,-130);c.lineTo(6,-70);c.closePath();c.fill();},
  hat:c=>{c.lineCap='round';for(const [w,k] of [[20,COL.ink]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-54,-50);c.quadraticCurveTo(-20,-88,34,-66);c.moveTo(-10,-74);c.quadraticCurveTo(4,-112,40,-104);c.moveTo(-32,-66);c.quadraticCurveTo(-30,-98,-2,-104);c.stroke();}}};
/** steel helmet with a huge feather, head centre at 0,0 */
export function helm22(c:C2,t:number){const w=Math.sin(t*7)*10;c.save();c.lineJoin=c.lineCap='round';c.beginPath();c.moveTo(-4,-84);c.bezierCurveTo(-20,-190,-120,-210+w,-190,-120+w);c.bezierCurveTo(-150,-128+w,-150,-104+w,-120,-96+w);c.bezierCurveTo(-90,-120,-40,-110,-4,-84);c.closePath();ol(c,COL.yellow,16);
  c.beginPath();c.arc(0,-20,78,Math.PI,0);c.closePath();ol(c,STEEL,18);c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(-30,-64,12,22,.7,0,7);c.fill();c.beginPath();c.roundRect(-90,-34,180,22,11);ol(c,'#F2A81D',15);c.beginPath();c.arc(-4,-94,13,0,7);ol(c,'#F2A81D',12);c.restore();}
export const CMD22=(t:number,helm:boolean):Dress18=>({body:'#F7C79A',edge:COL.ink,W:38,tash:-4,vest:c=>{c.fillStyle='#C81E4A';c.fillRect(-70,-130,140,150);c.fillStyle=COL.yellow;for(const y of[-88,-62,-36]){c.beginPath();c.arc(8,y,6,0,7);c.fill();}c.fillStyle=COL.ink;c.fillRect(-70,-16,140,16);},
  hat:c=>{if(helm){c.save();c.translate(0,-20);helm22(c,t);c.restore();}else{c.strokeStyle=COL.ink;c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(0,-72);c.quadraticCurveTo(-4,-100,18,-104);c.stroke();}}});
/** shoulder plates, far too wide. Shoulder point at 0,0 */
export function plates22(c:C2,rot=0){c.save();c.rotate(rot);c.lineJoin='round';for(const s of[-1,1]){c.beginPath();c.moveTo(s*22,-20);c.quadraticCurveTo(s*96,-62,s*182,-40);c.lineTo(s*160,-8);c.lineTo(s*172,22);c.quadraticCurveTo(s*90,6,s*30,28);c.closePath();ol(c,STEEL,17);c.strokeStyle='#96A3CF';c.lineWidth=7;c.beginPath();c.moveTo(s*60,-28);c.quadraticCurveTo(s*108,-42,s*152,-30);c.stroke();c.fillStyle='#F2A81D';for(const x of[56,98,140]){c.beginPath();c.arc(s*x,-6,6,0,7);c.fill();}}c.restore();}
export type Act22={x:number,y:number,s:number,dir:number,rot?:number,p:Pose,f:Face18,F?:number[]|null,B?:number[]|null,bF?:number,bB?:number,scarf?:number};
/** the man (w 0) or the commander (w 1), feet at x,y. F, B = picture points for the front and back hand. Returns picture points */
export function act22(c:C2,w:number,k:Act22,t:number,helm=false){const p=[...k.p],j0=rig18(p),R=k.rot??0,C=Math.cos(R),S=Math.sin(R);
  const inv=(q:number[])=>{const x=q[0]-k.x,y=q[1]-k.y;return [(x*C+y*S)*k.dir/k.s,(-x*S+y*C)/k.s];},to=(q:number[])=>{const X=q[0]*k.dir*k.s,Y=q[1]*k.s;return [k.x+X*C-Y*S,k.y+X*S+Y*C];};
  const ik=(q:number[],b:number)=>{const l=inv(q),x=l[0]-j0.sh[0],y=l[1]-j0.sh[1],d=Math.min(188,Math.max(20,Math.hypot(x,y))),e=Math.atan2(x,y),h=Math.acos(d/190)*b;return [(e-h)/D,(e+h)/D];};
  if(k.F)[p[2],p[3]]=ik(k.F,k.bF??1);if(k.B)[p[4],p[5]]=ik(k.B,k.bB??1);
  c.save();c.translate(k.x,k.y);c.rotate(R);c.scale(k.dir*k.s,k.s);c.lineJoin=c.lineCap='round';
  if(w===0){const a=k.scarf??.5,n=[j0.nk[0],j0.nk[1]+14];c.beginPath();c.moveTo(n[0],n[1]-14);c.quadraticCurveTo(n[0]-50,n[1]-20-a*30,n[0]-118,n[1]+40-a*80+Math.sin(t*8)*10);c.lineTo(n[0]-104,n[1]+72-a*70+Math.sin(t*8)*10);c.quadraticCurveTo(n[0]-50,n[1]+26,n[0],n[1]+16);c.closePath();ol(c,COL.yellow,16);}
  const j=toon18(c,p,w?CMD22(t,helm):MAN22,k.f);
  if(w===0){c.save();c.translate(j.nk[0],j.nk[1]+13);c.rotate(p[0]*D);c.beginPath();c.roundRect(-36,-13,72,27,13);ol(c,COL.yellow,14);c.restore();}
  else{c.save();c.translate(j.sh[0],j.sh[1]);plates22(c,p[0]*D);c.restore();}
  c.restore();return {j,to};}
/** spear: tip at `tip`, shaft of length L runs through `via`. chalk = lump of chalk on the tip, long = bamboo tied on */
export function spear22(c:C2,tip:number[],via:number[],L:number,chalk:number,long=false){const a=Math.atan2(via[1]-tip[1],via[0]-tip[0]);c.save();c.translate(tip[0],tip[1]);c.rotate(a);c.lineCap='round';c.lineJoin='round';
  for(const [w,k] of [[25,COL.ink],[12,long?'#7CC24A':'#A8622A']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(60,0);c.lineTo(L,0);c.stroke();}
  if(long){c.strokeStyle='#3F7D22';c.lineWidth=5;for(let x=380;x<L;x+=130){c.beginPath();c.moveTo(x,-6);c.lineTo(x,6);c.stroke();}for(const [w,k] of [[25,COL.ink],[12,'#A8622A']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(60,0);c.lineTo(330,0);c.stroke();}c.beginPath();c.roundRect(280,-17,66,34,8);ol(c,COL.yellow,9);}
  c.beginPath();c.moveTo(0,0);c.lineTo(56,-22);c.lineTo(76,0);c.lineTo(56,22);c.closePath();ol(c,STEEL,12);c.beginPath();c.roundRect(72,-13,20,26,5);ol(c,COL.coral,9);
  if(chalk>0){c.scale(chalk,chalk);c.beginPath();c.roundRect(-8,-23,62,46,12);ol(c,'#FFFFFF',13);c.fillStyle='#C9D2F0';c.fillRect(0,8,48,7);}c.restore();}
export const FEA22=['#FF3D6E','#FF8A1E','#1FA8FF','#7A3FD1','#12B886'];
/** arrow that sticks at 0,0; the feathers point to +x */
export function stuck22(c:C2,k:number,L=62){c.lineCap='round';c.lineJoin='round';c.strokeStyle=COL.ink;c.lineWidth=11;c.beginPath();c.moveTo(0,0);c.lineTo(L,0);c.stroke();c.strokeStyle='#FFE2A8';c.lineWidth=4.5;c.stroke();
  c.beginPath();c.moveTo(L-28,0);c.lineTo(L-16,-13);c.lineTo(L+16,-13);c.lineTo(L+6,0);c.lineTo(L+16,13);c.lineTo(L-16,13);c.closePath();c.lineWidth=7;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=FEA22[k%5];c.fill();}
/** big arrow head that aims at +x, its tip at 0,0 */
export function aim22(c:C2,k:number){c.lineJoin=c.lineCap='round';c.strokeStyle=COL.ink;c.lineWidth=36;c.beginPath();c.moveTo(-90,0);c.lineTo(-520,0);c.stroke();c.strokeStyle='#FFE2A8';c.lineWidth=18;c.stroke();c.beginPath();c.moveTo(0,0);c.lineTo(-112,-44);c.lineTo(-88,0);c.lineTo(-112,44);c.closePath();ol(c,STEEL,18);c.beginPath();c.moveTo(-22,-4);c.lineTo(-96,-32);c.lineTo(-84,-4);c.closePath();c.fillStyle='#FFFFFF';c.fill();c.beginPath();c.roundRect(-150,-19,34,38,8);ol(c,FEA22[k%5],12);}
/** outline of a pose at distance off, closed, clockwise from the left foot, n points at equal distances: [x,y,nx,ny] in rig units, feet at 0 */
export function outline22(p:Pose,off:number,n:number):number[][]{const j=rig18(p),W=36,a=p[0]*D,X=Math.cos(a),Y=Math.sin(a),G:[number[],number[],number][]=[[j.sh,j.eF,13],[j.eF,j.fF,13],[j.fF,j.fF,21],[j.sh,j.eB,13],[j.eB,j.fB,13],[j.fB,j.fB,21],[j.hip,j.kF,14],[j.kF,j.tF,14],[j.tF,[j.tF[0]+26,j.tF[1]],14],[j.hip,j.kB,14],[j.kB,j.tB,14],[j.tB,[j.tB[0]+26,j.tB[1]],14],[j.nk,j.hd,20],[j.hd,j.hd,72]];
  for(const u of[-1,-.5,0,.5,1])G.push([[j.sh[0]+W*u*X,j.sh[1]+W*u*Y],[j.hip[0]+W*.72*u*X,j.hip[1]+W*.72*u*Y],10]);
  const f=(x:number,y:number)=>y<0&&G.some(([a,b,r])=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,u=l?cl(((x-a[0])*dx+(y-a[1])*dy)/l):0;return Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy)<r+off;});
  const q=5,x0=-300,y0=-600,nx=120,ny=122,I=(i:number,k:number)=>i>=0&&k>=0&&i<nx&&k<ny&&g[k*nx+i],g:boolean[]=[];for(let k=0;k<ny;k++)for(let i=0;i<nx;i++)g.push(f(x0+(i+.5)*q,y0+(k+.5)*q));
  const E=new Map<string,number[][]>(),add=(a:number[],b:number[])=>{const s=a.join();if(!E.has(s))E.set(s,[]);E.get(s)!.push(b);};
  for(let k=0;k<ny;k++)for(let i=0;i<nx;i++)if(I(i,k)){if(!I(i-1,k))add([i,k+1],[i,k]);if(!I(i,k-1))add([i,k],[i+1,k]);if(!I(i+1,k))add([i+1,k],[i+1,k+1]);if(!I(i,k+1))add([i+1,k+1],[i,k+1]);}
  let best:number[][]=[];while(E.size){const s0=[...E.keys()][0];let s=s0;const L:number[][]=[];while(E.has(s)){const o=E.get(s)!,b=o.pop()!;if(!o.length)E.delete(s);L.push(b);s=b.join();if(s===s0)break;}if(L.length>best.length)best=L;}
  let P2=best.map(([i,k])=>[x0+i*q,y0+k*q]);const N=P2.length,m=5;P2=P2.map((_,i)=>{let x=0,y=0;for(let d=-m;d<=m;d++){const z=P2[(i+d+N)%N];x+=z[0];y+=z[1];}return [x/(2*m+1),y/(2*m+1)];});
  let st=0;P2.forEach((z,i)=>{if(z[1]>-12&&z[0]<P2[st][0]||P2[st][1]<-12)st=i;});P2=[...P2.slice(st),...P2.slice(0,st)];
  return even22(P2,n);}
/** n points at equal distances along a closed line, with outward normals (line runs clockwise) */
export function even22(P2:number[][],n:number):number[][]{const N=P2.length,l=[0];for(let i=0;i<N;i++){const a=P2[i],b=P2[(i+1)%N];l.push(l[i]+Math.hypot(b[0]-a[0],b[1]-a[1]));}const at=(d:number)=>{d=((d%l[N])+l[N])%l[N];let i=0;while(l[i+1]<d)i++;const a=P2[i],b=P2[(i+1)%N],u=(d-l[i])/Math.max(.001,l[i+1]-l[i]);return [lerp(a[0],b[0],u),lerp(a[1],b[1],u)];};
  return Array.from({length:n},(_,i)=>{const d=l[N]*i/n,z=at(d),a=at(d-9),b=at(d+9),h=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [z[0],z[1],(b[1]-a[1])/h,-(b[0]-a[0])/h];});}
export type Mood22='proud'|'blank'|'ohh';
/** head and shoulders of one archer from the front, head centre at x,y. look [x,y], nod = down by */
export function archer22(c:C2,x:number,y:number,s:number,m:Mood22,o:{look?:number[],nod?:number,blink?:boolean,thumb?:number}={}){const n=o.nod??0,lk=o.look??[0,0];c.save();c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap='round';
  c.beginPath();c.moveTo(-66,190);c.quadraticCurveTo(-66,62,0,62);c.quadraticCurveTo(66,62,66,190);c.closePath();ol(c,'#1E7A45',15);c.fillStyle='#FFE2A8';c.save();c.rotate(.5);c.fillRect(26,60,17,110);c.restore();
  c.translate(0,n*22);c.beginPath();c.arc(0,0,64,0,7);ol(c,'#F2B27A',16);
  for(const e of[-1,1]){const ex=e*25,ey=2+n*9;if(m==='proud'||o.blink){c.lineWidth=8;c.strokeStyle=COL.ink;c.beginPath();if(m==='proud')c.arc(ex,ey+6,13,Math.PI,0);else{c.moveTo(ex-13,ey);c.lineTo(ex+13,ey);}c.stroke();}
    else{const r=m==='ohh'?22:17;c.beginPath();c.arc(ex,ey,r,0,7);ol(c,'#FFFFFF',10);c.fillStyle=COL.ink;c.beginPath();c.arc(ex+lk[0]*9,ey+lk[1]*9,8,0,7);c.fill();}
    if(m==='ohh'){c.lineWidth=8;c.strokeStyle=COL.ink;c.beginPath();c.arc(ex,ey-18,20,Math.PI*1.2,Math.PI*1.8);c.stroke();}}
  const my=38+n*8;c.fillStyle=c.strokeStyle=COL.ink;if(m==='proud'){c.beginPath();c.moveTo(-28,my-10);c.quadraticCurveTo(0,my+34,28,my-10);c.closePath();ol(c,'#FFFFFF',9);}else if(m==='ohh'){c.beginPath();c.ellipse(0,my,15,18,0,0,7);ol(c,'#6A1224',9);}else{c.lineWidth=8;c.beginPath();c.moveTo(-10,my);c.lineTo(10,my);c.stroke();}
  c.beginPath();c.moveTo(-68,-14);c.quadraticCurveTo(-58,-84,10,-86);c.quadraticCurveTo(60,-80,66,-14);c.quadraticCurveTo(0,-38,-68,-14);c.closePath();ol(c,'#2FB865',16);c.beginPath();c.moveTo(38,-58);c.quadraticCurveTo(56,-120,92,-118);c.quadraticCurveTo(86,-78,54,-46);c.closePath();ol(c,COL.coral,10);c.translate(0,-n*22);
  if(o.thumb){c.translate(74,lerp(200,96,o.thumb));c.beginPath();c.roundRect(-9,-50,20,44,10);ol(c,'#F2B27A',10);c.beginPath();c.roundRect(-27,-18,52,42,14);ol(c,'#F2B27A',11);}
  c.restore();}
/** archer from behind, cap top about 0,0. pull 0..1 = bow drawn upwards */
export function back22(c:C2,x:number,y:number,s:number,pull:number,k:number){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap='round';
  c.save();c.translate(20,lerp(120,20,pull));c.rotate(lerp(.9,.06,pull)+k*.02);for(const [w,q] of [[24,COL.ink],[11,'#A8622A']] as [number,string][]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.moveTo(-128,20);c.quadraticCurveTo(-78,-66,0,-72);c.quadraticCurveTo(78,-66,128,20);c.stroke();}c.strokeStyle='#FFFFFF';c.lineWidth=5;c.beginPath();c.moveTo(-128,20);c.lineTo(0,20+pull*60);c.lineTo(128,20);c.stroke();c.restore();
  c.beginPath();c.moveTo(-104,330);c.quadraticCurveTo(-100,120,0,116);c.quadraticCurveTo(100,120,104,330);c.closePath();ol(c,'#1E7A45',17);c.save();c.translate(-34,150);c.rotate(-.25);for(let i=0;i<3;i++){c.save();c.translate(i*17-6,0);c.rotate(-Math.PI/2);stuck22(c,k+i,46);c.restore();}c.beginPath();c.roundRect(-24,-14,62,170,14);ol(c,'#A8622A',13);c.restore();
  c.beginPath();c.arc(0,64,62,0,7);ol(c,'#F2B27A',16);c.beginPath();c.moveTo(-66,84);c.quadraticCurveTo(-74,-20,0,-20);c.quadraticCurveTo(74,-20,66,84);c.quadraticCurveTo(0,106,-66,84);c.closePath();ol(c,'#2FB865',16);c.beginPath();c.moveTo(-34,-2);c.quadraticCurveTo(-60,-60,-96,-56);c.quadraticCurveTo(-88,-14,-52,18);c.closePath();ol(c,COL.coral,11);c.restore();}

// ---- added with 023: a hen on a nest, a closed umbrella with a hook, a red handkerchief, one bus seat, a steering wheel
/** hen, sits on y. turn 0 = looks right, 1 = looks at the viewer. nest = straw under her */
export function hen23(c:C2,x:number,y:number,s:number,o:{t:number,turn?:number,blink?:boolean,nest?:boolean,flap?:number}){const {t,turn=0,blink=false,nest=true,flap=0}=o;c.save();c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap='round';
  if(nest){c.beginPath();c.ellipse(0,-14,86,24,0,0,7);ol(c,'#E2A25A',11);c.strokeStyle='#A8662A';c.lineWidth=6;for(let i=0;i<9;i++){c.beginPath();c.moveTo(-78+i*18,-26+(i%2)*10);c.lineTo(-62+i*18,-4-(i%2)*8);c.stroke();}}
  const b=Math.sin(t*3)*2;c.translate(0,nest?-26:0);c.beginPath();c.moveTo(-104,-104+b);c.quadraticCurveTo(-84,-66,-52,-76);c.quadraticCurveTo(8,-70,26,-130+b);c.lineTo(66,-118+b);c.quadraticCurveTo(84,-10,16,0);c.lineTo(-34,0);c.quadraticCurveTo(-96,-14,-104,-104+b);c.closePath();ol(c,'#FFFFFF',12);
  c.save();c.translate(-6,-52);c.rotate(-flap*1.5);c.beginPath();c.moveTo(22,-10);c.quadraticCurveTo(-10,-34,-58,-14);c.quadraticCurveTo(-40,28,6,24);c.quadraticCurveTo(26,16,22,-10);c.closePath();ol(c,'#FFD9A0',9);c.restore();
  c.translate(46,-146+b);for(const [a,r] of [[-16,13],[2,17],[19,12]]){c.beginPath();c.arc(a,-37-(r-12),r,0,7);ol(c,COL.coral,8);}
  c.beginPath();c.arc(0,0,38,0,7);ol(c,'#FFFFFF',12);const e=lerp(12,0,turn);c.beginPath();c.moveTo(lerp(30,-13,turn),-4);c.lineTo(lerp(64,0,turn),lerp(8,20,turn));c.lineTo(lerp(30,13,turn),lerp(16,-4,turn));c.closePath();ol(c,'#F2A81D',7);c.beginPath();c.ellipse(lerp(26,0,turn),30,8,12,0,0,7);ol(c,COL.coral,5);
  c.fillStyle=c.strokeStyle=COL.ink;for(const k of turn>.5?[-1,1]:[0]){const ex=k?k*19:e;c.lineWidth=6;c.beginPath();if(blink){c.moveTo(ex-8,-8);c.lineTo(ex+8,-8);c.stroke();}else{c.arc(ex,-9,7,0,7);c.fill();}}
  c.restore();}
/** closed umbrella: hook at 0,0, stick goes up along -y */
export function hook23(c:C2,l=250){c.save();c.lineCap=c.lineJoin='round';for(const [w,k] of [[24,COL.ink],[10,'#C98A3A']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(-20,-16,20,Math.PI,0,true);c.lineTo(0,-l);c.stroke();}
  c.beginPath();c.moveTo(-9,-90);c.lineTo(9,-90);c.lineTo(25,-l+10);c.lineTo(-25,-l+10);c.closePath();ol(c,COL.coral,11);c.strokeStyle=COL.cream;c.lineWidth=7;c.beginPath();c.moveTo(0,-104);c.lineTo(0,-l+18);c.stroke();c.restore();}
/** red dotted handkerchief hanging from 0,0. flat 1 = lies on a seat */
export function rumaal23(c:C2,t:number,flat=0){c.save();c.lineJoin='round';const w=Math.sin(t*9)*7*(1-flat);c.beginPath();if(flat>.5){c.moveTo(-62,-8);c.lineTo(62,-8);c.lineTo(66,10);c.lineTo(34,38);c.lineTo(4,12);c.lineTo(-66,10);}else{c.moveTo(-12,-6);c.lineTo(12,-6);c.quadraticCurveTo(40+w,40,58+w,84);c.lineTo(6+w,72);c.lineTo(-46+w,92);c.quadraticCurveTo(-30,40,-12,-6);}c.closePath();ol(c,'#E8264A',10);
  c.fillStyle='#FFFFFF';for(const [a,b] of flat>.5?[[-34,2],[0,2],[36,2],[34,22]]:[[0,20],[-14,50],[18+w*.6,48],[-22+w,72],[36+w,72]]){c.beginPath();c.arc(a,b,5,0,7);c.fill();}c.restore();}
/** one bus seat that looks right. x = middle, g = floor, the cushion is 112 above it. sq 0..1 = pressed down */
export function seat23(c:C2,x:number,g:number,sq=0){c.save();c.translate(x,g);c.lineCap=c.lineJoin='round';c.strokeStyle=COL.ink;c.lineWidth=18;for(const q of[-70,70]){c.beginPath();c.moveTo(q,-60);c.lineTo(q,-4);c.stroke();}
  c.save();c.translate(-104,-78);c.rotate(-.1);c.beginPath();c.roundRect(-24,-236,48,250,22);ol(c,'#3357E8',13);c.beginPath();c.roundRect(-26,-240,52,62,20);ol(c,COL.cream,11);c.restore();
  c.beginPath();c.roundRect(-118,-112+sq*26,240,58-sq*18,22);ol(c,'#3357E8',13);c.strokeStyle='#8FA8FF';c.lineWidth=6;c.beginPath();c.moveTo(-92,-94+sq*28);c.lineTo(96,-94+sq*28);c.stroke();c.restore();}
/** steering wheel seen from the side, on its column. x,g = foot of the column */
export function steer23(c:C2,x:number,g:number,a=0){c.save();c.translate(x,g);c.lineCap='round';c.strokeStyle=COL.ink;c.lineWidth=20;c.beginPath();c.moveTo(20,0);c.lineTo(-26,-170);c.stroke();c.translate(-28,-178);c.rotate(-.27+a);for(const [w,k] of [[34,COL.ink],[14,'#7A4BD8']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.ellipse(0,0,22,72,0,0,7);c.stroke();}c.restore();}

// ---- added with 024: duellists Peela and Neela, the uncle in the towel, neighbours with a basket, any dress placed by hand points, a gun that shoots a flag, living flags, washing
export type Act24={x:number,y:number,s:number,dir:number,rot?:number,p:Pose,f:Face18,F?:number[]|null,B?:number[]|null,bF?:number,bB?:number};
/** any Dress18, feet at x,y. F, B = picture points for the front and back hand. under/over draw in rig units. Returns rig joints and `to` (rig point -> picture) */
export function actor24(c:C2,d:Dress18,k:Act24,under?:(c:C2,j:ReturnType<typeof rig18>)=>void,over?:(c:C2,j:ReturnType<typeof rig18>)=>void){const p=[...k.p],j0=rig18(p),R=k.rot??0,C=Math.cos(R),S=Math.sin(R);
  const inv=(q:number[])=>{const x=q[0]-k.x,y=q[1]-k.y;return [(x*C+y*S)*k.dir/k.s,(-x*S+y*C)/k.s];},to=(q:number[])=>{const X=q[0]*k.dir*k.s,Y=q[1]*k.s;return [k.x+X*C-Y*S,k.y+X*S+Y*C];};
  const ik=(q:number[],b:number)=>{const l=inv(q),x=l[0]-j0.sh[0],y=l[1]-j0.sh[1],m=Math.min(188,Math.max(20,Math.hypot(x,y))),e=Math.atan2(x,y),h=Math.acos(m/190)*b;return [(e-h)/D,(e+h)/D];};
  if(k.F)[p[2],p[3]]=ik(k.F,k.bF??1);if(k.B)[p[4],p[5]]=ik(k.B,k.bB??1);
  c.save();c.translate(k.x,k.y);c.rotate(R);c.scale(k.dir*k.s,k.s);c.lineJoin=c.lineCap='round';const jj=rig18(p);if(under)under(c,jj);const j=toon18(c,p,d,k.f);if(over)over(c,j);c.restore();return {j,to};}
export const YEL24='#FFD21F',BLU24='#4FB0FF';
/** wide hat, head centre at 0,0 */
export function hatY24(c:C2){c.save();c.translate(0,-15);c.beginPath();c.moveTo(-52,-46);c.quadraticCurveTo(-50,-122,-14,-112);c.quadraticCurveTo(0,-100,14,-112);c.quadraticCurveTo(50,-122,52,-46);c.closePath();ol(c,'#F2A900',16);c.beginPath();c.moveTo(-122,-58);c.quadraticCurveTo(0,-20,122,-58);c.quadraticCurveTo(70,-24,0,-22);c.quadraticCurveTo(-70,-24,-122,-58);c.closePath();ol(c,'#F2A900',18);c.beginPath();c.moveTo(-51,-62);c.quadraticCurveTo(0,-44,51,-62);c.lineWidth=13;c.strokeStyle=COL.coral;c.stroke();c.restore();}
/** tall hat, head centre at 0,0, top at -188 */
export function hatB24(c:C2){c.save();c.translate(0,-15);c.beginPath();c.moveTo(-44,-42);c.lineTo(-54,-182);c.quadraticCurveTo(0,-198,54,-182);c.lineTo(44,-42);c.closePath();ol(c,'#1B4FD6',16);c.beginPath();c.moveTo(-45,-62);c.quadraticCurveTo(0,-48,45,-62);c.lineWidth=17;c.strokeStyle='#FFFFFF';c.stroke();c.beginPath();c.ellipse(0,-42,88,15,0,0,7);ol(c,'#1B4FD6',16);c.restore();}
const coat24=(a:string,b:string)=>(c:C2)=>{c.fillStyle=a;c.fillRect(-70,-130,140,150);c.fillStyle='#FFFFFF';c.beginPath();c.moveTo(-6,-130);c.lineTo(34,-130);c.lineTo(16,-62);c.closePath();c.fill();c.fillStyle=b;c.beginPath();c.moveTo(12,-104);c.lineTo(24,-104);c.lineTo(22,-60);c.lineTo(14,-60);c.closePath();c.fill();c.fillStyle=COL.ink;c.fillRect(-70,-20,140,17);c.fillStyle='#FFFFFF';c.fillRect(6,-20,22,15);};
export const DUEL24:Dress18[]=[{body:YEL24,edge:COL.ink,W:38,tash:4,vest:coat24('#E07B00',COL.coral),hat:hatY24},{body:BLU24,edge:COL.ink,W:38,vest:coat24('#1B34C8','#FFFFFF'),hat:hatB24}];
/** coat tails and scarf behind a duellist. w = wind 0..1 */
export const tails24=(who:number,t:number,w:number)=>(c:C2,j:ReturnType<typeof rig18>)=>{const k=Math.sin(t*7+who)*10*w;c.beginPath();c.moveTo(j.hip[0]+22,j.hip[1]-20);c.lineTo(j.hip[0]-26,j.hip[1]-20);c.quadraticCurveTo(j.hip[0]-50-w*30,j.hip[1]+40,j.hip[0]-66-w*60,j.hip[1]+104+k-w*30);c.lineTo(j.hip[0]-10-w*20,j.hip[1]+96-k);c.closePath();ol(c,who?'#1B34C8':'#E07B00',16);};
/** the invented toy gun: hand at 0,0, points to +x, mouth at 98,-14 */
export function gun24(c:C2,who:number,hot=0){c.save();c.lineJoin=c.lineCap='round';c.beginPath();c.moveTo(-12,-14);c.lineTo(16,-14);c.lineTo(10,34);c.lineTo(-20,32);c.closePath();ol(c,'#7A3FD1',13);c.beginPath();c.moveTo(20,-28);c.lineTo(78,-28);c.lineTo(98,-46);c.lineTo(98,18);c.lineTo(78,0);c.lineTo(20,0);c.closePath();ol(c,who?'#9BE7FF':'#FFF0A8',13);c.beginPath();c.arc(12,-18,29,0,7);ol(c,COL.coral,13);c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(3,-27,8,0,7);c.fill();c.beginPath();c.arc(-16,-36,9,0,7);ol(c,'#FFFFFF',9);
  if(hot>0){c.globalAlpha=hot;c.fillStyle='#FFFFFF';for(const [x,y,r] of [[122,-16,26],[150,-34,20],[154,6,17],[180,-14,13]]){c.beginPath();c.arc(x+(1-hot)*40,y-(1-hot)*30,r*(1.4-hot*.4),0,7);c.fill();}}c.restore();}
export type Flag24={who:number,shape:'flag'|'stone'|'scissors',eyes:'sleep'|'open'|'rage'|'ouch'|'shy'|'dizzy',look?:number[],t:number,wave?:number};
/** the owner's face as printed on the flag, radius 62 */
export function face24(c:C2,o:Flag24){const E=(x:number)=>{const m=o.eyes;c.lineWidth=8;c.strokeStyle=c.fillStyle=COL.ink;if(m==='sleep'){c.beginPath();c.arc(x,0,13,.2,Math.PI-.2);c.stroke();return;}if(m==='ouch'){const s=x<0?1:-1;c.beginPath();c.moveTo(x-12*s,-13);c.lineTo(x+10*s,0);c.lineTo(x-12*s,13);c.stroke();return;}
    c.beginPath();c.ellipse(x,-2,19,23,0,0,7);ol(c,'#FFFFFF',9);if(m==='dizzy'){c.lineWidth=5;c.beginPath();for(let i=0;i<24;i++){const a=i*.55+o.t*9,r=i*.8;c.lineTo(x+Math.cos(a)*r,-2+Math.sin(a)*r);}c.stroke();return;}
    const l=o.look??[.6,0];c.fillStyle=COL.ink;c.beginPath();c.arc(x+l[0]*8,-2+l[1]*11,10,0,7);c.fill();if(m==='rage'){c.lineWidth=12;c.beginPath();c.moveTo(x-(x<0?-1:1)*-18,-34);c.lineTo(x+(x<0?1:-1)*18,-18);c.stroke();}};
  c.beginPath();c.arc(0,4,60,0,7);ol(c,o.who?'#BFE4FF':'#FFF3B0',11);E(-24);E(24);c.strokeStyle=c.fillStyle=COL.ink;c.lineWidth=8;const m=o.eyes;c.beginPath();
  if(m==='rage'){c.roundRect(-24,30,48,19,6);ol(c,'#FFFFFF',8);c.lineWidth=4;c.beginPath();for(const x of[-8,8]){c.moveTo(x,30);c.lineTo(x,49);}c.stroke();}else if(m==='ouch'||m==='dizzy'){c.ellipse(0,40,11,13,0,0,7);c.fill();}else if(m==='shy'){c.moveTo(-14,40);c.quadraticCurveTo(-7,32,0,40);c.quadraticCurveTo(7,48,14,40);c.stroke();}else{c.moveTo(-13,39);c.lineTo(13,39);c.stroke();}
  if(!o.who){for(const s of[-1,1]){c.beginPath();c.moveTo(0,22);c.bezierCurveTo(s*18,14,s*36,28,s*52,14);c.bezierCurveTo(s*48,38,s*20,38,0,30);c.closePath();c.fillStyle=COL.ink;c.fill();}}
  c.save();c.translate(0,6);c.scale(.78,.78);(o.who?hatB24:hatY24)(c);c.restore();}
/** living flag, middle at 0,0, about 270 x 210, the other flag is on the +x side. The cord ends at -135,0 */
export function flag24(c:C2,o:Flag24){const A=o.who?'#1E6BFF':'#FFC400',B=o.who?'#0F47C0':'#F08A00',w=(x:number)=>Math.sin(x*.022-o.t*9)*9*(o.wave??1);c.save();c.lineJoin=c.lineCap='round';
  if(o.shape==='flag'){c.beginPath();for(let x=-135;x<=135;x+=15)c.lineTo(x,-108+w(x));for(let x=135;x>=-135;x-=15)c.lineTo(x,108+w(x+30));c.closePath();ol(c,A,17);c.save();c.clip();c.fillStyle='#FFFFFF';c.beginPath();for(let x=-150;x<=150;x+=15)c.lineTo(x,-92+w(x));for(let x=150;x>=-150;x-=15)c.lineTo(x,-78+w(x));c.fill();c.beginPath();for(let x=-150;x<=150;x+=15)c.lineTo(x,78+w(x+30));for(let x=150;x>=-150;x-=15)c.lineTo(x,92+w(x+30));c.fill();c.restore();c.save();c.translate(0,14+w(0));c.scale(.98,.98);if(o.who)c.scale(-1,1);face24(c,{...o,look:o.look?[o.look[0]*(o.who?-1:1),o.look[1]]:[o.who?-.6:.6,0]});c.restore();}
  else{c.beginPath();c.moveTo(-140,-26);c.quadraticCurveTo(-90,-44,-50,-46);c.lineTo(-50,56);c.quadraticCurveTo(-96,40,-140,30);c.closePath();ol(c,B,17);
    if(o.shape==='scissors')for(const [a,l] of [[-.34,196],[.2,200]]){c.save();c.translate(20,-6);c.rotate(a);c.beginPath();c.roundRect(-20,-30,l,58,29);ol(c,A,17);c.strokeStyle=B;c.lineWidth=7;c.beginPath();c.moveTo(l-64,-18);c.lineTo(l-64,18);c.stroke();c.restore();}
    c.beginPath();c.roundRect(-76,-88,166,178,52);ol(c,A,17);c.strokeStyle=B;c.lineWidth=9;if(o.shape==='stone'){for(let i=0;i<4;i++){c.beginPath();c.roundRect(26,-90+i*45,84,47,22);ol(c,A,12);}c.beginPath();c.roundRect(-34,34,112,42,21);ol(c,A,13);}else{for(const y of[34,58]){c.beginPath();c.moveTo(34,y);c.lineTo(80,y);c.stroke();}}
    c.save();c.translate(-10,-14);c.scale(.8,.8);for(const x of[-24,24]){c.beginPath();c.ellipse(x,0,21,25,0,0,7);ol(c,'#FFFFFF',10);c.fillStyle=COL.ink;c.beginPath();c.arc(x+9,1,11,0,7);c.fill();c.strokeStyle=COL.ink;c.lineWidth=13;c.beginPath();c.moveTo(x+(x<0?-20:20),-38);c.lineTo(x+(x<0?18:-18),-22);c.stroke();}c.restore();}
  c.restore();}
const peg24=(c:C2,x:number)=>{c.beginPath();c.roundRect(x-6,-20,13,40,4);ol(c,'#F2C98A',7);};
/** washing, hangs from 0,0. 0 sock, 1 other sock, 2 green shirt, 3 dotted underpants, 4 violet trousers, 5 red handkerchief, 6 blanket. sw = swing */
export function wash24(c:C2,k:number,t:number,sw=0){c.save();c.rotate(sw);c.lineJoin=c.lineCap='round';
  if(k<2){const A=k?'#17B58A':'#FF5FA2';c.beginPath();c.moveTo(-17,-4);c.lineTo(19,-4);c.lineTo(20,66);c.quadraticCurveTo(26,84,50,92);c.quadraticCurveTo(62,116,36,118);c.quadraticCurveTo(-18,118,-17,70);c.closePath();ol(c,A,11);c.fillStyle='#FFFFFF';c.fillRect(-12,12,27,11);c.fillRect(-12,34,27,11);peg24(c,0);}
  else if(k===2){c.beginPath();c.moveTo(-34,-4);c.lineTo(34,-4);c.lineTo(78,34);c.lineTo(58,64);c.lineTo(40,50);c.lineTo(42,152);c.lineTo(-42,152);c.lineTo(-40,50);c.lineTo(-58,64);c.lineTo(-78,34);c.closePath();ol(c,'#2FB865',12);c.strokeStyle='#D9FFE4';c.lineWidth=5;for(const x of[-22,22]){c.beginPath();c.moveTo(x,8);c.lineTo(x,146);c.stroke();}for(const y of[62,104]){c.beginPath();c.moveTo(-36,y);c.lineTo(36,y);c.stroke();}c.beginPath();c.moveTo(-14,-4);c.lineTo(0,20);c.lineTo(14,-4);c.closePath();ol(c,'#FFFFFF',7);peg24(c,-26);peg24(c,26);}
  else if(k===3){c.beginPath();c.moveTo(-54,-4);c.lineTo(54,-4);c.lineTo(66,84);c.lineTo(12,88);c.lineTo(0,58);c.lineTo(-12,88);c.lineTo(-66,84);c.closePath();ol(c,'#FFFFFF',12);c.fillStyle=COL.coral;for(const [x,y] of [[-34,22],[0,26],[34,22],[-46,54],[-20,54],[22,54],[46,54],[-34,76],[36,76]]){c.beginPath();c.arc(x,y,8,0,7);c.fill();}peg24(c,-40);peg24(c,40);}
  else if(k===4){c.beginPath();c.moveTo(-42,-4);c.lineTo(42,-4);c.lineTo(52,184);c.lineTo(10,186);c.lineTo(0,58);c.lineTo(-10,186);c.lineTo(-52,184);c.closePath();ol(c,'#7A3FD1',12);c.fillStyle='#5A28A8';c.fillRect(-38,6,76,9);peg24(c,-30);peg24(c,30);}
  else if(k===5){rumaal23(c,t);peg24(c,0);}
  else{const w=(x:number)=>Math.sin(x*.05+t*3)*5;c.beginPath();c.moveTo(-140,-8);c.lineTo(140,-8);c.lineTo(146,262);for(let x=146;x>=-146;x-=18)c.lineTo(x,262+w(x));c.closePath();ol(c,'#FF6B4A',15);c.save();c.clip();for(const [y,k2] of [[26,'#FFD21F'],[62,'#FFFFFF'],[190,'#FFD21F'],[224,'#FFFFFF']] as [number,string][]){c.fillStyle=k2;c.fillRect(-160,y,320,17);}c.fillStyle='#FFFFFF';for(const x of[-90,0,90]){c.beginPath();c.moveTo(x,96);c.lineTo(x+34,134);c.lineTo(x,172);c.lineTo(x-34,134);c.closePath();c.fill();}c.restore();peg24(c,-112);peg24(c,112);}
  c.restore();}
/** shower cap, head centre at 0,0 */
export function cap24(c:C2){c.save();c.translate(0,-20);c.beginPath();c.moveTo(-72,-26);c.bezierCurveTo(-110,-130,110,-130,72,-26);c.closePath();ol(c,'#FF8FD0',15);c.fillStyle='#FFFFFF';for(const [x,y] of [[-44,-62],[0,-82],[42,-62],[-14,-52],[20,-48]]){c.beginPath();c.arc(x,y,8,0,7);c.fill();}for(let i=0;i<7;i++){c.beginPath();c.arc(-66+i*22,-26,14,0,7);ol(c,'#FFC2E6',8);}c.restore();}
const SK24='#E9A56A';
/** the uncle. dry = in shirt and trousers */
export const uncle24=(dry:boolean):Dress18=>({body:SK24,edge:COL.ink,W:42,tash:-10,vest:c=>{c.fillStyle=dry?'#2FB865':'#FFFFFF';c.fillRect(-80,-130,160,150);if(dry){c.strokeStyle='#D9FFE4';c.lineWidth=5;for(const x of[-26,0,26]){c.beginPath();c.moveTo(x,-130);c.lineTo(x,20);c.stroke();}for(const y of[-84,-44]){c.beginPath();c.moveTo(-80,y);c.lineTo(80,y);c.stroke();}}else{c.fillStyle=SK24;c.beginPath();c.ellipse(6,-120,24,34,0,0,7);c.fill();}},
  hat:dry?c=>{c.beginPath();c.moveTo(-72,-18);c.bezierCurveTo(-84,-92,40,-108,66,-44);c.bezierCurveTo(20,-62,-40,-60,-50,-18);c.closePath();ol(c,'#3A2A20',12);}:cap24});
/** what the uncle wears over the legs and arms: towel, or trousers and sleeves */
export const wear24=(dry:boolean,t=0)=>(c:C2,j:ReturnType<typeof rig18>)=>{const [x,y]=j.hip;if(!dry){const w=Math.sin(t*6)*4;c.beginPath();c.moveTo(x-40,y-22);c.lineTo(x+40,y-22);c.lineTo(x+58+w,y+100);c.lineTo(x-58+w,y+100);c.closePath();ol(c,'#E8264A',15);c.save();c.clip();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=5;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x+i*18,y-22);c.lineTo(x+i*24+w,y+100);c.stroke();}for(let i=0;i<5;i++){c.beginPath();c.moveTo(x-70,y+i*24);c.lineTo(x+70,y+i*24);c.stroke();}c.restore();c.beginPath();c.roundRect(x-44,y-32,88,20,8);ol(c,'#E8264A',10);return;}
  for(const [w,k] of [[48,COL.ink],[31,'#7A3FD1']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;for(const [a,b] of [[j.kB,j.tB],[j.kF,j.tF]]){c.beginPath();c.moveTo(x,y);c.lineTo(a[0],a[1]);c.lineTo(lerp(a[0],b[0],.75),lerp(a[1],b[1],.75));c.stroke();}}c.beginPath();c.roundRect(x-34,y-20,68,18,5);ol(c,'#5A28A8',9);};
/** cane basket full of washing, bottom centre at 0,0, about 190 wide, 210 high. k picks the colours */
export function basket24(c:C2,k:number){const P3=['#FF5FA2','#FFFFFF','#2FB865','#FFD21F','#4FB0FF','#FF6B4A','#B06CFF'];c.lineJoin='round';for(const [x,y,r,i] of [[-46,-108,44,0],[44,-108,46,1],[0,-122,50,2],[-26,-160,38,3],[28,-158,38,4],[0,-190,29,5]]){c.beginPath();c.ellipse(x,y,r*1.12,r*.86,(i-2)*.2,0,7);ol(c,P3[(i+k*3)%7],12);c.strokeStyle='rgba(11,15,46,.35)';c.lineWidth=5;c.beginPath();c.arc(x-4,y+4,r*.55,3.6,5.4);c.stroke();}
  c.beginPath();c.moveTo(-96,-96);c.lineTo(96,-96);c.lineTo(72,0);c.lineTo(-72,0);c.closePath();ol(c,'#D9964A',15);c.strokeStyle='#9A5E22';c.lineWidth=6;for(const y of[-70,-44,-20]){c.beginPath();c.moveTo(-84,y);c.lineTo(84,y);c.stroke();}for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*26,-90);c.lineTo(i*21,-6);c.stroke();}c.beginPath();c.roundRect(-104,-108,208,24,12);ol(c,'#E9B06A',11);}
/** neighbour number i, bare head or simple hair */
export const mohalla24=(i:number):Dress18=>({body:['#E9A56A','#C98048','#F3C08C','#B8703C'][i%4],edge:COL.ink,W:38,tash:i%3===1?2:undefined,vest:c=>{c.fillStyle=['#17B58A','#FF5B3D','#7A3FD1','#FFD21F','#FF5FA2','#1E6BFF','#FFFFFF'][i%7];c.fillRect(-80,-130,160,150);},hat:c=>{c.beginPath();c.moveTo(-72,-10);c.bezierCurveTo(-88,-100,88,-100,72,-26);c.bezierCurveTo(30,-54,-40,-50,-52,-10);c.closePath();ol(c,['#2A1D18','#6B6B7A','#2A1D18','#F2F2F2'][(i*3)%4],12);}});
