// engine.js — procedural textures, PBR materials and building helpers for the 3D dioramas.
(function () {
  'use strict';

  function canvasTexture(size, painter, repeat) {
    var c = document.createElement('canvas');
    c.width = c.height = size;
    painter(c.getContext('2d'), size);
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    if (repeat) tex.repeat.set(repeat, repeat);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function grain(ctx, size, base, flecks, count, alpha) {
    ctx.fillStyle = base; ctx.fillRect(0, 0, size, size);
    for (var i = 0; i < count; i++) {
      ctx.fillStyle = flecks[i % flecks.length];
      ctx.globalAlpha = alpha * (0.4 + Math.random() * 0.6);
      var w = 2 + Math.random() * 9;
      ctx.fillRect(Math.random() * size, Math.random() * size, w, w * (0.4 + Math.random()));
    }
    ctx.globalAlpha = 1;
  }

  var TEXTURES = {};
  function buildTextures() {
    if (TEXTURES.wood) return TEXTURES;
    TEXTURES.wood = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#8a5a34', ['#75502c', '#9c6a3e', '#6b4525'], 500, 0.35);
      ctx.strokeStyle = 'rgba(60,35,15,.75)'; ctx.lineWidth = 3;
      for (var y = 0; y <= s; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(90,55,25,.5)'; ctx.lineWidth = 1.4;
      for (var i = 0; i < 46; i++) {
        var yy = Math.random() * s;
        ctx.beginPath(); ctx.moveTo(0, yy);
        ctx.bezierCurveTo(s * .3, yy + 4, s * .7, yy - 4, s, yy + 2); ctx.stroke();
      }
    }, 1);
    TEXTURES.stone = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#8d9299', ['#7a7f86', '#9ea4ab', '#6e747c'], 900, 0.4);
      ctx.strokeStyle = 'rgba(52,56,62,.8)'; ctx.lineWidth = 4;
      for (var y = 0; y <= s; y += 52) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke(); }
      for (var r = 0; r < 5; r++) for (var x = (r % 2) * 42; x <= s; x += 84) {
        ctx.beginPath(); ctx.moveTo(x, r * 52); ctx.lineTo(x, r * 52 + 52); ctx.stroke();
      }
    }, 1);
    TEXTURES.brick = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#cbb9a4', ['#bfae97'], 200, 0.3);
      var bh = 26, bw = 62;
      for (var r = 0; r * bh < s; r++) for (var x = -bw; x < s + bw; x += bw) {
        var ox = x + (r % 2) * bw / 2;
        ctx.fillStyle = ['#a24a38', '#b25540', '#96422f', '#ac5138'][(r * 7 + x) % 4 < 0 ? 0 : (r + x / bw) % 4];
        ctx.fillRect(ox + 2, r * bh + 2, bw - 4, bh - 4);
        ctx.fillStyle = 'rgba(255,220,190,.18)';
        ctx.fillRect(ox + 2, r * bh + 2, bw - 4, 5);
      }
    }, 1);
    TEXTURES.roof = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#b06a4a', ['#c07a54', '#9c5a3c'], 400, 0.35);
      for (var y = 0; y < s; y += 30) for (var x = 0; x < s; x += 32) {
        ctx.fillStyle = (x / 32 + y / 30) % 2 ? '#c47a52' : '#b06a44';
        ctx.beginPath(); ctx.arc(x + 16, y + 30, 16, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = 'rgba(50,20,10,.55)'; ctx.lineWidth = 2; ctx.stroke();
      }
    }, 2);
    TEXTURES.sand = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#e3c188', ['#d4ae72', '#f0d29c', '#c79f5f'], 2600, 0.5);
      ctx.strokeStyle = 'rgba(180,140,80,.35)'; ctx.lineWidth = 5;
      for (var i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * 38 + 10);
        ctx.bezierCurveTo(s * .3, i * 38 - 8, s * .7, i * 38 + 26, s, i * 38 + 4);
        ctx.stroke();
      }
    }, 3);
    TEXTURES.grass = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#4e8f3f', ['#3f7d33', '#5da34b', '#6fb457'], 1600, 0.55);
      ctx.strokeStyle = 'rgba(30,80,25,.6)'; ctx.lineWidth = 1.6;
      for (var i = 0; i < 700; i++) {
        var x = Math.random() * s, y = Math.random() * s;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2 - Math.random() * 4, y - 5 - Math.random() * 6); ctx.stroke();
      }
    }, 3);
    TEXTURES.snow = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#eef4fb', ['#dde9f5', '#ffffff', '#cfdfef'], 1200, 0.5);
    }, 3);
    TEXTURES.rock = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#6f7680', ['#5d646e', '#828a94', '#4f565f'], 1500, 0.55);
      ctx.strokeStyle = 'rgba(35,40,46,.6)'; ctx.lineWidth = 2;
      for (var i = 0; i < 26; i++) {
        ctx.beginPath();
        var x = Math.random() * s, y = Math.random() * s;
        ctx.moveTo(x, y); ctx.lineTo(x + 30 - Math.random() * 60, y + 20 + Math.random() * 40); ctx.stroke();
      }
    }, 2);
    TEXTURES.concrete = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#565b66', ['#484d57', '#646a75', '#3e434c'], 1800, 0.45);
      ctx.strokeStyle = 'rgba(25,28,34,.8)'; ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, s - 4, s - 4);
      ctx.beginPath(); ctx.moveTo(s / 2, 0); ctx.lineTo(s / 2, s); ctx.stroke();
    }, 3);
    TEXTURES.water = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#1d6f9e', ['#2a86b8', '#175d86', '#3d9ccb'], 700, 0.4);
      ctx.strokeStyle = 'rgba(200,240,255,.5)'; ctx.lineWidth = 2.4;
      for (var i = 0; i < 60; i++) {
        var x = Math.random() * s, y = Math.random() * s, w = 14 + Math.random() * 34;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y); ctx.stroke();
      }
    }, 4);
    TEXTURES.leaves = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#2f6e35', ['#3c8542', '#265a2c', '#4c9a4e', '#5fae57'], 2400, 0.75);
    }, 1);
    TEXTURES.blossom = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#e8a7bf', ['#f4c3d4', '#dd8fab', '#f9dce7', '#d17b9c'], 2400, 0.8);
    }, 1);
    TEXTURES.fabric = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#e8dcc4', ['#dccdaa', '#f4ecd8'], 900, 0.4);
      ctx.strokeStyle = 'rgba(150,130,95,.35)'; ctx.lineWidth = 1;
      for (var i = 0; i < s; i += 5) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
    }, 1);
    TEXTURES.metal = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#9aa7b4', ['#8794a2', '#aebac6', '#78858f'], 700, 0.35);
      ctx.strokeStyle = 'rgba(60,70,82,.75)'; ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, s - 8, s - 8);
      ctx.beginPath(); ctx.moveTo(0, s / 2); ctx.lineTo(s, s / 2); ctx.stroke();
      ctx.fillStyle = 'rgba(50,58,68,.9)';
      [[18, 18], [s - 18, 18], [18, s - 18], [s - 18, s - 18], [18, s / 2], [s - 18, s / 2]].forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, 7); ctx.fill();
      });
    }, 1);
    TEXTURES.solar = canvasTexture(256, function (ctx, s) {
      grain(ctx, s, '#173d75', ['#1d4c8f', '#12325f'], 300, 0.4);
      ctx.strokeStyle = 'rgba(140,200,255,.8)'; ctx.lineWidth = 2;
      for (var i = 0; i <= s; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
    }, 1);
    return TEXTURES;
  }

  var matCache = {};
  function mat(color, opts) {
    opts = opts || {};
    var key = color + '|' + (opts.rough == null ? .82 : opts.rough) + '|' + (opts.metal || 0) +
      '|' + (opts.emissive || '') + '|' + (opts.flat ? 1 : 0) + '|' + (opts.opacity == null ? 1 : opts.opacity);
    if (matCache[key]) return matCache[key];
    var m = new THREE.MeshStandardMaterial({
      color: color,
      roughness: opts.rough == null ? 0.82 : opts.rough,
      metalness: opts.metal || 0,
      flatShading: !!opts.flat,
      transparent: opts.opacity != null && opts.opacity < 1,
      opacity: opts.opacity == null ? 1 : opts.opacity
    });
    if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = opts.ei || 0.85; }
    matCache[key] = m;
    return m;
  }
  function texMat(name, tint, opts) {
    opts = opts || {};
    var key = 'tex|' + name + '|' + (tint || '#ffffff') + '|' + (opts.rough == null ? .9 : opts.rough) + '|' + (opts.metal || 0);
    if (matCache[key]) return matCache[key];
    var tex = buildTextures()[name];
    var m = new THREE.MeshStandardMaterial({
      map: tex, bumpMap: tex, bumpScale: opts.bump == null ? 0.035 : opts.bump,
      color: tint || '#ffffff',
      roughness: opts.rough == null ? 0.9 : opts.rough,
      metalness: opts.metal || 0
    });
    matCache[key] = m;
    return m;
  }

  function put(parent, mesh, x, y, z, ry) {
    mesh.position.set(x || 0, y || 0, z || 0);
    if (ry) mesh.rotation.y = ry;
    mesh.castShadow = true; mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function box(g, w, h, d, x, y, z, material, ry) {
    return put(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material), x, y, z, ry);
  }
  function cyl(g, rt, rb, h, x, y, z, material, seg) {
    return put(g, new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 24), material), x, y, z);
  }
  function cone(g, r, h, x, y, z, material, seg) {
    return put(g, new THREE.Mesh(new THREE.ConeGeometry(r, h, seg || 28), material), x, y, z);
  }
  function sph(g, r, x, y, z, material, sx, sy, sz) {
    var m = put(g, new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), material), x, y, z);
    if (sx) m.scale.set(sx, sy || 1, sz || 1);
    return m;
  }
  function torus(g, r, tube, x, y, z, material, rx, ry) {
    var m = put(g, new THREE.Mesh(new THREE.TorusGeometry(r, tube, 14, 40), material), x, y, z);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    return m;
  }
  // Gabled roof prism along z.
  function roof(g, w, h, d, x, y, z, material, ry) {
    var shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(0, h); shape.closePath();
    var geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
    geo.translate(0, 0, -d / 2);
    return put(g, new THREE.Mesh(geo, material), x, y, z, ry);
  }
  function sign(g, text, w, h, x, y, z, bg, fg, ry, glow) {
    var c = document.createElement('canvas'); c.width = 512; c.height = Math.max(64, 512 * h / w);
    var ctx = c.getContext('2d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = fg; ctx.lineWidth = 10; ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var size = c.height * 0.52;
    ctx.font = '900 ' + size + 'px Arial, sans-serif';
    while (ctx.measureText(text).width > c.width - 50 && size > 18) { size -= 6; ctx.font = '900 ' + size + 'px Arial, sans-serif'; }
    if (glow) { ctx.shadowColor = fg; ctx.shadowBlur = 26; }
    ctx.fillText(text, c.width / 2, c.height / 2 + 2);
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    var m = new THREE.MeshStandardMaterial({
      map: tex, roughness: 0.55, metalness: 0.05,
      emissive: new THREE.Color(glow ? fg : '#000000'), emissiveMap: glow ? tex : null,
      emissiveIntensity: glow ? 1.3 : 0
    });
    var mesh = put(g, new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.09), m), x, y, z, ry);
    return mesh;
  }
  function windowPane(g, w, h, x, y, z, lit, ry) {
    var frame = box(g, w + 0.1, h + 0.1, 0.07, x, y, z, mat('#f3ead8', { rough: .6 }), ry);
    var paneMat = lit
      ? mat('#ffd98a', { emissive: '#ffb347', ei: 1.15, rough: .3 })
      : mat('#9fc6dd', { rough: .12, metal: .55 });
    var off = 0.045;
    var px = x + Math.sin(ry || 0) * off, pz = z + Math.cos(ry || 0) * off;
    box(g, w, h, 0.05, px, y, pz, paneMat, ry);
    box(g, 0.045, h, 0.06, px, y, pz, mat('#f3ead8', { rough: .6 }), ry);
    box(g, w, 0.045, 0.06, px, y, pz, mat('#f3ead8', { rough: .6 }), ry);
    return frame;
  }
  function tree(g, x, z, scale, leafTex, trunkColor) {
    scale = scale || 1;
    cyl(g, 0.13 * scale, 0.2 * scale, 1.5 * scale, x, 0.75 * scale, z, texMat('wood', trunkColor || '#a97c50'));
    var lm = texMat(leafTex || 'leaves', '#ffffff', { rough: .95, bump: .06 });
    sph(g, 0.95 * scale, x, 2.05 * scale, z, lm, 1, 0.92, 1);
    sph(g, 0.68 * scale, x - 0.55 * scale, 1.65 * scale, z + 0.18 * scale, lm);
    sph(g, 0.62 * scale, x + 0.58 * scale, 1.72 * scale, z - 0.12 * scale, lm);
    sph(g, 0.55 * scale, x + 0.1 * scale, 2.62 * scale, z + 0.3 * scale, lm);
  }
  function pine(g, x, z, scale, snowy) {
    scale = scale || 1;
    cyl(g, 0.1 * scale, 0.16 * scale, 0.9 * scale, x, 0.45 * scale, z, texMat('wood', '#8a6844'));
    var green = texMat('leaves', '#7fae7d', { rough: .95, bump: .06 });
    cone(g, 0.85 * scale, 1.5 * scale, x, 1.35 * scale, z, green);
    cone(g, 0.64 * scale, 1.25 * scale, x, 2.05 * scale, z, green);
    cone(g, 0.42 * scale, 1.0 * scale, x, 2.7 * scale, z, green);
    if (snowy) cone(g, 0.3 * scale, 0.55 * scale, x, 2.95 * scale, z, texMat('snow', '#ffffff', { rough: .65 }));
  }
  function rock(g, x, y, z, s, ry) {
    var m = put(g, new THREE.Mesh(new THREE.DodecahedronGeometry(s, 1), texMat('rock', '#c8ccd2', { rough: .95, bump: .08 })), x, y, z, ry || Math.random() * 3);
    m.scale.y = 0.72;
    return m;
  }
  function mountain(g, x, z, r, h, snowLine) {
    var m = cone(g, r, h, x, h / 2, z, texMat('rock', '#aeb6c2', { rough: .96, bump: .1 }), 9);
    m.rotation.y = x * 1.7;
    if (snowLine) {
      var sh = h * 0.34;
      cone(g, r * 0.36, sh, x, h - sh / 2 + 0.02, z, texMat('snow', '#ffffff', { rough: .6 }), 9).rotation.y = x * 1.7;
    }
    return m;
  }
  function cloud(g, x, y, z, s, tint) {
    var m = mat(tint || '#ffffff', { rough: 1, emissive: tint || '#ffffff', ei: 0.22 });
    var grp = new THREE.Group(); grp.position.set(x, y, z); g.add(grp);
    [[0, 0, 0, 1], [-0.8, -0.12, 0.1, 0.72], [0.82, -0.1, -0.05, 0.78], [0.25, 0.3, 0.15, 0.66]].forEach(function (p) {
      var b = sph(grp, 0.62 * s * p[3], p[0] * s, p[1] * s, p[2] * s, m, 1.25, 0.62, 0.9);
      b.castShadow = false;
    });
    return grp;
  }
  function lampPost(g, x, z, lit) {
    cyl(g, 0.05, 0.07, 1.9, x, 0.95, z, mat('#2e343c', { rough: .45, metal: .7 }));
    sph(g, 0.17, x, 2.02, z, lit ? mat('#ffe2a8', { emissive: '#ffb347', ei: 1.6, rough: .3 }) : mat('#cfd8de', { rough: .25, metal: .3 }));
    cone(g, 0.3, 0.24, x, 2.28, z, mat('#2e343c', { rough: .45, metal: .7 }));
  }
  function flagPole(g, x, y, z, h, color, dir) {
    cyl(g, 0.035, 0.045, h, x, y + h / 2, z, mat('#e8e2d4', { rough: .4, metal: .5 }));
    var shape = new THREE.Shape();
    shape.moveTo(0, 0); shape.lineTo(0.78 * (dir || 1), -0.16); shape.lineTo(0, -0.34); shape.closePath();
    var flag = new THREE.Mesh(new THREE.ShapeGeometry(shape),
      new THREE.MeshStandardMaterial({ color: color, roughness: .8, side: THREE.DoubleSide }));
    flag.position.set(x, y + h - 0.04, z); flag.castShadow = true;
    g.add(flag);
  }
  function bunting(g, x1, y1, z1, x2, y2, z2, colors, count) {
    var pts = [];
    for (var i = 0; i <= 24; i++) {
      var t = i / 24;
      pts.push(new THREE.Vector3(
        x1 + (x2 - x1) * t,
        y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * 0.42,
        z1 + (z2 - z1) * t));
    }
    var line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x3a3f47 }));
    g.add(line);
    for (var j = 0; j < count; j++) {
      var tt = (j + 0.5) / count;
      var px = x1 + (x2 - x1) * tt, pz = z1 + (z2 - z1) * tt;
      var py = y1 + (y2 - y1) * tt - Math.sin(tt * Math.PI) * 0.42;
      var shape = new THREE.Shape();
      shape.moveTo(-0.17, 0); shape.lineTo(0.17, 0); shape.lineTo(0, -0.34); shape.closePath();
      var tri = new THREE.Mesh(new THREE.ShapeGeometry(shape),
        new THREE.MeshStandardMaterial({ color: colors[j % colors.length], roughness: .85, side: THREE.DoubleSide }));
      tri.position.set(px, py, pz);
      tri.rotation.y = Math.atan2(x2 - x1, z2 - z1) + Math.PI / 2;
      tri.castShadow = true;
      g.add(tri);
    }
  }

  // Gradient sky dome with a sun glow.
  function skyDome(top, horizon, bottom, sunDir, sunColor) {
    var geo = new THREE.SphereGeometry(90, 32, 18);
    var shader = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(top) },
        horizon: { value: new THREE.Color(horizon) },
        bottom: { value: new THREE.Color(bottom) },
        sunDir: { value: sunDir.clone().normalize() },
        sunColor: { value: new THREE.Color(sunColor || '#fff2cf') }
      },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: [
        'uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom;',
        'uniform vec3 sunDir; uniform vec3 sunColor; varying vec3 vDir;',
        'void main(){',
        ' float h = clamp(vDir.y, -1.0, 1.0);',
        ' vec3 col = mix(horizon, top, smoothstep(-0.14, 0.12, h));',
        ' if (h < -0.14) col = mix(col, bottom, smoothstep(-0.14, -0.55, h));',
        ' float s = max(dot(normalize(vDir), sunDir), 0.0);',
        ' col += sunColor * (pow(s, 220.0) * 1.5 + pow(s, 9.0) * 0.32);',
        ' gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n')
    });
    var mesh = new THREE.Mesh(geo, shader);
    mesh.renderOrder = -10;
    return mesh;
  }

  // Scene scaffold: sky, fog, lights, diorama plinth.
  function makeScene(cfg) {
    var scene = new THREE.Scene();
    var sunDir = new THREE.Vector3(cfg.sun[0], cfg.sun[1], cfg.sun[2]);
    scene.add(skyDome(cfg.sky[0], cfg.sky[1], cfg.sky[2], sunDir, cfg.sunColor));
    if (cfg.fog) scene.fog = new THREE.Fog(new THREE.Color(cfg.fog[0]), cfg.fog[1], cfg.fog[2]);
    var hemi = new THREE.HemisphereLight(cfg.hemi[0], cfg.hemi[1], cfg.hemi[2]);
    scene.add(hemi);
    var sun = new THREE.DirectionalLight(cfg.sunLight || '#fff1d6', cfg.sunIntensity || 1.55);
    sun.position.copy(sunDir.clone().multiplyScalar(30));
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -15; sun.shadow.camera.right = 15;
    sun.shadow.camera.top = 15; sun.shadow.camera.bottom = -15;
    sun.shadow.camera.near = 4; sun.shadow.camera.far = 70;
    sun.shadow.bias = -0.0006;
    sun.shadow.radius = 4;
    scene.add(sun);
    var fill = new THREE.DirectionalLight('#bcd6ff', 0.28);
    fill.position.set(-14, 10, 18);
    scene.add(fill);
    if (cfg.plinth !== false) {
      var plinth = cyl(scene, 10.6, 11.3, 1.1, 0, -0.56, 0, texMat('wood', '#b98a5c', { rough: .7 }), 56);
      plinth.castShadow = false;
      var rim = torus(scene, 10.62, 0.14, 0, -0.02, 0, mat('#6e4a2a', { rough: .55 }), Math.PI / 2);
      rim.castShadow = false;
    }
    return scene;
  }
  function groundDisc(g, r, material, y) {
    var m = cyl(g, r, r, 0.24, 0, (y || 0) - 0.12, 0, material, 56);
    m.castShadow = false;
    return m;
  }
  function waterDisc(g, r, color, y) {
    var m = new THREE.Mesh(
      new THREE.CircleGeometry(r, 56),
      new THREE.MeshStandardMaterial({
        map: buildTextures().water, bumpMap: buildTextures().water, bumpScale: 0.05,
        color: color || '#a8d4ee', roughness: 0.14, metalness: 0.32,
        transparent: true, opacity: 0.94
      }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = y == null ? 0.02 : y;
    m.receiveShadow = true;
    g.add(m);
    return m;
  }

  window.AtlasEngine = {
    buildTextures: buildTextures, mat: mat, texMat: texMat,
    box: box, cyl: cyl, cone: cone, sph: sph, torus: torus, roof: roof,
    sign: sign, windowPane: windowPane, tree: tree, pine: pine, rock: rock,
    mountain: mountain, cloud: cloud, lampPost: lampPost, flagPole: flagPole,
    bunting: bunting, makeScene: makeScene, groundDisc: groundDisc, waterDisc: waterDisc
  };
})();
