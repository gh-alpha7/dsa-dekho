import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {P,Q,N,BL,T10,Pose,mix,keys,run,figure,nari,chor,chacha,aimAt,zapFx,burst,dust,shake,tag,phone10,samosa10,planeShape,nariPlane,flyNari,stall10} from './moves';
type C2=CanvasRenderingContext2D;
const q=CU as any,END=q.end,G=440,S=1.2,SX=4300,HX=SX-345;      // ground, figure scale, stall, thief at the stall
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const talk=(id:string,t:number)=>t>q[id][0]&&t<q[id][1];
const mouth=(t:number)=>Math.sin(t*24)>-.1?'laugh':'grin' as any;
const CAP:Cap[]=[
 ['a1',0,'*EK BUTTON,*'],['a1',.38,'AUR YE LADKI *UD* JAAYEGI!'],
 ['a2',0,'*AAKHRI* SAMOSA!'],['a2',.42,'JO *PEHLE* PAHUNCHA, USKA!'],
 ['b1',0,'BHAIYA, *NETWORK* NAHI HAI'],['b1',.55,'*HOTSPOT* DO NA!'],['b2',0,'LE LO, *DIDI*'],
 ['b3',0,'TEEN, DO, EK...'],['b3',.66,'*BHAAGO!*'],['b4',0,'*BYE BYE,* BHAIYA!'],
 ['c1',0,'*AEROPLANE* MODE'],['c2',0,'*ARE! ARE!* YE KYA?!'],
 ['c3',0,'KRIPYA, KURSI KI *PETI*'],['c3',.6,'*BAANDH LEIN*'],
 ['d1',0,'AB SAMOSA *MERA!*'],['d2',0,'HUM, *SAMOSE PAR*'],['d2',.5,'*UTAR* RAHE HAIN'],
 ['d3',0,'YE MODE TOH AUR *TEZ* HAI!'],
 ['e1',0,'SAMOSA *KISNE* UDAAYA?'],['e2',0,'*USNE!*'],['e3',0,'AUR *USE,* KISNE UDAAYA?'],['e4',0,'KITNE HUE, *CHACHA?*'],
];
// ---------- the street
function street(c:C2,t:number,cx:number,dusk=0){
  c.fillStyle=COL.coral;c.fillRect(cx-900,-1300,1800,1800);
  c.fillStyle='#FF8A5E';c.fillRect(cx-900,-200,1800,700);
  c.fillStyle=COL.yellow;c.beginPath();c.arc(cx+230-cx*.02,-330,190,0,7);c.fill();
  for(let i=0;i<4;i++){const x=cx-700+((i*430-cx*.12+t*14)%1720+1720)%1720;cloud(c,x-100,-640+(i%3)*150,.8,.9);}
  const far=cx*.45;for(let i=-6;i<20;i++){const x=i*250+far,h=330+rnd(i,3)*260;if(Math.abs(x-cx)>950)continue;c.fillStyle='#C23A3A';c.fillRect(x,G-h,236,h);}
  for(let i=-5;i<18;i++){const x=i*330,h=i===8?500:300+rnd(i,1)*190,w=310;if(Math.abs(x+150-cx)>1000)continue;c.fillStyle=COL.ink;c.fillRect(x-8,G-h-8,w+16,h+8);c.fillStyle=i%2?COL.blue:COL.deep;c.fillRect(x,G-h,w,h);
    for(let a=0;a<3;a++)for(let b=0;b<Math.floor((h-60)/110);b++){c.fillStyle=rnd(i*9+a,b+4)>.45?COL.yellow:'#0F1F8F';c.fillRect(x+34+a*90,G-h+36+b*110,56,62);}
    c.fillStyle=COL.ink;c.fillRect(x-14,G-h-18,w+28,16);}
  c.fillStyle='#1A1440';c.fillRect(cx-900,G,1800,900);c.fillStyle=COL.cream;c.fillRect(cx-900,G-4,1800,9);
  c.fillStyle='#2B2160';for(let i=Math.floor((cx-900)/170);i<(cx+900)/170;i++)c.fillRect(i*170,G+70,100,16);
}
function cloud(c:C2,x:number,y:number,s:number,a=1){c.save();c.globalAlpha=a;c.translate(x,y);c.scale(s,s);c.fillStyle=COL.cream;for(const [a,b,r] of [[-70,10,44],[-20,-18,62],[46,-4,52],[92,14,34]]){c.beginPath();c.arc(a,b,r,0,7);c.fill();}c.fillRect(-90,8,200,40);c.restore();}
function startLine(c:C2){c.save();for(let i=0;i<6;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?COL.ink:COL.cream;c.fillRect(230+j*26,G+6+i*17,26,17);}
  c.strokeStyle=COL.ink;c.lineWidth=18;c.beginPath();c.moveTo(256,G);c.lineTo(256,G-560);c.stroke();c.beginPath();c.moveTo(256,G-560);c.lineTo(420,G-515);c.lineTo(256,G-465);c.closePath();c.lineWidth=12;c.stroke();c.fillStyle=COL.yellow;c.fill();c.restore();}
function cart(c:C2,x:number){c.save();c.translate(x,G);c.lineWidth=11;c.strokeStyle=COL.ink;c.fillStyle='#C98A3A';c.beginPath();c.rect(-170,-150,340,44);c.stroke();c.fill();for(const [i,k] of [[-120,COL.coral],[-60,COL.yellow],[0,COL.coral],[60,COL.yellow],[120,COL.coral]] as [number,string][]){c.beginPath();c.arc(i,-168,30,0,7);c.stroke();c.fillStyle=k;c.fill();}
  for(const s of[-100,100]){c.beginPath();c.arc(s,-52,48,0,7);c.stroke();c.fillStyle=COL.cream;c.fill();c.beginPath();c.moveTo(s-48,-52);c.lineTo(s+48,-52);c.moveTo(s,-100);c.lineTo(s,-4);c.stroke();}c.restore();}
const shade=(c:C2,x:number,w=110)=>{c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,G+16,w,13,0,0,7);c.fill();};
const smallPhone=(on:boolean)=>(c:C2)=>{c.translate(6,-50);c.scale(.27,.27);c.beginPath();c.roundRect(-150,-270,300,540,44);c.lineWidth=60;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=COL.cream;c.fill();c.beginPath();c.roundRect(-118,-238,236,476,26);c.fillStyle=on?COL.deep:COL.blue;c.fill();c.rotate(.5);planeShape(c,105);c.fillStyle=on?COL.yellow:COL.cream;c.fill();};
const ray=(c:C2,x:number,y:number,t:number,r=250)=>{c.save();c.translate(x,y);c.rotate(t*.7);c.fillStyle='rgba(255,210,31,.6)';for(let i=0;i<10;i++){c.rotate(Math.PI/5);c.beginPath();c.moveTo(-10,-60);c.lineTo(-30,-r);c.lineTo(30,-r);c.lineTo(10,-60);c.closePath();c.fill();}c.restore();};
const plateS=(c:C2,x:number,y:number,food:boolean)=>{c.save();c.translate(x,y);c.beginPath();c.ellipse(0,0,86,17,0,0,7);c.lineWidth=11;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#FFFFFF';c.fill();if(food){c.translate(0,-46);samosa10(c,1.15);}c.restore();};
function crow(c:C2,x:number,y:number,t:number,look:number){c.save();c.translate(x,y);c.scale(look,1);c.fillStyle=COL.ink;c.strokeStyle=COL.ink;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-8,30);c.lineTo(-8,58);c.moveTo(10,30);c.lineTo(10,58);c.stroke();c.beginPath();c.ellipse(-8,0,52,34,-.3,0,7);c.fill();c.beginPath();c.moveTo(-40,4);c.lineTo(-100,34);c.lineTo(-44,30);c.fill();c.beginPath();c.arc(34,-34,29,0,7);c.fill();c.beginPath();c.moveTo(56,-42);c.lineTo(96,-28);c.lineTo(56,-20);c.closePath();c.fillStyle=COL.yellow;c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.arc(42,-40,13,0,7);c.fill();c.fillStyle=COL.ink;c.beginPath();c.arc(46,-40,6,0,7);c.fill();c.restore();}
const lines=(c:C2,t:number,n=9,al=.7)=>{c.save();c.globalAlpha=al;c.fillStyle='#FFFFFF';for(let i=0;i<n;i++){const x=600-((t*2300+i*331)%1500),y=-760+i*150+rnd(i)*60;c.fillRect(x,y,190+rnd(i,2)*160,9);}c.restore();};
// ---------- shots
function opening(c:C2,t:number){
  street(c,t,0);
  c.save();c.translate(-60,0);startLine(c);c.restore();
  // she waits behind him, ready to run
  shade(c,330,80);const sp=[...T10.sprint];sp[1]+=Math.sin(t*7)*5;figure(c,330,G,.98,1,sp,nari(t,0,{face:'fierce'}));
  const b=Math.abs(Math.sin(t*9))*14,x=-235,px=lerp(560,205,back(t/.16+.55)),py=-345+Math.sin(t*5)*10;
  figure(c,x,770-b*.3,2.25,1,aimAt(BL.offer,px-130,py+225,x,770-b*.3,2.25,1),chor({face:talk('a1',t)?mouth(t):'grin'}));
  // the phone in front, thumb circles over the button
  c.save();c.translate(px,py);c.rotate(.07+Math.sin(t*5)*.025);c.scale(1.06,1.06);phone10(c,12,0);
  const h=Math.sin(t*8);c.save();c.translate(66+h*14,108+h*14);c.rotate(-.6);thumb(c,.62);c.restore();c.restore();
  tag(c,'UDA DU?',-255,-440+Math.sin(t*5)*8,132,COL.yellow,COL.ink,-6,1+.05*Math.sin(t*10));
  if(t>.75)for(let i=0;i<2;i++){const k=((t-.75)*1.5+i/2)%1;c.save();c.globalAlpha=(1-k);c.strokeStyle=COL.yellow;c.lineWidth=12;c.beginPath();c.arc(px,py+55,120+k*110,0,7);c.stroke();c.restore();}
}
function thumb(c:C2,s:number){c.save();c.scale(s,s);c.beginPath();c.moveTo(-58,420);c.lineTo(-58,10);c.arc(0,10,58,Math.PI,0);c.lineTo(58,420);c.closePath();c.lineWidth=18;c.strokeStyle=COL.cream;c.stroke();c.fillStyle=COL.ink;c.fill();c.beginPath();c.roundRect(-30,-30,60,54,24);c.fillStyle='#4A5078';c.fill();c.restore();}
const V0=SX-430-378*Math.pow(q.LIFT-q.WING-.32,2);
const heroX=(t:number)=>{const L=t-q.LIFT;return L<0?SX-430-378*Math.pow(Math.max(0,t-q.WING-.32),2):V0-L*820-L*L*260;};
const cam=(t:number)=>{
  if(t<q.BACK)return lerp(0,SX-60,io((t-q.WHIP)/.42));
  if(t<q.GO)return lerp(SX-60,0,io((t-q.BACK)/.36));
  const P1:[number,number][]=[[q.Z1,0],[q.Z1+.17,1300],[q.Z2,1330],[q.Z2+.17,2805],[q.Z3,2830],[q.Z3+.2,SX-250],[q.CLOSE,SX-240]];
  if(t<q.PRESS){if(t<=q.Z1)return 0;let i=0;while(i<P1.length-2&&t>=P1[i+1][0])i++;return lerp(P1[i][1],P1[i+1][1],io((t-P1[i][0])/(P1[i+1][0]-P1[i][0])));}
  if(t<q.SKY)return lerp(SX-300,heroX(t)+40,io((t-q.LIFT+.55)/.5));
  return SX-170;};
function thiefStart(c:C2,t:number){const x=-215,f=t<q.LINK-.1?(talk('b1',t)?'what':'grin'):talk('b2',t)?mouth(t):'grin';
  const give=eo((t-q.b2[0]+.1)/.2)*(1-eo((t-q.N3+.1)/.2));let p=mix(BL.sorry,BL.offer,give);if(t>q.N3-.1){p=[...T10.brag];p[2]=46;p[3]=128+Math.sin(t*8)*5;p[1]=12+Math.sin(t*5)*3;}
  shade(c,x);return figure(c,x,G,S,1,p,chor({face:f as any,held:smallPhone(false),heldA:t>q.N3?-14:0}));}
function hero(c:C2,t:number){
  const sig=t<q.LINK?0:Math.min(5,(t-q.LINK)/.1);
  if(t<q.BACK){shade(c,130);figure(c,130,G,S,1,T10.sprint,nari(t,0,{face:'fierce'}));return;}
  if(t<q.Z1){let p:Pose,dir=-1,f:any='what';const x=130;
    if(t<q.b2[1]+.1){p=mix(N.look,BL.offer,eo((t-q.b1[0]-.5*(q.b1[1]-q.b1[0]))/.2));if(talk('b1',t))f=mouth(t);else f='grin';if(t<q.b1[0]+.7){p=[...N.press];p[3]+=Math.sin(t*17)*12;}
      if(t>q.LINK+.2){p=mix(BL.offer,Q.hold,eo((t-q.LINK-.2)/.2));f='laugh';}}
    else{dir=1;p=mix(P.stand,T10.sprint,eo((t-q.b2[1]-.15)/.25));p[1]+=Math.sin(t*8)*3;f='fierce';if(t>q.GO)p=keys(t-q.GO,[[0,T10.sprint],[.16,N.zap],[.5,N.zap]]);}
    shade(c,x);figure(c,x,G,S,dir,p,nari(t,sig,{face:f,air:t>q.LINK+.2&&t<q.b2[1]?Math.abs(Math.sin((t-q.LINK)*12))*26:0}));return;}
  if(t<q.Z2){figure(c,1330,G-198,S,1,N.zap,nari(t,5,{face:'grin',air:Math.sin(cl((t-q.Z1)/.42)*3.14)*50}));return;}
  if(t<q.Z3){figure(c,2800,G-518,S,1,N.zap,nari(t,5,{face:'laugh',air:Math.sin(cl((t-q.Z2)/.42)*3.14)*50}));return;}
  const x=SX-430;
  if(t<q.PRESS){const p=[...N.wave];p[3]=164+Math.sin(t*24)*26;shade(c,x);figure(c,x,G,S,-1,p,nari(t,5,{face:talk('b4',t)?mouth(t):'grin'}));return;}
  // the mode is on: wings, propeller, off she goes to the left
  const u=t-q.WING,k=back((u-.06)/.22),L=t-q.LIFT;const w=(a:number)=>Math.sin(t*50+a)*3*cl(u*4);
  if(L<0){const pull=Math.max(0,u-.32),X=heroX(t),p=mix(N.wave,T10.wings,cl(k)).map((v,i)=>v+w(i)+(k>1&&i<6?(k-1)*20:0));p[0]=10*cl(pull*3);if(pull>0){p[6]=30+Math.sin(t*30)*30;p[8]=-20-Math.sin(t*30)*30;}
    shade(c,X);figure(c,X,G,S,-1,p,nariPlane(t,Math.max(0,5-u/.05),cl(k)*1,false,{face:'scared'}));if(pull>.1)for(let i=0;i<3;i++)dust(c,X+70+i*46,G,((t*2+i/3)%1)*.6,.5);return;}
  const X=heroX(t),Y=G-255-L*L*1150-L*90,r=cl(L/.35);
  shade(c,X,110*(1-cl(L)));flyNari(c,X,Y,S,-1,lerp(1.2,.42,r),t,{});
}
function owner(c:C2,t:number,o:{p:Pose,face:any,dir?:number}){c.save();c.beginPath();c.rect(SX-600,-1200,1200,1200+G-160);c.clip();const h=figure(c,SX+20,G-18,1.2,o.dir??-1,o.p,chacha({face:o.face}));c.restore();return h;}
function race(c:C2,t:number){
  const cx=cam(t),[sx,sy]=shake(t,[q.Z1,q.Z2,q.Z3,q.WING],14);c.save();const mid=lerp(q.a2[0],q.a2[1],.42),zz=1.17+(t<q.BACK+.1?.15*back((t-mid)/.25):0);c.translate(sx,sy+G);c.scale(zz,zz);c.translate(-cx,-G);street(c,t,cx);
  startLine(c);cart(c,1330);
  // stall and owner
  if(cx>SX-1300){stall10(c,SX,G,'back',t);const up=t<q.BACK+.4,wd=t>q.WING;const p:Pose=up?[...T10.showUp]:wd?[-14,-6,58,128+Math.sin(t*30)*8,-66,-128,8,3,-8,-8]:[...BL.sorry];if(up)p[3]+=Math.sin(t*6)*5;
    if(up)ray(c,SX-105,-230,t,270);
    const h=owner(c,t,{p,face:talk('a2',t)?mouth(t):wd?'what':'grin'});stall10(c,SX,G,'front',t);
    if(up)plateS(c,h.fist[0],h.fist[1]-22,true);else plateS(c,SX-150,G-214,true);}
  if(t<q.WHIP+.35||t>q.BACK&&t<q.Z1+.3){const h=thiefStart(c,t);
    if(t>q.LINK-.1&&t<q.b2[1]+.35){c.save();c.lineCap='round';for(let i=0;i<4;i++){const k=((t-q.LINK)*1.7+i/4)%1,X=lerp(h.fist[0]+40,95,k);for(const [w,cc] of [[24,COL.ink],[13,COL.yellow]] as [number,string][]){c.strokeStyle=cc;c.lineWidth=w;c.globalAlpha=Math.min(1,k*5)*cl((1-k)*4);c.beginPath();c.arc(X-60,h.fist[1]-40,50+k*44,-.75,.75);c.stroke();}}c.restore();}
  }
  hero(c,t);
  for(const [x,g,a] of [[130,G,q.Z1],[1330,G-190,q.Z1],[1330,G-190,q.Z2],[2800,G-500,q.Z2],[2800,G-500,q.Z3],[SX-430,G,q.Z3]])zapFx(c,x,g,t-a,1.05);
  burst(c,SX-430,G-330,t-q.WING-.06,260,COL.coral);
  c.restore();
  if(t<q.Z1&&t>q.N3)for(const [n,a,b] of [['3',q.N3,q.N2],['2',q.N2,q.N1],['1',q.N1,q.GO],['GO!',q.GO,q.Z1]] as [string,number,number][])if(t>=a&&t<b)tag(c,n,0,-470,280,n==='GO!'?'#58D66B':COL.ink,n==='GO!'?COL.ink:COL.cream,-4,.7+.3*back((t-a)/.14)+.25*(1-eo((t-a)/.12)));
  if(t>mid&&t<q.BACK)tag(c,'SIRF 1 BACHA!',0,-620,125,COL.ink,COL.yellow,-3,back((t-mid)/.18));
  const moving=[q.Z1,q.Z2,q.Z3].some(z=>t>z-.02&&t<z+.2);if(moving)lines(c,t,10,.55);
  if(t>q.LINK&&t<q.N3-.05)tag(c,'HOTSPOT: ON',0,-430,120,'#58D66B',COL.ink,-3,back((t-q.LINK)/.18));
  if(t>q.b1[0]&&t<q.LINK)tag(c,'NETWORK: 0',0,-430,120,COL.ink,COL.cream,3,back((t-q.b1[0])/.18));
}
function closeup(c:C2,t:number){
  const u=t-q.PRESS,d=u<-.09?0:u<0?eo((u+.09)/.09):1,on=u>=0,[sx,sy]=shake(t,[q.PRESS],26);
  c.fillStyle=on?COL.yellow:COL.coral;c.fillRect(-540,-960,1080,1920);
  c.save();c.translate(0,-120);c.rotate(t*.5);c.fillStyle=on?'#FFE27A':'#FF7A5E';for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.beginPath();c.moveTo(0,0);c.lineTo(-150,-1500);c.lineTo(150,-1500);c.fill();}c.restore();
  const z=2.16+.1*cl((t-q.CLOSE)/1.2)+(on?.12*Math.exp(-u*9):0);
  c.save();c.translate(sx,-90+sy);c.rotate(-.03);c.scale(z,z);phone10(c,7,on?Math.max(0,1-Math.max(0,u-.14)*7):d,on);
  const lift=on?eo((u-.14)/.25):0,hv=on?0:(1-d)*(30+Math.sin(t*11)*12);
  c.save();c.translate(58+hv*.8+lift*90,110+hv+lift*110);c.rotate(-.62);thumb(c,.62);c.restore();c.restore();
  if(on)for(let i=0;i<3;i++){const k=cl(u/.5-i*.12);if(k>0&&k<1){c.save();c.globalAlpha=1-k;c.strokeStyle=COL.ink;c.lineWidth=26*(1-k)+4;c.beginPath();c.arc(0,20,220+k*640,0,7);c.stroke();c.restore();}}
}
function sky(c:C2,t:number,u:number,food:boolean){
  c.fillStyle=food?COL.yellow:COL.blue;c.fillRect(-540,-960,1080,1920);
  c.fillStyle=food?'#FFE27A':'#3A50FF';c.beginPath();c.arc(-250,-420,300,0,7);c.fill();
  const v=food?1250:620;for(let i=0;i<8;i++){const x=1000-((u*v*(.5+rnd(i)*.7)+i*290)%2000);cloud(c,x,-700+i*175,.9+rnd(i,5)*.8,.95);}
  if(food)lines(c,t,11,.9);
}
function skyShot(c:C2,t:number){const u=t-q.SKY;sky(c,t,u,false);
  const x=-60+Math.sin(u*2.2)*30,y=-110+Math.sin(u*5)*34,r=Math.sin(u*4)*.14;
  // a crow on the next cloud
  const X=lerp(760,330,eo(u/.5))-u*16,Y=-420+Math.sin(u*3)*8;cloud(c,X,Y+66,1.35);crow(c,X,Y,t,-1);if(u>.8&&u<2.4)tag(c,'?',X+30,Y-135,120,COL.yellow,COL.ink,8,back((u-.8)/.2));
  flyNari(c,x+90,y,1.75,1,.12+r,t,{face:Math.sin(t*3)>0?'scared':'what'});
  // seat belt sign
  c.save();c.translate(-255,-560);const k=back((u-.1)/.2)*(1+.06*Math.sin(u*14));c.scale(k,k);c.beginPath();c.roundRect(-170,-92,340,184,24);c.lineWidth=14;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=Math.sin(u*9)>-.3?COL.yellow:COL.cream;c.fill();
  c.fillStyle=COL.ink;const g=(1-eo((u-.5)/.35))*46;c.fillRect(-150-g*.3,-20,120,40);c.fillRect(30+g*.3,-20,120,40);c.beginPath();c.roundRect(-52-g*.3,-46,62,92,10);c.fill();c.beginPath();c.roundRect(-6+g*.3,-34,58,68,8);c.fill();c.fillStyle=COL.coral;c.beginPath();c.arc(-22-g*.3,0,14,0,7);c.fill();c.restore();
}
function atStall(c:C2,t:number){
  const [sx,sy]=shake(t,[q.SN],26),court=t>q.COURT,cx=SX-170;
  let z=1,fx=0,fy=0;if(!court){const k=io((t-q.STALL)/1.2);z=1.14+.1*k;}else{const k=io((t-lerp(q.e3[0],q.e3[1],.35))/.55)*(1-io((t-q.e4[0]+.25)/.35));z=1.14+.34*k+.09*cl((t-q.COURT)/1.9)*(1-k);fx=lerp(0,-105,k);fy=lerp(0,115,k);}
  c.save();c.translate(sx,sy+120);c.scale(z,z);c.translate(-fx,-fy-120+0);c.translate(-cx,0);street(c,t,cx);
  // Nari comes by once more with a banner
  if(t>q.BAN){const u=t-q.BAN,X=cx+lerp(800,-300,eo(u/1.4))-u*14,Y=-420+Math.sin(u*5)*22;c.save();c.strokeStyle=COL.ink;c.lineWidth=7;c.beginPath();c.moveTo(X+130,Y);c.lineTo(X+300,Y);c.stroke();c.beginPath();for(let i=0;i<=12;i++)c.lineTo(X+300+i*35,Y-62+Math.sin(t*9-i*.7)*12);for(let i=12;i>=0;i--)c.lineTo(X+300+i*35,Y+62+Math.sin(t*9-i*.7)*12);c.closePath();c.lineWidth=12;c.stroke();c.fillStyle=COL.cream;c.fill();c.fillStyle=COL.ink;c.font='62px Anton';c.textAlign='center';c.textBaseline='middle';c.fillText('THANKS, BHAIYA!',X+512,Y+4);c.restore();flyNari(c,X,Y,.86,-1,.05,t,{food:false,face:'laugh'});}
  stall10(c,SX,G,'back',t);
  let op:Pose=[...BL.sorry],of:any='what',od=-1;
  if(!court){if(t>q.SN)op=[-14,-6,58,128,-66,-128,8,3,-8,-8];else if(t>q.SHAD+.5){op=[...N.look];op[1]=-30+Math.sin(t*5)*6;}}
  else{{const l=io((t-q.COURT-.25)/.5);op=mix(T10.hips,[26,-10,40,-60,-46,50,10,4,-10,-12],l);op[1]+=Math.sin(t*7)*7;}of=talk('e1',t)||talk('e3',t)?mouth(t):'shut';if(t>q.e3[0]-.1){const k=eo((t-q.e3[0]+.1)/.2)*(1-eo((t-q.e4[0]-.2)/.2));op=mix(T10.hips,BL.pointAway,k);op[2]=lerp(op[2],74,k);op[3]=lerp(op[3],70+Math.sin(t*12)*4,k);}
    if(t>q.e4[1]-.1){op=mix(T10.hips,BL.offer,eo((t-q.e4[1]+.1)/.2));of='grin';}}
  owner(c,t,{p:op,face:of,dir:od});stall10(c,SX,G,'front',t);
  plateS(c,SX-150,G-214,t<q.GRAB);
  // thief
  let p:Pose,f:any='grin',dir=1,x=HX,food=false,cap=0,air=0;
  if(!court){const w=cl((t-q.STALL)/(q.GRAB-q.STALL));x=lerp(HX-330,HX,w);
    if(w<1){p=mix(run((t-q.STALL)*11),P.stand,.45);f='grin';}
    else{const k=eo((t-q.GRAB)/.18),near=io((t-q.GRAB-.35)/.8);p=mix(aimAt(BL.offer,SX-150,G-270,HX,G,S,1),[-4,-4,100,lerp(140,168,near),-40,20,12,4,-14,-16],k);p[1]+=Math.sin(t*13)*6;p[0]+=Math.sin(t*6.5)*5;f=talk('d1',t)?mouth(t):'laugh';food=t<q.SN;
      if(t>q.SHAD+.45){const u=eo((t-q.SHAD-.45)/.2);p[1]=lerp(-4,-38,u);p[0]=lerp(-4,-12,u);f='what';}
      if(t>q.SN){const u=t-q.SN;p=keys(u,[[0,P.flung],[.4,P.flung]]);f='dizzy';air=Math.sin(cl(u/.5)*3.14)*60;}}}
  else{p=[...BL.sorry];p[0]-=14*io((t-q.COURT-.35)/.4)*(1-eo((t-q.e2[0])/.2));p[1]+=Math.sin(t*6)*5;f='what';dir=1;
    if(t>q.e2[0]-.1){const k=eo((t-q.e2[0]+.1)/.12)*(1-eo((t-q.e3[0]-.5)/.25));p=mix(BL.sorry,N.reach,k);f=talk('e2',t)?mouth(t):'what';}
    const lk=eo((t-lerp(q.e3[0],q.e3[1],.55))/.25)*(1-eo((t-q.e4[0]+.05)/.2));p=mix(p,[2,34,30,110,-14,-4,8,3,-8,-8],lk);if(lk>.5)f=t>q.LOOK?'scared':'what';
    if(t>q.e4[0]-.05){f=talk('e4',t)?(Math.sin(t*24)>-.1?'what':'grin'):'scared';p[1]=10;}}
  shade(c,x);const inHand=court,h=figure(c,x,G,S,dir,p,chor({face:f,air,...(inHand?{held:smallPhone(true),heldA:0}:{})}));
  if(food){c.save();c.translate(h.fist[0]+6,h.fist[1]-34);samosa10(c,1.1);c.restore();}
  // plane-shaped shadow, then the dive
  if(t>q.SHAD&&t<q.SN+.05){const k=io((t-q.SHAD)/(q.SN-q.SHAD));c.save();c.globalAlpha=.28+.3*k;c.fillStyle=COL.ink;c.translate(lerp(cx-620,HX+20,k),lerp(120,60,k));c.rotate(Math.PI/2+Math.sin(t*6)*.08);planeShape(c,lerp(120,470,k));c.fill();c.restore();}
  if(!court&&t>q.SN-.22){const u=(t-q.SN)/.22;const X=HX+70+u*620,Y=u<0?lerp(-80,-420,u*u):lerp(-80,-560,Math.pow(cl(u/1.7),1.3));flyNari(c,X-60,Y+70,1.35,1,u<0?-.4*-u-.1:.45,t,{food:t>q.SN,face:'fierce',sig:0});}
  burst(c,HX+110,-20,t-q.SN,300,COL.yellow);
  c.restore();
  if(!court&&t>q.SN-.15&&t<q.AIR)lines(c,t,12,.8);
  if(!court&&t>q.SN&&t<q.AIR)tag(c,'WHOOSH!',0,-560,210,COL.ink,COL.yellow,-5,back((t-q.SN)/.12));
}
function airShot(c:C2,t:number){const u=t-q.AIR;sky(c,t,u,true);const roll=u>1.05?io((u-1.05)/.75)*Math.PI*2:0;c.save();c.translate(-10,-90+Math.sin(u*6)*26);c.rotate(-roll);flyNari(c,70,-20,1.95,1,.14+Math.sin(u*5)*.08,t,{food:true,face:'laugh'});c.restore();}
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.coral);
  view.add(<Draw fn={c=>{const t=time();c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();
    if(t<q.WHIP)opening(c,t);else if(t>=q.CLOSE&&t<q.WING)closeup(c,t);else if(t<q.SKY)race(c,t);else if(t<q.STALL)skyShot(c,t);else if(t<q.AIR)atStall(c,t);else if(t<q.COURT)airShot(c,t);else atStall(c,t);
    c.restore();}}/>);
  const caps=captions(view,CAP,q,END,545);
  yield* all(time(END,END,linear),caps());
});
