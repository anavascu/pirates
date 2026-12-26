/* Pirates Mystery - base: pantalla 16:9 en SVG, controles, sonidos y voz. ES5, sin librerias. */
var PM = PM || {};

(function () {
  var NS = 'http://www.w3.org/2000/svg';
  PM.W = 1600;
  PM.H = 900;

  /* ---------- SVG ---------- */
  PM.el = function (tag, attrs, parent) {
    var e = document.createElementNS(NS, tag), k;
    if (attrs) {
      for (k in attrs) {
        if (attrs.hasOwnProperty(k)) {
          if (k === 'text') { e.textContent = attrs[k]; } else { e.setAttribute(k, attrs[k]); }
        }
      }
    }
    if (parent) { parent.appendChild(e); }
    return e;
  };
  PM.set = function (e, attrs) {
    var k;
    for (k in attrs) { if (attrs.hasOwnProperty(k)) { e.setAttribute(k, attrs[k]); } }
  };
  PM.clear = function (e) { while (e.firstChild) { e.removeChild(e.firstChild); } };
  PM.text = function (parent, x, y, s, size, fill, extra) {
    var a = { x: x, y: y, 'font-size': size || 48, fill: fill || '#fff', 'text-anchor': 'middle',
      'font-family': 'Baloo, "Arial Rounded MT Bold", Arial, sans-serif', 'font-weight': 'bold', text: s }, k;
    if (extra) { for (k in extra) { if (extra.hasOwnProperty(k)) { a[k] = extra[k]; } } }
    return PM.el('text', a, parent);
  };
  /* texto con borde oscuro (estilo dibujos) */
  PM.bigText = function (parent, x, y, s, size, fill) {
    var g = PM.el('g', null, parent);
    PM.text(g, x, y, s, size, '#3a1d00', { stroke: '#3a1d00', 'stroke-width': size / 6, 'stroke-linejoin': 'round' });
    PM.text(g, x, y, s, size, fill || '#ffd23f');
    return g;
  };

  PM.init = function () {
    PM.svg = document.getElementById('stage');
    PM.root = PM.el('g', null, PM.svg);
    window.addEventListener('resize', PM.fit);
    PM.fit();
    initInput();
  };
  PM.fit = function () {
    var w = window.innerWidth, h = window.innerHeight, s = Math.min(w / PM.W, h / PM.H);
    PM.svg.style.width = Math.floor(PM.W * s) + 'px';
    PM.svg.style.height = Math.floor(PM.H * s) + 'px';
    PM.svg.style.marginTop = Math.floor((h - PM.H * s) / 2) + 'px';
  };
  PM.newScene = function () {
    PM.clear(PM.root);
    PM.root.removeAttribute('transform');
    PM.touchButtons = [];
    return PM.root;
  };

  /* ---------- Bucle de animacion ---------- */
  var raf = window.requestAnimationFrame || window.webkitRequestAnimationFrame ||
    function (f) { return setTimeout(function () { f(Date.now()); }, 16); };
  var loopFn = null, lastT = 0, loopId = 0;
  PM.loop = function (fn) {
    loopFn = fn;
    lastT = 0;
    loopId++;
    var my = loopId;
    function step(t) {
      if (my !== loopId || !loopFn) { return; }
      if (!t) { t = Date.now(); }
      var dt = lastT ? (t - lastT) / 1000 : 0;
      if (dt > 0.1) { dt = 0.1; }
      lastT = t;
      loopFn(dt);
      raf(step);
    }
    raf(step);
  };
  PM.stopLoop = function () { loopFn = null; loopId++; };
  PM.rand = function (a, b) { return a + Math.random() * (b - a); };

  /* ---------- Controles: mando (flechas + OK), teclado, raton y toque ---------- */
  var handler = null;
  PM.onKey = function (fn) { handler = fn; };
  PM.press = function (k) {
    PM.unlockAudio();
    if (handler) { handler(k); }
  };
  PM.touchMode = false;
  PM.touchButtons = [];
  function initInput() {
    document.addEventListener('keydown', function (e) {
      var c = e.keyCode, k = null;
      if (c === 37) { k = 'left'; } else if (c === 38) { k = 'up'; } else if (c === 39) { k = 'right'; } else if (c === 40) { k = 'down'; } else if (c === 13 || c === 32) { k = 'ok'; } else if (c === 461 || c === 27 || c === 8) { k = 'back'; }
      if (k) {
        if (e.preventDefault) { e.preventDefault(); }
        if (e.repeat && k === 'ok') { return; }
        PM.press(k);
      }
    });
    document.addEventListener('touchstart', function () {
      if (!PM.touchMode) {
        PM.touchMode = true;
        var i;
        for (i = 0; i < PM.touchButtons.length; i++) { PM.touchButtons[i].style.display = ''; }
      }
    }, true);
  }
  /* Boton en pantalla (para movil/tableta): solo se ve si se ha tocado la pantalla */
  PM.touchButton = function (parent, x, y, r, label, key) {
    var g = PM.el('g', { transform: 'translate(' + x + ',' + y + ')', style: PM.touchMode ? '' : 'display:none' }, parent);
    PM.el('circle', { r: r, fill: 'rgba(255,255,255,0.35)', stroke: '#fff', 'stroke-width': 5 }, g);
    PM.text(g, 0, r * 0.2, label, label.length > 2 ? r * 0.42 : r * 0.62, '#fff');
    function go(e) { if (e.preventDefault) { e.preventDefault(); } PM.press(key); }
    g.addEventListener('touchstart', go);
    g.addEventListener('mousedown', go);
    PM.touchButtons.push(g);
    return g;
  };
  /* Zona clicable (menus): con raton o dedo */
  PM.clickable = function (node, fn) {
    node.style.cursor = 'pointer';
    node.addEventListener('click', function () { PM.unlockAudio(); fn(); });
  };

  /* ---------- Sonido (Web Audio) ---------- */
  var AC = window.AudioContext || window.webkitAudioContext, ctx = null, master = null;
  PM.unlockAudio = function () {
    if (!AC) { return; }
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(ctx.destination);
      if (PM.onAudioReady) { setTimeout(PM.onAudioReady, 0); }
    }
    if (ctx.state === 'suspended' && ctx.resume) { ctx.resume(); }
  };
  PM.audioCtx = function () { return ctx; };
  PM.audioOut = function () { return master; };
  function tone(type, f1, f2, dur, vol, delay) {
    if (!ctx) { return; }
    var t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    if (f2) { o.frequency.exponentialRampToValueAtTime(f2, t + dur); }
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  var noiseBuf = null;
  function noise(dur, vol, fFrom, fTo, delay, q) {
    if (!ctx) { return; }
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0), i;
      for (i = 0; i < d.length; i++) { d[i] = Math.random() * 2 - 1; }
    }
    var t = ctx.currentTime + (delay || 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = 'lowpass';
    f.Q.value = q || 1;
    f.frequency.setValueAtTime(fFrom, t);
    f.frequency.exponentialRampToValueAtTime(fTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(master);
    s.start(t);
    s.stop(t + dur + 0.05);
  }
  PM.sfx = function (name) {
    if (!ctx) { return; }
    if (name === 'boom') { noise(0.9, 1.0, 1800, 60, 0, 2); tone('sine', 120, 35, 0.6, 0.8); }
    else if (name === 'splash') { noise(0.7, 0.5, 4000, 300, 0, 1); tone('sine', 900, 200, 0.25, 0.15); }
    else if (name === 'hit') { noise(0.5, 0.9, 3000, 100, 0, 3); tone('square', 220, 60, 0.35, 0.25); tone('triangle', 660, 990, 0.12, 0.2, 0.05); }
    else if (name === 'coin') { tone('square', 988, 0, 0.08, 0.12); tone('square', 1319, 0, 0.25, 0.12, 0.08); }
    else if (name === 'combo') { tone('triangle', 523, 0, 0.1, 0.25); tone('triangle', 659, 0, 0.1, 0.25, 0.09); tone('triangle', 784, 0, 0.1, 0.25, 0.18); tone('triangle', 1047, 0, 0.3, 0.25, 0.27); }
    else if (name === 'step') { tone('sine', 180 + Math.random() * 40, 120, 0.07, 0.25); }
    else if (name === 'jump') { tone('square', 300, 700, 0.18, 0.12); }
    else if (name === 'tick') { tone('square', 1200, 0, 0.04, 0.08); }
    else if (name === 'move') { tone('triangle', 700, 0, 0.06, 0.15); }
    else if (name === 'select') { tone('triangle', 600, 1200, 0.15, 0.2); }
    else if (name === 'caught') { noise(1.0, 0.7, 800, 120, 0, 4); tone('sawtooth', 400, 90, 0.7, 0.18); }
    else if (name === 'win') { tone('triangle', 523, 0, 0.15, 0.25); tone('triangle', 659, 0, 0.15, 0.25, 0.15); tone('triangle', 784, 0, 0.15, 0.25, 0.3); tone('triangle', 1047, 0, 0.5, 0.3, 0.45); tone('triangle', 784, 0, 0.15, 0.2, 0.62); tone('triangle', 1047, 0, 0.6, 0.3, 0.77); }
    else if (name === 'cannonload') { tone('square', 200, 400, 0.08, 0.06); }
    else if (name === 'hmm') { tone('sine', 140, 110, 0.5, 0.35); tone('sine', 145, 170, 0.35, 0.3, 0.45); }
  };
  /* Ronquido: ruido grave con filtro que sube y baja (dura 'dur' segundos) */
  PM.snore = function (dur, vol) {
    if (!ctx) { return; }
    noise(dur * 0.55, vol || 0.5, 380, 160, 0, 6);
    tone('sawtooth', 70, 55, dur * 0.5, (vol || 0.5) * 0.25);
    noise(dur * 0.4, (vol || 0.5) * 0.35, 1800, 900, dur * 0.55, 1);
  };

  /* ---------- Voz pregrabada (audio/voz/<id>.mp3); si falta, voz del navegador ---------- */
  PM.voiceOn = true;
  var current = null;
  PM.speaking = false;
  /* Solo habla si no esta hablando ya (para frases de animo durante el juego) */
  PM.sayIfFree = function (id, text) { if (!PM.speaking) { PM.say(id, text); } };
  PM.stopVoice = function () {
    if (current) { try { current.pause(); } catch (e0) {} current = null; }
    if (window.speechSynthesis) { window.speechSynthesis.cancel(); }
    PM.speaking = false;
    if (PM.musicDuck) { PM.musicDuck(false); }
  };
  PM.say = function (id, fallbackText, onEnd) {
    if (!PM.voiceOn) {
      /* sin voz: dar tiempo a leer el texto */
      if (onEnd) { setTimeout(onEnd, PM.fastText ? 0 : 1200 + (fallbackText ? fallbackText.length * 55 : 0)); }
      return;
    }
    if (current) { try { current.pause(); } catch (e1) {} current = null; }
    var a = new Audio('audio/voz/' + id + '.mp3?v=' + (PM.VERSION || 1)), done = false;
    PM.speaking = true;
    if (PM.musicDuck) { PM.musicDuck(true); }
    function fin() { if (!done) { done = true; if (current === a) { PM.speaking = false; if (PM.musicDuck) { PM.musicDuck(false); } } if (onEnd) { onEnd(); } } }
    a.onended = fin;
    /* por si la voz no llega a sonar nunca (sin archivo, sin voz del navegador...) */
    setTimeout(function () { if (!done && current === a && (a.paused || a.error)) { fin(); } }, 2500 + (fallbackText ? fallbackText.length * 75 : 0));
    a.onerror = function () {
      if (window.speechSynthesis && fallbackText) {
        var u = new SpeechSynthesisUtterance(fallbackText);
        u.lang = 'en-US';
        u.onend = fin;
        window.speechSynthesis.speak(u);
      } else { fin(); }
    };
    current = a;
    try { a.play(); } catch (e2) { a.onerror(); }
  };
}());
