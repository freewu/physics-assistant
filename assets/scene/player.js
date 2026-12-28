/* 播放器：three.js 场景管理、轨道相机、Flutter postMessage 通信 */
(function () {
  'use strict';
  const THREE = window.THREE;
  const P = window.PHYS;
  const stage = document.getElementById('stage');
  const statusEl = document.getElementById('status');

  let renderer, scene, camera, root;
  let current = null;
  let sceneKey = null;
  let params = {};
  let playing = true;
  let simTime = 0;
  let lastTs = performance.now();
  let lastPost = 0;
  let lastValues = null;

  // 相机轨道参数
  const orbit = { theta: 0.68, phi: 1.12, radius: 12, target: new THREE.Vector3(0, 1.2, 0) };
  let dragging = false, dragButton = 0, lastX = 0, lastY = 0;

  function init() {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(stage.clientWidth || window.innerWidth, stage.clientHeight || window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0x080d18, 1);
    stage.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x080d18, 22, 46);
    camera = new THREE.PerspectiveCamera(45, (stage.clientWidth || 1) / (stage.clientHeight || 1), 0.1, 200);

    const hemi = new THREE.HemisphereLight(0xdfefff, 0x1b2540, 1.05);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 1.25);
    dir.position.set(8, 14, 9);
    scene.add(dir);
    const fill = new THREE.DirectionalLight(0x6ea8ff, 0.55);
    fill.position.set(-9, 6, -7);
    scene.add(fill);

    const grid = new THREE.GridHelper(40, 40, 0x2c3d58, 0x1b2739);
    grid.position.y = -0.02;
    scene.add(grid);

    root = new THREE.Group();
    scene.add(root);

    bindPointer();
    window.addEventListener('resize', resize);
    window.addEventListener('message', onMessage);
    animate(performance.now());
    post({ type: 'ready' });
  }

  function resize() {
    const w = stage.clientWidth || window.innerWidth;
    const h = stage.clientHeight || window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }

  function bindPointer() {
    const el = renderer.domElement;
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('pointerdown', function (e) {
      dragging = true;
      dragButton = e.button;
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointerup', function (e) {
      dragging = false;
      try { el.releasePointerCapture(e.pointerId); } catch (err) {}
    });
    el.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      if (dragButton === 2) {
        const scale = orbit.radius * 0.0016;
        camera.getWorldDirection(new THREE.Vector3());
        const right = new THREE.Vector3().crossVectors(camera.up, camera.getWorldDirection(new THREE.Vector3())).normalize();
        orbit.target.addScaledVector(right, dx * scale);
        orbit.target.y += dy * scale;
      } else {
        orbit.theta -= dx * 0.0075;
        orbit.phi = Math.max(0.18, Math.min(1.52, orbit.phi - dy * 0.0075));
      }
    });
    el.addEventListener('wheel', function (e) {
      e.preventDefault();
      orbit.radius = Math.max(4, Math.min(38, orbit.radius * (1 + (e.deltaY > 0 ? 0.09 : -0.09))));
    }, { passive: false });
  }

  function updateCamera() {
    const sp = Math.sin(orbit.phi);
    camera.position.set(
      orbit.target.x + orbit.radius * sp * Math.sin(orbit.theta),
      orbit.target.y + orbit.radius * Math.cos(orbit.phi),
      orbit.target.z + orbit.radius * sp * Math.cos(orbit.theta)
    );
    camera.lookAt(orbit.target);
  }

  function post(msg) {
    msg.source = 'physics-scene';
    try { window.parent.postMessage(msg, '*'); } catch (err) {}
  }

  function showError(message) {
    statusEl.classList.remove('hidden');
    statusEl.textContent = message;
  }

  function clearRoot() {
    while (root.children.length) {
      const child = root.children.pop();
      root.remove(child);
      child.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
          else { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
        }
      });
    }
  }

  function loadScene(key, p) {
    const builder = window.PHYSICS_SCENES[key];
    sceneKey = key;
    params = p || {};
    simTime = 0;
    lastValues = null;
    clearRoot();
    current = null;
    if (!builder) {
      showError('场景「' + key + '」尚未实现');
      return;
    }
    try {
      const api = makeCtx();
      current = builder(api);
      statusEl.classList.add('hidden');
    } catch (err) {
      console.error(err);
      showError('场景加载失败：' + (err && err.message ? err.message : err));
      return;
    }
    postTelemetry(true);
  }

  function makeCtx() {
    const ctx = {
      THREE: THREE,
      COL: P.COL,
      M: P.M,
      root: root,
      label: P.label,
      arrow: P.arrow,
      placeArrow: P.placeArrow,
      spring: P.spring,
      wire: P.wire,
      lineSeg: P.lineSeg,
      tank: P.tank,
      deg: P.deg,
      rad: P.rad,
      rng: P.rng,
      add: function () {
        for (let i = 0; i < arguments.length; i++) root.add(arguments[i]);
        return arguments[0];
      },
    };
    return ctx;
  }

  function onMessage(ev) {
    let data = ev.data;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch (err) { return; }
    }
    if (!data || typeof data !== 'object') return;
    if (data.type === 'init') {
      if (data.params) params = data.params;
      if (data.scene) loadScene(data.scene, params);
      if (typeof data.playing === 'boolean') playing = data.playing;
    } else if (data.type === 'params') {
      params = Object.assign({}, params, data.params || {});
      postTelemetry(true);
    } else if (data.type === 'action') {
      if (data.action === 'play') playing = true;
      else if (data.action === 'pause') playing = false;
      else if (data.action === 'reset') { simTime = 0; postTelemetry(true); }
      else if (data.action === 'toggle') playing = !playing;
    }
  }

  function postTelemetry(force) {
    if (!current) return;
    const now = performance.now();
    if (!force && now - lastPost < 120) return;
    lastPost = now;
    let values;
    try {
      values = current.frame(params, simTime, 1 / 60);
    } catch (err) {
      console.error(err);
      return;
    }
    if (!values) values = {};
    lastValues = values;
    post({ type: 'telemetry', values: values, time: simTime });
  }

  function animate(ts) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    if (playing) simTime += dt;
    updateCamera();
    if (current) {
      let values;
      try {
        values = current.frame(params, simTime, dt);
        if (values) lastValues = values;
      } catch (err) {
        console.error(err);
      }
      const now = performance.now();
      if (now - lastPost > 110) {
        lastPost = now;
        if (lastValues) post({ type: 'telemetry', values: lastValues, time: simTime });
      }
    }
    renderer.render(scene, camera);
  }

  init();
})();
