import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end,WL:number[][]=cue.walls,RING:number[][]=cue.ring,P:number[][]=cue.P,GO:number[][]=cue.go,MK:number[]=cue.marks,LAP:number[]=cue.lap,S0:number[]=cue.s,EX:number[]=cue.ex;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,GREEN='#58D66B',WOOL='#FF4FA0',U=132,X=(x:number)=>(x-3)*U,Y=(y:number)=>-300+y*U;
const CAP:Cap[]=[
 ['a1',0,'*BHOOL BHULAIYA* MEIN KHO GAYE?'],['a1',.48,'DOST BOLA'],['a1',.65,'*HAMESHA RIGHT MUDO*'],
 ['a2',0,'EK CHAKKAR'],['a2',.34,'DO CHAKKAR'],['a2',.67,'*TEEN CHAKKAR!*'],
 ['a3',0,'*DADAJI* BAN JAOGE'],['a3',.42,'PAR YAHAN SE *NAHI NIKLOGE!*'],
 ['b1',0,'KYUNKI YE RAASTA *GOL* HAI'],['b1',.45,'AUR ANDHERE MEIN'],['b1',.68,'HAR MOD *SAME* LAGTA HAI'],
 ['b2',0,'TOH BAG SE NIKALO'],['b2',.48,'*MUMMY KA OON KA GOLA!*'],
 ['b3',0,'EK SIRA *YAHAN BAANDHO*'],['b3',.4,'AUR JO *NAYI GALI* MILE'],['b3',.7,'USMEIN GHUSTE JAO'],
 ['c1',0,'AAGE *BAND?*'],['c1',.3,'OON LAPETO'],['c1',.55,'BAS *PICHHLE MOD* TAK WAPAS'],
 ['c2',0,'AB *DOOSRI GALI*'],['c2',.42,'ARE!'],['c2',.58,'SAAMNE *APNA HI OON?*'],
 ['c3',0,'*PAKDA GAYA!*'],['c3',.25,'YAHI THA WO *GOL CHAKKAR*'],['c3',.66,'PHIR LAPETO, WAPAS'],
 ['c4',0,'EK AUR NAYI GALI'],['c4',.52,'AUR...'],['c4',.76,'*BAHAR!*'],
 ['d1',0,'ISE KEHTE HAIN *DFS*'],['d1',.42,'*ANDAR TAK* JAO'],['d1',.62,'PHASO, TOH BAS *EK MOD PEECHE*'],
 ['d2',0,'KOI GALI *2 BAAR* SE ZYADA NAHI'],['d2',.52,'TOH RAASTA HAI'],['d2',.74,'TOH *MILEGA HI!*'],
 ['g1',0,'AB TUM'],['g1',.13,'*7 KAMRE,* A SE SHURU'],['g1',.48,'*DFS* SE CHALO'],['g1',.7,'HAR BAAR *PEHLE BAAYEN*'],
 ['g2',0,'A *PEHLA* KAMRA'],['g2',.42,'TOH *5VA NAYA* KAMRA'],['g2',.78,'*KAUNSA?*'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string)=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign='center';c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:a<=0?1-io((t-b+.12)/.12):back((t-a)/.22)*(1-io((t-b+.12)/.12));
const line=(c:Cx,p:number[][],w:number,col:string)=>{if(p.length<2)return;c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
function woolball(c:Cx,x:number,y:number,r:number,rot:number){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,r*1.12,0,7);c.fill();c.fillStyle=WOOL;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.clip();c.lineCap='round';
  for(const [rt,n0,n1] of [[.5,-4,4],[-.9,-1,4],[2.1,1,4]] as number[][]){c.save();c.rotate(rt);if(n0>-4){c.fillStyle=WOOL;c.beginPath();c.ellipse(0,r*1.05,r*1.1,r*.95,0,0,TAU);c.fill();}for(let i=n0;i<=n1;i++){c.strokeStyle='#B81F68';c.lineWidth=r*.06;c.beginPath();c.moveTo(-r*1.1,i*r*.22);c.quadraticCurveTo(0,i*r*.22-r*.32,r*1.1,i*r*.22);c.stroke();}c.restore();}
  c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(-r*.35,-r*.4,r*.22,0,7);c.fill();c.restore();}
type Mood='ok'|'worry'|'gasp'|'happy';
// the lost one: a head with a torch cap; age 0..1 grows a white beard
function hero(c:Cx,x:number,y:number,s:number,mood:Mood,age:number,t:number,look=0){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap='round';
  if(age>0){c.fillStyle='#FFFFFF';c.strokeStyle=COL.ink;c.lineWidth=7;c.beginPath();c.moveTo(-47,6);c.quadraticCurveTo(-52,40+age*40,-14,48+age*62);c.quadraticCurveTo(0,60+age*78,14,48+age*62);c.quadraticCurveTo(52,40+age*40,47,6);c.closePath();c.stroke();c.fill();}
  c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,57,0,7);c.fill();c.fillStyle='#F2B78A';c.beginPath();c.arc(0,0,50,0,7);c.fill();
  if(age>0){c.save();c.beginPath();c.arc(0,0,50,0,7);c.clip();c.globalAlpha=cl(age*1.6);c.fillStyle='#FFFFFF';c.beginPath();c.moveTo(-55,8);c.quadraticCurveTo(-26,22,0,12);c.quadraticCurveTo(26,22,55,8);c.lineTo(55,60);c.lineTo(-55,60);c.fill();c.restore();}
  c.fillStyle=COL.coral;c.strokeStyle=COL.ink;c.lineWidth=6;c.beginPath();c.arc(0,-12,48,Math.PI,0);c.closePath();c.fill();c.stroke();
  c.fillStyle='#FFFFFF';c.beginPath();c.arc(0,-38,13,0,7);c.fill();c.stroke();
  const big=mood==='gasp'||mood==='worry';for(const e of[-17,17]){if(big){c.fillStyle='#FFFFFF';c.beginPath();c.arc(e,4,11,0,7);c.fill();c.fillStyle=COL.ink;c.beginPath();c.arc(e+look*4,4,5.5,0,7);c.fill();}else{c.fillStyle=COL.ink;c.beginPath();c.arc(e+look*4,4,6.5,0,7);c.fill();}
    if(age>.4){c.strokeStyle='#FFFFFF';c.lineWidth=7;c.beginPath();c.moveTo(e-9,-8);c.lineTo(e+9,-8);c.stroke();}}
  c.strokeStyle=c.fillStyle=COL.ink;c.lineWidth=6;c.beginPath();
  if(mood==='gasp'){c.ellipse(0,29,8,9,0,0,7);c.fill();}else if(mood==='happy'){c.arc(0,20,16,.15,Math.PI-.15);c.closePath();c.fill();}else if(mood==='worry'){c.arc(0,38,11,Math.PI+.4,-.4);c.stroke();}else{c.moveTo(-11,26);c.lineTo(11,26);c.stroke();}
  c.restore();}
function friend(c:Cx,x:number,y:number,s:number,t:number){if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,57,0,7);c.fill();c.fillStyle='#8FA0F5';c.beginPath();c.arc(0,0,50,0,7);c.fill();c.fillStyle=COL.ink;c.beginPath();c.arc(0,-8,50,Math.PI*1.05,Math.PI*1.95);c.quadraticCurveTo(0,-40,-48,-16);c.fill();
  c.fillRect(-34,-8,28,15);c.fillRect(6,-8,28,15);c.fillRect(-8,-6,16,5);c.strokeStyle=COL.ink;c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-10,26);c.quadraticCurveTo(8,32+Math.sin(t*16)*3,18,20);c.stroke();c.restore();}
const arrow=(c:Cx,x:number,y:number,a:number,s:number,col:string)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.beginPath();c.moveTo(34,0);c.lineTo(-4,-34);c.lineTo(-4,-13);c.lineTo(-34,-13);c.lineTo(-34,13);c.lineTo(-4,13);c.lineTo(-4,34);c.closePath();c.lineWidth=12;c.lineJoin='round';c.strokeStyle=COL.ink;c.stroke();c.fillStyle=col;c.fill();c.restore();};

export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);
  const tA3=cue.a3[0],tB=cue.b1[0]-.12,tB2=cue.b2[0]-.1,tB3=cue.b3[0]-.05,tC4=cue.c4[0],tOUT=GO[4][1],tD=cue.d1[0]-.12,tD2=cue.d2[0]-.08,tG=cue.g1[0]-.2;
  // laps of the always-right walker
  const lap=(t:number)=>{if(t<=LAP[1])return Math.pow(t/LAP[1],.96);if(t<=LAP[2])return 1+(t-LAP[1])/(LAP[2]-LAP[1]);if(t<=LAP[3])return 2+(t-LAP[2])/(LAP[3]-LAP[2]);const u=t-LAP[3];return 3+1.5*u+.5*Math.min(u,1.6)*u*.9;};
  const L3=lap(tB-.05),ringAt=(l:number)=>{const n=RING.length,f=((l%1)+1)%1*n,i=Math.floor(f)%n,u=io((f-Math.floor(f))),a=RING[i],b=RING[(i+1)%n];return [lerp(X(a[0]),X(b[0]),u),lerp(Y(a[1]),Y(b[1]),u),Math.atan2(b[1]-a[1],b[0]-a[0])];};
  // depth-first walk: how many steps are done
  const prog=(t:number)=>{let k=0;for(const [a,b,i,j] of GO)if(t>=a)k=lerp(i,j,cl((t-a)/(b-a)));return k;};
  const stackAt=(k:number)=>{const st:number[][]=[[P[0][0],P[0][1]]],dead:number[][]=[],f=Math.floor(k+1e-6);for(let i=1;i<=f;i++){if(P[i][2])st.push([P[i][0],P[i][1]]);else dead.push(st.pop()!);}
    const top=st[st.length-1],pts=st.map(p=>[X(p[0]),Y(p[1])]);let pos=[X(top[0]),Y(top[1])];const u=k-f;if(u>1e-4&&f<P.length-1){const n=P[f+1],e=[lerp(X(top[0]),X(n[0]),u),lerp(Y(top[1]),Y(n[1]),u)];if(n[2])pts.push(e);else pts[pts.length-1]=e;pos=e;}
    return {pts,pos,dead};};
  const CAM:[number,number[]][]=[[0,[-264,146,1.62]],[tB2,[0,30,1]]];
  const cam=(t:number)=>{let v=CAM[0][1];for(const [a,k] of CAM){if(t<a)break;const p=a?io((t-a)/.5):1;v=v.map((x,i)=>lerp(x,k[i],p));}return v;};
  function maze(c:Cx,t:number){
    const [cx,cy,z]=cam(t);c.save();c.beginPath();const free=t>tC4;c.rect(-540,free?-960:-436,1080,free?1920:896);c.clip();
    c.translate(0,20);c.scale(z,z);c.translate(-cx,-cy);if(z<=1.001)c.translate(0,10);
    const day=t>tOUT?io((t-tOUT)/.4):0;
    c.fillStyle='#2338C9';c.fillRect(X(-.5),Y(-.5),7*U,6*U);
    for(let x=0;x<7;x++)for(let y=0;y<6;y++)if((x+y)%2){c.fillStyle='rgba(11,15,46,.16)';c.fillRect(X(x-.5),Y(y-.5),U,U);}
    const hook=t<tB2,k=t<tB3?0:t<tD?prog(t):lerp(0,P.length-1,cl((t-tD-.55)/(cue.d1[1]-tD-.6))),w=stackAt(k);
    // the ring
    const g=hook?1:t>GO[2][1]&&t<GO[3][0]+.2?back((t-GO[2][1]-.05)/.25):0;
    if(g>0){const on=hook?(t<tB?.35+.2*Math.sin(t*6):1):1,pts=[...RING,RING[0]].map(p=>[X(p[0]),Y(p[1])]);c.globalAlpha=cl(on*g)*.85;line(c,pts,hook?46:50,t<tB?COL.coral:COL.yellow);c.globalAlpha=1;
      if(hook&&t>tB&&t<q('b1',.45))for(let i=0;i<5;i++){const r=ringAt(i/5+t*.22);arrow(c,r[0],r[1],r[2],.62,COL.cream);}}
    // finished alleys
    if(!hook)for(const d of w.dead){const x=X(d[0]),y=Y(d[1]);c.fillStyle='rgba(11,15,46,.55)';c.fillRect(x-U/2,y-U/2,U,U);for(const [l,q2] of [[22,COL.ink],[11,COL.coral]] as [number,string][]){line(c,[[x-20,y-20],[x+20,y+20]],l,q2);line(c,[[x+20,y-20],[x-20,y+20]],l,q2);}}
    // walls
    for(const [lw,col] of [[30,COL.ink],[17,COL.cream]] as [number,string][])for(const s of WL)line(c,[[X(s[0]),Y(s[1])],[X(s[2]),Y(s[3])]],lw,col);
    // way out
    if(z<1.3){const by=1+.05*Math.sin(t*6);c.globalAlpha=cl((1.3-z)/.3);const x=X(EX[0]),y=Y(EX[1]);c.fillStyle='rgba(88,214,107,.45)';c.fillRect(x-U/2+9,y-U/2-6,U-18,40);if(t<GO[4][0])chip(c,'EXIT',x,y-U/2-38,46,GREEN,COL.ink,by);c.globalAlpha=1;}
    // wool on the floor
    if(!hook){const out=t>tOUT&&t<tD?eo((t-tOUT)/.35):0,pts=w.pts.slice();if(out)pts.push([X(EX[0]),Y(EX[1])-out*150]);if(t>tB3){line(c,pts,30,COL.ink);line(c,pts,18,WOOL);
        c.setLineDash([10,14]);line(c,pts,5,'#FFC1DE');c.setLineDash([]);const kz=back((t-tB3-.15)/.25);c.save();c.translate(X(S0[0]),Y(S0[1]));c.scale(kz,kz);c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,27,0,7);c.fill();c.fillStyle=WOOL;c.beginPath();c.arc(0,0,19,0,7);c.fill();c.restore();}
      if(t>GO[2][1]&&t<GO[3][0]){const u=(t-GO[2][1])*1.6%1;c.globalAlpha=1-u;c.strokeStyle='#FFFFFF';c.lineWidth=13;c.beginPath();c.arc(X(S0[0]),Y(S0[1]),30+u*70,0,7);c.stroke();c.globalAlpha=1;}
      if(g>0)for(let i=0;i<5;i++){const v=ringAt(i/5+t*.22);arrow(c,v[0],v[1],v[2],.6,COL.yellow);}
      const pos=out?[X(EX[0]),Y(EX[1])-out*150]:w.pos;const stuck=t>GO[0][1]&&t<GO[1][0],own=t>GO[2][1]&&t<GO[3][0],mv=GO.some(([a,b])=>t>a&&t<b);
      if(stuck){const sh=1-cl((t-GO[0][1])/.4),x=X(P[MK[0]][0]),y=Y(P[MK[0]][1]);c.globalAlpha=.75;c.strokeStyle=COL.coral;c.lineWidth=16+sh*14;c.lineCap='round';c.beginPath();c.moveTo(x-U/2,y+U/2);c.lineTo(x+U/2,y+U/2);c.lineTo(x+U/2,y-U/2);c.lineTo(x-U/2,y-U/2);c.stroke();c.globalAlpha=1;}
      if(t<tD2){const hop=mv?Math.abs(Math.sin(t*15))*9:0;const s=out?lerp(.92,1.7,out):.92;woolball(c,pos[0]+44*s,pos[1]+34*s-hop,26*s*(t<tB3-.2?io((t-tB2-1.7)/.3):1),k*1.4);hero(c,pos[0],pos[1]-hop,s,out||t>tD?'happy':stuck||own?'gasp':'ok',0,t);
        if(t>tB3&&t<GO[0][0]+.25){const u=(t-tB3)/(GO[0][0]-tB3),kx=pos[0],ky=Y(S0[1])+38,z=back((t-tB3-.1)/.3)*(1-cl((t-GO[0][0])/.25)),pull=.75+.25*Math.sin(u*TAU*2.5);c.save();c.translate(kx,ky);c.scale(1.15*z,1.15*z);for(const [l,col] of [[20,COL.ink],[11,WOOL]] as [number,string][]){c.strokeStyle=col;c.lineWidth=l;c.lineCap='round';for(const d of[-1,1]){c.beginPath();c.ellipse(d*30*pull,-6,24*pull,15,d*.35,0,TAU);c.stroke();c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d*20,16,d*34*pull,34);c.stroke();}}c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,17,0,7);c.fill();c.fillStyle='#FFC1DE';c.beginPath();c.arc(0,0,11,0,7);c.fill();c.restore();}
        if(own)chip(c,'!',pos[0]-62,pos[1]-58,70,COL.yellow,COL.ink,back((t-GO[2][1])/.2));}
    }else{const l=t<tB?lap(t):L3,r=t<tB?ringAt(l):ringAt(lerp(L3,Math.ceil(L3),io((t-tB)/.4))),age=t<tA3?0:t<tB?cl((t-tA3)/1.5):1-io((t-tB)/.5),near=t>q('b1',.42);
      for(let i=10;i>0&&t<tB;i--){const p=ringAt(Math.max(0,lap(Math.max(0,t-i*.02))));c.globalAlpha=.16*(1-i/11);c.fillStyle=COL.yellow;c.beginPath();c.arc(p[0],p[1],44,0,7);c.fill();}c.globalAlpha=1;
      if(near){const a=cl((t-q('b1',.42))/.3),gr=c.createRadialGradient(r[0],r[1],50,r[0],r[1],190);gr.addColorStop(0,'rgba(11,15,46,0)');gr.addColorStop(1,'rgba(11,15,46,.93)');c.globalAlpha=a;c.fillStyle=gr;c.fillRect(-1600,-1600,3200,3200);c.globalAlpha=1;
        for(let i=0;i<5;i++){const p=ringAt(i/5+.1);if(Math.hypot(p[0]-r[0],p[1]-r[1])>110)text(c,'?',p[0],p[1],70+8*Math.sin(t*7+i),COL.yellow);}}
      const hop=t<tB?Math.abs(Math.sin(t*13))*7:0;hero(c,r[0],r[1]-hop,.95,t<LAP[1]-.8?'ok':age>.4?'worry':'gasp',age,t,Math.cos(r[2]));
      if(t<tA3){const a=r[2];arrow(c,r[0]+Math.cos(a)*78,r[1]+Math.sin(a)*78,a,.75,COL.yellow);}}
    // how often each alley was used
    if(t>tD2)cue.uses.forEach((u:number[],i:number)=>{const z2=back((t-tD2-.1-i*.045)/.2);if(z2<=0)return;c.save();c.translate(X(u[0]),Y(u[1]));c.scale(z2,z2);c.fillStyle=COL.ink;c.beginPath();c.arc(0,0,35,0,7);c.fill();c.fillStyle=u[2]===2?COL.yellow:COL.cream;c.beginPath();c.arc(0,0,28,0,7);c.fill();text(c,''+u[2],0,0,42,COL.ink);c.restore();});
    if(day&&t<tD){c.globalAlpha=.25*day*(1-io((t-tD+.25)/.25));c.fillStyle=COL.yellow;c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}
    const dip=1-Math.abs(t-tD)/.17;if(dip>0){c.globalAlpha=cl(dip)*.86;c.fillStyle='#1A1550';c.fillRect(X(-.5)-12,Y(-.5)-200,7*U+24,6*U+212);c.globalAlpha=1;}
    c.restore();
  }
  function words(c:Cx,t:number){
    const T1=-672,T2=-512,I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral;
    const f=t-tOUT;if(f>0&&f<1.4&&t<tD)for(let i=0;i<70;i++){const a=rnd(i)*TAU,v=220+rnd(i,2)*680;c.save();c.translate(X(EX[0])+150+Math.cos(a)*v*eo(f),-420+Math.sin(a)*v*eo(f)+f*f*420);c.rotate(f*9+i);c.globalAlpha=1-cl((f-.9)/.5);c.fillStyle=[COL.yellow,COL.cream,WOOL,GREEN][i%4];c.fillRect(-15,-9,30,18);c.restore();}
    chip(c,'HAMESHA RIGHT?',0,T1,132,YE,I,pop(t,0,LAP[1]-.02),-.02);chip(c,'YAHAN SE NAHI NIKLOGE!',0,T2,96,OR,CR,pop(t,0,LAP[1]-.02),.012);
    friend(c,385,-300,1.25*pop(t,q('a1',.46),LAP[1]+.1),t);if(t>q('a1',.62)&&t<LAP[1])chip(c,'RIGHT!',405,-200,50,CR,I,pop(t,q('a1',.62),LAP[1]),.05);
    const n=t<LAP[1]?0:t<tA3?Math.min(3,Math.floor(lap(t)+.02)):Math.floor(3+Math.pow(9996,cl((t-tA3)/(tB-tA3-.35))));
    if(n&&t<tB){const hit=Math.max(0,1-(t-(LAP[n]??0))/.25);chip(c,'CHAKKAR '+n.toLocaleString('en-IN'),0,T1,132,I,YE,(t<tA3?1+.05*(n<4?hit:0):1)*pop(t,LAP[1],tB),-.02);chip(c,'YAHAN SE NAHI NIKLOGE',0,T2,98,OR,CR,pop(t,q('a3',.42),tB),.012);}
    chip(c,'GOL RAASTA',0,T1+20,160,YE,I,pop(t,tB+.02,q('b1',.44)),-.02);chip(c,'KAUNSA MOD?',0,T1+20,150,I,CR,pop(t,q('b1',.45),tB2),.02);
    if(t>tB2&&t<tB3+.1){const a=q('b2',.48),u=back((t-a)/.3),e=io((t-cue.b2[1]+.05)/.35);if(t>a)woolball(c,lerp(0,X(S0[0])+40,e),lerp(-40,Y(S0[1])+54,e),lerp(250,24,e)*u,t*1.3);chip(c,'BAG MEIN KYA HAI?',0,T1+20,120,I,CR,pop(t,tB2+.05,a),-.02);chip(c,'OON KA GOLA',0,T1+20,160,WOOL,CR,pop(t,a,tB3),-.02);}
    chip(c,'1. BAANDHO',0,T1+20,150,WOOL,CR,pop(t,tB3+.02,GO[0][0]),-.02);chip(c,'2. NAYI GALI? ANDAR',0,T1+20,118,YE,I,pop(t,GO[0][0]+.02,GO[0][1]),.015);
    chip(c,'RAASTA BAND!',0,T1+20,150,OR,CR,pop(t,GO[0][1]+.02,GO[1][0]),-.03);chip(c,'3. PICHHLE MOD TAK WAPAS',0,T1+20,88,CR,I,pop(t,GO[1][0]+.02,GO[2][0]),.015);
    chip(c,'NAYI GALI? ANDAR',0,T1+20,130,YE,I,pop(t,GO[2][0]+.02,GO[2][1]),-.015);chip(c,'APNA HI OON!',0,T1+20,160,WOOL,CR,pop(t,GO[2][1]+.02,cue.c3[0]),.02);
    chip(c,'GOL CHAKKAR PAKDA!',0,T1+20,114,YE,I,pop(t,cue.c3[0],GO[3][0]),-.02);chip(c,'PICHHLE MOD TAK WAPAS',0,T1+20,94,CR,I,pop(t,GO[3][0]+.02,GO[4][0]),.015);
    chip(c,'NAYI GALI? ANDAR',0,T1+20,130,YE,I,pop(t,GO[4][0]+.02,tOUT),-.015);chip(c,'BAHAR!',90,T1+20,178,GREEN,I,pop(t,tOUT,tD)*(1+.03*Math.sin(t*14)),-.03);
    chip(c,'DFS',-318,T1+20,175,YE,I,pop(t,tD+.05,tD2),-.03);chip(c,'DEPTH FIRST SEARCH',165,T1-30,62,I,CR,pop(t,tD+.25,tD2));
    chip(c,'ANDAR TAK JAO',165,T1+75,84,WOOL,CR,pop(t,q('d1',.42),q('d1',.61)));chip(c,'1 MOD PEECHE',165,T1+75,84,OR,CR,pop(t,q('d1',.62),tD2));
    chip(c,'HAR GALI: 1 YA 2 BAAR',0,T1+20,112,I,YE,pop(t,tD2+.05,q('d2',.5)),-.015);chip(c,'RAASTA MILEGA HI!',0,T1+20,122,GREEN,I,pop(t,q('d2',.52),tG+.2),.015);
  }
  const RM:[string,number,number][]=[['A',0,-300],['B',-245,-60],['C',245,-60],['D',-375,190],['E',-125,190],['F',125,190],['G',375,190]];
  function quiz(c:Cx,t:number){
    c.fillStyle=COL.coral;c.fillRect(-540,-960,1080,1920);c.fillStyle='rgba(11,15,46,.10)';for(let i=0;i<7;i++)for(let j=0;j<12;j++)if((i+j)%2)c.fillRect(-540+i*160,-960+j*160,160,160);
    const R=(n:string)=>RM.find(r=>r[0]===n)!;
    for(const e of ['AB','AC','BD','BE','CF','CG']){const a=R(e[0]),b=R(e[1]);line(c,[[a[1],a[2]],[b[1],b[2]]],64,COL.ink);line(c,[[a[1],a[2]],[b[1],b[2]]],42,'#2338C9');}
    const ask=t>q('g2',.4),lf=t>q('g1',.68)&&t<cue.g2[0]+.1;
    RM.forEach(([n,x,y],i)=>{const z=pop(t,tG+.05+i*.04)*(ask&&i?1+.06*Math.max(0,Math.sin(t*9-i*.9)):1),A=n==='A';c.save();c.translate(x,y);c.scale(z,z);c.fillStyle=COL.ink;c.beginPath();c.roundRect(-88,-88,176,176,26);c.fill();c.fillStyle=A?COL.yellow:COL.cream;c.beginPath();c.roundRect(-74,-74,148,148,16);c.fill();text(c,n,0,0,112,COL.ink);c.restore();});
    hero(c,-160,-318+Math.abs(Math.sin(t*6))*-10,1.02*pop(t,tG+.3),'ok',0,t,-1);
    if(t>cue.g2[0])chip(c,'1',102,-372,62,COL.ink,COL.yellow,pop(t,cue.g2[0]));
    if(lf)[['A','B'],['B','D'],['C','F']].forEach(([a,b],i)=>{const p=R(a),r=R(b),u=.5+.06*Math.sin(t*10);arrow(c,lerp(p[1],r[1],u),lerp(p[2],r[2],u),Math.atan2(r[2]-p[2],r[1]-p[1]),1.05*pop(t,q('g1',.68)+i*.08,cue.g2[0]+.1),COL.yellow);});
    chip(c,'DFS: 5VA KAMRA?',0,-670,130,COL.ink,COL.yellow,pop(t,tG+.12)*(ask?1+.03*Math.sin(t*9):1),-.02);
    c.save();const z=pop(t,tG+.3);c.translate(0,-510);c.scale(z,z);c.rotate(.012);chip(c,'PEHLE LEFT',40,0,100,COL.cream,COL.ink);arrow(c,-245,0,Math.PI,1.25,COL.yellow);c.restore();
  }
  view.add(<Draw fn={c=>{const t=time();
    if(t<tG+.4){c.save();const h=[GO[0][1],GO[2][1],tOUT].find(h=>t>=h&&t<h+.3),k=h!==undefined?Math.pow(1-(t-h)/.3,2)*12:0;c.translate(Math.sin(t*95)*k,Math.cos(t*78)*k);
      const gl=c.createRadialGradient(0,20,100,0,20,1000);gl.addColorStop(0,'#3A1B8C');gl.addColorStop(1,COL.ink);c.fillStyle=gl;c.fillRect(-560,-980,1120,1960);maze(c,t);words(c,t);c.restore();}
    if(t>=tG){const p=eo((t-tG)/.3);c.save();c.beginPath();c.arc(X(EX[0]),Y(EX[1]),1700*p,0,7);c.clip();quiz(c,t);c.restore();}
  }}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
