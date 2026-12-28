/* 力学 · 38 组 3D 场景 */
(function () {
  'use strict';
  const S = window.PHYSICS_SCENES;
  const P = window.PHYS;
  const C = P.COL;
  const M = P.M;
  const G = 9.8;

  function reg(key, fn) { S[key] = fn; }
  function num(p, k, d) { const v = Number(p[k]); return isFinite(v) ? v : d; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function fmt(v, d) { return Number(v).toFixed(d); }

  // ===== 1 杠杆 =====
  reg('lever', function (ctx) {
    const base = M.box(2.6, 0.25, 1.2, C.dark); base.position.set(0, 0.125, 0); ctx.add(base);
    const stand = M.box(0.35, 1.6, 0.4, C.gray); stand.position.set(0, 0.9, 0); ctx.add(stand);
    const beamPivot = new THREE.Group(); beamPivot.position.set(0, 1.75, 0); ctx.add(beamPivot);
    const beam = M.box(9, 0.16, 0.4, C.orange); beamPivot.add(beam);
    const ticks = new THREE.Group();
    for (let i = -4; i <= 4; i++) {
      const tk = M.box(0.03, 0.22, 0.42, C.white);
      tk.position.set(i * 1, 0, 0);
      ticks.add(tk);
    }
    beamPivot.add(ticks);
    const wL = [], wR = [];
    for (let i = 0; i < 6; i++) {
      const a = M.cyl(0.22, 0.22, 0.16, C.blue); a.position.y = -0.3; wL.push(a);
      const b = M.cyl(0.22, 0.22, 0.16, C.green); b.position.y = -0.3; wR.push(b);
    }
    const hookL = P.wire([[0, -0.1, 0], [0, -0.22, 0]], C.gray, 0.02);
    const hookR = P.wire([[0, -0.1, 0], [0, -0.22, 0]], C.gray, 0.02);
    const lab = ctx.label('杠杆平衡条件: F₁L₁ = F₂L₂', '#ffd28a', 0.42);
    lab.position.set(0, 3.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const l1 = num(p, 'l1', 2), l2 = num(p, 'l2', 2), m1 = num(p, 'm1', 2), m2 = num(p, 'm2', 2);
        const tL = m1 * l1 * 0.2, tR = m2 * l2 * 0.2;
        const diff = tL - tR;
        beamPivot.rotation.z = clamp(diff * 0.06, -0.22, 0.22);
        for (let i = 0; i < 6; i++) {
          const onL = i < Math.round(m1), onR = i < Math.round(m2);
          const a = wL[i], b = wR[i];
          a.visible = onL; b.visible = onR;
          if (onL) {
            if (a.parent !== beamPivot) beamPivot.add(a);
            a.position.set(-l1, -0.35 - i * 0.17, 0);
          }
          if (onR) {
            if (b.parent !== beamPivot) beamPivot.add(b);
            b.position.set(l2, -0.35 - i * 0.17, 0);
          }
        }
        hookL.position.x = -l1; hookR.position.x = l2;
        if (hookL.parent !== beamPivot) { beamPivot.add(hookL); beamPivot.add(hookR); }
        return { tL: tL, tR: tR, diff: diff, state: Math.abs(diff) < 1e-6 ? '平衡' : (diff > 0 ? '左端下沉' : '右端下沉') };
      }
    };
  });

  // ===== 2 液体压强与连通器 =====
  reg('liquidPressure', function (ctx) {
    const tk = P.tank(3.2, 3.2, 2.2); tk.position.set(-1.2, 0, 0); ctx.add(tk);
    const water = M.box(3.08, 1, 2.08, C.water, { mat: { transparent: true, opacity: 0.5, roughness: 0.1, depthWrite: false } });
    ctx.add(water);
    const probe = new THREE.Group();
    const disc = M.cyl(0.32, 0.32, 0.08, C.red); disc.rotation.x = Math.PI / 2; probe.add(disc);
    const rod = M.cyl(0.04, 0.04, 3.1, C.gray); rod.position.y = 1.55; probe.add(rod);
    ctx.add(probe);
    const utube = new THREE.Group();
    const tubeMat = { color: 0xbfe0ff, transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false };
    const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.4, 16, 1, true), M.mat(0xbfe0ff, tubeMat));
    tl.position.set(1.9, 1.2, 0); utube.add(tl);
    const tr = tl.clone(); tr.position.x = 2.5; utube.add(tr);
    const ub = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.14, 10, 16, Math.PI), M.mat(0xbfe0ff, tubeMat));
    ub.rotation.z = Math.PI; ub.position.set(2.2, 0.02, 0); utube.add(ub);
    const liqL = M.cyl(0.12, 0.12, 1, C.red); utube.add(liqL);
    const liqR = M.cyl(0.12, 0.12, 1, C.red); utube.add(liqR);
    const hose = P.wire([[-0.4, 1.2, 0], [1.2, 0.8, 0], [1.9, 0.3, 0]], C.gray, 0.04); ctx.add(hose);
    ctx.add(utube);
    const lab = ctx.label('液体压强 p = ρgh', '#9fd8ff', 0.46); lab.position.set(0, 4.1, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const depthCm = num(p, 'depth', 20), density = num(p, 'density', 1.0);
        const depth = depthCm / 100;
        const press = density * 1000 * G * depth;
        const headCm = depthCm * density;
        const waterH = clamp((depthCm + 10) / 100 * 3.0, 0.7, 2.95);
        const surfaceY = 0.12 + waterH;
        water.scale.y = waterH; water.position.set(-1.2, 0.1 + waterH / 2, 0);
        probe.position.set(-0.85, Math.max(0.25, surfaceY - 0.12 - depth * 2.7), 0.15);
        const dh = clamp(headCm * 0.03, 0.03, 1.5);
        const baseH = 1.05;
        liqL.scale.y = baseH - dh / 2; liqL.position.set(1.9, 0.16 + (baseH - dh / 2) / 2, 0);
        liqR.scale.y = baseH + dh / 2; liqR.position.set(2.5, 0.16 + dh * 0.0 + (baseH + dh / 2) / 2 - dh * 0.0, 0.0);
        liqR.position.y = 0.16 + (baseH + dh / 2) / 2;
        liqL.position.y = 0.16 + dh / 2 + (baseH - dh / 2) / 2;
        return { p: press, pKpa: press / 1000, h: headCm };
      }
    };
  });

  // ===== 3 斜面小车测速度 =====
  reg('inclineCart', function (ctx) {
    const L = 3.9;
    const wedge = new THREE.Group();
    const ramp = M.box(L, 0.1, 1.1, C.wood);
    wedge.add(ramp);
    const shape = new THREE.Shape();
    shape.moveTo(-L / 2, 0); shape.lineTo(L / 2, 0); shape.lineTo(-L / 2, 1.9); shape.lineTo(-L / 2, 0);
    const tri = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.05, bevelEnabled: false }), M.mat(C.dark));
    tri.position.set(0, -0.4, -0.52); wedge.add(tri);
    ctx.add(wedge);
    const cart = new THREE.Group();
    const body = M.box(0.72, 0.3, 0.56, C.blue); body.position.y = 0.2; cart.add(body);
    const w1 = M.cyl(0.12, 0.12, 0.62, C.black, { seg: 16 }); w1.rotation.x = Math.PI / 2; w1.position.y = 0.02; cart.add(w1);
    ctx.add(cart);
    const timerBody = M.box(0.8, 0.8, 0.3, C.dark); timerBody.position.set(1.9, 3.4, 0); ctx.add(timerBody);
    const dial = M.cyl(0.32, 0.32, 0.08, C.white); dial.rotation.x = Math.PI / 2; dial.position.set(1.9, 3.4, 0.18); ctx.add(dial);
    const hand = M.box(0.035, 0.28, 0.03, C.red); hand.position.set(1.9, 3.52, 0.23); ctx.add(hand);
    const lab = ctx.label('斜面小车 · 测平均速度与加速度', '#ffd28a', 0.4); lab.position.set(0, 4.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const theta = num(p, 'angle', 25), len = num(p, 'length', 1.0), time = num(p, 't', 2.0);
        const v = len / time, a = 2 * len / (time * time);
        const ang = ctx.rad(theta);
        wedge.rotation.z = -ang;
        const pivotX = -1.2, pivotY = 2.0 * Math.sin(ang) + 0.35;
        wedge.position.set(pivotX - (-L / 2) * Math.cos(ang), 0, 0);
        wedge.position.y = 0.25;
        wedge.position.x = -1.6;
        const u = (t % 3.2) / 3.2;
        const dist = u * L * 0.94;
        const lx = -L / 2 + dist * Math.cos(ang), ly = dist * Math.sin(ang) + 0.08;
        cart.position.set(wedge.position.x + lx * Math.cos(ang) - ly * Math.sin(ang) * 0,
          wedge.position.y + (-lx * Math.sin(ang) + ly * Math.cos(ang)) + 0.02, 0);
        cart.position.x = wedge.position.x + (-L / 2 + dist) * Math.cos(ang) + 0.06 * Math.sin(ang);
        cart.position.y = wedge.position.y + (-L / 2 + dist) * Math.sin(ang) + 0.06 * Math.cos(ang) + 0.04;
        cart.rotation.z = -ang;
        hand.rotation.z = -u * Math.PI * 8;
        return { v: v, a: a, t: time };
      }
    };
  });

  // ===== 4 排水法测密度 =====
  reg('displacement', function (ctx) {
    const cyl = new THREE.Group(); cyl.position.set(0, 0.05, 0);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.2, 32, 1, true), M.glass()); glass.position.y = 1.6; cyl.add(glass);
    const bottom = M.cyl(0.85, 0.85, 0.08, 0x64748b); bottom.position.y = 0.04; cyl.add(bottom);
    const water = M.cyl(0.82, 0.82, 1, C.water, { mat: { transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false } }); cyl.add(water);
    ctx.add(cyl);
    const block = M.box(0.75, 0.95, 0.75, C.orange); ctx.add(block);
    const tie = P.wire([[0, 0, 0], [1.4, 0, 0]], C.gray, 0.02); tie.position.set(0, 0.0, 0); ctx.add(tie);
    const lab1 = ctx.label('V₁ 水的体积', '#9fd8ff', 0.32); lab1.position.set(0, 3.55, 0); ctx.add(lab1);
    const lab = ctx.label('排水法: ρ = m / V', '#ffd28a', 0.42); lab.position.set(0, 4.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const m = num(p, 'm', 54), V = num(p, 'V', 20);
        const rho = m / V;
        const hSim = clamp(V / 100 * 2.6, 0.15, 2.7);
        water.scale.y = hSim + 1.1; water.position.y = 0.08 + (hSim + 1.1) / 2;
        const u = 0.5 + 0.5 * Math.sin(t * 0.9);
        block.position.set(0, 0.75 + u * 1.1, 0);
        block.rotation.y = t * 0.25;
        tie.position.set(0, block.position.y + 0.5, 0);
        return { rho: rho, rhoSI: rho * 1000, m: m };
      }
    };
  });

  // ===== 5 重力与质量 =====
  reg('gravityMass', function (ctx) {
    const stand = M.box(1.8, 0.16, 1.2, C.dark); stand.position.set(0, 0.08, 0); ctx.add(stand);
    const pole = M.cyl(0.08, 0.08, 3.7, C.gray); pole.position.set(-0.75, 1.93, 0); ctx.add(pole);
    const arm = M.box(1.5, 0.1, 0.1, C.gray); arm.position.set(-0.1, 3.7, 0); ctx.add(arm);
    const spring = P.spring(C.yellow, 9); spring.position.set(0.5, 2.2, 0); ctx.add(spring);
    const hook = M.box(0.5, 0.16, 0.3, C.gray); ctx.add(hook);
    const mass = M.cyl(0.34, 0.34, 0.6, C.blue); ctx.add(mass);
    const arrow = P.arrow(C.red); ctx.add(arrow);
    const lab = ctx.label('G = mg，g ≈ 9.8 N/kg', '#9fd8ff', 0.44); lab.position.set(0, 4.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const m = num(p, 'm', 0.5), g = 9.8;
        const Gv = m * g;
        const ext = clamp(Gv / 12, 0.1, 1.3);
        const len = 1.1 + ext * 0.35;
        spring.scale.y = len; spring.position.set(0.5, 2.2, 0);
        const bottom = 2.2 + len;
        const bob = Math.sin(t * 2.2) * 0.015;
        hook.position.set(0.5, bottom + 0.05 + bob, 0);
        mass.position.set(0.5, bottom - 0.32 + bob, 0);
        P.placeArrow(arrow, 0.5, bottom - 0.62 + bob, 0, 0, -1, 0, 0.35 + Gv * 0.18);
        return { G: Gv, ratio: g };
      }
    };
  });

  // ===== 6 惯性 / 刹车 =====
  reg('inertia', function (ctx) {
    const track = M.box(9, 0.12, 1.6, C.dark); track.position.set(0, 0.06, 0); ctx.add(track);
    const cart = new THREE.Group();
    const body = M.box(1.6, 0.35, 0.9, C.blue); body.position.y = 0.42; cart.add(body);
    for (let i = 0; i < 4; i++) {
      const wh = M.cyl(0.16, 0.16, 0.1, C.black); wh.rotation.x = Math.PI / 2;
      wh.position.set(i < 2 ? -0.5 : 0.5, 0.2, i % 2 ? 0.45 : -0.45); cart.add(wh);
    }
    const load = new THREE.Group();
    const torso = M.box(0.35, 0.75, 0.35, C.orange); torso.position.y = 0.38; load.add(torso);
    const head = M.sph(0.18, C.skin); head.position.y = 0.88; load.add(head);
    load.position.set(-0.2, 0.62, 0); cart.add(load);
    ctx.add(cart);
    const stopLine = M.box(0.12, 0.03, 1.6, C.red); stopLine.position.set(1.0, 0.135, 0); ctx.add(stopLine);
    const lab = ctx.label('急刹车 · 乘客由于惯性前倾', '#ffd28a', 0.42); lab.position.set(0, 2.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const v0 = num(p, 'v', 4), mu = num(p, 'mu', 0.4);
        const decel = mu * G;
        const stopDist = v0 * v0 / (2 * decel);
        const stopT = v0 / decel;
        const cyc = 4.2, tt = t % cyc, pre = 1.1;
        let x, braking = false;
        if (tt < pre) {
          x = -3.6 + tt * v0 * 0.55;
        } else {
          const dt = Math.min(tt - pre, stopT);
          x = -3.6 + pre * v0 * 0.55 + v0 * 0.55 * dt - 0.5 * decel * 0.55 * dt * dt;
          braking = dt < stopT && tt > pre;
        }
        cart.position.x = clamp(x, -3.8, 3.8);
        let target = 0;
        if (braking || (tt >= pre && tt < pre + stopT)) target = clamp(0.25 + decel * 0.06, 0, 0.65);
        load.rotation.z -= (target - load.rotation.z) * 0.22;
        if (tt < 0.15) load.rotation.z *= 0.5;
        return { stopDist: stopDist, decel: decel, v: v0, state: braking ? '刹车减速' : '匀速行驶' };
      }
    };
  });

  // ===== 7 托里拆利实验 =====
  reg('torricelli', function (ctx) {
    const trough = M.box(2.6, 0.55, 1.4, C.gray); trough.position.set(0, 0.275, 0); ctx.add(trough);
    const mercury = M.box(2.3, 0.4, 1.15, 0xcbd5e1, { mat: { metalness: 0.85, roughness: 0.25 } }); mercury.position.set(0, 0.3, 0); ctx.add(mercury);
    const tubeH = 3.6;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, tubeH, 24, 1, true), M.glass()); tube.position.set(0, 0.4 + tubeH / 2, 0); ctx.add(tube);
    const cap = M.cyl(0.2, 0.2, 0.08, 0xbfe0ff); cap.position.set(0, 0.4 + tubeH, 0); ctx.add(cap);
    const col = M.cyl(0.17, 0.17, 1, 0xcbd5e1, { mat: { metalness: 0.9, roughness: 0.2 } }); ctx.add(col);
    const vac = ctx.label('真空', '#e2e8f0', 0.3); ctx.add(vac);
    const lab = ctx.label('托里拆利实验 · 大气压强的测量', '#9fd8ff', 0.42); lab.position.set(0, 4.8, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const p0 = num(p, 'p0', 101.3), tubeLen = num(p, 'tube', 1.0);
        const press = p0 * 1000;
        const mmhg = press / 133.322;
        const hcm = mmhg / 10;
        const maxCm = tubeLen * 100 - 4;
        const shownCm = Math.min(hcm, maxCm);
        const hStand = clamp(shownCm / 100 * 2.6, 0.1, 3.35);
        col.scale.y = hStand; col.position.set(0, 0.42 + hStand / 2, 0);
        const vacLen = Math.max(0, tubeLen * 100 - hcm);
        vac.visible = vacLen > 3;
        vac.position.set(0, 0.42 + hStand + Math.max(0.2, (tubeH - hStand) / 2 - 0.15), 0.25);
        return { p: press, mmhg: mmhg, vacuum: vacLen, state: hcm > maxCm ? '水银充满玻璃管' : '水银柱稳定' };
      }
    };
  });

  // ===== 8 动能大小与推木块 =====
  reg('keWork', function (ctx) {
    const rampShape = new THREE.Shape();
    rampShape.moveTo(-4, 0); rampShape.lineTo(-1.2, 0); rampShape.lineTo(-4, 2.2); rampShape.lineTo(-4, 0);
    const ramp = new THREE.Mesh(new THREE.ExtrudeGeometry(rampShape, { depth: 1.2, bevelEnabled: false }), M.mat(C.dark));
    ramp.position.z = -0.6; ctx.add(ramp);
    const table = M.box(8, 0.12, 1.6, C.dark); table.position.set(0, 0.06, 0); ctx.add(table);
    const ball = M.sph(0.32, C.red); ctx.add(ball);
    const block = M.box(0.8, 0.6, 0.7, C.wood); ctx.add(block);
    const lab = ctx.label('动能越大，推动木块越远', '#ffd28a', 0.42); lab.position.set(0, 3.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const h = num(p, 'h', 0.5), m = num(p, 'm', 0.3), mu = num(p, 'mu', 0.3);
        const v = Math.sqrt(2 * G * h);
        const Ek = 0.5 * m * v * v;
        const d = Ek / (mu * 0.5 * G);
        const cyc = 3.6, u = (t % cyc) / cyc;
        let blockX = -1.0;
        if (u < 0.45) {
          const a = u / 0.45;
          ball.position.set(-3.8 + a * 1.6, 2.0 * (1 - a * 0.7) + 0.2, 0);
        } else {
          const b = (u - 0.45) / 0.55;
          ball.position.set(-2.2 + b * 1.1, 0.5, 0);
          blockX = -1.0 + clamp(d, 0.15, 3.6) * b;
        }
        block.position.set(blockX, 0.42, 0);
        return { Ek: Ek, v: v, d: d };
      }
    };
  });

  // ===== 9 自由落体测 g =====
  reg('freefall', function (ctx) {
    const tower = M.box(0.35, 5.2, 0.35, C.dark); tower.position.set(-1.2, 2.6, 0); ctx.add(tower);
    const ruler = M.box(0.15, 4.6, 0.35, C.white); ruler.position.set(-0.85, 2.5, 0); ctx.add(ruler);
    for (let i = 0; i <= 8; i++) {
      const tick = M.box(0.18, 0.02, 0.4, C.gray); tick.position.set(-0.85, 0.3 + i * 0.55, 0); ctx.add(tick);
    }
    const ball = M.sph(0.24, C.yellow); ctx.add(ball);
    const lab = ctx.label('h = ½gt²，v = gt', '#9fd8ff', 0.44); lab.position.set(0, 5.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const h = num(p, 'h', 20), g = num(p, 'g', 9.8);
        const tFall = Math.sqrt(2 * h / g);
        const v = g * tFall;
        const scale = 4.6 / 60;
        const cyc = 3.0;
        const tt = ((t % cyc) / cyc) * (tFall * 2.2);
        const falling = tt < tFall;
        const drop = 0.5 * g * Math.min(tt, tFall) * Math.min(tt, tFall) * scale * 3.0;
        const topY = 4.9;
        ball.position.set(0.2, Math.max(0.24, topY - drop), 0);
        return { t: tFall, v: v, g: g };
      }
    };
  });

  // ===== 10 牛顿第二定律 =====
  reg('newtonSecond', function (ctx) {
    const track = M.box(7.5, 0.14, 1.6, C.dark); track.position.set(0, 0.07, 0); ctx.add(track);
    const cart = new THREE.Group();
    const body = M.box(1.3, 0.4, 0.9, C.blue); body.position.y = 0.35; cart.add(body);
    for (let i = 0; i < 4; i++) {
      const wh = M.cyl(0.14, 0.14, 0.1, C.black); wh.rotation.x = Math.PI / 2;
      wh.position.set(i < 2 ? -0.4 : 0.4, 0.16, i % 2 ? 0.45 : -0.45); cart.add(wh);
    }
    ctx.add(cart);
    const pulley = M.torus(0.35, 0.07, C.gray); pulley.position.set(3.9, 1.15, 0); pulley.rotation.y = Math.PI / 2; ctx.add(pulley);
    const rope = M.box(0.06, 2.4, 0.06, C.yellow); rope.position.set(4.05, 0.5, 0); ctx.add(rope);
    const hanger = M.box(0.5, 0.7, 0.45, C.red); ctx.add(hanger);
    const arrow = P.arrow(C.green); ctx.add(arrow);
    const lab = ctx.label('F合 = ma', '#9fd8ff', 0.5); lab.position.set(0, 2.8, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const F = num(p, 'F', 2), m = num(p, 'm', 0.8), mu = num(p, 'mu', 0.1);
        const f = mu * m * G;
        const Fnet = F - f;
        const a = Fnet / m;
        const cyc = 3.4, u = (t % cyc) / cyc;
        const x = -3.2 + u * 5.2;
        cart.position.x = x;
        const drop = clamp((x + 3.2) * 0.18, 0, 1.0);
        hanger.position.set(4.05, 0.55 - drop, 0);
        rope.scale.y = 2.4 - drop * 0.8; rope.position.y = 1.35 - drop * 0.4;
        P.placeArrow(arrow, x, 0.85, 0, 1, 0, 0, clamp(a * 0.25, 0.2, 1.2));
        return { Fnet: Fnet, a: a };
      }
    };
  });

  // ===== 11 液体侧壁压强 =====
  reg('liquidSide', function (ctx) {
    const tk = P.tank(3.0, 2.6, 2.0); tk.position.set(-1.6, 0, 0); ctx.add(tk);
    const water = M.box(2.88, 1, 1.88, C.water, { mat: { transparent: true, opacity: 0.5, roughness: 0.1, depthWrite: false } });
    ctx.add(water);
    const membrane = M.cyl(0.36, 0.36, 0.08, C.yellow); membrane.rotation.z = Math.PI / 2; membrane.position.set(-0.12, 1.4, 0); ctx.add(membrane);
    const jets = [];
    for (let i = 0; i < 3; i++) {
      const y = 1.9 - i * 0.65;
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        pts.push([-0.1 + u * (1.4 + i * 0.7), y - u * u * (0.4 + i * 0.55), 0]);
      }
      const jet = P.wire(pts, C.cyan, 0.035); ctx.add(jet); jets.push(jet);
    }
    const arrow = P.arrow(C.red); ctx.add(arrow);
    const lab = ctx.label('液体对侧壁有压强，深度越大压强越大', '#9fd8ff', 0.36); lab.position.set(0, 3.8, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const depth = num(p, 'depth', 0.5), density = num(p, 'density', 1000), area = num(p, 'area', 20);
        const press = density * G * depth;
        const F = press * area / 10000;
        const speed = Math.sqrt(2 * G * depth);
        const waterH = 2.2;
        water.scale.y = waterH; water.position.set(-1.6, 0.08 + waterH / 2, 0);
        const holeY = 0.08 + waterH - depth * 2.0;
        membrane.position.set(-0.1, holeY, 0);
        const bulge = clamp(press / 8000, 0.1, 1.2);
        membrane.scale.set(bulge * 2.0, 1, 1);
        for (let i = 0; i < 3; i++) {
          const active = Math.abs((1.9 - i * 0.65) - holeY) < 0.45;
          jets[i].visible = active;
        }
        P.placeArrow(arrow, -0.35, holeY, 0, 1, 0, 0, 0.5 + bulge * 0.7);
        return { p: press, F: F, speed: speed };
      }
    };
  });

  // ===== 12 运动的合成与分解 =====
  reg('motionComposition', function (ctx) {
    const board = M.box(9, 0.05, 6, 0x142033); board.position.y = 0.02; ctx.add(board);
    const ball = M.sph(0.22, C.yellow); ctx.add(ball);
    const ax = P.arrow(C.blue); ctx.add(ax);
    const ay = P.arrow(C.green); ctx.add(ay);
    const av = P.arrow(C.orange); ctx.add(av);
    const trail = [];
    for (let i = 0; i < 26; i++) { const d = M.sph(0.045, C.cyan); trail.push(d); ctx.add(d); }
    const lab = ctx.label('合运动 = 水平分运动 + 竖直分运动', '#9fd8ff', 0.36); lab.position.set(0, 4.0, -2); ctx.add(lab);
    return {
      frame: function (p, t) {
        const vx = num(p, 'vx', 3), vy = num(p, 'vy', 4), time = num(p, 't', 2);
        const len = Math.sqrt(vx * vx + vy * vy);
        const ang = Math.atan2(vy, vx) * 180 / Math.PI;
        const cyc = 3.6;
        const u = ((t % cyc) / cyc) * time;
        const sc = 0.45;
        const x = vx * u * sc - 2.0, y = 0.35 + vy * u * sc, z = 0;
        ball.position.set(x, y, z);
        P.placeArrow(ax, x, y, z, 1, 0, 0, vx * 0.12);
        P.placeArrow(ay, x, y, z, 0, 1, 0, vy * 0.12);
        P.placeArrow(av, x, y, z, vx, vy, 0, len * 0.12);
        for (let i = 0; i < trail.length; i++) {
          const uu = Math.max(0, u - (i + 1) * 0.055);
          trail[i].position.set(vx * uu * sc - 2.0, 0.35 + vy * uu * sc, 0);
          trail[i].visible = uu > 0;
        }
        return { x: vx * time, y: vy * time, v: len, ang: ang };
      }
    };
  });

  // ===== 13 小船渡河 =====
  reg('boatCrossing', function (ctx) {
    const bank1 = M.box(12, 0.3, 1.2, C.green); bank1.position.set(0, 0.1, -3.0); ctx.add(bank1);
    const bank2 = M.box(12, 0.3, 1.2, C.green); bank2.position.set(0, 0.1, 3.0); ctx.add(bank2);
    const river = M.box(12, 0.1, 5.0, C.water, { mat: { transparent: true, opacity: 0.55, roughness: 0.15, depthWrite: false } });
    river.position.y = 0.02; ctx.add(river);
    const flowArrow = P.arrow(C.cyan); ctx.add(flowArrow);
    const boat = new THREE.Group();
    const hull = M.box(1.0, 0.25, 0.5, C.orange); boat.add(hull); boat.add(M.box(0.4, 0.3, 0.35, C.white).translateY(0.26));
    ctx.add(boat);
    const av1 = P.arrow(C.green); ctx.add(av1);
    const av2 = P.arrow(C.blue); ctx.add(av2);
    const av = P.arrow(C.orange); ctx.add(av);
    const lab = ctx.label('渡河时间由垂直河岸的分速度决定', '#9fd8ff', 0.38); lab.position.set(0, 3.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const vb = num(p, 'vBoat', 3), vw = num(p, 'vWater', 2), width = num(p, 'width', 40);
        const tr = width / vb, drift = vw * tr, v = Math.sqrt(vb * vb + vw * vw);
        const rz = clamp(width / 10, 2.4, 4.6);
        river.scale.z = rz / 5.0;
        bank1.position.z = -rz / 2 - 0.55; bank2.position.z = rz / 2 + 0.55;
        P.placeArrow(flowArrow, -4.2, 0.4, -rz / 2 + 0.4, 1, 0, 0, 1.2);
        const u = (t % 4) / 4;
        const vz = -rz / 2 + u * rz * 0.88;
        const x = -2.2 + u * clamp(drift / 18, 0.6, 3.4);
        boat.position.set(x, 0.25, vz);
        boat.rotation.y = -Math.atan2(vw, vb) * 0.7;
        P.placeArrow(av1, x, 0.55, vz, 0, 0, 1, 0.55);
        P.placeArrow(av2, x, 0.55, vz, 1, 0, 0, vw * 0.16);
        P.placeArrow(av, x, 0.55, vz, vw, 0, vb, v * 0.15);
        return { t: tr, drift: drift, v: v };
      }
    };
  });

  // ===== 14 浮力与沉浮条件 =====
  reg('buoyancy', function (ctx) {
    const tk = P.tank(3.0, 2.8, 2.2); tk.position.set(0, 0, 0); ctx.add(tk);
    const water = M.box(2.88, 2.1, 2.08, C.water, { mat: { transparent: true, opacity: 0.5, roughness: 0.1, depthWrite: false } });
    const surface = 2.1; water.position.set(0, 0.08 + surface / 2 - 0.3, 0); ctx.add(water);
    const waterTop = 0.08 + surface - 0.3;
    const block = M.box(1, 1, 1, C.orange); ctx.add(block);
    const ag = P.arrow(C.red); ctx.add(ag);
    const af = P.arrow(C.green); ctx.add(af);
    const lab = ctx.label('浮力 F浮 = ρ液 g V排', '#9fd8ff', 0.44); lab.position.set(0, 3.8, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const vol = num(p, 'volume', 120), density = num(p, 'density', 0.8);
        const Gv = density * vol * G / 1000;
        const Fbuoy = 1.0 * vol * G / 1000;
        const side = clamp(0.35 + Math.pow(vol, 1 / 3) * 0.075, 0.55, 1.1);
        block.scale.set(side, side, side);
        const bob = Math.sin(t * 1.8) * 0.03;
        let y, state, arrowLen;
        if (density < 1) {
          const sub = density * side;
          y = waterTop - sub + side / 2 + bob;
          state = density < 0.95 ? '漂浮（上浮后漂浮）' : '悬浮';
          arrowLen = Gv * 0.12;
        } else if (Math.abs(density - 1) < 0.03) {
          y = waterTop - side / 2 + bob * 0.5;
          state = '悬浮';
          arrowLen = Gv * 0.12;
        } else {
          y = side / 2 + 0.12;
          state = '下沉';
          arrowLen = Fbuoy * 0.12;
        }
        block.position.set(0, y, 0);
        const cy = y + side / 2 + 0.35;
        P.placeArrow(ag, 0, cy, 0, 0, -1, 0, Math.max(0.25, Gv * 0.09));
        P.placeArrow(af, 0, cy, 0, 0, 1, 0, Math.max(0.25, Math.max(Fbuoy, Gv) * 0.09));
        return { G: Gv, Fbuoy: Fbuoy, state: state };
      }
    };
  });

  // ===== 15 摩擦力实验 =====
  reg('friction', function (ctx) {
    const surface = M.box(9, 0.16, 2.0, 0x1b2a44); surface.position.set(0, 0.08, 0); ctx.add(surface);
    const block = M.box(1.1, 0.6, 0.8, C.wood); ctx.add(block);
    const scaleBody = M.box(0.9, 0.5, 0.4, C.gray); ctx.add(scaleBody);
    const hook = P.wire([[0, 0, 0], [0.6, 0, 0]], C.gray, 0.025); ctx.add(hook);
    const af = P.arrow(C.blue); ctx.add(af);
    const aF = P.arrow(C.red); ctx.add(aF);
    const lab = ctx.label('滑动摩擦力 f = μN', '#9fd8ff', 0.42); lab.position.set(0, 2.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const m = num(p, 'mass', 1.2), mu = num(p, 'mu', 0.35), F = num(p, 'F', 6);
        const fmax = mu * m * G;
        let f, a, state;
        if (F <= fmax) { f = F; a = 0; state = '静止（静摩擦）'; }
        else { f = fmax; a = (F - f) / m; state = '滑动（滑动摩擦）'; }
        const cyc = 3.6, u = (t % cyc) / cyc;
        let x = -2.2;
        if (a > 0) x = -2.2 + u * u * Math.min(3.2, a * 0.35 + 0.4);
        block.position.set(x, 0.46, 0);
        scaleBody.position.set(x - 0.95, 0.5, 0);
        hook.position.set(x - 0.45, 0.5, 0);
        P.placeArrow(aF, x, 0.84, 0, 1, 0, 0, 0.35 + clamp(F * 0.05, 0.1, 0.8));
        P.placeArrow(af, x + 0.25, 0.84, 0, -1, 0, 0, 0.3 + clamp(f * 0.05, 0.08, 0.75));
        return { f: f, a: a, state: state };
      }
    };
  });

  // ===== 16 匀速圆周运动 =====
  reg('circular', function (ctx) {
    const floor = M.box(4.5, 0.08, 4.5, 0x142033); floor.position.y = 0.04; ctx.add(floor);
    const pole = M.cyl(0.09, 0.09, 2.4, C.gray); pole.position.y = 1.25; ctx.add(pole);
    const ball = M.sph(0.26, C.yellow); ctx.add(ball);
    const ring = M.torus(1, 0.025, C.blue, { mat: { transparent: true, opacity: 0.5 } }); ring.rotation.x = Math.PI / 2; ring.position.y = 1.5; ctx.add(ring);
    const string = M.cyl(0.025, 0.025, 1, C.white, { seg: 8 }); ctx.add(string);
    const afc = P.arrow(C.red); ctx.add(afc);
    const av = P.arrow(C.green); ctx.add(av);
    const lab = ctx.label('向心力 F = mv²/r = mω²r', '#9fd8ff', 0.42); lab.position.set(0, 3.3, 0); ctx.add(lab);
    const UP = new THREE.Vector3(0, 1, 0);
    return {
      frame: function (p, t) {
        const v = num(p, 'v', 3), r = num(p, 'r', 1.0), m = num(p, 'm', 0.3);
        const omega = v / r, accel = v * v / r, F = m * accel;
        const rs = clamp(r * 1.25, 0.6, 2.1);
        const h = 1.5;
        const th = t * clamp(omega * 0.45, 0.5, 3.0);
        const bx = Math.cos(th) * rs, bz = Math.sin(th) * rs;
        ball.position.set(bx, h, bz);
        ring.scale.set(rs, rs, 1);
        const from = new THREE.Vector3(0, 1.7, 0), to = new THREE.Vector3(bx, h, bz);
        const dir = to.clone().sub(from);
        const len = dir.length();
        string.position.copy(from).addScaledVector(dir, 0.5);
        string.quaternion.setFromUnitVectors(UP, dir.clone().normalize());
        string.scale.set(1, len, 1);
        P.placeArrow(afc, bx, h + 0.38, bz, -bx, 0, -bz, 0.35 + clamp(F * 0.08, 0.1, 0.9));
        P.placeArrow(av, bx, h - 0.34, bz, -Math.sin(th), 0, Math.cos(th), 0.4 + clamp(v * 0.1, 0.1, 0.8));
        return { omega: omega, accel: accel, F: F };
      }
    };
  });

  // ===== 17 光电门测斜面加速度 =====
  reg('photogate', function (ctx) {
    const L = 4.2;
    const wedge = new THREE.Group();
    wedge.add(M.box(L, 0.1, 1.2, C.wood));
    const shape = new THREE.Shape();
    shape.moveTo(-L / 2, 0); shape.lineTo(L / 2, 0); shape.lineTo(-L / 2, 2.0); shape.lineTo(-L / 2, 0);
    const tri = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 1.15, bevelEnabled: false }), M.mat(C.dark));
    tri.position.set(0, -0.42, -0.575); wedge.add(tri);
    ctx.add(wedge);
    const cart = new THREE.Group();
    const body = M.box(0.8, 0.3, 0.6, C.blue); body.position.y = 0.22; cart.add(body);
    const flag = M.box(0.12, 0.4, 0.65, C.yellow); flag.position.set(0.2, 0.55, 0); cart.add(flag);
    ctx.add(cart);
    const gateA = new THREE.Group();
    const g1 = M.box(0.18, 1.2, 0.16, C.orange); g1.position.y = 0.6; gateA.add(g1);
    const g1b = M.box(0.18, 1.2, 0.16, C.orange); g1b.position.z = 0.95; g1b.position.y = 0.6; gateA.add(g1b);
    const beam = P.lineSeg([[0, 0.85, 0.0], [0, 0.85, 0.95]], C.red, 0.85); gateA.add(beam);
    ctx.add(gateA);
    const gateB = gateA.clone(); ctx.add(gateB);
    const lab = ctx.label('光电门测速度 v = d / t', '#9fd8ff', 0.42); lab.position.set(0, 4.3, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const theta = num(p, 'angle', 25), dist = num(p, 'distance', 1.0), time = num(p, 't', 1.2);
        const v = dist / time, a = 2 * dist / (time * time);
        const ang = ctx.rad(theta);
        wedge.rotation.z = -ang; wedge.position.set(-1.5, 0.15, 0);
        // 滑轨局部坐标 (-L/2..L/2) 沿 x，高度沿法线
        const x0 = -L / 2 + 0.6, x1 = x0 + clamp(dist * 2.2, 0.8, L * 0.72);
        function world(lx, ly) {
          const dx = lx, dy = ly;
          return [wedge.position.x + dx * Math.cos(ang) - dy * Math.sin(ang),
                  wedge.position.y + dx * Math.sin(ang) + dy * Math.cos(ang)];
        }
        const gpa = world(x0, 0.06), gpb = world(x1, 0.06);
        gateA.position.set(gpa[0], gpa[1], 0); gateA.rotation.z = -ang;
        gateB.position.set(gpb[0], gpb[1], 0); gateB.rotation.z = -ang;
        const cyc = 3.2, u = (t % cyc) / cyc;
        const lx = x0 - 0.4 + u * (x1 - x0 + 0.8);
        const cp = world(lx, 0.16);
        cart.position.set(cp[0], cp[1], 0); cart.rotation.z = -ang;
        return { v: v, a: a };
      }
    };
  });

  // ===== 18 天平与量筒测液体密度 =====
  reg('liquidDensity', function (ctx) {
    const base = M.box(3.4, 0.22, 1.6, C.dark); base.position.set(0, 0.11, 0); ctx.add(base);
    const column = M.cyl(0.12, 0.18, 2.8, C.gray); column.position.set(0, 1.5, 0); ctx.add(column);
    const beamPivot = new THREE.Group(); beamPivot.position.set(0, 2.95, 0); ctx.add(beamPivot);
    beamPivot.add(M.box(4.6, 0.12, 0.24, C.orange));
    const panL = new THREE.Group(); panL.position.set(-2.1, 2.75, 0); ctx.add(panL);
    const panR = new THREE.Group(); panR.position.set(2.1, 2.75, 0); ctx.add(panR);
    [panL, panR].forEach(function (pan) {
      pan.add(M.cyl(0.6, 0.5, 0.08, C.silver || C.gray));
      pan.add(P.wire([[-0.45, 0.06, 0], [0, 0.5, 0], [0.45, 0.06, 0]], C.gray, 0.02));
    });
    const beaker = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.9, 24, 1, true), M.glass()); glass.position.y = 0.45; beaker.add(glass);
    const liq = M.cyl(0.4, 0.4, 0.5, C.blue, { mat: { transparent: true, opacity: 0.6 } }); liq.position.y = 0.3; beaker.add(liq);
    beaker.position.set(-2.1, 2.8, 0); ctx.add(beaker);
    const weights = [];
    for (let i = 0; i < 5; i++) {
      const w = M.cyl(0.16, 0.16, 0.2, C.metal || 0x9ca3af); w.position.set(2.1 + (i - 2) * 0.18, 2.95, 0); ctx.add(w); weights.push(w);
    }
    const lab = ctx.label('ρ = (m₂ - m₁) / V', '#9fd8ff', 0.42); lab.position.set(0, 4.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const m1 = num(p, 'm1', 42), m2 = num(p, 'm2', 138), V = num(p, 'V', 80);
        const m = m2 - m1;
        const rho = m / V;
        liq.scale.y = clamp(V / 150, 0.25, 0.9); liq.position.y = 0.08 + (clamp(V / 150, 0.25, 0.9) * 0.9) / 2;
        const tilt = Math.sin(t * 1.4) * 0.015;
        beamPivot.rotation.z = tilt;
        panL.position.y = 2.75 - tilt * 2.1;
        panR.position.y = 2.75 + tilt * 2.1;
        beaker.position.y = 2.8 - tilt * 2.1;
        for (let i = 0; i < weights.length; i++) {
          const on = i < Math.round(m / 25);
          weights[i].visible = on;
          weights[i].position.y = 2.88 + tilt * 2.1 + (i % 2) * 0.18;
        }
        return { m: m, rho: rho };
      }
    };
  });

  // ===== 19 力的作用效果 =====
  reg('forceEffect', function (ctx) {
    const floor = M.box(9, 0.14, 2.2, 0x1b2a44); floor.position.y = 0.07; ctx.add(floor);
    const wall = M.box(0.35, 2.4, 2.2, C.dark); wall.position.set(-4, 1.2, 0); ctx.add(wall);
    const block = M.box(1.0, 0.7, 0.8, C.blue); ctx.add(block);
    const spring = P.spring(C.yellow, 10); spring.rotation.z = Math.PI / 2; spring.position.set(-3.8, 0.65, 0); ctx.add(spring);
    const arrow = P.arrow(C.red); ctx.add(arrow);
    const lab = ctx.label('力可以使物体发生形变、产生加速度', '#ffd28a', 0.38); lab.position.set(0, 2.9, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const F = num(p, 'F', 6), k = num(p, 'k', 40), m = num(p, 'm', 1.5);
        const deformM = F / k;
        const deformCm = deformM * 100;
        const a = F / m;
        const len = clamp(0.6 + deformM * 2.2, 0.4, 3.6);
        spring.scale.set(1, len, 1);
        spring.rotation.z = Math.PI / 2;
        spring.position.set(-3.85, 0.65, 0);
        const bx = -3.85 + len + 0.5;
        block.position.set(bx, 0.5, 0);
        const wob = Math.sin(t * 6) * 0.012 * clamp(deformM * 4, 0.2, 1.5);
        block.position.x += wob;
        P.placeArrow(arrow, bx + 0.55, 0.72, 0, 1, 0, 0, 0.4 + clamp(F * 0.07, 0.1, 1.0));
        return { deform: deformCm, a: a };
      }
    };
  });

  // ===== 20 作用力与反作用力 =====
  reg('actionReaction', function (ctx) {
    const track = M.box(9, 0.12, 1.8, C.dark); track.position.set(0, 0.06, 0); ctx.add(track);
    function makeCart(color) {
      const g = new THREE.Group();
      const b = M.box(1.35, 0.38, 0.9, color); b.position.y = 0.38; g.add(b);
      for (let i = 0; i < 4; i++) {
        const wh = M.cyl(0.14, 0.14, 0.1, C.black); wh.rotation.x = Math.PI / 2;
        wh.position.set(i < 2 ? -0.42 : 0.42, 0.18, i % 2 ? 0.45 : -0.45); g.add(wh);
      }
      return g;
    }
    const cartA = makeCart(C.blue), cartB = makeCart(C.green);
    const magA = M.box(0.16, 0.5, 0.5, C.red); magA.position.set(0.72, 0.42, 0); cartA.add(magA);
    const magB = M.box(0.16, 0.5, 0.5, C.blue); magB.position.set(-0.72, 0.42, 0); cartB.add(magB);
    ctx.add(cartA, cartB);
    const aA = P.arrow(C.orange), aB = P.arrow(C.cyan); ctx.add(aA, aB);
    const lab = ctx.label('作用力与反作用力：等大、反向、共线', '#9fd8ff', 0.36); lab.position.set(0, 2.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const F = num(p, 'F', 4), m1 = num(p, 'm1', 1.0), m2 = num(p, 'm2', 2.0);
        const a1 = F / m1, a2 = F / m2;
        const cyc = 4.0, tt = t % cyc;
        const tau = Math.min(tt, 1.6);
        const x1 = -0.85 - 0.5 * a1 * tau * tau * 0.22;
        const x2 = 0.85 + 0.5 * a2 * tau * tau * 0.22;
        cartA.position.x = Math.max(-4.0, x1);
        cartB.position.x = Math.min(4.0, x2);
        P.placeArrow(aA, cartA.position.x - 0.75, 0.5, 0, -1, 0, 0, 0.45);
        P.placeArrow(aB, cartB.position.x + 0.75, 0.5, 0, 1, 0, 0, 0.45);
        return { a1: a1, a2: a2, ratio: a1 / a2 };
      }
    };
  });

  // ===== 21 流体压强与流速 (文丘里) =====
  reg('venturi', function (ctx) {
    const pipeMat = { transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false };
    const wide = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 3.0, 28, 1, true), M.mat(0xbfe0ff, pipeMat));
    wide.rotation.z = Math.PI / 2; wide.position.set(-2.4, 1.4, 0); ctx.add(wide);
    const narrow = wide.clone(); narrow.scale.set(1, 1, 0.48); narrow.position.set(1.8, 1.4, 0); ctx.add(narrow);
    const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.62, 1.2, 28, 1, true), M.mat(0xbfe0ff, pipeMat));
    mid.rotation.z = Math.PI / 2; mid.position.set(-0.3, 1.4, 0); ctx.add(mid);
    const particles = [];
    for (let i = 0; i < 26; i++) particles.push(M.sph(0.1, C.cyan));
    particles.forEach(function (d) { ctx.add(d); });
    const lab = ctx.label('流速大处压强小（伯努利原理）', '#9fd8ff', 0.4); lab.position.set(0, 3.0, 0); ctx.add(lab);
    const labW = ctx.label('粗管', '#dbeafe', 0.3); labW.position.set(-3.4, 2.35, 0); ctx.add(labW);
    const labN = ctx.label('细管', '#ffd28a', 0.3); labN.position.set(2.2, 2.15, 0); ctx.add(labN);
    return {
      frame: function (p, t) {
        const v1 = num(p, 'v1', 2), ratio = num(p, 'ratio', 2.5), density = num(p, 'density', 1000);
        const v2 = v1 * ratio;
        const dp = 0.5 * density * (v2 * v2 - v1 * v1);
        for (let i = 0; i < particles.length; i++) {
          const base = (i / particles.length + t * 0.09 * v1) % 1;
          const x = -4.1 + base * 8.2;
          let r;
          if (x < -1.0) r = 0.42;
          else if (x < 0.4) r = 0.42 - ((x + 1.0) / 1.4) * 0.3;
          else r = 0.12;
          const yOff = Math.sin(i * 2.3) * r;
          const zOff = Math.cos(i * 1.7) * r;
          particles[i].position.set(x, 1.4 + yOff, zOff);
          particles[i].scale.setScalar(x > 0.4 ? 0.75 : 1);
        }
        return { v2: v2, dp: dp };
      }
    };
  });

  // ===== 22 弹簧的弹性势能与释放 =====
  reg('springRelease', function (ctx) {
    const base = M.box(8, 0.16, 1.4, C.dark); base.position.set(0, 0.08, 0); ctx.add(base);
    const stop = M.box(0.25, 1.4, 1.4, C.gray); stop.position.set(-3.8, 0.8, 0); ctx.add(stop);
    const spring = P.spring(C.yellow, 9); spring.rotation.z = Math.PI / 2; ctx.add(spring);
    const ball = M.sph(0.28, C.red); ctx.add(ball);
    const lab = ctx.label('弹性势能转化为动能', '#ffd28a', 0.42); lab.position.set(0, 2.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const k = num(p, 'k', 200), comp = num(p, 'comp', 0.15), m = num(p, 'm', 0.2);
        const E = 0.5 * k * comp * comp;
        const v = Math.sqrt(2 * E / m);
        const cyc = 2.4, tt = t % cyc;
        let compNow = 0, ballX = -2.7;
        if (tt < 0.6) { compNow = comp * (tt / 0.6); ballX = -2.75 + comp * 1.5; }
        else if (tt < 1.05) { const a = (tt - 0.6) / 0.45; compNow = comp * (1 - a); ballX = -2.75 + comp * 1.5 - comp * 1.5 * a; }
        else { const a = (tt - 1.05) / (cyc - 1.05); ballX = -2.75 + Math.pow(a, 0.8) * 5.4; compNow = 0; }
        const len = clamp(0.6 + compNow * 5.0, 0.4, 2.2);
        spring.scale.set(1, len, 1); spring.position.set(-3.62, 0.65, 0);
        spring.rotation.z = Math.PI / 2;
        ball.position.set(ballX, 0.55, 0);
        return { E: E, v: v };
      }
    };
  });

  // ===== 23 胡克定律 =====
  reg('hooke', function (ctx) {
    const stand = M.box(1.8, 0.16, 1.2, C.dark); stand.position.set(0, 0.08, 0); ctx.add(stand);
    const pole = M.cyl(0.08, 0.08, 4.0, C.gray); pole.position.set(-0.8, 2.1, 0); ctx.add(pole);
    const arm = M.box(1.5, 0.1, 0.1, C.gray); arm.position.set(-0.1, 4.05, 0); ctx.add(arm);
    const spring = P.spring(C.yellow, 10); ctx.add(spring);
    const hookW = new THREE.Group();
    hookW.add(M.box(0.5, 0.14, 0.3, C.gray));
    const mass = M.cyl(0.32, 0.32, 0.55, C.blue); mass.position.y = -0.38; hookW.add(mass);
    ctx.add(hookW);
    const ruler = M.box(0.12, 3.2, 0.4, C.white); ruler.position.set(1.0, 2.5, 0); ctx.add(ruler);
    const lab = ctx.label('F = kx', '#9fd8ff', 0.48); lab.position.set(0, 4.5, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const m = num(p, 'm', 0.3), k = num(p, 'k', 60);
        const F = m * G;
        const x = F / k;
        const xmm = x * 1000;
        const len = clamp(0.75 + x * 5.0, 0.6, 2.6);
        spring.scale.y = len; spring.position.set(0.5, 3.95, 0);
        const bottom = 3.95 - len;
        hookW.position.set(0.5, bottom - 0.06 + Math.sin(t * 2.4) * 0.012, 0);
        return { F: F, x: x * 100, xmm: xmm };
      }
    };
  });

  // ===== 24 动能定理 =====
  reg('workEnergy', function (ctx) {
    const track = M.box(8.5, 0.14, 1.6, C.dark); track.position.set(0, 0.07, 0); ctx.add(track);
    const cart = new THREE.Group();
    const body = M.box(1.25, 0.4, 0.85, C.blue); body.position.y = 0.36; cart.add(body);
    for (let i = 0; i < 4; i++) {
      const wh = M.cyl(0.14, 0.14, 0.1, C.black); wh.rotation.x = Math.PI / 2;
      wh.position.set(i < 2 ? -0.4 : 0.4, 0.17, i % 2 ? 0.42 : -0.42); cart.add(wh);
    }
    ctx.add(cart);
    const aF = P.arrow(C.red); ctx.add(aF);
    const lab = ctx.label('合外力做的功等于动能的变化 W = ΔEk', '#9fd8ff', 0.36); lab.position.set(0, 2.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const F = num(p, 'F', 2), s = num(p, 's', 0.8), m = num(p, 'm', 0.6);
        const W = F * s;
        const v = Math.sqrt(2 * W / m);
        const Ek = 0.5 * m * v * v;
        const cyc = 3.4, u = (t % cyc) / cyc;
        const x = -3.4 + u * clamp(s * 4.0, 1.0, 6.4);
        cart.position.x = x;
        P.placeArrow(aF, x + 0.1, 0.86, 0, 1, 0, 0, 0.4 + clamp(F * 0.1, 0.1, 0.9));
        return { W: W, v: v, Ek: Ek };
      }
    };
  });

  // ===== 25 伽利略理想斜面 =====
  reg('galileo', function (ctx) {
    const leftShape = new THREE.Shape();
    leftShape.moveTo(-4.2, 0); leftShape.lineTo(-0.2, 0); leftShape.lineTo(-4.2, 2.6); leftShape.lineTo(-4.2, 0);
    const left = new THREE.Mesh(new THREE.ExtrudeGeometry(leftShape, { depth: 1.2, bevelEnabled: false }), M.mat(C.dark));
    left.position.z = -0.6; ctx.add(left);
    const rightShape = new THREE.Shape();
    rightShape.moveTo(0.2, 0); rightShape.lineTo(4.2, 0); rightShape.lineTo(4.2, 1.6); rightShape.lineTo(0.2, 0);
    const right = new THREE.Mesh(new THREE.ExtrudeGeometry(rightShape, { depth: 1.2, bevelEnabled: false }), M.mat(0x17304d));
    right.position.z = -0.6; ctx.add(right);
    const ball = M.sph(0.26, C.yellow); ctx.add(ball);
    const lab = ctx.label('伽利略理想斜面实验：力不是维持运动的原因', '#9fd8ff', 0.32); lab.position.set(0, 3.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const h = num(p, 'h', 0.6), angle = num(p, 'angle', 30), fr = num(p, 'friction', 0.05);
        const v = Math.sqrt(2 * G * h * (1 - fr * 0.5));
        const h2 = h * (1 - fr);
        const s = h2 / Math.sin(ctx.rad(angle));
        const cyc = 4.0, u = ((t % cyc) / cyc) * 2;
        const phase = u < 1 ? u : 2 - u;
        const a = ctx.rad(45), b = ctx.rad(angle);
        const leftLen = 2.6 / Math.sin(a);
        const rightLen = clamp(h2 / Math.sin(b) * 2.0, 0.2, 3.8);
        if (phase < 0.5) {
          const k = phase / 0.5;
          const dist = k * leftLen;
          ball.position.set(-4.2 + dist * Math.cos(a), 2.6 - dist * Math.sin(a) + 0.12, 0);
        } else {
          const k = (phase - 0.5) / 0.5;
          const dist = k * rightLen;
          ball.position.set(0.2 + dist * Math.cos(b), dist * Math.sin(b) + 0.12, 0);
        }
        return { v: v, h2: h2, s: s };
      }
    };
  });


  // ===== 26 单摆测重力加速度 =====
  reg('pendulum', function (ctx) {
    const frame = M.box(2.6, 0.14, 1.4, C.dark); frame.position.set(0, 4.4, 0); ctx.add(frame);
    const p1 = M.cyl(0.08, 0.08, 4.4, C.gray); p1.position.set(-1.2, 2.2, 0); ctx.add(p1);
    const p2 = p1.clone(); p2.position.x = 1.2; ctx.add(p2);
    const pivot = new THREE.Group(); pivot.position.set(0, 4.3, 0); ctx.add(pivot);
    const bob = M.sph(0.3, C.red); pivot.add(bob);
    const line = M.cyl(0.02, 0.02, 1, C.white, { seg: 8 }); pivot.add(line);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 8, 32, Math.PI / 5), M.mat(0x4c8dff, { transparent: true, opacity: 0.6 }));
    arc.rotation.z = -Math.PI / 2 - Math.PI / 10; arc.position.set(0, 4.3, 0); ctx.add(arc);
    const lab = ctx.label('单摆周期 T = 2π√(L/g)', '#9fd8ff', 0.44); lab.position.set(0, 5.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const L = num(p, 'L', 1.0), ang0 = num(p, 'angle', 8), g = num(p, 'g', 9.8);
        const T = 2 * Math.PI * Math.sqrt(L / g);
        const f = 1 / T;
        const Ls = clamp(L * 1.9, 0.9, 3.8);
        const th = ctx.rad(ang0) * Math.cos(t * 2 * Math.PI / Math.max(T, 0.3) * 0.9);
        bob.position.set(Ls * Math.sin(th), -Ls * Math.cos(th), 0);
        line.position.set(bob.position.x / 2, bob.position.y / 2, 0);
        line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(bob.position.x, bob.position.y, 0).normalize());
        line.scale.y = Ls;
        arc.scale.set(Ls, Ls, 1);
        return { T: T, g: g, f: f };
      }
    };
  });

  // ===== 27 滑轮组 =====
  reg('pulley', function (ctx) {
    const beam = M.box(4.2, 0.2, 0.6, C.dark); beam.position.set(0, 4.3, 0); ctx.add(beam);
    const support = M.cyl(0.1, 0.1, 4.3, C.gray); support.position.set(-1.8, 2.15, 0); ctx.add(support);
    const fixed = M.torus(0.4, 0.09, C.orange); fixed.rotation.y = Math.PI / 2; fixed.position.set(0.4, 3.9, 0); ctx.add(fixed);
    const movable = M.torus(0.24, 0.07, C.orange); movable.rotation.y = Math.PI / 2; ctx.add(movable);
    const ropeMat = { color: C.yellow };
    const rope1 = M.cyl(0.025, 0.025, 1, C.yellow, { seg: 8 }); ctx.add(rope1);
    const rope2 = M.cyl(0.025, 0.025, 1, C.yellow, { seg: 8 }); ctx.add(rope2);
    const rope3 = M.cyl(0.025, 0.025, 1, C.yellow, { seg: 8 }); ctx.add(rope3);
    const load = M.box(0.95, 0.85, 0.8, C.blue); ctx.add(load);
    const force = P.arrow(C.red); ctx.add(force);
    const lab = ctx.label('F = G / (n·η)', '#9fd8ff', 0.44); lab.position.set(0, 5.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const loadKg = num(p, 'load', 4), n = Math.max(1, Math.round(num(p, 'n', 2))), eff = num(p, 'eff', 80);
        const F = loadKg * G / (n * eff / 100);
        const s = n * 1.0;
        const W = F * s;
        const cyc = 4.0, tt = t % cyc;
        const up = 0.5 + 0.5 * Math.sin(tt * 1.4);
        const loadY = 0.7 + up * 1.2;
        const movY = loadY + 0.55;
        movable.position.set(0.4, movY, 0);
        load.position.set(0.4, loadY - 0.42, 0);
        // 绳段
        rope1.position.set(-0.05, (4.1 + movY + 0.24) / 2, 0); rope1.scale.y = 4.1 - (movY + 0.24);
        rope2.position.set(0.85, (4.1 + movY + 0.24) / 2, 0); rope2.scale.y = 4.1 - (movY + 0.24);
        const pullY = 3.3 - up * 1.1;
        rope3.position.set(0.85, (pullY + 3.9) / 2, 0); rope3.scale.y = Math.max(0.1, 3.9 - pullY);
        P.placeArrow(force, 0.85, pullY - 0.15, 0, 0, -1, 0, 0.35 + clamp(F / 60, 0.1, 0.9));
        return { F: F, s: s, W: W };
      }
    };
  });

  // ===== 28 平抛 / 斜抛运动 =====
  reg('projectile', function (ctx) {
    const ground = M.box(10, 0.08, 4, 0x142033); ground.position.set(1.5, 0.04, 0); ctx.add(ground);
    for (let i = 0; i <= 8; i++) {
      const mk = M.box(0.04, 0.02, 4, C.gray); mk.position.set(-2 + i * 1.2, 0.09, 0); ctx.add(mk);
    }
    const base = M.box(1.0, 0.6, 0.8, C.dark); base.position.set(-3.5, 0.3, 0); ctx.add(base);
    const ball = M.sph(0.26, C.yellow); ctx.add(ball);
    const trail = [];
    for (let i = 0; i < 30; i++) { const d = M.sph(0.05, C.orange); trail.push(d); ctx.add(d); }
    const av = P.arrow(C.green); ctx.add(av);
    const lab = ctx.label('平抛 / 斜抛运动', '#9fd8ff', 0.44); lab.position.set(0, 3.6, -1.2); ctx.add(lab);
    return {
      frame: function (p, t) {
        const v0 = num(p, 'v0', 18), angle = num(p, 'angle', 45), h0 = num(p, 'h0', 0);
        const th = ctx.rad(angle);
        const vx = v0 * Math.cos(th), vy0 = v0 * Math.sin(th);
        const tLand = (vy0 + Math.sqrt(vy0 * vy0 + 2 * G * h0)) / G;
        const range = vx * tLand;
        const hmax = h0 + vy0 * vy0 / (2 * G);
        const sc = 0.11;
        const x0 = -3.2, y0 = 0.25 + h0 * sc;
        const cyc = 3.2, tt = ((t % cyc) / cyc) * tLand * 1.02;
        const x = x0 + vx * tt * sc;
        const y = y0 + (vy0 * tt - 0.5 * G * tt * tt) * sc;
        ball.position.set(x, Math.max(0.2, y), 0);
        const vyNow = vy0 - G * tt;
        P.placeArrow(av, x, Math.max(0.2, y), 0, vx, vyNow, 0, clamp(v0 * 0.035, 0.25, 0.9));
        for (let i = 0; i < trail.length; i++) {
          const u = Math.max(0, tt - (i + 1) * 0.055);
          const tx = x0 + vx * u * sc;
          const ty = y0 + (vy0 * u - 0.5 * G * u * u) * sc;
          trail[i].position.set(tx, Math.max(0.16, ty), 0);
          trail[i].visible = u > 0;
        }
        return { t: tLand, range: range, hmax: hmax };
      }
    };
  });

  // ===== 29 一维碰撞与动量守恒 =====
  reg('collision', function (ctx) {
    const track = M.box(9.5, 0.14, 1.6, C.dark); track.position.set(0, 0.07, 0); ctx.add(track);
    function cart(color) {
      const g = new THREE.Group();
      const b = M.box(1.1, 0.36, 0.8, color); b.position.y = 0.36; g.add(b);
      for (let i = 0; i < 4; i++) {
        const wh = M.cyl(0.13, 0.13, 0.09, C.black); wh.rotation.x = Math.PI / 2;
        wh.position.set(i < 2 ? -0.35 : 0.35, 0.17, i % 2 ? 0.4 : -0.4); g.add(wh);
      }
      return g;
    }
    const cartA = cart(C.blue), cartB = cart(C.green);
    ctx.add(cartA, cartB);
    const pArrow = P.arrow(C.orange); ctx.add(pArrow);
    const lab = ctx.label('碰撞过程动量守恒', '#9fd8ff', 0.42); lab.position.set(0, 2.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const m1 = num(p, 'm1', 0.6), v1 = num(p, 'v1', 4), m2 = num(p, 'm2', 0.4), e = num(p, 'e', 0.8);
        const v1f = ((m1 - e * m2) * v1) / (m1 + m2);
        const v2f = ((1 + e) * m1 * v1) / (m1 + m2);
        const pBefore = m1 * v1;
        const kBefore = 0.5 * m1 * v1 * v1;
        const kAfter = 0.5 * m1 * v1f * v1f + 0.5 * m2 * v2f * v2f;
        const loss = Math.max(0, kBefore - kAfter);
        const sc = 0.55;
        const collideT = 0.9;
        const cyc = 4.0, tt = t % cyc;
        const xA0 = -3.9, contactXA = 0.1 - 0.55 - 0.25;
        let xA, xB;
        if (tt < collideT) {
          xA = xA0 + v1 * tt * sc * 2.0;
          xB = -0.25;
        } else {
          const dt = Math.min(tt - collideT, 2.2);
          xA = xA0 + v1 * collideT * sc * 2.0 + v1f * sc * dt;
          xB = -0.25 + Math.max(0, v2f) * sc * dt;
          if (tt > collideT + 2.2) {
            const u2 = (tt - collideT - 2.2) / (cyc - collideT - 2.2);
            xA = clamp(xA, -4.1, 4.1) - u2 * 0.0;
            xB = clamp(xB, -4.1, 4.1);
          }
        }
        cartA.position.x = clamp(xA, -4.2, 1.0);
        cartB.position.x = clamp(xB, -4.2, 4.2);
        P.placeArrow(pArrow, cartA.position.x, 0.86, 0, 1, 0, 0, 0.4 + clamp(pBefore * 0.1, 0.15, 0.9));
        return { v1f: v1f, v2f: v2f, p: pBefore, loss: loss };
      }
    };
  });

  // ===== 30 天平测质量 =====
  reg('balanceMass', function (ctx) {
    const base = M.box(3.4, 0.22, 1.5, C.dark); base.position.set(0, 0.11, 0); ctx.add(base);
    const column = M.cyl(0.14, 0.2, 2.8, C.gray); column.position.set(0, 1.5, 0); ctx.add(column);
    const pivot = new THREE.Group(); pivot.position.set(0, 2.95, 0); ctx.add(pivot);
    pivot.add(M.box(4.8, 0.12, 0.22, C.orange));
    const panL = new THREE.Group(), panR = new THREE.Group(); ctx.add(panL, panR);
    [panL, panR].forEach(function (pan) {
      pan.add(M.cyl(0.62, 0.52, 0.08, C.gray));
      pan.add(P.wire([[-0.45, 0.06, 0], [0, 0.55, 0], [0.45, 0.06, 0]], C.yellow, 0.02));
    });
    const object = M.box(0.55, 0.55, 0.55, C.blue); ctx.add(object);
    const weightGroups = [];
    for (let i = 0; i < 4; i++) {
      const w = M.cyl(0.18, 0.18, 0.26, 0x9ca3af); ctx.add(w); weightGroups.push(w);
    }
    const rider = M.box(0.1, 0.08, 0.2, C.red); ctx.add(rider);
    const lab = ctx.label('天平平衡：左盘物 = 右盘砝码 + 游码', '#9fd8ff', 0.34); lab.position.set(0, 4.3, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const mObj = num(p, 'mObj', 56), riderV = num(p, 'rider', 2);
        const weights = Math.max(0, Math.round((mObj - riderV) / 5) * 5);
        const reading = weights + riderV;
        const diff = mObj - reading;
        const balanced = Math.abs(diff) < 0.05;
        const state = balanced ? '平衡' : (diff > 0 ? '左盘下沉' : '右盘下沉');
        const tiltTarget = balanced ? 0 : (diff > 0 ? -0.06 : 0.06);
        const wob = Math.sin(t * 2.2) * 0.012;
        const tilt = tiltTarget + wob;
        pivot.rotation.z = tilt;
        panL.position.set(-2.15, 2.75 - tilt * 2.15, 0);
        panR.position.set(2.15, 2.75 + tilt * 2.15, 0);
        object.position.set(-2.15, 3.2 - tilt * 2.15, 0);
        for (let i = 0; i < weightGroups.length; i++) {
          const on = i < Math.ceil(weights / 30);
          weightGroups[i].visible = on && weights > 0;
          weightGroups[i].position.set(2.15 + (i % 2 ? 0.22 : -0.22), 3.05 + tilt * 2.15 + Math.floor(i / 2) * 0.26, 0);
        }
        rider.position.set(-2.4 + (riderV / 5) * 4.8, 3.0, 0.32);
        pivot.add(rider); rider.position.set(-2.4 + (riderV / 5) * 4.8, 0.12, 0.32);
        return { reading: reading, diff: diff, state: state };
      }
    };
  });

  // ===== 31 弹簧测力计的使用 =====
  reg('springScale', function (ctx) {
    const body = M.box(0.9, 2.6, 0.4, C.gray); body.position.set(0, 3.2, 0); ctx.add(body);
    const face = M.box(0.62, 2.0, 0.05, C.white); face.position.set(0, 3.25, 0.22); ctx.add(face);
    const spring = P.spring(C.yellow, 10); spring.position.set(0, 3.1, 0.28); ctx.add(spring);
    const pointer = M.box(0.7, 0.06, 0.1, C.red); ctx.add(pointer);
    const hook = P.wire([[0, 0.0, 0], [0, -0.35, 0], [-0.15, -0.5, 0]], C.gray, 0.03); ctx.add(hook);
    const ring = M.torus(0.2, 0.05, C.dark); ring.position.set(0, 4.55, 0); ctx.add(ring);
    for (let i = 0; i <= 10; i++) {
      const tick = M.box(i % 5 === 0 ? 0.42 : 0.26, 0.025, 0.02, C.dark); tick.position.set(-0.28 + (i % 5 === 0 ? 0.21 : 0.13), 2.3 + i * 0.2, 0.26); ctx.add(tick);
    }
    const lab = ctx.label('弹簧测力计：看清量程与分度值', '#9fd8ff', 0.36); lab.position.set(0, 5.3, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const F = num(p, 'F', 4), range = Math.max(5, Math.round(num(p, 'range', 5)));
        const reading = Math.min(F, range);
        const overload = F > range;
        const xmm = reading / 100 * 1000;
        const yScale = reading / range;
        const stretch = 0.7 + yScale * 1.0;
        spring.scale.y = stretch;
        spring.position.set(0, 3.2 - stretch / 2, 0.28);
        const tipY = 3.2 - stretch;
        pointer.position.set(0, 2.3 + yScale * 2.0, 0.3);
        hook.position.set(0, tipY, 0);
        pointer.material.color.setHex(overload ? 0xff4d4d : 0xff6b6b);
        return { reading: reading, xmm: xmm, state: overload ? '超过量程' : '读数正常' };
      }
    };
  });

  // ===== 32 三力平衡 =====
  reg('forceEquilibrium', function (ctx) {
    const ring = M.torus(0.22, 0.08, C.gray); ring.position.set(0, 2.2, 0); ring.rotation.x = Math.PI / 2; ctx.add(ring);
    const a1 = P.arrow(C.blue), a2 = P.arrow(C.green), a3 = P.arrow(C.orange); ctx.add(a1, a2, a3);
    const lab = ctx.label('三力平衡：任意两力的合力与第三个力等大反向', '#9fd8ff', 0.32); lab.position.set(0, 4.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const F1 = num(p, 'F1', 5), F2 = num(p, 'F2', 4), angle = num(p, 'angle', 90);
        const th = ctx.rad(angle);
        const rx = F1 + F2 * Math.cos(th), ry = F2 * Math.sin(th);
        const F3 = Math.sqrt(rx * rx + ry * ry);
        const phi = Math.atan2(ry, rx);
        const ang = ((phi * 180 / Math.PI) + 180 + 360) % 360;
        const ox = 0, oy = 2.2, sc = 0.28;
        P.placeArrow(a1, ox, oy, 0, 1, 0, 0, F1 * sc);
        P.placeArrow(a2, ox, oy, 0, Math.cos(th), Math.sin(th), 0, F2 * sc);
        P.placeArrow(a3, ox, oy, 0, -Math.cos(phi), -Math.sin(phi), 0, F3 * sc);
        return { F3: F3, ang: ang, state: '三力平衡' };
      }
    };
  });

  // ===== 33 压力作用效果 =====
  reg('pressureArea', function (ctx) {
    const table = M.box(5.5, 0.2, 2.6, C.dark); table.position.set(0, 0.1, 0); ctx.add(table);
    const foam = M.box(2.2, 0.9, 1.8, 0xdbeafe); foam.position.set(0, 0.65, 0); ctx.add(foam);
    const weight = M.box(1.2, 0.8, 1.0, C.orange); ctx.add(weight);
    const arrow = P.arrow(C.red); ctx.add(arrow);
    const lab = ctx.label('压力作用效果与压力、受力面积有关', '#9fd8ff', 0.36); lab.position.set(0, 3.0, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const F = num(p, 'F', 100), area = num(p, 'area', 100);
        const press = F / (area * 1e-4);
        const pKpa = press / 1000;
        const depth = pKpa * 0.15;
        const squash = clamp(depth / 100 * 0.9, 0.01, 0.35);
        const base = 1.0, s = clamp(Math.sqrt(area / 100), 0.4, 1.6);
        weight.scale.set(s, 0.8, s);
        const foamTop = 0.2 + base * (1 - squash);
        foam.scale.y = 1 - squash;
        foam.position.y = 0.2 + base * (1 - squash) / 2;
        weight.position.set(0, foamTop + 0.4, 0);
        P.placeArrow(arrow, 0.95, foamTop + 0.4, 0, 0, -1, 0, 0.4 + clamp(F / 300, 0.1, 0.9));
        return { p: press, pKpa: pKpa, depth: depth };
      }
    };
  });

  // ===== 34 功率与提升重物 =====
  reg('powerLift', function (ctx) {
    const frame = M.box(4.3, 0.24, 1.4, C.dark); frame.position.y = 4.6; ctx.add(frame);
    const post1 = M.cyl(0.1, 0.1, 4.6, C.gray); post1.position.set(-1.9, 2.3, 0); ctx.add(post1);
    const post2 = post1.clone(); post2.position.x = 1.9; ctx.add(post2);
    const pulley = M.torus(0.4, 0.09, C.orange); pulley.rotation.y = Math.PI / 2; pulley.position.set(0.9, 4.0, 0); ctx.add(pulley);
    const rope = M.cyl(0.03, 0.03, 1, C.yellow, { seg: 8 }); ctx.add(rope);
    const load = M.box(1.1, 0.9, 0.9, C.blue); ctx.add(load);
    const arrow = P.arrow(C.green); ctx.add(arrow);
    const lab = ctx.label('P = W / t = Fv', '#9fd8ff', 0.46); lab.position.set(0, 5.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const mass = num(p, 'mass', 30), h = num(p, 'height', 6), time = num(p, 'time', 5);
        const W = mass * G * h;
        const Pow = W / time;
        const cyc = 4.0, tt = t % cyc;
        const up = tt < 3.0 ? tt / 3.0 : 1;
        const y = 0.35 + up * clamp(h * 0.11, 0.5, 2.3);
        load.position.set(0.9, y + 0.45, 0);
        const topY = 4.0;
        rope.position.set(0.9, (topY + y + 0.9) / 2, 0);
        rope.scale.y = Math.max(0.1, topY - (y + 0.9));
        P.placeArrow(arrow, 0.9, y + 1.25, 0, 0, 1, 0, 0.4 + clamp(Pow / 1500, 0.1, 0.9));
        return { W: W, P: Pow };
      }
    };
  });

  // ===== 35 打点计时器测加速度 =====
  reg('ticker', function (ctx) {
    const device = M.box(1.8, 0.7, 1.4, C.dark); device.position.set(-2.9, 0.4, 0); ctx.add(device);
    const wheel = M.cyl(0.28, 0.28, 0.14, C.orange); wheel.rotation.x = Math.PI / 2; wheel.position.set(-2.9, 0.72, 0.55); ctx.add(wheel);
    const strip = M.box(7.6, 0.02, 1.0, C.white); strip.position.set(0.4, 0.11, 0); ctx.add(strip);
    const dots = [];
    for (let i = 0; i < 10; i++) { const d = M.cyl(0.055, 0.055, 0.03, C.red, { seg: 12 }); dots.push(d); ctx.add(d); }
    const cart = M.box(0.9, 0.45, 0.7, C.blue); cart.position.set(3.6, 0.35, -1.2); ctx.add(cart);
    const lab = ctx.label('打点计时器：相邻相等时间间隔内的位移差恒定', '#9fd8ff', 0.32); lab.position.set(0, 2.2, 0); ctx.add(lab);
    const rnd = P.rng(7);
    return {
      frame: function (p, t) {
        const a = num(p, 'a', 2), T = num(p, 't', 0.5), n = Math.max(2, Math.round(num(p, 'dots', 6)));
        const xm = 0.5 * a * ((n - 1) * T) * ((n - 1) * T);
        const v = a * (n - 1) * T;
        const dx = a * T * T * 100;
        const totalCm = xm * 100;
        const span = clamp(totalCm / 15, 1.2, 7.0);
        for (let i = 0; i < dots.length; i++) {
          if (i < n) {
            const xi = 0.5 * a * (i * T) * (i * T) / Math.max(xm, 1e-6);
            dots[i].visible = true;
            dots[i].position.set(-3.3 + xi * span, 0.14, 0.15 + (rnd() - 0.5) * 0.12);
            dots[i].rotation.x = Math.PI / 2;
          } else dots[i].visible = false;
        }
        strip.scale.x = (span + 1.0) / 7.6;
        strip.position.x = -3.3 + (span + 1.0) / 2;
        wheel.rotation.y = t * 4;
        return { x: totalCm, v: v, dx: dx };
      }
    };
  });

  // ===== 36 力的平行四边形定则 =====
  reg('forceParallelogram', function (ctx) {
    const board = M.box(0.1, 5.2, 5.0, 0x142033); board.position.set(-1.2, 2.4, 0); ctx.add(board);
    const origin = new THREE.Group(); origin.position.set(-1.2, 1.2, 1.6); ctx.add(origin);
    const a1 = P.arrow(C.blue), a2 = P.arrow(C.green), ar = P.arrow(C.orange); ctx.add(a1, a2, ar);
    const dash1 = P.lineSeg([[0, 0, 0], [0, 0, 0]], C.cyan, 0.8); ctx.add(dash1);
    const dash2 = P.lineSeg([[0, 0, 0], [0, 0, 0]], C.cyan, 0.8); ctx.add(dash2);
    const lab = ctx.label('平行四边形定则：F = F₁ + F₂（矢量相加）', '#9fd8ff', 0.32); lab.position.set(0, 4.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const F1 = num(p, 'F1', 4), F2 = num(p, 'F2', 3), angle = num(p, 'angle', 60);
        const th = ctx.rad(angle);
        const rx = F1 + F2 * Math.cos(th), ry = F2 * Math.sin(th);
        const Fres = Math.sqrt(rx * rx + ry * ry);
        const ang = Math.atan2(ry, rx) * 180 / Math.PI;
        const sc = 0.42;
        const ox = 0.0, oy = 2.2, oz = 0.0;
        P.placeArrow(a1, ox, oy, oz, 1, 0, 0, F1 * sc);
        P.placeArrow(a2, ox, oy, oz, Math.cos(th), Math.sin(th), 0, F2 * sc);
        P.placeArrow(ar, ox, oy, oz, rx, ry, 0, Fres * sc);
        const p2 = [ox + F2 * Math.cos(th) * sc, oy + F2 * Math.sin(th) * sc, oz];
        const p1 = [ox + F1 * sc, oy, oz];
        dash1.geometry.dispose();
        dash1.geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(ox, oy, oz), new THREE.Vector3(p2[0], p2[1], p2[2])]);
        dash2.geometry.dispose();
        dash2.geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(p1[0], p1[1], p1[2]), new THREE.Vector3(ox + rx * sc, oy + ry * sc, oz)]);
        return { Fres: Fres, ang: ang };
      }
    };
  });

  // ===== 37 机械能守恒 =====
  reg('energyConservation', function (ctx) {
    const post = M.cyl(0.09, 0.09, 5.0, C.gray); post.position.set(-2.4, 2.5, 0); ctx.add(post);
    const topArm = M.box(1.2, 0.1, 0.4, C.gray); topArm.position.set(-1.9, 4.95, 0); ctx.add(topArm);
    const guide = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.5, 8), M.mat(0x4c8dff, { transparent: true, opacity: 0.4 }));
    guide.position.set(-1.3, 2.5, 0); ctx.add(guide);
    const ball = M.sph(0.25, C.yellow); ctx.add(ball);
    const barEp = M.box(0.5, 1, 0.5, C.blue); ctx.add(barEp);
    const barEk = M.box(0.5, 1, 0.5, C.green); ctx.add(barEk);
    const lab = ctx.label('只有重力做功时机械能守恒', '#9fd8ff', 0.36); lab.position.set(0, 5.3, 0); ctx.add(lab);
    const labEp = ctx.label('Ep', '#93c5fd', 0.26); ctx.add(labEp);
    const labEk = ctx.label('Ek', '#86efac', 0.26); ctx.add(labEk);
    return {
      frame: function (p, t) {
        const h = num(p, 'h', 5), m = num(p, 'm', 0.5);
        const E = m * G * h;
        const cyc = 2.8, u = (t % cyc) / cyc;
        const fall = u < 0.5 ? u * 2 : (1 - u) * 2;
        const frac = fall * fall;
        const height = h * (1 - frac);
        const Ep = m * G * height;
        const Ek = E - Ep;
        const topY = 4.7, botY = 0.4;
        ball.position.set(-1.3, topY - (topY - botY) * frac, 0);
        const baseX = 1.2;
        barEp.scale.y = Math.max(0.02, Ep / Math.max(E, 1e-6) * 2.6);
        barEp.position.set(baseX, 0.35 + barEp.scale.y / 2, 0);
        barEk.scale.y = Math.max(0.02, Ek / Math.max(E, 1e-6) * 2.6);
        barEk.position.set(baseX + 0.85, 0.35 + barEk.scale.y / 2, 0);
        labEp.position.set(baseX, 3.3, 0);
        labEk.position.set(baseX + 0.85, 3.3, 0);
        return { Ep: Ep, Ek: Ek, E: E };
      }
    };
  });

  // ===== 38 电梯中的超重与失重 =====
  reg('elevator', function (ctx) {
    const shaft = new THREE.Group();
    const left = M.box(0.14, 4.8, 1.8, 0x334155); left.position.set(-1.5, 2.4, 0); shaft.add(left);
    const right = left.clone(); right.position.x = 1.5; shaft.add(right);
    shaft.add(M.box(3.1, 0.14, 1.8, 0x334155).translateY(4.8));
    shaft.add(M.box(3.1, 0.14, 1.8, 0x334155));
    ctx.add(shaft);
    const cabin = new THREE.Group();
    const floor = M.box(2.5, 0.12, 1.5, C.gray); cabin.add(floor);
    cabin.add(M.box(0.1, 1.9, 1.5, 0x64748b).translateX(-1.2).translateY(1.0));
    cabin.add(M.box(0.1, 1.9, 1.5, 0x64748b).translateX(1.2).translateY(1.0));
    cabin.add(M.box(2.5, 0.1, 1.5, 0x64748b).translateY(1.95));
    const scalePlate = M.box(0.7, 0.12, 0.6, C.blue); scalePlate.position.set(0, 0.12, 0); cabin.add(scalePlate);
    const person = new THREE.Group();
    const torso = M.box(0.4, 0.75, 0.32, C.orange); torso.position.y = 0.55; person.add(torso);
    const head = M.sph(0.18, C.skin); head.position.y = 1.08; person.add(head);
    person.position.y = 0.18; cabin.add(person);
    const spring = P.spring(C.yellow, 8); spring.scale.y = 0.2; spring.position.set(0, 0.1, 0.38); cabin.add(spring);
    ctx.add(cabin);
    const arrowN = P.arrow(C.green), arrowG = P.arrow(C.red); ctx.add(arrowN, arrowG);
    const lab = ctx.label('超重与失重：看支持力 N 与重力 G 的大小', '#9fd8ff', 0.34); lab.position.set(0, 5.35, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const a = num(p, 'a', 2), m = num(p, 'm', 60);
        const Gv = m * G;
        const N = Math.max(0, m * (G + a));
        let state = '正常（a = 0）';
        if (a > 0.3) state = '超重（N > G）';
        else if (a < -0.3) state = '失重（N < G）';
        const cyc = 3.2, tt = t % cyc;
        const y = 0.5 + 0.5 * Math.sin(tt * 1.6) * 0.5 + 0.9;
        cabin.position.y = y;
        const squash = clamp(N / Math.max(Gv, 1), 0.4, 1.6);
        spring.scale.y = 0.2 * squash;
        const ny = y + 2.1;
        P.placeArrow(arrowN, -0.65, 1.6, 0.6, 0, 1, 0, 0.4 + clamp(N / 1500, 0.05, 0.9));
        P.placeArrow(arrowG, 0.65, 1.6, 0.6, 0, -1, 0, 0.4 + clamp(Gv / 1500, 0.05, 0.9));
        return { N: N, G: Gv, state: state };
      }
    };
  });

})();
