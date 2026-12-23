import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {P,Pose,Skin,mix,keys,figure,joints,aimAt,run,bigBell,table6,burst,shake,tag,dust} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end as number,D=Math.PI/180;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);},seg=(t:number,a:number,b:number)=>io((t-a)/(b-a)),raw=(t:number,a:number,b:number)=>cl((t-a)/(b-a));
const G=430,S=1.35,SM=(t:number)=>t>5?t-END:t;                 // SM: seconds from the cut, negative before it
const GOLD='#F6B51E',GOLD2='#B9780A',WALL='#13868A',WALL2='#0F7378';
const TX=360,TY=212,CH=20,BX=360,BY=-575,PX=600,LX=-600,LY=36;   // table, bell, pan, lamp
const ol=(c:C2,f:string,w=8)=>{c.lineWidth=w*2;c.strokeStyle=COL.ink;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const bez=(p:V[],u:number)=>{const v=1-u;return [0,1].map(i=>v*v*v*p[0][i]+3*v*v*u*p[1][i]+3*v*u*u*p[2][i]+u*u*u*p[3][i]);};
// ---------- the dart. centre of the stick, angle, facing (1 right, -1 left)
const LANE=52,slowX=(s:number)=>-210+120*s;
const swing=(t:number)=>{let b=0;for(const [i,d] of (q.DINGS as number[]).entries()){const u=t-d;if(u>0)b+=(i%2?-1:1)*Math.sin(u*12)*.2*Math.exp(-u*3.2);}return b;};
const laneY=(x:number)=>LANE+.045*Math.min(0,x+210);
const F1:V[]=[[350,40],[-900,-700],[BX,60],[BX,BY+252]],F2:V[]=[[BX,BY+252],[BX-30,-130],[-250,-430],[LX+40,LY]];
type Dt={x:number,y:number,a:number,f:number,gum:number};
function dartAt(t:number):Dt{const s=SM(t);
  if(t>=q.SLOW||t<q.SNAP){const x=slowX(s);return {x,y:laneY(x),a:.02*Math.sin(s*2.2),f:1,gum:0};}
  if(t<q.PAN){const u=t-q.SNAP,d=q.PAN-q.SNAP,x0=slowX(q.SNAP),A=(PX-150-x0-120*d)/(d*d*d);return {x:x0+120*u+A*u*u*u,y:LANE,a:0,f:1,gum:0};}
  if(t<q.POP){const u=t-q.PAN,p=u<.22?-24*Math.sin(u/.22*Math.PI):150*Math.pow((u-.22)/.78,1.7)+Math.sin(t*48)*5;return {x:PX-150-p,y:LANE+Math.sin(u*40)*15*Math.exp(-u*5)+Math.sin(t*37)*3,a:Math.sin(u*40)*.16*Math.exp(-u*4),f:1,gum:Math.max(0,p)};}
  if(t<q.BELL){const u=t-q.POP,k=u/(q.BELL-q.POP),p=bez(F1,k*.35+k*k*.65);return {x:p[0],y:p[1],a:-(Math.PI*4.5)*(1-Math.pow(1-u/(q.BELL-q.POP),1.9)),f:1,gum:0};}
  if(t<q.OUT){const u=t-q.BELL,b=swing(t),w=5*seg(u,0,.1)*(1-seg(t,q.OUT-.1,q.OUT))+Math.sin(u*Math.PI*8)*10*Math.min(1,u*8)*Math.min(1,(q.OUT-t)*8),y=252;return {x:BX+w*Math.cos(b)-y*Math.sin(b),y:BY+w*Math.sin(b)+y*Math.cos(b),a:-Math.PI/2+b+w*.006,f:1,gum:0};}
  if(t<q.LAMP){const k=raw(t,q.OUT,q.LAMP),p=bez(F2,k),r=bez(F2,Math.min(1,k+.02)),w=bez(F2,k-.02);let a=Math.atan2(r[1]-w[1],r[0]-w[0])+Math.PI;if(a>Math.PI)a-=2*Math.PI;const b=swing(t)*(1-cl(k/.2)),j=cl(k/.34);return {x:p[0]-252*Math.sin(b),y:p[1]-252*(1-Math.cos(b)),a:lerp(Math.PI/2+b,a,j*j*(3-2*j)),f:-1,gum:0};}
  if(t<q.FLY){const u=t-q.LAMP;return {x:LX+Math.sin(u*31)*9,y:LY+Math.cos(u*27)*8,a:Math.sin(u*23)*.2,f:u<.5?-1:1,gum:0};}
  const k=raw(t,q.FLY,q.SLOW),x1=slowX(q.SLOW-END),v=120*(q.SLOW-q.FLY);return {x:lerp(LX,x1,1-(1-k)*(1-k))+ (k>0?0*v:0),y:lerp(LY,laneY(x1),k),a:0,f:1,gum:0};}
function dart(c:C2,t:number,o:Dt){const s=SM(t),hot=t<q.LAMP+.15?0:t<q.FLY?raw(t,q.LAMP+.15,q.LAMP+.7):1-seg(t,q.FLY+.3,9.3);
  c.save();c.translate(o.x,o.y);c.rotate(o.a);c.scale(o.f,1);c.lineCap='round';c.lineJoin='round';
  const cx=112+o.gum,fl=Math.sin(t*(Math.abs(s)<2.5?7:38))*7;
  if(hot>0){c.save();c.globalAlpha=hot*.55;const g=c.createRadialGradient(cx,0,10,cx,0,150);g.addColorStop(0,'#FFE27A');g.addColorStop(1,'rgba(255,120,40,0)');c.fillStyle=g;c.fillRect(cx-150,-150,300,300);c.restore();}
  // fins
  for(const d of [-1,1]){c.beginPath();c.moveTo(-70,d*10);c.quadraticCurveTo(-112,d*52+fl,-164,d*50+fl*1.6);c.quadraticCurveTo(-146,d*22,-134,d*6);c.closePath();ol(c,COL.yellow,8);}
  // stick with stripes
  c.beginPath();c.roundRect(-140,-19,232,38,14);ol(c,COL.cream,8);c.save();c.beginPath();c.roundRect(-140,-19,232,38,14);c.clip();c.fillStyle=COL.blue;for(let i=0;i<6;i++){c.beginPath();const x=-136+i*44;c.moveTo(x,20);c.lineTo(x+20,20);c.lineTo(x+34,-20);c.lineTo(x+14,-20);c.closePath();c.fill();}c.restore();
  // rubber cup, neck stretches like gum
  const R=mixc(COL.coral,'#FFB12E',hot),w=o.gum>0?lerp(24,8,cl(o.gum/150)):24;
  c.beginPath();c.moveTo(84,-22);c.quadraticCurveTo(lerp(84,cx,.5),-w,cx-26,-w);c.quadraticCurveTo(cx+2,-26,cx+22,-54);c.lineTo(cx+36,-50);c.lineTo(cx+36,50);c.lineTo(cx+22,54);c.quadraticCurveTo(cx+2,26,cx-26,w);c.quadraticCurveTo(lerp(84,cx,.5),w,84,22);c.closePath();ol(c,R,8);
  c.beginPath();c.ellipse(cx+35,0,11,51,0,0,7);ol(c,mixc('#B8301A','#FF7A1E',hot),6);c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=7;c.beginPath();c.moveTo(cx-6,-24);c.quadraticCurveTo(cx+6,-30,cx+12,-38);c.stroke();
  // two glued paper eyes and one brow
  const spin=(t>q.PAN&&t<q.BELL)||(t>=q.BELL&&t<q.OUT+.15),sure=Math.max(raw(s,-2.4,-1.4)*(1-raw(s,.15,.5)),0)*(t<q.SNAP||t>=q.SLOW?1:0),down=t<q.SNAP?seg(t,.15,.6):0,mad=t>=q.LAMP+.3&&t<q.SLOW+1?1-raw(t,q.SLOW,q.SLOW+1):0;
  for(const [ex,r,k] of [[-22,33,0],[42,36,1]] as V[]){const big=r*(1+.16*down+(spin?.12*Math.sin(t*30+k*2):0));c.beginPath();c.ellipse(ex,-38,big,big,0,0,7);ol(c,'#FFFFFF',7);
    let px=.42,py=.05;if(spin){px=Math.cos(t*19+k*2.4)*.5;py=Math.sin(t*19+k*2.4)*.5;}else if(down>0){const a=lerp(0,1,down);px=lerp(.42,clampp((-180-o.x-ex)/130)*.45,a);py=lerp(.05,.5,a);}
    c.fillStyle=COL.ink;c.beginPath();c.arc(ex+px*big,-38+py*big,big*(down>.5?.36:.46),0,7);c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.arc(ex+px*big+5,-38+py*big-6,big*.13,0,7);c.fill();
    const lid=Math.max(sure*.42,mad*.4);if(lid>0){c.save();c.beginPath();c.arc(ex,-38,big+1,0,7);c.clip();c.fillStyle=COL.coral;c.translate(ex,-38);c.rotate(mad>.3?(k?-.28:.12)*mad+.16:.12);c.fillRect(-60,-big-20,120,20+big*2*lid);c.fillStyle=COL.ink;c.fillRect(-60,-big+big*2*lid,120,7);c.restore();}}
  const bel=seg(t,q.BELL-.12,q.BELL)*(1-seg(t,q.OUT,q.OUT+.2)),by=-88+bel*44-down*24-(spin?8*(1-bel):0)+(sure+mad)*6;c.strokeStyle=COL.ink;c.lineWidth=17;c.beginPath();c.moveTo(-50,by-(mad+sure)*10+down*14);c.quadraticCurveTo(8,by-22+(mad+sure)*14-down*20,76,by+(mad+sure)*12+down*12);c.stroke();
  c.restore();
  if(t>q.LAMP+.35&&t<q.SLOW+.5)for(let i=0;i<8;i++){const k=(t*2.2+i/8)%1,d=i%2?1:-1;c.globalAlpha=(1-k)*.8*(1-raw(t,q.SLOW,q.SLOW+.5));c.fillStyle='#FFFFFF';c.beginPath();c.arc(o.x-10+d*(30+k*90),o.y-90-k*90,12+k*22,0,7);c.fill();}c.globalAlpha=1;
}
const clampp=(x:number)=>Math.max(-1,Math.min(1,x));
const hx=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const mixc=(a:string,b:string,p:number)=>{const A=hx(a),B=hx(b);return `rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],cl(p)))).join(',')})`;};
// ---------- the lucky man
const DN:Pose=[88,-34,0,0,-30,-60,70,-20,20,-62],LOOK:Pose=[17,32,30,58,-10,14,16,-8,-6,-20],UP:Pose=[-6,-10,120,168,-30,20,10,2,-12,-12],PROUD:Pose=[-8,-10,60,112,46,120,12,2,-14,-10];
const CX=-150,HX=60;                                                     // the coin's place and where he stands to pick it up
const towerTop=(n:number)=>TY-13-n*CH;
const down=()=>aimAt(DN,CX+8,G-46,HX,G,S,-1,-1);
type Man={x:number,p:Pose,dir:number,air:number,face:Skin['face']};
function man(t:number):Man{
  if(t<2.3)return {x:HX,p:down(),dir:-1,air:0,face:'grin'};
  if(t<2.62)return {x:HX,p:mix(down(),UP,eo((t-2.3)/.3)),dir:-1,air:0,face:'laugh'};
  if(t<3.3){const k=raw(t,2.62,3.3),p=[...run(t*13)];p[2]=128;p[3]=170;p[0]=8;return {x:lerp(HX,188,k),p,dir:1,air:Math.abs(Math.sin(t*13))*46,face:'laugh'};}
  const st:Pose=[6,8,0,0,-24,-14,14,2,-12,-12];
  if(t<4.1){const k=seg(t,3.3,3.85),y=lerp(-60,towerTop(5)-6,seg(t,3.55,4.0));return {x:188,p:mix(UP,aimAt(st,TX-4,y,188,G,S,1,-1),k),dir:1,air:0,face:'shut'};}
  if(t<q.BELL+.06){const w=Math.sin(t*Math.PI*8)*14,p=[...PROUD];p[2]+=w;p[4]-=w;return {x:188,p:mix(aimAt(st,TX-4,towerTop(5)-6,188,G,S,1,-1),p,eo((t-4.1)/.14)),dir:1,air:0,face:'laugh'};}
  if(t<5.3){const j=Math.sin(t*60)*3,w:Pose=[-14+j,-8,150,176,-150,-176,18,4,-20,-14];return {x:188,p:mix(PROUD,w,eo((t-q.BELL-.06)/.16)),dir:1,air:t<4.8?Math.abs(Math.sin((t-4.56)*13))*22:0,face:'what'};}
  if(t<7.0){const k=raw(t,5.4,6.9),p=[...run(t*14)];p[0]=26;p[1]=14;p[2]=84+Math.sin(t*14)*12;p[3]=96;p[4]=64-Math.sin(t*14)*12;p[5]=80;const m=eo((t-5.3)/.18);return {x:lerp(188,HX,k),p:mix(LOOK,p,m*(1-raw(t,6.8,7.0))),dir:t<5.4?1:-1,air:m*Math.abs(Math.sin(t*14))*18*(1-raw(t,6.8,7.0)),face:'what'};}
  const b=seg(t,q.BEND[0],q.BEND[1]),p=mix(LOOK,down(),b);if(b<1)p[1]+=Math.sin(Math.min(1,(t-7)/1.2)*Math.PI)*6;return {x:HX,p,dir:-1,air:0,face:t>q.FLAT-.1?'grin':'what'};
}
function hair(c:C2,t:number,h:V){const s=SM(t),on=s>=q.HAIR[1]-END&&s<q.HAIR[0]?eo((s-(q.HAIR[1]-END))/.35):0,u=t-q.HAIR[0],bo=u>0&&u<1.6?Math.sin(u*24)*Math.exp(-u*3.2):0;
  const H=lerp(84,15,on)*(1+.5*bo),lean=lerp(Math.sin(t*4*Math.PI)*4,62,on)+bo*30,x=h[0],y=h[1]-44*S;
  c.lineCap='round';c.lineJoin='round';for(const [w,k] of [[21,COL.cream],[11,COL.ink]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();for(let i=0;i<=40;i++){const a=i/40,r=19*(1-a*.3);c.lineTo(x+lean*a+Math.sin(a*Math.PI*5)*r,y+4-H*a-Math.cos(a*Math.PI*5)*r*.45+r*.45);}c.stroke();}}
// ---------- the coin
function coinFace(c:C2,x:number,y:number,r:number,rot:number,sq=1,sx=1){c.save();c.translate(x,y);c.scale(sx,sq);c.rotate(rot);c.beginPath();c.arc(0,0,r,0,7);ol(c,GOLD,7);c.beginPath();c.arc(0,0,r*.72,0,7);c.strokeStyle=GOLD2;c.lineWidth=5;c.stroke();c.fillStyle=GOLD2;c.font=`${r*1.05}px Anton`;c.textAlign='center';c.textBaseline='middle';c.fillText('₹',0,r*.06);c.restore();}
const flat=(c:C2,x:number,y:number,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.roundRect(-44,-CH/2+1,88,CH-2,8);ol(c,GOLD,6);c.fillStyle=GOLD2;for(let i=-3;i<4;i++)c.fillRect(i*11-2,-5,4,10);c.fillStyle='#FFE08A';c.fillRect(-36,-7,30,4);c.restore();};
const RC=36;
function coin(c:C2,t:number,fist:V){
  if(t<2.3){coinFace(c,CX-12,G-RC,RC,.1);return;}
  if(t<3.72){coinFace(c,fist[0],fist[1]-lerp(-4,34,eo((t-2.3)/.3)),RC,Math.sin(t*6)*.2,1,lerp(1,.2,seg(t,3.35,3.7))||.2);return;}
  if(t<q.HOP){const b=t<q.PLACE?fist[1]-2:towerTop(5)+CH/2+tremble(t,4);flat(c,TX+(t>q.PLACE?tremX(t,4):0),Math.min(b,towerTop(5)+CH/2),0);return;}
  if(t<q.DROP){const k=raw(t,q.HOP,q.DROP),h=k<.4?eo(k/.4):k<.6?1:1-Math.pow((k-.6)/.4,2);coinFace(c,lerp(TX,292,k),lerp(lerp(towerTop(5),G-RC,k>.6?1:0),-10,h),RC*1.1,k*7,1,Math.max(.25,Math.abs(Math.cos(k*9))));
    if(k>.3&&k<.72)for(let i=0;i<8;i++){const a=i*.785+t*3;c.strokeStyle=COL.yellow;c.lineWidth=8;c.lineCap='round';c.beginPath();const X=lerp(TX,292,k);c.moveTo(X+Math.cos(a)*62,-10+Math.sin(a)*62);c.lineTo(X+Math.cos(a)*84,-10+Math.sin(a)*84);c.stroke();}return;}
  const k=raw(t,q.DROP,7.0),x=lerp(292,CX,1-Math.pow(1-k,1.6)),bo=Math.abs(Math.sin((t-q.DROP)*11))*50*Math.exp(-(t-q.DROP)*4);
  if(t<7.0){coinFace(c,x,G-RC-bo,RC,(x-292)/RC);return;}
  if(t<q.FLAT){const u=(t-7)/(q.FLAT-7),sq=lerp(1,.24,u*u);coinFace(c,x+Math.sin(u*u*60)*9*(1-u),G-RC*sq,RC,-12.3+u*u*20,sq);return;}
  const up=seg(t,q.BEND[1],q.BEND[1]+.35);coinFace(c,CX-12*up,G-RC*lerp(.24,1,up),RC,.1,lerp(.24,1,up));
}
const tremAmp=(t:number)=>{let a=0;for(const d of q.DINGS){const u=t-d;if(u>=0&&u<.3)a=Math.max(a,1-u/.3);}return a;};
const tremX=(t:number,i:number)=>Math.sin(t*70+i*1.8)*(4+i*3.4)*tremAmp(t),tremble=(t:number,i:number)=>-Math.abs(Math.sin(t*50+i))*5*i*.3*tremAmp(t);
// ---------- room
function room(c:C2,t:number){c.fillStyle=WALL;c.fillRect(-1700,-2000,3400,4000);c.fillStyle=WALL2;for(let i=0;i<18;i++)c.fillRect(-1640+i*190,-2000,84,2430);
  const li=(t>q.LAMP&&t<q.FLY?1:.42+.05*Math.sin(t*Math.PI*2));const g=c.createRadialGradient(LX,LY,30,LX,LY,560);g.addColorStop(0,`rgba(255,226,122,${.75*li})`);g.addColorStop(1,'rgba(255,226,122,0)');c.fillStyle=g;c.fillRect(LX-560,LY-560,1120,1120);
  // window with a sleepy sun
  c.save();c.translate(-190,-520);c.beginPath();c.roundRect(-150,-170,300,340,18);ol(c,'#9ADFF0',11);c.save();c.beginPath();c.roundRect(-150,-170,300,340,18);c.clip();c.fillStyle=COL.yellow;c.beginPath();c.arc(50,-50,62,0,7);c.fill();c.fillStyle='#FFFFFF';for(const [x,y,r] of [[-70,70,46],[-20,54,58],[40,76,44]]){c.beginPath();c.arc(x+Math.sin(t*Math.PI/5)*16,y,r,0,7);c.fill();}c.restore();c.strokeStyle=COL.ink;c.lineWidth=11;c.beginPath();c.moveTo(0,-170);c.lineTo(0,170);c.moveTo(-150,0);c.lineTo(150,0);c.stroke();c.restore();
  c.fillStyle='#E9C79A';c.fillRect(-1700,G,3400,1600);c.fillStyle=COL.ink;c.fillRect(-1700,G-5,3400,12);c.fillStyle='#D9AE78';for(let i=0;i<5;i++)c.fillRect(-1700,G+70+i*i*26+i*60,3400,8);
  c.fillStyle='#0B5A5E';c.fillRect(-1700,G-44,3400,40);
  // rug
  c.beginPath();c.ellipse(0,G+66,520,40,0,0,7);ol(c,COL.coral,8);c.beginPath();c.ellipse(0,G+66,440,27,0,0,7);c.strokeStyle=COL.yellow;c.lineWidth=8;c.stroke();
}
function lamp(c:C2,t:number,front:boolean){const u=t-q.LAMP,sw=u>0&&u<5?Math.sin(u*5)*.2*Math.exp(-u*.9)*(u<1?1:1):0,PV=-1000;c.save();c.translate(LX,PV);c.rotate(sw);c.translate(0,LY-PV);const on=t>q.LAMP&&t<q.FLY;
  if(!front){c.strokeStyle=COL.ink;c.lineWidth=13;c.setLineDash([24,12]);c.beginPath();c.moveTo(0,-3000);c.lineTo(0,-170);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(-92,-96);c.lineTo(92,-96);c.lineTo(112,104);c.lineTo(-112,104);c.closePath();ol(c,on?'#FFF3B0':'#FFD978',10);}
  else{c.globalAlpha=on?.45:.25;c.fillStyle='#FFFFFF';c.beginPath();c.moveTo(-70,-80);c.lineTo(-34,-80);c.lineTo(-48,90);c.lineTo(-90,90);c.fill();c.globalAlpha=1;for(const x of [-34,34]){c.strokeStyle=COL.ink;c.lineWidth=8;c.beginPath();c.moveTo(x*.85,-96);c.lineTo(x*1.1,104);c.stroke();}
    c.beginPath();c.moveTo(-110,-92);c.quadraticCurveTo(-60,-176,0,-184);c.quadraticCurveTo(60,-176,110,-92);c.closePath();ol(c,GOLD,10);c.beginPath();c.roundRect(-126,96,252,30,12);ol(c,GOLD,10);}
  c.restore();}
function pan(c:C2,t:number){const u=t-q.PAN,v=t-q.POP,sw=(u>0?Math.sin(u*18)*.05*Math.exp(-u*3):0)+(t>=q.PAN+.3&&t<q.POP?-.07*Math.pow((t-q.PAN-.3)/.7,2):0)+(v>0?Math.sin(v*17)*.13*Math.exp(-v*1.5):0);
  c.save();c.translate(PX+22,-300);c.beginPath();c.arc(0,0,15,0,7);ol(c,COL.cream,8);c.rotate(sw);c.beginPath();c.roundRect(-15,0,30,240,12);ol(c,'#8A3B12',9);c.beginPath();c.ellipse(16,350,42,136,0,0,7);ol(c,'#3A4058',11);c.beginPath();c.ellipse(0,350,36,130,0,0,7);ol(c,'#5B637F',9);c.beginPath();c.ellipse(-3,350,22,100,0,0,7);c.fillStyle='#454C66';c.fill();c.strokeStyle='#9AA4C4';c.lineWidth=7;c.beginPath();c.ellipse(-4,350,30,118,0,2.4,3.7);c.stroke();c.restore();}
function camera(t:number):V{const s=SM(t),k=(s+2.1)/4;const slow=[lerp(-130,-84,k),lerp(10,40,k),lerp(1.08,1.52,k)];
  if(t<q.SNAP||t>=7.9)return slow;const A=[400,30,1.1],W=[-5,-85,.82],T=[250,-95,1.0],L=[-300,50,.9];
  const m=(a:V,b:V,u:number)=>a.map((v,i)=>lerp(v,b[i],io(u)));
  if(t<3.3)return m([...slow],A,(t-1.9)/.55);if(t<4.1)return m(A,W,(t-3.42)/.35);if(t<5.3)return m(W,T,(t-4.12)/.36);if(t<5.95)return m(T,W,(t-5.35)/.4);if(t<7.4)return m(W,L,(t-5.95)/.4);
  const e=camera(7.9001);return m(L,e,(t-7.4)/.5);}
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);
  view.add(<Draw fn={c=>{const t=time()%END,s=SM(t),[cx,cy,z]=camera(t),[sx,sy]=shake(t,[q.PAN,q.POP,...q.DINGS,q.LAMP],15),d=dartAt(t),slow=t<q.SNAP?1-raw(t,1.75,1.9):raw(t,7.55,7.9);
    c.save();c.translate(sx,sy);c.scale(z,z);c.translate(-cx,-cy);
    room(c,t);lamp(c,t,false);pan(c,t);
    if(slow>0){c.fillStyle=`rgba(11,15,46,${.2*slow})`;c.fillRect(-1700,-2000,3400,4400);}
    // table, tower
    c.save();c.translate(TX,TY);c.scale(1.15,1.147);table6(c,-1);c.restore();for(let i=0;i<4;i++)flat(c,TX+tremX(t,i)*.7+(i%2?3:-3),TY-13-CH*(i+.5)+tremble(t,i));
    // rings of sound from the bell
    for(const b of q.DINGS){const u=(t-b)/.55;if(u>0&&u<1)for(let i=0;i<2;i++){c.globalAlpha=(1-u)*.9;c.strokeStyle=COL.yellow;c.lineWidth=13*(1-u)+3;c.beginPath();c.arc(BX,-330,120+u*420+i*50,.18*Math.PI,.82*Math.PI);c.stroke();}}c.globalAlpha=1;
    const inside=(t>=q.POP&&t<q.OUT+.24)||(t>=q.LAMP-.04&&t<q.FLY);if(inside)dart(c,t,d);
    c.strokeStyle=COL.ink;c.lineWidth=15;c.beginPath();c.moveTo(BX,-2000);c.lineTo(BX,BY+10);c.stroke();const bs=swing(t);
    c.save();c.translate(BX,BY);c.scale(1.2,1.2);bigBell(c,bs,1,9);c.restore();lamp(c,t,true);
    const m=man(t),bk=t>2.35&&t<6;
    if(!inside&&bk)dart(c,t,d);
    c.save();c.globalAlpha=.25;c.fillStyle=COL.ink;c.beginPath();c.ellipse(m.x+(m.dir<0?-60:0)*(s>-1.2&&s<2.3?1:.2),G+12,150,14,0,0,7);c.fill();c.restore();
    const h=figure(c,m.x,G,S,m.dir,m.p,{body:COL.cream,edge:COL.ink,m:.3,E:10,air:m.air,face:m.face,vest:c=>{c.fillStyle=COL.yellow;c.fillRect(-70,-140,140,160);c.fillStyle=COL.coral;for(let i=0;i<4;i++)c.fillRect(-70,-120+i*34,140,13);}});
    hair(c,t,h.head);coin(c,t,h.fist);if(t<4.05||t>q.BEND[1]+.1){c.fillStyle=COL.ink;c.beginPath();c.arc(h.fist[0]+8*-m.dir*0,h.fist[1],26,0,7);c.fill();c.fillStyle=COL.cream;c.beginPath();c.arc(h.fist[0],h.fist[1],19,0,7);c.fill();}
    // lines of speed
    const v=t>q.SNAP+.2&&t<q.PAN?1:t>q.OUT&&t<q.LAMP?1:0;if(v&&!inside)for(let i=0;i<7;i++){const o=(i-3)*19,L=150+rnd(i,Math.floor(t*30))*190;c.save();c.translate(d.x,d.y);c.rotate(d.a);c.scale(d.f,1);c.strokeStyle=COL.cream;c.lineWidth=8;c.lineCap='round';c.globalAlpha=.8;c.beginPath();c.moveTo(-190,o);c.lineTo(-190-L,o);c.stroke();c.restore();}
    if(slow>0&&!inside)for(let i=0;i<6;i++){const k=((s+3)*.55+i/6)%1,o=(i-2.5)*22;c.globalAlpha=.55*slow*Math.sin(k*Math.PI);c.strokeStyle='#FFFFFF';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(d.x-180-k*190,d.y+o);c.lineTo(d.x-250-k*190,d.y+o);c.stroke();}c.globalAlpha=1;
    if(!inside&&!bk)dart(c,t,d);
    if(t>q.POP+.08&&t<q.BELL-.16)for(let i=0;i<4;i++){const a=t*8+i*1.57;tagStar(c,d.x+Math.cos(a)*120,d.y+Math.sin(a)*60-20,17);}
    burst(c,PX-20,LANE,t-q.PAN,170);burst(c,PX-40,LANE,t-q.POP,190,COL.coral);burst(c,LX,LY,t-q.LAMP,230);dust(c,292,G,t-q.DROP,.5);
    c.restore();
    const on=s>-1.02&&s<1.55;if(on)tag(c,'BAAL BAAL BACHA',0,-640,136,COL.yellow,COL.ink,-2,eo((s+1.02)/.2)*(1-raw(s,1.42,1.55)));
  }}/>);
  yield* time(END,END,linear);
});
function tagStar(c:C2,x:number,y:number,r:number){c.save();c.translate(x,y);c.beginPath();for(let i=0;i<10;i++){const a=i*.628,k=i%2?r*.45:r;c.lineTo(Math.cos(a)*k,Math.sin(a)*k);}c.closePath();ol(c,COL.yellow,5);c.restore();}
void P;void joints;void D;
