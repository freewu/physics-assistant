/* 热学 13 组 + 声与波 8 组 3D 场景 */
(function () {
  'use strict';
  const S = window.PHYSICS_SCENES;
  const P = window.PHYS;
  const C = P.COL;
  const M = P.M;
  const G = 9.8;
  function reg(k, fn) { S[k] = fn; }
  function num(p, k, d) { const v = Number(p[k]); return isFinite(v) ? v : d; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function d2r(d) { return d * Math.PI / 180; }
  function r2d(r) { return r * 180 / Math.PI; }

  function beaker(ctx, x, y, r, h) {
    const g = new THREE.Group(); g.position.set(x || 0, y || 0, 0);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 26, 1, true), M.glass()); glass.position.y = h / 2; g.add(glass);
    const liq = M.cyl(r * 0.94, r * 0.94, h * 0.75, C.blue, { mat: { transparent: true, opacity: 0.45, depthWrite: false } });
    liq.position.y = h * 0.38; g.add(liq);
    ctx.add(g);
    return { g: g, liq: liq, h: h, r: r };
  }
  function flame(ctx, x, y) {
    const g = new THREE.Group(); g.position.set(x || 0, y || 0, 0);
    const f1 = M.cone(0.28, 0.8, 0xff8a00, { mat: { emissive: 0xff6a00, emissiveIntensity: 1.6, transparent: true, opacity: 0.85 } }); f1.position.y = 0.4; g.add(f1);
    const f2 = M.cone(0.15, 0.45, 0xffe066, { mat: { emissive: 0xffd000, emissiveIntensity: 2, transparent: true, opacity: 0.9 } }); f2.position.y = 0.28; g.add(f2);
    g.add(M.cyl(0.16, 0.2, 0.18, C.gray).translateY(-0.1));
    ctx.add(g); return g;
  }
  function gasParticles(ctx, n, color) {
    const arr = [];
    for (let i = 0; i < n; i++) { const d = M.sph(0.08, color || 0x93c5fd, { mat: { transparent: true, opacity: 0.75 } }); ctx.add(d); arr.push(d); }
    return arr;
  }

  // ===== 1 物态变化与加热曲线 =====
  reg('heatingCurve', function (ctx) {
    const base = M.box(6, 0.16, 2.2, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const bk = beaker(ctx, -2.4, 0.16, 0.8, 1.8);
    flame(ctx, -2.4, 0.35).scale.setScalar(0.9);
    const heater = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 24), M.mat(0xff5533)); heater.rotation.x = Math.PI / 2; heater.position.set(-2.4, 0.55, 0); ctx.add(heater);
    const thermo = M.cyl(0.06, 0.06, 2.4, C.white); thermo.position.set(-1.2, 1.6, 0); ctx.add(thermo);
    const merc = M.cyl(0.035, 0.035, 1, C.red); ctx.add(merc);
    const bubbles = [];
    for (let i = 0; i < 8; i++) { const b = M.sph(0.1, 0xe0f2fe, { mat: { transparent: true, opacity: 0.8 } }); bubbles.push(b); ctx.add(b); }
    const lab = ctx.label('晶体熔化：吸热升温 → 熔化吸热温度不变 → 液体升温', '#9fd8ff', 0.28); lab.position.set(0, 3.5, 0); ctx.add(lab);
    const lState = ctx.label('', '#ffd28a', 0.38); lState.position.set(0.8, 2.6, 0); ctx.add(lState);
    let lastState = '';
    return {
      frame: function (p, t) {
        const power = num(p, 'power', 500), mass = num(p, 'mass', 0.3);
        const tToBoil = 4200 * mass * 80 / Math.max(power, 1);
        const cyc = 8.0, tt = t % cyc;
        const u = clamp(tt / 6.5, 0, 1);
        let T, state;
        if (u < 0.35) { T = 20 + (u / 0.35) * 60; state = '固态（冰）升温'; }
        else if (u < 0.6) { T = 80; const k = (u - 0.35) / 0.25; state = k < 0.8 ? '熔化中（固液共存，温度保持 80°C）' : '液态（水）'; }
        else { T = 80 + ((u - 0.6) / 0.4) * 20; state = '液态升温'; }
        const level = 0.5 + 0.15 * Math.sin(t * 0.7);
        bk.liq.scale.y = 0.9;
        merc.scale.y = clamp((T - 0) / 110 * 2.2, 0.1, 2.2);
        merc.position.set(-1.2, 0.45 + merc.scale.y / 2, 0);
        for (let i = 0; i < bubbles.length; i++) {
          const b = ((t * 0.6 + i * 0.13) % 1);
          bubbles[i].position.set(-2.4 + Math.sin(i * 2.1) * 0.45, 0.35 + b * 1.2, Math.cos(i * 1.7) * 0.45);
          bubbles[i].visible = T >= 50;
        }
        if (state !== lastState) {
          lastState = state;
          const old = lState.material.map; lState.material.map = P.label(state, '#ffd28a', 0.3).material.map; lState.material.needsUpdate = true; if (old) old.dispose();
        }
        return { T: T, state: state, time: tToBoil };
      }
    };
  });

  // ===== 2 水的物态变化循环 =====
  reg('phaseCycle', function (ctx) {
    const base = M.box(6, 0.16, 2.2, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const dish = M.cyl(1.1, 1.2, 0.25, C.gray); dish.position.set(0, 0.3, 0); ctx.add(dish);
    const water = M.cyl(1.0, 1.0, 0.2, C.blue, { mat: { transparent: true, opacity: 0.65 } }); water.position.set(0, 0.45, 0); ctx.add(water);
    const ice = [];
    for (let i = 0; i < 5; i++) { const c = M.box(0.3, 0.3, 0.3, 0xc7ecff, { mat: { transparent: true, opacity: 0.85 } }); c.position.set((i - 2) * 0.32, 0.7 + Math.abs(i - 2) * 0.12, (i % 2) * 0.3 - 0.15); ctx.add(c); ice.push(c); }
    const vapor = [];
    for (let i = 0; i < 12; i++) { const v = M.sph(0.14, 0xe0f2fe, { mat: { transparent: true, opacity: 0.5 } }); ctx.add(v); vapor.push(v); }
    const drop = M.sph(0.16, C.cyan, { mat: { transparent: true, opacity: 0.8 } }); ctx.add(drop);
    const sun = M.sph(0.4, C.yellow, { mat: { emissive: C.yellow, emissiveIntensity: 1.5 } }); sun.position.set(-2.6, 3.4, -0.5); ctx.add(sun);
    const lab = ctx.label('固态 → 液态 → 气态：熔化、汽化、液化、凝固', '#9fd8ff', 0.32); lab.position.set(0, 4.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const temp = num(p, 'temp', 60), humidity = num(p, 'humidity', 60);
        const rate = (0.5 + temp * 0.06) * (100 - humidity) / 100 * 2;
        let phase, process;
        if (temp < 0) { phase = '固态（冰/霜）'; process = '凝固 / 升华'; }
        else if (temp < 100) { phase = '液态（水）'; process = '汽化（蒸发）'; }
        else { phase = '气态（水蒸气）'; process = '沸腾（剧烈汽化）'; }
        water.visible = temp >= 0;
        for (let i = 0; i < ice.length; i++) ice[i].visible = temp < 5;
        const vCount = temp < 0 ? 0 : Math.round(clamp(temp / 100, 0.1, 1) * vapor.length);
        for (let i = 0; i < vapor.length; i++) {
          const on = i < vCount;
          vapor[i].visible = on;
          if (on) {
            const u = ((t * 0.35 + i * 0.09) % 1);
            vapor[i].position.set(Math.sin(i * 2.3) * 0.7 * u, 0.6 + u * 2.6, Math.cos(i * 1.9) * 0.5 * u);
            vapor[i].scale.setScalar(0.6 + u * 0.8);
          }
        }
        const du = (t * 0.4) % 1;
        drop.visible = temp >= 100 || humidity > 80;
        drop.position.set(0.6, 3.4 - du * 2.7, 0.2);
        sun.material.emissiveIntensity = 0.5 + temp / 100 * 1.5;
        return { phase: phase, process: process, rate: rate };
      }
    };
  });

  // ===== 3 热传递的三种方式 =====
  reg('heatTransfer', function (ctx) {
    const base = M.box(8, 0.16, 2.2, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const rod = M.cyl(0.16, 0.16, 5.0, 0xb45309, { mat: { metalness: 0.6, roughness: 0.4 } }); rod.rotation.z = Math.PI / 2; rod.position.set(-0.8, 2.9, 0); ctx.add(rod);
    const flameG = flame(ctx, -3.2, 2.2); flameG.scale.setScalar(1.2);
    const beads = [];
    for (let i = 0; i < 9; i++) {
      const b = M.sph(0.12, 0xfff7cc, { mat: { emissive: 0xffaa00, emissiveIntensity: 0.1 } });
      b.position.set(-2.8 + i * 0.5, 3.15, 0.1); ctx.add(b); beads.push(b);
    }
    const pot = beaker(ctx, 2.6, 0.16, 0.85, 1.8);
    const arrUps = [];
    for (let i = 0; i < 8; i++) { const a = M.sph(0.09, 0xff9a3c, { mat: { emissive: 0xff6a00, emissiveIntensity: 1 } }); arrUps.push(a); ctx.add(a); }
    const radLines = [];
    for (let i = 0; i < 5; i++) {
      const pts = []; for (let k = 0; k <= 20; k++) { const u = k / 20; pts.push([-2.6 + u * 1.8, 3.7 + Math.sin(u * Math.PI * 4 + i) * 0.18 + i * 0.05, 0]); }
      const l = P.lineSeg(pts, 0xff6b6b, 0.5); l.material.transparent = true; l.material.opacity = 0.5; ctx.add(l); radLines.push(l);
    }
    const lab = ctx.label('热传导 · 热对流 · 热辐射', '#9fd8ff', 0.46); lab.position.set(0, 4.6, 0); ctx.add(lab);
    const l1 = ctx.label('热传导', '#fcd34d', 0.28); l1.position.set(-1.4, 3.7, 0); ctx.add(l1);
    const l2 = ctx.label('热对流', '#fdba74', 0.28); l2.position.set(2.6, 2.3, 0.5); ctx.add(l2);
    const l3 = ctx.label('热辐射', '#fca5a5', 0.28); l3.position.set(-2.4, 4.15, 0); ctx.add(l3);
    return {
      frame: function (p, t) {
        const temp = num(p, 'temp', 120), time = num(p, 'time', 30);
        const conduction = clamp(Math.sqrt(time * 1.4) * temp / 100, 0.5, 18);
        const convection = clamp((temp - 20) / 280 * 14, 0.2, 12);
        const radiation = clamp((temp - 20) / 280 * 100, 0, 100);
        beads.forEach(function (b, i) {
          const active = (i * 0.5) <= conduction;
          b.material.emissiveIntensity = active ? 1.2 + temp / 300 : 0.05;
          b.material.color.setHex(active ? 0xffb703 : 0xfff7cc);
        });
        const level = clamp(conduction / 5, 0.1, 1);
        radLines.forEach(function (l, i) { l.material.opacity = 0.2 + radiation / 100 * 0.7 * (0.6 + 0.4 * Math.sin(t * 4 + i)); });
        for (let i = 0; i < arrUps.length; i++) {
          const u = ((t * clamp(convection / 5, 0.2, 1.4) + i * 0.13) % 1);
          const ang = i / arrUps.length * Math.PI * 2 + u * 3.0;
          arrUps[i].position.set(2.6 + Math.cos(ang) * 0.5, 0.6 + u * 1.3, Math.sin(ang) * 0.5);
          arrUps[i].visible = temp > 30;
        }
        return { conduction: conduction, convection: convection, radiation: radiation };
      }
    };
  });

  // ===== 4 气体状态变化 =====
  reg('gasProcess', function (ctx) {
    const base = M.box(7, 0.16, 2.2, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.8, 28, 1, true), M.glass()); cyl.rotation.z = Math.PI / 2; cyl.position.set(-0.6, 1.8, 0); ctx.add(cyl);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 2.7, 28, 1, true), M.mat(0x93c5fd, { transparent: true, opacity: 0.12, depthWrite: false })); wall.rotation.z = Math.PI / 2; wall.position.set(-0.6, 1.8, 0); ctx.add(wall);
    const piston = M.cyl(0.36, 0.36, 0.22, C.gray); piston.rotation.z = Math.PI / 2; piston.position.set(0.6, 1.8, 0); ctx.add(piston);
    const rodP = M.cyl(0.1, 0.1, 1.4, C.orange); rodP.rotation.z = Math.PI / 2; rodP.position.set(1.5, 1.8, 0); ctx.add(rodP);
    const handle = M.box(0.18, 1.1, 0.3, C.blue); handle.position.set(2.2, 1.8, 0); ctx.add(handle);
    const particles = gasParticles(ctx, 28, 0x93c5fd);
    const gauge = M.box(1.3, 1.0, 0.4, C.dark); gauge.position.set(2.8, 3.4, 0); ctx.add(gauge);
    const needle = M.box(0.05, 0.4, 0.04, C.red); needle.position.set(2.8, 3.4, 0.23); ctx.add(needle);
    const flameG = flame(ctx, -2.0, 0.6); flameG.scale.setScalar(0.8);
    const lab = ctx.label('理想气体状态方程 PV/T = 恒量', '#9fd8ff', 0.44); lab.position.set(0, 4.2, 0); ctx.add(lab);
    const lProc = ctx.label('', '#ffd28a', 0.34); lProc.position.set(0.2, 3.6, 0); ctx.add(lProc);
    let lastProc = '';
    const seed = P.rng(11);
    return {
      frame: function (p, t) {
        const proc = Math.round(num(p, 'process', 0)), T1 = num(p, 'T1', 300), T2in = num(p, 'T2', 450), V1 = num(p, 'V1', 6);
        const P1 = 100;
        let P2, V2, T2;
        if (proc === 0) { // 等温压缩/膨胀：T2 输入作为体积变化参考温度? 使用 T2in 决定 V2
          T2 = T1; V2 = V1 * T1 / T2in; P2 = P1 * T2in / T1;
        } else if (proc === 1) { // 等压
          T2 = T2in; P2 = P1; V2 = V1 * T2 / T1;
        } else { // 等容
          T2 = T2in; V2 = V1; P2 = P1 * T2 / T1;
        }
        V2 = clamp(V2, 1.5, 12);
        const ratio = clamp(V2 / V1, 0.25, 3.0);
        const px = 0.6 + (ratio - 0.5) * 0.8;
        piston.position.x = px; rodP.position.x = px + 0.9; handle.position.x = px + 1.6;
        needle.rotation.z = -clamp((P2 - 50) / 200, 0, 1) * 1.2;
        for (let i = 0; i < particles.length; i++) {
          const bx = -2.1 + ((Math.sin(i * 12.9 + t * (1.5 + T2 / 200)) * 0.5 + 0.5)) * (px - 1.25);
          const bz = (seed() - 0.5) * 1.3 + Math.sin(t * 1.3 + i) * 0.15;
          particles[i].position.set(bx, 1.8 + (seed() - 0.5) * 1.3, bz);
          particles[i].material.opacity = 0.4 + T2 / 700 * 0.5;
        }
        const name = proc === 0 ? '等温变化（T 不变，PV 乘积不变）' : (proc === 1 ? '等压变化（V/T 不变）' : '等容变化（P/T 不变）');
        if (name !== lastProc) { lastProc = name; const old = lProc.material.map; lProc.material.map = P.label(name, '#ffd28a', 0.26).material.map; lProc.material.needsUpdate = true; if (old) old.dispose(); }
        return { P2: P2, V2: V2, T2: T2 };
      }
    };
  });

  // ===== 5 晶体与非晶体 =====
  reg('crystal', function (ctx) {
    const base = M.box(6.5, 0.16, 2.2, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const holder = M.cyl(1.2, 1.1, 0.22, C.gray); holder.position.set(-0.8, 0.3, 0); ctx.add(holder);
    const crystal = new THREE.Group(); crystal.position.set(-0.8, 0.42, 0);
    const cube = M.box(1.2, 1.2, 1.2, 0x7dd3fc, { mat: { transparent: true, opacity: 0.75, roughness: 0.1 } }); cube.position.y = 0.6; crystal.add(cube);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.22, 1.22, 1.22)), new THREE.LineBasicMaterial({ color: 0xe0f2fe })); edges.position.y = 0.6; crystal.add(edges);
    ctx.add(crystal);
    const blob = M.sph(0.75, 0xfda4af, { mat: { transparent: true, opacity: 0.7, roughness: 0.4 } }); blob.position.set(-0.8, 1.05, 0); blob.scale.set(1, 0.75, 1); ctx.add(blob);
    flame(ctx, -0.8, 0.35).scale.setScalar(1.1);
    const thermo = M.cyl(0.06, 0.06, 2.4, C.white); thermo.position.set(1.1, 1.6, 0); ctx.add(thermo);
    const merc = M.cyl(0.04, 0.04, 1, C.red); ctx.add(merc);
    const lab = ctx.label('晶体有固定熔点且各向异性；非晶体没有固定熔点', '#9fd8ff', 0.3); lab.position.set(0, 3.8, 0); ctx.add(lab);
    const lState = ctx.label('', '#ffd28a', 0.3); lState.position.set(1.9, 2.8, 0); ctx.add(lState);
    let last = '';
    return {
      frame: function (p, t) {
        const temp = num(p, 'temp', 120), type = Math.round(num(p, 'type', 0));
        const isCrystal = type === 0;
        cube.parent.visible = true; crystal.visible = isCrystal; blob.visible = !isCrystal;
        let phase, symmetry, rate;
        if (isCrystal) {
          symmetry = '各向异性（规则几何外形）';
          rate = 2.4;
          if (temp < 75) phase = '固态（晶体）';
          else if (temp <= 85) phase = '熔化中（固液共存，温度保持熔点）';
          else phase = '液态（已完全熔化）';
        } else {
          symmetry = '各向同性（无规则外形，无固定熔点）';
          rate = 1.0;
          phase = temp < 60 ? '固态（逐渐软化）' : (temp < 110 ? '软化/熔化中（温度持续升高）' : '液态（流动性好）');
        }
        merc.scale.y = clamp(temp / 400 * 2.1, 0.08, 2.1);
        merc.position.set(1.1, 0.5 + merc.scale.y / 2, 0);
        if (phase !== last) { last = phase; const old = lState.material.map; lState.material.map = P.label(phase, '#ffd28a', 0.24).material.map; lState.material.needsUpdate = true; if (old) old.dispose(); }
        const melt = clamp((temp - 20) / 300, 0, 1);
        crystal.scale.y = isCrystal ? (1 - melt * 0.45) : 1;
        blob.scale.set(1 + melt * 0.25, 0.75 - melt * 0.3, 1 + melt * 0.25);
        return { phase: phase, symmetry: symmetry, rate: rate };
      }
    };
  });

  // ===== 6 温度计读数 =====
  reg('thermometer', function (ctx) {
    const base = M.box(3.5, 0.16, 1.6, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const glass = M.cyl(0.16, 0.16, 3.6, 0xe0f2fe, { mat: { transparent: true, opacity: 0.4 } }); glass.position.set(0, 2.1, 0); ctx.add(glass);
    const bulb = M.sph(0.26, C.red); bulb.position.set(0, 0.35, 0); ctx.add(bulb);
    const merc = M.cyl(0.06, 0.06, 1, C.red); ctx.add(merc);
    for (let i = 0; i <= 13; i++) {
      const tk = M.box(i % 2 === 0 ? 0.28 : 0.16, 0.03, 0.22, C.white); tk.position.set(i % 2 === 0 ? 0.25 : 0.18, 0.55 + i * 0.25, 0.22); ctx.add(tk);
    }
    const kindLab = ctx.label('', '#ffd28a', 0.42); kindLab.position.set(0, 4.6, 0); ctx.add(kindLab);
    const lab = ctx.label('读数时视线要与液柱上表面相平', '#9fd8ff', 0.34); lab.position.set(0, 5.2, 0); ctx.add(lab);
    let lastKind = '';
    const KINDS = ['实验室温度计（-20~110°C）', '体温计（35~42°C，有缩口）', '寒暑表（-30~50°C）'];
    return {
      frame: function (p, t) {
        const temp = num(p, 'temp', 36.5), kind = clamp(Math.round(num(p, 'kind', 0)), 0, 2);
        const lo = [-20, 35, -30][kind], hi = [110, 42, 50][kind];
        const reading = clamp(temp, lo, hi);
        const K = reading + 273.15;
        let state;
        if (temp < lo || temp > hi) state = '超出量程（无法测量）';
        else if (kind === 1) state = '体温计读数正常（可离开人体读数）';
        else state = '量程内，可正常读数';
        merc.scale.y = clamp((reading - lo) / (hi - lo), 0.02, 1) * 3.2 + 0.2;
        merc.position.set(0, 0.5 + merc.scale.y / 2, 0);
        bulb.material.emissive = new THREE.Color(0xff2200); bulb.material.emissiveIntensity = clamp(reading / 100, 0.05, 1.2);
        if (KINDS[kind] !== lastKind) { lastKind = KINDS[kind]; const old = kindLab.material.map; kindLab.material.map = P.label(KINDS[kind], '#ffd28a', 0.3).material.map; kindLab.material.needsUpdate = true; if (old) old.dispose(); }
        return { reading: reading, K: K, state: state };
      }
    };
  });

  // ===== 7 固体的热胀冷缩 =====
  reg('expansion', function (ctx) {
    const base = M.box(7, 0.16, 2.0, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const p1 = M.box(0.5, 1.8, 1.2, C.gray); p1.position.set(-3.0, 1.0, 0); ctx.add(p1);
    const p2 = M.box(0.5, 1.8, 1.2, C.gray); p2.position.set(3.0, 1.0, 0); ctx.add(p2);
    const rod = M.cyl(0.28, 0.28, 1, 0xb45309, { mat: { metalness: 0.5, roughness: 0.35 } }); rod.rotation.z = Math.PI / 2; rod.position.set(-1.4, 1.7, 0); ctx.add(rod);
    const pointer = M.box(0.06, 1.1, 0.3, C.red); ctx.add(pointer);
    const arc = M.torus(1.4, 0.04, C.white, { mat: { transparent: true, opacity: 0.4 } }); arc.rotation.z = -Math.PI / 2; arc.position.set(2.4, 1.7, 0); ctx.add(arc);
    flame(ctx, -2.6, 0.4).scale.setScalar(0.9);
    const lab = ctx.label('ΔL = α·L·ΔT（固体的热膨胀）', '#9fd8ff', 0.44); lab.position.set(0, 3.7, 0); ctx.add(lab);
    const lState = ctx.label('', '#ffd28a', 0.34); lState.position.set(0, 4.25, 0); ctx.add(lState);
    let last = '';
    return {
      frame: function (p, t) {
        const temp = num(p, 'temp', 200), alpha = num(p, 'alpha', 17), length = num(p, 'length', 1.0);
        const dL = length * alpha * 1e-6 * (temp - 20) * 1000;
        const pass = dL <= 1.2;
        const state = pass ? '能通过（伸长量小于预留间隙）' : '不能通过（膨胀被卡住，产生巨大应力）';
        const Ls = clamp(length * 3.2, 1.6, 5.0);
        const grow = clamp(dL * 0.08, 0, 0.5);
        rod.scale.y = Ls + grow;
        rod.position.x = -2.75 + (Ls + grow) / 2;
        pointer.position.set(2.62 + grow, 1.7, 0);
        pointer.rotation.z = -0.5 + grow * 1.6;
        if (state !== last) { last = state; const old = lState.material.map; lState.material.map = P.label(state, '#ffd28a', 0.28).material.map; lState.material.needsUpdate = true; if (old) old.dispose(); }
        return { dL: dL, state: state };
      }
    };
  });

  // ===== 8 做功改变内能 =====
  reg('workPiston', function (ctx) {
    const base = M.box(7, 0.16, 2.2, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.4, 28, 1, true), M.glass()); cyl.rotation.z = Math.PI / 2; cyl.position.set(-0.8, 1.8, 0); ctx.add(cyl);
    const piston = M.cyl(0.35, 0.35, 0.24, C.gray); piston.rotation.z = Math.PI / 2; piston.position.set(-0.1, 1.8, 0); ctx.add(piston);
    const rodP = M.cyl(0.1, 0.1, 1.4, C.orange); rodP.rotation.z = Math.PI / 2; rodP.position.set(0.85, 1.8, 0); ctx.add(rodP);
    const handle = M.box(0.2, 1.2, 0.3, C.blue); handle.position.set(1.6, 1.8, 0); ctx.add(handle);
    const forceA = P.arrow(C.red); ctx.add(forceA);
    const wool = M.sph(0.22, 0xfff3c4); wool.position.set(-1.75, 1.45, 0); ctx.add(wool);
    const fire = M.sph(0.3, 0xff8a00, { mat: { emissive: 0xff6a00, emissiveIntensity: 0.1, transparent: true, opacity: 0.8 } }); fire.position.set(-1.75, 1.45, 0.1); ctx.add(fire);
    const particles = gasParticles(ctx, 22, 0x93c5fd);
    const lab = ctx.label('外界对气体做功，气体内能增加、温度升高', '#9fd8ff', 0.36); lab.position.set(0, 4.0, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const F = num(p, 'force', 120), dist = num(p, 'distance', 0.25), mass = num(p, 'mass', 0.5);
        const W = F * dist;
        const dT = W / (mass * 1000);
        const ignite = dT >= 30;
        const u = (t % 2.4) / 2.4;
        const push = u < 0.5 ? u * 2 : (1 - u) * 2;
        const px = -0.1 - push * clamp(dist * 2.2, 0.2, 1.1);
        piston.position.x = px; rodP.position.x = px + 0.9; handle.position.x = px + 1.6;
        particles.forEach(function (d, i) {
          const span = px - (-1.8);
          d.position.set(-1.8 + ((Math.sin(i * 3.1 + t * (2 + dT / 20)) * 0.5 + 0.5)) * span, 1.8 + Math.sin(i * 7.7) * 0.55, Math.cos(i * 5.1) * 0.4);
        });
        fire.material.opacity = ignite ? 0.85 : 0.08;
        fire.material.emissiveIntensity = ignite ? 2.2 : 0.1;
        wool.material.emissive = new THREE.Color(ignite ? 0xff6600 : 0x000000);
        P.placeArrow(forceA, handle.position.x + 0.15, 1.8, 0, -1, 0, 0, 0.4 + clamp(F / 300, 0.1, 0.9));
        return { W: W, dT: dT, ignite: ignite ? '能引燃（达到燃点）' : '不能引燃' };
      }
    };
  });

  // ===== 9 四冲程内燃机 =====
  reg('engine', function (ctx) {
    const base = M.box(4.6, 0.2, 2.4, C.dark); base.position.y = 0.1; ctx.add(base);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 2.2, 24, 1, true), M.mat(0x94a3b8, { transparent: true, opacity: 0.35 })); cyl.position.set(-0.7, 2.1, 0); ctx.add(cyl);
    const piston = M.cyl(0.72, 0.72, 0.5, C.gray); piston.position.set(-0.7, 1.7, 0); ctx.add(piston);
    const rodC = M.cyl(0.1, 0.1, 1.4, C.orange); rodC.position.set(-0.7, 1.0, 0); ctx.add(rodC);
    const crank = new THREE.Group(); crank.position.set(-0.7, 0.6, 0); ctx.add(crank);
    crank.add(M.cyl(0.35, 0.35, 0.3, C.blue).rotateX(Math.PI / 2));
    crank.add(M.box(0.16, 0.9, 0.24, C.yellow).translateY(0.45));
    const valves = [];
    for (let i = 0; i < 2; i++) { const v = M.cyl(0.1, 0.14, 0.7, C.red); v.position.set(-1.15 + i * 0.9, 3.05, 0); ctx.add(v); valves.push(v); }
    const spark = M.sph(0.16, C.yellow, { mat: { emissive: C.yellow, emissiveIntensity: 1 } }); spark.position.set(-0.7, 2.95, 0); ctx.add(spark);
    const flameFx = M.sph(0.5, 0xff7a00, { mat: { transparent: true, opacity: 0.6, emissive: 0xff5500, emissiveIntensity: 1.5 } }); flameFx.position.set(-0.7, 2.2, 0); ctx.add(flameFx);
    const flywheel = M.torus(0.8, 0.14, C.gray); flywheel.rotation.y = Math.PI / 2; flywheel.position.set(-2.3, 1.4, 0); ctx.add(flywheel);
    const lab = ctx.label('四冲程：吸气 → 压缩 → 做功 → 排气', '#9fd8ff', 0.4); lab.position.set(0, 4.2, 0); ctx.add(lab);
    const lStroke = ctx.label('', '#ffd28a', 0.36); lStroke.position.set(0.6, 2.9, 0); ctx.add(lStroke);
    let last = '';
    const STROKES = ['吸气冲程', '压缩冲程', '做功冲程（内能→机械能）', '排气冲程'];
    return {
      frame: function (p, t) {
        const rpm = num(p, 'rpm', 600), disp = num(p, 'disp', 200), ratio = num(p, 'ratio', 9);
        const power = disp * ratio * 0.02 * 2 * Math.PI * rpm / 60 / 1000;
        const eta = clamp((1 - Math.pow(1 / ratio, 0.4)) * 100 * 0.55, 10, 45);
        const cyc = 4.0, u = (t % cyc) / cyc;
        const phase = Math.floor(u * 4) % 4;
        const local = (u * 4) % 1;
        const pistonY = 1.55 + Math.abs(Math.sin(local * Math.PI * 2)) * 0.5;
        piston.position.y = pistonY;
        crank.rotation.z = u * Math.PI * 4;
        const rodLen = 1.0 + (pistonY - 1.55) * 0.3;
        rodC.position.y = (pistonY + 0.6) / 2; rodC.scale.y = Math.max(0.4, (pistonY - 0.6) / 1.2);
        flywheel.rotation.x = u * Math.PI * 4;
        valves[0].position.y = 3.05 - (phase === 0 ? Math.sin(local * Math.PI) * 0.25 : 0);
        valves[1].position.y = 3.05 - (phase === 3 ? Math.sin(local * Math.PI) * 0.25 : 0);
        const firing = phase === 2 && local < 0.45;
        flameFx.visible = firing;
        if (firing) { flameFx.scale.setScalar(0.6 + local * 1.4); flameFx.material.opacity = 0.75 * (1 - local); }
        spark.material.emissiveIntensity = phase === 2 && local < 0.1 ? 3 : 0.2;
        if (STROKES[phase] !== last) { last = STROKES[phase]; const old = lStroke.material.map; lStroke.material.map = P.label(STROKES[phase], '#ffd28a', 0.28).material.map; lStroke.material.needsUpdate = true; if (old) old.dispose(); }
        return { power: power, eta: eta, cycle: STROKES[phase] };
      }
    };
  });
  
  // ===== 10 影响蒸发快慢的因素 =====
  reg('evaporation', function (ctx) {
    const base = M.box(7, 0.16, 2.4, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const dish = M.cyl(1.4, 1.5, 0.24, C.gray); dish.position.set(-1.3, 0.3, 0); ctx.add(dish);
    const water = M.cyl(1.35, 1.35, 0.28, C.blue, { mat: { transparent: true, opacity: 0.65 } }); water.position.set(-1.3, 0.5, 0); ctx.add(water);
    const windArrows = [];
    for (let i = 0; i < 5; i++) { const a = P.arrow(C.cyan, 0.025); a.position.set(-3.4, 1.3 + i * 0.35, (i - 2) * 0.45); a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)); a.scale.set(0.7, 1.6, 0.7); windArrows.push(a); ctx.add(a); }
    const vapor = [];
    for (let i = 0; i < 14; i++) { const v = M.sph(0.12, 0xe0f2fe, { mat: { transparent: true, opacity: 0.55 } }); ctx.add(v); vapor.push(v); }
    const thermo = M.cyl(0.07, 0.07, 2.6, C.white); thermo.position.set(1.2, 1.7, 0); ctx.add(thermo);
    const merc = M.cyl(0.045, 0.045, 1, C.red); ctx.add(merc);
    const fan = new THREE.Group(); fan.position.set(2.9, 1.9, 0); ctx.add(fan);
    fan.add(M.cyl(0.45, 0.55, 0.36, C.dark));
    const blades = new THREE.Group(); fan.add(blades); blades.position.x = -0.28;
    for (let i = 0; i < 4; i++) { const b = M.box(0.06, 0.62, 0.2, C.gray); b.position.z = 0.3; b.rotation.x = i * Math.PI / 2; b.position.y = Math.sin(i * Math.PI / 2) * 0.3; b.position.z = Math.cos(i * Math.PI / 2) * 0.3; blades.add(b); }
    const lab = ctx.label('蒸发快慢与温度、表面积、空气流动有关，蒸发吸热', '#9fd8ff', 0.3); lab.position.set(0, 4.3, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const temp = num(p, 'temp', 50), wind = num(p, 'wind', 2), area = num(p, 'area', 80);
        const rate = (area / 80) * (0.4 + temp * 0.03) * (1 + wind * 0.3);
        const cooling = (0.4 + wind * 0.25) * (temp / 50);
        const time = 100 / Math.max(rate, 0.05);
        blades.rotation.x += clamp(wind * 0.15 + 0.05, 0.05, 1.6);
        const wOn = wind > 0.2;
        windArrows.forEach(function (a, i) { a.visible = wOn; a.position.x = -3.5 + ((t * (0.6 + wind * 0.3) + i * 0.5) % 1) * 2.0; });
        const rs = clamp(Math.sqrt(area / 80), 0.4, 1.4);
        dish.scale.set(rs, 1, rs); water.scale.set(rs, 1, rs);
        const lev = 1 - ((t * 0.08 * (rate / 3)) % 1);
        water.scale.y = 0.5 + lev * 0.8;
        merc.scale.y = clamp((temp - 10) / 80 * 2.2, 0.1, 2.2);
        merc.position.set(1.2, 0.45 + merc.scale.y / 2, 0);
        for (let i = 0; i < vapor.length; i++) {
          const u = ((t * clamp(rate / 6, 0.25, 1.2) + i * 0.07) % 1);
          vapor[i].position.set(-1.3 + Math.sin(i * 2.1) * 1.2 * rs + u * wind * 0.5, 0.7 + u * 2.3, Math.cos(i * 1.7) * 0.8);
          vapor[i].visible = i < Math.round(clamp(rate / 4 * 14, 3, 14));
          vapor[i].material.opacity = 0.5 * (1 - u * 0.6);
        }
        return { rate: rate, cooling: cooling, time: time };
      }
    };
  });

  // ===== 11 比热容与量热 =====
  reg('calorimetry', function (ctx) {
    const base = M.box(6, 0.16, 2.2, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const bk = beaker(ctx, -1.2, 0.16, 1.0, 2.2);
    const heaterCoil = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 24), M.mat(0xff5533, { emissive: 0xff3300, emissiveIntensity: 0.6 })); heaterCoil.rotation.x = Math.PI / 2; heaterCoil.position.set(-1.2, 0.7, 0); ctx.add(heaterCoil);
    const heaterRod = M.cyl(0.08, 0.08, 1.8, C.gray); heaterRod.position.set(-1.2, 1.5, 0); ctx.add(heaterRod);
    const stirrer = M.cyl(0.05, 0.05, 2.6, C.white); stirrer.position.set(-0.6, 1.8, 0.3); ctx.add(stirrer);
    const thermo = M.cyl(0.07, 0.07, 2.6, C.white); thermo.position.set(-1.9, 1.8, 0); ctx.add(thermo);
    const merc = M.cyl(0.045, 0.045, 1, C.red); ctx.add(merc);
    const bubbles = [];
    for (let i = 0; i < 10; i++) { const b = M.sph(0.09, 0xe0f2fe, { mat: { transparent: true, opacity: 0.75 } }); ctx.add(b); bubbles.push(b); }
    const lab = ctx.label('Q = cmΔT，比热容越大升温越慢', '#9fd8ff', 0.44); lab.position.set(0, 4.0, 0); ctx.add(lab);
    const lType = ctx.label('', '#ffd28a', 0.36); lType.position.set(1.6, 2.4, 0); ctx.add(lType);
    let last = '';
    return {
      frame: function (p, t) {
        const mass = num(p, 'mass', 0.5), dT = num(p, 'dT', 30), power = num(p, 'power', 500), time = num(p, 'time', 60);
        const Q = power * time;
        const c = Q / Math.max(mass * dT, 1e-6);
        let state;
        if (c >= 3500) state = '水（比热容大，升温慢）';
        else if (c >= 1500) state = '酒精/甘油类液体';
        else state = '食用油/其他液体（比热容小）';
        const heat = clamp(Q / 120000, 0.1, 1.5);
        heaterCoil.material.emissiveIntensity = 0.4 + heat * 2.0;
        thermo.position.x = -1.9;
        merc.scale.y = clamp(c / 5000 * 2.0, 0.12, 2.1);
        merc.position.set(-1.9, 0.5 + merc.scale.y / 2, 0);
        stirrer.rotation.y = t * 2;
        for (let i = 0; i < bubbles.length; i++) {
          const u = ((t * 0.5 + i * 0.1) % 1);
          bubbles[i].position.set(-1.2 + Math.sin(i * 2.2) * 0.6, 0.45 + u * 1.5, Math.cos(i * 1.3) * 0.6);
          bubbles[i].visible = heat > 0.35;
        }
        bk.liq.material.color.setHex(c > 3500 ? 0x3b82f6 : 0xf59e0b);
        bk.liq.material.opacity = 0.5;
        if (state !== last) { last = state; const old = lType.material.map; lType.material.map = P.label(state, '#ffd28a', 0.24).material.map; lType.material.needsUpdate = true; if (old) old.dispose(); }
        return { Q: Q, c: c, state: state };
      }
    };
  });

  // ===== 12 玻意耳定律 =====
  reg('boyle', function (ctx) {
    const base = M.box(8, 0.16, 2.4, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 3.4, 28, 1, true), M.glass()); cyl.rotation.z = Math.PI / 2; cyl.position.set(-1.0, 1.8, 0); ctx.add(cyl);
    const endCap = M.cyl(0.98, 0.98, 0.14, C.gray); endCap.rotation.z = Math.PI / 2; endCap.position.set(-2.7, 1.8, 0); ctx.add(endCap);
    const piston = M.cyl(0.4, 0.4, 0.22, C.gray); piston.rotation.z = Math.PI / 2; ctx.add(piston);
    const rod = M.cyl(0.1, 0.1, 1.8, C.orange); rod.rotation.z = Math.PI / 2; ctx.add(rod);
    const handle = M.box(0.2, 1.2, 0.3, C.blue); ctx.add(handle);
    const gauge = M.cyl(0.55, 0.55, 0.16, C.dark); gauge.rotation.x = Math.PI / 2; gauge.position.set(2.9, 3.0, 0); ctx.add(gauge);
    const dial = M.cyl(0.45, 0.45, 0.06, C.white); dial.rotation.x = Math.PI / 2; dial.position.set(2.9, 3.0, 0.12); ctx.add(dial);
    const needle = M.box(0.05, 0.36, 0.03, C.red); needle.position.set(2.9, 3.0, 0.18); ctx.add(needle);
    const particles = gasParticles(ctx, 26, 0x93c5fd);
    const seed = P.rng(21);
    const lab = ctx.label('玻意耳定律：温度不变时 P₁V₁ = P₂V₂', '#9fd8ff', 0.4); lab.position.set(0, 4.3, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const P1 = num(p, 'P1', 1.0), V1 = num(p, 'V1', 6), V2in = num(p, 'V2', 3);
        const P2 = P1 * V1 / Math.max(V2in, 0.1);
        const PV = P1 * V1;
        const delta = V2in - V1;
        const maxLen = 3.2;
        const len = clamp(V2in / 10 * maxLen, 0.6, maxLen);
        const px = -2.55 + len;
        piston.position.x = px; rod.position.x = px + 1.1; handle.position.x = px + 2.05;
        needle.rotation.z = clamp(P2 / 4, 0, 1) * 1.1;
        for (let i = 0; i < particles.length; i++) {
          const bx = -2.45 + ((seed() * 0.6 + Math.sin(t * (1 + P2 * 0.5) + i) * 0.4 + 0.5) % 1) * Math.max(len - 0.25, 0.2);
          particles[i].position.set(bx, 1.8 + (seed() - 0.5) * 1.2, (seed() - 0.5) * 1.0);
          particles[i].visible = bx < px - 0.15;
        }
        return { P2: P2, PV: PV, delta: delta };
      }
    };
  });

  // ===== 13 液体表面张力 =====
  reg('surfaceTension', function (ctx) {
    const base = M.box(6, 0.16, 2.4, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const dish = M.cyl(1.7, 1.8, 0.22, C.gray); dish.position.set(-1.1, 0.28, 0); ctx.add(dish);
    const water = M.cyl(1.62, 1.62, 0.5, C.blue, { mat: { transparent: true, opacity: 0.5, depthWrite: false } }); water.position.set(-1.1, 0.5, 0); ctx.add(water);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 3.2, 24, 1, true), M.glass()); tube.position.set(-1.1, 2.1, 0); ctx.add(tube);
    const cap = M.cyl(0.24, 0.24, 1.4, 0x60a5fa, { mat: { transparent: true, opacity: 0.8 } }); cap.position.set(-1.1, 1.0, 0); ctx.add(cap);
    const meniscus = M.torus(0.25, 0.05, C.cyan, { mat: { transparent: true, opacity: 0.8 } }); meniscus.rotation.x = Math.PI / 2; meniscus.position.set(-1.1, 0.9, 0); ctx.add(meniscus);
    const drop = M.sph(0.25, C.cyan, { mat: { transparent: true, opacity: 0.7 } }); drop.position.set(1.8, 1.4, 0); drop.scale.set(1, 1.3, 1); ctx.add(drop);
    const ruler = M.box(0.1, 2.6, 0.5, C.white); ruler.position.set(0.2, 1.8, 0); ctx.add(ruler);
    const lab = ctx.label('表面张力：使液面收缩，毛细现象中液柱上升', '#9fd8ff', 0.34); lab.position.set(0, 4.2, 0); ctx.add(lab);
    const lState = ctx.label('', '#ffd28a', 0.34); lState.position.set(2.0, 3.0, 0); ctx.add(lState);
    let last = '';
    return {
      frame: function (p, t) {
        const radius = num(p, 'radius', 0.8), sigma = num(p, 'sigma', 72) * 1e-3;
        const pressure = 2 * sigma / (radius * 1e-3);
        const wetting = sigma >= 0.05;
        const hM = 2 * sigma * (wetting ? 1 : -1) / (1000 * G * radius * 1e-3);
        const hCm = hM * 100;
        const state = wetting ? '浸润（凹液面，液柱上升）' : '不浸润（凸液面，液柱下降）';
        const rs = clamp((radius - 0.2) / 2.8, 0, 1);
        tube.scale.set(1 + rs * 0.7, 1, 1 + rs * 0.7);
        cap.scale.set(1 + rs * 0.7, 1, 1 + rs * 0.7);
        const hVis = clamp(Math.abs(hCm) * 0.45, 0.15, 1.9);
        const dir = wetting ? 1 : -1;
        const topY = 0.75 + hVis * 0.9 * dir;
        cap.scale.y = Math.max(0.15, hVis * 0.9) / 1.4;
        cap.position.set(-1.1, 0.75 + dir * hVis * 0.45, 0);
        meniscus.position.set(-1.1, topY, 0);
        meniscus.scale.setScalar(1 + rs * 0.7);
        const wob = Math.sin(t * 3) * 0.04;
        drop.scale.set(1 + wob, 1.3 - wob * 0.5, 1 + wob);
        drop.position.y = 1.3 + Math.sin(t * 2) * 0.1;
        if (state !== last) { last = state; const old = lState.material.map; lState.material.map = P.label(state, '#ffd28a', 0.26).material.map; lState.material.needsUpdate = true; if (old) old.dispose(); }
        return { pressure: pressure, height: hCm, state: state };
      }
    };
  });

  // ================= 声与波 · 8 组 =================
  // ===== 14 简谐运动 =====
  reg('shm', function (ctx) {
    const base = M.box(8, 0.16, 1.8, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const wall = M.box(0.3, 2.0, 1.6, C.gray); wall.position.set(-3.6, 1.0, 0); ctx.add(wall);
    const spring = P.spring(C.yellow, 14); spring.rotation.z = Math.PI / 2; ctx.add(spring);
    const block = M.box(0.85, 0.85, 0.8, C.blue); ctx.add(block);
    const av = P.arrow(C.green); ctx.add(av);
    for (let i = -4; i <= 4; i++) { const mk = M.box(0.03, 0.1, 1.2, C.white); mk.position.set(i * 0.6, 0.18, 0); ctx.add(mk); }
    const lab = ctx.label('简谐运动：F = -kx，T = 2π√(m/k)', '#9fd8ff', 0.44); lab.position.set(0, 3.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const m = num(p, 'mass', 0.5), k = num(p, 'k', 30), amp = num(p, 'amp', 0.25);
        const omega = Math.sqrt(k / m);
        const T = 2 * Math.PI / omega;
        const f = 1 / T;
        const vmax = amp * omega;
        const A = clamp(amp * 5.0, 0.35, 2.2);
        const x = A * Math.cos(omega * t);
        const vNow = -A * omega * Math.sin(omega * t);
        const bx = -1.4 + x;
        block.position.set(bx, 0.78, 0);
        const sx = -3.45, len = bx - 0.42 - sx;
        spring.scale.set(1, Math.max(0.2, len), 1);
        spring.position.set(sx, 0.78, 0);
        P.placeArrow(av, bx, 1.5, 0, 0, 0, 1, 0.4);
        av.visible = false;
        return { T: T, f: f, vmax: vmax };
      }
    };
  });

  // ===== 15 声音的传播与介质 =====
  reg('soundMedium', function (ctx) {
    const base = M.box(6.5, 0.16, 2.6, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.7, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), M.glass()); dome.position.set(-0.8, 0.9, 0); ctx.add(dome);
    const bell = M.cyl(0.55, 0.7, 0.7, C.orange, { mat: { metalness: 0.6, roughness: 0.3 } }); bell.position.set(-0.8, 1.4, 0); ctx.add(bell);
    const striker = M.box(0.6, 0.12, 0.12, C.gray); striker.position.set(-1.6, 1.7, 0); ctx.add(striker);
    const pump = M.cyl(0.14, 0.14, 1.2, C.gray); pump.rotation.z = Math.PI / 2; pump.position.set(1.2, 1.1, 0); ctx.add(pump);
    const particles = gasParticles(ctx, 34, 0x93c5fd);
    const rings = [];
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 40), M.mat(0x60a5fa, { transparent: true, opacity: 0.5 })); r.rotation.x = Math.PI / 2; r.position.set(-0.8, 1.7, 0); ctx.add(r); rings.push(r); }
    const speaker = M.cyl(0.5, 0.7, 0.6, C.dark); speaker.rotation.z = Math.PI / 2; speaker.position.set(3.0, 1.8, 0); ctx.add(speaker);
    const lab = ctx.label('声音的传播需要介质，真空不能传声', '#9fd8ff', 0.4); lab.position.set(0, 3.8, 0); ctx.add(lab);
    const seed = P.rng(31);
    return {
      frame: function (p, t) {
        const air = clamp(num(p, 'air', 80), 0, 100), pitch = num(p, 'pitch', 600);
        const speed = 340 * air / 100;
        const state = air < 5 ? '真空：不能传声' : (air < 40 ? '空气稀薄：声音很弱' : '介质充足：声音正常传播');
        const volume = air < 5 ? 0 : clamp(72 * (air / 100) * (0.85 + pitch / 5000), 0, 110);
        bell.rotation.z = Math.sin(t * 18) * 0.12 * (air > 5 ? 1 : 0.3);
        striker.rotation.z = Math.sin(t * 18 + 0.5) * 0.1;
        const pn = Math.round(air / 100 * particles.length);
        for (let i = 0; i < particles.length; i++) {
          particles[i].visible = i < pn;
          if (i < pn) {
            particles[i].position.set(-2.3 + ((seed() + t * (0.05 + air / 400)) % 1) * 4.6, 0.4 + (seed()) * 1.3, (seed() - 0.5) * 1.6);
          }
        }
        rings.forEach(function (r, i) {
          const on = air >= 5;
          r.visible = on;
          if (on) {
            const u = ((t * clamp(speed / 200, 0.3, 1.8) + i * 0.25) % 1);
            const rad = 0.6 + u * 2.2;
            r.scale.set(rad, rad, 1);
            r.position.set(-0.4 + u * 0.8, 1.7, 0);
            r.material.opacity = 0.5 * (1 - u) * (air / 100);
          }
        });
        return { speed: speed, volume: volume, state: state };
      }
    };
  });
  
  // ===== 16 驻波与光的偏振 =====
  reg('standingWave', function (ctx) {
    const posts = [];
    for (let i = 0; i < 2; i++) { const p = M.cyl(0.08, 0.08, 3.2, C.gray); p.position.set(i === 0 ? -3.0 : 3.0, 1.6, 0); posts.push(p); ctx.add(p); }
    const beads = [];
    for (let i = 0; i <= 44; i++) { const b = M.sph(0.075, C.yellow, { mat: { emissive: C.yellow, emissiveIntensity: 0.7 } }); ctx.add(b); beads.push(b); }
    // 偏振片
    const pol1 = M.torus(0.75, 0.05, C.cyan); pol1.position.set(-1.0, 0.9, 1.4); ctx.add(pol1);
    const pol2 = M.torus(0.75, 0.05, C.orange); pol2.position.set(0.8, 0.9, 1.4); ctx.add(pol2);
    const disc1 = new THREE.Mesh(new THREE.CircleGeometry(0.72, 32), M.mat(0x60a5fa, { transparent: true, opacity: 0.25, side: THREE.DoubleSide })); disc1.position.copy(pol1.position); ctx.add(disc1);
    const disc2 = new THREE.Mesh(new THREE.CircleGeometry(0.72, 32), M.mat(0xf59e0b, { transparent: true, opacity: 0.25, side: THREE.DoubleSide })); disc2.position.copy(pol2.position); ctx.add(disc2);
    const slits1 = M.box(0.06, 1.4, 0.06, C.cyan); disc1.add(slits1);
    const slits2 = M.box(0.06, 1.4, 0.06, C.orange); disc2.add(slits2);
    const lightBeam = P.lineSeg([[-1.0, 0.9, 1.45], [0.8, 0.9, 1.45]], C.white, 0.8); ctx.add(lightBeam);
    const lab = ctx.label('驻波：波长 λ = 2L/n；偏振：透射光强 I = I₀cos²θ', '#9fd8ff', 0.3); lab.position.set(0, 3.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const n = clamp(Math.round(num(p, 'n', 2)), 1, 5), amp = num(p, 'amp', 5), pol = num(p, 'pol', 0);
        const lambda = 200 / n;
        const nodes = n + 1;
        const intensity = Math.pow(Math.cos(d2r(pol)), 2) * 100;
        const A = clamp(amp * 0.06, 0.1, 0.7);
        const w = 2.5 + n * 0.4;
        beads.forEach(function (b, i) {
          const u = i / (beads.length - 1);
          const x = -3.0 + u * 6.0;
          const env = Math.sin(n * Math.PI * u);
          const y = 2.4 + A * env * Math.cos(w * t);
          b.position.set(x, y, 0);
          b.material.emissiveIntensity = 0.4 + Math.abs(env) * 1.2;
          b.scale.setScalar(0.7 + Math.abs(env) * 0.5);
        });
        pol2.rotation.z = 0; disc2.rotation.z = d2r(pol); slits2.rotation.z = d2r(pol);
        disc2.material.opacity = 0.1 + intensity / 100 * 0.3;
        disc1.material.opacity = 0.2;
        lightBeam.material.color.setRGB(1, 1, 1);
        lightBeam.material.opacity = 0.15 + intensity / 100 * 0.85;
        lightBeam.material.transparent = true;
        return { lambda: lambda, nodes: nodes, intensity: intensity };
      }
    };
  });

  // ===== 17 声波（音调、响度、波形） =====
  reg('soundWave', function (ctx) {
    const base = M.box(8.4, 0.16, 2.2, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const forkG = new THREE.Group(); forkG.position.set(-3.4, 0.2, 0); ctx.add(forkG);
    forkG.add(M.cyl(0.1, 0.1, 1.2, C.gray).translateY(0.6));
    forkG.add(M.box(0.9, 0.14, 0.16, C.metal || 0x94a3b8).translateY(1.2));
    const prong1 = M.box(0.14, 1.6, 0.16, C.metal || 0x94a3b8); prong1.position.set(-0.45, 2.0, 0); forkG.add(prong1);
    const prong2 = M.box(0.14, 1.6, 0.16, C.metal || 0x94a3b8); prong2.position.set(0.45, 2.0, 0); forkG.add(prong2);
    const speaker = M.cyl(0.45, 0.7, 0.7, C.dark); speaker.rotation.z = Math.PI / 2; speaker.position.set(3.4, 1.8, 0); ctx.add(speaker);
    const rings = [];
    for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 40), M.mat(0x60a5fa, { transparent: true, opacity: 0.5 })); r.rotation.x = Math.PI / 2; r.position.set(-2.2, 1.8, 0); ctx.add(r); rings.push(r); }
    const row = [];
    for (let i = 0; i < 34; i++) { const d = M.sph(0.08, C.cyan, { mat: { emissive: C.cyan, emissiveIntensity: 0.5 } }); ctx.add(d); row.push(d); }
    const lab = ctx.label('声波：音调由频率决定，响度由振幅决定', '#9fd8ff', 0.36); lab.position.set(0, 4.0, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const freq = num(p, 'freq', 440), amp = num(p, 'amp', 6);
        const lambda = 340 / freq;
        const T = 1000 / freq;
        const volume = clamp(36 + amp * 4.5, 20, 95);
        const A = clamp(amp * 0.06, 0.08, 0.55);
        const wob = Math.sin(t * clamp(freq / 100, 2, 12));
        prong1.position.x = -0.45 - wob * 0.06 * amp / 6;
        prong2.position.x = 0.45 + wob * 0.06 * amp / 6;
        rings.forEach(function (r, i) {
          const u = ((t * 0.45 + i / rings.length) % 1);
          const rad = 0.4 + u * 2.8;
          r.scale.set(rad, rad, 1);
          r.position.x = -2.4 + u * 5.6;
          r.material.opacity = 0.5 * (1 - u) * (0.4 + amp / 12);
        });
        row.forEach(function (d, i) {
          const x = -2.0 + (i / (row.length - 1)) * 4.6;
          const disp = A * Math.sin((x * 2.2 - t * clamp(freq / 110, 2, 10)) * 3.0);
          d.position.set(x + disp, 1.8, 0.5);
        });
        return { lambda: lambda, T: T, volume: volume };
      }
    };
  });

  // ===== 18 水波的反射 =====
  reg('waterWave', function (ctx) {
    const base = M.box(8, 0.16, 3.4, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const water = M.box(7.8, 0.1, 3.2, 0x1d4ed8, { mat: { transparent: true, opacity: 0.35, depthWrite: false } }); water.position.y = 0.3; ctx.add(water);
    const waveGroup = new THREE.Group(); ctx.add(waveGroup);
    const ridges = [];
    for (let i = 0; i < 14; i++) {
      const ridge = M.box(0.1, 0.14, 3.0, 0x93c5fd, { mat: { transparent: true, opacity: 0.55, emissive: 0x3b82f6, emissiveIntensity: 0.3 } });
      ridge.position.set(-3.6 + i * 0.55, 0.38, 0); waveGroup.add(ridge); ridges.push(ridge);
    }
    const wall = M.box(0.25, 0.6, 3.0, C.gray); wall.position.set(3.9, 0.5, 0); ctx.add(wall);
    const wavemaker = M.box(0.35, 0.7, 3.0, C.orange); wavemaker.position.set(-3.9, 0.55, 0); ctx.add(wavemaker);
    const arrow = P.arrow(C.green); ctx.add(arrow);
    const lab = ctx.label('波速由介质决定：v = λf', '#9fd8ff', 0.42); lab.position.set(0, 2.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const freq = num(p, 'freq', 2.0), depth = num(p, 'depth', 0.8), angle = num(p, 'angle', 30);
        const speed = Math.sqrt(G * depth);
        const lambda = speed / freq;
        const state = angle > 0 ? '波遇到障碍物/边界发生反射（反射角 = ' + angle + '°）' : '垂直入射，波原路返回';
        wavemaker.position.y = 0.55 + Math.sin(t * freq * Math.PI * 2) * 0.12;
        ridges.forEach(function (r, i) {
          const ph = ((i / ridges.length - t * freq * 0.35) % 1 + 1) % 1;
          r.position.x = -3.7 + ph * 7.5;
          r.position.y = 0.38 + Math.sin((ph * 7.5 / Math.max(lambda, 0.2)) * Math.PI * 2) * 0.05;
          r.material.opacity = 0.2 + 0.5 * Math.sin(ph * Math.PI);
        });
        const a = d2r(angle);
        P.placeArrow(arrow, 1.2, 0.9, 0, Math.cos(a), 0.3, Math.sin(a), 0.9 + depth * 0.2);
        return { speed: speed, lambda: lambda, state: state };
      }
    };
  });

  // ===== 19 多普勒效应 =====
  reg('doppler', function (ctx) {
    const base = M.box(9, 0.16, 3.4, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const pool = M.box(8.8, 0.08, 3.2, 0x1d4ed8, { mat: { transparent: true, opacity: 0.25, depthWrite: false } }); pool.position.y = 0.25; ctx.add(pool);
    const source = M.box(0.55, 0.45, 0.55, C.orange); ctx.add(source);
    const pole = M.cyl(0.08, 0.08, 0.7, C.gray); ctx.add(pole);
    const ringPool = [];
    for (let i = 0; i < 10; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 40), M.mat(0x93c5fd, { transparent: true, opacity: 0.5 }));
      r.rotation.x = Math.PI / 2; ctx.add(r); ringPool.push(r);
    }
    const obs = M.sph(0.32, C.green); obs.position.set(4.0, 0.9, 0.9); ctx.add(obs);
    const obsLab = ctx.label('观察者', '#86efac', 0.28); obsLab.position.set(4.0, 1.6, 0.9); ctx.add(obsLab);
    const lab = ctx.label('多普勒效应：波源靠近时接收频率变高，远离时变低', '#9fd8ff', 0.3); lab.position.set(0, 2.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const vs = num(p, 'vs', 40), f0 = num(p, 'f0', 440);
        const vsound = 340;
        const f = f0 * vsound / Math.max(vsound - vs, 40);
        const shift = f - f0;
        const state = vs > 0.5 ? '波源靠近观察者（接收频率升高）' : '波源与观察者相对静止';
        const cyc = 4.0, tc = t % cyc;
        const xNow = -2.8 + (tc / cyc) * 4.6;
        source.position.set(xNow, 0.75, 0);
        pole.position.set(xNow, 0.5, 0);
        for (let i = 0; i < ringPool.length; i++) {
          const te = Math.floor(tc / 0.42) * 0.42 - i * 0.42;
          if (te < 0) { ringPool[i].visible = false; continue; }
          const r = (tc - te) * 0.95;
          if (r > 5.2) { ringPool[i].visible = false; continue; }
          const xe = -2.8 + (te / cyc) * 4.6;
          ringPool[i].visible = true;
          ringPool[i].position.set(xe, 0.65, 0);
          ringPool[i].scale.set(r, r, 1);
          ringPool[i].material.opacity = clamp(0.55 * (1 - r / 5.2), 0.05, 0.55);
        }
        return { f: f, shift: shift, state: state };
      }
    };
  });

  // ===== 20 波的干涉与叠加 =====
  reg('waveInterference', function (ctx) {
    const base = M.box(8.6, 0.16, 3.6, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const pool = M.box(8.4, 0.08, 3.4, 0x1d4ed8, { mat: { transparent: true, opacity: 0.25, depthWrite: false } }); pool.position.y = 0.25; ctx.add(pool);
    const srcA = M.sph(0.24, C.red); const srcB = M.sph(0.24, C.green); ctx.add(srcA, srcB);
    const ringPoolA = [], ringPoolB = [];
    for (let i = 0; i < 6; i++) {
      const make = function (col) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 8, 36), M.mat(col, { transparent: true, opacity: 0.45 })); r.rotation.x = Math.PI / 2; r.position.y = 0.62; ctx.add(r); return r; };
      ringPoolA.push(make(0xf87171)); ringPoolB.push(make(0x4ade80));
    }
    const screen = M.box(0.1, 2.6, 2.8, 0x0f172a); screen.position.set(3.9, 1.5, 0); ctx.add(screen);
    const stripes = [];
    for (let i = 0; i < 15; i++) { const st = M.box(0.05, 2.3, 0.12, C.yellow, { mat: { emissive: C.yellow, emissiveIntensity: 0.8 } }); stripes.push(st); ctx.add(st); }
    // 模式 1 的叠加波线
    const dotRowA = [], dotRowB = [];
    for (let i = 0; i < 30; i++) {
      const a = M.sph(0.08, C.yellow, { mat: { emissive: C.yellow, emissiveIntensity: 0.8 } }); a.position.set(-2.4 + i * 0.16, 1.9, 0.8); ctx.add(a); dotRowA.push(a);
      const b = M.sph(0.08, C.cyan, { mat: { emissive: C.cyan, emissiveIntensity: 0.8 } }); b.position.set(-2.4 + i * 0.16, 1.9, 0.8); ctx.add(b); dotRowB.push(b);
    }
    const lab = ctx.label('相干波叠加：振动加强区与减弱区交替出现', '#9fd8ff', 0.3); lab.position.set(0, 3.4, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const mode = Math.round(num(p, 'mode', 0)), wl = num(p, 'wavelength', 1.0), sep = num(p, 'sep', 2.0);
        const spacing = mode === 0 ? wl * 0.5 / sep : wl * 0.25;
        const pattern = mode === 0 ? '明暗（强弱）相间的稳定干涉图样' : '波峰遇波峰加强，波峰遇波谷减弱';
        const state = mode === 0 ? '相干波源：频率相同、相位差恒定' : '叠加原理：位移矢量相加';
        const sepS = clamp(sep * 0.45, 0.4, 1.8);
        srcA.position.set(-1.6, 0.75, -sepS); srcB.position.set(-1.6, 0.75, sepS);
        const waveA = mode === 0;
        ringPoolA.forEach(function (r, i) {
          r.visible = waveA; ringPoolB[i].visible = waveA;
          if (waveA) {
            const u = ((t * 0.5 + i / 6) % 1);
            const rad = 0.25 + u * 2.0;
            r.scale.set(rad, rad, 1); r.position.x = -1.6; r.position.z = -sepS;
            ringPoolB[i].scale.set(rad, rad, 1); ringPoolB[i].position.x = -1.6; ringPoolB[i].position.z = sepS;
          }
        });
        stripes.forEach(function (st, i) {
          st.visible = mode === 0;
          const k = i - 7;
          st.position.set(3.84, 1.5, k * clamp(spacing * 0.9, 0.14, 0.32));
          st.material.emissiveIntensity = 0.4 + 0.8 * Math.pow(Math.abs(Math.cos(k * Math.PI * 0.5)), 2);
        });
        dotRowA.forEach(function (a, i) {
          a.visible = !waveA; dotRowB[i].visible = !waveA;
          const x = -2.4 + i * 0.16;
          const ph = x * 2.2 - t * 4;
          a.position.set(x, 2.0 + 0.35 * Math.sin(ph), 0.7);
          dotRowB[i].position.set(x, 2.0 + 0.35 * Math.sin(ph + Math.PI * (1 - 0.3 * i / 30)), 0.7);
        });
        return { spacing: spacing, pattern: pattern, state: state };
      }
    };
  });

  // ===== 21 双缝干涉 =====
  reg('doubleSlit', function (ctx) {
    const base = M.box(8.6, 0.16, 2.6, 0x0b1220); base.position.y = 0.08; ctx.add(base);
    const laser = M.box(0.6, 0.5, 0.5, C.dark); laser.position.set(-3.7, 1.7, 0); ctx.add(laser);
    const barrier = M.box(0.14, 2.8, 2.4, 0x334155); barrier.position.set(-1.4, 1.7, 0); ctx.add(barrier);
    const slitA = M.box(0.18, 0.5, 0.35, C.black); slitA.position.set(-1.4, 1.7, 0.45); ctx.add(slitA);
    const slitB = M.box(0.18, 0.5, 0.35, C.black); slitB.position.set(-1.4, 1.7, -0.45); ctx.add(slitB);
    const beam = M.cyl(0.09, 0.09, 2.2, C.cyan, { mat: { transparent: true, opacity: 0.4, emissive: C.cyan, emissiveIntensity: 0.6 } }); beam.rotation.z = Math.PI / 2; beam.position.set(-2.55, 1.7, 0); ctx.add(beam);
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 1.0, 2.4, 20, 1, true), M.mat(0x60a5fa, { transparent: true, opacity: 0.12, depthWrite: false })); fan.rotation.z = -Math.PI / 2; fan.position.set(-0.2, 1.7, 0); ctx.add(fan);
    const screen = M.box(0.1, 2.9, 2.6, 0x05070e); screen.position.set(3.3, 1.7, 0); ctx.add(screen);
    const fringes = [];
    for (let i = 0; i < 23; i++) { const f = M.box(0.06, 1.6, 0.08, C.yellow, { mat: { emissive: C.yellow, emissiveIntensity: 1.2 } }); fringes.push(f); ctx.add(f); }
    const spot = M.cyl(0.16, 0.16, 0.05, C.cyan, { mat: { emissive: C.cyan, emissiveIntensity: 1.5 } }); spot.rotation.z = Math.PI / 2; spot.position.set(3.24, 1.7, 0.45); ctx.add(spot);
    const lab = ctx.label('双缝干涉：Δx = Lλ/d', '#9fd8ff', 0.44); lab.position.set(0, 3.6, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const wl = num(p, 'wavelength', 550), d = num(p, 'd', 0.3), L = num(p, 'L', 1.5);
        const fringe = wl * L / d * 1e-3; // mm
        const count = Math.max(1, 2 * Math.floor(30 / Math.max(fringe, 0.05)) + 1);
        const col = new THREE.Color().setHSL(clamp((650 - wl) / 350 * 0.68, 0, 0.68), 1, 0.55).getHex();
        const sepS = clamp(d * 3.2, 0.3, 2.2);
        slitA.position.z = sepS; slitB.position.z = -sepS;
        const zStep = clamp(fringe * 0.6, 0.08, 0.5);
        const vStep = clamp(0.32 / Math.max(fringe, 0.3), 0.1, 1.2);
        fringes.forEach(function (f, i) {
          const k = i - 11;
          const on = Math.abs(k) * zStep < 1.25;
          f.visible = on;
          if (on) {
            const inten = Math.pow(Math.cos(k * Math.PI * 0.5), 2);
            f.position.set(3.24, 1.7, k * zStep);
            f.material.color.setHex(col); f.material.emissive.setHex(col);
            f.material.emissiveIntensity = 0.35 + inten * 1.5;
            f.scale.x = 1;
          }
        });
        spot.material.color.setHex(col); spot.material.emissive.setHex(col);
        beam.material.color.setHex(col); beam.material.emissive.setHex(col);
        fan.material.color.setHex(col);
        laser.material.emissive = new THREE.Color(col); laser.material.emissiveIntensity = 0.6;
        return { fringe: fringe, count: count, lambda: wl };
      }
    };
  });
})();


