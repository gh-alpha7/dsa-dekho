import {makeScene2D,Rect} from '@motion-canvas/2d';
import {all,createRef,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,person,cl,eo,back,lerp,rnd,at,slab,slam,drop,captions,Cap} from '../kit';
const cue=C as any,S:number[]=cue.S,CNT:number[]=cue.CNT,END=cue.end;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;
const io=(x:number)=>easeInOutCubic(cl(x));
// ---------- the real algorithm drives the picture
const A=[2,5,3,6,4,7,1,8,6,9,3,2,5,1],K=5;
const SUM=[A.slice(0,K).reduce((a,b)=>a+b,0)];
for(let i=K;i<A.length;i++)SUM.push(SUM[SUM.length-1]-A[i-K]+A[i]);
const BEST=SUM.indexOf(Math.max(...SUM));
const BN=100000,BK=1000,BRUTE=(BN-BK+1)*BK,SLIDE=BK+2*(BN-BK);     // 9,90,01,000 and 1,99,000
const CAP:Cap[]=[
 ['a2',0,'KAISE?'],['a2',.32,'*TRAIN KI KHIDKI* SE'],
 ['b1',0,'BAAHAR *AAM* KE PED HAIN'],['b1',.36,'KIS JAGAH, KHIDKI MEIN'],['b1',.68,'*SABSE ZYADA* AAM?'],
 ['b2',0,'ABHI *5 PED* DIKH RAHE'],['b2',.5,'GINO...'],['b2',.7,`KUL *${SUM[0]} AAM*`],
 ['c1',0,'TRAIN *1 PED* AAGE BADHI'],['c1',.5,'PHIR SE *PAANCHON* GINOGE?'],
 ['c2',0,'*NAHI!*'],['c2',.32,'*4 PED* TOH WAHI HAIN'],
 ['c3',0,'JO PED *GAYA*'],['c3',.48,`USKE *${A[0]} GHATAO*`],
 ['c4',0,'JO *NAYA* AAYA'],['c4',.36,`USKE *${A[K]} JODO*`],['c4',.76,`*${SUM[1]}!*`],
 ['d1',0,'BAS YAHI KARTE JAO'],['d1',.5,'EK *GAYA*'],['d1',.77,'EK *AAYA*'],
 ['d2',0,'SABSE ZYADA?'],['d2',.42,`YAHAN! *${SUM[BEST]} AAM*`],
 ['e1',0,'ISE KEHTE HAIN'],['e1',.45,'*SLIDING WINDOW*'],
 ['e2',0,'KHIDKI *KHISKAO*'],['e2',.42,'SAB *DOBARA* MAT GINO'],
 ['f1',0,'AB *1 LAKH* PED'],['f1',.45,'KHIDKI MEIN *1000*'],
 ['f2',0,'HAR BAAR *SAB* GINO'],['f2',.48,'TOH KAREEB *10 CRORE*'],
 ['f3',0,'*KHISKAO*'],['f3',.35,'TOH *2 LAKH SE BHI KAM!*'],
 ['g1',0,'TOH BATAO...'],['g1',.22,'SAAL KE *365 DIN*'],['g1',.62,'KHIDKI *7 DIN* KI'],
 ['g2',0,'PEHLE 7 DIN SE'],['g2',.3,'AAKHRI 7 DIN TAK'],['g2',.6,'*KITNI BAAR* KHISKEGI?'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.11);};
const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number)=>{c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),r);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;c.fillStyle=bg;c.fillRect(-w/2,-size*.66,w,size*1.32);text(c,s,0,0,size,ink);c.restore();};

// ---------- mango tree, foot at (x,y); s=1 is 190 wide. lift = mangoes jump
const SPOT=[[0,-8],[-46,-52],[46,-46],[-50,30],[50,36],[2,-78],[0,58],[-62,-10],[62,-4]];
function tree(c:Cx,x:number,y:number,s:number,n:number,leaf:string,lift=0){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle=COL.ink;c.beginPath();c.moveTo(-15,-120);c.lineTo(15,-120);c.lineTo(22,4);c.lineTo(-22,4);c.fill();
  c.translate(0,-205);c.fillStyle=leaf;
  for(const [u,v,r] of [[0,-62,58],[-44,-34,50],[44,-34,50],[-46,30,48],[46,30,48],[0,50,54],[0,0,64]]){c.beginPath();c.arc(u,v,r,0,7);c.fill();}
  for(let i=0;i<n;i++){const [u,v]=SPOT[i];c.save();c.translate(u,v-lift*16);c.rotate(.5);c.scale(1+lift*.25,1+lift*.25);
    c.fillStyle=COL.yellow;c.beginPath();c.ellipse(0,0,14,19,0,0,7);c.fill();c.strokeStyle=COL.cream;c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(0,-18);c.lineTo(3,-26);c.stroke();c.restore();}
  c.restore();
}
const mango=(i:number)=>i>=0&&i<A.length?A[i]:1+Math.floor(rnd(i,4)*8);
// ---------- what is outside: sky, sun, hills (parallax), ground
function outside(c:Cx,x:number,y:number,w:number,h:number,off:number,g:number){
  c.fillStyle=COL.cream;c.fillRect(x,y,w,h);
  c.fillStyle=COL.coral;c.beginPath();c.arc(x+w*.7,y+h*.3,h*.15,0,7);c.fill();
  c.fillStyle=COL.yellow;c.beginPath();c.moveTo(x,y+h);
  for(let i=0;i<=60;i++){const u=x+w*i/60;c.lineTo(u,y+h-g-h*.17-Math.sin(u*.0065+off*.22)*h*.07-Math.sin(u*.013+off*.44)*h*.03);}
  c.lineTo(x+w,y+h);c.fill();
  c.fillStyle=COL.ink;c.fillRect(x,y+h-g,w,g);
}
// ---------- one lakh trees, one dot each: 250 across, 400 down
const DW=250,DH=400,DX=3.92,DY=3.05,D0=[-490,-745];
let dots:HTMLCanvasElement|null=null;
const lakh=()=>{if(!dots){dots=document.createElement('canvas');dots.width=DW*DX*2;dots.height=DH*DY*2;const d=dots.getContext('2d')!;d.scale(2,2);d.fillStyle=COL.cream;d.fillRect(0,0,DW*DX,DH*DY);d.fillStyle=COL.blue;for(let r=0;r<DH;r++)for(let k=0;k<DW;k++)d.fillRect(k*DX+.6,r*DY+.5,2.5,2);}return dots;};
const SIDE=Math.sqrt(1080*1920*SLIDE/BRUTE);    // yellow square: to scale against the whole screen

export default makeScene2D(function*(view){
  const time=createSignal(0);
  view.fill(COL.coral);
  const tB=cue.b1[0]-.2,tE=cue.e1[0]-.2,tF=cue.f1[0]-.2,tG=cue.g1[0]-.2;
  const t4=q('c2',.32),tM=q('c3',.55),tP=q('c4',.42),t25=q('c4',.76);
  const MV=.38;
  const off=(t:number)=>{ // tree index at the left edge of the window
    if(t<tB+.9)return -(1-eo((t+.0)/(tB+.9)))*13;
    let o=0;for(let k=1;k<=9;k++)o+=k===1?io((t-S[1])/.8):io((t-S[k])/MV);
    return lerp(o,BEST,io((t-cue.BACK)/.6));
  };
  const cur=(t:number)=>{let k=0;while(k<9&&t>=S[k+1]+(k===0?0:.3))k++;if(k===1&&t<t25)k=0;return t>=cue.BACK+.45?BEST:k;};

  function wall(c:Cx){ // coach inside: panels, rivets, luggage rack
    c.fillStyle=COL.coral;c.fillRect(-540,-960,1080,1920);
    c.strokeStyle=COL.ink;c.globalAlpha=.16;c.lineWidth=5;for(const y of [-800,-770,650]){c.beginPath();c.moveTo(-540,y);c.lineTo(540,y);c.stroke();}
    c.fillStyle=COL.ink;for(let i=0;i<14;i++){c.beginPath();c.arc(-520+i*80,-785,5,0,7);c.fill();}c.globalAlpha=1;
  }
  function frame(c:Cx,x:number,y:number,w:number,h:number){ // rounded window frame with a raised shutter
    c.save();rr(c,x,y,w,h,46);c.clip();c.fillStyle=COL.deep;c.fillRect(x,y,w,40);c.fillStyle=COL.ink;for(let i=1;i<4;i++)c.fillRect(x,y+i*11,w,4);c.restore();
    c.strokeStyle=COL.ink;c.lineWidth=26;rr(c,x-6,y-6,w+12,h+12,50);c.stroke();
    c.strokeStyle=COL.cream;c.lineWidth=8;rr(c,x-6,y-6,w+12,h+12,50);c.stroke();
  }

  view.add(<Draw fn={c=>{
    const t=time();
    if(t<tE+.35){ // ================= inside the coach
      wall(c);
      const p=io((t-tB)/.6),X=-480,W=960,Y=lerp(-290,-425,p),H=lerp(620,590,p),G=lerp(90,96,p),w=W/K,o=off(t);
      const z=t>tE?Math.pow(cl((t-tE)/.35),2):0; // push through the window
      c.save();if(z){c.translate(0,-120*z);c.scale(1+z*2.2,1+z*2.2);}
      c.save();rr(c,X,Y,W,H,46);c.clip();
      outside(c,X,Y,W,H,o,G);
      const gy=Y+H-G,b=cl((t-tB-.3)/.3);
      for(let i=Math.floor(o)-1;i<=o+K+1;i++){
        const x=X+(i-o+.5)*w,n=mango(i);
        let lift=0,leaf=COL.blue;
        if(i>=0&&i<K){const d=(t-CNT[i])/.4;if(d>0&&d<1)lift=Math.sin(d*Math.PI);}
        const ask=t>q('c1',.5)&&t<cue.c2[0];
        if(ask&&i>=1&&i<=K)lift=Math.max(0,Math.sin((t-q('c1',.5))*9-i*.9))*.6;
        if(i===K&&t>tP&&t<S[2]){const d=(t-tP)/.45;if(d<1)lift=Math.sin(d*Math.PI);}
        for(let k=2;k<=9;k++)if(i===k+K-1){const d=(t-S[k]-.2)/.35;if(d>0&&d<1)lift=Math.sin(d*Math.PI);}
        if(t>cue.BEST&&i>=BEST&&i<BEST+K)lift=Math.abs(Math.sin((t-cue.BEST)*6+i*.5))*.7;
        tree(c,x,gy,lerp(1.08,1,p),n,leaf,lift);
        if(b>0){c.globalAlpha=b;text(c,''+n,x,gy+G*.4,68,lift>.05||(i<K&&t>CNT[Math.max(0,i)]&&t<S[1]+.2)?COL.yellow:COL.cream);c.globalAlpha=1;}
      }
      // four trees that did not change
      if(t>t4&&t<S[2]-.1){const e=eo((t-t4)/.35);c.strokeStyle=COL.yellow;c.lineWidth=14;rr(c,X+16,Y+62,(W-w-24)*e,H-70,26);c.stroke();
        if(t<tP)chip(c,'WAHI 4 PED',X+2*w,Y+104,70,COL.yellow,COL.ink,back((t-t4-.15)/.3));}
      c.restore();
      frame(c,X,Y,W,H);
      // passengers, only in the opening
      const pp=io((t-CNT[4]+.35)/.45);if(pp<1){const d=pp*900,b1=(k:number)=>Math.abs(Math.sin(t*6+k))*-10;
        c.fillStyle=COL.ink;rr(c,-520,420+d,1040,900,50);c.fill();
        person(c,-250,360+d+b1(0),300,COL.yellow,-.03);person(c,250,360+d+b1(1.3),300,COL.cream,.03);
        c.fillStyle=COL.deep;rr(c,-520,462+d,1040,900,50);c.fill();}
      // total on top
      if(t>q('b2',.02)&&t<tE){
        const k=cur(t);let run=0;CNT.forEach((x,i)=>{if(t>=x)run+=A[i];});
        const v=t<S[1]?run:SUM[k];
        const eq=t>cue.c3[0]-.05&&t<S[2]-.15; // the sum written out once
        c.fillStyle=COL.ink;const zz=back((t-q('b2',.02))/.3);
        c.save();c.translate(0,-590);c.scale(zz,zz);rr(c,-490,-125,980,250,34);c.fill();
        if(eq){
          text(c,''+SUM[0],-385,0,150,COL.cream);
          const m=back((t-tM)/.25),a=back((t-tP)/.25),r=back((t-t25)/.25);
          chip(c,'−'+A[0],-175,0,120,COL.coral,COL.cream,t>tM?m:0,-.05);
          chip(c,'+'+A[K],45,0,120,COL.yellow,COL.ink,t>tP?a:0,.05);
          if(t>t25){text(c,'=',205,0,120,COL.cream);c.save();c.translate(355,0);c.scale(r,r);text(c,''+SUM[1],0,0,190,COL.yellow);c.restore();}
        }else{
          const hot=t>cue.BEST;
          text(c,v+' AAM',0,0,hot?200+10*Math.sin((t-cue.BEST)*8):190,hot?COL.yellow:COL.cream);
        }
        c.restore();
        // small tags on the window corners for every later slide
        for(let j=2;j<=9;j++){const e=j<9?S[j+1]:cue.BACK;if(t>S[j]&&t<e){
          chip(c,'−'+A[j-1],-400,Y+16,104,COL.ink,COL.cream,back((t-S[j]-.02)/.16),-.08);
          if(t>S[j]+.2)chip(c,'+'+A[j+K-1],400,Y+16,104,COL.yellow,COL.ink,back((t-S[j]-.2)/.16),.08);}}
      }
      // record: one bar per window position
      if(t>CNT[4]&&t<tE){
        const base=468,pt=96,top=Math.max(...SUM);let best=0;const shown=SUM.map((_,j)=>t>(j===0?CNT[4]+.2:j===1?t25:S[j]+.3));
        SUM.forEach((s,j)=>{if(shown[j]&&s>SUM[best])best=j;});
        SUM.forEach((s,j)=>{const x=(j-4.5)*pt;c.globalAlpha=.25;c.fillStyle=COL.ink;c.fillRect(x-38,base-8,76,8);c.globalAlpha=1;if(!shown[j])return;
          const h=(20+(s-15)/(top-15)*165)*eo((t-(j===0?CNT[4]+.2:j===1?t25:S[j]+.3))/.25),on=j===best;
          c.fillStyle=on?COL.yellow:COL.ink;c.fillRect(x-38,base-h,76,h);
          text(c,''+s,x,base-h-30,on?62:50,COL.ink);});
      }
      c.restore();
    }
    if(t>=tE+.3&&t<tF+.3){ // ================= outside: station board, then the window slides over the row of trees
      const u=t-tE-.3,s=io(u/(cue.STOP-tE-.3)),o=-6*(1-s);
      c.save();c.translate(0,0);
      outside(c,-540,-960,1080,1920,o,620);
      for(let i=-4;i<4;i++)tree(c,-430+i*430+(1-s)*1100+215,342,2.3,mango(i+30),COL.blue);
      const bx=(1-s)*1500;c.save();c.translate(bx,0);
      c.fillStyle=COL.ink;c.fillRect(-370,-300,44,650);c.fillRect(326,-300,44,650);
      rr(c,-480,-745,960,520,20);c.fillStyle=COL.ink;c.fill();rr(c,-464,-729,928,488,12);c.fillStyle=COL.yellow;c.fill();
      text(c,'SLIDING',0,-608,214,COL.ink);text(c,'WINDOW',0,-372,214,COL.ink);
      c.restore();
      // row of trees, window over it
      const r=eo((t-cue.e2[0]+.15)/.35);
      if(r>0){const wy=lerp(1200,60,r),pw=70;
        rr(c,-505,wy-160,1010,400,34);c.fillStyle=COL.coral;c.fill();c.strokeStyle=COL.ink;c.lineWidth=12;c.stroke();
        const span=(tF-cue.e2[0]-.3)/9,f=cl((t-cue.e2[0]-.2)/(span*9))*9,sl=Math.min(9,Math.floor(f)+io((f%1)/.6));
        const xs=(i:number)=>(i-6.5)*pw;
        c.fillStyle=COL.cream;rr(c,xs(sl)-pw/2,wy-125,pw*K,330,18);c.fill();
        A.forEach((n,i)=>{const inn=i>=sl-.5&&i<sl+K-.5;tree(c,xs(i),wy+100,.36,n,inn?COL.blue:COL.ink);text(c,''+n,xs(i),wy+152,52,inn?COL.ink:COL.cream);});
        c.strokeStyle=COL.yellow;c.lineWidth=14;rr(c,xs(sl)-pw/2,wy-125,pw*K,330,18);c.stroke();
      }
      c.restore();
    }
    if(t>=tF&&t<tG+.3){ // ================= one lakh trees, then the work drawn to scale
      const p=eo((t-tF)/.3);c.save();c.translate(0,(1-p)*1920);
      c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,1920);
      c.drawImage(lakh(),D0[0],D0[1],DW*DX,DH*DY);
      const tw=q('f1',.55);
      if(t>tw){const y=lerp(0,DH-4,cl((t-tw)/(cue.f2[0]+.3-tw)));c.fillStyle=COL.ink;c.fillRect(D0[0]-14,D0[1]+Math.floor(y)*DY-10,DW*DX+28,4*DY+20);c.fillStyle=COL.yellow;c.fillRect(D0[0]-8,D0[1]+Math.floor(y)*DY-4,DW*DX+16,4*DY+8);}
      const fl=io((t-cue.f2[0])/(q('f2',.85)-cue.f2[0]));
      if(fl>0){const h=1920*fl;c.fillStyle=COL.coral;c.fillRect(-540,960-h,1080,h);
        if(fl>.35){const zz=back((t-q('f2',.35))/.3);c.save();c.translate(0,-560);c.scale(Math.max(0,zz),Math.max(0,zz));
          text(c,'HAR BAAR SAB GINO',0,-145,86,COL.ink);text(c,(BRUTE*Math.min(1,fl)/1e7).toFixed(1)+' CRORE',0,20,220,COL.cream);c.restore();}
      }
      const ts=q('f3',.05);
      if(t>ts){const zz=back((t-ts)/.35),cy=-150,rg=((t-ts)%.9)/.9;
        c.strokeStyle=COL.ink;c.lineWidth=8;c.globalAlpha=1-rg;rr(c,-SIDE/2-rg*150,cy-SIDE/2-rg*150,SIDE+rg*300,SIDE+rg*300,14+rg*30);c.stroke();c.globalAlpha=1;
        c.fillStyle=COL.yellow;c.fillRect(-SIDE/2*zz,cy-SIDE/2*zz,SIDE*zz,SIDE*zz);
        const l=eo((t-q('f3',.3))/.2);c.strokeStyle=COL.ink;c.lineWidth=8;c.beginPath();c.moveTo(0,cy+SIDE/2+14);c.lineTo(0,cy+SIDE/2+14+90*l);c.stroke();
        const z2=t>q('f3',.35)?back((t-q('f3',.35))/.3):0;
        chip(c,(SLIDE/1e5).toFixed(2)+' LAKH',0,110,190,COL.yellow,COL.ink,z2,-.03);chip(c,'KHISKAKAR',0,300,96,COL.ink,COL.cream,z2,.02);
      }
      c.restore();
    }
    if(t>=tG){ // ================= question: days pass by the window
      const p=eo((t-tG)/.3);c.save();c.translate(0,(1-p)*1920);
      wall(c);
      const X=-480,W=960,Y=-250,H=400,w=W/7;
      const go=t-q('g2',.12);let o=0;
      if(go>0){const f=go/.62;o=Math.floor(f)+io((f%1)/.55);}
      c.save();rr(c,X,Y,W,H,46);c.clip();outside(c,X,Y,W,H,o,70);
      for(let i=Math.max(0,Math.floor(o)-1);i<=o+8;i++){const x=X+(i-o+.5)*w;
        rr(c,x-60,Y+85,120,228,14);c.fillStyle=COL.blue;c.fill();rr(c,x-60,Y+85,120,70,14);c.fillStyle=COL.ink;c.fill();
        text(c,'DIN',x,Y+119,50,COL.cream);text(c,''+(i+1),x,Y+232,96,COL.yellow);}
      c.restore();frame(c,X,Y,W,H);
      c.restore();
    }
  }}/>);

  const h1=createRef<Rect>(),h2=createRef<Rect>(),g1=createRef<Rect>(),g2=createRef<Rect>(),g3=createRef<Rect>(),g4=createRef<Rect>(),f1=createRef<Rect>(),f2=createRef<Rect>();
  view.add(slab('10 CRORE GINTI',-625,164,COL.ink,COL.cream,-3,h1));
  view.add(slab('2 LAKH SE BHI KAM',-410,128,COL.yellow,COL.ink,2,h2));
  view.add(slab('1 LAKH PED',-420,200,COL.yellow,COL.ink,-3,f1));
  view.add(slab('KHIDKI = 1000',-170,150,COL.coral,COL.cream,2,f2));
  view.add(slab('365 DIN',-635,190,COL.yellow,COL.ink,-3,g1));
  view.add(slab('7 DIN KI KHIDKI',-405,136,COL.ink,COL.cream,2,g2));
  view.add(slab('KITNI BAAR KHISKEGI?',265,106,COL.cream,COL.ink,-2,g3));
  view.add(slab('COMMENT KARO',415,84,COL.yellow,COL.ink,2,g4));
  const caps=captions(view,CAP,cue,END);
  h1().opacity(1);h2().opacity(1);h1().scale(1.04);h2().scale(1.04);
  yield* all(
    time(END,END,linear),caps(),
    all(h1().scale(1,.2),h2().scale(1,.25)),
    at(q('a1',.55),function*(){yield* h2().scale(1.12,.1);yield* h2().scale(1,.15);}),
    at(tB,function*(){yield* all(drop(h1),drop(h2));}),
    at(q('f1',.12),function*(){yield* slam(f1);}),
    at(q('f1',.62),function*(){yield* slam(f2);}),
    at(cue.f2[0],function*(){yield* all(drop(f1),drop(f2));}),
    at(q('g1',.25),function*(){yield* slam(g1);}),
    at(q('g1',.7),function*(){yield* slam(g2);}),
    at(q('g2',.62),function*(){yield* slam(g3);}),
    at(cue.g2[1]+.15,function*(){yield* slam(g4);yield* g4().scale(1.08,.2).to(1,.2).to(1.08,.2).to(1,.2);}),
  );
});
