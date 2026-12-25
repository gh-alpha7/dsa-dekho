// The world of the aarti: pictures made only of small burning lamps on a deep blue night.
// A drawing is a list of SVG paths; each path is walked once and a lamp is put down every few units. They light up in that order.
import {cl,lerp,rnd,back} from '../kit';
type C2=CanvasRenderingContext2D;
export const R={sona:'#FFC23C',laal:'#FF6A3D',neel:'#63C9FF',hara:'#6BEA92',safed:'#FFF3D0',gulabi:'#FF8FB8',jamun:'#B99BFF'};
const SP:Record<string,HTMLCanvasElement>={};
/** one lamp with its glow, drawn once per colour */
function lamp(f:string){if(SP[f])return SP[f];const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d')!;const h=[1,3,5].map(i=>parseInt(f.slice(i,i+2),16)).join(',');g.translate(64,64);const q=g.createRadialGradient(0,0,2,0,0,62);q.addColorStop(0,`rgba(${h},.85)`);q.addColorStop(.3,`rgba(${h},.3)`);q.addColorStop(1,`rgba(${h},0)`);g.fillStyle=q;g.fillRect(-64,-64,128,128);
  const fl=(m:number,c:string)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,-26*m);g.bezierCurveTo(17*m,-4*m,14*m,16*m,0,17*m);g.bezierCurveTo(-14*m,16*m,-17*m,-4*m,0,-26*m);g.fill();};fl(1,f);fl(.62,'#FFF6D8');return SP[f]=k;}
export const deep1=(c:C2,x:number,y:number,r:number,f:string,a=1)=>{if(r<=0||a<=0)return;c.globalAlpha=a;c.drawImage(lamp(f),x-r*2.6,y-r*2.6,r*5.2,r*5.2);c.globalAlpha=1;};
export type Path=[string,string,number?];/* path, colour, step */
export type Pts={x:number,y:number,f:string,k:number}[];
const NS='http://www.w3.org/2000/svg';
export function sample(P:Path[],step=22):Pts{const o:Pts=[];for(const [d,f,st] of P){const e=document.createElementNS(NS,'path') as SVGPathElement;e.setAttribute('d',d);const L=e.getTotalLength(),n=Math.max(1,Math.round(L/(st??step)));let px=1e9,py=1e9;for(let i=0;i<=n;i++){const p=e.getPointAtLength(L*i/n);if(Math.hypot(p.x-px,p.y-py)<4)continue;px=p.x;py=p.y;o.push({x:p.x,y:p.y,f,k:o.length});}}return o;}
/** lamps inside a letter */
export function letter(s:string,font:string,size:number,step:number,f:(x:number,y:number)=>string):Pts{const k=document.createElement('canvas');k.width=k.height=1000;const g=k.getContext('2d',{willReadFrequently:true})!;g.font=`${font.replace('$',''+size)}`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,500,500);const D=g.getImageData(0,0,1000,1000).data,o:Pts=[];for(let j=0;j*step*.866<1000;j++)for(let i=0;i*step<1000;i++){const x=i*step+(j%2)*step/2,y=j*step*.866;if(x<1000&&y<1000&&D[(Math.floor(y)*1000+Math.floor(x))*4+3]>120)o.push({x:x-500,y:y-500,f:f(x-500,y-500),k:o.length});}let a=1e9,b=-1e9,e=1e9,h=-1e9;for(const q of o){a=Math.min(a,q.x);b=Math.max(b,q.x);e=Math.min(e,q.y);h=Math.max(h,q.y);}for(const q of o){q.x-=(a+b)/2;q.y-=(e+h)/2;}return o;}
/** draws the lamps. on = seconds since the first one was lit, d = how long all take, r = size on screen; z = zoom already set on c */
export function jalao(c:C2,p:Pts,t:number,on:number,d:number,r:number,z=1,a=1,order?:(q:Pts[0])=>number){c.save();c.globalCompositeOperation='lighter';const n=p.length;for(const q of p){const u=on-(order?order(q):q.k/n)*d;if(u<=0)continue;const s=back(u/.22),w=1+.16*Math.sin(t*9+q.k*2.4)+.08*Math.sin(t*21+q.k);deep1(c,q.x,q.y,r*s*w/z,q.f,a);}c.restore();}
/** the night: deep blue, a floor of light, small far stars */
export function raat(c:C2,t:number,warm=.4){const g=c.createLinearGradient(0,-960,0,960);g.addColorStop(0,'#070A2E');g.addColorStop(.6,'#141A5E');g.addColorStop(1,'#2A1552');c.fillStyle=g;c.fillRect(-1300,-1700,2600,3400);const h=c.createRadialGradient(0,-40,0,0,-40,900);h.addColorStop(0,`rgba(255,150,60,${warm})`);h.addColorStop(1,'rgba(255,150,60,0)');c.fillStyle=h;c.fillRect(-1300,-1700,2600,3400);c.save();c.globalCompositeOperation='lighter';for(let i=0;i<60;i++)deep1(c,-560+rnd(i,3)*1120,-950+rnd(i,4)*1900,2.2+rnd(i,5)*2.6,i%3?R.safed:R.neel,.25+.5*Math.abs(Math.sin(t*1.4+i*1.7)));c.restore();}
export const fall=(c:C2,t:number,n=22,f=[R.gulabi,R.safed,R.sona])=>{c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const v=(t*.16+rnd(i,1))%1;deep1(c,-540+rnd(i,2)*1080+Math.sin(t*1.6+i)*34,-960+v*1900,6+rnd(i,3)*5,f[i%f.length],.85*Math.sin(v*3.14));}c.restore();};
/** dim filled shapes under the lamps, so that a drawing reads at once */
export const tint=(c:C2,P:[string,string,number][],a=1)=>{for(const [d,f,k] of P){c.globalAlpha=k*a;c.fillStyle=f;c.fill(new Path2D(d));}c.globalAlpha=1;};

// ---------- Jagdish: standing, crown, conch, disc, mace, lotus. Centre x 0, y -640..440
export const JAG_T:[string,string,number][]=[
 ['M0,-545 a205,205 0 1,0 .1,0 Z',R.sona,.16],
 ['M-92,10 Q-128,230 -104,410 L104,410 Q128,230 92,10 Z','#C9821E',.95],
 ['M-60,-262 Q-160,-246 -172,-196 Q-120,-150 -98,-40 L-88,24 L88,24 L98,-40 Q120,-150 172,-196 Q160,-246 60,-262 Z','#2F66B8',1],['M-30,-290 L30,-290 L34,-240 L-34,-240 Z','#2F66B8',1],
 ['M-160,-222 Q-262,-226 -300,-372 L-262,-384 Q-232,-272 -140,-262 Z','#2F66B8',1],['M160,-222 Q262,-226 300,-372 L262,-384 Q232,-272 140,-262 Z','#2F66B8',1],
 ['M-166,-200 Q-262,-90 -262,30 L-220,34 Q-212,-60 -120,-140 Z','#2F66B8',1],['M-241,14 a30,30 0 1,0 .1,0 Z M241,14 a30,30 0 1,0 .1,0 Z M-281,-410 a27,27 0 1,0 .1,0 Z M281,-410 a27,27 0 1,0 .1,0 Z','#3E7FD0',1],['M166,-200 Q262,-90 262,30 L220,34 Q212,-60 120,-140 Z','#2F66B8',1],
 ['M-74,-352 A74,90 0 1,0 74,-352 A74,90 0 1,0 -74,-352 Z','#3573C8',1],
 ['M-78,-396 L-66,-520 Q-34,-600 0,-640 Q34,-600 66,-520 L78,-396 Q0,-428 -78,-396 Z','#C98A24',1]];
export const JAG:Path[]=[
 ['M-78,-396 L-66,-520 Q-34,-600 0,-640 Q34,-600 66,-520 L78,-396 Q0,-428 -78,-396 Z',R.sona,17],['M-62,-470 Q0,-500 62,-470',R.gulabi,17],
 ['M-76,-384 Q-82,-270 0,-258 Q82,-270 76,-384',R.safed,17],
 ['M-60,-250 Q-158,-240 -172,-196 Q-122,-150 -98,-40 L-90,10',R.neel,20],['M60,-250 Q158,-240 172,-196 Q122,-150 98,-40 L90,10',R.neel,20],
 ['M-168,-224 Q-264,-226 -290,-372',R.neel,20],['M168,-224 Q264,-226 290,-372',R.neel,20],['M-176,-190 Q-248,-90 -242,26',R.neel,20],['M176,-190 Q248,-90 242,26',R.neel,20],
 ['M-84,-250 Q-104,70 0,120 Q104,70 84,-250',R.gulabi,18],['M-52,-246 Q0,-190 52,-246',R.sona,16],
 ['M-92,14 L92,14',R.laal,17],['M-92,14 Q-128,230 -104,410 L104,410 Q128,230 92,14',R.sona,20],['M-44,130 Q-54,280 -42,400',R.laal,22],['M0,140 L0,400',R.sona,22],['M44,130 Q54,280 42,400',R.laal,22],
 // disc, conch, mace, lotus
 ['M-292,-516 a62,62 0 1,0 .1,0 Z',R.sona,17],['M-292,-478 a24,24 0 1,0 .1,0 Z',R.laal,16],['M-292,-516 L-292,-392 M-354,-454 L-230,-454',R.sona,18],
 ['M292,-400 Q232,-430 254,-492 Q292,-546 330,-492 Q344,-436 292,-400',R.safed,16],['M268,-484 Q296,-460 318,-486',R.safed,15],
 ['M-242,40 L-242,250',R.sona,20],['M-242,250 a40,40 0 1,0 .1,0 Z',R.sona,17],
 ['M242,-10 Q214,-60 242,-104 Q270,-60 242,-10 M242,-10 Q186,-24 176,-78 Q226,-72 242,-10 M242,-10 Q298,-24 308,-78 Q258,-72 242,-10',R.gulabi,15],
 // lotus seat
 ['M0,440 Q-46,476 0,520 Q46,476 0,440 M-20,446 Q-150,430 -170,470 Q-90,520 0,520 M20,446 Q150,430 170,470 Q90,520 0,520 M-150,450 Q-270,430 -300,466 Q-200,524 0,524 M150,450 Q270,430 300,466 Q200,524 0,524',R.gulabi,19]];
/** quiet face: closed eyes, tilak, smile */
export function chehra(c:C2,a:number){c.save();c.globalAlpha=a;c.strokeStyle='#FFF6D8';c.lineCap='round';c.lineWidth=6;for(const d of [-1,1]){c.beginPath();c.arc(d*30,-352,15,.25,Math.PI-.25);c.stroke();c.beginPath();c.arc(d*30,-364,22,Math.PI*1.18,Math.PI*1.82);c.stroke();}c.beginPath();c.moveTo(0,-346);c.quadraticCurveTo(9,-322,-3,-318);c.stroke();c.beginPath();c.arc(0,-312,24,.45,Math.PI-.45);c.stroke();c.strokeStyle='#FF6A3D';c.lineWidth=8;c.beginPath();c.moveTo(0,-398);c.lineTo(0,-374);c.stroke();c.strokeStyle='#FFE39A';c.lineWidth=5;c.beginPath();c.moveTo(-10,-404);c.lineTo(-10,-378);c.quadraticCurveTo(0,-368,10,-378);c.lineTo(10,-404);c.stroke();c.restore();}

// ---------- the whole world, middle 0,0, ring of radius 1150; seen from very near to far
export const DUN_T:[string,string,number][]=[['M0,-1150 a1150,1150 0 1,0 .1,0 Z','#2D62C8',.4],['M-1060,-420 L-760,-800 L-600,-560 L-330,-960 L-60,-560 L160,-820 L420,-520 L640,-760 L1060,-420 L1140,0 L-1140,0 Z','#8E7BE0',.34],['M-1140,60 Q-500,-90 0,40 T1140,20 L1140,1200 L-1140,1200 Z','#3FA66B',.34],['M60,130 Q260,240 60,380 Q-260,520 40,700 Q300,860 140,1130 L-240,1120 Q-60,900 -240,730 Q-560,520 -160,350 Q60,240 -60,130 Z','#3E9BFF',.55],['M-120,60 L-120,-70 L0,-170 L120,-70 L120,60 Z','#C8553D',.7]];
export const DUN:Path[]=[
 ['M-120,60 L-120,-70 L120,-70 L120,60 Z',R.sona,17],['M-150,-60 L0,-180 L150,-60',R.laal,17],['M-26,60 L-26,-20 L26,-20 L26,60',R.safed,15],['M-86,-40 L-54,-40 L-54,-8 L-86,-8 Z M54,-40 L86,-40 L86,-8 L54,-8 Z',R.safed,15],
 ['M-420,120 L-420,10 L-240,10 L-240,120 Z M-450,16 L-330,-84 L-210,16',R.sona,24],['M300,110 L300,-10 L480,-10 L480,110 Z M270,-4 L390,-104 L510,-4',R.sona,24],
 ['M640,140 Q650,-40 620,-180 M620,-180 Q520,-220 470,-150 M620,-180 Q560,-290 480,-280 M620,-180 Q700,-290 780,-260 M620,-180 Q740,-200 770,-110',R.hara,26],['M-620,150 Q-640,-20 -600,-150 M-600,-150 Q-700,-200 -760,-120 M-600,-150 Q-680,-260 -750,-240 M-600,-150 Q-540,-260 -450,-240 M-600,-150 Q-500,-170 -470,-90',R.hara,26],
 ['M60,130 Q260,240 60,380 Q-260,520 40,700 Q300,860 140,1130 M-60,130 Q60,240 -160,350 Q-560,520 -240,730 Q-60,900 -240,1120',R.neel,34],
 // elephant right of the river
 ['M420,520 Q400,330 580,330 Q740,320 760,460 L760,620 L700,620 L696,530 L540,530 L536,620 L476,620 L470,520 M440,360 Q330,330 320,440 Q318,560 270,560 Q230,556 238,520 M420,520 Q360,520 340,450',R.jamun,27],['M430,370 Q520,380 500,470 Q440,480 420,410',R.gulabi,26],
 // deer and tree left
 ['M-760,620 L-750,500 L-580,500 L-570,620 M-590,500 L-540,390 L-480,410 M-550,390 L-580,310 M-540,390 L-530,310 M-750,500 L-790,460',R.laal,27],
 ['M-1060,-420 L-760,-800 L-600,-560 L-330,-960 L-60,-560 L160,-820 L420,-520 L640,-760 L1060,-420',R.safed,38],
 ['M430,-960 a80,80 0 1,0 .1,0 Z',R.safed,28],
 ['M0,-1150 a1150,1150 0 1,0 .1,0 Z',R.sona,38]];
export const KAMAL:Path[]=[['M0,1180 Q-190,1330 0,1620 Q190,1330 0,1180 M-130,1230 Q-430,1200 -640,1010 Q-660,1400 -40,1600 M130,1230 Q430,1200 640,1010 Q660,1400 40,1600 M-600,1110 Q-920,1060 -1130,800 Q-1160,1360 -300,1560 M600,1110 Q920,1060 1130,800 Q1160,1360 300,1560',R.gulabi,44]];

// ---------- trouble and calm
export const NAAV:Path[]=[['M-210,-40 Q-150,60 0,62 Q150,60 210,-40 Z',R.sona,19],['M0,-46 L0,-300',R.sona,20],['M12,-290 Q150,-200 130,-70 L12,-70',R.laal,20]];
export const NAAV_T:[string,string,number][]=[['M-210,-40 Q-150,60 0,62 Q150,60 210,-40 Z','#C8553D',.75],['M12,-290 Q150,-200 130,-70 L12,-70 Z','#FF6A3D',.5]];
export const LOG:Path[]=[['M-90,-44 Q-120,-130 -80,-140 Q-40,-130 -50,-44',R.safed,16],['M-80,-196 a26,28 0 1,0 .1,0 Z',R.safed,15]];
/** the porter: foot at 0,0. bent under his load, or standing with the load put down */
export const BOJH_T:[string,string,number][]=[['M-190,-330 Q-250,-560 -40,-600 Q170,-600 170,-430 Q150,-330 0,-300 Z','#A9743A',.8],['M-60,-150 Q-70,-300 60,-330 L140,-300 L60,-130 Z','#D65A3A',.6]];
export const BOJH:Path[]=[['M-190,-330 Q-250,-560 -40,-600 Q170,-600 170,-430 Q150,-330 0,-300 Z',R.sona,22],['M-80,-590 Q-20,-460 -60,-320',R.laal,24],['M-50,-130 Q-80,-290 60,-330 L150,-300 M150,-300 L60,-130 L-50,-130',R.gulabi,20],['M196,-356 a40,42 0 1,0 .1,0 Z',R.safed,17],['M-50,-130 L-110,-60 L-90,0 L-50,0',R.neel,19],['M50,-130 L110,-70 L80,0 L124,0',R.neel,19],['M120,-250 L200,-160 L230,-180',R.safed,19],['M232,-250 L240,0',R.sona,20]];
export const SEEDHA_T:[string,string,number][]=[['M-210,0 Q-260,-190 -110,-200 Q20,-190 -10,0 Z','#A9743A',.8],['M50,-200 L60,-400 L180,-400 L190,-200 Z','#D65A3A',.6]];
export const SEEDHA:Path[]=[['M-210,0 Q-260,-190 -110,-200 Q20,-190 -10,0 Z',R.sona,22],['M50,-200 L60,-400 L180,-400 L190,-200 Z',R.gulabi,20],['M120,-506 a44,46 0 1,0 .1,0 Z',R.safed,17],['M80,-200 L70,0 M160,-200 L170,0',R.neel,20],['M62,-390 Q-20,-440 -40,-560 M178,-390 Q260,-440 280,-560',R.safed,20]];
export const CHAAND:Path[]=[['M0,-120 a120,120 0 1,0 .1,0 Z',R.safed,20]];
export {lerp,cl};
