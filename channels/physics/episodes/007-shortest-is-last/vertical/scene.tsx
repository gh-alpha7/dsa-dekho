import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,END=C.end,TAU=Math.PI*2,S=C.S as Record<string,number[]>,M=C.M as Record<string,number[][]>,H=C.hits;
type Ctx=CanvasRenderingContext2D;
const N=['yellow','coral','green','blue'],HUE:Record<string,string>={yellow:COL.yellow,coral:COL.coral,green:'#58D66B',blue:'#6CCBFF'},FIVE=[COL.yellow,COL.coral,'#FF8FD0','#6CCBFF','#58D66B'];
const PLACE:Record<string,number>={green:0,coral:1,blue:2,yellow:3};
const sim=(m:string,t:number)=>{let v=0;for(const [a,b,p,r] of M[m])if(t>=a)v=lerp(p,r,cl((t-a)/(b-a)));return v;};
const smp=(P:number[][],s:number)=>{const f=Math.max(0,Math.min(P.length-1.001,s*C.fps)),k=Math.floor(f),q=f-k,b=P[Math.min(P.length-1,k+1)];return [lerp(P[k][0],b[0],q),lerp(P[k][1],b[1],q)];};
const text=(c:Ctx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{if(size<1)return;c.font=`${size}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+size*.36);};
const line=(c:Ctx,p:number[][],w:number,col:string)=>{if(p.length<2)return;c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
const wire=(c:Ctx,p:number[][],col:string,al=1)=>{if(al<=0)return;c.save();c.globalAlpha=al*.2;line(c,p,34,col);c.globalAlpha=al;line(c,p,12,col);c.globalAlpha=al*.75;line(c,p,3,'#FFFFFF');c.restore();};
function ball(c:Ctx,x:number,y:number,r:number,col:string,al=1){c.save();c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.lineWidth=6;c.strokeStyle=COL.ink;c.stroke();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(x-r*.33,y-r*.36,r*.24,0,TAU);c.fill();c.restore();}
const flash=(c:Ctx,x:number,y:number,u:number,col:string,R:number)=>{if(u<0||u>1)return;c.save();c.globalAlpha=1-u;c.strokeStyle=col;c.lineWidth=16*(1-u)+2;c.beginPath();c.arc(x,y,30+R*eo(u),0,TAU);c.stroke();c.lineCap='round';for(let j=0;j<12;j++){const g=j*TAU/12,q=eo(u);c.lineWidth=9*(1-u)+1;c.beginPath();c.moveTo(x+Math.cos(g)*(40+R*.5*q),y+Math.sin(g)*(40+R*.5*q));c.lineTo(x+Math.cos(g)*(50+R*.85*q),y+Math.sin(g)*(50+R*.85*q));c.stroke();}c.restore();};
const K=870/C.W,X=(x:number)=>-435+x*K,Y=(y:number)=>-350+y*K,KB=66,ORD=(t:number)=>C.R[t].t;
const BX=(x:number)=>x*KB;
export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(COL.ink);
  const draw=(c:Ctx,t:number)=>{
    const I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,GR=HUE.green;
    const moon=cl((t-S.moon[0])/.25)*(1-cl((t-S.back[0]-.1)/.4));
    // sky
    const sky=(a:string,b:string,al:number)=>{if(al<=0)return;c.globalAlpha=al;c.fillStyle=b;c.fillRect(-540,-960,1080,1920);const g=c.createRadialGradient(0,0,60,0,0,1050);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;};
    sky('#2036C8',COL.ink,1);sky('#3B3F55','#07080F',moon);
    for(let i=0;i<70;i++){c.globalAlpha=(.25+.3*moon)*(.6+.4*Math.sin(t*2+i));c.fillStyle='#FFFFFF';const z=2+rnd(i,3)*3;c.fillRect(-540+rnd(i)*1080,-960+rnd(i,2)*1920,z,z);}c.globalAlpha=1;
    if(moon>0){c.globalAlpha=moon;c.fillStyle='#9A9DAA';c.beginPath();c.ellipse(0,1145,1000,560,0,0,TAU);c.fill();c.fillStyle='#7E8190';for(const [x,y,r] of [[-330,560,70],[60,640,110],[380,570,56],[-120,520,36],[220,520,30]]){c.beginPath();c.ellipse(x,y+135,r,r*.34,0,0,TAU);c.fill();}
      c.save();c.translate(330,-250);c.fillStyle='#2F7BE8';c.beginPath();c.arc(0,0,82,0,TAU);c.fill();c.clip();c.fillStyle='#4FBF6A';for(const [x,y,a,b] of [[-30,-30,40,24],[34,20,30,36],[-40,44,26,16]]){c.beginPath();c.ellipse(x,y,a,b,.4,0,TAU);c.fill();}c.fillStyle='rgba(7,8,15,.55)';c.beginPath();c.arc(48,-14,92,0,TAU,true);c.rect(-100,-100,0,0);c.globalAlpha=moon*.0;c.fill();c.restore();c.globalAlpha=1;}
    const inRace=t<S.set[0]+.5||t>=S.moon[0]-.001;
    if(inRace){
      const mode=t<S.why[0]?'race':t<S.moon[0]?'why':'moon',s=mode==='race'?Math.max(0,t-.55):sim(mode,t),slow=mode==='why'&&t>S.why[0]+.35,w=t-S.why[0],out=mode==='why'?cl((t-S.set[0])/.4):0;
      const foc=slow?(w<1.45?'yellow':w<2.75?'blue':'green'):'';
      const P=(n:string)=>mode==='moon'?C.R[n].moon:C.R[n].p;
      // post and bell
      c.save();c.globalAlpha=1-out;c.strokeStyle='#5F6CA8';c.lineWidth=20;c.lineCap='round';c.beginPath();c.moveTo(X(0)-34,Y(0)+10);c.lineTo(X(0)-34,Y(C.H)+70);c.stroke();c.fillStyle=CR;c.fillRect(X(0)-62,Y(0)-14,58,22);c.restore();
      // wires, deepest first
      for(const n of ['blue','green','coral','yellow']){const q=C.R[n].path.map((p:number[])=>[X(p[0]),Y(p[1])]);const al=(foc&&foc!==n?.28:1)*(n==='green'&&mode!=='moon'?(t<S.set[0]?1:0):1-out);
        c.save();if(n!=='green')c.translate(0,out*out*700);wire(c,q,HUE[n],al);
        C.R[n].lamps.forEach((lt:number,j:number)=>{const p=C.R[n].path[(j+1)*20],k=mode==='moon'?lt*Math.sqrt(9.81/1.62):lt,on=s>=k,fr=Math.max(0,1-(s-k)/.25);c.globalAlpha=al;c.fillStyle=on?'#FFFFFF':I;c.beginPath();c.arc(X(p[0]),Y(p[1]),(on?12:10)+(on?14*fr:0),0,TAU);c.fill();c.lineWidth=5;c.strokeStyle=HUE[n];c.stroke();});c.restore();}
      // finish bell
      const lastF=Math.max(-9,...N.map(n=>s>=C.R[n].t&&mode!=='moon'?C.R[n].t:-9)),sw=s-lastF<.5?Math.sin((s-lastF)*40)*.35*(1-(s-lastF)/.5):0;
      c.save();c.globalAlpha=1-out;c.translate(X(C.W)+18,Y(C.H)-120);c.rotate(sw);c.strokeStyle=I;c.lineWidth=7;c.fillStyle='#F5B921';c.beginPath();c.moveTo(-34,44);c.quadraticCurveTo(-24,34,-24,4);c.arc(0,4,24,Math.PI,0);c.quadraticCurveTo(24,34,34,44);c.closePath();c.stroke();c.fill();c.beginPath();c.arc(0,52,9,0,TAU);c.fill();c.restore();
      // tag on the shortest
      if(mode!=='why'){const z=1-cl((s-1.2)/.2)*(mode==='race'?1:0);if(z>0){c.save();c.translate(X(C.W*.56)+42,Y(C.H*.56)-62);c.rotate(Math.atan2(C.H,C.W));c.globalAlpha=mode==='moon'?cl((t-S.back[0]-.3)/.15):z;c.font='58px Anton';c.fillStyle=YE;c.fillRect(-138,-40,276,80);text(c,'SHORTEST',0,0,58,I);c.restore();}}
      // four places, or four speeds
      if(mode!=='why'||w<.35){const al=mode==='why'?1-cl(w/.3):mode==='moon'?cl((t-S.moon[0])/.3):1;c.save();c.globalAlpha=al;for(let i=0;i<4;i++){const x=-315+i*210;c.setLineDash([14,12]);c.strokeStyle='rgba(255,243,220,.5)';c.lineWidth=6;c.beginPath();c.arc(x,410,62,0,TAU);c.stroke();c.setLineDash([]);text(c,['1ST','2ND','3RD','4TH'][i],x,520,62,CR);}c.restore();}
      if(slow&&out<1){c.save();c.globalAlpha=cl((w-.35)/.2)*(1-cl(out*2.6));const ORDR=['yellow','coral','blue','green'];ORDR.forEach((n,i)=>{const p=smp(C.R[n].p,s),v=Math.sqrt(2*9.81*p[1]),y=306+i*62;c.globalAlpha=cl((w-.35)/.2)*(1-cl(out*2.6))*(foc===n?1:.72);c.fillStyle='rgba(255,243,220,.14)';c.fillRect(-300,y-26,620,52);c.fillStyle=HUE[n];c.fillRect(-300,y-26,620*v/15.4,52);text(c,''+Math.round(v*3.6),410,y,52,HUE[n]);});c.globalAlpha=cl((w-.35)/.2)*(1-cl(out*2.6));c.save();c.translate(-390,420);c.rotate(-Math.PI/2);text(c,'KM/H',0,0,60,CR);c.restore();c.restore();}
      // beads
      for(const n of ['yellow','coral','blue','green']){const tf=mode==='moon'?99:C.R[n].t,done=s-tf,al=(foc&&foc!==n?.4:1)*(1-cl(out*3.2));if(al<=0)continue;let p=smp(P(n),s),x=X(p[0]),y=Y(p[1]);
        const len=mode==='why'&&slow?26:14;for(let k=len;k>0;k--){if(s-k*.014<0&&k>1)continue;const q=smp(P(n),s-k*(mode==='moon'?.02:.014));if(done>.05)break;c.globalAlpha=.34*(1-k/(len+1))*al;c.fillStyle=HUE[n];c.beginPath();c.arc(X(q[0]),Y(q[1]),27*(1-k/(len*1.5)),0,TAU);c.fill();}c.globalAlpha=1;
        let r=27;if(done>=0&&mode==='race'||(mode==='why'&&w<.35&&done>=0)){const u=cl((t<S.why[0]?(t-.55-tf):.4)/.32),e=u*u*(3-2*u),tx=-315+PLACE[n]*210;x=lerp(X(C.W),tx,e);y=lerp(Y(C.H),410,e)-Math.sin(e*Math.PI)*110;r=lerp(27,54,e);}
        if(mode!=='why'&&s<=0&&t<.55)y+=Math.sin(t*70+PLACE[n])*2.5;
        const off=s<=0||(s<.12)?(1-cl(s/.12)):0;x+=off*[0,0,0,0][PLACE[n]];
        ball(c,x,y,r,HUE[n],al);
        if(mode==='race'&&done>=0)flash(c,X(C.W),Y(C.H),done/.45,HUE[n],n==='green'?170:90);}
      // four beads in a pile at the start: fan them out as a small bunch behind the gate
      const g0=mode==='race'?.55:mode==='moon'?S.moon[0]+.55:S.why[0]+.35,bk=mode==='moon'&&t>S.back[0]?cl((t-S.back[0]-.34)/.13):0,gate=t<g0?1:Math.max(bk,1-cl((t-g0)/.15));
      if(gate>0&&mode!=='why'){['blue','green','coral','yellow'].forEach((n,i)=>{const d=26*gate;const sh=t<g0?Math.sin(t*45+i*2)*5:0;ball(c,X(0)+[-1,1,-1,1][i]*d+sh,Y(0)-2+[-1,-1,1,1][i]*d*-1-26*gate,27,HUE[n],s<.03?1:0);});
        c.save();c.translate(X(0)+62,Y(0)-30);c.rotate((1-gate)*-1.7);c.strokeStyle=I;c.lineWidth=22;c.lineCap='round';c.beginPath();c.moveTo(0,-62);c.lineTo(0,56);c.stroke();c.strokeStyle=CR;c.lineWidth=12;c.stroke();c.restore();}
    }
    // ---- the valley and the round bowl
    if(t>=S.set[0]&&t<S.moon[0]){const u=t-S.set[0],e=eo(u/.55),up=cl((t-S.two[0])/.5),ue=up*up*(3-2*up),y0=lerp(-150,-385,ue);   // y0 = rim
      const v=C.V.cyc,cir=C.V.cir,duel=t>=S.duel[0],s=duel?sim('duel',t):sim('drop',t);
      const VP=v.path.map((p:number[])=>[BX(p[0]),y0+p[1]*KB]);
      const half=VP.slice(0,81).map((p:number[],i:number)=>{const g=C.R.green.path[i*2];return [lerp(X(g[0]),p[0],e),lerp(Y(g[1]),p[1],e)];});
      wire(c,half,GR);const rr=cl((u-.45)/.35);if(rr>0)wire(c,VP.slice(80,81+Math.round(80*rr)),GR);
      const bot=[0,y0+4*KB];
      if(u>.5){c.setLineDash([10,14]);line(c,[[0,bot[1]+30],[0,bot[1]+80]],7,CR);c.setLineDash([]);}
      // round bowl
      const cy0=130,cp=cl((t-S.two[0]-.1)/.5),CB=[0,cy0+4*KB];if(cp>0){wire(c,cir.path.slice(0,1+Math.round(160*cp)).map((p:number[])=>[BX(p[0]),cy0+p[1]*KB]),CR);text(c,'WINNING CURVE',0,y0+42,64*eo(cp),GR);text(c,'ROUND BOWL',0,cy0+42,64*eo(cp),CR);}
      // the trips of yellow and pink
      if(t>S.set[0]+1.45&&t<S.drop[0]+.1){const k=eo((u-1.45)/.35),o=1-cl((t-S.drop[0])/.1);for(const [i,oy] of [[0,1],[2,1]] as number[][]){const f=C.FR[i],n0=80,n1=Math.round(80*(1+f)),pts=VP.slice(n1,n0+1).map((p:number[],j:number,a:number[][])=>{const q=a[Math.min(a.length-1,j+1)],r=a[Math.max(0,j-1)],dx=q[0]-r[0],dy=q[1]-r[1],d=Math.hypot(dx,dy)||1;const h=i===0?-66:62;return [p[0]-dy/d*h,p[1]+dx/d*h];});c.globalAlpha=o;c.setLineDash([3,22]);line(c,pts.slice(0,Math.max(2,Math.round(pts.length*k))),13,FIVE[i]);c.setLineDash([]);c.globalAlpha=1;}}
      const beads=(V:any,oy:number,hit:number[]|null,drop:boolean)=>{for(let i=0;i<5;i++){const a=drop?u-.7-i*.13:9;if(a<0)continue;const p=smp(V.p[i],s),x=BX(p[0]),yy=oy+p[1]*KB,fall=drop?Math.min(1,a/.22):1,y=yy-(1-fall*fall)*500;
          if(s>0)for(let k=12;k>0;k--){const q=smp(V.p[i],s-k*.012);c.globalAlpha=.3*(1-k/13);c.fillStyle=FIVE[i];c.beginPath();c.arc(BX(q[0]),oy+q[1]*KB,34*(1-k/18),0,TAU);c.fill();}c.globalAlpha=1;
          ball(c,x,y,34*(drop&&a<.4&&a>.22?1+.15*Math.sin((a-.22)/.18*Math.PI):1),FIVE[i]);}};
      beads(v,y0,null,!duel);if(t>S.two[0]+.35){c.save();c.beginPath();c.rect(-540,0,1080,960);c.clip();const z=cl((t-S.two[0]-.35)/.25);c.globalAlpha=z;if(z>=1||true){const ss2=duel?s:0;for(let i=0;i<5;i++){const p=smp(cir.p[i],ss2);if(ss2>0)for(let k=12;k>0;k--){const q=smp(cir.p[i],ss2-k*.012);c.globalAlpha=.3*(1-k/13);c.fillStyle=FIVE[i];c.beginPath();c.arc(BX(q[0]),cy0+q[1]*KB,34*(1-k/18),0,TAU);c.fill();}ball(c,BX(p[0]),cy0+p[1]*KB,34*back(z),FIVE[i]);}}c.restore();}
      const A=t-H.drop[0];if(t<S.two[0]){flash(c,bot[0],bot[1],A/.9,'#FFFFFF',330);flash(c,bot[0],bot[1],(A-.1)/.9,GR,230);if(A>=0&&A<.12){c.globalAlpha=.5*(1-A/.12);c.fillStyle='#FFFFFF';c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}}
      if(duel){for(const h of H.cyc)flash(c,bot[0],bot[1],(t-h)/.7,'#FFFFFF',210);H.cir.forEach((b:number[],i:number)=>b.forEach(h=>flash(c,CB[0],CB[1],(t-h)/.4,FIVE[i],90)));}
    }
    // ---- words
    const W=(x:string,y:number,z:number,bg:string,ink:string,a:number,b:number,q=-.02)=>{if(t<a||t>b)return;c.font=`${z}px Anton`;const w=c.measureText(x).width+44,k=(a<=0?1:w>800?eo((t-a)/.2):back((t-a)/.2))*(1-cl((t-b+.08)/.08));if(k<=0)return;c.save();c.translate(0,y);c.rotate(q);c.scale(k,k);c.fillStyle=bg;c.fillRect(-w/2,-z*.68,w,z*1.36);text(c,x,0,0,z,ink);c.restore();};
    const T1=-662,T2=-506,g=.55,fy=g+ORD('yellow' as any),w0=S.why[0],d0=S.set[0],D=S.drop[0],Q=S.two[0],U=S.duel[0],L=S.moon[0];
    W('THE SHORTEST TRACK',T1,120,YE,I,0,1.75);W('COMES LAST',T2,138,OR,CR,0,1.75,.012);
    W('SO WHO WINS?',T1,148,CR,I,1.77,g+ORD('green' as any)+.02);W('GREEN!',T1,150,GR,I,g+ORD('green' as any)+.04,fy);
    W('YELLOW: SHORTEST',T1,124,YE,I,fy+.02,w0+.1);W('AND LAST',T2,140,OR,CR,fy+.18,w0+.1,.012);
    W('YELLOW',T1,130,YE,I,w0+.12,w0+1.42);W('SLOW START',T2,122,CR,I,w0+.3,w0+1.42,.012);
    W('BLUE: FAST',T1,130,HUE.blue,I,w0+1.45,w0+2.72);W('BUT TOO FAR TO GO',T2,112,CR,I,w0+1.65,w0+2.72,.012);
    W('GREEN',T1,140,GR,I,w0+2.75,d0+.02);W('THE PERFECT MIX',T2,122,CR,I,w0+2.92,d0+.02,.012);
    W('NOW THE',T1,130,CR,I,d0+.05,d0+1.42);W('WEIRD PART',T2,140,OR,CR,d0+.18,d0+1.42,.012);
    W('PINK HAS A',T1,122,'#FF8FD0',I,d0+1.45,D-.02);W('5X SHORTER TRIP',T2,126,CR,I,d0+1.6,D-.02,.012);
    W('WHO HITS THE',T1,122,CR,I,D,H.drop[0]);W('BOTTOM FIRST?',T2,132,YE,I,D+.05,H.drop[0],.012);
    W('ALL AT ONCE!',T1+50,170,GR,I,H.drop[0]+.02,Q-.02);
    W('DOES A ROUND BOWL',T1,118,CR,I,Q,H.cyc[0]-.02);W('DO IT TOO?',T2,128,YE,I,Q+.1,H.cyc[0]-.02,.012);
    W('TOGETHER',T1+40,150,GR,I,H.cyc[0]+.02,H.cyc[1]);W('TOGETHER 2X',T1+40,150,GR,I,H.cyc[1]+.02,L-.02);
    W('SLOW MOTION',564,52,CR,I,w0+.5,d0,0);W('SLOW MOTION',520,72,CR,I,U+1.27,U+2.17,0);W('SLOW MOTION',350,72,CR,I,H.drop[0]-.8,H.drop[0],0);W('ROUND BOWL: NOPE',527,96,OR,CR,Math.max(...H.cir.map((b:number[])=>b[1]))-.05,L-.02,.012);
    W('NOW ON THE MOON',T1,128,'#D9DCE8',I,L+.02,S.back[0]+.1);W('WHICH COLOUR WINS?',T2,114,YE,I,L+.25,S.back[0]+.1,.012);
    W('THE SHORTEST TRACK',T1,120,YE,I,S.back[0]+.15,99);W('COMES LAST',T2,138,OR,CR,S.back[0]+.25,99,.012);
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();const h=H.drop[0],k=t>=h&&t<h+.3?Math.pow(1-(t-h)/.3,2)*13:0;c.translate(Math.sin(t*95)*k,Math.cos(t*78)*k);draw(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
