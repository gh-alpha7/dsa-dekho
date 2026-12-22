import {makeScene2D,Rect} from '@motion-canvas/2d';
import {all,createRef,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,person,cl,eo,back,lerp,rnd,at,slab,slam,drop,captions,Cap} from '../kit';
const cue=C as any,END=cue.end,PUT:number[]=cue.PUT;
type Run={TAKE:number[],DONE:number[],IN:number[]};const S:Run=cue.S,Q:Run=cue.Q;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;
const io=(x:number)=>easeInOutCubic(cl(x));
const CAP:Cap[]=[
 ['a1',0,'*SABSE PEHLA* FORM TUMNE DIYA'],
 ['a2',0,'SHAAM TAK *70 LOGON* KA'],['a2',.42,'KAAM HO GAYA'],['a2',.74,'*TUMHARA NAHI!*'],
 ['a3',0,'NA RISHWAT'],['a3',.28,'NA JAAN-PEHCHAAN'],['a3',.62,'TOH *GADBAD KAHAN* HUI?'],
 ['b1',0,'SUBAH *10 BAJE*'],['b1',.33,'TUMHARE FORM KE UPAR'],['b1',.68,'*9 AUR* AA CHUKE HAIN'],
 ['b2',0,'BHAIYA NE *SABSE UPAR* WALA UTHAYA'],['b2',.56,'*6 MINUTE* MEIN KAAM HO GAYA'],
 ['b3',0,'PAR UTNI DER MEIN'],['b3',.42,'EK *NAYA FORM* UPAR AA GAYA'],
 ['c1',0,'AGLA KAUN?'],['c1',.38,'WAHI, JO *ABHI ABHI* AAYA!'],
 ['c2',0,'AUR AISE HI, *POORA DIN...*'],
 ['c3',0,'SHAAM KE *5 BAJE*'],['c3',.45,'TUM AB BHI *SABSE NEECHE*'],
 ['d1',0,'YAHI HAI *STACK*'],['d1',.36,'JO *AAKHIR* MEIN AAYA'],['d1',.7,'USKA KAAM *PEHLE*'],
 ['d2',0,'AB BAS *EK CHEEZ* BADLO'],['d2',.45,'UPAR SE NAHI'],['d2',.7,'*NEECHE SE* UTHAO'],
 ['d3',0,'PEHLA NUMBER, *TUMHARA!*'],['d3',.5,'*6 MINUTE* MEIN KAAM KHATAM'],
 ['d4',0,'YE HAI *QUEUE*'],['d4',.36,'JO *PEHLE* AAYA'],['d4',.7,'WO *PEHLE*'],
 ['d5',0,'KAAM UTNA HI, *70 FORM*'],['d5',.48,'PAR AB KOI, *POORA DIN* NAHI ATKA'],
 ['g1',0,'TOH BATAO...'],['g1',.16,'*1 SE 99* NUMBER KE FORM'],['g1',.48,'*ISI ORDER* MEIN RAKHE'],['g1',.74,'NAYA KOI NAHI AAYEGA'],
 ['g2',0,'*KIS NUMBER* KA FORM'],['g2',.28,'STACK AUR QUEUE *DONO* MEIN'],['g2',.6,'*EK HI BAARI* PE NIKLEGA?'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.11);};
const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number)=>{c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),r);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;c.fillStyle=bg;c.fillRect(-w/2,-size*.66,w,size*1.32);text(c,s,0,0,size,ink);c.restore();};
const strike=(c:Cx,x:number,y:number,w:number,p:number)=>{if(p<=0)return;for(const [l,k] of [[22,COL.ink],[13,COL.coral]] as [number,string][]){c.strokeStyle=k;c.lineWidth=l;c.lineCap='round';c.beginPath();c.moveTo(x-w/2,y+26);c.lineTo(x-w/2+w*eo(p),y+26-52*eo(p));c.stroke();}};
const arrow=(c:Cx,x:number,y:number,a:number,s:number,col:string)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.beginPath();c.moveTo(-90,-24);c.lineTo(10,-24);c.lineTo(10,-62);c.lineTo(95,0);c.lineTo(10,62);c.lineTo(10,24);c.lineTo(-90,24);c.closePath();c.lineJoin='round';c.strokeStyle=COL.ink;c.lineWidth=16;c.stroke();c.fillStyle=col;c.fill();c.restore();};

// ---------- one form lying in the pile, seen from the front edge. mood: 1 happy .. -1 sad
const FW=600,FH=62,PX=-150,DESK=440;
const ly=(h:number)=>DESK-FH/2-3-h*68;
const TAB=[COL.coral,COL.blue,COL.ink];
function form(c:Cx,n:number,x:number,y:number,z=1,rot=0,mood=.6,web=0){
  const me=n===1;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);
  c.fillStyle=COL.ink;rr(c,-FW/2-5,-FH/2-5,FW+10,FH+10,14);c.fill();
  c.fillStyle=me?COL.yellow:COL.cream;rr(c,-FW/2,-FH/2,FW,FH,10);c.fill();
  c.fillStyle=me?COL.ink:TAB[n%3];rr(c,-FW/2,-FH/2,118,FH,[10,0,0,10]);c.fill();
  text(c,''+n,-FW/2+59,0,52,me?COL.yellow:COL.cream);
  const fx=-FW/2+165;c.fillStyle=me?COL.coral:COL.ink;c.beginPath();c.arc(fx,0,27,0,7);c.fill();
  c.fillStyle=c.strokeStyle=COL.cream;c.lineWidth=4.5;c.lineCap='round';
  c.beginPath();c.arc(fx-9,-6,3.6,0,7);c.arc(fx+9,-6,3.6,0,7);c.fill();
  c.beginPath();c.moveTo(fx-11,8+(mood<0?4:0));c.quadraticCurveTo(fx,8+mood*12,fx+11,8+(mood<0?4:0));c.stroke();
  if(me)text(c,'TUM',30,0,58,COL.ink);
  else{c.fillStyle=COL.ink;c.globalAlpha*=.28;const w=150+rnd(n)*110;c.fillRect(-85,-13,w,9);c.fillRect(-85,6,w*.65,9);}
  if(web>0){c.globalAlpha=web;c.strokeStyle=COL.ink;c.lineWidth=3;const X=FW/2,Y=-FH/2;
    for(const a of [1.65,2.1,2.6,3.05]){c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(a)*62/Math.max(.55,Math.abs(Math.cos(a))+.2),Y+Math.min(58,Math.sin(a)*75));c.stroke();}
    for(const r of [24,44]){c.beginPath();c.arc(X,Y,r,1.6,3.1);c.stroke();}}
  c.restore();
}
const HOLD=[335,60,.46],BOX=[215,-590,.12];
// path of a form that leaves: to the clerk, stamp, up to the count
function leave(t:number,a:number,b:number,y0:number,low:boolean):[number,number,number,number]|null{
  if(t<a||t>b+.42)return null;
  if(b-a<.25){const p=io((t-a)/.3);if(p>=1)return null;return [lerp(PX,BOX[0],p),lerp(y0,BOX[1],p)-(low?0:Math.sin(p*3.14)*40),lerp(1,.12,p),p*.4];}
  const d=Math.min(.45,(b-a)*.6),p=io((t-a)/d);
  if(t<b+.14)return [lerp(PX,HOLD[0],p)+(low?Math.sin(p*3.14)*90:0),lerp(y0,HOLD[1],p)-(low?0:Math.sin(p*3.14)*90),lerp(1,HOLD[2],p),0];
  const u=io((t-b-.14)/.26);return u>=1?null:[lerp(HOLD[0],BOX[0],u),lerp(HOLD[1],BOX[1],u),lerp(HOLD[2],BOX[2],u),u*.5];
}
const count=(R:Run,t:number)=>R.DONE.filter(x=>x<=t).length;
const mins=(R:Run,t:number)=>R.TAKE.reduce((m,a,k)=>m+6*cl((t-a)/(R.DONE[k]-a)),0);

export default makeScene2D(function*(view){
  const time=createSignal(0);
  view.fill(COL.blue);
  const tB=cue.b1[0]-.2,tD=cue.d1[0]-.2,tQ=cue.d2[0]-.2,t4=cue.d4[0]-.1,t5=cue.d5[0]-.15,tG=cue.g1[0]-.2;

  function room(c:Cx,wall:string,desk:string){
    c.fillStyle=wall;c.fillRect(-540,-960,1080,1920);
    c.globalAlpha=.13;c.fillStyle=COL.ink;for(let i=0;i<5;i++)c.fillRect(-540+i*240,-960,120,1400);c.globalAlpha=1;
    c.fillStyle=desk;c.fillRect(-540,DESK,1080,600);c.fillStyle=COL.ink;c.fillRect(-540,DESK,1080,16);
  }
  function clerk(c:Cx,t:number,hold:number,stamp:number){
    const bob=Math.sin(t*4)*5;
    c.strokeStyle=COL.cream;c.lineWidth=36;c.lineCap='round';
    for(const s of [-1,1]){c.beginPath();c.moveTo(372+s*78,390+bob);c.quadraticCurveTo(372+s*140,300,lerp(372+s*96,HOLD[0]+30+s*85,hold),lerp(415,HOLD[1]+42,hold));c.stroke();}
    person(c,372,300+bob,330,COL.cream);
    c.strokeStyle=COL.ink;c.lineWidth=6;for(const e of [-23,23]){c.beginPath();c.arc(372+e,227+bob,18,0,7);c.stroke();} // glasses
    if(stamp>0&&stamp<1.6)chip(c,'HO GAYA!',HOLD[0],HOLD[1]-4,66,COL.coral,COL.cream,stamp<1?lerp(1.8,1,eo(stamp)):1,-.12);
  }
  function board(c:Cx,m:number,n:number,z:number){ // clock and count
    if(z<=0)return;c.save();c.translate(0,(1-z)*-500);
    const X=-345,Y=-600,h=10+m/60;
    c.fillStyle=COL.ink;c.beginPath();c.arc(X,Y,140,0,7);c.fill();c.fillStyle=COL.cream;c.beginPath();c.arc(X,Y,122,0,7);c.fill();
    for(let i=0;i<12;i++){const a=i*Math.PI/6;c.fillStyle=COL.ink;c.beginPath();c.arc(X+Math.cos(a)*100,Y+Math.sin(a)*100,i%3?5:9,0,7);c.fill();}
    const hand=(a:number,l:number,w:number,k:string)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.sin(a)*l,Y-Math.cos(a)*l);c.stroke();};
    hand(h/12*Math.PI*2,58,18,COL.ink);hand(m/60*Math.PI*2,88,11,COL.coral);
    const hh=Math.floor(h+1e-6),mm=Math.floor(m%60+1e-6);
    chip(c,`${(hh-1)%12+1}:${String(mm).padStart(2,'0')}`,X,Y+192,82,COL.ink,COL.yellow);
    c.fillStyle=COL.ink;rr(c,-165,-740,650,280,30);c.fill();
    text(c,'KAAM HO GAYA',160,-685,72,COL.cream);text(c,''+n,160,-563,180,COL.yellow);
    c.restore();
  }

  view.add(<Draw fn={c=>{
    const t=time();
    if(t<tQ+.35){ // ================= STACK day (first the evening, then the replay from 10:00)
      room(c,COL.blue,COL.deep);
      const hook=t<tB+.02,sad=t>cue.c3[0];
      // camera: push in on the lowest form
      let k=0;if(t<cue.a2[0]+.1)k=.14*eo(t/.7)*(1-io((t-q('a1',.75))/.4));if(t>q('a2',.72)&&hook)k=.17*eo((t-q('a2',.72))/.25)*(1-io((t-cue.a3[0]+.1)/.3));
      if(t>q('c3',.42))k=.12*eo((t-q('c3',.42))/.3)*(1-io((t-tD+.1)/.35));
      c.save();c.translate(PX*0,DESK);c.scale(1+k,1+k);c.translate(k*170,-DESK-k*0);
      let hold=0,stamp=-1;const fly:[number,number[]][]=[];
      if(hook){
        const out=io((t-tB+.25)/.25)*0;
        const st=q('a2',.05),run=t>st&&t<st+1.3;
        clerk(c,t,0,-1);
        for(let n=1;n<=9;n++)form(c,n,PX+Math.sin(n*2.3)*9+(n>1?0:Math.sin(t*26)*5*(t<.8||t>q('a2',.72)?1:0)),ly(n-1)+out,1,0,n===1?-.7:.6,n===1?.55:0);
        if(run)for(let j=0;j<16;j++){const p=(t-st-j*.08)/.3;if(p>0&&p<1)fly.push([64+j,[lerp(PX,640,eo(p)),ly(9)-Math.sin(p*3)*190,1,p*.7]]);}
        else form(c,80,PX+6,ly(9)-Math.abs(Math.sin(t*7))*(t<st?26:8));
        for(const [n,f] of fly)form(c,n,f[0],f[1],f[2],f[3]);
        [['RISHWAT?',-110,.05],['JAAN-PEHCHAAN?',70,.32]].forEach(([s,y,f]:any)=>{if(t>q('a3',f)){chip(c,s,PX+20,y,104,COL.ink,COL.cream,back((t-q('a3',f))/.22),-.03);strike(c,PX+20,y,s.length*44,(t-q('a3',f)-.22)/.2);}});
        if(t>q('a3',.66)){const z=back((t-q('a3',.66))/.25);c.save();c.translate(365,40);c.rotate(Math.sin(t*9)*.12);text(c,'?',0,0,270*z,COL.yellow);c.restore();}
      }else{
        S.TAKE.forEach((a,i)=>{const y0=ly(9),f=leave(t,a,S.DONE[i],y0,false);if(f)fly.push([10+i,f]);
          if(i<2){hold=Math.max(hold,io((t-a-.1)/.25)*(1-io((t-S.DONE[i]-.18)/.2)));if(t>S.DONE[i]&&t<S.DONE[i]+.42)stamp=(t-S.DONE[i])/.14;}});
        const m=mins(S,t),blur=t>S.TAKE[2]&&t<S.DONE[69];
        clerk(c,t,hold,-1);
        const mood=lerp(.8,-.9,cl(m/330)),web=cl((m-200)/120)*.8;
        for(let n=1;n<=80;n++){
          const a=n<=10?PUT[n-1]:S.IN[n-11]-.22,out=n>=10?(S.TAKE[n-10]??1e9):1e9;if(t<a||t>=out)continue;
          const h=Math.min(9,n-1),p=cl((t-a)/.22),lift=(1-p*p)*(n<=10?520:n<=12?300:150);
          let y=ly(h)-lift,x=PX+Math.sin(n*2.3)*9-(1-p)*(n>10?260:0);
          if(t>tD&&n===80&&t>q('d1',.3)&&t<tQ)y-=Math.abs(Math.sin((t-q('d1',.3))*5.2))*95;
          if(n===1&&(sad||t<PUT[1]))x+=Math.sin(t*24)*(sad?4:0);
          if(t<S.TAKE[0]&&n<=10)y-=Math.max(0,Math.sin(t*7-n*.6))*5;
          form(c,n,x,y,1,(1-p)*-.12,n===1?mood:.7,n===1?web:0);
        }
        for(const [n,f] of fly)form(c,n,f[0],f[1],f[2],f[3],.9);
        if(stamp>0)chip(c,'HO GAYA!',HOLD[0],HOLD[1],62,COL.coral,COL.cream,lerp(1.8,1,eo(stamp)),-.12);
        // the newest form is the next one
        if(t>S.IN[0]&&t<S.TAKE[1]){chip(c,'NAYA',245,ly(9),66,COL.yellow,COL.ink,back((t-S.IN[0])/.2),.05+Math.sin(t*10)*.03);}
        if(t<S.TAKE[0]&&t>cue.b2[0]-.1)arrow(c,250,ly(9)+Math.sin(t*12)*8,Math.PI,1,COL.yellow);
        if(blur){const w=Math.floor((t*7)%3);for(let i=0;i<3;i++)chip(c,'NAYA',365,-150,76,COL.yellow,COL.ink,w===i?1:0,-.06);}
        if(sad&&t<tD+.1){arrow(c,250,ly(0)+Math.sin(t*12)*0,Math.PI,.95+Math.sin(t*12)*.08,COL.coral);}
        if(t>q('d1',.3)&&t<tQ+.35){const u=Math.sin(t*9)*10;
          {arrow(c,-130,ly(9)-70+u,Math.PI/2,.85,COL.cream);if(t>q('d1',.68))arrow(c,120,ly(9)-70-u,-Math.PI/2,.85,COL.yellow);}}
      }
      c.restore();
      if(!hook){const z=eo((t-tB)/.35)*(1-io((t-tD)/.25));board(c,mins(S,t),count(S,t),z);}
    }
    if(t>=tQ&&t<tG+.35){ // ================= QUEUE day: same forms, taken from below
      const p=eo((t-tQ)/.32);c.save();c.beginPath();c.rect(-540,960-1920*p,1080,1920);c.clip();
      room(c,COL.coral,COL.deep);
      let hold=0,stamp=-1;
      Q.TAKE.forEach((a,i)=>{if(i<4){hold=Math.max(hold,io((t-a-.08)/.16)*(1-io((t-Q.DONE[i]-.12)/.16)));if(t>Q.DONE[i]&&t<Q.DONE[i]+(i?.24:.5))stamp=(t-Q.DONE[i])/.12;}});
      clerk(c,t,hold,-1);
      const shift=Q.TAKE.reduce((s,a,i)=>s+io((t-a-(i<4?.12:0))/(i<4?.22:.09)),0),end=t>q('d5',.62);
      for(let n=80;n>=1;n--){
        const out=Q.TAKE[n-1]??1e9,a=n<=10?-9:Q.IN[n-11]-.2;if(t<a||t>=out)continue;
        const pp=cl((t-a)/.2),h=Math.min(9.4,n-1-shift);
        const y=ly(h)-(1-pp*pp)*(n<=14?300:150)-(end?Math.max(0,Math.sin(t*8-n*.6))*9:t<Q.TAKE[0]?Math.max(0,Math.sin(t*7-n*.6))*5:0);
        form(c,n,PX+Math.sin(n*2.3)*9-(1-pp)*240,y,1,(1-pp)*-.12,n===1?(t>q('d2',.7)?1:-.6):.9);
      }
      Q.TAKE.forEach((a,i)=>{const f=leave(t,a,Q.DONE[i],ly(0),true);if(f)form(c,i+1,f[0],f[1],f[2],f[3],1);});
      if(stamp>0)chip(c,'HO GAYA!',HOLD[0],HOLD[1],62,COL.ink,COL.yellow,lerp(1.8,1,eo(stamp)),-.12);
      // confetti when it is your turn
      const cf=t-Q.DONE[0];if(cf>0&&cf<1.1)for(let i=0;i<34;i++){const a=rnd(i)*6.28,v=250+rnd(i,2)*420;c.save();c.translate(HOLD[0]+Math.cos(a)*v*eo(cf)*.9,HOLD[1]+Math.sin(a)*v*eo(cf)+cf*cf*380);c.rotate(cf*9+i);c.globalAlpha=1-cl((cf-.7)/.4);c.fillStyle=[COL.yellow,COL.cream,COL.blue][i%3];c.fillRect(-13,-8,26,16);c.restore();}
      // which end do we take from
      if(t>q('d2',.42)&&t<Q.TAKE[0]){const u=Math.sin(t*11)*9,z=back((t-q('d2',.42))/.2);
        chip(c,'UPAR SE',PX,ly(9),76,COL.ink,COL.cream,z);strike(c,PX,ly(9),330,(t-q('d2',.56))/.18);
        if(t>q('d2',.68)){arrow(c,250+u,ly(0),0,back((t-q('d2',.68))/.2),COL.yellow);chip(c,'NEECHE SE',PX+120,ly(2),72,COL.yellow,COL.ink,back((t-q('d2',.7))/.2),-.03);}}
      if(t>t4+.2&&t<t5+.1){const u=Math.sin(t*9)*10;arrow(c,-130,ly(9)-85+u,Math.PI/2,.8,COL.cream);arrow(c,235+u,ly(0),0,.75,COL.yellow);}
      if(t>q('d5',.62))chip(c,'SIRF ORDER BADLA',150,-345,84,COL.yellow,COL.ink,back((t-q('d5',.64))/.25),-.02+Math.sin(t*5)*.01);
      board(c,mins(Q,t),count(Q,t),eo((t-tQ-.1)/.3)*(1-io((t-t4)/.2)+io((t-t5)/.25)));
      c.restore();
    }
    if(t>=tG){ // ================= question
      const p=eo((t-tG)/.32);c.save();c.beginPath();c.rect(-540,-960,1080,1920*p);c.clip();
      c.fillStyle=COL.yellow;c.fillRect(-540,-960,1080,1920);
      c.globalAlpha=.22;c.fillStyle=COL.cream;for(let i=0;i<9;i++){c.save();c.translate(0,-100);c.rotate(i*.698+t*.12);c.beginPath();c.moveTo(0,0);c.lineTo(-190,1500);c.lineTo(190,1500);c.fill();c.restore();}c.globalAlpha=1;
      // 99 sheets, number 1 at the bottom
      const u=io((t-cue.g2[0]+.15)/.4),n=Math.min(99,Math.floor(99*cl((t-tG-.12)/(q('g1',.6)-tG-.12)))),dy=8.2,b=400;
      if(u<1){c.save();c.translate(-u*1200,0);
        for(let i=0;i<n;i++){const x=-60+Math.sin(i*2.3)*8,y=b-i*dy;c.fillStyle=COL.ink;c.fillRect(x-250,y-dy,500,dy);c.fillStyle=i===0?COL.coral:i===98?COL.blue:COL.cream;c.fillRect(x-246,y-dy+1.8,492,dy-2.4);}
        if(n>0){chip(c,'1',330,b-6,100,COL.coral,COL.cream,back((t-tG-.12)/.2));
          if(n>8)chip(c,''+n,330,b-n*dy-(n>16?0:70),100,COL.blue,COL.cream,1);}
        if(t>q('g1',.76)){chip(c,'NAYA FORM',-60,-40,110,COL.ink,COL.cream,back((t-q('g1',.76))/.2),-.04);strike(c,-60,-40,470,(t-q('g1',.76)-.22)/.2);}
        c.restore();}
      // turn by turn, both orders
      if(u>0){c.save();c.translate((1-u)*1200,0);
        const X=[-345,-35,300],Y=(r:number)=>-300+r*158;
        text(c,'BAARI',X[0],-425,84,COL.ink);chip(c,'STACK',X[1],-425,88,COL.blue,COL.cream);chip(c,'QUEUE',X[2],-425,88,COL.coral,COL.cream);
        for(let r=0;r<4;r++){const s=q('g2',.02)+r*.42,z=back((t-s)/.25);if(z<=0)continue;const y=Y(r),last=r===3,w=last?1+Math.sin(t*8)*.05:1;
          c.fillStyle=COL.ink;c.globalAlpha=.9;rr(c,-490,y-66,980*eo((t-s)/.25),132,22);c.fill();c.globalAlpha=1;
          text(c,last?'?':''+(r+1),X[0],y,104,COL.cream);
          for(const j of [1,2]){c.save();c.translate(X[j],y);c.scale(z*w,z*w);c.fillStyle=last?COL.yellow:COL.cream;rr(c,-115,-52,230,104,14);c.fill();text(c,last?'?':''+(j===1?99-r:1+r),0,0,96,COL.ink);c.restore();}
          const hi=t>q('g2',.02)+1.9&&Math.floor((t-q('g2',.02)-1.9)/.32)%4===r;if(hi){c.strokeStyle=COL.coral;c.lineWidth=14;rr(c,-490,y-66,980,132,22);c.stroke();}
          if(last)text(c,'=',(X[1]+X[2])/2,y,96*w,COL.yellow);}
        c.restore();}
      c.restore();
    }
  }}/>);

  const h1=createRef<Rect>(),h2=createRef<Rect>(),s1=createRef<Rect>(),s2=createRef<Rect>(),k1=createRef<Rect>(),k2=createRef<Rect>(),g1=createRef<Rect>(),g3=createRef<Rect>();
  view.add(slab('PEHLA FORM TUMHARA',-672,106,COL.yellow,COL.ink,-2,h1));
  view.add(slab('70 AAGE NIKAL GAYE',-506,112,COL.coral,COL.cream,1.5,h2));
  view.add(slab('STACK',-620,230,COL.yellow,COL.ink,-3,s1));
  view.add(slab('AAKHRI AAYA, PEHLE GAYA',-425,88,COL.ink,COL.cream,1,s2));
  view.add(slab('QUEUE',-620,230,COL.yellow,COL.ink,-3,k1));
  view.add(slab('PEHLE AAYA, PEHLE GAYA',-425,88,COL.ink,COL.cream,1,k2));
  view.add(slab('EK HI BAARI, KAUNSA NUMBER?',-610,77,COL.ink,COL.yellow,-2,g1));
  view.add(slab('COMMENT KARO',400,92,COL.blue,COL.cream,2,g3));
  const caps=captions(view,CAP,cue,END);
  h1().opacity(1);h2().opacity(1);h1().scale(1.04);h2().scale(1.04);
  yield* all(
    time(END,END,linear),caps(),
    all(h1().scale(1,.2),h2().scale(1,.25)),
    at(q('a2',.2),function*(){yield* h2().scale(1.1,.1);yield* h2().scale(1,.15);}),
    at(tB-.05,function*(){yield* all(drop(h1),drop(h2));}),
    at(tD+.15,function*(){yield* slam(s1);}),
    at(q('d1',.4),function*(){yield* slam(s2);}),
    at(tQ,function*(){yield* all(drop(s1,.12),drop(s2,.12));}),
    at(t4+.12,function*(){yield* slam(k1);}),
    at(q('d4',.36),function*(){yield* slam(k2);}),
    at(t5,function*(){yield* all(drop(k1,.12),drop(k2,.12));}),
    at(q('g2',.05),function*(){yield* slam(g1,1.2);}),
    at(cue.g2[1]+.3,function*(){yield* slam(g3);yield* g3().scale(1.08,.2).to(1,.2).to(1.08,.2).to(1,.2);}),
  );
});
