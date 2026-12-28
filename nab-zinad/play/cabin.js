'use strict';
// ===== The hunter's cabin: photographed oak and stone, light traced beforehand in three layers (fire, lamps, evening) =====
const CK='vec3(.30,.80,.25)';
SH.cab=[COMMON+`layout(location=0)in vec4 aP;layout(location=1)in vec3 aN;layout(location=2)in float aM;layout(location=3)in vec2 aU;layout(location=4)in vec3 aT;layout(location=5)in vec2 aL;layout(location=6)in vec4 aV;
uniform mat4 uVP,uM;uniform vec3 uLo,uSz;out vec3 vW,vN,vT,vV;out vec2 vU,vL;flat out float vM,vF;
void main(){vec4 p=uM*vec4(uLo+aP.xyz*uSz,1.);vW=p.xyz;vN=mat3(uM)*aN;vT=aT*2.;vU=aU*8.;vL=aL;vec3 e=aV.xyz*aV.xyz;vV=${CK}*e/(1.004-e);vM=aM;vF=aP.w>0.?1.:0.;gl_Position=uVP*p;}`,
COMMON+`uniform highp sampler2DArray uCa,uCn;uniform sampler2D uLm;uniform vec4 uK,uMan,uLp[4];uniform vec2 uRz;uniform float uIn;in vec3 vW,vN,vT,vV;in vec2 vU,vL;flat in float vM,vF;out vec4 o;
float ns(vec3 p){return texture(uNz,p).r;}
float bx(vec2 p,vec4 b,float s){vec2 a=smoothstep(b.xy-s,b.xy+s,p)*(1.-smoothstep(b.zw-s,b.zw+s,p));return a.x*a.y;}
float seg(vec3 a,vec3 b,vec4 m){vec2 d=b.xz-a.xz,q=m.xy-a.xz;float t=clamp(dot(q,d)/max(dot(d,d),1e-4),0.,1.);float y=mix(a.y,b.y,t);return length(q-d*t)+max(0.,y-m.z)*1.2;}
void main(){int M=int(vM+.5);vec3 q=vW-vec3(${3000}.,0.,0.),V=uEye-vW;float dist=length(V);V/=dist;vec2 sc=gl_FragCoord.xy/uRz-.5;float vg=1.-dot(sc,sc)*.95;float di=(h1(gl_FragCoord.xy)-.5)/170.;
 const vec3 Cf=vec3(1.,.47,.17),Cl=vec3(1.,.69,.40),Cd=vec3(.36,.56,1.);
 if(M==9){ // flames
  vec2 u=vec2(fract(vU.x)*2.-1.,1.-vU.y);float k=floor(vU.x),t=uT*.9+k*3.7,y=u.y;float n=ns(vec3(u.x*.050+k*.31,y*.040-t*.070,t*.010))*.60+ns(vec3(u.x*.125+k,y*.085-t*.135,t*.02+.4))*.40-.5;n*=1.5;float x=u.x+n*(.12+y*.85);
  float tg=.62+.30*sin(x*7.+k*2.+sin(t*1.3)*1.2)+.18*sin(x*15.-t*2.+k);float h=(1.-x*x*1.15)*tg;float f=smoothstep(0.,.50,h-y*1.05+n*.70)*smoothstep(0.,.05,y)*(1.-x*x);f=clamp(f,0.,1.);
  vec3 c=mix(vec3(1.5,.18,.012),mix(vec3(2.7,.95,.14),vec3(3.2,2.0,.75),smoothstep(.55,1.,f)),smoothstep(.12,.62,f))*f*f*.62*uK.x;c+=vec3(.02,.05,.20)*smoothstep(.16,.0,y)*(1.-u.x*u.x)*.5;o=vec4(tone(c)*uIn,0.);return;}
 if(M==11){vec2 u=vec2(fract(vU.x*.999)*2.-1.,1.-vU.y);float s=sin(uT*7.+q.x*31.+q.z*17.)*.10+sin(uT*11.3+q.x*13.)*.06;u.x+=s*u.y;float w=.72*pow(max(0.,1.-u.y),.62)*smoothstep(0.,.20,u.y);float f=smoothstep(w,w*.25,abs(u.x));vec3 c=mix(vec3(2.6,1.0,.18),vec3(3.6,2.8,1.5),f)*f;o=vec4(tone(c)*uIn,0.);return;}
 if(M==8){vec3 c=texture(uCa,vec3(vU,7.)).rgb;c*=c;o=vec4(tone(c*1.35)*vg*uIn+di,1.);return;}
 vec3 L;if(vF>.5){vec3 e=texture(uLm,vL).rgb;e*=e;L=${CK}*e/(1.004-e);}else L=vV;
 vec3 Ng=normalize(vN);if(dot(Ng,V)<0.)Ng=-Ng;
 if(M==10){float n=ns(q*.16)*.6+ns(q*.45+.3)*.4,b=smoothstep(.42,.74,n+.09*sin(uT*1.1+q.x*9.)+.05*sin(uT*2.3+q.z*13.));vec3 c=mix(vec3(.02,.016,.014),vec3(.85,.095,.004),b*b);o=vec4(tone(c*uK.x)*uIn,1.);return;}
 float ly=float(M);vec3 a=texture(uCa,vec3(vU,ly)).rgb;vec4 nm=texture(uCn,vec3(vU,ly));a*=a;a*=vT*vT;if(M==0)a=mix(vec3(dot(a,vec3(.34,.56,.10))),a,.80)*1.06;float ro=nm.b;
 vec3 dp=dFdx(vW),dq=dFdy(vW);vec2 du=dFdx(vU),dv=dFdy(vU);vec3 r1=cross(dq,Ng),r2=cross(Ng,dp),T=r1*du.x+r2*dv.x,B=r1*du.y+r2*dv.y;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));
 vec2 nx=(nm.rg*2.-1.)*(M==0?1.05:M==1?.9:M==2?1.25:M==5?.55:1.);if(M!=2&&M!=3)nx.y=-nx.y;else nx.y=-nx.y;vec3 N=normalize(Ng+(T*nx.x+B*nx.y)*iv);
 // the bright logs in the hearth
 vec3 em=vec3(0.);if(M==4&&q.z<-3.6&&abs(q.x)<.6&&q.y<.8&&q.y>.13){float n=ns(q*.17+.2);float b=smoothstep(.50,.72,n+.05*sin(uT*1.3+q.x*8.))*smoothstep(.75,.25,q.y);em=vec3(.95,.11,.005)*b*b*uK.x;}
 vec3 FP=vec3(0.,.52,-3.72),dF=FP-q;float f2=dot(dF,dF);vec3 lF=dF/sqrt(f2);vec3 lD=normalize(vec3(-.15-q.x*.05,.45,1.));if(Ng.y>.7&&q.z<.9)lD=normalize(mix(lD,vec3(.80,.46,.42),.6));
 vec3 dL=vec3(0.);float wL=0.,oL=0.,sL=0.;float e2=max(ro*ro,.02),pw=2./(e2*e2)-2.;
 for(int i=0;i<4;i++){vec3 d=uLp[i].xyz-q;float s=dot(d,d),w=uLp[i].w/(s+.05);d*=inversesqrt(s);dL+=d*w;float c=max(dot(Ng,d),0.);oL+=c*w;vec3 H=normalize(d+V);sL+=w*pow(max(dot(N,H),0.),pw)*max(dot(N,d),0.);}
 dL=normalize(dL+1e-4);
 // the hunter's shadow, thrown by the fire, the lamps and the window
 if(uMan.w>0.&&length(q.xz-uMan.xy)<4.){float s=seg(q,FP,uMan),w=.10+.10*length(q.xz-uMan.xy);L.x*=mix(1.,smoothstep(.08,.20+w,s),uMan.w*.86);float r=length((q.xz-uMan.xy)*vec2(1.,1.15));float g=1.-exp(-r*r*9.)*.62*smoothstep(.5,.0,q.y);L.y*=mix(1.,g*mix(.62,1.,smoothstep(.06,.34,seg(q,vec3(0.,2.7,-1.35),uMan))),uMan.w);L.z*=mix(1.,g*mix(.55,1.,smoothstep(.06,.34,seg(q,q+vec3(.80,.46,.42)*4.,uMan))),uMan.w);}
 float kF=(max(dot(N,lF),0.)+.22)/(max(dot(Ng,lF),0.)+.22),kL=(max(dot(N,dL),0.)+.28)/(max(dot(Ng,dL),0.)+.28),kD=(max(dot(N,lD),0.)+.40)/(max(dot(Ng,lD),0.)+.40);
 vec3 c=a*(Cf*L.x*uK.x*kF+Cl*L.y*uK.y*kL+Cd*L.z*uK.z*kD);
 if(uK.w>0.)for(int i=0;i<2;i++){vec3 d=(i==0?vec3(-2.95,.50,-3.24):vec3(-1.84,.42,-3.0))-q;float s=dot(d,d);c+=a*vec3(1.,.66,.25)*uK.w*(.35+.65*max(dot(N,d*inversesqrt(s)),0.))*1.5*exp(-s*3.2);}
 // shine
 float fr=.04+.55*pow(1.-max(dot(N,V),0.),5.);bool ir=M==3&&ro<.42||M==4&&vU.x>.5&&vU.y<.5;vec3 f0=ir?a*2.2:vec3(fr);float nd=pw*.16+.32;
 vec3 HF=normalize(lF+V);float oF=clamp(L.x*f2/(max(dot(Ng,lF),0.)+.12),0.,1.);c+=f0*Cf*uK.x*oF*nd*pow(max(dot(N,HF),0.),pw)*max(dot(N,lF),0.)/(f2+.25)*2.6;
 c+=f0*Cl*uK.y*nd*sL*clamp(L.y/(oL+.02),0.,1.);
 if(M!=5&&M!=2){vec3 R=reflect(-V,N);float bl=.05+ro*ro*1.7;vec3 am=Cl*(.030*uK.y)+Cd*.035*uK.z*max(R.z*.5+.5,0.);
  if(R.z<-.02){float t=(-4.4-q.z)/R.z;vec2 h=q.xy+R.xy*t;float s=bl*t*.35+.05;am+=Cd*uK.z*(bx(h,vec4(2.70,.05,4.14,2.28),s)*.75+bx(h,vec4(1.55,1.16,2.27,2.12),s)*.9);t=(-3.65-q.z)/R.z;h=q.xy+R.xy*t;s=bl*t*.35+.06;if(t>0.)am+=Cf*uK.x*bx(h,vec4(-.50,.12,.50,.86),s)*3.2*oF;}
  else if(R.z>.02){float t=(4.4-q.z)/R.z;vec2 h=vec2(abs(q.x+R.x*t),q.y+R.y*t);am+=Cd*uK.z*bx(h,vec4(1.6,1.,3.4,2.2),bl*t*.35+.08)*.8;}
  c+=f0*am*(1.-ro*.72)*(ir?1.:1.25);}
 o=vec4(tone(c+em)*vg*uIn+di,1.);}`];
// evening beams through the side window and the dusty warmth round the fire, added over everything
SH.cabF=[`#version 300 es
precision highp float;out vec2 vP;void main(){vP=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(vP,0.,1.);}`,
COMMON+`uniform mat4 uIV;uniform vec4 uK;uniform float uIn;in vec2 vP;out vec4 o;
void main(){vec4 z=uIV*vec4(vP,1.,1.);vec3 d=normalize(z.xyz/z.w-uEye),e=uEye-vec3(3000.,0.,0.);float j=h1(gl_FragCoord.xy);const vec3 S=vec3(.789,.454,.414);
 // only the part of the ray inside the room
 vec3 t0=(vec3(-5.3,0.,-4.4)-e)/d,t1=(vec3(5.3,3.6,4.4)-e)/d,tb=max(t0,t1);float te=min(min(tb.x,tb.y),tb.z);float s=0.;const float K=14.;
 for(float i=0.;i<K;i++){float t=(i+j)/K*te;vec3 p=e+d*t;float k=(5.3-p.x)/S.x;vec2 h=p.zy+S.zy*k;vec2 b=smoothstep(vec2(.27,1.07),vec2(.31,1.11),h)*(1.-smoothstep(vec2(1.69,2.09),vec2(1.73,2.13),h));float m=smoothstep(.02,.045,abs(h.y-1.6))*smoothstep(.02,.045,abs(abs(h.x-1.)-.25));float n=.55+.9*texture(uNz,p*.022+vec3(uT*.0008,-uT*.0005,0.)).r;s+=b.x*b.y*m*n*smoothstep(0.,1.2,p.y+.6);}
 s*=te/K;vec3 c=vec3(.34,.52,1.)*s*.050*uK.z;
 vec3 F=vec3(0.,.62,-3.35)-e;float q=dot(F,d);vec3 r=e+d*max(q,0.)-vec3(0.,.62,-3.35);c+=vec3(1.,.36,.09)*uK.x*(.050*exp(-dot(r,r)*1.6)+.030*exp(-dot(r,r)*.30));
 vec3 A=vec3(0.,2.62,-1.35)-e;q=dot(A,d);r=e+d*max(q,0.)-vec3(0.,2.62,-1.35);c+=vec3(1.,.55,.20)*uK.y*(.030*exp(-dot(r,r)*3.)+.012*exp(-dot(r,r)*.5));
 o=vec4(c*uIn,0.);}`];
const CabR={g:null,p:null,on:0,
 img:n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('cab '+n));i.src='cab/'+n}),
 async data(){if(!window.CABG)await GX.script('cab/g.js');return CabR.unpack(window.CABG)},
 async unpack(c){const[v,ix]=await Promise.all([inflate(c.v),inflate(c.i)]),n=c.nv,o=new Uint8Array(n*24),s=new Uint16Array(o.buffer);
  for(let k=0;k<24;k++){const w=k*n;for(let i=0,j=k;i<n;i++,j+=24)o[j]=v[w+i]}for(let i=1;i<n;i++){const a=i*12,b=a-12;s[a]+=s[b];s[a+1]+=s[b+1];s[a+2]+=s[b+2];const c1=i*24,d=c1-24;for(let k=6;k<24;k++)o[c1+k]+=o[d+k]}
  const m=c.ni,f=new Uint32Array(m);for(let i=0,p=0;i<m;i++)f[i]=p=p+(ix[i]|ix[m+i]<<8|ix[2*m+i]<<16|ix[3*m+i]<<24)|0;return{v:o,i:f,c}},
 load(){if(CabR.g&&CabR.g.gl===R.gl)return Promise.resolve();if(CabR.p)return CabR.p;const gl0=R.gl;return CabR.p=(async()=>{const[d,a,n,l]=await Promise.all([CabR.d||(CabR.d=await CabR.data()),CabR.img('a.webp'),CabR.img('n.webp'),CabR.img('l.jpg')]);if(R.gl!==gl0||R.gl.isContextLost())throw Error('context');CabR.g=R.cabUp(d,a,n,l);CabR.g.gl=R.gl;CabR.on=0})().finally(()=>{CabR.p=null})},
 free(){CabR.g=null;Cab.ak=null}
};
