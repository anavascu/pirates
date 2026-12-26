/* Minijuegos de The Snoring Cave: Octopus Attack, Crystal Echo, Sword Duel. ES5. */
var PM = PM || {};
PM.games = PM.games || {};

(function () {
  var el = function (a, b, c) { return PM.el(a, b, c); };
  var ink = '#2a1200';

  /* ---------- Octopus Attack: cambiar de carril en la balsa, esquivar tentaculos y coger monedas ---------- */
  PM.games.octopus = {
    start: function (m, onEnd) {
      var d = PM.difficulty(m), LANES = 5, lane = 2, lx = function (i) { return 320 + i * 240; }, raft, x = lx(2), bg, octo, eyes = [];
      var tents = [], coins = [], layer, spawnT = 1, coinT = 0.5, stun = 0;
      PM.mini({
        time: 40, introId: 'octo_intro', introText: 'A big, playful octopus lives in the cave lake! Dodge the tentacles and grab the gold!',
        help: 'Move the raft \u25c0 \u25b6  \u2022  Watch the bubbles!',
        touch: [[110, 790, 80, '\u25c0', 'left'], [1490, 790, 80, '\u25b6', 'right']],
        draw: function (r) {
          bg = PM.scenes.cave(r, { quiet: true });
          /* el pulpo asomando al fondo */
          octo = el('g', null, r);
          el('ellipse', { cx: 0, cy: 0, rx: 220, ry: 150, fill: '#c77dff', stroke: '#3c096c', 'stroke-width': 8 }, octo);
          el('circle', { cx: -110, cy: -30, r: 22, fill: '#e0aaff' }, octo);
          el('circle', { cx: 90, cy: -70, r: 16, fill: '#e0aaff' }, octo);
          var j;
          for (j = -1; j <= 1; j += 2) {
            el('ellipse', { cx: j * 70, cy: 20, rx: 44, ry: 52, fill: '#fff', stroke: '#3c096c', 'stroke-width': 6 }, octo);
            eyes.push(el('circle', { cx: j * 70, cy: 30, r: 22, fill: '#240046' }, octo));
          }
          el('path', { d: 'M-40,90 q40,30 80,0', fill: 'none', stroke: '#3c096c', 'stroke-width': 8, 'stroke-linecap': 'round' }, octo);
          layer = el('g', null, r);
          raft = el('g', null, r);
          el('rect', { x: -110, y: -10, width: 220, height: 40, rx: 10, fill: '#a0632b', stroke: ink, 'stroke-width': 6 }, raft);
          el('path', { d: 'M-70,-10 v40 M-20,-10 v40 M30,-10 v40 M80,-10 v40', stroke: ink, 'stroke-width': 4 }, raft);
          PM.drawPirate(raft, m, 0, -8, m.kid ? 0.5 : 0.43);
        },
        key: function (k) {
          if (stun > 0) { return; }
          if (k === 'left') { lane = Math.max(0, lane - 1); PM.sfx('move'); } else if (k === 'right') { lane = Math.min(LANES - 1, lane + 1); PM.sfx('move'); }
        },
        update: function (dt, st) {
          bg.update(st.t, dt);
          PM.set(octo, { transform: 'translate(800,' + (560 + Math.sin(st.t * 1.2) * 15) + ')' });
          var e;
          for (e = 0; e < eyes.length; e++) { PM.set(eyes[e], { cx: (e ? 70 : -70) + (x - 800) / 30 }); }
          if (stun > 0) { stun -= dt; }
          x += (lx(lane) - x) * Math.min(1, dt * 14);
          PM.set(raft, { transform: 'translate(' + x + ',' + (790 + Math.sin(st.t * 3) * 6) + ')' + (stun > 0 ? ' rotate(' + Math.sin(st.t * 40) * 8 + ')' : '') });
          if (!st.playing) { return; }
          spawnT -= dt;
          if (spawnT <= 0) {
            spawnT = Math.max(0.55, 1.5 - 0.2 * d - st.t / 50);
            var L = Math.floor(Math.random() * LANES), tg = el('g', null, layer);
            var bub = el('g', null, tg);
            el('circle', { cx: -20, cy: 0, r: 12, fill: 'none', stroke: '#9be7ff', 'stroke-width': 4 }, bub);
            el('circle', { cx: 15, cy: -10, r: 9, fill: 'none', stroke: '#9be7ff', 'stroke-width': 4 }, bub);
            el('circle', { cx: 5, cy: 12, r: 7, fill: 'none', stroke: '#9be7ff', 'stroke-width': 4 }, bub);
            var arm = el('path', { d: 'M-40,0 Q-50,-200 0,-320 Q30,-360 50,-320 Q20,-250 40,0 Z', fill: '#c77dff', stroke: '#3c096c', 'stroke-width': 7, style: 'display:none' }, tg);
            tents.push({ lane: L, t: 0, warn: 1.3 - 0.2 * d, g: tg, bub: bub, arm: arm, hit: false });
          }
          coinT -= dt;
          if (coinT <= 0) {
            coinT = 0.9;
            var cg = el('g', null, layer);
            PM.drawCoin(cg, 0, 0, 24);
            coins.push({ lane: Math.floor(Math.random() * LANES), y: 420, g: cg });
          }
          var i;
          for (i = tents.length - 1; i >= 0; i--) {
            var tt = tents[i];
            tt.t += dt;
            PM.set(tt.g, { transform: 'translate(' + lx(tt.lane) + ',830)' });
            if (tt.t < tt.warn) { PM.set(tt.bub, { transform: 'translate(0,' + (-Math.abs(Math.sin(tt.t * 10)) * 15) + ')' }); }
            else {
              tt.bub.setAttribute('style', 'display:none');
              tt.arm.setAttribute('style', '');
              var k = (tt.t - tt.warn) / 0.9;
              PM.set(tt.arm, { transform: 'scale(1,' + Math.sin(Math.min(1, k) * Math.PI) + ') rotate(' + (Math.sin(st.t * 8) * 6) + ')' });
              if (!tt.hit && k > 0.2 && k < 0.8 && tt.lane === lane && stun <= 0) { tt.hit = true; stun = 0.9; st.combo = 0; st.score = Math.max(0, st.score - 2); PM.sfx('splash'); st.pop(x, 520, 'SPLOOSH!', 64, '#c77dff'); }
              if (k >= 1) { layer.removeChild(tt.g); tents.splice(i, 1); }
            }
          }
          for (i = coins.length - 1; i >= 0; i--) {
            var c = coins[i];
            c.y += (200 + 30 * d) * dt;
            PM.set(c.g, { transform: 'translate(' + lx(c.lane) + ',' + c.y + ')' });
            if (c.y > 720 && c.y < 800 && c.lane === lane) { st.score += 1; st.combo++; PM.sfx('coin'); st.pop(lx(c.lane), 660, '+1', 48); layer.removeChild(c.g); coins.splice(i, 1); }
            else if (c.y > 880) { layer.removeChild(c.g); coins.splice(i, 1); }
          }
        }
      }, onEnd);
    }
  };

  /* ---------- Crystal Echo: repetir la cancion de los cristales (flechas) ---------- */
  PM.games.crystal = {
    start: function (m, onEnd) {
      var d = PM.difficulty(m), bg, crys = [], seq = [], pos = 0, mode = 'wait', showI = 0, showT = 0, mistakes = 0;
      var KEYS = ['left', 'up', 'right', 'down'], COL = ['#6ee7ff', '#ff7ad9', '#b4ff7a', '#ffd166'], NOTE = [523, 659, 784, 1047];
      var start = d <= 1 ? 2 : 3, maxLen = d <= 1 ? 6 : (d < 2.5 ? 8 : 10), POS = [[480, 540], [800, 330], [1120, 540], [800, 700]];
      function tone(i) {
        var ctx = PM.audioCtx(); if (!ctx) { return; }
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
        o.type = 'sine'; o.frequency.value = NOTE[i];
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
        o.connect(g); g.connect(PM.audioOut()); o.start(t); o.stop(t + 0.7);
      }
      function light(i, on) { PM.set(crys[i].glow, { opacity: on ? 0.9 : 0.15, r: on ? 140 : 100 }); PM.set(crys[i].g, { transform: 'translate(' + POS[i][0] + ',' + POS[i][1] + ') scale(' + (on ? 1.15 : 1) + ')' }); }
      function play(i) { light(i, true); tone(i); setTimeout(function () { light(i, false); }, 350); }
      var st0;
      function newRound(st) { pos = 0; mode = 'show'; showI = 0; showT = 0.8; st.setCombo('Watch...'); }
      PM.mini({
        noTimer: true, introId: 'crystal_intro', introText: 'The crystals sing! Watch and listen... then copy the song!',
        help: 'Watch the crystals, then press the same arrows!',
        touch: [[480, 540, 110, '\u25c0', 'left'], [800, 330, 110, '\u25b2', 'up'], [1120, 540, 110, '\u25b6', 'right'], [800, 700, 110, '\u25bc', 'down']],
        draw: function (r) {
          bg = PM.scenes.cave(r, { quiet: true });
          el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'rgba(10,0,30,0.45)' }, r);
          var i;
          for (i = 0; i < 4; i++) {
            var g = el('g', null, r);
            var glow = el('circle', { r: 100, fill: COL[i], opacity: 0.15 }, g);
            el('path', { d: 'M-50,40 L-30,-80 L-10,40 Z M-15,40 L10,-120 L35,40 Z M25,40 L45,-60 L60,40 Z', fill: COL[i], stroke: '#1d1238', 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
            PM.text(g, 0, 105, ['\u25c0', '\u25b2', '\u25b6', '\u25bc'][i], 44, '#fff');
            crys.push({ g: g, glow: glow });
            PM.set(g, { transform: 'translate(' + POS[i][0] + ',' + POS[i][1] + ')' });
          }
        },
        start: function (st) {
          st0 = st;
          var i;
          for (i = 0; i < start; i++) { seq.push(Math.floor(Math.random() * 4)); }
          newRound(st);
        },
        key: function (k, st) {
          if (mode !== 'input') { return; }
          var i = KEYS.indexOf(k);
          if (i < 0) { return; }
          play(i);
          if (i === seq[pos]) {
            pos++;
            if (pos >= seq.length) {
              st.score += seq.length;
              st.pop(800, 200, '+' + seq.length, 70);
              PM.sfx('combo');
              mode = 'wait';
              if (seq.length >= maxLen) { setTimeout(function () { st.end('AMAZING!'); }, 600); return; }
              PM.say('crystal_good', 'Beautiful!');
              seq.push(Math.floor(Math.random() * 4));
              setTimeout(function () { newRound(st); }, 1300);
            }
          } else {
            mistakes++;
            mode = 'wait';
            PM.sfx('caught');
            if (mistakes >= 3) { setTimeout(function () { st.end('GREAT SINGING!'); }, 600); return; }
            PM.say('crystal_oops', 'Oops! Listen again!');
            setTimeout(function () { newRound(st); }, 1500);
          }
        },
        update: function (dt, st) {
          bg.update(st.t, dt);
          if (mode !== 'show') { return; }
          showT -= dt;
          if (showT <= 0) {
            if (showI < seq.length) { play(seq[showI]); showI++; showT = d <= 1 ? 0.8 : 0.6; }
            else { mode = 'input'; st.setCombo('Your turn!'); }
          }
        }
      }, onEnd);
    }
  };

  /* ---------- Sword Duel: pulsar la flecha que marca el rival ---------- */
  PM.games.sword = {
    start: function (m, onEnd) {
      var d = PM.difficulty(m), bg, foe, me, sign, mySw, foeSw, cur = null, wait = 1, hits = 0, sparks;
      var KEYS = ['left', 'up', 'right', 'down'], ARR = ['\u25c0', '\u25b2', '\u25b6', '\u25bc'];
      function swordPath(g) { el('rect', { x: -6, y: -150, width: 12, height: 150, rx: 4, fill: '#ced4da', stroke: ink, 'stroke-width': 4 }, g); el('rect', { x: -26, y: -8, width: 52, height: 14, rx: 6, fill: '#ffd23f', stroke: ink, 'stroke-width': 4 }, g); }
      PM.mini({
        time: 35, introId: 'sword_intro', introText: "Captain Rotten Egg's crew blocks the way! Sword duel! Press the arrow that matches!",
        help: 'Press the arrow you see, fast!',
        touch: [[120, 560, 75, '\u25c0', 'left'], [260, 430, 75, '\u25b2', 'up'], [1480, 560, 75, '\u25b6', 'right'], [1340, 690, 75, '\u25bc', 'down']],
        draw: function (r) {
          bg = PM.scenes.cave(r, { quiet: true });
          me = el('g', null, r);
          PM.drawPirate(me, m, 0, 0, m.kid ? 0.8 : 0.7);
          mySw = el('g', null, r); swordPath(mySw);
          foe = el('g', null, r);
          el('ellipse', { cx: 0, cy: -110, rx: 70, ry: 100, fill: '#5b2a86', stroke: ink, 'stroke-width': 6 }, foe);
          el('circle', { cx: 0, cy: -250, r: 60, fill: '#e9b38a', stroke: ink, 'stroke-width': 6 }, foe);
          el('path', { d: 'M-66,-268 Q0,-340 66,-268 Z', fill: '#c0392b', stroke: ink, 'stroke-width': 5 }, foe);
          el('circle', { cx: -20, cy: -252, r: 8, fill: '#111' }, foe);
          el('rect', { x: 6, y: -264, width: 30, height: 22, rx: 6, fill: '#111' }, foe);
          el('path', { d: 'M-25,-215 q25,-12 50,0', fill: 'none', stroke: ink, 'stroke-width': 5 }, foe);
          el('rect', { x: -60, y: -20, width: 50, height: 22, rx: 8, fill: '#3a2412' }, foe);
          el('rect', { x: 10, y: -20, width: 50, height: 22, rx: 8, fill: '#3a2412' }, foe);
          foeSw = el('g', null, r); swordPath(foeSw);
          sign = el('g', null, r);
          sparks = el('g', null, r);
        },
        key: function (k, st) {
          if (!cur) { return; }
          var i = KEYS.indexOf(k);
          if (i < 0) { return; }
          if (i === cur.dir) {
            st.combo++; hits++;
            var pts = st.combo >= 5 ? 2 : 1;
            st.score += pts;
            PM.sfx('hit');
            st.pop(800, 380, 'CLANG! +' + pts, 60);
            PM.clear(sparks);
            var q;
            for (q = 0; q < 6; q++) { el('path', { d: 'M0,0 L' + (Math.cos(q) * 60) + ',' + (Math.sin(q) * 60), stroke: '#ffd23f', 'stroke-width': 6, transform: 'translate(800,430)' }, sparks); }
            setTimeout(function () { PM.clear(sparks); }, 200);
            st.setCombo(st.combo >= 3 ? 'COMBO x' + st.combo + '!' : '');
          } else {
            st.combo = 0; st.setCombo('');
            PM.sfx('caught');
            st.pop(500, 380, 'WHOOPS!', 56, '#ff9f1c');
          }
          cur = null;
          PM.clear(sign);
          wait = Math.max(0.25, 0.8 - hits * 0.02);
        },
        update: function (dt, st) {
          bg.update(st.t, dt);
          PM.set(me, { transform: 'translate(500,' + (830 - Math.abs(Math.sin(st.t * 4)) * 8) + ')' });
          PM.set(foe, { transform: 'translate(1100,' + (830 - Math.abs(Math.sin(st.t * 4 + 1)) * 8) + ')' });
          var lunge = cur ? Math.min(1, cur.t / cur.win) : 0;
          PM.set(mySw, { transform: 'translate(620,600) rotate(' + (40 + (cur ? -20 : Math.sin(st.t * 3) * 6)) + ')' });
          PM.set(foeSw, { transform: 'translate(' + (1000 - lunge * 120) + ',600) rotate(' + (-40 - lunge * 20) + ')' });
          if (!st.playing) { return; }
          if (!cur) {
            wait -= dt;
            if (wait <= 0) {
              cur = { dir: Math.floor(Math.random() * (d <= 1 ? 2 : 4)) * (d <= 1 ? 2 : 1), t: 0, win: Math.max(0.7, (2.2 - 0.4 * d) - hits * 0.03) };
              PM.clear(sign);
              el('circle', { cx: 1100, cy: 330, r: 80, fill: '#fffbe8', stroke: ink, 'stroke-width': 6 }, sign);
              PM.text(sign, 1100, 362, ARR[cur.dir], 90, '#e63946');
              PM.sfx('tick');
            }
          } else {
            cur.t += dt;
            var tl = 1 - cur.t / cur.win;
            if (sign.childNodes[0]) { sign.childNodes[0].setAttribute('stroke', tl < 0.35 ? '#e63946' : ink); }
            if (cur.t >= cur.win) { cur = null; PM.clear(sign); st.combo = 0; st.setCombo(''); PM.sfx('caught'); st.pop(500, 380, 'BONK!', 64, '#ff9f1c'); wait = 0.7; }
          }
        }
      }, onEnd);
    }
  };
}());
