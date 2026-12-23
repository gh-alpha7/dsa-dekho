import {makeScene2D,Txt} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {dadi,girl,diya,mc,ln,Girl} from './people';
import {ber,bowl,fig,shabari,RAM,LAK,GURU,Fig,tree,berTree,TB,hut,flower,dot,oval,DK} from './shadow';
type C2=CanvasRenderingContext2D;type V=[number,number];
const cue=C as any,END=cue.end as number;
const Q=(k:string,f:number)=>cue[k][0]+(cue[k][1]-cue[k][0])*f;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const seg=(t:number,a:number,d:number)=>io((t-a)/d);
const talk=(who:string,t:number)=>{for(const [a,b,w] of cue.talk)if(w===who&&t>=a&&t<=b){const i=t*25,k=Math.floor(i),e=cue.env;return cl(lerp(e[k]??0,e[k+1]??0,i-k)*1.05);}return 0;};
const CAP:Cap[]=[
 ['a1',0,'DADI, BHAGWAN RAM NE'],['a1',.5,'*JOOTHE BER* KYUN KHAYE THE?'],
 ['a2',0,'*LOK KATHA* MEIN KEHTE HAIN'],['a2',.3,'JUNGLE KE EK AASHRAM MEIN'],['a2',.58,'*SHABARI* NAAM KI EK'],['a2',.8,'BHAKT REHTI THI'],
 ['a3',0,'USKE GURU KEH GAYE THE'],['a3',.48,'EK DIN *RAM YAHAN AAYENGE*'],
 ['b1',0,'PHIR?'],['b1',.38,'RAM AA GAYE?'],
 ['b2',0,'NAHI BITIYA'],['b2',.18,'PAR SHABARI *ROZ* AASHRAM KO'],['b2',.41,'*PHOOLON* SE SAJAATI'],['b2',.62,'AUR *ROZ* UNKE LIYE'],['b2',.82,'*BER* CHUNTI'],
 ['b3',0,'ROZ?'],['b3',.42,'*KITNE DIN?*'],
 ['b4',0,'*BARSON*'],['b4',.22,'BAAL *SAFED* HO GAYE'],['b4',.55,'PAR *EK DIN BHI* NAHI CHHODA'],
 ['c1',0,'AUR HAR BER'],['c1',.18,'PEHLE *CHAKHKAR* DEKHTI'],['c1',.46,'*KHATTA* ALAG'],['c1',.68,'*MEETHA* RAM KE LIYE'],
 ['c2',0,'ACHHA!'],['c2',.35,'*ISLIYE* JOOTHE THE!'],
 ['d1',0,'PHIR EK DIN'],['d1',.34,'SACH MEIN'],['d1',.58,'*RAM AA GAYE!*'],
 ['d2',0,'JOOTHE BER?'],['d2',.42,'UNHONE *CHHI* NAHI BOLA?'],
 ['d3',0,'NA'],['d3',.1,'RAM NE *JOOTHAN* NAHI DEKHI'],['d3',.38,'*PYAAR* DEKHA'],['d3',.58,'AUR BADE CHAAV SE'],['d3',.77,'*SAARE BER* KHA LIYE'],
 ['e1',0,'DADI, YE LO'],['e1',.3,'SABSE *MEETHA* WALA'],['e1',.6,'MAINE *CHAKH LIYA* HAI!'],
 ['e2',.12,'ARE!'],['e2',.3,'ISSE *MEETHA BER* TOH'],['e2',.62,'MAINE *KABHI NAHI* KHAYA'],
];
const FO=(z:number)=>`${z}px Anton`;
function strip(c:C2,s:string,x:number,y:number,z:number,bg:string,fg:string,rot:number,u:number,end=9){if(u<=0||end<=0)return;c.save();c.translate(x,y);c.rotate(rot);const k=lerp(1.4,1,back(u/.25))*io(end/.15);c.scale(k,k);c.globalAlpha=cl(u/.08);c.font=FO(z);const w=c.measureText(s).width/2+36;c.fillStyle=bg;c.fillRect(-w,-z*.68,w*2,z*1.36);c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.fillText(s,0,z*.05);c.restore();}
const mith=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,talk:talk('mithi',t),...o});
const heart=(c:C2,x:number,y:number,s:number,f:string)=>{if(s<=0)return;c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=f;c.beginPath();c.moveTo(0,52);c.bezierCurveTo(-95,-8,-52,-74,0,-30);c.bezierCurveTo(52,-74,95,-8,0,52);c.fill();c.restore();};
const orb=(c:C2,x:number,y:number,r:number,a:number)=>{if(a<=0)return;c.save();c.globalAlpha=a;const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'#FFFFFF');g.addColorStop(.35,'#FFF1A0');g.addColorStop(1,'rgba(255,210,31,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();};

// ---------- 1 and 6: the courtyard under the ber tree
const MX=-215,DX=265,G=490,MS=1.62,DS=1.42;
function yard(c:C2,t:number,mode:0|1|2){
  const z1=mode===1?1.42:mode===2?1+.12*seg(t,cue.take,1.6):1+.05*seg(t,.1,3.6);
  c.save();const cx=mode===1?-150:mode===2?lerp(0,95,seg(t,cue.take,1.6)):-40,cy=mode===1?20:60;c.translate(0,mode===1?40:0);c.scale(z1,z1);c.translate(-cx*(1-1/z1)*(mode===1?3.3:1),-cy*(1-1/z1));
  const g=c.createLinearGradient(0,-960,0,300);g.addColorStop(0,'#FF9A4D');g.addColorStop(.6,'#FFD98A');g.addColorStop(1,'#FFE9B8');c.fillStyle=g;c.fillRect(-900,-1100,1800,1500);
  dot(c,390,-330,120+Math.sin(t)*3,'#FFF3DC');c.globalAlpha=.3;dot(c,390,-330,190+Math.sin(t)*8,'#FFF3DC');c.globalAlpha=1;
  // wall, line with a white sheet, floor
  c.fillStyle='#D9603C';c.fillRect(-900,-60,1800,520);c.fillStyle='#F08A55';c.fillRect(-900,-84,1800,30);
  c.fillStyle='#C24E30';for(let i=0;i<30;i++){c.fillRect(-900+(i%10)*190+(Math.floor(i/10)%2)*90,-20+Math.floor(i/10)*110,110,12);}
  ln(c,[[-900,-215],[900,-250]],6,'#7A3A22');
  c.fillStyle='#FFF8EA';c.beginPath();c.moveTo(-60,-232);c.lineTo(330,-240);for(let i=0;i<=8;i++)c.lineTo(330-i*48.7,40+Math.sin(t*1.8+i)*10);c.closePath();c.fill();for(let i=1;i<6;i++)ln(c,[[-60+i*65,-226],[-60+i*65+Math.sin(t*1.8+i)*9,30]],4,'#E9D9BE');
  c.fillStyle='#B5533B';c.fillRect(-900,410,1800,900);c.fillStyle='#C96A45';oval(c,20,470,640,70,'#8E2F4A');oval(c,20,466,600,58,'#C93F55');for(let i=0;i<14;i++)oval(c,20+Math.cos(i*.449)*560,466+Math.sin(i*.449)*48,16,8,COL.yellow);
  // branch of the ber tree
  const sw=Math.sin(t*1.1)*7;ln(c,[[-900,-420],[-420,-400],[60,-330+sw],[260,-345+sw*1.3]],30,'#5E3420');ln(c,[[-300,-390],[-180,-290+sw]],16,'#5E3420');
  for(let i=0;i<34;i++){const x=-560+i*27,y=-395+Math.sin(i*2.1)*52+(x>-100?sw:0)+(x+560)*.06;c.save();c.translate(x,y);c.rotate(i*1.7+Math.sin(t*1.5+i)*.12);oval(c,0,0,36,18,i%3?'#3F7228':'#5E8F34');c.restore();}
  for(let i=0;i<11;i++){const x=-500+i*78,y=-335+Math.sin(i*2.7)*38+(x>-100?sw:0);ln(c,[[x,y-38],[x,y]],4,'#3F7228');ber(c,x+Math.sin(t*1.4+i)*4,y+8,24,0,i%4===2?.15:1,i);}
  for(let i=0;i<3;i++){const u=((t*.13+i*.37)%1);c.save();c.translate(-420+i*330+Math.sin(u*12+i)*50,-330+u*780);c.rotate(u*9);oval(c,0,0,17,8,'#8FA83A');c.restore();}
  // Dadi
  const e=mode===2,gv=e?seg(t,cue.give,.7):0,tk=e?seg(t,cue.take,.45):0,up=e?seg(t,cue.bite-.45,.4)*(1-seg(t,cue.bite+.5,.6)):0,ate=e?seg(t,cue.bite+.1,.3):0;
  const lau=e&&t>cue.take&&t<cue.take+1.4?Math.sin(t*17)*4*Math.sin(cl((t-cue.take)/1.4)*3.14):0;
  const bH:V=mode===0?[-215+MS*112,G-MS*262+Math.sin(t*2.4)*9]:mode===1?[MX+MS*92,G-MS*228+Math.sin(t*2.6)*6]:[lerp(-215+MS*112,42,gv),lerp(G-MS*262,95,gv)+Math.sin(t*2.4)*6*(1-tk)];
  const dRest:V=[-88,-120],reach:V=[(56-DX)/DS,(118-G)/DS],mou:V=[-34,-272];
  let dl:V=[lerp(dRest[0],reach[0],gv*.8+.2*tk),lerp(dRest[1],reach[1],gv*.8+.2*tk)];if(e&&t>cue.take){dl=[lerp(reach[0],mou[0],up),lerp(reach[1],mou[1],up)];if(t>cue.bite+.5){const u=seg(t,cue.bite+.5,.6);dl=[lerp(mou[0],-118,u),lerp(mou[1],-190+Math.sin(t*3)*5,u)];}}
  dadi(c,DX,G+lau,DS,{t,talk:talk('dadi',t),L:dl,R:[92+Math.sin(t*1.5)*6,-96],look:e?[-.9,ate>.5?-.1:.1]:[-.9,.05],smile:1,tilt:-.05+.03*Math.sin(t*1.3)-.05*ate,bendL:lerp(34,-30,up)});
  // bowl of ber between them
  c.save();c.translate(18,455);c.scale(.95,.95);oval(c,0,8,120,26,'#8A5A14');for(let i=0;i<9;i++)ber(c,-80+(i%5)*40+(i>4?20:0),-22-(i>4?28:0),25,0,i%4===1?.2:1,i);c.fillStyle='#E0A02A';c.beginPath();c.moveTo(-122,-12);c.quadraticCurveTo(-90,58,0,58);c.quadraticCurveTo(90,58,122,-12);c.quadraticCurveTo(0,22,-122,-12);c.fill();c.restore();
  // Mithi
  const j=e&&t>cue.bite+.5?-Math.abs(Math.sin((t-cue.bite)*4.2))*26*(1-seg(t,cue.e2[1]-.6,.6)):mode===1?-Math.abs(Math.sin(t*6))*14*seg(t,Q('c2',.0),.2)*(1-seg(t,Q('c2',.75),.4)):0;
  const hold=!(e&&t>cue.take+.05);const mh:V=hold?[(bH[0]-MX)/MS,(bH[1]-G-j)/MS]:[lerp((42-MX)/MS,58,seg(t,cue.take+.2,.5)),lerp((95-G)/MS,-215,seg(t,cue.take+.2,.5))];
  girl(c,MX,G+j,MS,mith(t,{L:e&&t>cue.bite+.5?[-58,-215]:[-78,-122+Math.sin(t*2)*5],R:mh,bendR:hold?26:-20,look:mode===1?[t<Q('c2',.5)?.8:.5,t<Q('c2',.5)?-.3:-.5]:[.9,-.1],smile:mode===0?.8:1,tilt:mode===0?.07*Math.sin(t*1.8):.04*Math.sin(t*3)}));
  // the bitten ber itself, always the same one
  const R=mode===0?74:mode===1?66:lerp(74,60,gv);
  if(hold){const pu=1+(mode===0&&t>Q('a1',.42)&&t<Q('a1',.75)?.14*Math.abs(Math.sin((t-Q('a1',.42))*8)):0);ber(c,bH[0]+16,bH[1]-34+j,R*pu,1,1,.1*Math.sin(t*2));}
  else if(ate<1)ber(c,DX+dl[0]*DS-12,G+dl[1]*DS-26,58*(1-ate*.6),1,1,-.1);
  if(ate>0)for(let i=0;i<9;i++){const u=t-cue.bite-.3-i*.42;if(u>0&&u<3)orb(c,DX-60+Math.sin(i*2.3+u*1.6)*(130+i*12),-30-u*150,46+(i%3)*14,Math.min(1,u*3)*(1-u/3));}
  c.restore();
}

// ---------- the shadow world: ground is y=0
const T2=cue.a2[0]-.15,TC=cue.c1[0]-.3,TM=cue.c2[0]-.25,TD=cue.d1[0]-.25,TH=cue.d2[0]-.25,TE=cue.d3[0]-.25,TY=cue.e1[0]-.3;
const phi=(t:number)=>.25+2*seg(t,Q('b2',.12),cue.b2[1]-Q('b2',.12))+7*io((t-cue.b3[0]-.3)/(Q('b4',.82)-cue.b3[0]-.3));
const ageAt=(t:number)=>seg(t,Q('b3',.4),Q('b4',.5)-Q('b3',.4));
function sky(c:C2,t:number,ph:number,rain:number){
  const a=ph*Math.PI*2,l=cl(.5+Math.sin(a)*1.5),fl=1+Math.sin(t*11)*.012+Math.sin(t*23)*.008;
  c.fillStyle=mc(mc('#1B2A7A','#F08A35',l),'#4E6A8E',rain*.75);c.fillRect(-900,-1500,1800,1530);
  const g=c.createRadialGradient(0,-230,40,0,-230,700*fl);g.addColorStop(0,mc(mc('#6E7FD0','#FFF0A8',l),'#B8CBE0',rain*.7));g.addColorStop(1,l>.5?'rgba(240,138,53,0)':'rgba(27,42,122,0)');c.fillStyle=g;c.fillRect(-900,-1500,1800,1530);
  const f=ph%1,sx=(q:number)=>-Math.cos(q*Math.PI)*430,sy=(q:number)=>-90-Math.sin(q*Math.PI)*500;
  if(f<.5){dot(c,sx(f*2),sy(f*2),62,'#FFF3C4');}else{const q=f*2-1;dot(c,sx(q),sy(q),50,'#FFF8EA');dot(c,sx(q)+20,sy(q)-10,44,mc('#1B2A7A','#6E7FD0',.45));}
  for(let i=0;i<24;i++){c.globalAlpha=(1-l)*(.5+.4*Math.sin(t*3+i));dot(c,rnd(i,1)*1080-540,-250-rnd(i,2)*500,3.5,'#FFF3DC');}c.globalAlpha=1;
}
function world(c:C2,t:number,ph:number,o:{rain?:number,grow?:number,fl:number[],wilt?:number,gone?:number}){
  const gw=o.grow??1,rain=o.rain??0;sky(c,t,ph,rain);
  c.fillStyle='rgba(90,30,50,.45)';c.beginPath();c.moveTo(-900,0);for(let i=0;i<=18;i++)c.lineTo(-900+i*100,-110-60*Math.sin(i*1.3)-(i%2)*24);c.lineTo(900,0);c.fill();
  c.save();c.translate(0,(1-gw)*420);tree(c,-560,430,190,'#3A1A33',t,1);tree(c,520,470,170,'#3A1A33',t,2.3);tree(c,400,260,90,'#5A2A44',t,4);c.restore();
  c.save();c.translate(0,(1-eo(gw*1.3-.3))*460);hut(c,-335,t,o.fl,o.wilt??0);berTree(c,130,t,o.gone??0);c.restore();
  c.fillStyle=DK;c.fillRect(-900,0,1800,900);c.fillStyle='#E8A548';c.fillRect(-300,4,1200,17);for(let i=0;i<16;i++)dot(c,-290+i*56,26+rnd(i)*20,5,'#6A3A4A');
  if(rain>.02){c.globalAlpha=rain*.8;for(let i=0;i<70;i++){const u=(t*1.9+rnd(i,3))%1,x=rnd(i,1)*1300-650-u*90,y=-900+u*900;ln(c,[[x,y],[x-6,y+44]],4,'#E6F0FF');}c.globalAlpha=1;}
}
const lampFrame=(c:C2,x0:number,y0:number,x1:number,y1:number,t:number)=>{c.strokeStyle='#5E3420';c.lineWidth=24;c.strokeRect(x0,y0,x1-x0,y1-y0);c.strokeStyle='#E8A21A';c.lineWidth=5;c.strokeRect(x0-7,y0-7,x1-x0+14,y1-y0+14);
  for(let i=0;i<9;i++){const x=x0+(x1-x0)*i/8;flower(c,x,y0+6+Math.sin(t*1.5+i)*2,20,0,i);}};
const SX0=-478,SY0=-535,SX1=478,SY1=150;
/** theatre: the lit cloth, Dadi and Mithi in front of it */
function theatre(c:C2,t:number){
  c.fillStyle='#1A1038';c.fillRect(-600,-1000,1200,2000);const gl=c.createRadialGradient(0,-180,200,0,-180,900);gl.addColorStop(0,'rgba(255,150,60,.6)');gl.addColorStop(1,'rgba(255,150,60,0)');c.fillStyle=gl;c.fillRect(-600,-1000,1200,2000);
  for(let i=0;i<40;i++){c.globalAlpha=.4+.4*Math.sin(t*2+i*2);dot(c,rnd(i,1)*1080-540,rnd(i,2)*330-930,2+rnd(i,3)*3,COL.cream);}c.globalAlpha=1;
  const zz=seg(t,Q('b2',.1),.8)*.0+.0,pu=.03*Math.sin(t*.5);void zz;
  c.save();c.beginPath();c.rect(SX0,SY0,SX1-SX0,SY1-SY0);c.clip();c.translate(0,95);
  // camera inside the cloth
  const near=(a:number,b:number)=>seg(t,a,.8)*(1-seg(t,b,.7));
  const kN=near(cue.name-.3,cue.guru-.2),kP=near(Q('b2',.6),cue.b2[1]+.1),kF=near(Q('b2',.16),Q('b2',.56)),kE=near(Q('b4',.5),99);
  const Z=1+pu+.42*kN+.38*kP+.38*kF+.22*kE,PX=(-160*kN+90*kP-290*kF+0*kE);c.scale(Z,Z);c.translate(-PX*(1-1/Z)*2.2,0);
  const ph=phi(t),day=Math.floor(ph),rain=seg(t,cue.rain,.4)*(1-seg(t,cue.rain+1.5,.4)),age=ageAt(t);
  const fresh=t<cue.b3[0]?0:t<Q('b4',.82)?cl((ph%1)*1.5-.5):0;
  const pickN=cue.pick.filter((x:number)=>t>x+.3).length;
  world(c,t,ph,{rain,grow:seg(t,T2+.05,1.0),fl:cue.flowers.map((f:number)=>(t-f)/.3),wilt:fresh,gone:t<cue.b3[0]?pickN:(day%2)*3});
  // a deer runs through the forest and birds cross the sky while Dadi sets the scene
  const du=(t-Q('a2',.12))/2.6;if(du>0&&du<1){const dx=lerp(620,-60,du),dy=-Math.abs(Math.sin(du*15))*46,f=Math.sin(du*30);c.save();c.translate(dx,dy);c.fillStyle='#6A2E1C';oval(c,0,-92,62,27,'#8A4424');ln(c,[[-46,-100],[-78,-160]],19,'#8A4424');oval(c,-92,-166,27,14,'#8A4424',-.3);oval(c,-70,-182,13,6,'#8A4424',.6);dot(c,-97,-169,3.5,DK);dot(c,62,-104,9,'#FFF3DC');for(const [q,k] of [[-42,1],[-30,-1],[34,1],[46,-1]])ln(c,[[q,-80],[q+f*k*20,-42],[q+f*k*32,-4]],9,'#6A2E1C');for(let i=0;i<5;i++)dot(c,-28+i*15,-100+(i%2)*10,4,'#FFE9A0');c.restore();}
  for(let i=0;i<5;i++){const bu=(t-Q('a2',.3)-i*.12)/3;if(bu>0&&bu<1){const X=lerp(-520,520,bu),Y=-400-i*26+Math.sin(bu*9+i)*18,w=Math.sin(t*14+i)*15;ln(c,[[X-24,Y-w],[X,Y],[X+24,Y-w]],6,DK);}}
  // Shabari
  const tN=cue.name-.25,w1=seg(t,cue.flowers[0]-1.3,1),w2=seg(t,Q('b2',.55),.9),w3=seg(t,cue.b3[0]-.1,1),x=lerp(lerp(lerp(-140,-215,w1),62,w2),-130,w3);
  const wk=(w:number)=>w>0&&w<1;const walking=wk(w1)||wk(w2)||wk(w3);const left=(t>cue.flowers[0]-1.4&&t<Q('b2',.54))||(wk(w3));
  let h1:V=[38,-145],h2:V=[52,-150],load=false;
  if(t<cue.guru){h1=[62,-190+Math.sin(t*3)*5];load=true;}
  else if(t>cue.point&&t<Q('b2',.12)){h1=[36,-196];h2=[40,-198];}
  if(t>cue.flowers[0]-.25&&t<Q('b2',.53)){h1=[62,-258+Math.sin(t*9)*12];h2=[70,-240+Math.cos(t*9)*12];}
  let fly:any=null;for(const p of cue.pick){const u=t-p;if(u>-.3&&u<.62){const r=seg(t,p-.25,.3)*(1-seg(t,p+.2,.35));h1=[lerp(38,55,r),lerp(-145,-290,r)];if(u>.05&&u<.6)fly=1;}}
  const bowlOn=t>Q('b2',.55);if(bowlOn)h2=[50,-128];
  const beh=(age>.0&&t>cue.b4[0])?seg(t,Q('b4',.5),.6):0;if(beh>0)h1=[lerp(38,46,beh),lerp(-145,-248,beh)];
  if(t>tN){const p=back((t-tN)/.4);fig(c,x,4,p*1.0,left?-1:1,shabari(age,{h1,h2,walk:walking?t*11:undefined,nod:t>cue.b4[0]?.04*Math.sin(t*1.5):.05*Math.sin(t*2),smile:beh>0?.4:1}));
    if(load)ber(c,x+72,-206+Math.sin(t*3)*5,22*p,0,1);
    if(bowlOn){const bx=x+50*(left?-1:1),n=t<cue.b3[0]?pickN+1:6;c.save();c.translate(0,age*18);c.translate(age*20,0);bowl(c,bx+8,-112,.42,n,0);if(fly)ber(c,x+58,h1[1]-10,14);c.restore();}}
  // the guru points down the path, then turns into light
  const gi=seg(t,cue.guru,.5),go=seg(t,cue.leave-.1,.9);
  if(gi>0&&go<1){const pt=seg(t,cue.point-.2,.4);c.save();c.translate(0,-go*120);fig(c,25,4,1.08*lerp(.6,1,back(gi))*(1-go*.6),pt>.5?1:-1,{...GURU,h1:pt>.5?[96,-196]:[60,-215+Math.sin(t*4)*6],h2:[46,-120],bangle:false} as Fig);ln(c,[[-5,-240],[-5,0]],8*(1-go),'#5E3420');c.restore();
    if(go>0)for(let i=0;i<8;i++)orb(c,25+Math.sin(i*2+t*2)*80,-150-go*260-i*24,34,(1-go));}
  const pa=seg(t,cue.point,.2)*(1-seg(t,Q('b2',.1),.5));if(pa>0){for(let i=0;i<9;i++){const u=t-cue.point-i*.09;if(u>0)orb(c,120+i*46,-6-Math.abs(Math.sin(t*3-i*.6))*20,34,pa);}
    if(t>Q('a3',.6)){const s=back((t-Q('a3',.6))/.4)*pa;c.save();c.translate(330,-250);c.scale(s*1.1,s*1.1);orb(c,0,0,150,.95);c.strokeStyle=DK;c.lineWidth=14;c.lineCap='round';c.beginPath();c.arc(-22,0,72,-1.15,1.15);c.stroke();c.strokeStyle='#E8892A';c.lineWidth=7;c.stroke();ln(c,[[7,-66],[7,66]],4,DK);ln(c,[[-34,0],[62,0]],7,DK);c.fillStyle=DK;c.beginPath();c.moveTo(80,0);c.lineTo(54,-15);c.lineTo(54,15);c.fill();c.restore();}}
  if(beh>0){for(let i=0;i<5;i++){const u=((t*.22+i*.21)%1);c.save();c.translate(480-u*560,-380+u*370+Math.sin(u*9+i)*30);c.rotate(u*8+i);oval(c,0,0,13,6,'#B8822E');c.restore();}}
  c.restore();
  lampFrame(c,SX0,SY0,SX1,SY1,t);
  diya(c,0,470,.95,t);
  const ex=t>cue.b1[0]-.1&&t<cue.b1[1]+.2?1:0,wo=t>cue.b3[0]-.1&&t<cue.b3[1]+.2?1:0,say=talk('dadi',t);
  girl(c,-300,515,.92+.07*seg(t,cue.b1[0]-.2,.3)*(1-seg(t,cue.b2[0],.4)),mith(t,{L:ex||wo?[-70,-250+Math.sin(t*12)*14]:[-58,-120],R:ex||wo?[70,-250+Math.cos(t*12)*14]:[62,-120],look:ex||wo?[.9,0]:[.6,-.9],smile:t>cue.b4[0]?.75:.9,tilt:Math.sin(t*1.2)*.05,run:undefined}));
  dadi(c,295,515,.84,{t,talk:say,L:[lerp(-88,-150,.5+.5*Math.sin(t*1.3)),lerp(-120,-215,say>.05?1:.3)],R:[88,-92],look:[-.6,ex||wo?.1:-.5],smile:1,tilt:-.03+.03*Math.sin(t*1.1)});
  // words above the cloth
  const Y=-668;
  strip(c,'LOK KATHA',0,Y,150,COL.yellow,COL.ink,-.02,t-T2-.5,cue.name-t);strip(c,'SHABARI',0,Y,150,COL.coral,COL.cream,.02,t-cue.name,cue.guru-t);
  strip(c,'GURU KA VACHAN',0,Y,130,COL.cream,COL.ink,-.02,t-cue.guru-.1,cue.point+.1-t);strip(c,'RAM AAYENGE!',0,Y,155,COL.yellow,COL.ink,.02,t-cue.point-.15,cue.b1[0]-t);
  strip(c,'AA GAYE?',0,Y,150,COL.coral,COL.cream,-.03,t-Q('b1',.35),cue.b2[0]-t);strip(c,'NAHI...',0,Y,150,COL.cream,COL.ink,.02,t-cue.b2[0]-.05,Q('b2',.2)-t);
  strip(c,'ROZ PHOOL',0,Y,155,COL.yellow,COL.ink,-.02,t-Q('b2',.22),Q('b2',.62)-t);strip(c,'ROZ BER',0,Y,150,COL.coral,COL.cream,.02,t-Q('b2',.64),cue.b3[0]-t);
  strip(c,'KITNE DIN?',0,Y,155,COL.cream,COL.ink,-.03,t-Q('b3',.4),cue.b4[0]-t);strip(c,'BARSON...',0,Y,150,COL.yellow,COL.ink,.02,t-cue.b4[0],Q('b4',.55)-t);strip(c,'EK DIN BHI NAHI CHHODA',0,Y,92,COL.coral,COL.cream,-.02,t-Q('b4',.57));
}
// lit cloth over the whole frame
const cloth=(c:C2,t:number)=>{const f=1+Math.sin(t*11)*.012+Math.sin(t*23)*.008;c.fillStyle='#D9602A';c.fillRect(-600,-1000,1200,2000);const g=c.createRadialGradient(0,-120,60,0,-120,820*f);g.addColorStop(0,'#FFF3B8');g.addColorStop(.55,'#FFBE55');g.addColorStop(1,'rgba(217,96,42,0)');c.fillStyle=g;c.fillRect(-600,-1000,1200,2000);c.globalAlpha=.07;for(let i=0;i<48;i++)ln(c,[[-600+i*25,-1000],[-600+i*25,1000]],2,DK);c.globalAlpha=1;};

// ---------- 3: tasting, close
function taste(c:C2,t:number){
  cloth(c,t);c.save();const zz=1+.05*seg(t,cue.c1[0],6);c.scale(zz,zz);
  c.save();c.translate(-60,0);tree(c,-560,900,230,'rgba(90,30,50,.35)',t,1);tree(c,640,880,230,'rgba(90,30,50,.35)',t,2);c.restore();
  let cur:any=null;for(const p of cue.taste)if(t>=p[0])cur=p;
  const u=cur?t-cur[0]:9,sweet=cur?cur[1]:1,up=seg(u,0,.35)*(1-seg(u,.72,.3)),sour=!sweet&&u>.48&&u<1.1?1:0;
  const bitten=u>.42,s=2.75,fx=-110+(sour?Math.sin(t*60)*7:0),fy=640;
  const HB:V=[lerp(70,53,up),lerp(-128,-212,up)];
  fig(c,fx,fy,s,1,shabari(1,{stoop:.06,h1:HB,h2:[70,-120],shut:sour===1||(sweet&&u>.5&&u<1.0),smile:sour?-1.2:1.1,nod:sour?-.1:sweet&&u>.5?.07*Math.sin(t*12):.03}));
  // stone slab
  c.fillStyle='#5A2A44';c.fillRect(-700,392,1400,700);c.fillStyle='#8A4A5A';c.fillRect(-700,380,1400,26);
  const nS=cue.taste.filter((p:any)=>p[1]&&t>p[0]+1.05).length,nK=cue.taste.filter((p:any)=>!p[1]&&t>p[0]+1.05).length;
  for(let i=0;i<2+nK;i++)ber(c,-430+i*66,352-(i>2?48:0)+(i>2?0:0),36,1,.12,i);
  bowl(c,310,385,1.45,4+nS,1);
  // the ber being tasted
  if(cur&&u<1.08){const cs=Math.cos(.06),sn=Math.sin(.06);const hx=HB[0]*cs-(HB[1]+135)*sn,hy=HB[0]*sn+(HB[1]+135)*cs-135;const H:V=[fx+hx*s,fy+hy*s];const q=seg(u,.75,.33),T:V=sweet?[310,290]:[-300,300];
    const bx=lerp(H[0]+20,T[0],q),by=lerp(H[1]-14,T[1],q)-Math.sin(q*Math.PI)*150;ber(c,bx,by,lerp(50,36,q),bitten?1:0,sweet?1:.12,q*5);
    if(bitten&&u<.75)for(let i=0;i<6;i++){const a=i*1.05,l=70+(u-.42)*190;c.globalAlpha=1-(u-.42)/.33;dot(c,bx+Math.cos(a)*l,by+Math.sin(a)*l,8,sweet?'#D23A1E':'#6E8A2A');c.globalAlpha=1;}}
  c.restore();
  strip(c,'CHAKHKAR DEKHTI',0,-650,130,COL.yellow,COL.ink,-.02,t-Q('c1',.12),Q('c1',.44)-t);
  strip(c,'KHATTA: ALAG',0,-650,150,'#5E7A22',COL.cream,-.03,t-Q('c1',.45),Q('c1',.67)-t);strip(c,'MEETHA:',0,-660,150,COL.coral,COL.cream,.02,t-Q('c1',.68));strip(c,'RAM KE LIYE',0,-480,120,COL.yellow,COL.ink,-.02,t-Q('c1',.82));
}
// ---------- 4: he comes
const full=(t:number)=>({fl:[1,1,1,1,1,1,1],wilt:0,gone:0,rain:0});
function arrive(c:C2,t:number){
  c.save();const z=lerp(1.12,1.22,seg(t,cue.d1[0],4));c.translate(0,330);c.scale(z,z);c.translate(0,0);
  world(c,t,.2,full(t));const w=seg(t,cue.ram,cue.stop-cue.ram),mv=w>0&&w<1,rx=lerp(760,165,w),lx=lerp(960,312,w);
  const gl=c.createRadialGradient(rx,-190,20,rx,-190,420);gl.addColorStop(0,'rgba(255,250,210,.95)');gl.addColorStop(1,'rgba(255,240,160,0)');c.fillStyle=gl;c.fillRect(rx-430,-640,860,640);
  for(let i=0;i<34;i++){const u=t-cue.ram-.1-rnd(i,4)*2.6;if(u>0){const q=(u*.42)%1;flower(c,rnd(i,1)*1100-550+Math.sin(u*2+i)*26,-760+q*760,11+rnd(i,2)*8,0,i);}}
  fig(c,lx,4,1.1,-1,{...LAK,bow:true,h1:[34,-140],h2:[-30,-135],walk:mv?t*7+1:undefined} as Fig);
  fig(c,rx,4,1.2,-1,{...RAM,bow:true,halo:1,h1:w>=1?[62,-178]:[30,-140],h2:[-30,-135],walk:mv?t*7:undefined,garland:true} as Fig);
  const see=seg(t,cue.ram+.5,.5);fig(c,-150,4,1.12,1,shabari(1,{h1:[lerp(44,52,see),lerp(-245,-205,see)],h2:[lerp(52,56,see),lerp(-150,-207,see)],stoop:.2+.08*see,smile:1.3,nod:see*.12}));
  c.restore();
  strip(c,'EK DIN...',0,-650,150,COL.cream,COL.ink,-.02,t-cue.d1[0]-.1,Q('d1',.56)-t);strip(c,'RAM AA GAYE!',0,-650,160,COL.yellow,COL.ink,.02,t-Q('d1',.58));
}
// ---------- 5a: the bowl held out; a hand stops above it
function offer(c:C2,t:number){
  cloth(c,t);const tr=Math.sin(t*9)*4,h=seg(t,TH+.3,.9),y=-60+tr,hy=lerp(-640,-455,h)+Math.sin(t*2)*8;
  const z=1+.07*seg(t,cue.d2[0],3.2);c.save();c.scale(z,z);
  for(const d of [0,1]){for(const [w,k] of [[118,DK],[96,'#A8623A']] as [number,string][])ln(c,[[-760,150+d*60],[-330,130+d*30],[-120+d*190,y+82]],w,k);ln(c,[[-520+d*20,85+d*54],[-500+d*20,205+d*54]],20,COL.yellow);}
  c.fillStyle='#C9402A';c.beginPath();c.moveTo(-760,20);c.lineTo(-560,30);c.lineTo(-530,330);c.lineTo(-760,360);c.fill();
  bowl(c,0,y+60,2.6,11,1);
  for(const [w,k] of [[104,DK],[82,'#4C6FC4']] as [number,string][]){ln(c,[[760,-500],[420,hy-14],[215,hy+14]],w,k);}
  for(const [w,k] of [[40,DK],[27,'#4C6FC4']] as [number,string][]){for(let i=0;i<4;i++)ln(c,[[205,hy-14+i*18],[128-i*6,hy-6+i*24],[70+i*14,hy+34+i*24]],w-6,k);ln(c,[[225,hy+44],[190,hy+96],[150,hy+118]],w,k);}
  c.save();c.translate(420,hy-14);c.rotate(-.12);c.fillStyle='#E8A21A';c.fillRect(-20,-62,40,124);dot(c,0,0,14,COL.coral);c.restore();
  c.restore();
  girl(c,-345,690,1.25,mith(t,{L:[-70,-150],R:[lerp(62,46,h),lerp(-150,-232,h)],look:[.8,-.8],smile:.7,tilt:.07}));
  strip(c,'JOOTHE BER?',0,-655,155,COL.coral,COL.cream,-.02,t-cue.d2[0]-.05,Q('d2',.42)-t);strip(c,'CHHI NAHI BOLA?',0,-655,138,COL.cream,COL.ink,.02,t-Q('d2',.44));
}
// ---------- 5b: he saw the love
function eat(c:C2,t:number){
  c.save();const z=lerp(1.5,1.4,seg(t,cue.d3[0],8));c.translate(-25,350);c.scale(z,z);
  sky(c,t,.2,0);tree(c,-470,360,150,'#5A2A44',t,1);tree(c,480,380,150,'#5A2A44',t,2.3);c.fillStyle=DK;c.fillRect(-900,0,1800,900);c.fillStyle='#E8A548';c.fillRect(-900,4,1800,14);
  const E=cue.eat as number[];let k=-1;E.forEach((x,i)=>{if(t>=x)k=i;});const u=k<0?9:t-E[k],up=seg(u,0,.38)*(1-seg(u,.5,.25));
  const gl=c.createRadialGradient(120,-150,20,120,-150,330);gl.addColorStop(0,'rgba(255,250,210,.95)');gl.addColorStop(1,'rgba(255,240,160,0)');c.fillStyle=gl;c.fillRect(-230,-500,700,500);
  c.fillStyle='#8A4A5A';c.beginPath();c.roundRect(32,-30,190,34,10);c.fill();
  fig(c,268,4,.98,-1,{...LAK,bow:true,h1:[34,-142],h2:[-30,-135],smile:1.2} as Fig);
  fig(c,122,-26,1.06,-1,{...RAM,sit:true,halo:1+.15*Math.sin(t*3),garland:true,h1:[lerp(84,46,up),lerp(-112,-216,up)],h2:[56,-112],smile:1.3,shut:u>.4&&u<.95} as Fig);
  fig(c,-150,4,1,1,shabari(1,{sit:true,h1:[46,-196],h2:[50,-198],stoop:.16,smile:1.4,nod:.05*Math.sin(t*2),shut:t>Q('d3',.42)}));
  const n=Math.max(0,[9,8,7,5,3,1,0][k+1]);bowl(c,-10,-6,.62,n,1);
  if(u<.42)ber(c,122-1.06*lerp(84,46,up)-6,-26+1.06*(lerp(-112,-216,up)+84)-10,17,1);
  E.forEach((x,i)=>{for(let j=0;j<2;j++){const v=t-x-.45-j*.2;if(v>0&&v<4.5)orb(c,100+Math.sin(v*1.3+i*2+j)*(30+v*46)-j*30,-300-v*62,40+(i%3)*8,Math.min(1,v*4)*(1-v/4.5));}});
  const hb=back((t-Q('d3',.4))/.5);if(hb>0){orb(c,-10,-118,120*hb,.95);heart(c,-10,-112+Math.sin(t*2)*4,.55*hb*(1+.07*Math.sin(t*5)),'#F2A900');};
  c.restore();
  const jx=Q('d3',.12);strip(c,'JOOTHAN',0,-655,150,COL.cream,COL.ink,-.02,t-jx,Q('d3',.37)-t);const cr=eo((t-Q('d3',.24))/.25);if(cr>0&&t<Q('d3',.36))ln(c,[[-270,-650+14],[-270+540*cr,-650-14*cr]],20,'#E23E22');
  strip(c,'PYAAR DEKHA',0,-655,165,COL.yellow,COL.ink,.02,t-Q('d3',.38),Q('d3',.76)-t);strip(c,'SAARE KHA LIYE!',0,-655,140,COL.coral,COL.cream,-.02,t-Q('d3',.77));
}
function open(c:C2,t:number,at:number,x:number,y:number,f:()=>void){const u=(t-at)/.6;if(u<=0)return;c.save();if(u<1){c.beginPath();c.arc(x,y,1500*io(u),0,7);c.clip();}f();c.restore();if(u<1){c.strokeStyle='#E8A21A';c.lineWidth=16;c.beginPath();c.arc(x,y,1500*io(u),0,7);c.stroke();}}
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);
  view.add(<Txt text={'.'} fontFamily={'Anton'} opacity={0}/>);
  view.add(<Draw fn={c=>{const t=time();
    if(t<T2+.65){yard(c,t,0);const o=seg(t,T2-.25,.4);strip(c,'JOOTHE BER',0,-655,165,COL.coral,COL.cream,-.025,1,1-o);strip(c,'RAM NE KYUN KHAYE?',0,-490,108,COL.yellow,COL.ink,.018,1,1-o);}
    if(t<TC+.65)open(c,t,T2,135,-100,()=>theatre(c,t));
    if(t<TM+.65)open(c,t,TC,40,-60,()=>taste(c,t));
    if(t<TD+.65)open(c,t,TM,-60,60,()=>{yard(c,t,1);strip(c,'ISLIYE JOOTHE THE!',0,-650,118,COL.yellow,COL.ink,-.03,t-Q('c2',.36));});
    if(t<TH+.65)open(c,t,TD,0,0,()=>arrive(c,t));
    if(t<TE+.65)open(c,t,TH,40,-60,()=>offer(c,t));
    if(t<TY+.65)open(c,t,TE,0,-60,()=>eat(c,t));
    open(c,t,TY,-20,60,()=>{yard(c,t,2);strip(c,'YE LO, DADI!',0,-650,150,COL.yellow,COL.ink,-.02,t-cue.e1[0]-.1,cue.take-t);strip(c,'SABSE MEETHA!',0,-650,155,COL.coral,COL.cream,.02,t-Q('e2',.32));});
  }}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
