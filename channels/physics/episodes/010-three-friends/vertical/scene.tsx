import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,END=C.end as number,TAU=Math.PI*2,V=C.ev;
type Ctx=CanvasRenderingContext2D;type P2=[number,number];
const HUE=[COL.yellow,COL.coral,'#5CC4FF'],DARK=['#D89A00','#C2321A','#2378C8'],PAIR=[[0,1],[1,2],[0,2]],[CX,CY]=C.ctr as P2;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const at=(A:any[],t:number):any=>{const f=Math.max(0,Math.min(A.length-1.001,t*C.fps)),k=Math.floor(f),q=f-k,mix=(a:any,b:any):any=>Array.isArray(a)?a.map((v:any,i:number)=>mix(v,b[i])):lerp(a,b,q);return mix(A[k],A[k+1]);};
const text=(c:Ctx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+size*.36);};
const slab=(c:Ctx,s:string,y:number,size:number,bg:string,ink:string,t:number,a:number,b:number,rot=-.02)=>{
  if(t<a||t>b)return;let z=(a<=0?1:back((t-a)/.2))*(1-cl((t-b+.1)/.1));if(z<=0)return;
  c.save();c.font=`${size}px Anton`;const w=c.measureText(s).width+52;z=Math.min(z,970/w);c.translate(0,y);c.rotate(rot);c.scale(z,z);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
// mood from -1 (sad) to 1 (happy) and shock 0..1, from the simulation time, so that the rewind plays them backwards too
const ramp=(u:number,a:number,b:number)=>io((u-a)/(b-a));
const mood=(i:number,u:number,dance:number)=>{
  let m=1;if(i===0)m=1-1.9*ramp(u,3.2,4.0)+1.9*ramp(u,9.6,12);if(i===1)m=1-2*ramp(u,13.75,14.1);
  return lerp(m,1,dance);};
const shock=(i:number,u:number,dance:number)=>(1-dance)*(i===0?Math.max(ramp(u,2.4,2.6)-ramp(u,3.2,3.7),0):Math.max(ramp(u,12.4,12.8)-ramp(u,i===1?13.95:13.8,i===1?14.2:14.1),0));
function planet(c:Ctx,i:number,x:number,y:number,r:number,gx:number,gy:number,m:number,sh:number,t:number,tear:number){
  c.save();c.translate(x,y);
  const g=c.createRadialGradient(0,0,r*.8,0,0,r*2.3);g.addColorStop(0,HUE[i]+'88');g.addColorStop(1,HUE[i]+'00');c.fillStyle=g;c.fillRect(-r*2.3,-r*2.3,r*4.6,r*4.6);
  c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=r*.16;c.strokeStyle=COL.ink;c.stroke();c.fillStyle=HUE[i];c.fill();
  c.save();c.clip();c.fillStyle=DARK[i];c.globalAlpha=.55;
  if(i===0){for(const [q,h] of [[-.82,.2],[.62,.26]]){c.beginPath();c.ellipse(0,q*r,r*1.2,r*h*.5,-.12,0,TAU);c.fill();}}
  if(i===1){for(const [a,b,s] of [[-.62,-.6,.2],[.66,-.58,.13],[.55,.7,.2],[-.72,.42,.12]]){c.beginPath();c.arc(a*r,b*r,s*r,0,TAU);c.fill();}}
  if(i===2){c.beginPath();c.ellipse(-.1*r,-1.02*r,r*.75,r*.36,0,0,TAU);c.ellipse(.2*r,1.02*r,r*.7,r*.28,0,0,TAU);c.fillStyle='#FFFFFF';c.fill();}
  c.globalAlpha=.3;c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,r*1.05,0,TAU);c.arc(-r*.2,-r*.22,r*1.05,0,TAU,true);c.fill();c.restore();
  // face looks where it is pulled
  const fx=gx*r*.16,fy=gy*r*.14,bl=(t+.4+i*.83)%2.9<.1?.12:1,e=r*(.23+.07*sh);
  for(const s of[-1,1]){c.save();c.translate(fx+s*r*.33,fy-r*.08);c.scale(1,bl);c.beginPath();c.arc(0,0,e,0,TAU);c.fillStyle='#FFFFFF';c.fill();c.beginPath();c.arc(gx*e*.42,gy*e*.42,e*.56,0,TAU);c.fillStyle=COL.ink;c.fill();c.restore();
    if(m<0){c.strokeStyle=COL.ink;c.lineWidth=r*.09;c.lineCap='round';c.beginPath();c.moveTo(fx+s*r*.14,fy-r*(.44+.1*-m));c.lineTo(fx+s*r*.52,fy-r*(.42-.08*-m));c.stroke();}}
  c.strokeStyle=COL.ink;c.lineWidth=r*.1;c.lineCap='round';
  if(sh>.35){c.beginPath();c.ellipse(fx,fy+r*.42,r*.13*sh,r*.18*sh,0,0,TAU);c.fillStyle=COL.ink;c.fill();}
  else{const w=r*.26,h=r*.2*m;c.beginPath();c.moveTo(fx-w,fy+r*.38-h*.4);c.quadraticCurveTo(fx,fy+r*.38+h*1.3,fx+w,fy+r*.38-h*.4);c.stroke();}
  if(tear>0){const q=(t*1.1)%1;c.globalAlpha=tear*(1-q);c.fillStyle='#BFE8FF';c.beginPath();c.ellipse(fx+r*.42,fy+r*(.2+.7*q),r*.1,r*.15,0,0,TAU);c.fill();}
  c.restore();}
function tail(c:Ctx,pts:P2[],col:string,w:number,al=1){const n=pts.length;if(n<3)return;   // one tapering ribbon, fading towards its old end
  const l:P2[]=[],r:P2[]=[];for(let i=0;i<n;i++){const [ax,ay]=pts[Math.max(0,i-1)],[bx,by]=pts[Math.min(n-1,i+1)],d=Math.hypot(bx-ax,by-ay)||1,k=w*(.12+.88*i/(n-1))/2,nx=-(by-ay)/d*k,ny=(bx-ax)/d*k;l.push([pts[i][0]+nx,pts[i][1]+ny]);r.push([pts[i][0]-nx,pts[i][1]-ny]);}
  c.fillStyle=col;const g=Math.max(1,Math.floor(n/48));for(let a=0;a<n-1;a+=g){const q=Math.min(n-1,a+g),k=q/(n-1);c.globalAlpha=al*Math.pow(k,1.4);c.beginPath();c.moveTo(...l[a]);for(let j=a+1;j<=q;j++)c.lineTo(...l[j]);for(let j=q;j>=a;j--)c.lineTo(...r[j]);c.closePath();c.fill();}c.globalAlpha=1;}
export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill('#070A24');
  const draw=(c:Ctx,t:number)=>{
    const p=at(C.P,t) as P2[],rr=at(C.R,t) as number[],r=Math.min(...rr),[mx,my,S]=at(C.cam,Math.min(t,V.m0)) as number[],u=at(C.u,Math.min(t,V.m0)) as number,pl=at(C.pull,Math.min(t,V.m0)) as number[];
    const toEnd=io((t-V.x1)/(END-V.x1)),dance=io((t-V.m0)/(V.m1-V.m0))*(1-toEnd),chaos=t<V.m0?1:0;
    // space
    c.fillStyle='#070A24';c.fillRect(-540,-960,1080,1920);
    for(const [x,y,R,k] of [[-260,-200,800,'rgba(70,52,190,.42)'],[320,420,760,'rgba(170,40,120,.26)']] as [number,number,number,string][]){const g=c.createRadialGradient(x,y,20,x,y,R);g.addColorStop(0,k);g.addColorStop(1,'rgba(7,10,36,0)');c.fillStyle=g;c.fillRect(-540,-960,1080,1920);}
    const [m0x,m0y]=C.cam[0],bx=lerp(mx,m0x,t>V.m0?io((t-V.m0)/(END-V.m0)):0),by=lerp(my,m0y,t>V.m0?io((t-V.m0)/(END-V.m0)):0);
    // coral flies on alone: the stars turn into streaks along its way
    const fly=cl((t-V.out-.5)/.6)*cl((V.rew-t)/.15)*(t<V.rew?1:0),wk=Math.floor(at(C.u,Math.min(t,V.m0))/C.wdt),wa=C.world[Math.max(0,wk-5)][1],wb=C.world[wk][1],wl=Math.hypot(wb[0]-wa[0],wb[1]-wa[1])||1,dir=[(wb[0]-wa[0])/wl,(wb[1]-wa[1])/wl];
    for(let i=0;i<150;i++){const d=.12+.5*rnd(i,3),wx=((rnd(i)*1300-bx*700*d)%1300+1300)%1300-650,wy=((rnd(i,1)*2100-by*700*d)%2100+2100)%2100-1050;c.globalAlpha=.3+.6*d*(.7+.3*Math.sin(t*3+i));c.fillStyle='#FFF3DC';c.beginPath();c.arc(wx,wy,1.2+3.4*d,0,TAU);c.fill();if(fly>0&&d>.3){c.strokeStyle='#FFF3DC';c.lineWidth=2+4*d;c.lineCap='round';c.beginPath();c.moveTo(wx,wy);c.lineTo(wx-dir[0]*190*d*fly,wy-dir[1]*190*d*fly);c.stroke();}}c.globalAlpha=1;
    // trails
    const rep=t>=V.rep,scr=(w:P2):P2=>[(w[0]-mx)*S+CX,(w[1]-my)*S+CY];
    if(chaos){const L=rep?1.1:lerp(5.5,1.1,cl((t-V.rew)/(V.rep-V.rew))),k1=Math.floor(u/C.wdt),k0=Math.max(0,Math.floor((u-L)/C.wdt));
      for(let i=0;i<3;i++){const q:P2[]=[];for(let k=k0;k<=k1;k++)q.push(scr(C.world[k][i]));q.push(p[i]);tail(c,q,HUE[i],Math.max(12,rr[i]*.42),.85);}}
    else if(t<V.x1+.3){const ph=Math.max(0,t-V.m1)/C.Q,n=C.eight[0].length-1,k=io((t-V.m0-.35)/.6)*(1-io((t-V.x1+.16)/.16)),E=C.eight[0] as P2[];
      c.save();c.globalAlpha=.22*k;c.strokeStyle='#FFF3DC';c.lineWidth=10;c.beginPath();E.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.stroke();c.restore();
      if(t>=V.m1)for(let i=0;i<3;i++){const q:P2[]=[],len=Math.min(.2,ph);for(let j=0;j<=40;j++){const f=((ph-len+len*j/40)%1+1)%1*n,a=Math.floor(f);const A=C.eight[i][a],B=C.eight[i][Math.min(n,a+1)];q.push([lerp(A[0],B[0],f-a),lerp(A[1],B[1],f-a)]);}tail(c,q,HUE[i],30,.95*k);}}
    // gravity: a glowing band between every two, as thick as the pull is strong
    const show=cl((t-V.meet1-.25)/.2)*(1-cl((t-V.mark+.1)/.2));
    PAIR.forEach(([a,b],k)=>{const f=chaos?pl[k]:.7,[ax,ay]=p[a],[bx2,by2]=p[b],w=Math.min(r*.8,(5+9*Math.pow(f,.5))*(1-.5*dance)),L=Math.hypot(bx2-ax,by2-ay)||1,ux=(bx2-ax)/L,uy=(by2-ay)/L;
      const al=Math.min(.95,.3+.3*Math.pow(f,.5))*(1-.55*dance);c.lineCap='round';
      for(const [z,o] of [[2.6,.18],[1,.75]]){c.globalAlpha=al*o;c.strokeStyle=o<.5?'#B79BFF':'#EADFFF';c.lineWidth=w*z;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx2,by2);c.stroke();}
      if(show>0&&L>r*4){c.globalAlpha=show;c.fillStyle='#FFFFFF';for(const [x,y,s,e] of [[ax,ay,1,rr[a]],[bx2,by2,-1,rr[b]]]){const q=e*1.45+((t*70)%26),X=x+ux*s*q,Y=y+uy*s*q,h=24;c.beginPath();c.moveTo(X+ux*s*h,Y+uy*s*h);c.lineTo(X-uy*h*.8,Y+ux*h*.8);c.lineTo(X+uy*h*.8,Y-ux*h*.8);c.closePath();c.fill();}}
      c.globalAlpha=1;});
    // a ring on every close pass
    if(!rep)for(const [a,kd] of C.hits){const q=t-a;if(q<0||q>.4||t>V.rew||(kd==='new'&&t>V.alone-.4))continue;const j=kd==='pair'?1:0,x=(p[j][0]+p[2][0])/2,y=(p[j][1]+p[2][1])/2;c.globalAlpha=(1-q/.4)*.7;c.strokeStyle='#FFFFFF';c.lineWidth=8*(1-q/.4)+1;c.beginPath();c.arc(x,y,r*1.3+q*260,0,TAU);c.stroke();c.globalAlpha=1;}
    for(const a of [V.meet1,V.meet2,V.mid]){const q=t-a;if(q>=0&&q<.5){const x=(p[0][0]+p[1][0]+p[2][0])/3,y=(p[0][1]+p[1][1]+p[2][1])/3,g=c.createRadialGradient(x,y,5,x,y,420);g.addColorStop(0,`rgba(255,255,255,${.8*(1-q/.5)})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-540,-960,1080,1920);}}
    // the three
    for(let i=0;i<3;i++){let gx=0,gy=0;for(let j=0;j<3;j++)if(j!==i){const dx=p[j][0]-p[i][0],dy=p[j][1]-p[i][1],d=Math.hypot(dx,dy)+1;gx+=dx/d/d/d;gy+=dy/d/d/d;}const g=Math.hypot(gx,gy)||1;
      const dn=t>V.m0?(t<V.x1?io((t-V.m0)/.6):1):0,uu=t>V.x1?.8:u;
      planet(c,i,p[i][0],p[i][1],rr[i],gx/g,gy/g,mood(i,uu,dn),shock(i,uu,dn),t,i===1&&t<V.rew?cl((t-V.alone)/.3):0);}
    // the question: a white ring keeps pointing at blue
    for(let k=0;k<3;k++){const q=t-V.ask-.7-k*.95;if(q>=0&&q<.8&&t<V.x1){c.globalAlpha=(1-q/.8);c.strokeStyle='#FFFFFF';c.lineWidth=11*(1-q/.8)+2;c.beginPath();c.arc(p[2][0],p[2][1],r*(1.15+1.1*eo(q/.8)),0,TAU);c.stroke();c.globalAlpha=1;}}
    // two gaps to compare
    if(t>V.tight+.2&&t<V.m0+.1){const z=back((t-V.tight-.2)/.25)*(1-cl((t-V.m0)/.1)),row=(y:number,a:number,b:number,len:number,s:string)=>{c.save();c.translate(-50,y);c.lineCap='round';c.strokeStyle='#EADFFF';c.lineWidth=14;c.beginPath();c.moveTo(0,0);c.lineTo(len,0);c.stroke();for(const [x,i] of [[0,a],[len,b]]){c.beginPath();c.arc(x,0,26,0,TAU);c.fillStyle=HUE[i];c.fill();c.lineWidth=6;c.strokeStyle=COL.ink;c.stroke();}text(c,s,-60,0,60,COL.cream,'right');c.restore();};
      if(z>0){c.save();c.globalAlpha=cl(z);const F=420*cl((t-V.tight-.25)/.4);row(480,2,1,F,'OLD PAIR');row(565,0,2,F*C.a1/C.a0,'NEW PAIR');c.restore();}}
    // words
    const T1=-645,T2=-460,I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,W=(x:string,y:number,z:number,bg:string,ink:string,a:number,b:number,q=-.02)=>slab(c,x,y,z,bg,ink,t,a,b,q);
    W('3 FRIENDS',T1,150,CR,I,0,V.meet1);W('1 GETS THROWN OUT',T2,126,OR,CR,0,V.meet1,.012);W('ALL 3 WEIGH THE SAME',560,66,'#0B0F2E',CR,.7,V.meet1,0);
    W('GRAVITY ONLY PULLS',T1,122,YE,I,V.meet1+.25,V.mark);
    W('YELLOW IS LEAVING',T1,124,YE,I,V.mark+.05,V.far+.05);W('THE OTHER 2 PAIR UP',T2,112,CR,I,V.mark+.5,V.far+.05,.012);
    W('WAIT...',T1,150,CR,I,V.far+.1,V.uh);W('IT IS COMING BACK',T2,124,YE,I,V.far+.6,V.uh,.012);
    W('UH-OH',T1,155,OR,CR,V.uh+.05,V.out);
    W('CORAL IS OUT!',T1,145,OR,CR,V.out+.05,V.rew);W('AND NEVER COMES BACK',T2,104,CR,I,V.alone-.35,V.rew,.012);
    W('HOW, IF NOBODY PUSHES?',T1,98,CR,I,V.rew+.1,V.dive+.2);W('YELLOW DIVES IN',T1,140,YE,I,V.dive+.25,V.tight);
    W('YELLOW + BLUE HUG 2X CLOSER',T1,82,CR,I,V.tight+.05,V.m0);W('THAT KICKS CORAL OUT',T2,112,OR,CR,V.gets+.1,V.m0,.012);
    W('CAN ALL 3 STAY?',T1,140,CR,I,V.m0+.05,V.m1+.3);W('YES. LIKE THIS',T1,145,YE,I,V.m1+.35,V.ask);
    W('WHO IS RIGHT',T1,145,CR,I,V.ask+.05,V.x1+.15);W('BEHIND BLUE?',T2,140,YE,I,V.ask+.15,V.x1+.15,.012);
    W('3 FRIENDS',T1,150,CR,I,V.x1+.2,99);W('1 GETS THROWN OUT',T2,126,OR,CR,V.x1+.3,99,.012);
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();const h=[V.meet1,V.meet2].reduce((q,a)=>t>=a&&t<a+.35?Math.pow(1-(t-a)/.35,2)*16:q,0);c.translate(0,Math.cos(t*85)*h);draw(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
