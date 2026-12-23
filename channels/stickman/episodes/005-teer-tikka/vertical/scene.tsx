import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import CU from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import {P,Pose,Skin,mix,keys,figure,joints,armTo,bow,A5,QV,archer,burst,shake,tag} from './moves';
type C2=CanvasRenderingContext2D;
const q=CU as any,END=q.end,H=q.hits as number[],B=q.BITE as number[],W=q.WIDE as number[],TAU=Math.PI*2,D=Math.PI/180;
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const R=1250,GY=430,S=1.6,SV=1.08,L=240;                     // planet, ground line on screen, archer, others, arrow length in archer units
const C0=.075;                                                // where the camera rests, right of the archer
const GREEN='#2FA84F',PINK='#D6408F',DARK='#8A3B12';
const SPOT=(i:number)=>62+36*i;                               // places on the arrow, from the tail
// ---------- archer: pose by time
const jaim=joints(A5.aim),AIMH=[jaim.fF[0]-jaim.sh[0],jaim.fF[1]-jaim.sh[1]];
const reachArm=(x:number,y:number,b=-1)=>{const d=Math.min(147,Math.max(12,Math.hypot(x,y)));let a=Math.atan2(x,y)/D;if(a<-90)a+=360;const k=Math.acos(d/148)/D;return [a-k*b,a+k*b];};
const HA=(t:number)=>keys(t,[[8.6,[90]],[8.98,[262]],[10.42,[262]],[10.72,[360]]])[0];   // angle of the arrow in his hand
const mouthOf=(p:Pose)=>{const j=joints(p),c=Math.cos(j.ha),s=Math.sin(j.ha);return [j.hd[0]+34*c-16*s,j.hd[1]+34*s+16*c];};
function pose(t:number):Pose{
  if(t<q.REL+.55){const u=t-q.REL;if(u<0)return A5.aim;return keys(u,[[0,A5.aim],[.09,A5.loose],[.55,A5.loose]]);}
  if(t<7.4){const p=[...A5.watch];const f=Math.max(0,Math.sin(t*TAU*2));p[6]=9+f*20;p[7]=2-f*10;p[1]=14+Math.sin(t*4)*4;return p;}
  if(t<8.2)return keys(t,[[7.4,A5.watch],[7.5,A5.watch],[7.62,A5.crouch],[7.84,A5.limbo],[8.2,A5.limbo]]);
  if(t<8.6)return keys(t,[[8.2,A5.limbo],[8.5,A5.reach],[8.6,A5.reach]]);
  if(t<9.3)return keys(t,[[8.6,A5.reach],[8.95,A5.admire],[9.3,A5.admire]]);
  if(t<10.45){ // kebab: the hand brings the next piece to the mouth
    const p=[...mix(A5.admire,A5.reach,cl((t-9.3)/.15))];let nod=0;for(const b of B)nod+=Math.max(0,1-Math.abs(t-b)/.09);p[0]=4+nod*7;p[1]=2+nod*12;p[4]=-22;p[5]=2;
    const w=keys(t,[[9.3,[170]],[9.46,[170]],[9.6,[170]],[9.73,[134]],[9.85,[134]],[9.98,[98]],[10.1,[98]],[10.23,[62]],[10.45,[62]]])[0];
    const j=joints(p),m=mouthOf(p),a=262*D,[u,f]=reachArm(m[0]-Math.cos(a)*w+4-j.sh[0],m[1]-Math.sin(a)*w-j.sh[1],1);const k=cl((t-9.3)/.14);p[2]=lerp(A5.admire[2],u,k);p[3]=lerp(A5.admire[3],f,k);return p;}
  if(t<11.95){const k=io((t-10.45)/.3),d=io((t-10.82)/.62),e0=pose(10.449);const p=mix(e0,A5.aim,k);p[4]=lerp(e0[4],A5.aim[4],k);p[5]=lerp(e0[5],A5.aim[5],k);
    const j=joints(p),bx=j.fB[0]-j.sh[0]-34,by=j.fB[1]-j.sh[1];const tx=lerp(bx,AIMH[0],d),ty=lerp(by,AIMH[1],d);
    const [u,f]=reachArm(tx,ty,-1);p[2]=lerp(e0[2],u,k);p[3]=lerp(e0[3],f,k);
    if(d>=1)return A5.aim;return p;}
  return A5.aim;
}
const cheekOf=(t:number)=>t<3?1:t<9.4?0:B.reduce((a,b)=>a+.25*back(cl((t-b)/.12)),0);
const chewPh=(t:number)=>t*TAU*4;
// ---------- the arrow in the archer's frame: tail, angle (0 = to the right)
const low=(p:Pose)=>joints(p).low;
function inQuiver(p:Pose){const a=p[0]*D,up=-QV.top-52+L,x=QV.x,y=-up;return {x:x*Math.cos(a)-y*Math.sin(a),y:x*Math.sin(a)+y*Math.cos(a),a:90+p[0]};}
function held(t:number){const p=pose(t),h=inQuiver(p),j=joints(p);if(t>=q.CATCH&&t<8.56)return h;const k=t<8.7&&t>8?cl((t-8.56)/.1):1;let a=HA(t);
  if(t<q.REL||t>10.72)a=Math.atan2(j.fB[1]-j.fF[1],j.fB[0]-j.fF[0])/D;return {x:lerp(h.x,j.fF[0],k),y:lerp(h.y,j.fF[1],k),a:lerp(h.a,a,k)};}
const loc=(p:Pose,v:{x:number,y:number})=>[v.x*S,(v.y-low(p))*S];        // archer frame -> ground frame
// ---------- flight
const rel=held(q.REL-1e-4),p0=loc(A5.aim,rel),hq=inQuiver(A5.limbo),p1=loc(A5.limbo,hq),A0=-p0[1],A1=-p1[1],HL=L*S/2;
const F0=(p0[0]+HL)/(R+A0),F1=TAU+(p1[0]+HL)/(R+A1);
const pa=(t:number)=>{const i=cl((t-q.REL)/(q.CATCH-q.REL))*(q.pa.length-1),k=Math.floor(i);return lerp(q.pa[k],q.pa[Math.min(k+1,q.pa.length-1)],i-k);};
const phi=(t:number)=>lerp(F0,F1,pa(t));
const AF=A0+82;                                              // it climbs a little, so it passes above every head
const alt=(t:number)=>lerp(lerp(A0,AF,io((t-q.REL)/.6)),A1,io((t-6.75)/1.15));
const PH=H.map(h=>phi(h)+(HL-14)/(R+A0+82)),PF=phi(q.FIRE+.05);  // where each thing waits, and the fire
// ---------- food
const ol=(c:C2,f:string,w=7)=>{c.lineWidth=w;c.strokeStyle=COL.ink;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
function food(c:C2,i:number,r:number,roast=0){c.save();
  if(i===0){c.beginPath();c.arc(0,0,r,0,7);ol(c,COL.coral);c.fillStyle='#FFB09A';c.beginPath();c.arc(-r*.35,-r*.35,r*.2,0,7);c.fill();c.fillStyle=GREEN;c.beginPath();for(let k=0;k<10;k++){const a=k*TAU/10-1.57,q2=r*(k%2?.16:.46);c.lineTo(Math.cos(a)*q2,-r*.72+Math.sin(a)*q2*.6);}c.fill();}
  if(i===1){c.beginPath();c.roundRect(-r*.86,-r*.95,r*1.72,r*1.9,r*.2);ol(c,'#FFFFFF');}
  if(i===2){c.beginPath();c.moveTo(0,-r*.7);c.bezierCurveTo(r*.5,-r*1.2,r*1.15,-r*.8,r*.95,0);c.bezierCurveTo(r*.85,r*1.1,r*.3,r*1.1,0,r*.85);c.bezierCurveTo(-r*.3,r*1.1,-r*.85,r*1.1,-r*.95,0);c.bezierCurveTo(-r*1.15,-r*.8,-r*.5,-r*1.2,0,-r*.7);ol(c,GREEN);c.strokeStyle=COL.ink;c.lineWidth=r*.24;c.lineCap='round';c.beginPath();c.moveTo(0,-r*.72);c.lineTo(r*.15,-r*1.25);c.stroke();}
  if(i===3){c.beginPath();c.moveTo(0,-r*1.35);c.quadraticCurveTo(r*.2,-r*.9,r*.7,-r*.7);c.bezierCurveTo(r*1.3,0,r*.9,r,0,r);c.bezierCurveTo(-r*.9,r,-r*1.3,0,-r*.7,-r*.7);c.quadraticCurveTo(-r*.2,-r*.9,0,-r*1.35);ol(c,PINK);c.strokeStyle='#FFC4E0';c.lineWidth=r*.1;for(const s of[-.45,.45]){c.beginPath();c.moveTo(0,-r*.8);c.quadraticCurveTo(s*r*1.6,0,0,r*.8);c.stroke();}}
  if(roast>0){c.globalAlpha=roast;c.strokeStyle=DARK;c.lineWidth=r*.24;c.lineCap='round';for(const s of[-.4,.12,.62]){c.beginPath();c.moveTo(s*r-r*.2,-r*.5);c.lineTo(s*r-r*.02,r*.5);c.stroke();}}
  c.restore();}
/** arrow with whatever is on it; origin = tail, pointing right */
function arrow(c:C2,x:number,y:number,a:number,s:number,t:number){
  c.save();c.translate(x,y);c.rotate(a*D);c.scale(s,s);c.lineCap='round';c.lineJoin='round';
  for(const [w,k] of [[25,COL.cream],[15,COL.ink],[7,'#E9A24B']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(0,0);c.lineTo(L-18,0);c.stroke();}
  c.beginPath();c.moveTo(L+4,0);c.lineTo(L-34,-20);c.lineTo(L-24,0);c.lineTo(L-34,20);c.closePath();c.lineWidth=17;c.strokeStyle=COL.cream;c.stroke();ol(c,'#C9D2F0',7);
  for(const s2 of[-1,1]){c.beginPath();c.moveTo(6,0);c.lineTo(-10,s2*21);c.lineTo(24,s2*21);c.lineTo(44,0);c.closePath();ol(c,COL.coral,6);}
  const roast=cl((t-q.FIRE)/.12);
  for(let i=0;i<4;i++){if(t<H[i]||t>B[3-i])continue;const k=eo((t-H[i]-q.HOLD*.6)/.16),slip=t>q.CATCH&&t<8.5?Math.sin((t-q.CATCH)*30)*5*Math.exp(-(t-q.CATCH)*9):0;
    c.save();c.translate(lerp(L-14,SPOT(i),k)+slip,0);c.rotate(Math.PI/2*k*0);const z=1+.35*Math.max(0,1-(t-H[i])/.25);c.scale(z,z);food(c,i,24,roast);c.restore();}
  c.restore();
}
const steam=(c:C2,t:number,x:number,y:number,n=5)=>{c.save();for(let i=0;i<n;i++){const k=(t*1.3+i/n)%1;c.globalAlpha=(1-k)*.85;c.fillStyle='#FFFFFF';c.beginPath();c.arc(x+(rnd(i,3)-.5)*130+Math.sin(k*6+i)*16,y-k*150,10+k*24,0,7);c.fill();}c.restore();};
// ---------- the others. each is drawn with the item at x=0, height AF
const HI=AF/SV;                                               // item height in their units
const skin=(o:Partial<Skin>):Skin=>({body:COL.ink,edge:COL.cream,E:9,m:.12,ink:COL.cream,...o});
const armUp=(p:Pose,ix:number,h=HI)=>{const j=joints(p),[a,b]=armTo(ix-j.sh[0],-(h)+j.low-j.sh[1],1);p[2]=a;p[3]=b;return p;};
const rage=(t:number,i:number):Pose=>{const w=.5+.5*Math.sin(t*22+i);return mix([-6,-10,150,176,-150,-176,14,2,-14,-8],[4,4,120,150,-120,-150,22,-18,-8,-26],w);};
const angry=(t:number,i:number)=>t>4.3&&t<6.3?{p:rage(t,i),air:Math.abs(Math.sin(t*11+i))*70}:null;
function juggler(c:C2,t:number){const u=t-H[0],g=angry(t,0),ix=30;
  const s=Math.sin(t*TAU*1.6);let p:Pose=[-4,-26,58+s*22,120+s*26,-52+s*22,-112+s*26,16,4,-16,-10];if(u>.05)p[1]=14;
  if(g)p=g.p;const x=-ix*SV;
  figure(c,x,0,SV,1,p,skin({air:g?.air,face:g?'fierce':u>0?'what':'grin',hat:c=>{for(const [a,f] of [[-34,COL.blue],[0,COL.yellow],[34,COL.coral]] as [number,string][]){c.beginPath();c.moveTo(a-22,-34);c.quadraticCurveTo(a*1.5,-96,a*2.3,-78);c.lineTo(a+22,-34);c.closePath();ol(c,f,6);c.beginPath();c.arc(a*2.3,-78,9,0,7);ol(c,COL.cream,5);}}}));
  for(let i=0;i<3;i++){const k=(((u/.94)+.5+i/3)%1+1)%1;if(i===0&&u>=0)continue;const h0=235,y=lerp(h0,AF,4*k*(1-k)),xx=lerp(120,-120,k)+(i===0&&u>-.47?0:0);if(g)continue;c.save();c.translate(xx,-y);food(c,0,30);c.restore();}
}
function cook(c:C2,t:number){const u=t-H[1],g=angry(t,1);let p:Pose=armUp([-4,-16,0,0,0,0,18,4,-18,-12],24,HI-28);
  const sw=u<-.3?0:u<.02?Math.pow((u+.3)/.32,2):1;p[4]=lerp(-150,-40,0);const a=lerp(196,96,sw),b=lerp(236,86,sw);p[4]=a;p[5]=b;if(u>.02)p[0]=6;if(g)p=g.p;
  const x=-24*SV;const s=figure(c,x,0,SV,1,p,skin({air:g?.air,face:g?'fierce':u>.06?'what':'fierce',vest:c=>{c.fillStyle='#FFFFFF';c.fillRect(-60,-130,120,132);},
    hat:c=>{c.beginPath();c.moveTo(-38,-30);c.lineTo(-44,-62);c.bezierCurveTo(-86,-86,-46,-124,-18,-104);c.bezierCurveTo(-4,-134,44,-128,40,-100);c.bezierCurveTo(82,-104,72,-62,44,-60);c.lineTo(40,-30);c.closePath();ol(c,'#FFFFFF',7);}}));
  // cleaver in the back hand, drawn on top
  const j=joints(p),hx=x+j.fB[0]*SV,hy=(j.fB[1]-j.low)*SV-(g?.air??0);c.save();c.translate(hx,hy);c.rotate((180-p[5]-(u>.02?0:20))*D);c.scale(SV,SV);c.beginPath();c.roundRect(-7,-30,14,40,5);ol(c,DARK,6);c.beginPath();c.roundRect(-10,-118,56,90,8);ol(c,'#C9D2F0',7);c.fillStyle=COL.ink;c.beginPath();c.arc(32,-104,5,0,7);c.fill();c.restore();
  if(u<0){c.save();c.translate(0,-AF);food(c,1,32);c.restore();}
  if(u>.02&&u<.2){c.strokeStyle=COL.cream;c.lineWidth=12*(1-u/.2);c.beginPath();c.arc(-20,-AF+70,130,-1.7,.3);c.stroke();}
}
function biter(c:C2,t:number){const u=t-H[2],g=angry(t,2);const op=cl((u+.45)/.3)*(u<.07?1:0);
  let p:Pose=[-10,-44,0,0,-30,-60,16,2,-18,-14];p[2]=100;p[3]=60;const ch=u>.07&&u<.75?Math.sin((u-.07)*TAU*6):0;p[1]=u<.07?-44:-10+ch*13;if(u>.75)p[1]=10;if(g)p=g.p;
  const x=-30*SV;figure(c,x,0,SV,1,p,skin({air:g?.air,face:g?'fierce':u>.75?'what':u>.07?'scared':'shut',m:.55,vest:c=>{for(let i=0;i<5;i++){c.fillStyle=i%2?COL.cream:COL.coral;c.fillRect(-70,-130+i*28,140,28);}},
    hat:c=>{if(g||u>.75)return;c.beginPath();c.moveTo(-6,-49);c.quadraticCurveTo(-34,-70,-20,-44);c.strokeStyle=COL.cream;c.lineWidth=7;c.stroke();
      const o=op*28+(u>.07?Math.max(0,ch)*15:0);c.beginPath();c.roundRect(-10,20-o,54,14+o*1.7,12);c.fillStyle=u<.07?COL.coral:COL.ink;c.fill();c.strokeStyle=COL.cream;c.lineWidth=7;c.stroke();c.fillStyle='#FFFFFF';c.fillRect(-5,22-o,44,9);c.fillRect(-5,20+o*.7,44,9);}}));
  if(u<0){c.save();c.translate(0,-AF-900*cl(-u/.75)*cl(-u/.75)-60*cl(-u*3));c.rotate(-u*5);food(c,2,36);c.restore();}
  if(u>.07&&u<.7&&ch>.4){c.strokeStyle=COL.ink;c.lineWidth=9;c.lineCap='round';for(const a of[-.5,0,.5]){c.beginPath();c.moveTo(38+Math.cos(a)*30,-AF+72+Math.sin(a)*30);c.lineTo(38+Math.cos(a)*62,-AF+72+Math.sin(a)*62);c.stroke();}}
}
function crier(c:C2,t:number){const u=t-H[3],joy=u>.12;let p:Pose=armUp([6,-8,0,0,-26,100,10,2,-10,-12],24,HI-28);const w=Math.sin(u*TAU*2.7);
  if(!joy)p[0]+=Math.sin(t*26)*3;else p=mix([-14,-14,150,190,-120,-160,60,-30,-6,-10],[12,8,120,160,-150,-190,10,4,-54,-88],.5+.5*w);
  const x=-24*SV-(joy?70*eo((u-.1)/.3):0),air=joy?Math.abs(Math.sin(u*TAU*2.7/2))*26:0;
  const s=figure(c,x,0,SV,1,p,skin({air,face:joy?'laugh':'scared',vest:c=>{c.fillStyle=COL.cream;c.fillRect(-60,-70,120,80);},hat:c=>{c.beginPath();c.ellipse(-4,-40,44,16,-.08,0,7);ol(c,COL.blue,7);}}));
  if(!joy){c.lineCap='round';for(const d of[-1,1])for(const [w2,k] of [[24,COL.ink],[14,'#6FC8FF']] as [number,string][]){c.strokeStyle=k;c.lineWidth=w2;c.beginPath();const hx=s.head[0]+8,hy=s.head[1]-8;c.moveTo(hx+d*22,hy);c.quadraticCurveTo(hx+d*(95+Math.sin(t*31)*7),hy-70,hx+d*(135+Math.sin(t*27)*9),-14);c.stroke();}
    for(let i=0;i<8;i++){const k=(t*3+i/8)%1,d=i%2?1:-1;c.fillStyle='#6FC8FF';c.beginPath();c.arc(s.head[0]+d*(135+k*50),-10-Math.sin(k*3.1)*50,9,0,7);c.fill();}
    c.fillStyle='#6FC8FF';for(const d of[-1,1]){c.beginPath();c.ellipse(s.head[0]+d*142,-4,78,13,0,0,7);c.fill();}}
  if(u<0){c.save();c.translate(0,-AF);food(c,3,34);c.restore();}
}
function corn(c:C2,t:number){const u=t-q.FIRE,f=Math.sin(t*TAU*4);
  const x=190;figure(c,x,0,SV,-1,[16,6,70+f*20,96+f*24,-30,30,16,2,-16,-12],skin({face:u>-.15?'laugh':'grin',vest:c=>{c.fillStyle=COL.yellow;c.fillRect(-60,-130,120,132);},hat:c=>{c.beginPath();c.moveTo(-54,-26);c.quadraticCurveTo(0,-88,54,-26);c.closePath();ol(c,'#E9A24B',7);},
    held:c=>{c.rotate(-.5);c.beginPath();c.roundRect(-46,-104,92,86,20);ol(c,COL.coral,7);c.beginPath();c.moveTo(0,-20);c.lineTo(0,10);c.strokeStyle=COL.ink;c.lineWidth=12;c.stroke();}}));
  // coal stove
  c.beginPath();c.moveTo(-112,-150);c.lineTo(112,-150);c.lineTo(78,-26);c.lineTo(-78,-26);c.closePath();ol(c,DARK,9);for(const s of[-60,60]){c.beginPath();c.moveTo(s,-26);c.lineTo(s*1.2,0);c.strokeStyle=COL.ink;c.lineWidth=14;c.stroke();}
  const big=u<-.3?0:u<.02?eo((u+.3)/.3):1-cl((u-.22)/.4),h=lerp(74,AF-40,big);
  for(const [k,cc] of [[1.08,COL.ink],[1,COL.coral],[.68,COL.yellow],[.36,COL.cream]] as [number,string][]){c.fillStyle=cc;c.beginPath();c.moveTo(-100*k,-150);for(let i=0;i<=8;i++){const v=i/8,e=i%2?1:.62;c.lineTo(lerp(-104,104,v)*k*(1-.12*big),-150-h*k*e*(.45+.75*Math.sin(v*Math.PI))*(.9+.14*Math.sin(t*40+i*2)));}c.lineTo(100*k,-150);c.closePath();c.fill();}
  for(let i=0;i<6;i++){c.beginPath();c.arc(-85+i*34,-152,19,0,7);ol(c,i%2?COL.coral:COL.ink,6);}
  for(const s of[-1,1]){c.save();c.translate(s*52,-176);c.rotate(s*.5+1.57);c.beginPath();c.ellipse(0,0,17,50,0,0,7);ol(c,COL.yellow,7);c.restore();}
}
// ---------- planet and sky
const at=(c:C2,a:number,fn:()=>void)=>{c.save();c.rotate(a);c.translate(0,-R);fn();c.restore();};
function planet(c:C2){
  c.beginPath();c.arc(0,0,R,0,7);c.fillStyle=COL.blue;c.fill();c.lineWidth=16;c.strokeStyle=COL.ink;c.stroke();
  c.save();c.clip();c.beginPath();c.arc(0,0,R-46,0,7);c.fillStyle=COL.deep;c.fill();
  c.fillStyle=COL.blue;for(let i=0;i<46;i++){const a=i*2.399,r=Math.sqrt((i+3)/49)*(R-90);c.beginPath();c.ellipse(Math.cos(a)*r,Math.sin(a)*r,40+rnd(i)*70,24+rnd(i,2)*34,a+1.57,0,7);c.fill();}c.restore();
  for(let i=0;i<44;i++)at(c,i*TAU/44+rnd(i,9)*.05,()=>{const k=i%4;if(k===0){c.fillStyle=GREEN;for(const [x,y,r] of [[-26,-8,24],[0,-22,32],[28,-8,24]]){c.beginPath();c.arc(x,y,r,Math.PI,0);c.fill();}}
    else if(k===2){c.strokeStyle=GREEN;c.lineWidth=7;c.beginPath();c.moveTo(0,0);c.lineTo(0,-40);c.stroke();c.fillStyle=COL.cream;for(let j=0;j<5;j++){c.beginPath();c.arc(Math.cos(j*1.257)*12,-46+Math.sin(j*1.257)*12,9,0,7);c.fill();}c.fillStyle=COL.coral;c.beginPath();c.arc(0,-46,7,0,7);c.fill();}
    else{c.strokeStyle=GREEN;c.lineWidth=7;c.lineCap='round';for(const x of[-12,0,12]){c.beginPath();c.moveTo(x*.5,0);c.lineTo(x*1.6,-26+Math.abs(x)*.6);c.stroke();}}});
}
function cloud(c:C2,s:number){c.save();c.scale(s,s);c.fillStyle='#FFFFFF';for(const [x,y,r] of [[-90,0,46],[-34,-26,62],[42,-20,54],[96,4,40]]){c.beginPath();c.arc(x,y,r,0,7);c.fill();}c.fillRect(-92,0,190,44);c.restore();}
// ---------- camera
const wide=(t:number)=>t<5?io((t-W[0])/(W[1]-W[0])):1-io((t-W[2])/(W[3]-W[2]));
function cam(t:number){
  const f=phi(t)+lerp(.1,-.04,io((t-3.5)/.3)*(1-io((t-4.2)/.5)));let a;if(t<q.REL)a=C0;else if(t<4)a=lerp(C0,f,io((t-q.REL+.02)/.62));else a=lerp(f,TAU+lerp(-.15,C0-.07,io((t-7.55)/.45)),io((t-6.72)/.55));
  if(t>8)a=TAU+lerp(C0-.07,C0,io((t-8.3)/2.2));
  const z=keys(t,[[0,[1.3]],[q.REL,[1.3]],[1.1,[1.2]],[6.0,[1.2]],[6.75,[1.15]],[7.15,[.82]],[7.5,[.84]],[7.85,[1.02]],[8.02,[1.12]],[9.3,[1.14]],[9.55,[1.3]],[10.5,[1.3]],[11.2,[1.3]],[END,[1.3]]])[0];
  return {a,z:lerp(z,.28,wide(t)),w:wide(t)};
}
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.yellow);
  view.add(<Draw fn={c=>{const t=Math.min(time(),END),v=cam(t),[sx,sy]=shake(t,[q.REL,...H,q.FIRE,q.CATCH,...B],15);
    c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();c.fillStyle=COL.yellow;c.fillRect(-540,-960,1080,1920);
    const cy=lerp(GY+R*v.z,-70,v.w);
    c.save();c.translate(0,lerp(40,-70,v.w));c.rotate(v.a*.25);c.fillStyle='#FFDF63';for(let i=0;i<12;i++){c.rotate(TAU/12);c.beginPath();c.moveTo(0,0);c.lineTo(-190,-1500);c.lineTo(190,-1500);c.fill();}c.restore();
    c.save();c.translate(sx,sy+cy);c.scale(v.z,v.z);c.rotate(-v.a);
    for(let i=0;i<11;i++)at(c,i*TAU/11+.33,()=>{c.translate(0,-850-rnd(i,4)*230);cloud(c,.9+rnd(i,5)*.6);});
    planet(c);
    const fly=t>=q.REL&&t<q.CATCH,f=phi(t),h=alt(t);
    if(fly&&t>3.9&&t<6.3){c.save();c.globalAlpha=Math.min(1,v.w*1.5);c.lineCap='round';for(const [w,k] of [[52,COL.cream],[30,COL.coral]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.setLineDash([1,95]);c.beginPath();c.arc(0,0,R+AF,F0-Math.PI/2,f-.16-Math.PI/2);c.stroke();}c.restore();}
    // flying arrow, behind the people
    if(fly)c.save(),c.rotate(f),c.translate(0,-R-h),(()=>{const big=1+v.w*1.1,still=H.some(x=>t>=x&&t<x+q.HOLD);
      if(!still){c.lineCap='round';c.strokeStyle='#FFFFFF';for(let i=0;i<7;i++){const s=Math.floor(t*30),y=(rnd(i,s%50)-.5)*170,x=-HL-40-rnd(i,s%37+9)*230;c.lineWidth=6+rnd(i,3)*7;c.globalAlpha=.9*(1-v.w);c.beginPath();c.moveTo(x,y);c.lineTo(x-130,y);c.stroke();}c.globalAlpha=1;}
      c.scale(big,big);if(t>q.FIRE)steam(c,t,-40,-24,6);arrow(c,-HL,0,Math.sin(t*38)*(still?0:1.3),S,t);})(),c.restore();
    const G:[number,(c:C2,t:number)=>void][]=[[PH[0],juggler],[PH[1],cook],[PH[2],biter],[PH[3],crier],[PF,corn]];
    for(const [a,fn] of G)at(c,a,()=>fn(c,t));
    H.forEach((x,i)=>at(c,PH[i],()=>{burst(c,0,-AF,t-x,92,[COL.coral,'#FFFFFF','#6FD47F',PINK][i]);const u=t-x;if(u>0&&u<.6)for(let k=0;k<9;k++){const b=k*.7+i,r=430*u;c.fillStyle=['#FF9A5E','#FFFFFF',GREEN,PINK][i];c.beginPath();c.arc(Math.cos(b)*r+90*u,-AF+Math.sin(b)*r+900*u*u,14*(1-u/.6)+3,0,7);c.fill();}}));
    // archer
    at(c,0,()=>{const p=pose(t),j=joints(p),oy=-j.low*S,ck=cheekOf(t),fc=t<3||t>9.4?'grin':t>7.55&&t<8.6?'shut':t>=8.6?'laugh':'grin';
      const X=(b:number[])=>[b[0]*S,oy+b[1]*S];
      const hold=!fly,ar=hold?held(t):null,back_=t>=q.CATCH&&t<8.8;
      if(ar&&back_)arrow(c,ar.x*S,oy+ar.y*S,ar.a,S,t);
      figure(c,0,0,S,1,p,archer(t,p[0],ck,chewPh(t),{face:fc as any}));
      // watch on his wrist
      if(t>1.1&&t<7.55){const [x,y]=X([lerp(j.fF[0],j.sh[0],.12),lerp(j.fF[1],j.sh[1],.12)]);c.beginPath();c.arc(x,y,21,0,7);ol(c,COL.yellow,8);c.strokeStyle=COL.ink;c.lineWidth=5;c.beginPath();c.moveTo(x,y-11);c.lineTo(x,y);c.lineTo(x+8,y+3);c.stroke();}
      if(ar&&!back_)arrow(c,ar.x*S,oy+ar.y*S,ar.a,S,t);
      // bow, then the fist that holds it
      const on=t<q.REL||t>10.72,ba=on?ar!.a:keys(t,[[q.REL,[0]],[1,[4]],[1.1,[62]],[7.5,[62]],[7.84,[-52]],[8.2,[-52]],[8.5,[62]],[10.45,[62]],[10.72,[0]]])[0];
      const [bx,by]=X(j.fB);c.save();c.translate(bx,by);c.rotate(ba*D);c.scale(S,S);
      if(on){const dx=j.fF[0]-j.fB[0],dy=j.fF[1]-j.fB[1],a=-ba*D,nx=dx*Math.cos(a)-dy*Math.sin(a),ny=dx*Math.sin(a)+dy*Math.cos(a);bow(c,Math.max(0,-nx-34),[nx,ny]);}
      else{const u=t-q.REL;bow(c,0,u>0&&u<.5?[-34+Math.sin(u*90)*26*Math.exp(-u*9),0]:undefined);}
      c.fillStyle=COL.ink;c.strokeStyle=COL.cream;c.lineWidth=7;c.beginPath();c.arc(0,0,18,0,7);c.stroke();c.fill();c.restore();
      if(ar&&(!back_||t>8.56)){const [x,y]=X(j.fF);c.fillStyle=COL.ink;c.strokeStyle=COL.cream;c.lineWidth=11;c.beginPath();c.arc(x,y,28,0,7);c.stroke();c.fill();}
      if(t>=q.CATCH&&t<9.5){const m=X([ar!.x+Math.cos(ar!.a*D)*115,ar!.y+Math.sin(ar!.a*D)*115]);steam(c,t,m[0],m[1]-30);
        burst(c,X([ar!.x+Math.cos(ar!.a*D)*190,0])[0],oy+(ar!.y+Math.sin(ar!.a*D)*190)*S,t-q.CATCH,150,COL.yellow);
        if(t>9.0){const k=cl((t-9)/.4);for(const [dx,dy,z] of [[70,-60,1],[-75,30,.7],[60,95,.6]]){c.save();c.translate(m[0]+dx,m[1]+dy);c.rotate(k*1.2);const r=46*z*Math.sin(k*Math.PI);c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8,rr=i%2?r*.28:r;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.closePath();ol(c,'#FFFFFF',6);c.restore();}}}
      B.forEach((b,i)=>{const u=t-b;if(u>0&&u<.4){const m=X(mouthOf(p));for(let k=0;k<8;k++){const a=rnd(k,i)*TAU,r=(160+rnd(k,i+5)*320)*u;c.fillStyle=[PINK,GREEN,'#FFFFFF',COL.coral][i];c.beginPath();c.arc(m[0]+18+Math.cos(a)*r,m[1]+Math.sin(a)*r+1000*u*u,10*(1-u/.4)+2,0,7);c.fill();}}});
    });
    c.restore();
    const wk=t<1.1?1-eo((t-.92)/.16):back((t-10.9)/.28);if(t<1.1||t>10.9)tag(c,'MUFT KA KHANA',0,-640,148,COL.coral,COL.cream,-3,wk);
    c.restore();
  }}/>);
  yield* time(END,END,linear);
});
