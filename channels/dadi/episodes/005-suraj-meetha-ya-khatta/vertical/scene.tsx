import {makeScene2D,Txt} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {dadi,girl,SAREES,MITHI,Girl,Old,mc,ln} from './people';
import {bedroom,palang,razai,grade,glow} from './sets';
import {malai} from './family';
import {oval,piece,weave,patchSky,cloud,tree,hill,sun,hanu,maa,pawan,snow,bird,fruit,V} from './cloth';
type C2=CanvasRenderingContext2D;
const cue=C as any,END=cue.end as number;
const Q=(k:string,f:number)=>cue[k][0]+(cue[k][1]-cue[k][0])*f;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const seg=(t:number,a:number,d:number)=>io((t-a)/d);
const talk=(who:string,t:number)=>{for(const [a,b,w] of cue.talk)if(w===who&&t>=a&&t<=b){const i=t*25,k=Math.floor(i),e=cue.env;return cl(lerp(e[k]??0,e[k+1]??0,i-k)*1.05);}return 0;};
const CAP:Cap[]=[
 ['a1',0,'सूरज *मीठा* होता है'],['a1',.62,'या *खट्टा?*'],
 ['a2',.15,'अरे *मीठी!*'],['a2',.41,'एक बच्चे ने तो'],['a2',.65,'उसे *खाने* के लिए'],['a2',.83,'*छलांग* लगा दी थी!'],
 ['b1',0,'नन्हे *हनुमान* को'],['b1',.27,'ज़ोर की *भूख* लगी थी'],['b1',.68,'माँ *फल लेने* गई थीं'],
 ['b2',0,'तभी...'],['b2',.28,'*लाल-लाल*'],['b2',.6,'सूरज निकला!'],
 ['b3',0,'उन्होंने सोचा'],['b3',.52,'ये तो *फल* है!'],
 ['b4',0,'हाँ! और वो *उड़ चले*'],['b4',.64,'सीधे *आसमान* में!'],
 ['c1',0,'पर सूरज तो *जला देगा!*'],
 ['c2',0,'पिता *पवनदेव*'],['c2',.3,'पीछे-पीछे उड़े'],['c2',.56,'*ठंडी ठंडी* हवा करते हुए'],
 ['c3',0,'और सूरज ने *क्या किया?*'],
 ['c4',0,'सूरज ने देखा'],['c4',.27,'ये तो *बच्चा* है'],['c4',.48,'इसे *क्या पता!*'],['c4',.69,'और *ज़रा भी नहीं* जलाया'],
 ['d1',0,'*मलाई!*'],['d1',.35,'चल, *कोई बात नहीं*'],['d1',.78,'तुझे *क्या पता!*'],
 ['d2',0,'सूरज भी *मीठा* निकला'],['d2',.58,'और *मेरी मीठी* भी'],
];
function strip(c:C2,s:string,x:number,y:number,z:number,bg:string,fg:string,rot:number,end=9){if(end<=0)return;c.save();c.translate(x,y);c.rotate(rot);const k=io(end/.15);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width/2+36;c.fillStyle=bg;c.fillRect(-w,-z*.68,w*2,z*1.36);c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.fillText(s,0,z*.05);c.restore();}
const cam=(c:C2,x:number,y:number,z:number,r=0)=>{c.rotate(r);c.scale(z,z);c.translate(-x,-y);};
const M=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,talk:talk('mithi',t),...MITHI.sardi,...o});
const D=(t:number,o:Partial<Old>&{L:V,R:V}):Old=>({t,talk:talk('dadi',t),look2:SAREES.sardi,...o});
/** put a face at hx,hy */
const mithi=(c:C2,hx:number,hy:number,s:number,o:Girl)=>girl(c,hx,hy+277*s,s,o);
const daadi=(c:C2,hx:number,hy:number,s:number,o:Old)=>dadi(c,hx,hy+338*s,s,o);
const back2=(c:C2,t:number,p:number,y=-60)=>{bedroom(c,t,p,false);palang(c,t,y,p);};
/** the toy lamp: a round glowing ball like an orange. on 0..1 */
function ball(c:C2,x:number,y:number,r:number,on:number,roll=0){
  if(on>0){c.save();c.globalCompositeOperation='lighter';glow(c,x,y,r*3.6,'#FF8A1F',.62*on);c.restore();}
  const g=c.createRadialGradient(x-r*.25,y-r*.3,r*.1,x,y,r);g.addColorStop(0,mc('#8A6A5A','#FFF6C0',on));g.addColorStop(.45,mc('#7A4A34','#FFC02E',on));g.addColorStop(1,mc('#4A2A22','#FF7414',on));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();
  c.save();c.translate(x,y);c.rotate(roll);c.beginPath();c.arc(0,0,r,0,7);c.clip();c.globalAlpha=.5;for(let i=0;i<34;i++){const a=i*2.4,R=Math.sqrt(i/34)*r*.97;oval(c,Math.cos(a)*R,Math.sin(a)*R,r*.028,r*.024,mc('#3A201A','#F2741A',on));}c.globalAlpha=1;
  oval(c,0,-r*.93,r*.2,r*.1,'#4FA84E');c.restore();c.globalAlpha=.75;oval(c,x-r*.42,y-r*.48,r*.16,r*.09,'#FFFFFF',-.6);c.globalAlpha=1;
}
/** something glows under the quilt */
function bump(c:C2,t:number,x:number,y:number,r:number,k:number){if(k<=0)return;const b=1+.03*Math.sin(t*5);c.save();c.globalCompositeOperation='lighter';glow(c,x,y,r*4*b,'#FF7A14',.5*k);glow(c,x,y,r*1.5*b,'#FFC02E',.75*k);c.restore();
  c.save();c.strokeStyle='rgba(120,20,10,.4)';c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(x,y,r*1.12,Math.PI*1.1,Math.PI*1.9);c.stroke();c.strokeStyle='rgba(255,240,190,.75)';c.lineWidth=7;c.beginPath();c.arc(x,y,r*1.02,Math.PI*1.2,Math.PI*1.65);c.stroke();c.restore();}
const warm=(c:C2,x:number,y:number,r:number,a:number)=>{c.save();c.globalCompositeOperation='soft-light';glow(c,x,y,r,'#FFB040',a);c.restore();};

// ---------- 1: can one eat the sun?
function bite(c:C2,t:number){
  const near=1-seg(t,.28,.35)+seg(t,cue.bite,.3),op=cl(near),z=1.02+.05*seg(t,0,1.6)+.1*seg(t,cue.bite-.1,.4);
  c.save();cam(c,0,0,z);back2(c,t,.3-.1*t,-230);
  const s=3.35,hx=Math.sin(t*1.7)*5*(1-op),hy=-175+10*Math.sin(t*2.1)+op*16,g=hy+277*s,by=lerp(262,196,op)+Math.sin(t*2.6)*5,R=176;
  const u:V=[(R+4)/s,(by-g)/s];
  mithi(c,hx,hy,s,M(t,{L:[-u[0],u[1]+4],R:[u[0],u[1]+4],bendL:26,bendR:-26,look:[t>.6&&t<cue.bite?.15*Math.sin(t*3):0,op>.5?.9:.55],smile:.8,tilt:0}));
  if(op>.04){const mx=hx,my=hy+38*s+Math.sin(t*2.6)*2.5*s*.6+3,w=31*s*lerp(.55,1,op),h=25*s*op;c.save();c.beginPath();c.ellipse(mx,my,w,h,0,0,7);c.fillStyle='#6A1524';c.fill();c.clip();oval(c,mx,my+h*.72,w*.62,h*.5,COL.coral);c.fillStyle='#FFFFFF';for(const q of [-1,1]){c.beginPath();c.roundRect(mx+q*w*.21-w*.18,my-h-6,w*.36,h*.42+6,8);c.fill();}c.restore();}
  razai(c,t,395);
  ball(c,0,by,R,1,t*.25);for(const d of [-1,1])for(let i=0;i<4;i++)ln(c,[[d*(R+16),by+4+i*26-34],[d*(R-30+Math.abs(i-1.5)*5),by-2+i*25-34]],25,'#D79A6B');
  warm(c,0,by,760,.75);
  // Malai wants the ball too
  const m=back((t-.05)/.35),paw=Math.max(0,Math.sin((t-.7)*5.2))*(t>.7?1:0);malai(c,372,lerp(520,418,m),1.75,{t,pose:'peek',look:[-1,-.7],wide:1});
  if(paw>0){ln(c,[[300,410],[300-70*paw,400-70*paw]],36,'#FFFDF6');oval(c,300-74*paw,396-74*paw,25,23,'#FFFDF6');}
  c.restore();grade(c,t,'fire',.8);
  strip(c,'SURAJ KHA LOON?',0,-655,134,COL.yellow,COL.ink,-.025,cue.a1[1]-t-.35);
}
// ---------- 2: Dadi laughs, pushes the ball under the quilt
function laugh(c:C2,t:number){const T0=cue.a2[0]-.1,u=t-T0;c.save();cam(c,0,0,1+.05*u);back2(c,t,-.3+.1*u,-220);
  const j=Math.abs(Math.sin(t*11))*14*(1-seg(t,cue.duo-.35,.4));daadi(c,-10,-130-j,3.1,D(t,{L:[-66,-150],R:[60,-128-j*.5],smile:1.1,look:[.75,.35],tilt:.05*Math.sin(t*5)}));razai(c,t,390);warm(c,420,420,800,.8);c.save();c.globalCompositeOperation='lighter';glow(c,560,420,520,'#FF8A1F',.5);c.restore();c.restore();grade(c,t,'fire',.8);}
type Duo={ball?:[number,number,number,number,number],bump?:number,cat?:()=>void,dL?:V,dR?:V,mL?:V,mR?:V,dl?:V,ml?:V,dt?:number,mt?:number,ms?:number,dark?:number,p?:number,before?:()=>void};
function duo(c:C2,t:number,o:Duo){back2(c,t,o.p??0,-190);
  daadi(c,-205,-165,1.85,D(t,{L:o.dL??[-80,-120],R:o.dR??[84,-120],look:o.dl??[.7,.3],tilt:(o.dt??0)+.02*Math.sin(t*1.5),smile:1}));
  mithi(c,205,-10,1.8,M(t,{L:o.mL??[-60,-124],R:o.mR??[60,-124],look:o.ml??[-.6,.3],tilt:(o.mt??0)+.03*Math.sin(t*1.9),smile:o.ms??1}));
  o.before?.();if(o.ball)ball(c,...o.ball);razai(c,t,265);bump(c,t,10,385,86,o.bump??0);o.cat?.();warm(c,10,330,780,.7*Math.max(o.bump??0,o.ball?.[3]??0));}
function tuck(c:C2,t:number){const k=seg(t,cue.tuck,.55),lit=seg(t,cue.tuck+.35,.3),dv=cl((t-cue.dive)/.6);
  c.save();cam(c,lerp(0,10,dv*dv),lerp(0,385,dv*dv),1.02+.05*seg(t,cue.duo,1.4)+3*dv*dv*dv);
  const bx=lerp(88,10,k),by=lerp(172,395,k);
  duo(c,t,{ball:lit<1?[bx,by,86,1,k*2]:undefined,bump:lit,dR:[lerp(130,112,k),lerp(-150,-96,k)],mL:[lerp(-88,-60,k),lerp(-184,-124,k)],dl:[.8,.6],ml:[-.7,.6],ms:.9,p:.1*t-.4,cat:()=>malai(c,400,452,1.05,{t,pose:'sit',face:-1,look:[1,.3],wide:1})});
  c.restore();grade(c,t,'fire',.8);}

/** the quilt from above, over the whole picture */
function quilt(c:C2,t:number){razai(c,t,-1800);for(let j=0;j<20;j++)for(let i=-6;i<7;i++){const X=i*120+(j%2)*60,Y=-960+j*96+Math.sin(X*.011+1)*30;c.save();c.translate(X,Y);c.scale(1.5,1.5);for(let q=0;q<6;q++){c.rotate(1.047);oval(c,0,-17,8,14,j%2?'#FFB31F':'#FFF3DC');}oval(c,0,0,8,8,'#7A1020');c.restore();}}
/** Malai cannot take her eyes off the glow */
function stare(c:C2,t:number){const u=t-cue.stare,dv=cl((t-cue.dive)/.6),pk=Math.max(0,Math.sin(u*5.5-.6))*(u<1.35?1:0);c.save();cam(c,lerp(0,-150,dv*dv),lerp(0,190,dv*dv),1.02+.05*u+3*dv*dv*dv);c.save();c.scale(1.5,1.5);quilt(c,t);c.restore();bump(c,t,-150,190,210,1);
  malai(c,215,300,4.4,{t,pose:'peek',look:[-1,.35],wide:1});ln(c,[[60,330],[10-70*pk,290-90*pk]],86,'#FFFDF6');oval(c,4-72*pk,284-92*pk,62,54,'#FFFDF6');for(let i=0;i<3;i++)oval(c,-24-72*pk+i*27,258-92*pk-(i==1?8:0),9,12,'#F4B6B0');
  warm(c,-150,190,900,.9);c.restore();grade(c,t,'fire',.8);}

// ---------- 3: inside the quilt
const DAWN=['#4A3F96','#6B4BA6','#8A5BAE','#5563B8','#A565A6'],DAY=['#3F86D0','#57A3DE','#4A74C4','#6FB6E6','#5B8FD8'];
function label(c:C2,t:number){const u=cl((t-cue.b1[0]-.15)/.3),e=cl((cue.maa+.5-t)/.2);if(u<=0||e<=0)return;c.save();c.translate(-190,-655-(1-back(u))*300);c.rotate(-.035);c.globalAlpha=e;const w=300;piece(c,()=>c.roundRect(-w,-56,2*w,112,20),'#FFF3DC','none','',0,0,{k:.92,stitch:'#D6336C',w:5});c.fillStyle='#7A1E3E';c.font='800 62px Baloo';c.textAlign='center';c.textBaseline='middle';c.fillText('वाल्मीकि रामायण से',0,8);c.restore();}
/** hills at dawn. up 0..1 sunrise */
function land(c:C2,t:number,up:number,ox:number){c.save();c.translate(0,0);patchSky(c,DAWN,0,up);c.restore();
  if(up>0)sun(c,150+ox*.2,lerp(330,-190,up),175,t,{});
  c.save();c.translate(ox*.35,0);hill(c,190,70,.6,mc('#3E5FA0','#6FA8B8',up),'dots',mc('#5C7DBE','#A8D3D0',up));c.restore();
  c.save();c.translate(ox*.6,0);hill(c,300,60,2.4,mc('#2F6E78','#4FA67E',up),'checks',mc('#3F828A','#74C09A',up));for(const [x,y,s,k] of [[-470,330,1.05,0],[-300,300,.8,1],[60,318,.75,2],[330,300,.95,0],[500,330,1.1,1]] as number[][])tree(c,x,y,s,t,k);c.restore();}
const near=(c:C2,ox:number,up:number)=>{c.save();c.translate(ox,0);hill(c,470,36,4.2,mc('#7A4A8A','#C98A4A',up),'buti',mc('#9A66A8','#E8B06A',up));c.restore();};
function leafSeat(c:C2,x:number,y:number,s:number){c.save();c.translate(x,y);c.scale(s,s);piece(c,()=>{c.moveTo(-190,0);c.quadraticCurveTo(-60,-70,190,-26);c.quadraticCurveTo(80,64,-190,0);c.closePath();},'#4FA84E','none','',0,-6,{k:.84});c.restore();}
function hungry(c:C2,t:number){const u=t-cue.b1[0]+.2;c.save();cam(c,0,10,1.22-.05*u);land(c,t,.0,30-u*14);near(c,0,0);const rub=Math.sin(t*7)*16;leafSeat(c,0,470,2.1);
  hanu(c,0,455,2.35,{t,L:[-26+rub,-82],R:[26+rub,-70],look:[.2*Math.sin(t*1.4),-.2],smile:-.8,open:Math.max(0,Math.sin(t*3.1))*.5,tilt:.06*Math.sin(t*2)});
  // empty tummy: little thread spirals
  for(let i=0;i<3;i++){const k=(t*.8+i/3)%1;c.save();c.globalAlpha=Math.sin(k*Math.PI);c.translate((i%2?1:-1)*(175+k*60),240-k*120);c.rotate(t*2+i);c.strokeStyle='#FFF3DC';c.lineWidth=8;c.lineCap='round';c.setLineDash([13,11]);c.beginPath();for(let a=0;a<11;a+=.4)c.lineTo(Math.cos(a)*(4+a*3),Math.sin(a)*(4+a*3));c.stroke();c.restore();}
  c.restore();weave(c);label(c,t);}
function wide(c:C2,t:number){const up=eo((t-cue.rise)/1.5),u=t-cue.maa,big=seg(t,cue.b2[0]+.5,1.2);c.save();cam(c,lerp(-20,70,big),lerp(30,-10,big),1.03+.03*u+.12*big);land(c,t,up,20-u*10);
  if(up<.5)maa(c,lerp(-170,-300,cl(u/2.4)),lerp(395,350,cl(u/2.4)),lerp(1.12,.7,cl(u/2.4)),t);near(c,0,up);leafSeat(c,190,468,1.15);
  hanu(c,190,460,1.3,{t,L:up>.2?[-70,-150]:[-60,-60],R:up>.2?[74,-190]:[-20,-150],look:up>.2?[-.1,-1]:[-1,-.2],open:up*.9,smile:up>.2?1:0,tilt:up>.2?0:-.12,squash:1+.05*Math.sin(t*9)*up});
  c.restore();weave(c);label(c,t);}
function sees(c:C2,t:number){const u=t-cue.b3[0]+.12,f=cl((t-cue.fruit)/.3);c.save();cam(c,0,0,1+.05*u);patchSky(c,DAWN,0,1);for(let i=0;i<14;i++){c.save();c.rotate(i*.449+t*.12);c.globalAlpha=.16;c.fillStyle='#FFE27A';c.beginPath();c.moveTo(0,0);c.lineTo(-110,-1300);c.lineTo(110,-1300);c.fill();c.restore();}near(c,0,1);
  hanu(c,0,890,3.55,{t,L:[-74,-150],R:[74,-150],look:[0,-.5],open:.35+.5*f,mirror:1,tilt:.04*Math.sin(t*3)});
  // thought: the sun turns into a fruit
  for(const [x,y,r] of [[-150,-235,17],[-120,-290,26]])oval(c,x,y,r*back(u/.2),r*back(u/.2),'#FFF7EA');c.save();c.translate(0,-520);c.scale(back(u/.3),back(u/.3));piece(c,()=>{for(let i=0;i<=60;i++){const a=i/60*6.2832,R=1+.07*Math.abs(Math.sin(a*4));const X=Math.cos(a)*300*R,Y=Math.sin(a)*205*R;i?c.lineTo(X,Y):c.moveTo(X,Y);}c.closePath();},'#FFF7EA','none','',0,0,{k:.92,stitch:'#8FB3DA'});
  const sq=1+.18*Math.sin(f*Math.PI);c.scale(sq,1/sq);if(f<.5)sun(c,0,0,92,t,{len:.4});else fruit(c,0,22,112,cl((t-cue.fruit-.15)/.3),t);c.restore();
  c.restore();weave(c);}
function crouch(c:C2,t:number){const u=t-cue.b4[0]+.15,k=seg(t,cue.leap-.4,.35),go=cl((t-cue.leap)/(cue.sky-cue.leap+.05));c.save();cam(c,60,-20-go*go*500,1.2);land(c,t,1,10);near(c,0,1);leafSeat(c,120,468+(go>0?Math.sin(go*9)*14*(1-go):16*k),1.3);
  if(go>0)for(let i=0;i<5;i++)ln(c,[[60+i*32,430-go*go*900],[60+i*32,470]],7,'rgba(255,243,220,.7)');
  hanu(c,120,456-go*go*1500,1.6,{t,pose:go>0?'fly':'sit',L:go>0?[-50,-290]:[lerp(-60,-84,k),lerp(-130,-30,k)],R:go>0?[54,-300]:[lerp(60,84,k),lerp(-130,-30,k)],look:[0,-1],squash:go>0?1.12:1-.17*k,smile:1,open:.6*go});c.restore();weave(c);void u;}
/** flight */
const trail=(c:C2,x:number,y:number,t:number)=>{c.save();c.strokeStyle='#FFE27A';c.lineWidth=9;c.lineCap='round';c.setLineDash([26,18]);c.lineDashOffset=-t*300;c.beginPath();for(let i=0;i<=24;i++){const v=i/24;c.lineTo(x-v*v*260+Math.sin(v*7-t*4)*34*v,y+v*900);}c.stroke();c.restore();};
function fly(c:C2,t:number){const T0=cue.sky,off=(t-T0)*1050,u=t-T0;c.save();cam(c,0,0,1.12-.05*u,-.03+.02*u);patchSky(c,DAY,off,.5,true);
  for(let i=0;i<7;i++){const sp=.8+rnd(i,2)*.9,y=((rnd(i,1)*2400+off*sp)%2400)-1200;cloud(c,-460+rnd(i,3)*920,y,.8+sp*.5,'#FFFFFF');}
  const bx=lerp(-60,40,cl(u/2)),by=lerp(420,120,eo(u/.8));trail(c,bx-20,by+90,t);
  for(let i=0;i<3;i++){const y=lerp(-620,900,cl((u-.15-i*.22)/1.1));bird(c,[-330,340,-200][i],y,1.35,t+i,['#FF9A3D','#F06A9A','#FFE27A'][i]);}
  hanu(c,bx,by,2.0,{t,pose:'fly',rot:.24+.06*Math.sin(t*3),L:[-52,-286],R:[64,-318],look:[.1,-1],open:.7,smile:1});
  glow(c,300,-900,900,'#FFB03A',.6);c.restore();weave(c);}
function room1(c:C2,t:number){const u=t-cue.c1[0]+.15;c.save();cam(c,0,0,1.02+.05*u);back2(c,t,.2-.1*u,-230);mithi(c,70,-130,3.15,M(t,{L:[-52,-150],R:[52,-150],bendL:30,bendR:-30,look:[-.15,.5+.2*Math.sin(t*2)],smile:-.4,brow:2.3,tilt:.05*Math.sin(t*4)}));razai(c,t,275);
  for(const d of [-1,1])for(let i=0;i<4;i++)ln(c,[[70+d*(120+i*22),268],[70+d*(120+i*22),318]],24,'#D79A6B');bump(c,t,40,470,140,1);
  malai(c,lerp(-430,-330,cl(u/1.4)),372,1.7,{t,pose:'peek',look:[1,.8],wide:1});warm(c,40,440,860,.85);c.restore();grade(c,t,'fire',.8);}
function heat(c:C2,t:number,cx:number,cy:number,sh:number){for(let i=0;i<9;i++){const x0=-480+i*120,P:number[][]=[];for(let k=0;k<=26;k++){const y=-960+k*52+((t*260)%52);let x=x0+Math.sin(k*.9-t*6+i)*20;const dx=x-cx,g=io((y-cy+620)/430)*sh;x=cx+(dx>=0?1:-1)*Math.hypot(dx,300*g);if(y>cy+140+40*Math.sin(i*2))break;P.push([x,y]);}
    c.save();c.globalAlpha=.9;ln(c,P,17,i%2?'#FF7A1F':'#F2451F');c.strokeStyle='#FFE2A0';c.lineWidth=4;c.setLineDash([12,14]);c.stroke();c.restore();}}
function wind(c:C2,t:number){const T0=cue.c2[0]-.15,u=t-T0,b=seg(t,cue.blow-.2,.4),cl2=seg(t,cue.cool-.05,.35),inn=back(cl(u/.55));
  const hx=170+Math.sin(t*2)*8,hy=70+Math.sin(t*2.6)*12;
  c.save();cam(c,lerp(-10,14,cl2),lerp(0,-60,cl2),lerp(1.0+.03*u,1.42,cl2),0);patchSky(c,DAY,u*420,.95,true);glow(c,260,-980,1100,'#FF9A2A',.8);
  for(let i=0;i<4;i++){const y=((rnd(i,1)*2200+u*520)%2200)-1100;cloud(c,-420+rnd(i,3)*840,y,.9,'#FFFFFF');}
  heat(c,t,hx,hy-190,b);
  pawan(c,lerp(-700,-250,inn),lerp(500,120,inn)+Math.sin(t*1.8)*10,1.12,t,b);
  if(b>0){c.lineCap='round';for(let i=0;i<7;i++){const P:number[][]=[];for(let k=0;k<=20;k++){const v=k/20;P.push([lerp(-190,hx+60+i*46,v)+Math.sin(v*6-t*5+i)*16,lerp(185,hy-80-i*70,v)+Math.sin(v*Math.PI)*(110-i*36)]);}c.save();c.globalAlpha=.85*b;c.strokeStyle='#FFFFFF';c.lineWidth=9;c.setLineDash([34,22]);c.lineDashOffset=-t*420;c.beginPath();P.forEach((q,k)=>k?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.restore();}
    for(let i=0;i<20;i++){const v=(t*.55+rnd(i,1))%1,a=rnd(i,2);c.save();c.globalAlpha=b*Math.sin(v*Math.PI);snow(c,lerp(-170,hx+lerp(-190,300,a),v),lerp(180,hy-lerp(-90,520,a),v)+Math.sin(v*Math.PI)*60,14+rnd(i,3)*17,t*1.5+i);c.restore();}}
  trail(c,hx-10,hy+90,t);hanu(c,hx,hy,1.65,{t,pose:'fly',rot:.16+.05*Math.sin(t*3),L:[-60,-262],R:[60,-300],look:cl2>.5?[-.6,.2]:[.1,-1],open:cl2>.5?.5:.2,smile:1,shut:0});
  c.restore();weave(c);}
function room2(c:C2,t:number){const u=t-cue.c3[0]+.15;c.save();cam(c,0,0,1.02+.06*u);back2(c,t,-.2+.1*u,-240);daadi(c,-262,-200,2.55,D(t,{L:[-70,-120],R:[70,-150],look:[.85,.35],tilt:.09,smile:1}));mithi(c,222,-70,3.0,M(t,{L:[-34,-150],R:[34,-150],bendL:34,bendR:-34,look:[-.75,-.35],smile:.2,brow:1.7,tilt:-.07}));
  const wg=Math.sin(t*16)*7;malai(c,-60+wg,372,1.35,{t,pose:'peek',look:[.2,1],wide:1});razai(c,t,330);for(const d of [-1,1])oval(c,-60+d*56+wg,352,25,18,'#FFFDF6');bump(c,t,-20,490,110,1);warm(c,-20,450,860,.9);c.restore();grade(c,t,'fire',.8);}
// ---------- 4: the sun looks at the child
function meets(c:C2,t:number){const T0=cue.c4[0]-.3,u=t-T0,fd=cl((t-cue.fold)/1.1),ey=seg(t,cue.eyes,.45);c.save();cam(c,0,0,1.0+.035*u);patchSky(c,['#C2453A','#D9603A','#B23A56','#E07A3A','#A83A6A'],u*24,.75*fd);
  sun(c,0,-215+Math.sin(t*1.1)*5,lerp(330,350,seg(t,T0,1.5)),t,{pt:fd,order:true,face:ey,look:[0,lerp(.2,1,ey)],smile:seg(t,cue.fold,.8),spin:t*.05,len:.5});
  cloud(c,-400,500,1.2,'#FFE3D0','#FFC9A8');cloud(c,420,520,1.3,'#FFE3D0','#FFC9A8');
  const r=seg(t,T0+.7,.7);hanu(c,0,470+Math.sin(t*2)*6,1.18,{t,back:true,L:[lerp(-60,-50,r),lerp(-70,-170,r)],R:[lerp(60,64,r),lerp(-90,-316,r)],tilt:.05*Math.sin(t*1.7)});c.restore();weave(c);}
/** what the sun sees: only a child */
function child(c:C2,t:number){const u=t-cue.child;c.save();cam(c,0,0,1.02+.07*u);patchSky(c,DAY,-u*30,0);cloud(c,-400,-420,1.3);cloud(c,410,-250,1.15);cloud(c,-330,470,1.4);cloud(c,430,520,1.3);glow(c,0,-950,950,'#FFC860',.8);
  for(let i=0;i<9;i++){const X=-540+i*135,h=150+((i%2)?50:0)+Math.sin(t*8+i*2)*14;piece(c,()=>{c.moveTo(X-62,-1000);c.lineTo(X,-960+h);c.lineTo(X+62,-1000);c.closePath();},i%2?'#FF7A1F':'#F2451F','none','',X,-960,{k:.75,w:4});}
  const w=Math.sin(t*3)*8;hanu(c,0,450,3.0,{t,L:[-82,-150+w*.4],R:[92,-262+w],look:[0,-.75],smile:1.25,open:.12+.25*Math.max(0,Math.sin(t*4)),mirror:.9,tilt:.09+.03*Math.sin(t*2)});c.restore();weave(c);}
function cheek(c:C2,t:number){const u=t-cue.cheek;c.save();cam(c,40,30,1.02+.045*u);patchSky(c,['#F0906A','#F6A86A','#EE8088','#FFC078','#E8788E'],u*20,.3);
  sun(c,-255,-190,440,t,{pt:1,face:lerp(.8,.55,cl(u)),look:[1,.75],smile:1,spin:t*.05,len:.46});
  hanu(c,262,478+Math.sin(t*1.8)*5,2.0,{t,L:[-104,-176],R:[-70,-118],shut:1,smile:1.2,tilt:-.22+.02*Math.sin(t*1.8)});
  for(let i=0;i<9;i++){const k=(t*.3+i/9)%1;c.globalAlpha=Math.sin(k*Math.PI)*.9;const x=60+rnd(i,1)*420,y=360-k*900;c.save();c.translate(x+Math.sin(k*6+i)*30,y);c.rotate(k*3+i);for(let q=0;q<5;q++)oval(c,Math.cos(q*1.257)*13,Math.sin(q*1.257)*13,10,10,i%2?'#FFF3DC':'#FFD27A');oval(c,0,0,7,7,'#D6336C');c.restore();c.globalAlpha=1;}
  c.restore();weave(c);}
// ---------- 5: Malai jumps on the sun
function pounce(c:C2,t:number){const k=cl((t-cue.jump-.06)/(cue.land-cue.jump-.06)),a=t-cue.land,hit=a>0,on=hit?0:1,r=cl(a/.55),sh=hit?Math.sin(a*60)*14*Math.exp(-a*7):0,fk=hit&&a<.16&&(a*30|0)%2?1:0;
  const X=lerp(390,20,k),Y=lerp(440,365,k)-Math.sin(k*Math.PI)*250;const bx=lerp(10,-395,eo(r)),by=lerp(300,410,r)-Math.sin(r*Math.PI)*170;
  c.save();cam(c,0,0,1.08+sh*.003);c.translate(sh,sh*.5);
  duo(c,t,{bump:on,dl:hit?[.2,.5]:[.8,.3],ml:hit?[-.3,.7]:[-.7,-.2],ms:hit?-1:.9,mL:hit?[-96,-220]:[-60,-124],mR:hit?[96,-220]:[60,-124],dL:hit?[-104,-200]:[-80,-120],mt:hit?-.05:0,cat:()=>{if(hit)ball(c,bx,by,82,fk,r*-7);if(!hit){c.save();c.translate(X,Y);c.rotate(lerp(.5,-.45,k));malai(c,0,60,1.2,{t,pose:'walk',phase:1.4,face:-1,wide:1});c.restore();}else malai(c,20,452,1.25*(1+.1*Math.exp(-a*8)*Math.sin(a*30)),{t,pose:'sit',face:-1,wide:1,look:[.6,.3]});}});
  if(hit&&!fk){c.fillStyle='rgba(16,14,66,.70)';c.fillRect(-900,-1200,1800,2400);const s=1.25,ey=452-148*s,b=1;for(const d of [-1,1]){c.save();c.globalCompositeOperation='lighter';glow(c,20+d*22*s,ey,60,'#9BE85A',.5);c.restore();oval(c,20+d*22*s,ey,19,21*b,'#A6E85A');oval(c,20+d*22*s,ey,10,17*b,'#10122E');oval(c,20+d*22*s+4,ey-6,4,4,'#FFFFFF');}}
  c.restore();grade(c,t,hit?'night':'fire',.8);}
function sorry(c:C2,t:number){const u=t-cue.light,on=u<.07?1:u<.14?.2:1;c.save();cam(c,0,0,1.02+.06*u);quilt(c,t);
  malai(c,90,480,2.75*(1-.06*seg(t,cue.light+.25,.25)),{t,pose:'sit',face:-1,look:[.1,-.85],wide:.75});ball(c,-250,360,150,on,.3);warm(c,-250,340,820,.8*on);c.restore();grade(c,t,'fire',.8);}
function forgive(c:C2,t:number){const u=t-cue.soft,s=seg(t,cue.soft+.05,.4);c.save();cam(c,0,0,1.02+.06*u);back2(c,t,.1+.1*u,-230);mithi(c,10,-140,3.2,M(t,{L:[-66,lerp(-150,-118,s)],R:[60,lerp(-150,-112,s)],look:[-.25,.75],smile:lerp(-.4,1.1,s),tilt:lerp(0,-.09,s)}));razai(c,t,335);
  malai(c,-250,lerp(560,470,back(u/.4)),1.6,{t,pose:'peek',look:[.5,-.9],wide:.4});const pt=Math.sin(t*7)*10;ln(c,[[-190,250],[-236+pt,322]],62,'#D79A6B');oval(c,-244+pt,330,44,34,'#D79A6B');
  warm(c,-420,430,900,.85);c.save();c.globalCompositeOperation='lighter';glow(c,-560,430,560,'#FF8A1F',.45);c.restore();c.restore();grade(c,t,'fire',.8);}
function moved(c:C2,t:number){const u=t-cue.d2[0]+.15;c.save();cam(c,0,0,1.03+.05*u);back2(c,t,-.2+.1*u,-220);daadi(c,0,-130,3.15,D(t,{L:[-58,-122],R:[62,-122],look:[.6,.45],smile:1.15,tilt:.05}));razai(c,t,395);warm(c,300,430,900,.9);c.save();c.globalCompositeOperation='lighter';glow(c,520,470,560,'#FF8A1F',.45);c.restore();c.restore();grade(c,t,'fire',.8);}
function trio(c:C2,t:number){const u=t-cue.trio;c.save();cam(c,0,lerp(20,60,cl(u/2.4)),lerp(1.04,1.14,cl(u/2.4)));
  const lk=Math.max(0,Math.sin(t*6.5)),gg=Math.sin(t*15)*4*seg(t,cue.d2[1]-.1,.3);
  back2(c,t,.1*u,-190);daadi(c,-190,-165,1.85,D(t,{L:[-80,-120],R:[150,-196],bendR:-10,look:[.75,.4],tilt:.07,smile:1.15}));mithi(c,165,-15+gg,1.85,M(t,{L:[-30,-168],bendL:0,R:[46,-100],look:[-.6,.75],tilt:-.13+gg*.004,smile:1.2,talk:0}));
  razai(c,t,270);malai(c,40,455,1.42,{t,pose:'sit',face:-1,look:[1,.35],wide:.3});ball(c,-92,336,88,1,.4+lk*.06);
  if(lk>.08){const tx=lerp(26,-26,lk),ty=296-Math.sin(lk*Math.PI)*4-lk*10;ln(c,[[33,276],[lerp(33,tx,.5),291],[tx,ty]],27,'#E85A6E');ln(c,[[33,276],[lerp(33,tx,.5),290],[tx,ty]],20,'#F58A94');ln(c,[[31,280],[lerp(33,tx,.7),291]],3.5,'#D9485E');}
  // her own left arm lies in front, round the cat: sleeve at the shoulder, then the bare forearm
  c.strokeStyle='#D79A6B';c.lineWidth=37;c.lineCap='round';c.beginPath();c.moveTo(98,148);c.quadraticCurveTo(172,232,122,318);c.stroke();ln(c,[[98,148],[126,190]],54,'#C9202B');oval(c,116,322,27,25,'#D79A6B');
  warm(c,-60,320,860,.9);c.restore();grade(c,t,'fire',.8);}
/** the next picture opens in a sewn ring */
function open(c:C2,t:number,at:number,x:number,y:number,d:number,f:()=>void){const u=(t-at)/d;if(u<=0)return;const R=1500*io(u);c.save();if(u<1){c.beginPath();c.arc(x,y,R,0,7);c.clip();}f();c.restore();if(u<1){c.save();c.strokeStyle='#FFB31F';c.lineWidth=34;c.beginPath();c.arc(x,y,R,0,7);c.stroke();c.strokeStyle='#FFF3DC';c.lineWidth=9;c.setLineDash([28,20]);c.beginPath();c.arc(x,y,R,0,7);c.stroke();c.restore();}}
const S:[number,(c:C2,t:number)=>void,V?,number?][]=[
 [0,bite],[cue.a2[0]-.1,laugh],[cue.duo,tuck],[cue.stare,stare],[cue.b1[0]-.12,hungry,[-20,200],.4],[cue.maa,wide],[cue.b3[0]-.12,sees],[cue.b4[0]-.15,crouch],[cue.sky,fly],
 [cue.c1[0]-.15,room1],[cue.c2[0]-.15,wind,[40,470],.35],[cue.c3[0]-.15,room2],[cue.c4[0]-.3,meets,[-20,490],.45],[cue.child,child],[cue.fold-.12,meets],[cue.cheek,cheek],[cue.jump,pounce],[cue.light,sorry],[cue.soft,forgive],[cue.d2[0]-.15,moved],[cue.trio,trio]];
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);view.add(<Txt text={'.'} fontFamily={'Anton'} opacity={0}/>);
  view.add(<Draw fn={c=>{const t=time();let i=S.length-1;while(i>0&&t<S[i][0])i--;const [at,f,o,d]=S[i];
    if(o&&t<at+d!){S[i-1][1](c,t);open(c,t,at,o[0],o[1],d!,()=>f(c,t));}else f(c,t);
  }}/>);
  const caps=captions(view,CAP,cue,END,545,'Baloo');
  yield* all(time(END,END,linear),caps());
});
