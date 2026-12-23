import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end,EDG:number[][]=cue.E,DAY:number[]=cue.day,TOLD:number[]=cue.told,CH:number[]=cue.chain,DT:number[]=cue.D,ASK:number[]=cue.ASK,ROUTES:number[][]=cue.routes,QZ:number[]=cue.quiz;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2;
const inr=(n:number)=>Math.round(n).toLocaleString('en-IN');
const CAP:Cap[]=[
 ['a1',0,'MATH MEIN *12 NUMBER!*'],['a1',.4,'YE RAAZ TUMNE'],['a1',.6,'SIRF *3 LOGON* KO BATAYA'],
 ['a2',0,'*5VE DIN,* PAPA KO'],['a2',.35,'PATA CHAL GAYA'],['a2',.62,'UN TAK *KISNE PAHUNCHAYA?*'],
 ['a3',0,'RAASTE HAIN *60 HAZAAR!*'],['a3',.52,'PAR PAKDENGE'],['a3',.7,'*EK HI SAWAAL* SE'],
 ['b1',0,'MAAN LO, JISE *AAJ* PATA CHALA'],['b1',.5,'WO *KAL* SAB DOSTON'],['b1',.78,'KO BATAYEGA'],
 ['b2',0,'PEHLE DIN *3 LOG*'],['b2',.52,'DOOSRE DIN, *6 AUR*'],
 ['b3',0,'JISE PEHLE SE PATA HAI'],['b3',.62,'USE *CHHOD DO*'],
 ['b4',0,'TEESRA DIN'],['b4',.33,'CHAUTHA'],['b4',.55,'AUR 5VE DIN, *PAPA!*'],
 ['c1',0,'AB WO SAWAAL'],['c1',.36,'PAPA, *SABSE PEHLE*'],['c1',.7,'*KISNE BATAYA?*'],
 ['c2',0,'*SHARMA JI* NE'],['c2',.42,'UNHE?'],['c2',.62,'*CHAI WALE* NE'],
 ['c3',0,'CHAI WALE KO?'],['c3',.36,'*COACHING WALE SIR* NE'],['c3',.76,'AUR SIR KO?'],
 ['c4',0,'TUMHARE *BEST FRIEND* NE!'],
 ['d1',0,'YAHI *SABSE CHHOTA* RAASTA HAI'],['d1',.36,'ISSE CHHOTA HOTA'],['d1',.56,'TOH PAPA KO *PEHLE HI*'],['d1',.8,'PATA CHAL JAATA!'],
 ['e1',0,'YAHI HAI, *BFS*'],['e1',.3,'PEHLE *PAAS* WALE'],['e1',.5,'PHIR *DOOR* WALE'],['e1',.72,'HAR INSAAN, BAS *EK BAAR*'],
 ['g1',0,'AB BATAO'],['g1',.2,'*5 x 5* GHAR'],['g1',.52,'RAAZ *BEECH WALE* GHAR MEIN HAI'],
 ['g2',0,'HAR DIN SIRF *AAGE, PEECHE*'],['g2',.26,'*DAAYEN, BAAYEN*'],['g2',.42,'WALE GHAR TAK JAATA HAI'],['g2',.62,'POORE MOHALLE TAK'],['g2',.8,'*KITNE DIN* MEIN?'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string)=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign='center';c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.12)/.12));
const line=(c:Cx,p:number[][],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
const cross=(c:Cx,x:number,y:number,r:number,z=1,w=13)=>{if(z<=0)return;r*=z;for(const [l,k] of [[w*2,COL.ink],[w,COL.coral]] as [number,string][]){line(c,[[x-r,y-r],[x+r,y+r]],l*z,k);line(c,[[x+r,y-r],[x-r,y+r]],l*z,k);}};
const GREY='#8FA0F5';
// ---------- faces: one round head, r = 50 at scale 1, and one thing that makes each person known
type Mood='calm'|'gasp'|'angry'|'sly'|'fear';
function face(c:Cx,x:number,y:number,s:number,kind:string,bg:string,mood:Mood,t=0,ring?:string){
  if(s<=0.01)return;c.save();c.translate(x,y);c.scale(s,s);c.lineCap=c.lineJoin='round';
  c.fillStyle=ring??COL.ink;c.beginPath();c.arc(0,0,ring?62:56,0,7);c.fill();c.fillStyle=bg;c.beginPath();c.arc(0,0,50,0,7);c.fill();
  c.fillStyle=c.strokeStyle=COL.ink;
  if(kind==='papa'){c.beginPath();c.arc(0,-6,51,Math.PI*1.08,Math.PI*1.92);c.quadraticCurveTo(0,-34,-48,-20);c.fill();}
  if(kind==='sharma'){c.beginPath();c.moveTo(-48,-20);c.lineTo(-38,-60);c.lineTo(38,-60);c.lineTo(48,-20);c.closePath();c.fillStyle=COL.cream;c.lineWidth=7;c.stroke();c.fill();c.fillStyle=COL.ink;}
  if(kind==='sir'){c.beginPath();c.arc(0,-4,50,Math.PI*1.12,Math.PI*1.88);c.lineTo(30,-34);c.lineTo(-10,-26);c.closePath();c.fill();}
  if(kind==='bff'){c.fillStyle='#2FA84F';c.lineWidth=7;c.beginPath();c.arc(0,-14,48,Math.PI,0);c.closePath();c.stroke();c.fill();c.beginPath();c.roundRect(-84,-24,52,14,6);c.stroke();c.fill();c.fillStyle=COL.ink;}
  if(kind==='gym'){c.fillStyle='#D6408F';c.fillRect(-49,-34,98,15);c.fillStyle=COL.ink;}
  if(kind==='bhai'){for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*18-14,-34);c.lineTo(i*22,-70+Math.abs(i)*6);c.lineTo(i*18+14,-34);c.fill();}}
  if(kind==='you'){c.beginPath();c.arc(0,-6,51,Math.PI*1.05,Math.PI*1.95);c.quadraticCurveTo(14,-40,2,-18);c.quadraticCurveTo(-14,-36,-48,-14);c.fill();}
  const big=mood==='gasp'||mood==='fear';
  for(const e of[-17,17]){
    if(big){c.fillStyle='#FFFFFF';c.beginPath();c.arc(e,-4,12,0,7);c.fill();c.fillStyle=COL.ink;c.beginPath();c.arc(e+(mood==='fear'?Math.sin(t*7)*5:0),-4,6,0,7);c.fill();}
    else{c.beginPath();c.arc(e+(mood==='sly'?4:0),-4,6.5,0,7);c.fill();}
    c.lineWidth=6;if(mood==='angry'){c.beginPath();c.moveTo(e-13*Math.sign(e)*-1*-1,-14);c.lineTo(e+13*Math.sign(e),-26);c.stroke();}
    if(mood==='sly'){c.beginPath();c.moveTo(e-10,-15);c.lineTo(e+10,-15);c.stroke();}}
  if(kind==='papa'||kind==='sir'){c.lineWidth=5;for(const e of[-18,18]){c.beginPath();c.arc(e,-4,15,0,7);c.stroke();}c.beginPath();c.moveTo(-4,-5);c.lineTo(4,-5);c.stroke();}
  c.lineWidth=6;
  if(kind==='papa'||kind==='chai'){c.lineWidth=11;c.beginPath();c.moveTo(-22,19);c.quadraticCurveTo(-10,10,0,16);c.quadraticCurveTo(10,10,22,19);c.stroke();c.lineWidth=6;}
  c.beginPath();
  if(mood==='gasp'){c.ellipse(0,29,8,10+Math.sin(t*16)*2,0,0,7);c.fill();}
  else if(mood==='angry'){c.ellipse(0,32,15,8+Math.sin(t*20)*2,0,0,7);c.fill();}
  else if(mood==='fear'){c.moveTo(-18,26);for(let i=1;i<=6;i++)c.lineTo(-18+i*6,26+(i%2?-6:3));c.stroke();}
  else if(mood==='sly'){c.moveTo(-10,24);c.quadraticCurveTo(10,30,20,16);c.stroke();}
  else{c.moveTo(-12,24);c.lineTo(12,24);c.stroke();}
  if(kind==='chai'){c.save();c.translate(50,34);c.rotate(-.1);c.fillStyle='#E9A24B';c.lineWidth=7;c.beginPath();c.moveTo(-16,-22);c.lineTo(16,-22);c.lineTo(11,22);c.lineTo(-11,22);c.closePath();c.stroke();c.fill();c.lineWidth=4;c.strokeStyle=COL.cream;for(const k of[-6,6]){c.beginPath();c.moveTo(k,-30);c.quadraticCurveTo(k+8*Math.sin(t*5),-40,k,-50);c.stroke();}c.restore();}
  if(kind==='sir'){c.fillStyle='#FFFFFF';c.lineWidth=6;c.strokeStyle=COL.ink;c.save();c.translate(50,32);c.rotate(-.5);c.beginPath();c.roundRect(-7,-26,14,52,4);c.stroke();c.fill();c.restore();}
  if(kind==='gym'){c.save();c.translate(0,54);c.fillStyle=COL.ink;c.fillRect(-36,-5,72,10);for(const k of[-1,1]){c.beginPath();c.roundRect(k*38-10,-20,20,40,5);c.fill();}c.restore();}
  c.restore();
}
const KIND:Record<number,string>={27:'you',26:'bhai',23:'bff',28:'gym',18:'sir',13:'chai',8:'sharma',2:'papa'};
const NAME:Record<number,string>={27:'TUM',26:'BHAI',23:'BEST FRIEND',28:'GYM WALA',18:'COACHING SIR',13:'CHAI WALA',8:'SHARMA JI',2:'PAPA'};
// ---------- the answer sheet
function paper(c:Cx,x:number,y:number,s:number,rot:number,t:number){
  if(s<=.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
  c.fillStyle=COL.ink;c.fillRect(-188,-238,392,492);c.fillStyle='#FFFFFF';c.fillRect(-200,-250,400,500);
  c.fillStyle='#C9D2F0';for(let i=0;i<7;i++)c.fillRect(-165,-20+i*36,i%3===2?200:330,9);
  text(c,'MATH',-122,-202,56,COL.ink);
  c.fillStyle=COL.coral;for(const [a,b] of [[-120,40],[-10,110],[-90,180]]){c.save();c.translate(a,b);c.strokeStyle=COL.coral;c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(-22,-22);c.lineTo(22,22);c.moveTo(22,-22);c.lineTo(-22,22);c.stroke();c.restore();}
  const z=1+.12*Math.max(0,Math.sin(t*9))*(t<1.5?1:0);c.translate(65,-105);c.scale(z,z);text(c,'12',0,-20,150,COL.coral);text(c,'/100',12,82,56,COL.coral);
  c.strokeStyle=COL.coral;c.lineWidth=12;c.beginPath();c.ellipse(0,6,122,122,.2,.3,TAU+.05);c.stroke();c.restore();
}
// ---------- the network
const POS=Array.from({length:30},(_,i)=>{const a=Math.floor(i/5),b=i%5,k=KIND[i]!==undefined?.35:1;return [(b-2)*192+(rnd(i,1)-.5)*44*k,-440+a*155+(rnd(i,2)-.5)*40*k];});
const NB=(i:number)=>EDG.filter(e=>e.includes(i)).map(e=>e[0]===i?e[1]:e[0]);
const TRAV=.42;                                            // the news needs this long along a line
const arr=(i:number)=>DAY[i]===0?DT[0]-9:DAY[i]<=5?DT[DAY[i]]+TRAV*(.75+.5*rnd(i,5)):1e9;

export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.blue);
  const tS=q('a1',.5),tP=cue.a2[0]-.12,tQ=q('a2',.6),tM=cue.a3[0]-.12,tB=cue.b1[0]-.15,tC=cue.c1[0]-.02,tD=cue.d1[0]-.12,tE=cue.e1[0]-.1,tG=cue.g1[0]-.2;
  const F=(i:number,z:number)=>[POS[i][0],POS[i][1]+40,z],ALL=[0,0,1];
  const CAM:[number,number[]][]=[[0,ALL],[tB,[POS[27][0],POS[27][1]-125,1.75]],[DT[1]-.3,ALL],[tC,F(2,2.1)],[ASK[0]-.1,F(8,2.1)],[ASK[1]-.1,F(13,2.1)],[ASK[2]-.1,F(18,2.1)],[ASK[3]-.1,[POS[23][0]-40,POS[23][1]+95,2.1]],[tD,ALL]];
  const cam=(t:number)=>{let v=ALL;for(const [a,k] of CAM){if(t<a)break;const p=io((t-a)/.38);v=v.map((x,i)=>lerp(x,k[i],p));}return v;};
  const chainAt=(k:number)=>k===5?ASK[3]+.75:ASK[k-1];     // when link k (CH[k-1] -> CH[k]) is found

  function hook(c:Cx,t:number){
    // rays
    c.save();c.globalAlpha=.22;c.fillStyle=COL.cream;for(let i=0;i<12;i++){c.save();c.translate(0,-120);c.rotate(i*TAU/12+t*.15);c.beginPath();c.moveTo(0,0);c.lineTo(1700,-150);c.lineTo(1700,150);c.fill();c.restore();}c.restore();
    const s=io((t-tS+.25)/.35),p=io((t-tP)/.3);
    // Papa drops in from above
    if(t>tP-.05){const sh=t<tP+.6?Math.sin(t*70)*9*(1-cl((t-tP)/.6)):Math.sin(t*30)*2;face(c,sh,lerp(-1300,-235,back((t-tP)/.35)),4.3,'papa',COL.coral,'angry',t);
      for(const k of[-1,1])for(let i=0;i<3;i++){const u=(t*1.8+i/3)%1;c.globalAlpha=(1-u)*p;c.fillStyle=COL.cream;c.beginPath();c.arc(k*(255+u*150),-290-u*90,18+u*34,0,7);c.fill();}c.globalAlpha=1;}
    // the sheet, with you behind it
    const x=lerp(lerp(0,-290,s),330,p),y=lerp(lerp(-45,-235,s),-20,p),z=lerp(lerp(1.4,.72,s),.62,p);
    if(t<tP+.2){face(c,lerp(270,60,s),lerp(345,-215,s)+Math.sin(t*22)*3-p*900,lerp(2,2.3,s),'you',COL.cream,'fear',t);
      for(let i=0;i<3;i++){const u=(t*1.3+i/3)%1;c.fillStyle=GREY;c.globalAlpha=1-u;const X=lerp(395,205,s),Y=lerp(270,-300,s)+u*120-p*900;c.beginPath();c.arc(X+i*12,Y,11,0,7);c.fill();}c.globalAlpha=1;}
    paper(c,x,y,z*(t<.25?1.06-.06*eo(t/.25):1),lerp(-.07,.12,p)+Math.sin(t*5)*.015,t);
    // three who know
    (['bhai','bff','gym'] as string[]).forEach((k,i)=>{const a=tS+.12+i*.26;if(t<a)return;const X=(i-1)*320,Y=235,hot=t>tQ&&Math.floor((t-tQ)/.17)%3===i;
      if(t<tP){const u=cl((t-a+.12)/.3);c.save();c.globalAlpha=.9;c.setLineDash([4,26]);line(c,[[60,-75],[lerp(60,X,u),lerp(-75,Y-110,u)]],10,COL.yellow);c.restore();}
      face(c,X,Y-(hot?22:0),1.95*pop(t,a),k,hot?COL.yellow:COL.cream,t>tP?(hot?'fear':'sly'):'gasp',t);chip(c,['BHAI','BEST FRIEND','GYM WALA'][i],X,Y+152,54,COL.ink,hot?COL.yellow:COL.cream,pop(t,a+.05));
      if(t>tQ)chip(c,'?',X+88,Y-108,80,COL.yellow,COL.ink,pop(t,tQ+i*.06),.12);});
    chip(c,'PAPA KO',-205,-690,112,COL.ink,COL.cream,1-io((t-tP+.15)/.15),-.03);chip(c,'KISNE BATAYA?',60,-535,128,COL.yellow,COL.ink,1-io((t-tP+.15)/.15),-.03);
    chip(c,'DIN 5',-330,-640,132,COL.ink,COL.yellow,pop(t,tP+.12),-.06);
  }
  // colours of the waves in the recap
  const WAVE=[COL.cream,COL.yellow,'#FFB347',COL.coral,'#E0408A','#A03BD0','#5C2FB8'];
  function map(c:Cx,t:number){
    const [cx,cy,z]=cam(t);c.save();c.scale(z,z);c.translate(-cx,-cy);
    const chain=t>tC,recap=t>tE;
    // lines
    for(const [a,b] of EDG){const A=POS[a],B=POS[b];line(c,[A,B],9,chain&&!recap?'rgba(255,243,220,.16)':'rgba(255,243,220,.36)');}
    // the news along the lines
    if(!recap)for(let i=0;i<30;i++)if(TOLD[i]>=0&&t>DT[DAY[i]]&&DAY[i]<=5&&t>tB){const u=io((t-DT[DAY[i]])/(arr(i)-DT[DAY[i]])),A=POS[TOLD[i]],B=POS[i],e=[lerp(A[0],B[0],u),lerp(A[1],B[1],u)];
      c.globalAlpha=chain?.28:1;line(c,[A,e],13,COL.yellow);c.globalAlpha=1;if(u<1){c.fillStyle='#FFFFFF';c.beginPath();c.arc(e[0],e[1],19,0,7);c.fill();}}
    if(t>q('b1',.5)&&t<DT[1])for(const f of NB(27)){const A=POS[27],B=POS[f];c.save();c.setLineDash([4,22]);line(c,[A,B],12,COL.yellow);c.restore();for(let i=0;i<2;i++){const u=((t-q('b1',.5))*1.5+i/2)%1;c.fillStyle='#FFFFFF';c.beginPath();c.arc(lerp(A[0],B[0],u),lerp(A[1],B[1],u),13,0,7);c.fill();}}
    // a try at someone who knows already
    if(t>cue.b3[0]-.05&&t<DT[3])EDG.forEach(([a,b],i)=>{if(DAY[a]>2||DAY[b]>2||(a===23&&b===28)||TOLD[a]===b||TOLD[b]===a)return;const u=cl((t-cue.b3[0]-.2-.1*rnd(i))/.4),A=POS[a],B=POS[b],m=[(A[0]+B[0])/2,(A[1]+B[1])/2];
      for(const P of[A,B]){const k=eo(u);line(c,[P,[lerp(P[0],m[0],k),lerp(P[1],m[1],k)]],11,COL.cream);}cross(c,m[0],m[1],24,back((t-q('b3',.45)-.1*rnd(i))/.2));});
    // routes flicker
    if(t<tB+.1){const n=Math.max(0,(t-tM-.2)/.17),k=Math.floor(n);for(let j=Math.max(0,k-2);j<=k;j++){const R=ROUTES[j%ROUTES.length],u=(j===k?n-k:1)*(R.length-1);c.globalAlpha=j===k?1:.45;
        const pts=R.slice(0,Math.floor(u)+1).map(i=>POS[i]);const f=Math.floor(u);if(f<R.length-1)pts.push([lerp(POS[R[f]][0],POS[R[f+1]][0],u-f),lerp(POS[R[f]][1],POS[R[f+1]][1],u-f)]);
        line(c,pts,20,COL.ink);line(c,pts,13,[COL.yellow,COL.coral,COL.cream][j%3]);}c.globalAlpha=1;}
    // the chain, found backwards
    if(chain&&!recap)for(let k=1;k<=5;k++){const a=chainAt(k),u=io((t-a+.12)/.3);if(u<=0)continue;const A=POS[CH[k-1]],B=POS[CH[k]],e=[lerp(A[0],B[0],u),lerp(A[1],B[1],u)];line(c,[A,e],30,COL.ink);line(c,[A,e],18,COL.yellow);}
    // a shorter way that is not there
    if(t>q('d1',.34)&&t<tE){const A=POS[27],B=POS[2],u=io((t-q('d1',.34))/.5);c.save();c.setLineDash([26,24]);c.lineWidth=16;c.strokeStyle=COL.cream;c.lineCap='butt';c.beginPath();for(let i=0;i<=24*u;i++){const v=i/24,x=lerp(A[0],B[0],v)-Math.sin(v*Math.PI)*330,y=lerp(A[1],B[1],v);i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();c.restore();}
    if(t>arr(2)&&t<tC)for(let i=0;i<3;i++){const u=((t-arr(2))*1.5+i/3)%1;c.globalAlpha=1-u;c.strokeStyle=COL.coral;c.lineWidth=12;c.beginPath();c.arc(POS[2][0],POS[2][1],70+u*120,0,7);c.stroke();c.globalAlpha=1;}
    // people
    for(let i=0;i<30;i++){const [x,y]=POS[i],on=t>=arr(i)&&t>tB,k=CH.indexOf(i),found=chain&&(k===0||(k>0&&t>chainAt(k)+.02)),kind=KIND[i];
      let bg=GREY,mood:Mood='calm',s=.84,ring:string|undefined;const age=t-arr(i);
      if(i===27){bg=COL.cream;mood=t<tC?'fear':'gasp';if(t>tB&&t<DT[1])s=.84*(1+.08*Math.sin(t*9));}
      if(on&&i!==27){bg=COL.coral;mood='gasp';s=.84*(1+.45*Math.max(0,1-age/.3));}
      if(i===2){s*=1.22;if(on)mood='angry';else mood='calm';}
      if(chain&&!recap){if(found){bg=COL.yellow;s*=1.12;mood=i===2?'angry':i===23?'fear':i===27?'gasp':'calm';}else {bg='#4A5CF0';}}
      if(recap){const r=tE+.55+DAY[i]*.42,o=t>r;bg=o?WAVE[DAY[i]]:'#4A5CF0';mood='calm';s=.84*(1+(o?.4*Math.max(0,1-(t-r)/.3):0)+(t>tE+3.4?.13*Math.max(0,Math.sin(t*8-DAY[i]*.9)):0));}
      const hide=chain&&!recap&&!found;c.globalAlpha=hide?.4:1;
      if(recap){c.fillStyle=COL.ink;c.beginPath();c.arc(x,y,56*s,0,7);c.fill();c.fillStyle=bg;c.beginPath();c.arc(x,y,50*s,0,7);c.fill();if(t>tE+.55+DAY[i]*.42)text(c,i===27?'TUM':''+DAY[i],x,y,i===27?40:62,DAY[i]>=4?COL.cream:COL.ink);}
      else face(c,x,y,s,kind??'p',bg,mood,t+i,ring);
      c.globalAlpha=1;
      // names: the three suspects stay marked while the days are counted
      const sus=[26,23,28].includes(i),sy=(y+72-cy)*z,sx=(x-cx)*z,seen=!chain||t>tD+.2||(sy>-300&&sy<440&&Math.abs(sx)<370);
      if(!recap&&seen&&(!chain||found)&&(i===27||i===2||(sus&&t<tC)||(sus&&found)||(chain&&found&&k>0))&&!(t>q('d1',.34)&&t<tE&&k<0))
        chip(c,NAME[i],x,y+(i===2?92:72),i===2||i===27?44:34,COL.ink,sus&&!found?COL.yellow:COL.cream,chain&&k>0&&k<5?pop(t,chainAt(k)+.05):1);
      if(sus&&t>tM&&t<tC)chip(c,'?',x+56,y-26,40,COL.yellow,COL.ink,1+.12*Math.sin(t*8+i));
      if(t>tD+.1&&!recap&&k>=0&&k<5)chip(c,''+(5-k),x-74,y+4,50,COL.cream,COL.ink,pop(t,tD+.15+(5-k)*.14));
    }
    if(t>q('d1',.55)&&t<tE)cross(c,-305,-20,62,back((t-q('d1',.55))/.22)*(1+.1*Math.sin(t*9)),24);
    c.restore();
    const cover=Math.max(io((t-tB)/.3)*(1-io((t-DT[1]+.3)/.3)),io((t-tC)/.3)*(1-io((t-tD)/.3)));   // a calm strip behind the headline while the camera is close
    if(cover>0){const g=c.createLinearGradient(0,-430,0,-330);g.addColorStop(0,COL.blue);g.addColorStop(1,'rgba(27,52,242,0)');c.globalAlpha=cover;c.fillStyle=g;c.fillRect(-540,-960,1080,640);c.globalAlpha=1;}
  }
  function words(c:Cx,t:number){
    // a3
    const n=Math.min(60109,Math.pow(60109,cl((t-tM-.1)/(q('a3',.44)-tM-.1))));
    if(t<tB){chip(c,inr(n)+' RAASTE',0,-660,150,COL.ink,COL.yellow,pop(t,tM+.05,q('a3',.68)),-.015);chip(c,'1 SAWAAL',0,-660,190,COL.yellow,COL.ink,pop(t,q('a3',.69),tB)*(1+.04*Math.sin(t*12)),.02);}
    // b1: the rule
    chip(c,'AAJ PATA CHALA',-90,-680,124,COL.ink,COL.cream,pop(t,q('b1',.14),DT[1]-.05),-.02);chip(c,'KAL SABKO BATAYA',30,-505,120,COL.coral,COL.cream,pop(t,q('b1',.5),DT[1]-.05),.015);
    // days
    const N=[1,3,6,6,5,5];for(let d=1;d<=5;d++){const a=DT[d]-.04,b=d<5?DT[d+1]-.06:tC;const cut=d===2?cue.b3[0]-.05:b;
      chip(c,'DIN '+d,-215,-660,158,COL.ink,COL.yellow,pop(t,a,b),-.02);if(t<cut)chip(c,d===5?'PAPA!':(d===1?'':'+')+N[d]+(d===1?' LOG':' AUR'),205,-660,124,COL.coral,COL.cream,pop(t,a+.12,cut),.03);}
    chip(c,'PATA HAI? SKIP',235,-660,68,COL.coral,COL.cream,pop(t,cue.b3[0],DT[3]-.06),.02);
    // the question
    if(t>tC&&t<tD){chip(c,'SABSE PEHLE',-150,-690,104,COL.ink,COL.cream,pop(t,q('c1',.36),ASK[3]-.1),-.02);chip(c,'KISNE BATAYA?',20,-545,130,COL.yellow,COL.ink,pop(t,q('c1',.62),ASK[3]-.1)*(1+(ASK.some(a=>t>a-.3&&t<a)?.06:0)),-.02);
      chip(c,'BEST FRIEND!',0,-630,176,COL.yellow,COL.ink,pop(t,ASK[3]+.12,tD)*(1+.03*Math.sin(t*14)),-.03);
      const f=t-ASK[3]-.12;if(f>0&&f<1.6)for(let i=0;i<70;i++){const a=rnd(i)*TAU,v=260+rnd(i,2)*640;c.save();c.translate(Math.cos(a)*v*eo(f),-120+Math.sin(a)*v*eo(f)+f*f*380);c.rotate(f*9+i);c.globalAlpha=1-cl((f-1.1)/.5);c.fillStyle=[COL.yellow,COL.cream,COL.coral][i%3];c.fillRect(-15,-9,30,18);c.restore();}}
    // shortest
    chip(c,'SABSE CHHOTA: 5 KADAM',0,-660,96,COL.ink,COL.yellow,pop(t,tD+.1,q('d1',.34)),-.015);
    chip(c,'ISSE CHHOTA?',0,-660,146,COL.cream,COL.ink,pop(t,q('d1',.35),q('d1',.56)),.015);
    chip(c,'PAPA KO DIN 5 SE PEHLE',0,-712,76,COL.ink,COL.cream,pop(t,q('d1',.57),tE));chip(c,'PATA CHAL JAATA',0,-595,104,COL.coral,COL.cream,pop(t,q('d1',.72),tE),-.015);
    // BFS
    if(t>tE&&t<tG+.3){const k=io((t-q('e1',.27))/.3);chip(c,'BFS',lerp(0,-335,k),lerp(-120,-655,k),lerp(420,170,k),COL.yellow,COL.ink,pop(t,tE+.05,tG+.3),-.03);
      chip(c,'BREADTH FIRST SEARCH',lerp(0,160,k),lerp(190,-655,k),lerp(96,60,k),COL.ink,COL.cream,pop(t,tE+.2,q('e1',.7)));
      const c0=DAY.filter(d=>t>tE+.55+d*.42).length;chip(c,`${c0} LOG, ${c0} CHECK`,175,-655,80,COL.ink,COL.yellow,pop(t,q('e1',.72),tG+.3));}
  }
  // ---------- quiz
  function house(c:Cx,x:number,y:number,s:number,wall:string,lit:boolean,ask=false){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.lineWidth=9;c.strokeStyle=COL.ink;
    c.beginPath();c.moveTo(-44,-8);c.lineTo(-44,46);c.lineTo(44,46);c.lineTo(44,-8);c.closePath();c.stroke();c.fillStyle=wall;c.fill();c.beginPath();c.moveTo(-60,-6);c.lineTo(0,-56);c.lineTo(60,-6);c.closePath();c.stroke();c.fillStyle=lit?COL.coral:COL.deep;c.fill();if(ask)text(c,'?',0,20,50,COL.coral);else{c.fillStyle=lit?COL.coral:COL.ink;c.fillRect(-12,12,24,34);}c.restore();}
  function quiz(c:Cx,t:number){
    c.fillStyle=COL.coral;c.fillRect(-540,-960,1080,1920);c.fillStyle='rgba(11,15,46,.12)';for(let i=0;i<6;i++){c.fillRect(-540,-372+i*160,1080,10);c.fillRect(-447+i*176,-420,10,880);}
    const X=(i:number)=>(i%5-2)*176,Y=(i:number)=>-290+Math.floor(i/5)*160,tc=q('g1',.55),go=[q('g2',.08),q('g2',.17),q('g2',.26),q('g2',.33)],nb=[7,17,13,11];
    for(let i=0;i<25;i++){const a=tG+.15+i*.03,j=nb.indexOf(i),on=(i===12&&t>tc)||(j>=0&&t>go[j]+.18);const w=t>q('g2',.62)&&!on?Math.sin(t*10-QZ[i]*1.2)*7:0;house(c,X(i),Y(i)+w,(j>=0&&on?1.02+.3*Math.max(0,1-(t-go[j]-.18)/.3):i===12&&t>tc?1.1+.05*Math.sin(t*8):1)*pop(t,a),on?COL.yellow:COL.cream,on,t>q('g2',.62)&&!on);}
    nb.forEach((n,j)=>{const u=eo((t-go[j])/.22);if(t<go[j])return;const A=[X(12),Y(12)],B=[X(n),Y(n)],dx=Math.sign(B[0]-A[0]),dy=Math.sign(B[1]-A[1]),s=[A[0]+dx*58,A[1]+dy*52],e=[A[0]+dx*lerp(58,118,u),A[1]+dy*lerp(52,106,u)];
      line(c,[s,e],24,COL.ink);line(c,[s,e],12,COL.yellow);const h=[e[0],e[1]];c.fillStyle=COL.yellow;c.strokeStyle=COL.ink;c.lineWidth=7;c.beginPath();c.moveTo(h[0]+dx*20,h[1]+dy*20);c.lineTo(h[0]-dy*20,h[1]-dx*20);c.lineTo(h[0]+dy*20,h[1]+dx*20);c.closePath();c.stroke();c.fill();});
    chip(c,'5 x 5 GHAR',0,-640,170,COL.ink,COL.yellow,pop(t,q('g1',.2),q('g1',.54)),-.02);chip(c,'RAAZ YAHAN HAI',0,-640,138,COL.ink,COL.yellow,pop(t,q('g1',.55),cue.g2[0]-.03),-.02);
    chip(c,'1 DIN = 1 GHAR AAGE',0,-680,108,COL.ink,COL.cream,pop(t,cue.g2[0],q('g2',.6)));chip(c,'TIRCHHA NAHI',0,-530,92,COL.cream,COL.ink,pop(t,q('g2',.38),q('g2',.6)),.015);
    chip(c,'SABKO PATA:',-130,-695,104,COL.ink,COL.cream,pop(t,q('g2',.62)));chip(c,'KITNE DIN?',40,-540,150,COL.ink,COL.yellow,pop(t,q('g2',.79))*(1+.03*Math.sin(t*9)),-.02);
  }
  view.add(<Draw fn={c=>{const t=time();
    if(t<tM+.35)hook(c,t);
    if(t>=tM&&t<tG+.4){const p=eo((t-tM)/.32);c.save();if(p<1){c.beginPath();c.arc(0,-60,1250*p,0,7);c.clip();c.fillStyle=COL.blue;c.fillRect(-540,-960,1080,1920);}map(c,t);words(c,t);c.restore();}
    if(t>=tG){const p=eo((t-tG)/.32);c.save();c.beginPath();c.rect(-540,960-1920*p,1080,1920*p);c.clip();quiz(c,t);c.restore();}
  }}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
