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
/** a real monkey of the stations (rhesus: grey-brown fur, pink face), seen to the chest; chin about 70 above x,y. look, open mouth, brow like the others; L and R are hands, leave them out to hide the arms */
export function vaanar(c:C2,x:number,y:number,s:number,o:{t:number,look?:V,open?:number,brow?:number,smile?:number,L?:V,R?:V,tilt?:number,wide?:number,chew?:boolean}){const t=o.t,lk=o.look??[0,0],op=o.open??0,wd=o.wide??0,sm=o.smile??.4,F='#A98258',F2='#8C6843',PK='#EBA38F',b=Math.sin(t*2.7)*2;c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle=F;c.beginPath();c.moveTo(-72,90);c.quadraticCurveTo(-78,-40,-30,-66+b);c.lineTo(30,-66+b);c.quadraticCurveTo(78,-40,72,90);c.fill();oval(c,0,30,40,70,'#D9BC93');for(let i=0;i<7;i++)for(const d of [-1,1])ln(c,[[d*(60-i%2*8),-20+i*16],[d*(74-i%2*8),-12+i*16]],5,F2);
  c.save();c.translate(0,-70);c.rotate(o.tilt??0);c.translate(0,70);const Y=-128+b;for(const d of [-1,1]){dot(c,d*66,Y+2,20,F2);dot(c,d*66,Y+2,12,PK);}
  oval(c,0,Y-4,68,66,F);for(let i=-6;i<7;i++)ln(c,[[i*9,Y-62+Math.abs(i)*3],[i*11,Y-76+Math.abs(i)*4+(i%2)*5]],7,F2);for(const d of [-1,1])for(let i=0;i<4;i++)ln(c,[[d*60,Y+16+i*9],[d*(74-i*4),Y+22+i*10]],7,F);
  c.fillStyle=PK;c.beginPath();c.moveTo(0,Y-26);c.bezierCurveTo(14,Y-46,56,Y-40,50,Y);c.bezierCurveTo(48,Y+36,34,Y+58,0,Y+58);c.bezierCurveTo(-34,Y+58,-48,Y+36,-50,Y);c.bezierCurveTo(-56,Y-40,-14,Y-46,0,Y-26);c.fill();
  const bl=((t+.9)%3.2)<.12;for(const d of [-1,1]){if(bl)ln(c,[[d*24-11,Y-6],[d*24+11,Y-6]],5,HAIR);else{oval(c,d*24,Y-6,14+4*wd,15+5*wd,'#FFFFFF');oval(c,d*24+lk[0]*6,Y-6+lk[1]*6,9,10.5,HAIR);dot(c,d*24+lk[0]*6+3,Y-10+lk[1]*6,3,'#FFFFFF');}const w=o.brow??1;ln(c,[[d*37,Y-30-(1-w)*3],[d*13,Y-34+(1-w)*8]],7,F2);}
  oval(c,0,Y+28,30,22,'#F3BBA6');for(const d of [-1,1])dot(c,d*6,Y+16,3,HAIR);const ch=o.chew?Math.abs(Math.sin(t*13)):0;if(op>.1)oval(c,0,Y+36,11+6*op,4+14*op,'#6A1524');else{c.strokeStyle='#6A1524';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-17,Y+32);c.quadraticCurveTo(0,Y+34+sm*14+ch*8,17,Y+32);c.stroke();}if(o.chew)for(const d of [-1,1])oval(c,d*36,Y+26,16+ch*5,16,PK);
  c.restore();for(const [d,H] of [[-1,o.L],[1,o.R]] as [number,V|undefined][])if(H)vaanarArm(c,[d*56,-30],H,d*-20,1);c.restore();}
/** his hairy arm, from a to the hand b; open palm up when palm is set */
export function vaanarArm(c:C2,a:V,b:V,bend:number,s:number,palm=false){const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,e:V=[mx-dy/d*bend,my+dx/d*bend],q=(u:number):V=>[(1-u)*(1-u)*a[0]+2*u*(1-u)*e[0]+u*u*b[0],(1-u)*(1-u)*a[1]+2*u*(1-u)*e[1]+u*u*b[1]];
  const n=Math.max(4,Math.round(d/(13*s)));for(let i=0;i<n;i++){const p=q(i/n),r=q(Math.min(1,i/n+.05)),x=r[0]-p[0],y=r[1]-p[1],l=Math.hypot(x,y)||1;for(const k of [-1,1])ln(c,[p,[p[0]-y/l*k*21*s+x/l*13*s,p[1]+x/l*k*21*s+y/l*13*s]],8*s,'#8C6843');}
  c.strokeStyle='#A98258';c.lineWidth=31*s;c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(e[0],e[1],b[0],b[1]);c.stroke();const g=Math.atan2(b[1]-e[1],b[0]-e[0]);c.save();c.translate(b[0],b[1]);c.rotate(g);c.scale(s,s);
  for(let i=0;i<4;i++){const f=palm?-.5+i*.33:-.34+i*.23;ln(c,[[10,-9+i*6],[10+Math.cos(f)*(palm?38:30),-9+i*6+Math.sin(f)*34]],11,'#D98F7C');}ln(c,[[4,10],[palm?14:20,palm?32:26]],11,'#D98F7C');oval(c,8,0,20,17,'#EBA38F');c.restore();}
/** bunch of bananas hanging from its stem at x,y */
export function kele(c:C2,x:number,y:number,s:number,rot=0,n=4){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);for(let i=0;i<n;i++){c.save();c.rotate((i-(n-1)/2)*.36);for(const [f,k] of [['#C98A12',1],['#FFD21F',.86],['#FFE874',.34]] as [string,number][]){c.fillStyle=f;c.beginPath();c.moveTo(-7*k,2);c.quadraticCurveTo(-40-6*k,62,-2,128+4*k);c.lineTo(8,122+4*k);c.quadraticCurveTo(-40+52*k,66,9*k,2);c.closePath();c.fill();}oval(c,3,127,7,6,'#6B4A1A');c.restore();}ln(c,[[0,-14],[0,6]],19,'#8A7A1E');ln(c,[[0,-18],[0,-10]],15,'#5A4A14');c.restore();}
/** the little palm squirrel. pal ink: an outline colour for painted worlds */
export type GilRang={fur:string,dark:string,light:string,dhari:string,ink?:string,lw?:number};
export const GIL:GilRang={fur:'#8F6F52',dark:'#5E4636',light:'#EAD9BD',dhari:'#FFF1D2'};
const gShape=(c:C2,g:GilRang,f:string,path:()=>void,lw=1)=>{c.beginPath();path();c.fillStyle=f;c.fill();if(g.ink){c.strokeStyle=g.ink;c.lineWidth=(g.lw??7)*lw;c.lineJoin='round';c.stroke();}};
/** seen from behind, filling the picture; she looks over her shoulder. Middle of the back at x,y, about 900 tall at s 1. dhari: how far each of the three stripes has grown 0..1; chamak 0..1 makes them shine */
export function gilPeeth(c:C2,x:number,y:number,s:number,o:{t:number,g?:GilRang,dhari?:number[],chamak?:number,look?:V,band?:number,tilt?:number,wet?:number,ret?:number}){const g=o.g??GIL,t=o.t,d3=o.dhari??[1,1,1],lk=o.look??[0,0],br=Math.sin(t*3.1)*5;c.save();c.translate(x,y);c.scale(s,s);
  const sw=Math.sin(t*2.3)*16;
  // feet, body
  for(const d of [-1,1])gShape(c,g,g.dark,()=>c.ellipse(d*182,458,66,26,d*.12,0,7));
  const body=()=>{c.moveTo(-118,-250);c.bezierCurveTo(-190,-150,-290+br,20,-282+br,230);c.bezierCurveTo(-276,420,-140,470,0,470);c.bezierCurveTo(140,470,276,420,282-br,230);c.bezierCurveTo(290-br,20,190,-150,118,-250);c.closePath();};gShape(c,g,g.fur,body);
  c.save();c.beginPath();body();c.clip();for(const d of [-1,1]){oval(c,d*285,200,70,300,g.dark);oval(c,d*300,-120,90,200,g.dark);}for(let i=0;i<150;i++){const X=-270+((i*73)%540),Y=-230+((i*131)%690),l=26+(i%5)*5;ln(c,[[X,Y],[X+X*.03,Y+l]],5,i%3?g.dark:g.light);}
  c.globalAlpha=.55;for(const k of [-.5,.5])strip(c,k,g.dark,54,1);c.globalAlpha=1;
  for(const k of [-1,0,1]){const p=d3[k+1];if(p<=0)continue;const ch=o.chamak??0;if(ch>0){c.save();c.shadowColor='#FFC531';c.shadowBlur=70*ch;strip(c,k,'#FFD86A',62,p);c.restore();}if(g.ink)strip(c,k,g.ink,66,p);strip(c,k,g.dhari,50,p);if(!g.ink)for(let i=0;i<14;i++){if(i/14>p)break;const q=pt(k,i/14);ln(c,[[q[0]-12+(i%3)*12,q[1]],[q[0]-12+(i%3)*12+k*3,q[1]+26]],4,'#E8CFA2');}}
  if(o.ret)for(let i=0;i<90*o.ret;i++)oval(c,-260+((i*97)%520),-220+((i*151)%660),7,6,i%3?'#FFC531':'#FFE88A');c.restore();
  // tail grows from the rump and sweeps up on her left, over the back: this is what says "from behind"
  const tp=()=>{c.moveTo(30,452);c.bezierCurveTo(-120,560,-440,540,-500,230);c.bezierCurveTo(-540,20,-500+sw,-190,-400+sw,-236);c.bezierCurveTo(-300+sw,-262,-262,-150,-300,-10);c.bezierCurveTo(-340,170,-290,360,-170,372);c.bezierCurveTo(-90,380,-20,380,30,452);c.closePath();};gShape(c,g,g.dark,tp);c.save();c.beginPath();tp();c.clip();for(let i=0;i<70;i++){const u=i/70,a=u<.4?u/.4:1,b=u<.4?0:(u-.4)/.6,X=lerp(0,-390,a)+Math.sin(b*3.14)*-26+(i%3-1)*44*(u<.4?.3:1),Y=(u<.4?430+Math.sin(a*3.14)*24:lerp(430,-190,b))+(u<.4?(i%3-1)*36:0);ln(c,[[X,Y],u<.4?[X-44,Y+(i%3)*8-8]:[X-14+(i%3)*12,Y-46]],9,i%2?g.fur:g.light);}c.restore();
  // head from the side, turned over her right shoulder, one eye on us
  c.save();c.translate(10,-300);c.rotate(o.tilt??.08);const hx=lk[0]*12,hy=lk[1]*10;
  for(const [X,Y,r] of [[-86,-128,-.35],[34,-158,.2]])gShape(c,g,g.dark,()=>c.ellipse(X,Y,40,50,r,0,7));
  const hp=()=>{c.moveTo(-158,20);c.bezierCurveTo(-178,-110,-90,-176,10,-168);c.bezierCurveTo(90,-160,132,-104,168,-44);c.bezierCurveTo(196,-14,232,0,226,34);c.bezierCurveTo(218,72,170,84,120,96);c.bezierCurveTo(60,126,-140,130,-158,20);c.closePath();};gShape(c,g,g.fur,hp);c.save();c.beginPath();hp();c.clip();for(let i=0;i<46;i++){const X=-150+((i*61)%280),Y=-160+((i*37)%190);ln(c,[[X,Y],[X-14,Y+16]],5,i%3?g.dark:g.light);}oval(c,130,78,130,46,g.light,-.18);c.restore();
  {const ex=74+hx,ey=-40+hy,b=Math.max(o.band??0,((t+.4)%3.4)<.12?1:0);if(b>.6){c.strokeStyle='#2B1620';c.lineWidth=11;c.lineCap='round';c.beginPath();c.arc(ex,ey-8,32,.35,Math.PI-.35);c.stroke();}else{oval(c,ex,ey,55,56,g.light);oval(c,ex,ey,42,45*(1-b),'#1E1016');oval(c,ex+13,ey-16,14,15,'#FFFFFF');oval(c,ex-12,ey+17,7,7,'rgba(255,255,255,.75)');}c.globalAlpha=.32;oval(c,92+hx,40+hy,30,18,COL.coral);c.globalAlpha=1;}
  oval(c,220,14,22,18,'#5A2C2A');c.strokeStyle='#5A2C2A';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(212,46);c.quadraticCurveTo(180,66,146,50);c.stroke();for(const q of [-1,0,1])ln(c,[[168,30+q*9],[266,54+q*32]],3.5,g.ink??'#F6EAD2');
  c.restore();if(o.wet)for(let i=0;i<16;i++){const u=(t*.5+i*.137)%1,X=-230+((i*83)%460);c.globalAlpha=.85*o.wet;oval(c,X,-200+u*600,7,12,'#E2F5FF');oval(c,X-2,-204+u*600,2.5,4,'#FFFFFF');}c.globalAlpha=1;c.restore();}
/** point u (0 neck .. 1 rump) of stripe k (-1,0,1) in the units of gilPeeth */
export const pt=(k:number,u:number):V=>{const a=1-u;return [a*a*k*52+2*a*u*k*178+u*u*k*92,lerp(-196,418,u)];};
function strip(c:C2,k:number,f:string,w:number,p:number){const n=22,L:V[]=[],R:V[]=[];for(let i=0;i<=n;i++){const u=i/n*p,q=pt(k,u),h=w/2*Math.pow(Math.sin(Math.PI*Math.min(1,.12+u*.8)),.5);L.push([q[0]-h,q[1]]);R.push([q[0]+h,q[1]]);}c.fillStyle=f;c.beginPath();[...L,...R.reverse()].forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill();}
/** the whole squirrel, small, seen from the side; feet at x,y, about 200 long. pose run (phase in radians) | sit (upright, hands on her chest) | roll (phase turns her). dhari: has stripes. ret 0..1: covered in gold sand */
export function gilahri(c:C2,x:number,y:number,s:number,o:{t:number,pose?:'run'|'sit'|'roll',phase?:number,face?:number,g?:GilRang,dhari?:boolean,ret?:number,look?:V,rot?:number}){const g=o.g??GIL,t=o.t,p=o.pose??'sit',k=o.phase??t*16,lk=o.look??[0,0];c.save();c.translate(x,y);c.scale(s*(o.face??1),s);c.rotate(o.rot??0);
  const L=(q:number[][],w:number,f:string)=>{if(g.ink)ln(c,q,w+(g.lw??7)*1.6,g.ink);ln(c,q,w,f);};
  const head=(X:number,Y:number)=>{gShape(c,g,g.dark,()=>c.ellipse(X-16,Y-34,11,16,-.3,0,7));gShape(c,g,g.fur,()=>{c.moveTo(X-40,Y);c.bezierCurveTo(X-38,Y-46,X+18,Y-46,X+36,Y-10);c.bezierCurveTo(X+56,Y+2,X+52,Y+18,X+34,Y+20);c.bezierCurveTo(X,Y+36,X-38,Y+30,X-40,Y);});oval(c,X+18,Y+14,24,11,g.light);oval(c,X+48,Y+6,7,6,'#5A2C2A');oval(c,X+10,Y-9,15,16,g.light);oval(c,X+11+lk[0]*3,Y-9+lk[1]*3,11,12,'#1E1016');oval(c,X+15+lk[0]*3,Y-14+lk[1]*3,4,4,'#FFFFFF');};
  const tail=(a:V,b:V,e:V,w:number)=>{const q=(n:number)=>Array.from({length:n+1},(_,i)=>{const u=i/n,z=1-u;return [z*z*a[0]+2*z*u*b[0]+u*u*e[0],z*z*a[1]+2*z*u*b[1]+u*u*e[1]];});const Q=q(14);if(g.ink)Q.forEach((r,i)=>oval(c,r[0],r[1],w*(.5+.5*Math.sin(i/14*2.8))+(g.lw??7)*.8,w*(.5+.5*Math.sin(i/14*2.8))+(g.lw??7)*.8,g.ink!));Q.forEach((r,i)=>oval(c,r[0],r[1],w*(.5+.5*Math.sin(i/14*2.8)),w*(.5+.5*Math.sin(i/14*2.8)),g.dark));ln(c,Q,w*.6,g.fur);for(let i=2;i<14;i+=2)ln(c,[[Q[i][0]-w*.5,Q[i][1]-5],[Q[i][0]+w*.5,Q[i][1]+5]],4,g.light);};
  const grains=(X:number,Y:number,a:number,b:number)=>{for(let i=0;i<34*(o.ret??0);i++){const r=Math.sqrt(((i*37)%34)/34),q=i*2.4;oval(c,X+Math.cos(q)*r*a,Y+Math.sin(q)*r*b,5,4.5,i%3?'#FFC531':'#FFE88A');}};
  if(p==='run'){const h=Math.abs(Math.sin(k*.5))*16;c.translate(0,-h);const wv=Math.sin(k*.5)*16;tail([-62,-44],[-120,-70+wv],[-176,-46-wv],23);for(const [X,f] of [[-46,0],[44,1.2]] as V[]){const a=Math.sin(k*.5+f)*34;L([[X,-34],[X+a,-2+h*.5]],14,g.dark);L([[X+10,-34],[X+10+a*.8+8,h*.5]],14,g.fur);}gShape(c,g,g.fur,()=>c.ellipse(0,-50,76,36,-.06,0,7));oval(c,4,-30,56,13,g.light);if(o.dhari)for(const q of [-1,0,1])ln(c,[[-58,-58+q*11],[0,-66+q*13],[50,-60+q*10]],6,g.dhari);grains(0,-52,68,30);head(78,-78);}
  else if(p==='roll'){c.translate(0,-62);c.rotate(k);gShape(c,g,g.fur,()=>c.ellipse(0,0,66,60,0,0,7));if(g.ink){c.strokeStyle=g.ink;c.lineWidth=40;c.beginPath();c.arc(0,0,52,1,4.4);c.stroke();}c.strokeStyle=g.dark;c.lineWidth=28;c.lineCap='round';c.beginPath();c.arc(0,0,52,1,4.4);c.stroke();c.save();c.scale(.82,.82);head(18,-34);c.restore();for(const X of [-10,18])L([[X,20],[X+18,44]],13,g.light);grains(0,0,64,60);}
  else{const b=Math.sin(t*3)*2;tail([-34,-22],[-132,-30],[-92+Math.sin(t*2.4)*8,-176],27);gShape(c,g,g.fur,()=>{c.moveTo(-42,-6);c.bezierCurveTo(-76,-70,-40,-134,4,-136+b);c.bezierCurveTo(44,-130,54,-60,44,-6);c.closePath();});oval(c,22,-62,24,48,g.light);if(o.dhari)for(const q of [0,1,2])ln(c,[[-8-q*13,-120+q*10],[-24-q*13,-70],[-16-q*11,-18]],6,g.dhari);L([[-10,-6],[40,-4]],18,g.dark);grains(-4,-66,44,58);L([[6,-92],[34,-78],[44,-92]],13,g.fur);head(14,-152+b);}
  c.restore();}
/** small brass bowl, foot at x,y; tip in radians; pani 0..1 water inside */
export function katori(c:C2,x:number,y:number,s:number,tip=0,pani=0){c.save();c.translate(x,y);c.rotate(tip);c.scale(s,s);c.fillStyle='#D9962A';c.beginPath();c.moveTo(-58,-52);c.quadraticCurveTo(-52,0,-20,0);c.lineTo(20,0);c.quadraticCurveTo(52,0,58,-52);c.fill();oval(c,0,-52,60,13,'#F6CE62');oval(c,0,-51,50,9,'#8A5A14');if(pani)oval(c,0,-51+2*(1-pani),46*pani,7,'#BFE9FA');c.strokeStyle='#FFE9A6';c.lineWidth=5;c.beginPath();c.moveTo(-38,-34);c.quadraticCurveTo(-32,-14,-20,-9);c.stroke();c.restore();}
/** sleeping Zs */
export function zzz(c:C2,x:number,y:number,s:number,t:number,col='#FFFFFF'){c.save();c.fillStyle=col;for(let i=0;i<3;i++){const u=(t*.45+i/3)%1;c.globalAlpha=Math.sin(u*Math.PI)*.9;c.font=`${(34+u*46)*s}px Anton`;c.fillText('Z',x+Math.sin(u*5+i)*18*s+u*60*s,y-u*150*s);}c.restore();}
export {lerp,cl};
