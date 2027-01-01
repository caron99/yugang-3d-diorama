/* ============================= 人物：動漫 toon 風格（斜坡肩頸、手繪瀏海貼圖、verlet 物理長髮、IK 步態） ============================= */
const toonGrad = makeToonGradient([128, 196, 248]);
function toonMat(color, opts = {}){ return new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: toonGrad }, opts)); }
const skinMatT = toonMat(0xffdcc4);
const hairMatT = toonMat(0x7a4526), hairMatT2 = toonMat(0x8f552f);
const shirtMatT = toonMat(0xf8f6f0), shortsMatT = toonMat(0x1c1f24);
const shoeMatT = toonMat(0xf4f1ea), soleMatT = toonMat(0x262a30), sockMatT = toonMat(0xf8f6f1);
const strapMatT = toonMat(0x43474e);

function faceTexture(){
  return canvasTex(512, 512, (g,w,h)=>{
    g.clearRect(0,0,w,h);
    const cx = w/2;
    // 腮紅
    for(const bx of [0.225, 0.775]){
      const gr = g.createRadialGradient(bx*w, 0.745*h, 2, bx*w, 0.745*h, 56);
      gr.addColorStop(0,'rgba(246,140,136,0.5)'); gr.addColorStop(1,'rgba(246,140,136,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(bx*w, 0.745*h, 56, 0, Math.PI*2); g.fill();
    }
    // 眉毛（細彎）
    g.strokeStyle = 'rgba(96,58,34,0.92)'; g.lineWidth = 6; g.lineCap = 'round';
    for(const ex of [0.355, 0.645]){
      g.beginPath(); g.moveTo((ex-0.055)*w, 0.535*h); g.quadraticCurveTo(ex*w, 0.508*h, (ex+0.055)*w, 0.53*h); g.stroke();
    }
    // 動漫大眼
    for(const ex of [0.355, 0.645]){
      const ex0 = ex*w, ey0 = 0.635*h;
      g.save(); g.translate(ex0, ey0);
      // 眼白
      g.beginPath(); g.ellipse(0, 0, 44, 50, 0, 0, Math.PI*2); g.fillStyle = '#fffdfa'; g.fill();
      // 虹膜
      const ig = g.createLinearGradient(0, -46, 0, 46);
      ig.addColorStop(0, '#5a2f18'); ig.addColorStop(0.45, '#9a5628'); ig.addColorStop(0.8, '#d49450'); ig.addColorStop(1, '#f0bd7c');
      g.beginPath(); g.ellipse(0, 3, 35, 45, 0, 0, Math.PI*2); g.fillStyle = ig; g.fill();
      g.strokeStyle = 'rgba(46,24,12,0.9)'; g.lineWidth = 4; g.stroke();
      // 瞳孔
      g.beginPath(); g.ellipse(0, 1, 15, 23, 0, 0, Math.PI*2); g.fillStyle = '#2a120a'; g.fill();
      // 下半虹膜反光
      g.beginPath(); g.ellipse(0, 24, 18, 10, 0, 0, Math.PI*2); g.fillStyle = 'rgba(255,214,150,0.55)'; g.fill();
      // 高光
      g.beginPath(); g.arc(-13, -17, 12, 0, Math.PI*2); g.fillStyle = '#ffffff'; g.fill();
      g.beginPath(); g.arc(13, 18, 6, 0, Math.PI*2); g.fillStyle = 'rgba(255,255,255,0.92)'; g.fill();
      g.beginPath(); g.arc(2, -28, 4, 0, Math.PI*2); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill();
      // 上睫毛粗線
      g.beginPath(); g.ellipse(0, -1, 47, 52, 0, Math.PI*1.03, Math.PI*1.97);
      g.strokeStyle = '#2a1610'; g.lineWidth = 14; g.stroke();
      // 外眼角睫毛
      const sg = ex < 0.5 ? -1 : 1;
      g.beginPath(); g.moveTo(sg*42, -14); g.lineTo(sg*60, -24); g.stroke();
      g.beginPath(); g.moveTo(sg*46, -4); g.lineTo(sg*60, -6); g.lineWidth = 7; g.stroke();
      // 下眼線
      g.beginPath(); g.ellipse(0, 2, 41, 47, 0, Math.PI*0.14, Math.PI*0.4);
      g.strokeStyle = 'rgba(96,52,34,0.6)'; g.lineWidth = 4; g.stroke();
      g.restore();
    }
    // 鼻子
    g.strokeStyle = 'rgba(176,116,86,0.75)'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx + 2, 0.742*h); g.lineTo(cx - 1, 0.766*h); g.stroke();
    // 嘴巴（溫柔微笑）
    g.strokeStyle = '#b85a50'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(cx - 24, 0.862*h); g.quadraticCurveTo(cx, 0.9*h, cx + 24, 0.862*h); g.stroke();
    g.strokeStyle = 'rgba(226,150,140,0.65)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(cx - 10, 0.896*h); g.quadraticCurveTo(cx, 0.905*h, cx + 10, 0.896*h); g.stroke();
  });
}

/* 手繪瀏海／側髮貼圖（透明底，貼在前額球殼上） */
function hairFrontTexture(){
  return canvasTex(1024, 1024, (g,w,h)=>{
    g.clearRect(0,0,w,h);
    const base = '#7a4526', dark = '#5e3319', light = '#a2643a', hi = '#c07b4a';
    // 髮片輪廓（尖束狀瀏海＋兩側垂髮）
    const P = [
      [0.00,0.00],[1.00,0.00],[1.00,0.74],[0.955,0.90],[0.90,0.84],[0.885,0.56],[0.845,0.40],
      [0.80,0.345],[0.765,0.415],[0.725,0.33],[0.675,0.43],[0.625,0.335],[0.575,0.455],
      [0.52,0.36],[0.48,0.46],[0.425,0.34],[0.375,0.43],[0.325,0.33],[0.27,0.41],[0.225,0.335],[0.165,0.40],[0.125,0.56],[0.11,0.84],[0.05,0.90],[0.00,0.74]
    ];
    g.beginPath();
    P.forEach(([x,y],i)=> i===0 ? g.moveTo(x*w, y*h) : g.lineTo(x*w, y*h));
    g.closePath();
    const gr = g.createLinearGradient(0,0,0,h*0.6);
    gr.addColorStop(0, '#8a502c'); gr.addColorStop(0.45, base); gr.addColorStop(1, dark);
    g.fillStyle = gr; g.fill();
    // 髮束分隔線（由頭頂往下）
    g.save(); g.clip();
    g.strokeStyle = 'rgba(50,26,12,0.55)'; g.lineWidth = 5; g.lineCap = 'round';
    const roots = [[0.50,0.0],[0.42,0.0],[0.58,0.0],[0.34,0.0],[0.66,0.0],[0.25,0.02],[0.76,0.02]];
    const tips = [[0.48,0.46],[0.375,0.43],[0.575,0.455],[0.27,0.41],[0.675,0.43],[0.165,0.40],[0.80,0.345]];
    roots.forEach((r,i)=>{
      const t = tips[i];
      g.beginPath(); g.moveTo(r[0]*w, r[1]*h); g.quadraticCurveTo((r[0]+t[0])*0.5*w + (i-3)*10, 0.2*h, t[0]*w, t[1]*h); g.stroke();
    });
    // 兩側垂髮內線
    for(const [x0,x1] of [[0.06,0.085],[0.94,0.915]]){
      g.beginPath(); g.moveTo(x0*w, 0.05*h); g.quadraticCurveTo((x0+x1)*0.5*w + (x0<0.5?-18:18), 0.5*h, x1*w, 0.9*h); g.stroke();
    }
    // 天使環高光
    g.strokeStyle = 'rgba(230,170,110,0.55)'; g.lineWidth = 22;
    g.beginPath(); g.moveTo(0.16*w, 0.24*h); g.quadraticCurveTo(0.5*w, 0.12*h, 0.84*w, 0.24*h); g.stroke();
    g.strokeStyle = 'rgba(255,225,180,0.35)'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(0.24*w, 0.235*h); g.quadraticCurveTo(0.5*w, 0.15*h, 0.76*w, 0.235*h); g.stroke();
    g.restore();
  });
}

function deformFaceGeometry(geo, r){
  const pos = geo.attributes.position;
  for(let i=0;i<pos.count;i++){
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const yn = y / r;
    if(yn < 0){ x *= 1 + yn*0.26; z *= 1 + yn*0.06; }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

const SHOW_CHARACTER = false; // 人物暫時隱藏（移動／自動門／攝影機邏輯仍保留）
const HIP_Y = 0.90;
const charRoot = new THREE.Group(); scene.add(charRoot);
const pelvis = new THREE.Group(); pelvis.position.y = HIP_Y; charRoot.add(pelvis);
lathe(pelvis, [[0.14,-0.085],[0.15,-0.03],[0.147,0.07],[0.138,0.12]], shortsMatT).scale.set(1.04, 1, 0.78);
const torso = new THREE.Group(); torso.position.y = 0.04; pelvis.add(torso);
const chestMesh = lathe(torso, [[0.158,-0.10],[0.166,-0.05],[0.16,0.02],[0.148,0.1],[0.136,0.2],[0.132,0.28],[0.14,0.35],[0.158,0.42],[0.15,0.47],[0.115,0.52],[0.07,0.555],[0.05,0.57]], shirtMatT);
chestMesh.scale.set(1.06, 1, 0.74);
// 衣擺
{
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.159, 0.012, 6, 24), shirtMatT);
  hem.rotation.x = Math.PI/2; hem.position.y = -0.10; hem.scale.set(1.04, 0.74, 1); torso.add(hem);
}
// 斜方肌／領口：把肩膀平滑收到脖子（消除頭插在身體上的感覺）
lathe(torso, [[0.172,0.405],[0.152,0.445],[0.112,0.487],[0.068,0.522],[0.05,0.56],[0.047,0.60]], shirtMatT).scale.set(1.02, 1, 0.72);
{
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.013, 8, 22), shirtMatT);
  collar.rotation.x = Math.PI/2; collar.position.y = 0.575; collar.scale.set(1, 0.8, 1); torso.add(collar);
}

/* ---- 頭（雞蛋形＋小下巴） ---- */
const headGroup = new THREE.Group(); headGroup.position.y = 0.545; torso.add(headGroup);
cyl(headGroup, 0.037, 0.042, 0.10, skinMatT, 0, -0.01, 0, 12);
const head = new THREE.Mesh(deformFaceGeometry(new THREE.SphereGeometry(0.112, 32, 26), 0.112), skinMatT);
head.position.y = 0.118; head.scale.set(0.93, 1.07, 0.97); head.castShadow = true; headGroup.add(head);
{
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10), skinMatT);
  chin.position.set(0, 0.03, 0.012); chin.scale.set(0.95, 0.82, 0.92); headGroup.add(chin);
}
const faceShell = new THREE.Mesh(
  deformFaceGeometry(new THREE.SphereGeometry(0.1143, 32, 24, Math.PI/2 - 0.78, 1.56, 0.62, 1.38), 0.1143),
  new THREE.MeshStandardMaterial({ map: faceTexture(), transparent: true, roughness: 0.8, depthWrite: false }));
faceShell.position.y = 0.118; faceShell.scale.set(0.93, 1.07, 0.97); faceShell.renderOrder = 3;
headGroup.add(faceShell);
for(const s of [-1, 1]){
  const ear = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), skinMatT);
  ear.position.set(s*0.106, 0.108, 0.0); ear.scale.set(0.5, 1, 0.8); headGroup.add(ear);
}
// 後腦／頭頂髮殼
const hairScale = new THREE.Vector3(0.95, 1.09, 1.0);
const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.121, 30, 22, Math.PI/2 + 0.72, Math.PI*2 - 1.44, 0, 2.08), hairMatT);
hairCap.position.y = 0.122; hairCap.scale.copy(hairScale); hairCap.castShadow = true; headGroup.add(hairCap);
{
  // 頭頂髮蓋（覆蓋頭頂到前額上方，與 3D 髮束銜接）
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.1205, 26, 12, 0, Math.PI*2, 0, 0.74), hairMatT);
  top.position.y = 0.122; top.scale.copy(hairScale); headGroup.add(top);
}
// 3D 髮束產生器（水滴形扁化髮片）
function makeHairStrand(len, rad, material, flat = 0.45){
  const g = new THREE.Group();
  const pts = [[0.004,-len],[0.022,-len + Math.min(0.09, len*0.3)],[rad*0.9,-len*0.52],[rad,-0.11],[rad*0.78,0]];
  const m = lathe(g, pts, material, 10);
  m.scale.z = flat; m.castShadow = true;
  return g;
}
// 中分扇形瀏海（7 束，髮根在頭頂前緣、髮尾落在眉毛上方）
for(let i=-3;i<=3;i++){
  const a = i * 0.20;
  const st = makeHairStrand(0.054 - Math.abs(i)*0.002, 0.032, i%2 ? hairMatT2 : hairMatT, 0.4);
  st.position.set(Math.sin(a)*0.084, 0.214, Math.cos(a)*0.090);
  st.rotation.set(-0.86 - Math.abs(i)*0.02, a*0.4, i*0.10);
  headGroup.add(st);
}
// 兩側垂髮（前側髮束，垂到胸前）
for(const s of [-1, 1]){
  const lock = makeHairStrand(0.40, 0.030, s < 0 ? hairMatT : hairMatT2, 0.55);
  lock.position.set(s*0.101, 0.168, 0.020);
  lock.rotation.set(-0.04, 0, s*0.06);
  headGroup.add(lock);
}

/* ---- 物理長髮：verlet 質點鏈 + 每幀連續管狀曲面 ---- */
const hairPivot = new THREE.Group(); hairPivot.position.set(0, 0.275, -0.045); headGroup.add(hairPivot);
const _hairSide = new THREE.Vector3(1,0,0), _hairX = new THREE.Vector3(), _hairZ = new THREE.Vector3();
const _hairV1 = new THREE.Vector3(), _hairV2 = new THREE.Vector3(), _hairV3 = new THREE.Vector3();
const _headCenterW = new THREE.Vector3(), _chestCenterW = new THREE.Vector3();
const hairChains = [];
function createHairChain(anchorObj, count, segLen, r0, r1, flat, material){
  const radial = 12;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((count + 1) * radial * 3), 3));
  const indices = [];
  for(let i=0;i<count;i++) for(let j=0;j<radial;j++){
    const a = i*radial + j, b = i*radial + (j+1)%radial, c = (i+1)*radial + j, d = (i+1)*radial + (j+1)%radial;
    indices.push(a, c, b, b, c, d);
  }
  geo.setIndex(indices);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true; mesh.receiveShadow = false; mesh.frustumCulled = false;
  scene.add(mesh);
  hairChains.push({ anchorObj, count, segLen, r0, r1, flat, mesh, radial, pos: [], prev: [], ready: false });
}
createHairChain(hairPivot, 17, 0.06, 0.148, 0.052, 1.55, hairMatT);
for(const s of [-1, 1]){
  const anchor = new THREE.Object3D();
  anchor.position.set(s*0.112, 0.085, 0.02);
  headGroup.add(anchor);
  createHairChain(anchor, 8, 0.056, 0.028, 0.008, 1.25, s < 0 ? hairMatT : hairMatT2);
}
function resetHairChains(){ for(const c of hairChains) c.ready = false; }
function initHairChain(chain){
  const a = chain.anchorObj.getWorldPosition(new THREE.Vector3());
  const yaw = charState.yaw;
  const back = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const dir = back.multiplyScalar(0.30).add(new THREE.Vector3(0, -0.95, 0)).normalize();
  const offX = chain.anchorObj.position.x;
  chain.pos.length = 0; chain.prev.length = 0;
  for(let i=0;i<chain.count;i++){
    const p = a.clone().addScaledVector(dir, i*chain.segLen);
    p.x += offX * i * 0.15;
    chain.pos.push(p); chain.prev.push(p.clone());
  }
  chain.ready = true;
}
function updateHair(dt, t){
  if(dt <= 0) return;
  head.getWorldPosition(_headCenterW);
  _headCenterW.y += 0.01;
  chestMesh.getWorldPosition(_chestCenterW);
  _chestCenterW.y += 0.2;
  _hairSide.set(Math.cos(charState.yaw), 0, -Math.sin(charState.yaw));
  const SUB = 2, h = Math.min(dt, 0.033) / SUB;
  for(const chain of hairChains){
    if(!chain.ready) initHairChain(chain);
    for(let sub=0; sub<SUB; sub++){
      const anchor = chain.anchorObj.getWorldPosition(_hairV1).clone();
      chain.pos[0].copy(anchor); chain.prev[0].copy(anchor);
      for(let i=1;i<chain.count;i++){
        const p = chain.pos[i], pr = chain.prev[i];
        const vx = (p.x - pr.x) * 0.965, vy = (p.y - pr.y) * 0.965, vz = (p.z - pr.z) * 0.965;
        pr.copy(p);
        const turb = Math.sin(t*3.1 + i*1.7 + chain.anchorObj.position.x*10);
        p.x += vx + turb*0.008*h;
        p.y += vy - 6.2*h*h;
        p.z += vz + Math.cos(t*2.7 + i*1.3)*0.006*h;
      }
      for(let iter=0; iter<3; iter++){
        chain.pos[0].copy(anchor);
        for(let i=0;i<chain.count-1;i++){
          const a = chain.pos[i], b = chain.pos[i+1];
          _hairV2.subVectors(b, a);
          const d = _hairV2.length() || 1e-6;
          const diff = (d - chain.segLen) / d;
          if(i === 0) b.addScaledVector(_hairV2, -diff);
          else { a.addScaledVector(_hairV2, diff*0.5); b.addScaledVector(_hairV2, -diff*0.5); }
        }
        for(let i=2;i<chain.count;i++){
          const p = chain.pos[i];
          _hairV3.subVectors(p, _headCenterW);
          const hd = _hairV3.length();
          if(hd < 0.152 && hd > 1e-5) p.copy(_headCenterW).addScaledVector(_hairV3, 0.152/hd);
          _hairV3.subVectors(p, _chestCenterW);
          const cd = _hairV3.length();
          if(cd < 0.195 && cd > 1e-5 && p.y < _chestCenterW.y + 0.24) p.copy(_chestCenterW).addScaledVector(_hairV3, 0.195/cd);
          if(p.y < charState.pos.y + 0.08) p.y = charState.pos.y + 0.08;
        }
      }
    }
    const geo = chain.mesh.geometry, arr = geo.attributes.position.array, radial = chain.radial;
    for(let i=0;i<chain.count;i++){
      const c = chain.pos[i];
      if(i === 0) _hairV2.subVectors(chain.pos[1], chain.pos[0]);
      else if(i === chain.count - 1) _hairV2.subVectors(chain.pos[i], chain.pos[i-1]);
      else _hairV2.subVectors(chain.pos[i+1], chain.pos[i-1]);
      _hairV2.normalize();
      _hairX.copy(_hairSide).addScaledVector(_hairV2, -_hairSide.dot(_hairV2)).normalize();
      _hairZ.crossVectors(_hairX, _hairV2);
      const fr = i / (chain.count - 1);
      const r = lerp(chain.r0, chain.r1, Math.pow(fr, 0.62)) * (1 + 0.12 * Math.sin(fr * Math.PI));
      for(let j=0;j<radial;j++){
        const ang = j / radial * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
        const o = (i*radial + j) * 3;
        arr[o]   = c.x + _hairX.x*ca*r + _hairZ.x*sa*r/chain.flat;
        arr[o+1] = c.y + _hairX.y*ca*r + _hairZ.y*sa*r/chain.flat;
        arr[o+2] = c.z + _hairX.z*ca*r + _hairZ.z*sa*r/chain.flat;
      }
      if(i === chain.count - 1){
        const tipOff = chain.count * radial;
        for(let j=0;j<radial;j++){
          const o = (tipOff + j) * 3;
          arr[o]   = c.x + _hairV2.x * chain.segLen * 0.55;
          arr[o+1] = c.y + _hairV2.y * chain.segLen * 0.55;
          arr[o+2] = c.z + _hairV2.z * chain.segLen * 0.55;
        }
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  }
}

/* ---- 手臂 / 腿 ---- */
function makeArm(side){
  const sh = new THREE.Group(); sh.position.set(side*0.175, 0.4, 0); torso.add(sh);
  const shBall = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), shirtMatT);
  shBall.castShadow = true; sh.add(shBall);
  lathe(sh, [[0.062,-0.15],[0.066,-0.09],[0.064,-0.03],[0.056,0.02]], shirtMatT, 14);
  lathe(sh, [[0.028,-0.32],[0.032,-0.27],[0.038,-0.17],[0.046,-0.07],[0.048,0.01],[0.044,0.05]], skinMatT, 14);
  const el = new THREE.Group(); el.position.y = -0.28; sh.add(el);
  lathe(el, [[0.025,-0.27],[0.03,-0.18],[0.04,-0.07],[0.038,0.0],[0.034,0.05]], skinMatT, 14);
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), skinMatT);
  hand.position.y = -0.295; hand.scale.set(0.82, 1.2, 0.85); hand.castShadow = true; el.add(hand);
  for(let f=0;f<3;f++){
    const fg = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), skinMatT);
    fg.position.set((f-1)*0.016, -0.335, 0.006); fg.scale.set(0.9, 1.6, 0.9); el.add(fg);
  }
  const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), skinMatT);
  thumb.position.set(-side*0.028, -0.29, 0.02); el.add(thumb);
  return { sh, el, side };
}
function makeLeg(side){
  const hip = new THREE.Group(); hip.position.set(side*0.09, -0.03, 0); pelvis.add(hip);
  const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.077, 14, 10), shortsMatT);
  hipBall.castShadow = true; hip.add(hipBall);
  lathe(hip, [[0.068,-0.17],[0.078,-0.09],[0.08,0.0],[0.072,0.04]], shortsMatT, 14);
  lathe(hip, [[0.038,-0.445],[0.04,-0.4],[0.048,-0.28],[0.066,-0.12],[0.076,-0.03],[0.068,0.03]], skinMatT, 16);
  const knee = new THREE.Group(); knee.position.y = -0.40; hip.add(knee);
  lathe(knee, [[0.028,-0.38],[0.036,-0.28],[0.055,-0.16],[0.046,-0.06],[0.047,0.01],[0.044,0.05]], skinMatT, 16);
  const ank = new THREE.Group(); ank.position.y = -0.38; knee.add(ank);
  cyl(ank, 0.04, 0.042, 0.09, sockMatT, 0, -0.345, 0, 12);
  const shoe = rbox(ank, 0.09, 0.06, 0.23, 0.024, shoeMatT, 0, -0.045, 0.05);
  void shoe;
  const toe = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), shoeMatT);
  toe.position.set(0, -0.05, 0.148); toe.scale.set(0.86, 0.55, 1); toe.castShadow = true; ank.add(toe);
  box(ank, 0.094, 0.024, 0.234, soleMatT, 0, -0.079, 0.052);
  box(ank, 0.09, 0.022, 0.062, strapMatT, 0, -0.014, 0.138);
  return { hip, knee, ank };
}
const armL = makeArm(-1), armR = makeArm(1);
const legL = makeLeg(-1), legR = makeLeg(1);

/* ---- 透明傘 ---- */
const umbrella = new THREE.Group(); umbrella.position.set(0, -0.29, 0.03); armR.el.add(umbrella);
cyl(umbrella, 0.011, 0.011, 0.95, mat(0x39424c, 0.4, 0.7), 0, 0.40, 0, 8);
cyl(umbrella, 0.02, 0.02, 0.16, mat(0x22262b, 0.7), 0, -0.06, 0, 8);
const hook = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 14, Math.PI), mat(0x22262b, 0.7));
hook.position.set(0, -0.14, 0); hook.rotation.z = Math.PI; umbrella.add(hook);
const umbrellaShape = new THREE.Group(); umbrellaShape.position.y = 0.72; umbrella.add(umbrellaShape);
const canopyMat = new THREE.MeshPhysicalMaterial({
  color: 0xd8ecf5, transparent: true, opacity: 0.34, roughness: 0.06, metalness: 0,
  side: THREE.DoubleSide, depthWrite: false, emissive: 0x8fb6c9, emissiveIntensity: 0.24, clearcoat: 1.0
});
{
  const pts = [];
  for(let i=0;i<=10;i++){
    const tt = i/10;
    pts.push(new THREE.Vector2(Math.max(0.625 * Math.cos(tt*Math.PI/2), 0.001), 0.24 * Math.sin(tt*Math.PI/2)));
  }
  const canopy = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), canopyMat);
  canopy.renderOrder = 5; umbrellaShape.add(canopy);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.622, 0.008, 6, 28), mat(0x9fb2bd, 0.3, 0.8));
  rim.rotation.x = Math.PI/2; rim.position.y = 0.002; umbrellaShape.add(rim);
  for(let i=0;i<10;i++){
    const a = (i/10) * Math.PI * 2;
    const apex = new THREE.Vector3(0, 0.236, 0);
    const end = new THREE.Vector3(Math.cos(a) * 0.62, 0.004, Math.sin(a) * 0.62);
    const ctrl = new THREE.Vector3(Math.cos(a) * 0.37, 0.19, Math.sin(a) * 0.37);
    const curve = new THREE.QuadraticBezierCurve3(apex, ctrl, end);
    umbrellaShape.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.0055, 5, false), mat(0x9fb2bd, 0.3, 0.8)));
  }
  cyl(umbrellaShape, 0.004, 0.014, 0.14, mat(0x39424c, 0.4, 0.7), 0, 0.30, 0, 6);
}
function updateUmbrellaVisual(open01){
  const o = clamp(open01, 0, 1.15);
  const c = clamp(o, 0, 1);
  const pop = 1 + Math.sin(Math.PI * c) * 0.12;
  const rs = lerp(0.07, 1.0, c) * pop;
  const hs = lerp(0.5, 1.0, c);
  umbrellaShape.scale.set(rs, hs, rs);
}

/* ---- 角色狀態與動作 ---- */
const charState = {
  pos: new THREE.Vector3(0, 0.03, 1.4),
  vel: new THREE.Vector3(),
  yaw: Math.PI,
  phase: 0, gaitAmp: 0, turnLean: 0,
  umbrellaWanted: true, umbrellaOpen: 1, umbrellaBlend: 1,
  prevYaw: Math.PI, speedSm: 0,
};
const _fwd = new THREE.Vector3(), _right = new THREE.Vector3(), _desired = new THREE.Vector3();
const _qA = new THREE.Quaternion(), _qD = new THREE.Quaternion(), _qLocal = new THREE.Quaternion(), _qI = new THREE.Quaternion();
const _euler = new THREE.Euler();
function insideStore(){
  const p = charState.pos;
  const d = activeMap && activeMap.door;
  if(!d) return false;
  return Math.abs(p.x - d.x) < 7.7 && p.z < d.z - 0.2 && p.z > d.z - 7.8;
}
function updateCharacter(dt, t){
  const st = charState;
  camera.getWorldDirection(_fwd); _fwd.y = 0; _fwd.normalize();
  _right.setFromMatrixColumn(camera.matrixWorld, 0); _right.y = 0; _right.normalize();
  // 自由鏡頭模式（預設）：WASD／Shift 用來移動鏡頭，人物不走動；切到跟隨模式才由 WASD 控制人物
  let moveEnabled = true;
  try { moveEnabled = followCam; } catch(e) { moveEnabled = true; }
  const fIn = moveEnabled ? ((keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0)) : 0;
  const rIn = moveEnabled ? ((keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0)) : 0;
  const running = moveEnabled && (runToggle || keys.has('ShiftLeft') || keys.has('ShiftRight'));
  const targetSpeed = (fIn !== 0 || rIn !== 0) ? (running ? 3.4 : 1.55) : 0;
  _desired.set(0, 0, 0).addScaledVector(_fwd, fIn).addScaledVector(_right, rIn);
  if(_desired.lengthSq() > 0) _desired.normalize().multiplyScalar(targetSpeed);
  st.vel.lerp(_desired, 1 - Math.exp(-8 * dt));
  if(st.vel.lengthSq() < 1e-6) st.vel.set(0, 0, 0);
  st.pos.addScaledVector(st.vel, dt);

  const pObj = { x: st.pos.x, z: st.pos.z };
  resolveCirclePos(pObj, 0.28, null, activeMap.colliders);
  st.pos.x = pObj.x; st.pos.z = pObj.z;
  activeMap.clamp(st.pos);
  const charVel2 = { x: st.vel.x, z: st.vel.z };
  for(const d of activeMap.dynamics) updateProp(d, dt, st.pos, charVel2, activeMap.colliders);
  activeMap.clamp(st.pos);

  const speed = Math.hypot(st.vel.x, st.vel.z);
  st.speedSm = damp(st.speedSm, speed, 8, dt);
  if(speed > 0.18) st.yaw = dampAngle(st.yaw, Math.atan2(st.vel.x, st.vel.z), 9, dt);
  const yawRate = dt > 0 ? (st.yaw - st.prevYaw) / dt : 0;
  st.prevYaw = st.yaw;
  st.turnLean = damp(st.turnLean, clamp(-yawRate * 0.10, -0.28, 0.28), 6, dt);

  charRoot.position.copy(st.pos);
  charRoot.rotation.y = st.yaw;

  const wantOpen = st.umbrellaWanted && !insideStore() && (env.weather === 'rain' || manualClearOpen);
  const dir = wantOpen ? 1 : -1;
  st.umbrellaOpen = clamp(st.umbrellaOpen + dir * dt * 1.6, 0, 1);
  updateUmbrellaVisual(st.umbrellaOpen > 0.35 ? st.umbrellaOpen + Math.sin(st.umbrellaOpen * Math.PI) * 0.10 : st.umbrellaOpen);
  st.umbrellaBlend = damp(st.umbrellaBlend, st.umbrellaOpen, 7, dt);

  const runMix = smoothstep(1.5, 3.1, st.speedSm);
  st.gaitAmp = damp(st.gaitAmp, clamp(speed / 1.1, 0, 1), 6, dt);
  const strideA = lerp(0.24, 0.44, runMix);
  if(speed > 0.05) st.phase += dt * speed * Math.PI * 2 / Math.max(4 * strideA, 0.01);
  const p = st.phase, ga = st.gaitAmp;
  const armAmp = lerp(0.30, 0.62, runMix) * ga;

  const bobAmp = lerp(0.016, 0.045, runMix) * ga;
  pelvis.position.y = HIP_Y - bobAmp * (0.5 + 0.5 * Math.cos(2 * p));
  pelvis.rotation.y = 0.09 * Math.sin(p) * ga;
  pelvis.rotation.z = 0.045 * Math.sin(p) * ga + st.turnLean * 0.5;
  const lean = lerp(0.04, 0.28, runMix) * ga + 0.02;
  torso.rotation.x = lean;
  torso.rotation.y = -0.12 * Math.sin(p) * ga;
  torso.rotation.z = st.turnLean;
  torso.position.y = 0.04 + Math.sin(t * 1.6) * 0.004 * (1 - ga);

  const L1 = 0.40, L2 = 0.38;
  function poseLegIK(leg, ph){
    const TWO_PI = Math.PI * 2;
    const u = (((ph % TWO_PI) + TWO_PI) % TWO_PI) / TWO_PI;
    let tz, lift = 0, toeOff = 0;
    if(u < 0.5){
      tz = strideA * (1 - 4 * u);
      const tk = clamp((u - 0.30) / 0.20, 0, 1);
      toeOff = tk * tk * (3 - 2 * tk) * 0.5;
    } else {
      const tt = (u - 0.5) * 2;
      const s = tt * tt * (3 - 2 * tt);
      tz = -strideA + 2 * strideA * s;
      lift = lerp(0.05, 0.20, runMix) * Math.pow(Math.sin(Math.PI * tt), 0.9);
    }
    const groundY = -pelvis.position.y + 0.09;
    let ty = lerp(groundY, groundY + lift, ga);
    tz = lerp(0.01, tz, ga);
    let dy = ty - (-0.03), dz = tz;
    let D = Math.hypot(dy, dz);
    const maxD = L1 + L2 - 0.02;
    if(D > maxD){ const s = maxD / D; dy *= s; dz *= s; D = maxD; }
    const alpha = Math.atan2(dz, -dy);
    const beta = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    const interior = Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
    leg.hip.rotation.x = -(alpha + beta);
    leg.knee.rotation.x = Math.PI - interior;
    leg.ank.rotation.x = -(leg.hip.rotation.x + leg.knee.rotation.x) * 0.88 + toeOff * ga + 0.02;
  }
  poseLegIK(legL, p);
  poseLegIK(legR, p + Math.PI);

  const shLTarget = armAmp * Math.cos(p);
  const elLTarget = -0.5 - 0.35 * Math.max(Math.cos(p), 0) * ga - 0.2 * runMix * ga;
  armL.sh.rotation.x = damp(armL.sh.rotation.x, shLTarget, 14, dt);
  armL.sh.rotation.z = -0.08 - 0.05 * runMix * ga;
  armL.el.rotation.x = damp(armL.el.rotation.x, elLTarget, 9, dt);
  const shRNormal = armAmp * Math.cos(p + Math.PI);
  const elRNormal = -0.5 - 0.35 * Math.max(Math.cos(p + Math.PI), 0) * ga - 0.2 * runMix * ga;
  const carryShX = -0.52, carryShZ = 0.30, carryElX = -1.02;
  armR.sh.rotation.x = damp(armR.sh.rotation.x, lerp(shRNormal, carryShX, st.umbrellaBlend), 14, dt);
  armR.sh.rotation.z = lerp(0.08 + 0.05 * runMix * ga, carryShZ, st.umbrellaBlend);
  armR.el.rotation.x = damp(armR.el.rotation.x, lerp(elRNormal, carryElX, st.umbrellaBlend), 9, dt);

  headGroup.rotation.x = damp(headGroup.rotation.x, -lean * 0.55, 10, dt);
  headGroup.rotation.y = damp(headGroup.rotation.y, 0.10 * Math.cos(p) * ga + (1 - ga) * 0.16 * Math.sin(t * 0.45), 8, dt);
  headGroup.rotation.z = damp(headGroup.rotation.z, -st.turnLean * 0.6, 10, dt);

  umbrella.updateWorldMatrix(true, false);
  umbrella.parent.getWorldQuaternion(_qA);
  _euler.set(lean * 0.45 + 0.06 * Math.sin(t * 1.3), 0, 0.05 * Math.sin(t * 0.9));
  _qD.setFromEuler(_euler);
  _qLocal.copy(_qA).invert().multiply(_qD);
  _qLocal.slerp(_qI, 1 - st.umbrellaBlend * 0.92);
  umbrella.quaternion.copy(_qLocal);
}
