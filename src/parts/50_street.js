/* ============================= 地圖一：街道門市 ============================= */
function createStreetMap(){
  const map = { name: 'street', label: '街道門市', group: new THREE.Group(), colliders: [], dynamics: [] };
  const G = map.group; scene.add(G);
  const col = (x1,z1,x2,z2)=>{ const c = { x1, z1, x2, z2 }; map.colliders.push(c); return c; };

  const reflector = new Reflector(new THREE.PlaneGeometry(36, 24), {
    clipBias: 0.003, textureWidth: 1024, textureHeight: 1024, color: 0x4a5764
  });
  reflector.rotation.x = -Math.PI/2; reflector.position.set(0, 0, 0);
  G.add(reflector); map.reflector = reflector;

  function overlay(w, d, x, z, y, texW, texH, draw, baseWet = 0.86, baseDry = 1.0){
    const tex = canvasTex(texW, texH, draw);
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.07, transparent: true, opacity: baseWet });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
    mesh.rotation.x = -Math.PI/2; mesh.position.set(x, y, z); mesh.receiveShadow = true;
    G.add(mesh);
    wetOverlays.push({ mat: m, base: baseWet, dry: baseDry });
    return mesh;
  }

  // 全區底層（深色濕路面）
  {
    const m = new THREE.MeshStandardMaterial({ color: 0x1d242c, roughness: 0.5, metalness: 0.06, transparent: true, opacity: 0.86 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), m);
    mesh.rotation.x = -Math.PI/2; mesh.position.set(0, 0.012, 0); G.add(mesh);
    wetOverlays.push({ mat: m, base: 0.86, dry: 1.0 });
  }
  // 店前廣場 / 停車格
  overlay(35.6, 6.4, 0, -0.6, 0.022, 2048, 384, (g,w,h)=>{
    g.fillStyle = '#3d464f'; g.fillRect(0,0,w,h);
    speckle(g,w,h,5200,['#2e363e','#4a545e','#55606a','#242b32'],0.2,3);
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 3;
    for(let x=0;x<w;x+=170){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); }
    g.beginPath(); g.moveTo(0,h/2); g.lineTo(w,h/2); g.stroke();
    g.strokeStyle = 'rgba(232,236,236,0.82)'; g.lineWidth = 6;
    for(let i=0;i<6;i++){ const x = 70 + i*120; g.beginPath(); g.moveTo(x, 26); g.lineTo(x, 250); g.stroke(); }
    g.beginPath(); g.moveTo(70,26); g.lineTo(70+5*120,26); g.stroke();
    // 入口黃色斜紋禁停區
    g.save(); g.beginPath(); g.rect(986,0,216,96); g.clip();
    g.fillStyle = 'rgba(242,194,48,0.20)'; g.fillRect(986,0,216,96);
    g.strokeStyle = 'rgba(242,194,48,0.75)'; g.lineWidth = 9;
    for(let x=954;x<1230;x+=42){ g.beginPath(); g.moveTo(x,96); g.lineTo(x+52,0); g.stroke(); }
    g.restore();
    g.strokeStyle = 'rgba(242,194,48,0.8)'; g.lineWidth = 5; g.strokeRect(986,2,216,92);
    g.fillStyle = 'rgba(214,48,49,0.55)'; g.fillRect(0,0,w,10);
    for(let i=0;i<12;i++){ g.fillStyle = 'rgba(10,12,14,0.16)'; g.beginPath(); g.ellipse(rand()*w, rand()*h, 20+rand()*50, 8+rand()*16, rand()*3, 0, 7); g.fill(); }
    cutPuddles(g, w, h, 16, 0.7);
  }, 0.84, 0.99);
  // 人行道
  overlay(35.6, 3.4, 0, 4.35, 0.028, 2048, 192, (g,w,h)=>{
    g.fillStyle = '#4b555f'; g.fillRect(0,0,w,h);
    speckle(g,w,h,2600,['#3c454e','#59636c','#2f383f'],0.18,3);
    g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 4;
    for(let x=0;x<w;x+=170){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); }
    g.beginPath(); g.moveTo(0,h*0.55); g.lineTo(w,h*0.55); g.stroke();
    g.fillStyle = 'rgba(232,184,32,0.85)'; g.fillRect(0,h-30,w,22);
    g.fillStyle = 'rgba(120,90,10,0.7)';
    for(let x=10;x<w;x+=24) for(let y=0;y<2;y++){ g.beginPath(); g.arc(x, h-24+y*11, 4, 0, 7); g.fill(); }
    cutPuddles(g, w, h, 8, 0.55);
  }, 0.9, 1.0);
  // 道路
  overlay(35.6, 5.4, 0, 9.3, 0.022, 2048, 320, (g,w,h)=>{
    g.fillStyle = '#191f26'; g.fillRect(0,0,w,h);
    speckle(g,w,h,6000,['#232b33','#11161c','#2b333c'],0.22,3);
    g.fillStyle = 'rgba(235,238,238,0.75)'; g.fillRect(0,14,w,7); g.fillRect(0,h-21,w,7);
    g.fillStyle = 'rgba(242,194,48,0.85)';
    for(let x=10;x<w;x+=180) g.fillRect(x,h/2-4,95,8);
    g.fillStyle = 'rgba(235,238,238,0.82)';
    for(let y=20;y<h-44;y+=64) g.fillRect(1020,y,260,36);
    g.fillStyle = '#191f26';
    for(let i=0;i<1000;i++){ g.globalAlpha = rand()*0.45; g.fillRect(1020+rand()*260, 20+rand()*(h-60), 2+rand()*5, 2+rand()*4); }
    g.globalAlpha = 1;
    for(let i=0;i<9;i++){ g.fillStyle = 'rgba(8,10,13,0.35)'; g.beginPath(); g.ellipse(rand()*w, rand()*h, 40+rand()*90, 10+rand()*22, 0, 0, 7); g.fill(); }
    cutPuddles(g, w, h, 22, 0.78);
  }, 0.84, 0.99);

  box(G, 35.6, 0.14, 0.28, mat(0x5a646e, 0.8), 0, 0.07, 6.05).castShadow = false;
  box(G, 35.6, 0.12, 0.24, mat(0x525c64, 0.8), 0, 0.06, 2.62).castShadow = false;

  /* 店面 */
  const store = buildStore(1, -2.5, map);
  map.door = store.door;

  /* 立柱招牌 */
  {
    const pylon = new THREE.Group(); pylon.position.set(13.6, 0, 4.4); G.add(pylon);
    cyl(pylon, 0.13, 0.17, 7.2, mat(0x39424c, 0.5, 0.6), -1.55, 3.6, 0);
    rbox(pylon, 2.36, 3.16, 0.34, 0.06, mat(0x27303a, 0.55, 0.3), 0.25, 5.1, 0);
    const pt = pylonTexture();
    const fm = emissiveMat(pt, 0.56);
    planeMesh(pylon, 2.24, 3.04, fm, 0.25, 5.1, 0.185);
    const bm = emissiveMat(pt, 0.56);
    planeMesh(pylon, 2.24, 3.04, bm, 0.25, 5.1, -0.185, Math.PI);
    // 燈箱微光：極淡光暈 + 微弱暖光（微微透光，不刺眼）
    addLightboxGlow(pylon, 0.25, 5.1, 0.26, 3.1, 3.6, 0.045);
    addLightboxGlow(pylon, 0.25, 5.1, -0.26, 3.1, 3.6, 0.045);
    const pylLight = new THREE.PointLight(0xfff3de, 0.8, 4.5, 2);
    pylLight.position.set(0.25, 4.9, 0.8); pylon.add(pylLight); registerLampLight(pylLight, 0.8);
    box(pylon, 0.85, 0.09, 0.09, mat(0x27303a, 0.5, 0.5), -1.25, 4.35, 0);
    box(pylon, 0.85, 0.09, 0.09, mat(0x27303a, 0.5, 0.5), -1.25, 6.15, 0);
    rbox(pylon, 1.1, 0.35, 1.1, 0.05, mat(0x6b6257, 0.9), -1.55, 0.17, 0);
    col(11.85, 4.2, 12.35, 4.6);
  }

  /* 路燈（兩側都亮） */
  for(const [lx, lz, ry, base] of [[11.2, 5.6, Math.PI, 112], [-12.5, 5.6, Math.PI, 100], [-12.5, -2.0, 0, 100]]){
    const lp = makeLampPost(G, lx, lz, ry, true, base);
    map.colliders.push(lp.collider);
  }

  /* 欄杆 */
  map.colliders.push(makeFence(-17.5, -0.6, 5.95, G));
  map.colliders.push(makeFence(2.6, 17.5, 5.95, G));

  /* 電線桿 + 垂線 */
  {
    const pw = new THREE.Group(); pw.position.set(-14.5, 0, 5.6); G.add(pw);
    cyl(pw, 0.09, 0.12, 7.6, mat(0x4a4238, 0.9), 0, 3.8, 0);
    box(pw, 1.7, 0.1, 0.1, mat(0x4a4238, 0.9), 0, 7.1, 0);
    box(pw, 1.3, 0.08, 0.08, mat(0x4a4238, 0.9), 0, 6.55, 0);
    cyl(pw, 0.22, 0.22, 0.55, mat(0x707a80, 0.5, 0.6), 0.32, 6.75, 0, 12);
    col(-14.7, 5.4, -14.3, 5.8);
    const wireMat = new THREE.LineBasicMaterial({ color: 0x05090e });
    for(const [y0, off] of [[7.15,-0.6],[7.15,0],[7.15,0.6],[6.6,-0.4],[6.6,0.4]]){
      const pts = [];
      for(let t=0;t<=20;t++){
        const k = t/20, sag = Math.sin(k*Math.PI)*0.5;
        pts.push(new THREE.Vector3(lerp(-14.5, -18, k), y0 - sag - 1.3*k, 5.6 + off*(1-k*0.4) - k*1.6));
      }
      G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    }
    for(const [x0,y0,z0,x1,y1,z1] of [[-14.5,6.6,5.6,-7.2,4.75,-4.3],[-14.5,7.15,5.6,-7.2,4.6,-2.5]]){
      const pts = [];
      for(let t=0;t<=24;t++){ const k = t/24; pts.push(new THREE.Vector3(lerp(x0,x1,k), lerp(y0,y1,k) - Math.sin(k*Math.PI)*0.45, lerp(z0,z1,k))); }
      G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    }
  }

  /* 植栽 */
  for(const [px, pz, s] of [[-9.7, -1.6, 1], [11.7, -1.7, 1], [-13.5, 3.2, 1.2]]){
    G.add(makePlanter(px, pz, s));
    col(px - 0.95*s, pz - 0.45*s, px + 0.95*s, pz + 0.45*s);
  }

  /* 機車 */
  [[0xb03030, true], [0x2255aa, false], [0x22262b, false]].forEach(([c, del], i)=>{
    const s = makeScooter(c, del);
    const x = 6.2 + i*1.3;
    s.position.set(x, 0.03, -1.15); s.rotation.y = (rand()-0.5)*0.14;
    G.add(s);
    col(x-0.38, -1.95, x+0.38, -0.35);
  });

  /* 白車 */
  {
    const car = makeCar(); car.position.set(-10.5, 0.03, 1.2); car.rotation.y = Math.PI/2; G.add(car);
    col(-12.7, 0.25, -8.3, 2.15);
  }

  /* YouBike */
  {
    const bike = makeBike(); bike.position.set(11.9, 0.03, -0.9); bike.rotation.y = 0.25; G.add(bike);
    col(11.4, -1.6, 12.4, -0.2);
  }

  /* 報紙販賣箱 */
  for(const [nx, colr, label] of [[-2.9, 0xb03030, '報紙'], [-2.25, 0x2456a6, '雜誌']]){
    const g = new THREE.Group(); g.position.set(nx, 0.03, -1.55); g.rotation.y = 0.06; G.add(g);
    rbox(g, 0.55, 1.05, 0.45, 0.04, mat(colr, 0.5, 0.3), 0, 0.53, 0);
    const lt = canvasTex(128, 160, (c,w,h)=>{
      c.fillStyle = '#e8f2f8'; c.fillRect(10,12,w-20,86);
      c.fillStyle = '#222'; c.font = '900 40px "Microsoft JhengHei", sans-serif'; c.textAlign = 'center'; c.fillText(label, w/2, 66);
      c.fillStyle = '#39424c'; c.fillRect(24, 118, w-48, 10);
    });
    planeMesh(g, 0.46, 0.9, new THREE.MeshStandardMaterial({ map: lt, roughness: 0.6 }), 0, 0.55, 0.235);
    col(nx-0.32, -1.85, nx+0.32, -1.25);
  }

  /* 動態道具 */
  addDynamic(map, makeTrashBin('一般垃圾', 0x2f6f4f), 'bin', -1.7, -1.35, 0.4);
  addDynamic(map, makeTrashBin('資源回收', 0x2456a6), 'bin', 3.4, -1.2, -0.2);
  addDynamic(map, makeTrashBin('紙類', 0xb03a2e), 'bin', 8.6, -1.3, 0.9);
  addDynamic(map, makeCone(), 'cone', -4.6, 1.9, 0.7);
  addDynamic(map, makeCone(), 'cone', 5.2, 2.7, 2.1);
  addDynamic(map, makeCardboard(), 'box', 4.7, -1.15, 0.3);

  map.spawn = { x: 1.0, z: 4.3, yaw: Math.PI };
  map.view = { pos: [12.5, 9.5, 19.5], target: [0.5, 1.4, -2.5] };
  map.camOffset = [6.8, 3.6, 9.8];
  map.clamp = (p)=>{
    p.x = clamp(p.x, -17.4, 17.4);
    p.z = clamp(p.z, -11.4, 11.4);
  };
  map.update = null;
  return map;
}
