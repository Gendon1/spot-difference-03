// worlds-land.js — Kyoto Garden and Alpine Village dioramas.
(function () {
  'use strict';
  window.WorldDefs = window.WorldDefs || [];

  function pagoda(H, g, x, z, tiers, roofColor) {
    var grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
    H.box(grp, 2.5, 0.4, 2.5, 0, 0.2, 0, H.texMat('stone', '#b8b0a2'));
    var w = 1.95;
    for (var t = 0; t < tiers; t++) {
      var y = 0.4 + t * 1.28;
      H.box(grp, w, 0.92, w, 0, y + 0.46, 0, H.mat(t % 2 ? '#f0e6d2' : '#e8dcc4', { rough: .85 }));
      H.box(grp, w * 0.52, 0.62, 0.08, 0, y + 0.44, w / 2 + 0.02, H.texMat('wood', '#6e3b2a'));
      H.windowPane(grp, 0.34, 0.4, -w / 3.2, y + 0.5, w / 2 + 0.02, t === 1);
      H.windowPane(grp, 0.34, 0.4, w / 3.2, y + 0.5, w / 2 + 0.02, false);
      var roof = H.cone(grp, w * 0.92, 0.62, 0, y + 1.2, 0, H.texMat('roof', roofColor, { rough: .85 }), 4);
      roof.rotation.y = Math.PI / 4;
      H.box(grp, w * 1.24, 0.09, w * 1.24, 0, y + 0.94, 0, H.texMat('wood', '#5d4028'));
      w *= 0.82;
    }
    var topY = 0.4 + tiers * 1.28;
    H.cyl(grp, 0.035, 0.05, 0.95, 0, topY + 0.42, 0, H.mat('#c9a227', { metal: .85, rough: .3 }), 10);
    [0.18, 0.42, 0.66].forEach(function (dy) {
      H.torus(grp, 0.17 - dy * 0.09, 0.028, 0, topY + dy, 0, H.mat('#c9a227', { metal: .85, rough: .3 }), Math.PI / 2);
    });
    H.sph(grp, 0.1, 0, topY + 0.95, 0, H.mat('#e8c84a', { metal: .9, rough: .22, emissive: '#c9a227', ei: .4 }));
    return grp;
  }

  function buildKyoto(scene, v, H) {
    var g = new THREE.Group(); scene.add(g);
    H.groundDisc(g, 10.45, H.texMat('grass', '#bfe3b0', { rough: .95 }), 0);
    H.mountain(g, -8.8, -8.4, 3.6, 5.0, false);
    H.mountain(g, 8.6, -8.8, 4.0, 5.6, true);
    H.mountain(g, 1.5, -9.8, 3.2, 4.0, false);
    // Pond with stone rim and arched bridge.
    H.waterDisc(g, 4.1, '#9fd8e8', 0.06);
    var pond = g.children[g.children.length - 1];
    pond.position.set(0.6, 0.06, 3.4); pond.scale.set(1.25, 1, 0.78);
    for (var ri = 0; ri < 16; ri++) {
      var a = ri / 16 * Math.PI * 2;
      H.rock(g, 0.6 + Math.cos(a) * 5.05, 0.12, 3.4 + Math.sin(a) * 3.15, 0.34 + (ri % 3) * 0.1);
    }
    var bridgeColor = v === 0 ? '#c63b2e' : '#1f7a72';
    var bridge = new THREE.Group(); bridge.position.set(0.6, 0, 3.4); bridge.rotation.y = 0.12; g.add(bridge);
    for (var bp = 0; bp < 9; bp++) {
      var bt = bp / 8, bx = -2.6 + bt * 5.2, by = 0.34 + Math.sin(bt * Math.PI) * 0.72;
      var plank = H.box(bridge, 0.66, 0.11, 1.25, bx, by, 0, H.texMat('wood', bridgeColor, { rough: .65 }));
      plank.rotation.z = Math.cos(bt * Math.PI) * 0.42;
    }
    [-0.58, 0.58].forEach(function (zo) {
      for (var rp = 0; rp < 6; rp++) {
        var rt = rp / 5, rx = -2.5 + rt * 5.0, ry = 0.4 + Math.sin(rt * Math.PI) * 0.72;
        H.cyl(bridge, 0.05, 0.05, 0.62, rx, ry + 0.3, zo, H.mat(bridgeColor, { rough: .6 }), 10);
        H.sph(bridge, 0.085, rx, ry + 0.64, zo, H.mat('#e8c84a', { metal: .8, rough: .3 }));
      }
      var railPts = [];
      for (var rs = 0; rs <= 16; rs++) {
        var st = rs / 16;
        railPts.push(new THREE.Vector3(-2.5 + st * 5.0, 1.02 + Math.sin(st * Math.PI) * 0.72, zo));
      }
      var rail = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 24, 0.045, 8),
        H.mat(bridgeColor, { rough: .6 }));
      rail.castShadow = true; bridge.add(rail);
    });
    // Koi.
    function koi(x, z, ry, color, s) {
      var k = new THREE.Group(); k.position.set(x, 0.13, z); k.rotation.y = ry; g.add(k);
      H.sph(k, 0.3 * s, 0, 0, 0, H.mat(color, { rough: .35, emissive: color, ei: .2 }), 1.6, 0.32, 0.55).castShadow = false;
      var tail = H.cone(k, 0.2 * s, 0.4 * s, -0.58 * s, 0, 0, H.mat(color, { rough: .45, emissive: color, ei: .18 }), 4);
      tail.rotation.z = Math.PI / 2; tail.scale.y = 0.4; tail.castShadow = false;
      H.sph(k, 0.16 * s, 0.08 * s, 0.07 * s, 0, H.mat('#ffffff', { rough: .4 }), 1.3, 0.35, 0.6).castShadow = false;
    }
    koi(-1.6, 2.6, 0.7, '#f08c2e', 1); koi(2.6, 4.4, -2.2, '#ffffff', 0.9);
    koi(1.2, 2.2, 2.6, '#e2543e', 0.85); koi(-2.8, 4.5, -0.6, '#f2c14e', 0.8);
    if (v === 0) koi(3.6, 2.9, 1.9, '#2e2e3e', 0.95);
    // Lily pads + lotus.
    [[-3.3, 3.1], [4.3, 4.6], [0.2, 5.6]].forEach(function (p, idx) {
      var pad = H.cyl(g, 0.42, 0.42, 0.05, p[0], 0.1, p[1], H.mat('#3c8542', { rough: .7 }), 20);
      pad.castShadow = false;
      if (idx === 0) {
        for (var pet = 0; pet < 6; pet++) {
          var pa = pet / 6 * Math.PI * 2;
          var petal = H.cone(g, 0.13, 0.34, p[0] + Math.cos(pa) * 0.14, 0.28, p[1] + Math.sin(pa) * 0.14,
            H.mat('#f4a7c3', { rough: .55, emissive: '#f4a7c3', ei: .25 }), 10);
          petal.rotation.z = Math.cos(pa) * 0.55; petal.rotation.x = -Math.sin(pa) * 0.55;
        }
        H.sph(g, 0.1, p[0], 0.3, p[1], H.mat('#ffd23e', { emissive: '#ffd23e', ei: .5 }));
      }
    });
    // Torii gate.
    var toriiColor = v === 0 ? '#d64533' : '#7a4a8c';
    var torii = new THREE.Group(); torii.position.set(-5.9, 0, -2.6); torii.rotation.y = 0.42; g.add(torii);
    var tm = H.mat(toriiColor, { rough: .55 });
    H.cyl(torii, 0.21, 0.25, 3.6, -1.25, 1.8, 0, tm, 20);
    H.cyl(torii, 0.21, 0.25, 3.6, 1.25, 1.8, 0, tm, 20);
    var topBeam = H.box(torii, 4.1, 0.34, 0.42, 0, 3.78, 0, tm);
    topBeam.rotation.z = 0.0;
    H.box(torii, 3.5, 0.26, 0.34, 0, 3.28, 0, tm);
    H.box(torii, 0.3, 0.85, 0.3, 0, 3.05, 0, tm);
    H.box(torii, 4.3, 0.13, 0.55, 0, 4.0, 0, H.mat('#3a2e28', { rough: .6 }));
    // Pagoda + tea house.
    pagoda(H, g, 5.4, -4.3, v === 0 ? 4 : 3, '#4a5d7a');
    var tea = new THREE.Group(); tea.position.set(-1.4, 0, -5.2); tea.rotation.y = 0.16; g.add(tea);
    H.box(tea, 3.4, 1.7, 2.2, 0, 0.85, 0, H.mat('#f0e6d2', { rough: .88 }));
    H.roof(tea, 4.1, 1.05, 2.9, 0, 1.7, 0, H.texMat('roof', '#5d6e52', { rough: .9 }));
    H.box(tea, 3.7, 0.14, 0.9, 0, 0.1, 1.45, H.texMat('wood', '#a97c50'));
    [-1.05, 0, 1.05].forEach(function (x, idx) {
      H.box(tea, 0.86, 1.15, 0.07, x, 0.92, 1.12,
        idx === 1 ? H.mat('#ffe9c4', { emissive: '#ffc95e', ei: .8, rough: .6 }) : H.mat('#f7efdc', { rough: .8 }));
      H.box(tea, 0.92, 0.08, 0.09, x, 1.52, 1.12, H.texMat('wood', '#6e4a2a'));
      H.box(tea, 0.92, 0.08, 0.09, x, 0.32, 1.12, H.texMat('wood', '#6e4a2a'));
    });
    H.sign(tea, v === 0 ? 'TEA' : 'RAMEN', 1.25, 0.46, 0, 2.02, 1.28, '#3a2e28', '#ffe9b8', 0);
    // Cherry + maple + bamboo.
    H.tree(g, -7.8, 1.4, 1.25, 'blossom');
    H.tree(g, 7.9, 0.6, 1.15, v === 0 ? 'blossom' : 'leaves');
    H.tree(g, -3.9, -6.4, 1.0, 'blossom');
    H.tree(g, 2.2, -6.8, 0.95, 'leaves');
    function bamboo(x, z, count) {
      for (var i = 0; i < count; i++) {
        var bx = x + (i % 3) * 0.34, bz = z + Math.floor(i / 3) * 0.34;
        var h = 2.6 + (i % 4) * 0.45;
        H.cyl(g, 0.055, 0.07, h, bx, h / 2, bz, H.mat('#5da34b', { rough: .55 }), 10);
        for (var seg = 1; seg < 4; seg++) {
          H.torus(g, 0.062, 0.016, bx, h * seg / 4, bz, H.mat('#3f7d33', { rough: .6 }), Math.PI / 2);
        }
        H.sph(g, 0.34, bx + 0.18, h - 0.25, bz, H.texMat('leaves', '#a8d89a', { rough: .95 }), 1.25, 0.55, 0.8);
      }
    }
    bamboo(8.3, -3.4, 7);
    bamboo(-8.7, -4.6, v === 0 ? 6 : 3);
    // Stone lanterns + paper lantern string + umbrella + stepping stones.
    function stoneLantern(x, z, lit) {
      H.cyl(g, 0.3, 0.38, 0.24, x, 0.12, z, H.texMat('stone', '#c8c2b4'), 8);
      H.cyl(g, 0.13, 0.16, 0.85, x, 0.66, z, H.texMat('stone', '#c8c2b4'), 8);
      H.box(g, 0.52, 0.46, 0.52, x, 1.32, z, lit
        ? H.mat('#ffe2a8', { emissive: '#ffb347', ei: 1.35, rough: .5 })
        : H.texMat('stone', '#b8b0a2'));
      H.cone(g, 0.52, 0.4, x, 1.75, z, H.texMat('stone', '#a8a092'), 4).rotation.y = Math.PI / 4;
      H.sph(g, 0.11, x, 2.02, z, H.texMat('stone', '#b8b0a2'));
    }
    stoneLantern(-4.3, 0.4, v === 0);
    stoneLantern(5.1, 1.9, true);
    if (v === 0) stoneLantern(-6.9, 4.9, true);
    var lanternColors = ['#e2543e', '#f2c14e', '#e86a92', '#4ecdc4'];
    for (var li = 0; li < 7; li++) {
      var lt = li / 6, lx = -3.6 + lt * 7.2, ly = 3.55 - Math.sin(lt * Math.PI) * 0.5;
      var lamp = H.sph(g, 0.27, lx, ly, -3.55, H.mat(lanternColors[li % 4],
        { rough: .55, emissive: lanternColors[li % 4], ei: .75 }), 1, 0.88, 1);
      lamp.castShadow = false;
      H.cyl(g, 0.09, 0.09, 0.09, lx, ly + 0.26, -3.55, H.mat('#3a2e28', { rough: .6 }), 12);
    }
    var umb = new THREE.Group(); umb.position.set(4.9, 0, 5.6); g.add(umb);
    H.cyl(umb, 0.04, 0.04, 1.7, 0, 0.85, 0, H.texMat('wood', '#8a6844'), 10);
    H.cone(umb, 1.25, 0.5, 0, 1.82, 0, H.mat(v === 0 ? '#d64533' : '#2277bb', { rough: .7 }), 24);
    H.sph(umb, 0.09, 0, 2.12, 0, H.mat('#e8c84a', { metal: .8, rough: .3 }));
    [[-4.6, 6.3], [-3.5, 5.7], [-2.4, 6.4], [6.8, 4.2], [7.6, 3.2]].forEach(function (p) {
      var st = H.cyl(g, 0.52, 0.58, 0.14, p[0], 0.07, p[1], H.texMat('stone', '#c8c2b4'), 9);
      st.scale.z = 0.78;
    });
    H.cloud(g, -6.2, 9.0, -8.0, 1.4, '#ffffff');
    H.cloud(g, 5.8, 9.6, -8.8, 1.6, '#fff6ec');
    // Falling petals.
    var petalMat = H.mat('#f4c3d4', { rough: .8, emissive: '#f4a7c3', ei: .3 });
    for (var pi = 0; pi < 26; pi++) {
      var petal = H.sph(g, 0.07, -8 + Math.random() * 16, 1 + Math.random() * 4.5, -4 + Math.random() * 9, petalMat, 1.4, 0.35, 1);
      petal.castShadow = false;
    }
  }

  function chalet(H, g, x, z, ry, wall, lit) {
    var grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp);
    H.box(grp, 2.3, 0.7, 1.9, 0, 0.35, 0, H.texMat('stone', '#c8c2b4'));
    H.box(grp, 2.2, 1.35, 1.8, 0, 1.38, 0, H.texMat('wood', wall, { rough: .85 }));
    H.roof(grp, 2.95, 1.0, 2.45, 0, 2.05, 0, H.texMat('roof', '#6e4a3a', { rough: .9 }));
    H.roof(grp, 3.0, 0.34, 2.5, 0, 2.62, 0, H.texMat('snow', '#ffffff', { rough: .6 }));
    H.box(grp, 2.0, 0.1, 0.55, 0, 1.28, 1.12, H.texMat('wood', '#8a6844'));
    for (var i = 0; i < 6; i++) H.cyl(grp, 0.035, 0.035, 0.42, -0.9 + i * 0.36, 1.52, 1.36, H.texMat('wood', '#6e4a2a'), 8);
    H.box(grp, 2.0, 0.07, 0.07, 0, 1.74, 1.36, H.texMat('wood', '#6e4a2a'));
    H.box(grp, 0.55, 0.95, 0.09, -0.55, 0.95, 0.93, H.texMat('wood', '#5d4028'));
    H.windowPane(grp, 0.48, 0.55, 0.55, 1.55, 0.92, lit);
    H.windowPane(grp, 0.42, 0.48, -0.6, 1.6, 0.92, true);
    H.box(grp, 0.36, 0.85, 0.36, 0.72, 2.85, -0.35, H.texMat('brick', '#e8d8c8'));
    return grp;
  }

  function buildAlpine(scene, v, H) {
    var g = new THREE.Group(); scene.add(g);
    H.groundDisc(g, 10.45, H.texMat('snow', '#ffffff', { rough: .62 }), 0);
    H.mountain(g, -8.4, -7.6, 4.2, 7.2, true);
    H.mountain(g, 8.2, -8.0, 4.6, 7.8, true);
    H.mountain(g, 0.4, -9.6, 3.8, 6.2, true);
    H.mountain(g, -3.8, -9.0, 3.0, 5.0, true);
    // Frozen lake.
    var lake = new THREE.Mesh(new THREE.CircleGeometry(3.6, 48),
      new THREE.MeshStandardMaterial({
        color: '#bfe3f2', roughness: .12, metalness: .38,
        bumpMap: H.buildTextures().water, bumpScale: .02, transparent: true, opacity: .96 }));
    lake.rotation.x = -Math.PI / 2; lake.position.set(1.2, 0.05, 4.1); lake.scale.set(1.3, 0.8, 1);
    lake.receiveShadow = true; g.add(lake);
    for (var ci = 0; ci < 7; ci++) {
      var crack = H.box(g, 0.9 + ci * 0.16, 0.012, 0.035,
        -0.8 + ci * 0.62, 0.07, 3.2 + (ci % 3) * 0.75,
        H.mat('#ffffff', { rough: .3, emissive: '#dff4ff', ei: .35 }));
      crack.rotation.y = ci * 0.7; crack.castShadow = false;
    }
    // Skater on the lake.
    if (v === 0) {
      var skater = new THREE.Group(); skater.position.set(2.4, 0.06, 4.5); skater.rotation.y = -0.8; g.add(skater);
      H.cyl(skater, 0.15, 0.19, 0.58, 0, 0.78, 0, H.mat('#c63b6e', { rough: .75 }));
      H.sph(skater, 0.18, 0, 1.28, 0, H.mat('#e8b48c', { rough: .65 }));
      H.sph(skater, 0.19, 0, 1.4, 0, H.mat('#7a3b2e', { rough: .8 }), 1, 0.72, 1);
      var legL = H.cyl(skater, 0.07, 0.09, 0.62, -0.16, 0.32, 0.1, H.mat('#33526e', { rough: .85 }), 10);
      legL.rotation.z = 0.35;
      var legR = H.cyl(skater, 0.07, 0.09, 0.62, 0.2, 0.34, -0.22, H.mat('#33526e', { rough: .85 }), 10);
      legR.rotation.x = 0.75;
      var armL = H.cyl(skater, 0.055, 0.07, 0.55, -0.34, 0.95, 0, H.mat('#c63b6e', { rough: .75 }), 10);
      armL.rotation.z = 1.05;
      var armR = H.cyl(skater, 0.055, 0.07, 0.55, 0.34, 1.0, 0, H.mat('#c63b6e', { rough: .75 }), 10);
      armR.rotation.z = -1.25;
      H.box(skater, 0.34, 0.03, 0.05, -0.28, 0.03, 0.16, H.mat('#cfd8de', { metal: .85, rough: .25 }));
    }
    // Church with clock tower.
    var church = new THREE.Group(); church.position.set(5.6, 0, -3.6); church.rotation.y = -0.28; g.add(church);
    H.box(church, 2.6, 1.9, 3.4, 0, 0.95, 0.5, H.mat('#f4ead6', { rough: .88 }));
    H.roof(church, 3.1, 1.15, 3.9, 0, 1.9, 0.5, H.texMat('roof', '#5d6e7a', { rough: .85 }));
    H.box(church, 1.25, 3.9, 1.25, 0, 1.95, -1.55, H.mat('#f7efdc', { rough: .88 }));
    H.cone(church, 1.02, 1.7, 0, 4.75, -1.55, H.mat('#3d5a6e', { rough: .6 }), 4).rotation.y = Math.PI / 4;
    H.sph(church, 0.11, 0, 5.72, -1.55, H.mat('#e8c84a', { metal: .85, rough: .28, emissive: '#c9a227', ei: .4 }));
    var clockFace = H.cyl(church, 0.44, 0.44, 0.09, 0, 3.25, -0.9,
      H.mat(v === 0 ? '#fff6e0' : '#2e4a5e', { rough: .4, emissive: v === 0 ? '#ffe9b8' : '#1d3a4a', ei: .5 }), 28);
    clockFace.rotation.x = Math.PI / 2;
    H.torus(church, 0.44, 0.045, 0, 3.25, -0.86, H.mat('#c9a227', { metal: .8, rough: .3 }));
    var hourHand = H.box(church, 0.055, 0.3, 0.04, 0, 3.36, -0.83, H.mat('#2e343c', { rough: .5 }));
    hourHand.rotation.z = v === 0 ? -0.9 : 2.2;
    var minHand = H.box(church, 0.04, 0.4, 0.04, 0.1, 3.32, -0.83, H.mat('#2e343c', { rough: .5 }));
    minHand.rotation.z = v === 0 ? 0.5 : -1.8;
    H.windowPane(church, 0.5, 0.95, -0.7, 1.15, 2.22, true);
    H.windowPane(church, 0.5, 0.95, 0.7, 1.15, 2.22, true);
    H.box(church, 0.72, 1.25, 0.1, 0, 0.65, 2.22, H.texMat('wood', '#5d4028'));
    // Chalets.
    chalet(H, g, -5.6, -3.9, 0.35, '#a97c50', v === 0);
    chalet(H, g, -1.7, -5.4, 0.1, '#8a6844', true);
    chalet(H, g, 1.9, -4.4, -0.18, '#b98a5c', false);
    chalet(H, g, -7.9, 0.4, 0.85, '#9c6a3e', true);
    // Chimney smoke (left chalet).
    if (v === 0) {
      for (var si = 0; si < 5; si++) {
        var puff = H.sph(g, 0.22 + si * 0.09, -4.75 + si * 0.22, 3.55 + si * 0.42, -4.35 - si * 0.1,
          H.mat('#ffffff', { rough: 1, opacity: .72 - si * 0.1, emissive: '#ffffff', ei: .25 }), 1.2, 0.8, 1);
        puff.castShadow = false;
      }
    }
    // Cable car.
    var cablePts = [new THREE.Vector3(-9.5, 6.4, -6.5), new THREE.Vector3(0, 5.55, -5.4), new THREE.Vector3(9.5, 6.7, -6.8)];
    var cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 32, 0.028, 6),
      H.mat('#3a3f47', { metal: .7, rough: .4 }));
    g.add(cable);
    var carX = 2.9;
    var car = new THREE.Group(); car.position.set(carX, 4.55, -5.55); g.add(car);
    H.cyl(car, 0.04, 0.04, 0.85, 0, 0.85, 0, H.mat('#3a3f47', { metal: .7, rough: .4 }), 10);
    H.box(car, 1.25, 1.05, 1.05, 0, 0, 0, H.mat(v === 0 ? '#d64533' : '#2277bb', { rough: .42, metal: .25 }));
    H.box(car, 1.3, 0.14, 1.1, 0, 0.58, 0, H.mat('#f4ead6', { rough: .6 }));
    H.box(car, 1.05, 0.52, 0.06, 0, 0.14, 0.54, H.mat('#bfe3f2', { rough: .12, metal: .5, emissive: '#dff4ff', ei: .35 }));
    H.box(car, 1.05, 0.52, 0.06, 0, 0.14, -0.54, H.mat('#bfe3f2', { rough: .12, metal: .5 }));
    // Pines.
    var pineSpots = [[-8.6, -2.6, 1.2], [-6.9, -6.2, 1.35], [7.6, -1.4, 1.15], [8.7, 2.4, 1.0],
      [-8.9, 3.6, 0.95], [3.9, -6.6, 1.25], [-3.4, -7.2, 1.1], [7.0, 5.9, 0.9]];
    pineSpots.forEach(function (p, idx) {
      H.pine(g, p[0], p[1], p[2], !(idx === 2 && v === 1));
    });
    // Snowman with scarf.
    var snowman = new THREE.Group(); snowman.position.set(-4.7, 0, 3.6); snowman.rotation.y = 0.5; g.add(snowman);
    var snowMat = H.texMat('snow', '#ffffff', { rough: .58 });
    H.sph(snowman, 0.62, 0, 0.5, 0, snowMat, 1, 0.88, 1);
    H.sph(snowman, 0.44, 0, 1.28, 0, snowMat);
    H.sph(snowman, 0.32, 0, 1.92, 0, snowMat);
    H.cone(snowman, 0.09, 0.42, 0, 1.9, 0.42, H.mat('#f08c2e', { rough: .6 }), 12).rotation.x = Math.PI / 2;
    H.sph(snowman, 0.045, -0.11, 2.02, 0.28, H.mat('#22262e', { rough: .4 }));
    H.sph(snowman, 0.045, 0.11, 2.02, 0.28, H.mat('#22262e', { rough: .4 }));
    H.torus(snowman, 0.3, 0.11, 0, 1.66, 0, H.mat(v === 0 ? '#d64533' : '#2e9e6b', { rough: .85 }), Math.PI / 2);
    H.box(snowman, 0.24, 0.62, 0.07, 0.26, 1.28, 0.3, H.mat(v === 0 ? '#d64533' : '#2e9e6b', { rough: .85 })).rotation.z = 0.16;
    var stickL = H.cyl(snowman, 0.03, 0.045, 0.95, -0.62, 1.42, 0, H.texMat('wood', '#6e4a2a'), 8);
    stickL.rotation.z = 1.0;
    var stickR = H.cyl(snowman, 0.03, 0.045, 0.95, 0.62, 1.5, 0, H.texMat('wood', '#6e4a2a'), 8);
    stickR.rotation.z = -1.25;
    H.cyl(snowman, 0.3, 0.3, 0.07, 0, 2.2, 0, H.mat('#2e343c', { rough: .55 }), 24);
    H.cyl(snowman, 0.21, 0.21, 0.34, 0, 2.38, 0, H.mat('#2e343c', { rough: .55 }), 24);
    // Deer.
    var deer = new THREE.Group(); deer.position.set(6.9, 0, 2.9); deer.rotation.y = -0.9; g.add(deer);
    var deerMat = H.mat('#9c6a44', { rough: .82 });
    H.sph(deer, 0.62, 0, 1.05, 0, deerMat, 1.35, 0.82, 0.72);
    H.sph(deer, 0.5, 0.1, 0.92, 0, H.mat('#e8dcc4', { rough: .85 }), 1.25, 0.7, 0.66);
    var neck = H.cyl(deer, 0.17, 0.24, 0.85, 0.82, 1.45, 0, deerMat, 14); neck.rotation.z = -0.55;
    H.sph(deer, 0.3, 1.18, 1.92, 0, deerMat, 1.3, 0.82, 0.72);
    H.sph(deer, 0.13, 1.52, 1.84, 0, H.mat('#5d4028', { rough: .6 }), 1.1, 0.8, 0.8);
    H.sph(deer, 0.05, 1.3, 2.0, 0.17, H.mat('#22262e', { rough: .35 }));
    [[-0.55, 0.28], [-0.55, -0.28], [0.58, 0.28], [0.58, -0.28]].forEach(function (p) {
      H.cyl(deer, 0.075, 0.06, 0.95, p[0], 0.48, p[1], deerMat, 10);
      H.box(deer, 0.2, 0.1, 0.13, p[0] + 0.04, 0.05, p[1], H.mat('#4a3520', { rough: .7 }));
    });
    if (v === 0) {
      [-0.16, 0.16].forEach(function (zo) {
        var antler = new THREE.Group(); antler.position.set(1.05, 2.14, zo); deer.add(antler);
        var am = H.mat('#cbb59a', { rough: .75 });
        var main = H.cyl(antler, 0.035, 0.05, 0.85, 0, 0.4, 0, am, 8);
        main.rotation.z = 0.42; main.rotation.x = zo > 0 ? -0.3 : 0.3;
        [[-0.16, 0.42, 0.7], [-0.3, 0.72, 0.55], [-0.02, 0.66, -0.6]].forEach(function (t) {
          var tine = H.cyl(antler, 0.022, 0.035, 0.42, t[0], t[1], 0, am, 8);
          tine.rotation.z = t[2];
        });
      });
    }
    H.sph(deer, 0.17, -0.86, 1.18, 0, H.mat('#f4ead6', { rough: .85 }), 0.7, 1, 0.7);
    // Skis + sled + flag + lamps.
    var skiColor = v === 0 ? '#d64533' : '#f2c14e';
    [-0.16, 0.16].forEach(function (zo) {
      var ski = H.box(g, 1.9, 0.05, 0.13, -2.5, 0.32, 1.5 + zo, H.mat(skiColor, { rough: .4 }));
      ski.rotation.z = 0.62; ski.rotation.y = 0.25;
    });
    H.cyl(g, 0.03, 0.03, 1.35, -2.15, 0.62, 1.28, H.mat('#8a929c', { metal: .8, rough: .3 }), 8).rotation.z = 0.5;
    var sled = new THREE.Group(); sled.position.set(5.3, 0.08, 6.1); sled.rotation.y = 0.7; g.add(sled);
    for (var sl = 0; sl < 4; sl++) H.box(sled, 1.35, 0.07, 0.2, 0, 0.3, -0.36 + sl * 0.24, H.texMat('wood', '#b4552d'));
    [-0.42, 0.42].forEach(function (zo) {
      H.box(sled, 1.55, 0.07, 0.07, 0, 0.05, zo, H.mat('#8a929c', { metal: .8, rough: .3 }));
      H.cyl(sled, 0.04, 0.04, 0.28, -0.55, 0.18, zo, H.texMat('wood', '#8a6844'), 8);
      H.cyl(sled, 0.04, 0.04, 0.28, 0.55, 0.18, zo, H.texMat('wood', '#8a6844'), 8);
    });
    H.flagPole(g, 0.2, 0, 0.9, 2.9, v === 0 ? '#d64533' : '#ffffff', 1);
    H.lampPost(g, -3.3, 0.6, true);
    H.lampPost(g, 4.4, 0.4, true);
    H.cloud(g, -6.0, 9.2, -8.4, 1.5, '#ffffff');
    H.cloud(g, 5.6, 9.8, -9.0, 1.7, '#f2f7ff');
    // Falling snow.
    var flakeMat = H.mat('#ffffff', { rough: .6, emissive: '#ffffff', ei: .45 });
    for (var fi = 0; fi < 70; fi++) {
      var flake = H.sph(g, 0.045 + Math.random() * 0.04,
        -9 + Math.random() * 18, 0.6 + Math.random() * 6.5, -6 + Math.random() * 12, flakeMat);
      flake.castShadow = false;
    }
  }

  window.WorldDefs.push({
    id: 'kyoto', name: 'Kyoto Garden', sub: 'Pagoda, pond and petals',
    sky: ['#8fc3e8', '#f7dcC0', '#5d8a72'], fog: ['#d8e8d8', 36, 82],
    sun: [0.5, 0.62, 0.3], sunColor: '#fff2cf', sunLight: '#fff3da', sunIntensity: 1.6,
    hemi: ['#d8ecff', '#5d7a55', 0.75],
    diffs: [
      { label: 'Torii colour', at: [-5.9, 3.6, -2.6] },
      { label: 'Pagoda tiers', at: [5.4, 5.6, -4.3] },
      { label: 'Cherry or green tree', at: [7.9, 2.6, 0.6] },
      { label: 'Bridge colour', at: [0.6, 1.25, 3.4] },
      { label: 'Black koi', at: [3.6, 0.25, 2.9] },
      { label: 'Tea house sign', at: [-1.4, 2.05, -3.85] },
      { label: 'Stone lantern light', at: [-4.3, 1.35, 0.4] },
      { label: 'Extra stone lantern', at: [-6.9, 1.35, 4.9] },
      { label: 'Umbrella colour', at: [4.9, 1.85, 5.6] },
      { label: 'Bamboo grove', at: [-8.55, 2.6, -4.45] }
    ],
    build: buildKyoto
  });
  window.WorldDefs.push({
    id: 'alpine', name: 'Alpine Village', sub: 'Chalets, church and ice lake',
    sky: ['#7fb2dd', '#dceefb', '#8aa8c4'], fog: ['#dceefb', 38, 86],
    sun: [0.45, 0.7, 0.35], sunColor: '#ffffff', sunLight: '#fff6e8', sunIntensity: 1.7,
    hemi: ['#e2f0ff', '#9aa8b8', 0.8],
    diffs: [
      { label: 'Church clock', at: [5.35, 3.25, -4.55] },
      { label: 'Cable car colour', at: [2.9, 4.7, -5.55] },
      { label: 'Snowman scarf', at: [-4.7, 1.66, 3.6] },
      { label: 'Deer antlers', at: [6.35, 2.35, 2.35] },
      { label: 'Chalet window light', at: [-5.15, 1.55, -3.05] },
      { label: 'Ski colour', at: [-2.5, 0.45, 1.5] },
      { label: 'Skater on the lake', at: [2.4, 0.95, 4.5] },
      { label: 'Chimney smoke', at: [-4.55, 4.1, -4.4] },
      { label: 'Village flag', at: [0.55, 2.75, 0.9] },
      { label: 'Snowy pine', at: [7.6, 3.1, -1.4] }
    ],
    build: buildAlpine
  });
})();
