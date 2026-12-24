import {makeScene2D,Txt} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {dadi,girl,SAREES,MITHI,Girl,Old,ln,SKIN,HAIR} from './people';
import {dadaji,vaanar,vaanarArm,kele,zzz} from './family';
import {station,kambal,grade} from './sets';
import {V,step,oval,line,dbl,limb,heart,jamun,flower,fish,river,sun,sky,tree,magar,magarHead,magarTop,bandar,lotus,border,cloudBox,SEAT,INK,PAPER,RED,YEL,PINK,PURP,GREEN,BLUE} from './mithila';
type C2=CanvasRenderingContext2D;
const cue=C as any,END=cue.end as number;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const seg=(t:number,a:number,d:number)=>io((t-a)/d);
const env=(t:number)=>{const i=t*25,k=Math.floor(i),e=cue.env;return cl(lerp(e[k]??0,e[k+1]??0,i-k)*1.05);};
const talk=(who:string,t:number)=>{for(const [a,b,w] of cue.talk)if(w===who&&t>=a&&t<=b)return env(t);return 0;};
const CAP:Cap[]=[
 ['a1',0,'बीच नदी'],['a1',.32,'*मगर की पीठ* पर!'],['a1',.72,'*बचोगे कैसे?*'],
 ['a2',0,'मैं तो *कूद जाऊँगी!*'],
 ['a3',.36,'पानी में?'],['a3',.66,'*मगर के साथ?*'],
 ['b1',0,'एक बंदर'],['b1',.25,'ऐसे ही *फँसा!*'],['b1',.45,'रोज़ अपने'],['b1',.6,'*दोस्त मगर* को'],['b1',.8,'*जामुन* खिलाता था'],
 ['b2',0,'एक दिन मगर बोला'],['b2',.38,'*चलो*'],['b2',.57,'आज खाना *मेरे घर!*'],
 ['c1',0,'बीच नदी में बोला'],['c1',.37,'मेरी *पत्नी* को'],['c1',.65,'तेरा *दिल खाना है!*'],
 ['c2',0,'*दिल?*'],['c2',.35,'पर वो तो *दोस्त* था!'],
 ['d1',0,'बंदर बोला'],['d1',.2,'*पहले बताते!*'],['d1',.55,'दिल तो मैं'],['d1',.72,'*पेड़ पर* भूल आया!'],
 ['d2',.18,'दिल भी कोई'],['d2',.6,'*भूलता है?*'],
 ['d3',0,'मगर *मान गया!*'],['d3',.33,'*वापस* मुड़ा'],['d3',.53,'और बंदर'],['d3',.71,'सीधा *पेड़ पर!*'],
 ['e1',0,'ऊपर से बोला'],['e1',.32,'दिल तो *यहीं था*'],['e1',.67,'तूने *दोस्त खो दिया*'],
 ['f1',0,'*केले?*'],['f1',.33,'वो तो हम *घर भूल आए!*'],
];
function strip(c:C2,s:string,x:number,y:number,z:number,rot:number,end=9){if(end<=0)return;c.save();c.translate(x,y);c.rotate(rot);const k=io(end/.15);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width/2+36;c.fillStyle=COL.yellow;c.fillRect(-w,-z*.68,w*2,z*1.36);c.textAlign='center';c.textBaseline='middle';c.fillStyle=COL.ink;c.fillText(s,0,z*.05);c.restore();}
const cam=(c:C2,x:number,y:number,z:number,r=0)=>{c.rotate(r);c.scale(z,z);c.translate(-x,-y);};
const M=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,talk:talk('mithi',t),...MITHI.safar,...o});
const D=(t:number,o:Partial<Old>&{L:V,R:V}):Old=>({t,talk:talk('dadi',t),look2:SAREES.safar,...o});
const mithi=(c:C2,hx:number,hy:number,s:number,o:Girl)=>girl(c,hx,hy+277*s,s,o);
const daadi=(c:C2,hx:number,hy:number,s:number,o:Old)=>dadi(c,hx,hy+338*s,s,o);
const day=(c:C2,t:number)=>grade(c,t,'day',.7);
const KURTA='#D9E2EC';
/** Dadaji asleep, face at hx,hy, snoring with his mouth wide open, both arms round the bananas; pull: how far the bunch is being tugged (units) */
function soyaDada(c:C2,hx:number,hy:number,s:number,t:number,pull:V=[0,0],n=4){const y=hy+340*s,tt=t;dadaji(c,hx,y,s,{t:tt,sleep:1,kurta:KURTA,muffler:'#C9503A',L:[-70,-150],R:[70,-150]});
  const br=Math.sin(tt*1.1)*7;c.save();c.translate(hx,y);c.scale(s,s);c.save();c.translate(0,-262);c.rotate(.22+Math.sin(tt*1.1)*.03);c.translate(0,262);const o=.5+.5*Math.sin(t*5.2),Y=-340+br+12;oval(c,3,Y+61,21+4*o,9+18*o,'#6A1524');oval(c,3,Y+66+12*o,13,4+7*o,COL.coral);c.fillStyle='#FFFFFF';c.beginPath();c.moveTo(0,Y+30);c.quadraticCurveTo(26,Y+22-o*5,60,Y+42-o*8);c.quadraticCurveTo(28,Y+55,0,Y+44);c.quadraticCurveTo(-28,Y+55,-60,Y+42-o*8);c.quadraticCurveTo(-26,Y+22-o*5,0,Y+30);c.fill();c.restore();
  kele(c,pull[0],-232+pull[1],1.18,-.12+pull[0]*.006,n);
  for(const d of [-1,1]){const h:V=[d*-38+pull[0]*.5,-128+d*14+pull[1]*.4];ln(c,[[d*96,-168],[d*70,-108],[h[0]+d*24,h[1]]],36,d<0?'#C9D4E0':'#D0DAE5');oval(c,h[0],h[1],20,17,SKIN);for(let i=0;i<3;i++)oval(c,h[0]-d*13,h[1]-10+i*10,10,6,SKIN);}
  c.restore();}
const sill=-138; // window sill

// ---------- the painting
const papr=(c:C2,t:number)=>border(c,step(t));
function ride(c:C2,t:number,o:{dark?:number,mg?:any,bn?:any,s?:number,x?:number,y?:number,fishes?:number,sun?:boolean,flow?:number}){const k=step(t),s=o.s??1,x=o.x??0,y=(o.y??150)+Math.sin(k*3)*7,r=Math.sin(k*2.1)*.02,dk=o.dark??0;sky(c,k,dk*.8);if(o.sun!==false)sun(c,300,-440,86,k,dk);river(c,k,-10,dk,o.flow??1);
  if(o.fishes){for(let i=0;i<4;i++){const u=((k*.22+i*.25)%1),X=-640+u*1280;fish(c,X,lerp(70,20,Math.sin(u*Math.PI*3)*.5+.5),.62,k,[RED,YEL,PINK,PURP][i]);}}
  magar(c,x,y,s,{t:k,rot:r,...o.mg});const q:V=[SEAT[0]*Math.cos(r)-SEAT[1]*Math.sin(r),SEAT[0]*Math.sin(r)+SEAT[1]*Math.cos(r)];const f=o.mg?.face??1;if(o.bn)bandar(c,x+q[0]*s*f,y+q[1]*s,s*(o.bn.s??1),{t:k,tilt:r,...o.bn});
  river(c,k,y+62*s,dk,o.flow??1);}
function cover(c:C2,t:number){const k=step(t),u=t,j=.62+.38*Math.sin(k*4.4);c.save();cam(c,0,0,1.02+.05*u);ride(c,t,{s:1.17,x:lerp(-92,-72,u/1.4),y:215,flow:3,mg:{open:j,look:[-.9,-.5],brow:.9},bn:{s:1.45,look:[.9,.55],brow:-1,smile:-.8,open:.5+.3*Math.sin(k*9),wide:1,sweat:k*.9,L:[-88,-236+Math.sin(k*14)*10],R:[88,-236-Math.sin(k*14)*10]}});
  fish(c,-250,560,1.2,k,YEL);fish(c,240,690,1.3,k,RED,-1);c.restore();papr(c,t);}
function rollEye(c:C2,t:number){const k=step(t),u=t-cue.roll,e=back((u-.25)/.35);c.save();cam(c,0,0,1.0+.05*u);sky(c,k,.15);river(c,k,-160,.15,3);c.save();c.translate(-150,230);c.rotate(-.06);c.scale(2.25,2.25);
  magar(c,-150,0,1,{t:k,look:[lerp(.8,-1,e),lerp(.1,-.75,e)],brow:lerp(0,1.1,e),open:.12+.1*Math.sin(k*6),noLegs:true});c.restore();bandar(c,-300,-60+Math.sin(k*20)*4,1.5,{t:k,look:[.9,.6],brow:-1,smile:-.7,wide:1,sweat:k,L:[-20,-150],R:[20,-150],tilt:-.08,legs:false});river(c,k,420,.15,3);c.restore();papr(c,t);}
function gulp(c:C2,t:number){const k=step(t),u=t-cue.gulp;c.save();cam(c,0,0,1.02+.08*u);sky(c,k,.1);river(c,k,60,.1,3);magar(c,60,420,2.2,{t:k,noLegs:true,open:.3});bandar(c,-60,370+Math.sin(k*16)*5,2.75,{t:k,look:[0,.05],brow:-1.1,smile:-.9,wide:1,open:u>.35&&u<.75?.7:0,sweat:k*1.2,L:[-34,-168],R:[34,-168]});river(c,k,400,.1,3);c.restore();papr(c,t);}
const label=(c:C2,t:number)=>{const u=(t-cue.b1[0]-.05)/.25,e=cl((cue.cheeks-t)/.15);if(u<=0||e<=0)return;c.save();c.translate(0,-700-(1-back(u))*300);c.globalAlpha=e;dbl(c,()=>c.roundRect(-255,-58,510,116,40),YEL,13);for(const d of [-1,1])flower(c,d*212,0,26,RED,PAPER,7);c.fillStyle=INK;c.font='800 64px Baloo';c.textAlign='center';c.textBaseline='middle';c.fillText('पंचतंत्र से',0,8);c.restore();};
/** the bank: tree on the left, monkey on a low branch, crocodile in the water */
function bank(c:C2,t:number){const k=step(t),u=t-cue.b1[0]+.1,per=.62,ph=(u%per)/per;c.save();cam(c,lerp(-30,30,u/2.6),0,1.02+.05*u);sky(c,k);sun(c,330,-520,84,k);river(c,k,190,0,1);
  dbl(c,()=>{c.moveTo(-800,260);c.quadraticCurveTo(-350,170,-90,330);c.quadraticCurveTo(-120,480,-300,1200);c.lineTo(-800,1200);c.closePath();},'#D98A3E',13,()=>{for(let i=0;i<60;i++){oval(c,-800+rnd(i,1)*760,240+rnd(i,2)*600,9,5,i%2?INK:YEL);}});tree(c,-370,300,1.02,k);
  const H:V=[-40,-140],Mx=150,My=175,op=ph>.72||ph<.12?1:.35;limb(c,[-330,-90],[20,-60],-10,34,'#A5592B',7);
  bandar(c,-90,-70,1.3,{t:k,look:[.8,.5],smile:1.4,brow:.2,R:[84+(ph<.3?30:-20),ph<.3?-150:-220],L:[-60,-40],open:.4*talk('dadi',k)});
  magar(c,420,300,1.15,{t:k,face:-1,rot:.14,open:op,happy:false,look:[.6,-.9],brow:-.5,juice:1});
  for(let i=0;i<2;i++){const q=(ph+i*.5)%1;if(q>.92)continue;const X=lerp(H[0]+60,Mx-10,q),Y=lerp(H[1]-160,My-20,q)-Math.sin(q*Math.PI)*170;jamun(c,X,Y,1.9,q*7);}
  river(c,k,365,0,1);lotus(c,250,560,1.1,k);fish(c,-40,640,1,k,PINK);c.restore();papr(c,t);label(c,t);}
function catches(c:C2,t:number){const k=step(t),u=t-cue.catch_,n=Math.floor(u/.5),ph=(u%.5)/.5;c.save();cam(c,0,0,1.02+.05*u);sky(c,k,0,.13);river(c,k,250,0,1);tree(c,-620,560,1.5,k);
  c.save();c.translate(270,330);c.scale(-2.1,2.1);c.rotate(-.5);magarHead(c,{t:k,open:ph<.72?1:.1,look:[.7,-.6],brow:-.6,juice:1,puff:n*.25});c.restore();
  const q=ph/.78;if(q<1){const X=lerp(-560,-90,q),Y=lerp(-560,60,q)-Math.sin(q*Math.PI)*120;for(let i=1;i<4;i++){c.globalAlpha=.25;oval(c,X-i*34,Y-i*22,20-i*4,24-i*4,PURP);}c.globalAlpha=1;jamun(c,X,Y,3,q*6);}
  else for(let i=0;i<8;i++){const a=i*.785;line(c,[[-90+Math.cos(a)*60,60+Math.sin(a)*60],[-90+Math.cos(a)*110,60+Math.sin(a)*110]],10,PURP);}
  river(c,k,420,0,1);c.restore();papr(c,t);label(c,t);}
function cheeks(c:C2,t:number){const k=step(t),u=t-cue.cheeks,m=Math.sin(k*15);c.save();cam(c,0,0,1.02+.08*u);sky(c,k,0,.13);river(c,k,240,0,1);c.save();c.translate(-300,190);c.scale(2.35,2.35+m*.06);magarHead(c,{t:k,open:0,happy:true,brow:-.7,puff:1+.14*m,juice:1});c.restore();bandar(c,250,-150,1.25,{t:k,happy:true,smile:1.5,open:.6,L:[-86,-230+m*14],R:[86,-230-m*14],legs:false});
  for(let i=0;i<5;i++){const v=(k*.7+i*.2)%1;c.save();c.globalAlpha=1-v;heart(c,-330+i*60+Math.sin(v*6)*20,-260-v*300,20,k,0);c.restore();}river(c,k,350,0,1);c.restore();papr(c,t);}
function invite(c:C2,t:number){const k=step(t),u=t-cue.b2[0]+.12,g=back((u-.75)/.3);c.save();cam(c,0,0,1.02+.05*u);sky(c,k,0,.13);sun(c,-330,-560,80,k);river(c,k,250,0,1);c.save();c.translate(330,250);c.rotate(Math.sin(k*3)*.03);c.scale(-2.15,2.15);magarHead(c,{t:k,open:.1+.45*talk('dadi',k),look:[.8,-.3],brow:lerp(-.6,.9,g),lid:.4*g});c.restore();
  if(g>.2){const X=-170,Y=170;c.save();c.translate(X,Y);c.rotate(k*2);const r=56*g;c.fillStyle='#FFFFFF';c.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.25:r;c.lineTo(Math.cos(i*.785)*q,Math.sin(i*.785)*q);}c.fill();c.restore();}river(c,k,400,0,1);c.restore();papr(c,t);}
function hop(c:C2,t:number){const k=step(t),u=t-cue.hop,h=cl((u-.12)/.5),e=eo(h),far=t>cue.off,v=far?(t-cue.off):0;c.save();cam(c,lerp(0,250,io(v/1.6)),0,1.04+.03*u);sky(c,k);sun(c,330,-520,84,k);river(c,k,150,0,1);const mx=150+v*150,my=330+Math.sin(k*4)*6;
  dbl(c,()=>{c.moveTo(-1000,240);c.quadraticCurveTo(-450,150,-230,330);c.quadraticCurveTo(-260,480,-400,1200);c.lineTo(-1000,1200);c.closePath();},'#D98A3E',13,()=>{for(let i=0;i<70;i++)oval(c,-1000+rnd(i,1)*800,220+rnd(i,2)*600,9,5,i%2?INK:YEL);});tree(c,-480,280,1.02,k);
  magar(c,mx,my+(h>=1?Math.exp(-(u-.62)*5)*26:0),1.02,{t:k,look:[-.7,-.6],brow:far?1:.2,open:.08+(far?.18:0),lid:.25});const S:V=[mx+SEAT[0]*1.02,my+SEAT[1]*1.02];const X=lerp(-300,S[0],h),Y=lerp(140,S[1],h)-Math.sin(h*Math.PI)*330;
  bandar(c,X,Y,1.2,{t:k,happy:h>=1&&!far,smile:1.5,open:.5,look:far?[-.8,-.2]:[.7,.2],tilt:h<1?Math.sin(h*6.28)*.35:0,L:far?[-92,-226+Math.sin(k*13)*26]:[-88,h<1?-240:-60],R:h<1?[88,-240]:[56,-46]});river(c,k,395,0,1);lotus(c,-120+v*-40,600,1,k);fish(c,220,660,1.05,k,YEL);c.restore();papr(c,t);}
function darkens(c:C2,t:number){const u=t-cue.c1[0]+.12,dk=seg(u,.3,1.1);c.save();cam(c,0,40,lerp(1.0,1.16,io(u/1.8)));ride(c,t,{s:1.12,x:-30,y:190,dark:dk*.9,mg:{look:[lerp(.8,-.9,seg(u,.8,.4)),-.4],brow:dk,open:.1,lid:.3*dk},bn:{s:1.12,look:[-.7+1.4*seg(u,.7,.3),.2],smile:lerp(1.2,-.4,dk),brow:-dk,L:[-60,-40],R:[60,-40]}});const k=step(t);
  for(let i=0;i<6;i++){const f=seg(u,.75,.8);const a=-.3+i*1.1;fish(c,-250+i*100+Math.cos(a)*700*f,480+(i%3)*90+Math.sin(a)*500*f+200*f,.85,k,[RED,YEL,PINK][i%3],i%2?1:-1);}c.restore();papr(c,t);}
function wife(c:C2,t:number){const k=step(t),u=t-cue.wife+.05;c.save();cam(c,0,0,1.02+.04*u);sky(c,k,.85);river(c,k,120,.9,1);c.save();c.translate(-260,340);c.scale(1.95,1.95);magarHead(c,{t:k,open:.08+.4*talk('dadi',k),look:[-.7,-.8],brow:1.1,lid:.3});c.restore();for(const [x,y,r] of [[-70,60,20],[-20,0,30]])dbl(c,()=>c.arc(x,y,r*back(u/.2),0,7),'#FFF8E6',8);
  cloudBox(c,70,-390,390,310,back((u-.05)/.3),()=>{c.save();c.translate(-215,45);c.scale(1.35,1.35);magarHead(c,{t:k,lady:true,open:.25+.2*Math.sin(k*8),look:[.3,.9],brow:-.4});c.restore();dbl(c,()=>c.ellipse(90,208,170,38,0,0,7),'#C9D2DA',10);oval(c,90,206,120,21,'#EEF3F6');});
  const p=seg(t,cue.dil-.45,.35);if(p>0){c.save();c.setLineDash([22,16]);c.strokeStyle=RED;c.lineWidth=9;c.beginPath();c.save();c.translate(160,-205);c.scale(p,p);c.moveTo(0,56);c.bezierCurveTo(-90,0,-52,-70,0,-26);c.bezierCurveTo(52,-70,90,0,0,56);c.restore();c.stroke();c.restore();}
  river(c,k,470,.9,1);c.restore();papr(c,t);}
function pounding(c:C2,t:number){const k=step(t),u=t-cue.dil,b=Math.max(0,Math.sin(t*9));c.save();cam(c,0,0,1.02+.03*b+.06*u);sky(c,k,.9);river(c,k,160,.95,1);magar(c,120,520,2.6,{t:k,noLegs:true});bandar(c,0,430,3.0,{t:k,heart:1,look:[.3,.9],brow:-1.1,smile:-1,open:.55,wide:1,sweat:k,L:[-112,-190],R:[112,-190]});c.restore();papr(c,t);}
function idea(c:C2,t:number){const k=step(t),u=t-cue.d1[0]+.12,h=back((t-cue.hole)/.35),on=t>cue.hole;c.save();cam(c,0,0,1.02+.05*u);sky(c,k,.45);river(c,k,160,.5,1);magar(c,120,520,2.6,{t:k,noLegs:true});
  if(on)for(let i=0;i<14;i++){c.save();c.translate(0,220);c.rotate(i*.449+k*.3);c.globalAlpha=.5;c.fillStyle=YEL;c.beginPath();c.moveTo(0,0);c.lineTo(-26,-1300);c.lineTo(26,-1300);c.fill();c.restore();}
  bandar(c,0,430,3.0,{t:k,hole:on?h*1.25:0,look:on?[.75,.1]:[Math.sin(k*3)*.9,-.6],brow:on?-.5:-.4,smile:on?1.3:.1,open:on?.75*talk('dadi',k):0,sweat:on?0:k,tilt:on?.08:0,L:on?[-86,-98+Math.sin(k*8)*5]:[-26,-84],R:on?[86,-98-Math.sin(k*8)*5]:[26,-84]});c.restore();papr(c,t);}
function onTree(c:C2,t:number){const k=step(t),u=t-cue.ped,z=io(u/1.5);c.save();cam(c,lerp(0,10,z),lerp(0,-330,z),lerp(.98,1.9,z));sky(c,k,0);sun(c,360,-640,70,k);river(c,k,330,0,1);tree(c,0,430,1.02,k,.7);const X=6+Math.sin(k*2.4)*10,Y=-250;line(c,[[0,-330],[X,Y-40]],9);heart(c,X,Y,56*back(u/.3),k,1);for(const d of [-1,1]){c.save();c.translate(X,Y-44);c.rotate(d*.9);oval(c,0,-20,12,24,INK);oval(c,0,-20,8,19,'#A9CF4E');c.restore();}river(c,k,480,0,1);c.restore();papr(c,t);}
function agrees(c:C2,t:number){const k=step(t),u=t-cue.d3[0]+.12,n=Math.sin(k*11)*.09;c.save();cam(c,0,0,1.02+.05*u);sky(c,k,.2);river(c,k,250,.2,1);c.save();c.translate(-290,260);c.rotate(n);c.scale(2.2,2.2);magarHead(c,{t:k,open:.45,look:[.25,-.1],brow:-1.3});c.restore();
  for(const [X,Y,s,q] of [[-60,-560,1,0],[190,-470,1.3,.12],[-280,-470,.8,.2]] as number[][]){const b=back((u-.25-q)/.25);if(b>0){c.save();c.translate(X,Y+Math.sin(k*5+X)*8);c.scale(s*b,s*b);c.font='190px Anton';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=26;c.strokeText('!',0,0);c.fillStyle=YEL;c.fillText('!',0,0);c.restore();}}river(c,k,420,.2,1);c.restore();papr(c,t);}
/** the U-turn, seen from above */
const uPath=(s:number):V=>{const a=670,r=300;if(s<a)return [-720+s,300];const q=(s-a)/r;if(q<Math.PI)return [-50+Math.sin(q)*r,Math.cos(q)*r];return [-50-(s-a-Math.PI*r),-300];};
function uturn(c:C2,t:number){const k=t,u=t-cue.turn,d=cue.leap-cue.turn,h=lerp(700,1960,io(u/d)*.75+.25*u/d);c.save();cam(c,0,0,1.04);c.fillStyle='#3E7CC2';c.fillRect(-900,-1200,1800,2400);
  for(let j=0;j<34;j++)for(let i=0;i<13;i++){const X=-780+i*130+(j%2)*65,Y=-1050+j*62+Math.sin(k*3+i)*4;c.strokeStyle=(i+j)%3?'#8FC2E6':'#1F4A8A';c.lineWidth=6;c.beginPath();c.arc(X,Y,34,Math.PI+.2,-.2);c.stroke();c.beginPath();c.arc(X,Y,18,Math.PI+.2,-.2);c.stroke();}
  for(let w=0;w<3;w++){c.strokeStyle=w%2?PAPER:'#CFE6F2';c.lineWidth=14-w*3;c.lineCap='round';for(const e of [-1,1]){c.beginPath();let f=false;for(let s=Math.max(0,h-1500);s<h-120;s+=24){const p=uPath(s),q=uPath(s+4),x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1,g=e*(105+w*34+(h-s)*.07);const X=p[0]-y/l*g,Y=p[1]+x/l*g;f?c.lineTo(X,Y):c.moveTo(X,Y);f=true;}c.stroke();}}
  lotus(c,-320,-600,1.2,k);fish(c,-300,60,1.1,k,RED,1);fish(c,-270,660,1.1,k,YEL,-1);fish(c,330,-700,1.2,k,PINK,1);
  const P:V[]=Array.from({length:26},(_,i)=>uPath(h-i*25));magarTop(c,P,k);const m=P[12];bandar(c,m[0],m[1]+30,.86,{t:k,smile:1.4,happy:true,L:[-88,-226+Math.sin(k*16)*16],R:[88,-226-Math.sin(k*16)*16],open:.5});c.restore();papr(c,t);}
function leap(c:C2,t:number){const k=t,u=t-cue.leap,d=cue.land-cue.leap,q=cl(u/d);c.save();cam(c,0,0,1.04);sky(c,k,0,.21);for(let i=0;i<20;i++){const X=-700+((rnd(i,1)*1500+t*2600)%1500),Y=-900+rnd(i,2)*1300;line(c,[[X,Y],[X+130,Y+70]],7,i%2?YEL:RED);}river(c,k,330,0,2);tree(c,-560,430,1.35,k);c.save();c.translate(330,470);c.rotate(.55);c.scale(-1.7,1.7);magarHead(c,{t:k,open:1,look:[.7,-.9],brow:-1.2});c.restore();river(c,k,500,0,2);
  c.save();c.translate(lerp(330,-250,q),lerp(160,-330,eo(q))-Math.sin(q*Math.PI)*60);c.rotate(lerp(.5,-.35,q));bandar(c,0,200,2.2,{t:k,smile:1.5,open:1,wide:.6,look:[-.6,-.6],brow:-.4,L:[-112,-222],R:[112,-232]});c.restore();c.restore();papr(c,t);}
function land(c:C2,t:number){const k=step(t),u=t-cue.land,sh=Math.exp(-u*3.5);c.save();cam(c,0,Math.sin(t*50)*10*sh,1.04+.04*u);sky(c,k,0,.21);tree(c,0,860,1.75,t,1,sh);const fall=(b:number)=>{for(let i=0;i<18;i++){const X=-480+rnd(i,1)*960;if((i%2)!==b||(b&&Math.abs(X)<210))continue;const v=u*1.1-rnd(i,3)*.35;if(v>0)jamun(c,X,-700+rnd(i,2)*300+v*v*1300+v*300,2.1,v*7+i);}};fall(0);limb(c,[-560,170],[560,150],12*sh,64,'#A5592B',14);bandar(c,0,150+26*sh,2.05,{t:k,happy:true,smile:1.5,open:.8,L:[-104,-236+Math.sin(k*12)*14],R:[104,-236-Math.sin(k*12)*14]});fall(1);c.restore();papr(c,t);}
function above(c:C2,t:number){const k=step(t),u=t-cue.e1[0]+.12;c.save();cam(c,lerp(0,20,u),lerp(-20,20,u),1.03+.03*u);sky(c,k,.32);sun(c,340,-660,70,k,1);river(c,k,250,.45,.5);tree(c,-250,470,1.15,k);limb(c,[-230,-130],[210,-160],-12,36,'#A5592B',8);bandar(c,70,-165,1.25,{t:k,look:[.5,.9],smile:-.1,brow:-.2,open:.4*talk('dadi',k),R:[4,-86],L:[-50,-40]});magar(c,300,440,.52,{t:k,face:-1,look:[.6,-1],brow:-.8,open:.15});river(c,k,472,.45,.5);c.restore();papr(c,t);}
function yahin(c:C2,t:number){const k=step(t),u=t-cue.yahin,o=seg(t,cue.yahin+.2,.35);c.save();cam(c,0,0,1.02+.06*u);sky(c,k,.4,.21);tree(c,-420,1100,2.0,k,1);limb(c,[-560,470],[560,450],10,70,'#A5592B',14);bandar(c,0,450,3.0,{t:k,heart:o,look:[lerp(0,.3,o),lerp(.6,.8,o)],smile:.2,brow:-.45,L:[-58,-36],R:[lerp(8,96,o),lerp(-84,-60,o)]});c.restore();papr(c,t);}
function alone(c:C2,t:number){const k=step(t),u=t-cue.alone;c.save();cam(c,0,0,1.0+.035*u);sky(c,k,.75);river(c,k,130,.7,.35);c.save();c.translate(-330,300);c.rotate(.05+Math.sin(k*1.6)*.015);c.scale(2.05,2.05);magarHead(c,{t:k,sad:1,look:[.55,.9],brow:-1.15,lid:.32,tear:u>.55?.01+cl((u-.55)/1.1):0});c.restore();river(c,k,400,.7,.35);const X=lerp(300,430,cl(u/2.4)),Y=415+Math.sin(k*2.4)*7;for(const r of [60,95]){c.strokeStyle='#CFD6F2';c.lineWidth=5;c.beginPath();c.ellipse(X,Y+30,r,r*.24,0,0,7);c.stroke();}jamun(c,X,Y,2.0,1.2+Math.sin(k*2)*.12);c.restore();papr(c,t);}

// ---------- the train
function dive(c:C2,t:number){const u=t-cue.a2[0]+.12,j=Math.abs(Math.sin(Math.max(0,t-cue.a2[0]-.55)*7))*(u>.65?1:0),up=back((u-.55)/.45);c.save();cam(c,0,0,1.02+.04*u);station(c,t,.1*u,()=>{vaanar(c,345,lerp(140,-120,up),1.75,{t,look:[-.75,.8],brow:1.6,wide:.5,smile:.3});vaanar(c,-1500,0,1,{t});});
  mithi(c,-60,-110-j*70,2.85,M(t,{L:[-118,lerp(-150,-262,up)],R:[118,lerp(-150,-262,up)],look:[.1,.05],smile:1.3,brow:.4,tilt:Math.sin(t*6)*.05}));kambal(c,t,400);c.restore();day(c,t);}
function tease(c:C2,t:number){const u=t-cue.a3[0]+.12;c.save();cam(c,0,0,1.02+.06*u);station(c,t,-.1);daadi(c,-20,-150+Math.abs(Math.sin(t*11))*-10,2.95,D(t,{L:[-60,-150],R:[60,-150],look:[.4,.15],smile:1.3,tilt:.06*Math.sin(t*4)}));kambal(c,t,400);c.restore();day(c,t);}
/** Dadaji snores, the monkey's arm is after the bananas. mode 0 gropes, 1 tugs */
function thief(c:C2,t:number,t0:number,mode:number){const u=t-t0,tug=mode?Math.max(0,Math.sin(u*9)):0,g=back(u/.4);c.save();cam(c,30,0,1.03+.05*u);station(c,t,.1,()=>vaanar(c,-235,-130,1.95,{t,look:[.8,.85],brow:mode?-.2:1.4,wide:mode?.2:.7,smile:mode?-.5:.5,open:mode?.4:.1,tilt:mode?-.12*tug:.05}));
  soyaDada(c,215,-90,2.15,t,mode?[-34*tug-14,-16*tug]:[0,0]);const B:V=mode?[215+(-34*tug-14)*2.15-16,-90+340*2.15+(-250-16*tug)*2.15]:[lerp(-190,70+Math.sin(u*9)*46,g),lerp(-160,120+Math.cos(u*7)*34,g)];
  vaanarArm(c,[-140,-215],B,mode?-34:-60,2.0,false);zzz(c,330,-330,1.5,t);kambal(c,t,420);c.restore();day(c,t);}
function shocked(c:C2,t:number){const u=t-cue.c2[0]+.12;c.save();cam(c,0,0,1.03+.07*u);station(c,t,-.2+.1*u,()=>vaanar(c,335,-105,1.95,{t,look:[-.7,.3],brow:2,wide:1,open:.6,smile:-.4,L:[-14,8],R:[20,18]}));mithi(c,-75,-130,3.1,M(t,{L:[-52,-104],R:[14,-150],bendR:-30,look:[.05,.05],smile:-.5,brow:2.1,tilt:-.07}));kambal(c,t,400);
  c.restore();day(c,t);}
function giggle(c:C2,t:number){const u=t-cue.d2[0]+.12,j=Math.abs(Math.sin(t*10))*12;c.save();cam(c,0,0,1.03+.05*u);station(c,t,.1);daadi(c,-300,-90-j*.5,1.95,{...D(t,{L:[-60,-150],R:[60,-150],look:[.8,.3],smile:1.3}),talk:.2+.2*Math.sin(t*20)});mithi(c,130,-110-j,3.05,M(t,{L:[-20,-150+Math.sin(t*16)*9],R:[34,-140+Math.sin(t*16)*9],look:[-.1,.25],smile:1.4,brow:.8,tilt:.09*Math.sin(t*5)}));kambal(c,t,400);c.restore();day(c,t);}
function please(c:C2,t:number){const u=t-cue.f1[0]+.18,g=back(u/.3);c.save();cam(c,0,0,1.05+.06*u);station(c,t,0,()=>vaanar(c,0,-10,3.1,{t,look:[.1,.6],brow:1.9,wide:1,smile:-.1,tilt:.08}));vaanarArm(c,[165,-190],[lerp(165,70,g),lerp(-150,235,g)],-70,2.9,true);kambal(c,t,430);c.restore();day(c,t);}
function sly(c:C2,t:number){const u=t-cue.sly;c.save();cam(c,0,0,1.03+.04*u);station(c,t,.1,()=>vaanar(c,-340,-110,1.75,{t,look:[.9,.3],brow:1.7,wide:.6,smile:-.2}));kele(c,250,-10,2.0,-.5,5);mithi(c,30,-120,3.0,M(t,{L:[-60,-96],R:[86,-148],bendR:26,look:[-.95,-.15],smile:1.2,brow:.7,tilt:.09}));kambal(c,t,400);c.restore();day(c,t);}
function group(c:C2,t:number,z:number,o:{mk:()=>void,mi:Partial<Girl>&{L:V,R:V},da:any,n:number,bun?:V,dad:any,after?:()=>void}){c.save();cam(c,30,20,z);station(c,t,0,o.mk);daadi(c,-330,-60,1.6,{...D(t,{L:[-60,-150],R:[60,-150]}),...o.da});dadaji(c,290,-80+340*1.7,1.7,{t,kurta:KURTA,muffler:'#C9503A',...o.dad});mithi(c,-20,75,1.75,M(t,o.mi));if(o.bun)kele(c,o.bun[0],o.bun[1],1.5,Math.sin(t*5)*.08,o.n);if(o.bun)for(let i=0;i<4;i++)oval(c,o.bun[0]-20+i*13,o.bun[1]-4,9,20,SKIN);o.after?.();kambal(c,t,400);c.restore();day(c,t);}
/** he wakes up at the wrong moment: here they are! */
const UP:V=[70,-430];
function wakes(c:C2,t:number){const u=t-cue.wake,g=back(u/.32),H:V=[lerp(150,UP[0],g),lerp(-60,UP[1],g)+Math.sin(t*12)*5];group(c,t,1.1+.05*u,{n:5,mk:()=>vaanar(c,-150,-150,1.6,{t,look:[.7,-.5],brow:1.6,wide:1,open:.6,smile:1}),dad:{sleep:0,look:[-.6,-.5],L:[(H[0]-290)/1.7,(H[1]-498)/1.7],R:[60,-150]},bun:H,mi:{L:[-60,-130],R:[60,-130],look:[.6,-1],smile:-.4,brow:2,talk:.5},da:{look:[.9,-.4],smile:1,talk:.1}});}
function snatch(c:C2,t:number){const u=t-cue.snatch,g=cl(u/.14),b=cl((u-.16)/.2),X=lerp(lerp(-60,UP[0]-6,g),-40,b),Y=lerp(lerp(-250,UP[1]+16,g),-330,b),hv=u>.15;group(c,t,1.16+.06*u,{n:hv?4:5,mk:()=>vaanar(c,-190,-150,1.6,{t,look:[.9,-.4],brow:.2,wide:.8,open:.9}),dad:{sleep:0,look:[-.8,-.6],L:[(UP[0]-290)/1.7,(UP[1]-498)/1.7],R:[60,-150]},bun:UP,mi:{L:[-60,-130],R:[60,-130],look:[.2,-1],smile:-.6,brow:2.2,talk:.8},da:{look:[.8,-.4],smile:1.2,talk:.3},after:()=>{vaanarArm(c,[-130,-200],[X,Y],20,1.4);if(hv)kele(c,X+14,Y-4,1.5,-.5,1);}});}
function eats(c:C2,t:number){const u=t-cue.eat,j=Math.abs(Math.sin(t*13))*9;group(c,t,1.04+.05*u,{n:4,mk:()=>{vaanar(c,-10,-140,1.85,{t,look:[0,.1],brow:.7,chew:true,smile:1.6,R:[70,-74]});kele(c,132,-318+Math.sin(t*13)*4,1.0,1.75,1);},dad:{sleep:0,look:[-.4,.6],L:[-40,-190],R:[60,-150]},bun:[205,160],mi:{L:[-30,-262],R:[30,-262],look:[0,-.1],smile:-.7,brow:2,talk:.55},da:{look:[.6,.1],smile:1.4,talk:.45+.35*Math.sin(t*17),tilt:.07*Math.sin(t*8)}});}
const S:[number,(c:C2,t:number)=>void][]=[[0,cover],[cue.roll,rollEye],[cue.gulp,gulp],[cue.a2[0]-.1,dive],[cue.a3[0]-.12,tease],[cue.snore,(c,t)=>thief(c,t,cue.snore,0)],[cue.b1[0]-.1,bank],[cue.catch_,catches],[cue.cheeks,cheeks],[cue.b2[0]-.12,invite],[cue.hop,hop],[cue.c1[0]-.12,darkens],[cue.wife-.05,wife],[cue.dil,pounding],[cue.c2[0]-.12,shocked],[cue.d1[0]-.12,idea],[cue.ped,onTree],[cue.d2[0]-.12,giggle],[cue.tug,(c,t)=>thief(c,t,cue.tug,1)],[cue.d3[0]-.12,agrees],[cue.turn,uturn],[cue.leap,leap],[cue.land,land],[cue.e1[0]-.12,above],[cue.yahin,yahin],[cue.alone,alone],[cue.f1[0]-.18,please],[cue.sly,sly],[cue.wake,wakes],[cue.snatch,snatch],[cue.eat,eats]];
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);view.add(<Txt text={'.'} fontFamily={'Anton'} opacity={0}/>);
  view.add(<Draw fn={c=>{const t=time();let i=S.length-1;while(i>0&&t<S[i][0])i--;c.save();S[i][1](c,t);c.restore();if(t<cue.a2[0]-.1)strip(c,'BACHOGE KAISE?',0,-690,128,-.03);}}/>);
  const caps=captions(view,CAP,cue,END,545,'Baloo');
  yield* all(time(END,END,linear),caps());
});
