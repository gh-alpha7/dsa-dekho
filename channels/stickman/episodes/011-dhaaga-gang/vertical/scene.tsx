import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {Pose,Skin,P,mix,run,joints,armTo,burst,tag,dust,floater,figure,zzz} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end,TAU=Math.PI*2,I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral;
const TIE:number[]=q.TIE,X:number[]=q.X,POP:number[]=q.POP,N=TIE.length,S=.31;
const SKY='#7A3CC9',SKY2='#5E27A8',FLOOR='#3A1670',PINK='#FF6FB5',YARN='#FFC83A';
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const ol=(c:C2,f:string,w=9)=>{c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const pl=(c:C2,p:V[],w:number,col:string)=>{c.lineCap=c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
// ---------- the gang: 0 = leader with the crown, 1-11 with caps
const CAPC=[YE,OR,'#36CFA8','#6CCBFF','#FFB347','#FF8FD0','#B8F04A',OR,'#36CFA8','#6CCBFF','#FFB347','#B8F04A'];
const skin=(i:number,o:Partial<Skin>={}):Skin=>({body:I,edge:CR,ink:CR,E:16,m:.25,hat:c=>{
  if(i===0){c.beginPath();c.moveTo(-46,-26);c.lineTo(-56,-96);c.lineTo(-26,-64);c.lineTo(0,-108);c.lineTo(26,-64);c.lineTo(56,-96);c.lineTo(46,-26);c.closePath();c.lineWidth=20;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=YE;c.fill();}
  else{c.beginPath();c.arc(0,-16,50,Math.PI,0);c.lineTo(74,-16);c.lineTo(74,-4);c.lineTo(-50,-4);c.closePath();c.lineWidth=9;c.strokeStyle=I;c.stroke();c.fillStyle=CAPC[i];c.fill();}},...o});
const HUSH:Pose=(()=>{const p=[...P.stand];const [a,b]=armTo(52,-46,1);p[2]=a;p[3]=b;return p;})();
const finger=(c:C2)=>{c.lineCap='round';for(const [w,k] of [[34,CR],[17,I]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(0,0);c.lineTo(-4,-44);c.stroke();}};
const CARRY:Pose=[8,-4,150,170,140,165,14,2,-12,-14],HANG:Pose=[0,-10,172,178,168,174,14,-10,-16,-26],WIPE:Pose=[-4,4,...armTo(30,-86,1),-14,-6,9,4,-9,-10] as Pose,THUMB:Pose=[-4,2,70,150,-14,-6,9,4,-9,-10],SALUTE:Pose=[-7,-8,...armTo(34,-78,1),-10,-4,5,3,-5,-5] as Pose;
const cheer=(t:number,i:number):Pose=>{const w=Math.sin(t*22+i)*14;return [-4,-10,158+w,176+w,-158-w,-176+w,14,-10,-14,-20];};
// ---------- the giant, asleep on his back. b = breath 0..1 (snore) up to 3 (before the sneeze)
const HX=-560,HY=-150,NX=HX+14,NY=HY-186;
const bump=(x:number)=>x>-430&&x<150?Math.sin(Math.PI*(x+430)/580):0;
const body=(x:number,b:number)=>x<-430||x>770?0:x<150?-(150+92*Math.pow(bump(x),.7)+b*62*bump(x)):-(150-(x-150)*.055);
/** what a tiny man stands on at x */
const top=(x:number,b:number)=>{let y=body(x,b);const d=x-HX;if(Math.abs(d)<150)y=Math.min(y,HY-Math.sqrt(150*150-d*d));if(x>715&&x<800)y=-250;return y;};
const noseY=(x:number,y:number)=>Math.abs(x-NX)<70?Math.min(y,NY+4-64*Math.sqrt(1-Math.pow((x-NX)/70,2))):y;
function giant(c:C2,t:number,b:number,o:{tw?:number,head?:number,mouth?:number,relax?:boolean}={}){
  c.save();c.lineJoin=c.lineCap='round';
  c.beginPath();c.roundRect(-800,-14,1680,44,20);ol(c,'#36CFA8',12);c.fillStyle='#1F9C7E';for(let i=0;i<14;i++)c.fillRect(-770+i*118,-6,54,28);
  // foot
  c.beginPath();c.roundRect(715,-250,86,240,42);ol(c,CR,14);
  const pts:V[]=[];for(let x=-425;x<=765;x+=17)pts.push([x,body(x,b)]);
  const path=()=>{c.beginPath();c.moveTo(-425,-12);pts.forEach(p=>c.lineTo(p[0],p[1]));c.lineTo(765,-12);c.closePath();};
  path();ol(c,CR,26);c.save();path();c.clip();c.fillStyle='#6CCBFF';c.fillRect(-460,-700,620,700);c.fillStyle='#FFFFFF';for(let i=0;i<7;i++){c.beginPath();const x=-420+i*88;c.moveTo(x,0);c.quadraticCurveTo(x+22,-200-b*60,x+(x+140)*.12*b,-600);c.lineTo(x+38+(x+140)*.12*b,-600);c.quadraticCurveTo(x+62,-200-b*60,x+38,0);c.fill();}
  c.fillStyle=COL.blue;c.fillRect(150,-400,640,400);c.strokeStyle='rgba(11,15,46,.5)';c.lineWidth=9;c.beginPath();c.moveTo(330,-62);c.lineTo(790,-62);c.stroke();c.restore();
  // arm in front
  for(const [w,k] of [[88,I],[64,'#6CCBFF']] as [number,string][])pl(c,[[-370,-92],[-190,-58],[-30,-50]],w,k);c.beginPath();c.arc(20,-48,40,0,TAU);ol(c,CR,13);
  // head
  c.save();c.translate(HX+130,HY+110);c.rotate((o.head??0));c.translate(-HX-130,-HY-110);
  c.beginPath();c.moveTo(HX-60,HY-138);c.quadraticCurveTo(HX-250,HY-110,HX-290,HY+40);c.quadraticCurveTo(HX-240,HY+130,HX-60,HY+140);c.closePath();ol(c,OR,14);c.beginPath();c.arc(HX-296,HY+66,38,0,TAU);ol(c,YE,12);
  c.beginPath();c.arc(HX,HY,150,0,TAU);ol(c,CR,14);
  c.save();c.beginPath();c.arc(HX,HY,143,0,TAU);c.clip();c.fillStyle=OR;c.fillRect(HX-160,HY-160,76,320);c.fillStyle=YE;c.fillRect(HX-94,HY-160,22,320);c.restore();
  const sq=o.mouth??0;c.strokeStyle=I;c.lineWidth=13;
  for(const y of[-84,18]){c.beginPath();if(sq>.8){c.moveTo(HX-44,HY+y-18);c.lineTo(HX-14,HY+y);c.lineTo(HX-44,HY+y+18);}else c.arc(HX-38,HY+y,22,-1.35,1.35);c.stroke();}
  c.fillStyle='#FFB9A0';c.beginPath();c.ellipse(HX+26,HY+36,20,30,0,0,TAU);c.fill();
  c.beginPath();const m=10+b*9+sq*26;c.ellipse(HX+82,HY-52,m,18+b*10+sq*30,0,0,TAU);c.fillStyle=I;c.fill();if(m>18){c.fillStyle=OR;c.beginPath();c.ellipse(HX+88,HY-46,m*.55,14+b*4,0,0,TAU);c.fill();}
  const tw=o.tw??0;c.save();c.translate(NX,NY+60);c.rotate(tw*.16);c.scale(1+tw*.13+b*.02,1-tw*.12+b*.03);c.beginPath();c.ellipse(0,-58,70,64,0,0,TAU);ol(c,'#FF9A7A',14);c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-26,-86,16,11,-.5,0,TAU);c.fill();
  c.fillStyle=I;c.beginPath();c.ellipse(46,-34,12+b*5,17+b*5,-.35,0,TAU);c.fill();c.restore();
  c.restore();c.restore();}
/** feather: base at 0,0. bend -1..1 */
function feather(c:C2,bend:number,s=1){c.save();c.scale(s,s);c.lineCap=c.lineJoin='round';const B=(u:number):V=>{const a=1-u,x=2*a*u*0+u*u*bend*120,y=2*a*u*-120+u*u*(-215+Math.abs(bend)*130);return [x,y];};
  const L:V[]=[],R:V[]=[];for(let k=0;k<=16;k++){const u=.22+.78*k/16,p=B(u),p2=B(Math.min(1.001,u+.01)),p1=B(u-.01),l=Math.hypot(p2[0]-p1[0],p2[1]-p1[1])||1,nx=-(p2[1]-p1[1])/l,ny=(p2[0]-p1[0])/l,w=40*Math.pow(Math.sin(Math.PI*Math.min(1,k/16*.93+.05)),.6)*(k%4===3?.72:1);L.push([p[0]+nx*w,p[1]+ny*w]);R.unshift([p[0]-nx*w,p[1]-ny*w]);}
  c.beginPath();[...L,...R].forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.lineWidth=20;c.strokeStyle=I;c.stroke();c.fillStyle=PINK;c.fill();const Q:V[]=[];for(let k=0;k<=12;k++)Q.push(B(k/12*.93));pl(c,Q,16,I);pl(c,Q,7,CR);c.restore();}
const peg=(c:C2,x:number,y:number,r:number)=>{c.save();c.translate(x,y);c.rotate(r);pl(c,[[0,-34],[0,16]],19,I);pl(c,[[0,-34],[0,16]],10,'#E9A24B');c.restore();};
const str=(c:C2,p:V[],w=9,col=YARN)=>{c.save();for(const [lw,k] of [[w+9,I],[w,col]] as [number,string][]){c.strokeStyle=k;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(p[0][0],p[0][1]);if(p.length===3)c.quadraticCurveTo(p[1][0],p[1][1],p[2][0],p[2][1]);else p.slice(1).forEach(a=>c.lineTo(a[0],a[1]));c.stroke();}c.restore();};
// ---------- breath
const breath=(t:number)=>{const s=.5-.5*Math.cos(t*TAU/1.3);if(t<7.55)return s;if(t<q.INH)return lerp(.5-.5*Math.cos(7.55*TAU/1.3),.2,io((t-7.55)/.3));if(t<q.HOLD)return .2+3*eo((t-q.INH)/2.6);if(t<q.SNZ)return 3.2;if(t<q.WHIRL)return lerp(3.2,-.4,eo((t-q.SNZ)/.12));return .5-.5*Math.cos((t-q.THUD)*TAU/1.5);};
const VR=520;
/** who ties thread j: men 1-10, then 1-4 again. Man 11 only bounces */
const who=(j:number)=>j<10?j+1:j-9;
type At={x:number,y:number,p:Pose,dir:number,rot?:number,fly?:boolean,face?:Skin['face'],thread?:number};
function place(i:number,t:number,b:number):At{
  if(i===11){const u=((t*1.55)%1),h=150*4*u*(1-u),x=-140;return {x,y:top(x,b)-h,p:h>40?[0,-6,150,170,-150,-170,40,-30,-40,20]:P.duck,dir:1,face:'laugh'};}
  let j=i-1,T=TIE[j];if(i<=4&&t>TIE[i-1]+.12){const j2=i+9;if(t<TIE[j2]+.0){const T2=TIE[j2],f=T2-.32,x0=X[i-1]+64,x1=X[j2]-130;
      if(t<f){const x=lerp(x0,x1,cl((t-T-.12)/(f-T-.12)));return {x,y:26,p:run(t*26+i),dir:1,face:'grin'};}
      const u=(t-f)/.32;return {x:lerp(x1,X[j2]+64,u),y:lerp(26,26,u)-4*u*(1-u)*330,p:HANG,dir:1,thread:j2,face:'grin'};}
    j=j2;T=TIE[j];}
  const f=T-.36;
  if(t<f){const x=X[j]-20+(t-f)*VR;return {x,y:x<-712?26:top(x,b),p:run(t*26+i*2),dir:1,face:'grin'};}
  if(t<T){const u=(t-f)/.36,y0=top(X[j]-20,b);return {x:lerp(X[j]-20,X[j]+64,u),y:lerp(y0,26,u)-4*u*(1-u)*190,p:HANG,dir:1,thread:j,face:'grin'};}
  const u=t-T;return {x:X[j]+64,y:26,p:t>q.DONE?cheer(t,i):u<.16?mix(P.duck,P.proud,u/.16):P.proud,dir:t>q.DONE&&i%2?-1:1,face:t>q.DONE?'laugh':'grin'};
}
const lastThread=(i:number)=>i<=4?i+9:i-1;
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(SKY);
  const night=(c:C2,t:number,cx:number,cy:number,z:number)=>{c.fillStyle=SKY;c.fillRect(-700,-1100,1400,2200);c.save();c.translate(-cx*z*.25,-cy*z*.25);c.fillStyle='rgba(255,243,220,.14)';c.beginPath();c.arc(190,-430,330,0,TAU);c.fill();c.fillStyle='#FFF3DC';c.beginPath();c.arc(190,-430,225,0,TAU);c.fill();c.fillStyle='#EAD9B4';for(const [x,y,r] of [[110,-500,38],[260,-380,54],[230,-560,24]]){c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
      c.fillStyle=CR;for(let i=0;i<26;i++){const r=3+4*rnd(i,4)*(.6+.4*Math.sin(t*4+i));c.beginPath();c.arc(-760+rnd(i)*1520,-1000+rnd(i,2)*1100,r,0,TAU);c.fill();}c.restore();
      c.save();c.scale(z,z);c.translate(-cx,-cy);c.fillStyle=SKY2;c.fillRect(-3000,-150,6000,190);c.fillStyle=I;c.fillRect(-3000,-164,6000,14);for(let x=-2900;x<3000;x+=150)c.fillRect(x,-150,12,170);c.fillStyle=FLOOR;c.fillRect(-3000,10,6000,2400);c.strokeStyle='rgba(255,243,220,.09)';c.lineWidth=8;for(let k=1;k<9;k++){c.beginPath();c.moveTo(-3000,10+k*k*22);c.lineTo(3000,10+k*k*22);c.stroke();}for(let x=-14;x<15;x++){c.beginPath();c.moveTo(x*150,10);c.lineTo(x*420,1500);c.stroke();}c.restore();};
  const cam=(t:number):V=>{const F=[HX+30,HY-238,1.95],W=[30,-300,.7],k=(a:V,b:V,u:number)=>a.map((v,i)=>i===2?v*Math.pow(b[2]/v,u):lerp(v,b[i],u));
    if(t<q.PULL)return [F[0],F[1],F[2]*(1+.03*t)];
    const A=[-300,-250,1.4],B=[470,-230,1.4],G=[HX+60,HY-230,1.9],C=[NX+6,NY-70,2.9],J=[-120,-390,.86],K=[HX+190,HY-260,1.3];
    if(t<2.0)return k(F,W,eo((t-q.PULL)/.4));if(t<q.DONE){const p=k(A,B,cl((t-2.2)/2.75));return k(W,p,io((t-1.9)/.35));}
    if(t<q.CLIMB)return k(B,W,eo((t-q.DONE)/.25));if(t<q.TW[0])return k(W,G,io((t-q.CLIMB)/.35));
    if(t<q.INH)return k(G,C,eo((t-q.TW[0])/.2));if(t<q.PHEW-.1)return k(C,J,io((t-q.INH)/.35));if(t<q.SNZ)return k(J,K,io((t-q.PHEW+.1)/.25));
    return k(K,[HX+160,HY-150,1.05],eo((t-q.SNZ)/.1));};
  const word=(c:C2,s:string,y:number,z:number,size:number,rot:number,f=OR,k=CR)=>tag(c,s,0,y,size,f,k,rot,z);
  function yard(c:C2,t:number){const [cx,cy,z]=cam(t),b=breath(t),sn=t>=q.SNZ;night(c,t,cx,cy,z);
    c.save();c.scale(z,z);c.translate(-cx,-cy);
    let tw=0;for(const k of q.TW)if(t>k&&t<k+.4)tw=Math.sin((t-k)*46)*(1-(t-k)/.4);if(t>q.INH&&t<q.HOLD)tw=.15*Math.sin(t*50);for(const k of q.STROKE)if(t>k&&t<k+.2)tw=.4*Math.sin((t-k)*32);
    const inh=t>q.INH&&t<q.SNZ,I2=cl((t-q.INH)/2.4);
    giant(c,t,b,{tw,head:sn?-.32*Math.exp(-(t-q.SNZ)*4)*Math.cos((t-q.SNZ)*9)-0:inh?-.1*I2:0,mouth:sn?1:inh?I2*.75*(t>q.HOLD?.55:1):0});
    const hold=t>q.HOLD,ft=hold?q.HOLD:t;
    // threads over the body
    if(!sn)for(let j=0;j<N;j++){if(t<TIE[j])continue;const x=X[j],y=body(x,b);if(t>POP[j])continue;const u=t-TIE[j],k=u<.25?Math.sin(u*60)*10*(1-u/.25):inh?Math.sin(t*70+j)*4*I2:0;
      str(c,[[x-6,y-8],[x+36+k,y*.5],[x+22,14]],inh?lerp(9,6,I2):9,inh?(Math.sin(t*30+j)>0&&I2>.2?OR:YARN):YARN);peg(c,x+22,16,.25+(inh?Math.sin(t*60+j)*.12*I2:0));}
    // pegs that popped
    if(inh)for(let j=0;j<N;j++){const u=t-POP[j];if(u>0&&u<.8){peg(c,X[j]+22-u*420,16-900*u+900*u*u,u*17);}}
    // dust and air going into the nose
    if(inh&&!hold){c.save();c.lineCap='round';for(let k=0;k<34;k++){const f=((t*1.5+rnd(k))%1),a=-1.25+rnd(k,2)*1.55,r=60+(1-f)*(1-f)*900;const tx=NX+56,ty=NY+22;c.globalAlpha=Math.min(1,f*4)*cl((1-f)*6)*I2;c.strokeStyle=CR;c.lineWidth=7;c.beginPath();c.moveTo(tx+Math.cos(a)*r,ty+Math.sin(a)*r);c.lineTo(tx+Math.cos(a)*(r+60*(1-f)+16),ty+Math.sin(a)*(r+60*(1-f)+16));c.stroke();}c.restore();}
    // men 1-11
    if(!sn)for(let i=11;i>=1;i--){
      if(t<q.PULL){if(i>4)continue;const X0=HX+[0,-122,-74,92,146][i]+t*22,x=Math.min(X0,HX+146);const p=[...CARRY];const s=Math.sin(t*11+i*2);p[6]=26*s;p[7]=26*s-14;p[8]=-26*s;p[9]=-26*s-14;figure(c,x,noseY(x,top(x,b)),S*.95,1,p,skin(i,{face:'what'}));continue;}
      const m=place(i,Math.min(t,q.TW[0]),b),lj=i===11?6:lastThread(i),pt=i===11?q.INH+.5:POP[lj]+.02;
      if(inh&&t>pt){const u=eo((ft-pt)/.5),x0=X[lj],y0=body(x0,b)-8,ph=ft*9+i*1.7,L=150+rnd(i,3)*70,gx=x0-L-(i===11?40:0),gy=y0-60-((i*73)%5)*62-(i===11?250:0);
        const sx=lerp(m.x,gx,u)+Math.sin(ph*1.7)*7,sy=lerp(m.y-326*S,gy,u)+Math.cos(ph)*13;const rot=Math.PI/2*u+Math.sin(ph)*.16;const map=floater(c,sx,sy,S,1,rot,HANG,skin(i,{face:hold?(t>q.PHEW?'grin':'what'):'scared'}));const h=map(joints(HANG).fF);
        str(c,[h,[(h[0]+x0)/2,(h[1]+y0)/2+16+Math.sin(ph*1.3)*12],[x0,y0]],8);continue;}
      const jump=t>q.DONE&&t<q.TW[0]?Math.abs(Math.sin(t*8.5+i*1.3))*62:0,fr=t>q.TW[0]+.05;
      if(m.thread!==undefined){const x0=X[m.thread];str(c,[[x0-6,body(x0,b)-8],[(x0+m.x)/2,Math.min(body(x0,b),m.y-430*S)-20],[m.x+6,m.y-455*S]],8);}
      figure(c,m.x,m.y-(fr?0:jump),S,m.dir,fr?P.stand:m.p,skin(i,{face:fr?'what':m.face}));}
    for(let j=0;j<N;j++){const u=t-TIE[j];if(u>=0&&u<.3)burst(c,X[j]+22,10,u,58);}
    if(t>q.PULL&&t<q.INH)zzz(c,HX+130,HY-150,t,1.2);
    // leader and feather
    const nose=NY-58-b*2;
    if(!sn){if(t<q.PULL)figure(c,NX+4,nose,S*1.45,1,HUSH,skin(0,{face:t%1.6>1.4?'shut':'what',held:finger,heldA:0}));
      else if(t<q.CLIMB){const x=-345,y=top(x,b),f=t>q.DONE+.05,w=Math.sin(t*12)*40;figure(c,x,y,S*1.1,1,f?[-6,-6,150,172,-40,-150,12,2,-12,-14]:[-4,0,120+w,150+w,-120+w,-150+w,8,3,-8,-8],skin(0,{face:f?'laugh':'grin',held:f?c2=>feather(c2,.12*Math.sin(t*9),1.5*back((t-q.DONE-.05)/.2)):undefined}));}
      else{const pl0=q.PLANT-.12,u=cl((t-q.CLIMB)/(pl0-q.CLIMB)),x=lerp(-345,NX-34,io(u)),on=cl((Math.abs(x-NX)<74?1:0)),y=u<1?Math.min(top(x,b),on?noseY(x,0):0)-Math.sin(u*Math.PI*5)*Math.sin(u*Math.PI*5)*16:noseY(NX-34,0)+3;
        const planted=t>=q.PLANT;
        if(!planted)figure(c,x,y,S*1.1,-1+2*(u>=1?1:0),u<1?[14,-8,150,172,120,160,...run(t*24).slice(6)]:P.smash,skin(0,{face:'fierce',held:c2=>feather(c2,.1,1.5)}));
        else{let bend=.18+.08*Math.sin(t*6);for(const k of q.STROKE){const w=(t-k)/.3;if(w>-1&&w<1)bend=Math.max(bend,.95*Math.cos(w*Math.PI/2));}if(inh)bend=lerp(bend,1.0+.05*Math.sin(ft*40),I2);
          const wob=t-q.PLANT<.4?Math.sin((t-q.PLANT)*40)*.12*(1-(t-q.PLANT)/.4):0;c.save();c.translate(NX+20,nose+8);c.rotate(wob);feather(c,bend,.68);c.restore();
          if(inh&&!hold&&I2>.12){const a=eo((I2-.12)/.2);floater(c,NX+14-lerp(60,-46,a),nose-lerp(54,34,a),S*1.1,-1,lerp(0,-1.25,a)*-1+Math.sin(t*30)*.09,[0,-10,...armTo(-20,-120,1),...armTo(-10,-110,1),20,-6,-14,-24] as Pose,skin(0,{face:'scared'}));}
          else{const x1=NX-44,p=t<q.TW[0]-.05?mix(P.proud,SALUTE,cl((t-q.PLANT-.15)/.12)):t<q.INH+.2?[12,46,30,60,-30,-50,9,4,-9,-10]:t<q.PHEW?P.stand:t<q.PHEW+.33?WIPE:THUMB;
            figure(c,x1,noseY(x1,0)+3,S*1.1,1,p as Pose,skin(0,{face:t<q.TW[0]?'grin':t<q.PHEW?'what':'grin',held:t>=q.PHEW+.33?finger:undefined}));}}}}
    c.restore();
    if(t<q.PULL){word(c,'SHHH!',-625,1-io((t-1.12)/.16)+.0*t,230,-3+Math.sin(t*5)*1.2,YE,I);}
    for(const k of q.TW)if(t>k&&t<k+.35){c.save();c.lineCap='round';c.strokeStyle=YE;c.lineWidth=16;for(const s of[-1,1])for(let r=0;r<3;r++){const a=(r-1)*.35+(s<0?Math.PI:0);c.beginPath();c.moveTo(Math.cos(a)*(330+(t-k)*200),80+Math.sin(a)*330);c.lineTo(Math.cos(a)*(410+(t-k)*200),80+Math.sin(a)*410);c.stroke();}c.restore();}
    if(sn){const u=t-q.SNZ;
      c.save();c.translate(-200,40);for(let i=0;i<18;i++){const a=-1.5+i*.12,r0=80+u*600,g=c;g.fillStyle=i%2?CR:'#BDEBFF';g.beginPath();g.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);g.lineTo(Math.cos(a-.035)*2000,Math.sin(a-.035)*2000);g.lineTo(Math.cos(a+.035)*2000,Math.sin(a+.035)*2000);g.fill();}c.restore();
      for(let i=0;i<12;i++){const a=-1.45+i*.125,r=60+u*(2100+rnd(i)*700),s=.3+u*1.7;const x=-200+Math.cos(a)*r,y=40+Math.sin(a)*r;str(c,[[x-Math.cos(a)*260,y-Math.sin(a)*260+40],[x-Math.cos(a)*120,y-Math.sin(a)*120-40],[x,y]],11,i%2?YARN:OR);floater(c,x,y,s,1,a+u*13+i,cheer(t,i),skin(i,{face:'scared'}));}
      if(u<.09){c.fillStyle='#FFF';c.globalAlpha=1-u/.12;c.fillRect(-700,-1100,1400,2200);c.globalAlpha=1;}
      word(c,'AACHHOO!',-560,back(u/.16)*(1+.02*Math.sin(t*60)),208,-5);}
  }
  // ---------- the ball. gang members around the edge: [angle, head outside?]
  const RIM:[number,number][]=[[-2.75,1],[-2.2,1],[-1.75,0],[-1.2,1],[-.7,1],[-.2,1],[.3,0],[.75,1],[1.45,0],[2.15,1],[2.7,0]],R=285;
  const ST=Array.from({length:46},(_,i)=>({a:rnd(i,5)*Math.PI,k:rnd(i,6)*.86+.1,o:(rnd(i,7)-.5)*1.1,c:i%5===0?OR:i%5===2?'#FFE08A':i%2?YARN:'#F2A81D'}));
  function ball(c:C2,x:number,y:number,rot:number,k:number,t:number,o:{sq?:number,look?:number,hush?:number,calm?:boolean}={}){
    c.save();c.translate(x,y);const s=o.sq??0;c.scale(1+s*.16,1-s*.2);c.rotate(rot);
    RIM.forEach(([a,out],n)=>{const i=n+1,wob=o.calm?Math.sin(t*3+n)*.04:Math.sin(t*13+n)*.12,rr=lerp(430,out?R+4:R+26,io(k)),px=Math.cos(a)*rr,py=Math.sin(a)*rr,lk=o.look??0;
      const dir=Math.cos(a)>0?(lk>.5?-1:1):(lk>.5?1:-1);const p:Pose=out?[0,lk*-26,120+wob*160,150,-120-wob*160,-150,10,2,-10,-6]:[0,0,20,20,-20,-20,14+wob*180,-6,-18-wob*180,-24];
      floater(c,px,py,.58,dir,(out?a+Math.PI/2:a-Math.PI/2)+wob*.6,p,skin(i,{face:lk>.5?'scared':'dizzy',E:13}));});
    const disc=io(k*1.15-.15);if(disc>0){c.beginPath();c.arc(0,0,R*disc,0,TAU);c.lineWidth=16;c.strokeStyle=I;c.stroke();c.fillStyle='#D98A12';c.fill();}
    c.save();if(k>=1){c.beginPath();c.arc(0,0,R-2,0,TAU);c.clip();}
    ST.forEach((g,i)=>{const z=cl(k*ST.length*1.1-i);if(z<=0)return;c.save();c.rotate(g.a+(k<1?(1-k)*3:0));const r=R*lerp(1.5,1,io(k));c.lineCap='round';for(const [w,cc] of [[25,'rgba(11,15,46,.55)'],[17,g.c]] as [number,string][]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();c.ellipse(0,0,r*.985,r*g.k,0,Math.PI*(i%2),Math.PI*(i%2)+Math.PI*z);c.stroke();}c.restore();});c.restore();
    // the leader, upside down in the middle, threads over him
    if(k>=.8){c.fillStyle='rgba(60,20,40,.42)';c.beginPath();c.ellipse(0,40,150,205,0,0,TAU);c.fill();}
    const kk=io(k),h=o.hush??0,lp=mix([0,0,60+Math.sin(t*12)*16,120,-60,-120,20,-6,-20,-20],HUSH,h);
    floater(c,0,lerp(-430,52,kk),.86,1,Math.PI+(o.calm?Math.sin(t*2.4)*.05:0),lp,skin(0,{E:12,face:h>.5?'what':(o.look??0)>.5?'scared':'dizzy',held:h>.5?finger:undefined}));
    if(k>=.8)for(const [y0,y1,cc] of [[-128,-92,OR],[-78,-104,'#FFE08A'],[-40,-20,YARN],[6,-22,OR]] as [number,number,string][])str(c,[[-150,y0],[0,(y0+y1)/2-22],[150,y1]],15,cc);
    c.restore();}
  function whirl(c:C2,t:number){const u=(t-q.WHIRL)/(q.THUD-q.WHIRL);c.fillStyle=SKY;c.fillRect(-700,-1100,1400,2200);c.save();c.rotate(t*2.4);for(let i=0;i<20;i++){c.rotate(TAU/20);c.fillStyle=i%2?SKY2:'rgba(255,243,220,.16)';c.beginPath();c.moveTo(0,0);c.lineTo(1500,-120);c.lineTo(1500,120);c.fill();}c.restore();
    c.save();c.translate(0,-40);c.rotate(t*9);c.lineCap='round';for(let s=0;s<3;s++){const pts:V[]=[];for(let k=0;k<70;k++){const a=k*.13+s*TAU/3,r=lerp(150,900,k/70)*(1.15-.35*u);pts.push([Math.cos(a)*r,Math.sin(a)*r]);}pl(c,pts,26,I);pl(c,pts,15,s?YARN:OR);}c.restore();
    ball(c,Math.sin(t*20)*12,-40+Math.cos(t*17)*12,t*11,cl(u*1.05),t);
    const f=t*7;c.save();c.translate(Math.cos(f)*430,-40+Math.sin(f)*430);c.rotate(f*1.3);feather(c,.4,1.1);c.restore();}
  const BY=205;
  function after(c:C2,t:number){const dk=cl((t-q.BELL+.25)/.3),z=.66;night(c,t,40,-60+0,z);c.save();c.translate(0,-120);c.scale(z,z);c.translate(-40,60);giant(c,t,breath(t));zzz(c,HX+130,HY-150,t,1.6);c.restore();
    if(dk>0){c.fillStyle=`rgba(11,8,40,${.8*dk})`;c.fillRect(-700,-1100,1400,2200);}
    const duck=io((t-q.DUCK)/.3),wig=t>q.DUCK+.25?Math.sin((t-q.DUCK)*19)*20:0,cx=wig,cy=lerp(-330,-215,duck),fc=eo((t-q.FACE)/.35),op=back((t-q.BELL-.1)/.18)*(t>q.BELL+.42&&t<q.BELL+.5?.1:1),pu=io((t-q.FACE-.4)/.3);
    if(t>q.BELL+.1){
      if(duck>0){c.save();c.globalAlpha=1;const s=Math.sin(t*19)*60;for(const [w,k] of [[96,I],[70,'#8E97C4']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(230+wig,-200);c.bezierCurveTo(330+wig,-420,300+s*.5,lerp(-300,-560,duck),380+s*.8,lerp(-300,-690,duck));c.stroke();}c.restore();}
      c.save();c.translate(cx,cy);c.scale(1+duck*.05,1-duck*.06);
      if(fc>0){c.globalAlpha=fc;for(const s of[-1,1]){c.beginPath();c.moveTo(s*330,-60);c.lineTo(s*330,-380);c.lineTo(s*110,-240);c.closePath();ol(c,'#8E97C4',18);c.beginPath();c.moveTo(s*295,-120);c.lineTo(s*297,-310);c.lineTo(s*165,-215);c.closePath();c.fillStyle='#FF9FB8';c.fill();}
        c.beginPath();c.ellipse(0,0,385,275,0,0,TAU);ol(c,'#8E97C4',18);c.fillStyle='#646DA0';for(const x of[-70,0,70]){c.beginPath();c.roundRect(x-15,-262+Math.abs(x)*.25,30,92,15);c.fill();}
        c.fillStyle=CR;c.beginPath();c.ellipse(0,130,170,110,0,0,TAU);c.fill();c.fillStyle='#FF7C9C';c.beginPath();c.moveTo(-36,58);c.lineTo(36,58);c.lineTo(0,96);c.closePath();ol(c,'#FF7C9C',8);
        c.strokeStyle=CR;c.lineWidth=9;c.lineCap='round';for(const s of[-1,1])for(let k=0;k<3;k++){c.beginPath();c.moveTo(s*190,88+k*30);c.lineTo(s*(440+k*6),44+k*52);c.stroke();}c.globalAlpha=1;}
      for(const s of[-1,1]){c.save();c.translate(s*175,-40);c.scale(1,Math.max(.03,op));c.beginPath();c.arc(0,0,108,0,TAU);ol(c,'#FFE03A',16);c.fillStyle=I;c.beginPath();c.ellipse(-s*lerp(0,8,pu),26*pu+8,lerp(17,86,pu),lerp(82,88,pu),0,0,TAU);c.fill();if(pu>.4){c.fillStyle='#FFF';c.beginPath();c.arc(-30,-26,24*pu,0,TAU);c.arc(28,34,11*pu,0,TAU);c.fill();}c.restore();}
      c.restore();}
    // ball in front
    const f=t-q.THUD,y=f<0?0:f<.0?0:BY-(f<.42?Math.sin(cl((f-.08)/.34)*Math.PI)*90:0),sq=f<.1?1-f/.1:f>.42&&f<.6?.5*(1-(f-.42)/.18):0,rot=f<.9?-.9*(1-eo(f/.9)):t>q.BELL?Math.sin(t*28)*.008:0;
    c.fillStyle='rgba(11,8,40,.5)';c.beginPath();c.ellipse(0,BY+R+14,330,40,0,0,TAU);c.fill();
    const lk=t>q.BELL+.45?1:0;ball(c,0,y+sq*30,rot,1,t,{sq,calm:true,look:lk,hush:io((t-q.HUSH)/.16)});
    dust(c,0,BY+R+20,f,2.6);
    // feather comes down on top
    const fu=cl((t-q.THUD-.1)/(q.FLAG-q.THUD-.1)),lx=Math.sin(fu*9)*230*(1-fu),ly=lerp(-980,BY-R+16,fu*fu*.4+fu*.6);if(t>q.THUD+.1){c.save();c.translate(lx,ly);c.rotate(Math.cos(fu*9)*.7*(1-fu)+(t>q.FLAG?Math.sin((t-q.FLAG)*22)*.16*Math.exp(-(t-q.FLAG)*4):0));feather(c,.25+.1*Math.sin(t*5)+(t>q.PAW?.1:0),1.05);c.restore();}
    // paw
    const pw=back((t-q.PAW)/.3);if(t>q.PAW){const d=cl((t-q.DROP)/.3),px=lerp(560,265,cl(pw))-60*d*d,py=lerp(-60,-520,cl(pw))+Math.sin(t*14)*10*(1-d)+300*d*d*d;c.save();c.translate(px,py);c.rotate(lerp(.25,-.1,d));for(const [w,k] of [[236,I],[202,'#8E97C4']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(260,80,560,420);c.stroke();}
      c.beginPath();c.arc(0,0,128,0,TAU);ol(c,CR,17);c.fillStyle='#FF9FB8';c.beginPath();c.ellipse(-4,34,52,42,0,0,TAU);c.fill();for(const k of[-1,0,1]){c.beginPath();c.ellipse(k*56-4,-42-(k?0:18),22,26,0,0,TAU);c.fill();}c.restore();}
  }
  view.add(<Draw fn={c=>{const t=time();c.save();const HIT:[number,number][]=[...TIE.map(a=>[a,5] as [number,number]),[q.PLANT,16],[q.TW[0],8],[q.TW[1],10],[q.SNZ,46],[q.THUD,30]];let sx=0,sy=0;for(const [h,a] of HIT){const u=t-h;if(u>=0&&u<.34){const k=a*Math.pow(1-u/.34,2);sx+=Math.sin(u*95)*k;sy+=Math.cos(u*78)*k;}}if(t>q.INH&&t<q.HOLD){const k=5*cl((t-q.INH)/2.5);sx+=Math.sin(t*80)*k;sy+=Math.cos(t*67)*k;}c.translate(sx,sy);
    if(t<q.WHIRL)yard(c,t);else if(t<q.THUD)whirl(c,t);else after(c,t);
    for(const a of[q.WHIRL,q.THUD]){const w=1-Math.abs(t-a)/.07;if(w>0){c.globalAlpha=w*.8;c.fillStyle='#FFF';c.fillRect(-700,-1100,1400,2200);c.globalAlpha=1;}}
    c.restore();}}/>);
  yield* time(END,END,linear);
});
