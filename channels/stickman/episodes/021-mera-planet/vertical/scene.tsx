import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {Pose,shake,tag,burst,Face18,rig18,King21,king21,planet21,lemon21,pop21,GOLD21,MINT21} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end as number,PI=Math.PI,TAU=PI*2,I=COL.ink,PO:V=q.POPS,S=.95;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);},raw=(t:number,a:number,b:number)=>cl((t-a)/(b-a)),seg=(t:number,a:number,b:number)=>io((t-a)/(b-a));
const out=(c:C2,f:string,w=8)=>{c.lineWidth=w*2;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
// ---------- the world: the inside of the glass, in units; at zoom WZ the whole glass is on the screen
const SUN:V=[0,-150],SR=430,MY=-1000,TW=130,GW=1000,TOP=-2150,BOT=1450,WZ=.24,WC=BOT-640/WZ;
const CAM:V[]=[[0,0,15,1.08,0],[1.45,0,150,.8,.3],[3.4,0,40,1.05,.4],[5.2,0,40,.98,.3],[6.65,0,-85,1.95,.5],[8.1,0,0,.42,.35],[9.05,0,-330,.55,.5],[q.OUT,0,WC,WZ,q.WIDE-q.OUT],[q.BLOW+.08,0,-330,.55,.32],[q.BLOW+.42,0,70,.95,.5],[17.3,0,40,1.06,.4],[q.LEAP,0,15,1.08,.25]];
const cam=(t:number):V=>{let v=CAM[0].slice(1,4);for(const k of CAM.slice(1))if(t>=k[0]){const u=io((t-k[0])/k[4]);const z=v[2]*Math.pow(k[3]/v[2],u);v=[lerp(v[0],k[1],u),lerp(v[1],k[2],u),z];}return v;};
// ---------- sun = lemon: [x,y,rot,squash]
function sun(t:number):V{const w=t>q.SUCK&&t<q.TEAR?Math.sin(t*48)*9*raw(t,q.SUCK,q.TEAR):0;
  if(t<q.TEAR)return [SUN[0]+w,SUN[1]-30*raw(t,q.SUCK+.3,q.TEAR),0,1];
  if(t<q.BLOW){const u=raw(t,q.TEAR,q.THUP),k=u*u,v=t-q.THUP,b=v>0?Math.sin(v*40)*10*Math.exp(-v*9):0;return [0,lerp(SUN[1]-30,MY+30,k)+b,k*1.4,lerp(1,.44,io(u*1.1))];}
  const u=eo((t-q.BLOW)/.65);return [Math.sin(u*PI)*260,lerp(MY+30,SUN[1],u),1.4+u*(TAU*1-1.4),lerp(.44,1,u)];}
// ---------- planets with a part to play
const HAND0=128,TY=-45;
/** how far the planet is stretched, -1 = just grabbed, 0 = cover, 1 = bursts */
const pull=(t:number)=>t<2?raw(t,0,PO[0]):raw(t,q.GRAB,END)-1;
const hx=(t:number)=>{const p=pull(t);return (p<0?lerp(76,HAND0,eo(1+p)):lerp(HAND0,212,p*p*.6+p*.4))+Math.sin(t*60)*3;};
function taffy(c:C2,t:number){const h=hx(t)+14,k=cl((h-90)/150),r=lerp(100,58,k),e=lerp(40,24,k),y=TY+Math.sin(t*70)*2;
  const path=()=>{c.beginPath();c.moveTo(-h,y-e);c.bezierCurveTo(-h*.55,y-e*.7,-h*.42,y-r,0,y-r);c.bezierCurveTo(h*.42,y-r,h*.55,y-e*.7,h,y-e);c.arc(h,y,e,-PI/2,PI/2);c.bezierCurveTo(h*.55,y+e*.7,h*.42,y+r,0,y+r);c.bezierCurveTo(-h*.42,y+r,-h*.55,y+e*.7,-h,y+e);c.arc(-h,y,e,PI/2,PI*1.5);c.closePath();};
  path();out(c,'#FF6B4A',7);c.save();path();c.clip();c.fillStyle='#FFA27A';for(const x of[-.72,-.3,.08,.5]){c.beginPath();c.ellipse(x*h,y,h*.075,r*1.1,.12,0,TAU);c.fill();}c.fillStyle='rgba(27,7,32,.22)';c.fillRect(-h-50,y+r*.42,h*2+100,r);c.restore();
  c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.ellipse(-r*.35,y-r*.58,r*.34,r*.12,-.2,0,TAU);c.fill();}
const FLUNG:Pose=[-26,-14,120,140,-110,-140,60,20,-40,-20],POINT:Pose=[10,2,88,90,-30,-70,16,0,-16,-24],SITP:Pose=[-6,-4,30,120,-34,40,84,10,72,2],SITC:Pose=[-4,0,60,150,-60,-150,88,14,76,6];
const UPF:Pose=[-4,-6,150,168,-150,-168,40,-20,-30,-50],STANDP:Pose=[0,0,20,40,-20,-6,12,0,-14,-14],DEEP:Pose=[14,4,60,120,-60,-20,86,-50,60,-80],STRET:Pose=[0,0,40,30,-60,-40,12,4,-12,-4],WHI:Pose=[-12,-10,-24,-50,-34,-60,12,-4,-12,-20],DANG:Pose=[-14,-8,-30,-60,-40,-70,24,10,4,-10];
const PEEK:Pose=[24,10,30,70,-40,10,24,-6,-24,-34],WINDP:Pose=[-20,8,-40,40,40,100,40,-20,-30,-50],HITP:Pose=[26,-2,90,90,-60,-20,54,10,-44,-60],SNEAK:Pose=[20,-4,70,100,-20,30,30,-20,-20,-44],FLOATP:Pose=[0,0,30,50,-30,-46,18,-8,-14,-34],SHRUG:Pose=[-4,6,60,130,-60,-130,16,-8,-14,-34];
const HANG:Pose=[0,0,177,181,172,179,6,-2,-8,-12],LIEP:Pose=[4,14,150,215,-150,-215,46,-30,22,14],LIEW:Pose=[4,16,120,150,-150,-215,46,-30,22,14],SITUP:Pose=[12,-2,6,64,-40,-14,88,6,66,-6],LEAPP:Pose=[30,-20,100,96,90,94,-20,-40,-44,-70];
const tugP=(p:number):Pose=>{const k=cl(p);return [lerp(-26,-44,k),12,90,90,90,90,lerp(92,76,k),lerp(52,72,k),lerp(80,62,k),lerp(70,86,k)];};
// [time, x (outwards), y, rotation, pose, ease 0 = out, 1 = in, 2 = both]
type KF=[number,number,number,number,Pose,number?];
const GK:KF[]=[[1.0,250,130,0,tugP(1)],[1.2,345,95,-.55,FLUNG],[1.36,315,110,0,POINT],[1.5,315,110,0,POINT],[1.6,270,-60,.1,UPF,2],[q.SIT,0,-36,0,SITP,1],[q.STOMP,0,-36,0,SITP],[2.56,0,-430,-.25,UPF],[2.62,0,-430,-.25,UPF],[q.LAND,0,-36,0,SITC,1],[3.22,0,150,0,SITC,1],[3.26,0,190,0,SITC],[3.5,270,60,-1.0,FLUNG],[3.8,265,110,0,STANDP,2],[4.2,250,110,0,PEEK],[4.7,235,105,0,PEEK],[5.0,235,105,0,PEEK],[5.15,275,110,-.1,FLUNG],[5.35,290,110,0,STANDP],[5.6,300,110,0,STANDP],[5.85,365,120,-.1,WINDP],[6.08,375,120,-.12,WINDP],[6.25,238,90,.08,HITP,1],[6.36,238,90,.08,HITP],[6.5,195,95,.04,HITP],[6.7,195,95,0,HITP],[7.0,238,95,0,SNEAK,2],[8.0,232,95,0,SNEAK],[8.2,250,90,0,FLOATP,2],[8.75,250,90,0,FLOATP],[8.85,250,90,0,SHRUG],[9.1,250,90,0,SHRUG],[9.3,250,90,0,FLOATP],[9.6,250,60,0,FLOATP]];
const MK:KF[]=[[1.0,250,130,0,tugP(1)],[1.2,345,95,-.55,FLUNG],[1.4,315,110,0,POINT],[1.6,315,110,0,POINT],[1.8,360,420,PI*.6,UPF,2],[q.UNDER,0,552,PI,STRET,1],[2.12,0,480,PI,DEEP],[2.18,0,480,PI,DEEP],[q.STOMP,0,556,PI,STRET,1],[q.LAND,0,552,PI,STRET],[3.22,0,330,PI,DEEP,1],[3.26,0,330,PI,DEEP],[3.5,255,170,.6,FLUNG],[3.7,215,120,0,STANDP],[3.8,195,112,0,WHI],[4.1,195,108,0,WHI],[5.0,170,-20,.12,DANG,2],[5.2,235,100,-.2,FLUNG],[5.4,300,112,0,STANDP],[5.6,300,110,0,STANDP],[5.85,365,120,-.1,WINDP],[6.08,375,120,-.12,WINDP],[6.25,238,90,.08,HITP,1],[6.36,238,90,.08,HITP],[6.5,195,95,.04,HITP],[6.7,195,95,0,HITP],[7.0,238,95,0,SNEAK,2],[8.0,232,95,0,SNEAK],[8.2,250,90,0,FLOATP,2],[9.1,250,90,0,FLOATP],[9.3,250,90,0,FLOATP],[9.6,250,60,0,FLOATP]];
const LK:KF[]=[[q.LIE,232,166,-1.32,LIEP],[q.PLING+.4,232,166,-1.32,LIEP],[q.LOOK+.2,262,150,-.12,SITUP],[q.LEAP-.2,262,150,-.12,SITUP],[q.LEAP,272,158,-.2,SITUP],[q.GRAB,215,130,0,LEAPP,1]];
function kf(K:KF[],t:number):{x:number,y:number,r:number,p:Pose}{let i=1;while(i<K.length-1&&t>K[i][0])i++;const a=K[i-1],b=K[i],u=cl((t-a[0])/Math.max(.001,b[0]-a[0])),k=b[5]===1?u*u:b[5]===2?io(u):eo(u);return {x:lerp(a[1],b[1],k),y:lerp(a[2],b[2],k),r:lerp(a[3],b[3],k),p:a[4].map((v,n)=>lerp(v,b[4][n],k))};}
const rotv=(v:V,r:number):V=>[v[0]*Math.cos(r)-v[1]*Math.sin(r),v[0]*Math.sin(r)+v[1]*Math.cos(r)];
// both on one string: hands of Gold on the rim of the lemon, hands of Mint on Gold's foot
function chain(t:number){const [sx,sy,sr,sq]=sun(t),A:V=[sx-SR*.9,sy+SR*.42*sq],v=t-q.THUP;
  const up=PI-.32,sw=v>0?(up+.1)*Math.cos(v*5.2)*Math.exp(-v*2.6)+Math.sin(t*2)*.05:up,wv=(k:number)=>v<0?Math.sin(t*16+k)*.13:Math.sin(t*2+k)*.04+Math.sin(v*5.2-k*.5)*.5*Math.exp(-v*2.4);
  const j=rig18(HANG),hd=[(j.fF[0]-j.hip[0])*S,(j.fF[1]-j.hip[1])*S],ft=[(j.tF[0]-j.hip[0])*S,(j.tF[1]-j.hip[1])*S];
  const r0=sw+wv(0),h0=rotv(hd,r0),g=[A[0]-h0[0],A[1]-h0[1]],f=rotv(ft,r0),F=[g[0]+f[0],g[1]+f[1]],r1=sw*1.02+wv(1.4)+(v<0?.35:0),h1=rotv([-hd[0],hd[1]],r1);
  return [{x:g[0],y:g[1],r:r0},{x:F[0]-h1[0],y:F[1]-h1[1],r:r1}];}
function face(w:number,t:number):Face18{const f=(o:Face18):Face18=>o,bl=(a:number)=>Math.abs(t-a)<.05;
  if(t<PO[0])return f({look:[.9,-.1],turn:.9,mouth:'clack',brow:1,shut:t>.5&&t<.9?2:0,red:t>.5?(t-.5)*.9:0});
  if(t<1.25)return f({look:[.6,.8],turn:.5,mouth:'o',big:1.08});
  if(t<1.62)return f({look:[1,0],turn:1,mouth:'aaa',brow:1});
  if(w===0){if(t<q.STOMP)return f({look:[.1,0],turn:.2,mouth:'smug',lid:.4});if(t<q.LAND)return f({look:[0,.9],turn:.4,mouth:'aaa',big:1.08});if(t<3.7)return f({mouth:t<3.24?'clack':'o',spin:t*14});
    if(t<4.05)return f({look:[1,0],turn:.7,mouth:'flat'});if(t<4.45)return f({look:[1,.4],turn:.9,mouth:'o',lid:.3,brow:.5});if(t<4.72)return f({look:[0,0],turn:.05,mouth:'flat',lid:.45});if(t<5.2)return f({look:[1,.1],turn:1,mouth:'smug',brow:.6});if(t<5.5)return f({look:[.6,-.3],turn:.5,mouth:'grin'});}
  else{if(t<q.UNDER)return f({look:[.8,0],turn:.8,mouth:'flat',brow:1});if(t<q.LAND)return f({look:[.3,-.8],turn:.5,mouth:'grin',brow:.6});if(t<3.5)return f({mouth:t<3.24?'clack':'o',spin:t*14});if(t<3.75)return f({look:[-1,.6],turn:-.4,mouth:'smug'});
    if(t<5.0)return f({look:[-.9,-.7],turn:-.7,mouth:'gulp',brow:0,big:1});if(t<5.35)return f({look:[.2,1],turn:.4,mouth:'o',big:1.08});}
  if(t<PO[3])return f({look:[1,0],turn:.9,mouth:'rage',brow:1});if(t<6.45)return f({mouth:'clack',shut:2,turn:.8});if(t<6.75)return f({look:[1,.3],turn:.8,mouth:'o'});
  if(t<PO[5])return f({look:[1,lerp(.9,.15,raw(t,6.8,7.3))],turn:.8,mouth:t>7.5?'gulp':'o',big:1.08,brow:0});if(t<8.2)return f({look:[1,.1],turn:.8,mouth:'o',big:1.1});
  const m=w?-1:1;if(t<8.45)return f({look:[-1*m,0],turn:-.9*m,mouth:'flat',shut:bl(8.45)});if(t<8.72)return f({look:[1*m,0],turn:.9*m,mouth:'flat'});if(t<9.12)return f({look:[1,.1],turn:.8,mouth:'flat',lid:.2});
  if(t<q.THUP)return f({look:[.2,-1],turn:.3,mouth:'aaa',big:1.06});if(t<11.35)return f({mouth:'o',spin:t*10});if(t<13.6)return f({look:[.5,-.5],turn:.5,mouth:'flat'});if(t<q.BLOW)return f({look:[.3,-1],turn:.3,mouth:'o',big:1.1});if(t<q.LIE-.1)return f({look:[.4,-.2],turn:.3,mouth:'aaa',big:1.08});
  if(t<q.LOOK)return f({shut:2,mouth:'grin',turn:.5});if(t<q.SLIT)return f({look:[1,.2],turn:.9,mouth:'o',big:1.06});if(t<q.LEAP)return f({look:[1,-.1],turn:1,mouth:'flat',lid:.5,brow:1});if(t<q.GRAB)return f({look:[1,0],turn:1,mouth:'rage',brow:1});
  return f({look:[.9,-.1],turn:.9,mouth:'clack',brow:1});}
function king(c:C2,w:number,t:number){const sg=w?1:-1,dir=-sg;let k:any={s:S,dir,t:t+w*.7,f:face(w,t),at:'hip',cape:sg*.55+Math.sin(t*3+w)*.1};
  const bob=Math.sin(t*3.1+w*2)*7;
  const mir=(o:{x:number,y:number,r:number,p:Pose})=>{k.x=sg*o.x;k.y=o.y+bob;k.rot=-sg*o.r;k.p=o.p;};
  if(t<PO[0]||t>=q.GRAB){const p=pull(t),h=hx(t),j=Math.sin(t*64+w*2)*2.5*(1+cl(p)*2);k.x=sg*(h+lerp(104,64,cl(p)))+j;k.y=130;k.rot=0;k.p=tugP(p);k.F=[sg*h,TY+16];k.B=[sg*h,TY-16];k.bendF=-1;k.bendB=-1;k.cape=sg*1.25+Math.sin(t*7+w)*.12;
    if(t>=q.GRAB){const u=eo((t-q.GRAB)/.16);k.p=LEAPP.map((v,i)=>lerp(v,k.p[i],u));}}
  else if(t<q.LIE&&t>=q.SUCK){const m=chain(t)[w];
    if(t<q.BLOW){const a=kf(w?MK:GK,t),u=seg(t,q.SUCK,q.SUCK+.38);k.x=lerp(sg*a.x,m.x,u);k.y=lerp(a.y,m.y,u);k.rot=m.r*u;k.p=a.p.map((v,i)=>lerp(v,HANG[i],u));k.cape=t<q.THUP?lerp(.5*sg,PI-.3,u):lerp(PI-.3,.1,eo((t-q.THUP)/.5));}
    else{const h=chain(q.BLOW-.001)[w],e=kf(LK,q.LIE),u=raw(t,q.BLOW,q.LIE),v=eo(u);k.x=lerp(h.x,sg*e.x,v)+Math.sin(u*PI)*(w?320:-60);k.y=lerp(h.y,e.y,v);k.rot=lerp(h.r,-sg*e.r+TAU*sg,v);k.p=UPF.map((x,i)=>lerp(HANG[i],lerp(x,e.p[i],seg(u,.6,1)),cl(u*5)));k.cape=PI*.8-u*2;}}
  else if(t<q.SUCK){mir(kf(w?MK:GK,t));
    // hands
    if(w===0&&t>4.6&&t<5.06){const u=back((t-4.72)/.2);k.F=[lerp(-150,-15,t<4.72?0:u*.55+.45*seg(t,4.88,5.0)),lerp(40,8,seg(t,4.6,4.8))];}
    if(t>5.36&&t<6.75)k.F=fist(w,t);
    if(t>=6.95&&t<8.12){k.F=[sg*lerp(118,58,seg(t,7.35,7.95)),-62+Math.sin(t*30+w)*1.5];k.bendF=1;}
    if(t>q.STOMP&&t<q.LAND&&w===0)k.cape=t<2.56?0:PI;if(w===1&&k.rot)k.cape=lerp(.5,0,1);
    if(t>PO[3]-.2&&t<6.4)k.cape=sg*1.5;}
  else{mir(kf(LK,t));if(t<q.LOOK&&t>15.9){const W=Math.sin(t*13+w)*12;k.p=[...k.p];k.p[2]=lerp(k.p[2],100+W*.4,seg(t,15.9,16.05)*(1-seg(t,17,17.2)));k.p[3]=lerp(k.p[3],110+W*2.4,seg(t,15.9,16.05)*(1-seg(t,17,17.2)));}k.cape=t>q.LEAP?sg*1.5:sg*.15;}
  const belly=w===1&&t>=q.HIDE&&t<PO[2]?back((t-q.HIDE)/.24):0;
  const o=king21(c,w,k as King21,belly>0?(c,j)=>{const r=104*belly,wb=1+.03*Math.sin(t*20),x=lerp(120,34,cl(belly)),y=j.hip[1]-46;planet21(c,x,y+4,r,2,{rot:.2});c.save();c.beginPath();c.arc(x,y,r+5,0,TAU);c.clip();c.beginPath();c.ellipse(x,y-r*.42,r*1.25*wb,r*1.02,0,0,TAU);c.lineWidth=13;c.strokeStyle=I;c.stroke();c.fillStyle=MINT21;c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.arc(x+10,y-34,14,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(x-r*.45,y-r*.5,r*.2,r*.1,-.7,0,TAU);c.fill();c.restore();c.beginPath();c.arc(x,y,r+3,0,TAU);c.lineWidth=9;c.strokeStyle=I;c.stroke();}:undefined);
  // pointing finger
  if((w===0&&t>4.72&&t<5.06)||(t>=6.95&&t<8.12)){const h=o.to(o.j.fF),d=-sg;c.lineCap='round';for(const [lw,f] of [[27,I],[15,w?MINT21:GOLD21]] as [number,string][]){c.lineWidth=lw;c.strokeStyle=f;c.beginPath();c.moveTo(h[0]+d*8,h[1]);c.lineTo(h[0]+d*40,h[1]-2);c.stroke();}}
  return o;}
const FK:V[]=[[5.36,330,240],[q.GLOVE,335,215],[5.62,300,60],[5.85,470,30],[6.08,482,30],[PO[3],92,-10],[6.4,92,-10],[6.52,20,-10],[6.75,20,-10]];
const fist=(w:number,t:number):V=>{let i=1;while(i<FK.length-1&&t>FK[i][0])i++;const a=FK[i-1],b=FK[i],u=cl((t-a[0])/(b[0]-a[0])),k=i===5?u*u:io(u);return [(w?1:-1)*lerp(a[1],b[1],k),lerp(a[2],b[2],k)];};
const V2=(t:number)=>{let y=lerp(1150,180,back((t-1.42)/.36)),sy=1;const u=t-q.STOMP;if(t>2.1&&t<q.STOMP)sy=lerp(1,.86,seg(t,2.1,2.2));if(u>=0&&t<q.LAND)sy=1+.24*Math.cos(u*26)*Math.exp(-u*5);if(t>=q.LAND){const k=raw(t,q.LAND,3.22);sy=lerp(1,.13,k*k*.5+k*.5);y=lerp(180,205,k);}return {y,sy,sx:1+(1-sy)*.55};};
const BLU=(t:number):V=>[lerp(400,410,raw(t,0,3)),lerp(560,330,raw(t,.8,3.2))+Math.sin(t*2)*10,lerp(64,92,seg(t,1.4,2))];
function props(c:C2,t:number){
  if(t<q.HIDE+.02){const [x,y,r]=BLU(t);planet21(c,x,y,r,2,{rot:.2});}
  if(t>1.42&&t<PO[1]){const v=V2(t);planet21(c,0,v.y,190,1,{ring:v.sy>.6,sx:v.sx,sy:v.sy,rot:v.sy>.6?-.18:0});}
}
function gloves(c:C2,t:number){for(const w of[0,1]){if(t<5.15||t>=PO[3+w])continue;const sg=w?1:-1,f=fist(w,Math.max(t,5.36)),u=raw(t,5.15,q.GLOVE),x=t<q.GLOVE?sg*335:f[0],y=t<q.GLOVE?lerp(1000,215,eo(u)):f[1],h=t>=PO[3]?1-.3*Math.exp(-(t-PO[3])*20):1+(t>q.GLOVE?.25*Math.cos((t-q.GLOVE)*30)*Math.exp(-(t-q.GLOVE)*9):0);
  const sx=t>=PO[3]?.78:h;planet21(c,x,y,94,5-w,{sx,sy:2-sx});}}
// ---------- the hundred new planets
const NEW=(()=>{const L:V[]=[];let i=0;while(L.length<118&&i<4000){i++;const x=rnd(i,1)*1900-950,y=rnd(i,2)*2500-1300,r=26+Math.pow(rnd(i,3),2)*92;if(Math.abs(x)<400+r&&y>-330-r&&y<470+r)continue;if(Math.abs(x)>GW-r||y<-1250||(Math.abs(x)<190+r&&y<-800))continue;if(L.some(p=>Math.hypot(p[0]-x,p[1]-y)<(p[2]+r)*1.02))continue;L.push([x,y,r,Math.floor(rnd(i,4)*8),rnd(i,5)<.24?1:0]);}return L;})();
function newOnes(c:C2,t:number){if(t<q.BLOW)return;NEW.forEach((p,i)=>{const a=q.BLOW+i*.0055,u=(t-a)/.75;if(u<0)return;const k=eo(u),x=lerp(rnd(i,8)*160-80,p[0],k),y=lerp(MY+40,p[1],k)-Math.max(0,t-15.2)*5+Math.sin(t*1.7+i)*8;planet21(c,x,y,p[2]*lerp(.35,1,cl(u*2)),p[3],{ring:!!p[4],rot:-.4+rnd(i,6)*.8});});
  // the two hammocks
  for(const w of[0,1]){const sg=w?1:-1,u=raw(t,q.BLOW+.1,15.35);if(u<=0)continue;const up=t>q.LEAP?raw(t,q.LEAP,END)*70:0;planet21(c,sg*lerp(20,262,eo(u)),lerp(MY+60,362,eo(u))+Math.sin(t*3.1+w*2)*7+up,150*lerp(.3,1,eo(u)),w?6:7,{ring:false,rot:w?.3:-.3});}}
// ---------- stars: small bubbles, always rising
const ST=Array.from({length:230},(_,i)=>[rnd(i,11)*1900-950,rnd(i,12),2.5+Math.pow(rnd(i,13),2)*8,26+rnd(i,14)*50,rnd(i,15)]);
function stars(c:C2,t:number){for(let i=0;i<ST.length;i++){const [x0,h,r,v,g]=ST[i],H=3400,ex=Math.pow(cl((t-8.55)/.9),2)*420;let y=TOP+60+(((h*H-v*t-ex)%H)+H)%H,x=x0+Math.sin(t*1.3+i)*6;
  if(g<.62&&t>q.SUCK-.2&&t<q.BLOW+.6){const d=Math.hypot(x,y-MY)/2600,u=(t-(q.SUCK-.15)-d*.9)/.5;if(u>0){if(u>=1)continue;const k=u*u;x=lerp(x,0,k);y=lerp(y,MY-40,k);c.strokeStyle='rgba(255,226,150,.7)';c.lineWidth=r;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(lerp(x0,0,k*.75),lerp(TOP+60+(((h*H-v*t-ex)%H)+H)%H,MY-40,k*.75));c.stroke();}}
  c.globalAlpha=.55+.45*Math.sin(t*3+i*1.7);c.fillStyle=i%5?'#FFE2A0':'#FFFFFF';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}c.globalAlpha=1;}
// ---------- straw
const strawY=(t:number)=>t<q.STRAW?-3000:lerp(-2300,MY,back((t-q.STRAW)/.3))+(t>q.SUCK&&t<q.THUP?Math.sin(t*60)*5:0);
const LIPS=(-382)/WZ+WC;
function straw(c:C2,t:number){if(t<q.STRAW||(t>q.BLOW&&t>17))return;let y=strawY(t);if(t>15.2)y=lerp(MY,-2400,seg(t,15.2,16));const top=t>=q.OUT&&t<q.BLOW+.5?LIPS:Math.min(LIPS,y-2200);
  c.save();c.beginPath();c.moveTo(-TW,top);c.lineTo(-TW,y);c.bezierCurveTo(-TW,y+48,TW,y+48,TW,y);c.lineTo(TW,top);c.closePath();out(c,'#FFFFFF',11);c.save();c.clip();c.fillStyle='#F0372E';for(let i=0;i<30;i++){const a=y+120-i*230;c.beginPath();c.moveTo(-TW,a);c.lineTo(TW,a-150);c.lineTo(TW,a-35);c.lineTo(-TW,a+115);c.closePath();c.fill();}c.fillStyle='rgba(60,10,40,.20)';c.fillRect(TW*.45,top,TW,y-top+90);c.fillStyle='rgba(255,255,255,.75)';c.fillRect(-TW*.72,top,TW*.2,y-top-60);c.restore();
  c.beginPath();c.ellipse(0,y,TW-6,36,0,0,TAU);c.fillStyle='#4A0F22';c.fill();c.lineWidth=9;c.strokeStyle=I;c.stroke();
  // wind of the suction
  if(t>q.SUCK-.1&&t<q.THUP-.1){c.lineCap='round';for(let i=0;i<14;i++){const k=((t*2.4+i*.37)%1),x=(i-6.5)*110,r=1-k;c.globalAlpha=k*.7;c.strokeStyle='#FFE9C0';c.lineWidth=11;c.beginPath();c.moveTo(x*r+0,y+40+r*620);c.lineTo(x*Math.max(0,r-.13),y+40+Math.max(0,r-.13)*620);c.stroke();}}
  c.restore();}
// ---------- the drink itself
function space(c:C2){const g=c.createLinearGradient(0,TOP,0,BOT);g.addColorStop(0,'#5A2433');g.addColorStop(.45,'#3A1430');g.addColorStop(1,'#1E0A22');c.fillStyle=g;c.fillRect(-3000,-4200,6000,8400);}
// ---------- outside, in screen units at zoom WZ
function room(c:C2,t:number){const g=c.createLinearGradient(0,-960,0,640);g.addColorStop(0,'#BFEFFF');g.addColorStop(1,'#FFF1C9');c.fillStyle=g;c.fillRect(-3000,-3000,6000,6000);
  for(const [x,y,s] of [[-370,-620,1],[380,-700,.8]]){c.fillStyle='#FFFFFF';for(const [a,b,r] of [[0,0,60],[-62,16,42],[60,18,46],[20,-28,44]]){c.beginPath();c.arc(x+a*s+Math.sin(t)*6,y+b*s,r*s,0,TAU);c.fill();}}
  c.fillStyle='#8FDB9A';c.beginPath();c.moveTo(-3000,300);c.quadraticCurveTo(-300,-60,3000,260);c.lineTo(3000,900);c.lineTo(-3000,900);c.fill();}
function girl(c:C2,t:number){const blow=t>=q.BLOW?raw(t,q.BLOW,q.BLOW+.1):0,puff=seg(t,q.PUFF,q.PUFF+.35)*.55+seg(t,q.PUFF+.45,q.BLOW-.12)*.45,ch=t<q.IDEA?-1+.12*Math.sin(t*24):lerp(-1,0,seg(t,q.IDEA,q.IDEA+.15))+puff*(1-blow*.6),try1=t<q.IDEA?Math.sin(t*24)*3:0,sh=puff>.5?Math.sin(t*50)*3*(puff-.5)*2:0;
  c.save();c.translate(sh,try1);
  // body behind the glass
  c.beginPath();c.moveTo(-420,700);c.quadraticCurveTo(-420,-120,-150,-190);c.lineTo(150,-190);c.quadraticCurveTo(420,-120,420,700);c.closePath();out(c,'#FF6FB5',8);
  c.beginPath();c.rect(-62,-300,124,140);out(c,'#C98350',8);
  c.save();c.translate(0,-505);
  // plaits
  for(const s of[-1,1]){for(let i=0;i<5;i++){c.beginPath();c.ellipse(s*(222+i*7+Math.sin(t*3+i)*2),30+i*50,34-i*2,33,0,0,TAU);out(c,'#3B2233',7);}for(const k of[-1,1]){c.beginPath();c.moveTo(s*250,268);c.lineTo(s*250+k*44,240);c.lineTo(s*250+k*44,300);c.closePath();out(c,COL.yellow,7);}}
  c.beginPath();c.ellipse(0,-45,222,205,0,0,TAU);out(c,'#3B2233',8);
  // face, cheeks hollow (-1) or round (+1)
  const W=ch<0?lerp(168,112,-ch):lerp(168,262,ch),cy=ch<0?70:lerp(70,62,ch);
  c.beginPath();c.moveTo(-178,-60);c.bezierCurveTo(-184,-190,184,-190,178,-60);c.bezierCurveTo(182,-10,ch<0?lerp(178,150,-ch):W,ch<0?10:0,W,cy);c.bezierCurveTo(W*(ch<0?.9:1),cy+62,ch<0?70:W*.62,170,0,170);c.bezierCurveTo(ch<0?-70:-W*.62,170,-W*(ch<0?.9:1),cy+62,-W,cy);c.bezierCurveTo(ch<0?-lerp(178,150,-ch):-W,ch<0?10:0,-182,-10,-178,-60);c.closePath();out(c,'#DB955C',8);
  c.fillStyle='rgba(255,90,80,.35)';for(const s of[-1,1]){c.beginPath();c.ellipse(s*W*.66,cy+4,34+Math.max(0,ch)*26,24+Math.max(0,ch)*26,0,0,TAU);c.fill();}
  if(ch<-.3){c.strokeStyle='#9A5A30';c.lineWidth=9;c.lineCap='round';for(const s of[-1,1]){c.beginPath();c.moveTo(s*122,14);c.quadraticCurveTo(s*74,62,s*66,120);c.stroke();}}
  // fringe
  c.beginPath();c.moveTo(-196,-50);c.bezierCurveTo(-190,-230,190,-230,196,-50);c.quadraticCurveTo(150,-130,60,-128);c.quadraticCurveTo(10,-100,-20,-132);c.quadraticCurveTo(-140,-130,-196,-50);c.closePath();out(c,'#3B2233',7);
  // eyes: crossed at the straw, then up with an idea, then shut tight
  const idea=t>=q.IDEA&&t<q.PUFF+.4;for(const s of[-1,1]){const x=s*72,y=-38;if(t>=q.BLOW){c.strokeStyle=I;c.lineWidth=12;c.lineCap='round';c.beginPath();c.moveTo(x+s*34,y-20);c.lineTo(x-s*22,y);c.lineTo(x+s*34,y+20);c.stroke();}
    else{c.beginPath();c.ellipse(x,y,46,52,0,0,TAU);out(c,'#FFFFFF',6);const px=idea?10:-s*20,py=idea?-22:24;c.fillStyle=I;c.beginPath();c.arc(x+px,y+py,20,0,TAU);c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.arc(x+px-7,y+py-8,7,0,TAU);c.fill();}
    c.strokeStyle='#3B2233';c.lineWidth=14;c.lineCap='round';c.beginPath();const by=t<q.IDEA?-104:-122;c.moveTo(x-s*36,by+(t<q.IDEA?16:0));c.lineTo(x+s*38,by-(t<q.IDEA?2:-8));c.stroke();}
  c.strokeStyle='#9A5A30';c.lineWidth=9;c.beginPath();c.arc(0,34,16,.3,PI-.3);c.stroke();
  // lips round the straw
  c.beginPath();c.ellipse(0,118,48,30,0,0,TAU);out(c,'#E2485A',7);
  c.restore();
  if(t>q.IDEA&&t<q.IDEA+.7){const k=back((t-q.IDEA)/.16);c.save();c.translate(330,-690+80);c.scale(k,k);c.strokeStyle=COL.yellow;c.lineWidth=11;c.lineCap='round';for(let i=0;i<7;i++){const a=-PI*1.15+i*PI*1.3/6;c.beginPath();c.moveTo(Math.cos(a)*62,Math.sin(a)*62);c.lineTo(Math.cos(a)*86,Math.sin(a)*86);c.stroke();}c.beginPath();c.arc(0,0,44,0,TAU);out(c,COL.yellow,6);c.beginPath();c.rect(-18,42,36,28);out(c,'#C9D2F0',5);c.restore();}
  c.restore();}
const glassPath=(c:C2)=>{const a=GW*WZ,t=-300,b=640;c.beginPath();c.moveTo(-a-14,t);c.lineTo(-a,b-40);c.quadraticCurveTo(-a,b,-a+40,b);c.lineTo(a-40,b);c.quadraticCurveTo(a,b,a,b-40);c.lineTo(a+14,t);c.closePath();};
const SY=TOP*WZ-WC*WZ;
function world(c:C2,t:number,v:V){const [cx,cy,z]=v;c.save();c.scale(z,z);c.translate(-cx,-cy);
  const wide=t>=q.OUT&&t<q.BLOW+.5,scr=()=>{c.translate(0,WC);c.scale(1/WZ,1/WZ);};
  if(wide){c.save();scr();room(c,t);girl(c,t);
    c.fillStyle='#E9A24B';c.fillRect(-3000,600,6000,2000);c.fillStyle='#C97F2C';c.fillRect(-3000,600,6000,14);for(let i=0;i<5;i++){c.fillStyle='rgba(150,80,20,.25)';c.fillRect(-1200+i*37,700+i*60,2400,8);}
    c.fillStyle='rgba(120,50,10,.3)';c.beginPath();c.ellipse(20,650,330,34,0,0,TAU);c.fill();
    glassPath(c);c.fillStyle='rgba(235,250,255,.55)';c.fill();c.restore();
    c.save();straw(c,t);c.restore();
    c.save();c.save();scr();glassPath(c);c.restore();c.clip();c.beginPath();c.rect(-3000,TOP,6000,6000);c.clip();}
  else c.save();
  space(c);stars(c,t);
  if(!(wide&&false))straw(c,t);
  const [sx,sy,sr,sq]=sun(t),glow=t<q.TEAR?1:t<q.BLOW+.3?1-raw(t,q.TEAR,q.TEAR+.3):raw(t,q.BLOW+.3,q.BLOW+.7);
  lemon21(c,sx,sy,SR,sr,sq,glow,t);
  newOnes(c,t);props(c,t);
  const tug=t<PO[0]||t>=q.GRAB;
  if(tug){taffy(c,t);king(c,1,t);king(c,0,t);}
  else{if(t>q.PLING&&t<q.GRAB){const y=lerp(900,TY,eo((t-q.PLING)/.55));planet21(c,0,y+Math.sin(t*4)*6,100*(t>q.GRAB-.08?.95:1),0);
      if(t>q.PLING+.4&&t<q.LEAP)for(let i=0;i<5;i++){const a=t*1.5+i*TAU/5,r=150,k=.5+.5*Math.sin(t*12+i*2);c.save();c.translate(Math.cos(a)*r,TY+Math.sin(a)*r);c.scale(k,k);c.fillStyle='#FFFFFF';c.beginPath();for(let n=0;n<8;n++){const e=n*PI/4,R=n%2?6:24;c.lineTo(Math.cos(e)*R,Math.sin(e)*R);}c.fill();c.restore();}}
    if(t>=5.15&&t<q.GLOVE)gloves(c,t);king(c,1,t);king(c,0,t);if(t>=q.GLOVE)gloves(c,t);
    if(t>q.TINY-.05&&t<PO[5])planet21(c,0,lerp(420,-62,eo((t-q.TINY)/.6))+Math.sin(t*5)*3,17,0);
    // whistle
    if(t>q.WHIS&&t<PO[2])for(let i=0;i<4;i++){const n=(t-q.WHIS)*(t>4.4?3:2)-i*.8,k=n%3.2/2;if(n<0||k>1)continue;const x=lerp(250,400,k),y=-110-k*190+lerp(0,-120,raw(t,4.1,5));c.save();c.translate(x,y+Math.sin(k*9)*14);c.globalAlpha=cl((1-k)*3);c.fillStyle=c.strokeStyle='#FFFFFF';c.lineWidth=8;c.beginPath();c.ellipse(0,0,16,12,-.4,0,TAU);c.fill();c.beginPath();c.moveTo(13,-3);c.lineTo(13,-58);c.lineTo(36,-46);c.stroke();c.restore();}
  }
  // pops
  const PP:V[]=[[0,TY,150,0],[0,200,250,1],[138,-10,125,2],[-92,-10,120,5],[92,-10,120,4],[0,-62,22,0]];PP.forEach((p,i)=>{const u=t-PO[i];if(u>=0&&u<.36&&i<5)burst(c,p[0],p[1],u,p[2]*1.05,COL.yellow);pop21(c,p[0],p[1],u,p[2]*(i===5?1:.9),p[3]);});
  // stars round dizzy heads
  if(t>3.3&&t<3.72)for(const w of[0,1])for(let i=0;i<4;i++){const o=kf(w?MK:GK,t),a=t*9+i*TAU/4;c.save();c.translate((w?1:-1)*o.x+Math.cos(a)*130,o.y-190+Math.sin(a)*36);c.rotate(t*5);c.beginPath();for(let k=0;k<10;k++){const r=k%2?11:27,e=k*TAU/10;c.lineTo(Math.cos(e)*r,Math.sin(e)*r);}c.closePath();out(c,COL.yellow,4);c.restore();}
  c.restore();
  if(wide){c.save();scr();c.beginPath();c.ellipse(0,SY,GW*WZ+12,16,0,0,TAU);c.fillStyle='rgba(255,214,170,.35)';c.fill();glassPath(c);c.lineWidth=13;c.strokeStyle=I;c.stroke();c.lineWidth=5;c.strokeStyle='#FFFFFF';c.stroke();c.fillStyle='rgba(255,255,255,.33)';c.beginPath();c.roundRect(-222,-180,26,640,13);c.fill();c.beginPath();c.roundRect(-184,-150,9,420,5);c.fill();c.restore();}
  c.restore();}
export default makeScene2D(function*(view){const time=createSignal(0);view.fill('#3A1430');
  view.add(<Draw fn={c=>{const t=Math.min(time(),END-.001);c.save();let sx=0,sy=0;for(const [h,a] of [[PO[0],22],[q.STOMP,10],[PO[1],24],[PO[2],18],[PO[3],22],[PO[4],16],[q.DOCK,16],[q.THUP,26],[q.BLOW,24],[q.GRAB,14]] as [number,number][]){const [x,y]=shake(t,[h],a);sx+=x;sy+=y;}
    c.translate(sx,sy);world(c,t,cam(t));c.restore();
    const m=t<PO[0]+.12?(t<PO[0]?1:1-(t-PO[0])/.12):t>=q.GRAB+.1?back((t-q.GRAB-.1)/.16):0;if(m>0){const w=1+.035*Math.sin(t*26);tag(c,'MERA!',-262,-560,140,GOLD21,I,-7,m*w);tag(c,'MERA!',262,-560,140,MINT21,I,7,m*(2-w));}
  }}/>);
  yield* time(END,END,linear);});
