import {makeScene2D} from '@motion-canvas/2d';
import {createSignal, linear} from '@motion-canvas/core';
import {COL, Draw, cl, eo, back, lerp, rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,END=C.end,TAU=Math.PI*2,N=C.H.length,H=C.H,X=C.X,HIT=C.hit,GY=425;
// all front edges lie on lines through one point on the ground, so the camera only has to zoom about that point
const X0=-(X[1]-X[0])/(H[1]/H[0]-1);
type Ctx=CanvasRenderingContext2D;
const COLS=[COL.yellow,COL.coral,COL.cream],BLU='#5C74FF';
const smooth=(p:number)=>{p=cl(p);return p*p*(3-2*p);};
const samp=(L:any[],t:number,j=-1)=>{const f=Math.max(0,Math.min(L.length-1.001,t*C.fps)),i=Math.floor(f),g=(o:any)=>j<0?o:o[j];return lerp(g(L[i]),g(L[i+1]),f-i);};
const ang=(t:number,i:number)=>samp(C.path,t,i);
// pixels per metre: the domino being hit is 560 px tall; the last one gets a wider picture; then out to the mountain
const EV=8849,scale=(t:number)=>{const u=samp(C.cam,t),b=Math.log(560/(H[0]*Math.pow(1.5,u)));
  const w=lerp(b,Math.log(430/H[N-1]),smooth((t-HIT[N-1]-.1)/1.9));return Math.exp(lerp(w,Math.log(620/EV),smooth((t-C.card+.15)/1.5))+.07*smooth((t-C.card-1)/3));};
const left=(t:number)=>lerp(-600,-470,smooth((t-C.card+.15)/1.5));
const text=(c:Ctx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{if(size<1)return;c.font=`${size}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+size*.36);};
const slab=(c:Ctx,s:string,x:number,y:number,size:number,bg:string,ink:string,t:number,a:number,b:number,rot=-.02)=>{
  if(t<a||t>b)return;const z=(a<=0?1:back((t-a)/.22))*(1-cl((t-b+.13)/.13));if(z<=0)return;
  c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+52,m=Math.min(1,972/w/z);c.scale(m,m);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const tall=(h:number)=>h<1?`${h<.1?+(h*100).toFixed(1):Math.round(h*100)} CM`:`${h<9.8?h.toFixed(1):Math.round(h)} M`;
// things for scale: [name, height in m, stands next to domino k, x shift in heights of that domino, width/height, drawing in a box 1 high, y up]
type P=[number,number][];
const poly=(c:Ctx,p:P)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,-y):c.moveTo(x,-y));c.closePath();c.fill();};
const box=(c:Ctx,x:number,y:number,w:number,h:number)=>c.fillRect(x,-y-h,w,h);
const line=(c:Ctx,w:number,p:P)=>{c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,-y):c.moveTo(x,-y));c.stroke();};
const dot=(c:Ctx,x:number,y:number,rx:number,ry=rx)=>{c.beginPath();c.ellipse(x,-y,rx,ry,0,0,TAU);c.fill();};
const THINGS:[string,number,number,(c:Ctx)=>void][]=[
  ['EGG 5.5 CM',.055,5,c=>{c.beginPath();c.moveTo(0,-1);c.bezierCurveTo(.3,-1,.4,-.55,.38,-.36);c.bezierCurveTo(.36,-.1,.2,0,0,0);c.bezierCurveTo(-.2,0,-.36,-.1,-.38,-.36);c.bezierCurveTo(-.4,-.55,-.3,-1,0,-1);c.fill();}],
  ['MUG 10 CM',.10,7,c=>{c.beginPath();(c as any).roundRect(-.42,-1,.84,1,[.04,.04,.14,.14]);c.fill();c.lineWidth=.1;c.beginPath();c.arc(.44,-.52,.24,-1.4,1.4);c.stroke();}],
  ['CAT 30 CM',.30,9,c=>{dot(c,0,.27,.27,.27);dot(c,.06,.5,.18,.25);dot(c,.1,.76,.19,.16);poly(c,[[-.08,.8],[-.06,1],[.08,.88]]);poly(c,[[.12,.88],[.26,1],[.28,.8]]);line(c,.08,[[-.2,.08],[-.42,.1],[-.5,.3],[-.44,.42]]);}],
  ['CHAIR 90 CM',.90,12,c=>{box(c,-.26,0,.07,1);box(c,.2,0,.07,.48);box(c,-.26,.42,.53,.09);box(c,-.26,.86,.12,.14);box(c,-.26,.62,.1,.1);}],
  ['PERSON 1.7 M',1.7,14,c=>{dot(c,0,.91,.075,.09);c.beginPath();(c as any).roundRect(-.13,-.8,.26,.4,.08);c.fill();box(c,-.115,0,.1,.5);box(c,.015,0,.1,.5);line(c,.065,[[-.13,.74],[-.19,.44]]);line(c,.065,[[.13,.74],[.19,.44]]);}],
  ['GIRAFFE 5 M',5,16,c=>{dot(c,-.08,.5,.2,.11);for(const x of[-.24,-.16,.0,.08])box(c,x-.02,0,.045,.5);poly(c,[[-.02,.5],[.12,.52],[.26,.93],[.17,.95]]);poly(c,[[.16,.98],[.24,.98],[.4,.9],[.39,.86],[.18,.88]]);line(c,.02,[[.19,.95],[.18,1]]);line(c,.02,[[-.27,.52],[-.32,.32]]);}],
  ['TREE 15 M',15,19,c=>{box(c,-.045,0,.09,.45);dot(c,0,.72,.26,.28);dot(c,-.2,.55,.2,.19);dot(c,.2,.56,.2,.19);}],
  ['10 FLOORS 33 M',33,21,c=>{box(c,-.24,0,.48,1);c.fillStyle=COL.deep;for(let i=0;i<10;i++)for(let j=0;j<4;j++)box(c,-.2+j*.11,.028+i*.097,.07,.05);}],
  ['QUTUB MINAR 73 M',72.5,23,c=>{poly(c,[[-.1,0],[.1,0],[.04,.97],[-.04,.97]]);[[.33,.09],[.52,.075],[.7,.062],[.86,.052]].forEach(([y,w])=>box(c,-w-.015,y,2*w+.03,.022));dot(c,0,.965,.035,.035);}],
  ['EIFFEL TOWER 330 M',330,27,c=>{const e:P=[[.19,0],[.125,.175],[.07,.36],[.035,.6],[.018,.9]];
    poly(c,[...e.map(([x,y])=>[-x,y] as [number,number]),[0,1],...e.slice().reverse()]);
    c.fillStyle=COL.deep;c.beginPath();c.moveTo(-.115,0);c.quadraticCurveTo(-.1,-.13,0,-.13);c.quadraticCurveTo(.1,-.13,.115,0);c.closePath();c.fill();poly(c,[[-.055,.2],[.055,.2],[.022,.34],[-.022,.34]]);
    c.fillStyle=BLU;box(c,-.14,.165,.28,.022);box(c,-.08,.345,.16,.02);}],
];
const PLACE=THINGS.map(([,,k])=>X[k-1]+(k===27?1.02:.27)*H[k-1]);

export default makeScene2D(function*(view){
  const T=createSignal(0);
  // t: time of the camera and the dominoes; u: running time (differs only in the loop)
  const world=(c:Ctx,t:number,u:number)=>{
    const z=scale(t),SX=left(t),wx=(x:number)=>SX+(x-X0)*z;
    const g=c.createLinearGradient(0,-960,0,GY);g.addColorStop(0,COL.ink);g.addColorStop(1,COL.deep);c.fillStyle=g;c.fillRect(-540,-960,1080,1920);
    const gone=cl((t-C.card+.15)/.2),names:[string,number,number,number,number][]=[];   // text, x, y, half width, alpha
    c.font='46px Anton';THINGS.forEach(([s,h],i)=>{const q=h*z,x=wx(PLACE[i]),half=c.measureText(s).width/2+16,a=cl((q-150)/70)*cl((760-q)/120)*(1-gone);
      if(a>0&&x-half<=470&&x>=-520)names.push([s,Math.max(-488+half,Math.min(462-half,x)),GY-q-49,half,a]);});
    // height lines at 1, 2, 5 x 10^n: they sink to the ground as we zoom out
    c.lineWidth=3;for(let e=-3;e<5;e++)for(const m of[1,2,5]){const h=m*Math.pow(10,e),y=GY-h*z,a=cl((GY-y-70)/120)*cl((y+475)/70);if(a<=0)continue;
      c.globalAlpha=.3*a;c.strokeStyle=BLU;c.setLineDash([14,16]);c.beginPath();c.moveTo(-540,y);c.lineTo(540,y);c.stroke();c.setLineDash([]);
      let cg=(1-gone);for(const n of names)cg=Math.min(cg,cl(Math.max((n[1]-n[3]+365)/45,(Math.abs(n[2]-y+24)-52)/40)));c.globalAlpha=.75*a*cg;text(c,h<.01?`${Math.round(h*1000)} MM`:h<1?`${Math.round(h*100)} CM`:h<1000?`${h} M`:`${h/1000} KM`,-478,y-24,34,BLU,'left');}
    c.globalAlpha=1;
    // the mountain, 8849 m
    const mz=EV*z,mx=wx(X0+7300);const ma=cl((t-C.card-.03)/.25);if(ma>0){c.save();c.globalAlpha=ma;c.translate(mx,GY);c.scale(mz,mz);
      c.fillStyle='#3049DE';poly(c,[[-1.05,0],[-.72,.3],[-.6,.27],[-.42,.52],[-.3,.5],[.05,.78],[.2,.7],[.5,.42],[.7,.4],[1.1,0]]);
      c.fillStyle=BLU;poly(c,[[-.82,0],[-.5,.34],[-.42,.33],[-.2,.68],[-.13,.68],[0,1],[.1,.84],[.17,.84],[.36,.52],[.46,.5],[.85,0]]);
      c.fillStyle=COL.cream;poly(c,[[-.13,.68],[0,1],[.1,.84],[.17,.84],[.25,.7],[.16,.73],[.1,.64],[.03,.74],[-.04,.63],[-.08,.7]]);c.restore();}
    // things for scale, behind the row
    THINGS.forEach(([s,h,k,f],i)=>{const q=h*z,x=wx(PLACE[i]);if(q<14||x-q*.6>560||q>2600||gone>=1)return;c.save();c.globalAlpha=1-gone;c.translate(x,GY);c.scale(q,q);c.fillStyle=c.strokeStyle=BLU;f(c);c.restore();});
    // ground
    c.fillStyle=COL.ink;c.fillRect(-540,GY,1080,560);c.fillStyle=COL.cream;c.fillRect(-540,GY,1080,7);
    // dominoes, big ones first so the small ones stay visible
    for(let i=N-1;i>=0;i--){const h=H[i]*z,w=h*C.th,x=wx(X[i]);if(h<3||x-w>560)continue;const a=ang(t,i),fl=t===u?Math.max(0,1-Math.max(0,t-HIT[i])/.3)*(t>=HIT[i]&&i?1:0):0;
      c.save();c.translate(x,GY);c.rotate(a);const r=Math.min(w*.22,26);
      c.beginPath();(c as any).roundRect(-w,-h,w,h,r);c.fillStyle=COLS[i%3];c.fill();if(fl>0){c.fillStyle=`rgba(255,255,255,${.75*fl})`;c.fill();}
      if(h>40){c.lineWidth=Math.min(7,h*.012);c.strokeStyle=COL.ink;c.stroke();c.globalAlpha=.28;c.fillStyle=COL.ink;c.fillRect(-w*.3,-h+r,w*.3-2,h-2*r);c.globalAlpha=1;c.fillRect(-w,-h/2-h*.006,w,h*.012);
        for(const y of[.25,.75]){c.beginPath();c.arc(-w*.58,-h*y,w*.15,0,TAU);c.fill();}}
      c.restore();}
    // names, above the dominoes so they can always be read
    for(const [s,x,y,half,a] of names){c.globalAlpha=a;c.fillStyle=COL.ink;c.fillRect(x-half,y-29,half*2,60);text(c,s,x,y,46,'#B9C4FF');c.globalAlpha=1;}
    // sparks at the point of each hit, dust for the giants
    if(t===u)for(let i=1;i<N;i++){const q=(t-HIT[i])/.45;if(q<0||q>=1)continue;const px=wx(X[i])-C.th*H[i]*z,py=GY-H[i-1]*z*.87;
      for(let k=0;k<12;k++){const a=rnd(k,i)*TAU,r=(60+110*eo(q))*(.4+rnd(k,i+9));c.globalAlpha=1-q;c.fillStyle=k%2?COL.cream:COLS[i%3];c.beginPath();c.arc(px+Math.cos(a)*r,py+Math.sin(a)*r,9*(1-q)+1,0,TAU);c.fill();}
      c.globalAlpha=.8*(1-q);c.strokeStyle=COL.cream;c.lineWidth=8*(1-q)+1;c.beginPath();c.arc(px,py,20+130*eo(q),0,TAU);c.stroke();c.globalAlpha=1;}
    const d=(t-C.land)/1.5;if(t===u&&d>0&&d<1){const a=wx(X[N-1]);for(let k=0;k<34;k++){const p=rnd(k,3),v=.3+rnd(k,5);c.globalAlpha=.75*(1-d);c.fillStyle=k%3?COL.cream:BLU;c.beginPath();c.arc(a+430*p+(p-.4)*220*eo(d),GY-10-150*v*eo(d)+60*d*d,(16+34*rnd(k,8))*(.5+d),0,TAU);c.fill();}c.globalAlpha=1;}
    // the fingertip that gives the first push
    const f=H[0]*z;if(f>30){const back1=wx(X[0])-f*C.th,push=t<HIT[0]?0:Math.min(ang(t,0),.5)*f*.72,away=eo((t-HIT[0]-.25)/.8)*f*1.7;const tx=back1+push-away-3,ty=GY-f*.72;
      c.save();c.translate(tx,ty);c.rotate(.1);c.fillStyle='#E9A27B';c.strokeStyle=COL.ink;c.lineWidth=Math.min(8,f*.014);c.beginPath();(c as any).roundRect(-f*3,-f*.42,f*3,f*.84,[0,f*.42,f*.38,0]);c.fill();c.stroke();
      c.fillStyle='#FFE3D0';c.beginPath();(c as any).roundRect(-f*.62,-f*.415,f*.5,f*.2,[f*.03,f*.16,f*.12,f*.05]);c.fill();c.lineWidth=Math.min(5,f*.009);c.stroke();
      c.beginPath();c.moveTo(-f*.98,-f*.3);c.quadraticCurveTo(-f*.93,-f*.1,-f*1.0,f*.06);c.stroke();c.restore();}
  };
  const hud=(c:Ctx,t:number)=>{
    const a=eo((t-1.65)/.35)*(1-cl((t-C.card+.1)/.2));if(a<=0)return;let k=1;while(k<N&&t>=HIT[k])k++;
    c.save();c.translate(0,-(1-a)*420);c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,415);
    const p=t-HIT[k-1],z=1+.12*Math.max(0,1-p/.25);
    c.save();c.translate(-300,-672);c.scale(z,z);text(c,`${k}`,0,0,140,COL.yellow);c.restore();
    text(c,k>1?'DOMINOES':'DOMINO',-85,-672,46,COL.cream);
    c.save();c.translate(285,-672);c.scale(lerp(1,z,.5),lerp(1,z,.5));text(c,tall(H[k-1]),0,0,120,COL.cream);c.restore();
    // goal bar (length = height of the domino being hit / 330 m)
    c.fillStyle=COL.deep;c.fillRect(-470,-600,940,50);c.fillStyle=COL.coral;const f=Math.min(1,H[k-1]/330),f0=k>1?Math.min(1,H[k-2]/330):0;c.fillRect(-470,-600,940*lerp(f0,f,eo(p/.35)),50);
    text(c,'GOAL: EIFFEL TOWER 330 M',0,-576,42,COL.cream);
    c.restore();
    // how fast the clock runs
    const s=samp(C.speed,t),q=s<.8?'SLOW MOTION':s<1.3?'REAL SPEED':'FAST FORWARD';if(t<C.land){c.globalAlpha=a;text(c,q,470,-508,40,'#B9C4FF','right');c.globalAlpha=1;}
  };
  const Y=522;
  const msgs=(c:Ctx,t:number)=>{
    const S=(s:string,z:number,bg:string,ink:string,a:number,b:number,r=-.015)=>slab(c,s,0,Y,z,bg,ink,t,a,b,r),K=(k:number)=>HIT[k-1]+.05;
    S('EACH ONE IS 1.5X TALLER',88,COL.yellow,COL.ink,1.95,4.5);
    S('AT 1.6X THIS ROW WOULD STOP',76,COL.coral,COL.cream,K(5),K(8)-.2,.015);
    S('HOW MANY IN TOTAL? GUESS NOW',74,COL.yellow,COL.ink,K(8),K(11)-.2);
    S('11 HIT. STILL UNDER 1 M',90,COL.cream,COL.ink,K(11),K(13)-.05,.015);
    S('NOW HUMAN SIZE',104,COL.coral,COL.cream,K(14),K(15)+.1);
    S('ONLY 2% OF THE EIFFEL TOWER',76,COL.cream,COL.ink,K(17),K(18),.015);
    S('CHANGE YOUR GUESS?',100,COL.yellow,COL.ink,K(20),K(23)-.2);
    S('STILL UNDER A QUARTER',92,COL.cream,COL.ink,K(23),K(24),.015);
    S('HALF THE EIFFEL TOWER',92,COL.coral,COL.cream,K(25),K(26));
    slab(c,'WILL IT FALL?',0,Y-8,112,COL.yellow,COL.ink,t,K(27),C.land-.25,.015);
    slab(c,'27 DOMINOES!',0,-385,160,COL.coral,COL.cream,t,C.land+.1,C.card-.1,-.025);
    S('REAL TIME: 1 MIN 44 S',94,COL.cream,COL.ink,C.land+1.25,C.card-.1,.015);
    const Q=C.card,Z=C.loop+.15;
    slab(c,'MOUNT EVEREST: 8,849 M',0,-690,96,COL.cream,COL.ink,t,Q+.25,Z,.015);
    slab(c,'HOW MANY MORE',0,-535,140,COL.yellow,COL.ink,t,Q+.8,Z,-.02);
    slab(c,'DOMINOES?',0,-350,140,COL.yellow,COL.ink,t,Q+.95,Z,-.02);
    slab(c,'COMMENT THE NUMBER',0,Y,96,COL.coral,COL.cream,t,Q+1.45,Z,.015);
    const p=back((t-Q-1.5)/.3)*(1-cl((t-C.loop)/.12));if(t>Q+1.5&&p>0){const x=-478,b=Math.sin(t*7)*8;c.fillStyle=COL.yellow;c.globalAlpha=cl(p);c.beginPath();c.moveTo(-440,GY-68+b);c.lineTo(-400,GY-68+b);c.lineTo(-420,GY-40+b);c.fill();text(c,'NO. 27: 379 M',x+0,GY-112,52,COL.yellow,'left');c.globalAlpha=1;}
  };
  const title=(c:Ctx,k:number)=>{if(k<=0)return;c.save();c.translate(0,-(1-k)*700);
    slab(c,'1 CM DOMINO',0,-655,170,COL.yellow,COL.ink,.001,0,99,-.025);
    slab(c,'HOW MANY TO BEAT',0,-470,100,COL.cream,COL.ink,.001,0,99,.015);slab(c,'THE EIFFEL TOWER?',0,-345,100,COL.cream,COL.ink,.001,0,99,.015);c.restore();
    c.save();c.translate(0,(1-k)*500);slab(c,'1 CM',145,Y+5,96,COL.coral,COL.cream,.001,0,99,0);c.restore();};
  view.add(<Draw fn={c=>{
    const u=Math.min(T(),END);let t=u;if(u>=C.loop)t=C.loop*(1-smooth((u-C.loop)/(END-C.loop-.05)));
    let k=0;for(let i=15;i<N;i++){const q=t-HIT[i];if(q>0&&q<.3)k=(1-q/.3)*(i-13)*.9;}const j=t-C.land;if(j>0&&j<.7)k=(1-j/.7)*30;if(t!==u)k=0;
    c.save();c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,1920);
    c.save();c.translate(540*0+Math.sin(u*90)*k,Math.cos(u*77)*k);c.scale(1+k*.0022,1+k*.0022);world(c,t,u);c.restore();
    if(t===u)hud(c,t);msgs(c,u);title(c,u<C.loop?1-eo((u-1.45)/.3):eo((u-C.loop-.65)/.4));
    if(t===u&&j>=0&&j<.2){c.globalAlpha=.4*(1-j/.2);c.fillStyle=COL.cream;c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}
    c.restore();
  }}/>);
  yield* T(END,END,linear);
});
