import {makeScene2D,Txt} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {dadi,girl,diya,SAREES,MITHI,Girl,Old,ln,SKIN,SKIN2} from './people';
import {malai,malaiKhadi} from './family';
import {pujaKona,ghanti,mandir,andhera,saaya,saayaSheet,grade,glow} from './sets';
import {R,deep1,jalao,sample,letter,raat,fall,tint,chehra,JAG,JAG_T,DUN,DUN_T,KAMAL,NAAV,NAAV_T,LOG,BOJH,BOJH_T,SEEDHA,SEEDHA_T,CHAAND,Pts} from './deep';
type C2=CanvasRenderingContext2D;type V=[number,number];
const cue=C as any,END=cue.end as number,pre=.03;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const env=(t:number)=>{const i=t*25,k=Math.floor(i),e=cue.env;return cl(lerp(e[k]??0,e[k+1]??0,i-k)*1.05);};
const talk=(who:string,t:number)=>{for(const [a,b,w] of cue.talk)if(w===who&&t>=a&&t<=b)return env(t);return 0;};
const CAP:Cap[]=[
 ['a1',0,'दादी!'],['a1',.27,'*दीवार पर*'],['a1',.62,'वो *कौन है?*'],
 ['a2',0,'*डर लगा?*'],['a2',.34,'आओ'],['a2',.62,'*मेरे साथ* बोलो!'],
 ['b1',0,'ॐ *जय जगदीश* हरे'],['b1',.49,'*स्वामी*'],['b1',.68,'*जय जगदीश* हरे'],
 ['b2',0,'ये *जगदीश* कौन है?'],
 ['b3',0,'*जगत के ईश!*'],['b3',.5,'सारी दुनिया के'],['b3',.78,'*स्वामी*'],
 ['b4',0,'*भक्त जनों* के संकट'],['b4',.4,'*दास जनों* के संकट'],['b4',.755,'*क्षण में* दूर करे'],
 ['c1',0,'*पल भर में*'],['c1',.22,'मुसीबत दूर?'],['c1',.52,'पर वो तो'],['c1',.7,'और *बड़ा* हो गया!'],
 ['c2',0,'तो *दीया उठाओ*'],['c2',.42,'और *पास जाओ*'],
 ['d1',.1,'*अरे!*'],['d1',.56,'ये तो *मलाई* है!'],
 ['d2',.49,'*देखा?*'],['d2',.64,'डर *पल भर में* दूर!'],
 ['e1',0,'पर दीया तो'],['e1',.42,'*मैंने* उठाया था!'],
 ['e2',0,'और *हिम्मत?*'],['e2',.58,'वो *किसने दी?*'],
];
const cam=(c:C2,x:number,y:number,z:number,r=0)=>{c.rotate(r);c.scale(z,z);c.translate(-x,-y);};
const M=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,talk:talk('mithi',t),...MITHI.aarti,...o});
const D=(t:number,o:Partial<Old>&{L:V,R:V}):Old=>({t,talk:talk('dadi',t),look2:SAREES.aarti,...o});
const mithi=(c:C2,hx:number,hy:number,s:number,o:Girl)=>girl(c,hx,hy+277*s,s,o);
const daadi=(c:C2,hx:number,hy:number,s:number,o:Old)=>dadi(c,hx,hy+338*s,s,o);
const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill();};
function strip(c:C2,s:string,x:number,y:number,z:number,rot:number){c.save();c.translate(x,y);c.rotate(rot);c.font=`${z}px Anton`;const w=c.measureText(s).width/2+36;c.fillStyle=COL.ink;c.fillRect(-w+10,-z*.68+12,w*2,z*1.36);c.fillStyle=COL.yellow;c.fillRect(-w,-z*.68,w*2,z*1.36);c.textAlign='center';c.textBaseline='middle';c.fillStyle=COL.ink;c.fillText(s,0,z*.05);c.restore();}
/** swing of the paw: hits at every ting. And the bell answers */
const TING=cue.ting as number[];
const paw=(t:number)=>{let v=0;for(const h of TING){const u=t-h;if(u>-.22&&u<0)v=-.6+1.6*io((u+.22)/.22);else if(u>=0&&u<.45)v=1-1.6*io(u/.45);else if(u>=.45&&u<.7&&v===0)v=-.6*(1-io((u-.45)/.25));}return v;};
const bellRot=(t:number)=>{let v=0;for(const h of TING){const u=t-h;if(u>=0)v+=.42*Math.exp(-u*1.9)*Math.sin(u*8);}return Math.max(-.7,Math.min(.7,v));};
const waves=(c:C2,x:number,y:number,t:number)=>{for(const h of TING){const u=(t-h)/.5;if(u>0&&u<1){c.globalAlpha=(1-u)*.8;c.strokeStyle='#FFE27A';c.lineWidth=9*(1-u)+2;for(const d of [-1,1]){c.beginPath();c.arc(x,y+90,120+90*u,d>0?-.6:Math.PI-.6,d>0?.6:Math.PI+.6);c.stroke();}c.globalAlpha=1;}}};
/** two palms together, tip up */
const namaste=(c:C2,x:number,y:number,s:number,r=0)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);for(const [d,f] of [[1,SKIN2],[-1,SKIN]] as [number,string][]){c.fillStyle=f;c.beginPath();c.moveTo(d*2,34);c.lineTo(d*20,30);c.quadraticCurveTo(d*24,0,d*13,-30);c.quadraticCurveTo(d*7,-54,0,-52);c.lineTo(0,34);c.fill();}ln(c,[[-1,-46],[-1,30]],2.5,'#A8683F');ln(c,[[-14,8],[-6,-10]],8,SKIN2);c.restore();};
const hand=(c:C2,x:number,y:number,s:number,skin=SKIN)=>{oval(c,x,y,17*s,15*s,skin);for(let i=0;i<3;i++)ln(c,[[x-9*s+i*8*s,y-6*s],[x-7*s+i*8*s,y+6*s]],7*s,i%2?skin:'#DDA377');};
/** big arm for close-ups: sleeve, cream cuff, wrist up to b */
const baazu=(c:C2,a:V,b:V,w:number,f='#E8553A',cuff=f,skin=SKIN,e=.42)=>{const q=(u:number):V=>lerpV(a,b,u);ln(c,[q(e*.8),b],w*.66,skin);c.lineCap='butt';c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...q(e));c.stroke();c.strokeStyle=cuff;c.lineWidth=w*1.06;c.beginPath();c.moveTo(...q(e-.02));c.lineTo(...q(e+.05));c.stroke();c.lineCap='round';};
const chadar=(c:C2)=>{c.fillStyle='rgba(10,8,44,.18)';c.fillRect(-1300,-1700,2600,3400);};

// ---------- the room
/** wall, thing, bell, shrine; then the figures; then the dark */
function kamra(c:C2,t:number,p:number,sh:()=>void,o:{bell?:V,bs?:number,rope?:V,man?:[number,number,number],ros?:number}={}){pujaKona(c,t,p);sh();if(o.man)mandir(c,o.man[0],o.man[1],o.man[2],t,o.ros??.12);if(o.bell){ghanti(c,o.bell[0],o.bell[1],o.bs??1,bellRot(t),o.rope);waves(c,o.bell[0],o.bell[1],t);}}
function cover(c:C2,t:number){const k=t/cue.eyes;c.save();cam(c,0,0,1.0+.05*k);const by:V=[338,-430];
  kamra(c,t,0,()=>saaya(c,10,345,.93+.05*io(k),t,{paw:paw(t),a:.8}),{bell:by,bs:1.05});
  mithi(c,-20,128,1.42,M(t,{L:[-46,-196+Math.sin(t*31)*2],R:[46,-196+Math.sin(t*31+1)*2],bendL:34,bendR:-34,look:[lerp(.1,.95,io(t/.3)),-.85],smile:-.4,brow:2,tilt:.03*Math.sin(t*28)}));
  diya(c,-330,452,1.15,t);c.restore();andhera(c,t,-230,240,880,.82);}
function eyes(c:C2,t:number){const u=t-cue.eyes;c.save();cam(c,0,0,1.0+.08*u);pujaKona(c,t,.3);mithi(c,0,-30,5.0,M(t+.8,{L:[-60,-120],R:[60,-120],look:[lerp(.9,-.6,io(u/.75)),-.75],smile:-.3,brow:2,tilt:.02*Math.sin(t*30)}));c.save();c.beginPath();c.rect(-1200,-1200,2400,2600);c.clip();saaya(c,lerp(560,-330,io(u/.95)),760,1.35,t,{paw:Math.sin(t*7),a:.5,blur:7});c.restore();c.restore();andhera(c,t,-40,330,860,.72);}
function dadiSees(c:C2,t:number){const u=t-(cue.a2[0]-pre),w=io((u-.25)/.16)*(1-io((u-.75)/.16));c.save();cam(c,0,0,1.02+.05*u);kamra(c,t,-.2,()=>saaya(c,430,520,.95,t,{paw:paw(t),a:.7}));daadi(c,-40,-70,3.0,D(t,{L:[-60,-150],R:[60,-150],look:[lerp(.05,.95,w),lerp(.1,-.6,w)],smile:lerp(.5,1.7,io((u-.7)/.2)),tilt:.04*w}));c.restore();andhera(c,t,-120,330,900,.72);}
/** two shot, Mithi has run into Dadi's side; used for a2 and for the first words of the aarti */
function saath(c:C2,t:number,pray:boolean,pass=false){const u=t-(pray?cue.b1[0]-pre:cue.grab),v=t-cue.sath,z=pray?1.14+.05*u:pass?1.75+.09*v:1.0+.05*u,j=pray?1:back(u/.32);c.save();cam(c,pray?20:pass?48:0,pray?10:pass?10:0,z);
  kamra(c,t,.1*u,()=>saaya(c,120,360,1.0+(pray?.04*u:0),t,{paw:paw(t),a:.78}),{bell:[372,-500],bs:.95,man:[-400,420,.82]});
  daadi(c,-110,-40,1.5,D(t,{L:pray?[-82,-214]:[-70,-150],R:pray?[82,-214]:[132,-160],bendL:pray?0:34,bendR:pray?0:-6,look:pray?[0,.5]:[.8,.4],smile:1.3,tilt:pray?0:.07}));if(pray){const w=(x:number,y:number):V=>[-110+x*1.5,-40+(338+y)*1.5];for(const d of [-1,1]){ln(c,[w(d*76,-134),w(d*10,-176)],37,d>0?SKIN2:SKIN);ln(c,[w(d*80,-216),w(d*88,-172),w(d*74,-136)],62,'#1F7F88');}namaste(c,-108,-40+(338-200)*1.5,1.5);}
  const mx=lerp(420,205,j),mt=pray?talk('dadi',t)*.8:0;mithi(c,mx,108,1.32,M(t,{L:pray?[-6,-168]:j>.8?[(86-mx)/1.32,-185]:[-70,-200],R:pray?[8,-168]:[-52,-168],bendL:pray?26:10,bendR:pray?-26:-30,look:pray?[.5,-.7]:[-.6,-.6],smile:pray?.1:-.1,brow:1.8,talk:mt,tilt:pray?0:-.12}));if(pray)namaste(c,mx+1,108+(277-184)*1.32,1.15);
  if(!pray)hand(c,88,228,2.1);
  diya(c,-190,474,1.0,t);c.restore();andhera(c,t,-130,300,900,.74);}
function peek(c:C2,t:number){const u=t-(cue.b2[0]-pre),op=io((u-.05)/.12);c.save();cam(c,0,0,1.02+.05*u);kamra(c,t,.2,()=>saaya(c,250,470,1.02,t,{paw:paw(t),a:.78,lean:.05*Math.sin(t*5)}),{bell:[430,-560],bs:1});mithi(c,-80,-40,2.95,M(t+.4,{L:[-6,-150],R:[8,-150],bendL:40,bendR:-40,look:[lerp(0,.35,op),lerp(.5,-.1,op)],smile:.7,brow:.85,tilt:.09}));namaste(c,-78,-40+(277-172)*2.95,2.6,.04);c.restore();andhera(c,t,-160,360,900,.72);}
function doubt(c:C2,t:number){const u=t-(cue.c1[0]-pre);c.save();cam(c,0,0,1.02+.06*u);kamra(c,t,-.1,()=>saaya(c,60,430,1.08+.12*io(u/1.4),t,{paw:paw(t),a:.8}),{bell:[400,-590],bs:1});mithi(c,-30,-10,2.6,M(t,{L:[-52,-118],R:[lerp(60,112,back(u/.3)),lerp(-130,-216,back(u/.3))],bendL:42,bendR:-20,look:[-.5,-.1],smile:-.3,brow:.4,tilt:-.1}));c.restore();andhera(c,t,-120,340,900,.74);}
/** it comes nearer to the flame and grows up to the ceiling */
function big(c:C2,t:number){const u=t-cue.big,g=io(u/1.1),fr=io((u-.35)/.14);c.save();cam(c,0,0,1.0+.03*u,.012*Math.sin(t*40)*Math.exp(-u*3));kamra(c,t,.1,()=>saaya(c,30,470,lerp(1.0,1.62,g),t,{paw:paw(t),a:.86,lean:.03*Math.sin(t*6)}),{bell:[380,-560],bs:.95,man:[-410,420,.8]});
  daadi(c,-160,30,1.18,D(t,{L:[-60,-140],R:[60,-140],look:[.8,.1],smile:1.6}));const hop=-60*Math.sin(cl((u-.35)/.4)*3.14);mithi(c,150,130+hop,1.3,M(t,{L:lerpV([-60,-130],[-108,-300],fr),R:lerpV([60,-130],[108,-300],fr),bendL:lerp(14,-26,fr),bendR:lerp(-14,26,fr),look:[lerp(-.4,-.1,fr),lerp(0,-1,fr)],smile:lerp(0,-.5,fr),brow:2,tilt:.05*Math.sin(t*36)*fr}));diya(c,-20,474,1.0,t);c.restore();andhera(c,t,0,300,900,.72);}
const lerpV=(a:V,b:V,p:number):V=>[lerp(a[0],b[0],p),lerp(a[1],b[1],p)];
/** old hand gives the lamp into two small ones */
function dena(c:C2,t:number){const u=t-(cue.c2[0]-pre),p=io((u-.2)/.5),q=io((u-.72)/.25);c.save();cam(c,20,0,1.04+.06*u);pujaKona(c,t,0);saaya(c,120,640,1.5,t,{paw:Math.sin(t*4),a:.6,blur:5});chadar(c);const X=lerp(-150,70,p),Y=70-28*Math.sin(p*3.14)+Math.sin(t*3)*3;
  // small hands from the right, sleeve in coral
  baazu(c,[760,470],[190-20*p,206],120,'#CF4630','#CF4630',SKIN2);
  const fing=(x:number,y:number,s:number,f:string,dir:number)=>{oval(c,x,y,84*s,44*s,f,dir*.12);for(let i=0;i<4;i++)ln(c,[[x-dir*30*s,y-16*s+i*15*s],[x-dir*(104-Math.abs(i-1.5)*9)*s,y-30*s+i*14*s]],24*s,i%2?f:'#DDA377');};
  fing(lerp(150,130,p),214,1,SKIN2,1);
  // Dadi: teal shawl, bangle, wrinkles
  const ox=lerp(-150,-190,q)-lerp(0,60,q)+lerp(0,130,p),oy=170+lerp(0,70,q);baazu(c,[ox-760,oy+420],[ox-60,oy+36],148,'#1F7F88','#D8432F',SKIN,.6);ln(c,[[ox-196,oy+158],[ox-242,oy+74]],22,COL.yellow);for(let i=0;i<3;i++)ln(c,[[ox-176+i*26,oy+92-i*13],[ox-160+i*26,oy+110-i*13]],4,SKIN2);
  fing(ox,oy+14,1.28,SKIN,-1);
  diya(c,X+20,Y+88,2.5,t);ln(c,[[X-20,Y+142],[X+60,Y+142]],10,'#7A2E16');
  baazu(c,[700,760],[lerp(230,160,p),240],128);fing(lerp(190,120,p),226,.92,SKIN,1);ln(c,[[lerp(190,120,p)-20,196],[lerp(190,120,p)-58,176-10*q]],25,SKIN);c.restore();andhera(c,t,X+20,Y-40,820,.8);}
function lit(c:C2,t:number){const u=t-cue.muh,g=Math.sin(cl((u-.45)/.3)*3.14);c.save();cam(c,0,0,1.02+.07*u);kamra(c,t,0,()=>saaya(c,300,560,1.3,t,{paw:Math.sin(t*3),a:.8}));mithi(c,-10,-110+g*8,3.4,M(t+.5,{L:[-16,-112],R:[16,-112],bendL:36,bendR:-36,look:[.45,-.35],smile:g>.3?-.5:.1,puff:g*.5,brow:1.7}));diya(c,-10,440,2.0,t);for(const d of [-1,1])hand(c,-10+d*76,462,3.2);c.restore();c.save();c.globalCompositeOperation='lighter';glow(c,-10,300,560,'#FF9A3A',.3);c.restore();andhera(c,t,-10,180,820,.78);}
/** she walks with the low lamp: the thing grows. Then the lamp goes up, the light falls from above and the shadow slides down */
function chalo(c:C2,t:number){const u=t-cue.walk,w=cl(u/(cue.lift-cue.walk)),up=back((t-cue.lift)/.24),fl=t>cue.lift,dn=io((t-cue.lift-.1)/.36);const X=lerp(-165,-20,io(w)),ph=t*11;c.save();cam(c,lerp(0,10,w),fl?-20*dn:0,1.0+.03*u);
  kamra(c,t,lerp(.2,-.4,w),()=>{if(dn<1)saaya(c,lerp(180,250,w),lerp(430,470,dn),lerp(1.15,1.75,io(w)),t,{paw:lerp(Math.sin(t*4),0,dn),a:.86*(1-dn*.25),sy:Math.max(.02,1-dn)});if(dn>0){c.save();c.globalAlpha=.75*dn;oval(c,330,452,150,20,'rgba(40,16,30,.8)');c.restore();}});
  // whatever it is, it sits behind the big brass pot
  const s=1.42,hy=88;daadi(c,-352,40,1.22,D(t,{L:[-60,-140],R:lerpV([128,-158],[62,-146],io((w-.3)/.4)),bendR:-26,look:[.9,-.2],smile:1.3}));
  const Lh:V=fl?lerpV([84,-150],[74,-392],up):[84,-150+Math.sin(ph)*4];mithi(c,X,hy,s,M(t,{run:w<1&&!fl?ph:undefined,L:[fl?-60:-40,fl?-130:-150],R:Lh,bendR:fl?16:-10,look:[.75,fl?-.1:-.6],smile:fl?.3:-.1,brow:fl?1.4:1.9,tilt:fl?0:.02*Math.sin(t*30)}));
  const lx=X+Lh[0]*s,ly=hy+277*s+Lh[1]*s-26;diya(c,lx+6,ly,.95,t);hand(c,lx,ly+22,1.35);
  kalash(c,345,470,1.32);c.restore();andhera(c,t,lx,ly-30,lerp(860,1240,fl?dn:0),lerp(.76,.5,fl?dn:0));}
/** brass pot in the front */
function kalash(c:C2,x:number,y:number,s:number){c.save();c.translate(x,y);c.scale(s,s);oval(c,0,0,70,14,'#7A5520');c.fillStyle='#B98A3A';c.beginPath();c.moveTo(-56,-4);c.bezierCurveTo(-150,-60,-130,-170,-52,-190);c.lineTo(52,-190);c.bezierCurveTo(130,-170,150,-60,56,-4);c.fill();c.fillStyle='#E0B040';c.beginPath();c.moveTo(-50,-10);c.bezierCurveTo(-134,-60,-116,-164,-46,-184);c.lineTo(-6,-184);c.bezierCurveTo(-60,-150,-60,-60,-10,-10);c.fill();ln(c,[[-58,-196],[58,-196]],24,'#D9A83E');ln(c,[[-92,-112],[92,-112]],9,'#8A1F2F');for(let i=-3;i<4;i++)oval(c,i*26,-88,7,7,'#8A1F2F');for(let i=0;i<5;i++){c.save();c.translate(0,-200);c.rotate(-.9+i*.45);c.fillStyle=i%2?'#3F8F55':'#57A868';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-34,-60,0,-128);c.quadraticCurveTo(34,-60,0,0);c.fill();c.restore();}oval(c,0,-236,46,48,'#7A4A24');for(let i=-2;i<3;i++)ln(c,[[i*14,-268],[i*18,-212]],4,'#5A3418');c.restore();}
function pakdi(c:C2,t:number){const u=t-(cue.d1[0]-pre),h=u<.75,sw=Math.exp(-u*2.4)*Math.sin(u*11);c.save();cam(c,20,0,1.03+.05*u+.05*Math.exp(-u*9));const rx=205+sw*30,ry=-150;kamra(c,t,-.4,()=>{glow(c,-120,-300,900,'#FFD98A',.5);},{bell:[215,-640],bs:1.15,rope:[rx,ry+40]});oval(c,60,452,190,24,'rgba(50,20,30,.55)');
  malaiKhadi(c,50,452,1.95,{t,up:1,swing:.02+.12*sw,wide:h?1:.7,look:[-.75,h?-.5:-.15],tilt:-.05+.1*Math.sin(cl((u-.8)/.5)*6.3)});ln(c,[[rx,ry+40],[rx-6,ry+130]],8,'#A8322F');for(let i=-2;i<3;i++)ln(c,[[rx-6,ry+128],[rx-6+i*8,ry+168]],5,'#D8432F');
  if(u<.4)for(let i=0;i<12;i++){const A=i*.524,q=u/.4;ln(c,[[50+Math.cos(A)*(330+80*q),10+Math.sin(A)*(420+80*q)],[50+Math.cos(A)*(400+110*q),10+Math.sin(A)*(500+110*q)]],14*(1-q)+1,'#FFF3DC');}
  diya(c,-400,-330,1.5,t);hand(c,-404,-290,2.3);ln(c,[[-404,-262],[-520,40]],56,SKIN);ln(c,[[-470,-90],[-560,140]],84,'#E8553A');c.restore();andhera(c,t,-240,-200,1250,.5);}
function dono(c:C2,t:number){const u=t-cue.pair;c.save();cam(c,0,0,1.02+.06*u);kamra(c,t,-.3,()=>{});const l=u>.5;mithi(c,-150,-30,2.35,M(t,{L:[-106,-352],bendL:-16,R:[96,-130],look:[.8,.3],smile:1.6,brow:1.1,laugh:l&&t>cue.d1[1],tilt:.08*Math.sin(t*5)}));malai(c,250,462,2.0,{t:t+1,pose:'sit',face:-1,look:[.7,-.4],wide:.3});diya(c,-400,-250,1.3,t);hand(c,-404,-216,2.1);c.restore();andhera(c,t,-200,-60,1200,.5);}
function hansi(c:C2,t:number){const u=t-(cue.d2[0]-pre);c.save();cam(c,0,0,1.02+.05*u);kamra(c,t,.2,()=>{});daadi(c,0,-80+Math.abs(Math.sin(u*9))*7,2.95,D(t,{L:[-60,-150],R:[60,-150],laugh:true,smile:2,tilt:.07*Math.sin(u*6)}));c.restore();andhera(c,t,60,60,1200,.5);}
/** the wall is bright and empty; the cat has only a small dark patch at her feet */
function khali(c:C2,t:number){const u=t-cue.bare;c.save();cam(c,0,0,1.0+.045*u);kamra(c,t,.1*u,()=>glow(c,40,-260,760,'#FFD98A',.5),{bell:[372,-560],bs:.95,man:[-410,420,.8]});daadi(c,-150,0,1.36,D(t,{L:[-60,-140],R:[70,-180],bendR:-40,look:[.8,.1],smile:1.7,tilt:.05}));const s=1.36,hy=100,X=125;const Lh:V=[78,-392];mithi(c,X,hy,s,M(t,{L:[-60,-126],R:Lh,bendR:16,look:[.7,.5],smile:1.6,brow:1}));diya(c,X+Lh[0]*s+4,hy+277*s+Lh[1]*s-26,.95,t);hand(c,X+Lh[0]*s,hy+277*s+Lh[1]*s-4,1.35);oval(c,350,470,92,13,'rgba(50,20,30,.6)');malai(c,350,472,1.2,{t,pose:'sit',face:-1,look:[.5,-.8]});c.restore();andhera(c,t,110,-190,1200,.48);}
function garv(c:C2,t:number){const u=t-(cue.e1[0]-pre),b=back(u/.3);c.save();cam(c,0,0,1.02+.06*u);kamra(c,t,-.2,()=>{},{});const s=2.55,hx=-70,hy=20;const H:V=[lerp(90,128,b),lerp(-170,-338,b)];mithi(c,hx,hy,s,M(t,{L:[-54,-118],R:H,bendL:44,bendR:26,look:[-.35,.05],smile:1.5,brow:.6,tilt:-.08}));const X=hx+H[0]*s,Y=hy+277*s+H[1]*s;diya(c,X+8,Y-44,1.7,t);hand(c,X,Y,2.3);c.restore();andhera(c,t,X*.6,Y,1080,.6);}
function dheere(c:C2,t:number){const u=t-(cue.e2[0]-pre);c.save();cam(c,0,-20,1.03+.07*u);kamra(c,t,.1,()=>{});daadi(c,0,-80,3.35,D(t,{L:[-60,-150],R:[60,-150],look:[lerp(.3,.5,u),.15],smile:1.6,tilt:.05}));c.restore();andhera(c,t,-160,260,900,.7);}
function soch(c:C2,t:number){const u=t-cue.soch,g=io((u-.35)/.25);c.save();cam(c,0,-10,1.03+.07*u);kamra(c,t,.3,()=>{});mithi(c,0,-70,3.55,M(t+.3,{L:[-60,-120],R:[60,-120],look:[lerp(.35,-.95,g),lerp(-.7,-.15,g)],smile:lerp(.1,1.3,io((u-.65)/.25)),brow:1.5,tilt:lerp(.1,-.06,g)}));c.restore();c.save();c.globalCompositeOperation='lighter';glow(c,-420,40,640,'#FFC65A',.4*g);c.restore();andhera(c,t,lerp(120,-260,g),160,900,.68);}
/** the answer: the little figure in the shrine begins to shine, two small hands are folded to it */
function uttar(c:C2,t:number){const u=t-cue.shrine,g=io(u/.45);c.save();cam(c,0,-40,1.0+.07*u);pujaKona(c,t,0);mandir(c,0,350,2.05,t,g);diya(c,-262,236,1.1,t);diya(c,262,236,1.1,t,3);c.save();c.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const v=(t*.5+rnd(i,1))%1;deep1(c,-300+rnd(i,2)*600,180-v*520,6+rnd(i,3)*4,R.sona,g*Math.sin(v*3.14)*.8);}c.restore();for(const d of [-1,1])baazu(c,[d*330,980],[d*24,430],104);namaste(c,0,340,3.0);c.restore();andhera(c,t,0,-20,1000,.62);}
/** last picture: one calm shadow of the three */
function parivar(c:C2,t:number){const u=t-cue.last;c.save();cam(c,0,0,1.0+.04*u);const n=Math.sin(t*1.6)*.02;kamra(c,t,.1,()=>saayaSheet(c,50,400,1.16,.62,1,n,3,g=>{// Dadi, Mithi leaning on her, two ears in the middle
    g.beginPath();g.arc(-190,-640,140,0,7);g.fill();g.beginPath();g.arc(-296,-748,66,0,7);g.fill();g.beginPath();g.moveTo(-420,60);g.bezierCurveTo(-430,-330,-330,-520,-190,-520);g.bezierCurveTo(-20,-520,60,-300,60,60);g.fill();
    g.beginPath();g.arc(250,-500,122,0,7);g.fill();for(const d of [-1,1]){g.lineWidth=44;g.beginPath();g.moveTo(250+d*96,-500);g.quadraticCurveTo(250+d*190,-430,250+d*172,-290);g.stroke();}g.beginPath();g.moveTo(100,60);g.bezierCurveTo(100,-250,170,-390,250,-390);g.bezierCurveTo(340,-390,420,-250,420,60);g.fill();
    g.beginPath();g.ellipse(24,-700,96,78,0,0,7);g.fill();for(const d of [-1,1]){g.beginPath();g.moveTo(24+d*92,-716);g.lineTo(24+d*90,-850+Math.sin(t*4+d)*6);g.lineTo(24+d*12,-764);g.fill();}g.beginPath();g.moveTo(-14,-660);g.lineTo(62,-660);g.bezierCurveTo(90,-560,170,-420,170,60);g.lineTo(-120,60);g.bezierCurveTo(-120,-420,-40,-560,-14,-660);g.fill();}),{man:[-400,420,.82],ros:1,bell:[390,-540],bs:.9});
  daadi(c,-70,-10,1.42,D(t,{L:[-60,-140],R:[116,-176],bendR:-30,look:[.6,.5],smile:1.7,tilt:.13,talk:0}));mithi(c,150,110,1.32,M(t,{L:[-20,-140],R:[26,-140],look:[-.9,-.25],smile:1.5,brow:1,tilt:-.2,talk:0}));malai(c,30,482,1.0,{t,pose:'sit',face:-1,look:[.2,-.4]});diya(c,-190,478,1.0,t);c.restore();andhera(c,t,-120,240,960,.62);}

// ---------- the world made of lamps
let P:Record<string,Pts>|undefined;
const pts=()=>P??(P={jag:sample(JAG),dun:sample(DUN),kamal:sample(KAMAL),naav:sample(NAAV),log:sample(LOG),bojh:sample(BOJH),seedha:sample(SEEDHA),chaand:sample(CHAAND),
  om:letter('ॐ','800 $px Baloo',820,31,(x,y)=>y<-170?R.laal:x>150?R.gulabi:R.sona)});
/** the flame opens into OM */
function om(c:C2,t:number){const u=t-cue.om;raat(c,t,.5);c.save();cam(c,0,60,lerp(1.34,1.04,eo(u/1.5)));const p=pts().om;jalao(c,p,t,u+.12,.95,11.5,1,1,q=>Math.hypot(q.x,q.y)/620*.9);const f=1-eo(u/.35);if(f>0){c.save();c.globalAlpha=f;diya(c,0,150,5+9*u,t);c.restore();}c.restore();c.save();c.globalCompositeOperation='lighter';for(let i=0;i<44;i++){const a=i*.1428,r=560+16*Math.sin(t*3+i),v=back((u-.75-i*.008)/.3);if(v>0)deep1(c,Math.cos(a+t*.12)*r*.84,-60+Math.sin(a+t*.12)*r*.84,8*v,i%3?R.sona:R.gulabi);}c.restore();fall(c,t,16);}
function jag(c:C2,t:number,near:boolean){const u=t-(near?cue.face:cue.jag),v=near?9:u;raat(c,t,.45);c.save();if(near)cam(c,0,-330,lerp(1.8,2.4,io(u/2.1)));else cam(c,0,lerp(-120,-60,io(u/1.9)),lerp(1.32,1.12,io(u/1.9)));const z=near?1.95:1.15;
  c.save();c.globalCompositeOperation='lighter';for(let k=0;k<2;k++)for(let i=0;i<30;i++){const a=i*.2094+t*(k?-.15:.15),r=218+k*58;deep1(c,Math.cos(a)*r,-350+Math.sin(a)*r,(near?6:8)*cl((v-.2-k*.2)/.3),k?R.laal:R.sona,.9);}c.restore();
  tint(c,JAG_T,io((v+.1)/.5));chehra(c,io((v-.45)/.4));jalao(c,pts().jag,t,v+.32,1.05,near?14:10.5,z,1,q=>cl((q.y+640)/1160));c.restore();fall(c,t,22);}
/** from one house of lamps to the whole round world on a lotus */
function dun(c:C2,t:number){const u=t-(cue.b3[0]-pre),L=cue.b4[0]-pre-(cue.b3[0]-pre),k=io(u/(L*.8)),z=2.3*Math.pow(.37/2.3,k);raat(c,t,.35);c.save();c.translate(0,lerp(60,-200,k));c.scale(z,z);c.save();if(k<1)c.globalAlpha=1;c.beginPath();c.arc(0,0,1150,0,7);c.clip();tint(c,DUN_T,io(u/.5));c.restore();jalao(c,pts().dun,t,u+.25,1.9,lerp(11.5,7.6,k),z,1,q=>cl(Math.hypot(q.x,q.y)/1400));jalao(c,pts().kamal,t,u-L*.52,.7,8.5,z);
  c.restore();fall(c,t,14);}
/** water: lines of lamps. h 0 flat .. 1 storm */
function paani(c:C2,t:number,h:number,y0:number,n=6,k=1){c.save();c.globalCompositeOperation='lighter';for(let j=0;j<n;j++){const Y=y0+j*66,A=h*(118-j*6),yy=(x:number)=>Y+Math.sin(x*.0085+t*4.2*lerp(.25,1,h)+j*1.1)*A+Math.sin(x*.019-t*5+j)*A*.32;c.globalCompositeOperation='source-over';c.fillStyle=`rgba(${24+j*4},${58+j*8},${150-j*6},.5)`;c.beginPath();c.moveTo(-700,1000);for(let x=-700;x<=700;x+=30)c.lineTo(x,yy(x));c.lineTo(700,1000);c.fill();c.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const x=-600+i*36+(j%2)*18,y=yy(x);deep1(c,x,y,9.5*k*(1+.15*Math.sin(t*7+i+j)),(i+j)%7===0?R.safed:R.neel,.9-.07*j);}}c.restore();}
function toofan(c:C2,t:number){const u=t-(cue.b4[0]-pre);raat(c,t,.1);c.save();cam(c,0,40,1.02+.04*u,.035*Math.sin(t*2.6));
  // two horns pass behind the waves
  saaya(c,lerp(330,120,cl(u/2.2)),330,.95,t,{paw:Math.sin(t*5),a:.92});const g=c.createRadialGradient(150,-400,60,150,-400,620);g.addColorStop(0,'rgba(99,120,255,.0)');g.addColorStop(1,'rgba(99,120,255,0)');c.fillStyle=g;c.fillRect(-700,-1000,1400,2000);
  baarish(c,t,1);paani(c,t,1,70,2);const bx=-110+30*Math.sin(t*2),by=40+Math.sin(bx*.0085+t*4.2+1.1)*105,r=.32*Math.sin(t*4.2+.6);c.save();c.translate(bx,by);c.rotate(r);c.scale(1.35,1.35);tint(c,NAAV_T);jalao(c,pts().naav,t,9,1,8.5,1.35);jalao(c,pts().log,t,9,1,7,1.35);c.restore();paani(c,t,1,215,5);c.restore();}
const baarish=(c:C2,t:number,a:number)=>{c.save();c.globalCompositeOperation='lighter';for(let i=0;i<80;i++){const v=(t*(1.5+rnd(i,2)*.6)+rnd(i,1))%1,x=-700+rnd(i,3)*1500-v*330,y=-1000+v*1900;for(let k=0;k<3;k++)deep1(c,x+k*7,y-k*32,6-k*1.4,R.neel,a*(.75-k*.2));}c.restore();};
const zameen=(c:C2,y:number,t:number,f=R.hara)=>{c.save();c.globalCompositeOperation='lighter';for(let j=0;j<3;j++)for(let i=0;i<30;i++)deep1(c,-600+i*42+(j%2)*20,y+j*46+Math.sin(i*.7+j)*7,8+Math.sin(t*6+i*2+j),i%5?f:R.sona,.8-.2*j);c.restore();};
function kuli(c:C2,t:number){const u=t-cue.porter;raat(c,t,.12);c.save();cam(c,0,0,1.02+.04*u);saaya(c,lerp(420,330,u/2),420,.92,t,{paw:Math.sin(t*6),a:.92});c.save();c.translate(-60+18*u,410+Math.abs(Math.sin(t*4))*-8);c.rotate(.04*Math.sin(t*4));c.scale(1.3,1.3);tint(c,BOJH_T);jalao(c,pts().bojh,t,u+.5,.5,8.6,1.3);c.restore();zameen(c,440,t);baarish(c,t,1);c.restore();}
/** one ring of light runs over everything; behind it the water is flat, the rain is falling stars, he stands straight */
function kshan(c:C2,t:number){const u=t-cue.kshan,r=eo((u-.18)/.62)*1250;if(r<1240)kuli(c,t);if(r>0){c.save();c.beginPath();c.arc(0,60,r,0,7);c.clip();raat(c,t,.6);c.save();cam(c,0,0,1.04+.03*u);glow(c,-230,-440,480,'#FFF0C0',.4);c.save();c.translate(-230,-440);oval(c,0,0,120,120,'rgba(255,240,200,.8)');oval(c,-34,-30,22,20,'rgba(220,190,130,.5)');oval(c,40,24,30,26,'rgba(220,190,130,.45)');jalao(c,pts().chaand,t,9,1,10);c.restore();
    c.save();c.globalCompositeOperation='lighter';for(let i=0;i<16;i++){const v=(t*.55+rnd(i,1))%1,x=-300+rnd(i,2)*900-v*200,y=-950+v*900;for(let k=0;k<4;k++)deep1(c,x+k*11,y-k*38,8-k*1.7,k?R.sona:R.safed,(1-k*.22)*Math.sin(v*3.14));}c.restore();
    paani(c,t,.05,90,6);c.save();c.translate(-250,70+Math.sin(t*1.8)*5);c.scale(1.05,1.05);tint(c,NAAV_T);jalao(c,pts().naav,t,9,1,8.5,1.05);jalao(c,pts().log,t,9,1,7,1.05);c.restore();oval(c,190,520,470,130,'#1F5A4A');zameen(c,430,t);c.save();c.translate(150,424);c.scale(1.02,1.02);tint(c,SEEDHA_T);jalao(c,pts().seedha,t,9,1,8.6,1.12);c.restore();c.restore();c.restore();
    c.save();c.globalCompositeOperation='lighter';for(let i=0;i<90;i++){const a=i*.0698;deep1(c,Math.cos(a)*r,60+Math.sin(a)*r,17,i%2?R.sona:R.safed);}c.restore();}
  if(u>.12&&u<.42){c.globalAlpha=.55*(1-(u-.12)/.3);c.fillStyle='#FFF3D0';c.fillRect(-600,-1000,1200,2000);c.globalAlpha=1;}}

const S:[number,(c:C2,t:number)=>void][]=[[0,cover],[cue.eyes,eyes],[cue.a2[0]-pre,dadiSees],[cue.grab,(c,t)=>saath(c,t,false)],[cue.sath,(c,t)=>saath(c,t,false,true)],[cue.b1[0]-pre,(c,t)=>saath(c,t,true)],[cue.om,om],[cue.jag,(c,t)=>jag(c,t,false)],[cue.face,(c,t)=>jag(c,t,true)],[cue.b2[0]-pre,peek],[cue.b3[0]-pre,dun],[cue.b4[0]-pre,toofan],[cue.porter,kuli],[cue.kshan,kshan],[cue.c1[0]-pre,doubt],[cue.big,big],[cue.c2[0]-pre,dena],[cue.muh,lit],[cue.walk,chalo],[cue.d1[0]-pre,pakdi],[cue.pair,dono],[cue.d2[0]-pre,hansi],[cue.bare,khali],[cue.e1[0]-pre,garv],[cue.e2[0]-pre,dheere],[cue.soch,soch],[cue.shrine,uttar],[cue.last,parivar]];
const lamps=[cue.om,cue.jag,cue.face,cue.b3[0]-pre,cue.b4[0]-pre,cue.porter,cue.kshan];
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill('#0E0A38');view.add(<Txt text={'.'} fontFamily={'Anton'} opacity={0}/>);view.add(<Txt text={'ॐ'} fontFamily={'Baloo'} fontWeight={800} opacity={0}/>);
  view.add(<Draw fn={c=>{const t=time();let i=S.length-1;while(i>0&&t<S[i][0])i--;c.save();S[i][1](c,t);c.restore();if(!lamps.includes(S[i][0]))grade(c,t,'fire',.4);if(t<cue.eyes)strip(c,'WO KAUN HAI?',0,-692,108,-.03);}}/>);
  const caps=captions(view,CAP,cue,END,545,'Baloo');
  yield* all(time(END,END,linear),caps());
});
