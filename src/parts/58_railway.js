/* ============================= 鐵道、雨港站月台與復古電車（參考 sakura-town tram；本次改為空心車體＋透明窗＋內裝） ============================= */
const TRACK_Z = 6.7;
const WIRE_Y = 4.52;

function makeRailwayTram(){
  const tram = new THREE.Group();
  const cream = 0xf1e3bd, green = 0x3e7f6c, dark = 0x2f3a40, roofC = 0xd6d1bd, steel = 0x39424a;
  const mCream = mat(cream, 0.55), mGreen = mat(green, 0.5), mDark = mat(dark, 0.7, 0.3), mRoof = mat(roofC, 0.55);
  const mSteel = mat(steel, 0.4, 0.6), mChrome = mat(0xb9c4cc, 0.3, 0.8);
  const tramGlass = new THREE.MeshPhysicalMaterial({
    color: 0xcfe6ee, transparent: true, opacity: 0.14, roughness: 0.04, metalness: 0,
    side: THREE.DoubleSide, depthWrite: false, clearcoat: 1.0, emissive: 0x9fc4d6, emissiveIntensity: 0.12
  });
  const add = (p, w,h,d, mm, x,y,z, ry=0)=>{ const m = box(p, w,h,d, mm, x,y,z, ry); ink(m); return m; };
  const addPlain = (p, w,h,d, mm, x,y,z, ry=0)=>{ const m = box(p, w,h,d, mm, x,y,z, ry); m.castShadow = false; return m; };
  const WIN_BOT = 1.28, WIN_TOP = 2.1, FLOOR_Y = 0.71, CEIL_Y = 2.1;

  /* ---- 底盤與轉向架 ---- */
  addPlain(tram, 7.9, 0.26, 1.86, mDark, 0, 0.52, 0);
  for(const bx of [-2.55, 2.55]){
    add(tram, 1.55, 0.22, 1.7, mat(0x2a3339, 0.7), bx, 0.33, 0);
    for(const wx of [bx - 0.46, bx + 0.46]) for(const wz of [-0.56, 0.56]){
      const w = cyl(tram, 0.31, 0.31, 0.09, mSteel, wx, 0.31, wz, 18); w.rotation.x = Math.PI/2;
      const hub = cyl(tram, 0.12, 0.12, 0.11, mChrome, wx, 0.31, wz, 12); hub.rotation.x = Math.PI/2;
      for(let a=0;a<4;a++){ const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), mChrome); const ang = a*Math.PI/2; bolt.position.set(wx + Math.cos(ang)*0.07, 0.31 + Math.sin(ang)*0.07, wz + (wz>0?0.056:-0.056)); tram.add(bolt); }
    }
    for(const s of [-1, 1]){
      box(tram, 1.2, 0.15, 0.07, mSteel, bx, 0.33, s*0.78);
      for(const sp of [-0.4, 0.4]) cyl(tram, 0.05, 0.05, 0.22, mSteel, bx + sp, 0.42, s*0.72, 8);
    }
  }

  /* ---- 地板、天花板、內裝骨架 ---- */
  ink(box(tram, 7.9, 0.06, 2.02, mat(0xb08a5a, 0.7), 0, FLOOR_Y, 0));
  box(tram, 7.9, 0.04, 2.02, mat(0xf0ead8, 0.8), 0, CEIL_Y, 0).castShadow = false;
  // 天花板燈條（實際光源＋發光體）
  const stripMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0c8).multiplyScalar(1.65) });
  for(const lx of [-2.4, -0.8, 0.8, 2.4]){
    box(tram, 1.25, 0.03, 0.16, stripMat, lx, CEIL_Y - 0.035, 0).castShadow = false;
    box(tram, 1.35, 0.03, 0.22, mat(0xd9d2be, 0.6), lx, CEIL_Y - 0.02, 0).castShadow = false;
  }
  // 車內實際點光源（夜晚透過玻璃灑到月台）
  for(const lx of [-2.2, 0, 2.2]){
    const pl = new THREE.PointLight(0xffdcae, 6, 6.5, 2);
    pl.position.set(lx, CEIL_Y - 0.2, 0); tram.add(pl); registerLampLight(pl, 6);
  }

  /* ---- 座椅 / 吊環 / 立柱 / 駕駛台 / 車內標語 ---- */
  const seatMat = mat(0x8a4a34, 0.75), seatBase = mat(0x5f4636, 0.8);
  for(const sz of [-1, 1]){
    box(tram, 4.3, 0.26, 0.3, seatBase, 0, 0.86, sz*0.78);
    box(tram, 4.3, 0.09, 0.44, seatMat, 0, 1.06, sz*0.72);
    const back = box(tram, 4.3, 0.38, 0.07, seatMat, 0, 1.36, sz*0.95);
    back.rotation.x = sz * 0.1;
    for(const ax of [-1.44, 0, 1.44]){
      box(tram, 0.05, 0.16, 0.44, seatBase, ax, 1.18, sz*0.76);
      box(tram, 0.05, 0.3, 0.05, mChrome, ax, 1.2, sz*0.54); // 扶手
    }
  }
  // 吊環
  for(const sz of [-0.42, 0.42]){
    tubeBetween(tram, new THREE.Vector3(-3.6, 1.98, sz), new THREE.Vector3(3.6, 1.98, sz), 0.016, mChrome);
    for(let i=0;i<9;i++){
      const sx = -2.4 + i*0.6;
      cyl(tram, 0.008, 0.008, 0.13, mat(0xd8d2c0, 0.5), sx, 1.915, sz, 5).castShadow = false;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.013, 6, 14), mat(0xe9e2cc, 0.5));
      ring.position.set(sx, 1.81, sz); tram.add(ring);
    }
  }
  // 立柱扶手
  for(const px of [-2.32, 2.32]) for(const pz of [-0.55, 0.55]){
    cyl(tram, 0.021, 0.021, CEIL_Y - FLOOR_Y - 0.04, mChrome, px, (CEIL_Y + FLOOR_Y)/2, pz, 8);
  }
  // 兩端駕駛台
  for(const sx of [-1, 1]){
    box(tram, 0.34, 0.4, 1.5, mat(0x3c4a52, 0.7), sx*3.78, 1.16, 0);
    cyl(tram, 0.03, 0.035, 0.22, mat(0x22262b, 0.6), sx*3.6, 1.44, 0.32, 8);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), mat(0xc0392b, 0.5)); kn.position.set(sx*3.58, 1.56, 0.32); tram.add(kn);
    box(tram, 0.42, 0.08, 0.42, seatMat, sx*3.25, 1.06, 0);
    box(tram, 0.08, 0.5, 0.42, seatMat, sx*3.03, 1.36, 0);
    cyl(tram, 0.02, 0.02, 0.42, mChrome, sx*3.52, 0.95, -0.35, 6);
    // 駕駛台前方小儀表燈
    box(tram, 0.02, 0.06, 0.5, new THREE.MeshBasicMaterial({ color: 0x7fd4a0 }), sx*3.6, 1.37, 0).castShadow = false;
  }
  // 車內懸掛標語（雙面，可從車外透過窗戶看到）
  const adTex1 = canvasTex(320, 96, (g,w,h)=>{
    g.fillStyle = '#f6efd8'; g.fillRect(0,0,w,h);
    g.strokeStyle = '#3e7f6c'; g.lineWidth = 6; g.strokeRect(4,4,w-8,h-8);
    g.fillStyle = '#2f5f52'; g.font = '900 38px "Microsoft JhengHei", sans-serif'; g.textAlign='center'; g.textBaseline='middle';
    g.fillText('請緊握扶手', w/2, h/2 + 2);
  });
  const adTex2 = canvasTex(320, 96, (g,w,h)=>{
    g.fillStyle = '#fbe9c8'; g.fillRect(0,0,w,h);
    g.strokeStyle = '#b03a2e'; g.lineWidth = 6; g.strokeRect(4,4,w-8,h-8);
    g.fillStyle = '#8a2a20'; g.font = '900 36px "Microsoft JhengHei", sans-serif'; g.textAlign='center'; g.textBaseline='middle';
    g.fillText('博愛座 請讓座', w/2, h/2 + 2);
  });
  const adMat1 = new THREE.MeshToonMaterial({ map: adTex1, gradientMap: TOON_RAMP, side: THREE.DoubleSide });
  const adMat2 = new THREE.MeshToonMaterial({ map: adTex2, gradientMap: TOON_RAMP, side: THREE.DoubleSide });
  for(const dx of [-1.5, -0.5, 0.5, 1.5]){
    const ad = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.19), Math.abs(dx) === 0.5 ? adMat1 : adMat2);
    ad.position.set(dx, 1.9, 0); tram.add(ad);
    for(const s of [-0.28, 0.28]) cyl(tram, 0.006, 0.006, 0.2, mChrome, dx + s, 2.0, 0, 4).castShadow = false;
  }

  /* ---- 車體外殼（真的挖空窗戶，玻璃透明） ---- */
  const sideZ = 1.1, th = 0.09;
  const winW = 0.72, winGap = 0.15, winN = 5, zoneStart = -2.25;
  const winCenters = [];
  for(let i=0;i<winN;i++) winCenters.push(zoneStart + winW/2 + i*(winW+winGap));
  const doorX = [-2.9, 2.9];
  for(const sz of [-1, 1]){
    const zw = sz * sideZ;
    // 下裙板（避開車門）
    for(const [x1, x2] of [[-4.12, -3.4], [-2.4, 2.4], [3.4, 4.12]]){
      add(tram, x2 - x1, 0.53, th, mGreen, (x1 + x2)/2, 0.975, zw);
    }
    // 腰線
    addPlain(tram, 8.26, 0.065, th + 0.03, mCream, 0, 1.262, zw);
    // 上簷板（窗戶上方，y 2.12..2.5）
    add(tram, 8.24, 0.38, th, mCream, 0, 2.31, zw);
    // 窗間立柱
    for(let i=0;i<winN-1;i++){
      const cx = winCenters[i] + winW/2 + winGap/2;
      add(tram, winGap + 0.01, WIN_TOP - WIN_BOT, th, mCream, cx, (WIN_TOP + WIN_BOT)/2, zw);
    }
    // 窗區與車門之間立柱、車端立柱
    for(const px of [-2.335, 2.335]) add(tram, 0.17, WIN_TOP - WIN_BOT, th, mCream, px, (WIN_TOP + WIN_BOT)/2, zw);
    for(const px of [-4.05, 4.05]) add(tram, 0.14, WIN_TOP - WIN_BOT, th, mCream, px, (WIN_TOP + WIN_BOT)/2, zw);
    // 窗戶玻璃與窗框
    for(const cx of winCenters){
      const gl = planeMesh(tram, winW, WIN_TOP - WIN_BOT, tramGlass, cx, (WIN_TOP + WIN_BOT)/2, sz*(sideZ - 0.005), sz > 0 ? 0 : Math.PI);
      gl.renderOrder = 6;
      // 窗框（上下橫框的 fy 為相對於窗戶中心的高度偏移）
      const winHalfH = (WIN_TOP - WIN_BOT) / 2;
      for(const [fw, fh, fx, fy] of [[winW + 0.04, 0.035, 0, winHalfH - 0.018], [winW + 0.04, 0.045, 0, -winHalfH + 0.022], [0.035, WIN_TOP - WIN_BOT, -winW/2 + 0.01, 0], [0.035, WIN_TOP - WIN_BOT, winW/2 - 0.01, 0]])
        box(tram, fw, fh, th + 0.02, mCream, cx + fx, (WIN_TOP + WIN_BOT)/2 + fy, zw).castShadow = false;
      // 玻璃反光斜條
      const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.62), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, depthWrite: false }));
      streak.position.set(cx - 0.16, 1.74, sz*(sideZ + 0.012)); streak.rotation.z = -0.35; streak.rotation.y = sz > 0 ? 0 : Math.PI; tram.add(streak);
    }
    // 車門（雙扇玻璃拉門）
    for(const dx of doorX){
      add(tram, 0.88, 0.52, th, mGreen, dx, 0.975, zw);                    // 門下板
      for(const s of [-1, 1]){
        const gx = dx + s*0.215;
        const gl = planeMesh(tram, 0.4, 0.84, tramGlass, gx, 1.67, sz*(sideZ - 0.004), sz > 0 ? 0 : Math.PI);
        gl.renderOrder = 6;
        for(const [fw, fh, fx, fy] of [[0.42, 0.04, 0, 0.42], [0.42, 0.05, 0, -0.42], [0.035, 0.84, -0.2, 0], [0.035, 0.84, 0.2, 0]])
          box(tram, fw, fh, th + 0.02, mCream, gx + fx, 1.67 + fy, zw).castShadow = false;
      }
      box(tram, 0.05, 0.88, th + 0.02, mDark, dx, 1.67, zw).castShadow = false;      // 門縫
      box(tram, 0.9, 0.06, th + 0.02, mDark, dx, 1.24, zw).castShadow = false;       // 門檻
      // 車門外側扶手
      cyl(tram, 0.017, 0.017, 0.62, mChrome, dx + 0.52, 1.5, sz*(sideZ + 0.06), 8);
    }
    // 側面腰線飾條 / 路線牌
    addPlain(tram, 8.26, 0.05, th + 0.03, mGreen, 0, 1.22, zw + sz*0.004);
    const sideTex = canvasTex(256, 64, (g,w,h)=>{
      g.fillStyle = '#f3e6c0'; g.fillRect(0,0,w,h);
      g.fillStyle = '#3e7f6c'; g.font = '900 36px "Microsoft JhengHei", sans-serif'; g.textAlign='center'; g.textBaseline='middle';
      g.fillText('雨港 YUGANG', w/2, h/2 + 2);
    });
    planeMesh(tram, 1.0, 0.22, new THREE.MeshToonMaterial({ map: sideTex, gradientMap: TOON_RAMP }), 0, 1.37, sz*(sideZ + 0.055), sz > 0 ? 0 : Math.PI);
    // 側面小細節：鉚釘 / 邊燈 / 側裙通風口
    for(const rx of [-3.9, -3.55, -2.15, 2.15, 3.55, 3.9]) for(const ry of [0.86, 1.02]){
      const rv = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), mChrome); rv.position.set(rx, ry, sz*(sideZ + 0.05)); tram.add(rv);
    }
    for(const mx of [-3.95, 3.95]){
      const mk = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffb040 }));
      mk.position.set(mx, 0.86, sz*(sideZ + 0.05)); tram.add(mk);
    }
    for(const vx of [-0.8, 0.8]) box(tram, 0.5, 0.14, 0.02, mat(0x2c5a4e, 0.6), vx, 0.86, sz*(sideZ + 0.05)).castShadow = false;
  }

  /* ---- 車頭 / 車尾（玻璃窗、專屬燈具位置、上方資訊帶） ---- */
  const headMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0c0).multiplyScalar(1.7) });
  const tailMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff3b30).multiplyScalar(1.1) });
  for(const sx of [-1, 1]){
    const xw = sx * 4.12;
    // 下裙板（綠）＋腰線
    add(tram, 0.1, 0.55, 2.08, mGreen, xw, 0.98, 0);
    addPlain(tram, 0.12, 0.06, 2.12, mCream, xw, 1.28, 0);
    // 上簷板與屋簷（資訊帶在玻璃上方，不重疊）
    add(tram, 0.1, 0.4, 2.08, mCream, xw, 2.3, 0);
    ink(rbox(tram, 0.38, 0.12, 2.24, 0.04, mCream, sx*4.16, 2.56, 0));
    // 邊柱與中央柱
    for(const pz of [-1.02, 1.02]) add(tram, 0.1, 0.82, 0.12, mCream, xw, 1.69, pz);
    add(tram, 0.1, 0.82, 0.08, mCream, xw, 1.69, 0);
    // 前擋玻璃（透明，可透視駕駛台）
    for(const pz of [-0.46, 0.46]){
      const gl = planeMesh(tram, 0.84, 0.8, tramGlass, sx*(4.125), 1.69, pz, sx > 0 ? Math.PI/2 : -Math.PI/2);
      gl.renderOrder = 6;
      for(const [fh, fy, fz] of [[0.04, 0.4, 0.46], [0.05, -0.4, 0.46]]) box(tram, 0.12, fh, 0.88, mCream, sx*4.13, 1.69 + fy, pz + fz - 0.46).castShadow = false;
      const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.15, depthWrite: false }));
      streak.position.set(sx*4.14, 1.74, pz - 0.16); streak.rotation.z = -0.35; streak.rotation.y = sx > 0 ? Math.PI/2 : -Math.PI/2; tram.add(streak);
    }
    // 雨刷
    for(const pz of [-0.46, 0.46]){
      tubeBetween(tram, new THREE.Vector3(sx*4.15, 1.32, pz - 0.3), new THREE.Vector3(sx*4.15, 1.66, pz + 0.05), 0.012, mDark);
      tubeBetween(tram, new THREE.Vector3(sx*4.15, 1.66, pz + 0.05), new THREE.Vector3(sx*4.15, 1.78, pz - 0.05), 0.012, mDark);
    }
    // 頭燈 / 尾燈（在擋風玻璃下方的腰帶上，與路線牌分開）
    for(const pz of [-0.62, 0.62]){
      const lampMat = sx > 0 ? headMat : tailMat;
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.07, 16), lampMat);
      lamp.rotation.z = Math.PI/2; lamp.position.set(sx*4.18, 1.16, pz); tram.add(lamp);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.02, 6, 18), mChrome);
      rim.rotation.y = Math.PI/2; rim.position.set(sx*4.185, 1.16, pz); tram.add(rim);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.014, 6, 18), mCream);
      ring.rotation.y = Math.PI/2; ring.position.set(sx*4.182, 1.16, pz); tram.add(ring);
    }
    // 路線號碼牌（中央，位於頭燈之間、不重疊）
    const numTex = canvasTex(128, 64, (g,w,h)=>{
      g.fillStyle = '#2f5a4c'; g.fillRect(0,0,w,h);
      g.strokeStyle = '#f3e6c0'; g.lineWidth = 5; g.strokeRect(4,4,w-8,h-8);
      g.fillStyle = '#f6e8c2'; g.font = '900 40px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('305', w/2, h/2 + 2);
    });
    planeMesh(tram, 0.4, 0.2, new THREE.MeshToonMaterial({ map: numTex, gradientMap: TOON_RAMP }), sx*4.176, 1.16, 0, sx > 0 ? Math.PI/2 : -Math.PI/2);
    // 目的地資訊牌（在上方簷板，不壓玻璃）
    const destTex = canvasTex(256, 48, (g,w,h)=>{
      g.fillStyle = '#141b20'; g.fillRect(0,0,w,h);
      g.fillStyle = '#ffd98a'; g.font = '900 30px "Microsoft JhengHei", sans-serif'; g.textAlign='center'; g.textBaseline='middle';
      g.fillText('雨港 YUGANG', w/2, h/2 + 2);
    });
    planeMesh(tram, 0.26, 0.1, new THREE.MeshBasicMaterial({ color: 0x1a2126 }), sx*4.176, 2.3, 0, sx > 0 ? Math.PI/2 : -Math.PI/2);
    planeMesh(tram, 1.3, 0.24, emissiveMat(destTex, 0.9), sx*4.185, 2.3, 0, sx > 0 ? Math.PI/2 : -Math.PI/2);
    // 保險桿 / 連結器 / 軟管
    add(tram, 0.2, 0.2, 1.95, mDark, sx*4.2, 0.62, 0);
    box(tram, 0.16, 0.14, 0.24, mat(0x232a30, 0.6), sx*4.3, 0.56, 0);
    for(const hz of [-0.32, 0.32]){
      const hose = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 12, Math.PI), mat(0x1c2228, 0.7));
      hose.position.set(sx*4.22, 0.74, hz); hose.rotation.y = Math.PI/2; hose.rotation.x = Math.PI; tram.add(hose);
    }
    // 後視鏡
    for(const s of [-1, 1]){
      tubeBetween(tram, new THREE.Vector3(sx*3.94, 2.14, s*1.12), new THREE.Vector3(sx*4.22, 2.08, s*1.36), 0.018, mDark);
      ink(rbox(tram, 0.05, 0.2, 0.13, 0.02, mDark, sx*4.24, 2.0, s*1.38));
      box(tram, 0.012, 0.15, 0.09, mChrome, sx*4.27, 2.0, s*1.38).castShadow = false;
    }
    // 端面鉚釘
    for(const py of [1.34, 2.12]) for(const pz of [-0.92, -0.25, 0.25, 0.92]){
      const rv = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), mChrome); rv.position.set(sx*4.176, py, pz); tram.add(rv);
    }
  }

  /* ---- 屋頂與車頂設備 ---- */
  ink(rbox(tram, 8.38, 0.26, 2.26, 0.1, mRoof, 0, 2.64, 0));
  for(const rx of [-1.7, 1.65]){
    ink(rbox(tram, 1.35, 0.2, 1.45, 0.05, mat(0xb9c0b0, 0.55), rx, 2.86, 0));
    for(let i=0;i<4;i++) box(tram, 1.1, 0.022, 0.06, mat(0x8a968a, 0.6), rx, 2.965, -0.45 + i*0.3).castShadow = false;
  }
  // 屋頂氣笛 / 天線 / 電纜管
  for(const hz of [-0.3, 0.3]) cyl(tram, 0.045, 0.06, 0.2, mat(0xd9b24a, 0.4, 0.6), 3.55, 2.86, hz, 8);
  cyl(tram, 0.012, 0.016, 0.55, mSteel, -3.7, 3.02, 0.6, 6);
  tubeBetween(tram, new THREE.Vector3(-3.6, 2.79, -0.85), new THREE.Vector3(3.6, 2.79, -0.85), 0.025, mDark);
  for(const cx of [-3.2, -1.0, 1.2, 3.4]) box(tram, 0.1, 0.04, 0.14, mSteel, cx, 2.79, -0.85).castShadow = false;

  /* ---- 前燈：向前擴散的實際光線（聚光燈＋柔和容積光束） ---- */
  const headBeamGeo = new THREE.CylinderGeometry(0.09, 1.6, 7.0, 18, 1, true);
  headBeamGeo.translate(0, -3.5, 0); headBeamGeo.rotateZ(Math.PI / 2);
  const headBeamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uOpacity: { value: 0.5 }, uColor: { value: new THREE.Color(0xfff0c8) } },
    vertexShader: `
      varying float vAlong; varying vec3 vN; varying vec3 vV;
      void main(){
        vAlong = clamp(length(position) / 7.0, 0.0, 1.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uOpacity; uniform vec3 uColor;
      varying float vAlong; varying vec3 vN; varying vec3 vV;
      void main(){
        float fade = pow(max(1.0 - vAlong, 0.0), 1.8) * smoothstep(0.0, 0.05, vAlong);
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.5);
        gl_FragColor = vec4(uColor, fade * edge * uOpacity * 0.5);
      }`
  });
  for(const hz of [-0.62, 0.62]){
    const beam = new THREE.Mesh(headBeamGeo, headBeamMat);
    beam.position.set(4.22, 1.16, hz); beam.rotation.z = -0.045; beam.renderOrder = 5; beam.frustumCulled = false;
    tram.add(beam);
    const sp = new THREE.SpotLight(0xfff0cc, 70, 26, 0.5, 0.88, 1.55);
    sp.position.set(4.3, 1.16, hz);
    const tg = new THREE.Object3D(); tg.position.set(14, 0.1, hz * 2.2); tram.add(tg);
    sp.target = tg; tram.add(sp);
    registerLampLight(sp, 70);
  }
  envHooks.push((e)=>{ headBeamMat.uniforms.uOpacity.value = 0.08 + 0.6 * e.lamp; });

  /* ---- 集電弓 ---- */
  const pantograph = new THREE.Group(); pantograph.position.set(0, 2.8, 0); tram.add(pantograph);
  for(const pz of [-0.3, 0.3]){
    const pts = [[0,0,0],[0,0.42,-0.52],[0,0.92,0],[0,0.42,0.52]];
    for(let i=0;i<3;i++) tubeBetween(pantograph, new THREE.Vector3(0, pts[i][1], pts[i][2]), new THREE.Vector3(0, pts[i+1][1], pts[i+1][2]), 0.022, mat(0x5a6a60, 0.5, 0.4));
    tubeBetween(pantograph, new THREE.Vector3(0, 0, pz*0.4), new THREE.Vector3(0, 0.42, -0.52), 0.012, mat(0x5a6a60, 0.5, 0.4));
  }
  tubeBetween(pantograph, new THREE.Vector3(0, 0, -0.55), new THREE.Vector3(0, 0, 0.55), 0.026, mat(0x5a6a60, 0.5, 0.4));
  box(pantograph, 0.14, 0.05, 1.15, mat(0x6a7468, 0.5, 0.4), 0, 0.94, 0);
  box(pantograph, 0.08, 0.03, 0.95, mat(0x9aa4ab, 0.35, 0.7), 0, 0.985, 0);
  return { tram, pantograph };
}

function buildRailway(G, map){
  /* ---- 道床：小碎石（碎石貼圖床面＋斜肩＋實體碎石粒）、枕木、鋼軌 ---- */
  {
    const gravelTex = canvasTex(512, 256, (g,w,h)=>{
      g.fillStyle = '#4e5356'; g.fillRect(0,0,w,h);
      for(let i=0;i<1500;i++){
        const x = rand()*w, y = rand()*h, rx = 2 + rand()*5.5, ry = rx*(0.6+rand()*0.5);
        const v = 84 + Math.floor(rand()*82);
        g.fillStyle = `rgb(${v},${v+3},${v+5})`;
        g.beginPath(); g.ellipse(x, y, rx, ry, rand()*3, 0, Math.PI*2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.20)'; g.beginPath(); g.ellipse(x - rx*0.3, y - ry*0.35, rx*0.45, ry*0.35, 0, 0, Math.PI*2); g.fill();
        g.fillStyle = 'rgba(0,0,0,0.30)'; g.beginPath(); g.ellipse(x + rx*0.3, y + ry*0.4, rx*0.5, ry*0.35, 0, 0, Math.PI*2); g.fill();
      }
    }, true);
    gravelTex.repeat.set(30, 1);
    const bedTop = box(G, 124, 0.03, 2.5, new THREE.MeshToonMaterial({ map: gravelTex, gradientMap: TOON_RAMP }), 14, 0.026, TRACK_Z);
    bedTop.castShadow = false; bedTop.receiveShadow = true;
    // 兩側斜坡道床肩
    for(const s of [-1, 1]){
      const slopeTex = gravelTex.clone(); slopeTex.needsUpdate = true; slopeTex.repeat.set(30, 0.4);
      const slope = new THREE.Mesh(new THREE.PlaneGeometry(124, 0.5), new THREE.MeshToonMaterial({ map: slopeTex, gradientMap: TOON_RAMP }));
      slope.rotation.x = -Math.PI/2 + s * 0.62;
      slope.position.set(14, 0.012, TRACK_Z + s * 1.42);
      slope.receiveShadow = true; G.add(slope);
    }
    // 實體碎石粒（InstancedMesh，集中枕木間與道床肩部）
    const NP = 950;
    const pebbles = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_RAMP }), NP);
    const d4 = new THREE.Object3D();
    const shades = [0x83888b, 0x6f7477, 0x93989b, 0x7b8083, 0x646a6d, 0x9aa0a2];
    for(let i=0;i<NP;i++){
      const x = -47.5 + rand()*123;
      const zOff = (rand() + rand() - 1) * 1.35;
      const shoulder = Math.abs(zOff) > 1.05;
      const size = 0.036 + rand()*0.05;
      d4.position.set(x, (shoulder ? 0.02 : 0.034) + rand()*0.022, TRACK_Z + zOff);
      d4.rotation.set(rand()*Math.PI, rand()*Math.PI, rand()*Math.PI);
      d4.scale.set(size*(0.9+rand()*0.6), size*(0.5+rand()*0.3), size*(0.8+rand()*0.5));
      d4.updateMatrix();
      pebbles.setMatrixAt(i, d4.matrix);
      pebbles.setColorAt(i, new THREE.Color(shades[Math.floor(rand()*shades.length)]));
    }
    pebbles.instanceMatrix.needsUpdate = true;
    if(pebbles.instanceColor) pebbles.instanceColor.needsUpdate = true;
    pebbles.receiveShadow = true; pebbles.castShadow = false;
    G.add(pebbles);
  }
  const SL_N = 180;
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.045, 1.78), mat(0x5a4636, 0.9), SL_N);
  const _m4 = new THREE.Matrix4();
  for(let i=0;i<SL_N;i++){ _m4.makeTranslation(-47.1 + i*0.685, 0.065, TRACK_Z); sleepers.setMatrixAt(i, _m4); }
  sleepers.receiveShadow = true; G.add(sleepers);
  for(const s of [-1, 1]){
    const rail = box(G, 124, 0.075, 0.07, mat(0x9aa4ab, 0.35, 0.7), 14, 0.115, TRACK_Z + s*0.56);
    ink(rail, 40);
  }
  // 軌道兩端止衝擋（紅白相間緩衝梁＋彈簧筒＋黃色「止衝擋」牌）
  for(const [bx, dir] of [[-47.6, 1], [75.6, -1]]){
    const bg = new THREE.Group(); bg.position.set(bx, 0, TRACK_Z); G.add(bg);
    ink(box(bg, 0.5, 0.55, 1.7, mat(0x4a545c, 0.6, 0.4), 0, 0.3, 0));
    box(bg, 0.2, 0.24, 1.92, mat(0xd93b3b, 0.55), dir*0.34, 0.42, 0);
    for(const sz of [-0.6, 0, 0.6]) box(bg, 0.22, 0.25, 0.3, mat(0xf2f2ee, 0.55), dir*0.352, 0.42, sz);
    for(const s of [-1, 1]){ const c = cyl(bg, 0.11, 0.11, 0.4, mat(0x9aa4ab, 0.4, 0.6), dir*0.06, 0.42, s*0.62, 10); c.rotation.z = Math.PI/2; }
    const wt = canvasTex(128, 96, (c,w,h)=>{
      c.fillStyle = '#f2c230'; c.fillRect(0,0,w,h);
      c.strokeStyle = '#1e2226'; c.lineWidth = 8; c.strokeRect(4,4,w-8,h-8);
      c.fillStyle = '#1e2226'; c.font = '900 42px "Microsoft JhengHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('止衝擋', w/2, h/2 + 2);
    });
    cyl(bg, 0.03, 0.035, 1.1, mat(0x39444d, 0.5, 0.5), dir*0.22, 0.75, 0, 8);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.52), new THREE.MeshToonMaterial({ map: wt, gradientMap: TOON_RAMP, side: THREE.DoubleSide }));
    sg.position.set(dir*0.25, 1.25, 0); sg.rotation.y = dir > 0 ? Math.PI/2 : -Math.PI/2; bg.add(sg);
  }
  // （原本橫跨軌道的木板通道已移除，軌道全線淨空供列車通過）
  /* ---- 電車線電桿與架空線 ---- */
  const poleXs = [-48, -36, -24, -12, 12, 24, 36, 48, 60, 72];
  for(const px of poleXs){
    const pg = new THREE.Group(); pg.position.set(px, 0, 8.05); G.add(pg);
    ink(cyl(pg, 0.075, 0.1, 5.3, mat(0x3a444c, 0.55, 0.4), 0, 2.65, 0, 8));
    cyl(pg, 0.14, 0.18, 0.25, mat(0x2c343c, 0.6), 0, 0.12, 0, 10);
    tubeBetween(pg, new THREE.Vector3(0, 4.95, 0), new THREE.Vector3(0, 5.05, -1.35), 0.035, mat(0x3a444c, 0.55, 0.4));
    tubeBetween(pg, new THREE.Vector3(0, 4.45, 0), new THREE.Vector3(0, 4.98, -0.95), 0.026, mat(0x3a444c, 0.55, 0.4));
    cyl(pg, 0.045, 0.045, 0.2, mat(0xd8d2c0, 0.5), 0, 4.95, -1.32, 8);
    map.colliders.push({ x1: px - 0.16, z1: 7.9, x2: px + 0.16, z2: 8.2 });
  }
  {
    const wireMat = new THREE.LineBasicMaterial({ color: 0x1a232c, transparent: true, opacity: 0.85 });
    const addWire = (y0, zOff, sag)=>{
      const pts = [];
      for(let x=-48; x<=75; x+=0.75){
        const local = (((x + 36) % 12) + 12) % 12, k = local/12;
        pts.push(new THREE.Vector3(x, y0 - Math.sin(k*Math.PI)*sag, TRACK_Z + zOff));
      }
      G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    };
    addWire(WIRE_Y, 0, 0.09); addWire(WIRE_Y + 0.38, -0.18, 0.2);
    for(let x=-46; x<=74; x+=2.4){
      if(poleXs.some(p => Math.abs(p - x) < 0.7)) continue;
      const local = (((x + 36) % 12) + 12) % 12, k = local/12;
      tubeBetween(G, new THREE.Vector3(x, WIRE_Y + 0.38 - Math.sin(k*Math.PI)*0.2, TRACK_Z - 0.18),
        new THREE.Vector3(x, WIRE_Y - Math.sin(k*Math.PI)*0.09, TRACK_Z), 0.008, mat(0x2a333c, 0.6)).castShadow = false;
    }
  }

  /* ---- 雨港站月台 ---- */
  {
    const PX0 = -4.6, PX1 = 4.6, PZ0 = 3.95, PZ1 = 5.55, PH = 0.22;
    const pcx = (PX0 + PX1)/2, pcz = (PZ0 + PZ1)/2;
    ink(box(G, PX1 - PX0, PH, PZ1 - PZ0, mat(0x8e958f, 0.85), pcx, PH/2, pcz));
    box(G, PX1 - PX0 + 0.08, 0.045, PZ1 - PZ0 + 0.08, mat(0xd9d4bd, 0.8), pcx, PH + 0.02, pcz).castShadow = false;
    box(G, PX1 - PX0 - 0.3, 0.012, 0.22, mat(0xf2c230, 0.7), pcx, PH + 0.046, PZ1 - 0.22).castShadow = false;
    for(let i=0;i<40;i++) for(let j=0;j<2;j++){
      const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 6), mat(0xf6e08a, 0.6));
      dot.position.set(PX0 + 0.22 + i*0.225, PH + 0.048, PZ1 - 0.36 - j*0.09); G.add(dot);
    }
    const cx = 0;
    for(const px of [-2.35, 2.35]) for(const pz of [4.3, 5.15]){
      ink(box(G, 0.1, 2.5, 0.1, mat(0x4a5a52, 0.6, 0.3), px, PH + 1.25, pz));
      tubeBetween(G, new THREE.Vector3(px, PH + 2.3, pz), new THREE.Vector3(px, PH + 2.42, pz + (pz < 4.6 ? 0.45 : -0.45)), 0.03, mat(0x4a5a52, 0.6, 0.3));
    }
    box(G, 5.0, 0.09, 0.09, mat(0x4a5a52, 0.6, 0.3), cx, PH + 2.52, 4.3);
    box(G, 5.0, 0.09, 0.09, mat(0x4a5a52, 0.6, 0.3), cx, PH + 2.52, 5.15);
    addTiledRoof(G, cx, PH + 2.58, 4.72, 5.5, 2.05, 0.5, A.plaster);
    box(G, 4.2, 1.15, 0.06, mat(A.wood, 0.85), cx, PH + 1.28, 4.32);
    const ttTex = canvasTex(512, 160, (g,w,h)=>{
      g.fillStyle = '#f2ecd8'; g.fillRect(0,0,w,h);
      g.strokeStyle = '#7a6a4d'; g.lineWidth = 8; g.strokeRect(5,5,w-10,h-10);
      g.fillStyle = '#4a3a2a'; g.font = '900 34px "Microsoft JhengHei", sans-serif'; g.textAlign='center';
      g.fillText('雨港站 時刻表', w/2, 44);
      g.font = '700 24px monospace'; g.fillStyle = '#5a4a36';
      g.fillText('06:12  06:44  07:16  07:48', w/2, 84);
      g.fillText('08:20  08:52  09:24  10:00', w/2, 118);
      g.font = '700 18px Arial'; g.fillText('YUGANG STATION TIMETABLE', w/2, 146);
    });
    planeMesh(G, 2.1, 0.62, new THREE.MeshToonMaterial({ map: ttTex, gradientMap: TOON_RAMP }), -0.6, PH + 1.45, 4.355);
    addBench(G, 0.0, 4.7, 0, 1.9, PH + 0.04);
    const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe2a8).multiplyScalar(1.5) });
    for(const lx of [-1.1, 1.1]){
      cyl(G, 0.02, 0.02, 0.22, mat(0x3a444c, 0.6), lx, PH + 2.47, 4.72, 6);
      const sh = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.13, 12, 1, true), mat(0x3f4c52, 0.6));
      sh.position.set(lx, PH + 2.36, 4.72); G.add(sh);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), lampMat);
      bulb.position.set(lx, PH + 2.3, 4.72); G.add(bulb);
    }
    const pl = new THREE.PointLight(0xffd9a0, 12, 9, 2); pl.position.set(0, PH + 2.2, 4.72); G.add(pl); registerLampLight(pl, 12);
    {
      const sx = 3.95, sz = 4.35;
      cyl(G, 0.05, 0.065, 2.6, mat(0x4a5a52, 0.6, 0.3), sx, PH + 1.3, sz, 8);
      ink(rbox(G, 1.35, 0.62, 0.12, 0.03, mat(0x2f5d52, 0.5), sx, PH + 2.5, sz));
      const stTex = canvasTex(512, 224, (g,w,h)=>{
        g.fillStyle = '#f4f0dd'; g.fillRect(0,0,w,h);
        g.strokeStyle = '#2f5d52'; g.lineWidth = 10; g.strokeRect(6,6,w-12,h-12);
        g.fillStyle = '#28524a'; g.textAlign='center'; g.font = '900 96px "Microsoft JhengHei", sans-serif'; g.fillText('雨港', w/2, 108);
        g.font = '700 34px Arial'; g.fillText('YUGANG', w/2, 160);
        g.fillStyle = '#3e7f6c'; g.fillRect(60, 182, w-120, 10);
      });
      planeMesh(G, 1.26, 0.55, emissiveMat(stTex, 0.4), sx, PH + 2.5, sz + 0.065);
      planeMesh(G, 1.26, 0.55, emissiveMat(stTex, 0.4), sx, PH + 2.5, sz - 0.065, Math.PI);
      map.colliders.push({ x1: sx - 0.12, z1: sz - 0.12, x2: sx + 0.12, z2: sz + 0.12 });
    }
    map.colliders.push({ x1: PX0 - 0.05, z1: PZ0 - 0.05, x2: PX1 + 0.05, z2: PZ1 + 0.05 });
    map.platformTop = PH;
  }

  /* ---- 平交道警報號誌 ---- */
  const crossLights = [];
  {
    const sx = 20.0, sz = 8.05;
    cyl(G, 0.06, 0.075, 3.0, mat(0x3a444c, 0.55, 0.4), sx, 1.5, sz, 8);
    for(const s of [-1, 1]){
      const b = box(G, 0.9, 0.12, 0.04, mat(0xf2c230, 0.6), sx, 2.72, sz + 0.05);
      b.rotation.z = s * 0.78;
    }
    for(const s of [-1, 1]){
      const m = new THREE.MeshBasicMaterial({ color: 0x551111 });
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), m);
      l.position.set(sx + s*0.26, 2.32, sz + 0.08); G.add(l);
      crossLights.push(m);
    }
    textLabel(G, '平交道', '', 0.8, 0.22, sx, 2.02, sz + 0.06, 0, '#f2c230', '#22262b', '#22262b');
    map.colliders.push({ x1: sx - 0.14, z1: sz - 0.12, x2: sx + 0.14, z2: sz + 0.12 });
  }

  /* ---- 復古電車與班次 ---- */
  const { tram, pantograph } = makeRailwayTram();
  tram.position.set(0, 0.14, TRACK_Z);
  G.add(tram);
  const PERIOD = 34, T_ARRIVE = 9, T_DWELL_END = 14, T_GONE = 23;
  function update(dt, t){
    const ph = t % PERIOD;
    let x = null;
    if(ph < T_ARRIVE){
      const k = ph / T_ARRIVE, e = 1 - Math.pow(1 - k, 3);
      x = -44 + 44.2 * e;
    } else if(ph < T_DWELL_END){
      x = 0.2 + Math.sin(t * 21) * 0.012;
    } else if(ph < T_GONE){
      const k = (ph - T_DWELL_END) / (T_GONE - T_DWELL_END), e = k*k*(3 - 2*k);
      x = 0.2 + 44.8 * e;
    }
    tram.visible = x !== null;
    if(x === null) return;
    tram.position.x = x;
    const wireSag = Math.sin((((x + 36) % 12) + 12) % 12 / 12 * Math.PI) * 0.09;
    const topNeeded = WIRE_Y - wireSag - 0.14 - 2.8;
    pantograph.scale.y = clamp(topNeeded / 0.985, 0.5, 1.45);
    const near = (ph > 1.5 && ph < 17);
    const blink = Math.floor(t * 3.2) % 2 === 0;
    crossLights[0].color.setHex(near && blink ? 0xff3b30 : 0x551111);
    crossLights[1].color.setHex(near && !blink ? 0xff3b30 : 0x551111);
  }
  return { update, tram, period: PERIOD, dwell: [T_ARRIVE, T_DWELL_END] };
}
