import {makeScene2D,Rect} from '@motion-canvas/2d';
import {all,createRef,createSignal,linear,easeInOutCubic} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,cl,eo,back,lerp,at,slab,slam,drop,captions,Cap} from '../kit';
const cue=C as any,EV:number[]=cue.EV,OFF:Record<string,number>=cue.OFF,B:number[][]=cue.B,K:number[]=cue.TICK,END=cue.end;
const q=(id:string,f:number)=>cue[id][0]+(cue[id][1]-cue[id][0])*f;
type Cx=CanvasRenderingContext2D;
const io=(x:number)=>easeInOutCubic(cl(x));
const PUZ='{([])[())}',FIXED='{([])[()]}',ASK='([]{([])})';
const KIND=(g:string)=>'()'.includes(g)?0:'[]'.includes(g)?1:2;
const INK=[COL.blue,COL.coral,COL.ink];           // round, square, curly
const CAP:Cap[]=[
 ['a1',0,'*10* BRACKET'],['a1',.42,'EK *GALAT* BAND HUA HAI'],
 ['a2',0,'*3 SECOND* HAIN'],['a2',.62,'*DHOONDHO!*'],
 ['a3',0,'NAHI MILA?'],['a3',.33,'*CHUDIYON WALI* TRICK DEKHO'],
 ['b1',0,'BRACKET *KHULA?*'],['b1',.42,'USI RANG KI *CHUDI PEHNO*'],
 ['b2',0,'EK AUR KHULA, EK AUR CHUDI'],['b2',.68,'PHIR EK AUR'],
 ['b3',0,'AB *BAND* HUA?'],['b3',.38,'*SABSE UPAR* WALI UTAARO'],
 ['b4',0,'RANG WAHI HAI?'],['b4',.45,'TOH YE JODI *SAHI*'],
 ['c1',0,'*NEECHE WALI* PEHLE UTAARO?'],['c1',.68,'*NAHI UTREGI!*'],
 ['c2',0,'CHALO AAGE'],['c2',.32,'*UTAARO*'],['c2',.5,'PEHNO'],['c2',.68,'PEHNO'],['c2',.86,'*UTAARO*'],
 ['d1',0,'*RUKO!*'],['d1',.18,'*NEELA* BAND HO RAHA HAI'],['d1',.6,'PAR UPAR CHUDI *LAAL* HAI'],
 ['d2',0,'*PAKDA GAYA!*'],['d2',.52,'YAHI *GALAT* HAI'],
 ['d3',0,'ISE THEEK KARO'],['d3',.32,'AUR AAKHIR MEIN *HAATH KHAALI*'],['d3',.76,'MATLAB, *SAB SAHI!*'],
 ['e1',0,'ISE KEHTE HAIN *STACK*'],['e1',.4,'JO *AAKHIR* MEIN AAYA'],['e1',.7,'WO *SABSE PEHLE* JAAYEGA'],
 ['e2',0,'*CTRL+Z* DABAATE HO NA?'],['e2',.4,'WAHAN BHI, *AAKHRI* BADLAAV'],['e2',.72,'*SABSE PEHLE* HATTA HAI'],
 ['g1',0,'TOH BATAO...'],['g1',.38,'YE 10 BRACKET *SAHI* HAIN'],
 ['g2',0,'HAATH PE *EK SAATH*'],['g2',.3,'ZYADA SE ZYADA'],['g2',.62,'*KITNI CHUDIYAN?*'],
];
const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string)=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign='center';c.fillStyle=fill;c.fillText(s,x,y+size*.11);};
const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number)=>{c.beginPath();c.roundRect(x,y,w,h,r);};
const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;c.fillStyle=bg;c.fillRect(-w/2,-size*.66,w,size*1.32);text(c,s,0,0,size,ink);c.restore();};
// bracket drawn as strokes, centred, so every kind has the same weight. h = height
function glyph(c:Cx,g:string,x:number,y:number,h:number,col:string){
  c.save();c.translate(x,y);if(')]}'.includes(g))c.scale(-1,1);
  const a=h/2,w=h*.2;c.strokeStyle=col;c.lineWidth=h*.15;c.lineCap='round';c.lineJoin='round';c.beginPath();
  if(KIND(g)===0){c.moveTo(w*.75,-a);c.quadraticCurveTo(-w*1.5,0,w*.75,a);}
  else if(KIND(g)===1){c.moveTo(w,-a);c.lineTo(-w*.6,-a);c.lineTo(-w*.6,a);c.lineTo(w,a);}
  else{c.moveTo(w*1.1,-a);c.quadraticCurveTo(0,-a,0,-a*.6);c.lineTo(0,-a*.3);c.quadraticCurveTo(0,0,-w*1.1,0);c.quadraticCurveTo(0,0,0,a*.3);c.lineTo(0,a*.6);c.quadraticCurveTo(0,a,w*1.1,a);}
  c.stroke();c.restore();
}
function tile(c:Cx,g:string,x:number,y:number,w:number,o:{rot?:number,z?:number,sx?:number,al?:number,ring?:string}={}){
  const h=w*1.3;c.save();c.translate(x,y);c.rotate(o.rot||0);c.scale((o.z??1)*(o.sx??1),o.z??1);c.globalAlpha*=o.al??1;
  if(o.ring){c.fillStyle=o.ring;rr(c,-w/2-w*.08,-h/2-w*.08,w*1.16,h+w*.16,w*.22);c.fill();}
  c.fillStyle=COL.cream;rr(c,-w/2,-h/2,w,h,w*.17);c.fill();
  c.fillStyle=INK[KIND(g)];rr(c,-w/2+w*.055,-h/2+w*.055,w*.89,h-w*.11,w*.13);c.fill();
  glyph(c,g,0,0,h*.56,COL.cream);c.restore();
}
const tick=(c:Cx,x:number,y:number,s:number,col=COL.yellow)=>{for(const [w,k] of [[.5,COL.ink],[.27,col]] as [number,string][]){c.strokeStyle=k;c.lineWidth=s*w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-s*.6,y);c.lineTo(x-s*.12,y+s*.48);c.lineTo(x+s*.7,y-s*.55);c.stroke();}};
const cross=(c:Cx,x:number,y:number,s:number)=>{for(const [w,k] of [[.52,COL.ink],[.3,COL.yellow]] as [number,string][]){c.strokeStyle=k;c.lineWidth=s*w;c.lineCap='round';c.beginPath();c.moveTo(x-s*.5,y-s*.5);c.lineTo(x+s*.5,y+s*.5);c.moveTo(x+s*.5,y-s*.5);c.lineTo(x-s*.5,y+s*.5);c.stroke();}};

// ---------- a raised hand; wrist at y=-100, fingertips near y=-530
function arm(c:Cx,skin:string){
  const part=(g:number)=>{
    c.beginPath();c.moveTo(-96-g,-140);c.lineTo(96+g,-140);c.lineTo(142+g,1000);c.lineTo(-142-g,1000);c.closePath();c.fill();
    rr(c,-122-g,-345-g,244+2*g,250+2*g,64+g);c.fill();
    for(const [x,top] of [[-93,-468],[-31,-522],[31,-532],[93,-490]]){rr(c,x-28-g,top-g,56+2*g,-250-top+2*g,28+g);c.fill();}
    c.save();c.translate(112,-190);c.rotate(.42);rr(c,-29-g,-165-g,58+2*g,190+2*g,29+g);c.fill();c.restore();
  };
  c.fillStyle=COL.ink;part(11);c.fillStyle=skin;part(0);
  c.strokeStyle=COL.ink;c.lineWidth=7;c.lineCap='round';
  for(const x of [-62,0,62]){c.beginPath();c.moveTo(x,-440);c.lineTo(x,-325);c.stroke();}
  c.beginPath();c.moveTo(-70,-215);c.quadraticCurveTo(0,-255,72,-205);c.moveTo(-74,-268);c.quadraticCurveTo(-10,-290,60,-268);c.stroke();
}
// ---------- one bangle: far half behind the arm, near half in front
function bangle(c:Cx,x:number,y:number,z:number,k:number,front:boolean,al=1){
  if(z<=0)return;c.save();c.globalAlpha=al;c.translate(x,y);c.scale(z,z);
  c.beginPath();c.rect(-240,front?0:-100,480,100);c.clip();
  c.beginPath();c.ellipse(0,0,204,62,0,0,7);c.ellipse(0,0,150,15,0,0,7);
  c.strokeStyle=k===2?COL.cream:COL.ink;c.lineWidth=16;c.stroke();c.fillStyle=INK[k];c.fill('evenodd');
  if(front)for(let i=1;i<10;i++){const u=Math.PI*i/10;c.fillStyle=COL.yellow;c.beginPath();c.arc(Math.cos(u)*177,Math.sin(u)*39,9,0,7);c.fill();}
  c.restore();
}
const tx=(i:number)=>(i-4.5)*97,TY=-672,rest=(h:number)=>375-h*132;
type Bg={x:number,y:number,z:number,k:number,g:string,h:number,on:boolean};
function fly(t:number,on:number,off:number,xo:number,xc:number,h:number,D=.5):[number,number,number]|null{
  if(t<on||t>off+D)return null;
  if(t<off){const u=(t-on)/D;if(u<.38){const p=eo(u/.38);return [lerp(xo,0,p),lerp(TY,-600,p),lerp(.25,1,p)];}
    const p=cl((u-.38)/.62),b=p<.75?Math.pow(p/.75,2):1-Math.sin((p-.75)/.25*Math.PI)*.045;return [0,lerp(-600,rest(h),b),1];}
  const u=(t-off)/D;if(u<.6){const p=io(u/.6);return [0,lerp(rest(h),-600,p),1];}
  const p=eo((u-.6)/.4);return [lerp(0,xc,p),lerp(-600,TY,p),lerp(1,.25,p)];
}
export default makeScene2D(function*(view){
  const time=createSignal(0);
  view.fill(COL.ink);
  const tA=cue.a3[0]-.2,tB=cue.b1[0]-.15,tE=cue.e1[0]-.2,tZ=cue.e2[0]-.2,tG=cue.g1[0]-.2;
  const hookPos=(i:number)=>[(i%5-2)*188,i<5?-265:0];

  view.add(<Draw fn={c=>{
    const t=time();
    if(t<tE+.3){
      const p=io((t-tA)/.5);
      // dark editor, then a cream page wipes up
      if(p<1){
        c.fillStyle=COL.deep;rr(c,-520,-425,1040,590,34);c.fill();
        [COL.coral,COL.yellow,COL.cream].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.arc(-478+i*38,-396,11,0,7);c.fill();});
        // countdown
        const run=t-K[0],n=Math.min(2,Math.floor(run)),cy=325;
        if(run<0){const z=t>cue.a2[0]?back((t-cue.a2[0])/.3):0;if(z)chip(c,'3 SECOND',0,cy,150,COL.yellow,COL.ink,z,-.03);
          else{c.strokeStyle=COL.yellow;c.lineWidth=14;c.beginPath();c.arc(-40,cy-20,74+Math.sin(t*7)*5,0,7);c.moveTo(14,cy+36);c.lineTo(84,cy+106);c.stroke();}}
        else if(t<tA+.2){const f=run%1;c.lineWidth=30;c.strokeStyle=COL.deep;c.beginPath();c.arc(0,cy,122,0,7);c.stroke();
          c.strokeStyle=n===2?COL.coral:COL.yellow;c.beginPath();c.arc(0,cy,122,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-cl(run/3)));c.stroke();
          text(c,''+(3-n),0,cy,150*(1+.5*Math.pow(1-cl(f/.25),2)),n===2?COL.coral:COL.cream);}
      }
      if(p>0){c.fillStyle=COL.cream;c.fillRect(-540,960-1920*p,1080,1920);
        c.fillStyle=COL.yellow;c.globalAlpha=.35*p;for(let i=0;i<13;i++)for(let j=0;j<20;j++){c.beginPath();c.arc(-520+i*88+(j%2)*44,-900+j*96,9,0,7);c.fill();}c.globalAlpha=1;}
      // colour key: which bangle belongs to which bracket
      if(t>q('a3',.33)&&t<tB+.4){const out=io((t-tB)/.3);['()','[]','{}'].forEach((g,i)=>{const z=back((t-q('a3',.36)-i*.16)/.3);if(z<=0)return;
        c.save();c.translate((i-1)*325,-90+Math.sin(t*5+i)*12+out*1400);c.scale(z,z);c.rotate(Math.sin(t*3+i)*.05);
        c.strokeStyle=i===2?COL.yellow:COL.ink;c.lineWidth=54;c.beginPath();c.arc(0,0,125,0,7);c.stroke();c.strokeStyle=INK[i];c.lineWidth=40;c.beginPath();c.arc(0,0,125,0,7);c.stroke();
        for(let k=0;k<16;k++){c.fillStyle=COL.yellow;c.beginPath();c.arc(Math.cos(k*Math.PI/8+t)*125,Math.sin(k*Math.PI/8+t)*125,7,0,7);c.fill();}
        glyph(c,g[0],-34,0,104,INK[i]);glyph(c,g[1],34,0,104,INK[i]);c.restore();});}
      // ===== arm and bangles
      const up=eo((t-tB)/.45);
      if(up>0){
        const all_:Bg[]=[];const bad=t>q('d1',.7)&&t<cue.FIX;
        for(const [o,cl_,h] of B){const f=fly(t,EV[o],OFF[cl_],tx(o),tx(cl_),h);if(!f)continue;
          let [x,y,z]=f;const on=t>EV[o]+.48&&t<OFF[cl_];
          const g=PUZ[o];
          // the lower one tries to leave first and is blocked
          if(t>cue.c1[0]&&t<cue.c1[1]){const u=[.2,.4,.6].map(v=>cl((t-q('c1',v))/.3)).reduce((a,v)=>a+Math.sin(v*Math.PI),0);if(h===0)y-=u*66;if(h===1)y-=Math.max(0,u-.8)*40;}
          if(bad&&o===5)x+=Math.sin(t*42)*7*(1-cl((t-cue.d2[0])/.5));
          all_.push({x,y,z,k:KIND(g),g,h,on});}
        const wave=t>q('d3',.8)?Math.sin((t-q('d3',.8))*11)*.05:0;
        c.save();c.translate(0,(1-up)*1500);
        all_.sort((a,b)=>a.h-b.h);
        for(const b of all_)bangle(c,b.x,b.y,b.z,b.k,false);
        c.save();c.translate(0,900);c.rotate(wave);c.translate(0,-900);arm(c,COL.yellow);c.restore();
        for(const b of all_)bangle(c,b.x,b.y,b.z,b.k,true);
        const on=all_.filter(b=>b.on),top=on[on.length-1];
        for(const b of on)tile(c,b.g,335,b.y+22,78);
        // compare: the closing bracket comes down next to the top bangle
        const cmp=(i:number,t0:number,t1:number,g:string)=>{if(t<t0||t>t1||!top)return false;const p=io((t-t0)/.35);
          tile(c,g,lerp(tx(i),-372,p),lerp(TY,top.y+15,p),lerp(88,124,p),{ring:COL.yellow});return p>=1;};
        const c3=cmp(3,EV[3]+.15,OFF['3'],PUZ[3]),c8=cmp(8,EV[8]+.1,OFF['8'],t<cue.FIX+.12?PUZ[8]:FIXED[8]);
        if(c8&&t>q('d1',.7)&&t<cue.FIX){const z=back((t-q('d1',.7))/.25);cross(c,-258,top.y+15,78*z);}
        if(c8&&t>=cue.FIX)tick(c,-258,top.y+15,62*back((t-cue.FIX-.1)/.2));
        if(top&&!c3&&!c8&&t>cue.b3[0]-.2&&t<cue.c2[0]+.1&&t>EV[2]+.5&&!(t>EV[3]&&t<OFF['3'])){chip(c,'UPAR',-370,top.y+12,72,COL.ink,COL.yellow);c.fillStyle=COL.ink;c.beginPath();c.moveTo(-285,top.y-22);c.lineTo(-238,top.y+12);c.lineTo(-285,top.y+46);c.fill();}
        c.restore();
      }
      // ===== the ten brackets
      const s=t<cue.FIX+.12?PUZ:FIXED;let act=-1;EV.forEach((x,i)=>{if(t>=x)act=i;});
      for(let i=0;i<10;i++){
        const [hx,hy]=hookPos(i),pp=io((t-tA-i*.02)/.5);
        const hop=t<K[0]?Math.max(0,Math.sin(t*6-i*.55))*16*(1-pp):Math.sin(t*8+i)*3*(1-pp);
        const w=lerp(168,86,pp);let z=1,rot=(1-pp)*Math.sin(t*4+i*1.7)*.025,sx=1,ring:string|undefined,al=1,up2=0;
        const pair=B.find(b=>b[0]===i||b[1]===i)!,done=t>OFF[pair[1]]+.5;
        if(t>tB){if(i===act&&!done&&t<cue.e1[0]){z=1+.03*back((t-EV[i])/.2);up2=22*back((t-EV[i])/.2);ring=COL.yellow;}else if(i>act)al=1;if(done)al=.45;}
        if(i===8){if(t>cue.d2[0]&&t<cue.FIX){ring=COL.coral;rot=Math.sin(t*34)*.09;z=1.08;}
          const f=(t-cue.FIX)/.24;if(f>0&&f<1)sx=Math.abs(1-2*f)+.02;}
        if((i===3||i===2)&&t>q('b4',.55)&&t<cue.c1[0])al=1;
        tile(c,s[i],lerp(hx,tx(i),pp),lerp(hy-hop,TY,pp)-up2,w,{z,rot,sx,al,ring});
        if(done&&t<tE+.3){const d=OFF[pair[1]]+.5;const late=i===2||i===3?q('b4',.6):d;if(t>late)tick(c,tx(i),TY+58,34*back((t-late)/.25));}
      }
    }
    if(t>=tE&&t<tZ+.3){ // ================= STACK: three on, last one first off
      const p=eo((t-tE)/.3);c.save();c.translate(0,(1-p)*1920);
      c.fillStyle=COL.yellow;c.fillRect(-540,-960,1080,1920);
      c.save();c.translate(0,140);const s0=q('e1',.12),off=[tZ+9,q('e1',.95)+.25,q('e1',.72)],bs:any[]=[];
      for(let h=0;h<3;h++){const f=fly(t,s0+h*.24,off[h],0,(h-1)*200,h);if(f)bs.push([f,h]);}
      const cy=(y:number)=>y-150;
      for(const [f,h] of bs)bangle(c,f[0],cy(f[1]),f[2],[2,0,1][h],false);
      c.save();c.translate(0,-0);arm(c,COL.cream);c.restore();
      for(const [f,h] of bs)bangle(c,f[0],cy(f[1]),f[2],[2,0,1][h],true);
      const e=q('e1',.42);if(t>e&&t<off[2]+.12)chip(c,'AAKHIR MEIN',-352,cy(rest(2))+10,50,COL.ink,COL.yellow,back((t-e)/.25),-.04);
      if(t>off[2])chip(c,'SABSE PEHLE',335,-30,54,COL.coral,COL.cream,back((t-off[2]-.1)/.25),.05);
      c.restore();c.restore();
    }
    if(t>=tZ&&t<tG+.3){ // ================= Ctrl+Z takes the last word back
      const p=eo((t-tZ)/.3);c.save();c.translate(0,(1-p)*1920);
      c.fillStyle=COL.blue;c.fillRect(-540,-960,1080,1920);
      c.fillStyle=COL.cream;rr(c,-470,-700,940,640,40);c.fill();c.fillStyle=COL.ink;rr(c,-470,-700,940,96,[40,40,0,0]);c.fill();
      [COL.coral,COL.yellow,COL.cream].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.arc(-420+i*48,-652,14,0,7);c.fill();});
      const pr=[q('e2',.12),q('e2',.62),q('e2',.82)],W=['KAL','PAKKA','AAUNGA','SHAYAD'];
      const type=(i:number)=>tZ+.15+i*.45;
      W.forEach((w,i)=>{const gone=i===3?pr[1]:i===2?pr[2]:1e9,x=i%2?215:-215,y=i<2?-470:-230;if(t<type(i))return;
        const u=cl((t-gone)/.3);if(u>=1)return;c.save();c.globalAlpha=1-u;c.translate(x+u*40,y-u*150);c.rotate(u*.2);
        chip(c,w,0,0,118,i===3?COL.coral:i===2?COL.yellow:COL.ink,i===2?COL.ink:COL.cream,back((t-type(i))/.2));c.restore();
        c.font='118px Anton';chip(c,''+(i+1),x-c.measureText(w).width/2-30,y-98,46,COL.blue,COL.cream,1-u);});
      const dn=Math.max(...pr.map(x=>Math.sin(cl((t-x+.06)/.28)*Math.PI)));
      for(const [s,x,w] of [['CTRL',-170,400],['Z',235,250]] as [string,number,number][]){
        c.fillStyle=COL.ink;rr(c,x-w/2,70,w,270,38);c.fill();c.fillStyle=COL.yellow;rr(c,x-w/2,40+dn*26,w,250,38);c.fill();text(c,s,x,165+dn*26,150,COL.ink);}
      c.restore();
    }
    if(t>=tG){ // ================= question
      const p=eo((t-tG)/.3);c.save();c.translate(0,(1-p)*1920);
      c.fillStyle=COL.coral;c.fillRect(-540,-960,1080,1920);
      c.save();c.translate(0,180);arm(c,COL.yellow);c.restore();
      c.fillStyle=COL.cream;rr(c,-505,-735,1010,170,26);c.fill();
      const sw=((t-q('g1',.45))*7)%14;
      for(let i=0;i<10;i++){const d=Math.max(0,1-Math.abs(sw-i)/1.4);tile(c,ASK[i],tx(i),-650-(t>q('g1',.45)?d*20:0),86,{z:back((t-tG-.15-i*.04)/.25)});}
      const z=back((t-q('g2',.1))/.3);if(z>0){c.save();c.translate(0,85);c.scale(1+Math.sin(t*6)*.05,1+Math.sin(t*6)*.05);
        c.strokeStyle=COL.ink;c.lineWidth=16;c.setLineDash([34,22]);c.lineDashOffset=-t*90;c.globalAlpha=cl(z);c.beginPath();c.ellipse(0,0,215,78,0,0,7);c.stroke();c.restore();text(c,'?',0,85,150*z,COL.ink);}
      c.restore();
    }
  }}/>);

  const h1=createRef<Rect>(),h2=createRef<Rect>(),pk=createRef<Rect>(),ok=createRef<Rect>(),st=createRef<Rect>(),g1=createRef<Rect>(),g2=createRef<Rect>(),g3=createRef<Rect>();
  view.add(slab('10 BRACKET',-668,130,COL.yellow,COL.ink,-2,h1));
  view.add(slab('1 GALAT BAND HUA',-498,116,COL.coral,COL.cream,1.5,h2));
  view.add(slab('PAKDA GAYA!',-420,190,COL.coral,COL.cream,-4,pk));
  view.add(slab('SAB SAHI!',160,200,COL.blue,COL.cream,-4,ok));
  view.add(slab('STACK',-620,270,COL.ink,COL.yellow,-3,st));
  view.add(slab('SAB SAHI HAIN',-470,96,COL.ink,COL.cream,-2,g1));
  view.add(slab('KITNI CHUDIYAN?',295,128,COL.cream,COL.ink,-2,g2));
  view.add(slab('COMMENT KARO',455,84,COL.yellow,COL.ink,2,g3));
  const caps=captions(view,CAP,cue,END);
  h1().opacity(1);h2().opacity(1);h1().scale(1.04);h2().scale(1.04);
  yield* all(
    time(END,END,linear),caps(),
    all(h1().scale(1,.2),h2().scale(1,.25)),
    at(q('a1',.45),function*(){yield* h2().scale(1.1,.1);yield* h2().scale(1,.15);}),
    at(tA,function*(){yield* all(drop(h1),drop(h2));}),
    at(cue.d2[0],function*(){yield* slam(pk);}),
    at(cue.FIX-.15,function*(){yield* drop(pk,.12);}),
    at(q('d3',.86),function*(){yield* slam(ok);}),
    at(tE,function*(){yield* drop(ok,.12);}),
    at(q('e1',.3),function*(){yield* slam(st);}),
    at(tZ,function*(){yield* drop(st,.12);}),
    at(q('g1',.45),function*(){yield* slam(g1);}),
    at(q('g2',.6),function*(){yield* slam(g2);}),
    at(cue.g2[1]+.32,function*(){yield* slam(g3);yield* g3().scale(1.08,.2).to(1,.2).to(1.08,.2).to(1,.2);}),
  );
});
