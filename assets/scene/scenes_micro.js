/* 微观世界 · 6 组 3D 场景 */
(function () {
  'use strict';
  const S = window.PHYSICS_SCENES;
  const P = window.PHYS;
  const C = P.COL;
  const M = P.M;
  function reg(k, fn) { S[k] = fn; }
  function num(p, k, d) { const v = Number(p[k]); return isFinite(v) ? v : d; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ===== 1 分子热运动与分子间作用力 =====
  reg('molecules', function (ctx) {
    const box = P.tank(6.4, 3.2, 2.6, 0x1e293b); box.position.y = 0.1; ctx.add(box);
    const mols = [];
    for (let i = 0; i < 34; i++) {
      const m = M.sph(0.19, 0x60a5fa, { mat: { emissive: 0x3b82f6, emissiveIntensity: 0.5, roughness: 0.3 } });
      ctx.add(m); mols.push(m);
    }
    const forceLines = [];
    for (let i = 0; i < 6; i++) { const l = P.lineSeg([[0, 0, 0], [0.5, 0, 0]], 0xf97316, 0.9); ctx.add(l); forceLines.push(l); }
    const lab = ctx.label('分子永不停息地做无规则热运动；分子间同时存在引力和斥力', '#9fd8ff', 0.28); lab.position.set(0, 4.1, 0); ctx.add(lab);
    const seed = P.rng(41);
    const base = mols.map(function () { return { x: seed(), y: seed(), z: seed(), vx: seed() - 0.5, vy: seed() - 0.5, vz: seed() - 0.5 }; });
    return {
      frame: function (p, t) {
        const temp = num(p, 'temp', 80), vol = clamp(num(p, 'volume', 50), 0, 100);
        const spacing = 0.28 + (100 - vol) * 0.004 + temp * 0.0006;
        const force = clamp((vol / 100) * (1 + temp / 150) * 6 + 0.5, 0.2, 12);
        let state;
        if (vol < 30) state = '分子间距很大，作用力极弱（气体 easily 压缩）';
        else if (vol < 70) state = '分子间距较大，引力与斥力同时存在';
        else state = '分子间距很小，斥力明显（很难压缩）';
        const W = 2.6 + (100 - vol) / 100 * 3.4, H = 2.4;
        const speed = 0.6 + temp / 80;
        const sc = clamp(spacing * 1.4, 0.5, 2.2);
        mols.forEach(function (m, i) {
          const b = base[i];
          const u = (b.x + t * 0.12 * speed * (b.vx + 0.6)) % 1;
          const v = (b.y + t * 0.12 * speed * (b.vy + 0.6)) % 1;
          const w = (b.z + t * 0.12 * speed * (b.vz + 0.6)) % 1;
          m.position.set(-W / 2 + 0.25 + u * (W - 0.5), 0.35 + v * H, -1.0 + w * 2.0);
          m.scale.setScalar(sc);
          const hue = temp > 120 ? 0xff7a45 : 0x60a5fa;
          m.material.color.setHex(hue);
          m.material.emissive.setHex(hue);
          m.material.emissiveIntensity = 0.3 + temp / 200;
        });
        forceLines.forEach(function (l, i) {
          const a = [mols[i * 2].position.x, mols[i * 2].position.y, mols[i * 2].position.z];
          const b = [mols[i * 2 + 1].position.x, mols[i * 2 + 1].position.y, mols[i * 2 + 1].position.z];
          l.visible = vol >= 40;
          l.geometry.dispose();
          l.geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a[0], a[1], a[2]), new THREE.Vector3(b[0], b[1], b[2])]);
        });
        return { spacing: spacing, force: force, state: state };
      }
    };
  });

  // ===== 2 α 粒子散射实验 =====
  reg('rutherford', function (ctx) {
    const base = M.box(8.6, 0.16, 3.2, 0x0b1220); base.position.y = 0.08; ctx.add(base);
    const src = M.box(0.6, 0.9, 0.6, C.orange); src.position.set(-3.8, 1.8, 0); ctx.add(src);
    const srcLab = ctx.label('α 源', '#fdba74', 0.28); srcLab.position.set(-3.8, 2.65, 0); ctx.add(srcLab);
    const foil = M.box(0.08, 3.0, 2.6, 0xfde68a, { mat: { transparent: true, opacity: 0.35, metalness: 0.4 } }); foil.position.set(0, 1.8, 0); ctx.add(foil);
    const nucleus = M.sph(0.26, C.red, { mat: { emissive: 0xff2200, emissiveIntensity: 1.4 } }); nucleus.position.set(0, 1.8, 0); ctx.add(nucleus);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.02, 6, 40), M.mat(0xffaa00, { transparent: true, opacity: 0.4 })); ring.position.set(0, 1.8, 0); ctx.add(ring);
    const alphas = [];
    for (let i = 0; i < 26; i++) {
      const a = M.sph(0.075, C.yellow, { mat: { emissive: 0xffdd55, emissiveIntensity: 1.2 } });
      a.userData = { off: (i - 12.5) * 0.14, ph: i * 0.21 };
      ctx.add(a); alphas.push(a);
    }
    const screen = M.box(0.1, 3.2, 2.8, 0x334155); screen.position.set(3.8, 1.8, 0); ctx.add(screen);
    const scrLab = ctx.label('荧光屏', '#cbd5e1', 0.26); scrLab.position.set(3.8, 3.55, 0); ctx.add(scrLab);
    const lab = ctx.label('卢瑟福 α 粒子散射：原子核很小，集中了全部正电荷和几乎全部质量', '#9fd8ff', 0.22); lab.position.set(0, 4.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const energy = num(p, 'energy', 5), nuclei = clamp(Math.round(num(p, 'nuclei', 8)), 1, 20);
        const closest = clamp(26 * (nuclei / 8) * (5 / Math.max(energy, 0.5)), 2, 120);
        const deflect = clamp(0.55 * nuclei * 5 / Math.max(energy, 0.5), 0.2, 45);
        const nucR = 0.14 + nuclei * 0.018;
        nucleus.scale.setScalar(nucR / 0.26 + 0.4);
        nucleus.material.emissiveIntensity = 0.8 + nuclei * 0.05;
        const u = (t % 3.2) / 3.2;
        alphas.forEach(function (a, i) {
          const off = a.userData.off;
          const x0 = -3.5 + u * 8.4;
          const nearC = Math.abs(off) < 0.35 && i % 4 === 0;
          const scattered = nearC && u > 0.45;
          let x = x0, y = 1.8 + off * 1.1, z = (i % 3 - 1) * 0.4;
          if (scattered) {
            const v = (u - 0.45) / 0.55;
            const ang = (off >= 0 ? 1 : -1) * (0.6 + (nuclei / 20) * 1.4);
            x = 0 + Math.sin(ang) * v * 2.2;
            y = 1.8 + off * 1.1 + Math.cos(ang) * v * 1.4;
          }
          a.position.set(x, y, z);
          a.material.emissiveIntensity = 1.6 - u;
          a.visible = x < 4.0;
        });
        const state = '绝大多数 α 粒子几乎不偏转，极少数发生大角度偏转（核式结构模型）';
        return { deflect: deflect, closest: closest, state: state };
      }
    };
  });

  // ===== 3 油膜法估测分子直径 =====
  reg('oilFilm', function (ctx) {
    const base = M.box(8.6, 0.16, 3.6, 0x16233a); base.position.y = 0.08; ctx.add(base);
    const tray = P.tank(7.4, 0.9, 2.8, 0x64748b); tray.position.set(-0.2, 0.16, 0); ctx.add(tray);
    const water = M.box(7.2, 0.5, 2.6, 0x1d4ed8, { mat: { transparent: true, opacity: 0.35, depthWrite: false } }); water.position.set(-0.2, 0.55, 0); ctx.add(water);
    const film = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
    film.rotation.x = -Math.PI / 2; film.position.set(-0.2, 0.83, 0); ctx.add(film);
    const dropper = M.cyl(0.07, 0.07, 1.8, C.white); dropper.position.set(-2.8, 2.4, 0); ctx.add(dropper);
    const bulb = M.sph(0.22, C.red); bulb.position.set(-2.8, 3.4, 0); ctx.add(bulb);
    const drop = M.sph(0.12, 0xfde68a, { mat: { transparent: true, opacity: 0.8 } }); ctx.add(drop);
    const layer = [];
    for (let i = 0; i < 18; i++) { const m = M.sph(0.055, 0xfef3c7); ctx.add(m); layer.push(m); }
    const lab = ctx.label('单分子油膜法：d = V / S', '#9fd8ff', 0.46); lab.position.set(0, 2.9, -1.0); ctx.add(lab);
    const lD = ctx.label('', '#fde68a', 0.36); lD.position.set(0, 1.3, 1.6); ctx.add(lD);
    let last = '';
    return {
      frame: function (p, t) {
        const dropMl = num(p, 'drop', 2), area = num(p, 'area', 500);
        const V = dropMl * 1e-11; // m^3 油酸体积
        const S = area * 1e-4;    // m^2
        const d = V / S;
        const dA = d * 1e10;
        const count = V / Math.pow(d, 3) / 1e21;
        const rad = clamp(Math.sqrt(area / 2000) * 1.15, 0.25, 1.3);
        film.scale.set(rad, rad, 1);
        const u = (t % 2.6) / 2.6;
        drop.position.set(-2.8, 2.9 - (u < 0.5 ? u * 2 * 2.0 : 2.0), 0);
        drop.visible = u < 0.55;
        const form = clamp((u - 0.55) / 0.35, 0, 1);
        film.material.opacity = 0.15 + form * 0.5;
        layer.forEach(function (m, i) {
          const a = i * 2.39996, r = Math.sqrt(i / layer.length) * rad * 0.85;
          m.position.set(-0.2 + Math.cos(a) * r, 0.86, Math.sin(a) * r);
          m.visible = form > 0.1;
          m.scale.setScalar(0.7 + form * 0.4);
        });
        const txt = 'd ≈ ' + dA.toFixed(2) + ' × 10⁻¹⁰ m';
        if (txt !== last) { last = txt; const old = lD.material.map; lD.material.map = P.label(txt, '#fde68a', 0.4).material.map; lD.material.needsUpdate = true; if (old) old.dispose(); }
        return { d: dA, area: area, count: count };
      }
    };
  });

  // ===== 4 光电效应 =====
  reg('photoelectric', function (ctx) {
    const base = M.box(7.4, 0.16, 2.4, 0x0b1220); base.position.y = 0.08; ctx.add(base);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 3.6, 28, 1, true), M.glass()); tube.rotation.z = Math.PI / 2; tube.position.set(-0.4, 1.9, 0); ctx.add(tube);
    const cathode = M.box(0.14, 1.8, 1.2, 0xf59e0b, { mat: { metalness: 0.6, roughness: 0.3 } }); cathode.position.set(-1.6, 1.9, 0); ctx.add(cathode);
    const anode = M.cyl(0.55, 0.55, 0.1, C.gray); anode.rotation.z = Math.PI / 2; anode.position.set(1.2, 1.9, 0); ctx.add(anode);
    const lamp = M.sph(0.3, 0xffffff, { mat: { emissive: 0xffffff, emissiveIntensity: 1.2 } }); lamp.position.set(-3.1, 2.6, 0); ctx.add(lamp);
    const beam = M.cyl(0.16, 0.3, 1.2, 0x60a5fa, { mat: { transparent: true, opacity: 0.35, emissive: 0x60a5fa, emissiveIntensity: 0.6 } }); beam.rotation.z = Math.PI / 2; beam.position.set(-2.35, 2.3, 0); ctx.add(beam);
    const electrons = [];
    for (let i = 0; i < 14; i++) { const e = M.sph(0.085, C.cyan, { mat: { emissive: C.cyan, emissiveIntensity: 1.4 } }); ctx.add(e); electrons.push(e); }
    const meter = M.box(1.3, 1.0, 0.45, C.dark); meter.position.set(2.6, 2.9, 0); ctx.add(meter);
    const needle = M.box(0.05, 0.38, 0.04, C.red); needle.position.set(2.6, 2.9, 0.26); ctx.add(needle);
    const wires = [];
    wires.push(P.wire([[-1.6, 1.0, 0], [-1.6, 0.5, 0], [0, 0.5, 0]], C.orange, 0.04)); ctx.add(wires[0]);
    wires.push(P.wire([[0, 0.5, 0], [2.6, 0.5, 0], [2.6, 2.4, 0]], C.orange, 0.04)); ctx.add(wires[1]);
    const coil = M.box(0.6, 0.5, 0.5, C.gray); coil.position.set(0, 0.5, 0); ctx.add(coil);
    const lState = ctx.label('', '#ffd28a', 0.32); lState.position.set(0.2, 3.9, 0); ctx.add(lState);
    const lab = ctx.label('光电效应：Ek = hν - W₀', '#9fd8ff', 0.4); lab.position.set(0, 4.55, 0); ctx.add(lab);
    let last = '';
    const METALS = ['钾（K，W₀≈2.25eV）', '钠（Na，W₀≈2.29eV）', '锌（Zn，W₀≈4.30eV）'];
    const W0 = [2.25, 2.29, 4.30];
    return {
      frame: function (p, t) {
        const wl = num(p, 'wavelength', 400), volt = num(p, 'voltage', 1.0), metal = clamp(Math.round(num(p, 'metal', 0)), 0, 2);
        const E = 1240 / Math.max(wl, 50);
        const hit = E > W0[metal];
        const Ek = hit ? E - W0[metal] : 0;
        const stopV = Ek;
        let current = 0, state;
        if (!hit) state = '未发生光电效应（入射光频率低于截止频率）';
        else if (volt < -stopV) { state = '反向电压超过遏止电压，光电流为零'; current = 0; }
        else if (volt < 0) { state = '反向电压下仍有光电子到达阳极（接近遏止）'; current = clamp((stopV + volt) * 2.2, 0.05, 6); }
        else { state = '发生光电效应，形成饱和光电流'; current = clamp(Ek * 1.8 + 0.5, 0.4, 8); if (volt > 0) current *= clamp(1 + volt * 0.08, 1, 1.6); }
        const col = new THREE.Color().setHSL(clamp((650 - wl) / 400 * 0.7, 0, 0.7), 1, 0.6).getHex();
        lamp.material.emissive.setHex(col); lamp.material.color.setHex(col);
        beam.material.color.setHex(col); beam.material.emissive.setHex(col);
        beam.material.opacity = hit ? 0.4 : 0.18;
        cathode.material.color.setHex(metal === 0 ? 0xe5e7eb : (metal === 1 ? 0xfcd34d : 0x94a3b8));
        needle.rotation.z = -clamp(current / 8, 0, 1) * 1.1;
        electrons.forEach(function (e, i) {
          const u = ((t * (0.55 + Ek * 0.12) + i * 0.07) % 1);
          const on = hit && current > 0.01;
          e.visible = on;
          if (on) {
            const sway = Math.sin(i * 2.7) * (0.25 + u * 0.55);
            e.position.set(-1.45 + u * 2.9, 1.9 + sway, Math.cos(i * 1.9) * 0.5);
            e.material.emissiveIntensity = 1.6 - u * 0.8;
          }
        });
        if (state !== last) { last = state; const old = lState.material.map; lState.material.map = P.label(state, '#ffd28a', 0.24).material.map; lState.material.needsUpdate = true; if (old) old.dispose(); }
        return { Ek: Ek, stopV: stopV, current: current, state: state };
      }
    };
  });

  // ===== 5 布朗运动 =====
  reg('brownian', function (ctx) {
    const base = M.box(7, 0.16, 3.2, 0x0b1220); base.position.y = 0.08; ctx.add(base);
    const fluid = P.tank(6.4, 2.4, 2.6, 0x1e3a8a); fluid.position.y = 0.16; ctx.add(fluid);
    const fluidVol = M.box(6.2, 1.9, 2.4, 0x2563eb, { mat: { transparent: true, opacity: 0.25, depthWrite: false } }); fluidVol.position.set(0, 1.3, 0); ctx.add(fluidVol);
    const bigs = [], smalls = [];
    for (let i = 0; i < 9; i++) {
      const b = M.sph(0.22, 0xfde68a, { mat: { emissive: 0xf59e0b, emissiveIntensity: 0.3, roughness: 0.4 } });
      ctx.add(b); bigs.push(b);
    }
    for (let i = 0; i < 60; i++) {
      const s = M.sph(0.055, 0x93c5fd, { mat: { transparent: true, opacity: 0.55 } });
      ctx.add(s); smalls.push(s);
    }
    const lab = ctx.label('布朗运动：悬浮微粒受液体分子不平衡撞击而做的无规则运动', '#9fd8ff', 0.26); lab.position.set(0, 3.35, 0); ctx.add(lab);
    const seed = P.rng(51);
    const sBase = smalls.map(function () { return [seed(), seed(), seed()]; });
    return {
      frame: function (p, t) {
        const temp = num(p, 'temp', 40), count = clamp(Math.round(num(p, 'particles', 40)), 10, 80);
        const speed = 0.5 + temp * 0.035;
        const disp = speed * 1.4;
        const state = '永不停息的无规则运动（温度越高、颗粒越小，运动越剧烈）';
        const nb = clamp(Math.round(count / 8), 3, 9);
        bigs.forEach(function (b, i) {
          b.visible = i < nb;
          if (i < nb) {
            const px = Math.sin(t * (0.45 + speed * 0.35) + i * 2.1) * 2.2 + Math.sin(t * 1.9 + i) * 0.35;
            const py = 1.3 + Math.sin(t * (0.6 + speed * 0.4) + i * 1.7) * 0.75 + Math.cos(t * 2.3 + i) * 0.18;
            const pz = Math.cos(t * 0.55 + i * 1.3) * 0.8;
            b.position.set(px, py, pz);
          }
        });
        const ns = Math.round(count / 80 * smalls.length);
        smalls.forEach(function (s, i) {
          s.visible = i < ns;
          if (i < ns) {
            const b = sBase[i];
            const sp = 1.5 + temp / 50;
            s.position.set(-2.9 + ((b[0] + t * 0.22 * sp) % 1) * 5.8, 0.45 + ((b[1] + t * 0.28 * sp) % 1) * 1.9, -1.1 + ((b[2] + t * 0.2 * sp) % 1) * 2.2);
          }
        });
        fluidVol.material.opacity = 0.18 + (temp - 20) / 80 * 0.2;
        return { speed: speed, displacement: disp, state: state };
      }
    };
  });

  // ===== 6 三种射线与电场偏转 =====
  reg('nuclear', function (ctx) {
    const base = M.box(9, 0.16, 3.6, 0x0b1220); base.position.y = 0.08; ctx.add(base);
    const lead = M.box(1.2, 1.2, 0.9, 0x475569); lead.position.set(-3.6, 1.8, 0); ctx.add(lead);
    const src = M.sph(0.24, C.green, { mat: { emissive: C.green, emissiveIntensity: 1.2 } }); src.position.set(-3.6, 1.8, 0); ctx.add(src);
    const chan = M.box(0.4, 0.3, 0.4, C.black); chan.position.set(-3.0, 1.8, 0); ctx.add(chan);
    // 极板
    const plateTop = M.box(3.2, 0.1, 2.2, C.red); plateTop.position.set(0.2, 3.1, 0); ctx.add(plateTop);
    const plateBot = M.box(3.2, 0.1, 2.2, C.blue); plateBot.position.set(0.2, 0.5, 0); ctx.add(plateBot);
    const lPos = ctx.label('＋', '#f87171', 0.42); lPos.position.set(2.1, 3.1, 1.2); ctx.add(lPos);
    const lNeg = ctx.label('－', '#60a5fa', 0.42); lNeg.position.set(2.1, 0.5, 1.2); ctx.add(lNeg);
    // 射线
    const alpha = M.cyl(0.1, 0.1, 1, C.red, { mat: { emissive: 0xff4444, emissiveIntensity: 0.9 } }); alpha.rotation.z = Math.PI / 2; ctx.add(alpha);
    const beta = M.cyl(0.07, 0.07, 1, C.cyan, { mat: { emissive: 0x22d3ee, emissiveIntensity: 0.9 } }); beta.rotation.z = Math.PI / 2; ctx.add(beta);
    const gamma = M.cyl(0.06, 0.06, 1, C.yellow, { mat: { emissive: C.yellow, emissiveIntensity: 1.2 } }); gamma.rotation.z = Math.PI / 2; ctx.add(gamma);
    // 屏蔽物
    const shields = [];
    const mkShield = function (x, w, col, name) {
      const s = M.box(w, 2.6, 2.0, col, { mat: { transparent: true, opacity: 0.55 } }); s.position.set(x, 1.8, 0); ctx.add(s);
      const l = ctx.label(name, '#cbd5e1', 0.22); l.position.set(x, 3.45, 0); ctx.add(l);
      shields.push(s);
    };
    mkShield(2.1, 0.1, 0xfef3c7, '纸');
    mkShield(3.0, 0.16, 0x94a3b8, '铝板');
    mkShield(3.9, 0.24, 0x334155, '铅板');
    const lab = ctx.label('α 带正电（偏负极）、β 带负电（偏正极）、γ 不带电（不偏转）', '#9fd8ff', 0.24); lab.position.set(0, 4.2, 0); ctx.add(lab);
    return {
      frame: function (p, t) {
        const kind = clamp(Math.round(num(p, 'kind', 0)), 0, 2), thick = num(p, 'thickness', 2), field = num(p, 'field', 50);
        const penetration = kind === 0 ? '弱（一张纸即可挡住）' : (kind === 1 ? '较强（几毫米铝板可挡住）' : '很强（需较厚铅板才能显著减弱）');
        const ionize = kind === 0 ? '最强' : (kind === 1 ? '中等' : '最弱');
        const deflect = kind === 0 ? '偏向负极（带正电）' : (kind === 1 ? '偏向正极（带负电）' : '不偏转（不带电）');
        const sc = 0.4 + thick * 0.12;
        const f = clamp(field / 50, 0, 2);
        const y0 = 1.8;
        const segs = 14;
        function tube(mesh, yEnd, xEnd, rz) {
          mesh.visible = true;
          const len = Math.max(0.2, xEnd - (-2.8));
          mesh.scale.set(1, len, 1);
          mesh.rotation.z = Math.PI / 2 + (rz || 0);
          mesh.position.set((-2.8 + xEnd) / 2, (y0 + yEnd) / 2, 0);
        }
        const stopX = [1.75, 2.95, 3.6][kind];
        const hitStop = thick < 2;
        const xEnd = hitStop ? Math.min(stopX + 0.1, -2.8 + (stopX + 2.8) * clamp(thick / 2, 0.25, 1)) : 3.7;
        alpha.visible = kind === 0; beta.visible = kind === 1; gamma.visible = kind === 2;
        if (kind === 0) {
          const bend = 0.25 * f;
          tube(alpha, y0 - bend * 0.5, xEnd, -bend * 0.2);
          alpha.scale.x = 1.6 + thick * 0.1; alpha.scale.z = 1.6 + thick * 0.1;
        } else if (kind === 1) {
          const bend = 0.5 * f;
          tube(beta, y0 + bend * 0.6, xEnd, bend * 0.28);
        } else {
          tube(gamma, y0, xEnd, 0);
        }
        shields.forEach(function (s, i) { s.material.opacity = 0.5; });
        const pulse = 0.6 + 0.4 * Math.sin(t * 4);
        src.material.emissiveIntensity = pulse;
        return { penetration: penetration, ionize: ionize, deflect: deflect };
      }
    };
  });
})();
