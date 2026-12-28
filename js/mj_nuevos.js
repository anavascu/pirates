/* Minijuegos rehechos (solo moverse + OK, sin saltar): Coconut Chaos y Slippery Deck. ES5. */
var PM = PM || {};
PM.games = PM.games || {};

(function () {
  var el = function (a, b, c) { return PM.el(a, b, c); };
  var ink = '#2a1200';

  /* ---------- Coconut Chaos: hacer cosquillas a los monos antes de que lancen el coco ---------- */
  PM.games.coconut = {
    start: function (m, onEnd) {
      var d = PM.difficulty(m), bg, spots = [], cur = 0, feather, ouch, layer;
      var POS = [[400, 330], [800, 300], [1200, 330], [400, 620], [800, 600], [1200, 620]];
      var spawnT = 1, shake = 0;
      function pop(st) {
        var free = [], i;
        for (i = 0; i < 6; i++) { if (!spots[i].mk) { free.push(i); } }
        if (!free.length) { return; }
        var n = free[Math.floor(Math.random() * free.length)], sp = spots[n];
        var kind = (d >= 2.4 && Math.random() < 0.22) ? 'banana' : (Math.random() < 0.1 ? 'gold' : 'coco');
        var g = el('g', null, sp.hole);
        PM.drawMonkey(g, 0, 0, 1.6);
        if (kind === 'banana') {
          el('path', { d: 'M40,-90 q40,14 36,70 q-20,-42 -48,-48 z', fill: '#ffd23f', stroke: ink, 'stroke-width': 4 }, g);
        } else {
          el('circle', { cx: 50, cy: -90, r: 30, fill: kind === 'gold' ? '#ffd23f' : '#7a4a1e', stroke: ink, 'stroke-width': 4 }, g);
          if (kind === 'gold') { el('path', { d: 'M24,-70 l8,6 M44,-70 l-8,6', stroke: '#fff', 'stroke-width': 4 }, g); }
        }
        var life = kind === 'banana' ? 2.2 : (d <= 1 ? 2.6 : (d < 2.5 ? 2.0 : 1.6)) * (1 - st.t / 140);
        sp.mk = { g: g, kind: kind, t: 0, life: life };
      }
      function hide(sp) { if (sp.mk) { sp.hole.removeChild(sp.mk.g); sp.mk = null; } }
      PM.mini({
        time: 40, introId: 'coco_intro2', introText: "Cheeky monkeys want to throw coconuts! Tickle them before they throw! But don't tickle the banana monkeys!",
        help: 'Move the feather with the arrows  \u2022  OK = tickle the monkey!',
        draw: function (r) {
          bg = PM.scenes.jungle(r);
          el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'rgba(0,40,20,0.25)' }, r);
          var i;
          for (i = 0; i < 6; i++) {
            var g = el('g', { transform: 'translate(' + POS[i][0] + ',' + POS[i][1] + ')' }, r);
            var k;
            for (k = 0; k < 6; k++) { el('path', { d: 'M0,40 Q70,10 130,60 Q70,30 0,40 Z', fill: k % 2 ? '#2ecc71' : '#27ae60', stroke: ink, 'stroke-width': 4, transform: 'rotate(' + (k * 60 + 10) + ',0,40)' }, g); }
            el('circle', { cx: 0, cy: 40, r: 22, fill: '#7a4a1e', stroke: ink, 'stroke-width': 4 }, g);
            var hole = el('g', null, g);
            spots.push({ g: g, hole: hole, mk: null });
            (function (n) { PM.clickable(g, function () { cur = n; tickle(); }); }(i));
          }
          layer = el('g', null, r);
          feather = el('g', null, r);
          el('path', { d: 'M0,0 Q40,-90 10,-170 Q-30,-90 0,0 Z', fill: '#ff7ad9', stroke: ink, 'stroke-width': 5 }, feather);
          el('path', { d: 'M0,0 L8,-160', stroke: ink, 'stroke-width': 4 }, feather);
          ouch = el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#e63946', opacity: 0 }, r);
        },
        key: function (k, st) {
          if (k === 'left') { cur = cur % 3 === 0 ? cur + 2 : cur - 1; PM.sfx('move'); }
          else if (k === 'right') { cur = cur % 3 === 2 ? cur - 2 : cur + 1; PM.sfx('move'); }
          else if (k === 'up' || k === 'down') { cur = (cur + 3) % 6; PM.sfx('move'); }
          else if (k === 'ok') { tickle(st); }
        },
        update: function (dt, st) {
          st.spots = spots; st.cur = cur;
          bg.update(st.t, dt);
          var fx = POS[cur][0] + 60, fy = POS[cur][1] + 40;
          PM.set(feather, { transform: 'translate(' + fx + ',' + fy + ') rotate(' + (20 + Math.sin(st.t * 6) * 12) + ')' });
          if (shake > 0) { shake -= dt; ouch.setAttribute('opacity', shake * 0.6); }
          if (!st.playing) { return; }
          spawnT -= dt;
          if (spawnT <= 0) { pop(st); spawnT = Math.max(0.7, (d <= 1 ? 1.6 : 1.2) - st.t / 60); }
          var i;
          for (i = 0; i < 6; i++) {
            var sp = spots[i], mk = sp.mk;
            if (!mk) { continue; }
            mk.t += dt;
            var up = Math.min(1, mk.t / 0.3), k2 = mk.t / mk.life;
            PM.set(mk.g, { transform: 'translate(' + (k2 > 0.7 && mk.kind !== 'banana' ? Math.sin(st.t * 40) * 6 : 0) + ',' + (80 - up * 80) + ')' });
            if (mk.t >= mk.life) {
              if (mk.kind === 'coco') { throwAt(st, POS[i]); }
              hide(sp);
            }
          }
        }
      }, onEnd);
      function throwAt(st, p) {
        var c = el('g', null, layer), t0 = Date.now();
        el('circle', { r: 26, fill: '#7a4a1e', stroke: ink, 'stroke-width': 5 }, c);
        PM.sfx('jump');
        function an() {
          var k = (Date.now() - t0) / 450;
          if (k >= 1) {
            if (c.parentNode) { layer.removeChild(c); }
            st.score = Math.max(0, st.score - 1); st.combo = 0; st.setCombo('');
            shake = 0.5; PM.sfx('caught'); st.pop(800, 450, 'BONK!', 110, '#ff9f1c');
            return;
          }
          PM.set(c, { transform: 'translate(' + (p[0] + (800 - p[0]) * k) + ',' + (p[1] + (450 - p[1]) * k) + ') scale(' + (1 + k * 4) + ')' });
          setTimeout(an, 30);
        }
        an();
      }
      function tickle(st) {
        st = st || PM.dbg;
        if (!st || !st.playing) { return; }
        var sp = spots[cur], mk = sp.mk;
        if (!mk || mk.t < 0.15) { PM.sfx('move'); return; }
        if (mk.kind === 'banana') {
          st.score = Math.max(0, st.score - 1); st.combo = 0; st.setCombo('');
          PM.sfx('caught'); st.pop(POS[cur][0], POS[cur][1] - 80, 'NOT ME!', 60, '#ffd23f');
        } else {
          st.combo++;
          var pts = mk.kind === 'gold' ? 2 : 1;
          st.score += pts;
          PM.sfx(st.combo >= 5 || mk.kind === 'gold' ? 'combo' : 'coin');
          st.pop(POS[cur][0], POS[cur][1] - 80, 'HEE HEE!', 54);
          st.setCombo(st.combo >= 3 ? 'TICKLE x' + st.combo + '!' : '');
        }
        hide(sp);
      }
    }
  };

  /* ---------- Slippery Deck: limpiar charcos y apartarse de las olas ---------- */
  PM.games.slippery = {
    start: function (m, onEnd) {
      var d = PM.difficulty(m), who, x = 800, tx = 800, stun = 0, items = [], layer, spawnT = 0.6, waveT = 4, wave = null, FLOOR = 780, mop, bg, zoneR, waveG;
      PM.mini({
        time: 40, introId: 'slip_intro2', introText: 'Oops! I spilled soapy water everywhere! Help me clean the deck... and watch out for the big waves!',
        help: 'Move \u25c0 \u25b6 onto the puddles  \u2022  Run away from the waves!',
        touch: [[110, 790, 80, '\u25c0', 'left'], [1490, 790, 80, '\u25b6', 'right']],
        draw: function (r) {
          bg = PM.scenes.deck(r, false);
          zoneR = el('rect', { x: 0, y: 600, width: 0, height: 300, fill: '#e63946', opacity: 0 }, r);
          mop = el('g', null, r);
          PM.drawSuspect(mop, 'mop', 0, 0, 0.6, {});
          layer = el('g', null, r);
          who = el('g', null, r);
          PM.drawPirate(who, m, 0, 0, m.kid ? 0.55 : 0.48);
          waveG = el('g', null, r);
        },
        key: function (k) {
          if (stun > 0) { return; }
          if (k === 'left') { tx = Math.max(130, tx - 150); } else if (k === 'right') { tx = Math.min(1470, tx + 150); }
        },
        update: function (dt, st) {
          st.items = items; st.px = x; st.wave = wave; st.stun = stun;
          bg.update(st.t, dt);
          PM.set(mop, { transform: 'translate(' + (1450 + Math.sin(st.t * 2) * 30) + ',' + (700 - Math.abs(Math.sin(st.t * 4)) * 10) + ') rotate(' + (Math.sin(st.t * 3) * 6) + ')' });
          if (stun > 0) { stun -= dt; }
          var ox = x;
          x += (tx - x) * Math.min(1, dt * 8);
          var v = (x - ox) / Math.max(dt, 0.001);
          PM.set(who, { transform: 'translate(' + x + ',' + FLOOR + ') rotate(' + (Math.max(-15, Math.min(15, v / 40))) + ')' + (stun > 0 ? ' rotate(' + Math.sin(st.t * 40) * 12 + ')' : '') });
          if (!st.playing) { return; }
          /* charcos */
          spawnT -= dt;
          if (spawnT <= 0) {
            spawnT = Math.max(0.7, 1.3 - 0.1 * d);
            var it = { x: PM.rand(180, 1420), life: 7 }, g = el('g', null, layer);
            el('ellipse', { cx: 0, cy: 0, rx: 70, ry: 18, fill: '#bde0fe', stroke: '#1e6fd9', 'stroke-width': 4, opacity: 0.9 }, g);
            el('circle', { cx: -30, cy: -18, r: 12, fill: '#fff', stroke: '#9bd', 'stroke-width': 3 }, g);
            el('circle', { cx: 20, cy: -26, r: 9, fill: '#fff', stroke: '#9bd', 'stroke-width': 3 }, g);
            it.g = g;
            items.push(it);
          }
          var i;
          for (i = items.length - 1; i >= 0; i--) {
            var o = items[i], gone = false;
            o.life -= dt;
            PM.set(o.g, { transform: 'translate(' + o.x + ',' + (FLOOR + 10) + ') scale(' + Math.min(1, o.life) + ')' });
            if (o.life <= 0) { gone = true; }
            else if (stun <= 0 && Math.abs(o.x - x) < 90) {
              gone = true; st.combo++; st.score += st.combo >= 5 ? 1 : 0.5; PM.sfx(st.combo >= 5 ? 'combo' : 'coin');
              st.pop(o.x, FLOOR - 200, 'SPARKLY!', 44, '#9be7ff');
              st.setCombo(st.combo >= 3 ? 'CLEAN x' + st.combo + '!' : '');
            }
            if (gone) { layer.removeChild(o.g); items.splice(i, 1); }
          }
          /* olas: avisan parpadeando una zona y luego salpican */
          waveT -= dt;
          if (!wave && waveT <= 0) {
            var w = d <= 1 ? 420 : 520, zx = PM.rand(0, 1600 - w);
            wave = { x: zx, w: w, warn: d <= 1 ? 2.0 : (d < 2.5 ? 1.6 : 1.3), t: 0 };
          }
          if (wave) {
            wave.t += dt;
            if (wave.t < wave.warn) {
              PM.set(zoneR, { x: wave.x, width: wave.w, opacity: Math.floor(st.t * 6) % 2 ? 0.35 : 0.12 });
              PM.clear(waveG);
              PM.bigText(waveG, wave.x + wave.w / 2, 560, '!  WAVE  !', 70, '#e63946');
            } else if (!wave.hit) {
              wave.hit = true;
              PM.clear(waveG);
              PM.sfx('splash');
              var k;
              for (k = 0; k < 8; k++) { el('path', { d: 'M0,0 q30,-120 60,0', fill: '#4cc9f0', stroke: '#1e6fd9', 'stroke-width': 5, transform: 'translate(' + (wave.x + k * wave.w / 8) + ',' + FLOOR + ') scale(1.4)' }, waveG); }
              if (x > wave.x && x < wave.x + wave.w) { stun = 1; st.combo = 0; st.setCombo(''); st.score = Math.max(0, st.score - 1); PM.sfx('caught'); st.pop(x, FLOOR - 260, 'SPLASH!', 70, '#4cc9f0'); }
            } else if (wave.t > wave.warn + 0.5) {
              PM.clear(waveG);
              zoneR.setAttribute('opacity', 0);
              wave = null;
              waveT = PM.rand(2.5, 4.5) - d * 0.3;
            }
          }
        }
      }, onEnd);
    }
  };
}());
