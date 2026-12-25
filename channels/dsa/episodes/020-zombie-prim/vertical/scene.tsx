import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end as number,LOG=cue.log as number[][],HIST=cue.hist as Record<string,number[]>[],START=cue.start as number[],QUIZ=cue.quiz as number[][];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;type Pt=number[];
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,I=COL.ink,CR=COL.cream,YE=COL.yellow,OR='#FF8A3C',RED='#E8274B',GR='#7BD14A',GD='#4E9A2E',PINK='#FF6FA8',SKY='#8FE3FF',W='#FFFFFF',SKIN='#D0915F';
const M=(cue.P as Pt[]).map(([x,y])=>[(x+.6)*56,(y+.2)*56-5]);
const CAP:Cap[]=[
 ['a1',0,'COLONY MEIN *ZOMBIE!*'],['a1',.42,'BATAO, *AAKHIR TAK*'],['a1',.72,'KAUN *BACHEGA?*'],
 ['a2',0,'*SHARMA JI KA BETA?*'],['a2',.34,'WO *SABSE DOOR* BHAAGA'],['a2',.68,'PAANI KI *TANKI* PE!'],
 ['a3',0,'YA *CHINTU?*'],['a3',.24,'JO ZOMBIE KE *PAAS HI*'],['a3',.58,'*KOODEDAAN* MEIN GHUS GAYA?'],
 ['b1',0,'YE ZOMBIE *CHALTA NAHI*'],['b1',.26,'*HAATH LAMBA* KARTA HAI'],['b1',.53,'AUR *AALSI* HAI'],['b1',.7,'TOH JO *SABSE PAAS*'],['b1',.87,'*PEHLE WO!*'],
 ['b2',0,'*3 METRE*'],['b2',.32,'*PAKDA!*'],['b2',.55,'AB YE BHI *ZOMBIE*'],
 ['b3',0,'TOH AB *SABKA NUMBER*'],['b3',.4,'*SABSE PAAS* WALE'],['b3',.7,'ZOMBIE SE *GINO*'],
 ['b4',0,'PHIR *SABSE CHHOTA* NUMBER'],['b4',.42,'*PAKDA!*'],['b4',.56,'PHIR *SABSE CHHOTA*'],['b4',.86,'*PAKDA!*'],
 ['c1',0,'SHARMA JI KA BETA'],['c1',.15,'*HANS* RAHA THA'],['c1',.28,'*15 METRE* DOOR!'],['c1',.45,'PAR ZOMBIE *BADHTE GAYE*'],['c1',.62,'AUR NUMBER *GIRTA GAYA*'],['c1',.79,'*11*'],['c1',.87,'*8*'],['c1',.94,'*6!*'],
 ['c2',0,'AA JA, *TOPPER!*'],
 ['c3',0,'AUR *CHINTU?*'],['c3',.2,'SHURU SE, *7 PE HI* ATKA HAI'],['c3',.58,'*WAHI* BACHA'],['c3',.76,'*SABSE AAKHIR* TAK!'],
 ['d1',0,'*DIMAAG!*'],['d1',.42,'ARE, YE TOH *KHAALI* HAI!'],
 ['e1',0,'DEKHO, *SAB JUD GAYE*'],['e1',.29,'SIRF *30 METRE* HAATH MEIN'],['e1',.6,'ISSE KAM MEIN'],['e1',.77,'*KOI TAREEKA NAHI!*'],
 ['e2',0,'ISE KEHTE HAIN, *PRIM*'],
 ['e3',0,'*DIJKSTRA* JAISA HI HAI'],['e3',.2,'BAS *EK CHEEZ* BADLI'],['e3',.37,'WAHAN NUMBER, *SHURU WALE*'],['e3',.55,'SE GINTE HAIN'],['e3',.67,'YAHAN, *SABSE PAAS*'],['e3',.83,'WALE *ZOMBIE SE!*'],
 ['g1',0,'*AB TUM*'],['g1',.2,'ZOMBIE *A* PE HAI'],['g1',.5,'AUR HAATH, SIRF *IN RASTON* PE'],
 ['g2',0,'AAKHIR TAK, *KAUN BACHEGA?*'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0.01)return;c.save();c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;z=Math.min(z,(480-Math.abs(x))*2/w);c.translate(x,y);c.rotate(rot);c.scale(z,z);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1));
const path=(c:Cx,p:Pt[])=>{c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));};
const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';path(c,p);c.stroke();};
let K=1;   // outline factor, thinner on big figures
const ol=(c:Cx,f:string|CanvasGradient,w=7)=>{c.lineWidth=w*K;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const poly=(c:Cx,p:Pt[],f:string,w=7)=>{path(c,p);c.closePath();ol(c,f,w);};
const disc=(c:Cx,x:number,y:number,r:number,f:string,w=7)=>{if(r<=.2)return;c.beginPath();c.arc(x,y,r,0,7);ol(c,f,w);};
const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number,f:string,lw=7)=>{c.beginPath();c.roundRect(x,y,w,h,r);ol(c,f,lw);};
const hex=(s:string)=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const mix=(a:string,b:string,p:number)=>{const A=hex(a),B=hex(b);return `rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],p))).join(',')})`;};
function burst(c:Cx,x:number,y:number,t:number,n=26,cols=[YE,OR,GR,CR,SKY]){if(t<0||t>1.6)return;for(let i=0;i<n;i++){const a=rnd(i,3)*TAU,v=260+rnd(i,4)*520,px=x+Math.cos(a)*v*eo(t/1.2),py=y+Math.sin(a)*v*eo(t/1.2)+330*t*t;c.save();c.globalAlpha=1-cl((t-1)/.6);c.translate(px,py);c.rotate(t*8*(rnd(i,5)-.5));c.fillStyle=cols[i%5];c.fillRect(-13,-9,26,18);c.restore();}}
function poof(c:Cx,x:number,y:number,t:number){if(t<0||t>.5)return;for(let i=0;i<9;i++){const a=i/9*TAU,r=30+110*eo(t/.45);c.globalAlpha=(1-t/.5)*.8;c.fillStyle='#B8F088';c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,26*(1-t),0,7);c.fill();}c.globalAlpha=1;}
// ---------- rubber arms
function hand(c:Cx,x:number,y:number,a:number,w:number,open=1,col=GR){c.save();c.translate(x,y);c.rotate(a);for(const [k,cc] of [[w*.42,I],[0,col]] as [number,string][]){for(let i=0;i<4;i++){const g=(i-1.5)*.42*open;line(c,[[0,(i-1.5)*w*.42],[w*1.55*Math.cos(g),(i-1.5)*w*.42+w*1.5*Math.sin(g)]],w*.44+k,cc);}line(c,[[-w*.2,w*.5],[w*.5,w*1.35]],w*.46+k,cc);c.fillStyle=cc;c.beginPath();c.arc(0,0,w*.86+k/2,0,7);c.fill();}c.restore();}
function arm(c:Cx,a:Pt,b:Pt,u:number,w:number,t:number,o:{gap?:number,bulge?:number,hand?:boolean,hot?:number}={}){
  if(u<=0)return;const g=o.gap??46,d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d,L=(d-g)*u,bu=(o.bulge??14)*Math.sin(t*5+a[0]),P:Pt[]=[];
  for(let i=0;i<=16;i++){const f=i/16,s=Math.sin(f*Math.PI)*bu*(u<1?1.6:.6);P.push([a[0]+ux*L*f-uy*s,a[1]+uy*L*f+ux*s]);}
  if(o.hot)line(c,P,w*2.3,`rgba(255,221,60,${.45*o.hot})`);line(c,P,w+w*.42,I);line(c,P,w,GR);
  c.strokeStyle=GD;c.lineWidth=w*.13;for(let i=3;i<15;i+=3){const p=P[i];c.beginPath();c.moveTo(p[0]-uy*w*.38,p[1]+ux*w*.38);c.lineTo(p[0]+uy*w*.38,p[1]-ux*w*.38);c.stroke();}
  if(o.hand!==false)hand(c,P[16][0],P[16][1],Math.atan2(uy,ux),w*.78,u<1?1.2:.75);
}
// ---------- the cast: 0 zombie, 1 uncle, 2 aunty, 3 kid, 4 dadaji, 5 chef, 6 Sharma ji ka beta, 7 Chintu. Head radius 44
type Mood='scared'|'smug'|'laugh'|'whistle'|'sweat';
function guy(c:Cx,x:number,y:number,s:number,k:number,z:number,mood:Mood,t:number,o:{prop?:boolean,look?:number,yawn?:number,lid?:number}={}){
  if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);K=Math.pow(Math.max(1,s),-.45);const pr=o.prop!==false,sk=mix(SKIN,GR,z),lk=o.look??0,sh=['#D9D4C2','#4FA8FF','#FF6FA8','#FFD21F','#EDEDED','#FFFFFF','#3FD0C0','#FF8A3C'][k];
  // behind the head
  if(k===6&&pr){for(const a of[-1,1])line(c,[[a*52,60],[a*62,168]],15*K+6,I);line(c,[[-58,120],[58,120]],10,I);rr(c,-74,50,148,78,16,'#2A2F55');for(const yy of[70,92,112]){line(c,[[-66,yy],[66,yy]],4,'#59609A');}rr(c,-30,38,60,16,6,'#59609A',5);}
  if(k===3&&pr)rr(c,-60,20,120,20,4,'#8A5A2B');
  const bw=k===7&&pr?44:58;c.beginPath();c.moveTo(-bw,84);c.quadraticCurveTo(-bw,34,0,32);c.quadraticCurveTo(bw,34,bw,84);c.closePath();ol(c,sh);
  if(k===0){c.save();c.clip();c.fillStyle='#A9A08A';for(const [a,b] of[[-30,66],[24,58],[36,76]]){c.beginPath();c.arc(a,b,7,0,7);c.fill();}c.restore();}
  if(k===2)disc(c,0,-50,20,'#2A1A1A');
  for(const a of[-1,1])disc(c,a*43,4,10,sk,5);disc(c,0,0,44,sk);
  // hair
  c.fillStyle=k===4?W:k===1?'#4A4A5A':'#24162E';
  if(k===0){for(let i=0;i<5;i++)line(c,[[-22+i*11,-40],[-30+i*15+Math.sin(t*6+i)*3,-60-(i%2)*9]],5,'#2F3B1E');c.strokeStyle=I;c.lineWidth=3;c.beginPath();c.moveTo(14,-34);c.lineTo(34,-18);c.stroke();for(let i=0;i<3;i++){c.beginPath();c.moveTo(16+i*7,-26+i*5);c.lineTo(22+i*7,-34+i*5);c.stroke();}}
  if(k===1){for(const a of[-1,1]){c.beginPath();c.ellipse(a*40,-8,8,16,0,0,7);c.fill();}}
  if(k===2||k===3||k===7||k===5){c.beginPath();c.arc(0,-3,44,Math.PI*1.04,-Math.PI*.04);c.quadraticCurveTo(20,-30,-6,-24);c.quadraticCurveTo(-30,-26,-43,-8);c.closePath();c.fill();}
  if(k===7)for(let i=0;i<4;i++)line(c,[[-14+i*10,-40],[-22+i*14,-58]],6,'#24162E');
  if(k===6){c.beginPath();c.arc(0,-2,45,Math.PI*1.02,-.1);c.quadraticCurveTo(30,-26,-20,-34);c.quadraticCurveTo(-32,-24,-44,-6);c.closePath();c.fill();}
  // eyes
  const bl=((t*1+k*.37)%2.6)<.09?.12:1;
  if(z>.5){for(const [a,r] of[[-1,15],[1,10]]){c.beginPath();c.arc(a*16,-5,r,0,7);ol(c,'#FFF7A8',4);c.fillStyle=RED;c.beginPath();c.arc(a*16+a*-4+lk*3,-3+Math.sin(t*4+a)*2,r*.38,0,7);c.fill();}}
  else if(mood==='laugh'){c.strokeStyle=I;c.lineWidth=5;c.lineCap='round';for(const a of[-1,1]){c.beginPath();c.arc(a*16,-2,9,Math.PI+.2,-.2);c.stroke();}}
  else{const r=mood==='smug'?10:mood==='whistle'?11:13;for(const a of[-1,1]){c.beginPath();c.ellipse(a*16,-5,r,r*1.1*bl,0,0,7);ol(c,W,4);if(bl>.5){c.fillStyle=I;c.beginPath();c.arc(a*16+lk*5,-4,mood==='scared'||mood==='sweat'?4:5.5,0,7);c.fill();}
      if(mood==='smug'){c.fillStyle=sk;c.fillRect(a*16-13,-19,26,11);line(c,[[a*16-11,-8],[a*16+11,-8]],3.5,I);}
      const b=mood==='scared'||mood==='sweat'?7:0;line(c,[[a*26,-20-b*.2],[a*8,-20-b]],4.5,I);}}
  if(k===6){c.strokeStyle=I;c.lineWidth=6;for(const a of[-1,1]){c.beginPath();c.roundRect(a*18-17,-22,34,33,9);c.stroke();}line(c,[[-3,-8],[3,-8]],5,I);}
  // nose, mouth
  c.beginPath();c.arc(0,8,5,0,7);c.fillStyle='rgba(60,20,20,.35)';c.fill();
  if(z>.5){const y0=(o.yawn??0)*7;c.beginPath();c.ellipse(0,22+y0*.5,18,9+y0+2*Math.sin(t*7),0,0,7);ol(c,'#5A1030',4);c.fillStyle=W;c.fillRect(-11,14-y0*.4,7,8);c.fillRect(5,20+y0,6,7);if(!o.yawn){c.beginPath();c.ellipse(5,33,6,10,0,0,7);ol(c,PINK,3);}}
  else if(mood==='laugh'){c.beginPath();c.ellipse(0,14,19,17+3*Math.sin(t*24),0,0,Math.PI);c.closePath();ol(c,'#5A1030',4);c.fillStyle=W;c.fillRect(-13,14,26,5);}
  else{c.strokeStyle=I;c.lineWidth=4.5;c.lineCap='round';c.beginPath();if(mood==='smug'){c.moveTo(-10,24);c.quadraticCurveTo(6,30,16,17);}else if(mood==='whistle'){c.arc(6,24,5,0,7);}else{for(let i=0;i<=12;i++){const xx=-14+i*28/12;c.lineTo(xx,24+3*Math.sin(i*1.6+t*26));}}c.stroke();}
  if(mood==='sweat'&&z<.5)for(let i=0;i<3;i++){const u=(t*1.6+i/3)%1;c.fillStyle='#8FE3FF';c.beginPath();c.ellipse((i-1)*44+(i===1?30:0),-34+u*54,5,8,0,0,7);c.fill();}
  if(k===2)disc(c,0,-20,4,RED,2);
  if(k===1){c.beginPath();c.moveTo(0,12);c.quadraticCurveTo(-26,8,-30,22);c.quadraticCurveTo(0,24,30,22);c.quadraticCurveTo(26,8,0,12);ol(c,'#4A4A5A',3);}
  if(k===4){c.beginPath();c.moveTo(-40,8);c.quadraticCurveTo(-30,70,0,74);c.quadraticCurveTo(30,70,40,8);c.quadraticCurveTo(20,34,0,z>.5?38:32);c.quadraticCurveTo(-20,34,-40,8);ol(c,W,5);c.beginPath();c.moveTo(-42,-14);c.quadraticCurveTo(-30,-50,0,-46);c.quadraticCurveTo(30,-50,42,-14);c.quadraticCurveTo(0,-34,-42,-14);ol(c,W,5);}
  // props in front
  if(k===5){rr(c,-32,-66,64,30,4,W,6);for(const a of[-24,0,24])disc(c,a,-74,20,W,6);c.fillStyle=W;c.fillRect(-29,-72,58,30);}
  if(pr){
   if(k===0){c.beginPath();c.ellipse(0,86,92,24,0,0,7);ol(c,'#6B4427');for(let i=0;i<6;i++)disc(c,-70+i*28,78+((i*7)%9),10,'#8A5A34',4);}
   if(k===1){c.save();c.translate(0,54);c.rotate(-.05+Math.sin(t*(z>.5?3:20))*.02);rr(c,-62,-28,124,66,3,'#F4EFE0');c.fillStyle=I;c.fillRect(-52,-20,60,11);c.fillStyle='#9A95A8';for(let i=0;i<4;i++){c.fillRect(-52,-2+i*9,46,4);c.fillRect(8,-2+i*9,44,4);}c.restore();}
   if(k===2){poly(c,[[-38,-86],[38,-86],[50,-22],[-50,-22]],'#2FA8E0');line(c,[[-46,-34],[46,-34]],5,'#9BE0FF');rr(c,-55,-28,110,12,5,'#1D7FB0',5);}
   if(k===3){poly(c,[[-64,34],[64,34],[58,92],[-58,92]],'#C98A4B');poly(c,[[-64,34],[-88,58],[-78,66],[-62,46]],'#E0A566',5);poly(c,[[64,34],[88,58],[78,66],[62,46]],'#E0A566',5);c.fillStyle='#F3D9A8';c.fillRect(-8,36,16,54);}
   if(k===4){for(const a of[-1,1])line(c,[[a*76,40],[a*76,92]],14,I);for(const a of[-1,1])line(c,[[a*76,40],[a*76,92]],7,'#8A4B22');rr(c,-88,44,176,24,10,OR);c.strokeStyle='#FFE0A8';c.lineWidth=4;for(let i=0;i<9;i++){c.beginPath();c.moveTo(-76+i*18,46);c.lineTo(-64+i*18,66);c.stroke();}}
   if(k===5){rr(c,-34,64,68,34,6,'#C4552D');for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.42+Math.sin(t*3+i)*.03;c.save();c.translate(0,68);c.rotate(a);c.beginPath();c.ellipse(30,0,32,10,0,0,7);ol(c,i%2?'#2F8F4E':'#46B565',4);c.restore();}}
   if(k===6){c.save();c.translate(50,46);c.rotate(.14);rr(c,-24,-32,48,62,4,z>.5?GD:RED);c.fillStyle=W;c.fillRect(-14,-20,28,8);c.fillRect(-14,-6,20,6);c.restore();}
  }
  if(k===7){if(pr){poly(c,[[-60,40],[60,40],[50,104],[-50,104]],'#7D8AA5');for(const a of[-30,0,30])line(c,[[a,52],[a*.9,94]],6,'#55617C');rr(c,-68,30,136,18,8,'#9FB0CC');}
    const L=o.lid??0;c.save();c.translate(0,-44-L*70);c.rotate(-.12-L*.5);c.beginPath();c.moveTo(-56,6);c.quadraticCurveTo(0,-34,56,6);c.closePath();ol(c,'#9FB0CC');rr(c,-62,2,124,11,5,'#7D8AA5',5);rr(c,-10,-26,20,12,5,'#55617C',5);c.beginPath();c.moveTo(20,-18);c.quadraticCurveTo(44,-30,58,-4);c.quadraticCurveTo(44,-14,36,8);c.quadraticCurveTo(30,-6,20,-18);ol(c,YE,4);c.restore();}
  K=1;c.restore();
}
const badge=(c:Cx,x:number,y:number,n:string,s:number,bg:string,ink=I)=>{if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);disc(c,0,0,33,bg,6);text(c,n,0,0,n.length>1?40:46,ink);c.restore();};
const sky=(c:Cx,t:number)=>{const g=c.createLinearGradient(0,-960,0,700);g.addColorStop(0,'#5B2A9E');g.addColorStop(.45,'#F0567F');g.addColorStop(.8,'#FFB24A');c.fillStyle=g;c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,240,190,.9)';c.beginPath();c.arc(0,-190,330,0,7);c.fill();for(let i=0;i<5;i++){const x=((i*290+t*26)%1500)-750;c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.ellipse(x,-700+i*130,150,30,0,0,7);c.fill();}};
function ground(c:Cx){
  c.fillStyle='#6A3FA8';c.fillRect(-1600,-1600,3200,3200);
  c.strokeStyle='#4A2A80';c.lineWidth=96;c.lineCap='butt';for(const p of[[[-1600,200],[1600,200]],[[70,-1600],[70,1600]]])path(c,p),c.stroke();
  c.strokeStyle='#C9A6FF';c.lineWidth=6;c.setLineDash([34,30]);for(const p of[[[-1600,200],[1600,200]],[[70,-1600],[70,1600]]])path(c,p),c.stroke();c.setLineDash([]);
  const roofs:[number,number,string][]=[[300,-130,'#FF8A3C'],[430,60,'#FF6FA8'],[-450,-250,'#3FBFB0'],[-460,130,'#FFB24A'],[420,-560,'#3FBFB0'],[-330,-560,'#FF6FA8'],[-450,430,'#FF6FA8'],[480,280,'#7FA0FF'],[-60,-640,'#FFB24A'],[250,640,'#FF8A3C'],[-300,650,'#3FBFB0']];
  for(const [x,y,f] of roofs){c.fillStyle='rgba(30,10,60,.3)';c.fillRect(x-70,y-48,160,120);c.fillStyle=mix(f,'#6A3FA8',.45);c.fillRect(x-80,y-60,160,120);c.fillStyle=mix(f,'#6A3FA8',.62);c.fillRect(x-80,y,160,60);}
  for(let i=0;i<34;i++){const x=-760+rnd(i,1)*1520,y=-860+rnd(i,2)*1700;if(Math.abs(x-70)<80||Math.abs(y-200)<80)continue;c.fillStyle='#4E8F6A';c.beginPath();c.arc(x,y,16+rnd(i,3)*12,0,7);c.fill();c.fillStyle='#63AB7E';c.beginPath();c.arc(x-4,y-5,9+rnd(i,3)*7,0,7);c.fill();}
}
export default makeScene2D(function*(view){
  const time=createSignal(0),Y=-650;
  const tM=cue.a2[0]-.14,tL=cue.c1[0]-.12,tM2=q('c1',.61),tD=cue.d1[0]-.12,tR=cue.e1[0]-.14,tP=cue.e2[0]-.1,tH=cue.e3[0]-.12,tG=cue.g1[0]-.16;
  // when each person is caught, when the arm starts, when the numbers are counted again
  const CT=[0,q('b2',.34),q('b4',.44),q('b4',.89),q('c1',.875),q('c1',.945),q('c2',.72),q('c3',.97)],LT=[0,cue.b2[0]+.06,q('b4',.26),q('b4',.72),q('c1',.8),q('c1',.885),cue.c2[0]-.02,q('c3',.86)];
  const RT=CT.map((x,i)=>i===1?q('b3',.38):i===4||i===5?x+.02:x+.12),par=(v:number)=>LOG[v-1][0];
  const numAt=(v:number,t:number)=>{let k=0;for(let i=1;i<8;i++)if(t>=RT[i]&&i<v)k=i;const h=HIST[k][v],ch=k>0&&HIST[k-1][v][0]!==h[0]?t-RT[k]:9;return{n:h[0],f:h[1],pf:k?HIST[k-1][v][1]:h[1],ch,k};};
  // ---------- 1. hook
  function hook(c:Cx,t:number){
    sky(c,t);const ask=q('a1',.42),g=io((t-.1)/.55),back0=io((t-ask+.05)/.3),gr=g*(1-back0),r=Math.sin(t*3)*12;
    c.fillStyle='#4A2A80';for(const [x,h] of[[-470,520],[-330,380],[330,430],[480,600]]){c.fillRect(x-85,250-h,170,900);c.fillStyle='#FFD86B';for(let i=0;i<6;i++)if(rnd(i,x)>.35)c.fillRect(x-52+(i%2)*66,290-h+Math.floor(i/2)*92,38,46);c.fillStyle='#4A2A80';}
    const lift=lerp(0,-26,back0);
    guy(c,0,-70+r+lift,5.1,0,1,'smug',t,{prop:false,look:Math.sin(t*2)});
    arm(c,[-250,330+lift],[-395,-240+r],1,76,t,{gap:0,bulge:36});
    // the hand that grabs at the viewer
    const hx=lerp(385,250,gr),hy=lerp(-220,110,gr),hs=lerp(76,150,gr);arm(c,[250,330+lift],[hx,hy-r],1,lerp(76,108,gr),t,{gap:0,bulge:36,hand:false});hand(c,hx,hy-r,lerp(-1.2,-1.9,gr),hs*.8,1.1+.2*Math.sin(t*16));
    // wall with the seven behind it
    const up=(i:number)=>back((t-ask-.04-i*.05)/.25);
    [1,2,3,6,4,5,7].forEach((k,i)=>{if(t>ask)guy(c,-420+i*140,lerp(420,292,up(i))+Math.sin(t*22+i)*3,1.3,k,0,'scared',t,{prop:k===2,look:Math.sin(t*5+i)});});
    c.fillStyle='#B8452F';c.fillRect(-600,350,1200,700);c.fillStyle=I;c.fillRect(-600,342,1200,12);c.strokeStyle='#8E3020';c.lineWidth=6;for(let j=0;j<9;j++){path(c,[[-600,410+j*58],[600,410+j*58]]);c.stroke();for(let i=0;i<9;i++){const x=-560+i*140+(j%2)*70;path(c,[[x,354+j*58],[x,410+j*58]]);c.stroke();}}
    if(t<ask)chip(c,'ZOMBIE AA GAYA!',0,-620,158,YE,I,1+.025*Math.sin(t*16),-.025);
    else{chip(c,'AAKHIR TAK',0,-650,130,I,CR,pop(t,ask),-.015);chip(c,'KAUN BACHEGA?',0,-492,140,YE,I,pop(t,ask+.12)*(1+.02*Math.sin(t*14)),.015);}
  }
  // ---------- 2. the colony from above
  const KEY:[number,number,number,number][]=[[0,M[0][0],M[0][1]-40,1.7],[q('a2',.06),M[6][0]-20,M[6][1]+60,1.75],[cue.a3[0]-.12,M[7][0]-150,M[7][1]-20,1.7],[cue.b1[0]-.1,M[0][0]+10,M[0][1]-70,2.05],[q('b1',.6),0,25,1],[cue.b2[0]-.1,-130,250,1.55],[cue.b3[0]-.15,0,25,1],[cue.b4[0]-.1,-14,35,1.04],[cue.c1[0],0,25,1],[cue.c2[0]-.1,40,-290,1.5],[cue.c3[0]-.15,M[7][0]-150,M[7][1]-40,1.75]];
  const cam=(t:number)=>{let [,x,y,z]=KEY[0];for(const [k,a,b,s] of KEY.slice(1)){const p=io((t-k)/(k===KEY[1][0]?1.0:.42));x=lerp(x,a,p);y=lerp(y,b,p);z=lerp(z,s,p);}return[x,y,z];};
  const pulse=(d:number)=>d<0||d>.4?0:Math.sin(d/.4*Math.PI);
  function map(c:Cx,t:number){
    const [cx,cy,z]=cam(t);c.save();c.scale(z,z);c.translate(-cx,-cy);ground(c);
    // way from the zombie to Sharma, to Chintu
    const dl=(a:Pt,b:Pt,u:number,col:string,w=8)=>{if(u<=0)return;c.setLineDash([16,16]);line(c,[a,[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]],w,col);c.setLineDash([]);};
    if(t<cue.a3[0])dl(M[0],M[6],io((t-q('a2',.06))/1),YE);else if(t<cue.b1[0])dl(M[0],M[7],io((t-cue.a3[0]-.1)/.4),YE);
    const nb=q('b1',.62),shown=t>nb;
    // dotted lines to the nearest zombie
    for(let v=1;v<8;v++){const a=numAt(v,t);if(t>CT[v]-.05||!shown)continue;const all3=t>cue.b3[0]&&t<cue.b3[1]+.1,sw=io((t-RT[Math.max(1,a.k)])/.35);
      if(t<cue.b2[0]&&t>q('b1',.7))dl(M[v],M[0],io((t-q('b1',.7))/.3),v===1?YE:'rgba(255,255,255,.4)',v===1?9:5);
      else if(all3||(a.ch<.7&&t>cue.b4[0])||(v===6&&t>tM2)||(v===7&&t>cue.c3[0])){const A=M[a.pf],B=M[a.f],e=a.ch<9?[lerp(A[0],B[0],sw),lerp(A[1],B[1],sw)]:B;dl(M[v],e,1,a.ch<1.2&&a.ch<9?YE:'rgba(255,255,255,.55)',a.ch<1.2?8:5);}}
    for(let v=1;v<8;v++)arm(c,M[par(v)],M[v],t<LT[v]?0:eo((t-LT[v])/(CT[v]-LT[v])),27,t);
    // zombie stretches his arm, for show
    const s1=io((t-q('b1',.24))/.3)*(1-io((t-q('b1',.5))/.25));if(s1>0)arm(c,[M[0][0]+30,M[0][1]+30],[M[0][0]+190,M[0][1]-250],s1,27,t,{bulge:34});
    const chosen=(v:number)=>(t>q('b1',.84)&&v===1)||(t>cue.b4[0]&&v===2)||(t>q('b4',.52)&&v===3)||(t>cue.c1[0]&&v===4&&t>q('c1',.72))||(v===5&&t>CT[4])||(v===6&&t>CT[5])||(v===7&&t>CT[6]);
    [6,5,4,3,2,1,0,7].forEach(v=>{const zz=v===0?1:cl((t-CT[v])/.18),sk=v&&zz>0&&t<CT[v]+.35?Math.sin(t*60)*7:0,tug=v===0&&t>cue.b1[0]&&t<q('b1',.24)?Math.sin(t*20)*13:0;
      const md:Mood=v===6?(t<cue.a3[0]?'smug':t>tM2?'sweat':'smug'):v===7?(t>cue.b1[0]?'whistle':'scared'):'scared';
      const hid=t<nb&&t>cue.a2[0]&&v>0&&v<6;
      guy(c,M[v][0]+sk+tug,M[v][1]+(zz<.5&&md!=='smug'&&v!==7?Math.sin(t*30+v)*1.5:0),(v===6?1.05:v===0?1.12:1)*(1+.25*pulse(t-CT[v]))*(hid?.96:1),v,zz,md,t,{look:v===6?-.6:Math.sin(t*2+v),yawn:v===0&&t>q('b1',.52)&&t<q('b1',.72)?1:0});poof(c,M[v][0],M[v][1],v?t-CT[v]:-1);});
    if(t>q('b1',.52)&&t<q('b1',.72))for(let i=0;i<3;i++)text(c,'Z',M[0][0]+60+i*26,M[0][1]-50-i*30-((t*40)%20),30+i*10,W);
    // numbers
    if(shown)for(let v=1;v<8;v++){if(t>CT[v])continue;const a=numAt(v,t),hot=chosen(v);badge(c,M[v][0]+62,M[v][1]-58,''+a.n,pop(t,nb+v*.05)*(1+.32*pulse(a.ch))*(hot?1.22+.1*Math.sin(t*18):1),a.ch<.5?W:hot?YE:v===7&&t>cue.c1[0]?PINK:CR);}
    c.restore();
    // header band, so a heading never lies on a face
    const sub=Math.max(io((t-q('a2',.42)+.1)/.2)*(1-io((t-cue.b1[0]+.1)/.2)),io((t-q('c3',.26)+.1)/.2));const hb=lerp(-560,-425,sub);c.fillStyle='#2B1450';c.fillRect(-600,-1000,1200,1000+hb);c.fillStyle=GR;c.fillRect(-600,hb,1200,7);
    // tags in screen space
    chip(c,'SHARMA JI KA BETA',0,Y,122,YE,I,pop(t,cue.a2[0]+.02,cue.a3[0]-.04),-.015);chip(c,'15 METRE. SABSE DOOR!',0,-505,82,I,CR,pop(t,q('a2',.42),cue.a3[0]-.04));
    chip(c,'YA CHINTU?',0,Y,140,PINK,I,pop(t,cue.a3[0],cue.b1[0]-.08),.015);chip(c,'SIRF 7 METRE!',0,-495,90,I,CR,pop(t,q('a3',.3),cue.b1[0]-.08));
    const pl=t>q('a3',.72)&&t<cue.b1[0]-.06?eo((t-q('a3',.72))/.25):0;
    if(pl>0){for(const s of[-1,1]){c.save();c.translate(s*(1-pl)*640,0);c.beginPath();c.rect(s<0?-540:0,-400,540,860);c.fillStyle=s<0?'#2FA8E0':OR;c.fill();c.save();c.clip();guy(c,s*262,-40+Math.sin(t*9+s)*10,3.1,s<0?6:7,0,s<0?'smug':'whistle',t,{look:-s*.6});c.restore();chip(c,s<0?'TOPPER':'CHINTU',s*258,-310,92,I,CR);c.restore();}c.fillStyle=I;c.fillRect(-7,-400,14,860);chip(c,'YA',0,0,90,YE,I,pl);}
    const H=(s:string,a:number,b:number,bg:string,ink:string,sz=124,r=0)=>chip(c,s,0,Y,sz,bg,ink,pop(t,a,b),r);
    H('CHALTA NAHI!',cue.b1[0],q('b1',.25),CR,I,134,-.015);H('HAATH LAMBA!',q('b1',.27),q('b1',.51),GR,I,134,.015);H('AALSI HAI',q('b1',.53),q('b1',.69),CR,I,140,-.015);H('SABSE PAAS, PEHLE WO',q('b1',.71),cue.b2[0]-.06,YE,I,104);
    H('3 METRE',cue.b2[0],CT[1]-.02,YE,I,140,-.015);H('PAKDA!',CT[1],q('b2',.95),RED,CR,150,.02);
    H('NUMBER BADLO!',cue.b3[0]-.05,q('b3',.38),CR,I,130,-.015);H('SABSE PAAS WALE SE',q('b3',.4),cue.b4[0]-.08,GR,I,112);
    H('SABSE CHHOTA NUMBER',cue.b4[0]-.02,CT[2]-.03,YE,I,104);H('PAKDA!',CT[2],q('b4',.55),RED,CR,150,.02);H('SABSE CHHOTA NUMBER',q('b4',.57),CT[3]-.03,YE,I,104);H('PAKDA!',CT[3],cue.c1[0],RED,CR,150,-.02);
    H('AA JA, TOPPER!',cue.c2[0]-.02,CT[6]-.02,GR,I,140,-.02);H('PAKDA!',CT[6],cue.c3[0]-.08,RED,CR,150,.02);
    H('CHINTU: AB BHI 7',cue.c3[0],q('c3',.57),PINK,I,120);chip(c,'KOI ZOMBIE AUR PAAS AAYA HI NAHI',0,-512,64,I,CR,pop(t,q('c3',.26),q('c3',.57)));
    H('AAKHIR TAK',q('c3',.6),1e9,I,CR,130,-.015);chip(c,'CHINTU!',0,-492,140,YE,I,pop(t,q('c3',.68))*(1+.03*Math.sin(t*14)),.015);if(t>cue.c3[0])burst(c,240,-60,t-q('c3',.6),40);
    if(t>tM2){const v=numAt(6,t);if(t<cue.c2[0]-.05){chip(c,'SHARMA JI KE BETE KA NUMBER',0,Y,70,I,CR,1);chip(c,''+v.n,300,-40,250*(1),v.n===6?RED:YE,v.n===6?CR:I,pop(t,tM2)*(1+.25*pulse(v.ch)));}}
    const nz=[1,2,3,4,5,6,7].filter(v=>t>CT[v]).length+1;if(t>CT[1]+.1&&t<cue.c1[0]&&t>cue.b3[0])chip(c,'ZOMBIE: '+nz,320,10,76,GR,I,pop(t,cue.b3[0]+.1)*(1+.2*pulse(t-CT[nz-1])));
  }
  // ---------- 3. Sharma laughs, the number falls
  function laugh(c:Cx,t:number){
    sky(c,t);const T0=[q('c1',.47),q('c1',.52),q('c1',.57)],k=T0.filter(x=>t>x).length,n=[15,14,12,11][k],lt=k?t-T0[k-1]:9,md:Mood=k===0?'laugh':k<2?'smug':'sweat';
    c.fillStyle='#4A2A80';c.fillRect(-600,300,1200,700);
    guy(c,-40,-120-(k===0?Math.abs(Math.sin(t*11))*22:0),3.9,6,0,md,t,{look:k?.0:0});
    [1,2,3].forEach((v,i)=>{const u=back((t-T0[i])/.25);if(t<T0[i])return;const x=[-340,330,-20][i],y=lerp(760,[330,340,400][i],u);arm(c,[x-60,y+110],[x-80+i*10,y-200],1,46,t+i,{gap:0,bulge:30});guy(c,x,y,2.1,v,1,'scared',t,{prop:v!==3});});
    chip(c,'HA HA HA!',-190,-640,130,YE,I,pop(t,tL+.12,T0[0]-.02)*(1+.05*Math.sin(t*20)),-.05);chip(c,'ZOMBIE BADHTE GAYE',0,-655,112,GR,I,pop(t,T0[0]),.01);
    chip(c,n+' M',300,k?-440:-430,150,k===3?RED:CR,k===3?CR:I,pop(t,q('c1',.26))*(1+.3*pulse(lt)),.04);
  }
  // ---------- 4. the brain
  function brain(c:Cx,t:number){
    c.fillStyle='#2B1450';c.fillRect(-600,-1000,1200,2000);c.save();c.globalAlpha=.35;c.fillStyle='#6A3FA8';c.translate(0,0);for(let i=0;i<14;i++){c.save();c.rotate(i*TAU/14+t*.3);c.beginPath();c.moveTo(0,0);c.lineTo(1500,-130);c.lineTo(1500,130);c.fill();c.restore();}c.restore();
    const op=q('d1',.42),lid=io((t-op+.42)/.25),kn=t<op-.36?0:t<op?Math.abs(Math.sin((t-op+.36)*17)):0,see=eo((t-op)/.22);
    c.fillStyle='#4A2A80';c.fillRect(-600,176,1200,900);c.fillStyle=I;c.fillRect(-600,170,1200,10);
    guy(c,-235,-122+Math.sin(t*8)*6,3.5,0,1,'smug',t,{prop:false,look:1.6,yawn:t>op?1:0});
    guy(c,205,150,3.3,7,0,t>op?'laugh':'whistle',t,{lid});
    if(see>0){c.save();c.translate(205,66);c.scale(see,see);c.beginPath();c.ellipse(0,0,96,58,0,0,7);ol(c,'#160A2E',11);c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=3;for(let i=0;i<7;i++){const a=i/7*TAU;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*88,Math.sin(a)*52);c.stroke();}for(const r of[.35,.65,.92]){c.beginPath();c.ellipse(0,0,88*r,52*r,0,0,7);c.stroke();}c.restore();
      const u=cl((t-op-.1)/1.4),mx=205+Math.sin(u*9)*90-u*60,my=60-u*330,fl=Math.abs(Math.sin(t*30));c.save();c.translate(mx,my);for(const s of[-1,1]){c.beginPath();c.ellipse(s*24*fl,-4,26*fl+4,20,s*.4,0,7);ol(c,'#E8D9B0',5);}line(c,[[0,-14],[0,16]],10,I);c.restore();}
    const ax=lerp(-10,95,see<1&&t>op-.4?1:t>op?.2:.4);arm(c,[-150,120],[ax-20,-20+kn*-46+(t>op?40:0)],1,58,t,{gap:0,bulge:20});
    chip(c,'DIMAAG!',-120,-610,170,GR,I,pop(t,tD+.12,op-.4)*(1+.04*Math.sin(t*22)),-.03);chip(c,'TOK TOK',160,-600,130,CR,I,pop(t,op-.38,op-.02),.05);chip(c,'KHAALI HAI!',0,-620,168,YE,I,pop(t,op),-.02);
  }
  // ---------- 5. all arms in one line
  const S=[3,5,8,8,12,15,7];
  function row(c:Cx,t:number){
    const f=q('e1',.27),g=q('e1',.6),mv=io((t-f)/.5),end=q('e1',.77),u=14.4,x0=-432,by=-40;
    c.save();c.globalAlpha=1;c.scale(1,1);ground(c);c.restore();c.fillStyle=`rgba(27,12,60,${.35+.5*mv})`;c.fillRect(-600,-1000,1200,2000);
    c.save();c.globalAlpha=1-mv;for(let v=1;v<8;v++)arm(c,M[par(v)],M[v],1,27,t,{hot:.6+.4*Math.sin(t*10)});for(const v of[6,5,4,3,2,1,0,7])guy(c,M[v][0],M[v][1]-Math.abs(Math.sin(t*8+v))*10,1,v,1,'scared',t);c.restore();
    if(mv>0){let x=x0;for(let v=1;v<8;v++){const w=LOG[v-1][2]*u,a=M[par(v)],b=M[v],p=io((t-f-v*.035)/.5),A=[lerp(a[0],x,p),lerp(a[1],by,p)],B=[lerp(b[0],x+w,p),lerp(b[1],by,p)];c.globalAlpha=mv;line(c,[A,B],74,I);line(c,[A,B],56,v%2?GR:'#A6E86F');c.globalAlpha=1;x+=w;}
      const ld=io((t-f-.62)/.15);if(ld>0){c.save();c.globalAlpha=ld;line(c,[[x0,by],[x0+30*u,by]],74,I);line(c,[[x0,by],[x0+30*u,by]],56,GR);x=x0;for(let v=1;v<8;v++){const w=LOG[v-1][2]*u;text(c,''+LOG[v-1][2],x+w/2,by,46,I);if(v>1)line(c,[[x,by-24],[x,by+24]],5,I);x+=w;}c.restore();}
      for(let i=0;i<8;i++){const uu=back((t-f-.35-i*.04)/.25),k=[0,1,2,3,4,5,6,7][i];if(t>f+.35)guy(c,-420+i*120,lerp(700,400,uu)-Math.abs(Math.sin(t*7+i*.8))*14,1.05,k,1,'scared',t,{prop:false,look:Math.sin(t*3)});}
      chip(c,'PRIM KE HAATH',-245,by-112,68,I,GR,pop(t,f+.4));chip(c,'30 M',220,by,126,YE,I,pop(t,f+.55)*(t>end?1+.05*Math.sin(t*14):1));}
    if(t>g){const p=eo((t-g)/.5);line(c,[[x0,250],[x0+58*u*p,250]],74,I);line(c,[[x0,250],[x0+58*u*p,250]],56,'#FF9A9A');let x=x0;S.forEach((w,i)=>{if(p*58*u>x-x0+w*u-4)text(c,''+w,x+w*u/2,250,46,I);if(i)line(c,[[x,226],[x,274]],5,I);x+=w*u;});chip(c,'SAB PEHLE ZOMBIE SE: 58 M',-120,138,62,I,'#FF9A9A',pop(t,g+.1));}
    chip(c,'SAB JUD GAYE!',0,Y,140,YE,I,pop(t,tR+.1,f-.02),-.015);chip(c,'KUL KITNA HAATH?',0,Y,124,CR,I,pop(t,f,g-.02),.015);chip(c,'ISSE KAM? NAHI!',0,Y,134,GR,I,pop(t,g),-.015);
    chip(c,'8 LOG JODNE KE 2,62,144 TAREEKE',0,-430,64,I,CR,pop(t,g+.25));chip(c,'30 SABSE KAM',0,-320,84,YE,I,pop(t,end));
  }
  // ---------- 6. the name
  function title(c:Cx,t:number){
    c.save();const z=1.06+.06*(t-tP);c.scale(z,z);ground(c);for(let v=1;v<8;v++)arm(c,M[par(v)],M[v],1,27,t,{hot:1});for(const v of[6,5,4,3,2,1,0,7])guy(c,M[v][0],M[v][1],1,v,1,'scared',t);c.restore();
    c.fillStyle='rgba(27,12,60,.5)';c.fillRect(-600,-1000,1200,2000);
    chip(c,'PRIM',0,-160,380,YE,I,lerp(1.5,1,back((t-tP-.12)/.22)),-.04);chip(c,'MINIMUM SPANNING TREE',0,205,88,I,CR,pop(t,tP+.35),.01);
  }
  // ---------- 7. Dijkstra and Prim: the same people, hung in two ways
  const HX=[0,-200,165,-300,-5,-215,215,375],top=-470,um=52,HP=HX.map((x,v)=>[x,v?top+START[v]*um+30:top]);
  function hang(c:Cx,t:number){
    const sw=q('e3',.67),p=io((t-sw)/.5),one=q('e3',.2),n0=q('e3',.37);
    c.fillStyle='#14225E';c.fillRect(-600,-1000,1200,2000);if(p>0){c.save();c.globalAlpha=p;ground(c);c.fillStyle='rgba(27,12,60,.45)';c.fillRect(-600,-1000,1200,2000);c.restore();}
    const dr=io((t-tH-.1)/.6),L=(v:number)=>{const sg=v?Math.sin(t*2.2+v)*5*(1-p):0,h=[HP[v][0]+sg,lerp(top+30,HP[v][1],v?dr:0)];return[lerp(v?h[0]:0,M[v][0],p),lerp(v?h[1]:top,M[v][1]-25,p)];};const Q=HX.map((_,v)=>L(v));
    if(p<1){c.save();c.globalAlpha=1-p;for(const m of[5,10,15]){const y=top+30+m*um;c.setLineDash([10,14]);line(c,[[-440,y],[480,y]],3,'rgba(255,255,255,.3)');c.setLineDash([]);text(c,m+' M',-462,y-24,34,'rgba(255,255,255,.65)','left');}
      for(let v=1;v<8;v++){const hot=t>n0&&(v===6||v===7);line(c,[Q[0],Q[v]],hot?10:6,hot?YE:CR);}c.restore();}
    if(p>0){c.save();c.globalAlpha=p;for(let v=1;v<8;v++)arm(c,Q[par(v)],Q[v],1,27,t,{hot:v>5?1:0});c.restore();}
    for(const v of[6,5,4,3,2,1,7,0]){guy(c,Q[v][0],Q[v][1],v===0?1.25:v>5?1.02:.86,v,v===0?1:p>.6?1:0,v===6?'sweat':v===7?'whistle':'scared',t,{prop:p>.5||v===7});}
    for(let v=1;v<8;v++){const n=p>.5?LOG[v-1][2]:START[v],big=v>5&&t>n0;badge(c,Q[v][0]+64,Q[v][1]-54,''+n,pop(t,tH+.6+v*.04)*(big?1.4+.08*Math.sin(t*12):.9)*(1+.4*pulse(t-sw-.25)),v===6&&big?(p>.5?RED:YE):v===7&&big?PINK:CR,v===6&&big&&p>.5?CR:I);}
    chip(c,'DIJKSTRA',0,Y,150,SKY,I,pop(t,tH+.1,one-.02),-.015);chip(c,'BAS EK CHEEZ BADLI',0,Y,112,YE,I,pop(t,one,n0-.02),.015);
    chip(c,'DIJKSTRA: SHURU WALE SE',0,Y,100,SKY,I,pop(t,n0,sw-.02));chip(c,'PRIM: SABSE PAAS WALE SE',0,Y,100,GR,I,pop(t,sw+.02));
    chip(c,'TOPPER 6, CHINTU 7',275,-60,62,I,CR,pop(t,q('e3',.8)));
  }
  // ---------- 8. quiz
  function quiz(c:Cx,t:number){
    c.fillStyle=YE;c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(123,209,74,.35)';for(let i=0;i<9;i++)for(let j=0;j<13;j++){c.beginPath();c.arc(-520+i*130+(j%2)*65,-900+j*150+((t*30)%150)-75,18,0,7);c.fill();}
    const P:Pt[]=[[-375,-230],[-135,-230],[155,-365],[385,-40],[-195,246]],w0=q('g1',.45),k=cue.g2[0],A=q('g1',.18);
    QUIZ.forEach(([,a,b],i)=>{const u=io((t-w0-i*.2)/.22);if(u<=0)return;const e=[lerp(P[a][0],P[b][0],u),lerp(P[a][1],P[b][1],u)];line(c,[P[a],e],36,I);line(c,[P[a],e],22,'#6A3FA8');c.setLineDash([16,18]);line(c,[P[a],e],4,W);c.setLineDash([]);});
    P.forEach((p,i)=>{const s=pop(t,tG+.12+i*.08);guy(c,p[0],p[1]+Math.sin(t*4+i)*4,1.2*s*(i===0?1+.15*pulse(t-A):1),[0,3,2,5,4][i],i===0?1:0,t>k?'sweat':'scared',t,{prop:false,look:i?-1:1});const o=[[0,-108],[0,96],[0,-130],[0,96],[-105,-20]][i];chip(c,'ABCDE'[i],p[0]+o[0],p[1]+o[1],70,i?I:RED,i?YE:CR,s);});
    QUIZ.forEach(([w,a,b],i)=>chip(c,w+' M',(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2,64,W,I,pop(t,w0+i*.2+.12)*(t>k?1+.06*Math.sin(t*7+i):1)));
    chip(c,'AB TUM BATAO',0,Y,134,I,YE,pop(t,tG+.1,A-.02),-.02);chip(c,'A HAI ZOMBIE',0,Y,134,GR,I,pop(t,A,w0-.03),.015);chip(c,'SIRF INHI RASTON PE',0,Y,112,I,CR,pop(t,w0,k-.03));chip(c,'AAKHIR TAK KAUN?',0,Y,134,I,YE,pop(t,k)*(1+.02*Math.sin(t*8)),-.012);
    chip(c,'LETTER COMMENT KARO',150,400,66,RED,CR,pop(t,k+.35));
  }
  view.add(<Draw fn={c=>{const t=time();
    const SC:[number,(c:Cx,t:number)=>void,number][]=[[0,hook,0],[tM,map,0],[tL,laugh,1],[tM2,map,2],[tD,brain,0],[tR,row,1],[tP,title,0],[tH,hang,2],[tG,quiz,0]];
    SC.forEach(([a,f,k],i)=>{const e=i+1<SC.length?SC[i+1][0]+.34:1e9;if(t<a||t>e)return;if(!i){f(c,t);return;}const p=eo((t-a)/.3);c.save();c.beginPath();if(k===0)c.arc(0,-60,1300*p,0,7);else if(k===1)c.rect(540-1080*p,-960,1080*p,1920);else c.rect(-540,960-1920*p,1080,1920*p);c.clip();f(c,t);c.restore();});
  }}/>);
  yield* all(time(END,END,linear),captions(view,CAP,cue,END,532)());
});
