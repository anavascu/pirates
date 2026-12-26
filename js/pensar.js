/* Pirates Mystery - turnos de pensar. ES5. */
var PM = PM || {};
PM.thinking = {};

(function () {
  var el = function (a, b, c) { return PM.el(a, b, c); };
  var ink = '#2a1200';

  /* ---------- Footprint Match: comparar la huella con las botas ---------- */
  PM.thinking.footprint = function (G, m, done) {
    PM.music('mystery');
    var c = G.c, sc = PM.stage('cabin');
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'rgba(60,35,15,0.55)' }, sc.actors);
    /* la huella, grande y con manchas de barro */
    var fp = el('g', { transform: 'translate(800,380) scale(1.25)' }, sc.actors);
    el('path', { d: 'M0,-150 C70,-150 85,-80 75,-20 C68,30 55,50 50,90 C45,140 30,160 0,160 C-30,160 -45,140 -50,90 C-55,50 -68,30 -75,-20 C-85,-80 -70,-150 0,-150 Z', fill: '#6b4a2e', stroke: '#3a2412', 'stroke-width': 8, opacity: 0.9 }, fp);
    PM.drawSolePattern(fp, c.soleClue, '#3a2412');
    el('ellipse', { cx: 40, cy: 60, rx: 40, ry: 26, fill: '#6b4a2e' }, fp);
    el('ellipse', { cx: -45, cy: -120, rx: 30, ry: 20, fill: '#6b4a2e' }, fp);
    el('circle', { cx: 95, cy: 120, r: 14, fill: '#6b4a2e' }, fp);
    el('circle', { cx: -90, cy: 40, r: 10, fill: '#6b4a2e' }, fp);
    var mag = el('g', null, sc.actors);
    el('circle', { cx: 0, cy: 0, r: 70, fill: 'rgba(200,240,255,0.25)', stroke: '#ffd23f', 'stroke-width': 14 }, mag);
    el('rect', { x: 52, y: 40, width: 30, height: 110, rx: 12, fill: '#8b5a2b', stroke: ink, 'stroke-width': 5, transform: 'rotate(-45,52,40)' }, mag);
    PM.anim(function (t) { PM.set(mag, { transform: 'translate(' + (800 + Math.sin(t * 1.3) * 120) + ',' + (380 + Math.sin(t * 2.1) * 90) + ')' }); });
    PM.talk(sc.ui, [{ who: 'narrator', id: 'fp_intro', text: 'Look! A muddy footprint, right next to the torn map! Who left it?' }], pick);

    function pick() {
      var sc2 = PM.stage('cabin'), r = sc2.ui;
      el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'rgba(60,35,15,0.6)' }, sc2.actors);
      /* la huella pequena arriba, para comparar */
      var small = el('g', { transform: 'translate(120,190) scale(0.55)' }, r);
      el('path', { d: 'M0,-150 C70,-150 85,-80 75,-20 C68,30 55,50 50,90 C45,140 30,160 0,160 C-30,160 -45,140 -50,90 C-55,50 -68,30 -75,-20 C-85,-80 -70,-150 0,-150 Z', fill: '#6b4a2e', stroke: '#3a2412', 'stroke-width': 8 }, small);
      PM.drawSolePattern(small, c.soleClue, '#3a2412');
      el('ellipse', { cx: 40, cy: 60, rx: 40, ry: 26, fill: '#6b4a2e' }, small);
      PM.text(r, 120, 320, 'Footprint', 30, '#fff');
      PM.bigText(r, 860, 80, 'Which boots match?', 70);
      var xs = [], sel = {}, focus = 0, i, marks = el('g', null, r), ring = el('g', null, r);
      var colors = ['#3a2a1f', '#5b3a1e', '#2b2d42'];
      for (i = 0; i < 6; i++) {
        var s = PM.SUSPECTS[i], x = 330 + i * 225, g = el('g', null, r);
        el('rect', { x: x - 100, y: 130, width: 200, height: 560, rx: 24, fill: 'rgba(255,251,232,0.92)', stroke: ink, 'stroke-width': 5 }, g);
        PM.drawSuspectBadge(g, s.id, x, 215, 64, { scarf: c.scarf[s.id] });
        PM.text(g, x, 315, s.name.split(' ')[0], 34, ink);
        var boot = el('g', { transform: 'translate(' + x + ',500) scale(0.6) rotate(' + (i % 2 ? 6 : -6) + ')' }, g);
        el('path', { d: 'M0,-150 C70,-150 85,-80 75,-20 C68,30 55,50 50,90 C45,140 30,160 0,160 C-30,160 -45,140 -50,90 C-55,50 -68,30 -75,-20 C-85,-80 -70,-150 0,-150 Z', fill: colors[(i * 7) % 3], stroke: ink, 'stroke-width': 8 }, boot);
        PM.drawSolePattern(boot, c.sole[s.id], '#e9c46a');
        xs.push(x);
        (function (n) { PM.clickable(g, function () { focus = n; toggle(); }); }(i));
      }
      r.appendChild(marks);
      r.appendChild(ring);
      var dn = el('g', null, r);
      el('rect', { x: 650, y: 730, width: 300, height: 90, rx: 30, fill: '#2a9d8f', stroke: ink, 'stroke-width': 6 }, dn);
      PM.text(dn, 800, 792, 'Done!', 50, '#fff');
      PM.clickable(dn, finish);
      PM.coinBox(r);
      function toggle() { var id = PM.SUSPECTS[focus].id; sel[id] = !sel[id]; PM.sfx(sel[id] ? 'coin' : 'move'); draw(); }
      function draw() {
        PM.clear(marks);
        PM.clear(ring);
        var q;
        for (q = 0; q < 6; q++) {
          if (sel[PM.SUSPECTS[q].id]) {
            el('circle', { cx: xs[q], cy: 640, r: 34, fill: '#2ec4b6', stroke: ink, 'stroke-width': 5 }, marks);
            el('path', { d: 'M' + (xs[q] - 16) + ',640 l12,14 l22,-26', fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-linecap': 'round' }, marks);
          }
        }
        if (focus < 6) { el('rect', { x: xs[focus] - 110, y: 120, width: 220, height: 580, rx: 30, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10 }, ring); }
        else { el('rect', { x: 636, y: 716, width: 328, height: 118, rx: 38, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10 }, ring); }
      }
      var finished = false;
      function finish() {
        if (finished) { return; }
        finished = true;
        PM.stopVoice();
        var right = 0, q;
        PM.clear(ring);
        for (q = 0; q < 6; q++) {
          var id = PM.SUSPECTS[q].id, match = c.sole[id] === c.soleClue;
          if (!!sel[id] === match) { right++; }
          if (match) { el('rect', { x: xs[q] - 104, y: 126, width: 208, height: 568, rx: 28, fill: 'none', stroke: '#06d6a0', 'stroke-width': 12 }, ring); }
        }
        var coins = right * 2;
        PM.addCoins(coins);
        PM.sfx(right === 6 ? 'win' : 'coin');
        PM.popText(r, 800, 700, '+' + coins, 80);
        G.known.sole = true;
        var line = right === 6 ? { who: 'narrator', id: 'fp_good', text: 'Great detective work! These boots match the footprint.' } : { who: 'narrator', id: 'fp_some', text: 'Hmm, not quite! These are the boots that match the footprint.' };
        PM.talk(r, [line, { who: 'narrator', id: 'notebook_add', text: 'I wrote it in your notebook!' }], function () { PM.notebook('view', done); });
      }
      draw();
      PM.onKey(function (k) {
        if (k === 'left') { focus = focus === 6 ? 5 : Math.max(0, focus - 1); }
        else if (k === 'right') { focus = Math.min(6, focus + 1); }
        else if (k === 'down') { focus = 6; }
        else if (k === 'up') { if (focus === 6) { focus = 2; } }
        else if (k === 'ok') { if (focus === 6) { finish(); } else { toggle(); } return; }
        PM.sfx('move');
        draw();
      });
      PM.say('fp_pick', "Compare it with everybody's boots. Press OK on every boot that matches!");
    }
  };

  /* ---------- Interrogate!: preguntar a los sospechosos ---------- */
  var TIC = { gus: 'Mmm!', pete: 'Me? Me?', nora: 'Well, well, well!', mop: 'Oops! I mean...', pip: 'Crunch crunch...', johnny: 'Bang, bang!' };
  var NOTHING = {
    gus: 'I saw nothing. I was dreaming about cheese soup.',
    pete: 'I saw a fish wearing a hat! I think it was a dream.',
    nora: 'I saw the stars. All of them. Very pretty.',
    mop: 'I saw... my mop. It was very dark.',
    pip: "I didn't see anything! I was... resting.",
    johnny: 'Nothing! Just my hammer. Goodnight, hammer.'
  };
  var SHORT = { gus: 'Greasy Gus', pete: 'Pete, the lookout,', nora: 'Nora', mop: 'Mop', pip: 'Pip', johnny: 'Johnny' };
  PM.thinking.interrogate = function (G, m, done) {
    PM.music('mystery');
    var c = G.c, asked = 0, max = 2;
    choose(true);
    function choose(first) {
      var sc = PM.stage('deck', false), r = sc.ui, focus = 0, i, xs = [];
      el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'rgba(0,30,60,0.3)' }, sc.actors);
      PM.bigText(r, 800, 110, 'Who will you question?', 76);
      PM.coinBox(r);
      var ring = el('g', null, r);
      for (i = 0; i < 6; i++) {
        var s = PM.SUSPECTS[i], x = 220 + i * 232, g = el('g', null, r), done2 = !!G.notes[s.id];
        el('rect', { x: x - 105, y: 180, width: 210, height: 470, rx: 26, fill: done2 ? 'rgba(180,180,180,0.8)' : 'rgba(255,251,232,0.92)', stroke: ink, 'stroke-width': 5 }, g);
        PM.drawSuspect(g, s.id, x, 600, 0.6, { scarf: c.scarf[s.id] });
        PM.text(g, x, 630, s.name.split(' ')[0], 32, ink);
        if (done2) { PM.text(g, x, 240, 'Asked', 34, '#6c757d'); }
        xs.push(x);
        (function (n) { PM.clickable(g, function () { focus = n; pickIt(); }); }(i));
      }
      while (G.notes[PM.SUSPECTS[focus].id] && focus < 5) { focus++; }
      function draw() { PM.clear(ring); el('rect', { x: xs[focus] - 115, y: 170, width: 230, height: 490, rx: 32, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10 }, ring); }
      function pickIt() {
        var id = PM.SUSPECTS[focus].id;
        if (G.notes[id]) { PM.sfx('caught'); return; }
        PM.sfx('select');
        PM.stopVoice();
        question(id);
      }
      draw();
      PM.onKey(function (k) {
        if (k === 'left') { focus = (focus + 5) % 6; }
        else if (k === 'right') { focus = (focus + 1) % 6; }
        else if (k === 'ok') { pickIt(); return; }
        PM.sfx('move');
        draw();
      });
      if (first) { PM.say('int_intro', 'Time to ask questions! Pick a suspect.'); } else { PM.say('int_more', 'Pick another suspect!'); }
    }
    function question(id) {
      var sc = PM.stage('deck', false);
      var sg = el('g', null, sc.actors);
      PM.drawSuspect(sg, id, 0, 0, 1.1, { scarf: c.scarf[id] });
      PM.anim(function (t) { PM.set(sg, { transform: 'translate(1100,' + (680 - Math.abs(Math.sin(t * 2.5)) * 6) + ')' }); });
      var pg = el('g', null, sc.actors);
      PM.drawPirate(pg, m, 350, 680, 0.9);
      var saw = c.witnesses.indexOf(id) >= 0 ? c.h1 : null;
      G.notes[id] = { alibi: c.alibi[id], saw: saw };
      var place = '';
      var k;
      for (k = 0; k < PM.PLACES.length; k++) { if (PM.PLACES[k].id === c.alibi[id]) { place = PM.PLACES[k].text; } }
      var lines = [
        { who: G.players.indexOf(m.id) >= 0 ? m.id : 'narrator', id: 'int_q', text: 'Where were you last night? And did you see anything strange?' },
        { who: id, id: 'alibi_' + id + '_' + c.alibi[id], text: TIC[id] + ' I was ' + place + ' all night!' },
        saw ? { who: id, id: 'seen_' + id + '_' + saw, text: 'I saw ' + SHORT[saw] + " tiptoeing near the captain's cabin at midnight!", before: function () { PM.sfx('hmm'); } }
          : { who: id, id: 'nothing_' + id, text: NOTHING[id] }
      ];
      asked++;
      PM.talk(sc.ui, lines, after);
    }
    function after() {
      if (asked < max) { choose(false); return; }
      if (asked >= 3) { finish(); return; }
      /* una pregunta mas por 5 monedas */
      var sc = PM.stage('deck', false), r = sc.ui, focus = 0;
      PM.coinBox(r);
      el('rect', { x: 300, y: 200, width: 1000, height: 420, rx: 36, fill: 'rgba(255,251,232,0.95)', stroke: ink, 'stroke-width': 8 }, r);
      PM.text(r, 800, 300, 'Ask one more suspect?', 60, ink);
      var b1 = el('g', null, r), b2 = el('g', null, r), ring = el('g', null, r);
      el('rect', { x: 380, y: 400, width: 380, height: 120, rx: 36, fill: '#e9c46a', stroke: ink, 'stroke-width': 6 }, b1);
      PM.drawCoin(b1, 450, 460, 28);
      PM.text(b1, 600, 478, 'Yes (5)', 52, ink);
      el('rect', { x: 840, y: 400, width: 380, height: 120, rx: 36, fill: '#2a9d8f', stroke: ink, 'stroke-width': 6 }, b2);
      PM.text(b2, 1030, 478, 'No, thanks', 52, '#fff');
      function draw() { PM.clear(ring); el('rect', { x: (focus ? 826 : 366), y: 386, width: 408, height: 148, rx: 44, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10 }, ring); }
      function yes() {
        PM.stopVoice();
        if (G.coins < 5) { PM.sfx('caught'); PM.say('int_nomoney', 'Not enough gold coins! Win more in the games.', function () { finish(); }); return; }
        PM.addCoins(-5);
        PM.sfx('coin');
        max = 3;
        choose(false);
      }
      function no() { PM.stopVoice(); finish(); }
      PM.clickable(b1, yes);
      PM.clickable(b2, no);
      draw();
      PM.onKey(function (k) {
        if (k === 'left' || k === 'right') { focus = 1 - focus; PM.sfx('move'); draw(); }
        else if (k === 'ok') { if (focus === 0) { yes(); } else { no(); } }
      });
      PM.say('int_extra', 'Want to ask one more? It costs five gold coins.');
    }
    function finish() {
      var sc = PM.stage('deck', false);
      PM.talk(sc.ui, [{ who: 'narrator', id: 'notebook_add', text: 'I wrote it in your notebook!' }], function () { PM.notebook('view', done); });
    }
  };
}());
