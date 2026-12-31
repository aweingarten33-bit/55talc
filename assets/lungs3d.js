// "Talc and the lungs": a glass body turns with the lungs lit inside. On scroll the two lungs lift out, spin once around each
// other, come close, and one opens to show the two layers of its lining with asbestos fibers between them. Then they go back in.
// Rings, dust, arc, soft focus and the motion curves are adapted from Auvane by MotionSites (MIT). Anatomy credits are in the page footer.
import * as T from "three";
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,step=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
const curve=keys=>{const x=keys.map(k=>k[0]),y=keys.map(k=>k[1]),n=x.length,d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(y[i+1]-y[i])/(x[i+1]-x[i]);m[0]=0;m[n-1]=0;for(let i=1;i<n-1;i++){if(d[i-1]*d[i]<=0)m[i]=0;else{const a=x[i]-x[i-1],b=x[i+1]-x[i];m[i]=3*(a+b)/((2*b+a)/d[i-1]+(b+2*a)/d[i])}}
 return p=>{if(p<=x[0])return y[0];if(p>=x[n-1])return y[n-1];let i=0;while(p>x[i+1])i++;const h=x[i+1]-x[i],t=(p-x[i])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*y[i]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*y[i+1]+(t3-t2)*h*m[i+1]}};
const curves=o=>{const c=Object.fromEntries(Object.entries(o).map(([k,v])=>[k,curve(v)]));return p=>{const r={};for(const k in c)r[k]=c[k](p);return r}};
const TAU=Math.PI*2,film=$("#film"),stage=$("#stage"),RM=matchMedia("(prefers-reduced-motion: reduce)").matches,REST=[0,.3,.56,.82,1];
let seed=7;const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646,rr=(a,b)=>a+(b-a)*rnd();

/* ---------- the story: every pose is one curve over the scroll ---------- */
const PAIR=curve([[.095,0],[.3,TAU],[1,TAU]]);
const OPEN=curve([[.66,0],[.8,1],[.87,1],[.95,0]]),FOCUS=curve([[.44,0],[.53,1],[.6,1],[.68,0]]),XRAY=curve([[.17,0],[.27,1],[.34,1],[.45,0]]);
const STORY={
 wide:{home:{x:2.35,y:-.75,s:.98},end:{x:0,y:-.35,s:.72},r:curve([[.08,.7],[.2,1.9],[.3,1.72],[.56,.8],[.82,.5]]),open:[.95,1.62,2.3],
  a:curves({x:[[.1,1.6],[.3,.25],[.56,.35],[.82,-1.2]],y:[[.1,.1],[.3,.25],[.56,.15],[.82,.45]],z:[[.1,0],[1,0]],s:[[.1,1.05],[.3,1.72],[.56,2.5],[.82,1.62],[.96,.8],[1,.72]],roll:[[.08,0],[.19,.1],[.3,0],[.56,.2],[.82,-.2],[.97,0]],yaw:[[.2,0],[.3,-.28],[.56,-.5],[.82,-.62],[.97,0]],pitch:[[.3,0],[.56,.05],[.82,.18],[.97,0]]}),
  b:curves({x:[[.1,1.6],[.3,.25],[.56,4.6],[.7,12],[.87,12],[1,0]],y:[[.1,-.1],[.3,.25],[.56,.5],[.72,.7],[.88,0]],z:[[.3,0],[.56,-3],[.72,-3],[.9,0]],s:[[.1,1.05],[.3,1.72],[.56,1.9],[.88,.8],[1,.72]],roll:[[.08,0],[.19,-.1],[.3,0],[.56,-.1],[.97,0]],yaw:[[.2,0],[.3,.28],[.56,.3],[.9,0]],pitch:[[0,0],[1,0]]})},
 tall:{home:{x:0,y:.15,s:.82},end:{x:0,y:.5,s:.6},r:curve([[.08,.5],[.19,1.15],[.3,.88],[.56,.3],[.82,.2]]),open:[.95,1.62,2.3],
  a:curves({x:[[.1,0],[.3,0],[.56,.1],[.82,-.75]],y:[[.1,.6],[.3,1],[.56,1],[.82,1.9]],z:[[.1,0],[1,0]],s:[[.1,.85],[.3,1.3],[.56,1.7],[.82,.98],[.96,.66],[1,.6]],roll:[[.08,0],[.19,.1],[.3,0],[.56,.16],[.82,-.72],[.97,0]],yaw:[[.2,0],[.3,-.28],[.56,-.5],[.82,-.5],[.97,0]],pitch:[[.3,0],[.56,.05],[.82,.1],[.97,0]]}),
  b:curves({x:[[.1,0],[.3,0],[.56,1.9],[.7,8],[.87,8],[1,0]],y:[[.1,.4],[.3,1],[.56,1.9],[.72,1.9],[.88,.5]],z:[[.3,0],[.56,-3],[.72,-3],[.9,0]],s:[[.1,.85],[.3,1.3],[.56,1.2],[.88,.66],[1,.6]],roll:[[.08,0],[.19,-.1],[.3,0],[.56,-.1],[.97,0]],yaw:[[.2,0],[.3,.28],[.56,.3],[.9,0]],pitch:[[0,0],[1,0]]})}};

/* ---------- behind and in front: soft rings, dust, arc, grain ---------- */
const NOISE=`float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;
const FULL="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
const U={uTime:{value:0},uAspect:{value:1.6},uCenter:{value:new T.Vector2()},uPx:{value:1},uRings:{value:1},uReveal:{value:0},uFade:{value:0},uDots:{value:0},uWave:{value:-1},uGlow:{value:1},uLens:{value:new T.Vector4(0,0,0,0)},uBand:{value:new T.Vector2(0,0)},uPet:{value:0}};
const LENS="uniform vec4 uLens;float lens(){return uLens.w*(1.-smoothstep(uLens.z-3.,uLens.z,distance(gl_FragCoord.xy,uLens.xy)));}\n";
const quad=(fragmentShader,uniforms,extra={})=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:FULL,fragmentShader,uniforms,depthTest:false,depthWrite:false,...extra}));m.frustumCulled=false;return m};
const BACK=`varying vec2 vUv;uniform float uTime,uAspect,uRings,uReveal,uFade,uWave,uGlow;uniform vec2 uCenter;${NOISE}
void main(){vec2 q=(vUv-.5)*vec2(uAspect,1.);vec3 col=vec3(.1176,.2078,.2510)*(1.1-.45*length(q*vec2(.6,1.)));
 /* soft colour behind the figure, the way light sits behind frosted glass */
 vec2 c=q-uCenter;float w1=noise(q*1.3+uTime*.05),w2=noise(q*1.1-uTime*.04+7.);
 col+=vec3(.06,.15,.165)*exp(-dot(c,c)*3.4)*(.75+.5*w1)*uGlow;
 col+=vec3(.035,.085,.09)*exp(-dot(c-vec2(.3,.34),c-vec2(.3,.34))*5.5)*(.6+.7*w2)*uGlow;
 col+=vec3(.025,.075,.08)*exp(-dot(c+vec2(.62,.3),c+vec2(.62,.3))*4.)*uGlow;
 float wob=(noise(c*2.4+uTime*.07)-.5)*.035,r=length(c)+wob,ang=atan(c.y,c.x),seen=1.-smoothstep(uReveal-.28,uReveal,r);
 float ph=r*25.-uTime*.7,w=.5+.5*sin(ph+sin(ph*.5)*.7),ridge=pow(w,1.9);
 float env=smoothstep(.2,.42,r)*(1.-smoothstep(.62,1.22,r));float light=.34+.66*pow(max(0.,cos(ang-.45)),1.3)+.5*pow(max(0.,cos(ang-3.3)),1.5)-.18*noise(c*3.-uTime*.05);
 vec3 rc=mix(vec3(.03,.07,.095),vec3(.075,.17,.215),ridge)*ridge;vec3 ring=rc*env*light;
 if(uWave>=0.){float d=r-uWave;ring+=vec3(.3,.5,.6)*exp(-d*d*420.)*(1.-smoothstep(.3,1.2,uWave))*.5;}
 col+=ring*uRings*seen;gl_FragColor=vec4(mix(vec3(.1176,.2078,.2510),col,uFade),1.);}`;
const FRONT=`varying vec2 vUv;uniform float uTime,uAspect,uPx,uArc,uArcOn,uRadius;uniform vec2 uArcAt;uniform vec4 uLens;${NOISE}
void main(){vec2 q=(vUv-.5)*vec2(uAspect,1.)-uArcAt;float r=length(q),a=atan(q.x,q.y);if(a<0.)a+=6.28318;a/=6.28318;float d=abs(r-uRadius),on=step(a,uArc),back=uArc-a,tail=smoothstep(0.,max(.14,uArc*.42),a),w=uPx*.75;
 float line=(1.-smoothstep(w,w+uPx*1.1,d))*on*tail,glow=exp(-d*95.)*on*tail*.14*smoothstep(0.,.02,back),ta=uArc*6.28318;vec2 tip=vec2(sin(ta),cos(ta))*uRadius;float td=length(q-tip);
 vec3 c=vec3(1.,.9,.78)*(line*.85+1.-smoothstep(uPx*2.2,uPx*3.4,td))+vec3(1.,.66,.32)*(glow+exp(-td*70.)*.45);c*=uArcOn;float ld=abs(distance(gl_FragCoord.xy,uLens.xy)-uLens.z);c+=vec3(.75,.93,1.)*((1.-smoothstep(.6,2.2,ld))*.75+exp(-ld*.07)*.1)*uLens.w;float g=(hash(vUv*vec2(1931.,1177.)+fract(uTime*7.31))-.5)*.03;
 gl_FragColor=vec4(c+max(g,0.),max(-g,0.));}`;

/* ---------- the model file: plain GLB, read here so nothing else has to load ---------- */
async function model(url){const q=await fetch(url);if(!q.ok)throw Error("model "+q.status);const b=Uint8Array.from(atob(await q.text()),c=>c.charCodeAt(0)).buffer,v=new DataView(b),n=v.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n))),bin=28+n,out={};
 for(const node of j.nodes){if(node.mesh===undefined)continue;const p=j.meshes[node.mesh].primitives[0],get=(i,A)=>{const a=j.accessors[i],w=j.bufferViews[a.bufferView],k=a.type==="VEC3"?3:1,st=(w.byteStride||A.BYTES_PER_ELEMENT*k)/A.BYTES_PER_ELEMENT,raw=new A(b,bin+(w.byteOffset||0)+(a.byteOffset||0),st*(a.count-1)+k);if(st===k)return raw;const o=new A(a.count*k);for(let i=0;i<a.count;i++)for(let c=0;c<k;c++)o[i*k+c]=raw[i*st+c];return o};
  const P=get(p.attributes.POSITION,Int16Array),s=node.scale||[1,1,1],t=node.translation||[0,0,0],f=new Float32Array(P.length);for(let i=0;i<P.length;i++)f[i]=Math.max(P[i]/32767,-1)*s[i%3]+t[i%3];
  const ia=j.accessors[p.indices],g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(f,3));g.setIndex(new T.BufferAttribute(get(p.indices,ia.componentType===5125?Uint32Array:ia.componentType===5121?Uint8Array:Uint16Array),1));g.computeVertexNormals();out[node.name]=g}
 return out}

/* ---------- materials ---------- */
const GLASSV=`varying vec3 vN,vV;varying float vY;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;vY=position.y;gl_Position=projectionMatrix*p;}`;
// clear glass: bright at the edge, soft-box highlights, almost nothing in the middle
const glass=(o={})=>{const u={uA:{value:1},uRim:{value:new T.Color(o.rim||"#bfe8fb")},uMid:{value:new T.Color(o.mid||"#1d5b78")},uP:{value:o.p||2.3},uBase:{value:o.base??.05},uSpec:{value:o.spec??1},uLow:{value:new T.Vector2(...(o.low||[-99,-98]))},uK:{value:o.k??.8},uRay:{value:o.ray||0},uLens:U.uLens,uBand:U.uBand,uPet:U.uPet};
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:o.side??T.FrontSide,vertexShader:GLASSV,fragmentShader:LENS+`varying vec3 vN,vV;varying float vY;uniform float uA,uP,uBase,uSpec,uK,uRay,uPet;uniform vec2 uBand;uniform vec3 uRim,uMid;uniform vec2 uLow;
 void main(){vec3 n=normalize(vN),v=normalize(vV);if(dot(n,v)<0.)n=-n;float nv=clamp(dot(n,v),0.,1.),f=pow(1.-nv,uP);vec3 r=reflect(-v,n);
 float s=smoothstep(.86,.97,dot(r,normalize(vec3(-.62,.62,.48))))*.8+smoothstep(.93,.985,dot(r,normalize(vec3(.86,.12,.5))))*.6+pow(max(dot(r,normalize(vec3(0.,.98,-.2))),0.),14.)*.45;
 vec3 c=mix(uMid,uRim,clamp(f*1.25,0.,1.))+vec3(1.,.97,.93)*s*uSpec;float a=clamp(uBase+f*uK+s*.55*uSpec,0.,1.)*uA*smoothstep(uLow.x,uLow.y,vY);float q=lens();if(uRay>.5){float b=clamp(.34+f*.85,0.,1.)*uA*smoothstep(uLow.x,uLow.y,vY);c=mix(c,vec3(.55,.8,.92)*(.5+f*.9),q);a=mix(a,b,q);}else if(uRay<-.5){a*=1.-.72*q;}a*=1.-.45*uPet;float bd=exp(-pow((vY-uBand.x)*26.,2.))*uBand.y;c=mix(c,vec3(.72,.95,1.),bd);a=max(a,bd*.95*uA);gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
 }`});return m};
// living tissue: wet, dark in the middle, lit at the edge, with the fine net of lobules a real lung has
const flesh=()=>{const u={uX:{value:0},uDim:{value:1},uHot:{value:1},uLens:U.uLens,uBand:U.uBand,uPet:U.uPet};const m=new T.MeshPhysicalMaterial({color:"#a02334",roughness:.42,clearcoat:.55,clearcoatRoughness:.3,envMapIntensity:.7,transparent:true});m.userData=u;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vL;").replace("#include <begin_vertex>","#include <begin_vertex>\nvL=position;");
 s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
${LENS} varying vec3 vL;uniform float uX,uDim,uHot,uPet;uniform vec2 uBand;vec3 heat(float t){t=clamp(t,0.,1.);return mix(mix(mix(vec3(.015,.01,.05),vec3(.3,.02,.34),smoothstep(0.,.3,t)),vec3(1.,.2,.05),smoothstep(.25,.55,t)),vec3(1.,.93,.45),smoothstep(.55,.9,t));}vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
 float cell(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),o=g+h3(i+g)-f;float d=dot(o,o);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}`)
 .replace("#include <color_fragment>",`#include <color_fragment>
 float net=cell(vL*15.),edge=1.-smoothstep(.0,.16,net);diffuseColor.rgb*=mix(1.,.62,edge);diffuseColor.rgb*=.8+.35*cell(vL*2.1);`)
 .replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
 float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);totalEmissiveRadiance+=(vec3(1.,.16,.24)*fr*1.05+vec3(.34,.02,.05)*(1.-edge*.6))*uHot;float xr=max(uX,lens());diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.1,.14),xr);totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(.42,.8,1.)*(pow(fr,1.1)*1.25+.05+edge*.05),xr);diffuseColor.a=mix(1.,clamp(.12+fr*.95,0.,1.),xr);
 vec3 d1=vL-vec3(1.12,-.5,.3),d2=vL-vec3(1.08,-.95,-.1),d3=vL-vec3(.95,.12,.55);float ht=exp(-dot(d1,d1)*9.)+.8*exp(-dot(d2,d2)*12.)+.7*exp(-dot(d3,d3)*16.);
 diffuseColor.rgb*=1.-.95*uPet;totalEmissiveRadiance=mix(totalEmissiveRadiance,heat(ht*.95+.05*fr)*1.5+vec3(.1,.06,.22)*fr,uPet);diffuseColor.a=mix(diffuseColor.a,clamp(.5+fr*.4+ht,0.,1.),uPet);
 float bd=exp(-pow((vL.y-uBand.x)*26.,2.))*uBand.y;totalEmissiveRadiance+=vec3(.7,.95,1.)*bd*1.6;diffuseColor.a=max(diffuseColor.a,bd);`)
 .replace("#include <opaque_fragment>","outgoingLight*=uDim;\n#include <opaque_fragment>")};return m};

function build(G){
 const r=new T.WebGLRenderer({canvas:$("canvas",stage),antialias:true,powerPreference:"high-performance"});r.toneMapping=T.AgXToneMapping;r.toneMappingExposure=1.45;r.autoClear=false;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,1,60);cam.position.z=5/Math.tan(13*Math.PI/180);
 {const room=new T.Scene();room.background=new T.Color("#07141c");const box=(x,y,z,w,h,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)};
  box(-6,7,4,7,5,"#f1f8ff",7.5);box(8,1,3,2.4,8,"#ffe0bd",5);box(-8,-1,2,1.4,7,"#bfe6f5",3.2);box(0,-7,2,8,4,"#2d6478",1.5);box(0,6,-7,9,2,"#e6f5ff",5.5);const g=new T.PMREMGenerator(r);scene.environment=g.fromScene(room,.04).texture;scene.environmentIntensity=.62;g.dispose()}
 const key=new T.DirectionalLight("#f0f8ff",1.25);key.position.set(-4,6,7);const rim=new T.DirectionalLight("#ffc7a4",1.3);rim.position.set(8,2,-3);const lamp=new T.PointLight("#ffb45a",0,9,1.6);key.layers.enable(1);rim.layers.enable(1);scene.add(key,rim,lamp);
 const all=new T.Group();scene.add(all);

 /* the glass body, the "case" */
 const body=new T.Group();all.add(body);const low=[-4.6,-2.1];
 const skinB=new T.Mesh(G.body,glass({side:T.BackSide,base:.02,k:.3,spec:.15,p:2.6,low})),skinF=new T.Mesh(G.body,glass({base:.045,k:.95,spec:.8,p:2.5,low,ray:-1}));skinB.renderOrder=0;skinF.renderOrder=9;
 const pre=new T.Mesh(G.body,new T.MeshBasicMaterial({colorWrite:false,transparent:true}));pre.renderOrder=8;
 const bone=(g)=>{const m=new T.Mesh(g,glass({rim:"#d8f1fb",mid:"#123a4e",base:.02,k:.3,spec:.1,p:1.5,ray:1}));m.renderOrder=5;return m},ribs=bone(G.ribs),spine=bone(G.spine);spine.renderOrder=1;
 const pipeM=()=>new T.MeshPhysicalMaterial({color:"#d9e6ea",roughness:.4,clearcoat:.4,emissive:"#5f8fa3",emissiveIntensity:.28,transparent:true});const pm=pipeM(),pipe=new T.Mesh(G.pipe,pm),main=new T.Mesh(G.main_air,pm);pipe.renderOrder=main.renderOrder=2;
 body.add(skinB,spine,pipe,main,ribs,pre,skinF);const glassParts=[skinB,skinF,ribs,spine];

 /* fibers: one thin needle shape used many times */
 const needle=new T.CylinderGeometry(.0055,.0055,1,5,1),fm=()=>new T.MeshStandardMaterial({color:"#ffcf8a",emissive:"#ff9a2e",emissiveIntensity:1.5,roughness:.4,transparent:true});
 const M4=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),V2=new T.Vector3(),V3=new T.Vector3(),UP=new T.Vector3(0,1,0),ONE=new T.Vector3(1,1,1);
 const lung=side=>{const u=side==="L"?1:-1,C=new T.Vector3(.68*u,0,0),out=new T.Group(),root=new T.Group();out.add(root);all.add(out);root.position.copy(C).negate();
  const skin=flesh(),lobes=(side==="L"?["L_up","L_low"]:["R_up","R_mid","R_low"]).map(n=>{const m=new T.Mesh(G[n],skin);m.renderOrder=4;m.name=n;root.add(m);return m});
  const am=pipeM();am.emissive.set("#7fb3c6");const au={uT:U.uTime,uFlow:{value:0}};am.onBeforeCompile=s=>{Object.assign(s.uniforms,au);s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vL;").replace("#include <begin_vertex>","#include <begin_vertex>\nvL=position;");s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vL;uniform float uT,uFlow;").replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\nfloat dd=length(vL-vec3("+(.3*u).toFixed(2)+",.2,-.15));float pu=pow(.5+.5*sin(dd*9.-uT*2.6),9.)*smoothstep(.05,.3,dd);totalEmissiveRadiance+=vec3(1.,.55,.14)*pu*2.2*uFlow;")};
  const air=new T.Mesh(G[side+"_air"],am);air.renderOrder=2;root.add(air);
  // the two layers of the lining
  const inM=glass({rim:"#ffd9d2",mid:"#7a2a3a",base:.1,k:.9,spec:.9,p:1.8,side:T.FrontSide}),outM=glass({rim:"#d5f1ff",mid:"#1c5570",base:.08,k:.95,spec:1,p:1.8});const inB=glass({rim:"#ffd9d2",mid:"#7a2a3a",base:.04,k:.4,spec:.2,p:1.8,side:T.BackSide}),outB=glass({rim:"#d5f1ff",mid:"#1c5570",base:.04,k:.45,spec:.2,p:1.8,side:T.BackSide});
  const inL=new T.Group(),outL=new T.Group();inL.add(Object.assign(new T.Mesh(G[side+"_in"],inB),{renderOrder:5}),Object.assign(new T.Mesh(G[side+"_in"],inM),{renderOrder:6}));outL.add(Object.assign(new T.Mesh(G[side+"_out"],outB),{renderOrder:8}),Object.assign(new T.Mesh(G[side+"_out"],outM),{renderOrder:9}));
  // fibers caught between the layers: they lie along the surface of the lower, outer lung
  const g=G[side+"_in"],P=g.attributes.position,Nn=g.attributes.normal,N=170,mat=fm(),fib=new T.InstancedMesh(needle,mat,N);let k=0,guard=0;while(k<N&&guard++<20000){const i=Math.floor(rnd()*P.count);V.fromBufferAttribute(P,i);if(V.y>.75||V.x*u<.62||rnd()<step(-.3,.8,V.y)*.8)continue;V2.fromBufferAttribute(Nn,i).normalize();V3.set(rr(-1,1),rr(-1,1),rr(-1,1)).cross(V2).normalize();if(V2.dot(V.clone().sub(C))<0)V2.negate();Q.setFromUnitVectors(UP,V3);V.addScaledVector(V2,.03);const L=rr(.07,.3),w=rr(.7,1.5);M4.compose(V,Q,new T.Vector3(w,L,w));fib.setMatrixAt(k++,M4)}fib.count=k;fib.renderOrder=7;
  const fg=new T.Group();fg.add(fib);root.add(inL,fg,outL);
  return{u,C,out,root,skin,lobes,air,am,au,inL,outL,fg,fm:mat,linings:[inM,outM,inB,outB],tilt:new T.Vector2,tiltTo:new T.Vector2,
   layer(n){out.traverse(o=>o.layers.set(n))},
   open(k,t,o){const f=Math.sin(t*1.1)*.025*k,f2=Math.sin(t*1.1+1.3)*.025*k;inL.position.x=u*(o[0]*k+f);fg.position.x=u*(o[1]*k+f2);outL.position.x=u*(o[2]*k+f);lobes.forEach((m,i)=>{const d=[[.05,.16,0],[.05,-.1,.05],[-.02,-.16,-.05]][lobes.length===2&&i===1?2:i];m.position.set(-u*(.12+d[0])*k,d[1]*k,d[2]*k)});air.position.x=-u*.1*k}}};
 const A=lung("L"),B=lung("R");

 /* fibers breathed in: through the nose, down the windpipe, out to the lining. Loops while the body is on screen. */
 const NB=innerWidth<700?120:190,bm=fm(),breath=new T.InstancedMesh(needle,bm,NB);breath.renderOrder=7;breath.frustumCulled=false;body.add(breath);const BP=[];for(let i=0;i<NB;i++){const u=rnd()<.5?1:-1,y=rr(-.95,.7),far=u*rr(.75,1.12-.1*Math.max(0,y));BP.push({o:rnd(),v:rr(.05,.075),a:rr(0,6.28),l:rr(.05,.15),w:rr(.8,1.5),c:new T.CatmullRomCurve3([new T.Vector3(rr(-1.5,1.5),rr(2.4,4.2),rr(3.2,4.6)),new T.Vector3(rr(-.5,.5),rr(2.5,3.1),2.3),new T.Vector3(rr(-.06,.06),2.62,1.2),new T.Vector3(0,2.45,.45),new T.Vector3(rr(-.05,.05),1.7,.12),new T.Vector3(rr(-.05,.05),.8,-.1),new T.Vector3(.14*u,.45,-.2),new T.Vector3(.42*u,.15+y*.25,-.12),new T.Vector3(far,y,rr(-.45,.55))])})}

 /* stage */
 const deep=new T.Scene(),behind=new T.Scene(),front=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,-10,10),arc={uArc:{value:0},uArcOn:{value:0},uRadius:{value:.36},uArcAt:{value:new T.Vector2}},half=new T.WebGLRenderTarget(4,4,{depthBuffer:false,type:T.HalfFloatType});
 deep.add(quad(BACK,U));behind.add(quad("varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb,1.);}",{t:{value:half.texture}}));front.add(quad(FRONT,{...U,...arc},{transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));
 {const N=1500,a=new Float32Array(N*4);for(let i=0;i<N;i++){const q=rnd(),ang=q<.42?2.75+(rnd()+rnd()+rnd()-1.5)*.95:q<.84?-.35+(rnd()+rnd()+rnd()-1.5)*.95:rnd()*6.283;a.set([ang,.4+(rnd()+rnd()-1)*.22+rnd()*.16,rnd(),rnd()],i*4)}const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(new Float32Array(N*3),3));g.setAttribute("a",new T.BufferAttribute(a,4));
  const m=new T.Points(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec4 a;uniform float uTime,uAspect,uReveal,uRings,uDots,uPx;uniform vec2 uCenter;varying float vA;void main(){float s=a.z*6.283,r=a.y,ang=a.x+uTime*.006*(a.w-.3);float fly=clamp((uReveal-.15)*1.1,0.,1.);r*=mix(.35,1.,fly*(2.-fly));r+=.018*sin(uTime*(.25+a.w*.4)+s);ang+=.02*sin(uTime*.2+s*2.+r*9.);vec2 p=vec2(cos(ang),sin(ang))*r*(1.+uDots*.35)+uCenter*(1.-uDots);gl_Position=vec4(p.x*2./uAspect,p.y*2.,0.,1.);float tw=.55+.45*sin(uTime*(.8+a.w*1.6)+s*3.);vA=(uRings+uDots*.4)*tw*(.25+.75*a.w)*smoothstep(uReveal,uReveal-.25,r);gl_PointSize=(1.1+a.w*a.w*1.9)/uPx/900.;}`,fragmentShader:"varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.78,.93,1.)*vA*.8*(1.-smoothstep(.25,.5,d)),1.);}"}));m.frustumCulled=false;m.renderOrder=1;behind.add(m)}
 /* soft focus for the lung that waits behind */
 const opt={type:T.HalfFloatType,depthBuffer:false},sharp=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),one=new T.WebGLRenderTarget(2,2,opt),two=new T.WebGLRenderTarget(2,2,opt),fs=new T.Scene();
 const blur=new T.ShaderMaterial({vertexShader:FULL,depthTest:false,depthWrite:false,blending:T.NoBlending,uniforms:{t:{value:null},d:{value:new T.Vector2}},fragmentShader:"varying vec2 vUv;uniform sampler2D t;uniform vec2 d;void main(){vec4 s=vec4(0.);float w=0.;for(int i=-8;i<=8;i++){float x=float(i)/8.,k=exp(-x*x*3.2);s+=texture2D(t,vUv+d*x)*k;w+=k;}gl_FragColor=s/w;}"});
 const show=new T.ShaderMaterial({vertexShader:FULL,depthTest:false,depthWrite:false,transparent:true,uniforms:{a:{value:null},b:{value:null},k:{value:0},dim:{value:1}},fragmentShader:"varying vec2 vUv;uniform sampler2D a,b;uniform float k,dim;void main(){vec4 c=mix(texture2D(a,vUv),texture2D(b,vUv),smoothstep(0.,.35,k));c*=dim;float al=max(c.a,1e-4);gl_FragColor=vec4(c.rgb/al,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*al,al);}",blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
 const fq=new T.Mesh(new T.PlaneGeometry(2,2),blur);fq.frustumCulled=false;fs.add(fq);const pass=(m,t)=>{fq.material=m;r.setRenderTarget(t);r.render(fs,eye)};
 const focus=(k,dim,unit)=>{r.setClearColor(0,0);r.setRenderTarget(sharp);r.clear();cam.layers.set(1);r.render(scene,cam);cam.layers.set(0);const q=k*15*unit;blur.uniforms.t.value=sharp.texture;blur.uniforms.d.value.set(q/sharp.width,0);pass(blur,one);blur.uniforms.t.value=one.texture;blur.uniforms.d.value.set(0,q/sharp.height);pass(blur,two);r.setRenderTarget(null);show.uniforms.a.value=sharp.texture;show.uniforms.b.value=two.texture;show.uniforms.k.value=k;show.uniforms.dim.value=dim;pass(show,null)};

 const ctCam=new T.OrthographicCamera(-2.05,2.05,1.55,-1.55,0,12);ctCam.up.set(0,0,1);const ctS=[];{const flat=(c,side,w)=>new T.MeshBasicMaterial({color:c,side,colorWrite:w,toneMapped:false}),organ=(list,c)=>{const q=new T.Scene();for(const g of list){const a=new T.Mesh(g,flat(0,T.FrontSide,false)),b=new T.Mesh(g,flat(c,T.BackSide,true));a.renderOrder=0;b.renderOrder=1;q.add(a,b)}ctS.push(q);return q};
  organ([G.body],"#7d868b");for(const n of["L_up","L_low","R_up","R_mid","R_low"])organ([G[n]],"#12181c");organ([G.L_air],"#6e777c");organ([G.R_air],"#6e777c");organ([G.ribs,G.spine],"#f2f6f8");const t=organ([],"#c9b190");for(const[x,y,z,a]of[[1.17,-.5,.3,.3],[1.13,-.95,-.1,.26],[1,.12,.55,.2]]){const g=new T.SphereGeometry(1,20,14);g.scale(a*.42,a*1.3,a*1.25);g.translate(x,y,z);const m=new T.Mesh(g,flat("#d8bd94",T.BackSide,true)),n=new T.Mesh(g,flat(0,T.FrontSide,false));n.renderOrder=0;m.renderOrder=1;t.add(n,m)}}
 const ct=(el,y)=>{const a=stage.getBoundingClientRect(),b=el.getBoundingClientRect(),x=b.left-a.left,w=b.width,h=b.height,yy=H-(b.bottom-a.top);ctCam.position.set(0,y,.02);ctCam.lookAt(0,y+1,.02);ctCam.top=2.05*h/w;ctCam.bottom=-ctCam.top;ctCam.updateProjectionMatrix();r.setScissorTest(true);r.setScissor(x,yy,w,h);r.setViewport(x,yy,w,h);r.setClearColor("#0f2633",1);r.clear();for(const q of ctS){r.clearDepth();r.render(q,ctCam)}r.setScissorTest(false);r.setViewport(0,0,W,H);r.setClearColor(0,0)};
 let W=1,H=1,tall=false,ratio=Math.min(devicePixelRatio||1,1.5);
 const size=()=>{W=stage.clientWidth;H=stage.clientHeight;tall=W/H<.95;r.setPixelRatio(ratio);r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();const w=Math.round(W*ratio),h=Math.round(H*ratio);half.setSize(Math.round(w*.55),Math.round(h*.55));sharp.setSize(w>>1,h>>1);one.setSize(w>>2,h>>2);two.setSize(w>>2,h>>2);U.uAspect.value=W/H;U.uPx.value=1/h;arc.uRadius.value=tall?Math.min(.3,.43*W/H):.36;arc.uArcAt.value.set(0,tall?.12:0)};

 const box=new T.Vector3,free=new T.Vector3;let spin=0,time=0,bLayer=0;
 const place=(o,s,p,st,home,on)=>{const a=(o===A?s.a:s.b)(p),rise=step(o===A?0:.008,o===A?.125:.133,p),away=step(o===A?.085:.095,o===A?.235:.245,p),ret=step(.88,.99,p),k=away*(1-ret),w=PAIR(p),c=Math.cos(w),n=Math.sin(w),rad=s.r(p);
  const h=ret>0?s.end:home,yaw=h===home?st.yaw:0;box.set(o.C.x*h.s*Math.cos(yaw),0,-o.C.x*h.s*Math.sin(yaw));box.x+=h.x;box.y+=h.y;box.z+=1.9*rise*(1-ret);
  free.set(o.u*rad*c+a.x,a.y,-o.u*rad*n+a.z);o.out.position.lerpVectors(box,free,k);o.out.position.y+=Math.sin((o===A?10:0)+time*(o===A?1:.75))*.05*k*on;
  o.out.rotation.set(a.pitch*k+o.tilt.x,mix(yaw,w%TAU+a.yaw,k)+(k>0&&k<1&&yaw>Math.PI?0:0)+o.tilt.y,a.roll*k);o.out.scale.setScalar(mix(h.s,a.s,k))};
 const api={A,B,body,cam,size,get W(){return W},get H(){return H},get tall(){return tall},
  point(o,v){V.copy(v);o.localToWorld(V).project(cam);return[(V.x*.5+.5)*W,(.5-V.y*.5)*H]},
  draw(p,dt,st){time+=dt;const s=tall?STORY.tall:STORY.wide,home=s.home,on=RM?0:1;
   // the body: turns slowly at rest, comes back to face you as soon as you scroll
   if(p<.012&&!RM&&!st.face)spin+=dt*.32;else{const t=Math.round(spin/TAU)*TAU;spin=damp(spin,t,5,dt);if(p>.2)spin=0}
   const back=step(.86,.985,p),gone=step(.05,.185,p)*(1-back),bh=back>0?s.end:home,yaw=back>0?0:spin;
   body.position.set(bh.x,bh.y-(1-back)*step(.08,.23,p)*2.6,-2.9*step(0,.16,p)*(1-back));body.rotation.y=yaw;body.scale.setScalar(bh.s);body.visible=gone<.995;const ga=(1-gone)*st.in;
   for(const m of glassParts)m.material.uniforms.uA.value=ga*(m===ribs?.75:m===spine?.7:1);pm.opacity=ga;bm.opacity=ga;
   st={...st,yaw};place(A,s,p,st,home,on);place(B,s,p,st,home,on);
   if(body.visible){for(let i=0;i<NB;i++){const b=BP[i],t=(b.o+time*b.v)%1,e=t<.12?t/.12:t>.9?(1-t)/.1:1;b.c.getPoint(t,V);b.c.getTangent(t,V2);V3.set(Math.sin(b.a),Math.cos(b.a*1.7),Math.cos(b.a)).multiplyScalar(t<.22?1.4:.25);V2.add(V3).normalize();Q.setFromUnitVectors(UP,V2);M4.compose(V,Q,V3.set(b.w,b.l*(.4+.6*e),b.w).multiplyScalar(Math.max(.001,e)));breath.setMatrixAt(i,M4)}breath.instanceMatrix.needsUpdate=true}
   const x=XRAY(p),op=OPEN(p),f=FOCUS(p),li=step(.5,.7,p)*(1-step(.93,.985,p));
   for(const o of[A,B]){o.tilt.x=damp(o.tilt.x,o.tiltTo.x,6,dt);o.tilt.y=damp(o.tilt.y,o.tiltTo.y,6,dt);o.skin.userData.uX.value=x;o.skin.depthWrite=x<.5;o.skin.userData.uHot.value=mix(1.1,.62,step(.08,.25,p)*(1-back))*(.35+.65*st.in);o.au.uFlow.value=x;o.am.opacity=1;o.air.visible=x>.01||(o===A&&op>.05)||true;
    const la=o===A?Math.max(li,step(.44,.54,p)*.55*(1-step(.93,.985,p))):0;o.inL.visible=o.outL.visible=la>.01;o.linings.forEach((m,i)=>m.uniforms.uA.value=la*(i===0||i===2?step(.62,.74,p)*(1-step(.92,.96,p)):1));
    const fa=o===A?step(.46,.56,p)*(1-step(.95,.99,p)):0;o.fg.visible=fa>.01;o.fm.opacity=fa;o.fm.emissiveIntensity=1.2+op*1.2+(st.flare||0)*2}
   A.open(op,time,s.open);B.open(0,time,s.open);B.out.visible=!(p>.7&&p<.872);
   A.fg.getWorldPosition(V);lamp.position.copy(V).add(V2.set(A.C.x*A.out.scale.x,0,.6));lamp.intensity=op*9;
   all.rotation.set(st.ly*.035,st.lx*.05,0);scene.updateMatrixWorld();cam.updateMatrixWorld();
   const m=step(.08,.17,p);U.uTime.value=time;V.set(0,0,0);(back>.5||m<1?body:A.out).localToWorld(V);V.project(cam);U.uCenter.value.set(damp(U.uCenter.value.x,V.x*.5*W/H,6,dt||1),damp(U.uCenter.value.y,V.y*.5,6,dt||1));U.uRings.value=1-m;U.uDots.value=m;U.uGlow.value=mix(1,.62,m*(1-back));U.uReveal.value=RM?3:st.reveal;U.uFade.value=st.in;U.uWave.value=st.wave;
   arc.uArcOn.value=step(.1,.16,p);arc.uArc.value=p*.965;
   r.setRenderTarget(half);r.render(deep,eye);r.setRenderTarget(null);r.setClearColor(0,1);r.clear();r.render(behind,eye);r.clearDepth();
   const want=f>.001&&B.out.visible?1:0;if(want!==bLayer){B.layer(want);bLayer=want}if(want){focus(f,mix(1,.5,f),ratio*H/900*.5);r.clearDepth()}
   r.render(scene,cam);r.clearDepth();r.render(front,eye);if(st.slice)ct(st.slice,st.y)},
  scan(b,y,pet){U.uBand.value.set(y,b);U.uPet.value=pet},
  lens(x,y,z,w){U.uLens.value.set(x,y,z,w)},
  ratio(v){if(v)ratio=v,size();return ratio},gl:r};
 return api}

/* ---------- the page around it ---------- */
const ray={x:0,y:0,r:0,w:0,all:false,over:false,seen:false};const ST={in:0,reveal:0,wave:-1,lx:0,ly:0,flare:0};let pos=0,vel=0,target=0,S=null,last=0,entered=-1,glide=null,idle=0,dir=1,held=false;
const span=()=>film.offsetHeight-stage.clientHeight,top0=()=>film.getBoundingClientRect().top+scrollY,read=()=>clamp((scrollY-top0())/span());
const texts=$$(".copy",stage).map(el=>({el,a:+el.dataset.in,b:+el.dataset.out,k:0,fast:el.dataset.in==="-1"}));
const labels=$$(".label",stage).map(el=>({el,id:el.dataset.for,on:el.dataset.on.split(",").map(Number),w:el.dataset.wide.split(",").map(Number),t:el.dataset.tall.split(",").map(Number),at:new T.Vector3(...el.dataset.at.split(",").map(Number)),part:el.dataset.part,path:$(`.lines path[data-for="${el.dataset.for}"]`),dot:$(`.lines circle[data-for="${el.dataset.for}"]`),spot:$(`.spot[data-for="${el.dataset.for}"]`)}));
const TILT={air:[.1,.3],lining:[0,-.3],years:[-.14,-.2]};let hot=null;
const partOf=k=>({A:S.A.root,B:S.B.root,in:S.A.inL,out:S.A.outL,fib:S.A.fg})[k];
function paintText(p,dt){for(const t of texts){const on=p>=t.a&&p<=t.b&&entered>1.05&&!(ray.mode&&t.fast);if(RM)t.k=on?1:0;else t.k=clamp(t.k+(on?(t.fast?.62:1.05):-2.6)*dt);const v=t.k>.001,head=/^H/.test(t.el.tagName),e=1-(1-t.k)**2.2;if(t.v!==v){t.v=v;t.el.style.visibility=v?"visible":"hidden"}if(v){t.el.classList.toggle("leaving",!on&&head);t.el.style.setProperty("--p",(on?e:t.k).toFixed(3));t.el.classList.toggle("done",t.k>=1)}}}
function paintLabels(p){const u=Math.min(S.W/(S.tall?390:1440),S.H/(S.tall?844:900)),cx=S.W/2,cy=S.H/2-(S.tall?S.H*.12:0);for(const l of labels){const on=p>=l.on[0]&&p<=l.on[1];if(on!==l.shown){l.shown=on;l.el.classList.toggle("on",on);l.path.classList.toggle("on",on);l.dot.classList.toggle("on",on);if(l.el.tagName==="BUTTON")l.el.tabIndex=on?0:-1}
  if(!on&&!l.left)continue;l.left=on;if(!on)setTimeout(()=>{l.left=false},400);const o=S.tall?l.t:l.w,w=l.w0||(l.w0=l.el.offsetWidth),h=l.h0||(l.h0=l.el.offsetHeight);let x=clamp(cx+o[0]*u,16,S.W-w-16),y=cy+o[1]*u;const[ax,ay]=S.point(partOf(l.part),l.at),right=ax>x+w/2,sx=right?x+w+8:x-8,dy=ay-y,dx=Math.abs(dy),bx=right?Math.max(sx+10,ax-dx):Math.min(sx-10,ax+dx);
  l.el.style.transform=`translate(${x.toFixed(1)}px,${(y-h/2).toFixed(1)}px)`;l.path.setAttribute("d",`M${sx.toFixed(1)} ${y.toFixed(1)}L${bx.toFixed(1)} ${y.toFixed(1)}L${ax.toFixed(1)} ${ay.toFixed(1)}`);l.dot.setAttribute("cx",ax.toFixed(1));l.dot.setAttribute("cy",ay.toFixed(1));if(l.spot)l.spot.style.transform=`translate(${ax.toFixed(1)}px,${ay.toFixed(1)}px)`}}
const goTo=(p,ms)=>{const a=scrollY,b=top0()+p*span(),d=Math.abs(p-read());if(RM){scrollTo(0,b);return}glide={a,b,t:0,d:(ms||Math.min(3,1+3.4*d)),soft:!ms}};
const stop=()=>{glide=null;idle=0};addEventListener("wheel",stop,{passive:true});addEventListener("touchstart",()=>{held=true;stop()},{passive:true});addEventListener("touchend",()=>{held=false;idle=0},{passive:true});addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.clientX>document.documentElement.clientWidth)held=true});addEventListener("pointerup",()=>held=false);
let ly=scrollY;addEventListener("scroll",()=>{if(!glide){if(scrollY!==ly)dir=scrollY>ly?1:-1;idle=0}ly=scrollY},{passive:true});
let mx=0,my=0;addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;ray.px=e.clientX;ray.py=e.clientY;ray.over=!!e.target.closest?.('#stage')&&!e.target.closest('a,button,.panel');mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
let slow=0,seen=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,Math.max(0,(now-last)/1e3));last=now;const rect=film.getBoundingClientRect();if(rect.bottom<-40||document.hidden)return;entered+=dt;
 if(glide){glide.t+=dt;const t=clamp(glide.t/glide.d),e=glide.soft?(t<.5?4*t**3:1-(-2*t+2)**3/2):.5-Math.cos(Math.PI*t)/2;ly=mix(glide.a,glide.b,e);scrollTo(0,ly);ly=scrollY;if(t>=1){glide=null;idle=-9}}
 target=read();
 // when scrolling stops between two rest points, travel on to the next one in the same direction
 if(!glide&&!held&&!RM&&entered>2&&target>.002&&target<.998&&rect.top<=1){idle+=dt;if(idle>.14&&idle<1){const i=REST.findIndex(v=>v>=target-1e-4),hi=REST[i],lo=REST[Math.max(0,i-1)];if(Math.abs(hi-target)>.004&&Math.abs(lo-target)>.004){const f=(target-lo)/(hi-lo),to=dir>0?(f<.04?lo:hi):(f>.96?hi:lo);goTo(to,Math.min(1.8,.75+5*Math.abs(to-target)))}idle=1}}
 if(RM){pos=target}else{const w=glide?26:11.5,n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){vel+=(w*w*(target-pos)-2*w*vel)*h;pos+=vel*h}if(Math.abs(target-pos)<1e-5&&Math.abs(vel)<1e-5){pos=target;vel=0}pos=clamp(pos)}
 ST.lx=damp(ST.lx,RM?0:mx,3,dt);ST.ly=damp(ST.ly,RM?0:my,3,dt);ST.in=RM?1:clamp((entered-.1)/.9);ST.reveal=2.1*(1-(1-clamp((entered-.5)/5))**2.4)+(entered>6?1:0);ST.flare=damp(ST.flare,0,2.4,dt);if(ST.wave>=0){ST.wave+=dt*.8;if(ST.wave>1.3)ST.wave=-1}
 {const q=S.ratio(),B=stage.getBoundingClientRect(),live=pos<.42||pos>.955,full=ray.all&&live;const [bx,by]=S.point(pos<.09||pos>.955?S.body:S.A.root,new T.Vector3);const near=ray.over&&ray.px!==undefined&&Math.hypot(ray.px-bx,(ray.py-B.top-by)*.8)<S.H*(pos<.09?.46:.42)&&live&&entered>2;
  const tx=full?bx:ray.px??bx,ty=full?by:(ray.py??0)-B.top;if(ray.w<.02){ray.x=tx;ray.y=ty}ray.x=damp(ray.x,tx,RM?99:11,dt);ray.y=damp(ray.y,ty,RM?99:11,dt);ray.r=damp(ray.r,full?Math.hypot(S.W,S.H):near?S.H*.15:S.H*.04,full||ray.r>S.H*.3?3:8,dt);ray.w=damp(ray.w,full||near?1:0,full?8:6,dt);S.lens(ray.x*q,(S.H-ray.y)*q,ray.r*q,ray.w)}
 {const m=ray.mode;ray.t=(ray.t||0)+dt;if(m&&pos>.07&&!glide&&ray.t>1)setScan(null);if(m==="ct"&&!ray.hand){ray.sy=RM?-.5:-1.02*Math.cos(ray.t*.42);rng.value=Math.round(ray.sy*100)}ray.b=damp(ray.b||0,m==="ct"?1:0,5,dt);ray.p=damp(ray.p||0,m==="pet"?1:0,3.4,dt);S.scan(ray.b,ray.sy||0,ray.p);ST.slice=m==="ct"&&pos<.05?box2:null;ST.y=ray.sy||0}
 const h=hot&&pos>.51&&pos<.62?TILT[hot]:[0,0];S.A.tiltTo.set(h[0],h[1]);
 S.draw(pos,dt,ST);paintText(pos,dt);paintLabels(pos);stage.classList.toggle("end",pos>.955);stage.classList.toggle("start",pos<.05);
 if(entered>3&&dt>0){seen++;if(dt>.021&&dt<.049)slow++;if(seen>=120){if(slow>50&&S.ratio()>.8)S.ratio(Math.max(.8,S.ratio()-.2));seen=slow=0}}
}
$$("[data-go]",stage).forEach(b=>b.addEventListener("click",()=>goTo(+b.dataset.go)));
/* scan viewer: X-ray, CT and PET on the turning body */
const SC=$$("[data-scan]",stage),card=$(".sc",stage),rng=$("#slice"),box2=$(".slice",stage);const setScan=m=>{ray.mode=ray.mode===m?null:m;SC.forEach(b=>b.setAttribute("aria-pressed",b.dataset.scan===ray.mode));stage.classList.toggle("scan",!!ray.mode);card.inert=!ray.mode;if(ray.mode)$$("[data-sc]",card).forEach(e=>e.hidden=e.dataset.sc!==ray.mode);ray.all=ray.mode==="xray";ray.hand=false;ST.face=!!ray.mode;if(ray.mode&&pos>.04)goTo(0);ray.t=0};SC.forEach(b=>b.addEventListener("click",()=>setScan(b.dataset.scan)));$(".sx",stage).addEventListener("click",()=>{const b=SC.find(b=>b.dataset.scan===ray.mode);setScan(null);b&&b.focus({preventScroll:true})});rng.addEventListener("input",()=>{ray.hand=true;ray.sy=+rng.value/100});
/* touch points: each one shows its fact in the copy, turns the lung a little and sends out one ring */
const words=$("#fact"),first=words&&words.innerHTML;
labels.filter(l=>l.spot).forEach(l=>{const on=()=>{hot=l.id;l.spot.classList.add("hot");l.el.classList.add("hot")},off=()=>{if(hot===l.id)hot=null;l.spot.classList.remove("hot");l.el.classList.remove("hot")};
 for(const e of[l.el,l.spot]){e.addEventListener("pointerenter",on);e.addEventListener("pointerleave",off);e.addEventListener("focus",on);e.addEventListener("blur",off);e.addEventListener("click",()=>{const was=l.el.getAttribute("aria-pressed")==="true";labels.forEach(x=>{if(x.spot){x.el.setAttribute("aria-pressed","false");x.spot.classList.remove("set")}});words.innerHTML=was?first:l.el.dataset.fact;if(!was){l.el.setAttribute("aria-pressed","true");l.spot.classList.add("set")}l.spot.classList.remove("ping");void l.spot.offsetWidth;l.spot.classList.add("ping");ST.flare=1})}});

(async()=>{try{
 const G=await model("assets/body3d.txt");S=build(G);S.size();addEventListener("resize",()=>{S.size();labels.forEach(l=>l.w0=l.h0=0)});await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2000))]);
 S.gl.compile(S.A.out.parent.parent,S.cam);for(const q of[.82,.56,.3,0]){S.draw(q,0,{...ST,in:0});await new Promise(r=>setTimeout(r,0))}
 pos=target=read();entered=RM||pos>.02?9:0;last=performance.now();stage.classList.add("ready");film.classList.add("live");window.__film={S,ST,get pos(){return pos},set(p){glide=null;idle=-99;scrollTo(0,top0()+p*span());pos=target=read();vel=0},get entered(){return entered},set entered(v){entered=v}};requestAnimationFrame(frame)
}catch(e){console.warn("3D off:",e.message,e.stack);film.classList.add("flat");stage.classList.add("ready")}})();
