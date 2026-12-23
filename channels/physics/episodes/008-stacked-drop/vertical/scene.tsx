import {makeScene2D} from '@motion-canvas/2d';
import {createSignal,linear} from '@motion-canvas/core';
import {COL,Draw,cl,eo,back,lerp,rnd} from '../kit';
import cue from './cues.json';
const C=cue as any,END=C.end,TAU=Math.PI*2,V=C.V as Record<string,number>,M=C.M as [string,number,number,number,number][],SZ=C.SIZE as number[],FL=C.FLOOR as number,PK=C.PK as Record<string,number>;
type Ctx=CanvasRenderingContext2D;
const COLS=['#4C8DFF','#FF7FC4','#49D67A',COL.coral,COL.yellow],BX=-190;             // blue, pink, green, coral, yellow
const io=(x:number)=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
const mixc=(a:string,b:string,p:number)=>{const h=(s:string,i:number)=>parseInt(s.slice(1+2*i,3+2*i),16);return `rgb(${[0,1,2].map(i=>Math.round(lerp(h(a,i),h(b,i),cl(p)))).join(',')})`;};
const at=(n:string,s:number)=>{const P=C.S[n],f=Math.max(0,Math.min(P.length-1.001,s*C.FS)),k=Math.floor(f),q=f-k;return P[k].map((a:number,i:number)=>lerp(a,P[k+1][i],q)) as number[];};
const seg=(t:number)=>{let r=M[0];for(const m of M)if(t>=m[1])r=m;return r;};
const simT=(t:number)=>{const m=seg(t);return lerp(m[3],m[4],cl((t-m[1])/(m[2]-m[1])));};
const REST=C.REST as number[],START=at('five',0);
/** heights of the balls and which ball sits at which place */
function world(t:number){const m=seg(t),flip=m[0]==='flip',order=flip?[4,3,2,1,0]:[0,1,2,3,4];let y=at(m[0],simT(t));
  if(t>=V.ASK+.8&&t<22.5){const k=io((t-V.LIFT)/.7);y=REST.map((r,i)=>lerp(r,START[i],k));}
  // at the hits: gaps drawn bigger, each closes as its hit comes
  if(t>11.9&&t<14.65){let o=0;const g=io((t-11.9)/.35);y=y.map((v,i)=>{const h=V.L0+i*V.DL;o+=.05*g*(t<h?(i===0?1:1-Math.pow(cl((t-h+V.DL)/V.DL),2)):0)*(i===0?Math.pow(cl((V.L0-t)/.4),1):1);return v+o;});}
  return {y,order,n:y.length,name:m[0]};}
const YC=(n:string,t:number)=>{const y=world(t).y;return y[y.length-1];};
// ---------- camera: height in the middle of the picture, pixels per metre
function cam(t:number){const h=YC('',t);
  const near={c:470/440,z:440},far=(z:number,o:number)=>({c:h+o/z,z});const mx=(a:any,b:any,k:number)=>{const z=Math.exp(lerp(Math.log(a.z),Math.log(b.z),k));return {c:lerp(a.c,b.c,k),z};};
  const follow=(k:number,z:number)=>{const f=far(z,40),r=mx(near,f,k);return {z:r.z,c:Math.max(lerp(near.c,h+.36,k),470/r.z)};};
  if(t<V.HIT)return near;
  if(t<V.REW)return follow(eo((t-V.HIT)/.4),105);
  if(t<V.ONE)return mx(follow(1,105),near,io((t-V.REW)/.5));
  if(t<V.TWO)return near;
  if(t<V.THREE)return mx(near,{c:2.15,z:225},io((t-V.TWO-.35)/.4)*(1-io((t-V.THREE+.14)/.14)));
  if(t<V.FLIP){const k=io((t-V.THREE-.4)/.5)*(1-io((t-V.FLIP+.25)/.25));const f={c:Math.max(3.1,Math.min(h,8.9)-1.6),z:152};return mx(near,f,k);}
  if(t<V.SLOW)return near;
  const close={c:.66,z:640};
  if(t<V.APART)return mx(near,close,io((t-11.55)/.5));
  if(t<V.REAL+.45)return ((k)=>{const z=Math.exp(lerp(Math.log(640),Math.log(112),k));return {z,c:Math.max(.66*640/z*lerp(1,1,k),lerp(.66,h+.36,k))};})(io((t-V.APART-.15)/1.0));
  if(t<V.ASK)return {c:h+.36,z:lerp(112,135,io((t-17.2)/1.4))};
  const top=at('five',3.96)[4]+.36,u=t-V.ASK,a={c:top,z:135},b={c:(C.CAT-.5)*FL+1.1,z:135},d={c:(C.CAT-.5)*FL-.3,z:135};   // down the dark house, slowly past the cat
  if(u<1.3)return mx(a,b,io((u-.35)/.95));if(u<2.05)return mx(b,d,(u-1.3)/.75);return mx(d,near,io((u-2.05)/.7));
}
const text=(c:Ctx,s:string,x:number,y:number,size:number,fill:string,al:CanvasTextAlign='center')=>{if(size<1)return;c.font=`${size}px Anton`;c.textAlign=al;c.textBaseline='alphabetic';c.fillStyle=fill;c.fillText(s,x,y+size*.36);};
const slab=(c:Ctx,s:string,y:number,size:number,bg:string,ink:string,t:number,a:number,b:number,rot=-.02)=>{if(t<a||t>b)return;const z=(a<=0?1:Math.min(1.04,back((t-a)/.2)))*(1-cl((t-b+.1)/.1));if(z<=0)return;
  c.save();c.translate(0,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+48;c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
function ball(c:Ctx,x:number,y:number,r:number,col:string,hot=0){if(hot>0){const g=c.createRadialGradient(x,y,r*.5,x,y,r*2.4);g.addColorStop(0,`rgba(255,255,255,${.9*hot})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r*2.4,0,TAU);c.fill();}
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.lineWidth=Math.max(3,Math.min(7,r*.12));c.strokeStyle=COL.ink;c.stroke();
  c.save();c.clip();c.fillStyle='rgba(11,15,46,.18)';c.beginPath();c.arc(x-r*.25,y-r*.25,r*1.12,0,TAU);c.rect(x+r*2,y-r*2,-r*4,r*4);c.fill('evenodd');c.restore();
  c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.ellipse(x-r*.36,y-r*.42,r*.26,r*.17,-.7,0,TAU);c.fill();if(hot>0){c.globalAlpha=hot*.55;c.fillStyle='#FFFFFF';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.globalAlpha=1;}}
export default makeScene2D(function*(view){
  const T=createSignal(0);view.fill(COL.ink);
  const draw=(c:Ctx,t:number)=>{
    const v=cam(t),Z=v.z,MID=90,Y=(h:number)=>MID-(h-v.c)*Z,X=(m:number)=>BX+m*Z,I=COL.ink,CR=COL.cream,YE=COL.yellow,OR=COL.coral;
    const w=world(t),night=io((t-V.ASK-.05)/.5)*(1-io((t-21.6)/.5));
    // sky: warm at the ground, dark blue at the roof
    const a=cl(v.c/48),g=c.createLinearGradient(0,-960,0,960);g.addColorStop(0,mixc('#5B2E9E','#0B0F2E',a+night));g.addColorStop(1,mixc('#FF8F5C','#3A2A8C',a*1.25+night));c.fillStyle=g;c.fillRect(-600,-1020,1200,2040);
    for(let i=0;i<60;i++){const y=(((rnd(i,2)*2100+v.c*14)%2100)+2100)%2100-1050;c.globalAlpha=cl(a*1.6-.35+night)*(.4+.6*Math.abs(Math.sin(t*2+i)));c.fillStyle='#FFFFFF';c.beginPath();c.arc(rnd(i)*1080-540,y,2+rnd(i,3)*3,0,TAU);c.fill();}c.globalAlpha=1;
    {const my=Y(48.6);if(my>-1200&&my<1200){c.fillStyle='#FFF3DC';c.beginPath();c.arc(BX-40,my+40,150,0,TAU);c.fill();c.fillStyle='rgba(214,190,150,.55)';for(const [x,y,r] of [[-60,20,26],[30,-40,18],[40,60,34]]){c.beginPath();c.arc(BX-40+x,my+40+y,r,0,TAU);c.fill();}}}
    // clouds near the ground and half way
    for(let i=0;i<9;i++){const h=2.5+i*5.2,x=(rnd(i,5)-.75)*620+Math.sin(t/END*TAU)*45,y=Y(h),s=Math.min(1.25,Z/110)*(.7+rnd(i,6)*.5);if(y<-1100||y>1100)continue;c.fillStyle='rgba(255,255,255,.20)';c.beginPath();for(const [dx,dy,r] of [[-70,0,36],[-20,-20,50],[40,-12,42],[84,4,30]]){c.moveTo(x+dx*s+r*s,y+dy*s);c.arc(x+dx*s,y+dy*s,r*s,0,TAU);}c.fill();}
    // ---------- the house
    const HX=1.3,x0=X(HX);if(x0<560){const NF=15;c.fillStyle='#2B1F6E';c.fillRect(x0,Y(NF*FL),1300,NF*FL*Z);c.fillStyle='#3B2C8C';c.fillRect(x0,Y(NF*FL),Z*.12,NF*FL*Z);
      for(let f=1;f<=NF;f++){const yb=Y((f-1)*FL),yt=Y(f*FL);if(yt>1000||yb<-1000)continue;c.fillStyle='#4A3AA6';c.fillRect(x0-Z*.1,yt-Z*.05,1400,Z*.14);
        c.globalAlpha=1-night;text(c,''+f,x0+Z*.78,(yb+yt)/2,Z*1.12,CR);c.globalAlpha=1;
        for(let k=0;k<2;k++){const wx=x0+Z*(1.52+k*1.75),wy=yt+Z*.62,ww=Z*1.35,wh=Z*1.65,cat=f===C.CAT&&k===0,lit=cat||rnd(f*3+k,4)>.42,ty=cat?-1:Math.floor(rnd(f*7+k,8)*5);
          c.fillStyle=I;c.fillRect(wx-Z*.07,wy-Z*.07,ww+Z*.14,wh+Z*.14);c.fillStyle=lit?'#FFC95C':'#1A1450';c.fillRect(wx,wy,ww,wh);
          c.save();c.beginPath();c.rect(wx,wy,ww,wh);c.clip();c.translate(wx+ww/2,wy+wh);c.scale(Z,Z);
          if(cat){const b=YC('',t),d=Math.max(-1,Math.min(1,(b-(f-.55)*FL)/2.2));c.fillStyle='#14102E';c.beginPath();c.ellipse(0,-.3,.33,.42,0,0,TAU);c.fill();c.save();c.translate(-.06,-.86);c.rotate(d*-.12);c.beginPath();c.arc(0,0,.27,0,TAU);c.fill();c.beginPath();c.moveTo(-.26,-.05);c.lineTo(-.25,-.44);c.lineTo(-.03,-.24);c.moveTo(.26,-.05);c.lineTo(.25,-.44);c.lineTo(.03,-.24);c.fill();
            for(const e of[-.11,.11]){c.fillStyle='#7CFF6B';c.beginPath();c.ellipse(e,-.01,.075,.09,0,0,TAU);c.fill();c.fillStyle='#14102E';c.beginPath();c.ellipse(e-.02,-.01-d*.045,.026,.05,0,0,TAU);c.fill();}
            c.strokeStyle='#FFC95C';c.lineWidth=.018;for(const s of[-1,1])for(const q of[-.03,.04]){c.beginPath();c.moveTo(s*.1,.11);c.lineTo(s*.34,.1+q*1.6);c.stroke();}c.restore();
            c.strokeStyle='#14102E';c.lineWidth=.1;c.lineCap='round';c.beginPath();c.moveTo(.26,-.12);c.quadraticCurveTo(.58,-.2,.5,-.55+Math.sin(t*5)*.08);c.stroke();}
          else if(ty===0){c.fillStyle=lit?'#7A3B12':'#0F0B38';c.fillRect(-.2,-.34,.4,.34);c.fillStyle=lit?'#2F9E57':'#0F0B38';for(const q of[-.7,-.25,.25,.7]){c.save();c.translate(0,-.32);c.rotate(q);c.beginPath();c.ellipse(0,-.36,.09,.38,0,0,TAU);c.fill();c.restore();}}
          else if(ty===1){c.fillStyle=lit?'#E0662E':'#120E40';c.fillRect(-.7,-1.7,.42,1.75);c.fillRect(.28,-1.7,.42,1.75);}
          else if(ty===2){c.strokeStyle=lit?'#7A3B12':'#0F0B38';c.lineWidth=.05;c.beginPath();c.moveTo(0,-1.7);c.lineTo(0,-1.2);c.stroke();c.fillStyle=lit?OR:'#0F0B38';c.beginPath();c.moveTo(-.3,-.95);c.lineTo(.3,-.95);c.lineTo(.12,-1.25);c.lineTo(-.12,-1.25);c.fill();}
          c.restore();c.fillStyle=I;c.fillRect(wx+ww/2-Z*.025,wy,Z*.05,cat?Z*.18:wh);c.fillRect(wx,wy+Z*.18,ww,Z*.05);
          if(night>0){c.fillStyle='#17114A';c.fillRect(wx-Z*.02,wy-Z*.02,ww+Z*.04,(wh+Z*.04)*night);c.strokeStyle='#2B2270';c.lineWidth=Math.max(1,Z*.03);for(let q=1;q<8;q++){const yy=wy+wh*q/8;if(yy<wy+wh*night){c.beginPath();c.moveTo(wx,yy);c.lineTo(wx+ww,yy);c.stroke();}}}}}
      if(night>0){c.globalAlpha=night*.55;c.fillStyle='#0B0F2E';c.fillRect(x0-Z*.1,Y(NF*FL)-Z*.05,1500,NF*FL*Z+Z*.05);c.globalAlpha=1;}
      // the cat opens its eyes in the dark
      {const e=eo((t-V.ASK-1.35)/.12)*(1-cl((t-V.ASK-2.3)/.1)),bl=Math.abs(t-V.ASK-1.85)<.06?.12:1;if(e>0&&t<V.LIFT){const ex=x0+Z*(1.52+.675-.06),ey=Y((C.CAT-1)*FL)-Z*(3-.62-1.65+.86);for(const q of[-.13,.13]){c.fillStyle='rgba(124,255,107,.25)';c.beginPath();c.ellipse(ex+q*Z,ey,Z*.2*e,Z*.2*e*bl,0,0,TAU);c.fill();c.fillStyle='#7CFF6B';c.beginPath();c.ellipse(ex+q*Z,ey,Z*.1,Z*.12*e*bl,0,0,TAU);c.fill();c.fillStyle='#14102E';c.beginPath();c.ellipse(ex+q*Z-Z*.02,ey,Z*.03,Z*.08*e*bl,0,0,TAU);c.fill();}}}
      // roof: edge and water tank
      const ry=Y(NF*FL);c.fillStyle='#4A3AA6';c.fillRect(x0-Z*.15,ry-Z*.35,1500,Z*.35);c.fillStyle=I;c.fillRect(x0+Z*1.1,ry-Z*.95,Z*.1,Z*.6);c.fillRect(x0+Z*2.1,ry-Z*.95,Z*.1,Z*.6);c.beginPath();c.roundRect(x0+Z*.9,ry-Z*2.1,Z*1.5,Z*1.2,Z*.2);c.fill();c.fillStyle='#5A6BC9';c.beginPath();c.roundRect(x0+Z*.96,ry-Z*2.04,Z*1.38,Z*1.08,Z*.16);c.fill();}
    // ---------- ground
    const gy=Y(0);if(gy<1000){c.fillStyle='#3A1D5C';c.fillRect(-600,gy,1200,1100);c.fillStyle='#FFD9A8';c.fillRect(-600,gy,1200,Math.max(5,Z*.03));}
    // ---------- lines of height
    const dash=(h:number,s:string,col:string,k:number,F=70)=>{if(k<=0)return;const y=Y(h);c.globalAlpha=cl(k);c.strokeStyle=col;c.lineWidth=8;c.lineCap='round';c.setLineDash([2,20]);c.beginPath();c.moveTo(-480,y);c.lineTo(lerp(-480,60,eo(k)),y);c.stroke();c.setLineDash([]);c.font=`${F}px Anton`;const m=c.measureText(s).width+36;c.save();c.translate(80+m/2,y);c.scale(back(k),back(k));c.fillStyle=col;c.fillRect(-m/2,-F*.6,m,F*1.2);text(c,s,0,0,F,I);c.restore();c.globalAlpha=1;};
    const pkT=(n:string,v0:number,i:number)=>v0+(.4515-.08)+Math.sqrt(2*PK[n]/9.81);
    if(t>=V.ONE&&t<V.TWO){const p=pkT('one',V.ONE,0);dash(START[0],'START',CR,cl((t-V.ONE)/.2),52);dash(REST[0]+PK.one,'81 CM',COLS[0],cl((t-p+.05)/.2));}
    if(t>=V.TWO&&t<V.THREE)dash(REST[1]+PK.two,'2.9 M',COLS[1],cl((t-pkT('two',V.TWO,1)+.22)/.2)*(1-cl((t-V.THREE+.16)/.06)));
    if(t>=V.THREE&&t<V.FLIP)dash(REST[2]+PK.three,'8.2 M',COLS[2],cl((t-pkT('three',V.THREE,2)+.05)/.2)*(1-cl((t-V.FLIP+.25)/.1)));
    // ---------- one metre
    {const k=t<V.HIT+.1?1-cl((t-V.HIT)/.1):cl((t-21.75)/.3);if(k>0){const a=Y(0)-6,b=Y(1),x=BX-165;c.globalAlpha=k;c.strokeStyle=CR;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(x,a);c.lineTo(x,b);c.moveTo(x-28,b);c.lineTo(x+28,b);c.moveTo(x-28,a);c.lineTo(x+28,a);c.stroke();text(c,'1 M',x-75,(a+b)/2,76,CR);c.globalAlpha=1;}}
    // ---------- balls
    const run=w.name,flying=(run==='five'&&(t<V.REW+.5||t>14.7&&t<V.ASK));
    if(t<V.ASK+.8||t>20.9){
      const N=w.n,tail=(i:number,d:number)=>{const tt=t-d,m=seg(tt);if(tt<0||m[0]!==run||(run==='five'&&(tt>=V.REW)!==(t>=V.REW)))return null;if(tt>=V.ASK+.8!==(t>=V.ASK+.8))return null;const y=world(tt).y;return y[i];};
      // tail of the top ball
      const topI=N-1,col=COLS[w.order[topI]],hy=w.y[topI],pts:number[]=[];for(let k=0;k<26;k++){const q=tail(topI,k*.012);if(q===null)break;pts.push(q);}
      const rTop=Math.max(SZ[w.order[topI]]*Z,run==='flip'?0:17);
      if(run!=='flip')for(let k=pts.length-1;k>0;k--){const y=Y(pts[k]);if(Math.abs(y)>1300&&Math.abs(Y(pts[k-1]))>1300)continue;c.globalAlpha=.6*(1-k/26);c.strokeStyle=col;c.lineCap='butt';c.lineWidth=rTop*1.7*(1-k/30);c.beginPath();c.moveTo(BX,y);c.lineTo(BX,Y(pts[k-1]));c.stroke();}c.globalAlpha=1;
      for(let i=0;i<N;i++){const o=w.order[i],r=Math.max(SZ[o]*Z,i===topI?rTop:0),y=Y(w.y[i]);if(y<-1100||y>1100)continue;let hot=0;if(t>12.3&&t<14.95){const h=V.L0+i*V.DL;hot=t>=h?Math.max(0,1-(t-h)/.35):0;}
        const sh=cl(1-(w.y[i]-REST[0])/2);if(i===0){c.globalAlpha=.35*sh;c.fillStyle=I;c.beginPath();c.ellipse(BX,gy+Z*.045,SZ[o]*Z*1.1,Z*.028,0,0,TAU);c.fill();c.globalAlpha=1;}
        ball(c,BX,y,r,COLS[o],hot);}
      // hit flashes in real time
      const flash=(u:number,h:number,R:number,col:string)=>{if(u<0||u>.4)return;const k=u/.4;c.globalAlpha=1-k;c.strokeStyle=col;c.lineCap='round';for(let j=0;j<12;j++){const n=j*TAU/12+.2,q=R*(.5+eo(k));c.lineWidth=13*(1-k)+1;c.beginPath();c.moveTo(BX+Math.cos(n)*q,Y(h)+Math.sin(n)*q*.8);c.lineTo(BX+Math.cos(n)*(q+R*.5),Y(h)+Math.sin(n)*(q+R*.5)*.8);c.stroke();}c.globalAlpha=1;};
      flash(t-V.HIT,.3,210,'#FFFFFF');for(const v0 of[V.ONE,V.TWO,V.THREE])if(run!=='flip'&&run!=='five')flash(t-v0-(.4515-.08),.05,130,'#FFFFFF');
      if(run==='flip')flash(t-V.GO-.4515,.05,90,'#C9B8FF');
      // time almost stopped: the speeds
      if(t>12.3&&t<15.75)for(let i=0;i<5;i++){const h=V.L0+i*V.DL,u=t-h;if(u<0)continue;const fade=i<4?1-cl((u-V.DL-.12)/.2)*.72:1,out=1-cl((t-15.2)/.15),z=Math.min(1.05,back(u/.18)),s=[92,100,110,122,150][i];
          const by=Y(at('five',C.HIT[4])[i]),ly=90+.66*640-SZ[0]*640-i*112+(i===4?-22:0),lx=BX+190,gone=i<4?1-cl((t-V.APART)/.15):1;
          c.globalAlpha=fade*out*gone;c.strokeStyle='#FFFFFF';c.lineWidth=5;c.lineCap='round';if(t<14.86){c.beginPath();c.moveTo(BX+SZ[i]*Z+12,by);c.lineTo(lerp(BX+SZ[i]*Z+12,lx-16,cl(u/.12)),lerp(by,ly,cl(u/.12)));c.stroke();}
          c.save();c.translate(lx,ly);c.scale(z,z);text(c,C.KMH[i]+'',0,0,s,i===4?YE:'#FFFFFF','left');const m=c.measureText(C.KMH[i]+'').width;text(c,'KM/H',m+16,s*.14,s*.5,i===4?YE:'#FFFFFF','left');c.restore();
          if(u<.4){const k=u/.4,yy=Y(at('five',C.HIT[4])[i])+SZ[i]*Z;c.globalAlpha=(1-k);c.strokeStyle='#FFFFFF';c.lineWidth=10*(1-k)+2;c.beginPath();c.ellipse(BX,yy,SZ[i]*Z*(1+2.2*eo(k)),SZ[i]*Z*(.25+.5*eo(k)),0,0,TAU);c.stroke();}c.globalAlpha=1;}
    }
    // ---------- words
    const T1=-640,T2=-455,W=(x:string,y:number,z:number,bg:string,ink:string,a:number,b:number,q=-.02)=>slab(c,x,y,z,bg,ink,t,a,b,q);
    W('1 METRE DROP',T1,158,YE,I,0,V.HIT+.35);
    W('WHERE DID',T1,150,YE,I,V.HIT+.4,V.REW+.1);W('IT GO?!',T2,150,OR,CR,V.HIT+.52,V.REW+.1,.012);
    W('ALONE',T1,150,COLS[0],I,V.ONE-.05,V.TWO-.02);
    W('2 BALLS',T1,150,COLS[1],I,V.TWO+.02,V.THREE-.02);
    W('3 BALLS',T1,150,COLS[2],I,V.THREE+.02,V.FLIP-.02);
    W('NOW FLIP IT',T1,150,OR,CR,V.FLIP+.02,9.75);W('FLIPPED: 1.1 M',T1,140,CR,I,9.8,V.SLOW-.02);W("THAT'S ALL",T2,140,OR,CR,10.25,V.SLOW-.02,.012);
    W('LOOK INSIDE',T1,150,YE,I,V.SLOW+.05,13.0);W('EACH HIT MAKES',T1,124,YE,I,13.05,15.65);W('THE NEXT ONE FASTER',T2,108,CR,I,13.2,15.65,.012);
    if(t>V.REAL+.1&&t<V.ASK){const h=Math.max(0,w.y[4]-REST[4]),done=t>18.5,hh=done?PK.five:Math.min(h,PK.five),z=Math.min(1.04,back((t-V.REAL-.1)/.2))*(1-cl((t-V.ASK+.1)/.1));c.save();c.translate(0,T1);c.rotate(-.02);c.scale(z,z);c.fillStyle=YE;c.fillRect(-270,-102,540,204);text(c,hh.toFixed(1)+' M',0,0,150,I);c.restore();}
    W('HIGHER THAN 15 FLOORS',T2,96,CR,I,18.0,V.ASK,.012);
    W('A CAT SAW IT FLY BY',T1,112,YE,I,V.ASK+.1,21.72);W('WHICH FLOOR?',T2,146,OR,CR,V.ASK+.55,21.72,.012);
    W('1 METRE DROP',T1,158,YE,I,21.8,99);
  };
  view.add(<Draw fn={c=>{const t=Math.min(T(),END-1e-4);c.save();let k=0;for(const [h,a] of [[V.HIT,16],[V.GO+.4515,7],[14.6,9]] as number[][])if(t>=h&&t<h+.35)k=a*Math.pow(1-(t-h)/.35,2);c.beginPath();c.rect(-540,-960,1080,1920);c.clip();c.translate(Math.sin(t*95)*k,Math.cos(t*78)*k);draw(c,t);c.restore();}}/>);
  yield* T(END,END,linear);
});
