import {makeScene2D,Rect} from '@motion-canvas/2d';
import {all,createRef,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,person,cl,eo,back,lerp,rnd,at,slab,slam,drop,captions,Cap} from '../kit';
const cue=C as any,END=cue.end,ASK:number[]=cue.ASK,ANS:number[]=cue.ANS;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;
const io=(x:number)=>easeInOutCubic(cl(x));
const CAP:Cap[]=[
 ['a1',0,'ANDHERA HALL'],['a1',.19,'*TICKET GAYAB*'],['a1',.4,'BINA *UTHE*, BINA *GINE* BATAO'],['a1',.72,'TUM *KAUNSI ROW* MEIN HO?'],
 ['a2',0,'*EK SAWAAL* KAAFI HAI'],['a2',.52,'AAGE WALE KE *KAAN* MEIN...'],
 ['b1',0,'BHAI, AAPKI *ROW* KAUNSI HAI?'],
 ['b2',0,'WO JO BOLE'],['b2',.3,'USMEIN *1 JOD DO*'],['b2',.66,'BAS, *TUMHARI ROW!*'],
 ['b3',0,'PAR USE BHI *NAHI PATA!*'],['b3',.44,'TOH WO BHI, APNE'],['b3',.66,'*AAGE WALE* SE POOCHHTA HAI'],
 ['b4',0,'PHIR WO, APNE AAGE WALE SE'],['b4',.58,'AB *SAB ATKE* HAIN'],
 ['c1',0,'SAWAAL PAHUNCHA *SABSE AAGE*'],['c1',.5,'WAHAN AAGE KOI NAHI'],['c1',.78,'SIRF *PARDA!*'],
 ['n1',0,'MAIN TOH *ROW 1* MEIN HOON!'],['n2',0,'TOH MAIN, *2!*'],['n3',0,'TOH MAIN, *3!*'],
 ['d1',0,'TUM TAK AAYA, *7*'],['d1',.36,'EK JODO, *8!*'],['d1',.62,'TUM *8VI ROW* MEIN HO'],
 ['d2',0,'POORI LINE *KISI NE NAHI* GINI'],['d2',.58,'BAS, *EK-EK* JODTE GAYE'],
 ['e1',0,'YAHI HAI, *RECURSION*'],['e1',.4,'SAWAAL *WAHI*'],['e1',.62,'BAS HAR BAAR, *EK ROW KAM*'],
 ['e2',0,'AUR *PEHLI ROW* NA HO, TOH?'],['e2',.33,'SAWAAL *KABHI RUKEGA* HI NAHI'],['e2',.62,'CODE MEIN AKSAR'],['e2',.8,'*STACK OVERFLOW!*'],
 ['g1',0,'AB BATAO...'],['g1',.18,'PEHLI ROW BOLE, *1*'],['g1',.42,'BAAKI SAB, *AAGE WALE KA* NUMBER'],['g1',.74,'*DOUBLE* KARKE BOLEIN'],
 ['g2',0,'TOH *10VI ROW* WALA'],['g2',.6,'*KYA BOLEGA?*'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.11);};
const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number)=>{c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),r);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;c.fillStyle=bg;c.fillRect(-w/2,-size*.66,w,size*1.32);text(c,s,0,0,size,ink);c.restore();};
const strike=(c:Cx,x:number,y:number,w:number,p:number)=>{if(p<=0)return;for(const [l,k] of [[24,COL.ink],[13,COL.coral]] as [number,string][]){c.strokeStyle=k;c.lineWidth=l;c.lineCap='round';c.beginPath();c.moveTo(x-w/2,y+34);c.lineTo(x-w/2+w*eo(p),y+34-68*eo(p));c.stroke();}};
const hex=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a:string,b:string,p:number)=>{const A=hex(a),B=hex(b);p=cl(p);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*p).toString(16).padStart(2,'0')).join('');};
const NIGHT='#05071C';

// ---------- the hall: row 1 far away under the screen, row 8 is you
const N=8,R=1.16,D0=56,Y:number[]=[0],Z:number[]=[0];
for(let n=1,y=-300,d=D0;n<=N;n++){Y.push(y);Z.push(d*1.36);y+=d;d*=R;}
const side=(n:number)=>n%2?1:-1;
const bub=(n:number)=>{const h=Math.max(70,Z[n]*.46);return [side(n)*(Z[n]*.3+h*.75),Y[n]-Z[n]*.3,h];};
// one viewer from behind; turn 0..1 shows the face
function sitter(c:Cx,x:number,y:number,s:number,body:string,seat:string,light:number,turn=0,mood=1,lean=0){
  const m=(k:string)=>mix(NIGHT,k,light);
  c.save();c.translate(x,y-lean*s*.2);c.scale(1+lean*.08,1+lean*.08);
  c.fillStyle=m(body);c.beginPath();c.moveTo(-.3*s,.45*s);c.lineTo(-.3*s,.28*s);c.arc(0,.28*s,.3*s,Math.PI,0);c.lineTo(.3*s,.45*s);c.fill();
  c.beginPath();c.arc(0,-.18*s,.2*s,0,7);c.fill();
  if(turn<.5){c.fillStyle=mix(NIGHT,COL.ink,light);c.beginPath();c.arc(0,-.19*s,.205*s,Math.PI*.93,Math.PI*2.07);c.quadraticCurveTo(0,.06*s,-.2*s,-.13*s);c.fill();}
  else{c.fillStyle=c.strokeStyle=COL.ink;c.beginPath();c.arc(-.075*s,-.2*s,.025*s,0,7);c.arc(.075*s,-.2*s,.025*s,0,7);c.fill();
    c.lineWidth=.024*s;c.lineCap='round';c.beginPath();c.moveTo(-.07*s,-.09*s);c.quadraticCurveTo(0,(-.09+.075*mood)*s,.07*s,-.09*s);c.stroke();}
  c.restore();
  c.fillStyle=mix(NIGHT,COL.ink,light);rr(c,x-.36*s,y+.17*s,.72*s,.62*s,.13*s);c.fill();
  c.fillStyle=m(seat);rr(c,x-.335*s,y+.195*s,.67*s,.6*s,.11*s);c.fill();
}
const recent=(t:number,a:number,d:number)=>cl((t-a)/.12)*(1-cl((t-a-d)/.15));

export default makeScene2D(function*(view){
  const time=createSignal(0);
  view.fill(NIGHT);
  const tN=cue.e1[0]-.15,tO=q('e2',.02),tG=cue.g1[0]-.2;
  // camera keys: time, x, y in the hall, zoom
  const y78=(Y[7]+Y[8])/2,K:number[][]=[[-1,0,-38,1.09],[0,0,0,1],[cue.a2[0]-.25,0,y78-60,2.0],[cue.b2[0]-.1,0,y78-70,1.75],[cue.b3[0]-.15,0,Y[7]-50,2.35],[q('b3',.5),0,Y[6]-40,2.45],
    [cue.b4[0]-.2,0,Y[4]-60,2.05],[q('b4',.5),0,-20,1.03],[cue.c1[0]+.2,0,-330,2.25],[q('n2',0)-.1,0,Y[2]-10,2.35],[cue.n3[0]-.1,0,Y[3]-10,2.1],[cue.n3[1]-.1,0,0,1],[q('d1',.3),0,-25,1.06],[q('d1',.95),0,0,1]];
  const cam=(t:number)=>{let k=K[0].slice(1);for(const r of K.slice(1)){const p=r[0]===0?eo(t/.7):io((t-r[0])/.42);if(p<=0)break;k=k.map((v,i)=>lerp(v,r[i+1],p));}return k;};

  function screen(c:Cx,t:number){
    const X=430,T=-752,B=-405;
    // light from the screen
    const g=c.createLinearGradient(0,B,0,430);g.addColorStop(0,'rgba(90,110,255,.55)');g.addColorStop(1,'rgba(90,110,255,0)');
    c.fillStyle=g;c.beginPath();c.moveTo(-X,B);c.lineTo(X,B);c.lineTo(760,480);c.lineTo(-760,480);c.fill();
    c.fillStyle=COL.ink;rr(c,-X-18,T-18,2*X+36,B-T+36,22);c.fill();
    c.save();rr(c,-X,T,2*X,B-T,10);c.clip();
    const big=t>cue.c1[0]&&t<cue.n3[1];
    c.fillStyle=COL.cream;c.fillRect(-X,T,2*X,B-T);
    c.fillStyle=COL.yellow;c.globalAlpha=.75;for(let i=0;i<12;i++){c.beginPath();c.moveTo(0,B);c.arc(0,B,700,i*Math.PI/6+t*.5,i*Math.PI/6+t*.5+.26);c.fill();}c.globalAlpha=1;
    c.fillStyle=COL.blue;c.beginPath();c.moveTo(-X,B);for(let x=-X;x<=X;x+=12)c.lineTo(x,B-46-28*Math.sin(x*.011+t*2.1)-12*Math.sin(x*.027+t*3.2));c.lineTo(X,B);c.fill();
    // the film: someone running across the hills
    const px=big?0:((t*150+200)%1000)-500;person(c,px,B-92-Math.abs(Math.sin(t*9))*22,95,COL.coral,Math.sin(t*9)*.12);
    c.restore();
    const msg=(a:string,b:string,s1:number,s2:number,t0:number,t1:number,k=COL.coral)=>{if(t<t0||t>t1)return;const z=t0<0?1+.05*(1-eo(t/.25)):back((t-t0)/.22)*(1-io((t-t1+.12)/.12));
      chip(c,a,0,-668,s1,COL.ink,COL.yellow,z,-.02);if(b)chip(c,b,0,-508,s2,k,COL.cream,z,.015);};
    msg('TUM KAUNSI','ROW MEIN HO?',132,122,-1,cue.a2[0]+.1);
    msg('JAWAAB: 0','SAB ATKE HAIN',128,96,q('b4',.6),cue.c1[0]+.25);
    msg('SABNE BOLA','AAGE WALA + 1',104,112,cue.n3[1]+.05,q('d1',.33));
    msg('ROW 8!','MIL GAYI',134,96,ANS[7],cue.d2[0]-.02);
    msg('KISI NE NAHI GINA','SIRF +1, +1, +1',96,104,cue.d2[0],99);
  }
  function hall(c:Cx,t:number){
    const [cx,cy,z]=cam(t);c.save();c.scale(z,z);c.translate(-cx,-cy);
    screen(c,t);
    const reveal=eo((t-q('b4',.35))/1);
    for(let n=1;n<=N;n++){
      const s=Z[n],y=Y[n],asked=n<N?ASK[N-1-n]:-1,asks=n>1?ASK[N-n]:1e9,ans=ANS[n-1],done=t>=ans,me=n===N;
      // rows stay too dark to count until the question has run through
      let L=me?1:n===7?Math.max(.42,eo((t-cue.a2[0]+.2)/.4)):Math.max(.05,n>=5?eo((t-asked+.7)/.4):0,reveal);
      const pitch=s*.8,w=330+(n-1)*62,sway=Math.sin(t*2.2+n)*s*.012;
      const wave=t>cue.d2[0]&&t<tN?Math.max(0,Math.sin((t-cue.d2[0])*6-n*.75)):0;
      for(let i=1;i*pitch<w+pitch;i++)for(const d of [-1,1]){const e=rnd(n*13+i,d+2)<.12,x=d*i*pitch;
        const jump=t>ANS[7]&&t<cue.d2[0]?Math.abs(Math.sin(t*9+i+n))*s*.12:0;
        if(!e)sitter(c,x,y-jump+Math.sin(t*2+i*2+n)*s*.012,s,mix(COL.blue,'#8E9BFF',rnd(i,n)*.5),COL.deep,L*(me?.6:.62),0,1);
        else{c.fillStyle=mix(NIGHT,COL.deep,L*.55);rr(c,x-.335*s,y+.195*s,.67*s,.6*s,.11*s);c.fill();}}
      const lean=me?recent(t,q('a2',.45),cue.b1[1]-q('a2',.45)):recent(t,asks-.18,.5),tr=Math.max(recent(t,asked+.18,n===7?asks-asked-.5:.35),recent(t,ans-.12,n<4?.75:.3),me&&t>ANS[7]?1:0);
      const mood=t<ans-.15?-1:1;
      const col=me?COL.yellow:done?COL.yellow:COL.cream;
      sitter(c,sway,y-wave*s*.12-(me&&t>ANS[7]&&t<cue.d2[0]?Math.abs(Math.sin(t*9))*s*.22:0),s,col,me||done?COL.coral:COL.blue,L,tr,mood,lean);
    }
    // questions waiting, then numbers coming back
    for(let n=1;n<=N;n++){
      const [bx,by,h]=bub(n),asks=n>1?ASK[N-n]:1e9,ans=ANS[n-1];
      if(t>=ans){const p=back((t-ans)/.25),hot=t<ans+.35;ball(c,bx,by,h*(hot?1.15:1)*p,''+n,COL.yellow,COL.ink,side(n));
        if(t>cue.d2[0]&&n>1){const k=Math.sin((t-cue.d2[0])*6-n*.75);if(k>.2)chip(c,'+1',-bx*1.05,by,h*.62,COL.coral,COL.cream,cl(k*1.3));}}
      else if(t>=asks){const p=back((t-asks)/.22);ball(c,bx,by+Math.sin(t*8+n)*h*.05,h*p,'?',COL.cream,COL.coral,side(n));}
      if(n>1&&t>=asks&&t<asks+.24){const u=io((t-asks)/.24),b=bub(n-1);ball(c,lerp(0,0,u),lerp(Y[n]-Z[n]*.45,Y[n-1]-Z[n-1]*.1,u),lerp(h,b[2],u)*.7,'?',COL.coral,COL.cream,0);}
      if(n<N&&t>=ans+.05&&t<ANS[n]){const d=Math.min(.32,ANS[n]-ans-.08),u=cl((t-ANS[n]+d)/d);if(u>0)chip(c,`${n}+1`,lerp(bx,bub(n+1)[0],io(u)),lerp(by,bub(n+1)[1],io(u)),h*.62,COL.coral,COL.cream,1);}
    }
    if(t<cue.a2[0]-.1)chip(c,'TUM',0,Y[8]-Z[8]*.62-Math.abs(Math.sin(t*6))*16,54,COL.yellow,COL.ink,1);
    if(t>q('a2',.5)&&t<cue.b1[0])chip(c,'PSST!',150,Y[8]-Z[8]*.42,46,COL.yellow,COL.ink,back((t-q('a2',.5))/.2)*(1+Math.sin(t*20)*.05),-.1);
    if(t>q('c1',.5)&&t<cue.n1[0]){const u=Math.sin(t*11)*7;c.strokeStyle=COL.coral;c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(-95,-330);c.lineTo(-95,-392+u);c.moveTo(-117,-368+u);c.lineTo(-95,-392+u);c.lineTo(-73,-368+u);c.stroke();}
    c.restore();
    // confetti
    const cf=t-ANS[7];if(cf>0&&cf<1.3)for(let i=0;i<46;i++){const a=rnd(i)*6.28,v=260+rnd(i,2)*560;c.save();c.translate(Math.cos(a)*v*eo(cf),260+Math.sin(a)*v*eo(cf)+cf*cf*300);c.rotate(cf*9+i);c.globalAlpha=1-cl((cf-.8)/.5);c.fillStyle=[COL.yellow,COL.cream,COL.coral][i%3];c.fillRect(-15,-9,30,18);c.restore();}
  }
  function ball(c:Cx,x:number,y:number,h:number,s:string,bg:string,ink:string,d:number){
    if(h<=1)return;const w=h*1.15;c.fillStyle=COL.ink;rr(c,x-w/2-h*.07,y-h/2-h*.07,w+h*.14,h*1.14,h*.36);c.fill();
    if(d){c.beginPath();c.moveTo(x-d*w*.35,y+h*.1);c.lineTo(x-d*w*.86,y+h*.42);c.lineTo(x-d*w*.1,y+h*.5);c.fill();}
    c.fillStyle=bg;rr(c,x-w/2,y-h/2,w,h,h*.3);c.fill();
    if(d){c.beginPath();c.moveTo(x-d*w*.38,y+h*.12);c.lineTo(x-d*w*.72,y+h*.36);c.lineTo(x-d*w*.14,y+h*.46);c.fill();}
    text(c,s,x,y,h*.78,ink);
  }

  // ---------- one question inside the other, each one row smaller
  const PAL=[COL.blue,COL.coral,COL.cream],PI=[COL.cream,COL.cream,COL.ink];
  function nest(c:Cx,t:number){
    const f=.72,end=t<tO;
    // depth = which box fills the picture
    const d1=6.6*io((t-tN-.55)/(q('e1',.86)-tN-.55)),x=Math.max(0,t-tO),dep=d1+(end?0:.9*x+1.05*x*x*1.0);
    const jam=t>q('e2',.79);
    const sh=jam?Math.max(0,1-(t-q('e2',.79))/.7)*26:0;
    c.save();c.translate(Math.sin(t*70)*sh,-90+Math.cos(t*61)*sh);
    const first=Math.floor(dep)-4,last=end?7:Math.floor(dep)+13;
    for(let i=Math.max(0,first);i<=last;i++){
      const s=Math.pow(f,i-dep),row=8-i,w=1010*s,h=1210*s;if(w<16)break;if(w>9000)continue;
      const k=i%3,base=row===1&&end;
      c.fillStyle=COL.ink;rr(c,-w/2-6*s,-h/2-6*s,w+12*s,h+12*s,46*s);c.fill();
      c.fillStyle=base?COL.yellow:PAL[k];rr(c,-w/2,-h/2,w,h,40*s);c.fill();
      const ink=PI[k];c.globalAlpha=1-cl((s-1.08)/.14);
      if(base){text(c,'ROW 1',0,-250*s,210*s,COL.ink);text(c,'= 1',0,70*s,330*s,COL.coral);chip(c,'YAHAN RUKO',0,390*s,130*s,COL.ink,COL.yellow);}
      else text(c,`ROW ${row} = ?`,0,-h/2+88*s,118*s,ink);c.globalAlpha=1;
    }
    c.restore();
  }
  // ---------- the new rule: ten rows, each doubles
  const PT=[[-330,-385,95],[-60,-385,95],[215,-385,95],[385,-215,112],[125,-200,112],[-135,-200,112],[-385,-90,122],[-130,25,132],[185,25,132],[270,285,215]];
  const P=(n:number)=>PT[n-1];
  function quiz(c:Cx,t:number){
    c.fillStyle=COL.yellow;c.fillRect(-540,-960,1080,1920);
    c.globalAlpha=.25;c.fillStyle=COL.cream;for(let i=0;i<9;i++){c.save();c.translate(0,-100);c.rotate(i*.698+t*.14);c.beginPath();c.moveTo(0,0);c.lineTo(-190,1500);c.lineTo(190,1500);c.fill();c.restore();}c.globalAlpha=1;
    const rule=q('g1',.74),fin=cue.g2[0];
    c.strokeStyle=COL.ink;c.lineWidth=9;c.setLineDash([4,24]);c.lineCap='round';c.lineDashOffset=-t*50;c.beginPath();for(let u=1;u<=10*eo((t-tG)/.9);u+=.1){const a=P(Math.floor(u)),b=P(Math.min(10,Math.floor(u)+1)),k=u%1;c.lineTo(lerp(a[0],b[0],k),lerp(a[1],b[1],k));}c.stroke();c.setLineDash([]);
    for(let n=1;n<=10;n++){const [x,y,s]=P(n),z=back((t-tG-.1-n*.07)/.3);if(z<=0)continue;
      const last=n===10,hop=Math.abs(Math.sin(t*5+n))*7;
      person(c,x,y-hop,s*z*(last?1.12+(t>fin?Math.sin(t*8)*.05:0):1),last?COL.coral:n===1?COL.blue:COL.ink);
      const lb=''+n;if(!last)text(c,lb,x,y+s*.27-hop,s*.3*z,COL.cream);
    }
    // what they say
    const say=(n:number,s:string,t0:number,bg:string,ink:string,h:number)=>{const [x,y,z]=P(n),d=-1;ball(c,x+d*(z*.3+h*.72),y-z*.28,h*back((t-t0)/.25),s,bg,ink,d);};
    say(1,'1',q('g1',.32),COL.coral,COL.cream,88);
    for(let n=2;n<=10;n++){const a=P(n-1),b=P(n),t0=q('g1',.44)+(n-2)*.08,t1=rule+(n-2)*.08;if(t<t0)continue;const nw=t>t1;
      const pulse=t>fin?Math.max(0,Math.sin(t*7-n*.7))*.2:0,x=n===10?345:(a[0]+b[0])/2,y=n===10?140:(a[1]+b[1])/2-(n===4||n===7||n===8?0:8);
      chip(c,nw?'×2':'+1',x,y,60,nw?COL.blue:COL.cream,nw?COL.cream:COL.ink,back((t-(nw?t1:t0))/.22)*(1+pulse),-.05);}
    if(t>fin){const h=235*back((t-fin)/.3)*(1+Math.sin(t*8)*.04);ball(c,-60,P(10)[1]-55,h,'?',COL.cream,COL.coral,-1);
      chip(c,'ROW 10',270,P(10)[1]+118,70,COL.ink,COL.yellow,back((t-fin)/.25));}
  }

  view.add(<Draw fn={c=>{
    const t=time();
    if(t<tN+.4){hall(c,t);
      // lost ticket and the two bans, over the dark hall
      if(t<cue.a2[0]+.1){const out=1-io((t-cue.a2[0]+.25)/.25);
        const t1=.22,t2=q('a1',.42),t3=q('a1',.57);
        if(t>t1&&t<t2){const p=(t-t1)/(t2-t1);c.save();c.translate(Math.sin(p*7)*150,lerp(-250,330,p*p));c.rotate(Math.sin(p*7+1)*.45);c.scale(back((t-t1)/.2),back((t-t1)/.2));c.globalAlpha=1-cl((p-.85)/.15);
          c.fillStyle=COL.cream;rr(c,-170,-82,340,164,16);c.fill();c.fillStyle=NIGHT;for(const s of [-1,1]){c.beginPath();c.arc(s*170,0,26,0,7);c.fill();}text(c,'ROW ??',0,-14,84,COL.coral);text(c,'TICKET',0,50,36,COL.ink);c.restore();}
        const ban=(s:string,x:number,y:number,t0:number)=>{if(t<t0)return;const z=back((t-t0)/.2)*out;chip(c,s,x,y,96,COL.cream,COL.ink,z,-.05);if(out>.9)strike(c,x,y,300,(t-t0-.16)/.2);};
        ban('UTHNA',-265,-210,t2);ban('GINNA',265,-60,t3);}
      if(t>cue.b1[0]&&t<cue.b2[0]-.05)chip(c,'AAPKI ROW?',0,-420,150,COL.yellow,COL.ink,back((t-cue.b1[0]-.05)/.22),-.03+Math.sin(t*7)*.012);
      if(t>cue.a2[0]&&t<cue.b1[0])chip(c,'SIRF 1 SAWAAL',0,-420,140,COL.coral,COL.cream,back((t-cue.a2[0]-.1)/.22),.02);
      if(t>cue.b2[0]&&t<cue.b3[0]-.05){
        chip(c,'UNKI ROW',-150,-570,110,COL.cream,COL.ink,back((t-cue.b2[0]-.05)/.22));
        chip(c,'+ 1',250,-570,130,COL.coral,COL.cream,back((t-q('b2',.36))/.22)*(1+Math.sin(t*9)*.03));
        chip(c,'= MERI ROW',0,-385,140,COL.yellow,COL.ink,back((t-q('b2',.68))/.22),-.02);}
      if(t>q('b3',.18)&&t<q('b3',.56))chip(c,'PATA NAHI!',0,-430,165,COL.coral,COL.cream,back((t-q('b3',.18))/.2),Math.sin(t*16)*.02);
      if(t>ASK[1]-.05&&t<cue.b4[0]-.05)chip(c,'AAPKI ROW?',0,-470,140,COL.yellow,COL.ink,back((t-ASK[1]+.05)/.22),.03);
      if(t>cue.b4[0]&&t<q('b4',.5))chip(c,'WAHI SAWAAL, PHIR SE',0,-650,104,COL.yellow,COL.ink,back((t-cue.b4[0])/.2),-.02);
    }
    if(t>=tN&&t<tG+.35){const p=eo((t-tN)/.35);c.save();c.beginPath();c.arc(0,-90,1300*p,0,7);c.clip();c.fillStyle=COL.ink;c.fillRect(-540,-960,1080,1920);nest(c,t);c.restore();}
    if(t>=tG){const p=eo((t-tG)/.32);c.save();c.beginPath();c.rect(-540,-960,1080*p,1920);c.clip();quiz(c,t);c.restore();}
  }}/>);

  const r1=createRef<Rect>(),so=createRef<Rect>(),s2=createRef<Rect>(),g1=createRef<Rect>(),g2=createRef<Rect>(),g3=createRef<Rect>();
  view.add(slab('RECURSION',-250,220,COL.yellow,COL.ink,-4,r1));
  view.add(slab('STACK',-250,250,COL.yellow,COL.ink,-4,so));
  view.add(slab('OVERFLOW!',40,210,COL.ink,COL.yellow,3,s2));
  view.add(slab('NAYA RULE: DOUBLE!',-650,128,COL.ink,COL.yellow,-2,g1));
  view.add(slab('ROW 10 = ?',-660,138,COL.coral,COL.cream,2,g2));
  view.add(slab('COMMENT KARO',-524,72,COL.blue,COL.cream,-1,g3));
  const caps=captions(view,CAP,cue,END);
  yield* all(
    time(END,END,linear),caps(),
    at(q('e1',.12),function*(){yield* slam(r1);}),
    at(q('e1',.38),function*(){yield* drop(r1);}),
    at(q('e2',.79),function*(){yield* slam(so);}),
    at(q('e2',.87),function*(){yield* slam(s2);}),
    at(tG-.02,function*(){yield* all(drop(so,.12),drop(s2,.12));}),
    at(q('g1',.72),function*(){yield* slam(g1);}),
    at(cue.g2[0],function*(){yield* drop(g1,.12);yield* slam(g2);}),
    at(cue.g2[1]+.2,function*(){yield* slam(g3);yield* g3().scale(1.08,.2).to(1,.2).to(1.08,.2).to(1,.2);}),
  );
});
