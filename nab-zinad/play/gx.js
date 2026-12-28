'use strict';
// ===== Skinned models: baked colour and normal pictures, real skeletons, blended clips =====
const GXF={};
{const V=`layout(location=0)in vec4 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aJ;layout(location=3)in vec4 aW;layout(location=4)in vec4 aN;
uniform vec4 uB[180];uniform mat4 uM,uVP;uniform float uBr;
void sk(out vec4 a,out vec4 b,out vec4 c){ivec4 j=ivec4(aJ+.5)*3;a=uB[j.x]*aW.x+uB[j.y]*aW.y+uB[j.z]*aW.z+uB[j.w]*aW.w;b=uB[j.x+1]*aW.x+uB[j.y+1]*aW.y+uB[j.z+1]*aW.z+uB[j.w+1]*aW.w;c=uB[j.x+2]*aW.x+uB[j.y+2]*aW.y+uB[j.z+2]*aW.z+uB[j.w+2]*aW.w;}
`;
SH.skn=[COMMON+V+`uniform float uShell,uN,uFlen;out vec3 vW,vR,vN,vC;out vec2 vU;out float vH,vF;out vec3 vA,vB,vD,vNb,vNw;
void main(){vec4 a,b,c;sk(a,b,c);vec3 n=normalize(aN.xyz);{int k=int(round(aP.w*32767.));float lo=float((k<<24)>>24)/127.,hi=float((k<<16)>>24)/127.;vec3 q=vec3(lo,hi,1.-abs(lo)-abs(hi));if(q.z<0.)q.xy=(1.-abs(q.yx))*vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.);vNb=normalize(q);vNw=n; }vec3 r=aP.xyz*2.7305833;float h=uShell<0.?float(gl_InstanceID+1)/uN:0.,L=aN.w*.06375;vR=r;vF=L;vH=h;r+=n*uBr*.004;if(uShell<0.)r+=normalize(n+vec3(-.55,-.30,0.)*(.35+h))*L*h;
vec4 q=vec4(r,1.);vec3 p=vec3(dot(a,q),dot(b,q),dot(c,q));mat3 S=mat3(uM);vA=S*vec3(a.x,b.x,c.x);vB=S*vec3(a.y,b.y,c.y);vD=S*vec3(a.z,b.z,c.z);vN=mat3(vA,vB,vD)*n;vC=vec3(aU,aP.w);vU=aU;vW=(uM*vec4(p,1.)).xyz;gl_Position=uVP*vec4(vW,1.);}`,
COMMON+SHADOW+`uniform vec4 uWd[3];uniform float uDead,uGlow,uTex,uSpec,uBk,uMsk;uniform sampler2D uAl,uNr,uMk2;uniform vec3 uTint,uC1,uC2,uC3,uCb,uCg,uSkn;uniform vec4 uPat2;in vec3 vW,vR,vN,vC;in vec2 vU;in float vH,vF;in vec3 vA,vB,vD,vNb,vNw;out vec4 o;
${SKP}void main(){gW=vW;vec3 V=normalize(uEye-vW),N,col,jem=vec3(0.);float a=1.,H=.5;
 if(uTex>.5){vec4 al=texture(uAl,vU);col=al.rgb*al.rgb;col=mix(vec3(dot(col,vec3(.3,.6,.1))),col,.90)*(1.-.27*uSkn.x);vec3 tn=texture(uNr,vU).xyz*2.-1.;{vec3 na=normalize(vNb),nb=normalize(vNw),k=cross(na,nb);float d=max(dot(na,nb),-.6);tn=tn*d+cross(k,tn)+k*dot(k,tn)/(1.+d);}
#ifdef LITE
 N=normalize(vN);
#else
 N=normalize(mat3(vA,vB,vD)*tn);
#endif
 
  if(uMsk>.5){vec3 m=texture(uMk2,vU).rgb;float lu=dot(col,vec3(.3,.55,.15));
   if(m.r>.02&&uC1.x>=0.){vec3 k=uC1;if(uPat2.x>.5){vec2 h=skin(uPat2.x,vec2(vR.z+vR.x*.6,vR.y)*uPat2.y,vR*uPat2.y);k=mix(uC1,uCb,h.x);jem+=uCg*h.y*(.72+.38*sin(uT*2.2-vR.y*9.))*m.r;}col=mix(col,k*clamp(lu*uPat2.z,.30,1.9),m.r);}
   if(m.g>.02&&uC2.x>=0.){vec3 k=uC2;if(uPat2.w>.5){vec2 h=skin(uPat2.w,vec2(vR.z+vR.x*.6,vR.y)*uPat2.y,vR*uPat2.y);k=mix(uC2,uCb*.8,h.x);}col=mix(col,k*clamp(lu*uPat2.z*1.1,.30,1.9),m.g);}
   if(m.b>.02&&uC3.x>=0.)col=mix(col,uC3*clamp(lu*uPat2.z*1.5,.35,2.2),m.b);}
 }else{col=vC*vC;N=normalize(vN);}
 {float mxc=max(col.r,max(col.g,col.b));col*=1.-.30*smoothstep(.42,.95,mxc);}
 vec3 Nv=normalize(vN);
 if(uTint.x>=0.)col=mix(col,uTint*(.35+1.6*dot(col,vec3(.4,.45,.15))),.80);
 float wet=0.;for(int i=0;i<3;i++)if(uWd[i].w>0.){vec3 q=vR-uWd[i].xyz;if(q.y<0.)q.y*=.30;float n=texture(uNz,vR*3.).r;wet=max(wet,smoothstep(uWd[i].w,uWd[i].w*.35,length(q)+(n-.5)*uWd[i].w*.9));}
 if(vF>.0012){
#ifdef LITE
 H=clamp((texture(uNz,vR*vec3(5.,8.5,8.5)).r-.5)*1.7+.5,0.,1.);
#else
 vec3 t=vec3(1.,.35,0.);float s=0.;for(int i=-2;i<=2;i++)s+=texture(uNz,(vR+t*float(i)*.0045)*8.5).r;H=clamp((s/5.-.5)*2.6+.5,0.,1.);
#endif
 if(vH>0.){a=smoothstep(vH-.14,vH+.14,H*1.05);if(a<.08)discard;col*=mix(.80,1.16,vH)*mix(.86,1.12,H);}else col*=.90;}
 else if(vH>0.)discard;
 col=mix(col,vec3(.10,.004,.003)*(.6+H),wet*.9);col=mix(col,vec3(.62,.66,.70),uSnow*smoothstep(.55,.95,Nv.y)*smoothstep(.40,.75,H+.2*texture(uNz,vR*2.).r)*.40*(1.-uMsk));
 float nl=dot(N,uSun),sh=shadow(vW+Nv*.02,.0010,gl_FragCoord.xy),fz=vF>.0012?1.:0.,wr=mix(.05,.20,fz)+uSkn.x*.10,dif=clamp((nl+wr)/(1.+wr),0.,1.);vec3 Hv=normalize(uSun+V);
 float ao=.62+.38*clamp(dot(N,Nv),0.,1.),up=clamp(N.y*.5+.5,0.,1.),rim=pow(1.-clamp(dot(N,V),0.,1.),3.),sp=pow(clamp(dot(N,Hv),0.,1.),mix(26.,70.,wet))*smoothstep(-.1,.3,nl);
 vec3 c=col*(uSunC*dif*sh+hemi(N)*ao*1.05+uGnd*.5*clamp(-N.y,0.,1.)*ao)+uSunC*sp*sh*(uSpec+wet*.15)*(col+.15)+rim*(col*.7+.03)*(hemi(N)*.7*ao+uSunC*.30*sh*clamp(dot(-V,uSun)*.6+.5,0.,1.))*mix(.55,1.,fz)+hemi(reflect(-V,N))*uSpec*.22*(.25+rim*2.)*ao+jem;(void)0;
 o=vec4(tone(fog(c,vW)),a);if(uTh>.5){float q=.55+.45*clamp(dot(N,V),0.,1.);float w=mix(1.,.35,uDead);o.rgb=uTh>1.5?o.rgb+vec3(.05,.30,.09)*(.35+.65*pow(1.-clamp(dot(N,V),0.,1.),2.)):mix(vec3(.75,.12,.02),vec3(1.,.93,.55),q*q)*w+.05;}}`.replace('(void)0;','').replace('float grain(){return .5;}','float grain(){return h1(floor(gl_FragCoord.xy*.7)+fract(uT*7.13)*97.);}')];
SH.sknD=[COMMON+V+`void main(){vec4 a,b,c;sk(a,b,c);vec4 q=vec4(aP.xyz*2.7305833,1.);gl_Position=uVP*uM*vec4(dot(a,q),dot(b,q),dot(c,q),1.);}`,HEAD+`void main(){}`]}
// quaternions as four numbers in a flat array
const Q4={mul(o,k,a,i,b,j){const ax=a[i],ay=a[i+1],az=a[i+2],aw=a[i+3],bx=b[j],by=b[j+1],bz=b[j+2],bw=b[j+3];o[k]=aw*bx+ax*bw+ay*bz-az*by;o[k+1]=aw*by-ax*bz+ay*bw+az*bx;o[k+2]=aw*bz+ax*by-ay*bx+az*bw;o[k+3]=aw*bw-ax*bx-ay*by-az*bz},
 ax:(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)]},m:(a,b)=>{const o=[0,0,0,1];Q4.mul(o,0,a,0,b,0);return o},rot(q,i,v){const x=q[i],y=q[i+1],z=q[i+2],w=q[i+3],tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);return[v[0]+w*tx+y*tz-z*ty,v[1]+w*ty+z*tx-x*tz,v[2]+w*tz+x*ty-y*tx]},
 // the turn that carries one pair of directions onto another
 frame(d0,n0,d1,n1){const B=(d,n)=>{d=V3.nrm(d);const s=V3.nrm(V3.crs(d,n));return[d,V3.crs(s,d),s]},A=B(d0,n0),C=B(d1,n1),m=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)m.push(C[0][r]*A[0][c]+C[1][r]*A[1][c]+C[2][r]*A[2][c]);const t=m[0]+m[4]+m[8];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4]}else if(m[0]>m[4]&&m[0]>m[8]){const s=Math.sqrt(1+m[0]-m[4]-m[8])*2;q=[s/4,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s]}else if(m[4]>m[8]){const s=Math.sqrt(1+m[4]-m[0]-m[8])*2;q=[(m[1]+m[3])/s,s/4,(m[5]+m[7])/s,(m[2]-m[6])/s]}else{const s=Math.sqrt(1+m[8]-m[0]-m[4])*2;q=[(m[2]+m[6])/s,(m[5]+m[7])/s,s/4,(m[3]-m[1])/s]}return q}};
const GX={
 async bytes(s){return s?inflate(s):null},
 un(b,n,k,T=Int16Array){const o=new T(n*k),u=new Uint8Array(o.buffer),z=k*T.BYTES_PER_ELEMENT;for(let c=0;c<z;c++)for(let i=0,j=c*n;i<n;i++)u[i*z+c]=b[j+i];return o},
 async pic(b,mx){const d=atob(b),u=new Uint8Array(d.length);for(let i=0;i<d.length;i++)u[i]=d.charCodeAt(i);const B=new Blob([u],{type:'image/webp'}),o={premultiplyAlpha:'none',colorSpaceConversion:'none'};let im=await createImageBitmap(B,o);if(im.width>mx){const w=im.width;im.close&&im.close();void w;im=await createImageBitmap(B,{...o,resizeWidth:mx,resizeHeight:mx,resizeQuality:'high'});if(im.width!==mx){const c=document.createElement('canvas');c.width=c.height=mx;c.getContext('2d').drawImage(im,0,0,mx,mx);im=c}}return im},
 script:src=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{e.remove();no(Error('net'))};document.head.append(e)}),
 fams:{},
 fam(f){return GX.fams[f]||(GX.fams[f]=(async()=>{if(!GXF[f])await GX.script('sp/f_'+f+'.js');const J=GXF[f],B=GX.bytes,[F,F1,uv,j,w,j1,w1,N0]=await Promise.all([J.F,J.F1,J.uv,J.J,J.W,J.J1,J.W1,J.N].map(B));const ix=(b,n)=>{const o=GX.un(b,n,1,Uint16Array);for(let i=1;i<n;i++)o[i]+=o[i-1];return o};const o={n:J.par.length,par:J.par,names:J.names,roles:J.roles,nv:J.nv,n1:J.n1,F:ix(F,J.nf),F1:ix(F1,J.nf1),uv:GX.un(uv,J.nv,2,Uint16Array),J:j,W:w,J1:j1,W1:w1,N0:GX.un(N0,J.nv,3,Int8Array),C:{},nrm:J.nrm,msk:J.msk};for(const k in J.clips){const c=J.clips[k],q=GX.un(await B(c.q),c.n*o.n*4,1),p=new Int16Array((await B(c.p)).buffer),Q=new Float32Array(q.length);for(let i=0;i<q.length;i++)Q[i]=q[i]/32000;o.C[k]={d:c.d,n:c.n,q:Q,p:Float32Array.from(p,v=>v/10000)}}J.F=J.F1=J.uv=J.J=J.W=J.J1=J.W1=J.N=null;return o})().catch(e=>{delete GX.fams[f];throw e}))},
 async load(k,a){const g=a.gx,F=await GX.fam(g.f),B=GX.bytes,[P,N,L,P1,N1,C1]=await Promise.all([g.P,g.N,g.L,g.P1,g.N1,g.C1].map(B));const pk=(P,n)=>{const o=GX.un(P,n,3);for(let i=3;i<o.length;i++)o[i]+=o[i-3];return o},mk=(n,P,N,J,W,uv,c,L)=>{const u=new Uint8Array(n*24),s=new Int16Array(u.buffer),h=new Uint16Array(u.buffer),b=new Int8Array(u.buffer);for(let i=0;i<n;i++){const q=i*12,z=i*24;s[q]=P[i*3];s[q+1]=P[i*3+1];s[q+2]=P[i*3+2];if(uv){h[q+4]=uv[i*2];h[q+5]=uv[i*2+1];const x=F.N0[i*3],y=F.N0[i*3+1],w=F.N0[i*3+2],t=Math.abs(x)+Math.abs(y)+Math.abs(w)||1;let a=x/t,e=y/t;if(w<0){const r=(1-Math.abs(e))*(a<0?-1:1);e=(1-Math.abs(a))*(e<0?-1:1);a=r}b[z+6]=Math.round(a*127);b[z+7]=Math.round(e*127)}else{h[q+4]=c[i]*257;h[q+5]=c[n+i]*257;s[q+3]=c[2*n+i]*128}for(let k=0;k<4;k++){u[z+12+k]=J[k*n+i];u[z+16+k]=W[k*n+i]}for(let k=0;k<3;k++)b[z+20+k]=N[i*3+k];b[z+23]=L?L[i]>>1:0}return u};
  const v0=mk(F.nv,pk(P,F.nv),GX.un(N,F.nv,3,Int8Array),F.J,F.W,F.uv,null,L),v1=mk(F.n1,pk(P1,F.n1),GX.un(N1,F.n1,3,Int8Array),F.J1,F.W1,null,C1);let v2=null,hf=null;if(g.hn){const[hP,hN,hC,hF]=await Promise.all([g.hP,g.hN,g.hC,g.hF].map(B)),J=new Uint8Array(g.hn*4),W=new Uint8Array(g.hn*4);J.fill(F.roles.head,0,g.hn);W.fill(255,0,g.hn);v2=mk(g.hn,pk(hP,g.hn),GX.un(hN,g.hn,3,Int8Array),J,W,null,hC);hf=GX.un(hF,g.hf,1,Uint16Array);for(let i=1;i<hf.length;i++)hf[i]+=hf[i-1];g.hP=g.hN=g.hC=g.hF=null}
  g.P=g.N=g.L=g.P1=g.N1=g.C1=null;const b=new Float32Array(F.n*3);g.b.forEach((q,i)=>b.set(q,i*3));const o={f:F,fk:g.f,b,v:[v0,v1],hv:v2,hf,alb:g.alb,sp:g.sp,ts:g.ts||1,wk:g.wk,rn:g.rn,fur:Math.max(...L.subarray(0,F.nv))>3,rig:a.rig,g};await GX.gpu(o);return o},
 async gpu(o){const F=o.f;if(!F.tn){F.tn=await R.gxTex(await GX.pic(F.nrm,R.low?512:1024));if(F.msk)F.tm=await R.gxTex(await GX.pic(F.msk,512))}const mx=R.low?512:o.rig.human?1536:1024;o.ta=await R.gxTex(await GX.pic(o.alb,mx),true);o.m=[R.gxMesh(o.v[0],F.F),R.gxMesh(o.v[1],F.F1)];o.hm=o.hv?R.gxMesh(o.hv,o.hf):null},
 async restore(){Hr.g=null;if(Hr.d)Hr.load().catch(()=>{});for(const f in GX.fams)try{const F=await GX.fams[f];F.tn=F.tm=null}catch(e){}for(const k in R.sp)if(R.sp[k].gx)await GX.gpu(R.sp[k].gx)},
 // gait and idle clocks live in the pose, so a replay can copy them
 step(a,dt){const p=a.pose,x=a.sp.gx,F=x.f,sc=a.scale||1,W=F.C.walk,Rn=F.C.run,vw=W?x.wk/W.d*sc:1.2,v=Math.abs(a.v);p.rn=Rn?sst(vw*1.35,vw*2.3,v):0;p.mv=cl(v/(vw*.45));p.gp=((p.gp||0)+a.v*dt/(mix(x.wk,x.rn,p.rn)*sc))%1;if(p.gp<0)p.gp+=1;p.it=(p.it===undefined?a.seed:p.it)+dt;p.gr=a.gr||0},
 clip(F,k,u,w,O,T,first){const c=F.C[k],x=u*c.n,i=Math.floor(x)%c.n,j=(i+1)%c.n,f=x-Math.floor(x),n=F.n*4,A=i*n,B=j*n,q=c.q;for(let z=0;z<n;z+=4){let s=0;const e=first?1:Math.sign(O[z]*q[A+z]+O[z+1]*q[A+z+1]+O[z+2]*q[A+z+2]+O[z+3]*q[A+z+3])||1;s=q[A+z]*q[B+z]+q[A+z+1]*q[B+z+1]+q[A+z+2]*q[B+z+2]+q[A+z+3]*q[B+z+3]<0?-1:1;for(let y=z;y<z+4;y++)O[y]+=w*e*(q[A+y]*(1-f)+q[B+y]*f*s)}for(let y=0;y<3;y++)T[y]+=w*(c.p[i*3+y]*(1-f)+c.p[j*3+y]*f)},
 D:new Float32Array(256),E:new Float32Array(256),L:new Float32Array(4),P:new Float32Array(192),
 pose(a){const p=a.pose,x=a.sp.gx,F=x.f,n=F.n,r=F.roles,D=GX.D,E=GX.E,P=GX.P,b=x.b,T=[0,0,0],hu=x.rig.human;D.fill(0,0,n*4);const dk=a.dead?sst(.05,.55,a.dt):0,lay=sst(0,1,a.lay||0),st=Math.max(dk,lay,a.held||a.snare&&!a.dead?1:0),mv=(p.mv||0)*(1-st),rn=p.rn||0;
  // clips
  if(hu||!F.C.idle){for(let i=0;i<n;i++)D[i*4+3]=(1-mv)}else GX.clip(F,'idle',(p.it||0)/F.C.idle.d%1,(1-mv)*(1-dk*.999),D,T,true);if(dk)for(let i=0;i<n;i++)D[i*4+3]+=(1-mv)*dk*.999;
  if(mv>.001){if(rn<1)GX.clip(F,'walk',p.gp||0,mv*(1-rn),D,T,mv>.999);if(rn>0&&F.C.run)GX.clip(F,'run',p.gp||0,mv*rn,D,T,mv*rn>.999)}
  if(x.ts!==1)for(let k=0;k<3;k++)T[k]*=x.ts;
  for(let z=0;z<n*4;z+=4){const l=Math.hypot(D[z],D[z+1],D[z+2],D[z+3])||1;D[z]/=l;D[z+1]/=l;D[z+2]/=l;D[z+3]/=l}
  // extra turns on single joints
  E.fill(0,0,n*4);for(let i=0;i<n;i++)E[i*4+3]=1;const turn=(i,q)=>{if(i>=0)Q4.mul(E,i*4,E.slice(i*4,i*4+4),0,q,0)},yz=(y,z)=>Q4.m(Q4.ax(0,1,0,y),Q4.ax(0,0,1,z));
  const N=r.neck,nn=N.length;for(let i=0;i<nn;i++)turn(N[i],yz(p.neck[0]/nn,p.neck[1]*(hu||nn<2?1/nn:i===0?.52:i===1?(nn>2?.26:.48):.22/(nn-2))));turn(r.head,Q4.m(yz(p.head[0],p.head[1]),Q4.ax(1,0,0,p.head[2])));
  if(!hu){for(let s=0;s<2;s++)turn(r.ears[s],Q4.ax(0,1,0,(s?1:-1)*p.ear[s]*.6));const tl=r.tail,tw=p.tail*.5/Math.max(tl.length,1);for(const i of tl)turn(i,Q4.ax(0,1,0,tw));if(p.sp&&st<.5&&!F.C.run)turn(r.spine[0],Q4.ax(0,0,1,-p.sp));if(st>0)for(let i=0;i<4;i++){const l=r.legs[i];turn(l[0],Q4.ax(0,0,1,p.leg[i*2]*st));turn(l[2],Q4.ax(0,0,1,p.leg[i*2+1]*st));turn(l[3],Q4.ax(0,0,1,(p.ft?p.ft[i]:0)*st*.6))}}
  else GX.human(a,turn,T,mv);
  const O=a.bn&&a.bn.length===n*12?a.bn:(a.bn=new Float32Array(n*12)),Wq=GX.Wq||(GX.Wq=new Float32Array(256)),tmp=GX.L;for(let i=0;i<n;i++){const u=F.par[i],z=i*4;if(u<0){Q4.mul(Wq,z,E,z,D,z);for(let k=0;k<3;k++)P[i*3+k]=b[i*3+k]+T[k]}else{const y=u*4;tmp[0]=-D[y];tmp[1]=-D[y+1];tmp[2]=-D[y+2];tmp[3]=D[y+3];const l=GX.l||(GX.l=new Float32Array(4)),m=GX.mm||(GX.mm=new Float32Array(4));Q4.mul(l,0,tmp,0,D,z);Q4.mul(m,0,E,z,l,0);Q4.mul(Wq,z,Wq,y,m,0);const v=Q4.rot(Wq,y,[b[i*3]-b[u*3],b[i*3+1]-b[u*3+1],b[i*3+2]-b[u*3+2]]);for(let k=0;k<3;k++)P[i*3+k]=P[u*3+k]+v[k]}}
  if(hu&&a.mq&&a.mf!==undefined){Wq.set(a.mq);P.set(a.mp)}
  if(hu&&a.hold)GX.arms(a,Wq,P);
  for(let i=0;i<n;i++){const z=i*4,X=Wq[z],Y=Wq[z+1],Z=Wq[z+2],w=Wq[z+3],o=i*12,bx=b[i*3],by=b[i*3+1],bz=b[i*3+2];O[o]=1-2*(Y*Y+Z*Z);O[o+1]=2*(X*Y-Z*w);O[o+2]=2*(X*Z+Y*w);O[o+4]=2*(X*Y+Z*w);O[o+5]=1-2*(X*X+Z*Z);O[o+6]=2*(Y*Z-X*w);O[o+8]=2*(X*Z-Y*w);O[o+9]=2*(Y*Z+X*w);O[o+10]=1-2*(X*X+Y*Y);for(let k=0;k<3;k++)O[o+k*4+3]=P[i*3+k]-(O[o+k*4]*bx+O[o+k*4+1]*by+O[o+k*4+2]*bz)}
  return O},
 // where a joint sits now, in the animal's own space
 joint(a,i,v){const O=a.bn;if(!O)return[0,0,0];const o=i*12;return[0,1,2].map(k=>O[o+k*4]*v[0]+O[o+k*4+1]*v[1]+O[o+k*4+2]*v[2]+O[o+k*4+3])},
 mat(a,i){const O=a.bn,o=i*12;return new Float32Array([O[o],O[o+4],O[o+8],0,O[o+1],O[o+5],O[o+9],0,O[o+2],O[o+6],O[o+10],0,O[o+3],O[o+7],O[o+11],1])},
 human(a,turn,T,mv){const p=a.pose,r=a.sp.gx.f.roles,X=(i,x,y,z)=>turn(i,Q4.m(Q4.ax(0,1,0,y),Q4.m(Q4.ax(0,0,1,z),Q4.ax(1,0,0,x)))),t=(p.it||0),k=1-mv;turn(r.spine[1],Q4.ax(0,0,1,Math.sin(t*1.5)*.012));for(let s=0;s<2;s++){if(a.hold&&a.hold.h[s])continue;const bb=a.sp.gx.b,A0=r.arms[s][0]*3,H0=r.arms[s][2]*3,th=Math.atan2(Math.abs(bb[H0+2]-bb[A0+2]),bb[A0+1]-bb[H0+1])-.15,g=s?-1:1,tk=a.talk?Math.max(0,p.leg[s*2+1]-.18)*.9:0;X(r.arms[s][0],g*th*k,0,tk*.5);X(r.arms[s][1],0,0,.16*k+tk)}
  const q=p.sit||0;if(q>0){for(let s=0;s<2;s++){const l=r.legs[s],o=s?-1:1;turn(l[0],Q4.m(Q4.ax(1,0,0,-o*.50*q),Q4.ax(0,0,1,1.25*q)));turn(l[1],Q4.ax(0,0,1,-1.35*q));turn(l[2],Q4.ax(0,0,1,.15*q))}}
  const c=p.cr||0;if(c>0){for(let s=0;s<2;s++){const l=r.legs[s];turn(l[0],Q4.ax(0,0,1,c*1.05));turn(l[1],Q4.ax(0,0,1,-c*1.75));turn(l[2],Q4.ax(0,0,1,c*.70))}T[1]-=c*.30;turn(r.spine[0],Q4.ax(0,0,1,-c*.18))}},
 // both hands on the weapon
 arms(a,Wq,P){const x=a.sp.gx,F=x.f,r=F.roles,b=x.b,B=i=>[b[i*3],b[i*3+1],b[i*3+2]],at0=(G,v,w=1)=>M4.pt(G,v,w);for(let s=0;s<2;s++){if(!a.hold.h[s])continue;const G=a.hold.h[s].M||a.hold.M,at=(v,w)=>at0(G,v,w);const[u,f,h]=r.arms[s],S=[P[u*3],P[u*3+1],P[u*3+2]],H=a.hold.h[s],T=at(H.p),b0=B(u),b1=B(f),b2=B(h),d0=V3.sub(b1,b0),d1=V3.sub(b2,b1),l1=V3.len(d0),l2=V3.len(d1);let D=V3.sub(T,S),L=V3.len(D);const m=(l1+l2)*.995;if(L>m){D=D.map(v=>v*m/L);L=m}const e=V3.nrm(D),c=cl((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),sn=Math.sqrt(1-c*c);let q=H.e;q=V3.nrm(V3.sub(q,e.map(v=>v*V3.dot(q,e))));const E=[0,1,2].map(k=>S[k]+e[k]*l1*c+q[k]*l1*sn),K=[0,1,2].map(k=>S[k]+D[k]),e1=V3.sub(E,S),e2=V3.sub(K,E),n0=V3.nrm(V3.crs(d0,[1,0,0])),nT=V3.nrm(V3.crs(e1,e2));Wq.set(Q4.frame(d0,n0,e1,nT),u*4);Wq.set(Q4.frame(d1,n0,e2,nT),f*4);P.set(E,f*3);P.set(K,h*3);const hd=r.hand[s];Wq.set(Q4.frame(hd.d,hd.n,at(H.d,0),at(H.n,0)),h*4);let pq=h;for(let z=0;z<hd.f.length;z++){const i=hd.f[z],v=Q4.rot(Wq,pq*4,V3.sub(B(i),B(pq)));P.set([0,1,2].map(k=>P[pq*3+k]+v[k]),i*3);const cq=Q4.ax(...hd.a,H.c[z]);Q4.mul(Wq,i*4,Wq,pq*4,cq,0);pq=i}}}
};
