import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end as number,V=cue.people as number[][],WALK=cue.walk as number[][],HEART=cue.heart as number[],NEED=cue.need as number[],QUIZ=cue.quiz as number[][];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;type Pt=number[];
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,GREEN='#58D66B',SKIN='#C98552',RED='#E8274B',SKY='#8FE3FF',WOOL='#FF4FA0',VIO='#9B6BFF';
const CAP:Cap[]=[
 ['a1',0,'TU JAANTA NAHI'],['a1',.45,'*MERA BAAP KAUN HAI?!*'],['a2',0,'TU JAANTA NAHI'],['a2',.45,'*MERA BAAP KAUN HAI?!*'],
 ['a3',0,'*AAKHRI* GOLGAPPA'],['a3',.27,'DO *DAAVEDAR*'],['a3',.48,'GOLGAPPE WALA BOLA'],['a3',.74,'*CHALO, POOCHHTE HAIN!*'],
 ['b1',0,'GOLU KA *BADA* KAUN?'],['b1',.3,'*PAPA*'],['b1',.45,'UNSE BADE? *TAUJI*'],['b1',.73,'UNSE BADI? *DADI!*'],
 ['b2',0,'AUR *MONU* KI BADI?'],['b2',.42,'*MUMMY*'],['b2',.6,'UNSE BADI? *NAANI!*'],
 ['b3',0,'*RUKO!*'],['b3',.17,'GOLU KI *DADI* HI'],['b3',.42,'MONU KI *NAANI* HAI!'],['b3',.7,'DONO *BHAI* NIKLE!'],
 ['b4',0,'*CHUP!*'],['b4',.38,'GOLGAPPA *MERA!*'],
 ['c1',0,'YAHI HAI *UNION FIND*'],['c1',.4,'HAR KISI KO, BAS APNE'],['c1',.65,'*EK BADE* KA NAAM YAAD'],
 ['c2',0,'UPAR TAK *POOCHHTE JAO*'],['c2',.42,'SABSE BADA *EK?*'],['c2',.7,'TOH PARIVAR *EK!*'],
 ['d1',0,'AB DO PARIVARON MEIN'],['d1',.52,'*SHAADI* HO GAYI'],
 ['d2',0,'*DFS* HOTA, TOH'],['d2',.34,'GHAR GHAR JAAKE'],['d2',.6,'SABSE *DOBARA* POOCHHTA!'],
 ['d3',0,'YAHAN? BAS *EK DADI*'],['d3',.32,'DOOSRI KO APNA *BADA* MAAN LE'],['d3',.62,'*EK TEER,*'],['d3',.75,'DONO PARIVAR *EK!*'],
 ['e1',0,'PAR UPAR TAK KI LINE'],['e1',.3,'*LAMBI* HO GAYI TOH?'],['e1',.55,'*CHHOTA* PARIVAR'],['e1',.75,'*BADE KE NEECHE* JODO'],
 ['e2',0,'PHIR *10 LAKH* LOGON MEIN BHI'],['e2',.37,'SABSE *UPAR* TAK'],['e2',.62,'*19 KADAM* SE ZYADA NAHI!'],
 ['g1',0,'AB *TUM* BATAO'],['g1',.27,'6 LOG, *6 PARIVAR*'],['g1',.62,'YE *4 RISHTE* JUDE'],
 ['g2',0,'AB *KITNE PARIVAR* BACHE?'],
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
// ---------- faces, radius about 70
type Who='golu'|'monu'|'papa'|'tauji'|'mummy'|'dadi'|'dadi2'|'seller'|'k0'|'k1'|'k2'|'k3'|'k4'|'k5';
type Mood='shout'|'angry'|'happy'|'shock'|'cool'|'sheep'|'chew';
const HAIR='#2A1B3D',W='#F6F4FF';
function face(c:Cx,who:Who,x:number,y:number,s:number,m:Mood,t:number,look=0){
  if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);const old=who==='dadi'||who==='dadi2',girl=who==='mummy'||who==='k1'||who==='k4';
  // behind the head
  if(old){const veil=who==='dadi'?'#FF9AC2':'#7FE0C0';c.beginPath();c.moveTo(-96,84);c.quadraticCurveTo(-118,-98,0,-106);c.quadraticCurveTo(118,-98,96,84);c.closePath();ol(c,veil,8);if(who==='dadi')disc(c,0,-104,32,W,8);}
  if(girl){c.beginPath();c.moveTo(-84,70);c.quadraticCurveTo(-104,-92,0,-94);c.quadraticCurveTo(104,-92,84,70);c.closePath();ol(c,who==='k4'?'#8A3B1E':HAIR,8);}
  for(const k of[-1,1])if(!girl&&!old)disc(c,k*68,4,14,SKIN,6);
  disc(c,0,0,70,who==='tauji'||who==='monu'||who==='k3'?'#B87545':who==='dadi'||who==='k1'?'#DDA06C':SKIN,8);
  // hair
  const cap=(col:string,p:Pt[])=>{c.beginPath();c.moveTo(p[0][0],p[0][1]);c.arc(0,0,72,Math.PI*1.06,Math.PI*1.94);for(const a of p.slice(1))c.lineTo(a[0],a[1]);c.closePath();ol(c,col,7);};
  if(who==='golu'){c.beginPath();c.moveTo(-72,-14);const N=[[-88,-50],[-58,-56],[-62,-100],[-26,-76],[-6,-118],[16,-78],[54,-104],[54,-58],[88,-54],[72,-14],[40,-34],[14,-24],[-14,-38],[-42,-22]];for(const a of N)c.lineTo(a[0],a[1]);c.closePath();ol(c,HAIR,7);}
  else if(who==='monu'||who==='k3'){cap(who==='k3'?'#5B4636':HAIR,[[-70,-14],[70,-14],[52,-40],[-52,-40]]);if(who==='monu'){c.beginPath();c.ellipse(6,-78,62,24,-.12,0,7);ol(c,HAIR,7);}}
  else if(who==='papa'||who==='k0'){cap(HAIR,[[-70,-14],[70,-14],[48,-44],[-22,-34],[-46,-52]]);}
  else if(who==='k2'||who==='k5'){c.beginPath();c.arc(0,-14,75,Math.PI,0);c.closePath();ol(c,who==='k2'?RED:'#2FA8E0',7);if(who==='k2'){c.beginPath();c.roundRect(0,-28,104,22,10);ol(c,RED,7);}else disc(c,0,-90,13,YE,6);}
  else if(who==='tauji'){for(const k of[-1,1]){c.beginPath();c.ellipse(k*66,-16,17,25,0,0,7);ol(c,W,6);}c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-22,-46,17,8,-.5,0,7);c.fill();}
  else if(girl||old){c.beginPath();c.moveTo(-68,-8);c.quadraticCurveTo(-60,-76,0,-76);c.quadraticCurveTo(60,-76,68,-8);c.quadraticCurveTo(40,-24,0,-58);c.quadraticCurveTo(-40,-24,-68,-8);c.closePath();ol(c,old?W:who==='k4'?'#8A3B1E':HAIR,6);disc(c,0,-34,7,RED,old?3:3);}
  else if(who==='seller'){c.beginPath();c.moveTo(-76,-20);c.quadraticCurveTo(-88,-98,0,-100);c.quadraticCurveTo(88,-98,76,-20);c.quadraticCurveTo(0,-54,-76,-20);c.closePath();ol(c,OR,7);c.strokeStyle=CR;c.lineWidth=7;for(const k of[0,1]){c.beginPath();c.moveTo(-66,-44-k*20);c.quadraticCurveTo(0,-78-k*14,66,-44-k*20);c.stroke();}}
  // eyes
  const bl=((t+who.length*.7+who.charCodeAt(1)*.13)%2.9)<.09&&t>2&&m!=='shock'?.12:1,R=m==='shock'?21:15;
  if(m==='chew'){c.strokeStyle=I;c.lineWidth=7;c.lineCap='round';for(const k of[-1,1]){c.beginPath();c.arc(k*28,-2,13,Math.PI+.2,-.2);c.stroke();}}
  else for(const k of[-1,1]){c.beginPath();c.ellipse(k*28,-6,R,R*1.12*bl,0,0,7);ol(c,'#FFFFFF',5);if(bl>.5){c.fillStyle=I;c.beginPath();c.arc(k*28+look*R*.4,-6+(m==='sheep'?6:0),m==='shock'?7:8.5,0,7);c.fill();}}
  // brows
  if(!old){c.strokeStyle=who==='tauji'?W:I;c.lineWidth=9;c.lineCap='round';for(const k of[-1,1]){const a=m==='shout'||m==='angry'?9:m==='sheep'?-9:0,up=m==='shock'?-12:0;c.beginPath();c.moveTo(k*12,-32+a+up);c.lineTo(k*46,-34-a*.8+up);c.stroke();}}
  if(old){c.strokeStyle=I;c.lineWidth=6;for(const k of[-1,1]){c.beginPath();c.arc(k*29,-4,25,0,7);c.stroke();}line(c,[[-5,-6],[5,-6]],6,I);for(const k of[-1,1]){disc(c,k*72,26,8,YE,4);c.strokeStyle='rgba(11,15,46,.45)';c.lineWidth=4;c.beginPath();c.arc(k*50,34,10,k>0?-.9:Math.PI-.9,k>0?.9:Math.PI+.9);c.stroke();}}
  // mouth
  const my=36;
  if(m==='shout'){const o=15+7*Math.sin(t*24);c.beginPath();c.ellipse(0,my,26,o,0,0,7);ol(c,'#7A1020',6);c.fillStyle='#FF7D92';c.beginPath();c.ellipse(0,my+o*.5,14,o*.36,0,0,7);c.fill();}
  else if(m==='shock'){c.beginPath();c.ellipse(0,my+4,14,18,0,0,7);ol(c,'#7A1020',6);}
  else if(m==='chew'){c.beginPath();c.ellipse(14*Math.sin(t*22),my,20,9+5*Math.sin(t*22),0,0,7);ol(c,'#7A1020',6);}
  else{c.strokeStyle=I;c.lineWidth=7;c.lineCap='round';c.beginPath();if(m==='angry'||m==='sheep')c.arc(0,my+16,18,Math.PI+.5,-.5);else c.arc(0,my-14,m==='happy'?25:19,.3,Math.PI-.3);c.stroke();}
  if(who==='papa'||who==='seller'){c.strokeStyle=I;c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(-28,24);c.quadraticCurveTo(-12,12,0,20);c.quadraticCurveTo(12,12,28,24);c.stroke();}
  if(who==='tauji'){c.beginPath();c.moveTo(0,14);c.quadraticCurveTo(-44,10,-54,34);c.quadraticCurveTo(-26,36,0,28);c.quadraticCurveTo(26,36,54,34);c.quadraticCurveTo(44,10,0,14);c.closePath();ol(c,W,6);}
  c.restore();}
const COLW:Record<string,string>={golu:'#FF9A1F',monu:'#2FA8E0',papa:'#58D66B',tauji:'#9B6BFF',mummy:'#FF6B8E',dadi:YE,dadi2:'#2BC4A4'};
function portrait(c:Cx,who:Who,x:number,y:number,s:number,m:Mood,t:number,bg?:string){if(s<=.01)return;disc(c,x,y,112*s,bg??COLW[who],9*Math.min(1,s+.2));face(c,who,x,y+12*s,.94*s,m,t);}
function golgappa(c:Cx,x:number,y:number,s:number,t:number){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.ellipse(0,0,56,50,0,0,7);const g=c.createRadialGradient(-18,-20,6,0,0,60);g.addColorStop(0,'#FFE3A0');g.addColorStop(.6,'#E9A544');g.addColorStop(1,'#B96F1F');ol(c,g,8);c.beginPath();c.ellipse(0,-26,27,13,0,0,7);ol(c,'#3E7F2C',6);c.fillStyle='#9BE05A';for(let i=0;i<4;i++){c.beginPath();c.arc(-15+i*10,-28+(i%2)*5,4,0,7);c.fill();}c.fillStyle='rgba(120,62,12,.55)';for(const [a,b] of [[-30,8],[14,18],[32,2],[-8,30]]){c.beginPath();c.arc(a,b,4,0,7);c.fill();}
  const k=(t*1.1)%1;c.globalAlpha=Math.sin(k*Math.PI);c.translate(34,-34);c.rotate(k*1.5);c.fillStyle='#FFFFFF';poly(c,[[0,-26],[6,-6],[26,0],[6,6],[0,26],[-6,6],[-26,0],[-6,-6]]);c.fill();c.restore();}
// ---------- the family tree
const POS:Record<string,Pt>={golu:[-235,330],papa:[-235,90],tauji:[-235,-150],dadi:[-235,-390],monu:[235,330],mummy:[235,-30],naani:[235,-390]};

export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill('#3A1A6E');
  const tB=cue.b1[0]-.14,tD4=cue.b4[0]-.08,tC=cue.c1[0]-.2,tV=cue.d1[0]-.16,tE=cue.e1[0]-.16,tL=cue.e2[0]-.14,tG=cue.g1[0]-.2;
  const Y=-648;
  // ---------- 1. the golgappa cart
  function cart(c:Cx,t:number){
    const bg=c.createLinearGradient(0,-960,0,700);bg.addColorStop(0,'#2A1266');bg.addColorStop(.55,'#A8327E');bg.addColorStop(1,'#FF8A4C');c.fillStyle=bg;c.fillRect(-600,-1000,1200,2000);
    const t3=cue.a3[0],tS=q('a3',.47),zoom=1+1.15*io((t-t3)/.4)*(1-io((t-tS+.05)/.35));
    c.save();c.translate(0,170*(zoom-1)/1.15*-1);c.translate(0,205);c.scale(zoom,zoom);c.translate(0,-205);
    // bulbs and awning
    for(let i=0;i<13;i++){const x=-600+i*100;poly(c,[[x,-330],[x+100,-330],[x+100,-250],[x,-250]]);ol(c,i%2?CR:RED,7);c.beginPath();c.arc(x+50,-250,50,0,Math.PI);c.closePath();ol(c,i%2?CR:RED,7);}
    for(let i=0;i<7;i++){const x=-480+i*160,g=c.createRadialGradient(x,-160,4,x,-160,90);g.addColorStop(0,'rgba(255,226,120,.85)');g.addColorStop(1,'rgba(255,226,120,0)');c.fillStyle=g;c.fillRect(x-90,-250,180,180);disc(c,x,-162,14,'#FFF2B0',5);}
    // the seller
    const u=back((t-tS)/.3);if(t>tS){const y=lerp(330,-125,u);c.beginPath();c.roundRect(-105,y+90,210,340,50);ol(c,CR,9);limb(c,[[88,y+150],[176,y+50],[150,y-70-Math.abs(Math.sin(t*9))*14]],34,SKIN);face(c,'seller',0,y,1.55,t>q('a3',.74)?'happy':'cool',t);}
    // counter with matka
    c.beginPath();c.rect(-620,400,1240,700);ol(c,'#C2413B',10);for(let i=0;i<9;i++){c.fillStyle=i%2?YE:'#FF7A5C';c.fillRect(-600+i*140,430,120,44);}
    // the boys, pulling
    const turn=t<cue.a2[0]?0:1,pull=t<t3?(turn?1:-1)*18+40*Math.sin(t*11):Math.sin(t*5)*4,fr=t>tS;
    const boy=(who:'golu'|'monu',k:number,talk:boolean)=>{const x=k*(268-(talk?34:0))+pull*.5,y=60+(talk?Math.sin(t*26)*5:0);c.beginPath();c.moveTo(x-125,470);c.quadraticCurveTo(x-130,190,x-50,180);c.lineTo(x+50,180);c.quadraticCurveTo(x+130,190,x+125,470);c.closePath();ol(c,COLW[who],10);
      face(c,who,x,y,1.95,talk?'shout':fr?'shock':'angry',t,fr?0:-k);limb(c,[[x+k*30,300],[x-k*60,350],[k*84+pull,268]],44,SKIN);};
    // bowl
    const by=250;boy(turn?'golu':'monu',turn?-1:1,false);boy(turn?'monu':'golu',turn?1:-1,t<t3&&!(t>cue.a1[1]&&t<cue.a2[0]));
    const g=c.createRadialGradient(pull,by-40,10,pull,by-40,210);g.addColorStop(0,'rgba(255,240,170,.95)');g.addColorStop(1,'rgba(255,240,170,0)');c.fillStyle=g;c.fillRect(pull-220,by-260,440,440);
    golgappa(c,pull,by-34,1.18,t);c.beginPath();c.moveTo(pull-104,by-12);c.quadraticCurveTo(pull,by+96,pull+104,by-12);c.quadraticCurveTo(pull,by+22,pull-104,by-12);c.closePath();ol(c,'#7FBF4D',9);
    for(const k of[-1,1])disc(c,k*96+pull,by+6,25,SKIN,8);
    c.restore();
    // bubble
    if(t<t3-.02){const k=turn?1:-1,z=(t<.3?1+.05*Math.sin(t/.3*Math.PI):turn?Math.min(1.02,.7+.3*back((t-cue.a2[0]+.08)/.2)):1)+.008*Math.sin(t*30);c.save();c.translate(0,-530);c.scale(z,z);const bw=930,bh=310;c.beginPath();c.roundRect(-bw/2,-bh/2,bw,bh,48);c.lineWidth=22;c.strokeStyle=I;c.stroke();poly(c,[[k*150,bh/2-14],[k*270,bh/2-14],[k*225,bh/2+92]]);c.lineWidth=22;c.stroke();c.fillStyle='#FFFFFF';c.fill();c.beginPath();c.roundRect(-bw/2,-bh/2,bw,bh,48);c.fill();
      text(c,'TU JAANTA NAHI',0,-74,118,I);text(c,'MERA BAAP KAUN HAI?!',0,68,103,RED);c.restore();}
    chip(c,'AAKHRI GOLGAPPA!',0,Y,128,YE,I,pop(t,t3+.02,q('a3',.26)),-.02);chip(c,'2 DAAVEDAR',0,Y,128,OR,CR,pop(t,q('a3',.27),tS),.02);chip(c,'EK MINUTE...',0,Y,126,I,CR,pop(t,tS+.05,q('a3',.72)),-.015);chip(c,'CHALO, POOCHHTE HAIN!',0,Y,108,GREEN,I,pop(t,q('a3',.74)),.015);
  }
  // ---------- 2. climbing both sides
  const T1=[q('b1',.0),q('b1',.3),q('b1',.56),q('b1',.86)],T2=[q('b2',.0),q('b2',.44),q('b2',.8)],tR=cue.b3[0],tM=q('b3',.42);
  function sky(c:Cx,a:string,b:string){const g=c.createLinearGradient(0,-960,0,960);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(-600,-1000,1200,2000);}
  function climb(c:Cx,t:number){
    sky(c,'#1540C9','#18B5C9');c.fillStyle='rgba(255,255,255,.1)';for(let i=0;i<14;i++){const y=((rnd(i,1)*1900+t*(40+60*rnd(i,2)))%1900)-950;c.beginPath();c.arc(-520+rnd(i,3)*1040,y,14+rnd(i,4)*26,0,7);c.fill();}
    // camera
    const K=[[T1[0]-.2,-235,330,1.6],[T1[1]-.22,-235,210,1.5],[T1[2]-.22,-235,90,1.36],[T1[3]-.26,-235,-30,1.04],[T2[0]-.1,235,330,1.6],[T2[1]-.22,235,150,1.5],[T2[2]-.26,235,-30,1.04]];let cx=-235,cy=330,z=1.6;for(const [a,x,y,zz] of K){const p=io((t-a)/.3);cx=lerp(cx,x,p);cy=lerp(cy,y,p);z=lerp(z,zz,p);}
    const out=io((t-tR+.05)/.4),gc=1-io((t-T2[0]+.1)/.2)*(1-out);z=lerp(z,1,out);cx=lerp(cx,0,out);cy=lerp(cy,0,out);   // the whole column always stays above the caption
    const m=io((t-tM)/.28),bhai=t>q('b3',.68),sh=t>tR&&m<1?Math.sin(t*50)*7:0;
    c.save();c.translate(0,-40*(1-out));c.scale(z,z);c.translate(-cx,-cy);
    const top:Pt=[lerp(-235,0,m),-390],nan:Pt=[lerp(235,0,m),-390];
    const ar=(a:Pt,b:Pt,at:number,col=CR)=>arrow(c,a,b,96,b[1]===-390?lerp(96,136,m):96,m>=1?YE:col,18,io((t-at+.22)/.2));
    c.globalAlpha=gc;ar(POS.golu,POS.papa,T1[1]);ar(POS.papa,POS.tauji,T1[2]);ar(POS.tauji,top,T1[3]);c.globalAlpha=1;ar(POS.monu,POS.mummy,T2[1]);ar(POS.mummy,nan,T2[2]);
    const jump=bhai?-Math.abs(Math.sin(t*10))*18:0;
    c.globalAlpha=gc;portrait(c,'golu',POS.golu[0],POS.golu[1]+jump,.78,bhai?'shock':'angry',t);portrait(c,'papa',-235,90,.78*pop(t,T1[1]),'cool',t);portrait(c,'tauji',-235,-150,.78*pop(t,T1[2]),'cool',t);c.globalAlpha=1;portrait(c,'monu',POS.monu[0],POS.monu[1]+jump,.78*pop(t,T2[0]-.12),bhai?'shock':'angry',t+.4);
    portrait(c,'mummy',235,-30,.78*pop(t,T2[1]),'happy',t);
    const big=lerp(.78,1.16,m)*(1+.25*Math.max(0,1-Math.abs(t-tM-.32)/.15));
    portrait(c,'dadi',nan[0]-sh,nan[1],big*pop(t,T2[2]),'cool',t);c.globalAlpha=gc;portrait(c,'dadi',top[0]+sh,top[1],big*pop(t,T1[3]),m>=1?'happy':'cool',t);c.globalAlpha=1;
    const nm=(s:string,x:number,y:number,at:number,al=1)=>{const w=pop(t,at);if(w>0&&al>0){c.save();c.globalAlpha=al;chip(c,s,x,y,54,I,CR,w);c.restore();}};
    nm('GOLU',-382,330,T1[0]-.1,gc);nm('PAPA',-382,90,T1[1],gc);nm('TAUJI',-382,-150,T1[2],gc);nm('MONU',384,330,T2[0]-.1);nm('MUMMY',396,-30,T2[1]);
    if(m<.5){nm('DADI',-382+sh,-390,T1[3],gc);nm('NAANI',384-sh,-390,T2[2]);}else{chip(c,'DADI = NAANI',0,-212,56,YE,I,back((m-.5)*2),-.02);}
    burst(c,0,-390,t-tM-.25,34);c.restore();
    chip(c,'GOLU KA BADA?',0,Y,124,I,CR,pop(t,tB+.1,T1[3]-.05),-.015);chip(c,'SABSE UPAR: DADI',0,Y,116,YE,I,pop(t,T1[3],T2[0]-.03),.015);chip(c,'MONU KI BADI?',0,Y,124,I,CR,pop(t,T2[0],T2[2]-.03),-.015);chip(c,'SABSE UPAR: NAANI',0,Y,112,YE,I,pop(t,T2[2],tR-.03),.015);
    chip(c,'RUKO!',0,Y,140,RED,CR,pop(t,tR,tM-.04)*(1+.03*Math.sin(t*24)),-.03);chip(c,'EK HI DADI?!',0,Y,128,I,YE,pop(t,tM,q('b3',.67)),.015);chip(c,'BHAI BHAI!',0,Y,140,GREEN,I,pop(t,q('b3',.68))*(1+.02*Math.sin(t*18)),-.02);
  }
  // ---------- 3. dadi eats it
  function eat(c:Cx,t:number){
    c.fillStyle=OR;c.fillRect(-600,-1000,1200,2000);c.save();c.globalAlpha=.32;c.fillStyle=YE;c.translate(0,-90);for(let i=0;i<14;i++){c.save();c.rotate(i*TAU/14+t*.4);poly(c,[[0,0],[1500,-130],[1500,130]]);c.fill();c.restore();}c.restore();
    const bite=q('b4',.62),u=io((t-tD4)/(bite-tD4)),z=back((t-tD4)/.25),ate=t>bite,b=ate?Math.sin(t*22)*6:0;
    c.beginPath();c.moveTo(-430,1000);c.quadraticCurveTo(-400,230,0,220);c.quadraticCurveTo(400,230,430,1000);c.closePath();ol(c,'#FF9AC2',12);
    face(c,'dadi',0,-40+b,3.7*(.7+.3*z),ate?'chew':t<q('b4',.3)?'shout':'happy',t);
    const h=[lerp(330,95,u),lerp(330,85,u)];limb(c,[[420,560],[430,300],[h[0]+(ate?170*io((t-bite)/.25):0)+45,h[1]+(ate?200*io((t-bite)/.25):0)+45]],76,'#DDA06C');if(!ate)golgappa(c,h[0],h[1],1.5*(1-.35*u),t);
    if(ate)for(let i=0;i<16;i++){const a=rnd(i,1)*TAU,T=t-bite,v=200+rnd(i,2)*420;c.save();c.globalAlpha=1-cl((T-.7)/.5);c.translate(Math.cos(a)*v*eo(T/.7),60+Math.sin(a)*v*.6*eo(T/.7)+500*T*T);c.rotate(T*9);poly(c,[[-17,-11],[15,-14],[6,16]]);ol(c,'#E9A544',5);c.restore();}
    for(const [w,k] of [['golu',-1],['monu',1]] as ['golu'|'monu',number][]){portrait(c,w,k*375,350,.9*back((t-tD4-.1)/.25),ate?'shock':'sheep',t+k);}
    chip(c,'CHUP!',0,Y,144,I,YE,pop(t,cue.b4[0]-.02,q('b4',.36)),-.03);chip(c,'GOLGAPPA MERA!',0,Y,126,YE,I,pop(t,q('b4',.38)),.02);
    if(ate)chip(c,'KURRR!',-330,-330,84,CR,RED,pop(t,bite)*(1+.05*Math.sin(t*30)),-.12);
  }
  // ---------- 4. one name on every slip
  const SLIP:[Who,string,Pt,string,number][]=[['golu','PAPA',[-235,330],'papa',.42],['papa','TAUJI',[-235,90],'tauji',.52],['tauji','DADI',[-235,-150],'dadi',.62],['monu','MUMMY',[235,330],'mummy',.72],['mummy','DADI',[235,-30],'dadi',.8]];
  function slips(c:Cx,t:number){
    sky(c,'#3B1D8F','#7A35C9');c.strokeStyle='rgba(255,255,255,.08)';c.lineWidth=4;for(let i=-6;i<7;i++){line(c,[[i*108,-1000],[i*108,1000]],3,'rgba(255,255,255,.07)');}for(let i=-9;i<10;i++)line(c,[[-600,i*108],[600,i*108]],3,'rgba(255,255,255,.07)');
    const D:Pt=[0,-390],P=(k:string)=>k==='dadi'?D:POS[k],a=cue.c2[0]+.1,done=q('c2',.62);
    // hop times of the two lights: both arrive together
    const pathA=['golu','papa','tauji','dadi'],pathB=['monu','mummy','dadi'];
    const run=(p:string[])=>{const n=p.length-1,s=cl((t-a)/(done-a))*n,i=Math.min(n-1,Math.floor(s)),f=io((s-i)/.75),A=P(p[i]),B=P(p[i+1]);return{i:i+(f>.9?1:0),x:lerp(A[0],B[0],f),y:lerp(A[1],B[1],f)};};
    const ra=run(pathA),rb=run(pathB),on=t>a,win=t>done;
    if(win){c.save();c.globalAlpha=.4*cl((t-done)/.3);for(const p of[pathA,pathB])line(c,p.map(P),300*eo((t-done)/.35),GREEN);c.restore();}
    for(const [w,,p,to] of SLIP){const pi=pathA.indexOf(w),li=pathB.indexOf(w),lit=on&&((pi>=0&&ra.i>pi)||(li>=0&&rb.i>li));arrow(c,p,P(to),100,to==='dadi'?122:104,lit?GREEN:'rgba(255,243,220,1)',lit?22:14,io((t-tC-.1)/.3));}
    const hot=(k:string)=>on&&(pathA.indexOf(k)>=0&&pathA.indexOf(k)<=ra.i||pathB.indexOf(k)>=0&&pathB.indexOf(k)<=rb.i);
    const hp=(i:number)=>{const u=(t-cue.c1[0]-.25-i*.2)/.38;return u>0&&u<1?-Math.sin(u*Math.PI)*46:0;};
    for(const [i,[w,,p]] of SLIP.entries())portrait(c,w,p[0],p[1]+hp(i),.84*(hot(w)?1.05:1),win?'happy':'cool',t,hot(w)?GREEN:undefined);
    portrait(c,'dadi',D[0],D[1]+hp(5)*.5,1.12*(win?1.05+.03*Math.sin(t*16):1),win?'happy':'cool',t,win?GREEN:undefined);
    for(const [w,s,p,,f] of SLIP){const z=pop(t,q('c1',f));if(z<=0)continue;const k=p[0]<0?-1:1,x=p[0]+k*150,y=p[1]+62;c.save();c.translate(x,y);c.scale(z,z);c.rotate(k*.05);c.beginPath();c.rect(-86,-44,172,88);ol(c,'#FFFFFF',8);text(c,s,0,0,s.length>4?52:60,I);c.restore();}
    const zd=pop(t,q('c1',.88));if(zd>0){c.save();c.translate(215,-350);c.scale(zd,zd);c.rotate(.04);c.beginPath();c.rect(-92,-44,184,88);ol(c,YE,8);text(c,'MAIN HI!',0,0,56,I);c.restore();}
    if(on&&!win)for(const r of[ra,rb]){const g=c.createRadialGradient(r.x,r.y,0,r.x,r.y,130);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,221,60,.9)');g.addColorStop(1,'rgba(255,221,60,0)');c.fillStyle=g;c.fillRect(r.x-130,r.y-130,260,260);}
    burst(c,0,-390,t-done,34);
    chip(c,'UNION FIND',0,Y,140,YE,I,t<q('c1',.4)?(t>cue.c1[0]?lerp(1.4,1,back((t-cue.c1[0])/.2)):0):0,-.015);chip(c,'YAAD: BAS 1 NAAM',0,Y,122,I,CR,pop(t,q('c1',.42),cue.c2[0]-.03),.015);chip(c,'POOCHHTE JAO...',0,Y,122,I,SKY,pop(t,cue.c2[0],q('c2',.42)),-.015);chip(c,'SABSE BADA: EK',0,Y,124,YE,I,pop(t,q('c2',.44),q('c2',.7)),.015);chip(c,'PARIVAR: EK!',0,Y,136,GREEN,I,pop(t,q('c2',.72)),-.02);
  }
  // ---------- 5. a marriage between two families
  const DEP=V.map((_,i)=>{let k=0,j=i;while(V[j][2]!==j){j=V[j][2];k++;}return k;});
  const w0=cue.d2[0]+.25,w1=q('d2',.93),tA=q('d3',.5);
  function mini(c:Cx,i:number,t:number,z:number,col:string,m:number){const [x,y]=V[i];if(z<=.01)return;c.save();c.translate(x,y);c.scale(z,z);disc(c,0,0,27,col,7);c.beginPath();c.arc(0,-3,27,Math.PI*1.04,Math.PI*1.96);c.closePath();c.fillStyle=[HAIR,'#5B4636',W,HAIR,'#8A3B1E'][i%5];c.fill();c.fillStyle=I;for(const k of[-1,1]){c.beginPath();c.arc(k*9,2,m?5:3.8,0,7);c.fill();}c.strokeStyle=I;c.lineWidth=4;c.lineCap='round';c.beginPath();if(m)c.arc(0,17,4,0,7);else c.arc(0,8,8,.4,Math.PI-.4);c.stroke();c.restore();}
  function wedding(c:Cx,t:number){
    sky(c,'#0E6B5C','#17A673');for(let i=0;i<16;i++){c.fillStyle='rgba(255,255,255,.07)';c.beginPath();c.arc(-520+(i%4)*350,-850+Math.floor(i/4)*480,120,0,7);c.fill();}
    const A='#FFC24A',B='#B79BFF',shown=(i:number)=>tV+.08+i*.022,join=tA+.32,colr=(i:number)=>i<18?A:t>join+DEP[i]*.16?A:B;
    const wk=cl((t-w0)/(w1-w0)),pos=Math.pow(wk,1.25)*(WALK.length-1),gone=io((t-cue.d3[0]+.05)/.25),cnt=wk>0?WALK[Math.floor(pos)][1]:0;
    const hx=(V[HEART[0]][0]+V[HEART[1]][0])/2,hy=(V[HEART[0]][1]+V[HEART[1]][1])/2;
    V.forEach(([x,y,p],i)=>{if(p!==i)arrow(c,[x,y],[V[p][0],V[p][1]],30,V[p][2]===p?84:32,i<18||t>join+DEP[i]*.16?CR:'#E2D6FF',7,io((t-shown(i)-.1)/.2));});
    const th=q('d1',.55);if(t>th){line(c,[V[HEART[0]],V[HEART[1]]],16,I);line(c,[V[HEART[0]],V[HEART[1]]],8,RED);}
    // the wool of DFS
    if(wk>0&&gone<1){c.save();c.globalAlpha=1-gone;const i=Math.floor(pos),f=io(pos-i),L:Pt[]=[];for(let j=0;j<=i;j++)L.push(V[WALK[j][0]]);const nx=V[WALK[Math.min(i+1,WALK.length-1)][0]],la=L[i],b=[lerp(la[0],nx[0],f),lerp(la[1],nx[1],f)];L.push(b);line(c,L,18,I);line(c,L,10,WOOL);c.restore();}
    const seen=(i:number)=>wk>0&&gone<.5&&WALK.findIndex(w=>w[0]===i)<=pos;
    V.forEach((_,i)=>{if(DEP[i]>0)mini(c,i,t,pop(t,shown(i))*(seen(i)?1.12:1),seen(i)?'#FF9ACB':colr(i),seen(i)?1:0);});
    const ju=t>join?-Math.abs(Math.sin(t*9))*8:0;
    const st=io((t-cue.d3[0]-.15)/.25)*(1-io((t-tA-.25)/.3)),bow=t>q('d3',.24)&&t<tA?Math.abs(Math.sin((t-q('d3',.24))*7))*30:0;
    if(st>0){const g=c.createRadialGradient(V[18][0],V[18][1],60,V[18][0],V[18][1],210);g.addColorStop(0,`rgba(255,235,140,${.8*st})`);g.addColorStop(1,'rgba(255,235,140,0)');c.fillStyle=g;c.fillRect(V[18][0]-210,V[18][1]-210,420,420);}
    portrait(c,'dadi',V[0][0],V[0][1]+ju,.78*pop(t,shown(0))*(t>tA?1.08:1),t>join?'happy':'cool',t,seen(0)?'#FF9ACB':A);portrait(c,'dadi2',V[18][0]-bow*.5,V[18][1]+ju+bow,(.7+.32*st+.03*st*Math.sin(t*9))*pop(t,shown(18)),t>join||st>.5?'happy':'cool',t,seen(18)?'#FF9ACB':colr(18));
    if(t>th){const z=pop(t,th)*(1+.12*Math.sin(t*12));c.save();c.translate(hx,hy);c.scale(1.5*z,1.5*z);c.beginPath();c.moveTo(0,22);c.bezierCurveTo(-46,-10,-22,-38,0,-14);c.bezierCurveTo(22,-38,46,-10,0,22);c.closePath();ol(c,RED,6);c.restore();}
    if(wk>0&&gone<1){const i=Math.floor(pos),f=io(pos-i),la=V[WALK[i][0]],nx=V[WALK[Math.min(i+1,WALK.length-1)][0]],x=lerp(la[0],nx[0],f),y=lerp(la[1],nx[1],f)-6;c.save();c.globalAlpha=1-gone;disc(c,x,y,50,WOOL,9);c.save();c.translate(x,y);c.rotate(t*9);c.strokeStyle='#B81F68';c.lineWidth=5;for(const k of[-26,-9,9,26]){c.beginPath();c.moveTo(-40,k*.8);c.quadraticCurveTo(0,k-14,40,k*.8);c.stroke();}c.restore();
      for(const k of[-1,1]){disc(c,x+k*16,y-8,12,'#FFFFFF',4);c.fillStyle=I;c.beginPath();c.arc(x+k*16,y-5,5,0,7);c.fill();}c.beginPath();c.ellipse(x,y+20,9,8,0,0,7);c.fillStyle='#7A1020';c.fill();for(let k=0;k<3;k++){const u=(t*2.2+k/3)%1;c.fillStyle=SKY;c.beginPath();c.arc(x+(k-1)*46+(k-1)*20*u,y-44-26*Math.sin(u*Math.PI),8,0,7);c.fill();}c.restore();}
    // counter
    if(wk>0&&gone<1){c.save();c.globalAlpha=1-gone;const r=wk>=1?1.04:1;c.translate(230,-440);c.scale(r,r);chip(c,`GHAR ${cnt} / 30`,0,0,84,I,wk>=1?WOOL:CR,1,.02);c.restore();}
    // one arrow
    const ua=io((t-tA)/.3);if(ua>0){arrow(c,V[18],V[0],88,98,YE,34,ua);if(t>join)burst(c,V[0][0]+60,V[0][1],t-join,30);}
    chip(c,'1 TEER',250,-440,104,YE,I,pop(t,q('d3',.62))*(1+.03*Math.sin(t*16)),.03);
    chip(c,'18 LOG',-255,222,64,I,A,pop(t,tV+.6,cue.d2[0]),0);chip(c,'12 LOG',275,222,64,I,'#D6C6FF',pop(t,tV+.8,cue.d2[0]),0);
    chip(c,'2 PARIVAR',0,Y,132,I,CR,pop(t,tV+.12,q('d1',.52)),-.015);chip(c,'SHAADI HO GAYI!',0,Y,124,RED,CR,pop(t,q('d1',.54),cue.d2[0]-.03),.02);chip(c,'DFS: GHAR GHAR',0,Y,122,WOOL,I,pop(t,cue.d2[0],q('d2',.58)),-.015);chip(c,'SABSE DOBARA?!',0,Y,126,I,WOOL,pop(t,q('d2',.6),cue.d3[0]-.03),.015);
    chip(c,'UNION FIND?',0,Y,130,I,YE,pop(t,cue.d3[0],q('d3',.3)),-.015);chip(c,'"AAP MERI BADI"',0,Y,116,CR,I,pop(t,q('d3',.32),q('d3',.6)),.015);chip(c,'DONO PARIVAR EK!',0,Y,118,GREEN,I,pop(t,q('d3',.74)),-.015);
  }
  // ---------- 6. small under big. People as [x, y level, parent]
  const BIG=[[0,0,-1],[-130,1,0],[0,1,0],[-168,2,1],[-92,2,1],[0,2,2]],SM=[[0,0,-1],[-38,1,0],[38,1,0]];
  function rule(c:Cx,t:number){
    sky(c,'#B3261E','#FF7A3C');const tw=q('e1',.5),tx=q('e1',.84),r=36;
    const node=(x:number,y:number,col:string,z:number,crown=false)=>{if(z<=.01)return;c.save();c.translate(x,y);c.scale(z,z);disc(c,0,0,r,col,8);c.fillStyle=I;for(const k of[-1,1]){c.beginPath();c.arc(k*12,-3,5,0,7);c.fill();}c.strokeStyle=I;c.lineWidth=5;c.beginPath();c.arc(0,6,11,.3,Math.PI-.3);c.stroke();if(crown){poly(c,[[-26,-32],[-30,-66],[-12,-48],[0,-72],[12,-48],[30,-66],[26,-32]]);ol(c,YE,6);}c.restore();};
    if(t<tw+.2){const o=1-io((t-tw)/.2);c.save();c.globalAlpha=o;const n=9,P:Pt[]=[];let x=0;for(let i=0;i<n;i++){x=Math.sin(t*3.2+i*.42)*(4+i*7);P.push([x,385-i*102]);}
      for(let i=0;i<n-1;i++)arrow(c,P[i],P[i+1],42,i===n-2?44:44,CR,11,io((t-tE-.1-i*.1)/.12));P.forEach((p,i)=>node(p[0],p[1],['#FFC24A',SKY,GREEN,'#FF9ACB'][i%4],pop(t,tE+.05+i*.1),i===n-1));
      for(let i=1;i<n;i++)chip(c,''+i,P[i][0]+100,P[i][1]+54,56,I,YE,pop(t,tE+.15+i*.1));c.restore();}
    if(t>tw){
      const top=-300,H=190,u=io((t-tw-.35)/.45);
      // left: small under big
      const tree=(T:number[][],ox:number,oy:number,col:string,z:number,cr:boolean)=>{T.forEach(([x,l,p])=>{if(p>=0)arrow(c,[ox+x,oy+l*H],[ox+T[p][0],oy+T[p][1]*H],42,T[p][1]===0&&cr?44:42,CR,9,z);});T.forEach(([x,l],i)=>node(ox+x,oy+l*H,col,z,i===0&&cr));};
      const z=pop(t,tw+.02),bx=-290,sx=lerp(-110,-110,u),sy=lerp(top+H*1+330,top+H,u);
      for(const [k,s] of [[0,''],[1,'1'],[2,'2'],[3,'3']] as [number,string][]){const a=k<3?1:io((t-tx-.1)/.2);if(a<=0)continue;c.save();c.globalAlpha=.55*a*cl(z);c.setLineDash([18,18]);line(c,[[-500,top+k*H+(k?0:0)],[500,top+k*H]],5,k===3?I:CR);c.setLineDash([]);c.restore();}
      if(u>0)arrow(c,[sx,sy],[bx,top],44,46,YE,14,io((t-tw-.7)/.2));tree(BIG,bx,top,'#FFC24A',z,true);tree(SM,sx,sy,'#D6C6FF',z,u<.9);
      chip(c,'OONCHAI WAHI: 2',-250,top+3*H+90,60,GREEN,I,pop(t,tw+.95));
      // right: the wrong way round
      if(t>tx){const zz=pop(t,tx),ox=285;arrow(c,[ox+75,top+H],[ox,top],44,46,RED,14,zz);tree([[0,0,-1],[-154,1,0],[-76,1,0]],ox,top,'#D6C6FF',zz,true);tree([[75,0,-1],[38,1,0],[152,1,0],[0,2,1],[76,2,1],[152,2,2]],ox,top+H,'#FFC24A',zz,false);chip(c,'EK LAMBA: 3',275,top+3*H+90,60,RED,CR,pop(t,tx+.12));
        const x=io((t-tx-.2)/.2);if(x>0){for(const [w,cc] of [[26,I],[14,RED]] as [number,string][]){line(c,[[ox-150,top+20],[lerp(ox-150,ox+150,x),lerp(top+20,top+2.6*H,x)]],w,cc);line(c,[[ox+150,top+20],[lerp(ox+150,ox-150,x),lerp(top+20,top+2.6*H,x)]],w,cc);}}}
    }
    chip(c,'LINE LAMBI?!',0,Y,132,I,YE,pop(t,tE+.1,tw-.02)*(1+.02*Math.sin(t*18)),-.02);chip(c,'CHHOTA, BADE KE NEECHE',0,Y,102,YE,I,pop(t,tw+.04),.012);
  }
  // ---------- 7. nineteen steps
  const FMT=(n:number)=>n.toLocaleString('en-IN');
  function ladder(c:Cx,t:number){
    const a=tL+.3,b=q('e2',.64),kk=Math.min(19,19*Math.pow(cl((t-a)/(b-a)),1.15)),n=Math.floor(kk+.001),f=kk-n,S=170,cam=kk*S,top=t>b;
    const g=c.createLinearGradient(0,-960,0,960),h=kk/19;const mix=(p:number[],r:number[])=>`rgb(${p.map((v,i)=>Math.round(lerp(v,r[i],h))).join(',')})`;g.addColorStop(0,mix([110,200,255],[16,12,60]));g.addColorStop(1,mix([200,240,255],[70,40,150]));c.fillStyle=g;c.fillRect(-600,-1000,1200,2000);
    for(let i=0;i<40;i++){const y=((rnd(i,1)*2000+cam*.35)%2000)-1000;c.fillStyle=`rgba(255,255,255,${.15+.75*h*rnd(i,2)})`;const r=h>.5?3+rnd(i,3)*4:3;c.beginPath();c.arc(-560+rnd(i,4)*1120,y,r,0,7);c.fill();}
    for(let i=0;i<5;i++){const y=-300+cam*.8-i*620;c.fillStyle='rgba(255,255,255,.75)';for(const [dx,r] of [[0,60],[70,80],[150,56]]){c.beginPath();c.arc((i%2?200:-460)+dx,y,r,0,7);c.fill();}}
    const LX=-225,YY=(j:number)=>190+cam-j*S;   // height of rung j on screen
    c.fillStyle='#35B56A';c.fillRect(-600,YY(0)+22,1200,900);c.fillStyle=I;c.fillRect(-600,YY(0)+18,1200,9);
    for(const [w,cc] of [[34,I],[19,'#E9A544']] as [number,string][])for(const s of[-1,1])line(c,[[LX+s*130,Math.min(1100,YY(0)+20)],[LX+s*130,Math.max(-1100,YY(19)-10)]],w,cc);
    if(top)burst(c,LX,60,t-b,40);
    for(let j=0;j<=20;j++){const y=YY(j);if(y<-1050||y>1050)continue;const dim=j===20;c.save();if(dim)c.globalAlpha=.5;if(j&&!dim){line(c,[[LX-130,y],[LX+130,y]],32,I);line(c,[[LX-130,y],[LX+130,y]],18,'#FFD27A');}
      const al=cl((y+392)/30)*cl((424-y)/30);if(al>0){c.globalAlpha*=al;chip(c,`${FMT(dim?NEED[19]*2:NEED[j])} LOG`,205,y,j>=16?72:78,dim?I:j===n?YE:CR,dim?CR:I,1);chip(c,''+j,LX-205<-430?-430:LX-205,y,60,I,YE,1);}c.restore();}
    const side=io((t-b+.4)/.3),yd=YY(19)-128,da=cl((yd+440)/50);if(da>0)portrait(c,'dadi',LX+78*side,yd+20*side,lerp(1.02,.84,side)*da,top?'happy':'cool',t);
    const gy=118;{const hop=Math.abs(Math.sin(f*Math.PI))*26;face(c,'golu',LX+lerp(Math.sin(kk*Math.PI)*16,-82,side),gy-hop+(top?6-Math.abs(Math.sin((t-b)*10))*16:0),lerp(.95,.78,side),top?'happy':'cool',t);}
        chip(c,'KAM SE KAM ITNE LOG',212,-496,50,I,CR,pop(t,tL+.5));chip(c,'10 LAKH LOG?',0,Y,132,I,CR,pop(t,tL+.1,q('e2',.36)),-.015);chip(c,`KADAM: ${n}`,0,Y,128,YE,I,pop(t,q('e2',.37),b-.0)*(1+.05*(1-f)),0);chip(c,'MAX 19 KADAM!',0,Y,136,GREEN,I,pop(t,b+.02)*(1+.02*Math.sin(t*16)),-.02);
  }
  // ---------- 8. quiz
  function quiz(c:Cx,t:number){
    c.fillStyle=YE;c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,91,61,.16)';for(let i=0;i<9;i++)for(let j=0;j<13;j++){c.beginPath();c.arc(-520+i*130+(j%2)*65,-900+j*150+((t*30)%150)-75,18,0,7);c.fill();}
    const P=[0,1,2,3,4,5].map(j=>{const a=(-120+j*60)*Math.PI/180;return [Math.cos(a)*345,-125+Math.sin(a)*300];}),t6=q('g1',.27),tk=cue.g2[0],BG=[OR,GREEN,'#8FA8FF','#FF9ACB',SKY,'#D6C6FF'],at=(i:number)=>q('g1',.6)+i*.3;
    QUIZ.forEach(([a,b],i)=>{const u=io((t-at(i))/.2);if(u<=0)return;const A=P[a],B=P[b],e=[lerp(A[0],B[0],u),lerp(A[1],B[1],u)],w=1+.6*Math.max(0,1-(t-at(i)-.2)/.25)*(u>=1?1:0);line(c,[A,e],38*w,I);line(c,[A,e],22*w,CR);});
    P.forEach((p,j)=>{const z=pop(t,tG+.12+j*.07)*(1+.03*Math.sin(t*6+j));portrait(c,('k'+j) as Who,p[0],p[1]+Math.sin(t*4+j)*4,.88*z,t>tk?'happy':'cool',t+j*.6,BG[j]);const k=p[0]<0?-1:1;chip(c,'ABCDEF'[j],p[0]+k*82,p[1]+(j===3?74:-74),70,I,CR,Math.min(1.1,z));});
    QUIZ.forEach(([a,b],i)=>chip(c,'ABCDEF'[a]+' - '+'ABCDEF'[b],-345+i*230,372,76,I,YE,pop(t,at(i)+.05)));
    chip(c,'AB TUM BATAO',0,Y,134,I,YE,pop(t,tG+.1,t6-.03),-.02);chip(c,'6 LOG, 6 PARIVAR',0,Y,120,I,CR,pop(t,t6,q('g1',.6)),.015);chip(c,'4 RISHTE JUDE',0,Y,130,OR,CR,pop(t,q('g1',.62),tk-.03),-.015);chip(c,'KITNE PARIVAR BACHE?',0,Y,106,I,YE,pop(t,tk)*(1+.02*Math.sin(t*8)),-.012);
  }
  view.add(<Draw fn={c=>{const t=time();
    const S:[number,(c:Cx,t:number)=>void,number][]=[[0,cart,0],[tB,climb,2],[tD4,eat,0],[tC,slips,1],[tV,wedding,2],[tE,rule,1],[tL,ladder,2],[tG,quiz,0]];
    S.forEach(([a,f,k],i)=>{const e=i+1<S.length?S[i+1][0]+.34:1e9;if(t<a||t>e)return;if(!i){f(c,t);return;}const p=eo((t-a)/.32);c.save();c.beginPath();if(k===0)c.arc(0,-100,1300*p,0,7);else if(k===1)c.rect(540-1080*p,-960,1080*p,1920);else c.rect(-540,960-1920*p,1080,1920*p);c.clip();f(c,t);c.restore();});
  }}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
