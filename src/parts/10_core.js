/* ============================= 基本工具 ============================= */
let _seed = 20270101;
function rand(){ _seed = (_seed * 1664525 + 1013904223) >>> 0; return _seed / 4294967296; }
function pick(a){ return a[Math.floor(rand() * a.length)]; }
function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }
function lerp(a,b,t){ return a + (b-a)*t; }
function smoothstep(a,b,x){ const t = clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); }
function damp(cur, target, rate, dt){ return lerp(cur, target, 1 - Math.exp(-rate*dt)); }
function dampAngle(cur, target, rate, dt){
  let d = target - cur;
  while(d > Math.PI) d -= Math.PI*2;
  while(d < -Math.PI) d += Math.PI*2;
  return cur + d * (1 - Math.exp(-rate*dt));
}
/* Toon 材質（參考 konbini / sakura-town 的 cel 風格）：4 階漸層 + 墨線描邊 */
const _toonRampData = new Uint8Array([112,112,112,255, 176,176,176,255, 228,228,228,255, 252,252,252,255]);
const TOON_RAMP = new THREE.DataTexture(_toonRampData, 4, 1, THREE.RGBAFormat);
TOON_RAMP.minFilter = TOON_RAMP.magFilter = THREE.NearestFilter;
TOON_RAMP.needsUpdate = true;
const matCache = new Map();
function mat(color, rough = 0.85, metal = 0.0){
  const key = color + '|' + rough + '|' + metal;
  if(!matCache.has(key)) matCache.set(key, new THREE.MeshToonMaterial({ color, gradientMap: TOON_RAMP }));
  return matCache.get(key);
}
const inkMat = new THREE.LineBasicMaterial({ color: 0x1a2431, transparent: true, opacity: 0.5 });
function ink(mesh, threshold = 32){
  if(!mesh || !mesh.geometry) return null;
  const l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, threshold), inkMat);
  l.renderOrder = 2; mesh.add(l); return l;
}
function box(parent, w,h,d, material, x,y,z, ry = 0){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  m.position.set(x,y,z); m.rotation.y = ry;
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function rbox(parent, w,h,d, r, material, x,y,z, ry = 0){
  const m = new THREE.Mesh(new RoundedBoxGeometry(w,h,d, 3, Math.min(r, Math.min(w,h,d)/2 - 0.001)), material);
  m.position.set(x,y,z); m.rotation.y = ry;
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function cyl(parent, rt,rb,h, material, x,y,z, seg = 14){
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg), material);
  m.position.set(x,y,z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function tubeBetween(parent, a, b, r, material){
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), material);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), dir.normalize());
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function lathe(parent, points, material, seg = 18){
  const pts = points.map(p => new THREE.Vector2(Math.max(p[0], 0.001), p[1]));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, seg), material);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function canvasTex(w, h, draw, repeat = false){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if(repeat){ t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function speckle(g, w, h, n, colors, aMax = 0.16, sMax = 3){
  for(let i=0;i<n;i++){
    g.fillStyle = pick(colors);
    g.globalAlpha = rand()*aMax;
    g.fillRect(rand()*w, rand()*h, 1+rand()*sMax, 1+rand()*sMax);
  }
  g.globalAlpha = 1;
}
function cutPuddles(g, w, h, count, strength = 0.72){
  g.save(); g.globalCompositeOperation = 'destination-out';
  for(let i=0;i<count;i++){
    const x = rand()*w, y = rand()*h, rx = 26 + rand()*80, ry = rx * (0.3 + rand()*0.3);
    const gr = g.createRadialGradient(x, y, 0, x, y, rx);
    gr.addColorStop(0, `rgba(0,0,0,${strength})`);
    gr.addColorStop(0.72, `rgba(0,0,0,${strength*0.65})`);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.save(); g.translate(x, y); g.scale(1, ry/rx); g.beginPath(); g.arc(0,0,rx,0,Math.PI*2); g.fill(); g.restore();
  }
  g.restore();
}

/* ============================= 渲染器 / 後製 ============================= */
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a1828, 0.012);

const camera = new THREE.PerspectiveCamera(46, window.innerWidth/window.innerHeight, 0.08, 420);
camera.position.set(8, 6, 14);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.enablePan = true; controls.screenSpacePanning = true;
controls.panSpeed = 0.9; controls.rotateSpeed = 0.7; controls.zoomSpeed = 0.9;
controls.minDistance = 0.4; controls.maxDistance = 160;
controls.maxPolarAngle = Math.PI * 0.85;
controls.target.set(0, 1.2, 3);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.34, 0.55, 0.82);
composer.addPass(bloomPass);
const gradePass = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uVig: { value: 0.42 }, uSat: { value: 1.08 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uVig; uniform float uSat; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 p = vUv - 0.5;
      float v = 1.0 - dot(p,p) * uVig * 2.0;
      c.rgb *= clamp(v, 0.0, 1.15);
      float l = dot(c.rgb, vec3(0.2126,0.7152,0.0722));
      c.rgb = mix(vec3(l), c.rgb, uSat);
      gl_FragColor = vec4(max(c.rgb, 0.0), 1.0);
    }`
});
composer.addPass(gradePass);
composer.addPass(new OutputPass());

/* ============================= 燈光與共享登錄表 ============================= */
const hemi = new THREE.HemisphereLight(0x6f96c4, 0x101820, 0.5);
scene.add(hemi);
const sunLight = new THREE.DirectionalLight(0x9fb9e0, 0.55);
sunLight.position.set(-12, 20, 8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -34; sunLight.shadow.camera.right = 34;
sunLight.shadow.camera.top = 30; sunLight.shadow.camera.bottom = -30;
sunLight.shadow.camera.far = 90; sunLight.shadow.bias = -0.0004;
sunLight.shadow.camera.updateProjectionMatrix();
scene.add(sunLight);
sunLight.target.position.set(0, 0, 0); scene.add(sunLight.target);

const interiorLights = [];   // { light, base }
const lampLights = [];       // { light, base }
const emissiveMats = [];     // { mat, base }
const wetOverlays = [];      // { mat, base, dry }
const envHooks = [];         // (envCur, dt) => void
let reflectorRef = null;
let glassMatRef = null;

const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0xa8cdd8, transparent: true, opacity: 0.17, roughness: 0.05, metalness: 0,
  side: THREE.DoubleSide, depthWrite: false
});
glassMatRef = glassMat;

function registerInteriorLight(light, base){ interiorLights.push({ light, base }); return light; }
function registerLampLight(light, base){ lampLights.push({ light, base }); return light; }
function addInteriorPoint(parent, color, base, dist, x, y, z){
  const l = new THREE.PointLight(color, base, dist, 2);
  l.position.set(x, y, z); parent.add(l);
  registerInteriorLight(l, base); return l;
}
function emissiveMat(tex, base, opts = {}){
  const m = new THREE.MeshToonMaterial(Object.assign({
    map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: base,
    gradientMap: TOON_RAMP
  }, opts));
  emissiveMats.push({ mat: m, base });
  return m;
}
function planeMesh(parent, w, h, material, x, y, z, ry = 0, rx = 0){
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z); m.rotation.y = ry; m.rotation.x = rx;
  parent.add(m); return m;
}
