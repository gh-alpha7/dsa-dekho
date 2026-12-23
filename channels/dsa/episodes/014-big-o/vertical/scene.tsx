import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end as number,H=cue.H as number[];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;type Pt=number[];
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,GREEN='#58D66B',I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,PINK='#FF8FD0',SKY='#6CCBFF',NIGHT='#2A1A66';
const CAP:Cap[]=[
 ['a1',0,'RAJU NE *22 KI UMAR* MEIN'],['a1',.36,'*RUN* BUTTON DABAYA'],['a1',.6,'JAWAB AAYA *53 KI UMAR* MEIN!'],
 ['a2',0,'AUR PINKY KA? *1 SECOND!*'],['a2',.5,'SAME SAWAAL'],['a2',.74,'*SAME COMPUTER*'],
 ['b1',0,'SAWAAL? *100 CRORE* LOGON MEIN'],['b1',.6,'*SABSE LAMBA* KAUN?'],
 ['b2',0,'*RAJU* KA CODE:'],['b2',.32,'HAR BANDE KO *SABKE SAATH*'],['b2',.7,'KHADA KARKE *NAAPO*'],
 ['b3',0,'*PINKY* KA? EK HI CHAKKAR'],['b3',.42,'AB TAK JO *SABSE LAMBA*'],['b3',.74,'BAS *WAHI YAAD* RAKHO'],
 ['c1',0,'10 LOG? PINKY KE *10* KADAM'],['c1',.4,'RAJU KE *100*'],['c1',.62,'DONO *PALAK JHAPAKTE HI!*'],
 ['c2',0,'AB LOG *10 GUNA* KARO'],['c2',.31,'PINKY KI LINE, *10 GUNA*'],['c2',.6,'RAJU KA CHAUKOR? *100 GUNA!*'],
 ['c3',0,'AUR *100 CRORE* PE?'],['c3',.35,'PINKY *1 SECOND*'],['c3',.63,'RAJU *31 SAAL!*'],
 ['d1',0,'ISE KEHTE HAIN *BIG O*'],['d1',.36,'DATA BADHA, TOH CODE KA'],['d1',.66,'KAAM *KITNA PHOOLEGA?*'],
 ['d2',0,'PINKY, *O(n)*'],['d2',.45,'RAJU, *O(n²)*'],
 ['g1',0,'AB *TUM* BATAO'],['g1',.28,'RAJU KA CODE, *1 LAKH* LOGON PE'],['g1',.7,'*10 SECOND* LETA HAI'],
 ['g2',0,'*10 LAKH* PE, KITNE SECOND?'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0,edge=0)=>{if(z<=0.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;if(edge){c.fillStyle=I;c.fillRect(-w/2-edge,-size*.68-edge,w+2*edge,size*1.36+2*edge);}c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1));
const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
const ol=(c:Cx,f:string,w=8)=>{c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();c.fillStyle=f;c.fill();};
const fill=(c:Cx,k:string)=>{c.fillStyle=k;c.fillRect(-600,-1000,1200,2000);};
const hex=(a:string,b:string,u:number)=>{const p=(s:string)=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return `rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],cl(u)))).join(',')})`;};
// Raju. old 0 = 22, 1 = 53. Origin at the chin, head about 230 wide
function raju(c:Cx,x:number,y:number,s:number,old:number,t:number,hat=false){c.save();c.translate(x,y);c.scale(s,s);const sk='#D3925E',hair=hex('#1B1B2A','#EDEDF2',old*1.1);
  c.beginPath();c.moveTo(-190,230);c.quadraticCurveTo(-180,40,-60,20);c.lineTo(60,20);c.quadraticCurveTo(180,40,190,230);c.closePath();ol(c,hex('#2FB7A3','#8A8F9E',old),10);
  c.save();c.rotate(Math.sin(t*3)*.03*(1+old));
  c.beginPath();c.ellipse(-112,-100,20,28,0,0,TAU);ol(c,sk,8);c.beginPath();c.ellipse(112,-100,20,28,0,0,TAU);ol(c,sk,8);
  c.beginPath();c.roundRect(-108,-215,216,232,96);ol(c,sk,10);
  // hair goes back with the years
  c.beginPath();c.moveTo(-114,-122);c.quadraticCurveTo(-122,-250,0,-246);c.quadraticCurveTo(122,-250,114,-122);c.quadraticCurveTo(100,-170-14*old,62,-178-16*old);c.quadraticCurveTo(0,-160-26*old,-62,-178-16*old);c.quadraticCurveTo(-100,-170-14*old,-114,-122);c.closePath();ol(c,hair,8);
  // beard
  if(old>.12){const L=-10+215*Math.pow(old,1.2),w=.6+.4*old;c.beginPath();c.moveTo(-106*w-4,-62);c.quadraticCurveTo(-112*w,20,-60*w,L*.7+10);c.quadraticCurveTo(-20,L+14+Math.sin(t*4)*6,0,L+26);c.quadraticCurveTo(24,L+14,60*w,L*.7+10);c.quadraticCurveTo(112*w,20,106*w+4,-62);c.quadraticCurveTo(60,-34,0,-46);c.quadraticCurveTo(-60,-34,-106*w-4,-62);c.closePath();ol(c,hair,8);}
  // glasses, tired eyes
  for(const k of[-1,1]){c.beginPath();c.arc(k*46,-112,34,0,TAU);ol(c,'#FFFFFF',9);c.beginPath();c.arc(k*46+4*Math.sin(t*1.7),-108,10,0,TAU);c.fillStyle=I;c.fill();if(old>.4){c.save();c.beginPath();c.arc(k*46,-112,31,0,TAU);c.clip();c.fillStyle=sk;c.fillRect(k*46-40,-150,80,28*old+4);c.restore();line(c,[[k*46-31,-120+old*2],[k*46+31,-120+old*2]],6,I);}}
  line(c,[[-13,-114],[13,-114]],8,I);
  c.beginPath();if(old<.35)c.arc(0,-56,30,.25,Math.PI-.25);else c.arc(0,-18,22,Math.PI+.4,TAU-.4);c.lineWidth=9;c.strokeStyle=I;c.stroke();
  if(old>.12){c.beginPath();c.moveTo(0,-58);c.quadraticCurveTo(-40,-76,-62,-44);c.quadraticCurveTo(-30,-36,0,-46);c.quadraticCurveTo(30,-36,62,-44);c.quadraticCurveTo(40,-76,0,-58);ol(c,hair,6);}
  if(hat){c.save();c.translate(0,-236);c.rotate(.12);c.beginPath();c.moveTo(-54,4);c.lineTo(0,-120);c.lineTo(54,4);c.closePath();ol(c,PINK,8);c.fillStyle=YE;for(const [a,b] of[[-18,-22],[16,-34],[-2,-70]]){c.beginPath();c.arc(a,b,8,0,TAU);c.fill();}c.beginPath();c.arc(0,-124,15,0,TAU);ol(c,YE,6);c.restore();}
  c.restore();c.restore();}
function pinky(c:Cx,x:number,y:number,s:number,t:number,chai=false){c.save();c.translate(x,y);c.scale(s,s);const sk='#E9A877',hr='#2B1420';
  c.beginPath();c.moveTo(-170,230);c.quadraticCurveTo(-160,40,-54,20);c.lineTo(54,20);c.quadraticCurveTo(160,40,170,230);c.closePath();ol(c,OR,10);
  c.save();c.rotate(Math.sin(t*5)*.04);
  c.save();c.translate(96,-190);c.rotate(.3+Math.sin(t*5)*.16);c.beginPath();c.ellipse(46,56,38,98,-.35,0,TAU);ol(c,hr,8);c.restore();
  c.beginPath();c.roundRect(-104,-212,208,228,98);ol(c,sk,10);
  c.beginPath();c.moveTo(-110,-96);c.quadraticCurveTo(-128,-248,0,-246);c.quadraticCurveTo(128,-248,110,-96);c.quadraticCurveTo(96,-172,20,-186);c.quadraticCurveTo(-70,-180,-110,-96);c.closePath();ol(c,hr,8);
  c.beginPath();c.arc(88,-206,20,0,TAU);ol(c,YE,7);
  const bl=t%2.3<.12;for(const k of[-1,1]){c.beginPath();if(bl){line(c,[[k*42-14,-96],[k*42+14,-96]],7,I);}else{c.ellipse(k*42,-98,14,19,0,0,TAU);c.fillStyle=I;c.fill();c.beginPath();c.arc(k*42+5,-105,5,0,TAU);c.fillStyle='#FFF';c.fill();}c.fillStyle='rgba(255,91,61,.35)';c.beginPath();c.arc(k*68,-58,17,0,TAU);c.fill();}
  c.beginPath();c.arc(0,-62,32,.15,Math.PI-.15);c.closePath();ol(c,'#FFFFFF',7);c.restore();
  if(chai){c.save();c.translate(-150,96+Math.sin(t*3)*8);line(c,[[-10,90],[0,30]],54,I);line(c,[[-10,90],[0,30]],36,sk);c.beginPath();c.moveTo(-40,-46);c.lineTo(40,-46);c.lineTo(28,44);c.lineTo(-28,44);c.closePath();ol(c,CR,8);c.fillStyle='#A85A24';c.fillRect(-31,-26,62,46);for(const k of[-14,14])line(c,[[k,-62],[k+8*Math.sin(t*4),-80],[k,-98]],7,CR);c.restore();}
  c.restore();}
// a standing person of height h px, feet at y
function man(c:Cx,x:number,y:number,h:number,col:string,w=58,eyes=true){const r=w*.42;c.beginPath();c.moveTo(x-w*.42,y);c.lineTo(x-w*.42,y-h+2*r+w*.36);c.arc(x,y-h+2*r+w*.42,w*.42,Math.PI,0);c.lineTo(x+w*.42,y);c.closePath();ol(c,col,w*.12);c.beginPath();c.arc(x,y-h+r,r,0,TAU);ol(c,col,w*.12);if(eyes){c.fillStyle=I;c.beginPath();c.arc(x-r*.35,y-h+r,r*.15,0,TAU);c.arc(x+r*.35,y-h+r,r*.15,0,TAU);c.fill();}}
function crown(c:Cx,x:number,y:number,s=1){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-34,0);c.lineTo(-42,-44);c.lineTo(-18,-22);c.lineTo(0,-54);c.lineTo(18,-22);c.lineTo(42,-44);c.lineTo(34,0);c.closePath();ol(c,OR,8);c.restore();}
const tick=(c:Cx,x:number,y:number,s:number)=>{c.save();c.translate(x,y);c.scale(s,s);line(c,[[-26,2],[-6,24],[32,-26]],28,I);line(c,[[-26,2],[-6,24],[32,-26]],15,GREEN);c.restore();};
const cross=(c:Cx,x:number,y:number,s:number)=>{c.save();c.translate(x,y);c.scale(s,s);for(const [w,k] of[[30,I],[16,'#FFFFFF']] as [number,string][]){line(c,[[-20,-20],[20,20]],w,k);line(c,[[20,-20],[-20,20]],w,k);}c.restore();};
const HUES=[SKY,PINK,GREEN,'#FFB347','#B99BFF','#4FE0C8',CR];
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.blue);
  const tA2=cue.a2[0]-.06,tB1=cue.b1[0]-.1,tB2=cue.b2[0]-.06,tB3=cue.b3[0]-.08,tC1=cue.c1[0]-.1,tC3=cue.c3[0]-.05,tD1=cue.d1[0]-.12,tD2=cue.d2[0]-.06,tG=cue.g1[0]-.1;
  const ageAt=(t:number)=>1-Math.pow(1-cl((t-.3)/(q('a1',.86)-.3)),1.7),MAANA='MAANA: 1 SECOND = 100 CRORE KADAM';
  const cobweb=(c:Cx,x:number,y:number,s:number,a:number)=>{if(a<=0)return;c.save();c.globalAlpha=a*.75;c.translate(x,y);c.scale(s,1);for(let i=0;i<4;i++){const b=i*Math.PI/6;line(c,[[0,0],[Math.cos(b)*230,Math.sin(b)*230]],4,CR);}for(let r=60;r<230;r+=52){c.beginPath();for(let i=0;i<4;i++){const b=i*Math.PI/6;i?c.quadraticCurveTo(Math.cos(b-.26)*r*.82,Math.sin(b-.26)*r*.82,Math.cos(b)*r,Math.sin(b)*r):c.moveTo(r,0);}c.lineWidth=4;c.strokeStyle=CR;c.stroke();}c.restore();};
  function hook(c:Cx,t:number){fill(c,COL.blue);c.fillStyle='rgba(255,243,220,.07)';for(let i=0;i<7;i++)c.fillRect(-560+i*170,-1000,80,2000);const old=ageAt(t),age=Math.round(lerp(22,53,old));
    // day and night race past the window
    const d=t<.45?0:(t-.45)*3.2,nt=.5-.5*Math.cos(d*TAU);c.beginPath();c.roundRect(200,-420,280,250,18);ol(c,hex(SKY,'#1A1440',nt),12);c.save();c.clip();const a=d*Math.PI*2;c.beginPath();c.arc(340+Math.cos(a-1.57)*120,-250+Math.sin(a-1.57)*110,34,0,TAU);c.fillStyle=YE;c.fill();c.restore();line(c,[[340,-420],[340,-170]],10,I);line(c,[[200,-295],[480,-295]],10,I);
    cobweb(c,-540,-560,1,old*1.2-.3);cobweb(c,540,-120,-1,old*1.3-.6);
    raju(c,-40,92,1.36,old,t,true);
    c.fillStyle=I;c.fillRect(-600,300,1200,14);c.fillStyle='#A9632F';c.fillRect(-600,312,1200,700);c.fillStyle='#C98146';c.fillRect(-600,312,1200,22);
    // cake
    c.save();c.translate(-390,300);c.beginPath();c.roundRect(-105,-90,210,90,14);ol(c,PINK,9);c.beginPath();c.roundRect(-105,-90,210,34,14);ol(c,CR,8);line(c,[[-34,-118],[-34,-90]],6,CR);line(c,[[34,-118],[34,-90]],6,CR);text(c,''+age,0,-160,120,I);text(c,''+age,-5,-165,120,YE);c.restore();
    // the key
    const pr=t<.12?t/.12:t<.4?1-(t-.12)/.28*.7:.3,k=pr*26;c.beginPath();c.roundRect(-20,316,500,150,26);ol(c,'#8E2A18',12);c.beginPath();c.roundRect(-20,286+k,500,140,26);ol(c,t>.1&&Math.sin(t*12)>0?'#FF7A5E':OR,12);text(c,'RUN',230,360+k,128,CR);
    const fy=eo((t-.35)/.3)*-60;line(c,[[560,250+k+fy],[428,312+k+fy]],78,I);line(c,[[560,250+k+fy],[428,312+k+fy]],56,'#D3925E');
    chip(c,'UMAR: '+age,0,-655,150,age===53?OR:CR,age===53?CR:I,1+(age===53?.08*Math.max(0,1-(t-q('a1',.9))/.3):0),-.02);
    c.beginPath();c.roundRect(-440,-530,880,66,33);ol(c,'#0F1F9C',9);c.save();c.clip();c.fillStyle=age===53?GREEN:YE;c.fillRect(-440,-530,lerp(40,880,old),66);c.restore();text(c,age===53?'JAWAB AA GAYA!':'LOADING...',0,-497,46,old>.42?I:CR);}
  function split(c:Cx,t:number){const z=eo((t-tA2)/.28);fill(c,COL.blue);c.fillStyle='rgba(255,243,220,.07)';for(let i=0;i<7;i++)c.fillRect(-560+i*170,-1000,80,2000);
    raju(c,-230,lerp(92,-330,z),lerp(1.36,.95,z),1,t,true);chip(c,'31 SAAL',235,-520,132,OR,CR,pop(t,tA2+.15),.03);text(c,'RAJU',235,-355,80,CR);
    const y=lerp(1000,-150,z);c.fillStyle=I;c.fillRect(-600,y-14,1200,1200);c.fillStyle=YE;c.fillRect(-600,y,1200,1200);c.save();c.beginPath();c.rect(-600,y,1200,1200);c.clip();pinky(c,-215,y+330,1.02,t,true);c.restore();
    chip(c,'1 SECOND',216,y+150,122,GREEN,I,pop(t,q('a2',.22))*(1+.03*Math.sin(t*12)),-.03,8);if(t>q('a2',.3))tick(c,240,y+285,1.5*pop(t,q('a2',.3)));text(c,'PINKY',240,y+400,80,I);
    chip(c,MAANA,0,y+572,54,I,CR,pop(t,q('a2',.45)));}
  function crowd(c:Cx,t:number){fill(c,'#0D7F78');const u=(t-tB1)/(cue.b1[1]-tB1),zm=lerp(1.25,.8,io(u*1.1));c.save();c.beginPath();c.rect(-600,-400,1200,1500);c.clip();
    for(let r=0;r<17;r++){const y=-300+r*r*2.2+r*22,s=(.32+r*.052)*zm,n=Math.ceil(640/(74*s))+1;for(let k=-n;k<=n;k++){const x=(k+(r%2)*.5)*74*s+rnd(k+90,r)*10;if(Math.abs(x)>620)continue;man(c,x,y+90*s+Math.sin(t*5+k*1.7+r)*5*s,(120+rnd(k+50,r+3)*46)*s,HUES[Math.floor(rnd(k+20,r+9)*7)],58*s,s>.5);}}c.restore();
    chip(c,'100 CRORE LOG',0,-655,150,CR,I,pop(t,tB1+.05),-.02);chip(c,'SABSE LAMBA KAUN?',0,-488,112,YE,I,pop(t,q('b1',.6)),.015);
    const x=Math.sin(t*2.6)*330,y=60+Math.sin(t*3.9)*170;c.save();c.translate(x,y);const z=pop(t,tB1+.25);c.scale(z,z);c.beginPath();c.arc(0,0,105,0,TAU);c.lineWidth=40;c.strokeStyle=I;c.stroke();c.lineWidth=20;c.strokeStyle=YE;c.stroke();c.fillStyle='rgba(255,255,255,.35)';c.fill();line(c,[[80,80],[165,165]],50,I);line(c,[[80,80],[165,165]],28,YE);text(c,'?',0,0,150,I);c.restore();}
  const PX=(i:number)=>-428+i*95,PH=(i:number)=>H[i]*3.3,GY=330;
  const ground=(c:Cx,bg:string)=>{fill(c,bg);c.fillStyle=I;c.fillRect(-600,GY,1200,12);c.fillStyle='rgba(11,15,46,.25)';c.fillRect(-600,GY+12,1200,800);};
  function naive(c:Cx,t:number){ground(c,OR);const a=tB2+.35,b=cue.b2[1]-.05,u=cl((t-a)/(b-a)),n=t<a?0:Math.min(100,Math.floor(100*Math.pow(u,1.7)+1.001)),[i,j,ok]=cue.R[Math.max(0,n-1)];
    for(let k=0;k<10;k++){man(c,PX(k),GY,PH(k),k===i&&n?'#C9543C':CR,70);if(n&&k===j)(ok?tick:cross)(c,PX(k),GY-PH(k)-62,1.05);}
    if(n){line(c,[[PX(j)-75,GY+68-PH(i)],[PX(j)+75,GY+68-PH(i)]],9,I);man(c,PX(j)+18,GY+68,PH(i),YE,74);}
    raju(c,-395,-290,.6,.0,t);chip(c,'RAJU KA CODE',95,-655,124,I,CR,pop(t,tB2+.05),-.015);
    chip(c,'KADAM: '+n,112,-440,150,n===100?YE:CR,I,pop(t,tB2+.2)*(n===100?1.08:1),.015,8);if(n)chip(c,`BANDA ${i+1} / 10`,130,-265,70,I,YE,pop(t,a),0);}
  function smart(c:Cx,t:number){ground(c,YE);const a=tB3+.3,b=q('b3',.72),n=t<a?0:Math.min(10,Math.floor((t-a)/(b-a)*10+1)),best=n?cue.P[n-1]:0,done=n===10&&t>b;
    if(n){const st=(b-a)/10,chg=[...Array(n).keys()].reduce((r,k)=>k===0||cue.P[k]!==cue.P[k-1]?k:r,0),pv=chg>0?cue.P[chg-1]:0,z=io((t-a-chg*st)/.16);
      for(let k=0;k<10;k++)man(c,PX(k),GY,PH(k),k===best?PINK:k<n?'#D9B53A':CR,70);
      crown(c,lerp(PX(pv),PX(best),z),lerp(GY-PH(pv),GY-PH(best),z)-10-Math.sin(z*Math.PI)*50,done?1.25+.08*Math.sin(t*12):1);
      const w=cl((t-a)/(b-a))*9.3;pinky(c,PX(Math.min(9,w)),GY+62,.3,t);}
    else for(let k=0;k<10;k++)man(c,PX(k),GY,PH(k),CR,70);
    pinky(c,-395,-290,.6,t);chip(c,'PINKY KA CODE',95,-655,120,I,CR,pop(t,tB3+.05),-.015);chip(c,'KADAM: '+n,112,-440,150,n===10?GREEN:CR,I,pop(t,tB3+.2),.015,8);
    chip(c,'EK CHAKKAR. BAS!',130,-265,70,I,YE,pop(t,b),0);}
  // one row against one square; u = pixels per step
  function grid(c:Cx,x:number,y:number,nx:number,ny:number,u:number,col:string,tile:boolean){const X0=Math.max(-620,x),Y0=Math.max(-1000,y),X1=Math.min(620,x+nx*u),Y1=Math.min(1000,y+ny*u);if(X1<=X0||Y1<=Y0)return;c.fillStyle=I;c.fillRect(X0-7,Y0-7,X1-X0+14,Y1-Y0+14);c.fillStyle=col;c.fillRect(X0,Y0,X1-X0,Y1-Y0);
    const g=(st:number,w:number,k:string)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();for(let i=Math.ceil((X0-x)/st);i*st+x<=X1+.1;i++){c.moveTo(x+i*st,Y0);c.lineTo(x+i*st,Y1);}for(let i=Math.ceil((Y0-y)/st);i*st+y<=Y1+.1;i++){c.moveTo(X0,y+i*st);c.lineTo(X1,y+i*st);}c.stroke();};if(u>=5)g(u,Math.min(5,u*.12),'rgba(11,15,46,.55)');if(tile)g(u*10,4,I);}
  const LX=-250,RY=-345,SY=-205;
  function grow(c:Cx,t:number){fill(c,NIGHT);c.fillStyle='rgba(255,243,220,.05)';for(let i=0;i<12;i++)c.fillRect(-600,-980+i*170,1200,70);
    const r1=eo((t-q('c1',.12))/(q('c1',.38)-q('c1',.12))),s1=cl((t-q('c1',.4))/(q('c1',.62)-q('c1',.4))),A=q('c2',.3),B=q('c2',.6),Z=q('c2',.76),row=io((t-A)/.6),sq=io((t-B)/.55),zm=io((t-Z)/.6),u=lerp(50,5,zm);
    const nx=t<A?Math.round(r1*10):lerp(10,100,row),ns=lerp(10,100,sq);
    if(t<B){const k=Math.floor(s1*10+.001);if(k>0)grid(c,LX,SY,10,k,50,OR,false);}else{grid(c,LX,SY,ns,ns,u,OR,zm>.3);}
    if(sq>.05){c.fillStyle=YE;c.fillRect(LX,SY,10*u,10*u);if(u>20)grid(c,LX,SY,10,10,u,YE,false);c.lineWidth=5;c.strokeStyle=I;c.strokeRect(LX,SY,10*u,10*u);}
    if(nx>0){const h=lerp(50,34,zm),w=Math.min(870,nx*u);c.fillStyle=I;c.fillRect(LX-7,RY-7,w+14,h+14);c.fillStyle=GREEN;c.fillRect(LX,RY,w,h);c.strokeStyle='rgba(11,15,46,.6)';c.lineWidth=Math.max(1.5,u*.1);c.beginPath();for(let i=1;i*u<w-1;i++){c.moveTo(LX+i*u,RY);c.lineTo(LX+i*u,RY+h);}c.stroke();}
    const bob=t>q('c1',.62)&&t<A?Math.abs(Math.sin(t*7))*16:0;pinky(c,-405,-305-bob,.42,t);raju(c,-405,80-bob,.42,0,t);
    const c2=t>=cue.c2[0]-.05,fin=t>Z+.35;
    if(t>=A)chip(c,'100 LOG',0,-660,140,CR,I,pop(t,A),-.02);else{chip(c,'10 LOG',c2?-150*eo((t-cue.c2[0])/.25):0,-660,140,CR,I,pop(t,tC1+.05),-.02);chip(c,'X 10',235,-660,140,YE,I,pop(t,cue.c2[0]+.1)*(1+.05*Math.sin(t*14)),.03,8);}
    if(t>q('c1',.15))chip(c,(t<A?Math.round(r1*10):Math.round(nx))+' KADAM',t>=A?-20:20,-460,82,GREEN,I,pop(t,q('c1',.15)),0,7);if(t>A+.3)chip(c,'X 10',330,-460,96,YE,I,pop(t,A+.3),.05,7);
    if(t>q('c1',.4)){const v=t<B?Math.floor(s1*10+.001)*10:sq<1?Math.round(ns*ns):10000;chip(c,(t>=A&&t<B?'?':v>=1000?Math.floor(v/1000)+','+String(v%1000).padStart(3,'0'):v)+' KADAM',0,390,112,OR,CR,pop(t,q('c1',.4))*(t>=A&&t<B?1+.05*Math.sin(t*14):1),0,8);}
    if(t>q('c1',.64)&&!c2)chip(c,'FARAK? ZERO!',0,60,110,YE,I,pop(t,q('c1',.64))*(1+.035*Math.sin(t*11)),-.05+.02*Math.sin(t*5.5),9);
    if(fin){chip(c,'X 100',262,60,150,YE,I,pop(t,Z+.35)*(1+.04*Math.sin(t*14)),-.06,9);}}
  function big(c:Cx,t:number){fill(c,NIGHT);const b=q('c3',.6),z=eo((t-b)/.3);
    chip(c,'100 CRORE LOG',0,-655,146,CR,I,pop(t,tC3+.05),-.02);
    if(t<b+.3){pinky(c,-290,-80,.9,t);chip(c,'1 SECOND',190,-190,140,GREEN,I,pop(t,q('c3',.35)),-.03,9);if(t>q('c3',.4))tick(c,190,-20,1.8*pop(t,q('c3',.4)));if(t<q('c3',.35)){const n=Math.floor((t*20)%8);text(c,'.'.repeat(1+n%3),190,-150,160,CR);}
      grid(c,-400,250,10,1,80,GREEN,false);}
    if(z>0){const w=1300*z;c.fillStyle=I;c.fillRect(-w/2-12,150-w*.9-12,w+24,w*1.7+24);c.fillStyle=OR;c.fillRect(-w/2,150-w*.9,w,w*1.7);c.save();c.beginPath();c.rect(-w/2,150-w*.9,w,w*1.7);c.clip();c.strokeStyle='rgba(11,15,46,.25)';c.lineWidth=2;c.beginPath();for(let i=-30;i<=30;i++){c.moveTo(i*22,-1000);c.lineTo(i*22,1000);}for(let i=-46;i<=46;i++){c.moveTo(-600,i*22);c.lineTo(600,i*22);}c.stroke();
      if(z>.7){raju(c,0,60,1.35,1,t,true);const y=Math.min(31,Math.round(31*io((t-b-.1)/.6)));chip(c,y+' SAAL',0,-640,190,I,YE,pop(t,b+.15)*(y===31?1.04:1),-.02);}c.restore();}
    chip(c,MAANA,0,424,54,I,CR,pop(t,tC3+.1));}
  function graph(c:Cx,t:number){const tA0=q('d1',.12)+(q('d1',.93)-q('d1',.12))*.56;fill(c,'#F6E3BC');const u=(x=>1-Math.pow(1-cl(x),1.35))((t-q('d1',.12))/(q('d1',.93)-q('d1',.12))),x0=-420,y0=420,W=800,HH=780;c.strokeStyle='rgba(27,52,242,.14)';c.lineWidth=4;c.beginPath();for(let i=0;i<=10;i++){c.moveTo(x0+i*80,y0);c.lineTo(x0+i*80,y0-HH);c.moveTo(x0,y0-i*78);c.lineTo(x0+W,y0-i*78);}c.stroke();
    line(c,[[x0,y0-HH-20],[x0,y0],[x0+W+40,y0]],14,I);chip(c,'BIG O',0,-650,180,I,YE,pop(t,tD1+.1)*(1+.02*Math.sin(t*9)),-.02);text(c,'KAAM',x0+90,-410,64,I);text(c,'LOG',452,y0-34,50,I);
    const P=(f:(x:number)=>number)=>{const a:Pt[]=[];for(let i=0;i<=60*u;i++){const x=i/60;a.push([x0+x*W*.82,y0-f(x)*HH*.86]);}return a;},A=P(x=>x*.1),B=P(x=>x*x);
    if(u>0&&A.length>1){for(const [p,k] of[[B,OR],[A,'#1FA84A']] as [Pt[],string][]){line(c,p,30,I);line(c,p,17,k);}const e=A[A.length-1],f=B[B.length-1];const z=back((t-tA0)/.25);if(t>tA0){raju(c,f[0]-30,f[1]-55,.4*z,u,t);pinky(c,e[0]+62,e[1]-60,.4*z,t);}}}
  function cards(c:Cx,t:number){c.fillStyle=GREEN;c.fillRect(-600,-1000,1200,1000);c.fillStyle=OR;c.fillRect(-600,-180,1200,1200);c.fillStyle=I;c.fillRect(-600,-188,1200,16);
    pinky(c,-355,-400,.62,t);chip(c,'O(n)',150,-560,190,I,YE,pop(t,q('d2',.12)),-.02);const a=eo((t-tD2)/.7);if(a>.1)grid(c,-190,-370,Math.round(a*10),1,64,CR,false);text(c,'10 GUNA LOG = 10 GUNA KAAM',130,-245,54,I);
    raju(c,-355,110,.62,.6,t);chip(c,'O(n²)',150,-58,158,I,YE,pop(t,q('d2',.55)),.02);const b=Math.ceil(cl((t-q('d2',.45))/.7)*10);if(b>0)grid(c,-60,90,10,b,30,CR,false);text(c,'10 GUNA LOG = 100 GUNA KAAM',60,440,54,CR);}
  function quiz(c:Cx,t:number){fill(c,COL.blue);c.save();c.fillStyle='rgba(255,210,31,.12)';for(let i=0;i<14;i++){c.rotate(TAU/14);c.save();c.rotate(t*.1);c.beginPath();c.moveTo(0,0);c.lineTo(1900,-150);c.lineTo(1900,150);c.fill();c.restore();}c.restore();const ask=cue.g2[0];
    chip(c,'AB TUM!',0,-655,170,CR,I,pop(t,tG+.03,q('g1',.27)),-.02);chip(c,'RAJU KA CODE',0,-655,140,CR,I,pop(t,q('g1',.27)),.012);
    raju(c,0,-270,.85,0,t);
    const card=(y:number,l:string,r:string,bg:string,z:number,k:number)=>{if(z<=0)return;c.save();c.translate(0,y);c.scale(z,z);c.beginPath();c.roundRect(-480,-105,960,210,28);ol(c,bg,12);text(c,l,-245,-30,104,I);text(c,'LOG',-245,58,64,I);line(c,[[-28,0],[52,0]],16,I);line(c,[[26,-26],[52,0],[26,26]],16,I);c.save();c.translate(268,-30);c.scale(k,k);text(c,r,0,0,r==='?'?128:120,r==='?'?OR:I);c.restore();text(c,'SECOND',268,62,64,I);c.restore();};
    card(75,'1 LAKH',t>q('g1',.7)?'10':'...',CR,pop(t,q('g1',.27)),1+.25*Math.max(0,1-Math.abs(t-q('g1',.7)-.1)/.15));card(320,'10 LAKH','?',YE,pop(t,ask),1+.12*Math.sin(t*10));}
  view.add(<Draw fn={c=>{const t=time();c.save();const hits=[.1,q('a1',.9),q('a2',.22),q('c1',.64),q('c2',.76)+.35,q('c3',.6),q('d2',.55)],h=hits.find(h=>t>=h&&t<h+.26),k=h!==undefined?Math.pow(1-(t-h)/.26,2)*12:0;c.translate(Math.sin(t*95)*k,Math.cos(t*78)*k);
    const S:[number,(c:Cx,t:number)=>void][]=[[-1,hook],[tA2,split],[tB1,crowd],[tB2,naive],[tB3,smart],[tC1,grow],[tC3,big],[tD1,graph],[tD2,cards],[tG,quiz]];let f=S[0];for(const s of S)if(t>=s[0])f=s;f[1](c,t);
    for(const a of[tB1,tC1,tD1,tG]){const w=1-Math.abs(t-a)/.09;if(w>0){c.globalAlpha=w*.7;c.fillStyle=CR;c.fillRect(-600,-1000,1200,2000);c.globalAlpha=1;}}
    c.restore();}}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
