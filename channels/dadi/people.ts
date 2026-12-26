// Dadi, Mithi, her friends and the rooftop things, shared by the channel. Only add here: a change alters reviewed episodes.
// Origin = ground under the figure, y goes up as negative. Hands are given in the figure's own units.
import {COL,cl,lerp} from '../kit';
type C2=CanvasRenderingContext2D;type V=[number,number];
export const SKIN='#D79A6B',SKIN2='#C6875A',HAIR='#2B1620',SILVER='#E4E1EA';
const hx=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const mc=(a:string,b:string,p:number)=>{const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],cl(p))).toString(16).padStart(2,'0')).join('');};
const dot=(c:C2,x:number,y:number,r:number,f:string)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill();};
const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill();};
export const ln=(c:C2,p:number[][],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();};
/** arm with a bent elbow; bend > 0 pushes the elbow outwards */
function arm(c:C2,sh:V,h:V,bend:number,w:number,sleeve:string,skin:string,bangle=false){
  const mx=(sh[0]+h[0])/2,my=(sh[1]+h[1])/2,dx=h[0]-sh[0],dy=h[1]-sh[1],d=Math.hypot(dx,dy)||1;
  const e:V=[mx-dy/d*bend,my+dx/d*bend];
  c.lineCap='round';c.lineJoin='round';c.strokeStyle=skin;c.lineWidth=w;c.beginPath();c.moveTo(sh[0],sh[1]);c.quadraticCurveTo(e[0],e[1],h[0],h[1]);c.stroke();
  c.strokeStyle=sleeve;c.lineWidth=w*1.45;c.beginPath();c.moveTo(sh[0],sh[1]);c.lineTo(lerp(sh[0],e[0],.55),lerp(sh[1],e[1],.55));c.stroke();
  if(bangle){const bx=lerp(e[0],h[0],.8),by=lerp(e[1],h[1],.8);const a=Math.atan2(h[1]-e[1],h[0]-e[0]);c.save();c.translate(bx,by);c.rotate(a);ln(c,[[0,-w*.62],[0,w*.62]],8,COL.yellow);c.restore();}
  dot(c,h[0],h[1],w*.72,skin);
}
const blink=(t:number,k:number)=>{const u=(t+k*1.37)%3.7;return u<.13?.12:1;};
function mouth(c:C2,x:number,y:number,talk:number,smile:number,w:number){
  if(talk>.12){c.fillStyle='#6A1524';c.beginPath();c.ellipse(x,y+2,w*(.62+.2*smile),w*.18+w*.72*talk,0,0,7);c.fill();oval(c,x,y+w*(.18+.45*talk),w*.36,w*.2*talk+1,COL.coral);}
  else{c.strokeStyle='#6A1524';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x-w,y-smile*2);c.quadraticCurveTo(x,y+smile*w*.95,x+w,y-smile*2);c.stroke();}
}
/** wide open laughing mouth and happy closed eyes, for laugh:true */
function hansi(c:C2,x:number,y:number,w:number,t:number){const h=w*(1.15+.18*Math.sin(t*15));c.fillStyle='#6A1524';c.beginPath();c.moveTo(x-w*1.35,y-w*.35);c.quadraticCurveTo(x,y-w*.05,x+w*1.35,y-w*.35);c.quadraticCurveTo(x+w*1.05,y+h,x,y+h);c.quadraticCurveTo(x-w*1.05,y+h,x-w*1.35,y-w*.35);c.fill();c.save();c.clip();c.fillStyle='#FFFFFF';c.fillRect(x-w*1.4,y-w*.5,w*2.8,w*.5);oval(c,x,y+h*.95,w*.75,w*.5,COL.coral);c.restore();}
const khushAankh=(c:C2,x:number,y:number,r:number)=>{c.strokeStyle=HAIR;c.lineWidth=6.5;c.lineCap='round';c.beginPath();c.arc(x,y+r*.5,r,Math.PI*1.12,Math.PI*1.88);c.stroke();};
// ---------- moods: a face that can be read at thumbnail size. mood:'darr' on girl(), dadi(); mp 0..1 eases into it (pop it in about .15 s, never cross-fade over a whole line)
export type Mood='hairan'|'darr'|'gussa'|'udaas'|'shararat'|'pyaar'|'shak';
type Bh={er:number,pu:number,lid:number,low:number,bi:number,bo:number,m:string};
// er: white of the eye, pu: pupil, lid / low: upper / lower lid (0..1), bi / bo: inner / outer end of the brow (up is negative)
const BH:Record<Mood,Bh>={
  hairan:{er:21,pu:9,lid:0,low:0,bi:-24,bo:-20,m:'o'},darr:{er:22,pu:5.5,lid:0,low:.08,bi:-28,bo:-6,m:'wob'},gussa:{er:17,pu:9,lid:.36,low:.16,bi:4,bo:-15,m:'teeth'},
  udaas:{er:18,pu:11,lid:.24,low:.05,bi:-17,bo:1,m:'down'},shararat:{er:17,pu:10,lid:.3,low:.26,bi:-3,bo:-17,m:'smirk'},pyaar:{er:18,pu:13,lid:.1,low:.24,bi:-14,bo:-8,m:'soft'},shak:{er:17,pu:9,lid:.4,low:.2,bi:-4,bo:-8,m:'side'}};
function bhaavAankh(c:C2,d:number,x:number,y:number,m:Mood,p:number,lk:V,b:number,brow:string,skin:string,bw:number,k=1){const B=BH[m],e=lerp(11,B.er,p)*k,h=e*1.12*b;
  c.save();c.beginPath();c.ellipse(x,y,e,h,0,0,7);c.fillStyle='#FFFFFF';c.fill();c.clip();
  const px=x+lk[0]*e*.42,py=y+lk[1]*e*.42,pu=lerp(10.5,B.pu,p)*k;dot(c,px,py,pu,HAIR);dot(c,px+pu*.34,py-pu*.4,pu*.36,'#FFFFFF');if(m==='pyaar'||m==='udaas')dot(c,px-pu*.35,py+pu*.4,pu*.22,'#FFFFFF');
  c.fillStyle=skin;c.save();c.translate(x,y-h);c.rotate(m==='gussa'?d*-.3:m==='udaas'?d*.28:0);c.fillRect(-e*2,-e,e*4,e+h*2*B.lid*p);c.restore();c.fillRect(x-e*2,y+h-h*2*B.low*p,e*4,e*2);c.restore();
  const up=m==='shak'&&d>0?-9:0;ln(c,[[x+d*13*k,y-23*k+(B.bo+up)*p*.62*k],[x-d*12*k,y-24*k+(B.bi+up)*p*.62*k]],bw,brow);
  if(m==='udaas'&&p>.6){c.fillStyle='#A9DCF5';c.beginPath();c.ellipse(x+d*5,y+h-3,5*k,4*k,0,0,7);c.fill();}}
function bhaavMuh(c:C2,x:number,y:number,m:Mood,p:number,talk:number,w:number,t:number){const M=BH[m].m,D='#6A1524',a=cl(talk)*w;c.lineCap='round';c.lineJoin='round';
  const open=(rx:number,ry:number)=>{c.fillStyle=D;c.beginPath();c.ellipse(x,y+ry*.35,rx,ry,0,0,7);c.fill();c.save();c.clip();oval(c,x,y+ry*1.05,rx*.72,ry*.42,COL.coral);c.restore();};
  if(M==='o')open(w*.62+a*.25,lerp(w*.3,w*.82,p)+a*.4);
  else if(M==='wob'){const h=lerp(w*.3,w*.8,p)+a*.55,W=w*1.25,q=Math.sin(t*34)*1.6;c.fillStyle=D;c.beginPath();c.moveTo(x-W,y+h*.6+q);c.quadraticCurveTo(x-W*.7,y-w*.5,x,y-w*.45);c.quadraticCurveTo(x+W*.7,y-w*.5,x+W,y+h*.6-q);c.quadraticCurveTo(x+W*.5,y+h*.95,x,y+h*.8+q);c.quadraticCurveTo(x-W*.5,y+h*.95,x-W,y+h*.6+q);c.fill();c.save();c.clip();c.fillStyle='#FFFFFF';c.fillRect(x-W*.62,y-w*.5,W*1.24,w*.26);oval(c,x,y+h*.95,W*.6,h*.32,COL.coral);c.restore();}
  else if(talk>.12){const s=M==='down'?-.3:M==='teeth'?-.1:.8;mouth(c,x,y,talk,s,w);if(M==='teeth'){c.fillStyle='#FFFFFF';c.fillRect(x-w*.42,y-w*.06-a*.35,w*.84,w*.2);}}
  else if(M==='teeth'){c.fillStyle=D;c.beginPath();c.roundRect(x-w,y-w*.36,w*2,w*.8,w*.3);c.fill();c.fillStyle='#FFFFFF';c.beginPath();c.roundRect(x-w*.84,y-w*.2,w*1.68,w*.48,w*.14);c.fill();for(const g of [-.42,0,.42])ln(c,[[x+g*w,y-w*.18],[x+g*w,y+w*.26]],2.5,D);}
  else{c.strokeStyle=D;c.lineWidth=6;c.beginPath();
    if(M==='down'){const q=Math.sin(t*22)*1.2;c.moveTo(x-w*.8,y+w*.4);c.quadraticCurveTo(x,y-w*.45+q,x+w*.8,y+w*.4);}
    else if(M==='smirk'){c.moveTo(x-w*.8,y+w*.15);c.quadraticCurveTo(x+w*.3,y+w*.6,x+w*1.15,y-w*.4);}
    else if(M==='side'){c.moveTo(x-w*.4,y+w*.1);c.quadraticCurveTo(x+w*.2,y-w*.05,x+w*.8,y-w*.12);}
    else{c.moveTo(x-w*.95,y-w*.1);c.quadraticCurveTo(x,y+w*.95,x+w*.95,y-w*.1);}c.stroke();}}
/** jump, land, scare: squash > 0 is flat and wide (landing), < 0 long and thin (leap, fright). Volume stays the same */
const daba=(c:C2,q=0)=>{if(q)c.scale(1/Math.sqrt(1-q),1-q);};
export type Girl={mood?:Mood,mp?:number,squash?:number,t:number,laugh?:boolean,L:V,R:V,talk?:number,smile?:number,cross?:number,puff?:number,look?:V,frock?:string,trim?:string,bob?:boolean,run?:number,bendL?:number,bendR?:number,seed?:number,tilt?:number,hair?:'plaits'|'bob'|'pony'|'buns'|'boy',wear?:'frock'|'lehenga'|'kurta'|'sweater'|'school',ribbon?:string,legs?:string,motif?:string,flower?:boolean,brow?:number,chhupa?:-1|1|2,feet?:string};/* feet: colour, SKIN for bare feet; chhupa: leave out the left (-1) or right (1) arm, or both (2), to draw it yourself */
/** Mithi: two plaits, yellow ribbons, blue frock. bob:true draws a friend with short hair instead. About 355 units tall. */
export function girl(c:C2,x:number,y:number,s:number,o:Girl){
  const t=o.t,sm=o.smile??1,cr=o.cross??0,pf=o.puff??0,fr=o.frock??COL.blue,tr=o.trim??COL.yellow,k=o.seed??0,lk=o.look??[0,0],r=o.run,hs=o.hair??(o.bob?'bob':'plaits'),wr=o.wear??'frock',rb=o.ribbon??COL.yellow,mo=o.motif??COL.cream;const lg=o.legs??(wr==='kurta'||wr==='sweater'?'#F4E7D0':SKIN);
  const br=Math.sin(t*2.6+k)*2.5,hop=r===undefined?0:-Math.abs(Math.sin(r))*20;
  c.save();c.translate(x,y+hop*s);c.scale(s,s);daba(c,o.squash);
  for(const d of [-1,1]){const f=r===undefined?0:Math.sin(r+(d>0?Math.PI:0));const fx=d*24+f*46,fy=r===undefined?-hop:-Math.max(0,f)*20;
    ln(c,[[d*24,-85],[d*24+f*24,-45],[fx,-12+fy]],lg===SKIN?22:30,lg);oval(c,fx+4*(lk[0]>=0?1:-1),-7+fy,23,12,o.feet??HAIR);}
  const sw=Math.sin(t*2.1+k)*7+(r===undefined?0:Math.sin(r)*16),hy=-277+br;c.save();c.translate(0,-200);c.rotate(o.tilt??0);c.translate(0,200);
  if(hs==='plaits')for(const d of [-1,1]){const px=d*98+sw,py=-158+br+Math.abs(sw)*-.6;
    c.strokeStyle=HAIR;c.lineWidth=27;c.lineCap='round';c.beginPath();c.moveTo(d*58,hy-4);c.quadraticCurveTo(d*108,hy+30,px,py);c.stroke();
    for(let i=1;i<4;i++){const q=i/4,X=(1-q)*(1-q)*d*58+2*q*(1-q)*d*108+q*q*px,Y=(1-q)*(1-q)*(hy-4)+2*q*(1-q)*(hy+30)+q*q*py;ln(c,[[X-10,Y-5],[X+9,Y+5]],3,'#5A3546');}
    c.fillStyle=rb;for(const e of [-1,1]){c.beginPath();c.moveTo(px,py);c.lineTo(px+e*30,py-15);c.lineTo(px+e*28,py+17);c.closePath();c.fill();}dot(c,px,py,8,mc(rb,'#000000',.2));ln(c,[[px,py+8],[px+sw*.4,py+26]],12,HAIR);}
  dot(c,0,hy-6,81,HAIR);if(hs==='bob'){c.fillStyle=HAIR;c.beginPath();c.roundRect(-82,hy-10,164,82,28);c.fill();}
  if(hs==='pony'){const px=96+sw,py=hy+70;c.strokeStyle=HAIR;c.lineWidth=44;c.lineCap='round';c.beginPath();c.moveTo(38,hy-66);c.quadraticCurveTo(118,hy-70,px,py);c.stroke();dot(c,50,hy-70,19,rb);dot(c,50,hy-70,8,mc(rb,'#000000',.2));}
  if(hs==='buns')for(const d of [-1,1]){dot(c,d*62,hy-66,35,HAIR);c.strokeStyle='#5A3546';c.lineWidth=4;c.beginPath();c.arc(d*62,hy-66,20,.5,5);c.stroke();c.strokeStyle=rb;c.lineWidth=12;c.beginPath();c.arc(d*62,hy-66,33,d>0?1.7:.3,d>0?2.9:1.5);c.stroke();}
  c.restore();
  if(wr==='frock'||wr==='school'){
  // frock
  c.fillStyle=fr;c.beginPath();c.moveTo(-36,-208);c.quadraticCurveTo(0,-198,36,-208);c.quadraticCurveTo(48,-150,92+sw*.4,-66);c.quadraticCurveTo(0,-44,-92+sw*.4,-66);c.quadraticCurveTo(-48,-150,-36,-208);c.fill();
  c.strokeStyle=tr;c.lineWidth=11;c.beginPath();c.moveTo(-86+sw*.4,-77);c.quadraticCurveTo(0,-56,86+sw*.4,-77);c.stroke();
  for(let i=0;i<5;i++)dot(c,-48+i*24+sw*.2,-108+Math.abs(i-2)*-3,5.5,COL.cream);
  c.strokeStyle=COL.cream;c.lineWidth=9;c.beginPath();c.moveTo(-30,-204);c.quadraticCurveTo(0,-180,30,-204);c.stroke();
  if(wr==='school'){c.fillStyle='#FFFFFF';c.beginPath();c.moveTo(-40,-208);c.lineTo(40,-208);c.lineTo(52,-150);c.lineTo(-52,-150);c.fill();c.fillStyle=fr;for(const d of [-1,1])c.fillRect(d*26-8,-206,16,60);c.fillStyle=COL.coral;c.beginPath();c.moveTo(-9,-204);c.lineTo(9,-204);c.lineTo(13,-150);c.lineTo(0,-136);c.lineTo(-13,-150);c.fill();}
  }else if(wr==='lehenga'){
  c.fillStyle=fr;c.beginPath();c.moveTo(-40,-142);c.lineTo(40,-142);c.quadraticCurveTo(66,-80,112+sw*.5,-22);c.quadraticCurveTo(0,6,-112+sw*.5,-22);c.quadraticCurveTo(-66,-80,-40,-142);c.fill();
  c.save();c.clip();for(let q=-4;q<=4;q++)ln(c,[[q*8,-146],[q*27+sw*.5,0]],3,mc(fr,'#000000',.18));c.restore();
  c.strokeStyle=tr;c.lineWidth=15;c.beginPath();c.moveTo(-106+sw*.5,-34);c.quadraticCurveTo(0,-8,106+sw*.5,-34);c.stroke();
  for(let q=-3;q<=3;q++)oval(c,q*24+sw*.35,-66+Math.abs(q)*-2,6,9,mo);
  c.fillStyle=tr;c.beginPath();c.moveTo(-38,-208);c.quadraticCurveTo(0,-196,38,-208);c.lineTo(42,-140);c.lineTo(-42,-140);c.fill();c.strokeStyle=mo;c.lineWidth=6;c.beginPath();c.moveTo(-28,-203);c.quadraticCurveTo(0,-178,28,-203);c.stroke();
  c.globalAlpha=.92;c.strokeStyle=mo;c.lineWidth=20;c.lineCap='round';c.beginPath();c.moveTo(-34,-200);c.quadraticCurveTo(10,-160,46+sw*.3,-96);c.stroke();c.globalAlpha=1;
  }else{const len=wr==='kurta'?-62:-104;
  c.fillStyle=fr;c.beginPath();c.moveTo(-40,-208);c.quadraticCurveTo(0,-198,40,-208);c.lineTo(wr==='kurta'?66:52,len);c.quadraticCurveTo(0,len+12,wr==='kurta'?-66:-52,len);c.closePath();c.fill();
  if(wr==='sweater'){c.save();c.clip();for(let q=0;q<4;q++){c.strokeStyle=q%2?mo:tr;c.lineWidth=9;c.beginPath();for(let z=-6;z<=6;z++)c.lineTo(z*11,-178+q*22+(z%2?6:-6));c.stroke();}c.restore();c.fillStyle=tr;c.beginPath();c.roundRect(-34,-222,68,24,12);c.fill();}
  else{c.strokeStyle=tr;c.lineWidth=9;c.beginPath();c.moveTo(-64,len-5);c.quadraticCurveTo(0,len+7,64,len-5);c.stroke();ln(c,[[0,-202],[0,-150]],8,tr);for(let q=0;q<3;q++)dot(c,0,-196+q*18,4,mo);for(const d of [-1,1])for(let q=0;q<2;q++)oval(c,d*34,-140+q*36,5,8,mo);}
  }
  // head
  c.save();c.translate(0,-200);c.rotate(o.tilt??0);c.translate(0,200);
  dot(c,-70,hy+8,13,SKIN2);dot(c,70,hy+8,13,SKIN2);dot(c,0,hy,72,SKIN);
  if(pf>0)for(const d of [-1,1])oval(c,d*50,hy+28,30*pf,27*pf,SKIN);
  c.fillStyle=HAIR;c.beginPath();c.arc(0,hy-2,75,Math.PI*1.04,Math.PI*1.96);if(hs==='boy'){c.quadraticCurveTo(58,hy-46,26,hy-40);c.quadraticCurveTo(4,hy-62,-18,hy-38);c.quadraticCurveTo(-52,hy-48,-74,hy-12);}else if(hs==='bob'){c.quadraticCurveTo(40,hy-34,0,hy-32);c.quadraticCurveTo(-40,hy-34,-74,hy-12);}else{c.quadraticCurveTo(48,hy-40,0,hy-62);c.quadraticCurveTo(-48,hy-40,-74,hy-12);}c.fill();
  const b=blink(t,k+1);
  for(const d of [-1,1]){const ex=d*28+lk[0]*7,ey=hy+4+lk[1]*7;if(o.laugh)khushAankh(c,ex,ey,14);else if(o.mood)bhaavAankh(c,d,ex,ey,o.mood,o.mp??1,lk,b,HAIR,SKIN,7);else{oval(c,ex,ey,10.5,13*b,HAIR);if(b>.5)dot(c,ex+3.5,ey-5,3.8,'#FFFFFF');}
    const bw=o.brow??sm; /* brow: 2 worried, 1 calm, -1 angry; follows the smile if not given */if(!o.mood||o.laugh)ln(c,[[d*42+lk[0]*4,hy-21+lk[1]*4-(1-bw)*2],[d*17+lk[0]*4,hy-25+lk[1]*4+(1-bw)*7.5]],6,HAIR);
    c.globalAlpha=.3+.25*pf;oval(c,d*48,hy+27,15+6*pf,10+5*pf,COL.coral);c.globalAlpha=1;}
  if(hs==='boy')ln(c,[[6,hy-78],[16,hy-98+Math.sin(t*3)*3]],9,HAIR);if(o.flower)for(const d of [-1,1])for(let q=0;q<5;q++)dot(c,d*62+Math.cos(q*1.257)*9,hy-44+Math.sin(q*1.257)*9,7,q%2?'#FFFFFF':'#FFE3EC');
  oval(c,lk[0]*9,hy+17+lk[1]*4,5,4,SKIN2);if(o.laugh)hansi(c,lk[0]*8,hy+37+lk[1]*3,18,t);else if(o.mood)bhaavMuh(c,lk[0]*8,hy+38+lk[1]*3,o.mood,o.mp??1,o.talk??0,17,t);else mouth(c,lk[0]*8,hy+37+lk[1]*3,o.talk??0,sm,17-4*pf);c.restore();
  // arms: cross = 0..1 folds them
  const L:V=[lerp(o.L[0],34,cr),lerp(o.L[1],-142,cr)],R:V=[lerp(o.R[0],-34,cr),lerp(o.R[1],-160,cr)];
  const slv=wr==='school'?'#FFFFFF':wr==='lehenga'?tr:fr;if(o.chhupa!==-1&&o.chhupa!==2)arm(c,[-36,-190],L,lerp(o.bendL??14,46,cr),20,slv,SKIN);if(o.chhupa!==1&&o.chhupa!==2)arm(c,[36,-190],R,lerp(o.bendR??-14,-46,cr),20,slv,SKIN);
  c.restore();
}
export type Old={mood?:Mood,mp?:number,squash?:number,t:number,laugh?:boolean,L:V,R:V,talk?:number,look?:V,smile?:number,bendL?:number,bendR?:number,tilt?:number,look2?:Saree,chhupa?:boolean};/* chhupa: no arms, to draw them yourself with baazu() */
/** colours of one saree. motif: buti = small flowers, stripes, checks. shawl: a warm shawl on top. gajra: jasmine in the bun */
export type Saree={saree:string,border:string,blouse:string,fold:string,motif?:'buti'|'stripes'|'checks',ink?:string,shawl?:string,gajra?:boolean};
/** Dadi, sitting cross-legged: silver bun, round glasses, cream saree with a coral border, one bangle. About 420 units tall. */
export function dadi(c:C2,x:number,y:number,s:number,o:Old){
  const t=o.t,br=Math.sin(t*1.7)*3,lk=o.look??[0,0],hy=-338+br;const S:Saree=o.look2??{saree:COL.cream,border:COL.coral,blouse:COL.coral,fold:'#E9D3AA'};const edge=S.fold,ik=S.ink??S.border;
  const pat=()=>{if(!S.motif)return;c.save();c.clip();if(S.motif==='buti')for(let i=0;i<60;i++){const X=-190+(i%10)*42+((i/10|0)%2)*21,Y=-270+(i/10|0)*44+br;dot(c,X,Y,5,ik);for(const q of [0,1,2,3])dot(c,X+Math.cos(q*1.57+.78)*8,Y+Math.sin(q*1.57+.78)*8,3.4,ik);}
    else{c.globalAlpha=.55;for(let i=-12;i<16;i++)ln(c,[[i*30-60,-290],[i*30+60,10]],4,ik);if(S.motif==='checks')for(let i=0;i<12;i++)ln(c,[[-200,-280+i*28],[200,-250+i*28]],4,ik);c.globalAlpha=1;}c.restore();};
  c.save();c.translate(x,y);c.scale(s,s);daba(c,o.squash);
  oval(c,0,-40,182,48,S.saree);pat();c.strokeStyle=S.border;c.lineWidth=13;c.beginPath();c.ellipse(0,-40,172,39,0,.25,Math.PI-.25);c.stroke();
  c.strokeStyle=edge;c.lineWidth=6;c.beginPath();c.moveTo(-110,-52);c.quadraticCurveTo(-10,-8,96,-58);c.stroke();
  c.fillStyle=S.blouse;c.beginPath();c.roundRect(-84,-262+br,168,90,44);c.fill();
  c.fillStyle=S.saree;c.beginPath();c.moveTo(-88,-215+br);c.quadraticCurveTo(-78,-272+br,-20,-272+br);c.quadraticCurveTo(62,-180,112,-104);c.quadraticCurveTo(150,-60,120,-40);c.lineTo(-124,-40);c.quadraticCurveTo(-120,-140,-88,-215+br);c.fill();pat();
  c.strokeStyle=S.border;c.lineWidth=15;c.lineCap='round';c.beginPath();c.moveTo(-16,-270+br);c.quadraticCurveTo(58,-182,112,-102);c.stroke();
  c.strokeStyle=edge;c.lineWidth=5;for(const q of [0,1,2]){c.beginPath();c.moveTo(-60+q*16,-250+br);c.quadraticCurveTo(-30+q*30,-150,-40+q*46,-66);c.stroke();}
  if(S.shawl){c.fillStyle=S.shawl;c.beginPath();c.moveTo(-104,-216+br);c.quadraticCurveTo(-92,-286+br,0,-282+br);c.quadraticCurveTo(92,-286+br,104,-216+br);c.lineTo(122,-96);c.lineTo(66,-84);c.quadraticCurveTo(60,-190,0,-226+br);c.quadraticCurveTo(-60,-190,-66,-84);c.lineTo(-122,-96);c.closePath();c.fill();for(const d of [-1,1]){for(let i=0;i<5;i++)ln(c,[[d*(70+i*12),-90],[d*(70+i*12),-72]],4,S.border);ln(c,[[d*66,-104],[d*121,-114]],8,S.border);}}
  c.save();c.translate(0,-262);c.rotate(o.tilt??0);c.translate(0,262);
  dot(c,-52,hy-58,38,SILVER);c.strokeStyle='#BDB8CB';c.lineWidth=5;c.beginPath();c.arc(-52,hy-58,22,.4,5);c.stroke();dot(c,-34,hy-46,7,COL.yellow);if(S.gajra)for(let i=0;i<11;i++){const a=2.2+i*.36;dot(c,-52+Math.cos(a)*36,hy-58+Math.sin(a)*36,8,i%2?'#FFFFFF':'#F3EFD8');}
  c.fillStyle=SKIN2;c.fillRect(-22,hy+50,44,40);dot(c,0,hy-4,79,SILVER);dot(c,-71,hy+10,13,SKIN2);dot(c,71,hy+10,13,SKIN2);dot(c,0,hy+2,72,SKIN);
  c.fillStyle=SILVER;c.beginPath();c.arc(0,hy-2,76,Math.PI*1.03,Math.PI*1.97);c.quadraticCurveTo(44,hy-52,6,hy-60);c.quadraticCurveTo(-46,hy-52,-76,hy-10);c.fill();
  c.strokeStyle='#BDB8CB';c.lineWidth=4;for(const d of [-1,1]){c.beginPath();c.moveTo(d*8,hy-66);c.quadraticCurveTo(d*44,hy-58,d*62,hy-30);c.stroke();}
  const b=blink(t,2);
  for(const d of [-1,1]){const gx=d*30+lk[0]*4,gy=hy+4+lk[1]*4;c.globalAlpha=.35;dot(c,gx,gy,25,'#FFFFFF');c.globalAlpha=1;
    if(o.laugh)khushAankh(c,gx,gy,13);else if(o.mood){bhaavAankh(c,d,gx+lk[0]*2,gy+lk[1]*2,o.mood,o.mp??1,lk,b,'#F6F4FA',SKIN,8,.98);}else{oval(c,gx+lk[0]*7,gy+lk[1]*7,8.5,10*b,HAIR);if(b>.5)dot(c,gx+lk[0]*7+3,gy+lk[1]*7-4,3,'#FFFFFF');}
    c.strokeStyle=COL.ink;c.lineWidth=6;c.beginPath();c.arc(gx,gy,26,0,7);c.stroke();if(!o.mood||o.laugh)ln(c,[[d*42+lk[0]*4,hy-34],[d*18+lk[0]*4,hy-36]],6,SILVER);
    ln(c,[[d*60,hy+22],[d*66,hy+30]],3.5,SKIN2);c.strokeStyle=SKIN2;c.lineWidth=4;c.beginPath();c.arc(d*30,hy+38,14,d>0?-.9:Math.PI-.5,d>0?.5:Math.PI+.9);c.stroke();
    c.globalAlpha=.28;oval(c,d*46,hy+34,14,9,COL.coral);c.globalAlpha=1;}
  ln(c,[[-4+lk[0]*4,hy+2],[4+lk[0]*4,hy+2]],6,COL.ink);oval(c,lk[0]*8,hy+20,7,6,SKIN2);if(o.laugh)hansi(c,lk[0]*7,hy+42,18,t);else if(o.mood)bhaavMuh(c,lk[0]*7,hy+43,o.mood,o.mp??1,o.talk??0,18,t);else mouth(c,lk[0]*7,hy+42,o.talk??0,o.smile??1,18);c.restore();
  if(!o.chhupa){arm(c,[-78,-228+br],o.L,o.bendL??34,25,S.shawl??S.blouse,SKIN,true);arm(c,[78,-228+br],o.R,o.bendR??-34,25,S.shawl??S.blouse,SKIN);}
  c.restore();
}
/** Paper kite, centre x,y, half size r. tear 0..1 opens a rip */
export function kite(c:C2,x:number,y:number,r:number,rot:number,a:string,b:string,tear=0,t=0){
  c.save();c.translate(x,y);c.rotate(rot);
  const half=(d:number)=>{c.save();c.translate(d*tear*r*.16,tear*r*.05*(d+1));c.rotate(d*tear*.2);
    c.fillStyle=d<0?a:b;c.beginPath();c.moveTo(0,-r);const n=tear>0?7:1;for(let i=1;i<=n;i++)c.lineTo(tear>0&&i<n?(i%2?1:-1)*r*.07:0,-r+2*r*i/n);c.lineTo(d*r*.92,0);c.closePath();c.fill();
    c.strokeStyle='#6B3A22';c.lineWidth=r*.035;c.beginPath();c.moveTo(0,-r*.12);c.quadraticCurveTo(d*r*.5,-r*.45,d*r*.92,0);c.stroke();c.restore();};
  half(-1);half(1);if(!tear)ln(c,[[0,-r],[0,r]],r*.035,'#6B3A22');
  c.fillStyle=b;const w=Math.sin(t*7)*r*.08;c.beginPath();c.moveTo(0,r*.94);c.lineTo(-r*.2+w,r*1.3);c.lineTo(r*.2+w,r*1.3);c.closePath();c.fill();c.restore();
}
/** twisted thread along points */
export function thread(c:C2,p:number[][],w:number,col=COL.coral,dark='#B8301A'){
  ln(c,p,w,col);if(w<9)return;let acc=0;c.strokeStyle=dark;c.lineWidth=w*.17;c.lineCap='round';
  for(let i=1;i<p.length;i++){const dx=p[i][0]-p[i-1][0],dy=p[i][1]-p[i-1][1],d=Math.hypot(dx,dy);if(!d)continue;const ux=dx/d,uy=dy/d;
    for(let q=(w-acc%w)%w;q<d;q+=w){const X=p[i-1][0]+ux*q,Y=p[i-1][1]+uy*q,h=w*.36;c.beginPath();c.moveTo(X-ux*h*.8-uy*h,Y-uy*h*.8+ux*h);c.lineTo(X+ux*h*.8+uy*h,Y+uy*h*.8-ux*h);c.stroke();}acc+=d;}
}
/** frayed end at x,y; a = direction the thread points to */
export function fray(c:C2,x:number,y:number,a:number,w:number,t:number,col=COL.coral){c.save();c.translate(x,y);c.rotate(a);for(let i=-2;i<=2;i++){const s=Math.sin(t*5+i)*w*.12;c.strokeStyle=i%2?'#B8301A':col;c.lineWidth=w*.24;c.lineCap='round';c.beginPath();c.moveTo(-w*.3,i*w*.16);c.quadraticCurveTo(w*.7,i*w*.2,w*(1.7-Math.abs(i)*.2),i*w*.52+s);c.stroke();}c.restore();}
/** points of a hanging curve from a to b; sag in pixels */
export const hang=(a:number[],b:number[],sag:number,n=24,wob=0,t=0)=>Array.from({length:n+1},(_,i)=>{const q=i/n;return [lerp(a[0],b[0],q),lerp(a[1],b[1],q)+4*sag*q*(1-q)+Math.sin(q*Math.PI*3+t*60)*wob*Math.sin(q*Math.PI)];});
/** knot */
export function knot(c:C2,x:number,y:number,r:number,t:number){c.save();c.translate(x,y);c.rotate(Math.sin(t*2)*.05);
  thread(c,[[-r*.3,r*.3],[-r*1.05,r*1.25]],r*.4);thread(c,[[r*.3,r*.3],[r*1.1,r*1.15]],r*.4);dot(c,0,0,r,'#B8301A');
  for(let i=0;i<3;i++){c.save();c.rotate(-.7+i*.7);c.strokeStyle=i%2?'#FF7A5E':COL.coral;c.lineWidth=r*.42;c.beginPath();c.ellipse(0,0,r*.86,r*.36,0,0,7);c.stroke();c.restore();}c.restore();}
export function diya(c:C2,x:number,y:number,s:number,t:number,k=0){c.save();c.translate(x,y);c.scale(s,s);const f=1+Math.sin(t*9+k)*.08+Math.sin(t*23+k)*.05,l=Math.sin(t*3+k)*4;
  const g=c.createRadialGradient(0,-50,5,0,-50,190);g.addColorStop(0,'rgba(255,210,31,.55)');g.addColorStop(1,'rgba(255,210,31,0)');c.fillStyle=g;c.fillRect(-190,-240,380,380);
  for(const [m,col] of [[1,COL.coral],[.62,COL.yellow],[.3,COL.cream]] as [number,string][]){c.fillStyle=col;c.beginPath();c.moveTo(l,-22-78*f*m);c.quadraticCurveTo(30*m,-30,0,-12);c.quadraticCurveTo(-30*m,-30,l,-22-78*f*m);c.fill();}
  c.fillStyle='#A8431F';c.beginPath();c.moveTo(-58,-18);c.quadraticCurveTo(0,58,58,-18);c.quadraticCurveTo(0,2,-58,-18);c.fill();c.restore();}

// ---------- wardrobe: choose by place, season and mood; never the look of the previous two episodes
export const SAREES:Record<string,Saree>={
  roz:{saree:'#FFF3DC',border:'#FF5B3D',blouse:'#FF5B3D',fold:'#E9D3AA'},
  tulsi:{saree:'#2F8F6B',border:'#FFD21F',blouse:'#B8301A',fold:'#24745A',motif:'buti',ink:'#BFE6C8'},
  haldi:{saree:'#F6B73C',border:'#B3203A',blouse:'#B3203A',fold:'#D9962A',motif:'checks',ink:'#D98A1F',gajra:true},
  raat:{saree:'#4B3F8F',border:'#F3C6D6',blouse:'#E46A8C',fold:'#3A3175',motif:'buti',ink:'#B9A9F0'},
  gulabi:{saree:'#F0A6B8',border:'#7A2E63',blouse:'#7A2E63',fold:'#DB8AA0',motif:'stripes',ink:'#E58BA3'},
  puja:{saree:'#FFF7EA',border:'#C9202B',blouse:'#C9202B',fold:'#EAD9BE',motif:'buti',ink:'#E8B04A',gajra:true},
  sardi:{saree:'#7A3B2E',border:'#F0B35A',blouse:'#5C2A20',fold:'#63301F',shawl:'#C8553D'},
  neel:{saree:'#2E6FA8',border:'#FFFFFF',blouse:'#173F66',fold:'#245A8A',motif:'stripes',ink:'#6FB0E0'},
  dhoop:{saree:'#2E6FA8',border:'#FFD9A0',blouse:'#173F66',fold:'#245A8A',motif:'buti',ink:'#9CCBEE',shawl:'#E0A02A'},
  safar:{saree:'#2F8F6B',border:'#E8B04A',blouse:'#8A1F3D',fold:'#24745A',motif:'stripes',ink:'#5FB48F',shawl:'#F3E3C3'},
  mela:{saree:'#A81F3F',border:'#FFC23C',blouse:'#6E1230',fold:'#861530',motif:'buti',ink:'#F0A03C',shawl:'#1F8A8F',gajra:true},
  rasoi:{saree:'#5A3E96',border:'#FFC531',blouse:'#D6488A',fold:'#47307A',motif:'buti',ink:'#A98BE0',shawl:'#F08FA6'},
  alaav:{saree:'#E3A72F',border:'#9E1F3F',blouse:'#9E1F3F',fold:'#C48A1E',motif:'buti',ink:'#B8741A',shawl:'#27497A'},
  naav:{saree:'#F6EEDD',border:'#17806F',blouse:'#17806F',fold:'#DCCFB2',motif:'buti',ink:'#6FB8A6',shawl:'#8E2F4E'},
  kuan:{saree:'#CFE6D6',border:'#C2362B',blouse:'#C2362B',fold:'#A9CDB6',motif:'buti',ink:'#E07A5F',shawl:'#23584C'},
  dori:{saree:'#1B7F92',border:'#FFC857',blouse:'#0F5563',fold:'#146576',motif:'buti',ink:'#8FD6DD',shawl:'#F6DFA6'},
  khidki:{saree:'#E36A2C',border:'#FFE1A0',blouse:'#7A2A12',fold:'#BC4F1B',motif:'buti',ink:'#FFB07A',shawl:'#6B2D5C'},
  chhat:{saree:'#D23C72',border:'#FFE1A0',blouse:'#7A1840',fold:'#AE2C5C',motif:'buti',ink:'#F28BB0',shawl:'#4C8048'}};
export type Wear=Partial<Pick<Girl,'frock'|'trim'|'hair'|'wear'|'ribbon'|'legs'|'motif'|'flower'>>;
export const MITHI:Record<string,Wear>={
  roz:{},
  lehenga:{wear:'lehenga',frock:'#D6336C',trim:'#FFB31F',motif:'#FFF3DC',ribbon:'#FFB31F',flower:true},
  kurti:{wear:'kurta',frock:'#FFB31F',trim:'#D6336C',motif:'#FFF3DC',legs:'#2F8F6B',hair:'pony',ribbon:'#D6336C'},
  sardi:{wear:'sweater',frock:'#C9202B',trim:'#FFF3DC',motif:'#FFD21F',legs:'#3B4A8C',hair:'buns',ribbon:'#FFF3DC'},
  school:{wear:'school',frock:'#23457A',trim:'#FFFFFF',motif:'#FFFFFF',ribbon:'#FFFFFF'},
  raat:{wear:'kurta',frock:'#8FC7E8',trim:'#FFFFFF',motif:'#FFE27A',legs:'#8FC7E8',hair:'buns',ribbon:'#FFE27A'},
  hara:{frock:'#3FA66B',trim:'#FFE27A',motif:'#FFF3DC',hair:'pony',ribbon:'#FF5B3D'},
  dhoop:{wear:'sweater',frock:'#2F8F6B',trim:'#FFF3DC',motif:'#FFB31F',legs:'#7A2E63',hair:'pony',ribbon:'#FFB31F'},
  safar:{wear:'sweater',frock:'#D6488A',trim:'#FFF3DC',motif:'#FFD21F',legs:'#23457A',hair:'plaits',ribbon:'#FFF3DC'},
  mela:{wear:'sweater',frock:'#FFB31F',trim:'#D6336C',motif:'#FFFFFF',legs:'#2F6FA8',hair:'buns',ribbon:'#D6336C'},
  rasoi:{wear:'sweater',frock:'#159A9C',trim:'#FFF3DC',motif:'#FFD21F',legs:'#8A1F3D',hair:'pony',ribbon:'#FFD21F'},
  alaav:{wear:'sweater',frock:'#7DB93C',trim:'#FFF3DC',motif:'#B3203A',legs:'#5C2A5E',hair:'plaits',ribbon:'#FF5B3D'},
  naav:{wear:'sweater',frock:'#2F66CF',trim:'#FFF3DC',motif:'#FF8A3C',legs:'#C9862A',hair:'buns',ribbon:'#FF8A3C'},
  kuan:{wear:'sweater',frock:'#7A3E9E',trim:'#FFF3DC',motif:'#FFC531',legs:'#23457A',hair:'pony',ribbon:'#FF6A3C'},
  dori:{wear:'sweater',frock:'#25A06A',trim:'#FFF3DC',motif:'#FFD21F',legs:'#C22F6B',hair:'plaits',ribbon:'#FF5B3D'},
  khidki:{wear:'sweater',frock:'#EE4B52',trim:'#FFF3DC',motif:'#FFFFFF',legs:'#3FA7B5',hair:'buns',ribbon:'#FF9EC0'},
  chhat:{wear:'sweater',frock:'#7347BE',trim:'#FFF3DC',motif:'#FF9EC0',legs:'#23457A',hair:'pony',ribbon:'#FF5B8A'}};
/** friends and family who are children: draw with girl(). Chhotu is about three (scale 0.7 of Mithi) */
export const CHHOTU:Wear={hair:'boy',wear:'kurta',frock:'#F08A3C',trim:'#FFF3DC',motif:'#FFFFFF',legs:'#FFF3DC'};
/** Chhotu in winter */
export const CHHOTU_SARDI:Wear={hair:'boy',wear:'sweater',frock:'#E4572E',trim:'#FFF3DC',motif:'#FFD21F',legs:'#2F6FA8'};
export const PINKI:Wear={hair:'bob',frock:'#1FA588',trim:'#FFF3DC'};

/** Chhotu at the well, sky blue sweater */
export const CHHOTU_KUAN:Wear={hair:'boy',wear:'sweater',frock:'#2F8FD0',trim:'#FFF3DC',motif:'#FFFFFF',legs:'#8A4B2A'};
/** a hand with the first finger stretched out, its tip at x,y, pointing down at rot 0. ink: outline colour for drawn story worlds */
export function ungli(c:C2,x:number,y:number,s:number,rot:number,skin=SKIN,ink?:string,sleeve?:string,trim='#FFF3DC'){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
  for(const ps of ink?[0,1]:[1]){const g=ps?0:9,f=ps?skin:ink!;ln(c,[[-34,-168],[-56,-128],[-50,-96]],25+g,f);ln(c,[[70,-460],[22,-205]],74+g,f);oval(c,12,-172,55+g/2,56+g/2,f,-.2);for(const [X,Y] of [[62,-140],[42,-124],[18,-120]])oval(c,X,Y,20+g/2,27+g/2,f,.2);ln(c,[[-14,-160],[-8,-70],[0,-15]],30+g,f);}
  const d=ink??SKIN2;ln(c,[[52,-150],[53,-118]],4,d);ln(c,[[30,-146],[31,-106]],4,d);ln(c,[[-20,-78],[4,-81]],3.5,d);oval(c,2,-13,8.5,11,mc(skin,'#FFFFFF',.38),-.1);if(sleeve){ln(c,[[84,-520],[50,-335]],112,sleeve);ln(c,[[49,-338],[42,-306]],104,trim);}c.restore();}
/** Chhotu with the washing, mustard sweater */
export const CHHOTU_DORI:Wear={hair:'boy',wear:'sweater',frock:'#F2A81E',trim:'#FFF3DC',motif:'#C22F6B',legs:'#3B4A8C'};
/** one arm on its own, over somebody who is being hugged */
export const baazu=(c:C2,a:V,h:V,bend:number,w:number,sleeve:string,skin=SKIN,bangle=false)=>arm(c,a,h,bend,w,sleeve,skin,bangle);
/** Dadi on her feet, slippers on the ground at x,y, about 510 units tall. run: phase of the steps (leave out: standing). Hands above -100 in dadi() units (origin 175 above the ground) */
export function dadiKhadi(c:C2,x:number,y:number,s:number,o:Old&{run?:number,lean?:number,hem?:number}){const he=o.hem??0;const S:Saree=o.look2??SAREES.roz,r=o.run,hop=r===undefined?0:-Math.abs(Math.sin(r))*16,sw=r===undefined?0:Math.sin(r)*16;
  c.save();c.translate(x,y);c.scale(s,s);daba(c,o.squash);c.rotate(o.lean??0);
  for(const d of [-1,1]){const f=r===undefined?0:Math.sin(r+(d>0?Math.PI:0)),up=r===undefined?0:Math.max(0,Math.cos(r+(d>0?Math.PI:0)))*26,fx=d*38+f*44;ln(c,[[d*34,-60],[fx,-14-up]],26,SKIN2);oval(c,fx+7,-8-up,34,13,SKIN);oval(c,fx+7,-2-up,38,8,'#8A4B2A');ln(c,[[fx+2,-17-up],[fx+24,-10-up]],8,S.border);}
  c.translate(0,hop);const top=-275,path=()=>{c.moveTo(-108,top);c.lineTo(112,top);c.quadraticCurveTo(138,-150,132+sw,-34-he);c.quadraticCurveTo(0,-14-he,-132+sw,-34-he);c.quadraticCurveTo(-138,-150,-108,top);};
  c.fillStyle=S.saree;c.beginPath();path();c.fill();c.save();c.clip();const ik=S.ink??S.border;if(S.motif==='buti')for(let i=0;i<56;i++){const X=-168+(i%8)*46+((i/8|0)%2)*23+sw*(i/56),Y=top+10+(i/8|0)*42;dot(c,X,Y,5,ik);for(const q of [0,1,2,3])dot(c,X+Math.cos(q*1.57+.78)*8,Y+Math.sin(q*1.57+.78)*8,3.4,ik);}
  for(let q=-1;q<4;q++)ln(c,[[-6+q*12,top],[-10+q*24+sw,-20]],5,S.fold);c.restore();c.strokeStyle=S.border;c.lineWidth=15;c.lineCap='round';c.beginPath();c.moveTo(-126+sw,-44-he);c.quadraticCurveTo(0,-24-he,126+sw,-44-he);c.stroke();
  c.translate(0,-175);c.save();c.beginPath();c.rect(-600,-900,1200,900-92);c.clip();dadi(c,0,0,1,{...o,chhupa:true,squash:0});c.restore();
  if(!o.chhupa){const br=Math.sin(o.t*1.7)*3;arm(c,[-78,-228+br],o.L,o.bendL??34,25,S.shawl??S.blouse,SKIN,true);arm(c,[78,-228+br],o.R,o.bendR??-34,25,S.shawl??S.blouse,SKIN);}
  c.restore();}
