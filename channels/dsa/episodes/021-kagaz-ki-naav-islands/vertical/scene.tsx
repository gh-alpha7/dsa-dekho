import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
type Pond={start:number[],cells:number[][],path:number[][]};
const cue=C as any,END=cue.end as number,PO=cue.ponds as Pond[],QP=cue.quiz as Pond[],DR=cue.drop as number[],FI=cue.fill as number[][],SCAN=cue.scan as number[][];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;type Pt=number[];
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,I=COL.ink,CR=COL.cream,YE=COL.yellow,W='#FFFFFF',RED='#E8274B',SKIN='#D0915F',HAIR='#2A1A2E';
const INK=['#FF5FA2','#FFC81F','#3FC46B','#FF6A2B','#9B5CFF','#12C4B5'];
const CAP:Cap[]=[
 ['a1',0,'*GINO!*'],['a1',.3,'CHHAT PE PAANI KE'],['a1',.65,'*KITNE TAALAB?*'],
 ['a2',0,'*TEEN*'],['a2',.38,'*DO*'],['a2',.7,'*EK!*'],
 ['a3',0,'PAANCH BOLA?'],['a3',.55,'*PHANS GAYE!*'],
 ['a4',0,'AANKH *DHOKHA* KHA SAKTI HAI'],['a4',.5,'KAGAZ KI NAAV, *NAHI!*'],
 ['b1',0,'CHHOTU NE, *DIDI KI COPY* SE'],['b1',.4,'*PANNA* PHAADA'],['b1',.66,'*NAAV TAIYAAR!*'],
 ['b2',0,'TILE *LINE SE* DEKHO'],['b2',.45,'PAANI MILA?'],['b2',.7,'*NAAV CHHODO!*'],
 ['b3',0,'NAAV JAHAN TAK JAAYE'],['b3',.35,'PAANI *RANG DO*'],['b3',.62,'POORA TAALAB, *EK NAAV!*'],
 ['c1',0,'AAGE *PHIR PAANI?*'],['c1',.3,'PAR *RANGA HUA!*'],['c1',.54,'NAAV YAHAN *AA CHUKI*'],['c1',.83,'*CHHODO!*'],
 ['c2',0,'*BINA RANG* KA PAANI?'],['c2',.36,'*NAYA TAALAB!*'],['c2',.62,'NAYA PANNA, *NAYI NAAV*'],
 ['c3',0,'AB YE DEKHO'],['c3',.19,'DIKHTA *EK* HAI'],['c3',.38,'PAR BEECH MEIN, BAS'],['c3',.58,'*KONA* CHHOO RAHA HAI'],['c3',.8,'NAAV *ATAK GAYI!*'],
 ['c4',0,'TOH UDHAR, *ALAG NAAV*'],['c4',.55,'YAHI THA WO *DHOKHA!*'],
 ['c5',0,'NAAVEIN *CHHE*'],['c5',.45,'TOH TAALAB, *CHHE!*'],
 ['d1',0,'MERI *MATHS KI COPY*'],['d1',.6,'*KAHAN HAI?!*'],
 ['d2',0,'DIDI... HOMEWORK'],['d2',.55,'*TAIR RAHA HAI!*'],
 ['e1',0,'INTERVIEW MEIN YE SAWAAL HAI'],['e1',.5,'*NUMBER OF ISLANDS*'],
 ['e2',0,'RANG PHAILNA? WAHI, *BFS!*'],['e2',.38,'PEHLE *PAAS WALI* TILE'],['e2',.62,'PHIR *DOOR WALI*'],['e2',.78,'CHHAT BHI, *GRAPH HAI!*'],
 ['e3',0,'PAINT APP KI *BAALTI* BHI'],['e3',.5,'*AISE HI* RANG BHARTI HAI'],
 ['g1',0,'*AB TUM*'],['g1',.2,'NAYI CHHAT, *WAHI NIYAM*'],['g1',.58,'KONA CHHUE, TOH *ALAG*'],
 ['g2',0,'*KITNI NAAVEIN* LAGENGI?'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0.01)return;c.save();c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;z=Math.min(z,(480-Math.abs(x))*2/w);c.translate(x,y);c.rotate(rot);c.scale(z,z);c.fillStyle='rgba(11,15,46,.28)';c.fillRect(-w/2+9,-size*.68+11,w,size*1.36);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1));
const pulse=(d:number,l=.4)=>d<0||d>l?0:Math.sin(d/l*Math.PI);
const path=(c:Cx,p:Pt[])=>{c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));};
const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';path(c,p);c.stroke();};
const ol=(c:Cx,f:string|CanvasGradient,w=7)=>{c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const poly=(c:Cx,p:Pt[],f:string,w=7)=>{path(c,p);c.closePath();ol(c,f,w);};
const disc=(c:Cx,x:number,y:number,r:number,f:string,w=7)=>{if(r<=.2)return;c.beginPath();c.arc(x,y,r,0,7);ol(c,f,w);};
const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number,f:string,lw=7)=>{c.beginPath();c.roundRect(x,y,w,h,r);ol(c,f,lw);};
function burst(c:Cx,x:number,y:number,t:number,n=26,cols=INK){if(t<0||t>1.6)return;for(let i=0;i<n;i++){const a=rnd(i,3)*TAU,v=260+rnd(i,4)*520,px=x+Math.cos(a)*v*eo(t/1.2),py=y+Math.sin(a)*v*eo(t/1.2)+330*t*t;c.save();c.globalAlpha=1-cl((t-1)/.6);c.translate(px,py);c.rotate(t*8*(rnd(i,5)-.5));c.fillStyle=cols[i%6];c.fillRect(-13,-9,26,18);c.restore();}}
function splash(c:Cx,x:number,y:number,t:number,s=1){if(t<0||t>.7)return;for(let i=0;i<9;i++){const a=-Math.PI*(.1+.8*i/8),v=(150+rnd(i,8)*110)*s;c.globalAlpha=1-t/.7;c.fillStyle='#D8F1FF';c.beginPath();c.arc(x+Math.cos(a)*v*t*1.7,y+Math.sin(a)*v*t*2.6+620*s*t*t,11*s*(1-t),0,7);c.fill();}for(let k=0;k<2;k++){const r=(t-k*.12)*170*s;if(r>0){c.strokeStyle=W;c.lineWidth=6*s*(1-t/.7);c.beginPath();c.ellipse(x,y+14*s,r,r*.6,0,0,7);c.stroke();}}c.globalAlpha=1;}
// ---------- maths paper: small squares and sums
const SUM=['7x8=56','12+9=21','81/9=9','25-7=18','6x6=36','15+4=19'];
const squares=(c:Cx,x:number,y:number,w:number,h:number,g:number)=>{c.strokeStyle='#A9C8F2';c.lineWidth=Math.max(1.5,g*.08);c.beginPath();for(let a=x+g;a<x+w;a+=g){c.moveTo(a,y);c.lineTo(a,y+h);}for(let a=y+g;a<y+h;a+=g){c.moveTo(x,a);c.lineTo(x+w,a);}c.stroke();};
function boat(c:Cx,x:number,y:number,s:number,rot=0,k=0,num=''){if(s<=.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
  const part=(p:Pt[],f:string)=>{poly(c,p,f,7);c.save();path(c,p);c.closePath();c.clip();squares(c,-80,-80,160,130,13);c.restore();};
  part([[-34,2],[0,-66],[34,2]],'#FFFDF4');c.fillStyle='rgba(30,60,140,.16)';path(c,[[0,-66],[34,2],[0,2]]);c.closePath();c.fill();
  part([[-76,-14],[-40,40],[40,40],[76,-14],[30,4],[-30,4]],'#FFFDF4');
  if(num){disc(c,0,-22,25,YE,5);text(c,num,0,-22,36,I);}else text(c,SUM[k%6],0,23,23,'#2A48C8');
  c.restore();}
// ---------- the terrace
interface Ter{G:string[],x0:number,y0:number,z:number,ponds:Pond[],at:(p:number,d:number)=>number}
const cx=(T:Ter,k:number)=>T.x0+T.z*(k+.5),cy=(T:Ter,r:number)=>T.y0+T.z*(r+.5);
function ground(c:Cx,T:Ter,t:number){
  // sky, low wall with pots
  const top=T.y0-34;c.fillStyle='#8FD8FF';c.fillRect(-1400,-1500,2800,1500+top);for(let i=0;i<4;i++){const x=((i*420+t*30)%1700)-850;c.fillStyle='rgba(255,255,255,.75)';for(const [a,b,r] of[[0,0,46],[50,10,36],[-50,12,34]]){c.beginPath();c.arc(x+a,-880+(i%2)*150+b,r,0,7);c.fill();}}
  // floor
  c.fillStyle='#E9B98A';c.fillRect(-1400,top,2800,2600);const z=T.z,a0=Math.floor((-700-T.x0)/z)-1,a1=Math.ceil((700-T.x0)/z)+1;
  for(let r=0;r<18;r++)for(let k=a0;k<a1;k++){const v=rnd(r*31+k,2);c.fillStyle=(r+k)%2?'#F3CBA0':'#EDBE90';c.fillRect(T.x0+k*z+2.5,T.y0+r*z+2.5,z-5,z-5);if(v>.72){c.fillStyle='rgba(120,70,40,.13)';c.beginPath();c.ellipse(T.x0+k*z+z*.5,T.y0+r*z+z*.55,z*.3,z*.2,v*6,0,7);c.fill();}}
  c.fillStyle='rgba(60,30,60,.22)';c.fillRect(-1400,T.y0,2800,16);
  // everything outside the counted square is a shade darker
  const w=T.G[0].length*z,h=T.G.length*z;c.fillStyle='rgba(110,50,40,.34)';c.fillRect(-1400,T.y0+h,2800,1500);c.fillRect(-1400,top,1400+T.x0,h+34);c.fillRect(T.x0+w,top,1400,h+34);
  c.fillStyle=I;c.fillRect(-1400,top-46,2800,80);c.fillStyle='#FFF6E6';c.fillRect(-1400,top-40,2800,68);c.fillStyle='#E9D6BC';c.fillRect(-1400,top+6,2800,22);
}
const wet=(G:string[],r:number,k:number)=>G[r]?.[k]==='#';
function cellPath(c:Cx|Path2D,T:Ter,r:number,k:number,grow=0){const G=T.G,z=T.z,u=wet(G,r-1,k),d=wet(G,r+1,k),l=wet(G,r,k-1),e=wet(G,r,k+1),R=(a:boolean,b:boolean,g:boolean)=>a||b?0:g?z*.09:z*.34;
  c.roundRect(T.x0+k*z-grow-(l?1:-1),T.y0+r*z-grow-(u?1:-1),z+2*grow+(l?1:-1)+(e?1:-1),z+2*grow+(u?1:-1)+(d?1:-1),[R(u,l,wet(G,r-1,k-1)),R(u,e,wet(G,r-1,k+1)),R(d,e,wet(G,r+1,k+1)),R(d,l,wet(G,r+1,k-1))]);}
const each=(G:string[],f:(r:number,k:number)=>void)=>G.forEach((s,r)=>[...s].forEach((x,k)=>x==='#'&&f(r,k)));
function water(c:Cx,T:Ter,t:number){
  const z=T.z,P=new Path2D();each(T.G,(r,k)=>cellPath(P,T,r,k));
  c.lineJoin='round';c.strokeStyle='#7A3E2C';c.lineWidth=z*.13;c.stroke(P);c.fillStyle='#2C86FF';c.fill(P);
  // colour of the boats: a circle grows out of the side the colour comes from
  T.ponds.forEach((p,i)=>{const seen=new Map(p.cells.map(a=>[a[0]+','+a[1],a[2]]));for(const [r,k,d] of p.cells){const u=(t-T.at(i,d))/.24;if(u<=0)continue;let ox=0,oy=0;if(d)for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]])if(seen.get((r+a)+','+(k+b))===d-1){oy=a*z/2;ox=b*z/2;break;}
    c.save();c.beginPath();cellPath(c,T,r,k);c.clip();c.fillStyle=INK[i%6];c.beginPath();c.arc(cx(T,k)+ox,cy(T,r)+oy,z*1.25*eo(u),0,7);c.fill();c.restore();}});
  c.save();c.clip(P);
  // depth at the upper edge, tiles seen through the water, slow light
  each(T.G,(r,k)=>{if(!wet(T.G,r-1,k)){c.fillStyle='rgba(10,20,90,.28)';c.fillRect(T.x0+k*z-2,T.y0+r*z,z+4,z*.12);}});
  c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=4;c.strokeRect(T.x0,T.y0,0,0);each(T.G,(r,k)=>c.strokeRect(T.x0+k*z,T.y0+r*z,z,z));
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=z*.05;c.lineCap='round';each(T.G,(r,k)=>{const x=cx(T,k)+Math.sin(t*1.7+r+k*2)*z*.12,y=cy(T,r);c.beginPath();c.moveTo(x-z*.2,y-z*.12);c.quadraticCurveTo(x-z*.1,y-z*.2,x,y-z*.12);c.quadraticCurveTo(x+z*.1,y-z*.04,x+z*.2,y-z*.12);c.stroke();});
  c.fillStyle='rgba(255,255,255,.13)';const sx=((t*170)%1900)-950;path(c,[[sx,-1000],[sx+120,-1000],[sx-380,1000],[sx-500,1000]]);c.fill();c.restore();
}
function drips(c:Cx,T:Ter,t:number,n=5){const w:Pt[]=[];each(T.G,(r,k)=>w.push([r,k]));for(let i=0;i<n;i++){const T0=.9,s=t/T0+i/n,j=Math.floor(s),u=(s-j)*T0,[r,k]=w[Math.floor(rnd(j,i+3)*w.length)];const x=cx(T,k),y=cy(T,r)+8;if(u<.12){line(c,[[x,y-260+u*1900],[x,y-200+u*1900]],6,'#E6F6FF');}else splash(c,x,y,(u-.12)*1.05,T.z/190);}}
function cat(c:Cx,x:number,y:number,s:number,t:number){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(34,30);c.quadraticCurveTo(74,30+Math.sin(t*3)*8,66,-8+Math.sin(t*3)*8);c.strokeStyle=I;c.lineWidth=20;c.lineCap='round';c.stroke();c.strokeStyle='#4B4560';c.lineWidth=10;c.stroke();c.beginPath();c.ellipse(4,24,40,30,0,0,7);ol(c,'#4B4560',6);for(const a of[-1,1])poly(c,[[a*30,-20],[a*26,-50],[a*8,-32]],'#4B4560',6);disc(c,0,-10,32,'#4B4560',6);const b=(t%2.3)<.1?.1:1;for(const a of[-1,1]){c.fillStyle='#D8FF6A';c.beginPath();c.ellipse(a*12,-13,8,9*b,0,0,7);c.fill();c.fillStyle=I;c.beginPath();c.ellipse(a*12,-13,3,8*b,0,0,7);c.fill();}c.fillStyle='#FF9AB0';c.beginPath();c.arc(0,-1,4,0,7);c.fill();c.restore();}
// ---------- the two children. Head radius 56
function face(c:Cx,who:'chhotu'|'didi',t:number,mood:'grin'|'sheep'|'angry'){
  const eye=(a:number,r:number,lx:number,ly:number)=>{const b=(t%2.7)<.09?.12:1;c.beginPath();c.ellipse(a*21,-4,r,r*1.12*b,0,0,7);ol(c,W,5);if(b>.5){c.fillStyle=I;c.beginPath();c.arc(a*21+lx,-3+ly,r*.48,0,7);c.fill();}};
  if(who==='chhotu'){c.beginPath();c.moveTo(-92,170);c.quadraticCurveTo(-96,44,0,42);c.quadraticCurveTo(96,44,92,170);c.closePath();ol(c,YE,8);line(c,[[0,66],[0,170]],5,'#C99400');for(const y of[92,130])disc(c,14,y,7,CR,4);
    disc(c,0,-6,78,YE,8);disc(c,0,0,58,SKIN,6);c.fillStyle=HAIR;c.beginPath();c.moveTo(-50,-24);c.quadraticCurveTo(-30,-62,4,-57);c.quadraticCurveTo(46,-52,50,-22);c.quadraticCurveTo(24,-34,10,-26);c.quadraticCurveTo(-10,-36,-20,-24);c.quadraticCurveTo(-34,-34,-50,-24);c.fill();
    const sh=mood==='sheep';eye(-1,15,sh?6:2,sh?-5:3);eye(1,15,sh?6:2,sh?-5:3);for(const a of[-1,1])line(c,sh?[[a*30,-27],[a*12,-33]]:[[a*31,-31],[a*13,-29]],6,HAIR);
    c.fillStyle='rgba(232,70,70,.32)';for(const a of[-1,1]){c.beginPath();c.arc(a*37,17,11,0,7);c.fill();}
    c.beginPath();c.moveTo(-24,18);c.quadraticCurveTo(0,sh?26:22,24,18);c.quadraticCurveTo(18,sh?36:44,0,sh?37:45);c.quadraticCurveTo(-18,sh?36:44,-24,18);ol(c,'#6A1030',5);c.fillStyle=W;c.fillRect(-15,21,12,9);c.fillRect(7,21,9,8);}
  else{for(const a of[-1,1]){const sw=Math.sin(t*9+a)*6;for(let i=0;i<4;i++)disc(c,a*(68+i*4)+sw*i/3,30+i*27,18-i*1.5,HAIR,5);disc(c,a*80+sw,136,12,RED,5);}
    c.beginPath();c.moveTo(-90,170);c.quadraticCurveTo(-92,48,0,46);c.quadraticCurveTo(92,48,90,170);c.closePath();ol(c,'#D6377E',8);line(c,[[-30,52],[0,84],[30,52]],7,CR);
    disc(c,0,-10,67,HAIR,7);disc(c,0,2,57,SKIN,6);c.fillStyle=HAIR;c.beginPath();c.moveTo(-56,0);c.quadraticCurveTo(-50,-60,0,-60);c.quadraticCurveTo(50,-60,56,0);c.quadraticCurveTo(40,-34,0,-46);c.quadraticCurveTo(-40,-34,-56,0);c.fill();
    eye(-1,16,-4,3);eye(1,16,-4,3);for(const a of[-1,1])line(c,[[a*36,-32],[a*8,-17]],8,HAIR);
    c.fillStyle='rgba(232,40,60,.4)';for(const a of[-1,1]){c.beginPath();c.arc(a*38,18,12,0,7);c.fill();}
    const m=13+5*Math.abs(Math.sin(t*15));c.beginPath();c.ellipse(0,30,18,m,0,0,7);ol(c,'#6A1030',5);c.fillStyle=W;c.fillRect(-11,30-m+3,22,6);}
}
const kid=(c:Cx,x:number,y:number,s:number,who:'chhotu'|'didi',t:number,mood:'grin'|'sheep'|'angry',rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);face(c,who,t,mood);c.restore();};
const armTo=(c:Cx,a:Pt,m:Pt,b:Pt,w:number,col:string)=>{for(const [ww,cc] of[[w+14,I],[w,col]] as [number,string][]){c.strokeStyle=cc;c.lineWidth=ww;c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(m[0],m[1],b[0],b[1]);c.stroke();}disc(c,b[0],b[1],w*.62,SKIN,6);};
function copy(c:Cx,x:number,y:number,s:number,rot:number,empty=false){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);if(empty){rr(c,-150,-105,148,210,8,'#2F8F6B');rr(c,2,-105,148,210,8,'#2F8F6B');for(let i=0;i<9;i++)poly(c,[[-10,-96+i*22],[10+rnd(i,1)*20,-90+i*22],[-8,-78+i*22]],W,3);}else{rr(c,-76,-104,160,212,6,W,6);rr(c,-84,-110,160,212,8,'#2F8F6B');rr(c,-66,-86,124,92,5,CR,4);text(c,'DIDI KI',-4,-62,34,I);text(c,'MATHS COPY',-4,-20,24,RED);}c.restore();}
const sky2=(c:Cx,t:number)=>{c.fillStyle='#8FD8FF';c.fillRect(-700,-1000,1400,2000);for(let i=0;i<5;i++){const x=((i*330+t*34)%1700)-850,y=-820+(i*173)%430;c.fillStyle='rgba(255,255,255,.8)';for(const [a,b,r] of[[0,0,58],[62,12,44],[-62,14,42]]){c.beginPath();c.arc(x+a,y+b,r,0,7);c.fill();}}c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=26;['#FF5FA2','#FFC81F','#3FC46B'].forEach((f,i)=>{c.strokeStyle=f;c.globalAlpha=.5;c.beginPath();c.arc(0,260,760-i*28,Math.PI,0);c.stroke();});c.globalAlpha=1;};
export default makeScene2D(function*(view){
  const time=createSignal(0),Y=-655;
  const M:Ter={G:cue.G,x0:-448,y0:-470,z:112,ponds:PO,at:(p,d)=>FI[p][0]+FI[p][1]*d};
  const tB1=cue.b1[0]-.14,tB2=cue.b2[0]-.12,tD=cue.d1[0]-.14,tE1=cue.e1[0]-.14,tE2=cue.e2[0]-.12,tE3=cue.e3[0]-.12,tG=cue.g1[0]-.14;
  const H=(c:Cx,t:number,s:string,a:number,b:number,bg:string,ink:string,sz=128,r=0)=>chip(c,s,0,Y,sz,bg,ink,pop(t,a,b),r);
  // ---------- 1. the dare
  const N:Ter={...M,at:()=>1e9};
  function hook(c:Cx,t:number){
    const z=lerp(1.07,1,eo(t/1.2)),t3=q('a3',.52),sh=t>t3&&t<t3+.35?Math.sin(t*90)*12*(1-(t-t3)/.35):0;c.save();c.translate(sh,-20*(z-1));c.scale(z,z);ground(c,N,t);water(c,N,t);cat(c,cx(M,3),cy(M,4)-6,.92,t);drips(c,N,t+.3,5);c.restore();
    if(t<cue.a2[0]-.05){chip(c,'KITNE TAALAB?',0,-640,178,YE,I,1+.025*Math.sin(t*15),-.02);}
    [0,.38,.7].forEach((f,i)=>{const a=q('a2',f)-.03,b=i<2?q('a2',[.38,.7][i])-.04:cue.a3[0]-.06;const p=pop(t,a,b);if(p>0){c.save();c.translate(0,-640);c.scale(p,p);disc(c,0,0,118,[YE,'#FF8A3C',RED][i],10);c.strokeStyle=W;c.lineWidth=12;c.beginPath();c.arc(0,0,98,-Math.PI/2,-Math.PI/2+TAU*(1-cl((t-a)/(b-a))));c.stroke();text(c,'321'[i],0,-6,165,i===2?CR:I);c.restore();}});
    if(t>=cue.a3[0]-.05&&t<cue.a4[0]-.06){chip(c,'5?',0,-640,210,CR,I,pop(t,cue.a3[0]-.04,t3));if(t>t3){chip(c,'PHANS GAYE!',0,-640,176,RED,CR,pop(t,t3),-.03);}}
    if(t>cue.a4[0]-.06){const a=q('a4',.5),p=io((t-a)/.5),ux=-1150*io((t-a-.22)/.4),e=back((t-cue.a4[0]+.05)/.25);
      H(c,t,'AANKH: DHOKHA',cue.a4[0]-.04,a-.02,CR,I,140,-.015);H(c,t,'KAGAZ KI NAAV: SACH',a,1e9,YE,I,118,.015);
      for(const s of[-1,1]){c.save();c.translate(s*185+ux,-90);c.scale(e,e);disc(c,0,0,165,W,12);const m=Math.sin(t*7)*18;disc(c,-s*42+Math.cos(t*9*s)*34,m+Math.sin(t*9)*30,72,'#6B3F1E',9);c.strokeStyle=CR;c.lineWidth=9;c.beginPath();for(let i=0;i<46;i++){const r=i*1.35,g=i*.33+t*9*s;c.lineTo(-s*42+Math.cos(t*9*s)*34+Math.cos(g)*r,m+Math.sin(t*9)*30+Math.sin(g)*r);}c.stroke();line(c,[[-130,-190+s*16],[130,-190-s*16]],26,HAIR);c.restore();}
      if(p>0){boat(c,lerp(900,40,p),20+Math.sin(t*6)*10,4.3,Math.sin(t*5)*.06,0);}}
  }
  // ---------- 2. page to boat
  function fold(c:Cx,t:number){
    sky2(c,t);const top=170;c.fillStyle=I;c.fillRect(-700,top-7,1400,14);c.fillStyle='#FFF6E6';c.fillRect(-700,top,1400,64);c.fillStyle='#E9B98A';c.fillRect(-700,top+64,1400,900);for(let i=0;i<12;i++){c.fillStyle=i%2?'#F3CBA0':'#EDBE90';c.fillRect(-660+i*112,top+67,108,130);c.fillStyle=i%2?'#EDBE90':'#F3CBA0';c.fillRect(-660+i*112,top+201,108,130);}
    const rip=q('b1',.42),up=eo((t-rip)/.35),f1=q('b1',.54),f2=q('b1',.62),f3=q('b1',.7),jig=Math.abs(Math.sin(t*8))*8,done=t>f3;
    kid(c,-215,-60-jig,2.15,'chhotu',t,'grin',Math.sin(t*3)*.03);
    copy(c,-175,300,1.12,-.08+(t>rip-.12&&t<rip+.1?Math.sin(t*70)*.05:0));
    const px=lerp(-150,255,up),py=lerp(230,-90,up);
    armTo(c,[-90,150],[60,250],[lerp(-70,125,up),lerp(240,30,up)-jig],44,YE);
    if(t>rip-.1&&!done){c.save();c.translate(px,py);c.rotate(lerp(-.1,.06,up)+Math.sin(t*9)*.03);const k=t<f1?0:t<f2?1:2,b=1+.18*pulse(t-[rip,f1,f2][k],.18);c.scale(b,b);
      const P=[[[-125,-165],[125,-165],[125,165],[-125,165]],[[-150,60],[0,-110],[150,60],[125,60],[125,95],[-125,95],[-125,60]],[[-95,70],[0,-105],[95,70]]][k];
      poly(c,P,'#FFFDF4',8);c.save();path(c,P);c.closePath();c.clip();squares(c,-170,-190,340,380,27);if(k===0)SUM.slice(0,5).forEach((s,i)=>text(c,s,-10,-116+i*58,46,'#2A48C8'));else{line(c,[[0,-110],[0,95]],5,'rgba(30,60,140,.4)');text(c,'56',0,30,50,'#2A48C8');}c.restore();
      if(k===0&&up<1)for(let i=0;i<7;i++)line(c,[[-125,-140+i*46],[-140-rnd(i,2)*20,-120+i*46]],6,W);c.restore();}
    if(done){boat(c,240,-60+Math.sin(t*5)*10,2.75*back((t-f3)/.28),Math.sin(t*4)*.07,0);burst(c,240,-60,t-f3,30);}
    H(c,t,'DIDI KI COPY',cue.b1[0]-.1,rip-.03,CR,I,140,-.015);H(c,t,'CHARRR!',rip,f1-.03,RED,CR,170,.03);
    ['MODO','AUR MODO'].forEach((s,i)=>H(c,t,s,[f1,f2][i],[f2,f3][i]-.03,CR,I,140,i?-.02:.02));H(c,t,'NAAV TAIYAAR!',f3,1e9,YE,I,146,-.02);
  }
  // ---------- 3. the count
  const CO:Pt=[M.x0+3*112,M.y0+6*112];
  const KEY=[[0,0,0,1],[tB2,-190,-260,1.5],[cue.b3[0]-.1,-80,-250,1.42],[q('b3',.62),0,0,1],[cue.c1[0]-.1,-60,-250,1.36],[cue.c2[0]-.1,0,0,1],[cue.c3[0]-.12,CO[0]+0,CO[1]+18,1.8],[cue.c5[0]-.38,0,0,1]];
  const cam=(t:number)=>{let [,x,y,z]=KEY[0];for(const [k,a,b,s] of KEY.slice(1)){const p=k===tB2?1:io((t-k)/.42);x=lerp(x,a,p);y=lerp(y,b,p);z=lerp(z,s,p);}return[x,y,z];};
  const boatAt=(i:number,t:number)=>{const p=PO[i].path,u=Math.max(0,Math.min(p.length-1,(t-FI[i][0])/FI[i][1])),k=Math.min(p.length-2,Math.floor(u)),f=u-k;return[lerp(cx(M,p[k][1]),cx(M,p[k+1][1]),f),lerp(cy(M,p[k][0]),cy(M,p[k+1][0]),f),Math.sign(p[k+1][1]-p[k][1])*(u>0&&u<p.length-1?1:0)];};
  function count(c:Cx,t:number){
    const [ax,ay,z]=cam(t);c.save();c.beginPath();c.rect(-700,-1000,1400,2000);c.clip();c.translate(0,z>1?-15*(z-1):0);c.scale(z,z);c.translate(-ax,-ay);ground(c,M,t);water(c,M,t);cat(c,cx(M,3),cy(M,4)-6,.92,t);
    // the way the first boat came
    const wy=q('c1',.5);if(t>wy&&t<cue.c2[0]){const p=PO[0].path.map(([r,k])=>[cx(M,k),cy(M,r)]),n=1+(p.length-1)*io((t-wy)/.7),k=Math.floor(n),s=p.slice(0,Math.max(1,k));if(k<p.length)s.push([lerp(p[k-1][0],p[k][0],n-k),lerp(p[k-1][1],p[k][1],n-k)]);c.setLineDash([4,26]);line(c,s,15,W);c.setLineDash([]);}
    // frame that looks at one tile after the other
    let s=SCAN[0];for(const x of SCAN)if(t>=x[0])s=x;const e=back((t-s[0])/.12),fx=cx(M,s[2]),fy=cy(M,s[1]);
    if(t<cue.c5[0]+.1){c.save();c.translate(fx,fy);c.scale(lerp(1.15,1,e),lerp(1.15,1,e));c.lineJoin='round';c.strokeStyle=I;c.lineWidth=21;c.strokeRect(-56,-56,112,112);c.strokeStyle=YE;c.lineWidth=11;c.strokeRect(-56,-56,112,112);c.restore();}
    // boats
    PO.forEach((_,i)=>{const d=DR[i];if(t<d-.2)return;const f=cl((t-d+.2)/.2);let [x,y,dir]=boatAt(i,t);if(i===3){const b0=q('c3',.5);if(t>b0&&t<cue.c4[1]){const b=t<q('c3',.98)?Math.pow(Math.abs(Math.sin((t-b0)*6.5)),2):0;x+=12+b*20;y+=10+b*22;}}
      const n=t>cue.c5[0]+.12+i*.09;boat(c,x,lerp(y-420,y-8,f*f)+Math.sin(t*4+i*2)*4,.66*(1+.35*pulse(t-cue.c5[0]-.12-i*.09)),dir*.1+Math.sin(t*3+i)*.07,i,n?''+(i+1):'');splash(c,cx(M,PO[i].start[1]),cy(M,PO[i].start[0]),t-d,.75);});
    // the corner
    const kn=q('c3',.58);if(t>kn&&t<cue.c4[1]){const p=pop(t,kn);c.save();c.translate(CO[0],CO[1]);c.strokeStyle=RED;c.lineWidth=9;c.beginPath();c.arc(0,0,27*p*(1+.12*Math.sin(t*11)),0,7);c.stroke();c.restore();}
    if(t>q('c3',.19)&&t<q('c3',.38)){c.setLineDash([22,18]);c.lineDashOffset=-t*60;c.strokeStyle=W;c.lineWidth=9;c.save();c.translate(CO[0],CO[1]);c.rotate(Math.PI/4);c.beginPath();c.ellipse(0,0,205,130,0,0,7);c.stroke();c.restore();c.setLineDash([]);}
    c.restore();
    // band under the headings while the camera is close
    const bd=cl((z-1.05)/.2);if(bd>0){c.fillStyle='#8FD8FF';c.fillRect(-700,-1000,1400,lerp(0,455,bd));c.fillStyle=t>cue.c3[0]-.12?I:'#8FD8FF';c.fillRect(-700,-1000+lerp(0,455,bd),1400,8);}
    const n=DR.filter(d=>t>=d).length;if(t<cue.c5[0]+.1){chip(c,'NAAV: '+n,385,-497,60,I,n?INK[Math.max(0,n-1)]:CR,1+.3*pulse(t-(DR[n-1]??-9)));}
    H(c,t,'SOOKHI? AAGE',tB2+.1,q('b2',.44),CR,I,140,-.015);H(c,t,'PAANI MILA!',q('b2',.46),DR[0]-.04,'#2C86FF',CR,146,.015);H(c,t,'NAAV CHHODO!',DR[0]-.02,cue.b3[0]-.06,YE,I,146,-.015);
    H(c,t,'RANG PHAILAO!',cue.b3[0],q('b3',.61),INK[0],I,146,.015);H(c,t,'1 TAALAB = 1 NAAV',q('b3',.63),cue.c1[0]-.08,YE,I,128,-.012);
    H(c,t,'PHIR PAANI?',cue.c1[0]+.02,q('c1',.29),CR,I,150,-.015);H(c,t,'PEHLE SE RANGA!',q('c1',.31),q('c1',.82),INK[0],I,134,.012);H(c,t,'CHHODO!',q('c1',.84),cue.c2[0]-.05,CR,I,156,-.02);
    H(c,t,'BINA RANG KA?',cue.c2[0],q('c2',.36),'#2C86FF',CR,140,.012);H(c,t,'NAYA TAALAB!',q('c2',.38),q('c2',.6),YE,I,150,-.015);H(c,t,'NAYA PANNA, NAYI NAAV',q('c2',.62),cue.c3[0]-.08,CR,I,112);
    H(c,t,'YE EK HAI?',cue.c3[0]+.02,q('c3',.4),CR,I,156,-.015);H(c,t,'BAS KONA MILA HAI',q('c3',.42),q('c3',.79),YE,I,122);H(c,t,'ATAK GAYI!',q('c3',.8),cue.c4[0]-.05,RED,CR,140,-.015);
    H(c,t,'ALAG TAALAB!',cue.c4[0],q('c4',.54),INK[4],CR,150,-.015);
    if(t>q('c4',.55)&&t<cue.c5[0]-.06){const p=pop(t,q('c4',.55),cue.c5[0]-.06);chip(c,'5',-130,Y,190,CR,I,p);const u=eo((t-q('c4',.62))/.15);if(u>0)line(c,[[-215,Y+75],[-215+170*u,Y+75-150*u]],22,RED);chip(c,'2 THE!',165,Y,130,INK[4],CR,p,.03);}
    H(c,t,'6 NAAV = 6 TAALAB',cue.c5[0],1e9,YE,I,128,-.012);if(t>q('c5',.45))burst(c,0,-60,t-q('c5',.45),44);
  }
  // ---------- 4. the copy
  function didi(c:Cx,t:number){
    const pn=io((t-cue.d2[0]+.12)/.35);sky2(c,t);c.save();c.translate(-1080*pn,0);
    c.fillStyle='#E9B98A';c.fillRect(-700,250,2600,900);c.fillStyle=I;c.fillRect(-700,244,2600,12);
    const st=Math.abs(Math.sin(t*9))*14,inn=eo((t-tD)/.3);
    kid(c,-60+(1-inn)*700,-110-st,2.9,'didi',t,'angry',Math.sin(t*20)*.012);armTo(c,[150+(1-inn)*700,260],[330,250],[285+(1-inn)*700,110-st],54,'#D6377E');copy(c,215+(1-inn)*700,75-st,1.25,.12+Math.sin(t*16)*.05,true);
    for(let i=0;i<5;i++){const u=(t*1.1+i/5)%1;c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(-60+(i%2?1:-1)*(160+i*20),-330-u*120,26*(1-u),0,7);c.fill();}
    // Chhotu and the six boats
    kid(c,1080-190,-130+Math.sin(t*5)*5,2.4,'chhotu',t,'sheep',-.05);armTo(c,[1080-60,190],[1080+70,120],[1080+40,250+Math.sin(t*12)*12],48,YE);
    c.fillStyle='#2C86FF';c.fillRect(541,330,1200,700);c.fillStyle='#7A3E2C';c.fillRect(541,316,1200,16);for(let j=0;j<4;j++)for(let i=0;i<8;i++){const x=560+i*150+Math.sin(t*2+j)*20,y=370+j*50;line(c,[[x,y],[x+50,y]],7,'rgba(255,255,255,.45)');}
    c.beginPath();c.rect(541,-1000,1400,2000);c.clip();for(let i=0;i<6;i++){const u=((t*.09+i/6)%1),x=1080-600+u*1200,b=i%2;boat(c,x,(b?395:328)+Math.sin(t*4+i)*8,b?1.35:1.1,Math.sin(t*3+i)*.09,i);}
    c.restore();
    H(c,t,'MERI COPY?!',cue.d1[0]-.05,cue.d2[0]-.1,RED,CR,166,-.025);H(c,t,'HOMEWORK...',cue.d2[0],q('d2',.54),CR,I,150,.015);H(c,t,'TAIR RAHA HAI!',q('d2',.55),1e9,YE,I,146,-.02);
  }
  // ---------- 5. the name
  function name(c:Cx,t:number){
    c.fillStyle='#FFFDF4';c.fillRect(-700,-1000,1400,2000);squares(c,-700,-1000,1400,2000,54);line(c,[[-430,-1000],[-430,1000]],6,'#FF9AA8');
    const k=q('e1',.5);text(c,'SAWAAL 1.',-410,-690,92,'#2A48C8','left');line(c,[[-410,-630],[-410+330*eo((t-tE1-.1)/.4),-630]],8,'#2A48C8');
    if(t<k+.3)['11010','01001','00110'].forEach((l,a)=>[...l].forEach((x,b)=>{const p=pop(t,tE1+.25+(a*5+b)*.055,k+.12);if(p){c.save();c.translate(-300+b*150,-370+a*165);c.scale(p,p);if(x==='1'){c.beginPath();c.roundRect(-66,-70,132,140,24);c.fillStyle='rgba(44,134,255,.25)';c.fill();}text(c,x,0,0,130,x==='1'?'#2A48C8':'#9AA3B8');c.restore();}}));
    chip(c,'NUMBER OF',-20,-315,190,YE,I,pop(t,k),-.03);chip(c,'ISLANDS',20,-55,250,INK[0],I,pop(t,k+.18),.02);
    const st=cue.e1[0]+.35,p=t>st?lerp(2.2,1,back((t-st)/.2)):0;if(p){c.save();c.translate(215,-575);c.rotate(.1);c.scale(p,p);c.strokeStyle=RED;c.lineWidth=12;c.strokeRect(-235,-72,470,144);text(c,'INTERVIEW',0,-4,108,RED);c.restore();}
    for(let i=0;i<4;i++)boat(c,-330+i*220,266+Math.sin(t*4+i)*5,1.3*pop(t,tE1+.2+i*.08),Math.sin(t*3+i)*.09,i+1);
    c.fillStyle='#2C86FF';c.fillRect(-700,322,1400,700);for(let i=0;i<9;i++)line(c,[[-560+i*140+Math.sin(t*2)*20,376],[-500+i*140+Math.sin(t*2)*20,376]],7,'rgba(255,255,255,.5)');
  }
  // ---------- 6. BFS, then the graph
  const w0=q('e2',.05),ws=(q('e2',.72)-w0)/9,gr=q('e2',.8);
  const B:Ter={...M,at:(p,d)=>p?-9:w0+ws*d};
  function graph(c:Cx,t:number){
    const zz=lerp(1.3,1,io((t-q('e2',.7))/.4));c.save();c.translate(0,0);c.scale(zz,zz);c.translate(lerp(0,60,(zz-1)/.3),lerp(0,215,(zz-1)/.3));ground(c,M,t);water(c,M,t<w0?t:t);
    if(t<w0+9*ws+1){c.save();const P=new Path2D();PO[0].cells.forEach(([r,k])=>cellPath(P,M,r,k));c.fillStyle='#2C86FF';c.fill(P);c.restore();const b:Ter={...B,ponds:[PO[0]]};
      PO[0].cells.forEach(([r,k,d])=>{const u=(t-b.at(0,d))/.2;if(u<=0)return;c.save();c.beginPath();cellPath(c,M,r,k);c.clip();c.globalAlpha=1;c.fillStyle=INK[0];c.beginPath();c.arc(cx(M,k),cy(M,r),160*eo(u),0,7);c.fill();c.restore();});}
    const g=io((t-gr+.12)/.25);if(g>0){c.fillStyle=`rgba(11,15,46,${.8*g})`;c.fillRect(-700,M.y0-4,1400,1500);}
    if(g<1)PO[0].cells.forEach(([r,k,d])=>{const p=pop(t,B.at(0,d)+.03)*(1-g);if(p<=.01)return;disc(c,cx(M,k),cy(M,r),36*p*(1+.2*pulse(t-B.at(0,d))),CR,6);if(p>.5)text(c,''+d,cx(M,k),cy(M,r),50*p,I);});
    if(g>0)PO.forEach((p,i)=>{const s=new Set(p.cells.map(a=>a[0]+','+a[1])),l=io((t-gr-.08)/.3);p.cells.forEach(([r,k])=>{for(const [a,b] of[[1,0],[0,1]])if(s.has((r+a)+','+(k+b)))line(c,[[cx(M,k),cy(M,r)],[lerp(cx(M,k),cx(M,k+b),l),lerp(cy(M,r),cy(M,r+a),l)]],17,CR);});p.cells.forEach(([r,k])=>disc(c,cx(M,k),cy(M,r),29*back((t-gr+.1)/.25)*(1+.07*Math.sin(t*9+r+k)),INK[i],7));});
    c.restore();
    if(g<1){const bd=cl((zz-1.02)/.1);c.fillStyle='#8FD8FF';c.fillRect(-700,-1000,1400,455*bd);}
    H(c,t,'WAHI BFS!',tE2+.1,q('e2',.37),YE,I,170,-.02);H(c,t,'PEHLE PAAS WALI',q('e2',.38),q('e2',.61),CR,I,132,.012);H(c,t,'PHIR DOOR WALI',q('e2',.62),gr-.1,INK[0],I,136,-.012);H(c,t,'CHHAT = GRAPH',gr-.06,1e9,YE,I,150,-.015);
  }
  // ---------- 7. the bucket
  function paint(c:Cx,t:number){
    c.fillStyle=INK[2];c.fillRect(-700,-1000,1400,2000);for(let i=0;i<10;i++)for(let j=0;j<15;j++){c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.arc(-585+i*130+(j%2)*65,-900+j*130,16,0,7);c.fill();}
    const e=back((t-tE3-.05)/.3);c.save();c.scale(e,e);rr(c,-455,-520,910,930,22,CR,10);c.fillStyle=I;c.fillRect(-450,-515,900,72);['#FF5F57','#FFBD2E','#28C840'].forEach((f,i)=>disc(c,-410+i*46,-479,14,f,0.01));text(c,'PAINT',0,-481,46,CR);c.fillStyle=W;c.fillRect(-440,-432,880,740);INK.forEach((f,i)=>rr(c,-405+i*140,328,110,60,10,f,6));
    // kite: four fields, the bucket fills them one after the other
    const K=[[0,-380],[235,-120],[0,230],[-235,-120]],o=[0,-120],F=[[K[0],K[1],o],[K[3],K[0],o],[K[1],K[2],o],[K[2],K[3],o]],T0=[.2,.45,.62,.79].map(f=>q('e3',f)),S=[[80,-205],[-80,-205],[85,0],[-85,0]];
    F.forEach((p,i)=>{const u=(t-T0[i])/.4;if(u<=0)return;c.save();path(c,p);c.closePath();c.clip();c.fillStyle=INK[[0,1,3,4][i]];c.beginPath();c.arc(S[i][0],S[i][1],420*eo(u),0,7);c.fill();c.restore();});
    F.forEach(p=>{path(c,p);c.closePath();c.strokeStyle=I;c.lineWidth=13;c.lineJoin='round';c.stroke();});c.strokeStyle=I;c.lineWidth=8;c.beginPath();c.moveTo(0,230);c.bezierCurveTo(60,260,-60,280,10+Math.sin(t*5)*20,302);c.stroke();
    let bi=0;T0.forEach((x,i)=>{if(t>x-.18)bi=i;});const a=S[Math.max(0,bi-1)],b=S[bi],p=bi?io((t-T0[bi]+.18)/.16):io((t-tE3-.2)/.3),bx=bi?lerp(a[0],b[0],p):lerp(420,b[0],p),by=bi?lerp(a[1],b[1],p):lerp(100,b[1],p),col=INK[[0,1,3,4][bi]],tip=.5+.35*pulse(t-T0[bi]+.05,.3);
    c.save();c.translate(bx+62,by-52);c.rotate(-tip);c.beginPath();c.arc(0,-30,48,Math.PI,0);c.strokeStyle=I;c.lineWidth=9;c.stroke();poly(c,[[-56,-36],[56,-36],[42,52],[-42,52]],'#C9D3E6',8);c.beginPath();c.ellipse(0,-36,56,17,0,0,7);ol(c,col,8);c.restore();const dq=pulse(t-T0[bi]+.1,.35);if(dq>0){c.beginPath();c.ellipse(b[0],b[1]-10,11,24*dq,0,0,7);ol(c,col,6);}
    c.restore();
    H(c,t,'PAINT KI BAALTI',cue.e3[0]-.02,q('e3',.49),YE,I,134,-.015);H(c,t,'WAHI TRICK!',q('e3',.5),1e9,INK[0],I,160,.02);
  }
  // ---------- 8. quiz
  const Z:Ter={G:cue.Q,x0:-400,y0:-440,z:160,ponds:QP,at:()=>1e9};
  function quiz(c:Cx,t:number){
    const k=cue.g2[0],kn=q('g1',.58);c.save();ground(c,Z,t);water(c,Z,t);drips(c,Z,t,4);
    if(t>kn){const p=pop(t,kn);for(const [x,y] of[[2,2],[3,2],[2,3],[3,3]]){c.strokeStyle=RED;c.lineWidth=9;c.beginPath();c.arc(Z.x0+x*160,Z.y0+y*160,34*p*(1+.12*Math.sin(t*8+x)),0,7);c.stroke();}}
    c.restore();
    boat(c,lerp(-700,700,cl((t-tG-.1)/2.2)),-505,.9,Math.sin(t*5)*.08,2);
    H(c,t,'AB TUM GINO',tG+.08,kn-.03,YE,I,156,-.02);H(c,t,'KONA CHHUE = ALAG',kn,k-.03,RED,CR,124,.01);
    if(t>k)chip(c,'KITNI NAAVEIN?',0,Y-28,148,YE,I,pop(t,k)*(1+.02*Math.sin(t*8)),-.012);chip(c,'KONA CHHUE = ALAG',0,-512,58,I,CR,pop(t,k+.12));
    chip(c,'NUMBER COMMENT KARO',0,420,60,RED,CR,pop(t,k+.5));
  }
  view.add(<Draw fn={c=>{const t=time();
    const SC:[number,(c:Cx,t:number)=>void,number][]=[[0,hook,0],[tB1,fold,1],[tB2,count,0],[tD,didi,1],[tE1,name,2],[tE2,graph,0],[tE3,paint,1],[tG,quiz,2]];
    SC.forEach(([a,f,k],i)=>{const e=i+1<SC.length?SC[i+1][0]+.34:1e9;if(t<a||t>e)return;if(!i){f(c,t);return;}const p=eo((t-a)/.3);c.save();c.beginPath();if(k===0)c.arc(0,-60,1300*p,0,7);else if(k===1)c.rect(540-1080*p,-960,1080*p,1920);else c.rect(-540,960-1920*p,1080,1920*p);c.clip();f(c,t);c.restore();});
  }}/>);
  yield* all(time(END,END,linear),captions(view,CAP,cue,END,532)());
});
