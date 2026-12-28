/* 电磁学 · 23 组 3D 场景 */
(function () {
  'use strict';
  const S = window.PHYSICS_SCENES;
  const P = window.PHYS;
  const C = P.COL;
  const M = P.M;
  const G = 9.8;
  const K = 8.99e9, E_CHARGE = 1.6e-19, M_ELECTRON = 9.11e-31, MU0 = 4 * Math.PI * 1e-7;
  function reg(k, fn) { S[k] = fn; }
  function num(p, k, d) { const v = Number(p[k]); return isFinite(v) ? v : d; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pole(w, color, txt, size) {
    const g = new THREE.Group();
    g.add(M.box(w, w, w, color));
    g.add(P.label(txt, '#ffffff', size || w * 0.55).translateY(w * 0.05));
    return g;
  }

  // ===== 1 电磁感应 =====
  reg('emInduction', function (ctx) {
    const coil = new THREE.Group(); coil.position.set(0, 1.8, 0);
    for (let i = 0; i < 8; i++) {
      const ring = M.torus(0.85, 0.06, C.orange); ring.rotation.y = Math.PI / 2; ring.position.x = -0.42 + i * 0.12; coil.add(ring);
    }
    ctx.add(coil);
    const magnet = pole(0.55, C.red, 'N', 0.34);
    const south = pole(0.55, C.blue, 'S', 0.34); south.position.x = -0.55; magnet.add(south);
    ctx.add(magnet);
    const meter = M.box(1.5, 1.0, 0.5, C.dark); meter.position.set(3.0, 0.7, 0); ctx.add(meter);
    const dial = M.cyl(0.4, 0.4, 0.08, C.white); dial.rotation.x = Math.PI / 2; dial.position.set(3.0, 0.7, 0.27); ctx.add(dial);
    const needle = M.box(0.05, 0.36, 0.03, C.red); needle.position.set(3.0, 0.7, 0.33); ctx.add(needle);
    ctx.add(P.wire([[1.05, 2.65, 0], [2.0, 2.65, 0], [2.3, 1.2, 0]], C.orange, 0.035));
    ctx.add(P.wire([[1.05, 0.95, 0], [2.0, 0.95, 0], [2.3, 0.3, 0]], C.orange, 0.035));
    const lab = ctx.label('法拉第电磁感应：穿过线圈的磁通量变化产生感应电动势', '#ffd28a', 0.28); lab.position.set(0, 3.8, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const speed = num(p, 'speed', 1.2), turns = Math.round(num(p, 'turns', 40)), B = num(p, 'B', 0.5);
        const emf = Math.abs(B * turns * speed * 0.006);
        const current = emf / 5 * 1000;
        const ang = t * clamp(speed * 1.4, 0.6, 3.2);
        const x = Math.sin(ang) * 1.7;
        magnet.position.set(x - 0.6, 1.8, 0);
        const v = Math.cos(ang);
        needle.rotation.z = clamp(v * B * turns * 0.004, -1.0, 1.0);
        return { emf: emf, current: current, dir: v > 0 ? '磁铁插入（电流 a→b）' : '磁铁拔出（电流 b→a）' };
      }
    };
  });

  // ===== 2 带电粒子在磁场中的运动 =====
  reg('particleB', function (ctx) {
    const fieldGroup = new THREE.Group(); ctx.add(fieldGroup);
    for (let ix = -2; ix <= 2; ix++) for (let iz = -2; iz <= 2; iz++) {
      const a = P.arrow(0x3b82f6, 0.028); a.position.set(ix * 1.2, 3.4, iz * 1.2); a.scale.y = 1.0; a.rotation.x = Math.PI; fieldGroup.add(a);
    }
    const box = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.4, 6.2), M.mat(0x3b82f6, { transparent: true, opacity: 0.06, depthWrite: false })); box.position.y = 1.7; ctx.add(box);
    const charge = M.sph(0.3, C.yellow); ctx.add(charge);
    const ring = M.torus(1, 0.035, C.cyan, { mat: { transparent: true, opacity: 0.55 } }); ring.rotation.x = Math.PI / 2; ctx.add(ring);
    const af = P.arrow(C.red); ctx.add(af);
    const lab = ctx.label('洛伦兹力提供向心力：qvB = mv²/r', '#9fd8ff', 0.4); lab.position.set(0, 4.3, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const v = num(p, 'v', 5) * 1e6, B = num(p, 'B', 0.8), q = num(p, 'q', 2);
        const Q = q * E_CHARGE;
        const r = M_ELECTRON * v / (Q * B);
        const T = 2 * Math.PI * M_ELECTRON / (Q * B);
        const F = Q * v * B;
        const rcm = r * 100;
        const rs = clamp(rcm * 0.07, 0.4, 2.4);
        const w = t * clamp(2e7 / T * (T * 1e9 / 50), 0.5, 3.0);
        const th = t * clamp(0.8 + 12 / q * 0.2, 0.6, 2.4);
        const cx = Math.cos(th) * rs, cz = Math.sin(th) * rs;
        charge.position.set(cx, 1.7, cz);
        ring.scale.set(rs, rs, 1);
        P.placeArrow(af, cx, 1.7, cz, -cx, 0, -cz, 0.45 + clamp(F * 0.02, 0.1, 0.9));
        return { r: rcm, T: T * 1e9, F: F / 1e-13 };
      }
    };
  });

  // ===== 3 电磁继电器 =====
  reg('relay', function (ctx) {
    const base = M.box(5.5, 0.2, 2.4, C.dark); base.position.y = 0.1; ctx.add(base);
    const coil = new THREE.Group(); coil.position.set(-1.6, 0.9, 0);
    const core = M.cyl(0.3, 0.3, 1.4, C.gray); coil.add(core);
    for (let i = 0; i < 6; i++) { const r = M.torus(0.42, 0.07, C.orange); r.rotation.x = Math.PI / 2; r.position.y = -0.55 + i * 0.22; coil.add(r); }
    ctx.add(coil);
    const arm = new THREE.Group(); arm.position.set(-0.2, 1.75, 0); ctx.add(arm);
    arm.add(M.box(2.4, 0.12, 0.3, C.gray).translateX(-0.6).translateY(0));
    arm.add(M.box(0.35, 0.35, 0.45, C.blue).translateX(-1.55));
    const lamp = new THREE.Group(); lamp.position.set(1.9, 0.95, 0);
    const bulb = M.sph(0.4, 0xfff2a8, { mat: { emissive: 0xffdd55, emissiveIntensity: 0.1 } }); lamp.add(bulb);
    lamp.add(M.cyl(0.18, 0.22, 0.25, C.gray).translateY(-0.4));
    ctx.add(lamp);
    const sensor = M.box(0.8, 0.7, 0.5, C.green); sensor.position.set(-2.4, 0.55, 0.8); ctx.add(sensor);
    const lab = ctx.label('传感器 → 电磁继电器 → 工作电路', '#9fd8ff', 0.42); lab.position.set(0, 3.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const temp = num(p, 'temp', 35), th = num(p, 'threshold', 60);
        const on = temp >= th;
        const I = on ? 32 + (temp - th) * 0.6 : 8 + temp * 0.12;
        arm.rotation.z += ((on ? 0.16 : -0.16) - arm.rotation.z) * 0.15;
        bulb.material.emissiveIntensity += ((on ? 2.4 : 0.05) - bulb.material.emissiveIntensity) * 0.18;
        bulb.material.color.setHex(on ? 0xfff6b0 : 0x555e6e);
        return { state: on ? '吸合（工作电路接通）' : '释放（工作电路断开）', I: I };
      }
    };
  });

  // ===== 4 静电现象 =====
  reg('electrostatics', function (ctx) {
    const stand = M.box(5, 0.16, 2.2, C.dark); stand.position.y = 0.08; ctx.add(stand);
    const s1 = M.sph(0.55, C.blue); s1.position.set(-1.6, 1.9, 0); ctx.add(s1);
    const s2 = M.sph(0.55, C.red); s2.position.set(1.6, 1.9, 0); ctx.add(s2);
    const p1 = M.cyl(0.07, 0.07, 1.4, C.gray); p1.position.set(-1.6, 0.9, 0); ctx.add(p1);
    const p2 = p1.clone(); p2.position.x = 1.6; ctx.add(p2);
    const l1 = ctx.label('+', '#ffffff', 0.45); l1.position.set(-1.6, 2.5, 0); ctx.add(l1);
    const l2 = ctx.label('+', '#ffffff', 0.45); l2.position.set(1.6, 2.5, 0); ctx.add(l2);
    const a1 = P.arrow(C.blue), a2 = P.arrow(C.red); ctx.add(a1, a2);
    for (let i = 0; i < 6; i++) {
      const sp = M.box(0.05, 0.05, 0.05, C.yellow); sp.userData.ph = i; sp.visible = false; ctx.add(sp);
    }
    const lab = ctx.label('同种电荷相互排斥，异种电荷相互吸引', '#9fd8ff', 0.38); lab.position.set(0, 3.7, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const q = num(p, 'charge', 5), dist = num(p, 'dist', 4);
        const rm = dist / 100;
        const F = K * (q * 1e-9) * (q * 1e-9) / (rm * rm) * 1e6;
        const dx = clamp(dist * 0.28, 0.6, 2.1);
        s1.position.x = -dx; s2.position.x = dx;
        p1.position.x = -dx; p2.position.x = dx; l1.position.x = -dx; l2.position.x = dx;
        P.placeArrow(a1, -dx - 0.6, 1.9, 0, -1, 0, 0, 0.3 + clamp(F * 0.03, 0.08, 0.9));
        P.placeArrow(a2, dx + 0.6, 1.9, 0, 1, 0, 0, 0.3 + clamp(F * 0.03, 0.08, 0.9));
        return { F: F, state: '同种电荷相互排斥' };
      }
    };
  });

  // ===== 5 自感现象 =====
  reg('selfInductance', function (ctx) {
    const base = M.box(6, 0.18, 2.2, C.dark); base.position.y = 0.09; ctx.add(base);
    const coil = new THREE.Group(); coil.position.set(-1.4, 1.1, 0);
    coil.add(M.cyl(0.4, 0.4, 0.9, C.gray).rotateZ(Math.PI / 2));
    for (let i = 0; i < 7; i++) { const r = M.torus(0.5, 0.07, C.orange); r.rotation.y = Math.PI / 2; r.position.x = -0.6 + i * 0.2; coil.add(r); }
    ctx.add(coil);
    const battery = M.box(1.1, 0.65, 0.6, C.green); battery.position.set(1.8, 0.55, 0); ctx.add(battery);
    const bulb = M.sph(0.32, 0xfff2a8, { mat: { emissive: 0xffdd55, emissiveIntensity: 0.4 } }); bulb.position.set(0.4, 1.1, 0); ctx.add(bulb);
    const sw = new THREE.Group(); sw.position.set(2.7, 1.0, 0); ctx.add(sw);
    sw.add(M.box(0.12, 0.75, 0.16, C.red));
    ctx.add(P.wire([[-2.1, 0.75, 0], [2.1, 0.75, 0]], C.orange, 0.035));
    ctx.add(P.wire([[-1.4, 1.55, 0], [0.4, 1.55, 0], [0.4, 1.45, 0]], C.orange, 0.035));
    ctx.add(P.wire([[0.72, 1.1, 0], [1.4, 1.1, 0], [1.4, 0.85, 0]], C.orange, 0.035));
    const lab = ctx.label('自感：线圈阻碍电流的变化（通电延迟、断电闪亮）', '#9fd8ff', 0.3); lab.position.set(0, 3.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const R = num(p, 'R', 15), L = num(p, 'L', 0.8), U = num(p, 'U', 12);
        const tau = L / R * 1000;
        const I = U / R;
        const peak = U * L * 8.0;
        const cyc = 4.0, tt = t % cyc;
        const onPhase = tt < 2.0;
        const k = onPhase ? 1 - Math.exp(-tt * (R / L) * 2) : Math.exp(-(tt - 2.0) * (R / L) * 2);
        sw.rotation.z = onPhase ? 0 : -0.6;
        bulb.material.emissiveIntensity = tt > 2.0 && tt < 2.25 ? 3.2 : 0.25 + k * 1.4;
        return { tau: tau, I: I, peak: peak };
      }
    };
  });

  // ===== 6 电场力做功 =====
  reg('electricWork', function (ctx) {
    const plate1 = M.box(0.12, 2.4, 2.4, C.red); plate1.position.set(-1.6, 1.7, 0); ctx.add(plate1);
    const plate2 = M.box(0.12, 2.4, 2.4, C.blue); plate2.position.set(1.6, 1.7, 0); ctx.add(plate2);
    const l1 = ctx.label('+', '#ffffff', 0.4); l1.position.set(-1.6, 3.25, 0); ctx.add(l1);
    const l2 = ctx.label('−', '#ffffff', 0.4); l2.position.set(1.6, 3.25, 0); ctx.add(l2);
    const arrows = [];
    for (let i = 0; i < 5; i++) {
      const a = P.arrow(C.cyan, 0.025); a.position.set(-1.5, 0.85 + i * 0.42, 0);
      a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)); a.scale.set(0.7, 2.8, 0.7); ctx.add(a); arrows.push(a);
    }
    const charge = M.sph(0.22, C.yellow); ctx.add(charge);
    const lab = ctx.label('匀强电场 E = U/d，电场力做功 W = qU', '#9fd8ff', 0.34); lab.position.set(0, 4.0, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const U = num(p, 'U', 100), d = num(p, 'd', 8), q = num(p, 'q', 2);
        const E = U / (d / 100);
        const W = q * U;
        const cyc = 3.0, tt = t % cyc;
        const u = clamp(tt / 2.2, 0, 1);
        charge.position.set(1.45 - u * 2.9, 1.7, 0);
        return { E: E, W: W };
      }
    };
  });

  // ===== 7 传感器与自动控制 =====
  reg('sensorControl', function (ctx) {
    const board = M.box(6, 0.18, 2.4, C.dark); board.position.y = 0.09; ctx.add(board);
    const sensor = M.box(1.2, 0.9, 0.8, C.green); sensor.position.set(-1.8, 0.65, 0); ctx.add(sensor);
    const ctrl = M.box(1.4, 0.9, 0.8, C.blue); ctrl.position.set(0, 0.65, 0); ctx.add(ctrl);
    const fan = new THREE.Group(); fan.position.set(1.9, 1.0, 0); ctx.add(fan);
    fan.add(M.box(0.35, 0.7, 0.35));
    const blades = new THREE.Group(); fan.add(blades);
    for (let i = 0; i < 3; i++) {
      const b = M.box(0.12, 0.75, 0.05, C.orange); b.position.y = 0.35; b.rotation.z = i * Math.PI * 2 / 3;
      const pivot = new THREE.Group(); pivot.rotation.z = i * Math.PI * 2 / 3; pivot.add(M.box(0.14, 0.8, 0.06, C.orange).translateY(0.42)); blades.add(pivot);
    }
    blades.rotation.x = Math.PI / 2;
    ctx.add(P.wire([[-1.2, 0.65, 0], [-0.7, 0.65, 0]], C.orange, 0.04));
    ctx.add(P.wire([[0.7, 0.65, 0], [1.5, 0.9, 0]], C.orange, 0.04));
    const led = M.sph(0.16, C.red, { mat: { emissive: C.red, emissiveIntensity: 0.1 } }); led.position.set(0, 1.35, 0); ctx.add(led);
    const lab = ctx.label('传感器 → 控制器 → 执行器', '#9fd8ff', 0.42); lab.position.set(0, 2.8, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const temp = num(p, 'temp', 45), th = num(p, 'threshold', 60);
        const on = temp >= th;
        const Vout = on ? 5.0 : clamp(temp / th * 4.5, 0.2, 4.5);
        if (on) blades.rotation.z += 0.25;
        led.material.emissiveIntensity = on ? 2.5 : 0.1;
        return { Vout: Vout, state: on ? '执行器启动（降温/报警）' : '待机' };
      }
    };
  });

  // ===== 8 赫兹实验 =====
  reg('hertz', function (ctx) {
    const base = M.box(5, 0.16, 2.0, C.dark); base.position.y = 0.08; ctx.add(base);
    const s1 = M.sph(0.42, C.metal || 0x9ca3af); s1.position.set(-0.7, 1.7, 0); ctx.add(s1);
    const s2 = M.sph(0.42, C.metal || 0x9ca3af); s2.position.set(0.7, 1.7, 0); ctx.add(s2);
    const rod1 = M.cyl(0.08, 0.08, 2.8, C.orange); rod1.rotation.z = Math.PI / 2; rod1.position.set(-2.2, 1.7, 0); ctx.add(rod1);
    const rod2 = rod1.clone(); rod2.position.x = 2.2; ctx.add(rod2);
    const p1 = M.cyl(0.06, 0.06, 1.7, C.gray); p1.position.set(-0.7, 0.85, 0); ctx.add(p1);
    const p2 = p1.clone(); p2.position.x = 0.7; ctx.add(p2);
    const sparks = [];
    for (let i = 0; i < 6; i++) { const s = P.lineSeg([[0, 0, 0], [1, 1, 0]], C.cyan, 0.9); sparks.push(s); ctx.add(s); }
    const lab = ctx.label('火花放电产生电磁波：c = λf', '#9fd8ff', 0.42); lab.position.set(0, 3.3, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const gap = num(p, 'gap', 0.6), voltage = num(p, 'voltage', 6000), freq = num(p, 'freq', 4);
        const Vb = 3000 * gap;
        const sparkOn = voltage >= Vb;
        const lambda = 300 / freq;
        const g = clamp(gap * 0.35, 0.18, 0.9);
        s1.position.x = -g; s2.position.x = g;
        const flick = Math.sin(t * 22) > -0.2;
        sparks.forEach(function (s, i) {
          s.visible = sparkOn && flick && i < 4;
          if (s.visible) {
            const pts = [];
            for (let k = 0; k <= 8; k++) {
              const u = k / 8;
              pts.push(new THREE.Vector3(-g + 2 * g * u, 1.7 + (Math.sin(k * 7 + i * 2 + Math.floor(t * 30)) * 0.1), (Math.sin(k * 5 + i) * 0.08)));
            }
            s.geometry.dispose(); s.geometry = new THREE.BufferGeometry().setFromPoints(pts);
          }
        });
        return { spark: sparkOn ? '击穿放电' : '未击穿', V: Vb, lambda: lambda };
      }
    };
  });

  // ===== 9 直流电动机 =====
  reg('motor', function (ctx) {
    const north = pole(0.9, C.red, 'N', 0.5); north.position.set(-2.0, 1.9, 0); ctx.add(north);
    const south = pole(0.9, C.blue, 'S', 0.5); south.position.set(2.0, 1.9, 0); ctx.add(south);
    const rotor = new THREE.Group(); rotor.position.set(0, 1.9, 0); ctx.add(rotor);
    const coil = new THREE.Group(); rotor.add(coil);
    coil.add(M.box(1.1, 1.3, 0.12, C.orange).translateZ(0.55));
    coil.add(M.box(1.1, 1.3, 0.12, C.orange).translateZ(-0.55));
    coil.add(M.box(0.12, 1.3, 1.1, C.orange).translateX(0.55));
    coil.add(M.box(0.12, 1.3, 1.1, C.orange).translateX(-0.55));
    coil.add(M.box(0.12, 0.12, 1.2, C.orange).translateY(0.68));
    coil.add(M.box(0.12, 0.12, 1.2, C.orange).translateY(-0.68));
    const axis = M.cyl(0.08, 0.08, 4.2, C.gray); axis.rotation.z = Math.PI / 2; axis.position.set(0, 1.9, 0); ctx.add(axis);
    const split = M.torus(0.25, 0.07, C.yellow); split.position.set(-1.2, 1.9, 0); split.rotation.y = Math.PI / 2; ctx.add(split);
    const lab = ctx.label('通电线圈在磁场中受力转动', '#9fd8ff', 0.42); lab.position.set(0, 3.8, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const I = num(p, 'I', 2), B = num(p, 'B', 0.7), turns = Math.round(num(p, 'turns', 40));
        const torque = turns * I * B * 0.00025;
        const speed = Math.min(3000, Math.round(600 * I * B / Math.max(turns, 10) * 20));
        rotor.rotation.y += clamp(I * B * 1.4, 0.05, 6) * 0.03;
        return { torque: torque, speed: speed };
      }
    };
  });

  // ===== 10 变压器 =====
  reg('transformer', function (ctx) {
    const coreMat = { color: 0x64748b, metalness: 0.5, roughness: 0.4 };
    ctx.add(M.box(0.5, 2.8, 2.2, 0x64748b, { mat: coreMat }).translateX(-1.0).translateY(2.2));
    ctx.add(M.box(0.5, 2.8, 2.2, 0x64748b, { mat: coreMat }).translateX(1.0).translateY(2.2));
    ctx.add(M.box(2.5, 0.5, 2.2, 0x64748b, { mat: coreMat }).translateY(3.35));
    ctx.add(M.box(2.5, 0.5, 2.2, 0x64748b, { mat: coreMat }).translateY(1.05));
    for (let i = 0; i < 9; i++) {
      const c1 = M.torus(0.55, 0.1, C.orange); c1.rotation.x = Math.PI / 2; c1.position.set(-1.0, 1.65 + i * 0.2, 0); ctx.add(c1);
      const c2 = M.torus(0.55, 0.1, C.cyan); c2.rotation.x = Math.PI / 2; c2.position.set(1.0, 1.65 + i * 0.2, 0); ctx.add(c2);
    }
    const l1 = ctx.label('原线圈 n₁', '#ffd28a', 0.34); l1.position.set(-1.0, 4.2, 0); ctx.add(l1);
    const l2 = ctx.label('副线圈 n₂', '#9fd8ff', 0.34); l2.position.set(1.0, 4.2, 0); ctx.add(l2);
    const lab = ctx.label('U₁/U₂ = n₁/n₂', '#9fd8ff', 0.46); lab.position.set(0, 5.0, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const U1 = num(p, 'U1', 120), n1 = Math.max(50, Math.round(num(p, 'n1', 500))), n2 = Math.max(20, Math.round(num(p, 'n2', 150)));
        const U2 = U1 * n2 / n1;
        const ratio = n1 / n2;
        return { U2: U2, ratio: ratio };
      }
    };
  });

  // ===== 11 安培力 =====
  reg('wireForce', function (ctx) {
    const nP = pole(0.8, C.red, 'N', 0.45); nP.position.set(0, 1.8, -2.1); ctx.add(nP);
    const sP = pole(0.8, C.blue, 'S', 0.45); sP.position.set(0, 1.8, 2.1); ctx.add(sP);
    const rod = M.cyl(0.09, 0.09, 3.4, C.orange); rod.rotation.z = Math.PI / 2; rod.position.set(0, 1.8, 0); ctx.add(rod);
    const rod2 = M.cyl(0.09, 0.09, 3.4, C.orange); rod2.rotation.z = Math.PI / 2; rod2.position.set(0, 1.05, 0); ctx.add(rod2);
    const railL = M.box(0.08, 0.12, 4.0, C.gray); railL.position.set(-1.7, 1.05, 0); ctx.add(railL);
    const railR = railL.clone(); railR.position.x = 1.7; ctx.add(railR);
    const arrow = P.arrow(C.green); ctx.add(arrow);
    const aI = P.arrow(C.yellow); ctx.add(aI);
    const lab = ctx.label('安培力 F = BIL（左手定则）', '#9fd8ff', 0.44); lab.position.set(0, 3.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const I = num(p, 'I', 4), L = num(p, 'L', 0.5), B = num(p, 'B', 0.5);
        const F = B * I * L;
        P.placeArrow(arrow, 0, 1.8, 0, 0, 1, 0, 0.4 + clamp(F * 0.35, 0.1, 1.0));
        P.placeArrow(aI, -1.1, 1.8, 0, 1, 0, 0, 0.4 + clamp(I * 0.1, 0.1, 0.9));
        rod.position.x = Math.sin(t * 1.5) * 0.25 * clamp(F, 0.1, 1.5);
        rod2.position.x = rod.position.x;
        return { F: F, dir: '垂直纸面向外（+z）' };
      }
    };
  });

  // ===== 12 条形磁铁的磁场 =====
  reg('barMagnet', function (ctx) {
    const magnets = [];
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group();
      const n = pole(0.7, C.red, 'N', 0.36); n.position.x = 0.72; g.add(n);
      const bodyN = M.box(1.0, 0.7, 0.7, C.red); bodyN.position.x = 0.22; g.add(bodyN);
      const bodyS = M.box(1.0, 0.7, 0.7, C.blue); bodyS.position.x = -0.22; g.add(bodyS);
      const s = pole(0.7, C.blue, 'S', 0.36); s.position.x = -0.72; g.add(s);
      g.position.set(0, 1.6, (i - 1) * 1.15);
      ctx.add(g); magnets.push(g);
    }
    const lines = [];
    for (let i = 0; i < 8; i++) {
      const curve = new THREE.EllipseCurve(-1.6, 1.6, 2.8, 1.4, -1.1, 1.1, false, 0);
      const pts = curve.getPoints(36).map(function (pt) { return new THREE.Vector3(-1.6 + (pt.x + 1.6), 1.6 + Math.sin(pt.y) * 0.0, 0); });
    }
    const fieldMat = { color: 0x60a5fa, transparent: true, opacity: 0.45 };
    for (let k = -1; k <= 1; k++) {
      for (let j = 0; j < 2; j++) {
        const pts = [];
        const sign = j === 0 ? 1 : -1;
        for (let s = 0; s <= 30; s++) {
          const u = s / 30, a = -Math.PI * 0.75 + u * Math.PI * 1.5;
          pts.push(new THREE.Vector3(Math.cos(a) * 2.5, 1.6 + Math.sin(a) * 1.0 * sign, k * 1.15));
        }
        const lg = new THREE.BufferGeometry().setFromPoints(pts);
        const line = new THREE.Line(lg, new THREE.LineBasicMaterial(fieldMat)); ctx.add(line); lines.push(line);
      }
    }
    const lab = ctx.label('磁体外部磁感线由 N 极指向 S 极', '#9fd8ff', 0.4); lab.position.set(0, 3.7, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const strength = num(p, 'strength', 6), count = Math.max(1, Math.min(3, Math.round(num(p, 'magnets', 1))));
        for (let i = 0; i < 3; i++) magnets[i].visible = i < count;
        for (let i = 0; i < lines.length; i++) { lines[i].visible = i < count * 6; }
        const B = strength * count * 2.4;
        return { B: B, state: count > 1 ? '同向并排叠加，磁场增强' : '单个条形磁铁：两极磁场最强' };
      }
    };
  });

  // ===== 13 LC 振荡电路 =====
  reg('lcOsc', function (ctx) {
    const coil = new THREE.Group(); coil.position.set(-1.7, 1.3, 0);
    coil.add(M.cyl(0.32, 0.32, 1.0, C.gray).rotateZ(Math.PI / 2));
    for (let i = 0; i < 7; i++) { const r = M.torus(0.45, 0.07, C.orange); r.rotation.y = Math.PI / 2; r.position.x = -0.5 + i * 0.16; coil.add(r); }
    ctx.add(coil);
    const p1 = M.box(0.12, 1.5, 1.5, C.red); p1.position.set(1.7, 1.5, -0.8); ctx.add(p1);
    const p2 = M.box(0.12, 1.5, 1.5, C.blue); p2.position.set(1.7, 1.5, 0.8); ctx.add(p2);
    const glow = M.sph(0.35, C.cyan, { mat: { emissive: C.cyan, emissiveIntensity: 1.2, transparent: true, opacity: 0.6 } }); glow.position.set(1.7, 1.5, 0); ctx.add(glow);
    ctx.add(P.wire([[-2.3, 1.85, 0], [-2.3, 3.0, 0], [1.7, 3.0, 0], [1.7, 2.25, 0.8]], C.orange, 0.04));
    ctx.add(P.wire([[-2.3, 0.75, 0], [-2.3, 0.2, 0], [1.7, 0.2, 0], [1.7, 0.75, -0.8]], C.orange, 0.04));
    ctx.add(P.wire([[1.7, 3.0, 0], [1.7, 2.25, -0.8]], C.orange, 0.04));
    const lab = ctx.label('LC 振荡：电场能与磁场能相互转化', '#9fd8ff', 0.4); lab.position.set(0, 3.8, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const Lm = num(p, 'L', 50), Cm = num(p, 'C', 20);
        const L = Lm * 1e-3, Cc = Cm * 1e-6;
        const T = 2 * Math.PI * Math.sqrt(L * Cc);
        const f = 1 / T;
        const Z = Math.sqrt(L / Cc);
        const phase = t * 2 * Math.PI / Math.max(T * 2.5, 0.2);
        glow.scale.setScalar(0.6 + 0.6 * Math.pow(Math.abs(Math.sin(phase)), 1.2));
        glow.material.opacity = 0.25 + 0.55 * Math.abs(Math.sin(phase));
        return { T: T * 1000, f: f, Z: Z };
      }
    };
  });

  // ===== 14 库仑扭秤 =====
  reg('coulomb', function (ctx) {
    const base = M.box(4, 0.16, 2.4, C.dark); base.position.y = 0.08; ctx.add(base);
    const pillar = M.cyl(0.12, 0.12, 3.6, C.gray); pillar.position.set(0, 1.8, 0); ctx.add(pillar);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.2, 28, 1, true), M.glass()); glass.position.y = 2.1; ctx.add(glass);
    const thread = M.cyl(0.02, 0.02, 1.8, C.white, { seg: 8 }); thread.position.y = 3.3; ctx.add(thread);
    const beam = new THREE.Group(); beam.position.set(0, 2.4, 0); ctx.add(beam);
    beam.add(M.box(2.0, 0.06, 0.06, C.orange));
    const b1 = M.sph(0.2, C.blue); b1.position.x = -1.0; beam.add(b1);
    const b2 = M.sph(0.2, C.red); b2.position.x = 1.0; beam.add(b2);
    const c1 = M.sph(0.22, C.blue); c1.position.set(-1.55, 2.4, 0); ctx.add(c1);
    const c2 = M.sph(0.22, C.red); c2.position.set(1.55, 2.4, 0); ctx.add(c2);
    const lab = ctx.label('库仑定律 F = kq₁q₂/r²', '#9fd8ff', 0.44); lab.position.set(0, 4.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const q1 = num(p, 'q1', 4), q2 = num(p, 'q2', 6), r = num(p, 'r', 0.3);
        const F = K * (q1 * 1e-8) * (q2 * 1e-8) / (r * r);
        const angle = F / 2.4e-4 * 10;
        beam.rotation.y = clamp(angle * 0.05, -0.8, 0.8);
        thread.rotation.y = beam.rotation.y;
        c1.position.x = -clamp(r * 5.2, 0.8, 2.2);
        c2.position.x = clamp(r * 5.2, 0.8, 2.2);
        return { F: F, angle: angle };
      }
    };
  });

  // ===== 15 交流发电机模型 =====
  reg('dcGenerator', function (ctx) {
    const nP = pole(0.9, C.red, 'N', 0.48); nP.position.set(-2.05, 1.9, 0); ctx.add(nP);
    const sP = pole(0.9, C.blue, 'S', 0.48); sP.position.set(2.05, 1.9, 0); ctx.add(sP);
    const rotor = new THREE.Group(); rotor.position.set(0, 1.9, 0); ctx.add(rotor);
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3;
      const part = M.box(0.12, 1.5, 0.12, C.orange);
      part.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55);
      part.rotation.y = -a; rotor.add(part);
    }
    const axis = M.cyl(0.07, 0.07, 4.6, C.gray); axis.rotation.z = Math.PI / 2; axis.position.y = 1.9; ctx.add(axis);
    const ring = M.torus(0.3, 0.07, C.yellow); ring.rotation.y = Math.PI / 2; ring.position.set(-1.4, 1.9, 0); ctx.add(ring);
    const lamp = M.sph(0.2, C.cyan, { mat: { emissive: C.cyan, emissiveIntensity: 0.6 } }); lamp.position.set(1.4, 2.5, 0); ctx.add(lamp);
    const lab = ctx.label('线圈在磁场中转动产生交变电动势', '#9fd8ff', 0.4); lab.position.set(0, 3.8, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const rpm = num(p, 'rpm', 300), B = num(p, 'B', 0.5), turns = Math.round(num(p, 'turns', 200));
        const omega = 2 * Math.PI * rpm / 60;
        const emf = turns * B * 0.02 * omega;
        const f = rpm / 60;
        rotor.rotation.y = t * clamp(omega * 0.35, 0.4, 8);
        lamp.material.emissiveIntensity = 0.3 + 0.7 * Math.abs(Math.sin(t * Math.max(f, 1) * 2));
        return { emf: emf, f: f };
      }
    };
  });

  // ===== 16 涡流驱动 =====
  reg('eddyDrive', function (ctx) {
    const base = M.box(5, 0.16, 3, C.dark); base.position.y = 0.08; ctx.add(base);
    const post = M.cyl(0.1, 0.1, 3.0, C.gray); post.position.set(-1.8, 1.5, 0); ctx.add(post);
    const copper = M.cyl(1.15, 1.15, 0.12, 0xd97706, { mat: { metalness: 0.75, roughness: 0.3 } }); copper.position.set(0, 1.5, 0); ctx.add(copper);
    const axis = M.cyl(0.05, 0.05, 3.0, C.gray); axis.position.set(0, 1.5, 0); ctx.add(axis);
    const arm = new THREE.Group(); arm.position.set(0, 1.5, 0); ctx.add(arm);
    arm.add(M.box(2.4, 0.08, 0.2, C.gray));
    const mag = pole(0.45, C.red, 'N', 0.3); mag.position.set(1.0, 0, 0); arm.add(mag);
    const mag2 = pole(0.45, C.blue, 'S', 0.3); mag2.position.set(-1.0, 0, 0); arm.add(mag2);
    const eddy = [];
    for (let i = 0; i < 5; i++) { const r = M.torus(0.35 + i * 0.13, 0.03, C.cyan, { mat: { transparent: true, opacity: 0.6 } }); r.rotation.x = Math.PI / 2; r.position.y = 1.58; eddy.push(r); ctx.add(r); }
    const lab = ctx.label('旋转磁场在铝盘中产生涡流，涡流受安培力驱动铝盘', '#9fd8ff', 0.28); lab.position.set(0, 3.3, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const rpm = num(p, 'rpm', 600), field = num(p, 'field', 0.6);
        const slip = clamp(0.15 / field, 0.08, 0.4);
        const speed = rpm * (1 - slip);
        const torque = field * rpm * 0.00025;
        arm.rotation.y = t * clamp(rpm / 60 * 0.25, 0.3, 7);
        copper.rotation.y = t * clamp(speed / 60 * 0.25, 0.2, 6);
        eddy.forEach(function (r, i) { r.material.opacity = 0.25 + 0.35 * Math.abs(Math.sin(t * 3 + i)); });
        return { speed: speed, slip: slip * 100, torque: torque };
      }
    };
  });

  // ===== 17 带电粒子在电场中的偏转 =====
  reg('particleE', function (ctx) {
    const pTop = M.box(2.8, 0.12, 1.6, C.red); pTop.position.set(-0.3, 2.35, 0); ctx.add(pTop);
    const pBot = M.box(2.8, 0.12, 1.6, C.blue); pBot.position.set(-0.3, 1.05, 0); ctx.add(pBot);
    const l1 = ctx.label('+', '#ffffff', 0.32); l1.position.set(-1.8, 2.35, 0); ctx.add(l1);
    const l2 = ctx.label('−', '#ffffff', 0.32); l2.position.set(-1.8, 1.05, 0); ctx.add(l2);
    const gun = M.cyl(0.18, 0.18, 0.6, C.dark); gun.rotation.z = Math.PI / 2; gun.position.set(-2.6, 1.7, 0); ctx.add(gun);
    const screen = M.box(0.08, 3.2, 2.4, 0x1e293b); screen.position.set(2.0, 1.7, 0); ctx.add(screen);
    const dot = M.cyl(0.12, 0.12, 0.05, C.yellow, { mat: { emissive: C.yellow, emissiveIntensity: 1.5 } }); dot.rotation.z = Math.PI / 2; ctx.add(dot);
    const beam = P.lineSeg([[-2.3, 1.7, 0], [2.0, 1.7, 0]], C.cyan, 0.8); ctx.add(beam);
    const lab = ctx.label('电场偏转：y = ½at²，a = qU/(md)', '#9fd8ff', 0.36); lab.position.set(0, 3.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const U = num(p, 'U', 150), d = num(p, 'd', 4), v = num(p, 'v', 5) * 1e6;
        const E = U / (d / 100);
        const a = E_CHARGE * E / M_ELECTRON;
        const a13 = a / 1e13;
        const L = 0.05;
        const tt = L / v;
        const y = 0.5 * a * tt * tt;
        const angle = Math.atan(a * L / (v * v)) * 180 / Math.PI;
        const ymm = y * 1000;
        const ys = 1.7 + clamp(ymm * 0.008, -0.75, 1.25);
        dot.position.set(1.96, ys, 0);
        const pts = [];
        for (let i = 0; i <= 20; i++) {
          const u = i / 20;
          const xWorld = -2.3 + u * 4.3;
          let yy = 1.7;
          if (xWorld > -1.7) {
            const frac = clamp((xWorld + 1.7) / (xWorld < 1.1 ? (1.1 + 1.7) : 1), 0, 1);
            if (xWorld <= 1.1) {
              const ux = (xWorld + 1.7) / (1.1 + 1.7);
              yy = 1.7 + (ys - 1.7) * ux * ux;
            } else {
              const slope = (ys - 1.7) / 1.0;
              yy = ys + slope * clamp((xWorld - 1.1) / 0.9, 0, 1);
            }
          }
          pts.push(new THREE.Vector3(xWorld, yy, 0));
        }
        beam.geometry.dispose(); beam.geometry = new THREE.BufferGeometry().setFromPoints(pts);
        return { a: a13, y: ymm, angle: angle };
      }
    };
  });

  // ===== 18 通电螺线管 =====
  reg('solenoid', function (ctx) {
    const core = M.cyl(0.45, 0.45, 4.2, 0x9ca3af, { mat: { metalness: 0.8, roughness: 0.3 } }); core.rotation.z = Math.PI / 2; core.position.set(0, 1.7, 0); ctx.add(core);
    for (let i = 0; i < 14; i++) {
      const r = M.torus(0.56, 0.065, C.orange); r.rotation.y = Math.PI / 2; r.position.set(-1.65 + i * 0.25, 1.7, 0); ctx.add(r);
    }
    const nLabel = ctx.label('N', '#ff8a8a', 0.4); nLabel.position.set(2.4, 1.7, 0); ctx.add(nLabel);
    const sLabel = ctx.label('S', '#93c5fd', 0.4); sLabel.position.set(-2.4, 1.7, 0); ctx.add(sLabel);
    const smallNeedles = [];
    for (let i = 0; i < 4; i++) {
      const nd = M.box(0.55, 0.05, 0.12, C.red); nd.position.set(2.8, 0.6 + i * 0.7, 0.8); smallNeedles.push(nd); ctx.add(nd);
    }
    const lab = ctx.label('通电螺线管外部磁场与条形磁铁相似', '#9fd8ff', 0.38); lab.position.set(0, 3.3, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const I = num(p, 'I', 2), turns = Math.round(num(p, 'turns', 400)), hasCore = Math.round(num(p, 'core', 1));
        const n = turns / 0.3;
        const B = MU0 * n * I * (hasCore ? 220 : 1) * 1000;
        const strength = hasCore ? '强（铁芯磁化增强磁场）' : '弱（空气芯）';
        core.material.color.setHex(hasCore ? 0x9ca3af : 0x475569);
        core.visible = true;
        return { B: B, strength: strength };
      }
    };
  });

  // ===== 19 导体棒切割磁感线 =====
  reg('motionalEmf', function (ctx) {
    const railL = M.box(6, 0.1, 0.12, C.gray); railL.position.set(0, 0.55, -0.9); railL.rotation.x = 0.0; ctx.add(railL);
    const railR = railL.clone(); railR.position.z = 0.9; ctx.add(railR);
    const resistor = M.box(0.3, 0.5, 0.5, C.green); resistor.position.set(-2.8, 0.55, 0); ctx.add(resistor);
    const rod = M.cyl(0.08, 0.08, 2.0, C.orange); rod.rotation.x = Math.PI / 2; rod.position.set(0, 0.55, 0); ctx.add(rod);
    const fieldArrows = [];
    for (let ix = -2; ix <= 2; ix++) for (let iz = -1; iz <= 1; iz++) {
      const a = P.arrow(0x60a5fa, 0.03); a.position.set(ix * 1.3, 1.9, iz * 0.9); a.rotation.x = Math.PI; a.scale.y = 1.2; ctx.add(a);
    }
    const af = P.arrow(C.red); ctx.add(af);
    const lab = ctx.label('E = BLv，I = E/R，安培力阻碍相对运动', '#9fd8ff', 0.36); lab.position.set(0, 2.8, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const v = num(p, 'v', 4), B = num(p, 'B', 0.5), L = num(p, 'L', 0.5), R = num(p, 'R', 2);
        const emf = B * L * v, I = emf / R, F = B * I * L;
        const x = Math.sin(t * 1.2) * 1.6;
        rod.position.x = x;
        P.placeArrow(af, x, 0.55, 0, -1, 0, 0, 0.3 + clamp(F * 0.5, 0.1, 0.9));
        return { emf: emf, I: I, F: F };
      }
    };
  });

  // ===== 20 奥斯特实验 =====
  reg('oersted', function (ctx) {
    const base = M.box(4.5, 0.16, 2.4, C.dark); base.position.y = 0.08; ctx.add(base);
    const wire = M.cyl(0.06, 0.06, 4.2, C.orange); wire.position.set(-0.8, 2.2, 0); ctx.add(wire);
    for (let i = 0; i < 4; i++) {
      const r = M.torus(0.6 + i * 0.35, 0.025, C.cyan, { mat: { transparent: true, opacity: 0.35 } });
      r.rotation.x = Math.PI / 2; r.position.set(-0.8, 1.0 + i * 0.55, 0); ctx.add(r);
    }
    const compassBase = M.cyl(0.6, 0.65, 0.18, C.gray); compassBase.position.set(1.6, 0.25, 0); ctx.add(compassBase);
    const compass = new THREE.Group(); compass.position.set(1.6, 0.42, 0); ctx.add(compass);
    const needleN = M.box(0.85, 0.07, 0.12, C.red); needleN.position.x = 0.42; compass.add(needleN);
    const needleS = M.box(0.85, 0.07, 0.12, C.blue); needleS.position.x = -0.42; compass.add(needleS);
    compass.add(M.cyl(0.09, 0.09, 0.1, C.yellow));
    const lab = ctx.label('电流的磁效应：通电导线周围存在磁场', '#9fd8ff', 0.4); lab.position.set(0, 4.7, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const I = num(p, 'I', 3), dist = num(p, 'dist', 8);
        const rm = dist / 100;
        const BuT = Math.abs(MU0 * I / (2 * Math.PI * rm) * 1e6);
        const angle = Math.atan(BuT / 50) * 180 / Math.PI * (I === 0 ? 0 : 1);
        const dir = I > 0 ? '逆时针（俯视）' : (I < 0 ? '顺时针（俯视）' : '无磁场');
        const compX = clamp(dist * 0.22 + 0.9, 1.0, 2.0);
        compass.position.x = compX;
        compassBase.position.x = compX;
        const rot = (I >= 0 ? -1 : 1) * ctx.rad(angle) * (I === 0 ? 0 : 1) + Math.PI * 0.5;
        compass.rotation.y += (rot - compass.rotation.y) * 0.1;
        return { B: BuT, angle: angle, dir: dir };
      }
    };
  });

  // ===== 21 新能源发电 =====
  reg('newEnergy', function (ctx) {
    const ground = M.box(10, 0.16, 5, 0x16311f); ground.position.y = 0.08; ctx.add(ground);
    const tower = M.cyl(0.16, 0.28, 4.4, C.gray); tower.position.set(0, 2.3, 0); ctx.add(tower);
    const nacelle = M.box(0.6, 0.45, 0.45, C.white); nacelle.position.set(0.1, 4.5, 0); ctx.add(nacelle);
    const hub = new THREE.Group(); hub.position.set(0.45, 4.5, 0); ctx.add(hub);
    for (let i = 0; i < 3; i++) {
      const blade = M.box(0.12, 2.1, 0.35, C.white); blade.position.y = 1.05;
      const holder = new THREE.Group(); holder.rotation.x = i * Math.PI * 2 / 3; holder.add(blade); hub.add(holder);
    }
    const house = M.box(1.1, 0.8, 1.0, C.dark); house.position.set(3.2, 0.55, 1.0); ctx.add(house);
    const wire = P.wire([[0.75, 4.28, 0], [0.75, 0.3, 0], [2.7, 0.3, 1.0]], C.orange, 0.035); ctx.add(wire);
    const lab = ctx.label('风能 → 机械能 → 电能', '#9fd8ff', 0.42); lab.position.set(0, 5.7, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const wind = num(p, 'wind', 8), area = num(p, 'area', 6), eff = num(p, 'eff', 40) / 100;
        const power = 0.5 * 1.29 * area * Math.pow(wind, 3) * eff;
        const voltage = Math.sqrt(power * 2);
        hub.rotation.x = t * clamp(wind * 0.35, 0.2, 5);
        return { power: power, voltage: voltage };
      }
    };
  });

  // ===== 22 涡流阻尼 =====
  reg('eddyDamping', function (ctx) {
    const stand = new THREE.Group(); stand.position.set(0, 0, 0);
    const arm = M.box(4.4, 0.14, 0.3, C.gray); arm.position.set(0, 3.8, 0); stand.add(arm);
    const post = M.cyl(0.1, 0.1, 3.8, C.gray); post.position.set(-2.1, 1.9, 0); stand.add(post);
    ctx.add(stand);
    const pivot = new THREE.Group(); pivot.position.set(0, 3.7, 0); ctx.add(pivot);
    pivot.add(M.box(0.06, 1.9, 0.1, C.white).translateY(-0.95));
    const plate = M.box(0.65, 0.75, 0.06, 0xd97706, { mat: { metalness: 0.7, roughness: 0.3 } }); plate.position.y = -1.95; pivot.add(plate);
    const nP = pole(0.5, C.red, 'N', 0.32); nP.position.set(-0.45, 1.7, 0); ctx.add(nP);
    const sP = pole(0.5, C.blue, 'S', 0.32); sP.position.set(0.45, 1.7, 0); ctx.add(sP);
    const lab = ctx.label('涡流阻尼：导体在磁场中运动受到阻碍', '#9fd8ff', 0.38); lab.position.set(0, 4.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const B = num(p, 'B', 0.5), v = num(p, 'speed', 2);
        const F = 0.8 * B * B * v;
        const time = 0.2 * v / Math.max(F, 1e-4);
        const tt = (t % 4.0);
        const damp = Math.exp(-tt / Math.max(time * 0.5, 0.2));
        pivot.rotation.z = Math.sin(tt * 5.2) * 0.55 * damp;
        return { F: F, time: time };
      }
    };
  });

  // ===== 23 点电荷的电场 =====
  reg('pointCharge', function (ctx) {
    const floor = M.box(6, 0.1, 3, 0x142033); floor.position.y = 0.05; ctx.add(floor);
    const q1 = M.sph(0.45, C.red); ctx.add(q1);
    const q2 = M.sph(0.45, C.blue); ctx.add(q2);
    const lab1 = ctx.label('q₁', '#ffffff', 0.36); ctx.add(lab1);
    const lab2 = ctx.label('q₂', '#ffffff', 0.36); ctx.add(lab2);
    const mid = M.sph(0.12, C.yellow); ctx.add(mid);
    const ae = P.arrow(C.green); ctx.add(ae);
    const ring = M.torus(1.0, 0.03, C.cyan, { mat: { transparent: true, opacity: 0.4 } }); ring.rotation.x = Math.PI / 2; ring.position.y = 1.7; ctx.add(ring);
    const lab = ctx.label('E = kQ/r²，沿电场线方向电势降低', '#9fd8ff', 0.36); lab.position.set(0, 3.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const q1v = num(p, 'q1', 3), q2v = num(p, 'q2', -3), r = num(p, 'r', 0.5);
        const sep = clamp(r * 3.2, 0.8, 2.6);
        const E = K * (q1v - q2v) * 1e-9 / Math.pow(r / 2, 2);
        const V = K * (q1v + q2v) * 1e-9 / (r / 2);
        q1.position.set(-sep, 1.7, 0); q2.position.set(sep, 1.7, 0);
        q1.material.color.setHex(q1v >= 0 ? 0xff6b6b : 0x4c8dff);
        q2.material.color.setHex(q2v >= 0 ? 0xff6b6b : 0x4c8dff);
        lab1.position.set(-sep, 2.4, 0); lab2.position.set(sep, 2.4, 0);
        lab1.material.map = P.label((q1v >= 0 ? '+' : '') + q1v, '#ffffff', 0.3).material.map;
        lab2.material.map = P.label((q2v >= 0 ? '+' : '') + q2v, '#ffffff', 0.3).material.map;
        P.placeArrow(ae, 0, 1.7, 0, E >= 0 ? 1 : -1, 0, 0, 0.3 + clamp(Math.abs(E) / 200, 0.1, 1.1));
        ring.scale.set(sep * 0.55, sep * 0.55, 1);
        let state = '同种电荷相斥';
        if (q1v * q2v < 0) state = '异种电荷相吸';
        else if (q1v === 0 || q2v === 0) state = '单个点电荷的电场';
        return { E: E, V: V, state: state };
      }
    };
  });

  // ================= 电路 · 16 组 =================
  function board(ctx) {
    const b = M.box(7.2, 4.2, 0.18, 0x101a2c); b.position.set(0, 2.1, -0.22); ctx.add(b);
    return b;
  }
  function battery(ctx, x, y) {
    const g = new THREE.Group(); g.position.set(x, y, 0.15);
    g.add(M.box(1.2, 0.62, 0.4, C.green));
    g.add(M.cyl(0.1, 0.1, 0.22, C.gray).rotateX(Math.PI / 2).translateX(0.62).translateY(0.18));
    g.add(M.cyl(0.1, 0.1, 0.22, C.gray).rotateX(Math.PI / 2).translateX(0.62).translateY(-0.18));
    ctx.add(g); return g;
  }
  function meter(ctx, x, y, txt, color) {
    const g = new THREE.Group(); g.position.set(x, y, 0.2);
    g.add(M.box(1.5, 1.2, 0.45, 0x1e293b));
    const dial = M.cyl(0.42, 0.42, 0.06, C.white); dial.rotation.x = Math.PI / 2; dial.position.z = 0.26; g.add(dial);
    const needle = M.box(0.05, 0.42, 0.04, C.red); needle.position.set(0, 0.1, 0.31); g.add(needle);
    g.userData.needle = needle;
    g.add(P.label(txt, color || '#9fd8ff', 0.26).translateY(0.68).translateZ(0.3));
    ctx.add(g); return g;
  }
  function lamp(ctx, x, y, color) {
    const g = new THREE.Group(); g.position.set(x, y, 0.2);
    g.add(M.cyl(0.34, 0.4, 0.32, C.gray));
    const bulb = M.sph(0.36, color || 0xfff2a8, { mat: { emissive: 0xffdd55, emissiveIntensity: 0.05 } }); bulb.position.y = 0.55; g.add(bulb);
    g.userData.bulb = bulb; ctx.add(g); return g;
  }
  function switchG(ctx, x, y, closed) {
    const g = new THREE.Group(); g.position.set(x, y, 0.15);
    g.add(M.box(0.8, 0.3, 0.3, C.dark));
    const blade = M.box(0.7, 0.08, 0.12, C.orange); blade.position.set(0.35, 0, 0.12); blade.geometry.translate(-0.35, 0, 0); g.add(blade);
    ctx.add(g); return g;
  }
  function rectWire(pts, color) { return P.wire(pts, color || C.orange, 0.045); }
  function dots(ctx, n) {
    const arr = [];
    for (let i = 0; i < n; i++) { const d = M.sph(0.09, C.cyan, { mat: { emissive: C.cyan, emissiveIntensity: 1.4 } }); ctx.add(d); arr.push(d); }
    return arr;
  }
  function flowLoop(arr, path, t, speed) {
    // path: array of [x,y] corners forming closed loop
    let total = 0; const segs = [];
    for (let i = 0; i < path.length; i++) {
      const a = path[i], b = path[(i + 1) % path.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push({ a: a, b: b, l: l }); total += l;
    }
    for (let i = 0; i < arr.length; i++) {
      let d = ((i / arr.length + t * speed) % 1 + 1) % 1 * total;
      for (let j = 0; j < segs.length; j++) {
        const s = segs[j];
        if (d <= s.l) {
          const k = d / s.l;
          arr[i].position.set(s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k, 0.42);
          break;
        }
        d -= s.l;
      }
      arr[i].visible = true;
    }
  }
  const LOOP = [[-2.6, 0.9], [-2.6, 3.2], [2.6, 3.2], [2.6, 0.9]];

  reg('circuit:ohm', function (ctx) {
    board(ctx); battery(ctx, -2.6, 2.1);
    const res = M.cyl(0.28, 0.28, 1.4, C.orange); res.rotation.z = Math.PI / 2; res.position.set(0, 3.2, 0.2); ctx.add(res);
    const am = meter(ctx, 2.6, 2.1, 'A');
    const sw = switchG(ctx, 0, 0.9, true);
    ctx.add(rectWire([[-2.6, 0.9], [-2.6, 0.9]], C.orange));
    ctx.add(rectWire([[-2.6, 0.9], [2.6, 0.9]], C.orange));
    ctx.add(rectWire([[-2.6, 3.2], [-2.6, 0.9]], C.orange));
    ctx.add(rectWire([[-2.6, 3.2], [2.6, 3.2]], C.orange));
    ctx.add(rectWire([[2.6, 3.2], [2.6, 0.9]], C.orange));
    const ds = dots(ctx, 14);
    const lab = ctx.label('I = U / R', '#9fd8ff', 0.5); lab.position.set(0, 4.4, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const U = num(p, 'U', 6), R = num(p, 'R', 10);
        const on = num(p, 'switchState', 1) >= 0.5;
        const I = on ? U / R : 0, P = U * I;
        am.userData.needle.rotation.z = clamp(I * 2.2, 0, 1.1);
        sw.children[1].rotation.z = on ? 0 : 0.55;
        ds.forEach(function (d) { d.visible = on; });
        if (on) flowLoop(ds, LOOP, t, clamp(I * 0.18, 0.01, 1.2));
        res.material.emissive = new THREE.Color(I > 0 ? 0x3a1c00 : 0x000000);
        return { I: I, P: P };
      }
    };
  });

  reg('circuit:ammeter', function (ctx) {
    board(ctx);
    const am = meter(ctx, 0, 2.0, 'A');
    const lp = lamp(ctx, 2.55, 1.2, 0xffd166);
    const res = M.cyl(0.25, 0.25, 1.1, C.orange); res.rotation.z = Math.PI / 2; res.position.set(-2.6, 2.0, 0.2); ctx.add(res);
    ctx.add(rectWire([[-2.6, 1.2], [-2.6, 2.9], [-0.75, 2.9], [-0.75, 2.0]], C.orange));
    ctx.add(rectWire([[0.75, 2.0], [2.55, 2.0], [2.55, 1.2]], C.orange));
    ctx.add(rectWire([[-2.6, 1.2], [2.55, 1.2]], C.orange));
    const lab = ctx.label('电流表串联在电路中，选合适量程', '#9fd8ff', 0.34); lab.position.set(0, 4.2, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const U = num(p, 'U', 6), R = num(p, 'R', 12);
        const range = Math.round(num(p, 'range', 1)) === 2 ? 3 : 0.6;
        const I = U / R;
        const over = I > range;
        const reading = over ? range : I;
        am.userData.needle.rotation.z = clamp(I / range, 0, 1.12) * 1.0;
        lp.userData.bulb.material.emissiveIntensity = clamp(I * 1.5, 0.05, 1.8);
        return { I: I, reading: reading, state: over ? '超量程（应换大量程）' : (I < range * 0.18 ? '量程偏大（读数误差大）' : '量程合适') };
      }
    };
  });

  reg('circuit:rheostat', function (ctx) {
    board(ctx); battery(ctx, -2.7, 1.1);
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.4, 16), M.mat(C.orange)); coil.rotation.z = Math.PI / 2; coil.position.set(-0.3, 2.9, 0.3); ctx.add(coil);
    const rod = M.cyl(0.05, 0.05, 3.6, C.gray); rod.rotation.z = Math.PI / 2; rod.position.set(-0.3, 3.6, 0.3); ctx.add(rod);
    const wiper = new THREE.Group(); wiper.position.set(-0.3, 3.6, 0.3);
    wiper.add(M.box(0.22, 1.0, 0.22, C.yellow).translateY(-0.5)); wiper.add(M.box(0.4, 0.16, 0.5, C.blue));
    ctx.add(wiper);
    const lp = lamp(ctx, 2.65, 1.1, 0xffd166);
    ctx.add(rectWire([[-2.7, 1.1], [-2.7, 2.9], [-2.0, 2.9]], C.orange));
    ctx.add(rectWire([[1.4, 2.9], [2.65, 2.9], [2.65, 1.1]], C.orange));
    ctx.add(rectWire([[-2.7, 1.1], [2.65, 1.1]], C.orange));
    const ds = dots(ctx, 12);
    const lab = ctx.label('滑动变阻器“一上一下”接入电路', '#9fd8ff', 0.36); lab.position.set(0, 4.7, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const U = num(p, 'U', 6), Rmax = num(p, 'Rmax', 20), slider = num(p, 'slider', 40);
        const R = Rmax * slider / 100;
        const I = U / (R + 10);
        wiper.position.x = -2.0 + (slider / 100) * 3.4;
        lp.userData.bulb.material.emissiveIntensity = clamp(I * 2.2, 0.05, 2.2);
        flowLoop(ds, [[-2.7, 1.1], [-2.7, 2.9], [2.65, 2.9], [2.65, 1.1]], t, clamp(I * 0.2, 0.02, 1.2));
        return { R: R, I: I };
      }
    };
  });

  reg('circuit:bulbPower', function (ctx) {
    board(ctx); battery(ctx, -2.5, 2.0);
    const lp = lamp(ctx, 0.6, 2.0, 0xfff2a8); lp.scale.setScalar(1.25);
    const res = M.cyl(0.25, 0.25, 1.2, C.orange); res.rotation.z = Math.PI / 2; res.position.set(-1.3, 3.15, 0.2); ctx.add(res);
    ctx.add(rectWire([[-2.5, 1.0], [-2.5, 3.15], [2.5, 3.15], [2.5, 1.0], [0.6, 1.0]], C.orange));
    ctx.add(rectWire([[-2.5, 1.0], [0.6, 1.0]], C.orange));
    const lab = ctx.label('P = UI = U²/R，实际功率决定亮度', '#9fd8ff', 0.34); lab.position.set(0, 4.3, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const U = num(p, 'U', 2.5), R = num(p, 'R', 10);
        const I = U / R, P = U * I;
        const rated = 2.5 * 2.5 / 10;
        const ratio = P / rated;
        let state = '正常发光';
        if (ratio < 0.25) state = '很暗（几乎不发光）';
        else if (ratio < 0.8) state = '较暗（实际功率小于额定功率）';
        else if (ratio > 1.25) state = '很亮（实际功率大于额定功率，易烧坏）';
        lp.userData.bulb.material.emissiveIntensity = clamp(ratio * 1.6, 0.03, 3.0);
        lp.userData.bulb.material.color.setHex(ratio < 0.25 ? 0x8a94a6 : 0xfff2a8);
        return { I: I, P: P, state: state };
      }
    };
  });

  reg('circuit:household', function (ctx) {
    board(ctx);
    const home = M.box(2.2, 1.5, 0.7, C.dark); home.position.set(-1.6, 2.3, 0.3); ctx.add(home);
    const homeWarn = M.box(0.7, 0.9, 0.1, C.orange, { mat: { emissive: 0x3a1c00, emissiveIntensity: 0.2 } });
    homeWarn.position.set(-1.6, 2.3, 0.68); ctx.add(homeWarn);
    const fuse = M.box(0.7, 0.24, 0.24, C.red); fuse.position.set(0.2, 3.2, 0.3); ctx.add(fuse);
    const lp = lamp(ctx, 2.1, 2.3, 0xfff2a8);
    ctx.add(rectWire([[-2.7, 3.2], [0.2, 3.2], [2.1, 3.2], [2.1, 2.9]], C.orange));
    ctx.add(rectWire([[-2.7, 1.2], [2.1, 1.2], [2.1, 1.7]], C.orange));
    ctx.add(rectWire([[0.2, 3.2], [0.2, 1.2]], C.orange));
    const lab = ctx.label('家庭电路：220V 交流电，过载时保险丝熔断', '#9fd8ff', 0.32); lab.position.set(0, 4.4, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const load = num(p, 'load', 800), fuseA = num(p, 'fuse', 10);
        let voltage = num(p, 'voltage', 220);
        if (!(voltage > 0)) voltage = 220;
        const I = load / voltage;
        const Pmax = voltage * fuseA;
        const blown = I > fuseA;
        fuse.material.emissive = new THREE.Color(blown ? 0xff2200 : 0x000000);
        fuse.material.emissiveIntensity = blown ? 2.0 : 0;
        lp.userData.bulb.material.emissiveIntensity = blown ? 0.02 : clamp(load / 1200, 0.15, 2.2);
        homeWarn.material.emissiveIntensity = blown ? 0.02 : 0.4;
        return { I: I, state: blown ? '保险丝熔断（用电器总功率过大）' : '正常', Pmax: Pmax };
      }
    };
  });

  reg('circuit:multimeter', function (ctx) {
    board(ctx);
    const mm = new THREE.Group(); mm.position.set(0, 2.1, 0.25);
    mm.add(M.box(2.2, 2.8, 0.55, 0x1f2937));
    const dial = M.cyl(0.55, 0.55, 0.12, C.white); dial.rotation.x = Math.PI / 2; dial.position.set(0, -0.35, 0.32); mm.add(dial);
    const knob = M.box(0.14, 0.5, 0.12, C.red); knob.position.set(0, -0.35, 0.42); knob.geometry.translate(0, 0.25, 0); mm.add(knob);
    const screen = M.box(1.7, 0.65, 0.06, 0x86efac, { mat: { emissive: 0x22c55e, emissiveIntensity: 0.25 } }); screen.position.set(0, 0.85, 0.31); mm.add(screen);
    ctx.add(mm);
    const probeR = M.cyl(0.08, 0.08, 1.2, C.red); probeR.rotation.z = 0.5; probeR.position.set(1.6, 1.2, 0.3); ctx.add(probeR);
    const probeB = M.cyl(0.08, 0.08, 1.2, C.blue); probeB.rotation.z = -0.5; probeB.position.set(-1.6, 1.2, 0.3); ctx.add(probeB);
    const lab = ctx.label('多用电表检测电路故障：断路、短路、通路', '#9fd8ff', 0.34); lab.position.set(0, 4.3, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const knobV = Math.round(num(p, 'knob', 0)), R = num(p, 'R', 45), sw = Math.round(num(p, 'switchState', 1));
        knob.rotation.z = knobV * -0.9;
        let reading = 0, unit = 'Ω', state = '', I = 6 / Math.max(R, 1);
        if (knobV === 0) {
          if (sw === 0 || R >= 200) { state = '断路（电阻无穷大）'; reading = 999; }
          else if (R <= 1) { state = '短路（电阻几乎为零）'; reading = 0; }
          else { state = '通路正常（电阻 ' + R.toFixed(0) + 'Ω）'; reading = R; }
          unit = 'Ω';
        } else if (knobV === 1) {
          if (sw === 0 || R >= 200) { state = '断路（无电压）'; reading = 0; }
          else { state = '通路（有电压）'; reading = 6.0; }
          unit = 'V';
        } else {
          if (sw === 0 || R >= 200) { state = '断路（无电流）'; reading = 0; }
          else { state = '通路（有电流）'; reading = I; }
          unit = 'A';
        }
        screen.material.emissiveIntensity = 0.2 + 0.2 * Math.abs(Math.sin(t * 2));
        return { reading: reading, state: state };
      }
    };
  });

  reg('circuit:seriesParallel', function (ctx) {
    board(ctx); battery(ctx, -2.6, 1.2);
    function resBlock(x, y, color) { const r = M.cyl(0.26, 0.26, 1.1, color); r.rotation.z = Math.PI / 2; r.position.set(x, y, 0.2); ctx.add(r); return r; }
    const r1s = resBlock(-0.6, 3.2, C.orange), r2s = resBlock(0.9, 3.2, C.cyan);
    const r1p = resBlock(0.2, 3.1, C.orange), r2p = resBlock(0.2, 1.35, C.cyan);
    ctx.add(rectWire([[-2.6, 1.2], [-2.6, 3.2], [3.2, 3.2], [3.2, 1.2], [-2.6, 1.2]], C.orange));
    ctx.add(rectWire([[-1.5, 1.2], [1.4, 1.2], [1.4, 3.2]], C.orange).rotateZ(0));
    const ds = dots(ctx, 14);
    const lab = ctx.label('串联分压，并联分流', '#9fd8ff', 0.44); lab.position.set(0, 4.5, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const mode = Math.round(num(p, 'mode', 0)), R1 = num(p, 'R1', 10), R2 = num(p, 'R2', 20), U = num(p, 'U', 6);
        let Req, I, U1, U2;
        if (mode === 0) { Req = R1 + R2; I = U / Req; U1 = I * R1; U2 = I * R2; }
        else { Req = R1 * R2 / (R1 + R2); I = U / Req; U1 = U; U2 = U; }
        const series = mode === 0;
        r1s.visible = series; r2s.visible = series; r1p.visible = !series; r2p.visible = !series;
        flowLoop(ds, LOOP, t, clamp(I * 0.12, 0.02, 1.2));
        return { Req: Req, I: I, U1: U1, U2: U2 };
      }
    };
  });

  reg('circuit:voltmeter', function (ctx) {
    board(ctx);
    const vm = meter(ctx, 0, 2.2, 'V');
    const res = M.cyl(0.28, 0.28, 1.5, C.orange); res.rotation.z = Math.PI / 2; res.position.set(2.2, 1.1, 0.2); ctx.add(res);
    ctx.add(rectWire([[-0.75, 2.2], [-2.2, 2.2], [-2.2, 1.1], [1.4, 1.1]], C.orange));
    ctx.add(rectWire([[0.75, 2.2], [2.2, 2.2], [2.2, 1.1]], C.orange));
    const lab = ctx.label('电压表并联在用电器两端', '#9fd8ff', 0.42); lab.position.set(0, 4.3, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const U = num(p, 'U', 6), R = num(p, 'R', 15);
        const rangeV = num(p, 'range', 15) >= 9 ? 15 : 3;
        const over = U > rangeV;
        const reading = over ? rangeV : U;
        vm.userData.needle.rotation.z = clamp(U / rangeV, 0, 1.12) * 1.05;
        return { U: U, reading: reading, state: over ? '超量程（应换大量程）' : '量程合适' };
      }
    };
  });

  reg('circuit:voltAmmeter', function (ctx) {
    board(ctx); battery(ctx, -2.6, 1.1);
    const am = meter(ctx, -0.9, 2.9, 'A');
    const vm = meter(ctx, 1.4, 2.9, 'V');
    const rx = M.cyl(0.28, 0.28, 1.0, C.orange); rx.rotation.z = Math.PI / 2; rx.position.set(0.3, 1.2, 0.2); ctx.add(rx);
    const rh = M.cyl(0.22, 0.22, 1.0, C.blue); rh.rotation.z = Math.PI / 2; rh.position.set(2.4, 1.2, 0.2); ctx.add(rh);
    ctx.add(rectWire([[-2.6, 1.1], [-2.6, 2.9], [-1.65, 2.9]], C.orange));
    ctx.add(rectWire([[-0.15, 2.9], [0.65, 2.9], [0.65, 2.9]], C.orange));
    ctx.add(rectWire([[-0.15, 2.9], [0.65, 2.9]], C.orange));
    ctx.add(rectWire([[0.65, 2.9], [2.4, 2.9], [2.4, 1.2]], C.orange));
    ctx.add(rectWire([[-2.6, 1.1], [-0.2, 1.1], [0.3, 1.2], [0.8, 1.2], [1.9, 1.2]], C.orange));
    ctx.add(rectWire([[0.3, 1.2], [0.3, 2.9], [0.3, 2.9]], C.orange));
    ctx.add(rectWire([[0.3, 2.9], [0.3, 2.2], [1.4, 2.2], [1.4, 2.9]], C.orange));
    const lab = ctx.label('伏安法测电阻 R = U/I', '#9fd8ff', 0.44); lab.position.set(0, 4.5, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const U = num(p, 'U', 6), Rx = num(p, 'Rx', 25), Rh = num(p, 'Rh', 20);
        const I = U / (Rx + Rh);
        const Ux = I * Rx;
        const R = Ux / I;
        vm.userData.needle.rotation.z = clamp(Ux / 12, 0, 1.1);
        am.userData.needle.rotation.z = clamp(I / 0.6, 0, 1.1);
        return { R: R, I: I, U: Ux };
      }
    };
  });

  reg('circuit:joule', function (ctx) {
    board(ctx);
    const bk = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.2, 28, 1, true), M.glass());
    bk.position.set(-0.8, 1.5, 0.3); ctx.add(bk);
    const liq = M.cyl(1.1, 1.1, 1.8, C.blue, { mat: { transparent: true, opacity: 0.45, depthWrite: false } }); liq.position.set(-0.8, 1.35, 0.3); ctx.add(liq);
    const heater = new THREE.Group(); heater.position.set(-0.8, 0.9, 0.3);
    for (let i = 0; i < 5; i++) { const r = M.torus(0.42, 0.05, C.red); r.rotation.x = Math.PI / 2; r.position.y = i * 0.26; heater.add(r); }
    heater.add(M.cyl(0.08, 0.08, 1.5, C.gray).translateY(0.9));
    ctx.add(heater);
    const thermo = M.cyl(0.07, 0.07, 2.6, C.white); thermo.position.set(0.9, 1.9, 0.3); ctx.add(thermo);
    const mercury = M.cyl(0.04, 0.04, 1, C.red); ctx.add(mercury);
    const bubbles = [];
    for (let i = 0; i < 10; i++) { const b = M.sph(0.09, 0xe0f2fe, { mat: { transparent: true, opacity: 0.7 } }); bubbles.push(b); ctx.add(b); }
    const lab = ctx.label('焦耳定律 Q = I²Rt', '#9fd8ff', 0.48); lab.position.set(0, 4.2, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const R = num(p, 'R', 10), I = num(p, 'I', 2), time = num(p, 't', 60);
        const P = I * I * R, Q = P * time;
        const T = Q / 840;
        heater.material = heater.material || null;
        heater.children.forEach(function (c) { if (c.material) { c.material.emissive = new THREE.Color(0xff3300); c.material.emissiveIntensity = clamp(P / 60, 0.1, 2.2); } });
        mercury.scale.y = clamp(T / 30, 0.05, 1.0) * 2.2;
        mercury.position.set(0.9, 0.8 + mercury.scale.y / 2, 0.3);
        for (let i = 0; i < bubbles.length; i++) {
          const u = ((t * 0.5 + i * 0.13) % 1);
          bubbles[i].position.set(-1.3 + (i * 0.37 % 1.0), 0.5 + u * 1.7, 0.3 + Math.sin(i * 2.1) * 0.5);
          bubbles[i].visible = P > 5;
        }
        return { Q: Q, P: P, T: T };
      }
    };
  });

  reg('circuit:capacitor', function (ctx) {
    board(ctx); battery(ctx, -2.5, 1.2);
    const p1 = M.box(0.14, 2.0, 2.0, C.red); p1.position.set(-0.5, 2.3, 0.2); ctx.add(p1);
    const p2 = M.box(0.14, 2.0, 2.0, C.blue); p2.position.set(0.7, 2.3, 0.2); ctx.add(p2);
    const gap = M.box(1.0, 1.7, 0.1, C.cyan, { mat: { transparent: true, opacity: 0.25, emissive: C.cyan, emissiveIntensity: 0.2 } }); gap.position.set(0.1, 2.3, 0.2); ctx.add(gap);
    ctx.add(rectWire([[-2.5, 1.2], [-2.5, 3.8], [-0.5, 3.8], [-0.5, 3.3]], C.orange));
    ctx.add(rectWire([[0.7, 3.3], [0.7, 3.8], [2.4, 3.8], [2.4, 1.2], [-2.5, 1.2]], C.orange));
    const ds = dots(ctx, 10);
    const lab = ctx.label('电容器充电：Q = CU，E = ½CU²', '#9fd8ff', 0.42); lab.position.set(0, 4.6, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const Cm = num(p, 'C', 200), U = num(p, 'U', 9);
        const Q = Cm * U * 1e-3;
        const E = 0.5 * Cm * U * U * 1e-3;
        const tau = Cm / 1000;
        const cyc = 3.2, u = clamp(((t % cyc) / 2.0), 0, 1);
        const charge = 1 - Math.exp(-u * 4);
        gap.material.opacity = 0.1 + charge * 0.5;
        gap.material.emissiveIntensity = 0.2 + charge * 1.5;
        ds.forEach(function (d, i) {
          const on = u < 0.98;
          d.visible = on;
          if (on) { d.position.set(-2.5 + (i / ds.length) * 2.0, 1.2 + ((t * 0.8 + i * 0.1) % 1) * 2.6 * 0, 0.4); }
        });
        const bx = clamp((t % cyc) / 1.6, 0, 1);
        ds.forEach(function (d, i) {
          if (d.visible) {
            const k = ((bx + i / ds.length) % 1);
            if (k < 0.5) { const q = k / 0.5; d.position.set(-2.5, 1.2 + q * 2.6, 0.4); }
            else { const q = (k - 0.5) / 0.5; d.position.set(-2.5 + q * 4.9, 3.8, 0.4); }
          }
        });
        return { Q: Q, E: E, tau: tau };
      }
    };
  });

  reg('circuit:conductor', function (ctx) {
    board(ctx); battery(ctx, -2.5, 1.2);
    const lp = lamp(ctx, 2.4, 1.2, 0xfff2a8);
    const rod = M.cyl(0.2, 0.2, 2.4, C.orange); rod.rotation.z = Math.PI / 2; rod.position.set(0, 2.9, 0.3); ctx.add(rod);
    const clip1 = M.box(0.3, 0.7, 0.4, C.gray); clip1.position.set(-1.5, 2.9, 0.3); ctx.add(clip1);
    const clip2 = clip1.clone(); clip2.position.x = 1.5; ctx.add(clip2);
    ctx.add(rectWire([[-2.5, 1.2], [-2.5, 2.9], [-1.7, 2.9]], C.orange));
    ctx.add(rectWire([[1.7, 2.9], [2.4, 2.9], [2.4, 1.7]], C.orange));
    ctx.add(rectWire([[-2.5, 1.2], [2.4, 1.2], [2.4, 1.7]], C.orange));
    const lab = ctx.label('容易导电的物体叫导体，否则叫绝缘体', '#9fd8ff', 0.34); lab.position.set(0, 4.3, 0.3); ctx.add(lab);
    const NAMES = ['铜（导体）', '铝（导体）', '铁（导体）', '玻璃（绝缘体）', '塑料（绝缘体）'];
    const COLORS = [0xd97706, 0xcbd5e1, 0x64748b, 0x93c5fd, 0xf4f4f5];
    return {
      frame: function (p, t) {
        const mat = clamp(Math.round(num(p, 'material', 0)), 0, 4), U = num(p, 'U', 6);
        const on = mat <= 2;
        const I = on ? U / 12 : 0;
        rod.material.color.setHex(COLORS[mat]);
        lp.userData.bulb.material.emissiveIntensity = on ? clamp(I * 2.0, 0.2, 1.8) : 0.02;
        return { I: I, state: on ? NAMES[mat] + '：容易导电' : NAMES[mat] + '：几乎不导电' };
      }
    };
  });

  reg('circuit:resistivity', function (ctx) {
    board(ctx);
    const wire = M.cyl(0.14, 0.14, 4.0, C.orange); wire.rotation.z = Math.PI / 2; wire.position.set(0, 2.4, 0.3); ctx.add(wire);
    const c1 = M.box(0.35, 0.6, 0.5, C.gray); c1.position.set(-2.2, 2.4, 0.3); ctx.add(c1);
    const c2 = c1.clone(); c2.position.x = 2.2; ctx.add(c2);
    for (let i = 0; i <= 10; i++) { const tick = M.box(0.03, 0.25, 0.05, C.white); tick.position.set(-2 + i * 0.4, 3.3, 0.3); ctx.add(tick); }
    const lab = ctx.label('R = ρL/S（电阻定律）', '#9fd8ff', 0.46); lab.position.set(0, 4.2, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const rho = num(p, 'rho', 0.017), L = num(p, 'L', 2), area = num(p, 'area', 1);
        const R = rho * L / area;
        const Rohm = R * 1000;
        wire.scale.x = clamp(L / 4.0, 0.2, 2.3);
        const rd = clamp(Math.sqrt(area) * 0.9, 0.4, 2.2);
        wire.scale.y = rd; wire.scale.z = rd;
        return { R: R, Rohm: Rohm };
      }
    };
  });

  reg('circuit:bulbIv', function (ctx) {
    board(ctx); battery(ctx, -2.5, 1.2);
    const lp = lamp(ctx, 1.8, 1.2, 0xfff2a8); lp.scale.setScalar(1.1);
    const res = M.cyl(0.26, 0.26, 1.2, C.orange); res.rotation.z = Math.PI / 2; res.position.set(-0.3, 3.0, 0.2); ctx.add(res);
    ctx.add(rectWire([[-2.5, 1.2], [-2.5, 3.0], [-0.9, 3.0]], C.orange));
    ctx.add(rectWire([[0.3, 3.0], [1.8, 3.0], [1.8, 2.0]], C.orange));
    ctx.add(rectWire([[-2.5, 1.2], [1.8, 1.2], [1.8, 1.2]], C.orange));
    ctx.add(rectWire([[2.6, 1.2], [2.6, 3.0], [2.6, 3.0]], C.orange));
    ctx.add(rectWire([[-2.5, 1.2], [2.6, 1.2]], C.orange));
    const lab = ctx.label('灯丝电阻随电压（温度）升高而增大', '#9fd8ff', 0.34); lab.position.set(0, 4.2, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const U = num(p, 'U', 6), R0 = num(p, 'R0', 8);
        const R = R0 * (1 + 0.035 * U * U / 8);
        const I = U / R, P = U * I;
        lp.userData.bulb.material.emissiveIntensity = clamp(P / 4, 0.03, 2.8);
        lp.userData.bulb.material.color.setHex(P < 0.3 ? 0x8a94a6 : 0xfff2a8);
        return { I: I, R: R, P: P };
      }
    };
  });

  reg('circuit:energyMeter', function (ctx) {
    board(ctx);
    const box = M.box(2.6, 2.3, 0.8, 0x1e293b); box.position.set(-1.2, 2.2, 0.3); ctx.add(box);
    const win = M.box(1.7, 0.7, 0.08, C.white); win.position.set(-1.2, 2.7, 0.72); ctx.add(win);
    const disc = M.cyl(0.5, 0.5, 0.1, C.orange); disc.rotation.x = Math.PI / 2; disc.position.set(-1.2, 1.7, 0.74); ctx.add(disc);
    const mark = M.box(0.5, 0.08, 0.04, C.red); mark.position.set(-0.95, 1.7, 0.82); ctx.add(mark);
    const wire = rectWire([[-2.5, 0.8], [-2.5, 3.6], [0.5, 3.6], [0.5, 0.8]], C.orange); ctx.add(wire);
    const lab = ctx.label('电能表：1 kW·h = 3.6×10⁶ J', '#9fd8ff', 0.4); lab.position.set(0, 4.3, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const P = num(p, 'P', 1000), time = num(p, 't', 2);
        const kWh = P * time / 1000;
        const J = kWh * 3.6;
        const cost = kWh * 0.6;
        disc.rotation.z = t * clamp(P / 500, 0.2, 6);
        mark.rotation.z = disc.rotation.z;
        return { kWh: kWh, J: J, cost: cost };
      }
    };
  });

  reg('circuit:emfRes', function (ctx) {
    board(ctx);
    const bat = battery(ctx, -2.5, 1.3); bat.scale.setScalar(1.1);
    const internal = M.cyl(0.2, 0.2, 0.9, C.red); internal.rotation.z = Math.PI / 2; internal.position.set(-1.0, 3.2, 0.2); ctx.add(internal);
    const ext = M.cyl(0.28, 0.28, 1.3, C.orange); ext.rotation.z = Math.PI / 2; ext.position.set(1.4, 3.2, 0.2); ctx.add(ext);
    const vm = meter(ctx, 1.4, 1.3, 'V');
    ctx.add(rectWire([[-2.5, 1.3], [-2.5, 3.2], [-1.5, 3.2], [-0.5, 3.2], [0.75, 3.2]], C.orange));
    ctx.add(rectWire([[2.05, 3.2], [2.75, 3.2], [2.75, 1.3], [2.15, 1.3]], C.orange));
    ctx.add(rectWire([[-2.5, 1.3], [0.65, 1.3]], C.orange));
    ctx.add(rectWire([[1.4, 3.2], [1.4, 2.6], [1.4, 2.6]], C.orange));
    const ds = dots(ctx, 12);
    const lab = ctx.label('闭合电路欧姆定律 I = E / (R + r)', '#9fd8ff', 0.42); lab.position.set(0, 4.4, 0.3); ctx.add(lab);
    return {
      frame: function (p, t) {
        const emf = num(p, 'emf', 6), r = num(p, 'r', 1.2), R = num(p, 'R', 8);
        const I = emf / (R + r);
        const U = I * R;
        const eta = U / emf * 100;
        vm.userData.needle.rotation.z = clamp(U / 8, 0, 1.05);
        flowLoop(ds, [[-2.5, 1.3], [-2.5, 3.2], [2.75, 3.2], [2.75, 1.3]], t, clamp(I * 0.1, 0.02, 1.2));
        return { I: I, U: U, eta: eta };
      }
    };
  });
})();
