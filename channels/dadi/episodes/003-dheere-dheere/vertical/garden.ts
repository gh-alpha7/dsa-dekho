// Garden things for this episode: mango tree, clay pots, the stone under the soil, powder drawing.
import {COL,cl,eo,back,lerp,rnd} from '../kit';
type C2=CanvasRenderingContext2D;
export const LEAF='#2F7A3A',LEAF2='#4C9A3F',LEAF3='#1F5C33',CLAY='#C4602F',CLAY2='#9A4420',WATER='#5BB9E8',SOIL='#5A3220',BARK='#6B4028';
export const oval=(c:C2,x:number,y:number,a:number,b:number,f:string,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fill();};
export const ln=(c:C2,p:number[][],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();};
/** mango, stalk at x,y */
export function mango(c:C2,x:number,y:number,s:number,rot=0,a='#FFB31F',b='#FF6A3A'){if(s<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);ln(c,[[0,-22],[0,0]],5,LEAF3);
  c.beginPath();c.moveTo(0,-2);c.bezierCurveTo(34,-6,44,34,26,58);c.bezierCurveTo(12,78,-10,76,-22,58);c.bezierCurveTo(-42,30,-30,-2,0,-2);c.closePath();c.fillStyle=a;c.fill();c.save();c.clip();c.globalAlpha=.65;oval(c,-20,14,28,34,b,.4);c.globalAlpha=.6;oval(c,14,26,6,14,'#FFF3B8',-.2);c.restore();c.restore();}
const leaf=(c:C2,x:number,y:number,l:number,r:number,f:string)=>{c.save();c.translate(x,y);c.rotate(r);c.fillStyle=f;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.5,-l*.2,l,0);c.quadraticCurveTo(l*.5,l*.2,0,0);c.fill();c.restore();};
/** whole mango tree, foot at x,g. k 0..1 = sapling to giant; fruit 0..1 */
export function mangoTree(c:C2,x:number,g:number,k:number,t:number,fruit=1){
  const H=lerp(90,700,k),W=lerp(5,72,k*k*.4+k*.6),R=lerp(40,330,k);c.save();c.translate(x,g);
  const sw=Math.sin(t*1.1)*lerp(5,8,k);
  c.fillStyle=BARK;c.beginPath();c.moveTo(-W*1.5,6);c.quadraticCurveTo(-W*.7,-H*.12,-W*.62,-H*.55);c.lineTo(-W*.2+sw*.4,-H);c.lineTo(W*.3+sw*.4,-H);c.lineTo(W*.62,-H*.55);c.quadraticCurveTo(W*.7,-H*.12,W*1.6,6);c.closePath();c.fill();
  if(k>.35)for(const [a,b,d] of [[-.95,-1.02,.45],[.95,-1.05,.45],[-.5,-1.3,.5],[.55,-1.32,.5]] as number[][])ln(c,[[0,-H*d-H*.1],[a*R*.55,-H*.72*(-b)],[a*R*.9+sw,-H*-b*.92]],W*.5,BARK);
  if(k>.35)for(let i=0;i<7;i++)ln(c,[[-W*.4+i*W*.13,-H*(.1+rnd(i)*.3)],[-W*.36+i*W*.12,-H*(.2+rnd(i)*.32)]],4,'#54301D');
  if(k<.16){for(let i=0;i<9;i++){const u=i/9;leaf(c,sw*u,-H*(.35+.65*u),R*(1.1-.3*u),(i%2?-.5:Math.PI+.5)+Math.sin(t*2+i)*.08,i>6?'#C9653F':i%3?LEAF2:LEAF);}}
  else{const cy=-H*1.02;
    for(const [f,q,o] of [[LEAF3,1,0],[LEAF,.9,1],[LEAF2,.72,2]] as [string,number,number][]){c.fillStyle=f;c.beginPath();for(let i=0;i<11;i++){const a=i*.571+o*.5,rr=R*q*(.78+.2*rnd(i,o));const px=Math.cos(a)*rr*1.15+sw,py=cy+Math.sin(a)*rr*.62-o*R*.07;c.moveTo(px+R*.36*q,py);c.arc(px,py,R*.36*q,0,7);}c.fill();oval(c,sw,cy-o*R*.05,R*q*1.05,R*q*.62,f);}
    for(let i=0;i<70;i++){const a=rnd(i,1)*6.28,r=Math.sqrt(rnd(i,2));leaf(c,Math.cos(a)*r*R*1.3+sw,cy+Math.sin(a)*r*R*.78,R*.13,1.2+rnd(i,3)*1.2+Math.sin(t*1.7+i)*.1,[LEAF,LEAF2,LEAF3][i%3]);}
    for(let i=0;i<15;i++){const a=i*2.4,r=Math.sqrt((i+1)/16);const f=back(cl(fruit*1.8-i*.05));if(fruit>0)mango(c,Math.cos(a)*r*R*1.2+sw,cy+R*.12+Math.sin(a)*r*R*.62,f*R/330*.8,Math.sin(t*1.6+i)*.1);}}
  c.restore();
}
/** round water pot, base at 0,0 */
export function matka(c:C2,x:number,y:number,s:number,rot=0,col=CLAY){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
  c.fillStyle=col;c.beginPath();c.ellipse(0,-62,72,62,0,0,7);c.fill();c.fillRect(-30,-142,60,30);c.fillStyle=CLAY2;c.beginPath();c.roundRect(-44,-150,88,18,9);c.fill();
  c.strokeStyle=COL.cream;c.lineWidth=6;c.beginPath();for(let i=0;i<=12;i++){const X=-66+i*11;c.lineTo(X,-66+(i%2?-9:9));}c.stroke();c.globalAlpha=.3;oval(c,-32,-84,12,22,'#FFFFFF',.4);c.restore();}
/** flower pot seen from the front, foot at x,y, about 360 wide and 270 high. The inside (water, boat, sprout) is drawn by `inside` between back rim and front */
export function pot(c:C2,x:number,y:number,s:number,rot:number,inside?:(c:C2)=>void){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
  oval(c,0,-262,186,40,CLAY2);oval(c,0,-258,164,31,SOIL);if(inside){c.save();c.beginPath();c.rect(-420,-900,840,642);c.ellipse(0,-258,164,31,0,0,Math.PI);c.clip();inside(c);c.restore();}
  c.fillStyle=CLAY;c.beginPath();c.moveTo(-168,-222);c.lineTo(-118,0);c.quadraticCurveTo(0,20,118,0);c.lineTo(168,-222);c.closePath();c.fill();
  c.beginPath();c.moveTo(-190,-262);c.ellipse(0,-262,190,42,0,Math.PI,0,true);c.lineTo(182,-206);c.ellipse(0,-206,182,40,0,0,Math.PI);c.closePath();c.moveTo(-166,-262);c.ellipse(0,-262,166,31,0,Math.PI,0,true);c.fillStyle='#D9743C';c.fill('evenodd');
  c.fillStyle=COL.cream;for(let i=0;i<9;i++){const u=(i-4)/4;c.save();c.translate(u*112,-108+18*(1-u*u));c.beginPath();c.moveTo(0,-20);c.lineTo(13,0);c.lineTo(0,20);c.lineTo(-13,0);c.fill();c.restore();}
  c.globalAlpha=.14;c.fillStyle='#000';c.beginPath();c.moveTo(168,-222);c.lineTo(118,0);c.quadraticCurveTo(90,8,60,11);c.lineTo(96,-190);c.closePath();c.fill();c.restore();}
export function boat(c:C2,x:number,y:number,s:number,rot:number){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.fillStyle='#FFFFFF';c.beginPath();c.moveTo(-70,-26);c.lineTo(70,-26);c.lineTo(42,16);c.lineTo(-42,16);c.closePath();c.fill();c.fillStyle='#E4E8F4';c.beginPath();c.moveTo(-34,-26);c.lineTo(0,-84);c.lineTo(34,-26);c.closePath();c.fill();c.fillStyle='#CBD2E6';c.beginPath();c.moveTo(0,-84);c.lineTo(34,-26);c.lineTo(0,-26);c.closePath();c.fill();c.restore();}
/** small reddish sprout, foot at 0,0. k 0..1 */
export function sprout(c:C2,k:number,t:number){if(k<=0)return;const h=150*back(k),w=Math.sin(t*3)*6;c.save();c.strokeStyle='#A8503A';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(0,8);c.quadraticCurveTo(-14,-h*.5,w,-h);c.stroke();
  const q=back(cl(k*1.6-.6));for(const [r,l,f] of [[-.45,1,'#D9643F'],[Math.PI+.45,1,'#C9553A'],[-1.15,.8,'#E88A5A'],[Math.PI+1.2,.78,'#B9C25A']] as [number,number,string][])leaf(c,w,-h,112*l*q,r+Math.sin(t*2.4+l*9)*.06,f);c.restore();}
/** charpai, middle of the seat at x,y */
export function charpai(c:C2,x:number,y:number,s:number){c.save();c.translate(x,y);c.scale(s,s);for(const d of [-1,1]){ln(c,[[d*205,-14],[d*205,120]],22,'#7A4526');ln(c,[[d*165,-30],[d*165,66]],18,'#5E3420');}
  c.fillStyle='#F2D9A8';c.beginPath();c.moveTo(-180,-38);c.lineTo(180,-38);c.lineTo(222,12);c.lineTo(-222,12);c.closePath();c.fill();for(let i=0;i<13;i++)ln(c,[[-168+i*28,-36],[-204+i*34,10]],4,'#D2A968');for(let i=0;i<4;i++)ln(c,[[-184-i*11,-28+i*12],[184+i*11,-28+i*12]],4,'#D2A968');ln(c,[[-224,14],[224,14]],20,'#8A5130');c.restore();}
/** mango stone cut open. o 0..1 = halves apart, root 0..1, wet 0..1 = swelling */
export function stone(c:C2,x:number,y:number,s:number,o:number,root:number,wet:number,t:number){c.save();c.translate(x,y);c.scale(s,s);
  if(root>0){const pts:number[][]=[];const L=340*root;for(let i=0;i<=26;i++){const u=i/26*L;pts.push([10+Math.sin(u*.021)*26,42+u]);}
    pts.forEach((p,i)=>{if(i>3&&i%3===0&&i<24){const l=Math.min(1,(26-i)/9)*(50+rnd(i)*36)*cl(root*2-.3);for(const d of [-1,1])ln(c,[p,[p[0]+d*l*.6,p[1]+l*.25],[p[0]+d*l,p[1]+l*.5+Math.sin(t*2+i)*3]],5,'#EAD9B8');}});
    for(let i=1;i<pts.length;i++)ln(c,[pts[i-1],pts[i]],lerp(22,8,i/26),'#FFF6E0');}
  const g=1+.09*wet+.02*Math.sin(t*3);c.scale(g,g);if(o>0)oval(c,0,4,122,48,'#F4E3B4');if(o>0){c.strokeStyle='#D9BE80';c.lineWidth=4;c.beginPath();c.moveTo(-104,4);c.quadraticCurveTo(0,14,104,2);c.stroke();}
  for(const d of [-1,1]){c.save();c.translate(0,d*o*30);c.rotate(d*-o*.12);c.beginPath();c.moveTo(-150,0);c.bezierCurveTo(-120,d*72,100,d*86,150,0);c.bezierCurveTo(90,-d*6*(1-o)+d*o*18,-90,-d*6*(1-o)+d*o*18,-150,0);c.closePath();c.fillStyle=d<0?'#DDAA5C':'#C48F45';c.fill();
    c.strokeStyle='#A87430';c.lineWidth=4;c.lineCap='round';for(let i=0;i<9;i++){c.beginPath();c.moveTo(-112+i*28,d*(16+o*8));c.quadraticCurveTo(-106+i*28,d*36,-98+i*26,d*(48-Math.abs(i-4)*4));c.stroke();}
    for(let i=0;i<9;i++)ln(c,[[-110+i*27,d*(58-Math.abs(i-4)*5)],[-118+i*29,d*(74-Math.abs(i-4)*6)]],3,'#DDAA5C');c.restore();}
  c.restore();}
/** powder line: solid core with loose grains beside it */
export function pw(c:C2,p:number[][],w:number,col:string,u=1,seed=0){if(u<=0)return;let L=0;const d=p.map((q,i)=>i?(L+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1])):0),m=L*cl(u);const out:number[][]=[p[0]];for(let i=1;i<p.length;i++){if(d[i]<=m)out.push(p[i]);else{const f=(m-d[i-1])/(d[i]-d[i-1]);if(f>0)out.push([lerp(p[i-1][0],p[i][0],f),lerp(p[i-1][1],p[i][1],f)]);break;}}
  ln(c,out,w,col);c.fillStyle=col;for(let i=0;i<out.length*3;i++){const q=out[Math.floor(rnd(i,seed)*out.length)],a=rnd(i,seed+1)*6.3,r=w*(.6+rnd(i,seed+2)*.9);c.fillRect(q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r,3.5,3.5);}}
/** powder tree inside a circle of about r 140, middle 0,0 */
export function powderTree(c:C2,u:number,green:number,fruit:number,t:number){
  const B:[number[][],number][]=[[[[0,130],[-6,70],[4,20],[0,-20]],20],[[[0,30],[-40,-10],[-70,-50]],12],[[[2,20],[44,-16],[78,-46]],12],[[[0,-10],[-22,-60],[-30,-104]],11],[[[0,-16],[26,-62],[34,-108]],11],[[[-40,-10],[-78,-14],[-110,-6]],8],[[[44,-16],[84,-10],[112,2]],8]];
  B.forEach(([p,w],i)=>pw(c,p,w,'#C98A56',cl(u*2.4-i*.22),i));
  const tips=[[-70,-50],[78,-46],[-30,-104],[34,-108],[-110,-6],[112,2],[0,-70],[-74,-88],[80,-86],[-46,-26],[50,-28],[2,-118]];
  tips.forEach((q,i)=>{const k=back(cl(green*1.9-i*.07));if(k>0)for(let j=0;j<4;j++){const a=j*1.57+i*.7;leaf(c,q[0],q[1],32*k,a,j%2?'#7ED957':'#3DB54A');}});
  tips.forEach((q,i)=>{const k=back(cl(fruit*1.9-i*.07));if(k>0)mango(c,q[0],q[1]-4,.5*k*(1+.05*Math.sin(t*4+i)),0,'#FFC21F','#FF7A3A');});}
export const eoo=eo;
