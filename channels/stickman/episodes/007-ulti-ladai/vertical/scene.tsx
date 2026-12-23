import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {Pose,mix,keys,joints,armTo,burst,shake,tag,Z7,floater,toyBlaster,helmet,suit,softDrink} from './moves';
type C2=CanvasRenderingContext2D;
const q=CU as any,END=q.end,TAU=Math.PI*2,D=Math.PI/180,S=1.25,CK=q.CLONK,GR=q.GRAB,BM=q.BOOM;
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const X=(w:number,t:number)=>{const i=cl(t/END)*(q.X[w].length-1),k=Math.floor(i);return lerp(q.X[w][k],q.X[w][Math.min(k+1,q.X[w].length-1)],i-k);};
const RED=COL.coral,YEL=COL.yellow,NIGHT='#0A0E33';
// ---------- shots: [time, who, direction, where he is, his speed after it]
const SH=(q.shots as number[][]).filter(s=>s[0]<q.OUT[s[1]]),last=(w:number,t:number)=>{let a=-9;for(const s of SH)if(s[1]===w&&s[0]<=t)a=s[0];return t-a;};
const aimDir=(w:number,t:number)=>{for(const s of SH)if(s[1]===w&&s[0]>=t-.16)return s[2];return w?-1:1;};
const BULB=[[3.18,3.46],[3.62,3.96]],TURN=[3.34,3.84],FACE=5.42;
// ---------- one fighter at time t
function man(w:number,t:number){
  const base=w?-1:1;let dir=base,rot=0,face='fierce',p:Pose=Z7.float;const u=t-.75;
  // facing
  const flip=(a:number,to:number)=>{if(t>=a)dir=lerp(dir,to,io((t-a)/.15));};
  if(w)flip(2.1,1),flip(2.68,-1);
  flip(TURN[w],-base);flip(FACE,base);
  // turning in the air
  const tilt=(a:number,b:number,r:number)=>{if(t>a&&t<b)rot+=-base*r*Math.sin(cl((t-a)/(b-a))*Math.PI);};
  if(w===0){tilt(.8,1.72,.34);tilt(1.78,2.8,.3);if(t>2.817)rot-=TAU*eo((t-2.817)/.62)*(t<3.6?1:0);}
  else{tilt(.8,2.05,.34);tilt(2.07,3.0,.55);tilt(3.0,3.8,-.2);}
  tilt(CK+.1,GR,.35);tilt(BM+.05,8,.4);
  const r0=w?9.35:8.7;if(t>r0)rot+=-base*Math.pow(t-r0,2)*9;
  // pose
  const k=keys(t,[[0,Z7.duel],[.75,Z7.duel],[.85,Z7.loose],[1.35,Z7.float],[w?2.06:2.8,Z7.float],[w?2.14:2.9,Z7.loose],[3.2,Z7.float],[5.4,Z7.float],[5.52,Z7.fist],[CK-.04,Z7.fist],[CK,Z7.duel],[CK+.1,Z7.duel],[CK+.22,Z7.loose],[GR,Z7.hold],[BM,Z7.hold],[BM+.1,Z7.loose],[7.9,Z7.float],[END,Z7.float]]);
  p=[...k];
  // recoil of the arm
  const h=last(w,t),kick=h<.16?1-h/.16:0;p[0]-=kick*12;
  // gun arm
  const j=joints(p);
  if(t<.78||(t>CK-.02&&t<CK+.12)){const a=armTo(t<.78?26:22,58,1);p[2]=a[0];p[3]=a[1];}
  else if(t>CK+.12&&t<BM+.02){const m=io((t-CK-.12)/.3),a=armTo(26,w?52:14,1);p[2]=lerp(40,a[0],m);p[3]=lerp(80,a[1],m);}
  else{const d=aimDir(w,t),same=Math.sign(d)===Math.sign(dir)?90:-90,a=same+dir*rot/D+kick*26*Math.sign(same);p[2]=p[3]=a;
    if(t>TURN[w]-.5&&t<TURN[w]-.02&&t>3.12){p[2]=30;p[3]=120;}}
  if(t>5.5&&t<CK){p[2]=40;p[3]=70;}
  // face
  if(t<.75)face='fierce';else if(t<1.6)face='what';else if(w&&t>2.06&&t<3.2)face='dizzy';else if(!w&&t>2.81&&t<3.15)face='dizzy';else if(t<BULB[w][0])face=w&&t<2?'what':!w&&t>1.9&&t<2.8?'laugh':'what';
  else if(t<TURN[w]+.1)face='grin';else if(t<5.4){const n=SH.filter(s=>s[1]===w&&s[0]>3.4&&s[0]<=t).length;face=n===3?'what':n>4?'laugh':'fierce';}
  else if(t<CK)face='grin';else if(t<GR)face='dizzy';else if(t<BM)face='grin';else if(t<7.75)face='what';
  const close=t<.78||(t>CK-.02&&t<BM+.02);return {close,x:X(w,t),dir,rot,p,face,kick,j:joints(p)};
}
// ---------- camera
function cam(t:number){const sep=X(1,t)-X(0,t),rage=io((t-8)/.9);let z=Math.min(1.02,Math.max(.38,1120/(sep+560)));const mid=(X(0,t)+X(1,t))/2;
  let roll=lerp(-8,-62,io((sep-450)/950));if(t>8.4)roll=-62;if(t>10)roll=lerp(-62,-13,io((t-10)/.8));if(t>9.2)z=.4;
  return {z:t>10?lerp(.4,.55,io((t-10)/.8)):z,cx:lerp(mid,0,rage),roll:roll*D};}
const CY=-40;
const gunAng=(a:number)=>180-a;
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(NIGHT);
  function sky(c:C2,t:number,roll:number,z:number){
    c.fillStyle=NIGHT;c.fillRect(-540,-960,1080,1920);c.save();c.translate(0,CY);c.rotate(roll*.45);
    const g=c.createRadialGradient(-120,120,60,-120,120,900);g.addColorStop(0,'rgba(92,47,184,.55)');g.addColorStop(1,'rgba(92,47,184,0)');c.fillStyle=g;c.fillRect(-1300,-1300,2600,2600);
    for(let i=0;i<130;i++){const d=.35+rnd(i,3)*.65,k=lerp(1,z,.45*d),a=rnd(i)*TAU,r=Math.sqrt(rnd(i,2))*1750*k;c.globalAlpha=.45+.55*Math.abs(Math.sin(t*2+i));c.fillStyle=i%7?'#FFFFFF':YEL;c.beginPath();c.arc(Math.cos(a)*r-t*14*d,Math.sin(a)*r,2.4+d*3.6,0,7);c.fill();}
    c.globalAlpha=1;c.restore();
    const pz=lerp(1,z,.35);c.save();c.translate(-330*pz-20+t*6,-560*pz);c.scale(pz,pz);c.rotate(-.35);c.fillStyle='#2338C9';c.beginPath();c.arc(0,0,130,0,7);c.fill();c.save();c.clip();c.fillStyle='#3E57F0';c.fillRect(-140,-70,280,34);c.fillRect(-140,20,280,48);c.restore();
    c.strokeStyle='#D6408F';c.lineWidth=20;c.beginPath();c.ellipse(0,6,215,44,0,-.35,Math.PI+.35);c.stroke();c.restore();
  }
  const beam=(c:C2,x:number,y:number,d:number,col:string,z:number,l=150)=>{const k=1/Math.sqrt(z);c.lineCap='round';for(const [w,f] of [[46,col],[22,'#FFFFFF']] as [number,string][]){c.globalAlpha=w>30?.9:1;c.strokeStyle=f;c.lineWidth=w*k;c.beginPath();c.moveTo(x,y);c.lineTo(x-d*l*k,y);c.stroke();}c.globalAlpha=1;};
  const COLR=[RED,YEL],lane=(w:number)=>w?18:-18;
  const speed=(s:number)=>s>7.9?4200:2600;
  function shots(c:C2,t:number,z:number){
    for(const [s,w,d,x] of SH){const u=t-s;if(u<0||s===.75||s===BM)continue;const hit=s===1.75?q.hits[0][0]:s===2.25?q.hits[1][0]:1e9;if(t>=hit)continue;const bx=x+d*(230+speed(s)*u);if(Math.abs(bx)>5200||u>1.6)continue;beam(c,bx,lane(w),d,COLR[w],z);}
    for(const [s,w] of q.LATE){const u=t-s,d=w?-1:1;if(Math.abs(u)<.5)beam(c,d*u*4200,lane(w),d,COLR[w],z);}
  }
  function fighter(c:C2,w:number,t:number){
    if(t>q.OUT[w]+.3)return;const m=man(w,t),held=t>GR-.02&&t<BM,lost=t>=BM,h=last(w,t);
    const to=floater(c,m.x,0,S,m.dir,m.rot,m.p,suit(COLR[w],t+w,1,{face:m.face as any,heldA:m.close?90:gunAng(m.p[3]),held:c=>toyBlaster(c,h<.09?1:0),
      hat:c=>{helmet(c,t+w*2,lost?0:held?0:1);}}));
    const j=m.j;
    if(lost){const f=to(j.fB),a=t*3+w*2;c.save();c.translate(f[0],f[1]);c.strokeStyle=COL.cream;c.lineCap='round';c.lineWidth=10;c.beginPath();c.moveTo(0,20);c.quadraticCurveTo(14*Math.sin(t*14),-40,Math.sin(t*14)*30,-80);c.stroke();c.beginPath();c.arc(Math.sin(t*14)*30,-86,18,0,7);c.fillStyle='#36CFA8';c.fill();c.lineWidth=7;c.stroke();c.restore();}
    return {to,m};
  }
  function bulb(c:C2,x:number,y:number,k:number,t:number){if(k<=0)return;c.save();c.translate(x,y);c.scale(k,k);c.strokeStyle=YEL;c.lineWidth=11;c.lineCap='round';for(let i=0;i<7;i++){const a=-Math.PI*1.15+i*Math.PI*1.3/6;c.beginPath();c.moveTo(Math.cos(a)*72,Math.sin(a)*72);c.lineTo(Math.cos(a)*(98+8*Math.sin(t*30)),Math.sin(a)*(98+8*Math.sin(t*30)));c.stroke();}
    c.beginPath();c.arc(0,0,50,0,7);c.fillStyle=YEL;c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.arc(-14,-14,15,0,7);c.fill();c.fillStyle=COL.cream;c.fillRect(-22,44,44,32);c.fillStyle=COL.ink;c.fillRect(-22,54,44,6);c.restore();}
  // ---------- the spectator, in picture coordinates
  const RIDE:Pose=[-8,-10,26,6,-120,-150,70,-30,40,-70];
  const SP:[number,number[]][]=[[0,[290,480,.66]],[.8,[290,480,.66]],[1.6,[275,330,.62]],[4.9,[275,330,.62]],[5.5,[290,480,.66]],[7.3,[290,480,.66]],[8.6,[250,300,.66]],[9.4,[250,300,.66]],[10.4,[20,250,1.2]],[END,[20,250,1.2]]];
  const WATCH:[number,number][]=[[0,-1],[1.75,-1],[1.9,1],[2.3,1],[2.6,-1],[3.6,-1],[4.05,1],[4.5,-1],[5.0,1],[5.4,-1],[8.0,-1],[8.8,1],[9.0,-1],[9.3,1],[9.55,-1],[9.8,1],[10.2,-1],[q.LOOK,-1],[q.LOOK+.28,1],[q.SHRUG,1]];
  function spectator(c:C2,t:number){
    const [bx,by,s]=keys(t,SP as any),P=q.POP,u=t-P,bob=Math.sin(t*2.2)*10*s;let d=-1;for(const [a,k] of WATCH)if(t>=a)d=k;
    // rock: once he pushes himself off it, it drifts the other way
    const rx=bx-(u>0?u*150:0),ry=by+bob+(u>0?u*250:0);
    c.save();c.translate(rx,ry);c.scale(s,s);if(u>0)c.rotate(-u*.5);c.lineJoin='round';c.beginPath();for(let i=0;i<11;i++){const a=i*TAU/11,r=1+.16*Math.sin(i*2.7);c.lineTo(Math.cos(a)*118*r,74+Math.sin(a)*58*r);}c.closePath();c.lineWidth=20;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='#7C86C9';c.fill();c.fillStyle='#5A64AB';for(const [x,y,r] of [[-50,80,17],[30,102,13],[62,62,11]]){c.beginPath();c.ellipse(x,y,r*1.4,r,0,0,7);c.fill();}c.restore();
    // foam
    const pos=(v:number)=>{const a=Math.max(0,v);return [bx+a*a*330+a*40,by-a*a*1250-a*60];};
    if(u>0)for(let i=0;i<46;i++){const b=u-i*.018;if(b<0)break;const [x,y]=pos(b),ro=b*b*5+.25,ox=-24*s*d,oy=250*s,a=2.1+ro*.6+(rnd(i+Math.floor(t*30),1)-.5)*.6,r=(i*.018)*760;c.globalAlpha=cl(1.15-i/46);c.fillStyle=i%3?'#FFFFFF':'#BDF0CB';c.beginPath();c.arc(x+ox*Math.cos(ro)-oy*Math.sin(ro)+Math.cos(a)*r,y-118*s+ox*Math.sin(ro)+oy*Math.cos(ro)+Math.sin(a)*r,(16+i*1.1)*s,0,7);c.fill();}
    c.globalAlpha=1;if(u>1.5)return;
    let duck=0;if(t>8.9&&t<11.7){duck=.35;for(const [a] of q.LATE)duck=Math.max(duck,1-Math.abs(t-a+.02)/.2);if(t<10.5)duck=Math.max(duck,.75+.25*Math.sin(t*30));}
    const base=[...Z7.sit];base[1]+=Math.sin(t*3)*3;const dk:Pose=[46,26,150,215,130,205,92,-10,84,-16];
    let p:Pose=mix(base,dk,cl(duck));
    if(t>q.SHRUG)p=keys(t,[[q.SHRUG,base],[q.SHRUG+.12,Z7.shrug],[q.SHRUG+.24,Z7.shrug],[q.SHRUG+.36,Z7.uncap],[P,Z7.uncap],[P+.1,RIDE]]);
    let x=bx,y=by+bob,rot=0;if(u>0){[x,y]=pos(u);y+=bob;rot=u*u*5+.25;}
    const face=u>0?'scared':t>q.SHRUG+.3?'grin':t>q.LOOK?'what':duck>.5?'scared':t<8?'grin':'what';
    const j=joints(p),off=-(-118)*s,sh=[x,y-118*s];
    const to=floater(c,x,y-118*s+ (j.sh[1]+118)*0,s,d,rot,p,suit(COL.cream,t,1,{face:face as any,hat:c=>helmet(c,t,1,duck>.5?2:1),
      held:c=>{softDrink(c,t<P,t>q.SHRUG+.3?.35+.5*cl((t-q.SHRUG-.3)/.2):.25);},heldA:u>0?178:duck>.5?20:t>q.SHRUG+.3?14+Math.sin(t*60)*4:8}));
    return to;
  }
  function cap(c:C2,t:number){const u=t-q.POP;if(u<0)return;const k=t-q.TINK,x0=-20+Math.min(u,q.TINK-q.POP)*28,y0=-70-150*eo(u/.35)-Math.min(u,q.TINK-q.POP)*10;let x=x0,y=y0,s=1.3,r=u*2.4;
    if(k>0){x+=k*620;y+=k*k*900-k*260;s=1.3+k*5;r+=k*26;}
    if(k<0&&k>-.4){c.save();c.translate(x,y);c.rotate(.35);beam(c,k*3600,0,1,RED,.6);c.restore();}
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,s*(.55+.45*Math.abs(Math.cos(r*.7))));c.beginPath();for(let i=0;i<32;i++){const a=i*TAU/32,q2=i%2?34:42;c.lineTo(Math.cos(a)*q2,Math.sin(a)*q2);}c.closePath();c.lineJoin='round';c.lineWidth=8;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=RED;c.fill();c.fillStyle=COL.cream;c.beginPath();c.arc(0,0,20,0,7);c.fill();c.restore();
    burst(c,x0,y0,k,120,COL.yellow);}
  view.add(<Draw fn={c=>{const t=Math.min(time(),END),v=cam(t),big=[.75,q.hits[0][0],q.hits[1][0],CK,BM],[sx,sy]=shake(t,[...big,q.POP,...SH.filter(s=>s[0]>8).map(s=>s[0])],t>8&&t<10?9:24);
    c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();sky(c,t,v.roll,v.z);c.translate(sx,sy);
    if(t<.75){const k=Math.sin(t*75)*4*(1+t*2);c.translate(k,0);}
    c.save();c.translate(0,CY);c.rotate(v.roll);c.scale(v.z,v.z);c.translate(-v.cx,0);
    shots(c,t,v.z);
    const b=fighter(c,1,t),a=fighter(c,0,t);
    // antennas pulled over to the other one's fist
    if(a&&b&&t>GR-.02&&t<BM)for(const [me,ot] of [[a,b],[b,a]]){const h=me.to([me.m.j.hd[0]+Math.sin(me.m.j.ha)*66,me.m.j.hd[1]-Math.cos(me.m.j.ha)*66]),f=ot.to(ot.m.j.fB);c.strokeStyle=COL.cream;c.lineCap='round';c.lineWidth=10;c.beginPath();c.moveTo(h[0],h[1]);c.quadraticCurveTo(h[0],h[1]-150+Math.sin(t*20)*10,f[0],f[1]-10);c.stroke();c.beginPath();c.arc(f[0],f[1]-24,18,0,7);c.fillStyle='#36CFA8';c.fill();c.lineWidth=7;c.stroke();}
    // muzzle flashes, hits
    for(const [s,w,d,x] of SH){const u=t-s;if(u<0||u>.12||s===.75||s===BM)continue;burst(c,X(w,t)+d*250,lane(w),u*2.2,110/Math.sqrt(v.z),COLR[w]);}
    burst(c,0,60,t-.75,290);burst(c,X(1,q.hits[0][0])-60,-70,t-q.hits[0][0],180);burst(c,X(0,q.hits[1][0])+60,-70,t-q.hits[1][0],180);burst(c,(X(0,CK)+X(1,CK))/2,-60,t-CK,200,'#FFFFFF');burst(c,(X(0,BM)+X(1,BM))/2,20,t-BM,320,RED);
    // stars round a dizzy head
    [a,b].forEach((f,w)=>{if(!f||f.m.face!=='dizzy')return;const h=f.to(f.m.j.hd);for(let i=0;i<4;i++){const an=t*8+i*TAU/4;c.save();c.translate(h[0]+Math.cos(an)*115,h[1]-70+Math.sin(an)*34);c.rotate(t*5);c.fillStyle=w?COL.cream:YEL;c.beginPath();for(let k=0;k<10;k++){const r=k%2?11:26,e=k*TAU/10;c.lineTo(Math.cos(e)*r,Math.sin(e)*r);}c.fill();c.restore();}});
    [a,b].forEach((f,w)=>{if(!f)return;const [s,e]=BULB[w];if(t<s||t>e+.12)return;const h=f.to(f.m.j.hd);c.save();c.translate(h[0],h[1]);c.rotate(-v.roll);bulb(c,w?-150/v.z:20,w?10:-165/v.z*.85-40,back((t-s)/.16)*(1-io((t-e)/.12))*.72/v.z,t);c.restore();});
    c.restore();
    spectator(c,t);cap(c,t);
    c.restore();
    c.save();const wk=1-eo((t-1.05)/.16);if(t<1.25)tag(c,'ULTI LADAI',0,-600,196,YEL,COL.ink,-4,wk*(1+.05*Math.max(0,1-t/.2)));c.restore();
  }}/>);
  yield* time(END,END,linear);
});
