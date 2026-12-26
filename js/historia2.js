/* Pirates Mystery - actos 2 y 3, finales y guardado. ES5. */
var PM = PM || {};
PM.story = PM.story || {};

(function () {
  var el = function (a, b, c) { return PM.el(a, b, c); };
  var ink = '#2a1200';

  /* ---------- Guardado automatico (al empezar cada acto) ---------- */
  var KEY = 'piratesMysterySave';
  PM.save = function (G, act) {
    try { G.act = act; window.localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {}
  };
  PM.loadSave = function () {
    try { var s = window.localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  };
  PM.clearSave = function () { try { window.localStorage.removeItem(KEY); } catch (e) {} };

  /* elige n minijuegos al azar de una lista */
  PM.pickGames = function (list, n) { return PM.shuffle(list.slice()).slice(0, n); };

  /* ---------- Piezas comunes de los actos ---------- */
  function runSteps(steps) {
    var i = 0;
    function run() { var f = steps[i]; i++; if (f) { f(run); } }
    run();
  }
  function turn(label, play, next) {
    var m = PM.nextPlayer();
    PM.music('shanty');
    PM.yourTurn(m, label, function () { play(m, next); });
  }
  function game(name, m, done) {
    PM.music('action');
    PM.games[name].start(m, function (res) {
      PM.addCoins(res ? res.coins : 0);
      PM.music('shanty');
      done();
    });
  }
  var GAME_TITLE = { cannon: 'Cannon Blast!', kitchen: 'Kitchen Chaos', slippery: 'Slippery Deck', rowing: 'Rowing Race', dig: 'Dig Before the Tide', coconut: 'Coconut Chaos',
    snore: 'Snore Sneak', octopus: 'Octopus Attack', crystal: 'Crystal Echo', sword: 'Sword Duel' };
  PM.GAME_TITLE = GAME_TITLE;
  function gameTurn(name) { return function (next) { turn(GAME_TITLE[name], function (m, done) { game(name, m, done); }, next); }; }
  function voteTurn(next) {
    turn('The Big Vote', function (m, done) {
      PM.music('mystery');
      PM.notebook('vote', function () {
        var sc = PM.stage('island');
        PM.talk(sc.ui, [{ who: 'narrator', id: 'vote_done', text: 'Good thinking, detectives!' }], done);
      });
      PM.say('vote_intro', "Big Vote time! Talk together... and cross out anyone you think is innocent. Or keep them all, if you're not sure!");
    }, next);
  }
  PM.story.voteTurn = voteTurn;
  PM.story.gameTurn = gameTurn;

  /* ---------- Acto 2: Coconut Island ---------- */
  PM.story.act2 = function (G) {
    PM.save(G, 2);
    var gm = G.games2 || (G.games2 = PM.pickGames(['rowing', 'dig', 'coconut'], 2));
    runSteps([
      function (next) {
        PM.music('shanty');
        var sc = PM.stage('island');
        var cap = PM.drawCaptain(sc.actors, 700, 700, 0.6);
        PM.anim(function (t) { PM.set(cap.stink, { transform: 'translate(' + (Math.sin(t * 3) * 6) + ',0)' }); });
        PM.bigText(sc.ui, 800, 110, 'ACT 2: Coconut Island', 80);
        PM.talk(sc.ui, [{ who: 'captain', id: 'a2_intro', text: "Coconut Island, me hearties! The map says the treasure path starts here. Let's explore!" }], next);
      },
      gameTurn(gm[0]),
      function (next) { turn('Where Were You?', function (m, done) { PM.thinking.whereWereYou(G, m, done); }, next); },
      function (next) { PM.thinking.bigPalm(G, next); },
      function (next) { turn('Secret Revealed!', function (m, done) { PM.thinking.secret(G, m, done); }, next); },
      gameTurn(gm[1]),
      voteTurn,
      function () {
        PM.music('night');
        var sc = PM.stage('island');
        el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'rgba(10,20,60,0.55)' }, sc.actors);
        var p = PM.drawParrot(sc.actors, 0, 0, 0.9), t0 = null;
        PM.anim(function (t) {
          if (t0 === null) { t0 = t; }
          var k = ((t - t0) / 5) % 1;
          PM.set(p.g, { transform: 'translate(' + (200 + 1200 * k) + ',' + (300 - Math.sin(k * Math.PI) * 150) + ') scale(0.9)' });
          PM.set(p.body, { transform: 'scale(1,' + (1 + Math.sin(t * 20) * 0.1) + ')' });
        });
        PM.talk(sc.ui, [{ who: 'narrator', id: 'a2_end', text: 'That night, Crackers flew far away... and came back with a cave pebble in his beak. Next stop... the Snoring Cave!' }], function () { PM.story.act3(G); });
      }
    ]);
  };

  /* ---------- Acto 3: The Snoring Cave ---------- */
  PM.story.act3 = function (G) {
    PM.save(G, 3);
    var gm = G.games3 || (G.games3 = PM.pickGames(['snore', 'octopus', 'crystal', 'sword'], 2));
    runSteps([
      function (next) {
        PM.music('mystery');
        var sc = PM.stage('cave');
        var cap = PM.drawCaptain(sc.actors, 800, 720, 0.6);
        PM.bigText(sc.ui, 800, 110, 'ACT 3: The Snoring Cave', 80);
        PM.talk(sc.ui, [{ who: 'captain', id: 'a3_intro', text: "The rest of the map leads... into the Snoring Cave! Shhh! Don't wake it up!" }], next);
      },
      gameTurn(gm[0]),
      function (next) { turn('Crackers Says...', function (m, done) { PM.thinking.crackers(G, m, done); }, next); },
      gameTurn(gm[1]),
      function (next) { turn('Bottle Code', function (m, done) { PM.thinking.bottle(G, m, done); }, next); },
      function (next) { turn('The Big Vote', function (m, done) { PM.notebook('vote', done); PM.say('vote_intro', "Big Vote time! Talk together... and cross out anyone you think is innocent. Or keep them all, if you're not sure!"); }, next); },
      function () {
        PM.thinking.accuse(G, function (right, chosen) { PM.clearSave(); if (right) { win(G); } else { lose(G, chosen); } });
      }
    ]);
  };

  /* ---------- Finales ---------- */
  function confetti(parent) {
    var bits = [], i, cols = ['#e63946', '#ffd23f', '#2ec4b6', '#8e44ad', '#ff9f1c', '#1e6fd9'];
    for (i = 0; i < 40; i++) { bits.push({ n: el('rect', { width: 14, height: 22, fill: cols[i % 6] }, parent), x: Math.random() * 1600, y: -Math.random() * 900, v: 120 + Math.random() * 160, s: Math.random() * 6 }); }
    PM.anim(function (t, dt) {
      var q;
      for (q = 0; q < bits.length; q++) {
        var b = bits[q];
        b.y += b.v * dt;
        if (b.y > 920) { b.y = -30; }
        PM.set(b.n, { transform: 'translate(' + (b.x + Math.sin(t * 2 + q) * 30) + ',' + b.y + ') rotate(' + (t * 200 * (q % 2 ? 1 : -1) + q * 20) + ')' });
      }
    });
  }
  function secretsMontage(G, ids, done) {
    var sc = PM.stage('treasure'), lines = [], i;
    confetti(sc.actors);
    var holder = el('g', null, sc.actors);
    for (i = 0; i < ids.length; i++) {
      (function (id) {
        var k = id === G.c.h1 ? G.c.secret1 : G.c.secretOf[id];
        lines.push({ who: id, id: 'secret_' + id + '_' + k, text: PM.SECRET_TEXT[id][k], pause: 300, before: function () {
          PM.clear(holder);
          PM.drawSuspect(holder, id, 800, 640, 1.2, { scarf: G.c.scarf[id] });
          PM.bigText(holder, 800, 130, PM.SECRET_SHORT[id][k], 64);
          PM.sfx('select');
        } });
      }(ids[i]));
    }
    PM.talk(sc.ui, lines, done);
  }
  function theEnd(G, won) {
    var sc = PM.stage(won ? 'treasure' : 'island');
    if (won) { confetti(sc.actors); }
    el('rect', { x: 260, y: 180, width: 1080, height: 520, rx: 40, fill: 'rgba(255,251,232,0.95)', stroke: ink, 'stroke-width': 8 }, sc.ui);
    PM.bigText(sc.ui, 800, 300, won ? 'THE END!' : 'GAME OVER', 120);
    PM.text(sc.ui, 800, 400, won ? 'You caught the traitor!' : 'The traitor got away... this time!', 50, ink);
    PM.drawCoin(sc.ui, 700, 490, 36);
    PM.text(sc.ui, 820, 508, String(G.coins), 60, '#e0a800');
    PM.text(sc.ui, 800, 640, 'OK = play again (new traitor!)', 42, '#1d3557');
    PM.onKey(function (k) { if (k === 'ok') { PM.title(); } });
    PM.say('end_thanks', 'Thanks for playing Pirates Mystery!');
  }
  function win(G) {
    var c = G.c, sc = PM.stage('treasure');
    PM.music('shanty');
    var chest = PM.drawChest(sc.actors, 800, 470, 0.9), open = 0, opening = false;
    chest.open(0);
    var tg = el('g', null, sc.actors), t0 = null;
    PM.drawSuspect(tg, c.traitor, 0, 0, 1, { scarf: c.scarf[c.traitor], mood: 'scared' });
    var cap = PM.drawCaptain(sc.actors, 1300, 860, 0.6);
    PM.anim(function (t, dt) {
      if (t0 === null) { t0 = t; }
      PM.set(tg, { transform: 'translate(' + (300 + Math.sin(t * 25) * 4) + ',860)' });
      PM.set(cap.g, { transform: 'translate(1300,' + (860 - Math.abs(Math.sin(t * 4)) * 30) + ') scale(0.6)' });
      if (opening && open < 1) { open = Math.min(1, open + dt * 0.8); chest.open(open); }
    });
    confetti(sc.actors);
    PM.sfx('win');
    PM.talk(sc.ui, [
      { who: c.traitor, id: 'caught_' + c.traitor, text: { gus: 'Mmm! Fine! It was me! Captain Rotten Egg promised me a golden frying pan!', pete: 'Me? Me! Yes, me! Captain Rotten Egg promised me a golden telescope!', nora: 'Well, well, well! You caught me! Captain Rotten Egg promised me a golden compass!', mop: 'Oops! You caught me! Captain Rotten Egg promised me a golden mop!', pip: 'Crunch crunch... you caught me! Captain Rotten Egg promised me a golden apple!', johnny: 'Bang, bang! You caught me! Captain Rotten Egg promised me a golden hammer!' }[c.traitor] },
      { who: 'captain', id: 'end_win1', text: 'You did it! You caught the traitor! Hooray for the best detectives on the seven seas!' },
      { who: 'captain', id: 'end_win2', text: "Now... let's open the treasure chest! Ha ha!", before: function () { opening = true; PM.addCoins(50); PM.sfx('combo'); } },
      { who: 'narrator', id: 'end_party', text: 'And the crew partied all night long! But wait... everybody had a secret!' }
    ], function () {
      var others = [], i;
      for (i = 0; i < PM.SUSPECTS.length; i++) { if (PM.SUSPECTS[i].id !== c.traitor) { others.push(PM.SUSPECTS[i].id); } }
      secretsMontage(G, others, function () { theEnd(G, true); });
    });
  }
  function lose(G, chosen) {
    var c = G.c, sc = PM.stage('island');
    PM.music('mystery');
    var cg = el('g', null, sc.actors), tg = el('g', { style: 'display:none' }, sc.actors), ship = el('g', { style: 'display:none' }, sc.actors), sailing = false, sailT = null;
    PM.drawSuspect(cg, chosen, 500, 860, 1, { scarf: c.scarf[chosen], mood: 'scared' });
    PM.drawSuspect(tg, c.traitor, 0, 0, 1, { scarf: c.scarf[c.traitor] });
    var rs = PM.drawRivalShip(ship, '#5b2a86');
    PM.anim(function (t, dt) {
      if (sailing && sailT === null) { sailT = t; }
      var k = sailT === null ? 0 : Math.min(1, (t - sailT) / 5);
      PM.set(tg, { transform: 'translate(' + (1050 + 600 * k) + ',' + (860 - Math.abs(Math.sin(t * 6)) * 20 - k * 250) + ') scale(' + (1 - k * 0.6) + ')' });
      PM.set(rs.g, { transform: 'translate(' + (1300 + 400 * k) + ',' + (560 + Math.sin(t * 2) * 5) + ') scale(0.5)' });
    });
    var clues = [
      { who: 'narrator', id: 'end_lose1', text: 'Oh no! It was the wrong pirate!' },
      { who: chosen, id: 'innocent_' + chosen, text: { gus: "Me? I'm innocent! I only steal cheese!", pete: "Me? Me? I'm innocent! I saw everything!", nora: "Well, well, well! I'm innocent! I never get lost... and I never lie!", mop: "Oops! Not me! I'm innocent! I just clean!", pip: "Crunch crunch... not me! I'm innocent!", johnny: "Bang, bang! Not me! I fix things, I don't break them!" }[chosen] },
      { who: c.traitor, id: 'escape_' + c.traitor, text: 'Ha ha! It was me all along! Bye bye!', before: function () { tg.setAttribute('style', ''); ship.setAttribute('style', ''); PM.sfx('caught'); } },
      { who: 'narrator', id: 'end_lose2', text: "The traitor escaped with Captain Rotten Egg! Here's how they fooled everybody...", before: function () { sailing = true; } },
      { who: 'narrator', id: 'end_clue_' + c.soleClue, text: 'The footprint had ' + c.soleClue + ' soles.' },
      { who: 'narrator', id: 'end_clue_' + c.scarfClue, text: 'The thread came from a ' + c.scarfClue + ' sash.' },
      { who: 'narrator', id: 'end_clue_alone', text: 'Nobody saw them in the afternoon.' },
      { who: 'narrator', id: 'end_clue_voice', text: 'And Crackers heard them say...' },
      { who: c.traitor, id: 'tic_' + c.traitor, text: PM.TIC[c.traitor] },
      { who: 'narrator', id: 'end_again', text: 'Better luck next time, detectives! Every game has a new traitor!' }
    ];
    PM.talk(sc.ui, clues, function () { theEnd(G, false); });
  }
  PM.story.win = win;
  PM.story.lose = lose;
}());
