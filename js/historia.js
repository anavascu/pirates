/* Pirates Mystery - la historia: introduccion y acto 1. ES5. */
var PM = PM || {};
PM.story = {};

(function () {
  var el = function (a, b, c) { return PM.el(a, b, c); };
  var ink = '#2a1200';

  /* coloca a los jugadores en fila */
  function drawPlayers(parent, G, x0, x1, y, s) {
    var n = G.players.length, i, out = [];
    for (i = 0; i < n; i++) {
      var x = n === 1 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (n - 1);
      var g = el('g', null, parent);
      PM.drawPirate(g, PM.member(G.players[i]), 0, 0, s);
      out.push({ g: g, x: x, y: y });
    }
    PM.anim(function (t) {
      var q;
      for (q = 0; q < out.length; q++) { PM.set(out[q].g, { transform: 'translate(' + out[q].x + ',' + (out[q].y - Math.abs(Math.sin(t * 2 + q)) * 6) + ')' }); }
    });
    return out;
  }

  /* ---------- Introduccion ---------- */
  PM.story.intro = function (G) {
    PM.music('shanty');
    var sc = PM.stage('beach');
    drawPlayers(sc.actors, G, 300, 1100, 660, G.players.length > 4 ? 0.62 : 0.75);
    /* la botella llega flotando */
    var bottle = el('g', null, sc.actors), bt = 0;
    el('rect', { x: -18, y: -50, width: 36, height: 80, rx: 14, fill: 'rgba(120,220,160,0.75)', stroke: ink, 'stroke-width': 5 }, bottle);
    el('rect', { x: -9, y: -72, width: 18, height: 26, fill: '#c98b4b', stroke: ink, 'stroke-width': 4 }, bottle);
    el('rect', { x: -10, y: -30, width: 20, height: 44, fill: '#f4e1b0', stroke: '#8b5a2b', 'stroke-width': 3 }, bottle);
    PM.anim(function (t, dt) {
      bt += dt;
      var k = Math.min(1, bt / 4), x = 1300 - 500 * k, y = 470 + 120 * k * k + Math.sin(t * 3) * 8 * (1 - k);
      PM.set(bottle, { transform: 'translate(' + x + ',' + y + ') rotate(' + (70 - 50 * k + Math.sin(t * 2) * 10) + ')' });
    });
    var letter = el('g', { style: 'display:none' }, sc.ui);
    el('rect', { x: 420, y: 110, width: 760, height: 520, rx: 20, fill: '#f4e1b0', stroke: '#8b5a2b', 'stroke-width': 10 }, letter);
    PM.text(letter, 800, 220, 'WANTED!', 90, '#c1121f');
    PM.text(letter, 800, 310, 'A brave new crew!', 58, ink);
    PM.text(letter, 800, 400, 'Come to Port Pickle!', 58, ink);
    PM.text(letter, 800, 510, '~ Captain Cheesy Toes', 46, '#6b3e1f');
    PM.drawCaptainHead(letter, 1080, 520, 0.45);
    PM.talk(sc.ui, [
      { who: 'narrator', id: 'intro_bottle', text: 'One sunny morning... the family found a bottle on the beach. And inside... a secret message!' },
      { who: 'narrator', id: 'intro_letter', text: 'Wanted! A brave new crew! Come to Port Pickle! Signed... Captain Cheesy Toes!', before: function () { letter.setAttribute('style', ''); PM.sfx('select'); } }
    ], port);

    function port() {
      var sc2 = PM.stage('port');
      drawPlayers(sc2.actors, G, 120, 520, 700, G.players.length > 4 ? 0.5 : 0.6);
      var cap = PM.drawCaptain(sc2.actors, 750, 705, 0.62);
      PM.anim(function (t) { PM.set(cap.stink, { transform: 'translate(' + (Math.sin(t * 3) * 6) + ',' + (Math.sin(t * 2) * 4) + ')' }); });
      PM.talk(sc2.ui, [
        { who: 'captain', id: 'intro_cap1', text: "Ahoy there! You want to join my crew? Phew... sorry about the smell. It's my toes! Ha ha!" },
        { who: 'captain', id: 'intro_cap2', text: 'But first... the Rope Swing test! Swing onto my ship... and press OK to let go!' }
      ], function () { swings(0); });
    }
    function swings(n) {
      if (n >= G.players.length) { crew(); return; }
      var m = PM.member(G.players[n]);
      PM.yourTurn(m, 'Rope Swing', function () {
        PM.games.rope.start(m, function (res) {
          PM.addCoins(res ? res.coins : 0);
          swings(n + 1);
        });
      });
    }
    function crew() {
      PM.music('shanty');
      var sc3 = PM.stage('deck', false);
      var cap = PM.drawCaptain(sc3.actors, 1280, 700, 0.6);
      PM.anim(function (t) { PM.set(cap.stink, { transform: 'translate(' + (Math.sin(t * 3) * 6) + ',0)' }); });
      var slots = [170, 330, 490, 650, 810, 970], shown = [];
      function enter(i) {
        var g = el('g', null, sc3.actors), t0 = null, id = PM.SUSPECTS[i].id;
        PM.drawSuspect(g, id, 0, 0, 0.72, { scarf: G.c.scarf[id] });
        PM.anim(function (t) {
          if (t0 === null) { t0 = t; }
          var k = Math.min(1, (t - t0) / 0.5), x = 1700 + (slots[i] - 1700) * (1 - (1 - k) * (1 - k));
          PM.set(g, { transform: 'translate(' + x + ',' + (690 - (k < 1 ? Math.abs(Math.sin(k * 9)) * 40 : Math.abs(Math.sin(t * 2 + i)) * 4)) + ')' });
        });
        PM.sfx('jump');
        shown.push(g);
      }
      var lines = [{ who: 'captain', id: 'intro_cap3', text: 'Welcome aboard The Stinky Cheese, me hearties! Now... meet my crew!' }];
      var texts = {
        gus: "I'm Greasy Gus, the cook! Mmm! Who wants fish soup? Extra fishy!",
        pete: 'Peeky Pete, the lookout! Me? Me! I see everything! Well... almost everything!',
        nora: 'Nora Knots, navigator. Well, well, well! I never get lost.',
        mop: "I'm Mop, the cabin boy! Oops! Sorry! Slippery floor!",
        pip: "I'm Pip! They found me in an apple barrel. Crunch, crunch!",
        johnny: 'Johnny Barnacle, the carpenter! Bang, bang! I fix everything!'
      };
      var i;
      for (i = 0; i < 6; i++) {
        (function (n) { lines.push({ who: PM.SUSPECTS[n].id, id: 'intro_' + PM.SUSPECTS[n].id, text: texts[PM.SUSPECTS[n].id], pause: 200, before: function () { enter(n); } }); }(i));
      }
      var map = null;
      lines.push({ who: 'crackers', id: 'intro_crackers', text: 'Squawk! Cheesy toes! Cheesy toes!' });
      lines.push({ who: 'captain', id: 'intro_cap4', text: 'And this... is my treasure map! Tomorrow we sail for the treasure! Now... everybody to bed!', before: function () { map = PM.drawMap(sc3.actors, 1280, 250, 0.75, false); PM.sfx('win'); } });
      PM.talk(sc3.ui, lines, night);
    }
    function night() {
      PM.music('night');
      var sc4 = PM.stage('deck', true), zz = el('g', null, sc4.actors);
      /* una sombra misteriosa (no se sabe quien es) cruza de puntillas */
      var sh = el('g', null, sc4.actors);
      el('ellipse', { cx: 0, cy: -90, rx: 48, ry: 90, fill: '#120a24', opacity: 0.92 }, sh);
      el('circle', { cx: 0, cy: -190, r: 42, fill: '#120a24', opacity: 0.92 }, sh);
      el('ellipse', { cx: -14, cy: -196, rx: 8, ry: 5, fill: '#fff' }, sh);
      el('ellipse', { cx: 14, cy: -196, rx: 8, ry: 5, fill: '#fff' }, sh);
      var door = el('g', null, sc4.actors);
      el('rect', { x: 1390, y: 520, width: 130, height: 220, rx: 60, fill: '#5a3418', stroke: ink, 'stroke-width': 6 }, door);
      el('circle', { cx: 1495, cy: 640, r: 9, fill: '#ffd23f' }, door);
      var t0 = null, ripped = false;
      PM.anim(function (t) {
        if (t0 === null) { t0 = t; }
        var k = Math.min(1, (t - t0) / 7), x = -100 + 1560 * k;
        PM.set(sh, { transform: 'translate(' + x + ',' + (800 - Math.abs(Math.sin(t * 5)) * 18) + ')', opacity: k > 0.95 ? (1 - k) * 20 : 1 });
        if (k >= 1 && !ripped) { ripped = true; PM.sfx('caught'); PM.bigText(sc4.ui, 1300, 430, 'RIIIP!', 110, '#fff'); }
        if (Math.random() < 0.02) { PM.popText(zz, PM.rand(200, 1000), 600, 'z', 50, '#cfe8ff'); }
      });
      PM.talk(sc4.ui, [
        { who: 'narrator', id: 'intro_night', text: "That night... while everybody was sleeping... someone tiptoed into the captain's cabin...", pause: 3200 }
      ], morning);
    }
    function morning() {
      PM.music('mystery');
      var sc5 = PM.stage('cabin');
      PM.drawMap(sc5.actors, 800, 440, 0.8, true);
      var cap = PM.drawCaptain(sc5.actors, 330, 700, 0.7);
      PM.anim(function (t) { PM.set(cap.g, { transform: 'translate(' + (330 + Math.sin(t * 30) * 4) + ',700) scale(0.7)' }); });
      var rival = el('g', { style: 'display:none' }, sc5.ui);
      el('circle', { cx: 1270, cy: 420, r: 150, fill: '#fffbe8', stroke: ink, 'stroke-width': 8 }, rival);
      var rs = PM.drawRivalShip(rival, '#5b2a86');
      PM.set(rs.g, { transform: 'translate(1270,520) scale(0.8)' });
      PM.text(rival, 1270, 610, 'Captain Rotten Egg', 40, '#5b2a86');
      PM.talk(sc5.ui, [
        { who: 'captain', id: 'intro_cap5', text: 'Noooo! My treasure map! Someone tore it... and took a piece!' },
        { who: 'captain', id: 'intro_cap6', text: "There's a traitor on my ship! Working for my rival... Captain Rotten Egg!", before: function () { rival.setAttribute('style', ''); } },
        { who: 'captain', id: 'intro_cap7', text: 'Detectives! Find the traitor... before we reach the treasure!' }
      ], function () {
        PM.notebook('view', function () { PM.story.act1(G); });
        PM.say('intro_notebook', 'Here is your detective notebook. Cross out anyone you think is innocent. But think carefully!');
      });
    }
  };

  /* ---------- Acto 1: a bordo de The Stinky Cheese ---------- */
  PM.story.act1 = function (G) {
    PM.save(G, 1);
    if (!G.twist1) { G.twist1 = Math.random() < 0.5 ? 'rival' : 'storm'; }
    var g1 = G.games1 || (G.games1 = G.twist1 === 'storm' ? ['kitchen'] : PM.pickGames(['kitchen', 'slippery'], 1));
    var g1b = G.twist1 === 'storm' ? 'slippery' : 'cannon';
    var steps = [
      function (next) { turn('Footprint Match', function (m, done) { PM.thinking.footprint(G, m, done); }, next); },
      function (next) { turn(PM.GAME_TITLE[g1[0]], function (m, done) { game(g1[0], m, done); }, next); },
      function (next) { turn('Interrogate!', function (m, done) { PM.thinking.interrogate(G, m, done); }, next); },
      function (next) { twist(next); },
      function (next) { turn(PM.GAME_TITLE[g1b], function (m, done) { game(g1b, m, done); }, next); },
      function (next) { turn('The Big Vote', function (m, done) { vote(done); }, next); },
      function () { end(); }
    ];
    var i = 0;
    function run() { var f = steps[i]; i++; f(run); }
    run();

    function turn(label, play, next) {
      var m = PM.nextPlayer();
      PM.music('shanty');
      PM.yourTurn(m, label, function () { play(m, next); });
    }
    function game(name, m, done) {
      PM.music('action');
      PM.games[name].start(m, function (res) {
        var n = res ? res.coins : 0;
        PM.addCoins(n);
        PM.music('shanty');
        done();
      });
    }
    function twist(next) {
      PM.music('action');
      if (G.twist1 === 'storm') { storm(next); return; }
      var sc = PM.stage('deck', false), rs = PM.drawRivalShip(sc.actors, '#5b2a86'), t0 = null;
      PM.anim(function (t) {
        if (t0 === null) { t0 = t; }
        var k = Math.min(1, (t - t0) / 3);
        PM.set(rs.g, { transform: 'translate(' + (1700 - 900 * k) + ',' + (500 + Math.sin(t * 2) * 6) + ') scale(0.45)' });
      });
      PM.talk(sc.ui, [
        { who: 'pete', id: 'twist_pete', text: "Ship ahoy! Ship ahoy! It's Captain Rotten Egg!" },
        { who: 'captain', id: 'twist_cap', text: 'To the cannons, me hearties! Fire!' }
      ], next);
    }
    function storm(next) {
      var sc = PM.stage('deck', false);
      var dark = el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#1b263b', opacity: 0.55 }, sc.actors);
      var rain = el('g', null, sc.actors), drops = [], q;
      for (q = 0; q < 40; q++) { drops.push(el('line', { stroke: '#cfe8ff', 'stroke-width': 4, opacity: 0.7 }, rain)); }
      var flash = el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#fff', opacity: 0 }, sc.actors);
      var cap = PM.drawCaptain(sc.actors, 700, 700, 0.6), lt = 0;
      PM.anim(function (t, dt) {
        var i;
        for (i = 0; i < drops.length; i++) { var x = (i * 97 + t * 300) % 1700 - 50, y = (i * 211 + t * 1400) % 950 - 50; PM.set(drops[i], { x1: x, y1: y, x2: x - 20, y2: y + 50 }); }
        PM.set(sc.root, { transform: 'rotate(' + (Math.sin(t * 1.6) * 3) + ',800,450)' });
        PM.set(cap.g, { transform: 'translate(' + (700 + Math.sin(t * 1.6) * 40) + ',700) scale(0.6)' });
        lt -= dt;
        if (lt <= 0) { lt = 1.5 + Math.random() * 2; flash.setAttribute('opacity', 0.8); PM.sfx('boom'); setTimeout(function () { flash.setAttribute('opacity', 0); }, 120); }
      });
      PM.talk(sc.ui, [
        { who: 'narrator', id: 'storm_n', text: 'Suddenly... a huge storm!' },
        { who: 'captain', id: 'storm_cap', text: 'Hold on to your hats, me hearties! The deck is flooding!' }
      ], function () { PM.set(sc.root, { transform: '' }); next(); });
    }
    function vote(done) {
      PM.music('mystery');
      PM.notebook('vote', function () {
        var sc = PM.stage('deck', false);
        PM.talk(sc.ui, [{ who: 'narrator', id: 'vote_done', text: 'Good thinking, detectives!' }], done);
      });
      PM.say('vote_intro', "Big Vote time! Talk together... and cross out anyone you think is innocent. Or keep them all, if you're not sure!");
    }
    function end() {
      PM.music('shanty');
      var sc = PM.stage('deck', false), isl = el('g', null, sc.actors), t0 = null;
      el('path', { d: 'M-160,0 Q-60,-70 40,-60 Q140,-55 170,0 Z', fill: '#ffe08a', stroke: '#c99a2e', 'stroke-width': 5 }, isl);
      PM.drawPalm(isl, -40, -50, 0.5);
      PM.drawPalm(isl, 60, -50, 0.6);
      PM.anim(function (t) {
        if (t0 === null) { t0 = t; }
        var k = Math.min(1, (t - t0) / 4);
        PM.set(isl, { transform: 'translate(600,475) scale(' + (0.4 + 0.8 * k) + ')' });
      });
      PM.coinBox(sc.ui);
      PM.talk(sc.ui, [{ who: 'narrator', id: 'act1_end', text: 'Land ho! Coconut Island is just ahead... The mystery continues!' }], function () { PM.story.act2(G); });
    }
  };
}());
