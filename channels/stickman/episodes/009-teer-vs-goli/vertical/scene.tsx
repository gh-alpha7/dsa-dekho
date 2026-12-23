import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {Pose,Skin,mix,keys,joints,armTo,burst,shake,tag,dust,floater,bow,A5,Z7,archer,arrow9,cork9,popGun,topiwala,kite9,moth9} from './moves';
type C2=CanvasRenderingContext2D;type V=number[];
const q=CU as any,END=q.end,TAU=Math.PI*2,D=Math.PI/180,S=1.15,RH=q.RH,TOP=q.TOP,N=q.N as number,HL=q.HOLE as number;
const PR=q.P as {M:number,H:number,F:number,HOLD:number,LAND:number,dx:number,rot:number}[];
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const k1=(t:number,k:[number,number][])=>keys(t,k.map(([a,b])=>[a,[b]]) as any)[0];
const SKY='#36CFA8',GROUND='#123B4A',DX=20;
// ---------- flights. everything ends at (0,-H), level
const HX=390,bez=(a:V,b:V,c:V,u:number)=>[0,1].map(i=>(1-u)*(1-u)*a[i]+2*u*(1-u)*b[i]+u*u*c[i]);
const bezA=(a:V,b:V,c:V,u:number)=>Math.atan2((1-u)*(b[1]-a[1])+u*(c[1]-b[1]),(1-u)*(b[0]-a[0])+u*(c[0]-b[0]));
const REL=PR.map(p=>p.M-p.F);
const nextShot=(t:number)=>{for(let i=0;i<N;i++)if(REL[i]>t)return i;return -1;};
const lastShot=(t:number)=>{let r=-1;for(let i=0;i<N;i++)if(REL[i]<=t)r=i;return r;};
const elev=(i:number)=>Math.atan2(PR[i].H-345,HX-120);          // aim over the horizon, radians
// ---------- where the wall bends: x offset at height h
function bend(h:number,t:number){let a=0;if(t>q.TUG&&t<q.PLOP){const u=(t-q.TUG)/(q.PLOP-q.TUG);a=Math.sin((t-q.TUG)*TAU*1.9)*(26+60*u);}
  else if(t>=q.PLOP&&t<q.PLOP+.4)a=86*Math.exp(-(t-q.PLOP)*9)*Math.cos((t-q.PLOP)*24);
  if(t>q.CRACK+.12)a+=-Math.pow(cl((t-q.CRACK-.12)/.35),2)*150*Math.sin(cl(h/TOP)*Math.PI*1.5)+Math.sin(t*70)*5;return a*Math.pow(cl(h/TOP),1.3);}
const rowH=(i:number)=>(i+.5)*RH;
// ---------- the two men
type Man={sh:V,dir:number,rot:number,p:Pose,face:any,wep:'bow'|'gun'|null,ang:number,pull:number,nock:boolean,load:boolean,back:boolean,hot:number};
const bowPose=(base:Pose,e:number,pull:number):Pose=>{const p=[...base];p[4]=p[5]=90+e/D;const d=lerp(-36,44,pull),[a,b]=armTo(-Math.cos(e)*d+ (pull<.5?0:0),Math.sin(e)*d-0,-1);const far=pull<.02;p[2]=far?-60:a;p[3]=far?20:b;return p;};
const gunPose=(base:Pose,e:number,kick:number):Pose=>{const p=[...base];const r=86-kick*30,[a,b]=armTo(Math.cos(e)*r,-Math.sin(e)*r,1);p[2]=a;p[3]=b;p[4]=30;p[5]=80;return p;};
const LEG=[30,6,-30,-16];
const ground=(p:Pose,air=0)=>{const j=joints(p);return -(j.low+118-(118+j.sh[1]))*S-air;};   // shoulder height for a man who stands
const shAt=(x:number,dir:number,p:Pose,air=0):V=>{const j=joints(p);return [x+dir*j.sh[0]*S,-(j.low-j.sh[1])*S-air];};
/** climbing: hands on rungs. H = height of the shoulders */
function climbPose(H:number,sx:number,wall:number,dir:number):Pose{const st=2*RH,P:Pose=[8,-8,0,0,0,0,0,0,0,0];const reach=Math.abs(wall-sx)/S;
  [0,1].forEach(h=>{const ph=H/st+h/2,k=Math.floor(ph),n=k+io((ph-k-.55)/.45),hy=(n-h/2)*st+62;const [a,b]=armTo(Math.min(reach,132),-(hy-H)/S,1);P[h?4:2]=a;P[h?5:3]=b;});
  const s=Math.sin(H/st*TAU);P[6]=66+34*s;P[7]=8-34*s;P[8]=66-34*s;P[9]=8+34*s;return P;}
const HA=(t:number)=>k1(t,[[8,345],[8.12,345]])+ (t>8?(TOP-6-345)*cl((t-8.05)/2.1):0);
const HB=(t:number)=>{if(t<8.05)return 345;if(t<q.SLIP)return 345+(t-8.05)/.95*430;if(t<q.SLIP+.3)return 775-108*Math.pow((t-q.SLIP)/.3,2);const u=cl((t-9.42)/.75);return lerp(667,TOP-6,u);};
const HT=(HL+.5)*RH+20;
const WL=-190,WR=96;                                            // where they hold on
const SEAT=-262,HILL=[-350,350];
function man(w:number,t:number):Man{
  const s=w?1:-1,dir=-s;let face:any='fierce',rot=0;
  const wp=w?'gun':'bow',m:Man={sh:[0,0],dir,rot:0,p:Z7.float,face,wep:wp as any,ang:0,pull:0,nock:false,load:false,back:false,hot:0};
  const L=(p:Pose,l:V=LEG)=>{const r=[...p];r.splice(6,4,...l);return r;};
  if(t<6.05){                                                    // ---- shooting
    const n=nextShot(t),l=lastShot(t),i=n<0?N-1:n,u=l<0?9:t-REL[l],gap=n<0?1:REL[n]-(l<0?-1:REL[l]);
    const draw=n<0?0:t<.02?0:cl(1-(REL[n]-t)/Math.min(.34,gap*.8)),e=n<0?elev(N-1):lerp(l<0?elev(i):elev(l),elev(i),io(draw*2));
    const calm=l>=0&&l<2&&u>.35&&(n<0||REL[n]-t>.42);
    let cr=0,air=0;if(i===2||l===2)cr=t<2.05?io((t-1.8)/.2):1-io((t-2.35)/.25);
    if(!w&&t>1.0&&t<1.7)air=Math.max(0,1-Math.pow((t-1.3)/.24,2))*150;
    if(t>3&&t<6.05)air=Math.max(0,.09-Math.abs(u-.03))*130;
    const legs=mix(LEG as any,[74,-34,26,-60] as any,cr) as V;
    if(!w){m.p=L(bowPose([-5-e/D*.14,-3-e/D*.2,0,0,0,0,0,0,0,0],e,u<.06?0:draw),legs);m.pull=u<.06?0:draw;m.nock=draw>.12;m.ang=-e/D;if(calm){m.p=L(A5.watch);m.p[1]=26;m.ang=62;m.nock=false;}}
    else{const k=u<.12?1-u/.12:0,bk=t>1.0&&t<1.62;m.p=L(gunPose([-4-e/D*.14-k*9,-3-e/D*.2,0,0,0,0,0,0,0,0],e,k),legs);m.ang=90-e/D;m.load=u>.07&&n>=0;m.hot=k;
      if(bk){m.dir=1;const [a,b]=armTo(-70,4,1);m.p=L([10,-6,a,b,60,140,0,0,0,0]);m.ang=-90;face='grin';}
      if(calm&&!bk){m.p=L([4,24,40,60,-20,-10,0,0,0,0]);m.ang=60;}}
    if(l===0&&t>.5&&t<1.05)face='what';else if(!w&&t>1.0&&t<1.7)face='grin';
    m.sh=shAt(s*HX,m.dir,m.p,air);m.face=face;return m;}
  m.back=true;const base:Pose=[-2,-2,10,16,-14,-8,9,4,-9,-10];
  if(t<q.CLIMB+.05){                                             // ---- at the foot of the wall
    const x=lerp(s*HX,w?258:-318,io((t-(w?6.7:6.62))/.3));let p=[...base];p[1]=-30;face='what';let air=0;
    if(!w){for(const h of q.HOP)air=Math.max(air,150*(1-Math.pow((t-h-.17)/.17,2)));if(air>0){p=[-6,-24,150,172,-20,-30,20,-10,-10,-50];}}
    else if(t<6.75)p=[-10,-34,150,196,-14,-8,9,4,-9,-10];
    if(t>6.6&&t<6.95){const f=Math.sin(t*26)*30;p[6]=f;p[8]=-f;p[1]=0;}
    const K=w?q.KN2:q.KN;if(t>K[0]-.22&&t<K[1]+.2){const near=Math.min(...K.map((k:number)=>Math.abs(t-k))),[a,b]=armTo(lerp(82,52,cl(near/.08)),-20,1);p[2]=a;p[3]=b;p[1]=6;face='what';}
    const O=w?q.KN:q.KN2;if(t>O[0]&&t<O[1]+.25){p[1]=16;p[0]=12;face='scared';}
    if(t>7.8){const u=io((t-7.8)/.2);p=mix(p,climbPose(345,x,w?WR:WL,dir),u);face='fierce';}
    m.sh=shAt(x,dir,p,Math.max(0,air));m.p=p;m.face=face;return m;}
  if(t<q.NOSE){const H=w?HB(t):HA(t),x=w?258:-318;m.p=climbPose(H,x+0,w?WR:WL,dir);m.sh=[x,-H];const sl=w&&t>q.SLIP&&t<q.SLIP+.4;face=sl?'scared':'fierce';
    if(sl){m.p[2]=150+Math.sin(t*50)*20;m.p[4]=140-Math.sin(t*50)*20;m.p[3]=170;m.p[5]=175;}
    const u=io((t-10.12)/.13);m.p=mix(m.p,TOPP(w),u);m.sh=[lerp(x,topX(w),u),-lerp(H,TOP+20,u)];m.face=face;return m;}
  if(t<q.TUG){                                                   // ---- nose to nose, empty weapons
    let p=TOPP(w);face='what';if(t<q.GRAB-.08)p=mix(p,[20,-14,p[2],p[3],p[4],p[5],...p.slice(6)],cl((t-q.NOSE-.2)/.1)*.45);
    else if(!w&&t<q.RATTLE-.06){p=mix(p,[16,8,p[2],p[3],-128,-172,...p.slice(6)],io((t-q.GRAB+.08)/.12));p[4]+=Math.sin(t*34)*13;face=t>11.05?'scared':'fierce';}
    else if(w&&t<q.RATTLE-.06){const k=t>=q.CLICK&&t<q.CLICK+.1||t>=q.CLICK+.22&&t<q.CLICK+.3?1:0,[a,b]=armTo(66-k*8,-10,1);p=mix(p,[10,0,a,b,p[4],p[5],...p.slice(6)],io((t-q.GRAB+.08)/.12));m.wep='gun';m.back=false;m.ang=90;face=t>q.CLICK+.1?'scared':'fierce';}
    if(t>=q.RATTLE-.06){p=[...p];p[0]=10;p[1]=lerp(0,62,io((t-q.RATTLE+.06)/.1));face=t<11.62?'what':'grin';}
    const g=io((t-11.62)/.22);m.p=mix(p,tug(w,t),g);m.sh=[lerp(topX(w),tugX(w,t),g),-lerp(TOP+20,HT,g)];m.face=face;return m;}
  if(t<q.FALL){const g=t>=q.PLOP?eo((t-q.PLOP)/.12):0;let p=tug(w,t);m.sh=[tugX(w,t),-HT];
    if(g){const o=[...p];const [a,b]=armTo(120,10,1);o[4]=a;o[5]=b;const u=t<q.CRACK+.05?1:0;o[2]=lerp(p[2],150,u);o[3]=lerp(p[3],185,u);if(!u){o[2]=58;o[3]=120;}o[0]=-8;o[1]=u?-10:lerp(10,64,cl((t-q.CRACK)/.3));p=mix(p,o,g);face=u?'laugh':t<q.CRACK+.2?'what':'scared';m.sh[0]+=bend(HT,t)*.6;}
    m.p=p;m.face=face;return m;}
  if(t<q.CLEAR-.2){const u=t-q.FALL,v=w?1:-1;m.wep=null;m.p=mix(Z7.loose,A5.reach as any,.5+.5*Math.sin(t*20+w*2));m.p[2]=150+Math.sin(t*33)*25;m.p[4]=-140;m.sh=[tugX(w,q.FALL)+v*u*150,-Math.max(150,HT+260*u-2900*u*u)];m.rot=v*Math.min(u,.62)*7;m.face='scared';return m;}
  // ---- on the heaps, weapons mixed up
  const x=HILL[w],see=t<q.SWAP+.1,aim=io((t-q.AIM)/.16);m.back=false;m.wep=w?'bow':'gun';let p=[...Z7.sit];p[6]=70;p[7]=4;p[8]=58;p[9]=-6;m.sh=[x,SEAT];
  if(see){p[0]=Math.sin(t*9)*7;p[1]=Math.sin(t*9+1)*10;face='dizzy';}
  else if(t<q.SEE+.0){p[1]=24;face='what';}else if(t<q.AIM){p[1]=2;face=t<q.SEE+.16?'what':'grin';}
  const tr=t>q.AIM+.3&&t<q.FIRE?Math.sin(t*80)*1.6:0,after=t-q.FIRE;
  if(!w){m.load=t<q.FIRE;const g=[...gunPose(p,0,after>0&&after<.2?1-after/.2:0)];g[6]=p[6];const lap=[...p];const [a,b]=armTo(60,58,1);lap[2]=a;lap[3]=b;p=mix(lap,g,aim);p[0]+=tr;m.ang=lerp(38,90,aim);m.hot=after>0&&after<.12?1:0;}
  else{const e=0,pl=cl((t-q.AIM-.1)/.3),bp=bowPose(p,e,.03+pl*.97);const lap=[...p];lap[4]=60;lap[5]=100;lap[2]=30;lap[3]=100;p=mix(lap,bp,aim);p[0]+=tr;m.ang=0;m.pull=aim>0?pl:0;m.nock=true;
    if(after>0){m.wep=null;p[4]=p[5]=90+Math.sin(after*30)*6*Math.exp(-after*5);if(t>q.TOK+.25){const g=io((t-q.TOK-.25)/.2);const [a,b]=armTo(104,2,1);p[2]=lerp(p[2],a,g);p[3]=lerp(p[3],b,g);p[4]=lerp(90,34,g);p[5]=lerp(90,60,g);}}}
  if(t>=q.AIM)face='fierce';if(after>0)face=after<.35?(w?'fierce':'grin'):'what';if(t>q.DOWN){p[1]=24;face='what';}if(t>q.PIN)p[1]=w?0:4;
  m.p=p;m.face=face;return m;
}
function topX(w:number){return w?196:-222;}
function TOPP(w:number):Pose{const [a,b]=armTo(70,30,1),[c,d]=armTo(96,34,1);return [40,4,a,b,c,d,60,-10,20,-30];}
const tugX=(w:number,t:number)=>(w?236:-300)+bend(HT,t)*.75+(t<q.PLOP&&t>q.TUG?Math.sin((t-q.TUG)*TAU*1.9)*14:0);
function tug(w:number,t:number):Pose{const x=tugX(w,t),hx=pull(t)+(w?66:-196)+DX+bend(HT,t),r=Math.abs(hx-x)/S,s=Math.sin((t-q.TUG)*TAU*1.9)*(w?1:-1);const [a,b]=armTo(Math.min(140,r),4,1),[c,d]=armTo(Math.min(140,r-20),8,1);return [-16+s*12,6,a,b,c,d,92,60+s*10,60,24-s*10];}
const pull=(t:number)=>t<q.TUG?Math.sin(t*90)*5:Math.sin((t-q.TUG)*TAU*1.9)*24;
// ---------- camera: x, height of the middle over the ground, zoom
const CAM:[number,V][]=[[0,[0,500,1]],[2.6,[0,500,1]],[4.4,[0,600,.98]],[5.6,[0,745,.93]],[6.05,[0,700,.93]],[7.0,[0,560,1.08]],[7.9,[0,560,1.08]],[8.5,[0,640,1.12]],[10.2,[0,1130,1.2]],[10.5,[0,TOP+40,1.55]],[11.35,[0,TOP+40,1.55]],[11.8,[0,960,1.24]],[12.95,[0,930,1.28]],[13.15,[0,900,1.2]],[13.6,[0,700,.95]],[14.2,[0,520,1.0]],[14.8,[0,520,1.0]],[14.95,[-300,330,1.62]],[15.36,[-300,330,1.62]],[15.52,[300,330,1.62]],[15.78,[300,330,1.62]],[15.98,[0,460,1.04]],[17.3,[0,460,1.06]],[17.8,[0,430,1.1]],[END,[0,410,1.13]]];
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(SKY);
  function sky(c:C2,t:number,cam:V){c.fillStyle=SKY;c.fillRect(-540,-960,1080,1920);const y=(cam[1]-340)*.35;c.save();c.translate(-cam[0]*.2,y-90);
    c.fillStyle='#5BDDBC';for(let i=0;i<14;i++){c.save();c.rotate(i*TAU/14+t*.05);c.beginPath();c.moveTo(0,0);c.lineTo(-120,-1700);c.lineTo(120,-1700);c.fill();c.restore();}
    c.fillStyle='#FFE27A';c.beginPath();c.arc(0,0,330,0,7);c.fill();c.restore();
    for(let i=0;i<5;i++){const x=((rnd(i,1)*1500+t*(14+i*5))%1500)-750,yy=-700+i*230+(cam[1]-340)*.6-(i>2?900:0),s=.8+rnd(i,2)*.5;c.save();c.translate(x-cam[0]*.4,yy);c.scale(s,s);c.fillStyle='#FFFFFF';for(const [a,b,r] of [[-80,0,40],[-28,-24,56],[40,-16,48],[88,4,34]]){c.beginPath();c.arc(a,b,r,0,7);c.fill();}c.fillRect(-82,0,172,38);c.restore();}}
  const pair=(c:C2,a=true,k=true)=>{if(k){c.save();c.translate(-16,0);cork9(c);c.restore();}if(a)arrow9(c);};
  // row i of the wall
  function wall(c:C2,t:number,only?:number){for(let i=0;i<N;i++){if(t<PR[i].LAND||t>=q.FALL)continue;const loose=i===HL&&t>q.RATTLE-.02;if(loose&&t>=q.PLOP)continue;if((only===i)!==(only!==undefined))continue;
      const h=rowH(i),u=t-PR[i].LAND,sq=u<.12?Math.sin(u/.12*Math.PI)*10:0;let x=PR[i].dx+DX+bend(h,t),y=-h+sq,r=PR[i].rot;
      for(let k=i+1;k<Math.min(N,i+4);k++){const v=t-PR[k].LAND;if(v>0&&v<.1)y+=Math.sin(v/.1*Math.PI)*4;}
      if(i<6)for(const k of [...q.KN,...q.KN2]){const v=t-k;if(v>0&&v<.15)x+=Math.sin(v*80)*6*(1-v/.15);}
      if(loose){x+=pull(t);r+=Math.sin(t*75)*(t<q.TUG?4:1.5);}
      c.save();c.translate(x,y);c.rotate(r*D);if(loose&&(t<11.95)){const g=.5+.5*Math.sin((t-q.RATTLE)*TAU*4.5);c.save();c.globalAlpha=.6+.4*g;c.strokeStyle=g>.5?'#FFFFFF':COL.yellow;c.lineCap='round';c.lineWidth=78+g*22;c.beginPath();c.moveTo(-222,0);c.lineTo(62,0);c.stroke();c.restore();}pair(c);c.restore();}}
  // the pair on its way down
  function falling(c:C2,t:number){PR.forEach((p,i)=>{if(t<p.M||t>=p.LAND)return;const u=Math.max(0,t-p.M-p.HOLD),k=cl(u/(p.LAND-p.M-p.HOLD)),y=-p.H+.5*q.G*u*u,z=i?1:lerp(3.3,1,io((t-p.M-.1)/.16));c.save();c.translate(lerp(0,p.dx+DX,k),y);c.rotate((Math.sin(k*Math.PI)*(i%2?16:-16)+p.rot*k)*D);c.scale(z,z);pair(c);c.restore();});}
  function shots(c:C2,t:number){PR.forEach((p,i)=>{const u=(t-(p.M-p.F))/p.F;if(u<0||t>=p.M)return;
      if(i===0){const g=(1-cl(t/.4))*24,z=3.3;for(const s of[-1,1]){c.save();c.translate(s*g+(s<0?0:-16*z*cl((t-.36)/.04)),-p.H+Math.sin(t*60+s)*3);c.scale(z,z);if(s<0)arrow9(c);else cork9(c);c.restore();}
        c.strokeStyle='#FFFFFF';c.lineCap='round';for(let k=0;k<10;k++){const s=k%2?1:-1,x=s*(300+((rnd(k)*500+t*1500)%420));c.lineWidth=8+rnd(k,4)*8;c.beginPath();c.moveTo(x,-p.H+(rnd(k,2)-.5)*330+(k%4<2?150:-150));c.lineTo(x+s*130,-p.H+(rnd(k,2)-.5)*330+(k%4<2?150:-150));c.stroke();}return;}
      const e=elev(i),cr=i===2?-86:0,back_=i===1;const sy=-345-cr,P2=[0,-p.H];
      for(const s of[-1,1]){const P1=[s*120,-p.H],r=s<0?212:235;let P0=[s*HX-s*Math.cos(e)*r,sy-Math.sin(e)*r];if(back_)P0=s<0?[-HX+212,-345-140]:[HX-215,-350];
        const [x,y]=bez(P0,P1,P2,u),a=bezA(P0,P1,P2,u);c.save();c.translate(x,y);c.rotate(s<0?a:a+Math.PI);if(s<0)arrow9(c);else cork9(c);c.restore();}});}
  // everything whirling down
  function collapse(c:C2,t:number){const u=t-q.FALL;if(u<0||t>q.BOOM+.25)return;
    for(let i=0;i<N;i++){if(i===HL)continue;const d=(i>HL?0:.12*(1-i/HL))*1,v=Math.max(0,u-d),h=rowH(i),vx=(rnd(i,3)-.5)*900,x=PR[i].dx+DX+bend(h,q.FALL)+vx*v,y=Math.min(-30,-h-(120+rnd(i,4)*420)*v+3100*v*v),sp=y>=-30?0:1;c.save();c.translate(x,y);c.rotate((PR[i].rot*D)+(rnd(i,5)-.5)*(y>=-30?3:11*v));if(i%3===2){arrow9(c);c.translate(90*v,-120*v);cork9(c);}else pair(c);c.restore();}
    if(t<q.BOOM-.03)for(const w of[0,1]){c.save();c.translate((w?120:-60)+(w?-260:300)*u,-(HT+520*u-2700*u*u));c.rotate(u*9*(w?1:-1));c.scale(S,S);if(w)popGun(c,false);else bow(c,0);c.restore();}
    if(t<q.CLEAR){c.save();c.translate(-150-60*u,-690-260*u);c.rotate(u*2);kite9(c,t);c.restore();}}
  // the two heaps
  const SL:V[]=[];for(const w of[0,1])for(let i=0;i<15;i++){const r=i<7?0:i<12?1:2,n=[7,5,3][r],k=i-[0,7,12][r];SL.push([HILL[w]+(w?1:-1)*20+((k+.5)/n-.5)*[330,240,130][r],-22-r*44-rnd(i,w+3)*14,(rnd(i,w+6)-.5)*50+(rnd(i,w)>.5?180:0),i%3]);}
  function heaps(c:C2){for(const [x,y,r,k] of SL){c.save();c.translate(x,y);c.rotate(r*D);c.translate(60,0);if(k===2){c.translate(-90,0);cork9(c);}else if(k===1){c.scale(.86,.86);arrow9(c);}else{c.scale(.86,.86);pair(c);}c.restore();}}
  function boom(c:C2,t:number){const u=t-q.BOOM;if(u<-.05||u>1)return;const g=eo((u+.05)/.16),f=1-io((u-.4)/.42);c.save();c.globalAlpha=cl(f*1.3);for(let i=0;i<46;i++){const x=(rnd(i,1)-.5)*1250,y=-rnd(i,2)*760*g,r=(120+rnd(i,3)*150)*g*(.55+.45*f);c.fillStyle=i%3?COL.cream:i%2?'#FFFFFF':'#EAD3A6';c.beginPath();c.arc(x*(1+u*.35)+Math.sin(u*3+i)*20,y-u*70,r,0,7);c.fill();}c.restore();}
  function person(c:C2,w:number,t:number){const m=man(w,t),j=joints(m.p);
    const o:Partial<Skin>={face:m.face};if(w===1&&m.wep==='gun'&&!m.back||w===0&&m.wep==='gun'){o.held=c=>popGun(c,m.load,m.hot);o.heldA=m.ang;}
    let sk=w?topiwala(t,o):archer(t,m.p[0],0,0,o);if(m.back&&m.wep){const b0=sk.behind;sk={...sk,behind:(c,n)=>{if(b0)b0(c,n);c.save();c.rotate(m.p[0]*D);if(w){c.translate(-44,-40);c.rotate(-.35);popGun(c,false);}else{c.translate(-60,-70);c.rotate(Math.PI);bow(c,0);}c.restore();}};}
    const to=floater(c,m.sh[0],m.sh[1],S,m.dir,m.rot,m.p,sk);
    if(m.wep==='bow'&&!m.back||(w===1&&t>=q.FIRE)){const f=to(j.fF),b=to(j.fB);
      if(m.wep==='bow'){c.save();c.translate(b[0],b[1]);c.scale(m.dir*S,S);c.rotate(m.ang*D);const pl=m.pull>.05?1:0;let nk:V|undefined;if(pl){const X=(f[0]-b[0])/S*m.dir,Y=(f[1]-b[1])/S,a=-m.ang*D;nk=[Math.min(-34,X*Math.cos(a)-Y*Math.sin(a)),X*Math.sin(a)+Y*Math.cos(a)];}
        const u=t-(lastShot(t)<0?9:REL[lastShot(t)]);if(!nk&&u<.3)nk=[-34+Math.sin(u*90)*20*Math.exp(-u*12),0];bow(c,nk?Math.max(0,-nk[0]-34):0,nk);c.restore();}
      const sk2=w?COL.cream:COL.ink,ed=w?COL.ink:COL.cream;const fist=(x:V)=>{c.fillStyle=sk2;c.strokeStyle=ed;c.lineWidth=9;c.beginPath();c.arc(x[0],x[1],20*S,0,7);c.stroke();c.fill();};
      if(m.nock||(w===1&&t>=q.FIRE)){let a=Math.atan2(b[1]-f[1],(b[0]-f[0])*m.dir);if(w===1&&t>=q.FIRE)a=lerp(0,-1.15,io((t-q.TOK-.25)/.2));if(w===1&&t<q.AIM+.05)a=-.9;
        c.save();c.translate(f[0],f[1]);c.scale(m.dir,1);c.rotate(a);c.translate(w===1&&t>=q.FIRE?230-18-60*io((t-q.TOK-.25)/.2):218,0);arrow9(c);c.restore();fist(f);}
      if(m.wep==='bow')fist(b);}
    return {m,j,to};}
  const tok=(c:C2,x:number,y:number,u:number)=>{if(u<0||u>.2)return;c.strokeStyle=COL.ink;c.lineCap='round';c.lineWidth=11*(1-u/.2)+2;for(let i=-1;i<2;i++){c.beginPath();const s=Math.sign(x);c.arc(x-s*40,y,60+u*300+0*i,s>0?-.7:Math.PI-.7,s>0?.7:Math.PI+.7);c.stroke();}};
  view.add(<Draw fn={c=>{const t=Math.min(time(),END),v=keys(t,CAM as any) as V,hits=[...PR.map(p=>p.M),q.TOK,q.PLOP],[sx,sy]=shake(t,hits,t<.8?26:12),[bx,by]=shake(t,[q.BOOM,q.BOOM+.1],46);
    c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();sky(c,t,v);c.translate(sx+bx,sy+by);
    c.scale(v[2],v[2]);c.translate(-v[0],v[1]-90/v[2]);                         // middle of the picture = v[1] over the ground, a bit under centre
    c.fillStyle=GROUND;c.fillRect(-1500,0,3000,1600);c.fillStyle='#1B5266';for(let i=0;i<26;i++){c.beginPath();c.ellipse((rnd(i,1)-.5)*1500,60+rnd(i,2)*760,50+rnd(i,3)*70,12+rnd(i,4)*10,0,0,7);c.fill();}c.fillStyle=COL.cream;c.fillRect(-1500,-5,3000,10);
    // kite
    const kp=(t:number):V=>{const u=t-q.KT;return u<0?[-700*(-u/.75)-20,-PR[q.KITE].H+30+Math.sin(u*9)*40+u*-60]:[-130,-lerp(PR[q.KITE].H-30,rowH(q.KITE)+20,cl(u/.24))];};
    if(t>q.KT-.8&&t<q.FALL){const [x,y]=kp(t);c.save();c.translate(x+(t>q.KT?bend(-y,t):0),y);c.rotate(t<q.KT?.5+Math.sin(t*8)*.2:-.35+Math.sin(t*3)*.05);c.scale(1.25,1.25);kite9(c,t);c.restore();}
    if(t>=q.CLEAR-.35)heaps(c);
    wall(c,t);
    // gap and crack
    if(t>=q.PLOP&&t<q.FALL){const h=rowH(HL),k=cl((t-q.CRACK)/.26);if(k>0){for(const [w,f] of [[24,COL.ink],[11,COL.yellow]] as [number,string][]){c.strokeStyle=f;c.lineWidth=w;c.lineJoin='miter';c.lineCap='butt';c.beginPath();const n=HL+1;for(let i=0;i<=n*k;i++){const hh=h-i*h/n;const X=DX-60+(i%2?46:-46)*(i?1:0)+bend(hh,t);i?c.lineTo(X,-hh):c.moveTo(X,-hh);}c.stroke();}}}
    shots(c,t);
    const show=t<q.BOOM+.12||t>q.CLEAR-.4;const b=show?person(c,1,t):null,a=show?person(c,0,t):null;
    wall(c,t,HL);falling(c,t);collapse(c,t);
    if(t>=q.PLOP&&t<q.FALL+.0&&a&&b){const f=a.to(a.j.fF),g=b.to(b.j.fF);c.save();c.translate(f[0],f[1]);c.rotate(-.5);c.translate(110,0);arrow9(c);c.restore();c.save();c.translate(g[0]-40,g[1]-20);c.scale(1.15,1.15);cork9(c);c.restore();}
    // hits
    PR.forEach((p,i)=>{const u=t-p.M;burst(c,0,-p.H,u,i?i<3?130:105:330,i%2?'#FFFFFF':COL.yellow);if(t>p.LAND&&i<10)dust(c,0,-i*RH,(t-p.LAND)*2,i?.45:.7);});
    for(const k of q.KN)tok(c,-205,-370,t-k);for(const k of q.KN2)tok(c,140,-370,t-k);
    // muzzle puffs
    // moth and dust puff
    if(t>q.GRAB+.05&&t<q.RATTLE+.5&&a){const u=t-q.GRAB-.05;c.save();c.translate(-300+Math.sin(u*9)*36-u*20,-TOP-80-u*230);c.scale(1.1,1.1);c.rotate(Math.sin(u*11)*.4);moth9(c,t);c.restore();}
    if(b&&t>q.CLICK&&t<q.CLICK+.75){const u=t-q.CLICK,g=b.to(b.j.fF);c.fillStyle='#FFFFFF';c.globalAlpha=1-u/.75;for(let i=0;i<5;i++){c.beginPath();c.arc(g[0]-150-u*(30+i*26),g[1]-10-u*(20+i*30)+Math.sin(i*2)*14,(12+i*3)*(1+u*1.4),0,7);c.fill();}c.globalAlpha=1;}
    if(t>=q.NOSE&&t<q.NOSE+.3){c.strokeStyle=COL.ink;c.lineCap='round';c.lineWidth=12;for(let i=0;i<5;i++){const n=-Math.PI/2+(i-2)*.42,r=110+(t-q.NOSE)*160;c.beginPath();c.moveTo(-13+Math.cos(n)*r,-TOP-70+Math.sin(n)*r);c.lineTo(-13+Math.cos(n)*(r+44),-TOP-70+Math.sin(n)*(r+44));c.stroke();}}
    burst(c,DX-10,-rowH(HL),t-q.PLOP,170,COL.yellow);
    // stars round dizzy heads
    for(const f of[a,b])if(f&&f.m.face==='dizzy'){const h=f.to(f.j.hd);for(let i=0;i<4;i++){const n=t*7+i*TAU/4;c.save();c.translate(h[0]+Math.cos(n)*105,h[1]-95+Math.sin(n)*24);c.rotate(t*4);c.fillStyle=COL.yellow;c.strokeStyle=COL.ink;c.lineWidth=6;c.beginPath();for(let k=0;k<10;k++){const r=k%2?10:24,e=k*TAU/10;c.lineTo(Math.cos(e)*r,Math.sin(e)*r);}c.closePath();c.stroke();c.fill();c.restore();}}
    // the last exchange: his bow against the cork
    if(t>=q.FIRE){const u=cl((t-q.FIRE)/(q.TOK-q.FIRE)),hy=SEAT,mx=0,d=Math.max(0,t-q.TOK-.12),y=Math.min(-46,-q.H2+.5*q.G*.62*d*d),k=cl(d/(q.DOWN-q.TOK-.12)),bo=y>=-46&&t<q.DOWN+.25?Math.sin((t-q.DOWN)/.25*Math.PI)*24:0;
      const X=lerp(350-167,0,u),Y=lerp(hy,-q.H2,Math.sin(u*Math.PI/2)),X2=lerp(-350+250,-30,u);
      if(u<1){c.strokeStyle='#FFFFFF';c.lineWidth=9;c.lineCap='round';for(const o of[-90,-30,40,100]){c.beginPath();c.moveTo(X+70,Y+o);c.lineTo(X+170,Y+o);c.stroke();}
        c.save();c.translate(X,Y);c.scale(-S,S);bow(c,0,[-34+Math.sin(t*90)*18,0]);c.restore();c.save();c.translate(X2,lerp(hy,-q.H2,u));c.scale(-1,1);c.translate(-84,0);cork9(c);c.restore();}
      else{c.save();c.translate(0,y-bo);c.rotate(-Math.PI/2*io(k)+(t>q.DOWN?Math.sin((t-q.DOWN)*24)*.12*Math.exp(-(t-q.DOWN)*6):0));c.scale(-S,S);bow(c,0);c.scale(-1,1);c.translate(6,0);c.save();c.scale(-1,1);cork9(c);c.restore();c.restore();}
      burst(c,0,-q.H2,t-q.TOK,240);dust(c,0,0,t-q.DOWN,.7);}
    // the kite comes home
    if(t>q.CLEAR&&b){const f=b.to(b.j.fF),tip=[f[0]-Math.cos(1.15)*152,f[1]-Math.sin(1.15)*152-14],u=cl((t-16.6)/(q.PIN-16.6)),x=lerp(560,tip[0],u)+Math.sin(u*14)*70*(1-u),y=lerp(-1150,tip[1]-6,u);c.save();c.translate(x,y);c.scale(.85,.85);c.rotate(Math.sin(u*14+1)*.4*(1-u)+(t>q.PIN?Math.sin((t-q.PIN)*22)*.25*Math.exp(-(t-q.PIN)*5):0)+.2);kite9(c,t);c.restore();burst(c,tip[0],tip[1]-6,(t-q.PIN),80,'#FFFFFF');}
    boom(c,t);
    c.restore();
    const wk=1-eo((t-1.2)/.14);if(t<1.35)tag(c,'TEER vs GOLI',0,-610,176,COL.ink,COL.yellow,-3,wk*(1+.05*Math.max(0,1-t/.2)));
  }}/>);
  yield* time(END,END,linear);
});
