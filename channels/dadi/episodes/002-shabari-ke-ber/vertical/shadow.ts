// Shadow-play world of this story: ber, puppets, ashram.
import {COL,cl,eo,back,lerp,rnd} from '../kit';
import {mc,ln,SILVER} from './people';
type C2=CanvasRenderingContext2D;type V=[number,number];
export const DK='#2A0E26';
export const dot=(c:C2,x:number,y:number,r:number,f:string)=>{if(r<=0)return;c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill();};
export const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill();};
/** a ber; bite 0..1 */
export function ber(c:C2,x:number,y:number,r:number,bite=0,ripe=1,rot=0){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(r/50,r/50);
  const body=()=>{c.beginPath();c.ellipse(0,0,50,45,0,0,7);};
  c.save();if(bite>0){for(const [a,b,q] of [[44,-24,29],[50,8,19]]){c.beginPath();c.rect(-90,-90,180,180);c.moveTo(a+q*bite,b);c.arc(a,b,q*bite,0,Math.PI*2);c.clip('evenodd');}}
  body();c.save();c.clip();c.fillStyle=mc('#8DA83A','#D23A1E',ripe);c.fillRect(-60,-60,120,120);c.globalAlpha=.5;oval(c,-14,22,46,30,mc('#5E7A22','#8E1A14',ripe));c.globalAlpha=1;oval(c,20,-26,30,18,mc('#C5D65A','#FF7A3C',ripe),-.4);
  if(bite>0){dot(c,44,-24,41*bite,'#FFF3C4');dot(c,50,8,31*bite,'#FFF3C4');}
  c.restore();c.globalAlpha=.75;oval(c,-22,-20,12,7,'#FFFFFF',-.6);c.globalAlpha=1;c.restore();
  ln(c,[[-6,-44],[-12,-62]],7,'#5E3A1E');c.restore();
}
export function flower(c:C2,x:number,y:number,r:number,wilt=0,k=0){for(let i=0;i<7;i++){const a=i*.9+k;dot(c,x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6+wilt*r*.3,r*.46*(1-.35*wilt),mc(k%2?'#FFB31F':'#FF7A2E','#8A5A3A',wilt));}dot(c,x,y,r*.4*(1-.2*wilt),mc('#E85A14','#6A4028',wilt));}
/** leaf bowl with n berries */
export function bowl(c:C2,x:number,y:number,s:number,n:number,bitten=1){c.save();c.translate(x,y);c.scale(s,s);
  oval(c,0,-26,104,24,'#2E5A22');for(let i=0;i<n;i++){const row=i<5?0:i<9?1:2,j=i<5?i:i<9?i-5:i-9,w=row===0?5:row===1?4:2;ber(c,(j-(w-1)/2)*38,-38-row*30,23,bitten,1,i*1.3);}
  c.fillStyle='#4F8A2E';c.beginPath();c.moveTo(-108,-30);c.quadraticCurveTo(-70,34,0,36);c.quadraticCurveTo(70,34,108,-30);c.quadraticCurveTo(0,8,-108,-30);c.fill();
  for(let i=-2;i<=2;i++)ln(c,[[i*36,-14+Math.abs(i)*-3],[i*22,28-Math.abs(i)*7]],4,'#2E5A22');c.restore();}
export type Fig={skin:string,robe:string,trim:string,hair:string,bun?:'back'|'top',beard?:boolean,halo?:number,bow?:boolean,saree?:boolean,stoop?:number,h1:V,h2:V,sit?:boolean,shut?:boolean,smile?:number,walk?:number,garland?:boolean,nod?:number,bangle?:boolean};
/** cut-out puppet in profile, facing right (dir 1) or left (-1); about 300 units tall, origin on the ground */
export function fig(c:C2,x:number,y:number,s:number,dir:number,o:Fig){
  c.save();c.translate(x,y);c.scale(s*dir,s);c.lineJoin='round';
  const w=o.walk===undefined?0:Math.sin(o.walk);if(o.walk!==undefined)c.translate(0,-Math.abs(w)*6);
  const st=o.stoop??0,E=DK;
  if(o.sit)c.translate(0,84);
  const outline=(f:string)=>{c.fillStyle=f;c.fill();c.strokeStyle=E;c.lineWidth=6;c.stroke();};
  const arm=(sh:V,h:V,b:number)=>{const mx=(sh[0]+h[0])/2,my=(sh[1]+h[1])/2,dx=h[0]-sh[0],dy=h[1]-sh[1],d=Math.hypot(dx,dy)||1,e:V=[mx-dy/d*b,my+dx/d*b];
    for(const [l,k] of [[27,E],[17,o.skin]] as [number,string][]){c.strokeStyle=k;c.lineWidth=l;c.lineCap='round';c.beginPath();c.moveTo(sh[0],sh[1]);c.quadraticCurveTo(e[0],e[1],h[0],h[1]);c.stroke();}
    dot(c,h[0],h[1],14,E);dot(c,h[0],h[1],10,o.skin);if(o.bangle!==false)dot(c,lerp(e[0],h[0],.72),lerp(e[1],h[1],.72),7,COL.yellow);};
  if(o.halo)for(const [r,a] of [[92,.3],[70,.55]]){c.globalAlpha=a*o.halo;dot(c,10+st*90,-262+st*30,r,'#FFF1B0');c.globalAlpha=1;}
  // legs
  if(!o.sit&&!o.saree){for(const d of [-1,1]){const f=w*d*30;ln(c,[[d*8,-60],[d*12+f,-8]],26,E);ln(c,[[d*8,-60],[d*12+f,-10]],16,o.skin);oval(c,d*12+f+9,-5,20,9,E);}}
  // lower cloth
  if(!o.sit){c.beginPath();c.moveTo(-32,-140);c.lineTo(32,-140);if(o.saree){c.quadraticCurveTo(48,-60,56+w*9,-4);c.lineTo(-58+w*9,-4);c.quadraticCurveTo(-48,-70,-32,-140);}else{c.quadraticCurveTo(46,-90,40+w*14,-38);c.lineTo(-40+w*14,-38);c.quadraticCurveTo(-44,-90,-32,-140);}c.closePath();outline(o.robe);
    const hy=o.saree?-18:-50;ln(c,[[-48+w*9,hy],[48+w*9,hy]],9,o.trim);for(let i=-1;i<=1;i++)ln(c,[[i*12,-128],[i*24+w*9,hy-14]],3.5,E);
    if(o.saree)for(let i=0;i<9;i++)dot(c,-44+i*11+w*7,-38-(i%2)*16,3.6,'#FFE9A0');}
  // upper body leans from the hip
  c.save();c.translate(0,-135);c.rotate(st);c.translate(0,135);
  if(o.bow){c.strokeStyle=E;c.lineWidth=13;c.beginPath();c.arc(8,-170,112,Math.PI*.62,Math.PI*1.42);c.stroke();c.strokeStyle='#E8A21A';c.lineWidth=7;c.stroke();const a=(q:number):V=>[8+112*Math.cos(q),-170+112*Math.sin(q)];ln(c,[a(Math.PI*.62),a(Math.PI*1.42)],3,'#FFF1B0');
    for(let i=0;i<3;i++)ln(c,[[-26-i*7,-205],[-42-i*9,-256]],5,i%2?'#E8A21A':E);}
  arm([10,-205],o.h2,-16);
  c.beginPath();c.moveTo(-34,-134);c.quadraticCurveTo(-42,-200,-24,-222);c.quadraticCurveTo(6,-234,28,-218);c.quadraticCurveTo(42,-180,34,-134);c.closePath();outline(o.saree||o.beard?o.robe:o.skin);
  if(o.saree){c.strokeStyle=o.trim;c.lineWidth=9;c.beginPath();c.moveTo(-20,-218);c.quadraticCurveTo(20,-180,30,-138);c.stroke();}
  else{c.strokeStyle=o.trim;c.lineWidth=15;c.beginPath();c.moveTo(-22,-216);c.quadraticCurveTo(6,-190,26,-140);c.stroke();}
  if(o.garland)for(let i=0;i<9;i++){const q=i/8;dot(c,lerp(-14,26,q)+Math.sin(q*3.14)*8,-222+Math.sin(q*Math.PI)*62,7,i%2?'#FFB31F':'#FF7A2E');}
  // head
  c.save();c.translate(6,-226);c.rotate((o.nod??0)-st*.6);
  c.strokeStyle=E;c.lineWidth=24;c.lineCap='butt';c.beginPath();c.moveTo(0,8);c.lineTo(0,-14);c.stroke();c.strokeStyle=o.skin;c.lineWidth=15;c.stroke();
  if(o.bun==='top'){dot(c,-4,-80,19,E);dot(c,-4,-80,14,o.hair);ln(c,[[-17,-68],[9,-68]],6,COL.yellow);}else{dot(c,-40,-40,22,E);dot(c,-40,-40,17,o.hair);}
  c.beginPath();c.moveTo(-28,-20);c.quadraticCurveTo(-40,-72,2,-74);c.quadraticCurveTo(32,-72,32,-44);c.lineTo(44,-30);c.lineTo(33,-24);c.quadraticCurveTo(36,-14,28,-8);c.quadraticCurveTo(8,6,-14,-6);c.closePath();outline(o.skin);
  c.fillStyle=o.hair;c.beginPath();c.moveTo(-31,-14);c.quadraticCurveTo(-42,-76,2,-77);c.quadraticCurveTo(32,-75,33,-52);c.quadraticCurveTo(10,-62,-4,-46);c.quadraticCurveTo(-14,-30,-16,-14);c.closePath();c.fill();
  if(o.beard){c.fillStyle=o.hair;c.beginPath();c.moveTo(-14,-16);c.quadraticCurveTo(10,-8,33,-22);c.quadraticCurveTo(38,20,14,52);c.quadraticCurveTo(-10,20,-14,-16);c.fill();}
  if(o.shut){c.strokeStyle=E;c.lineWidth=4.5;c.lineCap='round';c.beginPath();c.arc(18,-44,8,.2,Math.PI-.2);c.stroke();}else{oval(c,18,-41,9.5,6,'#FFFFFF');dot(c,20,-41,4.6,E);}
  ln(c,[[8,-54],[28,-54]],4,E);if(!o.beard){c.strokeStyle='#5A1020';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(16,-15);c.quadraticCurveTo(25,-15+8*(o.smile??1),32,-17);c.stroke();}
  if(o.saree)dot(c,29,-59,4,COL.coral);else if(!o.beard)ln(c,[[27,-66],[28,-56]],4.5,COL.yellow);
  dot(c,-13,-27,5,COL.yellow);c.restore();
  if(o.sit){c.save();c.translate(0,-135);c.rotate(-st);c.translate(0,135);c.beginPath();c.ellipse(8,-114,90,30,0,0,7);outline(o.robe);c.strokeStyle=o.trim;c.lineWidth=7;c.beginPath();c.ellipse(8,-114,76,19,0,.3,Math.PI-.3);c.stroke();c.restore();}
  arm([-6,-205],o.h1,16);c.restore();c.restore();
}
export const shabari=(age:number,o:Partial<Fig>):Fig=>({skin:'#A8623A',robe:'#C9402A',trim:'#FFD21F',hair:mc('#1A0A14',SILVER,age),saree:true,bun:'back',stoop:.2*age,h1:[44,-140],h2:[52,-150],...o});
export const RAM:Partial<Fig>={skin:'#4C6FC4',robe:'#FFC21F',trim:'#E2571E',hair:'#1A0A14',bun:'top'};
export const LAK:Partial<Fig>={skin:'#C98550',robe:'#E2571E',trim:'#FFD21F',hair:'#1A0A14',bun:'top'};
export const GURU:Partial<Fig>={skin:'#A8623A',robe:'#E8892A',trim:'#FFF1B0',hair:'#F4EFE6',bun:'top',beard:true,saree:true};
export function tree(c:C2,x:number,h:number,r:number,col:string,t:number,k:number){ln(c,[[x,10],[x+Math.sin(k)*12,-h]],r*.26,col);for(let i=0;i<9;i++){const a=i*.72+k;dot(c,x+Math.cos(a)*r*.75+Math.sin(t*.9+i+k)*5,-h-r*.3+Math.sin(a)*r*.5,r*(.42+.12*rnd(i,k)),col);}}
export const TB:V[]=[[-70,-330],[-25,-372],[28,-350],[72,-318],[-48,-285],[8,-300],[52,-272],[-90,-300]];
export function berTree(c:C2,x:number,t:number,gone:number){ln(c,[[x,5],[x-8,-120],[x+4,-250]],24,'#4A2418');ln(c,[[x-6,-150],[x-60,-280]],13,'#4A2418');ln(c,[[x-2,-180],[x+62,-290]],13,'#4A2418');
  for(let i=0;i<13;i++){const a=i*.485;dot(c,x+Math.cos(a)*92+Math.sin(t+i)*4,-318+Math.sin(a)*58,42,i%2?'#2E5A22':'#3F7228');}dot(c,x,-318,72,'#3F7228');
  TB.forEach((p,i)=>{if(i>=gone)ber(c,x+p[0]+Math.sin(t+i)*4,p[1]+8,15,0,1,i);});}
export function hut(c:C2,x:number,t:number,n:number[],wilt:number){
  c.fillStyle='#7A3A22';c.fillRect(x-120,-190,240,195);c.strokeStyle=DK;c.lineWidth=7;c.strokeRect(x-120,-190,240,195);
  c.fillStyle='#FFD98A';c.beginPath();c.moveTo(x-44,5);c.lineTo(x-44,-110);c.arc(x,-110,44,Math.PI,0);c.lineTo(x+44,5);c.fill();c.stroke();
  c.fillStyle='#B8822E';c.beginPath();c.moveTo(x-170,-168);c.lineTo(x-20,-330);c.lineTo(x+20,-330);c.lineTo(x+170,-168);c.closePath();c.fill();c.stroke();for(let i=-5;i<=5;i++)ln(c,[[x+i*4,-322],[x+i*29,-174]],4,'#7A5218');
  ln(c,[[x+20,-330],[x+20,-392]],6,DK);c.fillStyle='#FF7A2E';c.beginPath();c.moveTo(x+20,-392);c.lineTo(x+80+Math.sin(t*3)*6,-374);c.lineTo(x+20,-352);c.fill();
  for(let i=0;i<7;i++){const q=i/6,p=back(cl(n[i]));if(p>0)flower(c,x-104+208*q,-168+Math.sin(q*Math.PI)*46+wilt*8,17*p,wilt,i);}
}
