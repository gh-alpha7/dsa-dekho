import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {Cx,Pt,TAU,I,W,CR,YE,PINK,CYAN,GOLD,RED,GREEN,WALL,WALL2,NIGHT,PC,Mood,io,line,ol,poly,ell,rr,limb,text,chip,cross,note,padlock,dancer,head,bed,zzz,sky,room,ball} from './art';
const cue=C as any,END=cue.end as number,MAP=cue.map as string[],QMAP=cue.qmap as string[];
type Fl=[number,number,number,number,number,number];const ONE=cue.one as Fl[],THREE=cue.three as Fl[],QZ=cue.quiz as Fl[];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
const CAP:Cap[]=[
 ['a1',0,'*31ST* KI RAAT!'],['a1',.34,'NEECHE *PARTY*'],['a1',.62,'UPAR *UNCLE SO RAHE*'],
 ['a2',0,'*KITNE MINUTE* MEIN'],['a2',.6,'*JAAGENGE?*'],['a3',0,'NO MUSIC...'],['a3',.5,'*AFTER 10!*'],
 ['b1',0,'HAR MINUTE, PARTY'],['b1',.3,'*PADOSI* KE GHAR MEIN'],['b1',.5,'GHUS JAATI HAI'],['b1',.64,'*UPAR, NEECHE*'],['b1',.83,'*DAAYEIN, BAAYEIN*'],
 ['b2',0,'GHAR PE *TALA?*'],['b2',.47,'TOH *GHOOM KE* JAAYEGI!'],
 ['b3',0,'UNCLE TAK'],['b3',.24,'POORE *14 MINUTE*'],['b3',.52,'AARAAM SE SOO...'],['b3',.8,'*YA NAHI?*'],
 ['c1',0,'*RUKO!*'],['c1',.2,'PARTY *EK GHAR* MEIN NAHI'],['c1',.6,'*TEEN* MEIN SHURU HUI!'],
 ['c2',0,'TOH TEENO KA'],['c2',.35,'*ALAG ALAG* HISAAB?'],['c2',.82,'*NAHI!*'],
 ['c3',0,'TEENO GHAR'],['c3',.26,'*MINUTE ZERO!*'],['c3',.5,'PARTY TEENO SE'],['c3',.72,'*EK SAATH* PHAILEGI'],
 ['n1',0,'*EK!*'],['n2',0,'*DO!*'],['n3',0,'*TEEN!*'],['n4',0,'*CHAAR!*'],['n5',0,'*PAANCH!*'],['n5',.42,'UNCLE *JAAG GAYE!*'],
 ['d1',0,'YE KYA *HO RAHA HAI?*'],['d2',0,'ITNA *GHATIYA* GAANA?'],['d2',.52,'HATO!'],['d2',.68,'*DJ MAIN HOON!*'],
 ['e1',0,'YE WAHI *BFS* HAI'],['e1',.46,'BAS SHURU MEIN'],['e1',.7,'EK KI JAGAH *TEEN*'],
 ['e2',0,'NAAM?'],['e2',.14,'*MULTI-SOURCE BFS*'],['e2',.56,'*3* HON YA *30*'],['e2',.8,'*CHAKKAR EK HI!*'],
 ['e3',0,'INTERVIEW MEIN'],['e3',.3,'YAHI SAWAAL'],['e3',.52,'*SADE SANTARE*'],['e3',.77,'BAN KE AATA HAI'],
 ['g1',0,'*AB TUM*'],['g1',.27,'*2 GHARON* MEIN PARTY'],['g1',.7,'*3 PE TALA*'],['g2',0,'*AAKHRI GHAR* TAK'],['g2',.52,'*KITNE MINUTE?*'],
];
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1));
const slam=(t:number,a:number,f=1.7)=>t<a?0:lerp(f,1,eo((t-a)/.16));
function burst(c:Cx,x:number,y:number,t:number,n=26){if(t<0||t>1.5)return;for(let i=0;i<n;i++){const a=rnd(i,3)*TAU,v=240+rnd(i,4)*520;c.save();c.globalAlpha=1-cl((t-.9)/.6);c.translate(x+Math.cos(a)*v*eo(t/1.2),y+Math.sin(a)*v*eo(t/1.2)+330*t*t);c.rotate(t*8*(rnd(i,5)-.5));c.fillStyle=[YE,PINK,CYAN,W,GOLD][i%5];c.fillRect(-13,-7,26,14);c.restore();}}
// ---------- the building
const CW=148,CH=122,X0=-444,Y0=-530,cx=(k:number)=>X0+CW*(k+.5),cy=(r:number)=>Y0+CH*(r+.5),BB=Y0+CH*8;
interface BO{t:number,fl:Fl[],at:(d:number)=>number,col:(o:number)=>string,num?:boolean,mood?:Mood,still?:boolean,fly?:boolean,shell?:boolean,uncle?:number,extra?:Set<string>}
function flat(c:Cx,x:number,y:number,w:number,h:number,on:number,col:string,k:number,t:number,num:number|null,still=false){
  rr(c,x-w/2-7,y-h/2-7,w+14,h+14,8,'#D9CFFF',5);c.save();c.beginPath();c.rect(x-w/2,y-h/2,w,h);c.clip();
  c.fillStyle=NIGHT;c.fillRect(x-w/2,y-h/2,w,h);
  if(on<1){c.fillStyle='#2B3570';for(const a of[-1,1]){c.beginPath();c.moveTo(x+a*w/2,y-h/2);c.lineTo(x+a*w*.12,y-h/2);c.quadraticCurveTo(x+a*w*.2,y+h*.2,x+a*w*.36,y+h/2);c.lineTo(x+a*w/2,y+h/2);c.fill();}c.fillStyle='rgba(160,180,255,.16)';c.beginPath();c.moveTo(x-w*.3,y+h/2);c.lineTo(x+w*.1,y-h/2);c.lineTo(x+w*.24,y-h/2);c.lineTo(x-w*.16,y+h/2);c.fill();}
  if(on>0){const g=back(on);c.save();c.beginPath();c.arc(x,y,Math.max(0,g)*w,0,TAU);c.clip();room(c,x-w/2,y-h/2,w,h,col,t+k);c.restore();dancer(c,x+w*.06,y+h*.2+(1-eo(on))*h,h/150,k,t,{still});}
  c.restore();
  if(num!==null&&on>.2){const s=h/98,z=back((on-.2)/.6);c.save();c.translate(x-w/2+22*s,y+h/2-22*s);c.scale(z,z);ell(c,0,0,27*s,27*s,W,5);text(c,''+num,0,0,(num>9?36:42)*s,I);c.restore();}
}
function locked(c:Cx,x:number,y:number,w:number,h:number,z=1){rr(c,x-w/2-7,y-h/2-7,w+14,h+14,8,'#8E86AB',5);c.fillStyle='#4A4766';c.fillRect(x-w/2,y-h/2,w,h);c.fillStyle='#3A3754';for(let i=0;i<6;i++)c.fillRect(x-w/2,y-h/2+i*h/6,w,h/14);padlock(c,x,y+2,h/98*1.05*z);}
function shell(c:Cx,t:number){
  c.fillStyle=I;c.fillRect(X0-26,Y0-26,CW*6+52,CH*8+186);c.fillStyle=WALL;c.fillRect(X0-18,Y0-18,CW*6+36,CH*8+170);c.fillStyle='#4C3D96';c.fillRect(X0-18,BB+6,CW*6+36,146);for(const a of[-1,1]){rr(c,a*340-70,BB+34,140,90,8,'#FFD98A',6);line(c,[[a*340,BB+34],[a*340,BB+124]],6,I);}rr(c,-110,BB+20,220,132,10,'#FFE9A8',7);line(c,[[0,BB+20],[0,BB+152]],7,I);c.fillStyle=WALL2;for(let r=0;r<9;r++)c.fillRect(X0-18,Y0+r*CH-5,CW*6+36,10);
  rr(c,X0-36,Y0-32,CW*6+72,24,6,'#9C8BE8',5);
  for(let i=0;i<26;i++){const x=X0-20+i*37,o=.4+.6*Math.abs(Math.sin(t*6.49+i*1.9));ell(c,x,Y0-4+Math.sin(i*1.05)*4,7,9,[PINK,CYAN,YE,GREEN][i%4],3);c.fillStyle=`rgba(255,255,255,${.5*o})`;c.beginPath();c.arc(x,Y0-6,4,0,TAU);c.fill();}
}
function street(c:Cx,t:number){
  c.fillStyle='#231650';c.fillRect(-900,BB+152,1800,900);c.fillStyle='#8478C8';c.fillRect(-900,BB+146,1800,22);c.fillStyle=I;c.fillRect(-900,BB+140,1800,7);
  for(let i=0;i<8;i++){c.fillStyle='rgba(255,255,255,.4)';c.fillRect(-880+i*230,BB+372,120,14);}
  for(const [x,col] of [[-330,RED],[60,CYAN],[380,GOLD]] as [number,string][]){const y=BB+284;for(const a of[-1,1])ell(c,x+a*62,y,27,27,'#3A3555',7);poly(c,[[x-70,y-20],[x-50,y-52],[x+8,y-52],[x+30,y-20],[x+62,y-20],[x+44,y-92],[x+66,y-92],[x+88,y-14],[x+60,y-4],[x-60,y-4]],col,6);rr(c,x-66,y-70,82,20,9,'#2A2050',5);}
}
const G=THREE.filter(f=>f[2]===0),UN=[0,5];
function build(c:Cx,o:BO){
  const {t}=o;if(o.shell!==false)shell(c,t);
  for(let r=0;r<8;r++)for(let k=0;k<6;k++)if(MAP[r][k]==='#')locked(c,cx(k),cy(r),122,94);
  const D=new Map(o.fl.map(f=>[f[0]+','+f[1],f]));
  for(let r=0;r<8;r++)for(let k=0;k<6;k++){if(MAP[r][k]==='#')continue;const f=D.get(r+','+k)!,on=cl((t-o.at(f[2]))/.24),col=o.col(f[3]),x=cx(k),y=cy(r);
    if(r===0&&k===5){rr(c,x-68,y-54,136,108,8,YE,5);c.save();c.beginPath();c.rect(x-61,y-47,122,94);c.clip();c.fillStyle=on>0?col:'#27347A';c.fillRect(x-61,y-47,122,94);if(on>0)room(c,x-61,y-47,122,94,col,t);bed(c,x,y-2,.36,on>0?'wide':o.mood??'sleep',t,{bub:on>0?0:1});c.restore();
      if(on<=0)zzz(c,x+24,y-34,.45,t);if(on>0&&o.num!==false){c.save();c.translate(x-40,y+30);const z=back(on);c.scale(z,z);ell(c,0,0,27,27,W,5);text(c,''+f[2],0,0,f[2]>9?36:42,I);c.restore();}continue;}
    flat(c,x,y,122,94,on,col,(r*5+k*3)%8,t,o.num===false?null:f[2],o.still);}
  if(o.fly!==false)for(const f of o.fl){if(f[2]===0)continue;const a=o.at(f[2]),u=(t-a+.24)/.26;if(u<=0||u>=1)continue;const x=lerp(cx(f[5]),cx(f[1]),io(u)),y=lerp(cy(f[4]),cy(f[0]),io(u))-Math.sin(u*Math.PI)*26;note(c,x,y,1.15,o.col(f[3]),Math.sin(u*9)*.3);}
}
const cam=(c:Cx,x:number,y:number,z:number,f:()=>void)=>{c.save();c.scale(z,z);c.translate(-x,-y);f();c.restore();};
const Y=-662;
// ---------- time marks
const tB=cue.b1[0]-.16,tC=cue.c1[0]-.04,t2=cue.c2[0]-.12,t3=cue.c3[0]-.12,tD=cue.d1[0]-.12,tE=cue.e1[0]-.2,tN=cue.e2[0]-.1,tO=cue.e3[0]-.1,tG=cue.g1[0]-.18;
const s0=q('b1',.3),s1=q('b3',.44),A1=(d:number)=>d===0?-9:s0+(d-1)*(s1-s0)/13;
const NN=['n1','n2','n3','n4','n5'],A3=(d:number)=>d===0?q('c3',.26):cue[NN[d-1]][0]+.02;
const inv=(at:(d:number)=>number,t:number,m:number)=>{let k=0;for(let d=1;d<=m;d++)if(t>=at(d))k=d;return k;};
const routeOne=(()=>{const M=new Map(ONE.map(f=>[f[0]+','+f[1],f]));const p:Pt[]=[];let f=M.get('0,5')!;while(f[2]>0){p.unshift([f[0],f[1]]);f=M.get(f[4]+','+f[5])!;}p.unshift([f[0],f[1]]);return p;})();
const partial=(p:Pt[],u:number):Pt[]=>{const n=(p.length-1)*cl(u),k=Math.floor(n),o=p.slice(0,k+1);if(k<p.length-1)o.push([lerp(p[k][0],p[k+1][0],n-k),lerp(p[k][1],p[k+1][1],n-k)]);return o;};
const glowline=(c:Cx,p:Pt[],w:number,col:string)=>{line(c,p,w+14,I);line(c,p,w,col);};
const djs=(k:number)=>['DJ 1','DJ 2','DJ 3'][k];
export default makeScene2D(function*(view){
  const time=createSignal(0);
  // ---------- 1. cutaway: Uncle on top, party at the bottom
  function hook(c:Cx,t:number){
    const ask=cue.a2[0],nm=cue.a3[0]-.08,z=lerp(1,1.03,io((t-ask)/1.2))+.55*io((t-nm)/.35),fy=lerp(0,-300,io((t-ask)/1.2)),bump=Math.pow(Math.max(0,Math.sin(t*6.49*2)),6);
    sky(c,t);cam(c,0,lerp(fy,-345,io((t-nm)/.35))*(z-1)/z*1,z,()=>{
      c.fillStyle=I;c.fillRect(-500,-580,1000,2000);c.fillStyle=WALL;c.fillRect(-490,-572,980,2000);
      // Uncle's bedroom
      rr(c,-456,-550,912,372,14,'#24327C',8);c.save();c.beginPath();c.rect(-452,-546,904,364);c.clip();
      c.fillStyle='#2D3D92';for(let i=0;i<8;i++)c.fillRect(-452+i*126,-546,60,364);
      ell(c,-330,-440,52,52,W,7);const h=t*2;line(c,[[-330,-440],[-330+Math.cos(h)*34,-440+Math.sin(h)*34]],7,I);line(c,[[-330,-440],[-318,-462]],8,RED);
      rr(c,280,-500,130,150,8,'#F4EEFF',6);c.fillStyle='#FFB7A0';c.fillRect(288,-492,114,134);text(c,'31',345,-412,84,RED);text(c,'DEC',345,-468,38,I);
      bed(c,0,-330+bump*5,.98,t>nm&&t<cue.a3[1]+.1?'frown':'sleep',t,{finger:t>nm?eo((t-nm)/.2):0,talk:t>cue.a3[0]&&t<cue.a3[1],bub:t>nm?.0:1});c.restore();
      if(t<nm)zzz(c,150,-380,1.25,t+.6);
      for(const [y,h,a,b] of [[86,386,q('a1',.34),q('a1',.62)],[-550,372,q('a1',.62),ask]])if(t>a&&t<b){c.lineWidth=16+6*Math.sin(t*20);c.strokeStyle=YE;c.beginPath();c.roundRect(-456,y,912,h,14);c.stroke();}
      // dark floors
      for(let r=0;r<2;r++)for(let k=0;k<6;k++){const x=-385+k*154,y=-112+r*112;c.save();flat(c,x,y,118,74,0,PINK,k,t,null);c.restore();}
      // party
      rr(c,-456,86,912,1000,14,PINK,8);room(c,-452,90,904,990,t%.97<.485?PINK:'#C81E9B',t);ball(c,0,146,42,t);
      [[-360,0],[-215,1],[215,4],[360,2]].forEach(([x,k])=>dancer(c,x,310,1.45,k,t));
      for(const a of[-1,1]){rr(c,a*118-44,332+bump*4,88,150,8,'#241A52',6);ell(c,a*118,376,27+bump*5,27+bump*5,CYAN,6);ell(c,a*118,436,20+bump*4,20+bump*4,YE,6);}
      dancer(c,0,300,1.5,6,t);rr(c,-76,372,152,110,8,'#5B21B6',7);text(c,'DJ',0,410,62,YE);c.fillStyle='#5B1289';c.fillRect(-452,484,904,600);for(let i=0;i<8;i++)for(let j=0;j<5;j++)if((i+j+Math.floor(t*4.13))%2){c.fillStyle=[PINK,CYAN,YE][(i+j*2)%3];c.globalAlpha=.55;c.fillRect(-452+i*113,484+j*100,113,100);c.globalAlpha=1;}[[-330,5],[-110,3],[110,7],[330,1]].forEach(([x,k],i)=>dancer(c,x,770+(i%2)*26,1.95,k,t+.2));
      for(let i=0;i<7;i++){const u=(t*.42+i/7+.12)%1;c.save();c.globalAlpha=Math.min(1,u*6)*(1-cl((u-.8)/.2));note(c,-420+i*140+Math.sin(u*8+i)*26,110-u*330,1.5,[YE,CYAN,W][i%3],Math.sin(t*4+i)*.3);c.restore();}
    });
    if(t<nm){chip(c,'UNCLE KAB JAAGENGE?',0,-662,118,YE,I,1+.02*Math.sin(t*6.49));const g=t<ask?'?':['3','20','7','45','12','?'][Math.min(5,Math.floor((t-ask)/.2))];chip(c,g+' MINUTE',0,-56+(t>ask?lerp(0,150,io((t-ask)/.4)):0),136,I,W,(t>ask?1.12:1)*(1+.05*bump),-.025);}
    else chip(c,'NO MUSIC AFTER 10!',0,-640,122,RED,W,pop(t,nm+.1),-.02);
  }
  // ---------- 2. one party
  function one(c:Cx,t:number){
    const wide=io((t-q('b3',0)+.15)/.5),inb=io((t-cue.b2[0]+.15)/.4),z1=1.62,ar=q('b1',.6);
    let x=lerp(-150,-110,io((t-ar+.3)/.5)),y=lerp(190,150,io((t-ar+.3)/.5)),z=z1;
    x=lerp(x,-90,inb);y=lerp(y,98,inb);z=lerp(z,1.35,inb);x=lerp(x,0,wide);y=lerp(y,0,wide);z=lerp(z,1,wide);
    sky(c,t);cam(c,x,y,z,()=>{street(c,t);build(c,{t,fl:ONE,at:A1,col:()=>PINK,mood:t>q('b3',.8)?'one':'sleep'});
      if(t>ar&&t<cue.b2[0]){const X=cx(1),Yy=cy(5);[[0,-1,.64],[0,1,.74],[1,0,.83],[-1,0,.91]].forEach(([a,b,f])=>{const k=pop(t,q('b1',f));if(k<=0)return;c.save();c.translate(X+a*(CW/2),Yy+b*(CH/2));c.rotate(Math.atan2(b,a));c.scale(k*1.25,k*1.25);poly(c,[[-34,-13],[4,-13],[4,-32],[42,0],[4,32],[4,13],[-34,13]],YE,7);c.restore();});}
      if(t>cue.b2[0]&&t<cue.b3[0]+.1){const lx=cx(1),ly=cy(3),b=((t-cue.b2[0])*2.2)%1;if(t<q('b2',.6)){const u=b<.5?b*2:2-b*2;note(c,lerp(cx(1),lx,1)+Math.sin(b*6)*4+b*20,lerp(cy(4)-6,ly+44,u),1.3,YE,b*3);if(b>.45&&b<.65)ell(c,lx,ly,0,0,W,0);}
        const g=eo((t-q('b2',.45))/.6);if(g>0){const P=partial([[cx(1),cy(4)-17],[cx(0)+4,cy(4)-17],[cx(0)+4,cy(3)-17],[cx(0)+4,cy(2)-17],[cx(1),cy(2)-17]],g);glowline(c,P,12,YE);const e=P[P.length-1];ell(c,e[0],e[1],17,17,YE,6);}}
      if(t>q('b3',.2)){const P=partial(routeOne.map(([r,k])=>[cx(k)+4,cy(r)-17]),(t-q('b3',.2))/(s1-q('b3',.2)));c.globalAlpha=.92;glowline(c,P,11,YE);c.globalAlpha=1;}
    });
    const pn=inb*(1-wide);if(pn>0){const yb=lerp(-970,-524,pn);c.fillStyle='#1B1250';c.fillRect(-600,-1000,1200,yb+1000);c.fillStyle=YE;c.fillRect(-600,yb-8,1200,8);}
    const n=inv(A1,t,14);if(t<s1)chip(c,'MINUTE '+n,0,Y,124,YE,I,pop(t,tB+.15)*(1+.18*(1-cl((t-(n?A1(n):-9))/.16))));
    else chip(c,'14 MINUTE',0,Y,136,YE,I,slam(t,s1));
    const u=t-q('b3',.5);if(u>0){const zz=back(u/.25),op=t>q('b3',.8);c.save();c.translate(0,-120);c.scale(zz,zz);c.beginPath();c.arc(0,0,318,0,TAU);ol(c,'#24327C',12);c.save();c.beginPath();c.arc(0,0,312,0,TAU);c.clip();bed(c,0,-10,1.1,op?'one':'sleep',t,{bub:op?.5:1});c.restore();c.lineWidth=16;c.strokeStyle=YE;c.beginPath();c.arc(0,0,318,0,TAU);c.stroke();if(!op)zzz(c,130,-150,.95,t);c.restore();if(op){const k=pop(t,q('b3',.8));c.save();c.translate(196,-232);c.scale(k+.01,k+.01);c.rotate(.12+.06*Math.sin(t*12));ell(c,0,0,74,74,YE,9);text(c,'?',0,0,120,I);c.restore();}}
  }
  // ---------- 3. three parties
  function reveal(c:Cx,t:number){
    const k=q('c1',.58),sh=t<tC+.35?Math.sin(t*90)*14*(1-(t-tC)/.35):0;sky(c,t);c.save();c.translate(sh,0);street(c,t);build(c,{t,fl:THREE,at:d=>d?1e9:-9,col:o=>t>k+o*.17?PC[o]:o===0?PINK:NIGHT,num:false,still:t<k});
    G.forEach((g,o)=>{const a=o===0&&t<k?tC:k+o*.17;if(t<a||(o>0&&t<k)){if(o>0){locHide(c,g);}return;}const x=cx(g[1]),y=cy(g[0]),u=t-a;c.save();c.globalAlpha=.5;for(let i=0;i<10;i++){const an=i/10*TAU+t*.8;c.fillStyle=PC[o];c.beginPath();c.moveTo(x,y);c.arc(x,y,210*eo(u/.25)+14*Math.sin(t*13),an,an+.3);c.fill();}c.restore();
      const zz=back(u/.24);c.save();c.translate(x,y);c.scale(1.35*zz,1.35*zz);c.translate(-x,-y);flat(c,x,y,122,94,1,PC[o],[6,1,4][o],t,null,t<k);c.restore();if(t>k)chip(c,djs(o),x+(o===0?20:0),y-92,56,I,PC[o],zz);});
    c.restore();
    if(t<k)chip(c,'RUKO!',0,Y,140,RED,W,slam(t,tC+.05),-.02);else chip(c,'3 PARTY!',0,Y,140,YE,I,slam(t,k),.01);
  }
  function locHide(c:Cx,g:Fl){flat(c,cx(g[1]),cy(g[0]),122,94,0,PINK,1,0,null);}
  // ---------- 4. three separate sums?
  function separate(c:Cx,t:number){
    c.fillStyle='#FFE27A';c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,140,30,.25)';for(let i=0;i<12;i++)c.fillRect(-600,-960+i*160+((t*40)%160),1200,60);
    const no=q('c2',.82);
    [0,1,2].forEach(o=>{const x=-320+o*320,z=pop(t,t2+.12+o*.14);if(z<=0)return;const g=G[o],st=t2+.3+o*.14;c.save();c.translate(x,-90);c.scale(z,z);c.save();c.beginPath();c.rect(-170,-370,340,672);c.clip();c.scale(.325,.6);c.translate(0,42);shell(c,t);c.restore();
      for(let r=0;r<8;r++)for(let k=0;k<6;k++){const X=cx(k)*.325,Yy=(cy(r)+42)*.6,l=MAP[r][k]==='#',d=distFrom(o).get(r+','+k)??99,on=!l&&t>st+d*.09;c.fillStyle=l?'#4A4766':on?PC[o]:NIGHT;c.fillRect(X-20,Yy-29,40,58);if(l)padlock(c,X,Yy,.5);else if(on&&d===0)text(c,'0',X,Yy,44,W);}
      chip(c,'HISAAB '+(o+1),0,370,70,I,PC[o]);c.restore();});
    [-160,160].forEach((x,i)=>text(c,'+',x,-90,110*pop(t,t2+.4+i*.1)+1,I));
    chip(c,'ALAG ALAG?',0,Y,132,I,W,pop(t,t2+.12,no));chip(c,'NAHI!',0,Y,150,RED,W,slam(t,no),-.02);if(t>no)cross(c,0,-90,330*Math.min(1,back((t-no)/.2)),54);
  }
  const memo:Map<string,number>[]=[];function distFrom(o:number){if(memo[o])return memo[o];const D=new Map<string,number>(),Q:Pt[]=[[G[o][0],G[o][1]]];D.set(Q[0].join(','),0);while(Q.length){const [r,k]=Q.shift()!;for(const [a,b] of [[-1,0],[1,0],[0,1],[0,-1]]){const n=[r+a,k+b],s=n.join(',');if(MAP[n[0]]?.[n[1]]&&MAP[n[0]][n[1]]!=='#'&&!D.has(s)){D.set(s,D.get(r+','+k)!+1);Q.push(n);}}}return memo[o]=D;}
  // ---------- 5. all three at once
  function wave(c:Cx,t:number){
    const n=inv(A3,t,5),z0=A3(0),w=cue.n5[0],L=n?A3(n):z0,sc=1+.022*Math.exp(-7*Math.max(0,t-L))*(t>z0?1:0),ug=q('n5',.36);
    sky(c,t);cam(c,0,0,sc,()=>{street(c,t);build(c,{t,fl:THREE,at:A3,col:o=>PC[o],mood:n>=4?'one':n>=2?'frown':'sleep'});
      if(t<cue.n1[0]&&t>z0)G.forEach((g,o)=>{const x=cx(g[1]),y=cy(g[0]),u=((t-z0)*1.4)%1;c.lineWidth=10*(1-u)+1;c.strokeStyle=PC[o];c.beginPath();c.arc(x,y,70+u*110,0,TAU);c.stroke();const zz=back((t-z0)/.24);c.save();c.translate(x,y);c.scale(1+.2*zz,1+.2*zz);c.translate(-x,-y);flat(c,x,y,122,94,1,PC[o],[6,1,4][o],t,0);c.restore();});
    });
    const hx=n===0?0:-110;
    if(t<z0)chip(c,'TEENO GHAR...',0,Y,120,I,W,pop(t,t3+.12));
    else if(t<w){chip(c,n===0&&t>q('c3',.72)?'0 PE, EK SAATH!':'MINUTE '+n,hx,Y,132,n?YE:GREEN,n?I:W,slam(t,L,1.4));
      if(n>0){const zz=back((t-A3(1))/.25);c.save();c.translate(350,Y);c.scale(zz,zz);ell(c,0,0,90,90,'#24327C',9);c.save();c.beginPath();c.arc(0,0,87,0,TAU);c.clip();const j=Math.exp(-6*(t-L))*Math.sin((t-L)*50)*7;head(c,j,10,.62,n>=4?'one':n>=2?'frown':'sleep',t,{rot:-.08});c.restore();c.restore();}}
    else{chip(c,'14',-300,Y,120,'#8E86AB',W,pop(t,w));if(t>w+.12)line(c,[[-376,Y+30],[-376+152*eo((t-w-.12)/.15),Y+30-60*eo((t-w-.12)/.15)]],18,RED);chip(c,'5 MINUTE',120,Y,140,YE,I,slam(t,w+.05));}
    if(t>ug){const zz=back((t-ug)/.22);c.save();c.translate(0,-60);c.scale(zz,zz);c.fillStyle=PINK;for(let i=0;i<18;i++){const a=i/18*TAU+t;c.beginPath();c.arc(0,0,420,a,a+.18);c.lineTo(0,0);c.fill();}c.beginPath();c.arc(0,0,330,0,TAU);ol(c,CYAN,14);c.save();c.beginPath();c.arc(0,0,324,0,TAU);c.clip();room(c,-330,-330,660,660,CYAN,t);bed(c,Math.sin(t*50)*5,-10-Math.abs(Math.sin(t*12))*14,1.12,'wide',t,{bub:0});c.restore();c.restore();burst(c,30,-20,t-ug,20);}
  }
  // ---------- 6. DJ Uncle
  function man(c:Cx,x:number,y:number,s:number,t:number,o:{dj:number,talk:boolean,tap?:number}){ // origin: feet
    c.save();c.translate(x,y);c.scale(s,s);const d=o.dj,b=d>=1?Math.sin(t*12.98):0,j=d>=1?-Math.abs(Math.sin(t*6.49))*20:0;
    for(const a of[-1,1]){limb(c,[[a*34,-60],[a*36,-14]],24,'#C98350');ell(c,a*42,-8,32,13,'#3D63D8',6);}
    c.translate(0,j);c.beginPath();c.moveTo(-84,-250);c.lineTo(84,-250);c.lineTo(100+b*8,-48);c.lineTo(-100+b*8,-48);c.closePath();ol(c,'#3FA7E0',8);c.save();c.clip();c.strokeStyle='#FFFFFF';c.lineWidth=5;for(let i=-3;i<4;i++){line(c,[[i*30,-250],[i*36,-40]],4,'rgba(255,255,255,.7)');}for(let i=0;i<5;i++)line(c,[[-120,-220+i*40],[120,-220+i*40]],4,'rgba(20,20,90,.35)');c.restore();
    c.beginPath();c.moveTo(-74,-420);c.quadraticCurveTo(-116,-300,-88,-240);c.lineTo(88,-240);c.quadraticCurveTo(116,-300,74,-420);c.closePath();ol(c,W,8);c.beginPath();c.moveTo(-40,-424);c.quadraticCurveTo(0,-350,40,-424);c.closePath();ol(c,'#C98350',5);
    const arm=(a:number,h:Pt)=>{limb(c,[[a*82,-396],[(a*82+h[0])/2+a*26,(-396+h[1])/2+26],h],30,'#C98350');ell(c,h[0],h[1],23,23,'#C98350',6);};
    if(d<=0){const u=44*(o.tap??0);line(c,[[150,-430-u],[158,-20-u]],24,I);line(c,[[150,-430-u],[158,-20-u]],13,'#A8703C');arm(1,[150,-300-u]);arm(-1,[-108,-270]);}
    else{arm(-1,[-170,-560+b*26]);if(d<1){arm(1,[150,-600]);}else arm(1,[176,-590-b*30]);}
    head(c,0,-520,1.02,d<=0?'angry':'cool',t,{talk:o.talk,cap:d<=0,phones:d>=1,rot:b*.08});c.restore();
  }
  function dj(c:Cx,t:number){
    const h=q('d2',.52),k=q('d2',.68),go=cue.d2[1]+.04,cool=t>=k,stick=cue.d1[0];
    sky(c,t,cool?cl((t-k)/.3):0);
    if(cool){c.save();c.globalAlpha=.4;c.translate(0,-120);for(let i=0;i<14;i++){c.fillStyle=[PINK,CYAN,YE][i%3];const a=i/14*TAU+t*.5;c.beginPath();c.moveTo(0,0);c.arc(0,0,1400,a,a+.2);c.fill();}c.restore();}
    // open roof: wall with lights, crowd
    c.fillStyle=I;c.fillRect(-600,238,1200,900);c.fillStyle=cool?'#C81E9B':'#5D4BB0';c.fillRect(-600,246,1200,900);c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<9;i++)for(let j=0;j<6;j++)if((i+j+(cool?Math.floor(t*4.1):0))%2)c.fillRect(-600+i*134,246+j*110,134,110);
    if(!cool&&t<h){rr(c,-190,-520,380,770,10,'#2A1B66',10);c.fillStyle='#FFE9A8';c.fillRect(-178,-508,356,752);}
    [[-430,3],[-300,0],[300,4],[430,2]].forEach(([x,z],i)=>dancer(c,x,170-(i%3?0:30),1.55,z,cool?t:tD,{still:!cool}));
    if(!cool)[-380,370].forEach((x,i)=>chip(c,'!',x,-120,100,W,I,pop(t,stick+.3+i*.15,h)));
    const p=eo((t-tD)/.3),TP=[cue.d1[1]+.06,cue.d1[1]+.36,cue.d2[0]+.02,q('d2',.26)],hit=TP.reduce((v,a)=>t>a&&t<a+.3?1-(t-a)/.3:v,0),up=TP.reduce((v,a)=>t>a-.14&&t<=a?(t-a+.14)/.14:v,0),push=t<h?1+.13*io((t-tD-.2)/(h-tD-.2)):1;c.save();c.translate(0,238+Math.sin(t*80)*9*hit);c.scale(push,push);c.translate(0,-238);
    man(c,0,cool?250:lerp(270,250,p),cool?1.02:1.02*lerp(.8,1,p),t,{dj:cool?1:0,tap:up,talk:t<cue.d1[1]||(t>cue.d2[0]&&t<cue.d2[1])});
    c.restore();
    if(t>h&&t<h+.9){const u=(t-h)/.9;c.save();c.translate(lerp(-180,-900,u),40-Math.sin(u*Math.PI)*300);c.rotate(-u*7);dancer(c,0,0,1.6,6,t,{still:true});c.restore();}
    if(cool){const u=(t-k)/.9;if(u<1){c.save();c.translate(lerp(0,520,u),-420-Math.sin(u*2.6)*420);c.rotate(u*9);c.beginPath();c.arc(0,0,90,Math.PI,0);c.closePath();ol(c,'#A8452C',8);ell(c,0,-92,24,22,GOLD,7);c.restore();}}
    [[-370,5],[-130,7],[120,1],[360,2]].forEach(([x,z],i)=>dancer(c,x,790+(i%2)*24,2,z,cool?t+.2:tD+.2,{still:!cool}));
    const dz=t<h?0:back((t-h)/.25);if(dz>0){c.save();c.translate(0,lerp(500,0,cl(dz)));rr(c,-330,120,660,240,16,'#2A1B66',10);rr(c,-330,112,660,38,8,'#5B47C4',8);for(const a of[-1,1]){ell(c,a*190,240,84,84,I,7);ell(c,a*190,240,30,30,a<0?PINK:CYAN,5);const g=t*6*a;line(c,[[a*190+Math.cos(g)*40,240+Math.sin(g)*40],[a*190+Math.cos(g)*72,240+Math.sin(g)*72]],7,W);}for(let i=0;i<5;i++){const v=30+70*Math.abs(Math.sin(t*9+i*1.4));c.fillStyle=[PINK,YE,CYAN,YE,PINK][i];c.fillRect(-62+i*26,300-v,18,v);}c.restore();}
    if(t<cue.d2[0]-.1)chip(c,'SANNATA...',0,Y,120,I,W,pop(t,tD+.3));else if(t<k)chip(c,'GHATIYA GAANA!',0,Y,124,RED,W,pop(t,cue.d2[0]),-.015);
    else if(t<go+.05)chip(c,'DJ UNCLE!',0,Y,164,YE,I,slam(t,k),-.02);
    else{chip(c,'HAPPY NEW YEAR!',0,-645,140,YE,I,slam(t,go+.05)*(1+.03*Math.sin(t*13)),-.02);for(let i=0;i<40;i++){const u=(t*.6+rnd(i,1))%1;c.save();c.translate(-540+rnd(i,2)*1080+Math.sin(t*3+i)*20,-960+u*1500);c.rotate(t*5+i);c.fillStyle=[PINK,YE,CYAN,W][i%4];c.fillRect(-10,-6,20,12);c.restore();}}
    if(t>k)burst(c,0,-200,t-k,34);
  }
  // ---------- 7. the first graph reel turns into the building
  const SX=.8,gx=(k:number)=>cx(k)*SX,gy=(r:number)=>cy(r)*SX-118;
  function bfsLink(c:Cx,t:number){
    const m=q('e1',.44),u=io((t-m)/.5),th=q('e1',.72);c.fillStyle=COL.blue;c.fillRect(-600,-1000,1200,2000);c.save();c.globalAlpha=u;sky(c,t);street(c,t);c.restore();
    c.globalAlpha=1;const D=new Map(ONE.map(f=>[f[0]+','+f[1],f[2]])),T3=new Map(THREE.map(f=>[f[0]+','+f[1],f]));
    if(u>0){c.save();c.globalAlpha=u;rr(c,X0*SX-14,Y0*SX-118-12,CW*6*SX+28,CH*8*SX+24,8,WALL,7);c.restore();}
    for(let r=0;r<8;r++)for(let k=0;k<6;k++){if(MAP[r][k]==='#')continue;for(const [a,b] of [[0,1],[1,0]])if(MAP[r+a]?.[k+b]&&MAP[r+a][k+b]!=='#')line(c,[[gx(k),gy(r)],[gx(k+b),gy(r+a)]],lerp(9,4,u),u>.5?'rgba(255,255,255,.55)':'#8FA0F5');}
    for(let r=0;r<8;r++)for(let k=0;k<6;k++){const x=gx(k),y=gy(r);if(MAP[r][k]==='#'){if(u>.3)locked(c,x,y,92*u,70*u);continue;}const d=D.get(r+','+k)!,f=T3.get(r+','+k)!;
      const on1=t>tE+.25+d*.075,on3=t>th+f[2]*.12,w=lerp(27,47,u),h=lerp(27,36,u);c.beginPath();c.roundRect(x-w,y-h,w*2,h*2,lerp(27,7,u));
      ol(c,t<m?(on1?(d===0?COL.coral:COL.yellow):'#C9D2FF'):on3?PC[f[3]]:u<.6&&on1?COL.yellow:NIGHT,6);
      if(t<m&&on1)text(c,''+d,x,y,d>9?32:36,I);else if(on3&&t>=th)text(c,''+f[2],x,y,48,f[3]===0?W:I);
      if(t<m&&d===0||t>=th&&f[2]===0){const z=((t*1.5)%1);c.lineWidth=8*(1-z)+1;c.strokeStyle=W;c.beginPath();c.arc(x,y,40+z*60,0,TAU);c.stroke();}}
    chip(c,t<m?'BFS: 1 SHURUAAT':t<th?'EK CHEEZ BADLI...':'3 SHURUAAT',0,Y,120,t<m?COL.coral:t<th?W:YE,t<m?W:I,t<m?pop(t,tE+.1):slam(t,t<th?m:th));
    // the queue
    c.save();c.translate(0,-14);text(c,'QUEUE',-330,392,64,W);const n=t<th?1:3;for(let i=0;i<4;i++){const x=-150+i*130;c.setLineDash([12,10]);c.lineWidth=5;c.strokeStyle='rgba(255,255,255,.6)';c.strokeRect(x-52,342,104,100);c.setLineDash([]);}
    for(let i=0;i<n;i++){const z=i===0?pop(t,tE+.2):pop(t,th+i*.13);if(z<=0)continue;c.save();c.translate(-150+i*130,392);c.scale(z,z);rr(c,-50,-48,100,96,10,t<m?COL.coral:PC[i],7);text(c,'0',0,0,76,t<m||i===0?W:I);c.restore();}c.restore();
  }
  // ---------- 8. the name
  function name(c:Cx,t:number){
    const n=q('e2',.14),x=q('e2',.56),y=q('e2',.8),AT=(d:number)=>tN-2;
    sky(c,t);const more=t>x;c.save();c.globalAlpha=1;street(c,t);build(c,{t,fl:THREE,at:AT,col:o=>PC[o],fly:false,num:!more});
    if(more){const F=THREE.filter(f=>f[2]>0),m=Math.min(27,Math.floor((t-x-.12)/.028));for(let i=0;i<m;i++){const f=F[(i*7)%F.length];const a=(t-x-.12-i*.028)/.18,z=back(a);c.save();c.translate(cx(f[1]),cy(f[0]));c.scale(z,z);ell(c,0,0,42,42,W,7);text(c,'0',0,0,62,I);c.restore();}for(const g of G){ell(c,cx(g[1]),cy(g[0]),42,42,W,7);text(c,'0',cx(g[1]),cy(g[0]),62,I);}}
    c.restore();
    if(t<x){chip(c,'MULTI-SOURCE',0,-250,160,I,YE,slam(t,n),-.03);chip(c,'BFS',0,-15,230,PINK,W,slam(t,n+.18),-.03);if(t>n)burst(c,0,-150,t-n,26);chip(c,'NAAM?',0,Y,120,YE,I,pop(t,tN+.08,n+.02));chip(c,'BAHUT SE SHURU, EK SAATH',0,Y,88,YE,I,pop(t,n+.5));}
    else{chip(c,(3+Math.min(27,Math.max(0,Math.floor((t-x-.12)/.028))))+' SHURUAAT',0,Y,130,YE,I,pop(t,x));chip(c,'CHAKKAR: 1',0,-80,170,GREEN,W,slam(t,y),-.03);}
  }
  // ---------- 9. oranges
  function orange(c:Cx,t:number){
    c.fillStyle='#12805C';c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<10;i++)c.fillRect(-600+i*130+((t*30)%130)-130,-1000,60,2000);
    rr(c,-478,-520,956,900,18,'#B9763A',10);rr(c,-440,-482,880,824,10,'#6B3D1C',8);const S:Pt[]=[[0,1],[3,4],[4,0]],s=q('e3',.46);
    for(let r=0;r<5;r++)for(let k=0;k<5;k++){const x=-344+k*172,y=-402+r*166,d=Math.min(...S.map(p=>Math.abs(p[0]-r)+Math.abs(p[1]-k))),z=pop(t,tO+.05+(r+k)*.03),u=d===0?cl((t-tO-.3)/.2):cl((t-s-(d-1)*.42)/.22);if(z<=0)continue;
      c.save();c.translate(x,y+(u>0&&u<1?Math.sin(t*60)*4:0));c.scale(z,z);ell(c,0,0,72,69,u>.5?'#7D8B3A':'#FF8A1F',8);if(u>.5){for(const [a,b,e] of [[-34,-22,13],[36,18,16],[-10,42,10]])ell(c,a,b,e,e*.9,'#4E5A24',0);}else{c.fillStyle='rgba(255,230,170,.7)';c.beginPath();c.ellipse(-30,-32,17,10,-.6,0,TAU);c.fill();}
      poly(c,[[2,-66],[18,-92],[44,-86],[22,-66]],u>.5?'#6B5A2A':'#2BB24C',5);for(const a of[-1,1]){if(u>.5){line(c,[[a*24-9,-15],[a*24+9,3]],7,I);line(c,[[a*24+9,-15],[a*24-9,3]],7,I);}else{ell(c,a*24,-6,10,12,W,4);ell(c,a*24+Math.sin(t*3+r)*3,-5,5,6,I,0);}}
      c.lineWidth=6;c.strokeStyle=I;c.beginPath();if(u>.5)c.arc(0,36,13,Math.PI*1.15,-Math.PI*.15);else c.arc(0,14,15,.3,Math.PI-.3);c.stroke();c.restore();}
    chip(c,t<q('e3',.52)?'INTERVIEW MEIN':'ROTTING ORANGES',0,Y,124,t<q('e3',.52)?I:YE,t<q('e3',.52)?W:I,t<q('e3',.52)?pop(t,tO+.1):slam(t,q('e3',.52)));
  }
  // ---------- 10. quiz
  const qx=(k:number)=>-324+k*216,qy=(r:number)=>-462+r*196;
  function quiz(c:Cx,t:number){
    sky(c,t);street(c,t);const lo=q('g1',.7),pa=q('g1',.27),ask=cue.g2[0];c.fillStyle=I;c.fillRect(-452,-586,904,1200);c.fillStyle=WALL;c.fillRect(-442,-576,884,1200);c.fillStyle=WALL2;for(let r=0;r<5;r++)c.fillRect(-442,-565+r*196,884,10);
    for(let r=0;r<4;r++)for(let k=0;k<4;k++){const x=qx(k),y=qy(r),f=QZ.find(a=>a[0]===r&&a[1]===k);
      if(!f){t>lo-.1?locked(c,x,y,176,150,Math.min(1.25,1.25*back((t-lo)/.25)+.001)*(1+.06*Math.sin(t*6.49+r))):flat(c,x,y,176,150,0,PINK,1,t,null);continue;}
      const s=f[2]===0;flat(c,x,y,176,150,s?cl((t-pa-f[3]*.2)/.24):0,PC[f[3]],f[3]?1:6,t,s?0:null);
      if(r===0&&k===0&&t>ask-.05){const z=1+.12*Math.sin(t*9);rr(c,x-95,y-82,190,164,10,YE,7);text(c,'?',x,y,140*z*Math.min(1,pop(t,ask-.05)+.01),I);}}
    c.fillStyle=WALL;c.fillRect(-442,226,884,250);chip(c,'NUMBER COMMENT KARO',0,300,80,PINK,W,pop(t,ask+.35)*(1+.03*Math.sin(t*6.49)));
    if(t<ask)chip(c,'AB TUM BATAO',0,-672,116,YE,I,pop(t,tG+.12));else chip(c,'KITNE MINUTE?',0,-672,124,YE,I,slam(t,ask,1.3)*(1+.02*Math.sin(t*8)));
  }
  view.add(<Draw fn={c=>{const t=time();
    const SC:[number,(c:Cx,t:number)=>void,number][]=[[0,hook,0],[tB,one,1],[tC,reveal,2],[t2,separate,1],[t3,wave,1],[tD,dj,2],[tE,bfsLink,1],[tN,name,1],[tO,orange,1],[tG,quiz,1]];
    SC.forEach(([,f,k],i)=>{const a=SC[i][0],e=i+1<SC.length?SC[i+1][0]+(SC[i+1][2]===1?.3:0):1e9;if(t<a||t>=e)return;if(k!==1||t>a+.3){f(c,t);return;}
      const p=eo((t-a)/.3);c.save();c.beginPath();for(let r=0;r<13;r++)for(let j=0;j<8;j++){const u=cl(p*1.9-(12-r)/13*.9);if(u<=0)continue;const w=140*u,h=150*u;c.rect(-560+j*140+70-w/2,-975+r*150+75-h/2,w,h);}c.clip();f(c,t);c.restore();});   // the new picture opens window by window, from the ground up
  }}/>);
  yield* all(time(END,END,linear),captions(view,CAP,cue,END,532)());
});
