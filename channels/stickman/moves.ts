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
