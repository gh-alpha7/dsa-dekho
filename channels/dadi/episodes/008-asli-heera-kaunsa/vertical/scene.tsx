import {makeScene2D,Txt} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {dadi,girl,SAREES,MITHI,CHHOTU,Girl,Old,ln,mc,SKIN,SKIN2} from './people';
import {mitthu} from './family';
import {mela,bheed,dari,gubbara,grade,glow} from './sets';
import {V,oval,cut,stage,lar,steps,gaddi,gem,Gem,bol,daam,mendhak,pahaad,megh,star,sikka,tarazu,palda,haath} from './kaagaz';
type C2=CanvasRenderingContext2D;
const cue=C as any,END=cue.end as number;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const seg=(t:number,a:number,d:number)=>io((t-a)/d);
const env=(t:number)=>{const i=t*25,k=Math.floor(i),e=cue.env;return cl(lerp(e[k]??0,e[k+1]??0,i-k)*1.05);};
const talk=(who:string,t:number)=>{for(const [a,b,w] of cue.talk)if(w===who&&t>=a&&t<=b)return env(t);return 0;};
const CAP:Cap[]=[
 ['a1',0,'पाँच में'],['a1',.25,'*असली हीरा*'],['a1',.5,'कौन सा?'],['a1',.68,'*पहचानो!*'],
 ['a2',0,'वो *बड़ा वाला!*'],['a2',.42,'सबसे *ज़ोर से*'],['a2',.7,'चिल्ला रहा है!'],
 ['a3',0,'अच्छा?'],['a3',.32,'*फूँक मारकर* देखो!'],
 ['b1',0,'*काँच* पर'],['b1',.25,'भाप *जमी रही*'],['b1',.55,'*हीरा*'],['b1',.68,'झट से *साफ़!*'],
 ['b2',0,'*ये वाला?*'],['b2',.45,'ये तो *चुप* बैठा था!'],
 ['b3',0,'पता है'],['b3',.2,'क्यों *चुप* था?'],['b3',.56,'*रहीम* बताते हैं!'],
 ['c3',0,'अच्छा!'],['c3',.2,'हीरा *अपना दाम*'],['c3',.56,'*खुद नहीं* बताता!'],
 ['c4',0,'जो *सच में* बड़े हैं'],['c4',.42,'वो अपनी तारीफ़'],['c4',.7,'*खुद नहीं* करते'],
 ['d1',0,'अरे!'],['d1',.22,'छोटू को *गुब्बारा*'],['d1',.62,'*किसने दिया?*'],
 ['d2',0,'मैं *नहीं बताऊँगी*'],['d2',.52,'कि *मैंने दिया!*'],
];
const cam=(c:C2,x:number,y:number,z:number,r=0)=>{c.rotate(r);c.scale(z,z);c.translate(-x,-y);};
const M=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,talk:talk('mithi',t),...MITHI.mela,...o});
const D=(t:number,o:Partial<Old>&{L:V,R:V}):Old=>({t,talk:talk('dadi',t),look2:SAREES.mela,...o});
const K=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,seed:3,...CHHOTU,...o});
const mithi=(c:C2,hx:number,hy:number,s:number,o:Girl)=>girl(c,hx,hy+277*s,s,o);
const daadi=(c:C2,hx:number,hy:number,s:number,o:Old)=>dadi(c,hx,hy+338*s,s,o);
const night=(c:C2,t:number)=>grade(c,t,'fire',.55);
const RED='#E8303F',BLUE='#3E8BF0';
function strip(c:C2,s:string,x:number,y:number,z:number,rot:number){c.save();c.translate(x,y);c.rotate(rot);c.font=`${z}px Anton`;const w=c.measureText(s).width/2+36;c.fillStyle=COL.yellow;c.fillRect(-w,-z*.68,w*2,z*1.36);c.textAlign='center';c.textBaseline='middle';c.fillStyle=COL.ink;c.fillText(s,0,z*.05);c.restore();}

// ---------- the paper theatre: five stones
type P={x:number,y:number,s:number,k:number,prop?:string,g:string,b?:string,bx?:number,by?:number,d?:number};
const G:P[]=[{x:-318,y:62,s:1.42,k:0,prop:'crown',g:'#5A1C62',b:'taj',bx:-150,by:-385,d:-1},{x:30,y:30,s:1.36,k:1,prop:'medal',g:'#972B72',b:'tara',bx:150,by:-385,d:1},{x:352,y:62,s:1.36,k:3,prop:'chashma',g:'#5A1C62',b:'bang',bx:395,by:-350,d:1},{x:-190,y:452,s:1.72,k:2,prop:'bhopu',g:'#C23A6A',b:'rupaya',bx:75,by:120,d:-1},{x:275,y:452,s:1.06,k:4,g:'#F0B040'}];
const shout=(t:number,k:number)=>.35+.65*Math.abs(Math.sin(t*8.5+k*1.3));
const hopY=(t:number,k:number)=>-Math.abs(Math.sin(t*6.2+k*1.1))*34;
const hang=(c:C2,t:number,p:number)=>{stage(c,t,p);lar(c,t,p);};
/** all five; f gives extra props for each */
function five(c:C2,t:number,p:number,f:(i:number)=>Partial<Gem>&{hop?:number,bol?:number},t2=t){hang(c,t,p);steps(c,150,p);for(const i of [0,1,2,3,4]){const g=G[i],e=f(i);if(i===3)cut(c,()=>{c.fillStyle='#6A1C62';c.beginPath();c.moveTo(-1100,1500);c.lineTo(-1100,512);c.quadraticCurveTo(0,470,1100,512);c.lineTo(1100,1500);c.fill();},22,-8);gaddi(c,g.x,g.y,g.s*.95,g.g);const h=(e.hop??0)*hopY(t2,i);gem(c,g.x,g.y+h,g.s,{t:t2,kind:g.k,prop:g.prop,...e});}
  for(let i=0;i<4;i++){const g=G[i],b=f(i).bol??0;if(b>0)bol(c,g.bx!,g.by!+Math.sin(t2*7+i)*9,b*1.02,g.b!,t2+i,g.d!);}}
const loud=(t:number,i:number):Partial<Gem>&{hop?:number,bol?:number}=>i===4?{look:[0,.15],smile:.35,brow:0}:{open:shout(t,i),brow:.55,arms:.75+.3*Math.sin(t*11+i),look:[.2*Math.sin(t*3+i),-.2],hop:1,bol:.9+.1*Math.sin(t*13+i)};
function cover(c:C2,t:number){c.save();cam(c,0,10,1.0+.035*t);five(c,t,.3-t*.3,i=>loud(t,i));c.restore();}
function pan(c:C2,t:number){const u=t-cue.pan,d=cue.a1[1]+.05-cue.pan,F:V[]=[[-318,-110],[30,-130],[352,-120],[-170,265],[275,335]],n=.17*d;const i=Math.min(4,Math.floor(u/n)),q=eo((u-i*n)/(n*.55)),A=F[Math.max(0,i-1)],B=F[i];const z=i===4?lerp(2.3,2.9,io((u-4*n)/.5)):2.3;c.save();cam(c,lerp(A[0],B[0],i?q:1),lerp(A[1],B[1],i?q:1)+Math.sin(t*60)*(i<4?5:0),z);five(c,t,0,k=>({...loud(t,k),bol:0,...(k===4?{look:[-.2,.1] as V}:{})}));c.restore();}
function big(c:C2,t:number){const u=t-cue.big,o=shout(t,3);c.save();cam(c,Math.sin(t*47)*9*o,Math.sin(t*53)*9*o,1.02+.08*u);hang(c,t,.4*u);for(let i=0;i<18;i++){c.save();c.translate(10,-60);c.rotate(i*.349+t*.5);c.fillStyle=i%2?'rgba(255,210,31,.55)':'rgba(255,91,61,.45)';c.beginPath();c.moveTo(0,0);c.lineTo(-90,-1500);c.lineTo(90,-1500);c.fill();c.restore();}
  gem(c,-40,560+hopY(t,3)*.6,3.55,{t,kind:2,prop:'bhopu',open:o,brow:.9,look:[.1,-.1],arms:1+.2*Math.sin(t*13)});for(let i=0;i<3;i++){const v=(u*1.6+i/3)%1;c.globalAlpha=1-v;c.strokeStyle='#FFFFFF';c.lineWidth=16;c.beginPath();c.arc(420,230,90+v*330,-.95,.35);c.stroke();}c.globalAlpha=1;c.restore();}
/** breath rolls over the stage, the four go grey in the middle of a shout */
function bhaap(c:C2,x:number,t:number,a=1){c.save();for(let i=0;i<26;i++){const X=x-rnd(i,1)*620+Math.sin(t*2+i)*24,Y=-640+rnd(i,2)*1250,r=110+rnd(i,3)*130;const g=c.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(250,250,255,${.62*a})`);g.addColorStop(1,'rgba(250,250,255,0)');c.fillStyle=g;c.fillRect(X-r,Y-r,r*2,r*2);}c.restore();}
function breath(c:C2,t:number){const u=t-cue.b1[0]+.1,x=lerp(-800,1500,u/1.25);c.save();cam(c,0,10,1.02+.05*u);five(c,t,.2*u,i=>{const f=cl((x-G[i].x-120)/330);if(i===4)return {fog:f,look:[0,.15],smile:.35,lid:0};if(f<.35)return {...loud(t,i),bol:1-f*2.8,fog:f};const z=back((f-.35)/.65);return {fog:f,drop:z,brow:-1,smile:-.8,look:[Math.sin(t*2+i)*.4,.6],arms:-.75,hop:0};});bhaap(c,x,t,1);c.restore();}
function clear(c:C2,t:number){const u=t-cue.saaf+.06,f=1-io((u-.16)/.5),b=back((u-.5)/.4);c.save();cam(c,0,0,1.02+.06*u);stage(c,t,.3*u-.2,false,.16);if(b>0){c.save();c.translate(0,80);const F=['#FF5B6E','#FFB31F','#FFE874','#5DD68A','#4FB4F0','#9A7BF0'];for(let i=0;i<18;i++){c.save();c.rotate(i*.349+t*.35);c.globalAlpha=.62*cl(b);c.fillStyle=F[i%6];c.beginPath();c.moveTo(0,0);c.lineTo(-70,-1500);c.lineTo(70,-1500);c.fill();c.restore();}c.restore();}
  steps(c,470,.2);const L=(i:number,x:number,k:number,pr:string)=>{gaddi(c,x,490,1.6,'#5A1C62');gem(c,x,490,2.1,{t,kind:k,prop:pr,fog:1,drop:1,brow:-1,smile:-.9,look:[i,.3],arms:-.7});};L(1,-470,0,'crown');L(-1,470,3,'chashma');gaddi(c,0,495,2.3,'#F0B040');gem(c,0,490,3.1,{t,kind:4,fog:f,look:[0,.05],smile:lerp(.3,1,b),brow:-.1,shine:b>0?b:0});c.restore();}
function shy(c:C2,t:number){const u=t-cue.shy;c.save();cam(c,0,0,1.02+.09*u);stage(c,t,-.2+.2*u,false,.1);glow(c,0,60,700,'#FFFFFF',.6);steps(c,480,-.2);gaddi(c,0,500,2.6,'#F0B040');const s=io((u-.35)/.3);gem(c,0,495,3.6,{t,kind:4,look:[lerp(0,-.8,s),lerp(.1,.7,s)],smile:1.2,brow:-.3,shine:.8,lid:.12*s});c.restore();}
function tags(c:C2,t:number){const u=t-cue.tags;c.save();cam(c,lerp(-20,34,io(u/1.7)),lerp(0,40,io(u/1.7)),lerp(1.0,1.09,io(u/1.7)));five(c,t,.2-.2*u,i=>i===4?{look:[-.3,.1],smile:1,shine:.75}:{tag:true,open:.3+.3*Math.abs(Math.sin(t*7+i)),brow:.5,look:[.4,0],arms:.5,prop:i===2?'chashma':i===0?'crown':undefined});c.restore();}
// ---------- the doha
function shabd(c:C2,k:string,t:number,split:number,y:number){const W=cue['w_'+k] as [number,string][];c.save();c.font="800 104px Baloo";c.textBaseline='middle';c.textAlign='left';c.lineJoin='round';const sp=28;[W.slice(0,split),W.slice(split)].forEach((r,j)=>{const w=r.map(q=>c.measureText(q[1]).width),tot=w.reduce((a,b)=>a+b,0)+sp*(r.length-1),z=Math.min(1,930/tot);let x=-tot/2;r.forEach((q,i)=>{const e=back((t-q[0]+.06)/.2);if(e>0){const n=j*split+i,nx=W[n+1]?.[0]??99,on=t<nx+.05;c.save();c.translate((x+w[i]/2)*z,y+j*132);c.scale(z*e,z*e);c.strokeStyle='#1A0830';c.lineWidth=26;c.strokeText(q[1],-w[i]/2,0);c.fillStyle=on?COL.yellow:'#FFF3DC';c.fillText(q[1],-w[i]/2,0);c.restore();}x+=w[i]+sp;});});c.restore();}
function frog(c:C2,t:number){const u=t-cue.c1[0]+.12,r=io((u-.25)/1.9),pf=.25+.75*Math.abs(Math.sin(u*5.2));c.save();cam(c,0,lerp(210,0,io(u/2.3)),lerp(1.5,1.02,io(u/2.3))+.012*u);stage(c,t,.3-.12*u,true,.12);cut(c,()=>oval(c,250,-330,84,84,'#FFF3C4'),40,0,.2);for(let i=0;i<9;i++)star(c,-420+rnd(i,3)*840,-420+rnd(i,4)*330,10+6*Math.abs(Math.sin(t*3+i)),'#FFF3DC',i);
  pahaad(c,-20,560,r,t);for(let i=0;i<5;i++){const X=((i*300+t*(24+i*7))%1500)-750;megh(c,X,40+(i%3)*110,.9+.2*(i%2),i%2?'#FFFFFF':'#DCE8F6');}steps(c,440,-.1*u,true);mendhak(c,-20,470,1.15,t,pf);c.restore();shabd(c,'c1',t,4,-650);}
function scale(c:C2,t:number){const u=t-cue.c2[0]+.12,W=cue.coins as number[],hit=Math.max(0,...W.map(x=>{const v=t-x-.34;return v>0&&v<.25?1-v/.25:0;}));const w2=cue.w_c2,near=t>w2[4][0]-.08&&t<w2[6][0]+.12;c.save();if(near)cam(c,300,30,1.66+.07*(t-w2[4][0]));else cam(c,0,40,1.0+.02*u);stage(c,t,-.3+.12*u,false,.18);const tilt=.2-.012*hit;steps(c,470,0);const Q=tarazu(c,0,-285,tilt);
  // coins heap in the light pan, the stone holds the heavy one down
  const H=(i:number):V=>{let r=0,k=i;const R=[6,6,5,4,2];while(r<4&&k>=R[r]){k-=R[r];r++;}return [Q[0][0]-(R[r]-1)*26+k*52+(rnd(i,2)-.5)*8,Q[0][1]-12-r*33];};
  W.forEach((x,i)=>{const p=H(i),v=(t-x)/.34;if(v<=0)return;if(v<1)sikka(c,p[0]+(1-v)*20,lerp(p[1]-760,p[1],v*v),34,.4+.6*Math.abs(Math.cos(v*9)),0);else sikka(c,p[0],p[1],33,.5,0);});palda(c,Q[0]);gem(c,Q[1][0],Q[1][1]+2,1.75,{t,kind:4,look:[near?-.9+.9*io((t-w2[4][0]-.55)/.2):-.75,.05],smile:near?1:lerp(.3,.9,io((u-2)/1)),brow:-.15,shine:.55});palda(c,Q[1]);c.restore();shabd(c,'c2',t,4,-650);}
// ---------- the fair
const bg=(c:C2,t:number,p=0,f=0,z=1.12)=>{c.save();c.scale(z,z);mela(c,t,p);bheed(c,t,f+230);c.restore();};
function point(c:C2,t:number){const u=t-cue.a2[0]+.1,j=Math.abs(Math.sin(t*9))*14;c.save();cam(c,0,0,1.02+.05*u);bg(c,t,.1*u);const h:V=[-62,-150];gubbara(c,-345,-440+Math.sin(t*2)*14,150,RED,-60+h[0]*2.8-20,-90-j+(277+h[1])*2.8,t);mithi(c,-20,-90-j,2.8,M(t,{L:h,R:[112,-232+Math.sin(t*12)*5],bendR:-10,look:[.7,-.15],smile:1.4,brow:.6,tilt:.05}));dari(c,t,420);c.restore();night(c,t);}
function sure(c:C2,t:number){const u=t-cue.a3[0]+.12;c.save();cam(c,0,0,1.02+.06*u);bg(c,t,-.1);gubbara(c,430,-330+Math.sin(t*2.2)*16,120,BLUE,520,300,t);daadi(c,-120,-120,2.75,D(t,{L:[-60,-150],R:[60,-150],look:[.35,.1],smile:1.4,tilt:.05*Math.sin(t*3)}));c.save();c.translate(130,120);c.rotate(.08+.1*io(u/1.5));mitthu(c,0,0,1.75,{t,face:1,open:.2*Math.abs(Math.sin(t*5))});c.restore();dari(c,t,430);c.restore();night(c,t);}
function blow(c:C2,t:number){const u=t-cue.blow,o=t>cue.phoo,v=t-cue.phoo,pf=o?1-.85*eo(v/.35):io(u/.35);c.save();cam(c,0,o?0:lerp(0,14,u/.45),o?1.2:lerp(1.02,1.14,io(u/.4)));bg(c,t,0);mithi(c,0,-90,3.35,M(t,{L:[-70,-120],R:[70,-120],look:[0,0],puff:pf,smile:o?0:.1,brow:o?-.2:1.8,talk:o?.24+.05*Math.sin(t*40):0,tilt:o?0:-.03}));dari(c,t,430);
  if(o){for(let i=0;i<24;i++){const q=(v*2.4+rnd(i,1))%1,a=rnd(i,2)*6.28,r=60+q*900;if(v*2.4<rnd(i,1)*.6)continue;const X=Math.cos(a)*r,Y=40+Math.sin(a)*r,R=30+q*190;const g=c.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,`rgba(255,255,255,${.6*(1-q*.4)})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(X-R,Y-R,R*2,R*2);}}c.restore();night(c,t);if(o){c.globalAlpha=io((v-.2)/.3)*.75;c.fillStyle='#FFFFFF';c.fillRect(-560,-980,1120,1960);c.globalAlpha=1;}}
function wow(c:C2,t:number){const u=t-cue.b2[0]+.12;c.save();cam(c,0,0,1.03+.09*u);bg(c,t,.2-.1*u);gubbara(c,390,-520+Math.sin(t*2)*12,140,RED,330,420,t);mithi(c,-20,-100,3.1,M(t,{L:[-74,-140],R:[74,-140],bendL:0,bendR:0,look:[.05,.05],smile:.2,brow:1.5,tilt:Math.sin(t*4)*.03}));haathOn(c,-20,-100,3.1,64,-224,78,-140,-1.4);dari(c,t,420);c.restore();night(c,t);}
function secret(c:C2,t:number){const u=t-cue.b3[0]+.12,l=io(u/2.4);c.save();cam(c,lerp(-40,60,io((u-1)/1.4)),0,lerp(1.05,1.16,io(u/2.8)));bg(c,t,.3-.15*u);daadi(c,-190,-150,2.1,D(t,{L:[-60,-150],R:[64,-196],bendR:-46,look:[.5,.25],smile:1.3,tilt:.1}));const B:V=[330,-190+Math.sin(t*2.2)*12];
  girl(c,330,560,1.55,K(t,{L:[-58,-130],R:[4,-150],look:[-.7,-.3],smile:1.1,brow:1}));gubbara(c,B[0],B[1],118,BLUE,336,560-150*1.55,t);c.save();c.translate(20,-10);c.rotate(lerp(.15,1.35,l));mitthu(c,0,0,1.3,{t,face:1,open:.35*Math.abs(Math.sin(t*6)),flap:.25*l});c.restore();dari(c,t,440);c.restore();night(c,t);}
function aha(c:C2,t:number){const u=t-cue.c3[0]+.12;c.save();cam(c,0,0,1.03+.08*u);bg(c,t,-.2+.1*u);gubbara(c,-370,-520+Math.sin(t*2)*12,140,RED,-250,420,t);mithi(c,10,-90-Math.abs(Math.sin(u*8))*16*(1-cl(u-.6)),3.0,M(t,{L:[-80,-120],R:[92,-262],bendR:-18,look:[.2,-.35],smile:1.5,brow:1}));dari(c,t,420);c.restore();night(c,t);}
function quiet(c:C2,t:number){const u=t-cue.c4[0]+.12;c.save();cam(c,0,-40,1.02+.055*u);bg(c,t*.6,.2-.05*u);glow(c,-60,-120,620,'#FFC65A',.35);daadi(c,-30,-110,3.05,D(t,{L:[-60,-150],R:[60,-150],look:[.15,.12],smile:1.1,tilt:.03}));dari(c,t,430);c.restore();night(c,t);}
function lean(c:C2,t:number){const u=t-cue.lean;c.save();cam(c,0,0,1.05+.07*u);bg(c,t,-.15);daadi(c,-30,-100,3.2,D(t,{L:[-60,-150],R:[60,-150],look:[.25,.1],smile:1.5,tilt:.07*Math.sin(t*2.6)}));dari(c,t,430);c.restore();night(c,t);}
/** the children listen; behind their backs Mitthu tiptoes to the balloon */
function sneak(c:C2,t:number){const u=t-cue.sneak,d=cue.peck-cue.sneak,q=cl(u/d),st=Math.floor(u*4.2),w=u*4.2-st,X=lerp(-560,-20,q),Y=-60-Math.abs(Math.sin(w*Math.PI))*34;c.save();cam(c,lerp(-30,40,io(q)),0,1.03+.05*u);bg(c,t,.15);
  gubbara(c,175,-360+Math.sin(t*2.2)*8,165,BLUE,290,300,t);mithi(c,-250,120,1.95,M(t,{L:[-34,-128],R:[34,-128],look:[-.8,-.7],smile:1,brow:1}));girl(c,300,620,1.6,K(t,{L:[-6,-196],R:[50,-130],look:[-.9,-.7],smile:.9,brow:1}));
  c.save();c.translate(X,-170+Y*.6);c.rotate(.12+Math.sin(u*13)*.07);mitthu(c,0,0,1.75,{t,face:1,open:.12,flap:.12});c.restore();dari(c,t,440);c.restore();night(c,t);}
/** her two arms with the hands on her face: palm and elbow in her own units, joined to the sleeves */
const haathOn=(c:C2,hx:number,hy:number,s:number,px:number,py:number,ex:number,ey:number,rot:number)=>{const Y=(u:number)=>hy+(277+u)*s;for(const d of [-1,1])haath(c,hx+d*px*s,Y(py),s*.95,d>0?Math.PI-rot:rot,hx+d*ex*s,Y(ey),[hx+d*38*s,Y(-186),MITHI.mela.frock!]);};
/** PHAT */
function peck(c:C2,t:number){const u=t-cue.peck,v=t-cue.pop,B:V=[200,-150],o=v>0;c.save();cam(c,20,-60,(o?1.1:1.02+.05*u)+(o?.05*Math.exp(-v*6)*Math.sin(v*60):0));bg(c,t,.2,60,1.3);
  if(!o)gubbara(c,B[0],B[1]+Math.sin(t*2.2)*6,235,BLUE,260,900,t);
  c.save();const q=io((u-.12)/.3);c.translate(lerp(-470,-262,q)-(o?50*eo(v/.2):0),lerp(300,240,q));c.rotate(lerp(.1,.2,q)-(o?.45*eo(v/.2):0));mitthu(c,0,0,3.3,{t,face:1,open:o?1:.1,flap:o?1:0});c.restore();
  if(o){const e=eo(v/.3);if(v<.1){c.fillStyle='#FFFFFF';star(c,B[0],B[1],520,'#FFFFFF',.2,11);star(c,B[0],B[1],380,COL.yellow,.4,11);}for(let i=0;i<18;i++){const a=i*.349+rnd(i,1),r=(150+rnd(i,2)*420)*e,X=B[0]+Math.cos(a)*r,Y=B[1]+Math.sin(a)*r+v*v*620;c.save();c.translate(X,Y);c.rotate(v*7+i);oval(c,0,0,34-14*cl(v),13+rnd(i,3)*12,i%3?BLUE:mc(BLUE,'#FFFFFF',.35));c.restore();}ln(c,[[B[0]+10,B[1]+270+v*v*900],[B[0]+40,B[1]+420+v*v*900],[B[0]+20,B[1]+620+v*v*900]],7,'#FFF3DC');}
  c.restore();night(c,t);}
function sadK(c:C2,t:number){const u=t-cue.lip;c.save();cam(c,0,0,1.03+.09*u);bg(c,t,0);const tr=Math.sin(t*34)*3*cl(u*2);girl(c,tr,-60+277*3.3,3.3,K(t,{L:[-40,-110],R:[60,-150],look:[0,-.35],smile:-1.3,brow:2.3,talk:0}));ln(c,[[198,-60+127*3.3],[230,430],[170,500]],7,'#FFF3DC');for(const d of [-1,1]){const w=cl((u-.15)/.5);oval(c,tr+d*92,-30+w*70,13,18*w,'#BFE6FF');oval(c,tr+d*92-3,-34+w*70,4,6*w,'#FFFFFF');}dari(c,t,430);c.restore();night(c,t);}
function think(c:C2,t:number){const u=t-cue.think,s=io((u-.38)/.18);c.save();cam(c,0,-30,1.03+.05*u);bg(c,t,.1);const h:V=[58,-158];gubbara(c,265,-440+Math.sin(t*2)*10,175,RED,-70+h[0]*2.45,-30+(277+h[1])*2.45,t);mithi(c,-70,-30,2.45,M(t,{L:[-60,-110],R:h,look:[lerp(.75,.7,s),lerp(-1,.9,s)],smile:lerp(.7,-.15,s),brow:lerp(1,1.9,s),tilt:lerp(-.05,.08,s)}));dari(c,t,430);c.restore();night(c,t);}
/** fist seen from the side, wrist towards angle a; g 0..1 opens */
function mutthi(c:C2,x:number,y:number,s:number,a:number,sleeve:string,trim:string,g=0){c.save();c.translate(x,y);c.scale(s,s);c.rotate(a);ln(c,[[70,0],[1300,0]],92,sleeve);ln(c,[[92,-42],[92,42]],22,trim);ln(c,[[20,0],[70,0]],62,SKIN);oval(c,0,0,60,56,SKIN);for(let i=0;i<4;i++){const Y=-36+i*24;ln(c,[[-20,Y],[-46-34*g,Y+(i-1.5)*14*g]],25,SKIN);ln(c,[[-46-34*g,Y+(i-1.5)*14*g+11],[-22,Y+11]],3,SKIN2);}ln(c,[[12,-38],[-26-10*g,-46-26*g]],26,mc(SKIN,'#FFFFFF',.06));c.restore();}
function give(c:C2,t:number){const u=t-cue.give,a=io(u/.3),h=io((u-.42)/.22);c.save();cam(c,0,0,1.02+.06*u);bg(c,t,.2,120,1.35);glow(c,30,40,560,'#FFC65A',.4);const x=lerp(-150,20,a),y=lerp(-160,-60,a);oval(c,20+x*.4,-830+Math.sin(t*2)*8,250,280,RED);oval(c,-70+x*.4,-900,30,60,'rgba(255,255,255,.7)',.5);
  const cy=lerp(420,150,io((u-.1)/.3));c.strokeStyle='#FFF3DC';c.lineWidth=9;c.beginPath();c.moveTo(20+x*.4,-560);c.quadraticCurveTo(x+20,-300,x,y);c.quadraticCurveTo(x+10,60,25,lerp(260,cy+90,h));c.stroke();
  mutthi(c,25,cy,1.12,.75,CHHOTU.frock!,CHHOTU.trim!,1-h);mutthi(c,x-lerp(0,130,io((u-.66)/.25)),y-lerp(0,60,io((u-.66)/.25)),1.5,Math.PI+.3,MITHI.mela.frock!,MITHI.mela.trim!,h);c.restore();night(c,t);}
function beam(c:C2,t:number){const u=t-cue.beam,j=Math.abs(Math.sin(u*8))*26;c.save();cam(c,0,-20,1.03+.05*u);bg(c,t,-.1);const h:V=[60,-196];gubbara(c,250,-430-j,185,RED,-40+h[0]*2.7,-20-j+(277+h[1])*2.7,t);girl(c,-40,-20-j+277*2.7,2.7,K(t,{L:[-86,-232],R:h,look:[.6,-.8],smile:1.6,brow:1,laugh:true}));dari(c,t,430);c.restore();night(c,t);}
/** everybody on the bench */
function group(c:C2,t:number,z:number,x:number,o:{da:any,mi:Partial<Girl>&{L:V,R:V},ch:any,par:[number,number,number,number],mx?:number,my?:number,muh?:number,hug?:number}){c.save();cam(c,x,0,z);bg(c,t,.1);const h:V=[-30,-168],s=1.35,kx=350,ky=575;daadi(c,-235,-130,1.72,{...D(t,{L:[-60,-150],R:[60,-150]}),...o.da});girl(c,kx,ky,s,K(t,{L:h,R:[56,-130],...o.ch}));if(o.hug)ln(c,[[-120,50],[lerp(-60,(o.mx??95)+116,Math.min(1,o.hug*1.6)),(o.my??25)+170]],60,SAREES.mela.shawl!);mithi(c,o.mx??95,o.my??25,1.8,M(t,o.mi));if(o.muh){const q=o.muh;haathOn(c,o.mx??95,o.my??25,1.8,lerp(50,14,q),lerp(-180,-237,q),68,-150,-.3);}if(o.hug){const X=(o.mx??95)+114,Y=(o.my??25)+176;haath(c,X,Y,1.7*Math.min(1,o.hug*1.6),Math.PI-.25,X+8,Y);}gubbara(c,330,-330+Math.sin(t*2)*12,135,RED,kx+h[0]*s,ky+h[1]*s,t);const p=o.par;c.save();c.translate(p[0],p[1]);c.rotate(p[2]);mitthu(c,0,0,1.15,{t,face:p[3]<0?-1:1,flap:Math.abs(p[3])>1?1:0,open:.4*Math.abs(Math.sin(t*7))});c.restore();dari(c,t,445);c.restore();night(c,t);}
function who_(c:C2,t:number){const u=t-cue.d1[0]+.14;group(c,t,1.04+.05*u,20,{da:{look:[.9,-.1],smile:1.3,tilt:.08,L:[-60,-150],R:[104,-226]},mi:{L:[-34,-128],R:[34,-128],look:[-.1,-1],smile:.2,brow:1.8,tilt:Math.sin(t*3)*.05},ch:{look:[-.3,-.9],smile:1.5,brow:1},par:[-405,50,0,-1]});}
function side(c:C2,t:number){const u=t-cue.side;c.save();cam(c,0,0,1.03+.07*u);bg(c,t,-.2);daadi(c,-40,-110,3.05,D(t,{L:[-60,-150],R:[60,-150],look:[1,.2],smile:1.6,tilt:-.07}));dari(c,t,430);c.restore();night(c,t);}
function hush(c:C2,t:number){const u=t-cue.d2[0]+.14,b=t>cue.burst,v=t-cue.burst,sh=b?0:Math.sin(t*38)*5*cl(u);c.save();cam(c,0,0,b?1.14+.04*v+.05*Math.exp(-v*7):lerp(1.0,1.08,cl(u)));bg(c,t,0);const e=back(v/.16),H:V=b?[lerp(66,122,e),lerp(-160,-256,e)]:[66,-150];mithi(c,sh,-90,3.25,M(t,{L:[-H[0],H[1]],R:H,bendL:b?14:0,bendR:b?-14:0,puff:b?0:.95,look:b?[0,0]:[Math.sin(t*7)*.7,-.1],smile:b?1.5:.2,brow:b?1:1.8,talk:b?Math.max(.15,talk('mithi',t)):0,tilt:sh*.004}));
  {const e2=1-back(v/.16)*(b?1:0);if(e2>.45)haathOn(c,sh,-90,3.25,14,-237,68,-150,-.3);}
  if(b)for(let i=0;i<12;i++){const a=i*.5236+.2;if(Math.sin(a)>.35)continue;const r=370+eo(v/.35)*70;ln(c,[[Math.cos(a)*r,-90+Math.sin(a)*r],[Math.cos(a)*(r+80),-90+Math.sin(a)*(r+80)]],15,i%2?COL.yellow:'#FFFFFF');}dari(c,t,430);c.restore();night(c,t);}
function oops(c:C2,t:number){const u=t-cue.oops,g=back((u-.02)/.2),l=u>.35,q=io((u-.3)/.4);group(c,t,lerp(1.1,1.17,u/1.5),lerp(20,8,u),{da:{look:[.4,.2],smile:1.7,laugh:u>.12,tilt:.06+.05*Math.sin(t*9),L:[-60,-150],R:[lerp(60,158,cl(q*3)),lerp(-150,-196,cl(q*3))]},mi:{L:[-66,-150],R:[66,-150],bendL:0,bendR:0,smile:.2,brow:1.5,puff:.6,talk:0,look:[-.6,-.2],tilt:-.1*q},mx:lerp(95,45,q),muh:g,hug:q>.05?q:0,ch:{look:[-.5,-.2],smile:1.6,brow:1,laugh:true,R:[56,-130]},par:[lerp(-405,60,io((u-.72)/.6)),lerp(40,-370,eo((u-.45)/.42))-Math.abs(Math.sin(t*9))*(u>.55?14:0),.1,u>.4?1.5:-1]});}
const pre=.12;
const S:[number,(c:C2,t:number)=>void][]=[[0,cover],[cue.pan,pan],[cue.a2[0]-pre,point],[cue.big,big],[cue.a3[0]-pre,sure],[cue.blow,blow],[cue.b1[0]-.1,breath],[cue.saaf-.06,clear],[cue.b2[0]-pre,wow],[cue.shy,shy],[cue.b3[0]-pre,secret],[cue.lean,lean],[cue.c1[0]-pre,frog],[cue.c2[0]-pre,scale],[cue.c3[0]-pre,aha],[cue.tags,tags],[cue.c4[0]-pre,quiet],[cue.sneak,sneak],[cue.peck,peck],[cue.lip,sadK],[cue.think,think],[cue.give,give],[cue.beam,beam],[cue.d1[0]-pre,who_],[cue.side,side],[cue.d2[0]-pre,hush],[cue.oops,oops]];
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);view.add(<Txt text={'.'} fontFamily={'Anton'} opacity={0}/>);
  view.add(<Draw fn={c=>{const t=time();let i=S.length-1;while(i>0&&t<S[i][0])i--;c.save();S[i][1](c,t);c.restore();if(t<cue.pan)strip(c,'ASLI HEERA KAUNSA?',0,-660,112,-.03);}}/>);
  const caps=captions(view,CAP,cue,END,545,'Baloo');
  yield* all(time(END,END,linear),caps());
});
