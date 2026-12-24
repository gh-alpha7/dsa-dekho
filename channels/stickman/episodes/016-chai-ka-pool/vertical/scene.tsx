import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {P,Pose,mix,run,joints,armTo,burst,tag,dust,zzz,shake,singhBody16,singhHead16,arm16,hand16,tiny16,glass16,gw16,spoon16,match16,biscuit16,kettle16,TEA,Mouth16,Skin} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end,I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral;
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const talk=(id:string,t:number)=>t>q[id][0]&&t<q[id][1];
const inL=(id:string,k:number)=>lerp(q[id][0],q[id][1],k);
const ramp=(t:number,a:number,b:number)=>cl((t-a)/(b-a));
const CAP:Cap[]=[
 ['a1',0,'OYE *PEHELWAN!*'],['a1',.38,'DUM HAI TOH HUM *12* SE LAD!'],
 ['a2',0,'*KAUN* BOLA?'],
 ['b1',0,'*SOMWAAR* KO'],['b1',.26,'ISKI TAAQAT *ZERO* HOTI HAI'],['b1',.8,'*HAMLA!*'],
 ['b2',0,'PAR SOMWAAR TOH...'],['b2',.55,'*KAL THA!*'],
 ['c1',0,'*BACHAAO!*'],['c1',.32,'ARRE?'],['c1',.48,'YE TOH *SWIMMING POOL* HAI!'],
 ['c2',0,'AUR *MEETHA* BHI!'],['c2',.6,'*PI JAAO!*'],
 ['d1',0,'*MERI CHAI?!*'],
 ['d2',0,'PAR AAJ TOH...'],['d2',.45,'*MANGALWAR* HAI'],
 ['d3',0,'BINA *CHAI* KE'],['d3',.42,'HAR DIN *SOMWAAR* HAI!'],
 ['e1',0,'YE LO PEHELWAN'],['e1',.5,'*DOOSRI CHAI!*'],
 ['e2',0,'*JALDI PIYO!*'],['e2',.4,'WARNA YE *HUMEIN* PI JAAYEGA!'],
 ['e3',0,'MAIN TOH...'],['e3',.34,'*COFFEE* PEETA HOON'],
];
const GX=330,GY=330,S=.27,TOPL=430,CALX=930,CALY=-430;   // glass, size of the men, full level, calendar
// ---------- tea level above the base of the glass
const level=(t:number)=>t<q.DR0?TOPL+(t>q.SLAP?10*ramp(t,q.PLOP[0],q.PLOP[11]):0):t<q.POUR+.12?lerp(TOPL+10,20,Math.pow(ramp(t,q.DR0,q.DR1),1.1)):lerp(20,514,ramp(t,q.POUR+.12,q.FULL));
const belly=(t:number,i:number)=>i===5?0:back(ramp(t,q.DR0+.1+i*.03,q.DR1+.05))*(t>q.DR0?1:0);
// ---------- camera: [time it is reached, x, y, zoom, seconds of travel]
const K:[number,number,number,number,number][]=[
 [0,-20,-70,1.0,0],[q.a1[1],-30,-70,1.06,q.a1[1]],
 [q.a2[0]+.3,-40,-70,1.08,.3],[q.SINK+.35,-80,60,1.2,.35],[q.b1[0]+.3,-130,120,1.42,.35],
 [q.ATT+.45,-400,215,1.75,.4],[q.b2[0]+.05,-240,10,1.12,.25],
 [q.CAL+.24,CALX-70,CALY+20,1.25,.26],[q.GNG+.1,-225,170,2.15,.2],[q.SLAP-.12,-215,170,2.25,.7],
 [q.SLAP+.02,-10,-120,.9,.14],[q.PLOP[0]-.1,40,-170,.88,.5],
 [q.IN+.25,GX,-120,2.75,.25],[q.DR0+.1,GX,-135,2.95,3.4],[q.DR1,GX,150,2.5,q.DR1-q.DR0-.1],[q.LOOM+.2,GX,70,1.8,.25],
 [q.DEF+.15,0,-30,.93,.3],[q.d2[0],10,60,1.1,.35],[q.d2[1]-.1,-40,90,1.45,2.0],
 [q.WIN+.2,GX,185,2.75,.22],[inL('d3',.4),GX,190,2.85,.8],[inL('d3',.4)+.16,GX-34,190,3.5,.16],[q.d3[1]+.1,GX,190,2.75,.3],[q.e1[0]+.05,10,-110,.86,.35],
 [q.POUR+.35,GX-40,-60,1.22,.35],[q.PUFF+.2,-10,-110,.88,.25],[q.LIFT+.1,10,-120,.92,.5],
];
const cam=(t:number):V=>{if(t>=q.RIM){const k=io(ramp(t,q.e3[0]-.15,q.e3[0]+.4)),z=2.6*(1+.012*(t-q.RIM));return [GX+12*k,-276+12*k,lerp(z,3.2+.05*(t-q.e3[0]),k)];}
  let p=[K[0][1],K[0][2],K[0][3]];for(const [a,x,y,z,d] of K){if(t<a-d)break;const u=d?io((t-a+d)/d):1;p=[lerp(p[0],x,u),lerp(p[1],y,u),p[2]*Math.pow(z/p[2],u)];}return p;};
// ---------- the spoon, a seesaw on the sugar cube
const SX=-90,SY=238;
const seesaw=(t:number)=>t<q.b2[0]+.1?.02*Math.sin(t*5):t<q.SLAP?-.39*eo(ramp(t,q.b2[0]+.1,q.b2[0]+.4))+.012*Math.sin(t*22):t<q.IN?lerp(-.39,.39,eo((t-q.SLAP)/.07)):.39;
const onSpoon=(x:number,t:number)=>SY-12+(x-SX)*Math.tan(seesaw(t));
// ---------- men on the table
const FORM:V[]=[[SX,0],[-430,345],[-360,345],[-290,345],[-220,345],[-20,386],[-395,386],[-320,386],[-245,386],[-170,386],[-95,386],[-155,345]];
const PILE:V[]=[[1,2],[0,0],[1,0],[2,0],[3,0],[4,0],[0,1],[1,1],[2,1],[3,1],[0,2],[2,2]];
const pile=(i:number,t:number):V=>{const [k,r]=PILE[i],x=-303+k*36+r*18;return [x,onSpoon(x,t)-r*62];};
const RAM=[1,2,3,4];
const atk=(i:number):V=>i===0?[SX,0]:RAM.includes(i)?[-385+(i-1)*52,352]:i===5?[-300,410]:i===6?[-462,412]:i===7?[-500,430]:i===8?[-425,430]:i===9?[-378,414]:i===10?[-540,414]:[-340,432];
const tooth=(c:C2)=>{c.lineCap='round';for(const [w,k] of [[26,I],[12,'#F2C98A']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(0,40);c.lineTo(0,-190);c.stroke();}};
const cheer=(t:number,i:number):Pose=>{const w=Math.sin(t*20+i)*14;return [-4,-10,158+w,176+w,-158-w,-176+w,14,-10,-14,-20];};
const FOLD:Pose=[-4,-8,34,128,26,120,82,8,72,2],SIT0:Pose=[-6,2,40,96,-40,-60,82,8,72,2],CARRY:Pose=[10,-2,60,96,50,92,20,0,-20,-24];
const PALM:Pose=(()=>{const p=[...P.stand];p[0]=6;p[1]=16;const [a,b]=armTo(34,-62,1);p[2]=a;p[3]=b;return p;})();
function menTable(c:C2,t:number){
  const order=[1,2,3,4,11,0,5,6,7,8,9,10];
  // spoon and cube
  for(const i of order){const ph=t*24+i*2;let x=0,y=0,p:Pose=P.guard,dir=1,face:Skin['face']='fierce',held:((c:C2)=>void)|undefined=i===0?undefined:i%3===0?undefined:tooth,ha=20,sp:number|undefined;
    const T0=q.SLAP+.03+i*.012;
    if(t>=T0){const T1=q.PLOP[i];if(t>=T1)continue;const u=(t-T0)/(T1-T0),a=pile(i,q.SLAP-.01),b=[GX+SL[i][0],GY-TOPL];x=lerp(a[0],b[0],u);y=lerp(a[1],b[1]+50,u)-4*u*(1-u)*(400+rnd(i)*420);tiny16(c,i,x,y,S*lerp(1,1.35,Math.sin(u*Math.PI)),1,cheer(t*1.3,i),{face:'scared',spin:u*Math.PI*(3+i%3)});continue;}
    if(t>=q.b2[0]+.05){[x,y]=pile(i,t);const lookR=t>q.CAL;p=mix(P.stand,P.tremble,t>q.GNG+.35?.45:0);p=[...p];p[2]+=Math.sin(t*40+i)*3;dir=1;face=t>q.GNG+.3?'scared':'what';held=undefined;if(!lookR)p[1]=-14;}
    else if(t>=q.ATT&&i!==0){const st=q.ATT+rnd(i,3)*.12,k=ramp(t,st,st+.5),a=FORM[i],b=atk(i);x=lerp(a[0],b[0],k);y=lerp(a[1],b[1],k);dir=-1;
      if(k<1){p=run(ph);}
      else if(RAM.includes(i)){const r=ram(t);x+=r;p=t>q.SNAP?P.stand:mix(CARRY,run(ph),.5);if(t<=q.SNAP)p=[14,-6,62,98,50,94,...run(ph).slice(6)];face=t>q.SNAP?'what':'fierce';}
      else if(i===6||i===10){const s=Math.sin(t*26+i);p=s>0?P.punch:P.wind;dir=i===10?1:-1;y-=0;}
      else{p=mix(P.smash,P.hold??P.smash,0);p=[4,-14,140+Math.sin(t*28+i)*22,150+Math.sin(t*28+i)*22,60,120,20,2,-22,-28];ha=-20;}
      if(RAM.includes(i)||i===6||i===10)held=undefined;}
    else{const f=FORM[i];x=f[0];y=i===0?onSpoon(x,t):f[1];const hop=Math.abs(Math.sin(t*7+i*1.7))*9;y-=i?hop:t<q.a1[1]?Math.abs(Math.sin(t*9))*34:0;p=mix(P.guard,P.wind,.5+.5*Math.sin(t*6+i*1.3));dir=i===0||x<-200?1:-1;
      if(i===0){const tk=talk('a1',t)||talk('b1',t);const w=Math.sin(t*15)*12;p=t<q.a1[1]?[-10,-20,130+w,150+w,-60,-150,18,2,-20,-24]:t<q.b1[0]?[-4,-20,40,150,-40,-150,14,4,-14,-16]:t<q.ATT?[4,-6,70+w,110+w*2,-46,-140,12,2,-12,-14]:[16,0,-1,-1,0,0,30,0,-24,-30].map((v,k)=>k===2||k===3?92:k===4?-40:k===5?40:v) as Pose;dir=t>q.ATT?-1:1;face=tk&&Math.sin(t*26)>0?'laugh':'fierce';}
      else if(t>q.SINK&&t<q.ATT){p=[...p];p[1]=-18;face=t<q.b1[0]+.2?'what':'fierce';}
      if(i===1&&t<q.ATT)held=undefined;}
    tiny16(c,i,x,y,S*(i===0&&t<q.b2[0]?1.25:1),dir,p,{face,held,heldA:ha,spin:sp});}
  // the matchstick
  if(t<q.b2[0]+.05){if(t<q.ATT){c.save();c.translate(-478,150);c.rotate(1.48);match16(c,215);c.restore();}
    else if(t<q.ATT+.3){const u=ramp(t,q.ATT,q.ATT+.3);c.save();c.translate(lerp(-478,-358,u),lerp(150,287,u));c.rotate(lerp(1.48,0,u));match16(c,230);c.restore();}
    else if(t<q.SNAP){c.save();c.translate(-428+ram(t),287);match16(c,250);c.restore();}
    else{const u=t-q.SNAP;for(const k of[0,1]){c.save();c.translate(-420+k*130+(k?1:-1)*u*60,Math.min(k?372:396,287-420*u+1500*u*u));c.rotate((k?1:-1)*Math.min(u*7,k?2.9:3.3));c.beginPath();if(k){c.beginPath();c.moveTo(0,-8);c.lineTo(112,-8);c.lineTo(112,8);c.lineTo(10,8);c.closePath();c.lineWidth=12;c.strokeStyle=I;c.stroke();c.fillStyle='#F2C98A';c.fill();}else match16(c,110);c.restore();}}}
}
const ram=(t:number)=>{let r=70;for(const h of[q.TOK,q.SNAP]){const u=t-h;if(u>-.3&&u<=0)r=lerp(80,-22,Math.pow((u+.3)/.3,2));else if(u>0&&u<.18&&h===q.TOK)r=lerp(-22,80,eo(u/.18));}if(t>q.SNAP)r=lerp(-22,60,eo((t-q.SNAP)/.2));return r;};
// ---------- men in the glass: [x, 0 back row / 1 front row]
const SL:V[]=[[-86,1],[-112,0],[-66,0],[-22,0],[24,0],[56,1],[68,0],[108,0],[-44,1],[-4,1],[110,1],[-116,1]];
const ORD=[1,2,3,4,6,7,11,8,9,10,0,5];
function menGlass(c:C2,t:number){const L=level(t),rim=t>=q.RIM,flood=t>=q.POUR;
  const srf=GY-L;
  for(const i of ORD){if(t<q.PLOP[i])continue;const [dx,row]=SL[i],u=t-q.PLOP[i],b=belly(t,i),floor=GY-26-(row?0:20);
    let x=GX+dx*(gw16(L)/168)*1.02,sub=flood?lerp(56,34,cl((t-q.POUR)/.8)):56,y=Math.min(floor,srf+sub+(row?12:-8)+Math.sin(t*5+i*1.9)*5);const onF=y>=floor-1;
    let p:Pose=P.stand,dir=dx>0?-1:1,face:Skin['face']='grin',spin=0,cheek=0;const w=Math.sin(t*13+i*2);
    if(i===5){ // the only one who does not drink
      const gx=rim?lerp(GX+56,GX+14,io(ramp(t,q.RIM,q.TURN))):x;let by=Math.min(GY-34,srf+4+Math.sin(t*4.4)*5),bx=gx,br=Math.sin(t*3.3)*.06;if(flood&&t<q.FULL+.25){const a=t*11;bx=GX+Math.cos(a)*70;br=Math.sin(a)*.25;}
      const on=t>q.CALM-.1;
      if(!on){tiny16(c,i,bx,by+50,S,-1,cheer(t,i),{face:'scared'});biscuit16(c,GX+20,by-2,br);continue;}
      const hop=eo(ramp(t,q.CALM-.1,q.CALM+.25));biscuit16(c,bx,by,br);const shy=t>q.e3[0]-.1,away=t>q.TASTE&&t<q.e2[0];
      let pp=away||rim&&!shy?FOLD:shy?mix(SIT0,[8,12,24,70,-18,-30,82,8,72,2],.7):SIT0;pp=[...pp];if(away)pp[1]=-16;if(shy)pp[3]+=w*8;const fc:Skin['face']=t<q.TASTE?'grin':talk('e3',t)?(Math.sin(t*24)>0?'what':'grin'):rim?(shy?'grin':'what'):'shut';
      tiny16(c,i,bx,by+lerp(46,3,hop),S*(rim?1.12:1),away?1:-1,pp,{face:fc,spin:br});continue;}
    if(t<q.CALM){p=cheer(t*1.4,i);face='scared';y+=w*9;}
    else if(t<q.PARTY-.35){p=i%2?P.stand:P.shrug??P.stand;face='what';}
    else if(t<q.DR0){face='laugh';p=cheer(t*.8,i);
      if(i===1||i===10){const f=((t-q.PARTY+(i===1?.95:.4))%1.15)/1.15,sd=i===1?-1:1;if(t>q.PARTY-.1&&t<q.DR0-.2){const ff=cl(f/.72);x=GX+sd*lerp(80,dx*sd,ff);y=lerp(GY-560,srf+60,ff)-4*ff*(1-ff)*120;spin=-sd*ff*Math.PI*2;p=ff<1?[40,20,150,160,140,150,80,-50,70,-60]:cheer(t,i);if(ff<1){tiny16(c,i,x,y,S,-sd,p,{face,spin});continue;}}}
      if(i===3||i===6){p=[0,-6,178+0*w,180,-178,-180,20+w*14,0,20-w*14,0];spin=(i===3?-1:1)*1.45;y-=14;x+=Math.sin(t*2.4+i)*22;}
      if(i===0){p=t<q.c2[0]-.2?[-8,-10,40,168,-40,-168,8,4,-8,-8]:t<q.DR0?[4,8,...armTo(26,-58,1),-30,-60,8,4,-8,-8] as Pose:p;face=talk('c1',t)||talk('c2',t)?(w>0?'laugh':'grin'):'laugh';if(t>q.c2[0]-.2&&t<q.TASTE+.15)face='what';}}
    else if(t<q.DR1+.05){const s=Math.sin(t*24+i);p=[onF?62:44,-24+s*8,70,120,60,110,20,-20,-10,-40];cheek=.6+.4*s;face='shut';}
    else if(t<q.POUR+.15){face=t<q.WIN-.1?(t<q.DEF?'scared':'what'):'laugh';p=t<q.WIN-.1?P.stand:cheer(t,i);if(t>q.WIN-.1){y-=Math.abs(Math.sin(t*7+i*1.3))*46;}if(t>q.LOOM-.1&&t<q.DEF){p=[...P.tremble];p[2]+=w*4;p[1]=-26;}
      if(i===0&&talk('d3',t)){p=[-8,-10,130+w*12,150+w*14,-50,-140,14,4,-14,-16];face=w>0?'laugh':'grin';}if(t>q.OUT-.1){p=[...P.stand];p[1]=-40;face='what';}}
    else if(t<q.FULL+.25){const a=t*11+i*.52;x=GX+Math.cos(a)*(40+(i%3)*32);y=srf+30+Math.sin(a)*24+(i%4)*26;spin=a*.9;p=cheer(t,i);face='scared';}
    else if(!rim){spin=Math.sin(t*4+i)*.35;p=[-6,-10,110,130,-110,-130,40,10,-40,-10];face='dizzy';}
    else{spin=Math.sin(t*2.6+i*1.4)*.1;p=[-6,-10,100+w*4,120,-100,-120,30,6,-30,-8];
      const tr=t>q.e2[0]+.3&&t<q.BURP;if(i===0&&t<q.TURN){p=[2,-6,130+w*14,150+w*12,-60,-120,14,4,-14,-16];face=w>0?'laugh':'scared';spin=0;}else if(tr){const d=Math.max(0,Math.sin(t*9+i*.8));p=[24+d*62,10+d*14,70,120,60,110,20,0,-20,-10];y+=d*16-6;cheek=1;face=d>.3?'shut':'dizzy';}
      else{face='scared';cheek=t<q.TURN?.8:0;}
      if(t>q.TURN){const sd=dx<14?1:-1;dir=sd;face='what';p=[4,4,16,30,-14,-8,20,4,-20,-8];if(i===0&&t>q.FACE){p=[...PALM];face='shut';}}
      if(Math.abs(dx-14)<30&&row)x+=dx<14?-34:34;}
    tiny16(c,i,x,y,S*(row?1.04:.98)*(rim&&i===0?1.12:1),dir,p,{face,belly:b,cheek,spin});}
}
const splash=(c:C2,x:number,y:number,u:number,s=1)=>{if(u<0||u>.55)return;c.fillStyle=TEA;c.strokeStyle=I;c.lineWidth=5;for(let k=0;k<9;k++){const a=-Math.PI*(k+.5)/9,v=(260+rnd(k,4)*260)*s,r=(11-u*14)*s;if(r<1)continue;c.beginPath();c.arc(x+Math.cos(a)*v*u*.7,y+Math.sin(a)*v*u+900*u*u,r,0,7);c.stroke();c.fill();}};
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill('#2FA7D9');
  const room=(c:C2,t:number)=>{c.fillStyle='#2FA7D9';c.fillRect(-1600,-1800,3600,2000);c.fillStyle='#48BCEB';for(let i=0;i<14;i++)c.fillRect(-1500+i*230,-1800,115,2000);
    c.fillStyle='#FFE9A8';c.beginPath();c.arc(-430,-640,150,0,7);c.fill();c.save();c.translate(-430,-640);c.rotate(t*.25);c.fillStyle='rgba(255,233,168,.35)';for(let i=0;i<10;i++){c.rotate(Math.PI/5);c.beginPath();c.moveTo(-26,-180);c.lineTo(26,-180);c.lineTo(60,-330);c.lineTo(-60,-330);c.fill();}c.restore();
    // awning of the stall
    for(let i=0;i<20;i++){c.beginPath();const x=-1300+i*140;c.moveTo(x,-1500);c.lineTo(x+140,-1500);c.lineTo(x+140,-900);c.arc(x+70,-900,70,0,Math.PI);c.closePath();c.lineWidth=12;c.strokeStyle=I;c.stroke();c.fillStyle=i%2?CR:OR;c.fill();}
    // calendar
    if(t>q.IN)return;
    c.save();c.translate(CALX,CALY);const fl=t>q.CAL?Math.sin((t-q.CAL)*16)*.05*Math.exp(-(t-q.CAL)*3):0;c.rotate(fl);c.beginPath();c.roundRect(-250,-250,500,500,16);c.lineWidth=20;c.strokeStyle=I;c.stroke();c.fillStyle='#FFF';c.fill();c.fillStyle=OR;c.fillRect(-250,-250,500,120);c.fillStyle=I;for(const x of[-130,0,130]){c.beginPath();c.roundRect(x-12,-290,24,80,10);c.fill();}
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=I;c.font='96px Anton';c.fillText('MANGALWAR',0,-30);c.font='54px Anton';c.fillStyle='#8A90B8';c.fillText('SOMWAAR',0,110);c.strokeStyle=OR;c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(-110,124);c.lineTo(110,92);c.stroke();c.font='38px Anton';c.fillText('(KAL)',0,186);c.restore();};
  const table=(c:C2)=>{c.fillStyle=I;c.fillRect(-1600,178,3600,16);c.fillStyle='#FFC83A';c.fillRect(-1600,192,3600,1400);c.strokeStyle='rgba(170,96,10,.45)';c.lineWidth=8;for(const y of[250,340,470,650,880]){c.beginPath();c.moveTo(-1600,y);c.lineTo(2000,y);c.stroke();}c.lineWidth=5;for(let i=0;i<12;i++){const x=-900+i*170,y=[290,400,555,760][i%4];c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+50,y-12,x+110,y);c.stroke();}};
  // ---------- the giant
  const giant=(c:C2,t:number,part:'back'|'front')=>{
    const def=ramp(t,q.DEF,q.DEF+.55),puff=back(ramp(t,q.PUFF,q.PUFF+.4)),pow=t<q.PUFF?1-eo(def):puff,brth=Math.sin(t*3)*5;
    let hx=-60,hy=-420,s=1,tilt=Math.sin(t*1.6)*.03,look=[.3,-.4],mouth:Mouth16='shut',bk=false,lid=0,brow=0,big=1,bx=-60,by=-195;
    const sk=io(ramp(t,q.SINK,q.SINK+.35)),up=io(ramp(t,q.b2[0]-.25,q.b2[0]+.1)),side=io(ramp(t,q.ATT,q.ATT+.4));
    if(t<q.a2[0]){look=[Math.sin(t*2.6)>0?.9:-.9,-.45];brow=.3;}
    else if(t<q.SINK){look=[t<inL('a2',.38)?-1:1,-.1];tilt=look[0]*.12;mouth=talk('a2',t)?'talk':'shut';big=1.12;brow=.5;}
    if(t>=q.SINK&&t<q.b2[0]+.1){const d=sk*(1-up);hy=lerp(-420,96,d);by=lerp(-195,330,d);s=lerp(1,1.3,d);hx=lerp(lerp(-60,-215,d),-300,side*(1-up));bx=hx;look=[side*.2,lerp(.6,.95,sk)];big=1+.35*sk*(1-side*.6);tilt=side*.22*(1-up);mouth=side>.5?'smile':'shut';brow=.7;if(t>q.b1[0]&&t<q.ATT)look=[.55+Math.sin(t*3)*.12,.75];const h=t-q.TOK;if(h>0&&h<.4)lid=.35;}
    if(t>=q.b2[0]&&t<q.IN){const k=up;hx=lerp(-300,-60,io(ramp(t,q.b2[0]+.3,q.GNG)));bx=hx;look=[t>q.CAL-.1?1:0,t>q.CAL-.1?-.1:.6];mouth=talk('b2',t)?'talk':'smile';brow=.4;if(t>q.GNG+.2){mouth='laugh';look=[0,.5];lid=.45;tilt=Math.sin(t*22)*.05;hy=-420+Math.abs(Math.sin(t*14))*-18;}s=1+0*k;}
    if(t>=q.IN&&t<q.LOOM){bk=true;hx=200+Math.sin(t*1.3)*14;hy=-300;bx=205;by=-70;s=1.0;tilt=Math.sin(t*2)*.05;}
    if(t>=q.LOOM&&t<q.DEF+.2){const k=eo((t-q.LOOM)/.22);hx=GX-20;hy=lerp(-420,-60,k);bx=hx;by=hy+225;s=1.2;look=[0,.85];big=1.25;mouth=talk('d1',t)?'talk':'o';brow=1;}
    if(t>=q.DEF&&t<q.PUFF+.4){const m=io(ramp(t,q.DEF,q.DEF+.3)),f=Math.pow(ramp(t,q.DEF+.42,q.THUD),2);const x0=lerp(GX-20,-60,m);hx=lerp(x0,-150,f);hy=lerp(lerp(-60,-330,m),150,f);bx=lerp(x0,-90,f);by=lerp(-140,lerp(-112,150,f),m);s=lerp(1.2,1,m);tilt=lerp(0,1.42,f);look=[0,f>.9?0:.6];big=1;mouth=talk('d2',t)?'talk':f>.5?'sad':'o';lid=f>.9?(talk('d2',t)?.45:.72):.2+.3*def;brow=1;
      if(t>q.THUD)hy-=Math.abs(Math.sin((t-q.THUD)*16))*26*Math.exp(-(t-q.THUD)*8);
      if(t>=q.PUFF){const k=back((t-q.PUFF)/.4);hx=lerp(-150,-60,k);hy=lerp(150,-420,k);by=lerp(150,-195,k);bx=lerp(-90,-60,k);tilt=lerp(1.42,0,k);lid=0;mouth='laugh';brow=0;look=[.8,.3];}}
    if(t>=q.PUFF+.4&&t<q.RIM){look=[.9,.4];mouth='laugh';hx=-60+Math.sin(t*30)*3;big=1.1;}
    if(t>=q.RIM){const k=io(ramp(t,q.TURN,q.e3[1]+.6));hx=GX;s=1.12;hy=lerp(-500,-478,ramp(t,q.RIM,q.TURN))+k*62+26*ramp(t,q.e3[1]+.3,END);bx=GX;by=hy+240;look=[0,.75];lid=.42+.1*Math.sin(t*2);mouth='pucker';tilt=Math.sin(t*1.4)*.02;}
    const lie=t>q.DEF+.42&&t<q.PUFF+.12;
    const W=lerp(165,325,cl(pow))*s*.92;
    if(part==='back'){singhBody16(c,bx,by+brth,s,Math.max(0,pow),t,bk);if(!lie)singhHead16(c,hx,hy+brth,s,{t,pow,look,lid,mouth,tilt,back:bk,brow,big});}
    else{
      const aw=lerp(62,128,cl(pow));
      if(lie)singhHead16(c,hx,hy,s,{t,pow,look,lid,mouth,tilt,brow,big});
      if(t<q.IN){ // left hand lies on the table, right hand rests, points, slaps
        const h0=[-690,316],pn=t>q.b2[0]&&t<q.b2[0]+.9?0:0;if(t>q.a2[1]-.2||t<q.a2[1]){arm16(c,[bx-W,by+70],[h0[0]-20,h0[1]-20+pn],aw,60);const tw=t-q.TOK,jig=tw>0&&tw<.3?Math.sin(tw*60)*5:0;hand16(c,h0[0],h0[1]+jig,0,1.02);}
        let hd:V=[610,300],cu=.2,pt=false,rot=Math.PI,bend=-90;
        if(t>q.b2[0]+.25&&t<q.GNG){const k=io((t-q.b2[0]-.25)/.3);hd=[lerp(610,400,k),lerp(300,-330,k)];pt=k>.4;rot=lerp(Math.PI,Math.PI*2-.12,k);bend=70;}
        if(t>q.GNG+.35){const a=io((t-q.GNG-.35)/.3),b=ramp(t,q.SLAP-.09,q.SLAP);hd=[lerp(610,150,a),lerp(lerp(300,-300,a),272,b*b)];rot=Math.PI*lerp(1,.62,a*(1-b))+0;cu=.1;bend=-110;}
        if(t<q.GNG+.35?t<q.SINK||t>q.b2[0]+.25:true){arm16(c,[bx+W,by+70],hd,aw,bend);const fl=!pt&&rot>2?-1:1;c.save();c.translate(hd[0],hd[1]);if(pt)hand16(c,0,0,rot,1.05,{point:true});else hand16(c,0,0,(rot-Math.PI),-1.05,{curl:cu});c.restore();}
      }
      if(t>=q.TASTE&&t<q.LOOM){const k=ramp(t,q.TASTE,q.DR1),x=lerp(800,575,io(k)),y=60+Math.sin(t*9)*8;arm16(c,[900,-260],[x+20,y],aw*.95,40);hand16(c,x,y,.05,-1.15,{walk:t*11});}
      if(t>=q.PUFF+.25&&t<q.RIM){const k=io((t-q.PUFF-.25)/.35);const hd=[lerp(640,545,k),lerp(-300,110,k)];arm16(c,[bx+W,by+70],hd,aw,-120);hand16(c,hd[0],hd[1],0,-1.1,{curl:.1});}
    }};
  const world=(c:C2,t:number)=>{const rim=t>=q.RIM;
    if(!rim){room(c,t);giant(c,t,'back');table(c);}
    else{c.fillStyle='#2FA7D9';c.fillRect(-800,-1500,2400,2600);c.save();c.translate(GX,-300);c.rotate(t*.35);c.fillStyle='#48BCEB';for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(0,0);c.lineTo(1200,-150);c.lineTo(1200,150);c.fill();}c.restore();giant(c,t,'back');}
    const L=level(t);
    // shadow of the glass, cube, spoon
    if(!rim){c.fillStyle='rgba(150,80,0,.28)';c.beginPath();c.ellipse(GX-30,GY+6,190,24,0,0,7);c.fill();
      if(t>q.d1[1]||t<q.IN)giant(c,t,'front');
      const j=t>q.THUD&&t<q.THUD+.4?Math.sin(ramp(t,q.THUD,q.THUD+.36)*Math.PI)*70:0;
      c.save();const aft=t>=q.IN;c.translate(aft?-590:SX,(aft?420:330)-j);c.beginPath();c.moveTo(-50,-78);c.lineTo(38,-78);c.lineTo(56,-96);c.lineTo(-32,-96);c.closePath();c.lineWidth=13;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle='#FFF';c.fill();c.beginPath();c.rect(-50,-78,88,78);c.stroke();c.fillStyle='#F1F4FF';c.fill();c.beginPath();c.moveTo(38,-78);c.lineTo(56,-96);c.lineTo(56,-20);c.lineTo(38,0);c.closePath();c.stroke();c.fillStyle='#C9D2F0';c.fill();c.restore();
      c.save();if(aft){c.translate(-290,424-j*1.3);c.rotate(j*.004);}else{c.translate(SX,SY);c.rotate(seesaw(t));}spoon16(c);c.restore();
      if(t<q.SLAP+.03)biscuit16(c,150,352,-.1,.0);else if(t<q.PLOP[4]){const u=ramp(t,q.SLAP+.03,q.PLOP[4]);biscuit16(c,lerp(150,GX+20,u),lerp(352,GY-TOPL,u)-4*u*(1-u)*430,u*12,0);}
    }
    if(t>=q.TASTE&&t<q.LOOM)giant(c,t,'front');
    glass16(c,GX,GY,'back',L,t);menGlass(c,t);glass16(c,GX,GY,'tea',L,t);
    if(t>q.POUR&&t<q.FULL+.05){const y0=lerp(-480,GY-L,eo(ramp(t,q.POUR,q.POUR+.14))),y1=t>q.FULL-.1?lerp(-480,GY-L,ramp(t,q.FULL-.1,q.FULL+.05)):-480;for(const [w,k] of [[74,I],[52,TEA],[14,'#E9A25C']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(GX+20,y1);c.quadraticCurveTo(GX+4+Math.sin(t*30)*5,(y1+y0)/2,GX+4,y0);c.stroke();}for(let k=0;k<3;k++)splash(c,GX+4,GY-L,(t*3+k/3)%1*.5,.8);}
    glass16(c,GX,GY,'front',L,t);
    // steam
    if((t<q.SLAP||t>q.FULL)&&!rim){c.lineCap='round';for(let i=0;i<4;i++){const k=(t*.55+i/4)%1;c.globalAlpha=Math.sin(k*Math.PI)*.75;c.strokeStyle='#FFF';c.lineWidth=17;const x=GX-90+i*60,y=GY-590-k*130;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+34,y-34,x,y-68);c.quadraticCurveTo(x-34,y-100,x,y-134);c.stroke();}c.globalAlpha=1;}
    if(rim)for(const k of[-1,1]){for(const p of[0,1])for(let i=0;i<3;i++){c.strokeStyle=p?CR:I;c.lineWidth=p?62:84;c.lineCap='round';c.beginPath();c.moveTo(GX+k*330,20+i*66);c.lineTo(GX+k*(150-i*3),12+i*66);c.stroke();}}
    for(const [i,h] of q.PLOP.entries())splash(c,GX+SL[i][0],GY-TOPL,t-h,1.25);
    if(t>q.PARTY&&t<q.DR0)for(const [ii,o] of [[1,.95],[10,.4]]){const f=((t-q.PARTY+o)%1.15)-.83;splash(c,GX+SL[ii][0],GY-TOPL,f,.9);}
    if(!rim&&t<q.SLAP+1.6)menTable(c,t);
    if(t>q.SLAP&&t<q.SLAP+.5){burst(c,130,300,t-q.SLAP,150);dust(c,130,330,t-q.SLAP,1);}
    burst(c,-440,287,t-q.TOK,70);burst(c,-440,287,t-q.SNAP,95);
    if(t>q.GNG+.3&&t<q.SLAP){const u=t-q.GNG-.3,y=60+u*u*260;c.beginPath();c.moveTo(-160,y-34);c.quadraticCurveTo(-134,y+6,-160,y+10);c.quadraticCurveTo(-186,y+6,-160,y-34);c.lineWidth=9;c.strokeStyle=I;c.stroke();c.fillStyle='#BDEBFF';c.fill();}
    dust(c,-150,330,t-q.THUD,1.8);if(t>q.d2[1]&&t<q.POUR)zzz(c,60,20,t,1.3);
    if(t>q.OUT-.05&&t<q.PUFF+.5){const k=back((t-q.OUT+.05)/.35)*(1-io((t-q.PUFF)/.4));c.save();c.translate(lerp(1000,GX+30,k),lerp(-900,-480,k));kettle16(c,ramp(t,q.POUR-.15,q.POUR+.05)*(1-ramp(t,q.FULL-.05,q.FULL+.1)));c.restore();}
    if(t>q.PUFF&&t<q.PUFF+.5){c.save();c.translate(-60,-420);c.lineCap='round';c.strokeStyle=YE;c.lineWidth=20*(1-(t-q.PUFF)*2);for(let i=0;i<12;i++){const a=i*Math.PI/6,r=300+(t-q.PUFF)*500;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(a)*(r+90),Math.sin(a)*(r+90));c.stroke();}c.restore();}
  };
  view.add(<Draw fn={c=>{const t=time(),[cx,cy,z]=cam(t),[a,b]=shake(t,[q.TOK,q.SNAP],9),[a2,b2]=shake(t,[q.SLAP,q.THUD],34),[a3,b3]=shake(t,[q.PUFF],16);
    c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();c.save();c.translate(a+a2+a3,b+b2+b3);c.scale(z,z);c.translate(-cx,-cy);world(c,t);c.restore();
    if(t<q.a1[1]+.2){const o=eo((t-q.a1[1])/.2)*-420;tag(c,'12 vs 1',0,-652+o,140,YE,I,-3+Math.sin(t*4),1+.05*Math.max(0,1-t/.2));}
    if(t>q.TOK&&t<q.TOK+.3)tag(c,'TOK!',-270,-560,120,CR,I,6,back((t-q.TOK)/.12));if(t>q.SNAP&&t<q.SNAP+.4)tag(c,'KADAK!',-250,-560,130,CR,I,-5,back((t-q.SNAP)/.12));
    if(t>q.THUD&&t<q.THUD+.45)tag(c,'DHADAAM!',0,-520,170,OR,CR,-4,back((t-q.THUD)/.12));
    if(t>q.BURP&&t<q.TURN+.05)tag(c,'BURRP!',330,-70,96,CR,I,-8,back((t-q.BURP)/.12));
    const w=1-Math.abs(t-q.RIM)/.08;if(w>0){c.globalAlpha=w*.85;c.fillStyle='#FFF';c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}
    c.restore();}}/>);
  const caps=captions(view,CAP,q,END,545);
  yield* all(time(END,END,linear),caps());
});
