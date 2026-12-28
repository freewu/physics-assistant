/* three.js 场景公共引擎：配色、几何辅助、标签、箭头、弹簧 */
(function () {
  'use strict';
  const THREE = window.THREE;
  const UP = new THREE.Vector3(0, 1, 0);

  const COL = {
    bg: 0x080d18,
    blue: 0x4c8dff,
    cyan: 0x22d3ee,
    green: 0x34d399,
    orange: 0xff8a4c,
    red: 0xff6b6b,
    yellow: 0xfbbf24,
    purple: 0xc084fc,
    pink: 0xf472b6,
    gray: 0x94a3b8,
    dark: 0x1e293b,
    glass: 0xbfe0ff,
    water: 0x38bdf8,
    wood: 0xc08a5a,
    metal: 0x9ca3af,
    black: 0x0f172a,
    white: 0xf8fafc,
    skin: 0xffd7b0,
  };

  function mat(color, opts) {
    return new THREE.MeshStandardMaterial(Object.assign({
      color: color,
      roughness: 0.45,
      metalness: 0.12,
    }, opts || {}));
  }

  const M = {
    mat: mat,
    box: function (w, h, d, color, opts) {
      var o = Object.assign({}, opts || {});
      var material = mat(color, o.mat || {});
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    },
    cyl: function (rt, rb, h, color, opts) {
      var o = Object.assign({}, opts || {});
      var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 32), mat(color, o.mat || {}));
      return m;
    },
    sph: function (r, color, opts) {
      var o = Object.assign({}, opts || {});
      var m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 24, o.seg2 || 18), mat(color, o.mat || {}));
      return m;
    },
    plane: function (w, h, color, opts) {
      var o = Object.assign({}, opts || {});
      var material = mat(color, Object.assign({ side: THREE.DoubleSide }, o.mat || {}));
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, o.sx || 1, o.sy || 1), material);
      return m;
    },
    torus: function (r, tube, color, opts) {
      var o = Object.assign({}, opts || {});
      return new THREE.Mesh(new THREE.TorusGeometry(r, tube, 16, o.seg || 40), mat(color, o.mat || {}));
    },
    cone: function (r, h, color, opts) {
      var o = Object.assign({}, opts || {});
      return new THREE.Mesh(new THREE.ConeGeometry(r, h, o.seg || 32), mat(color, o.mat || {}));
    },
    glass: function () {
      return mat(COL.glass, { transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.0, depthWrite: false });
    },
    water: function () {
      return mat(COL.water, { transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.05, depthWrite: false });
    },
    at: function (m, x, y, z) {
      m.position.set(x || 0, y || 0, z || 0);
      return m;
    },
    rot: function (m, x, y, z) {
      m.rotation.set(x || 0, y || 0, z || 0);
      return m;
    },
  };

  // ---- 中文标签（canvas 贴图 Sprite）----
  function label(text, colorCss, size) {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    var g = canvas.getContext('2d');
    g.clearRect(0, 0, 512, 128);
    g.font = 'bold 60px "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 10;
    g.strokeStyle = 'rgba(4,10,22,0.82)';
    g.strokeText(text, 256, 64);
    g.fillStyle = colorCss || '#dbeafe';
    g.fillText(text, 256, 64);
    var tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    var sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    var s = size || 0.6;
    sprite.scale.set(s * 4, s, 1);
    sprite.renderOrder = 999;
    return sprite;
  }

  // ---- 箭头（沿 +Y 方向，长度 1）----
  function arrow(color, radius) {
    var g = new THREE.Group();
    var r = radius || 0.035;
    var shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.8, 12), mat(color, { emissive: color, emissiveIntensity: 0.25 }));
    shaft.position.y = 0.4;
    var head = new THREE.Mesh(new THREE.ConeGeometry(r * 2.4, 0.25, 16), mat(color, { emissive: color, emissiveIntensity: 0.25 }));
    head.position.y = 0.92;
    g.add(shaft);
    g.add(head);
    return g;
  }

  var _v = new THREE.Vector3();
  function placeArrow(obj, ox, oy, oz, dx, dy, dz, len) {
    _v.set(dx, dy, dz);
    if (_v.lengthSq() < 1e-12) _v.set(0, 1, 0);
    _v.normalize();
    obj.position.set(ox, oy, oz);
    obj.quaternion.setFromUnitVectors(UP, _v);
    var l = Math.max(0.001, len || 1);
    obj.scale.set(Math.min(1, 0.6 + l * 0.2), l, Math.min(1, 0.6 + l * 0.2));
  }

  // ---- 弹簧（沿 +Y 方向，总长 1 单位，可设置圈数）----
  function spring(color, coils) {
    var pts = [];
    var n = (coils || 10) * 32;
    for (var i = 0; i <= n; i++) {
      var t = i / n;
      var a = t * (coils || 10) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.14, t, Math.sin(a) * 0.14));
    }
    var curve = new THREE.CatmullRomCurve3(pts);
    var geo = new THREE.TubeGeometry(curve, n, 0.022, 6, false);
    return new THREE.Mesh(geo, mat(color, { metalness: 0.6, roughness: 0.3 }));
  }

  // ---- 导线 ----
  function wire(points, color, radius) {
    var curve = new THREE.CatmullRomCurve3(points.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
    var geo = new THREE.TubeGeometry(curve, points.length * 12, radius || 0.025, 8, false);
    return new THREE.Mesh(geo, mat(color || COL.orange, { roughness: 0.5 }));
  }

  // ---- 直线（用于光线、磁感线）----
  function lineSeg(points, color, opacity, dashed) {
    var geo = new THREE.BufferGeometry().setFromPoints(points.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
    var matOpt = { color: color, transparent: opacity !== undefined, opacity: opacity === undefined ? 1 : opacity };
    var line = new THREE.Line(geo, new THREE.LineBasicMaterial(matOpt));
    return line;
  }

  // ---- 带顶盖的容器（透明玻璃槽/烧杯）----
  function tank(w, h, d, color) {
    var g = new THREE.Group();
    var bottom = M.box(w, 0.06, d, color || 0x64748b);
    bottom.position.y = 0.03;
    g.add(bottom);
    var wallMat = { color: 0x9fc9ff, transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false };
    var t = 0.06;
    var sideL = M.box(t, h, d, 0x9fc9ff, { mat: wallMat });
    sideL.position.set(-w / 2, h / 2, 0);
    var sideR = sideL.clone();
    sideR.position.x = w / 2;
    var sideB = M.box(w, h, t, 0x9fc9ff, { mat: wallMat });
    sideB.position.set(0, h / 2, -d / 2);
    var sideF = sideB.clone();
    sideF.position.z = d / 2;
    g.add(sideL, sideR, sideB, sideF);
    return g;
  }

  // ---- 辅助：向量角度 ----
  function deg(r) { return r * 180 / Math.PI; }
  function rad(d) { return d * Math.PI / 180; }

  // ---- 简单确定性随机 ----
  function rng(seed) {
    var s = seed || 1;
    return function () {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }

  window.PHYS = {
    COL: COL,
    M: M,
    label: label,
    arrow: arrow,
    placeArrow: placeArrow,
    spring: spring,
    wire: wire,
    lineSeg: lineSeg,
    tank: tank,
    deg: deg,
    rad: rad,
    rng: rng,
  };
  window.PHYSICS_SCENES = {};
})();
