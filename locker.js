// Jones Bowl locker room. A curved room with one locker per active player; every locker is a trophy case.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import * as CUP3 from "./trophy3d.js";
import { backtoback, dynasty, diamondMaterial, football as ball9, pylon, headset, plunger, bigBall, plaque, crystalMaterial } from "./trophies.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const BOLD = matchMedia("(min-width: 961px) and (hover: hover) and (pointer: fine)").matches; let GTAO = null;
const NAVY = "#0c2350", DEEP = "#071634", ORANGE = "#e8590c";
const FONT = '"Saira Extra Condensed","Arial Narrow",sans-serif';
const R = 8, STEP = 13.6 * Math.PI / 180, W = 2 * R * Math.tan(STEP / 2);   // room radius, angle and width of one locker (metres)
const CASE = { x: -.17, w: 1.26, back: -.5, tiers: [.72, 1.02, 1.475, 1.8], top: 2.3 };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
// drawings are only needed until the graphics chip has its copy; an iPhone restarts the page when it holds on to too much
const ALL8 = new Set(), USE8 = new Map();
const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; ALL8.add(c); return c; };
const once8 = t => { const c = t.image; USE8.set(c, (USE8.get(c) || 0) + 1); t.onUpdate = () => { t.onUpdate = null; const n = USE8.get(c) - 1; USE8.set(c, n); if (n < 1 && ALL8.has(c)) { c.width = c.height = 0; ALL8.delete(c); } }; return t; };
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

/* ---------- surfaces ---------- */
function texOf(c, rx = 1, ry = 1, color = true) { const t = once8(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; }
function brushed(w, h, base, amt) {                 // fine horizontal brush marks for the metal
  const c = cv(w, h), x = c.getContext("2d"); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) { const v = rnd() > .5 ? 255 : 0; x.fillStyle = `rgba(${v},${v},${v},${rnd() * amt})`; x.fillRect(rnd() * w - 60, rnd() * h, 60 + rnd() * w * .7, .6 + rnd()); } return c;
}
function carpet() {
  const n = 1024, a = cv(n, n), b = cv(n, n), x = a.getContext("2d"), y = b.getContext("2d"), G = 8;
  x.fillStyle = "#15171b"; x.fillRect(0, 0, n, n); y.fillStyle = "#202020"; y.fillRect(0, 0, n, n);
  for (let j = 0; j < n / G; j++) for (let i = 0; i < n / G; i++) for (let q = 0; q < 2; q++) {
    const px = (i + rnd()) * G, py = (j + rnd()) * G, r = 3.2 + rnd() * 2.6, v = 24 + rnd() * 26 + (rnd() > .93 ? 34 : 0) | 0;
    x.fillStyle = `rgb(${v},${v + 1},${v + 4})`; x.beginPath(); x.ellipse(px, py, r, r * .7, rnd() * 3, 0, 7); x.fill();
    const h = 90 + rnd() * 150 | 0, g = y.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgb(${h},${h},${h})`); g.addColorStop(1, `rgba(30,30,30,0)`); y.fillStyle = g; y.fillRect(px - r, py - r, r * 2, r * 2);
  } return [a, b];
}
function marble(n, vk = 1) {                                // black stone with pale veins
  const c = cv(n, n), x = c.getContext("2d"); x.fillStyle = "#0a0c11"; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 90; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1), r = 60 + rnd() * 240; x.save(); x.translate(rnd() * n, rnd() * n); x.scale(r, r * .5); g.addColorStop(0, "rgba(60,72,98,.16)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); }
  for (let i = 0; i < 34; i++) { let px = rnd() * n, py = rnd() * n, a = rnd() * 6.28; const big = rnd() > .72; x.strokeStyle = `rgba(214,220,232,${(big ? .34 : .12 + rnd() * .1) * vk})`; for (let k = 0; k < 70; k++) { x.lineWidth = (big ? 1.6 : .8) * (.4 + rnd()); x.beginPath(); x.moveTo(px, py); a += (rnd() - .5) * .75; px += Math.cos(a) * 15; py += Math.sin(a) * 15; x.lineTo(px, py); x.stroke(); } } return c;
}
function quilt() {                                  // diamond-stitched leather: [colour, height]
  const n = 512, a = cv(n, n), b = cv(n, n), x = a.getContext("2d"), y = b.getContext("2d"), im = y.createImageData(n, n); x.fillStyle = "#15181e"; x.fillRect(0, 0, n, n);
  const ci = x.getImageData(0, 0, n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i + j) / n % 1, v = ((i - j) / n % 1 + 1) % 1, d = Math.min(u, 1 - u, v, 1 - v), q = Math.min(1, d * 3.2), hgt = Math.sqrt(1 - (1 - q) ** 2) * 225 + rnd() * 9 , k = (j * n + i) * 4, s = .42 + .58 * Math.min(1, d * 7); im.data[k] = im.data[k + 1] = im.data[k + 2] = hgt; im.data[k + 3] = 255; for (let m = 0; m < 3; m++) ci.data[k + m] *= s; }
  y.putImageData(im, 0, 0); x.putImageData(ci, 0, 0); x.strokeStyle = "rgba(0,0,0,.55)"; x.lineWidth = 7; [[0, 0, n, n], [0, n, n, 0]].forEach(l => { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.stroke(); }); x.lineCap = "round"; x.strokeStyle = "#dfe6ef"; x.lineWidth = 5.5; x.setLineDash([16, 14]); [[0, 0, n, n], [0, n, n, 0]].forEach(l => { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.stroke(); }); return [a, b];
}
function ball(x, cx, cy, w, color, line) {          // flat football drawing used on the floor, ceiling and doors
  x.save(); x.translate(cx, cy); x.fillStyle = color; x.beginPath(); x.moveTo(-w, 0); x.quadraticCurveTo(0, -w * 1.12, w, 0); x.quadraticCurveTo(0, w * 1.12, -w, 0); x.fill();
  x.strokeStyle = line; x.lineCap = "round"; x.lineWidth = w * .06; x.beginPath(); x.moveTo(-w * .42, 0); x.lineTo(w * .42, 0); for (let i = -3; i <= 3; i++) { x.moveTo(i * w * .12, -w * .11); x.lineTo(i * w * .12, w * .11); } x.stroke();
  x.lineWidth = w * .07; x.beginPath(); [-1, 1].forEach(s => { x.moveTo(s * w * .66, -w * .3); x.quadraticCurveTo(s * w * .56, 0, s * w * .66, w * .3); }); x.stroke(); x.restore();
}
function arcText(x, text, r, mid, size, flip) {
  x.font = `800 ${size}px ${FONT}`; x.textAlign = "center"; x.textBaseline = "middle"; const ws = [...text].map(c => x.measureText(c).width + size * .06), tot = ws.reduce((a, b) => a + b); let a = mid - (flip ? -1 : 1) * tot / r / 2;
  [...text].forEach((c, i) => { const d = ws[i] / r / 2 * (flip ? -1 : 1); a += d; x.save(); x.rotate(a); x.translate(0, -r); if (flip) x.rotate(Math.PI); x.fillText(c, 0, 0); x.restore(); a += d; });
}
function emblem(x, s, ink, bg) {                    // round JONES BOWL mark, centred on 0,0
  x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = s * .035; x.beginPath(); x.arc(0, 0, s * .95, 0, 7); x.stroke(); x.lineWidth = s * .018; x.beginPath(); x.arc(0, 0, s * .6, 0, 7); x.stroke();
  arcText(x, "JONES BOWL", s * .775, 0, s * .29); arcText(x, "EST. 2009", s * .775, Math.PI, s * .22, true); ball(x, 0, 0, s * .5, ink, bg);
}

/* ---------- trophies.  Each returns { material name: geometry }, standing on y = 0 and facing +z ---------- */
const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))); return g; };
const join = list => mergeGeometries(list.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k); return n; }));
const lathe = (p, n = 48) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n);
const cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n);
const football = (len, r) => { const p = []; for (let i = 0; i <= 40; i++) { const t = i / 20 - 1; p.push([Math.max(.0001, r * Math.pow(1 - t * t, .78)), t * len / 2]); } return at(lathe(p, 56), 0, 0, 0, 0, 0, -Math.PI / 2); };
const laces = (r, s) => { const l = [at(new THREE.BoxGeometry(s * .5, s * .02, s * .035), 0, r * .99, 0)]; for (let i = -3; i <= 3; i++) l.push(at(new THREE.BoxGeometry(s * .022, s * .022, s * .15), i * s * .075, r * .985, 0)); return join(l); };
const TROPHIES = {
  champion() { const g = new THREE.BufferGeometry(), H = .456, n = CUP3.n, v = new Float32Array(n * 3), w = new Float32Array(n * 3), c = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { v[i] = CUP3.pos[i] / 32767 * .65 * H + (i % 3 === 1 ? H / 2 : 0); w[i] = CUP3.nor[i] / 127; c[i] = CUP3.shade[i / 3 | 0] / 255; } 
    // the model's bottom plate has an eight-sided opening in the middle: close it with the plate's own corners
    const rim = []; for (let i = 0; i < n; i++) { const x = Math.abs(v[i * 3]), z = Math.abs(v[i * 3 + 2]); if (v[i * 3 + 1] < .0005 && w[i * 3 + 1] < -.9 && x < .032 && z < .032 && x + z > .04) rim.push(i); }
    const turn = i => Math.atan2(v[i * 3 + 2], v[i * 3]), ring = [...new Map(rim.map(i => [turn(i).toFixed(2), i])).values()].sort((p, q) => turn(p) - turn(q)), cap = []; for (let k = 2; k < ring.length; k++) cap.push(ring[0], ring[k - 1], ring[k]);
    const ix = new Uint32Array(CUP3.idx.length + cap.length); ix.set(CUP3.idx); ix.set(cap, CUP3.idx.length);
    g.setAttribute("position", new THREE.BufferAttribute(v, 3)); g.setAttribute("normal", new THREE.BufferAttribute(w, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return { silver: g }; },
  runner: () => ball9("silver"), third: () => ball9("bronze"), scoring: pylon, record: headset, last: plunger, b2b: backtoback, dynasty,
  game() { const [b, l] = bigBall(); return { oldBronze: b, oldLace: l, black: join([at(new RoundedBoxGeometry(.17, .045, .1, 2, .004), 0, -.128, 0), at(cyl(.02, .03, .045), 0, -.09, 0)]), oldPlaque: plaque(.15, .031, .0503, -.1275) }; }
};
{ const g = TROPHIES.game; TROPHIES.game = () => { const o = g(); for (const k in o) { if (k === "oldBronze" || k === "oldLace") at(o[k], 0, 0, 0, .62, 0, 0); at(o[k], 0, .15, 0); } return o; }; }
const PLATE = { champion: [.1093, .0508, .0636, .0996], runner: [.062, .0215, .026, .0387], third: [.062, .0215, .026, .0387], scoring: [.056, .0215, .026, .0362], record: [.066, .0245, .0338, .0377], last: [.0635, .0205, .026, .0437], b2b: [.1062, .0288, .0333, .0515], dynasty: [.1340, .0379, .0480, .0943], game: [.142, .026, .0225, .0516] };   // width, height, y, z of the engraved plate
const YEAR = 'bold %px "Times New Roman", Times, "Liberation Serif", serif', yearFont = px => YEAR.replace('%', px);      // years only
const INK = { runner: ["#59626e", "#171b21", "#ffffff"], third: ["#5b2c10", "#260e03", "#ffcf9c"], last: ["#55565a", "#17181b", "#ffffff"], scoring: ["#6e430a", "#1d0d00", "#ffe08a"], record: ["#e9f2ff", "#17345f", "#ffffff"], game: ["#43200b", "#1c0a02", "#f0b77e"], b2b: ["#6e430a", "#1d0d00", "#ffe08a"], dynasty: ["#6e430a", "#1d0d00", "#ffe08a"] };   // cut, shaded edge, lit edge
const SIZE = { champion: .39, runner: .245, third: .245, scoring: .25, record: .215, last: .289, b2b: .371, dynasty: .416, game: .24 }, WIDE = { runner: .15, third: .15, scoring: .108, record: .152, last: .11, b2b: .2, dynasty: .25 }, CUP9 = .9;      // championship cups stand at 90% of their old size, same shape

/* ---------- liquid glass: the trophy label is a lens that blurs, bends and tints the room behind it ---------- */
const GLASS = {
  uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1, 1) }, box: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 1, 1)) }, rad: { value: [0, 0, 0, 0] }, px: { value: 1 }, amts: { value: [0, 0, 0, 0] }, solid: { value: 0 }, fade: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `
uniform sampler2D tDiffuse; uniform vec2 res; uniform vec4 box[4]; uniform float rad[4],amts[4],px,solid,fade; varying vec2 vUv;
float sd(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec3 foot(vec3 c,float y){ if(fade<=0.) return c; float k=clamp(y/fade,0.,1.); return mix(vec3(.039,.047,.059),c,smoothstep(.12,1.,k)); }   // the room melts into the page at the bottom
vec3 tap(vec2 p){ return foot(texture2D(tDiffuse,clamp(p/res,0.,1.)).rgb,p.y); }
vec3 soft(vec2 p,float r){ vec3 c=vec3(0.); float n=0.; for(int i=0;i<36;i++){ float f=(float(i)+.5)/36., a=float(i)*2.39996, w=exp(-2.*f); c+=tap(p+vec2(cos(a),sin(a))*sqrt(f)*r)*w; n+=w; } return c/n; }
void main(){
  vec2 p=vUv*res, q=vec2(0.), b=vec2(1.); vec3 base=foot(texture2D(tDiffuse,vUv).rgb,p.y); float amt=0., near=1e6, r=1.;
  for(int i=0;i<4;i++){ if(amts[i]<=0.) continue; vec2 bi=box[i].zw*(.94+.06*amts[i]), qi=p-box[i].xy; float ri=min(rad[i]*px,min(bi.x,bi.y)), di=sd(qi,bi,ri); if(di<near){ near=di; q=qi; b=bi; r=ri; amt=amts[i]; } }
  float d=near;
  if(d>34.*px||amt<=0.){ gl_FragColor=vec4(base,1.); return; }
  float sh=1.-smoothstep(-6.*px,30.*px,sd(q+vec2(0.,9.*px),b,r)); vec3 outside=base*(1.-.42*sh*amt);           // soft shadow under the glass
  if(d>1.){ gl_FragColor=vec4(outside,1.); return; }
  vec2 e=vec2(1.,0.), n=normalize(vec2(sd(q+e.xy,b,r)-sd(q-e.xy,b,r),sd(q+e.yx,b,r)-sd(q-e.yx,b,r))+1e-5);
  float t=clamp(1.+d/(27.*px),0.,1.), curve=1.-sqrt(max(0.,1.-t*t));                                           // rounded rim
  float bend=curve*58.*px, blur=mix(6.5,1.6,smoothstep(.1,.8,t))*px;
  vec3 c; if(t>.02){ c.r=soft(p-n*bend*.90,blur).r; c.g=soft(p-n*bend,blur).g; c.b=soft(p-n*bend*1.12,blur).b; } else c=soft(p,blur);   // edges bend light and split it slightly
  c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.35);
  vec3 dim=c*.8/(1.+c*.98); dim=mix(dim,vec3(.07,.08,.1),solid);
  c=mix(dim,c*.9+.05,curve*.85)+.028;
  float l=dot(n,normalize(vec2(-.55,.83))), rim=smoothstep(-2.6*px,-.7*px,d);
  c+=rim*(.13+.72*pow(max(l,0.),2.)+.42*pow(max(-l,0.),2.5));                                                  // bright edge, strongest where the light hits
  c+=pow(t,3.)*.10*(.4+max(l,0.))+.035*smoothstep(-b.y,b.y,q.y);
  gl_FragColor=vec4(mix(outside,c,(1.-smoothstep(-1.,1.,d))*amt),1.);
}` };

/* ---------- the room ---------- */
export async function start({ stage, players, intro, onReady, onOpen, onPoint, onName, panes = () => [], foot = () => 0, head = () => 0 }) {
  await Promise.all([600, 700, 800].map(w => document.fonts.load(`${w} 20px ${FONT}`))).catch(() => {});
  const late = new Promise(r => setTimeout(r, 5000)), pics = await Promise.all(players.map(p => p.pic ? Promise.race([late, fetch(p.pic).then(r => r.ok ? r.blob() : null).then(b => b && createImageBitmap(b)).catch(() => null)]) : null));
  if (BOLD) try { const [a, b] = await Promise.all([import("three/addons/lights/RectAreaLightUniformsLib.js"), import("three/addons/postprocessing/GTAOPass.js")]); a.RectAreaLightUniformsLib.init(); GTAO = b.GTAOPass; } catch { GTAO = null; }
  const B = !!GTAO; let q8 = 0; try { if (B) q8 = +sessionStorage.getItem("jb-gfx") || 0; } catch {}
  const gl = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" }); stage.appendChild(gl.domElement);
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#07080b"); const cam = new THREE.PerspectiveCamera(60, 1, .05, 60);
  const pm = new THREE.PMREMGenerator(gl); const env0 = pm.fromScene(new RoomEnvironment(), .04); scene.environment = env0.texture; scene.environmentIntensity = .55;
  const N = players.length, ang = i => (i - (N - 1) / 2) * STEP;
  const seat = i => new THREE.Matrix4().makeRotationY(-ang(i)).setPosition(Math.sin(ang(i)) * R, 0, -Math.cos(ang(i)) * R);
  const seats = players.map((_, i) => seat(i)), BIG9 = { b2b: .255, dynasty: .28 };
  // the back to back trophy is shorter than the dynasty: where it stands alone, the shelf above comes down closer to it
  const LOW9 = [.72, 1.02, 1.435, 1.8], DYN9 = [.72, 1.01, 1.335, 1.8], tiersOf = players.map(p => { const has = t => p.shelves.some(l => l.some(o => o.type === t)); return has("dynasty") ? DYN9 : has("b2b") ? LOW9 : CASE.tiers; });
  const std = o => new THREE.MeshStandardMaterial(o);

  const steelTex = texOf(brushed(1024, 1024, "#9aa1aa", .05)), darkTex = texOf(brushed(1024, 1024, "#343941", .045)), Q = quilt();
  const grain = cv(256, 256); { const x = grain.getContext("2d"); x.fillStyle = "#808080"; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { const v = rnd() * 255 | 0; x.fillStyle = `rgba(${v},${v},${v},.25)`; x.beginPath(); x.arc(rnd() * 256, rnd() * 256, .8 + rnd() * 1.6, 0, 7); x.fill(); } }
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const x = grain.getContext("2d"), px = (i + .5 * (j % 2) + .25 + rnd() * .3) * 8, py = (j + .5 + rnd() * .3) * 8, g = x.createRadialGradient(px, py, 0, px, py, 4.2); if (!i && !j) { x.fillStyle = "#303030"; x.fillRect(0, 0, 256, 256); } g.addColorStop(0, "#fff"); g.addColorStop(.6, "#a0a0a0"); g.addColorStop(1, "rgba(48,48,48,0)"); x.fillStyle = g; x.fillRect(px - 5, py - 5, 10, 10); }
  const pebble = texOf(grain, 7, 5, false);
  const hc = cv(1024, 512); { const x = hc.getContext("2d"); x.fillStyle = "#74351a"; x.fillRect(0, 0, 1024, 512); for (let i = 0; i < 700; i++) { const px = rnd() * 1024, py = rnd() * 512, r = 10 + rnd() * 50, g = x.createRadialGradient(px, py, 0, px, py, r), d = rnd() > .5; g.addColorStop(0, d ? "rgba(40,14,6,.12)" : "rgba(170,88,48,.09)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
    for (let k = 0; k < 4; k++) { const sx = (k + .0) * 256; x.fillStyle = "rgba(20,7,3,.75)"; [0, 1024].forEach(o => x.fillRect(sx - 2.5 + o, 0, 5, 512)); x.fillStyle = "rgba(20,7,3,.2)"; [0, 1024].forEach(o => x.fillRect(sx - 12 + o, 0, 24, 512)); }
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "rgba(18,6,3,.75)"); g.addColorStop(.25, "rgba(18,6,3,0)"); g.addColorStop(.75, "rgba(18,6,3,0)"); g.addColorStop(1, "rgba(18,6,3,.75)"); x.fillStyle = g; x.fillRect(0, 0, 1024, 512); }
  const hideT = texOf(hc);
  const room9 = (f, soft) => { const t = new THREE.Scene(); t.background = new THREE.Color(f, f * 1.07, f * 1.25); const pane = (w, h, x, y, z, k, tint = [1, 1.01, 1.04]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...tint.map(v => v * k)), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); t.add(m); };
    pane(1.3, 7, -4.6, .6, 2.2, 7); pane(.7, 7, 4.8, .4, 1.4, 5); pane(6, 1.6, 0, 5, 1.5, 6); pane(3.4, 1.2, 1.2, 2.6, 5, 2.6); pane(2.6, 2.6, -2.6, .2, 5, .75); pane(2.2, 2.6, 2.9, -.6, 4.6, .5); pane(7, 1.1, 0, -2.6, 4.4, .55); pane(12, 5, 0, -5, 0, .1); pane(9, 3, 0, 1, -6, .22); pane(.35, 5, -2, 0, 5.4, 2.4); if (soft) { pane(9, 3.6, .4, 2.2, 7.5, .62); pane(9, 2.6, .4, -.9, 7.5, .4); pane(5, 6, 7, .6, -1, .75); pane(5, 6, -7, .6, -1, .75); } return pm.fromScene(t, .012).texture; }, studio = room9(.04), studio2 = room9(.13, 1);
  // cut crystal: the light and dark facets you see through a solid block, same shape and blue as before
  const cry = cv(256, 512); { const x = cry.getContext("2d"), f = (p, c0, c1, y0 = 0, y1 = 512) => { const g = x.createLinearGradient(p[0][0], y0, p[1][0] + 40, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.fill(); };
    f([[0, 0], [256, 0], [256, 512], [0, 512]], "#6fb0f5", "#1d4f96"); f([[0, 124], [58, 170], [58, 440], [0, 512]], "#b9dcff", "#2c67b5"); f([[256, 124], [198, 170], [198, 440], [256, 512]], "#2f6fc2", "#0f3269"); f([[128, 0], [58, 170], [0, 124]], "#e4f2ff", "#6fb0f5", 0, 170); f([[128, 0], [198, 170], [256, 124]], "#4f93e0", "#22589f", 0, 170); f([[128, 0], [198, 170], [58, 170]], "#9ccbfb", "#4a8edb", 0, 170);
    f([[58, 170], [198, 170], [58, 330]], "#8cc2fa", "#2f6fc2", 170, 330); f([[198, 170], [198, 440], [58, 330]], "#2a66b6", "#123a78", 170, 440); f([[58, 330], [198, 440], [58, 440]], "#5b9fec", "#a9d3ff", 330, 440); f([[0, 512], [58, 440], [198, 440], [256, 512]], "#d5eaff", "#4f93e0", 440, 512);
    x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 2; [[[58, 170], [58, 440]], [[198, 170], [198, 440]], [[58, 170], [198, 170]], [[58, 440], [198, 440]], [[128, 0], [58, 170]], [[128, 0], [198, 170]]].forEach(l => { x.beginPath(); x.moveTo(...l[0]); x.lineTo(...l[1]); x.stroke(); }); }
  const cryT = texOf(cry); cryT.repeat.set(1 / .08, 1 / .18); cryT.offset.set(.5, .02); cryT.wrapS = cryT.wrapT = THREE.ClampToEdgeWrapping;
  const M = {
    satin: B ? new THREE.MeshPhysicalMaterial({ color: "#12151b", roughness: .42, metalness: .35, clearcoat: .7, clearcoatRoughness: .16 }) : std({ color: "#14171d", roughness: .34, metalness: .35 }), gun: std({ map: darkTex, roughness: .34, metalness: .92 }), dark: std({ color: "#08090c", roughness: .7 }), glow: new THREE.MeshBasicMaterial({ color: new THREE.Color("#dfeaff").multiplyScalar(1.55) }), blue: new THREE.MeshBasicMaterial({ color: new THREE.Color("#2f6bff").multiplyScalar(1.3) }),
    steel: std({ map: steelTex, roughness: .26, metalness: 1 }), hide: B ? new THREE.MeshPhysicalMaterial({ map: texOf(Q[0]), bumpMap: texOf(Q[1], 1, 1, false), bumpScale: 16, roughness: .5, envMapIntensity: .9, clearcoat: .35, clearcoatRoughness: .38, sheen: .25, sheenRoughness: .5, sheenColor: "#8fa3c4" }) : std({ map: texOf(Q[0]), bumpMap: texOf(Q[1], 1, 1, false), bumpScale: 7, roughness: .46, envMapIntensity: .5 }),
    shelf: new THREE.MeshStandardMaterial({ color: "#9fb4c8", roughness: .04, metalness: .1, transparent: true, opacity: .22 }), edge: new THREE.MeshBasicMaterial({ color: "#f3f8ff" }), edge9: new THREE.MeshBasicMaterial({ color: "#b9cbe0", transparent: true, opacity: .55 }),
    led: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.55, 1.58, 1.65) }), slat: std({ color: "#1a1d23", roughness: .62, metalness: .1 }), soffit: std({ color: "#1b1f27", roughness: .5, metalness: .2, side: THREE.DoubleSide }), ring: std({ color: "#a3acb8", roughness: .26, metalness: .7, side: THREE.DoubleSide }),
    silver: std({ color: "#e4e7ea", roughness: .12, metalness: 1, envMap: studio, envMapIntensity: 1.25 }), gold: std({ color: "#eaa827", roughness: .13, metalness: 1, envMap: studio, envMapIntensity: 1.05 }), bronze: std({ color: "#b8713a", roughness: .17, metalness: 1, envMap: studio, envMapIntensity: 1.1 }), black: new THREE.MeshPhysicalMaterial({ color: "#08090b", roughness: .3, clearcoat: 1, clearcoatRoughness: .04, envMap: studio, envMapIntensity: .55 }),
    // one white gold for the temple's columns and steps; a rounder shine, so flat steps are as bright as the columns
    columnGold: std({ color: "#b3b4b6", roughness: .15, metalness: 1, envMap: studio, envMapIntensity: 1.2 }), brightGold: std({ color: "#d6d5d3", roughness: .15, metalness: 1, envMap: studio, envMapIntensity: 1.4 }), diamond: diamondMaterial(), dynPanel: std({ color: "#a87812", roughness: .6, metalness: 1, envMap: studio2, envMapIntensity: 1.2 }),
    platinum: std({ color: "#e9e9ea", roughness: .11, metalness: 1, envMap: studio, envMapIntensity: 1.35 }), whiteGold: std({ color: "#eceae5", roughness: .12, metalness: 1, envMap: studio, envMapIntensity: 1.35 }), whitePlate: std({ color: "#e6e4de", roughness: .24, metalness: 1, envMap: studio, envMapIntensity: 1.25 }),
    silverBase: std({ color: "#8b929b", roughness: .36, metalness: 1, envMap: studio, envMapIntensity: 1.1 }), silverPlate: std({ color: "#8b929b", roughness: .42, metalness: 1, envMap: studio, envMapIntensity: 1.1 }), silverDeep: std({ color: "#2b3038", roughness: .5, metalness: 1, envMap: studio, envMapIntensity: .8 }), silverPanel: std({ color: "#8b929b", roughness: .4, metalness: 1, envMap: studio, envMapIntensity: 1.1 }), bronzeDeep: std({ color: "#2f1507", roughness: .5, metalness: 1, envMap: studio, envMapIntensity: .8 }), bronzePanel: std({ color: "#a8642f", roughness: .4, metalness: 1, envMap: studio, envMapIntensity: 1.1 }), pgoldSink: std({ color: "#6b4005", roughness: .2, metalness: 1, envMap: studio2, envMapIntensity: .9 }), pgoldBase: std({ color: "#eaa827", roughness: .24, metalness: 1, envMap: studio2, envMapIntensity: 1.25 }), pgoldDeep: std({ color: "#4a2a04", roughness: .5, metalness: 1, envMap: studio2, envMapIntensity: .8 }), pgoldPanel: std({ color: "#e0a12a", roughness: .38, metalness: 1, envMap: studio2, envMapIntensity: 1.2 }), 
    bronzeBase: std({ color: "#a8642f", roughness: .29, metalness: 1, envMap: studio, envMapIntensity: 1.15 }), pgold: std({ color: "#eaa827", roughness: .13, metalness: 1, envMap: studio2, envMapIntensity: 1.05 }),
    turf: std({ vertexColors: true, roughness: .34, metalness: 1, envMap: studio2, envMapIntensity: 1.25 }), gDark: new THREE.MeshBasicMaterial({ color: "#1d0d00" }), gLight: new THREE.MeshBasicMaterial({ color: "#ffdc80" }), gCut: new THREE.MeshBasicMaterial({ color: "#6e430a" }),
    glass: crystalMaterial(false), glassBack: crystalMaterial(true), oldBronze: std({ color: "#b8713a", roughness: .17, metalness: 1, envMap: studio, envMapIntensity: 1.1 }), oldLace: std({ color: "#43210f", roughness: .34, metalness: 1, envMap: studio, envMapIntensity: .95 }), oldPlaque: std({ color: "#a8642f", roughness: .4, metalness: 1, envMap: studio, envMapIntensity: 1.1 }),
    leather: new THREE.MeshPhysicalMaterial({ map: hideT, roughness: .56, bumpMap: pebble, bumpScale: 3.2, envMap: studio, envMapIntensity: .42, sheen: .3, sheenRoughness: .5, sheenColor: "#c06a3a" }), white: std({ color: "#f2f0ea", roughness: .5 })
  };
  // the same piece repeated in all lockers
  const tmp = new THREE.Matrix4();
  // lights of the selected locker: strips, the glow they throw on the wall, shelf edges, the lit words on the bench
  const LIT8 = [], WHITE8 = new THREE.Color(1, 1, 1), UP8 = { strip: 3.2, wash: .55, word: 2.3 }, lit8 = seats.map(() => 0), col8 = new THREE.Color();
  const words8 = m => { m.userData.lit8 = 1; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_INSTANCING_COLOR\ntotalEmissiveRadiance *= vColor;\n#endif'); }; return m; };
  const sign8 = m => { const u = m.userData.up8 = { value: 0 }; m.onBeforeCompile = s => { s.uniforms.up8 = u; s.fragmentShader = 'uniform float up8;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (vMapUv.x > .309) diffuseColor.rgb *= 1. + up8 * smoothstep(.3, .75, dot(sampledDiffuseColor.rgb, vec3(.333)));'); }; return m; };
  let snap8 = false;
  function lights8(dt) { let ch = false; for (let i = 0; i < N; i++) { const t = i === open && !into ? (near ? .12 : 1) : 0; if (lit8[i] === t) continue; const d = t - lit8[i]; lit8[i] = calm || snap8 || Math.abs(d) < .004 ? t : lit8[i] + d * (1 - Math.exp(-dt * (d > 0 ? 4.5 : 6))); ch = true; plates[i].material.userData.up8.value = 2.7 * lit8[i]; for (const [m, up] of LIT8) m.setColorAt(i, col8.setScalar(1 + (up - 1) * lit8[i])); } if (ch) { for (const [m] of LIT8) m.instanceColor.needsUpdate = true; dirty = Math.max(dirty, 2); } const top = Math.max(...lit8); case8.intensity = (B ? .35 : .5) * top; halo8.strength = B ? .17 - .05 * top : .2 - .08 * top; if (top) { const a = clamp(pos, 0, N - 1), i = Math.floor(a), j = Math.min(N - 1, i + 1); case8.position.set(CASE.x, 1.75, .34).applyMatrix4(seats[i]).lerp(v8.set(CASE.x, 1.75, .34).applyMatrix4(seats[j]), a - i); } }
  const halo8 = new UnrealBloomPass(new THREE.Vector2(256, 256), .2, .5, .95), v8 = new THREE.Vector3(), case8 = new THREE.PointLight('#e3ecff', 0, 2.6, 1.7); scene.add(case8);
  // computers: the open locker is lit by its own strips and one spotlight, and the ones beside it dim
  const rg = B && new THREE.Group(), RA = [], beams = []; let rv = 0, nr = 1, rp = -9, sp8 = null, foc = null;
  if (B) {
    rg.matrixAutoUpdate = false; scene.add(rg); const yy = 1.49, l0 = CASE.x - CASE.w / 2 + .02, r0 = CASE.x + CASE.w / 2 - .02;
    for (const [x, y, z, w, h, tx, ty, tz, k] of [[l0, yy, 0, .05, 1.6, CASE.x + .1, yy, -.42, 30], [r0, yy, 0, .05, 1.6, CASE.x - .1, yy, -.42, 30], [CASE.x, CASE.top - .03, 0, CASE.w, .05, CASE.x, 1.3, -.4, 26], [CASE.x, 1.7, 1.5, 1.3, .9, CASE.x, 1.4, -.4, .6]]) { const a = new THREE.RectAreaLight("#e6eeff", 0, w, h); a.position.set(x, y, z); rg.add(a); a.lookAt(tx, ty, tz); a.userData.k = k; RA.push(a); }
    sp8 = new THREE.SpotLight("#eef3ff", 0, 6, .42, .75, 1.2); sp8.position.set(CASE.x - .85, 2.75, 2.1); sp8.target.position.set(CASE.x, 1.35, -.4); sp8.castShadow = true; sp8.shadow.mapSize.set(1024, 1024); sp8.shadow.bias = -.0004; sp8.shadow.normalBias = .004; sp8.shadow.radius = 5; sp8.shadow.camera.near = .3; sp8.shadow.autoUpdate = false; rg.add(sp8, sp8.target);
  }
  // phones: the same amount of light on an open locker. the room's own lights go down while it is open and one light stays on the case
  const one8 = B ? null : new THREE.SpotLight("#eef3ff", 0, 6, .42, .75, 1.2), room8 = []; if (one8) scene.add(one8, one8.target);
  function phone8(dt) {
    const t = open >= 0 && !into ? 1 : 0; if (rv !== t) { rv = calm || snap8 || Math.abs(t - rv) < .004 ? t : rv + (t - rv) * (1 - Math.exp(-dt * (t ? 4.5 : 6))); dirty = Math.max(dirty, 2); }
    const c = near ? held && held.to ? .12 : .55 : 1; if (nr !== c) { nr = calm || Math.abs(c - nr) < .004 ? c : nr + (c - nr) * (1 - Math.exp(-dt * 5)); dirty = Math.max(dirty, 2); }
    const a = clamp(pos, 0, N - 1); if (rv && Math.abs(a - rp) > .0008) { rp = a; const m = seat(a); one8.position.set(CASE.x - .85, 2.75, 2.1).applyMatrix4(m); one8.target.position.set(CASE.x, 1.35, -.4).applyMatrix4(m); one8.target.updateMatrixWorld(); }
    one8.intensity = 24 * rv * nr * (1 - .8 * Math.sin(Math.PI * (a - Math.floor(a)))); for (const [l, hi, lo] of room8) l.intensity = hi + (lo - hi) * rv;
  }
  function rig8(dt) {
    if (!B) return phone8(dt); const t = open >= 0 && !into ? 1 : 0; if (rv !== t) { rv = calm || snap8 || Math.abs(t - rv) < .004 ? t : rv + (t - rv) * (1 - Math.exp(-dt * (t ? 4.5 : 6))); dirty = Math.max(dirty, 2); }
    const a = clamp(pos, 0, N - 1); if (rv && Math.abs(a - rp) > .0008) { rp = a; rg.matrix.copy(seat(a)); rg.updateMatrixWorld(true); sp8.shadow.needsUpdate = gl.shadowMap.needsUpdate = true; }
    const c = near ? held && held.to ? .12 : .55 : 1; if (nr !== c) { nr = calm || Math.abs(c - nr) < .004 ? c : nr + (c - nr) * (1 - Math.exp(-dt * 5)); dirty = Math.max(dirty, 2); } const k = rv * nr * (1 - .8 * Math.sin(Math.PI * (a - Math.floor(a))));      // softer up close, and between two lockers
    for (const l of RA) l.intensity = l.userData.k * k; sp8.intensity = 24 * k; for (const b of beams) b.visible = rv < .5;
  }
  function dim8() { if (!B) return; const u = foc.uniforms; u.a.value = rv; if (rv) { const m = seat(clamp(pos, 0, N - 1)); u.e.value.set(v8.set(-W / 2 - .05, 1.6, .1).applyMatrix4(m).project(cam).x * .5 + .5, v8.set(W / 2 + .05, 1.6, .1).applyMatrix4(m).project(cam).x * .5 + .5); } }
  function each(geo, mat, x, y, z, shadow = true) { const m = new THREE.InstancedMesh(geo, mat, N); seats.forEach((s, i) => m.setMatrixAt(i, tmp.multiplyMatrices(s, new THREE.Matrix4().makeTranslation(x, y, z)))); m.castShadow = m.receiveShadow = shadow; m.frustumCulled = false; scene.add(m); if (mat.isMeshBasicMaterial || mat.userData.lit8) { seats.forEach((s, i) => m.setColorAt(i, WHITE8)); m.instanceColor.setUsage(THREE.DynamicDrawUsage); LIT8.push([m, mat === M.glow || mat === M.led ? UP8.strip : mat.isMeshBasicMaterial ? UP8.wash : UP8.word]); } return m; }
  const box = (w, h, d, r = 0) => r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);

  /* locker bodies */
  const cx = CASE.x, cw = CASE.w, L = cx - cw / 2, Rr = cx + cw / 2, dw = W / 2 - .05 - Rr - .03, dx = Rr + .03 + dw / 2;
  const post = [box(.09, 3.2, .72, .01), box(.016, 3.2, .03)];
  each(post[0], M.gun, -W / 2, 1.6, -.24); each(post[1], M.steel, -W / 2, 1.6, .128); post.forEach((g, k) => { const e = new THREE.Mesh(g, k ? M.steel : M.gun); e.applyMatrix4(seats[N - 1].clone().multiply(new THREE.Matrix4().makeTranslation(W / 2, 1.6, k ? .128 : -.24))); e.castShadow = true; scene.add(e); });
  each(box(W - .06, .07, .6), M.dark, 0, .035, -.2); each(box(W - .1, .022, .02), M.glow, 0, .06, .16, false);      // floating base with a glow underneath
  each(box(W - .07, .42, .8, .012), M.satin, 0, .31, -.12); each(box(W - .07, .02, .82, .006), M.steel, 0, .53, -.12);
  const uv = (g, s) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); u.setXY(i, (ax > .7 ? p.getZ(i) : p.getX(i)) / s, (ay > .7 ? p.getZ(i) : p.getY(i)) / s); } return g; };
  each(uv(box(cw - .03, .12, .38, .045), .13), M.hide, cx, .6, .09); each(box(cw - .07, .011, .011), M.glow, cx, .546, .285, false);      // stitched seat
  each(box(cw, .14, .5), M.satin, cx, .62, -.3); each(uv(box(cw, 1.62, .04, .01), .21), M.hide, cx, 1.49, CASE.back - .005);                   // plinth and stitched back wall
  each(box(.03, 1.768, .54), M.gun, L - .015, 1.414, -.27); each(box(.03, 1.768, .54), M.gun, Rr + .015, 1.414, -.27); each(box(cw + .06, .028, .54), M.gun, cx, CASE.top + .012, -.27);
  CASE.tiers.forEach((y, t) => { if (!t) return; const place9 = m => { tiersOf.forEach((T, i) => { if (T[t] !== y) { m.getMatrixAt(i, tmp); m.setMatrixAt(i, tmp.multiply(new THREE.Matrix4().makeTranslation(0, T[t] - y, 0))); } }); return m; }; const s = place9(each(box(cw, .012, .42), M.shelf, cx, y - .006, -.275, false)); s.renderOrder = 2; place9(each(box(cw, .009, .004), M.edge, cx, y - .006, -.064, false)); });
  [L + .014, Rr - .014].forEach(x => each(box(.024, 1.6, .014), M.led, x, 1.49, -.012, false)); each(box(cw, .024, .014), M.led, cx, CASE.top - .012, -.012, false);
  each(box(dw + .03, 1.76, .48), M.dark, dx, 1.42, -.32);
  { const n = 9, w = dw / n, g = []; for (let i = 0; i < n; i++) g.push(at(cyl(w * .5, w * .5, 1.72, 14), dx - dw / 2 + w * (i + .5), 0, 0)); each(join(g), M.satin, 0, 1.44, -.06); each(box(dw, 1.72, .03), M.satin, 0 + dx, 1.44, -.075); each(box(.014, .34, .02, .005), M.steel, dx - dw / 2 + .035, 1.1, .005); }   // fluted door with a slim steel pull
  each(box(W - .09, .68, .1, .01), M.dark, 0, 2.67, -.05); each(box(W - .07, .19, .3), M.satin, 0, 3.105, -.13); each(box(W - .09, .02, .02), M.glow, 0, 3.205, .02, false);
  // brushed-metal football on each bench and a badge on each door
  { const c = cv(1024, 256), x = c.getContext("2d"), g = x.createLinearGradient(0, 40, 0, 216); g.addColorStop(0, "#ffffff"); g.addColorStop(.5, "#b9c0ca"); g.addColorStop(1, "#eef1f5"); x.fillStyle = g; x.font = `800 150px ${FONT}`; x.textBaseline = "middle"; x.textAlign = "right"; x.letterSpacing = "10px"; x.fillText("JONES", 392, 134); x.textAlign = "left"; x.fillText("BOWL", 642, 134); ball(x, 512, 128, 104, "#e9edf2", "#14171d");
    const m = texOf(c); each(new THREE.PlaneGeometry(1.24, .31), words8(std({ map: m, alphaTest: .4, roughness: .25, metalness: .85, emissive: "#ffffff", emissiveMap: m, emissiveIntensity: .38 })), 0, .31, .2835, false); }
  { const c = cv(256, 256), x = c.getContext("2d"); x.fillStyle = "#0a0d13"; x.fillRect(0, 0, 256, 256); x.translate(128, 128); emblem(x, 122, "#fff", "#0a0d13"); each(new THREE.CircleGeometry(.075, 40), std({ map: texOf(c), roughness: .2 }), dx, 1.62, .0135); each(at(cyl(.083, .083, .03, 40), 0, 0, 0, Math.PI / 2), M.steel, dx, 1.62, -.004); }
  // light from the strips washing down the back wall
  { const c = cv(256, 256), x = c.getContext("2d"); let g = x.createLinearGradient(0, 0, 256, 0); [[0, .62], [.13, .2], [.38, .03], [.62, .03], [.87, .2], [1, .62]].forEach(([o, a]) => g.addColorStop(o, `rgba(214,228,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); g = x.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, "rgba(214,228,255,.5)"); g.addColorStop(1, "rgba(214,228,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 90); each(new THREE.PlaneGeometry(cw, 1.62), new THREE.MeshBasicMaterial({ map: texOf(c), transparent: true, opacity: .17, depthWrite: false, blending: THREE.AdditiveBlending }), cx, 1.49, CASE.back + .024, false).renderOrder = 1; }

  for (const T9 of new Set(tiersOf)) { const c = cv(256, 512), x = c.getContext("2d"), H = 1.62, y0 = 1.49 + H / 2, py = y => (y0 - y) / H * 512; const band = (a, b, k) => { const g = x.createLinearGradient(0, py(a), 0, py(b)); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(.35, `rgba(0,0,0,${k * .38})`); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, Math.min(py(a), py(b)), 256, Math.abs(py(b) - py(a))); };
    T9.slice(1).forEach(y => { band(y - .01, y - .17, .62); band(y, y + .06, .45); }); band(.69, .82, .7); [[0, 44], [256, 212]].forEach(([p, q]) => { const g = x.createLinearGradient(p, 0, q, 0); g.addColorStop(0, "rgba(0,0,0,.5)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(Math.min(p, q), 0, 44, 512); });
    const w9 = each(new THREE.PlaneGeometry(cw, H), new THREE.MeshBasicMaterial({ map: texOf(c), transparent: true, depthWrite: false }), cx, 1.49, CASE.back + .022, false); w9.renderOrder = 0; tiersOf.forEach((T, i) => { if (T !== T9) w9.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); });
    // the bench front falls into shadow under its lip, and so does the sign frame
    const d = cv(8, 128), z = d.getContext("2d"), g = z.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "rgba(0,0,0,.65)"); g.addColorStop(.3, "rgba(0,0,0,.18)"); g.addColorStop(1, "rgba(0,0,0,0)"); z.fillStyle = g; z.fillRect(0, 0, 8, 128); const dm = new THREE.MeshBasicMaterial({ map: texOf(d), transparent: true, depthWrite: false });
    each(new THREE.PlaneGeometry(W - .1, .16), dm, 0, .432, .2822, false); each(new THREE.PlaneGeometry(dw, .5), dm, dx, 2.06, .02, false); }

  /* name screens */
  const plates = [];
  players.forEach((p, i) => {
    const c = cv(1200, 400), x = c.getContext("2d"); let g = x.createLinearGradient(0, 0, 1200, 400); g.addColorStop(0, "#5a6572"); g.addColorStop(.45, "#2a313b"); g.addColorStop(1, "#0b0d11"); x.fillStyle = g; x.fillRect(0, 0, 1200, 400);
    x.save(); x.translate(250, 200); for (let k = 0; k < 26; k += 2) { x.fillStyle = "rgba(255,255,255,.035)"; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 1100, k * Math.PI / 13, (k + 1) * Math.PI / 13); x.fill(); } x.restore();
    x.textBaseline = "middle"; x.textAlign = "center"; x.fillStyle = "#fff"; if (pics[i]) { x.save(); x.beginPath(); x.rect(5, 0, 367, 395); x.clip(); x.imageSmoothingQuality = "high"; x.drawImage(pics[i], 0, 0, 372, 400); x.restore(); } else { x.font = `800 300px ${FONT}`; x.fillText(p.name.split(" ").map(s => s[0]).join(""), 192, 216); } x.fillStyle = "#dfeaff"; x.fillRect(372, 54, 10, 292);
    x.fillStyle = "#fff"; x.textAlign = "left"; let s = 196; do x.font = `800 ${s -= 4}px ${FONT}`; while (x.measureText(p.name.toUpperCase()).width > 760); x.fillText(p.name.toUpperCase(), 418, 148);
    s = 78; do x.font = `600 ${s -= 2}px ${FONT}`; while (x.measureText(p.team).width > 460); x.fillStyle = "#cfd7e2"; x.fillText(p.team, 420, 292); x.textAlign = "right"; x.fillStyle = "#ffffff"; x.font = `800 124px ${FONT}`; x.fillText(`${p.w}–${p.l}`, 1168, 294);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W - .16, .578), sign8(new THREE.MeshBasicMaterial({ map: texOf(c), color: new THREE.Color(1.12, 1.12, 1.12) }))); m.applyMatrix4(seats[i].clone().multiply(new THREE.Matrix4().makeTranslation(0, 2.67, .004))); scene.add(m); plates.push(m);
  });

  /* trophies */
  const items = [], byType = {}, CH = { silver: M.silver.clone() }; CH.silver.color.set("#a6a9ae"); CH.silver.roughness = .25; CH.silver.envMapIntensity = 1.6; if (B) { CH.silver.color.set("#8d9095"); CH.silver.envMapIntensity = 2; } CH.silver.side = THREE.DoubleSide; CH.silver.vertexColors = true;
  // the base shines like the cup: its flat sides take reflections across them the way hand polished silver does. the year is cut into the front panel
  const roman8 = n => [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((t, [v, c]) => { while (n >= v) { t += c; n -= v; } return t; }, "");      // the cup carries its number, Jones Bowl IX, not its year
  const yrs8 = players.flatMap(p => (p.shelves[0] || []).concat(...p.shelves.slice(1)).filter(o => o.type === "champion").map(o => roman8(o.plate - 2008))), cut8 = { value: null }, nY = Math.max(1, yrs8.length);
  { const W8 = 768, H8 = 360, rows8 = Math.ceil(nY / 4), c = cv(W8 * 4, H8 * rows8), x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; yrs8.forEach((t, k) => { x.font = yearFont(310); const w = x.measureText(t).width; x.save(); x.translate((k % 4 + .5) * W8, ((k / 4 | 0) + .54) * H8); const fit = Math.min(1, (W8 - 96) / w), wide = Math.max(fit, .9); x.scale(fit < 1 ? fit : 1, fit < 1 ? fit / wide : 1);      // a long one like XVIII narrows a touch, then shrinks, so it always stays inside the panel
    x.fillText(t, 0, 0); x.restore(); }); const t = once8(new THREE.CanvasTexture(c)); t.format = THREE.RedFormat; t.unpackAlignment = 1; t.anisotropy = 16; cut8.value = t; cut8.rows = rows8; }
  CH.silver.onBeforeCompile = q => {
    q.uniforms.cut8 = cut8;
    q.vertexShader = q.vertexShader.replace("void main() {", "attribute float yr8; varying float vYr; varying vec3 vO, vON, vXx, vYy, vZz; void main() {").replace("#include <project_vertex>", "#include <project_vertex>\n vO = position; vON = normal; vYr = yr8; mat3 im8 = normalMatrix * mat3(instanceMatrix); vXx = normalize(im8 * vec3(1., 0., 0.)); vYy = normalize(im8 * vec3(0., 1., 0.)); vZz = normalize(im8 * vec3(0., 0., 1.));");
    q.fragmentShader = q.fragmentShader.replace("void main() {", `uniform sampler2D cut8; varying float vYr; varying vec3 vO, vON, vXx, vYy, vZz;
      vec2 dx8, dy8, sz8; float hit8(vec2 p) { vec2 c = vec2(mod(vYr + .5, 4.) - .5, floor((vYr + .5) / 4.)); c.x = floor(c.x + .5); vec2 k = vec2(.25, 1. / ${cut8.rows}.); return textureGrad(cut8, vec2((c.x + p.x) * .25, 1. - (c.y + 1. - p.y) * k.y), dx8 * k, dy8 * k).r; }
      vec3 cutAt8(vec2 p) { float a = hit8(p + sz8 * vec2(-1., 1.)), b = hit8(p + sz8 * vec2(0., 1.)), c = hit8(p + sz8), d = hit8(p - sz8 * vec2(1., 0.)), e = hit8(p), f = hit8(p + sz8 * vec2(1., 0.)), g = hit8(p - sz8), h = hit8(p - sz8 * vec2(0., 1.)), i = hit8(p + sz8 * vec2(1., -1.));
        return vec3(c + 2. * f + i - a - 2. * d - g, a + 2. * b + c - g - 2. * h - i, (a + c + g + i + 2. * (b + d + f + h) + 4. * e) * .25) * .25; }
      void main() { float low8 = 1. - smoothstep(.142, .15, vO.y), in8 = 0.; vec3 c8 = vec3(0.); vec2 p8 = vec2(vO.x / .1093 + .5, (vO.y - .0636) / .0508 + .5); dx8 = dFdx(p8); dy8 = dFdy(p8); sz8 = max((abs(dx8) + abs(dy8)) * .9, vec2(.0022, .0047)); if (vYr < 900. && vON.z > .9 && vO.z > .08 && p8.x > .04 && p8.x < .96 && p8.y > .06 && p8.y < .94) c8 = cutAt8(p8); in8 = c8.z;`).replace("#include <color_fragment>", `#include <color_fragment>
      diffuseColor.rgb *= mix(1., pow(max(vColor.r, 0.), .7) * 1.3, low8); diffuseColor.rgb *= mix(vec3(1.), vec3(.05, .055, .065), smoothstep(.2, .8, in8));`).replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, roughnessFactor * 1.05, low8); roughnessFactor = mix(roughnessFactor, .75, in8);").replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { float s8 = gl_FrontFacing ? 1. : -1.; vec3 b = vXx * vO.x * KX + vYy * (vO.y - .085) * KY + vZz * (vO.z - .05) * KX; b -= normal * dot(normal, b); normal = normalize(normal + b * low8);
        normal = normalize(normal + (vXx * c8.x + vYy * c8.y) * .8); }`.replaceAll("KX", "2.6").replaceAll("KY", "6.5"));
  };
  // a shelf too full for full-size trophies gets a step along its back: the older ones of each kind stand on it, the newer ones in front, in the gaps
  const step9 = (list, i, tier) => {
    if (tier !== 1 && tier !== 2 || !list.length || list.some(it => !WIDE[it.type] || it.type === "dynasty")) return false;
    const c9 = list.findIndex(it => it.type === "b2b"), full = cw - .1, sum = l => l.reduce((a, it) => a + WIDE[it.type], 0), sides = c9 < 0 ? [[list, cx, full]] : [[list.slice(0, c9), cx - (full + BIG9.b2b) / 4, (full - BIG9.b2b) / 2], [list.slice(c9 + 1), cx + (full + BIG9.b2b) / 4, (full - BIG9.b2b) / 2]];
    if (!sides.some(([l, , w]) => sum(l) > w * 1.02)) return false;
    const T = tiersOf[i], H = Math.max(.03, Math.min(.1, T[tier + 1] - T[tier] - .035 - Math.max(...list.map(it => SIZE[it.type])))), out = new Map(); if (c9 >= 0) out.set(list[c9], [cx, 0, -.24, 1]);
    for (const [l, x0, w] of sides) { if (!l.length) continue; if (sum(l) <= w * 1.02) { l.forEach((it, k) => out.set(it, [x0 + (k - (l.length - 1) / 2) * w / l.length, 0, -.24, 1])); continue; }
      const kinds = [...new Set(l.map(it => it.type))].map(t => l.filter(it => it.type === t)), cut = kinds.map(g => Math.ceil(g.length / 2)), nB = cut.reduce((a, b) => a + b, 0), gap = Math.min(.2, w / nB); let at = x0 - gap * (nB - 1) / 2;
      kinds.forEach((g, q) => { const e = Math.min(1, gap / WIDE[g[0].type]); g.forEach((it, k) => out.set(it, k < cut[q] ? [at + k * gap, H, -.375, e] : [at + (k - cut[q] + .5) * gap, 0, -.165, e])); at += cut[q] * gap; }); }
    const put = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.applyMatrix4(seats[i].clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z))); o.receiveShadow = true; scene.add(o); return o; };
    put(box(cw - .004, .01, .215), M.shelf, cx, T[tier] + H - .005, -.3795).renderOrder = 2; put(box(cw - .004, .007, .003), M.edge, cx, T[tier] + H - .005, -.2705);      // glass, like the shelves, on three glass feet
    for (const x of [-1, 0, 1]) { put(box(.01, H - .01, .19), M.shelf, cx + x * (cw / 2 - .012), T[tier] + (H - .01) / 2, -.385).renderOrder = 2; put(box(.0035, H - .01, .002), M.edge9, cx + x * (cw / 2 - .012), T[tier] + (H - .01) / 2, -.289); }
    return out;
  };
  players.forEach((p, i) => p.shelves.forEach((list, tier) => {
    const st9 = step9(list, i, tier); if (st9) { list.forEach((it, k) => { const [x, up, z, s] = st9.get(it), y = tiersOf[i][tier] + up, o = { ...it, i, tier, x, y, z, k, s, h: SIZE[it.type] * s }; o.pos = new THREE.Vector3(x, y + o.h / 2, z).applyMatrix4(seats[i]); items.push(o); (byType[it.type] ||= []).push(o); }); return; }
    const n = list.length, big = it => it.type === "b2b" || it.type === "dynasty", nb = list.filter(big).reduce((a, it) => a + BIG9[it.type], 0), nn = list.filter(big).length,      // the two rare ones get a wider spot in the middle of their shelf
      gap = Math.min(tier === 3 ? .3 : tier === 0 ? .38 : .2, (cw - (tier === 3 ? .04 : .1) - nb) / Math.max(1, n - nn)), mid = list.findIndex(it => it.type === "dynasty") >= 0 ? -1 : nn === 1 && n > 1 ? list.findIndex(big) : -1, half = (cw - .1 - nb) / 2,      // a back to back stands dead center, and what is on each side fills the same width
      tight = (tier === 1 || tier === 2) && !nn && n && gap < Math.max(...list.map(it => WIDE[it.type])) ? list.reduce((a, it) => a + WIDE[it.type], 0) : 0,      // a nearly full row shares the shelf by each trophy's own width, so none has to shrink
      slot = it => big(it) ? BIG9[it.type] : mid >= 0 ? half / Math.max(1, list.indexOf(it) < mid ? mid : n - 1 - mid) : tight ? WIDE[it.type] * (cw - .1) / tight : gap, all = list.reduce((a, it) => a + slot(it), 0); let run = 0; const at9 = list.findIndex(it => it.type === "dynasty" || mid >= 0 && big(it)); if (at9 >= 0) run = all / 2 - slot(list[at9]) / 2 - list.slice(0, at9).reduce((a, it) => a + slot(it), 0);      // the dynasty is always dead center
    list.forEach((it, k) => { const x = cx - all / 2 + run + slot(it) / 2, y = tiersOf[i][tier] - (tier === 0 ? .03 : 0), z = it.type === "champion" ? -.27 : -.24, o = { ...it, i, tier, x, y, z, k, s: it.type === "champion" ? CUP9 : Math.min(1, slot(it) / (WIDE[it.type] || .01)), h: SIZE[it.type] }; run += slot(it); o.h *= o.s; o.pos = new THREE.Vector3(x, y + o.h / 2, z).applyMatrix4(seats[i]); items.push(o); (byType[it.type] ||= []).push(o); });
  }));
  for (const [type, list] of Object.entries(byType)) for (const [mat, geo] of Object.entries(TROPHIES[type]())) {
    const m = new THREE.InstancedMesh(geo, type === "champion" ? CH[mat] : M[mat], list.length); list.forEach((o, k) => m.setMatrixAt(k, tmp.multiplyMatrices(seats[o.i], new THREE.Matrix4().makeRotationY(type === "game" ? .18 : 0).scale(new THREE.Vector3(o.s, o.s, o.s)).setPosition(o.x, o.y, o.z)))); if (type === "champion") geo.setAttribute("yr8", new THREE.InstancedBufferAttribute(new Float32Array(list.map((o, k) => k)), 1)); const clear = /^glass/.test(mat); m.castShadow = !clear && !/^g[A-Z]/.test(mat); m.receiveShadow = !clear; if (clear) m.renderOrder = /Back$/.test(mat) ? 4 : 5; m.frustumCulled = false; scene.add(m); list.forEach((o, k) => (o.parts ||= []).push([m, k]));
  }
  let spots = null; { const c = cv(128, 128), x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, "rgba(0,0,0,.85)"); g.addColorStop(.5, "rgba(0,0,0,.5)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const m = new THREE.InstancedMesh(at(new THREE.PlaneGeometry(1, 1), 0, 0, 0, -Math.PI / 2), new THREE.MeshBasicMaterial({ map: texOf(c), transparent: true, depthWrite: false }), items.length); items.forEach((o, k) => { const w = { champion: .34 * CUP9, game: .27 }[o.type] || .16, d = { champion: .32 * CUP9, game: .2 }[o.type] || .15; m.setMatrixAt(k, tmp.multiplyMatrices(seats[o.i], new THREE.Matrix4().makeScale(w, 1, d).setPosition(o.x, o.y + .0025, o.z))); }); m.renderOrder = 3; m.frustumCulled = false; scene.add(m); spots = m; }
  players.forEach((p, i) => {                       // engraved plates, one picture per locker
    const mine = items.filter(o => o.i === i), CW = 192, CH = 80, rows = 7, Z = mine.some(o => /last|b2b|dynasty/.test(o.type)) ? 3 : 1, c = cv(CW * 4 * Z, CH * rows * Z), x = c.getContext("2d"), geos = [], cuts = []; x.scale(Z, Z); x.textAlign = "center"; x.textBaseline = "middle";
    const add = (n, text, w, h, m, ink) => { const u = n % 4, v = n / 4 | 0, g = x.createLinearGradient(u * CW, v * CH, (u + 1) * CW, (v + 1) * CH); g.addColorStop(0, "#f4f6f9"); g.addColorStop(.5, "#aeb6c1"); g.addColorStop(1, "#eef1f5"); if (!ink) { x.fillStyle = g; x.fillRect(u * CW, v * CH, CW, CH); } x.fillStyle = "#0a0d13"; const lines = text.split("\n"), two = lines.length > 1, name = /^(DYNASTY|BACK-TO-BACK)$/.test(text), kx = name ? CW / CH * h / w : 1, yr = name || ink && /^\d{4}$/.test(text); let s = name ? 58 : yr ? 66 : two ? 42 : 74; do x.font = yr ? yearFont(s -= 2) : `800 ${s -= 2}px ${FONT}`; while (Math.max(...lines.map(t => x.measureText(t).width)) * kx > CW - (name ? 24 : 16)); x.save(); x.translate((u + .5) * CW, 0); x.scale(kx, 1); const tx = 0, d = two ? .62 : name ? .8 : 1;
      if (name) {      // cut deep: the wall toward the light is in shadow, the floor is darker gold, and the far rim catches the light
        const c2 = cv(CW * Z, CH * Z), q = c2.getContext("2d"), ty = (v + .54) * CH; q.scale(Z, Z); q.translate(CW / 2, 0); q.scale(kx, 1); q.font = x.font; q.textAlign = "center"; q.textBaseline = "middle"; const put = (dx, dy, col) => { q.fillStyle = col; q.fillText(text, dx, .54 * CH + dy); };
        put(0, 0, "#241000"); q.globalCompositeOperation = "source-atop"; [["#3d1e02", .7, .8], ["#5c3305", 1.3, 1.5], ["#7d4a0a", 1.9, 2.2], ["#94590f", 2.5, 2.9]].forEach(([col, dx, dy]) => put(dx, dy, col));
        x.fillStyle = "#3a1c02"; x.globalAlpha = .55; x.fillText(text, -.9, ty - 1); x.globalAlpha = 1; x.fillStyle = "#fff1c4"; x.fillText(text, 1.5, ty + 1.7);
        x.restore(); x.save(); x.drawImage(c2, u * CW, v * CH, CW, CH);
      } else lines.forEach((t, k) => { const ty = (v + .54 + (two ? k - .5 : 0) * .45) * CH; if (ink) { x.fillStyle = ink[1]; x.fillText(t, tx - 1.6 * d, ty - 1.8 * d); x.fillStyle = ink[2]; x.fillText(t, tx + 1.4 * d, ty + 1.5 * d); x.fillStyle = ink[0]; } x.fillText(t, tx, ty); }); x.restore();
      const q = new THREE.PlaneGeometry(w, h), uv = q.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (u + uv.getX(k)) / 4, 1 - (v + 1 - uv.getY(k)) / rows); q.applyMatrix4(m); if (ink) mine[n].quad = cuts.length; (ink ? cuts : geos).push(q); };
    mine.forEach((o, n) => { if (o.type === "champion") return; const [w, h, y, z] = PLATE[o.type]; add(n, o.plate, w * o.s, h * o.s, new THREE.Matrix4().makeRotationY(o.type === "game" ? .18 : 0).setPosition(o.x + (o.type === "game" ? Math.sin(.18) * z : 0), o.y + y * o.s, o.z + z * o.s), INK[o.type]); });
    if (!p.shelves[3].length) add(mine.length, "RESERVED", .2, .06, new THREE.Matrix4().makeRotationX(-.35).setPosition(cx, CASE.tiers[3] + .03, -.2));
    if (geos.length) { const m = new THREE.Mesh(mergeGeometries(geos), new THREE.MeshLambertMaterial({ map: texOf(c), side: THREE.DoubleSide })); m.applyMatrix4(seats[i]); scene.add(m); }
    if (cuts.length) { const m = new THREE.Mesh(mergeGeometries(cuts), new THREE.MeshBasicMaterial({ map: texOf(c), transparent: true, depthWrite: false })); m.applyMatrix4(seats[i]); m.renderOrder = 6; m.frustumCulled = false; scene.add(m); const flat = m.geometry.attributes.position; mine.forEach(o => { if (o.quad != null) o.ink = [flat, o.quad * 4, flat.array.slice(o.quad * 12, o.quad * 12 + 12)]; }); }
  });

  /* floor */
  let disc; const mir = { rt: new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), res: { value: new THREE.Vector2(1, 1) }, tex: { value: null }, cam: new THREE.PerspectiveCamera(), clip: [new THREE.Plane(new THREE.Vector3(0, 1, 0), -.02)] }; mir.tex.value = mir.rt.texture; mir.clip[0].constant = 99; gl.clippingPlanes = mir.clip;      // always on (out of the way), so materials are never rebuilt between the two pictures
  function mirror() { const c = mir.cam; c.position.set(cam.position.x, -cam.position.y, cam.position.z); c.rotation.set(-cam.rotation.x, cam.rotation.y, 0, "YXZ"); c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse); c.updateMatrixWorld();
    disc.visible = floor.visible = false; mir.clip[0].constant = -.02; gl.setRenderTarget(mir.rt); gl.clear(); gl.render(scene, c); gl.setRenderTarget(null); mir.clip[0].constant = 99; disc.visible = floor.visible = true; }
  const Cp = carpet(), wear = cv(512, 512); { const x = wear.getContext("2d"); x.fillStyle = "#c8c8c8"; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { const r = 14 + rnd() * 60, px = rnd() * 512, py = rnd() * 512, g = x.createRadialGradient(px, py, 0, px, py, r), v = rnd() > .5 ? 255 : 120; g.addColorStop(0, `rgba(${v},${v},${v},.13)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
    // the base of the lockers and the stone disc darken the carpet right beside them
    x.lineWidth = 9; for (let k = 0; k < 9; k++) { x.strokeStyle = "rgba(0,0,0,.07)"; x.lineWidth = 6 + k * 5; x.beginPath(); x.arc(256, 256, 256 * (R - .1) / (R + 1), 0, 7); x.stroke(); } }
  const wearT = texOf(wear, 1, 1, false); wearT.channel = 0;
  const floor = !B ? new THREE.Mesh(new THREE.CircleGeometry(R + 1, 96), std({ map: texOf(Cp[0], 15, 15), bumpMap: texOf(Cp[1], 15, 15, false), bumpScale: 5, aoMap: wearT, aoMapIntensity: 1, roughness: 1, envMapIntensity: .3 })) : new THREE.Mesh(new THREE.CircleGeometry(R + 1, 96), std({ map: texOf(marble(1024, .55), 5, 5), color: "#8c96a8", roughness: .3, metalness: .2, envMapIntensity: .12 }));
  if (B) floor.material.onBeforeCompile = q => { q.uniforms.tRef = mir.tex; q.uniforms.rs = mir.res; q.fragmentShader = q.fragmentShader.replace("void main() {", "uniform sampler2D tRef; uniform vec2 rs; void main() {").replace("#include <opaque_fragment>", `
      vec2 ru = gl_FragCoord.xy / rs; ru.y = 1. - ru.y; vec3 rc = vec3(0.); float rw = 0., far = smoothstep(1.5, 7., length(vViewPosition));
      for (int i = 0; i < 24; i++) { float f = (float(i) + .5) / 24., a = float(i) * 2.39996, w = exp(-2. * f); rc += min(texture2D(tRef, ru + vec2(cos(a) * .45, sin(a) * 1.5) * sqrt(f) * mix(.010, .004, far)).rgb, vec3(3.)) * w; rw += w; }
      float fr = .3 + .7 * pow(max(1e-4, 1. - saturate(dot(normal, normalize(vViewPosition)))), 2.4);
      outgoingLight = outgoingLight * .55 + rc / rw * fr * .85;
      #include <opaque_fragment>`); }; else {
  floor.material.onBeforeCompile = q => { q.uniforms.tWear = { value: wearT }; q.vertexShader = q.vertexShader.replace("void main() {", "varying vec2 vW; void main() { vW = uv;"); q.fragmentShader = q.fragmentShader.replace("void main() {", "uniform sampler2D tWear; varying vec2 vW; void main() {").replace("#include <map_fragment>", "#include <map_fragment>\n diffuseColor.rgb *= 3.1 * texture2D(tWear, vW).r;"); }; } delete floor.material.aoMap; floor.material.aoMap = null; floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  { const n = 1536, c = marble(n, 2.1), x = c.getContext("2d"), t = cv(n, n), y = t.getContext("2d"), g = y.createLinearGradient(0, 0, n, n); y.translate(n / 2, n / 2); g.addColorStop(0, "#c3cad4"); g.addColorStop(.5, "#858e9b"); g.addColorStop(1, "#b9c1cc"); emblem(y, 690, g, "#0a0c11"); x.drawImage(t, 0, 0);      // black stone with the league mark inlaid in steel
    const m = new THREE.Mesh(new THREE.CircleGeometry(2.7, 96), std({ map: texOf(c), roughness: .09, metalness: .25, envMapIntensity: 1.5 })); m.rotation.x = -Math.PI / 2; m.position.set(0, .012, -2.2); m.receiveShadow = true; scene.add(m); disc = m; m.material.envMapIntensity = .25; m.material.roughness = .22;
    m.material.onBeforeCompile = q => { q.uniforms.tRef = mir.tex; q.uniforms.rs = mir.res; q.fragmentShader = q.fragmentShader.replace("void main() {", "uniform sampler2D tRef; uniform vec2 rs; void main() {").replace("#include <opaque_fragment>", `
      vec2 ru = gl_FragCoord.xy / rs; ru.y = 1. - ru.y; vec3 rc = vec3(0.); float rw = 0.;
      for (int i = 0; i < 40; i++) { float f = (float(i) + .5) / 40., a = float(i) * 2.39996, w = exp(-2. * f); rc += min(texture2D(tRef, ru + vec2(cos(a) * .5, sin(a) * 1.6) * sqrt(f) * .011).rgb, vec3(2.5)) * w; rw += w; }
      float fr = .1 + .9 * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.2);
      outgoingLight = outgoingLight * 1.15 + rc / rw * fr * .62;
      #include <opaque_fragment>`); };
    const r = new THREE.Mesh(new THREE.TorusGeometry(2.72, .014, 8, 128), M.glow); r.rotation.x = Math.PI / 2; r.position.set(0, .012, -2.2); scene.add(r); }
  // soft pools of light, drawn as additive rings: brightest at one edge, fading across
  const span = N * STEP / 2;
  function pool(r0, r1, y, col, a, inner, up, z = 0, part = true, pw = 2) { const g = part ? new THREE.RingGeometry(r0, r1, 96, 8, Math.PI / 2 - span, span * 2) : new THREE.RingGeometry(r0, r1, 96, 8), p = g.attributes.position, k = [], c = new THREE.Color(col); for (let i = 0; i < p.count; i++) { const t = Math.max(0, Math.min(1, (Math.hypot(p.getX(i), p.getY(i)) - r0) / (r1 - r0))), f = Math.pow(inner ? 1 - t : t, pw) * a; k.push(c.r * f, c.g * f, c.b * f); } g.setAttribute("color", new THREE.Float32BufferAttribute(k, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); scene.add(m); return m; }
  pool(R - 1.5, R - .12, .008, "#bccbe6", .95, false); pool(2.72, 3.5, .009, "#bccbe6", .4, true, 0, -2.2, false);
  pool(R - 1.05, R + .02, 3.41, "#bccbe6", .9, false);

  /* walls beyond the lockers, soffit and ceiling */
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 3.3, 96, 1, true, Math.PI + span + .004, Math.PI * 2 - span * 2 - .008), std({ color: "#12151b", roughness: .38, metalness: .4, side: THREE.BackSide })); wall.position.y = 1.65; wall.scale.x = -1; wall.material.side = THREE.DoubleSide; scene.add(wall);
  const cz = -2.2, up = 4.35;
  const drum = (r, h, y, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 128, 1, true), mat); m.position.set(0, y, 0); scene.add(m); return m; };
  drum(R + .05, 1.2, 3.8, M.soffit); { const m = new THREE.Mesh(new THREE.RingGeometry(R - 1.05, R + .1, 128), M.soffit); m.rotation.x = Math.PI / 2; m.position.y = 3.42; scene.add(m); } drum(R - 1.05, .3, 3.57, M.soffit);
  { const m = new THREE.Mesh(new THREE.CircleGeometry(R, 96), M.dark); m.rotation.x = Math.PI / 2; m.position.y = up + .62; scene.add(m); }
  { const n = 76, g = box(1, .24, .12), m = new THREE.InstancedMesh(g, M.slat, n), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, s = Math.sin(t), k = Math.cos(t); a.set(s * 2.78, up + .1, cz + k * 2.78); b.set(s * (R - .9), 3.75, k * (R - .9)); const d = b.clone().sub(a), len = d.length(), z = new THREE.Vector3().crossVectors(d.normalize(), new THREE.Vector3(0, 1, 0)).normalize(), y = new THREE.Vector3().crossVectors(z, d); q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, y, z)); m.setMatrixAt(i, tmp.compose(a.clone().add(b).multiplyScalar(.5), q, new THREE.Vector3(len, 1, 1))); } m.receiveShadow = true; scene.add(m);
    // slim bars of light running out between the slats
    const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .03, .045), M.led, 14); for (let i = 0; i < 14; i++) { const t = (Math.round(i * n / 14) + .5) / n * Math.PI * 2, s = Math.sin(t), k = Math.cos(t); a.set(s * 3.7, up - .09, cz * .72 + k * 3.7); b.set(s * 5.9, 3.86, cz * .22 + k * 5.9); const d = b.clone().sub(a), len = d.length(), z = new THREE.Vector3().crossVectors(d.normalize(), new THREE.Vector3(0, 1, 0)).normalize(), y = new THREE.Vector3().crossVectors(z, d); q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, y, z)); bars.setMatrixAt(i, tmp.compose(a.clone().add(b).multiplyScalar(.5), q, new THREE.Vector3(len, 1, 1))); } scene.add(bars); }
  // the lit league mark set into an orange ring
  { const y = up - .12, rg = new THREE.Shape(); rg.absarc(0, 0, 2.75, 0, Math.PI * 2); const hole = new THREE.Path(); hole.absarc(0, 0, 2.45, 0, Math.PI * 2, true); rg.holes.push(hole); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(rg, { depth: .5, bevelEnabled: false, curveSegments: 96 }), M.ring); m.rotation.x = Math.PI / 2; m.position.set(0, y + .4, cz); scene.add(m);
    const c = cv(1024, 1024), x = c.getContext("2d"), g = x.createRadialGradient(512, 512, 60, 512, 512, 512); g.addColorStop(0, "#4b5563"); g.addColorStop(.7, "#2b323d"); g.addColorStop(1, "#14181f"); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); const mark = cv(1024, 1024), k = mark.getContext("2d"); k.translate(512, 512); emblem(k, 480, "#fff", "rgba(0,0,0,0)"); k.globalCompositeOperation = "destination-out"; { const l = cv(1024, 1024), lx = l.getContext("2d"); lx.translate(512, 512); ball(lx, 0, 0, 240, "rgba(0,0,0,0)", "#000"); k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(l, 0, 0); }
    { let l = mark; for (const n of [256, 96, 48]) { const q = cv(n, n), z = q.getContext("2d"); z.imageSmoothingQuality = "high"; z.drawImage(l, 0, 0, n, n); l = q; } for (const n of [128, 1024]) { const q = cv(n, n), z = q.getContext("2d"); z.imageSmoothingQuality = "high"; z.drawImage(l, 0, 0, n, n); l = q; } x.globalAlpha = .5; x.drawImage(l, 0, 0); }
    const plate = (r, yy, mat) => { const p = new THREE.Mesh(new THREE.CircleGeometry(r, 96), mat); p.rotation.x = Math.PI / 2; p.position.set(0, yy, cz); scene.add(p); return p; };
    plate(2.47, y + .36, new THREE.MeshBasicMaterial({ map: texOf(c) })); const am = once8(new THREE.CanvasTexture(mark)); am.anisotropy = 8;
    for (let i = 0; i < 7; i++) plate(2.2, y + .08 - i * .012, i === 6 ? new THREE.MeshBasicMaterial({ map: am, alphaTest: .5, color: new THREE.Color(1.22, 1.24, 1.28) }) : new THREE.MeshBasicMaterial({ map: am, alphaTest: .5, color: "#8e9aa9" })); }
  if (B) {      // a short glow under every hanging light and a spotlight on every locker
    const g = new THREE.CylinderGeometry(.045, .3, 3.2, 40, 1, true), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: "varying float h; varying vec3 n, v; void main() { h = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.); v = -p.xyz; n = normalMatrix * normal; gl_Position = projectionMatrix * p; }", fragmentShader: "varying float h; varying vec3 n, v; void main() { float e = abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(vec3(.72, .84, 1.) * pow(max(e, 1e-4), 2.6) * (.012 + .34 * pow(max(h, 1e-4), 9.)), 1.); }" });
    for (let i = 0; i <= N; i++) { const t = (i - N / 2) * STEP, r = R - .62, b = new THREE.Mesh(g, m); b.position.set(Math.sin(t) * r, 1.62, -Math.cos(t) * r); b.renderOrder = 5; scene.add(b); beams.push(b); }
    for (let i = 0; i < N; i++) { const t = ang(i), x = Math.sin(t), z = -Math.cos(t), l = new THREE.SpotLight("#f1f5ff", 34, 6, .62, .75, 1.3); l.position.set(x * (R - 1.7), 3.3, z * (R - 1.7)); l.target.position.set(x * (R - .1), 1.05, z * (R - .1)); scene.add(l, l.target); }
  }
  // hanging can lights
  { const n = N + 1, a = new THREE.InstancedMesh(cyl(.055, .055, .2, 24), M.dark, n), b = new THREE.InstancedMesh(at(new THREE.CircleGeometry(.045, 24), 0, 0, 0, Math.PI / 2), M.led, n); for (let i = 0; i < n; i++) { const t = (i - N / 2) * STEP, r = R - .62; a.setMatrixAt(i, tmp.makeTranslation(Math.sin(t) * r, 3.33, -Math.cos(t) * r)); b.setMatrixAt(i, tmp.makeTranslation(Math.sin(t) * r, 3.228, -Math.cos(t) * r)); } scene.add(a, b); }

  /* light */
  scene.add(new THREE.HemisphereLight(B ? "#cfdcf6" : "#e8eefa", B ? "#14161c" : "#2a2b30", B ? .26 : .62));
  const key = new THREE.SpotLight("#f3f6ff", B ? 46 : 150, 22, 1.45, .8, 1.7); key.position.set(0, 3.95, cz + 2.4); key.target.position.set(0, .6, -R); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 5; key.shadow.camera.near = .5; scene.add(key, key.target);
  [-58, -29, 0, 29, 58].forEach(d => { const t = d * Math.PI / 180, l = new THREE.PointLight("#f3f6ff", B ? 1.1 : 4.2, 5, 1.8); l.position.set(Math.sin(t) * (R - 1), 2.9, -Math.cos(t) * (R - 1)); scene.add(l); });

  if (!B) scene.traverse(o => { if (o.isHemisphereLight) room8.push([o, .62, .3]); else if (o === key) room8.push([o, 150, 62]); else if (o.isPointLight && o !== case8) room8.push([o, 4.2, 1.6]); });
  /* ---------- camera ---------- */
  const comp = new EffectComposer(gl, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
  if (!B) { comp.renderTarget1.samples = 0; comp.renderTarget1.depthBuffer = false; }      // on phones only the picture of the room itself needs smooth edges
  comp.addPass(new RenderPass(scene, cam)); let ao = null;
  if (B) {
    ao = new GTAO(scene, cam, 4, 4); ao.blendIntensity = .95; ao.updateGtaoMaterial({ radius: .22, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: 12, distanceFallOff: 1, screenSpaceRadius: false }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, radiusExponent: 1.4, rings: 2, samples: 12 });
    const ov = ao.overrideVisibility.bind(ao), ss = ao.setSize.bind(ao); ao.setSize = (w, h) => ss(Math.max(4, w >> 1), Math.max(4, h >> 1));      // half size is plenty for soft corner shading
    let flat = null; ao.overrideVisibility = function () { ov(); if (!flat) { flat = []; scene.traverse(o => { if (o.material && (o.material.transparent || o.material.isMeshBasicMaterial)) flat.push(o); }); } for (const o of flat) { this._visibilityCache.set(o, o.visible); o.visible = false; } };
    comp.addPass(ao);
  }
  comp.addPass(halo8); comp.addPass(new OutputPass());
  if (B) { foc = new ShaderPass({ uniforms: { tDiffuse: { value: null }, a: { value: 0 }, e: { value: new THREE.Vector2(0, 1) } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 e; uniform float a; varying vec2 vUv;
    void main() { float m = a * max(smoothstep(0., .1, e.x - vUv.x), smoothstep(0., .1, vUv.x - e.y)); vec3 c = texture2D(tDiffuse, vUv).rgb * (1. - .42 * m); vec2 d = (vUv - .5) * vec2(1.05, 1.); c *= 1. - .55 * smoothstep(.32, .85, length(d)); c = mix(c, c * c * (3. - 2. * c), .3); gl_FragColor = vec4(c, 1.); }` }); comp.addPass(foc); } const glass = new ShaderPass(GLASS); glass.enabled = false; comp.addPass(glass); if (matchMedia("(prefers-reduced-transparency: reduce)").matches) glass.uniforms.solid.value = .85;
  const eye = new THREE.Vector3(0, 1.75, 5.6), HOME = eye.clone(), look = { yaw: 0, pitch: .05, fov: 60 }, want = { eye: eye.clone(), yaw: 0, pitch: .05, fov: 60 };
  let open = -1, item = null, yaw = 0, maxYaw = 0, base = 60, dirty = 3, down = null, moved = false;
  let pos = 0, goal = 0, rate = 5, yawGoal = 0;       // pos: which locker the camera faces, as a decimal, so it can glide along the whole row
  let pull = 0, pullTo = 0;                           // how far a pinch or scroll has pulled towards the next zoom level
  const spin = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const roomView = o => { const a = stage.clientWidth / stage.clientHeight; o.eye.copy(HOME); o.yaw = yaw; o.pitch = a < .9 ? .02 : .05; const b = foot(); if (b) o.eye.z = 6.1; if (b) o.pitch = .01 + .5 * clamp(Math.atan((1 - 2 * (b + 34) / stage.clientHeight) * Math.tan(base * Math.PI / 360)) - Math.atan(1.75 / (o.eye.z - .5)), .02, .2); o.fov = base; return o; };      // phones: halfway between level and the floor logo sitting right on the menu
  const lockerDist = () => { const th = Math.tan(20 * Math.PI / 180), a = stage.clientWidth / stage.clientHeight; return Math.max(3.05 / (2 * th), (W + .1) / (2 * th * a)) + .1; };
  // phones: a menu covers the foot of the screen, so frame the locker in the space above it, JONES BOWL sign included
  const frame = () => { let d = lockerDist(); const H = stage.clientHeight, b = foot(); if (!b) return [1.68, d]; const th = 2 * Math.tan(20 * Math.PI / 180), f = (b + 16) / H; let y = 1.68; for (let k = 0; k < 40; k++) { y = .19 + th * (d - .2835) * (.5 - f); if ((3.02 - y) / (th * d) < .5 - 64 / H) break; d += .06; } return [y, d]; };
  const lockerView = (o, at) => { o.eye.set(0, ...frame()).applyMatrix4(seat(at)); o.yaw = ang(at); o.pitch = 0; o.fov = 40; return o; };
  // inside a trophy case: "near" is the spot the camera looks at (metres, in the locker's own frame); it can be dragged anywhere over the shelves
  const TH = Math.tan(20 * Math.PI / 180), nearDist = () => Math.max(.86 / (2 * TH), .8 / (2 * TH * stage.clientWidth / stage.clientHeight)) + .15;
  const LIM = { x0: CASE.x - .48, x1: CASE.x + .48, y0: .84, y1: 2.12 }, midY = it => it.y + it.h * .5 + .1;
  let near = null, into = null;
  const nearView = o => { o.eye.set(near.x, near.y, nearDist() - .25).applyMatrix4(seats[near.i]); o.yaw = ang(near.i); o.pitch = -.06; o.fov = 40; return o; };
  // the trophy closest to the middle of the view is the one that shows its label
  const closest = () => { let best = null, m = .3; for (const o of items) if (o.i === near.i) { const g = Math.hypot(o.x - near.x, midY(o) - near.y) - (o === item ? .02 : 0); if (g < m) { m = g; best = o; } } item = best; };
  const pan = (dx, dy) => { const k = 2 * nearDist() * TH / stage.clientHeight, ease = (v, d, a, b) => v + d * (v + d < a && d < 0 || v + d > b && d > 0 ? .3 : 1); near.x = ease(near.x, -dx * k, LIM.x0, LIM.x1); near.y = ease(near.y, dy * k, LIM.y0, LIM.y1); near.gx = near.x; near.gy = near.y; closest(); fast = 1; aim(); };
  const drift = (vx, vy) => { const k = 2 * nearDist() * TH / stage.clientHeight * .22; near.gx = clamp(near.x - vx * k, LIM.x0, LIM.x1); near.gy = clamp(near.y + vy * k, LIM.y0, LIM.y1); dirty = 3; };
  const other = { eye: new THREE.Vector3() };
  function aim() {
    if (into) { dirty = 3; want.eye.copy(into.eye); want.yaw = into.yaw; want.pitch = 0; want.fov = 40; return; } dirty = 3; if (open < 0) roomView(want); else if (near) nearView(want); else lockerView(want, pos);
    if (pull > 0) { if (open < 0) lockerView(other, pullTo); else if (near) lockerView(other, pos); else { yaw = clamp(ang(pos) * .8, -maxYaw, maxYaw); roomView(other); } const t = pull * pull * (3 - 2 * pull); want.eye.lerp(other.eye, t); want.yaw += spin(other.yaw - want.yaw) * t; want.pitch += (other.pitch - want.pitch) * t; want.fov += (other.fov - want.fov) * t; }
  }
  /* a trophy in the hand: up close, a tap lifts it off the shelf, a swipe turns it, another tap puts it back */
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#04060a", transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); veil.renderOrder = 7; veil.visible = false; veil.frustumCulled = false; scene.add(veil);
  let held = null; const hM = new THREE.Matrix4(), hO = new THREE.Matrix4(), hT = new THREE.Matrix4(), hP = new THREE.Vector3(), hQ = new THREE.Quaternion(), hA = new THREE.Quaternion(), hC = new THREE.Vector3(), one9 = new THREE.Vector3(1, 1, 1), eu = new THREE.Euler();
  const home9 = o => new THREE.Matrix4().multiplyMatrices(seats[o.i], new THREE.Matrix4().makeRotationY(o.type === "game" ? .18 : 0).scale(new THREE.Vector3(o.s, o.s, o.s)).setPosition(o.x, o.y, o.z));
  const shade9 = () => { gl.shadowMap.needsUpdate = true; if (sp8) sp8.shadow.needsUpdate = true; };
  // the championship trophy is modeled a little past halfway, which is all a shelf shows. in the hand it gets a back: its front half, mirrored
  const zero9 = new THREE.Matrix4().makeScale(0, 0, 0); let cup9 = null;
  function whole9() {
    if (cup9) return cup9; const g0 = byType.champion[0].parts[0][0].geometry, at = ["position", "normal", "color"].map(k => g0.attributes[k].array), ix = g0.index.array, out = [[], [], []], key = new Map(), idx = [];
    const put = (a, b, t) => { const id = a + "_" + b + "_" + t.toFixed(5); let n = key.get(id); if (n === undefined) { n = out[0].length / 3; key.set(id, n); at.forEach((s, k) => { for (let c = 0; c < 3; c++) out[k].push(s[a * 3 + c] + (s[b * 3 + c] - s[a * 3 + c]) * t); }); } return n; }, z = i => at[0][i * 3 + 2];
    for (let t = 0; t < ix.length; t += 3) { const poly = []; for (let k = 0; k < 3; k++) { const a = ix[t + k], b = ix[t + (k + 1) % 3], za = z(a), zb = z(b); if (za >= 0) poly.push(put(a, a, 0)); if (za >= 0 !== zb >= 0 && za !== 0 && zb !== 0) poly.push(a < b ? put(a, b, za / (za - zb)) : put(b, a, zb / (zb - za))); } for (let k = 2; k < poly.length; k++) idx.push(poly[0], poly[k - 1], poly[k]); }
    const n = out[0].length / 3, m = idx.length, g = new THREE.BufferGeometry(), all = out.map((s, j) => { const f = new Float32Array(n * 6); f.set(s); f.set(s, n * 3); if (j < 2) for (let i = 0; i < n; i++) f[(n + i) * 3 + 2] *= -1; return f; }), I = new Uint32Array(m * 2);
    for (let k = 0; k < m; k += 3) { I[k] = idx[k]; I[k + 1] = idx[k + 1]; I[k + 2] = idx[k + 2]; I[m + k] = idx[k] + n; I[m + k + 1] = idx[k + 2] + n; I[m + k + 2] = idx[k + 1] + n; }
    ["position", "normal", "color"].forEach((k, j) => g.setAttribute(k, new THREE.BufferAttribute(all[j], 3))); g.setIndex(new THREE.BufferAttribute(I, 1)); g.setAttribute("yr8", new THREE.InstancedBufferAttribute(new Float32Array(1), 1));
    cup9 = new THREE.InstancedMesh(g, CH.silver, 1); cup9.castShadow = cup9.receiveShadow = true; cup9.frustumCulled = false; cup9.visible = false; scene.add(cup9); return cup9;
  }
  function lift(o) {
    if (held) return; const m = home9(o), s = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Quaternion(); m.decompose(p, q, s); const hh = o.h / 2 / o.s;
    held = { o, t: 0, to: 1, home: m, back: m.clone().invert(), q, s, hh, c: new THREE.Vector3(0, hh, 0).applyMatrix4(m), yaw: calm ? 0 : -2.1, pitch: .06, vy: 0, vp: 0, auto: true, z: 1, zt: 1, ox: 0, oy: 0, wide: { champion: .27, runner: .17, third: .17, scoring: .13, record: .16, last: .13, b2b: .215, dynasty: .25, game: .3 }[o.type] * o.s };
    point(null); plate(null); item = o; near.gx = clamp(o.x, LIM.x0, LIM.x1); near.gy = clamp(midY(o), LIM.y0, LIM.y1); spots.getMatrixAt(items.indexOf(o), hM); held.spot = hM.clone(); veil.visible = true; el.style.cursor = "grab"; dirty = 3;
  }
  function drop() { if (!held || !held.to) return !!held; held.to = 0; held.zt = 1; held.due = 0; held.auto = false; held.vy = held.vp = 0; dirty = 3; return true; }
  function turn(dx, dy) { if (!held) return; held.auto = false; const k = 5.4 / Math.min(stage.clientWidth, 760) / held.z; if (held.o.type === "champion") held.due = clamp((held.due || 0) + dx * k, -.7, .7); else held.yaw += dx * k; held.pitch = clamp(held.pitch + dy * k * .7, -.35, .75); dirty = 3; }
  function setHeld(m) {
    const o = held.o, up = o.type === "champion" && m !== held.home; if (up) { const c = whole9(), y = c.geometry.attributes.yr8; if (y.array[0] !== o.parts[0][1]) { y.array[0] = o.parts[0][1]; y.needsUpdate = true; } c.setMatrixAt(0, m); c.instanceMatrix.needsUpdate = true; c.visible = true; } else if (cup9) cup9.visible = false;
    for (const [mesh, k] of o.parts) { mesh.setMatrixAt(k, up ? zero9 : m); mesh.instanceMatrix.needsUpdate = true; }
    if (o.ink) { const [attr, at0, base] = o.ink; hT.copy(seats[o.i]).invert().multiply(m).multiply(held.back).multiply(seats[o.i]); for (let k = 0; k < 4; k++) { hP.fromArray(base, k * 3).applyMatrix4(hT); attr.setXYZ(at0 + k, hP.x, hP.y, hP.z); } attr.needsUpdate = true; }
  }
  // spread two fingers, or scroll up, to look closer: the spot under the fingers stays under them. two fingers together also slide the trophy around
  function zoom9(f, x, y, mx = 0, my = 0) { const h = held; if (!h || !h.to) return; const r = el.getBoundingClientRect(), a = clamp(h.zt * f, 1, 3), g = a / h.zt, X = x - r.left - r.width / 2, Y = y - r.top - r.height / 2; h.auto = false; h.vy = h.vp = 0; h.ox = X + (h.ox - X) * g + mx; h.oy = Y + (h.oy - Y) * g + my; h.zt = a; const px = (a - 1) * r.width * .5, py = (a - 1) * r.height * .32; h.ox = clamp(h.ox, -px, px); { const c = (h.low || 0) * (a - 1); h.oy = clamp(h.oy, -py - c, py - c); } dirty = 3; }
  const MAX9 = .07;      // the most the cup turns between two pictures: under half the space between its columns, or they seem to run backwards
  const busy9 = () => held && (held.t !== held.to || Math.abs(held.zt - held.z) > .002 || held.auto || Math.abs(held.vy) + Math.abs(held.vp) > .01);
  function hand(dt) {
    if (!held) return; const h = held, was = h.t; h.t = calm ? h.to : h.to ? Math.min(1, h.t + dt / .62) : Math.max(0, h.t - dt / .46);
    if (h.auto) { const q = (0 - h.yaw) * (1 - Math.exp(-dt * 3.1)); h.yaw += h.o.type === "champion" ? clamp(q, -MAX9, MAX9) : q; if (Math.abs(h.yaw) < .004) { h.yaw = 0; h.auto = false; } }
    else if (!down && h.to) { h.yaw += h.o.type === "champion" ? clamp(h.vy * dt, -MAX9, MAX9) : h.vy * dt; h.pitch = clamp(h.pitch + h.vp * dt, -.35, .75); const f = Math.exp(-dt * 2.3); h.vy *= f; h.vp *= Math.exp(-dt * 5); }
    { const g = calm || pinch ? 1 : 1 - Math.exp(-dt * 12); h.z += (h.zt - h.z) * g; if (Math.abs(h.zt - h.z) < .002) h.z = h.zt; if (h.zt === 1) { const q = Math.min(1, Math.max(0, h.z - 1) / .5); h.ox *= Math.min(1, q + .8 * (1 - g)); h.oy *= Math.min(1, q + .8 * (1 - g)); if (h.z === 1) h.ox = h.oy = 0; } }
    if (h.due) { const q = clamp(h.due, -MAX9, MAX9); h.yaw += q; h.due = Math.abs(h.due - q) < 1e-4 ? 0 : h.due - q; dirty = Math.max(dirty, 2); }
    const e = h.t < .5 ? 4 * h.t ** 3 : 1 - (2 - 2 * h.t) ** 3 / 2, a = cam.aspect, small = stage.clientWidth <= 700, lean = h.o.type === "champion" ? .035 : 0, room = 262 / stage.clientHeight, big = Math.max(.3, Math.min(.54, .92 - room - lean)), low = Math.max(.07, Math.min(.46 - big / 2, room + big / 2 + lean - .5)), H9 = stage.clientHeight, top9 = head(), t9 = (top9 ? top9 + 28 : 14) + 148, b9 = H9 - foot() - 14,      // in the iPhone app the box starts lower, clear of the blurred strip under the clock, and the trophy moves down with it
      sink = small ? (t9 + b9) / 2 / H9 - .5 : low, D = Math.max(h.o.h / (2 * TH * (small ? clamp((b9 - t9) / H9 / 1.11, .3, .5) : big)), h.wide / (2 * TH * a * .8)) / h.z, u9 = 2 * D * TH / stage.clientHeight; h.low = sink * H9;
    cam.getWorldQuaternion(hA); hC.set(h.ox * u9, -sink * 2 * D * TH * h.z - h.oy * u9, -D).applyQuaternion(hA).add(cam.position);
    hQ.setFromEuler(eu.set(h.pitch, h.yaw, 0, "XYZ")).premultiply(hA); hA.copy(h.q).slerp(hQ, e); hP.copy(h.c).lerp(hC, e);
    hM.compose(hP, hA, h.s).multiply(hO.makeTranslation(0, -h.hh, 0)); h.at = hP.clone(); setHeld(h.t === 0 && !h.to ? h.home : hM);
    const V = Math.max(cam.position.distanceTo(h.at) + h.wide * .75 + .02, .2); cam.getWorldQuaternion(veil.quaternion); veil.position.set(0, 0, -V).applyQuaternion(veil.quaternion).add(cam.position); const vh = 2 * V * Math.tan(cam.fov * Math.PI / 360) * 1.3; veil.scale.set(vh * a, vh, 1); veil.updateMatrix(); veil.updateMatrixWorld(true); veil.material.opacity = .8 * e; veil.visible = e > 0;
    const n = items.indexOf(h.o); spots.setMatrixAt(n, hO.copy(h.spot).scale(hP.setScalar(Math.max(.001, 1 - e)))); spots.instanceMatrix.needsUpdate = true;
    if (h.t !== was && (h.t === 1 || h.t === 0)) shade9(); if (h.t === 0 && !h.to) { veil.visible = false; held = null; }
    if (busy9()) dirty = Math.max(dirty, 2);
  }
  let size8 = '', blank8 = false, rest8 = false, gone8 = 0;
  // on another page, or with the app closed, the room gives its big work screens back; the next drawing makes them again
  function free8() { if (rest8 || enter < 1 || B) return; rest8 = true; for (const t of [comp.renderTarget1, comp.renderTarget2, mir.rt, halo8.renderTargetBright, ...halo8.renderTargetsHorizontal, ...halo8.renderTargetsVertical]) t.dispose(); }
  // painted again before anyone sees it:      // a new size empties the canvas, so it is painted again before anyone sees it
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; ratio = Math.min(devicePixelRatio || 1, B ? [2, 1.5, 1.15, .85][q8] : 2); if (ao) ao.enabled = q8 < 2; const k8 = w + 'x' + h + 'x' + ratio; if (k8 === size8) { dirty = 3; return; } size8 = k8;
    blank8 = true; gl.setPixelRatio(ratio); gl.setSize(w, h); comp.setPixelRatio(ratio); comp.setSize(w, h); cam.aspect = w / h; mir.rt.setSize(w * ratio / (B ? 1.6 + .4 * q8 : 3) | 0, h * ratio / (B ? 1.6 + .4 * q8 : 3) | 0); mir.res.value.set(Math.floor(w * ratio), Math.floor(h * ratio));
    const half = 49 * Math.PI / 180; base = Math.max(46, Math.min(73, 2 * Math.atan(Math.tan(half) / cam.aspect) * 180 / Math.PI)); const hf = Math.atan(Math.tan(base * Math.PI / 360) * cam.aspect); maxYaw = Math.max(.06, half - hf + .02);
    yaw = yawGoal = clamp(yaw, -maxYaw, maxYaw); aim(); if (first) { eye.copy(want.eye); look.yaw = want.yaw; look.pitch = want.pitch; look.fov = want.fov; first = false; }
  }
  let ratio = 1, first = true, hover = null, enter = intro ? 0 : 1, swallow = false;
  const shine = new THREE.PointLight("#fff3dc", 0, 1.1, 1.6); scene.add(shine);
  const from = new THREE.Vector3(0, 1.4, 7.5), v = new THREE.Vector3();
  // the trophy being pointed at gets a little extra light and its label
  function point(o) { if (o === hover) return; hover = o; dirty = 3; if (o) shine.position.set(o.x, o.y + o.h + .06, o.z + .3).applyMatrix4(seats[o.i]); shine.intensity = o ? .55 : 0; if (!o) onPoint(null); }
  function place() { if (held && held.at) { const w = stage.clientWidth, h = stage.clientHeight; if (held.t < .6 || held.z > 1.06) { onPoint(null); return null; } v.copy(held.at).project(cam); const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; let tall = held.o.h * h / (2 * TH * held.at.distanceTo(cam.position)) * 1.04;
      if (held.o.type === "champion") { let top = y; for (let k = 0; k < 8; k++) { v.set(Math.cos(k * .7854) * .148, held.hh * 2 , Math.sin(k * .7854) * .148).applyMatrix4(cup9 && cup9.visible ? (cup9.getMatrixAt(0, hT), hT) : held.home).project(cam); top = Math.min(top, (1 - v.y) / 2 * h); } tall = (y - top) * 2 + 24; }
      return onPoint(held.o, x, y, tall, true); } const o = hover || item; if (!o) { onPoint(null); return null; } const w = stage.clientWidth, h = stage.clientHeight; v.copy(o.pos).project(cam); const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h; return onPoint(o, x, y, o.h * h / (2 * Math.tan(cam.fov * Math.PI / 360) * Math.max(.1, cam.position.distanceTo(o.pos)))); }
  // panes: the trophy label plus any glass bars the page asks for; rectangles in stage pixels
  let fadeNow = foot() ? 165 : 0;
  function lens(tipBox, dt) {
    const u = glass.uniforms, H = stage.clientHeight, list = [tipBox, ...(enter >= 1 ? panes() : [])]; let any = false;
    u.res.value.set(stage.clientWidth * ratio, H * ratio); u.px.value = ratio;
    for (let i = 0; i < 4; i++) { const b = list[i]; if (!b) { u.amts.value[i] = 0; continue; } any = true; u.rad.value[i] = b.r || 24; u.box.value[i].set((b.x + b.w / 2) * ratio, (H - b.y - b.h / 2) * ratio, b.w / 2 * ratio, b.h / 2 * ratio);
      u.amts.value[i] = calm ? 1 : Math.min(1, u.amts.value[i] + Math.max(dt, .016) * 7); if (u.amts.value[i] < 1) dirty = Math.max(dirty, 2); }
    const f = foot() ? (open < 0 ? 165 : 96) : 0; fadeNow += (f - fadeNow) * (calm || !dt ? 1 : 1 - Math.exp(-dt * 5)); u.fade.value = fadeNow * ratio; glass.enabled = any || fadeNow > 1;
  }
  // entrance: the room lights come up together while the camera glides in
  function skip() { if (enter >= 1) return false; enter = 1; gl.toneMappingExposure = 1; dirty = 3; onReady(); return true; }
  if (intro) { gl.toneMappingExposure = .02; ["pointerdown", "keydown", "wheel"].forEach(n => addEventListener(n, () => { if (skip() && n === "pointerdown") swallow = true; }, { once: true, passive: true, capture: true })); } else onReady();
  let n8 = 0, sum8 = 0, last8 = 0;
  function pace8(real) {
    const now = performance.now(), run = now - last8 < 250; last8 = now; if (!run || real > .4) { n8 = sum8 = 0; return; } if (++n8 <= 12) return; sum8 += real; if (n8 < 42) return;
    const avg = sum8 / 30; n8 = sum8 = 0; if (avg > .0265 && q8 < 3) { q8 = Math.min(3, q8 + (avg > .06 ? 2 : 1)); try { sessionStorage.setItem("jb-gfx", q8); } catch {} size8 = ""; resize(); dirty = 3; }
  }
  function draw(dt, real = dt) {
    if (enter < 1) {
      enter = Math.min(1, enter + Math.min(.12, real) / 2.1); const s = enter * 2.1, e = 1 - Math.pow(1 - enter, 3);
      gl.toneMappingExposure = s < .2 ? .02 : s < .34 ? .02 + (s - .2) * 3 : s < .46 ? .26 : Math.min(1, .26 + Math.pow((s - .46) / .8, 1.5) * .74);
      eye.lerpVectors(from, want.eye, e); look.yaw = want.yaw; look.pitch = .14 + (want.pitch - .14) * e; look.fov = want.fov; dirty = 3; if (enter >= 1) { enter = .999; skip(); }
    }
    // keep gliding after a swipe, then come to rest on a locker
    let sliding = false;
    if (!down && !pinch && open >= 0 && Math.abs(goal - pos) > .0004) { pos += (goal - pos) * (calm ? 1 : 1 - Math.exp(-dt * rate)); sliding = true; face(Math.round(pos)); aim(); }
    if (!down && !pinch && open < 0 && Math.abs(yawGoal - yaw) > .0002) { yaw += (yawGoal - yaw) * (calm ? 1 : 1 - Math.exp(-dt * 4)); sliding = true; aim(); }
    if (near && !down && !pinch && Math.hypot(near.gx - near.x, near.gy - near.y) > .0004) { const e = calm ? 1 : 1 - Math.exp(-dt * 5); near.x += (near.gx - near.x) * e; near.y += (near.gy - near.y) * e; sliding = true; closest(); aim(); }
    if (busy9()) dirty = Math.max(dirty, 2);
    if (!sliding) fast = Math.max(0, fast - dt * 3);
    lights8(dt); rig8(dt); const x0 = eye.x, y0 = eye.y, z0 = eye.z;
    if (glideT) {
      const g = glideT; if (g.hold > 0) g.hold -= dt; else g.t = Math.min(1, g.t + dt / g.len); const e = g.soft ? 1 - (1 - g.t) ** 3 : g.t < .5 ? 4 * g.t ** 3 : 1 - (2 - 2 * g.t) ** 3 / 2;
      eye.lerpVectors(g.eye, want.eye, e); look.yaw = g.yaw + spin(want.yaw - g.yaw) * e; look.pitch = g.pitch + (want.pitch - g.pitch) * e; look.fov = g.fov + (want.fov - g.fov) * e; dirty = 3; if (into && !into.told && g.t >= .92) { into.told = 1; into.done(); } if (g.t >= 1) glideT = null;
    }
    const k = calm ? 1 : 1 - Math.exp(-dt * (pinch ? 7 : down && moved ? 22 : 4.4 + 16 * fast)), dy = spin(want.yaw - look.yaw), gap = eye.distanceTo(want.eye) + Math.abs(dy) + Math.abs(want.pitch - look.pitch) + Math.abs(want.fov - look.fov) * .02;
    if (gap < .0006 && dirty <= 0) { speed = 0; return; } dirty--;
    if (!glideT) eye.lerp(want.eye, k), look.yaw += dy * k; if (!glideT) look.pitch += (want.pitch - look.pitch) * k, look.fov += (want.fov - look.fov) * k;
    speed = Math.hypot(eye.x - x0, eye.y - y0, eye.z - z0) / Math.max(dt, .001);
    cam.position.copy(eye); cam.rotation.set(look.pitch, -look.yaw, 0, "YXZ"); cam.fov = look.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); hand(dt); dim8(); lens(place(), dt); if (open < 0 || pull || glideT || rest8) mirror(); rest8 = false; if (!B) { comp.readBuffer = comp.renderTarget2; comp.writeBuffer = comp.renderTarget1; } comp.render(dt); blank8 = false; if (B) pace8(real); if (blank8) comp.render(0), blank8 = false;
  }
  // changing zoom level is a timed glide that eases in and out, however fast the pinch or scroll that set it off
  let glideT = null, speed = 0; const level = () => open < 0 ? 0 : near ? 2 : 1;
  function glide(out) { fast = 0; if (calm || enter < 1) return; const gap = eye.distanceTo(want.eye); glideT = { t: 0, soft: speed > 2, len: clamp(.45 + gap * .16, .6, out ? 1.3 : 1.05), eye: eye.clone(), yaw: look.yaw, pitch: look.pitch, fov: look.fov }; dirty = 3; }
  let told = -1, fast = 0, pinch = null;
  function face(i) { open = i; if (i !== told) { told = i; point(null); plate(null); onOpen(i); } }
  function openAt(i, it = null) {
    drop(); const from = open, was = level(); pull = 0; item = it; near = it && { i, x: it.x, y: midY(it), gx: it.x, gy: midY(it) };
    if (i < 0) { if (from >= 0) yaw = yawGoal = clamp(ang(pos) * .8, -maxYaw, maxYaw); face(-1); }
    else if (from < 0 || it) { pos = goal = i; face(i); } else { goal = i; rate = 4.6; if (Math.abs(goal - pos) < .001) face(i); }
    aim(); if (level() !== was) glide(level() < was); else glideT = null;
  }

  /* one finger or the mouse: slide along the lockers, tap to go in.  two fingers or the scroll wheel: zoom. */
  const el = gl.domElement, ray = new THREE.Raycaster(); el.style.touchAction = "none";
  const hit = e => { const r = el.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam); return ray.ray; };
  const along = q => { const a = q.direction.x ** 2 + q.direction.z ** 2, b = q.origin.x * q.direction.x + q.origin.z * q.direction.z, c = q.origin.x ** 2 + q.origin.z ** 2 - R * R, s = b * b - a * c; if (s < 0) return null; const p = q.at((-b + Math.sqrt(s)) / a, new THREE.Vector3()); return { at: Math.atan2(p.x, -p.z) / STEP + (N - 1) / 2, y: p.y }; };
  const which = q => { const p = along(q), i = p && p.y > 0 && p.y < 3.3 ? Math.round(p.at) : -1; return i >= 0 && i < N ? i : -1; };
  const named = q => { const p = open >= 0 && !near && along(q); return !!p && Math.round(p.at) === open && p.y > 2.34 && p.y < 3; };      // the open locker's name screen
  const pick = q => { let best = null, near = 1; for (const o of items) if (open < 0 || o.i === open) { const s = q.distanceToPoint(o.pos) / (o.h * .52); if (s < near) { near = s; best = o; } } return best; };
  let bright = -1; function plate(i) { const n = i == null ? -1 : i; if (n === bright) return; if (bright >= 0) plates[bright].material.color.setScalar(1.12); bright = n; if (n >= 0) plates[n].material.color.setScalar(1.55); dirty = 3; }
  const perLocker = () => (open < 0 ? 1 : W / (2 * lockerDist() * Math.tan(20 * Math.PI / 180)) * stage.clientHeight);       // screen pixels between two lockers
  const slide = px => {                               // px: how far the content is pushed, to the right positive
    if (open < 0) { yaw = yawGoal = clamp(yaw - px / stage.clientHeight * look.fov * Math.PI / 180 * 1.15, -maxYaw, maxYaw); }
    else { let n = pos - px / perLocker(); if (n < 0 || n > N - 1) n = pos - px / perLocker() * .3; pos = goal = clamp(n, -.35, N - .65); face(clamp(Math.round(pos), 0, N - 1)); }
    fast = 1; aim();
  };
  const settle = v => {                               // v: speed of the content when let go, in pixels per second
    if (open < 0) { yawGoal = clamp(yaw - v * .28 / stage.clientHeight * look.fov * Math.PI / 180 * 1.15, -maxYaw, maxYaw); return; }
    const s = clamp(-v / perLocker(), -6, 6), far = pos + s * .5; let g = Math.round(far); if (Math.abs(s) > .7 && g === Math.round(pos) && Math.sign(g - pos) !== Math.sign(s)) g += Math.sign(s);
    goal = clamp(g, 0, N - 1); rate = clamp(Math.abs(s / ((goal - pos) || 1)), 3.2, 7);
  };
  const letGo = () => { if (pull > .3) { if (open < 0) openAt(pullTo); else if (near) openAt(open); else openAt(-1); } else if (pull) { pull = 0; aim(); glide(false); } };
  const zoomBy = (z, x, y) => {                       // z > 0 zooms in
    if (open < 0) { if (!pull) { const i = which(hit({ clientX: x, clientY: y })); pullTo = i < 0 ? clamp(Math.round(yaw / STEP + (N - 1) / 2), 0, N - 1) : i; } pull = clamp(pull + z, 0, 1); } else pull = clamp(pull - z, 0, 1);
    point(null); plate(null); glideT = null; fast = 1; aim();
  };

  const touches = new Map(); let trail = [];
  const spread = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  el.addEventListener("pointerleave", () => { if (!down) { point(null); plate(null); } });
  el.addEventListener("pointerdown", e => {
    if (e.button) return; if (swallow) { swallow = false; return; } touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture(e.pointerId);
    if (touches.size === 2) { pinch = spread(); down = null; return; }
    if (touches.size === 1) { if (held) { held.auto = false; held.vy = held.vp = held.due = 0; } down = { x: e.clientX, y: e.clientY, last: e.clientX, lastY: e.clientY }; if (near) { near.gx = near.x; near.gy = near.y; } moved = false; trail = [[e.timeStamp, e.clientX, e.clientY]]; goal = pos; yawGoal = yaw; }
  });
  el.addEventListener("pointermove", e => {
    const t = touches.get(e.pointerId);
    if (!t) { if (held) { el.style.cursor = "grab"; return; } if (e.pointerType === "mouse" && enter >= 1) { const q = hit(e), o = open < 0 ? null : pick(q), n = !o && named(q); point(o); plate(n ? open : null); el.style.cursor = o || n || which(q) !== open ? "pointer" : "grab"; } return; }
    t.x = e.clientX; t.y = e.clientY;
    if (pinch && touches.size === 2) { const s = spread(), z = Math.log(s.d / pinch.d) * 1.1; if (!pinch.from) pinch.from = { x: s.x, y: s.y }; pinch.d = s.d; if (held) { if (held.zt <= 1 && z < 0 && !pinch.big) { if ((pinch.sum = (pinch.sum || 0) + z) < -.18) drop(); } else { pinch.big = 1; pinch.sum = 0; zoom9(Math.exp(z / 1.1), s.x, s.y, s.x - (pinch.px ?? s.x), s.y - (pinch.py ?? s.y)); } pinch.px = s.x; pinch.py = s.y; return; } zoomBy(z, pinch.from.x, pinch.from.y); return; }
    if (!down) return; const mx = e.clientX - down.x, my = e.clientY - down.y, far = near ? Math.hypot(mx, my) : Math.abs(mx); if (!moved && far > 7) { moved = true; glideT = null; down.last = down.x + mx / far * 7; down.lastY = down.y + my / far * 7; el.style.cursor = "grabbing"; point(null); plate(null); }
    if (moved) { if (held) turn(e.clientX - down.last, e.clientY - down.lastY); else if (near) pan(e.clientX - down.last, e.clientY - down.lastY); else slide(e.clientX - down.last); down.last = e.clientX; down.lastY = e.clientY; trail.push([e.timeStamp, e.clientX, e.clientY]); while (trail.length > 2 && e.timeStamp - trail[0][0] > 90) trail.shift(); }
  });
  const upFn = e => {
    if (!touches.delete(e.pointerId)) return;
    if (pinch) { if (touches.size < 2) { pinch = null; letGo(); if (open >= 0) goal = clamp(Math.round(pos), 0, N - 1); } return; }
    if (!down) return; const was = down; down = null;
    if (moved) { const [t0, x0, y0] = trail[0], [t1, x1, y1] = trail[trail.length - 1], s = e.timeStamp - t1 > 90 || t1 === t0 ? 0 : 1000 / (t1 - t0); if (held) { const k = 5.4 / Math.min(stage.clientWidth, 760) / held.z; held.vy = clamp((x1 - x0) * s * k, -14, 14); held.vp = clamp((y1 - y0) * s * k * .5, -3, 3); dirty = 3; } else if (near) drift((x1 - x0) * s, (y1 - y0) * s); else settle((x1 - x0) * s); el.style.cursor = "grab"; return; }
    goal = clamp(Math.round(goal), 0, N - 1); if (e.type === "pointercancel" || Math.abs(e.clientY - was.y) > 12) return;
    if (held) { drop(); return; }
    const q = hit(e), best = pick(q);
    if (open < 0) { const i = which(q); if (i >= 0) openAt(i); return; }
    if (named(q)) { onName(open); return; }
    if (best && near) lift(best); else if (best) openAt(open, best); else if (near) openAt(open); else { const i = which(q); if (i !== open) openAt(i); }
  };
  el.addEventListener("pointerup", upFn); el.addEventListener("pointercancel", upFn);
  // mouse wheel and trackpad: sideways slides, up and down (or a pinch) zooms
  let rest = 0, wheelAt = 0, cool = 0, lastWheel = 0, clicky = false;
  el.addEventListener("wheel", e => {
    e.preventDefault(); if (enter < 1) return; const u = e.deltaMode ? 24 : 1, dx = e.deltaX * u, dy = e.deltaY * u, now = performance.now(); clearTimeout(rest);
    if (held) { if (e.ctrlKey || Math.abs(dy) > Math.abs(dx) * 1.6) { const q = e.ctrlKey ? dy * 8 : dy, fresh = now - lastWheel > 450; lastWheel = now; if (q < 0 || held.zt > 1) { held.out9 = 0; zoom9(Math.exp(-clamp(q, -160, 160) * .0022), e.clientX, e.clientY); } else { if (fresh) held.out9 = 1; if (held.out9 && q > (e.ctrlKey ? 8 : 4) && (held.sum9 = (fresh ? 0 : held.sum9 || 0) + q) > 40) { drop(); cool = now + 500; } } } else { turn(-dx * .8, 0); held.vy = 0; } return; }
    // zoomed in, a trackpad swipe moves around the case; a mouse wheel (big even clicks) still zooms
    if (now - lastWheel > 220) clicky = Math.abs(dy) >= 100 && !dx || e.deltaMode === 1; lastWheel = now;
    if (near && !e.ctrlKey && !clicky && now >= cool) { glideT = null; pan(-dx, -dy); rest = setTimeout(() => near && drift(0, 0), 110); return; }
    if (!e.ctrlKey && Math.abs(dx) > Math.abs(dy)) { slide(-dx); rest = setTimeout(() => { goal = open < 0 ? goal : clamp(Math.round(pos), 0, N - 1); rate = 6; dirty = 3; }, 110); wheelAt = now; return; }
    if (now - wheelAt < 160 || now < cool && now - (cool - 420) < 420) return;            // ignore the tail of a sideways swipe or of the last zoom
    zoomBy(-clamp(dy, -90, 90) * (e.ctrlKey ? .014 : .0045), e.clientX, e.clientY); fast = .12;
    if (pull >= .38) { cool = now + 420; letGo(); } else rest = setTimeout(letGo, 170);
  }, { passive: false });

  // photograph the finished room once so the metal and glass reflect it
  { const rt = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(.1, 40, rt); cc.position.set(0, 1.9, -3); scene.add(cc); const tm = gl.toneMapping; gl.toneMapping = THREE.NoToneMapping; cc.update(gl, scene); gl.toneMapping = tm; scene.environment = pm.fromCubemap(rt.texture).texture; scene.environmentIntensity = 1.35; gl.shadowMap.autoUpdate = false; if (B) key.shadow.autoUpdate = false; rt.dispose(); env0.dispose(); pm.dispose(); }
  for (const c of [...ALL8]) if (!USE8.has(c)) { c.width = c.height = 0; ALL8.delete(c); }

  let live = true, seen = true, last = 0; new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) dirty = 3; }).observe(stage); new ResizeObserver(() => { resize(); if (blank8 && live && enter >= 1 && stage.clientWidth) draw(.001); }).observe(stage); resize();
  // the app was closed or left in the middle of a touch: the finger's end never arrives, so let go of everything, and make sure the drawing goes on
  let run8 = 0, beat8 = performance.now(), bars8 = "", lost8 = false;
  function reset8() { touches.clear(); down = pinch = null; moved = swallow = false; if (pull) letGo(); if (open >= 0) goal = clamp(Math.round(goal), 0, N - 1); el.style.cursor = "grab"; dirty = 4; }
  function redo8() { try { const k = +sessionStorage.getItem("jb-redo") || 0; if (Date.now() - k < 20000) return; sessionStorage.setItem("jb-redo", Date.now()); } catch { return; } location.reload(); }
  function back8() { if (!live) return; if (document.hidden) { reset8(); free8(); return; } reset8(); const r = stage.getBoundingClientRect(); if (r.width) seen = r.bottom > 0 && r.top < innerHeight; resize(); if (performance.now() - beat8 > 400) loop(performance.now(), ++run8); setTimeout(() => { dirty = Math.max(dirty, 3); if (gl.getContext().isContextLost()) lost8 = true; }, 700); }
  document.addEventListener("visibilitychange", back8); addEventListener("pageshow", back8); addEventListener("pagehide", reset8); el.addEventListener("webglcontextrestored", () => { lost8 = true; });
  setInterval(() => { if (!live || document.hidden) return; if (lost8 && stage.clientWidth) { lost8 = false; redo8(); } if (performance.now() - beat8 > 1500) loop(performance.now(), ++run8); }, 1000);
  function loop(t, id) { if (!live || id !== run8) return; requestAnimationFrame(n => loop(n, id)); beat8 = performance.now(); if (stage.clientWidth) gone8 = 0; else if (!gone8) gone8 = beat8; else if (beat8 - gone8 > 500) free8(); if (seen && dirty <= 0 && !document.hidden && stage.clientWidth) { const k = panes().map(b => [b.x, b.y, b.w, b.h].map(Math.round)).join("|"); if (k !== bars8) { bars8 = k; dirty = 2; } } const real = Math.max(0, (t - last) / 1000) || .016; last = t; if (seen && !document.hidden && stage.clientWidth) draw(Math.min(.05, real), real); }
  loop(performance.now(), run8);
  // into: fly to the picture on a name screen so that it lands on the page at (x, y), h pixels tall. outof: put the camera back in front of the locker, unseen
  function intoFace(i, x, y, h, done) {
    drop();
    const r = el.getBoundingClientRect(), k = h / .578, d = r.height / (k * 2 * TH), w = W - .16; point(null); plate(null); item = null; pull = 0; pos = goal = i;
    into = { eye: new THREE.Vector3((186 - 600) / 1200 * w - (x - r.left - r.width / 2) / k, 2.67 + (y - r.top - r.height / 2) / k, .004 + d).applyMatrix4(seats[i]), yaw: ang(i), done };
    aim(); glideT = { t: 0, soft: false, len: .95, eye: eye.clone(), yaw: look.yaw, pitch: look.pitch, fov: look.fov };
  }
  function outof() { if (!into) return; into = null; glideT = null; aim(); eye.copy(want.eye); look.yaw = want.yaw; look.pitch = want.pitch; look.fov = want.fov; }
  // pull: start right at the picture on name screen i, as the page has it, wait a breath, then glide out to the whole room
  function pullOut(i, x, y, h) {
    intoFace(i, x, y, h, () => {}); eye.copy(into.eye); look.yaw = into.yaw; look.pitch = 0; look.fov = 40; into = null; glideT = null; near = null; open = told = i;
    openAt(-1); snap8 = true; lights8(1); rig8(1); snap8 = false; yaw = yawGoal = 0; aim(); glideT = { t: 0, hold: 3, soft: false, len: 1.35, eye: eye.clone(), yaw: look.yaw, pitch: 0, fov: 40 }; dirty = 3;
  }
  const api = { drop, turn, zoom: zoom9, flick(v) { if (held) { held.auto = false; held.vy = v; dirty = 3; } }, get held() { return held && { key: held.o.key, t: held.t, yaw: held.yaw, pitch: held.pitch, z: held.z, ox: held.ox, oy: held.oy }; }, get gfx() { return { bold: B, q: q8, lit: rv, at: rp }; },  wake() { dirty = 4; if (glideT && glideT.hold) glideT.hold = 0; }, pull: pullOut, into: intoFace, outof, sign: i => { const w = W - .16, r = el.getBoundingClientRect(), q = (x, y) => { v.set((x - 600) / 1200 * w, 2.67 + (200 - y) / 400 * .578, .004).applyMatrix4(seats[i]).project(cam); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }, a = q(0, 0), b = q(372, 400); return [...a, b[0] - a[0], b[1] - a[1]]; }, center() { if (open >= 0) openAt(-1); yaw = yawGoal = 0; aim(); }, open: openAt, step(d) { openAt(open < 0 ? (d > 0 ? 0 : N - 1) : clamp(Math.round(goal) + d, 0, N - 1)); }, point(key) { point(key && items.find(o => o.i === open && o.key === key) || null); }, draw, stop() { live = false; }, spot: (i, y) => { v.set(CASE.x, y, 0).applyMatrix4(seats[i]).project(cam); return v.z > 1 ? null : [(v.x + 1) / 2 * stage.clientWidth, (1 - v.y) / 2 * stage.clientHeight]; }, get lights() { return lit8.map(v => +v.toFixed(2)); }, get index() { return open; }, get at() { return pos; }, get cam() { return [eye.z, look.fov]; }, get near() { return near && { x: near.x, y: near.y, label: item && item.key }; }, where: key => { const o = items.find(o => o.i === open && o.key === key), r = el.getBoundingClientRect(); v.copy(o.pos).project(cam); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; } };
  return api;
}
