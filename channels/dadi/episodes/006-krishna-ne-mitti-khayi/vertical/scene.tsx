import {makeScene2D,Txt} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {dadi,girl,SAREES,MITHI,CHHOTU,Girl,Old,ln,SKIN,SKIN2,HAIR} from './people';
import {khilona,khilaunaToy,mez,grade,glow} from './sets';
import {V,step,oval,lump,ball,roll,grain,spark,kanha,kanhaArms,maiya,maiyaArms,dost,hut,tree,cow,sky,hill,cloud,gaon,mountains,ocean,space,moon} from './clay';
type C2=CanvasRenderingContext2D;
const cue=C as any,END=cue.end as number;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const seg=(t:number,a:number,d:number)=>io((t-a)/d);
const env=(t:number)=>{const i=t*25,k=Math.floor(i),e=cue.env;return cl(lerp(e[k]??0,e[k+1]??0,i-k)*1.05);};
const talk=(who:string,t:number)=>{for(const [a,b,w] of cue.talk)if(w===who&&t>=a&&t<=b)return env(t);return 0;};
const CAP:Cap[]=[
 ['a1',0,'छोटू, *मुँह खोल!*'],['a1',.58,'*मिट्टी* खाई है ना?'],
 ['a2',0,'*संभलकर!*'],['a2',.21,'ऐसे ही एक *मुँह में*'],['a2',.47,'पूरा *आसमान*'],['a2',.8,'निकला था!'],
 ['b1',0,'दोस्त बोले'],['b1',.3,'*यशोदा मैया!*'],['b1',.62,'कृष्ण ने *मिट्टी* खाई है!'],
 ['b2',0,'और कृष्ण बोले'],['b2',.53,'*मैंने नहीं खाई?*'],
 ['b3',0,'हाँ! बोले'],['b3',.26,'*सब झूठे* हैं'],['b3',.68,'मेरा *मुँह* देख लो!'],
 ['c1',0,'फिर?'],['c1',.36,'मुँह में *मिट्टी* थी?'],
 ['c2',0,'मैया ने *झाँका*, तो'],['c2',.32,'*चाँद*'],['c2',.51,'*तारे*'],['c2',.68,'*पहाड़*'],['c2',.84,'*समंदर!*'],
 ['c3',0,'और उसी में'],['c3',.21,'*अपना गाँव*'],['c3',.49,'और वहाँ'],['c3',.67,'*खुद यशोदा मैया!*'],
 ['c4',0,'वो *डर* गईं?'],
 ['d1',0,'हाँ'],['d1',.18,'फिर *सब भूलकर*'],['d1',.5,'अपने *लल्ला* को'],['d1',.7,'*गोद में* उठा लिया'],
 ['e1',0,'छोटू, अब *तू दिखा!*'],['e1',.33,'*...*'],['e1',.45,'*दादी!*'],['e1',.62,'ये तो *मेरा गुड़* है!'],
 ['e2',0,'मुझे तो *तुम दोनों* में'],['e2',.5,'*पूरी दुनिया* दिखती है'],
];
function strip(c:C2,s:string,x:number,y:number,z:number,rot:number,end=9){if(end<=0)return;c.save();c.translate(x,y);c.rotate(rot);const k=io(end/.15);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width/2+36;c.fillStyle=COL.yellow;c.fillRect(-w,-z*.68,w*2,z*1.36);c.textAlign='center';c.textBaseline='middle';c.fillStyle=COL.ink;c.fillText(s,0,z*.05);c.restore();}
const cam=(c:C2,x:number,y:number,z:number,r=0)=>{c.rotate(r);c.scale(z,z);c.translate(-x,-y);};
const M=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,talk:talk('mithi',t),...MITHI.dhoop,...o});
const D=(t:number,o:Partial<Old>&{L:V,R:V}):Old=>({t,talk:talk('dadi',t),look2:SAREES.dhoop,...o});
const mithi=(c:C2,hx:number,hy:number,s:number,o:Girl)=>girl(c,hx,hy+277*s,s,o);
const daadi=(c:C2,hx:number,hy:number,s:number,o:Old)=>dadi(c,hx,hy+338*s,s,o);
const day=(c:C2,t:number)=>grade(c,t,'day',.75);
const GUD='#B8691F';
/** a lump of gud, golden brown and shiny */
const gudLump=(c:C2,x:number,y:number,r:number)=>{lump(c,()=>{c.moveTo(x-r,y+r*.25);c.quadraticCurveTo(x-r*.95,y-r*.7,x-r*.2,y-r*.78);c.quadraticCurveTo(x+r*.7,y-r*.85,x+r,y-r*.1);c.quadraticCurveTo(x+r*.95,y+r*.75,x+r*.1,y+r*.78);c.quadraticCurveTo(x-r*.8,y+r*.8,x-r,y+r*.25);c.closePath();},GUD,r*.5);c.save();c.globalAlpha=.8;oval(c,x-r*.38,y-r*.38,r*.24,r*.12,'#FFE2A0',-.5);oval(c,x+r*.3,y-r*.1,r*.1,r*.06,'#FFE2A0',-.5);c.restore();};
type Cho={shut?:number,open?:number,gud?:boolean,puff?:number,smile?:number,look?:V,brow?:number,L?:V,R?:V,tilt?:number,smear?:boolean};
/** Chhotu, face at hx,hy: brown smears, lips pressed shut (shut) or wide open (open 0..1) */
function chhotu(c:C2,hx:number,hy:number,s:number,t:number,o:Cho){const lk=o.look??[0,0],pf=o.puff??0,op=o.open??0;const g:Girl={t,seed:3,...CHHOTU,wear:'sweater',frock:'#F08A3C',trim:'#FFF3DC',motif:'#8A3FA0',L:o.L??[-58,-120],R:o.R??[58,-120],talk:0,smile:o.smile??.6,brow:o.brow,look:lk,puff:pf,tilt:0};
  girl(c,hx,hy+277*s,s,g);const br=Math.sin(t*2.6+3)*2.5;c.save();c.translate(hx,hy+br*s);c.scale(s,s);const mx=lk[0]*8,my=37+lk[1]*3;
  if(o.shut||op>.02){oval(c,mx,my+3,24,13,SKIN);}
  if(o.smear!==false){c.save();c.globalAlpha=.88;for(const [X,Y,a,b,r] of [[-27,33,13,7,.5],[27,36,12,7,-.4],[4,58,17,6,.1],[-15,54,10,6,.5],[41,24,7,5,0],[-43,20,6,5,0],[20,53,9,5,-.4],[3,14,5,3,.3]])oval(c,mx*.7+X,Y+lk[1]*3,a,b,'#8A4A1E',r);c.globalAlpha=.6;for(const [X,Y] of [[-31,30],[25,33],[2,56]])oval(c,mx*.7+X,Y,4,2,'#D9924A',-.4);c.restore();}
  if(op>.02){const w=15+12*op,h=4+21*op;c.save();c.beginPath();c.ellipse(mx,my+4,w,h,0,0,7);c.fillStyle='#6A1524';c.fill();c.clip();oval(c,mx,my+4+h*.8,w*.8,h*.55,COL.coral);if(o.gud)gudLump(c,mx+1,my+8+h*.12,14*Math.min(1,op*1.2));c.fillStyle='#FFFFFF';for(const q of [-1,1]){c.beginPath();c.roundRect(mx+q*5.5-5,my+4-h-3,10,9,3);c.fill();}c.restore();}
  else if(o.shut){const q=Math.sin(t*13)*1.2;ln(c,[[mx-17,my+q*.4],[mx-8,my-3+q*.3],[mx,my+1.5],[mx+8,my-3-q*.3],[mx+17,my-q*.4]],5.5,'#6A1524');for(const d of [-1,1])ln(c,[[mx+d*20,my-5],[mx+d*22,my+4]],4,SKIN2);}
  c.restore();}
/** ants on the table edge, all of them going to x1 */
function ants(c:C2,t:number,x0:number,x1:number,y:number,s:number,n=9,v=34){const d=Math.sign(x1-x0),L=Math.abs(x1-x0);for(let i=0;i<n;i++){const u=((t*v+i*L/n)%L),x=x0+d*u,yy=y+Math.sin(i*2.1+u*.03)*5;c.save();c.translate(x,yy);c.scale(s*d,s);for(const q of [-1,0,1]){const w=Math.sin(t*22+q*2+i)*4;ln(c,[[q*4,-7],[q*7+w,1]],1.8,'#2A0F12');}oval(c,-9,-8,8,5.5,'#4A1A1A');oval(c,0,-8,4.5,4,'#5A2020');oval(c,8,-10,5.5,5,'#4A1A1A');oval(c,-11,-10,2.5,1.6,'#B06A5A');ln(c,[[11,-13],[16,-19+Math.sin(t*15+i)*2]],1.4,'#2A0F12');ln(c,[[11,-12],[18,-14]],1.4,'#2A0F12');if(i%3===0){oval(c,3,-18,6.5,5,GUD);oval(c,1,-20,2,1.2,'#FFE2A0');}c.restore();}}
/** round glass with a wooden handle; f draws the picture that is seen through it */
function lens(c:C2,x:number,y:number,r:number,k:number,fx:number,fy:number,f:()=>void,a=.8){c.save();c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#7A3B22';c.beginPath();c.roundRect(r+4,-20,r*1.25,40,18);c.fill();c.fillStyle='#E0A02A';c.fillRect(r+2,-23,26,46);c.restore();
  c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.translate(x,y);c.scale(k,k);c.translate(-fx,-fy);f();c.restore();c.strokeStyle='#E0A02A';c.lineWidth=20;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.strokeStyle='#FFE9B0';c.lineWidth=5;c.beginPath();c.arc(x,y,r+4,2.6,4.6);c.stroke();c.globalAlpha=.5;c.strokeStyle='#FFFFFF';c.lineWidth=12;c.lineCap='round';c.beginPath();c.arc(x,y,r*.78,3.5,4.4);c.stroke();c.restore();}

// ---------- 1: open your mouth
function cover(c:C2,t:number){const z=1.02+.05*seg(t,0,2),no=t>.45?Math.sin((t-.45)*15)*Math.exp(-((t-.45)%1.1)*2.2):0,in2=back((t-cue.glass)/.35);
  c.save();cam(c,0,0,z);
  const mhx=-372+14*Math.sin(t*2),on=t>cue.glass,gx=lerp(-520,136,in2),gy=lerp(420,86,in2)+Math.sin(t*5)*6,p=Math.sin(t*7)*12,H:V=on?[gx-345,gy+286]:[-182+p,96];   // her own right hand: pokes, then holds the glass
  const pic=()=>{khilona(c,t,.2-.1*t);mithi(c,mhx,-70,2.35,M(t,{L:[-50,-150],R:[(H[0]-mhx)/2.35,(H[1]-581)/2.35],bendR:on?-16:-6,look:[.95,.15],brow:-.2,smile:.2,tilt:.12}));
    chhotu(c,140+no*24,-60,4.15,t,{shut:1,puff:1+.12*Math.sin(t*6),look:[no*.7-(t<.45?.5:0)-.25,-.1],brow:1.9});};
  pic();mez(c,t,395);
  // her finger pokes the full cheek
  if(!on){oval(c,H[0],H[1],34,34,SKIN);ln(c,[[H[0]+10,H[1]-8],[H[0]+64,H[1]-22]],24,SKIN);}
  ants(c,t,-560,120,398,1.9,9,60);
  if(on){c.save();lens(c,gx,gy,205,1.62,142+no*24,100,pic,2.45);c.restore();oval(c,H[0],H[1],36,36,SKIN);for(let i=0;i<4;i++)oval(c,H[0]+22+i*13,H[1]-34-i*9+8,13,22,SKIN,.9);}
  c.restore();day(c,t);strip(c,'MUNH KHOL!',0,-640,168,-.03,cue.a1[1]-t+.1);}
// ---------- 2: Dadi paints; the little toy
function dadiPaints(c:C2,t:number){const u=t-cue.a2[0]+.12;c.save();cam(c,0,0,1.02+.04*u);khilona(c,t,-.2+.1*u);const b=Math.sin(t*4)*14,hx=222+b,hy=306+Math.cos(t*4)*8;daadi(c,-10,-150,2.95,D(t,{L:[-58,-152],R:[(hx+14)/2.95,(hy-839)/2.95],bendR:-58,look:[.55+.3*Math.sin(t*1.5),.15],smile:1.1,tilt:.06*Math.sin(t*2.2)}));mez(c,t,395);
  khilaunaToy(c,1,-60,398,2.1,'#5E7FC0');for(let i=0;i<9;i++){const k=back((u-.3-i*.22)/.2);if(k>0)for(let q=0;q<5;q++)oval(c,-150+(i%3)*42+Math.cos(q*1.257)*8*k,232+Math.floor(i/3)*30+Math.sin(q*1.257)*8*k,5.5*k,5.5*k,'#FFD21F');}
  ln(c,[[hx+34,hy+52],[hx-86,hy-66]],13,'#7A3B22');oval(c,hx-96,hy-76,12,23,'#FFD21F',-.8);for(let i=0;i<4;i++)oval(c,hx-22+i*15,hy-30+i*15,25,14,SKIN2,-.75);for(let i=0;i<4;i++)oval(c,hx-20+i*15,hy-32+i*15,23,12,SKIN,-.75);
  ants(c,t,-560,560,400,1.6,13,60);c.restore();day(c,t);}
/** the clay Krishna in her hands, on the small wheel; the picture falls into it */
function toy(c:C2,t:number){const u=t-cue.toy,dv=cl((t-cue.dive)/.5),lift=back(u/.4);c.save();cam(c,0,lerp(0,60,dv),1.02+.05*u+5*dv*dv*dv);khilona(c,t,.1*u);
  c.save();c.globalAlpha=.35;c.fillStyle='#3A1A10';c.fillRect(-900,-1300,1800,2300);c.restore();glow(c,0,80,620,'#FFE08A',.55+.15*Math.sin(t*3));for(let i=0;i<12;i++){c.save();c.translate(0,80);c.rotate(i*.524+t*.2);c.globalAlpha=.13;c.fillStyle='#FFF3B0';c.beginPath();c.moveTo(0,0);c.lineTo(-60,-1000);c.lineTo(60,-1000);c.fill();c.restore();}
  mez(c,t,395);const y=lerp(480,330,lift);oval(c,0,y+66,215,44,'#7A3B22');oval(c,0,y+50,215,44,'#B8703F');for(let i=0;i<10;i++){const a=i*.628+t*2.4;oval(c,Math.cos(a)*180,y+50+Math.sin(a)*32,13,6,'#FFE9B0');}
  kanha(c,0,y+50,1.75,{t:.3,L:[-34,-96],R:[34,-96],look:[0,0],smile:1});
  for(const d of [-1,1]){ln(c,[[d*560,640],[d*330,y+130],[d*216,y+66]],78,d<0?'#E0A02A':'#E0A02A');ln(c,[[d*330,y+130],[d*226,y+70]],58,SKIN);for(let i=0;i<4;i++)ln(c,[[d*(232-i*4),y+44+i*17],[d*(176+Math.abs(i-1)*8),y+38+i*15]],24,SKIN);}
  c.restore();day(c,t);if(dv>0){c.save();c.globalAlpha=dv*dv;c.fillStyle='#FFF0C0';c.fillRect(-560,-980,1120,1960);c.restore();}}
// ---------- 3: the clay village
function label(c:C2,t:number){const u=cl((t-cue.b1[0]-.1)/.3),e=cl((cue.near-.05-t)/.15);if(u<=0||e<=0)return;c.save();c.translate(0,-650-(1-back(u))*320);c.rotate(-.025);c.globalAlpha=e;lump(c,()=>c.roundRect(-330,-62,660,124,34),'#C9643A',18);for(const d of [-1,1])for(let q=0;q<6;q++)oval(c,d*286+Math.cos(q*1.047)*15,Math.sin(q*1.047)*15,6,6,'#FFE9B0');c.fillStyle='#FFF3DC';c.font='800 66px Baloo';c.textAlign='center';c.textBaseline='middle';c.fillText('श्रीमद्भागवत से',0,8);c.restore();}
function complain(c:C2,t:number){const k=step(t),u=t-cue.b1[0]+.2,op=talk('dadi',k);c.save();cam(c,lerp(-20,10,cl(u/2.4)),130,1.06+.04*u);gaon(c,k,.2*u);cow(c,-60,240,.8,k,1);
  maiya(c,315,480,1.08,{t:k,L:[-96,-196],R:[60,-150],look:[-1,.1],smile:.1,brow:1.7,open:.25*op});
  for(const [i,X] of [[0,-388],[1,-276],[2,-166]] as number[][]){const q=eo((k-cue.b1[0]-.02-i*.16)/.5),run=q<1;dost(c,lerp(X-520,X,q),455+i*12,1.12,{t:k,k:i,L:[-58,-70],R:[lerp(56,104,q),lerp(-70,-152,q)+Math.sin(k*9+i)*5],look:[.8,.05],open:op*(1-.2*i),hop:run?Math.abs(Math.sin(k*16+i))*26:Math.max(0,Math.sin(k*9+i*2))*10});}
  kanha(c,70,475,1.2,{t:k,L:[-26,-62],R:[26,-62],look:[Math.sin(k*2.2)>0?-.8:.8,-.1],mud:1,smile:-.2,brow:1.7,wide:.6});
  c.restore();grain(c,t);label(c,t);}
function muddy(c:C2,t:number){const k=step(t),u=t-cue.near;c.save();cam(c,0,0,1.02+.07*u);gaon(c,k,.3);hill(c,360,14,3,'#C98650');
  kanha(c,0,560,3.5,{t:k,L:[-30,-70],R:[30,-70],look:[k%.8<.4?-.9:.6,-.2],mud:1,smile:-.35,brow:2,wide:.7});
  for(const [d,Y,f,s] of [[-1,60,'#C97A4C','#E8702E'],[1,-60,'#B5663E','#C23A6A'],[1,190,'#DB9364','#7A55B8']] as [number,number,string,string][]){const q=back((u-(Y+60)*.0008)/.25),X=d*lerp(700,318,q)+Math.sin(k*10+Y)*8;roll(c,[d*760,Y+90],[X+d*170,Y+50],[X+d*60,Y+12],78,s);roll(c,[X+d*110,Y+26],[X+d*70,Y+12],[X+d*36,Y+4],56,f);roll(c,[X+d*30,Y],[X,Y-2],[X-d*26,Y-6],25,f);}
  c.restore();grain(c,t);}
function denies(c:C2,t:number){const k=step(t),u=t-cue.b2[0]+.12,no=Math.sin(k*9)*(u>.1?1:0);c.save();cam(c,0,0,1.03+.05*u);gaon(c,k,-.2);hill(c,380,14,3,'#C98650');kanha(c,no*26,590,3.8,{t:k,L:[-84,-120],R:[84,-120],look:[-no*.5,.05],mud:1,smile:-.1,brow:1.9,wide:.9,open:.35*talk('mithi',k),tilt:no*.09});c.restore();grain(c,t);}
function sameAs(c:C2,t:number){const u=t-cue.same,no=Math.sin(t*12);c.save();cam(c,0,0,1.03+.05*u);khilona(c,t,-.3+.1*u);chhotu(c,no*30,-150,4.3,t,{shut:1,puff:1,look:[-no*.6,.05],brow:1.9});mez(c,t,395);ants(c,t,-560,40,400,1.9,9,60);c.restore();day(c,t);}
function two(c:C2,t:number){const k=step(t),u=t-cue.b3[0]+.15,op=talk('dadi',k);c.save();cam(c,20,90,1.12+.06*u);gaon(c,k,.2);
  maiya(c,205,520,1.5,{t:k,L:[-126,-196],R:[70,-120],look:[-1,.35],smile:.15,brow:1.4,tilt:-.07});kanha(c,-160,515,1.6,{t:k,L:[-78,-196+Math.sin(k*8)*12],R:[84,-150],look:[.85,-.45],mud:1,smile:.3,brow:1.8,open:.5*op,tilt:.08});c.restore();grain(c,t);}
function look(c:C2,t:number){const k=step(t),u=t-cue.show,op=talk('dadi',k),lean=back(u/.4);c.save();cam(c,0,0,1.02+.1*u);gaon(c,k,.1);hill(c,400,14,3,'#C98650');const s=lerp(3.1,4.0,lean),pt=Math.sin(k*11)*6;kanha(c,0,-140+196*s,s,{t:k,L:[-80,-118],R:[52+pt*.3,-148],look:[.1,-.3],mud:1,smile:1,brow:1.6,wide:.8,open:.55*op,noArms:true});c.save();c.translate(0,-140+196*s);c.scale(s,s);kanhaArms(c,[-74,-112],[40+pt*.4,-146]);c.restore();c.restore();grain(c,t);}
function wonder(c:C2,t:number){const u=t-cue.c1[0]+.15;c.save();cam(c,0,0,1.02+.07*u);khilona(c,t,.3-.1*u);chhotu(c,330,60,1.9,t,{shut:1,puff:1,look:[-.9,-.2],brow:1.8});mithi(c,-70,-130,3.3,M(t,{L:[-40,-150],R:[30,-150],bendL:34,bendR:-34,look:[.35,-.1],smile:.2,brow:1.8,tilt:.07}));mez(c,t,395);for(const d of [-1,1])for(let i=0;i<4;i++)ln(c,[[-70+d*(70+i*21),386],[-70+d*(70+i*21),428]],23,SKIN);ants(c,t,-560,330,400,1.7,11,60);c.restore();day(c,t);}
// ---------- 4: inside the mouth
function peek(c:C2,t:number){const k=step(t),u=t-cue.peek,o=seg(t,cue.peek+.25,.3),ln2=seg(t,cue.peek+.05,.7);c.save();cam(c,10,30,1.1+.1*u);gaon(c,k,.1);c.save();c.globalAlpha=.4*o;c.fillStyle='#1B2C6E';c.fillRect(-900,-1500,1800,3000);c.restore();
  const hx=-190,hy=520,s=1.95;maiya(c,lerp(270,215,ln2),540,1.6,{t:k,L:[-118,-190],R:[80,-130],look:[-1,.3],smile:0,brow:1.6,tilt:-.16*ln2,wide:.6*o,open:.35*o});
  kanha(c,hx,hy,s,{t:k,L:[-62,-130],R:[74,-140],look:[.6,-.6],mud:1,smile:1,open:o,sky:o,tilt:.1,brow:1.4});c.save();c.globalCompositeOperation='lighter';glow(c,hx+20,hy-164*s,620,'#7F9BFF',.55*o);glow(c,215,540-342*1.6,240,'#BFD0FF',.4*o);c.restore();
  if(o>0)for(let i=0;i<9;i++){const v=(k*.9+i/9)%1;c.save();c.globalAlpha=Math.sin(v*Math.PI)*o;spark(c,hx+20+v*(250+rnd(i,1)*120),hy-164*s-v*(rnd(i,2)*340-90),10+rnd(i,3)*10,'#FFF3B0',k+i);c.restore();}
  c.restore();grain(c,t);}
type World={f:(c:C2,t:number)=>void,P:V,r0?:number};
const mouthFace=(c:C2,t:number)=>{const k=step(t);gaon(c,k,.1);c.save();c.globalAlpha=.45;c.fillStyle='#1B2C6E';c.fillRect(-900,-1500,1800,3000);c.restore();kanha(c,0,597,3.8,{t:k,L:[-84,-120],R:[84,-120],look:[0,-.4],mud:1,smile:1,open:1,sky:1,brow:1.4});c.save();c.globalCompositeOperation='lighter';glow(c,0,-20,560,'#7F9BFF',.5);c.restore();};
const court=(c:C2,t:number)=>{const k=step(t);sky(c,'#5FB4DE','#FFE9B8');cloud(c,-260,-700,1.1);cloud(c,300,-560,.9);lump(c,()=>c.roundRect(-900,-330,1800,900,10),'#EDB27A',30);lump(c,()=>c.roundRect(-900,-372,1800,64,20),'#C9643A',20);for(let i=0;i<9;i++)for(let q=0;q<6;q++)oval(c,-480+i*120+Math.cos(q*1.047)*20,-240+Math.sin(q*1.047)*20,8,8,'#FFF6E0');hill(c,330,8,1,'#C98650');tree(c,-430,360,1.5,1,k);for(const X of [430,350]){ball(c,X,330+(X<400?26:0),58,54,'#B5663A');ball(c,X,280+(X<400?26:0),32,12,'#FFF6E6');}
  maiya(c,170,480,1.4,{t:k,L:[-118,-190],R:[80,-130],look:[-1,.3],smile:0,brow:1.6,tilt:-.16,wide:.6,open:.35});kanha(c,-190,470,1.7,{t:k,L:[-62,-130],R:[74,-140],look:[.6,-.6],mud:1,open:1,sky:1,brow:1.4});c.save();c.globalCompositeOperation='lighter';glow(c,-190,470-163*1.7,330,'#7F9BFF',.55);c.restore();};
const W:World[]=[{f:mouthFace,P:[0,-23],r0:88},
 {f:(c,t)=>{space(c,t,t-cue.tare+.05);moon(c,lerp(150,215,cl((t-cue.chand)/2)),-430,205*back((t-cue.chand+.4)/.5));},P:[0,40]},
 {f:(c,t)=>mountains(c,t,(t-cue.pahad+.25)/.8),P:[40,150]},{f:(c,t)=>ocean(c,t),P:[130,-190]},{f:(c,t)=>gaon(c,step(t),0),P:[330,228]},{f:court,P:[-190,193]},{f:(c,t)=>space(c,t,9),P:[0,0]}];
const KF:[number,number][]=[[cue.enter,0],[cue.chand-.02,1],[cue.tare+.55,1.12],[cue.pahad+.05,2],[cue.samandar-.2,2.1],[cue.samandar+.15,3],[cue.c3[0]+.3,3.1],[cue.gaon+.15,4],[cue.khud-.65,4.12],[cue.khud+.1,5],[cue.c3[1]-.45,5.07],[cue.c4[0]-.1,5.4]];
const zoomAt=(t:number)=>{for(let i=1;i<KF.length;i++)if(t<KF[i][0]){const [a,x]=KF[i-1],[b,y]=KF[i],u=cl((t-a)/(b-a));return lerp(x,y,y-x>.5?.25*u+.75*io(u):u);}return KF[KF.length-1][1];};
function fall(c:C2,t:number){const z=zoomAt(t),i=Math.min(5,Math.floor(z)),f=z-i,S=Math.pow(9,f),w=W[i],Q:V=[w.P[0]*9/8,w.P[1]*9/8];c.save();c.translate(Q[0],Q[1]);c.scale(S,S);c.translate(-Q[0],-Q[1]);w.f(c,t);
  const R=lerp(w.r0??0,98,cl(f*1.6)),RY=R*lerp(1,1.65,io((f-.55)/.35));if(R>1&&f>.01){c.save();c.beginPath();c.ellipse(w.P[0],w.P[1],R,RY,0,0,7);c.clip();c.translate(w.P[0],w.P[1]);c.scale(1/9,1/9);W[i+1].f(c,t);c.restore();c.save();c.lineWidth=Math.min(12,R*.14);c.strokeStyle='rgba(255,243,200,.85)';c.beginPath();c.ellipse(w.P[0],w.P[1],R,RY,0,0,7);c.stroke();c.globalAlpha=.4;c.lineWidth*=2.6;c.stroke();c.restore();}
  c.restore();
  const v=(z-lerp(z,zoomAt(t-.05),1))*20;if(v>.6)for(let q=0;q<26;q++){const a=rnd(q,1)*6.283,r=300+((rnd(q,2)*900+t*2600)%900),l=60*Math.min(3,v);c.save();c.globalAlpha=.35*cl(v-.6);ln(c,[[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a)*(r+l),Math.sin(a)*(r+l)]],5,'#FFF6D8');c.restore();}
  grain(c,t);}
function afraid(c:C2,t:number){const k=step(t),u=t-cue.c4[0]+.15,sh=Math.sin(t*46)*4;c.save();cam(c,sh,0,1.02+.12*u);sky(c,'#1B2C6E','#5B6BC8');for(let i=0;i<34;i++){c.globalAlpha=.6;spark(c,-540+rnd(i,1)*1080,-940+rnd(i,2)*1300,4+6*Math.abs(Math.sin(t*3+i)),'#FFF3B0');}c.globalAlpha=1;
  maiya(c,0,-110+342*4.1,4.1,{t:k,L:[-70,-250],R:[70,-250],look:[0,.1],smile:-.4,brow:2,star:1,wide:1,open:.45+.1*Math.sin(t*20)});c.save();c.globalCompositeOperation='lighter';glow(c,0,500,900,'#7F9BFF',.35);c.restore();c.restore();grain(c,t);}
// ---------- 5: only a child
function reach(c:C2,t:number){const k=step(t),u=t-cue.arms,r=back(u/.45);c.save();cam(c,0,0,1.02+.06*u);gaon(c,k,.1);hill(c,390,12,3,'#C98650');const w=Math.sin(k*8)*8;
  kanha(c,0,560,3.25,{t:k,L:[0,0],R:[0,0],look:[0,-.7],mud:.6,smile:1.2,brow:1.4,open:.15,wide:.4,noArms:true});c.save();c.translate(0,560);c.scale(3.25,3.25);kanhaArms(c,[lerp(-60,-104,r),lerp(-110,-226+w,r)],[lerp(60,104,r),lerp(-110,-226-w,r)]);c.restore();c.restore();grain(c,t);}
function forgets(c:C2,t:number){const k=step(t),u=t-cue.arms-.95,st=1-seg(t,cue.arms+1.0,.35);c.save();cam(c,0,0,1.02+.06*u);gaon(c,k,-.1);maiya(c,0,-120+342*3.3,3.3,{t:k,L:[-70,-250],R:[70,-250],look:[0,.35],smile:lerp(-.2,1.3,1-st),brow:lerp(1.9,1.1,1-st),star:st,wide:st,cry:st<.4?cl((u-.35)/.8):0});c.restore();grain(c,t);}
function lap(c:C2,t:number){const k=step(t),u=t-cue.lap,inn=back(u/.45),rk=Math.sin(t*1.7)*.018;c.save();cam(c,0,40,1.1+.05*u);gaon(c,k,.1+.05*u);tree(c,-430,360,1.4,2,k);
  c.save();c.translate(0,520);c.rotate(rk);c.scale(1.95,1.95);maiya(c,0,0,1,{t:k,L:[0,0],R:[0,0],shut:u>.75,look:[-.3,.7],smile:1.3,tilt:-.17,noArms:true});
  c.save();c.translate(-34,lerp(60,-36,inn));c.rotate(.1);c.scale(-1,1);kanha(c,0,0,.8,{t:k,sit:true,L:[-40,-60],R:[60,-70],shut:u>.5,smile:1.2,mud:.5,tilt:-.24,fr:1.5});c.restore();maiyaArms(c,[-52,-52],[10,-62],96);c.restore();
  for(let i=0;i<16;i++){const v=(k*.16+rnd(i,1))%1;c.save();c.globalAlpha=Math.sin(v*Math.PI);c.translate(-560+rnd(i,2)*1120+Math.sin(v*7+i)*40,-900+v*1400);c.rotate(v*6+i);ball(c,0,0,15,9,i%2?'#FFB31F':'#FF7A2E',0,5);c.restore();}
  c.restore();grain(c,t);c.save();c.globalCompositeOperation='soft-light';glow(c,0,-100,900,'#FFD27A',.6);c.restore();}
// ---------- 6: and Chhotu's mouth?
function openUp(c:C2,t:number){const T0=cue.e1[0]-.12,u=t-T0,o=back((t-cue.openm)/.3),gl=back(u/.35);c.save();cam(c,0,0,1.03+.05*u);
  const pic=()=>{khilona(c,t,.2);chhotu(c,60,-130,4.0,t,{shut:t<cue.openm?1:0,open:cl(o),gud:true,puff:1-.7*cl(o),look:[-.35,-.2],brow:1.8});};pic();mez(c,t,395);ants(c,t,-560,60,400,1.9,9,60);
  const gx=lerp(-560,60,gl),gy=lerp(420,45,gl)+Math.sin(t*4)*5;lens(c,gx,gy,225,1.9,60,40,pic,2.45);ln(c,[[gx-760,gy+400],[gx-560,gy+360]],84,'#2F8F6B');ln(c,[[gx-560,gy+360],[gx-342,gy+290]],50,SKIN);ln(c,[[gx-342,gy+290],[gx-276,gy+228]],66,SKIN);c.restore();day(c,t);}
function frozen(c:C2,t:number){const u=t-cue.gasp-.12;c.save();cam(c,0,0,1.0+.16*eo(u/.25)+.02*u);khilona(c,t,-.2);for(let i=0;i<16;i++){c.save();c.translate(0,-110);c.rotate(i*.393);c.globalAlpha=.5*(1-cl(u/1.1));c.fillStyle='#FFF6D0';c.beginPath();c.moveTo(-10,-330);c.lineTo(-50,-1400);c.lineTo(50,-1400);c.lineTo(10,-330);c.fill();c.restore();}
  const ta=talk('mithi',t);mithi(c,0,-130,3.7,M(t*.2,{L:[-70,-205],R:[70,-205],look:[.0,.25],smile:-.3,brow:2.2,talk:t<cue.e1[0]+(cue.e1[1]-cue.e1[0])*.42?.75:.35+.65*ta}));mez(c,t,395);c.restore();day(c,t);}
/** what was in it: seen large through the glass */
function proof(c:C2,t:number){const u=t-cue.gud+.08;c.save();cam(c,0,0,1.1+.12*eo(u/.2)+.05*u);const pic=()=>{khilona(c,t,.2);chhotu(c,0,-150,4.6,t,{open:1,gud:true,puff:.25,look:[Math.sin(t*9)*.7,-.35],brow:2});};pic();mez(c,t,430);lens(c,0,70+Math.sin(t*5)*4,290,2.1,0,42,pic,2.45);ln(c,[[-700,560],[-560,490]],92,'#2F8F6B');ln(c,[[-560,490],[-420,400]],56,SKIN);ln(c,[[-420,400],[-330,330]],72,SKIN);c.restore();day(c,t);}
/** clay pot of gud, foot at x,y, lying open; empty but for crumbs */
function handi(c:C2,x:number,y:number,s:number){c.save();c.translate(x,y);c.scale(s,s);lump(c,()=>{c.moveTo(-60,-96);c.quadraticCurveTo(-116,-40,-52,0);c.lineTo(52,0);c.quadraticCurveTo(116,-40,60,-96);c.closePath();},'#A84A2C',22);lump(c,()=>c.ellipse(0,-98,68,18,0,0,7),'#C9643A',8);oval(c,0,-98,52,11,'#4A1A10');gudLump(c,-34,-108,15);gudLump(c,8,-104,11);c.fillStyle='#FFF3DC';c.fillRect(-46,-66,92,42);c.fillStyle='#7A1E3E';c.font='800 34px Baloo';c.textAlign='center';c.textBaseline='middle';c.fillText('गुड़',0,-42);c.restore();}
function caught(c:C2,t:number){const u=t-cue.pot,ta=talk('mithi',t);c.save();cam(c,0,40,1.08+.05*u);khilona(c,t,.1*u);daadi(c,-300,-150,1.55,D(t,{L:[-70,-130],R:[70,-150],look:[.8,.4],smile:1.2,tilt:.06}));
  mithi(c,-20,0,1.75,M(t,{L:[-60,-150],R:[lerp(60,132,back(u/.3)),-196],bendR:-6,look:[.8,.2],smile:-.6,brow:.2,talk:ta}));chhotu(c,300,70,1.75,t,{shut:1,puff:.9,look:[-.7+.1*Math.sin(t*20),-.2],brow:2.2,L:[-40,-110],R:[60,-120]});mez(c,t,330);handi(c,190,362,1.35);
  ants(c,t,-560,120,338,1.7,12,70);for(let i=0;i<5;i++){const v=(t*.35+i/5)%1;c.save();c.translate(92+i*6-v*14+Math.sin(i)*6,340-v*120);c.rotate(-1.45);ants(c,t+i,0,1,0,1.45,1,0);c.restore();}c.restore();day(c,t);}
function laughs(c:C2,t:number){const u=t-cue.e2[0]+.15,j=Math.abs(Math.sin(t*10))*12*(1-seg(t,cue.e2[0]+.5,.5));c.save();cam(c,0,0,1.02+.05*u);khilona(c,t,-.2+.1*u);daadi(c,0,-150-j,3.05,D(t,{L:[-60,-150],R:[60,-150],look:[.1,.35],smile:1.25,tilt:.05*Math.sin(t*4)}));
  mithi(c,-345,130,1.75,{...M(t,{L:[-50,-150],R:[50,-150],look:[.6,-.6],smile:1.2}),talk:0});chhotu(c,345,150,1.75,t,{shut:1,puff:.9,look:[-.6,-.6],brow:1.3});mez(c,t,395);ants(c,t,-560,560,400,1.6,13,60);c.restore();day(c,t);}
/** both children in her glasses, among stars */
function mirror(c:C2,t:number){const u=t-cue.duniya,s=6.1,hx=0,hy=-150;c.save();cam(c,0,0,1+.1*u);khilona(c,t,0);daadi(c,hx,hy,s,D(t,{L:[-60,-150],R:[60,-150],look:[0,0],smile:1.2}));const br=Math.sin(t*1.7)*3*s;
  for(const d of [-1,1]){const x=hx+d*30*s,y=hy+br+4*s,r=25*s,k=eo((u+.05)/.35);c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.globalAlpha=k;const g=c.createRadialGradient(x,y,10,x,y,r);g.addColorStop(0,'#5A4FD0');g.addColorStop(1,'#1B1F6E');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);for(let i=0;i<18;i++){const a=i*2.4+t*.25,q=Math.sqrt(i/18)*r*.97;spark(c,x+Math.cos(a)*q,y+Math.sin(a)*q,(4+rnd(i,3)*6)*(.7+.3*Math.sin(t*5+i)),'#FFF3B0');}moon(c,x+r*.55,y-r*.6,20);
    if(d<0)mithi(c,x,y+20,.98,{...M(t,{L:[-60,-130],R:[70,-230+Math.sin(t*9)*18],smile:1.3}),talk:0});else chhotu(c,x,y+20,1.0,t,{smile:1.3,look:[0,0],R:[60,-130],L:[-66,-226+Math.sin(t*9)*18]});c.globalAlpha=.4;c.strokeStyle='#FFFFFF';c.lineWidth=12;c.lineCap='round';c.beginPath();c.arc(x,y,r*.8,3.5,4.3);c.stroke();c.restore();
    c.strokeStyle=COL.ink;c.lineWidth=26;c.beginPath();c.arc(x,y,r+4,0,7);c.stroke();}
  c.restore();day(c,t);}
function share(c:C2,t:number){const u=t-cue.last,g=seg(t,cue.last+.12,.28),in1=u>.42;c.save();cam(c,0,0,1.02+.04*u);khilona(c,t,.1);daadi(c,0,-330,1.9,D(t,{L:[-150,-150],R:[150,-150],look:[0,.6],smile:1.3,talk:0}));
  const nod=in1?Math.sin(t*14)*5:0;mithi(c,-225,-20+nod,2.7,{...M(t,{L:[-50,-140],R:[50,-140],look:in1?[.3,0]:[.8,.3],smile:in1?.9:1.2,brow:1.2,puff:in1?1:0}),talk:in1?0:.75});const X=lerp(40,-190,g),Y=lerp(230,95,g);chhotu(c,235,40-nod,2.7,t,{L:in1?undefined:[(X+34-235)/2.7,(Y+16-788)/2.7],shut:1,puff:1,look:in1?[-.3,0]:[-.8,-.2],brow:1.2});mez(c,t,395);
  if(!in1){gudLump(c,X,Y,34);oval(c,X+30,Y+14,24,20,SKIN);}
  ants(c,t,-560,560,400,1.7,13,60);c.restore();day(c,t);}
const S:[number,(c:C2,t:number)=>void][]=[[0,cover],[cue.a2[0]-.12,dadiPaints],[cue.toy,toy],[cue.b1[0]-.1,complain],[cue.near,muddy],[cue.b2[0]-.12,denies],[cue.same,sameAs],[cue.b3[0]-.12,two],[cue.show,look],[cue.c1[0]-.12,wonder],[cue.peek,peek],[cue.enter,fall],[cue.c4[0]-.12,afraid],[cue.arms,reach],[cue.arms+.95,forgets],[cue.lap,lap],[cue.e1[0]-.12,openUp],[cue.gasp+.12,frozen],[cue.gud-.08,proof],[cue.pot,caught],[cue.e2[0]-.15,laughs],[cue.duniya,mirror],[cue.last,share]];
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);view.add(<Txt text={'.'} fontFamily={'Anton'} opacity={0}/>);
  view.add(<Draw fn={c=>{const t=time();let i=S.length-1;while(i>0&&t<S[i][0])i--;c.save();S[i][1](c,t);c.restore();}}/>);
  const caps=captions(view,CAP,cue,END,545,'Baloo');
  yield* all(time(END,END,linear),caps());
});
