import {makeScene2D,Txt} from '@motion-canvas/2d';
import {all,createSignal,linear} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,rnd,captions,Cap} from '../kit';
import {dadi,girl,ln,Girl,Old} from './people';
import {FL,SL,HAL,KUM,TAU,dot,oval,slab,fline,arcP,ring,bird,man,tree,dust,flower} from './flour';
import {FLOOR,lemon,spoon,cat,fan,samosa,room} from './kitchen';
type C2=CanvasRenderingContext2D;type V=[number,number];
const cue=C as any,END=cue.end as number;
const Q=(k:string,f:number)=>cue[k][0]+(cue[k][1]-cue[k][0])*f;
const io=(x:number)=>{x=cl(x);return x*x*(3-2*x);};
const seg=(t:number,a:number,d:number)=>io((t-a)/d);
const talk=(who:string,t:number)=>{for(const [a,b,w] of cue.talk)if(w===who&&t>=a&&t<=b){const i=t*25,k=Math.floor(i),e=cue.env;return cl(lerp(e[k]??0,e[k+1]??0,i-k)*1.05);}return 0;};
const F=cue.f as Record<string,number>;      // moments inside the lines, shared with the sound
const CAP:Cap[]=cue.cap;
const FO=(z:number)=>`${z}px Anton`;
function strip(c:C2,s:string,x:number,y:number,z:number,bg:string,fg:string,rot:number,u:number,end=9){if(u<=0||end<=0)return;c.save();c.translate(x,y);c.rotate(rot);const k=lerp(1.4,1,back(u/.25))*io(end/.15);c.scale(k,k);c.globalAlpha=cl(u/.08);c.font=FO(z);const w=c.measureText(s).width/2+36,m=Math.min(1,478/w);c.scale(m,m);c.fillStyle=bg;c.fillRect(-w,-z*.68,w*2,z*1.36);c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.fillText(s,0,z*.05);c.restore();}
const Y=-655;
const tA2=cue.a2[0]-.12,tA3=cue.a3[0]-.12,tB1=cue.b1[0]-.15,tB2=cue.b2[0]-.15,tB4=cue.b4[0]-.15,tC1=cue.c1[0]-.2,tD1=cue.d1[0]-.12,tD2=cue.d2[0]-.12,tE=cue.e1[0]-.25;
const GS=1.55;
const mith=(t:number,o:Partial<Girl>&{L:V,R:V}):Girl=>({t,talk:talk('mithi',t),...o});
const blackout=(c:C2,a:number)=>{if(a<=0)return;c.fillStyle=`rgba(16,10,30,${a})`;c.fillRect(-1600,-1400,3200,2800);};
/** Mithi with the spoon; returns where the lemon rests */
function walker(c:C2,t:number,x:number,r:number|undefined,o:Partial<Girl>,shake=0):V{
  const hop=r===undefined?0:-Math.abs(Math.sin(r))*20*GS,R:V=[72,-172+shake],hx=x+R[0]*GS,hy=FLOOR+hop+R[1]*GS;
  girl(c,x,FLOOR,GS,mith(t,{L:[-92,-168+Math.sin(t*5)*8],R,bendR:16,run:r,...o}));spoon(c,hx,hy,0);dot(c,hx,hy+4,15,'#D79A6B');return [hx+160,hy-46];}
// ---------- the first try: her eyes wander, the lemon tips
function first(c:C2,t:number){const z=1.06+.05*seg(t,0,3);c.save();c.translate(0,20);c.scale(z,z);room(c,t);
  const L=[.12,.34,.54].map(f=>Q('a1',f)),lk:V=t<L[0]?[.7,0]:t<L[1]?[-.95,-.35]:t<L[2]?[0,-1]:t<F.fall?[1,.55]:[.7,.9];
  const am=.12+.5*cl(t/F.fall),w=Math.sin(t*6.2)*am*62,p=walker(c,t,-95+t*6,t<F.fall?t*5.2:undefined,{look:lk,smile:t<F.fall?.75:-.5,tilt:lk[0]*.05},Math.sin(t*6.2)*am*9);
  if(t<F.fall)lemon(c,p[0]+w,p[1]+Math.abs(w)*.16,46,w*.03);
  else{const u=t-F.fall,X=p[0]+60+u*230,fl=.42,by=u<fl?lerp(p[1],FLOOR-34,(u/fl)**2):FLOOR-34-Math.abs(Math.sin((u-fl)*7))*90*Math.exp(-(u-fl)*3);lemon(c,X,by,46,u*6);if(u>fl&&u<fl+.35)for(let i=0;i<8;i++){const g=Math.PI+i*Math.PI/7;ln(c,[[X+Math.cos(g)*(60+(u-fl)*160),FLOOR+Math.sin(g)*(50+(u-fl)*120)],[X+Math.cos(g)*(85+(u-fl)*200),FLOOR+Math.sin(g)*(70+(u-fl)*150)]],8,'#FFF3DC');}}
  c.restore();
  strip(c,'NIMBU BACHEGA?',0,Y,150,COL.yellow,COL.ink,-.02,1,F.fall-t);strip(c,'GIR GAYA!',0,Y,175,COL.coral,COL.cream,.03,t-F.fall-.12);}
// ---------- Dadi: catches the lemon, later takes flour
const dy=(c:C2,x:number,y:number,s:number,o:Partial<Old>&{t:number,L:V,R:V})=>dadi(c,x,y,s,{talk:talk('dadi',o.t),smile:1,...o});
function dadiHome(c:C2,t:number,story:boolean){c.save();const z=1.12+.05*seg(t,story?tB1:tA2,3);c.scale(z,z);room(c,t,-120);
  const u=seg(t,tA2+.05,.75),up=seg(t,tA2+.75,.4),th=story?seg(t,F.toss-.25,.25)*(1-seg(t,F.toss+.1,.4)):0,S=1.6,DX=40,DY=505;
  dy(c,DX,DY,S,{t,L:[lerp(-120,-104,up),lerp(-60,-190,up)+Math.sin(t*2)*4],R:story?[lerp(96,60,th),lerp(-104,-250,th)]:[92,-100+Math.sin(t*1.6)*4],look:story?[Math.sin(t*1.4)*.4,th>.3?.6:0]:[-.8,lerp(.8,.1,up)],tilt:-.04+.03*Math.sin(t*1.6)});
  const hx=DX-104*S,hy=DY-190*S+Math.sin(t*2)*6;if(!story)lemon(c,lerp(-760,DX-120*S,u)*(1-up)+hx*up,lerp(440-Math.abs(Math.sin(u*9))*40*(1-u),DY-60*S-30,u)*(1-up)+(hy-52)*up,50,u*14-14);
  if(story){oval(c,0,470,400,64,'#0F0D16');oval(c,0,458,390,58,SL);c.save();c.beginPath();c.ellipse(0,458,386,55,0,0,7);c.clip();const g=eo((t-F.toss)/.6);for(let i=0;i<90*g;i++)dot(c,rnd(i,1)*760-380,458+rnd(i,2)*108-54,3+rnd(i,3)*4,FL);c.restore();oval(c,300,430,70,22,'#5B6472');oval(c,300,424,62,17,FL);dust(c,70,300,(t-F.toss)/.9,46,.8);}
  c.restore();
  if(!story){strip(c,'KYA DEKH RAHI THI?',0,Y,122,COL.cream,COL.ink,-.02,t-Q('a2',.3));}else strip(c,'ARJUN KI KAHANI',0,Y,132,COL.yellow,COL.ink,-.02,t-Q('b1',.12));}
const POP:[number,number,(c:C2,t:number)=>void][]=[[-300,-215,(c,t)=>cat(c,-8,92,.98,t)],[0,-355,(c,t)=>fan(c,0,20,.62,t,-150)],[300,-215,(c,t)=>samosa(c,0,60,.82,t,1)]];
function wander(c:C2,t:number){c.save();c.scale(1.5,1.5);c.translate(80,60);room(c,t,0,{things:false});c.restore();c.fillStyle='rgba(255,226,170,.55)';c.fillRect(-600,-1000,1200,2000);
  const T=[F.p1,F.p2,F.p3];let k=-1;T.forEach((a,i)=>{if(t>=a)k=i;});const lk:V=k<0?[0,0]:k===0?[-1,-.7]:k===1?[0,-1.1]:[1,-.7];
  girl(c,0,900,2.35,mith(t,{L:[-92,-150],R:[92,-150],look:lk,tilt:lk[0]*.09,smile:k===2?1.3:.8}));
  POP.forEach(([x,y,f],i)=>{const z=back((t-T[i])/.3);if(t<T[i])return;c.save();c.translate(x,y+Math.sin(t*3+i)*8);const b=z*(i===2?1.12:1)*(i===k?1+.05*Math.sin(t*9):.94);c.scale(b,b);dot(c,0,0,146,COL.ink);dot(c,0,0,136,['#8FD3FF','#FFF3DC','#FF8A66'][i]);c.save();c.beginPath();c.arc(0,0,136,0,7);c.clip();f(c,t);c.restore();c.restore();});
  strip(c,'SAB KUCH!',0,Y,150,COL.coral,COL.cream,-.02,t-T[2]-.1);}
// ---------- flour pictures
function secret(c:C2,t:number){slab(c,t);const a=tB1+0+F.open-tB1,u=(t-a-.1)/1.1;c.save();c.translate(0,-40+Math.sin(t*2)*6);const B=arcP(-150,0,250,330,-1.15,1.15,30);fline(c,B,24,u*1.3,HAL);fline(c,[B[0],[B[0][0],0],B[30]],8,(u-.45)*2);fline(c,[[-330,0],[330,0]],14,(u-.55)*2,FL);if(u>.95){c.fillStyle=KUM;c.beginPath();c.moveTo(385,0);c.lineTo(318,-34);c.lineTo(318,34);c.fill();}
  const z=back((t-F.raaz)/.35);if(t>F.raaz){c.translate(0,0);c.scale(z,z);c.rotate(Math.sin(t*9)*.05);c.strokeStyle=FL;c.lineWidth=30;c.lineCap='round';c.beginPath();c.arc(0,-60,66,Math.PI,0);c.stroke();ln(c,[[-66,-60],[-66,-10]],30,FL);ln(c,[[66,-60],[66,-10]],30,FL);c.fillStyle=SL;c.beginPath();c.roundRect(-124,-34,248,204,34);c.fill();c.fillStyle=HAL;c.beginPath();c.roundRect(-112,-22,224,180,26);c.fill();dot(c,0,50,24,SL);ln(c,[[0,60],[0,112]],18,SL);}c.restore();
  strip(c,'EK RAAZ HAI',0,Y,165,COL.coral,COL.cream,.02,t-F.raaz);}
const BX=20,BY=-314,GX=-385;
const lab=(c:C2,s:string,x:number,y:number,u:number)=>{if(u<=0)return;c.save();c.translate(x,y);const z=back(u/.22);c.scale(z,z);c.font=FO(58);const w=c.measureText(s).width+36;c.fillStyle=KUM;c.fillRect(-w/2,-40,w,80);c.textAlign='center';c.textBaseline='middle';c.fillStyle=FL;c.fillText(s,0,3);c.restore();};
function test(c:C2,t:number){slab(c,t);const a=tB2+.1;c.save();const kb=1+.04*seg(t,tB2,8);c.scale(kb,kb);
  tree(c,t,(t-a-.35)/2.0);const bz=back((t-F.bird)/.4);if(t>F.bird){c.save();c.translate(BX,BY+82);c.rotate(Math.sin(t*2.2)*.05);c.scale(bz,bz);bird(c,0,-82,.95);c.restore();dust(c,BX,BY,(t-F.bird)/.8,30,.5,HAL);}
  const gz=eo((t-a)/.45);c.globalAlpha=gz;man(c,GX,430,1.32*lerp(.7,1,gz),{beard:true,t,point:seg(t,F.aim,.4)*(1-seg(t,F.ask+1.6,.5))});c.globalAlpha=1;dust(c,GX,200,(t-a)/.9,36,.7);
  if(t>F.aim&&t<cue.b3[0]+.3){const P=[[GX+165,75],[BX-105,BY+45]];for(let i=0;i<9;i++){const u=((t*.9+i/9)%1);c.globalAlpha=Math.sin(u*Math.PI)*(1-seg(t,cue.b3[0],.3));dot(c,lerp(P[0][0],P[1][0],u),lerp(P[0][1],P[1][1],u)-Math.sin(u*Math.PI)*40,8,HAL);}c.globalAlpha=1;ring(c,BX-10,BY-6,128,(t-F.aim)/.4*(1-seg(t,F.ask,.3)),t,KUM);}
  if(t>F.ask&&t<cue.b3[0]+.1){c.save();c.translate(-70,110);const z=back((t-F.ask)/.35)*(1-seg(t,cue.b3[0]-.2,.3));c.scale(z,z);c.rotate(Math.sin(t*3)*.08);c.textAlign='center';c.textBaseline='middle';c.font=FO(330);c.fillStyle=HAL;c.fillText('?',0,0);c.restore();}
  // Yudhishthir and the brothers
  const y0=cue.b3[0]-.15;if(t>y0){const go=seg(t,F.hat+.15,.9),x=lerp(-700,-130,eo((t-y0)/.9))+go*-330;for(let i=0;i<3;i++){const z=eo((t-y0-.35-i*.12)/.3);c.globalAlpha=z*.95;man(c,60+i*112,430,.7*z,{t,seed:i+2,crown:['#8FD3FF','#FF9BB0','#9BE08A'][i],bow:i!==1});}c.globalAlpha=1-go;man(c,x,430,1.15,{t,bow:true,crown:HAL,seed:1,down:go>0?1:0});c.globalAlpha=1;
    const off=1-seg(t,F.hat-.1,.25);c.globalAlpha=off;ring(c,300,-190,205,(t-F.s1)/.3,t);lab(c,'PED',395,60,t-F.s1);ring(c,GX,120,150,(t-F.s2)/.3,t);lab(c,'GURU',GX,-85,t-F.s2);ring(c,170,300,170,(t-F.s3)/.3,t);lab(c,'BHAI',300,415,t-F.s3);ring(c,BX-10,BY-6,128,(t-F.s4)/.3,t);lab(c,'CHIDIYA',-170,-420,t-F.s4);c.globalAlpha=1;}
  c.restore();
  strip(c,'GURU DRON',0,Y,145,COL.yellow,COL.ink,-.02,t-a-.1,F.bird-t);strip(c,'NAKLI CHIDIYA',0,Y,140,COL.coral,COL.cream,.02,t-F.bird-.02,F.aim-t);strip(c,'NISHANA LAGANA HAI',0,Y,140,COL.yellow,COL.ink,-.02,t-F.aim-.02,F.ask-t);strip(c,'KYA DIKHTA HAI?',0,Y,140,COL.cream,COL.ink,.02,t-F.ask-.02,cue.b3[0]-t);
  strip(c,'YUDHISHTHIR',0,Y,145,COL.yellow,COL.ink,-.02,t-cue.b3[0]-.02,F.s4+.35-t);strip(c,'SAB DIKHTA HAI',0,Y,140,COL.cream,COL.ink,.02,t-F.s4-.37,F.hat-t);strip(c,'HAT JAO',0,Y,170,COL.coral,COL.cream,-.03,t-F.hat);}
function same(c:C2,t:number){slab(c,t);const u=(k:number)=>back((t-tB4-.1-k*.09)/.3),bub=(x:number,y:number,k:number,f:()=>void)=>{const z=u(k);if(t<tB4+.1+k*.09)return;c.save();c.translate(x,y+Math.sin(t*3+k)*7);c.scale(z,z);dot(c,0,0,92,FL);dot(c,0,0,82,'#3A3350');c.save();c.beginPath();c.arc(0,0,82,0,7);c.clip();f();c.restore();c.restore();};
  man(c,265,430,1.55,{t,bow:true,seed:1});
  girl(c,-245,600,2,mith(t,{L:[-96,-268+Math.sin(t*11)*14],R:[96,-268+Math.cos(t*11)*14],look:[.9,-.1],smile:1.3,tilt:.05*Math.sin(t*6)}));
  bub(-400,-130,0,()=>cat(c,-6,54,.6,t));bub(-240,-260,1,()=>fan(c,0,12,.4,t,-150));bub(-80,-130,2,()=>samosa(c,0,36,.5,t,1));
  bub(110,-250,3,()=>{c.save();c.translate(-62,22);c.scale(.24,.24);tree(c,t,2);c.restore();});bub(265,-330,4,()=>man(c,-4,92,.5,{beard:true,t}));bub(420,-250,5,()=>bird(c,8,6,.6));
  strip(c,'MERE JAISE!',0,Y,165,COL.yellow,COL.ink,-.03,t-tB4-.15);}
const HX=BX-46*.95,HY=BY-46*.95;   // the bird's head on the tree
function arjun(c:C2,t:number){const zm=seg(t,F.zoom,1.0),hit=t-F.hit,out=hit>0?seg(t,F.hit+.05,1.2):0,Z=lerp(1,3.3,zm)*lerp(1,.72,out);slab(c,t);const sh=hit>0&&hit<.35?Math.sin(hit*90)*14*(1-hit/.35):0;
  c.save();c.translate(sh+lerp(0,70,zm),lerp(0,-60,zm));c.scale(Z,Z);c.translate(lerp(0,-HX,zm),lerp(0,-HY,zm));
  tree(c,t,2,seg(t,F.noTree,.9));const gd=1-seg(t,F.noGuru,.7);if(gd>0){c.globalAlpha=gd;man(c,GX+(1-gd)*-160,430,1.32,{beard:true,t});c.globalAlpha=1;dust(c,GX,180,(t-F.noGuru)/.9,46,.9);}
  const ax=lerp(-760,-110,eo((t-tC1-.1)/.9)),ad=1-seg(t,F.zoom,.5);c.globalAlpha=ad;man(c,ax,430,1.25,{t,aim:seg(t,tC1+.9,.6),crown:'#8FD3FF',seed:3});c.globalAlpha=1;
  const bd=hit>0?seg(t,F.hit+.1,.6)*.95:1-seg(t,F.sir-.1,.5)*.93;if(zm>0&&seg(t,F.noTree,.9)>=1||hit>0){}
  if(seg(t,F.noTree,.9)>0){c.globalAlpha=bd;fline(c,[[BX+95,BY+92],[BX-70,BY+76]],12,1,FL,false);c.globalAlpha=1;}
  const v=Math.max(0,hit-.02);bird(c,BX,BY,.95,{body:bd,hx:v*95,hy:-Math.sin(Math.min(1,v/1.25)*Math.PI)*130+Math.max(0,v-1)*60,hr:v*6,head:v>2.4?0:1});
  if(hit<0)ring(c,HX-4,HY-2,62,(t-F.sir+.1)/.5,t);c.restore();
  // the arrow, in screen space
  const aw=(t-F.shoot)/(F.hit-F.shoot);if(aw>0&&hit<1.6){const P:V=[70,-60],u=hit<0?aw*aw*.35+aw*.65:1+hit*2.2,x=lerp(-900,P[0]-60,u),y=lerp(330,P[1]+22,u);c.save();c.translate(x,y);c.rotate(Math.atan2(P[1]-308,P[0]+840));for(let i=0;i<12;i++){c.globalAlpha=.5*(1-i/12);dot(c,-330-i*34,Math.sin(i*2+t*20)*12,9-i*.5,FL);}c.globalAlpha=1;ln(c,[[-300,0],[0,0]],16,FL);c.fillStyle=KUM;c.beginPath();c.moveTo(58,0);c.lineTo(-14,-28);c.lineTo(-14,28);c.fill();for(const k of [0,1,2]){ln(c,[[-300+k*26,0],[-334+k*26,-28]],9,HAL);ln(c,[[-300+k*26,0],[-334+k*26,28]],9,HAL);}c.restore();}
  if(hit>0){dust(c,70,-60,hit/1.6,130,1.9,HAL);dust(c,70,-60,hit/1.1,70,1.1);for(let i=0;i<30;i++){const u=hit-.1-rnd(i,4)*1.4;if(u>0)flower(c,rnd(i,1)*1060-530+Math.sin(u*2+i)*24,-1000+u*560,22+rnd(i,2)*16,u*2+i,i);}}
  strip(c,'ARJUN AAYE',0,Y,150,COL.yellow,COL.ink,-.02,t-tC1-.2,F.noTree-t);strip(c,'NA PED',0,Y,165,COL.cream,COL.ink,.02,t-F.noTree-.02,F.noGuru-t);strip(c,'NA GURU',0,Y,165,COL.cream,COL.ink,-.02,t-F.noGuru-.02,F.zoom+.15-t);strip(c,'BAS CHIDIYA KA SIR',0,Y,122,COL.yellow,COL.ink,.02,t-F.zoom-.17,F.shoot-t);strip(c,'SEEDHA NISHANE PAR!',0,Y,118,COL.coral,COL.cream,-.02,t-F.hit);}
function ruko(c:C2,t:number){slab(c,t);const e=t-F.eye;c.save();c.translate(70,-210);c.rotate(Math.sin(t*2)*.03);bird(c,0,0,2.5);c.restore();if(e>0)ring(c,70-58*2.5,-210-50*2.5,62+6*Math.sin(t*7),e/.3,t,KUM);
  const p=t<F.eye?0:seg(t,F.eye-.15,.35);girl(c,-20,890,2.25,mith(t,{L:[-92,-140],R:[lerp(104,46,p),lerp(-262,-262,p)+Math.sin(t*8)*3],bendR:lerp(-20,26,p),look:[.1,-.7],smile:.4,tilt:.05*Math.sin(t*3)}));
  strip(c,'RUKO!',0,Y,185,COL.coral,COL.cream,-.03,t-tD1-.05,F.eye-.55-t);strip(c,'SIR YA AANKH?',0,Y,150,COL.yellow,COL.ink,.02,t-F.eye+.53);}
function book(c:C2,x:number,y:number,s:number,t:number,g:number){if(s<=0)return;c.save();c.translate(x,y);c.scale(s,s);if(g>0){const h=c.createRadialGradient(0,0,30,0,0,300);h.addColorStop(0,`rgba(255,210,80,${.6*g})`);h.addColorStop(1,'rgba(255,210,80,0)');c.fillStyle=h;c.fillRect(-300,-300,600,600);}for(let i=2;i>=0;i--){const Y1=i*30-30;c.fillStyle='#7A4A1E';c.fillRect(-176+i*7,Y1-26,352,56);c.fillStyle=['#F3D9A0','#E8C684','#D9B26C'][i];c.fillRect(-170+i*7,Y1-21,340,46);if(!i){for(let j=0;j<3;j++){let q=-150;for(let k=0;q<130;k++){const w=14+rnd(k,j)*26;ln(c,[[q,Y1-10+j*12],[q+w,Y1-10+j*12]],4,'#6A3A1A');q+=w+11;}}dot(c,-4,Y1+2,8,'#7A4A1E');}}c.restore();}
function told(c:C2,t:number){slab(c,t);const v=seg(t,F.vyas,.4),l=eo((t-tD2-.05)/.4),S=1.42;c.globalAlpha=l*(1-.62*v);bird(c,-210,-190+Math.sin(t*2)*5,S);ring(c,-210-58*S,-190-50*S+Math.sin(t*2)*5,46,(t-F.kai)/.3,t,KUM);
  if(t>F.kai)for(let i=0;i<3;i++){const z=back((t-F.kai-.15-i*.2)/.25);if(t<F.kai+.15+i*.2)continue;c.save();c.translate([-385,-235,-105][i],[30,85,10][i]+Math.sin(t*4+i)*5);c.scale(z,z);c.fillStyle=FL;c.beginPath();c.roundRect(-72,-38,144,76,28);c.fill();c.beginPath();c.moveTo(-18,30);c.lineTo(-30,66);c.lineTo(14,34);c.fill();c.font=FO(46);c.textAlign='center';c.textBaseline='middle';c.fillStyle=SL;c.fillText('AANKH',0,2);c.restore();}
  c.globalAlpha=1;ln(c,[[15,-400],[15,90]],7,'rgba(246,239,226,.5)');if(t>F.vyas-.1){const k=1+.06*Math.sin(t*5);c.globalAlpha=seg(t,F.vyas-.1,.35);bird(c,300,-190+Math.sin(t*2+1)*5,S);ring(c,300-50*S,-190-48*S+Math.sin(t*2+1)*5,84*k,(t-F.sir2+.2)/.35,t);c.globalAlpha=1;book(c,275,35,back((t-F.vyas)/.4)*.98,t,v);}
  girl(c,-300,520,.95,mith(t,{L:[-60,-130],R:[62,-130],look:[t>F.vyas?.9:.3,-.9],smile:t>F.sir2?1.3:.5,tilt:.05*Math.sin(t*2)}));dy(c,215,520,.86,{t,L:[-120,-200+Math.sin(t*3)*12],R:[lerp(90,120,v),lerp(-96,-250,v)],look:[-.5,-.3],tilt:.04*Math.sin(t*1.7)});
  strip(c,'YAHI TOH RAAZ HAI!',0,Y,128,COL.yellow,COL.ink,-.02,t-tD2-.1,F.kai-t);strip(c,'KAI LOG: AANKH',0,Y,140,COL.cream,COL.ink,.02,t-F.kai-.02,F.vyas-t);strip(c,'VYAS JI NE LIKHA: SIR',0,Y,122,COL.coral,COL.cream,-.02,t-F.vyas-.02);}
// ---------- her turn
function standing(c:C2,x:number,t:number,o:Partial<Old>&{L:V,R:V}){const S=1.3,y=FLOOR+10,U=140;c.save();c.translate(x,y);c.scale(S,S);for(const d of [-1,1])oval(c,d*34-8,-6,32,13,'#6A3A2A');c.fillStyle=COL.cream;c.beginPath();c.moveTo(-104,-U-112);c.lineTo(118,-U-112);c.quadraticCurveTo(140,-120,128,-14);c.quadraticCurveTo(0,8,-122,-14);c.quadraticCurveTo(-132,-120,-104,-U-112);c.fill();c.strokeStyle=COL.coral;c.lineWidth=14;c.beginPath();c.moveTo(-120,-22);c.quadraticCurveTo(0,0,126,-22);c.stroke();for(let i=0;i<4;i++)ln(c,[[-50+i*34,-U-90],[-62+i*42,-34]],5,'#E9D3AA');c.restore();
  c.save();c.beginPath();c.rect(x-400,y-U*S-900,800,900-92*S);c.clip();dy(c,x,y-U*S,S,{t,...o});c.restore();}
function second(c:C2,t:number){const b=t-F.bump,li=b>0?eo(b/.5):0,dk=seg(t,F.dark,1.1)*(1-li),st=seg(t,F.stop,.4),sh=(Math.min(t,F.stop)-tE)*120+st*20,wx=lerp(-190,-150,seg(t,F.bump-.35,.35))-Math.sin(cl(b/.4)*Math.PI)*26*(b>0?1:0);
  c.save();const z=lerp(1.02,1.12,seg(t,tE,6))-.06*li;c.translate(0,25);c.scale(z,z);room(c,t,sh+200);blackout(c,dk*.86);
  const din=seg(t,cue.e2[0]-.5,.7);if(din>0){c.save();c.globalAlpha=din;standing(c,lerp(520,325,din)+Math.sin(cl(b/.4)*Math.PI)*14*(b>0?1:0),t,{L:b>.1?[-118,-196]:[-96,-150],R:[100,-160],look:[-.9,.55],tilt:-.06});c.restore();}
  blackout(c,dk*.42);
  const happy=b>.55,p=walker(c,t,wx,t<F.bump?(Math.min(t,F.bump)*4.4):undefined,{look:b>.15&&!happy?[.6,-.9]:happy?[.8,-.55]:[.95,.05],smile:b>0?1.4:.7,tilt:happy?.05*Math.sin(t*8):0,L:happy?[-88,-262+Math.sin(t*10)*12]:[-92,-168]} as any);
  blackout(c,dk*.5);const j=b>0&&b<.8?Math.sin(b/.8*Math.PI)*150:0,wb=Math.sin(t*3.2)*4;
  const g=c.createRadialGradient(p[0],p[1],10,p[0],p[1],230);g.addColorStop(0,`rgba(255,220,60,${.75*dk})`);g.addColorStop(1,'rgba(255,220,60,0)');c.fillStyle=g;c.fillRect(p[0]-240,p[1]-240,480,480);
  if(dk>.02){c.save();c.globalAlpha=dk;ring(c,p[0],p[1],92+4*Math.sin(t*5),dk,t);spoon(c,p[0]-160,p[1]+46,0);c.restore();}
  lemon(c,p[0]+wb,p[1]-j,48,b>0&&b<.8?b*7.85:wb*.02);
  if(b>.75)for(let i=0;i<16;i++){const u=b-.75-rnd(i,4)*.7;if(u>0&&u<2.6)flower(c,rnd(i,1)*1040-520,-760+u*460,16+rnd(i,2)*12,u*2+i,i);}
  c.restore();
  strip(c,'AB MERI BAARI',0,Y,150,COL.yellow,COL.ink,-.02,t-tE-.3,F.dark-t);strip(c,'SIRF NIMBU',0,Y,155,COL.ink,COL.yellow,.02,t-F.dark-.02,cue.e2[0]-t);strip(c,'KYA DIKH RAHA HAI?',0,Y,122,COL.cream,COL.ink,-.02,t-cue.e2[0]-.05,cue.e3[0]-t);strip(c,'SIRF NIMBU!',0,Y,165,COL.yellow,COL.ink,.02,t-cue.e3[0]-.02,F.bump-t);strip(c,'NIMBU NAHI GIRA!',0,Y,135,COL.coral,COL.cream,-.02,t-F.bump-.75);}
function open(c:C2,t:number,at:number,x:number,y:number,f:()=>void,col=HAL){const u=(t-at)/.5;if(u<=0)return;c.save();if(u<1){c.beginPath();c.arc(x,y,1500*io(u),0,7);c.clip();}f();c.restore();if(u<1){c.strokeStyle=col;c.lineWidth=16;c.beginPath();c.arc(x,y,1500*io(u),0,7);c.stroke();}}
export default makeScene2D(function*(view){
  const time=createSignal(0);view.fill(COL.ink);
  view.add(<Txt text={'.'} fontFamily={'Anton'} opacity={0}/>);
  view.add(<Draw fn={c=>{const t=time();
    const S:[number,number,number,()=>void][]=[[-9,0,0,()=>first(c,t)],[tA2,300,400,()=>dadiHome(c,t,false)],[tA3,-120,250,()=>wander(c,t)],[tB1,0,100,()=>dadiHome(c,t,true)],[F.open,0,440,()=>secret(c,t)],[tB2,0,-40,()=>test(c,t)],[tB4,-100,150,()=>same(c,t)],[tC1,-300,200,()=>arjun(c,t)],[tD1,0,200,()=>ruko(c,t)],[tD2,120,0,()=>told(c,t)],[tE,0,300,()=>second(c,t)]];
    S.forEach(([a,x,y,f],i)=>{const n=S[i+1];if(t<a||(n&&t>n[0]+.55))return;i?open(c,t,a,x,y,f):f();});
  }}/>);
  const caps=captions(view,CAP,cue,END);
  yield* all(time(END,END,linear),caps());
});
