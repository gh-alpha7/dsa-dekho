import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end as number,A=cue.A as number[],B=cue.B as number[],LOG=cue.log as number[][],OUT=cue.out as number[],R8=cue.r8 as number[][],R=cue.R as number[][],N=cue.N as number[],QUIZ=cue.quiz as number[][];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;type Pt=number[];
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,I=COL.ink,CR=COL.cream,YE=COL.yellow,OR='#FF8A3C',RED='#E8274B',GREEN='#58D66B',PINK='#FF4FA0',SKY='#8FE3FF',W='#FFFFFF',SKIN='#D0915F';
const CAP:Cap[]=[
 ['a1',0,'SHAADI KI *PHOTO* MEIN'],['a1',.52,'*FUFAJI GAYAB!*'],
 ['a2',0,'*MUJHE* CHHUPAYA?'],['a2',.5,'MAIN *JA RAHA HOON!*'],
 ['a3',0,'*ROKO* UNHE!'],['a3',.24,'AB SAB *HEIGHT SE* LAGENGE'],['a3',.62,'MEHMAAN? *1024!*'],
 ['a4',0,'*SABKO SABSE* NAAPEIN'],['a4',.27,'TOH *5 LAKH* SE UPAR NAAP!'],['a4',.6,'HUM KARENGE'],['a4',.75,'*10,000 SE KAM* MEIN'],
 ['b1',0,'PEHLE *8 LOG*'],['b1',.34,'*DO LINES*'],['b1',.62,'DONO MEIN *CHHOTA AAGE*'],
 ['b2',0,'BAS *AAGE WALE DO* KO NAAPO'],['b2',.52,'JO *CHHOTA*'],['b2',.72,'WO *PHOTO MEIN!*'],
 ['b3',0,'*PHIR WAHI*'],['b3',.5,'AUR *PHIR WAHI*'],
 ['b4',0,'PEECHE WALON KO *KYUN NAHI?*'],['b4',.42,'WO TOH *AAGE WALE SE*'],['b4',.7,'*LAMBE* HI HAIN!'],
 ['b5',0,'*4, 5, 6!*'],['b5',.36,'EK LINE *KHATAM?*'],['b5',.62,'TOH BAAKI *BINA NAAPE* ANDAR!'],
 ['c1',0,'PAR YE *DO LINES*'],['c1',.36,'SAHI *KAISE BANI?*'],['c1',.68,'*ISI TRICK SE!*'],
 ['c2',0,'*AKELA* BANDA?'],['c2',.38,'WO KHUD EK *SAHI LINE* HAI!'],
 ['c3',0,'*1 AUR 1*, DO'],['c3',.32,'*2 AUR 2*, CHAAR'],['c3',.64,'HAR ROUND, *LINE DOUBLE!*'],
 ['c4',0,'*10 ROUND* MEIN'],['c4',.26,'SAB *EK LINE* MEIN'],['c4',.55,'AUR *NAAP?*'],['c4',.7,'*10,000 SE KAM!*'],
 ['d1',0,'ISE KEHTE HAIN'],['d1',.42,'*MERGE SORT*'],
 ['d2',0,'CHALO, *SMILE!*'],['d2',.42,'FUFAJI, *SABSE AAGE!*'],
 ['d3',0,'*RUKO!*'],['d3',.32,'MERI *AANKH BAND* THI!'],
 ['g1',0,'AB *TUM*'],['g1',.2,'EK LINE MEIN *1, 2, 3*'],['g1',.6,'DOOSRI MEIN *7, 8, 9*'],
 ['g2',0,'*ISI TRICK* SE'],['g2',.36,'*KITNI BAAR* NAAPNA PADEGA?'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0.01)return;c.save();c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;z=Math.min(z,(478-Math.abs(x))*2/w);c.translate(x,y);c.rotate(rot);c.scale(z,z);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1));
const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
let LW=1;                                                   // thinner outlines when a small figure is drawn big
const ol=(c:Cx,f:string|CanvasGradient,w=8)=>{c.lineWidth=w*LW;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const poly=(c:Cx,p:Pt[])=>{c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.closePath();};
const disc=(c:Cx,x:number,y:number,r:number,f:string,w=8)=>{if(r<=.2)return;c.beginPath();c.arc(x,y,r,0,7);ol(c,f,w);};
const limb=(c:Cx,p:Pt[],w:number,col:string)=>{line(c,p,w+14*LW,I);line(c,p,w,col);};
const fill=(c:Cx,f:string)=>{c.fillStyle=f;c.fillRect(-600,-1000,1200,2000);};
function burst(c:Cx,x:number,y:number,t:number,n=26){if(t<0||t>1.6)return;for(let i=0;i<n;i++){const a=rnd(i,3)*TAU,v=260+rnd(i,4)*520,px=x+Math.cos(a)*v*eo(t/1.2),py=y+Math.sin(a)*v*eo(t/1.2)+330*t*t;c.save();c.globalAlpha=1-cl((t-1)/.6);c.translate(px,py);c.rotate(t*8*(rnd(i,5)-.5));c.fillStyle=[YE,OR,GREEN,CR,PINK][i%5];c.fillRect(-13,-9,26,18);c.restore();}}
const rays=(c:Cx,t:number,a:string,b:string,y=-60)=>{fill(c,a);c.save();c.globalAlpha=.4;c.fillStyle=b;c.translate(0,y);for(let i=0;i<14;i++){c.save();c.rotate(i*TAU/14+t*.35);poly(c,[[0,0],[1500,-130],[1500,130]]);c.fill();c.restore();}c.restore();};
// ---------- the cast
type Mood='laugh'|'shout'|'smug'|'shut';
function fufa(c:Cx,x:number,y:number,s:number,m:Mood,t:number,look=0,tail=true){      // head only, radius 70, turban top at -108
  if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);
  for(const k of[-1,1])disc(c,k*70,10,15,SKIN,6);disc(c,0,0,70,SKIN,8);
  if(m==='shout'){c.fillStyle='rgba(232,39,75,.4)';c.beginPath();c.arc(0,0,66,0,7);c.fill();}
  if(tail){c.beginPath();c.moveTo(-60,-50);c.quadraticCurveTo(-112,-30,-98,46);c.lineTo(-74,18);c.quadraticCurveTo(-72,-20,-44,-36);c.closePath();ol(c,'#D82C7C',7);}
  c.beginPath();c.moveTo(-80,-18);c.quadraticCurveTo(-100,-106,0,-108);c.quadraticCurveTo(100,-106,80,-18);c.quadraticCurveTo(0,-54,-80,-18);c.closePath();ol(c,PINK,7);
  c.strokeStyle='#FFD0E6';c.lineWidth=6;c.lineCap='round';for(const k of[0,1,2]){c.beginPath();c.moveTo(70-k*4,-36-k*19);c.quadraticCurveTo(4,-70-k*13,-66+k*8,-44-k*17);c.stroke();}disc(c,0,-74,13,YE,5);
  const bl=((t+.4)%2.7)<.09&&t>1?.12:1;
  for(const k of[-1,1]){if(m==='shut'||m==='laugh'){c.strokeStyle=I;c.lineWidth=8;c.beginPath();if(m==='shut')c.arc(k*28,-12,15,.25,Math.PI-.25);else c.arc(k*28,-2,14,Math.PI+.2,-.2);c.stroke();}
    else{const r=m==='shout'?18:15;c.beginPath();c.ellipse(k*28,-8,r,r*1.1*bl,0,0,7);ol(c,W,5);if(bl>.5){c.fillStyle=I;c.beginPath();c.arc(k*28+look*r*.4,-7,r*.52,0,7);c.fill();}}
    const a=m==='shout'?10:m==='shut'?-7:-3;line(c,[[k*48,-32-a],[k*12,-30+a]],11,I);}
  const o=m==='shout'?28+3*Math.sin(t*30):m==='laugh'?19:m==='shut'?20:9;c.beginPath();c.ellipse(m==='shut'?6:0,37,m==='shut'?17:24,o,0,0,Math.PI);c.closePath();ol(c,'#7A1020',5);if(m!=='shut'){c.fillStyle=W;c.fillRect(-13,37,26,8);}
  c.fillStyle=I;c.beginPath();c.moveTo(0,20);c.bezierCurveTo(-20,8,-44,24,-66,14);c.bezierCurveTo(-88,8,-92,-14,-78,-22);c.bezierCurveTo(-104,-20,-104,30,-70,38);c.bezierCurveTo(-40,46,-14,40,0,30);c.bezierCurveTo(14,40,40,46,70,38);c.bezierCurveTo(104,30,104,-20,78,-22);c.bezierCurveTo(92,-14,88,8,66,14);c.bezierCurveTo(44,24,20,8,0,20);c.closePath();c.fill();
  c.beginPath();c.ellipse(0,10,14,12,0,0,7);ol(c,'#B87545',5);c.restore();
}
// 0 Fufaji, 1 dadi, 2 girl, 3 specs boy, 4 aunty, 5 shades, 6 bald uncle, 7 Lambu, 8 bride, 9 groom
const CLOTH=[YE,'#F4F1FF','#FF6FAE','#4FA8FF','#B0307E','#F2F2F2','#8A6BE0','#23305E','#D01F3C','#F6DFA6'],SK=['#D0915F','#E0AB7C','#C98552','#E2AE80','#D79A68','#A9683C','#C98552','#E0AB7C','#E2AE80','#C98552'];
const topOf=(id:number,k:number)=>(id===0?52:id===1?56:id===9?54:42)*k;               // from the middle of the head to the very top
function face(c:Cx,x:number,y:number,k:number,id:number,t:number,look=0,mood:Mood='laugh'){   // radius 34k
  if(id===0){fufa(c,x,y,k*.48,mood,t,look);return;}
  c.save();c.translate(x,y);c.scale(k,k);const hair=id===1?'#F2F0F8':'#241833';
  if(id===1)disc(c,0,-40,15,hair,6);
  if(id===2)for(const s of[-1,1])disc(c,s*36,8,12,hair,5);
  if(id===4){disc(c,30,-22,17,hair,6);disc(c,41,-33,6,PINK,4);}
  if(id===8){c.beginPath();c.ellipse(0,6,43,48,0,0,7);ol(c,'#D01F3C',6);}
  for(const s of[-1,1])disc(c,s*33,4,7,SK[id],5);disc(c,0,0,34,SK[id],7);
  c.save();c.beginPath();c.arc(0,0,31,0,7);c.clip();c.fillStyle=hair;
  if(id===1||id===2||id===4||id===8){c.beginPath();c.moveTo(-40,-2);c.quadraticCurveTo(-26,-20,0,-27);c.quadraticCurveTo(26,-20,40,-2);c.lineTo(40,-50);c.lineTo(-40,-50);c.fill();}
  if(id===3||id===5){c.beginPath();c.moveTo(-40,-8);c.lineTo(-10,-14);c.lineTo(6,-10);c.lineTo(40,-14);c.lineTo(40,-50);c.lineTo(-40,-50);c.fill();}
  if(id===7){c.beginPath();c.ellipse(0,-34,40,18,0,0,7);c.fill();}
  if(id===6){c.fillRect(-36,-6,8,14);c.fillRect(28,-6,8,14);}c.restore();
  if(id===3||id===5){c.beginPath();c.moveTo(-34,-10);c.quadraticCurveTo(-30,-42,4,-41);c.quadraticCurveTo(34,-38,34,-10);c.quadraticCurveTo(0,-24,-34,-10);c.closePath();ol(c,hair,5);}
  if(id===7){c.fillStyle=I;for(const w of[14,10]){c.fillStyle=w===14?I:hair;for(let i=0;i<8;i++){const a=Math.PI*(1.06+i*.126);c.beginPath();c.arc(Math.cos(a)*29,Math.sin(a)*27,w,0,7);c.fill();}}}
  if(id===9){c.beginPath();c.moveTo(-38,-8);c.quadraticCurveTo(-46,-52,0,-52);c.quadraticCurveTo(46,-52,38,-8);c.quadraticCurveTo(0,-26,-38,-8);c.closePath();ol(c,RED,6);disc(c,0,-34,7,YE,4);}
  const bl=((t+id*.7)%2.9)<.09?.15:1;
  if(id===5){for(const s of[-1,1]){c.fillStyle=I;c.beginPath();c.roundRect(s*14-13,-10,26,17,6);c.fill();}line(c,[[-10,-5],[10,-5]],4,I);line(c,[[-19,-6],[-13,-6]],3,W);line(c,[[9,-6],[15,-6]],3,W);}
  else for(const s of[-1,1]){c.fillStyle=W;c.beginPath();c.ellipse(s*13,-3,8.5,10*bl,0,0,7);c.fill();c.fillStyle=I;c.beginPath();c.ellipse(s*13+look*3,-2,5,6*bl,0,0,7);c.fill();if(id===3||id===1){c.strokeStyle=I;c.lineWidth=3.5;c.beginPath();c.arc(s*13,-3,12,0,7);c.stroke();}}
  if(id===1||id===4||id===8){c.fillStyle=RED;c.beginPath();c.arc(0,-17,4,0,7);c.fill();}
  if(id===6){c.strokeStyle=I;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(-15,13);c.quadraticCurveTo(0,6,15,13);c.stroke();}
  c.beginPath();if(mood==='shout'){c.ellipse(0,18,8,9,0,0,7);}else{c.arc(0,13,11,.1,Math.PI-.1);c.closePath();}c.fillStyle='#7A1020';c.fill();c.restore();
}
function guest(c:Cx,x:number,y:number,h:number,k:number,id:number,t:number,o:{look?:number,mood?:Mood,walk?:number,num?:number,arms?:boolean,cloth?:string}={}){
  c.save();c.translate(x,y);const hy=-(h-topOf(id,k)),w=o.walk?Math.sin(o.walk)*10*k:0,cl1=o.cloth||CLOTH[id];
  for(const s of[-1,1])limb(c,[[s*13*k,-30*k],[s*13*k+s*w,-7*k]],13*k,id===7||id===5?'#1B2140':'#7A5A3C');
  if(o.arms)for(const s of[-1,1])limb(c,[[s*24*k,hy+50*k],[s*46*k,hy+(26+8*Math.sin(t*12+s))*k],[s*50*k,hy-4*k]],12*k,cl1);
  else for(const s of[-1,1])limb(c,[[s*24*k,hy+48*k],[s*33*k,Math.min(-30*k,hy+92*k)]],11*k,cl1);
  c.beginPath();c.moveTo(-20*k,hy+30*k);c.lineTo(20*k,hy+30*k);c.quadraticCurveTo(32*k,hy+36*k,34*k,-20*k);c.lineTo(-34*k,-20*k);c.quadraticCurveTo(-32*k,hy+36*k,-20*k,hy+30*k);c.closePath();ol(c,cl1,7);
  if(o.num!==undefined)text(c,''+o.num,0,(hy+34*k-20*k)/2,62*k*.8,I);
  else if(id===7){poly(c,[[-14*k,hy+36*k],[14*k,hy+52*k],[14*k,hy+36*k],[-14*k,hy+52*k]]);c.fillStyle=RED;c.fill();}
  else if(id===4||id===8)line(c,[[-22*k,hy+42*k],[24*k,-32*k]],10*k,YE);
  else for(let j=0;j<3;j++){const by=hy+(46+j*15)*k;if(by<-28*k){c.fillStyle=I;c.beginPath();c.arc(0,by,3.4*k,0,7);c.fill();}}
  face(c,0,hy,k,id,t,o.look||0,o.mood);c.restore();
}
const ID:Record<number,number>={150:0,154:1,158:2,162:3,166:4,175:5,183:6,190:7},H=(cm:number)=>172+(cm-150)*3.8;
function lawn(c:Cx,t:number){fill(c,'#2E9E63');for(let i=0;i<9;i++){c.fillStyle=i%2?'#2A935B':'#34AA6B';c.fillRect(-600,-1000+i*230,1200,230);}
  c.fillStyle='#7A1F4B';c.fillRect(-600,-1000,1200,480);for(let i=0;i<9;i++){c.fillStyle=i%2?'#8E2759':'#A8326B';c.beginPath();c.moveTo(-600+i*140,-1000);c.lineTo(-460+i*140,-1000);c.lineTo(-460+i*140,-535);c.quadraticCurveTo(-530+i*140,-485,-600+i*140,-535);c.fill();}
  for(let i=0;i<19;i++){const x=-540+i*60,y=-515+Math.sin(i*Math.PI/3)*13+Math.sin(t*3+i)*2;c.fillStyle=i%2?YE:OR;c.beginPath();c.arc(x,y,15,0,7);c.fill();}}
export default makeScene2D(function*(view){
  const time=createSignal(0),Y=-640;
  const tP=cue.a2[0]-.1,tL=cue.a3[0]-.12,tX=cue.a4[0]-.1,tB=cue.b1[0]-.14,tC=cue.c1[0]-.14,tR=cue.c4[0]-.14,tT=cue.d1[0]-.16,tS=cue.d2[0]-.12,tE=cue.d3[0]-.2,tG=cue.g1[0]-.2;
  // ---------- 1. the photo without Fufaji
  function photo(c:Cx,t:number){
    fill(c,'#5A1236');for(let i=0;i<8;i++)for(let j=0;j<13;j++){c.fillStyle='rgba(255,210,31,.10)';c.beginPath();c.arc(-525+i*150+(j%2)*75,-960+j*160,24,0,7);c.fill();}
    const z=1+.018*t;c.save();c.translate(0,18);c.scale(z,z);c.beginPath();c.rect(-478,-488,956,900);ol(c,YE,14);c.beginPath();c.rect(-440,-450,880,824);ol(c,'#FFE3C2',8);c.save();c.clip();
    c.fillStyle='#F6B7C9';c.fillRect(-440,-450,880,420);for(let i=0;i<7;i++){c.strokeStyle=i%2?OR:YE;c.lineWidth=16;c.setLineDash([1,19]);c.lineCap='round';c.beginPath();c.moveTo(-440+i*147,-450);c.lineTo(-440+i*147,-170+(i%2)*70);c.stroke();c.setLineDash([]);}c.fillStyle='#B4552D';c.fillRect(-440,230,880,200);
    const S=(x:number,y:number,k:number,h:number,id:number,arms=false)=>{LW=.55;c.save();c.translate(x,y);c.scale(k,k);guest(c,0,0,h,1,id,t,{arms});c.restore();LW=1;};
    S(-345,400,2.3,240,8);S(352,400,2.3,250,9);
    // Fufaji hops behind Lambu: only the safa and the waving hands get through
    const hop=Math.abs(Math.sin(t*6.5))*62;
    for(const s of[-1,1])limb(c,[[150+s*70,-10],[150+s*88+Math.sin(t*17+s)*20,-190-hop*.6]],34,YE),disc(c,150+s*88+Math.sin(t*17+s)*20,-205-hop*.6,26,SKIN,7);
    fufa(c,150,70-hop,1.5,'shout',t,0,false);
    S(20,760,4.1,265,7);
    c.restore();
    const u=io((t-.35)/.4);if(u>0){c.strokeStyle=RED;c.lineWidth=15;c.lineCap='round';c.beginPath();c.ellipse(178,-10,138,132,-.1,-2,-2+TAU*1.04*u);c.stroke();}
    c.restore();
    chip(c,'FUFAJI GAYAB!',0,Y,158,YE,I,1+.025*Math.sin(t*13),-.02);
    const f=cl((t-.12)/.05)*(1-io((t-.15)/.2));if(f>0){c.save();c.globalAlpha=f*.7;fill(c,W);c.restore();}
  }
  // ---------- 2. Fufaji bursts out
  function angry(c:Cx,t:number){
    rays(c,t,RED,OR,40);const p=back((t-tP)/.25),g=q('a2',.5),w=t>g?(t-g):0,x=-20+Math.sin(t*44)*(w?0:6)+w*70,y=20-Math.abs(Math.sin(t*11))*(w?34:0);
    for(let i=0;i<12;i++){const u=eo((t-tP)/.8),a=i*TAU/12+.2;c.save();c.translate(Math.cos(a)*(200+620*u),Math.sin(a)*(200+700*u));c.rotate(a+u*4);poly(c,[[-46,-30],[50,-14],[10,44]]);ol(c,i%2?'#F6B7C9':'#FFE3C2',7);c.restore();}
    c.save();c.translate(x,y);c.scale(p,p);c.rotate(w?Math.sin(t*11)*.05:0);
    c.beginPath();c.moveTo(-290,1000);c.quadraticCurveTo(-300,215,-90,200);c.lineTo(90,200);c.quadraticCurveTo(300,215,290,1000);c.closePath();ol(c,YE,13);for(let j=0;j<3;j++)disc(c,0,270+j*80,11,I,0.1);
    for(const s of[-1,1])for(let j=0;j<3;j++){const u=(t*2.2+j/3)%1;c.fillStyle=`rgba(255,255,255,${.85*(1-u)})`;c.beginPath();c.arc(s*(235+u*150),0-u*90,18+u*34,0,7);c.fill();}
    fufa(c,0,20,2.9,'shout',t,w?.9:0);
    c.save();c.translate(300,330);c.rotate(Math.sin(t*11)*.12);c.beginPath();c.roundRect(-34,-125,68,50,14);ol(c,'#8A5A2B',10);c.beginPath();c.roundRect(-115,-80,230,170,18);ol(c,'#B4703A',11);c.fillStyle='#8A5A2B';c.fillRect(-70,-76,20,162);c.fillRect(50,-76,20,162);c.restore();
    limb(c,[[210,320],[290,260],[300,215]],50,YE);disc(c,300,212,32,SKIN,9);c.restore();
    chip(c,'MUJHE CHHUPAYA?!',0,Y,126,I,YE,pop(t,tP+.05,g-.02),-.02);chip(c,'JA RAHA HOON!',0,Y,136,YE,I,pop(t,g),.02);
  }
  // ---------- 3. 1024 guests
  const CROWD=Array.from({length:1024},(_,i)=>{const r=Math.floor(i/32),k=i%32;return [-484+k*31.2+rnd(i,1)*10-5+(r%2)*8,-405+r*27.4+rnd(i,2)*8,.72+rnd(i,3)*.65,Math.floor(rnd(i,4)*9)];});
  function crowd(c:Cx,t:number,n:number){
    for(let i=0;i<n;i++){const [x,y,h,k]=CROWD[i],b=Math.abs(Math.sin(t*7+i))*4,H=30*h;c.fillStyle=I;c.fillRect(x-9,y-H-b-2,18,H+4);c.beginPath();c.arc(x,y-H-6-b,10,0,7);c.fill();c.fillStyle=[YE,CR,PINK,'#4FA8FF','#B79BFF',OR,GREEN,RED,W][k];c.fillRect(x-6.5,y-H-b,13,H);c.fillStyle=SK[(i*3)%10];c.beginPath();c.arc(x,y-H-6-b,7.4,0,7);c.fill();}}
  function gather(c:Cx,t:number){
    lawn(c,t);const g=q('a3',.6),a=q('a3',.22);
    crowd(c,t,Math.floor(1024*cl((t-g+.1)/.5)));
    if(t<g+.2){const pull=eo((t-tL-.3)/.4),x=lerp(430,20,pull),z=1-io((t-g)/.2);
      // rope from the left
      c.save();c.globalAlpha=z;for(const [w,cc] of [[22,I],[11,'#E9C58A']] as [number,string][]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();c.moveTo(-318,232);c.quadraticCurveTo((x-318)/2,232+(1-pull)*90,x-80,205);c.stroke();}
      if(t<a+.12){LW=.6;c.save();c.translate(-365-20*pull,430);c.rotate(-.1-.06*Math.sin(t*20));c.scale(2.3,2.3);guest(c,0,0,H(154),1,1,t,{mood:'shout',look:1});limb(c,[[22,-70],[40,-88]],11,'#F4F1FF');c.restore();}
      LW=.6;c.save();c.translate(x,430);c.scale(2.5,2.5);guest(c,0,0,H(150),1,0,t,{mood:t<a?'shout':'smug',look:-1,walk:t<a?t*22:0,arms:t<a});c.restore();LW=1;
      for(const [w,cc] of [[24,I],[12,'#E9C58A']] as [number,string][]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();c.ellipse(x,212,92,24,0,0,7);c.stroke();}
      // a height chart next to him
      const u=pop(t,a+.05);if(u>0){c.save();c.translate(-330,430);c.scale(u,u);c.beginPath();c.rect(-46,-620,92,620);ol(c,YE,10);for(let i=1;i<12;i++)line(c,[[-46,-i*52],[i%2?-14:6,-i*52]],7,I);c.restore();c.save();c.translate(350,430);c.scale(u,u);LW=.7;c.scale(1.9,1.9);guest(c,0,0,H(190),1,7,t,{look:-1});c.restore();LW=1;}
      c.restore();}
    chip(c,'ROKO UNHE!',0,Y,150,RED,CR,pop(t,tL+.05,a-.02),-.02);chip(c,'HEIGHT SE LAGO!',0,Y,136,YE,I,pop(t,a,g-.02),.015);
    chip(c,'1024 MEHMAAN',0,Y,150,I,YE,pop(t,g+.05)*(1+.02*Math.sin(t*12)),-.015);
  }
  // ---------- 4. everyone against everyone
  const RING=Array.from({length:34},(_,i)=>{const a=i/34*TAU;return [Math.cos(a)*(330+rnd(i,1)*110),20+Math.sin(a)*(290+rnd(i,2)*90)];});
  function tangle(c:Cx,t:number){
    const f=q('a4',.58),p=cl((t-tX-.15)/(q('a4',.45)-tX-.15)),n=Math.round(523776*Math.pow(p,1.7)),win=t>f,m=Math.floor(561*Math.pow(p,1.3));
    fill(c,win?'#146B4A':'#2A0D2E');let k=0;c.lineCap='round';c.lineWidth=4;
    if(!win){for(let d=1;d<18&&k<m;d++)for(let i=0;i<34&&k<m;i++,k++){const a=RING[i],b=RING[(i+d)%34];c.strokeStyle=k>m-14?W:`rgba(${232},${39+(k%5)*18},75,.75)`;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();}
      RING.forEach((a,i)=>face(c,a[0]+Math.sin(t*40+i)*3*p,a[1],1.05,[1,2,3,4,5,6,7,0][i%8],t,0,'shout'));
      chip(c,n.toLocaleString('en-IN'),0,20,170,RED,CR,pop(t,tX+.15)*(p>=1?1.05:1),0);chip(c,'NAAP',0,185,90,CR,I,pop(t,tX+.25),0);chip(c,'SABKO SABSE NAAPO?',0,Y,118,CR,I,pop(t,tX+.05),-.015);}
    else{const s=q('a4',.72);rays(c,t,'#146B4A','#1F8F62',0);c.save();c.globalAlpha=.9;chip(c,'5,23,776 NAAP',0,-370,100,RED,CR,lerp(1.5,1,eo((t-f)/.25)),-.02);c.restore();const u=io((t-f-.2)/.25);if(u>0)line(c,[[-330,-350],[lerp(-330,330,u),lerp(-350,-390,u)]],16,I);
      const z=t<s?0:lerp(1.8,1,eo((t-s)/.18));if(z){chip(c,'10,000',0,-85,250,YE,I,z,-.02);chip(c,'SE KAM!',0,150,150,GREEN,I,z,.02);}else chip(c,'?',0,-60,330,YE,I,pop(t,f+.1)*(1+.05*Math.sin(t*14)),.05);
      fufa(c,-330,355,1.1*pop(t,f+.15),'smug',t,.8);guestAt(c,330,455,pop(t,f+.2),1,t);chip(c,'HUMARA TAREEKA',0,Y,126,YE,I,pop(t,f+.02),.015);}
  }
  const guestAt=(c:Cx,x:number,y:number,z:number,id:number,t:number)=>{if(z<=0)return;c.save();c.translate(x,y);c.scale(z,z);guest(c,0,0,215,1.4,id,t,{});c.restore();};
  // ---------- 5. two lines become one
  const J=[q('b2',.74),q('b3',.42),cue.b3[1]+.02,q('b5',.08),q('b5',.19),q('b5',.31),q('b5',.7),q('b5',.86)],M0=[q('b2',.2),cue.b3[0]-.08,q('b3',.58),cue.b5[0]-.05,J[3]+.1,J[4]+.1],FLY=.36,FT=-90,FL=385;
  const side=OUT.map(v=>A.includes(v)?0:1),slotX=(i:number)=>-413+i*118;
  function pole(c:Cx,y:number,h:number){c.beginPath();c.rect(-15,y-h,30,h);ol(c,CR,7);for(let i=1;i*38<h;i++)line(c,[[-13,y-i*38],[i%2?-2:8,y-i*38]],5,I);}
  function join(c:Cx,t:number){
    lawn(c,t);const why=t>cue.b4[0]&&t<cue.b5[0]-.05,done=(k:number)=>t>J[k],n=J.filter((_,k)=>k<6&&done(k)).length;
    // carpet for the photo
    c.beginPath();c.rect(-484,FL-6,968,26);ol(c,RED,8);for(let i=0;i<8;i++){c.save();c.globalAlpha=.6;c.setLineDash([13,13]);c.strokeStyle=CR;c.lineWidth=5;const h=H(OUT[i]);if(!done(i)||t<J[i]+FLY)c.strokeRect(slotX(i)-40,FL-120,80,108);c.restore();}
    chip(c,'PHOTO KI LINE',-316,60,50,RED,CR,pop(t,tB+.5));
    pole(c,FT,360);
    for(const s of[0,1]){c.beginPath();c.rect(s?30:-484,FT-5,454,22);ol(c,s?OR:GREEN,7);}
    const comp=LOG[Math.min(n,5)],fronts=n<6?comp.slice(0,2):[];
    // how far each line has moved up
    const gone=[0,0];OUT.forEach((v,k)=>{gone[side[k]]+=io((t-J[k]-.05)/.22);});
    [A,B].forEach((L,s)=>L.forEach((v,i)=>{const k=OUT.indexOf(v),dir=s?1:-1;if(t>J[k])return;
      const inn=eo((t-tB-.15-(s?.75:0.35)-i*.07)/.4),x=dir*(84+(i-gone[s])*112)+dir*(1-inn)*620,fr=fronts.includes(v);
      if(why&&!fr)chip(c,'?',x,FT-H(v)-48,62,YE,I,pop(t,cue.b4[0]+.1+i*.1,q('b4',.38))*(1+.08*Math.sin(t*11+i)),.08*Math.sin(t*8+i));
      const lift=fr&&!why&&t>cue.b2[0]?Math.abs(Math.sin(t*9))*4:0;
      guest(c,x,FT-lift,H(v),1,ID[v],t,{look:-dir,walk:inn<1?t*24:0});if(inn>.9)chip(c,''+v,x,FT+42,40,fr&&t>cue.b2[0]?YE:CR,I,1);}));
    // the bar comes down on the two in front
    if(n<6&&t>M0[n]&&!why){const st=M0[n],u=io((t-st)/.16);fronts.forEach((v,s)=>{const y=FT-H(v)-lerp(110,9,u),dir=s?1:-1;line(c,[[0,y],[dir*132,y]],20,I);line(c,[[0,y],[dir*132,y]],10,v===comp[2]&&u>=1?YE:W);});}
    // why nobody behind has to be measured
    if(why){const u=io((t-q('b4',.36))/.3);[A,B].forEach((L,s)=>{const v=fronts[s],y=FT-H(v),dir=s?1:-1;c.save();c.setLineDash([22,16]);line(c,[[dir*40,y],[lerp(dir*40,dir*480,u),y]],9,YE);c.restore();
        L.filter(w=>w>v).forEach((w,i)=>{const x=dir*(84+(i+1)*112),z=pop(t,q('b4',.66)+i*.1);if(z<=0)return;const top=FT-H(w)-20-Math.abs(Math.sin(t*8+i))*10;c.save();c.translate(x,top);c.scale(z,z);poly(c,[[0,-46],[30,-6],[12,-6],[12,14],[-12,14],[-12,-6],[-30,-6]]);ol(c,GREEN,8);c.restore();});});}
    // jumps into the photo
    OUT.forEach((v,k)=>{if(!done(k))return;const u=cl((t-J[k])/FLY),dir=side[k]?1:-1,x0=dir*(84+(k===7?0:0)*112),x=lerp(x0,slotX(k),io(u)),y=lerp(FT,FL,u*u)-Math.sin(u*Math.PI)*110,sq=1-.12*Math.max(0,1-Math.abs(t-J[k]-FLY-.05)/.08);
      guest(c,x,y,H(v)*sq,1,ID[v],t,{walk:u<1?t*26:0,mood:v===150?'smug':'laugh'});if(u>=1)chip(c,''+v,x,FL+40,38,side[k]?OR:GREEN,I,1);});
    if(n>0||t>q('b2',.2))chip(c,'NAAP '+Math.min(6,n+(n<6&&t>M0[n]?1:0)),0,-488,60,YE,I,pop(t,q('b2',.2))*(1+.2*Math.max(0,...M0.map(j=>1-Math.abs(t-j-.08)/.1))),0);
    if(t>q('b5',.36))chip(c,'KHATAM!',-265,-200,100,GREEN,I,pop(t,q('b5',.36)),-.06);
    if(t>J[6]-.1)chip(c,'BINA NAAPE!',255,-250,84,PINK,W,pop(t,J[7]),.04);
    burst(c,0,-60,t-J[7]-FLY,34);
    const Hd=(s:string,a:number,b:number,bg:string,ink:string,sz=126,r=0)=>chip(c,s,0,-652,sz,bg,ink,pop(t,a,b),r);
    Hd('8 LOG',tB+.1,q('b1',.33),I,YE,140,-.015);Hd('2 LINES',q('b1',.34),q('b1',.61),CR,I,140,.015);Hd('CHHOTA AAGE',q('b1',.62),cue.b2[0]-.03,YE,I,134,-.015);
    Hd('BAS AAGE WALE 2',cue.b2[0],q('b2',.5),CR,I,122,.015);Hd('CHHOTA? ANDAR!',q('b2',.52),cue.b3[0]-.03,GREEN,I,124,-.015);Hd('PHIR WAHI!',cue.b3[0],cue.b4[0]-.03,YE,I,136,.015);
    Hd('PEECHE WALE?',cue.b4[0],q('b4',.4),CR,I,130,-.015);Hd('SAB LAMBE HI HAIN',q('b4',.66),cue.b5[0]-.04,GREEN,I,112,.015);Hd('LINE SE UPAR!',q('b4',.42),q('b4',.65),YE,I,126,0);
    Hd('PHIR WAHI!',cue.b5[0],q('b5',.35),YE,I,136,-.015);Hd('8 LOG, 6 NAAP!',q('b5',.4),1e9,I,YE,130,.015);
  }
  // ---------- 6. where the two lines came from
  const r1=q('c3',.1),r2=q('c3',.36),r3=q('c3',.68),rw=q('c1',.68);
  function begin(c:Cx,t:number){
    const zoom=io((t-cue.c2[0]+.12)/.35)*(1-io((t-cue.c3[0]+.12)/.3)),FY=200,K=1.24;
    fill(c,'#1D2A6B');for(let i=0;i<10;i++)for(let j=0;j<16;j++){c.fillStyle='rgba(255,255,255,.05)';c.fillRect(-590+i*120+(j%2)*60,-980+j*125,60,60);}
    if(t>r3)burst(c,0,-160,t-r3-.1,24);
    // which round is on show: 2 -> back to 0 -> 1 -> 2 -> 3
    const st:[number,number,number][]=[[rw,2,1],[rw+.22,1,0],[r1,0,1],[r2,1,2],[r3,2,3]];let from=2,to=2,u=1;for(const [a,x,y] of st)if(t>a){from=x;to=y;u=io((t-a)/.24);}
    const fx=R8[0].indexOf(150),sx=(i:number)=>-413+i*118;c.save();const Z=1+1.05*zoom;c.translate(-sx(fx)*zoom*Z,-180*zoom);c.scale(Z,Z);
    const run=Math.pow(2,u>.5?to:from),bump=u<1?Math.sin(u*Math.PI):0;
    for(let i=0;i<8;i+=run){const a=sx(i)-54,b=sx(i+run-1)+54;c.globalAlpha=i===fx?1:1-zoom;c.beginPath();c.roundRect(a,FY-4,b-a,46+bump*10,12);ol(c,zoom>.5||run===8?YE:run===4?(i?OR:GREEN):run===2?[GREEN,'#8FE3FF',OR,PINK][i/2]:[GREEN,SKY,'#B79BFF',CR][i%4],8);}
    R8[0].forEach(v=>{const a=R8[from].indexOf(v),b=R8[to].indexOf(v),x=lerp(sx(a),sx(b),u),mv=a!==b&&u<1;c.globalAlpha=v===150?1:1-zoom;if(v!==150&&zoom>.99)return;guest(c,x,FY-(mv?Math.sin(u*Math.PI)*(b>a?26:90):zoom*Math.abs(Math.sin(t*7))*9),H(v)*K,K*.93,ID[v],t,{walk:mv?t*26:0,mood:v===150&&zoom<.5?'laugh':v===150?'smug':'laugh',look:v===150?Math.sin(t*2)*.6:0});if(zoom<.05)chip(c,''+v,x,FY+78,42,CR,I,1);});
    c.restore();
    if(zoom>0){c.save();c.globalAlpha=.8*zoom;const g=c.createRadialGradient(0,40,270,0,40,400);g.addColorStop(0,'rgba(5,7,26,0)');g.addColorStop(1,'rgba(5,7,26,1)');c.fillStyle=g;c.fillRect(-600,-1000,1200,2000);c.restore();
      for(let i=0;i<8;i++){const a=i*TAU/8+t;c.save();c.globalAlpha=zoom;c.translate(Math.cos(a)*285,40+Math.sin(a)*300);c.rotate(a*2);poly(c,[[0,-22],[6,-6],[22,0],[6,6],[0,22],[-6,6],[-22,0],[-6,-6]]);c.fillStyle=YE;c.fill();c.restore();}}
    if(t<rw)for(const [x,a] of [[-236,q('c1',.36)],[236,q('c1',.44)]])chip(c,'?',x,-330,150,YE,I,pop(t,a)*(1+.06*Math.sin(t*12)),x<0?-.1:.1);
    const Hd=(s:string,a:number,b:number,bg:string,ink:string,sz=126,r=0)=>chip(c,s,0,Y,sz,bg,ink,pop(t,a,b),r);
    Hd('YE 2 LINES?',tC+.1,q('c1',.36),CR,I,136,-.015);Hd('KAISE BANI?',q('c1',.37),rw-.02,YE,I,144,.015);Hd('ISI TRICK SE!',rw,cue.c2[0]-.08,GREEN,I,140,-.015);
    Hd('1 AKELA BANDA',cue.c2[0]-.04,q('c2',.38),CR,I,128,.015);Hd('= SAHI LINE!',q('c2',.4),cue.c3[0]-.1,YE,I,146,-.015);
    chip(c,'MAIN HOON LINE!',0,-370,88,PINK,W,pop(t,q('c2',.44),cue.c3[0]-.12),-.02);
    Hd('1 + 1 = 2',cue.c3[0]-.03,q('c3',.31),I,YE,170,0);Hd('2 + 2 = 4',q('c3',.32),q('c3',.63),I,GREEN,170,0);Hd('4 + 4 = 8',q('c3',.65),1e9,I,PINK,170,0);
    const k=t>r3?3:t>r2?2:t>r1?1:0;if(k&&t>cue.c3[0])chip(c,'ROUND '+k,0,-455,92,YE,I,1+.25*Math.max(0,1-(t-[r1,r2,r3][k-1])/.2));
  }
  // ---------- 7. the real merge sort, 1024 guests
  const POS=R.map(row=>{const p=new Array(1024);row.forEach((v,i)=>p[v]=i);return p as number[];}),ra=tR+.3,rb=q('c4',.46);
  function sort(c:Cx,t:number){
    fill(c,I);const f=cl((t-ra)/(rb-ra))*10,k=Math.min(9,Math.floor(f)),u=io((f-k)*1.25),nq=q('c4',.55),s=io((t-nq+.08)/.3),base=430,hh=lerp(1,.42,s),ok=t>q('c4',.7);
    const g=c.createLinearGradient(0,-900,0,500);g.addColorStop(0,'#1B1F63');g.addColorStop(1,I);c.fillStyle=g;c.fillRect(-600,-1000,1200,2000);
    if(ok)burst(c,0,-200,t-q('c4',.7),36);
    const run=Math.pow(2,k+(u>.5?1:0));
    for(let v=0;v<1024;v++){const a=POS[k][v],b=POS[k+1][v],p=lerp(a,b,u),h=(70+v*.62)*hh;c.fillStyle=run>=1024?`hsl(${lerp(330,140,v/1023)},85%,62%)`:Math.floor((u>.5?b:a)/run)%2?OR:GREEN;c.fillRect(-477+p*.932,base-h,1.15,h);}
    c.fillStyle=CR;c.fillRect(-484,base,968,8);
    const p=lerp(POS[k][0],POS[k+1][0],u),x=-477+p*.932;c.fillStyle=PINK;c.fillRect(x-5,base-70*hh,10,70*hh);const fy=base-150-lerp(0,-20,s)-Math.sin(Math.PI*u)*40*(f<10?1:0);line(c,[[x,fy+45],[x,base-20]],8,PINK);fufa(c,Math.max(-425,Math.min(425,x)),fy,.62,f>=10?'laugh':'shout',t);
    const r=Math.min(10,k+(u>.5?1:0));
    if(t<nq-.05){chip(c,'ROUND '+Math.max(1,r),0,Y,160,YE,I,pop(t,tR+.1)*(r>=10?1.05:1),0);chip(c,'1024 MEHMAAN',0,-470,72,CR,I,pop(t,tR+.2));chip(c,'NAAP '+Math.round(lerp(N[k],N[k+1],u)).toLocaleString('en-IN'),0,-365,72,I,SKY,pop(t,tR+.25));}
    else{chip(c,'SABKO SABSE',-250,-705,54,CR,I,pop(t,nq-.04));chip(c,'5,23,776',0,-560,150,RED,CR,pop(t,nq-.04),0);const w=io((t-nq-.35)/.2);if(w>0)line(c,[[-330,-545],[lerp(-330,330,w),lerp(-545,-575,w)]],20,I);
      chip(c,'10 ROUND WALI TRICK',-180,-400,54,CR,I,pop(t,nq+.25));chip(c,N[10].toLocaleString('en-IN'),0,-235,176,YE,I,pop(t,nq+.3),0);
      if(ok){const z=lerp(1.7,1,eo((t-q('c4',.7))/.18));chip(c,'10,000 SE KAM!',0,-30,104,GREEN,I,z,0);}}
    if(f>=10&&t<nq-.05)chip(c,'1 LINE!',-250,40,110,GREEN,I,pop(t,rb),-.04);
  }
  // ---------- 8. the name: two lines zip into one
  function title(c:Cx,t:number){
    rays(c,t,'#2B1C7A','#4A33B8',60);const s=(t-tT)*2.6;
    const P=(d:number,sd:number):Pt=>d>0?[sd*(d*134),-150-d*92]:[0,-150-d*236];
    const L:[number,number,number][]=[];for(let i=-10;i<26;i++){const sd=i%2?1:-1,d=(i+10)*.5-s*1.0-2.5;if(d>6||d<-8)continue;L.push([d,sd,i+20]);}
    L.sort((a,b)=>b[0]-a[0]);
    for(const [d,sd,i] of L){const [x,y]=P(d,sd);const zz=(1-cl((y-330)/110))*cl((y+490)/60);if(zz<=0)continue;disc(c,x,y,56*zz,sd>0?OR:GREEN,9);face(c,x,y+6*zz,1.12*zz,[1,2,3,4,5,6,7][i%7],t);}
    const z=t>q('d1',.4)?lerp(1.7,1,eo((t-q('d1',.4))/.18)):0;if(z)chip(c,'MERGE SORT',0,-630,196,YE,I,z,-.02);else chip(c,'IS TRICK KA NAAM?',0,-630,120,CR,I,pop(t,tT+.08),.015);
    chip(c,'MERGE = JODNA',0,-420,84,CR,I,pop(t,q('d1',.55)),.015);
  }
  // ---------- 9. the new photo
  function row(c:Cx,t:number,m:Mood){
    c.fillStyle='#F6B7C9';c.fillRect(-600,-1000,1200,2000);for(let i=0;i<9;i++){c.strokeStyle=i%2?OR:'#E8A400';c.lineWidth=20;c.setLineDash([1,24]);c.lineCap='round';c.beginPath();c.moveTo(-560+i*140,-1000);c.lineTo(-560+i*140,-330+(i%2)*90);c.stroke();c.setLineDash([]);}
    c.fillStyle='#B4552D';c.fillRect(-600,250,1200,800);
    for(let i=46;i>0;i--){const e=Math.pow(.84,i-1),d=e,x=Math.sin(i*.8)*290*(1-Math.pow(.79,i)),y=5-470*(1-e),k=2.5*e+.3,id=[1,2,3,4,5,6,7][(i*3)%7];LW=Math.min(1,.5+d*.2);c.save();c.translate(x,y);c.scale(k,k);c.beginPath();c.moveTo(-40,400);c.quadraticCurveTo(-46,34,-14,30);c.lineTo(14,30);c.quadraticCurveTo(46,34,40,400);c.closePath();ol(c,CLOTH[id],6);face(c,0,Math.sin(t*3+i)*2,1,id,t);c.restore();}LW=1;
    c.beginPath();c.moveTo(-250,1000);c.quadraticCurveTo(-250,455,-80,440);c.lineTo(80,440);c.quadraticCurveTo(250,455,250,1000);c.closePath();ol(c,YE,12);
    fufa(c,0,290,2.15,m,t);
  }
  function shoot(c:Cx,t:number){
    row(c,t,'laugh');c.strokeStyle=W;c.lineWidth=12;c.lineCap='butt';for(const a of[-1,1])for(const b of[-1,1]){c.beginPath();c.moveTo(a*470,-120+b*330);c.lineTo(a*470,-120+b*400);c.lineTo(a*400,-120+b*400);c.stroke();}
    const f=q('d2',.4);c.fillStyle=RED;if((t*3)%1<.6){c.beginPath();c.arc(-425,-470,16,0,7);c.fill();}
    chip(c,'SMILE!',0,Y,170,YE,I,pop(t,tS+.08,f),-.02);chip(c,'FUFAJI SABSE AAGE!',0,Y,118,PINK,W,pop(t,f+.02),.015);
    const w=cl((t-cue.d2[1]+.02)/.05);if(w>0){c.save();c.globalAlpha=w;fill(c,W);c.restore();}
  }
  function shut(c:Cx,t:number){
    rays(c,t,'#2440C8','#3E63FF',-100);const p=eo((t-tE)/.3),a=q('d3',.3),z=1+.35*io((t-a+.1)/.35);
    c.save();c.translate(-40,-180-(1-p)*700);c.rotate(-.05-(1-p)*.5);c.beginPath();c.rect(-405,-330,810,800);ol(c,W,12);c.beginPath();c.rect(-365,-292,730,650);c.save();c.clip();c.translate(0,-47-99*(z-1)/.35);c.scale(.68*z,.68*z);row(c,0,'shut');c.restore();c.lineWidth=8;c.strokeStyle=I;c.stroke();
    const u=io((t-a)/.3);if(u>0){c.strokeStyle=RED;c.lineWidth=16;c.lineCap='round';c.beginPath();c.ellipse(0,104,122,50,0,-2,-2+TAU*1.03*u);c.stroke();}c.restore();
    const i=back((t-tE-.12)/.28),sx=Math.sin(t*44)*6;c.save();c.translate(275+sx,330+(1-i)*600);c.beginPath();c.moveTo(-220,700);c.quadraticCurveTo(-220,150,-50,140);c.lineTo(60,140);c.quadraticCurveTo(230,150,230,700);c.closePath();ol(c,YE,12);fufa(c,0,0,1.95,'shout',t,-.9);c.restore();
    chip(c,'RUKO!',0,Y,156,RED,CR,pop(t,cue.d3[0]-.03,a-.03),-.03);chip(c,'AANKH BAND THI!',0,Y,134,YE,I,pop(t,a),.015);
    chip(c,'PHIR SE?!',-330,250,70,I,CR,pop(t,q('d3',.72)),-.08);
  }
  // ---------- 10. quiz
  const QID=[[2,3,5],[4,6,7]],QH=(n:number)=>190+(n-1)*22;
  function quiz(c:Cx,t:number){
    fill(c,YE);for(let i=0;i<9;i++)for(let j=0;j<13;j++){c.fillStyle='rgba(255,91,61,.16)';c.beginPath();c.arc(-520+i*130+(j%2)*65,-900+j*150+((t*30)%150)-75,18,0,7);c.fill();}
    const F=60,k=cue.g2[0];pole(c,F,440);
    QUIZ.forEach((L,s)=>{const d=s?1:-1,a=q('g1',s?.56:.1);c.beginPath();c.rect(s?30:-484,F-5,454,24);ol(c,s?OR:GREEN,8);L.forEach((n,i)=>{const u=eo((t-a-i*.2)/.3);if(u<=0)return;const x=d*(100+i*140)+d*(1-u)*600;guest(c,x,F-Math.abs(Math.sin(t*5+i+s))*5,QH(n),1.2,QID[s][i],t,{look:-d,num:n,cloth:s?'#FFD9B8':'#D9FFE0',walk:u<1?t*24:0});});});
    c.beginPath();c.rect(-484,395,968,24);ol(c,RED,8);for(let i=0;i<6;i++){c.save();c.setLineDash([14,14]);c.strokeStyle=I;c.lineWidth=6;c.strokeRect(-395+i*158-50,220,100,162);c.restore();text(c,'?',-395+i*158,302+Math.sin(t*6-i)*8,90,'rgba(11,15,46,.55)');}
    if(t>k){const y=F-452+Math.sin(t*5)*22;line(c,[[-120,y],[120,y]],24,I);line(c,[[-120,y],[120,y]],12,W);}
    chip(c,'AB TUM BATAO',0,Y,140,I,YE,pop(t,tG+.08,q('g1',.6)),-.02);chip(c,'1 2 3  +  7 8 9',0,Y,136,I,CR,pop(t,q('g1',.62),k-.03),.015);chip(c,'KITNI BAAR NAAPNA?',0,Y,120,I,YE,pop(t,k)*(1+.02*Math.sin(t*8)),-.012);
    chip(c,'CHHOTA PEHLE',0,150,64,I,CR,pop(t,k+.25));
  }
  view.add(<Draw fn={c=>{const t=time();
    const S:[number,(c:Cx,t:number)=>void,number][]=[[0,photo,0],[tP,angry,0],[tL,gather,1],[tX,tangle,0],[tB,join,2],[tC,begin,1],[tR,sort,0],[tT,title,2],[tS,shoot,0],[tE,shut,3],[tG,quiz,1]];
    S.forEach(([a,f,k],i)=>{const e=i+1<S.length?S[i+1][0]+.34:1e9;if(t<a||t>e)return;if(!i){f(c,t);return;}const p=eo((t-a)/.32);c.save();c.beginPath();if(k===0)c.arc(0,-60,1300*p,0,7);else if(k===1)c.rect(540-1080*p,-960,1080*p,1920);else if(k===2)c.rect(-540,960-1920*p,1080,1920*p);else c.rect(-540,-960,1080,1920);c.clip();f(c,t);if(k===3&&p<1){c.globalAlpha=1-p;fill(c,W);}c.restore();});
  }}/>);
  const caps=captions(view,CAP,cue,END,532);
  yield* all(time(END,END,linear),caps());
});
