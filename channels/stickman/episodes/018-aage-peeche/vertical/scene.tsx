import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {P,Pose,run,mix,burst,shake,tag,toon18,rig18,laddoo18,belan18,Face18,Dress18} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end as number,D=Math.PI/180,TAU=Math.PI*2;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);},seg=(t:number,a:number,b:number)=>io((t-a)/(b-a)),raw=(t:number,a:number,b:number)=>cl((t-a)/(b-a));
const ol=(c:C2,f:string,w=5)=>{c.lineWidth=w*2;c.strokeStyle=COL.ink;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
let K=.37;const R=455,IN=222;       // K grows a little in the wide shot. floor radius, inner wall radius, size of a man
const get=(L:number[],t:number)=>{const f=Math.max(0,Math.min(L.length-1,t*30)),i=Math.floor(f);return lerp(L[i],L[Math.min(i+1,L.length-1)],f-i);};
const cam=(t:number)=>get(q.CAM,t),chor=(t:number)=>get(q.CHOR,t),hal=(t:number)=>get(q.HALWAI,t);
const vel=(f:(t:number)=>number,t:number)=>{const g=(x:number)=>cam(x)+f(x),a=Math.max(0,t-.02),b=Math.min(END,t+.02);return (g(b)-g(a))/(b-a);};
const at=(a:number,h:number):V=>[Math.sin(a)*(R-h),Math.cos(a)*(R-h)];   // angle and height above the floor -> ring picture
// ---- camera: zoom and height of the floor on the screen
const ZK:V[]=[[0,3.45],[1.0,3.3],[1.6,1],[2.3,1],[2.75,1.75],[2.98,3.35],[3.1,3.5],[4.9,3.5],[5.5,3.45],[6.0,3.35],[6.42,1],[7.0,1],[7.5,3.2],[8.4,3.65],[9.3,3.5],[10.0,3.9],[10.45,3.9],[10.7,3.5],[11.3,3.45],[12,3.45]];
const zoom=(t:number)=>{let i=1;while(i<ZK.length-1&&t>ZK[i][0])i++;return Math.exp(lerp(Math.log(ZK[i-1][1]),Math.log(ZK[i][1]),seg(t,ZK[i-1][0],ZK[i][0])));};
const floorY=(z:number)=>lerp(400,505,cl((z-1)/2.4));
// ---- sky
function sky(c:C2,t:number,z:number){
  const g=c.createLinearGradient(0,-960,0,960);g.addColorStop(0,'#1B0F4A');g.addColorStop(.55,'#3A1C78');g.addColorStop(1,'#6B2A8E');c.fillStyle=g;c.fillRect(-560,-980,1120,1960);
  const s=1+.12*(z-1);c.save();c.translate(0,-60);c.scale(s,s);c.rotate(t*TAU/END);
  for(let i=0;i<150;i++){const a=rnd(i)*TAU,r=1250*Math.sqrt(rnd(i,2)),w=2+rnd(i,3)*4.5;c.globalAlpha=.5+.5*Math.sin(t*TAU*(1+i%3)/3+i);c.fillStyle=i%7?'#FFFFFF':COL.yellow;c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,w,0,7);c.fill();}c.globalAlpha=1;
  // striped planet and a small moon
  c.save();c.rotate(.52);c.translate(0,-735);c.rotate(-.8);c.beginPath();c.arc(0,0,150,0,7);ol(c,'#FF8F5A',8);c.save();c.beginPath();c.arc(0,0,150,0,7);c.clip();c.fillStyle='#FFC27A';for(const [y,h] of [[-110,34],[-46,22],[16,46],[92,26]])c.fillRect(-160,y,320,h);c.fillStyle='rgba(40,10,70,.28)';c.beginPath();c.arc(60,40,190,0,7);c.arc(-50,-40,190,0,7,true);c.fill();c.restore();c.restore();
  c.save();c.rotate(3.5);c.translate(0,-720);c.beginPath();c.arc(0,0,58,0,7);ol(c,'#CFE3FF',7);c.fillStyle='#A9C2EE';for(const [x,y,r] of [[-18,-14,13],[20,8,17],[-8,28,9]]){c.beginPath();c.arc(x,y,r,0,7);c.fill();}c.restore();
  c.restore();}
// ---- the station. drawn in ring units, turned by the camera angle
const ring=(c:C2,a:number,b:number)=>{c.beginPath();c.arc(0,0,a,0,TAU);c.arc(0,0,b,0,TAU,true);c.closePath();};
const inRing=(c:C2,a:number,f:()=>void,h=0)=>{const p=at(a,h);c.save();c.translate(p[0],p[1]);c.rotate(-a);f();c.restore();};
const TREAD=4.2;
function station(c:C2,t:number){
  const S=cam(t);c.save();c.rotate(S);
  for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4+.35);c.beginPath();c.rect(-17,60,34,IN-60);ol(c,'#B9C4EC',5);c.fillStyle='#8E9BD0';c.fillRect(4,62,9,IN-64);c.strokeStyle=COL.ink;c.lineWidth=3;for(let y=90;y<IN-10;y+=26){c.beginPath();c.moveTo(-17,y);c.lineTo(17,y);c.stroke();}c.restore();}
  c.beginPath();c.arc(0,0,74,0,TAU);ol(c,'#DCE4FF',6);c.beginPath();c.arc(0,0,46,0,TAU);ol(c,COL.coral,5);c.fillStyle=COL.yellow;for(let i=0;i<6;i++){c.save();c.rotate(i*TAU/6);c.beginPath();c.moveTo(0,-8);c.lineTo(13,-38);c.lineTo(-13,-38);c.closePath();c.fill();c.restore();}
  // hull, room, ceiling
  ring(c,R+40,IN-17);ol(c,'#DCE4FF',6);
  ring(c,R,IN);c.fillStyle='#1FA39A';c.fill();ring(c,R,R-46);c.fillStyle='#178A83';c.fill();ring(c,IN+30,IN);c.fillStyle='#35BDB0';c.fill();
  for(let i=0;i<24;i++){const a=i*TAU/24;c.save();c.rotate(-a);c.fillStyle='rgba(11,15,46,.22)';c.fillRect(-1.5,IN,3,R-IN);c.restore();}
  // lamps on the ceiling
  for(let i=0;i<12;i++){c.save();c.rotate(-(i+.5)*TAU/12);c.fillStyle='rgba(255,244,190,.16)';c.beginPath();c.moveTo(-22,IN);c.lineTo(22,IN);c.lineTo(60,R-4);c.lineTo(-60,R-4);c.closePath();c.fill();c.beginPath();c.roundRect(-24,IN-1,48,9,4);c.fillStyle='#FFF6C4';c.fill();c.restore();}
  // portholes: the sky seen through them
  for(let i=0;i<12;i++)inRing(c,i*TAU/12+.13,()=>{c.beginPath();c.arc(0,0,31,0,TAU);ol(c,'#F2F5FF',4);c.beginPath();c.arc(0,0,22,0,TAU);c.fillStyle='#2A1660';c.fill();c.fillStyle='#FFFFFF';for(let k=0;k<4;k++){c.beginPath();c.arc(rnd(i,k)*28-14,rnd(k,i+3)*28-14,1.6+rnd(k,i),0,7);c.fill();}c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;c.beginPath();c.arc(0,0,16,3.4,4.5);c.stroke();},142);
  // things along the wall
  for(const a of [.42,1.75,3.45,4.95])inRing(c,a,()=>plant(c,t+a));
  for(const a of [1.2,3.0,5.95])inRing(c,a,()=>stall(c));
  inRing(c,TREAD,()=>treadmill(c,t));
  // floor
  ring(c,R+17,R);c.fillStyle='#FFD98A';c.fill();c.strokeStyle=COL.ink;c.lineWidth=4;c.beginPath();c.arc(0,0,R,0,TAU);c.stroke();c.beginPath();c.arc(0,0,R+17,0,TAU);c.stroke();
  for(let i=0;i<72;i++){c.save();c.rotate(-i*TAU/72);c.fillStyle=i%2?COL.coral:'#FFD98A';c.fillRect(-20,R+2,40,13);c.restore();}
  c.beginPath();c.arc(0,0,IN,0,TAU);c.lineWidth=4;c.stroke();
  for(let i=0;i<24;i++){const k=(i%2===0);c.save();c.rotate(-(i+.5)*TAU/24);c.beginPath();c.arc(0,R+29,5,0,7);c.fillStyle=(Math.floor(t*4)+i)%2?COL.yellow:'#8E9BD0';c.fill();void k;c.restore();}
  c.restore();}
function plant(c:C2,t:number){const s=Math.sin(t*TAU/2)*.05;c.save();for(let i=-2;i<=2;i++){c.save();c.translate(0,-30);c.rotate(i*.42+s);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-13,-28,0,-58+Math.abs(i)*7);c.quadraticCurveTo(13,-28,0,0);c.closePath();ol(c,i%2?'#6FD06A':'#3FAE55',2.5);c.restore();}c.beginPath();c.moveTo(-18,-34);c.lineTo(18,-34);c.lineTo(13,0);c.lineTo(-13,0);c.closePath();ol(c,'#B0532A',3);c.restore();}
function stall(c:C2){c.beginPath();c.rect(-46,-46,92,46);ol(c,'#8E4FC0',3);c.fillStyle='#A86BD8';for(let i=0;i<4;i++)c.fillRect(-40+i*22,-40,12,36);for(const [x,y] of [[-20,-60],[0,-60],[20,-60],[-10,-76],[10,-76],[0,-91]]){c.save();c.translate(x,y);c.scale(.2,.2);laddoo18(c,48);c.restore();}c.beginPath();c.roundRect(-52,-52,104,9,3);ol(c,'#FFFFFF',3);}
const JOG:Dress18={body:'#FF9CC8',edge:COL.ink,vest:c=>{c.fillStyle='#FFFFFF';c.fillRect(-60,-120,120,90);c.fillStyle=COL.blue;c.fillRect(-60,-34,120,60);},hat:c=>{c.beginPath();c.moveTo(-68,-34);c.quadraticCurveTo(0,-58,68,-34);c.lineTo(70,-16);c.quadraticCurveTo(0,-40,-70,-16);c.closePath();ol(c,COL.yellow,4);}};
function treadmill(c:C2,t:number){
  const near=(f:(t:number)=>number)=>{let a=(cam(t)+f(t)-TREAD)%TAU;if(a>Math.PI)a-=TAU;if(a<-Math.PI)a+=TAU;return a;};
  const a=near(chor),b=near(hal),w=Math.abs(a)<Math.abs(b)?a:b,l=cl(1-Math.abs(w)/2.2),fast=Math.max(vel(chor,t),vel(hal,t))>2.2&&Math.abs(w)<.9;
  c.save();c.scale(.92,.92);c.beginPath();c.roundRect(-62,-15,118,14,7);ol(c,'#4A5490',3);c.strokeStyle='#C9D2F0';c.lineWidth=4;for(let i=0;i<5;i++){const x=-54+((i*22-t*110)%110+110)%110;c.beginPath();c.moveTo(x,-13);c.lineTo(x-4,-4);c.stroke();}
  c.save();c.translate(-6,-15);c.scale(.31,.31);const p=run(t*TAU*2);p[0]=8;p[2]=40+p[2]*.6;p[3]=p[2]+80;p[4]=20+p[4]*.6;p[5]=p[4]+80;toon18(c,p,JOG,{look:[Math.sign(w)*Math.min(1,l*1.4),.05],turn:Math.sign(w)*l,mouth:fast?'o':'flat',big:fast?1.12:1});c.restore();
  c.strokeStyle=COL.ink;c.lineCap='round';for(const [w2,k] of [[13,COL.ink],[7,'#C9D2F0']] as [number,string][]){c.lineWidth=w2;c.strokeStyle=k;c.beginPath();c.moveTo(50,-12);c.lineTo(62,-92);c.lineTo(42,-96);c.stroke();}c.restore();}
// ---- costumes
const HAL:Dress18={body:COL.cream,edge:COL.ink,tash:0,W:46,vest:c=>{c.fillStyle='#FFFFFF';c.fillRect(-80,-130,160,90);c.strokeStyle='#C9D2F0';c.lineWidth=6;c.beginPath();c.moveTo(-22,-120);c.quadraticCurveTo(0,-84,22,-120);c.stroke();c.fillStyle='#4B6BFF';c.fillRect(-80,-52,160,80);c.fillStyle=COL.ink;c.fillRect(-80,-56,160,7);c.fillStyle='#FFFFFF';for(const x of[-30,0,30]){c.beginPath();c.arc(x,-26,6,0,7);c.fill();}},
  hat:c=>{c.save();for(const s of[0,1]){c.beginPath();c.moveTo(-60,-26);c.quadraticCurveTo(-98,-40+s*26,-116,-22+s*34);c.lineTo(-104,-4+s*34);c.quadraticCurveTo(-84,-14+s*18,-58,-14);c.closePath();ol(c,COL.coral,6);}c.beginPath();c.moveTo(-73,-34);c.quadraticCurveTo(-68,-96,0,-94);c.quadraticCurveTo(68,-96,73,-34);c.quadraticCurveTo(0,-76,-73,-34);c.closePath();ol(c,COL.coral,7);c.fillStyle='#FFFFFF';for(const [x,y] of [[-46,-58],[-16,-73],[18,-73],[48,-57]]){c.beginPath();c.arc(x,y,5.5,0,7);c.fill();}c.restore();}};
const CHO:Dress18={body:COL.ink,edge:COL.cream,mask:COL.coral,W:36,vest:c=>{c.fillStyle=COL.yellow;for(let i=0;i<4;i++)c.fillRect(-70,-112+i*33,140,17);},
  hat:c=>{c.save();c.beginPath();c.moveTo(-68,-42);c.quadraticCurveTo(-60,-104,0,-104);c.quadraticCurveTo(60,-104,68,-42);c.closePath();c.lineWidth=16;c.strokeStyle=COL.cream;c.stroke();c.fillStyle='#5BD0C4';c.fill();c.beginPath();c.roundRect(-74,-56,148,20,9);c.lineWidth=8;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#FFFFFF';c.fill();c.beginPath();c.arc(0,-108,15,0,7);c.lineWidth=8;c.stroke();c.fill();c.restore();}};
// ---- acting. upper body: [time, lean, head, armF, foreF, armB, foreB, belan angle (0 = up, + = forward)]
const kf=(K2:V[],t:number)=>{let i=1;while(i<K2.length-1&&t>K2[i][0])i++;const a=K2[i-1],b=K2[i],k=eo((t-a[0])/Math.max(.001,b[0]-a[0]));return b.slice(1).map((v,n)=>lerp(a[n+1],v,k));};
const UPH:V=[14,0,62,140,150,206,-42],UPL:V=[20,-4,162,176,166,190,0];   // chaser with the belan up, runner with the laddoo up
const WIND:V=[-6,-6,70,150,176,232,-74],SLAM:V=[50,-4,-30,30,68,60,122];
const HK:V[]=[[0,...UPH],[.12,...UPH],[.36,...WIND],[.4,...WIND],[.5,...SLAM],[.66,...SLAM],[.98,...[20,4,60,150,30,120,-10]],[1.35,...[14,2,104,184,10,110,12]],[2.9,...[14,2,104,184,10,110,12]],[3.0,...[40,-34,120,150,-70,-120,-40]],[3.12,...[40,-34,120,150,-70,-120,-40]],[3.4,...[-8,-26,40,100,-30,20,0]],[3.8,...[-10,-30,70,130,-20,20,0]],[4.0,...[4,8,62,112,-20,10,0]],[4.5,...[-4,8,64,128,-18,10,0]],[5.0,...[-8,0,66,130,-24,4,0]],[5.2,...UPL],[6.4,...UPL],[7.1,...[30,-8,162,176,60,120,0]],[7.25,...[-34,18,150,168,96,110,0]],[7.48,...[-34,18,150,168,96,110,0]],[7.75,...[14,2,164,176,48,118,0]],[8.25,...[16,2,164,176,48,112,0]],[8.46,...[20,-4,166,178,72,168,0]],[8.52,...[20,-4,166,178,72,168,0]],[8.75,...[-8,-2,158,170,160,206,-24]],[9.0,...[-2,6,150,176,150,204,-34]],[9.45,...[-4,4,150,176,148,204,-34]],[9.65,...[-6,4,96,178,140,200,-30]],[9.98,...[-8,2,96,176,136,198,-28]],[10.2,...[2,-6,66,150,132,196,-26]],[10.48,...[8,-6,64,154,132,196,-26]],[10.6,...[10,-6,64,154,132,196,-26]],[10.73,...[12,0,64,154,132,196,-26]],[11.05,...[0,0,60,140,130,196,-26]],[11.25,...[0,-4,50,130,140,200,-34]],[11.5,...UPH],[12,...UPH]];
const TK:V[]=[[0,...UPL],[.7,...UPL],[.95,...[34,-10,162,176,166,190,0]],[2.9,...[30,-8,162,176,166,190,0]],[3.0,...[-2,14,128,150,120,140,0]],[3.12,...[-2,14,128,150,120,140,0]],[3.4,...[-22,-10,60,110,-60,-20,0]],[3.65,...[-8,-20,50,100,100,150,0]],[3.75,...[2,4,40,90,84,120,10]],[4.45,...[-2,6,30,80,76,128,4]],[4.9,...[0,2,40,110,120,170,-10]],[5.2,...UPH],[5.35,...UPH],[5.6,...WIND],[5.65,...WIND],[5.75,...SLAM],[5.92,...SLAM],[6.3,...[14,4,104,184,-58,190,-12]],[7.4,...[14,4,104,184,-58,190,-12]],[7.6,...[14,4,40,112,-58,190,-12]],[8.5,...[14,4,40,112,-58,190,-12]],[8.62,...[10,4,40,110,-50,180,0]],[8.82,...[2,10,40,90,52,150,0]],[9.0,...[-4,6,30,60,50,120,0]],[9.2,...[30,14,140,232,120,214,0]],[9.8,...[30,14,140,232,120,214,0]],[10.1,...[16,-10,120,215,110,200,0]],[10.36,...[2,0,50,120,40,60,0]],[10.5,...[34,-20,104,96,-30,10,0]],[10.6,...[20,-10,120,130,-30,10,0]],[10.85,...UPL],[12,...UPL]];
const STAND:Pose=[0,0,0,0,0,0,12,2,-14,-10],CROUCH:Pose=[0,0,0,0,0,0,86,-40,40,-72],BRAKE:Pose=[0,0,0,0,0,0,62,50,30,22],SLIDE:Pose=[0,0,0,0,0,0,40,-6,-20,-60];
const legs=(p:V,l:Pose):Pose=>[p[0],p[1],p[2],p[3],p[4],p[5],l[6],l[7],l[8],l[9]];
type Man={p:Pose,x:number,air:number,dir:number,wheel?:number,f:Face18,ba:number,sq:number};
const phase=(f:(t:number)=>number,t:number)=>(cam(t)+f(t))*12+(f===chor?-.41:.41);
const hop=(t:number,a:number,b:number,h:number)=>t>a&&t<b?Math.sin(raw(t,a,b)*Math.PI)*h:0;
function thief(t:number):Man{
  const u=kf(TK,t),v=vel(chor,t),w=(t<.5||t>11.3?1:cl(v/.7))*(t>2.99&&t<5.15?0:1),ph=phase(chor,t);let l=mix(STAND,run(ph),w),wheel:number|undefined;
  if(t>.8&&t<2.98)wheel=t*34;
  if(t>9&&t<10.45)l=mix(l,CROUCH,seg(t,9.0,9.18)*(1-seg(t,10.0,10.36)*.9));if(t>10.36&&t<10.62)l=SLIDE;if(t>10.6&&t<11.1){l=mix(SLIDE,run(t*20),seg(t,10.6,10.7));if(t>10.95)l=mix(l,run(ph),seg(t,10.95,11.1));}
  let air=hop(t,.36,.78,150)+hop(t,3.02,3.4,60)+Math.abs(Math.sin(ph))*10*w;
  let f:Face18={look:[-1,.1],turn:-1,mouth:'tongue',brow:.35};
  if(t>=.4&&t<.8)f={look:[-.8,1],turn:-.8,mouth:'o',big:1.08};
  else if(t>=.8&&t<2.96)f={look:[-1,0],turn:-1,mouth:'tongue',brow:.3,shut:t>1.3&&Math.sin(t*9)>.2?2:0};
  else if(t>=2.96&&t<3.35)f={turn:.4,spin:t*14,mouth:'clack'};
  else if(t>=3.35&&t<3.75)f={look:[.3,-1],turn:.4,mouth:'o'};
  else if(t>=3.75&&t<4.5)f={look:[.8,.0],turn:.8,mouth:'o',big:1+.08*eo((t-3.95)/.2)};
  else if(t>=4.5&&t<5.75)f={look:[1,0],turn:.8,mouth:t<4.7?'smug':'grin',brow:lerp(-.2,1,seg(t,4.5,4.85)),lid:.22*seg(t,4.5,4.9)};
  else if(t>=5.75&&t<6.2)f={look:[1,.3],turn:.8,mouth:'rage',brow:1};
  else if(t>=6.2&&t<8.5)f={look:[1,Math.sin(t*5)*.4-.1],turn:.9,mouth:'flat',brow:.3};
  else if(t>=8.5&&t<8.72)f={look:[1,0],turn:.8,mouth:'flat',big:1.05};
  else if(t>=8.72&&t<9.0)f={look:[.3,.2],turn:.6,mouth:'o',big:1.1};
  else if(t>=9.0&&t<9.7)f={look:[.8,-.7],turn:.7,mouth:'gulp',big:1.12,brow:-.8};
  else if(t>=9.7&&t<10.4)f={look:[.9,-.4],turn:.8,shut:[0,t<9.95?1:0],mouth:t>10.1?'smug':'flat',brow:t>10.1?.7:-.2};
  else if(t>=10.4&&t<10.7)f={look:[.8,-.4],turn:.8,mouth:'grin',brow:.9};
  const dir=t<8.95||t>10.66?1:t<9.07?lerp(1,-1,raw(t,8.95,9.07)):t<10.56?-1:lerp(-1,1,raw(t,10.56,10.66));
  if(t>=10.56&&t<10.75)f={...f,turn:-1,look:[-1,0]};
  const cow=t>9.1&&t<10?Math.sin(t*70)*3:0;
  return {p:legs(u,l),x:chor(t)+cow/R*.4,air,dir:Math.abs(dir)<.12?.12:dir,wheel,f,ba:u[6],sq:t>=3&&t<3.12?.8:1};}
function maker(t:number):Man{
  const u=kf(HK,t),v=vel(hal,t),w=(t<.5||t>11.3?1:cl(v/.7))*(t>2.99&&t<5.15?0:1),ph=phase(hal,t);let l=mix(STAND,run(ph),w),wheel:number|undefined;
  if(t>5.95&&t<7.18)wheel=t*34;if(t>7.15&&t<7.72)l=mix(BRAKE,run(ph),seg(t,7.52,7.72));if(t>3&&t<3.25)l=[0,0,0,0,0,0,40,-10,-46,-80];
  const tip=t>7.6&&t<8.5;if(tip){const s=Math.sin((t-7.5)*TAU*2),k=Math.cos((t-7.5)*TAU*2);l=mix(l,[0,0,0,0,0,0,38*s+26,38*s-34-20*k,-38*s+26,-38*s-34+20*k],seg(t,7.6,7.75)*(1-seg(t,8.4,8.5)));}
  let air=Math.abs(Math.sin(ph))*9*w*(tip?0:1)+hop(t,3.02,3.36,70)+hop(t,5.62,5.98,130)+hop(t,8.62,8.86,40)+hop(t,11.12,11.3,30);
  let f:Face18={look:[1,-.05],turn:.8,mouth:'rage',brow:1,red:.75};
  if(t>=.5&&t<.9)f={look:[.9,.4],turn:.8,mouth:'clack',brow:1,red:lerp(.75,.3,raw(t,.6,.9))};
  else if(t>=.9&&t<1.25)f={turn:.6,mouth:'o',shut:1,red:.2};
  else if(t>=1.25&&t<2.98)f={look:[1,Math.sin(t*6)*.5],turn:.9,mouth:'flat',brow:-.4};
  else if(t>=2.98&&t<3.35)f={turn:.3,spin:-t*14,mouth:'aaa'};
  else if(t>=3.35&&t<4.0)f={look:[.2,-1],turn:.4,mouth:'o'};
  else if(t>=4.0&&t<4.5)f={look:[1,.2],turn:.8,mouth:t<4.2?'o':'soft',big:1.05};
  else if(t>=4.5&&t<5.0)f={look:[-1,.05],turn:lerp(.8,-1,seg(t,4.5,4.65)),mouth:'flat',brow:-.4};
  else if(t>=5.0&&t<5.6)f={look:[-1,0],turn:-1,mouth:'gulp',brow:-1,big:1.18-.08*seg(t,5.3,5.6)};
  else if(t>=5.6&&t<6.2)f={look:[-1,.6],turn:-.9,mouth:'o',brow:-1,big:1.08};
  else if(t>=6.2&&t<7.1)f={look:[1,0],turn:1,mouth:t<6.5?'flat':'grin',brow:t<6.5?-.3:.8,big:t>6.45?1.12:1};
  else if(t>=7.1&&t<7.55)f={look:[1,.1],turn:.9,mouth:'clack',big:1.08};
  else if(t>=7.55&&t<8.62)f={look:[1,-.15],turn:.9,mouth:'smug',brow:.6,lid:.2};
  else if(t>=8.62&&t<9.5)f={look:[1,.55],turn:.7,mouth:'grin',brow:.9};
  else if(t>=9.5&&t<9.98)f={look:[1,-.15],turn:.8,mouth:'soft',brow:-.9,big:1.06};
  else if(t>=9.98&&t<10.73)f={turn:.8,mouth:'aaa',shut:1};
  else if(t>=10.73&&t<11.0)f={turn:.8,mouth:'clack',shut:1};
  else if(t>=11.0&&t<11.12)f={turn:.8,mouth:'flat',shut:[0,1],look:[1,.1]};
  else if(t>=11.12&&t<11.25)f={turn:.8,mouth:'o',look:[1,0],big:1.14};
  else if(t>=11.25)f={...f,red:.75*seg(t,11.2,11.5)};
  return {p:legs(u,l),x:hal(t),air,dir:1,wheel,f,ba:u[6],sq:t>=3&&t<3.12?.86:1};}
/** point in the man's own picture -> ring units */
const own=(m:Man,p:V):V=>{const o=at(m.x,0),x=p[0]*K*m.dir,y=(p[1]-m.air)*K,k=Math.cos(m.x),s=Math.sin(m.x);return [o[0]+x*k+y*s,o[1]-x*s+y*k];};
type Thing=[number,number,number,number];   // x, y, angle (0 = up), size
const mixT=(a:Thing,b:Thing,k:number):Thing=>a.map((v,i)=>lerp(v,b[i],k)) as Thing;
const near=(a:number,ref:number)=>{while(a-ref>Math.PI)a-=TAU;while(a-ref<-Math.PI)a+=TAU;return a;};
const inF=(m:Man):Thing=>{const f=rig18(m.p).fF,a=(m.p[3])*D,p=own(m,[f[0]+Math.sin(a)*34,f[1]+Math.cos(a)*34]);return [p[0],p[1],near(-m.x,0),1];};
const inB=(m:Man):Thing=>{const p=own(m,rig18(m.p).fB);return [p[0],p[1],near(m.ba*D*Math.sign(m.dir)-m.x,0),1];};
function fly(t:number,from:(t:number)=>Thing,to:(t:number)=>Thing,a:number,b:number,h:number,spin:number):Thing{const k=raw(t,a,b),A=from(a-.001),B=to(b+.001),o=mixT(A,B,k),up=4*k*(1-k)*h,l=Math.hypot(o[0],o[1])||1;return [o[0]*(1-up/l),o[1]*(1-up/l),A[2]+near(B[2]-A[2],0)*k+spin*TAU*k,1];}
const LAD=(t:number):Thing=>{const T0=(x:number)=>inF(thief(x)),H0=(x:number)=>inF(maker(x));
  if(t<q.BONK)return T0(t);if(t<q.PLOP)return fly(t,T0,H0,q.BONK,q.PLOP,62,1);if(t<q.SNATCH)return H0(t);return mixT(H0(q.SNATCH-.001),T0(t),eo((t-q.SNATCH)/.1));};
const BEL=(t:number):Thing=>{const T0=(x:number)=>inB(thief(x)),H0=(x:number)=>inB(maker(x));
  if(t<q.BONK)return H0(t);if(t<q.TOK)return fly(t,H0,T0,q.BONK,q.TOK,86,-2);if(t<q.PLUCK)return T0(t);const a=T0(q.PLUCK-.001),b=H0(t);b[2]=a[2]+near(b[2]-a[2],0);return mixT(a,b,eo((t-q.PLUCK)/.2));};
function man(c:C2,m:Man,d:Dress18){const o=at(m.x,0);c.save();c.translate(o[0],o[1]);c.rotate(-m.x);
  c.fillStyle='rgba(11,15,46,.3)';c.beginPath();c.ellipse(0,3,34*(1-Math.min(.5,m.air/300)),5,0,0,7);c.fill();
  c.scale(K*(2-m.sq),K*m.sq);c.translate(0,-m.air);c.scale(m.dir,1);toon18(c,m.p,d,m.f,m.wheel);c.restore();}
const thing=(c:C2,T:Thing,f:(c:C2)=>void)=>{c.save();c.translate(T[0],T[1]);c.rotate(T[2]);c.scale(K*T[3],K*T[3]);f(c);c.restore();};
const fist=(c:C2,m:Man,b:boolean,d:Dress18)=>{const j=rig18(m.p),p=own(m,b?j.fB:j.fF);c.beginPath();c.arc(p[0],p[1],20*K,0,7);c.lineWidth=14*K;c.strokeStyle=d.edge;c.stroke();c.fillStyle=d.body;c.fill();};
// ---- dust: puffs stay where they were made, on the floor of the turning ring
const PUFFS:{t:number,a:number,s:number}[]=[];
for(let t=.72;t<2.9;t+=t<1.05?.022:.06)PUFFS.push({t,a:cam(t)+chor(t)-.08,s:t<1.1?1.5:.75});
for(let t=5.85;t<7.1;t+=t<6.15?.022:.06)PUFFS.push({t,a:cam(t)+hal(t)-.08,s:t<6.2?1.5:.75});
for(let t=7.2;t<7.55;t+=.03)PUFFS.push({t,a:cam(t)+hal(t)+.06,s:1});
for(let t=10.62;t<10.95;t+=.05)PUFFS.push({t,a:cam(t)+chor(t)-.06,s:.8});
function dusts(c:C2,t:number){const S=cam(t);PUFFS.forEach((p,i)=>{const u=t-p.t,life=.42+p.s*.2;if(u<0||u>life)return;const k=u/life,o=at(p.a-S+(rnd(i)-.5)*.1*p.s,8+rnd(i,2)*34*p.s*(.3+k)+k*14);c.globalAlpha=(1-k)*.9;c.beginPath();c.arc(o[0],o[1],(7+13*eo(k*1.6))*p.s*(.7+.5*rnd(i,4))*(1-k*.4),0,7);c.fillStyle=i%3?'#F3E9FF':'#CDBBEE';c.fill();});c.globalAlpha=1;}
function puffsOf(c:C2,m:Man,t:number){    // steam from both ears
  for(let i=0;i<6;i++){const k=((t*2.5+(i%3)/3)%1),s=i<3?-1:1,j=rig18(m.p),p=own(m,[j.hd[0]+s*(78+k*70),j.hd[1]-10-k*40]);c.globalAlpha=(1-k)*(t<1?1-seg(t,.2,.5):seg(t,11.22,11.4));c.beginPath();c.arc(p[0],p[1],(8+20*k)*K,0,7);c.fillStyle='#FFFFFF';c.fill();}c.globalAlpha=1;}
// ---- signs: stand upright on the screen whatever the ring does
function signs(c:C2,t:number,H:Man,T:Man,z:number,cy:number){
  let k=1,fl=1,r=0;
  if(t>8.55&&t<11.1)k=t<9?1-seg(t,8.55,8.7):back((t-10.95)/.15);if(k<=.02)return;
  for(const F of [q.FLIP,q.FLIP2]){const u=t-F;if(u>-.18&&u<0)r+=Math.sin((u+.18)*52)*11;if(u>=-.06&&u<.06)fl=Math.max(.06,Math.abs(u)/.06);if(u>=0&&u<.35)k*=1+.26*Math.sin(cl(u/.35)*Math.PI);}
  if(t>=q.BONK&&t<3.5)r+=Math.sin((t-q.BONK)*30)*13*Math.exp(-(t-q.BONK)*6);
  const kz=cl((z-1)/2.2),size=lerp(66,126,kz),hFront=t>=q.FLIP&&t<q.FLIP2,hLeft=t<1.5||t>6.75;
  const L=[H,T].map((m,i)=>{const front=(i===0)===hFront,half=size*(front?1.09:1.48)*Math.max(1,k),p=at(m.x,lerp(274,212,kz));return {front,half,left:(i===0)===hLeft,x:Math.max(-488+half,Math.min(488-half,p[0]*z)),y:lerp(p[1]*z+cy,-455,io(kz))};});
  const a=L.find(l=>l.left)!,b=L.find(l=>!l.left)!,need=a.half+b.half+22;
  if(Math.abs(a.y-b.y)<size*1.5&&b.x-a.x<need){const d=(need-(b.x-a.x))/2;a.x-=d;b.x+=d;const o=Math.max(0,-488+a.half-a.x)-Math.max(0,b.x-488+b.half);a.x+=o;b.x+=o;}
  for(const l of L){const col=l.front?COL.yellow:COL.coral,f=fl*Math.min(1,k);if(kz>.75){c.fillStyle=col;c.beginPath();c.moveTo(l.x-32,l.y+size*.5*f);c.lineTo(l.x+32,l.y+size*.5*f);c.lineTo(l.x+(l.left?6:-6),l.y+size*(.5+.58*f));c.closePath();c.fill();}
    c.save();c.translate(l.x,l.y);c.scale(1,fl);tag(c,l.front?'AAGE':'PEECHE',0,0,size,col,l.front?COL.ink:'#FFFFFF',r+(l.left?-2:2),k);c.restore();}}
function draw(c:C2,t:number){
  const z=zoom(t);K=.37*(1.17-.17*io(z-1));const fy=floorY(z),cy=fy-R*z,sh=shake(t,[q.HIT,q.BONK,q.HIT2,q.CLACK],22);
  sky(c,t,z);c.save();c.translate(sh[0],cy+sh[1]);c.scale(z,z);
  station(c,t);dusts(c,t);
  const T=thief(t),H=maker(t),L=LAD(t),B=BEL(t),bl=()=>thing(c,B,belan18),la=()=>thing(c,L,x=>laddoo18(x,54));
  const held=t<q.BONK||t>=q.PLUCK?H:T;
  if(t>=6.6&&t<7.15){    // what the halwai sees: along the ring to the thief's back
    const a=H.x+.14,b=T.x+(T.x<H.x?TAU:0)-.12,k=seg(t,6.6,6.85);c.strokeStyle='#FFFFFF';c.lineCap='round';c.lineWidth=8;c.globalAlpha=1-seg(t,7.0,7.15);c.setLineDash([2,17]);c.lineDashOffset=-t*90;c.beginPath();c.arc(0,0,R-118,Math.PI/2-a,Math.PI/2-lerp(a,b,k),true);c.stroke();c.setLineDash([]);c.globalAlpha=1;}
  const bu=(a:number,h:number,u:number,s:number,col=COL.yellow)=>{const p=at(a,h);c.save();c.translate(p[0],p[1]);c.scale(1/3.4,1/3.4);burst(c,0,0,u,s,col);c.restore();};
  bu(.13,6,t-q.HIT,170);bu(.13,6,t-q.HIT2,170);bu((T.x-TAU+H.x)/2,120,t-q.BONK,400);
  if(t<3.0||t>=8.9){man(c,H,HAL);man(c,T,CHO);}else{man(c,T,CHO);man(c,H,HAL);}
  for(const [I,h,s] of [[B,q.TOK,85],[L,q.PLOP,130]] as [Thing,number,number][])bu(Math.atan2(I[0],I[1]),R-Math.hypot(I[0],I[1]),t-h,s,COL.cream);
  bl();if(t<q.BONK||t>=q.TOK)fist(c,held,true,held===H?HAL:CHO);
  la();const lh=t<q.BONK||t>=q.SNATCH?T:H;if(t<q.BONK||t>=q.PLOP)fist(c,lh,false,lh===H?HAL:CHO);
  if(t>11.2||t<.5)puffsOf(c,H,t);
  if(t>q.SNATCH&&t<q.SNATCH+.35)bu(H.x-TAU+.1,125,t-q.SNATCH,48,COL.cream);
  // dizzy stars after the bump
  if(t>3.1&&t<3.75)for(const m of[T,H])for(let i=0;i<3;i++){const j=rig18(m.p),p=own(m,[j.hd[0]+Math.cos(t*9+i*2.1)*100,j.hd[1]-70+Math.sin(t*9+i*2.1)*24]);c.beginPath();for(let n=0;n<10;n++){const a=n*.628,r=n%2?2.6:6.2;c.lineTo(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r);}c.closePath();ol(c,COL.yellow,1.8);}
  // sparks from the heels
  if(t>q.FLIP2-.05&&t<7.55){c.strokeStyle=COL.yellow;c.lineCap='round';for(let i=0;i<12;i++){const f=Math.floor(t*30),p=at(H.x+.07+rnd(i,f)*.05,3+rnd(i,f+1)*8),e=at(H.x+.12+rnd(i,f)*.2,6+rnd(i,f+2)*46);c.lineWidth=3;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(e[0],e[1]);c.stroke();}}
  c.restore();
  // exclamation mark over the halwai on the ceiling
  if(t>=q.BULB&&t<7.05){const k=back((t-q.BULB)/.14)*(1-seg(t,6.93,7.05)),p=at(H.x,-112);c.save();c.translate(p[0]*z,p[1]*z+cy);c.scale(k,k);c.rotate(-.12);c.font='150px Anton';c.textAlign='center';c.textBaseline='middle';c.lineWidth=26;c.lineJoin='round';c.strokeStyle=COL.ink;c.strokeText('!',0,0);c.fillStyle=COL.yellow;c.fillText('!',0,0);c.restore();}
  // hearts for the laddoo
  if(t>9.5&&t<10.3){for(let i=0;i<4;i++){const u=t-9.5-i*.13;if(u<0||u>.6)continue;const p=[L[0]*z+(i%2?1:-1)*(40+i*12),L[1]*z+cy-70-u*190],s=1.5*back(u/.15)*(1-raw(u,.45,.6));c.save();c.translate(p[0],p[1]);c.scale(s,s);c.beginPath();c.moveTo(0,14);c.bezierCurveTo(-30,-8,-14,-28,0,-12);c.bezierCurveTo(14,-28,30,-8,0,14);c.closePath();ol(c,'#FF6F8B',4);c.restore();}}
  signs(c,t,H,T,z,cy);
}
void P;
export default makeScene2D(function*(view){const t=createSignal(0);view.fill('#3A1C78');view.add(<Draw fn={c=>draw(c,Math.min(t(),END))}/>);yield* t(END,END,linear);});
