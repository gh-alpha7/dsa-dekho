import {COL,cl,lerp,rnd,eo} from '../kit';
import {easeInOutCubic} from '@motion-canvas/core';
export type Cx=CanvasRenderingContext2D;export type Pt=number[];
export const TAU=Math.PI*2,I='#120A33',W='#FFFFFF',CR=COL.cream,YE='#FFD21F',PINK='#FF2E88',CYAN='#14C8EE',GOLD='#FFB51F',RED='#EE2740',GREEN='#1FBF66',SKIN='#C98350',WALL='#7A68C9',WALL2='#6656B4',NIGHT='#1C2458';
export const PC=[PINK,CYAN,GOLD];
export const io=(x:number)=>easeInOutCubic(cl(x));
export const path=(c:Cx,p:Pt[])=>{c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));};
export const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';path(c,p);c.stroke();};
export const ol=(c:Cx,f:string|CanvasGradient,w=6)=>{if(w>0){c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();}c.fillStyle=f;c.fill();};
export const poly=(c:Cx,p:Pt[],f:string,w=6)=>{path(c,p);c.closePath();ol(c,f,w);};
export const ell=(c:Cx,x:number,y:number,rx:number,ry:number,f:string,w=6,rot=0)=>{if(rx<=.2||ry<=.2)return;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);ol(c,f,w);};
export const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number,f:string|CanvasGradient,lw=6)=>{c.beginPath();c.roundRect(x,y,w,h,r);ol(c,f,lw);};
export const limb=(c:Cx,p:Pt[],w:number,col:string)=>{line(c,p,w+10,I);line(c,p,w,col);};
export const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
export const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;const f=Math.min(1,(478-Math.abs(x))*2/(w*z));c.scale(f,f);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
export const cross=(c:Cx,x:number,y:number,r:number,w=26)=>{if(r<=1)return;for(const [k,col] of [[w*1.8,I],[w,RED]] as [number,string][]){line(c,[[x-r,y-r],[x+r,y+r]],k,col);line(c,[[x+r,y-r],[x-r,y+r]],k,col);}};
export function note(c:Cx,x:number,y:number,s:number,col:string,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);for(const [w,k] of [[17,I],[8,col]] as [number,string][]){line(c,[[-13,16],[-13,-26],[19,-34],[19,8]],w,k);}ell(c,-20,17,12,9,col,4,-.3);ell(c,12,9,12,9,col,4,-.3);line(c,[[-13,14],[-13,-26],[19,-34],[19,6]],8,col);c.restore();}
export function padlock(c:Cx,x:number,y:number,s:number){c.save();c.translate(x,y);c.scale(s,s);for(const [w,k] of [[19,I],[9,'#D8DEEA']] as [number,string][]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.arc(0,-14,18,Math.PI,0);c.lineTo(18,4);c.moveTo(-18,-14);c.lineTo(-18,4);c.stroke();}rr(c,-30,-6,60,46,9,GOLD,6);ell(c,0,13,6,6,I,0);c.fillStyle=I;c.fillRect(-3,13,6,15);c.restore();}
// ---- a dancer seen through a window; origin at the chest, about 150 tall at scale 1
export function dancer(c:Cx,x:number,y:number,s:number,k:number,t:number,o:{still?:boolean,ph?:number}={}){
  const ph=(o.ph??k*1.3),b=o.still?0:Math.sin(t*12.98+ph),j=o.still?0:-Math.abs(Math.sin(t*6.49+ph*.3))*12,sk=['#C98350','#E0A878','#A5653A','#D99A68'][k%4],sh=['#FFF3DC','#2BD47D','#FF7A2F','#8E44E0','#FF5FA2','#2E86F0','#F2F2F2','#E0202F'][k%8];
  c.save();c.translate(x+b*5,y+j);c.scale(s,s);c.rotate(b*.07);
  if(k%8===3){ // cat
    line(c,[[38,60],[66,20+b*14],[52,-12]],20,I);line(c,[[38,60],[66,20+b*14],[52,-12]],11,'#FF9D3C');ell(c,0,48,40,48,'#FF9D3C',6);for(const a of[-1,1])limb(c,[[a*26,30],[a*52,-6+a*b*16]],14,'#FF9D3C');
    poly(c,[[-40,-34],[-34,-78],[-6,-56]],'#FF9D3C');poly(c,[[40,-34],[34,-78],[6,-56]],'#FF9D3C');ell(c,0,-26,42,36,'#FF9D3C',6);for(const a of[-1,1]){ell(c,a*16,-28,8,10,W,3);ell(c,a*16,-28,3.5,8,I,0);}ell(c,0,-14,5,4,PINK,2);for(const a of[-1,1])line(c,[[a*22,-12],[a*50,-16]],3,I);ell(c,0,-2,8,6,'#8E1230',3);c.restore();return;}
  const up=[[-58,-40+b*18],[58,-40-b*18]];
  rr(c,-34,14,68,96,24,sh,6);for(const a of[0,1]){const q=a?1:-1;limb(c,[[q*30,30],[q*54,4+q*b*6],up[a]],15,sh);ell(c,up[a][0],up[a][1],10,10,sk,4);}
  const z=k%8;
  if(z===0){ell(c,0,-74,18,16,'#E8E8F0',5);}                                       // dadi: bun, glasses
  if(z===6){ell(c,38,-30+b*6,13,26,'#2A1626',5,-.4);}
  ell(c,0,-26,38,40,sk,6);
  c.fillStyle=z===0?'#E8E8F0':z===7?'#D9D9E2':'#2A1626';
  const hair=()=>{c.beginPath();c.arc(0,-30,40,Math.PI*1.02,-.06);c.quadraticCurveTo(10,-52,-39,-32);c.closePath();c.fill();};
  if(z===1){c.fillStyle='#2A1626';hair();c.fillStyle=RED;c.fillRect(-38,-46,76,13);}
  else if(z===2){for(let i=-2;i<=2;i++)poly(c,[[i*15-11,-52],[i*19,-86+Math.abs(i)*7],[i*15+11,-52]],'#2A1626',0);}
  else if(z===4){hair();c.fillStyle=RED;c.beginPath();c.arc(0,-46,5,0,TAU);c.fill();limb(c,[[up[1][0]-22,up[1][1]-10],[up[1][0]+20,up[1][1]-26]],13,'#E9B872');}
  else if(z===5){c.beginPath();c.moveTo(-42,-34);c.quadraticCurveTo(-44,-84,0,-84);c.quadraticCurveTo(44,-84,42,-34);c.quadraticCurveTo(0,-62,-42,-34);ol(c,GOLD,5);}
  else if(z===7){ell(c,0,4,24,20,'#F0F0F4',4);ell(c,0,-20,30,22,sk,0);}
  else hair();
  if(z===6){c.lineWidth=8;c.strokeStyle=CYAN;c.beginPath();c.arc(0,-30,43,Math.PI,0);c.stroke();for(const a of[-1,1])ell(c,a*41,-24,8,13,CYAN,4);}
  for(const a of[-1,1]){if(z===0||z===7){ell(c,a*15,-26,11,11,'rgba(255,255,255,.75)',4);}ell(c,a*14,-26,5,6,I,0);}
  if(z===5){line(c,[[-18,-8],[-6,-13],[0,-9],[6,-13],[18,-8]],7,I);}
  if(o.still){ell(c,0,-3,6,8,'#8E1230',4);}else{c.beginPath();c.arc(0,-10,13,.1,Math.PI-.1);c.closePath();ol(c,'#8E1230',4);}
  c.restore();
}
export const MOODS=['sleep','frown','one','wide','angry','cool'] as const;export type Mood=typeof MOODS[number];
// ---- Uncle's head, about 200 wide at scale 1
export function head(c:Cx,x:number,y:number,s:number,m:Mood,t:number,o:{cap?:boolean,talk?:boolean,rot?:number,hair?:boolean,phones?:boolean,look?:number}={}){
  c.save();c.translate(x,y);c.rotate(o.rot??0);c.scale(s,s);
  for(const a of[-1,1])ell(c,a*88,8,17,22,SKIN,7);
  c.beginPath();c.moveTo(-86,-26);c.bezierCurveTo(-104,54,-66,104,0,106);c.bezierCurveTo(66,104,104,54,86,-26);c.bezierCurveTo(78,-108,-78,-108,-86,-26);c.closePath();ol(c,SKIN,8);
  c.fillStyle='rgba(230,80,60,.22)';for(const a of[-1,1]){c.beginPath();c.arc(a*58,38,18,0,TAU);c.fill();}
  if(o.cap!==false){ // monkey cap
    c.beginPath();c.moveTo(-94,96);c.bezierCurveTo(-128,20,-122,-120,0,-126);c.bezierCurveTo(122,-120,128,20,94,96);c.quadraticCurveTo(66,128,0,130);c.quadraticCurveTo(-66,128,-94,96);c.closePath();
    c.moveTo(0,82);c.bezierCurveTo(74,80,84,36,78,-18);c.bezierCurveTo(68,-62,-68,-62,-78,-18);c.bezierCurveTo(-84,36,-74,80,0,82);c.closePath();c.lineWidth=8;c.strokeStyle=I;c.stroke();c.fillStyle='#A8452C';c.fill('evenodd');
    c.save();c.clip('evenodd');c.fillStyle='#C9603F';for(let i=-6;i<7;i++)c.fillRect(i*20-4,-130,7,60);c.fillStyle=GOLD;c.fillRect(-130,-78,260,13);c.restore();ell(c,0,-132,25,23,GOLD,7);}
  else{for(const a of[-1,1]){c.beginPath();c.moveTo(a*88,-10);c.quadraticCurveTo(a*112,-66,a*58,-82);c.quadraticCurveTo(a*70,-44,a*88,-10);c.closePath();ol(c,'#4A4456',6);}line(c,[[-30,-88],[-8,-104],[14,-90]],6,'#4A4456');}
  if(o.phones){for(const [w,k] of [[30,I],[17,PINK]] as [number,string][]){c.lineWidth=w;c.strokeStyle=k;c.beginPath();c.arc(0,-8,106,Math.PI*1.04,-.12);c.stroke();}for(const a of[-1,1])rr(c,a*104-20,-26,40,70,16,PINK,7);}
  const br=(a:number,y0:number,y1:number)=>line(c,[[a*18,y0],[a*56,y1]],13,'#4A4456');
  for(const a of[-1,1]){const ex=a*36,ey=-8;
    if(m==='sleep'||m==='frown'||(m==='one'&&a<0)){c.lineWidth=8;c.strokeStyle=I;c.lineCap='round';c.beginPath();c.arc(ex,ey-5,18,.25,Math.PI-.25);c.stroke();m==='sleep'?br(a,-40,-38):br(a,-30,-42);}
    else if(m==='cool'){}
    else{const r=m==='wide'?27:21;ell(c,ex,ey,r,m==='one'?14:r*1.08,W,6);ell(c,ex+(o.look??0)*8,ey+1,m==='wide'?7:9,m==='wide'?7:9,I,0);m==='angry'?br(a,-26,-46):br(a,-46,m==='wide'?-54:-44);}}
  if(m==='cool'){for(const a of[-1,1])rr(c,a*39-34,-34,68,48,16,I,4);line(c,[[-8,-16],[8,-16]],10,I);c.fillStyle='rgba(255,255,255,.75)';for(const a of[-1,1]){c.beginPath();c.moveTo(a*39-20,-28);c.lineTo(a*39-4,-28);c.lineTo(a*39-18,6);c.lineTo(a*39-28,6);c.fill();}br(-1,-52,-48);br(1,-56,-66);}
  ell(c,0,18,14,12,'#B8703F',5);
  const op=o.talk?.35+.65*Math.abs(Math.sin(t*13)):m==='wide'?1:0;
  if(op>0){c.beginPath();c.ellipse(0,62,m==='wide'?15:24,17*op+2,0,0,TAU);ol(c,'#7A1028',5);}else if(m==='angry'||m==='frown')line(c,[[-18,66],[0,60],[18,66]],7,I);else{c.lineWidth=7;c.strokeStyle=I;c.beginPath();c.arc(0,48,22,.4,Math.PI-.4);c.stroke();}
  c.beginPath();c.moveTo(0,32);c.bezierCurveTo(-20,22,-48,30,-60,52);c.bezierCurveTo(-40,56,-16,54,0,44);c.bezierCurveTo(16,54,40,56,60,52);c.bezierCurveTo(48,30,20,22,0,32);c.closePath();ol(c,'#4A4456',5);
  c.restore();
}
// ---- Uncle in bed: pillow, head, blanket. Origin at the head.
export function bed(c:Cx,x:number,y:number,s:number,m:Mood,t:number,o:{finger?:number,talk?:boolean,bub?:number,smile?:boolean}={}){
  c.save();c.translate(x,y);c.scale(s,s);const br=Math.sin(t*2.6);
  rr(c,-250,-190,500,170,40,'#8C5A34',9);rr(c,-205,-110,410,220,64,'#F4EEFF',9);line(c,[[-160,-70],[-130,-40]],6,'#C9BDE6');line(c,[[160,-70],[130,-40]],6,'#C9BDE6');
  head(c,0,0,1,m,t,{talk:o.talk,rot:-.1+br*.02});
  c.beginPath();c.moveTo(-300,300);c.lineTo(-285,150);c.quadraticCurveTo(-150,82-br*9,0,104-br*9);c.quadraticCurveTo(150,82-br*9,285,150);c.lineTo(300,300);c.closePath();ol(c,'#3E6FE0',9);
  c.save();c.clip();c.fillStyle='#5E8CF2';for(let i=-4;i<5;i++)for(let j=0;j<4;j++)if((i+j)%2)c.fillRect(i*76,90+j*70,76,70);c.restore();c.beginPath();c.moveTo(-285,150);c.quadraticCurveTo(-150,82-br*9,0,104-br*9);c.quadraticCurveTo(150,82-br*9,285,150);c.lineWidth=36;c.strokeStyle=I;c.stroke();c.lineWidth=20;c.strokeStyle=W;c.stroke();
  if(o.finger){const f=o.finger;limb(c,[[170,170],[190,170-150*f]],36,SKIN);ell(c,190,170-160*f,30,28,SKIN,6);limb(c,[[196,160-170*f],[198+Math.sin(t*14)*8,160-232*f]],17,SKIN);}
  if(o.bub!==0){const r=(o.bub??1)*(26+16*Math.sin(t*2.6));ell(c,34+r*.8,34-r*.5,r,r,'rgba(170,232,255,.75)',5);ell(c,34+r*.55,34-r*.85,r*.2,r*.14,W,0);}
  c.restore();
}
export const zzz=(c:Cx,x:number,y:number,s:number,t:number,k=1)=>{for(let i=0;i<3;i++){const u=(t*.55+i/3)%1;c.save();c.globalAlpha=k*Math.min(1,u*5)*(1-u);c.translate(x+u*90*s+Math.sin(u*7)*10,y-u*130*s);c.rotate(.2);c.font=`${(40+u*50)*s}px Anton`;c.textAlign='center';c.lineWidth=10*s;c.strokeStyle=I;c.strokeText('Z',0,0);c.fillStyle=W;c.fillText('Z',0,0);c.restore();}};
export function sky(c:Cx,t:number,fw=0){
  const g=c.createLinearGradient(0,-960,0,700);g.addColorStop(0,'#0D0A36');g.addColorStop(.55,'#2C1670');g.addColorStop(1,'#A02C86');c.fillStyle=g;c.fillRect(-900,-1400,1800,2800);
  for(let i=0;i<46;i++){c.fillStyle=`rgba(255,255,255,${.25+.6*Math.abs(Math.sin(t*1.6+i*2))})`;c.beginPath();c.arc(-540+rnd(i,1)*1080,-950+rnd(i,2)*1000,1.6+rnd(i,3)*2.4,0,TAU);c.fill();}
  c.fillStyle='#1D1150';for(let i=0;i<15;i++){const h=160+rnd(i,7)*360;c.fillRect(-620+i*84,520-h,85,h+700);}c.fillStyle='rgba(255,214,120,.5)';for(let i=0;i<60;i++)c.fillRect(-600+Math.floor(rnd(i,8)*60)*20,140+Math.floor(rnd(i,9)*14)*26,8,11);
  if(fw)for(let k=0;k<6;k++){const u=((t*.85+k*.37)%1),x=-440+rnd(k+Math.floor(t*.85+k*.37)*7,1)*880,y=-880+rnd(k+Math.floor(t*.85+k*.37)*7,2)*620;for(let i=0;i<14;i++){const a=i/14*TAU,r=190*eo(u);c.globalAlpha=fw*(1-u);line(c,[[x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6+60*u*u],[x+Math.cos(a)*r,y+Math.sin(a)*r+80*u*u]],8,[PINK,CYAN,GOLD,W][k%4]);}c.globalAlpha=1;}
}
export function room(c:Cx,x:number,y:number,w:number,h:number,col:string,t:number,beat=1){ // neon party room with moving beams
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=col;c.fillRect(x,y,w,h);c.globalAlpha=.3;for(let i=0;i<6;i++){const a=Math.PI/2+Math.sin(t*1.7+i*1.3)*.9;c.fillStyle=i%2?W:YE;c.beginPath();c.moveTo(x+w/2,y);c.lineTo(x+w/2+Math.cos(a-.1)*h*1.9,y+Math.sin(a-.1)*h*1.9);c.lineTo(x+w/2+Math.cos(a+.1)*h*1.9,y+Math.sin(a+.1)*h*1.9);c.fill();}c.globalAlpha=1;c.restore();}
export function ball(c:Cx,x:number,y:number,r:number,t:number){line(c,[[x,y-r*2.4],[x,y-r]],5,I);ell(c,x,y,r,r,'#DDE6F5',6);c.save();c.beginPath();c.arc(x,y,r-2,0,TAU);c.clip();for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){c.fillStyle=[PINK,CYAN,YE,W,'#B9C6E0'][Math.floor(rnd(i*9+j,Math.floor(t*6))*5)];c.fillRect(x+i*r*.3+1,y+j*r*.3+1,r*.3-3,r*.3-3);}c.restore();}
