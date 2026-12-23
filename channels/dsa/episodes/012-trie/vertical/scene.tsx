import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
const cue=C as any,END=cue.end,CUT:number[]=cue.cut,PRESS:number=cue.press;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;
const io=(x:number)=>easeInOutCubic(cl(x)),TAU=Math.PI*2,GREEN='#58D66B',I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral,BARK='#8A5230',LILAC='#9FA9F5';
const CAP:Cap[]=[
 ['a1',0,'TUMHARA PHONE'],['a1',.27,'*MUMMY* KE HAATH MEIN'],['a1',.58,'AUR DABAYA...'],['a1',.86,'*P!*'],
 ['a2',0,'PAPA, PLUMBER...'],['a2',.3,'PREETI, PRINCE...'],['a2',.56,'AUR *PRIYA!*'],['a2',.76,'*PAKDE GAYE!*'],
 ['a3',0,'EK EK NAAM *PADHE BINA* BHI'],['a3',.55,'PRIYA *MIL SAKTI HAI!*'],['a3',.86,'*KAISE?*'],
 ['b1',0,'SAARE NAAM, *EK PED* PE'],['b1',.62,'HAR DAAL, *EK AKSHAR*'],
 ['b2',0,'*P* DABAYA?'],['b2',.3,'P WALI DAAL *PAKDO*'],['b2',.66,'BAAKI DAALEIN, *CUT!*'],
 ['b3',0,'PHIR *R*'],['b3',.33,'PAPA, PLUMBER... *CUT!*'],
 ['b4',0,'PHIR *I*'],['b4',.24,'PREETI, *CUT!*'],['b4',.46,'BACHE SIRF *DO*'],['b4',.7,'PRINCE AUR *PRIYA!*'],
 ['c1',0,'DONO KA *P, R, I* SAME HAI'],['c1',.56,'TOH *EK HI BAAR* LIKHA HAI'],
 ['c2',0,'AB *1 CRORE NAAM* TAANG DO'],['c2',.45,'*P, R, I* TAK?'],['c2',.68,'PHIR BHI, *3 HI KADAM!*'],
 ['d1',0,'ISE KEHTE HAIN *TRIE*'],['d1',.45,'*AUTOCOMPLETE* KA JUGAAD'],
 ['d2',0,'AUR HAAN, PRIYA KO'],['d2',.28,'*PLUMBER* NAAM SE'],['d2',.45,'SAVE *MAT KARNA!*'],['d2',.7,'WO BHI *P* SE HI HAI'],
 ['g1',0,'AB *TUM* BATAO'],['g1',.36,'*RAM, RAVI, RAVINA*'],['g1',.66,'SAME SHURUAAT'],['g1',.8,'*EK HI BAAR* LIKHNI HAI'],
 ['g2',0,'IS PED PE'],['g2',.4,'KUL *KITNE AKSHAR?*'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0.01)return;c.save();c.translate(x,y);c.rotate(rot);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;z=Math.min(z*Math.min(1,950/w),965/w);c.scale(z,z);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:(a<=0?1:back((t-a)/.22))*(1-io((t-b+.1)/.1));
const line=(c:Cx,p:number[][],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
const limb=(c:Cx,a:number[],b:number[],w:number,col:string,z=1)=>{if(z<=0)return;const e=[lerp(a[0],b[0],z),lerp(a[1],b[1],z)];c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.bezierCurveTo(a[0],lerp(a[1],e[1],.5),e[0],lerp(a[1],e[1],.5),e[0],e[1]);c.stroke();};
const disc=(c:Cx,s:string,x:number,y:number,r:number,bg:string)=>{if(r<=1)return;c.fillStyle=I;c.beginPath();c.arc(x,y,r+7,0,TAU);c.fill();c.fillStyle=bg;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();text(c,s,x,y,r*1.25,I);};
const HUE:Record<string,string>={PAPA:'#6CCBFF',PLUMBER:'#FFB347',PREETI:'#B99BFF',PRINCE:GREEN,PRIYA:'#FF8FD0',AMIT:'#B9C2E8',MEENA:'#4FE0C8',MOHIT:CR,RAHUL:'#B9C2E8',ROHAN:'#4FE0C8'};
const GIRL=['PREETI','PRIYA','MEENA'];
// a contact: round face with a name tag under it, about 190 wide and 200 high at scale 1
function face(c:Cx,n:string,x:number,y:number,s:number,t:number,o:{sad?:boolean,sw?:number,tag?:string,hot?:boolean}={}){if(s<=.02)return;c.save();c.translate(x,y);c.scale(s,s);c.rotate((o.sw??1)*Math.sin(t*2.6+n.length*2+x*.01)*.05);
  const sk=['#E9A877','#C98552','#F2BE93'][n.length%3];
  if(GIRL.includes(n)){c.fillStyle=I;c.beginPath();c.arc(0,-44,66,Math.PI,0);c.lineTo(66,30);c.lineTo(-66,30);c.closePath();c.fill();}
  c.fillStyle=I;c.beginPath();c.arc(0,-40,58,0,TAU);c.fill();c.fillStyle=sk;c.beginPath();c.arc(0,-40,50,0,TAU);c.fill();
  c.fillStyle=I;c.beginPath();c.arc(0,-46,50,Math.PI*1.08,Math.PI*1.92);c.quadraticCurveTo(0,-84,-48,-60);c.fill();
  for(const e of[-18,18]){c.beginPath();c.arc(e,-38,6.5,0,TAU);c.fill();}
  c.strokeStyle=I;c.lineWidth=6;c.lineCap='round';c.beginPath();if(o.sad)c.arc(0,-8,12,Math.PI*1.15,Math.PI*1.85);else c.arc(0,-26,15,.3,Math.PI-.3);c.stroke();
  if(n==='PAPA'){c.lineWidth=10;c.beginPath();c.moveTo(-20,-24);c.quadraticCurveTo(-10,-32,0,-25);c.quadraticCurveTo(10,-32,20,-24);c.stroke();}
  if(n==='PLUMBER'){c.fillStyle=OR;c.beginPath();c.arc(0,-62,46,Math.PI,0);c.lineTo(62,-62);c.lineTo(62,-52);c.lineTo(-46,-52);c.fill();}
  const l=o.tag??n;c.font='58px Anton';const w=c.measureText(l).width+34;c.fillStyle=I;c.fillRect(-w/2-6,8,w+12,84);c.fillStyle=o.hot?OR:HUE[n];c.fillRect(-w/2,14,w,72);text(c,l,0,49,58,o.hot?CR:I);c.restore();}
// Mummy: big face, about 460 wide at scale 1
function mummy(c:Cx,x:number,y:number,s:number,t:number,mood:'look'|'shock'|'smirk',lx=0,ly=1){if(s<=.02)return;c.save();c.translate(x,y);c.scale(s,s);c.lineCap=c.lineJoin='round';
  c.fillStyle=I;c.beginPath();c.arc(0,-205,86,0,TAU);c.fill();c.fillStyle='#2A2350';c.beginPath();c.arc(0,-205,74,0,TAU);c.fill();
  c.fillStyle=I;c.beginPath();c.moveTo(-250,330);c.quadraticCurveTo(-230,190,-90,170);c.lineTo(90,170);c.quadraticCurveTo(230,190,250,330);c.lineTo(250,1400);c.lineTo(-250,1400);c.fill();c.fillStyle='#D6336C';c.beginPath();c.moveTo(-236,330);c.quadraticCurveTo(-216,202,-86,184);c.lineTo(86,184);c.quadraticCurveTo(216,202,236,330);c.lineTo(236,1400);c.lineTo(-236,1400);c.fill();line(c,[[-60,196],[110,400]],16,YE);
  c.fillStyle='#C98552';c.fillRect(-50,120,100,80);
  c.fillStyle=I;c.beginPath();c.ellipse(0,-20,186,196,0,0,TAU);c.fill();c.fillStyle='#E9A877';c.beginPath();c.ellipse(0,-6,166,174,0,0,TAU);c.fill();
  c.fillStyle='#2A2350';c.beginPath();c.moveTo(-172,-30);c.quadraticCurveTo(-160,-196,0,-200);c.quadraticCurveTo(160,-196,172,-30);c.quadraticCurveTo(120,-120,0,-140);c.quadraticCurveTo(-120,-120,-172,-30);c.fill();
  c.fillStyle='#E0252F';c.beginPath();c.arc(0,-74,15,0,TAU);c.fill();
  for(const k of[-1,1]){c.fillStyle='#F5B921';c.beginPath();c.arc(k*172,52,20,0,TAU);c.fill();c.strokeStyle=I;c.lineWidth=5;c.stroke();
    const big=mood==='shock'?46:34;c.fillStyle='#FFF';c.strokeStyle=I;c.lineWidth=7;c.beginPath();c.ellipse(k*68,-8,40,mood==='smirk'?20:big,0,0,TAU);c.fill();c.stroke();c.fillStyle=I;c.beginPath();c.arc(k*68+lx*14,-8+ly*(mood==='smirk'?0:12),16,0,TAU);c.fill();
    const by=mood==='shock'?-86:-62;line(c,mood==='smirk'?[[k*32,k>0?-78:-46],[k*104,k>0?-92:-52]]:mood==='shock'?[[k*36,by+4],[k*70,by-10],[k*106,by+8]]:[[k*32,by+10],[k*106,by-4]],14,I);}
  c.strokeStyle='#8A4B2C';c.lineWidth=7;c.beginPath();c.arc(0,34,15,.3,Math.PI-.3);c.stroke();
  if(mood==='shock'){c.fillStyle=I;c.beginPath();c.ellipse(0,98,32,36+Math.sin(t*20)*3,0,0,TAU);c.fill();c.fillStyle=OR;c.beginPath();c.ellipse(0,112,20,16,0,0,TAU);c.fill();}
  else if(mood==='smirk'){c.strokeStyle=I;c.lineWidth=12;c.beginPath();c.moveTo(-44,92);c.quadraticCurveTo(20,112,62,68);c.stroke();}
  else line(c,[[-38,96],[38,96]],12,I);
  c.restore();}
const sky=(c:Cx,t:number)=>{c.fillStyle=COL.blue;c.fillRect(-560,-980,1120,1960);c.fillStyle='rgba(255,243,220,.10)';for(let i=0;i<26;i++){const x=((rnd(i)*1300+t*(12+rnd(i,2)*22))%1300)-650,y=rnd(i,3)*1700-900;c.beginPath();c.ellipse(x,y,22+rnd(i,4)*20,9,.5+Math.sin(t+i)*.4,0,TAU);c.fill();}};
const ground=(c:Cx)=>{c.fillStyle=COL.deep;c.beginPath();c.ellipse(0,800,1000,370,0,0,TAU);c.fill();};
const snip=(c:Cx,x:number,y:number,u:number)=>{if(u<-.5||u>1)return;const o=u<0?.55*(1-cl((u+.5)/.5))+.05:.05,a=1-cl((u-.4)/.6);c.save();c.translate(x-(u<0?-u*90:0),y);c.rotate(-.25);c.globalAlpha=a;c.scale(1.15,1.15);
  for(const k of[-1,1]){c.save();c.rotate(k*o);line(c,[[-40,0],[95,0]],26,I);line(c,[[-40,0],[95,0]],13,'#FFF');c.strokeStyle=I;c.lineWidth=22;c.beginPath();c.arc(-78,k*26,28,0,TAU);c.stroke();c.strokeStyle=OR;c.lineWidth=11;c.stroke();c.restore();}
  c.restore();if(u>=0){c.save();c.globalAlpha=a;for(let i=0;i<9;i++){const g=i*TAU/9,r=50+eo(u)*120;line(c,[[x+Math.cos(g)*r*.6,y+Math.sin(g)*r*.6],[x+Math.cos(g)*r,y+Math.sin(g)*r]],10,CR);}c.restore();}};

// ---- the contact tree: [id, parent, letter, group that is cut away with it (stage), positions for the four stages]
type N={id:string,p:string,s:string,cut:number,g:string,at:number[][]};
const NODE:N[]=[
 {id:'A',p:'0',s:'A',cut:0,g:'A',at:[[-345,215]]},{id:'M',p:'0',s:'M',cut:0,g:'M',at:[[-185,120]]},{id:'R',p:'0',s:'R',cut:0,g:'R',at:[[290,170]]},
 {id:'P',p:'0',s:'P',cut:9,g:'',at:[[15,110],[0,270],[0,300],[0,310]]},
 {id:'PA',p:'P',s:'A',cut:1,g:'PA',at:[[-85,-20],[-270,80]]},{id:'PL',p:'P',s:'L',cut:1,g:'PL',at:[[-15,-110],[-85,-20]]},
 {id:'PR',p:'P',s:'R',cut:9,g:'',at:[[110,-30],[215,90],[0,130],[0,155]]},
 {id:'PRE',p:'PR',s:'E',cut:2,g:'PRE',at:[[80,-170],[110,-80],[-230,-40]]},
 {id:'PRI',p:'PR',s:'I',cut:9,g:'',at:[[190,-140],[320,-70],[190,-40],[0,0]]},
];
const LEAF:{n:string,p:string,cut:number,g:string,at:number[][]}[]=[
 {n:'AMIT',p:'A',cut:0,g:'A',at:[[-425,10]]},{n:'MEENA',p:'M',cut:0,g:'M',at:[[-390,-240]]},{n:'MOHIT',p:'M',cut:0,g:'M',at:[[-265,-430]]},
 {n:'PAPA',p:'PA',cut:1,g:'PA',at:[[-190,-190],[-390,-160]]},{n:'PLUMBER',p:'PL',cut:1,g:'PL',at:[[-85,-450],[-200,-360]]},
 {n:'PREETI',p:'PRE',cut:2,g:'PRE',at:[[85,-330],[45,-280],[-300,-330]]},
 {n:'PRINCE',p:'PRI',cut:9,g:'',at:[[205,-480],[225,-440],[60,-370],[-235,-330]]},{n:'PRIYA',p:'PRI',cut:9,g:'',at:[[275,-265],[400,-300],[345,-330],[235,-330]]},
 {n:'RAHUL',p:'R',cut:0,g:'R',at:[[400,-420]]},{n:'ROHAN',p:'R',cut:0,g:'R',at:[[425,-20]]},
];
const ROOT=[[0,400],[0,425],[0,440],[0,450]],LS=[.7,.92,1.08,1.45];

export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.blue);
  const tA2=cue.a2[0]-.05,tA3=cue.a3[0]-.08,tB=cue.b1[0]-.12,tC=cue.c1[0]-.05,tC2=cue.c2[0]-.08,tD=cue.d1[0]-.1,tD2=cue.d2[0]-.1,tG=cue.g1[0]-.2;
  const LIT=[cue.b2[0]+.1,cue.b3[0]+.12,cue.b4[0]+.1];
  const stg=(t:number,a:number[][])=>{let p=a[0].slice();CUT.forEach((k,i)=>{const n=a[Math.min(i+1,a.length-1)],u=io((t-k-.12)/.5);p=[lerp(p[0],n[0],u),lerp(p[1],n[1],u)];});return p;};
  const size=(t:number)=>{let s=LS[0];CUT.forEach((k,i)=>{s=lerp(s,LS[i+1],io((t-k-.12)/.5));});return s;};
  function tree(c:Cx,t:number,born:number,o:{lit?:boolean}={}){
    const lit=o.lit!==false,bt=lit?t:-1,pos:Record<string,number[]>={'0':stg(bt,ROOT)};NODE.forEach(n=>pos[n.id]=stg(bt,n.at));const s=size(bt),grow=(d:number)=>cl((t-born-d*.16)/.3);
    // trunk
    const tr=pos['0'];line(c,[[0,565],[tr[0],tr[1]]],62,I);line(c,[[0,565],[tr[0],tr[1]]],44,BARK);
    const lv=(id:string)=>id==='0'?0:id.length,on=(id:string)=>lit&&((id==='P'&&t>LIT[0])||(id==='PR'&&t>LIT[1])||(id==='PRI'&&t>LIT[2]));
    // a cut group falls as one piece around its foot
    const fall=(g:string,cut:number,par:number[],f:()=>void)=>{const u=lit&&cut<9?t-CUT[cut]:-1;if(u<=0){f();return;}if(u>1)return;const k=par[0]<0||g==='PRE'||g==='PL'||g==='PA'?-1:1;c.save();c.translate(par[0]+k*u*230,par[1]+u*u*1700-u*120);c.rotate(k*u*1.1);c.translate(-par[0],-par[1]);f();c.restore();};
    const each=(f:(it:any,leaf:boolean,par:number[],me:number[])=>void)=>{NODE.forEach(n=>{const u=pos[n.id];fall(n.g,n.cut,pos[({A:'0',M:'0',R:'0',PA:'P',PL:'P',PRE:'PR'} as any)[n.g]??'0'],()=>f(n,false,pos[n.p],u));});LEAF.forEach(l=>{fall(l.g,l.cut,pos[({A:'0',M:'0',R:'0',PA:'P',PL:'P',PRE:'PR'} as any)[l.g]??'0'],()=>f(l,true,pos[l.p],stg(bt,l.at)));});};
    each((it,leaf,par,me)=>{const d=lv(it.p),z=grow(d),w=[34,26,20,16][d]*Math.min(1.25,.75+s*.35),e=leaf?[me[0],me[1]+60*s]:me;limb(c,par,e,w+14,I,z);limb(c,par,e,w,!leaf&&on(it.id)?YE:BARK,z);
      if(leaf&&z>=1)for(const f of[.45,.62,.79]){const b=1-f,x=b*b*b*par[0]+3*b*b*f*par[0]+3*b*f*f*e[0]+f*f*f*e[0],m=(par[1]+e[1])/2,y=b*b*b*par[1]+3*b*b*f*m+3*b*f*f*m+f*f*f*e[1];c.fillStyle='#4FAE5A';c.beginPath();c.ellipse(x+14*s,y-4,15*s,7*s,-.5+Math.sin(t*3+x)*.25,0,TAU);c.ellipse(x-14*s,y+4,15*s,7*s,.5+Math.sin(t*3+y)*.25,0,TAU);c.fill();}});
    each((it,leaf,_p,me)=>{const d=lv(it.p),z=back((t-born-d*.16-.24)/.25);if(t<born+d*.16+.24)return;
      if(!lit){c.fillStyle=leaf?'#4FAE5A':BARK;c.beginPath();c.arc(me[0],me[1]+(leaf?60*s:0),(leaf?30:14)*z,0,TAU);c.fill();}
      else if(leaf)face(c,it.n,me[0],me[1],s*z,t,{sad:lit&&it.cut<9&&t>CUT[it.cut]});
      else{const l=on(it.id),a=LIT[it.id.length-1],b=l?1+.35*Math.max(0,1-Math.abs(t-a-.12)/.14):1;disc(c,it.s,me[0],me[1],[38,46,52,56][lit?CUT.filter(k=>t>k+.3).length:0]*z*b,l?YE:CR);}});
    if(lit){const S=[[['0',-90,-60],['0',150,-70]],[['P',-110,-90]],[['PR',-100,-80]]] as any[];CUT.forEach((k,i)=>S[i].forEach((a:any)=>{const u=(t-k)/.45;if(u>-.8&&u<1)snip(c,pos[a[0]][0]+a[1],pos[a[0]][1]+a[2],u);}));}
  }
  // the phone's search line, letters land one after the other
  function bar(c:Cx,t:number,L:[string,number][],y:number,z=1){if(z<=0)return;c.save();c.translate(0,y);c.scale(z,z);c.fillStyle=I;c.beginPath();c.roundRect(-330,-72,660,144,72);c.fill();c.fillStyle='#FFF';c.beginPath();c.roundRect(-318,-60,636,120,60);c.fill();c.strokeStyle=I;c.lineWidth=11;c.beginPath();c.arc(-255,-6,24,0,TAU);c.stroke();line(c,[[-238,12],[-220,30]],13,I);
    let n=0;L.forEach(([s,a])=>{if(t<a)return;const k=1+1.2*(1-eo((t-a)/.18));c.save();c.translate(-160+n*92,0);c.scale(k,k);text(c,s,0,0,104,t-a<.5?OR:I);c.restore();n++;});
    if(t%.7<.4){c.fillStyle=OR;c.fillRect(-205+n*92,-42,9,84);}c.restore();}
  function hook(c:Cx,t:number){sky(c,t);const pr=t>=PRESS,u=t-PRESS;
    c.save();c.globalAlpha=.16;c.fillStyle=CR;c.translate(0,-200);for(let i=0;i<14;i++){c.save();c.rotate(i*TAU/14+t*.12);c.beginPath();c.moveTo(0,0);c.lineTo(1700,-110);c.lineTo(1700,110);c.fill();c.restore();}c.restore();
    mummy(c,0,-190+Math.sin(t*3)*8,1.32*(1+.03*Math.sin(t*2.2)),t,pr?'shock':'look',Math.sin(t*5)*.8,1);
    // phone in front of her
    c.save();c.translate(0,330+(1-eo((t+.6)/.6))*200);c.rotate(Math.sin(t*2)*.012);c.fillStyle=I;c.beginPath();c.roundRect(-360,-240,720,900,60);c.fill();c.fillStyle=CR;c.beginPath();c.roundRect(-335,-215,670,860,42);c.fill();
    const ks='QWERTYUIOP'.split('');ks.forEach((k,i)=>{const x=-240+(i%5)*120,y=i<5?-130:0,hot=k==='P',d=hot&&pr?8:0;c.fillStyle=I;c.beginPath();c.roundRect(x-52,y-54+d,104,112,18);c.fill();c.fillStyle=hot?(pr?OR:YE):'#FFF';c.beginPath();c.roundRect(x-46,y-48+d,92,92,14);c.fill();text(c,k,x,y-3+d,72,hot&&pr?CR:I);});
    c.strokeStyle=OR;c.lineWidth=9;for(let k=0;k<2;k++){const r=((t*1.3+k*.5)%1);c.globalAlpha=1-r;c.beginPath();c.arc(240,0,60+r*70,0,TAU);c.stroke();}c.globalAlpha=1;
    // her finger comes down on P
    const f=cl(t/PRESS),gf=1-(1-f)*(1-f),fx=lerp(400,262,gf),fy=lerp(140,46,gf)-(pr?0:Math.sin(t*9)*10);c.save();c.translate(fx,fy);c.rotate(-.42);c.fillStyle=I;c.beginPath();c.roundRect(-41,-24,82,420,41);c.fill();c.fillStyle='#E9A877';c.beginPath();c.roundRect(-32,-15,64,400,32);c.fill();c.fillStyle='#D6336C';c.beginPath();c.roundRect(-20,-8,40,44,18);c.fill();line(c,[[-34,150],[34,150]],20,GREEN);line(c,[[-34,180],[34,180]],20,OR);c.restore();
    c.restore();
    chip(c,'MUMMY KE HAATH MEIN',0,-690,118,YE,I,1,-.02);chip(c,'TUMHARA PHONE!',0,-548,100,OR,CR,pr?0:1,.015);
    if(pr)chip(c,'P!',0,-492,180,OR,CR,back(u/.2),-.06);}
  const FIVE=['PAPA','PLUMBER','PREETI','PRINCE','PRIYA'],FT=[.03,.17,.32,.46,.6];
  const row=(c:Cx,n:string,x:number,y:number,w:number,h:number,bg:string,t:number,hot=false)=>{c.fillStyle=I;c.beginPath();c.roundRect(x-w/2-8,y-h/2-8,w+16,h+16,28);c.fill();c.fillStyle=bg;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,22);c.fill();text(c,n,x-w/2+88+h*.4+(h>150?70:36),y,h*.62,hot?CR:I,'left');c.save();c.beginPath();c.arc(x-w/2+(h>150?104:88),y,h*.4,0,TAU);c.clip();c.fillStyle='#FFF';c.fillRect(x-w/2,y-h/2,240,h);face(c,n,x-w/2+(h>150?104:88),y+h*.3,h/150,t,{sw:0,tag:' '});c.restore();};
  function found(c:Cx,t:number){sky(c,t);bar(c,t,[['P',0]],-660);const got=q('a2',.76);
    FIVE.forEach((n,i)=>{const a=q('a2',FT[i]);if(t<a)return;const z=back((t-a)/.22),hot=n==='PRIYA',sh=hot&&t>got?Math.sin(t*50)*7:0;c.save();c.translate(sh,-490+i*147);c.scale(z*(hot?1+.05*Math.sin(t*10):1),z);row(c,n,0,0,hot?830:760,118,hot?OR:HUE[n],t,hot);c.restore();});
    const m=back((t-got)/.25);if(t>got){mummy(c,-255,350,.62*m,t,'shock',1,-.6);chip(c,'PAKDE GAYE!',150,310,104,YE,I,m*.92,-.05);}else mummy(c,0,390,.55,t,'look',Math.sin(t*6),-1);}
  function scroll(c:Cx,t:number){sky(c,t);const got=q('a3',.55),ask=q('a3',.86),v=t<got?1:0,y0=(Math.min(t,got)-tA3)*2100;
    for(let i=0;i<30;i++){const y=((i*122-y0)%(30*122)+30*122)%(30*122)-980;if(y>700)continue;c.globalAlpha=t<got?.9:.28;c.fillStyle=['#B9C2E8',LILAC,'#D9DEF7'][i%3];c.beginPath();c.roundRect(-400,y-50,800,100,20);c.fill();c.fillStyle='rgba(11,15,46,.45)';c.beginPath();c.arc(-330,y,34,0,TAU);c.fill();c.fillRect(-270,y-14,220+rnd(i)*300,28);}c.globalAlpha=1;
    if(v){chip(c,'EK EK NAAM?',0,-650,150,I,CR,pop(t,tA3+.03,got),-.02);const z=back((t-q('a3',.22))/.25);if(t>q('a3',.22)){for(const [w,k] of [[70,I],[44,OR]] as [number,string][]){line(c,[[-240*z,-220*z],[240*z,220*z]],w,k);line(c,[[240*z,-220*z],[-240*z,220*z]],w,k);}}}
    else{const z=back((t-got)/.25);c.save();c.translate(0,-30);c.scale(z,z);row(c,'PRIYA',0,0,860,190,OR,t,true);c.restore();for(let i=0;i<12;i++){const g=i*TAU/12+t*.4,r=eo((t-got)/.4);line(c,[[Math.cos(g)*490*r,-30+Math.sin(g)*250*r],[Math.cos(g)*560*r,-30+Math.sin(g)*320*r]],12,YE);}
      chip(c,'MIL GAYI!',0,-560,170,YE,I,pop(t,got+.02,ask),-.03);chip(c,'KAISE?',0,-560,220,YE,I,pop(t,ask)*(1+.04*Math.sin(t*14)),.03);}}
  function grove(c:Cx,t:number){sky(c,t);ground(c);tree(c,t,tB+.05);
    if(t<cue.b2[0]-.02){chip(c,'NAAMON KA PED',0,-665,150,YE,I,pop(t,tB+.08,q('b1',.6)),-.02);chip(c,'1 DAAL = 1 AKSHAR',0,-665,130,CR,I,pop(t,q('b1',.61),cue.b2[0]-.02),.015);}
    else bar(c,t,[['P',LIT[0]],['R',LIT[1]],['I',LIT[2]]],-665,back((t-cue.b2[0]+.02)/.2));
    if(t>q('b4',.7)&&t<tC)for(let i=0;i<10;i++){const g=i*TAU/10+t;line(c,[[235+Math.cos(g)*165,-330+Math.sin(g)*165],[235+Math.cos(g)*200,-330+Math.sin(g)*200]],11,YE);}}
  // P R I drawn twice, then the two stems become one
  function once(c:Cx,t:number){sky(c,t);ground(c);const m=io((t-q('c1',.5))/.45),sp=io((t-tC)/.3)*(1-m)*225,Y=[310,155,0];line(c,[[0,565],[0,450]],62,I);line(c,[[0,565],[0,450]],44,BARK);
    ([['PRINCE',-1],['PRIYA',1]] as [string,number][]).forEach(([n,k])=>{const x=k*sp;const P=[[0,450],...Y.map(y=>[x,y])],e=[k*235,-243];for(const [w,cl2] of [[48,I],[32,m>=1?YE:HUE[n]]] as [number,string][]){for(let i=0;i<3;i++)limb(c,P[i],P[i+1],w,cl2);limb(c,P[3],e,w-6,cl2===I?I:HUE[n]);}});
    ([['PRINCE',-1],['PRIYA',1]] as [string,number][]).forEach(([n,k])=>{Y.forEach((y,i)=>{const p=Math.max(0,1-Math.abs(t-q('c1',.18+i*.08))/.14);disc(c,'PRI'[i],k*sp,y,56*(1+.3*p),m>=1?YE:HUE[n]);});face(c,n,k*235,-330,1.45,t);});
    chip(c,'P-R-I  =  P-R-I',0,-665,130,CR,I,pop(t,tC+.05,q('c1',.5)),-.015);chip(c,'SIRF 1 BAAR LIKHA',0,-665,128,YE,I,pop(t,q('c1',.56),tC2+.05),.015);
    const u=(t-q('c1',.5)-.45)/.5;if(u>0&&u<1){c.globalAlpha=1-u;c.strokeStyle=CR;c.lineWidth=14;c.beginPath();c.ellipse(0,155,90+u*260,230+u*150,0,0,TAU);c.stroke();c.globalAlpha=1;}}
  const TW:{x:number,y:number,x2:number,y2:number,d:number,k:number}[]=[];
  (function br(x:number,y:number,a:number,l:number,d:number){for(const k of[-1,0,1]){const i=TW.length,g=a+k*(.62-.03*d)+(rnd(i)-.5)*.34,L=l*(.8+rnd(i,2)*.4),x2=x+Math.sin(g)*L,y2=y-Math.cos(g)*L;TW.push({x,y,x2,y2,d,k:i});if(d<5)br(x2,y2,g,l*.8,d+1);}})(0,30,0,150,0);
  function crore(c:Cx,t:number){sky(c,t);ground(c);const g=cl((t-tC2-.05)/(q('c2',.4)-tC2-.05)),st=q('c2',.45);
    for(const b of TW){const z=eo((g*6.4-b.d)/1.2);if(z<=0)continue;line(c,[[b.x,b.y],[lerp(b.x,b.x2,z),lerp(b.y,b.y2,z)]],[24,17,12,8,5,3][b.d],b.d<3?BARK:'#A56B3F');}
    const sw=Math.sin(t*2);for(const b of TW)if(b.d>3){const z=back((g*6.4-b.d-.4)/.8);if(g*6.4-b.d-.4<=0)continue;c.fillStyle=['#4FAE5A',GREEN,'#FFB347','#FF8FD0','#6CCBFF',CR][b.k%6];c.beginPath();c.arc(b.x2+sw*4,b.y2+Math.cos(t*2+b.k)*4,(8+rnd(b.k)*6)*z,0,TAU);c.fill();}
    line(c,[[0,565],[0,450]],62,I);line(c,[[0,565],[0,450]],44,BARK);const Y=[450,310,170,30],K=[0,1,2].map(i=>lerp(st,q('c2',.68),i/2.4));
    for(let i=0;i<3;i++){line(c,[[0,Y[i]],[0,Y[i+1]]],48,I);line(c,[[0,Y[i]],[0,Y[i+1]]],32,BARK);}
    for(let i=0;i<3;i++){const u=eo((t-K[i])/.18);if(u>0)line(c,[[0,Y[i]],[0,lerp(Y[i],Y[i+1],u)]],32,YE);}
    for(let i=0;i<3;i++){const l=t>K[i],p=l?Math.max(0,1-Math.abs(t-K[i]-.1)/.15):0;disc(c,'PRI'[i],0,Y[i+1],54*(1+.35*p),l?YE:CR);if(l)chip(c,'KADAM '+(i+1),220,Y[i+1],62,I,YE,pop(t,K[i]+.05));}
    const n=Math.round(Math.pow(1e7,g));chip(c,n.toLocaleString('en-IN')+' NAAM',0,-665,130,I,YE,pop(t,tC2+.03),-.015);
    chip(c,'SIRF 3 KADAM',-292,170,62,OR,CR,pop(t,q('c2',.7))*(1+.05*Math.sin(t*12)),-.05);}
  function name(c:Cx,t:number){sky(c,t);ground(c);const a=q('d1',.45);tree(c,t,tD-.1,{lit:false});
    c.fillStyle='rgba(11,15,46,.45)';c.fillRect(-560,-980,1120,1960);
    const W=[-315,-105,105,315];'TRIE'.split('').forEach((s,i)=>{const z=back((t-tD-.25-i*.09)/.22);if(t<tD+.25+i*.09)return;if(i)line(c,[[W[i-1]+90,-410],[W[i]-90,-410]],26,YE);c.save();c.translate(W[i],-410+Math.sin(t*5+i)*8);c.scale(z,z);disc(c,s,0,0,96,YE);c.restore();});
    chip(c,'BOLO: "TRY"',0,-220,96,CR,I,pop(t,tD+.75),-.02);
    if(t>a){bar(c,t,[['P',a+.05],['R',a+.25],['I',a+.45]],20,back((t-a)/.2));['PRINCE','PRIYA'].forEach((n,i)=>{const b=a+.6+i*.12;if(t<b)return;const z=back((t-b)/.2);c.save();c.translate(0,170+i*138);c.scale(z,z);row(c,n,0,0,640,108,HUE[n],t);c.restore();});}}
  function gag(c:Cx,t:number){c.fillStyle='#5B2BC9';c.fillRect(-560,-980,1120,1960);c.fillStyle='rgba(255,243,220,.07)';for(let i=0;i<9;i++)c.fillRect(-560+((i*160+t*40)%1440)-160,-980,70,1960);
    const e=q('d2',.28),no=q('d2',.48),p=q('d2',.72);
    // the card is renamed
    const full='PRIYA',k=Math.floor((t-e+.28)/.05),nm=t<e-.28?full:t<e?full.slice(0,Math.max(0,5-k)):'PLUMBER'.slice(0,Math.min(7,Math.floor((t-e)/.055)+1));
    c.save();c.translate(0,-420);c.scale(pop(t,tD2+.05),pop(t,tD2+.05));c.fillStyle=I;c.beginPath();c.roundRect(-450,-130,900,260,44);c.fill();c.fillStyle=CR;c.beginPath();c.roundRect(-436,-116,872,232,34);c.fill();c.save();c.beginPath();c.arc(-318,0,96,0,TAU);c.fillStyle='#FFF';c.fill();c.clip();face(c,'PRIYA',-318,62,1.4,t,{sw:0,tag:' ',sad:t>no});c.restore();text(c,nm,-175,0,136,I,'left');if(t%.6<.35&&t<no){c.font='136px Anton';c.fillStyle=OR;c.fillRect(-165+c.measureText(nm).width,-60,10,120);}c.restore();
    chip(c,'NAAM BADAL DOON?',0,-665,118,YE,I,pop(t,tD2+.08,no),-.015);chip(c,'MAT KARNA!',0,-665,150,OR,CR,pop(t,no),.02);
    if(t>no&&t<p){const z=back((t-no)/.2);for(const [w,cc] of [[50,I],[30,OR]] as [number,string][]){line(c,[[-330*z,-420-80*z],[330*z,-420+80*z]],w,cc);line(c,[[330*z,-420-80*z],[-330*z,-420+80*z]],w,cc);}}
    mummy(c,-190,190+Math.sin(t*3)*6,1.08,t,t>p?'smirk':'look',t>p?1:Math.sin(t*4),t>p?0:-1);
    // the P key again
    c.save();c.translate(320,150);const b=t>p?1+.2*Math.max(0,1-(t-p)/.25):.9;c.scale(b*pop(t,tD2+.3),b*pop(t,tD2+.3));c.rotate(.06*Math.sin(t*6));c.fillStyle=I;c.beginPath();c.roundRect(-118,-118,236,250,38);c.fill();c.fillStyle=t>p?OR:'#FFF';c.beginPath();c.roundRect(-104,-104,208,204,28);c.fill();text(c,'P',0,-2,170,t>p?CR:I);c.restore();
    chip(c,'PLUMBER BHI P SE!',0,-205,92,YE,I,pop(t,p+.05),-.03);}
  function quiz(c:Cx,t:number){c.fillStyle=OR;c.fillRect(-560,-980,1120,1960);c.fillStyle='rgba(11,15,46,.09)';for(let i=0;i<9;i++){c.beginPath();c.arc(0,-100,160+i*150+((t*60)%150),0,TAU);c.lineWidth=40;c.strokeStyle='rgba(11,15,46,.06)';c.stroke();}
    const NM=['RAM','RAVI','RAVINA'],say=[q('g1',.36),q('g1',.45),q('g1',.54)],on=[0,1,2].map(i=>tG+.06+i*.07),same=q('g1',.68),ask=q('g2',.35);
    NM.forEach((n,i)=>{const z=pop(t,on[i])*(1+.1*Math.max(0,1-Math.abs(t-say[i]-.12)/.16));if(z<=0)return;const y=-470+i*165;c.save();c.translate(-140,y);c.scale(z,z);n.split('').forEach((s,j)=>{const x=-155+j*118+0,h=t>same&&j<2;const b=h?1+.12*Math.max(0,1-Math.abs(t-same-.1-j*.1)/.15):1;c.save();c.translate(x,0);c.scale(b,b);c.fillStyle=I;c.fillRect(-56,-68,112,136);c.fillStyle=h?YE:CR;c.fillRect(-48,-60,96,120);text(c,s,0,0,100,I);c.restore();});c.restore();});
    // an empty young tree: its shape gives nothing away
    const g=eo((t-tG-.2)/.5);line(c,[[0,470],[0,lerp(470,300,g)]],58,I);line(c,[[0,470],[0,lerp(470,300,g)]],38,BARK);
    c.save();c.translate(0,190);c.scale(g*(1+.02*Math.sin(t*5)),g*(1+.02*Math.sin(t*5)));for(const [r,col] of [[14,I],[0,'#4FAE5A']] as [number,string][]){c.fillStyle=col;c.beginPath();for(const [x,y,a] of [[-170,40,95],[170,40,95],[-85,-40,110],[85,-40,110],[0,50,120]]){c.moveTo(x+a+r,y);c.arc(x,y,a+r,0,TAU);}c.fill();}text(c,'?',0,0,t>ask?210:150,YE);c.restore();
    chip(c,'AB TUM!',0,-665,160,I,CR,pop(t,tG+.05,say[0]-.02),.02);chip(c,'PED PE LIKHO',0,-665,135,I,CR,pop(t,say[0],same),-.015);chip(c,'SAME SHURUAAT: 1 BAAR',0,-665,112,I,YE,pop(t,same,ask),.012);chip(c,'KUL KITNE AKSHAR?',0,-665,128,I,YE,pop(t,ask)*(1+.025*Math.sin(t*9)),-.015);}
  view.add(<Draw fn={c=>{const t=time();c.save();const h=[PRESS,q('a2',.76),...CUT,q('d2',.48)].find(h=>t>=h&&t<h+.28),k=h!==undefined?Math.pow(1-(t-h)/.28,2)*13:0;c.translate(Math.sin(t*95)*k,Math.cos(t*78)*k);
    const S:[number,(c:Cx,t:number)=>void][]=[[-1,hook],[tA2,found],[tA3,scroll],[tB,grove],[tC,once],[tC2,crore],[tD,name],[tD2,gag]];
    let f=S[0];for(const s of S)if(t>=s[0])f=s;if(t<tG+.35)f[1](c,t);
    for(const a of[tA2,tB,tC2,tD,tD2]){const w=1-Math.abs(t-a)/.09;if(w>0){c.globalAlpha=w*.7;c.fillStyle=CR;c.fillRect(-600,-1000,1200,2000);c.globalAlpha=1;}}
    if(t>=tG){const p=eo((t-tG)/.32);c.save();c.beginPath();c.arc(0,190,1500*p,0,TAU);c.clip();quiz(c,t);c.restore();}
    c.restore();}}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
