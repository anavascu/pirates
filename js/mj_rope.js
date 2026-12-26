/* Minijuego: Rope Swing - columpiarse con la cuerda y pulsar OK para soltarse y caer en el barco. ES5. */
var PM = PM || {};
PM.games = PM.games || {};

PM.games.rope = {
  start: function (member, onEnd) {
    var sc = PM.stage('port'), root = sc.root, el = PM.el, d = PM.difficulty(member);
    var P = { x: 560, y: 30 }, L = 470, A = 0.95, W = d <= 1 ? 1.7 : (d < 2.5 ? 2.1 : 2.4), DECK = 640;
    var st = { t: 0, state: 'swing', x: 0, y: 0, vx: 0, vy: 0, rot: 0, over: false };
    /* plataforma de la que se salta y zona de llegada en el barco */
    var tgt = el('g', null, root);
    var zoneW = d <= 1 ? 420 : 300, zoneX = 1060, perfW = d <= 1 ? 160 : 100;
    el('rect', { x: zoneX, y: DECK - 10, width: zoneW, height: 18, rx: 9, fill: 'rgba(255,255,255,0.5)' }, tgt);
    var px = zoneX + zoneW / 2;
    el('path', { d: 'M' + (px - 40) + ',' + (DECK - 40) + ' l80,60 m0,-60 l-80,60', stroke: '#e63946', 'stroke-width': 14, 'stroke-linecap': 'round' }, tgt);
    var rope = el('line', { x1: P.x, y1: P.y, stroke: '#c98b4b', 'stroke-width': 10, 'stroke-linecap': 'round' }, root);
    el('rect', { x: P.x - 200, y: 0, width: 400, height: 40, fill: '#6b3e1f', stroke: '#2a1200', 'stroke-width': 5 }, root);
    var who = el('g', null, root), s = member.kid ? 0.55 : 0.48;
    var pl = PM.drawPirate(who, member, 0, -pl0(), s);
    function pl0() { return 0; }
    var hang = -pl.top * s;
    var hud = el('g', null, root);
    PM.bigText(hud, 800, 110, 'Press OK to let go!', 64);
    PM.touchButton(root, 1480, 800, 90, 'OK', 'ok');
    var t0 = 0;
    function pos(t) {
      var th = A * Math.sin(W * t), dth = A * W * Math.cos(W * t);
      return { x: P.x + L * Math.sin(th), y: P.y + L * Math.cos(th), vx: L * dth * Math.cos(th), vy: -L * dth * Math.sin(th), th: th };
    }
    function release() {
      if (st.state !== 'swing') { return; }
      var p = pos(st.t);
      st.state = 'fly';
      st.x = p.x; st.y = p.y; st.vx = p.vx * 1.05; st.vy = p.vy;
      PM.sfx('jump');
    }
    function land(kind) {
      st.state = 'done';
      var coins = kind === 'perfect' ? 5 : (kind === 'ok' ? 2 : 1);
      PM.sfx(kind === 'splash' ? 'splash' : (kind === 'perfect' ? 'win' : 'coin'));
      PM.bigText(root, 800, 360, kind === 'perfect' ? 'PERFECT!' : (kind === 'ok' ? 'Made it!' : 'SPLASH!'), 120, kind === 'splash' ? '#7fdcff' : '#ffd23f');
      PM.popText(root, st.x, st.y - 200, '+' + coins, 70);
      var lid = kind === 'perfect' ? 'rope_good' : (kind === 'ok' ? 'rope_ok' : 'rope_splash');
      var txt = kind === 'perfect' ? 'Perfect landing!' : (kind === 'ok' ? 'Wobbly... but you made it!' : 'Splash! Ha ha! Somebody get a towel!');
      var fin = false;
      function end() { if (!fin) { fin = true; onEnd({ coins: coins }); } }
      PM.say(lid, txt, function () { setTimeout(end, 500); });
      setTimeout(end, 5000);
    }
    PM.anim(function (t, dt) {
      if (st.state === 'swing') {
        st.t += dt;
        var p = pos(st.t);
        PM.set(rope, { x2: p.x, y2: p.y });
        PM.set(who, { transform: 'translate(' + p.x + ',' + p.y + ') rotate(' + (-p.th * 57.3) + ') translate(0,' + hang + ')' });
        if (st.t > 12) { release(); }
      } else if (st.state === 'fly') {
        st.vy += 1500 * dt;
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.rot += dt * 300;
        PM.set(rope, { x2: P.x + Math.sin(t * 3) * 120, y2: P.y + L });
        PM.set(who, { transform: 'translate(' + st.x + ',' + (st.y + hang) + ') rotate(' + (st.rot) + ',0,' + (-hang / 2) + ')' });
        if (st.y + hang >= DECK && st.x > zoneX - 40 && st.x < zoneX + zoneW + 40) {
          st.y = DECK - hang;
          PM.set(who, { transform: 'translate(' + st.x + ',' + DECK + ')' });
          land(Math.abs(st.x - px) < perfW / 2 ? 'perfect' : 'ok');
        } else if (st.y + hang > 900 || st.x > 1700) {
          st.x = Math.min(1500, st.x);
          land(d <= 1 ? 'ok' : 'splash');
        }
      }
    });
    PM.onKey(function (k) { if (k === 'ok') { release(); } });
  }
};
