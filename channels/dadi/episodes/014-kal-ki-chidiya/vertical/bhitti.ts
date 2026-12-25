// The story world: a red mud wall painted with white rice paste and gold. Bodies are two triangles, every grain of the field is one gold dot. Inspired by the wall painting of the Warli, not a copy of any work.
import {cl,lerp,rnd,eo} from '../kit';
export type C2=CanvasRenderingContext2D;export type V=[number,number];
export const W='#FBF0DC',G='#FFC531',G2='#E8961A',M='#93402A',M2='#7C3120',K='#451509',F='#F4CE9C';
export const line=(c:C2,p:number[][],w:number,f=W)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();};
export const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fill();};
export const poly=(c:C2,p:number[][],f:string)=>{c.fillStyle=f;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill();};
/** the bare wall */
export function wall(c:C2,f=M,g=M2){c.fillStyle=f;c.fillRect(-1600,-1800,3200,3600);for(let i=0;i<90;i++){c.globalAlpha=.22;oval(c,-1400+rnd(i,1)*2800,-1500+rnd(i,2)*3000,60+rnd(i,3)*150,20+rnd(i,4)*50,i%2?g:'#A9533A',rnd(i,5)*3);}c.globalAlpha=.35;for(let i=0;i<170;i++){const x=-1100+rnd(i,6)*2200,y=-1400+rnd(i,7)*2800,a=rnd(i,8)*3.1;line(c,[[x,y],[x+Math.cos(a)*22,y+Math.sin(a)*22]],3,i%2?'#C98A5E':g);}c.globalAlpha=1;}
/** last of all: painted borders, worn paint, soft dark corners */
export function kinara(c:C2,t:number,dark=0){for(const d of [-1,1]){c.fillStyle=M2;c.fillRect(d>0?496:-540,-960,44,1920);line(c,[[d*497,-960],[d*497,960]],5);for(let i=0;i<33;i++){const y=-950+i*60;poly(c,[[d*504,y],[d*536,y+26],[d*504,y+52]],i%4===3?G:W);oval(c,d*529,y,4,4,W);}}
  c.globalAlpha=.35;const k=Math.floor(t*5);for(let i=0;i<50;i++)oval(c,-540+rnd(i,k+1)*1080,-960+rnd(i,k+2)*1920,1.5+rnd(i,3)*3,1.5+rnd(i,4)*3,M2);c.globalAlpha=1;
  const g=c.createRadialGradient(0,-60,560,0,-60,1200);g.addColorStop(0,'rgba(40,8,4,0)');g.addColorStop(1,'rgba(40,8,4,.5)');c.fillStyle=g;c.fillRect(-540,-960,1080,1920);if(dark>0){c.globalAlpha=dark;c.fillStyle='#1B0F2E';c.fillRect(-540,-960,1080,1920);c.globalAlpha=1;}}
export function suraj(c:C2,x:number,y:number,r:number,t:number){c.save();c.translate(x,y);c.rotate(t*.5);for(let i=0;i<24;i++){c.rotate(.2618);poly(c,[[r*1.12,-r*.09],[r*(1.42+.08*Math.sin(t*5+i)),0],[r*1.12,r*.09]],i%2?W:G);}oval(c,0,0,r,r,G);c.strokeStyle=M;c.lineWidth=r*.09;c.lineCap='round';c.beginPath();for(let i=0;i<70;i++){const a=i*.27,q=r*.86*(1-i/72);c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.stroke();c.restore();}
export function chaand(c:C2,x:number,y:number,r:number){c.save();c.translate(x,y);oval(c,0,0,r,r,W);oval(c,r*.42,-r*.12,r*.84,r*.84,M);for(let i=0;i<7;i++){const a=i*.9;oval(c,Math.cos(a)*r*(1.5+.3*(i%2)),Math.sin(a)*r*(1.5+.3*(i%2)),r*.06,r*.06,W);}c.restore();}
export function ped(c:C2,x:number,y:number,s:number,t:number,k=0){c.save();c.translate(x,y);c.scale(s,s);line(c,[[0,0],[-4,-120],[0,-250]],13);for(let i=0;i<9;i++){const h=-70-i*22,l=100-i*7,w=Math.sin(t*1.6+k+i*.4)*5;for(const d of [-1,1]){line(c,[[0,h],[d*l*.6,h-34+w],[d*l,h-50+w]],6);for(let j=1;j<6;j++){const q=j/6,X=d*l*q,Y=h-50*q+w*q-4;line(c,[[X,Y],[X+d*5,Y-20]],4.5);line(c,[[X,Y+4],[X+d*13,Y+13]],4.5);}}}c.restore();}
export function jhopdi(c:C2,x:number,y:number,s:number){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=M2;c.fillRect(-90,-120,180,120);line(c,[[-90,0],[-90,-120],[90,-120],[90,0],[-90,0]],7);for(let i=0;i<7;i++)line(c,[[-84+i*28,-4],[-70+i*28,-116]],3);c.fillStyle=K;c.fillRect(-24,-78,48,78);line(c,[[-24,0],[-24,-78],[24,-78],[24,0]],6);poly(c,[[-126,-108],[0,-232],[126,-108]],W);for(let i=-7;i<8;i++)line(c,[[i*4,-222],[i*15,-114]],4,M);c.restore();}
/** hills of triangles, far away */
export function pahaad(c:C2,y:number,p=0){for(let i=-6;i<7;i++){const x=i*210+p,h=130+rnd(i+9,2)*110;poly(c,[[x-170,y],[x,y-h],[x+170,y]],M2);line(c,[[x-170,y],[x,y-h],[x+170,y]],5);for(let j=1;j<6;j++)line(c,[[x-170*(1-j/6)+8,y-h*j/6*.98],[x-170*(1-j/6)+40,y]],2.5);}}
/** one ear of bajra. foot x,y, height h. eat 0..1: that share of the grains is gone */
export function bajra(c:C2,x:number,y:number,h:number,k:number,t:number,eat=0,glint=-1){const sw=Math.sin(t*1.5+x*.006+k)*h*.035*(1+.3*eat),tx=x+sw+(rnd(k,1)-.5)*h*.12,ty=y-h,w=Math.max(2.5,h*.017);c.strokeStyle=W;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x,y-h*.6,tx,ty);c.stroke();
  for(const [q,d] of [[.28,1],[.44,-1]] as V[]){const D=rnd(k,5)>.5?d:-d,by=y-h*q;c.beginPath();c.moveTo(x,by);c.quadraticCurveTo(x+D*h*.16,by-h*.2,x+D*h*.27,by+h*(.02+.09*eat));c.quadraticCurveTo(x+D*h*.12,by-h*.1,x,by+h*.03);c.fillStyle=W;c.fill();}
  const H=h*.36,R=h*.052,rr=h*.0158;c.strokeStyle=W;c.lineWidth=R*.5;c.beginPath();c.moveTo(tx,ty);c.lineTo(tx+sw*.35,ty-H);c.stroke();if(eat<.98){c.globalAlpha=Math.min(1,(1-eat)*2.2);c.strokeStyle='#6E2A12';c.lineWidth=R*2.8;c.stroke();c.globalAlpha=1;}
  for(let j=0;j<11;j++)for(let i=0;i<4;i++){const id=j*4+i;if(rnd(id+k*44,3)<eat)continue;const q=j/10,ww=R*(1.05-.55*Math.pow(q,3))*(q<.08?.8:1),X=tx+sw*.35*q+(i-1.5)/1.5*ww*1.08+(j%2?rr*.7:-rr*.7),Y=ty-H*q;c.fillStyle=glint>=0&&Math.abs(((x*.0011+q*.2)%1+1)%1-glint)<.07?'#FFEBA0':(i===0?G2:G);c.beginPath();c.arc(X,Y,rr*1.22,0,7);c.fill();}}
/** a field from far (y0) to near (y1). eat(x,row) 0..1; between(i) is called behind row i */
export function khet(c:C2,t:number,y0:number,y1:number,n:number,h0:number,h1:number,eat:(x:number,i:number)=>number,o:{glint?:number,between?:(i:number,y:number)=>void,gap?:number,skip?:(x:number,i:number)=>boolean}={}){for(let i=0;i<n;i++){const u=i/(n-1||1),y=lerp(y0,y1,Math.pow(u,1.25)),h=lerp(h0,h1,u),st=h*(o.gap??.34);o.between?.(i,y);c.fillStyle=i%2?M:M2;c.globalAlpha=.5;c.fillRect(-1300,y-h*.12,2600,h*.12);c.globalAlpha=1;const m=Math.ceil(700/st);for(let j=-m;j<=m;j++){const x=j*st+(i%2?st/2:0)+(rnd(j+50,i+3)-.5)*st*.4;if(Math.abs(x)>760||o.skip?.(x,i))continue;bajra(c,x,y+(rnd(j+40,i)-.5)*h*.1,h*(.88+.24*rnd(j+30,i)),(j+60)*7+i,t,eat(x,i),o.glint??-1);}}}
/** a painted bird facing right, about 150 wide; fly = wing phase, word on its body */
export function pakshi(c:C2,x:number,y:number,s:number,o:{t:number,fly?:number,face?:number,rot?:number,word?:string,peck?:number,f?:string}){const f=o.face??1,up=o.fly===undefined?0:Math.sin(o.fly),A=o.f??W;c.save();c.translate(x,y);c.rotate(o.rot??0);c.scale(s*f,s);const pk=o.peck??0;c.rotate(pk*.55);
  poly(c,[[-46,-4],[-108,-26],[-92,0],[-108,24],[-40,16]],A);if(o.fly===undefined)for(const d of [-1,1])line(c,[[d*10,28],[d*10,50],[d*10+12,52]],5,A);
  if(o.fly!==undefined)poly(c,[[-30,-8],[-34-up*4,-30-up*76],[20,-10]],'#E3CFAE');if(o.fly!==undefined&&s>=.5){const h=(up>0?-1:1)*(34+76*Math.abs(up));poly(c,[[-40,-6],[-62,h*1.1],[8,-4]],A);line(c,[[-44,h*.72],[-8,-2]],3.5,M);}
  c.fillStyle=A;c.beginPath();c.moveTo(-58,0);c.quadraticCurveTo(-20,-44,40,-30);c.quadraticCurveTo(66,-2,28,28);c.quadraticCurveTo(-20,42,-58,0);c.fill();oval(c,52,-34,25,24,A);oval(c,58,-38,5.5,6,K);poly(c,[[72,-44],[102,-32],[72,-24]],G);line(c,[[46,-56],[38,-76]],5,A);line(c,[[54,-58],[54,-78]],5,A);
  if(o.fly!==undefined&&s<.5){poly(c,[[-26,2],[-40,(up>0?-1:1)*(26+70*Math.abs(up))],[24,2]],A);}
  else if(o.word){c.save();c.scale(f,1);c.font='800 44px Baloo';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#A3240F';c.fillText(o.word,f*-4,4);c.restore();}
  else for(let i=0;i<4;i++)line(c,[[-34+i*17,-10],[-28+i*17,14]],4,M);c.restore();}
export type Mukh={t:number,kind?:'kisan'|'patni'|'baba',look?:V,open?:number,smile?:number,brow?:number,shut?:boolean,tilt?:number,tear?:number,wide?:boolean};
/** head, centre 0,0, radius 44 */
export function mukh(c:C2,o:Mukh){const lk=o.look??[0,0],k=o.kind??'kisan',sm=o.smile??.5,op=o.open??0;c.save();c.rotate(o.tilt??0);
  if(k==='patni'){oval(c,-lk[0]*30,-34,25,25,K);oval(c,0,-4,49,48,K);}if(k==='baba')poly(c,[[-38,8],[-30,66],[-8,98+Math.sin(o.t*2)*4],[14,96],[32,64],[38,8]],W);
  oval(c,0,0,44,45,F);
  if(k==='kisan'){c.fillStyle=G;c.beginPath();c.moveTo(-50,-10);c.bezierCurveTo(-66,-64,-20,-84,6,-76);c.bezierCurveTo(44,-84,64,-44,50,-10);c.quadraticCurveTo(0,-36,-50,-10);c.fill();for(const q of [-1,0,1])line(c,[[q*30-12,-22],[q*16+16,-70]],4,G2);oval(c,44,-52,13,11,W);}
  else if(k==='patni'){c.fillStyle=K;c.beginPath();c.arc(0,-2,46,Math.PI*1.03,Math.PI*1.97);c.quadraticCurveTo(24,-24,0,-34);c.quadraticCurveTo(-24,-24,-45,-6);c.fill();oval(c,0,-17,4.5,4.5,'#C9202B');for(const d of [-1,1])oval(c,d*44,14,6,8,G);}
  else{c.fillStyle=W;c.beginPath();c.moveTo(-48,-6);c.bezierCurveTo(-60,-66,-14,-76,4,-70);c.bezierCurveTo(40,-76,60,-40,48,-6);c.quadraticCurveTo(0,-34,-48,-6);c.fill();for(const q of [-1,0,1])line(c,[[q*28-10,-20],[q*14+14,-62]],3.5,M);}
  const bl=o.shut||(!o.wide&&((o.t+(k==='patni'?1:0))%3.1)<.11),r=o.wide?1.5:1;for(const d of [-1,1]){const x=d*17+lk[0]*8,y=1+lk[1]*6;if(bl){c.strokeStyle=K;c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(x,y-3,8,.2,Math.PI-.2);c.stroke();}else{if(o.wide)oval(c,x,y,12,13,W);oval(c,x+lk[0]*2,y+lk[1]*2,6.2*(o.wide?1.05:1),7.5,K);oval(c,x+lk[0]*2+2,y-3+lk[1]*2,2,2,W);}
    const b=o.brow??1;line(c,[[d*26+lk[0]*5,-14-(b>1?0:b*3)*r],[d*10+lk[0]*5,-15-b*4.5*r]],5,k==='baba'?W:K);
    if((o.tear??0)>0)for(let i=0;i<4;i++){const v=(o.t*.9+i/4)%1;c.globalAlpha=Math.min(1,(1-v)*3);oval(c,x+d*(3+v*15),y+12+v*88,5.5,8.5,'#CFEAF4');c.globalAlpha=1;}}
  const mx=lk[0]*9,my=25+lk[1]*4;if(op>.1)oval(c,mx,my+3,8+7*op,3+13*op,'#6A1510');else{c.strokeStyle='#6A1510';c.lineWidth=4.5;c.lineCap='round';c.beginPath();c.moveTo(mx-11,my+(sm<0?4:0));c.quadraticCurveTo(mx,my+sm*11+(sm<0?0:1),mx+11,my+(sm<0?4:0));c.stroke();}
  line(c,[[lk[0]*10,6],[lk[0]*10+(lk[0]<0?-5:5),14]],4,'#C98A55');
  if(k!=='patni'){c.strokeStyle=k==='baba'?W:K;c.lineWidth=k==='baba'?9:8;c.lineCap='round';c.beginPath();c.moveTo(mx-23,my-10-sm*4);c.quadraticCurveTo(mx-11,my-3,mx,my-10);c.quadraticCurveTo(mx+11,my-3,mx+23,my-10-sm*4);c.stroke();}
  c.restore();}
/** a painted person, foot at x,y, about 330 tall. walk = phase; sit = knees up */
export function insaan(c:C2,x:number,y:number,s:number,o:Mukh&{L:V,R:V,walk?:number,sit?:boolean,bL?:number,bR?:number,lean?:number,late?:boolean}){const k=o.kind??'kisan',st=o.sit?92:0;c.save();c.translate(x,y);c.scale(s,s);
  const hip=-112+st;
  if(k!=='patni')for(const d of [-1,1]){if(o.sit)line(c,[[d*12,hip-2],[d*62,-72],[d*44,-2],[d*62,0]],14);else{const f=o.walk===undefined?0:Math.sin(o.walk+(d>0?Math.PI:0)),l=o.walk===undefined?0:Math.max(0,Math.cos(o.walk+(d>0?Math.PI:0)));line(c,[[d*8,hip],[d*18+f*30,-58-l*8],[d*20+f*52,-3-l*22],[d*20+f*52+14,-3-l*22]],14);}}
  else for(const d of [-1,1])line(c,[[d*22,-34],[d*22,-3],[d*22+14,-3]],12);
  c.save();c.translate(0,hip);c.rotate(o.lean??0);c.translate(0,-hip);
  if(k==='patni'){poly(c,[[0,-168],[70,-26],[-70,-26]],W);for(let i=0;i<4;i++)line(c,[[-13-i*13,-134+i*29],[13+i*13,-134+i*29]],5,i%2?'#C9202B':M);poly(c,[[-46,-228],[46,-228],[0,-140]],G);for(let i=0;i<3;i++)oval(c,0,-214+i*20,5,5,M);}
  else{poly(c,[[0,hip-56],[44,hip+10],[-44,hip+10]],W);for(let i=-1;i<2;i++)line(c,[[i*6,hip-30],[i*20,hip+4]],4,M);poly(c,[[-50,hip-116],[50,hip-116],[0,hip-30]],k==='baba'?'#E8D6B8':W);for(let i=0;i<3;i++)line(c,[[-34+i*11,hip-106+i*22],[34-i*11,hip-106+i*22]],4,M);}
  const sh=k==='patni'?-224:hip-112;line(c,[[0,sh],[0,sh-22]],15,F);for(const [d,H,b] of [[-1,o.L,o.bL??18],[1,o.R,o.bR??-18]] as [number,V,number][]){const a:V=[d*44,sh],mx=(a[0]+H[0])/2,my=(a[1]+H[1])/2,dx=H[0]-a[0],dy=H[1]-a[1],q=Math.hypot(dx,dy)||1;c.strokeStyle=F;c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(mx-dy/q*b*2,my+dx/q*b*2,H[0],H[1]);c.stroke();oval(c,H[0],H[1],11,11,F);if(k==='patni')line(c,[[lerp(H[0],mx,.24)-4,lerp(H[1],my,.24)-7],[lerp(H[0],mx,.24)+4,lerp(H[1],my,.24)+7]],7,G);}
  c.save();c.translate(0,sh-58);mukh(c,o);c.restore();c.restore();c.restore();}
/** the watch platform; its floor is at x,y. he=false leaves the farmer out. He lies with his head to the left, one leg over the other */
export function machan(c:C2,x:number,y:number,s:number,o:Mukh&{he?:boolean}){const t=o.t;c.save();c.translate(x,y);c.scale(s,s);for(const X of [-190,190]){line(c,[[X,0],[X*1.12,420]],15);line(c,[[X,0],[X*.92,-300]],12);}for(let i=0;i<2;i++)line(c,[[-200,70+i*130],[204,150+i*130]],8);
  if(o.he!==false){// pillow, body, legs
    oval(c,-128,-36,52,26,G2);poly(c,[[-92,-70],[-92,-14],[-6,-34]],W);poly(c,[[-24,-36],[56,-66],[56,-8]],W);for(let i=0;i<3;i++)line(c,[[-84+i*22,-62+i*7],[-84+i*22,-20-i*5]],4,M);line(c,[[50,-24],[108,-108],[150,-22]],15);const w=Math.sin(t*5)*12;line(c,[[50,-44],[112,-116],[172,-138+w],[184,-156+w]],15);
    line(c,[[-88,-62],[-126,-104],[-160,-60]],13,F);line(c,[[-88,-22],[-54,-52],[-30,-44]],13,F);c.save();c.translate(-132,-72);c.rotate(-.32);mukh(c,o);c.restore();}
  line(c,[[-222,0],[222,0]],20);for(let i=0;i<11;i++)line(c,[[-206+i*41,-6],[-206+i*41,8]],5,M);
  poly(c,[[-250,-276],[0,-400],[250,-276]],W);for(let i=-9;i<10;i++)line(c,[[i*6,-392],[i*24,-282]],4.5,M);line(c,[[-250,-274],[250,-274]],8,G);c.restore();}
export {cl,lerp,rnd,eo};
