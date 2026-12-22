import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {P,Pose,mix,keys,punch,kick,uppercut,duck,run,fly,fighter,burst,shake,tag,zzz,HOLD,Look} from './moves';
const q=CU as any,H:number[]=q.H,MID=q.MID,END=q.end;
const HX=-70,G=400,RG=70,RS=.45,FS=.95,HS=1.12;             // hero x, front floor, back row floor and size, front sizes
const ROW=[6,8,2,3,1,4,10,7,9,5];                           // back row, left to right
const rx=(n:number)=>-450+ROW.indexOf(n)*100;
const io=easeInOutCubic;
const HITS=[H[0],H[1],H[2],H[3],H[4],H[5],H[7],H[8]];
const CAP:Cap[]=[
 ['a2',0,'AUR SAAMNE HAIN'],['a2',.5,'*10 GUNDE*'],
 ['b1',0,'*EK!*'],['b2',0,'*DO!*'],
 ['b3',0,'TEEN, CHAAR, *PAANCH!*'],['b3',.55,'EK HI *LAAT* MEIN'],
 ['b4',0,'CHHAH AUR SAAT'],['b4',.42,'AAPAS MEIN HI *BHID GAYE*'],
 ['b5',0,'AATH GAYA *UPAR*'],['b5',.45,'AUR GIRA NAU KE *SIR PE!*'],
 ['c1',0,'BACHA SIRF *EK!*'],
 ['d1',0,'TAREEKH *BADAL GAYI*'],['d1',.5,'AUR AAJ HAI...'],['d1',.72,'*SOMWAAR!*'],
 ['d2',0,'BAS... *5 MINUTE* AUR'],
 ['e1',0,'HA HA HA!'],['e1',.48,'AB TERI *BAARI!*'],
 ['e2',0,'EK MINUTE...'],['e2',.42,'AAJ *SOMWAAR* HAI?'],
 ['e3',0,'BHAI, THODA *KHISAK* NA'],
 ['f1',0,'TOH JEETA KAUN?'],['f1',.6,'*SOMWAAR!*'],
];
const jumpAt=(n:number)=>[H[0]-.8,H[1]-.8,H[2]-.95,H[2]-.88,H[2]-.8,H[5]-1.15,H[5]-1.15,H[7]-.85,H[7]+.2,q.c1[0]-.15][n-1];
const T10=235;                                              // where goon 10 stands
type G2={x:number,g:number,s:number,dir:number,p:Pose,o:Look};
function goon(n:number,t:number):G2|null{
  const J=jumpAt(n),bx=rx(n),o:Look={kind:'goon',num:n,t,face:'happy'};
  if(t<J){const w=q.a2[0]+.1+ROW.indexOf(n)*.07,k=cl((t-w)/.4);
    const hop=Math.abs(Math.sin(t*5+n*1.3))*10+Math.sin(k*Math.PI)*80;
    return {x:bx,g:RG,s:RS*(1+.25*Math.sin(k*Math.PI)),dir:bx<HX?1:-1,p:mix(P.guard,P.smash,Math.sin(k*Math.PI)),o:{...o,air:hop}};}
  const side=[0,1,-1,1,1,1,-1,1,1,1,1][n];                   // side they come from
  const cx=[0,HX+262,HX-272,HX+290,HX+390,HX+490,HX-52,HX+52,HX+178,245,T10][n];   // where they get hit
  const sx=n===6||n===7?side*440:n===8?330:n===9?470:cx+side*(n===10?0:n>2&&n<6?20:120);
  const jp=cl((t-J)/.42),h=n===10?1e9:H[n-1];
  const land=J+.42;
  let x=lerp(bx,sx,io(jp)),g=lerp(RG,G,io(jp)),s=lerp(RS,FS,jp),air=Math.sin(jp*Math.PI)*170,p:Pose=jp<1?P.dive.map((v,i)=>lerp(v,P.guard[i],jp)):P.guard,rot=0;
  if(n===10)return ten(t,x,g,s,air,jp);
  if(jp>=1&&t<h){const k=cl((t-land)/(h-land));x=lerp(sx,cx,k);
    p=n===9?mix(P.guard,P.tremble,cl((t-h+.7)/.3)):run(t*17+n);
    if(n===9&&k>.5){x=cx;o.face='what';p=[...P.stand];p[1]=-34;}else if(n===9){x=lerp(sx,cx,k*2);}
    if(n===6||n===7){const d=cl((t-h+.36)/.36);x=lerp(sx,cx,d*d);p=d>0?mix(P.guard,P.dive,cl(d*3)):run(t*17+n);if(d===0)x=sx-side*8*Math.sin(t*20);air=d>0?eo(d)*215:0;}
  }
  if(t>=h){const u=t-h;o.face='dizzy';p=P.flung;
    if(n>=3&&n<=5){ // kicked into each other
      const st=[H[2],H[3],H[4]],px=[HX+290,HX+390,HX+490];let i=n-3,k=t;x=px[i];
      while(i<2&&k>=st[i+1]){i++;}
      if(i<2)x=lerp(px[i],px[i+1]-18*(5-n),cl((t-st[i]-HOLD)/(st[i+1]-st[i]-HOLD)));
      else{const f=fly(t-H[4],1,1500,700+n*60);x=px[2]-30*(5-n)+f.x;air=f.air;rot=f.rot*.5;}
      if(i<2)air=26;
    }else if(n===6||n===7){const f=fly(u,side,900,260);x=cx+f.x;air=215+f.air-1100*Math.max(0,u-HOLD)**2;rot=f.rot*.6;if(air<0)air=0;}
    else if(n===8){const L=H[8];if(t<L){const k=cl((u-HOLD)/(L-h-HOLD));x=lerp(cx,245,k);air=4*k*(1-k)*2300+k*300;rot=k*Math.PI*6;}
      else{const f=fly(t-L,1,1300,1000);x=250+f.x;air=300*0+120+f.air;rot=f.rot;}}
    else if(n===9){const f=fly(u,1,1000,420);x=cx+f.x;air=f.air;rot=f.rot*.7;}
    else{const f=fly(u,side,1600,800);x=cx+f.x;air=f.air;rot=f.rot;}
    if(Math.abs(x)>1000)return null;
    return {x,g,s,dir:-side,p,o:{...o,air,rot}};
  }
  return {x,g,s,dir:-side,p,o:{...o,air,rot}};
}
function ten(t:number,x:number,g:number,s:number,air:number,jp:number):G2{
  const o:Look={kind:'goon',num:10,t,face:'scared'};let p=P.tremble,dir=-1,rot=0;
  const j=Math.sin(t*62)*5;
  if(t<MID+1.1){x+=jp<1?0:j+12*cl((t-q.c1[1])/1);p=jp<1?P.guard:P.tremble;}
  else if(t<q.e1[0]-.1){o.face='what';p=mix(P.tremble,P.stand,eo((t-MID-1.1)/.4));p=[...p];if(t>q.FALL)p[1]=24;x+=12;}
  else if(t<q.e2[0]){o.face='laugh';const u=t-q.e1[0],k=cl((t-q.e1[0]-.75)/.25);p=mix(P.laugh,P.smash,back(k));air=Math.abs(Math.sin(u*13))*22*(1-k);x+=12-k*40;}
  else if(t<q.WHAT+.0){o.face='happy';p=[...P.smash];x+=-28;}
  else if(t<q.e3[0]){o.face='what';const k=eo((t-q.WHAT)/.3);p=mix(P.smash,P.stand,k);p=[...p];p[1]=lerp(-6,-40,k);x+=-28;air=Math.sin(cl((t-q.WHAT)/.3)*Math.PI)*46;}
  else if(t<q.FLOP-.42){o.face='limp';p=mix(P.stand,P.droop,eo((t-q.e3[0])/.35));x+=-28;x+=Math.sin((t-q.e3[0])*16)*6;}
  else{const k=cl((t-q.FLOP+.42)/.42);o.face=k<1?'limp':'sleep';p=mix(P.droop,P.lie,k);x=lerp(T10-28,-172,io(k));g=lerp(G,G-96,k);air=Math.sin(k*Math.PI)*190;rot=io(k)*Math.PI/2;dir=-1;
    rot=lerp(0,-Math.PI/2,io(k));dir=k<.5?-1:1;}
  return {x,g,s,dir,p,o:{...o,air,rot}};
}
const mv:[number,number,(u:number)=>Pose][]=[[H[0],1,punch],[H[1],-1,punch],[H[2],1,kick],[H[5],1,duck],[H[7],1,uppercut]];
function hero(t:number):G2{
  const o:Look={kind:'hero',t,face:'fierce',power:1,speed:.2};let x=HX,g=G,p=P.guard,dir=1,rot=0,air=0;
  const bob=mix(P.guard,P.stand,.12+.12*Math.sin(t*9));p=bob;
  if(t<q.a2[1]+.05){const k=Math.sin(t*7);p=[...P.proud];p[2]+=k*7;p[3]+=k*9;p[4]-=k*7;p[5]-=k*9;p[0]+=k*2;
    x=lerp(0,HX,io(cl((t-q.a2[0])/.5)));
    // a glimpse of the promise: on the word 'zero' he sags for a moment, then snaps back
    const z=q.a1[0]+(q.a1[1]-q.a1[0])*.6,d=eo((t-z)/.22)*(1-back((t-z-.75)/.25));if(t>z&&d>.01){p=mix(p,P.limp,d);o.power=cl(1-d);o.face='limp';}
    else if(t<1.5){const j=cl((t-.35)/.3)*(1-cl((t-1.05)/.3));p=mix(p,P.punch,back(j));}}
  for(const [h,d,f] of mv){const u=t-h;if(u>-.46&&u<.62){p=f(u);dir=d;o.speed=u>-.1&&u<.3?1:.3;
    const adv=f===kick?70:34;x=HX+d*adv*(u<0?eo((u+.17)/.17)*(u>-.17?1:0):1-io(cl((u-.25)/.35)))*(f===duck?0:1);
    if(f===uppercut)air=Math.sin(cl((u+.05)/.5)*Math.PI)*70;if(f===kick)air=Math.sin(cl((u+.15)/.5)*Math.PI)*46;}}
  if(t>H[4]+.25&&t<H[5]-.6){const u=t-H[4]-.25;p=mix(P.guard,P.proud,Math.sin(cl(u/1)*Math.PI));}
  if(t>q.c1[1]-.25){ // huge slow wind-up, stops one centimetre from the nose
    const w0=q.c1[1]-.25,go=MID-.5;
    const big=[...P.wind];big[0]=-30;big[2]=-95;big[3]=-20;
    if(t<go){p=mix(P.guard,big,eo((t-w0)/.7));p=[...p];p[2]+=Math.sin(t*50)*3;p[3]+=Math.sin(t*14)*24*cl((t-w0)/.5);x=HX-30*eo((t-w0)/.7);o.speed=.5;}
    else{const k=cl((t-go)/.5);p=mix(big,P.punch,k*k);x=lerp(HX-30,HX-24,k);o.speed=1;}
  }
  if(t>=MID){const a=cl((t-MID-.3)/.9);o.power=1-io(a);o.speed=0;x=HX-24;
    p=keys(t,[[MID+.3,P.punch],[MID+.62,[22,18,78,20,-20,10,44,0,-34,-44]],[MID+1.3,P.limp]]);
    if(t>MID+1.3){p=[...P.limp];p[0]+=Math.sin(t*4)*6;p[1]+=Math.sin(t*4+1)*7;}
    o.face=t>MID+.35?'limp':'fierce';}
  if(t>=q.FALL-.4){const k=cl((t-q.FALL+.4)/.4);p=mix(P.limp,P.lie,k);rot=-k*k*Math.PI/2;x=lerp(HX-24,-30,k);o.face=k<1?'limp':'sleep';o.cape=k<.6;
    const u=t-q.FALL;if(u>0&&u<.3)air=Math.sin(u/.3*Math.PI)*22;
    const kh=io(cl((t-q.e3[0]-(q.e3[1]-q.e3[0])*.62)/.35));g=G+kh*26;x-=kh*14;}
  return {x,g,s:HS,dir,p,o:{...o,rot,air}};
}
const put=(c:CanvasRenderingContext2D,f:G2)=>fighter(c,f.x,f.g,f.s,f.dir,f.p,f.o);
const shadow=(c:CanvasRenderingContext2D,x:number,g:number,w:number)=>{c.fillStyle='rgba(11,15,46,.45)';c.beginPath();c.ellipse(x,g+4,w,w*.13,0,0,7);c.fill();};
// one calendar page, centre 0,0, 270 x 280
function page(c:CanvasRenderingContext2D,mon:boolean,face=''){
  c.fillStyle=COL.ink;c.fillRect(-143,-148,286,296);c.fillStyle=mon?COL.coral:COL.cream;c.fillRect(-135,-140,270,280);
  c.fillStyle=mon?COL.ink:COL.yellow;c.fillRect(-135,-140,270,66);
  c.textAlign='center';c.textBaseline='middle';c.font='50px Anton';c.fillStyle=mon?COL.yellow:COL.ink;c.fillText(mon?'SOMWAAR':'RAVIVAAR',0,-104);
  c.fillStyle=mon?COL.cream:COL.ink;c.font=`${face?88:150}px Anton`;c.fillText(mon?'MON':'SUN',0,face?84:38);
  if(face){c.fillStyle=COL.ink;c.strokeStyle=COL.ink;c.lineCap='round';for(const s of[-1,1]){c.beginPath();c.arc(s*42,-30,13,0,7);c.fill();c.lineWidth=11;c.beginPath();c.moveTo(s*68,-62);c.lineTo(s*24,-48);c.stroke();}
    c.beginPath();c.arc(0,-14,30,.15,Math.PI-.15);c.closePath();c.fill();}
}
function calendar(c:CanvasRenderingContext2D,t:number){
  const inn=q.a2[0]-.1;if(t<inn)return;
  const W=q.WIN,go=W-.42;let x=0,y=-330,k=t<inn+.3?back((t-inn)/.3):1,rot=0;
  if(t>=go){const u=cl((t-go)/.42);x=0;y=lerp(-330,-62,u)-Math.sin(u*Math.PI)*170;k=lerp(1,1.2,u);rot=u*Math.PI*2;
    if(t>W){const v=t-W;y=-62+Math.sin(v*11)*8;k=1.2;}
  }else{const v=t-MID;if(v>0)rot=Math.sin(v*16)*.12*Math.exp(-v*3);if(t>q.WHAT){const w=t-q.WHAT;k=1+.22*Math.max(0,Math.sin(cl(w/.5)*Math.PI));}
    if(t<MID&&t>MID-1.6){k=1+.04*Math.sin(t*40)*cl((t-MID+1.6)/1.6);} }
  c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);
  if(t>=go){ // the calendar grows arms and legs
    const a=eo((t-go)/.4),f=Math.sin((t-W)*8)*10;
    for(const e of[1,0]){c.strokeStyle=e?COL.ink:COL.cream;c.lineCap='round';c.lineJoin='round';c.lineWidth=e?44:26;
      for(const s of[-1,1]){c.beginPath();c.moveTo(s*130,-20);c.lineTo(s*(130+95*a),-30+f*s);c.lineTo(s*(130+78*a),-30-105*a+f*s);c.stroke();
        c.beginPath();c.arc(s*(130+52*a),-34+f*s*.6,(e?35:26)*a,0,7);c.fillStyle=e?COL.ink:COL.cream;c.fill();
        c.beginPath();c.moveTo(s*60,130);c.lineTo(s*(60+22*a),140+82*a);c.lineTo(s*(94+22*a),140+82*a);c.stroke();}}
  }else{c.fillStyle=COL.ink;c.beginPath();c.arc(0,-168,13,0,7);c.fill();c.strokeStyle=COL.ink;c.lineWidth=7;c.beginPath();c.moveTo(-70,-140);c.lineTo(0,-168);c.lineTo(70,-140);c.stroke();}
  page(c,t>=MID,t>=go?'win':'');
  c.restore();
}
function quilt(c:CanvasRenderingContext2D,t:number){
  // torn Sunday page: tears off, sails up, comes back down as a blanket
  if(t<MID)return;const u=t-MID;
  if(u<.9){c.save();c.translate(-u*210,-330-u*150-u*u*700);c.rotate(-u*2.4);c.scale(1,Math.cos(u*7)*.35+.65);page(c,false);c.restore();return;}
  const s=q.QUILT-1.15;if(t<s)return;
  const k=cl((t-s)/1.15);
  if(k<1){const y=lerp(-900,300,k);c.save();c.translate(20+Math.sin(k*9)*110*(1-k),y);c.rotate(Math.sin(k*9)*.3*(1-k));c.scale(lerp(1,1.45,k),lerp(1,.6,k));page(c,false);c.restore();return;}
  const v=t-q.QUILT,two=eo((t-q.FLOP)/.25),br=Math.sin(t*3)*5,sq=1+.3*Math.exp(-v*7)*Math.cos(v*22);
  const lift=t>q.FLOP-.4&&t<q.FLOP?Math.sin((t-q.FLOP+.4)/.4*Math.PI)*70:0;
  const x0=-138,x1=232,g=G+34,h=(150+two*74+br+lift)*sq;
  const path=()=>{c.beginPath();c.moveTo(x0-10,g);c.quadraticCurveTo(x0-16,g-h,x0+60,g-h);c.bezierCurveTo(x0+150,g-h-14-br,x0+230,g-h*.8,x1-50,g-h*.78);c.quadraticCurveTo(x1+22,g-h*.7,x1+24,g);c.closePath();};
  c.save();path();c.lineWidth=18;c.strokeStyle=COL.ink;c.lineJoin='round';c.stroke();c.fillStyle=COL.cream;c.fill();c.clip();
  c.fillStyle=COL.yellow;c.fillRect(x0-40,g-300,96,340);c.fillStyle=COL.ink;c.textAlign='center';c.textBaseline='middle';c.font=`${84+two*24}px Anton`;c.save();c.translate(80,g-h*.38);c.fillText('SUN',40,0);c.restore();c.restore();
}
const camK:[number,number,number,number][]=[ // time, look-at x, y, zoom
  [0,0,96,1.3],[q.a2[0]-.05,0,100,1.36],[q.a2[0]+.45,0,0,1],[q.c1[1]-.1,0,0,1],[MID-.55,10,10,1.12],[MID-.05,14,24,1.17],[MID+.25,10,0,1.12],
  [q.d1[0]+1.1,10,0,1.12],[q.d1[0]+1.5,20,60,1.36],[q.FALL-.42,20,64,1.4],[q.FALL-.12,0,0,1],[q.e1[0],0,0,1],[q.e1[1],20,20,1.08],[q.WHAT-.05,20,20,1.08],[q.WHAT+.3,40,20,1.2],[q.e3[0]-.1,40,20,1.2],[q.e3[0]+.3,20,40,1.14],[q.FLOP+.05,0,60,1.2],[q.f1[0]-.3,0,64,1.21],[q.f1[0]+.02,0,0,1],[END,0,0,1.04]];
const cam=(t:number)=>{let i=0;while(i<camK.length-1&&t>=camK[i+1][0])i++;const a=camK[i],b=camK[Math.min(i+1,camK.length-1)];const k=b[0]>a[0]?io(cl((t-a[0])/(b[0]-a[0]))):0;return [1,2,3].map(j=>lerp(a[j],b[j],k));};
const cnt=(t:number)=>H.filter(h=>t>=h).length;

export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.blue);
  view.add(<Draw fn={c=>{
    const t=time(),[cx,cy,z]=cam(t),[sx,sy]=shake(t,[...HITS,q.FALL,q.WIN],22);
    c.save();c.translate(sx,sy);c.scale(z,z);c.translate(-cx,-cy);
    // room
    if(t>q.WIN){c.save();c.translate(0,-60);c.rotate(t*.4);c.fillStyle=COL.deep;const a=eo((t-q.WIN)/.3);for(let i=0;i<14;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,1500*a,i*Math.PI/7,i*Math.PI/7+Math.PI/14);c.fill();}c.restore();}
    c.fillStyle=COL.deep;c.fillRect(-1500,34,3000,1600);c.fillStyle=COL.ink;c.fillRect(-1500,26,3000,10);
    calendarBack(c,t);
    // back row: waiting goons, later the sleeping ones
    const wait:number[]=[],front:number[]=[];for(let n=1;n<=10;n++)(t<jumpAt(n)?wait:front).push(n);
    for(const n of wait){const f=goon(n,t)!;shadow(c,f.x,RG,40);put(c,f);}
    if(t>q.d1[0]+1.6){for(let i=0;i<9;i++){const n=[1,2,3,4,5,6,7,8,9][i],x=-440+i*110,g=RG+(i%2)*46-10;
      fighter(c,x,g,RS*.94,i%2?1:-1,P.lie,{kind:'goon',num:n,t,face:'dizzy',rot:(i%2?-1:1)*Math.PI/2});}
      if(t>q.QUILT)for(const i of[0,4,8])zzz(c,-440+i*110,RG-60,t,.6,i*.2);}
    // front
    const h=hero(t);
    const slow=t>MID-.5&&t<MID;
    if(slow){c.strokeStyle=COL.cream;c.lineCap='round';for(let i=0;i<14;i++){const y=-200+i*42,l=120+rnd(i,2)*260,x=((rnd(i,5)*1400+t*2600)%1500)-750;c.globalAlpha=.55;c.lineWidth=6;c.beginPath();c.moveTo(x,y);c.lineTo(x-l,y);c.stroke();}c.globalAlpha=1;}
    if(t<q.FALL-.1)shadow(c,h.x,G,120);
    for(const n of front){if(n===10&&t>q.FLOP-.4)continue;const f=goon(n,t);if(f&&(f.o.rot===0||!f.o.rot))shadow(c,f.x,f.g,90*f.s);}
    const late=t>q.FLOP-.42;
    if(late)put(c,goon(10,t)!);
    let fist=[0,0],foot=[0,0];
    const behind=[6,7,9,8];for(const n of front)if(behind.includes(n)&&t<H[n-1]){const f=goon(n,t);if(f&&n!==8)put(c,f);}
    {const r=put(c,h);fist=r.fist;foot=r.foot;}
    for(const n of front){if(n===10&&late)continue;if(behind.includes(n)&&n!==8&&t<H[n-1])continue;const f=goon(n,t);if(f)put(c,f);}
    quilt(c,t);
    // hits
    const bw=(i:number,x:number,y:number,w:string,wx:number,wy:number,col:string,rot:number,size=170)=>{const u=t-H[i];burst(c,x,y,u,size);if(u>=0&&u<.62)tag(c,w,wx,wy,w==='TAK!'?76:92,col,col===COL.yellow?COL.ink:COL.cream,rot,(u<.12?1.5-.5*u/.12:1)*(u>.5?1-(u-.5)/.12:1));};
    bw(0,HX+250,40,'DHISHOOM!',250,-112,COL.coral,-4,140);
    bw(1,HX-262,40,'DHADAAM!',-260,-112,COL.yellow,4,140);
    bw(2,HX+270,130,'TAK!',-20,-105,COL.coral,-4,120);bw(3,HX+370,60,'TAK!',182,-105,COL.yellow,4,120);bw(4,HX+470,60,'TAK!',385,-105,COL.coral,-4,140);
    bw(5,HX,-45,'THAKK!',270,-112,COL.yellow,-5,190);
    bw(7,HX+175,-60,'UDD GAYA!',225,60,COL.coral,-7);
    bw(8,250,20,'DHUPP!',280,-120,COL.yellow,6,200);
    if(t>MID-.02&&t<MID+.3){ // nothing happens
      c.strokeStyle=COL.yellow;c.lineWidth=8;for(let i=0;i<7;i++){const a=i*.9,r=34+(t-MID)*120;c.beginPath();c.moveTo(fist[0]+14+Math.cos(a)*r,fist[1]+Math.sin(a)*r);c.lineTo(fist[0]+14+Math.cos(a)*(r+22),fist[1]+Math.sin(a)*(r+22));c.stroke();}}
    if(t>MID+.35&&t<MID+1.5){const u=t-MID-.35;tag(c,'PHUSSS...',-255,-60-u*40,76,COL.cream,COL.ink,-8,eo(u/.2)*(u>1?1-(u-1)/.15:1));}
    if(t>q.FALL){const u=t-q.FALL;if(u<.5){c.fillStyle=COL.cream;for(let i=0;i<10;i++){const a=Math.PI*(1+i/9);c.globalAlpha=1-u/.5;c.beginPath();c.arc(-40+Math.cos(a)*(200+u*340),G+Math.sin(a)*(20+u*120),24*(1-u),0,7);c.fill();}c.globalAlpha=1;}
      if(t<q.FLOP-.3)zzz(c,-300,G-90,t,1);}
    if(t>q.FLOP&&t<q.WIN-.3)zzz(c,-300,G-190,t,1,.4);
    if(t>q.WHAT&&t<q.e3[0])tag(c,'?',300,-160,130,COL.yellow,COL.ink,8,back((t-q.WHAT)/.25));
    if(t>=q.WIN-.42)calendar(c,t);
    c.restore();
    if(t>=MID&&t<MID+.12){c.fillStyle='#FFFFFF';c.globalAlpha=.75*(1-(t-MID)/.12);c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}
    hud(c,t);
  }}/>);
  function calendarBack(c:CanvasRenderingContext2D,t:number){if(t<q.WIN-.42)calendar(c,t);}
  function hud(c:CanvasRenderingContext2D,t:number){
    const a=q.a1,z=a[0]+(a[1]-a[0])*.62,out=q.a2[0]-.1;
    if(t<out+.15){const k=1-cl((t-out)/.15),p=1+.05*Math.max(0,1-t/.25),e=t>z?1+.22*Math.sin(cl((t-z)/.3)*Math.PI):1;
      tag(c,'15 SECOND BAAD',0,-640,138,COL.yellow,COL.ink,-3,k*p);tag(c,'HERO = ZERO',0,-420,150,COL.coral,COL.cream,3,k*p*e);
      tag(c,'SOMWAAR SINGH',0,470,78,COL.ink,COL.yellow,0,k);tag(c,'SABSE TAAQATWAR*   *SHARTEIN LAAGU',0,560,50,COL.ink,COL.cream,0,k);}
    if(t>=out+.1&&t<MID+.55){ // real 15 s countdown
      const left=Math.min(15,Math.max(0,MID-t)),n=Math.ceil(left),hot=left<=5,b=1+.16*Math.max(0,1-((15-left)%1)/.25),en=back((t-out-.1)/.3)*(t>MID+.35?1-(t-MID-.35)/.2:1);
      c.save();c.translate(-335,-640);c.scale(en*(hot?1.06:1),en*(hot?1.06:1));c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,108,0,7);c.fill();
      c.strokeStyle=hot?COL.coral:COL.yellow;c.lineWidth=18;c.beginPath();c.arc(0,0,92,-Math.PI/2,-Math.PI/2+Math.PI*2*left/15);c.stroke();
      c.scale(b,b);c.fillStyle=hot?COL.coral:COL.cream;c.font='112px Anton';c.textAlign='center';c.textBaseline='middle';c.fillText(''+n,0,6);c.restore();}
    const on=q.a2[0]+(q.a2[1]-q.a2[0])*.5;
    if(t>=on&&t<q.d1[0]){const n=cnt(t),last=n?H[n-1]:on,k=back((t-on)/.25)*(1+.1*Math.max(0,1-(t-last)/.22))*(t>q.d1[0]-.15?(q.d1[0]-t)/.15:1);
      tag(c,n?`${n} / 10 DHER`:'10 GUNDE',268,-650,n?82:96,COL.cream,COL.ink,2,k);}
    if(t>=q.f1[0]){tag(c,'JEETA KAUN?',0,t<q.WIN?-640:-672,t<q.WIN?150:80,COL.cream,COL.ink,-3,back((t-q.f1[0])/.25));
      if(t>=q.WIN)tag(c,'SOMWAAR!',0,-428,165,COL.yellow,COL.ink,2,(t-q.WIN<.14?1.12-.12*(t-q.WIN)/.14:1+.03*Math.sin((t-q.WIN)*8)));}
  }
  const caps=captions(view,CAP,q,END,535);
  yield* all(time(END,END,linear),caps());
});
