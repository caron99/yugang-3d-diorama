/* ============================= 空拍機、拍照與錄影 ============================= */

/* ---- 小提示訊息 ---- */
let _toastTimer = 0;
function showToast(msg, ms = 2400){
  const el = document.getElementById('toast'); if(!el) return;
  el.textContent = msg; el.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(()=>el.classList.remove('show'), ms);
}

/* ---- 空拍機模型（四軸飛行器：機身、四臂、馬達、旋轉槳葉、雲台鏡頭、雪橇起落架、LED） ---- */
const drone = {
  active: false, group: null, rotors: [], pos: new THREE.Vector3(14, 6, 16), vel: new THREE.Vector3(),
  yaw: 0, tiltF: 0, tiltR: 0, spin: 0, saved: null,
};
(function buildDrone(){
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; g.visible = false; scene.add(g); drone.group = g;
  const bodyM = mat(0xf1f4f6, 0.5, 0.15), darkM = mat(0x2b343d, 0.5, 0.35), accM = mat(0xf58220, 0.5, 0.2);
  const armM = mat(0x39444d, 0.5, 0.4);
  // 機身＋電池蓋＋前飾條
  ink(rbox(g, 0.66, 0.2, 0.46, 0.07, bodyM, 0, 0, 0));
  rbox(g, 0.36, 0.06, 0.28, 0.025, darkM, 0, 0.125, -0.01);
  box(g, 0.5, 0.045, 0.06, accM, 0, 0.02, 0.235).castShadow = false;
  // 前視覺鏡頭（斜下）
  const camBody = cyl(g, 0.075, 0.085, 0.14, darkM, 0, -0.15, 0.12, 12); camBody.rotation.x = 0.5;
  const lens = cyl(g, 0.05, 0.055, 0.03, mat(0x9fd6ee, 0.15, 0.4), 0, -0.185, 0.185, 12); lens.rotation.x = 0.5;
  // 四支機臂＋馬達＋螺旋槳
  for(const [sx, sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
    tubeBetween(g, new THREE.Vector3(sx*0.22, 0.01, sz*0.15), new THREE.Vector3(sx*0.66, 0.05, sz*0.52), 0.036, armM);
    cyl(g, 0.075, 0.085, 0.13, darkM, sx*0.66, 0.12, sz*0.52, 12);
    cyl(g, 0.09, 0.09, 0.025, accM, sx*0.66, 0.065, sz*0.52, 12);
    const rot = new THREE.Group(); rot.position.set(sx*0.66, 0.195, sz*0.52); g.add(rot);
    const hub = cyl(rot, 0.038, 0.038, 0.045, accM, 0, 0, 0, 10); hub.castShadow = false;
    for(const a of [0, Math.PI/2]){
      const blade = box(rot, 0.62, 0.012, 0.062, mat(0x2f3942, 0.5, 0.2), 0, 0.012, 0); blade.rotation.y = a; blade.castShadow = false;
      for(const bx of [0.31, -0.31]){
        const tip = box(rot, 0.07, 0.014, 0.066, accM, bx, 0.012, 0); tip.rotation.y = a; tip.castShadow = false;
      }
    }
    rot.userData.dir = (sx * sz > 0) ? 1 : -1;
    drone.rotors.push(rot);
  }
  // 起落架（雪橇）
  for(const sx of [-0.2, 0.2]){
    tubeBetween(g, new THREE.Vector3(sx, -0.2, -0.32), new THREE.Vector3(sx, -0.2, 0.32), 0.022, darkM);
    tubeBetween(g, new THREE.Vector3(sx, -0.08, -0.14), new THREE.Vector3(sx, -0.2, -0.24), 0.018, darkM);
    tubeBetween(g, new THREE.Vector3(sx, -0.08, 0.14), new THREE.Vector3(sx, -0.2, 0.24), 0.018, darkM);
  }
  // 天線與前後 LED
  cyl(g, 0.008, 0.01, 0.18, darkM, 0.2, 0.17, -0.16, 6);
  const ledF = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9bffcf).multiplyScalar(1.4) }));
  ledF.position.set(0, 0.02, 0.25); g.add(ledF);
  const ledR = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff5a4a).multiplyScalar(1.4) }));
  ledR.position.set(0, 0.02, -0.25); g.add(ledR);
  g.scale.setScalar(1.18);
})();

const _dF = new THREE.Vector3(), _dR = new THREE.Vector3(), _dT = new THREE.Vector3(), _dV = new THREE.Vector3();
function enterDrone(){
  if(drone.active) return;
  drone.active = true;
  camera.getWorldDirection(_dF); _dF.y = 0;
  if(_dF.lengthSq() < 1e-4) _dF.set(0, 0, -1); _dF.normalize();
  const sx = clamp(controls.target.x, -46, 74), sz = clamp(controls.target.z, -22, 38);
  const sy = clamp(Math.max(controls.target.y + 3.4, 2.8), 1.6, 28);
  drone.pos.set(sx, sy, sz); drone.vel.set(0, 0, 0);
  drone.yaw = Math.atan2(_dF.x, _dF.z); drone.tiltF = 0; drone.tiltR = 0; drone.spin = 0;
  drone.saved = {
    pos: camera.position.clone(), target: controls.target.clone(),
    maxPolar: controls.maxPolarAngle, minDist: controls.minDistance, maxDist: controls.maxDistance, pan: controls.enablePan,
  };
  // 追隨鏡頭：位於空拍機後上方，之後可用滑鼠左鍵拖曳環繞、滾輪縮放
  camera.position.set(sx - _dF.x * 5.4, sy + 2.6, sz - _dF.z * 5.4);
  controls.target.set(sx, sy + 0.35, sz);
  controls.enablePan = false;
  controls.minDistance = 0.3; controls.maxDistance = 26;
  controls.maxPolarAngle = Math.PI * 0.98;
  controls.update();
  drone.group.visible = true;
  drone.group.position.copy(drone.pos);
  drone.group.rotation.set(0, drone.yaw, 0);
  const b = document.getElementById('btnDrone'); if(b) b.classList.add('on');
  showToast('空拍機：WASD 移動、Q／E 升降、拖曳調整視角；滾輪拉近可進入空拍機鏡頭視角', 3600);
}
function exitDrone(restore = true){
  if(!drone.active) return;
  drone.active = false;
  drone.group.visible = false;
  drone.vel.set(0, 0, 0);
  const s = drone.saved; drone.saved = null;
  if(restore && s){
    camera.position.copy(s.pos); controls.target.copy(s.target);
    controls.maxPolarAngle = s.maxPolar; controls.minDistance = s.minDist; controls.maxDistance = s.maxDist; controls.enablePan = s.pan;
    controls.update();
  }
  const b = document.getElementById('btnDrone'); if(b) b.classList.remove('on');
  if(restore) showToast('已退出空拍機模式', 1600);
}
function toggleDrone(){ if(drone.active) exitDrone(true); else enterDrone(); }

function updateDrone(dt){
  if(!drone.active) return;
  drone.spin += dt;
  camera.getWorldDirection(_dF); _dF.y = 0;
  if(_dF.lengthSq() < 1e-5) _dF.set(0, 0, -1); _dF.normalize();
  _dR.setFromMatrixColumn(camera.matrixWorld, 0); _dR.y = 0; _dR.normalize();
  // 鍵盤＋行動裝置虛擬搖桿（touchInput）
  const f = clamp((keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) + touchInput.y, -1, 1);
  const r = clamp((keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + touchInput.x, -1, 1);
  const u = clamp((keys.has('KeyE') ? 1 : 0) - (keys.has('KeyQ') ? 1 : 0) + touchInput.up, -1, 1);
  const fast = keys.has('ShiftLeft') || keys.has('ShiftRight');
  const sp = fast ? 16 : 6.5, spY = fast ? 9 : 4.2;
  _dT.set(0, 0, 0).addScaledVector(_dF, f).addScaledVector(_dR, r);
  const mag = Math.min(1, Math.hypot(f, r));
  if(_dT.lengthSq() > 0) _dT.normalize().multiplyScalar(mag);
  _dT.multiplyScalar(sp); _dT.y = u * spY;
  drone.vel.lerp(_dT, 1 - Math.exp(-7 * dt));
  _dV.copy(drone.vel).multiplyScalar(dt);
  const nx = clamp(drone.pos.x + _dV.x, -48.5, 76.5), ny = clamp(drone.pos.y + _dV.y, 1.1, 36), nz = clamp(drone.pos.z + _dV.z, -25, 41.2);
  _dV.set(nx - drone.pos.x, ny - drone.pos.y, nz - drone.pos.z);
  drone.pos.add(_dV);
  // 鏡頭與目標同步平移，維持目前環繞角度
  camera.position.add(_dV); controls.target.add(_dV);
  // 機體姿態：朝向前方、依速度傾斜、懸停微晃
  const bob = Math.sin(drone.spin * 3.1) * 0.035;
  drone.group.position.set(drone.pos.x, drone.pos.y + bob, drone.pos.z);
  // 鏡頭拉近到機身內時隱藏機體，變成空拍機第一人稱鏡頭
  drone.group.visible = camera.position.distanceTo(controls.target) > 1.5;
  const yawT = Math.atan2(_dF.x, _dF.z);
  drone.yaw = dampAngle(drone.yaw, yawT, 6, dt);
  const vf = drone.vel.x * _dF.x + drone.vel.z * _dF.z, vr = drone.vel.x * _dR.x + drone.vel.z * _dR.z;
  drone.tiltF = damp(drone.tiltF, clamp(vf / sp, -1, 1) * 0.22, 6, dt);
  drone.tiltR = damp(drone.tiltR, clamp(vr / sp, -1, 1) * 0.26, 6, dt);
  drone.group.rotation.set(drone.tiltF, drone.yaw, -drone.tiltR);
  const spinSp = 34 + (fast ? 14 : 0) + Math.min(Math.hypot(vf, vr), 16) * 0.9;
  for(const rot of drone.rotors) rot.rotation.y += dt * rot.userData.dir * spinSp;
  // 鏡頭不可穿到地面下
  if(camera.position.y < 0.5) camera.position.y = 0.5;
}

/* ---- 拍照：將目前畫面（3D 視角）存成 PNG ---- */
function timestamp(){
  const d = new Date(), p = (n)=>String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
function downloadBlob(blob, filename){
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url; a.download = filename; a.style.display = 'none';
  document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); }, 60000);
}
// 另存新檔：優先用瀏覽器「另存」對話框（可直接選資料夾）；不支援或失敗時明確提示，並改用下載連結
async function saveBlobAs(blob, filename, kind){
  if(typeof window.showSaveFilePicker === 'function'){
    try {
      const ext = filename.split('.').pop();
      const mime = blob.type || (kind === 'video' ? 'video/mp4' : 'image/png');
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: kind === 'video' ? '影片檔' : 'PNG 圖片', accept: { [mime.split(';')[0]]: ['.' + ext] } }],
      });
      const w = await handle.createWritable();
      await w.write(blob); await w.close();
      showToast('已儲存到：' + handle.name, 3600);
      return true;
    } catch(err){
      if(err && err.name === 'AbortError'){ showToast('未另存（已取消，或此預覽視窗不允許另存）；可改用「下載檔案」或「新分頁開啟」', 3800); return false; }
      showToast('另存失敗：' + (err && err.message ? err.message : err) + '；請改用「下載檔案」', 3600);
      return false;
    }
  }
  // 沒有另存 API：觸發真正的下載連結（由使用者點擊）
  const link = document.getElementById('shotLink');
  if(link && link.href){ link.click(); showToast('已觸發下載：' + filename, 3000); }
  else showToast('此瀏覽器不支援另存，請用 Chrome／Edge 直接開啟 index.html', 3600);
  return true;
}

/* ---- 拍照／錄影結果預覽視窗（萬一瀏覽器或預覽視窗擋下載，也能從這裡另存或右鍵儲存） ---- */
const shotUI = { url: '', blob: null, name: '', kind: '' };
function openShotResult(kind, blob, name, info){
  const modal = document.getElementById('shotModal'), media = document.getElementById('shotMedia');
  if(!modal || !media) return;
  if(shotUI.url){ URL.revokeObjectURL(shotUI.url); shotUI.url = ''; }
  const url = URL.createObjectURL(blob);
  shotUI.url = url; shotUI.blob = blob; shotUI.name = name; shotUI.kind = kind;
  media.innerHTML = '';
  if(kind === 'video'){
    // 不自動播放、不循環；先顯示目前畫面當作封面，由使用者按播放預覽
    let poster = '';
    try { composer.render(); poster = renderer.domElement.toDataURL('image/jpeg', 0.72); } catch(e){}
    const v = document.createElement('video');
    v.src = url; v.controls = true; v.preload = 'metadata'; v.playsInline = true;
    if(poster) v.poster = poster;
    // MediaRecorder 產生的 mp4 有時 duration 顯示為 Infinity，先跳到結尾讓瀏覽器算出真正長度
    v.addEventListener('loadedmetadata', ()=>{
      if(!isFinite(v.duration)){
        v.currentTime = 1e9;
        v.addEventListener('timeupdate', ()=>{ try{ v.currentTime = 0; }catch(e){} }, { once: true });
      }
    });
    media.appendChild(v);
  } else {
    const img = document.createElement('img');
    img.src = url; img.alt = name;
    media.appendChild(img);
  }
  document.getElementById('shotTitle').textContent = kind === 'video' ? '錄影完成 — 預覽與儲存' : '拍照完成 — 預覽與儲存';
  document.getElementById('shotName').textContent = name + '（' + (blob.size / 1048576).toFixed(2) + ' MB' + (info ? ' · ' + info : '') + '）';
  const link = document.getElementById('shotLink');
  if(link){ link.href = url; link.download = name; link.textContent = kind === 'video' ? '下載影片' : '下載圖片'; }
  const save = document.getElementById('shotSave'); if(save) save.textContent = kind === 'video' ? '另存影片…' : '另存圖片…';
  const copy = document.getElementById('shotCopy'); if(copy) copy.style.display = kind === 'image' ? '' : 'none';
  modal.classList.add('open');
}
function closeShotResult(){
  const modal = document.getElementById('shotModal'), media = document.getElementById('shotMedia');
  if(modal) modal.classList.remove('open');
  if(media) media.innerHTML = '';
  const link = document.getElementById('shotLink'); if(link){ link.href = '#'; link.removeAttribute('download'); }
  const u = shotUI.url; shotUI.url = '';
  if(u) setTimeout(()=>URL.revokeObjectURL(u), 15000);
  shotUI.blob = null; shotUI.name = ''; shotUI.kind = '';
}
async function copyShotImage(){
  if(!shotUI.blob || shotUI.kind !== 'image') return;
  try {
    if(!navigator.clipboard || !window.ClipboardItem) throw new Error('瀏覽器不支援複製圖片');
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': shotUI.blob })]);
    showToast('已複製圖片到剪貼簿，可貼到小畫家、LINE 或文件後儲存', 3400);
  } catch(err){ showToast('複製失敗：' + (err && err.message ? err.message : err), 3200); }
}
function openShotInNewTab(){
  if(!shotUI.url) return;
  let w = null;
  try { w = window.open(shotUI.url, '_blank', 'noopener'); } catch(e){}
  if(!w) showToast('無法開啟新分頁（可能被預覽視窗阻擋）；請用 Chrome／Edge 直接開啟 index.html', 3800);
}

function takePhoto(){
  try {
    composer.render(); // 先畫出最新畫面，確保擷取到的是目前視角
    const stamp = timestamp(), name = `雨港空拍_${stamp}.png`;
    const flash = document.getElementById('flash');
    if(flash){ flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); }
    renderer.domElement.toBlob((blob)=>{
      if(blob){
        downloadBlob(blob, name);   // 嘗試自動下載（在直接開啟的 Chrome／Edge 會直接存檔）
        openShotResult('image', blob, name);
        showToast('拍照完成：' + name, 3400);
      } else showToast('拍照失敗，請再試一次');
    }, 'image/png');
  } catch(err){ showToast('拍照失敗：' + (err && err.message ? err.message : err)); }
}

/* ---- 錄影：MediaRecorder 錄製目前畫布，停止後自動下載影片檔 ---- */
const rec = { on: false, mr: null, stream: null, chunks: [], mime: '', stamp: '', startT: 0, timer: 0 };
const REC_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.6" y="6.6" width="13.4" height="10.8" rx="2.4"/><path d="M16 10.4l4.6-2.6v8.4L16 13.6z"/><circle cx="9.3" cy="12" r="3.1" fill="currentColor" stroke="none"/></svg>';
const STOP_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.6" y="6.6" width="13.4" height="10.8" rx="2.4"/><path d="M16 10.4l4.6-2.6v8.4L16 13.6z"/><rect x="6.5" y="9.2" width="5.6" height="5.6" rx="1" fill="currentColor" stroke="none"/></svg>';
function updateRecUI(){
  const btn = document.getElementById('btnRec'), tools = document.getElementById('tools'), tm = document.getElementById('recTime');
  if(!btn) return;
  btn.classList.toggle('rec', rec.on);
  btn.innerHTML = rec.on ? STOP_ICON : REC_ICON;
  btn.title = rec.on ? '停止錄影並儲存影片' : '錄影：點擊開始錄影（目前視角），再點一次結束並儲存影片';
  if(tools) tools.classList.toggle('recording', rec.on);
  if(tm) tm.textContent = '00:00';
  if(rec.on){
    const tick = ()=>{
      if(!rec.on) return;
      const s = Math.floor((performance.now() - rec.startT) / 1000);
      if(tm) tm.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    };
    tick();
    clearInterval(rec.timer);
    rec.timer = setInterval(tick, 250);
  }
}
function startRecording(){
  if(rec.mr && rec.mr.state !== 'inactive') return;
  const canvas = renderer.domElement;
  if(!canvas.captureStream || typeof MediaRecorder === 'undefined'){ showToast('此瀏覽器不支援錄影功能'); return; }
  // 優先使用相容性最好的 H.264（MP4），其次 WebM VP9／VP8
  const candidates = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  let mime = '';
  for(const m of candidates){ try{ if(MediaRecorder.isTypeSupported(m)){ mime = m; break; } }catch(e){} }
  if(!mime){ showToast('此瀏覽器不支援可用的錄影格式'); return; }
  try {
    // 擷取幀率跟隨目前實際畫面幀率（最低 10、最高 30），高碼率（依解析度計算，12~30 Mbps）避免馬賽克與模糊
    const capFps = Math.max(10, Math.min(30, Math.round(typeof liveFps === 'number' ? liveFps : 30)));
    const bitrate = Math.max(12000000, Math.min(30000000, Math.round(canvas.width * canvas.height * capFps * 0.55)));
    const stream = canvas.captureStream(capFps);
    const mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bitrate });
    rec.info = canvas.width + '×' + canvas.height + ' · ' + capFps + 'fps · ' + (bitrate / 1000000).toFixed(0) + 'Mbps';
    rec.chunks = []; rec.stream = stream; rec.mr = mr; rec.mime = mime; rec.stamp = timestamp();
    rec.startT = performance.now(); rec.on = true;
    mr.ondataavailable = (e)=>{ if(e.data && e.data.size > 0) rec.chunks.push(e.data); };
    mr.onstop = ()=>{
      clearInterval(rec.timer); rec.timer = 0;
      const base = mime.split(';')[0];
      const ext = base === 'video/mp4' ? 'mp4' : 'webm';
      const blob = new Blob(rec.chunks, { type: base });
      try{ if(rec.stream) rec.stream.getTracks().forEach(t=>t.stop()); }catch(e){}
      if(blob.size > 300){
        const name = '雨港空拍_' + rec.stamp + '.' + ext;
        downloadBlob(blob, name);
        openShotResult('video', blob, name, rec.info);
        showToast('錄影完成：' + name, 3600);
      } else {
        showToast('錄影未取得畫面，請再試一次', 2600);
      }
      rec.chunks = []; rec.stream = null; rec.mr = null; rec.mime = ''; rec.stamp = '';
    };
    mr.start(250);
    updateRecUI();
    showToast('開始錄影（目前視角）— 再點一次紅色按鈕結束並儲存影片', 3000);
  } catch(err){
    rec.on = false; updateRecUI();
    showToast('錄影失敗：' + (err && err.message ? err.message : err), 3000);
  }
}
function stopRecording(){
  rec.on = false;
  clearInterval(rec.timer); rec.timer = 0;
  updateRecUI();
  if(rec.mr && rec.mr.state !== 'inactive'){ try{ rec.mr.stop(); }catch(e){} }
}

/* ---- 工具列按鈕 ---- */
(function bindToolsUI(){
  const bD = document.getElementById('btnDrone'), bP = document.getElementById('btnPhoto'), bR = document.getElementById('btnRec');
  if(bD) bD.addEventListener('click', (e)=>{ toggleDrone(); e.currentTarget.blur(); });
  if(bP) bP.addEventListener('click', (e)=>{ takePhoto(); e.currentTarget.blur(); });
  if(bR) bR.addEventListener('click', (e)=>{ if(rec.on) stopRecording(); else startRecording(); e.currentTarget.blur(); });
  const save = document.getElementById('shotSave'), close = document.getElementById('shotClose'), modal = document.getElementById('shotModal');
  const copy = document.getElementById('shotCopy'), openTab = document.getElementById('shotOpen');
  if(save) save.addEventListener('click', (e)=>{ if(shotUI.blob) saveBlobAs(shotUI.blob, shotUI.name, shotUI.kind); e.currentTarget.blur(); });
  if(close) close.addEventListener('click', (e)=>{ closeShotResult(); e.currentTarget.blur(); });
  if(copy) copy.addEventListener('click', (e)=>{ copyShotImage(); e.currentTarget.blur(); });
  if(openTab) openTab.addEventListener('click', (e)=>{ openShotInNewTab(); e.currentTarget.blur(); });
  if(modal) modal.addEventListener('click', (e)=>{ if(e.target === modal) closeShotResult(); });
  window.addEventListener('keydown', (e)=>{
    if(e.code === 'Escape'){ const m = document.getElementById('shotModal'); if(m && m.classList.contains('open')) closeShotResult(); }
  });
})();
window.__tools = { drone, rec, toggleDrone, enterDrone, exitDrone, takePhoto, startRecording, stopRecording };
