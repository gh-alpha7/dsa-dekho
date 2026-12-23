import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end,WR:number[]=cue.WR,WAYS:number[]=cue.WAYS,ASKS:number[][]=cue.ASKS,READ=cue.READ,HOPS:number[]=cue.HOPS,QH:number[]=cue.QH;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;
const io=(x:number)=>easeInOutCubic(cl(x));
const inr=(n:number)=>Math.round(n).toLocaleString('en-IN');
const CAP:Cap[]=[
 ['a1',0,'IN SEEDHIYON PE'],['a1',.24,'ROZ *NAYE TAREEKE* SE CHADHO'],['a1',.58,'TOH *332 SAAL*'],['a1',.82,'LAG JAAYENGE!'],
 ['a2',0,'SEEDHIYAN SIRF *25* HAIN'],['a2',.42,'EK KADAM MEIN, *1* CHADHO'],['a2',.8,'YA *2*'],
 ['a3',0,'ITNE TAREEKE *GINE KAISE?*'],['a3',.6,'BAS, *EK CHALK* SE'],
 ['b1',0,'*5VI* SEEDHI DEKHO'],['b1',.36,'US PE YA TOH *4THI* SE AAOGE'],['b1',.76,'YA *3SRI* SE'],
 ['b2',0,'TOH 5VI KE TAREEKE?'],['b2',.5,'BAS, *DONO KE JOD DO*'],
 ['b3',0,'4THI KE LIYE?'],['b3',.34,'*PHIR WAHI*'],['b3',.6,'3SRI, AUR 2SRI'],
 ['b4',0,'RUKO!'],['b4',.3,'3SRI TOH *2 BAAR* POOCHH LI'],
 ['b5',0,'25VI TAK YAHI CHALA'],['b5',.52,'TOH *1.5 LAKH* SAWAAL!'],
 ['c1',0,'AB *CHALK* UTHAO'],['c1',.38,'JO JAWAAB MILE'],['c1',.65,'SEEDHI PE *LIKH DO*'],
 ['c2',0,'PEHLI PE *1*'],['c2',.33,'DOOSRI PE *2*'],['c2',.6,'TOH TEESRI PE, *3*'],
 ['c3',0,'4THI?'],['c3',.35,'3 AUR 2, *5*'],
 ['c4',0,'5VI?'],['c4',.16,'5 AUR 3, *8*'],['c4',.46,'3SRI *DOBARA NAHI* GINI'],['c4',.76,'BAS *PADH LI!*'],
 ['d1',0,'AISE HI, *UPAR TAK...*'],
 ['d2',0,'*1 LAKH 21 HAZAAR* TAREEKE!'],['d2',.57,'AUR SAWAAL?'],['d2',.76,'SIRF *47*'],
 ['e1',0,'ISE KEHTE HAIN'],['e1',.22,'*MEMOIZATION*'],['e1',.47,'EK BAAR *NIKALO*'],['e1',.67,'*LIKH LO*'],['e1',.8,'PHIR BAS *PADHO*'],
 ['g1',0,'AB *TUMHARI BAARI*'],['g1',.24,'8 SEEDHIYAN'],['g1',.4,'PAR *3SRI TOOTI* HAI'],['g1',.6,'US PE *PAIR NAHI*'],['g1',.79,'UPAR SE *KOOD SAKTE HO*'],
 ['g2',0,'TOH *8VI* TAK'],['g2',.5,'*KITNE TAREEKE?*'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string)=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign='center';c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.12)/.12));
const strike=(c:Cx,x:number,y:number,w:number,p:number)=>{if(p<=0)return;for(const [l,k] of [[14,COL.coral]] as [number,string][]){c.strokeStyle=k;c.lineWidth=l;c.lineCap='round';c.beginPath();c.moveTo(x-w/2,y+38);c.lineTo(x-w/2+w*eo(p),y+38-76*eo(p));c.stroke();}};
const bub=(c:Cx,s:string,x:number,y:number,r:number,bg:string,ink:string)=>{if(r<1)return;c.fillStyle=COL.ink;c.beginPath();c.arc(x,y,r*1.1,0,7);c.fill();c.fillStyle=bg;c.beginPath();c.arc(x,y,r*.95,0,7);c.fill();text(c,s,x,y,r*1.35,ink);};

// ---------- a climber with legs; x,y = feet, s = height, k = 0..1 inside a hop
function climber(c:Cx,x:number,y:number,s:number,col:string,k:number,hand?:string){
  const a=Math.sin(k*Math.PI);c.save();c.translate(x,y);c.scale(s/100,s/100);c.rotate(.06+a*.1);c.lineCap='round';c.lineJoin='round';
  const leg=(kx:number,ky:number,fx:number,fy:number)=>{c.beginPath();c.moveTo(0,-38);c.lineTo(kx,ky);c.lineTo(fx,fy);c.stroke();};
  const parts=(w:number,cl0:string)=>{c.strokeStyle=c.fillStyle=cl0;c.lineWidth=11+w;
    leg(lerp(4,18,a),lerp(-20,-34,a),lerp(6,20,a),lerp(-6,-12,a));leg(lerp(-4,-12,a),lerp(-20,-20,a),lerp(-7,-24,a),lerp(-6,-6,a));
    c.lineWidth=9+w;c.beginPath();c.moveTo(0,-62);c.lineTo(lerp(-14,-24,a),lerp(-46,-60,a));c.stroke();c.beginPath();c.moveTo(0,-62);c.lineTo(lerp(15,24,a),lerp(-52,-74,a));c.stroke();
    c.lineWidth=20+w;c.beginPath();c.moveTo(0,-42);c.lineTo(0,-60);c.stroke();c.beginPath();c.arc(1,-85,14+w/2,0,7);c.fill();};
  parts(8,COL.ink);parts(0,col);
  c.fillStyle=COL.ink;c.beginPath();c.arc(5,-87,2,0,7);c.arc(11,-87,2,0,7);c.fill();
  if(hand){c.strokeStyle=COL.ink;c.lineWidth=11;c.beginPath();c.moveTo(lerp(17,26,a),lerp(-54,-76,a));c.lineTo(lerp(27,36,a),lerp(-68,-90,a));c.stroke();c.strokeStyle=hand;c.lineWidth=7;c.stroke();}
  c.restore();
}
// ---------- stairs: one stair is 100 x 100, stair k covers x (k-1)*100..k*100, top at -k*100
const U=100,SX=(k:number)=>(k-.5)*U,SY=(k:number)=>-k*U;
const hopAt=(a:number,b:number,p:number)=>{p=cl(p);return [lerp(SX(a),SX(b),p),lerp(SY(a),SY(b),p)-Math.sin(p*Math.PI)*(70+30*(b-a))];};
const arc=(c:Cx,a:number,b:number,p:number,col:string,w:number)=>{if(p<=0)return;for(const [l,k] of [[w*1.8,COL.ink],[w,col]] as [number,string][]){c.strokeStyle=k;c.lineWidth=l;c.lineCap='round';c.beginPath();for(let u=0;u<=20*cl(p);u++){const [x,y]=hopAt(a,b,u/20);u?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
  if(p>=1){const [x,y]=hopAt(a,b,1);c.fillStyle=col;c.strokeStyle=COL.ink;c.lineWidth=w*.4;c.beginPath();c.moveTo(x,y+w*.5);c.lineTo(x-w*2,y-w*2.2);c.lineTo(x+w*1.3,y-w*2.7);c.closePath();c.fill();c.stroke();}};
// one way up: a different one for every seed
const way=(seed:number)=>{const r=[0];while(r[r.length-1]<25){const l=r[r.length-1];r.push(l===24?25:l+(rnd(seed*7+r.length,seed)<.45?2:1));}return r;};
const WAYSUP=Array.from({length:14},(_,i)=>way(i+3));

export default makeScene2D(function*(view){
  const time=createSignal(0);
  view.fill(COL.yellow);
  const tZ=q('a2',.36),tA3=cue.a3[0]-.1,tB=cue.b1[0]-.2,tB5=cue.b5[0]-.12,tC1=cue.c1[0]-.2,tD=WR[5]-.35,tD2=WR[24]+.05,tE=cue.e1[0]+.08,tG=cue.g1[0]-.2;
  const OV=[1250,1250-81,.37],Z5=[266,295,1.5];
  const CAM:[number,number[]][]=[[-9,OV],[tZ-.25,Z5],[tA3-.1,OV],[tB,Z5],[tB5,OV],[tC1,Z5],[tD,[0,0,0]],[tD2,OV]];
  const follow=(t:number)=>{let k=5;while(k<24&&t>=WR[k])k++;const a=WR[k-1],p=cl((t-a)/(WR[k]-a)),n=k+p;const u=cl((n-5)/8);return [lerp(266,SX(n)-20,u),lerp(295,-SY(n)-110,u),lerp(1.5,1.15,u)];};
  const cam=(t:number)=>{let v=OV;for(const [a,k] of CAM){if(t<a)break;const g=k[2]?k:follow(t),p=io((t-a)/.45);v=v.map((x,i)=>i===2?Math.exp(lerp(Math.log(x),Math.log(g[2]),p)):lerp(x,g[i],p));}return v;};
  const askN=(k:number,t:number)=>{ // questions waiting above stair k in the small example
    const l:number[]=[];if(k===5)l.push(q('b1',.1));if(k===4)l.push(q('b2',.55));if(k===3)l.push(q('b2',.75),q('b3',.62));if(k===2)l.push(q('b3',.85));return l.filter(a=>t>=a);};

  function stairs(c:Cx,t:number){
    const [cx,cy,z]=cam(t);c.save();c.scale(z,z);c.translate(-cx,cy);
    // ground and body
    c.fillStyle=COL.ink;c.fillRect(-4000,0,9000,3000);
    for(let k=25;k>=1;k--){const y=SY(k);c.fillStyle=k%2?COL.blue:COL.deep;c.fillRect((k-1)*U,y,U+1,k*U);}
    c.fillStyle=COL.deep;c.fillRect(2500,-2500,3000,2500);
    // the thread of each stair, lit when someone steps on it or a wave runs over it
    for(let k=1;k<=25;k++){
      let lit=0;
      if(t>cue.a2[0]&&t<tZ)lit=Math.max(lit,1-Math.abs((t-cue.a2[0])/(tZ-cue.a2[0]-.1)*27-k)/3);
      if(t>tE&&t<tG)lit=Math.max(lit,Math.sin((t-tE)*5-k*.35));
      const on=t>=WR[k-1]&&t>tC1;
      c.fillStyle=lit>.1?COL.yellow:on?COL.coral:COL.cream;c.fillRect((k-1)*U-6,SY(k),U+6,z<.7?36:26);
      if(z>.7&&((k-1)*U+13-cx)*z<470){text(c,''+k,(k-1)*U+13,SY(k)+14,25,COL.ink);}
    }
    // chalk numbers
    if(t>tC1&&z>.5)for(let k=1;k<=25;k++){const p=back((t-WR[k-1])/.25);if(t<WR[k-1])break;const s=inr(WAYS[k-1]),fs=Math.min(66,200/s.length);const rd=k===3&&t>READ-.1&&t<tD?1+.35*Math.sin(cl((t-READ+.1)/.5)*Math.PI):1;
      c.save();c.translate(SX(k),SY(k)+64);c.scale(p*rd,p*rd);text(c,s,0,0,fs,t<WR[k-1]+.4||rd>1.01?COL.yellow:COL.cream);c.restore();}
    if(t<tZ+.2)hook(c,t,z);
    if(t>tZ-.2&&t<tA3+.2){ // 1 stair or 2 stairs
      const h=HOPS;arc(c,0,1,(t-h[0])/.3,COL.coral,13);arc(c,1,3,(t-h[1])/.34,COL.cream,13);
      const p=t<h[1]?hopAt(0,1,(t-h[0])/.3):hopAt(1,3,(t-h[1])/.34),k=t<h[1]?cl((t-h[0])/.3):cl((t-h[1])/.34);
      climber(c,p[0],p[1],120,COL.coral,k);
      bub(c,'1',SX(.2),SY(1.8)-40,42*pop(t,h[0]+.1),COL.coral,COL.cream);bub(c,'2',SX(1.5),SY(3.4)-40,42*pop(t,h[1]+.15),COL.cream,COL.ink);}
    if(t>tB&&t<tB5+.25){
      const f=1-io((t-tB5)/.2);c.globalAlpha=f;
      const wob=Math.sin(t*9)*3;
      if(t<cue.b3[0]){arc(c,4,5,(t-q('b1',.48))/.35,COL.coral,12);arc(c,3,5,(t-q('b1',.82))/.35,COL.cream,12);climber(c,SX(4),SY(4),88*pop(t,q('b1',.38)),COL.coral,Math.max(0,Math.sin(t*6)));climber(c,SX(3),SY(3),88*pop(t,q('b1',.76)),COL.cream,Math.max(0,Math.sin(t*6+1)));}
      else{arc(c,3,4,(t-q('b3',.55))/.3,COL.coral,12);arc(c,2,4,(t-q('b3',.8))/.3,COL.cream,12);}
      for(let k=2;k<=5;k++)askN(k,t).forEach((a,i)=>{const hot=k===3&&t>q('b4',.02),sh=hot?Math.sin(t*38)*5:0;
        const hide=t<cue.b3[0]-.05&&k<5; if(hide)return;
        bub(c,'?',SX(k)+sh+(k===5?0:-20),SY(k)-(k===5&&t<cue.b3[0]?92:48)-i*80+wob*(i%2?1:-1),38*back((t-a)/.22)*(hot?1.1:1),hot?COL.coral:COL.cream,hot?COL.cream:COL.coral);});
      c.globalAlpha=1;}
    if(t>tB5&&t<tC1+.35)flood(c,t);
    if(t>tC1&&t<tD+.3)chalk5(c,t);
    if(t>=tD-.1&&t<tD2+.5){let k=5;while(k<24&&t>=WR[k])k++;const a=WR[k]-Math.min(.22,(WR[k]-WR[k-1])*.8),p=cl((t-a)/(WR[k]-a)),h=t>=WR[24]?[SX(25),SY(25)]:hopAt(k,k+1,p);climber(c,h[0],h[1],lerp(105,300,io((t-tD2)/.45)),COL.coral,t>=WR[24]?0:p,COL.cream);}
    if(t>=tD2+.5&&t<tE+.15)climber(c,SX(25),SY(25)-Math.abs(Math.sin(t*7))*90,300*(1-io((t-tE)/.15)),COL.coral,Math.abs(Math.sin(t*7)),COL.cream);
    c.restore();
  }
  // the first seconds: every run up the stairs is a different way
  const RUN=[-.3,1.05,1.9,2.45,2.85,3.15,3.4,3.6,3.78,3.94,4.1,4.24],DUR=[1.5,1.05,.85,.75,.7,.65,.6,.6,.6,.6,.6,.6];
  const CC=[COL.coral,COL.cream,COL.ink];
  function hook(c:Cx,t:number,z:number){
    const f=1-io((t-tZ+.2)/.3);
    for(let r=0;r<RUN.length;r++){const w=WAYSUP[r],u=(t-RUN[r])/DUR[r]*(w.length-1);if(u<=0)continue;const n=Math.floor(u),old=t-RUN[r]-DUR[r];
      c.globalAlpha=f*(1-.8*cl(old/.5));if(old>.9&&t<4)continue;
      const col=CC[r%3];
      for(let i=0;i<Math.min(n+1,w.length-1);i++){c.strokeStyle=col;c.lineWidth=24;c.lineCap='round';c.beginPath();for(let j=0;j<=8;j++){const pp=i===n?(u-n)*j/8:j/8,[x,y]=hopAt(w[i],w[i+1],pp);j?c.lineTo(x,y-20):c.moveTo(x,y-20);}c.stroke();}
      if(old<.12){const i=Math.min(n,w.length-2),p=n>=w.length-1?1:u-n,[x,y]=hopAt(w[i],w[i+1],p);climber(c,x,y,370,col===COL.ink?COL.cream:col,p);}
      c.globalAlpha=1;}
    if(t>4.4){const u=((t-4.4)*1.1)%1.0;c.globalAlpha=f;const n=Math.floor(u*24);const [x,y]=hopAt(n,n+1,u*24-n);climber(c,x,y,370,COL.coral,u*24-n);c.globalAlpha=1;}
  }
  // questions of the plain recursion tumbling down the stairs
  function flood(c:Cx,t:number){
    const T=cue.b5[1]-tB5-.25,out=eo((t-tC1)/.3);
    for(let i=0;i<ASKS.length;i++){const [a,b]=ASKS[i],t0=tB5+.15+T*Math.pow(i/ASKS.length,.75),u=(t-t0)/.35;if(u<0)break;
      const lane=i*37%25+1,h=(i%6)*74*Math.min(1,.4+i/120); // spread sideways so that the pile is visible
      const kx=i<25?b:lane,p=hopAt(Math.min(25,kx+3),kx,Math.min(1,u));
      bub(c,'?',p[0]+(rnd(i,2)-.5)*70,p[1]-85-h*cl(u)+Math.sin(t*7+i)*9+out*out*2600,(i%3?88:112)*Math.min(1,.5+u),[COL.cream,COL.coral,COL.cream,COL.ink][i%4],[COL.coral,COL.cream,COL.ink,COL.yellow][i%4]);}
  }
  function chalk5(c:Cx,t:number){
    // the question goes down once: 5 asks 4, 4 asks 3
    [5,4,3].forEach((k,i)=>{const a=q('c1',.45)+i*.2,b=WR[k-1];if(t<a||t>b+.1)return;bub(c,'?',SX(k),SY(k)-50+Math.sin(t*6+k)*4,38*back((t-a)/.2)*(1-cl((t-b)/.1)),COL.cream,COL.coral);});
    // why stair 2 has two ways: 1+1 or one 2
    if(t>q('c2',.28)&&t<q('c2',.72)){arc(c,0,1,(t-q('c2',.3))/.14,COL.coral,10);arc(c,1,2,(t-q('c2',.37))/.14,COL.coral,10);arc(c,0,2,(t-q('c2',.46))/.2,COL.cream,10);}
    // the two written answers fly up into the new stair
    for(const k of [3,4,5]){const b=WR[k-1],a=b-.42;if(t<a||t>=b)continue;const p=io((t-a)/.42);for(const j of [k-1,k-2]){const x=lerp(SX(j),SX(k),p),y=lerp(SY(j)+64,SY(k)+64,p)-Math.sin(p*3.14)*70;bub(c,''+WAYS[j-1],x,y,36,COL.yellow,COL.ink);}}
    // the chalk
    const big=1-io((t-q('c1',.55))/.35);let k=0;while(k<5&&t>=WR[k])k++;const nx=Math.min(4,k),pr=nx?[SX(nx),SY(nx)+64]:[SX(1)+150,SY(3)];
    const g=[SX(nx+1),SY(nx+1)+64],p=k===5?1:io((t-WR[nx]+.3)/.26),wr=k&&t<WR[k-1]+.28?Math.sin(t*45)*14:0;
    let x=lerp(pr[0],g[0],p)+40+wr,y=lerp(pr[1],g[1],p)-20;x=lerp(x,130,big);y=lerp(y,-420,big);
    if(k===5&&t>READ-.35){const u=io((t-READ+.35)/.3);x=lerp(x,SX(3)+62,u);y=lerp(y,SY(3)+40,u);}
    stick(c,x,y,lerp(1,3.1,big)*back((t-tC1-.1)/.3)*(1-io((t-tD+.2)/.2)),lerp(-.5,-.7+Math.sin(t*5)*.12,big));
  }
  const stick=(c:Cx,x:number,y:number,s:number,rot:number)=>{if(s<=0)return;c.save();c.translate(x,y);c.scale(s,s);c.rotate(rot);c.fillStyle=COL.ink;c.beginPath();c.roundRect(-5,-13,112,26,9);c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.roundRect(0,-8,102,16,5);c.fill();c.fillStyle='#D5D9EE';c.fillRect(4,3,90,5);c.restore();};

  function words(c:Cx,t:number){
    const s0=1+.05*(1-eo(t/.25)),o1=1-io((t-tZ+.2)/.18);
    if(o1>0){chip(c,'332 SAAL',-50,-615,205,COL.ink,COL.yellow,s0*o1*(t>q('a1',.58)&&t<cue.a1[1]?1+.05*Math.abs(Math.sin((t-q('a1',.58))*9)):1),-.03);
      chip(c,'25 SEEDHIYAN',-160,-395,110,COL.coral,COL.cream,s0*o1*(t>cue.a2[0]?1+.09*Math.abs(Math.sin((t-cue.a2[0])*8)):1),.025);
      const d=t<2.85?1+RUN.filter(r=>r>0&&t>r).length:Math.min(121393,Math.pow(10,lerp(.6,5.0842,cl((t-2.85)/1.35))));
      chip(c,`DIN ${t>4.2?'1,21,393':inr(d)}`,250,215,92,COL.yellow,COL.ink,o1);chip(c,'ROZ NAYA TAREEKA',250,335,58,COL.ink,COL.cream,o1);}
    chip(c,'1 KADAM =',0,-690,120,COL.ink,COL.cream,pop(t,tZ+.05,tA3));chip(c,'1 YA 2 SEEDHI',0,-515,130,COL.coral,COL.cream,pop(t,HOPS[0],tA3),-.02);
    chip(c,'1,21,393 TAREEKE',0,-645,138,COL.ink,COL.yellow,pop(t,tA3+.05,tB),-.02);chip(c,'GINE KAISE?',-130,-450,128,COL.coral,COL.cream,pop(t,q('a3',.25),tB),.02);
    if(t>q('a3',.58)&&t<tB+.1){stick(c,120,370,3.3*pop(t,q('a3',.58),tB+.1),-.62+Math.sin(t*9)*.12);}
    // the rule
    chip(c,'5VI SEEDHI = ?',0,-655,140,COL.ink,COL.yellow,pop(t,q('b1',.05),cue.b2[0]),-.015);
    const eq=(y:number,a:string,b:string,d:string,t0:number,t1:number,t2:number,e:number,hot:boolean)=>{const z=(p:number)=>pop(t,p,e),k=hot&&t>q('b4',.2)?1+.12*Math.abs(Math.sin(t*10)):1;
      const sym=(s:string,x:number,p:number)=>{if(p>0)text(c,s,x,y,92*p,COL.ink);};
      chip(c,a,-330,y,102,COL.ink,COL.yellow,z(t0));sym('=',-172,z(t0));
      const h3=(s:string)=>s==='3SRI'&&hot&&t>q('b4',.2);
      chip(c,b,10,y,102,COL.coral,COL.cream,z(t1)*(h3(b)?k:1));sym('+',185,z(t2));chip(c,d,355,y,102,h3(d)?COL.coral:COL.cream,h3(d)?COL.cream:COL.ink,z(t2)*(h3(d)?k:1));};
    eq(-690,'5VI','4THI','3SRI',cue.b2[0],q('b2',.5),q('b2',.72),tB5,true);
    eq(-535,'4THI','3SRI','2SRI',cue.b3[0],q('b3',.6),q('b3',.82),tB5,true);
    chip(c,'3SRI, 2 BAAR!',-265,-350,84,COL.ink,COL.yellow,pop(t,q('b4',.32),tB5),-.05);
    if(t>tB5&&t<tC1+.1){const p=cl((t-tB5-.1)/(q('b5',.6)-tB5-.1)),n=p>=1?150049:Math.max(1,Math.pow(150049,p));chip(c,inr(n),-60,-625,215,COL.ink,COL.yellow,pop(t,tB5+.05,tC1),-.02);chip(c,'SAWAAL',-190,-420,120,COL.coral,COL.cream,pop(t,tB5+.12,tC1),.02);}
    // chalk
    chip(c,'JAWAAB LIKH DO',0,-660,140,COL.ink,COL.yellow,pop(t,q('c1',.4),cue.c2[0]-.05),-.02);
    const sum=(s:string,a:number,b:number)=>chip(c,s,0,-650,170,COL.ink,COL.yellow,pop(t,a,b),-.015);
    chip(c,'1',0,-650,170,COL.ink,COL.yellow,pop(t,WR[0]-.1,q('c2',.3)));
    chip(c,'1+1 YA 2',0,-650,160,COL.ink,COL.yellow,pop(t,q('c2',.32),q('c2',.68)));
    sum('2 + 1 = 3',q('c2',.7),cue.c3[0]);sum('4THI = ?',cue.c3[0]+.02,q('c3',.32));sum('3 + 2 = 5',q('c3',.34),cue.c4[0]);sum('5 + 3 = 8',cue.c4[0]+.12,q('c4',.5));
    chip(c,'GINNA',-150,-650,150,COL.cream,COL.ink,pop(t,q('c4',.52),tD));if(t>q('c4',.6)&&t<tD-.1)strike(c,-150,-650,380,(t-q('c4',.6))/.2);
    chip(c,'PADHNA',50,-470,145,COL.ink,COL.yellow,pop(t,q('c4',.76),tD),-.03);
    // the climb
    if(t>=tD&&t<tD2+.1){let k=4;while(k<24&&t>=WR[k+1])k++;chip(c,`SEEDHI ${k+1}`,-200,-702,80,COL.coral,COL.cream,pop(t,tD,tD2+.1));chip(c,inr(WAYS[k]),-120,-528,165,COL.ink,COL.yellow,pop(t,tD+.05,tD2+.1)*(1+.05*cl(1-(t-WR[k])/.1)));}
    const s47=q('d2',.56);
    chip(c,'1,21,393',-70,-625,205,COL.ink,COL.yellow,pop(t,tD2+.05,s47),-.02);chip(c,'TAREEKE',-190,-420,120,COL.coral,COL.cream,pop(t,tD2+.15,s47),.02);
    chip(c,'1,50,049 SAWAAL',-70,-665,112,COL.cream,COL.ink,pop(t,s47,tE));if(t>s47+.35&&t<tE-.1)strike(c,-70,-665,740,(t-s47-.35)/.2);
    chip(c,'SIRF 47',-150,-420,200,COL.ink,COL.yellow,pop(t,q('d2',.76),tE),-.04);
    // the name
    chip(c,'MEMOIZATION',0,-635,170,COL.ink,COL.yellow,pop(t,q('e1',.2),tG),-.02);
    ([['1. EK BAAR NIKALO',.46,COL.coral,COL.cream],['2. LIKH LO',.66,COL.cream,COL.ink],['3. PHIR BAS PADHO',.79,COL.yellow,COL.ink]] as [string,number,string,string][]).forEach(([s,f,b,k],i)=>{const z=pop(t,q('e1',f),tG);if(z>0){chip(c,s,6,-330+i*185+6,116,COL.ink,COL.ink,z*1.04,(i-1)*.02);chip(c,s,0,-330+i*185,116,b,k,z,(i-1)*.02);}});
    const zc=pop(t,q('e1',.8),tG);if(zc>0)chip(c,'if n in memo: return memo[n]',0,300,66,COL.ink,COL.cream,zc);
    const cf=t-tD2-.1;if(cf>0&&cf<1.5)for(let i=0;i<60;i++){const a=rnd(i)*6.28,v=260+rnd(i,2)*640;c.save();c.translate(300+Math.cos(a)*v*eo(cf),-420+Math.sin(a)*v*eo(cf)+cf*cf*420);c.rotate(cf*9+i);c.globalAlpha=1-cl((cf-1)/.5);c.fillStyle=[COL.blue,COL.cream,COL.coral][i%3];c.fillRect(-15,-9,30,18);c.restore();}
  }
  // ---------- quiz: eight stairs, the third is broken
  function quiz(c:Cx,t:number){
    c.fillStyle=COL.coral;c.fillRect(-540,-960,1080,1920);
    c.save();c.translate(-445,425);c.scale(1.06,1.06);
    c.fillStyle=COL.ink;c.fillRect(-400,0,2000,900);
    const br=QH[1]-.25,fall=cl((t-br)/.35);
    for(let k=8;k>=1;k--){const z=eo((t-tG-.05-k*.05)/.3),h=k*U*z;
      if(k===3&&fall>0){c.fillStyle=COL.deep;c.beginPath();c.moveTo(200,0);c.lineTo(200,-205);c.lineTo(222,-240);c.lineTo(240,-196);c.lineTo(262,-228);c.lineTo(281,-186);c.lineTo(301,-222);c.lineTo(301,0);c.fill();
        for(let i=0;i<5;i++){c.save();c.translate(212+i*19,-300+fall*fall*190+(i%2)*14);c.rotate(fall*(i-2)*.7);c.globalAlpha=1-cl((t-br-.5)/.4);c.fillStyle=i%2?COL.cream:COL.blue;c.fillRect(-13,-13,26,26);c.restore();}c.globalAlpha=1;
        c.strokeStyle=COL.ink;c.lineWidth=5;c.beginPath();c.moveTo(240,-196);c.lineTo(228,-150);c.lineTo(250,-110);c.lineTo(236,-60);c.stroke();continue;}
      c.fillStyle=k%2?COL.blue:COL.deep;c.fillRect((k-1)*U,-h,U+1,h);c.fillStyle=k===8&&t>cue.g2[0]?COL.yellow:COL.cream;c.fillRect((k-1)*U-4,-h,U+4,26);if(z>.9)text(c,''+k,SX(k),-h+66,56,COL.cream);}
    if(fall>=1){const s=1+.08*Math.sin(t*8);c.save();c.translate(250,-262);c.scale(s,s);for(const [w,k] of [[32,COL.ink],[19,COL.yellow]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(-26,-26);c.lineTo(26,26);c.moveTo(26,-26);c.lineTo(-26,26);c.stroke();}c.restore();}
    // hops: 0-1-2, waits, then over the gap to 4
    const H:[number,number,number][]=[[QH[0],0,1],[QH[0]+.45,1,2],[QH[2],2,4]];let x=SX(0),y=0,p=0;
    for(const [a,f,g] of H)if(t>=a){p=cl((t-a)/(g-f>1?.42:.3));[x,y]=hopAt(f,g,p);}
    if(t>QH[1]&&t<QH[2]-.1)x+=Math.sin(t*22)*4*cl(1-(t-QH[1])/.8);
    if(t>QH[2])arc(c,2,4,(t-QH[2])/.42,COL.yellow,13);
    if(t>cue.g2[0]-.1)y-=Math.abs(Math.sin(t*7))*18;
    climber(c,x,y,112,COL.yellow,p%1);
    if(t>cue.g2[0])bub(c,'?',SX(8),SY(8)-68-Math.abs(Math.sin(t*6))*14,56*pop(t,cue.g2[0]),COL.yellow,COL.ink);
    c.restore();
    chip(c,'8 SEEDHIYAN',-50,-650,160,COL.ink,COL.yellow,pop(t,q('g1',.02),q('g1',.4)),-.02);
    chip(c,'3SRI TOOTI!',-50,-650,160,COL.ink,COL.yellow,pop(t,q('g1',.4),q('g1',.6)),-.03);
    chip(c,'3 PE PAIR NAHI',-60,-670,124,COL.ink,COL.yellow,pop(t,q('g1',.6),cue.g2[0]-.02));
    chip(c,'UPAR SE KOOD SAKTE HO',-60,-515,84,COL.cream,COL.ink,pop(t,q('g1',.79),cue.g2[0]-.02));
    chip(c,'8VI TAK = ?',-90,-670,168,COL.ink,COL.yellow,pop(t,cue.g2[0])*(1+(t>cue.g2[1]?.03*Math.sin(t*9):0)),-.02);
    chip(c,'KITNE TAREEKE',-170,-475,98,COL.cream,COL.ink,pop(t,q('g2',.45)),.015);
    chip(c,'1 KADAM = 1 YA 2',190,235,66,COL.ink,COL.cream,pop(t,q('g1',.24)));chip(c,'3 PE PAIR NAHI',190,345,66,COL.ink,COL.yellow,pop(t,q('g1',.7)));
    chip(c,'COMMENT KARO',-240,-300,76,COL.blue,COL.cream,pop(t,cue.g2[1]+.1)*(1+.05*Math.sin(t*10)),-.03);
  }
  view.add(<Draw fn={c=>{
    const t=time();
    if(t<tG+.4){c.save();c.globalAlpha=.3;c.fillStyle=COL.cream;for(let i=0;i<9;i++){c.save();c.translate(-540,430);c.rotate(-i*.2+Math.sin(t*.5)*.05);c.beginPath();c.moveTo(0,0);c.lineTo(2600,-100);c.lineTo(2600,130);c.fill();c.restore();}c.restore();
      stairs(c,t);if(t>tE&&t<tG+.4){c.globalAlpha=.35*eo((t-tE)/.3);c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}words(c,t);}
    if(t>=tG){const p=eo((t-tG)/.32);c.save();c.beginPath();c.rect(-540,960-1920*p,1080,1920*p);c.clip();quiz(c,t);c.restore();}
  }}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
