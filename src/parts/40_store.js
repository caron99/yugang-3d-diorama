/* ============================= 7-ELEVEN 門市（兩張地圖共用） ============================= */
const productPalette = [0xe74c3c,0xf39c12,0x2e8b57,0x2471a3,0xf5b7b1,0xf8f9f9,0xaf7ac5,0x82c91e,0xff922b,0x3bc9db,0xe599f7,0xffd43b,0x48c9b0,0x5dade2,0xed7d31,0xc0392b];

function buildStore(ox, oz, map){
  const g = new THREE.Group(); g.position.set(ox, 0, oz); map.group.add(g);
  const col = (x1,z1,x2,z2)=>{ const c = { x1: ox+x1, z1: oz+z1, x2: ox+x2, z2: oz+z2 }; map.colliders.push(c); return c; };
  const SW = 8, SD = 8, SH = 4.3;
  const wallMat = mat(0xd8d0bd, 0.9), wallDark = mat(0x7e7362, 0.9), wallSeam = mat(0xc2b9a6, 0.9);
  const frameMat = mat(0x252d35, 0.45, 0.55), chromeMat = mat(0xb8c2ca, 0.25, 0.85);
  const darkMetal = mat(0x27303a, 0.5, 0.4);
  const shelfMat = mat(0xe6e9e7, 0.55, 0.2), shelfDark = mat(0x9aa4ab, 0.5, 0.4);
  const prodBoxes = [], prodCans = [], prodTags = [];
  function addProduct(x, y, z, can){
    (can ? prodCans : prodBoxes).push({ x, y, z, ry: rand()*0.18 - 0.09, s: can ? [0.055, 0.16 + rand()*0.05, 0.055] : [0.15 + rand()*0.06, 0.2 + rand()*0.1, 0.2], c: pick(productPalette) });
  }

  /* ---- 地板 ---- */
  const floorTex = canvasTex(512, 512, (c,w,h)=>{
    c.fillStyle = '#dedbd2'; c.fillRect(0,0,w,h);
    speckle(c,w,h,700,['#cbc6b9','#ece9e0','#d5d1c6'],0.18,3);
    c.strokeStyle = 'rgba(140,133,120,0.55)'; c.lineWidth = 3;
    for(let i=0;i<=2;i++){ c.beginPath(); c.moveTo(i*w/2,0); c.lineTo(i*w/2,h); c.stroke(); c.beginPath(); c.moveTo(0,i*h/2); c.lineTo(w,i*h/2); c.stroke(); }
  }, true);
  floorTex.repeat.set(8, 4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(SW*2, SD),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.3, metalness: 0.06 }));
  floor.rotation.x = -Math.PI/2; floor.position.set(0, 0.042, -SD/2); floor.receiveShadow = true; g.add(floor);

  /* ---- 牆體與屋頂 ---- */
  box(g, SW*2, SH, 0.3, wallMat, 0, SH/2, -SD);
  box(g, 0.3, SH, SD, wallMat, -SW, SH/2, -SD/2);
  box(g, 0.3, SH, SD, wallMat, SW, SH/2, -SD/2);
  for(let i=0;i<8;i++) box(g, 0.03, SH-0.5, 0.02, wallSeam, -7 + i*2, SH/2 - 0.1, -SD + 0.16).castShadow = false;
  box(g, SW*2, 0.5, 0.05, wallDark, 0, 0.25, -SD + 0.16).castShadow = false;
  rbox(g, SW*2 + 0.7, 0.22, SD + 0.8, 0.05, mat(0x39434d, 0.7), 0, SH + 0.11, -SD/2);
  box(g, SW*2 + 0.4, 0.16, 0.22, darkMetal, 0, SH - 0.03, 0.5);
  // 正面上樑（玻璃上方）
  box(g, SW*2, 1.02, 0.26, wallMat, 0, 3.71, 0.02);
  // 玻璃下基座（門兩側）
  box(g, 6.7, 0.34, 0.24, wallDark, -4.65, 0.17, 0.02);
  box(g, 6.7, 0.34, 0.24, wallDark, 4.65, 0.17, 0.02);

  /* ---- 玻璃帷幕 ---- */
  planeMesh(g, 6.7, 2.86, glassMat, -4.65, 1.77, 0.03);
  planeMesh(g, 6.7, 2.86, glassMat, 4.65, 1.77, 0.03);
  for(const px of [-8, -5.35, -2.65, -1.3, 1.3, 2.65, 5.35, 8]){
    box(g, 0.14, 2.9, 0.16, frameMat, px, 1.78, 0.02);
  }
  box(g, 6.7, 0.06, 0.08, frameMat, -4.65, 1.72, 0.05);
  box(g, 6.7, 0.06, 0.08, frameMat, 4.65, 1.72, 0.05);
  box(g, 16, 0.1, 0.14, frameMat, 0, 3.22, 0.02);

  /* ---- 招牌橫幅：深色金屬框 + 三段面板（不拉伸） ---- */
  rbox(g, 16.8, 1.04, 0.55, 0.06, darkMetal, 0, 3.95, 0.16);
  {
    const stripeTex = stripeSegmentTexture();
    const logoTex = logoPanelTexture();
    const segs = [
      { tex: stripeTex, w: 6.05, x: -4.85 },
      { tex: logoTex, w: 3.2, x: 0 },
      { tex: stripeTex, w: 6.05, x: 4.85 },
    ];
    for(const seg of segs){
      const m = emissiveMat(seg.tex, 0.42, { roughness: 0.45 });
      planeMesh(g, seg.w, 0.86, m, seg.x, 3.95, 0.44);
      const mb = emissiveMat(seg.tex, 0.42, { roughness: 0.45 });
      planeMesh(g, seg.w, 0.86, mb, seg.x, 3.95, -0.13, Math.PI);
    }
  }

  /* ---- 入口雨遮 + 下方燈條 ---- */
  const canopy = rbox(g, 3.7, 0.08, 0.95, 0.03, mat(0xd9dedb, 0.5, 0.3), 0, 2.77, 0.5);
  canopy.rotation.x = 0.05;
  const underLight = box(g, 2.7, 0.03, 0.16, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe6b8).multiplyScalar(1.5) }), 0, 2.7, 0.62);
  underLight.castShadow = false;

  /* ---- 自動感應門 ---- */
  const doorL = new THREE.Group(), doorR = new THREE.Group();
  function makeDoorPanel(p){
    const gl = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.32, 0.04), glassMat); gl.position.y = 1.52; p.add(gl);
    rbox(p, 1.36, 0.08, 0.08, 0.02, frameMat, 0, 2.68, 0);
    rbox(p, 1.36, 0.34, 0.06, 0.02, mat(0xdfe4e2, 0.5, 0.2), 0, 0.2, 0);
    box(p, 0.05, 2.32, 0.08, frameMat, -0.65, 1.52, 0);
    box(p, 0.05, 2.32, 0.08, frameMat, 0.65, 1.52, 0);
    box(p, 1.3, 0.09, 0.055, mat(0xe2181f, 0.6), 0, 1.1, 0).castShadow = false;
    box(p, 1.3, 0.045, 0.055, mat(0xf58220, 0.6), 0, 0.99, 0).castShadow = false;
    box(p, 0.04, 0.62, 0.07, chromeMat, 0.5, 1.45, 0.03);
    p.position.set(0, 0.03, 0);
    g.add(p);
  }
  makeDoorPanel(doorL); makeDoorPanel(doorR);
  doorL.position.x = -0.66; doorR.position.x = 0.66;
  rbox(g, 2.9, 0.2, 0.18, 0.03, darkMetal, 0, 2.78, 0.02);
  box(g, 0.44, 0.11, 0.1, frameMat, 0, 2.66, 0.14);
  const sensorMat = new THREE.MeshStandardMaterial({ color: 0x220a08, emissive: 0xff2a18, emissiveIntensity: 1.6 });
  const sensor = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), sensorMat);
  sensor.position.set(0, 2.6, 0.2); g.add(sensor);
  // 門前地墊 / 店內歡迎墊
  box(g, 2.7, 0.02, 0.55, mat(0x2c3338, 0.9), 0, 0.04, 0.02).castShadow = false;
  const matTex = canvasTex(512, 256, (c,w,h)=>{
    c.fillStyle = '#3a4248'; c.fillRect(0,0,w,h);
    c.strokeStyle = '#5b646b'; c.lineWidth = 10; c.strokeRect(14,14,w-28,h-28);
    c.fillStyle = '#c9d0d4'; c.font = '900 72px "Microsoft JhengHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('歡 迎 光 臨', w/2, h/2);
  });
  planeMesh(g, 1.9, 0.95, new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.95 }), 0, 0.055, -0.75, 0, -Math.PI/2);

  /* ---- 防撞柱 ---- */
  for(const bx of [-1.75, 1.75]){
    cyl(g, 0.085, 0.085, 0.86, mat(0xf2c230, 0.55), bx, 0.45, 0.55, 14);
    cyl(g, 0.088, 0.088, 0.18, mat(0x22262b, 0.55), bx, 0.63, 0.55, 14);
    col(bx-0.12, 0.42, bx+0.12, 0.68);
  }
  // 傘架（門外左側）
  {
    const ux = -2.35, uz = 0.52;
    cyl(g, 0.17, 0.14, 0.5, mat(0x39424c, 0.45, 0.5), ux, 0.25, uz, 14);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 8, 18), mat(0x9fb2bd, 0.35, 0.8));
    ring.rotation.x = Math.PI/2; ring.position.set(ux, 0.52, uz); g.add(ring);
    for(const [dx, colr, tilt] of [[-0.06, 0xbfe0ee, 0.16], [0.05, 0x2c3338, -0.12], [0.0, 0x8e1b1b, 0.05]]){
      const um = new THREE.Group(); um.position.set(ux+dx, 0.12, uz); um.rotation.z = tilt; g.add(um);
      cyl(um, 0.004, 0.018, 0.72, new THREE.MeshStandardMaterial({ color: colr, transparent: colr === 0xbfe0ee, opacity: colr === 0xbfe0ee ? 0.55 : 1, roughness: 0.5 }), 0, 0.38, 0, 8);
      cyl(um, 0.01, 0.01, 0.2, mat(0x22262b, 0.6), 0, 0.03, 0, 6);
    }
    col(ox+ux-0.22, oz+uz-0.22, ox+ux+0.22, oz+uz+0.22);
  }
  // 傘架旁的小冰桶 / 資源回收
  rbox(g, 0.42, 0.62, 0.42, 0.04, mat(0x3a6b8a, 0.55, 0.2), 2.45, 0.31, 0.42);
  col(ox+2.22, oz+0.2, ox+2.68, oz+0.64);

  /* ---- 懸掛促銷牌 ---- */
  function hangSign(x, y, z, text, bg, fg = '#ffffff', w = 1.7, h = 0.42){
    const tex = canvasTex(512, 128, (c,cw,ch)=>{
      c.fillStyle = bg; c.fillRect(0,0,cw,ch);
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 6; c.strokeRect(6,6,cw-12,ch-12);
      c.fillStyle = fg; c.font = '900 64px "Microsoft JhengHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(text, cw/2, ch/2 + 4);
    });
    const m = emissiveMat(tex, 0.35);
    planeMesh(g, w, h, m, x, y, z + 0.012);
    planeMesh(g, w, h, m, x, y, z - 0.012, Math.PI);
    for(const dx of [-w*0.38, w*0.38]) cyl(g, 0.008, 0.008, SH - 4.12 - y, mat(0x555f66, 0.5, 0.6), x + dx, (SH - 4.12 + y)/2, z, 6);
  }
  hangSign(-2.2, 2.92, -3.4, '咖啡第二杯半價', '#c0392b');
  hangSign(2.3, 2.92, -5.2, '關東煮 熱賣中', '#b03a2e');
  hangSign(-4.6, 2.92, -5.0, '新品上市', '#0f6f6a');

  /* ---- 店內：天花板與燈條 ---- */
  box(g, SW*2 - 0.4, 0.1, SD - 0.4, mat(0xf2f0e8, 0.9), 0, SH - 0.07, -SD/2).castShadow = false;
  const stripMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0cf).multiplyScalar(1.45) });
  for(const lx of [-5.6, -2.8, 0, 2.8, 5.6])
    for(const lz of [-6.4, -4.2, -2.0])
      box(g, 1.6, 0.03, 0.2, stripMat, lx, SH - 0.15, lz).castShadow = false;
  addInteriorPoint(g, 0xffe0b0, 26, 15, -3.6, 3.5, -4.2);
  addInteriorPoint(g, 0xffe6bd, 24, 15, 3.6, 3.5, -4.2);
  addInteriorPoint(g, 0xffd9a6, 14, 10, 0, 3.1, -1.2);
  addInteriorPoint(g, 0xffc98a, 8, 5, 6.6, 1.65, -2.5);

  /* ---- 冷藏冰箱牆（後牆） ---- */
  const fridgeBody = mat(0xc8d2d6, 0.4, 0.35);
  for(let i=0;i<5;i++){
    const fx = -5.6 + i*1.85;
    rbox(g, 1.76, 2.26, 0.46, 0.04, fridgeBody, fx, 1.14, -7.74);
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.95),
      new THREE.MeshStandardMaterial({ color: 0xdaf1fa, emissive: 0xcfeaf5, emissiveIntensity: 0.55, roughness: 0.4 }));
    inner.position.set(fx, 1.15, -7.5); g.add(inner);
    for(let rI=0;rI<3;rI++){
      box(g, 1.48, 0.03, 0.08, shelfMat, fx, 0.32 + rI*0.62, -7.44);
      for(let b=0;b<7;b++) if(rand() > 0.16) addProduct(fx - 0.6 + b*0.2, 0.45 + rI*0.62, -7.42, true);
    }
    tubeBetween(g, new THREE.Vector3(fx + 0.62, 1.78, -7.43), new THREE.Vector3(fx + 0.62, 0.68, -7.43), 0.016, chromeMat);
    box(g, 0.05, 1.96, 0.05, frameMat, fx - 0.76, 1.15, -7.48);
  }
  col(-6.7, -8.2, 2.75, -7.5);
  const fridgeSignTex = canvasTex(1024, 96, (c,w,h)=>{
    c.fillStyle = '#0f5f8a'; c.fillRect(0,0,w,h);
    c.fillStyle = '#fff'; c.font = '900 52px "Microsoft JhengHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('冷藏飲品・鮮食便當', w/2, h/2);
  });
  planeMesh(g, 8.4, 0.46, emissiveMat(fridgeSignTex, 0.55), -1.9, 2.62, -7.48);

  /* ---- 商品貨架（方盒 / 圓罐 / 價標 實例化） ---- */
  function makeShelf(cx, z0, len, cat){
    box(g, 0.08, 1.92, len, shelfDark, cx, 0.98, z0 + len/2);
    rbox(g, 0.96, 0.14, len, 0.02, shelfDark, cx, 0.07, z0 + len/2);
    rbox(g, 1.0, 1.96, 0.07, 0.02, shelfDark, cx, 0.98, z0 + 0.035);
    rbox(g, 1.0, 1.96, 0.07, 0.02, shelfDark, cx, 0.98, z0 + len - 0.035);
    // 頂部燈箱分類牌
    const catTex = canvasTex(512, 96, (c,w,h)=>{
      c.fillStyle = '#007a3d'; c.fillRect(0,0,w,h);
      c.fillStyle = '#fff'; c.font = '900 54px "Microsoft JhengHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(cat, w/2, h/2 + 2);
    });
    const cm = emissiveMat(catTex, 0.4);
    planeMesh(g, 0.78, 0.2, cm, cx + 0.24, 2.06, z0 + len/2, Math.PI/2);
    planeMesh(g, 0.78, 0.2, cm, cx - 0.24, 2.06, z0 + len/2, -Math.PI/2);
    rbox(g, 0.5, 0.24, len + 0.04, 0.03, shelfDark, cx, 2.06, z0 + len/2);
    for(const lvl of [0.36, 0.84, 1.32, 1.78]){
      box(g, 1.12, 0.045, len + 0.06, shelfMat, cx, lvl, z0 + len/2);
      for(const side of [-1,1]){
        for(let z = z0 + 0.26; z < z0 + len - 0.15; z += 0.3){
          if(rand() < 0.14) continue;
          addProduct(cx + side*0.33, lvl + 0.15, z + (rand()-0.5)*0.04, rand() < 0.34);
        }
        for(let z = z0 + 0.42; z < z0 + len - 0.2; z += 0.6)
          prodTags.push({ x: cx + side*0.585, y: lvl - 0.015, z, ry: side > 0 ? Math.PI/2 : -Math.PI/2, s: [0.18, 0.05, 0.01], c: 0xf7f5ee });
      }
    }
    col(cx - 0.6, z0 - 0.06, cx + 0.6, z0 + len + 0.06);
  }
  makeShelf(-4.75, -6.5, 3.9, '零食餅乾');
  makeShelf(-1.75, -6.5, 3.9, '飲品・泡麵');
  makeShelf(3.1, -6.5, 3.9, '糖果・麵包');

  /* ---- 收銀台 ---- */
  const counter = new THREE.Group(); g.add(counter);
  rbox(counter, 3.0, 0.9, 0.85, 0.05, mat(0xe9ebe7, 0.45, 0.1), 5.95, 0.45, -2.35);
  box(counter, 3.08, 0.06, 0.95, mat(0x30383f, 0.4, 0.3), 5.95, 0.93, -2.35);
  box(counter, 2.9, 0.46, 0.025, mat(0x0f766e, 0.5), 5.95, 0.52, -1.92);
  box(counter, 2.9, 0.06, 0.03, mat(0xf58220, 0.5), 5.95, 0.79, -1.915);
  box(counter, 1.5, 0.03, 0.46, mat(0x2c3338, 0.7), 5.3, 0.975, -2.32);
  // 關東煮 / 熱食保溫櫃
  const warmer = new THREE.Group(); warmer.position.set(6.95, 0.96, -2.42); counter.add(warmer);
  rbox(warmer, 0.78, 0.5, 0.5, 0.03, mat(0x8d979e, 0.35, 0.6), 0, 0.25, 0);
  const warmGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.36), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb45c).multiplyScalar(1.3) }));
  warmGlow.position.set(0, 0.27, 0.252); warmer.add(warmGlow);
  for(let i=0;i<3;i++){
    cyl(warmer, 0.075, 0.07, 0.1, mat(0xc98f4a, 0.6), -0.22 + i*0.15, 0.22, 0.2, 12);
    const food = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(i%2 ? 0xf7e6c4 : 0xe2a964, 0.7));
    food.position.set(-0.22 + i*0.15, 0.3, 0.2); food.scale.y = 0.7; warmer.add(food);
  }
  for(let i=0;i<5;i++){
    const dog = cyl(warmer, 0.026, 0.026, 0.16, mat(0xb5512e, 0.6), 0.15 + i*0.055, 0.38, 0.2, 8);
    dog.rotation.x = Math.PI/2;
  }
  // POS 機
  const posTex = canvasTex(256, 192, (c,w,h)=>{
    c.fillStyle = '#0b2a3d'; c.fillRect(0,0,w,h);
    c.fillStyle = '#7fd4ff'; c.font = '700 24px monospace';
    ['關東煮    45','御便當    85','CITY CAFE 50','-----------','合計     180'].forEach((l,i)=> c.fillText(l, 16, 38 + i*30));
  });
  for(const px of [5.7, 6.4]){
    box(counter, 0.3, 0.07, 0.26, mat(0x22282e, 0.5), px, 0.99, -2.45);
    box(counter, 0.06, 0.26, 0.06, mat(0x22282e, 0.5), px, 1.15, -2.48);
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.03), emissiveMat(posTex, 0.7));
    scr.position.set(px, 1.38, -2.42); scr.rotation.x = -0.3; counter.add(scr);
    box(counter, 0.54, 0.4, 0.02, mat(0x181c20, 0.5), px, 1.38, -2.445).rotation.x = -0.3;
  }
  // 顧客顯示器
  {
    const cs = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.025), emissiveMat(posTex, 0.6));
    cs.position.set(6.85, 1.26, -2.12); cs.rotation.x = 0.12; counter.add(cs);
    cyl(counter, 0.018, 0.018, 0.3, mat(0x22282e, 0.5), 6.85, 1.05, -2.14, 8);
  }
  col(4.35, -2.9, 7.55, -1.85);

  /* ---- CITY CAFE 咖啡機 ---- */
  {
    const cf = new THREE.Group(); cf.position.set(7.25, 0, -4.85); g.add(cf);
    rbox(cf, 1.15, 0.95, 0.6, 0.04, mat(0x232a31, 0.4, 0.3), 0, 0.475, 0);
    box(cf, 1.18, 0.04, 0.64, mat(0xd9dde0, 0.3, 0.6), 0, 0.96, 0);
    rbox(cf, 0.52, 0.6, 0.42, 0.04, mat(0x59636b, 0.35, 0.6), -0.12, 1.28, 0.02);
    box(cf, 0.3, 0.12, 0.02, mat(0x0b2a3d, 0.4), -0.12, 1.44, 0.24);
    cyl(cf, 0.04, 0.035, 0.1, mat(0xf5f5f5, 0.5), -0.12, 1.06, 0.2, 10);
    for(let i=0;i<2;i++) cyl(cf, 0.045, 0.038, 0.2, mat(0xf5f5f5, 0.5), 0.28 + i*0.12, 1.08, 0.16, 10);
    for(let i=0;i<3;i++) cyl(cf, 0.04, 0.04, 0.28, mat(0xc9a26b, 0.8), 0.22 + i*0.13, 1.12, -0.14, 8);
    const ct = canvasTex(512, 128, (c,w,h)=>{
      c.fillStyle = '#123c63'; c.fillRect(0,0,w,h);
      c.fillStyle = '#fff'; c.font = '900 58px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CITY CAFE', w/2, h/2);
    });
    const cm = emissiveMat(ct, 0.6);
    planeMesh(g, 1.45, 0.36, cm, 7.2, 2.15, -4.55);
    planeMesh(g, 1.45, 0.36, cm, 6.67, 2.15, -4.85, -Math.PI/2);
    col(6.55, -5.2, 7.85, -4.4);
  }

  /* ---- ATM（左側牆） ---- */
  {
    const at = new THREE.Group(); at.position.set(-7.35, 0.04, -4.4); at.rotation.y = Math.PI/2; g.add(at);
    rbox(at, 0.86, 1.72, 0.62, 0.05, mat(0x14467a, 0.45, 0.3), 0, 0.86, 0);
    const atmTex = canvasTex(256, 384, (c,w,h)=>{
      const gr = c.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#1b5590'); gr.addColorStop(1,'#0f355d');
      c.fillStyle = gr; c.fillRect(0,0,w,h);
      c.fillStyle = '#7fd4ff'; c.fillRect(28, 30, w-56, 92);
      c.fillStyle = '#0b2a44'; c.font = '700 30px monospace'; c.textAlign='center'; c.fillText('> _', w/2, 92);
      c.fillStyle = '#0b2a44'; c.fillRect(40, 150, w-80, 34);
      c.fillStyle = '#9fd8ff'; c.font = '700 22px monospace'; c.fillText('插入金融卡', w/2, 174);
      c.fillStyle = '#ffffff'; c.font = '900 70px Arial'; c.fillText('ATM', w/2, 268);
      c.font = '700 30px "Microsoft JhengHei", sans-serif'; c.fillText('自動提款機', w/2, 330);
    });
    planeMesh(at, 0.7, 1.5, emissiveMat(atmTex, 0.4), 0, 0.88, 0.315);
    box(at, 0.72, 0.08, 0.1, mat(0x0f355d, 0.4), 0, 1.62, 0.34);
    col(-7.75, -4.88, -6.98, -3.92);
  }

  /* ---- 冰淇淋冷凍櫃（窗邊左） ---- */
  {
    rbox(g, 1.3, 0.82, 0.7, 0.06, mat(0xf0f3f4, 0.4, 0.2), -2.3, 0.41, -1.15);
    box(g, 1.22, 0.03, 0.62, new THREE.MeshBasicMaterial({ color: 0x9fd8f0 }), -2.3, 0.84, -1.15).castShadow = false;
    box(g, 1.3, 0.06, 0.05, mat(0x1f6fa8, 0.5), -2.3, 0.86, -0.82);
    for(let i=0;i<3;i++) box(g, 0.36, 0.03, 0.28, mat(pick([0xf5b7b1, 0xb2e0c9, 0xf7e6a1, 0xc9b6f0]), 0.7), -2.7 + i*0.4, 0.87, -1.15);
    col(-3.0, -1.55, -1.6, -0.75);
  }

  /* ---- 雜誌架（窗邊右） ---- */
  {
    const mr = new THREE.Group(); mr.position.set(3.1, 0, -0.5); g.add(mr);
    box(mr, 1.7, 0.95, 0.42, mat(0xe6e9e7, 0.55), 0, 0.475, 0);
    for(let tier=0;tier<3;tier++)
      for(let i=0;i<7;i++){
        const mg = box(mr, 0.19, 0.27, 0.02, mat(pick(productPalette), 0.7), -0.66 + i*0.22, 0.34 + tier*0.26, 0.215 + tier*0.0);
        mg.rotation.x = -0.25;
      }
    col(2.2, -0.78, 4.0, -0.22);
  }

  /* ---- 購物籃堆（門內右側） ---- */
  for(let i=0;i<5;i++){
    rbox(g, 0.46, 0.1, 0.34, 0.02, mat(i === 4 ? 0xc0392b : 0x2d6ca8, 0.55), 1.7, 0.1 + i*0.06, -0.62, 0.06);
  }

  /* ---- 商品實例化 ---- */
  function buildInstances(list, geo, rough){
    if(!list.length) return null;
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: rough, metalness: 0.04 }), list.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    list.forEach((p, i)=>{
      e.set(0, p.ry, 0); q.setFromEuler(e);
      m4.compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(p.s[0], p.s[1], p.s[2]));
      im.setMatrixAt(i, m4);
      im.setColorAt(i, new THREE.Color(p.c));
    });
    im.instanceMatrix.needsUpdate = true;
    if(im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = false; im.receiveShadow = true;
    g.add(im); return im;
  }
  buildInstances(prodBoxes, new THREE.BoxGeometry(1,1,1), 0.55);
  buildInstances(prodCans, new THREE.CylinderGeometry(0.5,0.5,1,12), 0.3);
  buildInstances(prodTags, new THREE.BoxGeometry(1,1,1), 0.8);

  /* ---- 外牆細節：冷氣主機 + 排水管 + 電表 ---- */
  for(const az of [-2.2, -5.4]){
    const ac = new THREE.Group(); ac.position.set(SW + 0.42, 2.55, az); g.add(ac);
    rbox(ac, 0.55, 0.72, 1.1, 0.05, mat(0xb9c0c4, 0.5, 0.4), 0, 0, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.02, 8, 22), mat(0x39424c, 0.5, 0.5));
    ring.position.x = 0.29; ring.rotation.y = Math.PI/2; ac.add(ring);
    for(let b=0;b<3;b++){
      const blade = box(ac, 0.02, 0.42, 0.09, mat(0x6b767f, 0.5, 0.5), 0.29, 0, 0);
      blade.rotation.x = b * Math.PI/3;
    }
    box(ac, 0.5, 0.04, 0.9, mat(0x6b767f, 0.6), -0.05, -0.39, 0);
  }
  cyl(g, 0.045, 0.045, SH - 0.1, mat(0x8d979e, 0.4, 0.6), SW + 0.2, (SH - 0.1)/2, 0.2, 10);
  rbox(g, 0.12, 0.34, 0.26, 0.02, mat(0xb9c0c4, 0.5, 0.4), SW + 0.2, 1.5, -1.2);

  /* ---- 碰撞（牆體與正面玻璃） ---- */
  col(-8.25, -8.3, 8.25, -7.72);
  col(-8.32, -8, -7.68, 0);
  col(7.68, -8, 8.32, 0);
  col(-8.2, -0.16, -1.3, 0.16);
  col(1.3, -0.16, 8.2, 0.16);
  const doorCollider = col(-1.3, -0.24, 1.3, 0.24);

  return {
    group: g,
    door: { l: doorL, r: doorR, collider: doorCollider, sensorMat, x: ox, z: oz, open: 0, target: 0 }
  };
}
