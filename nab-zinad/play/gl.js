'use strict';
// ===== WebGL helpers, maths, noise and shaders =====
const $=i=>document.getElementById(i),PI=Math.PI,TAU=PI*2;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},wrapA=a=>((a+PI)%TAU+TAU)%TAU-PI;
const rng=s=>{s=s>>>0||1;return()=>{s=s+0x6D2B79F5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const V3={add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len:a=>Math.hypot(a[0],a[1],a[2]),nrm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},crs:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix:(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)],dist:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
const M4={mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return o},
 look(e,t,up=[0,1,0]){const z=V3.nrm(V3.sub(e,t)),x=V3.nrm(V3.crs(up,z)),y=V3.crs(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V3.dot(x,e),-V3.dot(y,e),-V3.dot(z,e),1])},
 persp(f,a,n,r){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])},
 orth(s,n,f){return new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])},
 rot(ax,a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array(ax===0?[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]:ax===1?[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]:[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},
 tr(x,y,z,s=1){return new Float32Array([s,0,0,0,0,s,0,0,0,0,s,0,x,y,z,1])},
 inv(m){const a=[];for(let r=0;r<4;r++){a.push([]);for(let c=0;c<8;c++)a[r].push(c<4?m[c*4+r]:+(c-4===r))}for(let i=0;i<4;i++){let p=i;for(let r=i;r<4;r++)if(Math.abs(a[r][i])>Math.abs(a[p][i]))p=r;[a[i],a[p]]=[a[p],a[i]];const d=a[i][i];for(let c=0;c<8;c++)a[i][c]/=d;for(let r=0;r<4;r++)if(r!==i){const k=a[r][i];for(let c=0;c<8;c++)a[r][c]-=k*a[i][c]}}const o=new Float32Array(16);for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[c*4+r]=a[r][c+4];return o},
 pt(m,p,w=1){return[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]*w)}};
// value noise on a wrapped lattice
const makeNoise=seed=>{const r=rng(seed),T=new Float32Array(65536);for(let i=0;i<65536;i++)T[i]=r();
 const n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=i&255,b=a+1&255,c=(j&255)<<8,d=(j+1&255)<<8,p=T[a+c],q=T[b+c],s=T[a+d],t=T[b+d];return p+(q-p)*u+(s-p+(p-q-s+t)*u)*v};
 const f=(x,y,o)=>{let s=0,a=.5,m=0;for(let k=0;k<o;k++){s+=a*n(x,y);m+=a;x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s/m};return{n,f}};
// mesh decoding: base64 -> inflate -> undo byte split and deltas
const inflate=async s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())};
const decodeMesh=async m=>{const[a,b]=await Promise.all([inflate(m.v),inflate(m.i)]),n=m.nv,o=new Uint8Array(n*24),s16=new Int16Array(o.buffer);for(let k=0;k<24;k++)for(let i=0,j=k*n;i<n;i++)o[i*24+k]=a[j+i];
 for(let i=1;i<n;i++){for(let k=0;k<3;k++)s16[i*12+k]+=s16[(i-1)*12+k];for(let k=6;k<24;k++)o[i*24+k]+=o[(i-1)*24+k]}
 const ix=new Uint16Array(m.n);for(let i=0,p=0;i<m.n;i++)ix[i]=p=p+(b[i]|b[m.n+i]<<8)&65535;return{v:o,i:ix,n:m.n,nb:m.nb||m.n}};

const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2D;precision highp sampler2DShadow;
`;
const COMMON=HEAD+`
uniform vec3 uSun,uSunC,uSky,uGnd,uEye;uniform vec4 uFog;uniform float uT,uSnow,uExp,uTh;uniform sampler2D uEnv,uHt,uMap,uN2;uniform sampler3D uNz;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
uniform float uFl;float grain(){return .5;}vec3 tone(vec3 c){c*=uExp*(1.+uFl);if(uTh>1.5){float l=dot(c,vec3(.40,.50,.10))*7.5;l=l/(l+.62);float g=grain();return vec3(.055,.10,.05)+vec3(.20,1.02,.30)*(l*.92+(g-.5)*.10)+vec3(.55,.1,.45)*l*l*l*l;}if(uTh>.5){float l=dot(c,vec3(.3,.6,.1));l=l/(l+.55);return vec3(.06,.09,.14)+l*vec3(.34,.40,.46);}c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.08);return clamp(mix(c,c*c*(3.-2.*c),.42),0.,1.);}
vec2 eq(vec3 d){return vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);}
vec3 env(vec3 d,float l){vec3 c=textureLod(uEnv,eq(d),l).rgb;return c*c*3.;}
uniform float uCs,uWet,uSand,uWl,uFlw;uniform vec4 uBn;
float sandK(vec2 p,float y,float n){return uSand>.75?1.:uSand>.25?smoothstep(4.2,2.0,y+(n-.5)*2.4):0.;}
float burnK(vec2 p){if(uBn.w<=0.)return 0.;float n=textureLod(uN2,p*.021,1.).r*14.+textureLod(uN2,p*.13,0.).r*4.;float side=abs(dot(p,vec2(-uBn.y,uBn.x))-uBn.w);return smoothstep(1.5,-1.5,dot(p,uBn.xy)-uBn.z+n-9.);}
float cloudSh(vec3 w){return uCs<=.12?1.:mix(1.,smoothstep(.34,.60,textureLod(uN2,w.xz*.00115+vec2(uT*.0021,uT*.0009),2.).r),uCs);}
uniform vec4 uTor;uniform vec3 uTorC;vec3 gW=vec3(1e5);vec3 hemi(vec3 n){vec3 h=mix(uGnd,uSky,n.y*.5+.5);if(uTor.w>0.){vec3 d=uTor.xyz-gW;float q=dot(d,d);h+=uTorC*uTor.w*clamp(dot(n,d)*inversesqrt(q+.02)*.72+.28,0.,1.)/(1.+q*.050)*smoothstep(1500.,250.,q);}return h;}
vec3 fog(vec3 c,vec3 w){vec3 v=w-uEye;float d=length(v);v/=d;float f=1.-exp(-pow(max(d-uFog.z,0.)*uFog.x,1.35));float m=uFog.y*(1.-exp(-max(d-uFog.z*.5,0.)*.012))*exp(-max(w.y,0.)*.055);f=clamp(f+m*(1.-f),0.,uFog.w);return f<.004?c:mix(c,env(normalize(vec3(v.x,clamp(v.y,.015,.10),v.z)),5.),f);}
float HT(vec2 p){vec2 q=clamp((p+1024.)*.5,vec2(0),vec2(1022.99));ivec2 i=ivec2(q);vec2 f=q-vec2(i);return mix(mix(texelFetch(uHt,i,0).r,texelFetch(uHt,i+ivec2(1,0),0).r,f.x),mix(texelFetch(uHt,i+ivec2(0,1),0).r,texelFetch(uHt,i+ivec2(1),0).r,f.x),f.y);}
vec4 MP(vec2 p){return textureLod(uMap,(p+1025.)/2048.,0.);}vec2 nm2(vec2 e){e=e*2.-1.;return e*abs(e);}
`;
const SHADOW=`uniform sampler2DShadow uSh,uSh2;uniform mat4 uL,uL2;

#ifdef LITE
float shadowV0(vec3 w,float b){float far=1.-MP(w.xz).b;vec3 s=(uL2*vec4(w,1.)).xyz*.5+.5;vec2 e=abs(s.xy-.5);float edge=smoothstep(.36,.49,max(e.x,e.y));return edge>=1.||s.z>.999?far:mix(textureLod(uSh2,vec3(s.xy,s.z-b*.6),0.),far,edge);}
float shadowV(vec3 w,float b){return shadowV0(w,b);}
float shadow0(vec3 w,float b,vec2 fc){return shadowV0(w,b);}
float shadow(vec3 w,float b,vec2 fc){return shadowV0(w,b);}
#else
#ifdef FINE
#define SA 14
#define SB 9
#else
#define SA 6
#define SB 4
#endif
float shadowV0(vec3 w,float b){float far=1.-MP(w.xz).b;vec3 s=(uL*vec4(w,1.)).xyz*.5+.5;vec2 e=abs(s.xy-.5);float edge=smoothstep(.40,.49,max(e.x,e.y));if(edge<1.&&s.z<.999)far=mix(textureLod(uSh,vec3(s.xy,s.z-b),0.),far,edge);
s=(uL2*vec4(w,1.)).xyz*.5+.5;e=abs(s.xy-.5);edge=smoothstep(.40,.49,max(e.x,e.y));return edge>=1.?far:mix(textureLod(uSh2,vec3(s.xy,s.z-b*.5),0.),far,edge);}
float shadowV(vec3 w,float b){return shadowV0(w,b)*cloudSh(w);}
float shadow0(vec3 w,float b,vec2 fc){float a=h1(fc)*6.28;mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 s=(uL2*vec4(w,1.)).xyz*.5+.5;vec2 e=abs(s.xy-.5);float ed=smoothstep(.42,.49,max(e.x,e.y)),n=0.,f=0.;
if(ed<1.){for(int i=0;i<SA;i++){float k=float(i);vec2 o=m*(vec2(cos(k*2.4),sin(k*2.4))*sqrt((k+.5)/float(SA))*.0016);n+=textureLod(uSh2,vec3(s.xy+o,s.z-b*.45),0.);}n/=float(SA);if(ed<=0.)return n;}
f=1.-MP(w.xz).b;s=(uL*vec4(w,1.)).xyz*.5+.5;e=abs(s.xy-.5);float eg=smoothstep(.40,.49,max(e.x,e.y));if(eg<1.&&s.z<.999){float r=0.;for(int i=0;i<SB;i++){float k=float(i);vec2 o=m*(vec2(cos(k*2.4),sin(k*2.4))*sqrt((k+.5)/float(SB))*.0010);r+=textureLod(uSh,vec3(s.xy+o,s.z-b),0.);}f=mix(r/float(SB),f,eg);}return mix(n,f,ed);}
float shadow(vec3 w,float b,vec2 fc){return shadow0(w,b,fc)*cloudSh(w);}
#endif
`;
const VIN=`layout(location=0)in vec3 aP;layout(location=1)in vec2 aF;layout(location=2)in vec3 aN;layout(location=3)in float aM;layout(location=4)in vec3 aT;layout(location=5)in float aG;layout(location=6)in vec3 aC;layout(location=7)in float aU;layout(location=8)in vec4 aW;
`;
const MOVE=`uniform vec3 uHP,uNP,uHead,uHip[4],uKn[4],uFt[4],uLeg[4];uniform vec2 uNeck,uEar;uniform float uTail,uBr,uSc,uSpn;uniform mat4 uM;
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
void bend(inout vec3 p,inout vec3 n,inout vec3 t,vec3 v,mat3 m){p=v+m*(p-v);n=m*n;t=m*t;}
void pose(inout vec3 p,inout vec3 n,inout vec3 t){vec3 r=p;int g=int(aG+.5)-1;
 if(g>=0){float w3=smoothstep(uFt[g].z,-uFt[g].z,r.y-uFt[g].y)*step(.9,aU);bend(p,n,t,vec3(uFt[g].xy,uKn[g].z),rz(uLeg[g].z*w3));bend(p,n,t,uKn[g],rz(uLeg[g].y*aW.z));bend(p,n,t,uHip[g],rz(uLeg[g].x*aU));}
 if(int(aM+.5)==5){float s=sign(r.z);bend(p,n,t,vec3(uHP.xy,0)+(r-vec3(uHP.xy,0))*vec3(0,.3,.5),ry(-s*(s>0.?uEar.x:uEar.y)*.6));}
 bend(p,n,t,uHP,ry(uHead.x*aW.x)*rz(uHead.y*aW.x)*rx(uHead.z*aW.x));bend(p,n,t,uNP,ry(uNeck.x*aW.y)*rz(uNeck.y*aW.y));
 if(g<0){float b=uBr*(1.-aW.y)*(1.-aW.w);p+=n*b*.006;p.z+=uTail*aW.w*.05;}
 if(uSpn!=0.)bend(p,n,t,vec3(0,uHip[2].y,0),rz(uSpn*clamp(r.x*1.5,-1.,1.)));p=(uM*vec4(p,1.)).xyz;n=normalize(mat3(uM)*n);t=mat3(uM)*t/uSc;}
`;
const SH={};
const SKP=`float skh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 skv(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,h=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(skh(i+g),skh(i+g+17.3));float d=length(g+o-f);if(d<a){b=a;a=d;h=o.x;}else if(d<b)b=d;}return vec3(a,b,h);}
vec2 skin(float p,vec2 q,vec3 r){
 if(p<1.5){vec2 u=q*vec2(46.,58.);float w=0.,e=0.;for(int i=0;i<2;i++){float s=float(i);vec2 v=vec2(u.x*.5+s*.5,u.y*.5+s*.5);vec2 c=fract(v)-.5;float d=length(c*vec2(1.,1.25)+vec2(.16,0.));w=max(w,smoothstep(.52,.10,d));e=max(e,smoothstep(.06,.0,abs(d-.47)));}return vec2(1.-w,e);}
 if(p<2.5){vec3 v=skv(q*vec2(17.,21.)+texture(uNz,r*.8).r*1.4),w=skv(q*vec2(46.,52.));float e=smoothstep(.13,.02,v.y-v.x);return vec2(smoothstep(.2,.8,v.z)*.8+.2*w.z,max(e,.45*smoothstep(.09,.01,w.y-w.x)));}
 if(p<3.5){float n=texture(uNz,r*1.4).r,m=texture(uNz,r*3.7+.4).r;float d=abs(n*.68+m*.32-.5);return vec2(smoothstep(.16,.02,d)*.8,smoothstep(.040,.004,d));}
 if(p<4.5){float n=texture(uNz,r*1.1).r,m=texture(uNz,r*2.9+.2).r;vec2 u=q*95.,i=floor(u);float h=skh(i),s=step(.955,h)*smoothstep(.42,.0,length(fract(u)-.5))*1.4;vec2 u2=q*38.,j=floor(u2);s+=step(.96,skh(j+3.))*smoothstep(.30,.0,length(fract(u2)-.5))*1.6;return vec2(smoothstep(.42,.66,n*.7+m*.3),s+smoothstep(.60,.80,n)*.22);}
 if(p<5.5){vec2 u=abs(fract(q*vec2(15.,15.))-.5);float a=max(u.x,u.y),b=(u.x+u.y)*.7071,s=min(a,b),t=max(a,b);float l=smoothstep(.022,.006,abs(s-.27))+smoothstep(.022,.006,abs(t-.43))*.9+smoothstep(.10,.07,length(u))+smoothstep(.02,.005,abs(length(u)-.15));return vec2(min(l,1.),min(l,1.)*.8);}
 if(p<6.5){float n=texture(uNz,r*1.6).r,m=texture(uNz,r*4.).r,s=sin(q.x*62.+q.y*24.+n*5.5+m*1.1);float k=smoothstep(.05,.25,s);return vec2(k,smoothstep(.12,.0,abs(s-.15))*.8);}
 float n=texture(uNz,r*vec3(.45,.9,.9)).r*.86+texture(uNz,r*1.5+.3).r*.14;float f=abs(fract(n*9.+q.x*2.)-.5)*2.;return vec2(smoothstep(.3,.7,f),smoothstep(.14,.0,abs(f-.5))*.55);}
`;
SH.anim=[COMMON+VIN+MOVE+`uniform mat4 uVP;uniform float uShell,uN;out vec3 vW,vR,vN,vT,vRT,vC,vQ;out float vA,vH,vF;flat out int vM;
void main(){vQ=vec3(aN.y,aW.y,aW.w);vec3 r=aP*2.7305833,n=normalize(aN),t=aT;float h=uShell<0.?float(gl_InstanceID+1)/uN:0.,L=aF.x*.1;vR=r;vRT=t;vec3 p=r+normalize(n+vec3(0,-.10,0)*h)*L*h*.62+t*L*h*h*.75;pose(p,n,t);vW=p;vN=n;vT=t;vC=aC*aC;vA=aF.y;vH=h;vF=L;vM=int(aM+.5);gl_Position=uVP*vec4(p,1.);}`,
COMMON+SHADOW+`uniform vec4 uEyeP,uWd[3];uniform float uBlink,uDead,uGlow;uniform vec4 uPt,uJk;uniform vec3 uPc,uTint,uJb,uJe;in vec3 vW,vR,vN,vT,vRT,vC,vQ;in float vA,vH,vF;flat in int vM;out vec4 o;
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),h=h2(i+g);float d=length(g+.15+.7*h-f);if(d<a){b=a;a=d;id=h.x;}else b=min(b,d);}return vec3(a,b,id);}
float ns(vec3 p){return texture(uNz,p).r;}
vec3 coat(vec3 c,vec3 p){int k=int(uPt.x+.5);if(k==0||k==8)return c;float up=smoothstep(-.80,-.35,vQ.x),sg=p.z>0.?0.:17.3,n=ns(p*.13)-.5,n2=ns(p*.33+.4)-.5;float leg=smoothstep(uPt.z,uPt.z*.80,p.y)*(1.-vQ.z),hd=smoothstep(uPt.w-.04,uPt.w+.06,p.x)*step(.55,p.y);vec2 q=vec2(p.x,p.y+abs(p.z)*.55);
 if(k==1){vec3 us=vec3(p.x+n*.16+(p.y-.7)*.10*sign(n),p.y*1.05+n*.05,length(vec2(p.x-.98,(p.y-.96)*1.25))*1.05+n*.03);vec3 f=abs(fract(us*uPt.y+n2*.55)-.5)*2.;float w=.30+.34*n2+.10*smoothstep(.6,1.,p.y);vec3 ww=w*vec3(.85,.62,.62);vec3 mm=smoothstep(ww,ww-.13,f);float m=mix(mix(mm.x,mm.y,leg),mm.z,hd)*smoothstep(.30,.44,ns(p*.21+.7)+.12*smoothstep(.6,.95,p.y))*mix(.6,1.,up);m*=1.-hd*smoothstep(.95,1.0,p.x);return mix(c,uPc*.6,m*.96);}
 if(k==5){vec4 us=vec4(p.x+n*.10+max(0.,-p.x-.25)*(p.y-1.0)*1.3,p.y*1.35,(p.x*.62+p.y*.62)*1.05,length(vec2(p.x-1.26,(p.y-1.36)*1.35))*1.35);vec4 f=smoothstep(vec4(.54),vec4(.44),abs(fract(us*uPt.y+n2*.12)-.5)*2.);float m=mix(mix(mix(f.x,f.y,leg),f.z,smoothstep(.35,.65,vQ.y)),f.w,hd)*mix(.25,1.,up);m*=1.-hd*smoothstep(1.17,1.24,p.x);return mix(c,uPc,m*.96);}
 if(k==2){vec3 v=cell(q*uPt.y+n*.7+sg);float sm=max(leg,max(hd,vQ.z)),r=mix(.40,.24,sm);float ring=smoothstep(r+.07,r-.02,v.x)*(1.-smoothstep(r-.13,r-.20,v.x)*(1.-sm));ring*=mix(smoothstep(.32,.44,ns(p*.9+v.z)),1.,sm);float in_=smoothstep(r,r-.1,v.x)*(1.-sm);if(sm>.3){vec3 w=cell(q*uPt.y*1.75+sg+4.);ring=mix(ring,smoothstep(.36,.26,w.x),smoothstep(.3,.7,sm));}c=mix(c,c*vec3(.80,.70,.58),in_*.8);return mix(c,uPc,ring*.94*(1.-hd*smoothstep(.93,.99,p.x)));}
 if(k==4){vec3 v=cell(q*uPt.y+n*.5+sg);float m=smoothstep(.33+.10*v.z,.21+.10*v.z,v.x)*mix(.35,1.,up)*(1.-hd*smoothstep(.0,.10,p.x-uPt.w-.10));return mix(c,uPc,m*.92);}
 if(k==3){vec2 g=vec2(p.x*1.05-p.y*.12,p.y*.86)*uPt.y+n*.25+sg;g*=mix(1.,1.7,max(leg,0.));vec3 v=cell(g);float m=smoothstep(.05,.13,v.y-v.x)*mix(.15,1.,up)*(1.-smoothstep(2.26,2.34,p.y))*smoothstep(.30,.62,p.y);vec3 b=mix(uPc,uPc*vec3(1.45,1.3,1.15),smoothstep(.1,.5,v.x));return mix(c,b*(.85+.35*v.z),m*.95);}
 if(k==6){vec3 v=cell(q*13.+sg);float m=smoothstep(.27,.17,v.x)*step(.25,v.z)*smoothstep(.72,.82,p.y)*smoothstep(1.17,1.10,p.y)*smoothstep(.44,.36,p.x)*up;return mix(c,uPc,m*.85);}
 if(k==7){float a=ns(p*.075+.2+sg)+n2*.25;float m=smoothstep(.55,.60,a)*(1.-hd*.7);c=mix(c,vec3(.30,.165,.06),smoothstep(.40,.36,a)*(1.-hd));return mix(c,uPc,m);}
 return c;}
float hair(vec3 p,vec3 t){float s=0.;for(int i=-2;i<=2;i++)s+=texture(uNz,(p+t*float(i)*.0030)*7.5).r;return clamp((s/5.-.5)*2.5+.5,0.,1.);}
${SKP}void main(){vec3 N=normalize(vN),V=normalize(uEye-vW),T=normalize(vT-N*dot(vT,N)+1e-4);float ao=vA;vec3 col=vC,c;vec3 jem=vec3(0.);
 float wet=0.;for(int i=0;i<3;i++)if(uWd[i].w>0.){vec3 q=vR-uWd[i].xyz;if(q.y<0.)q.y*=.30;float n=texture(uNz,vR*3.).r;wet=max(wet,smoothstep(uWd[i].w,uWd[i].w*.35,length(q)+(n-.5)*uWd[i].w*.9));}
 float a=1.;vec3 Hv=normalize(uSun+V);if(vM==0||vM==6){col=coat(col,vR);if(uTint.x>=0.)col=mix(col,uTint*(.35+1.6*dot(col,vec3(.4,.45,.15))),.80);if(uJk.w>0.&&vR.y<1.535&&vR.y>.99){float lu=dot(col,vec3(.33));if(uJk.w>1.5){vec2 h=skin(uJk.w-1.,vec2(vR.z+vR.x*.6,vR.y)*.30,vR*.30);col=mix(uJk.rgb,uJb,h.x)*(.62+1.7*lu);jem=uJe*h.y*(.75+.35*sin(uT*2.2-vR.y*9.));}else col=uJk.rgb*(.55+1.8*lu);}}
 if(vM==0||vM==5){float H=hair(vR,normalize(vRT+1e-4));if(vH>0.){if(vF<.0014)discard;a=smoothstep(vH-.12,vH+.14,H*1.08);if(a<.08)discard;}
  float cp=texture(uNz,vR*1.1+vec3(.3)).r;float hs=step(.0012,vF);vec3 B=cross(N,T);if(vH==0.)N=normalize(N+B*(H-.5)*.55*hs);
  col*=mix(1.,mix(.62,1.22,H)*mix(.74,1.12,vH),hs)*(.80+.40*cp);col=mix(col,vec3(.10,.004,.003)*(.6+H),wet*.9);
  col=mix(col,vec3(.62,.66,.70),uSnow*smoothstep(.55,.95,N.y)*smoothstep(.35,.7,H)*.45);
  float nl=dot(N,uSun),sh=shadow(vW+N*.02,.0010,gl_FragCoord.xy),dif=clamp((nl+.22)/1.22,0.,1.),th=dot(T,normalize(Hv+N*(.18+(H-.5)*.25))),sp=pow(sqrt(max(1.-th*th,0.)),mix(42.,90.,wet))*smoothstep(-.1,.4,nl),rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
  c=col*(uSunC*dif*sh+hemi(N)*ao*ao*1.05+uGnd*.5*clamp(-N.y,0.,1.)*ao)+uSunC*sp*sh*(.07+wet*.12)*(col+.12)*hs+rim*(col*.8+.04)*(hemi(N)*.8*ao+uSunC*.32*sh*clamp(dot(-V,uSun)*.6+.5,0.,1.));
  if(vM==5)c+=col*vec3(1.,.42,.22)*uSunC*.18*clamp(-nl,0.,1.);c+=jem;
 }else{float sh=shadow(vW+N*.015,.0010,gl_FragCoord.xy),nl=clamp(dot(N,uSun),0.,1.);
  if(vM==6){vec3 g=vec3(0);float cr;if(uPt.x>7.5){vec3 v=cell(vec2(vR.x*26.,(vR.y+abs(vR.z))*30.));cr=smoothstep(.02,.16,v.y-v.x);g=vec3(v.x-.35,0,v.z-.5)*.9;}else{vec3 v=cell(vec2(vR.x+vR.z*.6,vR.y+vR.z*.4)*vec2(17.,13.)+texture(uNz,vR*.4).r*1.6),v2=cell(vec2(vR.x-vR.z*.7,vR.y)*vec2(48.,38.));cr=min(smoothstep(-.02,.10,v.y-v.x)*.5+.5,smoothstep(-.04,.14,v2.y-v2.x)*.45+.55);g=(vec3(texture(uNz,vR*.9).r,texture(uNz,vR*.9+.37).r,texture(uNz,vR*.9+.71).r)-.5)*.40+(1.-cr)*.45*vec3(v.z-.5,.3,v2.z-.5);}
   N=normalize(N+g*.55);nl=clamp(dot(N,uSun),0.,1.);col*=(.62+.55*cr)*(.92+.16*texture(uNz,vR*.13).r);col=mix(col,vec3(.12,.004,.003),wet*.9);float gl=(uPt.x>7.5?.11:.035)+wet*.2;
   c=col*(uSunC*nl*sh+hemi(N)*ao*ao)+uGnd*col*.6*clamp(-N.y,0.,1.)*ao+uSunC*sh*gl*pow(clamp(dot(N,Hv),0.,1.),uPt.x>7.5?46.:16.)+hemi(reflect(-V,N))*gl*.6*ao;}
  else if(vM==2){vec3 q=vec3(vR.xy-uEyeP.xy,abs(vR.z)-uEyeP.z)/uEyeP.w;vec2 e=vec2(q.x*.95-q.y*.4,q.y*.92+q.x*.4)-vec2(.10,0);float pd=length(e*vec2(.85,1.45)),ir=length(e);vec3 iris=vC;if(iris.x>.12)pd=length(e)*1.9;col=mix(vec3(.004),iris,smoothstep(.55,.72,pd));col=mix(col,vec3(.02,.013,.01),smoothstep(.72,.86,ir));if(vC.z>.9){vec2 h=vec2(q.z,q.y);float hr=length(h),ld=.27*sqrt(max(1.-h.x*h.x*1.7,0.));col=mix(vec3(.004),vec3(vC.xy,vC.y*.45)*(.6+hr),smoothstep(.13,.16,hr));col=mix(col,vec3(.46,.42,.39)*(1.-.45*smoothstep(.3,.7,abs(h.x)))*(1.-.45*smoothstep(ld*.2,ld,h.y)),smoothstep(.33,.38,hr));float up=smoothstep(ld-.05,ld,h.y),dn=smoothstep(ld*.85-.03,ld*.85+.03,-h.y);col=mix(col,vec3(.38,.215,.140),max(dn,smoothstep(ld+.05,ld+.14,h.y)));col=mix(col,vec3(.02,.012,.01),up*(1.-smoothstep(ld+.05,ld+.14,h.y)));}
   vec3 R=reflect(-V,N);float f=.035+.75*pow(1.-clamp(dot(N,V),0.,1.),5.);c=col*(uSunC*nl*sh+hemi(N))+env(R,4.)*f*(1.-uDead*.6)+uSunC*pow(clamp(dot(N,Hv),0.,1.),900.)*5.*sh*(1.-uDead);c+=vec3(.9,.8,.35)*uGlow*smoothstep(.75,.1,ir)*pow(clamp(dot(N,V),0.,1.),2.);
   if(q.y>1.1-uBlink*2.3)c=(vC.z>.9?vec3(.36,.205,.135):vec3(.10,.065,.04))*(uSunC*nl*sh+hemi(N));}
  else{float g=texture(uNz,vR*(vM==1?4.:9.)).r;vec3 gg=vec3(g,texture(uNz,vR*5.+.37).r,texture(uNz,vR*5.+.71).r)-.5;N=normalize(N+gg*(vM==4?.22:.5));nl=clamp(dot(N,uSun),0.,1.);col*=.7+.6*g;float ks=vM==4?.09:.045;
   c=col*(uSunC*nl*sh+hemi(N)*ao)+uSunC*sh*ks*pow(clamp(dot(N,Hv),0.,1.),vM==4?70.:24.)+hemi(reflect(-V,N))*ks*(.5+2.*pow(1.-clamp(dot(N,V),0.,1.),4.))*ao;}}
 o=vec4(tone(fog(c,vW)),a);if(uTh>.5){float q=.55+.45*clamp(dot(N,V),0.,1.);float w=mix(1.,.35,uDead);o.rgb=uTh>1.5?o.rgb+vec3(.05,.30,.09)*(.35+.65*pow(1.-clamp(dot(N,V),0.,1.),2.)):mix(vec3(.75,.12,.02),vec3(1.,.93,.55),q*q*ao)*w+.05;}}`];
SH.animD=[COMMON+VIN+MOVE+`uniform mat4 uVP;void main(){vec3 p=aP*2.7305833,n=normalize(aN),t=aT;p+=n*aF.x*.03;pose(p,n,t);gl_Position=uVP*vec4(p,1.);}`,HEAD+`void main(){}`];
SH.terr=[COMMON+`layout(location=0)in vec3 aQ;uniform mat4 uVP;uniform vec3 uCh;out vec3 vW;void main(){vec2 p=uCh.xy+aQ.xy*64.;vW=vec3(p.x,HT(p)-aQ.z*uCh.z,p.y);gl_Position=uVP*vec4(vW,1.);}`,
COMMON+SHADOW+`uniform sampler2D uPth;uniform vec3 uGa,uGb,uLit,uDry;in vec3 vW;out vec4 o;
void main(){vec4 m=MP(vW.xz);vec2 nx=nm2(m.xy);vec2 wp=(texture(uN2,vW.xz*.31).ba-.5)*.62;vec3 N=normalize(vec3(nx.x,sqrt(max(1.-dot(nx,nx),.05)),nx.y));float d=length(vW-uEye);
 vec4 a=texture(uN2,(vW.xz+wp)*.9),b=texture(uN2,mat2(.8,.6,-.6,.8)*vW.xz*.061),c0=texture(uN2,vW.xz*.0071);float fine=texture(uN2,mat2(.71,.71,-.71,.71)*(vW.xz+wp*.4)*4.1).g;
 float wet=smoothstep(1.3,.15,vW.y-uWl+(b.r-.5)*.9);float slope=smoothstep(.80,.66,N.y+(b.r-.5)*.16);float lit=smoothstep(.35,.75,m.a+(b.r-.5)*.5);
 a=mix(a,b,smoothstep(12.,60.,d)*.8);vec3 grass=mix(mix(uGa,uGb,mix(.5,smoothstep(.35,.65,b.r*.55+c0.r*.45),mix(1.,.42,smoothstep(40.,140.,d)))),uLit*1.2,.13+.12*fine)*(.50+.55*a.r+.35*fine);vec3 dirt=mix(vec3(.105,.075,.045),vec3(.165,.120,.072),a.r)*(.55+.8*fine);
 vec3 litc=mix(uLit*.55,uLit,smoothstep(.35,.7,fine))*(.45+.85*a.r);float bare=smoothstep(.64,.76,a.r*.35+b.r*.65);
 {float mv=c0.g*.6+b.r*.4;grass*=mix(.80,1.16,smoothstep(.34,.66,mv));grass=mix(grass,uDry*(.42+.4*a.r),smoothstep(.56,.74,c0.g*.5+mv*.5)*.42);}vec3 c=mix(grass,dirt,bare*.7);c=mix(c,litc,lit*.85);
 float rw=smoothstep(.35,.65,abs(N.x)/(abs(N.x)+abs(N.z)+.01));vec4 r=mix(texture(uN2,vW.xy*vec2(1.,1.3)*.031),texture(uN2,vW.zy*vec2(1.,1.3)*.031),rw),r2=mix(texture(uN2,vW.xy*.35),texture(uN2,vW.zy*.35),rw);vec3 rock=mix(vec3(.12,.115,.105),vec3(.30,.285,.26),r.r*.6+r2.r*.4)*(.5+.8*r2.g);vec3 rN=vec3(0);if(slope>.01){float u=mix(vW.x,vW.z,rw);vec4 bg=texture(uN2,vec2(u*.013,vW.y*.020));float yy=vW.y+(bg.r-.5)*9.+u*.06;vec4 st=texture(uN2,vec2(u*.004+.3,yy*.072)),cr=mix(texture(uN2,vec2(u*.031+bg.g*.30,vW.y*.0085)),texture(uN2,vec2(u*.0113+.6,vW.y*.004+bg.r*.2)),.45);
  float lay=smoothstep(.30,.68,mix(st.r,bg.b,.35)),cre=smoothstep(.44,.30,cr.r)*.8,led=smoothstep(.56,.68,st.g);rock=mix(vec3(.105,.098,.090),vec3(.36,.325,.275),lay*.55+r.r*.30+r2.r*.22)*(.55+.55*r2.g+.12);rock=mix(rock,rock*vec3(1.22,.92,.66),smoothstep(.45,.75,bg.g)*.6);rock*=mix(1.,.34,cre);rock=mix(rock,mix(uGa,uGb,.4)*(.5+.7*r2.g),led*smoothstep(.12,.42,N.y)*.85);rock=mix(rock,vec3(.05,.05,.045),smoothstep(.62,.80,bg.r)*.35);
  vec2 q=(r.ba-.5)*1.0+(r2.ba-.5)*1.3*(1.-smoothstep(60.,240.,d))+(cr.ba-.5)*1.5+vec2(0.,(st.a-.5)*1.7);rN=-(mix(vec3(1,0,0),vec3(0,0,1),rw)*q.x+vec3(0,1,0)*q.y)*slope;}c=mix(c,rock,slope);
 {float nr=1.-smoothstep(6.,26.,d);if(nr>0.){vec4 q=texture(uN2,mat2(.92,.39,-.39,.92)*(vW.xz+wp)*2.3),q2=texture(uN2,mat2(.6,.8,-.8,.6)*(vW.xz+wp*1.4)*1.37);float lf=smoothstep(.60,.66,q.r)*(1.-slope);c=mix(c,mix(uLit*1.7,uGb*1.2,step(.5,q2.g))*(.55+.7*q.g),lf*nr*mix(.35,.75,lit)*(1.-uSnow));float pb=smoothstep(.66,.70,q2.r);c=mix(c,vec3(.26,.24,.21)*(.6+.6*q.g),pb*nr*.55*(1.-uSnow));a.ba=mix(a.ba,(q.ba+q2.ba)*.5,nr*.5);}}
 vec3 sand=mix(vec3(.20,.165,.115),vec3(.34,.29,.21),a.r)*(.6+.6*fine);c=mix(c,mix(sand,sand*.42,smoothstep(.45,.05,vW.y)),wet);
 {float pk=textureLod(uPth,(vW.xz+1024.)/2048.,0.).r;if(pk>.02){pk=smoothstep(.22,.56,pk+(a.r-.5)*.62+(b.r-.5)*.30+(fine-.5)*.14);vec4 m1=texture(uN2,mat2(.80,.60,-.60,.80)*(vW.xz+wp)*1.05),m2=texture(uN2,mat2(.28,.96,-.96,.28)*(vW.xz+wp)*.43);float nr=1.-smoothstep(10.,46.,d);vec3 mud=mix(vec3(.088,.060,.038),vec3(.205,.148,.098),m2.r*.6+m1.r*.4)*(.55+.75*mix(.5,m1.g,nr));float pb=smoothstep(.72,.78,m1.r)*nr;mud=mix(mud,vec3(.235,.215,.19)*(.55+.7*m1.g),pb*.6);mud*=mix(.62,1.12,smoothstep(.25,.60,m2.g*.4+m1.r*.6));c=mix(c,mud,pk*(1.-uSnow*.35));a.ba=mix(a.ba,(m1.ba+m2.ba)*.5+(m1.ba-.5)*.5,pk*nr);}}
 float sk=sandK(vW.xz,vW.y,b.r)*(1.-slope*.55);if(sk>0.){vec4 rp=texture(uN2,mat2(.86,.5,-.5,.86)*vW.xz*vec2(.22,1.25));float rk=1.-smoothstep(12.,70.,d);vec3 sd=mix(vec3(.265,.170,.085),vec3(.42,.292,.165),c0.r*.5+b.r*.5)*(.80+.30*fine+(rp.r-.5)*.30*rk);c=mix(c,sd,sk*(1.-wet));a.ba=mix(a.ba,vec2(.5)+(rp.ba-.5)*1.1,sk*rk);}
 float pud=0.;if(uWet>0.){c*=1.-.45*uWet*(1.-uSnow);pud=smoothstep(.47,.36,a.r*.30+b.r*.45+c0.r*.25)*smoothstep(.93,.985,N.y)*uWet*(1.-uSnow)*(1.-wet);}
 float bn=burnK(vW.xz);if(bn>0.){float em=smoothstep(.02,.25,bn)*smoothstep(.98,.55,bn);c=mix(c,vec3(.018,.016,.015)*(.5+fine),bn*.95);c+=vec3(2.2,.50,.05)*em*(.35+fine);}
 float sn=uSnow*smoothstep(.62,.80,N.y+(b.r-.5)*.2)*smoothstep(.15,.6,vW.y);sn*=mix(1.,.55,lit)*smoothstep(.20,.42,a.r*.5+b.r*.5+(1.-lit)*.25);c=mix(c,vec3(.72,.77,.84)*(.88+.16*fine),sn);
 float k=1.-smoothstep(20.,90.,d);vec2 g=(a.ba-.5)*(.9+slope)*k+(b.ba-.5)*.7;N=normalize(N+vec3(-g.x,0,-g.y)*mix(1.,.35,sn)*(1.-slope*.7)+rN);if(pud>0.)N=normalize(mix(N,normalize(vec3((fine-.5)*.06,1.,(a.r-.5)*.06)),pud*.95));
 float sh=shadow(vW,.0012,gl_FragCoord.xy);float nl=clamp(dot(N,uSun),0.,1.);vec3 V=normalize(uEye-vW),H=normalize(V+uSun);
 vec3 k2=c*(uSunC*nl*sh+hemi(N)*(1.-m.b*.45)*(.82+.18*a.r));k2+=uSunC*sh*pow(clamp(dot(N,H),0.,1.),mix(30.,90.,wet))*(wet*.18+sn*.05);
 if(uWet>0.){float fr=.03+.97*pow(1.-clamp(dot(N,V),0.,1.),5.);k2+=mix(vec3(0),env(reflect(-V,N),mix(5.,1.5,pud))-k2*.5,clamp(fr*(pud*1.0+uWet*.16),0.,.95));}
 if(uSnow>0.){float gl=step(.985,h1(floor(vW.xz*90.)+floor(V.xz*24.)));k2+=gl*sn*k*uSunC*sh*.6;}
 o=vec4(tone(fog(k2,vW)),1.);}`];
SH.grass=[COMMON+SHADOW+`layout(location=0)in vec3 aB;uniform sampler2D uPth;uniform mat4 uVP;uniform vec3 uGa,uGb,uDry;uniform vec4 uGf;uniform vec3 uTr;uniform float uHole;out vec3 vC,vW;
uvec2 H2(ivec2 q){uvec2 v=uvec2(q)*uvec2(1664525u)+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v;}
void main(){int G=int(uGf.z);float s=uGf.w;ivec2 id=ivec2(gl_InstanceID%G,gl_InstanceID/G)-G/2+ivec2(floor(uGf.xy/s));uvec2 h=H2(id);vec4 r=vec4(h.x&65535u,h.x>>16u,h.y&65535u,h.y>>16u)/65535.;
 vec2 b=(vec2(id)+r.xy)*s;float R=length(b-uGf.xy)/(float(G)*.5*s);float fa=aB.x;float rn=fract(r.z+fa*.381),an=(r.w+fa*.213)*6.283;b+=vec2(cos(an*3.1),sin(an*3.1))*s*.75*fract(rn*5.);
 vec4 mp=MP(b);float y=HT(b);vec4 n=textureLod(uN2,mat2(.8,.6,-.6,.8)*b*.061,1.),n0=textureLod(uN2,b*.0071,0.);vec2 nn=nm2(mp.xy);
 float den=(.25+.75*smoothstep(.22,.40,n.r*.6+n0.r*.4))*mix(1.,.30,smoothstep(.35,.8,mp.a))*smoothstep(.35,.9,y-uWl)*smoothstep(.55,.35,length(nn))*(1.-.95*sandK(b,y,n.r))*(1.-smoothstep(.2,.6,burnK(b)))*(1.-smoothstep(.12,.50,textureLod(uPth,(b+1024.)/2048.,0.).r+(n.g-.5)*.25));
 float k=aB.z;float tall=smoothstep(.45,.7,n0.r);float hh=mix(.12,.31,rn*rn)*mix(.72,2.05,tall)*(1.-uSnow*.35)*(.45+.55*smoothstep(0.,.5,den))*smoothstep(1.,.78,R);
 bool stalk=fract(rn*17.)>.90-.12*uFlw;if(stalk)hh*=1.75;if(fract(rn*31.)>den*mix(1.15,.5*smoothstep(1.,.25,R),uSnow))hh=0.;if(uHole>0.&&length(b-uGf.xy)<uHole*(.86+.14*r.y))hh=0.;
 float tr=length(b-uTr.xy);hh*=mix(1.,.35,smoothstep(uTr.z,uTr.z*.4,tr));
 vec2 dr=vec2(cos(an),sin(an)),tE=normalize(uEye.xz-b+1e-3);vec2 fc=normalize(mix(dr,vec2(-tE.y,tE.x),.6)+1e-3);float ed=length(uEye.xz-b);
 float wd=(sin(uT*1.4+b.x*.7+b.y*.5)*.5+sin(uT*2.9+b.x*3.)*.16);
#ifdef LITE
 float wk=1.75;
#else
 float wk=1.;
#endif
 float w=wk*(stalk?.0020:.0036+.0030*rn)*(1.+uGf.w*1.6+min(ed,30.)*.045)*(1.-k*.85);vec2 ln=dr*(.30+.55*fract(rn*7.3))+vec2(.16,.07)*wd;
 vec3 p=vec3(b.x,y-.015,b.y);p.xz+=fc*aB.y*w+ln*hh*k*k;p.y+=hh*k*(1.-.22*k);
 vec3 gr=mix(uGa,uGb,fract(rn*13.))*1.25,c=stalk||fract(rn*51.)<.16?uDry*(.7+.6*fract(rn*29.)):gr;
 if(stalk&&k>.95&&fract(rn*77.)>.72-.62*uFlw&&uSnow<.5){float q=fract(rn*91.);c=q>.62?vec3(.80,.72,.60):q>.38?vec3(.50,.22,.56):q>.18?vec3(.85,.52,.04):vec3(.70,.06,.04);}c=mix(c,vec3(.60,.64,.70),uSnow*(.25+.60*smoothstep(.2,.9,R))*smoothstep(-.2,.8,k));
 c*=mix(.22,1.18,k)*(.78+.44*fract(rn*63.));c=mix(c,uDry*1.1,smoothstep(.72,1.,k)*.30*step(.5,fract(rn*41.)));c=mix(c,vec3(.66,.71,.78),uSnow*smoothstep(.25,.9,k)*.75);vec3 V=normalize(uEye-p);float tl=pow(clamp(dot(-V,uSun),0.,1.),2.)*1.4,sh=shadowV(vec3(b.x,y+hh*.6,b.y),.0014);
 gW=p;vC=c*(uSunC*(max(uSun.y,.12)*.75+.14+tl*k)*sh+hemi(vec3(0,1,0))*mix(.40,1.,k)*(1.-mp.b*.4));vW=p;gl_Position=hh<=.001?vec4(2.,2.,2.,1.):uVP*vec4(p,1.);}`,
COMMON+`in vec3 vC,vW;out vec4 o;void main(){o=vec4(tone(fog(vC,vW)),1.);}`];
const TREEV=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aU;layout(location=3)in vec4 iP;layout(location=4)in vec4 iR;uniform mat4 uVP;uniform float uWind;
void place(out vec3 p,out vec3 n,float t){float c=cos(iR.x),s=sin(iR.x);p=aP*iP.w*vec3(iR.w,1.,iR.w);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);n=vec3(aN.x*c-aN.z*s,aN.y,aN.x*s+aN.z*c);float f=aU.w;vec3 w=iP.xyz;float a=sin(t*.9+w.x*.11+w.z*.07)*.5+sin(t*2.3+w.x*.3)*.2;p.xz+=vec2(.8,.4)*a*uWind*p.y*p.y*.0011;p+=f*uWind*.035*vec3(sin(t*3.1+p.y*2.+w.x),sin(t*3.7+p.x*2.3),cos(t*2.9+p.z*2.));p+=w;}
`;
SH.tree=[COMMON+TREEV+`out vec3 vW,vN;out vec4 vU;out vec2 vS;void main(){vec3 p,n;place(p,n,uT);vW=p;vN=n;vU=aU;vS=iR.yz;gl_Position=uVP*vec4(p,1.);}`,
COMMON+SHADOW+`uniform sampler2D uLeaf;uniform vec3 uLa,uLb,uBk;uniform float uType;in vec3 vW,vN;in vec4 vU;in vec2 vS;out vec4 o;
void main(){vec3 V=normalize(uEye-vW),N=normalize(vN),c;float a=1.;float nz=0.;
 if(vU.w>.0){vec4 t=texture(uLeaf,vU.xy);float cut=.5;a=clamp((t.a-cut)/max(fwidth(t.a),.02)+.5,0.,1.);if(a<.05)discard;vec3 L=mix(uLa,uLb,clamp(vS.x*.75+(t.g-.5)*.9+.12,0.,1.));L=mix(L,L*vec3(1.25,1.05,.7),vS.y*.35);if(uBn.w>0.)L=mix(L,vec3(.035,.026,.020),burnK(vW.xz)*.92);
#ifdef LITE
 float cm=.52;
#else
 float cm=texture(uN2,vW.xy*.21+vW.z*.13).r*.8+.1;
#endif
 c=L*(t.r*1.62)*mix(.26,1.,vU.z)*mix(.48,1.22,smoothstep(.36,.62,cm));
  float sh=shadow(vW+N*.25,.0014,gl_FragCoord.xy),nl=dot(N,uSun);float tr=pow(clamp(dot(-V,uSun)*.5+.5,0.,1.),3.);
  vec3 sn=vec3(.68,.74,.82);float s=uSnow*smoothstep(.15,.6,N.y+(t.g-.5)*.7)*.8;c=mix(c,sn*(.6+.5*t.r),s);
  c=c*(uSunC*(clamp((nl+.35)/1.35,0.,1.)*.80+tr*.55*(1.-s))*sh*mix(.45,1.,vU.z)+hemi(N)*mix(.35,1.05,vU.z));}
 else{vec4 n=texture(uN2,vec2(vU.x*1.,vU.y*.35)),n2=texture(uN2,vec2(vU.x*3.,vU.y*1.1));float g=n.r*.55+n2.r*.45;c=uBk*(.35+1.15*g);
  if(uType==2.){float bd=smoothstep(.64,.73,texture(uN2,vec2(vU.x*.30,vU.y*1.5)).r);c=mix(vec3(.50,.48,.44)*(.7+.5*g),vec3(.10,.09,.08),bd*.85);}
  c=mix(c,uLa*.8,smoothstep(.52,.75,n.g)*smoothstep(3.,.2,vW.y-vU.z)*.0);N=normalize(N+vec3(n.b-.5,0,n.a-.5)*1.1);float sh=shadow(vW+N*.06,.0012,gl_FragCoord.xy);float s=uSnow*smoothstep(.2,.7,N.y+(g-.5));c=mix(c,vec3(.7,.75,.82),s);c=c*(uSunC*clamp(dot(N,uSun),0.,1.)*sh+hemi(N)*mix(.5,.95,vU.z));}
 o=vec4(tone(fog(c,vW)),a);}`];
SH.treeD=[COMMON+TREEV+`out vec3 vU;void main(){vec3 p,n;place(p,n,uT);vU=vec3(aU.xy,aU.w);gl_Position=uVP*vec4(p,1.);}`,HEAD+`uniform sampler2D uLeaf;in vec3 vU;void main(){if(vU.z>0.&&texture(uLeaf,vU.xy).a<.45)discard;}`];
SH.bake=[COMMON+TREEV+`out vec3 vN;out vec4 vU;void main(){vec3 p,n;place(p,n,0.);vN=n;vU=aU;gl_Position=uVP*vec4(p,1.);}`,COMMON+`uniform sampler2D uLeaf;uniform float uType;in vec3 vN;in vec4 vU;out vec4 o;
void main(){if(vU.w>0.){vec4 t=texture(uLeaf,vU.xy);if(t.a<.42)discard;o=vec4(t.r*mix(.35,1.,vU.z),t.g,.0,1.);}else{float g=texture(uN2,vec2(vU.x,vU.y*.35)).r;if(uType==2.)g+=.4;o=vec4(.3+.9*g*.5,.5,1.,1.);}}`];
SH.imp=[COMMON+`layout(location=0)in vec2 aQ;layout(location=3)in vec4 iP;layout(location=4)in vec4 iR;uniform mat4 uVP;uniform vec4 uTile;uniform float uType,uRow;out vec2 vU,vQ;out vec3 vW,vR;out vec2 vS;
void main(){vec2 d=normalize(uEye.xz-iP.xz);vec3 r=vec3(-d.y,0,d.x);float R=uTile.x*iP.w*iR.w,H=uTile.y*iP.w;vW=iP.xyz-vec3(0,.12,0)+r*aQ.x*R+vec3(0,aQ.y*H,0);float az=atan(d.y,d.x)-iR.x;float k=mod(floor(az/6.2831853*8.+.5),8.);vQ=aQ;vU=vec2((k+.5+aQ.x*.5*-1.)/8.,(uRow+aQ.y)/8.);vR=r;vS=iR.yz;gl_Position=uVP*vec4(vW,1.);}`,
COMMON+`uniform sampler2D uImp;uniform vec3 uLa,uLb,uBk;uniform float uType;in vec2 vU,vQ;in vec3 vW,vR;in vec2 vS;out vec4 o;
void main(){vec4 t=texture(uImp,vU);float cu=dot(vW,vR);float cm=texture(uN2,vec2(cu*.26,vW.y*.30)).r*.9+.05;float a=clamp((t.a-.40-(1.-t.b)*(.55-cm)*.75)/max(fwidth(t.a),.05)+.5,0.,1.);if(a<.05)discard;t.rgb/=max(t.a,.01);t.r*=mix(1.,mix(.46,1.26,smoothstep(.34,.64,cm)),1.-t.b);vec3 F=normalize(vec3(uEye.x-vW.x,0,uEye.z-vW.z));vec3 N=normalize(vR*vQ.x*1.1+F*sqrt(max(1.-vQ.x*vQ.x,.1))+vec3(0,mix(.1,.75,vQ.y)+(t.g-.5)*.6,0));
 vec3 L=mix(uLa,uLb,clamp(vS.x*.75+(t.g-.5)*.9+.12,0.,1.));L=mix(L,L*vec3(1.25,1.05,.7),vS.y*.35);vec3 bk=uType==2.?vec3(.50,.48,.44):uBk*1.3;vec3 c=mix(L*t.r*1.55,bk*t.r,t.b);c=mix(c,vec3(.68,.74,.82)*(.6+.5*t.r),uSnow*smoothstep(.15,.6,N.y+(t.g-.5)*.7)*.75*(1.-t.b));
 vec3 V=normalize(uEye-vW);float tr=pow(clamp(dot(-V,uSun)*.5+.5,0.,1.),3.);c=c*(uSunC*(clamp((dot(N,uSun)+.35)/1.35,0.,1.)*.80+tr*.45*(1.-t.b))*mix(.45,1.,smoothstep(.1,.6,vQ.y))*.85+hemi(N)*mix(.45,1.,vQ.y));o=vec4(tone(fog(c,vW)),a);}`];
SH.rock=[COMMON+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=3)in vec4 iP;layout(location=4)in vec4 iR;uniform mat4 uVP;out vec3 vW,vN,vL;void main(){float c=cos(iR.x),s=sin(iR.x);vec3 p=aP*iP.w*vec3(1.,iR.w,1.);vL=p+iP.xyz*.37;p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);vN=normalize(vec3(aN.x*c-aN.z*s,aN.y/iR.w,aN.x*s+aN.z*c));vW=p+iP.xyz;gl_Position=uVP*vec4(vW,1.);}`,
COMMON+SHADOW+`uniform vec3 uGa;in vec3 vW,vN,vL;out vec4 o;void main(){vec3 N=normalize(vN),w=abs(N);w/=w.x+w.y+w.z;vec4 a=texture(uN2,vL.yz*.35)*w.x+texture(uN2,vL.xz*.35)*w.y+texture(uN2,vL.xy*.35)*w.z,b=texture(uN2,vL.yz*1.7)*w.x+texture(uN2,vL.xz*1.7)*w.y+texture(uN2,vL.xy*1.7)*w.z;N=normalize(N+vec3(b.b-.5,b.a-.5,a.b-.5)*1.2+vec3(a.a-.5,0,0));vec3 c=mix(vec3(.10,.098,.09),vec3(.31,.30,.275),a.r*.5+b.r*.5)*(.6+.6*b.g);c=mix(c,uGa*.9,smoothstep(.45,.75,N.y*.6+a.r*.5)*.6*(1.-uSnow));c=mix(c,vec3(.72,.77,.84),uSnow*smoothstep(.35,.7,N.y+a.r*.3-.15));
 float sh=shadow(vW+N*.05,.0012,gl_FragCoord.xy);c=c*(uSunC*clamp(dot(N,uSun),0.,1.)*sh+hemi(N)*(.5+.5*smoothstep(-.2,.5,N.y)));o=vec4(tone(fog(c,vW)),1.);}`];
const FSV=HEAD+`out vec2 vP;void main(){vP=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(vP,.999999,1.);}`;
SH.env=[FSV,HEAD+`uniform vec3 uSun,uZen,uHor,uGlow,uCld,uMt;uniform vec4 uSk;uniform vec2 uMk;uniform sampler2D uN2;in vec2 vP;out vec4 o;
float mh(vec2 p){float s=0.,a=1.,w=1.;vec2 q=p*.034+vec2(.31,.17);for(int i=0;i<5;i++){float n=1.-abs(textureLod(uN2,q,2.6-float(i)*.5).r*2.-1.);n*=n;s+=a*n*w;w=clamp(n*1.5,0.,1.);a*=.47;q=mat2(.8,.6,-.6,.8)*q*2.17;}float r=length(p);vec2 c=normalize(uSun.xz+vec2(1e-4))*8.4;c=mat2(.90,.43,-.43,.90)*c;float pk=length(p-c);s=s*.62*smoothstep(1.8,7.5,r)+(1.35-.36*pk+s*.42)*smoothstep(3.6,1.2,pk);return max(s,0.)*1.25*uMk.x;}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p);p=mat2(1.62,1.18,-1.18,1.62)*p+17.1;a*=.5;}return s;}
void main(){vec2 uv=vP*.5+.5;float az=(uv.x-.5)*6.2831853,el=(uv.y-.5)*3.1415927;vec3 d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az));vec2 cy=vec2(cos(az),sin(az));float e=max(d.y,0.);
 float sd=clamp(dot(d,uSun),-1.,1.),g=pow(max(sd*.5+.5,0.),7.),g2=pow(max(sd,0.),60.);vec3 c=mix(uHor,uZen,1.-pow(1.-e,3.4));c+=uGlow*(g*.55*exp(-e*3.2)+g2*.55);
 if(uSk.y>0.){vec2 s=vec2(az*150.,el*150.);vec2 i=floor(s);float st=step(.972,h1(i))*smoothstep(.30,.0,length(fract(s)-.5));c+=st*uSk.y*pow(h1(i+3.),3.)*smoothstep(.05,.3,e);}
 if(e>.0){vec2 p=d.xz/(e+.13)*1.05+uSk.zw;float n=fbm(p),n2=fbm(p+uSun.xz*.16);float cv=smoothstep(1.-uSk.x,1.28-uSk.x,n+.22);float lt=clamp(.55+(n-n2)*3.2,0.,1.);vec3 cc=uCld*mix(.42,1.12,lt)+uGlow*g*.6+uGlow*g2;c=mix(c,cc,cv*smoothstep(.0,.16,e)*.92);}
 // real mountains: a height field is marched once while the sky is painted
 if(uMk.x>.02&&el>-.03&&el<.52){float t=2.6,pt=t,hit=0.;vec3 q=vec3(0);for(int i=0;i<76;i++){q=d*t;float dh=q.y-mh(q.xz);if(dh<0.){float lo=pt,hi=t;for(int k=0;k<6;k++){float m=(lo+hi)*.5;if((d*m).y<mh((d*m).xz))hi=m;else lo=m;}t=hi;q=d*t;hit=1.;break;}pt=t;t+=max(dh*.42,.055+t*.0045);if(t>17.||q.y>4.6)break;}
  if(hit>.5){float ep=.018+t*.0016;float h=mh(q.xz),hx=mh(q.xz+vec2(ep,0)),hz=mh(q.xz+vec2(0,ep));vec3 N=normalize(vec3(h-hx,ep,h-hz));float nz=texture(uN2,q.xz*.9).r,n3=texture(uN2,q.xz*3.1).r;float rel=h/uMk.x;
   vec3 rock=mix(uMt*1.4+.03,vec3(dot(uMt,vec3(.4)))*1.5+vec3(.035,.032,.030),.65)*(.55+.75*nz);vec3 wood=uMt*vec3(.42,.52,.36)*(.55+.8*n3);vec3 m=mix(wood,rock,smoothstep(.62,.95,rel*.8+(1.-N.y)*.9+(nz-.5)*.5));
   float sl=mix(.95,.18,step(1.5,uMk.y));float sn=step(.5,uMk.y)*smoothstep(sl,sl+.32,rel+(nz-.5)*.45+(n3-.5)*.15)*smoothstep(.36,.60,N.y+(nz-.5)*.22);m=mix(m,vec3(.80,.84,.90),sn);
   float nl=clamp(dot(N,normalize(uSun+vec3(0,.10,0))),0.,1.);vec3 sl_=uGlow*.70+uCld*.95;m=m*(sl_*nl*1.35+uZen*.55+uHor*.34);float hq=1.-exp(-max(t-1.5,0.)*.050);float low=exp(-max(q.y,0.)*2.6)*.62;vec3 hc=uHor*.92+uGlow*g*.55;c=mix(m,hc,clamp(hq+low*(1.-hq),0.,.97));}}
 if(uMk.x>.02)for(int i=2;i<4;i++){float f=float(i);float r=1.-abs(fbm(cy*(2.2+f*1.1)+f*19.3+4.)*2.-1.);r=pow(r,2.2);float top=(.060-f*.012)*r+.006+fbm(cy*(90.+f*44.)+f)*(.007+.002*f);float hz=.62-f*.14;vec3 mc=mix(uMt*(.55+.5*fbm(cy*70.+vec2(el*90.))),uHor+uGlow*g*.45,hz);c=mix(c,mc,smoothstep(top+.0025,top-.0025,el));}
 c=mix(c,uHor+uGlow*g*.45,exp(-max(el,0.)*46.)*.62);if(el<0.)c=mix(uHor+uGlow*g*.45,uMk.x>.02?uMt*.8:vec3(.02,.05,.06)+uZen*.35,smoothstep(0.,-.35,el));
 o=vec4(sqrt(clamp(c/3.,0.,1.)),1.);}`];
SH.sky=[FSV,COMMON+`uniform mat4 uIV;uniform vec3 uDisc;in vec2 vP;out vec4 o;void main(){vec4 q=uIV*vec4(vP,1.,1.);vec3 d=normalize(q.xyz/q.w-uEye);vec3 c=env(d,0.);float s=dot(d,uSun);c+=uDisc*smoothstep(.99985,.99994,s)*4.*smoothstep(.0,.04,d.y);o=vec4(tone(c)+(h1(gl_FragCoord.xy)-.5)/220.,1.);}`];
SH.house=[COMMON+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aM;layout(location=3)in vec4 iP;layout(location=4)in vec4 iR;uniform mat4 uVP;out vec3 vW,vN,vL;flat out float vM;out float vS;void main(){float c=cos(iR.x),s=sin(iR.x);vec3 p=aP;vL=p;vM=aM;vS=iR.y;p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);vN=vec3(aN.x*c-aN.z*s,aN.y,aN.x*s+aN.z*c);vW=p+iP.xyz;gl_Position=uVP*vec4(vW,1.);}`,
COMMON+SHADOW+`uniform float uNight;in vec3 vW,vN,vL;flat in float vM;in float vS;out vec4 o;void main(){vec3 N=normalize(vN),c;vec2 u=abs(dot(vN,vec3(0,1,0)))>.95?vL.xz:vec2(length(vL.xz*vec2(.8,1.)),vL.y);float hz=vL.x+vL.z*1.3;vec4 n=texture(uN2,vec2(hz*.18,vL.y*1.3)),n2=texture(uN2,vec2(hz*.9,vL.y*4.));float ao=1.;vec3 em=vec3(0);int m=int(vM+.5);
 if(m==0){float r=vL.y/.26;float f=fract(r)-.5;N=normalize(N+vec3(0,f*1.5,0));ao=smoothstep(.5,.36,abs(f))*.75+.25;c=mix(vec3(.15,.095,.055),vec3(.30,.20,.12),n.r*.6+h1(vec2(floor(r),3.))*.4)*(.6+.6*n2.g);}
 else if(m==1){float r=vL.z*4.2+floor(vL.y*2.6)*.5;float g=smoothstep(.0,.06,abs(fract(r)-.5));float q=fract(vL.y*2.6);c=mix(vec3(.10,.085,.07),vec3(.19,.16,.13),h1(floor(vec2(r+.5,vL.y*2.6))))*(.6+.5*n2.g)*mix(.45,1.,g)*mix(.6,1.,smoothstep(0.,.15,q));c=mix(c,vec3(.09,.12,.04),smoothstep(.55,.7,n.r)*.5);c=mix(c,vec3(.74,.79,.86),uSnow*smoothstep(.2,.45,n.r+.25));}
 else if(m==2){vec2 q=vec2(hz*2.6,vL.y*3.4);q.x+=step(.5,fract(q.y*.5))*.5;vec2 f=abs(fract(q)-.5);float g=smoothstep(.5,.42,max(f.x,f.y));c=mix(vec3(.16,.15,.14),vec3(.34,.32,.29),h1(floor(q)))*(.6+.6*n2.g)*mix(.4,1.,g);}
 else if(m==5){vec2 q=vL.xz*vec2(2.2,3.);float d=abs(fract(q.x+abs(fract(q.y)-.5))-.5);c=mix(vec3(.20,.035,.025),vec3(.42,.30,.16),step(.32,d));c=mix(c,vec3(.03,.03,.05),step(.44,d));c*=.7+.5*n2.g;}
 else if(m==6){vec2 q=vec2(vL.x*1.6,vL.y*1.1-uT*.75);float t=texture(uN2,q*.55).r*.6+texture(uN2,q*1.3+.3).r*.4,h=(vL.y-.16)/.95,e=abs(vL.x)/.62;float k=t*1.5-h*1.05-e*e*.75+.12;if(k<.10)discard;c=vec3(.02);em=mix(vec3(1.7,.28,.02),vec3(3.4,1.9,.55),smoothstep(.12,.75,k))*(.9+.2*sin(uT*9.));}
 else if(m==7){c=mix(vec3(.20,.125,.07),vec3(.30,.20,.12),h1(vec2(floor(vL.z*4.),2.))*.6+n.r*.5)*(.6+.6*n2.g)*mix(.5,1.,smoothstep(.0,.04,abs(fract(vL.z*4.)-.02)));}
 else if(m==3){vec3 V=normalize(uEye-vW),T=normalize(cross(vec3(0,1,0),vN)+1e-4);vec2 w=vec2(abs(vL.x)>2.9?vL.z:abs(vL.x)-1.55,vL.y-1.35);float on=step(.35,fract(vS*7.));
  float cu=smoothstep(.17+.03*sin(vL.y*9.),.24,abs(w.x)+max(w.y,0.)*.18),fo=.75+.25*sin((w.x)*95.+vL.y*2.);vec2 iv=w-vec2(dot(V,T),V.y)/max(dot(V,N),.25)*.35;float rm=smoothstep(.9,.1,length(iv-vec2(.05,.12)));
  vec3 inl=mix(vec3(.55,.24,.07)*(.25+rm*1.3),vec3(.62,.36,.20)*fo*.7,cu);c=mix(vec3(.012,.013,.014),vec3(.30,.24,.17)*fo,cu*.75);c+=vec3(.05,.035,.02)*rm*(1.-cu)*.5;em=inl*2.6*uNight*on;float wv=texture(uN2,w*.9+vS).r-.5;float fr=.05+.95*pow(1.-clamp(dot(N,V),0.,1.),5.);em+=env(reflect(-V,normalize(N+T*wv*.05+vec3(0,wv*.04,0))),1.)*mix(fr,1.,.16)*.9;float dst=texture(uN2,w*1.7+.4).r;c+=vec3(.05,.045,.035)*smoothstep(.5,.8,dst)*smoothstep(.18,.40,max(abs(w.x),abs(w.y)));}
 else if(m==8){c=vec3(.006,.005,.004);}
 else{c=mix(vec3(.12,.075,.045),vec3(.22,.145,.085),n.r)*(.6+.6*n2.g);}
 float sh=shadow(vW+N*.06,.0014,gl_FragCoord.xy);c=c*(uSunC*clamp(dot(N,uSun),0.,1.)*sh*ao+hemi(N)*ao*.85)+em;o=vec4(tone(fog(c,vW)),1.);}`];
SH.houseD=[SH.house[0],HEAD+`void main(){}`];
SH.water=[COMMON+`uniform mat4 uVP;out vec3 vW;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vW=vec3(p.x*2600.,uWl,p.y*2600.);gl_Position=uVP*vec4(vW,1.);}`,
COMMON+SHADOW+`uniform vec3 uWc;in vec3 vW;out vec4 o;void main(){vec2 p=vW.xz;float dep=uWl-HT(p);if(dep<-.05)discard;float d=length(vW-uEye);vec3 V=(uEye-vW)/d;float k=1./(1.+d*.02);
 vec4 a=texture(uN2,p*.11+vec2(0,uT*.035)),b=texture(uN2,p*.29+vec2(uT*.018,uT*.075)),c1=texture(uN2,p*.9+vec2(-uT*.03,uT*.16));vec2 g=((a.ba-.5)*.7+(b.ba-.5)*.6+(c1.ba-.5)*.45*k)*mix(.16,.42,k)*(1.-uSnow*.4);vec3 N=normalize(vec3(-g.x,1.,-g.y));
 vec3 R=reflect(-V,N);R.y=abs(R.y);float f=.03+.97*pow(1.-clamp(dot(N,V),0.,1.),5.);vec3 rf=env(normalize(R+vec3(0,.05,0)),1.5+d*.006);float sh=mix(1.,shadow(vW,.002,gl_FragCoord.xy),.75);
 float tr=smoothstep(.10,.55,texture(uN2,p*.011+R.xz*.05).r)*smoothstep(.55,.10,R.y);rf=mix(rf,rf*.22+uWc*.25,tr*.75);
 vec3 bd=mix(vec3(.17,.14,.095),uWc,smoothstep(0.,mix(.95,2.2,step(.25,uSand)),dep))*(uSunC*max(uSun.y,.1)*.55*sh+hemi(vec3(0,1,0))*.7);vec3 c=mix(bd,rf,f);c+=uSunC*sh*pow(clamp(dot(R,uSun),0.,1.),420.)*5.;
 float fm=smoothstep(.30,.0,dep-(.10+.14*sin(uT*.8+a.r*9.)))*smoothstep(.45,.62,c1.r*.5+b.r*.5);c=mix(c,vec3(.75)*(uSunC*.4*sh+uSky),fm*.45);float ice=uSnow*smoothstep(1.0,.25,dep+(a.r-.5)*1.2);c=mix(c,vec3(.62,.70,.78)*(uSunC*max(uSun.y,.1)*sh+hemi(vec3(0,1,0))),ice*.8);
 o=vec4(tone(fog(c,vW)),smoothstep(-.03,.35,dep)*.35+.62*smoothstep(0.,.7,dep)+f*.03);}`];
SH.gun=[COMMON+VIN+`uniform mat4 uVP,uM;uniform float uBolt;out vec3 vW,vR,vN,vC;out float vA;flat out int vM;void main(){vec3 r=aP*2.7305833;vR=r;vec3 p=r;int m=int(aM+.5);vec3 n=normalize(aN);if(m==16&&uBolt>0.){float up=smoothstep(0.,.3,uBolt)*1.15,c=cos(up),s=sin(up);p.yz-=vec2(.006,0);p.yz=vec2(p.y*c+p.z*s,p.z*c-p.y*s)+vec2(.006,0);n.yz=vec2(n.y*c+n.z*s,n.z*c-n.y*s);p.x-=smoothstep(.3,1.,uBolt)*.085;}if(m==17)p.x-=uBolt*.042;vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*n;vC=aC*aC;vA=aF.y;vM=m;gl_Position=uVP*w;}`,
COMMON+`uniform vec3 uSA,uSB,uGl,uSl,uGa0,uGb0;uniform float uMoss;uniform vec2 uPat;uniform float uShade,uLamp;in vec3 vW,vR,vN,vC;in float vA;flat in int vM;out vec4 o;
uniform vec4 uSk;uniform vec3 uSkG;
${SKP}void main(){vec3 N=normalize(vN),V=normalize(uEye-vW),c=vC;float ro=.4,F0=.04,ao=vA,met=0.;
 float fz=texture(uNz,vR*9.).r,fz2=texture(uNz,vR*2.3).r;
 if(vM==10){float br=texture(uNz,vR*vec3(1.2,26.,26.)).r;ro=.24+.14*br;met=1.;c*=1.15;c=c*(.86+.28*br)*vec3(.94,.98,1.06);float ew=smoothstep(.60,.85,fz2)*smoothstep(.75,1.,vA);c+=ew*.05;N=normalize(N+vec3(0,br-.5,.5-br)*.05);}
 else if(vM==8){vec2 q=vec2(vR.z*1.5,vR.y*.42+uT*.62);float a=texture(uN2,q*vec2(1.,.55)).r,b=texture(uN2,q*vec2(2.6,1.2)+vec2(.3,uT*.35)).r;float k=a*.6+b*.4,ed=abs(vR.z)/mix(.56,.38,smoothstep(0.,1.4,vR.y));if(k<.18+.42*smoothstep(.55,1.05,ed))discard;c=mix(vec3(.16,.23,.24),vec3(.86,.92,.95),smoothstep(.32,.62,k)+.25*smoothstep(.5,-.2,vR.y));ro=.35;}
 else if(vM==9){vec3 w=abs(N);w/=w.x+w.y+w.z;vec3 q=vR*3.;vec4 a=texture(uN2,q.zy*.30)*w.x+texture(uN2,q.xz*.30)*w.y+texture(uN2,q.xy*.30)*w.z,b=texture(uN2,q.zy*1.4)*w.x+texture(uN2,q.xz*1.4)*w.y+texture(uN2,q.xy*1.4)*w.z;float dk=vC.r;N=normalize(N+vec3(b.b-.5,b.a-.5,a.b-.5)*1.1+vec3(a.a-.5,0,0)*.8);c=mix(vec3(.10,.095,.085),vec3(.33,.31,.275),a.r*.5+b.r*.5)*(.55+.7*b.g);c=mix(c,mix(uGa0,uGb0,.4),smoothstep(.45,.80,N.y*.6+a.r*.5)*.65*(1.-uSnow)*step(.5,uMoss));c=mix(c,vec3(.72,.77,.84),uSnow*smoothstep(.35,.7,N.y+a.r*.3-.15)*step(.5,uMoss));c*=dk;ro=.85;}
 else if(vM==16){ro=.18;met=1.;c*=1.25;}
 else if(vM==17){float br=texture(uNz,vR*vec3(1.2,26.,26.)).r;ro=.26+.12*br;met=1.;c*=1.2;c=c*(.86+.28*br)*vec3(.94,.98,1.06);}
 else if(vM==18){ro=.08;F0=.12;}
 else if(vM==19){float w=texture(uNz,vR*3.).r;ro=.48;c*=.7+.6*w;N=normalize(N+(vec3(w,texture(uNz,vR*6.).r,texture(uNz,vR*6.+.5).r)-.5)*.22);}
 else if(vM==11&&uPat.x>2.5){float d=texture(uNz,vR*.55).r,d2=texture(uNz,vR*1.7).r;c=vC*mix(uSA,uSB,uPat.x>3.5?smoothstep(.48,.52,texture(uNz,vR*.10).r+(d-.5)*.10):0.);float mud=smoothstep(.62,.18,vR.y+(d-.5)*.5)*.75;c=mix(c,uGnd*.55+vec3(.05,.035,.02),mud);ro=mix(.30,.85,mud);N=normalize(N+(vec3(d2,texture(uNz,vR*1.7+.3).r,texture(uNz,vR*1.7+.6).r)-.5)*.05);}
 else if(vM==11){if(uPat.x<.5){vec2 q=vec2(vR.x*2.2,vR.y*9.+vR.z*5.);float g=texture(uN2,q*vec2(.35,1.)).r,g2=texture(uN2,q*vec2(1.6,6.)).g;float rg=sin((vR.y*150.+vR.z*60.+g*16.+vR.x*7.))*.5+.5;c=vC*mix(uSA,uSB,clamp(rg*.55+g*.55-.1,0.,1.))*(.72+.45*g2);ro=.20+.12*g2;N=normalize(N+vec3(0,g2-.5,.5-g)*.06);float ck=0.;vec2 a=vec2(vR.x+vR.y,vR.x-vR.y)*330.;if((vR.x>.16&&vR.x<.33&&abs(vR.z)>.013&&vR.y<-.014&&vR.y>-.040)||(vR.x>-.095&&vR.x<-.045&&vR.y<-.052&&vR.y>-.098)){vec2 s=abs(fract(a/6.2832)-.5);ck=smoothstep(.12,.0,min(s.x,s.y));c*=1.-ck*.5;ro=.55;}}
  else{float a=texture(uNz,vR*vec3(.55,.9,.9)*uPat.y).r,b=texture(uNz,vR*vec3(.9,1.5,1.5)*uPat.y+.4).r;c=vC*(uPat.x<1.5?uSA*(.9+.2*fz):mix(mix(uSA,uSB,smoothstep(.49,.52,a)),uSA*.35+uSB*.1,smoothstep(.56,.58,b)));ro=.52;N=normalize(N+(vec3(texture(uNz,vR*17.).r,texture(uNz,vR*17.+.3).r,texture(uNz,vR*17.+.6).r)-.5)*.30);}}
 else if(vM==12){ro=.55;N=normalize(N+(vec3(fz,texture(uNz,vR*11.).r,.5)-.5)*.10);c*=.42;}
 else if(vM==13){ro=.05;F0=.035;ao*=.5;}
 else if(vM==14){float w=texture(uNz,vR*7.).r,w2=texture(uNz,vR*24.).r;c=uGl*(.65+.5*w+.25*w2);ro=.70;N=normalize(N+(vec3(w,texture(uNz,vR*8.+.3).r,texture(uNz,vR*8.+.6).r)-.5)*.55);}
 else if(vM==15){float w=texture(uNz,vR*2.).r,wv=sin(vR.x*2600.)*sin((vR.y+vR.z)*2600.);float a=texture(uNz,vR*.9).r,b=texture(uNz,vR*1.5+.5).r;c=mix(mix(uSl,uSl*1.7+.02,smoothstep(.49,.52,a)),uSl*.35,smoothstep(.55,.57,b))*(.85+.15*wv);ro=.9;N=normalize(N+(vec3(w,texture(uNz,vR*1.7+.3).r,texture(uNz,vR*1.7+.6).r)-.5)*.9);}
 vec3 em=vec3(0.);if(uSk.x>.5&&(vM==11||uSk.y>1.5&&(vM==10||vM==12))){vec2 q=vec2(vR.x,vR.y+vR.z*.75),h=skin(uSk.x,q,vR);vec3 kc=mix(uSA,uSB,h.x);if(vM==11){c=kc*(.75+.35*fz)*clamp(vC*2.2,.55,1.25);ro=mix(.34,.20,h.y);met=.25;c=mix(c,uSkG*.62+.04,clamp(h.y,0.,1.)*.60);}else{c=mix(c,kc*1.5+c*.35,.62);}float f=uSk.y>3.5?.55+.75*pow(.5+.5*sin(vR.x*26.-uT*3.4),2.):.75;em=uSkG*h.y*f*(uSk.y>2.5?(uSk.y>4.5?1.35:.80):.0)*(vM==11?1.:.35);if(uSk.y>4.5)em+=uSkG*.10*pow(1.-clamp(dot(N,V),0.,1.),2.5);}
 vec3 H=normalize(V+uSun);float nl=clamp(dot(N,uSun),0.,1.),nh=clamp(dot(N,H),0.,1.),a2=ro*ro*ro*ro,dn=nh*nh*(a2-1.)+1.,D=a2/(3.14159*dn*dn+1e-5);vec3 f0=mix(vec3(F0),c,met);vec3 F=f0+(1.-f0)*pow(1.-clamp(dot(N,V),0.,1.),5.)*(1.-ro);
 vec3 R=reflect(-V,N);vec3 e=mix(env(vec3(R.x,max(R.y,.02),R.z),2.+ro*6.),uGnd*1.1,smoothstep(.15,-.35,R.y));vec3 k=c*(1.-met)*(uSunC*nl*uShade+hemi(N)*ao)+F*(e*ao*mix(1.,.45,ro)*(.45+.55*uShade)+uSunC*uShade*nl*min(D,14.)*.28);
 if(vM==13)k+=vec3(.05,.02,.12)*pow(1.-abs(dot(N,V)),2.);if(vM==18)k+=vC*uLamp;k+=em;o=vec4(tone(fog(k,vW)),1.);}`];
SH.gunD=[COMMON+VIN+`uniform mat4 uVP,uM;void main(){gl_Position=uVP*uM*vec4(aP*2.7305833,1.);}`,HEAD+`void main(){}`];
SH.bird=[COMMON+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aK;layout(location=3)in vec4 iP;layout(location=4)in vec4 iR;uniform mat4 uVP;out vec3 vN,vW,vC;void main(){vec3 p=aP,n=aN;float s=sign(p.z);float w=aK.x;if(w>0.){float f=iR.y;float a=f*w*1.05;float c=cos(a),q=sin(a);p.yz=vec2(abs(p.z)*q+p.y*c,s*(abs(p.z)*c-p.y*q));n=vec3(n.x,n.y*c,-s*q*n.y);if(iR.w>.5){p=vec3(aP.x*1.05-abs(aP.z)*.42-.02,.035-abs(aP.z)*.03,s*(.055+.012*w));n=vec3(0,.6,s*.8);}}float b=iR.z;p=vec3(p.x,p.y*cos(b)-p.z*sin(b),p.y*sin(b)+p.z*cos(b));n=vec3(n.x,n.y*cos(b)-n.z*sin(b),n.y*sin(b)+n.z*cos(b));float c=cos(iR.x),q=sin(iR.x);p=vec3(p.x*c+p.z*q,p.y,-p.x*q+p.z*c)*iP.w;n=vec3(n.x*c+n.z*q,n.y,-n.x*q+n.z*c);int k=int(aK.y+.5);float ty=floor(iR.w*.5+.01);vec3 dk=ty<.5?vec3(.018):ty<1.5?vec3(.075,.05,.03):vec3(.10,.08,.055);vC=k==0?dk:k==1?(ty<.5?vec3(.02):ty<1.5?vec3(.62,.60,.55):vec3(.015,.09,.05)):k==2?vec3(.42,.26,.03):(ty<.5?vec3(.02):ty<1.5?vec3(.06,.04,.025):vec3(.36,.33,.29));vN=n;vW=p+iP.xyz;gl_Position=uVP*vec4(vW,1.);}`,
COMMON+`in vec3 vN,vW,vC;out vec4 o;void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 c=vC*(uSunC*(abs(dot(N,uSun))*.7+.15)+hemi(N));o=vec4(tone(fog(c,vW)),1.);if(uTh>.5&&uTh<1.5)o.rgb=vec3(1.,.75,.35);}`];
SH.spr=[COMMON+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iP;layout(location=2)in vec4 iC;layout(location=3)in vec4 iK;uniform mat4 uVP;uniform vec3 uRt,uUp;out vec2 vQ;out vec4 vC;out vec3 vW;flat out float vK;void main(){vec3 r=uRt,u=uUp;if(iK.x>2.5&&iK.x<7.5){r=vec3(1,0,0);u=vec3(0,0,1);}float c=cos(iK.y),s=sin(iK.y);vec2 q=mat2(c,s,-s,c)*aQ*vec2(1.,iK.z);vW=iP.xyz+(r*q.x+u*q.y)*iP.w;vQ=aQ;vC=iC;vK=iK.x;gl_Position=uVP*vec4(vW,1.);if(iK.x>2.75&&iK.x<7.5){vec4 q=uVP*vec4(vW+normalize(uEye-vW)*min(.9,length(uEye-vW)*.25),1.);gl_Position.z=q.z/q.w*gl_Position.w;}}`,
COMMON+`in vec2 vQ;in vec4 vC;in vec3 vW;flat in float vK;out vec4 o;void main(){float r=length(vQ);float a=vC.a;vec3 c=vC.rgb;if(vK>2.5&&vK<3.25&&vC.r>1.5){float d=abs(vQ.y*.9-.35+abs(vQ.x)*.75);a*=smoothstep(.30,.20,d)*smoothstep(1.,.85,abs(vQ.x));if(a<.02)discard;o=vec4(tone(c),a);return;}if(vK>8.5){float an=atan(vQ.y,vQ.x);float ry=pow(.5+.5*sin(an*9.+1.3),5.)*.55+pow(.5+.5*sin(an*14.+4.),7.)*.45+pow(.5+.5*sin(an*5.+2.2),9.)*.5;float cr=exp(-r*17.)*2.2+exp(-r*5.)*.32;a*=(cr+ry*exp(-r*4.6)*.55)*smoothstep(1.,.65,r);o=vec4(mix(vC.rgb,vec3(1.,.97,.90),clamp(cr*.75,0.,1.)),min(a,1.));return;}if(vK<.5){a*=smoothstep(1.,.2,r);c*=uSunC*.55+uSky;}else if(vK<1.5){a*=smoothstep(1.,.0,r);a*=a*2.;c*=3.;}else if(vK<2.5){float n=texture(uN2,vQ*.22+vC.rg*7.).r;a*=smoothstep(.95,.25,r+(n-.5)*.9);c*=uSunC*.5+uSky;}else if(vK>7.5){float y=vQ.y*.5+.5,n=texture(uN2,vec2(vQ.x*.16+.1,vQ.y*.15-uT*.62)).r*.62+texture(uN2,vec2(vQ.x*.38+.3,vQ.y*.30-uT*1.15)).r*.38-.5,w=mix(.52,.03,pow(y,1.15))*smoothstep(-.03,.16,y)+.012,e=abs(vQ.x+n*1.25*y)/w,k=1.-e+n*1.7*y;a*=smoothstep(.02,.42,k)*smoothstep(1.,.85,y);c=mix(vec3(1.5,.16,.01),vec3(2.6,1.25,.30),smoothstep(.10,.75,k))*mix(1.15,.7,y);}else if(vK>3.5){vec2 q=vQ;float e=0.;if(vK<4.5){q.x=abs(q.x);e=smoothstep(1.,.72,length((q-vec2(.36,.05))/vec2(.30,.78)));e*=smoothstep(.02,.10,q.x);}else if(vK<5.5){e=smoothstep(1.,.75,length((q-vec2(0,-.30))/vec2(.46,.38)));for(int i=0;i<4;i++){float f=float(i)-1.5;e=max(e,smoothstep(1.,.7,length((q-vec2(f*.32,.42-abs(f)*.13))/vec2(.15,.21))));}}else if(vK<6.5){e=smoothstep(1.,.85,abs(q.x))*(.55+.45*step(.35,fract(q.y*5.+abs(q.x)*1.2)));}else{e=smoothstep(1.,.8,length((q-vec2(0,-.42))/vec2(.40,.44)))+smoothstep(1.,.8,length((q-vec2(0,.30))/vec2(.46,.62)));}float n=texture(uN2,vW.xz*3.).r;a*=min(e,1.)*(.55+.7*n);c*=uSunC*.35+uSky;}else{float n=texture(uN2,vQ*.18+vW.xz).r;a*=smoothstep(.9,.55,r+(n-.5)*1.1);c*=uSunC*.4+uSky;}if(a<.01)discard;o=vec4(tone(vK>7.5||vK>.5&&vK<1.5?c:fog(c,vW)),min(a,1.));}`];

SH.cave=[COMMON+`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;uniform mat4 uVP;out vec3 vW,vN;out float vA;void main(){vW=aP;vN=aN.xyz;vA=aN.w;gl_Position=uVP*vec4(aP,1.);}`,
COMMON+`in vec3 vW,vN;in float vA;out vec4 o;void main(){vec3 N=normalize(vN),w=abs(N);w=pow(w,vec3(3.));w/=w.x+w.y+w.z;vec3 q=vW;vec4 a=texture(uN2,q.zy*.23)*w.x+texture(uN2,q.xz*.23)*w.y+texture(uN2,q.xy*.23)*w.z,b=texture(uN2,q.zy*1.1)*w.x+texture(uN2,q.xz*1.1)*w.y+texture(uN2,q.xy*1.1)*w.z,g=texture(uN2,q.xz*3.3)*w.y+texture(uN2,q.xy*3.3)*(1.-w.y);
 float fl=smoothstep(.55,.85,N.y);N=normalize(N+vec3(b.b-.5,(a.a-.5)*.6,b.a-.5)*1.25+vec3(a.b-.5,0,a.a-.5)*.9);float cr=smoothstep(.42,.22,a.r)*.7;vec3 c=mix(vec3(.080,.076,.070),vec3(.235,.218,.195),a.r*.55+b.r*.45)*(.55+.7*g.g);c=mix(c,vec3(.24,.15,.085)*(.6+.6*b.r),smoothstep(.55,.75,texture(uN2,q.xz*.05+q.y*.09).r)*.6);c*=1.-.6*cr;c=mix(c,vec3(.13,.105,.080)*(.55+.8*g.r),fl*.75);
 vec3 V=normalize(uEye-vW);float wt=smoothstep(.50,.72,texture(uN2,vec2(q.x+q.z,q.y*.35)*.10).g*.6+a.g*.4)*(1.-fl*.4);vec3 L=uTor.xyz-vW;float d2=dot(L,L);L*=inversesqrt(d2+.01);vec3 H=normalize(L+V);float at=uTor.w/(1.+d2*.05);
 vec3 k=c*hemi(N)*vA;k+=uTorC*at*pow(clamp(dot(N,H),0.,1.),mix(18.,70.,wt))*(.03+.42*wt)*vA;o=vec4(tone(k),1.);}`];
// fragment shaders know where they are, so the torch can light them; film grain needs pixel coordinates
for(const k in SH){let f=SH[k][1];if(/in\s+(highp )?vec3[^;]*\bvW\b/.test(f)&&f.includes('hemi(')){const i=f.lastIndexOf('void main(){')+12;f=f.slice(0,i)+'gW=vW;'+f.slice(i)}SH[k][1]=f.replace('float grain(){return .5;}','float grain(){return h1(floor(gl_FragCoord.xy*.7)+fract(uT*7.13)*97.);}')}
