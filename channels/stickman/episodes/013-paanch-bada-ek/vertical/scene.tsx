import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {Pose,Skin,P,mix,run,armTo,burst,dust,floater,figure,mallet,punch,shake,dandi,ting,bandGoon,dog13,scribble} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end,TAU=Math.PI*2,I=COL.ink,CR=COL.cream,YE=COL.yellow,S=.92;
const PAPER='#FFF6DF',GRID='#A9D2F2',BLUE='#1B34F2',SIGN='#1FA97A',HB=['#2F7BFF','#FFB01F','#A24BE0','#2FC48D','#FF4FA3'];
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
// ---------- the sum. A glyph h high with its foot at x,0
const glyph=(c:C2,s:string,h:number,fill:string)=>{c.font='400px Anton';c.textAlign='center';c.textBaseline='alphabetic';const m=c.measureText(s),k=h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent);c.save();c.scale(k,k);c.translate(0,-m.actualBoundingBoxDescent);c.lineJoin='round';c.lineWidth=24/k;c.strokeStyle=I;c.strokeText(s,0,0);c.fillStyle=fill;c.fillText(s,0,0);c.restore();};
/** the > sign, centre at 0,0. flip 1 = >, -1 = < */
const gt=(c:C2,flip:number)=>{c.save();c.scale(flip||.02,1);c.lineCap=c.lineJoin='round';for(const [w,k] of [[64,I],[44,SIGN]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-42,-84);c.lineTo(42,0);c.lineTo(-42,84);c.stroke();}c.restore();};
const SX=-138,SY=-190,FX=-318;
// ---------- Ek Dandi: how much of him we see
const turn=(t:number)=>{let k=1;for(let i=0;i<4;i++){const g=q.GONE[i],b=q.BACK[i],d=q.TURN[i];if(t>g-d&&t<g)k=Math.cos(cl((t-g+d)/d)*Math.PI/2);else if(t>=g&&t<b)k=0;else if(t>=b&&t<b+.18)k=back((t-b)/.18);}return k;};
const HAND:Pose=[-2,2,...armTo(44,-62,1),-14,-6,9,4,-9,-10] as Pose,LOW:Pose=[-30,-6,30,70,-70,-50,74,78,-8,-14],SWING:Pose=[2,0,94,92,80,88,30,-4,-26,-40],SHRUG:Pose=[-8,-10,40,120,-40,-120,8,2,-8,-8],UPH:Pose=[-4,-12,162,176,-162,-176,12,2,-12,-16],CRAWL:Pose=[78,-34,120,96,60,100,-30,-60,-70,-86];
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(PAPER);
  const page=(c:C2,cx:number,cy:number,z:number)=>{c.fillStyle=PAPER;c.fillRect(-700,-1100,1400,2200);c.save();c.scale(z,z);c.translate(-cx,-cy);const G=62;c.strokeStyle=GRID;c.lineWidth=3;c.beginPath();
    const x0=Math.floor((cx-620/z)/G)*G,y0=Math.floor((cy-1020/z)/G)*G;for(let x=x0;x<cx+620/z;x+=G){c.moveTo(x,cy-1020/z);c.lineTo(x,cy+1020/z);}for(let y=y0;y<cy+1020/z;y+=G){c.moveTo(cx-620/z,y);c.lineTo(cx+620/z,y);}c.stroke();
    c.fillStyle='rgba(47,123,255,.10)';c.fillRect(cx-620/z,6,1240/z,1500);
    c.strokeStyle=I;c.lineWidth=11;c.lineCap='round';c.beginPath();for(let i=0;i<=30;i++){const x=cx-620/z+i*1240/z/30;c.lineTo(x,8+Math.sin(x*.013)*3);}c.stroke();c.restore();};
  type K=[number,V,number];const CAMS:K[]=[[0,[-172,-235,1.84],0],[q.CRACK,[0,-250,1.18],.3],[q.PUNCH-.2,[10,-225,1.42],.3],[q.OUT,[-20,-330,1.1],.01],[q.SEE-.1,[215,-265,1.5],.25],[9.36,[-330,-265,1.55],.16],[q.SLAP,[-70,-150,1.16],.16],[12.1,[-300,-235,1.4],.3],[q.DOG,[20,-210,1.42],.4],[15.35,[70,-190,1.75],.4],[q.CARRY,[-290,-190,1.36],.4],[q.GRIN-.1,[-300,-200,1.18],.25],[q.THROW,[-250,-270,1.0],.2]];
  const cam=(t:number):V=>{let v=CAMS[0][1];for(const [a,b,d] of CAMS.slice(1))if(t>=a){const u=io((t-a)/d);v=[lerp(v[0],b[0],u),lerp(v[1],b[1],u),v[2]*Math.pow(b[2]/v[2],u)];}if(t<q.CRACK)return [v[0],v[1],v[2]*(1+.05*t)];return v;};
  const goon=(c:C2,i:number,x:number,g:number,dir:number,p:Pose,t:number,face:Skin['face']='fierce',o:Partial<Skin>={},s=S)=>figure(c,x,g,s,dir,p,bandGoon(t,HB[i],{face,...o}));
  const held=(a:number):Partial<Skin>=>({held:c=>{c.scale(.8,.8);mallet(c);},heldA:a});
  const D=(c:C2,t:number,x:number,y:number,a:number,o:any={})=>dandi(c,x,y,a,{turn:turn(t),...o});
  // ---------- 0: the sum, 5 bursts
  const H5=[-440,-172,172,295,405];
  function cover(c:C2,t:number){const u=t-q.CRACK,j=t>.12&&u<0?Math.sin(t*90)*8*cl((t-.12)/.5):0;
    if(u<0){const bob=(k:number)=>Math.abs(Math.sin(t*8+k*1.4))*26;
      goon(c,2,FX-6,-112-bob(1),1,P.lie,t);goon(c,0,FX-92,-34-bob(0),1,P.lie,t);goon(c,4,FX+84,-30-bob(2),1,[0,0,112,176,-4,-2,3,2,-3,-2],t,'fierce',held(-6+Math.sin(t*9)*6));
      c.save();c.lineCap='round';for(const [x0,y0,x1,y1] of [[FX-60,-120,FX-104+j,-190],[FX+50,-90,FX+112+j,-118]])for(const [w,k] of [[46,CR],[30,I]] as [number,string][]){c.strokeStyle=c.fillStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.beginPath();c.arc(x1,y1,w*.72,0,TAU);c.fill();}c.restore();
      c.save();c.translate(FX+j,0);c.rotate(j*.003);glyph(c,'5',372,YE);c.restore();c.save();c.translate(SX,SY);gt(c,1);c.restore();}
    else{for(let a=0;a<3;a++)for(let b=0;b<4;b++){const n=a*4+b,cx=FX+(a-1)*66,cy=-46-b*93,vx=(a-1)*620+(rnd(n)-.5)*500,vy=-500-rnd(n,2)*700;c.save();c.translate(vx*u,vy*u+1900*u*u);c.translate(cx,cy);c.rotate((rnd(n,3)-.5)*14*u);c.translate(-cx,-cy);c.beginPath();c.rect(cx-(a===1?33:60),cy-47,a===1?66:120-27,94);c.clip();c.translate(FX,0);glyph(c,'5',372,YE);c.restore();}
      c.save();c.translate(SX+u*260,SY-u*2600);c.rotate(u*14);gt(c,1);c.restore();burst(c,FX,-190,u,230);}
  }
  // ---------- 1: on the page
  const row=[-400,-240,-80,80,352];
  function fight(c:C2,t:number){
    const uL=cl((t-q.CRACK)/(q.LAND-q.CRACK)),br=Math.sin(t*9)*3;
    const nod=(i:number)=>{let n=0;for(const k of q.NOD)n+=Math.sin(cl((t-k)/.2)*Math.PI)*22;return n;};
    const pos=[-318,-182,192,310,420];
    for(const i of[0,3,2,1,4]){const dir=i<2?1:-1,T0=q.CRACK;let x=lerp(FX+(i-2)*30,pos[i],uL),y=-Math.sin(uL*Math.PI)*(230+((i*47)%90)),p:Pose=uL<1?UPH:[...P.guard],f:Skin['face']='fierce',d=dir,o:Partial<Skin>={};
      if(uL>=1){p[0]+=br*(i%2?1:-1);p[1]+=nod(i);if(t>q.NOD[0]-.15)d=t>q.NOD[0]-.15&&t<3.95?(i<2?1:-1):dir;}
      if(i===1){const u=t-q.PUNCH;if(u>-.44&&u<.42){p=punch(u);x+=58*Math.sin(cl((u+.44)/.86)*Math.PI);}}
      if(i===2){const u=t-q.KICK;if(u>-.3&&u<.4){p=u<0?mix(P.guard,LOW,cl((u+.16)/.16)):mix(LOW,P.guard,cl((u-.12)/.28));x-=44*Math.sin(cl((u+.3)/.7)*Math.PI);}if(t>q.KICK+.2&&t<3.4)x+=60*eo((t-q.KICK-.2)/.2);}
      if(i===4){o=held(16);const a=t-q.SWEEP;if(t>2.35&&t<3.62){const inn=eo((t-2.35)/.25)*(1-eo((t-3.4)/.22));x=lerp(pos[4],248,inn);p=mix(P.guard,SWING,inn);const w=a<-.15?1:a<.05?Math.cos(io((a+.15)/.2)*Math.PI):-Math.cos(cl((a-.05)/.55)*TAU*3);d=Math.abs(w)<.06?.06:w;o=held(lerp(16,92,inn));f=a>.05?'dizzy':'fierce';}}
      goon(c,i,x,y,d,p,t,f,o);if(uL>=1)dust(c,pos[i],0,t-q.LAND,.6);}
    // Ek Dandi
    let a=0,x=0,y=0,lk=[0,0],lid=0,big=1;const pu=t-q.PUNCH,ku=t-q.KICK,su=t-q.SWEEP;
    if(t<q.LAND)lk=[-1,0];else if(t<q.PUNCH-.12)lk=[Math.sin(t*20)>0?1:-1,0];
    if(pu>-.14&&pu<.42){a=44*eo((pu+.14)/.12)*(1-eo((pu-.16)/.22));lk=[-1,-.3];}
    if(ku>-.18&&ku<.32){const k=cl((ku+.18)/.46);y=-230*4*k*(1-k)*.95;a=-16*Math.sin(k*Math.PI);lk=[.3,1];}
    if(su>-.34&&t<q.UP+.1){const k=su<0?io((su+.34)/.17):1-eo((t-q.UP)/.1);a=-90*k;x=190*k;y=-27*k;lk=[1,0];lid=.1;}
    if(t>q.UP+.05){const w=t-q.UP-.05;a=24*Math.exp(-w*5)*Math.sin(w*32);lid=.5*cl((w-.1)/.15);lk=[Math.sin(t*3),0];}
    dust(c,0,0,t-q.SWEEP+.12,.5);D(c,t,x,y,a,{look:lk,lid,big});
    if(pu>=0&&pu<.25)lines(c,60,-262,1,pu);if(ku>=0&&ku<.25)lines(c,-10,-96,-1,ku);if(su>-.1&&su<.2){c.save();c.strokeStyle=I;c.lineCap='round';for(let k=0;k<3;k++){c.lineWidth=12-3*k;c.globalAlpha=1-cl((su+.1)/.3);c.beginPath();c.ellipse(90,-250+k*20,330-k*26,40,0,Math.PI*1.02,Math.PI*1.8);c.stroke();}c.restore();}
  }
  const lines=(c:C2,x:number,y:number,d:number,u:number)=>{c.save();c.strokeStyle=I;c.lineCap='round';c.lineWidth=9*(1-u/.25);for(let k=-1;k<2;k++){c.beginPath();c.moveTo(x+d*u*300,y+k*34);c.lineTo(x+d*(u*300+80-Math.abs(k)*26),y+k*42);c.stroke();}c.restore();};
  // ---------- 2: all five at once, blue slow motion (picture coordinates)
  const ANG=[166,232,16,308,90].map(a=>a*Math.PI/180);
  function flower(c:C2,t:number){const u=t-q.ALL,h=t-q.BONK;c.fillStyle=BLUE;c.fillRect(-700,-1100,1400,2200);c.save();c.translate(0,-60);c.rotate(u*.12);for(let i=0;i<24;i++){c.rotate(TAU/24);if(i%2)continue;c.fillStyle='#3E55FF';c.beginPath();c.moveTo(0,0);c.lineTo(1500,-190);c.lineTo(1500,190);c.fill();}c.restore();
    const z=1.08+.2*cl(u/1.4);c.save();c.translate(0,-60);c.scale(z,z);
    const g=q.GONE[0],lk=u<.42?[-1,0]:u<.72?[1,0]:[0,0];
    dandi(c,0,190,Math.sin(u*2)*1.5*(1-cl(u)),{turn:turn(t),look:lk,lid:u>.74?.45:0,big:1.15});ting(c,0,190,0,t-g);
    const R=h<-.2?lerp(lerp(640,400,eo(u/.55)),330,cl((u-.3)/.95)):lerp(330,182,Math.pow(cl((h+.2)/.2),2));
    for(const i of[4,0,1,3,2]){const a=ANG[i],x=Math.cos(a)*R,y=Math.sin(a)*R,left=i===4?false:Math.cos(a)<0,to=a+Math.PI;const rot=left?to-TAU:to-Math.PI;const kick=i===2;
      const wob=Math.sin(t*7+i*2)*.05;const ext=cl(u/.5);const pp:Pose=i===4?[0,-10,...mix([150,170] as any,[178,178] as any,ext),130,160,20,-20,-14,-50] as any:kick?mix(P.kickWind,P.kick,ext):mix(P.wind,P.punch,ext);
      const face:Skin['face']=h>=0?'dizzy':turn(t)<.02?'what':'fierce';
      if(i===4){floater(c,-10,R+135,.95,-1,wob,pp,bandGoon(t,HB[4],{face,held:c2=>{c2.scale(.62,.62);mallet(c2);},heldA:0}));}
      else if(kick){const m=floater(c,Math.cos(a)*(R-22),Math.sin(a)*(R-22)-48,.8,-1,rot*.4+wob,pp,bandGoon(t,HB[i],{face}));}
      else floater(c,x,y,.95,left?1:-1,rot+wob,pp,bandGoon(t,HB[i],{face}));}
    if(h>=0){burst(c,0,0,Math.min(h,.09),430);for(let k=0;k<5;k++){const a=k*TAU/5+.6;burst(c,Math.cos(a)*330,Math.sin(a)*350,Math.min(h,.09),100,'#FFFFFF');}}
    c.restore();}
  // ---------- 3: the search
  function search(c:C2,t:number){
    const lookAt=(i:number)=>{const L=q.LOOKS;if(i===4&&t>q.SEE)return -1;if(t<L[0])return i%2?1:-1;if(t<L[1])return -1;if(t<L[2])return 1;if(t<q.WAIT)return -1;return i===4?1:i%2?-1:1;};
    const fl=cl((t-q.OUT)/(q.SIT-q.OUT)),up=eo((t-q.SIT-.1)/.22);
    // question mark
    const qk=back((t-6.45)/.25)*(1-io((t-q.SEE+.2)/.15));if(t>6.45&&qk>0){c.save();c.translate(-20,-500);c.rotate(Math.sin(t*5.5)*.1);c.scale(qk,qk);glyph(c,'?',330,YE);c.restore();}
    const D4=()=>{if(t>=q.BACK[0]&&t<q.GONE[1]+.4){let a=0,lk=[0,0],big=1;const L=q.LOOKS;const s=(k:number,b:number)=>io((t-k)/.16)*b;a=s(L[0],-13)+s(L[1],26)+s(L[2],-26)+s(q.WAIT,13);lk=t<L[0]?[0,0]:t<L[1]?[-1,0]:t<L[2]?[1,0]:t<q.WAIT?[-1,0]:t<q.SEE+.12?[0,0]:[1,-.2];if(t>q.SEE+.12){a-=7*eo((t-q.SEE-.12)/.2);big=1.2;}
      D(c,t,216,0,a,{look:lk,big});ting(c,216,0,-7,t-q.GONE[1]);}};
    const o0=[0,1,2,3];const h=t-q.MAL;
    for(const i of[0,1,2,3]){let x=row[i],y=0,d=lookAt(i),p:Pose=HAND,f:Skin['face']='what',o:Partial<Skin>={};
      if(t<q.SIT+.4){x=lerp(-20,row[i],fl);y=-Math.sin(fl*Math.PI)*300;o.rot=(1-fl)*9*(i<2?-1:1);p=fl<1?P.flung:mix([-10,20,40,60,-40,-60,84,20,78,10],HAND,up);f=up<.5?'dizzy':'what';}
      if(i===3&&h>0){p=h<.2?[24,30,20,30,-20,-30,20,-10,-10,-30]:mix([24,30,20,30,-20,-30,20,-10,-10,-30],P.stand,cl((h-.2)/.15));f=h<.25?'dizzy':t<9.25?'what':'fierce';d=t<q.TURN4?-1:lerp(-1,1,io((t-q.TURN4)/.2))||.05;if(t>9.2)p=mix(P.stand,P.guard,cl((t-9.2)/.15));}
      if(i===0&&t>9.3){d=-1;p=HAND;f='what';for(const k of q.TAP)if(t>k&&t<k+.14)p=mix(HAND,[10,22,44,120,-14,-6,9,4,-9,-10],Math.sin((t-k)/.14*Math.PI));if(t>q.GONE[2]-.06){d=lerp(-1,1,io((t-q.GONE[2]+.06)/.14))||.05;f='fierce';p=t>q.SLAP-.2?punch(t-q.SLAP):P.stand;}}
      if(i===1&&t>9.3){d=1;p=[-4,-12,-14,30,-20,-30,9,4,-9,-10];f='grin';if(t>q.SLAP){d=-1;p=P.flung;f='dizzy';x+=300*(t-q.SLAP);}}
      goon(c,i,x,y,d,p,t,f,o);}
    // number two whistles innocently
    if(t>9.5&&t<q.SLAP)for(let k=0;k<2;k++){const w=((t-9.5)*1.3+k/2)%1,x=row[1]+(k?105:5)+w*22+Math.sin(w*9)*8,y=-436-w*150,z=Math.min(1,w*6)*cl((1-w)*5);c.save();c.translate(x,y);c.scale(z,z);c.rotate(.12*Math.sin(t*9+k));c.fillStyle=c.strokeStyle=I;c.lineWidth=10;c.lineCap=c.lineJoin='round';c.beginPath();c.ellipse(-12,0,19,14,-.35,0,TAU);c.fill();c.beginPath();c.moveTo(4,-4);c.lineTo(4,-66);c.quadraticCurveTo(10,-44,30,-38);c.stroke();c.restore();}
    D4();
    {let x=row[4],y=0,d=lookAt(4),p:Pose=HAND,f:Skin['face']='what',o=held(-160);const L:Pose=[-2,2,HAND[2],HAND[3],-20,10,9,4,-9,-10];
      if(t<q.SIT+.4){x=lerp(-20,row[4],fl);y=-Math.sin(fl*Math.PI)*300;o={rot:(1-fl)*9};p=fl<1?P.flung:mix([-10,20,40,60,-40,-60,84,20,78,10],HAND,up);f=up<.5?'dizzy':'what';}
      else if(t<q.SEE+.12)o={};
      else if(t<q.MAL+.2){const k=eo((t-q.SEE-.15)/.25),s=Math.pow(cl((t-q.MAL+.17)/.17),2);p=mix(mix(P.stand,P.smash,k),[20,8,102,98,96,102,44,-8,-30,-44],s);o=held(lerp(-30,78,s));f='fierce';x+=lerp(20,-34,s);}
      else{const k=cl((t-q.MAL-.13)/.13);p=mix([20,8,102,98,96,102,44,-8,-30,-44],SHRUG,k);o=held(lerp(78,-8,k));f=k>.5?'grin':'what';}
      if(t>q.SIT+.4&&t<q.SEE+.12){c.save();c.translate(x+92,0);c.rotate(.12);c.translate(0,-10);c.scale(.8,.8);mallet(c);c.restore();}
      goon(c,4,x,y,d,p,t,f,o);if(t>q.SEE&&t<q.SEE+.5){c.save();c.translate(x-172,-455);const k=back((t-q.SEE)/.12);c.scale(k,k);glyph(c,'!',130,YE);c.restore();}}
    if(h>=0)burst(c,86,-392,h,150);if(h>.1&&h<1.4)halo(c,row[3]+(h<.35?20:0),-440,t);
    if(t<q.SIT+.5&&t>q.OUT)for(let i=0;i<5;i++){dust(c,row[i],0,t-q.SIT,.7);if(t>q.SIT)halo(c,row[i],-330-60*up,t);}
    // tapping number one
    if(t>=q.BACK[1]&&t<q.GONE[2]+.4){let a=-1;for(const k of q.TAP){const u=t-k;if(u>-.12&&u<.1)a=lerp(6,-9.5,u<0?eo((u+.12)/.12):1-eo(u/.1));}D(c,t,-318,0,t>q.TAP[0]-.12?a:0,{look:[-1,0],lid:.25});ting(c,-318,0,-1,t-q.GONE[2]);for(const k of q.TAP)if(t>=k&&t<k+.12)burst(c,-386,-372,t-k,56,'#FFFFFF');}
    if(t>=q.SLAP)burst(c,-250,-300,t-q.SLAP,170);
  }
  const halo=(c:C2,x:number,y:number,t:number)=>{for(let k=0;k<3;k++){const a=t*7+k*TAU/3;star(c,x+Math.cos(a)*62,y+Math.sin(a)*15,17,t*3);}};
  const star=(c:C2,x:number,y:number,r:number,rot:number)=>{c.save();c.translate(x,y);c.rotate(rot);c.beginPath();for(let n=0;n<10;n++){const b=n*Math.PI/5,w=n%2?r*.45:r;c.lineTo(Math.cos(b)*w,Math.sin(b)*w);}c.closePath();c.lineWidth=9;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=YE;c.fill();c.restore();};
  // ---------- 4: scribble
  const CX=-215,CY=-250;
  function brawl(c:C2,t:number){const k=back((t-q.CLOUD)/.2),j=Math.sin(t*40)*8;
    scribble(c,CX+j,CY+Math.cos(t*33)*7,275,t,k,HB);
    c.save();const ma=t*6;c.translate(CX+Math.cos(ma)*300,CY+Math.sin(ma)*250);c.rotate(ma+1.2);c.scale(.6,.6);mallet(c);c.restore();
    if(t>q.CRAWL&&t<q.PULL+.32){const o=eo((t-q.CRAWL)/.45),b=Math.pow(cl((t-q.PULL)/.26),2),x=lerp(lerp(-40,92,o),-130,b);
      // the hand that holds his foot
      if(t>q.PULL-.22){c.lineCap='round';for(const [w,kc] of [[46,CR],[30,I]] as [number,string][]){c.strokeStyle=c.fillStyle=kc;c.lineWidth=w;c.beginPath();c.moveTo(x-330,-140);c.lineTo(x-150,-24);c.stroke();c.beginPath();c.arc(x-150,-24,w*.75,0,TAU);c.fill();}}
      const p=[...CRAWL];p[0]=96;p[1]=-46;p[2]=62;p[3]=44;p[4]=30;p[5]=50;p[2]+=Math.sin(t*16)*22*(1-b);p[4]-=Math.sin(t*16)*22*(1-b);goon(c,2,x,34,1,p,t,t>q.PULL-.2?'scared':'fierce',{},1.02);}
    // asleep in front
    const br=Math.sin(t*5)*.7;D(c,t,262,176,-90+br,{lid:1,len:440,wd:50,big:1.2});
    c.save();c.textAlign='center';c.textBaseline='middle';for(let i=0;i<3;i++){const u=((t*.8+i/3)%1);c.globalAlpha=Math.min(1,u*5)*cl((1-u)*3);c.font=`${50+60*u}px Anton`;c.lineWidth=12;c.strokeStyle=CR;c.lineJoin='round';const x=-235-u*80,y=118-u*150;c.strokeText('Z',x,y);c.fillStyle=COL.coral;c.fillText('Z',x,y);}c.restore();
  }
  // ---------- 5: the sum again
  const TX=[-618,-520,-422,-324];
  function tallyMen(c:C2,t:number){const gr=t>q.GRIN,fr=t>q.WIND-.1,end=t>q.ARR-.25,dz:Skin['face']=t<q.CARRY+.35?'dizzy':gr?'laugh':'what';
    const st=(i:number)=>{let p:Pose=[Math.sin(t*3+i)*1.5,0,6,2,-6,-2,3,2,-3,-2],y=0;if(t>q.DROP-.2)p=mix(p,[8,26,10,10,-10,-6,5,2,-5,-4],cl((t-q.DROP+.2)/.15));if(gr)p=mix(p,[4,8+Math.sin(t*20+i)*5,40,120,-30,-110,8,4,-8,-8],cl((t-q.GRIN-i*.05)/.15));
      if(end){y=-Math.abs(Math.sin((t-q.ARR)*8+i*1.1))*85;p=UPH;}return {p,y};};
    for(const i of[0,1,2,3]){let {p,y}=st(i);const sq=t<q.POP+.12?1-cl((t-q.POP)/.12):0;
      if(i===3&&t>q.WIND-.1&&t<q.THROW+.5)p=t<q.THROW-.08?mix(p,[-24,-4,-150,-170,60,100,30,4,-26,-34],eo((t-q.WIND+.1)/.15)):mix([-24,-4,-150,-170,60,100,30,4,-26,-34],[26,4,96,84,-60,-20,48,2,-36,-50],eo((t-q.THROW+.08)/.1));
      goon(c,i,TX[i],y-sq*40,1,p,t,end?'laugh':dz,{},S*1.02);if(t<q.CARRY+.2&&t>q.POP)halo(c,TX[i],-452,t+i);}
    // the number over their heads
    for(const [a,b] of [[q.SIGN+.12,q.DOG+.25],[q.ARR+.08,99]])if(t>a&&t<b){const k=back((t-a)/.18)*(1-cl((t-b+.15)/.15));if(k>.01){c.save();c.translate(-470,b===99?-560:-500);c.scale(k,k);c.rotate(Math.sin(t*6)*.05);glyph(c,'5',165,YE);c.restore();}}
    // the fifth
    const u=cl((t-12.25)/(q.TALLY-12.25)),up=eo((t-q.WIND+.4)/.3);const {p,y}=st(4);
    if(up<=0){const a=lerp(2,52,u*u)+(t>q.TALLY?3*Math.sin((t-q.TALLY)*40)*Math.exp(-(t-q.TALLY)*9):0),s=1.1,x=-648;
      c.save();c.translate(x,-22);c.rotate(a*Math.PI/180);figure(c,0,0,s,1,[0,0,4,2,-4,-2,2,1,-2,-1],bandGoon(t,HB[4],{face:dz}));c.restore();}
    else goon(c,4,lerp(-650,-704,up),y,1,end?UPH:p,t,'laugh',{});
    if(t>=q.TALLY)burst(c,-430,-215,t-q.TALLY,150);
  }
  const signAt=(t:number):{x:number,y:number,r:number,f:number}=>{let y=SY,r=0,f=1,x=SX;const u=t-q.SIGN;if(u<0){y=SY-Math.pow(-u,1)*2600;r=u*9;}else if(u<.34)y=SY-Math.sin(u/.34*Math.PI)*70;
    if(t>q.TOK)f=Math.cos(io((t-q.TOK)/.22)*Math.PI);if(t>q.CLANG){const w=cl((t-q.CLANG)/(q.FLIP-q.CLANG));f=-Math.cos(w*Math.PI*3);y=SY-Math.sin(w*Math.PI)*110;if(w>=1){f=1;r=.12*Math.sin((t-q.FLIP)*30)*Math.exp(-(t-q.FLIP)*7);}}return {x,y,r,f};};
  function sum(c:C2,t:number){
    if(t>q.TOK+.1&&t<q.DOG+.2){const k=eo((t-q.TOK-.1)/.25)*(1-cl((t-q.DOG)/.2));c.save();c.globalAlpha=k;c.translate(-300,-230);c.rotate(t*.5);for(let i=0;i<20;i++){c.rotate(TAU/20);if(i%2)continue;c.fillStyle='#FFE27A';c.beginPath();c.moveTo(0,0);c.lineTo(1300,-200);c.lineTo(1300,200);c.fill();}c.restore();}
    if(t<q.POP+.35){c.save();const u=t-q.POP;c.strokeStyle=I;c.lineCap='round';for(let i=0;i<16;i++){const a=i*TAU/16,r=230+u*900;c.lineWidth=14*(1-u/.35);c.beginPath();c.moveTo(CX-150*0+Math.cos(a)*r,CY+Math.sin(a)*r);c.lineTo(CX+Math.cos(a)*(r+90),CY+Math.sin(a)*(r+90));c.stroke();}c.restore();}
    tallyMen(c,t);
    if(t>q.SIGN-.45){const g=signAt(t);c.save();c.translate(g.x,g.y);c.rotate(g.r);gt(c,g.f);c.restore();dust(c,SX,SY+110,t-q.SIGN,.6);if(t>=q.CLANG)burst(c,SX,SY-60,t-q.CLANG,130);}
    // Ek Dandi until the dog has him
    if(t<q.GONE[3]+.4){const w=io((t-12.2)/.35);let a=lerp(-90,0,w),x=lerp(262,0,w),y=lerp(176,0,w)-Math.sin(w*Math.PI)*150,lk=[0,0],lid=t<12.25?1:0,big=1;
      if(w>=1){a=14*Math.exp(-(t-12.55)*6)*Math.sin((t-12.55)*34);lk=t<q.SIGN-.2?[-1,0]:[-1,-.2];if(t<q.SIGN&&t>q.SIGN-.35)lk=[-1,-1];}
      if(t>q.NO&&t<q.NO+.36){a=9*Math.sin((t-q.NO)*TAU/.18);lid=.35;}
      const u=t-q.TOK;if(u>-.12&&u<.2)a=-11*(u<0?eo((u+.12)/.12):1-eo(u/.2));if(u>.3){lid=.35;lk=[0,0];y=-Math.abs(Math.sin(cl((u-.3)/.3)*Math.PI))*50;}
      if(t>q.DOG+.2){lid=0;const s=cl((t-q.STICK-.1)/.3);lk=[s,.35*s];big=1+.35*cl((t-q.STICK-.15)/.2);if(s>=1)a=Math.sin(t*60)*1.2;}
      D(c,t,x,y,a,{look:lk,lid,big,len:lerp(440,380,w),wd:lerp(50,38,w)});ting(c,0,0,0,t-q.GONE[3]);}
    // the dog
    if(t>q.DOG){let x=0,d=-1,g=26,o:any={tail:t*8};const sn=q.SNIFF;let hold=false,ang=-90;
      if(t<q.CARRY){const inn=eo((t-q.DOG)/.4);x=lerp(520,262,inn);if(inn<1&&t<q.DOG+.33)o.step=t*24;if(t>q.STICK){o.ear=.9;o.tail=t*30;o.happy=t>q.STICK+.12&&t<q.GONE[3]-.05;}
        if(t>q.GONE[3]){o.happy=false;o.ear=.5;o.tail=0;o.tilt=t<q.SNIFF[0]-.05?-.42*eo((t-q.GONE[3]-.1)/.15):0;}
        if(t>sn[0]-.05){o.shut=true;o.low=.35;let k=0;for(const s of sn)k+=eo((t-s)/.13);x=262-k*31;o.tilt=Math.sin((t-sn[0])*37)*.06*(t<sn[2]+.17?1:0);if(t>sn[2]+.2){o.shut=false;o.mouth=io((t-q.CHOMP+.2)/.12);if(t>q.CHOMP-.05)x-=34*eo((t-q.CHOMP+.05)/.06);}if(t>=q.CHOMP){o.mouth=.1;hold=true;ang=lerp(0,-90,io((t-q.CHOMP-.14)/.16));}}
        if(hold){o.shut=false;o.low=0;o.happy=t>q.CHOMP+.12;o.tail=t*30;}}
      else if(t<q.THROW-.25){const u=io((t-q.CARRY)/(q.DROP-q.CARRY));x=lerp(135,-86,u);g=lerp(26,160,u);if(u<1)o.step=t*22;o.tail=t*30;o.happy=true;o.ear=.5;hold=t<q.WIND;if(!hold){o.mouth=.5;}if(u>=1)o.tilt=.12;}
      else if(t<q.BACKDOG){const u=cl((t-q.THROW-.02)/.42);d=u>0?1:-1;x=lerp(-86,520,u*u);g=lerp(160,60,u);o.step=u>0?t*30:undefined;o.ear=1;o.mouth=.5;o.happy=true;}
      else{const u=eo((t-q.BACKDOG)/(q.ARR-q.BACKDOG));x=lerp(620,165,u);g=26;o.step=u<.97?t*30:undefined;o.happy=true;o.tail=t*32;hold=true;ang=lerp(-90,0,io((t-q.ARR)/.22))+Math.sin(t*22)*2*cl((t-q.ARR)/.1);if(u>=1)g=26-Math.abs(Math.sin((t-q.ARR)*8))*14;}
      if(hold)o.inMouth=(cc:C2)=>{const l=[t>q.ARR?0:Math.sin(t*9),0],r=ang*Math.PI/180,L=380,h=.42+.08*Math.abs(ang/90);cc.save();dandi(cc,-Math.sin(r)*L*h,Math.cos(r)*L*h,ang,{turn:t<q.CARRY?turn(t):1,look:t>q.ARR+.25?[0,-.7]:l,big:1.4,lid:t>q.ARR+.35?.35:0});cc.restore();};
      dog13(c,x,g,1.22,d,o);
      if(t>q.STICK&&t<q.STICK+.4){c.save();c.translate(262-86,-330);const k=back((t-q.STICK)/.12);c.scale(k,k);glyph(c,'!',90,COL.coral);c.restore();}
      if(t>=sn[0]&&t<sn[2]+.2)for(const s of sn){const u=(t-s)/.2;if(u>0&&u<1){c.save();c.strokeStyle=I;c.lineWidth=8*(1-u);c.lineCap='round';for(const m of[-1,0,1]){c.beginPath();c.moveTo(x-140-lerp(70,10,u),-170+m*lerp(46,12,u));c.lineTo(x-140-lerp(36,0,u),-168+m*lerp(26,8,u));c.stroke();}c.restore();}}
      if(t>=q.CHOMP&&t<q.CHOMP+.4)burst(c,-30,-70,t-q.CHOMP,95,'#FFFFFF');}
    // in the hand, then thrown
    if(t>=q.WIND&&t<q.BACKDOG){if(t<q.THROW){const u=eo((t-q.WIND)/.12);dandi(c,lerp(-57,-300,u),lerp(-35,-330,u),lerp(-90,-62,u),{big:1.5,look:[0,.4]});}
      else{const u=t-q.THROW,x=-250+u*930,y=-300-u*760+u*u*300,a=u*1100,r=a*Math.PI/180;dandi(c,x-Math.sin(r)*190,y+Math.cos(r)*190,a,{big:1.5});}}
  }
  view.add(<Draw fn={c=>{const t=time();c.save();
    const H:[number,number][]=[[q.CRACK,26],[q.LAND,14],[q.BONK,44],[q.SIT,14],[q.MAL,26],[q.TAP[0],5],[q.TAP[1],5],[q.SLAP,22],[q.POP,16],[q.TALLY,20],[q.SIGN,16],[q.TOK,8],[q.CHOMP,18],[q.CLANG,18],[q.FLIP,10]];let sx=0,sy=0;for(const [h,a] of H){const [x,y]=shake(t,[h],a);sx+=x;sy+=y;}c.translate(sx,sy);
    if(t>=q.ALL&&t<q.OUT)flower(c,t);
    else{const [cx,cy,z]=cam(t);page(c,cx,cy,z);c.save();c.translate(0,60);c.scale(z,z);c.translate(-cx,-cy);
      if(t<q.CRACK){cover(c,t);dandi(c,0,0,0,{look:t<.42?[0,0]:[-1*eo((t-.42)/.18),0],big:1.3,wd:46});}else if(t<q.ALL){fight(c,t);if(t<q.CRACK+.8)cover(c,t);}else if(t<q.CLOUD)search(c,t);else if(t<q.POP)brawl(c,t);else sum(c,t);c.restore();}
    for(const a of[q.ALL,q.OUT,q.CLOUD,q.POP]){const w=1-Math.abs(t-a)/.06;if(w>0){c.globalAlpha=w*.8;c.fillStyle='#FFF';c.fillRect(-700,-1100,1400,2200);c.globalAlpha=1;}}
    c.restore();}}/>);
  yield* time(END,END,linear);
});
