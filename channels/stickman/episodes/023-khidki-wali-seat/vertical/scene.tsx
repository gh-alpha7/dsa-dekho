import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {P,Pose,Skin,STEEL,mix,run,joints,aimAt,fighter,figure,floater,jugaad,aunty,kid14,kettle8,cup8,scribble,burst,dust,shake,tag,hen23,hook23,rumaal23,seat23,steer23} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end,I=COL.ink;
// the bus: floor F, road R, body x -470..470, roof T. The seat stands under the big window
const F=300,R=470,T=-600,SX=-250,HIP=190,WIN=[-372,-190,566,290],DWIN=[250,-150,190,250],WB=-292,WF=292,BY='#FFC91F',BD='#D99A00';
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const rp=(t:number,a:number,b:number)=>cl((t-a)/(b-a));
const talk=(id:string,t:number)=>t>q[id][0]&&t<q[id][1];
const inL=(id:string,k:number)=>lerp(q[id][0],q[id][1],k);
const CAP:Cap[]=[
 ['a1',.52,'BAS, IN DONO KO *PATA NAHI!*'],
 ['b1',0,'RUMAAL *MERA*'],['b1',.5,'TO SEAT *MERI!*'],['b2',0,'RUMAAL *TERA*'],['b2',.5,'SEAT *MERI!*'],
 ['b3',0,'TO PHIR...'],['b3',.42,'*KHIDKI BAND!*'],['c1',0,'ARRE!'],['c1',.42,'*CHAL PADI!*'],
 ['c2',0,'*BECHAARE!*'],['c2',.36,'UNKI BUS TO'],['c2',.62,'*WAHIN KHADI* HAI!'],
 ['c3',0,'CHALI TO *WO* HAI!'],['c3',.5,'YE TO *WAITING ROOM* HAI!'],
 ['d1',0,'TO KYA HUA?'],['d1',.4,'*PAHIYE* MAIN LAGA DETA HOON!'],['d2',0,'*TOOTENGE* TO NAHI?'],['d3',0,'TU, BAS *DHAKKA MAAR!*'],
 ['d4',0,'DHAKKA *TERA*'],['d4',.5,'KHIDKI *MERI!*'],['e1',0,'KHIDKI MIL GAYI'],['e1',.5,'*SEAT* BHI MIL GAYI!'],['e2',0,'BAS...'],['e2',.34,'*BUS* NAHI MILI!'],['f1',0,'*BYE BYE!*'],
];
const ol=(c:C2,fill:string,w=12)=>{c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=fill;c.fill();};
const box=(c:C2,x:number,y:number,w:number,h:number,r:number,fill:string,lw=12)=>{c.beginPath();c.roundRect(x,y,w,h,r);ol(c,fill,lw);};
// where the yellow bus is: it stands until PUSH, then rolls a few metres
const VM=560,A=330;
const BX=(t:number)=>{const f=(t:number)=>{const u=Math.max(0,t-q.PUSH),k=VM/A;return u<k?A*u*u/2:VM*k/2+VM*(u-k);};if(t<=q.W2)return f(t);const v=Math.min(VM,A*(q.W2-q.PUSH)),d=q.CRASH-q.W2,u=Math.min(t-q.W2,d);return f(q.W2)+v*(u-u*u/(2*d));};
const X1=BX(q.CRASH+1);
const slide=(t:number)=>{const u=Math.max(0,t-q.SLIDE);return (u<.5?95*u*u:95*(u-.25))+1.3*u**4;};
// ---- figures placed by the hip
const SIT:Pose=[2,0,34,74,-10,40,86,4,76,2];
const J=(c:C2,x:number,hy:number,s:number,dir:number,p:Pose,o:Skin)=>figure(c,x,hy+joints(p).low*s,s,dir,p,o);
const S=(c:C2,x:number,hy:number,s:number,dir:number,p:Pose,t:number,face:any,cape=false)=>fighter(c,x,hy+joints(p).low*s,s,dir,p,{kind:'hero',t,face,cape});
const sf=(id:string,t:number)=>talk(id,t)&&Math.sin(t*25)>0;
// ---------- outside
function sky(c:C2,cx:number){c.fillStyle='#8FDCFF';c.fillRect(cx-1500,-2200,3000,3600);c.fillStyle='#C4EEFF';c.fillRect(cx-1500,-150,3000,700);
  c.fillStyle='#FFF3B8';c.beginPath();c.arc(cx+300,-830,120,0,7);c.fill();c.fillStyle='#FFFFFF';for(const [a,b,s] of [[-330,-760,1],[120,-990,.8],[-80,-620,.7]]){c.beginPath();c.arc(cx*.9+a,b,56*s,0,7);c.arc(cx*.9+a+62*s,b-24*s,70*s,0,7);c.arc(cx*.9+a+134*s,b,52*s,0,7);c.fill();}
  c.fillStyle='#79CF9A';for(let i=-3;i<9;i++){c.beginPath();c.ellipse(cx*.6+i*520,330,390,300+rnd(i+9)*160,0,0,7);c.fill();}
  c.fillStyle='#4FB56E';c.fillRect(cx-1500,250,3000,400);}
function tree(c:C2,x:number,s:number){c.save();c.translate(x,400);c.scale(s,s);box(c,-20,-240,40,240,8,'#8E4B1E');for(const [a,b,r] of [[-70,-280,84],[74,-290,88],[0,-380,108]]){c.beginPath();c.arc(a,b,r,0,7);ol(c,'#1F9E62',14);}for(const [a,b,r] of [[-70,-280,78],[74,-290,82],[0,-370,100],[0,-280,70]]){c.fillStyle='#1F9E62';c.beginPath();c.arc(a,b,r,0,7);c.fill();}c.fillStyle='#3CC07E';c.beginPath();c.arc(-24,-410,40,0,7);c.fill();c.restore();}
function road(c:C2,cx:number){c.fillStyle='#646A9C';c.fillRect(cx-1500,392,3000,1600);c.fillStyle=I;c.fillRect(cx-1500,386,3000,10);c.fillStyle=COL.cream;const o=Math.floor(cx/240)*240;for(let i=-7;i<8;i++)c.fillRect(o+i*240,640,130,20);c.fillStyle='#4E5486';c.fillRect(cx-1500,760,3000,1300);}
/** tea stall: a booth on a high wooden base, so she can look into the bus window */
function stall(c:C2,t:number,arm:number,look:number){c.save();c.translate(-70,0);
  box(c,-230,-230,26,640,6,'#8E4B1E');box(c,204,-230,26,640,6,'#8E4B1E');c.fillStyle='#FFE3B0';c.fillRect(-206,-200,412,330);
  for(let i=0;i<3;i++){box(c,-190+i*50,-128,32,44,8,['#FF8FD0','#48E5C2',COL.cream][i],8);}c.fillStyle=I;c.fillRect(-206,-84,170,10);
  aunty(c,26,250,.86,look,{t,arm,head:talk('c3',t)?Math.sin(t*13)*4:0,talk:talk('c3',t),face:'calm',col:'#7A3FD1'});
  box(c,-244,54,488,350,10,'#E9A24B');c.strokeStyle='#A8662A';c.lineWidth=8;for(const y of[140,220,300]){c.beginPath();c.moveTo(-232,y);c.lineTo(232,y);c.stroke();}
  box(c,-262,36,524,30,8,'#C98A3A');c.save();c.translate(-186,36-114);kettle8(c);c.restore();c.save();c.translate(170,36);cup8(c,t,true,.9);c.restore();
  for(let i=0;i<8;i++){c.beginPath();c.moveTo(-280+i*70,-290);c.lineTo(-210+i*70,-290);c.lineTo(-206+i*71,-206);c.arc(-242+i*71,-206,35,0,Math.PI);c.closePath();ol(c,i%2?'#FFFFFF':COL.coral,9);}c.restore();}
/** the other bus: x = where the boy sits. No driver to be seen. dir -1 = drives to the left */
function redBus(c:C2,x:number,t:number,dir:number,boy:(c:C2)=>void){c.save();c.translate(x,0);c.scale(dir,1);
  box(c,-900,-560,1560,930,60,'#F0432C',16);c.fillStyle='#FFFFFF';c.fillRect(-892,150,1544,34);c.fillStyle='#B81F1F';c.fillRect(-892,184,1544,60);
  for(let i=-4;i<4;i++){if(i===3)break;box(c,-118+i*190,-190,170,280,22,i===0?'#BFEAFF':'#5B2A5E',12);if(i){c.fillStyle='#FFB35C';c.beginPath();c.moveTo(-110+i*190,-182);c.lineTo(-60+i*190,-182);c.quadraticCurveTo(-70+i*190,-60,-110+i*190,-30);c.fill();}}
  box(c,500,-210,150,310,26,'#2B2F63',12);c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(540,-200);c.lineTo(585,-200);c.lineTo(545,90);c.lineTo(510,90);c.fill();
  for(const w of[-620,380]){c.beginPath();c.arc(w,372,112,0,7);ol(c,'#2B2F4E',14);c.save();c.translate(w,372);c.rotate(x*dir/112);c.beginPath();c.arc(0,0,56,0,7);ol(c,STEEL,10);c.fillStyle=I;for(let k=0;k<5;k++){c.beginPath();c.arc(Math.cos(k*1.257)*32,Math.sin(k*1.257)*32,8,0,7);c.fill();}c.restore();}
  c.restore();c.save();c.translate(x-33*dir,0);c.beginPath();c.rect(-78,-184,156,268);c.clip();boy(c);c.restore();}
const boy=(t:number,wave:number,face:any,dir=1)=>(c:C2)=>{const p:Pose=[...P.stand];p[4]=lerp(-20,-132,wave);p[5]=lerp(-30,-176+Math.sin(t*15)*24,wave);figure(c,-10*dir,245,.76,dir,p,kid14(t,{face,front:true}));};
// ---------- the yellow bus from inside
function inside(c:C2,t:number,sq:number,shut:number,turn:number,flap:number){
  // far wall with a hole for the window
  c.save();c.beginPath();c.rect(-458,T+20,916,F-T+20);c.rect(WIN[0],WIN[1],WIN[2],WIN[3]);c.clip('evenodd');c.fillStyle='#BDEFE2';c.fillRect(-470,T,940,950);c.fillStyle='#96DCCB';c.fillRect(-470,130,940,200);c.fillStyle='#78C6B4';c.fillRect(-470,126,940,10);
  c.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<4;i++)c.fillRect(-420+i*250,T+20,14,730);c.restore();
  if(shut>0){c.save();c.beginPath();c.rect(...(WIN as [number,number,number,number]));c.clip();const h=WIN[3]*shut;box(c,WIN[0]-10,WIN[1]-WIN[3]+h,WIN[2]+20,WIN[3],6,'#8A93C9',12);c.strokeStyle='#5E67A0';c.lineWidth=9;for(let i=1;i<8;i++){c.beginPath();c.moveTo(WIN[0],WIN[1]-WIN[3]+h+i*36);c.lineTo(WIN[0]+WIN[2],WIN[1]-WIN[3]+h+i*36);c.stroke();}c.restore();}
  c.beginPath();c.roundRect(WIN[0],WIN[1],WIN[2],WIN[3],26);c.lineWidth=34;c.strokeStyle=I;c.stroke();c.lineWidth=14;c.strokeStyle='#FFFFFF';c.stroke();
  // driver's corner: little window, cobweb, wheel, hen
  c.beginPath();c.roundRect(DWIN[0]+14,DWIN[1]+10,170,200,18);ol(c,'#D8F5FF',14);c.strokeStyle='rgba(11,15,46,.55)';c.lineWidth=4;for(let i=0;i<4;i++){c.beginPath();c.moveTo(452,-380);c.lineTo(452-Math.sin(i*.5+.02)*170,-380+Math.cos(i*.5)*170*(i===3?.4:1));c.stroke();}for(const r of[50,95,140]){c.beginPath();c.arc(452,-380,r,Math.PI*.5,Math.PI*.98);c.stroke();}
  c.strokeStyle=I;c.lineWidth=16;c.beginPath();c.moveTo(222,T+20);c.lineTo(222,F);c.stroke();c.strokeStyle=COL.yellow;c.lineWidth=6;c.stroke();
  for(const x of[-330,-110,110]){const w=Math.sin(t*2+x)*.06;c.save();c.translate(x,T+24);c.rotate(w);c.strokeStyle=I;c.lineWidth=9;c.beginPath();c.moveTo(0,0);c.lineTo(0,70);c.stroke();c.beginPath();c.arc(0,96,25,0,7);c.lineWidth=19;c.stroke();c.lineWidth=7;c.strokeStyle=COL.coral;c.stroke();c.restore();}
  // rack with somebody's old trunk
  box(c,-440,-402,120,96,14,'#A8662A',12);c.fillStyle=COL.yellow;c.fillRect(-394,-396,14,84);
  box(c,-458,-300,650,24,8,STEEL,11);c.strokeStyle=I;c.lineWidth=11;for(const x of[-420,-120,160]){c.beginPath();c.moveTo(x,-278);c.lineTo(x-24,-226);c.stroke();}
  seat23(c,SX,F,sq);
  box(c,286,F-118,130,26,10,'#3357E8',11);box(c,340,F-92,22,90,4,'#5E67A0',9);steer23(c,452,F);hen23(c,336,F-116,.78,{t,turn,blink:((t+1)%2.3)<.12,flap});
  box(c,-470,F,940,56,10,BD,14);}
/** roof and end walls, seen in both views */
function shell(c:C2){c.save();c.lineJoin='round';c.beginPath();c.moveTo(-470,F+20);c.lineTo(-470,T+60);c.quadraticCurveTo(-470,T,-410,T);c.lineTo(390,T);c.quadraticCurveTo(455,T,466,T+90);c.lineTo(478,F+20);c.lineWidth=46;c.strokeStyle=I;c.stroke();c.lineWidth=22;c.strokeStyle=BY;c.stroke();c.restore();}
/** the near side, from outside: two window holes, the clothes line, the words that explain everything */
function side(c:C2,t:number){c.save();c.beginPath();c.moveTo(-470,F+56);c.lineTo(-470,T+60);c.quadraticCurveTo(-470,T,-410,T);c.lineTo(390,T);c.quadraticCurveTo(455,T,466,T+90);c.lineTo(482,F+56);c.closePath();c.roundRect(WIN[0],WIN[1],WIN[2],WIN[3],26);c.roundRect(DWIN[0],DWIN[1],DWIN[2],DWIN[3],24);c.lineJoin='round';c.lineWidth=18;c.strokeStyle=I;c.stroke();c.fillStyle=BY;c.fill('evenodd');c.restore();
  c.fillStyle=BD;c.fillRect(-461,292,934,54);c.fillStyle=COL.coral;c.fillRect(-461,-560,900,26);
  c.strokeStyle=I;c.lineWidth=6;c.beginPath();c.moveTo(-440,-480);c.quadraticCurveTo(0,-430,440,-480);c.stroke();const k:[number,string,number][]=[[-330,'#FFFFFF',0],[-150,'#FF8FD0',1],[40,'#48A8FF',0],[230,'#48E5C2',1]];
  for(const [x,f,z] of k){const w=Math.sin(t*4+x)*9,y=-452;c.beginPath();if(z){c.moveTo(x-54,y);c.lineTo(x+54,y);c.lineTo(x+54+w,y+118);c.lineTo(x+12+w,y+118);c.lineTo(x,y+50);c.lineTo(x-12+w,y+118);c.lineTo(x-54+w,y+118);}else{c.moveTo(x-34,y);c.lineTo(x+34,y);c.lineTo(x+86,y+40);c.lineTo(x+58,y+62);c.lineTo(x+42,y+48);c.lineTo(x+44+w,y+142);c.lineTo(x-44+w,y+142);c.lineTo(x-42,y+48);c.lineTo(x-58,y+62);c.lineTo(x-86,y+40);}c.closePath();ol(c,f,10);c.fillStyle=COL.coral;c.fillRect(x-30,y-14,10,26);c.fillRect(x+20,y-14,10,26);}
  sign(c,0,204,128);}
function sign(c:C2,x:number,y:number,z:number){c.font=`${z}px Anton`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText('WAITING ROOM').width+50;box(c,x-w/2,y-z*.62,w,z*1.24,12,COL.cream,12);c.fillStyle=COL.coral;c.fillText('WAITING ROOM',x,y+z*.05);}
const bricks=(c:C2,x:number,k:number)=>{if(k<=0)return;c.save();c.globalAlpha=k;for(let r=0;r<3;r++)for(let i=0;i<3;i++)box(c,x-84+i*56+(r%2)*14,F+56+r*38-(1-k)*20,54,37,4,r%2?'#D8613C':'#C24A2C',8);c.restore();};
const grass=(c:C2,x:number,s:number,t:number)=>{c.lineJoin='round';for(let i=0;i<7;i++){const a=x+(i-3)*17,h=(60+rnd(i+x)*70)*s,w=Math.sin(t*2+i)*6;c.beginPath();c.moveTo(a-11,R+6);c.quadraticCurveTo(a-6,R-h*.6,a+(i-3)*7+w,R-h);c.quadraticCurveTo(a+10,R-h*.5,a+11,R+6);c.closePath();ol(c,i%2?'#2FB46A':'#1F9E62',8);}};
/** wheels out of the kitchen: 0 a steel plate, 1 a cooker lid */
function wheel(c:C2,x:number,y:number,rot:number,k:number,z=1){c.save();c.translate(x,y);c.scale(z,z);c.rotate(rot);c.beginPath();c.arc(0,0,82,0,7);ol(c,STEEL,13);c.beginPath();c.arc(0,0,60,0,7);c.lineWidth=6;c.strokeStyle='#7E88BE';c.stroke();
  if(k){box(c,-70,-15,140,30,12,I,2);c.beginPath();c.arc(0,-44,15,0,7);ol(c,COL.coral,7);}else for(const [a,b,f] of [[-26,-18,'#FFFFFF'],[26,-14,'#E9A24B'],[0,28,'#48B56E']] as [number,number,string][]){c.beginPath();c.arc(a,b,20,0,7);ol(c,f,6);}
  c.fillStyle=COL.yellow;c.rotate(.6);c.fillRect(-94,-11,40,22);c.fillRect(54,-11,40,22);c.restore();}
// ---------- who does what inside, until the wide shot
function actIn(c:C2,t:number){
  const bump=Math.abs(Math.sin(t*11))*5;
  if(t<q.POP){ // cover: one seat, two men
    const w=Math.sin(t*10),sw=Math.sin(t*4.2),pr=w*5+sw*34;let a:Pose=[5+w*3,-12-w*5,60,60,-30,-60,86,4,70,2],b:Pose=[5-w*3,-20+w*6,60,60,-40,-70,86,4,70,2];
    const g=(p:Pose,s:number)=>HIP-10+joints(p).low*s,sx=SX-92+pr,jx=SX+136+pr;
    a=aimAt(a,jx-50,26,sx,g(a,1),1,1);b=aimAt(b,sx+52,-34,jx,g(b,1),1,-1,-1);
    S(c,sx,HIP-10,1,1,a,t,'fierce');J(c,jx,HIP-10,1,-1,b,jugaad(t,{face:sw<-.1?'fierce':'scared'}));return;}
  if(t<q.SIT){ // the handkerchief
    const u=t-q.POP,h=Math.sin(cl(u/.28)*Math.PI)*60;S(c,lerp(SX-78,-392,eo(u/.28)),F-112-h*.6-90,.96,1,t>q.SIT-.3?mix(P.stand,P.duck,Math.sin(rp(t,q.SIT-.3,q.SIT-.1)*Math.PI/2)):[-4,talk('b1',t)?8:0,16,30,-14,-6,9,4,-9,-10],t,t>q.LAY?'fierce':'what');
    if(t>=q.LAY)c.save(),c.translate(SX+20,F-116),rumaal23(c,t,1),c.restore();
    const x=lerp(SX+112,62,eo(u/.28));
    if(t<q.LAY+.12){let p:Pose=[14,0,40,60,-30,-20,24,-8,-22,-30];const hx=lerp(-75,SX+60,eo(rp(t,q.LAY-.3,q.LAY))),hy=lerp(40,F-150,Math.pow(rp(t,q.LAY-.3,q.LAY),1.5));const g=F-h;p[0]=lerp(6,34,rp(t,q.LAY-.3,q.LAY));p=aimAt(p,hx,hy,x-40*rp(t,q.LAY-.3,q.LAY),g,1,-1);
      const r=figure(c,x-40*rp(t,q.LAY-.3,q.LAY),g,1,-1,p,jugaad(t,{face:'grin'}));if(t<q.LAY){c.save();c.translate(r.fist[0],r.fist[1]);rumaal23(c,t);c.restore();}}
    else{const k=io(rp(t,q.LAY+.12,q.LAY+.62)),hp=lerp(HIP-90,HIP-12,rp(t,q.LAY+.4,q.LAY+.75));J(c,lerp(22,SX+60,k),t<q.LAY+.4?F-203+Math.abs(Math.sin(t*14))*-8:hp,1,1,mix(mix(P.stand,run(t*20),.4),SIT,rp(t,q.LAY+.4,q.LAY+.7)),jugaad(t,{face:sf('b1',t)?'laugh':'grin'}));}
    return;}
  if(t<q.BRAWL){ // Somwaar Singh sits; Jugaad is on the rack
    const u=t-q.SIT,sq=Math.exp(-Math.max(0,u)*7)*Math.cos(u*26)*14;let p:Pose=[...SIT],f:any='happy';if(talk('b2',t))p[1]=Math.sin(t*14)*5;
    const rk=[92,-300];
    let ru:V|null=null;
    if(t>q.b2[0]-.15&&t<q.TOSS+.05){const k=eo(rp(t,q.b2[0]-.15,q.b2[0]+.1)),g=HIP+joints(p).low;p=aimAt(p,lerp(SX+60,SX+128,k),lerp(120,-120+Math.sin(t*12)*8,k),SX,g,1,1);p[1]-=12*k;}
    if(t>q.SHUT-.1){f=t<q.PUNCH-.12?'what':'fierce';p=[...SIT];p[1]=-10;if(t>q.PUNCH-.12){const k=t<q.PUNCH?rp(t,q.PUNCH-.12,q.PUNCH):1;p[2]=lerp(-40,172,k);p[3]=lerp(80,178,k);p[0]=-6;p[1]=-20;}}
    const r=S(c,SX,HIP+sq,1,1,p,t,f);if(t>q.b2[0]-.15&&t<q.TOSS+.05)ru=r.fist;if(t<q.b2[0]-.15&&t>q.SIT)ru=null;
    if(t>=q.TOSS+.05&&t<q.TOSS+.35){const k=rp(t,q.TOSS+.05,q.TOSS+.35);ru=[lerp(SX+128,rk[0]-60,k),lerp(-120,-430,k)-Math.sin(k*Math.PI)*60];}
    if(ru){c.save();c.translate(ru[0],ru[1]);rumaal23(c,t);c.restore();}
    // Jugaad: thrown up, lands on the rack, pulls the shutter
    if(t<q.RACK){const k=rp(t,q.SIT,q.RACK);floater(c,lerp(SX+60,rk[0],k),lerp(HIP-12,rk[1]-70,eo(k))-Math.sin(k*Math.PI)*110,.92,1,k*Math.PI*2,mix(P.flung,P.duck,rp(k,.75,1)),jugaad(t,{face:'scared'}));}
    else if(t<q.PUNCH+.03){let jp:Pose=[62,-34,40,64,96,120,96,-62,60,-88];const s=.92,pull=t>q.b3[0]-.1,sh=Math.pow(rp(t,q.SHUT-.16,q.SHUT),2);const hy=lerp(WIN[1]+4,WIN[1]+WIN[3]-20,sh);if(t<q.b2[0]+.2)jp[1]=-34+Math.sin(t*30)*10;
      const hk=[-30,pull?hy:0],k=eo(rp(t,q.b3[0]-.1,q.b3[0]+.2));
      if(pull)jp=aimAt(jp,-30,Math.min(-190,hy-230),rk[0],rk[1],s,-1);
      const j=figure(c,rk[0],rk[1],s,-1,jp,jugaad(t,{face:t<q.b2[0]+.2?'dizzy':t>q.SHUT+.02?'laugh':sf('b3',t)?'laugh':t<q.b2[1]?'what':'grin'}));
      if(pull){c.save();c.translate(hk[0]+14,lerp(-400,hk[1],k));c.rotate(Math.atan2(j.fist[0]-hk[0]-14,-(j.fist[1]-hk[1]))*.6*k);hook23(c,Math.max(230,Math.hypot(j.fist[0]-hk[0]-14,j.fist[1]-hk[1])+18));c.restore();}}
    else{const k=rp(t,q.PUNCH,q.BRAWL);floater(c,lerp(rk[0],SX+90,k),lerp(rk[1]-60,60,k*k),.92,-1,k*2.4,P.flung,jugaad(t,{face:'scared'}));}
    return;}
  if(t<q.PEACE){return;}
  // chal padi!
  const st=t>q.STALL,go=t<q.STALL;let p:Pose=[...SIT],f:any='happy',d=1;const jl=t>q.STALL+.55;
  if(t<q.c1[0]+.3){f='what';p[1]=-6;}
  else if(go){p=[...SIT];p[0]=-4;p[1]=-12+(talk('c2',t)?Math.sin(t*13)*5:0);f=talk('c1',t)?'what':'laugh';if(t>q.c1[1]-.3){p[4]=-146;p[5]=-172+Math.sin(t*14)*26;f='happy';}}
  else{f='what';d=1;p[1]=t>q.STALL+.95&&t<q.STALL+1.4?-24:10;if(t>q.STALL+1.35)f='scared';}
  const lift=t<q.STALL?bump*(talk('c1',t)?1.6:.6):0;
  const sr=S(c,SX-34,HIP-lift,1,d,p,t,f);if(st)sweat(c,sr.head,t,back(rp(t,q.STALL+1.35,q.STALL+1.55)));
  let jp:Pose=[10,-6,60,110,-30,-10,14,2,-12,-14],jf:Skin['face']='what',jd=-1;
  if(t>q.c1[0]+.25&&go){jp=[4,-10,40,70,-146,-172+Math.sin(t*15)*24,14,4,-12,-14];jf=sf('c1',t)?'laugh':'grin';}
  if(st){jp=[10,2,30,50,-20,-10,12,2,-10,-12];jf=t>q.STALL+1.35?'scared':'what';jp[1]=t>q.STALL+.55&&t<q.STALL+1.4?22:-4;if(t>q.STALL+1.4&&t<q.c3[0])jp[2]=60;}
  figure(c,150,F-lift*1.5,1,jd,jp,jugaad(t,{face:jf}));}
const shutK=(t:number)=>t<q.SHUT-.16?0:t<q.PUNCH?Math.pow(rp(t,q.SHUT-.16,q.SHUT),2)*.94:.94*(1-eo(rp(t,q.PUNCH,q.PUNCH+.14)));
const henTurn=(t:number)=>{const w=(a:number,b:number)=>eo(rp(t,a,a+.18))*(1-eo(rp(t,b,b+.18)));return Math.max(w(inL('a1',.45),q.POP+.1),w(q.STALL+.7,q.c3[0]+.3),w(q.d2[0],q.d3[1]),w(q.e2[0]+.3,END));};
// ---------- outside, on the road
function actOut(c:C2,t:number){
  const s=.92,bx=BX(t);
  if(t<q.OUT)return;
  // Jugaad
  if(t<q.PUSH-.1){let x=0,p:Pose=[...P.stand],d=-1,f:Skin['face']='grin',air=0,held:Skin['held'];const u=t-q.OUT;
    if(u<.34){x=lerp(120,-60,u/.34);air=Math.sin(u/.34*Math.PI)*90+lerp(150,0,u/.34);p=P.upper;}
    else if(t<q.CHAP1+.12){x=lerp(-60,WB+120,io(rp(t,q.OUT+.34,q.CHAP1-.12)));p=t<q.CHAP1-.16?run(t*24):aimAt([30,0,60,60,-30,-40,40,-20,-26,-50],WB,410,x,R,s,-1);}
    else if(t<q.CHAP2+.2){d=1;x=lerp(WB+120,WF-120,io(rp(t,q.CHAP1+.12,q.CHAP2-.1)));p=t<q.CHAP2-.14?run(t*26):aimAt([30,0,60,60,-30,-40,40,-20,-26,-50],WF,410,x,R,s,1);}
    else{x=WF-120;d=-1;p=t<q.d3[0]?[-6,-8,48,168,-48,-168,16,6,-16,-18]:[6,0,88+Math.sin(t*16)*5,92,-30,-20,14,4,-12,-14];f=t<q.d3[0]?'what':sf('d3',t)?'laugh':'grin';if(t>q.d3[1]+.1){const k=rp(t,q.d3[1]+.1,q.PUSH-.1);x=lerp(WF-120,60,k);p=mix(run(t*24),P.upper,k);air=Math.sin(k*Math.PI/2)*330;}}
    if(sf('d1',t))f='laugh';
    if(t<q.CHAP1&&u>.2)wheel(c,x+(t>q.CHAP1-.16?-90:30),R-lerp(200,75,rp(t,q.CHAP1-.16,q.CHAP1)),t*8,0,.9);else if(t<q.CHAP2&&t>q.CHAP1+.1)wheel(c,x+(t>q.CHAP2-.16?90:-30),R-lerp(200,75,rp(t,q.CHAP2-.16,q.CHAP2)),t*8,1,.9);
    c.fillStyle='rgba(11,15,46,.3)';c.beginPath();c.ellipse(x,R+8,74,11,0,0,7);c.fill();
    figure(c,x,R,s,d,p,jugaad(t,{face:f,air,held}));}
  // Somwaar Singh: looks at the plate, then pushes
  if(t>q.CHAP1+.35){const k=t-q.CHAP1-.35;let x=-120,p:Pose=[...P.stand],f:any='what',d=-1,air=0;
    if(k<.35){x=lerp(-20,-130,k/.35);air=lerp(170,0,k/.35)+Math.sin(k/.35*Math.PI)*70;p=P.upper;}
    else if(t<q.d3[0]+.1){x=-130;p=[24+Math.sin(t*3)*2,talk('d2',t)?6+Math.sin(t*14)*5:8,74,86,-30,-10,20,4,-16,-20];}
    else if(t<q.d3[1]){x=-130;d=1;p=[0,0,20,40,-14,-6,9,4,-9,-10];}
    else if(t<q.PUSH){const m=rp(t,q.d3[1],q.PUSH);x=lerp(-130,-590,io(m));d=-1;p=run(t*24);f='fierce';}
    else{d=1;x=bx-598;const m=t-q.PUSH;p=run(m*(6+Math.min(m,1.6)*8));p[0]=34;p[1]=-26;p[2]=78;p[3]=94;p[4]=70;p[5]=92;f=t>q.d4[1]-.35?'what':'fierce';if(t>q.CRASH-.1)return;}
    c.fillStyle='rgba(11,15,46,.3)';c.beginPath();c.ellipse(x,R+8,78,11,0,0,7);c.fill();const h=fighter(c,x,R,s,d,p,{kind:'hero',t,face:f,air,speed:t>q.PUSH?.7:.1}).head;if(t>q.PUSH&&t>q.d4[1]-.5)sweat(c,h,t,back(rp(t,q.d4[1]-.5,q.d4[1]-.35)));}
}
function busOut(c:C2,t:number){const bx=BX(t),r=bx/82,on1=t>=q.CHAP1,on2=t>=q.CHAP2,off1=t>q.W1,off2=t>q.W2;
  const drop1=off1?eo(rp(t,q.W1,q.W1+.12)):0,drop2=off2?eo(rp(t,q.W2,q.W2+.12)):0,sh=t>q.PUSH?Math.sin(t*38)*3*(1+drop1*2.5):0,ang=(drop2-drop1)*.075;
  c.save();c.translate(bx,sh+(drop1+drop2)*26);c.translate(0,F+56);c.rotate(ang);c.translate(0,-F-56);
  if(!on1)bricks(c,WB,1);else bricks(c,WB,1-rp(t,q.CHAP1,q.CHAP1+.15));if(!on2)bricks(c,WF,1);else bricks(c,WF,1-rp(t,q.CHAP2,q.CHAP2+.15));
  c.save();c.beginPath();c.rect(-466,T,936,900);c.clip();
  if(t<q.PUSH+.2||true){inside(c,t,0,0,henTurn(t),t>q.W1?Math.abs(Math.sin(t*20))*.6:0);}
  if(t<q.OUT)actIn(c,t);
  else if(t>q.PUSH-.12){const b=Math.abs(Math.sin(t*15))*7,fr=t>q.W1;let p:Pose=[...SIT];p[0]=-4;if(!fr){p[2]=120;p[3]=168+Math.sin(t*11)*14;p[4]=-120;p[5]=-168;}else{p[2]=120;p[3]=150;p[4]=100;p[5]=160;}J(c,SX+20,HIP-b,1,1,p,jugaad(t*1.8,{face:fr?'scared':sf('d4',t)?'laugh':'grin'}));}
  else if(t<q.CHAP1+.35)S(c,SX-34,HIP,1,1,[...SIT],t,'what');
  c.restore();side(c,t);
  if(on1&&!off1)wheel(c,WB,R-82,r,0);if(on2&&!off2)wheel(c,WF,R-82,r,1);c.restore();
  if(t<q.PUSH){grass(c,-430,1,t);grass(c,-60,1.2,t);grass(c,140,.8,t);grass(c,440,1.1,t);}else for(const [a,b] of [[-430,1],[-60,1.2],[140,.8],[440,1.1]])grass(c,a,b,t);
  // wheels run away, sparks
  for(const [h,x0,k,dv] of [[q.W1,WB,0,300],[q.W2,WF,1,900]] as V[])if(t>h){const u=t-h,b0=BX(h)+x0;wheel(c,b0+dv*u,R-82-Math.abs(Math.sin(u*5))*230*Math.exp(-u*1.2),u*9,k);}
  if(t>q.W1&&t<q.CRASH+.1){c.lineCap='round';c.lineWidth=11;for(let i=0;i<12;i++){const f=(t*3+rnd(i))%1,front=i%2&&off2,x=bx+(front?WF:WB)-f*(180+rnd(i,2)*160),y=R-10-f*(1-f)*(160+rnd(i,3)*260);c.strokeStyle=i%3?COL.yellow:'#FFFFFF';c.globalAlpha=1-f;c.beginPath();c.moveTo(x,y);c.lineTo(x-34,y-10+f*30);c.stroke();}c.globalAlpha=1;}}
// ---------- after the crash. Everything around X1
const slabs=(c:C2)=>{const pl=(x:number,y:number,w:number,h:number,r:number,f:string)=>{c.save();c.translate(x,y);c.rotate(r);box(c,-w/2,-h/2,w,h,14,f,14);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-w/2+20,-h/2+12,w-40,8);c.restore();};
  pl(-330,340,330,150,-.5,BY);pl(240,330,420,130,.28,'#BDEFE2');pl(420,410,260,110,-.35,BY);pl(-20,420,560,60,-.04,BD);pl(-450,440,240,60,.3,STEEL);};
function after(c:C2,t:number){c.save();c.translate(X1,0);
  // red bus comes back on the lane behind, now it drives to the right
  const rb=t-q.f1[0];if(rb>-1.2){c.save();c.translate(0,-60);redBus(c,rb<0?-1500*rb*rb-10:-10+150*rb,t,1,boy(t,1,talk('f1',t)?'talk':'happy',1));c.restore();}
  slabs(c);const w=Math.sin(t*2);
  hen23(c,350,R-116,.92,{t,turn:henTurn(t),blink:((t+1)%2.3)<.12,flap:0});box(c,286,R-118,130,26,10,'#3357E8',11);box(c,340,R-92,22,90,4,'#5E67A0',9);steer23(c,462,R);hen23(c,350,R-116,.92,{t,turn:henTurn(t),blink:((t+1)%2.3)<.12});
  const sx=-250,hip=R-110;seat23(c,sx,R,0);
  // handkerchief leaves with the wind of the red bus
  {const u=t-q.f1[0]+.25;c.save();if(u>0)c.translate(sx+150+u*420,R-150-u*330+Math.sin(u*8)*30),c.rotate(u*3);else c.translate(sx+96,R-122);rumaal23(c,t,u>0?0:1);c.restore();}
  // Jugaad and the bare window frame
  const bye=t>q.f1[0]+.1,sad=t>q.e2[0]+.2;let p:Pose=[...SIT];p[0]=-4;p[1]=talk('e1',t)?-8+Math.sin(t*13)*4:sad?14:-8;
  if(bye){p[4]=-150;p[5]=-172+Math.sin(t*10)*22;}
  const g=hip+joints(p).low,fx=sx+18,fy=hip-184+w*3;p=aimAt(p,fx+132,fy+70,sx,g,1,1);
  figure(c,sx,g,1,1,p,jugaad(t,{face:bye?'what':sad?'shut':sf('e1',t)?'laugh':'grin'}));
  c.save();c.translate(fx,fy);c.rotate(-.04+w*.012);c.beginPath();c.roundRect(-132,-128,264,250,24);c.lineWidth=40;c.strokeStyle=I;c.stroke();c.lineWidth=18;c.strokeStyle='#FFFFFF';c.stroke();c.restore();
  // the hand on the frame
  c.beginPath();c.arc(fx+132,fy+70,28,0,7);ol(c,COL.cream,11);
  // Somwaar Singh with the sign round his neck
  let s:Pose=[6,talk('e2',t)?6+Math.sin(t*10)*4:12,10,16,-10,-6,9,4,-9,-10];if(bye){s[4]=-140;s[5]=-172+Math.sin(t*10+1)*20;}
  const X=104,r=fighter(c,X,R,1,-1,s,{kind:'hero',t,face:bye?'what':talk('e2',t)?'scared':'what',cape:false});
  sweat(c,r.head,t,1);c.save();c.translate(X,r.head[1]+92);c.rotate(.05+w*.015);sign(c,0,0,60);c.restore();
  c.restore();}
function cloud(c:C2,t:number){const u=t-q.CRASH;if(u<-.02||t>q.CLEAR+.45)return;const k=eo((u+.02)/.18),a=1-io(rp(t,q.CLEAR-.55,q.CLEAR+.4));c.save();c.translate(X1,60);
  for(const [o,f] of [[14,I],[0,'#FFF3DC']] as [number,string][]){c.fillStyle=f;for(let i=0;i<15;i++){const b=a<1?cl(a*1.5-rnd(i,8)*.5):1,an=i*2.4,r=(i%5)*92+40+(1-a)*170,z=(200+rnd(i)*90+Math.sin(t*5+i)*14)*k*b;if(z<9)continue;c.beginPath();c.arc(Math.cos(an)*r*1.15*k,Math.sin(an)*r*k+70-(1-a)*120,z+o,0,7);c.fill();}}
  if(a>.9){c.fillStyle='#EBD9B4';for(let i=0;i<9;i++){c.beginPath();c.arc(Math.cos(i*2.1+t)*(120+i*32),70+Math.sin(i*1.7+t)*(90+i*26),52+Math.sin(t*6+i)*9,0,7);c.fill();}}
  // things that fly out and fall again
  for(let i=0;i<13;i++){const v=u-.015*i;if(v<0)continue;const x=(rnd(i,5)-.5)*1300*v,y=60-(1000+rnd(i,6)*650)*v+1500*v*v;if(y>430)continue;c.save();c.translate(x,y);c.rotate(v*(4+i));c.globalAlpha=1;if(i===2||i===7)wheel(c,0,0,0,i===2?0:1);else{const W=[380,120,300,90][i%4],H=[170,44,130,70][i%4];box(c,-W/2,-H/2,W,H,12,[BY,STEEL,'#BDEFE2','#FF8FD0'][i%4],13);if(i%4===0){c.fillStyle=BD;c.fillRect(-W/2+8,H/2-40,W-16,30);}}c.restore();}
  c.restore();}
// ---------- camera: [reached at, x, y, zoom, travel]. x is counted from the bus once it rolls
const K:V[]=[[0,2,-90,1.08,0],[inL('a1',.42),0,-88,1.12,1.4],[inL('a1',.62),2,-60,1.18,.35],[q.a1[1],0,-58,1.2,1],[q.POP+.35,-40,-100,1.16,.4],[q.SIT+.04,-60,-150,1.12,.2],[q.b2[0]+.2,-60,-160,1.17,.5],[q.PUNCH-.05,-60,-140,1.24,1.2],[q.PEACE,-70,-70,1.2,.5],[q.c2[1],-80,-70,1.28,2],[q.STALL+.5,-75,-70,1.38,.45],[q.WIDE-.01,-75,-75,1.46,1.8],
 [q.WIDE,0,-70,1.3,0],[q.WIDE+.42,0,-30,.93,.4],[q.OUT,0,-26,.96,1.4],[q.OUT+.4,-20,130,1.12,.4],[q.CHAP2,20,130,1.12,.8],[q.d2[0]+.2,-20,130,1.18,.3],[q.d3[1]+.1,0,120,1.12,.5],[q.PUSH+.1,-90,-20,.8,.5],[q.d4[0]+.6,-120,-20,.82,.6],[q.W1,-60,0,.86,1.2],[q.CRASH,0,40,.9,.6],
 [q.CLEAR,50,110,1.0,.6],[q.e1[1],46,110,1.05,1.8],[q.e2[1],46,112,1.08,1.3],[q.f1[0],20,60,.95,.6],[END,20,50,.93,1.5]];
const cam=(t:number)=>{let p=[K[0][1],K[0][2],K[0][3]];for(const [a,x,y,z,d] of K){if(t<a-d)break;const u=d?io((t-a+d)/d):1;p=[lerp(p[0],x,u),lerp(p[1],y,u),lerp(p[2],z,u)];}return p;};
const pop=(c:C2,t:number,h:number,s:string,x:number,y:number,z:number,f=COL.cream,l=.55,r=-5)=>{const u=t-h;if(u>=0&&u<l)tag(c,s,x,y,z,f,f===COL.coral?COL.cream:I,r,back(u/.12)*(u>l-.1?(l-u)/.1:1));};
const sweat=(c:C2,h:V,t:number,k:number)=>{if(k<=0)return;c.save();c.lineJoin='round';for(const [i,x,y] of [[0,-74,-34],[1,72,-44],[2,-52,-78]]){const v=(t*1.6+i*.37)%1;c.save();c.translate(h[0]+x*(1+v*.35),h[1]+y-v*26+v*v*50);c.scale(k*(1-v*.5),k*(1-v*.5));c.rotate(x>0?.5:-.5);c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(20,4,0,14);c.quadraticCurveTo(-20,4,0,-26);c.closePath();ol(c,'#48A8FF',9);c.restore();}c.restore();};
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill('#8FDCFF');
  view.add(<Draw fn={c=>{const t=time();c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();
    const [cx,cy,z]=cam(t),bx=t>q.CRASH?X1:BX(t),[a,b]=shake(t,[q.SIT,q.SHUT,q.PUNCH,q.W1,q.W2,q.CRASH],26);c.save();c.translate(a,b);c.scale(z,z);c.translate(-cx-bx,-cy);
    sky(c,cx+bx);
    if(t<q.WIDE){ // doll's house view; the lower edge stays dark, so nobody sees what the bus stands on
      c.save();c.beginPath();c.rect(...(WIN as [number,number,number,number]));c.rect(DWIN[0],DWIN[1],190,250);c.clip();c.fillStyle='#4FB56E';c.fillRect(-600,20,1200,400);stall(c,t,t>q.c3[0]-.1?138+Math.sin(t*12)*9:20,-1);const bw=eo(rp(t,q.c1[0]+.45,q.c1[0]+.7));redBus(c,66-slide(t),t,-1,boy(t,bw,t>q.SLIDE+.3&&bw<.5?'what':'grin'));c.restore();
      const br=t>q.BRAWL&&t<q.PEACE;c.save();if(br)c.translate(Math.sin(t*40)*4,0),c.rotate(Math.sin(t*22)*.008);
      inside(c,t,t>q.SIT?.35+.65*Math.exp(-(t-q.SIT)*6):t>q.POP?0:.4,shutK(t),henTurn(t),0);actIn(c,t);
      if(br)scribble(c,-190,205,118,t,lerp(.55,1,back(rp(t,q.BRAWL,q.BRAWL+.12))),[COL.coral,'#3357E8']);
      shell(c);c.restore();
      burst(c,SX+20,F-100,t-q.SIT,150);dust(c,SX,F,t-q.SIT,1);burst(c,-90,85,t-q.SHUT,130);burst(c,SX+60,-150,t-q.PUNCH,150,COL.coral);if(t>q.PEACE)burst(c,-190,205,t-q.PEACE,150);
      c.fillStyle='#1A1F4D';c.fillRect(-1200,F+58,2400,1200);c.fillStyle=I;c.fillRect(-1200,F+52,2400,12);
    }else{
      for(const [x,s] of [[-760,1],[720,1.05],[1010,.8],[1420,1.1],[1820,.9],[2200,1.05]])tree(c,x,s);
      stall(c,t,t<q.OUT?138:t>q.PUSH?150+Math.sin(t*12)*16:20,t<q.OUT?-1:1);road(c,cx+bx);
      if(t<q.CRASH+.14){busOut(c,t);actOut(c,t);}else after(c,t);
      cloud(c,t);
      for(const [h,x] of [[q.CHAP1,WB],[q.CHAP2,WF]])burst(c,x,R-82,t-h,120);
      burst(c,BX(q.W1)+WB,R-82,t-q.W1,130);burst(c,BX(q.W2)+WF,R-82,t-q.W2,130);burst(c,X1,100,t-q.CRASH,420,COL.coral);}
    c.restore();
    if(t<q.POP){const o=Math.min(0,-(t-q.POP+.15)*2600*(t>q.POP-.15?1:0));tag(c,'YE BUS',-240,-688+o,96,COL.cream,I,-3);tag(c,'KAHIN NAHI JAAYEGI!',0,-563+o,112,COL.coral,COL.cream,-3+Math.sin(t*5)*.5,1+.05*Math.max(0,1-t/.2));}
    pop(c,t,q.SIT+.03,'DHAMM!',215,-620,130,COL.yellow);pop(c,t,q.SHUT+.02,'DHAD!',250,-620,140,COL.cream,.4);pop(c,t,q.PUNCH+.02,'DHISHOOM!',150,-620,130,COL.coral,.7);
    pop(c,t,q.CHAP1,'CHAP!',-280,-620,130,COL.coral,.5);pop(c,t,q.CHAP2,'CHAP!',280,-620,130,COL.coral,.5);
    // the long silence, then the thing that is missing
    if(t>q.STALL+.4&&t<q.c3[0]-.02)for(let i=0;i<3;i++){const u=t-q.STALL-.55-i*.4;if(u<0)continue;c.beginPath();c.arc(-80+i*80,-428+Math.sin(t*5+i)*5,25*back(u/.14),0,7);ol(c,COL.cream,13);}
    {const h=q.c3[1]+.36,u=t-h;if(u>0&&t<q.d1[0]-.04){const k=back(u/.14),y=Math.sin(t*9)*8;tag(c,'PAHIYE?',0,530,96,COL.coral,COL.cream,-2,k);for(const x of[-1,1]){c.save();c.translate(x*275,535+y);c.scale(k,k);c.beginPath();c.moveTo(0,-72);c.lineTo(44,-20);c.lineTo(17,-20);c.lineTo(17,48);c.lineTo(-17,48);c.lineTo(-17,-20);c.lineTo(-44,-20);c.closePath();ol(c,COL.coral,12);c.restore();}}}
    pop(c,t,q.W1,'KHAT!',-270,-620,140,COL.cream,.42);pop(c,t,q.W2,'KHAT!',270,-620,140,COL.cream,.42);pop(c,t,q.CRASH+.02,'DHADAAM!',0,-610,190,COL.coral,1);
    // the bill at the end: window yes, seat yes, bus no
    if(t>q.e1[0]&&t<q.f1[0]-.7){const o=Math.pow(rp(t,q.f1[0]-.88,q.f1[0]-.7),2)*-900;([[q.e1[0]+.12,'KHIDKI',1],[inL('e1',.5),'SEAT',1],[inL('e2',.36),'BUS',0]] as [number,string,number][]).forEach(([h,w,ok],i)=>{const u=t-h;if(u<0)return;const k=back(u/.16),y=-640+i*148+o;tag(c,w,-90,y,104,COL.cream,I,-2,k);c.save();c.translate(190,y);c.scale(k,k);c.beginPath();c.arc(0,0,58,0,7);ol(c,ok?'#1F9E62':COL.coral,11);c.strokeStyle='#FFFFFF';c.lineWidth=17;c.lineCap=c.lineJoin='round';c.beginPath();if(ok){c.moveTo(-26,2);c.lineTo(-6,24);c.lineTo(28,-22);}else{c.moveTo(-22,-22);c.lineTo(22,22);c.moveTo(22,-22);c.lineTo(-22,22);}c.stroke();c.restore();});}
    c.restore();}}/>);
  const caps=captions(view,CAP,q,END,545);
  yield* all(time(END,END,linear),caps());
});
