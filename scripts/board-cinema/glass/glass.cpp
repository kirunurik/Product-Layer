/*
 * Product Layer / Freedom — deterministic procedural studio for four glass plates.
 * Analytic camera; signed-distance bevels, Fresnel/TIR, coloured transmission,
 * softbox and strip lights, and the two-tone relief from the Freedom shield.
 */
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <cstdint>
#include <vector>
#include <chrono>
extern "C" size_t WebPEncodeRGBA(const uint8_t*,int,int,int,float,uint8_t**);
extern "C" void WebPFree(void*);
using namespace std;
struct V{
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
 V operator*(float b)const{return {x*b,y*b,z*b};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 float len()const{return sqrtf(dot(*this));}
 V normal()const{return (*this)*(1/len());}
};
V white{1,1,1},black{};
float sat(float x){return clamp(x,0.f,1.f);}
float smooth(float x){x=sat(x);return x*x*(3-2*x);}
float gauss(float x){float v=x*x;return 1/(1+v*v);}
float pow5(float x){return x*x*x*x*x;}
float sq(float x){return x*x;}
float maxf(float a,float b){return a>b?a:b;}
float minf(float a,float b){return a<b?a:b;}
V mix(V a,V b,float f){return a+(b-a)*f;}
V refl(V ray,V n){return ray-n*(2*ray.dot(n));}
float halfH=.102f;
float bevel=.028f;
float space,stage,phase;
V emerald{.04f,1.f,.53f},icy{.55f,.94f,1.f},teal{.015f,.56f,.43f};
float sdf2(V p){
 float x=abs(p.x)-.705f,y=abs(p.y)-.705f;
 return (x>0&&y>0?sqrtf(x*x+y*y):maxf(x,y))-.295f;
}
float sdf(V p){
 float f=sdf2(p)+bevel,h=abs(p.z)-halfH+bevel;
 return (f>0&&h>0?sqrtf(f*f+h*h):maxf(f,h))-bevel;
}
V normal(V p){
 float x=maxf(abs(p.x)-.705f,0),y=maxf(abs(p.y)-.705f,0),h=maxf(abs(p.z)-halfH+bevel,0);
 float r=sqrtf(x*x+y*y);
 if(r<.295f-bevel+.00001f)return {0,0,copysignf(1,p.z)};
 V n{copysignf(x,p.x)/r,copysignf(y,p.y)/r,0};
 if(h<=0)return n;
 return (n*(r-.295f+bevel)+V{0,0,copysignf(h,p.z)}).normal();
}
bool intersect(V &p,V d,bool inside){
 float sign=inside?-1:1;
 if(!inside){
   float z=(copysignf(halfH,-d.z)-p.z)/d.z;
   p=p+d*maxf(z,0);
   if(abs(p.x)>1.55f||abs(p.y)>1.55f)return false;
 }
 for(int i=0;i<36;i++){
    float dist=sign*sdf(p);
    if(dist<.00005f)return true;
    p=p+d*dist;
    if(!inside&&(abs(p.z)>halfH+.0001f||dist>.72f))return false;
 }
 return false;
}
// Studio reflections. Each light has a broad penumbra and narrow luminous core.
V env(V p,V d){
 V u=d+p*.092f;
 V s=V{.08f,.12f,.19f}*(.5f+.5f*d.z);
 float a=(u.x+.21f*u.z+.67f-.5f*phase),b=(u.y-.53f*u.z-.25f);
 s=s+icy*(gauss(a*4.1f)*.92f+gauss((a+.12f)*36)*1.4f)*smooth((d.z+.38f)*2);
 s=s+V{.57f,1,.85f}*(gauss((u.x-.62f+u.z*.18f)*7)*2.5f+gauss((u.x-.67f+u.z*.18f)*85)*6)*(.4f+.6f*abs(d.z));
 s=s+V{.36f,.78f,1}*(gauss(b*8)*.83f+gauss((b+.085f)*120)*4);
 s=s+white*(gauss((u.z+.34f)*29)*1.32f+gauss((u.z-.14f)*66)*3.5f+gauss((u.z-.84f)*22)*2.0f);
 s=s+emerald*(gauss((u.z+.67f)*6)*.48f+gauss((u.z+.78f)*54)*4);
 return s;
}
float mark(V p){
 float v=sat((.515f-p.y)/1.15f),r=maxf(v-.105f,0)*1.1173f;
 float dx=(abs(p.x)-.49f*(1-.52f*r*r-.48f*r*r*r*r))*.82f;
 return maxf(maxf(dx,p.y-.515f),-.635f-p.y);
}
float corner(V p,float x,float y,float radius){
 float a=p.x-x+radius,b=y-p.y+radius;
 return (a>0&&b>0?sqrtf(a*a+b*b):maxf(a,b))-radius;
}
float F(V p){
 return minf(minf(p.x+.075f,corner(p,.49f,.257f,.127f)),minf(maxf(p.y-.045f,corner(p,.32f,-.18f,.12f)),.87f));
}
V insignia(V p,V d,V background){
 p.z-=halfH;
 V q=p+d*((.058f-p.z)/d.z);
 float m=mark(q),base=mark(p);
 if(m>.001f&&base>.09f)return background;
 if(m>0){
   float h=0, limit=1;
   if(base>0){
     float maxT=sat((.515f-p.y)/(q.y-p.y));
     if(mark(mix(p,q,maxT))>.0001f)return background*(1-.72f*gauss(base*28));
     h=maxT;
   }
   for(int i=0;i<8;i++){
     float s=.5f*(h+limit);
     if(mark(mix(p,q,s))>0)limit=s;else h=s;
   }
   V o=mix(p,q,h);
   float a=mark(o+V{.001f,0,0})-mark(o),b=mark(o+V{0,.001f,0})-mark(o);
   V n=V{a,b,.000001f}.normal();
   return env(p,refl(d,n))*.17f+emerald*(.056f+gauss((h-.70f)*20)*.8f);
 }
 float f=F(q);
 float sweep=gauss((q.x-.45f*q.y+.78f-phase*1.72f)*7);
 V shade=mix(V{.001f,.012f,.009f},V{.005f,.17f,.063f},sat(.42f+q.y-.24f*q.x));
 V enamel=mix(V{.023f,.48f,.145f},V{.30f,1.6f,.72f},sat(.52f+.6f*q.y-.48f*q.x));
 V face=f<0?enamel:shade;
 face=face+icy*(sweep*.29f+gauss((f+.006f)*184)*.42f+gauss((m+.014f)*205)*1.58f);
 face=face+env(q,{d.x,d.y,-d.z})*.03f;
 return face;
}
V sky{.002f,.007f,.008f};
V trace(V p,V d,int idx,int depth){
 if(idx>=4||idx<0||depth>4)return sky;
 p.z-=(1.5f-idx)*space;
 bool hit=intersect(p,d,false);
 float lift=(1.5f-idx)*space;
 if(!hit){
    if(d.z>0)return sky;
    return trace(p+V{0,0,lift},d,idx+1,depth);
 }
 V n=normal(p);
 float c=sat(-n.dot(d));
 float eta=1/1.49f;
 V t=d*eta+n*(eta*c-sqrtf(1-eta*eta*(1-c*c)));
 V r=refl(d,n);
 float fres=.042f+.958f*pow5(1-c);
 V surface=env(p,r)*fres*.52f;
 float catchlight=p.x+.60f*p.y+1.65f-phase*3.3f;
 float softEdge=smooth((catchlight+.12f)*54)*gauss(catchlight*3);
 surface=surface+icy*(softEdge*.097f+gauss((catchlight+.12f)*110)*.043f)*maxf(n.z,0);
 if(abs(n.z)<.99f){
   float shine=gauss((p.z-.005f)*33);
   surface=surface+mix(emerald,icy,.84f)*(shine*.015f+gauss((p.z-.014f)*320)*.03f);
 }
 // Occlusion of the softboxes by the plate just above.
 float gap=space-2*halfH;
 if(idx&&n.z>.05f){
    float mask=smooth(.5f-sdf2(p+r*(gap/maxf(r.z,.05f)))*5);
    surface=surface*(1-.93f*mask)+V{.007f,.025f,.019f}*mask;
 }
 float edge=sdf2(p);
 float side=1-abs(n.z);
 V dye=idx%2?V{.035f,.8f,.64f}:V{.025f,.96f,.43f};
 V rim=icy*(gauss((n.z-.71f)*9)*.50f+gauss((n.z+.60f)*15)*.62f);
 rim=rim+dye*(gauss((edge+.042f)*520)*1.5f+gauss((edge+.065f)*180)*.067f+gauss((edge+.06f)*22)*.032f)*maxf(n.z,0);
 rim=rim+(dye*.47f+icy*.13f)*side*(gauss((p.z-.059f)*412)*1.65f+gauss((p.z+.064f)*355)*1.4f+gauss((p.z+.038f)*258)*.28f+.006f);
 V vol{},through{1,1,1};
 V x=p;
 for(int i=0;i<4;i++){
   V last=x;
   x=x+t*.0012f;
   if(!intersect(x,t,true))break;
   float path=(last-x).len();
   V tr{expf(-path*7.4f),expf(-path*1.88f),expf(-path*3.75f)};
   float edgeCaustic=gauss((sdf2(x)+.06f)*32)*.7f+gauss((sdf2(x)+.04f)*167)*1.85f;
   float light=.023f+.17f*sat(.18f-.59f*p.x+.40f*p.y)+.65f*edgeCaustic;
   V tint=dye*light;
   vol=vol+through*(white-tr)*tint;
   through=through*tr;
   V out=normal(x);
   float dot=sat(t.dot(out));
   float k=1-1.49f*1.49f*(1-dot*dot);
   if(k>.0001f){
      V dir=t*1.49f+out*(sqrtf(k)-1.49f*dot);
      V incident=dir.z<-.17f&&idx<3?trace(x+V{0,0,lift}+dir*.001f,dir,idx+1,depth+1):env(x,dir)*.021f+sky;
      vol=vol+through*(incident*.70f+env(x,refl(t,out))*.015f);
      break;
   }
   through=through*.86f;
   t=refl(t,out);
 }
 float stripe=gauss((p.x-.61f*p.y-.90f+phase*1.68f-.26f*idx)*5);
 float stripe2=gauss((p.x+.76f*p.y+1.4f-phase*2.67f+.12f*idx)*14);
 V gleam=icy*(stripe*.038f+stripe2*.022f)*maxf(n.z,0);
 float accent=gauss((p.x+.45f*p.y+.84f-phase*1.43f+.07f*idx)*10);
 V fire=(white*.42f+emerald*.72f)*accent*gauss((p.z-.079f)*28)*gauss((edge+.016f)*23);
 V result=surface+vol*(1-fres)+rim+gleam+fire;
 if(idx==0&&n.z>.95f)result=insignia(p,d,result);
 return result;
}
uint8_t encode(float x){
 float v=sat((x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f));
 return uint8_t(255*sqrtf(v)+.5f);
}
int main(int argc,char**argv){
 int start=atoi(argv[1]),stop=atoi(argv[2]),w=atoi(argv[3]),ss=atoi(argv[4]);
 vector<uint8_t> rgba(w*w*4);
 for(int frame=start;frame<=stop;frame++){
 auto at=chrono::steady_clock::now();
 phase=frame/89.f;stage=smooth(phase);space=.24f+.385f*smooth((phase-.07f)/.89f);
 float angle=1.045f-.51f*stage,yaw=-.245f+.897f*stage;
 V cam={cosf(angle)*sinf(yaw),-cosf(angle)*cosf(yaw),sinf(angle)};
 V right={cosf(yaw),sinf(yaw),0};
 V up={-sinf(angle)*sinf(yaw),sinf(angle)*cosf(yaw),cosf(angle)};
 float size=2.86f+.81f*stage;
 #pragma omp parallel for schedule(dynamic,4) num_threads(2)
 for(int y=0;y<w;y++)for(int x=0;x<w;x++){
   V color{};int alpha=0;
   for(int i=0;i<ss;i++)for(int j=0;j<ss;j++){
     V point=right*((x+(i+.5f)/ss-w*.5f)*size/w)+up*((w*.5f-y-(j+.5f)/ss)*size/w);
     V origin=cam*10.5f;
     V dir=(point-origin).normal();
     V c=trace(origin,dir,0,0);
     if(c.x==sky.x&&c.y==sky.y&&c.z==sky.z)continue;
     alpha++;color=color+c;
   }
   if(alpha)color=color*(1.f/alpha);
   auto u=&rgba[(x+y*w)*4];
   u[0]=encode(color.x);u[1]=encode(color.y);u[2]=encode(color.z);u[3]=alpha*255/(ss*ss);
 }
 char name[300];snprintf(name,sizeof(name),"%s/%02d.webp",argv[5],frame);
 uint8_t* webp=nullptr; size_t bytes=WebPEncodeRGBA(rgba.data(),w,w,w*4,94,&webp);
 FILE* out=fopen(name,"wb");if(!out)return 1;fwrite(webp,1,bytes,out);fclose(out);WebPFree(webp);
 printf("%s %.4fs\n",name,chrono::duration<double>(chrono::steady_clock::now()-at).count());fflush(stdout);
 }
}
