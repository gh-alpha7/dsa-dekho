import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end,DIST:Record<string,number>=cue.dist,PAR:Record<string,string>=cue.par,POP:Record<string,number>=cue.pop,UP:number[][]=cue.up;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;type Pt=number[];
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,GREEN='#58D66B',I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,WOOD='#A9632F';
const CAP:Cap[]=[
 ['a1',0,'POORE SHEHAR KO'],['a1',.3,'*STATION* SE PAKDO'],['a1',.62,'AUR *UTHA DO!*'],
 ['a2',0,'GHAR KA *SABSE TEZ* RASTA'],['a2',.38,'KHUD *TAN KE* DIKHEGA!'],['a2',.77,'*NAHI MAANTE?*'],
 ['b1',0,'HAR CHOWK, EK *MOTI*'],['b1',.33,'HAR SADAK, EK *DHAAGA*'],['b1',.64,'JITNE MINUTE, *UTNA LAMBA*'],
 ['b2',0,'MAMAJI: *MAP CHHODO!*'],['b2',.36,'*MALL* SE CHALO'],['b2',.55,'BAS *EK MOD*'],['b2',.76,'*17 MINUTE!*'],
 ['b3',0,'ACHHA MAMAJI?'],['b3',.36,'TOH *STATION* UTHAO'],['b3',.72,'DHEERE DHEERE...'],
 ['c1',0,'PEHLE *CHAI WALA* UTHA!'],['c1',.42,'YAANI WAHI *SABSE PAAS*'],['c1',.78,'*2 MINUTE*'],
 ['c2',0,'PHIR *BANK, 5*'],['c2',.3,'*SCHOOL, 7*'],['c2',.54,'*PARK, 8*'],['c2',.78,'*MALL, 9*'],
 ['c3',0,'AUR *GHAR?*'],['c3',.24,'*11 PE UTH GAYA!*'],['c3',.55,'MAMAJI SE *6 MINUTE PEHLE!*'],
 ['d1',0,'MALL SE GHAR WALA'],['d1',.27,'DHAAGA *DHEELA* HAI'],['d1',.52,'JO *TANA* HAI'],['d1',.7,'WAHI *SABSE TEZ RASTA*'],
 ['d2',0,'*MOD 3*, PHIR BHI TIME KAM!'],
 ['e1',0,'ISE KEHTE HAIN *DIJKSTRA*'],['e1',.29,'JO SABSE PAAS'],['e1',.43,'WO *PEHLE PAKKA*'],['e1',.62,'PHIR WAHAN SE'],['e1',.75,'*AAGE KE TIME* DEKHO'],
 ['g1',0,'AB *TUM* BATAO'],['g1',.42,'NAYA SHEHAR, *A* SE UTHAYA'],
 ['g2',0,'*D* KITNE MINUTE PE UTHEGA?'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0,edge=0)=>{if(z<=0.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;if(edge){c.fillStyle=I;c.fillRect(-w/2-edge,-size*.68-edge,w+2*edge,size*1.36+2*edge);}c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1));
const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
const ol=(c:Cx,f:string,w=8)=>{c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const HUE:Record<string,string>={STATION:'#FF8FD0',CHAI:'#FFB347',BANK:'#6CCBFF',SCHOOL:'#B99BFF',PARK:GREEN,MALL:'#4FE0C8',GHAR:OR};
// a bead with a small building in it, radius r
function bead(c:Cx,n:string,x:number,y:number,r:number,rot=0,o:{dim?:boolean,hot?:boolean}={}){if(r<2)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(r/60,r/60);
  if(o.hot){c.beginPath();c.arc(0,0,76,0,TAU);c.fillStyle=YE;c.fill();}
  c.beginPath();c.arc(0,0,60,0,TAU);ol(c,o.dim?'#B9B4C9':HUE[n]??CR,11);
  const R=(a:number,b:number,w:number,h:number,f:string)=>{c.beginPath();c.rect(a,b,w,h);ol(c,f,6);};
  if(n==='STATION'){c.beginPath();c.roundRect(-30,-36,60,60,14);ol(c,CR,7);c.fillStyle=I;c.fillRect(-20,-25,17,20);c.fillRect(3,-25,17,20);c.beginPath();c.arc(-15,9,6,0,TAU);c.arc(15,9,6,0,TAU);c.fill();line(c,[[-16,26],[-28,42]],7,I);line(c,[[16,26],[28,42]],7,I);line(c,[[-20,34],[20,34]],6,I);}
  else if(n==='CHAI'){c.beginPath();c.arc(24,4,13,-1.5,1.6);c.lineWidth=8;c.strokeStyle=I;c.stroke();c.beginPath();c.moveTo(-26,-14);c.lineTo(24,-14);c.lineTo(17,32);c.lineTo(-19,32);c.closePath();ol(c,CR,7);c.fillStyle='#A85A24';c.fillRect(-19,-3,37,12);line(c,[[-12,-25],[-7,-33],[-12,-41]],6,I);line(c,[[8,-25],[13,-33],[8,-41]],6,I);}
  else if(n==='BANK'){for(const k of[-22,0,22])R(k-6,-10,12,34,CR);R(-34,24,68,11,CR);c.beginPath();c.moveTo(-38,-10);c.lineTo(0,-38);c.lineTo(38,-10);c.closePath();ol(c,YE,7);}
  else if(n==='SCHOOL'){R(-36,-6,72,36,CR);R(-14,-24,28,54,YE);line(c,[[0,-24],[0,-46]],6,I);c.fillStyle=OR;c.beginPath();c.moveTo(2,-47);c.lineTo(23,-40);c.lineTo(2,-32);c.fill();c.fillStyle=I;c.fillRect(-7,10,14,20);c.fillRect(-29,5,9,11);c.fillRect(20,5,9,11);}
  else if(n==='PARK'){R(-6,4,12,34,WOOD);c.beginPath();c.arc(0,-14,28,0,TAU);ol(c,'#1F9E48',7);c.fillStyle='#8BF09B';c.beginPath();c.arc(-9,-22,8,0,TAU);c.fill();}
  else if(n==='MALL'){R(-28,-34,56,70,CR);c.fillStyle=I;for(let i=0;i<3;i++)for(let j=0;j<2;j++)c.fillRect(-19+i*14,-24+j*18,9,11);c.fillStyle=OR;c.fillRect(-10,14,20,22);}
  else if(n==='GHAR'){R(-26,-6,52,40,CR);c.beginPath();c.moveTo(-40,-4);c.lineTo(0,-40);c.lineTo(40,-4);c.closePath();ol(c,YE,7);c.fillStyle=I;c.fillRect(-8,10,16,24);}
  else text(c,n,0,0,84,I);
  c.restore();}
// thread of fixed length L between a and b. g = 0: lies wavy on the map, 1: hangs down in an arc. floor = table
const N=52;
function thread(a:Pt,b:Pt,L:number,g:number,sw=0,floor=1e9,wn=0):Pt[]{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,W=wn||Math.max(2,Math.round(L/170));
  const mk=(A:number)=>{const P:Pt[]=[];for(let i=0;i<=N;i++){const s=i/N,wv=Math.sin(s*Math.PI*W)*A*(1-g)*Math.sin(s*Math.PI),h=4*s*(1-s)*A*g;P.push([a[0]+dx*s+nx*wv+h*Math.sin(sw),Math.min(a[1]+dy*s+ny*wv+h*Math.cos(sw),floor)]);}return P;};
  if(d>=L-1)return mk(0);let lo=0,hi=L;for(let k=0;k<14;k++){const m=(lo+hi)/2,P=mk(m);let l=0;for(let i=1;i<P.length;i++)l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(l<L)lo=m;else hi=m;}return mk(lo);}
const part=(p:Pt[],u:number)=>{const n=Math.max(1,Math.floor(cl(u)*(p.length-1)+.001));return p.slice(0,n+1);};
const cord=(c:Cx,p:Pt[],w:number,col:string,edge=I)=>{line(c,p,w+10,edge);line(c,p,w,col);};
// hand from above, pinching at x,y
function hand(c:Cx,x:number,y:number,s=1,sleeve=OR){c.save();c.translate(x,y);c.scale(s,s);const sk='#E9A877';
  c.beginPath();c.roundRect(-58,-1700,130,1500,20);ol(c,sleeve,14);c.fillStyle=YE;c.fillRect(-51,-250,116,30);
  c.beginPath();c.roundRect(-42,-215,98,90,20);ol(c,sk,12);
  for(const k of[2,1,0]){c.beginPath();c.moveTo(20+k*17,-160);c.quadraticCurveTo(96+k*10,-120,60+k*18,-44+k*-22);c.lineWidth=48;c.lineCap='round';c.strokeStyle=I;c.stroke();c.lineWidth=30;c.strokeStyle=sk;c.stroke();}
  c.beginPath();c.roundRect(-62,-190,130,96,40);ol(c,sk,12);
  for(const [w,k] of [[50,I],[31,sk]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-34,-130);c.quadraticCurveTo(-62,-70,-16,-14);c.stroke();c.beginPath();c.moveTo(36,-130);c.quadraticCurveTo(70,-70,18,-14);c.stroke();}
  c.fillStyle=sk;c.fillRect(-44,-160,90,40);c.restore();}
// Mamaji: round face, black glasses, proud moustache. About 330 wide at scale 1
function mamaji(c:Cx,x:number,y:number,s:number,t:number,mood:'proud'|'sad'|'hm',talk=false){if(s<=.02)return;c.save();c.translate(x,y);c.scale(s,s);c.rotate(Math.sin(t*4)*.03);const sk='#D3925E';
  c.beginPath();c.moveTo(-190,320);c.quadraticCurveTo(-180,170,-60,160);c.lineTo(60,160);c.quadraticCurveTo(180,170,190,320);c.closePath();ol(c,'#FFFFFF',14);c.fillStyle=COL.blue;for(let i=-2;i<3;i++)c.fillRect(i*60-6,190+Math.abs(i)*14,12,130);
  for(const k of[-1,1]){c.beginPath();c.arc(k*150,10,28,0,TAU);ol(c,sk,12);}
  c.beginPath();c.ellipse(0,0,150,165,0,0,TAU);ol(c,sk,14);
  c.beginPath();c.moveTo(-150,-36);c.quadraticCurveTo(-150,-172,0,-176);c.quadraticCurveTo(150,-172,150,-36);c.quadraticCurveTo(110,-112,20,-104);c.quadraticCurveTo(-70,-100,-150,-36);c.fillStyle='#2A2350';c.fill();
  const up=mood==='sad'?26:0,low=mood==='sad'?16:0;
  for(const k of[-1,1]){if(mood==='sad'){c.fillStyle='#FFF';c.beginPath();c.arc(k*58,-18,25,0,TAU);c.fill();c.fillStyle=I;c.beginPath();c.arc(k*58,-10,12,0,TAU);c.fill();line(c,[[k*30,-66],[k*96,-46]],12,I);}
    else line(c,[[k*28,-66-(mood==='hm'&&k>0?20:0)],[k*96,-74-(mood==='hm'&&k>0?22:0)]],13,I);
    c.beginPath();c.roundRect(k*62-50,-52-up*2.7,100,68,24);ol(c,I,4);c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.moveTo(k*62-26,-44-up*2.7);c.lineTo(k*62-6,-44-up*2.7);c.lineTo(k*62-26,-8-up*2.7);c.fill();}
  line(c,[[-14,-34-up*2.7],[14,-34-up*2.7]],9,I);
  c.fillStyle='#B9743F';c.beginPath();c.ellipse(0,38,24,17,0,0,TAU);c.fill();
  c.fillStyle='#2A2350';for(const k of[-1,1]){c.beginPath();c.moveTo(0,56);c.quadraticCurveTo(k*50,44,k*(mood==='sad'?92:104),(mood==='sad'?112:34));c.quadraticCurveTo(k*66,96,0,82);c.fill();}
  if(talk){c.fillStyle=I;c.beginPath();c.ellipse(0,106,28,8+11*Math.abs(Math.sin(t*15)),0,0,TAU);c.fill();}else{c.strokeStyle=I;c.lineWidth=9;c.lineCap='round';c.beginPath();if(mood==='sad')c.arc(0,132,24,Math.PI*1.2,Math.PI*1.8);else c.arc(0,88,28,.4,Math.PI-.4);c.stroke();}
  c.restore();}
// his scooter, wheels on 0,0
function scooter(c:Cx,x:number,y:number,s:number,t:number,rot=0,dir=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(s*dir,s);for(const k of[-42,44]){c.beginPath();c.arc(k,-20,19,0,TAU);ol(c,CR,10);line(c,[[k,-20],[k+Math.cos(t*20)*12,-20+Math.sin(t*20)*12]],5,I);}
  c.beginPath();c.moveTo(-66,-34);c.quadraticCurveTo(-64,-82,-14,-80);c.lineTo(-6,-40);c.lineTo(24,-40);c.lineTo(38,-104);c.lineTo(56,-100);c.lineTo(50,-28);c.lineTo(-20,-24);c.closePath();ol(c,YE,9);line(c,[[28,-116],[54,-106]],10,I);
  c.beginPath();c.moveTo(-34,-84);c.quadraticCurveTo(-34,-150,0,-146);c.lineTo(8,-84);c.closePath();ol(c,'#FFFFFF',8);line(c,[[-6,-130],[34,-112]],12,I);
  c.beginPath();c.arc(-8,-176,31,0,TAU);ol(c,'#D3925E',8);c.beginPath();c.arc(-8,-182,33,Math.PI,0);c.closePath();ol(c,OR,8);c.fillStyle=I;c.fillRect(2,-180,22,12);c.fillStyle='#2A2350';c.fillRect(2,-162,22,8);c.restore();}

// ---- the city
const ROAD:[string,string,number][]=[['STATION','CHAI',2],['STATION','MALL',9],['CHAI','BANK',3],['CHAI','PARK',6],['BANK','SCHOOL',2],['BANK','MALL',6],['SCHOOL','GHAR',4],['PARK','GHAR',7],['MALL','GHAR',8]];
const KN=['STATION','CHAI','BANK','SCHOOL','PARK','MALL','GHAR'];
const MAP:Record<string,Pt>={STATION:[-297,-356],CHAI:[-225,-212],BANK:[-36,-50],SCHOOL:[18,112],GHAR:[207,355],MALL:[324,-275],PARK:[-312,185]},MU=85.5;
const TX:Record<string,number>={PARK:-420,SCHOOL:-280,CHAI:-140,STATION:0,BANK:125,GHAR:240,MALL:425};
const HX:Record<string,number>={STATION:0,CHAI:-30,BANK:50,SCHOOL:-20,PARK:-330,MALL:365,GHAR:40};
const WV=(a:string,b:string)=>a==='CHAI'&&b==='PARK'?-2:0;
const TIGHT=['STATION','CHAI','BANK','SCHOOL','GHAR'];
const isPar=(a:string,b:string)=>PAR[b]===a||PAR[a]===b,onPath=(a:string,b:string)=>TIGHT.includes(a)&&TIGHT.includes(b)&&isPar(a,b);
const TY=340,U=72;
const high=(t:number)=>{if(t<=UP[0][0])return 0;for(let i=1;i<UP.length;i++)if(t<UP[i][0])return lerp(UP[i-1][1],UP[i][1],(t-UP[i-1][0])/(UP[i][0]-UP[i-1][0]));return UP[UP.length-1][1];};
// where every bead is when the hand is H minutes high: on the table, or its own distance below the hand
const lifted=(H:number,t:number)=>{const P:Record<string,Pt>={};for(const n of KN){const d=DIST[n],k=n==='STATION'?1:io((H-d+1.6)/1.6),y=Math.min(TY,TY-(H-d)*U),off=cl((H-d)/1.5);P[n]=[lerp(TX[n],HX[n],k)+Math.sin(t*2.2-d*.35)*off*d*1.6,y];}return P;};
const tag=(c:Cx,n:string,s:string,x:number,y:number,side:number,z:number,bg:string,ink=I)=>{if(z<=0)return;c.font='46px Anton';const w=c.measureText(s).width+28;chip(c,s,x+side*(62+w/2),y,46,bg,ink,z,0,5);};
const SIDE:Record<string,number>={STATION:-1,CHAI:-1,BANK:-1,SCHOOL:-1,PARK:0,MALL:0,GHAR:1};

export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(YE);
  const tA2=cue.a2[0]-.05,tB=cue.b1[0]-.1,tB2=cue.b2[0]-.05,tB3=cue.b3[0]-.08,tD=cue.d1[0]-.05,tD2=cue.d2[0]-.08,tE=cue.e1[0]-.1,tG=cue.g1[0]-.12;
  const rays=(c:Cx,t:number,x:number,y:number,col:string)=>{c.save();c.translate(x,y);c.fillStyle=col;for(let i=0;i<14;i++){c.rotate(TAU/14);c.save();c.rotate(t*.1);c.beginPath();c.moveTo(0,0);c.lineTo(1900,-150);c.lineTo(1900,150);c.fill();c.restore();}c.restore();};
  function hook(c:Cx,t:number){c.fillStyle=YE;c.fillRect(-600,-1000,1200,2000);rays(c,t,0,-420,'rgba(255,91,61,.20)');
    const yank=q('a1',.64),u=t-yank,h0=-300,lift=t<yank?70*(1-0):70*Math.exp(-u*5)*Math.cos(u*11),V=56,lit=t>tA2;
    const P:Record<string,Pt>={};for(const n of KN){const d=DIST[n],lag=Math.max(0,u-d*.012),b=u>0?70*Math.exp(-lag*4)*Math.cos(lag*10):70;P[n]=[HX[n]*1.05+Math.sin(t*2.6-d*.3)*d*3.4,h0+(n==='STATION'?lift:b)+d*V];}
    const seg=(i:number)=>q('a2',.1)+i*.3;
    for(const [a,b,w] of ROAD){const o=onPath(a,b),p=thread(P[a],P[b],w*V,1,Math.sin(t*2.6)*.12);cord(c,p,9,lit&&!o?'#C9A94A':CR,lit&&!o?'rgba(11,15,46,.45)':I);}
    if(lit)TIGHT.slice(1).forEach((n,i)=>{const z=eo((t-seg(i))/.25);if(z>0){const a=P[TIGHT[i]],b=P[n];cord(c,[a,[lerp(a[0],b[0],z),lerp(a[1],b[1],z)]],20,OR);}});
    for(const n of KN){const i=TIGHT.indexOf(n),on=lit&&i>=0&&t>seg(i-1)+.2,k=on?1+.28*Math.max(0,1-Math.abs(t-seg(i-1)-.3)/.15):1;bead(c,n,P[n][0],P[n][1],(n==='GHAR'?74:62)*k,Math.sin(t*2.6-DIST[n]*.3)*.12,{dim:lit&&i<0});}
    hand(c,P.STATION[0],P.STATION[1]-40,.95);
    const g=t<tA2?1:0;if(g){chip(c,'STATION',P.STATION[0]-190,P.STATION[1]+4,60,I,CR,pop(t,q('a1',.3)),-.04);const ug=pop(t,-1,q('a1',1));chip(c,'POORA SHEHAR',0,-672,126,I,CR,ug,-.025);chip(c,'UTHA DO!',0,-500,118,OR,CR,ug*(u>0?1+.18*Math.max(0,1-u/.25):1),.02);}
    else{chip(c,'GHAR KA RASTA',0,-672,124,I,CR,pop(t,tA2+.02,q('a2',.77)),-.02);chip(c,'KHUD TAN GAYA!',0,-502,108,OR,CR,pop(t,q('a2',.4),q('a2',.77)),.02);
      chip(c,'NAHI MAANTE?',0,-660,170,I,YE,pop(t,q('a2',.77)),-.03);chip(c,'GHAR',P.GHAR[0]+165,P.GHAR[1],66,OR,CR,pop(t,seg(3)+.2),.04,5);}}
  const paper=(c:Cx)=>{c.fillStyle='#F6E3BC';c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(88,170,90,.28)';for(let i=0;i<9;i++){c.beginPath();c.roundRect(-520+(i%3)*370,-520+Math.floor(i/3)*350,250,220,26);c.fill();}c.strokeStyle='rgba(27,52,242,.35)';c.lineWidth=54;c.lineCap='round';c.beginPath();c.moveTo(-600,520);c.bezierCurveTo(-200,300,-140,640,620,480);c.stroke();};
  const LAB:Record<string,Pt>={};
  function map(c:Cx,t:number){paper(c);const b2=t>=tB2,ride=io((t-q('b2',.34))/(q('b2',.93)-q('b2',.34)));
    ROAD.forEach(([a,b,w],i)=>{const p=thread(MAP[a],MAP[b],w*MU,0,0,1e9,WV(a,b)),z=(t-q('b1',.33)-i*.09)/.3,hot=b2&&t>q('b2',.34)&&((a==='STATION'&&b==='MALL')||(a==='MALL'));if(z>0)cord(c,part(p,eo(z)),hot?20:12,hot?OR:CR);});
    KN.forEach((n,i)=>{const z=pop(t,tB+.08+i*.13);bead(c,n,MAP[n][0],MAP[n][1],58*z,Math.sin(t*3+i)*.06);if(n==='STATION')chip(c,n,MAP[n][0]-121,MAP[n][1],40,I,CR,z);else if(n==='CHAI'||n==='BANK'||n==='SCHOOL')tag(c,n,n,MAP[n][0],MAP[n][1],-1,z,I,CR);else chip(c,n,MAP[n][0],MAP[n][1]+84,46,I,CR,z);});
    ROAD.forEach(([a,b,w],i)=>{const p=thread(MAP[a],MAP[b],w*MU,0,0,1e9,WV(a,b)),m=p[a==='CHAI'&&b==='PARK'?26:26],z=pop(t,q('b1',.64)+i*.09);if(z>0){c.save();c.translate(m[0],m[1]);c.scale(z,z);c.beginPath();c.arc(0,0,37,0,TAU);ol(c,YE,8);text(c,''+w,0,-1,52,I);c.restore();}});
    if(!b2){chip(c,'CHOWK = MOTI',0,-665,136,OR,CR,pop(t,tB+.1,q('b1',.33)),-.02);chip(c,'SADAK = DHAAGA',0,-665,130,I,YE,pop(t,q('b1',.33),q('b1',.64)),.015);chip(c,'MINUTE = LAMBAI',0,-665,130,I,CR,pop(t,q('b1',.64)),-.015);}
    else{const A=thread(MAP.STATION,MAP.MALL,9*MU,0),B=thread(MAP.MALL,MAP.GHAR,8*MU,0),m=ride*17,u=m<9?m/9:(m-9)/8,p=m<9?A:B,i=Math.min(N-1,Math.floor(u*N)),f=u*N-i;if(t>q('b2',.3)){const z=pop(t,q('b2',.3));scooter(c,lerp(p[i][0],p[i+1][0],f),lerp(p[i][1],p[i+1][1],f)+6,.76*z,t,Math.sin(t*20)*.03,m<9?1:-1);}
      mamaji(c,-290,405,.64*pop(t,tB2+.02),t,'proud',t<q('b2',.95));
      chip(c,'MAP CHHODO!',0,-665,150,OR,CR,pop(t,tB2+.05,q('b2',.33)),-.025);chip(c,`MAMAJI: ${Math.round(m)} MIN`,0,-665,142,I,YE,pop(t,q('b2',.34))*(ride>=1?1+.05*Math.sin(t*14):1),.012);}}
  const room=(c:Cx)=>{c.fillStyle=COL.blue;c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,243,220,.06)';for(let i=0;i<7;i++)c.fillRect(-560+i*170,-1000,80,1500);c.fillStyle=I;c.fillRect(-600,TY+44,1200,700);c.fillStyle=WOOD;c.fillRect(-600,TY+54,1200,640);c.fillStyle='#C98146';c.fillRect(-600,TY+54,1200,26);};
  function lift(c:Cx,t:number){room(c);const mo=io((t-tB3)/.62),H=high(t),Q=lifted(H,t),P:Record<string,Pt>={};for(const n of KN)P[n]=[lerp(MAP[n][0],Q[n][0],mo),lerp(MAP[n][1],Q[n][1],mo)];
    const scale=lerp(MU,U,mo),after=t>=tD,slack=after&&t<q('d1',.52),win=t>q('d1',.52),fin=t>POP.GHAR;
    const got=(n:string)=>n==='STATION'||t>=POP[n];
    // slack threads first, tight ones on top
    for(const pass of[0,1])for(const [a,b,w] of ROAD){const tight=isPar(a,b)&&got(a)&&got(b);if((pass===1)!==tight)continue;const o=onPath(a,b),lo=a==='MALL'&&b==='GHAR';
      const p=thread(P[a],P[b],w*scale,mo,lo&&after?Math.sin(t*7)*.22:Math.sin(t*2.4+w)*.05,TY+44,WV(a,b));const f=tight?1+.9*Math.max(0,1-(t-Math.max(POP[a]??0,POP[b]??0))/.35):1;
      const col=win?(o?YE:'#8791DD'):slack&&lo?OR:tight?YE:CR;cord(c,p,(win&&o?22:slack&&lo?18:tight?13:8)*f,col);}
    for(const n of KN){const z=got(n)&&n!=='STATION'?1+.35*Math.max(0,1-Math.abs(t-POP[n]-.1)/.14):1,on=P[n][1]>=TY-2;bead(c,n,P[n][0],P[n][1],(n==='GHAR'?58:50)*z,on?0:Math.sin(t*2.2-DIST[n]*.35)*.1,{dim:win&&!TIGHT.includes(n),hot:t>=POP[n]&&t<POP[n]+.5||(win&&TIGHT.includes(n))});
      if(mo>=1){if(!got(n)||n==='STATION'&&H<.1)chip(c,n,P[n][0],TY+100,n==='STATION'?40:42,I,CR,pop(t,tB3+.62));
        else if(n!=='STATION'){const s=n+' '+DIST[n],zz=pop(t,POP[n]);if(SIDE[n])tag(c,n,s,P[n][0],P[n][1],SIDE[n],zz,win&&!TIGHT.includes(n)?'#8791DD':YE);else chip(c,s,P[n][0]+(n==='MALL'?42:0),P[n][1]+88,46,win?'#8791DD':YE,I,zz,0,5);}}}
    const hy=lerp(-900,P.STATION[1]-34,eo((t-q('b3',.3))/.5));if(t>q('b3',.3))hand(c,P.STATION[0],hy,.82);
    // scoreboard: height of the hand against Mamaji's time
    if(t>q('b3',.62)){const z=pop(t,q('b3',.62)),v=fin?11:Math.min(11,Math.floor(H+.001));c.save();c.translate(-325,-625);c.scale(z,z);c.beginPath();c.roundRect(-165,-105,330,210,26);ol(c,fin?YE:CR,12);text(c,'HAATH UTHA',0,-62,44,I);text(c,v+' MIN',0,26,112,I);c.restore();
      c.save();c.translate(325,-625);c.scale(z,z);c.beginPath();c.roundRect(-165,-105,330,210,26);ol(c,fin?'#8791DD':OR,12);text(c,'MAMAJI',0,-62,44,fin?I:CR);text(c,'17 MIN',0,26,112,fin?I:CR);c.restore();}
    if(fin&&t<tD){mamaji(c,315,-330,.62*pop(t,q('c3',.5)),t,'sad');chip(c,'6 MIN PEHLE!',-322,-272,60,OR,CR,pop(t,q('c3',.55)),-.05,6);}
    if(slack){const u=pop(t,q('d1',.22));chip(c,'DHEELA!',330,410,72,OR,CR,u*(1+.05*Math.sin(t*14)),-.06,7);}
    if(win){const r=cl((t-q('d1',.54))/(cue.d1[1]-q('d1',.54)))*9.1+.8,i=TIGHT.findIndex((n,k)=>k>0&&DIST[n]>=r-1e-6),a=TIGHT[i-1],b=TIGHT[i],u=(r-DIST[a])/(DIST[b]-DIST[a]);scooter(c,lerp(P[a][0],P[b][0],u)+4,lerp(P[a][1],P[b][1],u),.62,t,1.35);chip(c,'TANA = TEZ',-325,-272,66,YE,I,pop(t,q('d1',.55)),-.04,7);}
    chip(c,'SABSE PAAS',-290,-430,84,YE,I,pop(t,q('c1',.44),cue.c2[0]),-.04,6);}
  function cards(c:Cx,t:number){c.fillStyle=OR;c.fillRect(-600,-1000,1200,1000);c.fillStyle=GREEN;c.fillRect(-600,-110,1200,1200);c.fillStyle=I;c.fillRect(-600,-118,1200,16);const a=pop(t,tD2+.02),b=pop(t,tD2+.28);
    const road=(y:number,k:string[],m:string,col:string,z:number,p:number)=>{const n=k.length-1,X=(i:number)=>-400+800*i/n;for(let i=0;i<n;i++)cord(c,[[X(i),y],[X(i+1),y]],18,CR);line(c,[[X(0),y],[lerp(X(0),X(n),p),y]],18,col);k.forEach((s,i)=>{bead(c,s,X(i),y,58*z,0,{hot:i>0&&i<n});if(i>0&&i<n)chip(c,'MOD '+i,X(i),y+104,50,I,CR,z);});};
    road(-250,['STATION','MALL','GHAR'],'',I,a,cl((t-tD2)/1.9*11/17));road(200,['STATION','CHAI','BANK','SCHOOL','GHAR'],'',YE,b,cl((t-tD2)/1.9));
    chip(c,'1 MOD = 17 MIN',0,-560,130,I,CR,a,-.02);chip(c,'3 MOD = 11 MIN',0,-10,122,I,YE,b*(1+.03*Math.sin(t*12)),.015);
    scooter(c,-400+800*cl((t-tD2)/1.9*11/17),-262-40,.9*a,t);}
  // Dijkstra on the same city: bars = time known so far, the shortest open one is fixed next
  const ORDER=KN.filter(n=>n!=='STATION').sort((a,b)=>DIST[a]-DIST[b]),SHOW=['CHAI','BANK','SCHOOL','PARK','MALL','GHAR'];
  const known=(k:number)=>{const D:Record<string,number>={};const done=['STATION',...ORDER.slice(0,k)];for(const n of SHOW){let m=1e9;for(const [a,b,w] of ROAD){if(b===n&&done.includes(a))m=Math.min(m,DIST[a]+w);if(a===n&&done.includes(b))m=Math.min(m,DIST[b]+w);}D[n]=m;}return D;};
  function algo(c:Cx,t:number){c.fillStyle='#3B1E8F';c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,243,220,.06)';for(let i=0;i<12;i++)c.fillRect(-600,-980+i*170+((t*40)%170),1200,70);
    chip(c,'DIJKSTRA',0,-655,176,YE,I,pop(t,tE+.05)*(1+.02*Math.sin(t*8)),-.02);
    const s0=q('e1',.3),st=(cue.e1[1]-s0+.1)/6,k=t<s0?0:Math.min(6,Math.floor((t-s0)/st)+1),D=known(k),pr=known(Math.max(0,k-1)),u=(t-s0)-(k-1)*st;
    SHOW.forEach((n,i)=>{const y=-430+i*152,z=pop(t,tE+.25+i*.06),d=ORDER.indexOf(n)<k,now=ORDER[k-1]===n,nw=pr[n]>1e8&&D[n]<1e8;if(z<=0)return;bead(c,n,-400,y,56*z*(now?1+.25*Math.max(0,1-u/.25):1),0,{hot:now});
      const v=D[n]<1e8?D[n]:0,w=v*55*(nw?eo((u-.1)/.3):1)*z;c.fillStyle='rgba(11,15,46,.5)';c.fillRect(-315,y-44,790,88);if(w>4){c.beginPath();c.rect(-315,y-44,w,88);ol(c,d?GREEN:now?YE:LIL,7);}
      text(c,n,-295,y,48,v?I:LIL,'left');
      if(v)text(c,v+'',-315+w+46,y,68,d?GREEN:CR);else text(c,'?',430,y,68,LIL);
      if(d){const q2=now?back(u/.2):1;c.save();c.translate(430,y);c.scale(q2,q2);line(c,[[-24,2],[-6,22],[28,-22]],24,I);line(c,[[-24,2],[-6,22],[28,-22]],13,GREEN);c.restore();}});}
  const LIL='#A79BE8';
  const QP:Record<string,Pt>={A:[0,-330],B:[-320,-60],C:[320,-60],D:[0,300]},QR:[string,string,number][]=[['A','B',4],['A','C',1],['C','B',2],['B','D',5],['C','D',8]],QC:Record<string,string>={A:'#FF8FD0',B:'#6CCBFF',C:'#FFB347',D:GREEN};
  function quiz(c:Cx,t:number){c.fillStyle=OR;c.fillRect(-600,-1000,1200,2000);rays(c,t,0,0,'rgba(255,210,31,.16)');const ask=cue.g2[0];
    const P=(n:string)=>[QP[n][0]+Math.sin(t*2.4+QP[n][1]*.01)*8,QP[n][1]+Math.sin(t*3)*6+(1-eo((t-tG)/.4))*300];
    QR.forEach(([a,b],i)=>{const z=(t-tG-.1-i*.08)/.25;if(z>0)cord(c,part(thread(P(a),P(b),Math.hypot(P(a)[0]-P(b)[0],P(a)[1]-P(b)[1])*1.06,0),eo(z)),13,CR);});
    hand(c,P('A')[0],P('A')[1]-40,.85,COL.blue);
    for(const n of'ABCD'){HUE[n]=QC[n];bead(c,n,P(n)[0],P(n)[1],(n==='D'?84:70)*pop(t,tG+.05)*(n==='D'&&t>ask?1+.1*Math.sin(t*11):1),0,{hot:n==='D'&&t>ask});}
    QR.forEach(([a,b,w],i)=>{const z=pop(t,tG+.45+i*.12),x=(P(a)[0]+P(b)[0])/2,y=(P(a)[1]+P(b)[1])/2;chip(c,w+' MIN',x,y,66,YE,I,z,0,6);});
    chip(c,'AB TUM!',0,-665,170,I,CR,pop(t,tG+.03,q('g1',.42)),-.02);chip(c,'A KO UTHAYA...',0,-665,138,I,CR,pop(t,q('g1',.42),ask),.015);chip(c,'D KAB UTHEGA?',0,-665,150,I,YE,pop(t,ask)*(1+.025*Math.sin(t*10)),-.015);}
  view.add(<Draw fn={c=>{const t=time();c.save();const hits=[q('a1',.64),...Object.values(POP),tD2+.28],h=hits.find(h=>t>=h&&t<h+.26),k=h!==undefined?Math.pow(1-(t-h)/.26,2)*12:0;c.translate(Math.sin(t*95)*k,Math.cos(t*78)*k);
    const S:[number,(c:Cx,t:number)=>void][]=[[-1,hook],[tB,map],[tB3,lift],[tD2,cards],[tE,algo],[tG,quiz]];let f=S[0];for(const s of S)if(t>=s[0])f=s;f[1](c,t);
    for(const a of[tB,tD2,tE,tG]){const w=1-Math.abs(t-a)/.09;if(w>0){c.globalAlpha=w*.7;c.fillStyle=CR;c.fillRect(-600,-1000,1200,2000);c.globalAlpha=1;}}
    c.restore();}}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
