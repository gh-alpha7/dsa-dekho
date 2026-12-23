// The story world of this episode: everything is sewn from pieces of cloth, inside Dadi's quilt.
import {cl,lerp,rnd,back} from '../kit';
import {mc,ln} from './people';
type C2=CanvasRenderingContext2D;export type V=[number,number];
export const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fill();};
const THREAD='#FFF3DC',INK='#2B1620';
type Pat='dots'|'stripes'|'checks'|'buti'|'none';
/** one piece of cloth: path, colour, print, seam sewn a little inside the edge around (ox,oy) */
export function piece(c:C2,path:()=>void,f:string,pat:Pat,ink:string,ox=0,oy=0,o:{k?:number,stitch?:string,w?:number,flat?:boolean,box?:number[]}={}){
  c.save();if(!o.flat){c.shadowColor='rgba(30,8,30,.45)';c.shadowBlur=14;c.shadowOffsetY=9;}c.fillStyle=f;c.beginPath();path();c.fill();c.shadowColor='transparent';
  c.save();c.clip();const [x0,y0,x1,y1]=o.box??[-600,-1000,600,1000];
  if(pat==='dots'){c.fillStyle=ink;for(let y=y0,j=0;y<y1;y+=44,j++)for(let x=x0+(j%2)*25;x<x1;x+=50){c.beginPath();c.arc(x,y,6,0,7);c.fill();}}
  if(pat==='stripes'||pat==='checks'){c.strokeStyle=ink;c.lineWidth=9;c.beginPath();for(let x=x0;x<x1;x+=38){c.moveTo(x,y0);c.lineTo(x,y1);}if(pat==='checks')for(let y=y0;y<y1;y+=38){c.moveTo(x0,y);c.lineTo(x1,y);}c.stroke();}
  if(pat==='buti')for(let y=y0,j=0;y<y1;y+=74,j++)for(let x=x0+(j%2)*42;x<x1;x+=84){c.fillStyle=ink;for(let q=0;q<5;q++){c.beginPath();c.arc(x+Math.cos(q*1.257)*10,y+Math.sin(q*1.257)*10,7,0,7);c.fill();}c.fillStyle=f;c.beginPath();c.arc(x,y,5,0,7);c.fill();}
  c.restore();
  const k=o.k??.94;c.translate(ox,oy);c.scale(k,k);c.translate(-ox,-oy);c.strokeStyle=o.stitch??THREAD;c.lineWidth=o.w??5;c.lineCap='round';c.setLineDash([17,13]);c.beginPath();path();c.stroke();c.restore();
}
let weaveC:HTMLCanvasElement|null=null;
/** threads of the cloth over the whole picture */
export function weave(c:C2){if(!weaveC){weaveC=document.createElement('canvas');weaveC.width=weaveC.height=12;const w=weaveC.getContext('2d')!;w.fillStyle='rgba(255,255,255,.10)';w.fillRect(0,0,12,2);w.fillRect(0,6,12,2);w.fillStyle='rgba(30,0,30,.10)';w.fillRect(0,0,2,12);w.fillRect(6,0,2,12);}
  c.save();c.fillStyle=c.createPattern(weaveC,'repeat')!;c.fillRect(-560,-980,1120,1960);c.restore();}
/** patchwork sky. cols: palette, off: how far it has run down (flight), n rows fill the screen */
export function patchSky(c:C2,cols:string[],off=0,warm=0,top=false){const W=['#F0907A','#F7AE70','#E87C9A','#FFC480','#DE74A0'];const S=270,o=((off%S)+S)%S,base=Math.floor(off/S);const pats:Pat[]=['dots','none','checks','none','buti','stripes'];
  for(let j=-1;j<8;j++)for(let i=-1;i<5;i++){const J=j-base,h=Math.floor(rnd(i+J*7,3)*cols.length),x=-540+i*S,y=-960+j*S+o;const f=mc(cols[h],W[h%5],top?warm*cl(1-(y+960)/900):warm);c.fillStyle=f;c.fillRect(x,y,S+1,S+1);
    const p=pats[Math.floor(rnd(i+J*7,5)*6)];c.save();c.globalAlpha=.32;c.beginPath();c.rect(x,y,S,S);c.clip();const k=mc(f,'#FFFFFF',.45);
    if(p==='dots')for(let q=0;q<25;q++)oval(c,x+27+(q%5)*54,y+27+Math.floor(q/5)*54,8,8,k);
    if(p==='checks'||p==='stripes')for(let q=0;q<6;q++){ln(c,[[x+q*54,y],[x+q*54,y+S]],9,k);if(p==='checks')ln(c,[[x,y+q*54],[x+S,y+q*54]],9,k);}
    if(p==='buti')for(let q=0;q<9;q++)for(let z=0;z<5;z++)oval(c,x+50+(q%3)*85+Math.cos(z*1.257)*14,y+50+Math.floor(q/3)*85+Math.sin(z*1.257)*14,9,9,k);
    c.restore();c.save();c.strokeStyle='rgba(255,243,220,.7)';c.lineWidth=5;c.lineCap='round';c.setLineDash([16,14]);c.strokeRect(x+12,y+12,S-24,S-24);c.restore();}
}
const blob=(c:C2,x:number,y:number,r:number,n:number,amp:number,sq=1)=>{for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,R=r*(1+amp*Math.sin(a*n));const X=x+Math.cos(a)*R,Y=y+Math.sin(a)*R*sq;i?c.lineTo(X,Y):c.moveTo(X,Y);}c.closePath();};
export function cloud(c:C2,x:number,y:number,s:number,f='#FFFFFF',ink='#D5E6F7'){c.save();c.translate(x,y);c.scale(s,s);piece(c,()=>{c.moveTo(-150,40);c.arc(-105,0,58,2.4,4.9);c.arc(-20,-42,72,3.4,5.9);c.arc(90,-8,62,4.5,1.2);c.lineTo(-150,48);c.closePath();},f,'dots',ink,0,0,{k:.88,stitch:'#8FB3DA',box:[-190,-130,190,90]});c.restore();}
export function tree(c:C2,x:number,y:number,s:number,t:number,k:number){c.save();c.translate(x,y);c.scale(s,s);piece(c,()=>{c.moveTo(-24,0);c.lineTo(-14,-190);c.lineTo(14,-190);c.lineTo(24,0);c.closePath();},'#8A4F30','stripes','#74401F',0,-95,{k:.8,w:4,box:[-30,-200,30,10]});
  c.translate(0,-190);c.rotate(Math.sin(t*1.3+k)*.03);piece(c,()=>blob(c,0,-80,130,7,.07),['#2F8F6B','#57A84E','#1F7A70'][k%3],(['buti','dots','checks'] as Pat[])[k%3],['#58B58E','#8CCB6A','#3F9C90'][k%3],0,-80,{k:.86,box:[-150,-230,150,70]});
  for(let i=0;i<4;i++){const X=[-60,30,64,-10][i],Y=[-70,-130,-40,-20][i];oval(c,X,Y,16,16,'#FFC94A');for(const q of [-5,5])oval(c,X+q,Y,3,3,'#8A4F30');}c.restore();}
export function hill(c:C2,y:number,h:number,ph:number,f:string,pat:Pat,ink:string){piece(c,()=>{c.moveTo(-640,1050);for(let i=0;i<=26;i++){const X=-640+i*50;c.lineTo(X,y-Math.sin(i*.24+ph)*h);}c.lineTo(660,1050);c.closePath();},f,pat,ink,0,y+30,{k:1,stitch:'rgba(0,0,0,0)',box:[-600,y-h-20,600,1000]});
  c.save();c.strokeStyle=THREAD;c.lineWidth=6;c.lineCap='round';c.setLineDash([20,15]);c.beginPath();for(let i=0;i<=26;i++)c.lineTo(-640+i*50,y+20-Math.sin(i*.24+ph)*h);c.stroke();c.restore();}
/** the sun. pt 0 pointed flames .. 1 soft round petals; face 0..1 eyes open; smile 0..1; look */
export function sun(c:C2,x:number,y:number,r:number,t:number,o:{pt?:number,face?:number,smile?:number,look?:V,spin?:number,len?:number,order?:boolean}={}){
  const pt=o.pt??0,n=16,L=(o.len??.42)*r;c.save();c.translate(x,y);
  const g=c.createRadialGradient(0,0,r*.6,0,0,r*2.3);g.addColorStop(0,`rgba(255,190,80,${.55-.1*pt})`);g.addColorStop(1,'rgba(255,170,70,0)');c.fillStyle=g;c.fillRect(-r*2.4,-r*2.4,r*4.8,r*4.8);
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+(o.spin??t*.12),q=o.order?cl(pt*2.2-(i/n)*1.2):pt,e=q*q*(3-2*q),fl=(1-e)*Math.sin(t*9+i*2)*.12;c.save();c.rotate(a);c.translate(0,-r*.95);const w=r*lerp(.17,.215,e),h=L*lerp(1.1+fl+(i%2?.25:0),.62,e);
    piece(c,()=>{c.moveTo(-w,r*.08);c.bezierCurveTo(-w*lerp(.8,1.35,e),-h*lerp(.35,.55,e),-w*lerp(.1,.95,e),-h*lerp(.75,1.08,e),0,-h*lerp(1.15,1.08,e));c.bezierCurveTo(w*lerp(.1,.95,e),-h*lerp(.75,1.08,e),w*lerp(.8,1.35,e),-h*lerp(.35,.55,e),w,r*.08);c.closePath();},mc(i%2?'#FF7A1F':'#F2451F',i%2?'#FFC94A':'#FF9FA8',e),'none','',0,-h*.4,{k:.72,w:Math.max(2.5,r*.016)});c.restore();}
  piece(c,()=>c.arc(0,0,r,0,7),mc('#D9261C','#F0553A',pt),'none','',0,0,{k:.9,w:Math.max(3,r*.022)});
  c.save();c.globalAlpha=.5;for(let i=0;i<22;i++){const a=i*2.4,R=Math.sqrt(i/22)*r*.8;for(let q=0;q<5;q++)oval(c,Math.cos(a)*R+Math.cos(q*1.257)*r*.032,Math.sin(a)*R+Math.sin(q*1.257)*r*.032,r*.022,r*.022,'#FF8A4A');}c.restore();
  const F=o.face??-1;if(F>=0){const lk=o.look??[0,0],sm=o.smile??0;
    for(const d of [-1,1]){const X=d*r*.34,Y=-r*.08;c.save();c.translate(X,Y);oval(c,0,0,r*.17,r*.17*Math.max(.02,F)*.82,'#FFF7EA');if(F>.15){c.save();c.beginPath();c.ellipse(0,0,r*.17,r*.17*F*.82,0,0,7);c.clip();oval(c,lk[0]*r*.05,lk[1]*r*.05,r*.095,r*.1,'#5A2416');oval(c,lk[0]*r*.05+r*.03,lk[1]*r*.05-r*.035,r*.028,r*.028,'#FFFFFF');c.restore();}
      c.strokeStyle=INK;c.lineWidth=r*.026;c.lineCap='round';c.beginPath();if(F>.15)c.ellipse(0,0,r*.18,r*.17*F*.86,0,Math.PI*1.03,Math.PI*1.97);else c.arc(0,-r*.06,r*.16,.35,Math.PI-.35);c.stroke();c.lineWidth=r*.03;c.beginPath();c.moveTo(-d*r*.17,-r*(.235+.03*sm));c.quadraticCurveTo(0,-r*(.31+.02*sm),d*r*.18,-r*.22);c.stroke();c.restore();
      c.save();c.globalAlpha=.25+.45*sm;oval(c,d*r*.5,r*.2,r*.12,r*.085,'#FFB08A');c.restore();}
    c.strokeStyle=INK;c.lineWidth=r*.028;c.lineCap='round';c.beginPath();c.moveTo(-r*.05,r*.2);c.quadraticCurveTo(0,r*.24,r*.05,r*.2);c.stroke();c.beginPath();const W=r*lerp(.13,.27,sm);c.moveTo(-W,r*.4);c.quadraticCurveTo(0,r*(.4+.21*sm),W,r*.4);c.stroke();
    c.fillStyle='#FFD21F';c.beginPath();c.moveTo(0,-r*.52);c.quadraticCurveTo(r*.05,-r*.4,0,-r*.33);c.quadraticCurveTo(-r*.05,-r*.4,0,-r*.52);c.fill();}
  c.restore();}
export type Han={t:number,L:V,R:V,look?:V,open?:number,shut?:number,pose?:'sit'|'fly'|'crouch',back?:boolean,smile?:number,rot?:number,tilt?:number,mirror?:number,squash?:number};
/** little Hanuman as a cloth child: about 290 tall, ground at x,y (sit) */
export function hanu(c:C2,x:number,y:number,s:number,o:Han){const t=o.t,F='#D98B3E',F2='#B56A28',P='#FBDDB2',lk=o.look??[0,0],ps=o.pose??'sit',br=Math.sin(t*2.8)*2;
  c.save();c.translate(x,y);c.rotate(o.rot??0);const q=o.squash??1;c.scale(s*(2-q),s*q);
  // tail
  const tw=Math.sin(t*2.4)*18;const tail=()=>{c.moveTo(34,-40);if(ps==='fly')c.bezierCurveTo(70,40+tw,-20+tw,110,40+tw,190);else c.bezierCurveTo(150,-20,170+tw,-120,112+tw,-196);};c.lineCap='round';for(const [w,f] of [[24,F2],[17,F]] as [number,string][]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();tail();c.stroke();}c.save();c.strokeStyle=THREAD;c.lineWidth=3;c.setLineDash([9,9]);c.beginPath();tail();c.stroke();c.restore();
  if(ps==='fly')oval(c,40+tw,196,17,26,F2);else oval(c,110+tw,-206,17,26,F2,-.3);
  // legs
  if(ps==='fly')for(const d of [-1,1]){const k=Math.sin(t*10+d)*7;ln(c,[[d*22,-48],[d*30+k,18],[d*22+k*1.6,66]],30,d<0?F2:F);oval(c,d*22+k*1.6,76,17,22,P);}
  else for(const d of [-1,1]){ln(c,[[d*24,-38],[d*66,-26]],34,F);ln(c,[[d*66,-26],[d*40,-6]],30,F);oval(c,d*34,-4,26,15,P);}
  // body, langot
  piece(c,()=>c.ellipse(0,-84+br,56,64,0,0,7),F,'none','',0,-84,{k:.86,w:3});if(!o.back)oval(c,0,-80+br,35,42,P);piece(c,()=>{c.moveTo(-52,-60);c.quadraticCurveTo(0,-44,52,-60);c.quadraticCurveTo(44,-22,0,-14);c.quadraticCurveTo(-44,-22,-52,-60);c.closePath();},'#D6202B','none','',0,-42,{k:.78,w:3,flat:true});ln(c,[[-52,-60],[0,-49],[52,-60]],8,'#FFC94A');
  // head
  c.save();c.translate(0,-140);c.rotate(o.tilt??0);c.translate(0,140);const hy=-206+br;
  for(const d of [-1,1]){oval(c,d*78,hy+4,24,27,F);oval(c,d*79,hy+5,14,17,P);c.strokeStyle='#FFC94A';c.lineWidth=5;c.beginPath();c.arc(d*83,hy+38,10,0,7);c.stroke();}
  piece(c,()=>c.ellipse(0,hy,80,74,0,0,7),F,'none','',0,hy,{k:.9,w:3.2});
  c.fillStyle=F2;c.beginPath();c.moveTo(-30,hy-70);c.quadraticCurveTo(-18,hy-104,4,hy-94+Math.sin(t*3)*3);c.quadraticCurveTo(24,hy-108,32,hy-68);c.quadraticCurveTo(0,hy-58,-30,hy-70);c.fill();
  if(!o.back){oval(c,-28,hy+4,33,33,P);oval(c,28,hy+4,33,33,P);oval(c,0,hy+32,46,33,P);
    const bl=(o.shut??0)>.5||((t+.4)%3.1)<.12;
    for(const d of [-1,1]){const ex=d*28+lk[0]*6,ey=hy+2+lk[1]*6;if(bl){c.strokeStyle=INK;c.lineWidth=5.5;c.lineCap='round';c.beginPath();c.arc(d*28,hy-2,14,.3,Math.PI-.3);c.stroke();}else{oval(c,ex,ey,17,19,INK);const m=o.mirror??0;if(m>0){for(let i=0;i<8;i++){const a=i*.785+t*.6;ln(c,[[ex+Math.cos(a)*9*m,ey+Math.sin(a)*9*m],[ex+Math.cos(a)*13*m,ey+Math.sin(a)*13*m]],3,'#FF9A2A');}oval(c,ex,ey,8.5*m,8.5*m,'#F2452A');}oval(c,ex+6,ey-8,5,5,'#FFFFFF');}
      ln(c,[[d*44,hy-30],[d*18,hy-34]],6,F2);c.globalAlpha=.4;oval(c,d*52,hy+26,13,9,'#F2654A');c.globalAlpha=1;}
    oval(c,0,hy+20,8,5.5,'#8A4A24');const op=o.open??0;if(op>.1){oval(c,0,hy+42,10+9*op,4+14*op,'#7A1524');oval(c,0,hy+46+7*op,7+5*op,3+6*op,'#F2705A');}else{c.strokeStyle='#7A3A1E';c.lineWidth=5;c.lineCap='round';c.beginPath();const S=o.smile??1;c.moveTo(-17,hy+38);c.quadraticCurveTo(0,hy+38+14*S,17,hy+38);c.stroke();}
    c.fillStyle='#D6202B';c.beginPath();c.ellipse(0,hy-34,5,12,0,0,7);c.fill();}
  c.restore();
  for(const [d,H] of [[-1,o.L],[1,o.R]] as [number,V][]){const a:V=[d*44,-122+br];const mx=(a[0]+H[0])/2+d*16,my=(a[1]+H[1])/2+8;c.strokeStyle=F2;c.lineWidth=29;c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(mx,my,H[0],H[1]);c.stroke();c.strokeStyle=F;c.lineWidth=23;c.stroke();oval(c,H[0],H[1],17,17,P);const bx=lerp(a[0],mx,.75),by=lerp(a[1],my,.75);oval(c,bx,by,14,6,'#FFC94A',Math.atan2(H[1]-a[1],H[0]-a[0])+1.57);}
  c.restore();}
/** his mother seen from behind, walking away with a basket */
export function maa(c:C2,x:number,y:number,s:number,t:number){const w=Math.sin(t*6),b=-Math.abs(w)*6;c.save();c.translate(x,y+b);c.scale(s,s);for(const d of [-1,1])oval(c,d*20,-4-(d*w>0?8:0),17,9,'#C6875A');
  piece(c,()=>{c.moveTo(-38,-190);c.quadraticCurveTo(-50,-90,-72+w*5,-8);c.quadraticCurveTo(0,8,72+w*5,-8);c.quadraticCurveTo(50,-90,38,-190);c.closePath();},'#D6336C','buti','#FFB3C8',0,-95,{k:.86,w:3.5,box:[-80,-200,80,10]});
  ln(c,[[40,-170],[66,-100+w*4]],20,'#C6875A');piece(c,()=>{c.moveTo(-42,-196);c.quadraticCurveTo(0,-212,42,-196);c.lineTo(58,-60);c.quadraticCurveTo(30,-50,10,-64);c.quadraticCurveTo(-20,-140,-42,-196);c.closePath();},'#FFB31F','none','',10,-130,{k:.8,w:3.5,flat:true});
  oval(c,0,-238,42,44,INK);oval(c,0,-226,25,22,'#4A2A34');for(let i=0;i<8;i++)oval(c,Math.cos(i*.785)*27,-226+Math.sin(i*.785)*24,7,7,'#FFF7EA');
  ln(c,[[-40,-172],[-66,-240],[-44,-300]],19,'#C6875A');piece(c,()=>{c.moveTo(-66,-330);c.lineTo(66,-330);c.quadraticCurveTo(54,-276,0,-274);c.quadraticCurveTo(-54,-276,-66,-330);c.closePath();},'#C98F45','checks','#A8702E',0,-305,{k:.8,w:3,box:[-70,-335,70,-270]});c.restore();}
/** Pawandev: a calm large figure of blue and white ribbon, face at x,y, looking to the upper right and blowing */
export function pawan(c:C2,x:number,y:number,s:number,t:number,blow:number){c.save();c.translate(x,y);c.scale(s,s);
  const R=[['#8FC7F0',64],['#FFFFFF',26],['#5FA3DE',52],['#D8EEFC',34]] as [string,number][];
  R.forEach(([f,w],i)=>{const n=24;const P:number[][]=[];for(let k=0;k<=n;k++){const u=k/n;P.push([-30-u*330+Math.sin(u*5+t*2.4+i*1.3)*46*u-i*26*u,70+u*u*520+Math.sin(u*7-t*3+i)*30+i*24*u]);}c.save();c.shadowColor='rgba(20,20,70,.35)';c.shadowBlur=12;c.shadowOffsetY=8;ln(c,P,w,f);c.restore();c.save();c.strokeStyle='#3F78B8';c.lineWidth=4;c.setLineDash([14,12]);c.beginPath();P.forEach((q,k)=>k?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.restore();});
  // hair of ribbon streams back
  for(let i=0;i<7;i++){const P:number[][]=[];for(let k=0;k<=12;k++){const u=k/12;P.push([-20-u*230,-104+i*27+Math.sin(u*5+t*4+i)*22*u-u*40*(3-i)*.3]);}ln(c,P,24-i,i%2?'#FFFFFF':'#A9D4F5');}
  // shoulders
  piece(c,()=>{c.moveTo(-190,250);c.quadraticCurveTo(-170,120,-10,112);c.quadraticCurveTo(130,120,160,250);c.quadraticCurveTo(0,330,-190,250);c.closePath();},'#5FA3DE','buti','#8FC7F0',-10,190,{k:.88,box:[-200,100,200,340]});
  piece(c,()=>c.ellipse(0,0,116,122,0,0,7),'#CFE8FA','none','',0,0,{k:.9,stitch:'#7FB2DE',w:4});
  piece(c,()=>{c.moveTo(-104,-62);c.lineTo(-92,-136);c.lineTo(-46,-104);c.lineTo(0,-168);c.lineTo(46,-104);c.lineTo(92,-136);c.lineTo(104,-62);c.quadraticCurveTo(0,-96,-104,-62);c.closePath();},'#FFC94A','none','',0,-98,{k:.82,w:4,stitch:'#B8741A'});oval(c,0,-116,13,17,'#D6336C');
  for(const d of [-1,1]){const X=d*40+16,Y=-10;c.strokeStyle=INK;c.lineWidth=6;c.lineCap='round';oval(c,X,Y,17,15,'#FFFFFF');oval(c,X+5,Y-4,9,11,'#2A4A7A');oval(c,X+8,Y-8,3.5,3.5,'#FFFFFF');c.beginPath();c.ellipse(X,Y,19,16,0,Math.PI*1.05,Math.PI*1.95);c.stroke();c.lineWidth=8;c.strokeStyle='#5B87B8';c.beginPath();c.moveTo(X-22,Y-32+(d<0?4:0));c.quadraticCurveTo(X,Y-52,X+22,Y-32+(d>0?4:0));c.stroke();c.globalAlpha=.5;oval(c,d*66+10,36,22,16,'#F4B0B8');c.globalAlpha=1;}
  c.strokeStyle='#5B87B8';c.lineWidth=5;c.beginPath();c.moveTo(8,20);c.quadraticCurveTo(20,30,30,20);c.stroke();if(blow>.3)oval(c,28,56,13,14*blow,'#5A3A5A');else{c.strokeStyle='#3F5F8A';c.lineWidth=7;c.beginPath();c.moveTo(-14,48);c.quadraticCurveTo(20,76,52,48);c.stroke();}
  // one hand held behind the child
  c.strokeStyle='#CFE8FA';c.lineWidth=50;c.lineCap='round';c.beginPath();c.moveTo(130,214);c.quadraticCurveTo(230,230,276,130+Math.sin(t*2)*8);c.stroke();c.save();c.strokeStyle='#7FB2DE';c.lineWidth=4;c.setLineDash([12,11]);c.stroke();c.restore();oval(c,282,118+Math.sin(t*2)*8,36,30,'#CFE8FA',-.6);for(let i=0;i<4;i++)ln(c,[[272+i*17,104+i*7+Math.sin(t*2)*8],[282+i*20,66+i*12+Math.sin(t*2)*8]],15,'#CFE8FA');oval(c,196,232,14,30,'#FFC94A',-.3);
  c.restore();}
export function snow(c:C2,x:number,y:number,r:number,a:number){c.save();c.translate(x,y);c.rotate(a);for(let i=0;i<3;i++){c.rotate(1.047);ln(c,[[-r,0],[r,0]],r*.2,'#FFFFFF');for(const d of [-1,1]){ln(c,[[d*r*.6,0],[d*r*.85,r*.28]],r*.14,'#FFFFFF');ln(c,[[d*r*.6,0],[d*r*.85,-r*.28]],r*.14,'#FFFFFF');}}oval(c,0,0,r*.18,r*.18,'#8FC7F0');c.restore();}
export function bird(c:C2,x:number,y:number,s:number,t:number,f:string){const w=Math.sin(t*12)*.6;c.save();c.translate(x,y);c.scale(s,s);for(const d of [-1,1]){c.save();c.rotate(d*w);piece(c,()=>{c.moveTo(0,0);c.quadraticCurveTo(d*50,-46,d*96,-14);c.quadraticCurveTo(d*50,0,0,16);c.closePath();},f,'none','',d*48,-10,{k:.7,w:3});c.restore();}oval(c,0,4,17,28,f);oval(c,0,-24,14,14,f);c.fillStyle='#FFC94A';c.beginPath();c.moveTo(-6,-34);c.lineTo(6,-34);c.lineTo(0,-50);c.fill();c.restore();}
/** a round red fruit: what he sees. k grows the stalk and the leaf */
export function fruit(c:C2,x:number,y:number,r:number,k:number,t:number){c.save();c.translate(x,y);piece(c,()=>{c.moveTo(0,-r*.86);c.bezierCurveTo(r*.7,-r*1.15,r*1.2,-r*.2,r*.86,r*.5);c.bezierCurveTo(r*.6,r*1.05,r*.2,r*1.02,0,r*.9);c.bezierCurveTo(-r*.2,r*1.02,-r*.6,r*1.05,-r*.86,r*.5);c.bezierCurveTo(-r*1.2,-r*.2,-r*.7,-r*1.15,0,-r*.86);c.closePath();},'#E8362A','none','',0,0,{k:.88});c.globalAlpha=.7;oval(c,-r*.42,-r*.35,r*.13,r*.26,'#FFC0A0',.5);c.globalAlpha=1;
  if(k>0){const q=back(k);ln(c,[[0,-r*.8],[r*.1*q,-r*(.8+.45*q)]],r*.12,'#7A4526');c.translate(r*.06,-r*1.02);c.rotate(-.35+Math.sin(t*3)*.08);c.scale(q,q);piece(c,()=>{c.moveTo(0,0);c.quadraticCurveTo(r*.45,-r*.5,r*1.0,-r*.1);c.quadraticCurveTo(r*.5,r*.24,0,0);c.closePath();},'#4FA84E','none','',r*.5,-r*.1,{k:.75,w:4});}c.restore();}
