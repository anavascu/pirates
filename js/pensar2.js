/* Pirates Mystery - turnos de pensar de los actos 2 y 3. ES5. */
var PM = PM || {};
PM.thinking = PM.thinking || {};

(function () {
  var el = function (a, b, c) { return PM.el(a, b, c); };
  var ink = '#2a1200';
  PM.TIC = { gus: 'Mmm!', pete: 'Me? Me?', nora: 'Well, well, well!', mop: 'Oops! I mean...', pip: 'Crunch crunch...', johnny: 'Bang, bang!' };
  PM.SECRET_SHORT = {
    gus: ["Ate the captain's cheese", 'Hid a birthday cake'],
    pete: ['Looked for his lucky sock', 'Practiced dance moves'],
    nora: ['Looked for her glasses', 'Painted the captain'],
    mop: ["Broke the captain's mug", 'Fed a little mouse'],
    pip: ["The captain's long-lost niece!", 'Took some apples'],
    johnny: ['Built a surprise present', 'Fixed a squeaky door']
  };
  PM.SECRET_TEXT = {
    gus: ["I was sneaking a midnight snack... the captain's cheese! Mmm! Sorry, Captain!", "Mmm! I was hiding a birthday cake in the captain's cabin. It was a surprise!"],
    pete: ["Me? Me? I was looking for my lucky sock! I lost it in the captain's cabin!", "Me? Me? I was practicing my secret dance moves! The captain's cabin has the best mirror!"],
    nora: ["Well, well, well! I lost my glasses. I was looking for them everywhere... even in the captain's cabin.", "Well, well, well! I was painting a portrait of the captain. It's a surprise. Don't tell him!"],
    mop: ["Oops! I broke the captain's favorite mug... and I was hiding the pieces!", "Oops! I was feeding cheese to my little mouse friend. He lives in the captain's cabin!"],
    pip: ["Crunch crunch... I'm the captain's long-lost niece! I wanted to see his old pictures!", "Crunch crunch... I was taking apples from the captain's fruit bowl. Sorry!"],
    johnny: ['Bang, bang! I was building a surprise present for the captain!', 'Bang, bang! I was fixing the squeaky door, so nobody would wake up!']
  };
  var SAY = { gus: 'Gus', pete: 'Pete', nora: 'Nora', mop: 'Mop', pip: 'Pip', johnny: 'Johnny' };
  function ids() { var a = [], i; for (i = 0; i < PM.SUSPECTS.length; i++) { a.push(PM.SUSPECTS[i].id); } return a; }

  /* seleccion de varios sospechosos (fila de tarjetas + Done). onDone(sel) */
  function multiPick(r, c, title, onDone, y0) {
    var xs = [], sel = {}, focus = 0, i, Y = y0 || 560;
    PM.bigText(r, 800, Y - 40, title, 56);
    var cards = el('g', null, r);
    for (i = 0; i < 6; i++) {
      var s = PM.SUSPECTS[i], x = 225 + i * 230, g = el('g', null, cards);
      el('rect', { x: x - 100, y: Y, width: 200, height: 210, rx: 24, fill: 'rgba(255,251,232,0.95)', stroke: ink, 'stroke-width': 5 }, g);
      PM.drawSuspectBadge(g, s.id, x, Y + 85, 62, { scarf: c.scarf[s.id] });
      PM.text(g, x, Y + 190, SAY[s.id], 32, ink);
      xs.push(x);
      (function (n) { PM.clickable(g, function () { focus = n; toggle(); }); }(i));
    }
    var dn = el('g', null, r);
    el('rect', { x: 1400, y: Y - 110, width: 180, height: 80, rx: 26, fill: '#2a9d8f', stroke: ink, 'stroke-width': 5 }, dn);
    PM.text(dn, 1490, Y - 55, 'Done!', 40, '#fff');
    PM.clickable(dn, finish);
    var marks = el('g', null, r), ring = el('g', null, r), finished = false;
    function toggle() { var id = PM.SUSPECTS[focus].id; sel[id] = !sel[id]; PM.sfx(sel[id] ? 'coin' : 'move'); draw(); }
    function draw() {
      PM.clear(marks);
      PM.clear(ring);
      var q;
      for (q = 0; q < 6; q++) {
        if (sel[PM.SUSPECTS[q].id]) {
          el('circle', { cx: xs[q] + 70, cy: Y + 20, r: 30, fill: '#2ec4b6', stroke: ink, 'stroke-width': 5 }, marks);
          el('path', { d: 'M' + (xs[q] + 56) + ',' + (Y + 20) + ' l10,12 l20,-22', fill: 'none', stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round' }, marks);
        }
      }
      if (focus < 6) {
        el('rect', { x: xs[focus] - 112, y: Y - 12, width: 224, height: 234, rx: 30, fill: 'rgba(255,210,63,0.35)', stroke: '#ffd23f', 'stroke-width': 12 }, ring);
        el('path', { d: 'M' + xs[focus] + ',' + (Y - 18) + ' l-26,-40 h52 z', fill: '#ffd23f', stroke: ink, 'stroke-width': 5 }, ring);
      }
      else { el('rect', { x: 1388, y: Y - 122, width: 204, height: 104, rx: 32, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10 }, ring); }
    }
    function finish() { if (finished) { return; } finished = true; PM.stopVoice(); PM.clear(ring); onDone(sel, xs, Y); }
    draw();
    PM.onKey(function (k) {
      if (k === 'left') { focus = focus === 6 ? 5 : Math.max(0, focus - 1); }
      else if (k === 'right') { focus = Math.min(6, focus + 1); }
      else if (k === 'up') { focus = 6; }
      else if (k === 'down') { if (focus === 6) { focus = 5; } }
      else if (k === 'ok') { if (focus === 6) { finish(); } else { toggle(); } return; }
      PM.sfx('move');
      draw();
    });
  }

  /* ---------- Where Were You? (mapa de la isla, por la tarde) ---------- */
  PM.thinking.whereWereYou = function (G, m, done) {
    PM.music('mystery');
    var c = G.c, sc = PM.stage(null), r = sc.actors, i;
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#1fb5c9' }, r);
    var waves = el('g', null, r);
    for (i = 0; i < 14; i++) { el('path', { d: 'M0,0 q15,-10 30,0 q15,10 30,0', fill: 'none', stroke: '#9be7ff', 'stroke-width': 4, transform: 'translate(' + ((i * 237) % 1550) + ',' + (40 + (i * 131) % 820) + ')' }, waves); }
    el('path', { d: 'M200,450 Q180,120 600,110 Q1000,60 1350,200 Q1520,380 1380,600 Q1180,800 760,780 Q320,800 200,450 Z', fill: '#ffe08a', stroke: '#c99a2e', 'stroke-width': 10 }, r);
    el('path', { d: 'M300,450 Q300,200 620,190 Q980,150 1270,260 Q1390,400 1290,560 Q1120,700 760,690 Q400,700 300,450 Z', fill: '#74c69d', stroke: '#2d6a4f', 'stroke-width': 6 }, r);
    var spots = {
      lagoon: { x: 560, y: 470, label: 'Lagoon' }, camp: { x: 420, y: 650, label: 'Beach Camp' },
      grove: { x: 980, y: 300, label: 'Coconut Grove' }, falls: { x: 1220, y: 470, label: 'Waterfall' }, palm: { x: 800, y: 470, label: 'Big Palm' }
    };
    el('ellipse', { cx: 560, cy: 470, rx: 120, ry: 70, fill: '#48cae4', stroke: '#1d3557', 'stroke-width': 5 }, r);
    el('path', { d: 'M360,690 l60,-90 l60,90 z', fill: '#e76f51', stroke: ink, 'stroke-width': 5 }, r);
    PM.drawPalm(r, 940, 330, 0.5); PM.drawPalm(r, 1010, 320, 0.55); PM.drawPalm(r, 1060, 340, 0.45);
    el('rect', { x: 1200, y: 360, width: 50, height: 120, fill: '#90e0ef', stroke: '#1d3557', 'stroke-width': 4 }, r);
    var bp = PM.drawPalm(r, 800, 500, 1.1);
    var q = el('g', null, r);
    PM.bigText(q, 800, 280, '?', 90, '#fff');
    PM.anim(function (t) { PM.set(bp.top, { transform: 'translate(16,-160) rotate(' + (Math.sin(t * 1.4) * 5) + ')' }); q.setAttribute('opacity', 0.5 + Math.sin(t * 4) * 0.5); });
    var k;
    for (k in spots) { if (spots.hasOwnProperty(k)) { PM.bigText(r, spots[k].x, spots[k].y + (k === 'palm' ? 90 : 105), spots[k].label, 30, '#fff'); } }
    var tokens = el('g', null, r);
    function fly(id, sx, sy, off) {
      var g = el('g', null, tokens), t0 = null, x0 = 800, y0 = 920;
      PM.drawSuspectBadge(g, id, 0, 0, 40, { scarf: c.scarf[id] });
      PM.anim(function (t) {
        if (t0 === null) { t0 = t; }
        var kk = Math.min(1, (t - t0) / 0.7), e = 1 - (1 - kk) * (1 - kk);
        PM.set(g, { transform: 'translate(' + (x0 + (sx + off - x0) * e) + ',' + (y0 + (sy - y0) * e - Math.sin(kk * Math.PI) * 120) + ')' });
      });
      PM.sfx('jump');
    }
    var tri = c.trio.slice().sort(function (a, b) { return ids().indexOf(a) - ids().indexOf(b); });
    var lines = [
      { who: 'narrator', id: 'ww_intro', text: 'This afternoon, while the crew explored the island... someone sneaked away to the Big Palm! Where was everybody?' },
      { who: 'narrator', id: 'ww_trio_' + tri.join('_'), text: SAY[tri[0]] + ', ' + SAY[tri[1]] + ' and ' + SAY[tri[2]] + ' were fishing together at the lagoon. They all saw each other!',
        before: function () { var j; for (j = 0; j < 3; j++) { fly(tri[j], spots.lagoon.x, spots.lagoon.y - 20, (j - 1) * 85); } } }
    ];
    for (i = 0; i < c.alone.length; i++) {
      (function (id) {
        var sp = c.aloneAt[id];
        lines.push({ who: id, id: 'ww_' + id + '_' + sp, text: PM.TIC[id] + ' I was ' + PM.SPOTS[sp] + '... all by myself.', before: function () { fly(id, spots[sp].x, spots[sp].y - 20, 0); } });
      }(c.alone[i]));
    }
    PM.talk(sc.ui, lines, function () {
      PM.set(sc.actors, { transform: 'translate(260,-30) scale(0.68)' });
      var box = el('g', null, sc.ui);
      el('rect', { x: 60, y: 560, width: 1480, height: 330, rx: 30, fill: 'rgba(20,10,40,0.7)' }, box);
      multiPick(box, c, 'Who was all alone?', function (sel, xs, Y) {
        var right = 0, j, ring = el('g', null, box);
        for (j = 0; j < 6; j++) {
          var id = PM.SUSPECTS[j].id, alone = c.alone.indexOf(id) >= 0;
          if (!!sel[id] === alone) { right++; }
          if (alone) { el('rect', { x: xs[j] - 106, y: Y - 6, width: 212, height: 222, rx: 28, fill: 'none', stroke: '#06d6a0', 'stroke-width': 12 }, ring); }
        }
        PM.addCoins(right * 2);
        PM.popText(box, 800, Y - 60, '+' + (right * 2), 80);
        PM.sfx(right === 6 ? 'win' : 'coin');
        G.known.alone = true;
        PM.talk(sc.ui, [right === 6 ? { who: 'narrator', id: 'ww_good', text: 'Exactly! Nobody saw these three this afternoon.' } : { who: 'narrator', id: 'ww_some', text: 'Hmm, look again! Nobody saw these three this afternoon.' }],
          function () { PM.notebook('view', done); });
      }, 650);
      PM.say('ww_ask', 'Who was all alone, with nobody to see them? Press OK on each one!');
    });
  };

  /* ---------- La Gran Palmera: el trozo del mapa y el hilo del fajin ---------- */
  PM.thinking.bigPalm = function (G, done) {
    PM.music('mystery');
    var c = G.c, sc = PM.stage('jungle');
    var palm = PM.drawPalm(sc.actors, 800, 720, 2.4);
    PM.anim(function (t) { PM.set(palm.top, { transform: 'translate(16,-160) rotate(' + (Math.sin(t * 1.2) * 4) + ')' }); });
    var piece = el('g', { style: 'display:none' }, sc.actors);
    el('path', { d: 'M-70,-50 L60,-60 L70,30 L-60,50 Z', fill: '#f4e1b0', stroke: '#8b5a2b', 'stroke-width': 6 }, piece);
    el('path', { d: 'M-40,20 q30,-40 70,-20', fill: 'none', stroke: '#c1121f', 'stroke-width': 5, 'stroke-dasharray': '10 8' }, piece);
    PM.set(piece, { transform: 'translate(800,640) scale(1.4)' });
    var thread = el('path', { d: 'M840,430 q30,20 10,50 q-20,30 15,60', fill: 'none', stroke: c.scarfClue === 'red' ? '#e63946' : '#1e6fd9', 'stroke-width': 9, 'stroke-linecap': 'round', style: 'display:none' }, sc.actors);
    var cap = PM.drawCaptain(sc.actors, 1300, 720, 0.55);
    PM.talk(sc.ui, [
      { who: 'narrator', id: 'palm_find', text: 'Look! Under the Big Palm... the missing map piece!', before: function () { piece.setAttribute('style', ''); PM.sfx('win'); } },
      { who: 'narrator', id: 'palm_' + c.scarfClue, text: 'And a thread caught on the bark... a thread from a ' + c.scarfClue + ' sash!', before: function () { thread.setAttribute('style', ''); PM.sfx('hmm'); } },
      { who: 'captain', id: 'palm_cap', text: 'Wait a minute... this is only half of the piece! The traitor still has the other half!' }
    ], function () { G.known.scarf = true; PM.notebook('view', done); });
  };

  /* ---------- Secret Revealed!: buscar a quien se esconde en la selva ---------- */
  PM.thinking.secret = function (G, m, done) {
    PM.music('mystery');
    var c = G.c, who = c.h1, sc = PM.stage('jungle'), r = sc.ui;
    var spots = [{ x: 300, kind: 'bush' }, { x: 760, kind: 'barrel' }, { x: 1200, kind: 'falls' }];
    var hideAt = Math.floor(Math.random() * 3), others = ['monkey', 'crab'], o = 0, tried = {}, focus = 0, found = false, i;
    var cover = [];
    for (i = 0; i < 3; i++) {
      var g = el('g', null, sc.actors), x = spots[i].x;
      if (spots[i].kind === 'bush') {
        el('circle', { cx: x - 70, cy: 660, r: 90, fill: '#2d6a4f', stroke: ink, 'stroke-width': 6 }, g);
        el('circle', { cx: x + 60, cy: 650, r: 100, fill: '#40916c', stroke: ink, 'stroke-width': 6 }, g);
        el('circle', { cx: x, cy: 590, r: 95, fill: '#52b788', stroke: ink, 'stroke-width': 6 }, g);
      } else if (spots[i].kind === 'barrel') {
        el('ellipse', { cx: x, cy: 620, rx: 100, ry: 130, fill: '#8b5a2b', stroke: ink, 'stroke-width': 7 }, g);
        el('path', { d: 'M' + (x - 95) + ',570 h190 M' + (x - 95) + ',680 h190', stroke: ink, 'stroke-width': 7 }, g);
      } else {
        el('rect', { x: x - 110, y: 440, width: 220, height: 300, rx: 30, fill: '#90e0ef', stroke: '#1d3557', 'stroke-width': 6, opacity: 0.9 }, g);
        el('path', { d: 'M' + (x - 80) + ',460 v260 M' + (x - 30) + ',460 v260 M' + (x + 20) + ',460 v260 M' + (x + 70) + ',460 v260', stroke: '#fff', 'stroke-width': 6 }, g);
      }
      cover.push(g);
      (function (n) { PM.clickable(g, function () { focus = n; look(); }); }(i));
    }
    var shake = el('g', null, sc.actors);
    PM.anim(function (t) {
      if (found) { return; }
      PM.set(cover[hideAt], { transform: 'translate(' + (Math.sin(t * 20) * (Math.sin(t * 1.3) > 0.6 ? 5 : 0)) + ',0)' });
    });
    var ring = el('g', null, r);
    function draw() { PM.clear(ring); if (!found) { el('rect', { x: spots[focus].x - 150, y: 420, width: 300, height: 360, rx: 34, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10 }, ring); } }
    function look() {
      if (found || tried[focus]) { return; }
      tried[focus] = true;
      PM.stopVoice();
      var x = spots[focus].x;
      cover[focus].setAttribute('opacity', 0.25);
      if (focus === hideAt) {
        found = true;
        PM.clear(ring);
        PM.sfx('win');
        var sg = el('g', null, sc.actors), t0 = null;
        PM.drawSuspect(sg, who, 0, 0, 1, { scarf: c.scarf[who] });
        PM.anim(function (t) {
          if (t0 === null) { t0 = t; }
          var kk = Math.min(1, (t - t0) / 0.5);
          PM.set(sg, { transform: 'translate(' + x + ',' + (760 - Math.sin(kk * Math.PI) * 120) + ')' });
        });
        PM.bigText(sc.actors, x, 300, '!', 140, '#ffd23f');
        G.secretShown = true;
        PM.talk(r, [
          { who: 'narrator', id: 'sec_found', text: 'Found you!' },
          { who: who, id: 'secret_' + who + '_' + c.secret1, text: PM.SECRET_TEXT[who][c.secret1] },
          { who: 'captain', id: 'sec_cap', text: "Ha ha! So that's why you were near my cabin! Phew... what a relief!" }
        ], function () { PM.addCoins(5); PM.notebook('view', done); });
      } else {
        var an = others[o++], ag = el('g', null, sc.actors);
        if (an === 'monkey') { PM.drawMonkey(ag, x, 640, 1.3); } else {
          el('ellipse', { cx: x, cy: 700, rx: 50, ry: 32, fill: '#ff5d5d', stroke: ink, 'stroke-width': 5 }, ag);
          el('path', { d: 'M' + (x - 45) + ',690 l-30,-30 M' + (x + 45) + ',690 l30,-30', stroke: ink, 'stroke-width': 7, 'stroke-linecap': 'round' }, ag);
          el('circle', { cx: x - 14, cy: 664, r: 9, fill: '#fff', stroke: ink, 'stroke-width': 3 }, ag);
          el('circle', { cx: x + 14, cy: 664, r: 9, fill: '#fff', stroke: ink, 'stroke-width': 3 }, ag);
        }
        PM.sfx('splash');
        PM.say(an === 'monkey' ? 'sec_monkey' : 'sec_crab', an === 'monkey' ? 'Just a cheeky monkey! Try again!' : 'Just a grumpy crab! Try again!');
        focus = (focus + 1) % 3;
        while (tried[focus]) { focus = (focus + 1) % 3; }
        draw();
      }
    }
    draw();
    PM.onKey(function (k) {
      if (found) { return; }
      if (k === 'left') { focus = (focus + 2) % 3; PM.sfx('move'); draw(); }
      else if (k === 'right') { focus = (focus + 1) % 3; PM.sfx('move'); draw(); }
      else if (k === 'ok') { look(); }
    });
    PM.bigText(r, 800, 110, 'Who is hiding?', 80);
    PM.say('sec_intro', 'Somebody is hiding in the jungle! Who could it be? Pick a hiding place!');
  };

  /* ---------- Crackers Says...: pagar monedas al loro ---------- */
  PM.CRACKER_PRICE = [0, 15, 30];
  PM.thinking.crackers = function (G, m, done) {
    PM.music('mystery');
    var c = G.c, sc = PM.stage('cave', { quiet: true }), r = sc.ui, focus = 2, i;
    while (focus > 0 && PM.CRACKER_PRICE[focus] > G.coins) { focus--; }
    el('path', { d: 'M560,560 Q700,420 900,470 Q1050,500 1060,620 L560,620 Z', fill: '#5a4890', stroke: '#1d1238', 'stroke-width': 6 }, sc.actors);
    var parrot = PM.drawParrot(sc.actors, 800, 480, 1.6);
    PM.anim(function (t) { PM.set(parrot.body, { transform: 'rotate(' + (Math.sin(t * 2.4) * 6) + ',0,-10)' }); });
    PM.coinBox(r);
    PM.bigText(r, 800, 110, 'Crackers Says...', 80);
    var btn = [], labels = ['Nothing', '', ''];
    for (i = 0; i < 3; i++) {
      var g = el('g', null, r), x = 380 + i * 420, can = PM.CRACKER_PRICE[i] <= G.coins;
      el('rect', { x: x - 170, y: 640, width: 340, height: 120, rx: 36, fill: can ? (i === 0 ? '#adb5bd' : '#e9c46a') : '#6c757d', stroke: ink, 'stroke-width': 6, opacity: can ? 1 : 0.5 }, g);
      if (i === 0) { PM.text(g, x, 718, 'Nothing', 48, ink); } else {
        PM.drawCoin(g, x - 90, 700, 30);
        PM.text(g, x + 30, 718, String(PM.CRACKER_PRICE[i]), 56, ink);
        var k2;
        for (k2 = 0; k2 < i; k2++) { el('rect', { x: x + 80 + k2 * 16, y: 668 + k2 * 8, width: 40, height: 30, rx: 4, fill: '#f4d58d', stroke: ink, 'stroke-width': 3 }, g); }
      }
      btn.push({ g: g, x: x, can: can });
      (function (n) { PM.clickable(g, function () { focus = n; pay(); }); }(i));
    }
    var ring = el('g', null, r);
    function draw() { PM.clear(ring); el('rect', { x: btn[focus].x - 184, y: 626, width: 368, height: 148, rx: 44, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10 }, ring); }
    var paid = false;
    function pay() {
      if (paid || !btn[focus].can) { PM.sfx('caught'); return; }
      paid = true;
      PM.stopVoice();
      PM.addCoins(-PM.CRACKER_PRICE[focus]);
      PM.clear(ring);
      var level = focus;
      G.heard = level === 2 ? 'clear' : (level === 1 ? 'half' : 'none');
      var lines = [];
      if (level === 0) { lines.push({ who: 'narrator', id: 'cr_none', text: 'Crackers just squawks. No crackers, no secrets!' }); }
      else {
        var said;
        if (level === 2) { said = 'Squawk! ' + PM.TIC[c.traitor] + ' The map is mine! ' + PM.TIC[c.traitor] + ' Squawk!'; lines.push({ who: 'crackers', id: 'cr_clear_' + c.traitor, text: said }); }
        else {
          var pair = [c.traitor, c.decoy].sort(function (a, b) { return ids().indexOf(a) - ids().indexOf(b); });
          said = 'Squawk! ' + PM.TIC[pair[0]] + '... map... ' + PM.TIC[pair[1]] + '... Squawk!';
          lines.push({ who: 'crackers', id: 'cr_half_' + pair[0] + '_' + pair[1], text: said });
        }
        G.heardText = said;
        lines.push({ who: 'narrator', id: 'cr_who', text: 'Who always says that? Think hard!' });
      }
      PM.sfx('coin');
      PM.talk(r, lines, function () { PM.notebook('view', done); });
    }
    draw();
    PM.onKey(function (k) {
      if (paid) { return; }
      if (k === 'left') { focus = (focus + 2) % 3; PM.sfx('move'); draw(); }
      else if (k === 'right') { focus = (focus + 1) % 3; PM.sfx('move'); draw(); }
      else if (k === 'ok') { pay(); }
    });
    PM.say('cr_intro', 'Crackers heard the traitor talking in the cave! But he only talks for crackers... and crackers cost gold coins!', function () { if (!paid) { PM.say('cr_ask', 'How many coins will you give him? More coins... clearer words!'); } });
  };

  /* ---------- Bottle Code: descifrar quien firma el mensaje ---------- */
  var WORD = { gus: 'COOK', pete: 'LOOKOUT', nora: 'NAVIGATOR', mop: 'CABIN BOY', pip: 'STOWAWAY', johnny: 'CARPENTER' };
  var LETTERS = 'ABCEGIKLNOPRSTUVWY';
  PM.drawGlyph = function (parent, ch, x, y, s) {
    var n = LETTERS.indexOf(ch), g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
    if (n < 0) { return g; }
    var shape = n % 4, mark = Math.floor(n / 4), col = ['#e63946', '#1e6fd9', '#2a9d8f', '#ff9f1c', '#8e44ad'][mark];
    if (shape === 0) { el('circle', { r: 22, fill: 'none', stroke: col, 'stroke-width': 6 }, g); }
    else if (shape === 1) { el('rect', { x: -20, y: -20, width: 40, height: 40, fill: 'none', stroke: col, 'stroke-width': 6 }, g); }
    else if (shape === 2) { el('path', { d: 'M0,-24 L22,18 L-22,18 Z', fill: 'none', stroke: col, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g); }
    else { el('path', { d: 'M0,-24 L22,0 L0,24 L-22,0 Z', fill: 'none', stroke: col, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g); }
    if (mark === 1) { el('circle', { r: 6, fill: col }, g); }
    else if (mark === 2) { el('line', { x1: -10, y1: 0, x2: 10, y2: 0, stroke: col, 'stroke-width': 6 }, g); }
    else if (mark === 3) { el('path', { d: 'M-8,-8 L8,8 M8,-8 L-8,8', stroke: col, 'stroke-width': 5 }, g); }
    else if (mark === 4) { el('line', { x1: 0, y1: -10, x2: 0, y2: 10, stroke: col, 'stroke-width': 6 }, g); }
    return g;
  };
  PM.thinking.bottle = function (G, m, done) {
    PM.music('mystery');
    var c = G.c, sc = PM.stage('cave', { quiet: true }), r = sc.ui, d = PM.difficulty(m), i;
    var bottle = el('g', null, sc.actors);
    el('rect', { x: -22, y: -60, width: 44, height: 100, rx: 18, fill: 'rgba(120,220,160,0.8)', stroke: ink, 'stroke-width': 5 }, bottle);
    el('rect', { x: -11, y: -86, width: 22, height: 30, fill: '#c98b4b', stroke: ink, 'stroke-width': 4 }, bottle);
    PM.anim(function (t) { PM.set(bottle, { transform: 'translate(' + (800 + Math.sin(t * 0.8) * 200) + ',' + (740 + Math.sin(t * 2) * 8) + ') rotate(' + (Math.sin(t * 1.5) * 20 + 60) + ')' }); });
    PM.talk(r, [{ who: 'narrator', id: 'bot_intro', text: 'A bottle! A secret message for Captain Rotten Egg... written in pirate code!' }], puzzle);
    function puzzle() {
      var sc2 = PM.stage(null), r2 = sc2.root;
      el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#3d2a1e' }, r2);
      el('rect', { x: 40, y: 30, width: 980, height: 520, rx: 20, fill: '#f4e1b0', stroke: '#8b5a2b', 'stroke-width': 10 }, r2);
      PM.text(r2, 530, 110, 'Dear Captain Rotten Egg,', 44, ink);
      PM.text(r2, 530, 170, 'I have half of the map. Meet me', 40, ink);
      PM.text(r2, 530, 220, 'at the treasure. Nobody suspects me!', 40, ink);
      PM.text(r2, 530, 300, 'Signed, the...', 44, '#6b3e1f');
      var w = WORD[c.traitor], n = w.length, j, gx0 = 530 - (n - 1) * 32;
      for (j = 0; j < n; j++) { PM.drawGlyph(r2, w.charAt(j), gx0 + j * 64, 400, 1.15); }
      /* la clave */
      el('rect', { x: 1050, y: 30, width: 510, height: 520, rx: 20, fill: '#fffbe8', stroke: ink, 'stroke-width': 6 }, r2);
      PM.text(r2, 1305, 85, 'Code key', 40, '#9c4a1a');
      var hl = {};
      if (d <= 1) { for (j = 0; j < n; j++) { hl[w.charAt(j)] = true; } }
      for (j = 0; j < LETTERS.length; j++) {
        var kx = 1110 + (j % 4) * 120, ky = 150 + Math.floor(j / 4) * 80;
        if (hl[LETTERS.charAt(j)]) { el('rect', { x: kx - 40, y: ky - 34, width: 112, height: 68, rx: 12, fill: '#ffe066' }, r2); }
        PM.drawGlyph(r2, LETTERS.charAt(j), kx, ky, 0.8);
        PM.text(r2, kx + 45, ky + 14, LETTERS.charAt(j), 40, ink);
      }
      /* opciones */
      PM.coinBox(r2);
      var opts = [], focus = 0, ring = el('g', null, r2), tries = 0;
      for (j = 0; j < 6; j++) {
        var s = PM.SUSPECTS[j], ox = 150 + (j % 3) * 450, oy = 610 + Math.floor(j / 3) * 130, g = el('g', null, r2);
        el('rect', { x: ox - 120, y: oy, width: 400, height: 105, rx: 30, fill: '#fffbe8', stroke: ink, 'stroke-width': 5 }, g);
        PM.drawSuspectBadge(g, s.id, ox - 60, oy + 52, 44, { scarf: c.scarf[s.id] });
        PM.text(g, ox + 110, oy + 68, WORD[s.id], 38, ink);
        opts.push({ x: ox, y: oy, id: s.id, g: g });
        (function (q) { PM.clickable(g, function () { focus = q; choose(); }); }(j));
      }
      function draw() { PM.clear(ring); el('rect', { x: opts[focus].x - 132, y: opts[focus].y - 12, width: 424, height: 129, rx: 38, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10 }, ring); }
      var solved = false;
      function choose() {
        if (solved) { return; }
        PM.stopVoice();
        if (opts[focus].id === c.traitor) {
          solved = true;
          PM.clear(ring);
          el('rect', { x: opts[focus].x - 132, y: opts[focus].y - 12, width: 424, height: 129, rx: 38, fill: 'none', stroke: '#06d6a0', 'stroke-width': 12 }, ring);
          var coins = Math.max(2, 10 - tries * 3);
          PM.addCoins(coins);
          PM.popText(r2, 530, 470, '+' + coins, 80);
          PM.sfx('win');
          G.known.bottle = true;
          PM.talk(r2, [{ who: 'narrator', id: 'bot_good', text: 'You cracked the code!' }, { who: 'narrator', id: 'bot_who_' + c.traitor, text: 'It was signed... ' + PM.suspect(c.traitor).job + '!' }],
            function () { PM.notebook('view', done); });
        } else {
          tries++;
          PM.sfx('caught');
          opts[focus].g.setAttribute('opacity', 0.4);
          PM.say('bot_bad', "Hmm, that's not it. Look at the symbols again!");
        }
      }
      draw();
      PM.onKey(function (k) {
        if (solved) { return; }
        if (k === 'left') { focus = (focus + 5) % 6; } else if (k === 'right') { focus = (focus + 1) % 6; }
        else if (k === 'up' || k === 'down') { focus = (focus + 3) % 6; }
        else if (k === 'ok') { choose(); return; }
        PM.sfx('move');
        draw();
      });
      PM.say('bot_ask', 'Use the code key to read the secret word. Who signed the message?');
    }
  };

  /* ---------- Acusacion final ---------- */
  PM.thinking.accuse = function (G, done) {
    PM.music('mystery');
    var c = G.c, sc = PM.stage('treasure'), r = sc.ui, i, xs = [], focus = 0;
    var chest = PM.drawChest(sc.actors, 800, 420, 0.8);
    chest.open(0);
    var people = [];
    for (i = 0; i < 6; i++) {
      var s = PM.SUSPECTS[i], x = 180 + i * 248, g = el('g', null, sc.actors);
      PM.drawSuspect(g, s.id, 0, 0, 0.72, { scarf: c.scarf[s.id] });
      if (G.crossed[s.id]) { g.setAttribute('opacity', 0.45); }
      people.push({ g: g, x: x });
      xs.push(x);
      (function (n) { PM.clickable(g, function () { focus = n; pick(); }); }(i));
    }
    PM.anim(function (t) {
      var q;
      for (q = 0; q < people.length; q++) { PM.set(people[q].g, { transform: 'translate(' + people[q].x + ',' + (850 - (q === focus && !chosen ? Math.abs(Math.sin(t * 5)) * 20 : 0)) + ')' }); }
    });
    var ring = el('g', null, r), chosen = false, ready = false;
    function draw() { PM.clear(ring); if (!chosen) { el('path', { d: 'M' + xs[focus] + ',520 l-30,-50 h60 z', fill: '#ffd23f', stroke: ink, 'stroke-width': 5 }, ring); } }
    function pick() {
      if (chosen || !ready) { return; }
      chosen = true;
      PM.stopVoice();
      draw();
      var id = PM.SUSPECTS[focus].id;
      PM.music(null);
      PM.talk(r, [{ who: 'narrator', id: 'acc_drum', text: 'The traitor is...', pause: 1200, before: function () { var q; for (q = 0; q < 8; q++) { setTimeout(function () { PM.sfx('tick'); }, q * 120); } } }],
        function () { done(id === c.traitor, id); });
    }
    PM.onKey(function (k) {
      if (chosen || !ready) { return; }
      if (k === 'left') { focus = (focus + 5) % 6; PM.sfx('move'); draw(); }
      else if (k === 'right') { focus = (focus + 1) % 6; PM.sfx('move'); draw(); }
      else if (k === 'ok') { pick(); }
    });
    PM.talk(r, [
      { who: 'captain', id: 'acc_intro', text: 'Detectives! The treasure is right here. Before we open it... who is the traitor?' },
      { who: 'narrator', id: 'acc_ask', text: 'Talk together, then point at the traitor!' }
    ], function () {
      ready = true;
      PM.bigText(r, 800, 110, 'Who is the traitor?', 80);
      draw();
      PM.onKey(function (k) {
        if (chosen) { return; }
        if (k === 'left') { focus = (focus + 5) % 6; PM.sfx('move'); draw(); }
        else if (k === 'right') { focus = (focus + 1) % 6; PM.sfx('move'); draw(); }
        else if (k === 'ok') { pick(); }
      });
    });
  };
}());
