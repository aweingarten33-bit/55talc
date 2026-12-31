/* the same strands Home draws, live, in the band at the top of the page. The still picture stays if this can't run */
(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
/* Home and Podcast have their own top: there it only runs in the menu, and only once the menu is opened */
const MENU=!!document.currentScript.dataset.menu,D=document.getElementById('drawer'),isOpen=()=>document.body.classList.contains('open');
const start=()=>{
const N=1100,K=64,cv=document.createElement('canvas');cv.className='strands';cv.setAttribute('aria-hidden','true');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false});if(!gl)return;const hdr=!!gl.getExtension('EXT_color_buffer_float');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},G=()=>(R()+R()+R()-1.5)*1.15;
/* shapes: 0 fan, 1 rock, 2 stream, 3 body (lungs/pleura). Slot 4 unused, 5 iris. pos = xyz + brightness, meta = kind */
const ROWS=Math.ceil(N/8),PX=new Float32Array(512*ROWS*4),MT=new Float32Array(N*4);
const put=(s,n,k,x,y,z,b)=>{const o=((s*ROWS+(n>>3))*512+(n&7)*64+k)*4;PX[o]=x;PX[o+1]=y;PX[o+2]=z;PX[o+3]=b};
const amb=n=>n<40;
for(let n=0;n<N;n++){const A=amb(n),r=(n-40)/(N-40),a=A?R():r;MT[n*4]=A?4:0;for(let q=0;q<2;q++)R();
  /* fan */{let u=clamp(.5+(a-.5)+G()*.03);if(R()<.55)u=Math.round(u*6)/6+G()*.045;const th=(.5-u)*2.05,dr=.35+R()*.5,late=R(),az=(R()-.5)*1.4,len=.6+R()*.55,cu=(R()-.5)*.9,b=.35+R()*.75;let x=0,y=0,z=0;for(let k=0;k<K;k++){const t=k/(K-1),q=lerp(1-Math.exp(-t/.16),1-Math.exp(-((t/.3)**2)),late);let h=th*q+cu*t*t*th*.55-dr*t*t*.55;h=Math.max(h,-1.62);put(0,n,k,x,y,z,b*(1-t*.55));const d=len/(K-1);x-=Math.cos(h)*Math.cos(az*q)*d;y+=Math.sin(h)*d;z+=Math.sin(az*q)*Math.cos(h)*d}}
}
const VS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D uP,uM;uniform int uA,uB;uniform float uAmb,uMix,uT,uGrow,uWA,uWB,uScan,uAsp,uDpr,uWide,uFocus,uDof,uShow;
uniform mat3 uRA,uRB;uniform vec4 uTA,uTB,uDim;uniform vec2 uRes;out vec4 vC;out float vX;
const int NN=${N};const int RW=${ROWS};
float h(float n){return fract(sin(n*91.345+3.1)*43758.5453);}
vec4 T(int s,int k,int id){return texelFetch(uP,ivec2((id%8)*64+k,s*RW+id/8),0);}
float seen(int kind,float y){float d=y-uScan,p=smoothstep(-.03,.03,d),l=exp(-d*d*130.);
 if(kind==1)return mix(1.,.2,p)+l*3.2;if(kind==4)return .25+p*1.6+l*2.6;return p*.62+l*2.6;}
vec3 wave(vec3 p,float t,float a,float r1,float r2){float f=1.6+r1*2.,q=a*smoothstep(0.,.35,t);float w=uT*(.35+r2*.55)*1.4;return p+vec3(0.,sin(t*f*4.+r2*6.28-w),cos(t*f*3.+r1*6.28-w))*q;}
vec3 pos(int k,int id,out float b,float r1,float r2,float m){float t=float(k)/63.;vec4 a=T(uA,k,id),c=T(uB,k,id);
 int ka=int(texelFetch(uM,ivec2(id,uA),0).x),kb=int(texelFetch(uM,ivec2(id,uB),0).x);
 float ba=a.w*(uA==3?seen(ka,a.y)*smoothstep(-.78,-.42,a.y):1.),bb=c.w*(uB==3?seen(kb,c.y)*smoothstep(-.78,-.42,c.y):1.);
 vec3 pa=uRA*wave(a.xyz,t,uWA,r1,r2)*uTA.w+uTA.xyz,pb=uRB*wave(c.xyz,t,uWB,r1,r2)*uTB.w+uTB.xyz;
 float u=sin(3.14159*m);b=mix(ba,bb,m);return mix(pa,pb,m)+u*.3*vec3(sin(t*4.+r1*6.+uT*.4),cos(t*3.+r2*6.),sin(t*5.+r2*4.));}
vec4 proj(vec3 p){float w=6.-p.z;return vec4(p.x*3.732/uAsp,p.y*3.732,0.,w);}
float stag(float r){return smoothstep(0.,1.,clamp(uMix*1.45-r*.45,0.,1.));}
float dim(vec2 n,float r){return mix(uDim.w,1.,smoothstep(-.06,.09,dot(n,uDim.xy)-uDim.z+(r-.5)*.07));}`;
const FS_THREAD=VS+`
void main(){int id=gl_InstanceID,k=gl_VertexID>>1;float sd=(gl_VertexID&1)==0?-1.:1.,f=float(id),r1=h(f),r2=h(f+.5),r3=h(f+.25);float m=stag(r1);
 float b,q;int k0=max(k-1,0),k1=min(k+1,63);vec4 c=proj(pos(k,id,b,r1,r2,m)),a=proj(pos(k0,id,q,r1,r2,m)),d=proj(pos(k1,id,q,r1,r2,m));
 vec2 dir=(d.xy/max(d.w,.05)-a.xy/max(a.w,.05))*uRes;float L=length(dir);vec2 n=L>1e-4?vec2(-dir.y,dir.x)/L:vec2(0.,1.);
 bool am=id<40;float base=uWide*uDpr*(6./max(c.w,.4))*(.55+.9*r2)*(am?2.1*uAmb:1.),blur=min(abs(c.w-uFocus)*uDof*uDpr,40.),w=base+blur;
 float t=float(k)/63.,g=uGrow*(.86+.14*r3);float vis=1.-smoothstep(g-.06,g,t*.999);if(uGrow>=1.)vis=1.;
 float flow=.78+.5*pow(.5+.5*sin(t*7.-uT*(.7+r3)+r1*6.28),6.);
 vec2 ndc=c.xy/max(c.w,.05);
 float al=b*vis*flow*(base/w)*smoothstep(.25,1.1,c.w)*dim(ndc,r1)*step(r3,uShow);if(!am)al*=.62;
 vec3 hi=vec3(.80,.93,.98),md=vec3(.20,.50,.66),dp=vec3(.035,.14,.21);vec3 col=mix(mix(dp,md,smoothstep(.0,.5,b)),hi,smoothstep(.45,1.25,b));if(am)col=vec3(1.,.42,.05)*2.3;
 vC=vec4(col*al,1.);vX=sd;c.xy+=n*sd*w*2.2/uRes*c.w;gl_Position=c;}`;
const FF=`#version 300 es
precision highp float;in vec4 vC;in float vX;out vec4 o;void main(){float x=vX*2.2;if(!(vC.r+vC.g+vC.b>=0.))discard;o=vec4(vC.rgb*(exp(-x*x*2.4)*.75+exp(-x*x*14.)*.7),1.);}`;
const VQ=`#version 300 es
out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,0.,1.);}`;
const FBL=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D t;uniform vec2 d;out vec4 o;void main(){vec3 c=texture(t,u).rgb*.2042;float w[4]=float[4](.1801,.1238,.0663,.0276);for(int i=0;i<4;i++){vec2 e=d*float(i+1);c+=(texture(t,u+e).rgb+texture(t,u-e).rgb)*w[i];}o=vec4(c,1.);}`;
const FC=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D a,b,c;uniform float uT,uFade;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}
void main(){vec3 x=texture(a,u).rgb+texture(b,u).rgb*.42+texture(c,u).rgb*.55;x=1.-exp(-x*1.08);vec3 s=vec3(.1176,.2078,.2510)*(1.12-.35*length(u-.5));vec3 r=sqrt(x)*uFade;o=vec4(s+(1.-s)*r+(h(gl_FragCoord.xy+floor(uT*12.))-.5)*.018,1.);}`;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};

 let PT,PBL,PC;try{PT=prog(FS_THREAD,FF);PBL=prog(VQ,FBL);PC=prog(VQ,FC)}catch(e){return}
 const tex=(w,h,i,f,t,d,fl)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,d);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,fl);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);return x};
 const tP=tex(512,ROWS,gl.RGBA32F,gl.RGBA,gl.FLOAT,PX,gl.NEAREST),tM=tex(N,1,gl.RGBA32F,gl.RGBA,gl.FLOAT,MT,gl.NEAREST),empty=gl.createVertexArray();gl.bindVertexArray(empty);
 let W=0,H=0,dpr=1,asp=1,cw=0,FBO=[],last=0,host=null,t0=0;
 const target=(w,h)=>{const t=tex(w,h,hdr?gl.RGBA16F:gl.RGBA8,gl.RGBA,hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null,gl.LINEAR),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
 function size(){cw=cv.clientWidth;const ch=cv.clientHeight;if(!cw||!ch)return false;dpr=cw>900?1:Math.min(devicePixelRatio||1,2);const w=Math.round(cw*dpr),h=Math.round(ch*dpr);if(w===W&&h===H)return true;W=cv.width=w;H=cv.height=h;asp=w/h;FBO.forEach(f=>{gl.deleteTexture(f.t);gl.deleteFramebuffer(f.f)});FBO=[target(w,h),target(w>>2||1,h>>2||1),target(w>>2||1,h>>2||1),target(w>>3||1,h>>3||1),target(w>>3||1,h>>3||1)];return true}
 const SEL='main.pg h1,main.rs .rh1 h1,#q>h2:first-of-type',I=[1,0,0,0,1,0,0,0,1];
 const ease=x=>1-(1-x)**3;function draw(t){const g=.12+.9*ease(clamp((t-20)/1.9));const HW=1.608*asp,k=clamp(cw/820,.5,1),T=[HW*1.02,-.05+Math.sin(t*.32)*.07,0,HW*(2.12+.02*Math.sin(t*.21))];
  gl.bindFramebuffer(gl.FRAMEBUFFER,FBO[0].f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  const u=PT.u;gl.useProgram(PT.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tP);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tM);gl.uniform1i(u.uP,0);gl.uniform1i(u.uM,1);gl.uniform1i(u.uA,0);gl.uniform1i(u.uB,0);gl.uniformMatrix3fv(u.uRA,false,I);gl.uniformMatrix3fv(u.uRB,false,I);gl.uniform4fv(u.uTA,T);gl.uniform4fv(u.uTB,T);gl.uniform4fv(u.uDim,[0,1,-2,1]);gl.uniform2f(u.uRes,W,H);
  for(const[a,v]of Object.entries({uAmb:2.4,uMix:0,uT:t,uGrow:g,uWA:.05,uWB:.05,uScan:0,uAsp:asp,uDpr:dpr,uWide:1.05*k,uFocus:6,uDof:.9*k,uShow:1}))if(u[a])gl.uniform1f(u[a],v);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,K*2,N);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);gl.useProgram(PBL.p);gl.uniform1i(PBL.u.t,0);
  const bl=(s,d,x,y)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.uniform2f(PBL.u.d,x/d.w,y/d.h);gl.drawArrays(gl.TRIANGLES,0,3)};
  bl(FBO[0],FBO[2],1,0);bl(FBO[2],FBO[1],0,1);bl(FBO[1],FBO[4],1,0);bl(FBO[4],FBO[3],0,1);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(PC.p);[FBO[0],FBO[1],FBO[3]].forEach((f,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,f.t)});gl.uniform1i(PC.u.a,0);gl.uniform1i(PC.u.b,1);gl.uniform1i(PC.u.c,2);gl.uniform1f(PC.u.uT,t);gl.uniform1f(PC.u.uFade,1);gl.drawArrays(gl.TRIANGLES,0,3)}
 const band=document.createElement('div');band.className='sband';band.setAttribute('aria-hidden','true');D&&D.prepend(band);
 let dead=false;cv.addEventListener('webglcontextlost',()=>{dead=true;cv.remove();host&&host.classList.remove('live')});
 function frame(now){if(dead)return;requestAnimationFrame(frame);if(now-last<24||document.hidden)return;
  const open=isOpen(),want=open?band:MENU?null:document.querySelector(SEL);if(!want)return;
  if(host!==want||!host.contains(cv)){host&&host.classList.remove('live');host=want;host.prepend(cv);t0=0}
  if(host.getBoundingClientRect().bottom<(open?0:56)||document.querySelector('dialog[open]'))return;
  if(!size())return;t0+=last?Math.min(.1,(now-last)/1e3):0;last=now;draw(20+t0*1.7);if(!host.classList.contains('live'))host.classList.add('live')}
 requestAnimationFrame(frame)};
if(!MENU)start();else{const o=new MutationObserver(()=>{if(isOpen()){o.disconnect();start()}});o.observe(document.body,{attributes:true,attributeFilter:['class']})}})();
