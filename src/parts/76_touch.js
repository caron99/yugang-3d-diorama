/* ============================= 行動裝置觸控：虛擬搖桿移動＋升降按鈕 ============================= */
const touchInput = { x: 0, y: 0, up: 0 };
(function initTouchCtl(){
  const pad = document.getElementById('joyPad'), knob = document.getElementById('joyKnob');
  const bUp = document.getElementById('btnUp'), bDown = document.getElementById('btnDown');
  const markTouch = ()=>{ document.body.classList.add('touch'); };
  // 觸控裝置或混合型筆電：第一次觸碰即顯示虛擬搖桿；pointer: coarse 直接顯示
  window.addEventListener('touchstart', markTouch, { once: true, passive: true });
  if(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
  if(!pad || !knob) return;
  let pid = null, cx = 0, cy = 0, R = 42;
  const setKnob = (dx, dy)=>{ knob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)'; };
  const updateFromEvent = (e)=>{
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const len = Math.hypot(dx, dy);
    if(len > R){ dx = dx / len * R; dy = dy / len * R; }
    setKnob(dx, dy);
    touchInput.x = dx / R;
    touchInput.y = -dy / R;
  };
  pad.addEventListener('pointerdown', (e)=>{
    e.preventDefault();
    if(pid !== null) return;
    pid = e.pointerId;
    try { pad.setPointerCapture(pid); } catch(err){}
    const r = pad.getBoundingClientRect();
    cx = r.left + r.width / 2; cy = r.top + r.height / 2;
    R = Math.max(24, r.width * 0.34);
    updateFromEvent(e);
    document.body.classList.add('touch');
  });
  pad.addEventListener('pointermove', (e)=>{ if(e.pointerId !== pid) return; e.preventDefault(); updateFromEvent(e); });
  const endPad = (e)=>{
    if(e.pointerId !== pid) return;
    pid = null; touchInput.x = 0; touchInput.y = 0; setKnob(0, 0);
    try { pad.releasePointerCapture(e.pointerId); } catch(err){}
  };
  pad.addEventListener('pointerup', endPad);
  pad.addEventListener('pointercancel', endPad);
  pad.addEventListener('lostpointercapture', (e)=>{
    if(e.pointerId === pid){ pid = null; touchInput.x = 0; touchInput.y = 0; setKnob(0, 0); }
  });
  // 上升／下降按鈕（可同時按住；pointer capture 確保手指滑出按鈕仍正確放開）
  const hold = (btn, val)=>{
    if(!btn) return;
    const down = (e)=>{
      e.preventDefault();
      if(btn.classList.contains('active')) return;
      touchInput.up = clamp(touchInput.up + val, -1, 1);
      btn.classList.add('active');
      try { btn.setPointerCapture(e.pointerId); } catch(err){}
      document.body.classList.add('touch');
    };
    const up = ()=>{
      if(!btn.classList.contains('active')) return;
      touchInput.up = clamp(touchInput.up - val, -1, 1);
      btn.classList.remove('active');
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('lostpointercapture', up);
  };
  hold(bUp, 1);
  hold(bDown, -1);
})();
