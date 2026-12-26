/* Minijuego: Kitchen Chaos - mover la olla (izquierda/derecha) para coger la comida y esquivar las botas apestosas. ES5. */
var PM = PM || {};
PM.games = PM.games || {};

PM.games.kitchen = {
  start: function (member, onEnd) {
    var root = PM.newScene(), el = PM.el, d = PM.difficulty(member), ink = '#2a1200';
    var TIME = 40, FLOOR = 800, st = { t: 0, left: TIME, x: 800, tx: 800, score: 0, combo: 0, stun: 0, spawn: 1, items: [], playing: false, over: false, waiting: true };
    PM.dbg = st;
    var deco = [], i;
    /* --- la cocina --- */
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#f4a261' }, root);
    for (i = 0; i < 9; i++) { el('rect', { x: 0, y: i * 90, width: 1600, height: 45, fill: '#f6b27a' }, root); }
    /* azulejos */
    for (i = 0; i < 20; i++) { el('rect', { x: (i % 10) * 160 + (Math.floor(i / 10) % 2) * 80, y: 470 + Math.floor(i / 10) * 70, width: 70, height: 60, rx: 8, fill: '#fefae0', stroke: '#e9c46a', 'stroke-width': 4 }, root); }
    /* estanterias con tarros */
    var jars = ['#e63946', '#2a9d8f', '#ffd23f', '#8e44ad', '#118ab2', '#ff9f1c'];
    el('rect', { x: 60, y: 250, width: 420, height: 18, fill: '#6b3e1f', stroke: ink, 'stroke-width': 4 }, root);
    el('rect', { x: 1120, y: 250, width: 420, height: 18, fill: '#6b3e1f', stroke: ink, 'stroke-width': 4 }, root);
    for (i = 0; i < 6; i++) {
      var jx = (i < 3 ? 100 : 1160) + (i % 3) * 130;
      el('rect', { x: jx, y: 170, width: 70, height: 80, rx: 14, fill: jars[i], stroke: ink, 'stroke-width': 4, opacity: 0.85 }, root);
      el('rect', { x: jx + 10, y: 160, width: 50, height: 16, rx: 4, fill: '#c98b4b', stroke: ink, 'stroke-width': 3 }, root);
    }
    /* sartenes que se balancean */
    var pans = [];
    for (i = 0; i < 4; i++) {
      var pg = el('g', null, root);
      el('line', { x1: 0, y1: 0, x2: 0, y2: 60, stroke: ink, 'stroke-width': 4 }, pg);
      el('rect', { x: -6, y: 60, width: 12, height: 50, fill: '#495057', stroke: ink, 'stroke-width': 3 }, pg);
      el('circle', { cx: 0, cy: 140, r: 36, fill: '#343a40', stroke: ink, 'stroke-width': 5 }, pg);
      pans.push({ g: pg, x: 560 + i * 160 });
    }
    deco.push(function (t) { var q; for (q = 0; q < pans.length; q++) { PM.set(pans[q].g, { transform: 'translate(' + pans[q].x + ',20) rotate(' + (Math.sin(t * 2 + q) * 8) + ')' }); } });
    /* Gus removiendo el caldero, al fondo */
    var gusG = el('g', null, root);
    PM.drawSuspect(gusG, 'gus', 0, 0, 0.75, {});
    el('path', { d: 'M1290,700 q110,40 220,0 l-20,110 q-90,30 -180,0 z', fill: '#343a40', stroke: ink, 'stroke-width': 6 }, root);
    var steam = [];
    for (i = 0; i < 3; i++) { steam.push(el('path', { d: 'M0,0 q15,-25 0,-50 q-15,-25 0,-50', fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: 0.6 }, root)); }
    deco.push(function (t) {
      var q;
      PM.set(gusG, { transform: 'translate(1400,' + (700 - Math.abs(Math.sin(t * 3)) * 8) + ')' });
      for (q = 0; q < steam.length; q++) {
        var k = (t * 0.6 + q / 3) % 1;
        PM.set(steam[q], { transform: 'translate(' + (1360 + q * 40) + ',' + (680 - k * 120) + ')', opacity: 0.7 * (1 - k) });
      }
    });
    /* suelo */
    el('rect', { x: 0, y: FLOOR, width: 1600, height: 100, fill: '#8b5a2b', stroke: ink, 'stroke-width': 6 }, root);
    var fx = el('g', null, root);
    /* el jugador con la olla */
    var who = el('g', null, root);
    var s = member.kid ? 0.6 : 0.52;
    var pl = PM.drawPirate(who, member, 0, 0, s);
    var potY = pl.top * s - 10;
    var pot = el('g', null, who);
    el('path', { d: 'M-85,' + (potY - 70) + ' h170 l-14,70 q-71,22 -142,0 z', fill: '#adb5bd', stroke: ink, 'stroke-width': 6 }, pot);
    el('rect', { x: -95, y: potY - 82, width: 190, height: 18, rx: 9, fill: '#ced4da', stroke: ink, 'stroke-width': 5 }, pot);
    var catchY = FLOOR + potY - 75;
    var items = el('g', null, root);
    /* --- marcador --- */
    var hud = el('g', null, root);
    el('rect', { x: 20, y: 18, width: 300, height: 80, rx: 24, fill: 'rgba(0,0,0,0.4)' }, hud);
    PM.drawCoin(hud, 70, 58, 26);
    var scoreT = PM.text(hud, 200, 76, '0', 56, '#ffd23f');
    el('rect', { x: 1250, y: 18, width: 330, height: 80, rx: 24, fill: 'rgba(0,0,0,0.4)' }, hud);
    var timeBar = el('rect', { x: 1270, y: 45, width: 290, height: 26, rx: 13, fill: '#7bed9f' }, hud);
    var comboT = PM.bigText(hud, 800, 90, '', 54);
    PM.touchButton(root, 120, 780, 85, '\u25c0', 'left');
    PM.touchButton(root, 1480, 780, 85, '\u25b6', 'right');

    var FOOD = ['fish', 'carrot', 'cheese', 'apple', 'drumstick'];
    function drawItem(kind) {
      var g = el('g', null, items);
      if (kind === 'fish') { el('ellipse', { rx: 40, ry: 20, fill: '#4cc9f0', stroke: ink, 'stroke-width': 4 }, g); el('path', { d: 'M34,0 l26,-18 v36 z', fill: '#4cc9f0', stroke: ink, 'stroke-width': 4 }, g); el('circle', { cx: -20, cy: -5, r: 5, fill: '#111' }, g); }
      else if (kind === 'carrot') { el('path', { d: 'M-14,-30 L14,-30 L0,40 Z', fill: '#ff8c42', stroke: ink, 'stroke-width': 4 }, g); el('path', { d: 'M-8,-30 l-8,-22 M0,-30 v-26 M8,-30 l8,-22', stroke: '#2b9348', 'stroke-width': 6, 'stroke-linecap': 'round' }, g); }
      else if (kind === 'cheese') { el('path', { d: 'M-38,22 L38,22 L38,-14 L-38,6 Z', fill: '#ffd23f', stroke: ink, 'stroke-width': 4 }, g); el('circle', { cx: 10, cy: 8, r: 6, fill: '#e0a800' }, g); }
      else if (kind === 'apple') { el('circle', { r: 30, fill: '#e63946', stroke: ink, 'stroke-width': 4 }, g); el('path', { d: 'M0,-28 q6,-14 16,-16', fill: 'none', stroke: '#2b9348', 'stroke-width': 5 }, g); }
      else if (kind === 'drumstick') { el('ellipse', { cx: -10, cy: 0, rx: 30, ry: 22, fill: '#c46a2b', stroke: ink, 'stroke-width': 4 }, g); el('rect', { x: 16, y: -6, width: 30, height: 12, rx: 6, fill: '#fffbe8', stroke: ink, 'stroke-width': 4 }, g); }
      else if (kind === 'gold') { PM.drawCoin(g, 0, 0, 30); el('path', { d: 'M-40,-30 l8,8 M40,-30 l-8,8 M0,-46 v10', stroke: '#fff', 'stroke-width': 5 }, g); }
      else if (kind === 'boot') {
        el('path', { d: 'M-20,-40 h34 v50 h26 q10,0 10,14 v8 h-70 z', fill: '#5b3a1e', stroke: ink, 'stroke-width': 5 }, g);
        el('path', { d: 'M-30,-50 q-12,-20 0,-36 M5,-55 q12,-20 0,-36', fill: 'none', stroke: '#8bc34a', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      }
      return g;
    }
    function spawn() {
      var r = Math.random(), kind;
      var bootP = 0.15 + 0.06 * d;
      if (r < bootP) { kind = 'boot'; } else if (r < bootP + 0.08) { kind = 'gold'; } else { kind = FOOD[Math.floor(Math.random() * FOOD.length)]; }
      var it = { kind: kind, x: PM.rand(180, 1420), y: -60, v: (170 + 50 * d) * (1 + (TIME - st.left) / TIME * 0.9), spin: PM.rand(-200, 200), a: 0 };
      it.g = drawItem(kind);
      st.items.push(it);
    }
    function setCombo() {
      var s2 = st.combo >= 3 ? 'COMBO x' + Math.min(st.combo, 5) + '!' : '';
      comboT.childNodes[0].textContent = s2;
      comboT.childNodes[1].textContent = s2;
    }
    function update(dt) {
      st.t += dt;
      var q;
      for (q = 0; q < deco.length; q++) { deco[q](st.t, dt); }
      if (st.stun > 0) { st.stun -= dt; }
      st.x += (st.tx - st.x) * Math.min(1, dt * 12);
      PM.set(who, { transform: 'translate(' + st.x + ',' + FLOOR + ')' + (st.stun > 0 ? ' rotate(' + (Math.sin(st.t * 40) * 8) + ')' : '') });
      if (!st.playing) { return; }
      st.left -= dt;
      PM.set(timeBar, { width: Math.max(0, 290 * st.left / TIME), fill: st.left < 10 ? '#ff6b6b' : '#7bed9f' });
      st.spawn -= dt;
      if (st.spawn <= 0) { spawn(); st.spawn = Math.max(0.32, (1.05 - 0.12 * d) * (1 - (TIME - st.left) / TIME * 0.5)); }
      for (q = st.items.length - 1; q >= 0; q--) {
        var it = st.items[q];
        it.y += it.v * dt;
        it.a += it.spin * dt;
        PM.set(it.g, { transform: 'translate(' + it.x + ',' + it.y + ') rotate(' + it.a + ')' });
        var gone = false;
        if (it.y > catchY - 20 && it.y < catchY + 30 && Math.abs(it.x - st.x) < 95) {
          gone = true;
          if (it.kind === 'boot') {
            st.combo = 0; st.stun = 0.7; st.score = Math.max(0, st.score - 2);
            PM.sfx('caught'); PM.popText(root, it.x, it.y - 60, 'PHEW! STINKY!', 54, '#8bc34a');
          } else {
            st.combo++;
            var pts = it.kind === 'gold' ? 3 : (st.combo >= 5 ? 2 : 1);
            st.score += pts;
            PM.sfx(st.combo >= 3 ? 'combo' : 'coin');
            PM.popText(root, it.x, it.y - 60, '+' + pts, 56);
          }
          setCombo();
        } else if (it.y > FLOOR + 20) {
          gone = true;
          if (it.kind !== 'boot') { st.combo = 0; setCombo(); PM.sfx('splash'); }
        }
        if (gone) { items.removeChild(it.g); st.items.splice(q, 1); }
      }
      scoreT.textContent = String(st.score);
      if (st.left <= 0) { finish(); }
    }
    function finish() {
      st.playing = false;
      st.over = true;
      PM.say('time_up', "Time's up!");
      PM.bigText(root, 800, 420, "TIME'S UP!", 130);
      setTimeout(function () { PM.stopLoop(); onEnd({ coins: Math.max(1, st.score), score: st.score }); }, 2200);
    }
    PM.onKey(function (k) {
      if (k === 'back') { PM.stopLoop(); PM.stopVoice(); onEnd(null); return; }
      if (st.waiting && k === 'ok') { begin(); return; }
      if (st.stun > 0) { return; }
      if (k === 'left') { st.tx = Math.max(150, st.tx - 110); }
      else if (k === 'right') { st.tx = Math.min(1450, st.tx + 110); }
    });
    function begin() { st.waiting = false; PM.stopVoice(); PM.countdown(root, function () { st.playing = true; }); }
    PM.loop(update);
    PM.bubble(root, 'narrator', 'Move the pot with \u25c0 \u25b6  \u2022  Catch the food, not the stinky boots!', 6);
    PM.say('kitchen_intro', "Help! Help! Dinner is a disaster! Catch the food in my pot... but not the captain's stinky boots!", function () { if (st.waiting) { begin(); } });
  }
};
