// worlds-coast.js — Harbor Dawn and Coral Reef dioramas (semi-realistic PBR).
(function () {
  'use strict';
  window.WorldDefs = window.WorldDefs || [];

  function harborHouse(H, g, x, z, w, h, wall, roofColor, litWindow) {
    var body = H.box(g, w, h, 1.7, x, h / 2 + 0.55, z, H.texMat('fabric', wall, { rough: .92 }));
    body.material = new THREE.MeshStandardMaterial({ color: wall, roughness: .88, bumpMap: H.buildTextures().fabric, bumpScale: .02 });
    H.roof(g, w + 0.5, 0.95, 2.15, x, h + 0.55, z, H.texMat('roof', roofColor, { rough: .9 }));
    H.box(g, 0.52, 0.95, 0.09, x - w / 4, 1.02, z + 0.88, H.texMat('wood', '#7a5230'));
    H.sph(g, 0.05, x - w / 4 + 0.17, 1.02, z + 0.95, H.mat('#d9b45c', { metal: .8, rough: .3 }));
    H.windowPane(g, 0.5, 0.62, x + w / 4, 1.55, z + 0.87, litWindow);
    H.windowPane(g, 0.44, 0.52, x - w / 4, h - 0.15, z + 0.87, false);
    H.windowPane(g, 0.44, 0.52, x + w / 4, h - 0.15, z + 0.87, litWindow);
    H.box(g, 0.34, 0.8, 0.34, x + w / 3, h + 1.15, z - 0.3, H.texMat('brick', '#e8d8c8'));
  }

  function sailBoat(H, g, x, z, ry, hullColor, sailColor, name) {
    var boat = new THREE.Group(); boat.position.set(x, 0, z); boat.rotation.y = ry; g.add(boat);
    var hullShape = new THREE.Shape();
    hullShape.moveTo(-1.25, 0.55); hullShape.lineTo(1.3, 0.55); hullShape.lineTo(0.85, 0.02);
    hullShape.lineTo(-0.8, 0.02); hullShape.closePath();
    var hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.72, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 2 });
    hullGeo.translate(0, 0, -0.36);
    var hull = new THREE.Mesh(hullGeo, H.texMat('wood', hullColor, { rough: .62 }));
    hull.castShadow = hull.receiveShadow = true; boat.add(hull);
    H.box(boat, 2.15, 0.1, 0.78, 0, 0.58, 0, H.texMat('wood', '#c9a06b'));
    H.cyl(boat, 0.045, 0.06, 2.7, -0.08, 1.85, 0, H.texMat('wood', '#8a6844'));
    var sailShape = new THREE.Shape();
    sailShape.moveTo(0, 0); sailShape.lineTo(0, 2.25); sailShape.quadraticCurveTo(0.72, 1.1, 1.18, 0.12); sailShape.closePath();
    var sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape, 12),
      new THREE.MeshStandardMaterial({ color: sailColor, roughness: .85, side: THREE.DoubleSide, bumpMap: H.buildTextures().fabric, bumpScale: .015 }));
    sail.position.set(0.02, 0.78, 0.02); sail.castShadow = true; boat.add(sail);
    var jibShape = new THREE.Shape();
    jibShape.moveTo(0, 0); jibShape.lineTo(0, 1.9); jibShape.lineTo(-0.95, 0.1); jibShape.closePath();
    var jib = new THREE.Mesh(new THREE.ShapeGeometry(jibShape),
      new THREE.MeshStandardMaterial({ color: '#f6efdd', roughness: .85, side: THREE.DoubleSide }));
    jib.position.set(-0.14, 0.82, -0.02); jib.castShadow = true; boat.add(jib);
    if (name) H.sign(boat, name, 0.95, 0.3, 0.28, 0.34, 0.46, '#173d5c', '#ffe9b8', 0);
    return boat;
  }

  function buildHarbor(scene, v, H) {
    var g = new THREE.Group(); scene.add(g);
    H.waterDisc(g, 10.45, '#8fd0ee', 0.03);
    // Quay and town terrace.
    H.box(g, 15.5, 0.62, 5.6, -1.2, 0.31, -4.6, H.texMat('stone', '#cfc4b2', { rough: .95 }));
    H.box(g, 15.5, 0.16, 0.5, -1.2, 0.68, -1.95, H.texMat('wood', '#a97c50'));
    H.mountain(g, -8.6, -8.2, 3.4, 4.6, false);
    H.mountain(g, 8.8, -8.6, 3.8, 5.2, false);
    H.mountain(g, 3.4, -9.4, 3.0, 3.8, false);
    var walls = ['#f2c14e', '#ef8f6b', '#7fc8bc', '#f4e3c1', '#e77a9b', '#8fb8dd'];
    var roofs = ['#b4552d', '#8c4a3a', '#a03d2d', '#7c4a2d', '#96422f', '#6e4a3a'];
    for (var i = 0; i < 6; i++) {
      harborHouse(H, g, -7.6 + i * 2.05, -5.6 - (i % 2) * 0.5, 1.75, 2.5 + (i % 3) * 0.55,
        walls[i], roofs[i], i === 2 ? v === 0 : i % 2 === 0);
    }
    // Lighthouse on rocks (right).
    H.rock(g, 6.5, 0.25, -2.7, 1.5); H.rock(g, 5.5, 0.1, -1.9, 0.9); H.rock(g, 7.5, 0.12, -1.8, 0.85);
    var stripe = v === 0 ? '#c63b2e' : '#1f7a72';
    for (var s = 0; s < 5; s++) {
      H.cyl(g, 0.78 - s * 0.055, 0.84 - s * 0.055, 0.92, 6.5, 1.15 + s * 0.92, -2.7,
        s % 2 ? H.mat('#f6f1e4', { rough: .55 }) : H.mat(stripe, { rough: .55 }), 32);
    }
    H.cyl(g, 0.72, 0.72, 0.16, 6.5, 5.82, -2.7, H.mat('#33404e', { rough: .4, metal: .6 }), 32);
    H.cyl(g, 0.46, 0.46, 0.72, 6.5, 6.24, -2.7,
      v === 0 ? H.mat('#ffe9a8', { emissive: '#ffc95e', ei: 1.9, rough: .25 }) : H.mat('#5d7183', { rough: .2, metal: .4 }), 24);
    H.cone(g, 0.68, 0.62, 6.5, 6.92, -2.7, H.mat('#33404e', { rough: .45, metal: .5 }), 32);
    H.windowPane(g, 0.34, 0.46, 6.5, 3.4, -1.93, true);
    H.box(g, 0.5, 0.9, 0.09, 6.5, 1.15, -1.88, H.texMat('wood', '#5d4028'));
    // Boats.
    sailBoat(H, g, -4.7, 2.7, 0.5, '#a03d2d', v === 0 ? '#f6efdd' : '#f08c2e', null);
    sailBoat(H, g, 0.4, 4.6, -0.35, '#1f5f7a', '#f6efdd', v === 0 ? 'MIRA' : 'LUNA');
    sailBoat(H, g, 5.6, 3.4, 0.9, '#2e7d5b', '#f2d38a', null);
    sailBoat(H, g, -7.4, 0.6, 1.15, '#7a4a8c', '#f6efdd', null);
    // Dock, barrels, crates, lamp, fisherman.
    for (var p = 0; p < 7; p++) H.box(g, 0.62, 0.14, 3.4, -6.9 + p * 0.66, 0.52, 3.6, H.texMat('wood', p % 2 ? '#b98a5c' : '#a97c50'));
    [[-6.6, 2.2], [-4.2, 2.2], [-6.6, 5.0], [-4.2, 5.0]].forEach(function (p) {
      H.cyl(g, 0.11, 0.13, 0.62, p[0], 0.28, p[1], H.texMat('wood', '#6e4a2a'));
    });
    var barrelAt = [[-6.35, 4.55], [-5.72, 4.72], [-6.05, 3.95]];
    barrelAt.forEach(function (p, idx) {
      if (idx === 2 && v === 1) return;
      H.cyl(g, 0.3, 0.34, 0.72, p[0], 0.95, p[1], H.texMat('wood', '#9c6a3e'), 20);
      H.torus(g, 0.325, 0.028, p[0], 1.12, p[1], H.mat('#3a3f47', { metal: .7, rough: .4 }), Math.PI / 2);
      H.torus(g, 0.335, 0.028, p[0], 0.78, p[1], H.mat('#3a3f47', { metal: .7, rough: .4 }), Math.PI / 2);
    });
    H.box(g, 0.78, 0.62, 0.78, -3.55, 0.9, 4.5, H.texMat('wood', '#c9a06b'), 0.3);
    H.box(g, 0.62, 0.5, 0.62, -3.5, 1.45, 4.45, H.texMat('wood', '#b98a5c'), -0.2);
    H.lampPost(g, -2.55, 3.1, true);
    // Fisherman with rod.
    var fisher = new THREE.Group(); fisher.position.set(-4.55, 0.59, 3.35); fisher.rotation.y = 0.7; g.add(fisher);
    H.cyl(fisher, 0.16, 0.2, 0.62, 0, 0.62, 0, H.mat('#e8b13c', { rough: .8 }));
    H.sph(fisher, 0.19, 0, 1.12, 0, H.mat('#c98d64', { rough: .65 }));
    H.cyl(fisher, 0.3, 0.32, 0.07, 0, 1.27, 0, H.mat('#c63b2e', { rough: .8 }), 24);
    H.cyl(fisher, 0.17, 0.19, 0.18, 0, 1.38, 0, H.mat('#c63b2e', { rough: .8 }), 24);
    H.cyl(fisher, 0.09, 0.11, 0.42, -0.13, 0.21, 0, H.mat('#33526e', { rough: .85 }));
    H.cyl(fisher, 0.09, 0.11, 0.42, 0.13, 0.21, 0, H.mat('#33526e', { rough: .85 }));
    var rod = H.cyl(fisher, 0.018, 0.028, 2.0, 0.55, 1.25, 0.35, H.mat('#4a3520', { rough: .6 }), 8);
    rod.rotation.z = -0.85; rod.rotation.x = 0.35;
    // Buoy + flag + bunting + gulls + clouds.
    var buoy = new THREE.Group(); buoy.position.set(3.1, 0.1, 1.15); g.add(buoy);
    H.cone(buoy, 0.34, 0.75, 0, 0.38, 0, H.mat(v === 0 ? '#d64533' : '#f2c14e', { rough: .5 }), 24);
    H.cyl(buoy, 0.36, 0.4, 0.22, 0, 0.08, 0, H.mat('#f6f1e4', { rough: .5 }), 24);
    H.sph(buoy, 0.11, 0, 0.86, 0, H.mat('#ffe9a8', { emissive: '#ffc95e', ei: 1.2 }));
    H.flagPole(g, -1.9, 0.62, -2.1, 2.6, v === 0 ? '#d64533' : '#2277bb', v === 0 ? 1 : -1);
    H.bunting(g, -4.9, 3.3, 2.2, 0.2, 3.6, 4.1,
      v === 0 ? ['#e2543e', '#f2c14e', '#2e9e8f', '#3d7bd6'] : ['#3d7bd6', '#2e9e8f', '#f2c14e', '#e2543e'], 9);
    function gull(x, y, z, s) {
      var grp = new THREE.Group(); grp.position.set(x, y, z); g.add(grp);
      var wm = H.mat('#ffffff', { rough: .7 });
      var w1 = H.box(grp, 0.62 * s, 0.045, 0.2 * s, -0.3 * s, 0.08, 0, wm); w1.rotation.z = 0.42;
      var w2 = H.box(grp, 0.62 * s, 0.045, 0.2 * s, 0.3 * s, 0.08, 0, wm); w2.rotation.z = -0.42;
      H.sph(grp, 0.13 * s, 0, 0, 0, wm, 1.5, 0.8, 0.9);
    }
    gull(-3.4, 6.4, -3.4, 1); gull(1.8, 7.1, -4.6, 0.85); gull(4.6, 6.2, -1.2, 0.75);
    if (v === 0) gull(-6.2, 7.4, -2.2, 0.95);
    H.cloud(g, -6.4, 8.6, -7.5, 1.5, '#fff3e2');
    H.cloud(g, 0.6, 9.4, -8.6, 1.8, '#ffe9dc');
    H.cloud(g, 6.8, 8.9, -7.8, 1.35, '#fff3e2');
    // Sun glitter path on water.
    var glitter = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 7.5),
      new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.2, depthWrite: false }));
    glitter.rotation.x = -Math.PI / 2; glitter.rotation.z = 0.22;
    glitter.position.set(4.6, 0.06, 1.6); g.add(glitter);
  }

  function coralBranch(H, g, x, z, s, color) {
    var m = H.mat(color, { rough: .7, emissive: color, ei: 0.3 });
    function branch(px, py, pz, len, rad, tilt, rot) {
      var b = H.cyl(g, rad * 0.62, rad, len, px, py + len / 2, pz, m, 10);
      b.rotation.z = tilt; b.rotation.y = rot;
      H.sph(g, rad * 0.85, px - Math.sin(tilt) * len * 0.92, py + len * 0.96, pz, m);
    }
    branch(x, 0, z, 1.5 * s, 0.17 * s, 0.08, 0);
    branch(x + 0.16 * s, 0.55 * s, z, 1.05 * s, 0.12 * s, -0.55, 0.6);
    branch(x - 0.15 * s, 0.7 * s, z + 0.08 * s, 0.95 * s, 0.11 * s, 0.62, -0.4);
    branch(x + 0.05 * s, 0.95 * s, z - 0.1 * s, 0.8 * s, 0.09 * s, -0.3, 1.8);
  }
  function fish(H, g, x, y, z, ry, color, s) {
    var f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = ry; g.add(f);
    var body = H.sph(f, 0.3 * s, 0, 0, 0, H.mat(color, { rough: .35, metal: .3, emissive: color, ei: .3 }), 1.55, 0.78, 0.42);
    body.castShadow = false;
    // Bold stripes so the school reads at thumbnail size.
    [-0.08, 0.18].forEach(function (xo) {
      var stripe = H.sph(f, 0.3 * s, xo * s, 0, 0,
        H.mat('#ffffff', { rough: .4, emissive: '#ffffff', ei: .35 }), 0.32, 0.8, 0.45);
      stripe.castShadow = false;
    });
    var tail = H.cone(f, 0.24 * s, 0.42 * s, -0.58 * s, 0, 0, H.mat(color, { rough: .45, emissive: color, ei: .15 }), 4);
    tail.rotation.z = Math.PI / 2; tail.scale.z = 0.28; tail.castShadow = false;
    H.sph(f, 0.055 * s, 0.34 * s, 0.07 * s, 0.11 * s, H.mat('#14202c', { rough: .3 })).castShadow = false;
    var fin = H.cone(f, 0.15 * s, 0.3 * s, -0.02 * s, 0.27 * s, 0, H.mat(color, { rough: .45 }), 4);
    fin.scale.z = 0.25; fin.castShadow = false;
    return f;
  }

  function buildReef(scene, v, H) {
    var g = new THREE.Group(); scene.add(g);
    H.groundDisc(g, 10.45, H.texMat('sand', '#d9b96f', { rough: .95 }), 0);
    // Caustic light pools dancing on the sand.
    var causticMat = new THREE.MeshBasicMaterial({
      color: 0xbff3ff, transparent: true, opacity: 0.2, depthWrite: false });
    for (var ci = 0; ci < 16; ci++) {
      var pool = new THREE.Mesh(new THREE.CircleGeometry(0.7 + (ci % 4) * 0.34, 24), causticMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(-8 + (ci * 2.37) % 16.5, 0.03, -5.6 + (ci * 1.93) % 11.5);
      pool.scale.set(1.5, 0.62, 1);
      g.add(pool);
    }
    H.rock(g, -7.6, 0.5, -4.4, 2.1); H.rock(g, 7.8, 0.45, -4.8, 1.9);
    H.rock(g, -8.4, 0.3, 1.8, 1.3); H.rock(g, 8.6, 0.28, 2.2, 1.2);
    H.rock(g, 0.5, 0.22, -6.8, 1.5);
    coralBranch(H, g, -5.6, -1.6, 1.6, v === 0 ? '#ff4f87' : '#ff8c1a');
    coralBranch(H, g, 5.9, -2.2, 1.42, '#ff3b30');
    coralBranch(H, g, -2.9, -4.6, 1.25, '#8b4dff');
    coralBranch(H, g, 3.2, -5.0, 1.12, '#ff4f87');
    coralBranch(H, g, 7.1, 1.6, 1.05, '#ff8c1a');
    coralBranch(H, g, -7.3, 3.4, 0.95, '#ff3b30');
    coralBranch(H, g, 0.6, -6.1, 0.9, '#00c2a8');
    coralBranch(H, g, -8.1, -2.6, 0.85, '#ffcf3f');
    // Sea fans: broad translucent blades of colour.
    function seaFan(x, z, ry, color, s) {
      var fan = H.sph(g, 0.85 * s, x, 0.95 * s, z,
        H.mat(color, { rough: .6, emissive: color, ei: .45, opacity: .88 }), 1.15, 1.25, 0.13);
      fan.rotation.y = ry; fan.castShadow = false;
      H.cyl(g, 0.06 * s, 0.09 * s, 0.5 * s, x, 0.22 * s, z, H.mat('#7a4a3a', { rough: .85 }), 10);
    }
    seaFan(-6.9, -4.9, 0.5, '#c44dff', 1.15);
    seaFan(7.6, -4.2, -0.45, '#ff5e3a', 1.05);
    seaFan(4.9, 5.9, 0.25, '#ff4f87', 0.9);
    seaFan(-3.9, 6.2, -0.3, '#ffb020', 0.85);
    // Brain corals + anemones + seaweed.
    [[-4.2, 1.9, '#ff7ab8'], [4.5, 0.6, '#2fd68f'], [1.4, -3.4, '#ffb020'], [-1.6, 3.9, '#8b4dff']].forEach(function (p) {
      var b = H.sph(g, 0.92, p[0], 0.36, p[1], H.mat(p[2], { rough: .85 }), 1.15, 0.62, 1);
      b.material = new THREE.MeshStandardMaterial({
        color: p[2], roughness: .85, bumpMap: H.buildTextures().rock, bumpScale: .1,
        emissive: new THREE.Color(p[2]), emissiveIntensity: .22 });
    });
    function anemone(x, z, color) {
      H.cyl(g, 0.44, 0.54, 0.38, x, 0.19, z, H.mat(color, { rough: .7, emissive: color, ei: .35 }), 18);
      for (var i = 0; i < 18; i++) {
        var a = i / 18 * Math.PI * 2;
        var t = H.cyl(g, 0.045, 0.07, 0.68, x + Math.cos(a) * 0.31, 0.66, z + Math.sin(a) * 0.31,
          H.mat(color, { rough: .6, emissive: color, ei: .55 }), 8);
        t.rotation.z = Math.cos(a) * 0.5; t.rotation.x = -Math.sin(a) * 0.5;
        H.sph(g, 0.075, x + Math.cos(a) * 0.48, 0.98, z + Math.sin(a) * 0.48,
          H.mat('#ffffff', { rough: .5, emissive: color, ei: .7 })).castShadow = false;
      }
    }
    anemone(-3.4, 0.4, '#d94dff'); anemone(6.3, 3.6, '#00d5c4'); anemone(0.9, 2.6, '#ff5e8a');
    anemone(-7.8, 5.6, '#ff8c1a');
    function seaweed(x, z, h, color) {
      for (var i = 0; i < 7; i++) {
        var blade = H.box(g, 0.22, h * (0.75 + i * 0.07), 0.045,
          x + (i - 3) * 0.2, h * 0.44, z + (i % 2) * 0.14,
          H.mat(color, { rough: .6, emissive: color, ei: .28 }));
        blade.rotation.z = (i - 3) * 0.13;
      }
    }
    seaweed(-6.6, -3.6, 3.1, '#0fa968'); seaweed(6.9, -4.0, 2.8, '#22c55e');
    seaweed(-0.6, -5.8, 3.4, '#0fa968'); seaweed(8.0, 0.2, 2.3, '#22c55e');
    seaweed(-8.6, 0.6, 2.4, '#0fa968');
    // Turtle.
    var turtle = new THREE.Group(); turtle.position.set(-1.9, 1.55, 0.9); turtle.rotation.y = 0.65; g.add(turtle);
    var shell = H.sph(turtle, 0.98, 0, 0, 0,
      H.mat(v === 0 ? '#2e8f57' : '#b07d2b', { rough: .5 }), 1.18, 0.52, 0.95);
    shell.material = new THREE.MeshStandardMaterial({
      color: v === 0 ? '#2e8f57' : '#b07d2b', roughness: .45,
      bumpMap: H.buildTextures().stone, bumpScale: .07,
      emissive: new THREE.Color(v === 0 ? '#1d6e42' : '#8a5f1d'), emissiveIntensity: .25 });
    H.sph(turtle, 0.8, 0, -0.18, 0, H.mat('#e8dcb8', { rough: .7 }), 1.1, 0.4, 0.88);
    H.sph(turtle, 0.3, 1.18, 0.08, 0, H.mat('#6b9e63', { rough: .6 }), 1.15, 0.85, 0.85);
    H.sph(turtle, 0.06, 1.38, 0.18, 0.17, H.mat('#14202c', { rough: .3 }));
    [[0.62, 0.78], [0.62, -0.78], [-0.66, 0.72], [-0.66, -0.72]].forEach(function (p) {
      var flip = H.sph(turtle, 0.4, p[0], -0.12, p[1], H.mat('#6b9e63', { rough: .6 }), 1.15, 0.22, 0.62);
      flip.rotation.y = p[1] > 0 ? -0.5 : 0.5;
    });
    // Treasure chest.
    var chest = new THREE.Group(); chest.position.set(3.6, 0, 3.3); chest.rotation.y = -0.45;
    chest.scale.setScalar(1.28); g.add(chest);
    // Golden glow spilling from the hoard.
    var glow = new THREE.Mesh(new THREE.CircleGeometry(1.7, 32),
      new THREE.MeshBasicMaterial({ color: 0xffd23e, transparent: true, opacity: 0.22, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(3.6, 0.04, 3.3); g.add(glow);
    H.box(chest, 1.5, 0.72, 0.95, 0, 0.36, 0, H.texMat('wood', '#8a5527', { rough: .65 }));
    var lid = H.cyl(chest, 0.5, 0.5, 1.5, 0, 0.74, 0, H.texMat('wood', '#a06835', { rough: .65 }), 20);
    lid.rotation.z = Math.PI / 2; lid.scale.set(1, 1, 0.95);
    if (v === 0) { lid.position.set(0, 1.06, -0.42); lid.rotation.x = -0.85; }
    [-0.55, 0, 0.55].forEach(function (x) {
      H.box(chest, 0.14, 0.78, 1.0, x, 0.38, 0, H.mat('#c9a227', { metal: .85, rough: .32 }));
    });
    H.box(chest, 0.3, 0.36, 0.1, 0, 0.62, 0.5, H.mat('#e8c84a', { metal: .9, rough: .25, emissive: '#c9a227', ei: .35 }));
    if (v === 0) {
      for (var gi = 0; gi < 16; gi++) {
        H.cyl(chest, 0.11, 0.11, 0.035, -0.55 + Math.random() * 1.1, 0.78 + Math.random() * 0.14,
          -0.3 + Math.random() * 0.6, H.mat('#ffd23e', { metal: .9, rough: .22, emissive: '#c9a227', ei: .4 }), 14);
      }
      H.sph(chest, 0.13, 0.3, 0.95, 0.18, H.mat('#e2543e', { rough: .15, metal: .3, emissive: '#e2543e', ei: .6 }));
      H.sph(chest, 0.11, -0.34, 0.92, 0.1, H.mat('#3d7bd6', { rough: .15, metal: .3, emissive: '#3d7bd6', ei: .6 }));
    }
    // Clam with pearl.
    var clam = new THREE.Group(); clam.position.set(-4.9, 0, 4.3); clam.rotation.y = 0.5; g.add(clam);
    H.sph(clam, 0.62, 0, 0.16, 0, H.mat('#c9a0c8', { rough: .5 }), 1.2, 0.45, 0.95);
    var clamTop = H.sph(clam, 0.62, 0, 0.42, -0.3, H.mat('#d9b3d6', { rough: .5 }), 1.2, 0.42, 0.95);
    clamTop.rotation.x = -0.62;
    if (v === 0) H.sph(clam, 0.21, 0, 0.42, 0.12,
      H.mat('#fff6ec', { rough: .12, metal: .35, emissive: '#ffe9d6', ei: .55 }));
    // Starfish, anchor, bottle, seahorse.
    function starfish(x, z, color, ry) {
      var grp = new THREE.Group(); grp.position.set(x, 0.1, z); grp.rotation.y = ry; g.add(grp);
      var m = H.mat(color, { rough: .8, emissive: color, ei: .15 });
      H.sph(grp, 0.24, 0, 0, 0, m, 1, 0.45, 1);
      for (var i = 0; i < 5; i++) {
        var a = i / 5 * Math.PI * 2;
        var arm = H.cone(grp, 0.15, 0.62, Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34, m, 10);
        arm.rotation.z = Math.PI / 2; arm.rotation.y = -a; arm.scale.y = 1;
        arm.rotation.order = 'YXZ';
      }
    }
    starfish(1.7, 5.2, v === 0 ? '#ff8c1a' : '#d94dff', 0.4);
    starfish(-6.9, 0.9, '#ff3b30', 1.2);
    starfish(6.6, 5.4, '#ffcf3f', 2.1);
    var anchor = new THREE.Group(); if (v === 1) anchor.visible = false; anchor.position.set(6.2, 0.15, -0.6); anchor.rotation.set(0.4, 0.7, 0.5); g.add(anchor);
    var iron = H.mat('#4a4238', { rough: .55, metal: .75 });
    H.cyl(anchor, 0.09, 0.09, 1.9, 0, 0.95, 0, iron, 14);
    H.torus(anchor, 0.26, 0.07, 0, 2.05, 0, iron);
    H.box(anchor, 1.15, 0.13, 0.13, 0, 1.62, 0, iron);
    var armL = H.cyl(anchor, 0.08, 0.08, 1.0, -0.42, 0.28, 0, iron, 12); armL.rotation.z = 0.95;
    var armR = H.cyl(anchor, 0.08, 0.08, 1.0, 0.42, 0.28, 0, iron, 12); armR.rotation.z = -0.95;
    H.cone(anchor, 0.22, 0.42, -0.82, 0.52, 0, iron, 4).rotation.z = 0.7;
    H.cone(anchor, 0.22, 0.42, 0.82, 0.52, 0, iron, 4).rotation.z = -0.7;
    if (v === 0) {
      var bottle = new THREE.Group(); bottle.position.set(-2.2, 0.22, 5.6); bottle.rotation.set(0, 0.4, Math.PI / 2.15); g.add(bottle);
      var glass = H.mat('#2e8f6e', { rough: .12, metal: .2, opacity: .82 });
      H.cyl(bottle, 0.24, 0.26, 0.95, 0, 0, 0, glass, 20);
      H.cyl(bottle, 0.09, 0.2, 0.42, 0, 0.66, 0, glass, 16);
      H.cyl(bottle, 0.1, 0.1, 0.16, 0, 0.92, 0, H.texMat('wood', '#c9a06b'), 14);
    }
    if (v === 1) {
      var horse = new THREE.Group(); horse.position.set(-2.2, 1.15, 5.2); horse.rotation.y = 0.8; g.add(horse);
      var hm = H.mat('#f2c14e', { rough: .5, emissive: '#f2c14e', ei: .22 });
      H.sph(horse, 0.3, 0, 0, 0, hm, 0.78, 1.25, 0.6);
      H.sph(horse, 0.21, 0.16, 0.52, 0, hm, 1.25, 0.8, 0.7);
      H.cyl(horse, 0.06, 0.09, 0.42, 0.48, 0.46, 0, hm, 12).rotation.z = Math.PI / 2;
      H.cone(horse, 0.09, 0.3, 0.05, 0.82, 0, hm, 8);
      var tail = H.torus(horse, 0.3, 0.085, -0.08, -0.52, 0, hm, 0, 0);
      tail.rotation.y = Math.PI / 2;
      H.cone(horse, 0.2, 0.4, -0.26, 0.12, 0, H.mat('#f08c2e', { rough: .55, emissive: '#f08c2e', ei: .25 }), 4).scale.z = 0.3;
    }
    // Fish schools.
    var schoolColors = ['#ffcf3f', '#1fb6ff', '#ff4f87', '#ff8c1a'];
    for (var fi = 0; fi < 9; fi++) {
      var fx = -5.5 + fi * 0.85, fy = 4.6 + Math.sin(fi * 1.3) * 0.42, fz = -3.4 + Math.cos(fi) * 0.7;
      fish(H, g, fx, fy, fz, 1.25, fi === 4 && v === 1 ? '#ff2e2e' : schoolColors[fi % 4], 1.08);
    }
    for (var fj = 0; fj < 7; fj++) {
      fish(H, g, 3.2 + fj * 0.74, 3.5 + Math.cos(fj * 1.7) * 0.36, 1.9 - fj * 0.3, -1.9, schoolColors[(fj + 1) % 4], 0.92);
    }
    for (var fk = 0; fk < 5; fk++) {
      fish(H, g, -7.6 + fk * 0.68, 2.5 + Math.sin(fk * 1.9) * 0.3, -5.6 + fk * 0.22, 1.05, schoolColors[(fk + 2) % 4], 0.78);
    }
    if (v === 0) fish(H, g, -6.8, 3.1, 2.6, 0.9, '#00d5c4', 1.3);
    // Bubbles.
    var bubbleMat = new THREE.MeshStandardMaterial({
      color: '#dff4ff', roughness: .05, metalness: .1, transparent: true, opacity: .38,
      emissive: '#bfe8ff', emissiveIntensity: .35 });
    var bubbleCols = [[-4.4, -0.8], [2.6, -2.6], [5.4, 4.6]];
    bubbleCols.forEach(function (col, ci) {
      var n = ci === 1 && v === 1 ? 3 : 7;
      for (var bi = 0; bi < n; bi++) {
        var b = H.sph(g, 0.09 + (bi % 3) * 0.045,
          col[0] + Math.sin(bi * 2.1) * 0.16, 0.7 + bi * 0.62, col[1] + Math.cos(bi * 1.7) * 0.12, bubbleMat);
        b.castShadow = false;
      }
    });
    // God rays.
    for (var ri = 0; ri < 5; ri++) {
      var ray = new THREE.Mesh(new THREE.ConeGeometry(1.35, 11, 20, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xcdf6ff, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }));
      ray.position.set(-5.5 + ri * 3.6, 5.4, -3.6 + ri * 0.8);
      ray.rotation.z = 0.32;
      g.add(ray);
    }
  }

  window.WorldDefs.push({
    id: 'harbor', name: 'Harbor Dawn', sub: 'Lighthouse cove at sunrise',
    sky: ['#4a7fb8', '#f7a56b', '#3d6a96'], fog: ['#f0c9a0', 34, 78],
    sun: [0.62, 0.42, -0.35], sunColor: '#ffd9a0', sunLight: '#ffe3b8', sunIntensity: 1.65,
    hemi: ['#cfe4ff', '#7a6a55', 0.72],
    diffs: [
      { label: 'Lighthouse stripes', at: [6.5, 3.6, -2.7] },
      { label: 'Lighthouse lamp', at: [6.5, 6.24, -2.7] },
      { label: 'Sail colour', at: [-4.55, 2.1, 2.85] },
      { label: 'Boat name', at: [0.62, 0.4, 5.05] },
      { label: 'Harbour flag', at: [-1.62, 3.05, -2.1] },
      { label: 'Missing barrel', at: [-6.05, 0.95, 3.95] },
      { label: 'Lit window', at: [-3.05, 1.55, -4.72] },
      { label: 'Bunting colours', at: [-2.35, 3.05, 3.15] },
      { label: 'Buoy colour', at: [3.1, 0.5, 1.15] },
      { label: 'Extra seagull', at: [-6.2, 7.4, -2.2] }
    ],
    build: buildHarbor
  });
  window.WorldDefs.push({
    id: 'reef', name: 'Coral Reef', sub: 'Treasure under the waves',
    sky: ['#0b5e8c', '#2e9cc4', '#063a5c'], fog: ['#1d7fae', 24, 62],
    sun: [0.35, 0.9, 0.25], sunColor: '#dff4ff', sunLight: '#d8f2ff', sunIntensity: 1.65,
    hemi: ['#a8e2ff', '#1d5e6e', 0.9],
    diffs: [
      { label: 'Coral colour', at: [-5.6, 1.5, -1.6] },
      { label: 'Turtle shell', at: [-1.9, 1.75, 0.9] },
      { label: 'Treasure chest', at: [3.6, 0.85, 3.3] },
      { label: 'Pearl in the clam', at: [-4.9, 0.45, 4.42] },
      { label: 'Starfish colour', at: [1.7, 0.25, 5.2] },
      { label: 'Bottle or seahorse', at: [-2.2, 0.8, 5.4] },
      { label: 'Red fish in the school', at: [-2.1, 4.3, -3.55] },
      { label: 'Extra big fish', at: [-6.8, 3.1, 2.6] },
      { label: 'Bubble column', at: [2.6, 2.9, -2.6] },
      { label: 'Anchor', at: [6.2, 1.0, -0.6] }
    ],
    build: buildReef
  });
})();
