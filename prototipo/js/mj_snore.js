/* Minijuego: Snore Sneak - avanzar (derecha/OK) solo mientras la cueva ronca; saltar (arriba) para coger gemas. ES5. */
var PM = PM || {};
PM.games = PM.games || {};

PM.games.snore = {
  title: 'Snore Sneak',
  start: function (member, onEnd) {
    var root = PM.newScene(), el = PM.el, d = PM.difficulty(member);
    var TIME = 50, GROUND = 790, X0 = 150, XEND = 1420, STEP = d <= 1 ? 36 : (d < 2.5 ? 32 : 29);
    var st = { t: 0, left: TIME, x: X0, drawX: X0, jump: 0, state: 'snore', stT: 3, coins: 0, gems: 0, caught: 0,
      playing: false, over: false, waiting: true, openness: 0, snoreTick: 0, fakeDone: false, push: 0 };

    /* --- cueva --- */
    var defs = el('defs', null, root);
    var bg = el('linearGradient', { id: 'ssBg', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0', 'stop-color': '#2a1b52' }, bg);
    el('stop', { offset: '1', 'stop-color': '#0f3b4a' }, bg);
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'url(#ssBg)' }, root);
    /* pared con forma de cara dormida */
    el('path', { d: 'M260,620 Q240,160 800,110 Q1360,160 1340,620 Z', fill: '#4b3a7a', stroke: '#1d1238', 'stroke-width': 10 }, root);
    el('path', { d: 'M330,600 Q330,220 800,180 Q1270,220 1270,600 Z', fill: '#5a4890', opacity: 0.6 }, root);
    /* estalactitas */
    var i;
    for (i = 0; i < 14; i++) {
      var sx = i * 120 + 20, sh = 60 + (i * 37) % 90;
      el('path', { d: 'M' + sx + ',0 L' + (sx + 70) + ',0 L' + (sx + 35) + ',' + sh + ' Z', fill: '#3b2c66', stroke: '#1d1238', 'stroke-width': 5 }, root);
    }
    /* cristales que brillan */
    var crystals = [], cpos = [[150, 640, 1], [1450, 620, 1.2], [420, 300, 0.7], [1180, 290, 0.8], [90, 330, 0.9], [1520, 300, 0.8]];
    for (i = 0; i < cpos.length; i++) {
      var cg = el('g', { transform: 'translate(' + cpos[i][0] + ',' + cpos[i][1] + ') scale(' + cpos[i][2] + ')' }, root);
      var glow = el('circle', { r: 90, fill: '#6ee7ff', opacity: 0.25 }, cg);
      var c1 = el('path', { d: 'M-40,0 L-25,-110 L-5,0 Z M-10,0 L10,-150 L30,0 Z M25,0 L45,-90 L60,0 Z', fill: '#6ee7ff', stroke: '#1d1238', 'stroke-width': 5, 'stroke-linejoin': 'round' }, cg);
      crystals.push({ glow: glow, c: c1 });
    }
    /* decorados animados */
    var deco = [];
    /* murcielagos dormidos colgando (graciosos) */
    var bats = [];
    function bat(x, y, sc) {
      var bg2 = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + sc + ')' }, root);
      el('line', { x1: 0, y1: -40, x2: 0, y2: -14, stroke: '#1d1238', 'stroke-width': 4 }, bg2);
      var bb = el('g', null, bg2);
      el('path', { d: 'M-8,-14 Q-40,-10 -36,30 Q-20,20 -8,30 Z M8,-14 Q40,-10 36,30 Q20,20 8,30 Z', fill: '#7d5ba6', stroke: '#1d1238', 'stroke-width': 4 }, bb);
      el('ellipse', { cx: 0, cy: 12, rx: 15, ry: 24, fill: '#9b7bc4', stroke: '#1d1238', 'stroke-width': 4 }, bb);
      el('path', { d: 'M-7,24 q3,3 6,0 M1,24 q3,3 6,0', fill: 'none', stroke: '#1d1238', 'stroke-width': 3 }, bb);
      el('path', { d: 'M-12,-8 l-4,-10 l8,6 M12,-8 l4,-10 l-8,6', fill: '#9b7bc4', stroke: '#1d1238', 'stroke-width': 3 }, bb);
      bats.push({ b: bb, z: 0 });
    }
    bat(230, 150, 1);
    bat(560, 110, 0.8);
    bat(1070, 120, 0.9);
    bat(1360, 160, 1.1);
    deco.push(function (t) {
      var q;
      for (q = 0; q < bats.length; q++) {
        var awake = st.state === 'awake';
        PM.set(bats[q].b, { transform: awake ? 'rotate(' + (Math.sin(t * 25 + q) * 12) + ',0,-14) scale(1.1)' : 'rotate(' + (Math.sin(t * 1.2 + q) * 6) + ',0,-14) scale(1,' + (1 + Math.sin(t * 2 + q) * 0.04) + ')' });
      }
    });
    /* farolillo que parpadea */
    var lant = el('g', { transform: 'translate(1150,40)' }, root);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 90, stroke: '#1d1238', 'stroke-width': 4 }, lant);
    var lglow = el('circle', { cx: 0, cy: 125, r: 70, fill: '#ffd166', opacity: 0.3 }, lant);
    el('rect', { x: -22, y: 92, width: 44, height: 60, rx: 10, fill: '#ffe08a', stroke: '#3a1d00', 'stroke-width': 5 }, lant);
    el('path', { d: 'M-26,92 h52 l-10,-12 h-32 z', fill: '#6b3e1f', stroke: '#3a1d00', 'stroke-width': 4 }, lant);
    deco.push(function (t) {
      PM.set(lglow, { opacity: 0.25 + Math.abs(Math.sin(t * 7) * Math.sin(t * 3)) * 0.2 });
      PM.set(lant, { transform: 'translate(1150,40) rotate(' + (Math.sin(t * 1.1) * 4) + ')' });
    });
    /* setas que brillan */
    var shrooms = [], spos = [[60, GROUND - 5, '#ff7ad9'], [330, GROUND - 25, '#7cf5ff'], [1010, GROUND - 22, '#b4ff7a'], [1290, GROUND - 18, '#ff7ad9'], [1560, GROUND - 20, '#7cf5ff']];
    var shroomG = el('g', null, root);
    for (i = 0; i < spos.length; i++) {
      var sg = el('g', { transform: 'translate(' + spos[i][0] + ',' + spos[i][1] + ')' }, shroomG);
      var sglow = el('circle', { cx: 0, cy: -30, r: 45, fill: spos[i][2], opacity: 0.25 }, sg);
      el('rect', { x: -7, y: -30, width: 14, height: 30, rx: 6, fill: '#fffbe8', stroke: '#1d1238', 'stroke-width': 3 }, sg);
      el('path', { d: 'M-30,-28 Q0,-68 30,-28 Z', fill: spos[i][2], stroke: '#1d1238', 'stroke-width': 4 }, sg);
      el('circle', { cx: -8, cy: -42, r: 5, fill: '#fff', opacity: 0.8 }, sg);
      el('circle', { cx: 10, cy: -36, r: 4, fill: '#fff', opacity: 0.8 }, sg);
      shrooms.push(sglow);
    }
    deco.push(function (t) {
      var q;
      for (q = 0; q < shrooms.length; q++) { shrooms[q].setAttribute('opacity', 0.15 + (Math.sin(t * 2 + q * 1.3) + 1) * 0.15); }
    });
    /* gotas que caen de las estalactitas */
    var drops = [];
    for (i = 0; i < 3; i++) {
      drops.push({ n: el('path', { d: 'M0,-12 Q8,2 0,8 Q-8,2 0,-12 Z', fill: '#9be7ff', stroke: '#1d1238', 'stroke-width': 2 }, root), x: 0, y: 0, v: 0, w: PM.rand(0.5, 3) });
    }
    deco.push(function (t, dt) {
      var q;
      for (q = 0; q < drops.length; q++) {
        var dr = drops[q];
        if (dr.w > 0) { dr.w -= dt; if (dr.w <= 0) { dr.x = 50 + Math.floor(Math.random() * 13) * 120 + 35; dr.y = 80; dr.v = 0; } dr.n.setAttribute('opacity', 0); continue; }
        dr.v += 900 * dt;
        dr.y += dr.v * dt;
        dr.n.setAttribute('opacity', 1);
        PM.set(dr.n, { transform: 'translate(' + dr.x + ',' + dr.y + ')' });
        if (dr.y > GROUND - 20) { dr.w = PM.rand(1, 3.5); PM.popText(root, dr.x, GROUND - 30, 'plip', 26, '#9be7ff'); }
      }
    });
    /* ojos de la cueva */
    var face = el('g', { transform: 'translate(800,300)' }, root);
    var eyes = [], j;
    for (j = -1; j <= 1; j += 2) {
      var eg = el('g', { transform: 'translate(' + (j * 190) + ',0)' }, face);
      var brow = el('path', { d: 'M-120,-95 Q0,-140 120,-95', fill: 'none', stroke: '#1d1238', 'stroke-width': 22, 'stroke-linecap': 'round' }, eg);
      var white = el('ellipse', { cx: 0, cy: 0, rx: 115, ry: 4, fill: '#fffbe8', stroke: '#1d1238', 'stroke-width': 8 }, eg);
      var pupil = el('circle', { cx: 0, cy: 0, r: 0, fill: '#1d1238' }, eg);
      var shine = el('circle', { cx: 0, cy: 0, r: 0, fill: '#fff' }, eg);
      var lid = el('path', { d: 'M-115,0 Q0,45 115,0', fill: 'none', stroke: '#1d1238', 'stroke-width': 10, 'stroke-linecap': 'round' }, eg);
      eyes.push({ g: eg, brow: brow, white: white, pupil: pupil, shine: shine, lid: lid, side: j });
    }
    /* boca (entrada) que respira */
    var mouth = el('ellipse', { cx: 800, cy: 520, rx: 170, ry: 60, fill: '#160c2c', stroke: '#1d1238', 'stroke-width': 10 }, root);
    var zzz = el('g', null, root);
    var alarm = el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#ff3b6b', opacity: 0 }, root);

    /* --- camino, monedas y gemas --- */
    el('path', { d: 'M0,' + (GROUND - 10) + ' Q400,' + (GROUND - 40) + ' 800,' + (GROUND - 15) + ' T1600,' + (GROUND - 20) + ' L1600,900 L0,900 Z', fill: '#6b4a2b', stroke: '#2a1a0c', 'stroke-width': 8 }, root);
    el('path', { d: 'M0,' + (GROUND + 40) + ' Q400,' + (GROUND + 20) + ' 800,' + (GROUND + 45) + ' T1600,' + (GROUND + 35) + ' L1600,900 L0,900 Z', fill: '#563a20' }, root);
    root.appendChild(shroomG);
    var items = el('g', null, root), coins = [], gems = [];
    for (i = X0 + 90; i < XEND - 40; i += 95) {
      coins.push({ x: i, g: PM.drawCoin(items, i, GROUND - 40, 20), got: false });
    }
    for (i = X0 + 260; i < XEND - 100; i += 290) {
      var gg = el('g', { transform: 'translate(' + i + ',' + (GROUND - 250) + ')' }, items);
      el('path', { d: 'M0,-34 L28,0 L0,34 L-28,0 Z', fill: '#ff5dd6', stroke: '#5b0b4a', 'stroke-width': 5 }, gg);
      el('path', { d: 'M0,-34 L10,0 L0,34', fill: 'none', stroke: '#ffd0f4', 'stroke-width': 4 }, gg);
      gems.push({ x: i, g: gg, got: false });
    }
    /* el cofre (meta) */
    var chest = el('g', { transform: 'translate(' + (XEND + 75) + ',' + (GROUND - 20) + ')' }, root);
    var chestGlow = el('circle', { cx: 0, cy: -60, r: 110, fill: '#ffe066', opacity: 0.35 }, chest);
    el('rect', { x: -70, y: -80, width: 140, height: 80, rx: 10, fill: '#a0522d', stroke: '#3a1d00', 'stroke-width': 7 }, chest);
    el('path', { d: 'M-70,-80 Q0,-140 70,-80 Z', fill: '#b8653a', stroke: '#3a1d00', 'stroke-width': 7 }, chest);
    el('rect', { x: -12, y: -95, width: 24, height: 30, fill: '#ffd23f', stroke: '#3a1d00', 'stroke-width': 5 }, chest);

    /* jugador */
    /* luciernagas */
    var flies = [];
    for (i = 0; i < 10; i++) { flies.push(el('circle', { r: 6, fill: '#fff68f' }, root)); }
    deco.push(function (t) {
      var q;
      for (q = 0; q < flies.length; q++) {
        var fxx = 160 + q * 140 + Math.sin(t * 0.7 + q * 2.1) * 70, fyy = 420 + Math.sin(t * 0.9 + q) * 130 + (q % 3) * 40;
        PM.set(flies[q], { cx: fxx, cy: fyy, opacity: 0.4 + (Math.sin(t * 4 + q) + 1) * 0.3 });
      }
    });
    var who = el('g', null, root);
    var scale = member.kid ? 0.62 : 0.55;
    var pl = PM.drawPirate(who, member, 0, 0, scale), scared = null;

    /* --- marcador --- */
    var hud = el('g', null, root);
    el('rect', { x: 20, y: 18, width: 380, height: 80, rx: 24, fill: 'rgba(0,0,0,0.45)' }, hud);
    PM.drawCoin(hud, 70, 58, 26);
    var scoreT = PM.text(hud, 150, 76, '0', 52, '#ffd23f', { 'text-anchor': 'start' });
    var gemT = PM.text(hud, 330, 76, '0', 52, '#ff8be6');
    el('path', { d: 'M260,40 L278,58 L260,76 L242,58 Z', fill: '#ff5dd6', stroke: '#fff', 'stroke-width': 3 }, hud);
    el('rect', { x: 1250, y: 18, width: 330, height: 80, rx: 24, fill: 'rgba(0,0,0,0.45)' }, hud);
    var timeBar = el('rect', { x: 1270, y: 45, width: 290, height: 26, rx: 13, fill: '#7bed9f' }, hud);
    var stateT = PM.bigText(hud, 800, 90, '', 56);
    function setState(txt, color) {
      stateT.childNodes[0].textContent = txt;
      stateT.childNodes[1].textContent = txt;
      stateT.childNodes[1].setAttribute('fill', color || '#ffd23f');
    }
    /* barra de progreso hacia el cofre */
    el('rect', { x: 450, y: 40, width: 700, height: 20, rx: 10, fill: 'rgba(255,255,255,0.25)' }, hud);
    var prog = el('circle', { cx: 450, cy: 50, r: 16, fill: '#ffd23f', stroke: '#3a1d00', 'stroke-width': 4 }, hud);

    PM.touchButton(root, 1490, 560, 85, 'GO', 'right');
    PM.touchButton(root, 110, 560, 75, 'JUMP', 'up');

    function dur(a, b) { return PM.rand(a, b); }
    function snoreTime() { return dur(1.2 + (3 - d) * 0.75, 3.0 + (3 - d) * 0.8); }
    function warnTime() { return 1.35 - (d - 1) * 0.3; }
    function enter(s) {
      st.state = s;
      if (s === 'snore') { st.stT = snoreTime(); st.fakeDone = d < 2; setState('Zzz... GO!', '#7bed9f'); }
      else if (s === 'warn') { st.stT = warnTime(); PM.sfx('hmm'); setState('Hmm...?', '#ffd23f'); }
      else if (s === 'awake') { st.stT = dur(1.3, 2.3); setState('FREEZE!', '#ff5d8f'); }
      else if (s === 'snort') { st.stT = 0.6; PM.sfx('hmm'); setState('Snort!', '#ffd23f'); }
    }

    function puff(x, y, s) {
      var t = PM.text(zzz, x, y, s, 50 + Math.random() * 30, '#cfe8ff'), t0 = Date.now();
      function an() {
        var k = (Date.now() - t0) / 1800;
        if (k >= 1) { if (t.parentNode) { t.parentNode.removeChild(t); } return; }
        PM.set(t, { transform: 'translate(' + (Math.sin(k * 6) * 30) + ',' + (-220 * k) + ')', opacity: 1 - k });
        setTimeout(an, 40);
      }
      an();
    }

    function caught() {
      st.caught++;
      PM.sfx('caught');
      if (st.caught <= 2) { PM.say('snore_caught', 'Uh oh! The cave woke up! Back you go!'); }
      st.push = 0.9;
      st.x = Math.max(X0, st.x - STEP * 5);
      PM.clear(who);
      pl = PM.drawPirate(who, member, 0, 0, scale, 'scared');
      setTimeout(function () { if (!st.over) { PM.clear(who); pl = PM.drawPirate(who, member, 0, 0, scale); } }, 1200);
      PM.popText(root, st.drawX, GROUND - 260, 'WHOOSH!', 70, '#cfe8ff');
    }

    function move() {
      if (!st.playing || st.push > 0 || st.t - (st.lastStep || 0) < 0.17) { return; }
      st.lastStep = st.t;
      if (st.state === 'awake') { caught(); return; }
      st.x = Math.min(XEND, st.x + STEP);
      PM.sfx('step');
      st.hop = 1;
      if (st.x >= XEND) { win(); }
    }
    function jump() {
      if (!st.playing || st.push > 0 || st.jump > 0) { return; }
      if (st.state === 'awake') { caught(); return; }
      st.jump = 0.001;
      st.x = Math.min(XEND, st.x + STEP * 0.5);
      PM.sfx('jump');
    }

    function update(dt) {
      st.t += dt;
      var dq;
      for (dq = 0; dq < deco.length; dq++) { deco[dq](st.t, dt); }
      var k;
      /* ojos y respiracion */
      var target = st.state === 'awake' ? 1 : (st.state === 'warn' ? 0.35 : (st.state === 'snort' ? 0.6 : 0));
      st.openness += (target - st.openness) * Math.min(1, dt * 10);
      var o = st.openness;
      for (k = 0; k < eyes.length; k++) {
        var e = eyes[k], ry = 4 + o * 78, look = (st.drawX - 800) / 800 * 40;
        PM.set(e.white, { ry: ry });
        PM.set(e.pupil, { r: o > 0.2 ? 18 + o * 22 : 0, cx: look, cy: 8 * o });
        PM.set(e.shine, { r: o > 0.2 ? 9 : 0, cx: look + 10, cy: 8 * o - 12 });
        PM.set(e.lid, { style: o < 0.15 ? '' : 'display:none' });
        PM.set(e.brow, { transform: 'translate(0,' + (-o * 25 + (st.state === 'warn' ? Math.sin(st.t * 30) * 4 : 0)) + ') rotate(' + (e.side * (st.state === 'awake' ? 8 : 0)) + ')' });
      }
      var breath = st.state === 'snore' ? (Math.sin(st.t * Math.PI / 0.9) + 1) / 2 : 0;
      PM.set(mouth, { ry: 45 + breath * 45 + (st.state === 'awake' ? 20 : 0) });
      var col = st.state === 'awake' ? '#ff5d8f' : (st.state === 'snore' ? '#6ee7ff' : '#ffe066');
      for (k = 0; k < crystals.length; k++) {
        PM.set(crystals[k].c, { fill: col });
        PM.set(crystals[k].glow, { fill: col, opacity: 0.18 + breath * 0.25 + (st.state === 'awake' ? 0.25 : 0) });
      }
      PM.set(alarm, { opacity: st.state === 'awake' ? 0.12 + Math.sin(st.t * 12) * 0.05 : 0 });

      /* jugador: posicion suave, saltito al andar, salto, empujon */
      if (st.push > 0) { st.push -= dt; }
      st.drawX += (st.x - st.drawX) * Math.min(1, dt * (st.push > 0 ? 6 : 14));
      var hopY = 0;
      if (st.hop > 0) { st.hop -= dt * 6; hopY = Math.sin(Math.max(0, st.hop) * Math.PI) * 14; }
      if (st.jump > 0) {
        st.jump += dt / 0.65;
        hopY = Math.sin(Math.min(1, st.jump) * Math.PI) * 230;
        if (st.jump >= 1) { st.jump = 0; }
      }
      var spin = st.push > 0 ? st.push * 400 : 0;
      PM.set(who, { transform: 'translate(' + st.drawX + ',' + (GROUND - 10 - hopY) + ') rotate(' + (-spin) + ')' });
      PM.set(prog, { cx: 450 + 700 * (st.drawX - X0) / (XEND - X0) });
      PM.set(chestGlow, { r: 100 + Math.sin(st.t * 4) * 15 });

      /* monedas y gemas */
      for (k = 0; k < coins.length; k++) {
        if (!coins[k].got && Math.abs(coins[k].x - st.drawX) < 35 && hopY < 120) {
          coins[k].got = true; st.coins++; PM.sfx('coin'); coins[k].g.setAttribute('style', 'display:none');
        }
      }
      for (k = 0; k < gems.length; k++) {
        if (!gems[k].got && Math.abs(gems[k].x - st.drawX) < 60 && hopY > 150) {
          gems[k].got = true; st.gems++; PM.sfx('combo'); gems[k].g.setAttribute('style', 'display:none');
          PM.popText(root, gems[k].x, GROUND - 320, '+5', 64, '#ff8be6');
        }
      }
      scoreT.textContent = String(st.coins);
      gemT.textContent = String(st.gems);

      if (!st.playing) { return; }
      st.left -= dt;
      PM.set(timeBar, { width: Math.max(0, 290 * st.left / TIME), fill: st.left < 10 ? '#ff6b6b' : '#7bed9f' });

      /* estados de la cueva */
      st.stT -= dt;
      if (st.state === 'snore') {
        st.snoreTick -= dt;
        if (st.snoreTick <= 0) { st.snoreTick = 1.8; PM.snore(1.7, 0.45); puff(800 + PM.rand(-60, 60), 470, 'Z'); }
        /* ronquido falso (los mayores): hace como que se despierta pero sigue dormida */
        if (!st.fakeDone && st.stT < 1.2 && Math.random() < dt * 0.8) { st.fakeDone = true; st.back = st.stT; enter('snort'); }
        else if (st.stT <= 0) { enter('warn'); }
      } else if (st.state === 'snort') {
        if (st.stT <= 0) { st.state = 'snore'; st.stT = st.back + 1; setState('Zzz... GO!', '#7bed9f'); }
      } else if (st.state === 'warn') {
        if (st.stT <= 0) { enter('awake'); }
      } else if (st.state === 'awake') {
        if (st.stT <= 0) { st.snoreTick = 0; enter('snore'); }
      }
      if (st.left <= 0) { end(false); }
    }

    function win() {
      st.playing = false;
      st.over = true;
      PM.sfx('win');
      setState('YOU MADE IT!', '#ffd23f');
      PM.say('snore_win', "You made it! What's this? Something shiny!");
      setTimeout(function () { end(true); }, 2600);
    }
    function end(won) {
      if (!won) {
        st.playing = false;
        st.over = true;
        PM.say('time_up', "Time's up!");
        PM.bigText(root, 800, 470, "TIME'S UP!", 130);
      }
      setTimeout(function () {
        PM.stopLoop();
        var bonus = won ? Math.round(st.left / 5) : 0;
        onEnd({ coins: st.coins + st.gems * 5 + bonus, score: st.coins, gems: st.gems, won: won, bonus: bonus });
      }, won ? 300 : 2200);
    }

    PM.onKey(function (k) {
      if (k === 'back') { PM.stopLoop(); PM.stopVoice(); onEnd(null); return; }
      if (st.waiting && k === 'ok') { begin(); return; }
      if (k === 'right' || k === 'ok') { move(); }
      else if (k === 'up') { jump(); }
    });
    function begin() {
      st.waiting = false;
      PM.stopVoice();
      PM.countdown(root, function () { st.playing = true; enter('snore'); st.snoreTick = 0; });
    }

    PM.dbg = st;
    enter('snore');
    setState('', '#fff');
    PM.loop(update);
    PM.bubble(root, 'narrator', 'Move only while the cave snores!  \u25b6 / OK = step   \u25b2 = jump', 6);
    PM.say('snore_intro', 'Shhh... The Snoring Cave is fast asleep. Move only while it snores!', function () { if (st.waiting) { begin(); } });
  }
};
