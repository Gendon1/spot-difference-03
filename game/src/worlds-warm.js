// worlds-warm.js — Desert Bazaar and Savanna Dusk dioramas.
(function () {
  'use strict';
  window.WorldDefs = window.WorldDefs || [];

  function palm(H, g, x, z, s, dates) {
    var grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
    var lean = 0.16;
    for (var i = 0; i < 5; i++) {
      var seg = H.cyl(grp, (0.17 - i * 0.018) * s, (0.2 - i * 0.018) * s, 0.85 * s,
        Math.sin(lean) * i * 0.8 * s, (0.42 + i * 0.8) * s, 0, H.texMat('wood', '#a97c50', { rough: .95 }), 12);
      seg.rotation.z = -lean;
    }
    var topX = Math.sin(lean) * 4.1 * s, topY = 4.35 * s;
    var frondMat = H.texMat('leaves', '#e2ffc9', { rough: .9 });
    for (var f = 0; f < 9; f++) {
      var a = f / 9 * Math.PI * 2;
      var frond = H.box(grp, 2.1 * s, 0.045, 0.34 * s,
        topX + Math.cos(a) * 0.95 * s, topY + 0.22 * s, Math.sin(a) * 0.95 * s, frondMat);
      frond.rotation.y = -a;
      frond.rotation.z = Math.cos(a) * -0.42;
      frond.rotation.x = Math.sin(a) * 0.42;
    }
    H.sph(grp, 0.3 * s, topX, topY, 0, H.texMat('wood', '#8a6844'));
    if (dates) {
      for (var d = 0; d < 12; d++) {
        H.sph(grp, 0.09 * s, topX + Math.cos(d * 2.4) * 0.3 * s,
          topY - 0.28 * s - (d % 4) * 0.14 * s, Math.sin(d * 2.4) * 0.3 * s,
          H.mat('#e8862e', { rough: .55, emissive: '#e8862e', ei: .25 }));
      }
    }
    return grp;
  }

  function marketStall(H, g, x, z, ry, awningColor, goods) {
    var grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp);
    H.box(grp, 2.3, 0.85, 1.15, 0, 0.55, 0, H.texMat('wood', '#9c6a3e'));
    H.box(grp, 2.45, 0.1, 1.3, 0, 1.02, 0, H.texMat('wood', '#c9a06b'));
    [[-1.05, -0.5], [1.05, -0.5], [-1.05, 0.5], [1.05, 0.5]].forEach(function (p) {
      H.cyl(grp, 0.05, 0.06, 2.15, p[0], 1.08, p[1], H.texMat('wood', '#6e4a2a'), 10);
    });
    var awning = H.roof(grp, 2.85, 0.62, 1.85, 0, 2.12, 0,
      new THREE.MeshStandardMaterial({
        color: awningColor, roughness: .85, bumpMap: H.buildTextures().fabric, bumpScale: .02,
        emissive: new THREE.Color(awningColor), emissiveIntensity: .2 }));
    awning.rotation.y = Math.PI / 2;
    // Striped valance.
    for (var sIdx = 0; sIdx < 8; sIdx++) {
      H.box(grp, 0.32, 0.34, 0.045, -1.22 + sIdx * 0.35, 2.02, 0.94,
        H.mat(sIdx % 2 ? '#f6efdd' : awningColor, { rough: .85 }));
    }
    goods.forEach(function (pile, idx) {
      var px = -0.78 + idx * 0.78;
      H.cyl(grp, 0.38, 0.26, 0.26, px, 1.2, 0.08, H.texMat('wood', '#8a6844'), 16);
      H.cone(grp, 0.37, 0.58, px, 1.62, 0.08, H.mat(pile, { rough: .92, emissive: pile, ei: .32 }), 18);
      H.sph(grp, 0.09, px, 1.94, 0.08, H.mat(pile, { rough: .9, emissive: pile, ei: .4 })).castShadow = false;
    });
    return grp;
  }

  function buildDesert(scene, v, H) {
    var g = new THREE.Group(); scene.add(g);
    H.groundDisc(g, 10.45, H.texMat('sand', '#eebd6d', { rough: .96 }), 0);
    // Dunes.
    [[-8.6, -7.8, 4.6, 2.2], [8.4, -8.2, 5.0, 2.6], [0.5, -9.6, 4.4, 2.0], [-9.4, -2.5, 3.4, 1.5]].forEach(function (d, di) {
      var dune = H.sph(g, d[2], d[0], -d[2] + d[3], d[1],
        H.texMat('sand', di % 2 ? '#e5ad55' : '#f4c978', { rough: .96 }), 1.25, 1, 0.8);
      dune.castShadow = false;
    });
    // Mosque with dome and minaret.
    var mosque = new THREE.Group(); mosque.position.set(5.5, 0, -4.6); mosque.rotation.y = -0.3; g.add(mosque);
    H.box(mosque, 3.6, 2.1, 3.0, 0, 1.05, 0, H.mat('#f9ecd2', { rough: .85 }));
    H.box(mosque, 3.85, 0.28, 3.25, 0, 2.22, 0, H.texMat('stone', '#c9a86a'));
    H.box(mosque, 3.7, 0.3, 3.1, 0, 0.16, 0, H.mat('#0e9594', { rough: .6, emissive: '#0e9594', ei: .25 }));
    var dome = H.sph(mosque, 1.6, 0, 2.98, 0,
      H.mat(v === 0 ? '#06b6b4' : '#e8a90c', { rough: .28, metal: .5, emissive: v === 0 ? '#06b6b4' : '#e8a90c', ei: .38 }), 1, 0.92, 1);
    dome.castShadow = true;
    H.cyl(mosque, 0.05, 0.07, 0.8, 0, 4.62, 0, H.mat('#e8c84a', { metal: .9, rough: .25 }), 10);
    H.sph(mosque, 0.13, 0, 5.08, 0, H.mat('#e8c84a', { metal: .9, rough: .22, emissive: '#c9a227', ei: .5 }));
    var crescent = H.torus(mosque, 0.24, 0.055, 0.07, 5.42, 0, H.mat('#e8c84a', { metal: .9, rough: .22, emissive: '#c9a227', ei: .55 }));
    crescent.rotation.z = 0.7;
    [-1.15, 0, 1.15].forEach(function (x) {
      H.windowPane(mosque, 0.52, 0.95, x, 1.15, 1.52, true);
      var arch = H.torus(mosque, 0.34, 0.07, x, 1.72, 1.53, H.texMat('stone', '#d8c8a8'));
      arch.scale.y = 1.15;
    });
    H.cyl(mosque, 0.34, 0.44, 4.6, 2.55, 2.3, -0.7, H.mat('#f9ecd2', { rough: .85 }), 20);
    H.cyl(mosque, 0.58, 0.58, 0.18, 2.55, 3.85, -0.7, H.texMat('stone', '#c9a86a'), 20);
    H.cone(mosque, 0.56, 1.1, 2.55, 4.97, -0.7,
      H.mat(v === 0 ? '#e8a90c' : '#06b6b4', { rough: .35, metal: .4, emissive: v === 0 ? '#e8a90c' : '#06b6b4', ei: .35 }), 20);
    H.sph(mosque, 0.1, 2.55, 5.58, -0.7, H.mat('#e8c84a', { metal: .9, rough: .22, emissive: '#c9a227', ei: .5 }));
    // Tents.
    function tent(x, z, ry, stripe) {
      var grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(grp);
      H.cyl(grp, 1.55, 1.75, 1.05, 0, 0.52, 0, H.texMat('fabric', '#f9e8c4', { rough: .92 }), 24);
      H.cone(grp, 1.95, 1.55, 0, 1.82, 0,
        new THREE.MeshStandardMaterial({
          color: stripe, roughness: .85, bumpMap: H.buildTextures().fabric, bumpScale: .025,
          emissive: new THREE.Color(stripe), emissiveIntensity: .22 }), 24);
      // Bold striped skirt around the tent wall.
      for (var sk = 0; sk < 16; sk++) {
        var ska = sk / 16 * Math.PI * 2;
        var skirt = H.box(grp, 0.62, 0.42, 0.05, Math.cos(ska) * 1.72, 0.24, Math.sin(ska) * 1.72,
          H.mat(sk % 2 ? '#f9e8c4' : stripe, { rough: .88, emissive: sk % 2 ? '#f9e8c4' : stripe, ei: .14 }));
        skirt.rotation.y = -ska + Math.PI / 2;
      }
      H.torus(grp, 1.62, 0.07, 0, 1.06, 0, H.mat('#e8a90c', { rough: .5, metal: .4, emissive: '#e8a90c', ei: .3 }), Math.PI / 2);
      H.box(grp, 0.72, 0.95, 0.08, 0, 0.48, 1.68, H.mat('#4a3520', { rough: .9 }));
      H.flagPole(grp, 0, 2.5, 0, 0.85, stripe, 1);
      return grp;
    }
    tent(-6.3, -3.4, 0.5, v === 0 ? '#d92b2b' : '#1565d8');
    tent(-2.2, -5.6, 0.15, '#0e9594');
    tent(8.3, 0.8, -0.7, '#e85d04');
    // Stalls.
    marketStall(H, g, -4.6, 1.6, 0.42, v === 0 ? '#d92b2b' : '#8b2fc9', ['#ff8c1a', '#e01e37', '#ffcf3f']);
    marketStall(H, g, 0.4, -1.2, 0.05, '#0e9594', ['#8b2fc9', '#ff4f87', '#1fb6ff']);
    marketStall(H, g, 4.9, 2.2, -0.5, '#e85d04', ['#12b76a', '#ffcf3f', '#ff3b30']);
    H.sign(g, v === 0 ? 'SPICES' : 'SILK', 1.85, 0.58, 0.4, 3.15, -0.55, '#3d1f08', '#ffe9b8', 0.05, true);
    // Camel with saddle.
    var camel = new THREE.Group(); camel.position.set(-1.3, 0, 4.35); camel.rotation.y = 0.85; g.add(camel);
    var camelMat = H.mat('#d29a55', { rough: .85 });
    H.sph(camel, 0.85, 0, 1.55, 0, camelMat, 1.45, 0.82, 0.72);
    H.sph(camel, 0.52, -0.28, 2.18, 0, camelMat, 1, 0.95, 0.8);
    H.sph(camel, 0.46, 0.48, 2.12, 0, camelMat, 1, 0.9, 0.78);
    var neck = H.cyl(camel, 0.19, 0.27, 1.35, 1.28, 2.25, 0, camelMat, 16); neck.rotation.z = -0.62;
    H.sph(camel, 0.34, 1.78, 2.95, 0, camelMat, 1.35, 0.78, 0.72);
    H.sph(camel, 0.16, 2.12, 2.86, 0, H.mat('#b98a52', { rough: .85 }), 1.2, 0.75, 0.8);
    H.sph(camel, 0.055, 1.86, 3.06, 0.2, H.mat('#2e2018', { rough: .4 }));
    H.cone(camel, 0.11, 0.26, 1.58, 3.24, 0.16, camelMat, 10);
    H.cone(camel, 0.11, 0.26, 1.58, 3.24, -0.16, camelMat, 10);
    [[-0.78, 0.34], [-0.78, -0.34], [0.82, 0.34], [0.82, -0.34]].forEach(function (p) {
      H.cyl(camel, 0.13, 0.1, 0.85, p[0], 0.95, p[1], camelMat, 12);
      H.cyl(camel, 0.09, 0.075, 0.8, p[0] + 0.05, 0.4, p[1], camelMat, 12);
      H.sph(camel, 0.14, p[0] + 0.1, 0.07, p[1], H.mat('#a97c50', { rough: .9 }), 1.35, 0.5, 1);
    });
    var tail = H.cyl(camel, 0.045, 0.07, 0.95, -1.32, 1.55, 0, camelMat, 10); tail.rotation.z = 0.35;
    H.sph(camel, 0.13, -1.5, 1.05, 0, H.mat('#6e4a2a', { rough: .9 }));
    var saddle = H.box(camel, 1.12, 0.26, 1.12, 0.08, 2.44, 0,
      H.mat(v === 0 ? '#d81b74' : '#0e9594', { rough: .82, emissive: v === 0 ? '#d81b74' : '#0e9594', ei: .3 }));
    saddle.rotation.z = 0.03;
    H.box(camel, 1.22, 0.1, 1.22, 0.08, 2.28, 0, H.mat('#ffcf3f', { rough: .65, emissive: '#ffcf3f', ei: .25 }));
    // Tassels + bridle so the camel pops against the sand.
    [-0.55, 0, 0.55].forEach(function (xo) {
      H.cone(camel, 0.09, 0.34, 0.08 + xo, 2.05, 0.62, H.mat('#ffcf3f', { rough: .8, emissive: '#ffcf3f', ei: .3 }), 10);
      H.cone(camel, 0.09, 0.34, 0.08 + xo, 2.05, -0.62, H.mat('#ffcf3f', { rough: .8, emissive: '#ffcf3f', ei: .3 }), 10);
    });
    H.torus(camel, 0.24, 0.04, 2.05, 2.88, 0, H.mat('#d81b74', { rough: .7, emissive: '#d81b74', ei: .3 }));
    [-0.62, 0.62].forEach(function (zo) {
      H.box(camel, 0.62, 0.55, 0.16, 0.08, 2.0, zo, H.texMat('wood', '#8a5a30'));
    });
    // Carpets, jars, lanterns, palms, well.
    function carpet(x, z, ry, main, accent) {
      var grp = new THREE.Group(); grp.position.set(x, 0.045, z); grp.rotation.y = ry; g.add(grp);
      H.box(grp, 2.2, 0.045, 1.45, 0, 0, 0, H.mat(main, { rough: .94 })).castShadow = false;
      H.box(grp, 1.9, 0.055, 1.15, 0, 0.008, 0, H.mat(accent, { rough: .94 })).castShadow = false;
      H.box(grp, 1.35, 0.065, 0.72, 0, 0.016, 0, H.mat(main, { rough: .94 })).castShadow = false;
      var diamond = H.box(grp, 0.55, 0.075, 0.55, 0, 0.024, 0, H.mat('#e8c84a', { rough: .9 }));
      diamond.rotation.y = Math.PI / 4; diamond.castShadow = false;
    }
    carpet(2.9, 5.5, 0.35, v === 0 ? '#c2185b' : '#0277bd', '#ffcf3f');
    carpet(-5.9, 4.9, -0.3, '#8b2fc9', '#ffcf3f');
    function jar(x, z, s, color) {
      var grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
      H.sph(grp, 0.42 * s, 0, 0.48 * s, 0, H.mat(color, { rough: .42, metal: .15 }), 1, 1.18, 1);
      H.cyl(grp, 0.17 * s, 0.24 * s, 0.42 * s, 0, 1.08 * s, 0, H.mat(color, { rough: .42, metal: .15 }), 18);
      H.torus(grp, 0.2 * s, 0.045 * s, 0, 1.3 * s, 0, H.mat('#c9a227', { metal: .8, rough: .3 }), Math.PI / 2);
    }
    jar(3.1, 0.9, 1.1, '#06b6b4'); jar(3.85, 1.25, 0.88, '#e01e37');
    if (v === 0) jar(2.45, 1.5, 0.75, '#ffcf3f');
    jar(-7.2, 0.6, 0.98, '#1565d8');
    var lanternColors = ['#ff8c1a', '#ff3b30', '#ffcf3f', '#00d5c4', '#ff4f87'];
    var lanternCount = v === 0 ? 7 : 5;
    for (var li = 0; li < lanternCount; li++) {
      var lt = li / 6, lx = -5.6 + lt * 10.6, ly = 4.15 - Math.sin(lt * Math.PI) * 0.55;
      var lamp = H.sph(g, 0.3, lx, ly, -0.4 + Math.sin(lt * 5) * 0.5,
        H.mat(lanternColors[li % 5], { rough: .5, emissive: lanternColors[li % 5], ei: 1.1 }), 1, 1.12, 1);
      lamp.castShadow = false;
      H.cyl(g, 0.1, 0.13, 0.12, lx, ly + 0.32, -0.4 + Math.sin(lt * 5) * 0.5, H.mat('#8a6d2f', { metal: .8, rough: .35 }), 12);
    }
    palm(H, g, -8.5, -0.9, 1.05, v === 0);
    palm(H, g, 8.7, -3.2, 0.92, true);
    palm(H, g, -4.1, -7.3, 0.85, true);
    var well = new THREE.Group(); well.position.set(6.7, 0, 5.6); g.add(well);
    H.cyl(well, 0.85, 0.95, 0.75, 0, 0.38, 0, H.texMat('stone', '#c8b898'), 20);
    H.cyl(well, 0.68, 0.68, 0.1, 0, 0.78, 0, H.mat('#1d5f7a', { rough: .15, metal: .3 }), 20);
    [-0.8, 0.8].forEach(function (xo) { H.cyl(well, 0.06, 0.07, 1.7, xo, 0.85, 0, H.texMat('wood', '#6e4a2a'), 10); });
    H.roof(well, 2.1, 0.55, 1.5, 0, 1.72, 0, H.texMat('roof', '#a03d2d')).rotation.y = Math.PI / 2;
    H.cyl(well, 0.09, 0.09, 1.6, 0, 1.42, 0, H.texMat('wood', '#8a6844'), 12).rotation.z = Math.PI / 2;
    H.cloud(g, -6.4, 9.3, -8.6, 1.35, '#fff3e2');
    H.cloud(g, 5.2, 9.9, -9.2, 1.55, '#ffe9dc');
  }

  function acacia(H, g, x, z, s, leafColor) {
    var grp = new THREE.Group(); grp.position.set(x, 0, z); g.add(grp);
    var trunk = H.cyl(grp, 0.16 * s, 0.26 * s, 2.3 * s, 0, 1.15 * s, 0, H.texMat('wood', '#6e4a2a', { rough: .95 }), 12);
    trunk.rotation.z = 0.14;
    [[-0.8, 0.5], [0.75, 0.42], [0.1, -0.7]].forEach(function (p) {
      var branch = H.cyl(grp, 0.07 * s, 0.12 * s, 1.7 * s, p[0] * s, 2.65 * s, p[1] * s, H.texMat('wood', '#6e4a2a'), 10);
      branch.rotation.z = -p[0] * 0.85; branch.rotation.x = p[1] * 0.7;
    });
    var lm = H.texMat('leaves', leafColor, { rough: .95, bump: .06 });
    H.sph(grp, 1.85 * s, 0, 3.45 * s, 0, lm, 1.35, 0.34, 1.1);
    H.sph(grp, 1.25 * s, -1.35 * s, 3.22 * s, 0.45 * s, lm, 1.25, 0.32, 1);
    H.sph(grp, 1.15 * s, 1.4 * s, 3.3 * s, -0.4 * s, lm, 1.2, 0.32, 1);
    return grp;
  }

  function buildSavanna(scene, v, H) {
    var g = new THREE.Group(); scene.add(g);
    H.groundDisc(g, 10.45, H.texMat('grass', '#e8d98a', { rough: .96 }), 0);
    H.mountain(g, -8.8, -8.6, 4.4, 3.4, false);
    H.mountain(g, 8.6, -9.0, 4.8, 3.8, false);
    H.mountain(g, 0.8, -10.0, 4.0, 2.9, false);
    // Watering hole.
    H.waterDisc(g, 3.3, '#a8d8e8', 0.05);
    var hole = g.children[g.children.length - 1];
    hole.position.set(2.2, 0.05, 4.3); hole.scale.set(1.3, 1, 0.75);
    for (var ri = 0; ri < 12; ri++) {
      var a = ri / 12 * Math.PI * 2;
      H.rock(g, 2.2 + Math.cos(a) * 4.25, 0.1, 4.3 + Math.sin(a) * 2.45, 0.3 + (ri % 3) * 0.09);
    }
    // Hippo eyes + ears in the water.
    if (v === 0) {
      var hippo = new THREE.Group(); hippo.position.set(3.4, 0.1, 4.7); hippo.rotation.y = -0.6; g.add(hippo);
      H.sph(hippo, 0.62, 0, 0.12, 0, H.mat('#8a7a8c', { rough: .55 }), 1.3, 0.55, 0.95);
      [-0.3, 0.3].forEach(function (xo) {
        H.sph(hippo, 0.13, xo, 0.48, 0.28, H.mat('#8a7a8c', { rough: .55 }));
        H.sph(hippo, 0.055, xo, 0.54, 0.38, H.mat('#22262e', { rough: .35 }));
        H.cone(hippo, 0.1, 0.2, xo * 1.5, 0.52, -0.08, H.mat('#7a6a7c', { rough: .6 }), 10);
      });
      H.sph(hippo, 0.09, -0.18, 0.34, 0.62, H.mat('#6e5d70', { rough: .6 }));
      H.sph(hippo, 0.09, 0.18, 0.34, 0.62, H.mat('#6e5d70', { rough: .6 }));
    }
    // Giraffe.
    var giraffe = new THREE.Group(); giraffe.position.set(-4.9, 0, -1.7); giraffe.rotation.y = 0.55; g.add(giraffe);
    var giraffeMat = new THREE.MeshStandardMaterial({
      color: '#e8b45c', roughness: .82, bumpMap: H.buildTextures().stone, bumpScale: .05 });
    H.sph(giraffe, 0.95, 0, 2.35, 0, giraffeMat, 1.4, 0.85, 0.72);
    var gNeck = H.cyl(giraffe, 0.26, 0.4, 2.5, 1.35, 3.85, 0, giraffeMat, 16); gNeck.rotation.z = -0.52;
    H.sph(giraffe, 0.42, 2.05, 5.05, 0, giraffeMat, 1.3, 0.8, 0.72);
    H.sph(giraffe, 0.2, 2.5, 4.92, 0, H.mat('#d9a04e', { rough: .8 }), 1.15, 0.75, 0.8);
    H.sph(giraffe, 0.06, 2.18, 5.18, 0.24, H.mat('#2e2018', { rough: .4 }));
    [-0.17, 0.17].forEach(function (zo) {
      H.cyl(giraffe, 0.045, 0.06, 0.42, 1.82, 5.52, zo, H.mat('#b98a52', { rough: .8 }), 10);
      H.sph(giraffe, 0.1, 1.82, 5.78, zo, H.mat('#6e4a2a', { rough: .85 }));
      var ear = H.sph(giraffe, 0.17, 1.68, 5.3, zo * 1.9, giraffeMat, 1, 0.45, 0.7);
      ear.rotation.x = zo > 0 ? 0.7 : -0.7;
    });
    // Spots (or plain coat in variant 1 — the difference).
    if (v === 0) {
      var spotMat = H.mat('#a05a2c', { rough: .85 });
      [[-0.7, 2.6, 0.62], [0.1, 2.85, 0.6], [0.75, 2.45, 0.58], [-0.25, 2.1, 0.66], [0.55, 2.95, -0.55],
       [-0.85, 2.25, -0.58], [1.05, 3.6, 0.34], [1.45, 4.35, 0.28], [0.85, 2.9, 0.55]].forEach(function (p) {
        H.sph(giraffe, 0.24, p[0], p[1], p[2], spotMat, 1.15, 0.9, 0.32).castShadow = false;
      });
    }
    [[-0.85, 0.36], [-0.85, -0.36], [0.88, 0.36], [0.88, -0.36]].forEach(function (p) {
      H.cyl(giraffe, 0.15, 0.11, 1.95, p[0], 0.98, p[1], giraffeMat, 12);
      H.box(giraffe, 0.3, 0.14, 0.2, p[0] + 0.05, 0.07, p[1], H.mat('#6e4a2a', { rough: .8 }));
    });
    var gTail = H.cyl(giraffe, 0.04, 0.06, 1.25, -1.42, 2.15, 0, giraffeMat, 10); gTail.rotation.z = 0.3;
    H.sph(giraffe, 0.14, -1.62, 1.55, 0, H.mat('#6e4a2a', { rough: .9 }), 0.8, 1.3, 0.8);
    // Elephant.
    var elephant = new THREE.Group(); elephant.position.set(5.4, 0, -2.5); elephant.rotation.y = -0.75; g.add(elephant);
    var eleMat = new THREE.MeshStandardMaterial({
      color: '#9aa3ae', roughness: .78, bumpMap: H.buildTextures().rock, bumpScale: .05 });
    H.sph(elephant, 1.15, 0, 1.75, 0, eleMat, 1.35, 0.95, 0.85);
    H.sph(elephant, 0.78, 1.55, 2.0, 0, eleMat, 1, 0.95, 0.9);
    [-0.62, 0.62].forEach(function (zo) {
      var ear = H.sph(elephant, 0.62, 1.28, 2.05, zo, H.mat('#8a939e', { rough: .8 }), 0.85, 1.05, 0.22);
      ear.rotation.y = zo > 0 ? 0.5 : -0.5;
    });
    for (var ti = 0; ti < 4; ti++) {
      var trunkSeg = H.cyl(elephant, 0.17 - ti * 0.028, 0.2 - ti * 0.028, 0.62,
        2.18 + ti * 0.1, 1.72 - ti * 0.52, 0, eleMat, 14);
      trunkSeg.rotation.z = 0.22 - ti * 0.16;
    }
    if (v === 0) {
      [-0.3, 0.3].forEach(function (zo) {
        var tusk = H.cone(elephant, 0.09, 0.95, 2.05, 1.28, zo,
          H.mat('#f6efdd', { rough: .38 }), 12);
        tusk.rotation.z = 1.95;
      });
    }
    H.sph(elephant, 0.065, 1.92, 2.22, 0.42, H.mat('#22262e', { rough: .35 }));
    [[-0.85, 0.48], [-0.85, -0.48], [0.85, 0.48], [0.85, -0.48]].forEach(function (p) {
      H.cyl(elephant, 0.27, 0.3, 1.35, p[0], 0.68, p[1], eleMat, 16);
      H.cyl(elephant, 0.32, 0.34, 0.16, p[0], 0.08, p[1], H.mat('#8a939e', { rough: .8 }), 16);
    });
    var eTail = H.cyl(elephant, 0.04, 0.06, 1.1, -1.62, 1.6, 0, eleMat, 10); eTail.rotation.z = -0.28;
    H.sph(elephant, 0.13, -1.78, 1.08, 0, H.mat('#5d646e', { rough: .9 }), 0.8, 1.35, 0.8);
    // Zebra.
    var zebra = new THREE.Group(); zebra.position.set(-0.6, 0, 1.9); zebra.rotation.y = 1.05; g.add(zebra);
    var zebraMat = H.mat('#f2eee4', { rough: .82 });
    H.sph(zebra, 0.78, 0, 1.45, 0, zebraMat, 1.4, 0.85, 0.7);
    var stripeMat = H.mat('#2e2e3e', { rough: .85 });
    var stripeCount = v === 0 ? 6 : 3;
    for (var zi = 0; zi < stripeCount; zi++) {
      var stripe = H.torus(zebra, 0.62 - Math.abs(zi - 2.5) * 0.045, 0.075,
        -0.72 + zi * 0.3, 1.45, 0, stripeMat);
      stripe.rotation.y = Math.PI / 2; stripe.scale.set(1, 1.12, 0.82);
    }
    var zNeck = H.cyl(zebra, 0.24, 0.36, 1.15, 1.05, 2.05, 0, zebraMat, 14); zNeck.rotation.z = -0.62;
    H.sph(zebra, 0.36, 1.55, 2.62, 0, zebraMat, 1.35, 0.78, 0.68);
    H.sph(zebra, 0.17, 1.95, 2.5, 0, H.mat('#4a4a58', { rough: .8 }), 1.15, 0.75, 0.8);
    H.sph(zebra, 0.055, 1.66, 2.74, 0.2, H.mat('#22262e', { rough: .4 }));
    var mane = H.box(zebra, 1.05, 0.34, 0.09, 0.92, 2.42, 0, stripeMat);
    mane.rotation.z = -0.62;
    [[-0.68, 0.3], [-0.68, -0.3], [0.7, 0.3], [0.7, -0.3]].forEach(function (p) {
      H.cyl(zebra, 0.11, 0.085, 1.25, p[0], 0.63, p[1], zebraMat, 12);
      H.box(zebra, 0.24, 0.12, 0.16, p[0] + 0.04, 0.06, p[1], H.mat('#2e2e3e', { rough: .8 }));
    });
    // Lion resting.
    if (v === 0) {
      var lion = new THREE.Group(); lion.position.set(-6.7, 0, 3.9); lion.rotation.y = 0.9; g.add(lion);
      H.sph(lion, 0.72, 0, 0.52, 0, H.mat('#d9a04e', { rough: .88 }), 1.45, 0.72, 0.8);
      H.sph(lion, 0.52, 1.05, 0.78, 0, H.mat('#a05a2c', { rough: .95 }), 1, 1, 0.92);
      H.sph(lion, 0.36, 1.22, 0.74, 0, H.mat('#e8b45c', { rough: .88 }), 1, 0.92, 0.88);
      H.sph(lion, 0.05, 1.5, 0.86, 0.15, H.mat('#2e2018', { rough: .4 }));
      H.sph(lion, 0.09, 1.56, 0.66, 0, H.mat('#8a4a3a', { rough: .6 }));
      [[0.72, 0.34], [0.72, -0.34]].forEach(function (p) {
        var paw = H.cyl(lion, 0.13, 0.15, 0.95, p[0], 0.18, p[1], H.mat('#d9a04e', { rough: .88 }), 12);
        paw.rotation.z = Math.PI / 2.15;
      });
      var lTail = H.cyl(lion, 0.04, 0.055, 1.15, -1.15, 0.42, 0.3, H.mat('#d9a04e', { rough: .88 }), 10);
      lTail.rotation.z = 1.15;
      H.sph(lion, 0.13, -1.68, 0.24, 0.3, H.mat('#a05a2c', { rough: .95 }));
    }
    // Safari jeep.
    var jeep = new THREE.Group(); jeep.position.set(6.6, 0, 3.4); jeep.rotation.y = -0.55; g.add(jeep);
    var jeepColor = v === 0 ? '#7a8c4a' : '#c9a86a';
    H.box(jeep, 2.5, 0.62, 1.25, 0, 0.72, 0, H.mat(jeepColor, { rough: .45, metal: .3 }));
    H.box(jeep, 1.15, 0.5, 1.18, 0.95, 0.98, 0, H.mat(jeepColor, { rough: .45, metal: .3 }));
    H.box(jeep, 0.08, 0.62, 1.1, 0.42, 1.42, 0, H.mat('#bfe3f2', { rough: .12, metal: .5, emissive: '#dff4ff', ei: .3 })).rotation.z = -0.28;
    H.box(jeep, 1.7, 0.09, 1.3, -0.35, 1.78, 0, H.texMat('fabric', '#e8dcc4', { rough: .9 }));
    [[-1.12, -0.58], [0.32, -0.58], [-1.12, 0.58], [0.32, 0.58]].forEach(function (p) {
      H.cyl(jeep, 0.04, 0.04, 0.78, p[0], 1.4, p[1], H.mat('#3a3f47', { metal: .7, rough: .4 }), 8);
    });
    H.box(jeep, 0.62, 0.42, 0.5, -0.55, 1.24, -0.3, H.mat('#5d4028', { rough: .85 }));
    H.box(jeep, 0.62, 0.42, 0.5, -0.55, 1.24, 0.3, H.mat('#5d4028', { rough: .85 }));
    [[-0.85, 0.66], [0.9, 0.66], [-0.85, -0.66], [0.9, -0.66]].forEach(function (p) {
      var wheel = H.cyl(jeep, 0.42, 0.42, 0.26, p[0], 0.42, p[1], H.mat('#26262e', { rough: .92 }), 24);
      wheel.rotation.x = Math.PI / 2;
      var hub = H.cyl(jeep, 0.19, 0.19, 0.28, p[0], 0.42, p[1], H.mat('#c8ccd2', { metal: .8, rough: .3 }), 18);
      hub.rotation.x = Math.PI / 2;
    });
    H.sph(jeep, 0.11, 1.56, 0.92, 0.42, H.mat('#ffe9a8', { emissive: '#ffc95e', ei: 1.2 }));
    H.sph(jeep, 0.11, 1.56, 0.92, -0.42, H.mat('#ffe9a8', { emissive: '#ffc95e', ei: 1.2 }));
    var spare = H.cyl(jeep, 0.4, 0.4, 0.22, -1.36, 0.95, 0, H.mat('#26262e', { rough: .92 }), 24);
    spare.rotation.z = Math.PI / 2;
    // Acacias, baobab, termite mound, grass tufts, flamingos.
    acacia(H, g, -7.1, -4.9, v === 0 ? 1.18 : 0.88, v === 0 ? '#a8d888' : '#f0a03c');
    acacia(H, g, 8.1, -5.6, 0.95, '#b8d89a');
    acacia(H, g, 0.9, -6.9, 0.8, '#c4de9e');
    var baobab = new THREE.Group(); baobab.position.set(-8.6, 0, 1.2); g.add(baobab);
    H.cyl(baobab, 0.72, 1.05, 2.6, 0, 1.3, 0, H.texMat('wood', '#b98a6b', { rough: .95 }), 18);
    [[-0.7, 0.35], [0.65, 0.3], [0, -0.65]].forEach(function (p) {
      var br = H.cyl(baobab, 0.12, 0.24, 1.5, p[0], 3.05, p[1], H.texMat('wood', '#b98a6b'), 10);
      br.rotation.z = -p[0] * 0.8; br.rotation.x = p[1] * 0.7;
    });
    H.sph(baobab, 1.25, 0, 3.85, 0, H.texMat('leaves', '#c4de9e', { rough: .95 }), 1.3, 0.42, 1.1);
    if (v === 0) {
      for (var fru = 0; fru < 8; fru++) {
        H.sph(baobab, 0.13, Math.cos(fru * 2.2) * 1.15, 3.45 - (fru % 3) * 0.16, Math.sin(fru * 2.2) * 0.95,
          H.mat('#e8862e', { rough: .6, emissive: '#e8862e', ei: .3 }));
      }
    }
    if (v === 0) H.cone(g, 0.85, 1.7, -3.1, 0.85, 5.9, H.texMat('sand', '#c98a52', { rough: .96 }), 14);
    H.cone(g, 0.5, 1.05, -2.35, 0.52, 6.25, H.texMat('sand', '#d99a5f', { rough: .96 }), 12);
    function flamingo(x, z, ry) {
      var f = new THREE.Group(); f.position.set(x, 0, z); f.rotation.y = ry; g.add(f);
      var fm = H.mat('#f28bb4', { rough: .7, emissive: '#f28bb4', ei: .18 });
      H.cyl(f, 0.035, 0.035, 0.95, 0, 0.48, 0, H.mat('#e86a92', { rough: .7 }), 8);
      H.sph(f, 0.34, 0, 1.12, 0, fm, 1.3, 0.82, 0.72);
      var fNeck = H.cyl(f, 0.07, 0.09, 0.72, 0.42, 1.5, 0, fm, 10); fNeck.rotation.z = -0.5;
      H.sph(f, 0.16, 0.68, 1.82, 0, fm, 1.25, 0.8, 0.75);
      H.cone(f, 0.08, 0.34, 0.95, 1.74, 0, H.mat('#2e2e3e', { rough: .6 }), 10).rotation.z = Math.PI / 1.7;
    }
    flamingo(-0.9, 5.6, 0.7); flamingo(0.1, 6.3, -0.5);
    if (v === 0) flamingo(5.9, 5.9, 2.4);
    var tuftMat = H.mat('#c9b45c', { rough: .95 });
    for (var tIdx = 0; tIdx < 46; tIdx++) {
      var tx = -9 + Math.random() * 18, tz = -6 + Math.random() * 13;
      if (Math.hypot(tx - 2.2, tz - 4.3) < 3.4) continue;
      var tuft = H.cone(g, 0.16, 0.55 + Math.random() * 0.4, tx, 0.26, tz, tuftMat, 7);
      tuft.castShadow = false;
    }
    H.cloud(g, -6.0, 9.0, -8.8, 1.45, '#ffd9c4');
    H.cloud(g, 5.4, 9.7, -9.4, 1.65, '#ffc9b8');
  }

  window.WorldDefs.push({
    id: 'desert', name: 'Desert Bazaar', sub: 'Spices, silk and a camel',
    sky: ['#3d8fd1', '#ffd9a0', '#c98a4a'], fog: ['#f2cf9a', 38, 88],
    sun: [0.55, 0.72, 0.3], sunColor: '#ffe9c4', sunLight: '#fff0d0', sunIntensity: 1.95,
    hemi: ['#cfe8ff', '#b98a4a', 0.66],
    diffs: [
      { label: 'Mosque dome', at: [5.5, 3.6, -4.6] },
      { label: 'Tent colour', at: [-6.3, 2.1, -3.4] },
      { label: 'Stall awning', at: [-4.6, 2.45, 1.6] },
      { label: 'Bazaar sign', at: [0.4, 3.15, -0.55] },
      { label: 'Camel saddle', at: [-1.15, 2.45, 4.5] },
      { label: 'Carpet colour', at: [2.9, 0.25, 5.5] },
      { label: 'Golden jar', at: [2.45, 0.75, 1.5] },
      { label: 'Lantern string', at: [5.0, 4.1, -0.4] },
      { label: 'Palm dates', at: [-8.15, 4.15, -0.9] },
      { label: 'Minaret cap', at: [7.35, 5.0, -5.55] }
    ],
    build: buildDesert
  });
  window.WorldDefs.push({
    id: 'savanna', name: 'Savanna Dusk', sub: 'Giraffe, elephants and jeep',
    sky: ['#5d6ea8', '#f2a56b', '#7a5a4a'], fog: ['#e8b489', 34, 80],
    sun: [-0.62, 0.3, -0.4], sunColor: '#ffb37a', sunLight: '#ffc49a', sunIntensity: 1.55,
    hemi: ['#c9d4f2', '#8a6a4a', 0.7],
    diffs: [
      { label: 'Giraffe spots', at: [-4.55, 2.7, -1.15] },
      { label: 'Elephant tusks', at: [4.15, 1.35, -3.55] },
      { label: 'Zebra stripes', at: [-0.6, 1.6, 1.9] },
      { label: 'Resting lion', at: [-6.7, 0.85, 3.9] },
      { label: 'Jeep colour', at: [6.6, 1.05, 3.4] },
      { label: 'Acacia canopy', at: [-7.1, 3.9, -4.9] },
      { label: 'Baobab fruit', at: [-8.6, 3.5, 1.2] },
      { label: 'Hippo in the water', at: [3.4, 0.45, 4.7] },
      { label: 'Extra flamingo', at: [5.9, 1.25, 5.9] },
      { label: 'Termite mound', at: [-3.1, 1.0, 5.9] }
    ],
    build: buildSavanna
  });
})();
