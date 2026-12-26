/* Minijuego: Cannon Blast! - apuntar el canon (arriba/abajo) y disparar (OK) al barco rival que se mueve con las olas. ES5. */
var PM = PM || {};
PM.games = PM.games || {};

PM.games.cannon = {
  title: 'Cannon Blast!',
  start: function (member, onEnd) {
    var root = PM.newScene(), el = PM.el, d = PM.difficulty(member);
    var TIME = 45, SEA = 700, PX = 300, PY = 650, POWER = 1060, G = 1000;
    var st = { t: 0, left: TIME, angle: 38, score: 0, combo: 0, hits: 0, shipHits: 0, ships: 0, cool: 0, playing: false, over: false, balls: [], wind: 0, windLv: 0 };

    /* --- cielo y mar --- */
    var defs = el('defs', null, root);
    var sky = el('linearGradient', { id: 'cbSky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0', 'stop-color': '#55c7f7' }, sky);
    el('stop', { offset: '1', 'stop-color': '#c8f4ff' }, sky);
    var sea = el('linearGradient', { id: 'cbSea', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0', 'stop-color': '#1fd1c8' }, sea);
    el('stop', { offset: '1', 'stop-color': '#0a7f9c' }, sea);
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'url(#cbSky)' }, root);
    var sun = el('g', { transform: 'translate(1380,140)' }, root);
    el('circle', { r: 75, fill: '#ffe066', stroke: '#ffb703', 'stroke-width': 8 }, sun);
    var clouds = el('g', null, root), cl = [], i;
    for (i = 0; i < 4; i++) {
      var c = el('g', null, clouds);
      el('ellipse', { cx: 0, cy: 0, rx: 90, ry: 34, fill: '#fff' }, c);
      el('ellipse', { cx: -40, cy: -22, rx: 50, ry: 34, fill: '#fff' }, c);
      el('ellipse', { cx: 35, cy: -28, rx: 55, ry: 40, fill: '#fff' }, c);
      cl.push({ g: c, x: i * 450 + 100, y: 90 + (i % 2) * 110, v: 12 + i * 5 });
    }
    el('rect', { x: 0, y: SEA - 10, width: 1600, height: 220, fill: 'url(#cbSea)' }, root);
    /* decorados animados: cada funcion se llama en cada fotograma */
    var deco = [];
    /* islas lejanas con palmeras que se mecen */
    var isl = el('g', null, root);
    el('path', { d: 'M560,700 Q640,640 760,650 Q860,655 900,700 Z', fill: '#ffe08a', stroke: '#c99a2e', 'stroke-width': 5 }, isl);
    el('path', { d: 'M1040,700 Q1080,662 1150,668 Q1200,672 1220,700 Z', fill: '#ffe08a', stroke: '#c99a2e', 'stroke-width': 5 }, isl);
    var palms = [PM.drawPalm(isl, 660, 660, 0.55), PM.drawPalm(isl, 760, 655, 0.7), PM.drawPalm(isl, 1130, 672, 0.45)];
    var hut = el('g', { transform: 'translate(820,660)' }, isl);
    el('rect', { x: -22, y: -30, width: 44, height: 30, fill: '#c98b4b', stroke: '#2a1200', 'stroke-width': 3 }, hut);
    el('path', { d: 'M-32,-28 L0,-55 L32,-28 Z', fill: '#e9c46a', stroke: '#2a1200', 'stroke-width': 3 }, hut);
    deco.push(function (t) {
      var q;
      for (q = 0; q < palms.length; q++) { PM.set(palms[q].top, { transform: 'translate(16,-160) rotate(' + (Math.sin(t * 1.4 + q) * 6) + ')' }); }
    });
    /* bandada de gaviotas lejanas */
    var flock = el('g', null, root), birds = [];
    for (i = 0; i < 4; i++) {
      var bd = el('path', { d: 'M-14,0 Q-7,-9 0,0 Q7,-9 14,0', fill: 'none', stroke: '#2b4c6f', 'stroke-width': 4, 'stroke-linecap': 'round' }, flock);
      birds.push({ n: bd, x: 300 + i * 60, y: 300 + (i % 2) * 30 });
    }
    deco.push(function (t) {
      var q, fl = Math.sin(t * 8) * 0.35 + 1;
      for (q = 0; q < birds.length; q++) {
        var bx = (birds[q].x + t * 45) % 1900 - 150;
        PM.set(birds[q].n, { transform: 'translate(' + bx + ',' + (birds[q].y + Math.sin(t * 2 + q) * 10) + ') scale(1,' + fl + ')' });
      }
    });
    var waveBack = el('path', { fill: '#2ee6d6', opacity: 0.8 }, root);
    /* destellos en el agua */
    var sparks = el('g', null, root), sp = [];
    for (i = 0; i < 14; i++) {
      sp.push(el('path', { d: 'M0,-9 L3,0 L0,9 L-3,0 Z M-9,0 L0,3 L9,0 L0,-3 Z', fill: '#fff', transform: 'translate(' + (560 + (i * 263) % 1040) + ',' + (730 + (i * 47) % 150) + ')' }, sparks));
    }
    deco.push(function (t) {
      var q;
      for (q = 0; q < sp.length; q++) { sp[q].setAttribute('opacity', Math.max(0, Math.sin(t * 2.5 + q * 1.7))); }
    });

    /* --- barco rival --- */
    var shipLayer = el('g', null, root);
    var ship = null, shipX = 1150, shipVX = 0, shipSink = 0, shipColors = ['#5b2a86', '#c0392b', '#2c3e50', '#d35400'];
    function newShip() {
      PM.clear(shipLayer);
      ship = PM.drawRivalShip(shipLayer, shipColors[st.ships % shipColors.length]);
      st.ships++;
      st.shipHits = 0;
      shipSink = 0;
      shipX = 1700;
      var sp = (40 + 45 * d) * (1 + 0.3 * (st.ships - 1));
      shipVX = -sp;
      ship.holes = el('g', null, ship.g);
      /* cada barco nuevo es mas pequeno (mas dificil de acertar) */
      shipSc = d <= 1 ? 1 : Math.max(0.6, 1 - 0.1 * (st.ships - 1));
      newWind();
    }
    var gull = PM.drawGull(root), gullX = -200, gullY = 250, gullOn = false, gullT = 6;
    PM.set(gull, { style: 'display:none' });

    var waveFront = el('path', { fill: '#11b3b8' }, root);
    var fx = el('g', null, root);
    /* peces y delfin que saltan */
    var jumpers = [];
    function makeFish(color, sc) {
      var f = el('g', { style: 'display:none' }, fx);
      el('ellipse', { cx: 0, cy: 0, rx: 34, ry: 16, fill: color, stroke: '#2a1200', 'stroke-width': 4 }, f);
      el('path', { d: 'M28,0 L52,-16 L52,16 Z', fill: color, stroke: '#2a1200', 'stroke-width': 4 }, f);
      el('circle', { cx: -16, cy: -4, r: 4, fill: '#111' }, f);
      jumpers.push({ g: f, t: -PM.rand(1, 5), sc: sc, x: 0 });
    }
    makeFish('#ff9f1c', 1);
    makeFish('#ff5d8f', 0.8);
    makeFish('#7c83fd', 1.6);
    deco.push(function (t, dt) {
      var q;
      for (q = 0; q < jumpers.length; q++) {
        var jf = jumpers[q];
        jf.t += dt;
        if (jf.t < 0) { continue; }
        if (jf.t === dt || !jf.x) { jf.x = PM.rand(600, 1450); jf.dir = Math.random() < 0.5 ? -1 : 1; }
        var k = jf.t / 1.1;
        if (k >= 1) { jf.t = -PM.rand(2, 6); jf.x = 0; jf.g.setAttribute('style', 'display:none'); if (Math.random() < 0.5) { splash(jf.x2, SEA + 20, false); } continue; }
        jf.x2 = jf.x + jf.dir * 220 * k;
        jf.g.setAttribute('style', '');
        PM.set(jf.g, { transform: 'translate(' + jf.x2 + ',' + (SEA + 30 - Math.sin(k * Math.PI) * 170 * jf.sc) + ') rotate(' + (jf.dir * (k * 160 - 80)) + ') scale(' + (-jf.dir * jf.sc) + ',' + jf.sc + ')' });
      }
    });

    /* --- trayectoria de ayuda (mas larga para los pequenos) --- */
    var aim = el('g', null, root), dots = [], NDOT = 16;
    for (i = 0; i < NDOT; i++) { dots.push(el('circle', { r: 7, fill: '#fff', stroke: '#3a1d00', 'stroke-width': 2 }, aim)); }
    var aimLen = d <= 1 ? 0.6 : (d < 2.5 ? 0.3 : 0);
    /* viento: empuja la bala a un lado; cambia con cada barco y de vez en cuando */
    var shipSc = 1, windT = 8;
    var windG = el('g', { transform: 'translate(800,170)' }, root);
    el('rect', { x: -4, y: -10, width: 8, height: 90, fill: '#6b3e1f' }, windG);
    var windFlag = el('path', { fill: '#ff6b6b', stroke: '#3a1d00', 'stroke-width': 4 }, windG);
    var windTx = PM.text(windG, 0, 118, '', 34, '#1d3557');
    function newWind() {
      var lv = d <= 1 ? Math.floor(Math.random() * 2) : Math.floor(Math.random() * 4);
      var dir = Math.random() < 0.5 ? -1 : 1;
      st.windLv = lv;
      st.wind = lv * dir * (55 + 15 * d);
      windTx.textContent = lv === 0 ? 'No wind' : (dir < 0 ? '\u25c0\u25c0\u25c0'.substr(0, lv) + ' WIND' : 'WIND ' + '\u25b6\u25b6\u25b6'.substr(0, lv));
      windT = PM.rand(7, 11);
    }

    /* --- nuestro barco (The Stinky Cheese): barandilla de queso --- */
    var deck = el('g', null, root);
    el('path', { d: 'M-20,700 L640,740 L600,920 L-20,920 Z', fill: '#ffcf33', stroke: '#3a1d00', 'stroke-width': 8 }, deck);
    var holes = [[80, 780, 28], [210, 830, 20], [340, 790, 24], [470, 850, 30], [120, 880, 18], [540, 790, 16]];
    for (i = 0; i < holes.length; i++) { el('ellipse', { cx: holes[i][0], cy: holes[i][1], rx: holes[i][2], ry: holes[i][2] * 0.75, fill: '#e0a800', stroke: '#b07f00', 'stroke-width': 4 }, deck); }
    /* nubecitas verdes (el olor del barco) */
    var stink = el('g', { opacity: 0.55 }, deck);
    el('path', { d: 'M560,700 q20,-30 0,-60 q-20,-30 0,-60', fill: 'none', stroke: '#8bc34a', 'stroke-width': 9, 'stroke-linecap': 'round' }, stink);
    el('path', { d: 'M600,710 q20,-30 0,-60 q-20,-30 0,-60', fill: 'none', stroke: '#8bc34a', 'stroke-width': 9, 'stroke-linecap': 'round' }, stink);

    /* jugador */
    var who = el('g', null, root);
    var pl = PM.drawPirate(who, member, 120, 780, 0.72);
    /* banderines de colores */
    var bunt = el('g', null, root), flags = [], cols = ['#e63946', '#ffd23f', '#2ec4b6', '#8e44ad', '#ff9f1c', '#1b98e0'];
    el('path', { d: 'M-10,115 Q260,245 560,135', fill: 'none', stroke: '#6b3e1f', 'stroke-width': 5 }, bunt);
    for (i = 0; i < 9; i++) {
      var fxp = 20 + i * 62, fyp = 115 + Math.sin((i + 0.5) / 9 * Math.PI) * 95 - i * 2;
      flags.push(el('path', { d: 'M-18,0 L18,0 L0,40 Z', fill: cols[i % cols.length], stroke: '#3a1d00', 'stroke-width': 3, transform: 'translate(' + fxp + ',' + fyp + ')' }, bunt));
      flags[i].bx = fxp;
      flags[i].by = fyp;
    }
    deco.push(function (t) {
      var q;
      for (q = 0; q < flags.length; q++) { PM.set(flags[q], { transform: 'translate(' + flags[q].bx + ',' + flags[q].by + ') rotate(' + (Math.sin(t * 3 + q) * 10) + ')' }); }
    });
    /* el capitan, descalzo, y Crackers en la barandilla */
    var cap = PM.drawCaptain(root, 540, 830, 0.5), capJump = 0;
    var parrot = PM.drawParrot(root, 440, 742, 0.75);
    deco.push(function (t, dt) {
      var y = 0;
      if (capJump > 0) { capJump -= dt * 2.2; y = Math.sin(Math.max(0, capJump) * Math.PI) * 50; }
      PM.set(cap.g, { transform: 'translate(540,' + (830 - y) + ') scale(0.5)' });
      PM.set(cap.stink, { transform: 'translate(' + (Math.sin(t * 3) * 6) + ',' + (Math.sin(t * 2) * 5) + ')' });
      PM.set(parrot.body, { transform: 'rotate(' + (Math.sin(t * 2.4) * 5) + ',0,-10)' });
    });
    function squawk(s2) { PM.speech(root, 420, 600, s2, 1.2); }
    /* canon */
    var cannon = el('g', null, root);
    var barrel = el('g', null, cannon);
    el('rect', { x: -20, y: -32, width: 170, height: 64, rx: 26, fill: '#2f2f3a', stroke: '#111', 'stroke-width': 6 }, barrel);
    el('rect', { x: 130, y: -38, width: 30, height: 76, rx: 10, fill: '#44444f', stroke: '#111', 'stroke-width': 6 }, barrel);
    el('rect', { x: 20, y: -32, width: 14, height: 64, fill: '#ffd23f' }, barrel);
    el('circle', { cx: PX - 10, cy: PY + 40, r: 44, fill: '#8b5a2b', stroke: '#3a1d00', 'stroke-width': 6 }, cannon);
    el('circle', { cx: PX - 10, cy: PY + 40, r: 10, fill: '#3a1d00' }, cannon);
    var flash = el('circle', { r: 0, fill: '#ffef5a', opacity: 0.9 }, root);

    /* --- marcador --- */
    var hud = el('g', null, root);
    el('rect', { x: 20, y: 18, width: 330, height: 80, rx: 24, fill: 'rgba(0,0,0,0.35)' }, hud);
    PM.drawCoin(hud, 70, 58, 26);
    var scoreT = PM.text(hud, 210, 76, '0', 56, '#ffd23f');
    el('rect', { x: 1250, y: 18, width: 330, height: 80, rx: 24, fill: 'rgba(0,0,0,0.35)' }, hud);
    var timeBar = el('rect', { x: 1270, y: 45, width: 290, height: 26, rx: 13, fill: '#7bed9f' }, hud);
    var comboT = PM.bigText(hud, 800, 90, '', 54);

    /* --- botones tactiles --- */
    PM.touchButton(root, 1220, 760, 70, '\u25b2', 'up');
    PM.touchButton(root, 1380, 790, 70, '\u25bc', 'down');
    PM.touchButton(root, 1520, 690, 80, 'FIRE', 'ok');

    function rad() { return st.angle * Math.PI / 180; }
    function muzzle() { var a = rad(); return { x: PX + Math.cos(a) * 150, y: PY - Math.sin(a) * 150 }; }

    function drawAim() {
      PM.set(barrel, { transform: 'translate(' + PX + ',' + PY + ') rotate(' + (-st.angle) + ')' });
      var m = muzzle(), a = rad(), vx = POWER * Math.cos(a), vy = -POWER * Math.sin(a), tMax = 2.2 * aimLen, k;
      for (k = 0; k < NDOT; k++) {
        var t = (k + 1) / NDOT * tMax, x = m.x + vx * t + (d <= 1 ? 0.5 * st.wind * t * t : 0), y = m.y + vy * t + 0.5 * G * t * t;
        PM.set(dots[k], { cx: x, cy: y, style: (y < SEA && st.playing) ? '' : 'display:none', opacity: 1 - k / NDOT * 0.7 });
      }
    }

    function fire() {
      if (!st.playing || st.cool > 0) { return; }
      st.cool = 0.75;
      var m = muzzle(), a = rad(), b = { x: m.x, y: m.y, vx: POWER * Math.cos(a), vy: -POWER * Math.sin(a) };
      b.node = el('circle', { cx: b.x, cy: b.y, r: 18, fill: '#1b1b22', stroke: '#000', 'stroke-width': 3 }, fx);
      st.balls.push(b);
      PM.sfx('boom');
      if (Math.random() < 0.3) { squawk(Math.random() < 0.5 ? 'Squawk!' : 'BOOM!'); }
      PM.set(flash, { cx: m.x, cy: m.y, r: 60 });
      setTimeout(function () { PM.set(flash, { r: 0 }); }, 90);
      /* retroceso */
      PM.set(cannon, { transform: 'translate(-14,0)' });
      setTimeout(function () { PM.set(cannon, { transform: '' }); }, 120);
    }

    function splash(x, y, big) {
      var s = el('g', { transform: 'translate(' + x + ',' + y + ')' }, fx), t0 = Date.now();
      var n = big ? 9 : 6, j, ds = [];
      for (j = 0; j < n; j++) { ds.push(el('circle', { r: big ? 16 : 12, fill: '#e8ffff', stroke: '#0a7f9c', 'stroke-width': 3 }, s)); }
      function an() {
        var k = (Date.now() - t0) / 700, q;
        if (k >= 1) { if (s.parentNode) { s.parentNode.removeChild(s); } return; }
        for (q = 0; q < n; q++) {
          var ang = Math.PI * (0.15 + 0.7 * q / (n - 1)), r = 140 * k;
          PM.set(ds[q], { cx: -Math.cos(ang) * r, cy: -Math.sin(ang) * r * 1.4 + 300 * k * k });
        }
        setTimeout(an, 30);
      }
      an();
    }
    function kaboom(x, y) {
      var g = el('g', { transform: 'translate(' + x + ',' + y + ')' }, fx), t0 = Date.now();
      var star = el('path', { d: 'M0,-90 L22,-30 L85,-40 L38,5 L70,60 L10,30 L-30,80 L-28,22 L-90,10 L-35,-25 Z', fill: '#ffde3b', stroke: '#e85d04', 'stroke-width': 8, 'stroke-linejoin': 'round' }, g);
      PM.text(g, 0, 16, 'BOOM!', 44, '#c1121f');
      function an() {
        var k = (Date.now() - t0) / 600;
        if (k >= 1) { if (g.parentNode) { g.parentNode.removeChild(g); } return; }
        PM.set(g, { transform: 'translate(' + x + ',' + y + ') scale(' + (0.6 + k * 0.8) + ') rotate(' + (k * 25) + ')', opacity: 1 - k * k });
        setTimeout(an, 30);
      }
      an();
      return star;
    }

    function hitShip(b) {
      capJump = 1;
      st.combo++;
      var pts = 10 * Math.min(st.combo, 5);
      st.score += pts;
      st.hits++;
      st.shipHits++;
      PM.sfx('hit');
      kaboom(b.x, b.y);
      PM.popText(root, b.x, b.y - 120, '+' + pts, 64);
      /* agujero en el barco y el pirata rival da un salto */
      el('circle', { cx: b.x - shipX + PM.rand(-10, 10), cy: PM.rand(-200, -100), r: 16, fill: '#1b1b22', opacity: 0.9 }, ship.holes);
      ship.jump = 1;
      if (st.combo >= 3) {
        PM.sfx('combo');
        comboT.childNodes[0].textContent = 'COMBO x' + Math.min(st.combo, 5) + '!';
        comboT.childNodes[1].textContent = 'COMBO x' + Math.min(st.combo, 5) + '!';
        if (st.combo === 3) { PM.say('cannon_combo', "Combo! You're a cannon champion!"); }
      } else if (Math.random() < 0.5) {
        PM.sayIfFree(Math.random() < 0.5 ? 'cannon_hit1' : 'cannon_hit2', 'Kaboom!');
      }
      var need = d <= 1 ? 2 : 3;
      if (st.shipHits >= need) { shipSink = 0.001; }
    }
    function miss(b) {
      st.combo = 0;
      comboT.childNodes[0].textContent = '';
      comboT.childNodes[1].textContent = '';
      PM.sfx('splash');
      splash(b.x, SEA, false);
      if (Math.random() < 0.25) { PM.sayIfFree('cannon_miss', 'Splash! Try again!'); }
    }
    function hitGull(b) {
      st.score += 30;
      PM.sfx('combo');
      PM.popText(root, b.x, b.y - 60, '+30', 70, '#fff');
      gullOn = false;
      PM.set(gull, { style: 'display:none' });
      var j;
      for (j = 0; j < 5; j++) { coinRain(b.x + PM.rand(-60, 60), b.y); }
    }
    function coinRain(x, y) {
      var c = PM.drawCoin(fx, x, y, 18), vy = PM.rand(-500, -250), vx = PM.rand(-150, 150), t0 = Date.now();
      function an() {
        var t = (Date.now() - t0) / 1000;
        if (t > 1.3) { if (c.parentNode) { c.parentNode.removeChild(c); } return; }
        PM.set(c, { transform: 'translate(' + (x + vx * t) + ',' + (y + vy * t + 600 * t * t) + ')' });
        setTimeout(an, 30);
      }
      an();
    }

    function wavePath(y0, amp, ph, len) {
      var s = 'M0,900 L0,' + y0, x;
      for (x = 0; x <= 1600; x += 40) { s += ' L' + x + ',' + (y0 + Math.sin(x / len + ph) * amp); }
      return s + ' L1600,900 Z';
    }

    function update(dt) {
      st.t += dt;
      var dq;
      for (dq = 0; dq < deco.length; dq++) { deco[dq](st.t, dt); }
      var j;
      /* nubes y olas */
      for (j = 0; j < cl.length; j++) {
        cl[j].x += cl[j].v * dt;
        if (cl[j].x > 1750) { cl[j].x = -150; }
        PM.set(cl[j].g, { transform: 'translate(' + cl[j].x + ',' + cl[j].y + ')' });
      }
      PM.set(waveBack, { d: wavePath(SEA - 5, 10, st.t * 1.6, 70) });
      PM.set(waveFront, { d: wavePath(SEA + 60, 14, -st.t * 2.1, 55) });
      PM.set(sun, { transform: 'translate(1380,140) rotate(' + (st.t * 10) + ')' });
      if (!st.playing) { drawAim(); return; }

      st.left -= dt;
      if (st.cool > 0) { st.cool -= dt; }
      PM.set(timeBar, { width: Math.max(0, 290 * st.left / TIME), fill: st.left < 10 ? '#ff6b6b' : '#7bed9f' });
      scoreT.textContent = String(st.score);

      /* barco rival: entra, va y viene, sube y baja con las olas */
      if (shipSink > 0) {
        shipSink += dt;
        if (shipSink > 1.6) { newShip(); PM.sayIfFree('cannon_newship', 'Another one!'); }
      } else {
        shipX += shipVX * dt;
        if (shipX < 780 && shipVX < 0) { shipVX = -shipVX; }
        if (shipX > 1430 && shipVX > 0) { shipVX = -shipVX; }
      }
      var bob = Math.sin(st.t * 1.7) * 14, tilt = Math.sin(st.t * 1.3) * 4 + (shipSink > 0 ? shipSink * 25 : 0);
      var shipY = SEA + 25 + bob + (shipSink > 0 ? shipSink * shipSink * 160 : 0);
      PM.set(ship.g, { transform: 'translate(' + shipX + ',' + shipY + ') rotate(' + tilt + ') scale(' + shipSc + ')' });
      /* banderin del viento */
      var wl = st.wind * 0.9, wv = Math.sin(st.t * 9) * 6;
      PM.set(windFlag, { d: st.windLv ? 'M0,-10 Q' + (wl / 2) + ',' + (wv - 4) + ' ' + wl + ',' + (10 + wv) + ' Q' + (wl / 2) + ',' + (wv + 22) + ' 0,40 Z' : 'M0,-10 L14,15 L0,40 Z' });
      windT -= dt;
      if (windT <= 0) { newWind(); }
      if (ship.jump > 0) {
        ship.jump -= dt * 2;
        PM.set(ship.pirate, { transform: 'translate(-110,' + (-60 - Math.sin((1 - Math.max(0, ship.jump)) * Math.PI) * 70) + ')' });
      }
      /* gaviota de premio */
      gullT -= dt;
      if (!gullOn && gullT <= 0) { gullOn = true; gullX = -80; gullY = PM.rand(170, 330); PM.set(gull, { style: '' }); }
      if (gullOn) {
        gullX += (170 + 40 * d) * dt;
        PM.set(gull, { transform: 'translate(' + gullX + ',' + (gullY + Math.sin(st.t * 5) * 18) + ') scale(1.3,' + (1 + Math.sin(st.t * 12) * 0.25) + ')' });
        if (gullX > 1700) { gullOn = false; gullT = PM.rand(6, 11); PM.set(gull, { style: 'display:none' }); }
      }
      /* balas */
      for (j = st.balls.length - 1; j >= 0; j--) {
        var b = st.balls[j], done = false;
        b.vy += G * dt;
        b.vx += st.wind * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        PM.set(b.node, { cx: b.x, cy: b.y });
        if (gullOn && Math.abs(b.x - gullX) < 60 && Math.abs(b.y - gullY) < 50) { hitGull(b); done = true; }
        else if (shipSink === 0 && Math.abs(b.x - shipX) < (165 - 20 * (d - 1)) * shipSc && b.y > shipY - 250 * shipSc && b.y < shipY + 40 * shipSc && b.vy > -200) { hitShip(b); done = true; }
        else if (b.y > SEA + 10 || b.x > 1700) { miss(b); done = true; }
        if (done) { fx.removeChild(b.node); st.balls.splice(j, 1); }
      }
      drawAim();
      if (st.left <= 0) { finish(); }
    }

    function finish() {
      st.playing = false;
      st.over = true;
      PM.say('time_up', "Time's up!");
      PM.bigText(root, 800, 420, "TIME'S UP!", 130);
      setTimeout(function () {
        PM.stopLoop();
        onEnd({ score: st.score, coins: Math.max(1, Math.round(st.score / 10)), hits: st.hits });
      }, 2200);
    }

    PM.onKey(function (k) {
      if (k === 'back') { PM.stopLoop(); PM.stopVoice(); onEnd(null); return; }
      if (k === 'up') { st.angle = Math.min(72, st.angle + 3); PM.sfx('cannonload'); }
      else if (k === 'down') { st.angle = Math.max(8, st.angle - 3); PM.sfx('cannonload'); }
      else if (k === 'ok') { if (st.playing) { fire(); } else if (!st.over && st.waiting) { begin(); } }
    });

    function begin() {
      st.waiting = false;
      PM.countdown(root, function () { st.playing = true; });
    }

    PM.dbg = st;
    newShip();
    shipX = 1200;
    PM.loop(update);
    st.waiting = true;
    PM.bubble(root, 'captain', 'Aim with \u25b2\u25bc  \u2022  Fire with OK!', 5);
    PM.say('cannon_intro', 'Cannon Blast! Aim with the arrows, and press OK to fire!', function () { if (st.waiting) { begin(); } });
  }
};
