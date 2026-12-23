import {makeScene2D,Txt} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {dadi,girl,kite,thread,fray,hang,knot,diya,mc,ln,Girl,SKIN} from './people';
type C2=CanvasRenderingContext2D;type V=[number,number];
const cue=C as any,END=cue.end as number;
const Q=(k:string,f:number)=>cue[k][0]+(cue[k][1]-cue[k][0])*f;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const seg=(t:number,a:number,d:number)=>io((t-a)/d);
const talk=(who:string,t:number)=>{for(const [a,b,w] of cue.talk)if(w===who&&t>=a&&t<=b){const i=t*25,k=Math.floor(i),e=cue.env;return cl(lerp(e[k]??0,e[k+1]??0,i-k)*1.05);}return 0;};
const CAP:Cap[]=[
 ['a1',0,'YE *TOOTA DHAGA* JOD DO'],['a1',.65,'PAR *GAANTH* NAHI PADNI CHAHIYE!'],
 ['a2',0,'BAS ITNA SA?'],['a2',.46,'ARE!'],['a2',.7,'YE JUDTA HI *NAHI!*'],
 ['a3',0,'AUR YE *MUNH* KYUN PHOOLA HAI?'],
 ['b1',0,'PINKI NE MERI *PATANG* PHAAD DI!'],['b1',.46,'AB USSE KABHI *BAAT NAHI* KARUNGI'],['b1',.88,'*KATTI!*'],
 ['b2',0,'KATTI?'],['b2',.22,'ISI *DHAGE* KI BAAT'],['b2',.47,'RAHIM KAREEB *400 SAAL*'],['b2',.69,'PEHLE KEH GAYE'],
 ['c3',0,'*CHATKAAY* MATLAB?'],
 ['d1',0,'*JHATKE* SE'],['d1',.26,'PYAAR BHI EK *DHAGA* HAI'],['d1',.56,'GUSSE MEIN *JHATKA* DOGI'],['d1',.84,'TOH *TOOT* JAAYEGA'],
 ['d2',0,'TOH MAIN PHIR *JOD LUNGI!*'],
 ['d3',0,'JUD TOH JAAYEGA, BITIYA'],['d3',.57,'PAR *GAANTH* REH JAAYEGI'],
 ['e1',0,'TOH *GUSSA* AAYE, TOH KYA KARUN?'],
 ['e2',0,'PATANG ZOR SE KHINCHE'],['e2',.34,'TOH DHAGA *TODTE* HAIN KYA?'],['e2',.73,'THODI *DHEEL* DETE HAIN'],
 ['e3',0,'MATLAB, GUSSA THODA'],['e3',.45,'*DHEELA* CHHOD DUN?'],
 ['f1',0,'PINKI!'],['f1',.3,'AA JA'],['f1',.48,'NAYI PATANG *SAATH* MEIN BANAYENGE!'],
 ['f2',0,'DEKHA?'],['f2',.31,'NA DHAGA *TOOTA*'],['f2',.74,'NA *GAANTH* PADI'],
];
const FO=(z:number)=>`${z}px Anton`;
function txt(c:C2,s:string,x:number,y:number,z:number,f:string,al:CanvasTextAlign='center'){c.font=FO(z);c.textAlign=al;c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y);}
/** text on a coloured strip, pops in at u=0 */
function strip(c:C2,s:string,x:number,y:number,z:number,bg:string,fg:string,rot:number,u:number){if(u<=0)return;c.save();c.translate(x,y);c.rotate(rot);const k=lerp(1.5,1,back(u/.25));c.scale(k,k);c.globalAlpha=cl(u/.08);c.font=FO(z);const w=c.measureText(s).width/2+36;c.fillStyle=bg;c.fillRect(-w,-z*.68,w*2,z*1.36);txt(c,s,0,z*.02,z,fg);c.restore();}
const cam=(c:C2,x:number,y:number,z:number)=>{c.scale(z,z);c.translate(-x,-y);};

// ---------- rooftop. dusk: 0 sunset, 1 late evening
function roof(c:C2,t:number,dusk:number,sun:V|null){
  const g=c.createLinearGradient(0,-960,0,330);
  g.addColorStop(0,mc('#3A2A9A',COL.ink,dusk*.6));g.addColorStop(.42,mc('#B0408A','#4A2A8A',dusk));g.addColorStop(.74,mc(COL.coral,'#C24A6A',dusk));g.addColorStop(1,mc(COL.yellow,'#FF9A4D',dusk));
  c.fillStyle=g;c.fillRect(-1400,-1400,2800,1800);
  if(sun){const r=c.createRadialGradient(sun[0],sun[1],120,sun[0],sun[1],560);r.addColorStop(0,'rgba(255,225,110,.75)');r.addColorStop(1,'rgba(255,210,31,0)');c.fillStyle=r;c.fillRect(-900,-1200,1800,1700);
    c.fillStyle='#FFE27A';c.beginPath();c.arc(sun[0],sun[1],205+Math.sin(t*1.5)*4,0,7);c.fill();}
  for(let i=0;i<34;i++){c.globalAlpha=dusk*(.35+.4*Math.sin(t*2+i*2));if(c.globalAlpha>0){c.fillStyle=COL.cream;c.beginPath();c.arc(rnd(i,1)*1080-540,rnd(i,2)*620-930,2.5+rnd(i,3)*2,0,7);c.fill();}}c.globalAlpha=1;
  // clouds and far kites
  for(let i=0;i<4;i++){const x=((rnd(i,4)*1500+t*9*(1+i*.3))%1600)-800,y=-560+i*170;c.globalAlpha=.16;c.fillStyle=COL.cream;c.beginPath();c.roundRect(x,y,320-i*30,24,12);c.roundRect(x+60,y-20,170,24,12);c.fill();}c.globalAlpha=1;
  // skyline
  c.fillStyle=mc('#8A2F62','#2A1C5C',dusk);for(let i=0;i<16;i++){const h=70+rnd(i,6)*150;c.fillRect(-760+i*100,330-h,96,h);if(i%3===0){c.fillRect(-735+i*100,330-h-34,44,34);}}
  c.fillStyle=COL.yellow;for(let i=0;i<22;i++){c.globalAlpha=.25+.6*dusk;c.fillRect(-745+(i*73)%1500,190+rnd(i,7)*90,13,17);}c.globalAlpha=1;
  // parapet and floor
  c.fillStyle=mc('#D9603C','#8A3A4E',dusk);c.fillRect(-1400,290,2800,150);c.fillStyle=mc('#F08A55','#A84F58',dusk);c.fillRect(-1400,270,2800,30);
  c.fillStyle=mc('#A63E2E','#66283F',dusk);for(let i=0;i<22;i++){const x=-1080+i*100;c.beginPath();c.moveTo(x-20,425);c.lineTo(x-20,355);c.arc(x,355,20,Math.PI,0);c.lineTo(x+20,425);c.fill();}
  c.fillStyle=mc('#B5533B','#5E2A48',dusk);c.fillRect(-1400,430,2800,1000);c.strokeStyle=mc('#9A4030','#4E2140',dusk);c.lineWidth=5;
  for(let i=1;i<6;i++){c.beginPath();c.moveTo(-1400,430+i*i*22);c.lineTo(1400,430+i*i*22);c.stroke();}
}
function farKites(c:C2,t:number,ks:[number,number,number][]){ks.forEach(([x,y,r],i)=>{const X=x+Math.sin(t*.8+i*2)*26,Y=y+Math.cos(t*1.1+i)*16;c.globalAlpha=.6;ln(c,[[X,Y+r],[X+Math.sin(t+i)*10,Y+r*3]],3,COL.cream);c.globalAlpha=1;kite(c,X,Y,r,.3*Math.sin(t*.9+i)+.2,[COL.blue,COL.cream,COL.coral][i%3],[COL.yellow,COL.coral,COL.cream][i%3],0,t+i);});}
function spool(c:C2,x:number,y:number,s:number,rot:number){c.save();c.translate(x,y);c.scale(s,s);c.rotate(rot);ln(c,[[-70,0],[70,0]],13,'#8A5130');c.fillStyle=COL.coral;c.beginPath();c.roundRect(-36,-29,72,58,12);c.fill();for(let i=0;i<5;i++)ln(c,[[-28+i*14,-26],[-22+i*14,26]],4,'#B8301A');c.fillStyle='#A8683E';c.fillRect(-46,-36,12,72);c.fillRect(34,-36,12,72);c.restore();}
const mith=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,talk:talk('mithi',t),...o});

// ---------- 1: the dare
const DX=-275,MX=300,G=478,DS=1.56,MS=1.6;
function dare(c:C2,t:number){
  const a3=cue.a3[0],b1=cue.b1[0],dn=seg(t,cue.drop,.4),low=seg(t,cue.drop+.25,.5);
  const face=seg(t,a3-.1,.7)*(1-seg(t,b1-.15,.45));
  const sh=t>cue.katti&&t<cue.katti+.3?Math.sin(t*90)*9*(1-(t-cue.katti)/.3):0;
  const inn=.09*seg(t,Q('a1',.16),1.6)*(1-low);
  c.save();cam(c,lerp(0,230,face)+sh,lerp(0,70,face)-inn*260,lerp(1,1.42,face)+inn+.02*Math.sin(t*.7));
  roof(c,t,0,[5,-225]);farKites(c,t,[[-400,-330,34],[430,-420,42],[330,-150,24]]);
  let p=0;for(const s of cue.push)p=Math.max(p,seg(t,s-.1,.26)*(1-seg(t,s+.2,.2)));
  const hold=1-low,wob=Math.sin(t*3.1)*9*(1-p);
  const dh:V=[lerp(-140,-112,p)+wob*.4,lerp(-205,-222,p)+wob],mh:V=[lerp(150,122,p),lerp(-190,-215,p)-wob];
  const dH:V=[lerp(-200,dh[0],hold),lerp(330,dh[1],hold)],mH:V=[lerp(215,mh[0],hold),lerp(330,mh[1],hold)];
  const u=t-b1,kin=back(cl((u+.15)/.45)),cr=seg(t,cue.katti-.55,.4),sulk=seg(t,cue.drop,.4);
  const sp:V=[-400,452];
  // thread tails behind the figures
  thread(c,hang([sp[0]+30,sp[1]-20],dH,40),17);
  const kiteY=lerp(-900,-265,kin)+Math.sin(t*2)*8;
  dadi(c,DX,G,DS,{t,talk:talk('dadi',t),L:[-92,-78],R:[(dH[0]-DX)/DS,(dH[1]-G)/DS],bendR:lerp(-20,-62,hold)*-1,look:[.8,lerp(.1,-.9,hold)],smile:1,tilt:.05*Math.sin(t*1.3)});
  spool(c,sp[0],sp[1],1,-.2);
  const kh:V=[(20-MX)/MS*.55,(-60-G)/MS*.9];
  const hx=(mH[0]-MX)/MS,hy=(mH[1]-G)/MS,k1=kin*(1-cr);
  girl(c,MX,G,MS,mith(t,{L:[lerp(hx,-106,k1),lerp(hy,-398,k1)],R:[74,-110],cross:Math.max(cr,face*.0),puff:sulk,smile:lerp(1,-.9,sulk),look:[lerp(-.8,cr>.5?.9:-.5,sulk),lerp(-.9,.25,sulk)],tilt:cr*.09,bendL:lerp(14,-52,Math.max(hold,k1))}));
  if(hold>.02){
    // the two broken ends: they meet, then fall apart
    const gap=lerp(74+26*seg(t,.1,.35)*(1-seg(t,.5,.5))+16*Math.sin(cl((t-Q('a1',.24))/1.4)*Math.PI*4),6,p),yy=-232+Math.sin(t*2.3)*5,drp=dn*150;
    c.globalAlpha=cl(hold*3);
    const e1:V=[5-gap,yy+drp-(1-p)*8],e2:V=[5+gap,yy+drp+(1-p)*10];
    thread(c,hang(dH,e1,-16*(1-dn)-20*dn),25);thread(c,hang(mH,e2,-16*(1-dn)-20*dn),25);
    fray(c,e1[0],e1[1],dn*1.2,25,t);fray(c,e2[0],e2[1],Math.PI-dn*1.2,25,t+2);
    const tw=t-Q('a1',.24);for(const d of [0,.35,.7]){const w=(tw-d)/.7;if(w>0&&w<1){c.globalAlpha=1-w;c.strokeStyle=COL.coral;c.lineWidth=12;c.beginPath();c.arc(5,yy,70+w*150,0,7);c.stroke();c.globalAlpha=1;}}
    if(p>.8)for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;ln(c,[[5+Math.cos(a)*56,yy+Math.sin(a)*56],[5+Math.cos(a)*88,yy+Math.sin(a)*88]],9,COL.cream);}
    c.globalAlpha=1;
    const nk=t-cue.noknot,no=1-seg(t,cue.a2[0]-.1,.25);if(nk>0&&no>0){const k=back(nk/.35)*no;c.save();c.translate(5,-330);c.scale(k,k);c.fillStyle=COL.cream;c.beginPath();c.arc(0,0,92,0,7);c.fill();knot(c,0,-8,34,t);const z=eo((nk-.5)/.2);if(z>0){ln(c,[[-62,-62],[-62+124*z,-62+124*z]],20,COL.ink);}c.restore();}
    for(const [h] of [[dH],[mH]] as V[][]){c.fillStyle=SKIN;c.beginPath();c.arc(h[0],h[1],24,0,7);c.fill();ln(c,[[h[0]-9,h[1]-17],[h[0]+9,h[1]-19]],13,SKIN);}
  }
  if(kin>0&&t>b1-.15){const tr=back(cl((t-cue.rip)/.3));kite(c,-30,kiteY+cr*0,195,-.12+Math.sin(t*2.4)*.05,COL.blue,COL.yellow,tr*1.1,t);
    if(tr>0&&t<cue.rip+.8)for(let i=0;i<10;i++){const v=t-cue.rip,a=rnd(i,1)*6.3;c.save();c.translate(10+Math.cos(a)*260*v,kiteY+Math.sin(a)*200*v+300*v*v);c.rotate(v*9+i);c.globalAlpha=1-v/.8;c.fillStyle=i%2?COL.blue:COL.yellow;c.fillRect(-12,-8,24,16);c.restore();}}
  c.restore();
  // cover words
  const out=seg(t,cue.drop-.1,.25);
  if(out<1){c.save();c.translate(0,-300*out);c.globalAlpha=1-out;
    strip(c,'JOD KE DIKHAO!',0,-655,150,COL.yellow,COL.ink,-.035,1);strip(c,'BINA GAANTH KE',0,-490,112,COL.coral,COL.cream,.022,1);c.restore();}
  strip(c,'NAHI JUDTA!',0,-610,150,COL.coral,COL.cream,-.04,t<a3-.1?t-cue.drop-.1:0);
  strip(c,'KATTI!',0,-610,200,COL.coral,COL.cream,-.06,t-cue.katti);
}

// ---------- 2: the doha on a cloth in the night
const ROWS:[string,string,number,number][]=[['c1','RAHIMAN DHAGA PREM KA,',0,.47],['c1','MAT TODO CHATKAAY.',.62,1],['c2','TOOTE SE PHIR NA MILE,',0,.46],['c2','MILE GAANTH PARI JAAY.',.58,1]];
const RY=[-430,-305,-22,104];
function banner(c:C2,t:number){
  const g=c.createLinearGradient(0,-960,0,900);g.addColorStop(0,COL.ink);g.addColorStop(.6,'#2A1A6A');g.addColorStop(1,'#7A2E62');c.fillStyle=g;c.fillRect(-600,-1000,1200,2000);
  for(let i=0;i<60;i++){c.globalAlpha=.4+.4*Math.sin(t*2+i*2);c.fillStyle=COL.cream;c.beginPath();c.arc(rnd(i,1)*1080-540,rnd(i,2)*1500-950,2+rnd(i,3)*3,0,7);c.fill();}c.globalAlpha=1;
  const u=seg(t,cue.b2[0]+.0,.7),sw=Math.sin(t*1.2)*5;
  c.save();c.translate(sw,0);c.rotate(sw*.0012);
  ln(c,[[-600,-742],[600,-742]],9,'#8A5130');
  const h=lerp(60,960,u);c.fillStyle=COL.cream;c.beginPath();c.moveTo(-505,-745);c.lineTo(505,-745);for(let i=0;i<=20;i++)c.lineTo(505-i*50.5,-745+h+Math.sin(i*.9+t*2)*9);c.closePath();c.fill();
  c.strokeStyle=COL.coral;c.lineWidth=12;c.strokeRect(-482,-722,964,Math.max(10,h-52));
  c.save();c.beginPath();c.rect(-505,-745,1010,h);c.clip();
  // RAHIM is written letter by letter with a reed pen
  const w=seg(t,Q('b2',.4),Q('b2',.68)-Q('b2',.4));c.font=FO(150);const W=c.measureText('RAHIM').width;
  c.save();c.beginPath();c.rect(-W/2-5,-730,(W+10)*w,220);c.clip();txt(c,'RAHIM',0,-612,150,COL.blue);c.restore();
  if(w>0&&w<1){c.save();c.translate(-W/2+W*w,-600+Math.sin(t*22)*38);c.rotate(.6);ln(c,[[0,0],[0,-150]],15,'#8A5130');ln(c,[[0,0],[0,-26]],8,COL.ink);c.restore();}
  ROWS.forEach(([id,s,a,b],r)=>{const ws=s.split(' ');const n=s.length;c.font=FO(94);let x=-c.measureText(s).width/2,k=0;
    for(const wd of ws){const f=lerp(a,b,k/n),t0=Q(id,f),t1=Q(id,lerp(a,b,(k+wd.length+1)/n));const p=eo((t-t0+.08)/.25);
      if(p>0){c.globalAlpha=p;c.font=FO(94);const ww=c.measureText(wd).width;const hot=t<t1+.05||/GAANTH|TOOTE/.test(wd);txt(c,wd,x,RY[r]+(1-p)*26,94,hot?'#E23E22':COL.ink,'left');c.globalAlpha=1;void ww;}
      c.font=FO(94);x+=c.measureText(wd+' ').width;k+=wd.length+1;}});
  // the thread itself acts the couplet out
  const y=-186,on=seg(t,Q('b2',.2),.9),sn=t-cue.snap1,kn=t-cue.knot1;
  if(on>0){const L=-430,R=430;
    if(sn<0){const ten=seg(t,Q('c1',.55),1.2);thread(c,hang([L,y],[lerp(L,R,on),y],lerp(26,0,ten),24,ten*(t>Q('c1',.6)?3:0),t),20);}
    else{const m=seg(t,cue.knot1-.45,.45),gp=lerp(lerp(8,150,eo(sn/.25)),0,m),dr=lerp(14*eo(sn/.4),0,m);
      thread(c,hang([L,y],[-gp,y+dr],10),20);thread(c,hang([gp,y+dr],[R,y],10),20);
      if(m<1){fray(c,-gp,y+dr,.1,20,t);fray(c,gp,y+dr,Math.PI-.1,20,t);}
      if(kn>0)knot(c,0,y,38*back(kn/.35),t);}}
  c.restore();c.restore();
  diya(c,-20,500,.9,t);
  dadi(c,-270,545,.76,{t,talk:talk('dadi',t),L:[-80,-90],R:[lerp(70,125,.5+.5*Math.sin(t*1.6)),-170],look:[.4,-.6],smile:1});
  girl(c,240,545,.8,mith(t,{L:[-60,-120],R:[60,-120],look:[-.4,-.9],smile:.1,tilt:Math.sin(t*1.1)*.05,puff:.3}));
}

// ---------- 3: cloth puppets
function puppets(c:C2,t:number){
  c.fillStyle='#8E1F3C';c.fillRect(-600,-1000,1200,2000);
  const r=c.createRadialGradient(0,-60,80,0,-60,760);const sad=t>cue.snap2?1-seg(t,cue.d2[0],.5):0;
  r.addColorStop(0,mc('#FFE08A','#C98A8A',sad*.8));r.addColorStop(.6,mc('#FF9A4D','#8A4A6A',sad*.8));r.addColorStop(1,'#8E1F3C');c.fillStyle=r;c.fillRect(-600,-1000,1200,2000);
  const zm=seg(t,cue.big-.15,.55)*(1-0),sh=t>cue.snap2&&t<cue.snap2+.35?Math.sin(t*95)*16*(1-(t-cue.snap2)/.35):0;
  c.save();cam(c,sh,lerp(0,-20,zm),lerp(1,1.12,zm));
  c.fillStyle='#6A1433';c.fillRect(-900,455,1800,900);c.fillStyle=COL.yellow;c.fillRect(-900,448,1800,12);
  const yk=seg(t,cue.yank,cue.snap2-cue.yank),sn=t-cue.snap2,back0=sn>0?eo(sn/.3):0,near=seg(t,cue.d2[0],cue.tie-cue.d2[0]),kn=t-cue.tie,ap=seg(t,cue.tie+.1,.6);
  const px=sn<0?lerp(290,330,yk):lerp(lerp(330,385,back0),lerp(205,300,ap),near);
  const y=G-10,bob=Math.sin(t*3)*6;
  const mk=(sd:number)=>{const x=sd*px,an=sn<0?yk:sn>0&&near<1?1-near:0;const isM=sd<0;const by=(isM?bob:-bob)*(1-an);
    for(const q of [-60,60])ln(c,[[x+q*1.25,y-300+by],[x+q*.7,-1100]],4,'#FFE9C0');
    c.save();c.translate(x,y+by);const rt=isM?-.16*yk*(1-cl(sn/.5)):.12*(sn>0?1-cl(sn/.5):0);c.rotate(rt);
    const inn=-sd;const h:V=[inn*78,-190],hd=sn>0&&near<1?lerp(-190,-130,back0*(1-near)):-190;
    girl(c,0,0,1.42,{t,seed:isM?0:2,L:inn<0?[h[0],hd]:[-72,-120],R:inn>0?[h[0],hd]:[72,-120],look:[inn*.8,sn>0&&near<.5?.5:0],smile:an>0?(isM?lerp(.6,-.9,an):lerp(.8,-.6,an)):kn>0?lerp(.8,.05,seg(t,cue.big,.4)):.9,bob:!isM,frock:isM?COL.blue:'#0F8F7A',trim:COL.yellow,puff:isM&&sn<0?yk:0});
    // stitches: they are cloth
    c.strokeStyle='rgba(255,243,220,.75)';c.lineWidth=4;c.setLineDash([12,11]);c.beginPath();c.moveTo(-50,-268);c.quadraticCurveTo(-66,-180,-112,-110);c.moveTo(50,-268);c.quadraticCurveTo(66,-180,112,-110);c.stroke();c.setLineDash([]);
    c.restore();const hX=inn*78*1.42,hY=hd*1.42;return [x+hX*Math.cos(rt)-hY*Math.sin(rt),y+by+hX*Math.sin(rt)+hY*Math.cos(rt)] as V;};
  const A=mk(-1),B=mk(1);
  if(sn<0){thread(c,hang(A,B,lerp(46,0,yk),24,yk*7,t),24);
    const hb=1+.07*Math.sin(t*5),hy=lerp(A[1],B[1],.5)+lerp(46,0,yk)-86,s=back((t-Q('d1',.2))/.4)*hb;if(t>Q('d1',.2)){c.save();c.translate(0,hy-20);c.scale(s,s);c.fillStyle='#E23E22';c.beginPath();c.moveTo(0,52);c.bezierCurveTo(-95,-8,-52,-74,0,-30);c.bezierCurveTo(52,-74,95,-8,0,52);c.fill();c.restore();}}
  else{const my=(A[1]+B[1])/2,g=lerp(lerp(10,150,back0),0,near),d=lerp(120*back0,0,near);
    const E:V=[-g,my+d],F:V=[g,my+d];thread(c,hang(A,E,14),24);thread(c,hang(F,B,14),24);
    if(kn<0){fray(c,E[0],E[1],1.1*(1-near),24,t);fray(c,F[0],F[1],Math.PI-1.1*(1-near),24,t);}
    else{const gr=back(cl((t-cue.big)/.4)),R=lerp(30*back(kn/.3),92,cl(gr))*(1+.04*Math.sin(t*6)*cl(gr));
      if(gr>0)for(let i=0;i<14;i++){const a=i*Math.PI/7+t*.25,l=130+18*Math.sin(t*6+i);ln(c,[[Math.cos(a)*l,my+Math.sin(a)*l],[Math.cos(a)*(l+34),my+Math.sin(a)*(l+34)]],9,COL.cream);}
      knot(c,0,my,R,t);}
    if(sn<.4)for(let i=0;i<12;i++){const a=i*Math.PI/6,l=60+sn*520;ln(c,[[Math.cos(a)*l,my+Math.sin(a)*l],[Math.cos(a)*(l+50),my+Math.sin(a)*(l+50)]],10*(1-sn/.4)+1,COL.cream);}}
  c.restore();
  // curtain
  for(const d of [-1,1]){c.fillStyle='#5A0F2C';c.beginPath();c.moveTo(d*560,-1000);c.lineTo(d*455,-1000);c.quadraticCurveTo(d*(470+Math.sin(t*1.3)*8),-200,d*520,560);c.lineTo(d*560,1000);c.fill();}
  c.fillStyle='#5A0F2C';c.beginPath();c.moveTo(-560,-1000);c.lineTo(560,-1000);c.lineTo(560,-790);for(let i=0;i<6;i++){const x=560-i*187;c.quadraticCurveTo(x-93,-690+Math.sin(t*1.5+i)*7,x-187,-790);}c.fill();
  const s1=t<Q('d1',.2)?1:0,z=Q('d1',.2);
  if(s1){strip(c,'CHATKAAY',0,-585,150,COL.cream,COL.ink,-.03,t-cue.c3[0]+.1);strip(c,'= JHATKE SE',0,-410,120,COL.yellow,COL.ink,.025,t-cue.d1[0]);}
  else if(t<cue.yank+.1)strip(c,'PYAAR = DHAGA',0,-560,140,COL.yellow,COL.ink,-.03,t-z);
  else if(t<cue.d2[0]-.05){strip(c,'JHATKA!',0,-560,170,COL.coral,COL.cream,-.05,t-cue.yank-.1);}
  else if(t>cue.big)strip(c,'GAANTH REH GAYI',0,-570,132,COL.cream,'#B8301A',-.03,t-cue.big);
  else if(t>Q('d3',.36))strip(c,'PAR...',0,-570,150,COL.cream,COL.ink,-.03,t-Q('d3',.36));
  else strip(c,t<cue.tie?'JOD LUNGI!':'JUD GAYA...',0,-570,140,COL.yellow,COL.ink,.03,t-(t<cue.tie?cue.d2[0]:cue.tie));
}

// ---------- 4: give it slack
function dheel(c:C2,t:number){
  const go=cue.call,meet=cue.meet,near=seg(t,go-.1,.6),dl=seg(t,cue.dheel,.8),lo=seg(t,cue.loose,.7),kitein=seg(t,cue.pull-.3,.6);
  const pullc=seg(t,cue.pull,.5)*(1-seg(t,cue.loose-1.1,.6)),e3z=seg(t,cue.e3[0]-.35,.5)*(1-near);
  c.save();cam(c,lerp(0,95,e3z),lerp(0,55,e3z)-pullc*20,lerp(1,1.2,e3z)+.015*Math.sin(t*.8));
  roof(c,t,.62,null);farKites(c,t,[[-430,-470,30],[-160,-600,24]]);
  // Pinki's own rooftop across the lane
  const far=1-seg(t,go+.35,.3);
  c.fillStyle='#7A3358';c.fillRect(285,60,330,240);c.fillStyle='#A84F58';c.fillRect(270,40,360,26);c.fillStyle=COL.yellow;c.globalAlpha=.8;c.fillRect(350,130,50,66);c.fillRect(450,130,50,66);c.globalAlpha=1;
  const turn=lo,pX=400+(1-far)*260;
  if(far>0)girl(c,pX,44,.62,{t,seed:2,bob:true,frock:'#0F8F7A',L:[-66,lerp(-120,-150,turn)],R:[66,lerp(-120,t>go?-300:-120,seg(t,go,.2))],cross:1-turn,smile:lerp(-.7,1,turn),look:[lerp(.9,-.8,turn),.2],run:t>go+.3?t*14:undefined});
  // Dadi and the kite
  const dx=-300,ds=1.34,mx=lerp(105,40,near),ms=1.42;
  const jerk=t>cue.pull&&t<cue.dheel?1:0;
  const hand:V=[dx+118*ds+jerk*Math.sin(t*13)*5,G-275*ds+jerk*Math.sin(t*17)*7+Math.sin(t*2)*4];
  const KX=lerp(-900,lerp(130,60,dl),kitein)+Math.sin(t*(jerk?7:1.4))*(jerk?20:34),KY=lerp(-500,lerp(-330,-415,dl),kitein)+Math.cos(t*(jerk?9:1.7))*(jerk?14:20)+130*e3z;
  const showK=t>cue.pull-.35&&t<meet-.1;
  if(showK){thread(c,hang([hand[0],hand[1]],[KX,KY+60],lerp(0,85,dl),24,jerk*5,t),jerk?9:10,COL.cream,'#D8B98A');kite(c,KX,KY,lerp(118,104,dl),jerk*(.35+Math.sin(t*11)*.12)+(1-jerk)*Math.sin(t*1.6)*.16,COL.coral,COL.yellow,0,t);}
  dadi(c,dx,G,ds,{t,talk:talk('dadi',t),L:[lerp(-95,40,kitein*(1-near)),lerp(-90,-120,kitein*(1-near))],R:showK&&kitein>.05?[(hand[0]-dx)/ds,(hand[1]-G)/ds]:[lerp(92,110,Math.sin(t*2)),-120],look:showK&&t<cue.e3[0]-.3?[.5,-.8]:[.9,0],smile:1,tilt:.04*Math.sin(t*1.2)});
  if(showK)spool(c,dx+62*ds,G-112*ds,.95,dl<1&&t>cue.dheel?t*26:.2);
  // the thread between the two girls: stretched, never broken
  const pin=back(cl((t-meet+.1)/.4)),P2x=lerp(760,392,eo((t-go-.75)/(meet-go-.55)));
  const heart:V=[mx+lerp(20,48,near),G-150*ms];
  const PH:V=far>0?[pX-20,44-150*.62]:[P2x-46,G-150*1.36];
  const on=seg(t,cue.e1[0]+.1,.7);
  if(t<meet-.1){const ten=1-lo;thread(c,hang(heart,[lerp(heart[0],PH[0],on),lerp(heart[1],PH[1],on)],lerp(0,far>0?95:60,lo),24,ten*6*on,t),19,mc('#FF7A5E',COL.coral,lo));}
  const hug=seg(t,meet-.1,.35);
  const cr=(1-lo)*seg(t,cue.e1[0]-.3,.01);
  const NK:V=[212,-150+Math.sin(t*2.2)*12];
  girl(c,mx,G,ms,mith(t,{cross:cr,puff:.8*(1-lo),smile:lerp(-.5,1,lo),L:[-72,-118],R:[lerp(72,lerp(118+10*Math.sin(t*14)*(1-hug),108,hug),near),lerp(-118,lerp(-345,-330,hug),near)],bendR:lerp(-14,50,near),look:t<cue.e2[0]-.1?[-.8,-.1]:t<cue.e3[0]-.2?[-.3,-.9]:t<go-.1?[lerp(-.6,.8,lo),-.2]:t<meet?[.9,-.2]:[.7,-.6],tilt:-.05*cr+.03*Math.sin(t*2)}));
  if(far<=0){const mv=t<meet-.05;girl(c,P2x,G,1.36,{t,seed:2,bob:true,frock:'#0F8F7A',smile:1,L:[lerp(-70,-108,hug),lerp(-150,-335,hug)],bendL:lerp(14,-50,hug),R:[70,lerp(-150,-120,hug)],look:[-.9,hug?-.5:0],run:mv?t*15:undefined});
    if(hug>0){// one new kite, held by both; one whole thread
      thread(c,hang([mx+34*ms,G-150*ms],[P2x-34*1.36,G-150*1.36],55),19);
      kite(c,NK[0],NK[1],138*pin,Math.sin(t*2)*.08,COL.blue,COL.yellow,0,t);
      for(let i=0;i<12;i++){const a=i*Math.PI/6+t*.3,l=182+10*Math.sin(t*5+i);c.globalAlpha=hug;ln(c,[[NK[0]+Math.cos(a)*l,NK[1]+Math.sin(a)*l],[NK[0]+Math.cos(a)*(l+30),NK[1]+Math.sin(a)*(l+30)]],8,COL.yellow);c.globalAlpha=1;}}}
  c.restore();
  if(t<cue.e2[0]+.1)strip(c,'GUSSA AAYE TOH?',0,-640,132,COL.coral,COL.cream,.03,t-cue.e1[0]-.15);
  else if(t<cue.dheel)strip(c,'TOD DEIN?',0,-640,140,COL.coral,COL.cream,-.04,t-Q('e2',.42));
  else if(t<cue.e3[0]-.1)strip(c,'DHEEL DO',0,-650,160,COL.yellow,COL.ink,.03,t-cue.dheel);
  else if(t<go)strip(c,'GUSSE KO DHEEL',0,-640,134,COL.yellow,COL.ink,-.03,t-cue.loose);
  strip(c,'NA TOOTA',0,-655,150,COL.yellow,COL.ink,-.03,t-Q('f2',.33));strip(c,'NA GAANTH',0,-485,150,COL.coral,COL.cream,.025,t-Q('f2',.76));
}
/** the next scene opens out of a circle */
function open(c:C2,t:number,at:number,x:number,y:number,f:()=>void){const u=(t-at)/.55;if(u<=0)return;c.save();if(u<1){c.beginPath();c.arc(x,y,1500*io(u),0,7);c.clip();}f();c.restore();}
const T2=cue.b2[0]-.25,T3=cue.c3[0]-.25,T4=cue.e1[0]-.3;
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);
  view.add(<Txt text={'.'} fontFamily={'Anton'} opacity={0}/>);
  view.add(<Draw fn={c=>{const t=time();
    if(t<T2+.6)dare(c,t);
    if(t<T3+.6)open(c,t,T2,-240,40,()=>banner(c,t));
    if(t<T4+.6)open(c,t,T3,0,-160,()=>puppets(c,t));
    open(c,t,T4,0,60,()=>dheel(c,t));
  }}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
