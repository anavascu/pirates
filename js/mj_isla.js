/* Minijuegos de Coconut Island y del barco: Rowing Race, Dig Before the Tide, Coconut Chaos, Slippery Deck. ES5. */
var PM = PM || {};
PM.games = PM.games || {};

(function () {
  var el = function (a, b, c) { return PM.el(a, b, c); };
  var ink = '#2a1200';
  function sky(r, c1, c2) {
    var id = 'mg' + Math.floor(Math.random() * 1e9), defs = el('defs', null, r), g = el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0', 'stop-color': c1 }, g);
    el('stop', { offset: '1', 'stop-color': c2 }, g);
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'url(#' + id + ')' }, r);
  }
  function boat(parent, color) {
    var g = el('g', null, parent);
    el('path', { d: 'M-110,0 L110,0 L80,50 L-80,50 Z', fill: color, stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
    el('rect', { x: -110, y: -10, width: 220, height: 14, rx: 7, fill: '#6b3e1f', stroke: ink, 'stroke-width': 4 }, g);
    var oar = el('g', null, g);
    el('line', { x1: 0, y1: -40, x2: -10, y2: 70, stroke: '#c98b4b', 'stroke-width': 9, 'stroke-linecap': 'round' }, oar);
    el('ellipse', { cx: -10, cy: 76, rx: 10, ry: 22, fill: '#c98b4b', stroke: ink, 'stroke-width': 3 }, oar);
    return { g: g, oar: oar };
  }

  /* ---------- Rowing Race: alternar izquierda y derecha para remar ---------- */
  PM.games.rowing = {
    start: function (m, onEnd) {
      var d = PM.difficulty(m), me, rv, wavesF, last = null, speed = 0, prog = 0, rprog = 0, isl, strokes = [];
      var nextHint;
      PM.mini({
        time: 35, introId: 'rowing_intro', introText: "Captain Rotten Egg wants to reach the island first! Row, row, row! Left, right, left, right!",
        help: 'Row with \u25c0 \u25b6 \u25c0 \u25b6  \u2022  Left, right, left, right!',
        touch: [[120, 790, 85, '\u25c0', 'left'], [1480, 790, 85, '\u25b6', 'right']],
        draw: function (r) {
          sky(r, '#46c2f5', '#c8f4ff');
          isl = el('g', { transform: 'translate(1480,420)' }, r);
          el('path', { d: 'M-160,40 Q-40,-60 60,-50 Q150,-40 170,40 Z', fill: '#ffe08a', stroke: '#c99a2e', 'stroke-width': 5 }, isl);
          PM.drawPalm(isl, -20, -30, 0.6); PM.drawPalm(isl, 70, -30, 0.5);
          el('rect', { x: -110, y: -150, width: 8, height: 130, fill: '#6b3e1f' }, isl);
          el('path', { d: 'M-102,-150 l70,20 l-70,20 z', fill: '#e63946', stroke: ink, 'stroke-width': 3 }, isl);
          el('rect', { x: 0, y: 440, width: 1600, height: 460, fill: '#1fb5c9' }, r);
          var i;
          for (i = 0; i < 4; i++) { el('line', { x1: 0, y1: 480 + i * 110, x2: 1600, y2: 480 + i * 110, stroke: '#4be3d6', 'stroke-width': 4, 'stroke-dasharray': '30 30' }, r); }
          el('line', { x1: 1350, y1: 450, x2: 1350, y2: 900, stroke: '#fff', 'stroke-width': 10, 'stroke-dasharray': '20 16' }, r);
          wavesF = el('path', { fill: '#4be3d6', opacity: 0.7 }, r);
          rv = boat(r, '#5b2a86');
          var rp = el('g', { transform: 'translate(10,-60)' }, rv.g);
          el('circle', { cx: 0, cy: -20, r: 34, fill: '#e9b38a', stroke: ink, 'stroke-width': 4 }, rp);
          el('path', { d: 'M-40,-30 Q0,-80 40,-30 Z', fill: '#2b2d42', stroke: ink, 'stroke-width': 4 }, rp);
          el('circle', { cx: -10, cy: -22, r: 5, fill: '#111' }, rp);
          el('circle', { cx: 10, cy: -22, r: 5, fill: '#111' }, rp);
          el('path', { d: 'M-12,-2 q12,8 24,0', fill: 'none', stroke: ink, 'stroke-width': 3 }, rp);
          PM.text(rv.g, 0, 36, 'Rotten Egg', 26, '#fff');
          me = boat(r, '#ffcf33');
          PM.drawPirate(me.g, m, 10, -8, m.kid ? 0.45 : 0.38);
          nextHint = el('g', null, r);
        },
        start: function (st) { st.rlast = 0; },
        key: function (k, st) {
          if (k !== 'left' && k !== 'right') { return; }
          if (d > 1 && k === last) { speed *= 0.4; strokes = []; PM.sfx('splash'); st.combo = 0; st.setCombo(''); st.pop(150 + prog * 1200, 620, 'SPLASH!', 50, '#9be7ff'); return; }
          last = k;
          strokes.push(st.t);
          st.combo++;
          st.score += 0.15;
          PM.sfx('step');
          if (st.combo % 10 === 0) { PM.sfx('combo'); st.setCombo('STROKE x' + st.combo + '!'); }
        },
        update: function (dt, st) {
          var x, s = 'M0,900 L0,640', t = st.t;
          for (x = 0; x <= 1600; x += 40) { s += ' L' + x + ',' + (640 + Math.sin(x / 70 + t * 2) * 10); }
          PM.set(wavesF, { d: s + ' L1600,900 Z' });
          if (st.playing) {
            while (strokes.length && strokes[0] < st.t - 1.5) { strokes.shift(); }
            var target = strokes.length / 1.5 * 0.012 * (d <= 1 ? 1.3 : 1);
            speed += (target - speed) * Math.min(1, dt * 3);
            prog += speed * dt;
            rprog += dt * (0.018 + 0.007 * d) * (1 + st.t / 90);
            if (prog >= 1 || rprog >= 1) {
              var won = prog >= rprog;
              if (won) { st.score += 8; PM.sfx('win'); } else { PM.sfx('caught'); }
              prog = Math.min(prog, 1);
              st.end(won ? 'YOU WIN!' : 'SO CLOSE!');
            }
          }
          PM.set(me.g, { transform: 'translate(' + (150 + prog * 1200) + ',' + (720 + Math.sin(t * 3) * 6) + ') rotate(' + (Math.sin(t * 2.5) * 3) + ')' });
          PM.set(rv.g, { transform: 'translate(' + (150 + rprog * 1200) + ',' + (520 + Math.sin(t * 3 + 1) * 6) + ') scale(0.85)' });
          PM.set(me.oar, { transform: 'rotate(' + (last === 'left' ? -25 : 25) + ',0,-40)' });
          PM.set(rv.oar, { transform: 'rotate(' + (Math.sin(t * 6) * 25) + ',0,-40)' });
          PM.clear(nextHint);
          if (st.playing && d > 1) { PM.bigText(nextHint, 150 + prog * 1200, 600, last === 'left' ? '\u25b6' : '\u25c0', 60, '#fff'); }
        }
      }, onEnd);
    }
  };

  /* ---------- Dig Before the Tide: excavar la arena antes de que suba la marea ---------- */
  PM.games.dig = {
    start: function (m, onEnd) {
      var d = PM.difficulty(m), COLS = 6, ROWS = 3, cells = [], cur = { c: 0, r: 0 }, cursor, tideR, tide = 0, tideT, stun = 0, wave, hot;
      var need = d <= 1 ? 2 : 3, period = 12 - d * 1.2;
      function cx(c) { return 280 + c * 208; }
      function cy(r) { return 300 + r * 160; }
      PM.mini({
        time: period * 3 + 1, introId: 'dig_intro', introText: 'Dig, me hearties! Dig for gold before the tide comes in!',
        help: 'Move with the arrows  \u2022  Press OK to dig!',
        touch: [[110, 560, 70, '\u25c0', 'left'], [1490, 560, 70, '\u25b6', 'right'], [110, 400, 70, '\u25b2', 'up'], [110, 720, 70, '\u25bc', 'down'], [1490, 760, 80, 'DIG', 'ok']],
        draw: function (r) {
          el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#ffe08a' }, r);
          var i, j;
          for (i = 0; i < 30; i++) { el('circle', { cx: (i * 263) % 1600, cy: 120 + (i * 97) % 760, r: 4, fill: '#e9b949' }, r); }
          el('rect', { x: 0, y: 0, width: 1600, height: 140, fill: '#2d6a4f' }, r);
          PM.drawPalm(r, 160, 200, 0.8); PM.drawPalm(r, 1450, 210, 0.9);
          var types = [];
          for (i = 0; i < COLS * ROWS; i++) { types.push(i === 0 ? 'chest' : (i < 3 ? 'gem' : (i < 6 ? 'crab' : (i < 11 ? 'coin' : 'shell')))); }
          PM.shuffle(types);
          for (j = 0; j < ROWS; j++) {
            for (i = 0; i < COLS; i++) {
              var g = el('g', { transform: 'translate(' + cx(i) + ',' + cy(j) + ')' }, r);
              var mound = el('ellipse', { cx: 0, cy: 20, rx: 80, ry: 42, fill: '#f4c95d', stroke: '#c99a2e', 'stroke-width': 5 }, g);
              cells.push({ c: i, r: j, g: g, mound: mound, digs: 0, type: types[j * COLS + i], open: false, lost: false });
            }
          }
          tideR = el('rect', { x: 0, y: 900, width: 1600, height: 400, fill: '#1fb5c9', opacity: 0.92 }, r);
          wave = el('path', { fill: '#fff', opacity: 0.8 }, r);
          cursor = el('g', null, r);
          el('rect', { x: -95, y: -60, width: 190, height: 140, rx: 26, fill: 'none', stroke: '#e63946', 'stroke-width': 9 }, cursor);
          var sh = el('g', { transform: 'translate(70,-40) rotate(30)' }, cursor);
          el('rect', { x: -5, y: -60, width: 10, height: 60, fill: '#8b5a2b', stroke: ink, 'stroke-width': 3 }, sh);
          el('path', { d: 'M-18,0 h36 l-6,30 q-12,10 -24,0 z', fill: '#adb5bd', stroke: ink, 'stroke-width': 4 }, sh);
          hot = el('circle', { cx: 0, cy: -80, r: 14, fill: '#ccc', stroke: ink, 'stroke-width': 3 }, cursor);
          tideT = period;
        },
        key: function (k, st) {
          if (stun > 0) { return; }
          if (k === 'left') { cur.c = Math.max(0, cur.c - 1); } else if (k === 'right') { cur.c = Math.min(COLS - 1, cur.c + 1); }
          else if (k === 'up') { cur.r = Math.max(0, cur.r - 1); } else if (k === 'down') { cur.r = Math.min(ROWS - 1, cur.r + 1); }
          else if (k === 'ok') {
            var cell = cells[cur.r * COLS + cur.c];
            if (cell.open || cell.lost) { PM.sfx('move'); return; }
            cell.digs++;
            PM.sfx('step');
            PM.set(cell.mound, { ry: 42 - cell.digs * 10, fill: cell.digs >= need ? '#c99a2e' : '#f4c95d' });
            st.pop(cx(cur.c) + PM.rand(-40, 40), cy(cur.r) - 30, '*', 40, '#c99a2e');
            if (cell.digs >= need) {
              cell.open = true;
              var t = cell.type, gg = el('g', { transform: 'translate(0,0)' }, cell.g);
              if (t === 'chest') { el('rect', { x: -45, y: -30, width: 90, height: 60, rx: 8, fill: '#a0522d', stroke: ink, 'stroke-width': 5 }, gg); el('rect', { x: -45, y: -6, width: 90, height: 12, fill: '#ffd23f' }, gg); st.score += 10; PM.sfx('win'); st.pop(cx(cur.c), cy(cur.r) - 60, 'TREASURE! +10', 54); }
              else if (t === 'gem') { el('path', { d: 'M0,-34 L28,0 L0,34 L-28,0 Z', fill: '#ff5dd6', stroke: '#5b0b4a', 'stroke-width': 5 }, gg); st.score += 5; PM.sfx('combo'); st.pop(cx(cur.c), cy(cur.r) - 60, '+5', 60); }
              else if (t === 'coin') { PM.drawCoin(gg, 0, 0, 30); st.score += 2; PM.sfx('coin'); st.pop(cx(cur.c), cy(cur.r) - 60, '+2', 56); }
              else if (t === 'shell') { el('path', { d: 'M-30,20 q30,-70 60,0 z', fill: '#ffafcc', stroke: ink, 'stroke-width': 4 }, gg); st.score += 1; PM.sfx('coin'); st.pop(cx(cur.c), cy(cur.r) - 60, '+1', 50); }
              else {
                el('ellipse', { cx: 0, cy: 0, rx: 38, ry: 24, fill: '#ff5d5d', stroke: ink, 'stroke-width': 4 }, gg);
                el('path', { d: 'M-34,-6 l-20,-20 M34,-6 l20,-20', stroke: ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, gg);
                stun = 0.8; PM.sfx('caught'); st.pop(cx(cur.c), cy(cur.r) - 60, 'PINCH!', 56, '#ff5d5d');
              }
            }
          }
        },
        update: function (dt, st) {
          if (stun > 0) { stun -= dt; }
          PM.set(cursor, { transform: 'translate(' + cx(cur.c) + ',' + cy(cur.r) + ')' + (stun > 0 ? ' rotate(' + Math.sin(st.t * 40) * 6 + ')' : '') });
          /* detector de tesoro: verde lejos, rojo cerca */
          var ch = null, i;
          for (i = 0; i < cells.length; i++) { if (cells[i].type === 'chest' && !cells[i].open && !cells[i].lost) { ch = cells[i]; } }
          var dist = ch ? Math.abs(ch.c - cur.c) + Math.abs(ch.r - cur.r) : 9;
          hot.setAttribute('fill', dist === 0 ? '#e63946' : (dist === 1 ? '#ff9f1c' : (dist === 2 ? '#ffd23f' : '#7bed9f')));
          if (ch && dist <= 1 && Math.floor(st.t * (dist === 0 ? 6 : 3)) % 2 === 0) { hot.setAttribute('r', 18); } else { hot.setAttribute('r', 14); }
          if (!st.playing) { return; }
          tideT -= dt;
          if (tideT <= 0 && tide < ROWS) {
            tide++;
            tideT = period;
            PM.sfx('splash');
            for (i = 0; i < cells.length; i++) { if (cells[i].r >= ROWS - tide) { cells[i].lost = true; } }
            if (cur.r >= ROWS - tide) { cur.r = Math.max(0, ROWS - tide - 1); }
            st.pop(800, 860 - tide * 160, 'THE TIDE!', 60, '#fff');
          }
          var ty = 900 - tide * 160 - (1 - tideT / period) * 30;
          PM.set(tideR, { y: ty });
          var s = 'M0,' + (ty + 10), x;
          for (x = 0; x <= 1600; x += 40) { s += ' L' + x + ',' + (ty + Math.sin(x / 50 + st.t * 3) * 8); }
          PM.set(wave, { d: s + ' L1600,' + (ty + 14) + ' L0,' + (ty + 14) + ' Z' });
          if (tide >= ROWS) { st.end(); }
        }
      }, onEnd);
    }
  };

}());
