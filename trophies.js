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

const NO1=[[0,23.6,0],[1,8.8,0],[1,13.5,16.2],[1,4.5,16.2],[1,4.5,29.1],[1,17.2,29.1],[1,20.3,39.7],[1,9.1,39.7],[1,9.1,52.6],[1,24,52.6],[1,28.7,68.8],[1,43.5,68.8],[1,38.8,52.6],[1,49.4,52.6],[1,54.1,68.8],[1,68.9,68.8],[1,64.2,52.6],[1,72.8,52.6],[1,72.8,39.7],[1,60.5,39.7],[1,57.4,29.1],[1,68.2,29.1],[1,68.2,16.2],[1,53.7,16.2],[1,49,0],[1,34.2,0],[1,38.9,16.2],[1,28.3,16.2],[1,23.6,0],[0,35.1,39.7],[1,32,29.1],[1,42.6,29.1],[1,45.7,39.7],[1,35.1,39.7],[0,114.9,0],[1,88.3,0],[1,88.3,43.7],[1,75.5,38.6],[1,75.5,58.3],[1,97.3,68.8],[1,114.9,68.8],[1,114.9,0]];
/* football along x, laces on top: sunken seams, stitches, raised laces, smooth skin */
const prof=(t,R)=>R*Math.pow(Math.max(0,1-t*t),.78);
const SEAMU=(()=>{const o=[0,.012,.024,.04,.07,.16,.3,.46,.62,Math.PI/4],q=[...o,...o.slice(0,-1).reverse().map(a=>Math.PI/2-a)].slice(0,-1),u=[];for(let k=0;k<4;k++)for(const a of q)u.push(a+k*Math.PI/2);u.push(Math.PI*2);return u})();
const BALLT=(()=>{const l=[];for(let i=0;i<=22;i++)l.push(Math.sin((i/22-.5)*Math.PI)*.9999);for(const e of[-1,1])for(const d of[-.022,-.01,0,.01,.022])l.push(e*.66+d);return l.sort((a,b)=>a-b)})();
export function detailedBall(len,R,split){
  const gs=[],lc=[],nu=SEAMU.length-1,nv=BALLT.length-1;
  gs.push(surf((u,v)=>{const a=SEAMU[Math.round(u*nu)],t=BALLT[Math.round(v*nv)];let r=prof(t,R),q=Math.abs(((a+Math.PI/4)%(Math.PI/2))-Math.PI/4);
    r-=Math.min(.0017,r*.3)*Math.exp(-Math.pow(q*Math.max(r,.01)/.0011,2));r-=.0009*Math.exp(-Math.pow((Math.abs(t)-.66)/.012,2));return[t*len/2,r*Math.cos(a),r*Math.sin(a)]},nu,nv));
  const on=(t,a,o=0)=>{const r=prof(t,R)+o;return V(t*len/2,r*Math.cos(a),r*Math.sin(a))};
  for(const s of[0,Math.PI/2,Math.PI*1.5])for(let i=-13;i<=13;i++){const t=i*.058;if(s===0&&Math.abs(t)<.5)continue;if(Math.abs(Math.abs(t)-.66)<.03)continue;const r=prof(t,R),w=.0024/r;lc.push(tube([on(t,s-w,-.0005),on(t,s-w*.45,.00005),on(t,s+w*.45,.00005),on(t,s+w,-.0005)],.0006,3,4))}
  const pw=.0105/R;lc.push(surf((u,v)=>{const a=(u-.5)*2,t=(v-.5)*.98;const e=Math.min(1,(1-Math.abs(a))/.16),f=Math.min(1,(1-Math.abs(v-.5)*2)/.05);const o=-.0008+.0018*Math.sin(Math.min(e,1)*Math.PI/2)*Math.sin(Math.min(f,1)*Math.PI/2);const q=on(t,a*pw,o);return[q.x,q.y,q.z]},14,24));
  for(const d of[-.0022,.0022])lc.push(tube([-.43,-.2,0,.2,.43].map(t=>on(t,d/R,.0022)),.0014,14,6));
  for(let i=0;i<8;i++){const t=(i-3.5)*.108,w=.0088/R;lc.push(tube([on(t,-w,.0002),on(t,-w*.8,.0026),on(t,-w*.3,.0042),on(t,w*.3,.0042),on(t,w*.8,.0026),on(t,w,.0002)],.00175,10,6))}
  for(const e of[-1,1])gs.push(at(new THREE.SphereGeometry(.0034,12,8),e*len*.4985,0,0));
  return split?[join(gs),join(lc)]:join([...gs,...lc])}
function leaf(L,W){return surf((u,v)=>{const a=u*Math.PI*2,w=W*Math.pow(Math.sin(Math.PI*Math.min(1,v*.97+.015)),.8)*(1-.25*v);const x=Math.cos(a)*w,mid=Math.exp(-Math.pow(x/(W*.16),2));return[x,v*L,Math.sin(a)*w*.16+ (Math.sin(a)>0?-.0005*mid:0)+Math.pow(v,2)*L*.28+Math.abs(x)*.25]},8,6)}
function laurel(y,r,n,L,W){const g=[at(new THREE.TorusGeometry(r,W*.32,6,32),0,y,0,Math.PI/2)];for(let row=0;row<2;row++)for(let i=0;i<n;i++){const a=(i+row*.5)/n*Math.PI*2,l=leaf(L,W);at(l,0,0,0,0,0,-Math.PI/2+(row?.38:-.38));at(l,-L*.3,y+(row?W*.3:-W*.3),r+W*.22);g.push(at(l,0,0,0,0,a,0))}return g}
const flute=(p,n,d)=>surf((u,v)=>{const a=u*Math.PI*2,k=v*(p.length-1),i=Math.min(p.length-2,Math.floor(k)),f=k-i,s=f*f*(3-2*f),r0=p[i][0]+(p[i+1][0]-p[i][0])*s,y=p[i][1]+(p[i+1][1]-p[i][1])*f,m=Math.sin(Math.PI*v);const r=r0*(1-d*Math.pow(Math.abs(Math.cos(a*n/2)),6)*Math.min(1,m*3));return[r*Math.sin(a),y,r*Math.cos(a)]},n*6,10);
/* black block with polished bands and a framed plate */
export function plinth(w,h,d,pw,ph){const metal=[box(w+.007,.007,d+.007,.0016),box(w+.003,.0032,d+.003,.0012)];at(metal[0],0,.0085,0);at(metal[1],0,h-.0045,0);
  const z=d/2,py=.012+(h-.0095-.012)/2;for(const[x,y,a,b]of[[0,ph/2,pw+.004,.0018],[0,-ph/2,pw+.004,.0018],[-pw/2-.0011,0,.0018,ph],[pw/2+.0011,0,.0018,ph]])metal.push(at(box(a,b,.0032,.0007,2),x,py+y,z+.0006));
  for(const x of[-1,1])metal.push(at(new THREE.SphereGeometry(.0012,12,8),x*(pw/2-.0035),py,z+.0008));
  return{metal,black:[at(box(w,h,d,.0035),0,h/2,0),at(box(w+.012,.006,d+.012,.002),0,.003,0)],plate:at(new THREE.PlaneGeometry(pw,ph),0,py,z+.0006),py,pz:z+.0011}}
// lean the normals of a block outward from its middle, so flat sides catch moving light like a rounded one
const dome=(g,k=.75,ky=.45)=>{g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(V(0,0,0)),h=b.getSize(V(0,0,0)).multiplyScalar(.5),p=g.attributes.position,n=g.attributes.normal,v=V(0,0,0);for(let i=0;i<p.count;i++){v.set(n.getX(i)+k*(p.getX(i)-c.x)/h.x*(1-Math.abs(n.getX(i))),n.getY(i)+ky*(p.getY(i)-c.y)/h.y*(1-Math.abs(n.getY(i))),n.getZ(i)+k*(p.getZ(i)-c.z)/h.z*(1-Math.abs(n.getZ(i)))).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g};
/* the carved base, a simpler cousin of the championship's: beaded rails, a notched panel for the lettering and a sprig of leaves on each side */
const flat=(pts,z)=>{const g=new THREE.ShapeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))));return at(g,0,0,z)};
const notch=(w,h,c)=>{const x=w/2,y=h/2;return[[-x+c,-y],[x-c,-y],[x-c,-y+c*.55],[x-c*.45,-y+c],[x,-y+c],[x,y-c],[x-c*.45,y-c],[x-c,y-c*.55],[x-c,y],[-x+c,y],[-x+c,y-c*.55],[-x+c*.45,y-c],[-x,y-c],[-x,-y+c],[-x+c*.45,-y+c],[-x+c,-y+c*.55]]};
const ringOf=(w,h,c,t,dp)=>{const s=new THREE.Shape(notch(w,h,c).map(p=>new THREE.Vector2(...p)));s.holes.push(new THREE.Path(notch(w-2*t,h-2*t,c).map(p=>new THREE.Vector2(...p))));return new THREE.ExtrudeGeometry(s,{depth:dp,bevelEnabled:true,bevelSize:.0003,bevelThickness:.0003,bevelSegments:1})};
const sprigLeaf=(L,W)=>{const p=[],P=[[0,0,0],[W,L*.42,0],[0,L,.0001],[-W,L*.42,0]],m=[0,L*.45,W*.75];for(let i=0;i<4;i++)p.push(...P[i],...P[(i+1)%4],...m);const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(new Array(24).fill(0),2));g.computeVertexNormals();return g};
const beadRow=(len,r,gap)=>{const n=Math.round(len/gap),o=[];for(let i=0;i<=n;i++)o.push(at(new THREE.SphereGeometry(r,6,4),(i/n-.5)*len,0,0));return o};
function carved(w,d,H=.05){const metal=[],base=[],deep=[],y0=.0112,y1=.0408,yc=(y0+y1)/2,bh=y1-y0;
  // steps below and above the block
  base.push(dome(at(box(w+.016,.0036,d+.016,.0012),0,.0018,0),.5,.2),dome(at(box(w+.0095,.0026,d+.0095,.001),0,.0099,0),.5,.2),dome(at(box(w,bh+.002,d,.0008),0,yc,0),.45,.35),dome(at(box(w+.0085,.0026,d+.0085,.001),0,.0418,0),.5,.2),dome(at(box(w+.0135,.0036,d+.0135,.0013),0,H-.0018,0),.5,.2));
  deep.push(at(box(w+.0118,.0056,d+.0118,.0004,1),0,.0062,0),at(box(w+.0072,.0042,d+.0072,.0004,1),0,.0447,0));
  const side=(k,W,D)=>{const put=l=>l.map(g=>at(g,0,0,D,0,0,0)).map(g=>at(g,0,0,0,0,k*Math.PI/2,0)),front=k===0;
    // rails of beads, with a square stud at each corner of the lower one
    metal.push(...put(beadRow(W+.0045,.00175,.0046).map(g=>at(g,0,.0062,.0062))),...put(beadRow(W+.0035,.00115,.0032).map(g=>at(g,0,.0447,.0038))));
    if(front)for(const x of[-1,1])metal.push(...put([at(box(.0062,.0052,.0024,.0006,1),x*(W/2+.0022),.0062,.0064)]));
    const pil=.0125,pw=front?W-2*pil-.0035:W-.012,ph=bh-.0046;
    metal.push(...put([at(ringOf(pw,ph,.0042,.0011,.0009),0,yc,.0001)]));
    if(!front){metal.push(...put([at(ringOf(pw-.0085,ph-.0085,.0032,.0006,.0004),0,yc,.0002)]));return}
    // a sprig of leaves up each side of the panel
    for(const x of[-1,1]){const X=x*(W/2-pil/2+.0004),l=[],f=[];deep.push(...put([at(flat([[-.0046,-ph/2+.0008],[.0046,-ph/2+.0008],[.0046,ph/2-.0008],[-.0046,ph/2-.0008]],.0004),X,yc,0)]));
      for(const[a,b,c,e]of[[0,ph/2,.0104,.0009],[0,-ph/2,.0104,.0009],[-.0052,0,.0009,ph],[.0052,0,.0009,ph]])l.push(at(box(c,e,.0016,.0004,1),X+a,yc+b,.0006));
      l.push(at(box(.0006,ph-.007,.0009,.0002,1),X,yc-.0006,.0009));for(let i=0;i<5;i++)for(const q of[-1,1])l.push(at(sprigLeaf(.0056,.00135),X,yc-ph/2+.0026+i*.0042,.0009,0,0,-q*.72));l.push(at(sprigLeaf(.0058,.0014),X,yc+ph/2-.0077,.0009));metal.push(...put(l))}
    panel=put([at(flat(notch(pw-.002,ph-.002,.0042),.0004),0,yc,0)])[0]};
  let panel;side(0,w,d/2);side(1,d,w/2);side(3,d,w/2);side(2,w,d/2-.00001);
  return{metal,base,deep,panel}}

export function football(metal,year){const b=carved(.1,.075),tilt=.6;
  const stem=[[.031,.05],[.031,.0535],[.026,.056],[.0145,.064],[.0095,.082],[.0085,.105],[.0105,.13],[.0165,.15]];
  const g=[at(at(detailedBall(.155,.043),0,0,0,.82,0,0),0,.2,0,0,0,tilt),flute(stem,14,.2),at(new THREE.TorusGeometry(.0305,.0022,6,32),0,.0525,0,Math.PI/2),at(new THREE.TorusGeometry(.0125,.0018,6,32),0,.0685,0,Math.PI/2),lathe([[.0001,.148],[.0155,.149],[.019,.156],[.02,.166],[.0001,.168]]),...laurel(.1475,.0165,9,.0165,.0036)];
  return{[metal]:join([...g,...b.metal]),[metal+'Base']:join(b.base),[metal+'Deep']:join(b.deep),[metal+'Panel']:b.panel}}
// a flat panel that catches light as if it were very slightly domed
const bow=(w,h)=>{const g=new THREE.PlaneGeometry(w,h,24,48),p=g.attributes.position,n=g.attributes.normal,v=V(0,0,0);for(let i=0;i<p.count;i++){v.set(p.getX(i)/w*1.15,p.getY(i)/h*.9,1).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g};
// a finely divided block with rounded corners whose sides truly swell outward (sw), so reflections bend across them as on the plunger
function pillow(w,h,d,r,e,sw,kx=1,ky=.6){const a=w/2-r,b=d/2-r,q=Math.PI*r/2,L=[2*a,q,2*b,q,2*a,q,2*b,q],P=L.reduce((x,y)=>x+y);
  const per=u=>{let t=((u%1)*P+a)%P,k=0;while(t>L[k]&&k<7)t-=L[k++];const f=t/L[k],g=f*Math.PI/2;const S=[[-a+2*a*f,b+r,0],[a+r*Math.sin(g),b+r*Math.cos(g)],[a+r,b-2*b*f],[a+r*Math.cos(g),-b-r*Math.sin(g)],[a-2*a*f,-b-r],[-a-r*Math.sin(g),-b-r*Math.cos(g)],[-a-r,-b+2*b*f],[-a-r*Math.cos(g),b+r*Math.sin(g)]][k];return S};
  const pr=[[0,0],[1,0]];const prof=[];prof.push([.0001,0]);prof.push([1-e/(w/2),0]);for(let i=1;i<=4;i++){const g=i/4*Math.PI/2;prof.push([1-e/(w/2)*(1-Math.sin(g)),e*(1-Math.cos(g))])}for(let i=1;i<14;i++)prof.push([1,e+(h-2*e)*i/14]);for(let i=0;i<=4;i++){const g=i/4*Math.PI/2;prof.push([1-e/(w/2)*(1-Math.cos(g)),h-e*(1-Math.sin(g))])}for(let i=1;i<=4;i++)prof.push([(1-e/(w/2))*(1-i/4)+.0001,h]);
  const n=prof.length-1,g=surf((u,v)=>{const[k,y]=prof[Math.round(v*n)],[x,z]=per(u),fx=1-Math.pow(Math.min(1,Math.abs(x)/(w/2)),2),fz=1-Math.pow(Math.min(1,Math.abs(z)/(d/2)),2),fy=1-Math.pow(2*y/h-1,2);const bx=Math.abs(z)>=d/2-1e-6?sw*fx*fy:0,bz=Math.abs(x)>=w/2-1e-6?sw*fz*fy:0;return[k*(x+Math.sign(x)*bz),y,k*(z+Math.sign(z)*bx)]},56,n);
  // swell the shading a little further than the shape
  const p=g.attributes.position,N=g.attributes.normal,v=V(0,0,0);for(let i=0;i<p.count;i++){const ny=N.getY(i);if(Math.abs(ny)>.6){v.set(N.getX(i)+.3*p.getX(i)/(w/2),ny,N.getZ(i)+.3*p.getZ(i)/(d/2))}else v.set(N.getX(i)+kx*p.getX(i)/(w/2)*(1-Math.abs(N.getX(i))),ny+ky*(p.getY(i)/h*2-1),N.getZ(i)+kx*p.getZ(i)/(d/2)*(1-Math.abs(N.getZ(i))));v.normalize();N.setXYZ(i,v.x,v.y,v.z)}
  return g}
// short stadium turf on top of the base: a soft green bed with thousands of clipped blades, none under the post
function turf(W,D,hole,y,count){let r=9;const rnd=()=>(r=r*16807%2147483647)/2147483647,p=[],n=[],c=[],q=new THREE.Color(),lo=new THREE.Color("#5a3303"),hi=new THREE.Color("#f0ad2c");
  let f=1;const put=(a,k,m)=>{p.push(a[0]*f,a[1],a[2]*f);n.push(...(m?[m[0]*f,m[1],m[2]*f]:[0,1,0]));q.copy(lo).lerp(hi,k);c.push(q.r,q.g,q.b)};
  const nx=16,nz=12,hy=(x,z)=>.0012*Math.min(1,(W/2-Math.abs(x))/.003,(D/2-Math.abs(z))/.003);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const P=(a,b)=>{const x=(a/nx-.5)*W,z=(b/nz-.5)*D;return[x,y+hy(x,z),z]};for(const a of[P(i,j),P(i,j+1),P(i+1,j),P(i+1,j),P(i,j+1),P(i+1,j+1)])put(a,.12)}
  for(let i=0;i<count;i++){const x=(rnd()-.5)*(W-.0015),z=(rnd()-.5)*(D-.0015);if(Math.abs(x)<hole&&Math.abs(z)<hole)continue;const a=rnd()*6.283,h=.0024+rnd()*.0013,w=.00062+rnd()*.00025,l=(rnd()-.35)*.0011,b=rnd()*6.283,k=.25+rnd()*.45,s=Math.abs(Math.sin(a))*w*-1,t=Math.cos(a)*w*.6;
    const m=V((rnd()-.5)*.6,.55,.55+rnd()*.4).normalize(),M=[m.x,m.y,m.z],e=Math.max(-s,w*.45);
    for(f of[1,-1]){put([x-e,y+.0006,z-t],k*.45,M);put([x+e,y+.0006,z+t],k*.45,M);put([x+Math.cos(b)*l,y+h,z+Math.sin(b)*l],k+.35,M)}f=1}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(n,3));g.setAttribute("color",new THREE.Float32BufferAttribute(c,3));return g}
// the pylon's post: flat polished sides that meet in crisp edges. each side has a panel pressed in near the top with the #1 standing out of it, and a field of grooves below,
function post(w,h,b=.00055){const o=[],sink=[],Z=w/2,rect=(x0,x1,y0,y1,z,nx=4,ny=4)=>{const g=at(new THREE.PlaneGeometry(x1-x0,y1-y0,nx,ny),(x0+x1)/2,(y0+y1)/2,0),p=g.attributes.position,n=g.attributes.normal,v=V(0,0,0);for(let i=0;i<p.count;i++){v.set(p.getX(i)/Z*.4,(p.getY(i)/h*2-1)*.42,1).normalize();n.setXYZ(i,v.x,v.y,v.z)}return at(g,0,0,z)};
  const slope=(x0,x1,y0,y1,z,d)=>{const O=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],I=[[x0+d,y0+d],[x1-d,y0+d],[x1-d,y1-d],[x0+d,y1-d]],p=[];for(let i=0;i<4;i++){const q=(i+1)%4;p.push(...O[i],z,...O[q],z,...I[i],z-d,...O[q],z,...I[q],z-d,...I[i],z-d)}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(new Array(p.length/3*2).fill(0),2));g.computeVertexNormals();return g};
  const W=w-2*b,H=h-b,X=.0172,A=[.1525,.1815],B=[.0125,.1435],d=.0013;
  for(let k=0;k<4;k++){const t=(l,g)=>l.push(at(g,0,0,0,0,k*Math.PI/2,0));
    t(o,rect(-W/2,-X,0,H,Z,3,24));t(o,rect(X,W/2,0,H,Z,3,24));t(o,rect(-X,X,A[1],H,Z,10,3));t(o,rect(-X,X,B[1],A[0],Z,10,2));t(o,rect(-X,X,0,B[0],Z,10,3));
    for(const[y0,y1]of[A,B]){t(o,slope(-X,X,y0,y1,Z,d));t(sink,rect(-X+d,X-d,y0+d,y1-d,Z-d,10,8))}
    const n=7,F=2*(X-d-.0006),r=F/n/2,len=B[1]-B[0]-2*d-.0016;for(let i=0;i<n;i++)t(o,at(new THREE.CapsuleGeometry(r*.93,len-2*r,3,8),(i-(n-1)/2)*2*r,(B[0]+B[1])/2,Z-d-.0004));
    t(o,at(raised("#1",.0235,.0021),0,(A[0]+A[1])/2,Z-d));
    t(o,at(at(new THREE.PlaneGeometry(b*1.4143,H),0,0,0,0,Math.PI/4,0),w/2-b/2,H/2,w/2-b/2));t(o,at(at(new THREE.PlaneGeometry(W,b*1.4143),0,0,0,-Math.PI/4,0,0),0,h-b/2,w/2-b/2))}
  const top=new THREE.PlaneGeometry(W,W,8,8),n=top.attributes.normal,p=top.attributes.position,v=V(0,0,0);for(let i=0;i<p.count;i++){v.set(p.getX(i)/Z*.3,p.getY(i)/Z*.3,1).normalize();n.setXYZ(i,v.x,v.y,v.z)}o.push(at(at(top,0,0,0,-Math.PI/2,0,0),0,h,0));return[join(o),join(sink)]}
const raised=(str,wd,dp)=>{const sp=new THREE.ShapePath();for(const c of NO1){if(c[0]===0)sp.moveTo(c[1],c[2]);else if(c[0]===1)sp.lineTo(c[1],c[2]);else if(c[0]===2)sp.quadraticCurveTo(...c.slice(1));else sp.bezierCurveTo(...c.slice(1))}const sh=sp.toShapes(false),m=new THREE.ShapeGeometry(sh,4);m.computeBoundingBox();const b=m.boundingBox,k=wd/(b.max.x-b.min.x),g=new THREE.ExtrudeGeometry(sh,{depth:dp/k-.00045/k,curveSegments:4,bevelEnabled:true,bevelSize:.0004/k,bevelThickness:.00045/k,bevelSegments:1});g.translate(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,0);g.scale(k,k,k);const p=g.attributes.position,n=g.attributes.normal,v=V(0,0,0);for(let i=0;i<p.count;i++)if(n.getZ(i)>.95){v.set(p.getX(i)/wd*.06+.01,p.getY(i)/wd*.3+.1,1).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g};
export function pylon(year){const w=.044,h=.196,y0=.0478,[body,sink]=post(w,h),g=[at(body,0,y0,0)];
  const b=carved(.086,.07);g.push(...b.metal);
  return{pgold:join(g),pgoldSink:at(sink,0,y0,0),pgoldBase:join(b.base),pgoldDeep:join(b.deep),pgoldPanel:b.panel,turf:turf(.0815,.0655,w/2-.0006,.0497,2600)}}
// the same football, bigger, for the game balls
export const bigBall=()=>detailedBall(.155,.043,true).map(g=>at(g,0,0,0,0,0,0,.075/.043));
export const plaque=(w,h,z,y)=>{const o=[at(box(w,h,.0022,.0009),0,y,z)],b=(x,dy)=>o.push(at(new THREE.SphereGeometry(.0017,6,4),x,y+dy,z+.0009)),nx=Math.round(w/.0045),ny=Math.round(h/.0045);for(let i=0;i<=nx;i++)for(const q of[-1,1])b((i/nx-.5)*w,q*h/2);for(let i=1;i<ny;i++)for(const q of[-1,1])b(q*w/2,(i/ny-.5)*h);return join(o)};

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
  float h=fract(sin(dot(floor(N*9.+.51),vec3(12.99,78.23,37.72)))*43758.5); vec3 n2=normalize(vec3(sin(h*39.),cos(h*57.)*.8,sin(h*91.))+.35*N);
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
// a turned piece of crystal whose rows are set half a step apart, so it is covered in small diamond cuts
const cutTurn=(pr,n)=>{const p=[],R=(j,i)=>{const[r,y]=pr[j],a=(i+(j%2)*.5)/n*Math.PI*2;return[r*Math.sin(a),y,r*Math.cos(a)]};for(let j=0;j<pr.length-1;j++)for(let i=0;i<n;i++){const o=j%2;p.push(...R(j,i),...R(j,i+1),...R(j+1,i+o),...R(j,i+1),...R(j+1,i+1+o),...R(j+1,i+o))}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(new Array(p.length/3*2).fill(0),2));g.computeVertexNormals();return g};
export function headset(){const cy=.158,R=.052,g=[];
  // headband: a square bar with a ridge, cut across every few degrees
  const bar=(r,wz,th,a0,a1,n)=>{const c=[[1,0],[.55,.8],[0,1],[-.8,.7],[-1,0],[-.8,-.7],[0,-1],[.55,-.8]],pr=[],m=c.length,P=(j,i)=>{const a=a0+(a1-a0)*j/n,q=c[(i+m)%m],k=j%2?1:.82,x=q[0]*th*k,z=q[1]*wz*(j%2?1:.93);return[(r+x)*Math.cos(a),cy+(r*1.1+x)*Math.sin(a),z]};for(let j=0;j<n;j++)for(let i=0;i<m;i++){pr.push(...P(j,i),...P(j,i+1),...P(j+1,i),...P(j,i+1),...P(j+1,i+1),...P(j+1,i))}const e=new THREE.BufferGeometry();e.setAttribute("position",new THREE.Float32BufferAttribute(pr,3));e.setAttribute("uv",new THREE.Float32BufferAttribute(new Array(pr.length/3*2).fill(0),2));e.computeVertexNormals();return e};
  g.push(bar(R,.0105,.0044,.02,Math.PI-.02,36),bar(R-.0074,.0082,.0024,.75,Math.PI-.75,20));
  for(const s of[-1,1]){const cup=cutTurn([[.0001,.0078],[.0085,.0078],[.0125,.0066],[.0185,.0052],[.0245,.0022],[.0295,-.0022],[.0312,-.006],[.0285,-.0092],[.022,-.0098],[.0001,-.0098]],16);g.push(at(cup,s*(R+.0075),cy-.018,0,0,0,-s*Math.PI/2));
    g.push(at(new THREE.TorusGeometry(.0215,.0082,8,20),s*(R-.0045),cy-.018,0,0,Math.PI/2,0));
    for(const z of[-1,1])g.push(at(new THREE.CylinderGeometry(.0018,.0018,.03,6),s*(R+.0005),cy+.006,z*.0125))}
  g.push(tube([V(-R-.006,cy-.03,.022),V(-R-.002,cy-.045,.036),V(-R+.016,cy-.054,.05),V(-R+.036,cy-.054,.058)],.0023,18,6));
  g.push(at(at(cutTurn([[.0001,-.009],[.0052,-.009],[.0076,-.0045],[.0084,.001],[.0074,.0065],[.0045,.009],[.0001,.009]],10),0,0,0,0,0,Math.PI/2),-R+.043,cy-.054,.0585,0,.2,0));
  // stem: long cuts below, diamonds at the knot
  g.push(at(new THREE.CylinderGeometry(.0062,.0085,.102,8),0,.147,0),cutTurn([[.0085,.096],[.0125,.0915],[.0138,.0865],[.0125,.0815],[.0085,.077]],10),at(new THREE.CylinderGeometry(.0085,.0115,.018,8),0,.068,0),cutTurn([[.0062,.198],[.0098,.2015],[.0128,.206],[.0001,.2062]],10),cutTurn([[.0245,.0505],[.0215,.0545],[.0155,.058],[.0112,.06],[.0001,.06]],14));
  g.push(at(cut(.112,.016,.09,.012,.0045),0,0,0),at(cut(.096,.0345,.074,.01,.005),0,.0166,0));
  const gem=(w,h,d)=>{const c=[0,0,d],q=[[-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0]],p=[];for(let i=0;i<4;i++)p.push(...q[i],...q[(i+1)%4],...c);const e=new THREE.BufferGeometry();e.setAttribute("position",new THREE.Float32BufferAttribute(p,3));e.setAttribute("uv",new THREE.Float32BufferAttribute(new Array(24).fill(0),2));e.computeVertexNormals();return e};
  for(const k of[1,3]){const side=k!==2,n=side?6:9,W=side?.05:.072,D=side?.048:.037;for(let i=0;i<n;i++)for(const y of[.0252,.0338,.0424])g.push(at(at(gem(W/n,.0086,.0026),(i-(n-1)/2)*W/n,y,D),0,0,0,0,k*Math.PI/2,0))}
  // a row of small cuts along the front of the foot
  for(let i=0;i<14;i++)g.push(at(gem(.0062,.0062,.0018),(i-6.5)*.0062,.008,.045));
  const G=join(g);return{glassBack:G,glass:G}}
export function plunger(label){const b=carved(.1,.085),g=[],trim=[...b.metal];
  g.push(lathe([[.0385,.0505],[.042,.0508],[.0432,.0525],[.0432,.0555],[.041,.0578],[.0385,.0592],[.0392,.064],[.0418,.071],[.0424,.079],[.0405,.0875],[.036,.0945],[.029,.0995],[.022,.1025],[.0165,.1055],[.0145,.1095],[.0145,.119],[.0135,.121],[.0085,.1222],[.0001,.1225]],40));
  for(const[r,y]of[[.0424,.0665],[.0428,.0835]])g.push(at(new THREE.TorusGeometry(r-.0006,.0012,6,32),0,y,0,Math.PI/2));
  g.push(at(new THREE.TorusGeometry(.0138,.0012,6,32),0,.1205,0,Math.PI/2));
  g.push(flute([[.0072,.12],[.0068,.16],[.0066,.2],[.0068,.235],[.0072,.262]],10,.16));
  for(const y of[.128,.1335,.252,.2575])g.push(at(new THREE.TorusGeometry(.0074,.0014,6,32),0,y,0,Math.PI/2));
  g.push(lathe([[.0001,.258],[.0085,.259],[.0105,.2615],[.0085,.2645],[.0068,.2665],[.0088,.27],[.0112,.2755],[.0108,.2815],[.0075,.2865],[.0001,.2885]]));
  trim.push(...laurel(.1145,.0155,9,.0155,.0034));
  return{platinum:join(g),gold:join(trim),whiteGold:join([...b.base,...b.deep]),whitePlate:b.panel}}

/* ---- back to back and dynasty ---- */
// one half of a shape: everything on side s of x = 0, cut clean
function half(g,s){const n=g.index?g.toNonIndexed():g,P=n.attributes.position,N=n.attributes.normal,U=n.attributes.uv,p=[],m=[],u=[];
  for(let i=0;i<P.count;i+=3){const v=[0,1,2].map(k=>{const j=i+k;return[P.getX(j),P.getY(j),P.getZ(j),N.getX(j),N.getY(j),N.getZ(j),U?U.getX(j):0,U?U.getY(j):0]}),o=[];
    for(let k=0;k<3;k++){const a=v[k],b=v[(k+1)%3],da=a[0]*s,db=b[0]*s;if(da>=0)o.push(a);if(da>=0!==db>=0){const t=da/(da-db);o.push(a.map((q,z)=>q+(b[z]-q)*t))}}
    for(let k=2;k<o.length;k++)for(const q of[o[0],o[k-1],o[k]]){p.push(q[0],q[1],q[2]);m.push(q[3],q[4],q[5]);u.push(q[6],q[7])}}
  const g2=new THREE.BufferGeometry();g2.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g2.setAttribute("normal",new THREE.Float32BufferAttribute(m,3));g2.setAttribute("uv",new THREE.Float32BufferAttribute(u,2));return g2}
const ring=(r,t,y,n=40)=>at(new THREE.TorusGeometry(r,t,8,n),0,y,0,Math.PI/2);
const beads=(r,y,n,s)=>{const o=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;o.push(at(new THREE.SphereGeometry(s,7,5),r*Math.sin(a),y,r*Math.cos(a)))}return o};
const round=(n,f,o=0)=>{const l=[];for(let i=0;i<n;i++){const a=(i+o)/n*Math.PI*2;for(const g of f(i))l.push(at(g,0,0,0,0,a,0))}return l};
// a rope twisted out of three strands, along a curve
function rope(c,r,n,tw){const o=[],fr=c.computeFrenetFrames(n,false);for(let k=0;k<3;k++){const q=[];for(let i=0;i<=n;i++){const t=i/n,a=k/3*Math.PI*2+t*tw,e=c.getPointAt(t);q.push(e.addScaledVector(fr.normals[i],Math.cos(a)*r*.56).addScaledVector(fr.binormals[i],Math.sin(a)*r*.56))}o.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),n*2,r*.62,8))}return o}
// a football of any size with its laces and stitches in proportion
const ballOf=len=>at(detailedBall(.155,.043),0,0,0,0,0,0,len/.155);
// leaves that lie against the nose of a standing ball and just curl away at the tip
const calyx=(len,R,n,L,wd,o,off=0)=>{const l=[];for(let i=0;i<n;i++){const a0=(i+off)/n*Math.PI*2;l.push(surf((u,v)=>{const e=u*Math.PI*2,h=v*L,rr=prof(1-2*Math.max(.0006,h)/len,R)+o+.0046*Math.pow(v,4),w=wd*Math.pow(Math.sin(Math.PI*Math.min(1,v*.93+.05)),.85),x=Math.cos(e)*w,th=Math.sin(e)*.0007*(1-v*.6)+.0017*Math.exp(-Math.pow(x/(wd*.13),2))*(Math.sin(e)>0?1:0)*(1-v),a=a0+x/Math.max(rr,.006),q=rr+th-Math.abs(x)*.1;return[q*Math.sin(a),h,q*Math.cos(a)]},14,14))}return l};
export function backtoback(){const b=carved(.112,.078),S=[],G=[],both=l=>{const j=join(l);S.push(half(j,-1));G.push(half(j,1))};
  both(b.metal);
  // the foot the two strands grow out of
  both([flute([[.034,.05],[.034,.0535],[.0285,.0565],[.0215,.0615],[.0195,.066]],18,.16),ring(.0335,.0022,.0525),...beads(.0275,.0592,30,.0013),ring(.0198,.0016,.0665),lathe([[.0001,.0668],[.0195,.0668],[.0001,.0672]])]);
  // two ropes wind round each other, then part, one to each ball
  for(const s of[-1,1]){const L=s<0?S:G,pts=[],n=30;for(let i=0;i<=n;i++){const t=i/n,y=.064+t*.086,w=t*t*(3-2*t),a=(1-Math.min(1,t/.86))*Math.PI*2.5,o=Math.max(0,(t-.8)/.2),r=.0112-.0036*Math.sin(Math.PI*Math.min(1,t/.86))+.017*o*o;pts.push(V(s*r*Math.cos(a),y,s*r*Math.sin(a)))}
    L.push(...rope(new THREE.CatmullRomCurve3(pts),.0072,70,Math.PI*13));
    // the ball stands on its nose in a cup of leaves, laces out, its back to the other one
    const X=s*.0355,tl=-s*.07,ball=at(detailedBall(.134,.0365),0,0,0,0,0,-s*Math.PI/2),grp=[ball,at(new THREE.SphereGeometry(.0072,16,10),0,-.0675,0)];
    for(const q of[...calyx(.134,.0365,8,.04,.0082,.0007),...calyx(.134,.0365,8,.027,.0068,.0019,.5)])grp.push(at(q,0,-.067,0));
    L.push(...grp.map(g=>at(at(g,0,.067,0),X-s*.004,.1505,0,0,0,tl)))}
  both(laurel(.1325,.0148,9,.0135,.0031));
  const o={pgold:join([...S,...G]),pgoldBase:join(b.base),pgoldDeep:join(b.deep),pgoldPanel:b.panel};for(const k in o)at(o[k],0,0,0,0,0,0,1.28);return o}
// a small goalpost, where a king's crown has its cross
const goalpost=y=>{const W=.0074,b=y+.0088,h=.0142,o=[lathe([[.0001,y],[.0034,y],[.0036,y+.0008],[.0024,y+.0018],[.00175,y+.003],[.00165,y+.0088],[.0001,y+.0088]],16),at(new THREE.TorusGeometry(.0021,.0006,6,16),0,y+.0034,0,Math.PI/2),at(cap(.00135,W*2),0,b,0,0,0,Math.PI/2),at(new THREE.SphereGeometry(.0021,12,8),0,b,0)];
  for(const s of[-1,1])o.push(at(new THREE.CylinderGeometry(.00095,.00125,h,12),s*W,b+h/2,0),at(new THREE.SphereGeometry(.0019,12,8),s*W,b,0),at(new THREE.SphereGeometry(.00155,12,8),s*W,b+h+.0006,0));return o};
export function dynasty(){const b=carved(.112,.1),g=[...b.metal],p=[],c=[];
  // three steps, one for each title
  [[.05,.05],[.0452,.0556],[.0404,.0612]].forEach(([r,y])=>{p.push(lathe([[r+.001,y],[r+.0014,y+.0012],[r+.001,y+.0024],[r-.0002,y+.003],[r-.0002,y+.0044],[r-.001,y+.0056],[.0001,y+.0056]],56));g.push(...beads(r+.0004,y+.0036,Math.round(r*1000),.00125))});
  const y0=.0668,H=.082,R=.033,N=6;
  // fluted columns with rings at the foot and leafy capitals
  const post9=[];post9.push(...round(N,()=>[at(flute([[.0047,y0+.004],[.0046,y0+.01],[.0044,y0+H*.5],[.0039,y0+H-.012]],12,.2),0,0,R),at(new THREE.TorusGeometry(.0049,.0011,6,18),0,y0+.0038,R,Math.PI/2)],.5));
  g.push(...round(N,()=>{const o=[at(box(.0126,.0026,.0126,.0006,1),0,y0+.0013,R),at(new THREE.TorusGeometry(.0043,.0009,6,18),0,y0+H-.0122,R,Math.PI/2),at(box(.0128,.0024,.0128,.0006,1),0,y0+H-.0012,R)];
    for(const[k,L,w,t,y]of[[8,.009,.0026,.2,.0118],[8,.0066,.0023,.42,.0088]])for(let i=0;i<k;i++){const l=leaf(L,w);at(l,0,0,0,t,0,0);at(l,0,0,.0032);at(l,0,y0+H-y,0,0,(i+(k===8&&t>.5?.5:0))/k*Math.PI*2,0);o.push(at(l,0,0,R))}return o},.5));
  // the football inside, on its own little pedestal
  g.push(at(at(ballOf(.064),0,0,0,Math.PI/2,0,0),0,y0+.0435,0,0,0,Math.PI/2),...laurel(y0+.0128,.0072,7,.0095,.0022));p.push(flute([[.0125,y0],[.0125,y0+.002],[.0085,y0+.0045],[.0068,y0+.0085],[.0082,y0+.0125]],12,.16),lathe([[.0082,y0+.0125],[.0001,y0+.013]]));
  // the ring the columns carry: beads, small square teeth, a cornice
  const y1=y0+H;p.push(lathe([[.0265,y1],[.0385,y1],[.0385,y1+.0042],[.0395,y1+.005],[.0395,y1+.0085],[.0425,y1+.0105],[.0432,y1+.0122],[.0425,y1+.0136],[.0345,y1+.0142],[.0265,y1+.0142],[.0265,y1]],64));
  g.push(...beads(.0388,y1+.0021,56,.0013),...round(44,()=>[at(box(.0028,.0026,.0022,.0004,1),0,y1+.0072,.0402)]),ring(.0428,.0009,y1+.0121,64));
  // the crown: a jewelled band, eight points, four arches of beads and a football on top
  const y2=y1+.0142;g.push(lathe([[.0325,y2],[.0365,y2],[.0372,y2+.0012],[.0362,y2+.0024],[.0362,y2+.0098],[.0374,y2+.011],[.0366,y2+.0122],[.0335,y2+.0122],[.0325,y2+.0112],[.0325,y2]],64),...beads(.037,y2+.0012,60,.0011),...beads(.0372,y2+.011,60,.0011));
  const gem=R=>{const p=[],P=(a,r,z)=>[R*r*Math.sin(a),R*r*Math.cos(a),R*z],t=(...v)=>v.forEach(q=>p.push(...q)),A=Math.PI/4;for(let i=0;i<8;i++){const a=i*A,m=a+A/2,n=a+A,T=.55,M=.8,h=.5,g=.12,k=.3;
      t(P(0,0,h),P(n,T,h),P(a,T,h));t(P(a,T,h),P(n,T,h),P(m,M,k));t(P(a,T,h),P(m,M,k),P(a,1,g));t(P(n,T,h),P(n,1,g),P(m,M,k));t(P(m,M,k),P(m,1,g),P(a,1,g));t(P(m,M,k),P(n,1,g),P(m,1,g));t(P(a,1,g),P(m,1,g),P(a,.9,0));t(P(m,1,g),P(n,1,g),P(n,.9,0));t(P(a,.9,0),P(m,1,g),P(n,.9,0))}
    const e=new THREE.BufferGeometry();e.setAttribute("position",new THREE.Float32BufferAttribute(p,3));e.setAttribute("uv",new THREE.Float32BufferAttribute(p.flatMap((v,i)=>i%3===2?[]:[v/R]),2));e.computeVertexNormals();const n=e.attributes.normal;for(let i=0;i<n.count;i++)if(n.getZ(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));return e};
  const N9=24,sz=i=>i%2?.0027:.0041;c.push(...round(N9,i=>[at(gem(sz(i)),0,y2+.0061,.0364)]));
  g.push(...round(N9,i=>{const R=sz(i),o=[at(new THREE.TorusGeometry(R*1.02,.0004,5,18),0,y2+.0061,.0365)];for(let k=0;k<4;k++){const a=Math.PI/4+k*Math.PI/2;o.push(at(new THREE.SphereGeometry(R*.17,6,5),R*.95*Math.cos(a),y2+.0061+R*.95*Math.sin(a),.0364+R*.24))}return o}));
  const fl=(L,W)=>{const o=[];const m=leaf(L,W);o.push(m);for(const s of[-1,1]){o.push(tube([V(0,L*.1,.0004),V(s*W*1.25,L*.34,.0008),V(s*W*1.9,L*.58,.0012),V(s*W*2.15,L*.44,.0016),V(s*W*1.75,L*.36,.0016)],.00085,14,6),at(new THREE.SphereGeometry(.0012,8,6),s*W*1.7,L*.37,.0016))}o.push(at(box(W*3,.0014,.0018,.0004,1),0,L*.14,.0006));return o};
  g.push(...round(12,i=>i%2?[at(tube([V(0,0,0),V(0,.004,.0007),V(0,.0078,.0018)],.0009,6,6),0,y2+.012,.0355),at(new THREE.SphereGeometry(.0024,12,8),0,y2+.0218,.0374)]:fl(.0225,.0042).map(q=>at(q,0,y2+.0118,.0352))));
  g.push(...round(6,()=>{const q=[V(0,y2+.012,.0338),V(0,y2+.024,.0352),V(0,y2+.0355,.0285),V(0,y2+.0385,.016),V(0,y2+.034,.004)],k=new THREE.CatmullRomCurve3(q),o=[new THREE.TubeGeometry(k,26,.0013,7)];for(let i=1;i<15;i++){const e=k.getPointAt(i/15),n=k.getTangentAt(i/15);o.push(at(new THREE.SphereGeometry(.0014,8,6),0,e.y+Math.abs(n.z)*.0016,e.z+Math.abs(n.y)*.0016))}return o},.0));
  p.push(lathe([[.0001,y2+.0315],[.0052,y2+.0322],[.0066,y2+.035],[.0052,y2+.0378],[.0001,y2+.0388]],24));g.push(ring(.0066,.0008,y2+.035,28),...laurel(y2+.0405,.0036,6,.0068,.0016),...goalpost(y2+.0384));
  // velvet-dark inside of the crown is left open, so the light comes through the arches
  const C=join(c);
  const o={pgold:join(g),brightGold:join(p),columnGold:join(post9),pgoldBase:join(b.base),pgoldDeep:join(b.deep),dynPanel:b.panel,diamond:C};for(const k in o)at(o[k],0,0,0,0,0,0,1.84);return o}

/* cut diamond: the star of light and dark wedges seen through the top of a round brilliant. each wedge flashes on its own as the stone turns, now and then in color */
export const diamondMaterial=()=>new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:`varying vec3 vP,vC,vN; varying vec2 vU; void main(){ mat4 m=modelMatrix;
#ifdef USE_INSTANCING
 m=modelMatrix*instanceMatrix;
#endif
 vP=position; vU=uv; vN=normal; vC=(inverse(m)*vec4(cameraPosition,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*m*vec4(position,1.); }`,
fragmentShader:`varying vec3 vP,vC,vN; varying vec2 vU; float hs(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5); }
 void main(){ vec3 N=normalize(vN),V=normalize(vC-vP); if(dot(N,V)<0.) N=-N; vec3 q=refract(-V,N,1./2.42),r=reflect(-V,N); float stone=floor(atan(vP.x,vP.z)*3.8197+.5);
  vec2 u=vU+q.xy*.5; float a=atan(u.y,u.x)/6.28318*16.,d=length(u),ring=d<.3?0.:d<.62?1.:2.; float w=floor(a+ring*.5+.013); vec3 id=vec3(w,ring,stone);
  float f=hs(id),turn=dot(q,vec3(9.,7.,8.))+f*6.28318,fl=.5+.5*sin(turn); float b=mix(.16,1.,smoothstep(.25,.7,fl)); b+=1.5*pow(fl,14.);
  float edge=min(abs(fract(a+ring*.5+.013)-.5)*2.,1.); b*=.86+.14*smoothstep(1.,.86,edge);
  vec3 fire=.5+.5*cos(6.28318*(hs(id+7.)+dot(r,vec3(.6,.9,.4)))+vec3(0.,2.1,4.2)); vec3 col=mix(vec3(.86,.93,1.),vec3(1.),fl)*b; col=mix(col,fire*1.25,.42*step(.66,hs(id+3.))*smoothstep(.35,.9,fl));
  col+=vec3(1.1)*pow(max(dot(r,normalize(vec3(-.35,.55,.76))),0.),40.); col+=.10; gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
