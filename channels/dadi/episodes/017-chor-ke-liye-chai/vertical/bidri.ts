// The story world: Bidri metalwork. Black metal, everything inlaid in silver, only gold is gold. rang(1): the morning, enamel colours in silver wire.
import {cl,lerp,rnd,eo} from '../kit';
export type C2=CanvasRenderingContext2D;export type V=[number,number];
export const S='#E8ECF4',S2='#B9C1CF',S3='#737C8E',K='#0D0E14',G='#F7C24B',G2='#B9812A';
let E=0,W=1;   // E: enamel on, W: how far the wire has drawn itself (0..1)
export const rang=(e:number)=>{E=e;};export const taar=(w:number)=>{W=w;};
/** silver by night, enamel by day */
export const en=(night:string,day:string)=>E?day:night;
const wire=()=>E?'#F2E3B6':K;
export const kat=(c:C2,f:string|CanvasGradient,path:()=>void,w=6,st?:string)=>{c.beginPath();path();c.lineCap='round';c.lineJoin='round';
  if(W<1){c.save();c.globalAlpha*=cl((W-.55)/.4);c.fillStyle=f;c.fill();if(w){c.strokeStyle=wire();c.lineWidth=w;c.stroke();}c.restore();c.save();c.globalAlpha*=1-cl((W-.7)/.3);c.setLineDash([1100*W,9999]);c.strokeStyle='#FFFFFF';c.lineWidth=7;c.stroke();c.restore();return;}
  c.fillStyle=f;c.fill();if(w){c.strokeStyle=st??wire();c.lineWidth=w;c.stroke();}};
export const line=(c:C2,p:number[][],w=6,f?:string)=>{c.save();if(W<1)c.globalAlpha*=cl((W-.55)/.4);c.strokeStyle=f??wire();c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.restore();};
export const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.save();if(W<1)c.globalAlpha*=cl((W-.55)/.4);c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fill();c.restore();};
export const gol=(c:C2,f:string,x:number,y:number,a:number,b=a,w=6,r=0)=>kat(c,f,()=>c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7),w);
export const limb=(c:C2,a:V,e:V,b:V,w:number,f:string,o=5)=>{c.save();if(W<1)c.globalAlpha*=cl((W-.55)/.4);for(const [q,F] of [[w+o*2,wire()],[w,f]] as [number,string][]){c.strokeStyle=F;c.lineWidth=q;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(e[0],e[1],b[0],b[1]);c.stroke();}c.restore();};
const glow=(c:C2,x:number,y:number,r:number,rgb:string,a:number)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);};
export {glow};
/** the metal plate with a slow shine */
export function dhaatu(c:C2,t:number){if(E){const g=c.createLinearGradient(0,-1000,0,700);g.addColorStop(0,'#1478A8');g.addColorStop(.55,'#3DB7BE');g.addColorStop(1,'#F6B25A');c.fillStyle=g;c.fillRect(-1500,-1700,3000,3400);return;}
  const g=c.createRadialGradient(-120,-420,60,0,-100,1250);g.addColorStop(0,'#3A3D4C');g.addColorStop(.45,'#1C1D27');g.addColorStop(1,'#0A0A10');c.fillStyle=g;c.fillRect(-1500,-1700,3000,3400);
  c.save();c.globalAlpha=.10;for(let i=0;i<90;i++){const x=-700+rnd(i,1)*1400,y=-1000+rnd(i,2)*2000;c.strokeStyle=i%2?'#FFFFFF':'#000000';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+60+rnd(i,3)*120,y-8);c.stroke();}c.restore();
  const q=((t*.22)%1.6-.3)*2400-700,h=c.createLinearGradient(q-260,0,q+260,300);h.addColorStop(0,'rgba(200,215,255,0)');h.addColorStop(.5,'rgba(200,215,255,.13)');h.addColorStop(1,'rgba(200,215,255,0)');c.fillStyle=h;c.fillRect(-1500,-1700,3000,3400);}
/** small five petal flower */
export function phool(c:C2,x:number,y:number,r:number,rot=0,day='#E8364F',n=6){for(let i=0;i<n;i++){const a=rot+i/n*6.2832;c.save();c.translate(x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.56);c.rotate(a);kat(c,en(S,day),()=>c.ellipse(0,0,r*.5,r*.33,0,0,7),Math.max(2.5,r*.07));c.restore();}gol(c,en(S3,'#FFD34D'),x,y,r*.27,r*.27,Math.max(2.5,r*.07));}
export function patta(c:C2,x:number,y:number,l:number,r:number,day='#18A35B'){c.save();c.translate(x,y);c.rotate(r);kat(c,en(S2,day),()=>{c.moveTo(0,0);c.quadraticCurveTo(l*.45,-l*.36,l,0);c.quadraticCurveTo(l*.45,l*.3,0,0);},Math.max(3,l*.05));line(c,[[l*.12,0],[l*.74,-l*.01]],Math.max(2,l*.04));c.restore();}
/** creeper border at top and bottom, as on every Bidri box */
export function bel(c:C2,t:number){for(const Y of [-900,900]){c.fillStyle=en('#08080C','#8E1F3F');c.fillRect(-620,Y<0?-1000:838,1240,Y<0?162:200);for(const q of [-1,1])line(c,[[-620,Y+q*58],[620,Y+q*58]],q*Y<0?4:9,en(S,'#F2E3B6'));
  const y=(x:number)=>Y+Math.sin(x*.021)*24,p:number[][]=[];for(let x=-600;x<=600;x+=16)p.push([x,y(x)]);line(c,p,6,en(S2,'#F2E3B6'));for(let i=-4;i<5;i++){const x=i*150-75,d=i%2?1:-1;patta(c,x+30,y(x+30),44,-.9*d);patta(c,x-24,y(x-24),40,2.2*d);phool(c,x,y(x)-d*6,27,t*.0,'#FFB52E',6);}}}
export function chaand(c:C2,x:number,y:number,r:number){glow(c,x,y,r*4,'200,215,255',.3);kat(c,S,()=>{c.arc(x,y,r,0,7);},0);for(const [a,b,q] of [[-.3,-.2,.2],[.3,.25,.15],[.05,-.5,.1]])oval(c,x+a*r,y+b*r,q*r,q*r,S2);}
export const taare=(c:C2,t:number,y0=-820,y1=-250,n=26)=>{if(E)return;for(let i=0;i<n;i++){const x=-500+rnd(i,5)*1000,y=lerp(y0,y1,rnd(i,6)),r=5+6*Math.abs(Math.sin(t*2+i));line(c,[[x-r,y],[x+r,y]],3,S2);line(c,[[x,y-r],[x,y+r]],3,S2);}};
export function suraj(c:C2,x:number,y:number,r:number,t:number){glow(c,x,y,r*4,'255,240,170',.8);for(let i=0;i<18;i++){const a=i*.349+t*.3;kat(c,i%2?'#FF8A2A':'#E8364F',()=>{c.moveTo(x+Math.cos(a-.13)*r*1.08,y+Math.sin(a-.13)*r*1.08);c.lineTo(x+Math.cos(a)*r*1.7,y+Math.sin(a)*r*1.7);c.lineTo(x+Math.cos(a+.13)*r*1.08,y+Math.sin(a+.13)*r*1.08);},4);}gol(c,'#FFD34D',x,y,r,r,6);}
/** a plant in a bed: khil 0 hangs its head, 1 stands and blooms */
export function paudha(c:C2,x:number,y:number,h:number,khil:number,i:number,t:number){const d=i%2?1:-1,k=eo(khil),tx=x+d*h*.46*(1-k)+Math.sin(t*2+i)*7,ty=y-lerp(h*.42,h,k),cx=x+d*h*.05,cy=y-h*lerp(.95,.6,k);const q=(u:number):V=>[(1-u)*(1-u)*x+2*u*(1-u)*cx+u*u*tx,(1-u)*(1-u)*y+2*u*(1-u)*cy+u*u*ty];
  const p:number[][]=[];for(let j=0;j<=12;j++)p.push(q(j/12));line(c,p,h*.055+6);line(c,p,h*.04+2,en(S2,'#0F7A46'));for(let j=0;j<5;j++){const u=.2+j*.15,b=q(u),e=j%2?1:-1;patta(c,b[0],b[1],h*(.27+.07*k),e>0?lerp(1.25,-.5,k)+Math.sin(t*2.2+i+j)*.06:Math.PI-lerp(1.25,-.5,k)+Math.sin(t*2+i+j)*.06);}
  const F=['#E8364F','#FF9A2E','#F05FA0','#FFD34D','#7A4FD0'][i%5],r=h*lerp(.12,.25,cl((khil-.4)/.6));if(khil<.45)kat(c,en(S,'#2FBF6E'),()=>c.ellipse(tx,ty+r*.3,r*.55,r*.9,d*.4*(1-k),0,7),4);else phool(c,tx,ty,r,t*.15+i,F,i%3?7:6);}
/** round stone well with a pulley; middle of its rim at x,y. pani: rope down to the dark, hand end at H */
export function kuan(c:C2,x:number,y:number,s:number,t:number,H?:V,ph=0){c.save();c.translate(x,y);c.scale(s,s);const st=en(S2,'#D98A4A'),st2=en(S3,'#A85A38');
  for(const d of [-1,1])kat(c,en(S2,'#8A4B2A'),()=>c.rect(d*165-14,-330,28,330),5);kat(c,en(S,'#B5652F'),()=>c.roundRect(-215,-352,430,34,10),5);for(let i=-4;i<5;i++)oval(c,i*44,-335,6,6,en(K,'#FFD34D'));
  kat(c,en('#050508','#0E2A3A'),()=>c.ellipse(0,0,196,52,0,0,7),6);
  gol(c,en(S,'#FFD34D'),0,-290,36,36,5);for(let i=0;i<4;i++){const a=ph+i*.785;line(c,[[-Math.cos(a)*30,-290-Math.sin(a)*30],[Math.cos(a)*30,-290+Math.sin(a)*30]],5);}
  line(c,[[-34,-290],[-34,20]],13);line(c,[[-34,-290],[-34,20]],7,en(S,'#F6E2B0'));if(H){const h:V=[(H[0]-x)/s,(H[1]-y)/s];line(c,[[34,-296],h],13);line(c,[[34,-296],h],7,en(S,'#F6E2B0'));}
  kat(c,st,()=>{c.moveTo(-200,0);c.quadraticCurveTo(-196,58,0,60);c.quadraticCurveTo(196,58,200,0);c.lineTo(188,220);c.quadraticCurveTo(0,262,-188,220);c.closePath();},7);
  c.save();c.beginPath();c.moveTo(-200,4);c.quadraticCurveTo(-196,58,0,60);c.quadraticCurveTo(196,58,200,4);c.lineTo(188,220);c.quadraticCurveTo(0,262,-188,220);c.closePath();c.clip();for(let j=0;j<4;j++){const yy=(X:number)=>52+j*50-X*X*.0012;const p:number[][]=[];for(let X=-200;X<=200;X+=25)p.push([X,yy(X)+14]);line(c,p,5);for(let i=-3;i<4;i++){const X=i*62+(j%2)*31;line(c,[[X,yy(X)+14],[X,yy(X)+62]],5);}}c.fillStyle=st2;c.globalAlpha=.3;c.fillRect(70,0,200,300);c.restore();
  c.restore();}
export function baalti(c:C2,x:number,y:number,s:number,rot=0,full=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.save();c.strokeStyle=en(S2,'#8A5A2A');c.lineWidth=7;c.beginPath();c.arc(0,-34,46,Math.PI,0);c.stroke();c.restore();kat(c,en(S,'#FFB52E'),()=>{c.moveTo(-50,-36);c.lineTo(50,-36);c.lineTo(38,48);c.quadraticCurveTo(0,60,-38,48);c.closePath();},5);kat(c,full?en('#FFFFFF','#8FE6F2'):en('#1A1B24','#7A3A1A'),()=>c.ellipse(0,-36,50,13,0,0,7),5);line(c,[[-44,2],[44,2]],5);line(c,[[-42,16],[42,16]],3);c.restore();}
/** Tenali's house: middle of its foot at x,y; window at -110..; open door */
export function ghar(c:C2,x:number,y:number,s:number,khidki=1,dwar=0){c.save();c.translate(x,y);c.scale(s,s);kat(c,en(S3,'#E8D2A0'),()=>c.rect(-250,-330,500,330),7);for(let i=0;i<11;i++)for(let j=0;j<2;j++)oval(c,-230+i*46,-300+j*280,8,8,en(K,'#E8364F'));
  kat(c,en(S2,'#C8452F'),()=>{c.moveTo(-300,-318);c.lineTo(-200,-470);c.lineTo(200,-470);c.lineTo(300,-318);c.closePath();},7);for(let j=0;j<3;j++)for(let i=-5;i<6;i++){const y2=-440+j*46,X=i*44+(j%2)*22;c.save();c.strokeStyle=wire();c.lineWidth=5;c.beginPath();c.arc(X,y2,20,0,Math.PI);c.stroke();c.restore();}
  kat(c,khidki?G:'#15161E',()=>c.rect(-190,-250,150,130),7);kat(c,dwar?en(G,'#FFE9A8'):en(S,'#1478A8'),()=>{c.moveTo(50,0);c.lineTo(50,-200);c.quadraticCurveTo(120,-270,190,-200);c.lineTo(190,0);c.closePath();},7);if(!dwar){line(c,[[120,-228],[120,0]],5);for(const d of [-1,1])for(let j=0;j<3;j++)phool(c,120+d*36,-170+j*62,20);}c.restore();}
/** heavy box. khul 0..1 the lid. x,y: middle of its foot, 260 wide */
export function sandook(c:C2,x:number,y:number,s:number,rot=0,khul=0,sona=0,patthar=false){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);const f=en(S2,'#9E4A24');
  if(khul>0){c.save();c.translate(0,-120);c.scale(1,lerp(-.05,1,khul));kat(c,en(S3,'#7A3318'),()=>{c.moveTo(-132,0);c.lineTo(-122,-96);c.quadraticCurveTo(0,-128,122,-96);c.lineTo(132,0);c.closePath();},7);c.restore();kat(c,'#050508',()=>c.ellipse(0,-120,126,26,0,0,7),5);if(sona>0){glow(c,0,-150,420*sona,'255,205,90',.95*sona);}if(patthar)for(let i=0;i<8;i++){const X=-92+(i%5)*46+(i>4?24:0),Y=-124-(i>4?30:0);kat(c,[S3,'#8D95A5','#5A6272'][i%3],()=>{c.moveTo(X-30,Y+12);c.lineTo(X-20,Y-22);c.lineTo(X+10,Y-28);c.lineTo(X+32,Y-6);c.lineTo(X+24,Y+18);c.closePath();},5);}}
  else kat(c,f,()=>{c.moveTo(-130,-118);c.quadraticCurveTo(-120,-186,0,-190);c.quadraticCurveTo(120,-186,130,-118);c.closePath();},7);
  kat(c,f,()=>c.rect(-130,-120,260,120),7);for(const X of [-92,92])kat(c,G,()=>c.rect(X-12,khul>0?-120:-160,24,khul>0?120:160),5);kat(c,G,()=>c.roundRect(-24,-128,48,56,8),5);oval(c,0,-104,7,9,K);line(c,[[0,-100],[0,-86]],6,K);phool(c,-50,-52,20);phool(c,50,-52,20);c.restore();}
export type Kaun='tenali'|'mota'|'patla'|'patni';
export type Sir={t:number,k:Kaun,look?:V,eye?:'open'|'wide'|'shut'|'hansi'|'half'|'aankhmaar',brow?:number,smile?:number,open?:number,tilt?:number,sona?:number,kaan?:number,geela?:boolean,phool?:number,sad?:number,seed?:number};
const R:Record<Kaun,V>={tenali:[62,72],mota:[82,70],patla:[50,74],patni:[60,66]};
/** head, middle 0,0 */
export function sir(c:C2,o:Sir){const [a,b]=R[o.k],t=o.t,lk=o.look??[0,0],sk=en('#CDD4E0','#D2935F'),th=o.k==='mota'||o.k==='patla',e=o.eye??'open',sm=o.smile??.5,op=o.open??0,kl=o.kaan??0,dx=lk[0]*7,sad=o.sad??0;c.save();c.rotate(o.tilt??0);
  if(o.k==='patni'){gol(c,en(S3,'#2B1620'),-a*.8,-b*.5,34,34,5);for(let i=0;i<7;i++)oval(c,-a*.8+Math.cos(i*.9)*34,-b*.5+Math.sin(i*.9)*34,8,8,en(S,'#FFFFFF'));}
  for(const d of [-1,1]){const L=th?26+kl*70:20;c.save();c.translate(d*a*.95,2);c.rotate(d*(.12+kl*.5));kat(c,sk,()=>{c.moveTo(-d*8,-18);c.quadraticCurveTo(d*L*.8,-34-kl*34,d*L*1.1,-20-kl*22);c.quadraticCurveTo(d*L*.9,20,-d*6,20);c.closePath();},5);c.restore();if(o.k==='tenali'||o.k==='patni')gol(c,G,d*(a+12),24,8,8,3);}
  kat(c,sk,()=>c.ellipse(0,0,a,b,0,0,7),6);
  if(th){const f=en('#30333F',o.k==='mota'?'#7A4FD0':'#1478A8');kat(c,f,()=>{c.moveTo(-a*1.03,-b*.18);c.bezierCurveTo(-a*1.15,-b*1.35,a*1.15,-b*1.35,a*1.03,-b*.18);c.quadraticCurveTo(0,-b*.52,-a*1.03,-b*.18);},6,en(S,'#F2E3B6'));for(let i=-2;i<3;i++)oval(c,i*a*.34,-b*.78+Math.abs(i)*7,5,5,en(S,'#FFD34D'));
    kat(c,f,()=>{c.moveTo(a*.95,-b*.4);c.quadraticCurveTo(a*1.6,-b*.7+Math.sin(t*6)*6,a*1.55,-b*.1);c.quadraticCurveTo(a*1.3,-b*.2,a*.95,-b*.2);},5,en(S,'#F2E3B6'));}
  else if(o.k==='tenali'){kat(c,en(S,'#E8364F'),()=>{c.moveTo(-a*1.06,-b*.34);c.quadraticCurveTo(-a*.8,-b*1.5,16,-b*2.75);c.quadraticCurveTo(a*.9,-b*1.5,a*1.06,-b*.34);c.quadraticCurveTo(0,-b*.72,-a*1.06,-b*.34);},6);line(c,[[-a*.86,-b*.82],[-a*.3,-b*1.02],[a*.3,-b*1.02],[a*.86,-b*.82]],12,G);for(let i=0;i<3;i++)phool(c,4+i*2,-b*(1.32+i*.42),20-i*5,.3,'#FFD34D');gol(c,G,16,-b*2.78,11,11,4);line(c,[[dx,-b*.44],[dx,-b*.2]],7,en(K,'#C8262F'));}
  else{kat(c,en(S3,'#2B1620'),()=>{c.moveTo(-a*1.02,0);c.bezierCurveTo(-a*1.1,-b*1.3,a*1.1,-b*1.3,a*1.02,0);c.quadraticCurveTo(a*.6,-b*.7,0,-b*.78);c.quadraticCurveTo(-a*.6,-b*.7,-a*1.02,0);},5);gol(c,G,dx,-b*.42,8,8,3);}
  const ex=a*.42,ey=-b*.03,r=th?17:18;
  if(th)kat(c,en('#30333F','#2B1E4A'),()=>c.roundRect(-a*.97,ey-r*1.35,a*1.94,r*2.7,r),0);
  const bl=((t+(o.seed??0)*.8)%3.1)<.11;for(const d of [-1,1]){const x=d*ex+dx,ln2=th?S:K;const sh=e==='shut'||bl&&e!=='wide'||e==='aankhmaar'&&d>0;
    if(e==='hansi'||(e==='aankhmaar'&&d>0)){c.save();c.strokeStyle=ln2;c.lineWidth=7;c.lineCap='round';c.beginPath();c.arc(x,ey+8,r*.85,Math.PI*1.1,Math.PI*1.9);c.stroke();c.restore();}
    else if(sh){c.save();c.strokeStyle=ln2;c.lineWidth=7;c.lineCap='round';c.beginPath();c.arc(x,ey-6,r*.85,.35,Math.PI-.35);c.stroke();c.restore();}
    else{const w=e==='wide'?1.28:1;c.save();c.beginPath();c.ellipse(x,ey,r*w,r*w*1.1,0,0,7);c.fillStyle='#FFFFFF';c.fill();c.lineWidth=4;c.strokeStyle=K;c.stroke();c.clip();if(o.sona){oval(c,x,ey,r*.92,r*.98,G);oval(c,x,ey,r*.62,r*.68,'#FFE59A');line(c,[[x-5,ey-7],[x+5,ey-7]],3,G2);line(c,[[x-5,ey],[x+5,ey]],3,G2);line(c,[[x,ey-7],[x,ey+9]],3,G2);}else{oval(c,x+lk[0]*7,ey+lk[1]*7,r*(e==='wide'?.42:.56),r*(e==='wide'?.46:.6),K);oval(c,x+lk[0]*7+3,ey-5+lk[1]*7,3.6,3.6,'#FFFFFF');}if(e==='half'){c.fillStyle=th?en('#30333F','#2B1E4A'):sk;c.fillRect(x-r*2,ey-r*2,r*4,r*1.75);}c.restore();}
    const B=o.brow??1,by=ey-r*1.55-B*5;line(c,[[x-d*15,by-(B<0?-B*9:0)-sad*9],[x+d*2,by-6],[x+d*17,by+3+(B<0?B*6:0)+sad*8]],8,th?S:en('#2A2D38','#2B1620'));}
  gol(c,sk,dx*1.4,b*.26,o.k==='mota'?17:o.k==='patla'?11:12,o.k==='patla'?18:12,4);if(o.k==='patni')gol(c,G,dx-12,b*.32,7,7,3);
  const mx=dx,my=b*.62;const D=K;
  if(op>.08){kat(c,D,()=>{if(sm>.9){c.moveTo(mx-26,my-8);c.quadraticCurveTo(mx,my-2,mx+26,my-8);c.quadraticCurveTo(mx+22,my+10+24*op,mx,my+10+26*op);c.quadraticCurveTo(mx-22,my+10+24*op,mx-26,my-8);}else c.ellipse(mx,my+4,13+7*op,5+17*op,0,0,7);},0);oval(c,mx,my+8+15*op,10,3+5*op,en(S3,'#E8364F'));}
  else{c.save();if(W<1)c.globalAlpha*=cl((W-.55)/.4);c.strokeStyle=D;c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(mx-18,my+4-sm*5);c.quadraticCurveTo(mx,my+4+sm*13,mx+18,my+4-sm*5);c.stroke();c.restore();}
  const M=en('#2A2D38','#2B1620');if(o.k==='mota'){const w=o.geela?26:0;kat(c,M,()=>{c.moveTo(mx,my-22);c.quadraticCurveTo(mx+30,my-28,mx+62,my-6+w);c.quadraticCurveTo(mx+40,my+8+w*.7,mx,my-6);c.quadraticCurveTo(mx-40,my+8+w*.7,mx-62,my-6+w);c.quadraticCurveTo(mx-30,my-28,mx,my-22);},3);}
  if(o.k==='tenali')for(const d of [-1,1]){c.save();if(W<1)c.globalAlpha*=cl((W-.55)/.4);c.strokeStyle=M;c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(mx,my-16);c.quadraticCurveTo(mx+d*24,my-20,mx+d*40,my-14);c.quadraticCurveTo(mx+d*58,my-18,mx+d*48,my-34);c.stroke();c.restore();}
  if(o.k==='patla'){for(let i=-1;i<2;i++)line(c,[[mx+i*9,b*.95],[mx+i*6,b*.95+(o.geela?26:16)]],6,M);}
  if(o.geela)for(let i=0;i<5;i++){const v=(t*1.3+i*.21)%1;c.save();c.globalAlpha=1-v*v;gol(c,en('#FFFFFF','#8FE6F2'),-a*.9+i*a*.45,b*(.35+rnd(i,2)*.5)+v*90,5,9,2);c.restore();}
  if(o.phool){const q=o.phool;line(c,[[0,-b*1.02],[6,-b*1.02-50*q]],12);line(c,[[0,-b*1.02],[6,-b*1.02-50*q]],7,'#18A35B');patta(c,3,-b*1.02-22*q,38*q,-.5);phool(c,6,-b*1.02-62*q,40*q,t*.4,'#F05FA0',7);}
  c.restore();}
const B:Record<Kaun,{w:number,b:number,sh:number,hem:number,day:string,day2:string}>={tenali:{w:50,b:62,sh:-212,hem:-70,day:'#FFB52E',day2:'#FFF3DC'},mota:{w:84,b:122,sh:-186,hem:-62,day:'#E8364F',day2:'#FFF3DC'},patla:{w:36,b:38,sh:-262,hem:-104,day:'#18A35B',day2:'#FFD9A0'},patni:{w:44,b:84,sh:-196,hem:-20,day:'#18A35B',day2:'#E8364F'}};
export type Jan=Sir&{L:V,R:V,bL?:number,bR?:number,lean?:number,squash?:number,ph?:number,arms?:boolean,sit?:boolean,tang?:boolean};/* tang false: no legs, for somebody behind a box */
export const kandha=(k:Kaun)=>B[k].sh;
/** whole figure, foot at x,y */
export function jan(c:C2,x:number,y:number,s:number,o:Jan){const P=B[o.k],q=o.squash??0;c.save();c.translate(x,y);c.scale(s,s);if(q)c.scale(1/Math.sqrt(1-q),1-q);c.rotate(o.lean??0);
  if(o.k!=='patni'&&o.tang!==false)for(const d of [-1,1]){const f=o.ph===undefined?0:Math.sin(o.ph+(d>0?Math.PI:0)),u=o.ph===undefined?0:Math.max(0,Math.cos(o.ph+(d>0?Math.PI:0)));const X=d*P.w*.45;if(o.sit){limb(c,[X,P.hem-6],[X+d*50,P.hem-30],[X+d*70,-14],24,en(S2,P.day2));gol(c,en('#CDD4E0','#D2935F'),X+d*78,-8,24,12,5);}else{limb(c,[X,P.hem-10],[X+f*26+d*6,P.hem*.55],[X+f*48,-20-u*30],o.k==='patla'?17:26,en(S2,P.day2));gol(c,en('#CDD4E0','#D2935F'),X+f*48+6,-9-u*30,24,11,5);}}
  kat(c,en(o.k==='tenali'?S:S2,P.day),()=>{c.moveTo(-P.w,P.sh);c.quadraticCurveTo(0,P.sh-16,P.w,P.sh);c.bezierCurveTo(P.w*1.2,P.sh*.7,P.b,P.sh*.62,P.b,P.hem-14);c.quadraticCurveTo(0,P.hem+16,-P.b,P.hem-14);c.bezierCurveTo(-P.b,P.sh*.62,-P.w*1.2,P.sh*.7,-P.w,P.sh);},6);
  c.save();c.beginPath();c.rect(-P.b+8,P.sh+16,P.b*2-16,P.hem-P.sh-30);c.clip();if(o.k==='mota'||o.k==='patla')for(let i=0;i<6;i++)line(c,[[-P.b,P.sh+24+i*26],[0,P.sh+34+i*26],[P.b,P.sh+24+i*26]],9,en('#30333F','#2B1E4A'));else for(let i=0;i<9;i++)phool(c,-P.b*.6+(i%3)*P.b*.6,P.sh+34+(i/3|0)*46,11,0,'#FFFFFF');c.restore();
  if(o.k==='tenali'){limb(c,[-P.w*.8,P.sh+4],[10,P.sh*.7],[P.b*.7,P.hem-10],20,en(S3,'#1478A8'));}if(o.k==='patni')line(c,[[-P.w*.6,P.sh+4],[P.b*.7,P.hem-34]],15,en(S3,P.day2));
  c.save();c.translate(0,P.sh-R[o.k][1]*.86-(o.k==='patla'?16:0));if(o.k==='patla')limb(c,[0,70],[0,80],[0,90],24,en('#CDD4E0','#D2935F'));sir(c,o);c.restore();
  if(o.arms!==false)for(const [d,h,b] of [[-1,o.L,o.bL??18],[1,o.R,o.bR??-18]] as [number,V,number][])baazu(c,[d*P.w*.9,P.sh+16],h,b,o.k);
  c.restore();}
/** arm in the figure's own units */
export function baazu(c:C2,a:V,h:V,b:number,k:Kaun,w=k==='patla'?15:k==='mota'?26:20){const mx=(a[0]+h[0])/2,my=(a[1]+h[1])/2,dx=h[0]-a[0],dy=h[1]-a[1],d=Math.hypot(dx,dy)||1,e:V=[mx-dy/d*b,my+dx/d*b],m:V=[(a[0]+2*e[0]+h[0])/4,(a[1]+2*e[1]+h[1])/4],sk=en('#CDD4E0','#D2935F');limb(c,a,e,h,w,sk);limb(c,a,[(a[0]+e[0])/2,(a[1]+e[1])/2],m,w*1.35,en(k==='tenali'?S:S2,B[k].day));gol(c,sk,h[0],h[1],w*.8,w*.8,5);}
/** poured water as silver threads from a to b, u: 0..1 how far it has come */
export function dhaar(c:C2,a:V,b:V,up:number,u:number,t:number,w=1){for(let j=0;j<7;j++){const p:number[][]=[];for(let i=0;i<=18;i++){const v=i/18*u;p.push([lerp(a[0],b[0],v)+(j-3)*v*20*w,lerp(a[1],b[1],v)-4*up*v*(1-v)+(j-3)*(6+v*12)*w+Math.sin(v*9+t*20+j)*4]);}line(c,p,(j%2?7:11)*w,en(j%2?'#FFFFFF':S2,j%2?'#FFFFFF':'#5FD0E6'));}for(let i=0;i<14;i++){const v=u*(.4+.6*rnd(i,3)),q=rnd(i,4)-.5;gol(c,en('#FFFFFF','#BFF3FA'),lerp(a[0],b[0],v)+q*70*w,lerp(a[1],b[1],v)-4*up*v*(1-v)+(rnd(i,5)-.7)*120*w*v,6*w,8*w,2);}}
/** water running along the ground, like a snake */
export function naali(c:C2,p:V[],u:number,t:number,w=26){const q:number[][]=[],n=p.length-1;for(let i=0;i<=40;i++){const v=i/40*u*n,k=Math.min(n-1,Math.floor(v)),f=v-k;const s=f*f*(3-2*f);q.push([lerp(p[k][0],p[k+1][0],f),lerp(p[k][1],p[k+1][1],s)+Math.sin(v*6-t*9)*5]);}line(c,q,w+8,en('#3A4152','#0E5A78'));line(c,q,w,en(S2,'#3DB7DE'));c.save();c.setLineDash([26,34]);c.lineDashOffset=-t*220;line(c,q,w*.3,'#FFFFFF');c.restore();}
export function mendhak(c:C2,x:number,y:number,s:number,t:number,op=0,fula=0){c.save();c.translate(x,y);c.scale(s,s);const f=en(S,'#5FCB4A');for(const d of [-1,1]){gol(c,f,d*44,-14,30,18,5,d*.5);line(c,[[d*52,-2],[d*70,2]],9,f);}gol(c,f,0,-34,50,38,5);for(const d of [-1,1]){gol(c,f,d*26,-70,18,18,5);gol(c,'#FFFFFF',d*26,-72,12,12,3);oval(c,d*26,-70,6,7,K);}gol(c,en('#FFFFFF','#EAF7B0'),0,-18,22+18*fula,14+18*fula,4);if(op>.1)gol(c,K,0,-42,24,4+10*op,3);else line(c,[[-26,-44],[0,-38],[26,-44]],5);c.restore();}
