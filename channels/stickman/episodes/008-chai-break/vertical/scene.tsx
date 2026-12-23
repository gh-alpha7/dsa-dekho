import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {P,Q,N,B8,BL,Pose,mix,figure,floater,jugaad,breakBhai,chhotu,bigBell,ladder8,cup8,kettle8,tiffin8,aimAt,joints,run,dust,shake,tag} from './moves';
type C2=CanvasRenderingContext2D;
const q=CU as any,END=q.end,R=q.BELL as number[];
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const seg=(t:number,a:number,d:number)=>io((t-a)/d);
const talk=(id:string,t:number)=>t>q[id][0]&&t<q[id][1];
const CAP:Cap[]=[
 ['a1',0,'RUK!'],['a1',.3,'*CHAI* PEEKE MAARTA HOON!'],['a2',0,'*HAWA MEIN* HI RUK GAYA?!'],['a3',0,'GUNDA HOON, *MACHINE* NAHI!'],
 ['b1',0,'HAAN, TOH HUM *KAHAN THE?*'],['b2',0,'*LUNCH!*'],['b3',0,'WAISE, HUM *LAD* KYUN RAHE HAIN?'],['b4',0,'PATA NAHI, BHAI.'],
 ['c1',0,'AB TOH *GAYA TU!*'],['c2',0,'*CHHUTTI!*'],['c3',0,'EK *MUKKA* TOH MAAR DE!'],['c4',0,'SORRY YAAR.'],['c4',.42,'*OVERTIME* NAHI KARTA.'],
 ['d1',0,'*GHANTI* MERI,'],['d1',.48,'*TIME* BHI MERA!'],['d2',0,'*CHAI?!*'],
];
const G=440,JS=.87,BS=1.5,BX=-330,BY=-478,HX=40,HY=-66,JX=-165;
const mouth=(t:number)=>Math.sin(t*24)>-.1?'laugh':'grin';
const hex=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mc=(a:string,b:string,p:number)=>{const A=hex(a),B=hex(b);return `rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],cl(p)))).join(',')})`;};
// ---------- the yard. day: 0 morning, 1 noon, 2 evening
const dayAt=(t:number)=>seg(t,R[1]-.15,.5)+seg(t,q.DUSK,.9);
function yard(c:C2,t:number){
  const d=dayAt(t),S3=['#8FD9F2','#38A9E8','#FFC25A','#FF7E4A'],L3=['#FFF0B8','#BDEBFF','#FFE9A0','#FFD07A'],e=d<1?d:1+(d-1)*2;
  const k=(a:string[])=>{const i=Math.min(2,Math.floor(e));const A=hex(a[i]),B=hex(a[i+1]);return `rgb(${A.map((v,j)=>Math.round(lerp(v,B[j],e-i))).join(',')})`;};
  const g=c.createLinearGradient(0,-960,0,250);g.addColorStop(0,k(S3));g.addColorStop(1,k(L3));c.fillStyle=g;c.fillRect(-1500,-1600,3000,2100);
  const sx=d<1?lerp(420,250,d):lerp(250,330,d-1),sy=d<1?lerp(-150,-400,d):lerp(-400,150,d-1);c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(sx,sy,128+Math.sin(t*2)*6,0,7);c.fill();c.fillStyle=d>1.5?'#FFF0C0':COL.yellow;c.beginPath();c.arc(sx,sy,92,0,7);c.fill();
  c.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<3;i++){const x=((i*520+t*22)%1700)-850,y=-300+i*130;c.beginPath();c.arc(x,y,40,0,7);c.arc(x+48,y-16,52,0,7);c.arc(x+104,y,38,0,7);c.fill();}
  c.fillStyle=mc('#5D7FD6','#8A3F7A',d-1);for(let i=0;i<16;i++){const h=110+rnd(i,6)*170;c.fillRect(-1000+i*130,250-h,122,h);}
  c.fillStyle=mc('#D9603C','#A8404E',d-1);c.fillRect(-1500,130,3000,320);c.fillStyle=mc('#B84A2C','#8A3044',d-1);for(let j=0;j<5;j++)for(let i=0;i<22;i++)c.fillRect(-1500+i*140+(j%2)*70,150+j*56,128,9);c.fillStyle=mc('#F08A55','#C9606A',d-1);c.fillRect(-1500,112,3000,24);
  c.fillStyle=mc('#F2C46E','#D98A5A',d-1);c.fillRect(-1500,G-26,3000,1500);c.fillStyle=mc('#DDA94E','#BC6E4A',d-1);for(let i=0;i<34;i++){c.beginPath();c.ellipse(rnd(i,1)*1700-850,G+20+rnd(i,2)*560,20+rnd(i,3)*30,7,0,0,7);c.fill();}
}
const shade=(c:C2,x:number,w:number,a=.28)=>{c.fillStyle=`rgba(0,0,0,${a})`;c.beginPath();c.ellipse(x,G+10,w,13,0,0,7);c.fill();};
const line=(c:C2,p:number[][],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.stroke();};
const pull=(t:number)=>{let k=0;for(const r of R.slice(0,3)){const u=t-r+.12;if(u>-.02&&u<.5)k=Math.max(k,u<.12?eo((u+.02)/.14):1-eo((u-.12)/.3));}return k;};
const wig=(t:number)=>t>q.d1[0]+.1&&t<q.d1[1]+.15?.5+.5*Math.sin((t-q.d1[0])*13):0;
const swing=(t:number)=>{let s=.02*Math.sin(t*1.5);for(const r of R.slice(0,3)){const u=t-r;if(u>=0&&u<2.2)s+=.42*Math.cos(u*11)*Math.exp(-u*1.9);}return s+.05*Math.sin((t-q.d1[0])*13)*(wig(t)>0?1:0);};
/** post, tape on the hook, string */
function post(c:C2,t:number,foot:number[]){
  for(const [w,k] of [[44,COL.ink],[26,'#8A5130']] as [number,string][])line(c,[[-478,G+4],[-478,-505],[-255,-505]],w,k);line(c,[[-478,-410],[-392,-497]],16,COL.ink);
  const f=t-q.SNAP;
  // hook, then tape round it: two strips that peel off
  if(f<0){line(c,[[BX,-492],[BX,-460]],16,COL.ink);}else line(c,[[BX,-492],[BX+6,-478]],14,COL.ink);
  // string: bell - post - ground - foot; it lights up at the reveal
  const lit=t>q.d1[0]-.1&&t<q.d1[1]+.3,pl=pull(t),pts=[[BX+20,BY+26],[-452,-470],[-452,G-14],[foot[0]-6,foot[1]-4]];
  if(f<0){line(c,pts,lit?17:12,COL.ink);line(c,pts,lit?9:5,lit&&Math.sin(t*14)>0?'#FFFFFF':COL.yellow);if(lit){const u=((t-q.d1[0])*1.5)%1;const L=[0,150,1064,1300],D=(1-u)*1250;for(let i=0;i<3;i++)if(D>=L[i]&&D<=L[i+1]){const z=(D-L[i])/(L[i+1]-L[i]),x=lerp(pts[i][0],pts[i+1][0],z),y=lerp(pts[i][1],pts[i+1][1],z);c.fillStyle=COL.coral;c.beginPath();c.arc(x,y,17,0,7);c.fill();c.lineWidth=6;c.strokeStyle=COL.cream;c.stroke();}}}
  else line(c,[[-452,-470],[-440+Math.sin(t*5)*8,-250],[-452,G-14]],7,COL.yellow);void pl;
}
function tape(c:C2,t:number){for(const [i,a] of [[0,-.35],[1,.4]] as number[][]){const at=q.d1[1]+.25+i*.38,u=cl((t-at)/.3),gone=t-at-.3;c.save();c.translate(BX+(i?4:-4),BY-6);if(gone>0)c.translate(gone*(i?90:-90),gone*gone*900);c.rotate(a+(gone>0?gone*7*(i?1:-1):0));c.beginPath();c.rect(-46,-14,92*(1-u*.35),28);c.lineWidth=8;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=COL.yellow;c.fill();if(u>0&&gone<=0){c.save();c.translate(46-32*u,0);c.rotate(-1.2*u);c.fillStyle='#FFE98A';c.fillRect(0,-14,36*u,28);c.restore();}c.restore();}}
// ---------- Captain Jugaad
function jug(c:C2,t:number){
  let x=JX,dir=1,p:Pose=P.guard,f:any='grin',s=JS,g=G;
  if(t<q.a2[0]-.05){p=mix(Q.brace,P.guard,eo((t-.1)/.5));f=t<q.a1[1]*.6?'scared':'what';}
  else if(t<q.SIT){const u=(t-q.POKE),k=cl(Math.sin(cl(u/.9)*Math.PI*2.999)*.5+.5);p=aimAt([0,-22,0,0,-24,-10,12,4,-12,-12],HX-90,lerp(110,24,k),x,G,JS,1,-1);f=talk('a2',t)?mouth(t):'what';}
  else if(t<q.DOWN){p=[0,-16,20,60,-14,-6,9,4,-9,-10];f=t>q.SIP+.25?'what':'grin';}
  else if(t<q.b2[0]-.05){const w=eo((t-q.UP1)/.4);p=mix(N.look,P.guard,w);p=[...p];p[1]=-20*w;f=t>q.DROP1?'scared':t>q.LIE1?'fierce':'what';if(t>R[1]+.05){f='grin';p=[...N.look];}}
  else if(t<q.UP2+.1){x=-215;const ch=Math.sin(t*15);p=mix(B8.squat,B8.chew,cl(Math.sin(t*3.2)*2+.5));p[1]=4+ch*3;if(t>q.b4[0]-.1&&t<q.b4[1]+.2){p=[-2,-8,48,130,-48,-130,86,-72,100,-64];}f=talk('b4',t)?mouth(t):Math.sin(t*15)>0?'grin':'shut';}
  else if(t<q.c2[0]-.05){p=[...P.guard];p[1]=-20;p[3]+=Math.sin(t*20)*5;f=t>q.DROP2?'scared':'fierce';if(t>R[2]+.05){f='grin';p=N.look;}}
  else if(t<q.REV){const k=eo((t-q.c3[0]+.15)/.2)*(1-eo((t-q.c4[1]+.4)/.3));x=lerp(JX,-125,k);p=mix(N.look,B8.cheek,k);p=[...p];if(talk('c3',t))p[3]+=Math.sin(t*18)*9;f=talk('c3',t)?mouth(t):k>.5&&t<q.c4[0]?'shut':'what';if(t>q.GO){p=N.wave;p=[...p];p[3]+=Math.sin(t*12)*16;f='grin';}}
  else if(t<R[3]){const k=eo((t-q.REV)/.3);x=lerp(JX,BX+6,k);p=[...mix(run(t*20),B8.lean,k)];p[7]-=wig(t)*30;p[6]+=wig(t)*8;f=talk('d1',t)?mouth(t):'grin';if(t>q.d1[1]+.55){const u=eo((t-q.d1[1]-.55)/.25);p=mix(B8.lean,[0,-44,40,120,-40,-120,12,4,-12,-12],u);f=t>q.SNAP-.1?'scared':'what';}}
  else{ // under the bell: only the feet
    const u=t-R[3],go=Math.max(0,t-q.BACK-.45);x=BX+6+go*330;for(const e of[-1,1]){const l=go>0?Math.max(0,Math.sin(t*34+(e>0?3.14:0)))*22:0;line(c,[[x+e*32,G-70],[x+e*32,G-8-l],[x+e*32-(-22),G-8-l]],32,COL.ink);line(c,[[x+e*32,G-70],[x+e*32,G-8-l],[x+e*32-(-22),G-8-l]],16,COL.cream);}
    void u;return {x,foot:[x,G]};}
  if(pull(t)>0){p=[...p];p[8]-=34*pull(t);p[9]-=62*pull(t);}
  shade(c,x,80);const h=figure(c,x,g,s,dir,p,jugaad(t,{face:f}));
  // the string is tied to his back foot; at the reveal to the front one
  const sit=t>=q.b2[0]-.05&&t<q.UP2+.1;const jo=joints(p),bk=[x+jo.tB[0]*s-6,G-jo.low*s+jo.tB[1]*s];return {x,foot:t>=q.REV?[h.foot[0],Math.min(G-6,h.foot[1]-6)]:sit?[x-20,G-12]:bk};
}
// ---------- Break Bhai
const poseFlop=(t:number,a=0):Pose=>{const p=[...B8.flop];p[7]+=Math.sin(t*3)*5;p[9]+=Math.sin(t*3+1)*6;p[2]-=a;p[3]-=a;return p;};
const cupIn=(rot:number,t:number,full:boolean)=>({heldA:rot*180/Math.PI,held:(c:C2)=>{c.translate(0,-14);cup8(c,t,full,.95);}});
function bhai(c:C2,t:number){
  const RT=-1.45,bob=Math.sin(t*3)*9;
  if(t<q.SIT){const u=t-q.POKE,pk=u>.15?Math.sin(u*9)*46*Math.exp(-u*1.5):0,z=1+.05*(1-eo(t/.4));shade(c,HX+130,240,.2);
    floater(c,HX+(u>.15?Math.sin(u*5)*16*Math.exp(-u):0),HY+bob-pk,BS*z,-1,RT+pk*.002,poseFlop(t),breakBhai({face:talk('a1',t)?mouth(t):'grin',...cupIn(RT,t,false)}));return;}
  if(t<q.DOWN){const k=eo((t-q.SIT)/.3),sp=seg(t,q.SIP,.25)*(1-seg(t,q.SIP+.75,.2)),jo=t>q.SIP+.3?-46*Math.sin(cl((t-q.SIP-.3)/.6)*3.14):0;shade(c,190,190,.2);const rot=lerp(RT,0,k);
    floater(c,lerp(HX,190,k),lerp(HY,-40,k)+bob+jo,BS,-1,rot,mix(mix(B8.flop,B8.sofa,k),B8.sip,sp),breakBhai({face:talk('a3',t)?mouth(t):sp>.5||jo<-5?'shut':'grin',...cupIn(rot-sp*.7,t,t>q.KET+.68)}));
    if(jo<-5)for(let i=0;i<5;i++){const u=(t-q.SIP-.3-i*.06);if(u>0){c.save();c.translate(190+Math.cos(i*1.3)*150,-190-u*150-i*18);c.scale(.36,.36);c.globalAlpha=cl(1.2-u);c.fillStyle=COL.coral;c.beginPath();c.moveTo(0,52);c.bezierCurveTo(-95,-8,-52,-74,0,-30);c.bezierCurveTo(52,-74,95,-8,0,52);c.lineWidth=20;c.strokeStyle=COL.ink;c.stroke();c.fill();c.restore();}}
    return;}
  const climb=(U:number,L:number,D:number,r:number,mm:number)=>{ // up the ladder, lie down in the air, drop
    const k=cl((t-U)/(L-U)),l=eo((t-L)/.28),f=t<D?0:Math.pow(cl((t-D)/(r-D)),2);const top=-215;
    if(t<L){const y=lerp(G,G-330,k);shade(c,215,120,.25);figure(c,215,y,BS,-1,t<U+.02?B8.crack:[...B8.climb].map((v,i)=>v+(i>1?Math.sin(t*26+i*1.6)*16:0)),breakBhai({face:'grin',m:mm}));return;}
    shade(c,HX+130,lerp(130,240,f),.24);const af=t-r,yy=lerp(top,HY,f)+(af>0?bob:Math.sin(t*4)*6);
    floater(c,lerp(150,HX,l),lerp(-60+(-155)*l,yy,l),BS,-1,RT*l,mix(B8.climb,poseFlop(t),l),breakBhai({m:mm,face:af>0?'grin':l>.6?'fierce':'what'}));
    if(f>0&&af<0)for(let i=0;i<5;i++)line(c,[[HX-90+i*120,yy-120-i%2*30],[HX-90+i*120,yy-260-i%2*60]],13,'#FFFFFF');};
  if(t<q.b2[0]-.02){if(t<q.UP1){const d=eo((t-q.DOWN)/.16);const p=[...B8.crack];p[3]+=Math.sin(t*20)*10;shade(c,215,120,.25);figure(c,215,G,BS,-1,p,breakBhai({face:talk('b1',t)?mouth(t):'fierce',air:(1-d)*160}));return;}climb(q.UP1,q.LIE1,q.DROP1,R[1],1.25);return;}
  if(t<q.UP2){const p=mix(B8.squat,B8.chew,cl(Math.sin(t*3.2+2)*2+.5));p[1]=6+Math.sin(t*14)*3;const th=t>q.b3[0]-.1&&t<q.b4[1]+.1;if(th){p[1]=-14;p[2]=70;p[3]=168;}shade(c,225,150);figure(c,225,G,1.38,-1,p,breakBhai({m:lerp(1.25,1.5,seg(t,q.EAT,2)),face:talk('b2',t)||talk('b3',t)?mouth(t):th?'what':Math.sin(t*14)>0?'grin':'shut'}));return;}
  if(t<q.c2[0]-.08){if(talk('c1',t)){shade(c,HX+130,130,.24);floater(c,HX+Math.sin(t*50)*3,-215+Math.cos(t*43)*3,BS,-1,RT,poseFlop(t),breakBhai({m:1.5,face:Math.sin(t*24)>-.1?'laugh':'fierce'}));return;}climb(q.UP2,q.LIE2,q.DROP2,R[2],1.5);return;}
  if(t<q.GO+1.6){const w=t-q.GO,go=w>0;let p:Pose=B8.carry1,f:any='grin';if(talk('c4',t)||(t>q.c4[0]-.1&&!go)){p=mix(B8.carry1,B8.bye,.75);p[1]=14+Math.sin(t*9)*8;p[3]+=Math.sin(t*9)*12;f=talk('c4',t)?mouth(t):'shut';}if(talk('c2',t))f=mouth(t);
    const x=go?230+w*560:230;if(x>800)return;if(go){p=run(t*13);p[4]=28;p[5]=84;f='laugh';}const j=t<q.c2[1]+.1?Math.abs(Math.sin(t*10))*40:0;shade(c,x,120);const dir=go?1:-1;
    const tf=()=>{c.save();c.translate(x+dir*-1*70,G-150-j);c.scale(.85,.85);tiffin8(c,false);c.restore();};if(!go)tf();figure(c,x,G,BS,dir,p,breakBhai({m:1.4,face:f,air:j},true));if(go)tf();return;}
  if(t>q.BACK){const k=eo((t-q.BACK)/.32);floater(c,lerp(900,90,k),HY-70+bob,BS,-1,RT,poseFlop(t),breakBhai({m:1.4,face:talk('d2',t)?mouth(t):'grin',...cupIn(RT,t,false)},true));if(k<1)for(let i=0;i<4;i++)line(c,[[lerp(1000,330,k)+i*40,-150+i*70],[lerp(1300,560,k)+i*60,-150+i*70]],13,'#FFFFFF');}
}
// ---------- the helper: kettle, ladder
function helper(c:C2,t:number){
  if(t>q.KET-.1&&t<q.DOWN+.3){const i=eo((t-q.KET+.1)/.4),o=seg(t,q.SIP-.05,.45);const x=lerp(700,395,i)+o*400,mv=i<.95||o>0,po=seg(t,q.KET+.45,.15)*(1-seg(t,q.KET+.85,.15));shade(c,x,48);figure(c,x,G,.62,o>0?1:-1,mv?run(t*24):BL.offer,chhotu({face:'grin',held:(q2:C2)=>{q2.scale(1.25,1.25);kettle8(q2,po*.1);}}));
  }
  for(const [U,L,r] of [[q.UP1,q.LIE1,R[1]],[q.UP2,q.LIE2,q.c1[0]]] as number[][]){const i=back((t-U+.28)/.25),o=seg(t,L+.25,.3);if(t>U-.28&&o<1){const x=o*520;c.save();c.translate(240+x,G+(1-Math.min(1,i))*500);ladder8(c,470);c.restore();shade(c,330+x,44);figure(c,338+x,G,.62,o>0?1:-1,o>0?run(t*24):N.press,chhotu({face:o>0?'grin':'fierce'}));void r;}}
}
/** tea flies in a high bow from the kettle into the cup, in front of everything */
function tea(c:C2,t:number){if(t<q.KET+.4||t>q.KET+1.05)return;const n=16,A=[222,300],M=[210,-560],Z=[58,-184],pt=(u:number)=>[(1-u)*(1-u)*A[0]+2*u*(1-u)*M[0]+u*u*Z[0],(1-u)*(1-u)*A[1]+2*u*(1-u)*M[1]+u*u*Z[1]];const a0=t<q.KET+.7?0:seg(t,q.KET+.8,.2),a1=seg(t,q.KET+.45,.22);if(a1>a0){const L=Array.from({length:n+1},(_,i)=>pt(lerp(a0,a1,i/n)));line(c,L,26,COL.ink);line(c,L,14,'#B5652A');}}
// camera: time, x, y, zoom about the ground
const K:number[][]=[[0,-15,0,1.0],[q.a1[1],-15,0,1.05],[q.a2[0]+.1,-40,20,1.16],[q.a2[1],-40,20,1.18],[q.SIT+.15,0,0,1],[q.SIP,40,0,1.04],[q.SIP+.8,60,0,1.1],[q.DOWN,0,0,1],[R[1]-.27,0,0,1],[R[1],-15,0,1.1],[q.b2[0],0,0,1],[q.b3[0],10,-28,1.1],[q.b4[1],-5,-28,1.12],[q.UP2,0,0,1],[q.c1[0],0,0,1.0],[q.c1[1],0,0,1.08],[R[2],-15,0,1.12],[q.c2[0],0,0,1],[q.c3[0],0,0,1.0],[q.c4[1],0,0,1.04],[q.GO+.5,0,0,1],[q.REV+.3,-60,0,1.05],[q.d1[1],-66,0,1.07],[q.SNAP-.2,-60,0,1.05],[R[3]+.1,-60,0,1.04],[q.BACK+.3,0,0,1],[END,0,0,1]];
const cam=(t:number)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],p=b[0]>a[0]?io((t-a[0])/(b[0]-a[0])):0;return [1,2,3].map(j=>lerp(a[j],b[j],p));};
const word=(c:C2,s:string,t:number,a:number,b:number,y:number,z:number,f:string,r:number)=>{if(t<a||t>b)return;tag(c,s,0,y,z,f,f===COL.coral||f===COL.blue?COL.cream:COL.ink,r,(a<=0?1:lerp(1.5,1,back((t-a)/.2)))*cl((b-t)/.12));};
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.blue);
  view.add(<Draw fn={c=>{const t=time(),[cx,cy,z]=cam(t),[sx,sy]=shake(t,[R[0],R[1],R[2],R[3],q.DOWN+.16],17);
    c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();
    c.save();c.translate(sx,sy+G+cy);c.scale(z,z);c.translate(-cx,-G);
    yard(c,t);
    helper(c,t);
    const lunch=t>q.b2[0]-.02&&t<q.UP2;
    // bell first, so that people pass in front of it; its fall is drawn last
    const f=t-q.SNAP;const late=t>=R[3];
    let foot=[JX-40,G-12];
    // string needs the foot: draw the post behind, then Jugaad over it
    const probe=(()=>{const o=document.createElement('canvas').getContext('2d')!;return jug(o,t).foot;})();foot=probe;post(c,t,foot);
    if(f<0){c.save();c.translate(BX,BY);bigBell(c,swing(t),1,cl(Math.abs(swing(t))*3)*Math.sign(swing(t))*-1);c.restore();tape(c,t);}else tape(c,t);
    if(t>q.c2[0]-.1&&t<q.REV){jug(c,t);bhai(c,t);}else{bhai(c,t);jug(c,t);}
    tea(c,t);
    if(lunch){c.save();const k=back((t-q.b2[0]+.02)/.25);c.translate(-8,G+4);c.scale(k*.95,k*.95);tiffin8(c,true,t);c.restore();}
    // what was it about? both think the same empty thought
    {const a=q.b3[0]+.25,b=q.b4[0]+.15,k=back((t-a)/.3)*(1-cl((t-b)/.12));if(t>a&&k>0){c.save();c.translate(-10,-60+Math.sin(t*3)*7);for(const [X,Y,R0] of [[-120,130,15],[-92,92,22],[140,70,15],[112,42,22]]){c.beginPath();c.arc(X*k,Y*k,R0*k,0,7);c.fillStyle='#FFFFFF';c.fill();c.lineWidth=7;c.strokeStyle=COL.ink;c.stroke();}
      c.scale(k,k);for(const o of [1,0]){c.beginPath();for(const [X,Y,R0] of [[-90,-40,66],[0,-76,84],[90,-44,68],[0,-10,74]]){c.moveTo(X+R0+o*8,Y);c.arc(X,Y,R0+o*8,0,7);}c.fillStyle=o?COL.ink:'#FFFFFF';c.fill();}
      const w=t-a;c.translate(0,-46);if(w<1.0){for(const d2 of [-1,1]){c.save();c.translate(d2*(52+16*Math.sin(w*18)),0);c.scale(d2,1);c.fillStyle=d2<0?COL.cream:COL.ink;c.strokeStyle=COL.ink;c.lineWidth=8;c.beginPath();c.roundRect(-30,-30,56,60,16);c.fill();c.stroke();c.beginPath();c.rect(26,-17,46,34);c.fill();c.stroke();c.restore();}}
      else{c.rotate(Math.sin(t*8)*.14);c.font='150px Anton';c.textAlign='center';c.textBaseline='middle';c.fillStyle=COL.coral;c.fillText('?',0,6);}c.restore();}
      const u=t-b;if(u>0&&u<.4)for(let i=0;i<10;i++){const an=i*.628,rr=90+u*330;c.globalAlpha=1-u/.4;c.fillStyle='#FFFFFF';c.beginPath();c.arc(-10+Math.cos(an)*rr,-105+Math.sin(an)*rr*.7,20*(1-u*2),0,7);c.fill();}c.globalAlpha=1;}
    if(f>=0){let x=BX+6,y,s=1.42,sq=1,r=0;const gy=G-66-206*s;if(!late){const k=Math.pow(cl(f/(R[3]-q.SNAP)),2);y=lerp(BY,gy,k);s=lerp(1,1.42,k);sq=1.08;}else{const u=t-R[3],go=Math.max(0,t-q.BACK-.45);x+=go*330;y=gy;sq=1-.16*Math.cos(u*26)*Math.exp(-u*7);r=.05*Math.sin(u*30)*Math.exp(-u*3)+(go>0?Math.sin(t*34)*.05:0);y+=(1-sq)*206*s;}
      c.save();c.translate(x,y);c.scale(s,s);bigBell(c,r,sq,late?9:0);c.restore();if(late){for(const e of[-28,28]){c.fillStyle=COL.ink;c.beginPath();c.ellipse(x+e,y+118*s,17,(t*2)%2.3<.15?3:23,0,0,7);c.fill();if((t*2)%2.3<.15)continue;c.fillStyle=COL.cream;c.beginPath();c.arc(x+e+(t>q.BACK?6:0),y+118*s+3,8,0,7);c.fill();}}}
    dust(c,215,G,t-q.DOWN-.14,1.2);dust(c,BX,G,t-R[3],1.2);dust(c,230,G,t-q.COAT,1.5);
    // the ring you can see
    R.forEach((r,i)=>{const u=t-r;if(u>=-.02&&u<.75){const bx=BX,by=i<3?BY+130:G-190;c.lineCap='round';for(let j=0;j<3;j++){const v=u*1.5-j*.14;if(v>-.05&&v<.9){c.globalAlpha=1-cl(v/.9);for(const [w,k] of [[24,COL.ink],[13,COL.yellow]] as [number,string][])for(const a of [0,Math.PI]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(bx,by,150+Math.max(0,v)*190,a-.6,a+.6);c.stroke();}}}c.globalAlpha=1;tag(c,'TING!',i<3?-70:20,i<3?-350:150,112,COL.yellow,COL.ink,-7,(u<.1&&i?1.4-.4*u/.1:1)*cl((.75-u)/.12));}});
    c.restore();
    // big words
    word(c,'RUK! CHAI!',t,0,q.a2[0]-.05,-655,156,COL.coral,2);word(c,'HAIN?!',t,q.a2[0]+.1,q.SIT,-655,170,COL.yellow,3);
    word(c,'GUNDA BREAK',t,q.a3[0]+.1,q.DOWN,-655,140,COL.coral,-2);word(c,'KAHAN THE HUM?',t,q.b1[0]+.1,q.LIE1,-655,124,COL.yellow,2);
    word(c,'LUNCH!',t,q.b2[0],q.b3[0]-.1,-652,164,COL.coral,2);word(c,'LAD KYUN RAHE HAIN?',t,q.b3[0],q.UP2-.05,-700,90,COL.yellow,2);
    word(c,'PHIR SE!',t,q.LIE2-.1,R[2],-655,165,COL.yellow,-2);word(c,'CHHUTTI!',t,q.c2[0]-.05,q.c3[0]-.1,-652,162,COL.coral,2);
    word(c,'NO OVERTIME',t,q.c4[0]+(q.c4[1]-q.c4[0])*.42,q.REV,-668,128,COL.yellow,2);word(c,'MERI GHANTI!',t,q.d1[0],q.d1[1]+.5,-682,116,COL.coral,2);
    word(c,'CHAI?!',t,q.d2[0]-.1,END+9,-652,164,COL.coral,2);
    c.restore();
  }}/>);
  const caps=captions(view,CAP,q,END,545);
  yield* all(time(END,END,linear),caps());
});
