import {makeScene2D,Txt} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {dadi,girl,panja,SAREES,MITHI,Girl,Old,ln,SKIN} from './people';
import {dadaji,zzz,gilPeeth,gilahri,katori,pt} from './family';
import {verandah,munder,chhat,boondein,tapak,grade,glow} from './sets';
import {V,KGIL,CREAM,MAJ,NEEL2,SONA,GERU,INK,HARA,oval,ov,sh,kapda,kinara,samandar,shila,pul,parvat,vaanarK,ram,ramSir,tej,hatheli,tinUngli,ret,retFarsh,sankh,limb} from './kalam';
type C2=CanvasRenderingContext2D;
const cue=C as any,END=cue.end as number;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const env=(t:number)=>{const i=t*25,k=Math.floor(i),e=cue.env;return cl(lerp(e[k]??0,e[k+1]??0,i-k)*1.05);};
const talk=(who:string,t:number)=>{for(const [a,b,w] of cue.talk)if(w===who&&t>=a&&t<=b)return env(t);return 0;};
const CAP:Cap[]=[
 ['a1',0,'दादी!'],['a1',.28,'*गिलहरी* की पीठ पर'],['a1',.67,'किसकी *उँगलियाँ?*'],
 ['a2',0,'लोक कथा में कहते हैं'],['a2',.46,'*समंदर* पर एक *पुल*'],['a2',.74,'बन रहा था'],
 ['b1',0,'बड़े-बड़े *वानर*'],['b1',.39,'*पहाड़* जैसे पत्थर'],['b1',.76,'ला रहे थे'],
 ['b2',0,'और एक *नन्ही गिलहरी*'],['b2',.41,'*रेत* में लोटती'],['b2',.71,'और पुल पर *झाड़* देती'],
 ['b3',0,'बस?'],['b3',.4,'*इतनी सी* रेत?'],
 ['b4',0,'वानर भी'],['b4',.26,'यही बोलकर'],['b4',.58,'*हँस पड़े!*'],
 ['c1',0,'पर *राम* ने'],['c1',.4,'उसे *हथेली* पर'],['c1',.68,'उठा लिया'],
 ['c2',0,'फिर?'],['c2',.5,'क्या बोले?'],
 ['c3',0,'बोले'],['c3',.35,'मदद कोई'],['c3',.62,'*छोटी नहीं* होती'],
 ['c4',0,'और *प्यार से*'],['c4',.21,'पीठ पर *उँगलियाँ* फेरीं'],['c4',.62,'बस,'],['c4',.79,'*निशान* रह गए!'],
 ['d1',0,'दादाजी,'],['d1',.5,'*हिलना मत!*'],
];
const cam=(c:C2,x:number,y:number,z:number,r=0)=>{c.rotate(r);c.scale(z,z);c.translate(-x,-y);};
const M=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,talk:talk('mithi',t),...MITHI.barish,...o});
const D=(t:number,o:Partial<Old>&{L:V,R:V}):Old=>({t,talk:talk('dadi',t),look2:SAREES.barish,...o});
const mithi=(c:C2,hx:number,hy:number,s:number,o:Girl)=>girl(c,hx,hy+277*s,s,o);
const daadi=(c:C2,hx:number,hy:number,s:number,o:Old)=>dadi(c,hx,hy+338*s,s,o);
/** Dadaji nods to one side: where the top of his bald head really is */
const sirX=(hx:number,s:number)=>hx+31*s,sirY=(hy:number,s:number)=>hy-60*s;
const rain=(c:C2,t:number,a=.5)=>{boondein(c,t,a);grade(c,t,'rain',.5);};
const DJ={kurta:'#E9E2F2',muffler:'#2F8F6B'};
/** Dadaji with his head at hx,hy; the drop falls on the top of it. A hit makes him twitch, no more */
function dadaJ(c:C2,hx:number,hy:number,s:number,t:number,o:any={}){const h=cue.tups.find((q:number)=>t>=q&&t<q+.4),j=h===undefined?0:Math.sin((t-h)*40)*Math.exp(-(t-h)*9);dadaji(c,hx+j*7*s,hy+340*s+Math.abs(j)*7*s,s,{t,sleep:1,...DJ,...o});}
function strip(c:C2,s:string,x:number,y:number,z:number,rot:number){c.save();c.translate(x,y);c.rotate(rot);c.font=`${z}px Anton`;const w=c.measureText(s).width/2+36;c.fillStyle=COL.yellow;c.fillRect(-w,-z*.68,w*2,z*1.36);c.textAlign='center';c.textBaseline='middle';c.fillStyle=COL.ink;c.fillText(s,0,z*.05);c.restore();}
// ---------- the verandah
/** her real back, as large as the painted one: PX,PY,PS are shared, so the cut from cloth to rain does not move her */
const PX=20,PY=-20,PS=1.0;
function asli(c:C2,t:number,o:{sh?:number,chamak?:number,look?:V,tilt?:number}={}){const q=o.sh??0;c.save();c.save();c.scale(1.25,1.25);verandah(c,t,.2);c.restore();chhat(c,t,-370);c.fillStyle='rgba(30,50,70,.22)';c.fillRect(-560,-980,1120,1960);munder(c,t,440);c.save();c.translate(PX,PY);c.rotate(Math.sin(t*46)*.055*q);c.translate(-PX,-PY);gilPeeth(c,PX+Math.sin(t*52)*12*q,PY,PS,{t,look:o.look??[.15,0],wet:1,chamak:o.chamak??0,tilt:(o.tilt??.08)+Math.sin(t*40)*.12*q});c.restore();c.restore();}
function drops(c:C2,v:number,seed=0){if(v<0||v>.9)return;for(let i=0;i<54;i++){const a=rnd(i,seed)*6.283,r=(150+rnd(i,seed+1)*260)+v*(700+rnd(i,seed+2)*1100),R=(6+rnd(i,seed+3)*12)*(1+v*2.4);oval(c,PX+Math.cos(a)*r,PY+Math.sin(a)*r*1.1+v*v*300,R,R*1.25,'rgba(214,240,252,.85)');oval(c,PX+Math.cos(a)*r-R*.3,PY+Math.sin(a)*r*1.1+v*v*300-R*.4,R*.25,R*.35,'#FFFFFF');}}
function cover(c:C2,t:number){const v=t-cue.shake,q=v>0?Math.exp(-v*2.6)*cl(v*20)*cl((1.0-v)*4):0;c.save();cam(c,0,0,1.0+.035*t);asli(c,t,{sh:q,look:[lerp(.1,.35,io((t-1.1)/.3)),.05]});drops(c,v,1);drops(c,v-.22,5);c.restore();rain(c,t,.45);}
function teen(c:C2,t:number){const u=t-cue.teen,a=back((u-.12)/.3);c.save();cam(c,0,0,1.03+.05*u);c.save();c.scale(1.2,1.2);verandah(c,t,.1);c.restore();chhat(c,t,350);
  mithi(c,-215,-130,2.7,M(t,{L:[-60,-120],R:[96,-104],bendR:0,look:[lerp(.3,1,io((u-.1)/.2)),.15],smile:.5,brow:1.6,tilt:.05}));
  const wy=lerp(640,70,a),el:V=[50,350];ln(c,[[-215+36*2.7,-130+87*2.7],el],90,MITHI.barish.frock!);panja(c,120,wy,1.28,3,el[0],el[1],MITHI.barish.frock!,MITHI.barish.trim!,.05+.03*Math.sin(t*5));munder(c,t,430);gilPeeth(c,345,236,.44,{t,wet:.8,look:[.2,0]});
  if(u>.42)for(const k of [0,1,2]){const e=io((u-.42-k*.13)/.2),X=120+(-39+k*26+(k-1)*13)*1.28+(9+k*3),Y=wy-[196,210,198][k]*1.28,q=pt(k-1,.02);if(e>0){glow(c,X,Y,52,'#FFD21F',.8*e);const bx=345+q[0]*.44,by=236+q[1]*.44+26;c.strokeStyle=COL.yellow;c.lineWidth=8;c.lineCap='round';c.setLineDash([2,16]);c.beginPath();for(let i=0;i<=20*e;i++){const v=i/20,z=1-v;c.lineTo(z*z*X+2*z*v*(X+bx)/2+v*v*bx,z*z*(Y-14)+2*z*v*(Y-190+k*34)+v*v*by);}c.stroke();c.setLineDash([]);}}
  c.restore();rain(c,t,.35);}
function katha(c:C2,t:number){const u=t-cue.a2[0]+.12;c.save();cam(c,20,-20,1.0+.05*u);c.save();c.scale(1.1,1.1);verandah(c,t,.3-.15*u);c.restore();chhat(c,t,60);dadaJ(c,330,0,1.35,t);zzz(c,420,-150,1.1,t);tapak(c,t,sirX(330,1.35),-800,sirY(0,1.35),cue.tups,14);
  daadi(c,-150,-90,2.55,D(t,{L:[-60,-150],R:[104,-232],bendR:-30,look:[.12,.05],smile:1.3,tilt:.04*Math.sin(t*2.6)}));munder(c,t,430);c.restore();rain(c,t,.4);}
function itni(c:C2,t:number){const u=t-cue.b3[0]+.12,b=io((t-cue.b3[0]-.45)/.4),F=MITHI.barish.frock!,hy=lerp(620,20,b),el:V=[lerp(150,215,b),lerp(470,372,b)];c.save();cam(c,0,0,1.04+.05*u);c.save();c.scale(1.2,1.2);verandah(c,t,-.2);c.restore();chhat(c,t,380);mithi(c,-60,-120,3.2,M(t,{L:[-70,-120],R:[74,-118],bendR:0,look:[lerp(.2,.85,b),lerp(0,.45,b)],smile:-.2,brow:1.7,tilt:lerp(-.04,.09,b)}));
  ln(c,[[298,hy+90],[270,hy+230]],78,SKIN);ln(c,[[-60+38*3.2,-120+89*3.2],el],100,F);ln(c,[el,[268,hy+235]],100,F);{const dx=268-el[0],dy=hy+235-el[1],d=Math.hypot(dx,dy)||1;ln(c,[[268-dy/d*46,hy+222+dx/d*46],[268+dy/d*46,hy+222-dx/d*46]],22,MITHI.barish.trim!);}
  c.save();c.translate(275,hy);c.scale(1.35,1.35);oval(c,22,66,62,58,SKIN);for(let i=0;i<3;i++){ln(c,[[-14+i*6,46+i*26],[-46+i*4,62+i*26],[-20,80+i*22]],27,SKIN);ln(c,[[-44,75+i*26],[-18,76+i*26]],3,'#C6875A');}ln(c,[[36,30],[24,-36],[-22,-54]],27,SKIN);ln(c,[[-6,40],[-46,14],[-40,-6]],27,SKIN);oval(c,-33,-30,9,8,SONA);glow(c,-33,-30,70,'#FFD21F',.75);c.restore();munder(c,t,430);c.restore();rain(c,t,.35);}
function phir(c:C2,t:number){const u=t-cue.c2[0]+.14;c.save();cam(c,0,0,1.02+.08*u);c.save();c.scale(1.2,1.2);verandah(c,t,.2);c.restore();chhat(c,t,-380);mithi(c,0,-70,3.7,M(t,{L:[-30,-196],R:[30,-196],bendL:30,bendR:-30,look:[-.3,-.25],smile:.7,brow:1.5,tilt:-.05}));munder(c,t,450);for(const d of [-1,1]){oval(c,d*64,215,58,46,SKIN);for(let i=0;i<3;i++)ln(c,[[d*(40+i*24),196],[d*(40+i*24),222]],4,'#C6875A');}c.restore();rain(c,t,.25);}
/** drop, and he does not even wake */
function tup(c:C2,t:number){const u=t-(cue.tup2-.52);c.save();cam(c,40,-20,1.0+.04*u);c.save();c.scale(1.1,1.1);verandah(c,t,.1);c.restore();chhat(c,t,-330);dadaJ(c,215,-90,2.1,t);zzz(c,330,-300,1.5,t);tapak(c,t,sirX(215,2.1),-820,sirY(-90,2.1),cue.tups,18);mithi(c,-270,40,1.9,M(t,{L:[-50,-130],R:[50,-130],look:[lerp(.2,.9,io((t-cue.tup2)/.2)),-.35],smile:.4,brow:1.4,tilt:.06}));munder(c,t,430);katori(c,-60,424,1.25);c.restore();rain(c,t,.4);}
function soch(c:C2,t:number){const u=t-cue.soch,b=io((u-.3)/.14),e=u>.5;c.save();cam(c,0,0,1.04+.07*u);c.save();c.scale(1.2,1.2);verandah(c,t,-.1);c.restore();chhat(c,t,360);mithi(c,-70,-90,3.2,M(t,{L:[-70,-120],R:[70,-120],look:[lerp(.9,.7,b),lerp(-.5,.9,b)],smile:e?1.6:.2,brow:e?.4:1.5,tilt:lerp(-.05,.07,b)}));munder(c,t,430);katori(c,280,426,2.0);if(e){glow(c,280,360,230,'#FFE27A',.6*io((u-.5)/.15));for(let i=0;i<7;i++){const a=-2.7+i*.38,r=165+eo((u-.5)/.2)*36;ln(c,[[280+Math.cos(a)*r,370+Math.sin(a)*r],[280+Math.cos(a)*(r+46),370+Math.sin(a)*(r+46)]],11,COL.yellow);}}c.restore();rain(c,t,.3);}
/** she puts it on his head and backs away; ting; he wakes */
function sir(c:C2,t:number){const u=t-cue.chupke,s=2.3,hx=150,hy=40,aw=io((t-cue.jaaga)/.2),tx=lerp(sirX(hx,s),hx,aw),top=lerp(sirY(hy,s),hy-76*s,aw),put=io((t-cue.rakha+.25)/.25),up=t>cue.jaaga,tip=io((t-cue.chhalka)/.2),bk=io((t-cue.rakha-.15)/.45),walk=t<cue.d1[0]?Math.abs(Math.sin(u*11))*12:0;
  const T=t-cue.ting,j=T>0&&T<.35?Math.sin(T*50)*Math.exp(-T*10)*.05:0;c.save();cam(c,lerp(-40,30,io(u/2.2)),lerp(0,-30,io(u/2)),(up?1.12:1.02)+.03*u);c.save();c.scale(1.1,1.1);verandah(c,t,.1);c.restore();chhat(c,t,-330);
  const X=lerp(lerp(-470,-250,io(u/.7)),-330,bk),Y=-120-walk-lerp(0,50,put*(1-bk)),ms=2.0;
  dadaji(c,hx,hy+340*s,s,{t,sleep:up?0:1,...DJ,look:up?[0,t<cue.chhalka?-1:.1]:[0,0]});if(!up)zzz(c,350,-150,1.4,t);
  const bx=lerp(X+150,tx,put),by=lerp(Y+290,top+10,put)-Math.sin(put*3.14)*70;
  const hold=t<cue.rakha+.12;const R:V=hold?[(bx-84-X)/ms,(by-34-Y)/ms-277]:[88,-236];
  mithi(c,X,Y,ms,M(t,{L:hold?[-60,-140]:[-88,-236],R,bendR:-8,look:[.75,up?-.1:.1],smile:up?-.1:1.4,brow:up?1.9:.7,tilt:hold?.06:-.05}));
  katori(c,bx+tip*96,by+tip*30,1.55,j+tip*1.25,T>0?.7:0);if(hold){for(let i=0;i<3;i++)oval(c,bx-84+i*17,by-52+i*20,17,13,SKIN,.5);}tapak(c,t,sirX(hx,s),-860,top-66,cue.tups,18);
  if(tip>0){const v=t-cue.chhalka-.08;if(v>0)for(let i=0;i<30;i++){const q=(v*1.7+i*.033)%1,xx=hx+70+Math.sin(i*2.4)*22-60*q;oval(c,xx+(i%2?-130*q:0),top-20+q*330,9,17,'rgba(206,238,252,.95)');}for(const d of [-1,1])for(let i=0;i<4;i++){const q=(t*1.5+i*.27)%1;oval(c,hx+d*(66+i*20),hy+90+q*150,8,14,'#DDF4FF');}}
  munder(c,t,430);c.restore();rain(c,t,.4);}
function sab(c:C2,t:number){const u=t-cue.hansi;c.save();cam(c,0,0,1.02+.05*u);c.save();c.scale(1.1,1.1);verandah(c,t,-.1);c.restore();chhat(c,t,70);const h=Math.sin(t*15)*6;dadaji(c,335,30+340*1.55,1.55,{t,sleep:0,...DJ,look:[-.9,.1]});for(let i=0;i<8;i++){const q=(t*1.4+i*.13)%1;oval(c,300+(i-3.5)*24,60+q*170,6,11,'#DDF4FF');}katori(c,455,424,1.3,.9);
  daadi(c,-230,-110+h,2.15,D(t,{L:[-60,-150],R:[10,-190],look:[.5,0],laugh:true,talk:0,tilt:.07*Math.sin(t*13)}));mithi(c,55,90,1.75,M(t,{L:[-18,-206],R:[18,-206],bendL:20,bendR:-20,look:[-.4,-.4],laugh:true,smile:1.5,tilt:-.08+.03*Math.sin(t*14)}));munder(c,t,430);c.restore();rain(c,t,.4);}
function wapas(c:C2,t:number){const u=t-cue.wapas,a=back(u/.24);c.save();cam(c,0,0,1.0);c.save();c.scale(1.25,1.25);verandah(c,t,.2);c.restore();chhat(c,t,-370);c.fillStyle='rgba(30,50,70,.22)';c.fillRect(-560,-980,1120,1960);munder(c,t,440);gilPeeth(c,PX,PY+lerp(1100,0,a),PS,{t,look:[lerp(-.5,.15,io((u-.2)/.15)),0],wet:1,band:u>.42&&u<.55?1:0,tilt:.08});c.restore();rain(c,t,.45);}
// ---------- the painted cloth
/** the bridge runs from the right edge out to sea; it ends at x1 */
function samundar(c:C2,t:number,horizon:number,x1:number,s=1){samandar(c,t,horizon,2,.55);pul(c,-1500,x1,horizon+70,s);samandar(c,t+5,horizon+250*s,9,1);}
/** cloth falls over the verandah */
function parda(c:C2,t:number){const u=t-cue.cloth,f=eo(u/.42);if(f<1)katha(c,t);c.save();const Y=lerp(-2050,0,f);c.translate(0,Y);c.beginPath();c.moveTo(-620,-1200);c.lineTo(620,-1200);for(let i=0;i<=20;i++){const X=620-i*62;c.lineTo(X,1010+Math.sin(i*1.3+u*16)*42*(1-f));}c.closePath();c.clip();c.save();cam(c,lerp(-60,-10,io(u/2.6)),lerp(0,-70,io((u-.5)/2)),1.08+.30*io((u-.5)/2.1));kapda(c,t,[230,-430]);samundar(c,t,40,110+Math.sin(t)*0,.95);
  // far vaanars at work, and she is already there, if you look
  for(let i=0;i<3;i++){const X=-560+((u*120+i*210)%640);vaanarK(c,X,70,.42,{t:t+i,walk:t*7+i*2,L:[-90,-470],R:[90,-470],fur:[GERU,'#C46A3A','#B98A52'][i],vastr:[MAJ,NEEL2,HARA][i],look:[1,0]});parvat(c,X,70-468*.42,.5,i,Math.sin(t*7+i)*.05);}
  gilahri(c,-90+u*55,112,.62,{t,pose:'run',phase:t*20,g:KGIL,ret:.6});c.restore();c.restore();kinara(c,t,f>.98?1:cl((f-.6)*3));if(f<1){c.save();c.translate(0,Y);c.strokeStyle=INK;c.lineWidth=16;c.beginPath();for(let i=0;i<=20;i++){const X=620-i*62;c.lineTo(X,1010+Math.sin(i*1.3+u*16)*42*(1-f));}c.stroke();c.restore();}}
const kampan=(t:number,f=7)=>Math.exp(-((t*f/6.283*2)%1)*5)*Math.sin(t*70)*7;
/** they march past us, mountains on their shoulders; a small somebody runs between their feet */
function march(c:C2,t:number){const u=t-cue.b1[0]+.12;c.save();cam(c,0,lerp(60,-60,io(u/2.4)),1.0+.02*u);c.translate(0,kampan(t));kapda(c,t,[-300,-560]);samandar(c,t,150,3,.6);retFarsh(c,t,330);for(let i=0;i<3;i++)sankh(c,-400+i*380,430+(i%2)*110,.8);
  const V3:[number,number,number,string,string][]=[[-620,430,1.12,'#B98A52',NEEL2],[-140,470,1.3,GERU,MAJ],[-1150,500,1.35,'#C46A3A',HARA]];V3.forEach(([x,y,s,f,v],i)=>{const X=x+u*(300+i*30),ph=t*7+i*1.7;vaanarK(c,X,y,s,{t:t+i,walk:ph,L:[-104,-470],R:[104,-470],fur:f,vastr:v,look:[.7,.1],brow:-.5,smile:.2,lean:.05,tilt:.05});parvat(c,X+26*s,y-464*s+Math.abs(Math.sin(ph))*-8,s*1.12,i,.05+Math.sin(ph)*.04);});
  gilahri(c,-420+u*330,500,.8,{t,pose:'run',phase:t*24,g:KGIL,ret:.5});c.restore();kinara(c,t);}
function gira(c:C2,t:number){const u=t-cue.gira,h=.32,v=u-h;c.save();cam(c,0,0,1.02+.03*u);if(v>0)c.translate(Math.sin(t*66)*13*Math.exp(-v*5),Math.sin(t*81)*13*Math.exp(-v*5));kapda(c,t,[270,-560]);samandar(c,t,120,2,.8);
  parvat(c,-20,v<0?lerp(-760,300,cl(u/h)**2):lerp(300,390,eo(v/.4))+Math.sin(v*7)*8,2.1,1,v<0?-.2+.3*u:.0);
  if(v>0){const a=eo(v/.34),d=cl(1-(v-.34)/.7);for(const k of [-3,3,-2,2,-1,1]){const H=(620-Math.abs(k)*120)*a*(.3+.7*d),x=k*105,tx=k*(150+40*a),f=Math.sign(k),y=330-H;sh(c,k%2?'#3F7CA6':'#8FB9C4',()=>{c.moveTo(x-62,350);c.bezierCurveTo(x-50,350-H*.5,tx-f*40-30,y+60,tx-f*10,y);c.bezierCurveTo(tx+f*40,y-46,tx+f*106,y-20,tx+f*98,y+40);c.bezierCurveTo(tx+f*92,y+76,tx+f*50,y+70,tx+f*54,y+42);c.bezierCurveTo(tx+f*20,y+60,x+66,350-H*.4,x+66,350);c.closePath();},8);c.strokeStyle=CREAM;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(x,330);c.bezierCurveTo(x+4,330-H*.45,tx-f*20,y+70,tx+f*8,y+30);c.stroke();}for(let i=0;i<26;i++){const q=rnd(i,1)*3.14,r=(300+rnd(i,3)*560)*a;ov(c,Math.cos(q)*r,250-Math.sin(q)*r+v*v*500,10+rnd(i,4)*10,13+rnd(i,4)*12,CREAM,0,4);}}
  samandar(c,t+3,300,9,1);c.restore();kinara(c,t);}
/** down between two huge feet: somebody tiny */
function dive(c:C2,t:number){const u=t-cue.dive,q=io(u/1.15);c.save();cam(c,lerp(0,30,q),lerp(-260,430,q),lerp(.95,3.1,q));kapda(c,t,[-260,-560]);samandar(c,t,160,3,.6);retFarsh(c,t,330);for(const [x,f,v] of [[-330,'#C46A3A',NEEL2],[360,GERU,MAJ]] as [number,string,string][])vaanarK(c,x,520,1.75,{t,L:[-104,-470],R:[104,-470],fur:f,vastr:v,look:[.3,-.3],smile:.2,legs:[[-66,-14],[66,-14]]});for(const x of [-330,360])parvat(c,x,520-464*1.75,1.9,x>0?1:0);sankh(c,-60,560,.45);sankh(c,130,600,.4);
  gilahri(c,20,530,.82,{t,pose:'sit',g:KGIL,look:[.3,-.6],face:1});c.restore();kinara(c,t);}
function loti(c:C2,t:number){const u=t-cue.loti,d=cue.daud-cue.loti,q=u/d,x=lerp(-420,330,io(q));c.save();cam(c,x*.35,0,1.05);kapda(c,t,[280,-540]);samandar(c,t,-60,4,.6);retFarsh(c,t,190);sankh(c,-330,330,1.4);sankh(c,400,470,1.2);const r=Math.min(1,q*1.5);
  c.fillStyle='rgba(120,60,20,.25)';c.beginPath();c.ellipse(x,398,190,26,0,0,7);c.fill();gilahri(c,x,400-Math.abs(Math.sin(u*9))*40,3.0,{t,pose:'roll',phase:u*9,g:KGIL,ret:r});for(let k=0;k<5;k++){const a=cue.loti+k*.22;ret(c,lerp(-420,330,io((a-cue.loti)/d)),390,t-a,26,560,1100,12,-3.0,-.4,k*9);}c.restore();kinara(c,t);}
function daud(c:C2,t:number){const u=t-cue.daud,x=-330+u*620;c.save();cam(c,x*.75,-20,1.08);kapda(c,t,[330,-500]);samandar(c,t,60,3,.7);pul(c,-1500,1000,300,1.5);samandar(c,t+4,560,5,1);gilahri(c,x,306,2.5,{t,pose:'run',phase:t*24,g:KGIL,ret:1,rot:Math.sin(t*12)*.03});for(let i=0;i<30;i++){const v=(t*1.9+i*.0337)%1;oval(c,x-150-v*420+Math.sin(i*3)*30,170+(i*37%110)+v*v*110,10*(1-v)+3,9*(1-v)+3,i%3?SONA:'#FFE88A');}c.restore();kinara(c,t);}
function jhaad(c:C2,t:number){const u=t-cue.jhaad,q=cl(u*8)*Math.exp(-Math.max(0,u-.55)*4);c.save();cam(c,0,0,1.04+.06*u);kapda(c,t,[-280,-560]);samandar(c,t,20,3,.7);shila(c,-330,470,660,430,1,0,10);shila(c,340,480,640,420,3,0,10);samandar(c,t+4,660,4,1);gilahri(c,-20+Math.sin(t*60)*16*q,268,3.1,{t,pose:'sit',g:KGIL,ret:cl(1-u*.9),look:[.2,0],rot:Math.sin(t*58)*.09*q});
  for(let k=0;k<6;k++)ret(c,20,60,u-k*.1,34,900,900,13+k,-3.5,.4,k*7);c.restore();for(let i=0;i<34;i++){const a=rnd(i,1)*6.28,v=u-rnd(i,2)*.4;if(v<=0||v>1)continue;const r=120+v*1100;oval(c,Math.cos(a)*r,-40+Math.sin(a)*r,8+v*26,7+v*22,i%3?'rgba(255,197,49,.9)':'rgba(255,240,170,.9)');}kinara(c,t);}
function hanse(c:C2,t:number){const u=t-cue.b4[0]+.12,j=(k:number)=>Math.abs(Math.sin(t*10+k))*24;c.save();cam(c,0,0,1.02+.07*u);kapda(c,t,null);samandar(c,t,330,5,.8);const o=(k:number)=>.55+.45*Math.abs(Math.sin(t*10+k));
  vaanarK(c,-320,760-j(2),1.7,{t,L:[-40,-210],R:[30,-190],fur:'#B98A52',vastr:NEEL2,open:o(2),hans:true,tilt:-.14+.05*Math.sin(t*10)});vaanarK(c,350,790-j(4),1.72,{t,L:[-150,-250],R:[60,-200],fur:'#C46A3A',vastr:HARA,open:o(4),hans:true,tilt:.16+.05*Math.sin(t*11)});vaanarK(c,10,1010-j(0),2.15,{t,L:[-52,-216],R:[56,-206],open:o(0),hans:true,tilt:.07*Math.sin(t*10)});c.restore();kinara(c,t);}
/** the joker steps on a loose stone. It rocks. */
function dagmag(c:C2,t:number){const u=t-cue.dagmag,a=Math.sin(u*13)*.17*cl(u*4)*(1+u*.4);c.save();cam(c,0,0,1.0+.05*u);kapda(c,t,[-300,-600]);samandar(c,t,60,3,.7);pul(c,-1500,-190,330,1.25);pul(c,185,1500,330,1.25);
  c.save();c.translate(0,450);c.rotate(a);shila(c,0,-30,400,190,0,0,10);vaanarK(c,0,-108,1.36,{t,L:[-196-Math.sin(u*21)*30,-330+Math.cos(u*21)*96],R:[196+Math.sin(u*21)*30,-330-Math.cos(u*21)*96],open:.75,brow:-1,wide:1,look:[Math.sin(u*9)*.5,.6],lean:-a*1.4,tilt:a*1.4,legs:[[-70,-14],[66-20*Math.sin(u*13),-30-26*Math.max(0,Math.sin(u*13))]]});c.restore();
  for(const d of [-1,1])for(let i=0;i<3;i++){c.strokeStyle=INK;c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(d*215,450,46+i*28,d>0?-.7:Math.PI-.5,d>0?.5:Math.PI+.7);c.stroke();}samandar(c,t+4,560,5,1);c.restore();kinara(c,t);}
/** inside the gap: her sand runs in under the stone */
function daraar(c:C2,t:number){const u=t-cue.daraar,f=io((u-.08)/.6),a=Math.sin(u*15)*.05*(1-f);c.save();cam(c,0,0,1.02+.05*u);kapda(c,t,null);c.fillStyle='#5B3420';c.fillRect(-700,-200,1400,1300);sh(c,SONA,()=>{const y=lerp(640,-30,f);c.moveTo(-420,1000);c.lineTo(-420,y+110);c.quadraticCurveTo(-90,y+40,0,y-40);c.quadraticCurveTo(90,y+40,420,y+110);c.lineTo(420,1000);c.closePath();},f>0?7:0);for(let i=0;i<120;i++){const y=lerp(640,-30,f)+30+rnd(i,2)*560;if(f>.02)oval(c,-190+rnd(i,1)*380,y+50,8,7,i%3?'#D98E32':'#FFF0B0');}shila(c,-560,330,900,1150,3,0,12);shila(c,580,340,900,1150,1,0,12);
  c.save();c.translate(0,-60);c.rotate(a);shila(c,0,-230,1120,400,0,0,12);c.restore();
  if(f<.98)for(const d of [-1,1])for(let i=0;i<34;i++){const v=(u*2.3+i*.0294)%1;oval(c,d*(560-v*420)+Math.sin(i*2.1)*12,-40+Math.sin(i)*14+(v>.72?(v-.72)*(v-.72)*5200:0),11,10,i%3?SONA:'#FFE88A');}
  if(f>.9){c.save();c.globalAlpha=io((u-.62)/.12);for(let i=0;i<10;i++){const q=i*.628;ln(c,[[Math.cos(q)*250,150+Math.sin(q)*250],[Math.cos(q)*320,150+Math.sin(q)*320]],13,'#FFF6D0');}c.restore();}c.restore();kinara(c,t);}
/** still. He looks down, she looks up */
function thama(c:C2,t:number){const u=t-cue.thama,q=io((u-.12)/.3);c.save();cam(c,0,60,1.05+.05*u);kapda(c,t,[-300,-600]);samandar(c,t,60,3,.7);pul(c,-1500,-190,330,1.25);pul(c,185,1500,330,1.25);shila(c,0,420,400,190,0,0,10);sh(c,SONA,()=>{c.moveTo(-205,470);c.quadraticCurveTo(-200,350,-186,350);c.lineTo(-176,470);c.closePath();},4);sh(c,SONA,()=>{c.moveTo(205,470);c.quadraticCurveTo(200,350,186,350);c.lineTo(176,470);c.closePath();},4);
  vaanarK(c,-70,336,1.42,{t,L:[-112,-214],R:[lerp(150,112,q),lerp(-330,-214,q)],brow:.6,wide:.8*(1-q*.5),look:[lerp(0,.9,q),lerp(0,1,q)],tilt:.16*q,open:.22*(1-q),smile:.1,legs:[[-70,-14],[66,-14]]});gilahri(c,215,332,1.35,{t,pose:'sit',face:-1,g:KGIL,ret:.25,look:[.3,-1],rot:.06});samandar(c,t+4,560,5,1);c.restore();kinara(c,t);}
const HX=60;
/** the hand */
function haath(c:C2,t:number){const u=t-cue.haath,d=cue.ram-cue.haath,dn=eo(u/.7),up=io((u-1.0)/(d-1.0)),y=lerp(lerp(-1000,330,dn),90,up),st=io((u-.62)/.34);c.save();cam(c,0,lerp(30,-10,up),1.04+.03*u);kapda(c,t,[-240,-480]);glow(c,40,y-80,620,'#FFF0B0',.7*dn);samandar(c,t*.5,600,4,.7);shila(c,-450,610,560,330,1,0,10);shila(c,110,630,580,330,3,0,10);shila(c,640,620,500,330,5,0,10);
  hatheli(c,HX,y,1.35,HX+900,y-520);const gx=lerp(-360,HX+20,st),gy=lerp(452,y+52,st)-Math.sin(st*3.14)*150;gilahri(c,gx,gy,1.95,{t,pose:st>0&&st<1?'run':'sit',phase:u*14,g:KGIL,ret:lerp(.8,.25,up),look:[.5,-.7]});
  if(up>0)for(let i=0;i<46;i++){const v=(u*1.1+i*.0217)%1;oval(c,HX-150+((i*71)%330),y+170+v*v*620,8*(1-v*.5),10*(1-v*.5),i%3?SONA:'#FFF0B0');}c.restore();kinara(c,t);}
/** whose hand it is */
function ramji(c:C2,t:number){const u=t-cue.ram;c.save();cam(c,lerp(-50,-20,io(u/2)),lerp(-60,-130,io(u/2)),1.12+.05*u);kapda(c,t*.7,null);samandar(c,t*.5,250,3,.5);retFarsh(c,t,420);const H:V=[-236,-470];ram(c,60,560,1.28,{t,H,look:[-.8,.35],lid:.12});gilahri(c,60+(H[0]-8)*1.28,560+(H[1]-14)*1.28,.95,{t,pose:'sit',face:1,g:KGIL,ret:.2,look:[.5,-.7]});c.restore();kinara(c,t);}
/** face to face, and behind them the heads go down */
function boleRam(c:C2,t:number){const u=t-cue.c3[0]+.14,b=io((t-cue.c3[0]-1.5)/.6);c.save();cam(c,0,0,1.02+.03*u);kapda(c,t*.6,null);for(const [x,f,v,k] of [[-330,'#B98A52',NEEL2,0],[470,'#C46A3A',HARA,2]] as [number,string,string,number][])vaanarK(c,x,700-(x<0?230:0)+b*70,1.2,{t:t+k,L:[-12,-262],R:[14,-262],fur:f,vastr:v,look:[x<0?.6:-.6,lerp(-.4,.8,b)],band:b>.6,brow:.6,smile:.4,tilt:(x<0?1:-1)*.16*b});
  tej(c,130,-250,360,t);sh(c,'#5C8FB8',()=>{c.moveTo(-190,1500);c.lineTo(-190,900);c.quadraticCurveTo(-180,250,20,190);c.lineTo(250,190);c.quadraticCurveTo(470,250,480,900);c.lineTo(480,1500);c.closePath();},9);sh(c,'#E9B23C',()=>{c.moveTo(-190,1500);c.lineTo(-190,900);c.bezierCurveTo(-176,420,-120,300,-40,226);c.bezierCurveTo(60,440,300,420,330,214);c.bezierCurveTo(470,320,476,600,480,900);c.lineTo(480,1500);c.closePath();},9);c.save();c.clip();for(let i=0;i<64;i++)ov(c,-180+(i%8)*92+((i/8|0)%2)*46,420+(i/8|0)*90,9,9,MAJ,0,0);c.restore();c.strokeStyle=MAJ;c.lineWidth=24;c.beginPath();c.moveTo(-40,226);c.bezierCurveTo(60,440,300,420,330,214);c.stroke();for(let i=-4;i<5;i++)ov(c,130+i*30,250+(16-i*i)*5,14,14,i%2?SONA:CREAM,0,4);ramSir(c,130,-230,2.55,{t,look:[-.45,.5],lid:.16,smile:1.15,tilt:-.05});
  limb(c,[[-96,330],[-300,520],[-440,700]],118,'#5C8FB8',8);ov(c,-232,462,24,68,SONA,.85,6);c.save();c.translate(-200,250);c.scale(-1,1);hatheli(c,0,0,.8,262,760);c.restore();gilahri(c,-205,286,1.75,{t,pose:'sit',face:1,g:KGIL,ret:.12,look:[.7,-.6]});c.restore();kinara(c,t);}
/** the ones who laughed */
function jhuke(c:C2,t:number){const u=t-cue.jhuke,b=(k:number)=>io((u-.15-k*.28)/.4);c.save();cam(c,0,0,1.02+.05*u);kapda(c,t*.6,null);samandar(c,t*.5,330,5,.5);const W=(x:number,y:number,s:number,f:string,v:string,k:number)=>vaanarK(c,x,y+b(k)*60,s,{t:t+k,L:[-13,-250],R:[13,-250],fur:f,vastr:v,look:[0,lerp(-.7,.9,b(k))],band:b(k)>.75,brow:.7,smile:.35,tilt:(k===1?-.13:.13)*b(k)});
  W(-320,760,1.7,'#B98A52',NEEL2,1);W(350,790,1.72,'#C46A3A',HARA,2);W(10,1010,2.15,GERU,MAJ,0);c.restore();kinara(c,t);}
/** three fingers, three lines */
function phere(c:C2,t:number){const p=io((t-cue.phere)/(cue.bas-cue.phere-.1)),out=io((t-cue.bas)/.35),fresh=1-.75*io((t-cue.bas)/.7);const zi=io((t-cue.phere+.2)/.7)*(1-io((t-cue.bas+.35)/.6)),fy=PY+pt(0,Math.max(.02,p))[1];c.save();cam(c,40*zi,lerp(0,fy-170,zi),1+.55*zi);kapda(c,t*.5,null);tej(c,PX,PY-60,470,t);sh(c,'#EBBE62',()=>{c.moveTo(-900,1200);c.lineTo(-900,430);c.quadraticCurveTo(0,380,900,430);c.lineTo(900,1200);c.closePath();},8);
  gilPeeth(c,PX,PY,PS,{t,g:KGIL,dhari:[p,p,p],chamak:p>0?fresh:0,band:t<cue.bas+.35?1:0,look:[.15,0],tilt:.08+.05*Math.sin(t*2),ret:.12*(1-p)});
  if(out<1){const q=Math.max(.02,p),y=PY+pt(0,q)[1]*PS+lerp(-560,0,io((t-cue.c4[0]+.12)/.62))-out*1500;tinUngli(c,PX,[PX,y],1.0,k=>pt(k,q)[0]*PS);}
  c.restore();kinara(c,t);}
function real(c:C2,t:number){const u=t-cue.asli;c.save();cam(c,0,0,1);asli(c,t,{chamak:.8*Math.exp(-u*1.6),look:[.15,0]});c.restore();if(u<.16){c.globalAlpha=1-u/.16;c.fillStyle='#FFF6D8';c.fillRect(-560,-980,1120,1960);c.globalAlpha=1;}rain(c,t,.45*cl(u*3));}
const pre=.12;
const S:[number,(c:C2,t:number)=>void][]=[[0,cover],[cue.teen,teen],[cue.a2[0]-pre,katha],[cue.cloth,parda],[cue.b1[0]-pre,march],[cue.gira,gira],[cue.dive,dive],[cue.loti,loti],[cue.daud,daud],[cue.jhaad,jhaad],[cue.b3[0]-pre,itni],[cue.b4[0]-pre,hanse],[cue.dagmag,dagmag],[cue.daraar,daraar],[cue.thama,thama],[cue.haath,haath],[cue.ram,ramji],[cue.c2[0]-pre,phir],[cue.c3[0]-pre,boleRam],[cue.jhuke,jhuke],[cue.c4[0]-pre,phere],[cue.asli,real],[cue.tup2-.52,tup],[cue.soch,soch],[cue.chupke,sir],[cue.hansi,sab],[cue.wapas,wapas]];
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);view.add(<Txt text={'.'} fontFamily={'Anton'} opacity={0}/>);
  view.add(<Draw fn={c=>{const t=time();let i=S.length-1;while(i>0&&t<S[i][0])i--;c.save();S[i][1](c,t);c.restore();if(t<cue.teen)strip(c,'KISKI UNGLIYAN?',0,-660,132,-.03);}}/>);
  const caps=captions(view,CAP,cue,END,545,'Baloo');
  yield* all(time(END,END,linear),caps());
});
