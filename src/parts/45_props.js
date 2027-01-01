/* ============================= 可動物件（道具物理） ============================= */
function makeTrashBin(label, color){
  const g = new THREE.Group();
  cyl(g, 0.20, 0.165, 0.72, mat(color, 0.5, 0.25), 0, 0.36, 0, 22);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.025, 8, 26), mat(0x2c333a, 0.5, 0.4));
  rim.rotation.x = Math.PI/2; rim.position.y = 0.72; rim.castShadow = true; g.add(rim);
  for(let i=0;i<8;i++){
    const a = i/8*Math.PI*2;
    const rib = box(g, 0.022, 0.56, 0.016, mat(color, 0.45, 0.3), Math.sin(a)*0.188, 0.36, Math.cos(a)*0.188);
    rib.rotation.y = a; rib.castShadow = false;
  }
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.185, 20), mat(0x0d1114, 1));
  inner.rotation.x = -Math.PI/2; inner.position.y = 0.7; g.add(inner);
  const lt = canvasTex(160, 80, (c,w,h)=>{
    c.fillStyle = '#f2f2ee'; c.fillRect(0,0,w,h);
    c.fillStyle = '#222'; c.font = '900 38px "Microsoft JhengHei", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, w/2, h/2);
  });
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.13), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.7 }));
  lp.position.set(0, 0.44, 0.2); lp.rotation.x = -0.06; g.add(lp);
  return g;
}
function makeCone(){
  const g = new THREE.Group();
  // 黑色橡膠底座
  rbox(g, 0.4, 0.05, 0.4, 0.02, mat(0x2b2f33, 0.85), 0, 0.025, 0);
  // 橘色錐體 + 反光條紋貼圖（兩道細白帶，不是圍巾）
  const tex = canvasTex(64, 160, (c,w,h)=>{
    c.fillStyle = '#e8570a'; c.fillRect(0,0,w,h);
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, h-10, w, 10);
    c.fillStyle = '#f7f7f2'; c.fillRect(0, h*0.40, w, h*0.115);
    c.fillStyle = '#f7f7f2'; c.fillRect(0, h*0.60, w, h*0.09);
  });
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.6, 24, 1, false),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
  c.position.y = 0.35; c.castShadow = true; c.receiveShadow = true; g.add(c);
  return g;
}
function makeCardboard(){
  const g = new THREE.Group();
  const tex = canvasTex(256, 256, (c,w,h)=>{
    c.fillStyle = '#a67c52'; c.fillRect(0,0,w,h);
    speckle(c,w,h,500,['#96703f','#b58a5c'],0.2,3);
    c.fillStyle = 'rgba(90,64,36,0.85)'; c.fillRect(w/2-14, 0, 28, h); c.fillRect(0, h/2-14, w, 28);
    c.strokeStyle = 'rgba(60,40,20,0.9)'; c.lineWidth = 5; c.strokeRect(14,14,w-28,h-28);
    c.fillStyle = '#5a3d20'; c.font = '900 34px "Microsoft JhengHei", sans-serif'; c.textAlign = 'center';
    c.fillText('配送箱', w/2, 78);
    c.font = '700 24px Arial'; c.fillText('7-ELEVEN', w/2 + 10, 196);
  });
  const sideMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 });
  const topTex = tex.clone(); topTex.center.set(0.5,0.5); topTex.rotation = Math.PI; topTex.needsUpdate = true;
  const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.95 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.5, 0.56), [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
  m.position.y = 0.25; m.castShadow = true; m.receiveShadow = true; g.add(m);
  return g;
}
function makeFishCrate(color = 0x1f6fb2){
  const g = new THREE.Group();
  const slotTex = canvasTex(128, 128, (c,w,h)=>{
    c.fillStyle = '#ffffff'; c.fillRect(0,0,w,h);
    c.fillStyle = 'rgba(0,0,0,0.55)';
    for(let i=0;i<4;i++) for(let j=0;j<3;j++) c.fillRect(14 + i*28, 20 + j*34, 18, 20);
  }, true);
  const m = box(g, 0.66, 0.34, 0.46, new THREE.MeshStandardMaterial({ color, map: slotTex, roughness: 0.55 }), 0, 0.17, 0);
  box(g, 0.68, 0.04, 0.48, mat(color, 0.5), 0, 0.35, 0).castShadow = false;
  // 冰塊與漁獲
  for(let i=0;i<4;i++){
    const fish = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0xb9c6cf, 0.25, 0.6));
    fish.scale.set(1.5, 0.42, 0.55); fish.position.set(-0.2 + i*0.13, 0.36, (i%2)*0.1 - 0.05); fish.rotation.y = i*0.5; g.add(fish);
  }
  void m;
  return g;
}
function makeStyrofoam(){
  const g = new THREE.Group();
  rbox(g, 0.58, 0.42, 0.44, 0.03, mat(0xeef0ee, 0.9), 0, 0.21, 0);
  box(g, 0.6, 0.08, 0.46, mat(0xdfe3e1, 0.9), 0, 0.36, 0);
  box(g, 0.3, 0.09, 0.012, mat(0x2d6ca8, 0.7), 0, 0.22, 0.223).castShadow = false;
  return g;
}

const PROP_CFG = {
  bin:   { tipSpeed: 1.35, tipPower: 2.2, friction: 3.2, restTip: Math.PI/2 * 0.96, radius: 0.21, mass: 1 },
  cone:  { tipSpeed: 0.7,  tipPower: 3.0, friction: 1.6, restTip: Math.PI/2 * 1.02, radius: 0.20, mass: 0.35 },
  box:   { tipSpeed: 99,   tipPower: 0,   friction: 2.6, restTip: 0, radius: 0.34, mass: 1.2 },
  crate: { tipSpeed: 2.2,  tipPower: 2.6, friction: 2.2, restTip: Math.PI/2 * 0.92, radius: 0.32, mass: 1.5 },
  foam:  { tipSpeed: 99,   tipPower: 0,   friction: 1.3, restTip: 0, radius: 0.27, mass: 0.3 },
};
function addDynamic(map, group, kind, x, z, yaw){
  group.position.set(x, 0.03, z); group.rotation.order = 'YXZ'; group.rotation.y = yaw;
  map.group.add(group);
  const d = { g: group, kind, cfg: PROP_CFG[kind], x, z, vx: 0, vz: 0, yaw, yawVel: 0,
    tip: 0, tipVel: 0, fallYaw: yaw, home: { x, z, yaw } };
  map.dynamics.push(d); return d;
}
function resetMapProps(map){
  for(const d of map.dynamics){
    d.x = d.home.x; d.z = d.home.z; d.yaw = d.home.yaw; d.fallYaw = d.home.yaw;
    d.vx = d.vz = d.yawVel = d.tip = d.tipVel = 0;
  }
}
function resolveCirclePos(pos, radius, vel, colliders){
  for(const c of colliders){
    if(c.enabled === false) continue;
    const cx = clamp(pos.x, c.x1, c.x2), cz = clamp(pos.z, c.z1, c.z2);
    let dx = pos.x - cx, dz = pos.z - cz;
    const d2 = dx*dx + dz*dz;
    if(d2 < radius*radius){
      if(d2 > 1e-8){
        const d = Math.sqrt(d2); dx/=d; dz/=d;
        pos.x = cx + dx*radius; pos.z = cz + dz*radius;
        if(vel){
          const vn = vel.x*dx + vel.z*dz;
          if(vn < 0){ vel.x -= vn*dx*1.2; vel.z -= vn*dz*1.2; }
        }
      } else {
        pos.z = c.z2 + radius;
      }
    }
  }
}
function updateProp(d, dt, charPos, charVel, colliders){
  const cfg = d.cfg;
  const dx = d.x - charPos.x, dz = d.z - charPos.z;
  const dist = Math.hypot(dx, dz), minDist = 0.30 + cfg.radius;
  if(dist < minDist && dist > 1e-5){
    const nx = dx/dist, nz = dz/dist, pen = minDist - dist;
    d.x += nx * pen * 0.75; d.z += nz * pen * 0.75;
    charPos.x -= nx * pen * 0.35; charPos.z -= nz * pen * 0.35;
    const vn = charVel.x*nx + charVel.z*nz;
    if(vn > 0){
      const transfer = d.kind === 'cone' ? 1.05 : d.kind === 'foam' ? 1.25 : d.kind === 'box' ? 0.55 : 0.8;
      d.vx += nx * vn * transfer + charVel.x * 0.16;
      d.vz += nz * vn * transfer + charVel.z * 0.16;
      d.yawVel += (dx*charVel.z - dz*charVel.x) * 1.1;
      if(vn > cfg.tipSpeed && d.tip < 0.12){
        const sp = Math.hypot(charVel.x, charVel.z);
        d.fallYaw = sp > 0.3 ? Math.atan2(charVel.x, charVel.z) : Math.atan2(nx, nz);
        d.yaw = d.fallYaw;
        d.tipVel = Math.max(d.tipVel, 1.0 + vn * cfg.tipPower * 0.45);
      } else if(vn > 0.45 && cfg.restTip > 0){
        d.tipVel += vn * 0.30;
      }
    }
  }
  if(cfg.restTip > 0){
    const acc = d.tip > 0.35 ? 9.0 * Math.sin(d.tip) : -22 * d.tip;
    d.tipVel += acc * dt;
    d.tipVel *= Math.exp(-2.2 * dt);
    d.tip += d.tipVel * dt;
    if(d.tip >= cfg.restTip){
      d.tip = cfg.restTip;
      d.tipVel = Math.abs(d.tipVel) > 1.2 ? -d.tipVel * 0.26 : 0;
    }
    if(d.tip < 0){ d.tip = 0; d.tipVel = 0; }
  }
  const fr = Math.exp(-cfg.friction * dt * (d.tip > 0.4 ? 0.75 : 1.0));
  d.vx *= fr; d.vz *= fr;
  d.yawVel *= Math.exp(-3.0 * dt);
  d.x += d.vx * dt; d.z += d.vz * dt;
  d.yaw += d.yawVel * dt;
  const velObj = { x: d.vx, z: d.vz };
  const posObj = { x: d.x, z: d.z };
  resolveCirclePos(posObj, cfg.radius + Math.sin(d.tip)*0.18, velObj, colliders);
  d.x = posObj.x; d.z = posObj.z; d.vx = velObj.x; d.vz = velObj.z;
  const lift = Math.sin(d.tip) * cfg.radius * 0.85;
  const shift = Math.sin(d.tip) * cfg.radius * 0.55;
  d.g.position.set(d.x + Math.sin(d.fallYaw)*shift, 0.03 + lift, d.z + Math.cos(d.fallYaw)*shift);
  d.g.rotation.y = d.yaw;
  d.g.rotation.x = d.tip;
}
