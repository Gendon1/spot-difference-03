// game.js — Twin Worlds Atlas 3D: synced twin dioramas, markers, scoring and input.
(function () {
  'use strict';
  var H = window.AtlasEngine;
  var WORLDS = window.WorldDefs;
  var $ = function (id) { return document.getElementById(id); };

  // Deterministic build randomness: both twin worlds scatter identically.
  function seededBuild(seed, fn) {
    var original = Math.random;
    var state = seed >>> 0;
    Math.random = function () {
      state = (state + 0x6D2B79F5) >>> 0;
      var t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    try { return fn(); } finally { Math.random = original; }
  }

  function makeRenderer(wrap) {
    var renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    wrap.appendChild(renderer.domElement);
    return renderer;
  }

  var panels = [
    { wrap: $('wrap-left'), markers: $('markers-left'), variant: 0 },
    { wrap: $('wrap-right'), markers: $('markers-right'), variant: 1 }
  ];
  panels.forEach(function (p) {
    p.renderer = makeRenderer(p.wrap);
    p.camera = new THREE.PerspectiveCamera(38, 1.35, 0.1, 220);
  });

  var sceneCache = {};
  function getScene(worldIdx, variant) {
    var key = worldIdx + ':' + variant;
    if (sceneCache[key]) return sceneCache[key];
    var def = WORLDS[worldIdx];
    var scene = seededBuild(9100 + worldIdx * 131, function () {
      var s = H.makeScene(def);
      def.build(s, variant, H);
      return s;
    });
    sceneCache[key] = scene;
    return scene;
  }

  // Orbit state shared by both panels so the twins always match.
  var orbit = { yaw: 0, pitch: 0.46, dist: 19.2, sway: true, zoomed: false };
  var CAM_TARGET = new THREE.Vector3(0, 1.9, -0.4);
  function placeCamera(camera, swayYaw) {
    var yaw = orbit.yaw + (swayYaw || 0);
    var cp = Math.cos(orbit.pitch), sp = Math.sin(orbit.pitch);
    camera.position.set(
      CAM_TARGET.x + Math.sin(yaw) * cp * orbit.dist,
      CAM_TARGET.y + sp * orbit.dist,
      CAM_TARGET.z + Math.cos(yaw) * cp * orbit.dist);
    camera.lookAt(CAM_TARGET);
  }

  // ---- Game state -------------------------------------------------------
  var state = {
    world: 0,
    found: WORLDS.map(function () { return []; }),
    score: 0, streak: 0, bestStreak: 0, mistakes: 0,
    hints: 3, seconds: 0, running: false, hintIdx: -1, hintUntil: 0,
    completedAt: {}
  };
  var best = 0;
  try { best = parseInt(localStorage.getItem('twin-worlds-3d-best') || '0', 10) || 0; } catch (e) { best = 0; }

  function foundSet() { return state.found[state.world]; }
  function campaignFound() {
    return state.found.reduce(function (sum, arr) { return sum + arr.length; }, 0);
  }
  function fmtTime(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  var toastTimer = 0;
  function toast(text, bad) {
    var el = $('toast');
    el.textContent = text;
    el.className = 'show' + (bad ? ' bad' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.className = ''; }, 2100);
  }

  function refreshHud() {
    var def = WORLDS[state.world];
    var found = foundSet().length;
    $('stat-world').textContent = def.name;
    $('stat-found').textContent = found + ' / 10';
    $('stat-left').textContent = (10 - found) + ' left';
    $('stat-score').textContent = state.score;
    $('stat-streak').textContent = 'x' + state.streak;
    $('stat-time').textContent = fmtTime(state.seconds);
    $('stat-hints').textContent = state.hints;
    var campaign = campaignFound();
    $('campaign-fill').style.width = (campaign / 80 * 100) + '%';
    $('campaign-text').textContent = 'Campaign ' + campaign + ' / 80 differences';
    document.querySelectorAll('.strip-card').forEach(function (card, idx) {
      card.classList.toggle('active', idx === state.world);
      card.classList.toggle('cleared', state.found[idx].length === 10);
      var label = card.querySelector('b');
      if (label) label.textContent = state.found[idx].length + '/10';
    });
  }

  // ---- Markers ----------------------------------------------------------
  var markerEls = [[], []];
  function rebuildMarkers() {
    panels.forEach(function (p, pi) {
      p.markers.innerHTML = '';
      markerEls[pi] = WORLDS[state.world].diffs.map(function () {
        var el = document.createElement('div');
        el.className = 'marker';
        el.style.display = 'none';
        p.markers.appendChild(el);
        return el;
      });
    });
  }
  var projVec = new THREE.Vector3();
  function projectPoint(panelIdx, at) {
    var p = panels[panelIdx];
    projVec.set(at[0], at[1], at[2]).project(p.camera);
    var rect = p.wrap.getBoundingClientRect();
    return {
      x: (projVec.x * 0.5 + 0.5) * rect.width,
      y: (-projVec.y * 0.5 + 0.5) * rect.height,
      behind: projVec.z > 1
    };
  }
  function updateMarkers() {
    var def = WORLDS[state.world];
    var found = foundSet();
    var now = performance.now();
    panels.forEach(function (p, pi) {
      def.diffs.forEach(function (diff, idx) {
        var el = markerEls[pi][idx];
        var isFound = found.indexOf(idx) >= 0;
        var isHint = idx === state.hintIdx && now < state.hintUntil;
        if (!isFound && !isHint) { el.style.display = 'none'; return; }
        var pt = projectPoint(pi, diff.at);
        el.style.display = pt.behind ? 'none' : 'block';
        el.style.left = pt.x + 'px';
        el.style.top = pt.y + 'px';
        el.className = 'marker' + (isHint && !isFound ? ' hint-pulse' : '');
      });
    });
  }

  // ---- Thumbnails / atlas ----------------------------------------------
  var thumbRenderer = null;
  function worldThumbnail(worldIdx) {
    if (!thumbRenderer) {
      thumbRenderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      thumbRenderer.shadowMap.enabled = true;
      thumbRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
      thumbRenderer.outputEncoding = THREE.sRGBEncoding;
      thumbRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      thumbRenderer.toneMappingExposure = 1.12;
      thumbRenderer.setSize(420, 252);
    }
    var cam = new THREE.PerspectiveCamera(38, 420 / 252, 0.1, 220);
    var saved = { yaw: orbit.yaw, pitch: orbit.pitch, dist: orbit.dist };
    orbit.yaw = 0; orbit.pitch = 0.46; orbit.dist = 19.2;
    placeCamera(cam, 0);
    orbit.yaw = saved.yaw; orbit.pitch = saved.pitch; orbit.dist = saved.dist;
    thumbRenderer.render(getScene(worldIdx, 0), cam);
    return thumbRenderer.domElement.toDataURL('image/jpeg', 0.82);
  }
  var thumbs = [];
  function buildAtlas() {
    thumbs = WORLDS.map(function (_, idx) { return worldThumbnail(idx); });
    var strip = $('atlas-strip');
    strip.innerHTML = '';
    WORLDS.forEach(function (def, idx) {
      var card = document.createElement('button');
      card.className = 'strip-card';
      card.type = 'button';
      card.innerHTML = '<img alt=""><span><em></em><b>0/10</b></span>';
      card.querySelector('img').src = thumbs[idx];
      card.querySelector('em').textContent = (idx + 1) + '. ' + def.name;
      card.querySelector('em').style.fontStyle = 'normal';
      card.addEventListener('click', function () { setWorld(idx); });
      strip.appendChild(card);
    });
    var grid = $('atlas-grid');
    grid.innerHTML = '';
    WORLDS.forEach(function (def, idx) {
      var card = document.createElement('button');
      card.className = 'atlas-world';
      card.type = 'button';
      card.innerHTML = '<img alt=""><div class="aw-body"><h3></h3><p></p><span class="aw-state"></span></div>';
      card.querySelector('img').src = thumbs[idx];
      card.querySelector('h3').textContent = (idx + 1) + '. ' + def.name;
      card.querySelector('p').textContent = def.sub;
      card.addEventListener('click', function () {
        $('atlas-overlay').hidden = true;
        setWorld(idx);
      });
      grid.appendChild(card);
    });
  }
  function refreshAtlasStates() {
    document.querySelectorAll('.atlas-world').forEach(function (card, idx) {
      var el = card.querySelector('.aw-state');
      var n = state.found[idx].length;
      el.textContent = n === 10 ? '✓ cleared' : n + ' / 10 found';
      el.classList.toggle('done', n === 10);
    });
  }

  // ---- World switching / completion ------------------------------------
  function setWorld(idx) {
    state.world = idx;
    state.hints = 3;
    state.hintIdx = -1;
    $('complete-overlay').hidden = true;
    rebuildMarkers();
    refreshHud();
    window.AtlasAudio.click();
  }
  function worldComplete() {
    var def = WORLDS[state.world];
    var campaign = campaignFound();
    var worldsDone = state.found.filter(function (a) { return a.length === 10; }).length;
    var stars = state.mistakes === 0 ? 3 : state.mistakes <= 3 ? 2 : 1;
    $('complete-title').textContent = campaign === 80
      ? 'Whole atlas cleared!' : def.name + ' cleared!';
    $('complete-lines').innerHTML =
      '10 / 10 differences found in ' + fmtTime(state.seconds) + '<br>' +
      'Mistakes ' + state.mistakes + ' · Best streak x' + state.bestStreak + ' · Score ' + state.score + '<br>' +
      'Campaign ' + campaign + ' / 80 differences · ' + worldsDone + ' / 8 worlds done';
    $('complete-stars').innerHTML = '★★★'.split('').map(function (s, i) {
      return i < stars ? s : '<span class="dim">' + s + '</span>';
    }).join('');
    $('complete-overlay').hidden = false;
    window.AtlasAudio.complete();
    if (state.score > best) {
      best = state.score;
      try { localStorage.setItem('twin-worlds-3d-best', String(best)); } catch (e) { /* private mode */ }
    }
  }

  // ---- Finding differences ----------------------------------------------
  function markFound(idx) {
    var def = WORLDS[state.world];
    foundSet().push(idx);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    var gain = 100 + state.streak * 15;
    state.score += gain;
    state.hintIdx = -1;
    toast('Found: ' + def.diffs[idx].label + '! +' + gain + ' · ' + (10 - foundSet().length) + ' left');
    window.AtlasAudio.found(state.streak);
    refreshHud();
    if (foundSet().length === 10) setTimeout(worldComplete, 650);
  }
  function markWrong(panelIdx, x, y) {
    state.mistakes += 1;
    state.streak = 0;
    state.seconds += 5;
    state.score = Math.max(0, state.score - 25);
    toast('Not a difference · +5s', true);
    window.AtlasAudio.wrong();
    var panelEl = panelIdx === 0 ? $('panel-left') : $('panel-right');
    panelEl.classList.remove('shake');
    void panelEl.offsetWidth;
    panelEl.classList.add('shake');
    var xEl = document.createElement('div');
    xEl.className = 'wrong-x';
    xEl.textContent = '✕';
    xEl.style.left = x + 'px';
    xEl.style.top = y + 'px';
    panels[panelIdx].markers.appendChild(xEl);
    setTimeout(function () { xEl.remove(); }, 750);
    refreshHud();
  }
  function tryClick(panelIdx, x, y) {
    if (!state.running) state.running = true;
    var def = WORLDS[state.world];
    var bestIdx = -1, bestDist = 58;
    def.diffs.forEach(function (diff, idx) {
      if (foundSet().indexOf(idx) >= 0) return;
      var pt = projectPoint(panelIdx, diff.at);
      var d = Math.hypot(pt.x - x, pt.y - y);
      if (d < bestDist) { bestDist = d; bestIdx = idx; }
    });
    if (bestIdx >= 0) markFound(bestIdx);
    else markWrong(panelIdx, x, y);
  }
  function useHint() {
    if (state.hints <= 0) { toast('No hints left in this world', true); return; }
    var remaining = WORLDS[state.world].diffs
      .map(function (_, idx) { return idx; })
      .filter(function (idx) { return foundSet().indexOf(idx) < 0; });
    if (!remaining.length) return;
    state.hints -= 1;
    state.hintIdx = remaining[Math.floor(Math.random() * remaining.length)];
    state.hintUntil = performance.now() + 2600;
    toast('Hint: follow the golden ring');
    window.AtlasAudio.hint();
    refreshHud();
  }
  function toggleZoom() {
    orbit.zoomed = !orbit.zoomed;
    orbit.dist = orbit.zoomed ? 12.4 : 19.2;
    $('btn-zoom').classList.toggle('on', orbit.zoomed);
    toast(orbit.zoomed ? 'Zoom on — drag to look around' : 'Zoom off');
  }

  // ---- Pointer: drag orbits both, click hunts ---------------------------
  panels.forEach(function (p, pi) {
    var drag = null;
    p.wrap.addEventListener('pointerdown', function (ev) {
      drag = { x: ev.clientX, y: ev.clientY, yaw: orbit.yaw, pitch: orbit.pitch, moved: 0 };
      p.wrap.setPointerCapture(ev.pointerId);
    });
    p.wrap.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
      if (drag.moved > 6) {
        orbit.yaw = Math.max(-0.85, Math.min(0.85, drag.yaw - dx * 0.0042));
        orbit.pitch = Math.max(0.16, Math.min(0.95, drag.pitch + dy * 0.0032));
      }
    });
    p.wrap.addEventListener('pointerup', function (ev) {
      if (drag && drag.moved <= 6) {
        var rect = p.wrap.getBoundingClientRect();
        tryClick(pi, ev.clientX - rect.left, ev.clientY - rect.top);
      }
      drag = null;
    });
    p.wrap.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      orbit.dist = Math.max(11.5, Math.min(27, orbit.dist + Math.sign(ev.deltaY) * 1.6));
      orbit.zoomed = orbit.dist < 17;
      $('btn-zoom').classList.toggle('on', orbit.zoomed);
    }, { passive: false });
  });

  // ---- Keyboard reticle ---------------------------------------------------
  var reticle = { on: false, x: 0.3, y: 0.5 };
  function drawReticle() {
    var stage = $('stage').getBoundingClientRect();
    var el = $('reticle');
    el.style.display = reticle.on ? 'block' : 'none';
    el.style.left = (reticle.x * stage.width) + 'px';
    el.style.top = (reticle.y * stage.height) + 'px';
  }
  document.addEventListener('keydown', function (ev) {
    var key = ev.key.toLowerCase();
    if (key >= '1' && key <= '8') { setWorld(parseInt(key, 10) - 1); return; }
    if (key === 'h') { useHint(); return; }
    if (key === 'm') { toggleZoom(); return; }
    if (key === 'n') { setWorld((state.world + 1) % 8); return; }
    if (key === 'escape') {
      var overlay = $('atlas-overlay');
      overlay.hidden = !overlay.hidden;
      if (!overlay.hidden) refreshAtlasStates();
      return;
    }
    var step = ev.shiftKey ? 0.045 : 0.018;
    var moved = true;
    if (key === 'arrowleft' || key === 'a') reticle.x -= step;
    else if (key === 'arrowright' || key === 'd') reticle.x += step;
    else if (key === 'arrowup' || key === 'w') reticle.y -= step;
    else if (key === 'arrowdown' || key === 's') reticle.y += step;
    else moved = false;
    if (moved) {
      ev.preventDefault();
      reticle.on = true;
      reticle.x = Math.max(0.01, Math.min(0.99, reticle.x));
      reticle.y = Math.max(0.01, Math.min(0.99, reticle.y));
      drawReticle();
      return;
    }
    if ((key === 'enter' || key === ' ') && reticle.on) {
      ev.preventDefault();
      var stage = $('stage').getBoundingClientRect();
      var px = reticle.x * stage.width, py = reticle.y * stage.height;
      panels.forEach(function (p, pi) {
        var rect = p.wrap.getBoundingClientRect();
        var lx = px - (rect.left - stage.left), ly = py - (rect.top - stage.top);
        if (lx >= 0 && lx <= rect.width && ly >= 0 && ly <= rect.height) tryClick(pi, lx, ly);
      });
    }
  });

  $('btn-hint').addEventListener('click', useHint);
  $('btn-zoom').addEventListener('click', toggleZoom);
  $('btn-atlas').addEventListener('click', function () {
    refreshAtlasStates();
    $('atlas-overlay').hidden = false;
  });
  $('btn-atlas-close').addEventListener('click', function () { $('atlas-overlay').hidden = true; });
  $('btn-restart').addEventListener('click', function () {
    state.found[state.world] = [];
    state.streak = 0;
    setWorld(state.world);
    toast('World restarted');
  });
  $('btn-next').addEventListener('click', function () { setWorld((state.world + 1) % 8); });
  $('btn-complete-next').addEventListener('click', function () { setWorld((state.world + 1) % 8); });
  $('btn-complete-atlas').addEventListener('click', function () {
    $('complete-overlay').hidden = true;
    refreshAtlasStates();
    $('atlas-overlay').hidden = false;
  });

  setInterval(function () {
    if (state.running && $('complete-overlay').hidden) {
      state.seconds += 1;
      $('stat-time').textContent = fmtTime(state.seconds);
    }
  }, 1000);

  // ---- Resize + render loop ----------------------------------------------
  function resize() {
    panels.forEach(function (p) {
      var rect = p.wrap.getBoundingClientRect();
      p.renderer.setSize(Math.max(50, rect.width), Math.max(50, rect.height));
      p.camera.aspect = rect.width / Math.max(50, rect.height);
      p.camera.updateProjectionMatrix();
    });
    drawReticle();
  }
  window.addEventListener('resize', resize);

  var startTime = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    var t = (now - startTime) / 1000;
    var sway = orbit.sway ? Math.sin(t * 0.42) * 0.035 : 0;
    panels.forEach(function (p) {
      placeCamera(p.camera, sway);
      p.renderer.render(getScene(state.world, p.variant), p.camera);
    });
    updateMarkers();
  }

  // ---- Screenshot states (real in-game states for the dossier) ----------
  function applyShot(name) {
    orbit.sway = false;
    if (name === 'cover') {
      state.world = 0;
      state.found[0] = [0, 1, 2, 5];
      state.score = 460; state.streak = 4; state.bestStreak = 4;
      state.seconds = 74; state.hints = 2;
      toast('Found: Sail colour! +145 · 6 left');
    } else if (name === 'atlas') {
      state.found[0] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      state.found[1] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      state.found[2] = [0, 1, 2];
      state.world = 2;
      refreshAtlasStates();
      $('atlas-overlay').hidden = false;
    } else if (name === 'neon') {
      state.world = 6;
      state.found[6] = [1, 2, 4];
      state.score = 1730; state.streak = 3; state.bestStreak = 5;
      state.seconds = 96; state.hints = 3;
      orbit.dist = 16.8; orbit.zoomed = true; orbit.yaw = -0.1;
      $('btn-zoom').classList.add('on');
      toast('Zoom on — read the neon sign');
    } else if (name === 'complete') {
      state.found[0] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      state.found[1] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      state.world = 3;
      state.found[3] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      state.score = 3260; state.streak = 7; state.bestStreak = 7;
      state.seconds = 148; state.mistakes = 1; state.hints = 1;
      rebuildMarkers(); refreshHud();
      worldComplete();
      return;
    }
    rebuildMarkers();
    refreshHud();
  }

  // ---- Boot ---------------------------------------------------------------
  buildAtlas();
  rebuildMarkers();
  resize();
  refreshHud();
  var shot = (location.hash.match(/shot=([a-z]+)/) || [])[1];
  if (shot) applyShot(shot);
  requestAnimationFrame(frame);

  // Verification hooks (used by headless tests; harmless in play).
  window.__atlas3d = {
    worlds: WORLDS.map(function (d) { return { id: d.id, name: d.name, diffs: d.diffs.length }; }),
    setWorld: setWorld,
    state: function () {
      return {
        world: state.world, found: foundSet().slice(), score: state.score,
        mistakes: state.mistakes, hints: state.hints, campaign: campaignFound()
      };
    },
    projectDiff: function (panelIdx, diffIdx) {
      placeCamera(panels[panelIdx].camera, 0);
      return projectPoint(panelIdx, WORLDS[state.world].diffs[diffIdx].at);
    },
    panelSize: function (panelIdx) {
      var rect = panels[panelIdx].wrap.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    },
    setSway: function (on) { orbit.sway = !!on; },
    captureVariant: function (worldIdx, variant) {
      var renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setSize(640, 450);
      var cam = new THREE.PerspectiveCamera(38, 640 / 450, 0.1, 220);
      var saved = { yaw: orbit.yaw, pitch: orbit.pitch, dist: orbit.dist };
      orbit.yaw = 0; orbit.pitch = 0.46; orbit.dist = 19.2;
      placeCamera(cam, 0);
      orbit.yaw = saved.yaw; orbit.pitch = saved.pitch; orbit.dist = saved.dist;
      renderer.render(getScene(worldIdx, variant), cam);
      var points = WORLDS[worldIdx].diffs.map(function (diff) {
        projVec.set(diff.at[0], diff.at[1], diff.at[2]).project(cam);
        return { x: (projVec.x * 0.5 + 0.5) * 640, y: (-projVec.y * 0.5 + 0.5) * 450, label: diff.label };
      });
      var url = renderer.domElement.toDataURL('image/png');
      renderer.dispose();
      return { dataUrl: url, points: points };
    }
  };
})();
