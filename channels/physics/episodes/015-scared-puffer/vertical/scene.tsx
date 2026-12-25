import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,V=C.V as Record<string,number>,END=C.end as number,PI=Math.PI,TAU=PI*2;
type Ctx=CanvasRenderingContext2D;type Fr=number[];
const I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,SH=490;   // SH: top of the shelf
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const sm=(a:number,b:number,t:number)=>io((t-a)/(b-a));
const text=(c:Ctx,s:string,x:number,y:number,z:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${z}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+z*.36);};
const tag=(c:Ctx,s:string,x:number,y:number,z:number,bg:string,ink:string,k:number,r=0)=>{if(k<=0)return;c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);c.font=`${z}px Anton`;const w=c.measureText(s).width+z*.42;c.fillStyle=bg;c.fillRect(-w/2,-z*.66,w,z*1.32);text(c,s,0,0,z,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:Math.min(1.05,back((t-a)/.2))*(1-cl((t-b+.1)/.1));
const sh=(c:Ctx,fill:string|CanvasGradient,lw=6)=>{c.fillStyle=fill;c.fill();if(lw){c.strokeStyle=I;c.lineWidth=lw;c.lineJoin='round';c.stroke();}};
const el=(c:Ctx,x:number,y:number,a:number,b:number,r=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,TAU);};
function star(c:Ctx,x:number,y:number,r:number,f:string,n=5,q=.45,lw=3){c.beginPath();for(let i=0;i<n*2;i++){const a=i*PI/n-PI/2,s=i%2?r*q:r;c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s);}c.closePath();sh(c,f,lw);}
const at=(F:Fr[],t:number)=>F[Math.max(0,Math.min(F.length-1,Math.round(t*30)))];

// ---------- the fish. x,y,r in pixels; free(a) = how far the glass is from the skin in direction a
type Mood='scared'|'calm'|'panic'|'stuck'|'stuck2'|'phew'|'happy'|'grumpy'|'plain';
type Skin={body:string,back:string,belly:string,spot:string};
const YF:Skin={body:'#FFD21F',back:'#F5A81C',belly:'#FFF6DA',spot:'#C97A12'},BF:Skin={body:'#5B7CFF',back:'#3450D8',belly:'#E6ECFF',spot:'#24369C'},CF:Skin={body:'#FF6F52',back:'#D9412B',belly:'#FFE6DA',spot:'#9C2417'};
function fish(c:Ctx,t:number,x:number,y:number,r:number,fx:number,fy:number,m:Mood,puff:number,S:Skin,free:(a:number)=>number,look?:[number,number]){
  const lw=Math.max(3.5,Math.min(8,r*.045)),scared=m==='scared'||m==='panic',j=scared?Math.sin(t*75)*r*.012:0,L=fx>=0?1:-1;
  c.save();c.translate(x+j,y);
  // tail, on the side he comes from
  c.save();c.scale(-L,1);const w=Math.sin(t*(m==='phew'||m==='happy'?9:26))*.22;c.translate(r*.9,r*.05);c.rotate(w);c.beginPath();c.moveTo(-r*.1,-r*.1);c.quadraticCurveTo(r*.35,-r*.42,r*.52,-r*.34);c.quadraticCurveTo(r*.36,0,r*.52,r*.36);c.quadraticCurveTo(r*.32,r*.42,-r*.1,r*.12);c.closePath();sh(c,S.back,lw);c.restore();
  // spikes, they give way to the glass
  const N=30;for(let i=0;i<N;i++){const a=i*TAU/N+.1,l=Math.min(r*(.05+.13*puff),Math.max(0,free(a)-lw*.4));if(l<2)continue;const p=(b:number,d:number):[number,number]=>[Math.cos(b)*d,Math.sin(b)*d];c.beginPath();c.moveTo(...p(a-.055,r-2));c.lineTo(...p(a,r+l));c.lineTo(...p(a+.055,r-2));c.closePath();sh(c,a<PI?S.belly:S.back,Math.max(2.5,lw*.6));}
  // body
  el(c,0,0,r-lw/2,r-lw/2);c.fillStyle=S.body;c.fill();c.save();c.clip();
  el(c,0,-r*.62,r*1.15,r*.72);c.fillStyle=S.back;c.fill();el(c,0,-r*.02,r*1.02,r*.66);c.fillStyle=S.body;c.fill();el(c,0,r*.95,r*1.0,r*.72);c.fillStyle=S.belly;c.fill();
  for(const [u,v,q] of [[-.42,-.68,.1],[-.12,-.8,.08],[.2,-.7,.11],[.5,-.6,.07],[-.68,-.4,.07],[.72,-.34,.08]]){el(c,u*r,v*r,q*r,q*r*.8);c.fillStyle=S.spot;c.fill();}
  c.strokeStyle='rgba(120,70,20,.22)';c.lineWidth=lw*.7;c.lineCap='round';for(let i=0;i<9;i++){const u=(i-4)*.2*r,v=(.62+.1*(i%2))*r;c.beginPath();c.moveTo(u-r*.04,v);c.lineTo(u,v+r*.06);c.lineTo(u+r*.04,v);c.stroke();}
  c.restore();el(c,0,0,r-lw/2,r-lw/2);c.strokeStyle=I;c.lineWidth=lw;c.stroke();
  // face
  const st=m==='stuck'||m==='stuck2',ox=st?0:fx*r*.2,oy=st?-r*.04:fy*r*.14-r*.03;c.translate(ox,oy);
  for(const q of [-1,1]){const g=st?1.25:1;el(c,q*r*.56-ox*.4,r*.2,r*.15*g,r*.095*g);c.fillStyle='rgba(255,90,90,.5)';c.fill();}
  // fins
  for(const q of [-1,1]){c.save();c.translate(q*r*.8-ox,r*.24-oy);c.rotate(q*(.5+Math.sin(t*(st?30:scared?40:12)+q)*.35));el(c,q*r*.02,r*.1,r*.09,r*.19);sh(c,S.back,lw*.8);c.restore();}
  const closed=m==='phew'||m==='happy'&&Math.sin(t*2.1)>.97,E=r*(m==='grumpy'?.21:scared||st?.29:.25),P=scared?.3:st?.42:.6;
  const [lx,ly]=look??[fx,fy*.8];
  for(const q of [-1,1]){const ex=q*r*.31,ey=-r*.2;
    if(closed){c.strokeStyle=I;c.lineWidth=lw*1.2;c.lineCap='round';c.beginPath();c.arc(ex,ey-r*.04,E*.7,.25,PI-.25);c.stroke();continue;}
    el(c,ex,ey,E,E*1.08);sh(c,'#FFFFFF',lw);el(c,ex+lx*E*(1-P)*.8,ey+ly*E*(1-P)*.8,E*P,E*P*1.05);c.fillStyle=I;c.fill();el(c,ex+lx*E*(1-P)*.8-E*P*.3,ey+ly*E*(1-P)*.8-E*P*.35,E*P*.28,E*P*.28);c.fillStyle='#FFFFFF';c.fill();
    if(m==='grumpy'){c.save();el(c,ex,ey,E,E*1.08);c.clip();c.beginPath();c.moveTo(ex-E*1.2,ey-E*1.3);c.lineTo(ex+E*1.2,ey-E*1.3);c.lineTo(ex+E*1.2,ey-E*(q>0?.75:.05));c.lineTo(ex-E*1.2,ey-E*(q>0?.05:.75));c.closePath();sh(c,S.back,lw*.8);c.restore();}
    if(scared||st){c.strokeStyle=I;c.lineWidth=lw*1.1;c.lineCap='round';c.beginPath();c.moveTo(ex-q*r*.13,ey-E*1.45);c.lineTo(ex+q*r*.17,ey-E*1.22);c.stroke();}}
  c.strokeStyle=I;c.lineWidth=lw*1.15;c.lineCap='round';c.lineJoin='round';const my=r*.23;c.beginPath();
  if(scared){el(c,0,my+r*.03,r*(m==='panic'?.13:.1),r*(m==='panic'?.17:.12));sh(c,'#7A1430',lw);el(c,0,my+r*.1,r*.06,r*.045);c.fillStyle='#FF8A9A';c.fill();}
  else if(st){c.moveTo(-r*.17,my);for(let i=1;i<=6;i++)c.lineTo(-r*.17+i*r*.057,my+(i%2?r*.05:-r*.01));c.stroke();}
  else if(m==='phew'){el(c,0,my,r*.075,r*.085);sh(c,'#7A1430',lw);}
  else if(m==='grumpy'){c.arc(0,my+r*.12,r*.12,PI*1.15,PI*1.85);c.stroke();}
  else if(m==='plain'){c.moveTo(-r*.08,my);c.lineTo(r*.09,my);c.stroke();}
  else{c.arc(0,my-r*.06,r*.13,.3,PI-.3);c.stroke();}
  c.restore();
}
// ---------- snail, 0,0 = under its foot, eyes look at (ex,ey)
function snail(c:Ctx,t:number,x:number,y:number,s:number,hide:number,dx:number,dy:number){
  c.save();c.translate(x,y);c.scale(s,s);const k=1-hide,l=Math.hypot(dx,dy)||1;
  c.beginPath();c.moveTo(-34,0);c.quadraticCurveTo(-20,-13,10,-12);c.lineTo(26*k+4,-13);c.quadraticCurveTo(48*k+4,-30,46*k+4,-8);c.quadraticCurveTo(44*k+4,0,30*k+4,0);c.closePath();sh(c,'#F7C9A0',4.5);
  if(k>.15)for(const q of [0,1]){const bx=(34+q*10)*k,by=-22,tx=bx+(q?9:-4)+Math.sin(t*3+q)*1.5,ty=by-20*k;c.strokeStyle=I;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(bx,by+4);c.lineTo(tx,ty);c.stroke();c.strokeStyle='#F7C9A0';c.lineWidth=3.5;c.stroke();el(c,tx,ty-4,9*k,9*k);sh(c,'#FFF',3.5);el(c,tx+dx/l*4,ty-4+dy/l*4,4*k,4*k);c.fillStyle=I;c.fill();}
  el(c,-6,-28,26,25);sh(c,'#8E5BD9',5);c.strokeStyle='#4E2A94';c.lineWidth=5;c.lineCap='round';c.beginPath();for(let i=0;i<=30;i++){const a=i*.33,r=20-i*.58;const p:[number,number]=[-6+Math.cos(a+.4)*r,-28+Math.sin(a+.4)*r];i?c.lineTo(...p):c.moveTo(...p);}c.stroke();el(c,-15,-40,6,4,-.6);c.fillStyle='rgba(255,255,255,.55)';c.fill();c.restore();}
function clock(c:Ctx,t:number,x:number,y:number,sh0:number,ring:number){   // y = the shelf
  c.save();c.translate(x+(ring?Math.sin(t*95)*9:Math.sin(t*70)*7*sh0),y-(ring?14+10*Math.abs(Math.sin(t*40)):Math.abs(Math.sin(t*35))*9*sh0));c.rotate((ring?Math.sin(t*80)*.13:Math.sin(t*62)*.09*sh0));
  for(const q of [-1,1]){c.strokeStyle=I;c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(q*26,-22);c.lineTo(q*38,-3);c.stroke();c.save();c.translate(q*34,-112);c.rotate(q*.6);c.beginPath();c.arc(0,0,25,PI,0);c.closePath();sh(c,YE,5);c.restore();}
  c.strokeStyle=I;c.lineWidth=7;c.beginPath();c.moveTo(0,-112);const h=ring?Math.sin(t*95)*17:0;c.lineTo(h,-134);c.stroke();el(c,h,-137,8,8);sh(c,OR,4);
  el(c,0,-58,54,54);sh(c,'#2E7DD7',6);el(c,0,-58,41,41);sh(c,'#FFFDF4',4.5);c.fillStyle=I;for(let i=0;i<12;i++){const a=i*TAU/12;el(c,Math.cos(a)*32,-58+Math.sin(a)*32,i%3?2:3.6,i%3?2:3.6);c.fill();}
  c.strokeStyle=I;c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(0,-58);c.lineTo(-15,-74);c.moveTo(0,-58);c.lineTo(3,-85);c.stroke();el(c,0,-58,5,5);c.fillStyle=OR;c.fill();c.restore();}

function wall(c:Ctx,t:number){c.fillStyle='#FF9E8A';c.fillRect(-560,-980,1120,1960);
  const B:[number,number,number,string][]=[[-420,-640,360,'#FFAE9A'],[430,-300,330,'#FFB9A4'],[-380,220,300,'#FFB9A4'],[380,760,420,'#FFAE9A'],[-300,900,300,'#F98B78']];
  B.forEach(([x,y,r,f],i)=>{el(c,x+Math.sin(t*TAU*2/END+i)*14,y+Math.cos(t*TAU*2/END+i*2)*14,r,r);c.fillStyle='rgba(150,40,40,.10)';c.fill();el(c,x+Math.sin(t*TAU*2/END+i)*14-8,y+Math.cos(t*TAU*2/END+i*2)*14-12,r,r);c.fillStyle=f;c.fill();});}
function shelf(c:Ctx,y:number,x=0){c.save();c.translate(x,0);c.fillStyle='rgba(120,30,30,.20)';c.fillRect(-560,y+38,1120,24);c.beginPath();c.rect(-570,y,1140,40);sh(c,'#B5703C',6);c.strokeStyle='rgba(80,35,10,.45)';c.lineWidth=4;for(const [a,b,d] of [[-470,-200,14],[-120,180,25],[240,500,13]]){c.beginPath();c.moveTo(a,y+d);c.quadraticCurveTo((a+b)/2,y+d-7,b,y+d);c.stroke();}c.restore();}

/** a bowl: centre, radius in pixels, radius in cm, the fish in it (cm), extra things */
type O={m:Mood,skin?:Skin,look?:[number,number],cork?:number,shake?:number,flash?:string};
function bowl(c:Ctx,t:number,cx:number,cy:number,R:number,cm:number,f:Fr,o:O){
  const p=R/cm,[X,Y,r1,h,u,r0]=f,d=Math.hypot(X,Y),nx=d>1e-6?X/d:0,ny=d>1e-6?Y/d:0;
  const k=eo(u/.07),rd=lerp(Math.min(r0,r1),r1,k),px=(X+nx*(r1-rd))*p,py=(Y+ny*(r1-rd))*p,r=rd*p,lw=Math.max(6,R*.026);
  c.save();c.translate(cx,cy);
  el(c,0,R*.985,R*.42,R*.07);sh(c,'#7E4522',lw*.8);
  // cork in the neck
  const ck=o.cork??0;if(ck<1){c.save();c.translate(ck*R*.5,-R-ck*R*1.2);c.rotate(ck*2.4);c.beginPath();c.moveTo(-R*.17,-R*.115);c.lineTo(R*.17,-R*.115);c.lineTo(R*.14,R*.06);c.lineTo(-R*.14,R*.06);c.closePath();sh(c,'#D9A066',lw*.8);c.fillStyle='rgba(110,60,20,.5)';for(const [a,b] of [[-.09,-.05],[.03,-.07],[.09,-.02],[-.03,-.02]]){el(c,a*R,b*R,R*.013,R*.01);c.fill();}c.restore();}
  el(c,0,0,R+lw*.5,R+lw*.5);const g=c.createLinearGradient(0,-R,0,R);g.addColorStop(0,'#A5F1EC');g.addColorStop(.5,'#4FD3DA');g.addColorStop(1,'#1FA3C4');c.fillStyle=g;c.fill();
  c.save();el(c,0,0,R,R);c.clip();
  c.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<4;i++){const x=(-.7+i*.42+.05*Math.sin(t*TAU*3/END+i))*R;c.beginPath();c.moveTo(x,-R);c.lineTo(x+R*.16,-R);c.lineTo(x+R*.42,R);c.lineTo(x+R*.1,R);c.closePath();c.fill();}
  for(let i=0;i<9;i++){const w=((t*7/END+rnd(i,2))%1);el(c,(rnd(i,1)-.5)*1.5*R+Math.sin(w*20+i)*5,R*(1-2*w),R*(.012+.02*rnd(i,3)),R*(.012+.02*rnd(i,3)));c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=3;c.stroke();}
  // speed lines behind him
  const turn=eo(u/.16),fx=lerp(nx,Math.cos(h),turn),fy=lerp(ny,Math.sin(h),turn);
  if(r<R*.72){c.lineCap='round';for(let i=-1;i<=1;i++){const l=r*(1.1+.5*Math.abs(i))*cl(u/.08),q=i*r*.55,sx=px-Math.cos(h)*r*1.25-Math.sin(h)*q,sy=py-Math.sin(h)*r*1.25+Math.cos(h)*q;c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=Math.max(3,r*.05);c.beginPath();c.moveTo(sx,sy);c.lineTo(sx-Math.cos(h)*l,sy-Math.sin(h)*l);c.stroke();}}
  const free=(a:number)=>{const ux=Math.cos(a),uy=Math.sin(a),b=px*ux+py*uy;return -b+Math.sqrt(Math.max(0,b*b-(px*px+py*py)+R*R))-r;};
  const sq=.13*Math.exp(-u*14)*cl((1-r1/cm)*2);c.save();c.translate(px+nx*r,py+ny*r);const na=Math.atan2(ny,nx);c.rotate(na);c.scale(1-sq,1+sq*.6);c.rotate(-na);c.translate(-px-nx*r,-py-ny*r);
  const s1=cl((r1/(o.skin===CF?8:3)-1)*1.2);fish(c,t,px,py,r,fx,fy,o.m,o.m==='happy'||o.m==='calm'?Math.max(s1*.7,.9*cl(1-u/.5)):Math.max(.35,s1,.9*cl(1-u/.5)),o.skin??YF,free,o.look);c.restore();
  c.restore();
  // bump: flash on the glass
  if(u<.22&&d>1e-6){const w=u/.22,a=Math.atan2(ny,nx);c.strokeStyle=`rgba(255,255,255,${1-w})`;c.lineWidth=lw*2.6*(1-w*.5);c.lineCap='round';c.beginPath();c.arc(0,0,R+lw*.4,a-.3-.35*w,a+.3+.35*w);c.stroke();
    for(let i=-2;i<=2;i++){const b=a+i*.17,q0=R+lw*2+R*.03*w,q1=R+lw*2+R*(.05+.12*eo(w));c.strokeStyle=i%2?OR:YE;c.lineWidth=lw*1.1*(1-w);c.beginPath();c.moveTo(Math.cos(b)*q0,Math.sin(b)*q0);c.lineTo(Math.cos(b)*q1,Math.sin(b)*q1);c.stroke();}}
  // glass
  el(c,0,0,R+lw*.5,R+lw*.5);c.strokeStyle=I;c.lineWidth=lw;c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineCap='round';c.lineWidth=R*.045;c.beginPath();c.arc(0,0,R*.9,PI*1.12,PI*1.34);c.stroke();c.beginPath();c.arc(0,0,R*.9,PI*1.4,PI*1.43);c.stroke();c.lineWidth=R*.025;c.strokeStyle='rgba(255,255,255,.5)';c.beginPath();c.arc(0,0,R*.91,PI*.14,PI*.3);c.stroke();
  c.restore();return [cx+px,cy+py] as [number,number];
}
const SM={x:0,y:SH-8-370,R:370},BG={x:0,y:SH-8-395,R:395};
const Z=12,US=-60,SL={c:{x:-60,y:SH-6-20*Z},b:{x:-215,y:US-6-16*Z},y:{x:235,y:US-6-10*Z}};

function sea(c:Ctx,t:number){
  const u=t-V.SEA,z=lerp(1,2,sm(.4,3,u));const g=c.createLinearGradient(0,-960,0,960);g.addColorStop(0,'#2BB6E8');g.addColorStop(.45,'#1568C8');g.addColorStop(1,'#0C2C80');c.fillStyle=g;c.fillRect(-560,-980,1120,1960);
  c.save();c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const x=-620+i*230+Math.sin(u*.9+i)*40;c.fillStyle='rgba(120,210,255,.13)';c.beginPath();c.moveTo(x,-980);c.lineTo(x+90,-980);c.lineTo(x+330,980);c.lineTo(x+60,980);c.closePath();c.fill();}c.restore();
  for(let i=0;i<7;i++){const d=i%2?1:-1,x=((rnd(i,5)*1400+u*(50+60*rnd(i,6)))%1400-700)*d,y=-420+i*125,s=.6+.7*rnd(i,7);c.save();c.translate(x,y);c.scale(d*s,s);c.fillStyle='rgba(8,30,95,.45)';el(c,0,0,34,16);c.fill();c.beginPath();c.moveTo(-28,0);c.lineTo(-54,-16);c.lineTo(-54,16);c.closePath();c.fill();c.restore();}
  c.save();c.translate(0,lerp(0,120,sm(.4,3,u)));for(let i=0;i<9;i++){const x=-500+i*125,h=150+150*rnd(i,8);c.strokeStyle=['#0A2368','#123A92'][i%2];c.lineWidth=34;c.lineCap='round';c.beginPath();c.moveTo(x,990);c.quadraticCurveTo(x+Math.sin(u*1.6+i)*30,980-h*.6,x+Math.sin(u*1.6+i)*46,980-h);c.stroke();}c.restore();
  const s=cl((u-.35)/2.5)*V.need,cmr=Math.max(C.YEL,20*Math.pow(C.G,-s/C.HALF)),r=cmr*19.75*z,y=40+Math.sin(u*2.4)*14,done=s>=V.need-.01;
  const m:Mood=done?'happy':'phew';
  snail(c,t,-r*.1,y-r*.985,lerp(1.25,1.45,z-1),0,.2,done?.2:1);
  fish(c,t,0,y,r,done?.3:.15,.05,m,cl((cmr/3-1)*.6),YF,()=>1e4);
  if(!done&&u>.3)for(let i=0;i<22;i++){const w=(u*1.7+rnd(i,21))%1,a=(rnd(i,22)-.5)*.9;el(c,r*.03+(260+r*.7)*w*(.5+rnd(i,23)),y+r*.21+(120*(rnd(i,24)-.3))*w-300*w*w,5+15*rnd(i,25)*(.4+w),5+15*rnd(i,25)*(.4+w));c.fillStyle=`rgba(200,240,255,${.35*(1-w)})`;c.fill();c.strokeStyle=`rgba(255,255,255,${.95*(1-w)})`;c.lineWidth=4;c.stroke();}
  const n=Math.min(10,Math.round(s));tag(c,n+(n===1?' SECOND':' SECONDS'),0,520,84,done?'#2FA84F':I,done?'#FFFFFF':YE,pop(t,V.SEA+.35)*(done?1+.12*Math.exp(-(u-2.85)*9):1));
}
function curtain(c:Ctx,k:number){if(k<=0||k>=1)return;for(let i=0;i<230;i++){const x=((i*.618034)%1-.5)*1200,y=2230-k*4460+(((i*89)%230+rnd(i,32))/230-.5)*2500,r=90+110*rnd(i,33);el(c,x,y,r,r);c.fillStyle=['#BFF3F5','#8FE3EC','#E6FBFC','#5CCBE0'][i%4];c.fill();c.strokeStyle='#2FA9C6';c.lineWidth=5;c.stroke();el(c,x-r*.35,y-r*.35,r*.22,r*.15,-.6);c.fillStyle='rgba(255,255,255,.9)';c.fill();}}

export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(I);
  const W=(c:Ctx,t:number,x:string,l:number,z:number,bg:string,ink:string,a:number,b:number,q=-.012)=>tag(c,x,0,l?-566:-680,z,bg,ink,a<=0&&t<b-.1?1:pop(t,a,b),l?-q:q);
  const bar=(c:Ctx,t:number)=>{    // half a second of peace, fills after every bump
    const k=pop(t,V.B+.55,V.stuck2+.02);if(k<=0||t>V.stuck2)return;const u=at(C.two,t-V.B)[4],f=cl(u/C.HALF),full=u>=C.HALF,hot=t>V.ring&&u<.1&&t>V.ring+.1,w=600;
    c.save();c.translate(0,-468);c.scale(k*(full?1+.08*Math.exp(-(u-.5)*14):1),k);c.beginPath();c.roundRect(-w/2,-27,w,54,27);sh(c,hot?'#E02B2B':'#FFFFFF',6);
    if(f>.02){c.save();c.beginPath();c.roundRect(-w/2+4,-23,w-8,46,23);c.clip();c.fillStyle=full?'#2FA84F':t>V.ring?OR:'#53C7E8';c.fillRect(-w/2,-27,w*f,54);c.restore();}
    text(c,full?'CALM':'CALMING DOWN',0,0,34,full?'#FFFFFF':I);c.restore();};
  const words=(c:Ctx,t:number)=>{const w=(...a:[string,number,number,string,string,number,number])=>W(c,t,...a),L=END-.13;
    w('BUMPS SCARE HIM.',0,104,I,CR,0,2.0);w('SCARED = BIGGER',1,100,'#D92B1C',CR,0,2.0);
    if(t>L){w('BUMPS SCARE HIM.',0,104,I,CR,L,END+1);w('SCARED = BIGGER',1,100,'#D92B1C',CR,L,END+1);}
    w('BIGGER = LESS ROOM',0,100,I,CR,2.02,V.stuck1);w('LESS ROOM = MORE BUMPS',1,88,'#D92B1C',CR,2.45,V.stuck1);
    w('STUCK.',0,104,'#D92B1C',CR,V.stuck1+.02,V.B);
    w('BOWL 2X WIDER',0,104,I,CR,V.B+.1,V.B+2.35);w('NOW WATCH',1,96,'#1B34F2',CR,V.B+.5,V.B+2.35);
    w('HALF A SECOND',0,104,I,CR,V.B+2.4,V.ring-.02);w("AND HE'S FINE",1,100,'#1E8A3E','#FFFFFF',V.B+2.75,V.ring-.02);
    w('1 BIG SCARE',0,104,'#D92B1C',CR,V.ring+.02,V.ring+1.4);
    w('SAME BIG BOWL.',0,104,I,CR,V.ring+1.43,V.stuck2);w('NO TIME TO CALM DOWN',1,90,'#D92B1C',CR,V.ring+1.8,V.stuck2);
    w('STUCK AGAIN.',0,104,'#D92B1C',CR,V.stuck2+.02,V.SEA-.12);
    w('NO WALLS.',0,104,CR,I,V.SEA+.25,V.Q-.05);w('NO BUMPS.',1,104,YE,I,V.SEA+.65,V.Q-.05);
    w('3 FISH. SAME SPEED.',0,104,I,CR,V.Q+.05,L);w('WHO GETS STUCK?',1,104,'#D92B1C',CR,V.Q+.5,L);};
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();c.beginPath();c.rect(-540,-960,1080,1920);c.clip();
    let sx=0,sy=0;const q=t-V.ring;if(q>0&&q<.9){const k=15*(1-q/.9);sx=k*Math.sin(t*88);sy=k*Math.cos(t*71);}
    c.save();c.translate(sx,sy);
    if(t<V.SEA){
      wall(c,t);shelf(c,SH);const ring=t>=V.ring&&t<V.ring+.85?1:0;
      const tr=sm(V.B,V.B+.4,t);let ex=0,ey=0;const cork=t<V.SEA-.42?0:cl((t-V.SEA+.42)/.4);
      if(tr<1){const s=lerp(1,19.75/37,tr),x=lerp(0,-900,sm(V.B+.08,V.B+.45,t)),f=at(C.one,t),st=t>=V.stuck1,j=st?Math.sin(t*60)*4*Math.exp(-(t-V.stuck1)*5):0;
        const y=SH-8-370*s;[ex,ey]=bowl(c,t,x+j,y,370*s,C.SMALL,f,{m:st?'stuck':f[2]>6?'panic':'scared',look:st?[Math.sin((t-V.stuck1)*3)*.35,-1]:undefined});if(st){ex=0;ey=60;}
        snail(c,t,x-6,y-370*s*1.115,1.25*lerp(1,.8,tr),0,ex-20,ey+300);}
      if(t>V.B){const x=lerp(1050,0,sm(V.B+.05,V.B+.45,t)),f=at(C.two,t-V.B),st=t>=V.stuck2,af=t>=V.ring;
        const m:Mood=st?'stuck2':af?'panic':f[4]<.3?'scared':'calm',j=st?Math.sin(t*60)*4*Math.exp(-(t-V.stuck2)*5):0;
        [ex,ey]=bowl(c,t,x+j,BG.y,BG.R,C.BIG,f,{m,cork,look:st?[Math.sin((t-V.stuck2)*4)*.25,.1]:undefined});
        const hide=Math.max(af?sm(V.ring,V.ring+.08,t)*(1-sm(V.ring+1.1,V.ring+1.5,t)):0,0),tug=t>V.stuck2+.35&&cork<=0?Math.sin(t*38)*4:0,w=t>V.B+3.1&&t<V.ring;
        snail(c,t,x-6+cork*205+tug,BG.y-BG.R*1.115-cork*560,.95,hide,w?390:ex-20,w?800:ey+340);}
      const tremble=t>V.B?(.35+.65*sm(V.B+2.5,V.B+4.5,t))*cl((t-V.B-2.5)/.1)*(t<V.ring?1:0)*(t>V.ring-.35?0:1):0;
      clock(c,t,402,SH,tremble,ring);
      if(tremble>0){c.strokeStyle=I;c.lineWidth=6;c.lineCap='round';for(const s of [-1,1])for(let i=0;i<2;i++){const r=74+i*16+5*Math.sin(t*50);c.globalAlpha=tremble;c.beginPath();c.arc(402,SH-62,r,s>0?-.55:PI+.25,s>0?-.25:PI+.55);c.stroke();}c.globalAlpha=1;}
      if(ring){for(const s of [-1,1])for(let i=0;i<3;i++){const w=(q*5+i/3)%1;c.strokeStyle=`rgba(217,43,28,${1-w})`;c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(402,SH-60,80+70*w,s>0?-.9:PI-.0,s>0?-.35:PI+.9);c.stroke();}tag(c,'RIIIING!',340,SH-190,84,YE,I,pop(t,V.ring,V.ring+.85),-.12+Math.sin(t*60)*.04);}
    }else if(t<V.Q)sea(c,t);
    else{
      wall(c,t);const u=t-V.Q,k=sm(END-.55,END-.03,t),o=k*1100,en=(a:number)=>1-back((u-a)/.32);shelf(c,US,-1150*k);shelf(c,SH);
      const mv=(n:string)=>at(C[n],u),_=0;void _;
      bowl(c,t,SL.b.x-o-700*en(0),SL.b.y,16*Z,C.MID,mv('qb'),{m:'plain',skin:BF});
      bowl(c,t,SL.c.x,SL.c.y+o*1.1+900*en(.1),20*Z,C.BIG,mv('qc'),{m:'grumpy',skin:CF});
      const R=lerp(10*Z,370,k),x=lerp(SL.y.x,0,k)+600*en(.05),y=lerp(SL.y.y,SM.y,k),[ex,ey]=bowl(c,t,x,y,R,C.SMALL,mv('qy'),{m:t>END-.42?'scared':'happy'});
      const hx=lerp(20,-6,k),hy=lerp(US,SM.y-370*1.115,k)-170*Math.sin(PI*k);snail(c,t,hx,hy,lerp(.95,1.25,k),0,k>.5?ex-20:Math.sin(u*2.2)*100,k>.5?ey+300:lerp(-20,90,.5+.5*Math.sin(u*2.2+1)));
      clock(c,t,402,SH,0,0);
      if(u>.6)tag(c,'SLOW MOTION',0,548,56,I,YE,pop(t,V.Q+.7,END-.5));
    }
    curtain(c,cl((t-V.SEA+.38)/.8));
    curtain(c,cl((t-V.Q+.4)/.8));
    c.restore();bar(c,t);words(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
