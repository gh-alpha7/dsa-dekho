import {makeScene2D,Txt} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {dadi,girl,SAREES,MITHI,Girl,Old,ln,mc,SKIN} from './people';
import {malai,chidiya,chidiyaSaamne,nani,phone} from './family';
import {chhat,papad,naniGhar,grade} from './sets';
import {C2,V,W,G,M,M2,K,F,line,oval,poly,wall,kinara,suraj,chaand,ped,jhopdi,pahaad,bajra,khet,pakshi,mukh,insaan,machan} from './bhitti';
const cue=C as any,END=cue.end as number,pre=.12;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const env=(t:number)=>{const i=t*25,k=Math.floor(i),e=cue.env;return cl(lerp(e[k]??0,e[k+1]??0,i-k)*1.05);};
const talk=(who:string,t:number)=>{for(const [a,b,w] of cue.talk)if(w===who&&t>=a&&t<=b)return env(t);return 0;};
const CAP:Cap[]=[
 ['a1',0,'अरे!'],['a1',.31,'तुम्हारे *मुँह से*'],['a1',.65,'*चिड़िया* निकली?'],
 ['a2',0,'मैंने तो *बस कहा*'],['a2',.38,'*नानी को* फ़ोन...'],['a2',.87,'*कल!*'],
 ['a3',0,'*इसी कल ने*'],['a3',.42,'एक *किसान को*'],['a3',.68,'*रुला दिया!*'],
 ['b1',0,'*बाजरा* पक गया था'],['b1',.33,'पत्नी बोली, जाओ'],['b1',.55,'*चिड़िया भगाओ!*'],['b1',.72,'वो बोला'],['b1',.89,'*कल!*'],
 ['b2',0,'और *अगले दिन?*'],
 ['b3',0,'फिर बोला'],['b3',.385,'*कल!*'],['b3',.52,'*हर कल* पर'],['b3',.75,'और *चिड़ियाँ!*'],
 ['c1',0,'जिस दिन वो'],['c1',.39,'*सच में* गया...'],
 ['c2',0,'*एक दाना भी* नहीं बचा?'],
 ['d2',0,'*खेत तो* फिर'],['d2',.32,'उग जाता है, मीठी'],['d2',.67,'*बीता दिन* नहीं'],
 ['e1',0,'तो...'],['e1',.37,'*नानी को* फ़ोन'],['e1',.8,'*कब?*'],
 ['e2',0,'*अभी!*'],['e2',.34,'नानी!'],['e2',.62,'मैं...'],['e2',.8,'*मीठी!*'],
];
const cam=(c:C2,x:number,y:number,z:number,r=0)=>{c.rotate(r);c.scale(z,z);c.translate(-x,-y);};
function strip(c:C2,s:string,x:number,y:number,z:number,rot:number){c.save();c.translate(x,y);c.rotate(rot);c.font=`${z}px Anton`;const w=c.measureText(s).width/2+34;c.fillStyle=COL.ink;c.fillRect(-w+10,-z*.68+12,w*2,z*1.36);c.fillStyle=COL.yellow;c.fillRect(-w,-z*.68,w*2,z*1.36);c.textAlign='center';c.textBaseline='middle';c.fillStyle=COL.ink;c.fillText(s,0,z*.05);c.restore();}

// ---------- the roof
const KAL='कल',DX=-150,DY=452,MX=196,MY=476,S=.98;
const Mi=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,talk:talk('mithi',t),...MITHI.chhat,...o});
const Da=(t:number,o:Partial<Old>&{L:V,R:V}):Old=>({t,talk:talk('dadi',t),look2:SAREES.chhat,...o});
const HL:V=[-52,-116],HR:V=[52,-116];
/** Mithi's mouth in her own units */
const muhPe=(t:number,lk:V):V=>[lk[0]*8,-240+Math.sin(t*2.6)*2.5+lk[1]*3];
/** a wide open mouth with the bird in it. b 0..1: how far it is out */
function muhMein(c:C2,x:number,y:number,s:number,t:number,lk:V,b:number,o:any={}){const [mx,my]=muhPe(t,lk);c.save();c.translate(x,y);c.scale(s,s);oval(c,mx,my+3,35,33,'#5A1020');oval(c,mx,my+26,20,8,'#E4705F');c.strokeStyle='#B4553F';c.lineWidth=4.5;c.beginPath();c.ellipse(mx,my+3,35,33,0,0,7);c.stroke();chidiyaSaamne(c,mx,my+lerp(6,0,b),lerp(.34,.5,b),{t,wings:b>.6?cl((b-.6)*2.5):0,open:.4+.5*Math.sin(t*14),squash:.5*Math.sin(t*17),look:[Math.sin(t*4)*.5,-.2],...o});c.restore();}
/** both hands over the mouth, seen against the face; q 0..1 how far they are there, gap opens them in the middle */
function haathMuh(c:C2,x:number,y:number,s:number,t:number,lk:V,q:number,y0=-170,gap=0,shake=0){const [mx,my]=muhPe(t,lk),E='#B87848';c.save();c.translate(x,y);c.scale(s,s);for(const d of [-1,1]){const hx=lerp(d*70,mx+d*(17+gap),q),hy=lerp(y0,my+3+d*1.5,q)+shake*d,r=d*lerp(.9,.35,q),wx=hx+Math.cos(r)*d*6-Math.sin(r)*14,wy=hy+Math.sin(r)*d*6+Math.cos(r)*14,ex=d*lerp(66,68,q),ey=lerp(-150,-146,q);
    ln(c,[[ex,ey],[wx,wy]],25,E);ln(c,[[d*36,-190],[ex,ey]],30,MITHI.chhat.frock!);ln(c,[[ex,ey],[wx,wy]],20,SKIN);oval(c,ex,ey,15,15,MITHI.chhat.frock!);
    c.save();c.translate(hx,hy);c.rotate(r);oval(c,d*2,2,21,18,E);oval(c,d*2,2,18.5,15.5,SKIN);for(let i=0;i<4;i++){const Y=-11+i*7.4;ln(c,[[d*4,Y],[-d*(16-Math.abs(i-1.3)*2),Y-1]],9.5,E);}for(let i=0;i<4;i++){const Y=-11+i*7.4;ln(c,[[d*6,Y],[-d*(16-Math.abs(i-1.3)*2),Y-1]],6.6,SKIN);}c.restore();}c.restore();}
/** Dadi's forearm once more with an edge, so that it does not melt into the wall. h, bend as in dadi() */
function baazu(c:C2,h:V,bend:number){c.save();c.translate(DX,DY);c.scale(S,S);const a:V=[78,-228+Math.sin(cue._t*1.7)*3],dx=h[0]-a[0],dy=h[1]-a[1],d=Math.hypot(dx,dy)||1,e:V=[(a[0]+h[0])/2-dy/d*bend,(a[1]+h[1])/2+dx/d*bend],p:number[][]=[];for(let i=0;i<=8;i++){const q=.56+.44*i/8;p.push([(1-q)*(1-q)*a[0]+2*q*(1-q)*e[0]+q*q*h[0],(1-q)*(1-q)*a[1]+2*q*(1-q)*e[1]+q*q*h[1]]);}ln(c,p,30,'#A96B42');ln(c,p,24,SKIN);oval(c,h[0],h[1],20,20,'#A96B42');oval(c,h[0],h[1],17,17,SKIN);c.restore();}
/** Mithi's forearm with an edge, for the hand that holds the phone at her ear; girl's foot at x,y */
function kohni(c:C2,x:number,y:number,h:V,bend:number){c.save();c.translate(x,y);c.scale(S,S);const a:V=[36,-190],dx=h[0]-a[0],dy=h[1]-a[1],d=Math.hypot(dx,dy)||1,e:V=[(a[0]+h[0])/2-dy/d*bend,(a[1]+h[1])/2+dx/d*bend],p:number[][]=[];for(let i=0;i<=8;i++){const q=.5+.5*i/8;p.push([(1-q)*(1-q)*a[0]+2*q*(1-q)*e[0]+q*q*h[0],(1-q)*(1-q)*a[1]+2*q*(1-q)*e[1]+q*q*h[1]]);}ln(c,p,25,'#B87848');oval(c,h[0],h[1],17,17,'#B87848');ln(c,p,20,SKIN);oval(c,h[0],h[1],14.5,14.5,SKIN);c.restore();}
/** an open hand, fingers up */
function panja(c:C2,x:number,y:number,s:number,rot:number){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);for(const [w,f] of [[14,'#A96B42'],[9,SKIN]] as [number,string][]){for(let i=0;i<4;i++)ln(c,[[-12+i*8,-10],[-19+i*13,-44+Math.abs(i-1.4)*5]],w,f);ln(c,[[-14,4],[-34,-12]],w,f);oval(c,0,0,w>10?23:20,w>10?22:19,f);}c.restore();}
/** feathers and small lines when it pops out */
function phurr(c:C2,x:number,y:number,u:number,s=1){if(u<0||u>.7)return;c.save();c.translate(x,y);c.scale(s,s);for(let i=0;i<11;i++){const a=i*.571+.2,g=eo(u/.4);c.globalAlpha=1-cl((u-.2)/.45);if(i%2)ln(c,[[Math.cos(a)*(70+60*g),Math.sin(a)*(70+60*g)],[Math.cos(a)*(90+130*g),Math.sin(a)*(90+130*g)]],9*(1-g*.6),'#FFFFFF');else{c.save();c.translate(Math.cos(a)*170*g,Math.sin(a)*150*g+u*u*200);c.rotate(a+u*5);oval(c,0,0,22,8,'#FFC21F');c.restore();}}c.restore();}
const fin=(c:C2,t:number)=>grade(c,t,'day',.7);
const headY=(t:number)=>-277+Math.sin(t*2.6)*2.5-88;
type RO={p?:number,d?:Partial<Old>&{L:V,R:V}|null,m?:Partial<Girl>&{L:V,R:V}|null,cat?:()=>void,over?:()=>void,mx?:number,my?:number};
function roof(c:C2,t:number,o:RO){chhat(c,t,o.p??0);papad(c,330,392,.62);c.fillStyle='#B8436A';c.beginPath();c.ellipse(DX,DY-20,232,44,0,0,7);c.fill();c.strokeStyle='#FFE1A0';c.lineWidth=7;c.beginPath();c.ellipse(DX,DY-20,214,36,0,0,7);c.stroke();
  if(o.d!==null)dadi(c,DX,DY,S,Da(t,o.d??{L:[-58,-120],R:[60,-118]}));if(o.m!==null){c.fillStyle='rgba(90,40,20,.25)';c.beginPath();c.ellipse(o.mx??MX,(o.my??MY)-2,74,15,0,0,7);c.fill();girl(c,o.mx??MX,o.my??MY,S,Mi(t,o.m??{L:HL,R:HR}));}o.cat?.();o.over?.();}
// 1 cover: the bird is already half out
function cover(c:C2,t:number){const u=t-cue.nikli,s=3.3,mx=120,my=900,out=u>0;const lk:V=out?[lerp(0,.35,eo(u/.3)),lerp(0,-1,eo(u/.3))]:[0,.35];
  c.save();const sh=out?Math.exp(-u*7)*Math.sin(u*60)*9:Math.sin(t*46)*2.4;const zz=io((t-cue.baithi)/1.1);cam(c,lerp(lerp(6,20,io(t/3)),-20,zz),lerp(lerp(8,-6,io(t/3)),40,zz),1.0+.05*io(t/2.6)+.17*zz);c.save();c.scale(1.35,1.35);c.translate(60,120);chhat(c,t,.2);c.restore();
  dadi(c,-318,880,2.35,Da(t,{L:[-60,-130],R:[96,-150],bendR:-50,look:[1,out?-.6:-.1],smile:.4,tilt:.1,talk:out?talk('dadi',t):Math.max(.5,talk('dadi',t))}));
  c.save();c.translate(sh,0);girl(c,mx,my,s,Mi(t,{L:out?[-56,-126]:[-58,-140],R:out?[96,-206]:[62,-146],look:lk,puff:out?0:.75,brow:2,smile:.4,talk:out?.5:0,tilt:0}));if(!out)muhMein(c,mx,my,s,t,lk,.62+.38*io(t/cue.nikli));c.restore();
  if(out){const [a,b]=muhPe(t,lk),sx=mx+a*s,sy=my+b*s,q=eo(u/.95),hx=mx+16,hy=my+headY(t)*s-34,a2=q*6.6;const x=lerp(sx,hx,q)+Math.sin(a2)*200*Math.sin(q*3.14),y=lerp(sy,hy,q)-Math.sin(q*3.14)*130;chidiya(c,x,y,lerp(1.5,1.25,q),q>.985?{t,word:KAL,open:u>1.2&&u<1.4?1:0}:{t,fly:t*30,word:KAL,face:Math.cos(a2)>0?1:-1});phurr(c,sx,sy,u,1.5);}
  c.restore();fin(c,t);if(t<cue.nikli+.02){strip(c,'MUH SE',-60,-664,136,-.03);strip(c,'CHIDIYA?!',20,-498,136,-.03);}}
// 2 who, me?
function maine(c:C2,t:number){const u=t-(cue.a2[0]-pre),sh=eo(u/.25);c.save();cam(c,lerp(40,60,io(u/1.5)),lerp(128,118,io(u/1.5)),lerp(1.62,1.86,io(u/1.5)));roof(c,t,{p:.1+.1*u,d:{L:[-58,-120],R:[60,-150],look:[1,-.25],smile:.6,tilt:.08},m:{L:[lerp(-52,-104,sh),lerp(-116,-196,sh)],R:[lerp(52,104,sh),lerp(-116,-196,sh)],bendL:24,bendR:-24,look:[-.85,-.05],smile:.8,brow:1.9,tilt:.05*Math.sin(t*3)},cat:()=>malai(c,392,446,.62,{t,pose:'peek',face:-1,look:[.9,-.9],wide:1}),over:()=>chidiya(c,MX+8,MY+headY(t)*S-10,.62,{t,word:KAL,face:-1,open:Math.sin(t*9)>.6?1:0})});c.restore();fin(c,t);}
// 3 the phone nobody rang
function fon(c:C2,t:number){const u=t-cue.fon;c.save();cam(c,0,lerp(30,-10,io(u/1.6)),1.0+.09*u);c.fillStyle='#D99F6C';c.fillRect(-1100,-1500,2200,3000);c.strokeStyle='rgba(120,60,30,.25)';c.lineWidth=9;for(let i=-3;i<4;i++){ln(c,[[i*330-60,-1200],[i*330+60,1400]],7,'rgba(120,60,30,.22)');ln(c,[[-900,i*330+20],[900,i*330-30]],7,'rgba(120,60,30,.22)');}
  c.fillStyle='#B8436A';c.beginPath();c.roundRect(-470,-560,900,1500,60);c.fill();c.strokeStyle='#FFE1A0';c.lineWidth=18;c.beginPath();c.roundRect(-430,-520,820,1420,44);c.stroke();for(let i=0;i<9;i++)for(let j=0;j<6;j++)oval(c,-340+j*132,-450+i*150,10,10,'#FFB9D2');
  c.save();c.translate(16,24);c.globalAlpha=.3;c.fillStyle='#3A0A20';c.translate(-10,-30);c.rotate(-.1);c.beginPath();c.roundRect(-226,-412,452,824,60);c.fill();c.restore();phone(c,-10,-40,3.55,-.1,t,0);
  const hop=t*2.2,x=lerp(330,176,io(u/1.1)),y=-330-Math.abs(Math.sin(hop*3.14))*50*(1-io((u-.9)/.3));chidiya(c,x,y,1.9,{t,word:KAL,face:-1,rot:u>1.1?-.3*Math.max(0,Math.sin((u-1.1)*14)):0,open:.2});
  c.restore();fin(c,t);}
// 4 and out comes another
function kal0(c:C2,t:number){const u=t-(cue.kal0),k=t-(cue.a2[0]+3.3),s=3.1,mx=-10,my=lerp(840,820,u),lk:V=k>.12?[.5,-.9]:[-.2,.1];c.save();cam(c,0,0,1.0+.05*u);c.save();c.scale(1.4,1.4);c.translate(-90,120);chhat(c,t,.4);c.restore();
  girl(c,mx,my,s,Mi(t,{L:[-70,-120],R:[70,-120],look:lk,smile:.6,brow:k>.1?2:1,talk:k>.1?.4:talk('mithi',t)}));chidiya(c,mx-30,my+headY(t)*s-52,1.55,{t,word:KAL,rot:k>0?-.12:0,open:k>0?1:0,wide:1});
  if(k>-.06&&k<.12)muhMein(c,mx,my,s,t,lk,cl((k+.06)/.18));if(k>=.12){const [a,b]=muhPe(t,lk),sx=mx+a*s,sy=my+b*s,q=eo((k-.12)/.7);chidiya(c,lerp(sx,330,q),lerp(sy,-560,q)-60*Math.sin(q*3.14),lerp(1.4,1.7,q),{t,fly:t*30,word:KAL,face:1,rot:-.3});phurr(c,sx,sy,k-.12,1.5);}
  c.restore();fin(c,t);}
// 5 the cat jumps and misses
function chook(c:C2,t:number){const u=t-cue.chook,q=cl((u-.02)/.42),x=lerp(-330,150,q),y=470-Math.sin(q*3.14)*600;c.save();cam(c,lerp(-10,20,io(u/.6)),70,1.3);roof(c,t,{p:.2,d:{L:[-70,-180],R:[80,-190],look:[.4,-.7],smile:.8,brow:2} as any,m:{L:[-90,-230],R:[90,-236],look:[-.6,-.7],smile:.5,brow:2},over:()=>{c.save();c.translate(x,y);c.rotate(lerp(-.6,.7,q));malai(c,0,60,.92,{t,pose:'walk',phase:1.2,face:1,look:[.6,-1],wide:1});c.restore();chidiya(c,lerp(-90,60,q),lerp(-240,-500,eo(q)),.72,{t,fly:t*32,word:KAL,face:1});chidiya(c,MX+8+Math.sin(t*7)*60,-10-u*160,.66,{t,fly:t*31+1,word:KAL,face:-1});}});c.restore();fin(c,t);}
// 6 the secret
function raaz(c:C2,t:number){const u=t-(cue.a3[0]-pre);c.save();cam(c,lerp(-142,-138,u),lerp(122,114,u),2.95+.2*u);roof(c,t,{p:0,d:{L:[-60,-120],R:[134,-246],bendR:-34,look:[.55,-.05],smile:.8,tilt:.1},m:{L:HL,R:HR,look:[-1,-.1],smile:.4,brow:1.7},over:()=>{baazu(c,[134,-246],-34);panja(c,DX+134*S,DY-252*S,.8,.15+.12*Math.sin(t*6));chidiya(c,DX-14,DY-(338+92)*S,.5,{t,word:KAL,open:u>.6?1:0});}});c.restore();fin(c,t);}
// 7 up into the sky, and the sky is a wall
function udaan(c:C2,t:number){const u=t-cue.udi,q=io(u/.58),y=lerp(-1400,1300,q);c.save();c.translate(0,900*q);chhat(c,t,0);c.restore();c.save();c.beginPath();c.rect(-600,-1100,1200,y+1100);c.clip();wall(c);for(let i=0;i<9;i++)pakshi(c,-400+i*110+Math.sin(i)*60,lerp(-900,500,q)-rnd(i,3)*700,.42,{t,fly:t*24+i,face:1,rot:-.5});c.restore();for(let i=-5;i<6;i++){poly(c,[[i*120-60,y-6],[i*120,y+70],[i*120+60,y-6]],W);}
  const by=lerp(330,-60,q);if(y>by)pakshi(c,0,by,2.7,{t,fly:t*26,rot:-.55,word:KAL});else chidiya(c,0,by,2.7,{t,fly:t*26,rot:-.55,word:KAL});for(let i=0;i<9;i++){const X=-480+i*120,Y=((t*2600+i*420)%2000)-1000;line(c,[[X,Y],[X,Y+190]],6,y>Y?'#C98A5E':'#FFFFFF');}}
// 8 he cried
function rula(c:C2,t:number){const u=t-cue.rula;c.save();cam(c,0,lerp(-20,10,io(u/2)),1.0+.045*u);wall(c);for(let i=0;i<7;i++){const x=-450+i*150;bajra(c,x,760,900+60*rnd(i,3),i*9+2,t,1.01);}
  c.save();c.translate(0,20+Math.sin(t*9)*5);c.scale(6.3,6.3);line(c,[[0,40],[0,66]],26,F);poly(c,[[-82,60],[82,60],[0,170]],W);for(let i=0;i<4;i++)line(c,[[-58+i*13,70+i*20],[58-i*13,70+i*20]],4,M);mukh(c,{t,look:[Math.sin(t*2)*.15,.35],brow:2.4,smile:-1,open:.35+.35*Math.abs(Math.sin(t*7)),tear:1,shut:u>.5&&u<1.0,tilt:.04*Math.sin(t*4)});c.restore();
  for(const [x,y,k,f] of [[-150,-506,0,1],[166,-500,1,-1]] as number[][])pakshi(c,x,y+Math.sin(t*3+k)*4,1.35,{t,face:f,word:KAL,peck:.25*Math.max(0,Math.sin(t*6+k*2))});const v=u/1.9;pakshi(c,lerp(-700,640,v),-690+Math.sin(t*4)*20,1.1,{t,fly:t*22,word:KAL});c.restore();kinara(c,t);}

// ---------- the tale, painted on the wall
const bhuk=(x:number,i:number,a:number)=>cl(a*1.35-rnd(Math.floor(x/46)+90,i+2)*.35);
function pakaa(c:C2,t:number){const u=t-(cue.b1[0]-pre),z=io(u/2.2);c.save();cam(c,lerp(-60,40,z),lerp(80,-10,z),lerp(1.34,1.02,z));wall(c);suraj(c,250,-560,92,t);pahaad(c,-150,-u*14);jhopdi(c,-330,-80,1);ped(c,-150,-80,.8,t);machan(c,250,-250,.44,{t,look:[0,-.6],shut:true,smile:.8});
  khet(c,t,0,860,5,250,620,()=>0,{glint:(u*.62)%1.2});const v=cl(u/2);pakshi(c,lerp(-640,-150,v),-330+Math.sin(t*4)*20,.8,{t,fly:t*20,word:KAL});c.restore();kinara(c,t);}
function patni(c:C2,t:number){const u=t-cue.patni,jq=io((u-.6)/.3),wag=Math.sin(t*17)*jq;c.save();cam(c,lerp(-30,16,io(u/2.4)),lerp(16,0,io(u/2)),1.02+.05*u);wall(c);pahaad(c,-250,30);machan(c,262,-150,.94,{t,look:[-.7,-.2],shut:u<1.5,smile:.7,brow:u<1.5?1:.4});khet(c,t,230,300,2,300,330,()=>0);
  insaan(c,-210,470,2.15,{t,kind:'patni',look:[u<.6?.9:.85,-.35],talk:0,open:talk('dadi',t),brow:.2,smile:.2,L:[lerp(-64,-96,jq),lerp(-150,-250,jq)-24*wag],R:[lerp(90,140,eo((u-.5)/.3)),lerp(-160,-262,eo((u-.5)/.3))+16*wag],bR:-6,tilt:.05*wag} as any);
  khet(c,t,700,860,2,420,500,()=>0);for(let i=0;i<4;i++){const a=t*1.7+i*1.57;pakshi(c,-40+Math.cos(a)*400,-560+Math.sin(a)*110,.72+.12*Math.sin(a),{t,fly:t*22+i*2,face:Math.sin(a)<0?1:-1,word:KAL});}c.restore();kinara(c,t);}
/** he yawns, and the word flies out */
function jamhai(c:C2,t:number){const u=t-cue.kal1a,k=t-cue.kal1,y=k<0?io((u-.35)/.5):1-io((k-.25)/.3)*.9;c.save();cam(c,lerp(-30,60,io((k+.1)/.6)),70,1.06+.03*u);wall(c);suraj(c,340,-600,80,t);for(let i=0;i<8;i++)bajra(c,-430+i*124,980,760+70*rnd(i,4),i*5+1,t,0);
  poly(c,[[-700,300],[700,240],[700,300],[-700,360]],W);for(let i=0;i<11;i++)line(c,[[-520+i*110,338-i*6],[-520+i*110,302-i*6]],8,M);oval(c,-300,214,250,100,'#E8961A');
  poly(c,[[-60,130],[-90,300],[620,240]],W);for(let i=0;i<4;i++)line(c,[[60+i*110,170+i*16],[40+i*110,274-i*6]],10,M);
  c.save();c.translate(-190,40);c.rotate(-.2);c.scale(5.3,5.3);mukh(c,{t,shut:y>.35||k>.5,open:Math.max(y*1.15,k>.5?0:talk('dadi',t)*.4),brow:1.8,smile:.7,look:[.3,-.1]});c.restore();const a=Math.sin(t*2.5)*.06;line(c,[[-70,330],[-420,440],[-470,90+a*100]],66,F);
  if(k>0){const q=eo(k/.8);pakshi(c,lerp(-110,280,q),lerp(180,-300,q)-Math.sin(q*3.14)*90,lerp(.7,2.2,q),{t,fly:t*24,rot:-.35*(1-q*.4),word:KAL});phurr(c,-110,180,k,1.6);}c.restore();kinara(c,t);}
/** the first bird eats */
const chonchKhet=(c:C2,t:number,u:number,n:number)=>{const P:[number,number,number,number][]=[[-300,900,1210,3],[60,940,1330,11],[390,920,1230,19]];for(const [x,y,h,k] of P)bajra(c,x,y,h,k,t,n>1?cl(u*.62+.1):k===11?cl(u*.75):0);for(let b=0;b<n;b++){const X=[60,-300,390,60,-300][b],top=[-790,-650,-690,-520,-380][b],f=b%2?-1:1,in0=eo((u-b*.16)/.28),pk=Math.max(0,Math.sin(t*19+b*2));pakshi(c,lerp(X-f*700,X-f*150,in0),lerp(top-300,top+60+u*70,in0),n>1?1.5:2.0,{t,face:f,word:KAL,fly:in0<.98?t*26:undefined,peck:in0>=.98?pk:0});if(in0>.95)for(let i=0;i<9;i++){const v=(t*1.7+i/9+b*.3)%1,g=rnd(i,b+4);oval(c,X-f*(10+v*(90+g*150)),top+90+u*70-Math.sin(v*3.14)*110*g+v*v*760,13,13,i%3?G:'#FFE27A');}}};
function chug(c:C2,t:number){const u=t-cue.chug;c.save();cam(c,30,lerp(-60,-30,u),1.05+.08*u);wall(c);chonchKhet(c,t,u,1);c.restore();kinara(c,t);}
function hath(c:C2,t:number){const u=t-(cue.b2[0]-pre),q=io((u-.45)/.35);c.save();cam(c,lerp(186,190,u),lerp(216,208,u),3.3+.14*u);roof(c,t,{p:.3,d:null,m:{L:[-70,-170],R:[70,-170],chhupa:2,look:[-.6,lerp(-.1,-.6,q)],smile:.4,brow:2},cat:()=>malai(c,84,446,.62,{t,pose:'sit',face:1,look:[.5,-1],wide:1}),over:()=>{haathMuh(c,MX,MY,S,t,[-.6,lerp(-.1,-.6,q)],q);chidiya(c,MX-22,MY+headY(t)*S-10,.56,{t,word:KAL,open:Math.sin(t*12)>.3?1:0,rot:.1*Math.sin(t*8)});chidiya(c,MX+96,MY-190*S-26,.42,{t,word:KAL,face:-1});}});c.restore();fin(c,t);}
/** days go round above him */
function dinRaat(c:C2,t:number){const u=t-(cue.b3[0]-pre),a=u*3.3-.6,night=.5-.5*Math.cos(Math.max(0,a+.9));c.save();cam(c,0,0,1.02+.03*u);wall(c);for(let q=0;q<2;q++){const b=-1.57+(q?3.14:0)+a;const X=Math.cos(b)*430,Y=60+Math.sin(b)*620;if(q)chaand(c,X,Y,74);else suraj(c,X,Y,84,t);}c.globalAlpha=.34*night;c.fillStyle='#1E1440';c.fillRect(-1200,-1200,2400,2400);c.globalAlpha=1;pahaad(c,140,u*10);const k=t-cue.kal2;machan(c,-30,110,1.62,{t,shut:k<-.4||k>.4,open:talk('dadi',t)*(k>-.1?1:.2),smile:.8,look:[.2,-.5],brow:1.3});khet(c,t,760,900,2,360,430,(x,i)=>bhuk(x,i,.22));
  if(k>0)for(let i=0;i<3;i++){const q=eo((k-i*.09)/.6);if(q<=0)continue;pakshi(c,lerp(-214,-330+i*330,q),lerp(24,-470-(i%2)*110,q),lerp(.3,1.35,q),{t,fly:t*25+i*2,word:KAL,face:i?1:-1,rot:i?-.2:.2});}c.restore();kinara(c,t);}
function harKal(c:C2,t:number){const u=t-cue.har;c.save();cam(c,30,lerp(-90,-30,io(u)),1.02+.07*u);wall(c);chonchKhet(c,t,u+.05,5);c.restore();kinara(c,t);}
/** the flock over the whole field, first a swirl, then a cloud that covers everything */
function jhund(c:C2,t:number){const u=t-cue.aur,D=cue.badal-cue.aur,p=cl(u/D),v=t-cue.badal;c.save();cam(c,0,lerp(-10,-60,p),lerp(1.12,1.0,io(p)));wall(c);suraj(c,-270,-600,80,t);pahaad(c,-170,0);machan(c,270,-290,.4,{t,shut:true,smile:.8,open:.5+.5*Math.sin(t*3)});khet(c,t,-20,860,5,230,560,(x,i)=>bhuk(x,i,cl(p*1.12-(i%2)*.05)));
  for(let i=0;i<70;i++){const q=(u*.95+rnd(i,2))%1;c.globalAlpha=Math.min(1,p*3)*(1-q*q);oval(c,-500+rnd(i,1)*1000+Math.sin(q*6+i)*60,700-q*1100-rnd(i,3)*300,9,9,G);}c.globalAlpha=1;
  const n=Math.floor(lerp(10,120,p*p));for(let i=0;i<n;i++){const a=t*(1.5+rnd(i,3)*.9)+i*2.4,R=140+rnd(i,4)*430,x=Math.cos(a)*R*1.05,y=-190+Math.sin(a)*R*(.55+.5*p)+rnd(i,5)*260*p,s=.3+rnd(i,6)*.4;pakshi(c,x,y,s,{t,fly:t*23+i*1.7,face:Math.sin(a)<0?1:-1,word:s>.5?KAL:undefined});}
  if(v>0){const w=cl(v/.8);for(let i=0;i<190;i++){const d=i%2?1:-1,q=cl((w*1.5-rnd(i,7)*.5));if(q<=0)continue;const s=lerp(.6,1.9+rnd(i,8)*1.3,q),X=(rnd(i,9)-.5)*1250,Y=lerp(1200,-900+rnd(i,10)*1800,eo(q))+Math.sin(t*6+i)*20;pakshi(c,X+d*(1-q)*300,Y,s,{t,fly:t*22+i*2.1,face:d,word:KAL,rot:-.25*d,f:i%7===0?'#F3DDB4':W});}}
  c.restore();kinara(c,t);}
/** the day he really went */
function chala(c:C2,t:number){const u=t-(cue.c1[0]-pre),st=t-cue.ruka,go=Math.min(u,cue.ruka-cue.c1[0]+pre),wk=go*9,on=st<0;c.save();cam(c,lerp(-40,30,io(u/2.4)),0,lerp(1.0,1.22,io((u-.7)/1.6)));wall(c);suraj(c,-290,-560,92,t);pahaad(c,190,-go*60);for(let i=0;i<4;i++)ped(c,((i*420-go*210+3000)%1680)-840,240,1.15,t,i);oval(c,0,1240,1500,820,M2);for(let i=0;i<14;i++){const x=((i*110-go*330+3300)%1540)-770;line(c,[[x,474+rnd(i,2)*40],[x+36,470+rnd(i,2)*40]],7,'#C98A5E');}
  const Y=462-(on?Math.abs(Math.sin(wk))*16:0);insaan(c,-10,Y,2.35,{t,walk:on?wk:undefined,look:[on?.8:.9,on?-.15:.15],brow:on?.3:2.6,smile:on?1.1:-.4,open:on?0:.55,wide:!on,lean:on?-.05:.03,L:on?[-20,-150+18*Math.sin(wk*2)]:[-60,-120],R:on?[56,-150-26*Math.sin(wk*2)]:[70,-118],bL:14,bR:-14});
  // the drum on his chest and the stick
  c.save();c.translate(-10,Y);c.scale(2.35,2.35);line(c,[[-34,-214],[30,-140]],5,G);oval(c,24,-134,36,26,G);oval(c,24,-134,27,19,W);for(let i=0;i<6;i++)oval(c,24+Math.cos(i*1.05)*31,-134+Math.sin(i*1.05)*22,3,3,M);line(c,on?[[56,-150-26*Math.sin(wk*2)],[34,-138-20*Math.max(0,Math.sin(wk*2))]]:[[70,-118],[84,-80]],7,W);oval(c,on?56:70,on?-150-26*Math.sin(wk*2):-118,11,11,F);c.restore();
  const q=cl(u/2);pakshi(c,lerp(430,250,q),lerp(-220,-300,q),1.2,{t,fly:t*20,face:-1,word:KAL});c.restore();kinara(c,t);}
/** nothing left */
function khaali(c:C2,t:number,z0=2.5,u=t-cue.khaali){const z=io(u/1.15);c.save();cam(c,lerp(20,0,z),lerp(190,0,z),lerp(z0,1.0,z));wall(c);oval(c,0,-520,60,60,'#D9A23A');pahaad(c,-230,0);khet(c,t,-150,60,3,170,260,()=>1.01,{gap:.42});insaan(c,20,200,.62,{t,look:[0,-.2],wide:true,brow:2.6,smile:-.6,open:.3,L:[-54,-100],R:[54,-100]});oval(c,36,118,22,16,G);oval(c,36,118,16,11,W);khet(c,t,330,900,3,330,560,()=>1.01,{gap:.42,skip:(x,i)=>Math.abs(x-20)<[95,65,70][i]});const v=cl((u-.1)/1.4),x=60+Math.sin(v*9)*120,y=lerp(-620,250,v);c.save();c.translate(x,y);c.rotate(Math.cos(v*9)*.7);c.scale(1.6,1.6);c.fillStyle=W;c.beginPath();c.moveTo(-60,0);c.quadraticCurveTo(0,-30,60,0);c.quadraticCurveTo(0,26,-60,0);c.fill();line(c,[[-84,4],[50,0]],4,M);for(let i=0;i<5;i++)line(c,[[-40+i*18,2],[-28+i*18,-12]],3,M);c.restore();c.restore();kinara(c,t);}
function dukhi(c:C2,t:number){const u=t-(cue.c2[0]-pre);c.save();cam(c,lerp(196,194,u),lerp(212,204,u),3.2+.2*u);roof(c,t,{p:-.1,d:null,m:{L:[-40,-190],R:[40,-190],bendL:34,bendR:-34,look:[-.25,.15],smile:-.7,brow:2.3},cat:()=>malai(c,310,446,.6,{t,pose:'sit',face:-1,look:[.6,-.9],wide:.6}),over:()=>{chidiya(c,MX-40,MY+headY(t)*S-6,.52,{t,word:KAL,guilt:cl(u*2.2)});chidiya(c,MX+38,MY+headY(t)*S-6,.52,{t,word:KAL,face:-1,guilt:cl(u*2.2-.35)});}});c.restore();fin(c,t);}
// ---------- the proverb
const SH=['अब','पछताए','होत','क्या,','जब','चिड़िया','चुग','गई','खेत'];
function kahawat(c:C2,t:number){const rows=[[0,1,2,3],[4,5],[6,7,8]],sz=106;c.save();c.font=`800 ${sz}px Baloo`;c.textBaseline='middle';c.textAlign='left';rows.forEach((r,j)=>{const w=r.map(i=>c.measureText(SH[i]).width),sp=30,tot=w.reduce((a,b)=>a+b,0)+sp*(r.length-1);let x=-tot/2;r.forEach((i,n)=>{const q=back((t-cue.shabd[i]+.05)/.22);if(t>cue.shabd[i]-.05){c.save();c.translate(x+w[n]/2,-668+j*138);c.scale(lerp(.7,1,q),lerp(.7,1,q));c.lineJoin='round';c.strokeStyle='#5C2013';c.lineWidth=20;c.strokeText(SH[i],-w[n]/2,0);c.fillStyle=(i===1||i===5||i===8)?G:W;c.fillText(SH[i],-w[n]/2,0);c.restore();}x+=w[n]+sp;});});c.restore();}
function sir1(c:C2,t:number){const u=t-(cue.d1[0]-pre);c.save();cam(c,0,lerp(-6,10,io(u/2)),1.0+.045*u);wall(c);for(let i=0;i<8;i++)bajra(c,-450+i*130,560,560+50*rnd(i,3),i*7+2,t,1.01);oval(c,0,1290,1500,820,M2);
  oval(c,-330,520,92,64,G);oval(c,-330,512,72,46,W);line(c,[[-250,560],[-130,590]],13);insaan(c,40,560,2.75,{t,sit:true,look:[0,.7],shut:u%1.7>.9,brow:2.5,smile:-1,tear:1,tilt:.05*Math.sin(t*3),L:[-46,-168],R:[46,-168],bL:34,bR:-34});c.save();c.translate(40,560);c.scale(2.75,2.75);for(const d of [-1,1]){oval(c,d*44,-166,14,15,'#C98A55');oval(c,d*44,-166,11.5,12.5,F);for(let i=0;i<4;i++){const Y=-180+i*7;ln(c,[[d*42,Y+4],[d*(25+i*1.5),Y]],8,'#C98A55');}for(let i=0;i<4;i++){const Y=-180+i*7;ln(c,[[d*43,Y+4],[d*(25+i*1.5),Y]],5.2,F);}}c.restore();c.restore();kinara(c,t);kahawat(c,t);}
function baba(c:C2,t:number){const u=t-cue.baba,q=io(u/.6);c.save();cam(c,lerp(-20,10,io(u/2)),lerp(10,26,io(u/2)),1.03+.05*u);wall(c);pahaad(c,-40,20);khet(c,t,70,230,2,230,280,()=>1.01,{gap:.42});oval(c,0,1230,1500,820,M2);
  pakshi(c,-400,-70,.9,{t,word:KAL});insaan(c,-130,476,1.75,{t,sit:true,look:[lerp(0,.8,q),lerp(.6,-.7,q)],brow:2.4,smile:-.8,tear:1,L:[-44,-60],R:[44,-60]});const bx=lerp(420,190,q);insaan(c,bx,470,1.95,{t,kind:'baba',walk:q<1?u*11:undefined,look:[-.8,.35],open:talk('dadi',t),brow:1.4,smile:.3,L:[lerp(-60,-116,q),lerp(-150,-176,q)],R:[70,-150],bL:6});line(c,[[bx+137,476],[bx+134,60]],14);
  c.restore();kinara(c,t);kahawat(c,t);}
/** rain, and one new shoot */
function ugna(c:C2,t:number){const u=t-(cue.d2[0]-pre),g=eo((u-.35)/1.7);c.save();cam(c,lerp(0,-10,u/2),lerp(130,20,io(u/2.2)),lerp(1.36,1.05,io(u/2.2)));wall(c);for(let i=0;i<4;i++){const x=-380+i*250+Math.sin(t+i)*14;for(const [a,b,r] of [[-60,0,60],[0,-26,78],[64,0,58]])oval(c,x+a,-560+b,r,r*.8,i%2?W:'#E8D6B8');}for(let i=0;i<70;i++){const q=(t*1.25+rnd(i,2))%1;line(c,[[-560+rnd(i,1)*1120,-520+q*960],[-568+rnd(i,1)*1120,-478+q*960]],5,'#CFEAF4');}
  oval(c,0,1220,1500,820,M2);for(let i=0;i<9;i++){const x=-480+i*120,h=(120+60*rnd(i,3))*g;line(c,[[x,440],[x+6,440-h]],7,'#A9C46C');for(const d of [-1,1])poly(c,[[x+4,440-h*.7],[x+d*40*g,440-h*1.0],[x+4,440-h*.5]],'#A9C46C');}
  bajra(c,170,500,lerp(30,560,g),7,t,cl(1.4-u*.75));insaan(c,-190,520,2.05,{t,sit:true,look:[.85,lerp(.5,-.3,g)],brow:1.7,smile:lerp(-.4,1.2,g),L:[-44,-62],R:[lerp(44,84,g),lerp(-60,-110,g)]});c.restore();kinara(c,t);}
/** the day itself rolls away */
function gaya(c:C2,t:number){const u=t-cue.suraj,q=io(u/1.5);c.save();cam(c,0,0,1.03+.03*u);wall(c);const sx=lerp(-20,840,q),sy=lerp(-330,330,q*q);suraj(c,sx,sy,lerp(190,150,q),t*3);const hill=(x:number)=>lerp(330,150,cl((x+560)/1120))+Math.max(0,x-170)*.9;c.fillStyle=M2;c.beginPath();c.moveTo(-1200,1500);for(let x=-1200;x<=1200;x+=30)c.lineTo(x,hill(x));c.lineTo(1200,1500);c.fill();line(c,Array.from({length:60},(_,i)=>[-900+i*30,hill(-900+i*30)]),8);
  const x=lerp(-420,40,io(u/1.25)),run=u<1.2;insaan(c,x,hill(x)+4,1.55,{t,walk:run?u*15:undefined,look:[.9,run?-.4:.2],brow:2.2,smile:-.2,open:run?.4:.1,lean:run?.16:0,L:[60,-250],R:run?[128,-270]:[110,-240],bL:4,bR:-4});for(let i=0;i<8;i++)line(c,[[-500+i*140,480+(i%3)*50],[-460+i*140,474+(i%3)*50]],7,'#C98A5E');c.restore();kinara(c,t,.42*io((u-.4)/1));}
function samjho(c:C2,t:number){const u=t-cue.dadi1;c.save();cam(c,-150,lerp(128,122,u),3.3+.18*u);roof(c,t,{p:-.1,d:{L:[-58,-120],R:[60,-118],look:[lerp(.75,.65,u),.1],smile:lerp(.6,1.1,io((u-.35)/.4)),tilt:.09}});c.restore();fin(c,t);}
// ---------- so, when?
function kab(c:C2,t:number){const u=t-(cue.e1[0]-pre),q=back((u-.7)/.35);c.save();cam(c,lerp(10,26,io(u/2)),lerp(130,118,io(u/2)),lerp(1.42,1.6,io(u/2.2)));const h:V=[lerp(60,172,q),lerp(-118,-190,q)];roof(c,t,{p:.1,d:{L:[-58,-120],R:h,bendR:-10,look:[.9,-.05],smile:1.3,tilt:.06},m:{L:HL,R:HR,look:[-.8,lerp(0,.45,q)],smile:.3,brow:1.8},cat:()=>malai(c,410,462,.7,{t,pose:'sit',face:-1,look:[.5,-1]}),over:()=>{{baazu(c,h,-10);phone(c,DX+h[0]*S+6,DY+h[1]*S-38,.5,.12*q,t,0);for(let i=0;i<3;i++)ln(c,[[DX+h[0]*S-12,DY+h[1]*S-8+i*9],[DX+h[0]*S+16,DY+h[1]*S-10+i*9]],9,SKIN);}chidiya(c,MX+8,MY+headY(t)*S-10,.6,{t,word:KAL,face:-1,open:u>1.6?1:0});}});c.restore();fin(c,t);}
/** the word wants out */
function dabao(c:C2,t:number){const u=t-cue.muh,s=3.25,x=0,b=t-cue.band,n=t-cue.chonch,g=t-cue.gatak,y=870+(g>0?26*Math.sin(cl(g/.3)*3.14):0),shut=io(b/.14),lk:V=g>0?[.0,lerp(.5,-.1,io((g-.25)/.2))]:n>0?[0,.8]:b>0?[Math.sin(t*9)*.6,-.1]:[-.2,-.1];c.save();const sh=b>0&&g<0?Math.sin(t*50)*(3+5*cl(n*3)):0;cam(c,sh,g>0?lerp(12,0,g*3):0,1.0+.07*u);c.save();c.scale(1.4,1.4);c.translate(-60,120);chhat(c,t,.5);c.restore();const pf=b>0?(g>0?1-io(g/.2):.75+.25*Math.sin(t*22)):0;const press=n>.1&&g<.0?6*Math.sin(t*30):0;
  const dn=g>.3?io((g-.3)/.25):0;
  girl(c,x,y,s,Mi(t,{L:[-70,-130],R:[70,-130],chhupa:2,look:lk,puff:pf,brow:g>.2?1:2.2,smile:g>.3?1.3:.2,talk:b<0&&u>.12?.28:0}));
  const [mx,my]=muhPe(t,lk);if(b<0&&u>.2){c.save();c.translate(x,y);c.scale(s,s);oval(c,mx,my+4,20,18,'#5A1020');chidiyaSaamne(c,mx,my+8,.3+.05*u,{t,open:0});c.restore();}
  if(n>0&&g<.08){const o=back(n/.18)*(g>0?1-g/.08:1);c.save();c.translate(x+my*0+mx*s,y+(my+6)*s);c.scale(s,s);const k=.42*o*(1+.06*Math.sin(t*28));c.beginPath();c.rect(-60,-60,120,120);c.clip();chidiyaSaamne(c,0,-6,k,{t,open:.5+.5*Math.sin(t*20),look:[Math.sin(t*6),-.2]});c.restore();}
  haathMuh(c,x,y,s,t,lk,shut*(1-dn),-130,n>0&&g<.05?9:0,press*.4);
  chidiya(c,x-6,y+headY(t)*s-52,1.5,{t,word:KAL,face:u%1.1>.55?1:-1,open:n>0&&g<0?1:0,wide:n>0?1:0});c.restore();fin(c,t);}
function abhi(c:C2,t:number){const u=t-(cue.e2[0]-pre),j=eo(u/.3),hop=Math.abs(Math.sin(cl(u/.55)*3.14))*46,ear=io((u-.55)/.3);c.save();cam(c,lerp(120,190,io(u)),lerp(120,190,io(u)),lerp(1.6,2.5,io((u-.2)/.7)));const R:V=[lerp(86,82,ear),lerp(-300,-252,ear)];roof(c,t,{p:.2,my:MY-hop,d:{L:[-40,-190],R:[44,-196],look:[.9,-.1],laugh:true,smile:1.4},m:{L:[-96,lerp(-160,-262,j)+80*ear],R,bendR:-34,look:[ear>.5?.3:-.1,-.2],smile:1.6,brow:1.3,tilt:.06*ear},cat:()=>malai(c,430,470,.7,{t,pose:'sit',face:-1,look:[.6,-1],wide:1}),over:()=>{const y0=MY-hop;kohni(c,MX,y0,R,-34);{const fl=Math.cos(ear*Math.PI);c.save();c.translate(MX+(R[0]+4)*S,y0+(R[1]-10)*S);c.scale(Math.max(.06,Math.abs(fl)),1);phone(c,0,0,.4,.12,t,0,fl>0?1:0);c.restore();}for(let i=0;i<3;i++)ln(c,[[MX+(R[0]-14)*S,y0+(R[1]-8+i*9)*S],[MX+(R[0]+16)*S,y0+(R[1]-10+i*9)*S]],9,SKIN);const q=eo((u-.1)/.7);for(const [d,k] of [[-1,0],[1,1.4]])chidiya(c,MX+d*(20+260*q),y0+headY(t)*S-20-300*q,.62,{t,fly:t*30+k,word:KAL,face:d});}});c.restore();fin(c,t);}
// ---------- far away: Nani
const JAGAH:[number,number,number,number][]=[[-196,96,.8,1],[186,94,.8,-1],[-374,290,.72,1],[18,238,.8,-1],[-146,-190,.75,1],[-46,-208,.78,1],[56,-206,.74,-1],[130,-232,.7,1],[250,-232,.7,-1],[366,-232,.72,-1],[-372,-404,.0,1],[-394,-676,.74,1],[-280,-676,.7,-1],[-420,432,.95,1],[400,436,.95,-1],[-118,446,.8,1],[60,452,.78,-1],[-262,446,.8,1],[250,446,.8,-1]];
function intezaar(c:C2,t:number){const ud=t-cue.ude,on=ud>0,li=io(ud/.55),z=t-cue.ghar,rg=!on&&z>.55?1:0,face=t>=cue.mukh,v=t-cue.mukh;c.save();if(face)cam(c,4,lerp(-88,-94,v),2.1+.16*v);else cam(c,0,lerp(-40,10,io(z/1.8)),lerp(1.24,1.1,io(z/1.8))+.05*io(ud));naniGhar(c,t,li,0);
  // armchair
  const ch=(f:string,g:string)=>{c.fillStyle=f;c.beginPath();c.roundRect(-226,-150,452,560,90);c.fill();c.fillStyle=g;for(const d of [-1,1]){c.beginPath();c.roundRect(d>0?150:-262,130,112,330,48);c.fill();}};ch(mc('#5A3A60','#A83E55',li),mc('#6C4872','#C5566B',li));
  const lena=io((ud+.42)/.34),uthao=io((ud+.06)/.36);nani(c,0,392,1.36,{t,look:on?[.05,lerp(-.4,-.05,uthao)]:z>.6?[-.85,.75]:[-.3,.55],smile:on?lerp(.8,1.6,io(ud/.5)):.05,brow:on?1.4:1.5,talk:0,shut:face&&v>.55,tear:face?cl(v*.9)*.9:0,ear:ud>-.07?uthao:undefined,L:[lerp(-54,-208,lena),lerp(-86,-100,lena)],R:on&&v>-.2?[lerp(54,20,io(v+.2)),lerp(-86,-196,io(v+.2))]:[54,-86],tilt:on?-.05-.03*Math.sin(t*2):.07});
  c.fillStyle=mc('#4A4468','#D98B52',li);c.beginPath();c.roundRect(-118,384,236,120,30);c.fill();
  // little table with the phone
  {c.fillStyle='#6B3A2A';c.beginPath();c.ellipse(-300,330,120,28,0,0,7);c.fill();c.fillRect(-312,330,24,200);if(ud<=-.07){c.save();if(rg){for(let i=0;i<3;i++){const q=(z*1.6+i/3)%1;c.globalAlpha=1-q;c.strokeStyle='#FFE27A';c.lineWidth=7;c.beginPath();c.arc(-292,254,70+q*110,-2.4,-.7);c.stroke();}c.globalAlpha=1;}c.fillStyle='#1C2038';c.save();c.translate(-292+(rg?Math.sin(t*80)*5:0),258);c.rotate(.08);c.scale(lerp(1,.35,io((ud+.2)/.13)),1);c.beginPath();c.roundRect(-42,-70,84,140,14);c.fill();c.fillStyle=rg?'#7FE3A0':'#10142A';c.beginPath();c.roundRect(-34,-58,68,116,6);c.fill();if(rg){c.scale(.24,.24);girl(c,0,190,1,{t,...MITHI.chhat,L:HL,R:HR});}c.restore();c.restore();}}
  // all the days she waited
  JAGAH.forEach(([x,y,s,f],i)=>{if(!s)return;if(!on)chidiya(c,x,y,s*.92,{t:t+i*.7,word:KAL,face:rg?(x<-292?1:-1):f,sleep:!rg&&i%3===0,wide:rg});else{const q=cl((ud-(i%5)*.035)/.85),e=q*q*.6+q*.4;chidiya(c,lerp(x,x*1.5+290*Math.sign(x||1),eo(q))+Math.sin(q*9+i)*24*q,lerp(y,-1250-rnd(i,2)*300,e),s*(1+.35*q),{t,fly:t*30+i,word:KAL,face:x>0?1:-1,rot:-.5*(x>0?1:-1)});}});
  if(on&&!face)for(let i=0;i<14;i++){const q=cl(ud/1.4-rnd(i,3)*.2);if(q<=0)continue;c.save();c.translate(-480+rnd(i,1)*960+Math.sin(q*8+i)*50,-500+rnd(i,2)*500+q*700);c.rotate(q*5+i);oval(c,0,0,20,7,'#FFC21F');c.restore();}
  c.restore();grade(c,t,li>.5?'day':'night',li>.5?.6:lerp(.75,.3,li));}
// ---------- the end: the cat has given up
function ant(c:C2,t:number){const u=t-cue.ant,wk=Math.sin(t*5)*.05,R:V=[82,-252];c.save();cam(c,lerp(50,40,u),lerp(150,170,u),lerp(1.4,1.62,io(u/1.0)));roof(c,t,{p:.1,d:{L:[-58,-120],R:[60,-150],look:[.9,-.1],smile:1.4,tilt:.08},m:{L:[-92,-206+24*Math.sin(t*9)],R,bendR:-34,look:[-.1,-.1],laugh:true,smile:1.6,talk:.3+.3*Math.abs(Math.sin(t*11)),tilt:.05+wk},over:()=>{kohni(c,MX,MY,R,-34);phone(c,MX+(R[0]+4)*S,MY+(R[1]-10)*S,.4,.12,t,0,0);for(let i=0;i<3;i++)ln(c,[[MX+(R[0]-14)*S,MY+(R[1]-8+i*9)*S],[MX+(R[0]+16)*S,MY+(R[1]-10+i*9)*S]],9,SKIN);malai(c,-6,500,.9,{t,pose:'sleep'});chidiya(c,46,500-124,.62,{t,word:KAL,sleep:true,rot:.06*Math.sin(t*1.8)});}});c.restore();fin(c,t);}
const SC:[number,(c:C2,t:number)=>void][]=[[0,cover],[cue.a2[0]-pre,maine],[cue.fon,fon],[cue.kal0,kal0],[cue.chook,chook],[cue.a3[0]-pre,raaz],[cue.udi,udaan],[cue.rula,rula],[cue.b1[0]-pre,pakaa],[cue.patni,patni],[cue.kal1a,jamhai],[cue.chug,chug],[cue.b2[0]-pre,hath],[cue.b3[0]-pre,dinRaat],[cue.har,harKal],[cue.aur,jhund],[cue.c1[0]-pre,chala],[cue.khaali,khaali],[cue.c2[0]-pre,dukhi],[cue.d1[0]-pre,sir1],[cue.baba,baba],[cue.d2[0]-pre,ugna],[cue.suraj,gaya],[cue.dadi1,samjho],[cue.e1[0]-pre,kab],[cue.muh,dabao],[cue.e2[0]-pre,abhi],[cue.ghar,intezaar],[cue.ant,ant]];
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);view.add(<Txt text={'.'} fontFamily={'Anton'} opacity={0}/>);
  view.add(<Draw fn={c=>{const t=time();cue._t=t;let i=SC.length-1;while(i>0&&t<SC[i][0])i--;c.save();SC[i][1](c,t);c.restore();}}/>);
  const caps=captions(view,CAP,cue,END,545,'Baloo');
  yield* all(time(END,END,linear),caps());
});
