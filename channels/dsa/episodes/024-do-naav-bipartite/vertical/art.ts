import {cl,rnd,eo} from '../kit';
import {easeInOutCubic} from '@motion-canvas/core';
export type Cx=CanvasRenderingContext2D;export type Pt=number[];
export const TAU=Math.PI*2,I='#0E2038',W='#FFFFFF',YE='#FFD21F',RED='#EA3A2E',BLUE='#2468E8',GREEN='#17A65B',CREAM='#FFF3DC',SAND='#F7D48C',WATER='#1FB9BE';
export const io=(x:number)=>easeInOutCubic(cl(x));
export const line=(c:Cx,p:Pt[],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.stroke();};
export const ol=(c:Cx,f:string|CanvasGradient,w=6)=>{if(w>0){c.lineWidth=w;c.strokeStyle=I;c.lineJoin='round';c.stroke();}c.fillStyle=f;c.fill();};
export const poly=(c:Cx,p:Pt[],f:string,w=6)=>{c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]));c.closePath();ol(c,f,w);};
export const ell=(c:Cx,x:number,y:number,rx:number,ry:number,f:string,w=6,rot=0)=>{if(rx<=.2||ry<=.2)return;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);ol(c,f,w);};
export const rr=(c:Cx,x:number,y:number,w:number,h:number,r:number,f:string,lw=6)=>{c.beginPath();c.roundRect(x,y,w,h,r);ol(c,f,lw);};
export const text=(c:Cx,s:string,x:number,y:number,size:number,fill:string)=>{c.font=`${size}px Anton`;c.textBaseline='middle';c.textAlign='center';c.fillStyle=fill;c.fillText(s,x,y+size*.05);};
export const chip=(c:Cx,s:string,x:number,y:number,size:number,bg:string,ink:string,z=1,rot=0)=>{if(z<=.01)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);c.font=`${size}px Anton`;const w=c.measureText(s).width+size*.6;const f=Math.min(1,(470-Math.abs(x))*2/(w*Math.max(1,z)));c.scale(f,f);c.fillStyle=bg;c.fillRect(-w/2,-size*.68,w,size*1.36);text(c,s,0,0,size,ink);c.restore();};
export const cross=(c:Cx,x:number,y:number,r:number,w=26)=>{if(r<=1)return;for(const [k,col] of [[w*1.8,I],[w,RED]] as [number,string][]){line(c,[[x-r,y-r],[x+r,y+r]],k,col);line(c,[[x+r,y-r],[x-r,y+r]],k,col);}};
export const tick=(c:Cx,x:number,y:number,s:number)=>{if(s<=.01)return;c.save();c.translate(x,y);c.scale(s,s);ell(c,0,0,30,30,GREEN,6);line(c,[[-13,1],[-3,12],[15,-11]],9,W);c.restore();};
// enemies: a red zigzag; u = how much of it is drawn
export function zig(c:Cx,a:Pt,b:Pt,col:string,w:number,t:number,u=1){if(u<=0)return;const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(4,Math.round(L/34)),dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L,p:Pt[]=[];
  for(let i=0;i<=n*u;i++){const k=i/n,z=i===0||i===n?0:(i%2?1:-1)*(12+2*Math.sin(t*9+i));p.push([a[0]+dx*L*k-dy*z,a[1]+dy*L*k+dx*z]);}line(c,p,w+9,I);line(c,p,w,col);}
export type Mood='ok'|'scared'|'evil'|'angry'|'happy'|'love';
function eyes(c:Cx,y:number,g:number,r:number,m:Mood,t:number,look=0){
  const blink=(t*.37+g*.13)%1>.965;
  for(const a of[-1,1]){const x=a*g;
    if(m==='happy'||blink){c.lineWidth=6;c.strokeStyle=I;c.lineCap='round';c.beginPath();c.arc(x,y+3,r*.75,Math.PI*1.1,-.1*Math.PI);c.stroke();continue;}
    if(m==='love'){c.fillStyle=RED;c.beginPath();c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.8,y-r*.4,x-r*.7,y-r*1.4,x,y-r*.4);c.bezierCurveTo(x+r*.7,y-r*1.4,x+r*1.8,y-r*.4,x,y+r);c.lineWidth=4;c.strokeStyle=I;c.stroke();c.fill();continue;}
    const k=m==='scared'?1.25:1;ell(c,x,y,r*k,r*k*1.08,W,5);ell(c,x+look*r*.42+(m==='scared'?Math.sin(t*40)*1.5:0),y+1,r*(m==='scared'?.32:.5),r*(m==='scared'?.32:.5),I,0);
    if(m==='evil'||m==='angry')line(c,[[x-a*r*1.05,y-r*.75],[x+a*r*1.2,y-r*1.75]],7,I);
    if(m==='scared')line(c,[[x-a*r*.8,y-r*2.1],[x+a*r*1.1,y-r*1.6]],5,I);}
}
function mouth(c:Cx,y:number,s:number,m:Mood,t:number,talk=false){
  if(m==='scared'||talk){const o=talk?.4+.6*Math.abs(Math.sin(t*15)):.6;c.beginPath();c.ellipse(0,y+s*.3,s*.62,s*.75*o+2,0,0,TAU);ol(c,'#7A1028',5);return;}
  if(m==='evil'){c.beginPath();c.moveTo(-s*1.3,y);c.quadraticCurveTo(0,y+s*.4,s*1.3,y);c.quadraticCurveTo(0,y+s*2,-s*1.3,y);c.closePath();ol(c,'#7A1028',5);for(const a of[-1,1])poly(c,[[a*s*.8,y+s*.15],[a*s*.35,y+s*.22],[a*s*.55,y+s*.75]],W,3);ell(c,s*.35,y+s*1.25,s*.4,s*.32,'#FF7C93',3);return;}
  c.lineWidth=6;c.strokeStyle=I;c.lineCap='round';c.beginPath();if(m==='angry')c.arc(0,y+s*.9,s*.6,Math.PI*1.15,-.15*Math.PI);else c.arc(0,y-s*.25,s*.7,.35,Math.PI-.35);c.stroke();
}
const sweat=(c:Cx,x:number,y:number,t:number)=>{for(let i=0;i<2;i++){const u=(t*1.4+i*.5)%1;c.save();c.globalAlpha=1-u;c.beginPath();c.moveTo(x+i*12,y+u*44-14);c.quadraticCurveTo(x+i*12+12,y+u*44+6,x+i*12,y+u*44+9);c.quadraticCurveTo(x+i*12-12,y+u*44+6,x+i*12,y+u*44-14);ol(c,'#8FE3FF',4);c.restore();}};
export interface AO{talk?:boolean,look?:number,rot?:number,x?:string}
// every passenger: origin = seat (bottom centre), about 170 tall at scale 1
export function an(c:Cx,who:string,x:number,y:number,s:number,m:Mood,t:number,o:AO={}){
  if(s<=.01)return;c.save();c.translate(x+(m==='scared'?Math.sin(t*46)*2.5*s:0),y);c.rotate(o.rot??0);c.scale(s,s);const L=o.look??0,tk=o.talk;
  if(who==='sher'){
    c.beginPath();c.moveTo(-48,0);c.quadraticCurveTo(-52,-70,0,-72);c.quadraticCurveTo(52,-70,48,0);c.closePath();ol(c,'#F3A83B');
    c.save();c.translate(0,-92);c.beginPath();for(let i=0;i<=11;i++){const a=i/11*TAU+Math.sin(t*2)*.03,b=(i-.5)/11*TAU+Math.sin(t*2)*.03;i?c.quadraticCurveTo(Math.cos(b)*94,Math.sin(b)*94,Math.cos(a)*68,Math.sin(a)*68):c.moveTo(68,0);}c.closePath();ol(c,'#A5481B');
    for(const a of[-1,1])ell(c,a*42,-42,16,16,'#F3A83B',5);ell(c,0,4,53,50,'#FFC25A',6);ell(c,0,24,29,21,'#FFE9C2',0);eyes(c,-10,20,12,m,t,L);poly(c,[[-11,9],[11,9],[0,22]],I,2);for(const a of[-1,1])for(const k of[0,1])line(c,[[a*30,20+k*9],[a*56,16+k*13]],3,I);mouth(c,29,15,m,t,tk);c.restore();
  }else if(who==='bakri'){
    c.beginPath();c.moveTo(-42,0);c.quadraticCurveTo(-50,-64,0,-68);c.quadraticCurveTo(50,-64,42,0);c.closePath();ol(c,'#FFFDF6');
    for(const a of[-1,1]){c.beginPath();c.moveTo(a*12,-136);c.quadraticCurveTo(a*18,-184,a*50,-178);c.quadraticCurveTo(a*30,-164,a*32,-130);c.closePath();ol(c,'#B79A78',5);ell(c,a*56,-104+Math.sin(t*7+a)*2,28,12,'#F2DCC8',5,a*.45);}
    c.beginPath();c.moveTo(-36,-122);c.bezierCurveTo(-36,-154,36,-154,36,-122);c.bezierCurveTo(38,-84,28,-46,0,-46);c.bezierCurveTo(-28,-46,-38,-84,-36,-122);c.closePath();ol(c,'#FFFDF6');
    poly(c,[[-10,-48],[10,-48],[Math.sin(t*5)*5,-20]],'#D8C7B2',4);ell(c,0,-68,20,15,'#FFC9C0',0);for(const a of[-1,1])ell(c,a*7,-75,2.5,3.5,I,0);eyes(c,-108,17,12,m,t,L);mouth(c,-64,9,m,t,tk);
  }else if(who==='murga'){
    for(const [a,k] of [[-1,'#1F7A5A'],[-.55,'#2E5BD0'],[-.1,'#E8A21C']] as [number,string][]){c.beginPath();c.moveTo(-30,-26);c.quadraticCurveTo(-86,-70+a*50,-76+a*-14,-108+a*-18);c.quadraticCurveTo(-50,-84,-18,-52);c.closePath();ol(c,k,5);}
    c.beginPath();c.moveTo(-50,0);c.quadraticCurveTo(-54,-60,-22,-84);c.lineTo(28,-88);c.quadraticCurveTo(56,-40,44,0);c.closePath();ol(c,'#C9501F');ell(c,-14,-32,26,18,'#8F3414',5,.25+(m==='scared'?Math.sin(t*30)*.4:0));
    c.save();c.translate(6,-108);c.beginPath();c.moveTo(-24,-28);c.quadraticCurveTo(-34,-60,-14,-54);c.quadraticCurveTo(-8,-78,8,-56);c.quadraticCurveTo(28,-72,24,-28);c.closePath();ol(c,RED,5);ell(c,0,0,38,38,'#F08A2C',6);ell(c,12,34,9,14,RED,4);
    const op=tk||m==='scared'?8+9*Math.abs(Math.sin(t*16)):2;poly(c,[[14,2],[56,6-op*.4],[16,12]],YE,5);poly(c,[[14,12],[46,14+op],[12,20]],'#F0B400',5);c.translate(2,0);eyes(c,-10,15,10,m,t,L);c.restore();
  }else if(who==='ghaas'){
    for(let i=0;i<9;i++){const u=(i-4)/4,b=Math.sin(t*3+i)*7,h=120+42*Math.cos(u*1.3)-(i%2)*18;c.beginPath();c.moveTo(u*42-13,0);c.quadraticCurveTo(u*50-10,-h*.6,u*82+b,-h);c.quadraticCurveTo(u*58+14,-h*.5,u*42+13,0);c.closePath();ol(c,i%2?'#2FB24A':'#5FD04F',5);}
    ell(c,0,-64,48,46,'#5FD04F',0);eyes(c,-80,18,13,m,t,L);mouth(c,-54,11,m,t,tk);
  }else if(who==='gaajar'){
    for(const a of[-1,0,1]){c.beginPath();c.moveTo(-6,-120);c.quadraticCurveTo(a*48-14,-150,a*38+Math.sin(t*4+a)*4,-176+Math.abs(a)*14);c.quadraticCurveTo(a*20+16,-146,8,-120);c.closePath();ol(c,'#2FB24A',5);}
    c.beginPath();c.moveTo(-44,-104);c.quadraticCurveTo(-40,-128,0,-128);c.quadraticCurveTo(40,-128,44,-104);c.quadraticCurveTo(42,-30,14,0);c.lineTo(-14,0);c.quadraticCurveTo(-42,-30,-44,-104);c.closePath();ol(c,'#FF7E26');
    for(const [a,b] of [[-34,-46],[24,-28],[30,-62]])line(c,[[a,b],[a+13,b+2]],4,'#C9540E');eyes(c,-90,17,12,m,t,L);mouth(c,-62,11,m,t,tk);
  }else if(who==='billi'){
    c.save();const v=Math.sin(t*4)*10;line(c,[[36,-20],[74,-46],[66+v,-96]],22,I);line(c,[[36,-20],[74,-46],[66+v,-96]],12,'#8A93A8');c.restore();
    c.beginPath();c.moveTo(-46,0);c.quadraticCurveTo(-48,-66,0,-70);c.quadraticCurveTo(48,-66,46,0);c.closePath();ol(c,'#E5338A');line(c,[[-34,-54],[34,-8]],9,YE);
    c.save();c.translate(0,-98);for(const a of[-1,1]){poly(c,[[a*52,-16],[a*46,-64],[a*14,-42]],'#9BA5BC');poly(c,[[a*42,-26],[a*40,-48],[a*24,-38]],'#FFB3C8',0);}ell(c,0,0,54,46,'#9BA5BC',6);for(const k of[-1,0,1])line(c,[[k*10,-40],[k*8,-30]],5,'#5D667C');ell(c,0,-20,5,5,RED,0);
    eyes(c,-2,22,12,m,t,L);poly(c,[[-7,13],[7,13],[0,20]],'#FF6E97',3);for(const a of[-1,1])for(const k of[0,1])line(c,[[a*30,16+k*8],[a*64,10+k*14]],3,I);if(m==='angry'){c.beginPath();c.ellipse(0,31,15,9,0,0,TAU);ol(c,'#7A1028',4);for(const a of[-1,1])poly(c,[[a*10,24],[a*3,24],[a*7,33]],W,2);}else mouth(c,22,10,m,t,tk);c.restore();
  }else if(who==='chuha'){
    line(c,[[30,-10],[62,-14],[72,-40+Math.sin(t*5)*6]],13,I);line(c,[[30,-10],[62,-14],[72,-40+Math.sin(t*5)*6]],5,'#F2A7A7');
    c.beginPath();c.moveTo(-36,0);c.quadraticCurveTo(-42,-56,0,-58);c.quadraticCurveTo(42,-56,36,0);c.closePath();ol(c,'#A98C76');ell(c,0,-18,20,19,'#E8D6C4',0);
    for(const a of[-1,1]){ell(c,a*42,-116,29,29,'#A98C76',6);ell(c,a*42,-116,16,16,'#F2A7A7',0);}ell(c,0,-82,43,38,'#A98C76',6);eyes(c,-90,16,11,m,t,L);ell(c,0,-73,8,6,'#F0607F',4);if(m!=='scared'&&!tk)rr(c,-7,-61,14,13,2,W,3);mouth(c,-64,9,m,t,tk);
  }else if(who==='machhli'){
    c.beginPath();c.arc(0,-66,66,-Math.PI*.32,Math.PI*1.32);c.closePath();ol(c,'#DDF6FF',7);c.save();c.clip();c.fillStyle='#69D2F2';c.beginPath();c.moveTo(-80,-88+Math.sin(t*5)*5);c.quadraticCurveTo(0,-100-Math.sin(t*5)*6,80,-88);c.lineTo(80,10);c.lineTo(-80,10);c.fill();c.restore();
    c.save();c.translate(Math.sin(t*2.2)*7,-58+Math.sin(t*3.1)*5);poly(c,[[-24,0],[-54,-22+Math.sin(t*14)*5],[-54,22-Math.sin(t*14)*5]],'#F0701C',5);ell(c,4,0,37,27,'#FF9A2B',5);poly(c,[[-6,-25],[10,-40],[20,-22]],'#F0701C',4);c.translate(12,0);eyes(c,-6,11,8.5,m,t,L);mouth(c,8,7,m,t,tk);c.restore();
    c.lineWidth=7;c.strokeStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(0,-66,52,Math.PI*.8,Math.PI*1.12);c.stroke();ell(c,0,-117,44,9,'#F2FCFF',6);
  }else if(who==='kutta'){
    line(c,[[-34,-22],[-64,-52+Math.sin(t*20)*14]],22,I);line(c,[[-34,-22],[-64,-52+Math.sin(t*20)*14]],12,'#C88A4B');
    c.beginPath();c.moveTo(-46,0);c.quadraticCurveTo(-48,-66,0,-70);c.quadraticCurveTo(48,-66,46,0);c.closePath();ol(c,'#D99A58');ell(c,0,-20,24,22,'#FFE9CB',0);
    c.save();c.translate(0,-100);ell(c,0,0,52,47,'#D99A58',6);ell(c,24,-10,21,23,'#8A5328',0);for(const a of[-1,1])ell(c,a*52,2+Math.sin(t*9)*2,17,38,'#8A5328',6,a*-.25);ell(c,0,23,30,22,'#FFE9CB',0);eyes(c,-8,21,12,m,t,L);ell(c,0,11,12,8,I,0);mouth(c,24,12,m,t,tk);if(m==='happy'||m==='ok')if(!tk)ell(c,8,40,8,12,'#FF7C93',4);
    if(o.x==='swim'){rr(c,-46,-26,40,32,12,'#8FE9FF',7);rr(c,6,-26,40,32,12,'#8FE9FF',7);line(c,[[-6,-12],[6,-12]],8,I);line(c,[[-34,-18],[-22,-8]],5,W);line(c,[[18,-18],[30,-8]],5,W);}c.restore();
    rr(c,-40,-66,80,18,9,RED,5);
  }else if(who==='bandar'){
    for(const a of[-1,1]){ell(c,a*56,-70,19,19,'#8A5328',6);ell(c,a*56,-70,10,10,'#F3C79B',0);}ell(c,0,-72,54,52,'#8A5328',6);ell(c,0,-52,40,30,'#F3C79B',0);for(const a of[-1,1])ell(c,a*17,-76,20,21,'#F3C79B',0);eyes(c,-76,17,11,m,t,L);for(const a of[-1,1])ell(c,a*5,-55,2.5,3.5,I,0);mouth(c,-42,12,m,t,tk);
    c.beginPath();c.moveTo(-50,-98);c.quadraticCurveTo(-44,-142,0,-142);c.quadraticCurveTo(44,-142,50,-98);c.closePath();ol(c,o.x??RED,6);rr(c,-58,-106,116,15,7,o.x??RED,6);
  }
  if(m==='scared'&&who!=='machhli')sweat(c,54,-134,t);
  c.restore();
}
export const fork=(c:Cx,x:number,y:number,s:number,rot:number)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);for(const [w,k] of [[17,I],[8,'#E6ECF5']] as [number,string][]){line(c,[[0,60],[0,-20]],w,k);line(c,[[-17,-62],[-17,-30],[0,-18],[17,-30],[17,-62]],w,k);line(c,[[0,-62],[0,-20]],w,k);}c.restore();};
// painted wooden boat; y = the rim people look over
export function boat(c:Cx,x:number,y:number,w:number,h:number,col:string,name:string,t:number){
  c.save();c.translate(x,y);const a=w/2;c.beginPath();c.moveTo(-a,-h*.34);c.quadraticCurveTo(-a*.86,0,-a*.72,0);c.lineTo(a*.72,0);c.quadraticCurveTo(a*.86,0,a,-h*.34);c.quadraticCurveTo(a*.94,h*.7,a*.72,h);c.lineTo(-a*.72,h);c.quadraticCurveTo(-a*.94,h*.7,-a,-h*.34);c.closePath();ol(c,col,9);
  c.save();c.clip();c.fillStyle='rgba(0,0,0,.16)';c.fillRect(-a,h*.74,w,h);c.fillStyle=YE;c.fillRect(-a,h*.06,w,h*.15);const n=Math.round(w/40);for(let i=0;i<n;i++){c.fillStyle=i%2?W:'#17A65B';const X=-a+i*w/n;c.beginPath();c.moveTo(X,h*.21);c.lineTo(X+w/n/2,h*.06);c.lineTo(X+w/n,h*.21);c.fill();}c.restore();
  for(const k of[-1,1]){ell(c,k*a*.78,h*.46,h*.17,h*.13,W,5);ell(c,k*a*.78+k*h*.04,h*.46,h*.07,h*.07,I,0);}
  text(c,name,0,h*.52,h*.46,CREAM);c.restore();
}
export function river(c:Cx,t:number,top=-1000){
  c.fillStyle=WATER;c.fillRect(-700,top,1400,2100-top-1000+900);for(let j=0;j<17;j++){const y=top+50+j*110;if(y>1000)break;c.strokeStyle=j%2?'rgba(255,255,255,.38)':'rgba(8,110,140,.35)';c.lineWidth=9;c.lineCap='round';for(let i=0;i<5;i++){const x=-760+((i*330+j*137+t*(j%2?46:-34))%1650+1650)%1650;c.beginPath();c.moveTo(x-46,y);c.quadraticCurveTo(x-22,y-18,x,y);c.quadraticCurveTo(x+22,y+16,x+46,y);c.stroke();}}
}
export const foam=(c:Cx,x:number,y:number,w:number,t:number)=>{c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=10;c.lineCap='round';c.beginPath();for(let i=0;i<=24;i++){const X=x-w/2+i*w/24,Y=y+Math.sin(i*1.3+t*5)*6;i?c.lineTo(X,Y):c.moveTo(X,Y);}c.stroke();};
export function palm(c:Cx,x:number,y:number,s:number,t:number){c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(-16,0);c.quadraticCurveTo(-6,-130,22,-230);c.lineTo(42,-226);c.quadraticCurveTo(18,-120,20,0);c.closePath();ol(c,'#A8713C',6);for(let i=0;i<6;i++){const a=-Math.PI*1.08+i*.46+Math.sin(t*1.6+i)*.05;c.save();c.translate(32,-230);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(70,-44,150,8);c.quadraticCurveTo(70,8,0,0);c.closePath();ol(c,i%2?'#1E9E4A':'#38BF57',6);c.restore();}c.restore();}
export function splash(c:Cx,x:number,y:number,u:number,s=1){if(u<=0||u>=1)return;for(let i=0;i<12;i++){const a=-Math.PI*(.08+.84*i/11),r=(90+rnd(i,2)*90)*eo(u)*s;ell(c,x+Math.cos(a)*r,y+Math.sin(a)*r*1.1+200*u*u*s,(13-8*u)*s,(16-10*u)*s,'#C9F4FF',4);}}
export const heart=(c:Cx,x:number,y:number,r:number)=>{if(r<=.5)return;c.beginPath();c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.8,y-r*.4,x-r*.7,y-r*1.4,x,y-r*.4);c.bezierCurveTo(x+r*.7,y-r*1.4,x+r*1.8,y-r*.4,x,y+r);c.closePath();ol(c,'#FF4D7A',5);};
