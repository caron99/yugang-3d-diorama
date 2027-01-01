/* ============================= 官方 7-ELEVEN 標誌（內嵌 PNG 圖片）與招牌紋理 ============================= */
const BRAND = { orange: '#f58220', green: '#007a3d', red: '#e2181f', white: '#f7f8f4' };

const logoRedraws = [];
function logoTex(w, h, draw){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const fn = ()=>{ g.clearRect(0, 0, w, h); g.save(); draw(g, w, h); g.restore(); tex.needsUpdate = true; };
  fn(); logoRedraws.push(fn);
  return tex;
}
function loadLogoImages(){
  let left = 2;
  const done = ()=>{ if(--left <= 0){ for(const fn of logoRedraws) fn(); } };
  const pairs = [['stacked', LOGO_STACKED_URI], ['wordmark', LOGO_WORDMARK_URI]];
  for(const [key, uri] of pairs){
    const img = logoImgs[key];
    img.onload = done; img.onerror = done;
    img.src = uri;
  }
}
function drawStackedLogo(g, cx, cy, h){
  const img = logoImgs.stacked;
  if(!img.complete || !img.naturalWidth) return false;
  const w = h * img.naturalWidth / img.naturalHeight;
  g.drawImage(img, cx - w/2, cy - h/2, w, h);
  return true;
}
function drawWordmark(g, cx, cy, maxW, maxH){
  const img = logoImgs.wordmark;
  if(!img.complete || !img.naturalWidth) return false;
  const r = Math.min(maxW / img.naturalWidth, (maxH || 9999) / img.naturalHeight);
  const w = img.naturalWidth * r, h = img.naturalHeight * r;
  g.drawImage(img, cx - w/2, cy - h/2, w, h);
  return true;
}

function stripeSegmentTexture(){
  return canvasTex(1024, 144, (g,w,h)=>{
    const grad = g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#ffffff'); grad.addColorStop(0.45,'#f7f8f4'); grad.addColorStop(1,'#e6e9e4');
    g.fillStyle = grad; g.fillRect(0,0,w,h);
    const cols = [BRAND.orange, BRAND.green, BRAND.red];
    const bh = 27, gap = 7, total = bh*3 + gap*2 + 6;
    const y0 = Math.round((h - total)/2);
    cols.forEach((c,i)=>{
      const y = y0 + i*(bh+gap);
      g.fillStyle = 'rgba(0,0,0,0.20)'; g.fillRect(10, y+bh-1, w-20, 7);
      g.fillStyle = c; g.fillRect(10, y, w-20, bh);
      g.fillStyle = 'rgba(255,255,255,0.38)'; g.fillRect(10, y, w-20, 7);
      g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(10, y+bh-6, w-20, 3);
    });
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 4; g.strokeRect(4,4,w-8,h-8);
  });
}

function logoPanelTexture(){
  return logoTex(2048, 512, (g,w,h)=>{
    const grad = g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#ffffff'); grad.addColorStop(0.5,'#f8f9f6'); grad.addColorStop(1,'#e9ece7');
    g.fillStyle = grad; g.fillRect(0,0,w,h);
    if(!drawWordmark(g, w/2, h/2 + 4, w*0.86, h*0.74)){
      g.fillStyle = '#c9d0d2'; g.fillRect(w*0.2, h*0.38, w*0.6, h*0.24);
    }
    g.strokeStyle = 'rgba(0,0,0,0.14)'; g.lineWidth = 6; g.strokeRect(3,3,w-6,h-6);
  });
}

function pylonTexture(){
  return logoTex(1024, 1408, (g,w,h)=>{
    const grad = g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#ffffff'); grad.addColorStop(1,'#eceee9');
    g.fillStyle = grad; g.fillRect(0,0,w,h);
    if(!drawStackedLogo(g, w/2, 560, 900)){
      g.fillStyle = '#c9d0d2'; g.fillRect(w*0.25, 180, w*0.5, 760);
    }
    g.strokeStyle = 'rgba(0,0,0,0.16)'; g.lineWidth = 8; g.strokeRect(6,6,w-12,h-12);
    g.fillStyle = '#123c63'; g.fillRect(0, h-150, w, 150);
    g.fillStyle = '#ffffff'; g.font = '900 74px "Microsoft JhengHei", Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('24H 營業中', w/2, h-75);
  });
}

function posterTexture(bg, title, sub, icon, accent = '#ffffff'){
  return canvasTex(256, 340, (g,w,h)=>{
    const gr = g.createLinearGradient(0,0,0,h);
    gr.addColorStop(0, bg); gr.addColorStop(1, '#00000055');
    g.fillStyle = bg; g.fillRect(0,0,w,h);
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0,h-96,w,96);
    g.strokeStyle = accent; g.lineWidth = 6; g.strokeRect(8,8,w-16,h-16);
    const cx = w/2;
    g.lineWidth = 6; g.lineCap = 'round';
    if(icon === 'coffee'){
      g.fillStyle = '#ffffff'; g.fillRect(cx-34, 56, 68, 80);
      g.fillStyle = '#8a5a34'; g.fillRect(cx-34, 88, 68, 24);
      g.strokeStyle = '#ffffff';
      for(const dx of [-16,14]){ g.beginPath(); g.moveTo(cx+dx,46); g.quadraticCurveTo(cx+dx-9,28,cx+dx,16); g.stroke(); }
    } else if(icon === 'oden'){
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, 92, 46, 0, Math.PI); g.fill();
      g.fillRect(cx-56, 88, 112, 10);
      g.fillStyle = '#f2c230'; g.beginPath(); g.arc(cx-18, 84, 14, 0, 7); g.fill();
      g.fillStyle = '#e8b04b'; g.beginPath(); g.arc(cx+18, 86, 13, 0, 7); g.fill();
      g.strokeStyle = '#ffffff';
      for(const dx of [-24,4,28]){ g.beginPath(); g.moveTo(cx+dx,54); g.quadraticCurveTo(cx+dx-8,38,cx+dx,26); g.stroke(); }
    } else if(icon === 'bento'){
      g.fillStyle = '#ffffff'; g.fillRect(cx-54, 58, 108, 68);
      g.fillStyle = '#c0392b'; g.fillRect(cx-54, 58, 108, 14);
      g.fillStyle = '#f4f4f4'; g.fillRect(cx-46, 82, 44, 36);
      g.fillStyle = '#f39c12'; g.beginPath(); g.arc(cx+22, 100, 15, 0, 7); g.fill();
      g.fillStyle = '#27ae60'; g.beginPath(); g.arc(cx+38, 88, 10, 0, 7); g.fill();
    } else if(icon === 'slush'){
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx-34,74); g.lineTo(cx+34,74); g.lineTo(cx+24,136); g.lineTo(cx-24,136); g.closePath(); g.fill();
      g.fillStyle = '#7fd4ff'; g.beginPath(); g.arc(cx,74,34,Math.PI,7); g.fill();
      g.strokeStyle = '#e74c3c'; g.lineWidth = 10; g.beginPath(); g.moveTo(cx+4,76); g.lineTo(cx+28,24); g.stroke();
    } else if(icon === 'hotdog'){
      g.fillStyle = '#e8a04c'; g.beginPath(); g.ellipse(cx,104,56,26,0,0,7); g.fill();
      g.fillStyle = '#b03a2e'; g.beginPath(); g.ellipse(cx,94,48,17,0,0,7); g.fill();
      g.strokeStyle = '#f7e26b'; g.lineWidth = 6; g.beginPath();
      for(let x=-40;x<=40;x+=16){ g.lineTo(cx+x, 86 + ((x/16)%2===0?0:-8)); } g.stroke();
      g.strokeStyle = '#ffffff'; for(const dx of [-20,14]){ g.beginPath(); g.moveTo(cx+dx,54); g.quadraticCurveTo(cx+dx-8,38,cx+dx,28); g.stroke(); }
    } else {
      g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.beginPath(); g.arc(cx, 96, 42, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(cx, 96); g.lineTo(cx, 66); g.stroke();
      g.beginPath(); g.moveTo(cx, 96); g.lineTo(cx+28, 108); g.stroke();
    }
    g.fillStyle = accent; g.textAlign = 'center';
    g.font = '900 48px "Microsoft JhengHei", sans-serif';
    g.fillText(title, cx, 206);
    g.font = '700 30px "Microsoft JhengHei", sans-serif';
    g.fillText(sub, cx, 252);
    g.font = '700 22px Arial'; g.fillText('7-ELEVEN', cx, h - 26);
  });
}

/* 燈箱光暈（additive sprite，隨夜晚亮起） */
let _glowTex = null;
function glowTexture(){
  if(_glowTex) return _glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0.85)');
  gr.addColorStop(0.42, 'rgba(255,248,232,0.34)');
  gr.addColorStop(1, 'rgba(255,248,232,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  _glowTex = new THREE.CanvasTexture(c); _glowTex.colorSpace = THREE.SRGBColorSpace;
  return _glowTex;
}
function addLightboxGlow(parent, x, y, z, w, h, opacity = 0.3){
  const m = new THREE.SpriteMaterial({ map: glowTexture(), color: 0xfff6e4, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
  const s = new THREE.Sprite(m);
  s.position.set(x, y, z); s.scale.set(w, h, 1); s.renderOrder = 3; parent.add(s);
  envHooks.push((e)=>{ m.opacity = opacity * (0.10 + 0.90 * e.lamp); });
  return s;
}

/* 動漫 toon 漸層圖 */
function makeToonGradient(steps){
  const data = new Uint8Array(steps.length * 4);
  steps.forEach((v,i)=>{ data[i*4] = v; data[i*4+1] = v; data[i*4+2] = v; data[i*4+3] = 255; });
  const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter; tex.magFilter = THREE.NearestFilter; tex.needsUpdate = true;
  return tex;
}
