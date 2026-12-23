import {Node, NodeProps, Rect, Txt} from '@motion-canvas/2d';
import {Reference, createRef, waitFor, easeOutBack, easeInCubic, all} from '@motion-canvas/core';
export const COL={blue:'#1B34F2',deep:'#1226B8',cream:'#FFF3DC',yellow:'#FFD21F',coral:'#FF5B3D',ink:'#0B0F2E'};
export class Draw extends Node {
  private fn:(c:CanvasRenderingContext2D)=>void;
  constructor({fn,...p}:NodeProps&{fn:(c:CanvasRenderingContext2D)=>void}){super(p);this.fn=fn;}
  protected override draw(c:CanvasRenderingContext2D){this.fn(c);super.draw(c);}
}
export const cl=(x:number)=>Math.max(0,Math.min(1,x));
export const eo=(x:number)=>1-Math.pow(1-cl(x),3);
export const back=(x:number)=>{x=cl(x);const s=1.9;return 1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2);};
export const lerp=(a:number,b:number,p:number)=>a+(b-a)*p;
export const rnd=(i:number,k=0)=>{const x=Math.sin(i*127.1+k*311.7+7)*43758.5453;return x-Math.floor(x);};

export function person(c:CanvasRenderingContext2D,x:number,y:number,s:number,fill:string,rot=0){
  c.save();c.translate(x,y);if(rot)c.rotate(rot);c.fillStyle=fill;
  c.beginPath();c.arc(0,-.2*s,.19*s,0,7);c.fill();
  c.beginPath();c.moveTo(-.29*s,.42*s);c.lineTo(-.29*s,.29*s);c.arc(0,.29*s,.29*s,Math.PI,0);c.lineTo(.29*s,.42*s);c.closePath();c.fill();
  if(s>85){c.fillStyle=COL.ink;
    c.beginPath();c.arc(-.07*s,-.22*s,.022*s,0,7);c.arc(.07*s,-.22*s,.022*s,0,7);c.fill();
    c.strokeStyle=COL.ink;c.lineWidth=.02*s;c.lineCap='round';c.beginPath();c.arc(0,-.17*s,.065*s,.35,Math.PI-.35);c.stroke();}
  c.restore();
}

// ---- text slabs and timing
export function* at(t:number,g:()=>Generator<any,any,any>){yield* waitFor(Math.max(0,t));yield* g();}
export const slab=(txt:string,y:number,size:number,fill:string,ink:string,rot:number,ref:Reference<Rect>)=>
    <Rect ref={ref} y={y} fill={fill} rotation={rot} layout paddingLeft={44} paddingRight={44} paddingTop={size*.1} paddingBottom={size*.14} opacity={0}>
      <Txt text={txt} fontFamily={'Anton'} fontSize={size} lineHeight={size*1.18} fill={ink}/></Rect>;
export function* slam(r:Reference<Rect>,from=1.7,d=.22){r().scale(from);r().opacity(1);yield* r().scale(1,d,easeOutBack);}
export function* drop(r:Reference<any>,d=.18){yield* all(r().scale(.6,d,easeInCubic),r().opacity(0,d,easeInCubic));}


// Captions: [cue id, where in that line it starts (0-1), text]. *word* is yellow.
export type Cap=[string,number,string];
export function captions(view:Node,CAP:Cap[],cue:any,END:number,y=545,font='Anton'){
  const box=createRef<Rect>(),txt=createRef<Txt>();
  view.add(<Rect ref={box} y={y} fill={COL.ink} layout padding={[10,34,18,34]} opacity={0}><Txt ref={txt} fontFamily={font} fontWeight={font==='Baloo'?800:400} fontSize={84} lineHeight={102} fill={COL.cream}/></Rect>);
  return function*(){
    let now=0;const at0=(c:Cap)=>cue[c[0]][0]+(cue[c[0]][1]-cue[c[0]][0])*c[1];
    for(let i=0;i<CAP.length;i++){const [id,,s]=CAP[i];const b=cue[id][1];const st=at0(CAP[i]);
      const nx=CAP[i+1];const ns=nx?at0(nx):END;const en=Math.min(ns,nx&&nx[0]===id?ns:b+.3);
      if(st>now){yield* waitFor(st-now);now=st;}
      txt().removeChildren();
      txt().add(s.split('*').map((p,j)=><Txt text={p} fill={j%2?COL.yellow:COL.cream}/>));
      const fs=Math.min(84,Math.floor((font==='Baloo'?1750:2080)/s.replace(/[*\u093c\u0941-\u0948\u094d\u0901\u0902]/g,'').length));txt().fontSize(fs);txt().lineHeight(fs*1.22);
      box().opacity(1);box().scale(.82);yield* box().scale(1,.12,easeOutBack);now+=.12;
      if(en>now){yield* waitFor(en-now);now=en;}
      if(ns-en>.02)box().opacity(0);
    }
  };
}
