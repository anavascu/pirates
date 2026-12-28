/* Pirates Mystery - el juego: titulo, jugadores, dialogos, cuaderno y orden de los turnos. ES5. */
var PM = PM || {};
PM.VERSION = 10;

(function () {
  var el = function (a, b, c) { return PM.el(a, b, c); };
  var ink = '#2a1200';
  var G = null;
  PM.G = function () { return G; };
  PM.setG = function (g) { G = g; };

  /* ---------- Escena con decorado animado ---------- */
  var anims = [];
  PM.anim = function (fn) { anims.push(fn); };
  PM.stage = function (sceneName, arg) {
    var root = PM.newScene();
    root.removeAttribute('transform');
    anims = [];
    var sc = sceneName ? PM.scenes[sceneName](root, arg) : { update: function () {} };
    var t = 0;
    PM.loop(function (dt) {
      t += dt;
      sc.update(t, dt);
      var i;
      for (i = 0; i < anims.length; i++) { anims[i](t, dt); }
    });
    sc.root = root;
    sc.actors = el('g', null, root);
    sc.ui = el('g', null, root);
    return sc;
  };

  /* ---------- Monedas ---------- */
  PM.coinBox = function (parent) {
    var g = el('g', { transform: 'translate(1400,20)' }, parent);
    el('rect', { x: 0, y: 0, width: 180, height: 70, rx: 22, fill: 'rgba(0,0,0,0.45)' }, g);
    PM.drawCoin(g, 38, 35, 22);
    var t = PM.text(g, 115, 55, String(G ? G.coins : 0), 46, '#ffd23f');
    return { set: function (n) { t.textContent = String(n); } };
  };
  PM.addCoins = function (n) { if (G) { G.coins = Math.max(0, G.coins + n); } };

  /* ---------- Dialogos con voz ---------- */
  function wrap(s, max) {
    var w = s.split(' '), lines = [], cur = '', i;
    for (i = 0; i < w.length; i++) {
      if ((cur + ' ' + w[i]).length > max && cur) { lines.push(cur); cur = w[i]; } else { cur = cur ? cur + ' ' + w[i] : w[i]; }
    }
    if (cur) { lines.push(cur); }
    return lines;
  }
  function portrait(g, who) {
    if (who === 'captain') { PM.drawCaptainHead(g, 110, 795, 0.62); }
    else if (who === 'crackers') { PM.drawParrot(g, 115, 870, 0.75); }
    else if (who === 'narrator') {
      el('circle', { cx: 110, cy: 790, r: 70, fill: '#ffd23f', stroke: ink, 'stroke-width': 5 }, g);
      el('path', { d: 'M65,770 q22,-14 45,0 v55 q-22,-14 -45,0 z M110,770 q22,-14 45,0 v55 q-22,-14 -45,0 z', fill: '#fffbe8', stroke: ink, 'stroke-width': 4 }, g);
    } else if (PM.SUSPECT_LOOK[who]) {
      PM.drawSuspectBadge(g, who, 110, 790, 72, { scarf: G && G.c ? G.c.scarf[who] : null });
    } else {
      var m = PM.member(who);
      el('circle', { cx: 110, cy: 790, r: 72, fill: '#fffbe8', stroke: ink, 'stroke-width': 5 }, g);
      PM.drawPirate(g, m, 110, 930, 0.55);
    }
  }
  var NAMES = { captain: 'Captain Cheesy Toes', narrator: '', crackers: 'Crackers' };
  /* lines: [{ who, id, text, before: function }] ; done: al terminar */
  PM.talk = function (parent, lines, done) {
    var i = -1, g = el('g', null, parent), token = 0;
    function next() {
      i++;
      token++;
      PM.clear(g);
      if (i >= lines.length) {
        if (g.parentNode) { g.parentNode.removeChild(g); }
        PM.onKey(function () {});
        if (done) { done(); }
        return;
      }
      var L = lines[i], my = token;
      if (L.before) { L.before(); }
      var narr = L.who === 'narrator';
      el('rect', { x: 20, y: 700, width: 1560, height: 180, rx: 34, fill: narr ? 'rgba(20,10,40,0.82)' : '#fffbe8', stroke: narr ? '#ffd23f' : ink, 'stroke-width': 6 }, g);
      portrait(g, L.who);
      var nm = NAMES[L.who] !== undefined ? NAMES[L.who] : (PM.suspect(L.who) ? PM.suspect(L.who).name : PM.member(L.who).name);
      if (nm) { PM.text(g, 220, 748, nm, 32, narr ? '#ffd23f' : '#9c4a1a', { 'text-anchor': 'start' }); }
      var ls = wrap(L.text, 54), k;
      for (k = 0; k < ls.length && k < 3; k++) { PM.text(g, 220, (nm ? 800 : 780) + k * 50, ls[k], 42, narr ? '#fff' : '#2a1200', { 'text-anchor': 'start' }); }
      var tri = el('path', { d: 'M1530,840 l20,0 l-10,14 z', fill: narr ? '#ffd23f' : ink }, g);
      PM.anim(function (t) { tri.setAttribute('transform', 'translate(0,' + (Math.sin(t * 6) * 4) + ')'); });
      PM.onKey(function (key) { if (key === 'ok' && my === token) { PM.stopVoice(); next(); } });
      PM.say(L.id, L.text, function () { setTimeout(function () { if (my === token) { next(); } }, L.pause || 500); });
    }
    next();
  };

  /* ---------- Turno: "X... it's your turn!" ---------- */
  PM.nextPlayer = function () {
    var id = G.players[G.turn % G.players.length];
    G.turn++;
    return PM.member(id);
  };
  PM.yourTurn = function (m, label, done) {
    var sc = PM.stage('deck', false), r = sc.root;
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'rgba(0,30,60,0.35)' }, sc.ui);
    var pg = el('g', null, sc.ui);
    PM.drawPirate(pg, m, 0, 0, 1.3);
    PM.anim(function (t) { PM.set(pg, { transform: 'translate(800,' + (760 - Math.abs(Math.sin(t * 4)) * 25) + ')' }); });
    PM.bigText(sc.ui, 800, 150, m.name + ", it's your turn!", 86);
    if (label) { PM.bigText(sc.ui, 800, 250, label, 64, '#fff'); }
    PM.coinBox(sc.ui);
    var gone = false;
    function go() { if (!gone) { gone = true; PM.stopVoice(); done(); } }
    PM.onKey(function (k) { if (k === 'ok') { go(); } });
    PM.say('turn_' + m.id, m.name + ", it's your turn!", function () { setTimeout(go, 900); });
  };

  /* ---------- Cuaderno de detective ---------- */
  /* mode: 'view' (OK cierra) o 'vote' (tachar con OK, Done para terminar) */
  PM.notebook = function (mode, done) {
    var sc = PM.stage(null), r = sc.root, c = G.c;
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#3d2a1e' }, r);
    el('rect', { x: 60, y: 30, width: 1480, height: 840, rx: 30, fill: '#fdf3d0', stroke: ink, 'stroke-width': 8 }, r);
    var i;
    for (i = 0; i < 12; i++) { el('circle', { cx: 130 + i * 122, cy: 30, r: 16, fill: '#adb5bd', stroke: ink, 'stroke-width': 4 }, r); }
    PM.bigText(r, 800, 115, 'Detective Notebook', 70);
    /* pistas encontradas */
    var clues = [];
    if (G.known.sole) { clues.push('Footprint: ' + (c.soleClue === 'star' ? 'STAR' : 'ANCHOR')); }
    if (G.known.scarf) { clues.push('Sash thread: ' + c.scarfClue.toUpperCase()); }
    if (G.heardText) { clues.push('Crackers: "' + G.heardText.replace(/Squawk! /g, '').replace(/ Squawk!/g, '').replace(' The map is mine! ', ' ... ') + '"'); }
    if (G.known.bottle) { clues.push('Bottle: signed ' + PM.suspect(c.traitor).job.toUpperCase()); }
    if (!clues.length) { PM.text(r, 800, 168, 'No clues yet... keep investigating!', 34, '#1d3557'); }
    else if (clues.length <= 2) { PM.text(r, 800, 168, clues.join('  \u2022  '), 32, '#1d3557'); }
    else {
      PM.text(r, 800, 156, clues.slice(0, 2).join('  \u2022  '), 27, '#1d3557');
      PM.text(r, 800, 190, clues.slice(2).join('  \u2022  '), 27, '#c1121f');
    }
    var cards = [], cx = [330, 800, 1270], cy = [215, 520];
    var focus = 0, ring = el('g'), crossG = el('g');
    for (i = 0; i < 6; i++) {
      var s = PM.SUSPECTS[i], x = cx[i % 3], y = cy[Math.floor(i / 3)], g = el('g', null, r);
      el('rect', { x: x - 220, y: y, width: 440, height: 290, rx: 20, fill: '#fffbe8', stroke: '#8b5a2b', 'stroke-width': 4 }, g);
      PM.drawSuspectBadge(g, s.id, x - 150, y + 72, 56, { scarf: c.scarf[s.id] });
      PM.text(g, x + 50, y + 60, s.name, s.name.length > 12 ? 30 : 36, ink);
      PM.text(g, x + 50, y + 100, s.job, 28, '#6b4426');
      var lines = [];
      if (G.known.sole && c.sole[s.id] === c.soleClue) { lines.push({ t: 'Boots MATCH the footprint!', hot: true }); }
      if (G.known.scarf) { lines.push({ t: 'Sash: ' + c.scarf[s.id] }); }
      var n = G.notes[s.id];
      if (n && n.saw) { lines.push({ t: 'Saw ' + PM.suspect(n.saw).name + ' sneaking!', hot: true }); }
      else if (n) { lines.push({ t: 'Night: ' + PM.placeText(n.alibi) }); }
      if (G.known.alone) { lines.push(c.alone.indexOf(s.id) >= 0 ? { t: 'Afternoon: ALONE!', hot: true } : { t: 'Afternoon: fishing (seen)' }); }
      if (G.secretShown && s.id === c.h1) { lines.push({ t: 'Secret: ' + PM.SECRET_SHORT[s.id][c.secret1], good: true }); }
      var k;
      if (lines.length > 4) { lines = lines.slice(lines.length - 4); }
      for (k = 0; k < lines.length; k++) {
        PM.text(g, x - 200, y + 160 + k * 31, lines[k].t, 25, lines[k].hot ? '#c1121f' : (lines[k].good ? '#2b9348' : '#1d3557'), { 'text-anchor': 'start' });
      }
      if (G.known.sole && c.sole[s.id] === c.soleClue) { PM.drawSoleIcon(g, x + 175, y + 225, 0.3, c.sole[s.id]); }
      cards.push({ x: x, y: y, id: s.id });
      (function (n2) { PM.clickable(g, function () { if (mode === 'vote') { focus = n2; toggle(); } }); }(i));
    }
    r.appendChild(crossG);
    r.appendChild(ring);
    var doneBtn = el('g', null, r);
    el('rect', { x: 650, y: 820, width: 300, height: 70, rx: 24, fill: '#2a9d8f', stroke: ink, 'stroke-width': 5 }, doneBtn);
    PM.text(doneBtn, 800, 868, mode === 'vote' ? 'Done!' : 'OK', 42, '#fff');
    PM.clickable(doneBtn, finish);
    function drawCross() {
      PM.clear(crossG);
      var q;
      for (q = 0; q < 6; q++) {
        if (G.crossed[cards[q].id]) {
          el('rect', { x: cards[q].x - 220, y: cards[q].y, width: 440, height: 290, rx: 20, fill: 'rgba(60,60,60,0.45)' }, crossG);
          var stp = el('g', { transform: 'translate(' + cards[q].x + ',' + (cards[q].y + 160) + ') rotate(-12)' }, crossG);
          el('rect', { x: -150, y: -44, width: 300, height: 74, rx: 12, fill: 'rgba(255,255,255,0.9)', stroke: '#2b9348', 'stroke-width': 8 }, stp);
          PM.text(stp, 0, 14, 'INNOCENT', 50, '#2b9348');
          el('path', { d: 'M' + (cards[q].x - 190) + ',' + (cards[q].y + 30) + ' L' + (cards[q].x + 190) + ',' + (cards[q].y + 260) + ' M' + (cards[q].x + 190) + ',' + (cards[q].y + 30) + ' L' + (cards[q].x - 190) + ',' + (cards[q].y + 260), stroke: '#c1121f', 'stroke-width': 16, 'stroke-linecap': 'round', opacity: 0.55 }, crossG);
        }
      }
    }
    function drawRing() {
      PM.clear(ring);
      if (mode !== 'vote') { return; }
      if (focus < 6) {
        el('rect', { x: cards[focus].x - 232, y: cards[focus].y - 12, width: 464, height: 314, rx: 26, fill: 'rgba(255,183,3,0.18)', stroke: '#ff9f1c', 'stroke-width': 14 }, ring);
        el('path', { d: 'M' + (cards[focus].x - 250) + ',' + (cards[focus].y + 145) + ' l-40,-28 v56 z', fill: '#ff9f1c', stroke: ink, 'stroke-width': 5 }, ring);
      }
      else { el('rect', { x: 638, y: 808, width: 324, height: 94, rx: 30, fill: 'none', stroke: '#ffb703', 'stroke-width': 10 }, ring); }
    }
    function toggle() { G.crossed[cards[focus].id] = !G.crossed[cards[focus].id]; PM.sfx(G.crossed[cards[focus].id] ? 'hit' : 'move'); drawCross(); }
    var closed = false;
    function finish() { if (closed) { return; } closed = true; PM.stopVoice(); PM.sfx('select'); done(); }
    drawCross();
    drawRing();
    PM.onKey(function (k) {
      if (mode !== 'vote') { if (k === 'ok' || k === 'back') { finish(); } return; }
      if (k === 'right') { focus = focus === 6 ? 0 : (focus + 1) % 7; }
      else if (k === 'left') { focus = (focus + 6) % 7; }
      else if (k === 'down') { focus = focus < 3 ? focus + 3 : 6; }
      else if (k === 'up') { focus = focus === 6 ? 4 : (focus >= 3 ? focus - 3 : focus); }
      else if (k === 'ok') { if (focus === 6) { finish(); return; } toggle(); }
      PM.sfx('move');
      drawRing();
    });
    return sc;
  };
  PM.placeText = function (id) {
    var i;
    for (i = 0; i < PM.PLACES.length; i++) { if (PM.PLACES[i].id === id) { return PM.PLACES[i].text.replace('in my hammock', 'in a hammock'); } }
    return '';
  };
  PM.drawSoleIcon = function (parent, x, y, s, kind) {
    var g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
    el('path', { d: 'M0,-150 C70,-150 85,-80 75,-20 C68,30 55,50 50,90 C45,140 30,160 0,160 C-30,160 -45,140 -50,90 C-55,50 -68,30 -75,-20 C-85,-80 -70,-150 0,-150 Z', fill: '#6b4426', stroke: ink, 'stroke-width': 8 }, g);
    PM.drawSolePattern(g, kind, '#e9c46a');
    return g;
  };
  PM.drawSolePattern = function (g, kind, color) {
    var pos = [[0, -95], [-30, -30], [30, -30], [0, 35], [0, 110]], i;
    for (i = 0; i < pos.length; i++) {
      var p = el('g', { transform: 'translate(' + pos[i][0] + ',' + pos[i][1] + ') scale(' + (i === 4 ? 0.8 : 1) + ')' }, g);
      if (kind === 'star') {
        el('path', { d: 'M0,-24 L7,-8 L24,-7 L11,4 L15,21 L0,12 L-15,21 L-11,4 L-24,-7 L-7,-8 Z', fill: color, stroke: ink, 'stroke-width': 3 }, p);
      } else {
        el('path', { d: 'M0,-22 v38 M-14,-12 h28 M-20,4 q20,26 40,0', fill: 'none', stroke: color, 'stroke-width': 7, 'stroke-linecap': 'round' }, p);
        el('circle', { cx: 0, cy: -25, r: 6, fill: 'none', stroke: color, 'stroke-width': 5 }, p);
      }
    }
  };

  /* ---------- Pantalla de titulo ---------- */
  function title() {
    PM.stopVoice();
    var sc = PM.stage('port'), r = sc.ui;
    el('rect', { x: 290, y: 100, width: 1020, height: 245, rx: 40, fill: 'rgba(255,251,232,0.92)', stroke: ink, 'stroke-width': 8 }, r);
    PM.bigText(r, 800, 235, 'PIRATES MYSTERY', 110);
    PM.text(r, 800, 310, 'Who is the traitor on The Stinky Cheese?', 42, '#1d3557');
    PM.music('shanty');
    var saved = PM.loadSave();
    var opts = [{ t: 'New game', f: choosePlayers }, { t: 'Voice: ' + (PM.voiceOn ? 'ON' : 'OFF'), f: function () { PM.voiceOn = !PM.voiceOn; title(); } },
      { t: 'Music: ' + (PM.musicOn ? 'ON' : 'OFF'), f: function () { PM.musicOn = !PM.musicOn; PM.music(PM.musicOn ? 'shanty' : null); title(); } }];
    if (saved && saved.act) {
      opts.unshift({ t: 'Continue (Act ' + saved.act + ')', f: function () { G = saved; PM.story['act' + saved.act](G); } });
    }
    var focus = 0, ring = el('g', null, r), i;
    for (i = 0; i < opts.length; i++) {
      var b = el('g', null, r);
      el('rect', { x: 560, y: 368 + i * 104, width: 480, height: 90, rx: 30, fill: i === 0 ? '#e63946' : '#118ab2', stroke: ink, 'stroke-width': 6 }, b);
      PM.text(b, 800, 428 + i * 104, opts[i].t, 46, '#fff');
      (function (f) { PM.clickable(b, f); }(opts[i].f));
    }
    function draw() { PM.clear(ring); el('rect', { x: 546, y: 354 + focus * 104, width: 508, height: 118, rx: 38, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10 }, ring); }
    draw();
    PM.onKey(function (k) {
      if (k === 'up') { focus = (focus + opts.length - 1) % opts.length; PM.sfx('move'); draw(); }
      else if (k === 'down') { focus = (focus + 1) % opts.length; PM.sfx('move'); draw(); }
      else if (k === 'ok') { PM.sfx('select'); opts[focus].f(); }
    });
  }

  /* ---------- Quien juega (varios) ---------- */
  function choosePlayers() {
    var sc = PM.stage('beach'), r = sc.ui, sel = {}, focus = 0, i, xs = [];
    PM.bigText(r, 800, 100, "Who's playing?", 90);
    PM.text(r, 800, 165, 'Press OK on everyone who plays, then "Let\'s go!"', 40, '#1d3557');
    var marks = el('g', null, r), ring = el('g', null, r);
    for (i = 0; i < PM.FAMILY.length; i++) {
      var x = 120 + i * 200, c = el('g', null, r);
      el('rect', { x: x - 90, y: 220, width: 180, height: 460, rx: 26, fill: 'rgba(255,255,255,0.35)' }, c);
      PM.drawPirate(c, PM.FAMILY[i], x, 610, 0.74);
      PM.bigText(c, x, 660, PM.FAMILY[i].name, 34, '#fff');
      xs.push(x);
      (function (n) { PM.clickable(c, function () { focus = n; toggle(); }); }(i));
    }
    r.appendChild(marks);
    r.appendChild(ring);
    var go = el('g', null, r);
    el('rect', { x: 620, y: 730, width: 360, height: 100, rx: 34, fill: '#e63946', stroke: ink, 'stroke-width': 6 }, go);
    PM.text(go, 800, 797, "Let's go!", 54, '#fff');
    PM.clickable(go, start);
    function toggle() { var id = PM.FAMILY[focus].id; sel[id] = !sel[id]; PM.sfx(sel[id] ? 'coin' : 'move'); draw(); }
    function draw() {
      PM.clear(marks);
      PM.clear(ring);
      var q;
      for (q = 0; q < PM.FAMILY.length; q++) {
        if (sel[PM.FAMILY[q].id]) {
          el('circle', { cx: xs[q] + 60, cy: 250, r: 34, fill: '#2ec4b6', stroke: ink, 'stroke-width': 5 }, marks);
          el('path', { d: 'M' + (xs[q] + 44) + ',250 l12,14 l22,-26', fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-linecap': 'round' }, marks);
        }
      }
      if (focus < 7) { el('rect', { x: xs[focus] - 96, y: 214, width: 192, height: 472, rx: 30, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10 }, ring); }
      else { el('rect', { x: 606, y: 716, width: 388, height: 128, rx: 42, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10 }, ring); }
    }
    function start() {
      var p = [], q;
      for (q = 0; q < PM.FAMILY.length; q++) { if (sel[PM.FAMILY[q].id]) { p.push(PM.FAMILY[q].id); } }
      if (!p.length) { PM.sfx('caught'); return; }
      PM.sfx('select');
      G = { players: p, turn: 0, coins: 0, c: PM.newCase(), known: {}, notes: {}, crossed: {} };
      PM.story.intro(G);
    }
    draw();
    PM.onKey(function (k) {
      if (k === 'left') { focus = focus === 7 ? 6 : Math.max(0, focus - 1); }
      else if (k === 'right') { focus = Math.min(7, focus + 1); }
      else if (k === 'down') { focus = 7; }
      else if (k === 'up') { if (focus === 7) { focus = 3; } }
      else if (k === 'ok') { if (focus === 7) { start(); } else { toggle(); } return; }
      else if (k === 'back') { title(); return; }
      PM.sfx('move');
      draw();
    });
  }
  PM.title = title;

  window.onload = function () {
    PM.init();
    title();
  };
}());
