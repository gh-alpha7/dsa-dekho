import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end,HIT:number[]=cue.hit,SW:number[]=cue.sw,ST:number[]=cue.stream,SEAT:number[]=cue.seats;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,GREEN='#58D66B',I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral;
const CAP:Cap[]=[
 ['a1',0,'*CHAMPION* KO CHALLENGE'],['a1',.62,'KARNA *MANA HAI!*'],
 ['a2',0,'*10 LAKH* PEHELWAN'],['a2',.27,'*TOP 7* CHUNNE HAIN'],['a2',.52,'AUR SAB LADENGE'],['a2',.7,'7 MEIN *SABSE KAMZOR* SE'],
 ['a3',0,'PHIR BHI, *ASLI TOP 7*'],['a3',.5,'HI MILENGE!'],['a3',.82,'*KAISE?*'],
 ['b1',0,'*7 KURSIYAN*'],['b1',.3,'SABSE KAMZOR, *GATE PE*'],['b1',.72,'TAAKAT, *40*'],
 ['b2',0,'*25* AAYA'],['b2',.36,'*HAARA!*'],['b2',.55,'EK HI KUSHTI MEIN, BAAHAR'],
 ['b3',0,'JO *SABSE KAMZOR* SE HAARA'],['b3',.55,'WO BAAKI 6 KO'],['b3',.76,'*KYA HARAYEGA?*'],
 ['c1',0,'AB AAYA *65*'],['c1',.38,'40 HAAR GAYA!'],['c1',.72,'*65* GATE PE'],
 ['c2',0,'PAR *RUKO!*'],['c2',.17,'GATE PE *SABSE KAMZOR* CHAHIYE'],['c2',.5,'NEECHE KE *DO* MEIN'],['c2',.68,'JO KAMZOR'],['c2',.8,'USSE *KURSI BADLO*'],
 ['c3',0,'EK BAAR AUR'],['c3',.36,'BAS, *2 ADLA BADLI*'],['c3',.72,'MEIN *SAB SET!*'],
 ['d1',0,'ISE KEHTE HAIN *MIN HEAP*'],['d1',.5,'SABSE KAMZOR'],['d1',.72,'*HAMESHA GATE PE*'],
 ['d2',0,'10 LAKH KI LINE, *RANDOM*'],['d2',.3,'KURSI MILEGI, *AUSATAN*'],['d2',.5,'SIRF *90* KO!'],['d2',.68,'BAAKI SAB, *EK HI KUSHTI*'],['d2',.86,'MEIN BAAHAR'],
 ['g1',0,'AB *TUM* BATAO'],['g1',.3,'*3 KURSIYAN*'],['g1',.58,'50, 70, 90'],
 ['g2',0,'PHIR AAYE *60, 55, 80*'],['g2',.54,'AAKHIR MEIN'],['g2',.7,'*GATE PE KAUN* BAITHEGA?'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string)=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign='center';c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0.01)return;c.save();c.translate(x,y);c.rotate(rot);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;z=Math.min(z*Math.min(1,960/w),970/w);c.scale(z,z);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:(a<=0?1:back((t-a)/.22))*(1-io((t-b+.1)/.1));
const line=(c:Cx,p:number[][],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
const HUE:Record<number,string>={25:'#B9C2E8',40:CR,45:GREEN,50:'#6CCBFF',55:'#FF8FD0',60:'#FFB347',65:OR,70:'#B99BFF',80:'#4FE0C8',90:YE},SKIN=['#E9A877','#C98552','#F2BE93','#A9683C'];
type Mood='ok'|'gasp'|'angry'|'sad'|'happy';
// a wrestler: 170 wide, 190 high at scale 1; the number is his strength
function man(c:Cx,n:number,x:number,y:number,s:number,mood:Mood,t:number,o:{rot?:number,arms?:number,col?:string,label?:string,crown?:boolean}={}){if(s<=.01)return;
  const sk=SKIN[n%4],arms=o.arms??0;c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);c.scale(s,s);c.lineJoin=c.lineCap='round';
  for(const k of[-1,1]){const ax=k*(98+arms*14),ay=lerp(62,-34,arms);for(const [w,cl2] of [[42,I],[28,sk]] as [number,string][]){c.strokeStyle=cl2;c.lineWidth=w;c.beginPath();c.moveTo(k*62,4);c.quadraticCurveTo(k*108,lerp(24,26,arms),ax,ay);c.stroke();}}
  c.beginPath();c.moveTo(-74,-6);c.quadraticCurveTo(-60,-26,0,-26);c.quadraticCurveTo(60,-26,74,-6);c.lineTo(56,84);c.quadraticCurveTo(0,100,-56,84);c.closePath();c.strokeStyle=I;c.lineWidth=14;c.stroke();c.fillStyle=o.col??HUE[n]??CR;c.fill();
  text(c,o.label??''+n,0,34,80,I);
  c.fillStyle=I;c.beginPath();c.arc(0,-60,49,0,TAU);c.fill();c.fillStyle=sk;c.beginPath();c.arc(0,-60,42,0,TAU);c.fill();
  c.fillStyle=I;c.beginPath();c.arc(0,-66,42,Math.PI*1.12,Math.PI*1.88);c.quadraticCurveTo(0,-92,-38,-82);c.fill();
  for(const e of[-15,15]){if(mood==='gasp'||mood==='sad'){c.fillStyle='#FFF';c.beginPath();c.arc(e,-62,10,0,TAU);c.fill();c.fillStyle=I;c.beginPath();c.arc(e,-61,5,0,TAU);c.fill();}else if(mood==='happy'){c.strokeStyle=I;c.lineWidth=5;c.beginPath();c.arc(e,-58,8,Math.PI,0);c.stroke();}else{c.fillStyle=I;c.beginPath();c.arc(e,-61,6,0,TAU);c.fill();}
    if(mood==='angry'){c.strokeStyle=I;c.lineWidth=6;c.beginPath();c.moveTo(e-9*Math.sign(e),-70);c.lineTo(e+9*Math.sign(e),-78);c.stroke();}}
  c.strokeStyle=I;c.lineWidth=11;c.beginPath();c.moveTo(-34,-49);c.quadraticCurveTo(-18,-30,0,-42);c.quadraticCurveTo(18,-30,34,-49);c.stroke();
  if(mood==='gasp'){c.fillStyle=I;c.beginPath();c.ellipse(0,-27,7,6,0,0,TAU);c.fill();}
  if(o.crown){c.fillStyle='#F5B921';c.strokeStyle=I;c.lineWidth=9;c.beginPath();c.moveTo(-42,-98);c.lineTo(-50,-146);c.lineTo(-22,-120);c.lineTo(0,-156);c.lineTo(22,-120);c.lineTo(50,-146);c.lineTo(42,-98);c.closePath();c.stroke();c.fill();}
  c.restore();}
const stool=(c:Cx,x:number,y:number,z:number,gate:boolean)=>{if(z<=0)return;c.save();c.translate(x,y);c.scale(z,z);line(c,[[-50,8],[-60,52]],14,I);line(c,[[50,8],[60,52]],14,I);c.fillStyle=I;c.beginPath();c.roundRect(-84,-12,168,32,12);c.fill();c.fillStyle=gate?YE:'#C9793A';c.beginPath();c.roundRect(-76,-5,152,18,8);c.fill();c.restore();};
const burst=(c:Cx,x:number,y:number,u:number,s:string)=>{if(u<0||u>1)return;const k=eo(u*2.2),a=1-cl((u-.6)/.4);c.save();c.translate(x,y);c.globalAlpha=a;c.scale(k,k);c.rotate(-.1);c.fillStyle='#FFF';c.strokeStyle=I;c.lineWidth=10;c.beginPath();for(let i=0;i<24;i++){const r=i%2?78:138,g=i*TAU/24;c[i?'lineTo':'moveTo'](Math.cos(g)*r*1.15,Math.sin(g)*r*.8);}c.closePath();c.stroke();c.fill();text(c,s,0,0,70,OR);c.restore();};
const cross=(c:Cx,x:number,y:number,r:number,z=1)=>{if(z<=0)return;r*=z;for(const [l,k] of [[30,I],[17,OR]] as [number,string][]){line(c,[[x-r,y-r],[x+r,y+r]],l,k);line(c,[[x+r,y-r],[x-r,y+r]],l,k);}};
const P=[[0,-265],[-235,0],[235,0],[-368,265],[-124,265],[124,265],[368,265]],SC=[.98,.9,.9,.82,.82,.82,.82];

export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.blue);
  const tA=cue.a2[0]-.1,tT=q('a2',.5),tA3=cue.a3[0]-.05,tB=cue.b1[0]-.1,tB3=cue.b3[0],tC=cue.c1[0]-.05,tC2=cue.c2[0],tC3=cue.c3[0],tD=cue.d1[0]-.05,tD2=cue.d2[0]-.05,tG=cue.g1[0]-.2;
  function pit(c:Cx,t:number){c.fillStyle=COL.blue;c.fillRect(-560,-980,1120,1960);c.save();c.globalAlpha=.16;c.fillStyle=CR;c.translate(0,-120);for(let i=0;i<14;i++){c.save();c.rotate(i*TAU/14+t*.05);c.beginPath();c.moveTo(0,0);c.lineTo(1700,-110);c.lineTo(1700,110);c.fill();c.restore();}c.restore();
    c.fillStyle='#8E4A22';c.beginPath();c.ellipse(0,175,640,395,0,0,TAU);c.fill();c.fillStyle='#D98A4B';c.beginPath();c.ellipse(0,160,620,380,0,0,TAU);c.fill();c.fillStyle='rgba(142,74,34,.35)';for(let i=0;i<46;i++){const a=rnd(i)*TAU,r=Math.sqrt(rnd(i,2));c.beginPath();c.ellipse(Math.cos(a)*r*540,160+Math.sin(a)*r*350,9+rnd(i,3)*14,4,0,0,TAU);c.fill();}
    c.fillStyle=COL.blue;}
  // who sits where: index -> [number, x, y, scale]
  const SEQ=(t:number)=>{let h=[...cue.start] as number[];if(t>=HIT[1])h[0]=65;const Q=P.map((p,i)=>[p[0],p[1],SC[i]]);
    [[SW[0],0,2],[SW[1],2,6]].forEach(([a,i,j])=>{if(t<a)return;const u=io((t-a)/.55);if(u>=1){const x=h[i];h[i]=h[j];h[j]=x;}else{const A=Q[i].slice(),B=Q[j].slice(),b=Math.sin(u*Math.PI)*95;Q[i]=[lerp(A[0],B[0],u)+b,lerp(A[1],B[1],u)-b*.5,lerp(A[2],B[2],u)];Q[j]=[lerp(B[0],A[0],u)-b,lerp(B[1],A[1],u)+b*.5,lerp(B[2],A[2],u)];}});
    return h.map((n,i)=>[n,...Q[i]]);};
  function tree(c:Cx,t:number){
    const born=(i:number)=>t<tB?tT+.05+i*.05:-9,show=(i:number)=>back((t-born(i))/.25);
    const rebuild=t>=tB&&t<tB+1.4?(i:number)=>{const l=i===0?0:i<3?1:2;return 1+.16*Math.max(0,1-Math.abs(t-tB-.25-l*.28)/.16);}:()=>1;
    // tree lines
    for(let i=1;i<7;i++){const a=P[(i-1)>>1],b=P[i],z=eo((t-born(i))/.3);if(z<=0)continue;const s=[a[0],a[1]+100],e=[b[0],b[1]-60],m=[lerp(s[0],e[0],z),lerp(s[1],e[1],z)];line(c,[s,m],20,I);line(c,[s,m],9,CR);}
    const gl=(i:number,col:string,k=1)=>{if(k<=0)return;c.save();c.globalAlpha=cl(k)*(.75+.25*Math.sin(t*12));c.strokeStyle=col;c.lineWidth=15;c.beginPath();c.ellipse(P[i][0],P[i][1]+4,118*SC[i]+8,132*SC[i]+6,0,0,TAU);c.stroke();c.restore();};
    P.forEach((p,i)=>stool(c,p[0],p[1]+86*SC[i],SC[i]*show(i),i===0));
    // lights: the two below, then the weaker one
    if(t>q('c2',.5)&&t<SW[0]){gl(1,CR);gl(2,t>q('c2',.68)?GREEN:CR);}
    if(t>tC3&&t<SW[1]){gl(5,CR);gl(6,GREEN);}
    if(t>tC2&&t<q('c2',.5))gl(0,OR);
    if(t>q('b1',.28)&&t<cue.b2[0])gl(0,YE);if(t>tD&&t<tD2)gl(0,YE);
    if(t>q('a2',.7)&&t<tA3)gl(0,OR);
    const streamOn=t>ST[0]&&t<ST[2],occ=SEQ(t);
    const order=occ.map((_,i)=>i).sort((a,b)=>(occ[a][0]===65?1:0)-(occ[b][0]===65?1:0));
    for(const i of order){const [n,x,y,s]=occ[i];let mood:Mood='ok',arms=0,yy=y,z=s*show(i)*rebuild(i),rot=0;
      if(t<tB&&t>=tA3){arms=1;mood='happy';yy-=Math.abs(Math.sin(t*9+i))*14;}
      if(t>=tB3&&t<tC&&i){const a=tB3+q('b3',.5)-cue.b3[0]+(i-1)*.18;if(t>a){mood='angry';arms=eo((t-a)/.15);z*=1+.18*Math.max(0,1-(t-a)/.25);}}
      if(i===0){const d=Math.min(...HIT.map(h=>Math.abs(t-h)));if(d<.4){mood='angry';arms=1;x&&0;}}
      if(t>q('c3',.72)&&t<tD){arms=1;mood='happy';yy-=Math.abs(Math.sin(t*9+i))*14;}
      if(streamOn&&i===0){arms=1;mood='angry';rot=Math.sin(t*38)*.06;}
      if(n===65&&t>tC2&&t<q('c2',.5)&&i===0)mood='gasp';
      const hop=t<HIT[1]||n!==65?0:Math.max(0,1-(t-HIT[1])/.3)*-10;
      if(t>ST[0]){const m=SEAT[Math.round(cl((t-ST[0])/(ST[1]-ST[0]))*100)],j=Math.max(0,Math.floor((m-7-i+6)/7)),L=['#B9C2E8',CR,GREEN,'#6CCBFF','#FF8FD0','#FFB347','#B99BFF','#4FE0C8'];man(c,n,x,yy,z,mood,t+i,{arms,rot,label:'?',col:j?L[(j*3+i)%8]:HUE[n]});}
      else man(c,n,x,yy+hop,z,mood,t+i,{arms,rot,crown:n===90});}
    // gate sign
    if(t>q('b1',.42)){const z=pop(t,q('b1',.42));chip(c,'GATE',165,-352,54,YE,I,z,.05);}
    // the parent is weaker: signs on the lines
    if(t>tD&&t<tD2)for(let i=1;i<7;i++){const a=P[(i-1)>>1],b=P[i],z=back((t-tD-.35-i*.12)/.2);if(z<=0)continue;const x=(a[0]+b[0])/2,y=(a[1]+100+b[1]-60)/2;c.save();c.translate(x,y);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));c.scale(z,z);c.fillStyle=I;c.beginPath();c.arc(0,0,38,0,TAU);c.fill();c.fillStyle=GREEN;c.beginPath();c.arc(0,0,31,0,TAU);c.fill();line(c,[[12,-15],[-13,0],[12,15]],10,I);c.restore();}
    // newcomers fight at the gate
    const come=(n:number,a:number,h:number,win:boolean)=>{if(t<a||t>h+1.1)return;const u=cl((t-a)/(h-a));if(t<h){const x=lerp(-650,-175,eo(u*1.05));man(c,n,x,-265-Math.abs(Math.sin(t*14))*(u<.95?16:0),.98,'angry',t,{arms:.6});}
      const L=win?40:n,f=(t-h-.06)/.95;if(f>0&&f<1)man(c,L,lerp(win?0:-175,win?760:-760,f),-265-Math.sin(f*Math.PI*.8)*210,.98,'sad',t,{rot:(win?1:-1)*f*11,arms:1});
      burst(c,-85,-330,(t-h)/.65,'DHAK!');};
    come(25,cue.b2[0]-.15,HIT[0],false);come(65,cue.c1[0]-.05,HIT[1],true);
    // 25 again: cannot beat the others either
    if(t>tB3&&t<tC){const z=pop(t,tB3+.05,tC);man(c,25,-375,-215,.86*z,'sad',t,{});const k=q('b3',.5);if(t>k)cross(c,-375,-215,72,back((t-k-.9)/.2)*(1-cl((t-tC+.12)/.1)));for(let i=1;i<7;i++){const a=k+(i-1)*.18;chip(c,'> 25',P[i][0]+ (i%2?-1:1)*20,P[i][1]-128*SC[i]-(i===6?28:i===5?48:0),46,GREEN,I,pop(t,a+.05,tC),-.04);}}
    // the great stream
    if(streamOn){const R=13;for(let k=0;k<200;k++){const h=ST[0]+k/R;if(h>ST[2])break;const d=t-h;if(d<-.28||d>.5)continue;if(d<0)man(c,k,lerp(-175,-640,-d/.28),-265,.8,'angry',t,{label:'?',col:['#B9C2E8','#FFB347','#FF8FD0','#4FE0C8'][k%4]});else{const f=d/.5;man(c,k,lerp(-150,-700,f),-265-Math.sin(f*Math.PI*.8)*(130+rnd(k)*150)+f*f*220*(rnd(k,2)-.2),.72,'sad',t,{label:'?',rot:-f*9,col:['#B9C2E8','#FFB347','#FF8FD0','#4FE0C8'][k%4],arms:1});}}
      burst(c,-95,-335,((t-ST[0])*3.2)%1,'DHAK!');}
  }
  function words(c:Cx,t:number){const T1=-640,T2=-492;
    if(t>=tA&&t<tT){const n=Math.min(1e6,Math.pow(1e6,cl((t-tA)/.75)));chip(c,Math.round(n).toLocaleString('en-IN'),0,T1,190,I,YE,pop(t,tA,q('a2',.27)),-.02);chip(c,'TOP 7',0,T1,200,YE,I,pop(t,q('a2',.27),tT)*(1+.04*Math.sin(t*12)),-.02);}
    chip(c,'SAB LADENGE',0,T1,150,I,CR,pop(t,tT,tA3),-.02);chip(c,'SABSE KAMZOR SE',0,T2,122,OR,CR,pop(t,q('a2',.7),tA3),.012);
    chip(c,'ASLI TOP 7',0,T1,165,GREEN,I,pop(t,tA3+.02,tB),-.02);chip(c,'KAISE?',0,T2,130,CR,I,pop(t,q('a3',.8),tB),.015);
    chip(c,'7 KURSIYAN',0,T1,165,I,YE,pop(t,tB+.02,q('b1',.3)),-.02);chip(c,'GATE = SABSE KAMZOR',0,T1,120,YE,I,pop(t,q('b1',.31),cue.b2[0]-.1),-.015);chip(c,'TAAKAT 40',0,T2,120,CR,I,pop(t,q('b1',.74),cue.b2[0]-.1),.015);
    chip(c,'25 vs 40',0,T1,160,I,CR,pop(t,cue.b2[0]-.08,HIT[0]),-.02);chip(c,'1 KUSHTI, BAAHAR',0,T1,135,OR,CR,pop(t,HIT[0]+.02,tB3),.015);
    chip(c,'25 < SABSE KAMZOR',0,T1,122,I,CR,pop(t,tB3+.02,q('b3',.5)),-.015);chip(c,'BAAKI 6? BHOOL JAO',0,T1,122,YE,I,pop(t,q('b3',.51),tC),.015);
    chip(c,'65 vs 40',0,T1,160,I,CR,pop(t,tC+.02,HIT[1]),-.02);chip(c,'65 JEETA!',0,T1,165,GREEN,I,pop(t,HIT[1]+.02,tC2-.08),.02);
    chip(c,'RUKO!',0,T1,185,OR,CR,pop(t,tC2-.06,q('c2',.17)),-.04);chip(c,'65 SABSE KAMZOR NAHI',0,T1,112,CR,I,pop(t,q('c2',.18),q('c2',.5)),-.015);
    chip(c,'55 YA 45?',0,T1,165,I,CR,pop(t,q('c2',.5),q('c2',.68)),-.02);chip(c,'45 KAMZOR',0,T1,160,GREEN,I,pop(t,q('c2',.68),SW[0]),.015);chip(c,'BADLI 1',0,T1,170,YE,I,pop(t,SW[0]+.02,tC3-.05),-.02);
    chip(c,'90 YA 50?',0,T1,165,I,CR,pop(t,tC3-.03,SW[1]),-.02);chip(c,'BADLI 2',0,T1,170,YE,I,pop(t,SW[1]+.02,q('c3',.7)),.015);chip(c,'SAB SET!',0,T1,175,GREEN,I,pop(t,q('c3',.71),tD),-.02);
    chip(c,'MIN HEAP',0,T1-6,168,YE,I,pop(t,tD+.05,tD2),-.02);chip(c,'UPAR WALA HAMESHA KAMZOR',0,T2+8,80,I,CR,pop(t,q('d1',.5),tD2));
    if(t>tD2&&t<tG+.1){const u=cl((t-ST[0])/(ST[1]-ST[0])),n=u>=1?1e6:Math.round(7*Math.pow(1e6/7,u)),s=SEAT[Math.round(u*100)],z=pop(t,tD2+.03,tG+.1);
      chip(c,'AAYE: '+n.toLocaleString('en-IN'),0,T1-25,116,I,CR,z);chip(c,'KURSI MILI: '+s,0,T2-28,u>=1?132:116,YE,I,z*(u>=1?1+.03*Math.sin(t*10):1),-.012);if(u>=1)chip(c,'AUSATAN',395,-418,54,CR,I,pop(t,ST[1]+.05,tG+.1),.04);}
  }
  function hook(c:Cx,t:number){pit(c,t);
    const hit=q('a1',.62),a=t-hit;
    man(c,90,0+(a>0&&a<.3?Math.sin(t*80)*8:0),75+Math.sin(t*7)*5,2.55*(1+.02*Math.sin(t*7)),a>0?'angry':'ok',t,{arms:.35+.5*eo(a/.2),crown:true,label:'90'});
    // the challenger runs up and is thrown back
    const u=cl((t+.35)/(hit+.35));if(a<0)man(c,25,lerp(-520,-270,eo(u)),300-Math.abs(Math.sin(t*13))*26,1.15,'angry',t,{arms:.9});else if(a<1){const f=cl(a/.8);man(c,25,lerp(-270,-900,f),300-Math.sin(f*Math.PI*.8)*320,1.15,'sad',t,{rot:-f*10,arms:1});}
    burst(c,-215,190,a/.6,'DHAK!');
    const z=a>0?back(a/.2):0;if(z>0){c.save();c.translate(0,140);c.scale(z,z);c.globalAlpha=.92;for(const [w,k] of [[56,I],[36,OR]] as [number,string][]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='butt';c.beginPath();c.arc(0,-30,330,0,TAU);c.stroke();c.beginPath();c.moveTo(-233,-263);c.lineTo(-150,-180);c.moveTo(150,120);c.lineTo(233,203);c.stroke();}c.restore();}
    chip(c,'CHAMPION KO CHALLENGE?',0,-690,106,YE,I,1,-.015);if(a<0)chip(c,'KAR SAKTE HO?',0,-545,120,CR,I,1-cl((t-hit+.08)/.08),.012);chip(c,'MANA HAI!',0,-520,165,OR,CR,pop(t,hit),-.03);
  }
  function crowd(c:Cx,t:number){const u=t-tA;pit(c,t);const z=lerp(1.6,.62,eo(u/1.1)),top=t>q('a2',.27);
    c.save();c.beginPath();c.rect(-540,-430,1080,1390);c.clip();c.translate(0,80);c.scale(z,z);for(let j=-6;j<9;j++)for(let i=-6;i<=6;i++){const k=(j+6)*13+i+6,x=i*205+(j%2?100:0),y=j*215;const sel=top&&[70,72,82,86,97,109,111].includes(k);c.globalAlpha=top&&!sel?.35:1;const b=sel?1+.3*back((t-q('a2',.27))/.25):1;man(c,k,x,y-Math.abs(Math.sin(t*6+k))*16-(sel?20:0),b,sel?'happy':'ok',t,{label:sel?'?':'',arms:sel?1:0,col:sel?YE:['#B9C2E8',CR,'#FFB347','#FF8FD0','#4FE0C8'][(k*7)%5]});}c.restore();c.globalAlpha=1;}
  function quiz(c:Cx,t:number){c.fillStyle=OR;c.fillRect(-560,-980,1120,1960);c.fillStyle='rgba(11,15,46,.10)';for(let i=0;i<7;i++)for(let j=0;j<12;j++)if((i+j)%2)c.fillRect(-540+i*160,-960+j*160,160,160);
    const X=[[150,-250],[-15,40],[315,40]],n=[50,70,90],on=[q('g1',.6),q('g1',.74),q('g1',.87)],ask=t>q('g2',.54);
    for(const i of[1,2]){const s=[X[0][0],X[0][1]+100],e=[X[i][0],X[i][1]-60];line(c,[s,e],20,I);line(c,[s,e],9,CR);}
    X.forEach((p,i)=>{stool(c,p[0],p[1]+88,pop(t,tG+.12+i*.08),i===0);man(c,n[i],p[0],p[1]-(ask?Math.abs(Math.sin(t*7+i))*10:0),pop(t,on[i]),ask&&i===0?'gasp':'ok',t,{crown:n[i]===90});});
    chip(c,'GATE',330,-335,56,YE,I,pop(t,q('g1',.4)),.05);
    if(ask){chip(c,'?',-30,-290,150,YE,I,pop(t,q('g2',.54))*(1+.07*Math.sin(t*9)),-.08);}
    [60,55,80].forEach((k,i)=>{const a=q('g2',[.12,.25,.38][i]),z=back((t-a)/.25);if(t<a)return;const x=lerp(-700,[-20,-200,-380][i]-10,eo((t-a)/.35));c.save();chip(c,''+(i+1),x,428,46,I,YE,z);c.restore();man(c,k,x,310-Math.abs(Math.sin(t*8-i))*16,.84,'angry',t,{arms:.5});});
    if(t>q('g2',.12)){c.globalAlpha=cl((t-q('g2',.12))/.2);const y=310;line(c,[[115,y],[205,y],[205,y-90]],24,I);line(c,[[115,y],[205,y],[205,y-90]],12,YE);line(c,[[178,y-70],[205,y-105],[232,y-70]],24,I);line(c,[[178,y-70],[205,y-105],[232,y-70]],12,YE);c.globalAlpha=1;}
    chip(c,t<q('g2',0)?'3 KURSIYAN':'EK EK KARKE AAYE',0,-640,t<q('g2',0)?165:120,I,YE,t<q('g2',0)?pop(t,q('g1',.3)):pop(t,q('g2',0),q('g2',.54)),-.02);chip(c,'AB TUM!',0,-640,175,I,CR,pop(t,tG+.15,q('g1',.3)),.02);
    chip(c,'AAKHIR MEIN',0,-690,112,I,CR,pop(t,q('g2',.54)));chip(c,'GATE PE KAUN?',0,-540,146,I,YE,pop(t,q('g2',.7))*(1+.03*Math.sin(t*9)),-.02);
  }
  view.add(<Draw fn={c=>{const t=time();c.save();const hs=[q('a1',.62),...HIT],h=hs.find(h=>t>=h&&t<h+.3),k=h!==undefined?Math.pow(1-(t-h)/.3,2)*14:0;c.translate(Math.sin(t*95)*k,Math.cos(t*78)*k);
    if(t<tA+.02)hook(c,t);else if(t<tT)crowd(c,t);else if(t<tG+.35){pit(c,t);tree(c,t);}
    if(t>=tA&&t<tG+.35)words(c,t);
    const w=Math.max(1-Math.abs(t-tA)/.1,1-Math.abs(t-tT)/.1);if(w>0){c.globalAlpha=w*.8;c.fillStyle=YE;c.fillRect(-560,-980,1120,1960);c.globalAlpha=1;}
    if(t>=tG){const p=eo((t-tG)/.32);c.save();c.beginPath();c.arc(0,-265,1500*p,0,TAU);c.clip();quiz(c,t);c.restore();}
    c.restore();}}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
