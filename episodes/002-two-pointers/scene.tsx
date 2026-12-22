import {makeScene2D,Rect} from '@motion-canvas/2d';
import {all,createRef,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,person,cl,eo,back,lerp,rnd,at,slab,slam,drop,captions,Cap} from '../kit';
const cue=C as any,K:number[]=cue.K,V:number[]=cue.V,X:number[]=cue.X,Z:number[]=cue.Z,END=cue.end;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;
const BUDGET=500;
const P=[20,40,90,130,180,240,290,370,450];
const NAME=['PEN','BISCUIT','COPY','MUG','BALL','TIFFIN','CAP','CHAPPAL','BAG'];
// the real algorithm drives the picture
const RUN:{l:number,r:number,s:number,out:number}[]=[];
{let l=0,r=P.length-1;while(l<r){const s=P[l]+P[r];if(s===BUDGET){RUN.push({l,r,s,out:-1});break;}
  if(s<BUDGET){RUN.push({l,r,s,out:l});l++;}else{RUN.push({l,r,s,out:r});r--;}}}
const PAIRS=P.length*(P.length-1)/2;
const MIX=[5,2,7,0,8,3,1,6,4];                 // row of each item before sorting
const rowY=(i:number)=>424-i*95;
const CAP:Cap[]=[
 ['a2',0,'APP PE *1 LAKH* CHEEZEIN'],['a2',.45,'YAANI...'],
 ['a3',0,'SAHI JODI MILEGI'],['a3',.42,'*1 LAKH SE BHI KAM*'],['a3',.76,'CHECK MEIN'],
 ['b1',0,'PEHLE *SORT BY PRICE*'],['b1',.48,'SASTA *NEECHE*'],['b1',.72,'MEHNGA *UPAR*'],
 ['b2',0,'AB *DO LOG*'],['b2',.36,'EK SABSE *NEECHE*'],['b2',.68,'EK SABSE *UPAR*'],
 ['c1',0,'₹20 + ₹450'],['c1',.68,'*KAM* PADA!'],
 ['c2',0,'SOCHO...'],['c2',.17,'₹20 WALA'],['c2',.36,'*SABSE MEHNGE* KE SAATH'],['c2',.76,'BHI *KAM* HAI'],
 ['c3',0,'TOH *KISI KE SAATH*'],['c3',.42,'NAHI BANEGA'],['c3',.76,'*BAAHAR!*'],
 ['d1',0,'₹40?'],['d1',.36,'PHIR KAM'],['d1',.74,'*BAAHAR!*'],
 ['d2',0,'₹90?'],['d2',.26,'AB *ZYADA!*'],['d2',.52,'TOH *MEHNGA* WALA BAAHAR'],
 ['d3',0,'PHIR KAM'],['d3',.4,'*NEECHE* WALA BAAHAR'],
 ['e1',0,'₹130 + ₹370'],['e1',.66,'*POORE ₹500!*'],
 ['e2',0,`*${PAIRS} JODIYAN* THI`],['e2',.45,`LAGE SIRF *${RUN.length} CHECK*`],
 ['f1',0,'ISE KEHTE HAIN'],['f1',.45,'*TWO POINTERS*'],
 ['f2',0,'HAR CHECK PE'],['f2',.33,'*EK CHEEZ*'],['f2',.55,'HAMESHA KE LIYE *BAAHAR*'],
 ['g1',0,'TOH BATAO...'],['g1',.18,'*1000 CHEEZEIN* HON'],['g1',.5,'TOH ZYADA SE ZYADA'],['g1',.78,'*KITNE CHECK?*'],
];
const font=(c:Cx,s:number)=>{c.font=`${s}px Anton`;c.textBaseline='middle';};
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{font(c,size);c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.04);};
const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number)=>{c.beginPath();c.roundRect(x,y,Math.max(0,w),h,r);};

function icon(c:Cx,i:number,x:number,y:number,s:number,a:string,b:string){ // small line-up of shop things, s = height
  c.save();c.translate(x,y);c.scale(s/100,s/100);c.fillStyle=a;c.strokeStyle=a;c.lineWidth=11;c.lineCap='round';c.lineJoin='round';
  const R=(x:number,y:number,w:number,h:number,r:number,f=a)=>{c.fillStyle=f;rr(c,x,y,w,h,r);c.fill();};
  const O=(x:number,y:number,r:number,f=a)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill();};
  if(i===0){c.rotate(.7);R(-10,-48,20,70,5);c.fillStyle=b;c.beginPath();c.moveTo(-10,26);c.lineTo(10,26);c.lineTo(0,50);c.fill();}
  if(i===1){O(0,0,42);for(const [u,v] of [[-16,-14],[14,-16],[0,6],[-18,18],[20,14]])O(u,v,6,b);}
  if(i===2){R(-34,-44,68,88,6);R(-22,-44,8,88,0,b);R(-4,-24,28,9,3,b);R(-4,-6,28,9,3,b);}
  if(i===3){R(-38,-34,56,72,9);c.beginPath();c.arc(20,0,20,-1.4,1.4);c.stroke();R(-26,-14,32,10,4,b);}
  if(i===4){O(0,0,42);c.strokeStyle=b;c.lineWidth=7;c.beginPath();c.arc(-46,0,40,-.8,.8);c.stroke();c.beginPath();c.arc(46,0,40,2.34,3.94);c.stroke();}
  if(i===5){R(-32,-26,64,22,5);R(-32,0,64,20,5);R(-32,24,64,20,5);c.beginPath();c.arc(0,-24,24,Math.PI,0);c.stroke();}
  if(i===6){c.beginPath();c.arc(-8,12,34,Math.PI,0);c.fill();R(-42,12,92,14,7);O(-8,-24,6);}
  if(i===7){for(const d of [-22,22]){R(d-17,-44,34,88,17);c.strokeStyle=b;c.lineWidth=7;c.beginPath();c.moveTo(d-12,2);c.lineTo(d,-22);c.lineTo(d+12,2);c.stroke();}}
  if(i===8){R(-34,-26,68,72,14);c.beginPath();c.arc(0,-26,17,Math.PI,0);c.stroke();R(-22,8,44,24,5,b);}
  c.restore();
}
// voucher with side notches; yellow left showing = money not spent
function voucher(c:Cx,x:number,y:number,w:number,h:number,label:string,size:number){
  const n=h*.13;c.fillStyle=COL.yellow;c.strokeStyle=COL.ink;c.lineWidth=9;
  c.beginPath();c.moveTo(x-w/2,y-h/2);c.lineTo(x+w/2,y-h/2);c.lineTo(x+w/2,y-n);c.arc(x+w/2,y,n,-Math.PI/2,Math.PI/2,true);c.lineTo(x+w/2,y+h/2);
  c.lineTo(x-w/2,y+h/2);c.lineTo(x-w/2,y+n);c.arc(x-w/2,y,n,Math.PI/2,-Math.PI/2,true);c.closePath();c.fill();c.stroke();
  if(label)text(c,label,x,y,size,COL.ink);
}
const N=44,CY=-60,RAD=440;
const node=(i:number)=>[Math.cos(i/N*Math.PI*2-Math.PI/2)*RAD,CY+Math.sin(i/N*Math.PI*2-Math.PI/2)*RAD*.96];
const chords:[number,number,number][]=[];for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)chords.push([i,j,rnd(i*50+j)]);
chords.sort((a,b)=>a[2]-b[2]);

export default makeScene2D(function*(view){
  const time=createSignal(0);
  view.fill(COL.cream);
  const tA=cue.a2[0]-.1,tL=q('a3',.42),tB=cue.b1[0]-.2,tSort=q('b1',.42),tP1=q('b2',.36),tP2=q('b2',.68),tF=cue.f1[0]-.15,tG=cue.g1[0]-.15;
  const tM=V[4];
  // where the lower and upper person are (row index, moving in the .35 s before each check)
  const pos=(t:number,w:'l'|'r')=>{let v=RUN[0][w];for(let k=1;k<RUN.length;k++)v=lerp(v,RUN[k][w],eo((t-K[k]+.35)/.35));return v;};
  const price=(t:number,w:'l'|'r')=>{let v=P[RUN[0][w]];for(let k=1;k<RUN.length;k++)v=lerp(v,P[RUN[k][w]],eo((t-K[k])/.3));return v;};

  view.add(<Draw fn={c=>{
    const t=time();
    // ---------- voucher + web of pairs
    if(t<tB+.3){
      const p=eo((t-tA)/.4),out=eo((t-tB)/.3);
      c.save();c.globalAlpha=1-out;
      if(t>tA){
        const cut=eo((t-tL)/.5),n=Math.floor(chords.length*Math.pow(cl((t-tA)/(q('a2',.62)-tA)),2));
        const keep=Math.max(0,Math.floor(n*(1-cut)));
        c.save();c.translate(0,CY);c.rotate(t*.06);c.translate(0,-CY);
        c.strokeStyle=COL.blue;c.lineWidth=2.6;c.globalAlpha=(1-out)*.75;c.beginPath();
        for(let i=0;i<keep;i++){const a=node(chords[i][0]),b=node(chords[i][1]);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);}c.stroke();c.globalAlpha=1-out;
        for(let i=0;i<N;i++){const z=back((t-tA-i*.02)/.25);if(t-tA-i*.02<=0)continue;const a=node(i);c.fillStyle=i%2?COL.coral:COL.ink;c.beginPath();c.arc(a[0],a[1],Math.max(0,19*z),0,7);c.fill();}
        c.restore();
      }
      const wob=Math.sin(t*3)*.012*(1-p);
      c.save();c.translate(0,lerp(-495,-660,p));c.rotate(-.035*(1-p)+wob);voucher(c,0,0,lerp(900,520,p),lerp(430,170,p),'₹500',lerp(330,120,p));c.restore();
      if(p<1){const y=360+p*700,b=(k:number)=>Math.abs(Math.sin(t*5+k))*-16;
        person(c,-300,y+b(0),270,COL.blue);person(c,300,y+b(1.4),270,COL.coral);
        for(const [x,k] of [[-110,0],[110,1]]){rr(c,x-82,y-70+b(k*1.4),164,164,20);c.fillStyle=COL.ink;c.fill();text(c,'?',x,y+12+b(k*1.4),130,COL.yellow);}
      }
      c.restore();
    }
    // ---------- shop shelf, voucher bar, two people
    if(t>=tB&&t<tF+.25){
      const win=eo((t-tM)/.35),bye=eo((t-tF)/.25);
      c.save();c.translate(0,-bye*2000);
      if(win>0){c.fillStyle=COL.yellow;c.beginPath();c.arc(0,-640,2200*win,0,7);c.fill();}
      const inn=back((t-tB)/.4);
      // voucher bar
      const vw=900,vh=176,vy=lerp(-660-300*(1-cl(inn)),-560,win);
      const on=t>=K[0];
      c.save();c.translate(0,vy);c.scale(1+.06*Math.sin(cl((t-tM)/.3)*Math.PI),1);
      voucher(c,0,0,vw,vh,on?'':'₹500 VOUCHER',110);
      if(on){
        const a=price(t,'l')*eo((t-K[0])/.3),b=price(t,'r')*eo((t-q('c1',.32))/.3);
        const wa=a/BUDGET*vw,wb=b/BUDGET*vw,h=vh-9;
        c.fillStyle=COL.blue;c.fillRect(-vw/2,-h/2,wa,h);
        c.fillStyle=COL.coral;c.fillRect(vw/2-wb,-h/2,wb,h);
        const ov=wa+wb-vw;if(ov>1&&a>0){c.save();c.beginPath();c.rect(-vw/2+wa-ov,-h/2-14,ov,h+28);c.clip();c.fillStyle=COL.ink;c.fillRect(-500,-200,1000,400);
          c.strokeStyle=COL.yellow;c.lineWidth=9;for(let i=-60;i<60;i++){c.beginPath();c.moveTo(i*26,-140);c.lineTo(i*26+140,140);c.stroke();}c.restore();}
        const see=wa-Math.max(0,ov);if(wa>150)text(c,`₹${Math.round(a)}`,-vw/2+see/2+2,0,Math.min(92,see*.52),COL.cream);
        if(wb>150)text(c,`₹${Math.round(b)}`,vw/2-(wb-Math.max(0,ov))/2,0,92,COL.cream);
        c.strokeStyle=COL.ink;c.lineWidth=9;c.strokeRect(-vw/2,-h/2,vw,h);
      }
      c.restore();
      // sum line
      let k=-1;for(let i=0;i<K.length;i++)if(t>=K[i]-(i?.2:0))k=i;
      if(k<0){
        const z=t<tSort?back((t-q('b1',.08))/.25):1-eo((t-q('b2',0))/.2);
        const press=1-.12*Math.sin(cl((t-tSort+.15)/.3)*Math.PI);
        if(t>q('b1',.08)&&z>0){c.save();c.translate(0,-490);c.scale(z*press,z*press);rr(c,-275,-52,550,104,52);c.fillStyle=t>tSort-.05?COL.blue:COL.ink;c.fill();text(c,'SORT BY PRICE',0,0,66,COL.cream);c.restore();}
      }else if(t<tM){
        const s=RUN[k],d=s.s-BUDGET,ver=t>=V[k];
        const both=k>0||t>=q('c1',.32);
        const eq=both?`${P[s.l]} + ${P[s.r]} = ${s.s}`:`${P[s.l]} + ...`;
        if(!ver||!d)text(c,eq,0,-492,92,COL.ink);
        else{text(c,eq,-478,-492,80,COL.ink,'left');const z=back((t-V[k])/.2);const lab=d<0?`₹${-d} KAM`:`₹${d} ZYADA`;font(c,72);const w=c.measureText(lab).width+48;
          c.save();c.translate(478-w/2,-490);c.rotate(-.04);c.scale(z,z);rr(c,-w/2,-50,w,100,10);c.fillStyle=COL.ink;c.fill();text(c,lab,0,0,72,COL.yellow);c.restore();}
      }
      // rows
      for(let i=0;i<P.length;i++){
        const m=eo((t-tSort-i*.035)/.45);let y=lerp(rowY(MIX[i]),rowY(i),m),x=0,rot=0,al=1,sc=back((t-tB-.1-MIX[i]*.04)/.3);
        const kk=RUN.findIndex(s=>s.out===i);let dead=0;
        if(kk>=0){dead=cl((t-X[kk])/.55);const dir=RUN[kk].l===i?1:-1;x=dir*1300*dead*dead;rot=dir*.5*dead;y+=-60*Math.sin(dead*Math.PI);if(dead>=1)continue;}
        const last=RUN[RUN.length-1];
        const L=t>=tP1&&Math.round(pos(t,'l'))===i&&Math.abs(pos(t,'l')-i)<.3,R=t>=tP2&&Math.round(pos(t,'r'))===i&&Math.abs(pos(t,'r')-i)<.3;
        let h=84,w=560;
        if(win>0){const g=i===last.l||i===last.r;if(!g){al=1-win;}else{const u=back((t-tM)/.45);x=lerp(0,i===last.l?-228:228,u);y=lerp(y,-130,u);w=lerp(560,420,u);h=lerp(84,480,u);}}
        if(win>0)sc*=1-eo((t-cue.e2[0]+.1)/.25);
        if(al<=0||sc<=0)continue;
        c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(rot);c.scale(sc,sc);
        const pulse=(L||R)&&win===0?1+.025*Math.sin(t*9):1;c.scale(pulse,pulse);
        rr(c,-w/2,-h/2,w,h,14);c.fillStyle=L?COL.blue:R?COL.coral:COL.ink;c.fill();
        const bg=L?COL.blue:R?COL.coral:COL.ink;
        if(h>300){icon(c,i,0,-100,190,COL.cream,bg);text(c,NAME[i],0,62,82,COL.cream);text(c,`₹${P[i]}`,0,165,112,COL.cream);}
        else if(h<100){icon(c,i,-225,0,60,COL.cream,bg);text(c,NAME[i],-165,0,56,COL.cream,'left');
          // PEN tried with every other row, dearest first: all of them fall short
          const tt=i===8?q('c2',.36):lerp(cue.c3[0]-.15,q('c3',.62),(7-i)/6),u=i>0&&t<X[0]+.25?back((t-tt)/.22):0;
          if(t>tt&&u>0){c.save();c.translate(w/2-22,0);c.scale(1,u);text(c,`= ₹${P[0]+P[i]}`,-52,0,58,COL.cream,'right');c.strokeStyle=R?COL.ink:COL.coral;c.lineWidth=11;c.beginPath();c.moveTo(-34,-17);c.lineTo(0,17);c.moveTo(0,-17);c.lineTo(-34,17);c.stroke();c.restore();}
          else text(c,`₹${P[i]}`,w/2-26,0,66,L||R?COL.cream:COL.yellow,'right');}
        c.restore();
      }
      // people climb on side poles
      const pole=(x:number)=>{c.strokeStyle=COL.ink;c.globalAlpha=.18*(1-win);c.lineWidth=10;c.lineCap='round';c.beginPath();c.moveTo(x,rowY(0)+40);c.lineTo(x,rowY(8)-40);c.stroke();c.globalAlpha=1;};
      if(t>tP1-.2){pole(-392);pole(392);}
      const hop=(w:'l'|'r')=>{for(let k=1;k<RUN.length;k++){const u=(t-K[k]+.35)/.35;if(u>0&&u<1&&RUN[k][w]!==RUN[k-1][w])return Math.sin(u*Math.PI)*46;}return 0;};
      const bob=(k:number)=>-Math.abs(Math.sin(t*5+k))*7;
      const who=(w:'l'|'r',t0:number,sg:number,col:string)=>{const z=back((t-t0)/.3);if(t<t0)return;
        const x=lerp(sg*(392+hop(w)),sg*228,win),y=lerp(rowY(pos(t,w))-6+bob(sg),330+bob(sg)*3,win),s=lerp(128,250,win);
        if(win<.3){c.fillStyle=col;c.beginPath();const d=-sg;c.moveTo(x+d*98,y);c.lineTo(x+d*62,y-24);c.lineTo(x+d*62,y+24);c.fill();}
        person(c,x,y,s*z,col);};
      who('l',tP1,-1,COL.blue);who('r',tP2,1,COL.coral);
      // confetti
      if(t>tM)for(let i=0;i<70;i++){const u=(t-tM)*(.55+rnd(i,2)*.5);const x=(rnd(i)-.5)*1080,y=-1000+u*900+rnd(i,4)*-500;const yy=((y+1000)%1900+1900)%1900-1000;if(y<-1000)continue;c.save();c.translate(x+Math.sin(t*3+i)*20,yy);c.rotate(t*4+i);c.globalAlpha=.85;c.fillStyle=[COL.blue,COL.coral,COL.cream][i%3];if(Math.abs(x)>455||yy>470)c.fillRect(-13,-8,26,16);c.restore();}
      c.restore();
    }
    // ---------- zoomed-out tower: one row leaves per check
    if(t>=tF){
      const inn=eo((t-tF)/.4),g=t>=tG,n=40,H=18.6,y0=432;
      let k=0;while(k<Z.length&&t>=Z[k])k++;
      if(!g){
        c.save();c.translate(0,(1-inn)*1600);
        // deterministic low/high order, ends on one row
        let lo=0,hi=n-1;const gone:Record<number,[number,number]>={};
        for(let j=0;j<k;j++){if(rnd(j,9)<.5){gone[lo]=[Z[j],1];lo++;}else{gone[hi]=[Z[j],-1];hi--;}}
        for(let i=0;i<n;i++){const y=y0-i*H,w=170+i*9.5;let x=0,a=1;if(gone[i]){const u=cl((t-gone[i][0])/.3);if(u>=1)continue;x=gone[i][1]*900*u;a=1-u;}
          c.globalAlpha=a;c.fillStyle=i===lo?COL.blue:i===hi?COL.coral:COL.ink;c.fillRect(x-w/2,y-6.5,w,13);}
        c.globalAlpha=1;const yb=(i:number)=>y0-i*H;
        person(c,-375,yb(lo)-22-Math.abs(Math.sin(t*9))*8,150,COL.blue);person(c,375,yb(hi)-Math.abs(Math.sin(t*9+1))*8+(hi-lo<4?-22:0),150,COL.coral);
        c.restore();
      }else{
        const z=eo((t-tG)/.4);c.fillStyle=COL.blue;c.fillRect(-540,960-1920*z,1080,1920);
        for(let i=0;i<90;i++){const u=((i/90+t*.03)%1),y=-960+u*1920,w=120+Math.abs(Math.sin(i*.7))*150;c.globalAlpha=z;c.fillStyle=COL.deep;c.fillRect(-540,y,w,11);c.fillRect(540-w,y,w,11);}
        c.globalAlpha=1;const b=(k:number)=>-Math.abs(Math.sin(t*5+k))*16;
        person(c,-330,345+b(0),250*back((t-tG-.2)/.35),COL.yellow);person(c,330,345+b(1.3),250*back((t-tG-.35)/.35),COL.coral);
        if(t>tG+.2)text(c,'?',0,350+b(.6),230,COL.cream);
      }
    }
  }}/>);

  const R=()=>createRef<Rect>();
  const h1=R(),h2=R(),w1=R(),w2=R(),l1=R(),l2=R(),m1=R(),m2=R(),f1=R(),f2=R(),g1=R(),g2=R(),g3=R();
  view.add(slab('SIRF 2 CHEEZEIN',-150,128,COL.ink,COL.cream,2,h1));
  view.add(slab('₹0 BACHNA CHAHIYE',60,112,COL.coral,COL.cream,-2,h2));
  view.add(slab('500 CRORE',-160,208,COL.coral,COL.cream,-4,w1));
  view.add(slab('JODIYAN',85,165,COL.ink,COL.yellow,2,w2));
  view.add(slab('1 LAKH',-170,250,COL.blue,COL.cream,-3,l1));
  view.add(slab('SE BHI KAM CHECK',90,122,COL.ink,COL.yellow,2,l2));
  view.add(slab(`${PAIRS} JODIYAN`,-270,165,COL.ink,COL.cream,-2,m1));
  view.add(slab(`SIRF ${RUN.length} CHECK`,0,180,COL.blue,COL.cream,2,m2));
  view.add(slab('TWO',-668,155,COL.blue,COL.cream,-3,f1));
  view.add(slab('POINTERS',-446,155,COL.coral,COL.cream,2,f2));
  view.add(slab('1000 CHEEZEIN',-590,152,COL.yellow,COL.ink,-3,g1));
  view.add(slab('MAX ? CHECK',-340,164,COL.coral,COL.cream,3,g2));
  view.add(slab('COMMENT KARO',-75,130,COL.cream,COL.ink,-2,g3));
  const caps=captions(view,CAP,cue,END);
  h1().opacity(1);h2().opacity(1);
  yield* all(
    time(END,END,linear),caps(),
    at(q('a1',.42),function*(){yield* h1().scale(1.12,.09).to(1,.14);}),
    at(q('a1',.72),function*(){yield* h2().scale(1.1,.09).to(1,.14);}),
    at(tA,function*(){yield* all(drop(h1),drop(h2));}),
    at(q('a2',.62),function*(){yield* slam(w1);}),
    at(q('a2',.82),function*(){yield* slam(w2);}),
    at(tL-.15,function*(){yield* all(drop(w1,.14),drop(w2,.14));}),
    at(tL,function*(){yield* slam(l1);}),
    at(q('a3',.62),function*(){yield* slam(l2);}),
    at(tB,function*(){yield* all(drop(l1),drop(l2));}),
    at(q('e2',.05),function*(){yield* slam(m1);}),
    at(q('e2',.68),function*(){yield* slam(m2);}),
    at(tF-.05,function*(){yield* all(drop(m1,.12),drop(m2,.12));}),
    at(q('f1',.45),function*(){yield* slam(f1);}),
    at(q('f1',.7),function*(){yield* slam(f2);}),
    at(tG,function*(){yield* all(drop(f1,.12),drop(f2,.12));}),
    at(q('g1',.2),function*(){yield* slam(g1);}),
    at(q('g1',.72),function*(){yield* slam(g2);}),
    at(cue.g1[1]+.12,function*(){yield* slam(g3);yield* g3().scale(1.08,.2).to(1,.2).to(1.08,.2).to(1,.2);}),
  );
});
