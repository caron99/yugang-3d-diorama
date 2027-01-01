/* ============================= 共用造型物件：機車 / 汽車 / 單車 / 植栽 / 欄杆 / 路燈 ============================= */
function makeScooter(color, delivery = false){
  const g = new THREE.Group();
  const bodyMat = mat(color, 0.32, 0.35), black = mat(0x14181c, 0.7), chrome = mat(0xb9c4cc, 0.25, 0.9);
  const shape = new THREE.Shape();
  shape.moveTo(0.62, 0.22);
  shape.lineTo(0.58, 0.55);
  shape.quadraticCurveTo(0.55, 0.95, 0.42, 1.02);
  shape.lineTo(0.30, 0.98);
  shape.quadraticCurveTo(0.34, 0.62, 0.22, 0.5);
  shape.lineTo(-0.18, 0.42);
  shape.lineTo(-0.36, 0.68);
  shape.quadraticCurveTo(-0.62, 0.80, -0.68, 0.6);
  shape.lineTo(-0.6, 0.3);
  shape.lineTo(-0.3, 0.22);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, steps: 1 });
  geo.translate(0, 0, -0.15);
  const body = new THREE.Mesh(geo, bodyMat);
  body.rotation.y = -Math.PI/2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  for(const wz of [0.55, -0.55]){
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 10, 22), black);
    tire.position.set(0, 0.26, wz); tire.rotation.y = Math.PI/2; tire.castShadow = true; g.add(tire);
    const hub = cyl(g, 0.11, 0.11, 0.09, chrome, 0, 0.26, wz, 12); hub.rotation.z = Math.PI/2;
  }
  rbox(g, 0.34, 0.13, 0.62, 0.05, black, 0, 0.80, -0.36).rotation.x = 0.04;
  tubeBetween(g, new THREE.Vector3(0,0.45,0.5), new THREE.Vector3(0,1.06,0.4), 0.03, chrome);
  const bar = cyl(g, 0.022, 0.022, 0.56, black, 0, 1.1, 0.38, 8); bar.rotation.z = Math.PI/2;
  for(const s of [-1,1]){
    tubeBetween(g, new THREE.Vector3(s*0.24,1.1,0.38), new THREE.Vector3(s*0.31,1.31,0.34), 0.011, chrome);
    rbox(g, 0.13, 0.09, 0.03, 0.01, chrome, s*0.32, 1.33, 0.33);
    cyl(g, 0.028, 0.028, 0.12, black, s*0.3, 1.1, 0.38, 8).rotation.z = Math.PI/2;
  }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  lamp.position.set(0, 0.9, 0.56); g.add(lamp);
  box(g, 0.24, 0.16, 0.03, mat(0xf0f0f0, 0.6), 0, 0.52, -0.72);
  if(delivery){
    rbox(g, 0.48, 0.46, 0.46, 0.04, mat(0x22262b, 0.6), 0, 1.08, -0.62);
    box(g, 0.5, 0.1, 0.48, mat(0xf58220, 0.6), 0, 1.2, -0.62);
  }
  return g;
}

function makeCar(){
  const car = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-2.15, 0.42);
  shape.lineTo(-2.2, 0.78);
  shape.quadraticCurveTo(-2.0, 1.05, -1.6, 1.1);
  shape.lineTo(-1.15, 1.12);
  shape.quadraticCurveTo(-0.9, 1.42, -0.45, 1.44);
  shape.lineTo(0.5, 1.44);
  shape.quadraticCurveTo(0.95, 1.4, 1.3, 1.08);
  shape.quadraticCurveTo(1.85, 0.98, 2.1, 0.82);
  shape.quadraticCurveTo(2.22, 0.66, 2.16, 0.44);
  shape.lineTo(1.7, 0.3); shape.lineTo(-1.7, 0.3);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.66, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, steps: 1 });
  geo.translate(0, 0, -0.83);
  const body = new THREE.Mesh(geo, mat(0xe9edee, 0.28, 0.45));
  body.rotation.y = -Math.PI/2; body.castShadow = true; body.receiveShadow = true; car.add(body);
  const gShape = new THREE.Shape();
  gShape.moveTo(-1.05, 1.13);
  gShape.quadraticCurveTo(-0.82, 1.4, -0.42, 1.41);
  gShape.lineTo(0.45, 1.41);
  gShape.quadraticCurveTo(0.85, 1.38, 1.18, 1.13);
  gShape.closePath();
  const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 1.7, bevelEnabled: false });
  gGeo.translate(0, 0, -0.85);
  const glass = new THREE.Mesh(gGeo, mat(0x2c415a, 0.12, 0.7));
  glass.rotation.y = -Math.PI/2; glass.castShadow = true; car.add(glass);
  const tireMat = mat(0x101418, 0.85), rimMat = mat(0xc8d0d6, 0.3, 0.85);
  for(const [wx,wz] of [[-0.84,1.38],[0.84,1.38],[-0.84,-1.38],[0.84,-1.38]]){
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.09, 10, 24), tireMat);
    tire.position.set(wx, 0.34, wz); tire.rotation.y = Math.PI/2; tire.castShadow = true; car.add(tire);
    const rim = cyl(car, 0.17, 0.17, 0.08, rimMat, wx*1.02, 0.34, wz, 16); rim.rotation.z = Math.PI/2;
    for(let sp=0;sp<3;sp++){
      const spoke = box(car, 0.03, 0.3, 0.05, rimMat, wx*1.06, 0.34, wz);
      spoke.rotation.x = sp * Math.PI/3;
    }
  }
  for(const s of [-1,1]){
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36,0.13,0.05), new THREE.MeshBasicMaterial({ color: 0xfff2b8 }));
    hl.position.set(s*0.6, 0.72, 2.2); hl.rotation.y = -s*0.35; car.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42,0.11,0.05), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
    tl.position.set(s*0.58, 0.78, -2.2); tl.rotation.y = s*0.3; car.add(tl);
  }
  box(car, 0.5, 0.14, 0.03, mat(0xf0f0f0, 0.6), 0, 0.55, -2.24);
  return car;
}

function makeBike(){
  const bike = new THREE.Group();
  const frame = mat(0xf26d21, 0.4, 0.5), tire = mat(0x14181c, 0.8), spokeMat = mat(0xb9c4cc, 0.3, 0.9);
  for(const wz of [0.5, -0.5]){
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.028, 8, 28), tire);
    w.position.set(0, 0.34, wz); w.rotation.y = Math.PI/2; w.castShadow = true; bike.add(w);
    for(let sp=0;sp<6;sp++){
      const a = sp * Math.PI/3;
      tubeBetween(bike, new THREE.Vector3(0,0.34,wz), new THREE.Vector3(0, 0.34+Math.sin(a)*0.32, wz+Math.cos(a)*0.32), 0.005, spokeMat);
    }
    cyl(bike, 0.035, 0.035, 0.05, mat(0x39424c,0.4,0.6), 0, 0.34, wz, 10).rotation.z = Math.PI/2;
  }
  const rear = new THREE.Vector3(0,0.34,-0.5), front = new THREE.Vector3(0,0.34,0.5);
  const seat = new THREE.Vector3(0,0.95,-0.28), head = new THREE.Vector3(0,0.98,0.4), bb = new THREE.Vector3(0,0.3,0.02);
  tubeBetween(bike, rear, bb, 0.024, frame); tubeBetween(bike, rear, seat, 0.024, frame);
  tubeBetween(bike, seat, head, 0.027, frame); tubeBetween(bike, bb, head, 0.027, frame);
  tubeBetween(bike, front, head, 0.02, frame);
  const bar = cyl(bike, 0.018, 0.018, 0.5, mat(0x222222,0.5,0.5), 0, 1.02, 0.4, 8); bar.rotation.z = Math.PI/2;
  box(bike, 0.25, 0.06, 0.3, mat(0x14181c, 0.8), 0, 0.99, -0.3);
  box(bike, 0.36, 0.26, 0.26, new THREE.MeshStandardMaterial({ color: 0x39424c, roughness: 0.6, wireframe: true }), 0, 0.85, 0.62).castShadow = false;
  box(bike, 0.34, 0.03, 0.24, mat(0x39424c, 0.6), 0, 0.73, 0.62);
  return bike;
}

const leafMats = [mat(0x1e4630,1), mat(0x2a5a3a,1), mat(0x173a28,1)];
function makePlanter(x, z, s = 1){
  const g = new THREE.Group(); g.position.set(x, 0, z); g.userData.noMap = true;
  rbox(g, 1.9*s, 0.45, 0.85*s, 0.05, mat(0x6b6257, 0.9), 0, 0.22, 0);
  cyl(g, 0.05*s, 0.08*s, 0.5*s, mat(0x4a3a28, 0.95), -0.4*s, 0.55*s, 0, 8);
  cyl(g, 0.04*s, 0.06*s, 0.45*s, mat(0x4a3a28, 0.95), 0.45*s, 0.52*s, 0.1, 8);
  for(let i=0;i<8;i++){
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry((0.3+rand()*0.22)*s, 1), pick(leafMats));
    b.position.set((-0.75 + rand()*1.5)*s, (0.52 + rand()*0.38)*s, (rand()-0.5)*0.5*s);
    b.rotation.set(rand()*3, rand()*3, rand()*3);
    b.castShadow = true; b.receiveShadow = true; g.add(b);
  }
  return g;
}

function makeFence(x1, x2, z, parent){
  const g = new THREE.Group(); parent.add(g);
  const railMat = mat(0x9fb2bd, 0.35, 0.7);
  const len = Math.abs(x2-x1), cx = (x1+x2)/2;
  rbox(g, len, 0.07, 0.07, 0.02, railMat, cx, 1.0, z);
  box(g, len, 0.05, 0.05, railMat, cx, 0.55, z);
  for(let x = Math.min(x1,x2); x <= Math.max(x1,x2) + 0.01; x += 0.8) cyl(g, 0.022, 0.022, 1.0, railMat, x, 0.5, z, 6);
  return { x1: Math.min(x1,x2)-0.1, z1: z-0.12, x2: Math.max(x1,x2)+0.1, z2: z+0.12 };
}

/* 路燈地面暖光池：取代每盞路燈一顆 SpotLight（即時燈光從 55 顆降到約 19 顆，開場與運行都大幅加快；夜晚視覺以暖光池呈現） */
let _lampPoolMat = null;
function lampPoolMat(){
  if(!_lampPoolMat){
    const tex = canvasTex(128, 128, (c,w,h)=>{
      const gr = c.createRadialGradient(w/2, h/2, 4, w/2, h/2, w*0.5);
      gr.addColorStop(0, 'rgba(255,216,152,0.95)');
      gr.addColorStop(0.34, 'rgba(255,196,112,0.55)');
      gr.addColorStop(0.68, 'rgba(255,176,86,0.2)');
      gr.addColorStop(0.9, 'rgba(255,166,74,0.04)');
      gr.addColorStop(1, 'rgba(255,160,70,0)');
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
    });
    _lampPoolMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    envHooks.push((e)=>{ _lampPoolMat.opacity = 0.54 * e.lamp; });
  }
  return _lampPoolMat;
}
function makeLampPost(parent, x, z, ry, withLight, lightBase = 70, lightColor = 0xffc98a){
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  cyl(g, 0.055, 0.085, 5.2, mat(0x333d46, 0.5, 0.6), 0, 2.6, 0);
  cyl(g, 0.15, 0.19, 0.28, mat(0x2c343c, 0.6, 0.5), 0, 0.14, 0, 12);
  tubeBetween(g, new THREE.Vector3(0,5.15,0), new THREE.Vector3(0,5.45,2.0), 0.045, mat(0x333d46, 0.5, 0.6));
  const head = rbox(g, 0.55, 0.12, 0.3, 0.04, new THREE.MeshBasicMaterial({ color: 0xffd9a3 }), 0, 5.42, 2.05);
  head.castShadow = false;
  if(withLight){
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 7.8), lampPoolMat());
    pool.rotation.x = -Math.PI/2; pool.position.set(0, 0.058, 2.5); pool.renderOrder = 3;
    g.add(pool);
  }
  return { group: g, collider: { x1: x-0.17, z1: z-0.17, x2: x+0.17, z2: z+0.17 } };
}
