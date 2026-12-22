import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {P,Q,Pose,mix,keys,run,figure,jugaad,hammerGoon,mallet,umbrella,lid,chappal,oneSec,burst,shake,tag,STEEL} from './moves';
type C2=CanvasRenderingContext2D;
const q=CU as any,H:number[]=q.H,B:number[]=q.B,END=q.end;
const G=400,HX=-120,GX=250,HS=1.08,GS=1.2,ROOF=-250,PX=-405;
const TAPES:[number,number][]=[[-185,-5],[-80,4],[25,-3],[130,5],[235,-4]];   // the 5 blue strips on the pillar: y, tilt
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const CAP:Cap[]=[
 ['a1',0,'HATHODE KE SAAMNE'],['a1',.62,'*CHHATA?!*'],
 ['a2',0,'YE HAIN *CAPTAIN JUGAAD*'],
 ['a3',0,'INKA HAR JUGAAD *TOOTTA HAI*'],['a3',.56,'BAS, *1 SECOND LATE!*'],
 ['b1',0,'RUK! *KITCHEN* SE AATA HOON'],
 ['b2',0,'BHAIYA, KAUN SA *STATION* AAYA?'],
 ['c1',0,'TERE HATHIYAAR *KHATAM!*'],
 ['c2',0,'ABHI *MUMMY KI CHAPPAL* BAAKI HAI'],
 ['c3',0,'*NAHI!*'],['c3',.4,'CHAPPAL *NAHI!*'],
 ['d1',0,'MAAN GAYA, BHAI'],['d1',.4,'YE *KHAMBA* KISNE THEEK KIYA?'],
 ['d2',0,'*MAINE!*'],['d2',.4,'EKDUM *MAZBOOT!*'],
 ['e1',0,'AGLI BAAR *MISTRI* BULA LENA'],
 ['e2',0,'MISTRI BHI *MAIN HI HOON*'],
];
const deg=Math.PI/180;
const box=(c:C2,x:number,y:number,w:number,h:number,f:string,e=10)=>{c.fillStyle=COL.ink;c.fillRect(x-e,y-e,w+2*e,h+2*e);c.fillStyle=f;c.fillRect(x,y,w,h);};
const wall=(t:number)=>t<B[3]+.12;
// ---------- house
function sky(c:C2,t:number){
  c.fillStyle=COL.yellow;c.beginPath();c.arc(330,-300,70,0,7);c.fill();c.fillStyle=COL.blue;c.beginPath();c.arc(300,-322,62,0,7);c.fill();
  c.fillStyle=COL.cream;for(let i=0;i<34;i++){const r=2.5+2.5*rnd(i,3)*(1+.5*Math.sin(t*4+i));c.beginPath();c.arc(rnd(i,1)*1200-600,rnd(i,2)*1250-900,r,0,7);c.fill();}
  c.fillStyle=COL.deep;for(let i=0;i<8;i++){const h=170+rnd(i,7)*230;c.fillRect(-640+i*165,G-h,150,h);c.fillStyle=COL.yellow;for(let j=0;j<4;j++)if(rnd(i,j+9)>.5)c.fillRect(-615+i*165+(j%2)*62,G-h+36+(j>>1)*70,30,36);c.fillStyle=COL.deep;}
}
function pillar(c:C2,t:number){
  const br=t-B[3],hurt=t-H[3],w=hurt>0&&br<0?Math.sin(t*70)*5*cl(hurt):0;
  const part=(y0:number,y1:number)=>{c.save();c.beginPath();c.rect(-130,y0,260,y1-y0);c.clip();box(c,-50,ROOF,100,G-ROOF,COL.coral);
    c.fillStyle='rgba(11,15,46,.22)';for(let y=ROOF+44;y<G;y+=52)c.fillRect(-50,y,100,6);
    for(const [y,a] of TAPES){c.save();c.translate(0,y);c.rotate(a*deg);box(c,-74,-21,148,42,COL.blue,7);c.fillStyle='rgba(255,243,220,.3)';c.fillRect(-74,-15,148,8);c.restore();}
    c.restore();};
  c.save();c.translate(PX+w,0);
  if(br<0){part(ROOF-20,G+12);if(hurt>.45){c.strokeStyle=COL.ink;c.lineWidth=8;c.lineJoin='round';const k=cl((hurt-.45)/.5);c.beginPath();c.moveTo(-50,78);[-22,2,24,50].forEach((x,i)=>{if(k>i/4)c.lineTo(x,78+(i%2?14:-12));});c.stroke();}}
  else if(br<.9){c.save();c.translate(-br*90,Math.min(330,br*br*1100));c.rotate(-br*1.1);part(ROOF-20,78);c.restore();c.save();c.translate(br*40,0);c.rotate(br*.5);part(78,G+12);c.restore();}
  c.restore();
}
function fan(c:C2,t:number){
  const f=t-q.FAN,fall=cl((t-q.FAN+.4)/.4),land=-2;let y=lerp(-170,land,fall*fall),r=0,x=HX;const after=!wall(t);
  if(after&&t<q.FAN-.4)r=Math.sin(t*5)*.16;if(f>0){r=.12+Math.sin(f*26)*.12*Math.exp(-f*5);}
  c.save();if(after){c.strokeStyle=COL.ink;c.lineWidth=7;c.beginPath();c.moveTo(-700,-345);c.quadraticCurveTo(0,-230+(f>-.4?Math.sin(t*30)*10*Math.exp(-(f+.4)*3)-30:0),700,-345);c.stroke();}
  c.translate(x,after&&f<-.4?-285:y);if(!(after&&f<-.4))c.rotate(r);else{c.rotate(r);c.translate(0,84);}
  c.fillStyle=COL.ink;c.fillRect(-7,-90,14,90);const sp=after?(f>0?f*2:.6):t*13;
  for(let i=0;i<3;i++){const a=sp+i*2.094,w=Math.cos(a)*150;c.beginPath();c.moveTo(0,-8);c.lineTo(w,-15+Math.sin(a)*12);c.lineTo(w,9+Math.sin(a)*12);c.lineTo(0,8);c.closePath();c.lineWidth=9;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=COL.cream;c.fill();}
  c.beginPath();c.ellipse(0,0,36,23,0,0,7);c.fillStyle=STEEL;c.lineWidth=9;c.stroke();c.fill();c.restore();
}
function house(c:C2,t:number){
  c.fillStyle=COL.yellow;c.fillRect(-900,ROOF,1800,G-ROOF);
  if(t>q.c2[0]+.1&&t<q.THROW){const a=eo((t-q.c2[0]-.1)/.25);c.save();c.beginPath();c.rect(-900,ROOF,1800,G-ROOF);c.clip();c.translate(HX,-90);c.rotate(t*.7);c.fillStyle=COL.cream;for(let i=0;i<12;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,1100*a,i*Math.PI/6,i*Math.PI/6+.26);c.fill();}c.restore();}
  // window, crack with bandage, clock
  box(c,300,-150,170,150,COL.blue);c.fillStyle=COL.ink;for(let i=1;i<4;i++)c.fillRect(300+i*42,-150,8,150);
  c.strokeStyle=COL.ink;c.lineWidth=7;c.lineJoin='round';c.beginPath();c.moveTo(80,ROOF);c.lineTo(104,-205);c.lineTo(84,-170);c.lineTo(112,-120);c.stroke();c.save();c.translate(97,-180);c.rotate(.5);box(c,-34,-11,68,22,COL.cream,6);c.restore();
  c.fillStyle=COL.ink;c.fillRect(-900,G-26,1800,26);
}
const roof=(c:C2)=>{box(c,-900,ROOF-54,1800,48,COL.coral);c.fillStyle='rgba(11,15,46,.25)';for(let i=0;i<20;i++)c.fillRect(-900+i*92,ROOF-54,8,48);};
// falling blocks: roof pieces, then wall pieces. They fall straight down with gravity and end in one heap.
const heap=(x:number)=>250*Math.exp(-Math.pow(x/430,2))+50;
const BL=Array.from({length:96},(_,i)=>{const rf=i<18,x=rf?-520+i*61:-500+((i-18)%13)*83,y=rf?ROOF-30:ROOF+50+Math.floor((i-18)/13)*105;
  const tx=(rnd(i,1)-.5)*1120,ty=G+50-rnd(i,2)*heap(tx);return {x,y,tx,ty,w:rf?84:70+rnd(i,4)*46,h:rf?54:46+rnd(i,5)*26,r:(rnd(i,6)-.5)*2.4,d:.06+Math.abs(x-PX)*.00042+rnd(i,8)*.16,col:rf?COL.coral:i%7===0?COL.cream:COL.yellow};});
function blocks(c:C2,t:number,front:boolean){
  BL.forEach((b,i)=>{if((i%3===0)===front)return;const u=t-B[3]-b.d,T=Math.sqrt(2*Math.max(1,b.ty-b.y)/2600),k=cl(u/T),y=u<=0?b.y:lerp(b.y,b.ty,k*k),x=lerp(b.x,b.tx,k);
    const s=t>q.POP-.1?Math.sin((t-q.POP)*30+i)*7*Math.exp(-Math.max(0,t-q.POP)*6)*(t>q.POP-.1?1:0):0;
    c.save();c.translate(x,y+s);c.rotate(b.r*k);const w=lerp(i<18?64:86,b.w,cl(k*2)),h=lerp(i<18?50:108,b.h,cl(k*2));box(c,-w/2,-h/2,w,h,b.col,7);c.restore();});
}
// ---------- fighters
type A={x:number,p:Pose,dir:number,face:any,rot?:number,air?:number,held?:(c:C2)=>void,heldA?:number,hide?:boolean};
function goon(t:number):A{
  const m=(c:C2)=>{c.scale(.86,.86);mallet(c);},d=-1;let a:A={x:GX,p:P.guard,dir:d,face:'fierce'};
  const lieDown=(x:number):A=>({x,p:P.lie,dir:d,face:'dizzy',rot:Math.PI/2});
  if(t<H[0]){ // the blow comes down, stops for the introduction, then lands
    const fz=q.a2[0],go=H[0]-.16;const w0=-.75;const k=t<fz?keys(t,[[0,[.1]],[.5,[-.7]],[.95,[-.7]],[1.15,[.55]],[1.5,[.42]]] as any)[0]:t<go?lerp(.42,w0,io((t-q.a3[0]-.2)/1.1))+Math.sin(t*46)*(.01+.03*cl((t-q.a3[0])/1.6)):lerp(w0,1,Math.pow(cl((t-go)/.16),2));
    return {...a,p:mix(Q.overhead,Q.slam,k*.5),air:k<0?-k*26*Math.abs(Math.sin(t*9)):0,held:m,heldA:lerp(-2,38,k),face:t>q.a2[0]&&t<go?'laugh':'fierce'};}
  if(t<q.EXIT+.5){const u=t-H[0]-.1;if(u<0)return {...a,p:mix(Q.overhead,Q.slam,.5),held:m,heldA:38,face:'what'};
    const k=cl(u/.52);if(k<1)return {...a,x:GX+k*50,p:mix(P.flung,P.lie,k*k),rot:io(k)*Math.PI/2,air:Math.sin(k*Math.PI)*150,face:'dizzy'};
    const up=q.b1[0]+.1,j=cl((t-up)/.45);if(j<=0)return lieDown(GX+50);
    return {...a,x:GX+50,p:mix(P.lie,P.guard,j),rot:(1-io(j))*Math.PI/2,face:j<1?'dizzy':'fierce'};}
  if(t<H[1]){const go=H[1]-.62;if(t<go){const k=cl((t-q.EXIT-.5)/.3);return {...a,x:GX+50+k*20,p:mix(P.guard,Q.ram,k*.6),air:Math.abs(Math.sin(t*16))*9};}
    const k=cl((t-go)/.62),r=run(t*24);const p=[...Q.ram];for(let i=6;i<10;i++)p[i]=r[i];return {...a,x:lerp(GX+70,HX+235,k*k),p};}
  if(t<q.c1[0]-.1){const u=t-H[1]-.1;if(u<0)return {...a,x:HX+235,p:Q.ram,face:'dizzy'};
    const k=eo(u/.5),w=Math.sin(t*5.5);const p=mix(Q.ram,P.limp,k);p[0]=lerp(64,w*16,k);p[1]=lerp(20,w*22,k);return {...a,x:lerp(HX+235,GX,k)+w*22,p,face:'dizzy'};}
  if(t<q.c2[0]+.15){const u=t-q.c1[0];return {...a,p:u<.75?mix(P.laugh,Q.point,eo((u-.35)/.2)):Q.point,face:u<.5?'laugh':'fierce',air:Math.abs(Math.sin(u*13))*16*(u<.5?1:0)};}
  if(t<q.RUN){const k=eo((t-q.c2[0]-.15)/.35);return {...a,x:GX+k*50+Math.sin(t*60)*4*k,p:mix(Q.point,P.tremble,k),face:'scared'};}
  if(t<H[2]){const k=(t-q.RUN)/.6;return {...a,x:GX+50+k*k*620,p:run(t*26),dir:1,face:'scared',hide:k>1};}
  if(t<q.d1[0]-.1){const u=t-H[2];const k=cl(u/.62);if(k<1)return {...a,x:lerp(760,GX,k),p:mix(P.flung,P.lie,k*k),rot:-Math.PI*1.5+io(k)*Math.PI*2,air:Math.sin(k*Math.PI)*260+20*(1-k),face:'dizzy'};return lieDown(GX);}
  if(t<H[3]+.45){const j=cl((t-q.d1[0]+.1)/.45),k=eo((t-q.LOOK)/.25);const p=mix(P.stand,Q.point,k);if(t<q.LOOK)p[1]=10+Math.sin(t*12)*8;
    return {...a,p:mix(P.lie,p,j),rot:(1-io(j))*Math.PI/2,face:j<1?'dizzy':t<q.LOOK?'grin':'what',air:Math.sin(cl((t-q.LOOK)/.25)*Math.PI)*24};}
  {const p=[...P.stand];p[1]=-34;const k=cl((t-B[3])/.2);return {...a,x:GX+Math.sin(t*60)*4*cl((t-H[3]-.4)*3),p:mix(p,P.duck,k),face:'scared',hide:t>B[3]+.75};}
}
function hero(t:number):A{
  const a:A={x:HX,p:P.guard,dir:1,face:'grin'};
  if(t<q.EXIT){const u=t-H[0],b=t-B[0];const sq=u>=0&&u<.5?Math.exp(-u*7)*Math.cos(u*30):0;let p=mix(Q.shield,P.duck,.0+.45*Math.max(0,sq)*.5);
    const hold=(c:C2)=>{const o=t<.35?1:1;umbrella(c,b>0?back(b/.18):0,Math.max(0,sq)*o);};
    p=[...p];if(t<q.a2[0])p[0]+=Math.sin(t*20)*2-(t>1&&t<1.6?14*Math.sin((t-1)/.6*Math.PI):0);if(t>q.a2[0]&&t<q.a3[0]+1.2){const k=eo((t-q.a2[0])/.2)*(1-cl((t-q.a3[0]-.95)/.25));p[4]=lerp(p[4],70,k);p[5]=lerp(p[5],168+Math.sin(t*15)*26,k);p[1]+=Math.sin(t*7)*7*k;}
    if(b>.1)p[1]=lerp(-4,-26,eo((b-.1)/.2));
    if(t>q.b1[0]-.1){const k=eo((t-q.b1[0]+.1)/.25);p=mix(p,P.stand,k*.0);const pt=[...Q.shield];pt[4]=86;pt[5]=170;p=mix(p,pt,k);}
    return {...a,p,held:hold,heldA:26-Math.max(0,sq)*10,face:u>0&&b<0?'grin':b>0&&t<q.b1[0]?'what':t<q.a2[0]?'fierce':'grin'};}
  if(t<q.BACK+.35){const k=(t-q.EXIT)/.45,r=(t-q.BACK)/.35;if(r<0)return {...a,x:HX-k*k*560,p:run(t*26),dir:-1,hide:k>1};
    const p=run(t*26);p[2]=78;p[3]=100;p[4]=60;p[5]=96;return {...a,x:lerp(-700,HX,eo(r)),p,held:c=>lid(c),heldA:0,face:'fierce'};}
  if(t<q.c1[0]-.1){const u=t-H[1],b=t-B[1];const j=u>=0&&u<1?Math.sin(u*85)*9*Math.exp(-u*2):0;const p=b>0?mix(Q.brace,P.stand,eo(b/.3)):Q.brace;
    return {...a,x:HX-(u>0?eo(u/.15)*34*(1-io((u-.4)/.5)):0)+j,p,held:b<0?c=>lid(c):undefined,heldA:j,face:b>0?'what':u>0?'shut':'fierce'};}
  if(t<q.THROW-.22){const k=eo((t-q.c2[0]-.05)/.3);if(k<=0){const p=[...P.stand];p[1]=Math.sin(t*5)*8;return {...a,p,face:'what'};}
    const p=mix(P.duck,Q.hold,k);return {...a,p,held:c=>{c.translate(0,-50);c.scale(1.05,1.05);chappal(c);},heldA:Math.sin(t*6)*9,face:t>q.c3[0]?'fierce':'grin'};}
  if(t<q.THROW+.5){const u=t-q.THROW;const p=keys(u,[[-.22,Q.hold],[-.08,P.wind],[.02,Q.throwIt],[.25,Q.throwIt],[.5,P.stand]]);return {...a,p,face:'fierce',held:u<0?c=>{c.translate(0,-50);c.scale(1.05,1.05);chappal(c);}:undefined,heldA:lerp(0,-40,cl((u+.22)/.14))};}
  if(t<q.d2[0]-.05){const p=mix(P.stand,P.proud,cl((t-B[2]-.1)/.3));p[0]+=Math.sin(t*5)*2;return {...a,p,face:'grin'};}
  if(t<B[3]-.35){const k=io((t-q.d2[0]-.1)/.5),u=t-H[3];let p=k<1&&k>0?mix(P.proud,run(t*18),.6):P.proud;
    if(k>=1)p=keys(u,[[-.3,P.proud],[-.12,[-6,0,120,150,-14,-6,14,4,-12,-14]],[0,[8,4,82,88,-46,-160,16,4,-14,-16]]]);
    return {...a,x:lerp(HX,PX+205,k),p,dir:k>0?-1:1,face:u>.45?'what':'grin'};}
  {const p=[...P.stand];p[1]=-36;return {...a,x:PX+205,p:mix(p,P.duck,cl((t-B[3])/.2)),dir:-1,face:'scared',hide:t>B[3]+.75};}
}
function draw1(c:C2,t:number,a:A,who:'h'|'g'){if(a.hide)return [0,0];
  const o={rot:a.rot,air:a.air,held:a.held,heldA:a.heldA,face:a.face};
  c.fillStyle='rgba(11,15,46,.35)';c.beginPath();c.ellipse(a.x,G+8,a.rot?170:95,13,0,0,7);c.fill();
  const r=who==='h'?figure(c,a.x,G,HS,a.dir,a.p,jugaad(t,o)):figure(c,a.x,G,GS,a.dir,a.p,hammerGoon(o));return r.head;}
// flying and broken things
function things(c:C2,t:number){
  let u=t-H[0]-.1; // hammer flies away
  if(u>0&&u<1){c.save();c.translate(lerp(60,900,u),-60-u*900+1500*u*u);c.rotate(-1.4+u*9);c.scale(GS,GS);c.translate(0,180);mallet(c);c.restore();}
  u=t-q.EXIT;if(u>0&&u<1.2){const y=Math.min(G-165,60+900*u*u);c.save();c.translate(HX+70+u*30,y);c.rotate(.45+cl(u/.6)*1.2);c.scale(.95,.95);umbrella(c,1);c.restore();}
  u=t-B[1];if(u>0&&t<q.c3[1])for(const s of[-1,1]){const k=Math.min(u,.5),y=Math.min(G-78,40+s*20+1500*k*k-(s<0?120*k:0));c.save();c.translate(HX+120+s*k*150,y);c.rotate(s*k*2.7);c.scale(1-k*.3,1-k*.3);lid(c,s);c.restore();}
  u=t-q.THROW;const D=H[2]-q.THROW;
  if(u>0&&u<D){const k=u/D;c.save();c.translate(lerp(HX+150,700,k),lerp(-40,-60,k)-Math.sin(k*Math.PI)*90);c.rotate(u*24);c.scale(1.15,1.15);chappal(c);c.restore();}
  u=t-H[2];if(u>0&&t<B[3]+.5){const k=cl(u/.6),b=t-B[2],y=lerp(-60,G-84,k*k)-Math.sin(k*Math.PI)*220;c.save();c.translate(lerp(700,40,k),y);c.rotate((1-k)*14+(b>0?Math.sin(b*30)*.2*Math.exp(-b*5):0));c.scale(1.15,1.15);chappal(c,b>0?back(b/.16):0);c.restore();}
}
const big=(c:C2,u:number,w:string,x:number,y:number,s:number,f:string,rot:number,life=.62)=>{if(u>=0&&u<life)tag(c,w,x,y,s,f,f===COL.yellow||f===COL.cream?COL.ink:COL.cream,rot,(u<.12?1.5-.5*u/.12:1)*(u>life-.12?(life-u)/.12:1));};
function fx(c:C2,t:number){
  burst(c,-20,-170,t-H[0],190,COL.coral);big(c,t-H[0],'BOINGGG!',210,-130,96,COL.coral,-5,.8);
  oneSec(c,-262,-60,t-H[0]);
  burst(c,HX+190,10,t-H[1],200,COL.coral);big(c,t-H[1],'TANNNG!',215,-165,110,COL.coral,5,.7);oneSec(c,-262,-90,t-H[1]);
  {const u=t-H[1];if(u>.1&&u<1.15){c.fillStyle=COL.cream;c.strokeStyle=COL.ink;for(let i=0;i<9;i++){const k=(u*2.4+i/9)%1;c.globalAlpha=1-k;c.beginPath();c.arc(HX+110+Math.sin(i*2.3+u*4)*36*k+k*30,-95-k*150,14+k*34,0,7);c.lineWidth=5;c.stroke();c.fill();}c.globalAlpha=1;}
  }
  // dizzy villain: circling stars and a station board
  if(t>H[1]+.5&&t<q.c1[0]-.1){const a=goon(t);for(let i=0;i<4;i++){const w=t*6+i*1.57,x=a.x+20+Math.cos(w)*96,y=-90+Math.sin(w)*22;c.save();c.translate(x,y);c.rotate(w);c.beginPath();for(let j=0;j<10;j++){const r=j%2?9:21,z=j*.628;c.lineTo(Math.cos(z)*r,Math.sin(z)*r);}c.closePath();c.lineWidth=8;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=COL.cream;c.fill();c.restore();}}
  if(t>q.b2[0]-.1&&t<q.c1[0]){const k=back((t-q.b2[0]+.1)/.25)*(1-cl((t-q.c1[0]+.12)/.12));c.save();c.translate(245,-396);c.scale(k,k);c.fillStyle=COL.ink;c.fillRect(-120,50,12,44);c.fillRect(108,50,12,44);box(c,-165,-62,330,124,COL.cream);c.fillStyle=COL.ink;c.textAlign='center';c.textBaseline='middle';c.font='42px Anton';c.fillText('AGLA STATION',0,-33);c.fillStyle=COL.coral;c.font='62px Anton';c.fillText('CHAKKARPUR',0,24);c.restore();}
  burst(c,470,-20,t-H[2],210,COL.coral);big(c,t-H[2],'CHATAAK!',205,-150,118,COL.coral,-7,.75);oneSec(c,40,150,t-H[2]);
  if(t>q.LOOK&&t<q.d2[0]+.3){const k=back((t-q.LOOK)/.25)*(1-cl((t-q.d2[0]-.15)/.15));tag(c,'?',-265,-150,120,COL.cream,COL.ink,-8,k);}
  burst(c,PX+70,0,t-H[3],110,COL.yellow);oneSec(c,40,-120,t-H[3],92);
  for(const [i,x,y] of [[0,190,60],[1,130,-200],[2,190,100],[3,0,-150]] as number[][]){big(c,t-B[i],'TOOT GAYA!',x,y,i===3?112:104,COL.cream,-4,.62);}
  // dust
  {const u=t-B[3]-.35;if(u>0&&u<1.7)for(let i=0;i<26;i++){const k=cl((u-rnd(i,3)*.35)/1.25);if(k<=0||k>=1)continue;c.globalAlpha=(1-k)*.9;c.fillStyle=i%3?COL.cream:STEEL;c.beginPath();c.arc((rnd(i,1)-.5)*1050,G-20-k*(150+rnd(i,2)*330),50+k*90,0,7);c.fill();}c.globalAlpha=1;}
}
function rubble(c:C2,t:number){
  blocks(c,t,false);
  if(t>q.POP-.05){c.save();c.beginPath();c.rect(-900,-900,1800,900+G+30);c.clip();
    const h=back((t-q.POP)/.25),g=back((t-q.POP-.25)/.25),f=t-q.FAN,sq=f>0?Math.exp(-f*6)*26:0;
    const hp=[...P.stand],gp=[...P.stand],talk=(id:string)=>t>q[id][0]&&t<q[id][1]?Math.sin(t*22)*5:0;
    hp[1]=f>0?14:t>q.e2[0]?-6+talk('e2'):talk('e1')*.2+10;hp[2]=lerp(14,150,eo((t-q.e2[0]-.3)/.25)*(f>0?0:1));hp[3]=hp[2]+10;gp[1]=4+talk('e1');
    figure(c,HX,lerp(850,470,h)+sq,HS,1,hp,jugaad(t,{face:f>0?'dizzy':'grin'}));
    if(t>q.POP+.2)figure(c,215,lerp(900,510,g),GS,-1,gp,hammerGoon({face:f>0?'laugh':t>q.e2[0]+.5?'what':'shut'}));c.restore();}
  blocks(c,t,true);
}
// ---------- camera: time, look-at x, y, zoom
const K:number[][]=[[0,0,0,1.02],[q.a2[0]-.1,0,0,1.02],[q.a2[0]+.12,-40,20,1.09],[q.a3[0]+.1,-40,20,1.09],[q.a3[0]+.6,0,0,1],[H[1]-.1,0,0,1],[H[1]+.02,10,20,1.08],[B[1],10,20,1.08],[B[1]+.3,0,0,1],[q.c2[0],0,0,1],[q.c2[0]+.3,-40,20,1.12],[q.RUN,-20,20,1.12],[q.RUN+.4,0,0,1],
 [q.LOOK-.05,0,0,1],[q.LOOK+.3,-60,30,1.12],[H[3]-.1,-60,30,1.12],[B[3]-.1,-60,30,1.16],[B[3]+.1,0,0,1],[q.POP,0,0,1],[q.POP+.7,20,80,1.12],[q.FAN-.4,20,60,1.12],[END,0,60,1.16]];
const cam=(t:number)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],k=b[0]>a[0]?io((t-a[0])/(b[0]-a[0])):0;return [1,2,3].map(j=>lerp(a[j],b[j],k));};
function cards(c:C2,t:number){ // four things, each crossed out when it breaks
  const s=q.a3[0]-.1;if(t<s)return;
  for(let i=0;i<4;i++){const inn=back((t-s-i*.08)/.25);if(inn<=0)continue;const now=t>[s,q.EXIT,q.c2[0],q.d2[0]][i]&&t<B[i]+.4,b=t-B[i],known=i<3||t>q.d2[0]+.1;
    c.save();c.translate(-345+i*230,-590);const z=inn*(now?1.08:.94)*(b>0&&b<.2?1+.25*Math.sin(b/.2*Math.PI):1);c.scale(z,z);box(c,-98,-104,196,208,now?COL.yellow:COL.cream,10);
    c.save();if(!known){c.fillStyle=COL.ink;c.font='130px Anton';c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,6);}
    else if(i===0){c.translate(0,52);c.scale(.5,.5);umbrella(c,b>0?1:0);}
    else if(i===1){c.scale(.7,.7);lid(c);}
    else if(i===2){c.rotate(.3);c.scale(.95,.95);chappal(c);}
    else{box(c,-22,-82,44,164,COL.coral,7);for(let j=0;j<5;j++)box(c,-31,-70+j*31,62,14,COL.blue,4);}
    c.restore();
    if(b>0){const k=eo(b/.16);c.lineCap='round';for(const [w,col] of [[34,COL.ink],[20,COL.coral]] as [number,string][]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(-74,-78);c.lineTo(-74+148*k,-78+156*k);c.moveTo(74,-78);c.lineTo(74-148*k,-78+156*k);c.stroke();}}
    c.restore();}
}
function hud(c:C2,t:number){
  const out=q.a3[0]-.15,k=1-cl((t-out)/.12);
  if(k>0){if(t<q.a2[0]){tag(c,'HATHODA',0,-662,112,COL.coral,COL.cream,-3,1+.05*Math.max(0,1-t/.25));tag(c,'VS CHHATA?!',0,-521,112,COL.yellow,COL.ink,2,1+.05*Math.sin(t*9));}
    else{const e=back((t-q.a2[0])/.2);tag(c,'CAPTAIN',0,-672,100,COL.yellow,COL.ink,-3,k*e);tag(c,'JUGAAD',0,-530,136,COL.coral,COL.cream,2,k*back((t-q.a2[0]-.1)/.2));}}
  cards(c,t);
  if(t>H[0]+.03&&t<q.b1[0]-.05)tag(c,'1 SECOND LATE',0,-374,94,COL.yellow,COL.ink,-2,back((t-H[0]-.03)/.2)*(1-cl((t-q.b1[0]+.17)/.12)));
  if(t>q.FAN)tag(c,'TUNNNG!',150,-330,130,COL.yellow,COL.ink,-6,t-q.FAN<.12?1.5-.5*(t-q.FAN)/.12:1+.03*Math.sin(t*12));
}
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.blue);
  view.add(<Draw fn={c=>{const t=time(),[cx,cy,z]=cam(t),[sx,sy]=shake(t,[...H,B[3]+.35,B[3]+.6,q.FAN],24);
    c.save();c.translate(sx,sy);c.scale(z,z);c.translate(-cx,-cy);
    sky(c,t);const w=wall(t);if(w){house(c,t);roof(c);}
    c.fillStyle=COL.deep;c.fillRect(-1500,G,3000,1400);c.fillStyle=COL.ink;c.fillRect(-1500,G,3000,10);
    if(!w)rubble(c,t);
    if(t<B[3]+.9)pillar(c,t);
    if(w||t<q.FAN-.4)fan(c,t);
    const h=hero(t),g=goon(t);
    if(t<H[0]+.1){draw1(c,t,h,'h');draw1(c,t,g,'g');}else{draw1(c,t,g,'g');draw1(c,t,h,'h');}
    things(c,t);if(!w&&t>=q.FAN-.4)fan(c,t);fx(c,t);
    c.restore();hud(c,t);
  }}/>);
  const caps=captions(view,CAP,q,END,535);
  yield* all(time(END,END,linear),caps());
});
