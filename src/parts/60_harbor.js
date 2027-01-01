/* ============================= 地圖二：雨港門市（含鐵道、雨港站與復古電車） ============================= */
const WATER_Y = -1.05;

function waveHeightJS(x, z, t){
  return 0.075*Math.sin(x*0.55 + z*0.25 + t*0.9)
       + 0.045*Math.sin(-x*0.35 + z*0.85 + t*1.25)
       + 0.022*Math.sin(x*1.3 - z*1.1 + t*1.9)
       + 0.009*Math.sin((x+z)*2.3 + t*2.6);
}
function waveGradJS(x, z, t){
  const e = 0.18;
  return {
    gx: (waveHeightJS(x+e,z,t) - waveHeightJS(x-e,z,t)) / (2*e),
    gz: (waveHeightJS(x,z+e,t) - waveHeightJS(x,z-e,t)) / (2*e)
  };
}

const WAVE_GLSL = `
float waveH(vec2 p, float t){
  return 0.075*sin(p.x*0.55 + p.y*0.25 + t*0.9)
       + 0.045*sin(-p.x*0.35 + p.y*0.85 + t*1.25)
       + 0.022*sin(p.x*1.3 - p.y*1.1 + t*1.9)
       + 0.009*sin((p.x+p.y)*2.3 + t*2.6);
}
float detailH(vec2 p, float t){
  return 0.010*sin(p.x*5.3 + p.y*3.1 + t*3.2)
       + 0.007*sin(-p.x*4.1 + p.y*6.7 + t*4.0)
       + 0.004*sin(p.x*9.0 - p.y*8.0 + t*5.0);
}`;

const seaUniforms = {
  uTime: { value: 0 }, uRain: { value: 1 },
  uDeep: { value: new THREE.Color(0x082230) }, uShallow: { value: new THREE.Color(0x123c4c) },
  uZenith: { value: new THREE.Color(0x040c1a) }, uHorizon: { value: new THREE.Color(0x102a44) },
  uFogColor: { value: new THREE.Color(0x0b1a2c) }, uFogDensity: { value: 0.0105 },
  uSpec: { value: 1.2 }, uLightScale: { value: 1.0 },
  uLightPos: { value: [] }, uLightCol: { value: [] },
};
{
  const lp = [[0,3.4,-8.3],[9.2,5.2,2.4],[-9.5,5.2,2.4],[26.2,5.2,2.4],[-22,5.2,2.4],[-23.2,3.0,-7.4],[34,6.8,30],[22.3,3.1,15.6]];
  const lc = [[1.5,1.32,1.05],[1.0,0.70,0.42],[1.0,0.70,0.42],[0.8,0.56,0.34],[0.8,0.56,0.34],[0.65,0.46,0.26],[1.0,0.94,0.66],[0.7,0.5,0.3]];
  seaUniforms.uLightPos.value = lp.map(p => new THREE.Vector3(...p));
  seaUniforms.uLightCol.value = lc.map(c => new THREE.Color(c[0], c[1], c[2]));
}

function createHarborMap(){
  const map = { name: 'harbor', label: '雨港門市', group: new THREE.Group(), colliders: [], dynamics: [] };
  const G = map.group; scene.add(G);
  const col = (x1,z1,x2,z2)=>{ const c = { x1, z1, x2, z2 }; map.colliders.push(c); return c; };

  /* ---- 地面反射鏡面（陸地區域） ---- */
  const reflector = new Reflector(new THREE.PlaneGeometry(128, 34.8), {
    clipBias: 0.003, textureWidth: 1024, textureHeight: 1024, color: 0x4a5764
  });
  reflector.rotation.x = -Math.PI/2; reflector.position.set(14, 0, -8.6);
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
  {
    const m = new THREE.MeshStandardMaterial({ color: 0x1d242c, roughness: 0.5, metalness: 0.06, transparent: true, opacity: 0.86 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(128, 34.8), m);
    mesh.rotation.x = -Math.PI/2; mesh.position.set(14, 0.012, -8.6); G.add(mesh);
    wetOverlays.push({ mat: m, base: 0.86, dry: 1.0 });
  }
  overlay(60, 3.0, 0, -7.5, 0.026, 2048, 128, (g,w,h)=>{
    g.fillStyle = '#4c565f'; g.fillRect(0,0,w,h);
    speckle(g,w,h,1700,['#3c454e','#5a646d','#2f383f'],0.18,3);
    g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 3;
    for(let x=0;x<w;x+=64){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); }
    g.beginPath(); g.moveTo(0,h*0.55); g.lineTo(w,h*0.55); g.stroke();
    g.fillStyle = 'rgba(232,184,32,0.85)'; g.fillRect(0,h-16,w,10);
    cutPuddles(g, w, h, 10, 0.55);
  }, 0.9, 1.0);
  overlay(60, 9.6, 0, -1.2, 0.022, 2048, 384, (g,w,h)=>{
    g.fillStyle = '#1b2129'; g.fillRect(0,0,w,h);
    speckle(g,w,h,6000,['#252d35','#12171d','#2d353e'],0.22,3);
    g.fillStyle = 'rgba(242,194,48,0.85)';
    g.fillRect(0, h/2-8, w, 4); g.fillRect(0, h/2+4, w, 4);
    g.fillStyle = 'rgba(235,238,238,0.72)'; g.fillRect(0, 14, w, 6); g.fillRect(0, h-20, w, 6);
    const zx = 955, zw = 138;
    g.fillStyle = 'rgba(235,238,238,0.82)';
    for(let y=24;y<h-34;y+=52) g.fillRect(zx, y, zw, 30);
    g.fillStyle = '#1b2129';
    for(let i=0;i<800;i++){ g.globalAlpha = rand()*0.45; g.fillRect(zx+rand()*zw, 24+rand()*(h-60), 2+rand()*5, 2+rand()*4); }
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(235,238,238,0.78)'; g.fillRect(120, h/2+18, 8, h/2-36); g.fillRect(w-128, 18, 8, h/2-30);
    // 路面文字：只保留「慢」；各車道在「慢」的前方（行進方向）畫一條車道停止線（兩邊對稱位置）
    g.fillStyle = 'rgba(235,238,238,0.72)'; g.font = '900 72px "Microsoft JhengHei", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.save(); g.translate(1420, h*0.27); g.rotate(-Math.PI/2); g.scale(1.35, 1); g.fillText('慢', 0, 0); g.restore();
    g.save(); g.translate(520, h*0.73); g.rotate(Math.PI/2); g.scale(1.35, 1); g.fillText('慢', 0, 0); g.restore();
    // 停止線：緊接在各車道「慢」字的前方（行進方向），兩邊與「慢」字保持相同間距
    // 上側車道往 -X：慢在 x=1420 → 停止線在 x=1290（往前 130px）；下側往 +X：慢在 x=520 → 停止線在 x=650（往前 130px）
    g.fillStyle = 'rgba(238,240,240,0.86)';
    g.fillRect(1290, 26, 26, h/2 - 44);           // 上側車道停止線
    g.fillRect(650, h/2 + 18, 26, h/2 - 44);      // 下側車道停止線
    cutPuddles(g, w, h, 26, 0.8);
  }, 0.84, 0.99);
  overlay(60, 5.2, 0, 6.2, 0.022, 2048, 192, (g,w,h)=>{
    g.fillStyle = '#565e63'; g.fillRect(0,0,w,h);
    speckle(g,w,h,3000,['#4a5257','#646c71','#3e464b'],0.18,3);
    g.strokeStyle = 'rgba(0,0,0,0.30)'; g.lineWidth = 4;
    for(let x=0;x<w;x+=128){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); }
    g.fillStyle = 'rgba(242,194,48,0.88)'; g.fillRect(0, h-46, w, 14);
    g.fillStyle = 'rgba(0,0,0,0.5)';
    for(let x=0;x<w;x+=42) g.fillRect(x, h-46, 18, 14);
    // 近軌道一側加細白邊線，維持碼頭標線層次（不放置容易被柱體遮擋的大字）
    g.fillStyle = 'rgba(235,238,238,0.5)'; g.fillRect(0, h-70, w, 4);
    cutPuddles(g, w, h, 16, 0.72);
  }, 0.86, 1.0);

  /* ---- 左右兩端陸地延伸（相同質感的人行道／道路／碼頭帶鋪面） ---- */
  // 西端 x -50..-30
  overlay(20, 3.0, -40, -7.5, 0.026, 512, 128, (g,w,h)=>{
    g.fillStyle = '#4c565f'; g.fillRect(0,0,w,h);
    speckle(g,w,h,600,['#3c454e','#5a646d','#2f383f'],0.18,3);
    g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 3;
    for(let x=0;x<w;x+=64){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); }
    g.beginPath(); g.moveTo(0,h*0.55); g.lineTo(w,h*0.55); g.stroke();
    g.fillStyle = 'rgba(232,184,32,0.85)'; g.fillRect(0,h-16,w,10);
    cutPuddles(g, w, h, 4, 0.55);
  }, 0.9, 1.0);
  overlay(20, 9.6, -40, -1.2, 0.022, 512, 384, (g,w,h)=>{
    g.fillStyle = '#1b2129'; g.fillRect(0,0,w,h);
    speckle(g,w,h,1500,['#252d35','#12171d','#2d353e'],0.22,3);
    g.fillStyle = 'rgba(242,194,48,0.85)'; g.fillRect(0, h/2-8, w, 4); g.fillRect(0, h/2+4, w, 4);
    g.fillStyle = 'rgba(235,238,238,0.72)'; g.fillRect(0, 14, w, 6); g.fillRect(0, h-20, w, 6);
    cutPuddles(g, w, h, 9, 0.78);
  }, 0.84, 0.99);
  overlay(20, 5.2, -40, 6.2, 0.022, 512, 192, (g,w,h)=>{
    g.fillStyle = '#565e63'; g.fillRect(0,0,w,h);
    speckle(g,w,h,800,['#4a5257','#646c71','#3e464b'],0.18,3);
    g.strokeStyle = 'rgba(0,0,0,0.30)'; g.lineWidth = 4;
    for(let x=0;x<w;x+=128){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); }
    g.fillStyle = 'rgba(242,194,48,0.88)'; g.fillRect(0, h-46, w, 14);
    g.fillStyle = 'rgba(0,0,0,0.5)'; for(let x=0;x<w;x+=42) g.fillRect(x, h-46, 18, 14);
    g.fillStyle = 'rgba(235,238,238,0.5)'; g.fillRect(0, h-70, w, 4);
    cutPuddles(g, w, h, 5, 0.72);
  }, 0.86, 1.0);
  // 東端 x 30..78（含一處斑馬線）
  overlay(48, 3.0, 54, -7.5, 0.026, 1024, 128, (g,w,h)=>{
    g.fillStyle = '#4c565f'; g.fillRect(0,0,w,h);
    speckle(g,w,h,1350,['#3c454e','#5a646d','#2f383f'],0.18,3);
    g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 3;
    for(let x=0;x<w;x+=64){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); }
    g.beginPath(); g.moveTo(0,h*0.55); g.lineTo(w,h*0.55); g.stroke();
    g.fillStyle = 'rgba(232,184,32,0.85)'; g.fillRect(0,h-16,w,10);
    cutPuddles(g, w, h, 8, 0.55);
  }, 0.9, 1.0);
  overlay(48, 9.6, 54, -1.2, 0.022, 1024, 384, (g,w,h)=>{
    g.fillStyle = '#1b2129'; g.fillRect(0,0,w,h);
    speckle(g,w,h,3000,['#252d35','#12171d','#2d353e'],0.22,3);
    g.fillStyle = 'rgba(242,194,48,0.85)'; g.fillRect(0, h/2-8, w, 4); g.fillRect(0, h/2+4, w, 4);
    g.fillStyle = 'rgba(235,238,238,0.72)'; g.fillRect(0, 14, w, 6); g.fillRect(0, h-20, w, 6);
    // 東端斑馬線（x≈52）
    g.fillStyle = 'rgba(235,238,238,0.82)';
    for(let y=24;y<h-34;y+=52) g.fillRect(440, y, 100, 30);
    g.fillStyle = '#1b2129';
    for(let i=0;i<500;i++){ g.globalAlpha = rand()*0.45; g.fillRect(440+rand()*100, 24+rand()*(h-60), 2+rand()*5, 2+rand()*4); }
    g.globalAlpha = 1;
    cutPuddles(g, w, h, 20, 0.8);
  }, 0.84, 0.99);
  overlay(48, 5.2, 54, 6.2, 0.022, 1024, 192, (g,w,h)=>{
    g.fillStyle = '#565e63'; g.fillRect(0,0,w,h);
    speckle(g,w,h,1900,['#4a5257','#646c71','#3e464b'],0.18,3);
    g.strokeStyle = 'rgba(0,0,0,0.30)'; g.lineWidth = 4;
    for(let x=0;x<w;x+=128){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,h); g.stroke(); }
    g.fillStyle = 'rgba(242,194,48,0.88)'; g.fillRect(0, h-46, w, 14);
    g.fillStyle = 'rgba(0,0,0,0.5)'; for(let x=0;x<w;x+=42) g.fillRect(x, h-46, 18, 14);
    g.fillStyle = 'rgba(235,238,238,0.5)'; g.fillRect(0, h-70, w, 4);
    cutPuddles(g, w, h, 12, 0.72);
  }, 0.86, 1.0);

  /* ---- 微縮底座：陸地底板、海面托盤、外框護邊（南側海面只留到 z=42，收在防波堤與小碼頭後方） ---- */
  const SEA_S = 42;                       // 南側底座內緣（原本 102，縮小海面）
  const SEA_D = SEA_S - 8.8;              // 海面縱深（z 8.8..42）
  box(G, 128, 1.7, 34.8, mat(0x14202b, 0.9), 14, -0.87, -8.6).castShadow = false;
  box(G, 128, 0.5, SEA_D, mat(0x0c1822, 0.9), 14, -1.86, 8.8 + SEA_D / 2).castShadow = false;
  {
    const rimMat = mat(0x1b2733, 0.85, 0.1), rimTop = mat(0x3a4c5c, 0.7, 0.1);
    for(const [w, d, x, z] of [[130.6, 1.0, 14, -26.5], [130.6, 1.0, 14, SEA_S + 0.5]]){
      box(G, w, 2.5, d, rimMat, x, -0.85, z).castShadow = false;
      box(G, w + 0.2, 0.18, d + 0.25, rimTop, x, 0.48, z).castShadow = false;
    }
    const sideLen = SEA_S + 0.5 - (-27);
    for(const [w, d, x, z] of [[1.0, sideLen, -50.5, (SEA_S + 0.5 - 27) / 2], [1.0, sideLen, 78.5, (SEA_S + 0.5 - 27) / 2]]){
      box(G, w, 2.5, d, rimMat, x, -0.85, z).castShadow = false;
      box(G, w + 0.25, 0.18, d, rimTop, x, 0.48, z).castShadow = false;
    }
  }

  /* ---- 碼頭石牆與消波塊 ---- */
  const quayTex = canvasTex(512, 256, (g,w,h)=>{
    g.fillStyle = '#5a6166'; g.fillRect(0,0,w,h);
    speckle(g,w,h,1400,['#4a5156','#6b7378','#3c4347'],0.25,4);
    g.strokeStyle = 'rgba(20,24,26,0.55)'; g.lineWidth = 4;
    for(let y=0;y<h;y+=42){ g.beginPath(); g.moveTo(0,y); g.lineTo(w,y); g.stroke(); }
    for(let x=0;x<w;x+=64){ const off = (Math.floor(x/64)%2)*21; for(let y=0;y<h;y+=42){ g.beginPath(); g.moveTo(x+off,y); g.lineTo(x+off,y+42); g.stroke(); } }
    const gr = g.createLinearGradient(0, h*0.55, 0, h);
    gr.addColorStop(0,'rgba(30,60,50,0)'); gr.addColorStop(1,'rgba(24,52,42,0.85)');
    g.fillStyle = gr; g.fillRect(0,h*0.55,w,h*0.45);
  }, true);
  quayTex.repeat.set(30, 1);
  const quayWall = box(G, 130, 2.6, 0.7, new THREE.MeshStandardMaterial({ map: quayTex, roughness: 0.9 }), 14, -1.25, 9.1);
  quayWall.castShadow = false;
  box(G, 130, 0.16, 0.42, mat(0x8a908e, 0.8), 14, 0.08, 8.72).castShadow = false;
  // 車站一側的碼頭岸邊保持乾淨（已移除岸邊石頭）

  /* ---- 7-ELEVEN 門市 ---- */
  const store = buildStore(0, -9, map);
  map.door = store.door;

  /* ---- 海面 shader ---- */
  const seaGeo = new THREE.PlaneGeometry(128, 34.4, 150, 44);
  const seaMat = new THREE.ShaderMaterial({
    uniforms: seaUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      ${WAVE_GLSL}
      void main(){
        vec4 wp = modelMatrix * vec4(position, 1.0);
        wp.y += waveH(wp.xz, uTime);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform float uTime, uRain, uSpec, uLightScale, uFogDensity;
      uniform vec3 uDeep, uShallow, uZenith, uHorizon, uFogColor;
      uniform vec3 uLightPos[8];
      uniform vec3 uLightCol[8];
      varying vec3 vWorldPos;
      ${WAVE_GLSL}
      void main(){
        vec2 p = vWorldPos.xz;
        float eps = 0.14;
        float hC = waveH(p, uTime) + detailH(p, uTime);
        float hX = waveH(p + vec2(eps, 0.0), uTime) + detailH(p + vec2(eps, 0.0), uTime);
        float hZ = waveH(p + vec2(0.0, eps), uTime) + detailH(p + vec2(0.0, eps), uTime);
        vec3 N = normalize(vec3(-(hX - hC) / eps, 1.0, -(hZ - hC) / eps));
        vec2 cp = p * 2.6;
        vec2 cell = floor(cp);
        float rnd = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
        float ph = fract(uTime * 1.4 + rnd);
        vec2 cpos = cell + 0.5 + (vec2(fract(rnd * 13.7), fract(rnd * 7.3)) - 0.5) * 0.7;
        float d = length(cp - cpos);
        float rr = d - ph * 0.42;
        float ring = sin(rr * 48.0) * smoothstep(0.085, 0.0, abs(rr)) * (1.0 - ph);
        vec2 rdir = normalize(cp - cpos + 1e-4);
        N = normalize(N + vec3(rdir.x, 0.0, rdir.y) * ring * 0.22 * uRain);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        fres = mix(0.07, 0.95, fres);
        vec3 R = reflect(-V, N);
        vec3 sky = mix(uHorizon, uZenith, smoothstep(0.0, 0.55, R.y));
        vec3 col = mix(uDeep, uShallow, clamp((1.0 - N.y) * 6.0, 0.0, 1.0));
        col = mix(col, sky, fres);
        for(int i = 0; i < 8; i++){
          vec3 toL = uLightPos[i] - vWorldPos;
          float dist = length(toL);
          vec3 L = toL / dist;
          float att = uLightScale / (1.0 + dist * dist * 0.022);
          float spec = pow(max(dot(R, L), 0.0), 70.0);
          float glow = pow(max(dot(R, L), 0.0), 7.0);
          col += uLightCol[i] * att * (spec * 1.7 + glow * 0.10) * uSpec;
        }
        float n1 = sin(p.x * 2.7 + uTime * 1.3) * sin(p.y * 3.1 - uTime * 1.1);
        float n2 = sin(p.x * 7.3 - uTime * 2.2 + p.y * 5.1);
        float shore = smoothstep(10.2, 9.15, vWorldPos.z) * (0.55 + 0.45 * n2);
        float crest = smoothstep(0.105, 0.145, hC) * (0.5 + 0.5 * n1);
        col = mix(col, vec3(0.78, 0.84, 0.88), clamp(shore * 0.5 + crest * 0.16, 0.0, 1.0));
        float fd = length(vWorldPos - cameraPosition);
        col = mix(col, uFogColor, 1.0 - exp(-fd * uFogDensity));
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.rotation.x = -Math.PI/2; sea.position.set(14, WATER_Y, 25.2);
  sea.frustumCulled = false;
  G.add(sea);

  /* ---- 鐵道、雨港站月台、復古電車 ---- */
  map.railway = buildRailway(G, map);

  /* ---- 漁船（重新建構，船艙貼合甲板無縫隙） ---- */
  function makeHullGeometry(L, B, D){
    const segT = 20, segC = 9, pos = [], idx = [];
    const bowSharp = 0.66;
    for(let i=0;i<=segT;i++){
      const t = i/segT;
      let w = (B/2) * (0.86 + 0.14*Math.sin(Math.PI*t));
      if(t > bowSharp) w *= Math.pow(Math.cos((t-bowSharp)/(1-bowSharp)*Math.PI/2), 0.72);
      w = Math.max(w, 0.015);
      const z = (t - 0.5) * L;
      const sheer = t > 0.5 ? 0.22 * Math.pow((t-0.5)/0.5, 2) : 0.05 * Math.pow((0.5-t)/0.5, 2);
      for(let j=0;j<=segC;j++){
        const th = j/segC * Math.PI;
        pos.push(-w * Math.cos(th), -D * Math.pow(Math.sin(th), 0.8) + sheer, z);
      }
    }
    for(let i=0;i<segT;i++) for(let j=0;j<segC;j++){
      const a = i*(segC+1)+j, b = a+1, c = a+segC+1, d = c+1;
      idx.push(a, c, b, b, c, d);
    }
    const centerIdx = pos.length/3;
    pos.push(0, -D*0.45, -L/2);
    for(let j=0;j<segC;j++) idx.push(centerIdx, j, j+1);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    return geo;
  }
  function makeDeckGeometry(L, B){
    const bowSharp = 0.66, N = 22;
    const halfW = t => {
      let w = (B/2) * (0.86 + 0.14*Math.sin(Math.PI*t));
      if(t > bowSharp) w *= Math.pow(Math.cos((t-bowSharp)/(1-bowSharp)*Math.PI/2), 0.72);
      return Math.max(w, 0.02);
    };
    const shape = new THREE.Shape();
    for(let i=0;i<=N;i++){ const t = i/N, z = (t-0.5)*L, x = halfW(t) - 0.03; if(i===0) shape.moveTo(x, -z); else shape.lineTo(x, -z); }
    for(let i=N;i>=0;i--){ const t = i/N, z = (t-0.5)*L, x = -(halfW(t) - 0.03); shape.lineTo(x, -z); }
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape); geo.rotateX(-Math.PI/2);
    return geo;
  }

  function makeFishingBoat(opt){
    const root = new THREE.Group();
    const bob = new THREE.Group(); root.add(bob);
    const L = 7.6, B = 2.5, D = 1.15;
    const DECK_Y = -0.10;
    const hullMat = new THREE.MeshStandardMaterial({ color: opt.hull, roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide, emissive: opt.hull, emissiveIntensity: 0.14 });
    const hull = new THREE.Mesh(makeHullGeometry(L, B, D), hullMat);
    hull.castShadow = true; hull.receiveShadow = true; bob.add(hull);
    // 船舷緣（護木）
    const rimPts = [];
    const N = 24;
    for(const dir of [1, -1]){
      const seq = dir === 1 ? [...Array(N+1).keys()] : [...Array(N+1).keys()].reverse();
      for(const i of seq){
        const t = i/N;
        let w = (B/2) * (0.86 + 0.14*Math.sin(Math.PI*t));
        if(t > 0.66) w *= Math.pow(Math.cos((t-0.66)/0.34*Math.PI/2), 0.72);
        w = Math.max(w, 0.015) + 0.03;
        const z = (t-0.5)*L;
        const sheer = t > 0.5 ? 0.22 * Math.pow((t-0.5)/0.5, 2) : 0.05 * Math.pow((0.5-t)/0.5, 2);
        rimPts.push(new THREE.Vector3(dir * w, sheer + 0.02, z));
      }
    }
    const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), 90, 0.055, 7, true), mat(opt.trim || 0xe9e2d0, 0.6));
    rim.castShadow = true; bob.add(rim);
    // 甲板
    const deck = new THREE.Mesh(makeDeckGeometry(L, B), new THREE.MeshToonMaterial({ color: opt.deck || 0x9a8566, gradientMap: TOON_RAMP }));
    deck.position.y = DECK_Y; deck.receiveShadow = true; bob.add(deck);
    // 船舷白條
    for(const s of [-1, 1]){
      const stripe = box(bob, 0.02, 0.09, 3.4, mat(opt.stripe || 0xffffff, 0.6), s*(B/2*0.98), 0.04, 0.1);
      stripe.castShadow = false;
    }
    // 駕駛艙（直接坐在甲板上，無縫隙）
    const cabMat = new THREE.MeshToonMaterial({ color: opt.cabin || 0xf0eee6, gradientMap: TOON_RAMP });
    const cabDark = mat(opt.accent || 0x1f5f8a, 0.55);
    const cabBase = mat(0x2f3a44, 0.6);
    const cab = new THREE.Group(); cab.position.set(0, DECK_Y, -1.75); bob.add(cab);
    // 底座台階（貼合甲板）
    ink(box(cab, 1.66, 0.14, 1.62, cabBase, 0, 0.07, 0));
    // 艙體（從底座開始）
    ink(rbox(cab, 1.55, 1.12, 1.5, 0.06, cabMat, 0, 0.7, 0));
    // 腰線飾條
    box(cab, 1.58, 0.08, 1.53, cabDark, 0, 0.2, 0);
    // 窗帶（四面包覆）
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.34, 1.53), cabDark);
    band.position.set(0, 0.98, 0); cab.add(band);
    const glassMatBoat = new THREE.MeshStandardMaterial({ color: 0x122636, roughness: 0.12, metalness: 0.4, emissive: 0x35566a, emissiveIntensity: 0.55 });
    planeMesh(cab, 1.12, 0.26, glassMatBoat, 0, 0.98, 0.772);
    planeMesh(cab, 1.12, 0.26, glassMatBoat, 0, 0.98, -0.772, Math.PI);
    planeMesh(cab, 0.94, 0.26, glassMatBoat, 0.793, 0.98, 0, Math.PI/2);
    planeMesh(cab, 0.94, 0.26, glassMatBoat, -0.793, 0.98, 0, -Math.PI/2);
    // 窗框分隔
    for(const wx of [-0.28, 0.28]){
      box(cab, 0.03, 0.27, 0.016, cabDark, wx, 0.98, 0.778).castShadow = false;
      box(cab, 0.03, 0.27, 0.016, cabDark, wx, 0.98, -0.778).castShadow = false;
    }
    // 屋頂（緊貼艙頂）
    ink(rbox(cab, 1.72, 0.09, 1.66, 0.03, cabDark, 0, 1.305, 0));
    // 屋頂欄杆（貼著屋頂）
    for(const s of [-1, 1]){
      tubeBetween(cab, new THREE.Vector3(s*0.62, 1.35, -0.78), new THREE.Vector3(s*0.62, 1.35, 0.78), 0.018, mat(0xb8c2ca, 0.35, 0.7));
      for(const rz of [-0.72, 0, 0.72]) tubeBetween(cab, new THREE.Vector3(s*0.62, 1.35, rz), new THREE.Vector3(s*0.62, 1.31, rz), 0.014, mat(0xb8c2ca, 0.35, 0.7));
    }
    // 側門
    box(cab, 0.02, 0.52, 0.4, cabDark, 0.785, 0.55, 0.28).castShadow = false;
    cyl(cab, 0.018, 0.018, 0.12, mat(0xcfd6da, 0.4, 0.7), 0.80, 0.6, 0.14, 6).rotation.z = Math.PI/2;
    // 排煙管（從屋頂長出）
    cyl(cab, 0.055, 0.07, 1.1, mat(0x3a4046, 0.6, 0.5), 0.52, 1.85, -0.5, 10);
    cyl(cab, 0.085, 0.085, 0.1, mat(0x2a3036, 0.6, 0.5), 0.52, 2.42, -0.5, 10);
    // 桅杆（從屋頂長出）+ 橫桿 + 斜撐
    const mastMat = mat(0xd8d2c4, 0.5, 0.3);
    cyl(cab, 0.05, 0.065, 3.0, mastMat, 0, 2.8, -0.55, 10);
    box(cab, 0.95, 0.055, 0.055, mastMat, 0, 3.75, -0.55);
    tubeBetween(cab, new THREE.Vector3(0, 3.05, -0.55), new THREE.Vector3(0, 1.4, -2.1), 0.035, mastMat);
    tubeBetween(cab, new THREE.Vector3(0.25, 1.32, -0.5), new THREE.Vector3(0.12, 2.2, -0.54), 0.02, mastMat);
    // 航行燈（以支架固定在屋頂/桅杆上）
    const lampOn = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0c0).multiplyScalar(1.4) });
    const mLight = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), lampOn); mLight.position.set(0, 4.35, -0.55); cab.add(mLight);
    cyl(cab, 0.02, 0.02, 0.16, mastMat, 0, 4.26, -0.55, 6);
    for(const [sx, matL, yy] of [[-1, new THREE.MeshBasicMaterial({ color: 0xff4030 }), 3.72], [1, new THREE.MeshBasicMaterial({ color: 0x30ff80 }), 3.72]]){
      const lt = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), matL);
      lt.position.set(sx*0.52, yy, -0.55); cab.add(lt);
      cyl(cab, 0.018, 0.018, 0.1, mastMat, sx*0.47, yy, -0.55, 6).rotation.z = Math.PI/2;
    }
    // 雷達
    box(cab, 0.56, 0.06, 0.08, mat(0xe9edf0, 0.5), 0, 2.06, -0.55);
    cyl(cab, 0.04, 0.05, 0.28, mastMat, 0, 1.9, -0.55, 8);
    // 汽笛
    cyl(cab, 0.035, 0.05, 0.24, mat(0xd9b24a, 0.4, 0.6), -0.42, 1.48, -0.42, 8);
    // 小旗（旗桿固定在船尾甲板，旗面貼旗桿頂）
    {
      const pole = cyl(bob, 0.022, 0.026, 1.5, mastMat, 0, DECK_Y + 0.75, -3.45, 6);
      void pole;
      const flagGeo = new THREE.BufferGeometry();
      flagGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, -0.24, 0, 0.42, -0.12, 0], 3));
      flagGeo.setIndex([0, 1, 2]); flagGeo.computeVertexNormals();
      const flag = new THREE.Mesh(flagGeo, new THREE.MeshToonMaterial({ color: opt.flagColor || 0xd83a2e, side: THREE.DoubleSide, gradientMap: TOON_RAMP }));
      flag.position.set(0.02, DECK_Y + 1.46, -3.45); bob.add(flag);
      bob.userData.flag = flag;
    }
    // 救生圈
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 8, 20), mat(0xf26d21, 0.6));
    ring.position.set(0.8, 0.62, -1.55); ring.rotation.y = Math.PI/2; bob.add(ring);
    // 輪胎碰墊（以繩索掛在船舷，接觸船體）
    const tireMat = mat(0x181c20, 0.85);
    for(const [sx, tz] of [[1, 1.7], [1, 0.3], [1, -1.1], [-1, 1.7], [-1, 0.3], [-1, -1.1]]){
      const hw = (B/2) * (0.86 + 0.14*Math.sin(Math.PI*(tz/L + 0.5))) * 0.98;
      const fender = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.07, 8, 16), tireMat);
      fender.position.set(sx * (hw + 0.02), -0.26, tz);
      fender.rotation.y = Math.PI/2; fender.castShadow = true; bob.add(fender);
      tubeBetween(bob, new THREE.Vector3(sx*(hw - 0.03), 0.06, tz), new THREE.Vector3(sx*(hw + 0.02), -0.14, tz), 0.014, mat(0x8a7a5a, 0.9));
    }
    // 甲板艙蓋 / 漁具 / 漁貨
    ink(rbox(bob, 0.72, 0.16, 0.72, 0.04, mat(0x7d6a52, 0.85), 0, DECK_Y + 0.08, 0.55));
    ink(rbox(bob, 0.62, 0.26, 0.44, 0.03, mat(0x1f6fb2, 0.55), 0.15, DECK_Y + 0.13, 1.85));
    rbox(bob, 0.6, 0.24, 0.42, 0.03, mat(0x2d8a5a, 0.55), -0.22, DECK_Y + 0.12, 2.05, 0.15);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 18), mat(0xc9b98a, 0.9));
    coil.rotation.x = Math.PI/2; coil.position.set(0.48, DECK_Y + 0.05, 0.95); bob.add(coil);
    for(let i=0;i<4;i++){
      const net = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18 + rand()*0.08, 1), mat(0x6a5a3a, 0.95));
      net.position.set(-0.32 + rand()*0.5, DECK_Y + 0.16, -0.2 - rand()*0.4); net.scale.y = 0.6; bob.add(net);
    }
    // 船名
    const nameTex = canvasTex(256, 96, (c,w,h)=>{
      c.clearRect(0,0,w,h); c.fillStyle = '#ffffff'; c.font = '900 62px "Microsoft JhengHei", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(opt.name, w/2, h/2);
      c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 3; c.strokeText(opt.name, w/2, h/2);
    });
    const nameMat = new THREE.MeshBasicMaterial({ map: nameTex, transparent: true });
    const nL = planeMesh(bob, 1.0, 0.34, nameMat, -B/2*1.012, 0.07, 0.55, -Math.PI/2); nL.rotation.z = 0.06;
    const nR = planeMesh(bob, 1.0, 0.34, nameMat, B/2*1.008, 0.07, 0.55, Math.PI/2); nR.rotation.z = -0.06;
    const nS = planeMesh(bob, 0.95, 0.34, nameMat, 0, 0.06, -L/2 - 0.012, Math.PI); nS.rotation.z = Math.PI;
    const lan = new THREE.PointLight(0xffb968, 3, 6, 2); lan.position.set(0, 2.3, -1.3); bob.add(lan);
    registerLampLight(lan, 3);
    return { root, bob, L, B, flag: bob.userData.flag };
  }

  /* ---- 漁船 V2：高乾舷、船身配件、空心駕駛室（透明玻璃＋內裝舵輪儀表） ---- */
  function makeFishingBoatV2(opt){
    const root = new THREE.Group();
    const bob = new THREE.Group(); root.add(bob);
    const L = 7.6, B = 2.5, D = 1.15, DECK_Y = -0.10;
    const halfW = t => {
      let w = (B/2) * (0.86 + 0.14*Math.sin(Math.PI*t));
      if(t > 0.66) w *= Math.pow(Math.cos((t-0.66)/0.34*Math.PI/2), 0.72);
      return Math.max(w, 0.015);
    };
    const hullMat = new THREE.MeshStandardMaterial({ color: opt.hull, roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide, emissive: opt.hull, emissiveIntensity: 0.14 });
    const hull = new THREE.Mesh(makeHullGeometry(L, B, D), hullMat);
    hull.castShadow = true; hull.receiveShadow = true; bob.add(hull);
    // 船尾封板：完整封閉到船舷上緣（補齊原本扇形封板上方的 V 形缺口）
    {
      const w0 = halfW(0), zS = -L / 2, segC = 18;
      const mkShape = (j0, j1) => {
        const shape = new THREE.Shape();
        let first = true;
        for(let j=j0;j<=j1;j++){
          const th = j/segC * Math.PI;
          const x = -w0 * Math.cos(th), y = -D * Math.pow(Math.sin(th), 0.8) + 0.05;
          if(first){ shape.moveTo(x, y); first = false; } else shape.lineTo(x, y);
        }
        shape.closePath();
        return shape;
      };
      // 整面船尾板（與船殼同色）
      const stern = new THREE.Mesh(new THREE.ShapeGeometry(mkShape(0, segC)), hullMat);
      stern.rotation.y = Math.PI; stern.position.z = zS - 0.004;
      stern.castShadow = true; stern.receiveShadow = true; bob.add(stern);
      // 船尾下半部白色漆帶（與兩舷白色船底帶銜接）
      const yTopFrac = Math.min(0.40 / D, 0.95);
      const th0 = Math.asin(Math.pow(yTopFrac, 1.25));
      const j0 = Math.round(th0 / Math.PI * segC), j1 = segC - j0;
      const sternWhite = new THREE.Mesh(new THREE.ShapeGeometry(mkShape(j0, j1)),
        new THREE.MeshToonMaterial({ color: opt.stripe || 0xf5f3ea, gradientMap: TOON_RAMP, side: THREE.DoubleSide }));
      sternWhite.rotation.y = Math.PI; sternWhite.position.z = zS - 0.007;
      bob.add(sternWhite);
    }
    // 船舷護木
    const rimPts = [];
    const N = 24;
    for(const dir of [1, -1]){
      const seq = dir === 1 ? [...Array(N+1).keys()] : [...Array(N+1).keys()].reverse();
      for(const i of seq){
        const t = i/N;
        const w = halfW(t) + 0.03;
        const z = (t-0.5)*L;
        const sheer = t > 0.5 ? 0.22 * Math.pow((t-0.5)/0.5, 2) : 0.05 * Math.pow((0.5-t)/0.5, 2);
        rimPts.push(new THREE.Vector3(dir * w, sheer + 0.02, z));
      }
    }
    const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), 90, 0.055, 7, true), mat(opt.trim || 0xe9e2d0, 0.6));
    rim.castShadow = true; bob.add(rim);
    // 甲板
    const deck = new THREE.Mesh(makeDeckGeometry(L, B), new THREE.MeshToonMaterial({ color: opt.deck || 0x9a8566, gradientMap: TOON_RAMP }));
    deck.position.y = DECK_Y; deck.receiveShadow = true; bob.add(deck);
    // 船底白色漆帶：沿船殼曲面由水線上方一路包覆到船底（有厚度的帶狀面，不再是一條細線）
    {
      const yTop = 0.40 / D; // 白帶上緣高度比例（相對船深）
      const theta0 = Math.asin(Math.pow(clamp(yTop, 0.02, 0.95), 1.25));
      const segT = 28, segC = 12;
      const pos = [], idx = [];
      const cy = -D * 0.35;
      for(let i=0;i<=segT;i++){
        const t = i/segT;
        const z = (t - 0.5)*L, w = halfW(t);
        const sheer = t > 0.5 ? 0.22*Math.pow((t-0.5)/0.5, 2) : 0.05*Math.pow((0.5-t)/0.5, 2);
        for(let j=0;j<=segC;j++){
          const th = theta0 + (Math.PI - 2*theta0) * (j/segC);
          const x = -w * Math.cos(th), y = -D * Math.pow(Math.sin(th), 0.8) + sheer;
          const dx = x, dy = y - cy, len = Math.hypot(dx, dy) || 1;
          const off = 0.014;
          pos.push(x + dx/len*off, y + dy/len*off, z);
        }
      }
      for(let i=0;i<segT;i++) for(let j=0;j<segC;j++){
        const a = i*(segC+1)+j, b = a+1, c = a+segC+1, d = c+1;
        idx.push(a, c, b, b, c, d);
      }
      const bandGeo = new THREE.BufferGeometry();
      bandGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      bandGeo.setIndex(idx); bandGeo.computeVertexNormals();
      const bandMat = new THREE.MeshToonMaterial({ color: opt.stripe || 0xf5f3ea, gradientMap: TOON_RAMP, side: THREE.DoubleSide });
      const band = new THREE.Mesh(bandGeo, bandMat);
      band.receiveShadow = true; bob.add(band);
    }
    // 護舷木條（沿船舷曲線）
    for(const s of [-1, 1]){
      const strakePts = [];
      for(let i=0;i<=14;i++){ const t = 0.06 + i/14*0.80; strakePts.push(new THREE.Vector3(s*(halfW(t)+0.02), 0.155, (t-0.5)*L)); }
      const strake = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strakePts), 34, 0.036, 6, false), mat(0x6b5138, 0.85));
      strake.castShadow = true; bob.add(strake);
    }
    // 舷窗（左右各 2 個，金屬框＋深色玻璃）
    const portHole = (s, t) => {
      const z = (t-0.5)*L, x = s*(halfW(t) + 0.012);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 6, 16), mat(0xc9d2d8, 0.35, 0.7));
      ring.position.set(x, -0.02, z); ring.rotation.y = Math.PI/2; bob.add(ring);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.02, 14), new THREE.MeshStandardMaterial({ color: 0x12222e, roughness: 0.1, metalness: 0.4, emissive: 0x263c4a, emissiveIntensity: 0.4 }));
      glass.rotation.z = Math.PI/2; glass.position.set(x, -0.02, z); bob.add(glass);
    };
    for(const s of [-1, 1]){ portHole(s, 0.12); portHole(s, 0.70); }
    // 船艉舵與螺旋槳：槳轂緊貼船艉板、傳動軸貫穿槳轂連到舵板（整組連著船尾，舵板全在水線下）
    {
      const sy = -0.80;
      // 傳動軸：由船殼內一路穿過槳轂直到舵板
      tubeBetween(bob, new THREE.Vector3(0, sy, -L/2 + 0.12), new THREE.Vector3(0, sy, -L/2 - 0.22), 0.026, mat(0x8a6a34, 0.4, 0.7));
      // 槳轂（前緣貼住船艉板 z=-L/2，無縫隙）
      const hub = cyl(bob, 0.07, 0.075, 0.15, mat(0x9a7a3a, 0.4, 0.7), 0, sy, -L/2 - 0.075, 14); hub.rotation.x = Math.PI/2;
      // 三片槳葉（裝在槳轂上，向外伸展）
      for(let k=0;k<3;k++){
        const a = k * Math.PI * 2 / 3;
        const bl = box(bob, 0.04, 0.2, 0.025, mat(0x9a7a3a, 0.4, 0.7), Math.sin(a) * 0.1, sy + Math.cos(a) * 0.1, -L/2 - 0.075);
        bl.rotation.z = -a;
      }
      // 舵板（掛在傳動軸尾端、槳轂正後方；頂端低於水線不露出水面）
      box(bob, 0.045, 0.32, 0.2, mat(0x7c2c24, 0.6), 0, sy - 0.05, -L/2 - 0.22);
    }

    /* ---- 空心駕駛室 ---- */
    const cab = new THREE.Group(); cab.position.set(0, DECK_Y, -1.75); bob.add(cab);
    const cabCream = new THREE.MeshToonMaterial({ color: 0xf0eee6, gradientMap: TOON_RAMP });
    const cabAccent = mat(opt.accent || 0x1f5f8a, 0.55);
    const cabDark = mat(0x2f3a42, 0.6);
    const cabGlass = new THREE.MeshPhysicalMaterial({ color: 0xc4e2ee, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1.0, emissive: 0x9fc4d6, emissiveIntensity: 0.14 });
    // 基座與地板
    ink(box(cab, 1.64, 0.14, 1.58, cabDark, 0, 0.07, 0));
    box(cab, 1.42, 0.03, 1.34, mat(0xa88a5e, 0.8), 0, 0.155, 0).castShadow = false;
    // 下牆（前/側；後方留門洞）
    ink(box(cab, 1.44, 0.60, 0.06, cabCream, 0, 0.44, 0.70));
    for(const s of [-1, 1]) ink(box(cab, 0.06, 0.60, 1.40, cabCream, s*0.75, 0.44, 0));
    for(const s of [-1, 1]) ink(box(cab, 0.42, 0.60, 0.06, cabCream, s*0.51, 0.44, -0.70));
    // 基座色帶
    box(cab, 1.46, 0.07, 0.07, cabAccent, 0, 0.20, 0.705).castShadow = false;
    for(const s of [-1, 1]) box(cab, 0.07, 0.07, 1.42, cabAccent, s*0.755, 0.20, 0).castShadow = false;
    // 四角立柱（y 0.14..1.20）
    for(const sx of [-1, 1]) for(const sz of [-1, 1]) ink(box(cab, 0.10, 1.06, 0.10, cabCream, sx*0.72, 0.67, sz*0.68));
    // 門框（後側中央門洞 x -0.25..0.25）
    for(const s of [-1, 1]) ink(box(cab, 0.05, 0.92, 0.07, cabCream, s*0.275, 0.60, -0.705));
    // 窗台橫樑（y 0.74 與 1.10）
    for(const y of [0.745, 1.095]){
      box(cab, 1.48, 0.05, 0.07, cabCream, 0, y, 0.705).castShadow = false;
      box(cab, 1.48, 0.05, 0.07, cabCream, 0, y, -0.705).castShadow = false;
      for(const s of [-1, 1]) box(cab, 0.07, 0.05, 1.42, cabCream, s*0.755, y, 0).castShadow = false;
    }
    // 窗間豎框
    for(const s of [-1, 1]){
      box(cab, 0.06, 0.36, 0.07, cabCream, s*0.27, 0.92, 0.705).castShadow = false;
      box(cab, 0.07, 0.36, 0.06, cabCream, s*0.755, 0.92, 0).castShadow = false;
      box(cab, 0.06, 0.36, 0.07, cabCream, s*0.27, 0.92, -0.705).castShadow = false;
    }
    // 透明玻璃（前 3 片、兩側各 2 片、後 2 片）
    const addGlass = (w, h, x, y, z, ry) => { const m = planeMesh(cab, w, h, cabGlass, x, y, z, ry); m.renderOrder = 6; return m; };
    for(const gx of [-0.475, 0, 0.475]) addGlass(gx === 0 ? 0.46 : 0.36, 0.31, gx, 0.92, 0.705, 0);
    for(const s of [-1, 1]){
      addGlass(0.56, 0.31, s*0.755, 0.92, -0.345, s*Math.PI/2);
      addGlass(0.56, 0.31, s*0.755, 0.92, 0.345, s*Math.PI/2);
      addGlass(0.36, 0.31, s*0.475, 0.92, -0.705, Math.PI);
    }
    // 上簷帶（accent）與屋頂
    ink(box(cab, 1.60, 0.10, 0.10, cabAccent, 0, 1.15, 0.70));
    ink(box(cab, 1.60, 0.10, 0.10, cabAccent, 0, 1.15, -0.70));
    for(const s of [-1, 1]) ink(box(cab, 0.10, 0.10, 1.50, cabAccent, s*0.755, 1.15, 0));
    ink(rbox(cab, 1.72, 0.10, 1.64, 0.04, cabAccent, 0, 1.25, 0));

    /* ---- 駕駛室內裝（透過玻璃可見） ---- */
    // 儀表控制台
    ink(box(cab, 1.08, 0.66, 0.26, mat(0x2c424a, 0.6), 0, 0.48, 0.54));
    const panelTex = canvasTex(256, 96, (g,w,h)=>{
      g.fillStyle = '#1c2a32'; g.fillRect(0,0,w,h);
      g.strokeStyle = '#4a606c'; g.lineWidth = 4; g.strokeRect(3,3,w-6,h-6);
      // 圓形儀表
      for(const cx of [34, 82, 130]){
        g.fillStyle = '#0d1519'; g.beginPath(); g.arc(cx, 40, 22, 0, Math.PI*2); g.fill();
        g.strokeStyle = '#9fd8c8'; g.lineWidth = 3; g.beginPath(); g.arc(cx, 40, 22, Math.PI*0.8, Math.PI*2.2); g.stroke();
        g.strokeStyle = '#ffb347'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx, 40); g.lineTo(cx + 12, 26); g.stroke();
        g.fillStyle = '#cfe8e0'; g.fillRect(cx-10, 72, 20, 5);
      }
      // 小螢幕
      g.fillStyle = '#7fe0a8'; g.fillRect(172, 16, 64, 30);
      g.fillStyle = '#ffd27a'; g.fillRect(172, 54, 64, 22);
      g.fillStyle = '#0c1a14'; g.font = '700 12px monospace'; g.fillText('GPS', 190, 36);
      // 開關列
      g.fillStyle = '#ff6b5a'; g.fillRect(20, 80, 10, 8); g.fillStyle = '#ffd27a'; g.fillRect(38, 80, 10, 8); g.fillStyle = '#7fd4ff'; g.fillRect(56, 80, 10, 8);
    });
    const panel = planeMesh(cab, 0.96, 0.28, new THREE.MeshToonMaterial({ map: panelTex, gradientMap: TOON_RAMP, emissive: 0xffffff, emissiveMap: panelTex, emissiveIntensity: 0.35 }), 0, 0.88, 0.455);
    panel.rotation.set(0.5, Math.PI, 0);
    // 舵輪（方向盤）
    {
      const wg = new THREE.Group(); wg.position.set(-0.28, 0.93, 0.37); wg.rotation.set(0.55, Math.PI, 0); cab.add(wg);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.02, 8, 22), mat(0x6b4a2e, 0.6));
      ring.castShadow = true; wg.add(ring);
      for(let i=0;i<6;i++){ const a = i*Math.PI/3; tubeBetween(wg, new THREE.Vector3(0,0,0), new THREE.Vector3(Math.cos(a)*0.15, Math.sin(a)*0.15, 0), 0.011, mat(0xb8c2ca, 0.35, 0.7)); }
      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), mat(0xc9d2d8, 0.35, 0.7)); wg.add(hub);
      tubeBetween(cab, new THREE.Vector3(-0.28, 0.70, 0.52), new THREE.Vector3(-0.28, 0.92, 0.38), 0.024, cabDark);
    }
    // 油門推桿
    {
      const tg = new THREE.Group(); tg.position.set(0.40, 0.86, 0.45); cab.add(tg);
      box(tg, 0.12, 0.06, 0.12, cabDark, 0, -0.03, 0);
      const lever = cyl(tg, 0.014, 0.016, 0.18, mat(0xb8c2ca, 0.35, 0.7), 0, 0.07, 0.02, 6); lever.rotation.x = 0.45;
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), mat(0xc0392b, 0.5)); knob.position.set(0, 0.155, 0.06); tg.add(knob);
    }
    // 羅盤
    { const c = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), mat(0x1c2a32, 0.4)); c.position.set(0.04, 0.86, 0.52); c.scale.y = 0.7; cab.add(c);
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.01, 6, 14), mat(0xd9b24a, 0.4, 0.6)); r.rotation.x = Math.PI/2; r.position.set(0.04, 0.84, 0.52); cab.add(r); }
    // 駕駛座椅（座椅＋靠背＋底座）
    cyl(cab, 0.05, 0.06, 0.34, cabDark, 0.16, 0.33, -0.05, 8);
    ink(rbox(cab, 0.44, 0.08, 0.42, 0.04, mat(0x8a4a34, 0.75), 0.16, 0.54, -0.05));
    ink(rbox(cab, 0.42, 0.34, 0.07, 0.03, mat(0x8a4a34, 0.75), 0.16, 0.78, -0.27));
    // 滅火器（後左角）
    cyl(cab, 0.05, 0.055, 0.26, mat(0xc0392b, 0.5), -0.58, 0.42, -0.55, 10);
    cyl(cab, 0.02, 0.02, 0.06, cabDark, -0.58, 0.58, -0.55, 6);
    // 車廂頂燈（發光體＋實際點光）
    box(cab, 0.16, 0.025, 0.1, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe6b8).multiplyScalar(1.5) }), 0, 1.085, 0.05).castShadow = false;

    /* ---- 屋頂設備（桅杆、雷達、探照燈、救生筏、通風筒、排煙管） ---- */
    const mastMat = mat(0xd8d2c4, 0.5, 0.3);
    // 欄杆
    for(const s of [-1, 1]){
      tubeBetween(cab, new THREE.Vector3(s*0.62, 1.38, -0.78), new THREE.Vector3(s*0.62, 1.38, 0.78), 0.018, mat(0xb8c2ca, 0.35, 0.7));
      for(const rz of [-0.72, 0, 0.72]) tubeBetween(cab, new THREE.Vector3(s*0.62, 1.38, rz), new THREE.Vector3(s*0.62, 1.32, rz), 0.014, mat(0xb8c2ca, 0.35, 0.7));
    }
    // 桅杆（自屋頂長出）
    cyl(cab, 0.05, 0.065, 3.2, mastMat, 0, 2.9, -0.55, 10);
    box(cab, 0.95, 0.055, 0.055, mastMat, 0, 3.78, -0.55);
    tubeBetween(cab, new THREE.Vector3(0, 3.15, -0.55), new THREE.Vector3(0, 1.46, -2.0), 0.035, mastMat);
    tubeBetween(cab, new THREE.Vector3(0, 4.42, -0.55), new THREE.Vector3(0.46, 3.8, -0.55), 0.012, mat(0x39424c, 0.5, 0.5));
    tubeBetween(cab, new THREE.Vector3(0, 4.42, -0.55), new THREE.Vector3(-0.46, 3.8, -0.55), 0.012, mat(0x39424c, 0.5, 0.5));
    tubeBetween(cab, new THREE.Vector3(0.28, 1.32, -0.5), new THREE.Vector3(0.14, 2.3, -0.54), 0.02, mastMat);
    // 桅頂燈與左右舷燈
    const mLight = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0c0).multiplyScalar(1.4) }));
    mLight.position.set(0, 4.56, -0.55); cab.add(mLight);
    cyl(cab, 0.02, 0.02, 0.14, mastMat, 0, 4.48, -0.55, 6);
    for(const [sx, cm] of [[-1, new THREE.MeshBasicMaterial({ color: 0xff4030 })], [1, new THREE.MeshBasicMaterial({ color: 0x30ff80 })]]){
      const lt = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), cm); lt.position.set(sx*0.50, 3.78, -0.55); cab.add(lt);
      cyl(cab, 0.016, 0.016, 0.08, mastMat, sx*0.46, 3.78, -0.55, 6).rotation.z = Math.PI/2;
    }
    // 雷達（旋轉）
    cyl(cab, 0.04, 0.05, 0.24, mastMat, 0, 1.42, 0.15, 8);
    const radar = new THREE.Group(); radar.position.set(0, 1.56, 0.15); cab.add(radar);
    box(radar, 0.62, 0.055, 0.11, mat(0xe9edf0, 0.5), 0, 0, 0);
    // 探照燈
    {
      const sl = new THREE.Group(); sl.position.set(0.42, 1.35, 0.45); sl.rotation.x = -0.22; cab.add(sl);
      cyl(sl, 0.05, 0.07, 0.1, cabDark, 0, 0.05, 0, 10);
      const head = cyl(sl, 0.11, 0.11, 0.16, cabCream, 0, 0.17, 0.02, 14); head.rotation.x = Math.PI/2;
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.095, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff2c8).multiplyScalar(1.2) }));
      lens.position.set(0, 0.17, 0.105); sl.add(lens);
    }
    // 救生筏筒
    { const raft = cyl(cab, 0.15, 0.15, 0.58, mat(0xf0f0ea, 0.6), -0.36, 1.45, -0.42, 14); raft.rotation.z = Math.PI/2;
      for(const bx of [-0.18, 0.18]) box(cab, 0.06, 0.08, 0.34, cabDark, -0.36 + bx, 1.34, -0.42); }
    // 通風筒 ×2 / 汽笛 / 天線
    for(const vx of [0.22, 0.46]){ cyl(cab, 0.045, 0.055, 0.14, cabCream, vx, 1.37, -0.60, 8);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), cabCream); cap.scale.set(1, 1.15, 1); cap.position.set(vx, 1.46, -0.60); cab.add(cap); }
    cyl(cab, 0.035, 0.05, 0.2, mat(0xd9b24a, 0.4, 0.6), -0.48, 1.40, 0.52, 8);
    cyl(cab, 0.012, 0.016, 0.55, mat(0x39424c, 0.5, 0.5), 0.15, 1.56, -0.55, 6);
    // 排煙管
    cyl(cab, 0.055, 0.07, 1.15, mat(0x3a4046, 0.6, 0.5), 0.55, 1.86, -0.62, 10);
    cyl(cab, 0.085, 0.085, 0.1, mat(0x2a3036, 0.6, 0.5), 0.55, 2.43, -0.62, 10);
    // 駕駛室後壁救生圈 ×2
    for(const s of [-1, 1]){
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.032, 8, 18), mat(0xf26d21, 0.6));
      ring.position.set(s*0.50, 0.44, -0.745); cab.add(ring);
    }
    // 側面登階扶手
    for(const s of [-1, 1]) tubeBetween(cab, new THREE.Vector3(s*0.78, 0.9, -0.3), new THREE.Vector3(s*0.78, 0.3, -0.3), 0.016, mat(0xb8c2ca, 0.35, 0.7));

    /* ---- 船身甲板配件 ---- */
    // 船頭：錨機絞盤、導纜輪、繫纜羊角
    {
      const w = new THREE.Group(); w.position.set(0, DECK_Y, 2.55); bob.add(w);
      ink(box(w, 0.34, 0.18, 0.4, cabDark, 0, 0.09, 0));
      const drum = cyl(w, 0.11, 0.11, 0.34, mat(0x6b4a2e, 0.6), 0, 0.2, 0.02, 12); drum.rotation.z = Math.PI/2;
      for(const dx of [-0.12, 0, 0.12]){ const coil = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.02, 6, 14), mat(0xc9b98a, 0.9)); coil.rotation.y = Math.PI/2; coil.position.set(dx, 0.2, 0.02); w.add(coil); }
      tubeBetween(w, new THREE.Vector3(0, 0.18, 0.2), new THREE.Vector3(0, 0.06, 0.92), 0.014, mat(0xc9b98a, 0.9));
      const roller = cyl(w, 0.05, 0.05, 0.26, cabDark, 0, 0.06, 0.94, 10); roller.rotation.z = Math.PI/2;
      box(w, 0.3, 0.05, 0.16, cabDark, 0, 0.025, 0.94);
      for(const s of [-1, 1]){
        cyl(bob, 0.03, 0.035, 0.1, mat(0x39424c, 0.5, 0.5), s*0.34, DECK_Y + 0.05, 2.9, 8);
        box(bob, 0.22, 0.035, 0.045, mat(0x39424c, 0.5, 0.5), s*0.34, DECK_Y + 0.1, 2.9);
      }
    }
    // 甲板艙蓋 / 漁具 / 漁貨
    ink(rbox(bob, 0.78, 0.14, 0.78, 0.04, mat(0x7d6a52, 0.85), 0, DECK_Y + 0.07, 0.75));
    box(bob, 0.6, 0.02, 0.6, mat(0x6b5a44, 0.85), 0, DECK_Y + 0.15, 0.75).castShadow = false;
    ink(rbox(bob, 0.62, 0.26, 0.44, 0.03, mat(0x1f6fb2, 0.55), 0.08, DECK_Y + 0.13, 1.95));
    rbox(bob, 0.6, 0.24, 0.42, 0.03, mat(0x2d8a5a, 0.55), -0.26, DECK_Y + 0.12, 2.12, 0.15);
    rbox(bob, 0.56, 0.22, 0.4, 0.03, mat(0xd86a1f, 0.55), 0.38, DECK_Y + 0.11, 2.3, -0.1);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 18), mat(0xc9b98a, 0.9));
    coil.rotation.x = Math.PI/2; coil.position.set(0.48, DECK_Y + 0.05, 1.25); bob.add(coil);
    for(let i=0;i<4;i++){
      const net = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18 + rand()*0.08, 1), mat(0x6a5a3a, 0.95));
      net.position.set(-0.36 + rand()*0.45, DECK_Y + 0.15, 0.15 - rand()*0.3); net.scale.y = 0.6; bob.add(net);
    }
    // 油桶 ×2（紅／藍）
    for(const [dx, colr, dz] of [[-0.52, 0xc0392b, -0.72], [0.54, 0x2471a3, -0.70]]){
      ink(cyl(bob, 0.17, 0.17, 0.44, mat(colr, 0.5, 0.25), dx, DECK_Y + 0.23, dz, 14));
      cyl(bob, 0.175, 0.175, 0.035, mat(0x2f3a42, 0.6), dx, DECK_Y + 0.34, dz, 14);
      cyl(bob, 0.05, 0.05, 0.03, mat(0x2f3a42, 0.6), dx + 0.07, DECK_Y + 0.46, dz, 8);
    }
    // 船尾：起網機（捲筒＋繩）＋木梯
    {
      const wg = new THREE.Group(); wg.position.set(0, DECK_Y, -2.82); bob.add(wg);
      ink(box(wg, 0.86, 0.14, 0.44, cabDark, 0, 0.07, 0));
      for(const s of [-1, 1]) ink(box(wg, 0.08, 0.4, 0.36, cabDark, s*0.36, 0.32, 0));
      const drum = cyl(wg, 0.15, 0.15, 0.58, mat(0x6b4a2e, 0.6), 0, 0.36, 0, 14); drum.rotation.z = Math.PI/2;
      for(const dx of [-0.18, 0, 0.18]){ const cl = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.03, 6, 16), mat(0xc9b98a, 0.9)); cl.rotation.y = Math.PI/2; cl.position.set(dx, 0.36, 0); wg.add(cl); }
      // 船尾登船梯：一體成形的倒 J 形金屬管——從甲板內側固定座起，拱起越過船舷外緣，
      // 沿船尾外側向下直接成為梯柱（全程繞著船舷走、不穿過船舷，另一端鎖在甲板上）
      {
        const ladMat = mat(0xc4cdd2, 0.35, 0.7);
        const lz = -L/2 - 0.25; // 梯身與船尾板保持距離
        for(const s of [-1, 1]){
          const lx = s * 0.17;
          const pts = [
            new THREE.Vector3(lx, -0.075, -L/2 + 0.24),   // 甲板上的固定點（貼在甲板面）
            new THREE.Vector3(lx, 0.03, -L/2 + 0.225),
            new THREE.Vector3(lx, 0.14, -L/2 + 0.16),
            new THREE.Vector3(lx, 0.215, -L/2 + 0.05),
            new THREE.Vector3(lx, 0.245, -L/2 - 0.07),    // 拱頂：高於並遠離船舷圓管
            new THREE.Vector3(lx, 0.21, -L/2 - 0.18),
            new THREE.Vector3(lx, 0.10, lz),
            new THREE.Vector3(lx, -0.02, lz),
            new THREE.Vector3(lx, -0.22, lz),
            new THREE.Vector3(lx, -0.42, lz),
            new THREE.Vector3(lx, -0.62, lz)
          ];
          const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.02, 7, false), ladMat);
          tube.castShadow = true; bob.add(tube);
          // 甲板固定座（圓形墊片，貼在甲板上）
          cyl(bob, 0.045, 0.05, 0.022, ladMat, lx, -0.09, -L/2 + 0.24, 10);
        }
        // 梯級（外側梯柱之間）
        for(const ly of [-0.05, -0.2, -0.35, -0.5]){
          tubeBetween(bob, new THREE.Vector3(-0.17, ly, lz), new THREE.Vector3(0.17, ly, lz), 0.017, ladMat);
        }
      }
    }
    // 船尾小旗（旗桿固定在船尾甲板）
    {
      cyl(bob, 0.022, 0.026, 1.5, mastMat, 0, DECK_Y + 0.75, -3.45, 6);
      const flagGeo = new THREE.BufferGeometry();
      flagGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, -0.24, 0, 0.42, -0.12, 0], 3));
      flagGeo.setIndex([0, 1, 2]); flagGeo.computeVertexNormals();
      const flag = new THREE.Mesh(flagGeo, new THREE.MeshToonMaterial({ color: opt.flagColor || 0xd83a2e, side: THREE.DoubleSide, gradientMap: TOON_RAMP }));
      flag.position.set(0.02, DECK_Y + 1.46, -3.45); bob.add(flag);
      bob.userData.flag = flag;
    }
    // 輪胎碰墊（掛在護舷木條下方、靠近水線）
    const tireMat = mat(0x181c20, 0.85);
    for(const [sx, tz] of [[1, 2.15], [1, 1.35], [1, -0.5], [1, -1.35], [-1, 2.15], [-1, 1.35], [-1, -0.5], [-1, -1.35]]){
      const hw = halfW(tz/L + 0.5) * 1.0;
      const fender = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.075, 8, 16), tireMat);
      fender.position.set(sx * (hw + 0.05), -0.52, tz);
      fender.rotation.y = Math.PI/2; fender.castShadow = true; bob.add(fender);
      tubeBetween(bob, new THREE.Vector3(sx*(hw + 0.02), 0.13, tz), new THREE.Vector3(sx*(hw + 0.05), -0.38, tz), 0.015, mat(0x8a7a5a, 0.9));
    }
    // 船名（船殼兩側＋船尾）
    const nameTex = canvasTex(256, 96, (c,w,h)=>{
      c.clearRect(0,0,w,h); c.fillStyle = '#ffffff'; c.font = '900 62px "Microsoft JhengHei", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(opt.name, w/2, h/2);
      c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 3; c.strokeText(opt.name, w/2, h/2);
    });
    const nameMat = new THREE.MeshBasicMaterial({ map: nameTex, transparent: true });
    // 船名只寫在船身左右兩舷（不放在船尾，避免與船殼／甲板穿模）
    const nL = planeMesh(bob, 1.05, 0.30, nameMat, -B/2*1.012, -0.17, 0.5, -Math.PI/2); nL.rotation.z = 0.03;
    const nR = planeMesh(bob, 1.05, 0.30, nameMat, B/2*1.012, -0.17, 0.5, Math.PI/2); nR.rotation.z = -0.03;
    return { root, bob, L, B, flag: bob.userData.flag, radar };
  }

  const boats = [];
  const boatDefs = [
    { name: '永豐丸', hull: 0x1f5f8a, trim: 0xe9e2d0, deck: 0x9a8566, cabin: 0xf0eee6, accent: 0x1f5f8a, flagColor: 0xd83a2e, x: -9.5, z: 11.9, heading: Math.PI/2 + 0.04, phase: 0.0 },
    { name: '白鳥丸', hull: 0x2e8a6a, trim: 0xf2ead6, deck: 0xa08f70, cabin: 0xf4f1e6, accent: 0x2e8a6a, flagColor: 0xf2c230, x: 2.2, z: 12.4, heading: -Math.PI/2 + 0.05, phase: 1.7 },
    { name: '金順丸', hull: 0xc0392b, trim: 0xf2ead6, deck: 0x9a8566, cabin: 0xf0eee6, accent: 0xc0392b, flagColor: 0x2e6fd8, x: 26.6, z: 12.6, heading: 0.06, phase: 3.1 },
  ];
  const BOAT_FLOAT_Y = 0.68;
  for(const def of boatDefs){
    const b = makeFishingBoatV2(def);
    b.root.position.set(def.x, WATER_Y, def.z);
    b.root.rotation.y = def.heading;
    b.bob.position.y = BOAT_FLOAT_Y;
    G.add(b.root);
    boats.push(Object.assign(b, { def, x: def.x, z: def.z, heading: def.heading, phase: def.phase }));
  }

  /* ---- 繫泊纜繩 ---- */
  const ropeMat = new THREE.LineBasicMaterial({ color: 0xd8c9a3 });
  const ropes = [];
  function addRope(boat, localVec, bollard){
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    const line = new THREE.Line(geo, ropeMat);
    line.frustumCulled = false; G.add(line);
    ropes.push({ boat, local: new THREE.Vector3(...localVec), bollard: new THREE.Vector3(...bollard), line });
  }
  addRope(boats[0], [0, 0.08, 3.25], [-6.2, 0.55, 8.35]);
  addRope(boats[0], [0, 0.08, -3.25], [-14, 0.55, 8.35]);
  addRope(boats[1], [0, 0.08, 3.25], [-2, 0.55, 8.35]);
  addRope(boats[1], [0, 0.08, -3.25], [6.2, 0.55, 8.35]);
  addRope(boats[2], [-0.95, 0.1, 3.1], [23.72, 0.62, 14.7]);
  addRope(boats[2], [-0.95, 0.1, -3.1], [23.72, 0.62, 9.5]);

  /* ---- 碼頭繫纜樁 / 救生圈柱 ---- */
  const bollardXs = [-46, -42, -38, -34, -30, -26, -22, -18, -14, -10, -6.2, -2, 2, 6.2, 10, 16, 30, 34, 38, 42, 46, 50, 54, 58, 62, 66, 70, 74];
  for(const bx of bollardXs){
    const b = new THREE.Group(); b.position.set(bx, 0, 8.35); G.add(b);
    ink(cyl(b, 0.14, 0.17, 0.42, mat(0x3a3f43, 0.6, 0.4), 0, 0.21, 0, 12));
    cyl(b, 0.2, 0.2, 0.07, mat(0x3a3f43, 0.6, 0.4), 0, 0.43, 0, 12);
  }
  for(const lx of [-36.5, -14.6, 10.4, 42.5, 66.5]){
    cyl(G, 0.045, 0.055, 1.5, mat(0x2c6f8a, 0.5, 0.4), lx, 0.75, 8.35, 10);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 8, 22), mat(0xf26d21, 0.6));
    ring.position.set(lx, 1.15, 8.4); G.add(ring);
    for(const a of [0, Math.PI/2, Math.PI, Math.PI*1.5]){
      const band = box(G, 0.16, 0.06, 0.02, mat(0xf5f5f5, 0.6), lx + Math.cos(a)*0.24, 1.15 + Math.sin(a)*0.24, 8.41);
      band.rotation.z = a; band.castShadow = false;
    }
  }

  /* ---- 木棧橋（東側 x 20.6..24.0，可走上）：與防波堤小碼頭同款木紋甲板＋白欄杆＋木樁 ---- */
  {
    const PCX = 22.3, PZ0 = 8.0, PZ1 = 16.2, PDY = 0.07; // 甲板上表面高度
    const pier = new THREE.Group(); G.add(pier);
    const woodTex = woodPlankTexture(3.0, 2.0, Math.PI / 2); // 木板沿棧橋長度方向鋪設
    const woodMat = new THREE.MeshToonMaterial({ map: woodTex, gradientMap: TOON_RAMP });
    const deck = box(pier, 3.4, 0.16, 8.2, woodMat, PCX, PDY - 0.08, 12.1);
    ink(deck, 40);
    // 深色實木框邊
    for(const ex of [PCX - 1.72, PCX + 1.72]) ink(box(pier, 0.12, 0.2, 8.36, mat(0x5c4632, 0.85), ex, PDY - 0.1, 12.1));
    for(const ez of [8.02, 16.18]) ink(box(pier, 3.56, 0.2, 0.12, mat(0x5c4632, 0.85), PCX, PDY - 0.1, ez));
    // 木樁＋樁頭（同小碼頭材質）
    for(const px of [PCX - 1.3, PCX + 1.3]) for(const pz of [9.0, 11.2, 13.4, 15.6]){
      ink(cyl(pier, 0.16, 0.19, 2.8, mat(0x4e3e2e, 0.9), px, -1.3, pz, 10));
      cyl(pier, 0.21, 0.21, 0.08, mat(0x3e3024, 0.9), px, PDY - 0.16, pz, 10);
    }
    // 白色金屬欄杆（立柱＋上中兩道扶手）
    const railMat = mat(0xcfd6da, 0.4, 0.6);
    for(const sx of [PCX - 1.45, PCX + 1.45]){
      for(let z = 8.9; z <= 16.0; z += 1.1) cyl(pier, 0.028, 0.028, 0.96, railMat, sx, PDY + 0.48, z, 8);
      tubeBetween(pier, new THREE.Vector3(sx, PDY + 0.94, 8.85), new THREE.Vector3(sx, PDY + 0.94, 16.05), 0.034, railMat);
      tubeBetween(pier, new THREE.Vector3(sx, PDY + 0.5, 8.85), new THREE.Vector3(sx, PDY + 0.5, 16.05), 0.024, railMat);
    }
    tubeBetween(pier, new THREE.Vector3(PCX - 1.45, PDY + 0.94, PZ1 - 0.15), new THREE.Vector3(PCX + 1.45, PDY + 0.94, PZ1 - 0.15), 0.034, railMat);
    tubeBetween(pier, new THREE.Vector3(PCX - 1.45, PDY + 0.5, PZ1 - 0.15), new THREE.Vector3(PCX + 1.45, PDY + 0.5, PZ1 - 0.15), 0.024, railMat);
    col(PCX-1.6, 8.4, PCX-1.28, 16.15);
    col(PCX+1.28, 8.4, PCX+1.6, 16.15);
    col(PCX-1.6, 15.95, PCX+1.6, 16.25);
    for(const [bx, bz] of [[PCX-1.15, 15.3], [PCX+1.15, 15.3], [PCX+1.15, 9.5], [PCX-1.15, 9.5]]){
      cyl(pier, 0.12, 0.15, 0.5, mat(0x3a3f43, 0.6, 0.4), bx, 0.25, bz, 12);
      cyl(pier, 0.17, 0.17, 0.07, mat(0x3a3f43, 0.6, 0.4), bx, 0.52, bz, 12);
    }
    // 棧橋纜樁（供船 C 繫泊）
    for(const bz of [9.5, 14.7]){
      const b = new THREE.Group(); b.position.set(PCX + 1.42, 0.06, bz); G.add(b);
      cyl(b, 0.1, 0.12, 0.4, mat(0x3a3f43, 0.6, 0.4), 0, 0.2, 0, 10);
      cyl(b, 0.15, 0.15, 0.06, mat(0x3a3f43, 0.6, 0.4), 0, 0.42, 0, 10);
    }
    // 配件：救生圈（掛東側欄杆）、繩圈、木箱（同小碼頭風格）
    {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 8, 22), mat(0xf26d21, 0.6));
      ring.position.set(PCX + 1.45, PDY + 0.52, 11.9); ring.rotation.y = Math.PI/2; pier.add(ring);
      for(const a of [0, Math.PI/2, Math.PI, Math.PI*1.5]){
        const band = box(pier, 0.02, 0.06, 0.16, mat(0xf5f5f5, 0.6), PCX + 1.47, PDY + 0.52 + Math.sin(a)*0.24, 11.9 + Math.cos(a)*0.24);
        band.rotation.x = a; band.castShadow = false;
      }
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 16), mat(0xc9b98a, 0.9)); coil.rotation.x = Math.PI/2; coil.position.set(PCX - 0.9, PDY + 0.05, 15.3); pier.add(coil);
      ink(rbox(pier, 0.55, 0.4, 0.45, 0.03, mat(0x8a6f4a, 0.9), PCX - 0.95, PDY + 0.2, 13.9, 0.15));
      ink(cyl(pier, 0.2, 0.22, 0.46, mat(0x2456a6, 0.55), PCX + 0.95, PDY + 0.23, 13.9, 14));
    }
    const pl = makeLampPost(pier, PCX + 1.1, 15.6, Math.PI/2, true, 30, 0xffc07a);
    pl.group.scale.set(0.62, 0.62, 0.62);
    col(PCX+1.0, 15.5, PCX+1.2, 15.7);
  }

  /* ---- 精緻街屋（參考 sakura-town 風格） ---- */
  const houses = [
    { x1: -27.2, x2: -19.4, zFront: -8.5, depth: 6.4, floors: 2, wall: A.plaster, title: '海 產 食 堂', sub: 'SEAFOOD DINER', doorX: -25.3, noren: '#2f5d6b', norenText: '海 鮮', awning: '#2f5d6b', signBg: '#f3e7c9', signFg: '#3b2f22', shop: 'seafood', floorC: 0x8a6a48 },
    { x1: -18.3, x2: -9.3, zFront: -8.5, depth: 6.2, floors: 1, wall: A.plaster2, title: '雨港柑仔店', sub: 'YUGANG GROCERY', doorX: -11.2, noren: '#b53b31', norenText: '糖 果', awning: '#b53b31', signBg: '#f6ead0', signFg: '#7a2d22', shop: 'store', floorC: 0x9a7a56 },
    { x1: 9.3, x2: 18.2, zFront: -8.5, depth: 6.2, floors: 1, wall: A.plaster, title: '製 冰 所', sub: 'ICE WORKS', doorX: 16.2, noren: '#2f6f8a', norenText: '冰', awning: '#2f6f8a', signBg: '#e9f1f4', signFg: '#1f4a63', shop: 'store', floorC: 0x8fa3a8 },
    { x1: 19.3, x2: 27.2, zFront: -8.5, depth: 6.4, floors: 2, wall: A.plaster2, title: '漁 具 行', sub: 'FISHING GEAR', doorX: 21.2, noren: '#2e7d4f', norenText: '漁 具', awning: '#2e7d4f', signBg: '#eef2e2', signFg: '#2b4a33', shop: 'store', floorC: 0x7d6a52 },
    // 西端延伸街屋
    { x1: -48.2, x2: -39.6, zFront: -8.5, depth: 6.2, floors: 1, wall: A.plaster2, title: '雨港商會', sub: 'CHAMBER OF COMMERCE', doorX: -41.2, noren: '#7a5a2e', norenText: '商 會', awning: '#7a5a2e', signBg: '#f3e7c9', signFg: '#3b2f22', shop: 'office', floorC: 0x6b5440 },
    { x1: -38.0, x2: -28.8, zFront: -8.5, depth: 6.2, floors: 1, wall: A.plaster, title: '雨港書店', sub: 'BOOKSTORE', doorX: -36.4, noren: '#1f5f8a', norenText: '書 店', awning: '#1f5f8a', signBg: '#e9f1f4', signFg: '#1f4a63', shop: 'book', floorC: 0x94724c },
    // 東端延伸街屋
    { x1: 33.4, x2: 43.2, zFront: -8.5, depth: 6.2, floors: 2, wall: A.plaster, title: '雨港漁會', sub: 'FISHERMEN ASSOCIATION', doorX: 35.2, noren: '#1f5f8a', norenText: '漁 會', awning: '#1f5f8a', signBg: '#e9f1f4', signFg: '#1f4a63', shop: 'office', floorC: 0x6b5440 },
    { x1: 45.0, x2: 54.2, zFront: -8.5, depth: 6.2, floors: 1, wall: A.plaster2, title: '海 鮮 樓', sub: 'SEAFOOD HOUSE', doorX: 52.6, noren: '#b53b31', norenText: '海 鮮', awning: '#b53b31', signBg: '#f6ead0', signFg: '#7a2d22', shop: 'seafood', floorC: 0x8a6a48 },
    { x1: 56.0, x2: 66.2, zFront: -8.5, depth: 6.4, floors: 2, wall: A.plaster, title: '船 具 行', sub: 'MARINE SUPPLY', doorX: 57.8, noren: '#2e7d4f', norenText: '船 具', awning: '#2e7d4f', signBg: '#eef2e2', signFg: '#2b4a33', shop: 'store', floorC: 0x7d6a52 },
  ];
  for(const h of houses) addTownHouse(G, map, h);

  /* ---- 街屋前細節：盆栽 / 長椅 / 販賣機 / 郵筒 ---- */
  addPottedPlant(G, -19.8, -7.85, 0.95, false);
  addPottedPlant(G, -26.7, -7.85, 1.0, true);
  addPottedPlant(G, -18.0, -7.85, 0.9, false);
  addPottedPlant(G, -10.0, -7.85, 1.0, true);
  addPottedPlant(G, 9.8, -7.85, 0.95, false);
  addPottedPlant(G, 18.0, -7.85, 0.95, true);
  addPottedPlant(G, 19.7, -7.85, 0.9, false);
  addPottedPlant(G, 26.7, -7.85, 1.0, true);
  addPottedPlant(G, 7.25, -8.6, 0.8, false);
  addBench(G, -23.2, -7.55, 0, 1.5);
  addBench(G, 16.4, -7.5, 0, 1.4);
  addVendingMachine(G, -17.0, -8.02, 0, 0xe8ecf2, 0x2e8b57, '冷泡茶');
  addVendingMachine(G, 10.35, -8.02, 0, 0xe8ecf2, 0xd93b3b, '飲料');
  addVendingMachine(G, 11.55, -8.02, 0, 0xf2e9df, 0xf58220, '咖啡');
  addPostBox(G, -9.0, -7.7);
  col(-17.6, -8.45, -16.4, -7.7);
  col(9.75, -8.45, 12.15, -7.7);
  col(-9.25, -7.95, -8.75, -7.45);
  col(-23.6, -8.0, -22.8, -7.25);

  /* ---- 延伸街屋前細節（西端商會／書店） ---- */
  addPottedPlant(G, -47.3, -7.85, 0.95, false);
  addPottedPlant(G, -39.3, -7.85, 0.95, true);
  addPottedPlant(G, -37.75, -7.85, 0.9, false);
  addPottedPlant(G, -28.5, -7.85, 0.95, true);
  addBench(G, -34.4, -7.55, 0, 1.5);
  addVendingMachine(G, -48.9, -8.05, 0, 0xe8ecf2, 0xd93b3b, '飲料');
  addVendingMachine(G, -46.6, -8.05, 0, 0xf2e9df, 0xf58220, '咖啡');
  addPostBox(G, -29.2, -7.7);
  col(-49.5, -8.45, -45.4, -7.7);
  col(-35.2, -8.0, -33.6, -7.2);
  col(-29.45, -7.95, -28.95, -7.45);
  // 書店門前小書報架
  {
    const bs = new THREE.Group(); bs.position.set(-33.0, 0.03, -7.5); G.add(bs);
    ink(rbox(bs, 0.9, 0.09, 0.4, 0.02, mat(0x6b4a2e, 0.8), 0, 0.72, 0));
    for(const sx of [-0.38, 0.38]) ink(box(bs, 0.06, 0.7, 0.36, mat(0x5a3f28, 0.8), sx, 0.36, 0));
    for(let i=0;i<5;i++){
      const bk = box(bs, 0.14, 0.2, 0.03, mat(pick([0xc0392b, 0x2471a3, 0x2e8b57, 0xf2c230, 0x8e44ad, 0xf5b7b1]), 0.7), -0.32 + i*0.16, 0.88, 0.02);
      bk.rotation.x = -0.25;
    }
    col(-33.5, -7.75, -32.5, -7.25);
  }

  /* ---- 延伸街屋前細節（東端漁會／海鮮樓／船具行） ---- */
  addPottedPlant(G, 33.0, -7.85, 0.95, true);
  addPottedPlant(G, 46.3, -7.85, 0.95, false);
  addPottedPlant(G, 44.7, -7.85, 0.9, true);
  addPottedPlant(G, 55.4, -7.85, 0.9, false);
  addPottedPlant(G, 66.7, -7.85, 1.0, true);
  addBench(G, 39.75, -7.55, 0, 1.4);
  addBench(G, 50.6, -7.52, 0, 1.4);
  addVendingMachine(G, 42.55, -8.05, 0, 0xe8ecf2, 0x2e8b57, '冷泡茶');
  addVendingMachine(G, 43.75, -8.05, 0, 0xf2e9df, 0xd93b3b, '飲料');
  col(42.0, -8.45, 44.3, -7.7);
  col(39.1, -8.0, 40.5, -7.25);
  col(49.9, -8.0, 51.3, -7.2);

  /* ---- 東端小廣場（x 67..77）：長椅、盆栽、貨箱、腳踏車、方向牌 ---- */
  addBench(G, 69.8, -6.1, 0, 1.6);
  addBench(G, 75.2, -6.1, 0, 1.4);
  addVendingMachine(G, 68.4, -8.1, 0, 0xe8ecf2, 0x2f6f8a, '冰品');
  addPottedPlant(G, 67.5, -7.6, 1.0, true);
  addPottedPlant(G, 76.6, -7.6, 0.95, false);
  addPostBox(G, 70.8, -8.2);
  col(68.7, -8.45, 70.9, -7.95);
  col(69.0, -6.45, 70.6, -5.75);
  col(74.5, -6.45, 75.9, -5.75);
  // 木箱堆、油桶、漁網
  for(let i=0;i<4;i++) ink(rbox(G, 0.85, 0.52, 0.68, 0.04, mat(i%2 ? 0x8a6f4a : 0x7d6a52, 0.9), 72.6 + (i%2)*0.95, 0.28 + Math.floor(i/2)*0.54, -8.4, (rand()-0.5)*0.2));
  for(const [bx, bc] of [[74.9, 0x2456a6], [75.5, 0xc0392b]]) ink(cyl(G, 0.2, 0.22, 0.46, mat(bc, 0.55), bx, 0.24, -8.2, 14));
  {
    const pile = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), mat(0x5f6b4a, 0.95));
    pile.position.set(73.4, 0.22, -7.2); pile.scale.y = 0.55; pile.castShadow = true; G.add(pile);
  }
  const plazaBike = makeBike(); plazaBike.position.set(76.0, 0.03, -5.0); plazaBike.rotation.y = -0.4; G.add(plazaBike);
  col(75.5, -5.7, 76.5, -4.3);
  // 方向指示牌（往雨港燈塔 / 雨港站）
  {
    const g = new THREE.Group(); g.position.set(71.8, 0, -4.6); G.add(g);
    ink(cyl(g, 0.04, 0.05, 2.2, mat(0x5a646c, 0.5, 0.4), 0, 1.1, 0, 8));
    const dirTex = canvasTex(256, 128, (c,w,h)=>{
      c.fillStyle = '#1f5f43'; c.fillRect(0,0,w,h);
      c.strokeStyle = '#f2f2ee'; c.lineWidth = 6; c.strokeRect(4,4,w-8,h-8);
      c.fillStyle = '#ffffff'; c.font = '900 34px "Microsoft JhengHei", sans-serif'; c.textAlign='center';
      c.fillText('雨港燈塔 →', w/2, 52);
      c.fillText('雨港站 ←', w/2, 98);
    });
    const dm = new THREE.MeshToonMaterial({ map: dirTex, gradientMap: TOON_RAMP, side: THREE.DoubleSide });
    const p = planeMesh(g, 1.1, 0.56, dm, 0, 1.75, 0.05); p.rotation.y = 0;
    const p2 = planeMesh(g, 1.1, 0.56, dm, 0, 1.75, -0.05, Math.PI);
    void p2;
    col(71.6, -4.8, 72.0, -4.4);
  }
  // 停放機車（店門口）
  for(const [sx, sz, sy, colr] of [[-40.2, -5.4, 0.35, 0x8e3b2e], [46.2, -5.3, -0.25, 0x2e5f8a], [61.0, -5.4, 0.2, 0x2a2f35]]){
    const sc = makeScooter(colr, false); sc.position.set(sx, 0.03, sz); sc.rotation.y = sy; G.add(sc);
    col(sx - 0.45, sz - 0.75, sx + 0.45, sz + 0.75);
  }

  /* ---- 櫻花樹 / 綠樹 ---- */
  // 街道樹全部種在人行道（z≈-6.6）與港邊碼頭帶（z≈4.5）的樹穴裡，不佔用車道
  const sakuras = [[-29.4, -6.55, 1.15], [29.4, -6.6, 1.05], [-29.9, -18.6, 1.0], [30.4, -13.8, 1.0], [15.3, 4.5, 0.72],
    [-38.8, -6.6, 1.0], [44.2, 4.5, 0.8], [67.6, -6.55, 1.05], [33.4, 4.5, 0.82]];
  const greens = [[30.0, 4.5, 0.78], [-42.0, 4.5, 0.85], [58.2, 4.5, 0.8], [69.4, 4.5, 0.78], [-48.8, -13.8, 0.95], [67.4, -13.8, 0.95]];
  for(const [list, leaf] of [[sakuras, false], [greens, true]]){
    for(const [tx, tz, ts] of list){
      G.add(addSakuraTree(G, tx, tz, ts, leaf));
      col(tx - 0.3, tz - 0.3, tx + 0.3, tz + 0.3);
      if(tz > -9.6){
        // 樹穴：深色土面＋石質護框
        box(G, 1.0, 0.05, 1.0, mat(0x3a3026, 0.95), tx, 0.032, tz).castShadow = false;
        for(const [ox, oz, bw, bd] of [[0, -0.52, 1.14, 0.08], [0, 0.52, 1.14, 0.08], [-0.52, 0, 0.08, 1.0], [0.52, 0, 0.08, 1.0]])
          box(G, bw, 0.075, bd, mat(0x7c8486, 0.85), tx + ox, 0.038, tz + oz).castShadow = false;
      }
    }
  }

  /* ---- 立柱招牌（正確官方 Logo） ---- */
  {
    const pylon = new THREE.Group(); pylon.position.set(7.7, 0, 4.55); G.add(pylon);
    cyl(pylon, 0.12, 0.16, 7.0, mat(0x39424c, 0.5, 0.6), -1.5, 3.5, 0);
    ink(rbox(pylon, 2.2, 2.95, 0.32, 0.06, mat(0x27303a, 0.55, 0.3), 0.2, 4.9, 0));
    planeMesh(pylon, 2.08, 2.84, emissiveMat(pylonTexture(), 0.56), 0.2, 4.9, 0.172);
    planeMesh(pylon, 2.08, 2.84, emissiveMat(pylonTexture(), 0.56), 0.2, 4.9, -0.172, Math.PI);
    // 燈箱微光：極淡光暈 + 微弱暖光（微微透光，不刺眼）
    addLightboxGlow(pylon, 0.2, 4.9, 0.24, 2.9, 3.4, 0.045);
    addLightboxGlow(pylon, 0.2, 4.9, -0.24, 2.9, 3.4, 0.045);
    box(pylon, 0.78, 0.08, 0.08, mat(0x27303a, 0.5, 0.5), -1.22, 4.2, 0);
    box(pylon, 0.78, 0.08, 0.08, mat(0x27303a, 0.5, 0.5), -1.22, 5.9, 0);
    rbox(pylon, 1.05, 0.34, 1.05, 0.05, mat(0x6b6257, 0.9), -1.5, 0.17, 0);
    col(5.9, 4.3, 6.4, 4.8);
    col(7.44, 4.35, 7.98, 4.75);
  }

  /* ---- 港邊路燈（碼頭側）＋建築側對應路燈（照亮整排街屋外牆；延伸至東西兩端） ---- */
  for(const [lx, base] of [[-46, 95], [-34, 95], [-22, 95], [-9.5, 112], [9.4, 112], [26.2, 95], [38.5, 100], [50.5, 100], [62.5, 100], [74, 95]]){
    const lp = makeLampPost(G, lx, 4.4, Math.PI, true, base, 0xffc98a);
    col(lx - 0.17, 4.24, lx + 0.17, 4.56);
  }
  for(const [lx, base] of [[-46, 100], [-34, 100], [-22, 100], [-9.5, 118], [9.4, 118], [26.2, 100], [38.5, 105], [50.5, 105], [62.5, 105], [74, 100]]){
    const lp = makeLampPost(G, lx, -6.25, 0, true, base, 0xffc98a);
    col(lx - 0.17, -6.41, lx + 0.17, -6.09);
  }

  /* ---- 電線桿 + 垂線（跨道路） ---- */
  {
    const pw = new THREE.Group(); pw.position.set(-10.8, 0, 4.2); G.add(pw);
    cyl(pw, 0.09, 0.12, 7.4, mat(0x4a4238, 0.9), 0, 3.7, 0);
    box(pw, 1.7, 0.1, 0.1, mat(0x4a4238, 0.9), 0, 6.9, 0);
    box(pw, 1.3, 0.08, 0.08, mat(0x4a4238, 0.9), 0, 6.35, 0);
    cyl(pw, 0.22, 0.22, 0.55, mat(0x707a80, 0.5, 0.6), 0.32, 6.55, 0, 12);
    col(-11.0, 4.0, -10.6, 4.4);
    const wireMat = new THREE.LineBasicMaterial({ color: 0x0b1218 });
    for(const [y0, off] of [[6.95,-0.6],[6.95,0],[6.95,0.6],[6.4,-0.4],[6.4,0.4]]){
      const pts = [];
      for(let t=0;t<=18;t++){
        const k = t/18, z = 4.2 + k * (-13.0);
        pts.push(new THREE.Vector3(-10.8 + off*(1-k*0.3), y0 - Math.sin(k*Math.PI)*0.55, z));
      }
      G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    }
    for(const [x1,y1,z1] of [[-34, 6.9, 4.6], [14, 6.2, -8.2]]){
      const pts = [];
      for(let t=0;t<=20;t++){ const k = t/20; pts.push(new THREE.Vector3(lerp(-10.8, x1, k), lerp(6.9, y1, k) - Math.sin(k*Math.PI)*0.5, lerp(4.2, z1, k))); }
      G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    }
  }

  /* ---- 防波堤 + 燈塔 + 遠山 + 浮標（沿用） ---- */
  {
    const bw = new THREE.Group(); G.add(bw);
    const bwTex = canvasTex(256, 128, (g,w,h)=>{
      g.fillStyle = '#4b5257'; g.fillRect(0,0,w,h);
      speckle(g,w,h,700,['#3c4347','#5f666a'],0.3,5);
    }, true);
    bwTex.repeat.set(10, 1);
    box(bw, 48, 1.9, 4.2, new THREE.MeshStandardMaterial({ map: bwTex, roughness: 0.95 }), 44, -0.35, 31);
    /* ---- 防波堤鋪面：伸縮縫、水漬、黃色警戒線、虛線、導引箭頭、警示字（貼合堤頂） ---- */
    {
      const deckTex = canvasTex(2048, 192, (g,w,h)=>{
        g.fillStyle = '#565d61'; g.fillRect(0,0,w,h);
        speckle(g,w,h,4200,['#4b5256','#636a6e','#434a4e'],0.2,3);
        // 橫向伸縮縫
        for(let x=30; x<w; x+=96){
          g.fillStyle = 'rgba(20,24,26,0.55)'; g.fillRect(x, 0, 3, h);
          g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x+3, 0, 2, h);
        }
        // 水漬與修補痕
        for(let i=0;i<14;i++){
          g.fillStyle = 'rgba(30,36,40,0.18)';
          g.beginPath(); g.ellipse(rand()*w, rand()*h, 30+rand()*90, 8+rand()*20, 0, 0, Math.PI*2); g.fill();
        }
        // 兩側黃色警戒線
        g.fillStyle = '#e0b21e'; g.fillRect(0, 9, w, 7); g.fillRect(0, h-16, w, 7);
        // 中央走道白色虛線
        g.fillStyle = 'rgba(235,238,238,0.35)';
        for(let x=10; x<w; x+=70) g.fillRect(x, h/2-2, 34, 4);
        // 兩端導引箭頭（指向堤中央）
        g.fillStyle = 'rgba(235,238,238,0.62)';
        for(const ax of [96, w-186]){
          const dir = ax < w/2 ? 1 : -1;
          g.beginPath();
          g.moveTo(ax, h/2); g.lineTo(ax + dir*44, h/2 - 15); g.lineTo(ax + dir*44, h/2 - 6); g.lineTo(ax + dir*88, h/2 - 6);
          g.lineTo(ax + dir*88, h/2 + 6); g.lineTo(ax + dir*44, h/2 + 6); g.lineTo(ax + dir*44, h/2 + 15); g.closePath(); g.fill();
        }
        // 路面警示字：只保留「禁止攀爬」（「小心落水」「注意強風」已移除）
        g.fillStyle = 'rgba(238,240,240,0.60)'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.save(); g.translate(1500, h*0.5); g.rotate(Math.PI/2); g.font = '900 40px "Microsoft JhengHei", sans-serif'; g.fillText('禁止攀爬', 0, 0); g.restore();
      });
      const deck = planeMesh(bw, 48, 4.2, new THREE.MeshToonMaterial({ map: deckTex, gradientMap: TOON_RAMP }), 44, 0.608, 31, 0, -Math.PI/2);
      deck.receiveShadow = true;
      // 兩側路緣石（北側在碼頭入口留缺口）
      for(const [x1, x2, cz] of [[20, 68, 29.12], [20, 21.9, 32.88], [26.9, 68, 32.88]]){
        ink(box(bw, x2 - x1, 0.12, 0.22, mat(0x9aa1a4, 0.85), (x1 + x2)/2, 0.66, cz));
      }
    }
    /* ---- 防波堤周邊元件：繫纜樁、救生圈柱、警示牌、設備箱、步道矮燈、碰墊輪胎 ---- */
    {
      const steelD = mat(0x3a4045, 0.55, 0.4), pale = mat(0xcfd6da, 0.4, 0.6);
      // T 形繫纜樁
      for(const [bx, bz] of [[25.8, 29.55], [30.2, 29.55], [38.2, 29.55], [44.0, 29.55], [50.0, 29.55], [58.0, 29.55], [30.0, 32.45], [38.0, 32.45], [46.0, 32.45], [54.0, 32.45], [62.0, 32.45]]){
        ink(cyl(bw, 0.11, 0.13, 0.34, steelD, bx, 0.78, bz, 10));
        ink(box(bw, 0.36, 0.055, 0.09, steelD, bx, 0.97, bz));
      }
      // 救生圈柱（白柱＋橘色救生圈＋反光帶）
      for(const [lx, lz] of [[28.0, 29.42], [36.2, 32.58], [42.6, 29.42], [52.0, 32.58], [60.2, 29.42]]){
        ink(cyl(bw, 0.045, 0.055, 1.15, pale, lx, 1.175, lz, 8));
        const face = lz < 31 ? 1 : -1;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 8, 22), mat(0xf26d21, 0.6));
        ring.position.set(lx, 1.75, lz + face*0.06); bw.add(ring);
        for(const a of [0, Math.PI/2, Math.PI, Math.PI*1.5]){
          const d = box(bw, 0.16, 0.06, 0.02, mat(0xf5f5f5, 0.6), lx + Math.cos(a)*0.24, 1.75 + Math.sin(a)*0.24, lz + face*0.075);
          d.rotation.z = a; d.castShadow = false;
        }
      }
      // 警示牌 ×2（立柱＋雙面牌面）
      const makeSign = (x, z, main, sub, bgc, fgc)=>{
        cyl(bw, 0.035, 0.04, 1.75, steelD, x, 1.475, z, 8);
        textLabel(bw, main, sub, 0.92, 0.56, x, 2.1, z + 0.045, 0, bgc, fgc, '#2a2f33');
        textLabel(bw, main, sub, 0.92, 0.56, x, 2.1, z - 0.045, Math.PI, bgc, fgc, '#2a2f33');
      };
      makeSign(40.4, 32.62, '注意強風', 'CAUTION WIND', '#f2c230', '#1e2226');
      makeSign(48.6, 29.38, '禁止攀爬', 'NO CLIMBING', '#f4f1ea', '#c0392b');
      // 設備箱（燈塔旁控制箱：門縫、把手、散熱柵、警示貼）
      {
        const g = new THREE.Group(); g.position.set(35.9, 0.6, 32.05); bw.add(g);
        ink(rbox(g, 0.72, 1.05, 0.46, 0.04, mat(0xb9c0c4, 0.55, 0.3), 0, 0.58, 0));
        ink(rbox(g, 0.8, 0.08, 0.56, 0.03, mat(0x5a646c, 0.5, 0.3), 0, 1.15, 0));
        box(g, 0.03, 0.72, 0.02, mat(0x5a646c, 0.6), 0, 0.58, 0.235);
        cyl(g, 0.025, 0.025, 0.14, pale, 0.08, 0.62, 0.255, 6);
        for(let i=0;i<3;i++) box(g, 0.3, 0.025, 0.02, mat(0x5a646c, 0.6), 0, 0.99, 0.235).castShadow = false;
        const wt = canvasTex(64, 64, (c,w,h)=>{
          c.clearRect(0,0,w,h); c.fillStyle = '#f2c230';
          c.beginPath(); c.moveTo(w/2, 6); c.lineTo(w-6, h-8); c.lineTo(6, h-8); c.closePath(); c.fill();
          c.fillStyle = '#1e2226'; c.font = '900 34px Arial'; c.textAlign = 'center'; c.fillText('!', w/2, h - 14);
        });
        planeMesh(g, 0.2, 0.2, new THREE.MeshBasicMaterial({ map: wt, transparent: true }), -0.2, 0.86, 0.236);
      }
      // 步道矮燈（兩側交錯，暖色發光帶）
      for(const [px, pz] of [[22.5, 29.5], [27.6, 32.5], [36.8, 29.5], [41.8, 32.5], [46.8, 29.5], [50.4, 32.5], [56.8, 29.5], [60.6, 32.5], [66.0, 29.5]]){
        cyl(bw, 0.055, 0.07, 0.4, steelD, px, 0.8, pz, 8);
        cyl(bw, 0.062, 0.062, 0.07, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffdca0).multiplyScalar(1.4) }), px, 0.94, pz, 8).castShadow = false;
        cyl(bw, 0.078, 0.078, 0.04, steelD, px, 1.02, pz, 8);
      }
      // 碰墊輪胎（掛在堤壁外側、繩索接到堤頂路緣）
      const tireM = mat(0x1b1f23, 0.85);
      for(const [tx, side] of [[27.4, 1], [28.8, 1], [30.2, 1], [31.6, 1], [29.0, -1], [33.8, -1]]){
        const tz = 31 + side * 2.1 + side * 0.15;
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.09, 8, 18), tireM);
        tire.position.set(tx, 0.12, tz); tire.castShadow = true; bw.add(tire);
        tubeBetween(bw, new THREE.Vector3(tx, 0.72, 31 + side * 2.0), new THREE.Vector3(tx, 0.36, tz - side * 0.05), 0.02, mat(0x8a7a5a, 0.9));
      }
    }
    // 燈塔兩側岸邊：灰色堆疊消波塊（tetrapod，InstancedMesh）
    {
      const legGeoParts = [];
      for(const d of [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]]){
        const v = new THREE.Vector3(d[0], d[1], d[2]).normalize();
        const leg = new THREE.CylinderGeometry(0.30, 0.17, 1.05, 8);
        leg.translate(0, 0.5, 0);
        leg.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), v));
        legGeoParts.push(leg.toNonIndexed());
      }
      legGeoParts.push(new THREE.SphereGeometry(0.34, 10, 8).toNonIndexed());
      const tpGeo = mergeGeometries(legGeoParts, false);
      tpGeo.computeVertexNormals();
      const tpMat = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: TOON_RAMP });
      const spots = [];
      // 只保留靠外海一側（z=34.2，小碼頭那側）的消波塊；港內側（面向船隻／浮標那側）不放
      for(const side of [1]){
        const zOut = 31 + side * 3.2;
        for(let x = 21.5; x <= 67.6; x += 1.55){
          // 小碼頭這一段（x 21.5~28.2）留給碼頭與下水梯，不放消波塊
          if(x < 28.2) continue;
          const spread = 1 - Math.min(Math.abs(x - 33) / 14, 0.75); // 越靠近燈塔堆得越多越高
          // 底層（緊鄰堤腳、半浸水面）
          spots.push({ x: x + (rand()-0.5)*0.3, y: WATER_Y + 0.2, z: zOut + (rand()-0.5)*0.22, s: 0.76 + rand()*0.14 });
          // 第二層（往海側錯開堆高）
          if(rand() < 0.5 + spread*0.35) spots.push({ x: x + 0.75 + (rand()-0.5)*0.28, y: WATER_Y + 0.6, z: zOut + side*0.36 + (rand()-0.5)*0.2, s: 0.72 + rand()*0.12 });
          // 第三層（燈塔附近）
          if(spread > 0.42 && rand() < 0.45) spots.push({ x: x + 0.25 + (rand()-0.5)*0.3, y: WATER_Y + 0.98, z: zOut + side*0.2 + (rand()-0.5)*0.18, s: 0.68 + rand()*0.1 });
        }
      }
      const tp = new THREE.InstancedMesh(tpGeo, tpMat, spots.length);
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v3 = new THREE.Vector3();
      const shades = [0x8b9195, 0x7f868b, 0x969ca0, 0x858c90, 0x9aa0a3];
      spots.forEach((sp, i)=>{
        e.set(rand()*Math.PI*2, rand()*Math.PI*2, rand()*Math.PI*2);
        q.setFromEuler(e); v3.set(sp.s, sp.s, sp.s);
        m4.compose(new THREE.Vector3(sp.x, sp.y, sp.z), q, v3);
        tp.setMatrixAt(i, m4);
        tp.setColorAt(i, new THREE.Color(shades[Math.floor(rand()*shades.length)]));
      });
      tp.instanceMatrix.needsUpdate = true;
      if(tp.instanceColor) tp.instanceColor.needsUpdate = true;
      tp.castShadow = true; tp.receiveShadow = true;
      bw.add(tp);
    }
    /* ---- 防波堤北側（外海面）小碼頭：位於紅燈端角落旁水域，木紋甲板＋白色欄杆＋木樁 ---- */
    {
      // 木紋地板貼圖：每條木板含木紋波浪、木節、板縫與釘子
      const woodTex = canvasTex(512, 512, (g,w,h)=>{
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
      woodTex.repeat.set(2.7, 1.9);
      const woodMat = new THREE.MeshToonMaterial({ map: woodTex, gradientMap: TOON_RAMP });
      // 防波堤北面在 z=33.1；甲板南緣貼牆，往北延伸到 36.7
      const cx = 24.3, cz = 34.9, DY = 0.46;
      const deck = box(bw, 5.0, 0.16, 3.6, woodMat, cx, DY - 0.08, cz);
      ink(deck, 40);
      // 甲板深色實木框邊
      for(const ez of [cz - 1.82, cz + 1.82]) ink(box(bw, 5.1, 0.2, 0.12, mat(0x5c4632, 0.85), cx, DY - 0.1, ez));
      for(const ex of [cx - 2.52, cx + 2.52]) ink(box(bw, 0.12, 0.2, 3.76, mat(0x5c4632, 0.85), ex, DY - 0.1, cz));
      // 木樁（入水）＋樁頭；北側中央留空給梯子
      for(const [px, pz] of [[cx-2.25, cz+1.55], [cx+2.25, cz+1.55], [cx-2.25, cz-1.55], [cx, cz-1.55], [cx+2.25, cz-1.55]]){
        ink(cyl(bw, 0.16, 0.19, 2.3, mat(0x4e3e2e, 0.9), px, -0.72, pz, 10));
        cyl(bw, 0.21, 0.21, 0.08, mat(0x3e3024, 0.9), px, DY - 0.18, pz, 10);
      }
      // 白色金屬欄杆（西、東兩側＋北側留上下船缺口）
      const railMat = mat(0xcfd6da, 0.4, 0.6);
      const railTop = DY + 0.92;
      function railRun(x1, z1, x2, z2){
        const len = Math.hypot(x2-x1, z2-z1), n = Math.max(1, Math.round(len / 0.85));
        for(let i=0;i<=n;i++){
          const k = i/n, px = x1 + (x2-x1)*k, pz = z1 + (z2-z1)*k;
          cyl(bw, 0.028, 0.028, 0.94, railMat, px, DY + 0.47, pz, 8);
        }
        tubeBetween(bw, new THREE.Vector3(x1, railTop, z1), new THREE.Vector3(x2, railTop, z2), 0.034, railMat);
        tubeBetween(bw, new THREE.Vector3(x1, DY + 0.5, z1), new THREE.Vector3(x2, DY + 0.5, z2), 0.024, railMat);
      }
      railRun(cx - 2.44, cz - 1.72, cx - 2.44, cz + 1.74);
      railRun(cx + 2.44, cz - 1.72, cx + 2.44, cz + 1.74);
      railRun(cx - 2.44, cz + 1.74, cx - 0.78, cz + 1.74);
      railRun(cx + 0.78, cz + 1.74, cx + 2.44, cz + 1.74);
      // 與防波堤銜接的石階（堤頂 0.6、碼頭面 0.46）
      ink(box(bw, 2.6, 0.14, 0.55, mat(0xa9b0b3, 0.85), cx, DY + 0.07, 33.38));
      // 北側外緣下水梯：整組掛在甲板邊梁外側下方，頂端低於甲板面、不穿模、不對正木樁
      {
        const lz = cz + 1.94, topY = DY - 0.04;
        for(const lx of [cx - 0.22, cx + 0.22]) tubeBetween(bw, new THREE.Vector3(lx, topY, lz), new THREE.Vector3(lx, -0.6, lz), 0.022, railMat);
        for(const ly of [DY - 0.2, DY - 0.45, DY - 0.7, DY - 0.95]) tubeBetween(bw, new THREE.Vector3(cx - 0.22, ly, lz), new THREE.Vector3(cx + 0.22, ly, lz), 0.018, railMat);
        // 固定梯子的兩個小掛耳（貼在邊梁側面）
        for(const lx of [cx - 0.22, cx + 0.22]) box(bw, 0.06, 0.06, 0.14, mat(0x39424c, 0.5, 0.5), lx, DY - 0.04, cz + 1.9);
      }
      // 繫纜樁 ×2（北側兩角）
      for(const [bx, bz] of [[cx - 1.95, cz + 1.42], [cx + 1.95, cz + 1.42]]){
        cyl(bw, 0.08, 0.1, 0.36, mat(0x39424c, 0.5, 0.5), bx, DY + 0.18, bz, 8);
        box(bw, 0.34, 0.055, 0.07, mat(0x39424c, 0.5, 0.5), bx, DY + 0.37, bz);
      }
      // 角落碼頭燈（岸邊路燈縮小版，西北角往內伸）
      cyl(bw, 0.05, 0.07, 2.5, mat(0x39424c, 0.5, 0.5), cx - 2.15, DY + 1.25, cz + 1.5, 8);
      tubeBetween(bw, new THREE.Vector3(cx - 2.15, DY + 2.45, cz + 1.5), new THREE.Vector3(cx - 1.65, DY + 2.56, cz + 1.5), 0.03, mat(0x39424c, 0.5, 0.5));
      const dlamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe2a8).multiplyScalar(1.4) }));
      dlamp.position.set(cx - 1.6, DY + 2.46, cz + 1.5); bw.add(dlamp);
      {
        const dp = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), lampPoolMat());
        dp.rotation.x = -Math.PI/2; dp.position.set(cx - 1.2, 0.072, cz + 1.6); dp.renderOrder = 3; bw.add(dp);
      }
      // 配件：救生圈（掛欄杆）、繩圈、木箱、圓桶
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 8, 22), mat(0xf26d21, 0.6));
      ring.position.set(cx - 1.3, DY + 0.52, cz + 1.72); bw.add(ring);
      for(const a of [0, Math.PI/2, Math.PI, Math.PI*1.5]){
        const band = box(bw, 0.16, 0.06, 0.02, mat(0xf5f5f5, 0.6), cx - 1.3 + Math.cos(a)*0.24, DY + 0.52 + Math.sin(a)*0.24, cz + 1.695);
        band.rotation.z = a; band.castShadow = false;
      }
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 16), mat(0xc9b98a, 0.9)); coil.rotation.x = Math.PI/2; coil.position.set(cx - 1.5, DY + 0.08, cz - 1.1); bw.add(coil);
      ink(rbox(bw, 0.55, 0.4, 0.45, 0.03, mat(0x8a6f4a, 0.9), cx + 1.55, DY + 0.22, cz - 1.05, 0.15));
      ink(cyl(bw, 0.2, 0.22, 0.46, mat(0x2456a6, 0.55), cx + 1.55, DY + 0.25, cz - 0.35, 14));
    }

    /* ---- 燈塔：石階基座、鐵門＋兩階石階、圓窗、環形陽台欄杆、透明玻璃燈室＋旋轉大燈 ---- */
    const lh = new THREE.Group(); lh.position.set(33, 0.6, 31); bw.add(lh);
    const stoneMat = mat(0x9aa1a4, 0.85), whiteMat = mat(0xf0efe8, 0.7), redMat = mat(0xc8372c, 0.65);
    const darkSteel = mat(0x39444d, 0.5, 0.5), brassMat = mat(0xb98f3e, 0.4, 0.6);
    // 基座（兩層石台）
    ink(cyl(lh, 1.50, 1.64, 0.34, stoneMat, 0, 0.17, 0, 26));
    ink(cyl(lh, 1.22, 1.38, 0.42, mat(0xa6adb0, 0.85), 0, 0.54, 0, 26));
    // 塔身（下白上紅，微錐）
    ink(cyl(lh, 0.80, 0.98, 2.42, whiteMat, 0, 1.95, 0, 26));
    ink(cyl(lh, 0.70, 0.80, 0.92, redMat, 0, 3.62, 0, 26));
    cyl(lh, 1.03, 1.04, 0.09, mat(0x7f868a, 0.8), 0, 0.76, 0, 26);
    // 一樓鐵門（朝港區 -Z）＋拱形門框＋鉚釘＋把手＋門牌
    {
      // 鐵門朝向防波堤步道（沿堤往西端港口方向 -X），不是朝海面
      const dg = new THREE.Group(); dg.position.set(-0.975, 0.78, 0); dg.rotation.y = Math.PI/2; lh.add(dg);
      ink(box(dg, 0.80, 1.18, 0.12, mat(0xc4cbce, 0.8), 0, 0.57, 0.02));
      const fr = cyl(dg, 0.40, 0.40, 0.12, mat(0xc4cbce, 0.8), 0, 1.16, 0.02, 22); fr.rotation.x = Math.PI/2;
      const doorMat = mat(0x33495a, 0.55, 0.35);
      box(dg, 0.62, 1.06, 0.06, doorMat, 0, 0.53, -0.05);
      const dtop = cyl(dg, 0.31, 0.31, 0.06, doorMat, 0, 1.06, -0.05, 22); dtop.rotation.x = Math.PI/2;
      for(const rx of [-0.23, 0.23]) for(const ry of [0.16, 0.4, 0.64, 0.88]){
        const rv = new THREE.Mesh(new THREE.SphereGeometry(0.019, 6, 6), mat(0x8d979e, 0.4, 0.6)); rv.position.set(rx, ry, -0.088); dg.add(rv);
      }
      for(let i=0;i<5;i++){
        const a = Math.PI*(0.16 + i*0.17);
        const rv = new THREE.Mesh(new THREE.SphereGeometry(0.019, 6, 6), mat(0x8d979e, 0.4, 0.6)); rv.position.set(Math.cos(a)*0.25, 1.06 + Math.sin(a)*0.25, -0.088); dg.add(rv);
      }
      box(dg, 0.6, 0.04, 0.02, mat(0x26384a, 0.5), 0, 0.5, -0.084);
      cyl(dg, 0.02, 0.02, 0.13, brassMat, 0.2, 0.56, -0.105, 8);
      for(const hy of [0.2, 0.86]) box(dg, 0.09, 0.06, 0.035, darkSteel, -0.31, hy, -0.06);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 14), brassMat);
      plate.rotation.x = Math.PI/2; plate.position.set(0, 1.34, -0.05); dg.add(plate);
    }
    // 門前兩階石階（沿防波堤步道往 -X 方向展開，下來就是堤面）
    ink(box(lh, 0.5, 0.26, 1.05, mat(0xb0b7ba, 0.85), -1.94, 0.13, 0));
    ink(box(lh, 0.42, 0.26, 0.92, mat(0xb7bec0, 0.85), -1.60, 0.39, 0));
    // 塔身圓窗（3 個，金屬圓框＋深色玻璃）
    for(const [ang, yy] of [[-0.46, 1.78], [0.5, 2.42], [2.75, 2.05]]){
      const rAt = 0.98 + (0.80 - 0.98) * (yy - 0.74) / 2.42 + 0.012;
      const px = Math.sin(ang)*rAt, pz = -Math.cos(ang)*rAt;
      const g = new THREE.Group(); g.position.set(px, yy, pz); g.lookAt(px*2, yy, pz*2); lh.add(g);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 18), darkSteel); ring.castShadow = true; g.add(ring);
      const gl = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), new THREE.MeshBasicMaterial({ color: 0x1c2c38 })); gl.position.z = 0.004; g.add(gl);
      box(g, 0.16, 0.016, 0.016, darkSteel, 0, 0, 0.008);
    }
    // 上層陽台：托座、平台、托架、環形欄杆
    cyl(lh, 0.90, 0.70, 0.2, darkSteel, 0, 4.17, 0, 24);
    ink(cyl(lh, 1.10, 1.10, 0.1, mat(0x44515a, 0.6, 0.3), 0, 4.31, 0, 28));
    for(let i=0;i<12;i++){
      const a = i/12*Math.PI*2;
      tubeBetween(lh, new THREE.Vector3(Math.cos(a)*0.76, 3.98, Math.sin(a)*0.76), new THREE.Vector3(Math.cos(a)*1.05, 4.26, Math.sin(a)*1.05), 0.022, darkSteel);
      cyl(lh, 0.022, 0.022, 0.56, darkSteel, Math.cos(a)*1.04, 4.64, Math.sin(a)*1.04, 6);
    }
    for(const [ry, rr] of [[4.37, 0.016], [4.64, 0.016], [4.92, 0.032]]){
      const rail = new THREE.Mesh(new THREE.TorusGeometry(1.04, rr, 6, 40), darkSteel);
      rail.rotation.x = Math.PI/2; rail.position.y = ry; rail.castShadow = true; lh.add(rail);
    }
    // 燈室：底座環、透明玻璃圓罩、直立窗框、頂環
    cyl(lh, 0.68, 0.74, 0.16, darkSteel, 0, 4.44, 0, 22);
    const lanternGlass = new THREE.MeshPhysicalMaterial({ color: 0xbfe3f2, transparent: true, opacity: 0.17, roughness: 0.04, metalness: 0, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1.0, emissive: 0x9fd0e8, emissiveIntensity: 0.16 });
    const glassCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.94, 28, 1, true), lanternGlass);
    glassCyl.position.y = 4.99; glassCyl.renderOrder = 6; lh.add(glassCyl);
    for(let i=0;i<10;i++){
      const a = i/10*Math.PI*2;
      box(lh, 0.04, 0.96, 0.04, darkSteel, Math.cos(a)*0.575, 4.99, Math.sin(a)*0.575).castShadow = false;
    }
    cyl(lh, 0.67, 0.67, 0.1, darkSteel, 0, 5.51, 0, 22);
    // 屋頂（紅）＋尖頂裝飾
    const roofL = new THREE.Mesh(new THREE.ConeGeometry(0.80, 0.56, 22), redMat); roofL.position.y = 5.84; roofL.castShadow = true; lh.add(roofL);
    const capBall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), brassMat); capBall.position.y = 6.15; lh.add(capBall);
    cyl(lh, 0.015, 0.022, 0.55, darkSteel, 0, 6.42, 0, 6);
    const capBall2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), brassMat); capBall2.position.y = 6.70; lh.add(capBall2);

    /* ---- 旋轉機構：大燈泡＋菲涅爾透鏡環＋反射板＋光束＋聚光燈 ---- */
    const lanternMat = new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffe2a0, emissiveIntensity: 2.4, roughness: 0.3 });
    const rotor = new THREE.Group(); rotor.position.y = 4.99; lh.add(rotor);
    cyl(rotor, 0.17, 0.22, 0.28, brassMat, 0, -0.44, 0, 14);
    cyl(rotor, 0.05, 0.07, 0.18, brassMat, 0, -0.22, 0, 10);
    const lampCore = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 14), lanternMat); lampCore.position.y = 0.05; rotor.add(lampCore);
    const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xfff0c4, transparent: true, opacity: 0.42, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide, emissive: 0xffd98a, emissiveIntensity: 0.85 });
    for(const [ly, lr] of [[-0.18, 0.26], [-0.02, 0.31], [0.14, 0.3], [0.29, 0.24]]){
      const lens = new THREE.Mesh(new THREE.TorusGeometry(lr, 0.03, 8, 26), lensMat); lens.rotation.x = Math.PI/2; lens.position.y = ly; lens.renderOrder = 5; rotor.add(lens);
    }
    for(const sgn of [1, -1]){
      const refl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.04), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe9b0).multiplyScalar(1.25) }));
      refl.position.set(0, 0.05, sgn * 0.33); refl.renderOrder = 4; rotor.add(refl);
    }
    // 容積光束（邊緣柔化、隨距離衰減、additive）
    const beamMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color(0xffe9b0) } },
      vertexShader: `
        varying float vAlong; varying vec3 vN; varying vec3 vV;
        void main(){
          vAlong = clamp(length(position) / 26.0, 0.0, 1.0);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float uOpacity; uniform vec3 uColor;
        varying float vAlong; varying vec3 vN; varying vec3 vV;
        void main(){
          float fade = pow(max(1.0 - vAlong, 0.0), 2.2) * smoothstep(0.0, 0.05, vAlong);
          float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
          gl_FragColor = vec4(uColor * (1.0 - 0.45 * vAlong), fade * edge * uOpacity * 0.5);
        }`
    });
    const beamGeo = new THREE.CylinderGeometry(0.16, 2.3, 26, 24, 1, true);
    beamGeo.translate(0, -13, 0); beamGeo.rotateX(-Math.PI/2);
    const beam1 = new THREE.Mesh(beamGeo, beamMat); beam1.renderOrder = 4; beam1.frustumCulled = false; rotor.add(beam1);
    const beam2 = new THREE.Mesh(beamGeo, beamMat); beam2.rotation.y = Math.PI; beam2.renderOrder = 4; beam2.frustumCulled = false; rotor.add(beam2);
    for(const sgn of [1, -1]){
      const sp = new THREE.SpotLight(0xffe6b0, 380, 90, 0.115, 0.9, 1.35);
      sp.position.set(0, 0, 0);
      const tg = new THREE.Object3D(); tg.position.set(0, -0.2, sgn * 24); rotor.add(tg);
      sp.target = tg; rotor.add(sp);
      registerLampLight(sp, 380);
    }
    /* ---- 港口出入口燈標（防波堤前後端紅／綠燈）：基座、燈柱、檢修門、踏釘、燈台、透鏡、護籠、燈罩、太陽能板 ---- */
    function makeHarborBeacon(x, z, color){
      const g = new THREE.Group(); g.position.set(x, 0.6, z); bw.add(g);
      const steel = mat(0x39444d, 0.5, 0.5), dark = mat(0x262f36, 0.6, 0.3);
      // 混凝土基座（兩層）
      ink(cyl(g, 0.30, 0.36, 0.24, mat(0x9aa1a4, 0.85), 0, 0.12, 0, 16));
      ink(cyl(g, 0.20, 0.24, 0.08, mat(0x8a9194, 0.85), 0, 0.28, 0, 16));
      // 鋼製微錐燈柱＋接環
      ink(cyl(g, 0.06, 0.095, 1.48, steel, 0, 1.06, 0, 14));
      for(const ry of [0.52, 1.16, 1.72]){
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.016, 6, 16), dark);
        band.rotation.x = Math.PI/2; band.position.y = ry; g.add(band);
      }
      // 檢修門板＋螺栓
      box(g, 0.03, 0.28, 0.11, dark, 0.082, 0.66, 0);
      for(const by of [0.56, 0.76]){
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), mat(0x9aa4ab, 0.4, 0.6));
        b.position.set(0.1, by, 0); g.add(b);
      }
      // 纜線管（沿燈柱）＋接線盒
      tubeBetween(g, new THREE.Vector3(0.04, 0.3, 0.07), new THREE.Vector3(0.04, 1.78, 0.07), 0.016, dark);
      ink(rbox(g, 0.14, 0.22, 0.12, 0.02, mat(0x5a646c, 0.5, 0.4), 0, 1.32, -0.13));
      // 踏釘（3 階，朝堤面走道）
      for(const ry of [0.74, 1.04, 1.34]){
        tubeBetween(g, new THREE.Vector3(0, ry, -0.085), new THREE.Vector3(0, ry, -0.19), 0.014, steel);
        tubeBetween(g, new THREE.Vector3(0, ry, -0.19), new THREE.Vector3(0.09, ry, -0.19), 0.014, steel);
      }
      // 燈台平板＋托架
      ink(box(g, 0.5, 0.045, 0.5, dark, 0, 1.82, 0));
      for(const a of [0, Math.PI/2, Math.PI, Math.PI*1.5]){
        tubeBetween(g, new THREE.Vector3(Math.cos(a)*0.07, 1.6, Math.sin(a)*0.07), new THREE.Vector3(Math.cos(a)*0.22, 1.8, Math.sin(a)*0.22), 0.016, steel);
      }
      // 燈籠底座
      ink(cyl(g, 0.18, 0.2, 0.12, dark, 0, 1.9, 0, 18));
      // 透鏡（發光本體）＋亮燈心＋菲涅爾環框
      const lensMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.2, roughness: 0.25 });
      cyl(g, 0.135, 0.15, 0.3, lensMat, 0, 2.1, 0, 18);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.55).multiplyScalar(1.4) }));
      core.position.y = 2.1; g.add(core);
      for(const ly of [2.0, 2.1, 2.2]){
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.013, 6, 22), dark);
        ring.rotation.x = Math.PI/2; ring.position.y = ly; g.add(ring);
      }
      // 護籠（4 支直立桿）
      for(let i=0;i<4;i++){
        const a = Math.PI/4 + i*Math.PI/2;
        tubeBetween(g, new THREE.Vector3(Math.cos(a)*0.185, 1.95, Math.sin(a)*0.185), new THREE.Vector3(Math.cos(a)*0.185, 2.32, Math.sin(a)*0.185), 0.014, dark);
      }
      // 外伸燈罩（遮陽帽）＋頂蓋＋避雷針
      ink(cyl(g, 0.07, 0.235, 0.13, dark, 0, 2.38, 0, 20));
      cyl(g, 0.12, 0.14, 0.05, steel, 0, 2.46, 0, 16);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), steel); cap.position.y = 2.5; g.add(cap);
      cyl(g, 0.012, 0.014, 0.34, steel, 0, 2.68, 0, 6);
      // 太陽能板（燈柱側掛、朝海面傾斜）＋支架
      const sp = box(g, 0.36, 0.02, 0.24, new THREE.MeshStandardMaterial({ color: 0x1b3a72, roughness: 0.3, metalness: 0.4 }), 0, 1.52, 0.21);
      sp.rotation.x = -0.5;
      box(g, 0.4, 0.026, 0.03, steel, 0, 1.47, 0.07).castShadow = false;
      // 名牌
      const nameTex = canvasTex(128, 64, (c,w,h)=>{
        c.fillStyle = '#e8e2c8'; c.fillRect(0,0,w,h);
        c.strokeStyle = '#5a646c'; c.lineWidth = 5; c.strokeRect(3,3,w-6,h-6);
        c.fillStyle = '#2a3a44'; c.font = '900 30px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(x > 40 ? 'YG-2' : 'YG-1', w/2, h/2 + 2);
      });
      planeMesh(g, 0.16, 0.08, new THREE.MeshToonMaterial({ map: nameTex, gradientMap: TOON_RAMP }), 0, 1.36, 0.063);
      // 實際燈光（夜晚亮）+ 同色光暈
      const pl = new THREE.PointLight(color, 3, 8, 2); pl.position.y = 2.1; g.add(pl); registerLampLight(pl, 3);
      const glow = addLightboxGlow(g, 0, 2.1, 0, 1.6, 1.6, 0.3);
      glow.material.color.setHex(color);
      return g;
    }
    makeHarborBeacon(67, 31, 0x30ff90);
    makeHarborBeacon(20.5, 31, 0xff4030);
    map.lighthouse = { lh, rotor, lanternMat, beamMat };
  }
  /* ---- 航標浮標：車削浮體＋色帶編號塗裝＋護圈、繫泊鏈、燈籠護籠、太陽能板、頂標 ---- */
  const buoys = [];
  const buoyDefs = [
    { x: -17, z: 16.5, main: '#c0392b', band: '#f4f4ef', num: '1', top: 'cone', lens: 0xff5a4a },
    { x: 8, z: 19.5, main: '#f2c230', band: '#1b1b1b', num: '2', top: 'x', lens: 0xffc24a },
    { x: 30, z: 17.5, main: '#1f8a4c', band: '#f4f4ef', num: '3', top: 'can', lens: 0x40ff8a },
  ];
  function makeBuoy(def){
    const bg = new THREE.Group();
    // 浮體塗裝貼圖：主色＋寬色帶＋水線深色＋編號（左右各一）
    const bodyTex = canvasTex(256, 256, (g,w,h)=>{
      g.fillStyle = def.main; g.fillRect(0,0,w,h);
      g.fillStyle = def.band; g.fillRect(0, h*0.30, w, h*0.24);
      g.fillStyle = 'rgba(0,0,0,0.30)'; g.fillRect(0, h*0.86, w, h*0.14); // 水線附近污損
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(0, h*0.08, w, 6);
      g.font = '900 44px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for(const cx of [w*0.25, w*0.75]){
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(def.num, cx + 2, h*0.42 + 2);
        g.fillStyle = def.band === '#1b1b1b' ? '#f2c230' : '#ffffff'; g.fillText(def.num, cx, h*0.42);
      }
    });
    const bodyMat = new THREE.MeshToonMaterial({ map: bodyTex, gradientMap: TOON_RAMP });
    const bodyPts = [[0.18,-0.22],[0.30,-0.16],[0.36,-0.04],[0.345,0.08],[0.27,0.2],[0.16,0.3],[0.13,0.36],[0.13,0.42]];
    const body = lathe(bg, bodyPts, bodyMat, 20);
    body.castShadow = true;
    // 橡膠護圈（防撞條）
    const strake = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.028, 8, 26), mat(0x22272c, 0.8));
    strake.rotation.x = Math.PI/2; strake.position.y = 0.015; bg.add(strake);
    // 頸環
    const neck = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.028, 8, 20), mat(0x39444d, 0.5, 0.5));
    neck.rotation.x = Math.PI/2; neck.position.y = 0.425; bg.add(neck);
    // 肩部提環 ×2
    for(const s of [-1, 1]){
      const lug = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.011, 6, 12, Math.PI), mat(0x8d979e, 0.4, 0.7));
      lug.position.set(s*0.24, 0.2, 0); lug.rotation.z = s > 0 ? -0.4 : Math.PI + 0.4; bg.add(lug);
    }
    // 底部繫泊眼＋垂鏈
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.02, 6, 14), mat(0x39444d, 0.5, 0.6));
    eye.position.y = -0.24; bg.add(eye);
    for(let i=0;i<4;i++){
      const link = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 6, 12), mat(0x4a545c, 0.55, 0.6));
      link.position.y = -0.31 - i*0.075; link.rotation.y = (i%2)*Math.PI/2; link.scale.set(1, 1.25, 1); bg.add(link);
    }
    // 燈籠護籠：4 支腳架＋上環＋交叉斜撐
    for(let i=0;i<4;i++){
      const a = Math.PI/4 + i*Math.PI/2;
      const lx = Math.cos(a)*0.115, lz = Math.sin(a)*0.115;
      tubeBetween(bg, new THREE.Vector3(lx, 0.44, lz), new THREE.Vector3(lx*0.82, 0.86, lz*0.82), 0.013, mat(0x39444d, 0.5, 0.5));
    }
    for(const [y, rr] of [[0.86, 0.098], [0.64, 0.112]]){
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.013, 6, 16), mat(0x39444d, 0.5, 0.5));
      ring.rotation.x = Math.PI/2; ring.position.y = y; bg.add(ring);
    }
    for(let i=0;i<4;i++){
      const a0 = Math.PI/4 + i*Math.PI/2, a1 = a0 + Math.PI/2;
      tubeBetween(bg, new THREE.Vector3(Math.cos(a0)*0.105, 0.5, Math.sin(a0)*0.105), new THREE.Vector3(Math.cos(a1)*0.1, 0.8, Math.sin(a1)*0.1), 0.008, mat(0x39444d, 0.5, 0.5));
    }
    // 燈籠（發光透鏡）＋上蓋＋太陽能板
    cyl(bg, 0.085, 0.1, 0.08, mat(0x2c353c, 0.6, 0.4), 0, 0.9, 0, 14);
    const lensMat = new THREE.MeshStandardMaterial({ color: def.lens, emissive: def.lens, emissiveIntensity: 1.6, roughness: 0.3 });
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), lensMat);
    lens.position.y = 0.965; lens.scale.set(1, 0.85, 1); bg.add(lens);
    cyl(bg, 0.09, 0.09, 0.035, mat(0x2c353c, 0.6, 0.4), 0, 1.035, 0, 14);
    const panel = box(bg, 0.2, 0.018, 0.13, new THREE.MeshStandardMaterial({ color: 0x1b3a72, roughness: 0.3, metalness: 0.4 }), 0, 1.075, 0);
    panel.rotation.x = 0.25;
    box(bg, 0.22, 0.02, 0.03, mat(0x9aa4ab, 0.4, 0.6), 0, 1.063, -0.065).rotation.x = 0.25;
    // 頂標（依浮標種類）：紅錐、黃 X 交叉、綠圓筒
    cyl(bg, 0.012, 0.014, 0.16, mat(0x39444d, 0.5, 0.5), 0, 1.14, 0, 6);
    if(def.top === 'cone'){
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 16), mat(0xc0392b, 0.55));
      c.position.y = 1.33; c.castShadow = true; bg.add(c);
    } else if(def.top === 'x'){
      for(const s of [-1, 1]){
        const b = box(bg, 0.28, 0.05, 0.03, mat(0xf2c230, 0.55), 0, 1.28, 0);
        b.rotation.z = s * 0.7;
      }
    } else {
      const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.18, 14), mat(0x1f8a4c, 0.55));
      c2.position.y = 1.31; c2.castShadow = true; bg.add(c2);
    }
    return bg;
  }
  for(const def of buoyDefs){
    const bg = makeBuoy(def); G.add(bg);
    bg.scale.setScalar(1.12);
    buoys.push({ g: bg, x: def.x, z: def.z, phase: rand()*6 });
  }

  /* ---- 港邊靜態小品：漁網 / 漁簍 / 木箱 ---- */
  for(let i=0;i<3;i++){
    const pile = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + i*0.08, 1), mat(0x5f6b4a, 0.95));
    pile.position.set(-25.2 + i*0.5, 0.25, 6.0 - i*0.25); pile.scale.y = 0.5; pile.castShadow = true; G.add(pile);
  }
  col(-25.6, 5.4, -23.6, 6.4);
  for(let i=0;i<4;i++) ink(rbox(G, 0.9, 0.55, 0.7, 0.04, mat(0x8a6f4a, 0.9), 24.6 + (i%2)*1.0, 0.28 + Math.floor(i/2)*0.56, -7.2, (rand()-0.5)*0.2));
  col(24.0, -7.7, 26.2, -6.6);

  /* ---- 動態道具 ---- */
  addDynamic(map, makeTrashBin('一般垃圾', 0x2f6f4f), 'bin', -2.8, -8.1, 0.4);
  addDynamic(map, makeTrashBin('資源回收', 0x2456a6), 'bin', 2.9, -8.15, -0.2);
  addDynamic(map, makeTrashBin('紙類', 0xb03a2e), 'bin', 9.4, -7.2, 0.9);
  addDynamic(map, makeCone(), 'cone', -6.2, 4.6, 0.7);
  addDynamic(map, makeCone(), 'cone', 10.8, 4.1, 2.1);
  addDynamic(map, makeCardboard(), 'box', 5.2, -8.2, 0.3);
  addDynamic(map, makeFishCrate(0x1f6fb2), 'crate', -20.6, -7.4, 0.3);
  addDynamic(map, makeFishCrate(0x2d8a5a), 'crate', -19.7, -7.1, -0.25);
  addDynamic(map, makeFishCrate(0xd86a1f), 'crate', -20.2, -6.7, 0.5);
  addDynamic(map, makeFishCrate(0xd86a1f), 'crate', 26.0, -6.0, 0.5);
  addDynamic(map, makeStyrofoam(), 'foam', 10.7, 8.15, 0.4);
  addDynamic(map, makeStyrofoam(), 'foam', -6.3, 8.15, -0.5);

  /* ---- 環境 hook：海面顏色與燈光倒影 / 霧 ---- */
  let seaTime = 0;
  envHooks.push((e, dt)=>{
    seaTime += dt;
    seaUniforms.uTime.value = seaTime;
    seaUniforms.uRain.value = env.weatherAmt;
    seaUniforms.uDeep.value.copy(e.seaDeep);
    seaUniforms.uShallow.value.copy(e.seaShallow);
    seaUniforms.uZenith.value.copy(e.skyTop);
    seaUniforms.uHorizon.value.copy(e.skyHorizon);
    seaUniforms.uFogColor.value.copy(e.fogColor);
    seaUniforms.uFogDensity.value = e.fogDensity;
    seaUniforms.uSpec.value = e.seaSpec * (0.45 + 0.55 * env.weatherAmt);
    seaUniforms.uLightScale.value = 0.08 + 0.92 * e.lamp;
    if(map.lighthouse){
      map.lighthouse.beamMat.uniforms.uOpacity.value = 0.95 * e.lamp;
      map.lighthouse.lanternMat.emissiveIntensity = 0.4 + 2.4 * e.lamp;
    }
  });

  /* ---- 每幀更新：電車、漁船、纜繩、浮標、燈塔 ---- */
  const _wp = new THREE.Vector3();
  map.update = (dt, t)=>{
    map.railway.update(dt, t);
    for(const b of boats){
      const h = waveHeightJS(b.x, b.z, t);
      const g = waveGradJS(b.x, b.z, t);
      const fwdX = Math.sin(b.heading), fwdZ = Math.cos(b.heading);
      const rightX = Math.cos(b.heading), rightZ = -Math.sin(b.heading);
      const pitch = (g.gx * fwdX + g.gz * fwdZ) * 0.85;
      const roll = (g.gx * rightX + g.gz * rightZ) * 1.0;
      b.root.position.y = WATER_Y + h * 0.72;
      b.bob.position.y = BOAT_FLOAT_Y + Math.sin(t * 0.9 + b.phase) * 0.02;
      b.bob.rotation.x = -pitch + Math.sin(t * 0.8 + b.phase) * 0.006;
      b.bob.rotation.z = roll + Math.sin(t * 1.1 + b.phase * 1.3) * 0.009;
      b.bob.rotation.y = Math.sin(t * 0.35 + b.phase) * 0.014;
      if(b.radar) b.radar.rotation.y = t * 2.2;
      b.bob.updateWorldMatrix(true, false);
    }
    for(const r of ropes){
      const a = r.bollard;
      r.boat.bob.localToWorld(_wp.copy(r.local));
      const arr = r.line.geometry.attributes.position.array;
      arr[0] = a.x; arr[1] = a.y; arr[2] = a.z;
      arr[3] = (a.x + _wp.x)/2; arr[4] = (a.y + _wp.y)/2 - 0.16; arr[5] = (a.z + _wp.z)/2;
      arr[6] = _wp.x; arr[7] = _wp.y; arr[8] = _wp.z;
      r.line.geometry.attributes.position.needsUpdate = true;
    }
    for(const b of buoys){
      const h = waveHeightJS(b.x, b.z, t);
      const g = waveGradJS(b.x, b.z, t);
      b.g.position.set(b.x, WATER_Y + h * 0.9, b.z);
      b.g.rotation.x = g.gz * 2.2 + Math.sin(t * 1.3 + b.phase) * 0.05;
      b.g.rotation.z = -g.gx * 2.2 + Math.cos(t * 1.1 + b.phase) * 0.05;
    }
    if(map.lighthouse) map.lighthouse.rotor.rotation.y = t * 0.55;
    if(map.dockSkiff){
      const sk = map.dockSkiff;
      const h = waveHeightJS(21.75, 25.4, t);
      sk.position.y = WATER_Y + 0.32 + h * 0.7 + Math.sin(t * 1.2) * 0.012;
      sk.rotation.z = Math.sin(t * 1.15) * 0.05 + Math.cos(t * 0.85) * 0.02;
      sk.rotation.x = Math.cos(t * 0.95) * 0.035;
    }
    for(const b of boats) b.flag.rotation.y = Math.sin(t * 3.0 + b.phase) * 0.35;
  };

  map.spawn = { x: 0, z: 1.4, yaw: Math.PI };
  map.view = { pos: [44, 32, 66], target: [14, 1, 20] };
  map.camOffset = [7.1, 4.4, 8.2];
  map.clamp = (p)=>{
    p.x = clamp(p.x, -29.4, 29.4);
    p.z = Math.max(p.z, -18.4);
    const onPierX = p.x > 20.85 && p.x < 23.75;
    if(p.z > 8.25 && !onPierX) p.z = 8.25;
    if(p.z > 8.25){
      p.x = clamp(p.x, 21.0, 23.6);
      p.z = Math.min(p.z, 15.4);
    }
  };
  return map;
}
