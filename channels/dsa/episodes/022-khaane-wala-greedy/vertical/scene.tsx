import {makeScene2D} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {Cx,Pt,TAU,I,W,CR,YE,RANI,MARI,TEAL,PLUM,RED,GREEN,GOLD,io,path,line,ol,poly,ell,rr,gj,bunty,aunty} from './people';
const cue=C as any,END=cue.end as number,WD=cue.W as [string,number,number,number][],CUT=cue.cut as [string,string[]][],QZ=cue.quiz as [string,number,number][];
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
const CAP:Cap[]=[
 ['a1',0,'BETA, *LADKE WALE* HO?'],['a1',.58,'YA *LADKI WALE?*'],['a2',0,'AUNTY...'],['a2',.38,'*KHAANE WALA!*'],
 ['a3',0,'NYOTA *EK BHI NAHI*'],['a3',.41,'PAR AAJ SHEHAR MEIN'],['a3',.69,'*11 SHAADIYAN!*'],
 ['a4',0,'*EK DIN* MEIN'],['a4',.31,'SABSE ZYADA'],['a4',.6,'*KITNI KHA LEGA?*'],
 ['b1',0,'*NIYAM EK*'],['b1',.24,'STARTER SE *GULAB JAMUN* TAK'],['b1',.77,'*POORI SHAADI!*'],
 ['b2',0,'SABSE PEHLE *SHURU* WALI?'],['b2',.42,'WO *RAAT 11* TAK CHALI!'],['b2',.81,'TOTAL, *EK*'],
 ['b3',0,'SABSE *CHHOTI* WALI?'],['b3',.3,'HAR EK NE'],['b3',.49,'*DO ACHHI* MISS KARWA DI'],['b3',.83,'TOTAL, *DO*'],
 ['c1',0,'*TRICK?*'],['c1',.18,'SHURU *NAHI*'],['c1',.47,'DEKHO, SABSE PEHLE'],['c1',.8,'*KHATAM* KAUN!'],
 ['c2',0,'YE WALI'],['c2',.27,'*12 BAJE* KHATAM'],['c2',.66,'BUNTY *FREE!*'],
 ['c3',0,'JO ISSE TAKRAYI'],['c3',.35,'*CUT!*'],['c3',.47,'BAAKI MEIN, *PHIR WAHI*'],
 ['c4',0,'*DO!*'],['c5',0,'*TEEN!*'],['c6',0,'*CHAAR!*'],
 ['c7',0,'11 MEIN SE *4*'],['c7',.37,'ISSE ZYADA'],['c7',.65,'HO HI *NAHI* SAKTI!'],
 ['d1',0,'*KYUN?*'],['d1',.18,'JITNI JALDI *FREE*'],['d1',.52,'UTNA *ZYADA DIN* BACHA!'],
 ['d2',0,'ISKA NAAM BHI'],['d2',.29,'*BUNTY JAISA* HAI'],['d2',.54,'*GREEDY!*'],['d2',.7,'MATLAB, *LAALCHI*'],
 ['d3',0,'INTERVIEW MEIN *SHAADI NAHI*'],['d3',.48,'*MEETING ROOM* AAYEGA'],['d3',.75,'*TRICK WAHI*'],
 ['e1',0,'*AUNTY?*'],['e1',.35,'AAP *YAHAN BHI?*'],['e2',0,'*CHUP!*'],['e2',.28,'MAIN BHI, *KHAANE WALI!*'],
 ['g1',0,'*AB TUM*'],['g1',.28,'*5 SHAADIYAN*'],['g1',.62,'TIME *SAAMNE*'],['g2',0,'BUNTY SABSE ZYADA'],['g2',.62,'*KITNI KHAAYEGA?*'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign=al;c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=.01)return;c.save();c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;z=Math.min(z,(478-Math.abs(x))*2/w);c.translate(x,y);c.rotate(rot);c.scale(z,z);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
const pop=(t:number,a:number,b=1e9)=>t<a||t>b?0:back((t-a)/.22)*(1-io((t-b+.1)/.1));
const hex=(s:string)=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const mix=(a:string,b:string,p:number)=>{const A=hex(a),B=hex(b);p=cl(p);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],p)).toString(16).padStart(2,'0')).join('');};
function burst(c:Cx,x:number,y:number,t:number,n=26,cols=[YE,MARI,RANI,W,TEAL]){if(t<0||t>1.5)return;for(let i=0;i<n;i++){const a=rnd(i,3)*TAU,v=240+rnd(i,4)*520,px=x+Math.cos(a)*v*eo(t/1.2),py=y+Math.sin(a)*v*eo(t/1.2)+330*t*t;c.save();c.globalAlpha=1-cl((t-.9)/.6);c.translate(px,py);c.rotate(t*8*(rnd(i,5)-.5));c.fillStyle=cols[i%5];c.beginPath();c.ellipse(0,0,14,8,0,0,TAU);c.fill();c.restore();}}
// marigold strings and bulbs
function garland(c:Cx,y:number,sag:number,t:number,n=4){for(let k=0;k<n;k++)for(let i=0;i<=12;i++){const f=i/12,x=-560+(k+f)*1120/n,yy=y+Math.sin(f*Math.PI)*sag+Math.sin(t*2+k)*3;ell(c,x,yy,16,15,i%3?MARI:YE,4);}}
function bulbs(c:Cx,y:number,sag:number,t:number,n=3){for(let k=0;k<n;k++){const P:Pt[]=[];for(let i=0;i<=10;i++){const f=i/10;P.push([-560+(k+f)*1120/n,y+Math.sin(f*Math.PI)*sag]);}line(c,P,4,I);P.forEach((p,i)=>{const o=.35+.65*Math.abs(Math.sin(t*3+i*1.7+k));c.fillStyle=`rgba(255,226,120,${.25*o})`;c.beginPath();c.arc(p[0],p[1]+13,30,0,TAU);c.fill();c.fillStyle=`rgba(255,240,170,${.4+.6*o})`;c.beginPath();c.arc(p[0],p[1]+13,9,0,TAU);c.fill();});}}
const stripes=(c:Cx,x:number,y:number,w:number,h:number,a:string,b:string,sw:number)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=a;c.fillRect(x,y,w,h);c.fillStyle=b;for(let i=0;i*sw*2<w;i++)c.fillRect(x+sw+i*sw*2,y,sw,h);c.restore();};
// ---------- a wedding tent: its width is its time
const TC:Record<string,string>={L:'#8E44E0',E:'#2E86F0',C:'#F0523D',H:'#12A594',A:RANI,F:'#5B6BF0',G:'#D9861A',S:'#19A974',D:'#C22BB0',B:'#F57C1F',T:'#1F9BD6',P:'#8E44E0',Q:RANI,R:'#19A974'};
function tent(c:Cx,x0:number,x1:number,y:number,h:number,col:string,o:{grey?:number,sq?:number,z?:number,glow?:number,flag?:number,door?:boolean}={}){
  const z=o.z??1;if(z<=.01)return;const g=o.grey??0,cc=mix(col,'#8C8494',g),c2=mix('#FFF1D8','#B9B3BE',g),w=x1-x0-6,sq=o.sq??0,rf=h*.36;
  c.save();c.translate((x0+x1)/2,y);c.scale(z,z*(1-.66*sq));
  if(o.glow){c.fillStyle=`rgba(255,224,80,${.5*o.glow})`;c.beginPath();c.roundRect(-w/2-14,-h-14,w+28,h+24,18);c.fill();}
  const n=Math.max(4,Math.round(w/26)),sw=w/n;
  for(let i=0;i<n;i++){c.fillStyle=i%2?c2:cc;c.fillRect(-w/2+i*sw,-h+rf,sw+1,h-rf);}
  c.beginPath();c.rect(-w/2,-h+rf,w,h-rf);c.lineWidth=5;c.strokeStyle=I;c.stroke();
  const pk=Math.max(1,Math.round(w/150)),pw=w/pk;
  for(let i=0;i<pk;i++){const a=-w/2+i*pw;c.beginPath();c.moveTo(a-3,-h+rf+4);c.quadraticCurveTo(a+pw*.36,-h+rf*.7,a+pw/2,-h);c.quadraticCurveTo(a+pw*.64,-h+rf*.7,a+pw+3,-h+rf+4);c.closePath();ol(c,cc,5);ell(c,a+pw/2,-h-2,6,6,mix(YE,'#C9C3CE',g),3);}
  for(let i=0;i<n;i++){c.beginPath();c.arc(-w/2+(i+.5)*sw,-h+rf+3,sw/2,0,Math.PI);ol(c,i%2?cc:c2,3);}
  if(o.door!==false){const dh=(h-rf)*.66,dw=Math.min(24,w*.2);c.beginPath();c.moveTo(-dw,0);c.lineTo(-dw,-dh*.6);c.quadraticCurveTo(0,-dh*1.35,dw,-dh*.6);c.lineTo(dw,0);c.closePath();ol(c,mix('#5A1440','#5F5866',g),4);}
  c.restore();
  if(o.flag&&o.flag>.01){const fx=x1-3,fh=40*o.flag;line(c,[[fx,y],[fx,y-h-fh+16]],7,I);line(c,[[fx,y],[fx,y-h-fh+16]],3,W);poly(c,[[fx,y-h-fh+16],[fx-34*o.flag,y-h-fh+28],[fx,y-h-fh+40]],YE,4);}
}
// ---------- the day board
const hx=(h:number)=>-470+(h-8)*58.75,LY=[-372,-258,-144,-30,84],TH=92,FL=418;
const N:Record<string,[string,number,number,number]>={};WD.forEach(w=>N[w[0]]=w);
const clock=(h:number)=>{h=Math.floor(h*2+.02)/2;const m=Math.round((h%1)*60),H=Math.floor(h)%12||12;return H+(m?':'+String(m).padStart(2,'0'):'')+(h<12?' AM':h>=24?' AM':' PM');};
function dayBg(c:Cx,t:number){
  const g=c.createLinearGradient(-540,0,540,0);g.addColorStop(0,'#FFB36B');g.addColorStop(.2,'#8FD8FF');g.addColorStop(.5,'#7CC4FF');g.addColorStop(.66,'#FF9A76');g.addColorStop(.8,'#5B2C83');g.addColorStop(1,'#1E1145');c.fillStyle=g;c.fillRect(-600,-1000,1200,2000);
  for(let i=0;i<26;i++){const x=300+rnd(i,1)*240,y=-900+rnd(i,2)*1200;c.fillStyle=`rgba(255,255,255,${.3+.5*Math.abs(Math.sin(t*2+i))})`;c.beginPath();c.arc(x,y,2.5+rnd(i,4)*2,0,TAU);c.fill();}
}
function axis(c:Cx,a:number,b:number,f:(h:number)=>number,ticks:number[],y0:number,y1:number){
  for(const h of ticks){const x=f(h);c.setLineDash([8,12]);line(c,[[x,y0+34],[x,y1]],3,'rgba(255,255,255,.55)');c.setLineDash([]);const al=h===a?'left':h===b?'right':'center';text(c,clock(h),x,y0,46,h>=19?CR:I,al as CanvasTextAlign);}
}
function ground(c:Cx){c.fillStyle='#4A1457';c.fillRect(-600,FL-26,1200,900);c.fillStyle=RED;c.fillRect(-600,FL-22,1200,60);c.fillStyle=GOLD;c.fillRect(-600,FL-22,1200,8);c.fillRect(-600,FL+30,1200,8);}
// state of one tent on the board
interface St{p:number,cut:number,glow?:number,flag?:number,z?:number,miss?:number}
function boardTent(c:Cx,id:string,s:St){const [,a,b,l]=N[id],p=io(s.p),y=lerp(LY[l],FL-16,p)-Math.sin(p*Math.PI)*60,h=lerp(TH,150,p),k=io(s.cut);
  c.save();if(k>0)c.globalAlpha=1-.6*k;tent(c,hx(a),hx(b),y,h,TC[id],{grey:k,sq:k,glow:s.glow,flag:s.flag,z:s.z});c.restore();
  if(s.miss)cross(c,(hx(a)+hx(b))/2,y-40,44*s.miss);}
const cross=(c:Cx,x:number,y:number,r:number)=>{if(r<=1)return;for(const [w,k] of [[26,I],[15,RED]] as [number,string][]){line(c,[[x-r,y-r],[x+r,y+r]],w*r/44,k);line(c,[[x+r,y-r],[x-r,y+r]],w*r/44,k);}};
const band=(c:Cx,a:number,b:number,col:string,al:number,top=-430)=>{if(al<=0)return;c.save();c.globalAlpha=al;c.fillStyle=col;c.fillRect(hx(a),top,hx(b)-hx(a),FL-20-top);c.setLineDash([16,12]);c.globalAlpha=Math.min(1,al*2.4);for(const h of[a,b])line(c,[[hx(h),top],[hx(h),FL-20]],5,col);c.setLineDash([]);c.restore();};
const sweep=(c:Cx,h:number,a:number)=>{if(a<=0)return;const x=hx(h);c.save();c.globalAlpha=a;line(c,[[x,-478],[x,FL-20]],22,'rgba(255,230,90,.45)');line(c,[[x,-478],[x,FL-20]],8,W);c.restore();};
const Y=-662,tick=[8,12,16,20,24];
const tB=cue.a3[0]+.42*(cue.a3[1]-cue.a3[0]),tR=cue.b1[0]-.12,tF=cue.b2[0]-.12,tS=cue.b3[0]-.1,tC=cue.c1[0]-.12,tW=cue.d1[0]-.1,tG=cue.d2[0]-.1,tM=cue.d3[0]-.1,tE=cue.e1[0]-.14,tQ=cue.g1[0]-.2,tI=cue.a3[0]-.1;
const ORDER=['A','B','C','D'],LAND=[cue.c2[0]+.1,cue.c4[0],cue.c5[0],cue.c6[0]],CUTT=[q('c3',.33),cue.c4[1]+.02,cue.c5[1]+.02,cue.c6[1]+.02],ENDH=[12,15,18.5,22.5];
export default makeScene2D(function*(view){
  const time=createSignal(0);
  // ---------- 1. buffet
  function hook(c:Cx,t:number){
    const k=q('a2',.38),hit=t>=k?t-k:-1,mid=q('a1',.58);
    const g=c.createRadialGradient(100,-60,60,0,0,1000);g.addColorStop(0,hit>=0?'#FFE36B':'#FF5FA2');g.addColorStop(1,hit>=0?'#FF9F1C':'#A30F5C');c.fillStyle=g;c.fillRect(-600,-1000,1200,2000);
    c.save();c.globalAlpha=.22;c.translate(110,-60);c.rotate(t*.12);c.fillStyle=W;for(let i=0;i<14;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,1500,i/14*TAU,(i+.45)/14*TAU);c.fill();}c.restore();
    garland(c,-960,70,t);
    const gulp=t>cue.a2[0]?cl((t-cue.a2[0])/.35):0,push=1+.05*eo(t/2.4)+(hit>=0?.1*back(hit/.2):0);
    c.save();c.translate(0,60);c.scale(push,push);c.translate(0,-60);
    aunty(c,-290+18*eo(t/1.5)-(hit>=0?26*eo(hit/.15):0),560,2.15,{t,m:hit>=0?'shock':t<cue.a1[1]?'talk':'narrow',look:1,gl:hit>=0?Math.sin(Math.min(1,hit/.7)*Math.PI*.85):0,lean:.06+.05*eo(t/1.2)-(hit>=0?.14*eo(hit/.15):0)});
    const lk=hit>=0?-.6:t<mid?-1:t<cue.a1[1]?1:0;
    bunty(c,225,590,2.05,{t,b:.6,m:hit>=0?'open':gulp>0?'full':'chew',look:lk,L:[-72,-96],R:[80,-150+(hit>=0?-90:Math.sin(t*9)*8)]});
    // the tower
    c.save();c.translate(62,392);const sw=Math.sin(t*5.2)*.05+(hit>=0?Math.sin(hit*22)*.09*Math.exp(-3*hit):0);ell(c,0,0,128,24,'#E8E4DA',7);
    const it=(i:number,y:number,f:()=>void)=>{c.save();c.translate(Math.sin(t*5.2)*y*-.05+sw*-y*.5,y);c.rotate(sw*i*.35);f();c.restore();};
    for(let i=0;i<3;i++)it(i,-20-i*21,()=>ell(c,0,0,96-i*7,20,i%2?'#F0B04A':'#F7C566',6));
    it(3,-86,()=>{for(const a of[-1,0,1])rr(c,a*48-25,-20,50,38,8,a?'#FF8A3C':'#FFF3DC',6);});
    it(4,-124,()=>ell(c,0,0,78,18,'#F7C566',6));it(5,-162,()=>{for(const a of[-1,0,1])gj(c,a*46,0,25);});it(6,-204,()=>{for(const a of[-1,1])if(a<0||hit<0)gj(c,a*24,0,25);});it(7,-244,()=>gj(c,0,0,25));
    c.restore();
    if(hit>=0){const u=hit/1;gj(c,30-u*200,190-u*330+620*u*u,28,-u*9);}
    c.restore();
    // table
    c.fillStyle='#7C0E48';c.fillRect(-600,420,1200,600);stripes(c,-600,452,1200,560,'#FFF1D8','#F6C94C',50);c.fillStyle=I;c.fillRect(-600,414,1200,8);c.fillStyle=RANI;c.fillRect(-600,422,1200,34);for(let i=0;i<13;i++){c.beginPath();c.arc(-550+i*92,456,46,0,Math.PI);ol(c,i%2?RANI:'#FF6FA8',5);}
    if(hit<0){const s=t<mid?0:1,z=t<mid?1:pop(t,mid);chip(c,'BIN BULAYE!',0,-656,128,YE,I,1-.03*Math.sin(t*6),-.012);
      c.save();c.translate(-130,-476);c.scale(z,z);poly(c,[[-180,60],[-120,60],[-165,142]],W,8);rr(c,-330,-78,660,156,40,W,8);c.fillStyle=W;c.fillRect(-176,48,52,24);text(c,s?'YA LADKI WALE?':'LADKE WALE?',0,0,s?98:110,s?RANI:'#7A2BC4');c.restore();}
    else{chip(c,'KHAANE WALA!',0,-610,186,I,YE,pop(t,k)*(1+.02*Math.sin(t*20)),-.02);burst(c,200,-120,hit,30);}
  }
  // ---------- 2. no invitation
  function invite(c:Cx,t:number){
    c.fillStyle='#FFD9A0';c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(230,24,122,.12)';for(let i=0;i<9;i++)for(let j=0;j<15;j++){c.beginPath();c.arc(-520+i*130+(j%2)*65,-950+j*140+((t*50)%140),20,0,TAU);c.fill();}
    const u=eo((t-tI)/.3),st=cue.a3[0]+.62;c.save();c.translate(0,lerp(700,-190,u));c.rotate(-.05+.02*Math.sin(t*5));rr(c,-330,-260,660,520,26,'#B0124F',9);c.lineWidth=7;c.strokeStyle=GOLD;c.strokeRect(-298,-228,596,456);text(c,'NYOTA',0,-130,140,YE);for(const a of[-1,1]){ell(c,a*190,120,26,26,GOLD,4);gj(c,a*190,120,19);}text(c,'BUNTY KE LIYE',0,-20,62,CR);
    const z=t<st?0:lerp(2.4,1,eo((t-st)/.14));if(z>0){c.save();c.translate(0,112);c.rotate(-.12);c.scale(z,z);c.lineWidth=13;c.strokeStyle=W;c.beginPath();c.arc(0,0,88,0,TAU);c.fillStyle='#0F8F6B';c.fill();c.stroke();text(c,'0',0,0,140,W);c.restore();}c.restore();
    bunty(c,0,456,1.08,{t,m:t<st?'smile':'sad',L:[-74,-190],R:[74,-190]});
  }
  // ---------- 3. eleven tents
  function eleven(c:Cx,t:number){
    dayBg(c,t);axis(c,8,24,hx,tick,-520,FL-20);ground(c);let n=0;const ask=cue.a4[0];
    WD.map(w=>w).sort((a,b)=>a[1]-b[1]).forEach((w,i)=>{const a=tB+.12+i*.12;if(t>a)n++;boardTent(c,w[0],{p:0,cut:0,z:pop(t,a),glow:t>ask?.6*Math.max(0,Math.sin((t-ask)*7-i*.6)):0});});
    const bx=lerp(-700,-120,eo((t-ask+.1)/.5));bunty(c,bx,FL+14,.78,{t,m:'drool',look:Math.sin(t*3),ph:t<ask+.4?t*16:-1,L:[-62,-190+Math.sin(t*10)*12],R:[62,-190-Math.sin(t*10)*12]});
    if(t>ask){const y=FL+14-190*.78+Math.sin(t*10)*9;for(const a of[-1,1]){const x=bx+a*50,yy=y-a*0;line(c,[[x,yy+20],[x,yy-46]],13,I);line(c,[[x,yy+20],[x,yy-46]],6,W);if(a<0)ell(c,x,yy-56,13,18,W,5);else for(const k of[-1,0,1])line(c,[[x+k*9,yy-48],[x+k*9,yy-74]],6,I);}gj(c,bx+170,FL-80+Math.sin(t*5)*6,34);gj(c,bx+250,FL-80+Math.sin(t*5+1)*6,34);gj(c,bx+330,FL-80+Math.sin(t*5+2)*6,34);
      const gs=['3?','7?','2?','11?','5?'],j=Math.min(4,Math.floor((t-ask-.35)/.45));if(j>=0)chip(c,gs[j],bx+250,FL-215,110,[RANI,GREEN,YE,RED,W][j],j===2||j===4?I:W,pop(t,ask+.35+j*.45),j%2?.05:-.05);}
    if(t<ask)chip(c,n+(n>1?' SHAADIYAN':' SHAADI'),0,Y,120,YE,I,1+.12*(1-cl((t-tB-.12-(n-1)*.12)/.1)));
    chip(c,'1 DIN MEIN KITNI?',0,Y,120,I,YE,pop(t,ask));
  }
  // ---------- 4. the rule
  function rule(c:Cx,t:number){
    c.fillStyle='#FFE9C7';c.fillRect(-600,-1000,1200,2000);for(let i=0;i<13;i++){c.fillStyle=i%2?'#FFF6E6':'#FFC9DD';c.fillRect(-546+i*84,-1000,84,1400);}
    for(let i=0;i<13;i++){c.beginPath();c.arc(-504+i*84,-850,42,0,Math.PI);ol(c,i%2?RANI:MARI,5);}c.fillStyle=RANI;c.fillRect(-600,-1000,1200,150);
    const a=q('b1',.12),b=q('b1',.78),u=cl((t-a)/(b-a)),X=[-330,0,330],x=lerp(-430,380,u),eat=X.filter(p=>x>p-40).length;
    chip(c,'NIYAM 1',0,Y,120,I,YE,pop(t,tR+.1,b));
    // clock
    c.save();c.translate(0,-415);ell(c,0,0,118,118,W,10);for(let i=0;i<12;i++){const z=i/12*TAU;line(c,[[Math.cos(z)*96,Math.sin(z)*96],[Math.cos(z)*106,Math.sin(z)*106]],7,I);}const z=u*TAU*.75-Math.PI/2;c.beginPath();c.moveTo(0,0);c.arc(0,0,92,-Math.PI/2,z);c.closePath();c.fillStyle='rgba(230,24,122,.35)';c.fill();line(c,[[0,0],[Math.cos(z)*78,Math.sin(z)*78]],13,RANI);line(c,[[0,0],[Math.cos(u*TAU*3-1.57)*92,Math.sin(u*TAU*3-1.57)*92]],7,I);ell(c,0,0,11,11,YE,4);c.restore();
    // stations
    X.forEach((p,i)=>{const on=x>p-40,z=1+.12*Math.exp(-6*Math.max(0,on?(u-(p-40+430)/810)*4:9));line(c,[[p,-160],[p,80]],14,I);chip(c,['STARTER','MAIN COURSE','GULAB JAMUN'][i],p,-190,[56,49,49][i],on?GREEN:I,on?W:CR,z);
      rr(c,p-110,40,220,130,14,['#F57C1F',TEAL,RANI][i],7);
      if(!on){if(i===0)for(const k of[-1,0,1])poly(c,[[p+k*58-30,36],[p+k*58+30,36],[p+k*58,-20]],'#E9A53A',6);
        if(i===1){ell(c,p,18,78,24,'#F0B04A',6);for(const k of[-1,0,1])rr(c,p+k*40-17,-12,34,28,6,'#FFF3DC',5);}
        if(i===2)for(const [k,h] of [[-1,0],[0,0],[1,0],[-.5,-40],[.5,-40]])gj(c,p+k*50,12+h,25);}
      else ell(c,p,34,70,10,W,5);});
    c.fillStyle='#4A1457';c.fillRect(-600,392,1200,700);c.fillStyle=I;c.fillRect(-600,386,1200,10);for(let i=0;i<14;i++){const xx=-600+((i*92+t*0+u*810)%1288);ell(c,xx,424,30,30,'#6B3A78',5);line(c,[[xx-14,424+0],[xx+14,424]],5,I);}
    const hold=u>=1;bunty(c,x,384,.98,{t,b:.9*u,m:hold?'full':eat&&Math.abs(x-X[eat-1])<130?'chew':'open',look:hold?0:1,ph:hold||u<=0?-1:t*13,L:hold?[-60,-60]:undefined,R:hold?[40,-90]:[80,-170]});
    chip(c,'POORI SHAADI!',0,-660,122,GREEN,W,t<b?0:lerp(1.7,1,eo((t-b)/.15)),-.015);chip(c,'EK TIME PE EK HI',0,-62,96,I,CR,pop(t,b+.25));
  }
  // ---------- 5. the two wrong rules
  function first(c:Cx,t:number){
    const g0=q('b2',.2),g1=q('b2',.7),h=lerp(8,23,cl((t-g0)/(g1-g0))),n=q('b2',.81);dayBg(c,t);axis(c,8,24,hx,tick,-520,FL-20);ground(c);
    band(c,8,Math.max(8.01,h),RED,.25*cl((t-g0)/.1));
    for(const w of WD)if(w[0]!=='L'){const a=g0+(w[1]-8)/15*(g1-g0);boardTent(c,w[0],{p:0,cut:(t-a)/.2,miss:pop(t,a+.05)*.8});}
    boardTent(c,'L',{p:(t-tF-.25)/.3,cut:0,glow:1});const done=t>g1;
    bunty(c,hx(h),FL+18,.7,{t,b:cl((t-g0)/(g1-g0)),m:done?'sleep':'chew',look:1,ph:done||t<g0?-1:t*14});
    if(t>g0-.1)chip(c,clock(h),Math.max(-370,Math.min(370,hx(h))),131,58,I,YE,done?1.1:1);
    if(done)for(let i=0;i<3;i++){const u=((t*.8+i/3)%1);text(c,'Z',hx(23)-85-u*60,FL-150-u*70,40+u*26,`rgba(255,255,255,${1-u})`);}
    chip(c,'PEHLE SHURU?',0,Y,120,YE,I,pop(t,tF+.12,n-.03),.01);chip(c,'TOTAL: 1',0,Y,130,RED,W,pop(t,n));
  }
  function shortest(c:Cx,t:number){
    const n=q('b3',.83),m1=q('b3',.5),m2=q('b3',.64),l1=tS+.3;dayBg(c,t);axis(c,8,24,hx,tick,-520,FL-20);ground(c);
    band(c,11.5,13,RED,.4*cl((t-m1+.25)/.15));band(c,18,19.5,RED,.4*cl((t-m2+.12)/.12));
    const on=(id:string)=>id==='A'||id==='B'?m1:id==='C'||id==='D'?m2:n-.1;
    for(const w of WD)if(!'ST'.includes(w[0])){const a=on(w[0]),good='ABCD'.includes(w[0]),pre=good&&t>q('b3',.3)&&t<a?.9:0;boardTent(c,w[0],{p:0,cut:(t-a)/.2,miss:pop(t,a+.03)*(good?1.05:.6),glow:pre});}
    'ST'.split('').forEach((id,i)=>boardTent(c,id,{p:(t-l1-i*.14)/.3,cut:0,glow:1}));
    const j=t<q('b3',.3)?0:cl((t-q('b3',.42))/.5),bx=lerp(hx(12.25),hx(18.75),io(j));bunty(c,bx,FL+18-Math.sin(j*Math.PI)*90,.72,{t,b:.35+.35*j,m:t>m1?'shock':'smile',look:t>n?0:t>m1?Math.sin(t*9):1});
    if(t>m1)chip(c,'2 MISS',hx(12.25),140,58,RED,W,pop(t,m1+.05));if(t>m2)chip(c,'2 MISS',hx(18.75),140,58,RED,W,pop(t,m2+.05));
    chip(c,'SABSE CHHOTI?',0,Y,120,YE,I,pop(t,tS+.12,n-.03),-.01);chip(c,'TOTAL: 2',0,Y,130,RED,W,pop(t,n));
  }
  // ---------- 6. first to end
  function right(c:Cx,t:number){
    dayBg(c,t);axis(c,8,24,hx,tick,-520,FL-20);ground(c);
    const no=q('c1',.18),fl=q('c1',.42),s0=q('c1',.52),s1=q('c1',.92),res=cue.c7[0];
    let h=8+4*io((t-s0)/(s1-s0));const go=[0,cue.c4[0]-.55,cue.c5[0]-.4,cue.c6[0]-.4];for(let i=1;i<4;i++)h=t>go[i]?lerp(ENDH[i-1],ENDH[i],io((t-go[i])/(LAND[i]-go[i]))):h;
    let k=-1;LAND.forEach((l,i)=>{if(t>=l)k=i;});const cutAt:Record<string,number>={};CUT.forEach(([,l],i)=>l.forEach(x=>cutAt[x]=CUTT[i]));
    if(k>=0&&t<res){const i=k;band(c,N[ORDER[i]][1],N[ORDER[i]][2],YE,.38*cl((t-LAND[i]-.2)/.12)*(1-cl((t-CUTT[i]-.25)/.12)));}
    for(const w of WD){const id=w[0],i=ORDER.indexOf(id),ca=cutAt[id]??1e9,next=i>=0&&i===k+1&&t>(i?LAND[i]-.12:s1),flag=pop(t,fl+(w[2]-12)/11.5*.3);
      boardTent(c,id,{p:i<0?0:(t-LAND[i])/.24,cut:(t-ca)/.2,flag:t<ca&&(i<0||t<LAND[i])?flag:0,glow:next?1:i>=0&&t>res?.35+.35*Math.sin(t*8-i):0});
      if(t<no+.5&&t>tC)cross(c,hx(w[1])+6,LY[w[3]]-40,24*pop(t,no+.03*(w[1]-8),no+.6));}
    // scissors
    CUTT.forEach((ct,i)=>{const u=(t-ct+.22)/.5;if(u<=0||u>=1)return;const l=CUT[i][1],y0=LY[N[l[0]][3]]-50,y1=LY[N[l[l.length-1]][3]]-50,x=hx((N[ORDER[i]][1]+N[ORDER[i]][2])/2),y=lerp(Math.min(y0,y1)-70,Math.max(y0,y1)+50,u),o=.25+.35*Math.abs(Math.sin(t*26));c.save();c.translate(x,y);for(const a of[-1,1]){c.save();c.rotate(a*o);poly(c,[[-9,0],[9,0],[0,104]],'#E9EEF5',5);line(c,[[0,0],[0,-34]],14,I);ell(c,0,-52,21,23,RED,6);ell(c,0,-52,9,11,CR,4);c.restore();}ell(c,0,0,8,8,I,0);c.restore();});
    if(t<res)sweep(c,h,cl((t-s0+.1)/.1));
    // Bunty on the carpet
    let bx=hx(8.6),b=0,ph=-1,m:any='smile';const enter=LAND[0]+.28;
    if(t>enter){const u=cl((t-enter)/.75);bx=lerp(hx(8.6),hx(12)+6,u);b=u;ph=u<1?t*17:-1;m=u<1?'chew':t<cue.c3[0]?'open':'smile';}
    for(let i=1;i<4;i++){const e=LAND[i]+.1;if(t>e){const u=cl((t-e)/.42);bx=lerp(hx(ENDH[i-1])+6,Math.min(hx(ENDH[i])+6,372),u);b=i+u;ph=u<1?t*20:-1;m=u<1?'chew':'full';}}
    const cel=t>res;if(cel){bx=lerp(372,0,io((t-res)/.4));m=t>q('c7',.62)?'open':'full';}
    const free=t>q('c2',.66)&&t<cue.c3[0]+.3;bunty(c,bx,cel?lerp(FL+18,FL-146-Math.abs(Math.sin((t-res)*6))*22,io((t-res)/.4)):FL+18,cel?lerp(.64,1.02,io((t-res)/.4)):.76-.03*b,{t,b,m,look:cel?0:1,ph,btn:t<cue.c6[0]+.5,L:cel?[-120,-300+Math.sin(t*12)*12]:free?[-60,-250]:undefined,R:cel?[120,-300-Math.sin(t*12)*12]:free?[60,-250]:undefined});
    if(!cel&&t>s0)chip(c,clock(h),Math.max(-370,Math.min(370,hx(h))),131,56,I,YE);
    // the button
    const bt=t-cue.c6[0]-.5;if(bt>0&&bt<.5){const z=20+bt*bt*900;ell(c,lerp(bx,-60,bt*2),lerp(FL-100,-100,bt*2),z,z*.96,W,z*.12);for(const a of[-1,1])ell(c,lerp(bx,-60,bt*2)+a*z*.25,lerp(FL-100,-100,bt*2),z*.12,z*.12,I,0);}
    // headings
    if(t<fl){chip(c,'SHURU',0,Y,130,CR,I,pop(t,tC+.1));if(t>no)line(c,[[-190,Y],[-190+380*eo((t-no)/.16),Y]],20,RED);}
    chip(c,'PEHLE KHATAM KAUN?',0,Y,110,GREEN,W,pop(t,fl,LAND[0]-.02));
    if(k>=0&&!cel){const n=k+1;chip(c,n===1&&t>q('c2',.66)&&t<cue.c3[0]?'FREE! 12 BAJE':n===1&&t>=CUTT[0]-.05&&t<go[1]?'3 CUT!':n===1?'KHAAYI: 1':'KHAAYI: '+n,0,Y,130,n===1&&t>=CUTT[0]-.05&&t<go[1]?RED:YE,n===1&&t>=CUTT[0]-.05&&t<go[1]?W:I,1+.25*Math.exp(-9*(t-LAND[k])));}
    if(cel){chip(c,'11 MEIN SE 4',0,Y,134,GREEN,W,pop(t,res));chip(c,'ISSE ZYADA? NAHI!',0,-300,108,I,YE,t<q('c7',.63)?0:lerp(1.6,1,eo((t-q('c7',.63))/.15)),-.03);burst(c,0,-80,t-res,34);burst(c,0,0,t-q('c7',.63),30);}
  }
  // ---------- 7. why
  function why(c:Cx,t:number){
    c.fillStyle='#5B1A6B';c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<8;i++)c.fillRect(-600,-900+i*240,1200,110);
    chip(c,'KYUN?',0,Y,130,YE,I,pop(t,tW+.1,q('d1',.18)));chip(c,'JALDI KHATAM = JALDI FREE',0,Y,88,YE,I,pop(t,q('d1',.18)));
    const g=q('d1',.5);[['A',-150,GREEN],['F',330,'#B9A3C4']].forEach(([id,y,col]:any,i)=>{const w=N[id],s=tW+.2+i*.18,z=pop(t,s);const yy=y as number;
      line(c,[[-470,yy+12],[470,yy+12]],14,I);tent(c,hx(w[1]),hx(w[2]),yy,190,TC[id],{z,glow:i?0:.6});
      const u=io((t-g-i*.12)/.45),x0=hx(w[2])+8,x1=lerp(x0,470,u);if(u>.02){rr(c,x0,yy-128,x1-x0,128,16,col,7);if(u>.95)text(c,i?'KAM BACHA':'ZYADA DIN BACHA!',(x0+x1)/2,yy-64,i?72:92,i?I:W);}
      chip(c,clock(w[2])+' FREE',i?-110:-263,yy-262,62,i?CR:W,I,pop(t,q('d1',.2)+i*.15));});
    bunty(c,250,-292,.55*pop(t,g+.32)+.001,{t,b:1,m:'open',look:0,L:[-70,-250],R:[70,-250]});
  }
  // ---------- 8. greedy
  function greedy(c:Cx,t:number){
    const k=q('d2',.555);c.fillStyle='#B3123F';c.fillRect(-600,-1000,1200,2000);c.save();c.translate(0,20);c.rotate(t*.25);for(let i=0;i<16;i++){c.fillStyle=i%2?'#FF9F1C':'#FFC93C';c.beginPath();c.moveTo(0,0);c.arc(0,0,1500,i/16*TAU,(i+1)/16*TAU);c.fill();}c.restore();
    bunty(c,0,330,1.5,{t,b:4,m:t>k?'drool':'smile',look:t>k?0:Math.sin(t*4),btn:false,L:[-190,-130+Math.sin(t*8)*8],R:[190,-130-Math.sin(t*8)*8]});
    let i=0;for(let r=0;r<4;r++)for(let j=0;j<11-r;j++,i++){const a=tG+.15+i*.022,u=cl((t-a)/.25);if(u<=0)continue;gj(c,-480+r*48+j*96,lerp(-1000,440-r*62-(Math.abs(j-(10-r)/2)<2.1&&r>1?-1000:0),eo(u)),52,rnd(i)*2);}
    if(t<k)chip(c,'ISKA NAAM?',0,Y,120,I,CR,pop(t,tG+.1));else{chip(c,'GREEDY',0,-612,190,I,YE,lerp(1.8,1,eo((t-k)/.16)));burst(c,0,-300,t-k,40);}
    chip(c,'= LAALCHI',0,-405,110,RANI,W,pop(t,q('d2',.8)),-.02);
  }
  // ---------- 9. meeting room
  function meet(c:Cx,t:number){
    const p=(t-tM-.45)/.55,sw=q('d3',.48);c.fillStyle='#EEF2F8';c.fillRect(-600,-1000,1200,2000);
    for(let i=0;i<=16;i++)line(c,[[hx(8+i),-470],[hx(8+i),180]],2,'#C5CEDD');tick.forEach(h=>text(c,clock(h),hx(h),-510,46,'#46536B',h===8?'left':h===24?'right':'center'));
    for(const w of WD){const [id,a,b,l]=w,i=ORDER.indexOf(id),u=io(p*1.6-(a-8)/16*.6),x0=hx(a),x1=hx(b),on=t>q('d3',.75)&&i>=0;
      if(u<1){c.save();c.globalAlpha=1-u;tent(c,x0,x1,LY[l],TH,TC[id]);c.restore();}
      if(u>0){c.save();c.globalAlpha=u;const off=t>q('d3',.75)&&i<0;rr(c,x0+4,LY[l]-84,x1-x0-8,80,10,on?GREEN:off?'#D3D9E4':'#5B8DEF',on?7:4);if(on){const z=pop(t,q('d3',.75)+i*.08),x=(x0+x1)/2;line(c,[[x-24*z,LY[l]-44],[x-6*z,LY[l]-26],[x+26*z,LY[l]-66]],12,W);}else if(x1-x0>200)text(c,'MEETING',(x0+x1)/2,LY[l]-44,48,off?'#5F6B80':W);c.restore();}}
    c.fillStyle='#B8A58A';c.fillRect(-600,400,1200,700);c.fillStyle=I;c.fillRect(-600,394,1200,9);
    rr(c,-330,236,250,160,12,'#2B3448',7);c.fillStyle='#8FD8FF';c.fillRect(-312,252,214,124);text(c,'RESUME',-205,312,56,I);bunty(c,130,424,.78,{t,b:3.6,tie:true,btn:false,m:t>sw?'open':'smile',look:Math.sin(t*3)*.7,L:[-160,-190],R:[150,-240+Math.sin(t*9)*14]});
    chip(c,'INTERVIEW MEIN',0,Y,120,I,CR,pop(t,tM+.1,sw-.02));chip(c,'1 MEETING ROOM',0,Y,120,'#2563EB',W,pop(t,sw,q('d3',.75)-.02));chip(c,'TRICK WAHI!',0,Y,130,GREEN,W,pop(t,q('d3',.75)));
  }
  // ---------- 10. aunty again
  function again(c:Cx,t:number){
    const k=cue.e2[0],s2=q('e2',.28),on=t>=k;const g=c.createLinearGradient(0,-960,0,500);g.addColorStop(0,'#170C3A');g.addColorStop(1,'#7A1C6E');c.fillStyle=g;c.fillRect(-600,-1000,1200,2000);for(let i=0;i<40;i++){c.fillStyle=`rgba(255,255,255,${.3+.6*Math.abs(Math.sin(t*2+i))})`;c.beginPath();c.arc(-540+rnd(i,1)*1080,-940+rnd(i,2)*900,3,0,TAU);c.fill();}
    c.fillStyle='#FFF3C4';c.beginPath();c.arc(390,-340,60,-1.9,2.5);c.quadraticCurveTo(392,-330,371,-397);c.fill();bulbs(c,-520,70,t);
    c.save();if(on){const z=1+.05*eo((t-k)/.2);c.translate(-150,0);c.scale(z,z);c.translate(150,0);}
    const roll=eo((t-tE)/.45);bunty(c,lerp(800,256,roll),480,1.34,{t,b:4,btn:false,m:on?'shock':'open',look:-1,ph:roll<.98?t*18:-1,L:on?[-150,-230]:[-168,-200+Math.sin(t*10)*8]});
    const steal=Math.sin(t*14);aunty(c,-180,530,2.15,{t,m:on?'shh':'chew',look:on?(t<s2?Math.sin(t*16):1):-1,lean:on?.03:-.07,L:[-96,-120+(on?0:steal*14)],R:on?[7,-186]:[76,-126-steal*14]});
    c.restore();
    c.fillStyle=RANI;c.fillRect(-600,404,1200,700);c.fillStyle=I;c.fillRect(-600,398,1200,9);c.fillStyle=GOLD;c.fillRect(-600,407,1200,12);
    for(let i=0;i<4;i++){const w=on?Math.sin(t*16+i)*4*i*.6:0;rr(c,-486+w,330-i*70,170,66,10,i%2?'#DDE3EC':'#B9C2D0',6);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(-474+w,340-i*70,20,46);}line(c,[[-500,398],[-506,70],[-300,70],[-302,398]],8,I);
    for(let i=0;i<3;i++)gj(c,-30+i*56,372,28);
    chip(c,'SHAADI NO. 4',0,Y,110,YE,I,pop(t,tE+.12,k-.02));chip(c,'CHUP!',-60,-635,140,RED,W,pop(t,k,s2-.02),-.04);chip(c,'KHAANE WALI!',0,-622,170,YE,I,t<s2?0:lerp(1.6,1,eo((t-s2)/.15)),-.012);if(t>s2)burst(c,-190,-60,t-s2,26);
  }
  // ---------- 11. quiz
  const qx=(h:number)=>-462+(h-9)*66,QR:Record<string,number>={P:-300,Q:-66,S:-66,R:168,T:168};
  function quiz(c:Cx,t:number){
    c.fillStyle='#FFD21F';c.fillRect(-600,-1000,1200,2000);c.fillStyle='rgba(255,159,28,.45)';for(let i=0;i<9;i++)for(let j=0;j<15;j++){c.save();c.translate(-540+i*135+(j%2)*67,-950+j*140+((t*24)%140));c.rotate(Math.PI/4);c.fillRect(-16,-16,32,32);c.restore();}
    const w0=cue.g1[0]+.02,k=cue.g2[0];
    for(const h of[9,12,15,18,21,23]){c.setLineDash([8,12]);line(c,[[qx(h),-490],[qx(h),190]],3,'rgba(42,10,51,.35)');c.setLineDash([]);text(c,''+h,qx(h),-524,46,I);}
    QZ.forEach(([id,a,b],i)=>{const z=pop(t,w0+i*.12)*(t>q('g1',.62)?1+.05*Math.max(0,Math.sin(t*7-i*1.1)):1),y=QR[id];tent(c,qx(a),qx(b),y,180,id==='S'?TC.B:TC[id],{z,door:false});if(z>.5){const x=(qx(a)+qx(b))/2;c.save();c.translate(x,y-56);rr(c,-88,-40,176,80,12,W,5);text(c,a+' - '+b,0,0,60,I);c.restore();}});
    c.fillStyle='#4A1457';c.fillRect(-600,414,1200,700);c.fillStyle=RED;c.fillRect(-600,418,1200,40);
    bunty(c,-330,432,.74,{t,m:t>k?'drool':'smile',look:1,L:[-62,-190],R:[70,-190+Math.sin(t*9)*12]});
    chip(c,'AB TUM BATAO',0,Y,120,I,YE,pop(t,tQ+.1,k-.02),-.01);chip(c,'SABSE ZYADA KITNI?',0,Y,112,I,YE,pop(t,k)*(1+.02*Math.sin(t*8)));
    chip(c,'NUMBER COMMENT KARO',130,330,58,RANI,W,pop(t,k+.35)*(1+.03*Math.sin(t*6)));
  }
  view.add(<Draw fn={c=>{const t=time();
    const SC:[number,(c:Cx,t:number)=>void,number][]=[[0,hook,0],[tI,invite,1],[tB,eleven,0],[tR,rule,1],[tF,first,1],[tS,shortest,0],[tC,right,0],[tW,why,1],[tG,greedy,1],[tM,meet,0],[tE,again,1],[tQ,quiz,1]];
    SC.forEach(([a,f,k],i)=>{const e=i+1<SC.length?SC[i+1][0]+.32:1e9;if(t<a||t>e)return;if(!i){f(c,t);return;}const p=eo((t-a)/.3);c.save();c.beginPath();
      if(k){const y=-1040+2060*p;c.rect(-540,-960,1080,y+960);for(let j=0;j<9;j++){c.moveTo(-540+j*120+120,y);c.arc(-480+j*120,y,60,0,Math.PI);}c.clip();f(c,t);if(p<.999){for(let j=0;j<9;j++){c.beginPath();c.arc(-480+j*120,y,60,0,Math.PI);ol(c,j%2?RANI:MARI,6);}c.fillStyle=YE;c.fillRect(-540,y-20,1080,22);}}
      else{c.rect(540-1080*p,-960,1080*p,1920);c.clip();f(c,t);}
      c.restore();});
  }}/>);
  yield* all(time(END,END,linear),captions(view,CAP,cue,END,532)());
});
