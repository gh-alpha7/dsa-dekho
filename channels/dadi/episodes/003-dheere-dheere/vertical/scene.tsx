import {makeScene2D,Txt} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {dadi,girl,diya,mc,Girl,SKIN} from './people';
import {oval,ln,mango,mangoTree,matka,pot,boat,sprout,charpai,stone,pw,powderTree,LEAF,LEAF2,WATER,SOIL,CLAY} from './garden';
type C2=CanvasRenderingContext2D;type V=[number,number];
const cue=C as any,END=cue.end as number;
const Q=(k:string,f:number)=>cue[k][0]+(cue[k][1]-cue[k][0])*f;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const seg=(t:number,a:number,d:number)=>io((t-a)/d);
const talk=(who:string,t:number)=>{for(const [a,b,w] of cue.talk)if(w===who&&t>=a&&t<=b){const i=t*25,k=Math.floor(i),e=cue.env;return cl(lerp(e[k]??0,e[k+1]??0,i-k)*1.05);}return 0;};
const CAP:Cap[]=[
 ['a1',0,'DADI! SUBAH *AAM* BOYA THA'],['a1',.5,'SHAAM HO GAYI'],['a1',.74,'*AAM KAHAN HAI?*'],
 ['a2',0,'ARE!'],['a2',.42,'*EK HI DIN* MEIN?'],
 ['a3',0,'*DAS BAAR* PAANI DIYA!'],['a3',.5,'AB *SAU BAAR* DUNGI!'],
 ['b1',0,'SAU BAAR?'],['b1',.24,'*KABIR* NE BHI'],['b1',.48,'*SAU GHADON* KI BAAT KAHI THI'],
 ['c3',0,'DEKHA! *SAU!*'],['c3',.42,'MAINE BHI *YAHI* KAHA THA!'],
 ['c4',0,'PURA TOH *SUN*'],['c4',.42,'RITU AAYE *PHAL HOY*'],
 ['d1',0,'*SAU GHADE* DAAL DO'],['d1',.36,'PHIR BHI PHAL'],['d1',.58,'APNE *MAUSAM* MEIN HI AAYEGA'],
 ['d2',0,'TOH PAANI DENA *BEKAAR* HAI?'],
 ['d3',0,'NA NA'],['d3',.13,'PAANI *DETE REHNA*'],['d3',.32,'BAS *JALDI* MAT MACHANA'],['d3',.56,'MITTI KE NEECHE'],['d3',.72,'BEEJ *CHUPCHAAP* KAAM KARTA HAI'],
 ['e1',0,'TU BHI CHALNA'],['e1',.17,'*AISE HI* SEEKHI THI'],['e1',.38,'ROZ *GIRI*'],['e1',.52,'ROZ *UTHI*'],['e1',.66,'PHIR EK DIN'],['e1',.9,'*DAUD PADI!*'],
 ['e2',0,'TOH *MERA AAM* KAB AAYEGA?'],
 ['e3',0,'KUCHH *BARAS* LAGENGE'],['e3',.27,'YE *PED* DEKH'],['e3',.44,'ISE *MAINE* BOYA THA'],['e3',.68,'JAB MAIN *TERE JITNI* THI'],
 ['f1',0,'*AARAAM SE* AANA, AAM'],['f1',.6,'MAIN *YAHIN* HOON'],
];
const FO=(z:number)=>`${z}px Anton`;
function strip(c:C2,s:string,x:number,y:number,z:number,bg:string,fg:string,rot:number,u:number,end=9){if(u<=0||end<=0)return;c.save();c.translate(x,y);c.rotate(rot);const k=lerp(1.4,1,back(u/.25))*io(end/.15);c.scale(k,k);c.globalAlpha=cl(u/.08);c.font=FO(z);const w=c.measureText(s).width/2+36;c.fillStyle=bg;c.fillRect(-w,-z*.68,w*2,z*1.36);c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.fillText(s,0,z*.05);c.restore();}
const mith=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,talk:talk('mithi',t),...o});
const cam=(c:C2,x:number,y:number,z:number)=>{c.scale(z,z);c.translate(-x,-y);};
const between=(t:number,a:number,b:number,d=.4)=>seg(t,a,d)*(1-seg(t,b,d));

// ---------- garden under the big tree. dusk 0 golden evening .. 1 blue dusk
const crescent=(c:C2,x:number,y:number,r:number)=>{c.fillStyle='#FFF8EA';c.beginPath();c.arc(x,y,r,.6,5.2);c.quadraticCurveTo(x-r*.55,y-r*.1,x+r*Math.cos(.6),y+r*Math.sin(.6));c.fill();};
function garden(c:C2,t:number,dusk:number,day=0,sun=1){
  const g=c.createLinearGradient(0,-960,0,260);g.addColorStop(0,mc(mc('#F59A3C','#1B2468',dusk),'#4FB4EA',day));g.addColorStop(.55,mc(mc('#FFD07A','#5A3C8E',dusk),'#9FDCF5',day));g.addColorStop(1,mc(mc('#FFF0B8','#D9708A',dusk),'#E6F7F2',day));c.fillStyle=g;c.fillRect(-1500,-1700,3000,2100);
  c.globalAlpha=(1-dusk)*sun;const sx=lerp(-330,-250,day),sy=lerp(-60,-330,day);const r=c.createRadialGradient(sx,sy,40,sx,sy,430);r.addColorStop(0,'rgba(255,250,215,.95)');r.addColorStop(1,'rgba(255,225,130,0)');c.fillStyle=r;c.fillRect(-900,-600,1200,1100);oval(c,sx,sy,92,92,'#FFF8DC');c.globalAlpha=1;
  for(let i=0;i<40;i++){c.globalAlpha=dusk*(.4+.4*Math.sin(t*2+i*2));oval(c,rnd(i,1)*1080-540,rnd(i,2)*700-930,3,3,COL.cream);}c.globalAlpha=1;
  // far fields and hedge
  c.fillStyle=mc('#A9B84A','#3A3A72',dusk);c.beginPath();c.moveTo(-1500,220);for(let i=0;i<=30;i++)c.lineTo(-1500+i*100,110-40*Math.sin(i*1.1)-(i%3)*14);c.lineTo(1500,300);c.lineTo(-1500,300);c.fill();
  c.fillStyle=mc('#6F9A3C','#2A3560',dusk);c.beginPath();for(let i=0;i<26;i++){const x=-1300+i*104;c.moveTo(x+90,215);c.arc(x,215,90-(i%3)*16,0,7);}c.fill();
  c.fillStyle=mc('#8FB04A','#33507A',dusk);c.fillRect(-1500,215,3000,1500);c.fillStyle=mc('#7A9A3E','#2B4468',dusk);for(let i=0;i<60;i++){const x=rnd(i,4)*2600-1300,y=260+rnd(i,5)*700;c.beginPath();c.moveTo(x-10,y);c.quadraticCurveTo(x-6+Math.sin(t*2+i)*4,y-26,x+Math.sin(t*2+i)*8,y-34);c.quadraticCurveTo(x+4,y-14,x+10,y);c.fill();}
}
/** trunk and the canopy that hangs into the picture from above */
function above(c:C2,t:number,dusk:number,x:number){
  const b=mc('#6B4028','#33234A',dusk);c.fillStyle=b;c.beginPath();c.moveTo(x-105,330);c.quadraticCurveTo(x-46,120,x-56,-300);c.lineTo(x-90,-1100);c.lineTo(x+110,-1100);c.lineTo(x+62,-300);c.quadraticCurveTo(x+52,120,x+130,330);c.closePath();c.fill();
  for(let i=0;i<8;i++)ln(c,[[x-34+i*11,-400+rnd(i)*200],[x-40+i*12,-120+rnd(i,2)*330]],5,mc('#54301D','#241738',dusk));ln(c,[[x,-420],[x-330,-700]],54,b);
  const A=[mc('#1F5C33','#16264E',dusk),mc(LEAF,'#1F3A5C',dusk),mc(LEAF2,'#2F5670',dusk)];
  for(const [k,f] of A.map((f,i)=>[i,f]) as [number,string][]){c.fillStyle=f;c.beginPath();for(let i=0;i<14;i++){const X=-780+i*120+k*40,Y=-790-k*70+Math.sin(i*1.9+k)*46+Math.sin(t*1.1+i)*5;c.moveTo(X+130,Y);c.arc(X,Y,130,0,7);}c.fill();c.fillRect(-1500,-1900,3000,1090-k*70);}
  for(let i=0;i<46;i++){const X=rnd(i,1)*1500-750,Y=-960+rnd(i,2)*330;c.save();c.translate(X,Y);c.rotate(1.3+rnd(i,3)*.9+Math.sin(t*1.6+i)*.1);oval(c,30,0,44,11,A[i%3]);c.restore();}
}
const hang=(c:C2,t:number,L:number[][])=>L.forEach(([x,y,s],i)=>{ln(c,[[x,y-130],[x+Math.sin(t*1.5+i)*5,y]],5,'#1F5C33');mango(c,x+Math.sin(t*1.5+i)*5,y,s,Math.sin(t*1.5+i)*.08);});

// ---------- 1: ten times water, where is my mango?
function first(c:C2,t:number){
  const a2=cue.a2[0],a3=cue.a3[0],zD=between(t,a2-.12,a3-.15,.35),wide=seg(t,a3-.1,.6),fl=seg(t,cue.flood,cue.b1[0]-cue.flood+.2);
  const boil=t>a2?-Math.abs(Math.sin(t*13))*20*zD:0;
  c.save();cam(c,lerp(lerp(0,335,zD),0,wide),lerp(lerp(lerp(20,-70,seg(t,Q('a1',.72),.28)),90,zD),40,wide),lerp(lerp(1+.05*seg(t,0,2.4)+.05*seg(t,Q('a1',.48),.3)+.24*seg(t,Q('a1',.72),.28),1.95,zD),.86,wide));
  garden(c,t,0,1-seg(t,Q('a1',.36),.7));above(c,t,0,350);hang(c,t,[[-430,-560,1],[-150,-600,.85],[150,-560,1],[470,-590,.9]]);
  const lift=fl*70;
  // Dadi on her charpai; the water lifts it
  const dy=205-lift*1.1+Math.sin(t*3)*6*fl;c.save();c.translate(348,dy);c.rotate(Math.sin(t*2.3)*.05*fl);charpai(c,0,0,.92);
  dadi(c,0,boil*.6,.86,{t,talk:talk('dadi',t),L:[lerp(-88,-60,zD),lerp(-110,-205,zD)],R:[lerp(90,120,fl),lerp(-100,-300-20*Math.sin(t*14),fl)],look:zD>.5?[-.3,.2]:[-.9,.2],smile:1,tilt:.05*Math.sin(t*1.4)-.08*zD+boil*.008});c.restore();
  if(zD>.3)for(let i=0;i<4;i++){const k=((t-a2)*.75+i*.25)%1;c.save();c.globalAlpha=zD*(1-k)*Math.min(1,k*6);c.translate(348+(i%2?1:-1)*(105+k*50),-120-k*150);c.rotate((i%2?.2:-.2));c.font=FO(50+k*14);c.textAlign='center';c.fillStyle=COL.coral;c.fillText('HA!',0,0);c.restore();}
  // empty basket
  c.save();c.translate(-375-60*fl,455-lift*.4);c.rotate(-.1*fl);oval(c,0,-86,112,26,'#7A4A1E');c.fillStyle='#D9A04A';c.beginPath();c.moveTo(-114,-86);c.quadraticCurveTo(-90,22,0,24);c.quadraticCurveTo(90,22,114,-86);c.quadraticCurveTo(0,-34,-114,-86);c.fill();for(let i=0;i<7;i++)ln(c,[[-86+i*29,-62+12*Math.sin(i*.52)],[-62+i*21,8+8*Math.sin(i*.52)]],5,'#A8752A');c.strokeStyle='#A8752A';c.lineWidth=11;c.beginPath();c.ellipse(0,-90,104,112,0,Math.PI,0);c.stroke();c.restore();
  // Mithi behind the pot, one huge eye in the lens
  const lens=1-seg(t,a3-.12,.3),mx=0,mg=560,ms=2.1,sway=Math.sin(t*1.9)*5,pour=seg(t,a3+.05,.3);
  const hR:V=[lerp(52,96,pour)+sway*.4,lerp(-218,-352,pour)];
  girl(c,mx,mg,ms,mith(t,{L:[lerp(-64,-96,pour),lerp(-140,-352,pour)],R:hR,look:[lens>.5?(t>Q('a1',.55)&&t<a2?.5:0):.3,lens>.5?(t>Q('a1',.55)?-.2:.7):-.2],smile:lerp(-.2,-.5,pour),puff:.35,tilt:lens*.05*Math.sin(t*1.3)+.03,bendL:lerp(14,-52,pour),bendR:lerp(-26,52,pour)}));
  if(lens>.02){const ex=mx+30*ms+sway,ey=mg-276*ms+Math.sin(t*2.4)*5,R=84;c.save();c.globalAlpha=lens;ln(c,[[ex+R*.6,ey+R*.75],[mx+hR[0]*ms+4,mg+hR[1]*ms+8]],22,'#7A4526');oval(c,ex,ey,R,R,SKIN);oval(c,ex,ey+4,66,60*(((t+1)%3.1)<.12?.15:1),'#FFFFFF');
    if(((t+1)%3.1)>=.12){oval(c,ex+Math.sin(t*2.2)*13,ey+12,38,40,'#5A3018');oval(c,ex+Math.sin(t*2.2)*13,ey+12,22,24,COL.ink);oval(c,ex+Math.sin(t*2.2)*13+12,ey-3,9,9,'#FFFFFF');}ln(c,[[ex-46,ey-66],[ex+42,ey-70]],11,'#2B1620');
    c.strokeStyle='#E0A02A';c.lineWidth=17;c.beginPath();c.arc(ex,ey,R,0,7);c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=9;c.beginPath();c.arc(ex,ey,R-20,3.5,4.4);c.stroke();c.restore();c.globalAlpha=1;}
  // her matka on her head, water comes down
  const n=t<cue.sau?0:1;
  const PX=lerp(0,70,fl)+Math.sin(t*2.2)*18*fl,PY=lerp(560,440,fl)+Math.sin(t*3.1)*10*fl,PR=Math.sin(t*2.5)*.12*fl;
  if(pour>0){const tip=-.95*seg(t,a3+.3,.3);matka(c,mx+4,mg-352*ms-10+60*(1-pour),1.35,tip,CLAY);
    const sw=seg(t,a3+.45,.25);if(sw>0){const X=mx-150,Y=mg-352*ms-150;c.strokeStyle=WATER;c.lineCap='round';for(const [w,col] of [[52,WATER],[20,'#C9EEFF']] as [number,string][]){c.strokeStyle=col;c.lineWidth=w+Math.sin(t*21)*4;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X-90,Y+90,X-90,lerp(Y+90,PY-250,sw));c.stroke();}}}
  pot(c,PX,PY,1.12,PR,q=>{oval(q,0,-258,164,31,'#3E9FD2');oval(q,0,-262,150,23,WATER);q.globalAlpha=.7;for(let i=0;i<2;i++){const k=(t*.5+i/2)%1;q.strokeStyle='#D8F4FF';q.lineWidth=4*(1-k);q.beginPath();q.ellipse(0,-260,150*k,24*k,0,0,7);q.stroke();}q.globalAlpha=1;{const f=between(t,.95,Q('a1',.42),.22);if(f>0){q.save();q.translate(-78,lerp(-150,-262,f));oval(q,0,0,54,44,'#4FAE3C');for(const e of [-26,26]){oval(q,e,-40,20,20,'#4FAE3C');oval(q,e,-42,13,13,'#FFFFFF');oval(q,e+4,-46,7,7,COL.ink);}q.strokeStyle='#1F5C33';q.lineWidth=6;q.lineCap='round';q.beginPath();q.arc(0,-18,26,.35,2.8);q.stroke();q.restore();}}
    boat(q,48+Math.sin(t*1.3)*30,-268+Math.sin(t*2.6)*4,.92,Math.sin(t*2.6)*.09);});
  // drips over the rim
  for(let i=0;i<5;i++){const k=(t*.9+i*.23)%1;c.globalAlpha=1-k;oval(c,PX+[-176,-90,40,128,184][i],PY-240+k*k*220,8,15,WATER);}c.globalAlpha=1;
  // a whole queue of pots comes in and tips over
  if(t>cue.sau-.15){for(let i=0;i<9;i++){const u=back((t-cue.sau+.1-i*.07)/.4),sd=i%2?1:-1,row=Math.floor(i/2),X=sd*(330+(row%2)*150+row*22),Y=lerp(-1100,-330+row*165,cl(u)),tp=sd*-1*1.15*seg(t,cue.sau+.35+i*.06,.3);if(t<cue.sau-.1+i*.07)continue;
      matka(c,X,Y,.95,tp,i%3?CLAY:'#A8562B');const w=seg(t,cue.sau+.5+i*.06,.25);if(w>0){const hx=X-sd*110,hy=Y-85;for(const [lw,col] of [[34,WATER],[12,'#C9EEFF']] as [number,string][]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo(hx-sd*46,hy+50,hx-sd*46,lerp(hy+50,520,w));c.stroke();}}}}
  if(fl>0){const Y=lerp(980,352,fl);c.globalAlpha=.86;c.fillStyle=WATER;c.beginPath();c.moveTo(-1500,1900);for(let i=0;i<=40;i++){const x=-1500+i*75;c.lineTo(x,Y+Math.sin(i*.9+t*5)*13);}c.lineTo(1500,1900);c.fill();c.globalAlpha=1;c.strokeStyle='#D8F4FF';c.lineWidth=9;c.beginPath();for(let i=0;i<=40;i++)c.lineTo(-1500+i*75,Y+Math.sin(i*.9+t*5)*13);c.stroke();}
  c.restore();
  const o=1-seg(t,a2-.2,.25);strip(c,'SUBAH BOYA...',0,-655,142,COL.yellow,COL.ink,-.03,1,o);strip(c,'AAM KAHAN HAI?',0,-480,136,COL.coral,COL.cream,.022,1,o);
  strip(c,'10 BAAR!',0,-650,160,COL.cream,COL.ink,-.03,t-a3-.05,cue.sau-t);strip(c,'100 BAAR!',0,-650,185,COL.coral,COL.cream,.03,t-cue.sau);void n;
}

// ---------- 2: the couplet in powder on the floor
const ROWS:[string,string,number,number,number][]=[['c1','DHEERE DHEERE RE MANA,',0,.5,-672],['c1','DHEERE SAB KUCHH HOY.',.52,1,-556],['c2','MALI SEENCHE SAU GHADA,',0,1,122],['c4','RITU AAYE PHAL HOY.',.42,1,240]];
const RC:V=[0,-215],RING:[number,number][]=[[166,27],[205,33],[244,40]];
function floor(c:C2,t:number,lit=0){c.fillStyle='#4A2438';c.fillRect(-900,-1100,1800,2200);const g=c.createRadialGradient(0,-215,60,0,-215,900);g.addColorStop(0,mc('#7A3E4A','#A8603A',lit));g.addColorStop(1,'rgba(74,36,56,0)');c.fillStyle=g;c.fillRect(-900,-1100,1800,2200);
  for(let i=0;i<120;i++){c.globalAlpha=.16;oval(c,rnd(i,1)*1200-600,rnd(i,2)*2000-1000,3+rnd(i,3)*5,2+rnd(i,4)*3,i%2?'#2E1424':'#B87A6A');}c.globalAlpha=1;}
const miniPot=(c:C2,x:number,y:number,k:number,i:number)=>{if(k<=0)return;c.save();c.translate(x,y);c.scale(k,k);oval(c,0,2,14,12,i%2?'#FF8A4A':'#FFB04A');c.fillStyle=i%2?'#FF8A4A':'#FFB04A';c.fillRect(-7,-16,14,8);c.fillStyle=COL.cream;c.fillRect(-10,-18,20,5);c.restore();};
const sunRays=(c:C2,r:number,t:number,k:number)=>{if(k<=0)return;for(let i=0;i<18;i++){const a=i*Math.PI/9+t*.5,q=back(cl(k*1.6-(i%6)*.06));c.save();c.rotate(a);c.fillStyle=i%2?'#FFD21F':'#FF8A2A';c.beginPath();c.moveTo(-17,-r);c.quadraticCurveTo(0,-r-(i%2?26:42)*q,17,-r);c.closePath();c.fill();c.restore();}};
function rangoli(c:C2,t:number){
  const T0=cue.b1[0]-.25,ri=seg(t,cue.ritu,.7),bare=seg(t,cue.phal-.1,.8),j=between(t,cue.jump-.05,cue.finger,.3),hid=seg(t,cue.jump-.17,.17)*(1-seg(t,cue.finger+.02,.3));
  floor(c,t,ri);const zi=1-seg(t,cue.c1[0]-.55,.8),z=1+.02*Math.sin(t*.7)+.75*zi;c.save();c.translate(0,-215+155*zi);c.scale(z,z);c.translate(0,215);
  // corner lotus patterns draw themselves
  for(const [X,Y] of [[-540,-930],[540,-930]])for(let i=0;i<9;i++){const k=back(cl((t-T0-.3-i*.07)/.4));if(k>0){c.save();c.translate(X,Y);c.rotate(i*.7+t*.05);oval(c,0,-96*k,24*k,60*k,['#FF5BA0','#FFD21F','#5BD0E8'][i%3]);c.restore();}}
  c.save();c.translate(RC[0],RC[1]);
  sunRays(c,262,t,ri);
  const cr=cl((t-T0-.5)/3.6);const circ=(r:number,u:number,col:string,w:number)=>{const n=60,p=Array.from({length:n+1},(_,i)=>[Math.cos(i/n*6.283-1.57)*r,Math.sin(i/n*6.283-1.57)*r]);pw(c,p,w,col,u,r);};
  circ(144,cr,'#FF5BA0',8);if(ri>0){c.globalAlpha=.3*ri;oval(c,0,0,144,144,'#FFD21F');c.globalAlpha=1;}
  powderTree(c,cl((t-T0-.35)/3.4),bare,bare,t);
  // a powder snail walks round the tree: dheere, dheere
  const sn=(t-cue.c1[0]+.2)/(cue.pots-cue.c1[0]+.1),so=1-seg(t,cue.pots-.25,.3);if(sn>0&&so>0){const a0=2.5,a1=a0+sn*4.4;c.globalAlpha=so;const q:number[][]=[];for(let i=0;i<=40;i++){const a=lerp(a0,a1,i/40);q.push([Math.cos(a)*192,Math.sin(a)*192]);}pw(c,q,7,'#5BD0E8',1,5);
    c.save();c.rotate(a1+Math.PI/2);c.translate(0,-192);const st=1+.12*Math.sin(t*7),K=1.35*back(cl(sn*8));c.scale(K,K);ln(c,[[-34*st,0],[30*st,0]],15,'#FFE9A8');ln(c,[[28*st,0],[40*st,-22]],12,'#FFE9A8');for(const e of [-5,7])ln(c,[[40*st,-22],[43*st+e,-44+Math.sin(t*5+e)*3]],4,'#FFE9A8');oval(c,-4,-24,27,25,'#FF5BA0');c.strokeStyle='#FFD21F';c.lineWidth=5;c.beginPath();for(let i=0;i<30;i++){const A=i*.42,R=2+i*.65;c.lineTo(-4+Math.cos(A)*R,-24+Math.sin(A)*R);}c.stroke();c.restore();c.globalAlpha=1;}
  let n=0;RING.forEach(([r,m],ring)=>{for(let i=0;i<m;i++,n++){const a=i/m*6.2832-1.57,k=back(cl((t-cue.pots-n*.0085)/.22));miniPot(c,Math.cos(a)*r,Math.sin(a)*r,k,i+ring);}});
  c.restore();
  // powder words
  ROWS.forEach(([id,s,a,b,y])=>{const L=s.length;c.font=FO(94);let x=-c.measureText(s).width/2,k=0;for(const wd of s.split(' ')){const t0=Q(id,lerp(a,b,k/L)),p=eo((t-t0+.08)/.3);c.font=FO(94);
      if(p>0){const hot=/SAU|GHADA|PHAL/.test(wd),w=c.measureText(wd).width;c.textAlign='left';c.textBaseline='middle';c.globalAlpha=p*(1-hid);c.fillStyle=hot?'#FFD21F':'#FFF3DC';c.fillText(wd,x,y);c.globalAlpha=1;
        const u=t-t0;if(u<.7)for(let i=0;i<16;i++){const q=rnd(i,k+y);c.globalAlpha=1-u/.7;oval(c,x+q*w+(rnd(i,3)-.5)*70*u,y+(rnd(i,4)-.5)*90-60*u,4,4,i%2?'#FFD21F':'#FF5BA0');}c.globalAlpha=1;}
      c.font=FO(94);x+=c.measureText(wd+' ').width;k+=wd.length+1;}});
  c.restore();
  // powder falls from Dadi's hand while she draws
  const b=seg(t,T0,.5)*(1-seg(t,cue.c1[0]-.1,.6));
  if(b>0){const u=t-T0,hx=lerp(260,20,seg(t,T0+.4,1.6))+Math.sin(u*5)*110,hy=-60+Math.cos(u*4)*70+(1-b)*900;for(let i=0;i<14;i++){const k=(t*2.4+i*.071)%1;c.globalAlpha=1-k*.6;oval(c,hx-26+Math.sin(i*9)*16*k,hy+30+k*110,5,5,['#FFD21F','#FF5BA0','#FFF3DC'][i%3]);}c.globalAlpha=1;
    ln(c,[[hx+1180,hy+1440],[hx+190,hy+240]],150,COL.coral);ln(c,[[hx+190,hy+240],[hx+40,hy+52]],82,SKIN);ln(c,[[hx+122,hy+206],[hx+180,hy+158]],16,COL.yellow);oval(c,hx+16,hy+22,54,48,SKIN);for(let i=0;i<4;i++)ln(c,[[hx+6-i*3,hy+10+i*13],[hx-34+i*3,hy+30+i*7]],22,SKIN);}
  strip(c,'KABIR NE BHI...',0,-650,146,COL.yellow,COL.ink,-.02,t-Q('b1',.24),cue.c1[0]-.3-t);
  // the two of them at the edge
  const inn=seg(t,cue.c1[0]-.2,.6),fg=between(t,cue.finger-.05,cue.ritu+.6,.25),by=610+(1-inn)*500;
  if(inn>0){dadi(c,375,by,.72,{t,talk:talk('dadi',t),L:[lerp(-86,-104,fg),lerp(-150-20*Math.sin(t*2),-330,fg)],R:[88,-96],look:[-.7,-.5],smile:1,tilt:.05*Math.sin(t*1.3)});
    const hop=-Math.abs(Math.sin(t*9))*60*j;c.save();girl(c,lerp(-385,0,j),lerp(by,430,j)+hop,lerp(.84,2.0,j),mith(t,{L:[lerp(-60,-104,j),lerp(-120,-370+Math.sin(t*16)*14,j)],R:[lerp(62,104,j),lerp(-120,-370-Math.sin(t*16)*14,j)],bendL:lerp(14,-52,j),bendR:lerp(-14,52,j),look:j>.3?[.1,0]:[.6,-.8],smile:t>cue.ritu?lerp(.9,.1,seg(t,cue.ritu,.4)):.9,tilt:.06*Math.sin(t*(j>.3?9:1.5))}));c.restore();}
  strip(c,'DEKHA? SAU!',0,-640,175,COL.coral,COL.cream,-.03,t-cue.jump,cue.finger-t);
}

// ---------- 3: the wheel of seasons
function season(c:C2,t:number){
  floor(c,t,.5);const turn=seg(t,cue.wheel,cue.garmi-cue.wheel),hot=t>cue.garmi?eo((t-cue.garmi)/.5):0;
  c.save();const z=1+.06*hot;c.translate(0,-150);c.scale(z,z);
  sunRays(c,452,t,hot);
  const S:[string,string,string][]=[['BAARISH','#2F6FB8','#8FD0F5'],['SARDI','#8FB8D8','#FFFFFF'],['GARMI','#FF9A2A','#FFE05A']];
  c.save();c.rotate(-turn*Math.PI*4/3+(turn>=1?0:0));
  S.forEach(([n,f,h],i)=>{const a0=-Math.PI/2-Math.PI/3+i*2.0944,a1=a0+2.0944;c.fillStyle=f;c.beginPath();c.arc(0,0,450,a0,a1);c.arc(0,0,262,a1,a0,true);c.closePath();c.fill();
    c.save();c.rotate(i*2.0944);for(let k=0;k<13;k++){const a=-1.57+(k-6)*.15,r=k%2?296:420;const X=Math.cos(a)*r,Y=Math.sin(a)*r;if(i===0)ln(c,[[X-4,Y-13],[X+4,Y+13]],7,h);else if(i===1){for(let q=0;q<3;q++)ln(c,[[X-Math.cos(q*1.05)*13,Y-Math.sin(q*1.05)*13],[X+Math.cos(q*1.05)*13,Y+Math.sin(q*1.05)*13]],5,h);}else{oval(c,X,Y,13,13,h);}}
    c.font=FO(96);c.textAlign='center';c.textBaseline='middle';c.fillStyle=i===1?COL.ink:COL.cream;c.fillText(n,0,-338);c.restore();
    ln(c,[[Math.cos(a0)*262,Math.sin(a0)*262],[Math.cos(a0)*450,Math.sin(a0)*450]],11,'#FFF3DC');});
  c.strokeStyle='#FFF3DC';c.lineWidth=12;for(const r of [262,450]){c.beginPath();c.arc(0,0,r,0,7);c.stroke();}c.restore();
  oval(c,0,0,256,256,mc('#5A2A44','#FFB84A',hot*.75));
  c.save();c.translate(20,-10);c.scale(1.35,1.35);powderTree(c,1,hot>0?eo((t-cue.garmi)/.7):0,hot>0?eo((t-cue.garmi-.1)/.8):0,t);c.restore();
  // the little powder gardener keeps pouring
  const ph=(t*2.2)%1,tp=Math.sin(ph*Math.PI);c.save();c.translate(-150,176);const Y='#FFE9A8';oval(c,0,-118,24,24,Y);c.fillStyle='#FF5BA0';c.beginPath();c.arc(0,-126,27,Math.PI,0);c.fill();oval(c,24,-134,10,10,'#FF5BA0');ln(c,[[0,-92],[0,-40]],20,Y);ln(c,[[0,-40],[-20,0]],14,Y);ln(c,[[0,-40],[20,0]],14,Y);ln(c,[[0,-82],[54,-88-14*tp]],11,Y);
  matka(c,84,-70-14*tp,.42,.4+1.0*tp,'#FF8A4A');if(tp>.4)for(let i=0;i<7;i++){const k=(t*3+i/7)%1;oval(c,118+k*26,-80+k*82,5,8,'#6FD0FF');}c.restore();
  // empty pots pile up behind him
  const N=Math.min(12,Math.floor((t-cue.d1[0])*3.2));for(let i=0;i<N;i++)miniPot(c,96+(i%4)*30+(Math.floor(i/4)%2)*12,186-Math.floor(i/4)*27,1.1,i);
  c.restore();
  // pointer
  c.fillStyle=COL.coral;c.strokeStyle=COL.cream;c.lineWidth=9;c.beginPath();c.moveTo(-38,-690);c.lineTo(38,-690);c.lineTo(0,-606);c.closePath();c.fill();c.stroke();
  strip(c,'MAUSAM AANE PAR',0,384,106,COL.yellow,COL.ink,-.02,t-cue.garmi-.15);strip(c,'ABHI NAHI...',0,384,106,COL.cream,COL.ink,.02,t-cue.wheel-.1,cue.garmi-t);
}

// ---------- 4: under the soil
function under(c:C2,t:number){
  const T0=cue.d2[0]-.25,dn=seg(t,cue.d3[0]-.1,1.1),p=cl((t-cue.day0)/(cue.day1-cue.day0)),day=1+Math.floor(p*19.001),G=-250;
  const f=(p*19)%1,run=p>0&&p<1,night=run?cl(-Math.sin(f*6.283)*2):0;
  c.save();cam(c,lerp(0,0,dn),lerp(-330,0,dn),lerp(1.35,1,dn));
  const g=c.createLinearGradient(0,-960,0,G);g.addColorStop(0,mc('#6FC4E8','#141C52',night));g.addColorStop(1,mc('#FFF0C0','#3A3A86',night));c.fillStyle=g;c.fillRect(-900,-1500,1800,1300);
  if(run){const h=f<.5?f*2:f*2-1,X=lerp(-560,560,h),Y=-520-Math.sin(h*Math.PI)*190;if(f<.5)oval(c,X,Y,54,54,'#FFE27A');else crescent(c,X,Y,46);}
  // Mithi looks over the edge
  girl(c,60,G+330,1.62,mith(t,{L:[-92,-212],R:[92,-212],bendL:-20,bendR:20,look:run?[Math.sin(p*19*6.283)*.9,.3]:[.05,.95],smile:t<cue.d3[0]?-.5:.5,puff:t<cue.d3[0]?.3:0,tilt:.08*Math.sin(t*1.5)}));
  // soil
  const s=c.createLinearGradient(0,G,0,900);s.addColorStop(0,'#7A4A2C');s.addColorStop(1,'#33190F');c.fillStyle=s;c.beginPath();c.moveTo(-900,G);for(let i=0;i<=36;i++)c.lineTo(-900+i*50,G+Math.sin(i*1.7)*7);c.lineTo(900,1500);c.lineTo(-900,1500);c.fill();
  for(let i=0;i<70;i++){const x=rnd(i,1)*1100-550,y=G+40+rnd(i,2)*1100;c.globalAlpha=.55;oval(c,x,y,8+rnd(i,3)*18,6+rnd(i,4)*11,i%3?'#5E3420':'#9A6A48',rnd(i)*3);}c.globalAlpha=1;
  // water sinks in
  for(let i=0;i<10;i++){const k=(t*.45+i*.1)%1,x=-240+rnd(i,6)*480;c.globalAlpha=(1-k)*.8*(p<1?1:.4);oval(c,x,G+20+k*260,7,12,WATER);}c.globalAlpha=1;
  const o=back(cl((t-cue.crack)/.45))*1,ro=eo((t-cue.crack-.15)/(cue.d3[1]+.2-cue.crack));
  const gl=c.createRadialGradient(-140,150,30,-140,150,330);gl.addColorStop(0,`rgba(255,220,120,${.18+.4*cl(o)})`);gl.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=gl;c.fillRect(-560,-200,860,720);
  stone(c,-140,lerp(150,90,cl(o)),1.05,cl(o)*(1+.04*Math.sin(t*5)),ro,p,t);
  // sleepy earthworm
  const aw=cl(o);c.save();c.translate(330,235);const W:number[][]=[];for(let i=0;i<=16;i++)W.push([-10+i*13,-40*Math.exp(-i*.45)*1+Math.sin(i*.7+t*2)*9]);W[0]=[-14,-58];ln(c,W,40,'#E88A9A');for(let i=3;i<15;i+=2)ln(c,[[W[i][0],W[i][1]-15],[W[i][0]+2,W[i][1]+15]],4,'#C9687E');oval(c,-14,-66,27,27,'#E88A9A');
  for(const q of [-9,9]){if(aw>.5){oval(c,-20+q,-70,7,9,'#FFFFFF');oval(c,-23+q,-69,4,5,COL.ink);}else ln(c,[[-25+q,-68],[-15+q,-68]],4,COL.ink);}
  c.fillStyle=COL.blue;c.beginPath();c.moveTo(-40,-82);c.lineTo(12,-84);c.lineTo(30,-128+Math.sin(t*2)*5);c.closePath();c.fill();oval(c,30,-130+Math.sin(t*2)*5,9,9,COL.cream);if(aw<.5)for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;c.globalAlpha=1-k;c.font=FO(24+30*k);c.fillStyle=COL.cream;c.textAlign='center';c.fillText('Z',10+k*46,-150-k*110);}c.globalAlpha=1;c.restore();
  c.restore();
  strip(c,'BEKAAR HAI?',0,-650,160,COL.coral,COL.cream,-.03,t-Q('d2',.3),cue.d3[0]-t);
  if(t>cue.d3[0]+.7&&t<cue.d3[1]+1){const k=run?1+.05*Math.sin(p*19*6.283):1;c.save();c.translate(-350,-85);c.scale(k,k);strip(c,`DIN ${Math.min(20,day)}`,0,0,92,COL.yellow,COL.ink,-.03,t-cue.d3[0]-.7);c.restore();}
  strip(c,'UPAR: KUCHH NAHI',0,-660,122,COL.cream,COL.ink,-.02,t-Q('d3',.55));
  if(t>cue.crack+.1){strip(c,'NEECHE:',262,-70,74,COL.coral,COL.cream,.03,t-cue.crack-.1);strip(c,'KAAM CHALU!',262,28,74,COL.coral,COL.cream,.03,t-cue.crack-.25);}
}

// ---------- 5: learning to walk
function baby(c:C2,t:number){
  const g=c.createLinearGradient(0,-960,0,500);g.addColorStop(0,'#FFD9C2');g.addColorStop(1,'#FFF3DC');c.fillStyle=g;c.fillRect(-900,-1100,1800,2200);
  const dash=seg(t,cue.dash,cue.catch-cue.dash),ct=seg(t,cue.catch-.05,.3);
  c.save();cam(c,lerp(-60,90,dash)*.8,40,lerp(1.05,1.16,ct));
  // verandah: wall, window with the tree, frames, mat
  c.fillStyle='#F2B79A';c.fillRect(-900,-1100,1800,1450);c.fillStyle='#E89E80';c.fillRect(-900,300,1800,60);c.fillStyle='#BFE3EE';c.beginPath();c.roundRect(-330,-440,330,400,[165,165,0,0]);c.fill();c.save();c.clip();mangoTree(c,-165,20,.5,t,0);c.restore();c.strokeStyle='#A8623A';c.lineWidth=20;c.beginPath();c.roundRect(-330,-440,330,400,[165,165,0,0]);c.stroke();ln(c,[[-165,-435],[-165,-40]],10,'#A8623A');ln(c,[[-330,-230],[0,-230]],10,'#A8623A');
  c.fillStyle='#C97A5A';c.fillRect(-900,360,1800,900);oval(c,0,470,640,74,'#C93F55');oval(c,0,466,600,60,'#E86A6A');for(let i=0;i<16;i++)oval(c,Math.cos(i*.393)*560,466+Math.sin(i*.393)*48,15,8,COL.yellow);
  // toy duck cart
  const dk=cue.bump.some((b:number)=>t>b&&t<b+.35)?-34*Math.abs(Math.sin(t*12)):0;c.save();c.translate(-10,440+dk);c.scale(.8,.8);oval(c,0,-46,62,36,COL.yellow);oval(c,52,-92,30,28,COL.yellow);c.fillStyle=COL.coral;c.beginPath();c.moveTo(78,-96);c.lineTo(108,-86);c.lineTo(78,-78);c.fill();oval(c,60,-98,5,5,COL.ink);for(const x of [-34,34]){oval(c,x,-6,18,18,'#8A5130');oval(c,x,-6,6,6,COL.cream);}c.restore();
  const X0=-330,G=480;let x=X0+20*seg(t,cue.e1[0],1.2),sit=0,wob=1;const B=cue.bump,U=cue.up;
  for(let i=0;i<2;i++){const u=t-B[i];if(u>-.12)sit=Math.max(sit,seg(t,B[i]-.12,.14)*(1-seg(t,U[i]-.05,.3)));}
  x=lerp(x,150,dash);wob=1-dash;
  const lean=Math.sin(t*6.5)*.16*wob*(1-sit);
  const hopD=ct>0&&t>cue.catch?-10*Math.abs(Math.sin(t*7)):0;
  dadi(c,330,G+hopD,1.42,{t,talk:talk('dadi',t),L:[lerp(-150,-92,ct),lerp(-190+12*Math.sin(t*4),-150,ct)],R:[lerp(20,-40,ct),lerp(-190-12*Math.sin(t*4),-120,ct)],bendR:20,look:[-.9,.2],smile:1,tilt:-.06+.04*Math.sin(t*1.6)});
  c.save();c.translate(x,G);c.rotate(lean-.18*sit);c.scale(1+.14*sit,1-.3*sit);girl(c,0,0,1.12,{t,L:[-92,lerp(-215+Math.sin(t*11)*24,-120,sit)],R:[92,lerp(-215-Math.sin(t*11)*24,-120,sit)],look:sit>.5?[0,-.1]:[.9,-.1],smile:sit>.5?(t-B[0]<1.2?-.2:.3):1,trim:'#FFFFFF',frock:'#5AA7E8',run:dash>0&&dash<1?t*17:(sit<.1&&dash===0?t*4:undefined)});c.restore();
  for(const b of B){const u=t-b;if(u>0&&u<.7){for(let i=0;i<9;i++){const a=Math.PI*(1+i/8),r=70+u*260;c.globalAlpha=1-u/.7;oval(c,x+Math.cos(a)*r,G-10+Math.sin(a)*r*.45,24*(1-u),20*(1-u),'#FFF3DC');}for(let i=0;i<5;i++){const a=t*4+i*1.256;c.globalAlpha=1-u/.7;const sx=x+Math.cos(a)*110,sy=G-300+Math.sin(a)*28;c.fillStyle=COL.yellow;c.beginPath();for(let k=0;k<10;k++){const q=k*.628,r2=k%2?9:21;c.lineTo(sx+Math.cos(q)*r2,sy+Math.sin(q)*r2);}c.fill();}c.globalAlpha=1;}}
  if(ct>0)for(let i=0;i<9;i++){const u=(t-cue.catch-i*.05);if(u>0){c.save();c.translate(230+Math.cos(i*.7)*(80+u*220),40+Math.sin(i*.7)*(60+u*160)-u*60);const s=.42*back(u/.3)*(1-cl((u-.8)/.6));c.scale(s,s);c.fillStyle=i%2?COL.coral:'#FF5BA0';c.beginPath();c.moveTo(0,52);c.bezierCurveTo(-95,-8,-52,-74,0,-30);c.bezierCurveTo(52,-74,95,-8,0,52);c.fill();c.restore();}}
  c.restore();
  // soft vignette of a memory
  const v=c.createRadialGradient(0,-60,520,0,-60,1020);v.addColorStop(0,'rgba(255,243,220,0)');v.addColorStop(1,'rgba(255,243,220,.95)');c.fillStyle=v;c.fillRect(-600,-1000,1200,2000);
  B.forEach((b:number,i:number)=>strip(c,i?'PHIR DHADAAM!':'DHADAAM!',0,-640,i?140:165,COL.coral,COL.cream,i?.03:-.04,t-b,U[i]+.1-t));
  strip(c,'PHIR UTHI',0,-640,150,COL.yellow,COL.ink,-.03,t-U[1]-.1,cue.dash-t);strip(c,'DAUD PADI!',0,-640,170,COL.yellow,COL.ink,.03,t-Q('e1',.9));
}

// ---------- 6: the tree Dadi planted
function years(c:C2,t:number){
  const cl0=seg(t,cue.climb-.15,1.2),rw=seg(t,cue.rewind-.1,cue.small-cue.rewind),fw=seg(t,cue.forward,.95);
  const k=lerp(lerp(1,.07,rw),1,fw),low=seg(t,cue.rewind-.25,.7);
  const camY=lerp(lerp(150,-70,cl0),lerp(105,-30,fw),low),z=lerp(lerp(1.45,1.0,cl0),lerp(1.3,.92,fw),low);
  const camX=lerp(lerp(-60,60,cl0),lerp(-70,30,fw),low);
  c.save();cam(c,camX,camY,z);const mem=rw*(1-fw);garden(c,t,0);
  if(mem>0){c.globalAlpha=.5*mem;c.fillStyle='#FFE0B0';c.fillRect(-1500,-1700,3000,3000);c.globalAlpha=1;}
  mangoTree(c,170,440,k,t,k>.8?1:0);
  const G=480,young=rw>.75&&fw<.55;
  if(!young){const back1=t<cue.rewind+1;const dx=back1?-10:-170;
    dadi(c,dx+0,G,1.05,{t,talk:talk('dadi',t),L:[-92,-110],R:cl0>0&&back1?[lerp(92,150,cl0),lerp(-100,-330,cl0)]:[92,-110+Math.sin(t*2)*6],look:cl0>.3&&back1?[.6,-.9]:[-.7,0],smile:1,tilt:.05*Math.sin(t*1.2)});
    if(back1)girl(c,-265,G,1.12,mith(t,{L:[-68,-120],R:[lerp(100,70,cl0),lerp(-205,-125,cl0)],look:cl0>.3?[.7,-.95]:[.9,-.1],smile:lerp(.1,.9,cl0),tilt:lerp(.02,.1,cl0)}));
    else girl(c,-330,G,1.0,mith(t,{L:[-80,-340+Math.sin(t*12)*12],R:[80,-340-Math.sin(t*12)*12],look:[.8,-.7],smile:1}));}
  else{const s=back(cl((rw-.75)/.25))*lerp(1,1.35,fw);girl(c,-120,G,1.2*s,{t,talk:0,frock:COL.coral,trim:COL.cream,L:[-60,-120],R:[104,-168+Math.sin(t*3)*6],look:[.8,.2],smile:1,tilt:.05*Math.sin(t*1.6)});
    if(fw<.1){matka(c,46,G-150+Math.sin(t*3)*6,.5,.85+.12*Math.sin(t*3),CLAY);for(let i=0;i<8;i++){const u=(t*1.8+i/8)%1;oval(c,92+u*42,G-196+u*u*170,6,10,WATER);}}}
  // leaves whirl while time runs
  const wh=Math.max(rw*(1-rw)*4,fw*(1-fw)*4);if(wh>0)for(let i=0;i<46;i++){const a=i*2.4+(fw>0?1:-1)*t*5,r=120+rnd(i)*520;c.save();c.globalAlpha=wh;c.translate(40+Math.cos(a)*r,80+Math.sin(a)*r*.75);c.rotate(a*2);oval(c,0,0,26,10,i%3?LEAF2:'#FFC21F');c.restore();}
  c.restore();
  strip(c,'KAB AAYEGA?',0,-650,155,COL.cream,COL.ink,-.03,t-Q('e2',.4),cue.e3[0]-t);strip(c,'KUCHH BARAS',0,-650,155,COL.yellow,COL.ink,.02,t-cue.e3[0]-.05,cue.climb-t);
  strip(c,'YE PED?',0,-660,150,COL.cream,COL.ink,-.02,t-cue.climb-.2,cue.rewind-t);strip(c,'DADI NE BOYA THA!',0,-655,124,COL.coral,COL.cream,.02,t-cue.rewind-.3,cue.forward-t);
  if(rw>.9&&fw<.1){c.save();c.translate(-70,-270);strip(c,'CHHOTI DADI',0,0,72,COL.cream,COL.ink,-.03,t-cue.small,cue.forward-t);c.restore();}
}

// ---------- 7: no hurry
function calm(c:C2,t:number){
  const nt=cl((t-cue.nights)/1.35),run=nt>0&&nt<1,f=(nt*2.5)%1,late=nt>=1,sp=(t-cue.sprout)/.7;
  const dusk=late?0:run?cl(.5+.5*Math.cos(f*6.283)):.85;
  c.save();cam(c,lerp(-20,0,seg(t,cue.sprout-.2,.6)),lerp(60,70,seg(t,cue.sprout-.2,.6)),1.02+.05*seg(t,cue.f1[0],3)+.07*seg(t,cue.sprout-.2,.6));
  garden(c,t,dusk,0,late?seg(t,cue.nights+1.3,.3):run?0:1);
  if(run){const h=f<.5?f+.5:f-.5;const day=f>.25&&f<.75;const u=day?(f-.25)*2:((f+.25)%1)*2;const X=lerp(-560,560,u),Y=-330-Math.sin(u*Math.PI)*200;if(day)oval(c,X,Y,60,60,'#FFE27A');else crescent(c,X,Y,60);void h;}
  above(c,t,dusk,390);
  for(let i=0;i<12;i++){const x=Math.sin(t*.5+i*2.1)*430,y=-120+Math.cos(t*.7+i*1.7)*280;c.globalAlpha=(late||run?0:1)*(.4+.6*Math.abs(Math.sin(t*2+i)));oval(c,x,y,16,16,'rgba(255,230,120,.35)');oval(c,x,y,6,6,'#FFF3A0');}c.globalAlpha=1;
  const hy=late?eo(sp):0,bow=1-seg(t,cue.nights,.3),joy=cl(sp)*(late?1:0),hop=joy>0?-Math.abs(Math.sin((t-cue.sprout)*7))*26:0,wh=talk('mithi',t);
  girl(c,175,575+hop,2.05,mith(t,{talk:wh*.7,L:[lerp(-82,-102,hy),lerp(-150,-330+Math.sin(t*13)*10,hy)],R:[lerp(74,102,hy),lerp(-196+Math.sin(t*2)*4,-330-Math.sin(t*13)*10,hy)],bendL:lerp(14,-52,hy),bendR:lerp(-24,52,hy),look:late&&joy>.1?[-.7,.6]:[-.75,.9],smile:1,tilt:lerp(-.13,0,1-bow)+.02*Math.sin(t*1.5)}));
  const px=-190,py=600;pot(c,px,py,1.05,0,q=>{oval(q,0,-258,164,31,SOIL);for(let i=0;i<14;i++)oval(q,-130+i*20,-260+Math.sin(i*3)*12,8,5,'#7A4A2C');if(late){q.save();q.translate(0,-252);sprout(q,cl(sp)*1,t);q.restore();}});
  // one small cupful
  const pr=between(t,cue.pour,cue.f1[1]-.2,.4);if(pr>0){c.save();c.globalAlpha=pr;c.translate(px+176,py-400);c.rotate(-.75);c.fillStyle='#E0A02A';c.beginPath();c.moveTo(-50,-26);c.quadraticCurveTo(-42,34,0,34);c.quadraticCurveTo(42,34,50,-26);c.closePath();c.fill();oval(c,0,-26,50,12,WATER);c.restore();for(let i=0;i<7;i++){const k=(t*1.7+i/7)%1;c.globalAlpha=pr*(1-k*.4);oval(c,px+128-k*30,py-390+k*112,6,11,WATER);}c.globalAlpha=1;}
  if(!late&&!run){c.save();diya(c,-440,470,.8,t);c.restore();}
  if(joy>0)for(let i=0;i<12;i++){const a=i*Math.PI/6+t*.3,l=150+12*Math.sin(t*6+i);ln(c,[[px+Math.cos(a)*l,py-360+Math.sin(a)*l],[px+Math.cos(a)*(l+34*joy),py-360+Math.sin(a)*(l+34*joy)]],9,'#FFF3A0');}
  c.restore();
  strip(c,'KOI JALDI NAHI',0,-650,146,COL.yellow,COL.ink,-.02,t-Q('f1',.55),cue.nights-t);strip(c,'KUCHH HAFTE BAAD',0,-650,132,COL.cream,COL.ink,.02,t-cue.nights-.35,cue.sprout-t+.1);strip(c,'NIKAL AAYA!',0,-650,170,COL.yellow,COL.ink,-.03,t-cue.sprout-.25);
}
/** the next picture opens inside a ring of leaves */
function open(c:C2,t:number,at:number,x:number,y:number,f:()=>void){const u=(t-at)/.6;if(u<=0)return;const R=1500*io(u);c.save();if(u<1){c.beginPath();c.arc(x,y,R,0,7);c.clip();}f();c.restore();if(u<1)for(let i=0;i<30;i++){const a=i*.2094+u;c.save();c.translate(x+Math.cos(a)*R,y+Math.sin(a)*R);c.rotate(a+1.3);oval(c,0,0,34+R*.09,14+R*.03,i%4===0?'#FFC21F':i%2?LEAF:LEAF2);c.restore();}}
const TB=cue.b1[0]-.3,TS=cue.d1[0]-.3,TU=cue.d2[0]-.28,TW=cue.e1[0]-.35,TY=cue.e2[0]-.3,TF=cue.f1[0]+.25;
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);
  view.add(<Txt text={'.'} fontFamily={'Anton'} opacity={0}/>);
  view.add(<Draw fn={c=>{const t=time();
    if(t<TB+.65)first(c,t);
    if(t<TS+.65)open(c,t,TB,0,-150,()=>rangoli(c,t));
    if(t<TU+.65)open(c,t,TS,0,-215,()=>season(c,t));
    if(t<TW+.65)open(c,t,TU,20,-160,()=>under(c,t));
    if(t<TY+.65)open(c,t,TW,-30,150,()=>baby(c,t));
    if(t<TF+.65)open(c,t,TY,-150,150,()=>years(c,t));
    open(c,t,TF,-190,250,()=>calm(c,t));
  }}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
