/* Pirates Mystery - pieza comun de los minijuegos: marcador, tiempo, cuenta atras, final. ES5.
   PM.mini({ time, introId, introText, help, draw(root, st), update(dt, st), key(k, st), touch: [[x,y,r,label,key]], noTimer }, onEnd)
   st.score = monedas ganadas; st.end() termina antes; st.say(...) para frases. */
var PM = PM || {};

PM.mini = function (o, onEnd) {
  var root = PM.newScene(), el = PM.el;
  var st = { t: 0, left: o.time || 40, score: 0, combo: 0, playing: false, over: false, waiting: true };
  PM.dbg = st;
  st.root = root;
  st.layer = el('g', null, root);
  if (o.draw) { o.draw(st.layer, st); }
  var hud = el('g', null, root);
  el('rect', { x: 20, y: 18, width: 300, height: 80, rx: 24, fill: 'rgba(0,0,0,0.4)' }, hud);
  PM.drawCoin(hud, 70, 58, 26);
  var scoreT = PM.text(hud, 200, 76, '0', 56, '#ffd23f');
  var timeBar = null;
  if (!o.noTimer) {
    el('rect', { x: 1250, y: 18, width: 330, height: 80, rx: 24, fill: 'rgba(0,0,0,0.4)' }, hud);
    timeBar = el('rect', { x: 1270, y: 45, width: 290, height: 26, rx: 13, fill: '#7bed9f' }, hud);
  }
  var comboT = PM.bigText(hud, 800, 90, '', 54);
  st.setCombo = function (s) { comboT.childNodes[0].textContent = s; comboT.childNodes[1].textContent = s; };
  st.hud = hud;
  st.pop = function (x, y, s, size, color) { PM.popText(root, x, y, s, size, color); };
  var i;
  if (o.touch) { for (i = 0; i < o.touch.length; i++) { PM.touchButton(root, o.touch[i][0], o.touch[i][1], o.touch[i][2], o.touch[i][3], o.touch[i][4]); } }
  st.end = function (msg) {
    if (st.over) { return; }
    st.playing = false;
    st.over = true;
    if (!msg) { PM.say('time_up', "Time's up!"); }
    PM.bigText(root, 800, 420, msg || "TIME'S UP!", 120);
    setTimeout(function () { PM.stopLoop(); onEnd({ coins: Math.max(1, Math.round(st.score)), score: st.score }); }, 2300);
  };
  PM.loop(function (dt) {
    st.t += dt;
    if (st.playing) {
      if (!o.noTimer) {
        st.left -= dt;
        PM.set(timeBar, { width: Math.max(0, 290 * st.left / (o.time || 40)), fill: st.left < 10 ? '#ff6b6b' : '#7bed9f' });
      }
    }
    if (o.update) { o.update(dt, st); }
    scoreT.textContent = String(Math.round(st.score));
    if (st.playing && !o.noTimer && st.left <= 0) { st.end(); }
  });
  function begin() {
    if (!st.waiting) { return; }
    st.waiting = false;
    PM.stopVoice();
    PM.countdown(root, function () { st.playing = true; if (o.start) { o.start(st); } });
  }
  PM.onKey(function (k) {
    if (k === 'back') { PM.stopLoop(); PM.stopVoice(); onEnd(null); return; }
    if (st.waiting) { if (k === 'ok') { begin(); } return; }
    if (st.playing && o.key) { o.key(k, st); }
  });
  if (o.help) { PM.bubble(root, 'narrator', o.help, 6); }
  PM.say(o.introId, o.introText, function () { begin(); });
  return st;
};
