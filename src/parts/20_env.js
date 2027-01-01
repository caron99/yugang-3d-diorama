/* ============================= 環境系統（時段 × 天氣） ============================= */
const ENV_MODES = {
  day: {
    skyTop: 0x2f6bb0, skyHorizon: 0xcfe2f0, fogColor: 0xc3d7e6, fogDensity: 0.0036,
    hemiSky: 0xdcecf8, hemiGround: 0x6c7566, hemiInt: 0.9,
    sunColor: 0xfff3de, sunInt: 2.5, sunPos: [-16, 22, 12],
    exposure: 0.95, bloom: 0.08, interior: 0.22, sign: 0.35, lamp: 0.0, glass: 0.1,
    reflector: 0x99a9b4, cloud: 0.9, stars: 0.0,
    seaDeep: 0x0d3340, seaShallow: 0x1e5f6b, seaSpec: 0.8,
  },
  dusk: {
    skyTop: 0x2c2f66, skyHorizon: 0xff9560, fogColor: 0xa86c6a, fogDensity: 0.0062,
    hemiSky: 0xe0a070, hemiGround: 0x3c3038, hemiInt: 0.72,
    sunColor: 0xff9350, sunInt: 2.0, sunPos: [-24, 3.2, 4],
    exposure: 1.02, bloom: 0.32, interior: 0.7, sign: 0.9, lamp: 0.45, glass: 0.13,
    reflector: 0x8a6c5c, cloud: 0.4, stars: 0.25,
    seaDeep: 0x14243c, seaShallow: 0x5a4458, seaSpec: 1.1,
  },
  night: {
    skyTop: 0x040c1a, skyHorizon: 0x102a44, fogColor: 0x0b1a2c, fogDensity: 0.0105,
    hemiSky: 0x7ba2cf, hemiGround: 0x131c26, hemiInt: 0.62,
    sunColor: 0xa6bfe4, sunInt: 0.72, sunPos: [-12, 20, 8],
    exposure: 1.05, bloom: 0.34, interior: 1.0, sign: 1.0, lamp: 1.0, glass: 0.17,
    reflector: 0x4a5764, cloud: 0.06, stars: 1.0,
    seaDeep: 0x082230, seaShallow: 0x123c4c, seaSpec: 1.3,
  },
};
const env = { mode: 'day', weather: 'clear', weatherAmt: 0 };

function cloneEnv(m){
  const o = {};
  for(const k in m) o[k] = (m[k] instanceof THREE.Color) ? m[k].clone() : Array.isArray(m[k]) ? new THREE.Vector3(...m[k]) : m[k];
  return o;
}
function buildEnvState(mode){
  const m = ENV_MODES[mode];
  return {
    skyTop: new THREE.Color(m.skyTop), skyHorizon: new THREE.Color(m.skyHorizon),
    fogColor: new THREE.Color(m.fogColor), fogDensity: m.fogDensity,
    hemiSky: new THREE.Color(m.hemiSky), hemiGround: new THREE.Color(m.hemiGround), hemiInt: m.hemiInt,
    sunColor: new THREE.Color(m.sunColor), sunInt: m.sunInt, sunPos: new THREE.Vector3(...m.sunPos),
    exposure: m.exposure, bloom: m.bloom, interior: m.interior, sign: m.sign, lamp: m.lamp,
    glass: m.glass, reflector: new THREE.Color(m.reflector), cloud: m.cloud, stars: m.stars,
    seaDeep: new THREE.Color(m.seaDeep), seaShallow: new THREE.Color(m.seaShallow), seaSpec: m.seaSpec,
  };
}
const envCur = buildEnvState('day');
const envTgt = buildEnvState('day');
const _graySky = new THREE.Color(0x7f909c), _grayHor = new THREE.Color(0xa9b6c0);
const _duskGray = new THREE.Color(0x9a8792);

function updateEnvTargets(){
  const t = cloneEnv(envCur); // 保留結構
  const src = buildEnvState(env.mode);
  for(const k in src) envTgt[k] = (src[k] instanceof THREE.Color) ? src[k].clone() : (src[k] instanceof THREE.Vector3) ? src[k].clone() : src[k];
  if(env.weather === 'rain'){
    if(env.mode === 'day'){
      envTgt.skyTop.lerp(_graySky, 0.55); envTgt.skyHorizon.lerp(_grayHor, 0.5);
      envTgt.fogColor.lerp(_grayHor, 0.45); envTgt.fogDensity += 0.0035;
      envTgt.sunInt *= 0.42; envTgt.hemiInt *= 0.82; envTgt.cloud = Math.max(envTgt.cloud, 1.0);
    } else if(env.mode === 'dusk'){
      envTgt.skyHorizon.lerp(_duskGray, 0.32); envTgt.fogDensity += 0.003;
      envTgt.sunInt *= 0.55; envTgt.cloud = 0.55;
    } else {
      envTgt.fogDensity += 0.0032; envTgt.cloud = 0.1;
    }
  }
  void t;
}
updateEnvTargets();

/* 天空穹頂（漸層 + 星空 + 日/月盤） */
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: {
    uTop: { value: new THREE.Color(0x030915) }, uHorizon: { value: new THREE.Color(0x0d2236) },
    uSunDir: { value: new THREE.Vector3(-0.5, 0.8, 0.3) }, uSunColor: { value: new THREE.Color(0x9fb9e0) },
    uStars: { value: 1.0 }, uTime: { value: 0 }
  },
  vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    varying vec3 vDir;
    uniform vec3 uTop, uHorizon, uSunDir, uSunColor; uniform float uStars, uTime;
    float hash13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
    void main(){
      vec3 d = normalize(vDir);
      float h = clamp(d.y, 0.0, 1.0);
      vec3 col = mix(uHorizon, uTop, pow(h, 0.55));
      vec3 sd = normalize(uSunDir);
      float s = max(dot(d, sd), 0.0);
      col += uSunColor * (pow(s, 1200.0) * 3.0 + pow(s, 28.0) * 0.30);
      if(uStars > 0.01 && d.y > 0.04){
        vec3 g = d * 170.0;
        vec3 cell = floor(g);
        float hs = hash13(cell);
        float sd = smoothstep(0.26, 0.0, length(fract(g) - 0.5));
        float tw = 0.65 + 0.35 * sin(uTime * 2.2 + hs * 50.0);
        col += vec3(0.85, 0.92, 1.0) * step(0.9935, hs) * sd * tw * uStars * smoothstep(0.04, 0.28, d.y);
      }
      col = mix(col, uHorizon * 0.55, smoothstep(0.0, -0.25, d.y));
      gl_FragColor = vec4(col, 1.0);
    }`
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), skyMat);
skyDome.frustumCulled = false; skyDome.renderOrder = -10;
scene.add(skyDome);

/* 雲層 */
const cloudTex = canvasTex(512, 256, (g,w,h)=>{
  g.clearRect(0,0,w,h);
  for(let i=0;i<28;i++){
    const x = 60+rand()*(w-120), y = 70+rand()*(h-120), r = 26+rand()*56;
    const gr = g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,'rgba(255,255,255,0.5)'); gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill();
  }
});
const cloudMat = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0, depthWrite: false, fog: false });
for(let i=0;i<10;i++){
  const s = new THREE.Sprite(cloudMat);
  const a = (i/10)*Math.PI*2 + rand()*0.4;
  s.position.set(Math.cos(a)*(50+rand()*22), 30+rand()*12, Math.sin(a)*(50+rand()*22));
  s.scale.set(24+rand()*14, 8+rand()*4, 1);
  scene.add(s);
}

const _sunDir = new THREE.Vector3();
const _cloudCol = new THREE.Color();
function applyEnv(dt){
  const k = 1 - Math.exp(-2.4 * dt);
  for(const key of ['fogDensity','hemiInt','sunInt','exposure','bloom','interior','sign','lamp','glass','cloud','stars','seaSpec'])
    envCur[key] += (envTgt[key] - envCur[key]) * k;
  for(const key of ['skyTop','skyHorizon','fogColor','hemiSky','hemiGround','sunColor','reflector','seaDeep','seaShallow'])
    envCur[key].lerp(envTgt[key], k);
  envCur.sunPos.lerp(envTgt.sunPos, k);
  env.weatherAmt = damp(env.weatherAmt, env.weather === 'rain' ? 1 : 0, 2.0, dt);
  const wet = env.weatherAmt;

  scene.fog.color.copy(envCur.fogColor);
  scene.fog.density = envCur.fogDensity;
  hemi.color.copy(envCur.hemiSky); hemi.groundColor.copy(envCur.hemiGround); hemi.intensity = envCur.hemiInt;
  sunLight.color.copy(envCur.sunColor); sunLight.intensity = envCur.sunInt; sunLight.position.copy(envCur.sunPos);
  renderer.toneMappingExposure = envCur.exposure;
  bloomPass.strength = envCur.bloom;
  for(const e of interiorLights) e.light.intensity = e.base * envCur.interior;
  for(const e of lampLights) e.light.intensity = e.base * envCur.lamp;
  for(const e of emissiveMats) e.mat.emissiveIntensity = e.base * envCur.sign;
  glassMat.opacity = envCur.glass;
  if(reflectorRef){
    _cloudCol.copy(envCur.reflector).multiplyScalar(0.32 + 0.68 * wet);
    reflectorRef.material.uniforms.color.value.copy(_cloudCol);
  }
  for(const o of wetOverlays) o.mat.opacity = lerp(o.dry, o.base, wet);
  cloudMat.opacity = envCur.cloud * 0.8;
  cloudMat.color.copy(envCur.skyHorizon).lerp(new THREE.Color(0xffffff), 0.55);
  skyMat.uniforms.uTop.value.copy(envCur.skyTop);
  skyMat.uniforms.uHorizon.value.copy(envCur.skyHorizon);
  skyMat.uniforms.uSunColor.value.copy(envCur.sunColor);
  skyMat.uniforms.uStars.value = envCur.stars;
  _sunDir.copy(envCur.sunPos).normalize();
  skyMat.uniforms.uSunDir.value.copy(_sunDir);
  skyMat.uniforms.uTime.value += dt;
  skyDome.position.copy(camera.position);
  for(const hook of envHooks) hook(envCur, dt);
}
