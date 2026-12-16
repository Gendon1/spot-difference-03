// worlds-city.js — Neon Alley and Orbital Garden dioramas.
(function () {
  'use strict';
  window.WorldDefs = window.WorldDefs || [];

  function neonBuilding(H, g, x, z, w, h, d, wall, litRatio, seed) {
    var grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
    H.box(grp, w, h, d, 0, h / 2, 0, H.texMat('brick', wall, { rough: .92 }));
    H.box(grp, w + 0.24, 0.22, d + 0.24, 0, h + 0.1, 0, H.texMat('concrete', '#8a929c'));
    var cols = Math.max(2, Math.floor(w / 0.85));
    var rows = Math.max(2, Math.floor(h / 1.05));
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var lit = ((r * 7 + c * 3 + seed) % 10) / 10 < litRatio;
      H.windowPane(grp, 0.46, 0.6, -w / 2 + (c + 0.5) * (w / cols), 0.85 + r * 1.02, d / 2 + 0.02, lit);
    }
    // AC units and pipes.
    H.box(grp, 0.62, 0.48, 0.34, w / 2 - 0.5, h - 0.75, d / 2 + 0.2, H.texMat('metal', '#c8ccd2', { rough: .5, metal: .5 }));
    H.cyl(grp, 0.055, 0.055, h - 0.4, -w / 2 + 0.22, h / 2, d / 2 + 0.14, H.mat('#5d646e', { metal: .7, rough: .4 }), 10);
    return grp;
  }

  function buildNeon(scene, v, H) {
    var g = new THREE.Group(); scene.add(g);
    var street = H.groundDisc(g, 10.45, H.texMat('concrete', '#9aa2ae', { rough: .38, metal: .22, bump: .02 }), 0);
    street.material = new THREE.MeshStandardMaterial({
      map: H.buildTextures().concrete, bumpMap: H.buildTextures().concrete, bumpScale: .02,
      color: '#95a3b5', roughness: .16, metalness: .55 });
    // Wet reflective puddles with neon tint.
    [[-3.4, 3.8, 1.95, '#ff5e8a'], [2.8, 4.6, 2.3, '#37d5e8'], [6.3, 1.2, 1.55, '#ffd23e'],
     [-6.8, 0.8, 1.45, '#4ecdc4'], [0.2, 6.3, 1.6, '#b78bff'], [-5.9, 5.9, 1.25, '#ff8c42']].forEach(function (p, idx) {
      var puddle = new THREE.Mesh(new THREE.CircleGeometry(p[2], 36),
        new THREE.MeshStandardMaterial({
          color: idx === 0 && v === 1 ? '#37d5e8' : p[3], roughness: .04, metalness: .7,
          transparent: true, opacity: idx === 0 ? .82 : .58, emissive: idx === 0 && v === 1 ? '#37d5e8' : p[3], emissiveIntensity: idx === 0 ? 1.45 : .95 }));
      puddle.rotation.x = -Math.PI / 2;
      puddle.position.set(p[0], 0.035, p[1]);
      puddle.scale.set(1.35, 0.72, 1);
      puddle.receiveShadow = true;
      g.add(puddle);
    });
    // Road markings.
    for (var mi = 0; mi < 6; mi++) {
      H.box(g, 0.85, 0.02, 0.16, -6.5 + mi * 2.6, 0.03, 2.35,
        H.mat('#ffeec2', { rough: .5, emissive: '#ffe9a8', ei: .45 })).castShadow = false;
    }
    neonBuilding(H, g, -6.9, -4.9, 3.4, 6.4, 2.6, '#cbb3a4', 0.62, 2);
    neonBuilding(H, g, -2.7, -5.6, 3.6, 7.6, 2.8, '#b8a8c4', 0.7, 5);
    neonBuilding(H, g, 1.9, -5.9, 3.8, 8.4, 3.0, '#a8bccc', 0.66, 8);
    neonBuilding(H, g, 6.6, -5.2, 3.6, 6.9, 2.7, '#cbb09a', 0.74, 3);
    neonBuilding(H, g, -8.7, -0.9, 2.7, 5.2, 3.4, '#b3a3ad', 0.58, 7);
    neonBuilding(H, g, 8.8, -1.1, 2.7, 5.7, 3.4, '#a3b3c4', 0.66, 4);
    // Neon light strips washing the building bases + street lamps.
    [[-6.9, '#ff5e8a', -3.55], [-2.7, '#ffb347', -4.15], [1.9, '#b78bff', -4.35], [6.6, '#37e8d5', -3.8]].forEach(function (s) {
      var strip = H.box(g, 3.3, 0.14, 0.08, s[0], 0.32, s[2],
        H.mat(s[1], { emissive: s[1], ei: 1.6, rough: .4 }));
      strip.castShadow = false;
    });
    H.lampPost(g, -7.9, 4.4, true);
    H.lampPost(g, 8.1, 4.9, true);
    // Signs.
    var ramen = H.sign(g, v === 0 ? 'RAMEN' : 'UDON!', 0.85, 3.3, -4.55, 3.15, -3.55, '#2a0f22', '#ff5e8a', 0.12, true);
    ramen.rotation.z = 0;
    H.sign(g, 'HOTEL', 2.3, 0.72, 6.6, 5.15, -3.72, '#0d2a33', '#37e8d5', 0, true);
    var arrow = new THREE.Group(); arrow.position.set(6.6, 4.45, -3.68); g.add(arrow);
    var arrowMat = H.mat('#ffd23e', { emissive: '#ffd23e', ei: 1.25, rough: .4 });
    H.box(arrow, 1.5, 0.2, 0.09, 0, 0, 0, arrowMat);
    var arrowHead = H.cone(arrow, 0.34, 0.62, (v === 0 ? 1 : -1) * 0.98, 0, 0, arrowMat, 4);
    arrowHead.rotation.z = (v === 0 ? -1 : 1) * Math.PI / 2;
    arrowHead.scale.z = 0.35;
    H.sign(g, 'ARCADE', 2.0, 0.6, 1.9, 3.4, -4.32, '#1c1033', '#b78bff', 0, true);
    H.sign(g, 'BAR 24', 1.55, 0.52, -2.7, 4.35, -4.12, '#2a1a08', '#ffb347', 0, true);
    H.sign(g, v === 0 ? 'PLAY' : 'WIN!', 1.15, 0.95, 1.9, 1.75, -4.3, '#12233d', '#ffd23e', 0, true);
    H.sign(g, 'SUSHI', 1.9, 0.58, -6.9, 4.6, -3.55, '#0d2a33', '#37e8d5', 0, true);
    H.sign(g, 'KTV', 1.35, 0.62, -2.7, 2.5, -4.12, '#2a0f33', '#ff5ee1', 0, true);
    H.sign(g, '24H', 1.05, 0.62, 6.6, 2.35, -3.8, '#0d3318', '#4dff88', 0, true);
    H.sign(g, 'CAFE', 1.6, 0.55, 8.8, 3.6, 0.65, '#331a08', '#ffb347', -Math.PI / 2, true);
    var star = H.sph(g, 0.3, 1.9, 2.62, -4.28,
      H.mat(v === 0 ? '#ffd23e' : '#ff5e8a', { emissive: v === 0 ? '#ffd23e' : '#ff5e8a', ei: 1.3, rough: .4 }), 1, 1, 0.35);
    star.castShadow = false;
    // Moon: full vs crescent.
    var moon = H.sph(g, 0.85, 6.5, 7.5, -8.6,
      H.mat('#f6efdd', { emissive: '#fff2cf', ei: 1.15, rough: .7 }), 1, 1, 0.32);
    moon.castShadow = false;
    if (v === 1) {
      var shadowMoon = H.sph(g, 0.78, 6.85, 7.68, -8.45,
        new THREE.MeshBasicMaterial({ color: '#141c38' }), 1, 1, 0.3);
      shadowMoon.castShadow = false;
    }
    // Stars.
    var starMat = H.mat('#ffffff', { emissive: '#ffffff', ei: 1.4 });
    for (var si = 0; si < 60; si++) {
      var st = H.sph(g, 0.045 + Math.random() * 0.04,
        -10 + Math.random() * 20, 6.5 + Math.random() * 5, -10.5 + Math.random() * 3, starMat);
      st.castShadow = false;
    }
    // Vending machine.
    var vend = new THREE.Group(); vend.position.set(-6.6, 0, 1.9); vend.rotation.y = 0.5; g.add(vend);
    H.box(vend, 1.15, 2.05, 0.78, 0, 1.03, 0, H.mat('#e01e4e', { rough: .35, metal: .3, emissive: '#e01e4e', ei: .22 }));
    H.box(vend, 0.78, 1.35, 0.06, -0.1, 1.28, 0.42, H.mat('#eaf7ff', { rough: .1, metal: .5, emissive: '#bfe8ff', ei: .95 }));
    var drinkColors = ['#e2543e', '#f2c14e', '#37b24d', '#3d9ccb', '#e86a92', '#f08c2e'];
    for (var dr = 0; dr < 3; dr++) for (var dc = 0; dc < 3; dc++) {
      var drinkColor = dr === 1 && dc === 1 && v === 1 ? '#7a4a8c' : drinkColors[(dr * 3 + dc) % 6];
      H.cyl(vend, 0.09, 0.09, 0.3, -0.36 + dc * 0.26, 0.82 + dr * 0.44, 0.47,
        H.mat(drinkColor, { rough: .3, metal: .45, emissive: drinkColor, ei: .3 }), 14);
    }
    H.box(vend, 0.72, 0.34, 0.06, -0.1, 0.32, 0.42, H.mat('#2e343c', { rough: .5, metal: .5 }));
    H.sign(vend, 'DRINK', 0.95, 0.3, 0, 2.22, 0.2, '#2a0f22', '#ff8fab', 0, true);
    // Scooter.
    var scooter = new THREE.Group(); scooter.position.set(0.4, 0, 3.1); scooter.rotation.y = -0.65; g.add(scooter);
    var scooterColor = v === 0 ? '#ff3b30' : '#12c2d4';
    var scooterMat = H.mat(scooterColor, { rough: .28, metal: .35, emissive: scooterColor, ei: .32 });
    H.sph(scooter, 0.52, -0.55, 0.62, 0, scooterMat, 1.35, 0.78, 0.72);
    H.box(scooter, 1.15, 0.16, 0.52, 0.12, 0.42, 0, scooterMat);
    var shield = H.sph(scooter, 0.5, 0.78, 0.95, 0, scooterMat, 0.62, 1.15, 0.78);
    shield.rotation.z = -0.28;
    H.box(scooter, 0.85, 0.18, 0.5, -0.42, 1.08, 0, H.mat('#3a2e28', { rough: .75 }));
    H.cyl(scooter, 0.045, 0.045, 0.95, 0.72, 1.62, 0, H.mat('#8a929c', { metal: .8, rough: .3 }), 10).rotation.x = Math.PI / 2;
    H.sph(scooter, 0.14, 1.02, 1.32, 0, H.mat('#ffe9a8', { emissive: '#ffc95e', ei: 1.5 }));
    [[0.82], [-0.82]].forEach(function (p) {
      var wheel = H.cyl(scooter, 0.34, 0.34, 0.17, p[0], 0.34, 0, H.mat('#22262e', { rough: .9 }), 24);
      wheel.rotation.x = Math.PI / 2;
      var hub = H.cyl(scooter, 0.15, 0.15, 0.19, p[0], 0.34, 0, H.mat('#c8ccd2', { metal: .85, rough: .28 }), 18);
      hub.rotation.x = Math.PI / 2;
    });
    H.box(scooter, 0.55, 0.45, 0.55, -1.18, 1.05, 0, H.mat('#f2c14e', { rough: .55 }));
    // Cat on a crate.
    if (v === 0) {
      var cat = new THREE.Group(); cat.position.set(5.1, 0.78, 1.7); cat.rotation.y = -0.7; g.add(cat);
      H.box(g, 0.95, 0.78, 0.95, 5.1, 0.39, 1.7, H.texMat('wood', '#9c6a3e'), 0.3);
      var catMat = H.mat('#fff6e8', { rough: .85, emissive: '#fff1dd', ei: .28 });
      H.sph(cat, 0.34, 0, 0.3, 0, catMat, 1, 1.12, 0.88);
      H.sph(cat, 0.25, 0, 0.82, 0.05, catMat);
      H.cone(cat, 0.1, 0.24, -0.15, 1.08, 0.03, catMat, 10);
      H.cone(cat, 0.1, 0.24, 0.15, 1.08, 0.03, catMat, 10);
      H.sph(cat, 0.04, -0.09, 0.86, 0.27, H.mat('#2e7d5b', { emissive: '#2e9e6b', ei: .8 }));
      H.sph(cat, 0.04, 0.09, 0.86, 0.27, H.mat('#2e7d5b', { emissive: '#2e9e6b', ei: .8 }));
      var catTail = H.cyl(cat, 0.045, 0.06, 0.85, 0.36, 0.42, -0.12, H.mat('#f08c2e', { rough: .85, emissive: '#f08c2e', ei: .3 }), 10);
      catTail.rotation.z = -0.55;
      H.sph(cat, 0.19, -0.2, 0.62, 0.24, H.mat('#f08c2e', { rough: .85, emissive: '#f08c2e', ei: .3 }), 1, 0.8, 0.5);
      H.torus(cat, 0.2, 0.045, 0, 0.68, 0.05, H.mat('#ff3b6e', { rough: .6, emissive: '#ff3b6e', ei: .7 }), Math.PI / 2.4);
    } else {
      H.box(g, 0.95, 0.78, 0.95, 5.1, 0.39, 1.7, H.texMat('wood', '#9c6a3e'), 0.3);
    }
    // Lantern string across the alley.
    var lanternColors = ['#ff5e8a', '#ffd23e', '#37e8d5', '#b78bff', '#ff8c42'];
    var lanternCount = v === 0 ? 8 : 6;
    for (var li = 0; li < lanternCount; li++) {
      var lt = li / 7, lx = -6.8 + lt * 13.6, ly = 5.1 - Math.sin(lt * Math.PI) * 0.7;
      var halo = H.sph(g, 0.52, lx, ly, -1.7,
        H.mat(lanternColors[li % 5], { rough: 1, emissive: lanternColors[li % 5], ei: 1.2, opacity: .16 }), 1, 0.9, 1);
      halo.castShadow = false;
      var lamp = H.sph(g, 0.34, lx, ly, -1.7,
        H.mat(lanternColors[li % 5], { rough: .5, emissive: lanternColors[li % 5], ei: 1.5 }), 1, 0.9, 1);
      lamp.castShadow = false;
      H.cyl(g, 0.11, 0.11, 0.1, lx, ly + 0.3, -1.7, H.mat('#3a2e28', { rough: .6 }), 12);
    }
    // Crates, bins, bike, steam.
    H.box(g, 0.9, 0.9, 0.9, -4.9, 0.45, 3.9, H.texMat('wood', '#a97c50'), 0.4);
    H.box(g, 0.72, 0.72, 0.72, -4.75, 1.26, 3.85, H.texMat('wood', '#b98a5c'), -0.25);
    H.cyl(g, 0.42, 0.36, 1.0, 7.6, 0.5, 3.6, H.texMat('metal', '#7d9b8a', { rough: .5, metal: .55 }), 20);
    H.cyl(g, 0.46, 0.46, 0.1, 7.6, 1.05, 3.6, H.mat('#5d7a6a', { rough: .5, metal: .5 }), 20);
    var bike = new THREE.Group(); bike.position.set(-2.9, 0, 4.9); bike.rotation.y = 0.9; g.add(bike);
    [-0.62, 0.62].forEach(function (xo) {
      H.torus(bike, 0.42, 0.035, xo, 0.42, 0, H.mat('#2e343c', { metal: .7, rough: .4 }));
      H.cyl(bike, 0.05, 0.05, 0.08, xo, 0.42, 0, H.mat('#c8ccd2', { metal: .85, rough: .3 }), 12).rotation.x = Math.PI / 2;
    });
    var frameMat = H.mat('#22d3ee', { rough: .32, metal: .5, emissive: '#22d3ee', ei: .5 });
    var tube1 = H.cyl(bike, 0.035, 0.035, 1.15, 0.05, 0.78, 0, frameMat, 10); tube1.rotation.z = Math.PI / 2.25;
    var tube2 = H.cyl(bike, 0.035, 0.035, 0.95, -0.28, 0.72, 0, frameMat, 10); tube2.rotation.z = -0.85;
    H.box(bike, 0.42, 0.09, 0.24, -0.48, 1.12, 0, H.mat('#5d4028', { rough: .8 }));
    H.cyl(bike, 0.03, 0.03, 0.62, 0.62, 1.12, 0, H.mat('#8a929c', { metal: .8, rough: .3 }), 8).rotation.x = Math.PI / 2;
    for (var sti = 0; sti < 5; sti++) {
      var steam = H.sph(g, 0.34 + sti * 0.14, 3.9 + sti * 0.24, 0.5 + sti * 0.5, 0.9,
        H.mat('#eaf3fb', { rough: 1, opacity: .42 - sti * 0.05, emissive: '#dfe9f2', ei: .45 }), 1.25, 0.75, 1);
      steam.castShadow = false;
    }
    // Rain streaks.
    var rainMat = new THREE.LineBasicMaterial({ color: 0xbfe0f2, transparent: true, opacity: 0.55 });
    var rainPts = [];
    for (var rai = 0; rai < 130; rai++) {
      var rx = -10 + Math.random() * 20, ry = 1 + Math.random() * 8, rz = -6 + Math.random() * 12;
      rainPts.push(new THREE.Vector3(rx, ry, rz), new THREE.Vector3(rx - 0.09, ry - 0.55, rz));
    }
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(rainPts), rainMat));
  }

  function buildOrbital(scene, v, H) {
    var g = new THREE.Group(); scene.add(g);
    // Lunar regolith disc.
    H.groundDisc(g, 10.45, H.texMat('rock', '#c2c8d2', { rough: .96, bump: .09 }), 0);
    for (var ci = 0; ci < 9; ci++) {
      var crater = H.torus(g, 0.5 + (ci % 3) * 0.28, 0.13,
        -8 + (ci * 2.13) % 16, 0.06, -5.5 + (ci * 1.71) % 11,
        H.texMat('rock', '#aeb6c2', { rough: .96 }), Math.PI / 2);
      crater.scale.y = 1; crater.castShadow = false;
    }
    H.rock(g, -8.3, 0.35, -3.8, 1.1); H.rock(g, 8.5, 0.3, -4.4, 0.95);
    H.rock(g, 7.9, 0.22, 4.9, 0.7); H.rock(g, -8.8, 0.2, 3.4, 0.65);
    // Earth in the sky.
    var earth = new THREE.Group(); earth.position.set(v === 0 ? -7.0 : -5.8, 7.1, -10.5); g.add(earth);
    H.sph(earth, 1.55, 0, 0, 0, H.mat('#2a6ec9', { rough: .42, emissive: '#1d4c8f', ei: .5 }), 1, 1, 0.55).castShadow = false;
    [[-0.5, 0.45, 0.62], [0.55, 0.2, 0.5], [0.1, -0.65, 0.55], [-0.75, -0.35, 0.42]].forEach(function (p) {
      H.sph(earth, p[2], p[0], p[1], 0.72, H.mat('#4e9e57', { rough: .7, emissive: '#2e7d4a', ei: .4 }), 1.25, 0.8, 0.32).castShadow = false;
    });
    [[-0.3, 0.85], [0.75, -0.5], [-0.9, 0.05]].forEach(function (p) {
      H.sph(earth, 0.42, p[0], p[1], 0.8, H.mat('#ffffff', { rough: .8, emissive: '#ffffff', ei: .55, opacity: .9 }), 1.5, 0.5, 0.3).castShadow = false;
    });
    var starMat = H.mat('#ffffff', { emissive: '#ffffff', ei: 1.5 });
    var starCount = v === 0 ? 120 : 38;
    for (var si = 0; si < starCount; si++) {
      var st = H.sph(g, 0.06 + Math.random() * 0.065,
        -12 + Math.random() * 24, 4.2 + Math.random() * 5.2, -12 + Math.random() * 4, starMat);
      st.castShadow = false;
    }
    // Main habitat dome with greenhouse.
    var domeBase = H.cyl(g, 3.1, 3.35, 0.55, -2.6, 0.28, -2.2, H.texMat('metal', '#d6dde6', { rough: .42, metal: .55 }), 40);
    domeBase.castShadow = true;
    var glassDome = new THREE.Mesh(new THREE.SphereGeometry(2.95, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({
        color: '#bfe3f2', roughness: .08, metalness: .25, transparent: true, opacity: .34,
        emissive: '#9fd8e8', emissiveIntensity: .18, side: THREE.DoubleSide }));
    glassDome.position.set(-2.6, 0.55, -2.2); g.add(glassDome);
    for (var rib = 0; rib < 6; rib++) {
      var ribMesh = H.torus(g, 2.96, 0.045, -2.6, 0.55, -2.2,
        H.mat('#e8eef4', { rough: .35, metal: .7 }), 0, rib * Math.PI / 6);
      ribMesh.scale.y = 1;
    }
    H.torus(g, 2.96, 0.05, -2.6, 0.58, -2.2, H.mat('#e8eef4', { rough: .35, metal: .7 }), Math.PI / 2);
    // Inside the dome: tree, crops, habitat module.
    H.tree(g, -3.7, -2.9, 0.92, v === 0 ? 'leaves' : 'blossom');
    for (var cropRow = 0; cropRow < 3; cropRow++) {
      H.box(g, 1.9, 0.32, 0.5, -1.35, 0.72, -3.35 + cropRow * 0.72, H.texMat('metal', '#c8ccd2', { rough: .5, metal: .5 }));
      for (var crop = 0; crop < 5; crop++) {
        H.sph(g, 0.17, -2.05 + crop * 0.36, 1.02, -3.35 + cropRow * 0.72,
          H.mat(cropRow === 1 ? '#e86a92' : '#4ec96e', { rough: .7, emissive: cropRow === 1 ? '#e86a92' : '#37b24d', ei: .3 }),
          1, 0.82, 1);
      }
    }
    H.cyl(g, 0.85, 0.85, 2.3, -3.15, 1.35, -0.55, H.texMat('metal', '#eef2f6', { rough: .38, metal: .55 }), 28).rotation.z = Math.PI / 2;
    H.windowPane(g, 0.42, 0.42, -3.15, 1.5, 0.32, true);
    // Station ring on supports.
    var ring = new THREE.Group(); ring.position.set(3.9, 4.6, -4.6); ring.rotation.set(0.5, -0.35, 0.18); g.add(ring);
    H.torus(ring, 2.35, 0.34, 0, 0, 0, H.texMat('metal', '#eef2f6', { rough: .36, metal: .6 }));
    H.torus(ring, 2.35, 0.13, 0, 0, 0.3, H.mat('#e8862e', { rough: .45, metal: .4, emissive: '#e8862e', ei: .3 }));
    for (var spoke = 0; spoke < 4; spoke++) {
      var spokeMesh = H.cyl(ring, 0.09, 0.09, 2.25, 0, 0, 0, H.mat('#c8ccd2', { metal: .75, rough: .35 }), 10);
      spokeMesh.rotation.z = spoke * Math.PI / 4 + 0.4;
      spokeMesh.rotation.y = Math.PI / 2;
      spokeMesh.rotation.order = 'YXZ';
    }
    H.sph(ring, 0.62, 0, 0, 0, H.texMat('metal', '#dfe7ee', { rough: .38, metal: .6 }));
    var ringLights = v === 0 ? 12 : 7;
    for (var rl = 0; rl < ringLights; rl++) {
      var la = rl / 12 * Math.PI * 2;
      var bulb = H.sph(ring, 0.11, Math.cos(la) * 2.35, Math.sin(la) * 2.35, 0.38,
        H.mat('#7df2c9', { emissive: '#37e8a5', ei: 1.6, rough: .3 }));
      bulb.castShadow = false;
    }
    H.cyl(g, 0.16, 0.22, 3.4, 3.1, 1.7, -4.2, H.mat('#aebac6', { metal: .7, rough: .4 }), 14).rotation.z = 0.24;
    H.cyl(g, 0.16, 0.22, 3.4, 4.8, 1.7, -5.0, H.mat('#aebac6', { metal: .7, rough: .4 }), 14).rotation.z = -0.24;
    // Solar panel wings.
    function solarWing(x, z, ry, panels) {
      var grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp);
      H.cyl(grp, 0.11, 0.15, 1.7, 0, 0.85, 0, H.mat('#aebac6', { metal: .75, rough: .35 }), 12);
      for (var pi = 0; pi < panels; pi++) {
        var panel = H.box(grp, 1.55, 0.07, 1.05, -1.65 + pi * 1.65, 1.95, 0,
          new THREE.MeshStandardMaterial({
            map: H.buildTextures().solar, roughness: .22, metalness: .55,
            emissive: '#1d4c8f', emissiveIntensity: .28 }));
        panel.rotation.x = -0.42;
        H.box(grp, 1.62, 0.05, 1.12, -1.65 + pi * 1.65, 1.9, -0.03, H.mat('#c8ccd2', { metal: .75, rough: .35 })).rotation.x = -0.42;
      }
      return grp;
    }
    solarWing(-7.6, 2.6, 0.5, v === 0 ? 3 : 2);
    solarWing(7.8, 0.9, -0.6, 3);
    // Rocket on pad.
    var rocket = new THREE.Group(); rocket.position.set(5.9, 0, 3.9); g.add(rocket);
    H.cyl(rocket, 1.05, 1.2, 0.32, 0, 0.16, 0, H.texMat('concrete', '#aeb6c2'), 28);
    H.cyl(rocket, 0.52, 0.58, 2.7, 0, 1.85, 0, H.mat('#f2f4f6', { rough: .32, metal: .45 }), 28);
    H.cyl(rocket, 0.54, 0.56, 0.5, 0, 1.05, 0, H.mat(v === 0 ? '#e2543e' : '#2277bb', { rough: .4, metal: .35 }), 28);
    H.cone(rocket, 0.52, 1.05, 0, 3.72, 0, H.mat(v === 0 ? '#e2543e' : '#2277bb', { rough: .4, metal: .35 }), 28);
    H.sph(rocket, 0.17, 0, 2.72, 0.5, H.mat('#9fd8e8', { rough: .12, metal: .55, emissive: '#bfe8ff', ei: .5 }));
    H.torus(rocket, 0.18, 0.04, 0, 2.72, 0.52, H.mat('#c8ccd2', { metal: .8, rough: .3 }));
    for (var fin = 0; fin < 3; fin++) {
      var fa = fin / 3 * Math.PI * 2;
      var finMesh = H.box(rocket, 0.09, 0.95, 0.62, Math.cos(fa) * 0.62, 0.78, Math.sin(fa) * 0.62,
        H.mat(v === 0 ? '#e2543e' : '#2277bb', { rough: .45, metal: .3 }));
      finMesh.rotation.y = -fa + Math.PI / 2;
      finMesh.rotation.z = Math.cos(fa) * 0.28;
    }
    H.sign(rocket, 'ATLAS-3', 0.92, 0.3, 0, 2.15, 0.57, '#173d5c', '#ffffff', 0);
    // Astronaut with flag.
    var astro = new THREE.Group(); astro.position.set(0.9, 0, 3.2); astro.rotation.y = 0.55; g.add(astro);
    var suit = H.mat('#f2f4f6', { rough: .5, metal: .18 });
    H.cyl(astro, 0.3, 0.36, 0.85, 0, 1.05, 0, suit, 20);
    H.box(astro, 0.52, 0.68, 0.3, 0, 1.18, -0.38, H.texMat('metal', '#dfe7ee', { rough: .45, metal: .5 }));
    H.sph(astro, 0.34, 0, 1.82, 0, suit);
    var visor = H.sph(astro, 0.27, 0, 1.84, 0.14, H.mat('#e8a83c', { rough: .12, metal: .85, emissive: '#c97a1e', ei: .45 }), 1, 0.88, 0.72);
    visor.castShadow = false;
    H.box(astro, 0.4, 0.3, 0.07, 0, 1.22, 0.34, H.mat('#33526e', { rough: .4, metal: .4 }));
    H.sph(astro, 0.05, -0.1, 1.28, 0.39, H.mat('#e2543e', { emissive: '#e2543e', ei: 1.1 }));
    H.sph(astro, 0.05, 0.1, 1.28, 0.39, H.mat('#37e8a5', { emissive: '#37e8a5', ei: 1.1 }));
    [[-0.2], [0.2]].forEach(function (p) {
      H.cyl(astro, 0.13, 0.15, 0.72, p[0], 0.42, 0, suit, 14);
      H.box(astro, 0.26, 0.14, 0.42, p[0], 0.07, 0.07, H.mat('#8a929c', { rough: .6, metal: .4 }));
    });
    var armWave = H.cyl(astro, 0.1, 0.12, 0.72, 0.48, 1.5, 0, suit, 12); armWave.rotation.z = -2.35;
    var armHold = H.cyl(astro, 0.1, 0.12, 0.68, -0.46, 1.12, 0.12, suit, 12); armHold.rotation.z = 0.75;
    H.flagPole(g, 0.05, 0, 4.15, 1.85, v === 0 ? '#e2543e' : '#37b24d', 1);
    // Rover.
    if (v === 0) {
      var rover = new THREE.Group(); rover.position.set(-5.4, 0, 5.3); rover.rotation.y = 0.75; g.add(rover);
      H.box(rover, 1.65, 0.55, 1.05, 0, 0.78, 0, H.texMat('metal', '#e8c84a', { rough: .45, metal: .5 }));
      H.box(rover, 1.25, 0.09, 0.9, 0, 1.12, 0,
        new THREE.MeshStandardMaterial({ map: H.buildTextures().solar, roughness: .25, metalness: .55, emissive: '#1d4c8f', emissiveIntensity: .3 }));
      H.cyl(rover, 0.05, 0.05, 0.95, 0.62, 1.55, 0, H.mat('#aebac6', { metal: .75, rough: .35 }), 10);
      H.box(rover, 0.42, 0.26, 0.3, 0.62, 2.08, 0, H.mat('#f2f4f6', { rough: .4, metal: .4 }));
      H.sph(rover, 0.07, 0.72, 2.1, 0.17, H.mat('#14202c', { rough: .25, emissive: '#37e8d5', ei: .8 }));
      H.sph(rover, 0.07, 0.72, 2.1, -0.17, H.mat('#14202c', { rough: .25, emissive: '#37e8d5', ei: .8 }));
      [[-0.68, 0.62], [0, 0.68], [0.68, 0.62], [-0.68, -0.62], [0, -0.68], [0.68, -0.62]].forEach(function (p) {
        var wheel = H.cyl(rover, 0.3, 0.3, 0.17, p[0], 0.3, p[1], H.mat('#3a3f47', { rough: .85 }), 20);
        wheel.rotation.x = Math.PI / 2;
        var leg = H.cyl(rover, 0.04, 0.04, 0.72, p[0] * 0.82, 0.62, p[1] * 0.85, H.mat('#aebac6', { metal: .75, rough: .35 }), 8);
        leg.rotation.x = p[1] > 0 ? 0.5 : -0.5;
      });
    }
    // Comms dish + antenna beacon.
    var dish = new THREE.Group(); dish.position.set(8.3, 0, -1.9); g.add(dish);
    H.cyl(dish, 0.14, 0.2, 1.7, 0, 0.85, 0, H.mat('#aebac6', { metal: .75, rough: .35 }), 14);
    var dishMesh = new THREE.Mesh(new THREE.SphereGeometry(1.15, 28, 14, 0, Math.PI * 2, 0, Math.PI / 3.1),
      new THREE.MeshStandardMaterial({ color: '#eef2f6', roughness: .35, metalness: .55, side: THREE.DoubleSide }));
    dishMesh.position.set(0, 1.95, 0);
    dishMesh.rotation.set(v === 0 ? 2.25 : 1.55, 0, v === 0 ? -0.5 : 0.65);
    dishMesh.castShadow = true;
    dish.add(dishMesh);
    H.sph(dish, 0.11, v === 0 ? -0.42 : 0.5, 2.35, 0.3, H.mat('#e2543e', { emissive: '#e2543e', ei: 1.2 }));
    var beacon = H.sph(g, 0.14, -2.6, 3.85, -2.2,
      H.mat(v === 0 ? '#e2543e' : '#37e8a5', { emissive: v === 0 ? '#e2543e' : '#37e8a5', ei: 1.7, rough: .3 }));
    beacon.castShadow = false;
    H.cyl(g, 0.035, 0.05, 0.55, -2.6, 3.55, -2.2, H.mat('#aebac6', { metal: .75, rough: .35 }), 10);
    // Crates + oxygen tanks + walkway lights.
    H.box(g, 0.85, 0.65, 0.85, 2.9, 0.33, 1.6, H.texMat('metal', '#c8d2dc', { rough: .5, metal: .5 }), 0.35);
    H.box(g, 0.68, 0.52, 0.68, 2.85, 0.92, 1.55, H.mat('#e8862e', { rough: .55, metal: .3 }), -0.2);
    [[-0.6, 0.6], [0.05, 0.45], [0.7, 0.62]].forEach(function (p, idx) {
      H.cyl(g, 0.3, 0.3, 1.25, p[0], 0.63, p[1] - 1.6,
        H.mat(['#37b8c9', '#e8eef4', '#e8862e'][idx], { rough: .35, metal: .55 }), 20);
      H.sph(g, 0.3, p[0], 1.26, p[1] - 1.6, H.mat(['#37b8c9', '#e8eef4', '#e8862e'][idx], { rough: .35, metal: .55 }), 1, 0.55, 1);
    });
    for (var wi = 0; wi < 6; wi++) {
      var wl = H.sph(g, 0.09, -1.8 + wi * 0.95, 0.22, 2.05,
        H.mat('#7df2c9', { emissive: '#37e8a5', ei: 1.5, rough: .3 }));
      wl.castShadow = false;
      H.cyl(g, 0.035, 0.045, 0.24, -1.8 + wi * 0.95, 0.1, 2.05, H.mat('#5d646e', { metal: .7, rough: .4 }), 8);
    }
  }

  window.WorldDefs.push({
    id: 'neon', name: 'Neon Alley', sub: 'Rain, ramen and neon signs',
    sky: ['#16204d', '#3d3878', '#0d1330'], fog: ['#232c5c', 32, 78],
    sun: [0.55, 0.75, -0.3], sunColor: '#dfe9ff', sunLight: '#c4d6ff', sunIntensity: 1.05,
    hemi: ['#7d8fd0', '#3a3048', 0.88],
    diffs: [
      { label: 'Ramen sign', at: [-4.55, 3.15, -3.55] },
      { label: 'Hotel arrow', at: [6.6, 4.45, -3.68] },
      { label: 'Moon phase', at: [6.5, 7.5, -8.6] },
      { label: 'Scooter colour', at: [0.4, 0.85, 3.1] },
      { label: 'Arcade star', at: [1.9, 2.62, -4.28] },
      { label: 'Cat on the crate', at: [5.1, 1.55, 1.7] },
      { label: 'Lantern string', at: [6.8, 5.05, -1.7] },
      { label: 'Vending drink', at: [-6.45, 1.28, 2.25] },
      { label: 'Neon puddle', at: [-3.4, 0.2, 3.8] },
      { label: 'Play sign', at: [1.9, 1.75, -4.3] }
    ],
    build: buildNeon
  });
  window.WorldDefs.push({
    id: 'orbital', name: 'Orbital Garden', sub: 'A greenhouse among the stars',
    sky: ['#060a1e', '#16224d', '#04060f'], fog: ['#101736', 40, 95],
    sun: [0.7, 0.62, 0.35], sunColor: '#ffffff', sunLight: '#ffffff', sunIntensity: 1.85,
    hemi: ['#8fb8dd', '#3a4258', 0.55],
    diffs: [
      { label: 'Dome tree', at: [-3.7, 2.3, -2.9] },
      { label: 'Station ring lights', at: [3.9, 6.4, -4.2] },
      { label: 'Solar panels', at: [-7.6, 2.0, 2.6] },
      { label: 'Rocket colours', at: [5.9, 2.6, 3.9] },
      { label: 'Astronaut flag', at: [0.42, 1.72, 4.15] },
      { label: 'Moon rover', at: [-5.4, 1.05, 5.3] },
      { label: 'Comms dish', at: [8.3, 2.1, -1.9] },
      { label: 'Dome beacon', at: [-2.6, 3.85, -2.2] },
      { label: 'Earth position', at: [-6.4, 7.1, -10.5] },
      { label: 'Star field', at: [4.5, 7.4, -11] }
    ],
    build: buildOrbital
  });
})();
