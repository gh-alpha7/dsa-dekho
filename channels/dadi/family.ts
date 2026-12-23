// More of the family: Dadaji, Malai the cat, Mitthu the parrot. They have no voice (two speakers at most): they act, and are the running joke in the background.
import {COL,cl,lerp} from '../kit';
import {SKIN,SKIN2,HAIR,SILVER,ln,mc} from './people';
type C2=CanvasRenderingContext2D;type V=[number,number];
const dot=(c:C2,x:number,y:number,r:number,f:string)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill();};
const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fill();};
/** Dadaji sitting: bald top, white moustache, kurta, muffler. sleep 0..1 nods off (draw Z yourself), paper: newspaper in front of him. About 430 tall, foot at x,y */
export function dadaji(c:C2,x:number,y:number,s:number,o:{t:number,sleep?:number,paper?:boolean,look?:V,smile?:number,kurta?:string,muffler?:string,L?:V,R?:V}){
  const t=o.t,z=o.sleep??0,lk=o.look??[0,0],br=Math.sin(t*(z>.5?1.1:1.8))*(3+4*z),k=o.kurta??'#E8EEF4',mf=o.muffler,hy=-340+br+z*12;
  c.save();c.translate(x,y);c.scale(s,s);
  oval(c,0,-36,176,44,'#F7F2E6');for(const q of [-1,0,1]){c.strokeStyle='#DDD3BD';c.lineWidth=5;c.beginPath();c.moveTo(q*60-40,-60);c.quadraticCurveTo(q*50,-20,q*70+30,-30);c.stroke();}
  c.fillStyle=k;c.beginPath();c.moveTo(-90,-210+br);c.quadraticCurveTo(-84,-276+br,0,-274+br);c.quadraticCurveTo(84,-276+br,90,-210+br);c.lineTo(112,-48);c.quadraticCurveTo(0,-20,-112,-48);c.closePath();c.fill();
  ln(c,[[0,-262+br],[0,-170]],7,mc(k,'#000000',.15));for(let i=0;i<3;i++)dot(c,0,-250+br+i*28,5,'#B98A3A');
  c.save();c.translate(0,-262);c.rotate(z*.22+Math.sin(t*1.1)*.03*z);c.translate(0,262);
  c.fillStyle=SKIN2;c.fillRect(-22,hy+48,44,40);for(const d of [-1,1]){dot(c,d*71,hy+4,15,SKIN2);dot(c,d*66,hy-22,20,SILVER);}
  dot(c,0,hy,73,SKIN);c.globalAlpha=.35;oval(c,-22,hy-48,20,9,'#FFFFFF',-.4);c.globalAlpha=1;
  for(const d of [-1,1]){ln(c,[[d*44,hy-24],[d*18,hy-22-(1-z)*4]],11,SILVER);if(z>.5||((t+1.1)%4.1)<.13){c.strokeStyle=HAIR;c.lineWidth=5;c.beginPath();c.arc(d*28,hy+2,11,.3,Math.PI-.3);c.stroke();}else{oval(c,d*28+lk[0]*7,hy+4+lk[1]*7,9,11,HAIR);dot(c,d*28+lk[0]*7+3,hy+lk[1]*7,3,'#FFFFFF');}
    c.globalAlpha=.3;oval(c,d*48,hy+28,14,9,COL.coral);c.globalAlpha=1;}
  oval(c,lk[0]*6,hy+20,11,9,SKIN2);const pf=z>.5?Math.sin(t*2.2)*4:0;c.fillStyle='#FFFFFF';c.beginPath();c.moveTo(0,hy+32);c.quadraticCurveTo(26,hy+24-pf,58,hy+42-pf);c.quadraticCurveTo(28,hy+54,0,hy+44);c.quadraticCurveTo(-28,hy+54,-58,hy+42-pf);c.quadraticCurveTo(-26,hy+24-pf,0,hy+32);c.fill();
  if(z>.5)oval(c,4,hy+54,9,7+pf*.8,'#6A1524');else{c.strokeStyle='#6A1524';c.lineWidth=5;c.beginPath();c.arc(0,hy+44,14,.5,Math.PI-.5);c.stroke();}
  c.restore();
  if(mf){c.strokeStyle=mf;c.lineWidth=36;c.lineCap='round';c.beginPath();c.moveTo(-54,-262+br);c.quadraticCurveTo(0,-228+br,54,-262+br);c.stroke();ln(c,[[34,-246+br],[44,-150]],32,mf);for(let i=0;i<3;i++)ln(c,[[32+i*12,-140],[32+i*12,-122]],4,mf);}
  const L=o.L??[-62,-128] as V,R=o.R??[62,-128] as V;
  if(o.paper){c.fillStyle='#F2EEE2';c.save();c.translate(0,-150);c.rotate(Math.sin(t*.9)*.02);c.beginPath();c.moveTo(-112,-78);c.lineTo(0,-64);c.lineTo(112,-78);c.lineTo(112,66);c.lineTo(0,80);c.lineTo(-112,66);c.closePath();c.fill();c.strokeStyle='#C9C2AE';c.lineWidth=4;c.beginPath();c.moveTo(0,-64);c.lineTo(0,80);c.stroke();for(const d of [-1,1])for(let i=0;i<6;i++)ln(c,[[d*14,-40+i*18],[d*98,-50+i*18]],i?4:11,'#B9B29E');c.restore();for(const d of [-1,1])dot(c,d*112,-130,18,SKIN);}
  else for(const [q,H] of [[-1,L],[1,R]] as [number,V][]){c.strokeStyle=mc(k,'#000000',.06);c.lineWidth=38;c.lineCap='round';c.beginPath();c.moveTo(q*78,-226+br);c.quadraticCurveTo(q*118,-170,H[0],H[1]);c.stroke();dot(c,H[0],H[1],19,SKIN);}
  c.restore();
}
/** Malai, the fat white cat with one orange ear. pose sit | sleep | walk (walk: phase in radians) | peek (only head and paws, for table edges). face 1 right, -1 left */
export function malai(c:C2,x:number,y:number,s:number,o:{t:number,pose?:'sit'|'sleep'|'walk'|'peek',phase?:number,face?:number,look?:V,wide?:number}){
  const t=o.t,p=o.pose??'sit',f=o.face??1,lk=o.look??[0,0],w=o.wide??0,W='#FFFDF6',O='#F0913C',G='#E3DCCB';c.save();c.translate(x,y);c.scale(s*f,s);
  const head=(hx:number,hy:number,closed:boolean)=>{for(const d of [-1,1]){c.fillStyle=d>0?O:W;c.beginPath();c.moveTo(hx+d*50,hy-14);c.lineTo(hx+d*46,hy-68+Math.sin(t*3+d)*2);c.lineTo(hx+d*10,hy-42);c.fill();c.fillStyle='#F4B6B0';c.beginPath();c.moveTo(hx+d*42,hy-26);c.lineTo(hx+d*41,hy-54);c.lineTo(hx+d*22,hy-40);c.fill();}
    oval(c,hx,hy,56,46,W);oval(c,hx+26,hy-24,22,15,O,.5);const bl=closed||((t+.7)%3.3)<.12;
    for(const d of [-1,1]){if(bl){c.strokeStyle=HAIR;c.lineWidth=4;c.beginPath();c.arc(hx+d*22,hy-2,9,.2,Math.PI-.2);c.stroke();}else{oval(c,hx+d*22+lk[0]*3,hy-2+lk[1]*3,10+5*w,12+5*w,'#8CC152');oval(c,hx+d*22+lk[0]*6,hy-2+lk[1]*6,4+5*w,10+3*w,HAIR);dot(c,hx+d*22+lk[0]*6+2,hy-6,2.6,'#FFFFFF');}
      for(const q of [-1,1])ln(c,[[hx+d*24,hy+14],[hx+d*66,hy+12+q*8]],2.5,'#B8B09C');}
    c.fillStyle='#EE8D86';c.beginPath();c.moveTo(hx-6,hy+9);c.lineTo(hx+6,hy+9);c.lineTo(hx,hy+16);c.fill();c.strokeStyle='#8A6A5A';c.lineWidth=3;for(const d of [-1,1]){c.beginPath();c.arc(hx+d*7,hy+17,7,.2,Math.PI-.2);c.stroke();}};
  const tail=(a:number,b:number)=>{c.strokeStyle=O;c.lineWidth=22;c.lineCap='round';c.beginPath();c.moveTo(a,b);const q=Math.sin(t*2.2)*22;c.bezierCurveTo(a-60,b+6,a-84,b-60,a-56+q,b-104);c.stroke();};
  if(p==='peek'){head(0,-44,false);for(const d of [-1,1])oval(c,d*42,-6,19,13,W);}
  else if(p==='sleep'){const b=Math.sin(t*1.4)*4;oval(c,0,-44-b*.5,104,46+b,W);oval(c,-34,-62-b,38,20,O,-.3);c.strokeStyle=O;c.lineWidth=22;c.lineCap='round';c.beginPath();c.moveTo(-92,-34);c.quadraticCurveTo(-60,6,24,-8);c.stroke();head(64,-46,true);}
  else if(p==='walk'){const k=o.phase??t*8;tail(-84,-86);for(const [i,X] of [[0,-62],[1,-34],[2,34],[3,62]] as V[]){const a=Math.sin(k+(i%2?Math.PI:0)+(i>1?.6:0));ln(c,[[X,-60],[X+a*22,-8-Math.max(0,Math.cos(k+(i%2?Math.PI:0)))*8]],24,i%2?G:W);}oval(c,0,-86,98,44,W);oval(c,-30,-104,36,18,O,-.2);head(92,-126,false);}
  else{tail(-46,-22);oval(c,0,-62,66,66,W);oval(c,-34,-84,24,30,O,.4);for(const d of [-1,1])oval(c,d*24,-8,24,14,W);ln(c,[[0,-14],[0,-40]],3,G);head(0,-146,false);}
  c.restore();
}
/** Mitthu the parrot; feet at x,y. flap 0..1, open 0..1 beak */
export function mitthu(c:C2,x:number,y:number,s:number,o:{t:number,face?:number,flap?:number,open?:number}){const t=o.t,fl=o.flap??0,op=o.open??0,b=Math.sin(t*3)*2;c.save();c.translate(x,y);c.scale(s*(o.face??1),s);
  c.fillStyle='#2E9E4F';c.beginPath();c.moveTo(-26,-40);c.lineTo(-64,52);c.lineTo(-34,44);c.lineTo(-6,-22);c.fill();oval(c,0,-58+b,36,54,'#4CBF5B',.18);
  c.save();c.translate(-8,-74+b);c.rotate(.5+fl*(1.6+Math.sin(t*26)*.7));oval(c,-14,24,20,46,'#2E9E4F',.2);c.restore();
  dot(c,16,-118+b,32,'#4CBF5B');c.strokeStyle='#E03A4E';c.lineWidth=7;c.beginPath();c.arc(14,-108+b,30,.7,2.6);c.stroke();dot(c,26,-124+b,9,'#FFFFFF');dot(c,28,-124+b,5,HAIR);
  c.fillStyle='#E8402F';c.save();c.translate(42,-120+b);c.rotate(-op*.35);c.beginPath();c.moveTo(-6,-14);c.quadraticCurveTo(34,-12,24,20);c.quadraticCurveTo(10,4,-6,8);c.fill();c.restore();c.fillStyle='#B82A1E';c.beginPath();c.moveTo(38,-110+b);c.lineTo(54,-102+b+op*12);c.lineTo(38,-98+b+op*6);c.fill();
  for(const d of [-1,1])ln(c,[[d*9,-10],[d*9,0],[d*9+10,2]],5,'#8A6A4A');c.restore();}
/** sleeping Zs */
export function zzz(c:C2,x:number,y:number,s:number,t:number,col='#FFFFFF'){c.save();c.fillStyle=col;for(let i=0;i<3;i++){const u=(t*.45+i/3)%1;c.globalAlpha=Math.sin(u*Math.PI)*.9;c.font=`${(34+u*46)*s}px Anton`;c.fillText('Z',x+Math.sin(u*5+i)*18*s+u*60*s,y-u*150*s);}c.restore();}
export {lerp,cl};
