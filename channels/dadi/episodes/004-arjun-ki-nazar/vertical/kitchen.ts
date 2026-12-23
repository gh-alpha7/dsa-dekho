// Dadi's kitchen in the evening, the cat, the fan, the samosas, and the lemon on the spoon.
import {COL,rnd,lerp} from '../kit';
import {ln} from './people';
import {dot,oval,TAU} from './flour';
type C2=CanvasRenderingContext2D;
export const FLOOR=440;
export function lemon(c:C2,x:number,y:number,r:number,a:number){c.save();c.translate(x,y);c.rotate(a);oval(c,0,0,r*1.16+5,r*.94+5,'#8A5A00');oval(c,r*1.12,0,r*.26+4,r*.22+4,'#8A5A00');oval(c,r*1.1,0,r*.26,r*.22,'#F2C500');oval(c,0,0,r*1.16,r*.94,'#FFDC2E');oval(c,-r*.35,-r*.36,r*.36,r*.18,'#FFF6B8',-.4);for(let i=0;i<5;i++)dot(c,r*(-.3+i*.22),r*(.3+.2*Math.sin(i*2)),r*.05,'#E0AC00');c.restore();}
export function spoon(c:C2,x:number,y:number,rot:number,s=1){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);ln(c,[[-34,8],[118,-4]],19,'#5B6472');ln(c,[[-34,8],[118,-4]],11,'#DDE4EC');oval(c,160,-2,58,22,'#5B6472');oval(c,160,-4,51,16,'#DDE4EC');oval(c,160,-6,40,9,'#A9B3C0');c.restore();}
export function cat(c:C2,x:number,y:number,s:number,t:number){c.save();c.translate(x,y);c.scale(s,s);const sw=Math.sin(t*2.4)*22;
  c.strokeStyle='#D9772B';c.lineWidth=20;c.lineCap='round';c.beginPath();c.moveTo(46,-14);c.quadraticCurveTo(120,-10,112+sw,-86);c.stroke();
  oval(c,0,-48,56,52,'#E88A35');oval(c,0,-34,30,34,'#FFE6C2');for(const d of [-1,1]){c.fillStyle='#E88A35';c.beginPath();c.moveTo(d*16,-150);c.lineTo(d*46,-178);c.lineTo(d*46,-124);c.fill();oval(c,d*20,-4,19,10,'#FFE6C2');}
  oval(c,0,-118,54,46,'#E88A35');for(const d of [-1,0,1])ln(c,[[d*13,-158],[d*11,-142]],6,'#A9521A');const b=t%3.1<.13?.15:1;for(const d of [-1,1]){oval(c,d*21,-120,12,13*b,'#FFFBE6');oval(c,d*21,-120,5,11*b,COL.ink);ln(c,[[d*30,-102],[d*66,-108]],3,'#7A3A12');ln(c,[[d*30,-97],[d*64,-94]],3,'#7A3A12');}
  dot(c,0,-106,6,COL.coral);c.strokeStyle='#7A3A12';c.lineWidth=4;c.beginPath();c.arc(-8,-98,8,.1,2.9);c.stroke();c.beginPath();c.arc(8,-98,8,.2,3);c.stroke();c.restore();}
export function fan(c:C2,x:number,y:number,s:number,t:number,top=-600){c.save();c.translate(x,y);c.scale(s,s);ln(c,[[0,top],[0,-18]],12,'#6B4A3A');for(let i=0;i<4;i++){const a=t*5+i*TAU/4,X=Math.cos(a)*190,Y=Math.sin(a)*34;ln(c,[[X*.2,Y*.2],[X,Y]],24,i%2?'#7A5240':'#8F6450');}oval(c,0,-2,40,24,'#5A3A2C');oval(c,0,-8,28,13,COL.yellow);c.restore();}
export function samosa(c:C2,x:number,y:number,s:number,t:number,n=3){c.save();c.translate(x,y);c.scale(s,s);oval(c,0,8,150,28,'#7C8796');oval(c,0,2,140,23,'#DDE4EC');const P=n===1?[[0,-6]]:[[-62,-6],[62,-6],[0,-26]];for(const [a,b] of P){c.fillStyle='#8A4E14';c.beginPath();c.moveTo(a-72,b+8);c.quadraticCurveTo(a,b-168,a+8,b-112);c.lineTo(a+72,b+8);c.quadraticCurveTo(a,b+30,a-72,b+8);c.fill();c.fillStyle='#E9A440';c.beginPath();c.moveTo(a-60,b+2);c.quadraticCurveTo(a-6,b-140,a+4,b-100);c.lineTo(a+60,b+2);c.quadraticCurveTo(a,b+20,a-60,b+2);c.fill();ln(c,[[a+2,b-88],[a-10,b+4]],5,'#B9742A');dot(c,a+26,b-22,5,'#B9742A');dot(c,a-32,b-12,4,'#B9742A');}
  for(let i=0;i<3;i++){const u=(t*.5+i/3)%1;c.globalAlpha=.6*Math.sin(u*Math.PI);c.strokeStyle='#FFF8EA';c.lineWidth=9;c.lineCap='round';c.beginPath();const X=-50+i*50,Y=-130-u*90;c.moveTo(X,Y);c.quadraticCurveTo(X+22,Y-22,X,Y-44);c.quadraticCurveTo(X-22,Y-66,X,Y-88);c.stroke();}c.globalAlpha=1;c.restore();}
/** the room; sh moves the furniture sideways while Mithi walks */
export function room(c:C2,t:number,sh=0,o:{things?:boolean}={}){
  const g=c.createLinearGradient(0,-960,0,FLOOR);g.addColorStop(0,'#E8743A');g.addColorStop(1,'#FFB765');c.fillStyle=g;c.fillRect(-1500,-1300,3000,1300+FLOOR);
  c.fillStyle='#C9563A';c.fillRect(-1500,200,3000,FLOOR-200);for(let i=0;i<30;i++){c.fillStyle=i%2?'#D86747':'#BC4B34';c.fillRect(-1500+i*100-((sh*1)%200+200)%200,206,94,110);c.fillRect(-1450+i*100-((sh*1)%200+200)%200,322,94,112);}
  c.fillStyle='#7A2F3A';c.fillRect(-1500,FLOOR,3000,900);for(let i=0;i<9;i++)ln(c,[[-1500,FLOOR+20+i*i*9],[1500,FLOOR+20+i*i*9]],3,'#8E3D48');
  for(const k of [-1,0,1,2]){const X=k*1400-((sh%1400)+1400)%1400;
    // window with the evening sun
    c.fillStyle='#7A3F22';c.fillRect(X+190,-330,300,300);const w=c.createLinearGradient(0,-310,0,-50);w.addColorStop(0,'#5B54C9');w.addColorStop(1,'#FFB27A');c.fillStyle=w;c.fillRect(X+206,-314,268,268);dot(c,X+350,-110,46,'#FFE9A0');c.fillStyle='#7A3F22';c.fillRect(X+334,-314,12,268);c.fillRect(X+206,-190,268,12);
    // shelf
    c.fillStyle='#7A3F22';c.fillRect(X-530,-96,470,24);c.fillStyle='#5F2F19';c.fillRect(X-500,-72,20,50);c.fillRect(X-110,-72,20,50);
    for(let i=0;i<3;i++){const x=X-215+i*58,h=[104,82,120][i];c.fillStyle='#5B6472';c.beginPath();c.roundRect(x-29,-96-h,58,h,8);c.fill();c.fillStyle=['#DDE4EC','#C9D2DD','#E9EEF4'][i];c.beginPath();c.roundRect(x-24,-92-h,48,h-6,6);c.fill();c.fillStyle=[COL.coral,COL.yellow,COL.blue][i];c.fillRect(x-24,-60-h*.5,48,14);}
    if(o.things!==false){cat(c,X-405,-94,1.05,t);fan(c,X+10,-395,1.05,t);
      c.fillStyle='#5F2F19';c.fillRect(X+318,330,16,110);c.fillRect(X+466,330,16,110);c.fillStyle='#8A4A2A';c.beginPath();c.roundRect(X+290,312,220,26,8);c.fill();samosa(c,X+400,302,.72,t);}
    for(let i=0;i<5;i++){const x=X+560+i*62;ln(c,[[x,-250],[x,-190]],5,'#5F2F19');oval(c,x,-150,24,36,i%2?'#C93F35':'#E8B23A');}ln(c,[[X+535,-250],[X+830,-250]],9,'#5F2F19');}
}
void lerp;void rnd;
