import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const at=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{g.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(s,s,s)));return g};
export const join=l=>mergeGeometries(l.map(g=>{const n=g.index?g.toNonIndexed():g;for(const k of Object.keys(n.attributes))if(!["position","normal","uv"].includes(k))n.deleteAttribute(k);return n}));
const lathe=(p,n=40)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n);
const box=(w,h,d,r=.003,s=2)=>new RoundedBoxGeometry(w,h,d,s,r);
// surface from a function (u,v in 0..1) with smooth normals; u wraps
function surf(f,nu,nv){const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(...f(i/nu,j/nv));uv.push(i/nu,j/nv)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,a+1,b,a+1,b+1,b)}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;const m=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,m.x,m.y,m.z);n.setXYZ(b,m.x,m.y,m.z)}return g}
const tube=(pts,r,n=24,m=10)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n,r,m);
const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,12);

const JBP=[[0,2.3,0],[1,2.3,0],[1,2.3,17.7],[2,8,17.7,11.2,18],[2,14.4,18.2,15.9,19.3],[2,17.3,20.3,17.7,22.7],[2,18,25,18,29.2],[1,18,29.2],[1,18,68.8],[1,44.6,68.8],[1,44.6,32.8],[2,44.6,23.3,44.1,17.2],[2,43.5,11.1,41.5,7.6],[2,39.4,4.1,34.9,2.5],[2,30.3,0.8,22.4,0.4],[2,14.5,0,2.3,0],[0,99.3,0],[1,56.3,0],[1,56.3,68.8],[1,99.7,68.8],[2,106.7,68.8,111.7,67],[2,116.6,65.2,119.3,61.4],[2,122,57.5,122,51.5],[1,122,51.5],[2,122,46.5,120.5,43.3],[2,118.9,40,115.8,38.2],[2,112.6,36.3,107.9,35.3],[1,107.9,35.3],[1,107.9,34.9],[2,112.3,33.9,115.5,32.3],[2,118.6,30.6,120.3,27.4],[2,122,24.1,122,18.3],[1,122,18.3],[2,122,13.8,120.7,10.4],[2,119.4,6.9,116.7,4.6],[2,113.9,2.3,109.6,1.2],[2,105.3,0,99.3,0],[1,99.3,0],[0,82.4,27.8],[1,82.4,17],[1,88.4,17],[2,91.5,17,93,17.4],[2,94.5,17.7,95,18.9],[2,95.5,20,95.5,22.3],[1,95.5,22.3],[2,95.5,24.7,95.1,25.9],[2,94.6,27,93.1,27.4],[2,91.6,27.8,88.4,27.8],[1,88.4,27.8],[1,82.4,27.8],[0,82.4,51.8],[1,82.4,41.7],[1,88.4,41.7],[2,91.6,41.7,93.1,42.1],[2,94.6,42.4,95.1,43.5],[2,95.5,44.5,95.5,46.7],[1,95.5,46.7],[2,95.5,49,95.1,50.1],[2,94.6,51.1,93.1,51.5],[2,91.6,51.8,88.4,51.8],[1,88.4,51.8],[1,82.4,51.8]];
/* football along x, laces on top: sunken seams, stitches, raised laces, smooth skin */
const prof=(t,R)=>R*Math.pow(Math.max(0,1-t*t),.78);
const SEAMU=(()=>{const o=[0,.012,.024,.04,.07,.16,.3,.46,.62,Math.PI/4],q=[...o,...o.slice(0,-1).reverse().map(a=>Math.PI/2-a)].slice(0,-1),u=[];for(let k=0;k<4;k++)for(const a of q)u.push(a+k*Math.PI/2);u.push(Math.PI*2);return u})();
const BALLT=(()=>{const l=[];for(let i=0;i<=22;i++)l.push(Math.sin((i/22-.5)*Math.PI)*.9999);for(const e of[-1,1])for(const d of[-.022,-.01,0,.01,.022])l.push(e*.66+d);return l.sort((a,b)=>a-b)})();
export function detailedBall(len,R){
  const gs=[],nu=SEAMU.length-1,nv=BALLT.length-1;
  gs.push(surf((u,v)=>{const a=SEAMU[Math.round(u*nu)],t=BALLT[Math.round(v*nv)];let r=prof(t,R),q=Math.abs(((a+Math.PI/4)%(Math.PI/2))-Math.PI/4);
    r-=Math.min(.0017,r*.3)*Math.exp(-Math.pow(q*Math.max(r,.01)/.0011,2));r-=.0009*Math.exp(-Math.pow((Math.abs(t)-.66)/.012,2));return[t*len/2,r*Math.cos(a),r*Math.sin(a)]},nu,nv));
  const on=(t,a,o=0)=>{const r=prof(t,R)+o;return V(t*len/2,r*Math.cos(a),r*Math.sin(a))};
  for(const s of[0,Math.PI/2,Math.PI*1.5])for(let i=-13;i<=13;i++){const t=i*.058;if(s===0&&Math.abs(t)<.5)continue;if(Math.abs(Math.abs(t)-.66)<.03)continue;const r=prof(t,R),w=.0024/r;gs.push(tube([on(t,s-w,-.0005),on(t,s-w*.45,.00005),on(t,s+w*.45,.00005),on(t,s+w,-.0005)],.0006,3,4))}
  const pw=.0105/R;gs.push(surf((u,v)=>{const a=(u-.5)*2,t=(v-.5)*.98;const e=Math.min(1,(1-Math.abs(a))/.16),f=Math.min(1,(1-Math.abs(v-.5)*2)/.05);const o=-.0008+.0018*Math.sin(Math.min(e,1)*Math.PI/2)*Math.sin(Math.min(f,1)*Math.PI/2);const q=on(t,a*pw,o);return[q.x,q.y,q.z]},14,24));
  for(const d of[-.0022,.0022])gs.push(tube([-.43,-.2,0,.2,.43].map(t=>on(t,d/R,.0022)),.0014,14,6));
  for(let i=0;i<8;i++){const t=(i-3.5)*.108,w=.0088/R;gs.push(tube([on(t,-w,.0002),on(t,-w*.8,.0026),on(t,-w*.3,.0042),on(t,w*.3,.0042),on(t,w*.8,.0026),on(t,w,.0002)],.00175,10,6))}
  for(const e of[-1,1])gs.push(at(new THREE.SphereGeometry(.0034,12,8),e*len*.4985,0,0));
  return join(gs)}
function leaf(L,W){return surf((u,v)=>{const a=u*Math.PI*2,w=W*Math.pow(Math.sin(Math.PI*Math.min(1,v*.97+.015)),.8)*(1-.25*v);const x=Math.cos(a)*w,mid=Math.exp(-Math.pow(x/(W*.16),2));return[x,v*L,Math.sin(a)*w*.16+ (Math.sin(a)>0?-.0005*mid:0)+Math.pow(v,2)*L*.28+Math.abs(x)*.25]},8,6)}
function laurel(y,r,n,L,W){const g=[at(new THREE.TorusGeometry(r,W*.32,6,32),0,y,0,Math.PI/2)];for(let row=0;row<2;row++)for(let i=0;i<n;i++){const a=(i+row*.5)/n*Math.PI*2,l=leaf(L,W);at(l,0,0,0,0,0,-Math.PI/2+(row?.38:-.38));at(l,-L*.3,y+(row?W*.3:-W*.3),r+W*.22);g.push(at(l,0,0,0,0,a,0))}return g}
const flute=(p,n,d)=>surf((u,v)=>{const a=u*Math.PI*2,k=v*(p.length-1),i=Math.min(p.length-2,Math.floor(k)),f=k-i,s=f*f*(3-2*f),r0=p[i][0]+(p[i+1][0]-p[i][0])*s,y=p[i][1]+(p[i+1][1]-p[i][1])*f,m=Math.sin(Math.PI*v);const r=r0*(1-d*Math.pow(Math.abs(Math.cos(a*n/2)),6)*Math.min(1,m*3));return[r*Math.sin(a),y,r*Math.cos(a)]},n*6,10);
/* black block with polished bands and a framed plate */
export function plinth(w,h,d,pw,ph){const metal=[box(w+.007,.007,d+.007,.0016),box(w+.003,.0032,d+.003,.0012)];at(metal[0],0,.0085,0);at(metal[1],0,h-.0045,0);
  const z=d/2,py=.012+(h-.0095-.012)/2;for(const[x,y,a,b]of[[0,ph/2,pw+.004,.0018],[0,-ph/2,pw+.004,.0018],[-pw/2-.0011,0,.0018,ph],[pw/2+.0011,0,.0018,ph]])metal.push(at(box(a,b,.0032,.0007,2),x,py+y,z+.0006));
  for(const x of[-1,1])metal.push(at(new THREE.SphereGeometry(.0012,12,8),x*(pw/2-.0035),py,z+.0008));
  return{metal,black:[at(box(w,h,d,.0035),0,h/2,0),at(box(w+.012,.006,d+.012,.002),0,.003,0)],plate:at(new THREE.PlaneGeometry(pw,ph),0,py,z+.0006),py,pz:z+.0011}}
export function football(metal,year){const b=plinth(.1,.05,.075,.074,.024),tilt=.6;
  const stem=[[.031,.05],[.031,.0535],[.026,.056],[.0145,.064],[.0095,.082],[.0085,.105],[.0105,.13],[.0165,.15]];
  const g=[at(at(detailedBall(.155,.043),0,0,0,.82,0,0),0,.2,0,0,0,tilt),flute(stem,14,.2),at(new THREE.TorusGeometry(.0305,.0022,6,32),0,.0525,0,Math.PI/2),at(new THREE.TorusGeometry(.0125,.0018,6,32),0,.0685,0,Math.PI/2),lathe([[.0001,.148],[.0155,.149],[.019,.156],[.02,.166],[.0001,.168]]),...laurel(.1475,.0165,9,.0165,.0036)];
  return{[metal]:join([...g,...b.metal]),[metal+'Base']:join(b.black)}}
// a flat panel that catches light as if it were very slightly domed
const bow=(w,h)=>{const g=new THREE.PlaneGeometry(w,h,24,48),p=g.attributes.position,n=g.attributes.normal,v=V(0,0,0);for(let i=0;i<p.count;i++){v.set(p.getX(i)/w*1.15,p.getY(i)/h*.9,1).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g};
// lean the normals of a block outward from its middle, so flat sides catch moving light like a rounded one
const dome=(g,k=.75,ky=.45)=>{g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(V(0,0,0)),h=b.getSize(V(0,0,0)).multiplyScalar(.5),p=g.attributes.position,n=g.attributes.normal,v=V(0,0,0);for(let i=0;i<p.count;i++){v.set(n.getX(i)+k*(p.getX(i)-c.x)/h.x*(1-Math.abs(n.getX(i))),n.getY(i)+ky*(p.getY(i)-c.y)/h.y*(1-Math.abs(n.getY(i))),n.getZ(i)+k*(p.getZ(i)-c.z)/h.z*(1-Math.abs(n.getZ(i)))).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g};
// a finely divided block with rounded corners whose sides truly swell outward (sw), so reflections bend across them as on the plunger
function pillow(w,h,d,r,e,sw,kx=1,ky=.6){const a=w/2-r,b=d/2-r,q=Math.PI*r/2,L=[2*a,q,2*b,q,2*a,q,2*b,q],P=L.reduce((x,y)=>x+y);
  const per=u=>{let t=((u%1)*P+a)%P,k=0;while(t>L[k]&&k<7)t-=L[k++];const f=t/L[k],g=f*Math.PI/2;const S=[[-a+2*a*f,b+r,0],[a+r*Math.sin(g),b+r*Math.cos(g)],[a+r,b-2*b*f],[a+r*Math.cos(g),-b-r*Math.sin(g)],[a-2*a*f,-b-r],[-a-r*Math.sin(g),-b-r*Math.cos(g)],[-a-r,-b+2*b*f],[-a-r*Math.cos(g),b+r*Math.sin(g)]][k];return S};
  const pr=[[0,0],[1,0]];const prof=[];prof.push([.0001,0]);prof.push([1-e/(w/2),0]);for(let i=1;i<=4;i++){const g=i/4*Math.PI/2;prof.push([1-e/(w/2)*(1-Math.sin(g)),e*(1-Math.cos(g))])}for(let i=1;i<14;i++)prof.push([1,e+(h-2*e)*i/14]);for(let i=0;i<=4;i++){const g=i/4*Math.PI/2;prof.push([1-e/(w/2)*(1-Math.cos(g)),h-e*(1-Math.sin(g))])}for(let i=1;i<=4;i++)prof.push([(1-e/(w/2))*(1-i/4)+.0001,h]);
  const n=prof.length-1,g=surf((u,v)=>{const[k,y]=prof[Math.round(v*n)],[x,z]=per(u),fx=1-Math.pow(Math.min(1,Math.abs(x)/(w/2)),2),fz=1-Math.pow(Math.min(1,Math.abs(z)/(d/2)),2),fy=1-Math.pow(2*y/h-1,2);const bx=Math.abs(z)>=d/2-1e-6?sw*fx*fy:0,bz=Math.abs(x)>=w/2-1e-6?sw*fz*fy:0;return[k*(x+Math.sign(x)*bz),y,k*(z+Math.sign(z)*bx)]},56,n);
  // swell the shading a little further than the shape
  const p=g.attributes.position,N=g.attributes.normal,v=V(0,0,0);for(let i=0;i<p.count;i++){const ny=N.getY(i);if(Math.abs(ny)>.6){v.set(N.getX(i)+.3*p.getX(i)/(w/2),ny,N.getZ(i)+.3*p.getZ(i)/(d/2))}else v.set(N.getX(i)+kx*p.getX(i)/(w/2)*(1-Math.abs(N.getX(i))),ny+ky*(p.getY(i)/h*2-1),N.getZ(i)+kx*p.getZ(i)/(d/2)*(1-Math.abs(N.getZ(i))));v.normalize();N.setXYZ(i,v.x,v.y,v.z)}
  return g}
const fitted=(str,wd)=>{const sp=new THREE.ShapePath();for(const c of JBP){if(c[0]===0)sp.moveTo(c[1],c[2]);else if(c[0]===1)sp.lineTo(c[1],c[2]);else if(c[0]===2)sp.quadraticCurveTo(...c.slice(1));else sp.bezierCurveTo(...c.slice(1))}const g=new THREE.ShapeGeometry(sp.toShapes(false),5);g.computeBoundingBox();const b=g.boundingBox,k=wd/(b.max.x-b.min.x);g.translate(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,0);g.scale(k,k,1);return g};
// short stadium turf on top of the base: a soft green bed with thousands of clipped blades, none under the post
function turf(W,D,hole,y,count){let r=9;const rnd=()=>(r=r*16807%2147483647)/2147483647,p=[],n=[],c=[],q=new THREE.Color(),lo=new THREE.Color("#5a3303"),hi=new THREE.Color("#f0ad2c");
  const put=(a,k,m)=>{p.push(...a);n.push(...(m||[0,1,0]));q.copy(lo).lerp(hi,k);c.push(q.r,q.g,q.b)};
  const nx=16,nz=12,hy=(x,z)=>.0012*Math.min(1,(W/2-Math.abs(x))/.003,(D/2-Math.abs(z))/.003);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const P=(a,b)=>{const x=(a/nx-.5)*W,z=(b/nz-.5)*D;return[x,y+hy(x,z),z]};for(const a of[P(i,j),P(i,j+1),P(i+1,j),P(i+1,j),P(i,j+1),P(i+1,j+1)])put(a,.12)}
  for(let i=0;i<count;i++){const x=(rnd()-.5)*(W-.0015),z=(rnd()-.5)*(D-.0015);if(Math.abs(x)<hole&&Math.abs(z)<hole)continue;const a=rnd()*6.283,h=.0024+rnd()*.0013,w=.00062+rnd()*.00025,l=(rnd()-.35)*.0011,b=rnd()*6.283,k=.25+rnd()*.45,s=Math.abs(Math.sin(a))*w*-1,t=Math.cos(a)*w*.6;
    const m=V((rnd()-.5)*.6,.55,.55+rnd()*.4).normalize(),M=[m.x,m.y,m.z],e=Math.max(-s,w*.45);
    put([x-e,y+.0006,z-t],k*.45,M);put([x+e,y+.0006,z+t],k*.45,M);put([x+Math.cos(b)*l,y+h,z+Math.sin(b)*l],k+.35,M)}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(n,3));g.setAttribute("color",new THREE.Float32BufferAttribute(c,3));return g}
export function pylon(year){const w=.044,h=.196,y0=.0478;
  // a real end zone pylon: smooth padded square post, soft corners, completely plain but for the logo
  const g=[at(pillow(w,h,w,.0048,.0042,.0006,.42,.5),0,y0,0)];
  // the JB of Jones Bowl cut into all four sides near the top, where teams put their logo
  const logo=(dx,dy,dz)=>join([0,1,2,3].map(k=>at(at(fitted("JB",.029),dx,y0+.160+dy,w/2+.0005+dz),0,0,0,0,k*Math.PI/2,0)));
  g.push(at(pillow(.086,.05,.07,.004,.0035,0,.62,.5),0,0,0),at(pillow(.1,.0062,.084,.005,.002,0,.55,.2),0,0,0),at(pillow(.094,.007,.078,.0045,.0028,0,.55,.2),0,.006,0),at(pillow(.0905,.004,.0745,.0045,.0018,0,.55,.2),0,.0432,0));
  return{pgold:join(g),turf:turf(.0815,.0655,w/2-.0006,.0497,2600),gDark:logo(-.00045,.0005,.0001),gLight:logo(.00032,-.00036,.0002),gCut:logo(0,0,.0003)}}
// the same football, bigger, for the game balls
export const bigBall=()=>at(detailedBall(.155,.043),0,0,0,0,0,0,.075/.043);
export const plaque=(w,h,z,y)=>join([at(box(w,h,.0022,.0009),0,y,z),...[[0,h/2,w+.003,.0026],[0,-h/2,w+.003,.0026],[-w/2,0,.0026,h],[w/2,0,.0026,h]].map(([x,dy,a,b])=>at(box(a,b,.0046,.001),x,y+dy,z))]);

/* cut crystal. every flat face bends the light its own way: what shines through is a small studio of light panes seen through the glass,
   split a little into colors at the edges, and the rest is simply clear, so the locker shows through */
export const crystalMaterial=(back,gain=1)=>new THREE.ShaderMaterial({transparent:true,depthWrite:!back,side:back?THREE.BackSide:THREE.FrontSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,uniforms:{gain:{value:gain}},
vertexShader:`varying vec3 vP,vC; void main(){ mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=modelMatrix*instanceMatrix;
#endif
 vP=position; vC=(inverse(m)*vec4(cameraPosition,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*m*vec4(position,1.); }`,
fragmentShader:`varying vec3 vP,vC; uniform float gain;
 float pane(vec3 d,vec3 c,vec3 u,vec3 v,float a,float b,float s){ float k=dot(d,c); if(k<=.05) return 0.; vec2 q=vec2(dot(d,u),dot(d,v))/k; return smoothstep(a+s,a-s,abs(q.x))*smoothstep(b+s,b-s,abs(q.y)); }
 float room(vec3 d){ float l=.05+.10*smoothstep(-.3,1.,d.y);
  l+=3.2*pane(d,normalize(vec3(-.86,.12,.5)),normalize(vec3(.5,0.,.86)),vec3(0.,1.,0.),.13,1.1,.03);
  l+=2.4*pane(d,normalize(vec3(.88,.05,.47)),normalize(vec3(-.47,0.,.88)),vec3(0.,1.,0.),.08,1.2,.03);
  l+=2.6*pane(d,normalize(vec3(0.,1.,.25)),vec3(1.,0.,0.),normalize(vec3(0.,-.25,1.)),.9,.26,.05);
  l+=1.3*pane(d,normalize(vec3(-.45,.25,-.85)),normalize(vec3(.85,0.,-.45)),vec3(0.,1.,0.),.16,.5,.04);
  l+=1.1*pane(d,normalize(vec3(.5,-.2,-.84)),normalize(vec3(.84,0.,.5)),vec3(0.,1.,0.),.10,.6,.04);
  return l; }
 void main(){ vec3 N=normalize(cross(dFdx(vP),dFdy(vP))),V=normalize(vC-vP); if(dot(N,V)<0.) N=-N; float c=clamp(dot(N,V),0.,1.),F=.045+.955*pow(1.-c,5.);
  float h=fract(sin(dot(floor(N*9.+.5),vec3(12.99,78.23,37.72)))*43758.5); vec3 n2=normalize(vec3(sin(h*39.),cos(h*57.)*.8,sin(h*91.))+.35*N);
  vec3 t; for(int i=0;i<3;i++){ vec3 r=refract(-V,N,1./(1.50+.035*float(i))); vec3 q=reflect(r,n2); t[i]=mix(room(r),room(q),.6); }
  float s=room(reflect(-V,N));
  vec3 tint=mix(vec3(.62,.82,1.),vec3(.93,.98,1.),smoothstep(.2,1.4,t.g)), body=vec3(.05,.13,.27)*(.35+.65*h);
  vec3 col=t*tint*.8+vec3(s)*(F+.07)*1.2+body*.55+vec3(.35,.55,.85)*pow(1.-c,3.)*.35;
  float a=clamp(.16+.10*h+.45*pow(1.-c,2.)+.5*smoothstep(.3,2.,max(t.g,s*F*3.)),0.,.93)*${back?".7":"1."};
  gl_FragColor=vec4(col*gain*${back?".55":"1."},a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});

// a block of cut crystal: corners taken off, one bevel top and bottom
const cut=(w,h,d,c,b)=>{const x=w/2-b,z=d/2-b,s=new THREE.Shape([[-x+c,-z],[x-c,-z],[x,-z+c],[x,z-c],[x-c,z],[-x+c,z],[-x,z-c],[-x,-z+c]].map(p=>new THREE.Vector2(...p)));return at(new THREE.ExtrudeGeometry(s,{depth:h-2*b,bevelSize:b,bevelThickness:b,bevelSegments:1}),0,h-b,0,Math.PI/2)};
export function headset(year){const cy=.158,R=.052,g=[],ice=[];
  const arc=(r,wz,th,a0,a1,n)=>surf((u,v)=>{const a=a0+(a1-a0)*v,q=u*Math.PI*2,c=Math.cos(q),s=Math.sin(q),e=.45,x=Math.sign(c)*Math.pow(Math.abs(c),e)*th,z=Math.sign(s)*Math.pow(Math.abs(s),e)*wz;return[(r+x)*Math.cos(a),cy+(r*1.1+x)*Math.sin(a),z]},8,n);
  g.push(arc(R,.0105,.0042,.02,Math.PI-.02,18));ice.push(arc(R-.0066,.0085,.0028,.75,Math.PI-.75,10));
  for(const s of[-1,1]){g.push(at(new THREE.CylinderGeometry(.021,.031,.014,10),s*(R+.0075),cy-.018,0,0,0,-s*Math.PI/2),at(new THREE.TorusGeometry(.0215,.0085,6,12),s*(R-.004),cy-.018,0,0,Math.PI/2,0));
    ice.push(at(new THREE.TorusGeometry(.0305,.0022,4,20),s*(R+.002),cy-.018,0,0,Math.PI/2,0),at(new THREE.CylinderGeometry(.008,.0125,.004,8),s*(R+.0165),cy-.018,0,0,0,-s*Math.PI/2));
    for(const z of[-1,1])ice.push(at(new THREE.CylinderGeometry(.0018,.0018,.03,6),s*(R+.0005),cy+.006,z*.0125))}
  ice.push(tube([V(-R-.006,cy-.03,.022),V(-R-.002,cy-.045,.036),V(-R+.016,cy-.054,.05),V(-R+.036,cy-.054,.058)],.0023,14,6));
  g.push(at(at(new THREE.CylinderGeometry(.0085,.006,.018,8),0,0,0,0,0,Math.PI/2),-R+.043,cy-.054,.0585,0,.2,0));
  g.push(at(new THREE.CylinderGeometry(.0065,.0115,.142,6),0,.128,0),at(new THREE.CylinderGeometry(.0135,.0065,.012,6),0,.2,0),at(new THREE.CylinderGeometry(.013,.024,.009,8),0,.0555,0));
  g.push(at(cut(.112,.016,.09,.012,.004),0,0,0),at(cut(.096,.0345,.074,.01,.005),0,.0166,0));
  const gem=(w,h,d)=>{const c=[0,0,d],q=[[-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0]],p=[];for(let i=0;i<4;i++)p.push(...q[i],...q[(i+1)%4],...c);const e=new THREE.BufferGeometry();e.setAttribute("position",new THREE.Float32BufferAttribute(p,3));e.setAttribute("uv",new THREE.Float32BufferAttribute(new Array(24).fill(0),2));e.computeVertexNormals();return e};
  for(const k of[1,2,3]){const side=k!==2,n=side?3:4,W=side?.05:.072,D=side?.048:.037;for(let i=0;i<n;i++)for(const y of[.0265,.0395])g.push(at(at(gem(W/n,.013,.0038),(i-(n-1)/2)*W/n,y,D),0,0,0,0,k*Math.PI/2,0))}
  const z=.037,py=.033;  const G=join([...g,...ice]);return{glassBack:G,glass:G}}
export function plunger(label){const b=plinth(.1,.05,.09,.08,.024),g=[...b.metal];
  g.push(lathe([[.0385,.0505],[.042,.0508],[.0432,.0525],[.0432,.0555],[.041,.0578],[.0385,.0592],[.0392,.064],[.0418,.071],[.0424,.079],[.0405,.0875],[.036,.0945],[.029,.0995],[.022,.1025],[.0165,.1055],[.0145,.1095],[.0145,.119],[.0135,.121],[.0085,.1222],[.0001,.1225]],40));
  for(const[r,y]of[[.0424,.0665],[.0428,.0835]])g.push(at(new THREE.TorusGeometry(r-.0006,.0012,6,32),0,y,0,Math.PI/2));
  g.push(at(new THREE.TorusGeometry(.0138,.0012,6,32),0,.1205,0,Math.PI/2));
  g.push(flute([[.0072,.12],[.0068,.16],[.0066,.2],[.0068,.235],[.0072,.262]],10,.16));
  for(const y of[.128,.1335,.252,.2575])g.push(at(new THREE.TorusGeometry(.0074,.0014,6,32),0,y,0,Math.PI/2));
  g.push(lathe([[.0001,.258],[.0085,.259],[.0105,.2615],[.0085,.2645],[.0068,.2665],[.0088,.27],[.0112,.2755],[.0108,.2815],[.0075,.2865],[.0001,.2885]]));
  g.push(...laurel(.1145,.0155,9,.0155,.0034));
  return{gold:join(g),black:join(b.black),silverPlate:b.plate}}
