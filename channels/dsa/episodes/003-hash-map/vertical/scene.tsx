import {makeScene2D,Rect} from '@motion-canvas/2d';
import {all,createRef,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,person,cl,eo,back,lerp,rnd,at,slab,slam,drop,captions,Cap} from '../kit';
const cue=C as any,END=cue.end;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;
const CAP:Cap[]=[
 ['a1',0,'MANDIR KE BAAHAR'],['a1',.42,'*10,000 JODI* JOOTE'],
 ['a2',0,'TUMHARE MILENGE'],['a2',.42,'AVERAGE *SIRF 1.5*'],['a2',.78,'CHECK MEIN!'],
 ['b1',0,'EK-EK KARKE DHOONDHA?'],['b1',.5,'AVERAGE *5,000 CHECK*'],
 ['c1',0,'TRICK?'],['c1',.2,'JOOTE RAKHTE WAQT'],['c1',.58,'*PHONE NUMBER* POOCHHO'],
 ['c2',0,'*AAKHRI 4* ANK'],['c2',.36,'*42*...'],['c2',.71,'*73*'],
 ['c3',0,'*LINE 42*'],['c3',.41,'*KHAANA 73*'],['c3',.62,'JOOTE *SEEDHE WAHIN!*'],
 ['c4',0,'WAPSI PE?'],['c4',.24,'WAHI *NUMBER*'],['c4',.51,'WAHI *KHAANA*'],['c4',.67,'*DHOONDHNA* HI NAHI PADA!'],
 ['d1',0,'PAR KISI AUR KE BHI'],['d1',.45,'AAKHRI 4 ANK'],['d1',.68,'*SAME* NIKLE TOH?'],
 ['d2',0,'DONO *EK HI KHAANE* MEIN'],['d2',.62,'BAS *POORA NUMBER* MILA LO'],
 ['d3',0,'ISILIYE EK NAHI'],['d3',.46,'AVERAGE *1.5 CHECK*'],
 ['e1',0,'ISE KEHTE HAIN'],['e1',.52,'*HASH MAP*'],
 ['e2',0,'CHEEZ *KHUD* BATATI HAI'],['e2',.5,'KI WO *KAHAN* RAKHI HAI'],
 ['f1',0,'AB *1 CRORE* JODI'],['f1',.49,'KHAANE BHI *1 CRORE*'],
 ['f2',0,'CHECK?'],['f2',.36,'*PHIR BHI 1.5!*'],
 ['g1',0,'TOH BATAO...'],['g1',.13,'*10,000* JODI'],['g1',.38,'PAR KHAANE *SIRF 100*'],['g1',.58,'EK KHAANE MEIN'],['g1',.78,'AVERAGE *KITNI JODI?*'],
];
// ---------- 10,000 pairs really hashed into 10,000 khaane
const G=100,R0=42,C0=73,HOME=R0*G+C0;
const TONE=[COL.cream,COL.coral,COL.blue,COL.cream,COL.coral];
type Pair={tone:string,kind:number};
const cells:Pair[][]=Array.from({length:G*G},()=>[]);
{let s=20261222;const nx=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/2**32;let n=0;
 while(n<G*G-2){const k=Math.floor(nx()*G*G);if(k===HOME)continue;cells[k].push({tone:TONE[Math.floor(nx()*5)],kind:Math.floor(nx()*3)});n++;}
 cells[HOME].push({tone:COL.yellow,kind:1},{tone:COL.coral,kind:0});}
const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number)=>{c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),r);};
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.04);};
const plate=(c:Cx,s:string,x:number,y:number,size:number,fill:string,ink:string,z=1,rot=0)=>{if(z<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;rr(c,-w/2,-size*.68,w,size*1.36,size*.14);c.fillStyle=fill;c.fill();text(c,s,0,0,size,ink);c.restore();};

// one pair seen from above, s = height. kinds: 0 chappal, 1 sports shoe, 2 mojari
function pair(c:Cx,x:number,y:number,s:number,p:Pair,rot=0,face=false){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(s/100,s/100);const dk=p.tone===COL.blue?COL.cream:COL.ink;
  c.lineCap='round';c.lineJoin='round';
  for(const d of [-1,1]){c.save();c.translate(d*25,0);c.scale(d,1);c.rotate(.07);
    c.fillStyle=p.tone;c.beginPath();
    if(p.kind===2){c.moveTo(-2,-54);c.bezierCurveTo(24,-40,24,-8,17,14);c.bezierCurveTo(22,50,-20,50,-16,14);c.bezierCurveTo(-22,-8,-18,-38,-2,-54);}
    else{c.moveTo(0,-48);c.bezierCurveTo(27,-48,24,-8,17,8);c.bezierCurveTo(22,56,-22,56,-16,8);c.bezierCurveTo(-23,-10,-21,-46,0,-48);}
    c.fill();c.strokeStyle=dk;c.fillStyle=dk;
    if(p.kind===0){c.lineWidth=6;c.beginPath();c.moveTo(-15,2);c.quadraticCurveTo(-6,-14,1,-29);c.quadraticCurveTo(9,-14,15,2);c.stroke();}
    if(p.kind===1){c.beginPath();c.ellipse(0,24,10,15,0,0,7);c.fill();c.lineWidth=4.5;for(const v of [-24,-13,-2]){c.beginPath();c.moveTo(-9,v);c.lineTo(9,v);c.stroke();}}
    if(p.kind===2){c.beginPath();c.ellipse(0,20,10,19,0,0,7);c.fill();c.beginPath();c.arc(1,-24,6,0,7);c.fill();}
    if(face){c.fillStyle=COL.cream;c.beginPath();c.arc(0,-26,13,0,7);c.fill();c.fillStyle=COL.ink;c.beginPath();c.arc(2,-24,6,0,7);c.fill();}
    c.restore();}
  c.restore();
}
const spot=(n:number,i:number):[number,number,number]=>{ // place of pair i of n inside a unit cell
  if(n===1)return [0,-.05,.62];if(n===2)return [i?.235:-.235,-.05,.44];
  if(n<=4)return [i%2?.21:-.21,i<2?-.25:.13,.34];return [(i%3-1)*.29,Math.floor(i/3)*.29-.29,.26];};

// ---------- camera: screen = world*z + (ox,oy). Every shot looks at the same wall.
type Cam=[number,number,number];
const look=(z:number,fx:number,fy:number,sx:number,sy:number):Cam=>[z,sx-fx*z,sy-fy*z];
const FULL=look(9.6,50,50,0,-50),HOOK=look(215,31.5,36.5,0,0),DIVE=look(560,C0+.5,R0+.5,0,-70),MID=look(196,C0+.5,R0+.5,0,30);
const PITCH=104,TC=25,TR=40;                    // 25 x 40 walls = 1000 walls = 1 crore khaane
const HUGE=look(1040/(TC*PITCH),50+0*PITCH,50-.5*PITCH,0,0);
const tE=cue.e1[0]-.15,tF=cue.f1[0]-.15,tG=cue.g1[0]-.15,tD3=cue.d3[0]-.1;
const SHOTS:[number,number,Cam][]=[[.25,q('a1',.95)-.25,FULL],[cue.D1,.6,DIVE],[cue.BACK,.5,FULL],[cue.D2,.55,DIVE],[tD3,.6,MID],[tE+.3,.01,FULL],[cue.PULL,1.5,HUGE]];
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
function cam(t:number):Cam{let v=HOOK;for(const [s,d,to] of SHOTS){if(t<s)break;const p=io((t-s)/d);if(p>=1){v=to;continue;}
  const z=v[0]*Math.pow(to[0]/v[0],p),u=(z-v[0])/(to[0]-v[0]);v=[z,lerp(v[1],to[1],u),lerp(v[2],to[2],u)];}return v;}

// small pictures of a full wall for the 1 crore shot
const mips:HTMLCanvasElement[]=[];
function mip(px:number){if(!mips.length)for(const n of [1000,500,250,125,62]){const k=document.createElement('canvas');k.width=k.height=n;const g=k.getContext('2d')!;
    if(!mips.length){const u=n/G;g.fillStyle=COL.ink;g.fillRect(0,0,n,n);cells.forEach((l,i)=>l.forEach((p,j)=>{const [x,y,s]=spot(l.length,j);g.fillStyle=p.tone;g.fillRect(((i%G)+.5+x-s*.55)*u,(Math.floor(i/G)+.5+y-s*.7)*u,s*1.1*u,s*1.4*u);}));}
    else if(n>400)g.drawImage(mips[0],0,0,n,n);else{g.imageSmoothingEnabled=false;g.drawImage(mips[0],0,0,n,n);}mips.push(k);}
  let b=mips[0];for(const m of mips)if(m.width>=px*1.1)b=m;return b;}

function wall(c:Cx,t:number){
  const [z,ox,oy]=cam(t);
  if(t>=tF){ // whole walls as tiles
    const w=G*z,im=mip(w);c.imageSmoothingQuality='high';
    for(let a=0;a<TC;a++)for(let b=0;b<TR;b++){const x=((a-12)*PITCH)*z+ox,y=((b-20)*PITCH)*z+oy;if(x>540||y>960||x+w<-540||y+w<-960)continue;c.drawImage(im,x,y,w,w);}
    return;
  }
  const messy=t<cue.c1[0]+.2;
  c.fillStyle=COL.ink;c.fillRect(ox-6,oy-6,G*z+12,G*z+12);
  const x0=Math.max(0,Math.floor((-540-ox)/z)),x1=Math.min(G-1,Math.floor((540-ox)/z)),y0=Math.max(0,Math.floor((-960-oy)/z)),y1=Math.min(G-1,Math.floor((960-oy)/z));
  c.strokeStyle=COL.cream;c.lineWidth=z>60?z*.03:1;c.globalAlpha=z>60?.28:.13;c.beginPath();
  for(let x=x0;x<=x1+1;x++){c.moveTo(ox+x*z,oy+y0*z);c.lineTo(ox+x*z,oy+(y1+1)*z);}
  for(let y=y0;y<=y1+1;y++){c.moveTo(ox+x0*z,oy+y*z);c.lineTo(ox+(x1+1)*z,oy+y*z);}c.stroke();c.globalAlpha=1;
  // one by one search: n pairs checked so far
  const n=t>cue.b1[0]?5000*io((t-cue.b1[0]-.05)/((cue.b1[1]-cue.b1[0])*.66)):0;
  const one=(p:Pair,x:number,y:number,s:number)=>{if(s<=0)return;if(z<30){c.fillStyle=p.tone;c.fillRect(x-s*.38,y-s/2,s*.32,s);c.fillRect(x+s*.06,y-s/2,s*.32,s);}else pair(c,x,y,s,p);};
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const k=j*G+i,cx=ox+(i+.5)*z,cy=oy+(j+.5)*z;
    if(messy){ // shoes dumped anywhere, one per khaana
      const gone=eo((t-cue.c1[0]+.25-rnd(k,6)*.25)/.2);if(gone>=1)continue;
      c.globalAlpha=k<n?.2:1;const hop=z>30?Math.abs(Math.sin(t*5+rnd(k,5)*6))*-.05*z:0;
      one({tone:TONE[Math.floor(rnd(k,1)*5)],kind:Math.floor(rnd(k,2)*3)},cx,cy+hop,z*.76*(1-gone));c.globalAlpha=1;
    }else{
      const l=cells[k];
      if(z>60){const m=k===HOME;c.fillStyle=m?COL.yellow:COL.deep;c.fillRect(cx-z*.485,cy+z*.33,z*.97,z*.155);text(c,String(k).padStart(4,'0'),cx,cy+z*.405,z*.125,m?COL.ink:COL.cream);}
      if(k===HOME){
        const a=eo((t-cue.D1-.35)/.3),f=cl((t-cue.FALL)/.3),b=back((t-cue.FALL)/.4);
        const u=t<cue.FALL?0:b;const s=lerp(.62,.44,u);
        if(t>cue.D1+.35)one(l[0],cx-.235*z*u,cy-.05*z-(1-a*a)*z*1.5,z*s);
        if(t>cue.FALL)one(l[1],cx+.235*z,cy-.05*z-(1-f*f)*z*1.6,z*.44);
      }else{const g=back((t-cue.BACK-.1-rnd(k,4)*.55)/.25);if(t<cue.BACK+.1+rnd(k,4)*.55)continue;
        l.forEach((p,m)=>{const [x,y,s]=spot(l.length,m);one(p,cx+x*z,cy+y*z,s*z*g*(z<30?1.15:1));});}
    }
  }
  if(messy&&n>0&&t<cue.c1[0]-.1){const k=Math.min(4999,Math.floor(n)),x=Math.min(400,ox+((k*7)%G+.5)*z),y=oy+(Math.floor(k/G)+.5)*z;
    c.fillStyle=COL.yellow;c.fillRect(ox,oy+Math.floor(n/G)*z-3,G*z,7);
    c.strokeStyle=COL.yellow;c.lineWidth=14;c.beginPath();c.arc(x,y,46,0,7);c.stroke();c.lineWidth=20;c.lineCap='round';c.beginPath();c.moveTo(x+34,y+34);c.lineTo(x+80,y+80);c.stroke();}
  if(!messy&&t<cue.B1+.2){const a=1-eo((t-cue.B1)/.2),y=-50,z1=back((t-q('c1',.62))/.3),z2=back((t-q('c1',.8))/.3);c.save();c.globalAlpha=a; // empty wall: how it is numbered
    if(t>q('c1',.62)){c.save();c.translate(0,y-110);c.scale(z1,z1);text(c,'100 LINE',0,0,170,COL.coral);c.restore();}
    if(t>q('c1',.8)){c.save();c.translate(0,y+110);c.scale(z2,z2);text(c,'x 100 KHAANE',0,0,150,COL.cream);c.restore();}c.restore();}
  // beams for line 42 and khaana 73
  const beam=(a:number,b:number,e:number)=>{const fade=1-cl((t-e-.3)/.2);if(t<a||fade<=0)return;const p=eo((t-a)/.3),r=eo((t-b)/.3),y=oy+R0*z,x=ox+C0*z,m=Math.max(0,(22-z)/2);
    c.globalAlpha=fade;c.fillStyle=COL.coral;c.fillRect(ox,y-m,G*z*p,z+2*m);if(t>b){c.fillStyle=COL.blue;c.fillRect(x-m,oy,z+2*m,G*z*r);
      const s=back((t-b-.15)/.25);if(t>b+.15){c.fillStyle=COL.yellow;const h=(z+2*m+18)*s;c.fillRect(x+z/2-h/2,y+z/2-h/2,h,h);}}
    if(z<30){plate(c,'LINE 42',ox+165,y-62,64,COL.coral,COL.cream,back((t-a)/.25));if(t>b)plate(c,'KHAANA 73',x+z/2+20,oy+70,64,COL.blue,COL.cream,back((t-b)/.25));}
    c.globalAlpha=1;};
  beam(cue.B1,cue.B2,cue.D1);beam(cue.R1,cue.R2,cue.D2);
}
function phone(c:Cx,y:number,pre:string,z:number,a:number,b:number,sc=1){ // number card, last four digits light up
  if(z<=0)return;c.save();c.translate(-75*sc,y);c.scale(z*sc,z*sc);rr(c,-300,-84,750,168,26);c.fillStyle=COL.cream;c.fill();c.lineWidth=9;c.strokeStyle=COL.ink;c.stroke();
  text(c,pre,88,0,112,COL.ink,'right');
  const chip=(s:string,x:number,on:number,f:string)=>{if(on>0){c.save();c.translate(x,0);c.scale(on,on);rr(c,-74,-66,148,132,14);c.fillStyle=f;c.fill();c.restore();}text(c,s,x,0,112,on>.5?COL.cream:COL.ink);};
  chip('42',180,a,COL.coral);chip('73',345,b,COL.blue);c.restore();
}

export default makeScene2D(function*(view){
  const time=createSignal(0);
  view.fill(COL.yellow);
  view.add(<Draw fn={c=>{
    const t=time();
    if(t<tE+.3||(t>=tF&&t<tG+.3))wall(c,t);
    // number card: yours, then a stranger's
    if(t>q('c1',.5)&&t<tD3){
      const inn=back((t-q('c1',.52))/.3),off=eo((t-cue.d1[0]+.05)/.2);
      if(t>q('c1',.52)&&off<1){const p1=back((t-cue.N1)/.25),p2=back((t-cue.N2)/.25);c.save();c.translate(-1100*off,0);phone(c,-662,'98XXX X',inn,t>cue.N1?p1:0,t>cue.N2?p2:0,1+.05*Math.sin(cl((t-q('c4',.26))/.3)*Math.PI));c.restore();}
      const t2=q('d1',.1);if(t>t2){c.save();c.translate(1100*(1-eo((t-t2)/.3)),0);const p=back((t-q('d1',.5))/.25);phone(c,-662,'90XXX X',1,t>q('d1',.5)?p:0,t>q('d1',.5)?p:0);c.restore();}
    }
    // your own pair found on return
    if(t>cue.D2+.5&&t<cue.d1[0]){const u=((t-cue.D2-.5)%.8)/.8;c.strokeStyle=COL.yellow;c.lineWidth=16*(1-u)+2;c.globalAlpha=1-u;c.beginPath();c.arc(0,-98,210+u*180,0,7);c.stroke();c.globalAlpha=1;}
    // collision: compare full numbers
    if(t>cue.FALL+.35&&t<tD3){const z=back((t-cue.FALL-.35)/.25);
      const x=.235*560,y=80;
      for(const [s,d,k,ok] of [['98XXX',-1,cue.K[0],false],['90XXX',1,cue.K[1],true]] as [string,number,number,boolean][]){
        plate(c,s,d*x,y-12,54,t>k?(ok?COL.yellow:COL.coral):COL.cream,t>k&&!ok?COL.cream:COL.ink,z);
        if(t>k){const w=back((t-k)/.25);c.save();c.translate(d*x,-268);c.scale(w,w);c.fillStyle=ok?COL.yellow:COL.coral;c.beginPath();c.arc(0,0,52,0,7);c.fill();c.strokeStyle=ok?COL.ink:COL.cream;c.lineWidth=15;c.lineCap='round';c.lineJoin='round';c.beginPath();
          if(ok){c.moveTo(-24,2);c.lineTo(-6,20);c.lineTo(26,-18);}else{c.moveTo(-19,-19);c.lineTo(19,19);c.moveTo(19,-19);c.lineTo(-19,19);}c.stroke();c.restore();}
      }}
    // ---------- name of the idea: number goes in, address comes out
    if(t>=tE&&t<tF+.3){
      const p=eo((t-tE)/.35),out=eo((t-tF)/.3),sw=cue.e2[0]-.08;c.save();c.translate(0,out*1950);
      c.fillStyle=COL.blue;c.fillRect(-540,-960+1920*(1-p),1080,1920);
      if(t>tE+.2&&t<sw+.2){const o=1-eo((t-sw)/.2);c.save();c.globalAlpha=o;
        const u=(k:number)=>back((t-tE-.25-k*.16)/.3),A=(y:number,z:number)=>{c.save();c.translate(0,y);c.scale(z,z);c.fillStyle=COL.cream;c.fillRect(-9,-34,18,38);c.beginPath();c.moveTo(-34,0);c.lineTo(34,0);c.lineTo(0,36);c.fill();c.restore();};
        if(u(0)>0)phone(c,-160,'98XXX X',Math.max(0,u(0)),1,1,.75);
        if(t>tE+.42)A(-56+Math.sin(t*9)*5,u(1));
        if(t>tE+.57){c.save();c.translate(0,82);const z=u(2)*(1+.03*Math.sin(t*12));c.scale(z,z);rr(c,-280,-78,560,156,24);c.fillStyle=COL.ink;c.fill();text(c,'AAKHRI 4 ANK',0,0,88,COL.yellow);c.restore();}
        if(t>tE+.73)A(204+Math.sin(t*9)*5,u(3));
        if(t>tE+.89)plate(c,'KHAANA 4273',0,345,116,COL.yellow,COL.ink,u(4),-.03);
        c.restore();}
      if(t>sw+.1){const z=back((t-sw-.1)/.35),b=Math.abs(Math.sin(t*6))*-20;
        pair(c,0,260+b,430*z,{tone:COL.yellow,kind:1},Math.sin(t*4)*.05,true);
        const w=back((t-q('e2',.42))/.3);if(t>q('e2',.42)){c.save();c.translate(0,-60);c.scale(w,w);rr(c,-450,-155,900,190,40);c.fillStyle=COL.cream;c.fill();c.beginPath();c.moveTo(60,30);c.lineTo(150,30);c.lineTo(80,95);c.fill();text(c,'MAIN 4273 MEIN HOON!',0,-60,90,COL.ink);c.restore();}
      }
      c.restore();
    }
    // ---------- question: one khaana, too many shoes
    if(t>=tG){
      const p=eo((t-tG)/.35);c.fillStyle=COL.coral;c.beginPath();c.arc(0,200,2000*p,0,7);c.fill();
      if(t>tG+.25){const z=back((t-tG-.25)/.35);
        for(let i=0;i<46;i++){const u=((t-tG)*.38+i*.618034)%1,a=((i*.7548777+.31)%1-.5)*2,x=a*640*Math.sqrt(u),y=175-1500*u*(1-u)*(.5+((i*.5698403)%1)*.4)+u*u*800;
          pair(c,x,y,120,{tone:[COL.cream,COL.blue,COL.yellow][i%3],kind:i%3},a*u*7);}
        c.save();c.translate(0,175);c.scale(z,z);rr(c,-190,-125,380,250,20);c.fillStyle=COL.ink;c.fill();c.lineWidth=12;c.strokeStyle=COL.cream;c.stroke();text(c,'?',0,-2,200,COL.yellow);c.restore();}
    }
  }}/>);
  const count=()=>{const t=time();return Math.round(5000*io((t-cue.b1[0]-.05)/((cue.b1[1]-cue.b1[0])*.66))).toLocaleString('en-IN');};
  view.add(<Draw fn={c=>{const t=time();if(t>cue.b1[0]-.05&&t<cue.c1[0]-.02){const z=back((t-cue.b1[0]+.05)/.25)*(1+.12*Math.sin(cl((t-q('b1',.7))/.3)*Math.PI));plate(c,`${count()} CHECK`,0,-655,150,COL.coral,COL.cream,z,-.03);}}}/>);

  const R=()=>createRef<Rect>();
  const h1=R(),h2=R(),x1=R(),d1=R(),d2=R(),e1=R(),e2=R(),f1=R(),f2=R(),f3=R(),g1=R(),g2=R(),g3=R(),g4=R();
  view.add(slab('10,000 JODI',-430,196,COL.cream,COL.ink,-4,h1));
  view.add(slab('SIRF 1.5 CHECK',-150,164,COL.coral,COL.cream,3,h2));
  view.add(slab('COLLISION!',320,150,COL.coral,COL.cream,-4,x1));
  view.add(slab('AVERAGE',-600,140,COL.cream,COL.ink,-2,d1));
  view.add(slab('1.5 CHECK',-380,205,COL.yellow,COL.ink,2,d2));
  view.add(slab('HASH',-650,205,COL.yellow,COL.ink,-3,e1));
  view.add(slab('MAP',-400,205,COL.coral,COL.cream,2,e2));
  view.add(slab('1 CRORE JODI',-560,172,COL.yellow,COL.ink,-3,f1));
  view.add(slab('1 CRORE KHAANE',-320,148,COL.coral,COL.cream,2,f2));
  view.add(slab('PHIR BHI 1.5',60,190,COL.cream,COL.ink,-4,f3));
  view.add(slab('10,000 JODI',-650,160,COL.yellow,COL.ink,-3,g1));
  view.add(slab('SIRF 100 KHAANE',-435,138,COL.ink,COL.cream,2,g2));
  view.add(slab('1 KHAANE MEIN = ?',-225,122,COL.cream,COL.ink,-2,g3));
  view.add(slab('COMMENT KARO',415,92,COL.yellow,COL.ink,-2,g4));
  const caps=captions(view,CAP,cue,END);
  h1().opacity(1);h2().opacity(1);
  yield* all(
    time(END,END,linear),caps(),
    at(.02,function*(){yield* h1().scale(1.08,.1).to(1,.16);}),
    at(q('a2',.54),function*(){yield* h2().scale(1.2,.1).to(1,.18);}),
    at(cue.b1[0]-.25,function*(){yield* all(drop(h1),drop(h2));}),
    at(cue.FALL+.3,function*(){yield* slam(x1);}),
    at(cue.d2[0]+.1,function*(){yield* drop(x1);}),
    at(q('d3',.4),function*(){yield* slam(d1);}),
    at(q('d3',.6),function*(){yield* slam(d2);}),
    at(tE,function*(){yield* all(drop(d1,.12),drop(d2,.12));}),
    at(q('e1',.5),function*(){yield* slam(e1);}),
    at(q('e1',.75),function*(){yield* slam(e2);}),
    at(tF-.05,function*(){yield* all(drop(e1,.12),drop(e2,.12));}),
    at(q('f1',.3),function*(){yield* slam(f1);}),
    at(q('f1',.75),function*(){yield* slam(f2);}),
    at(q('f2',.4),function*(){yield* slam(f3);}),
    at(tG-.05,function*(){yield* all(drop(f1,.12),drop(f2,.12),drop(f3,.12));}),
    at(q('g1',.14),function*(){yield* slam(g1);}),
    at(q('g1',.44),function*(){yield* slam(g2);}),
    at(q('g1',.62),function*(){yield* slam(g3);}),
    at(cue.g1[1]+.12,function*(){yield* slam(g4);yield* g4().scale(1.08,.2).to(1,.2).to(1.08,.2).to(1,.2);}),
  );
});
