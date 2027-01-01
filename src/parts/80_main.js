/* ============================= 地圖管理、輸入、雨、主迴圈 ============================= */
const maps = { street: createStreetMap(), harbor: createHarborMap() };
let activeMap = null, activeName = '';
let manualClearOpen = false;
const keys = new Set();
let runToggle = false;
let followCam = false; // 自由鏡頭（預設）：可任意旋轉、平移、縮放；切到跟隨時才跟隨角色

/* ---- 雨絲 ---- */
const RAIN_N = 900;
const rainPos = new Float32Array(RAIN_N * 6);
const rainDrops = [];
for(let i=0;i<RAIN_N;i++) rainDrops.push({ x: -30 + rand()*60, y: rand()*12, z: -19 + rand()*37, s: 8 + rand()*4 });
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.LineBasicMaterial({ color: 0xa7c8e6, transparent: true, opacity: 0.34 });
const rainLines = new THREE.LineSegments(rainGeo, rainMat);
rainLines.frustumCulled = false; scene.add(rainLines);
function updateRain(dt){
  const wet = env.weatherAmt;
  rainLines.visible = wet > 0.03;
  rainMat.opacity = 0.34 * wet;
  if(!rainLines.visible) return;
  const door = activeMap.door;
  const sx1 = door.x - 8, sx2 = door.x + 8, sz1 = door.z - 8, sz2 = door.z;
  for(let i=0;i<RAIN_N;i++){
    const d = rainDrops[i];
    d.y -= d.s * dt; d.x -= dt * 1.4;
    const inStore = d.x > sx1 && d.x < sx2 && d.z > sz1 && d.z < sz2;
    const floor = inStore ? 4.25 : 0.05;
    if(d.y < floor || d.x < -30){ d.y = 9 + rand()*4; d.x = -30 + rand()*60; d.z = -19 + rand()*37; }
    const o = i*6;
    rainPos[o] = d.x; rainPos[o+1] = d.y; rainPos[o+2] = d.z;
    rainPos[o+3] = d.x + 0.05; rainPos[o+4] = d.y - 0.42; rainPos[o+5] = d.z;
  }
  rainGeo.attributes.position.needsUpdate = true;
}
/* ---- 地面雨滴漣漪 ---- */
const ripples = [];
const rippleGeo = new THREE.RingGeometry(0.72, 1.0, 20);
for(let i=0;i<110;i++){
  const m = new THREE.Mesh(rippleGeo, new THREE.MeshBasicMaterial({ color: 0xaacfe8, transparent: true, opacity: 0, depthWrite: false }));
  m.rotation.x = -Math.PI/2; m.position.y = 0.055;
  m.userData = { life: rand()*0.8 };
  scene.add(m); ripples.push(m);
}
function placeRipple(m){
  if(!activeMap) return;
  const door = activeMap.door;
  let x, z, tries = 0;
  do {
    if(activeMap.name === 'harbor'){ x = -29 + rand()*58; z = -18 + rand()*26.2; }
    else { x = -17 + rand()*34; z = -11 + rand()*22; }
    tries++;
  } while(tries < 4 && x > door.x - 7.8 && x < door.x + 7.8 && z > door.z - 7.8 && z < door.z);
  m.position.x = x; m.position.z = z;
}
function updateRipples(dt){
  const wet = env.weatherAmt;
  for(const m of ripples){
    m.userData.life += dt;
    if(m.userData.life > 0.72){ m.userData.life = 0; placeRipple(m); }
    const k = m.userData.life / 0.72;
    const s = 0.05 + k * 0.26;
    m.scale.set(s, s, 1);
    m.material.opacity = 0.34 * (1 - k) * wet;
  }
}

/* ---- 音效（電鈴） ---- */
let audioCtx = null;
function initAudio(){
  if(!audioCtx){ try{ audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){ audioCtx = null; } }
  if(audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
function beep(){
  if(!audioCtx) return;
  const t0 = audioCtx.currentTime;
  for(const [f, d] of [[880, 0], [1175, 0.09]]){
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0 + d);
    g.gain.exponentialRampToValueAtTime(0.04, t0 + d + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.16);
    o.connect(g).connect(audioCtx.destination);
    o.start(t0 + d); o.stop(t0 + d + 0.2);
  }
}

/* ---- 自動門 ---- */
function updateDoor(dt){
  const door = activeMap.door; if(!door) return;
  const dist = Math.hypot(charState.pos.x - door.x, charState.pos.z - door.z);
  let want = door.target;
  if(dist < 2.3) want = 1; else if(dist > 3.1) want = 0;
  if(want === 1 && door.target === 0) beep();
  door.target = want;
  door.open = clamp(door.open + (door.target ? dt / 0.75 : -dt / 0.8), 0, 1);
  const e = door.open * door.open * (3 - 2 * door.open);
  door.l.position.x = -0.66 - 1.22 * e;
  door.r.position.x = 0.66 + 1.22 * e;
  door.collider.enabled = door.open > 0.55;
  if(door.open > 0.5){ door.sensorMat.emissive.setHex(0x22dd66); door.sensorMat.emissiveIntensity = 1.8; }
  else { door.sensorMat.emissive.setHex(0xff2a18); door.sensorMat.emissiveIntensity = 1.6; }
}

/* ---- UI 與輸入 ---- */
const btnUmbrella = document.getElementById('btnUmbrella');
const btnRun = document.getElementById('btnRun');
const btnMap = document.getElementById('btnMap');
function updateUmbrellaBtn(){
  btnUmbrella.textContent = charState.umbrellaWanted ? '收傘（F）' : '撐傘（F）';
  btnUmbrella.classList.toggle('on', charState.umbrellaWanted);
}
function toggleUmbrella(){
  charState.umbrellaWanted = !charState.umbrellaWanted;
  manualClearOpen = env.weather !== 'rain' && charState.umbrellaWanted;
  updateUmbrellaBtn();
}
function setEnvMode(m){
  env.mode = m; updateEnvTargets();
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
}
function setWeather(w){
  env.weather = w;
  if(w === 'clear' && !manualClearOpen){ charState.umbrellaWanted = false; }
  if(w === 'rain'){ manualClearOpen = false; charState.umbrellaWanted = true; }
  updateEnvTargets(); updateUmbrellaBtn();
  document.querySelectorAll('[data-weather]').forEach(b => b.classList.toggle('on', b.dataset.weather === w));
}
function resetCamera(){
  const v = (activeMap && activeMap.view) || { pos: [14, 10, 20], target: [0, 1.2, -3] };
  camera.position.set(v.pos[0], v.pos[1], v.pos[2]);
  controls.target.set(v.target[0], v.target[1], v.target[2]);
  controls.update();
}
function toggleFollow(){
  followCam = !followCam;
  const btn = document.getElementById('btnCam');
  btn.textContent = followCam ? '鏡頭：跟隨角色（C）' : '鏡頭：自由（C）';
  btn.classList.toggle('on', followCam);
  if(followCam){
    controls.target.copy(charState.pos).add(new THREE.Vector3(0, 1.25, 0));
    camera.position.copy(controls.target).add(new THREE.Vector3(3.4, 1.7, 4.6));
  }
  initAudio();
}
function switchMap(name){
  if(drone.active) exitDrone(false);
  activeName = name; activeMap = maps[name];
  for(const k in maps) maps[k].group.visible = (k === name);
  reflectorRef = activeMap.reflector;
  charState.pos.set(activeMap.spawn.x, 0.03, activeMap.spawn.z);
  charState.vel.set(0, 0, 0);
  charState.yaw = activeMap.spawn.yaw; charState.prevYaw = charState.yaw;
  charState.phase = 0; charState.gaitAmp = 0; charState.speedSm = 0;
  resetHairChains();
  if(activeMap.door){ activeMap.door.open = 0; activeMap.door.target = 0; }
  resetCamera();
  btnMap.textContent = name === 'harbor' ? '場景：雨港門市（G 切換）' : '場景：街道門市（G 切換）';
  const titleEl = document.getElementById('sceneTitle');
  if(titleEl) titleEl.textContent = name === 'harbor' ? '台灣 7-ELEVEN 雨港微縮世界' : '台灣 7-ELEVEN 街道微縮世界';
  for(const m of ripples){ m.userData.life = 1; }
}

document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', ()=>{ setEnvMode(b.dataset.mode); initAudio(); }));
document.querySelectorAll('[data-weather]').forEach(b => b.addEventListener('click', ()=>{ setWeather(b.dataset.weather); initAudio(); }));
btnUmbrella.addEventListener('click', ()=>{ toggleUmbrella(); initAudio(); });
btnRun.addEventListener('click', ()=>{ runToggle = !runToggle; btnRun.classList.toggle('on', runToggle); initAudio(); });
document.getElementById('btnReset').addEventListener('click', ()=> resetMapProps(activeMap));
document.getElementById('btnMap').addEventListener('click', ()=>{ switchMap(activeName === 'harbor' ? 'street' : 'harbor'); initAudio(); });
document.getElementById('btnCam').addEventListener('click', toggleFollow);
renderer.domElement.addEventListener('dblclick', ()=>{ if(!followCam) resetCamera(); });
window.addEventListener('keydown', (e)=>{
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if(e.code === 'KeyF' && !e.repeat){ toggleUmbrella(); initAudio(); }
  if(e.code === 'KeyR' && !e.repeat) resetMapProps(activeMap);
  if(e.code === 'KeyG' && !e.repeat) switchMap(activeName === 'harbor' ? 'street' : 'harbor');
  if(e.code === 'KeyC' && !e.repeat) toggleFollow();
  if(e.code === 'KeyV' && !e.repeat) toggleDrone();
  if(e.code === 'Digit1') setEnvMode('day');
  if(e.code === 'Digit2') setEnvMode('dusk');
  if(e.code === 'Digit3') setEnvMode('night');
  if(e.code === 'KeyT' && !e.repeat) setWeather(env.weather === 'rain' ? 'clear' : 'rain');
  initAudio();
});
window.addEventListener('keyup', (e)=> keys.delete(e.code));
window.addEventListener('blur', ()=> keys.clear());

/* ---- 主迴圈 ---- */
const clock = new THREE.Clock();
let liveFps = 30, _fpsFrames = 0, _fpsAcc = 0; // 實際畫面幀率（每 0.75 秒實測一次；錄影時用來決定擷取幀率，讓影片長度與實際時間一致）
const _goal = new THREE.Vector3(), _delta = new THREE.Vector3();
const _camF = new THREE.Vector3(), _camR = new THREE.Vector3(), _camMove = new THREE.Vector3();
let elapsed = 0;
// 自由鏡頭：WASD 直接移動鏡頭（與 OrbitControls 的目標點一起平移），Q/E 升降，Shift 加速
function updateFreeCam(dt){
  camera.getWorldDirection(_camF); _camF.y = 0;
  if(_camF.lengthSq() < 1e-6) _camF.set(0, 0, -1);
  _camF.normalize();
  _camR.setFromMatrixColumn(camera.matrixWorld, 0); _camR.y = 0; _camR.normalize();
  // 鍵盤＋行動裝置虛擬搖桿（touchInput）合併；搖桿可依傾斜程度微調速度
  const f = clamp((keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) + touchInput.y, -1, 1);
  const r = clamp((keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + touchInput.x, -1, 1);
  const u = clamp((keys.has('KeyE') ? 1 : 0) - (keys.has('KeyQ') ? 1 : 0) + touchInput.up, -1, 1);
  _camMove.set(0, 0, 0).addScaledVector(_camF, f).addScaledVector(_camR, r);
  const mag = Math.min(1, Math.hypot(f, r));
  if(_camMove.lengthSq() > 0) _camMove.normalize().multiplyScalar(mag);
  _camMove.y += u;
  const sp = (keys.has('ShiftLeft') || keys.has('ShiftRight')) ? 16 : 5.5;
  _camMove.multiplyScalar(sp * dt);
  camera.position.add(_camMove);
  controls.target.add(_camMove);
}
function animate(){
  requestAnimationFrame(animate);
  const rawDt = clock.getDelta();
  _fpsFrames++; _fpsAcc += rawDt;
  if(_fpsAcc >= 0.75){ liveFps = Math.max(2, Math.min(60, _fpsFrames / _fpsAcc)); _fpsFrames = 0; _fpsAcc = 0; }
  const dt = Math.min(rawDt, 0.05);
  // 鏡頭移動用實際經過時間（上限 0.2s），低幀率時仍保持正確的移動速度與手感
  const camDt = Math.min(rawDt, 0.2);
  elapsed += dt;
  updateCharacter(dt, elapsed);
  charRoot.updateMatrixWorld(true);
  updateHair(dt, elapsed);
  updateDoor(dt);
  if(activeMap.update) activeMap.update(dt, elapsed);
  updateRain(dt);
  updateRipples(dt);
  applyEnv(dt);
  if(drone.active){
    updateDrone(camDt);
  } else if(followCam){
    _goal.copy(charState.pos).add(new THREE.Vector3(0, 1.25, 0));
    _delta.copy(_goal).sub(controls.target).multiplyScalar(1 - Math.exp(-6 * dt));
    controls.target.add(_delta);
    camera.position.add(_delta);
  } else {
    updateFreeCam(camDt);
  }
  controls.update();
  if(drone.active && camera.position.y < 0.5) camera.position.y = 0.5;
  composer.render();
}

window.__dbg = { env, maps, charState, camera, controls, setEnvMode, setWeather, switchMap, applyEnv, resetHairChains, resetCamera, get active(){ return activeMap; } };
if(!SHOW_CHARACTER){
  charRoot.visible = false;
  for(const c of hairChains) c.mesh.visible = false;
}
loadLogoImages();
switchMap('harbor');
charState.umbrellaWanted = false; updateUmbrellaBtn();
applyEnv(10);
animate();

window.addEventListener('resize', ()=>{
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});
