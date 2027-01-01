/* 木紋甲板貼圖（與防波堤小碼頭同款）：木紋波浪、木節、板縫、釘子 */
function woodPlankTexture(repX = 2, repY = 2, rot = 0){
  const tex = canvasTex(512, 512, (g,w,h)=>{
    const planks = 6, ph = h / planks;
    for(let p=0;p<planks;p++){
      const y0 = p*ph;
      const base = 112 + Math.floor(rand()*26);
      g.fillStyle = `rgb(${base+32},${Math.round(base*0.72)},${Math.round(base*0.46)})`;
      g.fillRect(0, y0, w, ph);
      for(let k=0;k<26;k++){
        const gy = y0 + 3 + rand()*(ph-6);
        g.strokeStyle = rand() < 0.5 ? 'rgba(70,42,20,0.30)' : 'rgba(240,205,160,0.20)';
        g.lineWidth = 1 + rand()*1.6;
        g.beginPath();
        let gx = 0, cy = gy;
        g.moveTo(0, cy);
        while(gx < w){ gx += 16 + rand()*22; cy = gy + (rand()-0.5)*5; g.lineTo(gx, cy); }
        g.stroke();
      }
      if(rand() < 0.8){
        const kx = rand()*w, ky = y0 + ph*(0.3 + rand()*0.4);
        for(let r=2;r<=10;r+=3){
          g.strokeStyle = 'rgba(72,44,22,0.45)'; g.lineWidth = 1.5;
          g.beginPath(); g.ellipse(kx, ky, r*1.6, r*0.8, 0, 0, Math.PI*2); g.stroke();
        }
      }
      g.fillStyle = 'rgba(42,26,12,0.85)'; g.fillRect(0, y0, w, 3);
      g.fillStyle = 'rgba(255,225,180,0.18)'; g.fillRect(0, y0 + 3, w, 1.5);
      const seam = 70 + rand()*380;
      g.fillStyle = 'rgba(42,26,12,0.7)'; g.fillRect(seam, y0, 2.5, ph);
      for(const nx of [seam - 10, seam + 12]){
        if(nx < 4 || nx > w-4) continue;
        for(const ny of [y0 + 9, y0 + ph - 9]){
          g.fillStyle = 'rgba(40,40,42,0.85)'; g.beginPath(); g.arc(nx, ny, 2.4, 0, Math.PI*2); g.fill();
        }
      }
    }
  }, true);
  if(rot){ tex.center.set(0.5, 0.5); tex.rotation = rot; }
  tex.repeat.set(repX, repY);
  return tex;
}

/* ============================= 精緻街屋 / 瓦屋頂 / 木格窗 / 植栽 / 販賣機（參考 sakura-town 風格） ============================= */
const A = {
  plaster: 0xf0e4cb, plaster2: 0xe8d8ba, wood: 0x6b4f3a, woodDark: 0x46352a, woodLight: 0x9a7a55,
  roof: 0x4f6470, roofDark: 0x36474f, stone: 0x8e958f, metal: 0x54646a, cream: 0xf5ebd2,
};

let _roofTileTex = null;
function roofTexBase(){
  if(_roofTileTex) return _roofTileTex;
  _roofTileTex = canvasTex(256, 256, (g,w,h)=>{
    g.fillStyle = '#4c626e'; g.fillRect(0,0,w,h);
    const rows = 8, cols = 8, rw = w/cols, rh = h/rows;
    for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
      const x = c*rw + (r%2 ? rw/2 : 0), y = r*rh;
      const sh = 0.86 + ((c*7 + r*13) % 5) * 0.05;
      g.fillStyle = `rgb(${Math.round(96*sh)},${Math.round(124*sh)},${Math.round(138*sh)})`;
      g.beginPath(); g.moveTo(x+2, y+rh*0.24); g.quadraticCurveTo(x+rw/2, y-2, x+rw-2, y+rh*0.24);
      g.lineTo(x+rw-3, y+rh-2); g.lineTo(x+3, y+rh-2); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(20,30,38,0.5)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(x+5, y+3, rw-10, 3);
    }
  }, true);
  return _roofTileTex;
}

function addTiledRoof(parent, cx, y, cz, width, depth, rise, wallColor){
  const half = depth/2, len = Math.hypot(half, rise), ang = Math.atan2(rise, half);
  const g = new THREE.Group(); g.position.set(cx, y, cz); parent.add(g);
  for(const s of [-1, 1]){
    const tex = roofTexBase().clone(); tex.needsUpdate = true;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(width/1.5, len/1.15);
    const m = new THREE.Mesh(new THREE.BoxGeometry(width + 0.4, 0.12, len + 0.32),
      new THREE.MeshToonMaterial({ map: tex, gradientMap: TOON_RAMP }));
    m.position.set(0, rise/2, s*half/2); m.rotation.x = s*ang;
    m.castShadow = true; m.receiveShadow = true; g.add(m);
    ink(m, 45);
    box(g, width + 0.46, 0.1, 0.12, mat(A.woodDark, 0.85), 0, -0.02, s*(half + 0.1));
  }
  const ridge = cyl(g, 0.12, 0.12, width + 0.56, mat(A.roofDark, 0.7), 0, rise + 0.11, 0, 10);
  ridge.rotation.z = Math.PI/2; ink(ridge);
  for(const s of [-1, 1]){
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mat(A.roofDark, 0.7));
    cap.position.set(s*(width/2 + 0.27), rise + 0.15, 0); cap.scale.set(1, 1.2, 0.8); cap.castShadow = true; g.add(cap);
  }
  for(const s of [-1, 1]){
    const shape = new THREE.Shape();
    shape.moveTo(-depth/2, 0); shape.lineTo(depth/2, 0); shape.lineTo(0, rise); shape.closePath();
    const tri = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshToonMaterial({ color: wallColor || A.plaster, gradientMap: TOON_RAMP, side: THREE.DoubleSide }));
    tri.position.set(s*(width/2), 0, 0); tri.rotation.y = s*Math.PI/2; tri.castShadow = true; g.add(tri);
    for(const k of [-0.55, -0.2, 0.2, 0.55]){
      tubeBetween(g, new THREE.Vector3(s*(width/2 + 0.03), 0.03, k*depth/2), new THREE.Vector3(s*(width/2 + 0.03), rise*(1 - Math.abs(k)) - 0.06, 0), 0.042, mat(A.wood, 0.85));
    }
  }
  return g;
}

function textLabel(parent, text, sub, w, h, x, y, z, ry, bg = '#f0e6cc', fg = '#4a3a2a', border = '#8a6d4f', emissiveBase = 0){
  const tex = canvasTex(512, Math.max(96, Math.round(512*h/w)), (g,cw,ch)=>{
    g.fillStyle = bg; g.fillRect(0,0,cw,ch);
    if(border){ g.strokeStyle = border; g.lineWidth = 10; g.strokeRect(6,6,cw-12,ch-12); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const fs = Math.min(ch*(sub ? 0.45 : 0.56), cw/(text.length*0.92));
    g.font = `900 ${fs}px "Microsoft JhengHei", "Noto Sans TC", sans-serif`;
    g.fillText(text, cw/2, ch*(sub ? 0.38 : 0.52));
    if(sub){ g.font = `700 ${Math.min(ch*0.17, 36)}px Arial, sans-serif`; g.fillText(sub, cw/2, ch*0.78); }
  });
  const m = emissiveBase > 0
    ? emissiveMat(tex, emissiveBase)
    : new THREE.MeshToonMaterial({ map: tex, gradientMap: TOON_RAMP });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  p.position.set(x, y, z); p.rotation.y = ry; parent.add(p);
  return p;
}

function latticeWindow(parent, x, y, z, w, h, ry = 0, opts = {}){
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  ink(box(g, w + 0.14, h + 0.14, 0.1, mat(A.woodDark, 0.85), 0, 0, 0));
  const col = opts.cool ? 0xcfe6f2 : 0xffd98a;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.06),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(opts.dim ? 0.55 : 0.92) }));
  glass.position.z = 0.058; g.add(glass);
  const div = Math.max(3, Math.round(w / 0.3));
  for(let i=1;i<div;i++) box(g, 0.036, h - 0.04, 0.036, mat(A.wood, 0.85), -w/2 + i/div*w, 0, 0.078).castShadow = false;
  for(const fy of [-0.24, 0.26]) box(g, w - 0.04, 0.036, 0.036, mat(A.wood, 0.85), 0, fy*h, 0.078).castShadow = false;
  box(g, w + 0.3, 0.07, 0.18, mat(A.woodDark, 0.85), 0, -h/2 - 0.05, 0.06);
  return g;
}

function addPottedPlant(parent, x, z, s = 1, flower = false, y0 = 0){
  const g = new THREE.Group(); g.position.set(x, y0, z); g.scale.setScalar(s); parent.add(g);
  ink(cyl(g, 0.2, 0.145, 0.3, mat(0xa86f52, 0.85), 0, 0.17, 0, 10));
  cyl(g, 0.22, 0.215, 0.065, mat(0xbe8c63, 0.85), 0, 0.33, 0, 10);
  for(let i=0;i<8;i++){
    const a = i*2.399, rad = 0.1 + rand()*0.1;
    const lx = Math.cos(a)*rad, lz = Math.sin(a)*rad, hh = 0.45 + rand()*0.22;
    tubeBetween(g, new THREE.Vector3(0,0.34,0), new THREE.Vector3(lx, hh, lz), 0.015, mat(0x3d6b4a, 0.9));
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(0.115, 1), mat(pick([0x5e8f5a, 0x74a56c, 0x4a7a52]), 0.9));
    blob.position.set(lx, hh, lz); blob.scale.set(1.05, 0.9, 0.95); blob.castShadow = true; g.add(blob);
    if(flower && i % 2 === 0){
      for(let j=0;j<5;j++){
        const b = j*Math.PI*2/5;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat(0xf2c3cf, 0.8));
        petal.position.set(lx + Math.cos(b)*0.045, hh + 0.1, lz + Math.sin(b)*0.045); g.add(petal);
      }
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), mat(0xf0d27a, 0.8));
      core.position.set(lx, hh + 0.13, lz); g.add(core);
    }
  }
  return g;
}

function addBench(parent, x, z, ry = 0, width = 1.6, y0 = 0){
  const g = new THREE.Group(); g.position.set(x, y0, z); g.rotation.y = ry; parent.add(g);
  const metal = mat(0x3f4c55, 0.6, 0.4);
  for(const s of [-1, 1]){
    for(const bz of [-0.16, 0.16]) box(g, 0.06, 0.46, 0.06, metal, s*width*0.37, 0.25, bz);
    // 靠背鐵架在後方（z 較負），頂端撐到最上排木板
    box(g, 0.055, 1.02, 0.055, metal, s*width*0.37, 0.54, -0.255);
  }
  for(let i=0;i<4;i++) ink(box(g, width, 0.06, 0.09, mat(i%2 ? 0xb59a70 : 0xa88a62, 0.85), 0, 0.49, -0.14 + i*0.095));
  // 靠背木板在鐵架前方（面向座位／街道），與鐵架之間留細縫
  for(let i=0;i<3;i++) ink(box(g, width, 0.11, 0.05, mat(0xad9067, 0.85), 0, 0.7 + i*0.14, -0.195));
  for(const s of [-1, 1]) box(g, 0.07, 0.07, 0.03, metal, s*width*0.37, 0.97, -0.228).castShadow = false;
  return g;
}

/* ---- 精緻自動販賣機：中空機身＋透明展示窗＋實際 3D 商品＋價目標籤＋投幣面板＋取物口 ---- */
let _vendShared = null;
function vendingShared(){
  if(_vendShared) return _vendShared;
  const whiteTex = canvasTex(64, 64, (c,w,h)=>{ c.fillStyle = '#ffffff'; c.fillRect(0,0,w,h); });
  const vmatCache = new Map();
  const vmat = (hex, e = 0.26)=>{
    const key = hex + '|' + e;
    if(!vmatCache.has(key)) vmatCache.set(key, new THREE.MeshToonMaterial({ color: hex, emissive: hex, emissiveIntensity: e, gradientMap: TOON_RAMP }));
    return vmatCache.get(key);
  };
  const geoCache = new Map();
  const vcyl = (parent, rt, rb, h, material, px, py, pz, seg = 10)=>{
    const key = rt + ',' + rb + ',' + h + ',' + seg;
    let geo = geoCache.get(key);
    if(!geo){ geo = new THREE.CylinderGeometry(rt, rb, h, seg); geoCache.set(key, geo); }
    const m = new THREE.Mesh(geo, material); m.position.set(px, py, pz); parent.add(m); return m;
  };
  // 展示櫃背板：上亮下淡的冷白漸層＋頂部燈管光暈＋背板凹槽
  const backTex = canvasTex(128, 128, (c,w,h)=>{
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#eef5f9'); gr.addColorStop(1, '#c9d9e4');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const lg = c.createLinearGradient(0, 0, 0, 40);
    lg.addColorStop(0, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = lg; c.fillRect(0, 0, w, 40);
    c.strokeStyle = 'rgba(110,132,148,0.28)'; c.lineWidth = 2;
    for(let y = 30; y < h; y += 20){ c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = 'rgba(120,140,155,0.18)'; c.fillRect(0, 0, 3, h); c.fillRect(w - 3, 0, 3, h);
  });
  // 各層價目標籤條：6 格價格牌＋發光按鈕
  const railTex = canvasTex(384, 32, (c,w,h)=>{
    c.fillStyle = '#f6f8f9'; c.fillRect(0, 0, w, h);
    const cols = ['#d93b3b', '#2471a3', '#2e8b57', '#e08a1e', '#8e44ad', '#c0392b'];
    const prices = ['25', '30', '20', '35', '28', '40'];
    for(let i = 0; i < 6; i++){
      const x = i * 64;
      c.fillStyle = 'rgba(80,96,110,0.4)'; c.fillRect(x, 0, 2, h);
      c.fillStyle = cols[i]; c.fillRect(x + 6, 4, 30, h - 8);
      c.fillStyle = '#fff'; c.font = '900 15px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(prices[i], x + 21, h / 2 + 1);
      c.fillStyle = '#2a343c'; c.beginPath(); c.arc(x + 49, h / 2, 7, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7ee0a0'; c.beginPath(); c.arc(x + 49, h / 2, 3.6, 0, Math.PI * 2); c.fill();
    }
  });
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xd6ecf5, transparent: true, opacity: 0.13, roughness: 0.04, metalness: 0, clearcoat: 1, depthWrite: false, emissive: 0x9fc8dc, emissiveIntensity: 0.1, side: THREE.DoubleSide });
  const flapM = new THREE.MeshPhysicalMaterial({ color: 0x33434f, transparent: true, opacity: 0.46, roughness: 0.15, metalness: 0.1, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  _vendShared = {
    whiteTex, vmat, geoCache, vcyl, backTex, railTex, glassM, flapM,
    darkM: mat(0x171d23, 0.85), metalM: mat(0xb8c2ca, 0.35, 0.8), metalD: mat(0x6d7882, 0.45, 0.6),
    steelM: mat(0x2b353e, 0.45, 0.35), shelfM: mat(0xdde5e9, 0.6, 0.1), innerM: mat(0xf1f5f7, 0.75),
  };
  return _vendShared;
}

function addVendingMachine(parent, x, z, ry, bodyColor = 0xe8ecf2, accent = 0xd93b3b, title = '飲料'){
  const S = vendingShared();
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const W = 1.05, D = 0.78, bodyM = mat(bodyColor, 0.55, 0.2);
  const accCss = '#' + accent.toString(16).padStart(6, '0');
  const bodyCss = '#' + bodyColor.toString(16).padStart(6, '0');
  const accentM = mat(accent, 0.5, 0.2);
  const price = title === '咖啡' ? 'NT$ 45' : title === '冷泡茶' ? 'NT$ 30' : title === '冰品' ? 'NT$ 40' : 'NT$ 25';
  const slogan = title === '咖啡' ? '香醇咖啡' : title === '冷泡茶' ? '冷泡茶' : title === '冰品' ? '冰涼冰品' : '清涼飲料';
  const en = title === '咖啡' ? 'COFFEE' : title === '冷泡茶' ? 'COLD BREW TEA' : title === '冰品' ? 'ICE TREATS' : 'DRINKS';
  const accCssLight = '#' + new THREE.Color(accent).lerp(new THREE.Color(0xffffff), 0.28).getHexString();

  // ---- 機身骨架（中空，前方為立面開口） ----
  ink(box(g, W, 1.78, 0.06, bodyM, 0, 0.95, -D/2 + 0.03));                              // 背板
  for(const s of [-1, 1]) ink(box(g, 0.07, 1.78, D, bodyM, s*(W/2 - 0.035), 0.95, 0));    // 側板
  ink(box(g, W - 0.14, 0.07, D, bodyM, 0, 0.095, 0));                                   // 底板
  box(g, W - 0.14, 0.07, D, bodyM, 0, 1.775, 0);                                        // 頂板
  ink(rbox(g, W + 0.02, 0.08, D + 0.02, 0.024, bodyM, 0, 1.858, 0));                    // 圓角頂蓋
  ink(box(g, W + 0.005, 0.035, 0.02, accentM, 0, 1.832, D/2 + 0.012));                  // 頂蓋下緣彩色飾條
  for(const sx of [-1, 1]) for(const sz of [-1, 1]) box(g, 0.1, 0.06, 0.1, S.darkM, sx*(W/2 - 0.1), 0.03, sz*(D/2 - 0.1)); // 可調腳座

  // ---- 前方框架：左框柱、右控制區底板、招牌帶 ----
  ink(box(g, 0.095, 0.86, 0.05, bodyM, -0.4775, 1.27, 0.39));                           // 左框柱
  ink(box(g, 0.30, 0.86, 0.05, bodyM, 0.335, 1.27, 0.39));                              // 右控制區背板
  ink(box(g, 0.95, 0.14, 0.05, bodyM, 0, 1.77, 0.39));                                  // 招牌帶
  // 招牌燈箱
  {
    const hTex = canvasTex(512, 64, (c,w,h)=>{
      const gr = c.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, accCssLight); gr.addColorStop(1, accCss);
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(0, 0, w, 6);
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3; c.strokeRect(5, 5, w - 10, h - 10);
      // 左側圓形標誌
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(34, h/2, 17, 0, Math.PI*2); c.fill();
      c.fillStyle = accCss; c.beginPath(); c.arc(34, h/2, 11, 0, Math.PI*2); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(34, h/2 - 3, 4, 0, Math.PI*2); c.fill();
      const txt = title + '  ' + en;
      let fs = 40;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      do { c.font = `900 ${fs}px "Microsoft JhengHei", "Noto Sans TC", Arial, sans-serif`; fs -= 2; } while(c.measureText(txt).width > w - 100 && fs > 20);
      c.fillStyle = '#ffffff'; c.fillText(txt, w/2 + 22, h/2 + 2);
    });
    planeMesh(g, 0.92, 0.105, emissiveMat(hTex, 0.85), 0, 1.77, 0.4175);
  }

  // ---- 展示窗：透明玻璃＋把手＋反光條 ----
  const GX0 = -0.43, GX1 = 0.185, GY0 = 0.84, GY1 = 1.70;
  const gcx = (GX0 + GX1)/2, gcy = (GY0 + GY1)/2, gw = GX1 - GX0, gh = GY1 - GY0;
  {
    const gl = planeMesh(g, gw, gh, S.glassM, gcx, gcy, 0.395); gl.renderOrder = 8;
    const streak = planeMesh(g, 0.055, gh*0.62, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, depthWrite: false }), gcx - 0.14, gcy + 0.02, 0.403);
    streak.rotation.z = -0.42; streak.renderOrder = 9;
    const streak2 = planeMesh(g, 0.022, gh*0.5, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false }), gcx - 0.09, gcy + 0.02, 0.403);
    streak2.rotation.z = -0.42; streak2.renderOrder = 9;
    // 玻璃門把手（裝在玻璃右緣與控制面板之間的框邊上，不遮擋商品）
    S.vcyl(g, 0.011, 0.011, 0.32, S.metalD, 0.198, 1.26, 0.432, 8);
    for(const py of [1.145, 1.375]) box(g, 0.024, 0.022, 0.03, S.metalM, 0.198, py, 0.417);
  }
  // 夜間玻璃透光暈
  {
    const gm = new THREE.MeshBasicMaterial({ map: shopGlowTex(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const gp = planeMesh(g, gw, gh, gm, gcx, gcy, 0.408); gp.renderOrder = 7;
    envHooks.push((e)=>{ gm.opacity = 0.24 * e.sign; });
  }

  // ---- 展示櫃內部：發光背板、頂燈、三層層架、價目標籤、實際商品 ----
  planeMesh(g, 0.89, gh, emissiveMat(S.backTex, 0.9), 0, gcy, -0.325);
  planeMesh(g, 0.6, 0.03, emissiveMat(S.whiteTex, 1.15), gcx, 1.688, 0.34);              // 頂部燈管
  const sets = {
    '咖啡':   [[0x5b3a29, 0xf3e5cf], [0x8d5524, 0xf7ead0], [0x3e2723, 0xe0b98a], [0xc68642, 0xfff3dd], [0x6d4c41, 0xf5deb3], [0x4e342e, 0xf3e5cf]],
    '冷泡茶': [[0x2e7d4f, 0xeaf6e0], [0x4caf50, 0xffffff], [0x1b5e20, 0xdcedc8], [0x9ccc65, 0x2e5d34], [0x558b2f, 0xf9fbe7], [0x00796b, 0xe0f2f1]],
    '冰品':   [[0x29b6f6, 0xffffff], [0xf48fb1, 0xfff0f5], [0x4dd0e1, 0x006064], [0xb39ddb, 0xede7f6], [0xfff176, 0x5d4037], [0x81d4fa, 0x01579b]],
    '飲料':   [[0xe74c3c, 0xfff3e0], [0xf39c12, 0x4e342e], [0x2e8b57, 0xffffff], [0x2471a3, 0xfff8e1], [0xf06292, 0xffffff], [0x8e44ad, 0xf3e5f5]],
  };
  const cans = sets[title] || sets['飲料'];
  const capCols = [0xffffff, 0x2a2a2a, 0xd9a441, 0x1b5e20, 0xd32f2f];
  const addCan = (px, by, pz, col, lab)=>{
    S.vcyl(g, 0.029, 0.029, 0.1, S.vmat(col, 0.24), px, by + 0.05, pz, 10);
    S.vcyl(g, 0.0296, 0.0296, 0.04, S.vmat(lab, 0.3), px, by + 0.055, pz, 10);
    S.vcyl(g, 0.026, 0.029, 0.008, S.metalM, px, by + 0.104, pz, 10);
  };
  const addBottle = (px, by, pz, col, lab, capCol)=>{
    const bh = 0.15;
    S.vcyl(g, 0.026, 0.029, bh, S.vmat(col, 0.2), px, by + bh/2, pz, 10);
    S.vcyl(g, 0.0288, 0.0288, 0.055, S.vmat(lab, 0.3), px, by + bh * 0.56, pz, 10);
    S.vcyl(g, 0.013, 0.026, 0.038, S.vmat(col, 0.22), px, by + bh + 0.019, pz, 10);
    S.vcyl(g, 0.014, 0.014, 0.022, S.vmat(capCol, 0.25), px, by + bh + 0.049, pz, 8);
  };
  for(let r = 0; r < 3; r++){
    const topY = 0.868 + r * 0.265;
    box(g, 0.63, 0.022, 0.66, S.shelfM, gcx, topY - 0.011, 0.03);                        // 層板
    box(g, 0.63, 0.034, 0.012, mat(0x9aa6ae, 0.5, 0.3), gcx, topY + 0.012, 0.356);       // 前擋條
    planeMesh(g, 0.63, 0.052, emissiveMat(S.railTex, 0.55), gcx, topY + 0.004, 0.3635); // 價目標籤＋按鈕
    for(let i = 0; i < 6; i++){
      const px = gcx + (i - 2.5) * 0.098;
      const [col, lab] = cans[(i + r * 2) % cans.length];
      if(r === 0) addCan(px, topY + 0.036, 0.19, col, lab);
      else if(r === 1) addBottle(px, topY + 0.036, 0.19, col, lab, capCols[(i + r) % capCols.length]);
      else if(i % 2 === 0) addBottle(px, topY + 0.036, 0.19, col, lab, capCols[(i + 1) % capCols.length]);
      else addCan(px, topY + 0.036, 0.19, col, lab);
    }
  }
  for(const sx of [-1, 1]) box(g, 0.012, 0.86, 0.6, S.innerM, sx > 0 ? 0.448 : -0.448, 1.27, 0.03).castShadow = false; // 內壁白色襯板

  // ---- 控制面板（右側）：液晶螢幕、紙鈔口、投幣口、冷熱按鈕、退幣桿、退幣口 ----
  {
    const PX = 0.345, PZ = 0.421;
    ink(box(g, 0.23, 0.84, 0.022, S.steelM, PX, 1.27, PZ));
    // LCD
    ink(box(g, 0.17, 0.085, 0.014, S.darkM, PX, 1.635, PZ + 0.018));
    const lcdTex = canvasTex(192, 80, (c,w,h)=>{
      c.fillStyle = '#07211c'; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(120,220,170,0.35)'; c.lineWidth = 3; c.strokeRect(3, 3, w - 6, h - 6);
      c.fillStyle = '#ffd66b'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '900 34px "Consolas", monospace'; c.fillText(price, w/2, 31);
      c.fillStyle = '#8ff0c0'; c.font = '700 17px "Microsoft JhengHei", Arial, sans-serif'; c.fillText('投幣 COIN', w/2, 61);
    });
    planeMesh(g, 0.15, 0.064, emissiveMat(lcdTex, 0.95), PX, 1.635, PZ + 0.026);
    // 紙鈔口
    ink(rbox(g, 0.15, 0.075, 0.02, 0.01, S.metalM, PX, 1.515, PZ + 0.02));
    box(g, 0.1, 0.018, 0.012, S.darkM, PX, 1.515, PZ + 0.032).castShadow = false;
    const ledG = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x6bff9a).multiplyScalar(1.4) }));
    ledG.position.set(PX + 0.055, 1.545, PZ + 0.032); g.add(ledG);
    // 投幣口
    ink(rbox(g, 0.085, 0.13, 0.02, 0.01, S.metalM, 0.30, 1.36, PZ + 0.02));
    box(g, 0.014, 0.07, 0.012, S.darkM, 0.30, 1.36, PZ + 0.032).castShadow = false;
    // 冷／熱按鈕（發光小圓鈕）
    const btn = (by, colHex)=>{
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.018, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(colHex) }));
      m.rotation.x = Math.PI/2; m.position.set(0.405, by, PZ + 0.02); g.add(m);
      const ring = cyl(g, 0.027, 0.027, 0.008, S.metalM, 0.405, by, PZ + 0.012, 12); ring.rotation.x = Math.PI/2;
    };
    btn(1.395, 0xff6a4a); btn(1.325, 0x55c8ff);
    // 小標籤「冷 / 熱」
    const tagTex = canvasTex(256, 32, (c,w,h)=>{ c.clearRect(0,0,w,h); c.fillStyle = '#e6edf2'; c.font = '700 20px "Microsoft JhengHei", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('冷  COLD   熱  HOT', w/2, h/2 + 1); });
    planeMesh(g, 0.16, 0.026, new THREE.MeshBasicMaterial({ map: tagTex, transparent: true }), 0.348, 1.425, PZ + 0.003);
    // 退幣桿
    ink(rbox(g, 0.09, 0.042, 0.028, 0.012, S.metalD, PX, 1.205, PZ + 0.022));
    const knob = cyl(g, 0.016, 0.016, 0.036, S.metalM, PX + 0.045, 1.205, PZ + 0.036, 10); knob.rotation.x = Math.PI/2;
    // 退幣口
    ink(rbox(g, 0.115, 0.075, 0.02, 0.015, S.darkM, PX, 1.07, PZ + 0.018));
    const cf = rbox(g, 0.1, 0.058, 0.018, 0.008, S.metalD, PX, 1.075, PZ + 0.034); cf.rotation.x = 0.22;
    const cupTex = canvasTex(256, 44, (c,w,h)=>{ c.clearRect(0,0,w,h); c.fillStyle = '#dfe7ec'; c.font = '700 22px "Microsoft JhengHei", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('退幣口  CHANGE', w/2, h/2 + 1); });
    planeMesh(g, 0.17, 0.03, new THREE.MeshBasicMaterial({ map: cupTex, transparent: true }), PX, 1.128, PZ + 0.003);
    // 面板底部彩色飾條與小貼紙
    box(g, 0.23, 0.026, 0.006, accentM, PX, 0.868, PZ + 0.014).castShadow = false;
    const noteTex = canvasTex(256, 96, (c,w,h)=>{
      c.fillStyle = '#f7f4e8'; c.fillRect(0, 0, w, h);
      c.strokeStyle = accCss; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
      c.fillStyle = '#2b333a'; c.font = '900 28px "Microsoft JhengHei", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('紙鈔・硬幣', w/2, 34);
      c.font = '700 20px Arial, sans-serif'; c.fillText('BILL & COIN', w/2, 68);
    });
    planeMesh(g, 0.15, 0.058, new THREE.MeshBasicMaterial({ map: noteTex }), PX, 0.935, PZ + 0.003);
  }

  // ---- 下半部立面：取物口（凹槽＋透明擋板）、宣傳貼紙、通風柵、回收標章 ----
  {
    const FZC = 0.39;
    ink(box(g, 0.055, 0.71, 0.05, bodyM, -0.4275, 0.485, FZC));                        // 左窄條
    ink(box(g, 0.325, 0.71, 0.05, bodyM, 0.3225, 0.485, FZC));                         // 右下大面板
    ink(box(g, 0.56, 0.32, 0.05, bodyM, -0.12, 0.68, FZC));                            // 取物口上方橫板
    ink(box(g, 0.56, 0.05, 0.05, bodyM, -0.12, 0.155, FZC));                           // 取物口下方橫條
    // 取物口凹槽＋金屬框邊
    box(g, 0.56, 0.34, 0.24, S.darkM, -0.12, 0.35, 0.24).castShadow = false;
    ink(box(g, 0.022, 0.38, 0.024, S.metalD, -0.413, 0.35, 0.415));
    ink(box(g, 0.022, 0.38, 0.024, S.metalD, 0.173, 0.35, 0.415));
    ink(box(g, 0.608, 0.022, 0.024, S.metalD, -0.12, 0.531, 0.415));
    ink(box(g, 0.608, 0.022, 0.024, S.metalD, -0.12, 0.169, 0.415));
    box(g, 0.54, 0.02, 0.2, mat(0x2a333b, 0.8), -0.12, 0.51, 0.25).castShadow = false;  // 凹槽頂內緣
    box(g, 0.54, 0.035, 0.16, mat(0x39444e, 0.8), -0.12, 0.20, 0.29).castShadow = false; // 凹槽底托盤
    // 透明擋板（上掀）
    const fg = new THREE.Group(); fg.position.set(-0.12, 0.355, 0.409); fg.rotation.x = 0.1; g.add(fg);
    const flap = box(fg, 0.55, 0.30, 0.016, S.flapM, 0, 0, 0); flap.castShadow = false; flap.renderOrder = 6;
    box(fg, 0.55, 0.03, 0.022, mat(0x2b353e, 0.5, 0.3), 0, 0.15, 0.002).castShadow = false; // 上緣把手條
    const pushTex = canvasTex(256, 48, (c,w,h)=>{ c.clearRect(0,0,w,h); c.fillStyle = 'rgba(255,255,255,0.88)'; c.font = '900 28px "Microsoft JhengHei", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('取物口  PUSH', w/2, h/2 + 1); });
    const push = planeMesh(fg, 0.36, 0.068, new THREE.MeshBasicMaterial({ map: pushTex, transparent: true, depthWrite: false }), 0, -0.02, 0.012);
    push.renderOrder = 7;
    // 宣傳貼紙（取物口上方）
    const adTex = canvasTex(448, 160, (c,w,h)=>{
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, accCssLight); gr.addColorStop(1, accCss);
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,0.16)';
      for(let x = -60; x < w; x += 70){ c.beginPath(); c.moveTo(x, h); c.lineTo(x + 46, 0); c.lineTo(x + 78, 0); c.lineTo(x + 32, h); c.closePath(); c.fill(); }
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12);
      c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '900 58px "Microsoft JhengHei", "Noto Sans TC", sans-serif'; c.fillText(slogan, w/2, 66);
      c.font = '700 24px Arial, sans-serif'; c.fillStyle = 'rgba(255,255,255,0.92)'; c.fillText('ICE COLD · 24H · 100% FRESH', w/2, 122);
    });
    planeMesh(g, 0.44, 0.155, new THREE.MeshBasicMaterial({ map: adTex }), -0.12, 0.68, 0.4165);
    // 通風柵
    const ventTex = canvasTex(256, 160, (c,w,h)=>{
      c.fillStyle = bodyCss; c.fillRect(0, 0, w, h);
      for(let i = 0; i < 5; i++){
        const y = 25 + i * 25;
        c.fillStyle = 'rgba(30,38,44,0.82)'; c.beginPath(); c.roundRect(20, y, w - 40, 11, 5); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(24, y + 11, w - 48, 2.5);
      }
    });
    planeMesh(g, 0.22, 0.135, new THREE.MeshBasicMaterial({ map: ventTex }), 0.3225, 0.235, 0.4165);
    // 回收標章貼紙
    const ecoTex = canvasTex(256, 160, (c,w,h)=>{
      c.fillStyle = '#f6f8f4'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#2e8b57'; c.fillRect(0, 0, w, 34);
      c.fillStyle = '#fff'; c.font = '900 22px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ECO · RECYCLE', w/2, 18);
      c.strokeStyle = '#2e8b57'; c.lineWidth = 8; c.beginPath(); c.arc(58, 96, 30, 0.4, Math.PI * 1.8); c.stroke();
      c.fillStyle = '#2e8b57'; c.beginPath(); c.moveTo(74, 62); c.lineTo(96, 82); c.lineTo(66, 92); c.closePath(); c.fill();
      c.fillStyle = '#2b3a33'; c.font = '900 38px "Microsoft JhengHei", Arial, sans-serif'; c.fillText('空瓶回收', 168, 92);
      c.font = '700 18px Arial, sans-serif'; c.fillStyle = '#4f6a5f'; c.fillText('請投入回收箱', 168, 128);
    });
    planeMesh(g, 0.21, 0.125, new THREE.MeshBasicMaterial({ map: ecoTex }), 0.3225, 0.635, 0.4165);
    // 右下小標語
    const badgeTex = canvasTex(256, 64, (c,w,h)=>{
      c.fillStyle = accCss; c.beginPath(); c.roundRect(4, 8, w - 8, h - 16, 12); c.fill();
      c.fillStyle = '#fff'; c.font = '900 28px "Microsoft JhengHei", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(price + ' · 24H 營業', w/2, h/2 + 2);
    });
    planeMesh(g, 0.22, 0.055, new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true }), 0.3225, 0.50, 0.4165);
  }
  return g;
}

function addPostBox(parent, x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cyl(g, 0.2, 0.22, 0.16, mat(0x3a3f43, 0.6), 0, 0.08, 0, 12);
  ink(cyl(g, 0.19, 0.19, 1.05, mat(0xd93b3b, 0.5), 0, 0.68, 0, 16));
  cyl(g, 0.215, 0.215, 0.06, mat(0xb02e2e, 0.5), 0, 1.24, 0, 16);
  cyl(g, 0.16, 0.19, 0.08, mat(0xd93b3b, 0.5), 0, 1.31, 0, 16);
  box(g, 0.24, 0.05, 0.04, mat(0x1e2226, 0.7), 0, 1.0, 0.19);
  return g;
}

function addSakuraTree(parent, x, z, s = 1, leaf = false){
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  ink(cyl(g, 0.11, 0.18, 2.3, mat(0x6b4a36, 0.9), 0, 1.15, 0, 8));
  const tips = [];
  for(let i=0;i<5;i++){
    const a = i/5*Math.PI*2 + rand()*0.5, len = 1.0 + rand()*0.55, tilt = 0.55 + rand()*0.3;
    const tip = new THREE.Vector3(Math.cos(a)*Math.sin(tilt)*len, 2.05 + Math.cos(tilt)*len, Math.sin(a)*Math.sin(tilt)*len);
    tubeBetween(g, new THREE.Vector3(0, 1.85, 0), tip, 0.055, mat(0x6b4a36, 0.9));
    tips.push(tip);
  }
  const pinks = leaf ? [0x5e8f5a, 0x74a56c, 0x4a7a52, 0x699a62] : [0xf4bccf, 0xf9d6e0, 0xe9a2bd, 0xf7c9d8];
  for(const tip of tips){
    for(let j=0;j<5;j++){
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.52 + rand()*0.34, 1), mat(pick(pinks), 0.9));
      b.position.set(tip.x + (rand()-0.5)*0.9, tip.y + 0.1 + (rand()-0.5)*0.5, tip.z + (rand()-0.5)*0.9);
      b.rotation.set(rand()*3, rand()*3, rand()*3); b.castShadow = true; g.add(b);
    }
  }
  const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), mat(pinks[1], 0.9));
  top.position.set(0, 3.45, 0); top.castShadow = true; g.add(top);
  return g;
}

/* 夜間店面透光用的柔和暖光貼圖 */
let _shopGlowTex = null, _shopPoolTex = null;
function shopGlowTex(){
  if(!_shopGlowTex) _shopGlowTex = canvasTex(128, 128, (c,w,h)=>{
    const gr = c.createRadialGradient(w/2, h*0.56, 4, w/2, h*0.56, w*0.66);
    gr.addColorStop(0, 'rgba(255,228,176,0.95)');
    gr.addColorStop(0.5, 'rgba(255,198,124,0.52)');
    gr.addColorStop(1, 'rgba(255,180,90,0)');
    c.fillStyle = gr; c.fillRect(0,0,w,h);
  });
  return _shopGlowTex;
}
function shopPoolTex(){
  if(!_shopPoolTex) _shopPoolTex = canvasTex(256, 256, (c,w,h)=>{
    // 橢圓形暖光：中心靠近店門側，左右與街道方向都漸淡到 0，避免出現平面邊界
    c.save();
    c.translate(w/2, h*0.16);
    c.scale(1, (h*0.84)/(w*0.5));
    const gr = c.createRadialGradient(0, 0, 6, 0, 0, w*0.5);
    gr.addColorStop(0, 'rgba(255,214,152,0.95)');
    gr.addColorStop(0.36, 'rgba(255,190,112,0.55)');
    gr.addColorStop(0.7, 'rgba(255,170,82,0.2)');
    gr.addColorStop(1, 'rgba(255,160,70,0)');
    c.fillStyle = gr; c.fillRect(-w, -h, w*2, h*2);
    c.restore();
  });
  return _shopPoolTex;
}

function addTownHouse(parent, map, o){
  const w = o.x2 - o.x1, cx = (o.x1 + o.x2)/2, d = o.depth || 6.2;
  const zF = o.zFront, zC = zF - d/2, H = (o.floors === 2 ? 5.4 : 3.3);
  const g = new THREE.Group(); parent.add(g);
  const wallC = o.wall || A.plaster;
  const wood = mat(A.wood, 0.85), woodD = mat(A.woodDark, 0.85);
  const FY = 0.56, GF = 3.02;
  const doorX = o.doorX !== undefined ? o.doorX : cx + w*0.2;
  const winW = Math.min(2.35, w*0.40);
  let winX = doorX > cx ? o.x1 + w*0.30 : o.x2 - w*0.30;
  if(Math.abs(winX - doorX) < winW/2 + 0.85) winX = doorX > cx ? o.x1 + winW/2 + 0.55 : o.x2 - winW/2 - 0.55;

  // 共用玻璃材質（透明穿透感）
  const shopGlass = new THREE.MeshPhysicalMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1, emissive: 0x9fc4d6, emissiveIntensity: 0.12 });
  // 夜間透光材料（env 驅動透明度）：mode 'sign' 隨天色、'lamp' 隨路燈時段
  const glowMats = [];
  const addShopGlow = (mesh, base, mode)=>{ mesh.renderOrder = 5; glowMats.push({ mat: mesh.material, base, mode }); };

  // ---- 基座 ----
  ink(box(g, w + 0.12, 0.42, d + 0.1, mat(A.stone, 0.9), cx, 0.21, zC));

  // ---- 外殼：一樓空心（前牆開門窗洞可看進店內），二樓實心 ----
  const wallM = mat(wallC, 0.9);
  for(const sxx of [o.x1 + 0.1, o.x2 - 0.1]) box(g, 0.2, GF - 0.42, d, wallM, sxx, 0.42 + (GF - 0.42)/2, zC);
  box(g, w, GF - 0.42, 0.22, wallM, cx, 0.42 + (GF - 0.42)/2, zF - d + 0.11);
  box(g, w, H - GF, d, wallM, cx, GF + (H - GF)/2, zC);
  // 一樓室內地板、天花板、後牆木飾板、室內木柱
  box(g, w - 0.4, 0.06, d - 0.42, mat(o.floorC || 0x8a6a48, 0.8), cx, FY - 0.03, zC - 0.02).castShadow = false;
  box(g, w - 0.4, 0.05, d - 0.4, mat(0xf0e6d0, 0.85), cx, GF - 0.09, zC).castShadow = false;
  planeMesh(g, w - 0.5, 2.1, mat(0xc9a36e, 0.85), cx, FY + 1.05, zF - d + 0.235);
  for(const px of [o.x1 + 0.28, o.x2 - 0.28]) box(g, 0.12, GF - 0.6, 0.12, woodD, px, 0.42 + (GF - 0.42)/2, zF - 0.55);

  // ---- 一樓前牆：依門窗開口切成牆段 ----
  const openY = [0.42, 0.56, 0.98, 2.34, 2.42, GF];
  const openings = [
    { x1: doorX - 0.5, x2: doorX + 0.5, y1: 0.56, y2: 2.34 },
    { x1: winX - winW/2, x2: winX + winW/2, y1: 0.98, y2: 2.42 },
  ];
  for(let i=0;i<openY.length-1;i++){
    const ya = openY[i], yb = openY[i+1], midY = (ya + yb)/2;
    let segs = [[o.x1, o.x2]];
    for(const op of openings){
      if(!(midY > op.y1 && midY < op.y2)) continue;
      const next = [];
      for(const [sx1, sx2] of segs){
        if(op.x2 <= sx1 || op.x1 >= sx2) next.push([sx1, sx2]);
        else { if(op.x1 > sx1) next.push([sx1, op.x1]); if(op.x2 < sx2) next.push([op.x2, sx2]); }
      }
      segs = next;
    }
    for(const [sx1, sx2] of segs){
      if(sx2 - sx1 < 0.03) continue;
      box(g, sx2 - sx1, yb - ya, 0.16, wallM, (sx1 + sx2)/2, (ya + yb)/2, zF - 0.02);
    }
  }
  // 木構外框與腰樑
  for(const px of [o.x1 + 0.08, o.x2 - 0.08]) ink(box(g, 0.17, H, 0.17, woodD, px, H/2, zF + 0.02));
  ink(box(g, w + 0.12, 0.16, 0.18, woodD, cx, 0.46, zF + 0.02));
  ink(box(g, w + 0.12, 0.2, 0.18, woodD, cx, GF + 0.02, zF + 0.02));
  ink(box(g, w + 0.12, 0.2, 0.18, woodD, cx, H - 0.06, zF + 0.02));
  // 牆裙（避開門洞）
  for(const [px1, px2] of [[o.x1 + 0.12, doorX - 0.62], [doorX + 0.62, o.x2 - 0.12]]){
    if(px2 - px1 > 0.2) box(g, px2 - px1, 0.46, 0.04, mat(0x9a8a72, 0.9), (px1 + px2)/2, 0.7, zF + 0.07).castShadow = false;
  }

  // ---- 展示窗：透明玻璃＋木窗框＋窗台＋中央框條 ----
  const winCY = (0.98 + 2.42)/2, winH = 2.42 - 0.98;
  // 窗內暖光霧面（加法混合，位於玻璃後方）
  {
    const gm = new THREE.MeshBasicMaterial({ map: shopGlowTex(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const gp = planeMesh(g, winW, winH, gm, winX, winCY, zF + 0.058);
    addShopGlow(gp, 0.42, 'sign');
  }
  const gl = planeMesh(g, winW, winH, shopGlass, winX, winCY, zF + 0.065); gl.renderOrder = 6;
  for(const sxx of [-1, 1]) box(g, 0.09, winH + 0.1, 0.14, woodD, winX + sxx*(winW/2 + 0.02), winCY, zF + 0.05);
  box(g, winW + 0.24, 0.08, 0.18, woodD, winX, 2.42 + 0.05, zF + 0.06);
  box(g, winW + 0.28, 0.09, 0.26, woodD, winX, 0.965, zF + 0.1);
  box(g, 0.055, winH, 0.1, woodD, winX, winCY, zF + 0.07).castShadow = false;
  box(g, winW, 0.05, 0.1, woodD, winX, 1.72, zF + 0.07).castShadow = false;
  const streak = planeMesh(g, 0.09, winH*0.8, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, depthWrite: false }), winX - winW*0.22, winCY, zF + 0.075);
  streak.rotation.z = -0.35;

  // ---- 店門：門框、門檻石、半開玻璃門、把手、暖簾 ----
  for(const sxx of [-1, 1]) ink(box(g, 0.1, 1.94, 0.16, woodD, doorX + sxx*0.55, 0.56 + 0.97, zF + 0.04));
  ink(box(g, 1.24, 0.11, 0.2, woodD, doorX, 2.39, zF + 0.06));
  ink(box(g, 1.16, 0.09, 0.34, mat(A.stone, 0.85), doorX, 0.47, zF + 0.14));
  // 門洞暖光霧面（讓店內光線從門口透出）
  {
    const dm = new THREE.MeshBasicMaterial({ map: shopGlowTex(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const dp = planeMesh(g, 0.96, 1.76, dm, doorX, 1.44, zF + 0.05);
    addShopGlow(dp, 0.3, 'sign');
  }
  // 店前人行道暖光池（夜晚／黃昏隨燈光時段亮起）
  {
    const pm = new THREE.MeshBasicMaterial({ map: shopPoolTex(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const pp = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(3.2, w * 0.78), 4.2), pm);
    pp.rotation.x = -Math.PI/2;
    pp.position.set(cx + (winX - cx) * 0.25, 0.048, zF + 1.85);
    pp.renderOrder = 4; g.add(pp);
    glowMats.push({ mat: pm, base: 0.42, mode: 'lamp' });
  }
  envHooks.push((e)=>{ for(const gm of glowMats) gm.mat.opacity = gm.base * (gm.mode === 'lamp' ? e.lamp : e.sign); });
  {
    const dg = new THREE.Group(); dg.position.set(doorX - 0.48, 0.56, zF - 0.06); dg.rotation.y = 0.85; g.add(dg);
    const dw = 0.94, dh = 1.82;
    box(dg, 0.08, dh, 0.05, woodD, 0.04, dh/2, 0);
    box(dg, 0.08, dh, 0.05, woodD, dw - 0.04, dh/2, 0);
    box(dg, dw, 0.1, 0.05, woodD, dw/2, dh - 0.05, 0);
    box(dg, dw, 0.16, 0.05, woodD, dw/2, 0.08, 0);
    const dgl = planeMesh(dg, dw - 0.16, dh - 0.28, shopGlass, dw/2, dh/2 + 0.04, 0.01); dgl.renderOrder = 6;
    box(dg, 0.05, 0.18, 0.05, mat(0xb8c2ca, 0.35, 0.8), dw - 0.14, 0.95, 0.055);
  }
  if(o.noren){
    const nTex = canvasTex(128, 96, (c,cw,ch)=>{
      c.fillStyle = o.noren; c.fillRect(0,0,cw,ch);
      c.fillStyle = '#fff'; c.font = '900 32px "Microsoft JhengHei", sans-serif'; c.textAlign='center'; c.textBaseline='middle';
      c.fillText(o.norenText || '營 業', cw/2, ch/2);
      c.fillStyle = 'rgba(0,0,0,0.25)'; for(let x=0;x<cw;x+=32) c.fillRect(x, 0, 2, ch);
    });
    planeMesh(g, 1.06, 0.42, new THREE.MeshToonMaterial({ map: nTex, gradientMap: TOON_RAMP, side: THREE.DoubleSide }), doorX, 2.2, zF + 0.17);
    const rod = cyl(g, 0.018, 0.018, 1.14, mat(0x6b4a2e, 0.8), doorX, 2.42, zF + 0.17, 8); rod.rotation.z = Math.PI/2;
  }

  // ---- 遮雨棚：條紋帆布＋前緣垂簾＋金屬支架 ----
  if(o.awning !== false){
    const at = canvasTex(256, 64, (c,cw,ch)=>{
      c.fillStyle = o.awning || '#b53b31'; c.fillRect(0,0,cw,ch);
      c.fillStyle = 'rgba(255,255,255,0.85)';
      for(let x=0;x<cw;x+=32) c.fillRect(x, 0, 14, ch);
    }, true);
    at.repeat.set(Math.max(1, Math.round(w/2.2)), 1);
    const awMat = new THREE.MeshToonMaterial({ map: at, gradientMap: TOON_RAMP });
    // 雨棚以建築中心對稱（寬 0.84w），後緣嵌入牆面
    const awW = w*0.84;
    const aw = new THREE.Mesh(new THREE.BoxGeometry(awW, 0.06, 1.06), awMat);
    aw.position.set(cx, 2.52, zF + 0.55); aw.rotation.x = 0.24; aw.castShadow = true; g.add(aw);
    ink(aw, 60);
    const val = new THREE.Mesh(new THREE.BoxGeometry(awW, 0.16, 0.04), awMat);
    val.position.set(cx, 2.31, zF + 1.07); val.castShadow = true; g.add(val);
    ink(val, 60);
    // 兩端鋼架：固定板貼牆，斜樑在帆布「下方」貼著雨棚底面延伸，帆布蓋在鐵架上面
    const brMat = mat(0x39444d, 0.5, 0.5);
    for(const sxx of [-1, 1]){
      const bx = cx + sxx * awW * 0.455;
      box(g, 0.09, 0.11, 0.035, brMat, bx, 2.588, zF + 0.078).castShadow = false;
      tubeBetween(g, new THREE.Vector3(bx, 2.582, zF + 0.075), new THREE.Vector3(bx, 2.349, zF + 1.035), 0.021, brMat);
      // 前緣勾住垂簾上端
      tubeBetween(g, new THREE.Vector3(bx, 2.349, zF + 1.035), new THREE.Vector3(bx, 2.262, zF + 1.10), 0.019, brMat);
    }
    // 前緣橫桿（帆布底下）連接兩支斜樑
    tubeBetween(g, new THREE.Vector3(cx - awW*0.455, 2.349, zF + 1.035), new THREE.Vector3(cx + awW*0.455, 2.349, zF + 1.035), 0.016, brMat);
  }

  // ---- 招牌：木框＋招牌面＋兩支小投射燈 ----
  {
    const sw = Math.min(w*0.72, 3.4), sh = 0.52, sy = H - 0.38;
    ink(box(g, sw + 0.16, sh + 0.12, 0.14, woodD, cx, sy, zF + 0.04));
    textLabel(g, o.title, o.sub, sw, sh - 0.04, cx, sy, zF + 0.115, 0, o.signBg || '#f3e7c9', o.signFg || '#4a3a2a', null, 0.22);
    for(const sxx of [-1, 1]){
      const lx = cx + sxx * sw*0.3;
      tubeBetween(g, new THREE.Vector3(lx, H - 0.03, zF + 0.06), new THREE.Vector3(lx, H - 0.12, zF + 0.36), 0.018, mat(0x39444d, 0.5, 0.5));
      const shd = cyl(g, 0.035, 0.075, 0.1, mat(0x39444d, 0.5, 0.5), lx, H - 0.16, zF + 0.4, 10); shd.rotation.x = 0.9;
      const bb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe6b0).multiplyScalar(1.3) }));
      bb.position.set(lx, H - 0.215, zF + 0.42); g.add(bb);
    }
  }

  // ---- 一樓店鋪內裝（實際的櫃台、商品、家具） ----
  {
    const FYl = FY;
    const backZ = zF - d + 0.46, midZ = zF - d/2;
    const pal = [0xe74c3c,0xf39c12,0x2e8b57,0x2471a3,0xf5b7b1,0xaf7ac5,0x82c91e,0xff922b,0x3bc9db,0xffd43b,0xf8f9f9,0xc0392b];
    const shop = o.shop || 'store';
    const addLamp = (lx, lz, color = 0xffe0b0, base = 7, dist = 8)=>{
      cyl(g, 0.012, 0.012, 0.42, mat(0x39444d, 0.5, 0.5), lx, GF - 0.33, lz, 6);
      const sh = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 12, 1, true), mat(0x39444d, 0.5, 0.5));
      sh.position.set(lx, GF - 0.56, lz); g.add(sh);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe6b8).multiplyScalar(1.5) }));
      bulb.position.set(lx, GF - 0.62, lz); g.add(bulb);
      const pl = new THREE.PointLight(color, base, dist, 2); pl.position.set(lx, GF - 0.72, lz); g.add(pl); registerInteriorLight(pl, base);
    };

    if(shop === 'diner' || shop === 'seafood'){
      // 吧台＋高腳椅＋吧台小物
      const cw = Math.min(w*0.55, 3.6), ccx = cx - w*0.05;
      ink(box(g, cw, 0.86, 0.5, mat(0x8a5a3a, 0.8), ccx, FYl + 0.43, midZ + 0.5));
      box(g, cw + 0.14, 0.07, 0.62, mat(0xd8c6a6, 0.6), ccx, FYl + 0.9, midZ + 0.5);
      box(g, cw - 0.1, 0.06, 0.03, mat(0x39444d, 0.5), ccx, FYl + 0.55, midZ + 0.76).castShadow = false;
      for(let i=0;i<4;i++){
        const sx = ccx - cw/2 + 0.45 + i*(cw - 0.9)/3;
        cyl(g, 0.16, 0.17, 0.05, mat(0xb03a2e, 0.6), sx, FYl + 0.6, midZ + 0.95, 12);
        cyl(g, 0.03, 0.04, 0.56, mat(0x39444d, 0.5, 0.5), sx, FYl + 0.3, midZ + 0.95, 8);
        cyl(g, 0.15, 0.15, 0.03, mat(0x39444d, 0.5, 0.5), sx, FYl + 0.02, midZ + 0.95, 10);
      }
      for(let i=0;i<5;i++) cyl(g, 0.07, 0.05, 0.07, mat(i % 2 ? 0xf4f1ea : 0xb03a2e, 0.5), ccx - cw/2 + 0.35 + i*0.36, FYl + 0.97, midZ + 0.5, 10);
      // 後牆酒瓶架
      const scx = winX > cx ? cx - w*0.21 : cx + w*0.21, scw = w*0.44;
      for(const [ry, cols] of [[1.5, 7], [2.02, 7]]){
        box(g, scw, 0.05, 0.22, woodD, scx, FYl + ry, backZ + 0.12).castShadow = false;
        for(let i=0;i<cols;i++){
          const bx = scx - scw*0.45 + i*(scw*0.9)/(cols - 1);
          cyl(g, 0.03, 0.04, 0.22 + (i % 3)*0.03, mat(pal[i % pal.length], 0.45), bx, FYl + ry + 0.135, backZ + 0.14, 8);
        }
      }
      // 菜單黑板（後牆）
      const menuTex = canvasTex(512, 160, (c,cw2,ch)=>{
        c.fillStyle = '#22302a'; c.fillRect(0,0,cw2,ch);
        c.strokeStyle = '#8a6a48'; c.lineWidth = 10; c.strokeRect(5,5,cw2-10,ch-10);
        c.fillStyle = '#f4ead0'; c.textAlign = 'center'; c.font = '900 34px "Microsoft JhengHei", sans-serif';
        c.fillText('今日特餐', cw2/2, 44);
        c.font = '700 24px monospace'; c.fillStyle = '#e8d9a8';
        c.fillText('海鮮丼 120   烤魚定食 150', cw2/2, 86);
        c.fillText('關東煮 60    味噌湯 30', cw2/2, 124);
      });
      planeMesh(g, w*0.36, 0.62, new THREE.MeshToonMaterial({ map: menuTex, gradientMap: TOON_RAMP, emissive: 0xffffff, emissiveMap: menuTex, emissiveIntensity: 0.25 }), winX, FYl + 2.05, zF - d + 0.24);
      // 小餐桌＋兩張椅子（窗邊）
      ink(cyl(g, 0.42, 0.42, 0.05, mat(0xc9a36e, 0.7), winX, FYl + 0.72, zF - 1.1, 16));
      cyl(g, 0.05, 0.16, 0.7, mat(0x39444d, 0.5, 0.5), winX, FYl + 0.36, zF - 1.1, 10);
      for(const sxx of [-1, 1]){
        box(g, 0.34, 0.05, 0.34, mat(0x6b4a2e, 0.8), winX + sxx*0.62, FYl + 0.44, zF - 1.1);
        box(g, 0.34, 0.44, 0.05, mat(0x6b4a2e, 0.8), winX + sxx*0.62, FYl + 0.66, zF - 1.1 + sxx*0.14);
        for(const fx of [-0.13, 0.13]) for(const fz of [-0.13, 0.13]) cyl(g, 0.02, 0.02, 0.44, mat(0x4a3626, 0.8), winX + sxx*0.62 + fx, FYl + 0.22, zF - 1.1 + fz, 6);
      }
      addLamp(ccx, zF - 1.85, 0xffd29a, 16, 13);
    } else if(shop === 'office'){
      // 服務櫃台（避開展示窗，設在另一側）
      const ccx = cx - (winX - cx) * 0.62, cw = winW;
      ink(box(g, cw, 0.86, 0.5, mat(0xe8e4d8, 0.7), ccx, FYl + 0.43, zF - 1.15));
      box(g, cw + 0.08, 0.06, 0.62, mat(0x6b4a2e, 0.7), ccx, FYl + 0.89, zF - 1.15);
      box(g, cw - 0.5, 0.3, 0.02, mat(0x1f5f8a, 0.6), ccx, FYl + 0.55, zF - 0.89);
      box(g, 0.42, 0.3, 0.04, mat(0x22262b, 0.5), ccx - 0.3, FYl + 1.06, zF - 1.3);
      box(g, 0.1, 0.12, 0.08, mat(0x22262b, 0.5), ccx - 0.3, FYl + 0.96, zF - 1.3);
      // 沙發組（面向前方，正對展示窗）＋茶几＋茶杯
      const sx = winX, sz = zF - 1.95;
      ink(box(g, 1.7, 0.34, 0.72, mat(0x7a4a32, 0.8), sx, FYl + 0.2, sz));
      box(g, 1.7, 0.42, 0.16, mat(0x7a4a32, 0.8), sx, FYl + 0.56, sz - 0.32);
      for(const ax of [-0.82, 0.82]) box(g, 0.16, 0.56, 0.72, mat(0x6a3e2a, 0.8), sx + ax, FYl + 0.34, sz);
      for(const cxx of [-0.4, 0.4]) box(g, 0.72, 0.12, 0.58, mat(0x9a5e40, 0.8), sx + cxx, FYl + 0.43, sz + 0.02);
      ink(box(g, 0.9, 0.06, 0.5, mat(0x6b4a2e, 0.7), sx, FYl + 0.4, sz + 0.78));
      for(const fx of [-0.36, 0.36]) box(g, 0.06, 0.38, 0.42, mat(0x4a3322, 0.8), sx + fx, FYl + 0.2, sz + 0.78);
      cyl(g, 0.06, 0.05, 0.1, mat(0xf4f1ea, 0.5), sx - 0.15, FYl + 0.48, sz + 0.78, 10);
      addPottedPlant(g, sx + 1.3, sz + 0.1, 0.8, true, FY);
      // 飲水機
      ink(rbox(g, 0.42, 1.25, 0.4, 0.04, mat(0xf0f2f2, 0.5), o.x1 + 0.75, FYl + 0.63, zF - 1.2));
      cyl(g, 0.14, 0.14, 0.36, mat(0x9fd4f0, 0.3), o.x1 + 0.75, FYl + 1.435, zF - 1.2, 12);
      // 後牆相框
      for(const [fx, fw] of [[-0.9, 0.8], [0.0, 1.2], [0.9, 0.7]]){
        box(g, fw, 0.6, 0.04, mat(0xc9a36e, 0.7), cx + fx, FYl + 1.75, zF - d + 0.24);
        box(g, fw - 0.1, 0.5, 0.02, mat(0x6a8a9a, 0.8), cx + fx, FYl + 1.75, zF - d + 0.22);
      }
      addLamp(cx, zF - 1.85, 0xffe0b0, 15, 13);
    } else if(shop === 'book'){
      // 書店：兩座書牆＋展示桌＋小櫃台
      for(const bx of [cx - w*0.2, cx + w*0.2]){
        ink(box(g, w*0.34, 2.0, 0.36, mat(0x6b4a2e, 0.8), bx, FYl + 1.0, backZ + 0.06));
        for(let r=0;r<5;r++){
          const ry = FYl + 0.28 + r*0.38;
          box(g, w*0.32, 0.03, 0.38, mat(0x8a6a48, 0.8), bx, ry, backZ + 0.1).castShadow = false;
          for(let c=0;c<9;c++){
            const bw = (w*0.30)/9;
            box(g, bw*0.72, 0.25 + ((r + c) % 3)*0.03, 0.14, mat(pal[(r*3 + c*5) % pal.length], 0.7), bx - w*0.15 + bw*(c + 0.5), ry + 0.14, backZ + 0.2).castShadow = false;
          }
        }
      }
      ink(box(g, 1.3, 0.7, 0.7, mat(0x7a5a3a, 0.8), winX, FYl + 0.35, zF - 1.55));
      for(let i=0;i<4;i++) box(g, 0.42, 0.05, 0.3, mat(pal[(i*4 + 2) % pal.length], 0.7), winX - 0.3 + (i % 2)*0.5, FYl + 0.755 + Math.floor(i/2)*0.055, zF - 1.55 + (i % 2)*0.1, i*0.3 - 0.2);
      ink(box(g, 1.2, 0.85, 0.5, mat(0x8a5a3a, 0.8), cx, FYl + 0.43, midZ + 0.6));
      box(g, 1.28, 0.06, 0.6, mat(0xd8c6a6, 0.6), cx, FYl + 0.89, midZ + 0.6);
      box(g, 0.36, 0.26, 0.3, mat(0x22262b, 0.5), cx + 0.3, FYl + 1.05, midZ + 0.6);
      addLamp(cx, zF - 1.85, 0xffdcab, 15, 13);
    } else {
      // 商店（柑仔店／製冰所／漁具行／船具行）：貨架＋玻璃冷藏櫃＋收銀櫃台＋商品箱
      for(const bx of [cx - w*0.2, cx + w*0.2]){
        ink(box(g, w*0.34, 1.95, 0.36, mat(0x6b4a2e, 0.8), bx, FYl + 0.98, backZ + 0.06));
        for(let r=0;r<4;r++){
          const ry = FYl + 0.3 + r*0.42;
          box(g, w*0.32, 0.03, 0.38, mat(0x8a6a48, 0.8), bx, ry, backZ + 0.1).castShadow = false;
          for(let c=0;c<7;c++){
            const cw = (w*0.30)/7;
            box(g, cw*0.74, 0.2 + ((r + c) % 2)*0.07, 0.15, mat(pal[(r*5 + c*3) % pal.length], 0.7), bx - w*0.15 + cw*(c + 0.5), ry + 0.13, backZ + 0.2).castShadow = false;
          }
        }
      }
      // 玻璃冷藏櫃（靠窗內側，透明門＋飲料）
      {
        const rx = winX > cx ? winX - 0.2 : winX + 0.2, fz = zF - 1.0;
        const fm = mat(0xf0f2f2, 0.5), fd = mat(0xdfe5e8, 0.5);
        box(g, 1.1, 0.09, 0.6, fm, rx, FYl + 0.045, fz);
        box(g, 1.1, 0.1, 0.6, fm, rx, FYl + 1.55, fz);
        box(g, 1.1, 1.55, 0.05, fd, rx, FYl + 0.78, fz - 0.275);
        for(const sxx of [-1, 1]) box(g, 0.05, 1.55, 0.6, fm, rx + sxx*0.525, FYl + 0.78, fz);
        for(let r=0;r<3;r++){
          const ry = FYl + 0.18 + r*0.42;
          box(g, 1.0, 0.03, 0.5, fd, rx, ry, fz + 0.02).castShadow = false;
          for(let c=0;c<6;c++) cyl(g, 0.038, 0.038, 0.17, mat(pal[(r*3 + c*2) % pal.length], 0.5), rx - 0.4 + c*0.16, ry + 0.1, fz + 0.06, 8);
        }
        // 玻璃門（兩扇）
        const cgl = planeMesh(g, 1.0, 1.3, shopGlass, rx, FYl + 0.82, fz + 0.305); cgl.renderOrder = 6;
        for(const sxx of [-1, 1]) box(g, 0.04, 1.34, 0.04, fm, rx + sxx*0.52, FYl + 0.82, fz + 0.31);
        box(g, 1.08, 0.05, 0.04, fm, rx, FYl + 1.5, fz + 0.31);
        box(g, 1.08, 0.05, 0.04, fm, rx, FYl + 0.14, fz + 0.31);
        box(g, 0.035, 1.34, 0.04, fm, rx, FYl + 0.82, fz + 0.31).castShadow = false;
        for(const sxx of [-1, 1]) box(g, 0.035, 0.34, 0.045, mat(0xb8c2ca, 0.35, 0.8), rx + sxx*0.08, FYl + 0.85, fz + 0.335);
        // 冷藏櫃上方小招牌
        const fSign = canvasTex(256, 64, (c,cw2,ch)=>{
          c.fillStyle = '#1f6f9a'; c.fillRect(0,0,cw2,ch);
          c.fillStyle = '#fff'; c.font = '900 34px "Microsoft JhengHei", sans-serif'; c.textAlign='center'; c.textBaseline='middle';
          c.fillText('冷 飲', cw2/2, ch/2 + 2);
        });
        planeMesh(g, 0.9, 0.24, emissiveMat(fSign, 0.6), rx, FYl + 1.76, fz + 0.32);
      }
      // 收銀櫃台（另一側）
      const bx2 = doorX > winX ? o.x2 - w*0.28 : o.x1 + w*0.28;
      ink(box(g, 1.5, 0.86, 0.55, mat(0xe8e4d8, 0.7), bx2, FYl + 0.43, midZ + 0.55));
      box(g, 1.58, 0.06, 0.64, mat(0x0f766e, 0.6), bx2, FYl + 0.9, midZ + 0.55);
      box(g, 0.42, 0.3, 0.34, mat(0x22262b, 0.5), bx2 - 0.3, FYl + 1.08, midZ + 0.55);
      box(g, 0.24, 0.18, 0.2, mat(0x39444d, 0.5), bx2 + 0.25, FYl + 1.02, midZ + 0.55);
      ink(rbox(g, 0.55, 0.4, 0.45, 0.03, mat(0x8a6f4a, 0.9), bx2 - 0.7, FYl + 0.2, midZ + 1.05, 0.2));
      ink(rbox(g, 0.5, 0.34, 0.42, 0.03, mat(0x7d6a52, 0.9), bx2 - 0.7, FYl + 0.57, midZ + 1.05, -0.12));
      addLamp(cx, zF - 1.85, 0xffdcab, 15, 13);
    }
  }

  // ---- 二樓：暖光窗簾窗（玻璃＋框）與陽台 ----
  if(o.floors === 2){
    const mkUpperWin = (ux, uw, uh, uy)=>{
      const back = canvasTex(128, 160, (c,cw,ch)=>{
        const gr = c.createLinearGradient(0,0,0,ch); gr.addColorStop(0,'#ffe7b4'); gr.addColorStop(1,'#e0a85e');
        c.fillStyle = gr; c.fillRect(0,0,cw,ch);
        c.fillStyle = 'rgba(120,80,45,0.35)'; c.fillRect(14, ch*0.55, cw*0.42, ch*0.4); c.fillRect(cw*0.7, ch*0.62, cw*0.22, ch*0.3);
        c.fillStyle = 'rgba(255,255,255,0.55)';
        c.beginPath(); c.moveTo(0,0); c.lineTo(30,0); c.quadraticCurveTo(14, ch*0.5, 26, ch); c.lineTo(0, ch); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(cw,0); c.lineTo(cw-30,0); c.quadraticCurveTo(cw-14, ch*0.5, cw-26, ch); c.lineTo(cw, ch); c.closePath(); c.fill();
        c.fillStyle = 'rgba(80,50,25,0.5)'; c.fillRect(0, ch*0.46, cw, 4);
      });
      planeMesh(g, uw, uh, emissiveMat(back, 0.55), ux, uy, zF + 0.035);
      const gl2 = planeMesh(g, uw, uh, shopGlass, ux, uy, zF + 0.075); gl2.renderOrder = 6;
      for(const sxx of [-1, 1]) box(g, 0.08, uh + 0.1, 0.12, woodD, ux + sxx*(uw/2 + 0.015), uy, zF + 0.06);
      box(g, uw + 0.2, 0.07, 0.15, woodD, ux, uy + uh/2 + 0.04, zF + 0.07);
      box(g, uw + 0.24, 0.08, 0.2, woodD, ux, uy - uh/2 - 0.04, zF + 0.09);
      box(g, 0.05, uh, 0.1, woodD, ux, uy, zF + 0.07).castShadow = false;
    };
    mkUpperWin(cx - w*0.21, winW*0.9, 0.94, 4.0);
    mkUpperWin(cx + w*0.21, winW*0.9, 0.94, 4.0);
    // 陽台：底板、斜撐、欄杆、盆栽
    ink(box(g, w*0.86, 0.1, 0.52, woodD, cx, 3.5, zF + 0.29));
    for(const bx of [cx - w*0.34, cx + w*0.34]){
      tubeBetween(g, new THREE.Vector3(bx, 3.0, zF + 0.06), new THREE.Vector3(bx, 3.45, zF + 0.5), 0.035, woodD);
    }
    for(let i=0;i<=13;i++) box(g, 0.045, 0.5, 0.045, wood, cx - w*0.42 + i*w*0.84/13, 3.8, zF + 0.5);
    box(g, w*0.88, 0.07, 0.07, woodD, cx, 4.07, zF + 0.5);
    box(g, w*0.88, 0.045, 0.045, wood, cx, 3.82, zF + 0.5);
    addPottedPlant(g, cx - w*0.32, zF + 0.34, 0.52, true, 3.55);
    addPottedPlant(g, cx + w*0.33, zF + 0.34, 0.5, false, 3.55);
  }

  // ---- 屋頂、煙囪、冷氣室外機、側窗、碰撞 ----
  addTiledRoof(g, cx, H, zC, w + 0.55, d + 0.55, 1.38 + (o.floors === 2 ? 0.28 : 0), wallC);
  if(o.floors === 2) ink(box(g, 0.42, 1.2, 0.42, mat(0x9c8f7c, 0.9), cx - w*0.28, H + 1.25, zC - 0.9));
  const ac = new THREE.Group(); ac.position.set(o.x2 - 0.72, 2.0, zF + 0.3); g.add(ac);
  ink(rbox(ac, 0.72, 0.5, 0.3, 0.04, mat(0xc8cdd0, 0.6), 0, 0, 0));
  const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 14), mat(0x3a444c, 0.6));
  fan.rotation.x = Math.PI/2; fan.position.set(-0.14, 0, 0.16); ac.add(fan);
  latticeWindow(g, o.x1 - 0.01, 1.78, zC + 0.4, 1.3, 1.1, -Math.PI/2, { dim: true });
  latticeWindow(g, o.x2 + 0.01, 1.78, zC + 0.4, 1.3, 1.1, Math.PI/2, { dim: true });
  map.colliders.push({ x1: o.x1 - 0.15, z1: zF - d - 0.15, x2: o.x2 + 0.15, z2: zF + 0.5 });
  return { g, cx, H, zC, w };
}
