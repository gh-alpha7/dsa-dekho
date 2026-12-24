import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end as number,MOVE=cue.move as number[][],LOG=cue.log as number[][];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;type Pt=number[];
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,GREEN='#58D66B',SKIN='#C98552',RED='#E8274B',BL=COL.blue,GRASS='#35B56A',ROAD='#39406B';
const CAP:Cap[]=[
 ['a1',0,'HATO HATO!'],['a1',.45,'*MERI SHAADI HAI!*'],
 ['a2',0,'KOHRE MEIN EK *DULHA*'],['a2',.4,'SCOOTER PE'],['a2',.6,'TUMSE *AAGE* NIKAL GAYA'],
 ['a3',0,'*DO MINUTE* BAAD'],['a3',.52,'PHIR *PEECHE SE...*'],
 ['a4',0,'HATO HATO!'],['a4',.45,'*MERI SHAADI HAI!*'],
 ['a5',0,'*WAHI DULHA!*'],['a5',.2,'SADAK *EK HI*'],['a5',.4,'NA WO RUKA'],['a5',.55,'NA *U-TURN* LIYA'],['a5',.8,'*BHOOT* HAI KYA?'],
 ['b1',0,'NAHI!'],['b1',.22,'SADAK *GOL* HAI'],['b1',.58,'AUR SHAADI? *BEECH MEIN!*'],
 ['c1',0,'TEZ WALA, PHIR *PEECHE SE* AAYA?'],['c1',.62,'MATLAB, RASTA *GOL*'],
 ['c2',0,'SEEDHA HOTA, TOH WO'],['c2',.45,'*DOBARA* DIKHTA HI NAHI!'],
 ['d1',0,'YAHI GOLA *CODE* MEIN AA JAAYE'],['d1',.52,'TOH PROGRAM *KABHI RUKEGA HI NAHI!*'],
 ['d2',0,'*SINGLY LINKED LIST*'],['d2',.3,'HAR DIBBE KO, BAS *AGLE* KA PATA'],['d2',.63,'AUR AAKHRI DIBBA, *GALTI SE*'],['d2',.84,'*PEECHE* JUD GAYA!'],
 ['e1',0,'PAKDENGE KAISE?'],['e1',.25,'DONO KO *DAUDAO*'],['e1',.5,'CYCLE *1* DIBBA'],['e1',.75,'DULHA *2*'],
 ['e2',0,'CYCLE *GOLE* MEIN PAHUNCHI'],['e2',.53,'DULHA *4 DIBBE* PEECHE'],
 ['e3',0,'HAR BAARI, FAASLA *EK KAM*'],['n3',0,'*3!*'],['n2',0,'*2!*'],['n1',0,'*1!*'],['n0',0,'*PAKDA GAYA!*'],
 ['f1',0,'DIBBE *10 LAKH* HON'],['f1',.42,'TOH BHI YAAD RAKHNE HAIN'],['f1',.76,'*SIRF 2!*'],
 ['f2',0,'ISE KEHTE HAIN'],['f2',.42,'*SLOW-FAST POINTER*'],
 ['g1',0,'AB *TUM* BATAO'],['g1',.26,'*8* DIBBE, GOL'],['g1',.52,'DULHA, CYCLE SE *3 DIBBE AAGE*'],
 ['g2',0,'CHAAL *WAHI*'],['g2',.3,'*KITNI BAARI* MEIN'],['g2',.6,'DONO *EK HI DIBBE* PE?'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0.01)return;c.save();c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;z=Math.min(z,(478-Math.abs(x))*2/(w-size*.6));c.translate(x,y);c.rotate(rot);c.scale(z,z);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1));
const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
const limb=(c:Cx,p:Pt[],w:number,col:string)=>{line(c,p,w+15,I);line(c,p,w,col);};
const ol=(c:Cx,f:string|CanvasGradient,w=8)=>{c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const poly=(c:Cx,p:Pt[])=>{c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.closePath();};
const disc=(c:Cx,x:number,y:number,r:number,f:string,w=8)=>{c.beginPath();c.arc(x,y,r,0,7);ol(c,f,w);};
const shadow=(c:Cx,x:number,y:number,w:number)=>{c.fillStyle='rgba(11,15,46,.3)';c.beginPath();c.ellipse(x,y,w,w*.1,0,0,7);c.fill();};
type Mood='shout'|'happy'|'shock'|'cool';
// ---------- heads, radius about 74, looking a little to the right
function eyes(c:Cx,m:Mood,t:number,look=1){const bl=((t+1)%2.7)<.09&&m!=='shock'?.12:1,R=m==='shock'?27:19;for(const k of[-1,1]){const x=14+k*30,y=-8;c.beginPath();c.ellipse(x,y,R,R*1.12*bl,0,0,7);ol(c,'#FFFFFF',5);c.fillStyle=I;c.beginPath();c.arc(x+look*R*.32,y,m==='shock'?8:10,0,7);if(bl>.5)c.fill();}}
function groomHead(c:Cx,x:number,y:number,s:number,m:Mood,t:number,sway=0){
  c.save();c.translate(x,y);c.scale(s,s);
  // tail of the turban
  c.beginPath();c.moveTo(-56,-40);c.quadraticCurveTo(-120+sway*12,-20,-112+sway*26,60);c.lineTo(-78+sway*22,66);c.quadraticCurveTo(-78,10,-48,0);c.closePath();ol(c,RED,7);
  disc(c,0,0,70,SKIN);c.beginPath();c.arc(-56,8,15,0,7);ol(c,SKIN,6);eyes(c,m,t);
  c.strokeStyle=I;c.lineWidth=8;c.lineCap='round';for(const k of[-1,1]){c.beginPath();c.moveTo(14+k*18,-36-(m==='shock'?10:0));c.lineTo(14+k*44,-40+(m==='shout'?6:-6));c.stroke();}
  if(m==='shout'){const o=16+6*Math.sin(t*22);c.beginPath();c.ellipse(20,38,24,o,0,0,7);ol(c,'#7A1020',6);c.fillStyle='#FF7D92';c.beginPath();c.ellipse(20,38+o*.5,13,o*.38,0,0,7);c.fill();}
  else if(m==='shock'){c.beginPath();c.ellipse(20,40,12,15,0,0,7);ol(c,'#7A1020',6);}
  else{c.strokeStyle=I;c.lineWidth=7;c.beginPath();c.arc(20,26,22,.3,Math.PI-.3);c.stroke();}
  // moustache
  c.strokeStyle=I;c.lineWidth=13;c.beginPath();c.moveTo(20,17);c.quadraticCurveTo(-6,14,-20,24);c.moveTo(20,17);c.quadraticCurveTo(46,14,58,24);c.stroke();
  // turban
  c.beginPath();c.moveTo(-82,-24);c.quadraticCurveTo(-100,-112,0,-122);c.quadraticCurveTo(98,-114,82,-28);c.quadraticCurveTo(10,-66,-82,-24);c.closePath();ol(c,RED);
  c.strokeStyle='#A8112F';c.lineWidth=6;for(const k of[0,1,2]){c.beginPath();c.moveTo(-74+k*10,-46-k*20);c.quadraticCurveTo(10,-92-k*12,78-k*8,-46-k*20);c.stroke();}
  c.beginPath();c.moveTo(20,-112);c.quadraticCurveTo(8,-168,44+sway*8,-186);c.quadraticCurveTo(64,-150,36,-108);c.closePath();ol(c,'#FFFFFF',6);disc(c,24,-92,17,YE,6);
  // flower veil: strings pushed to both sides
  for(const [x0,k] of [[-66,0],[-48,1],[66,2],[82,3]] as Pt[])for(let i=0;i<6;i++){const px=x0+sway*(i*i*.55)+Math.sin(t*6+k+i*.5)*i*.6,py=-34+i*21;c.fillStyle=I;c.beginPath();c.arc(px,py,13,0,7);c.fill();c.fillStyle=i%2?'#FFFFFF':YE;c.beginPath();c.arc(px,py,9.5,0,7);c.fill();}
  c.restore();
}
function capHead(c:Cx,x:number,y:number,s:number,m:Mood,t:number,look=1){
  c.save();c.translate(x,y);c.scale(s,s);
  c.beginPath();c.moveTo(-82,64);c.quadraticCurveTo(-104,-98,2,-98);c.quadraticCurveTo(104,-98,84,64);c.closePath();ol(c,'#7B4BD8');disc(c,2,-104,20,YE,7);
  c.strokeStyle='#5A2FB0';c.lineWidth=7;for(const k of[-44,-6,34]){c.beginPath();c.moveTo(k,-84);c.lineTo(k*1.25,-54);c.stroke();}
  c.beginPath();c.ellipse(12,4,60,54,0,0,7);ol(c,SKIN,7);eyes(c,m,t,look);
  c.strokeStyle=I;c.lineWidth=7;c.lineCap='round';for(const k of[-1,1]){c.beginPath();c.moveTo(14+k*18,-38);c.lineTo(14+k*40,-36);if(m!=='shock')c.stroke();}
  if(m==='shock'){c.beginPath();c.ellipse(18,40,13,14,0,0,7);ol(c,'#7A1020',5);}else{c.beginPath();c.arc(18,22,18,.3,Math.PI-.3);c.stroke();}
  // muffler
  c.beginPath();c.roundRect(-70,56,142,34,17);ol(c,OR,7);c.fillStyle=CR;for(let i=0;i<4;i++)c.fillRect(-48+i*32,60,11,26);
  c.restore();
}
// ---------- the two vehicles, origin on the road between the wheels, facing right
const wheel=(c:Cx,x:number,r:number,a:number,tyre:number,rim:string)=>{c.beginPath();c.arc(x,-r,r-tyre/2,0,7);c.lineWidth=tyre;c.strokeStyle=I;c.stroke();if(tyre>22){c.fillStyle=rim;c.beginPath();c.arc(x,-r,r-tyre,0,7);c.fill();}c.strokeStyle=tyre>22?I:'#DDE6FF';c.lineWidth=tyre>22?7:4;for(let i=0;i<6;i++){const b=a+i*TAU/6;c.beginPath();c.moveTo(x,-r);c.lineTo(x+Math.cos(b)*(r-tyre),-r+Math.sin(b)*(r-tyre));c.stroke();}c.fillStyle=I;c.beginPath();c.arc(x,-r,10,0,7);c.fill();};
function scooter(c:Cx,x:number,y:number,s:number,t:number,m:Mood,o:{flip?:number,rot?:number,beam?:boolean}={}){
  c.save();c.translate(x,y);c.scale(s*(o.flip??1),s);c.rotate(o.rot??0);const j=Math.sin(t*26)*3,sw=-.55-.35*Math.sin(t*9);
  if(o.beam){const g=c.createLinearGradient(180,0,900,0);g.addColorStop(0,'rgba(255,236,150,.85)');g.addColorStop(1,'rgba(255,236,150,0)');c.fillStyle=g;poly(c,[[168,-335],[900,-560],[900,-60]]);c.fill();}
  wheel(c,-150,66,t*16,30,CR);wheel(c,176,66,t*16,30,CR);c.translate(0,j);
  // rear body, seat, floor, front shield
  c.beginPath();c.moveTo(-262,-150);c.quadraticCurveTo(-258,-236,-150,-236);c.lineTo(10,-226);c.quadraticCurveTo(-6,-150,30,-112);c.lineTo(-60,-84);c.quadraticCurveTo(-90,-150,-150,-150);c.quadraticCurveTo(-210,-150,-226,-96);c.closePath();ol(c,YE,9);
  c.beginPath();c.roundRect(-196,-262,212,38,18);ol(c,I,6);c.beginPath();c.roundRect(-70,-116,220,34,12);ol(c,YE,9);
  c.beginPath();c.moveTo(104,-88);c.quadraticCurveTo(150,-200,112,-352);c.lineTo(160,-360);c.quadraticCurveTo(212,-210,168,-88);c.closePath();ol(c,YE,9);
  c.beginPath();c.moveTo(118,-104);c.quadraticCurveTo(176,-190,244,-88);c.lineTo(222,-80);c.quadraticCurveTo(176,-140,140,-84);c.closePath();ol(c,YE,9);
  disc(c,-176,-192,15,OR,6);
  // groom
  limb(c,[[-70,-262],[46,-256],[58,-128]],40,CR);c.beginPath();c.roundRect(36,-138,74,32,15);ol(c,RED,7);
  c.beginPath();c.moveTo(-104,-420);c.quadraticCurveTo(-50,-446,0,-416);c.lineTo(20,-262);c.lineTo(-6,-214);c.lineTo(-138,-214);c.closePath();ol(c,'#FFE9BD',9);
  c.strokeStyle='#D9A531';c.lineWidth=8;c.beginPath();c.moveTo(-22,-416);c.lineTo(-8,-226);c.stroke();
  // garland of marigolds
  for(let i=0;i<=12;i++){const a=i/12*Math.PI,px=-52+Math.cos(a)*48,py=-412+Math.sin(a)*112;c.fillStyle=I;c.beginPath();c.arc(px,py,17,0,7);c.fill();c.fillStyle=i%2?'#FF9A1F':OR;c.beginPath();c.arc(px,py,13,0,7);c.fill();}
  limb(c,[[118,-352],[78,-372]],15,'#DDE6FF');limb(c,[[-62,-398],[14,-326],[84,-366]],36,'#FFE9BD');disc(c,88,-368,20,SKIN,7);
  disc(c,150,-348,30,'#FFFFFF',8);disc(c,154,-348,15,YE,4);
  groomHead(c,-46,-502,1.06,m,t,sw);c.restore();
}
function bicycle(c:Cx,x:number,y:number,s:number,t:number,m:Mood,o:{flip?:number,look?:number}={}){
  c.save();c.translate(x,y);c.scale(s*(o.flip??1),s);const w=t*5,B=[-10,-88],hip=[-58,-262],hand=[104,-286];
  const leg=(k:number,col:string)=>{const f=[B[0]+Math.cos(w+k)*34,B[1]+Math.sin(w+k)*34],mx=(hip[0]+f[0])/2,my=(hip[1]+f[1])/2,dx=f[0]-hip[0],dy=f[1]-hip[1],d=Math.hypot(dx,dy),h=Math.sqrt(Math.max(0,112*112-d*d/4)),kx=mx+dy/d*h*1,ky=my-dx/d*h*1;limb(c,[hip,[kx,ky],f],32,col);c.beginPath();c.roundRect(f[0]-22,f[1]-4,58,22,10);ol(c,I,2);};
  leg(Math.PI,'#24308F');wheel(c,-136,84,w,14,CR);wheel(c,146,84,w,14,CR);
  for(const [a,b] of [[17,I],[9,GREEN]] as [number,string][]){line(c,[[-136,-84],B,[108,-216],[-52,-216],B],a,b);line(c,[[-136,-84],[-56,-226]],a,b);line(c,[[146,-84],[100,-270]],a,b);}
  line(c,[[92,-272],[126,-290]],14,I);c.beginPath();c.roundRect(-104,-250,86,22,11);ol(c,I,2);
  // muffler end in the wind
  const f=Math.sin(t*8)*14;c.beginPath();c.moveTo(-50,-408);c.quadraticCurveTo(-120,-430+f,-186,-396-f);c.lineTo(-180,-364-f);c.quadraticCurveTo(-120,-396+f,-44,-378);c.closePath();ol(c,OR,7);
  c.beginPath();c.moveTo(-92,-396);c.quadraticCurveTo(-40,-420,8,-392);c.lineTo(-10,-248);c.lineTo(-108,-248);c.closePath();ol(c,'#2FA8E0',9);
  leg(0,'#3446C9');limb(c,[[-36,-378],[30,-310],hand],32,'#2FA8E0');disc(c,hand[0]+4,hand[1],18,SKIN,7);
  capHead(c,-28,-478,.98,m,t,o.look??1);c.restore();
}
// ---------- mandap, bride and people standing (origin at the feet)
function bride(c:Cx,x:number,y:number,s:number,t:number,happy=false){c.save();c.translate(x,y);c.scale(s,s);
  poly(c,[[-96,0],[-34,-170],[34,-170],[96,0]]);ol(c,RED);c.fillStyle=YE;for(let i=0;i<7;i++)c.fillRect(-84+i*25,-18,15,11);
  c.beginPath();c.moveTo(-62,-128);c.quadraticCurveTo(-90,-330,0,-336);c.quadraticCurveTo(90,-330,62,-128);c.closePath();ol(c,'#FF4F6E');
  disc(c,0,-248,52,SKIN,7);c.fillStyle=I;const ly=happy?0:7;
  for(const k of[-1,1]){c.beginPath();if(happy){c.lineWidth=7;c.strokeStyle=I;c.arc(k*20,-248,10,Math.PI,0);c.stroke();}else{c.arc(k*20+(k>0?5:5),-250+ly,8,0,7);c.fill();c.lineWidth=7;c.strokeStyle=I;c.beginPath();c.moveTo(k*8,-268);c.lineTo(k*32,-276);c.stroke();}}
  disc(c,0,-282,9,YE,4);c.strokeStyle=I;c.lineWidth=6;c.beginPath();if(happy)c.arc(0,-232,17,.2,Math.PI-.2);else c.arc(0,-212,13,Math.PI+.3,-.3);c.stroke();
  if(!happy){limb(c,[[40,-150],[86,-128],[60,-176+Math.sin(t*16)*3]],20,SKIN);disc(c,70,-150,15,CR,6);}else limb(c,[[-36,-150],[-64,-110],[-20,-110]],20,SKIN);c.restore();}
function groomStand(c:Cx,x:number,y:number,s:number,t:number){c.save();c.translate(x,y);c.scale(s,s);for(const k of[-1,1]){limb(c,[[k*24,-60],[k*24,-14]],26,CR);c.beginPath();c.roundRect(k*24-22,-18,54,20,9);ol(c,RED,6);}
  c.beginPath();c.moveTo(-48,-196);c.lineTo(48,-196);c.lineTo(66,-46);c.lineTo(-66,-46);c.closePath();ol(c,'#FFE9BD');c.strokeStyle='#D9A531';c.lineWidth=7;c.beginPath();c.moveTo(0,-190);c.lineTo(0,-50);c.stroke();
  for(let i=0;i<=10;i++){const a=i/10*Math.PI;disc(c,Math.cos(a)*36,-190+Math.sin(a)*86,11,i%2?'#FF9A1F':OR,4);}groomHead(c,0,-262,.86,'happy',t,Math.sin(t*4)*.3);c.restore();}
function youStand(c:Cx,x:number,y:number,s:number,t:number){c.save();c.translate(x,y);c.scale(s,s);const h=Math.abs(Math.sin(t*7))*16;c.translate(0,-h);for(const k of[-1,1]){limb(c,[[k*24,-90],[k*24,-14]],28,'#3446C9');c.beginPath();c.roundRect(k*24-20,-18,52,20,9);ol(c,I,2);}
  for(const k of[-1,1])limb(c,[[k*46,-176],[k*92,-220],[k*98,-290+Math.sin(t*14+k)*10]],26,'#2FA8E0');c.beginPath();c.roundRect(-54,-198,108,122,24);ol(c,'#2FA8E0');capHead(c,0,-268,.86,'happy',t);c.restore();}
function mandap(c:Cx,x:number,y:number,s:number,t:number){c.save();c.translate(x,y);c.scale(s,s);
  c.beginPath();c.roundRect(-250,-20,500,44,12);ol(c,YE);for(const k of[-1,1]){c.beginPath();c.rect(k*215-16,-400,32,384);ol(c,CR);for(let i=0;i<8;i++)disc(c,k*215+(i%2?8:-8),-375+i*48,14,i%2?OR:'#FF9A1F',4);}
  c.beginPath();c.moveTo(-268,-392);c.quadraticCurveTo(-120,-430,0,-540);c.quadraticCurveTo(120,-430,268,-392);c.closePath();ol(c,OR);for(let i=0;i<7;i++){c.beginPath();c.arc(-229+i*76.4,-392,38,0,Math.PI);c.closePath();ol(c,i%2?CR:YE,7);}
  disc(c,0,-552,18,YE,7);c.restore();}
function dholi(c:Cx,x:number,y:number,s:number,t:number){c.save();c.translate(x,y);c.scale(s,s);c.translate(0,-Math.abs(Math.sin(t*9))*12);for(const k of[-1,1])limb(c,[[k*20,-70],[k*22,-10]],24,CR);c.beginPath();c.roundRect(-46,-178,92,118,20);ol(c,BL);disc(c,0,-222,44,SKIN,7);c.beginPath();c.arc(0,-232,48,Math.PI,0);c.closePath();ol(c,YE,7);c.fillStyle=I;for(const k of[-1,1]){c.beginPath();c.arc(k*15,-216,6,0,7);c.fill();}
  c.beginPath();c.roundRect(-74,-138,148,62,26);ol(c,OR);c.fillStyle=CR;c.fillRect(-46,-134,10,54);c.fillRect(36,-134,10,54);for(const k of[-1,1])limb(c,[[k*44,-164],[k*104,-140],[k*84,-106+Math.sin(t*18+k*1.6)*18]],16,SKIN);c.restore();}

// ---------- fog
function fog(c:Cx,t:number,n:number,al:number,seed:number,y0:number,y1:number,sp:number){for(let i=0;i<n;i++){const r=230+rnd(i,seed)*210,x=((rnd(i,seed+1)*1900-t*sp*(.6+rnd(i,seed+2)))%1900+1900)%1900-950,y=lerp(y0,y1,rnd(i,seed+3));const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(236,242,255,${al})`);g.addColorStop(1,'rgba(236,242,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}}
function bubble(c:Cx,x:number,y:number,z:number,tail:Pt,t:number){if(z<=.01)return;c.save();c.translate(x,y);c.scale(z,z);c.rotate(Math.sin(t*20)*.008);const w=900,h=300;
  c.beginPath();c.roundRect(-w/2,-h/2,w,h,46);c.lineWidth=22;c.strokeStyle=I;c.stroke();poly(c,[[tail[0]-x+34,h/2-14],[tail[0]-x+124,h/2-14],[tail[0]-x,tail[1]-y]]);c.lineWidth=22;c.stroke();c.fillStyle='#FFFFFF';c.fill();c.beginPath();c.roundRect(-w/2,-h/2,w,h,46);c.fill();
  text(c,'HATO HATO!',0,-68,128,RED);text(c,'MERI SHAADI HAI!',0,72,128,I);c.restore();}

// ---------- roads: a curve of fixed length whose bend goes from a full circle to a straight line. s = way along it, 0 at the bottom
const R0=322,LEN=TAU*R0,BY=268;
const bend=(s:number,k:number):Pt=>{const a=s*k;return k<1e-5?[s,BY]:[Math.sin(a)/k,BY-(1-Math.cos(a))/k];};
// ---------- the list: 3 boxes lead in, 7 in the loop
const RC=[118,-150],RR=292,TAIL=[[-414,318],[-240,292],[-68,238]];
const ang=(j:number)=>(96-j*360/7)*Math.PI/180;
const node=(k:number):Pt=>{const n=(j:number)=>j<3?TAIL[j]:[RC[0]+RR*Math.cos(ang(j-3)),RC[1]+RR*Math.sin(ang(j-3))];if(k>=3)return n(k);const a=Math.floor(k),b=n(a),d=n(a+1);return[lerp(b[0],d[0],k-a),lerp(b[1],d[1],k-a)];};
function arrow(c:Cx,a:Pt,b:Pt,gap:number,col:string,w=13,u=1){const d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<gap*2+20||u<=0)return;const r=Math.atan2(b[1]-a[1],b[0]-a[0]),L=(d-gap*2)*u;c.save();c.translate(a[0]+Math.cos(r)*gap,a[1]+Math.sin(r)*gap);c.rotate(r);for(const [k,cc] of [[12,I],[0,col]] as [number,string][]){line(c,[[0,0],[L-14,0]],w+k,cc);poly(c,[[L+w*.4,0],[L-w*1.9,-w*1.35],[L-w*1.9,w*1.35]]);c.lineWidth=k;c.lineJoin='round';c.strokeStyle=I;if(k)c.stroke();c.fillStyle=cc;c.fill();}c.restore();}
function box(c:Cx,p:Pt,n:number|string,bg=CR,z=1,r=56){if(z<=.01)return;c.save();c.translate(p[0],p[1]);c.scale(z,z);c.beginPath();c.roundRect(-r,-r,2*r,2*r,18);ol(c,bg,10);text(c,''+n,0,0,r*1.15,I);c.restore();}
const glow=(c:Cx,x:number,y:number,r:number)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(125,249,255,.95)');g.addColorStop(1,'rgba(125,249,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);};
const token=(c:Cx,who:0|1,x:number,y:number,s:number,m:Mood,t:number)=>{disc(c,x,y,78*s,who?YE:'#8FE3FF',8);(who?groomHead:capHead)(c,x,y+(who?14:6)*s,.62*s,m,t);};
function burst(c:Cx,x:number,y:number,t:number,n=26){if(t<0||t>1.6)return;for(let i=0;i<n;i++){const a=rnd(i,3)*TAU,v=260+rnd(i,4)*520,px=x+Math.cos(a)*v*eo(t/1.2),py=y+Math.sin(a)*v*eo(t/1.2)+330*t*t;c.save();c.globalAlpha=1-cl((t-1)/.6);c.translate(px,py);c.rotate(t*8*(rnd(i,5)-.5));c.fillStyle=[YE,OR,GREEN,CR,'#8FE3FF'][i%5];c.fillRect(-13,-9,26,18);c.restore();}}

export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill('#6E86C8');
  const tB=cue.fog,tD=cue.d1[0]-.2,tF1=cue.f1[0]-.16,tF2=cue.f2[0]-.14,tG=cue.g1[0]-.18;
  // ---------- 1. fog, side view
  function hook(c:Cx,t:number){
    const bg=c.createLinearGradient(0,-960,0,300);bg.addColorStop(0,'#2B3E9E');bg.addColorStop(1,'#A9BCEB');c.fillStyle=bg;c.fillRect(-600,-1000,1200,2000);
    for(let i=0;i<5;i++){const x=((i*330-t*70)%1650+1650)%1650-800;c.fillStyle='rgba(43,62,158,.38)';c.fillRect(x-9,-140,18,360);c.beginPath();c.arc(x,-190,95,0,7);c.arc(x-60,-120,70,0,7);c.arc(x+62,-120,70,0,7);c.fill();}
    fog(c,t,15,.72,11,-520,220,60);
    c.fillStyle=ROAD;c.fillRect(-600,250,1200,800);c.fillStyle=I;c.fillRect(-600,245,1200,9);c.fillStyle=CR;for(let i=0;i<7;i++){const x=((i*230-t*420)%1610+1610)%1610-760;poly(c,[[x,352],[x+120,352],[x+112,368],[x-8,368]]);c.fill();}
    const t3=cue.a3[0],t4=cue.a4[0]-.16,t5=cue.a5[0],gh=q('a5',.78);
    // you
    const yx=t<t4?lerp(265,60,io((t-q('a2',.35))/.9)):lerp(60,275,io((t-t4)/.35)),ys=t<t4?lerp(.8,.98,io((t-q('a2',.35))/.9)):lerp(.98,.8,io((t-t4)/.35));
    const scare=(t>q('a3',.45)&&t<t5+.4)||t<.9||t>gh;shadow(c,yx,322,170*ys);
    bicycle(c,yx+(scare?Math.sin(t*40)*3:0),320,ys,t,scare?'shock':'happy',{look:t>q('a3',.45)&&t<cue.a5[0]?-1:1});
    fog(c,t,9,.6,23,-80,420,130);
    // a light behind you
    if(t>t3+.2&&t<t4+.2){const u=cl((t-t3-.2)/(t4-t3-.2)),r=140+560*u*u,g=c.createRadialGradient(-540,60,0,-540,60,r);g.addColorStop(0,`rgba(255,240,160,${.5+.5*u})`);g.addColorStop(1,'rgba(255,240,160,0)');c.fillStyle=g;c.fillRect(-1300,-700,1900,1500);}
    // the groom
    const out=q('a2',.44),gs=1.08;let gx=-1200;
    if(t<out)gx=lerp(-190,-70,cl(t/out));else if(t<t4)gx=lerp(-70,1250,Math.pow(cl((t-out)/.85),1.8));else gx=lerp(-1150,-165,eo((t-t4)/.42));
    const G=t>gh,f=G?io((t-gh)/.25):0;shadow(c,gx,425,230*(1-f*.4));c.save();if(G)c.globalAlpha=1-.5*f;
    scooter(c,gx+(t<out?Math.sin(t*7)*10:0),420-f*(85+Math.sin(t*7)*22)-(t<.5?Math.abs(Math.sin(t*12.6))*22*(1-t*2):0),gs,t,t<cue.a1[1]+.1||(t>t4&&t<cue.a4[1]+.1)?'shout':t>t5&&!G?'happy':'cool',{beam:!G,rot:t>out&&t<t4?-.09*io((t-out)/.3):t<cue.a1[1]?-.02+.02*Math.sin(t*9):0});c.restore();
    if(G){c.save();c.globalAlpha=.42*f;c.globalCompositeOperation='screen';const g=c.createRadialGradient(gx,60,40,gx,60,470);g.addColorStop(0,'#9FF5FF');g.addColorStop(1,'rgba(120,240,255,0)');c.fillStyle=g;c.fillRect(-600,-500,1200,1100);c.restore();}
    fog(c,t,7,.5+(t>out&&t<t4?.2:0),37,330,620,210);
    // words
    const T1=[gx+66,-196];bubble(c,0,-560,t<cue.a1[1]+.08?(t<.25?1+.06*Math.sin(t/.25*Math.PI):1-io((t-cue.a1[1]+.02)/.1)):0,T1,t);
    chip(c,'EK DULHA...',0,-655,150,I,YE,pop(t,cue.a2[0]+.02,q('a2',.4)),-.02);chip(c,'SCOOTER PE!',0,-655,150,YE,I,pop(t,q('a2',.4),q('a2',.62)),.02);chip(c,'NIKAL GAYA!',0,-655,150,I,CR,pop(t,q('a2',.64),t3),-.02);
    const z3=pop(t,t3+.02,t4+.02);if(z3>0){c.save();c.translate(-330,-600);c.scale(z3,z3);disc(c,0,0,98,CR,12);const a=-Math.PI/2+(t-t3)*7;line(c,[[0,0],[Math.cos(a)*68,Math.sin(a)*68]],13,I);line(c,[[0,0],[Math.cos(a/9)*42,Math.sin(a/9)*42]],15,OR);c.restore();chip(c,'2 MINUTE BAAD',115,-600,112,I,YE,z3,-.02);}
    bubble(c,0,-560,pop(t,t4+.12,t5-.05),[gx+66,-196],t);chip(c,'PHIR SE?!',262,-300,104,YE,I,pop(t,q('a4',.55),t5-.02)*(1+.05*Math.sin(t*22)),.07);
    chip(c,'WAHI DULHA!',0,-655,150,YE,I,pop(t,t5,q('a5',.19)),-.02);
    ([[.2,'SADAK EK HI','1'],[.4,'NA RUKA','2'],[.55,'NA U-TURN','3']] as [number,string,string][]).forEach(([u,s],i)=>chip(c,s,0,-692+i*116,84,i===2?YE:i?CR:I,i?I:YE,pop(t,q('a5',u),gh+.02),(i%2?.02:-.02)));
    chip(c,'BHOOT HAI KYA?',0,-640,146,I,'#9FF5FF',pop(t,gh+.03)*(1+.03*Math.sin(t*16)),-.02+.012*Math.sin(t*13));
  }
  // ---------- 2. from above: the ring, then the same road pulled straight
  const W=.98/(q('c1',.6)-tB);              // turns of the cycle per second; the groom is exactly twice as fast and is behind it again at this moment
  function above(c:Cx,t:number){
    const m=io((t-cue.c2[0]+.05)/.5),k=(1-m)/R0,on=m>0;
    c.fillStyle=GRASS;c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(11,15,46,.08)';for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.beginPath();c.arc(-560+i*160+(j%2)*80,-880+j*230,34,0,7);c.fill();}
    for(const [x,y] of [[-450,-430],[455,-470],[-455,330],[450,350],[-470,-60],[478,-30]]){disc(c,x,y-m*30,48,'#1E8F4E',8);disc(c,x-12,y-14-m*30,17,'#47CF80',.01);}
    // road
    const P:Pt[]=[];for(let i=0;i<=90;i++)P.push(bend((i/90-.5)*LEN,k));line(c,P,132,I);line(c,P,114,ROAD);c.setLineDash([34,38]);line(c,P,6,CR);c.setLineDash([]);
    // where the two are
    const w0=cl((t-tB)/.1)*0+W*(Math.min(t,cue.c2[0]+.1)-tB),a0=-.14,wrap=(x:number)=>((x+.5)%1+1)%1-.5;
    const cs=a0+w0,gs=a0+.03+2*w0-.03*0;let sc=wrap(cs)*LEN,sg=wrap(gs)*LEN;
    if(on){const e=t-cue.c2[0];sc=lerp(sc,-150+e*62,m);sg=lerp(sg,-430+Math.pow(Math.max(0,e-.3),1.7)*780,m);}
    // his trail round the ring
    const tr=q('c1',.02);if(t>tr&&m<.15){const from=a0+.03+2*W*(tr-tB),to=Math.min(gs,from+1);const Q:Pt[]=[];for(let i=0;i<=70;i++)Q.push(bend(wrap(lerp(from,to,i/70))*LEN,k));c.save();c.globalAlpha=1-m/.15;for(let i=1;i<Q.length;i++)if(Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1])<200)line(c,[Q[i-1],Q[i]],30+(t>q('c1',.62)?8*Math.sin(t*14):0),YE);c.restore();}
    // the wedding in the middle
    const dx=m*1300,zz=pop(t,q('b1',.58));mandap(c,dx,113,.68*(.6+.4*cl(zz))+.03*Math.max(0,zz-1),t);if(zz>0){bride(c,dx-46,99,.72*zz,t);dholi(c,dx+76,101,.6*zz,t);}
    if(on){const u=back((m-.55)/.45),h=370*Math.max(0,u);if(m>.55){line(c,[[320,BY-66],[320,BY-66-h]],26,I);line(c,[[320,BY-66],[320,BY-66-h]],12,CR);chip(c,'SHAADI →',320,BY-110-h,82,OR,CR,u,.02);}
      disc(c,-330,-330,74*m+.1,YE,9);for(const [x,y] of [[-60,-420],[210,-440]]){c.fillStyle='#FFFFFF';c.globalAlpha=m*.9;c.beginPath();c.arc(x-t*8+150,y,46,0,7);c.arc(x-t*8+205,y-18,58,0,7);c.arc(x-t*8+262,y,44,0,7);c.fill();c.globalAlpha=1;}}
    const put=(s:number,f:(x:number,y:number,fl:number)=>void)=>{const p=bend(s,k),fl=Math.max(-1,Math.min(1,Math.cos(s*k)*22));f(p[0],p[1]+34,Math.abs(fl)<.6?.6*Math.sign(fl||1):fl);};
    const vs=lerp(.36,.58,m),pc=bend(sc,k),pg=bend(sg,k),dC=()=>put(sc,(x,y,f)=>bicycle(c,x,y,vs,t,m>.8&&sg>0?'happy':'shock',{flip:f})),dG=()=>put(sg,(x,y,f)=>scooter(c,x,y,vs,t,'shout',{flip:f,rot:on?-.06*m:0}));
    if(pc[1]>pg[1]){dG();dC();}else{dC();dG();}
    if(m>.9)chip(c,'BYE BYE!',-150+(t-cue.c2[0])*62+20,-165,84,CR,I,pop(t,q('c2',.55)),-.04);
    // fog leaves
    const u=(t-tB)/.75;if(u<1){for(const kk of[-1,1]){c.save();c.translate(kk*1300*eo(u),0);c.globalAlpha=1-u*.6;fog(c,t,26,.75,50+kk,-950,950,0);c.restore();}c.globalAlpha=1;}
    const Y=-672;
    chip(c,'NAHI!',0,Y,150,I,CR,pop(t,cue.b1[0],q('b1',.22)),-.02);chip(c,'SADAK GOL HAI!',0,Y,136,YE,I,pop(t,q('b1',.24),q('b1',.6)),.015);chip(c,'SHAADI BEECH MEIN!',0,Y,118,OR,CR,pop(t,q('b1',.62),cue.c1[0]-.03),-.015);
    chip(c,'PHIR PEECHE SE?',0,Y,126,I,YE,pop(t,cue.c1[0],q('c1',.6)),.015);chip(c,'MATLAB: GOL!',0,Y,146,YE,I,pop(t,q('c1',.62),cue.c2[0]-.06),-.02);
    chip(c,'SEEDHI SADAK?',0,Y,136,I,CR,pop(t,cue.c2[0],q('c2',.42)),.015);chip(c,'PHIR NAHI DIKHEGA!',0,Y,118,I,YE,pop(t,q('c2',.44)),-.015);
  }
  // ---------- 3. the list
  const steps=(t:number,g:0|1)=>{let k=0;for(const m of MOVE)k+=(g?2:1)*io((t-m[g*2])/(m[g*2+1]-m[g*2]));return k;};
  const landed=(t:number)=>MOVE.filter(m=>t>=Math.max(m[1],m[3])).length;
  function list(c:Cx,t:number){
    c.fillStyle='#1B2FD0';c.fillRect(-600,-1000,1200,2000);c.strokeStyle='rgba(255,255,255,.09)';c.lineWidth=4;for(let i=-6;i<7;i++){c.beginPath();c.moveTo(i*108,-1000);c.lineTo(i*108,1000);c.stroke();}for(let i=-9;i<10;i++){c.beginPath();c.moveTo(-600,i*108);c.lineTo(600,i*108);c.stroke();}
    const t2=cue.d2[0]-.04,te=cue.e1[0]-.05,bad=q('d2',.66),curl=io((t-tD-.1)/.6);
    const N:Pt[]=[];for(let i=0;i<10;i++){const p=node(i);N.push([lerp(-450+i*100,p[0],curl),lerp(200,p[1],curl)]);}
    // the light that runs through the list
    const t1=q('d1',.1);let k=0,on=false;if(t>t1&&t<t2){const u=t-t1;k=u*5+u*u*u*7;on=true;}else if(t>=t2&&t<te){k=9*cl((t-t2)/(bad-.1-t2));on=true;if(t>bad)k=9+7*Math.floor(0)+cl((t-bad-.55)/.5);}
    const n=landed(t),hit=n>=7,sC=steps(t,0),sG=steps(t,1),arcOn=t>q('e2',.5)&&n>=3;
    // the gap, drawn on the loop from the groom forward to the cycle
    if(arcOn&&!hit){const g=((sC-sG)%7+7)%7,gg=n>=3&&g<.001?0:g,u=io((t-q('e2',.5))/.4);if(gg>0){const Q:Pt[]=[];for(let i=0;i<=40;i++)Q.push([RC[0]+RR*Math.cos(ang(sG-3+gg*u*i/40)),RC[1]+RR*Math.sin(ang(sG-3+gg*u*i/40))]);line(c,Q,92,I);line(c,Q,72,YE);}}
    for(let i=0;i<10;i++){const last=i===9,b=last?N[3]:N[i+1],red=last&&t>bad&&t<cue.e1[0]+.3,lit=on&&t>=t2&&Math.floor(k+.02)===i&&t<bad;let z=last?cl((curl-.85)/.15):1;
      const sh=red&&t<bad+.7?Math.sin(t*60)*6:0;arrow(c,[N[i][0]+sh,N[i][1]],[b[0]+sh,b[1]],curl<.9?50:70,red?RED:lit?'#7DF9FF':on&&t>=t2&&i<k?'#8FE3FF':CR,red?26:lit?20:14,z);}
    N.forEach((p,i)=>{const hot=on&&Math.floor(k%1>.5?k+.5:k)%7===(i<3?-1:i%7)&&t<t2,tgt=t>bad&&t<te&&(i===9||i===3),hz=hit&&i===7;box(c,p,i+1,hz?GREEN:tgt?'#FF9AAE':on&&t>=t2&&i<=k+.05?'#8FE3FF':hot&&k>i?'#8FE3FF':CR,lerp(.72,1,curl)*pop(t,tD+.02+i*.03)*(tgt?1.08:1));});
    if(on&&t<bad+.12){const L=t<t2?Math.min(3.2,.4+(t-t1)*1.6):.9;for(let i=14;i>=0;i--){const kk=k-L*i/14;if(kk<0)continue;const p=node(kk);c.globalAlpha=(1-i/15)*(i?.5:1);glow(c,p[0],p[1],i?62:92);}c.globalAlpha=1;}
    // middle of the loop
    const mid=(a:string,b:string,z:number,col=YE,sz=190)=>{if(z<=.01)return;c.save();c.translate(RC[0],RC[1]);c.scale(z,z);text(c,a,0,sz>200?-150:-92,60,CR);text(c,b,0,sz>200?36:38,sz,col);c.restore();};
    if(t<t2)mid('STEPS',''+Math.floor(k),pop(t,t1,t2),YE,180);
    if(t>=t2&&t<te){mid('PATA HAI','AGLA',pop(t,q('d2',.3),bad),'#8FE3FF',130);mid('10 KE BAAD','4 ?!',pop(t,bad+.1,te),'#FF9AAE',150);}
    if(arcOn&&!hit){const g=[4,3,2,1][n-3],ch=n===3?q('e2',.5):Math.max(MOVE[n-1][1],MOVE[n-1][3]);c.save();c.translate(RC[0],RC[1]);const z=(n===3?back((t-ch)/.25):1)*(1+.45*Math.max(0,1-(t-ch)/.3)*(n>3?1:0));text(c,'FAASLA',0,-150,60,CR);c.scale(z,z);text(c,''+g,0,36,230,YE);c.restore();
      if(n===3){for(let j=1;j<=4;j++){const a=q('e2',.6)+(j-1)*.17,z=pop(t,a,MOVE[3][0]-.05),A=ang(3+j-.5);if(z>0){const x=RC[0]+RR*Math.cos(A),y=RC[1]+RR*Math.sin(A);disc(c,x,y,34*z,I,1);text(c,''+j,x,y,48*z,YE);}}chip(c,'- 1',RC[0],RC[1]+158,76,RED,'#FFFFFF',pop(t,q('e3',.62),MOVE[3][1]));}}
    // you and the groom
    if(t>te){const zt=pop(t,te+.1),p=node(sC),g=node(sG),d=Math.hypot(p[0]-g[0],p[1]-g[1]),push=Math.max(0,1-d/130)*50,hop=(m:number,x:number)=>-Math.abs(Math.sin(x*Math.PI))*26*m;
      const up=t<q('e1',.5)?1:0;
      if(hit)burst(c,g[0],g[1],t-cue.n0[0]-.06,34);
      // tags on the left
      const tag=(who:0|1,y:number,s:string,a:number)=>{const pu=q('e3',who?.3:.08),z=pop(t,a)*(1+.28*Math.max(0,1-Math.abs(t-pu-.15)/.18));if(z<=0)return;token(c,who,-385,y,.86*z,who&&hit?'shock':'cool',t);chip(c,s,-370,y+112,56,who?YE:'#8FE3FF',I,z);};
      tag(0,-452,'1 DIBBA',q('e1',.5));tag(1,-186,'2 DIBBE',q('e1',.76));
      const y0=up*Math.abs(Math.sin(t*9))*-10;token(c,0,p[0]-push*cl(sC),p[1]+hop(1,sC)+y0,.96*zt,hit?'happy':'cool',t);token(c,1,g[0]+push*(1.7-.7*cl(sC)),g[1]+hop(1,sG)+y0,.96*zt*(hit?1+.08*Math.sin(t*18):1),hit?'shock':'happy',t+.8);
      if(hit){const T=t-cue.n0[0]-.06;mid('FAASLA','0',back(T/.25),GREEN,230);}}
    const Y=-672;
    chip(c,'YAHI GOLA, CODE MEIN',0,Y,112,I,CR,pop(t,cue.d1[0],q('d1',.5)),-.015);chip(c,'KABHI NAHI RUKEGA!',0,Y,122,RED,'#FFFFFF',pop(t,q('d1',.54),t2-.02)*(1+.02*Math.sin(t*18)),.015);
    chip(c,'SINGLY LINKED LIST',0,Y,118,YE,I,pop(t,t2,q('d2',.29)),-.015);chip(c,'BAS AGLE KA PATA',0,Y,124,I,'#8FE3FF',pop(t,q('d2',.3),bad-.06),.015);chip(c,'GALTI!',0,Y,164,RED,'#FFFFFF',pop(t,bad+.08,te)*(1+.03*Math.sin(t*20)),-.03);
    chip(c,'PAKDENGE KAISE?',0,Y,130,I,YE,pop(t,te+.05,q('e1',.24)),.015);chip(c,'DONO KO DAUDAO!',0,Y,130,YE,I,pop(t,q('e1',.25),cue.e2[0]-.04),-.015);
    chip(c,'CYCLE GOLE MEIN',0,Y,130,I,CR,pop(t,MOVE[2][1]-.1,q('e2',.5)),.015);chip(c,'DULHA 4 DIBBE PEECHE',0,Y,112,YE,I,pop(t,q('e2',.52),cue.e3[0]-.04),-.015);
    chip(c,'HAR BAARI: EK KAM',0,Y,122,I,YE,pop(t,cue.e3[0],cue.n0[0]-.02),.015);chip(c,'PAKDA GAYA!',0,Y,160,GREEN,I,pop(t,cue.n0[0])*(1+.03*Math.sin(t*18)),-.025);
  }
  // ---------- 4. ten lakh boxes, two things to remember
  function many(c:Cx,t:number){
    c.fillStyle='#5A2FB0';c.fillRect(-600,-1000,1200,2000);const z=1+7*Math.pow(1-eo((t-tF1)/1.1),2),cy=-120;
    const P=(a:number):Pt=>{const r=350+62*Math.cos(30*a);return[Math.cos(a)*r,Math.sin(a)*r];};
    c.save();c.translate(0,cy);c.scale(z,z);c.rotate((t-tF1)*.06);for(let i=0;i<1500;i++){const p=P(i/1500*TAU);c.fillStyle=(i+Math.floor(t*60))%50<9?YE:CR;c.fillRect(p[0]-3.6,p[1]-3.6,7.2,7.2);}c.restore();
    const u=(t-tF1)*.9;for(const [who,a] of [[0,-2.4+u],[1,-.4+2*u]] as [0|1,number][]){const r=350;token(c,who,Math.cos(a)*r,cy+Math.sin(a)*r,.72*cl((t-tF1-.25)/.3),who?'shout':'cool',t);}
    const y=q('f1',.42),s=q('f1',.76);chip(c,'YAAD:',0,cy-180,76,I,CR,pop(t,y));
    for(const k of[0,1]){const zz=pop(t,y+.15+k*.18);if(zz>0){c.save();c.translate(k?122:-122,cy+12);c.scale(zz,zz);c.rotate((k?1:-1)*.04);c.beginPath();c.roundRect(-108,-122,216,244,26);ol(c,k?YE:'#8FE3FF',11);(k?groomHead:capHead)(c,0,k?28:8,.92,'cool',t);c.restore();}}
    chip(c,'10 LAKH DIBBE',0,-672,146,YE,I,pop(t,cue.f1[0],s-.05),-.02);chip(c,'YAAD: SIRF 2!',0,-672,156,GREEN,I,pop(t,s),.02);
  }
  // ---------- 5. the name, and the wedding at last
  function name(c:Cx,t:number){
    c.fillStyle=OR;c.fillRect(-600,-1000,1200,2000);c.save();c.globalAlpha=.3;c.fillStyle=YE;c.translate(130,-40);for(let i=0;i<14;i++){c.save();c.rotate(i*TAU/14+t*.3);poly(c,[[0,0],[1500,-130],[1500,130]]);c.fill();c.restore();}c.restore();
    c.fillStyle='#D9432A';c.fillRect(-600,330,1200,700);c.fillStyle=I;c.fillRect(-600,325,1200,10);
    const z=back((t-tF2)/.4);mandap(c,150,340,1.02*z,t);bride(c,72,322,.92,t,true);groomStand(c,232,322,.92,t);youStand(c,-320,372,.98,t);
    const s=q('f2',.42);burst(c,150,-150,t-s-.1,40);chip(c,'ISE KEHTE HAIN...',0,-672,112,I,CR,pop(t,cue.f2[0],s-.02),-.015);chip(c,'SLOW-FAST POINTER',0,-660,128,YE,I,t>s?lerp(1.6,1,back((t-s)/.2)):0,-.015);
    chip(c,'SLOW',-320,-92,92,'#8FE3FF',I,pop(t,s+.12),-.04);chip(c,'FAST',300,-148,92,I,YE,pop(t,s+.4),.04);
  }
  // ---------- 6. quiz
  function quiz(c:Cx,t:number){
    c.fillStyle=YE;c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,91,61,.16)';for(let i=0;i<9;i++)for(let j=0;j<12;j++){c.beginPath();c.arc(-520+i*130+(j%2)*65,-900+j*150,18,0,7);c.fill();}
    const O=[0,-125],r=300,A=(j:number)=>(135-j*45)*Math.PI/180,P=(j:number):Pt=>[O[0]+r*Math.cos(A(j)),O[1]+r*Math.sin(A(j))],t8=q('g1',.24),t3=q('g1',.5),tn=q('g2',.0),tk=q('g2',.3),te=q('g2',.6);
    for(let j=0;j<8;j++)arrow(c,P(j),P(j+1),70,OR,14,io((t-t8-.25-j*.05)/.25));
    for(let j=0;j<8;j++)box(c,P(j),'',CR,pop(t,tG+.2+j*.07),58);
    // three boxes ahead, counted
    for(let j=1;j<=3;j++){const a=q('g1',.74)+(j-1)*.17,z=pop(t,a);if(z>0){const p=[O[0]+178*Math.cos(A(j)),O[1]+178*Math.sin(A(j))];disc(c,p[0],p[1],36*z,I,1);text(c,''+j,p[0],p[1],50*z,YE);}}
    const a=P(0),g=P(3);token(c,0,a[0],a[1],pop(t,t3)*(1+.03*Math.sin(t*6)),'cool',t);token(c,1,g[0],g[1],pop(t,t3+.1)*(1+.03*Math.sin(t*6+1)),'happy',t);
    // the direction
    if(t>t8+.5){c.save();const s=t*1.4;c.translate(O[0],O[1]);c.strokeStyle=I;c.globalAlpha=.9*(1-io((t-q('g1',.7))/.2));c.lineWidth=16;c.lineCap='round';c.beginPath();c.arc(0,0,150,-s,-s-4.4,true);c.stroke();const e=-s-4.4;c.translate(150*Math.cos(e),150*Math.sin(e));c.rotate(e-Math.PI/2);poly(c,[[40,0],[-14,-34],[-14,34]]);c.fillStyle=I;c.fill();c.restore();}
    // how they move
    [[0,-240,'1 DIBBA',tn],[1,240,'2 DIBBE',tn+.25]].forEach((v)=>{const [w,x,s,at]=v as [0|1,number,string,number],z=pop(t,at);if(z<=0)return;chip(c,s,x+40,382,84,w?I:'#8FE3FF',w?YE:I,z);token(c,w,x-172,382,.7*z,w?'happy':'cool',t);});
    const z=pop(t,tk);if(z>0){c.save();c.translate(O[0],O[1]);c.scale(z,z);c.rotate(.05*Math.sin(t*6));text(c,'?',0,4,250+16*Math.sin(t*8),OR);c.restore();}
    chip(c,'AB TUM BATAO',0,-672,150,I,YE,pop(t,tG+.1,t8-.05),-.02);chip(c,'8 DIBBE, GOL',0,-672,150,I,CR,pop(t,t8,t3-.04),.015);chip(c,'DULHA 3 AAGE',0,-672,150,OR,CR,pop(t,t3,tn-.03),-.015);chip(c,'HAR BAARI: 1 AUR 2',0,-672,122,I,CR,pop(t,tn,tk-.03),.015);
    chip(c,'KITNI BAARI?',0,-672,156,I,YE,pop(t,tk,te-.02)*(1+.025*Math.sin(t*8)),-.015);chip(c,'KITNI BAARI MEIN MILENGE?',0,-672,104,I,YE,pop(t,te)*(1+.02*Math.sin(t*8)),-.01);
  }
  view.add(<Draw fn={c=>{const t=time();
    if(t<tB)hook(c,t);else if(t<tD+.35)above(c,t);
    const wipe=(a:number,f:(c:Cx,t:number)=>void,b:number,k:number)=>{if(t<a||t>b+.36)return;const p=eo((t-a)/.32);c.save();c.beginPath();if(k===0)c.arc(118,-150,1300*p,0,7);else if(k===1)c.rect(540-1080*p,-960,1080*p,1920);else c.rect(-540,960-1920*p,1080,1920*p);c.clip();f(c,t);c.restore();};
    wipe(tD,list,tF1,1);wipe(tF1,many,tF2,0);wipe(tF2,name,tG,1);wipe(tG,quiz,1e9,2);
  }}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
