/* What do other random starts do? 2,000 starts made exactly like the one in cues.py (three equal masses, random places and speeds, bound together).
gcc -O3 many.c -o many -lm && ./many        prints how many threw one out for good by a given time (video run: at about 14)
./many 1109263                               prints that start, as used in cues.py. Step shrinks when two get close. */
#include <stdio.h>
#include <math.h>
#include <stdlib.h>
typedef double D;
static void f(const D*y,D*d){for(int i=0;i<6;i++){d[i]=y[6+i];d[6+i]=0;}
 for(int i=0;i<3;i++)for(int j=i+1;j<3;j++){D x=y[2*j]-y[2*i],z=y[2*j+1]-y[2*i+1],r2=x*x+z*z,k=1/(r2*sqrt(r2));d[6+2*i]+=k*x;d[7+2*i]+=k*z;d[6+2*j]-=k*x;d[7+2*j]-=k*z;}}
#define G (drand48()*2-1)
static D EN(D*y){D K=0,P=0;for(int i=0;i<6;i++)K+=.5*y[6+i]*y[6+i];for(int i=0;i<3;i++){int j=(i+1)%3;P+=1/hypot(y[2*i]-y[2*j],y[2*i+1]-y[2*j+1]);}return K-P;}
int main(int ac,char**av){int c[5]={0},bad=0,N=2000;if(ac>1)N=1;D lim[5]={10,20,50,100,300};
 for(int a=0;a<N;a++){D y[12];srand48(ac>1?atoi(av[1]):5000000+a);for(int i=0;i<12;i++)y[i]=G;for(int q=0;q<2;q++){D *z=y+6*q,u=(z[0]+z[2]+z[4])/3,w=(z[1]+z[3]+z[5])/3;for(int i=0;i<3;i++){z[2*i]-=u;z[2*i+1]-=w;}}
  D R=0;for(int i=0;i<6;i++)R+=y[i]*y[i];R=sqrt(R/3);for(int i=0;i<6;i++)y[i]/=R;D KE=0;for(int i=0;i<6;i++)KE+=.5*y[6+i]*y[6+i];D PE=-(EN(y)-KE);D q=.05+.45*drand48();for(int i=0;i<6;i++)y[6+i]*=sqrt(q*PE/KE);
  if(ac>1){for(int i=0;i<12;i++)printf("%.17g ",y[i]);puts("");return 0;}
  D E0=EN(y),t=0;long s=0;D te=-1;
  while(t<300&&s<20000000){D m=9e9;for(int i=0;i<3;i++){int j=(i+1)%3;D d=hypot(y[2*i]-y[2*j],y[2*i+1]-y[2*j+1]);if(d<m)m=d;}
   D h=.002*pow(m,1.5);D k1[12],k2[12],k3[12],k4[12],w[12];s++;
   f(y,k1);for(int i=0;i<12;i++)w[i]=y[i]+h/2*k1[i];f(w,k2);for(int i=0;i<12;i++)w[i]=y[i]+h/2*k2[i];f(w,k3);for(int i=0;i<12;i++)w[i]=y[i]+h*k3[i];f(w,k4);for(int i=0;i<12;i++)y[i]+=h/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]);t+=h;
   /* only the planet farthest from the middle can be the one that leaves; the other two are the pair */
   int i=0;for(int j=1;j<3;j++)if(hypot(y[2*j],y[2*j+1])>hypot(y[2*i],y[2*i+1]))i=j;
   D r=hypot(y[2*i],y[2*i+1]);if(r>4){D v2=2.25*(y[6+2*i]*y[6+2*i]+y[7+2*i]*y[7+2*i]);if(.5*v2-3/(1.5*r)>0&&y[2*i]*y[6+2*i]+y[2*i+1]*y[7+2*i]>0)te=t;}
   if(te>0)break;}
  if(fabs(EN(y)-E0)>.01*fabs(E0))bad++;
  for(int k=0;k<5;k++)if(te>0&&te<lim[k])c[k]++;}
 for(int k=0;k<5;k++)printf("t<%g: %d of %d\n",lim[k],c[k],N);printf("bad energy %d\n",bad);}
