/* Pirates Mystery - prototipo de minijuegos: elegir quien juega, elegir minijuego, jugar, ver resultado. ES5. */
var PM = PM || {};
PM.VERSION = 4;

(function () {
  var who = 0, game = 0, GAMES = ['cannon', 'snore'];

  function backdrop(root, noShip) {
    var el = PM.el, defs = el('defs', null, root);
    var sky = el('linearGradient', { id: 'pSky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0', 'stop-color': '#35b8f2' }, sky);
    el('stop', { offset: '1', 'stop-color': '#bff1ff' }, sky);
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'url(#pSky)' }, root);
    el('rect', { x: 0, y: 560, width: 1600, height: 340, fill: '#14c2c0' }, root);
    el('path', { d: 'M0,560 Q100,540 200,560 T400,560 T600,560 T800,560 T1000,560 T1200,560 T1400,560 T1600,560 L1600,600 L0,600 Z', fill: '#4be3d6' }, root);
    if (noShip) { return; }
    /* The Stinky Cheese al fondo */
    var s = el('g', { transform: 'translate(1330,560) scale(0.8)' }, root);
    el('rect', { x: -6, y: -300, width: 12, height: 300, fill: '#6b3e1f' }, s);
    el('path', { d: 'M0,-290 Q110,-250 100,-150 Q60,-110 0,-120 Z', fill: '#fffbe8', stroke: '#3a1d00', 'stroke-width': 5 }, s);
    el('path', { d: 'M15,-230 L75,-200 L15,-170 Z', fill: '#ffd23f', stroke: '#3a1d00', 'stroke-width': 4 }, s);
    el('path', { d: 'M-190,-60 L190,-20 L160,40 L-170,40 Z', fill: '#ffcf33', stroke: '#3a1d00', 'stroke-width': 6, 'stroke-linejoin': 'round' }, s);
    el('ellipse', { cx: -100, cy: -5, rx: 20, ry: 14, fill: '#e0a800' }, s);
    el('ellipse', { cx: 10, cy: 12, rx: 16, ry: 12, fill: '#e0a800' }, s);
    el('ellipse', { cx: 110, cy: 0, rx: 18, ry: 13, fill: '#e0a800' }, s);
    el('path', { d: 'M150,-60 q15,-25 0,-50 q-15,-25 0,-50', fill: 'none', stroke: '#8bc34a', 'stroke-width': 7, opacity: 0.6 }, s);
  }

  function focusRing(parent, x, y, w, h) {
    return PM.el('rect', { x: x, y: y, width: w, height: h, rx: 28, fill: 'rgba(255,255,255,0.25)', stroke: '#ffd23f', 'stroke-width': 9 }, parent);
  }

  /* --- 1. Quien juega --- */
  function pickPlayer() {
    var root = PM.newScene(), el = PM.el, i;
    backdrop(root, true);
    PM.bigText(root, 800, 120, 'PIRATES MYSTERY', 110);
    PM.text(root, 800, 190, 'Mini-game prototype  \u2022  Who is playing?', 46, '#1d3557');
    var ring = el('g', null, root), cards = [];
    for (i = 0; i < PM.FAMILY.length; i++) {
      var x = 45 + i * 220, m = PM.FAMILY[i];
      var c = el('g', null, root);
      PM.drawPirate(c, m, x + 100, 720, 0.78);
      PM.bigText(c, x + 100, 800, m.name, 40, '#fff');
      el('rect', { x: x, y: 230, width: 200, height: 600, fill: 'transparent' }, c);
      cards.push(x);
      (function (n) { PM.clickable(c, function () { who = n; choose(); }); }(i));
    }
    function draw() { PM.clear(ring); focusRing(ring, cards[who], 240, 200, 590); }
    function choose() { PM.sfx('select'); pickGame(); }
    draw();
    PM.onKey(function (k) {
      if (k === 'left') { who = (who + PM.FAMILY.length - 1) % PM.FAMILY.length; PM.sfx('move'); draw(); }
      else if (k === 'right') { who = (who + 1) % PM.FAMILY.length; PM.sfx('move'); draw(); }
      else if (k === 'ok') { choose(); }
    });
  }

  /* --- 2. Que minijuego --- */
  function pickGame() {
    var root = PM.newScene(), el = PM.el, m = PM.FAMILY[who];
    backdrop(root);
    PM.bigText(root, 800, 120, m.name + ', pick a mini-game!', 80);
    var ring = el('g', null, root), xs = [200, 860];
    var labels = [['Cannon Blast!', 'Aim \u25b2\u25bc and fire with OK'], ['Snore Sneak', 'Move only while the cave snores']];
    var i;
    for (i = 0; i < 2; i++) {
      var c = el('g', null, root);
      el('rect', { x: xs[i], y: 220, width: 540, height: 520, rx: 30, fill: i === 0 ? '#0a7f9c' : '#3b2c66', stroke: '#3a1d00', 'stroke-width': 8 }, c);
      if (i === 0) {
        var cg = el('g', { transform: 'translate(' + (xs[i] + 270) + ',480) rotate(-25)' }, c);
        el('rect', { x: -110, y: -45, width: 220, height: 90, rx: 35, fill: '#2f2f3a', stroke: '#111', 'stroke-width': 7 }, cg);
        el('circle', { cx: xs[i] + 420, cy: 330, r: 28, fill: '#1b1b22' }, c);
        el('path', { d: 'M' + (xs[i] + 330) + ',360 q40,-30 70,-20', fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-dasharray': '4 14', 'stroke-linecap': 'round' }, c);
      } else {
        el('ellipse', { cx: xs[i] + 170, cy: 420, rx: 70, ry: 6, fill: '#fffbe8', stroke: '#1d1238', 'stroke-width': 6 }, c);
        el('ellipse', { cx: xs[i] + 370, cy: 420, rx: 70, ry: 6, fill: '#fffbe8', stroke: '#1d1238', 'stroke-width': 6 }, c);
        PM.text(c, xs[i] + 420, 340, 'Z', 70, '#cfe8ff');
        PM.text(c, xs[i] + 470, 290, 'z', 50, '#cfe8ff');
      }
      PM.bigText(c, xs[i] + 270, 640, labels[i][0], 64);
      PM.text(c, xs[i] + 270, 705, labels[i][1], 34, '#fff');
      (function (n) { PM.clickable(c, function () { game = n; go(); }); }(i));
    }
    PM.text(root, 800, 820, '\u25c0 \u25b6 choose   \u2022   OK play   \u2022   BACK change player', 36, '#1d3557');
    var back = PM.el('g', null, root);
    el('rect', { x: 30, y: 30, width: 150, height: 70, rx: 20, fill: 'rgba(0,0,0,0.3)' }, back);
    PM.text(back, 105, 78, '\u25c0 Back', 34, '#fff');
    PM.clickable(back, pickPlayer);
    function draw() { PM.clear(ring); focusRing(ring, xs[game] - 14, 206, 568, 548); }
    function go() { PM.sfx('select'); play(); }
    draw();
    PM.onKey(function (k) {
      if (k === 'left' || k === 'right') { game = 1 - game; PM.sfx('move'); draw(); }
      else if (k === 'ok') { go(); }
      else if (k === 'back') { pickPlayer(); }
    });
  }

  /* --- 3. Turno y juego --- */
  function play() {
    var m = PM.FAMILY[who], root = PM.newScene();
    backdrop(root);
    PM.drawPirate(root, m, 800, 760, 1.15);
    PM.bigText(root, 800, 170, m.name + ", it's your turn!", 90);
    PM.onKey(function () {});
    var started = false;
    function start() {
      if (started) { return; }
      started = true;
      PM.games[GAMES[game]].start(m, result);
    }
    PM.say('turn_' + m.id, m.name + ", it's your turn!", function () { setTimeout(start, 300); });
    setTimeout(start, 4000);
  }

  /* --- 4. Resultado --- */
  function result(r) {
    if (!r) { pickGame(); return; }
    var root = PM.newScene(), el = PM.el, m = PM.FAMILY[who];
    backdrop(root);
    el('rect', { x: 250, y: 90, width: 1100, height: 720, rx: 40, fill: '#fffbe8', stroke: '#3a1d00', 'stroke-width': 10 }, root);
    PM.drawPirate(root, m, 420, 700, 0.95);
    PM.bigText(root, 900, 210, r.won === false ? 'Good try!' : 'Fantastic!', 90);
    var coinsT = PM.text(root, 960, 380, '0', 120, '#e0a800');
    PM.drawCoin(root, 800, 340, 55);
    var lines = [];
    if (r.hits !== undefined) { lines.push(r.hits + ' hits on the rival ship'); }
    if (r.gems !== undefined) { lines.push(r.gems + ' gems  \u2022  ' + (r.won ? 'treasure reached! +' + r.bonus + ' bonus' : 'the cave kept you out')); }
    var i;
    for (i = 0; i < lines.length; i++) { PM.text(root, 900, 470 + i * 56, lines[i], 44, '#3a1d00'); }
    /* en el juego completo, aqui llega lo que sirve para investigar */
    el('rect', { x: 600, y: 560, width: 620, height: 150, rx: 24, fill: '#e9f7ff', stroke: '#1b98e0', 'stroke-width': 5, 'stroke-dasharray': '14 10' }, root);
    PM.text(root, 910, 620, 'In the full game, your gold', 38, '#1d3557');
    PM.text(root, 910, 670, 'helps you crack the mystery!', 38, '#1d3557');
    PM.text(root, 800, 780, 'OK = play again', 40, '#3a1d00');
    var n = 0;
    function count() {
      if (n >= r.coins) { return; }
      n++;
      coinsT.textContent = String(n);
      PM.sfx('coin');
      setTimeout(count, Math.max(40, 700 / r.coins));
    }
    setTimeout(count, 400);
    if (r.coins >= 8) { setTimeout(function () { PM.say('end_good', 'Fantastic, me hearty! Look at all that gold!'); }, 300); }
    PM.clickable(el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'transparent' }, root), pickPlayer);
    PM.onKey(function (k) { if (k === 'ok' || k === 'back') { PM.stopVoice(); pickPlayer(); } });
  }

  window.onload = function () {
    PM.init();
    pickPlayer();
  };
}());
