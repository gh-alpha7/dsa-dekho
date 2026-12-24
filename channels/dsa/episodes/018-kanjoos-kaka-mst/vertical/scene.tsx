import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
type Log=[number,number,number,boolean,number[]];
const cue=C as any,END=cue.end as number,LOG=cue.log as Log[],TRAY=cue.tray as number[],TRIES=cue.tries as number[][][],SIDE=cue.side as number[],CROSS=cue.cross as number[][],LIGHT=cue.light as number[][],BIG=cue.big as {V:number[][],E:number[][]},QUIZ=cue.quiz as number[][];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;type Pt=number[];
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,GREEN='#58D66B',SKIN='#C98552',RED='#E8274B',SKY='#8FE3FF',W='#F6F4FF';
const V=(cue.P as Pt[]).map(([x,y])=>[x,y*.88+10]);          // the ten villages on screen
const CAP:Cap[]=[
 ['a1',0,'*KANJOOS KAKA* NE'],['a1',.45,'COMPUTER KO *HARA DIYA!*'],
 ['a2',0,'10 GAON TAK *BIJLI*'],['a2',.5,'SABSE *KAM TAAR* MEIN!'],
 ['a3',0,'ENGINEER BOLA, COMPUTER'],['a3',.4,'*SAARE TAREEKE* CHECK KAREGA'],['a3',.8,'*10 CRORE!*'],
 ['a4',0,'*PAGAL HAI KYA?*'],['a4',.5,'*CHHOTI* TAAR DE!'],
 ['b1',0,'KAKA KA *EK HI NIYAM*'],['b1',.47,'SABSE *CHHOTI* TAAR'],['b1',.74,'SABSE *PEHLE*'],
 ['b2',0,'PHIR USSE *BADI*'],['b2',.5,'PHIR USSE *BADI*'],
 ['b3',0,'PAR *YE WALI?*'],['b3',.36,'DONO GAON, *PEHLE SE JUDE* HAIN!'],['b4',0,'*FAALTU!*'],
 ['c1',0,'PATA KAISE CHALA?'],['c1',.24,'DONO *EK HI GROUP* MEIN HAIN!'],['c1',.56,'BATATA HAI *UNION FIND*'],['c1',.8,'WAHI *DADI* WALA'],
 ['c2',0,'BAS, *YAHI KARTE JAO*'],['c3',0,'*FAALTU!*'],['c3',.5,'*FAALTU! FAALTU!*'],['c4',0,'*9 TAAR*'],['c4',.32,'AUR DASON GAON *ROSHAN!*'],
 ['d1',0,'10 GAON PE, COMPUTER KA'],['d1',.45,'JAWAB BHI *WAHI*'],['d1',.76,'*BARABAR!*'],
 ['d2',0,'AB *GAON 20*'],['d2',.18,'KAKA? *WAHI NIYAM*'],['d2',.35,'*KAAM KHATAM!*'],['d2',.48,'COMPUTER *SAARE TAREEKE*'],['d2',.67,'CHECK KARE, TOH'],['d2',.77,'*83 LAKH SAAL!*'],
 ['d4',0,'SABSE *CHHOTI* HI KYUN?'],['d4',.28,'*DO HISSE* JODNE KO'],['d4',.48,'EK TAAR TOH *LAGEGI HI*'],['d4',.73,'TOH *SABSE CHHOTI* LAGAO!'],
 ['d5',0,'ISE KEHTE HAIN *KRUSKAL*'],['d5',.45,'*MINIMUM SPANNING TREE*'],
 ['e1',0,'*BAS BAS!*'],['e1',.22,'AB LIGHT *BAND KARO*'],['e1',.63,'*BILL AAYEGA!*'],
 ['g1',0,'AB *TUM* BATAO'],['g1',.26,'4 GAON, *5 TAAR*'],['g1',.56,'*1 SE 5* KILOMETRE KI'],
 ['g2',0,'KAKA KUL *KITNE KM*'],['g2',.6,'TAAR *LAGAYENGE?*'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0.01)return;c.save();c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;z=Math.min(z,(484-Math.abs(x))*2/w);c.translate(x,y);c.rotate(rot);c.scale(z,z);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1));
const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
const limb=(c:Cx,p:Pt[],w:number,col:string)=>{line(c,p,w+15,I);line(c,p,w,col);};
const ol=(c:Cx,f:string|CanvasGradient,w=8)=>{c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const poly=(c:Cx,p:Pt[])=>{c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.closePath();};
const disc=(c:Cx,x:number,y:number,r:number,f:string,w=8)=>{if(r<=.2)return;c.beginPath();c.arc(x,y,r,0,7);ol(c,f,w);};
function arrow(c:Cx,a:Pt,b:Pt,ga:number,gb:number,col:string,w=13,u=1){const d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<ga+gb+12||u<=0)return;const r=Math.atan2(b[1]-a[1],b[0]-a[0]),L=(d-ga-gb)*u;c.save();c.translate(a[0]+Math.cos(r)*ga,a[1]+Math.sin(r)*ga);c.rotate(r);for(const [k,cc] of [[w*.9,I],[0,col]] as [number,string][]){line(c,[[0,0],[Math.max(0,L-w*1.2),0]],w+k,cc);poly(c,[[L+w*.4,0],[L-w*1.9,-w*1.35],[L-w*1.9,w*1.35]]);c.lineWidth=k;c.lineJoin='round';c.strokeStyle=I;if(k)c.stroke();c.fillStyle=cc;c.fill();}c.restore();}
function burst(c:Cx,x:number,y:number,t:number,n=26){if(t<0||t>1.6)return;for(let i=0;i<n;i++){const a=rnd(i,3)*TAU,v=260+rnd(i,4)*520,px=x+Math.cos(a)*v*eo(t/1.2),py=y+Math.sin(a)*v*eo(t/1.2)+330*t*t;c.save();c.globalAlpha=1-cl((t-1)/.6);c.translate(px,py);c.rotate(t*8*(rnd(i,5)-.5));c.fillStyle=[YE,OR,GREEN,CR,SKY][i%5];c.fillRect(-13,-9,26,18);c.restore();}}
// ---------- the cast
type Mood='laugh'|'shout'|'smug'|'angry';
const eye=(c:Cx,x:number,y:number,r:number,lx=0,ly=0,bl=1)=>{c.beginPath();c.ellipse(x,y,r,r*1.1*bl,0,0,7);ol(c,'#FFFFFF',5);if(bl>.5){c.fillStyle=I;c.beginPath();c.arc(x+lx*r*.4,y+ly*r*.4,r*.55,0,7);c.fill();}};
function kaka(c:Cx,x:number,y:number,s:number,m:Mood,t:number,look=0){       // radius about 70
  if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);
  for(const k of[-1,1])disc(c,k*70,8,15,SKIN,6);disc(c,0,0,70,SKIN,8);
  // turban
  c.beginPath();c.moveTo(58,-58);c.quadraticCurveTo(108,-40,92,22);c.lineTo(76,-4);c.quadraticCurveTo(74,-34,44,-42);c.closePath();ol(c,'#C41636',7);
  c.beginPath();c.moveTo(-78,-20);c.quadraticCurveTo(-98,-104,0,-108);c.quadraticCurveTo(98,-104,78,-20);c.quadraticCurveTo(0,-52,-78,-20);c.closePath();ol(c,RED,7);
  c.strokeStyle=YE;c.lineWidth=7;c.lineCap='round';for(const k of[0,1,2]){c.beginPath();c.moveTo(-70+k*4,-38-k*19);c.quadraticCurveTo(-4,-72-k*13,66-k*8,-46-k*17);c.stroke();}disc(c,0,-76,12,YE,5);
  const bl=((t+.4)%2.7)<.09&&t>1?.12:1;
  if(m==='laugh'){c.strokeStyle=I;c.lineWidth=8;for(const k of[-1,1]){c.beginPath();c.arc(k*28,-2,14,Math.PI+.2,-.2);c.stroke();}}
  else if(m==='smug'){for(const k of[-1,1]){eye(c,k*28,-8,15,look,.4,bl);c.fillStyle='#B87545';c.beginPath();c.arc(k*28,-8,17,Math.PI,0);c.closePath();c.fill();c.strokeStyle=I;c.lineWidth=5;c.beginPath();c.moveTo(k*28-18,-8);c.lineTo(k*28+18,-8);c.stroke();}}
  else for(const k of[-1,1])eye(c,k*28,-8,m==='shout'?18:15,look,0,bl);
  for(const k of[-1,1]){const a=m==='shout'||m==='angry'?9:-4;line(c,[[k*46,-30-a],[k*13,-30+a]],15,I);line(c,[[k*46,-30-a],[k*13,-30+a]],7,W);}
  // mouth, gold tooth, moustache, nose
  if(m!=='angry'){const o=m==='shout'?26:m==='laugh'?20+4*Math.sin(t*26):11;c.beginPath();c.ellipse(0,38,m==='smug'?20:27,o,0,0,Math.PI);c.closePath();ol(c,'#7A1020',5);c.fillStyle=YE;c.fillRect(6,38,11,10);c.fillStyle='#fff';c.fillRect(-8,38,12,9);}
  c.beginPath();c.moveTo(0,20);c.bezierCurveTo(-24,6,-52,18,-82,-2);c.bezierCurveTo(-84,34,-40,50,0,34);c.bezierCurveTo(40,50,84,34,82,-2);c.bezierCurveTo(52,18,24,6,0,20);c.closePath();ol(c,W,6);
  c.beginPath();c.ellipse(0,10,14,12,0,0,7);ol(c,'#B87545',5);c.restore();
}
function computer(c:Cx,x:number,y:number,s:number,m:'cry'|'work'|'ok'|'old',t:number,age=0){       // about 260 wide, 260 high
  if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);
  c.beginPath();c.roundRect(-150,112,300,40,12);ol(c,'#C9BFA5',8);for(let i=0;i<9;i++){c.fillStyle=I;c.fillRect(-128+i*29,126,17,11);}c.beginPath();c.rect(-34,84,68,30);ol(c,'#B3A98F',7);
  c.beginPath();c.roundRect(-130,-110,260,200,24);const g=['#EADFC4','#A59C86'];c.lineWidth=10;ol(c,age>.5?g[1]:g[0],10);c.beginPath();c.roundRect(-106,-88,212,150,16);ol(c,m==='cry'?'#2440C8':'#0E2A6B',8);
  for(const k of[-1,1]){if(m==='old')line(c,[[k*46-18,-22],[k*46+18,-22]],9,SKY);else{c.fillStyle=SKY;c.beginPath();c.ellipse(k*46,-24,17,m==='work'?20*(((t*1.3)%1)<.08?.1:1):20,0,0,7);c.fill();c.fillStyle='#0E2A6B';c.beginPath();c.arc(k*46+(m==='work'?7*Math.sin(t*14):0),-18,8,0,7);c.fill();}
    if(m==='cry'){for(let j=0;j<2;j++){const u=(t*1.5+j*.5+(k>0?.25:0))%1;c.fillStyle='#BFF1FF';c.beginPath();c.ellipse(k*(52+10*u),6+u*120,9,13,0,0,7);c.fill();}}}
  c.strokeStyle=SKY;c.lineWidth=9;c.lineCap='round';c.beginPath();if(m==='cry')c.arc(0,48,22,Math.PI+.35,-.35);else if(m==='ok')c.arc(0,10,24,.35,Math.PI-.35);else{c.moveTo(-20,30);c.lineTo(20,30);}c.stroke();
  if(age>0){const L=250*eo(age);c.beginPath();c.moveTo(-84,20);c.quadraticCurveTo(0,60,84,20);c.quadraticCurveTo(80,60+L*.6,Math.sin(t*3)*14,40+L);c.quadraticCurveTo(-80,60+L*.6,-84,20);c.closePath();ol(c,W,7);for(const k of[-1,1])line(c,[[k*66,-52],[k*28,-48]],16,W);
    c.save();c.globalAlpha=cl(age*1.4-.3);c.strokeStyle='#FFFFFF';c.lineWidth=4;for(let i=0;i<4;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(-130,-110);c.lineTo(-130+100*Math.cos(a),-110+100*Math.sin(a));c.stroke();}for(const r of[34,64,92]){c.beginPath();c.arc(-130,-110,r,0,Math.PI/2);c.stroke();}c.restore();}
  c.restore();
}
function dadi(c:Cx,x:number,y:number,s:number,t:number){
  if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);disc(c,0,0,118,YE,9);c.beginPath();c.arc(0,0,112,0,7);c.clip();
  c.beginPath();c.moveTo(-96,130);c.quadraticCurveTo(-118,-88,0,-96);c.quadraticCurveTo(118,-88,96,130);c.closePath();ol(c,'#FF9AC2',8);disc(c,0,-88,28,W,7);disc(c,0,8,70,'#DDA06C',7);
  c.beginPath();c.moveTo(-68,0);c.quadraticCurveTo(-60,-68,0,-68);c.quadraticCurveTo(60,-68,68,0);c.quadraticCurveTo(40,-16,0,-50);c.quadraticCurveTo(-40,-16,-68,0);c.closePath();ol(c,W,6);disc(c,0,-26,7,RED,3);
  for(const k of[-1,1]){eye(c,k*28,6,14,0,0,(t%2.3)<.09?.12:1);c.strokeStyle=I;c.lineWidth=6;c.beginPath();c.arc(k*28,6,24,0,7);c.stroke();}c.strokeStyle=I;c.lineWidth=6;c.lineCap='round';c.beginPath();c.arc(0,34,18,.3,Math.PI-.3);c.stroke();c.restore();
}
function hut(c:Cx,x:number,y:number,s:number,col:string,lit:number){
  if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);
  if(lit>0){const g=c.createRadialGradient(0,0,20,0,0,135);g.addColorStop(0,`rgba(255,221,90,${.75*lit})`);g.addColorStop(1,'rgba(255,221,90,0)');c.fillStyle=g;c.fillRect(-135,-135,270,270);}
  c.beginPath();c.rect(-38,-8,76,50);ol(c,lit>.5?'#FFF0C9':'#8E93B5',7);c.beginPath();c.rect(-27,6,20,36);ol(c,'#5B3A24',5);c.beginPath();c.rect(6,4,22,20);ol(c,lit>.5?YE:'#1A2048',5);
  poly(c,[[-56,-6],[0,-54],[56,-6]]);ol(c,col,7);c.restore();
}
const COLS=['#FF9ACB','#58D66B','#8FE3FF','#FF8A3C','#B79BFF','#F2E94E','#FFFFFF','#3FD0C0','#E8475F','#7FA0FF'];
const wire=(c:Cx,a:Pt,b:Pt,u:number,col:string,w=13)=>{if(u<=0)return;const e=[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];line(c,[a,e],w+11,I);line(c,[a,e],w,col);};
function ground(c:Cx,L:number){
  const mix=(p:number[],r:number[])=>`rgb(${p.map((v,i)=>Math.round(lerp(v,r[i],L))).join(',')})`;c.fillStyle=mix([22,38,92],[38,92,120]);c.fillRect(-1200,-1300,2400,2600);
  for(let i=0;i<14;i++){const x=-520+(i%4)*330+rnd(i,1)*60,y=-560+Math.floor(i/4)*360+rnd(i,2)*60;c.save();c.translate(x,y);c.rotate(-.25+rnd(i,3)*.5);c.fillStyle=mix([28,56,108],[52,132,110]);c.beginPath();c.roundRect(-130,-95,260,190,26);c.fill();c.strokeStyle=mix([36,70,124],[74,160,120]);c.lineWidth=6;for(let k=-2;k<3;k++){c.beginPath();c.moveTo(-105,k*34);c.lineTo(105,k*34);c.stroke();}c.restore();}
}
export default makeScene2D(function*(view){
  const time=createSignal(0),Y=-620;
  const tM=cue.a2[0]-.16,tT=cue.d1[0]-.2,tB=cue.d2[0]-.12,tC=cue.d4[0]-.16,tK=cue.d5[0]-.12,tE=cue.e1[0]-.12,tG=cue.g1[0]-.2;
  const rays=(c:Cx,t:number,a:string,b:string,y=-60)=>{c.fillStyle=a;c.fillRect(-600,-1000,1200,2000);c.save();c.globalAlpha=.4;c.fillStyle=b;c.translate(0,y);for(let i=0;i<14;i++){c.save();c.rotate(i*TAU/14+t*.35);poly(c,[[0,0],[1500,-130],[1500,130]]);c.fill();c.restore();}c.restore();};
  const LAID=LOG.filter(l=>l[3]);
  const net=(c:Cx,cx:number,cy:number,s:number,P:Pt[],E:number[][],u:number,col:string,hs:number,w=13)=>{c.save();c.translate(cx,cy);c.scale(s,s);E.forEach(([a,b],i)=>wire(c,P[a],P[b],io(u*E.length-i),col,w));P.forEach((p,i)=>hut(c,p[0],p[1],hs,COLS[i%10],0));c.restore();};
  // ---------- 1. hook
  function hook(c:Cx,t:number){
    rays(c,t,OR,YE);const h=Math.abs(Math.sin(t*9))*16,hit=q('a1',.62),won=t>hit,sh=Math.sin(t*38)*(won?3:7),dn=won?eo((t-hit)/.25):0;
    for(let i=0;i<6;i++){const u=(t*.6+i/6+.1)%1;c.fillStyle=`rgba(60,60,90,${.55*(1-u)})`;c.beginPath();c.arc(300+Math.sin(i*2+u*4)*50,20-u*300,24+u*58,0,7);c.fill();}
    // body
    c.beginPath();c.moveTo(-500,1000);c.quadraticCurveTo(-500,190,-190,180);c.quadraticCurveTo(110,190,120,1000);c.closePath();ol(c,W,13);
    kaka(c,-185,10-h,2.85,'laugh',t);
    // reel of wire
    c.save();c.translate(-190,340-h*.4);c.beginPath();c.rect(-120,-82,240,164);ol(c,YE,10);c.strokeStyle='#C98500';c.lineWidth=8;for(let k=-3;k<4;k++){c.beginPath();c.moveTo(k*32-10,-78);c.lineTo(k*32+10,78);c.stroke();}for(const k of[-1,1]){c.beginPath();c.ellipse(k*122,0,30,108,0,0,7);ol(c,'#2FA8E0',10);}c.restore();
    limb(c,[[-440,430],[-410,300-h*.4],[-250,330-h*.4]],52,SKIN);limb(c,[[60,430],[40,300-h*.4],[-120,350-h*.4]],52,SKIN);
    c.save();c.translate(310+sh,235+34*dn);c.rotate(.17*dn);computer(c,0,0,1.12,'cry',t);if(won){for(const [w,cc] of [[13,I],[6,'#FFFFFF']] as [number,string][])line(c,[[-70,-98],[-28,-52],[-52,-22],[14,14],[-8,52]],w,cc);}c.restore();
    c.save();c.translate(310+sh,235+34*dn);c.rotate(.17*dn);c.translate(115,-140);c.rotate(.15-.2*dn+Math.sin(t*12)*.16);line(c,[[0,20],[0,-150]],16,I);line(c,[[0,20],[0,-150]],7,'#E9A544');poly(c,[[0,-150],[-120,-135],[-118,-62],[0,-76]]);ol(c,'#FFFFFF',8);c.restore();
    chip(c,'KANJOOS KAKA',0,-636,144,I,YE,1+.03*Math.sin(t*14),-.02);if(won){chip(c,'COMPUTER HAARA!',0,-460,122,GREEN,I,lerp(1.45,1,eo((t-hit)/.18)),.015);burst(c,310,180,t-hit,34);}else chip(c,'VS COMPUTER',0,-460,124,RED,CR,1,.015);
  }
  // ---------- 2. the night map
  const AT=[q('b1',.6),q('b2',.02),q('b2',.27),q('b2',.52),q('b2',.77),q('b3',.08),q('c2',.05),q('c2',.35),q('c2',.65),cue.c3[0]-.12,q('c3',.42),cue.c4[0]-.05];
  const REJ=LOG.map((l,i)=>l[3]?1e9:i===5?cue.b4[0]+.05:i===9?cue.c3[0]+.1:q('c3',.6)),t0=q('c4',.34);
  const HOP=.14,litAt=V.map((_,i)=>{const l=LIGHT.find(e=>e[1]===i);return l?t0+(l[2]+1)*HOP:t0;});
  const groupsAt=(t:number)=>{let g=V.map((_,i)=>i);LOG.forEach((l,i)=>{if(l[3]&&t>AT[i]+.2)g=l[4];});return g;};
  const OFF=[[95,-60],[-6,158],[-105,0],[0,64],[-98,0],[-34,40],[0,74],[-62,-56],[-105,0],[0,-62],[0,0],[-52,-62]];
  const SPOT:Pt=[-135,175];
  function map(c:Cx,t:number){
    const z1=io((t-cue.b3[0]+.1)/.4)*(1-io((t-cue.c2[0]+.1)/.3)),z=lerp(1,1.6,z1),L=io((t-t0)/.6);
    c.save();c.translate(60*z1,-110*z1);c.scale(z,z);c.translate(-260*z1,-20*z1);ground(c,L);
    // the computer tries complete networks
    const a=cue.a3[0]+.25,b=cue.a4[0]-.04,g=groupsAt(t);
    if(t>a&&t<b){for(let i=0;i<10;i++)for(let j=0;j<i;j++)line(c,[V[i],V[j]],3,'rgba(255,255,255,.13)');for(const [x,y] of TRIES[Math.floor((t-a)*11)%TRIES.length])wire(c,V[x],V[y],1,CR,11);}
    // glow around the joined group
    const gl=io((t-q('c1',.26))/.25)*z1;if(gl>0){c.save();c.globalAlpha=.5*gl;c.strokeStyle=GREEN;c.lineWidth=132+6*Math.sin(t*9);c.lineCap=c.lineJoin='round';c.beginPath();LOG.slice(0,5).forEach(([,x,y])=>{if(g[x]===g[9]){c.moveTo(V[x][0],V[x][1]);c.lineTo(V[y][0],V[y][1]);}});c.stroke();c.restore();}
    LOG.forEach(([w,x,y,ok],i)=>{const u=io((t-AT[i])/.2);if(u<=0)return;const A=V[x],B=V[y];
      if(ok){const la=LIGHT.find(e=>(e[0]===x&&e[1]===y)||(e[0]===y&&e[1]===x))!,lu=cl((t-t0-la[2]*HOP)/HOP);wire(c,A,B,u,COLS[g[x]],13);if(lu>0){const f=V[la[0]],h=V[la[1]];const e=[lerp(f[0],h[0],lu),lerp(f[1],h[1],lu)];line(c,[f,e],34,'rgba(255,221,60,.35)');line(c,[f,e],14,YE);if(lu<1)disc(c,e[0],e[1],17,'#FFFFFF',0.1);}}
      else{const T=t-REJ[i];if(T<0){wire(c,A,B,u,RED,13);}else if(T<.8){c.save();c.globalAlpha=1-cl((T-.5)/.3);c.translate((A[0]+B[0])/2+260*T,(A[1]+B[1])/2-520*T+900*T*T);c.rotate(T*7);const dx=(B[0]-A[0])/2*.8,dy=(B[1]-A[1])/2*.8;wire(c,[-dx,-dy],[dx,dy],1,RED,13);c.restore();}}});
    V.forEach((p,i)=>{const at=tM+.12+i*.07,wake=Math.max(0,1-Math.abs(t-litAt[i]-.08)/.14);let bump=0;LOG.forEach(([,x,y,ok],k)=>{if(ok&&(x===i||y===i))bump=Math.max(bump,1-Math.abs(t-AT[k]-.24)/.14);});hut(c,p[0],p[1],pop(t,at)*(g[i]===g[9]?1:1-z1)*(1+.22*Math.max(wake,bump)),COLS[g[i]],cl((t-litAt[i])/.12));});
    LOG.forEach(([w,x,y,ok],i)=>{const hold=i===5?REJ[5]:i===11?t0:AT[i]+(ok&&i>5?.36:ok?.5:.42);chip(c,w+' KM',(V[x][0]+V[y][0])/2+OFF[i][0],(V[x][1]+V[y][1])/2+OFF[i][1],i===5?40:48,ok?YE:RED,ok?I:CR,pop(t,AT[i]+.1,hold));});
    c.restore();
    if(z1>.9&&t<REJ[5]&&t>AT[5]+.2)chip(c,'?',92,-118,78,RED,CR,pop(t,AT[5]+.35)*(1+.08*Math.sin(t*14)),.1);
    // Dadi of the Union Find reel, both huts lead to her
    const td=q('c1',.56);if(t>td-.1&&z1>.5){const S=(i:number):Pt=>[60+(V[i][0]-260)*1.6,-110+(V[i][1]-20)*1.6],d:Pt=[10,300];for(const i of[9,3])arrow(c,S(i),d,75,130,CR,18,io((t-td-.15)/.25));dadi(c,d[0],d[1],1.02*pop(t,td)*(z1<1&&t>cue.c1[1]?z1:1),t);}
    if(L>0&&t<tT+.4)burst(c,0,-60,t-t0-.5,40);
    // sky panel with the sorted wires
    c.fillStyle=I;c.fillRect(-600,-1000,1200,560);c.fillStyle=YE;c.fillRect(-600,-446,1200,7);
    const ts=cue.b1[0]-.05;if(t>ts)TRAY.slice(0,12).forEach((w,i)=>{const st=t>REJ[i]?3:t>AT[i]&&LOG[i][3]&&t>AT[i]+.42?2:t>AT[i]-.12?1:0,so=io((t-ts-.35)/.4),from=(i*7+3)%12,x=lerp(from,i,so)*79-434.5,h=-Math.sin(so*Math.PI)*(i%2?26:-20);chip(c,''+w,x,-500+h,st===1?56:46,[CR,YE,GREEN,RED][st],st===3?CR:I,pop(t,ts+i*.02),0);if(st===3)line(c,[[x-30,-480],[x+30,-520]],5,I);});
    // Kaka
    const K:[number,number,number,number][]=[[cue.a4[0]-.05,0,110,3.1],[cue.b1[0]-.12,SPOT[0],SPOT[1],.95],[cue.b3[0]-.1,-385,330,1.05],[cue.b4[0]-.06,-215,250,2.2],[cue.c1[0]-.14,-385,330,1.05],[cue.c2[0]-.1,SPOT[0],SPOT[1],.95],[cue.c3[0]-.08,SPOT[0]+20,SPOT[1],1.4],[cue.c4[0]-.1,SPOT[0],SPOT[1],.95]];
    computer(c,SPOT[0],SPOT[1]-20,.92*pop(t,cue.a3[0]-.02,cue.a4[0]+.02),'work',t);
    if(t>K[0][0]){let [,x,y,s]=K[0];const p0=back((t-K[0][0])/.22);for(const [k,xx,yy,ss] of K.slice(1)){const p=io((t-k)/.2);x=lerp(x,xx,p);y=lerp(y,yy,p);s=lerp(s,ss,p);}
      const sh=(t>cue.a4[0]&&t<cue.a4[1])||(t>cue.b4[0]&&t<cue.b4[1])||(t>cue.c3[0]&&t<cue.c3[1]),m:Mood=sh?'shout':t>t0?'laugh':t>cue.b3[0]&&t<cue.b4[0]?'angry':'smug';
      if(t<cue.b1[0]){c.save();c.globalAlpha=.5*cl(p0)*(1-io((t-cue.b1[0]+.12)/.2));c.fillStyle=I;c.fillRect(-600,-439,1200,1400);c.restore();}
      kaka(c,x+(sh?Math.sin(t*46)*4*s:0),y+(t>t0?-Math.abs(Math.sin(t*10))*14:0),s*p0,m,t,z1>.5?.9:Math.sin(t*2));}
    // counter
    const n=LOG.filter((l,i)=>l[3]&&t>AT[i]+.2).length,km=LOG.reduce((s,l,i)=>s+(l[3]&&t>AT[i]+.2?l[0]:0),0);
    if(z1<.05&&t>cue.b1[0])chip(c,`TAAR ${n} / 9   ${km} KM`,190,420,52,I,n===9?GREEN:YE,pop(t,cue.b1[0]+.4),0);
    // headings
    const N=Math.min(1e8,Math.round(1e8*Math.pow(cl((t-a)/(q('a3',.84)-a)),2.2)));
    chip(c,'10 GAON',0,Y,140,YE,I,pop(t,tM+.1,q('a2',.48)),-.02);chip(c,'KAM SE KAM TAAR?',0,Y,122,CR,I,pop(t,q('a2',.5),cue.a3[0]-.02),.015);
    if(t>cue.a3[0]&&t<cue.a4[0]){chip(c,N.toLocaleString('en-IN'),0,Y-10,134,N>=1e8?RED:'#2FA8E0',CR,pop(t,cue.a3[0]),0);chip(c,'9 TAAR LAGANE KE TAREEKE',0,-495,58,I,YE,pop(t,cue.a3[0]+.25));}
    chip(c,'PAGAL HAI KYA?',0,-570,124,RED,CR,pop(t,cue.a4[0]-.02,q('a4',.48)),-.03);chip(c,'CHHOTI TAAR DE!',0,-570,124,YE,I,pop(t,q('a4',.5),cue.b1[0]-.06),.02);
    const H=(s:string,f:number,e:number,bg:string,ink:string,sz=118)=>chip(c,s,0,-635,sz,bg,ink,pop(t,f,e),0);
    H('CHHOTI SE BADI',cue.b1[0]+.02,q('b1',.97),CR,I);H('NAHI JUDE? LAGA DO',cue.b2[0]-.1,cue.b3[0]-.05,GREEN,I,108);H('PEHLE SE JUDE?',cue.b3[0],cue.b4[0]-.02,CR,I);H('FAALTU!',cue.b4[0],cue.c1[0]-.04,RED,CR,146);H('KAISE PATA?',cue.c1[0],q('c1',.24),CR,I);H('EK HI GROUP!',q('c1',.26),q('c1',.55),GREEN,I);H('UNION FIND',q('c1',.57),cue.c2[0]-.05,YE,I,134);
    H('BAAKI BHI AISE HI',cue.c2[0]-.02,cue.c3[0]-.1,CR,I,112);H('FAALTU!',cue.c3[0]-.06,q('c3',.46),RED,CR,146);H('FAALTU! FAALTU!',q('c3',.5),cue.c4[0]-.08,RED,CR,130);H('9 TAAR',cue.c4[0]-.04,t0,YE,I,140);H('SAB ROSHAN!',t0+.04,1e9,GREEN,I,136);
  }
  // ---------- 3. ten villages: a tie
  const EL=LAID.map(l=>[l[1],l[2]]);
  function tie(c:Cx,t:number){
    c.fillStyle='#2440C8';c.fillRect(-600,-1000,1200,960);c.fillStyle='#0E8F72';c.fillRect(-600,-40,1200,1040);c.fillStyle=I;c.fillRect(-600,-46,1200,12);
    const ok=t>q('d1',.74),u1=cl((t-tT-.35)/.7),u2=cl((t-tT-.55)/.7),b=ok?-Math.abs(Math.sin(t*9))*10:0;
    for(const [cy,k] of [[-285,0],[190,1]]){c.beginPath();c.roundRect(-85,cy-195,560,390,28);ol(c,k?'#0A5F4C':'#152A8E',8);}
    net(c,195,-280,.5,V,EL,u1,YE,1.15,20);net(c,195,195,.5,V,EL,u2,YE,1.15,20);
    computer(c,-300,-355+b,.86*pop(t,tT+.1),ok?'ok':'work',t);kaka(c,-300,135+b,1.35*pop(t,tT+.2),ok?'laugh':'smug',t,.8);
    chip(c,'10 CRORE CHECK',-290,-178,58,I,CR,pop(t,tT+.35));chip(c,'12 TAAR UTHAYI',-290,285,58,I,CR,pop(t,tT+.5));
    chip(c,'263 KM',-290,-98,64,YE,I,pop(t,q('d1',.45)));chip(c,'263 KM',-290,372,68,YE,I,pop(t,q('d1',.52)));
    chip(c,'10 GAON',0,Y,130,I,YE,pop(t,tT+.1,q('d1',.44)),-.015);chip(c,'JAWAB WAHI!',0,Y,130,YE,I,pop(t,q('d1',.46),q('d1',.73)),.015);chip(c,'0 - 0',0,Y,150,I,CR,pop(t,q('d1',.76)),0);
    if(ok){const s=lerp(1.9,1,eo((t-q('d1',.74))/.18));chip(c,'BARABAR!',195,-40,128,RED,CR,s,-.08);}
  }
  // ---------- 4. twenty villages: the win
  function knock(c:Cx,t:number){
    const go=q('d2',.2),kh=q('d2',.35),cs=q('d2',.48),fin=q('d2',.84),y=Math.pow(cl((t-cs)/(fin-cs)),2.6),age=cl((t-cs-.3)/(fin-cs-.2)),won=t>fin+.15;
    c.fillStyle='#0E8F72';c.fillRect(-600,-1000,1200,960);const k=age;c.fillStyle=`rgb(${lerp(36,52,k)},${lerp(64,38,k)},${lerp(200,70,k)})`;c.fillRect(-600,-40,1200,1040);c.fillStyle=I;c.fillRect(-600,-46,1200,12);
    c.beginPath();c.roundRect(-55,-485,530,400,28);ol(c,'#0A5F4C',8);net(c,210,-299,1.0,BIG.V,BIG.E,cl((t-go)/(kh-go)),YE,.42,8);
    const done=t>kh,lean=io((t-kh)/.3);
    kaka(c,-290,-335+(done?Math.sin(t*3)*5:0),1.45*pop(t,tB+.1),won||done?'laugh':'smug',t,.8);
    if(lean>0){for(const s of[-1,1]){c.save();c.translate(-290+s*62,-150+130*(1-lean)+Math.sin(t*7+s)*4);c.rotate(s*.14);c.globalAlpha=cl(lean*2);c.beginPath();c.ellipse(0,4,38,56,0,0,7);ol(c,SKIN,8);for(let i=0;i<5;i++)disc(c,(i-2)*17,-52+Math.abs(i-2)*5,i===(s<0?4:0)?13:9,SKIN,6);c.restore();}}
    chip(c,'19 TAAR',210,-84,56,YE,I,pop(t,kh-.05));
    computer(c,-255,120,1.12*pop(t,tB+.2),won?'old':t>cs?'work':'ok',t,age);
    burst(c,-290,-335,t-fin-.15,26);
    chip(c,'SAARE TAREEKE',215,10+30,66,I,CR,pop(t,cs));chip(c,'100 CRORE CHECK / SECOND',215,135,56,I,SKY,pop(t,cs+.3));
    if(t>cs+.4){chip(c,Math.round(83e5*y/1000)*1000<83e5?(Math.round(83e5*y/1000)*1000).toLocaleString('en-IN'):'83,00,000',215,265,116,RED,CR,pop(t,cs+.4)*(y>=1?1.04:1),0);chip(c,'SAAL',215,385,84,RED,CR,pop(t,cs+.5),0);}
    chip(c,'20 GAON',0,Y,140,I,YE,pop(t,tB+.1,kh-.03),-.015);chip(c,'KAAM KHATAM!',0,Y,132,GREEN,I,pop(t,kh,cs-.02),.015);chip(c,'AUR COMPUTER?',0,Y,126,I,SKY,pop(t,cs,fin+.12),-.015);
    if(won){const s=lerp(1.6,1,eo((t-fin-.15)/.18));chip(c,'KAKA 1 - 0 COMPUTER',0,Y,112,YE,I,s,-.015);}
  }
  // ---------- 5. why the shortest one
  function cut(c:Cx,t:number){
    const s1=q('d4',.28),s2=q('d4',.5),s3=q('d4',.74),BL='#4FA8FF';ground(c,0);
    const [,X,Z]=CROSS[0],a=io((t-s1)/.25);
    for(const sd of[0,1]){c.save();c.globalAlpha=.45*a;c.strokeStyle=sd?OR:BL;c.lineWidth=140;c.lineCap=c.lineJoin='round';c.beginPath();LAID.slice(0,8).forEach(([,x,y])=>{if(SIDE[x]===sd){c.moveTo(V[x][0],V[x][1]);c.lineTo(V[y][0],V[y][1]);}});c.stroke();c.restore();}
    CROSS.forEach(([w,x,y],i)=>{if(!i)return;const u=io((t-s2-i*.035)/.25),f=t-s3-i*.02;if(u<=0||f>.6)return;c.save();if(f>0){c.globalAlpha=1-f/.6;c.translate(0,700*f*f);}c.setLineDash([20,20]);const e=[lerp(V[x][0],V[y][0],u),lerp(V[x][1],V[y][1],u)];line(c,[V[x],e],8,CR);c.restore();});
    LAID.slice(0,8).forEach(([,x,y])=>wire(c,V[x],V[y],1,SIDE[x]?OR:BL));
    const u=io((t-s2)/.25);if(u>0){const w=t>s3?1+.3*Math.max(0,1-(t-s3)/.3)+.12*Math.sin(t*12):.6;if(t>s3)line(c,[V[X],V[Z]],52*w,'rgba(255,221,60,.35)');wire(c,V[X],V[Z],u,t>s3?YE:CR,17*w);}
    V.forEach((p,i)=>hut(c,p[0],p[1],1+(t>s3?.05*Math.sin(t*9+i):0),SIDE[i]?OR:BL,t>s3+.1?1:0));
    if(t>s3)chip(c,CROSS[0][0]+' KM',(V[X][0]+V[Z][0])/2+20,(V[X][1]+V[Z][1])/2-62,70,YE,I,pop(t,s3));burst(c,(V[X][0]+V[Z][0])/2,(V[X][1]+V[Z][1])/2,t-s3-.02,30);
    kaka(c,SPOT[0]+10,SPOT[1]+15,1.05,t>s3?'laugh':'smug',t,Math.sin(t*2));
    c.fillStyle=I;c.fillRect(-600,-1000,1200,560);c.fillStyle=YE;c.fillRect(-600,-446,1200,7);
    chip(c,'CHHOTI HI KYUN?',0,-590,126,CR,I,pop(t,tC+.1,s1-.02),-.015);chip(c,'2 HISSE',0,-590,144,OR,CR,pop(t,s1,s2-.02),.015);chip(c,'EK TOH LAGEGI HI',0,-590,118,CR,I,pop(t,s2,s3-.02),-.015);chip(c,'TOH SABSE CHHOTI!',0,-590,116,YE,I,pop(t,s3),.015);
  }
  // ---------- 6. the name
  function title(c:Cx,t:number){
    c.save();const z=1.08+.05*(t-tK);c.scale(z,z);ground(c,1);LAID.forEach(([,x,y])=>{line(c,[V[x],V[y]],40,'rgba(255,221,60,.3)');wire(c,V[x],V[y],1,YE,14);});V.forEach((p,i)=>hut(c,p[0],p[1],1,COLS[i],1));c.restore();
    c.fillStyle='rgba(11,15,46,.62)';c.fillRect(-600,-1000,1200,2000);
    chip(c,'KRUSKAL',0,-520,230,YE,I,t>cue.d5[0]?lerp(1.4,1,back((t-cue.d5[0]-.1)/.22)):.001,-.03);
    ([['MINIMUM','SABSE KAM TAAR',.4],['SPANNING','SAB JUDE',.54],['TREE','KOI GOL CHAKKAR NAHI',.67]] as [string,string,number][]).forEach(([a,b,f],i)=>{const u=eo((t-q('d5',f))/.22);if(u<=0)return;c.save();c.translate((1-u)*(i%2?900:-900),-240+i*228);chip(c,a,0,0,118,CR,I,1);chip(c,b,0,113,66,[OR,'#1D8A5F','#7A3BD0'][i],CR,1);c.restore();});
  }
  // ---------- 7. the bill
  function bill(c:Cx,t:number){
    const off=q('e1',.58),on=t<off,reach=io((t-q('e1',.3))/(off-q('e1',.3)));
    if(on)rays(c,t,YE,'#FFF3B0',0);else{c.fillStyle='#05071A';c.fillRect(-600,-1000,1200,2000);}
    if(on){c.beginPath();c.moveTo(-520,1000);c.quadraticCurveTo(-480,300,-120,290);c.quadraticCurveTo(240,300,280,1000);c.closePath();ol(c,W,13);
      kaka(c,-120,80+Math.sin(t*30)*4,3.1,'shout',t,.9);
      c.beginPath();c.roundRect(255,-75,210,280,24);ol(c,'#FFFFFF',11);c.beginPath();c.roundRect(310,-15,100,160,14);ol(c,'#D9DDEE',8);c.beginPath();c.roundRect(322,-3,76,70,10);ol(c,GREEN,6);
      limb(c,[[160,520],[lerp(330,400,reach),lerp(480,330,reach)],[lerp(330,368,reach),lerp(400,95,reach)]],56,SKIN);}
    else{const sx=Math.sin(t*2.4)*10,bl=(t-off)<.16||((t-off)%.7)<.09?.1:1;for(const k of[-1,1]){c.fillStyle='#fff';c.beginPath();c.ellipse(-0+k*105,-40,64,70*bl,0,0,7);c.fill();if(bl>.5){c.fillStyle=I;c.beginPath();c.arc(k*105+sx*2,-34,32,0,7);c.fill();}}c.fillStyle='rgba(255,255,255,.9)';c.fillRect(8,150,38,40);c.fillStyle=YE;c.fillRect(8,150,38,40);}
    chip(c,'BAS BAS!',0,Y,150,RED,CR,pop(t,tE+.08,q('e1',.24)),-.03);chip(c,'LIGHT BAND KARO!',0,Y,120,I,YE,pop(t,q('e1',.25),off-.02),.015);chip(c,'BILL AAYEGA!',0,-400,150,YE,I,pop(t,off+.12),-.02);if(!on)chip(c,'TAK!',330,-180,80,CR,I,pop(t,off,off+.5),.12);
  }
  // ---------- 8. quiz
  function quiz(c:Cx,t:number){
    c.fillStyle=YE;c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,91,61,.16)';for(let i=0;i<9;i++)for(let j=0;j<13;j++){c.beginPath();c.arc(-520+i*130+(j%2)*65,-900+j*150+((t*30)%150)-75,18,0,7);c.fill();}
    const P:Pt[]=[[-350,-60],[0,-330],[0,210],[350,-60]],w0=q('g1',.42),k=cue.g2[0];
    QUIZ.forEach(([,a,b],i)=>wire(c,P[a],P[b],io((t-w0-i*.24)/.2),CR,20));
    P.forEach((p,i)=>{hut(c,p[0],p[1]+Math.sin(t*4+i)*4,1.55*pop(t,tG+.15+i*.09),[OR,GREEN,'#8FA8FF','#FF9ACB'][i],0);const o=[[0,122],[126,-24],[126,30],[0,122]][i];chip(c,'ABCD'[i],p[0]+o[0],p[1]+o[1],70,I,YE,pop(t,tG+.2+i*.09));});
    QUIZ.forEach(([w,a,b],i)=>chip(c,w+' KM',(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2,70,I,CR,pop(t,w0+i*.24+.12)*(t>k?1+.05*Math.sin(t*7+i):1)));
    kaka(c,-375,360,1.0*pop(t,k-.1),'smug',t,.9);chip(c,'FAALTU NAHI!',90,390,72,RED,CR,pop(t,k+.15));
    chip(c,'AB TUM BATAO',0,Y,134,I,YE,pop(t,tG+.1,q('g1',.27)),-.02);chip(c,'4 GAON, 5 TAAR',0,Y,130,I,CR,pop(t,q('g1',.28),k-.03),.015);chip(c,'KUL KITNE KM?',0,Y,140,I,YE,pop(t,k)*(1+.02*Math.sin(t*8)),-.012);
  }
  view.add(<Draw fn={c=>{const t=time();
    const S:[number,(c:Cx,t:number)=>void,number][]=[[0,hook,0],[tM,map,0],[tT,tie,1],[tB,knock,2],[tC,cut,1],[tK,title,0],[tE,bill,2],[tG,quiz,0]];
    S.forEach(([a,f,k],i)=>{const e=i+1<S.length?S[i+1][0]+.34:1e9;if(t<a||t>e)return;if(!i){f(c,t);return;}const p=eo((t-a)/.32);c.save();c.beginPath();if(k===0)c.arc(0,-100,1300*p,0,7);else if(k===1)c.rect(540-1080*p,-960,1080*p,1920);else c.rect(-540,960-1920*p,1080,1920*p);c.clip();f(c,t);c.restore();});
  }}/>);
  const caps=captions(view,CAP,cue,END,532);
  yield* all(time(END,END,linear),caps());
});
