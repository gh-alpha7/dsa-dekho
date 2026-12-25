import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {Pose,Skin,P,mix,run,joints,aimAt,armTo,burst,dust,floater,figure,shake,tag,dandi,bandGoon,dada19,DadaFace,cane19,bag19,mango19,plaster19,hand19,SKIN19} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end,TAU=Math.PI*2,I=COL.ink,DS=1.3,LEN=430,RAD=Math.PI/180;
const HB=['#2F7BFF','#C05BFF','#2FC46A'];
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const seg=(t:number,a:number,b:number)=>cl((t-a)/(b-a));
/** numbers by time, eased between keys */
const kf=(t:number,k:V[],e=io)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],e((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1];};
const lin=(x:number)=>cl(x);
const out=(c:C2,f:string,w=9)=>{c.lineJoin='round';c.lineWidth=w;c.strokeStyle=I;c.stroke();c.fillStyle=f;c.fill();};
// ---------- the walk: hip of Dada ji
const X1=275,X2=565,X3=1095,X4=1370,X5=1755;
const HX=(t:number)=>t<5?kf(t,[[2,-205],[3.4,X1]],lin):t<7.4?kf(t,[[5,X1],[5.85,X2]],lin):t<11.5?(t<9.2?kf(t,[[7.4,X2],[8.95,X3]],lin):X3+40*kf(t,[[9.65,0],[9.95,1],[10.15,1],[10.4,0]])):t<17?kf(t,[[11.6,X3],[12.4,X4]],lin):t<20?kf(t,[[17.25,X4],[17.85,X5]],lin):kf(t,[[20.25,X5],[21,X5+110]],lin);
const moving=(t:number)=>Math.abs(HX(t+.02)-HX(t-.02))>4&&!(t>9.5&&t<10.6);
const BR:V=[745,-815],TOE=X3+352,BX=X3+533,FREE=X4+190;
// where the tip of the stick stands, and when it gets there
const PL:V[]=[[0,0],...q.TOKS.map((k:number)=>[k,HX(k)+285]),...q.TOK1.map((k:number)=>[k,HX(k)+285]),...q.TOK2.map((k:number)=>[k,HX(k)+285]),[10.45,TOE],...q.TOK3.map((k:number)=>[k,HX(k)+285]),[99,X4+230]];
PL[4+0][1]=X1+215;
const plant=(t:number):V=>{let i=0;while(i<PL.length-1&&PL[i+1][0]<=t)i++;const n=PL[i+1],k=n?io((t-n[0]+.17)/.17):0;let y=-Math.sin(k*Math.PI)*46;for(const s of q.TEST)if(t>s-.17&&t<s)y=-Math.sin(seg(t,s-.17,s)*Math.PI)*60;return [n?lerp(PL[i][1],n[1],k):PL[i][1],y];};
/** stick held in the front hand: hand target (from the hip, ground = 0), direction hand -> tip in degrees (0 down, 90 right, 180 up, 270 left), grip = distance */
type St={h:V,th:number,gr:number};
const scratch=(t:number,t0:number,hits:number[],end:number,base:St):St=>{const k:V[]=[[t0,base.th],[t0+.3,190]];hits.forEach((h,i)=>{k.push([h,312]);if(i<hits.length-1)k.push([(h+hits[i+1])/2,284]);});k.push([end-.24,268],[end,0]);
  const w=eo(seg(t,t0,t0+.3))*(1-io(seg(t,end-.28,end)));return {h:[lerp(base.h[0],52,w),lerp(base.h[1],-572,w)],th:t>end-.05?base.th*seg(t,end-.05,end):kf(t,k,x=>x),gr:lerp(base.gr,320,w)};};
function stick(t:number):St{const hx=HX(t);let h:V=[205,-288+(moving(t)?Math.sin(t*TAU*2)*5:0)];const w3=io(seg(t,10.15,10.45))*(1-io(seg(t,11.3,11.55)));
  const press=t>q.CRUNCH-.25?io(seg(t,q.CRUNCH-.25,q.CRUNCH)):0;h=[lerp(h[0],202,w3),lerp(h[1],-280+24*press,w3)];
  const F=plant(t);let dx=F[0]-hx-h[0],dy=F[1]-h[1];let s:St={h,th:Math.atan2(dx,dy)/RAD,gr:Math.hypot(dx,dy)};
  if(t>3.45&&t<5)return scratch(t,3.45,q.POK,5,s);
  if(t>5.85&&t<7.5){const w=io(seg(t,5.9,6.32))*(1-io(seg(t,7.12,7.5)));let py=0;for(const p of q.POKE)py=Math.max(py,t<p?Math.pow(seg(t,p-.12,p),2):1-eo(seg(t,p+.05,p+.2)));const sh=io(seg(t,6.66,6.9))*(1-io(seg(t,7.1,7.4)));
    return {h:[lerp(h[0],180-20*sh,w),lerp(h[1],-492-46*py,w)],th:lerp(s.th,180+11*sh,w),gr:lerp(s.gr,330,w)};}
  if(t>12.45){const w=io(seg(t,12.55,13))*(1-io(seg(t,16.98,q.PLANT)));return {h:[lerp(190,258,w),lerp(-290,-398,w)],th:0,gr:lerp(290,300,w)};}
  return s;}
// his own cane in the front hand, after 17.3
function cane2(t:number):St{const b:St={h:[205,-292],th:0,gr:283};const K=[17.5,17.85,20.25,20.75];let lift=0;for(const k of K)if(t>k-.2&&t<k)lift=Math.sin(seg(t,k-.2,k)*Math.PI);b.h=[205+lift*20,-292-lift*34];b.th=lift*16;
  if(t>q.ITCH&&t<19.35)return scratch(t,q.ITCH-.02,[18.3,18.55,18.8,19.0],19.35,b);return b;}
// ---------- eyes of Ek Dandi: [time, x, y, lid, big]
const EYE:V[]=[[0,0,0,.15,1.15],[.42,-1,0,0,1.15],[.78,0,0,0,1.6],[1.2,-1,-.6,0,1.35],[2.15,0,.1,.35,1.15],[2.9,0,0,.4,1.1],[3.5,.3,.6,0,1.4],[4.55,-.6,.6,0,1.5],[5.0,-1,.2,0,1.3],[5.6,-1,0,0,1.15],[5.95,0,-1,0,1.2],[6.52,0,.9,0,1.5],[6.9,0,1,0,1.2],[7.5,-1,.2,.2,1.15],[8.1,-1,.4,.3,1.15],[8.8,1,0,0,1.3],[9.5,1,-.5,0,1.35],[10.5,1,.9,0,1.3],[10.85,.4,.9,.35,1.15],[11.3,1,-1,.1,1.2],[11.75,0,0,.55,1.1],[12.5,0,0,.55,1.1],[12.9,-1,0,0,1.35],[14.05,-1,.4,0,1.35],[14.55,-1,.6,0,1.6],[16.8,-1,0,0,1.2],[17.3,1,-.2,0,1.1],[17.75,0,.1,.2,1.1],[17.95,-1,0,0,1.5],[18.7,-1,0,.1,1.3],[19.15,1,.3,0,1.15],[19.45,1,.7,0,1.2],[19.62,0,0,.1,1.2],[20.02,0,0,.35,1.2],[20.45,1,-.6,.3,1.2]];
const eyes=(t:number)=>{let i=0;while(i<EYE.length-1&&EYE[i+1][0]<=t)i++;const a=EYE[Math.max(0,i-1)],b=EYE[i],k=eo((t-b[0])/.1),m=(n:number)=>lerp(a[n],b[n],k);let lid=m(3);for(const k2 of[q.BLINK[1],5.3,19.8])lid=Math.max(lid,1-Math.abs(t-k2-.06)/.09);return {look:[m(1),m(2)],lid:cl(lid),big:m(4),len:LEN,wd:40};};
const held=(c:C2,s:St,t:number,cane:boolean)=>{c.save();c.scale(1/DS,1/DS);const a=s.th*RAD;if(cane){c.rotate(-a);c.scale(DS,DS);cane19(c,218,-1,14);}else dandi(c,Math.sin(a)*s.gr,Math.cos(a)*s.gr,-s.th,eyes(t));c.restore();};
// ---------- Dada ji
const BAGON=(t:number)=>t<q.HANG||(t>q.YELL+.22&&t<12.42);
function dada(c:C2,t:number){const hx=HX(t),mv=moving(t),ph=hx*.021;
  const nod=t>1.55&&t<1.95?Math.sin((t-1.55)*TAU/.2)*7:0,up=io(seg(t,5.85,6.1))*(1-io(seg(t,7.2,7.45))),sq=io(seg(t,q.CRUNCH-.25,q.CRUNCH))*(1-io(seg(t,11.3,11.5)));
  const jig=t>q.POK[0]&&t<4.75?Math.sin((t-4)*TAU*4)*3:0,laugh=t>q.SLAP&&t<17.2?Math.sin(t*34)*3:0,look2=t>19.95&&t<20.3?10:0;
  const lean=26+(t>9.6&&t<10.2?6*Math.sin(seg(t,9.6,10.2)*Math.PI):0)+sq*7+jig*.4;
  const p:Pose=[lean,-10+nod-up*26+laugh+look2+(t>14.6&&t<15?6:0)-sq*6,0,0,0,0,14,-2,-10,-20];
  if(mv){p[6]=2+24*Math.sin(ph);p[7]=p[6]-10-12*Math.max(0,Math.cos(ph));p[8]=2-24*Math.sin(ph);p[9]=p[8]-10-12*Math.max(0,-Math.cos(ph));}
  if(sq){p[6]=lerp(p[6],30,sq);p[7]=lerp(p[7],-12,sq);p[8]=lerp(p[8],6,sq);p[9]=lerp(p[9],-34,sq);}
  const own=t>=q.PLANT,s=own?cane2(t):stick(t);
  let q1=aimAt(p,hx+s.h[0],s.h[1],hx,0,DS,1,1);
  // back hand
  let hb:V=[128,-300];const go=(a:number,b:number,v:V)=>{const k=io(seg(t,a,b));hb=[lerp(hb[0],v[0],k),lerp(hb[1],v[1],k)];};
  if(t>9.6&&t<12.2){go(9.6,9.95,[252,-478]);go(10.05,10.4,[196,-268]);go(10.5,10.75,[196,-240]);go(11.3,11.45,[128,-300]);}
  if(t>=12.2){go(12.2,12.4,[100,-190]);go(12.5,12.7,[120,-520]);go(12.82,13,[186,-440]);go(13.05,13.25,[90,-240]);go(q.REACH,q.PULL-.1,[6,-440]);go(q.PULL,q.PULL+.1,[30,-566]);go(q.PULL+.1,q.PULL+.26,[150,-330]);
    if(t>16.7)go(16.78,q.SLAP,[165,-505]);go(q.PLANT,17.32,[-10,-225]);go(19.2,19.42,[-76,-262]);}
  let bx=hb[0],by=hb[1];if(t>19.4&&t<20.0)by-=6*Math.sin((t-19.4)*20);
  {const j=joints(q1),a=armTo(bx/DS-j.sh[0],by/DS+j.low-j.sh[1],-1);q1[4]=a[0];q1[5]=a[1];}
  const j=joints(q1),W=(v:V):V=>[hx+v[0]*DS,(v[1]-j.low)*DS],HF=W(j.fF),HBk=W(j.fB);
  if(!own){const F=t>3.45&&t<5||t>5.85&&t<7.5||t>12.45?null:plant(t);if(F){const dx=F[0]-HF[0],dy=F[1]-HF[1];s.th=Math.atan2(dx,dy)/RAD;s.gr=Math.hypot(dx,dy);}}
  c.fillStyle='rgba(80,50,20,.22)';c.beginPath();c.ellipse(hx+30,8,150,13,0,0,TAU);c.fill();
  // Ek Dandi in the back hand at the end
  if(t>=q.LANDS)dandi(c,HBk[0]-4,0,mv?Math.sin(ph)*4:0,eyes(t));
  if(BAGON(t)){c.save();c.translate(HBk[0],HBk[1]);c.scale(1.12,1.12);bag19(c,t>q.BAG?.8:0,mv?Math.sin(t*TAU*2)*.1:t>q.BAG&&t<q.BAG+.3?Math.sin((t-q.BAG)*30)*.12:0);c.restore();}
  if(t>=q.PULL&&t<q.PLANT){c.save();const sl=t>16.7;c.translate(HBk[0]-(sl?48:0),HBk[1]+(sl?56:0));c.rotate(sl?Math.sin(t*9)*.08:-kf(t,[[q.PULL,-24],[q.PULL+.1,-170],[q.PULL+.26,-360]])*RAD+(TAU));c.scale(DS,DS);cane19(c,218,-1,14);c.restore();}
  const f:DadaFace=t>q.SLAP-.05&&t<17.25?'laugh':t>q.POK[0]-.05&&t<4.85||t>18.2&&t<19.3||sq>.5?'bliss':t>5.9&&t<7.35?'up':t>9.6&&t<10.3?'glad':'slit';
  const lens=io(seg(t,12.7,q.CLICK)),bl=Math.max(0,1-Math.abs(t-q.BLINK[0]-.07)/.1,1-Math.abs(t-14.95)/.08,t>18.2&&t<19.3?1:0,1-Math.abs(t-20.42)/.08);
  const lk:V=t<14.55?[1,-.1]:t<q.LOOKS[1]?[.3,1]:t<15?[1,-.1]:t<17.2?[1,.2]:t>19.9&&t<20.5?[-1,.9]:[1,0];
  const mouth=f==='glad'?'slit':f;
  figure(c,hx,0,DS,1,q1,dada19(t,{f:mouth,lens,blink:cl(bl),look:lk,cane:t<q.PULL,sway:mv?Math.sin(t*TAU*2)*.035:t>4&&t<4.7?Math.sin(t*50)*.03:0,lean,held:cc=>{if(own)held(cc,s,t,true);else if(t<q.PLANT)held(cc,s,t,false);}}));
  // hands and shoes
  const hand=(h:V)=>{c.beginPath();c.arc(h[0],h[1],25,0,TAU);out(c,SKIN19,9);};hand(HBk);hand(HF);
  for(const f2 of[j.tB,j.tF]){const w=W(f2);c.save();c.translate(w[0]+10,w[1]+2);c.beginPath();c.moveTo(-22,12);c.lineTo(-22,-12);c.quadraticCurveTo(6,-22,34,0);c.quadraticCurveTo(42,12,32,14);c.closePath();out(c,'#8E4B1E',8);c.restore();}
}
// ---------- goons
const goon=(c:C2,i:number,x:number,g:number,s:number,d:number,p:Pose,t:number,f:Skin['face'],o:Partial<Skin>={})=>figure(c,x,g,s,d,p,bandGoon(t,HB[i],{face:f,m:i===2?.95:.36,...o}));
const star=(c:C2,x:number,y:number,r:number,rot:number)=>{c.save();c.translate(x,y);c.rotate(rot);c.beginPath();for(let n=0;n<10;n++){const b=n*Math.PI/5,w=n%2?r*.45:r;c.lineTo(Math.cos(b)*w,Math.sin(b)*w);}c.closePath();out(c,COL.yellow,8);c.restore();};
const halo=(c:C2,x:number,y:number,t:number,r=70)=>{for(let k=0;k<4;k++){const a=t*7+k*TAU/4;star(c,x+Math.cos(a)*r,y+Math.sin(a)*r*.25,18,t*3);}};
const SIT:Pose=[-12,14,30,60,-40,-20,84,70,74,96],SITB:Pose=[-4,-6,40,70,-30,10,70,-10,58,-20];
const eyesBig=(k:number)=>(c:C2)=>{for(const e of[-2,34]){c.beginPath();c.arc(e,-6,9+k*17,0,TAU);c.lineWidth=5;c.strokeStyle=I;c.stroke();c.fillStyle='#FFFFFF';c.fill();c.fillStyle=I;c.beginPath();c.arc(e,-6,lerp(6,5,k),0,TAU);c.fill();}};
const withHat=(i:number,t:number,add:(c:C2)=>void,band=true):Partial<Skin>=>{const h=bandGoon(t,HB[i]).hat!;return {hat:c=>{if(band)h(c);add(c);}};};
const TIP=(ph:number):Pose=>[16+5*Math.sin(ph*2),-10,96+8*Math.sin(ph),150,84,140,34+40*Math.sin(ph),-6-30*Math.max(0,Math.sin(ph)),34-40*Math.sin(ph)-28,-20-30*Math.max(0,-Math.sin(ph))];
function goons(c:C2,t:number){
  // --- the heap, 1.0 - 3.4
  if(t<3.8){const up=back((t-q.HEAP)/.2),S1:Pose=mix([10,40,20,30,-20,-10,86,74,76,98],SIT,cl(up));const dz=t<q.HEAP;
    const pt=back((t-2.2)/.18);const pb=mix(S1,[-6,-4,88,90,-40,-20,84,70,74,96],cl(pt));
    goon(c,2,-655,0,1.45,1,pb,t,dz?'dizzy':'fierce');
    goon(c,1,-500,0,1.1,t>2.3?1:-1,S1,t,dz?'dizzy':'what');
    if(dz){halo(c,-660,-330,t);halo(c,-505,-250,t+1,50);}}
  // --- blue
  if(t<8){const gx=kf(t,[[2.2,-385],[3.4,X1-370],[3.62,X1-350],[4,X1-212]],lin),h=t-q.POK[0];let p:Pose,f:Skin['face']='fierce',air=0,x=gx;
    if(t<2.2){p=mix([10,40,20,30,-20,-10,86,74,76,98],SIT,cl(back((t-q.HEAP)/.12)));f=t<q.HEAP?'dizzy':'fierce';}
    else if(t<3.45)p=mix(SIT,TIP(t*TAU),seg(t,2.2,2.36));
    else if(t<q.POK[0]){const k=seg(t,3.62,4);p=mix([40,-10,110,140,100,130,70,-40,50,-70],[24,-16,120,110,132,120,30,-10,-30,-60],eo(k*2));air=k>0?Math.sin(k*Math.PI)*120:0;f=k>0?'laugh':'fierce';}
    else{const n=t<q.POK[1]?.28:t<q.POK[2]?.58:.9,pr=t<q.POK[1]?0:t<q.POK[2]?.28:.58,l=t<q.POK[1]?q.POK[0]:t<q.POK[2]?q.POK[1]:q.POK[2];const k=lerp(pr,n,eo((t-l)/.08));p=mix([10,-6,60,130,50,120,12,-6,-12,-20],[24,30,20,30,-10,10,86,-62,70,-80],k);f='dizzy';if(t>4.72){const m=eo((t-4.72)/.2);p=mix(p,SIT,m);x-=50*m;}}
    if(t>1)goon(c,0,x,0,1.1,1,p,t,f,{air});if(h>.1)halo(c,x+(t>4.72?-5:30),t<4.25?-430:t<4.5?-390:t<4.8?-330:-255,t,60);
    if(h>=0)for(const k of q.POK)burst(c,X1-165,k===q.POK[0]?-420:k===q.POK[1]?-385:-345,t-k,k===q.POK[0]?150:95,k===q.POK[0]?COL.yellow:'#FFFFFF');}
  // --- purple in the tree
  if(t>4.6&&t<10){const hipY=BR[1]-34,j=joints(SITB),s=1.1;
    if(t<q.POKE[0]){const pk=Math.sin(t*9)*3,p=[...SITB];p[0]+=pk;const s2=t>5.6?mix(p,[26,20,70,120,50,100,70,-10,58,-20],eo((t-5.6)/.3)):p;goon(c,1,BR[0],hipY+joints(s2).low*s,s,-1,s2,t,'laugh');}
    else if(t<q.POKE[0]+.5){const u=t-q.POKE[0];floater(c,BR[0],hipY-130-u*3400,s,-1,u*5,P.flung,bandGoon(t,HB[1],{face:'what',m:.36}));}
    else if(t>7.72){const k=seg(t,7.72,q.FALL),x=BR[0]-10;if(k<1){const p=mix(P.flung,SIT,k*k);goon(c,1,x,lerp(-1500,0,k),s,1,p,t,'scared');}
      else{let sq=0;for(const r of q.RAIN)if(t>r)sq=Math.max(sq,1-(t-r)/.2);const p=[...SIT];p[0]+=sq*14;p[1]+=sq*16;goon(c,1,x,0,s,1,p,t,'dizzy');dust(c,x,0,t-q.FALL,1.1);halo(c,x-10,-275,t,60);
        q.RAIN.forEach((r:number,i:number)=>{const a=r-.3;if(t>a){const v=t-r,hd:V=[x-8,-232];let mx=hd[0],my=lerp(BR[1]+20,hd[1]-90,Math.pow(seg(t,a,r),2));if(v>0){const T=.45,w=Math.min(v,T),d=i===1?-1:1;mx+=d*(230+i*30)*w/T;my=hd[1]-90-Math.sin(w/T*Math.PI*.62)*110+Math.pow(w/T,2)*330;my=Math.min(my,-80);}c.save();c.translate(mx,my);c.rotate(v>0?Math.min(v,.45)*4*(i===1?-1:1):0);mango19(c,.95);c.restore();if(v>=0)burst(c,hd[0],hd[1]-10,v,70,'#FFFFFF');}});}}
    void j;}
  // --- the boss
  if(t>8.6&&t<12.3){const inn=seg(t,8.7,9.25),x=lerp(BX+620,BX,inn),s=1.6,st:Pose=[-4,2,34,60,-34,-20,44,16,-22,-14],arm:Pose=[2,0,91,91,-36,-60,44,16,-22,-14];
    let p=mix(st,arm,back((t-q.ARM)/.2)),f:Skin['face']='fierce',air=0,X=x,rot=0,o:Partial<Skin>={};if(inn<1){const w=Math.sin(inn*TAU*1.0)*30;p=[...st];p[6]=30*Math.cos(inn*TAU*2);p[7]=p[6]-12;p[8]=-p[6];p[9]=p[8]-14;void w;}
    if(t>q.HANG){const k=back((t-q.HANG)/.18);p[2]=lerp(91,84,k);p[3]=lerp(91,80,k);p[1]=lerp(0,16,k);f='what';}
    if(t>q.CRUNCH){const k=cl((t-q.CRUNCH)/.42);p[1]=lerp(16,26,k);const sh=Math.sin(t*80)*3*k;p[0]+=sh;o=withHat(2,t,eyesBig(k));f='what';}
    if(t>q.YELL){const u=t-q.YELL,k=u/.75;X=BX-1250*k;air=2900*k*(1-k*.55);rot=0;p=[30,6,2,-28,4,-26,125,-30,8,-16];f='scared';o=withHat(2,t,eyesBig(.7));}
    if(t<q.YELL+.75)goon(c,2,X,0,s,-1,p,t,f,{air,rot,...o});
    for(const k of q.STAMP){dust(c,lerp(BX+620,BX,seg(k,8.7,9.25))-60,0,t-k,1);}
    // the toe
    if(t>q.CRUNCH&&t<q.YELL){const k=back((t-q.CRUNCH)/.2);c.save();c.translate(TOE+2,-14);c.beginPath();c.ellipse(-12,0,30*k,20+12*k,0,0,TAU);out(c,'#FF4A2E',8);c.restore();}
    burst(c,TOE,-20,t-q.CRUNCH,130);
    // the bag on his hand
    if(t>=q.HANG&&t<q.YELL+.22){const jb=joints(p),a:V=[BX-jb.fF[0]*s,(jb.fF[1]-jb.low)*s];const k=seg(t,q.YELL,q.YELL+.22),w=t-q.HANG;const y=t<q.YELL?a[1]+16:lerp(-470,-300,k*k),bx=t<q.YELL?a[0]+8:lerp(BX-237,HX(t)+140,k);c.save();c.translate(bx,y);c.scale(1.12,1.12);bag19(c,.8,Math.sin(w*13)*.3*Math.exp(-w*3.5));c.restore();}}
  // --- all three come back
  if(t>17.2){const goal=[1350,1215,1070];for(const i of[2,1,0]){const s=i===2?1.45:1.1,inn=eo(seg(t,17.3+i*.03,17.95)),ph=(t-17.3)*TAU*2+i;let x=lerp(goal[i]-620,goal[i],inn),p:Pose=TIP(ph),d=1,f:Skin['face']='fierce',air=0,band=true;
      if(inn>.97)p=mix(p,[34,-8,100,140,86,130,66,-34,44,-66],eo(seg(t,17.9,18.1)));
      if(t>q.FREEZE){p=mix([34,-8,100,140,86,130,66,-34,44,-66],[-14,-6,40,150,-40,-150,10,2,-12,-14],back((t-q.FREEZE)/.12));p[0]+=Math.sin(t*70+i)*1.6;f='what';}
      const HOLDS:Pose[]=[[8,16,170,232,-170,-232,20,-10,-10,-30],[20,-10,-30,20,-60,-30,30,-20,-20,-40],[24,10,60,10,-30,60,96,-30,8,-14]];
      if(t>q.FLEE-.12){p=mix(p,HOLDS[i],eo((t-q.FLEE+.12)/.12));f='scared';}
      const u=t-q.FLEE-.06-i*.0;if(u>0){d=-1;x-=2300*u*u+500*u;band=false;const r=run(t*30);p=[...p];if(i<2){p[6]=r[6]*1.3;p[7]=r[7]*1.3;p[8]=r[8]*1.3;p[9]=r[9]*1.3;}else air=Math.abs(Math.sin(t*20))*60;p[0]=20;}
      const pl=(cc:C2)=>{cc.save();if(i===0){cc.translate(-6,-50);plaster19(cc,1.1);}else if(i===1){cc.translate(22,-58);cc.scale(.9,.9);plaster19(cc,1);}else{cc.translate(-12,-48);plaster19(cc,1);}cc.restore();if(t>q.FREEZE)eyesBig(.75)(cc);};
      if(x>300)goon(c,i,x,0,s,d,p,t,f,{air,...withHat(i,t,pl,band)});
      if(u>0){dust(c,goal[i],0,u,1.2);const y=u<.35?-(i===2?560:425):-(i===2?560:425)*(1-Math.pow(cl((u-.35)/.4),2));c.save();c.translate(goal[i]+10,Math.min(y,-12));c.rotate(u>.35?Math.sin(u*9)*.3:0);for(const e of[0,1]){c.beginPath();c.moveTo(-34,-6);c.quadraticCurveTo(-62,-20+e*16,-86,-4+e*20);c.lineTo(-80,8+e*20);c.quadraticCurveTo(-58,-4+e*16,-34,6);c.closePath();out(c,HB[i],8);}c.beginPath();c.ellipse(0,0,46,13,0,0,TAU);out(c,HB[i],8);c.beginPath();c.ellipse(0,-3,36,6,0,0,TAU);c.fillStyle='rgba(11,15,46,.55)';c.fill();c.restore();}}}
}
// ---------- the lane
function lane(c:C2,cx:number,z:number,t:number){const w=560/z,x0=cx-w,x1=cx+w;
  const g=c.createLinearGradient(0,-1300,0,-200);g.addColorStop(0,'#7FD8D2');g.addColorStop(1,'#D9F5E4');c.fillStyle=g;c.fillRect(x0,-2400,w*2,2500);
  // clouds and houses move slower
  const px=cx*.55;for(let i=Math.floor((x0-px)/520)-1;i*520+px<x1+300;i++){const x=i*520+px,h=430+rnd(i,3)*260,wd=300+rnd(i,4)*120,col=['#F9D9C4','#CFE6F5','#F7E7B4','#E3D6F2'][((i%4)+4)%4];
    c.fillStyle='rgba(255,255,255,.75)';for(const [a,b,r] of [[0,0,58],[60,12,44],[-62,14,40]]){c.beginPath();c.arc(x+200+a,-1120-rnd(i,7)*170+b,r,0,TAU);c.fill();}
    c.fillStyle=col;c.fillRect(x,-300-h,wd,h+300);c.fillStyle='rgba(11,15,46,.12)';c.fillRect(x+wd-34,-300-h,34,h+300);c.fillRect(x-12,-314-h,wd+24,20);
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){c.fillStyle='rgba(60,90,120,.32)';c.beginPath();c.roundRect(x+48+a*(wd*.42),-250-h+b*170,66,92,[33,33,4,4]);c.fill();}}
  // wall
  c.fillStyle='#FFE08A';c.fillRect(x0,-330,w*2,340);c.fillStyle='#F2C85B';c.fillRect(x0,-70,w*2,80);c.fillStyle='#FFF3C4';c.fillRect(x0,-352,w*2,26);c.fillStyle='rgba(11,15,46,.16)';c.fillRect(x0,-328,w*2,8);
  for(let i=Math.floor(x0/310);i*310<x1;i++){const x=i*310+60*rnd(i,1),y=-150-rnd(i,2)*110;c.strokeStyle='#E9BE52';c.lineWidth=5;c.lineCap='round';c.beginPath();for(let b=0;b<3;b++){c.moveTo(x+(b%2)*28,y+b*24);c.lineTo(x+54+(b%2)*28,y+b*24);}c.stroke();}
  // ground
  c.fillStyle='#E3A978';c.fillRect(x0,4,w*2,900);c.fillStyle='#C98A58';c.fillRect(x0,4,w*2,14);c.fillStyle='#EDBB8C';for(let i=Math.floor(x0/190)-1;i*190<x1;i++)for(let b=0;b<4;b++){c.beginPath();c.ellipse(i*190+rnd(i,b)*170,60+b*95+rnd(i,b+5)*50,34+rnd(i,b+9)*40,8,0,0,TAU);c.fill();}
  // mango tree
  if(x0<1500&&x1>300){c.save();c.lineCap=c.lineJoin='round';for(const [e,k] of [[18,I],[0,'#9A5B2C']] as [number,string][]){c.strokeStyle=k;c.lineWidth=84+e;c.beginPath();c.moveTo(985,-38);c.quadraticCurveTo(960,-420,1000,-1000);c.stroke();c.lineWidth=40+e;c.beginPath();c.moveTo(980,-740);c.quadraticCurveTo(860,-800,560,BR[1]);c.stroke();}
    const bob=t>q.POKE[0]?Math.sin((t-q.POKE[0])*22)*10*Math.exp(-(t-q.POKE[0])*2.5):0;
    const L:V[]=[[1000,-1160,250],[760,-1150,190],[1230,-1090,200],[880,-1310,230],[1130,-1330,220],[560,-1080,130]];for(const p of[0,1])for(const [x,y,r] of L){c.beginPath();c.arc(x,y+bob,r+(p?0:9),0,TAU);c.fillStyle=p?'#3FA45B':I;c.fill();}c.fillStyle='#5BBF70';for(const [x,y,r] of L){c.beginPath();c.arc(x-r*.2,y-r*.25+bob,r*.62,0,TAU);c.fill();}
    for(const [x,y] of [[555,-960],[1130,-900],[1230,-905],[1040,-925]]){c.save();c.translate(x,y+bob);c.rotate(Math.sin(t*2+x)*.06);mango19(c,1);c.restore();}
    // small leaves on the branch
    for(const [x,r] of [[575,-.5],[640,.4],[890,-.3]]){c.save();c.translate(x,BR[1]-10);c.rotate(r);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(34,-34,74,0);c.quadraticCurveTo(34,24,0,0);c.closePath();out(c,'#3FA45B',7);c.restore();}
    // the mango for the bag
    if(t<q.BAG){const u=seg(t,q.POKE[1],q.BAG),y=lerp(BR[1]+22,-215,u*u);c.save();c.translate(lerp(640,X2+128,u),y);c.rotate(u?u*2:Math.sin(t*2)*.05);mango19(c,1.1);c.restore();if(u>0)burst(c,640,BR[1]+60,t-q.POKE[1],70,'#FFFFFF');}
    c.restore();}
  // home
  if(x1>1700){const x=2075;c.save();c.beginPath();c.rect(x-215,-760,900,764);out(c,'#FFFFFF',12);c.fillStyle='#FF9E7A';c.fillRect(x-209,-754,888,90);c.fillStyle='#F6E9D8';c.fillRect(x-209,-110,888,108);
    c.beginPath();c.roundRect(x-125,-570,250,572,[125,125,0,0]);out(c,COL.yellow,12);c.beginPath();c.roundRect(x-98,-542,196,544,[98,98,0,0]);out(c,COL.blue,10);c.strokeStyle=I;c.lineWidth=7;c.beginPath();c.moveTo(x,-540);c.lineTo(x,0);c.stroke();c.strokeStyle='#4C63FF';c.lineWidth=8;for(const s of[-1,1])for(const y of[-400,-210]){c.strokeRect(x+s*48-28,y,56,140);}
    for(const s of[-1,1]){c.beginPath();c.arc(x+s*18,-250,9,0,TAU);out(c,COL.yellow,5);}
    c.beginPath();c.rect(x-150,-16,300,26);out(c,'#D9C6B0',9);
    for(let i=0;i<7;i++){const a=x-120+i*40;c.beginPath();c.arc(a,-600+Math.sin(i/6*Math.PI)*34,15,0,TAU);out(c,i%2?COL.yellow:'#FF8A1F',6);}c.restore();}
}
// ---------- free Ek Dandi, bag on the ground
function free(c:C2,t:number){if(t>=12.42){c.save();c.translate(X4+84,-196);c.scale(1.12,1.12);bag19(c,.8,0);c.restore();}
  if(t>=q.PLANT&&t<q.LANDS){const u=seg(t,q.HOP,q.LANDS),w=t-q.PLANT,sq=io(seg(t,q.HOP-.14,q.HOP-.02))*(t<q.HOP?1:0);const a=t<17.6?9*Math.sin(w*26)*Math.exp(-w*6):t<q.FLEE+.5?-5*eo(seg(t,17.9,18.05))*(1-seg(t,18.9,19.1)):kf(t,[[19.4,0],[19.52,7],[19.6,0]]);
    dandi(c,lerp(FREE,X5-80,u),-Math.sin(u*Math.PI)*150,a+(u>0&&u<1?Math.sin(u*Math.PI)*12:0),{...eyes(t),len:LEN-sq*46,wd:40+sq*10});}}
// ---------- cover
const FL:[number,number,number,number][]=[[0,-190,-520,-.75],[1,205,-560,.7],[2,265,-215,.35]];
function cover(c:C2,t:number){const u=t,g=eo(seg(t,q.GRAB-.05,q.GRAB+.05));
  c.save();c.translate(0,-255);c.rotate(u*.25);const R=(300+u*40)*(t<q.GRAB?1:lerp(1,.2,seg(t,q.GRAB,q.GRAB+.12)));if(t<q.GRAB+.12)for(const [k,f] of [[1.09,I],[1,COL.yellow],[.66,'#FFF3DC']] as [number,string][]){c.beginPath();for(let i=0;i<28;i++){const a=i*Math.PI/14,r=R*k*(i%2?.62:1);c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fillStyle=f;c.fill();}c.restore();
  for(const [i,fx,fy,r] of FL){const v=t<.1?t*.5:.05+(t-.1)*2.6,d=i===0?-1:1,k=1+v*.9;floater(c,fx*k,-255+(fy+255)*k+v*v*60,i===2?.95:.82,-d,r+d*Math.max(0,t-.1)*3,i===2?[-10,-20,120,150,-120,-150,58,20,-48,-10]:[-24,-20,130,165,-110,-140,60,20,-40,-70],bandGoon(t,HB[i],{face:'dizzy',m:i===2?.95:.36}));}
  const x=lerp(-330,-132,Math.pow(seg(t,.1,q.GRAB),1.6)),y=lerp(-175,-190,seg(t,.1,.7));const hp=(p:'back'|'front')=>{c.save();c.translate(x,y);c.scale(.92,.92);hand19(c,p,g,t);c.restore();};
  hp('back');const sq=t>q.GRAB?Math.sin((t-q.GRAB)*50)*4*Math.exp(-(t-q.GRAB)*8):0;dandi(c,0,0,sq+(t<.3?Math.sin(t*40)*2*(1-t/.3):0),{...eyes(t),wd:46});hp('front');
  if(t>q.GRAB){c.strokeStyle=I;c.lineCap='round';c.lineWidth=9*(1-(t-q.GRAB)/.25);for(let i=0;i<8;i++){const a=i*TAU/8+.4,r=105+(t-q.GRAB)*300;c.beginPath();c.moveTo(Math.cos(a)*r,y+Math.sin(a)*r);c.lineTo(Math.cos(a)*(r+36),y+Math.sin(a)*(r+36));c.stroke();}}}
// ---------- camera [time, cx, cy, zoom, length of the move]
const G=(z:number,g=430)=>-g/z;
const CAM:V[]=[[0,0,-275,1.5,0],[q.WIDE,-95,-300,1.75,.001],[1.55,-250,G(1.02),1.02,.45],[2.75,170,G(1.3),1.3,.6],[5.0,640,G(1.0,500),1.0,.75],[7.55,850,G(1.0,470),1.0,.6],[8.85,1370,G(1.1),1.1,.4],[11.5,1390,G(1.15),1.15,.5],[12.5,X4+190,-452,2.45,.5],[q.REACH-.02,X4+120,-340,1.55,.3],[q.HOME,X4+190,G(1.3),1.3,.001],[17.28,1505,G(.96),.96,.4],[19.12,1765,G(1.4,450),1.4,.35]];
const cam=(t:number):V=>{let v=[CAM[0][1],CAM[0][2],CAM[0][3]];for(const k of CAM.slice(1))if(t>=k[0]){const u=io((t-k[0])/k[4]);v=[lerp(v[0],k[1],u),lerp(v[1],k[2],u),v[2]*Math.pow(k[3]/v[2],u)];}if(t<q.WIDE)v[2]*=1+.05*t;return v;};
function world(c:C2,t:number,v:V){const [cx,cy,z]=v;c.save();c.scale(z,z);c.translate(-cx,-cy);lane(c,cx,z,t);
  if(t<q.WIDE)cover(c,t);else{if(t<17.2)goons(c,t);else goons(c,t);free(c,t);dada(c,t);
    // the bag of the boss hangs in front, taps of the stick
    for(const k of [...q.TEST,...q.TOKS,...q.TOK1.slice(1),...q.TOK2,...q.TOK3]){const u=t-k;if(u>=0&&u<.22&&!(k>=5&&k<5.2)){const x=plant(k)[0];c.strokeStyle=I;c.lineCap='round';c.lineWidth=7*(1-u/.22);for(const s of[-1,1]){c.beginPath();c.moveTo(x+s*(22+u*150),-8);c.lineTo(x+s*(46+u*200),-26-u*60);c.stroke();}}}
    if(t>q.CLICK&&t<q.CLICK+.4){const k=seg(t,q.CLICK,q.CLICK+.4),r=(1-k)*46;c.save();c.translate(X4+196,-498);c.rotate(k*1.5);c.fillStyle='#FFFFFF';c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,R=i%2?r*.25:r;c.lineTo(Math.cos(a)*R,Math.sin(a)*R);}c.closePath();out(c,'#FFFFFF',4);c.restore();}
    if(t>q.PULL&&t<q.PULL+.34)burst(c,X4+20,-560,t-q.PULL,80,'#FFFFFF');
    if(t>q.SLAP&&t<q.SLAP+.34)burst(c,X4+170,-520,t-q.SLAP,48,COL.yellow);
    if(t>q.LANDS){const u=t-q.LANDS;for(let i=0;i<3;i++){const w=u-.12-i*.16;if(w<0||w>.7)continue;const s=1.5*back(w/.15)*(1-seg(w,.5,.7));c.save();c.translate(X5-150-i*34+Math.sin(w*7+i)*10,-470-w*170);c.scale(s,s);c.beginPath();c.moveTo(0,14);c.bezierCurveTo(-30,-8,-14,-28,0,-12);c.bezierCurveTo(14,-28,30,-8,0,14);c.closePath();out(c,'#FF5B7B',5);c.restore();}}}
  c.restore();}
// ---------- the proof
const PH:V[]=[[-225,-400,-7],[215,-300,6],[-40,150,-3]];
function proof(c:C2,t:number){c.fillStyle='#1B2A6B';c.fillRect(-700,-1100,1400,2200);c.save();c.rotate(t*.12);for(let i=0;i<20;i++){c.rotate(TAU/20);if(i%2)continue;c.fillStyle='#24378A';c.beginPath();c.moveTo(0,0);c.lineTo(1700,-260);c.lineTo(1700,260);c.fill();}c.restore();
  q.PHOTO.forEach((b:number,i:number)=>{const u=t-b;if(u<0)return;const k=lerp(1.7,1,eo(u/.12)),[x,y,r]=PH[i],w=440,h=500,T=q.SHOT[i];c.save();c.translate(x,y);c.rotate((r+(1-eo(u/.12))*12)*RAD);c.scale(k,k);
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-w/2-10,-h/2+4,w+44,h+64);c.beginPath();c.rect(-w/2-22,-h/2-22,w+44,h+74);out(c,'#FFFFFF',9);
    c.save();c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();const z=.8,hx=HX(T),cx=hx+[-10,60,75][i],cy=-345;world(c,T,[cx,cy,z]);c.restore();c.beginPath();c.rect(-w/2,-h/2,w,h);c.lineWidth=7;c.strokeStyle=I;c.stroke();
    const d=eo((u-.14)/.2);if(d>0){c.translate((hx-24-cx)*z,(-300-cy)*z);c.rotate(24*RAD);for(const [lw,kk] of [[24,'#FFFFFF'],[14,'#FF2E1F']] as [number,string][]){c.strokeStyle=kk;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.ellipse(0,0,66,142,0,-1.4,-1.4+TAU*1.04*d);c.stroke();}}
    c.restore();});
  const s=t-q.SLAB;if(s>=0)tag(c,'YAHIN THI!',0,500,150,COL.yellow,I,-3+Math.sin(s*50)*3*Math.exp(-s*9),lerp(1.6,1,eo(s/.12)));}
export default makeScene2D(function*(view){const time=createSignal(0);view.fill('#D9F5E4');
  view.add(<Draw fn={c=>{const t=Math.min(time(),END-.001);c.save();
    const H:[number,number][]=[[0,22],[q.GRAB,16],[q.POK[0],22],[q.POK[1],12],[q.POK[2],14],[q.POKE[0],18],[q.POKE[1],8],[q.FALL,22],[q.RAIN[0],8],[q.RAIN[1],8],[q.RAIN[2],10],[q.STAMP[0],14],[q.STAMP[1],18],[q.CRUNCH,18],[q.YELL,16],[q.PHOTO[0],12],[q.PHOTO[1],12],[q.PHOTO[2],14],[q.SLAB,16],[q.SLAP,10],[q.LANDS,8]];let sx=0,sy=0;for(const [h,a] of H){const [x,y]=shake(t,[h],a);sx+=x;sy+=y;}c.translate(sx,sy);
    if(t>=q.PHOTO[0]&&t<q.HOME)proof(c,t);else world(c,t,cam(t));
    for(const a of[q.WIDE,q.PHOTO[0],q.HOME]){const w=1-Math.abs(t-a)/.06;if(w>0){c.globalAlpha=w*.8;c.fillStyle='#FFF';c.fillRect(-700,-1100,1400,2200);c.globalAlpha=1;}}
    c.restore();}}/>);
  yield* time(END,END,linear);});
