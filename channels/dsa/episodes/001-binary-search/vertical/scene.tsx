import {makeScene2D,Txt,Rect,Line,Node,Layout} from '@motion-canvas/2d';
import {all,createRef,createSignal,linear,waitFor,easeOutBack,easeOutCubic,easeInCubic,easeInOutCubic,sequence,Reference} from '@motion-canvas/core';
import C from './cues.json';
import {COL,Draw,person,cl,eo,back,lerp,rnd,at,slab,slam,drop,captions} from '../kit';
import {halving,grid0,bleed,slot,target,real} from './crowd';
const F='Anton';
const cue=C as any;const S:number[]=C.steps;
const inr=(n:number)=>n>=1e7?`${+(n/1e7).toFixed(2)} CRORE`:n>=1e5?`${+(n/1e5).toFixed(2)} LAKH`:n.toLocaleString('en-IN');
// [cue, share start, text]; *word* = yellow
const CAP:[string,number,string][]=[
 ['a2',0,'TUM KISI *EK* KO SOCHO'],
 ['a3',0,'MAIN USE SIRF'],['a3',.33,'*31 SAWAALON* MEIN'],['a3',.68,'DHOONDH LUNGA'],
 ['b1',0,'EK-EK KARKE POOCHHA?'],['b1',.47,'*44 SAAL* LAGENGE'],
 ['c1',0,'TRICK YE HAI'],['c1',.36,'SABKO NUMBER SE'],['c1',.66,'*LINE* MEIN LAGAO'],
 ['c2',0,'*BEECH WALE* PE JAO'],['c2',.33,'AUR POOCHHO...'],['c2',.55,'ISSE *PEHLE* YA *BAAD* MEIN?'],
 ['d1',0,'BAAD MEIN?'],['d1',.42,'TOH AADHE LOG *GAYAB!*'],
 ['d2',0,'70 CRORE...'],['d2',.42,'*EK HI SAWAAL* MEIN'],
 ['d3',0,'PHIR BEECH'],['d3',.5,'PHIR *AADHE*'],['d4',0,'AUR PHIR...'],
 ['e1',0,'*MIL GAYA!*'],['e1',.45,'31 SAWAAL'],
 ['f1',0,'ISE KEHTE HAIN'],['f1',.5,'*BINARY SEARCH*'],
 ['f2',0,'BAS EK SHART'],['f2',.4,'LIST *SORTED* HONI CHAHIYE'],
 ['g1',0,'AUR ASLI JAADU?'],['g1',.52,'LOG *DOUBLE* KAR DO'],
 ['g2',0,'SAWAAL BADHEGA'],['g2',.5,'SIRF *EK!*'],
 ['h1',0,'TOH BATAO...'],['h1',.25,'*800 CRORE* LOGON MEIN'],['h1',.68,'KITNE SAWAAL?'],
];
const END=C.end;
export default makeScene2D(function*(view){
  const time=createSignal(0);
  view.fill(COL.blue);
  const tC=cue.c1[0]+.95;            // crowd lines up
  const tPick=cue.a2[0]+.45, tF=cue.f1[0]-.12, tG=cue.g1[0]-.15, tDbl=cue.g1[0]+1.45, tH=cue.h1[0]-.15;
  const tB=cue.b1[0], tBend=cue.b1[1]-.35;

  view.add(<Draw fn={c=>{
    const t=time();
    if(t<tF-.0){ if(t<S[0]&&t<tC+1.1){
        // bleed crowd, pick, sweep, line-up
        const sweep=t>tB?(t-tB)/(tBend-tB):-1;
        const order=[...grid0.keys()].filter(i=>i!==target[0]);order.push(target[0]);
        for(const i of order){
          const b=bleed(i),g=grid0[i],q=slot(i);
          const p=easeInOutCubic(cl((t-tC-rnd(i,3)*.35)/.7));
          let x=lerp(b[0],g[0],p),y=lerp(b[1],g[1],p),s=lerp(b[2],g[2],p);
          y+=Math.abs(Math.sin(t*5.5+rnd(i,5)*6.3))*-9*(1-p);
          let col=COL.cream;
          if(sweep>=0&&p===0){const d=sweep*140-q; // only a sliver of the crowd gets asked
            if(d>0){col='#8E9BFF';y-=Math.max(0,1-d/3)*34;}}
          if(i===target[0]&&t>tPick){const z=back((t-tPick)/.4);col=COL.yellow;s*=lerp(1,lerp(1.9,1.25,p),z);
            if(p<.05){const r=((t-tPick)%.9)/.9;c.strokeStyle=COL.yellow;c.globalAlpha=1-r;c.lineWidth=9;c.beginPath();c.arc(x,y,60+r*130,0,7);c.stroke();c.globalAlpha=1;}}
          else if(t>tPick&&t<tC)c.globalAlpha=lerp(1,.62,cl((t-tPick)/.3));
          else if(t>=tC)c.globalAlpha=lerp(.62,1,p);
          person(c,x,y,s*.96,col);c.globalAlpha=1;
        }
      } else {
        if(t>S[30]){ // rays behind the winner
          const a=eo((t-S[30])/.35);c.save();c.translate(0,40);c.rotate(t*.35);c.fillStyle=COL.deep;
          for(let i=0;i<14;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,1500*a,i*Math.PI/7,i*Math.PI/7+Math.PI/14);c.fill();}c.restore();}
        halving(c,t);
      }
    } else if(t>=tG&&t<tH+.05){
      const inn=eo((t-tG)/.4),d=back((t-tDbl)/.5);
      const sc=lerp(1,.5,eo((t-tDbl)/.35));
      const blk=(ox:number,col:string)=>{for(const g of grid0)person(c,g[0]*sc+ox,(g[1]-40)*sc+(1-inn)*1500*(0.6+rnd(g[0]+g[1])*.4)+40,g[2]*sc*.96,col);};
      if(t<tDbl)blk(0,COL.cream);else{blk(-240*d,COL.cream);blk(240*d,COL.yellow);}
    } else if(t>=tH){
      for(let i=0;i<352;i++){const b=bleed(i),z=back((t-tH-rnd(i,8)*.35)/.35);
        if(t-tH-rnd(i,8)*.35<=0)continue;
        person(c,b[0],b[1]-Math.abs(Math.sin(t*5.5+rnd(i,5)*6.3))*9,b[2]*.96*z,COL.cream);}
    }
  }}/>);

  // ---- helpers
  // ---- hook slabs
  const h1=createRef<Rect>(),h2=createRef<Rect>(),q31=createRef<Rect>(),yr=createRef<Rect>();
  view.add(slab('140 CRORE',-500,236,COL.yellow,COL.ink,-4,h1));
  view.add(slab('LOG',-215,190,COL.coral,COL.cream,3,h2));
  view.add(slab('SIRF 31 SAWAAL',-520,176,COL.yellow,COL.ink,-3,q31));
  const years=createSignal(0);
  view.add(<Rect ref={yr} y={-500} fill={COL.coral} rotation={3} layout direction={'column'} alignItems={'center'} padding={[20,60,34,60]} opacity={0}>
    <Txt text={()=>`${Math.round(years())} SAAL`} fontFamily={F} fontSize={250} lineHeight={290} fill={COL.cream}/>
    <Txt text={'HAR SECOND 1 INSAAN'} fontFamily={F} fontSize={62} lineHeight={80} fill={COL.ink}/></Rect>);

  // ---- counter for halving
  const step=()=>{const t=time();let k=0;while(k<31&&t>=S[k])k++;return k;};
  const cnt=createRef<Node>();
  view.add(<Node ref={cnt} opacity={0}>
    <Txt text={()=>inr(real[step()])} y={-655} fontFamily={F} fontSize={()=>[...inr(real[step()])].length>10?190:220} fill={COL.cream}/>
    <Rect y={-490} fill={COL.ink} layout padding={[8,34,14,34]}><Txt text={()=>`SAWAAL  ${step()}`} fontFamily={F} fontSize={72} lineHeight={88} fill={COL.yellow}/></Rect>
  </Node>);

  // ---- line tags, middle marker
  const tags=createRef<Node>(),mid=createRef<Line>(),midL=createRef<Rect>(),opt=createRef<Node>();
  const la=createRef<Rect>(),lb=createRef<Rect>();
  view.add(<Node ref={tags} opacity={0}>
    <Line points={[[-330,425],[450,425]]} stroke={COL.cream} lineWidth={6} endArrow arrowSize={22}/>
    <Rect x={-400} y={425} fill={COL.blue} layout padding={[0,18,0,0]}><Txt text={'#1'} fontFamily={F} fontSize={58} fill={COL.cream}/></Rect>
    <Rect x={280} y={425} fill={COL.blue} layout padding={[0,16,0,16]}><Txt text={'#140 CRORE'} fontFamily={F} fontSize={58} fill={COL.cream}/></Rect>
  </Node>);
  view.add(<Line ref={mid} points={[[0,-330],[0,400]]} stroke={COL.coral} lineWidth={14} end={0} lineCap={'round'}/>);
  view.add(<Rect ref={midL} y={-350} fill={COL.coral} layout padding={[4,28,10,28]} opacity={0}><Txt text={'BEECH'} fontFamily={F} fontSize={62} lineHeight={76} fill={COL.cream}/></Rect>);
  const pill=(txt:string,x:number,dir:number,ref:Reference<Rect>)=><Rect ref={ref} x={x} y={40} fill={COL.ink} layout padding={[16,36,24,36]} gap={22} alignItems={'center'} direction={dir<0?'row':'row-reverse'} scale={0}>
      <Line points={[[dir*-50,0],[dir*10,0]]} stroke={COL.yellow} lineWidth={14} endArrow arrowSize={34}/>
      <Txt text={dir<0?'PEHLE':'BAAD MEIN'} fontFamily={F} fontSize={78} lineHeight={100} fill={COL.cream}/></Rect>;
  view.add(<Node ref={opt}>{pill('',-235,-1,la)}{pill('',222,1,lb)}</Node>);

  // ---- halving mid flashes (steps 2..)
  const flash=()=>{const t=time();for(let k=1;k<31;k++){const g=S[k]-S[k-1];const lead=Math.min(.32,g*.45);if(t>=S[k]-lead&&t<S[k])return eo((t-S[k]+lead)/lead*1.6);}return 0;};
  view.add(<Line points={[[0,-320],[0,400]]} stroke={COL.coral} lineWidth={12} end={flash} opacity={()=>flash()>0?1:0} lineCap={'round'}/>);

  // ---- found
  const found=createRef<Rect>(),f31=createRef<Rect>();
  view.add(slab('MIL GAYA!',-600,220,COL.yellow,COL.ink,-4,found));
  view.add(slab('31 SAWAAL',-355,130,COL.coral,COL.cream,2,f31));

  // ---- binary search title + bars
  const b1=createRef<Rect>(),b2=createRef<Rect>(),bars=createRef<Node>(),bad=createRef<Node>(),good=createRef<Node>(),so=createRef<Rect>();
  view.add(slab('BINARY',-665,225,COL.yellow,COL.ink,-3,b1));
  view.add(slab('SEARCH',-365,225,COL.cream,COL.ink,2,b2));
  const hs=[5,2,8,1,9,4,7,3,6];
  view.add(<Node ref={bars} y={330} opacity={0}/>);
  const br=hs.map((h,i)=><Rect x={(i-4)*98} y={0} width={80} height={h*46} offsetY={1} fill={COL.cream}><Txt text={''+h} y={-h*23-36} fontFamily={F} fontSize={50} fill={COL.cream}/></Rect>) as Rect[];
  bars().add(br);
  view.add(<Node ref={bad} x={0} y={110} scale={0}><Line points={[[-110,-110],[110,110]]} stroke={COL.coral} lineWidth={44} lineCap={'round'}/><Line points={[[110,-110],[-110,110]]} stroke={COL.coral} lineWidth={44} lineCap={'round'}/></Node>);
  view.add(<Node ref={good} x={-290} y={10} scale={0}><Line points={[[-70,0],[-15,55],[85,-70]]} stroke={COL.yellow} lineWidth={34} lineCap={'round'} lineJoin={'round'}/></Node>);

  // ---- double
  const dn=createRef<Node>(),people=createSignal(140),roll=createSignal(0),plus=createRef<Rect>();
  view.add(<Node ref={dn} opacity={0}>
    <Txt text={()=>`${Math.round(people())} CRORE`} y={-640} fontFamily={F} fontSize={220} fill={COL.cream}/>
    <Rect y={-420} width={520} height={150} fill={COL.ink} clip>
      <Txt text={'SAWAAL'} x={-85} fontFamily={F} fontSize={92} fill={COL.cream}/>
      <Txt text={'31'} x={155} y={()=>-150*roll()} fontFamily={F} fontSize={112} fill={COL.yellow}/>
      <Txt text={'32'} x={155} y={()=>150-150*roll()} fontFamily={F} fontSize={112} fill={COL.yellow}/>
    </Rect></Node>);
  view.add(slab('SIRF +1',300,190,COL.coral,COL.cream,-5,plus));

  // ---- question
  const e1=createRef<Rect>(),e2=createRef<Rect>(),e3=createRef<Rect>();
  view.add(slab('800 CRORE',-540,236,COL.yellow,COL.ink,-4,e1));
  view.add(slab('= ? SAWAAL',-250,190,COL.coral,COL.cream,3,e2));
  view.add(slab('COMMENT KARO',90,130,COL.cream,COL.ink,-2,e3));

  const caps=captions(view,CAP,cue,END);

  h1().opacity(1);h2().opacity(1);h1().scale(1.05);h2().scale(1.05);
  const a31=cue.a3[0]+(cue.a3[1]-cue.a3[0])*.33;
  const srt=cue.f2[0]+(cue.f2[1]-cue.f2[0])*.42;
  yield* all(
    time(END,END,linear),
    all(h1().scale(1,.2,easeOutBack),h2().scale(1,.26,easeOutBack)),
    caps(),
    at(cue.a2[0],function*(){yield* all(drop(h1),drop(h2));}),
    at(a31,function*(){yield* slam(q31);}),
    at(tB-.15,function*(){yield* drop(q31);}),
    at(tB+.05,function*(){yield* slam(yr);}),
    at(tB+.3,function*(){yield* years(44,(cue.b1[1]-cue.b1[0])*.5,easeOutCubic);yield* yr().scale(1.12,.08);yield* yr().scale(1,.12);}),
    at(cue.c1[0]-.1,function*(){yield* drop(yr);}),
    at(tC+.75,function*(){yield* all(tags().opacity(1,.25),cnt().opacity(1,.25));}),
    at(cue.c2[0]+.1,function*(){yield* mid().end(1,.3,easeOutCubic);yield* slam(midL,1.5,.18);}),
    at(cue.c2[0]+(cue.c2[1]-cue.c2[0])*.58,function*(){yield* sequence(.55,la().scale(1,.25,easeOutBack),lb().scale(1,.25,easeOutBack));}),
    at(cue.d1[0],function*(){yield* all(la().scale(0,.15),lb().scale(1.08,.15));lb().fill(COL.coral);}),
    at(S[0],function*(){yield* all(mid().opacity(0,.12),midL().opacity(0,.12),lb().scale(0,.15),tags().opacity(0,.12));}),
    at(S[30],function*(){cnt().opacity(0);yield* all(slam(found),slam(f31,1.5,.35));}),
    at(tF,function*(){yield* all(drop(found,.1),drop(f31,.1));}),
    at(tF+.12,function*(){bars().opacity(1);br.forEach(r=>r.scale.y(0));yield* all(slam(b1),sequence(.03,...br.map(r=>r.scale.y(1,.25,easeOutBack))));}),
    at(cue.f1[0]+(cue.f1[1]-cue.f1[0])*.62,function*(){yield* slam(b2);}),
    at(cue.f2[0]+.05,function*(){yield* bad().scale(1,.22,easeOutBack);}),
    at(srt,function*(){yield* bad().scale(0,.12);yield* sequence(.02,...br.map((r,i)=>r.position.x((hs[i]-5)*98,.45,easeInOutCubic)));br.forEach(r=>r.fill(COL.yellow));yield* good().scale(1.2,.25,easeOutBack);}),
    at(tG-.1,function*(){yield* all(drop(b1,.12),drop(b2,.12),bars().opacity(0,.1),good().scale(0,.1));}),
    at(tG+.1,function*(){yield* dn().opacity(1,.15);}),
    at(tDbl,function*(){yield* people(280,.4,easeOutCubic);}),
    at(cue.g2[0]+.85,function*(){yield* all(roll(1,.3,easeOutBack),slam(plus));}),
    at(tH-.05,function*(){yield* all(dn().opacity(0,.1),drop(plus,.12));}),
    at(cue.h1[0]+.72,function*(){yield* slam(e1);}),
    at(cue.h1[0]+(cue.h1[1]-cue.h1[0])*.7,function*(){yield* slam(e2);}),
    at(cue.h1[1]+.15,function*(){yield* slam(e3);yield* e3().scale(1.08,.2).to(1,.2).to(1.08,.2).to(1,.2);}),
  );
});
