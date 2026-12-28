/* 光学 · 14 组 3D 场景 */
(function () {
  'use strict';
  const S = window.PHYSICS_SCENES;
  const P = window.PHYS;
  const C = P.COL;
  const M = P.M;
  function reg(k, fn) { S[k] = fn; }
  function num(p, k, d) { const v = Number(p[k]); return isFinite(v) ? v : d; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function d2r(d) { return d * Math.PI / 180; }
  function r2d(r) { return r * 180 / Math.PI; }
  const RAD = Math.PI / 180;

  function bench(ctx, mat) {
    const b = M.box(9, 0.14, 0.6, mat || 0x16233a); b.position.set(0, 0.08, 0); ctx.add(b);
    return b;
  }
  function setRay(seg, a, b) {
    seg.geometry.dispose();
    seg.geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a[0], a[1], a[2] || 0), new THREE.Vector3(b[0], b[1], b[2] || 0)]);
  }
  function ray(color, r) { const l = P.lineSeg([[0, 0, 0], [1, 0, 0]], color, r || 0.85); return l; }
  function arrowObj(ctx, x, y, color) {
    const g = new THREE.Group(); g.position.set(x, y, 0);
    const shaft = M.cyl(0.05, 0.05, 1.5, color || C.orange); shaft.position.y = 0.75; g.add(shaft);
    const head = M.cone(0.16, 0.45, color || C.orange); head.position.y = 1.65; g.add(head);
    const base = M.box(0.7, 0.07, 0.4, C.gray); g.add(base);
    ctx.add(g); return g;
  }
  function screenMesh(ctx, x, w, h) {
    const s = M.box(0.08, h || 2.6, w || 0.7, 0xdbeafe); s.position.set(x, (h || 2.6) / 2 + 0.15, 0); ctx.add(s); return s;
  }

  // ===== 1 凸透镜成像 =====
  reg('lens', function (ctx) {
    bench(ctx);
    const lens = P.tank(0.16, 2.4, 0.7); lens.position.set(0.4, 1.35, 0); ctx.add(lens);
    const obj = arrowObj(ctx, -2.2, 0.2, C.orange);
    const scr = screenMesh(ctx, 3.2, 0.8, 2.4); scr.rotation.z = 0;
    const r1 = ray(C.yellow, 0.85), r2 = ray(C.cyan, 0.85), r3 = ray(C.orange, 0.85); ctx.add(r1, r2, r3);
    const img = new THREE.Group(); ctx.add(img);
    img.add(M.cyl(0.04, 0.04, 1, C.green).translateY(0.5));
    const imgHead = M.cone(0.13, 0.35, C.green); img.add(imgHead);
    const l1 = ctx.label('F', '#facc15', 0.32); l1.position.set(0.4 - 1.0, 0.45, 0.2); ctx.add(l1);
    const l2 = ctx.label('F', '#facc15', 0.32); l2.position.set(0.4 + 1.0, 0.45, 0.2); ctx.add(l2);
    const lab = ctx.label('凸透镜成像：1/f = 1/u + 1/v', '#9fd8ff', 0.44); lab.position.set(0, 4.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const u = num(p, 'u', 30), f = num(p, 'f', 10);
        let v, m, type;
        if (Math.abs(u - f) < 0.4) { v = 1e6; m = 0; type = '不成像（u = f）'; }
        else {
          v = u * f / (u - f);
          m = Math.abs(v / u);
          if (v > 0) type = m > 1 ? '倒立放大实像（投影仪）' : (m < 0.999 ? '倒立缩小实像（照相机）' : '倒立等大实像');
          else type = '正立放大虚像（放大镜）';
        }
        const sc = 0.085;
        const ox = 0.4 - clamp(u * sc, 0.7, 3.6);
        obj.position.x = ox;
        const objH = 1.2;
        const real = v > 0 && v < 1e5;
        const vs = real ? clamp(v * sc, 0.4, 3.4) : clamp(Math.abs(v) * sc, 0.4, 2.2);
        const imgH = real ? Math.min(2.0, objH * m) : Math.min(2.2, objH * m);
        const ix = real ? 0.4 + vs : 0.4 - vs;
        img.position.set(ix, 0.2, 0);
        img.rotation.z = real ? Math.PI : 0;
        img.scale.y = imgH / 1.7;
        scr.position.x = real ? ix + 0.12 : 4.3;
        scr.visible = real;
        img.visible = true;
        // 三条特殊光线
        const objTop = [ox, 0.2 + objH, 0.05];
        const L = [0.4, 1.35, 0.05];
        setRay(r1, objTop, [0.4, 0.2 + objH, 0.05]);
        const fpx = 0.4 - 1.0;
        const k = (1.35 - objTop[1]) / (0.4 - ox);
        setRay(r2, objTop, [0.4, objTop[1] + k * (0.4 - ox), 0.05]);
        if (real) {
          const p3 = [0.4 + (ix - 0.4) * 3.0, 0.2 + objH + (ix - 0.4) * 3.0 * k, 0.05];
          setRay(r3, L, [ix, 0.2 + imgH, 0.05]);
        } else {
          setRay(r3, L, [ix, 0.2 + imgH, 0.05]);
        }
        return { v: real ? v : -Math.abs(v), m: m, type: type };
      }
    };
  });

  // ===== 2 小孔成像 =====
  reg('pinhole', function (ctx) {
    bench(ctx);
    const obj = arrowObj(ctx, -3.4, 0.2, C.orange);
    const board = M.box(0.1, 2.8, 0.8, C.dark); board.position.set(-1.0, 1.5, 0); ctx.add(board);
    const hole = M.cyl(0.16, 0.16, 0.14, C.black); hole.rotation.z = Math.PI / 2; hole.position.set(-1.0, 1.5, 0.05); ctx.add(hole);
    const scr = screenMesh(ctx, 2.6, 0.9, 2.6);
    const img = new THREE.Group(); ctx.add(img);
    img.add(M.cyl(0.05, 0.05, 1, C.green).translateY(0.5));
    const imgHead = M.cone(0.16, 0.42, C.green); img.add(imgHead);
    const blob = M.cyl(0.3, 0.3, 0.02, C.cyan, { mat: { transparent: true, opacity: 0.35 } }); blob.rotation.z = Math.PI / 2; ctx.add(blob);
    const rA = ray(C.yellow), rB = ray(C.yellow), rC = ray(C.yellow), rD = ray(C.yellow); ctx.add(rA, rB, rC, rD);
    const lab = ctx.label('小孔成像：倒立的实像，孔径越小越清晰', '#9fd8ff', 0.36); lab.position.set(0, 4.1, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const dist = num(p, 'dist', 40), aperture = num(p, 'aperture', 4), height = num(p, 'height', 30);
        const size = height * dist / 30;
        const blur = aperture * (1 + dist / 30) * 0.5;
        const sc = 0.07;
        const sx = -1.0 + clamp(dist * sc, 0.8, 3.6);
        scr.position.x = sx;
        const imgH = clamp(size * sc, 0.25, 2.0);
        img.position.set(sx - 0.1, 1.5 + imgH, 0.06);
        img.rotation.z = Math.PI;
        img.scale.y = imgH / 1.7;
        blob.position.set(sx - 0.06, 1.5, 0.06);
        blob.scale.set(1, 1, clamp(blur * 0.08, 0.1, 1.2) * 2.5);
        const hx = -1.0, hy = 1.5, ox = -3.4, oy = 1.5;
        const top = [ox, 0.2 + clamp(height * 0.03, 0.6, 1.8), 0.05];
        const bot = [ox, 0.2, 0.05];
        const sTop = [sx, 1.5 - imgH, 0.05];
        const sBot = [sx, 1.5 + imgH, 0.05];
        setRay(rA, top, [hx, hy, 0.05]); setRay(rB, [hx, hy, 0.05], sBot);
        setRay(rC, bot, [hx, hy, 0.05]); setRay(rD, [hx, hy, 0.05], sTop);
        return { size: size, blur: blur, state: '倒立实像（像高 ' + size.toFixed(1) + ' cm）' };
      }
    };
  });

  // ===== 3 光的全反射 =====
  reg('tir', function (ctx) {
    const base = M.box(6, 2.2, 2.0, 0x1e3a5f, { mat: { transparent: true, opacity: 0.35 } }); base.position.set(0, 0.9, 0); ctx.add(base);
    const air = new THREE.Mesh(new THREE.BoxGeometry(6, 2.2, 2.0), M.mat(0x60a5fa, { transparent: true, opacity: 0.08, depthWrite: false })); air.position.set(0, 3.1, 0); ctx.add(air);
    const norm = ray(C.white, 0.55); ctx.add(norm);
    const inc = ray(C.orange), ref = ray(C.green), refl = ray(C.cyan); ctx.add(inc, ref, refl);
    const O = [0, 2.0, 0.1];
    const lab = ctx.label('全反射条件：光从光密介质射向光疏介质，入射角 ≥ 临界角', '#9fd8ff', 0.28); lab.position.set(0, 4.7, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const angle = num(p, 'angle', 45), n1 = num(p, 'n1', 1.5), n2 = num(p, 'n2', 1.0);
        const a = d2r(angle);
        const hasCrit = n1 > n2;
        const crit = hasCrit ? r2d(Math.asin(n2 / n1)) : -1;
        let angleOut = 90, state = '';
        const tir = hasCrit && angle >= crit;
        if (!hasCrit) { state = '从光疏介质射入光密介质（无全反射）'; }
        else if (tir) { state = '发生全反射（无折射光）'; }
        else { state = '折射与反射同时发生'; }
        if (!tir) {
          const sb = n1 / n2 * Math.sin(a);
          angleOut = sb <= 1 ? r2d(Math.asin(sb)) : 90;
        }
        setRay(norm, [0, 2.0 - 1.6, 0.1], [0, 2.0 + 1.6, 0.1]);
        const L = 2.0;
        setRay(inc, [O[0] - Math.sin(a) * L, O[1] - Math.cos(a) * L, 0.1], O);
        // 反射
        setRay(refl, O, [O[0] + Math.sin(a) * L, O[1] + Math.cos(a) * L, 0.1]);
        if (tir) { ref.visible = false; }
        else {
          ref.visible = true;
          const b = d2r(angleOut);
          setRay(ref, O, [O[0] + Math.sin(b) * L, O[1] + Math.cos(b) * L, 0.1]);
        }
        return { angleOut: tir ? 90 : angleOut, critical: hasCrit ? crit : 0, state: state };
      }
    };
  });

  // ===== 4 红外线 紫外线 =====
  reg('iruv', function (ctx) {
    const base = M.box(7.4, 1.1, 1.4, 0x0b1220); base.position.set(0, 1.2, 0); ctx.add(base);
    const seg = 72;
    for (let i = 0; i < seg; i++) {
      const wl = 200 + (i / (seg - 1)) * 1000;
      let col = 0x7c3aed;
      if (wl >= 760) col = 0xef4444;
      else if (wl >= 400) {
        const h = (wl - 400) / 360 * 300;
        col = new THREE.Color().setHSL((300 - h) / 360, 1, 0.55).getHex();
      } else col = 0x8b5cf6;
      const bar = M.box(0.075, 0.55, 0.25, col, { mat: { emissive: col, emissiveIntensity: 0.6 } });
      bar.position.set(-3.6 + (i / (seg - 1)) * 7.2, 1.2, 0.7); ctx.add(bar);
    }
    const marker = M.cone(0.22, 0.5, C.white); marker.position.set(0, 1.95, 0.7); marker.rotation.x = Math.PI; ctx.add(marker);
    const beam = P.wire([[0, 1.35, 0.7], [0, 3.2, 0.7]], C.white, 0.05); ctx.add(beam);
    const lab = ctx.label('紫外线(200-400nm) · 可见光(400-760nm) · 红外线(760-1200nm)', '#9fd8ff', 0.28); lab.position.set(0, 2.8, 0); ctx.add(lab);
    const labUV = ctx.label('紫外线', '#c4b5fd', 0.28); labUV.position.set(-2.6, 0.48, 0.7); ctx.add(labUV);
    const labV = ctx.label('可见光', '#fde68a', 0.28); labV.position.set(0, 0.48, 0.7); ctx.add(labV);
    const labIR = ctx.label('红外线', '#fca5a5', 0.28); labIR.position.set(2.6, 0.48, 0.7); ctx.add(labIR);
    return {
      frame: function (p, t) {
        const wl = num(p, 'wavelength', 550);
        const x = -3.6 + clamp((wl - 200) / 1000, 0, 1) * 7.2;
        marker.position.x = x; beam.position.x = x;
        let region, effect;
        if (wl < 400) { region = '紫外线'; effect = '荧光效应、杀菌消毒、促进维生素D合成'; }
        else if (wl <= 760) { region = '可见光'; effect = '引起视觉、光合作用'; }
        else { region = '红外线'; effect = '热效应强、红外遥控、热成像'; }
        const f = 3000 / wl;
        return { region: region, effect: effect, f: f };
      }
    };
  });

  // ===== 5 照相机与调焦 =====
  reg('camera', function (ctx) {
    bench(ctx);
    const body = M.box(1.4, 1.9, 0.9, C.dark); body.position.set(0.6, 1.2, 0); ctx.add(body);
    const lens = P.tank(0.14, 1.5, 0.6); lens.position.set(-0.2, 1.2, 0); ctx.add(lens);
    const sensor = M.box(0.08, 1.3, 0.6, C.cyan); sensor.position.set(0.6, 1.2, 0); ctx.add(sensor);
    const obj = arrowObj(ctx, -3.0, 0.2, C.orange);
    const r1 = ray(C.yellow), r2 = ray(C.cyan); ctx.add(r1, r2);
    const spot = M.cyl(0.18, 0.18, 0.03, C.red); spot.rotation.z = Math.PI / 2; ctx.add(spot);
    const lab = ctx.label('照相机：调节镜头到感光元件的距离使像清晰', '#9fd8ff', 0.34); lab.position.set(0, 3.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const u = num(p, 'u', 60), f = num(p, 'f', 10), v = num(p, 'v', 12);
        const vFocus = u * f / (u - f);
        const blur = Math.abs(v - vFocus) * 0.12;
        let state = '对焦清晰';
        if (blur > 1.2) state = v > vFocus ? '离焦（像点落在感光元件前）' : '离焦（像点落在感光元件后）';
        else if (blur > 0.35) state = '略微模糊';
        const sc = 0.06;
        obj.position.x = -0.2 - clamp(u * sc, 0.8, 3.4);
        const sx = -0.2 + clamp(v * sc, 0.35, 2.2);
        sensor.position.x = sx; body.position.x = sx + 0.75;
        spot.position.set(sx - 0.03, 1.2, 0);
        spot.scale.set(1, 1 + blur * 0.6, 1 + blur * 0.6);
        const ox = obj.position.x, top = [ox, 1.7, 0.05];
        setRay(r1, top, [-0.2, 1.5, 0.05]);
        setRay(r2, [-0.2, 1.5, 0.05], [sx, 1.2 - clamp(1.7 * (sx + 0.2) / 0.4, 0, 1.2), 0.05]);
        return { vFocus: vFocus, blur: blur, state: state };
      }
    };
  });

  // ===== 6 平面镜成像 =====
  reg('mirror', function (ctx) {
    bench(ctx);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.8, 0.9), M.glass()); glass.position.set(0.3, 1.55, 0); ctx.add(glass);
    const frame = M.box(0.12, 2.9, 0.12, C.gray); frame.position.set(0.3, 1.55, -0.42); ctx.add(frame);
    const obj = arrowObj(ctx, -1.8, 0.2, C.orange);
    const img = new THREE.Group(); ctx.add(img);
    img.add(M.cyl(0.05, 0.05, 1, C.cyan, { mat: { transparent: true, opacity: 0.5 } }).translateY(0.5));
    const ih = M.cone(0.15, 0.4, C.cyan, { mat: { transparent: true, opacity: 0.5 } }); img.add(ih);
    const r1 = ray(C.yellow), r2 = ray(C.yellow), r3 = ray(C.green, 0.6), r4 = ray(C.green, 0.6); ctx.add(r1, r2, r3, r4);
    const eye = M.sph(0.2, C.white); eye.position.set(-0.8, 2.7, 0.5); ctx.add(eye);
    const l1 = ctx.label('物', '#fdba74', 0.3); ctx.add(l1);
    const l2 = ctx.label('虚像', '#67e8f9', 0.3); ctx.add(l2);
    const lab = ctx.label('平面镜成像：等距、等大、正立的虚像', '#9fd8ff', 0.36); lab.position.set(0, 4.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const dist = num(p, 'dist', 30), height = num(p, 'height', 50);
        const sc = 0.06;
        const ds = clamp(dist * sc, 0.7, 2.8);
        const hs = clamp(height * 0.028, 0.6, 1.7);
        obj.position.x = 0.3 - ds - 0.35;
        obj.scale.setScalar(hs / 1.7);
        img.position.set(0.3 + ds, 0.2, 0);
        img.scale.setScalar(hs / 1.7);
        l1.position.set(0.3 - ds - 0.35, 0.35 + hs + 0.35, 0);
        l2.position.set(0.3 + ds, 0.35 + hs + 0.35, 0);
        const top = [0.3 - ds - 0.35, 0.2 + hs, 0.05];
        setRay(r1, top, [0.3, 1.55, 0.05]);
        setRay(r2, [0.3, 1.55, 0.05], [-0.8, 2.7, 0.5]);
        setRay(r3, top, [0.3 + ds, 0.2 + hs, 0], true);
        setRay(r4, [0.3 + ds, 0.2 + hs, 0], [0.3, 1.55, 0.05]);
        r3.material.transparent = true; r3.material.opacity = 0.45;
        return { imageDist: dist, imageH: height, state: '正立等大虚像' };
      }
    };
  });

  // ===== 7 光的反射定律 =====
  reg('reflection', function (ctx) {
    const mirror = M.box(4.4, 0.12, 1.4, 0x93c5fd, { mat: { metalness: 0.7, roughness: 0.15 } }); mirror.position.set(0, 1.2, 0); ctx.add(mirror);
    const norm = ray(C.white, 0.55); ctx.add(norm);
    const inc = ray(C.orange), refl = ray(C.green); ctx.add(inc, refl);
    const O = [0, 1.27, 0.05];
    const L = 2.3;
    const lInc = ctx.label('入射光线', '#fdba74', 0.3); ctx.add(lInc);
    const lRef = ctx.label('反射光线', '#86efac', 0.3); ctx.add(lRef);
    const lN = ctx.label('法线', '#e2e8f0', 0.26); lN.position.set(0, 3.9, 0); ctx.add(lN);
    const lab = ctx.label('反射定律：三线共面，两线分居，两角相等', '#9fd8ff', 0.34); lab.position.set(0, 4.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const angle = num(p, 'angle', 40);
        const a = d2r(angle);
        setRay(norm, [O[0], 1.27, 0.05], [0, 1.27 + L, 0.05]);
        setRay(inc, [O[0] - Math.sin(a) * L, O[1] + Math.cos(a) * L, 0.05], O);
        setRay(refl, O, [O[0] + Math.sin(a) * L, O[1] + Math.cos(a) * L, 0.05]);
        lInc.position.set(O[0] - Math.sin(a) * L * 0.75, O[1] + Math.cos(a) * L * 0.75 + 0.2, 0);
        lRef.position.set(O[0] + Math.sin(a) * L * 0.75, O[1] + Math.cos(a) * L * 0.75 + 0.2, 0);
        return { incident: angle, reflect: angle, state: '反射角等于入射角（' + angle + '°）' };
      }
    };
  });

  // ===== 8 三棱镜色散 =====
  reg('prism', function (ctx) {
    const base = M.box(8, 0.14, 1.4, 0x16233a); base.position.set(0, 0.08, 0); ctx.add(base);
    const tri = new THREE.Shape();
    tri.moveTo(0, 2.9); tri.lineTo(-1.5, 0.35); tri.lineTo(1.5, 0.35); tri.lineTo(0, 2.9);
    const prism = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.8, bevelEnabled: false }), M.glass()); prism.position.z = -0.4; ctx.add(prism);
    const white = ray(C.white, 0.95); ctx.add(white);
    const colors = [0xff3b3b, 0xff8c1a, 0xffe12b, 0x4ade80, 0x22d3ee, 0x3b82f6, 0xa855f7];
    const outs = colors.map(function (c) { const r = ray(c, 0.9); ctx.add(r); return r; });
    const lw = ctx.label('白光', '#ffffff', 0.32); lw.position.set(-3.2, 2.9, 0); ctx.add(lw);
    const lab = ctx.label('白光通过三棱镜分解为七色光（色散）', '#9fd8ff', 0.36); lab.position.set(0, 4.0, 0); ctx.add(lab);
    const toPrism = (a) => {
      const A = [0, 2.9], B = [-1.5, 0.35], Cc = [1.5, 0.35];
      const d = [Math.cos(a), Math.sin(a)];
      // 与 AC 边（左腰）求交: 边方向 Cc-A? 左腰 A->B = (-1.5,-2.55)
      function hit(P0, P1) {
        const sx = P1[0] - P0[0], sy = P1[1] - P0[1];
        const den = d[0] * sy - d[1] * sx;
        if (Math.abs(den) < 1e-9) return null;
        const t = ((P0[0] - 3.4) * sy - (P0[1] - 2.1) * sx) / den;
        const u = ((P0[0] - 3.4) * d[1] - (P0[1] - 2.1) * d[0]) / den;
        return (u >= -0.001 && u <= 1.001) ? [3.4 + d[0] * t, 2.1 + d[1] * t] : null;
      }
      const h1 = hit(A, B) || hit(A, Cc);
      const h2 = hit(B, Cc);
      return h1 || h2;
    };
    return {
      frame: function (p, t) {
        const ang = num(p, 'angle', 45), n = num(p, 'n', 1.52);
        const a = d2r(ang);
        const p0 = [-3.4, 2.1];
        const h1 = toPrism(a) || [-0.75, 1.25];
        setRay(white, p0, [h1[0], h1[1], 0.05]);
        const devAvg = ang + r2d(Math.asin(Math.sin(d2r(60)) * 0)) - 60 + (n - 1) * 22;
        const dev = clamp((n - 1) * 45 + (ang - 45) * 0.15, 0, 70);
        const spread = (n - 1) * 6.0;
        const exitX = 0.75, exitY = 1.0;
        colors.forEach(function (c, i) {
          const k = i / (colors.length - 1);
          const dAng = d2r(6 + k * spread) + d2r(8);
          setRay(outs[i], [exitX, exitY + i * 0.02, 0.06], [exitX + Math.cos(dAng) * 3.2, exitY + i * 0.02 - Math.sin(dAng) * 3.2 * 0.55, 0.06]);
        });
        return { dev: dev, spread: spread };
      }
    };
  });

  // ===== 9 眼睛与视力矫正 =====
  reg('eye', function (ctx) {
    const wall = M.box(7.6, 0.14, 1.6, 0x16233a); wall.position.set(0, 0.08, 0); ctx.add(wall);
    const ball = M.sph(1.25, 0xe0f2fe, { mat: { transparent: true, opacity: 0.28 } }); ball.position.set(1.3, 2.0, 0); ctx.add(ball);
    const retina = M.torus(1.16, 0.07, C.orange); retina.rotation.y = Math.PI / 2; retina.position.set(1.3, 2.0, 0); ctx.add(retina);
    const lens = P.tank(0.14, 1.1, 0.4); lens.position.set(0.7, 2.0, 0); ctx.add(lens);
    const glasses = P.tank(0.1, 1.2, 0.35); glasses.position.set(-0.4, 2.0, 0); ctx.add(glasses);
    const obj = arrowObj(ctx, -3.4, 1.05, C.orange);
    const rays0 = ray(C.yellow), rays1 = ray(C.yellow); ctx.add(rays0, rays1);
    const focusDot = M.sph(0.14, C.red, { mat: { emissive: 0xff3333, emissiveIntensity: 1.5 } }); ctx.add(focusDot);
    const lab = ctx.label('近视眼成像在视网膜前（凹透镜矫正），远视眼成像在视网膜后（凸透镜矫正）', '#9fd8ff', 0.24); lab.position.set(0, 3.9, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const power = num(p, 'power', 0), eyeball = num(p, 'eyeball', 24);
        const focus = 24 - power * 2.5;
        let type = '正常视力';
        if (focus < eyeball - 0.4) type = '近视眼';
        else if (focus > eyeball + 0.4) type = '远视眼';
        let state;
        if (Math.abs(focus - eyeball) <= 0.6) state = power === 0 ? '正常，无需矫正' : '矫正良好，像成在视网膜上';
        else if (focus < eyeball) state = '需配凹透镜矫正（使像后移到视网膜）';
        else state = '需配凸透镜矫正（使像前移到视网膜）';
        const ei = eyeball - 24;
        ball.scale.setScalar(1 + ei * 0.055);
        retina.scale.setScalar(1 + ei * 0.055);
        const f = clamp(focus, 16, 32);
        const sc = 0.14;
        const fx = 0.7 + (f - 20) * sc + 0.5;
        focusDot.position.set(fx, 2.0, 0);
        // 光线示意
        setRay(rays0, [-2.8, 2.6, 0.05], [-0.4, 2.0, 0.05]);
        setRay(rays1, [-0.4, 2.0, 0.05], [fx, 2.0, 0.05]);
        return { focus: focus, type: type, state: state };
      }
    };
  });

  // ===== 10 激光的传播 =====
  reg('laser', function (ctx) {
    const base = M.box(8.4, 0.14, 1.2, 0x16233a); base.position.set(0, 0.08, 0); ctx.add(base);
    const emitter = M.box(0.5, 0.55, 0.55, C.dark); emitter.position.set(-3.7, 1.2, 0); ctx.add(emitter);
    const screen = M.box(0.1, 2.6, 0.9, 0xdbeafe); screen.position.set(3.7, 1.5, 0); ctx.add(screen);
    const beam = M.cyl(0.16, 0.16, 1, C.red, { mat: { transparent: true, opacity: 0.5, emissive: C.red, emissiveIntensity: 0.8 } }); beam.rotation.z = Math.PI / 2; ctx.add(beam);
    const spot = M.cyl(0.25, 0.25, 0.04, C.red, { mat: { emissive: C.red, emissiveIntensity: 1.6 } }); spot.rotation.z = Math.PI / 2; ctx.add(spot);
    const lab = ctx.label('激光：方向性好、亮度高、发散角小', '#9fd8ff', 0.4); lab.position.set(0, 3.5, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const dist = num(p, 'dist', 20), beamR = num(p, 'beamR', 2), wl = num(p, 'wavelength', 650);
        const div = (wl / 650) * 1.8;
        const spread = beamR + div * dist;
        const intensity = Math.pow(beamR / spread, 2);
        const col = new THREE.Color().setHSL(clamp((650 - wl) / 300 * 0.72, 0, 0.72), 1, 0.55).getHex();
        beam.material.color.setHex(col); beam.material.emissive.setHex(col);
        spot.material.color.setHex(col); spot.material.emissive.setHex(col);
        const sl = clamp(dist * 0.06, 0.6, 3.4);
        const x = -3.65 + sl * 2 + 0.2;
        spot.position.set(x, 1.5, 0);
        spot.scale.set(1, 1 + clamp(spread * 0.25, 0, 2.2), 1 + clamp(spread * 0.25, 0, 2.2));
        beam.position.set((-3.4 + x) / 2, 1.2, 0);
        beam.scale.set(1, (x + 3.4), 1);
        return { spread: spread, intensity: intensity, div: div };
      }
    };
  });

  // ===== 11 光的直线传播与影 =====
  reg('shadow', function (ctx) {
    const floor = M.box(9, 0.14, 2.4, 0x16233a); floor.position.y = 0.08; ctx.add(floor);
    const lamp = M.sph(0.32, C.yellow, { mat: { emissive: C.yellow, emissiveIntensity: 1.5 } }); lamp.position.set(-3.6, 1.8, 0); ctx.add(lamp);
    const post = M.cyl(0.05, 0.05, 1.8, C.gray); post.position.set(-3.6, 0.9, 0); ctx.add(post);
    const obj = arrowObj(ctx, -1.4, 0.2, C.orange);
    const scr = M.box(0.1, 3.0, 1.0, 0xdbeafe); scr.position.set(3.4, 1.6, 0); ctx.add(scr);
    const shadow = M.box(0.05, 1, 0.9, 0x0f172a); shadow.position.set(3.3, 1.6, 0); ctx.add(shadow);
    const r1 = ray(C.yellow, 0.7), r2 = ray(C.yellow, 0.7); ctx.add(r1, r2);
    const lab = ctx.label('光沿直线传播：影的形成', '#9fd8ff', 0.42); lab.position.set(0, 4.0, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const lightDist = num(p, 'lightDist', 30), objDist = num(p, 'objDist', 40), objH = num(p, 'objH', 30);
        const scale = lightDist / Math.max(objDist, 1);
        const shadowH = objH * scale;
        const ox = -3.4 + clamp(objDist / 100, 0.15, 0.9) * 4.6;
        obj.position.x = ox;
        const oh = clamp(objH * 0.035, 0.6, 1.8);
        obj.scale.setScalar(oh / 1.7);
        const sh = clamp(shadowH * 0.035, 0.3, 2.5);
        shadow.scale.y = sh; shadow.position.y = 1.6;
        const lx = -3.6, ly = 1.8;
        const top = [ox, 0.2 + oh, 0];
        const bot = [ox, 0.2, 0];
        // 过物体顶部的光线在屏幕上的高度
        const kTop = (3.3 - lx) / (ox - lx);
        const yTop = ly + (top[1] - ly) * kTop;
        const kBot = (3.3 - lx) / (ox - lx);
        const yBot = ly + (bot[1] - ly) * kBot;
        setRay(r1, [lx, ly, 0], [3.3, yTop, 0]);
        setRay(r2, [lx, ly, 0], [3.3, yBot, 0]);
        return { shadowH: shadowH, scale: scale };
      }
    };
  });

  // ===== 12 光的折射 =====
  reg('refraction', function (ctx) {
    const water = M.box(7, 2.2, 1.8, 0x2563eb, { mat: { transparent: true, opacity: 0.3, depthWrite: false } }); water.position.set(0, 1.1, 0); ctx.add(water);
    const air = new THREE.Mesh(new THREE.BoxGeometry(7, 2.2, 1.8), M.mat(0xbfdbfe, { transparent: true, opacity: 0.06, depthWrite: false })); air.position.set(0, 3.3, 0); ctx.add(air);
    const O = [0, 2.2, 0.08];
    const norm = ray(C.white, 0.5); ctx.add(norm);
    const inc = ray(C.orange), ref = ray(C.green), refl = ray(C.cyan, 0.55); ctx.add(inc, ref, refl);
    const lab = ctx.label('光从空气斜射入水中：折射角小于入射角', '#9fd8ff', 0.36); lab.position.set(0, 4.75, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const angle = num(p, 'angle', 40), n = num(p, 'n', 1.33);
        const a = d2r(angle);
        const sb = Math.sin(a) / n;
        const b = Math.asin(clamp(sb, -1, 1));
        const angleB = r2d(b);
        const nMeasure = Math.sin(a) / Math.max(Math.sin(b), 1e-6);
        setRay(norm, [0, 0.8, 0.08], [0, 4.1, 0.08]);
        const L = 2.0;
        setRay(inc, [O[0] - Math.sin(a) * L, O[1] + Math.cos(a) * L, 0.08], O);
        setRay(ref, O, [O[0] + Math.sin(b) * L, O[1] - Math.cos(b) * L, 0.08]);
        setRay(refl, O, [O[0] + Math.sin(a) * L, O[1] + Math.cos(a) * L, 0.08]);
        let state = '光从空气斜射入介质，折射角小于入射角';
        if (angle < 1) state = '垂直入射，传播方向不变';
        return { angleB: angleB, nMeasure: nMeasure, state: state };
      }
    };
  });

  // ===== 13 色光的混合 =====
  reg('rgb', function (ctx) {
    const bg = M.box(7, 5, 0.2, 0x05070e); bg.position.set(0, 2.4, -1.2); ctx.add(bg);
    const sources = [
      { key: 'r', col: 0xff2d2d, pos: [-2.4, 0.8, 0.2] },
      { key: 'g', col: 0x22ff55, pos: [0, 0.8, 0.2] },
      { key: 'b', col: 0x2d6bff, pos: [2.4, 0.8, 0.2] }
    ];
    const discs = [], spots = [];
    sources.forEach(function (s) {
      const box = M.box(0.9, 0.6, 0.6, s.col, { mat: { emissive: s.col, emissiveIntensity: 0.8 } }); box.position.set(s.pos[0], 0.6, s.pos[2]); ctx.add(box);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshBasicMaterial({ color: s.col, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
      disc.position.set(s.pos[0] * 0.62, 3.1 + (s.key === 'g' ? 0.35 : 0), 0.1); ctx.add(disc);
      discs.push(disc);
    });
    const mix = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 }));
    mix.position.set(0, 3.5, 0.2); ctx.add(mix);
    const lab = ctx.label('光的三原色：红 + 绿 + 蓝 = 白', '#9fd8ff', 0.42); lab.position.set(0, 4.7, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const r = clamp(num(p, 'r', 220), 0, 255), g = clamp(num(p, 'g', 160), 0, 255), b = clamp(num(p, 'b', 255), 0, 255);
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255 * 100;
        const hex = '#' + [r, g, b].map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join('');
        discs[0].material.opacity = 0.15 + r / 255 * 0.6;
        discs[1].material.opacity = 0.15 + g / 255 * 0.6;
        discs[2].material.opacity = 0.15 + b / 255 * 0.6;
        mix.material.color.setRGB(r / 255, g / 255, b / 255);
        let name;
        if (r > 200 && g > 200 && b > 200) name = '白色';
        else if (r > 200 && g > 200 && b < 100) name = '黄色';
        else if (r > 200 && g < 120 && b > 200) name = '品红';
        else if (r < 120 && g > 180 && b > 180) name = '青色';
        else if (r > 180 && g < 120 && b < 120) name = '红色';
        else if (r < 120 && g > 180 && b < 120) name = '绿色';
        else if (r < 120 && g < 120 && b > 180) name = '蓝色';
        else if (r < 60 && g < 60 && b < 60) name = '黑色';
        else name = '混合色';
        return { color: name + ' ' + hex, lum: lum };
      }
    };
  });

  // ===== 14 显微镜与望远镜 =====
  reg('microscope', function (ctx) {
    const table = M.box(8, 0.16, 1.4, 0x16233a); table.position.y = 0.08; ctx.add(table);
    const tube = M.box(5.0, 0.7, 0.8, C.dark); tube.position.set(0, 2.4, 0); ctx.add(tube);
    const lensA = P.tank(0.12, 1.5, 0.6); lensA.position.set(-2.0, 2.4, 0); ctx.add(lensA);
    const lensB = P.tank(0.12, 1.5, 0.6); lensB.position.set(2.0, 2.4, 0); ctx.add(lensB);
    const obj = arrowObj(ctx, -3.3, 1.3, C.orange);
    const mid = M.box(0.06, 0.9, 0.5, C.cyan); mid.position.set(-0.3, 2.4, 0); ctx.add(mid);
    const eye = M.sph(0.26, C.white); eye.position.set(3.4, 2.4, 0.2); ctx.add(eye);
    const r1 = ray(C.yellow), r2 = ray(C.yellow); ctx.add(r1, r2);
    const lA = ctx.label('物镜', '#9fd8ff', 0.3); lA.position.set(-2.0, 3.4, 0); ctx.add(lA);
    const lB = ctx.label('目镜', '#9fd8ff', 0.3); lB.position.set(2.0, 3.4, 0); ctx.add(lB);
    const lab = ctx.label('显微镜 / 望远镜的放大原理', '#9fd8ff', 0.42); lab.position.set(0, 4.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const mode = Math.round(num(p, 'mode', 0)), fo = num(p, 'fo', 2), fe = num(p, 'fe', 5), L = num(p, 'L', 16);
        let M, type;
        if (mode === 0) {
          const Lopt = Math.max(L - fo - fe, 0.1);
          M = (Lopt / fo) * (25 / fe);
          type = '显微镜';
        } else {
          M = fo / fe;
          type = '开普勒望远镜';
        }
        const sep = mode === 0 ? clamp(L * 0.16, 2.2, 4.6) : clamp((fo + fe) * 0.35, 2.2, 4.6);
        lensA.position.x = -sep / 2; lensB.position.x = sep / 2;
        tube.scale.x = sep / 5.0 + 0.4;
        lA.position.x = -sep / 2; lB.position.x = sep / 2;
        setRay(r1, [-3.3, 2.7, 0.05], [0.0, 2.4, 0.05]);
        setRay(r2, [0.0, 2.4, 0.05], [3.4, 2.4, 0.05]);
        return { M: M, type: type };
      }
    };
  });
})();
