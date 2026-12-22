import C from './cues.json';
import {COL,person,eo,lerp,rnd} from '../kit';
// ---- halving model
const W=920,H=680,CY=40;
export const real:number[]=[1.4e9];
for(let k=1;k<=31;k++)real.push(Math.ceil(real[k-1]/2));
export const disp=real.map(n=>Math.min(352,n));
const dirs=[1,0,1,1,0,1,0,0,1,0,1,1,0,1,0,1,0,0,1,1,0,1,0,1,1,0,1,0,1,0,1];
const surv=(k:number)=>Math.ceil(disp[k]/2);
const off=(k:number)=>dirs[k]?disp[k]-surv(k):0;
const parent=(k:number,j:number)=>off(k)+Math.min(surv(k)-1,Math.floor(j*surv(k)/disp[k+1]));
export const target:number[]=Array(32).fill(0);
for(let k=30;k>=0;k--)target[k]=parent(k,target[k+1]);
type P=[number,number,number];
const grids=disp.map(n=>{
  const cols=Math.ceil(Math.sqrt(n*W/H)),rows=Math.ceil(n/cols),s=Math.min(W/cols,H/rows,430);
  const used=Math.ceil(n/rows);
  return Array.from({length:n},(_,i):P=>[(Math.floor(i/rows)-(used-1)/2)*s,(i%rows-(rows-1)/2)*s+CY,s]);
});
export const grid0=grids[0];
// scattered full-bleed crowd
const BC=16,BR=22;
export const bleed=(i:number):P=>{
  const q=(i*145+(target[0]===0?0:((150-target[0]*145)%352+352)))%352; // permutation; target lands on slot 150
  const r=Math.floor(q/BC),cc=q%BC;
  return [(cc-(BC-1)/2)*72+(r%2?18:-18)+(rnd(i)-.5)*16,(r-(BR-1)/2)*90+(rnd(i,1)-.5)*20,82];
};
export const slot=(i:number)=>(i*145+((150-target[0]*145)%352+352))%352;
const S=C.steps;
const falls=S.map((_,k)=>{const o=off(k),n=surv(k),r:number[]=[];for(let i=0;i<disp[k];i++)if(i<o||i>=o+n)r.push(i);return r;});
export function halving(c:CanvasRenderingContext2D,t:number){
  let k=0;while(k<31&&t>=S[k])k++;
  // falling
  for(let q=Math.max(0,k-5);q<k;q++){const a=t-S[q];if(a>.95)continue;
    for(const i of falls[q]){const g=grids[q][i],r=rnd(i,q),d=a-r*.1;const u=Math.max(0,d);
      const y=g[1]-260*(.4+r)*u+2600*u*u;if(y>1050)continue;
      person(c,g[0]+(rnd(i,q+50)-.5)*420*u,y,g[2],COL.coral,(rnd(i,q+9)-.5)*7*u);}
  }
  const n=disp[k],G=grids[k];
  const gap=k<31&&k>0?S[k]-S[k-1]:.6;const dl=Math.min(.22,gap*.25),du=Math.min(.42,gap*.65);
  const p=k?eo((t-S[k-1]-dl)/du):1;
  const T0=target[k];
  for(let j=0;j<=n;j++){const i=j===n?T0:j;if(j===T0)continue;
    let [x,y,s]=G[i];
    if(k&&p<1){const o=grids[k-1][parent(k-1,i)];x=lerp(o[0],x,p);y=lerp(o[1],y,p);s=lerp(o[2],s,p);}
    if(i===T0)person(c,x,y,s*(n>60?1.7:n>8?1.2:1),COL.yellow);else person(c,x,y,s*.96,COL.cream);
  }
  return k;
}
