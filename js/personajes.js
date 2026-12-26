/* Pirates Mystery - capitan, barcos y objetos dibujados con codigo. ES5. */
var PM = PM || {};

/* Cabeza de Captain Cheesy Toes (para los bocadillos) */
PM.drawCaptainHead = function (parent, x, y, s) {
  var el = PM.el, ink = '#3a1d00', g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + (s || 1) + ')' }, parent);
  /* barba rizada */
  el('path', { d: 'M-70,0 Q-95,60 -60,95 Q-40,130 0,120 Q40,130 60,95 Q95,60 70,0 Z', fill: '#c0642a', stroke: ink, 'stroke-width': 5 }, g);
  el('circle', { cx: -55, cy: 80, r: 18, fill: '#c0642a', stroke: ink, 'stroke-width': 4 }, g);
  el('circle', { cx: 55, cy: 80, r: 18, fill: '#c0642a', stroke: ink, 'stroke-width': 4 }, g);
  el('circle', { cx: 0, cy: 112, r: 20, fill: '#c0642a', stroke: ink, 'stroke-width': 4 }, g);
  /* cara */
  el('ellipse', { cx: 0, cy: 0, rx: 66, ry: 64, fill: '#f0b48a', stroke: ink, 'stroke-width': 5 }, g);
  el('circle', { cx: -40, cy: 22, r: 12, fill: '#ff7f7f', opacity: 0.6 }, g);
  el('circle', { cx: 40, cy: 22, r: 12, fill: '#ff7f7f', opacity: 0.6 }, g);
  /* ojo y parche */
  el('ellipse', { cx: 24, cy: -8, rx: 13, ry: 15, fill: '#fff', stroke: ink, 'stroke-width': 4 }, g);
  el('circle', { cx: 26, cy: -5, r: 7, fill: '#111' }, g);
  el('line', { x1: -66, y1: -32, x2: 60, y2: -42, stroke: '#111', 'stroke-width': 5 }, g);
  el('ellipse', { cx: -24, cy: -6, rx: 17, ry: 15, fill: '#111' }, g);
  /* nariz roja enorme */
  el('circle', { cx: 0, cy: 18, r: 17, fill: '#e8624a', stroke: ink, 'stroke-width': 4 }, g);
  /* bigote */
  el('path', { d: 'M0,34 Q-30,22 -58,40 Q-30,46 0,40 Q30,46 58,40 Q30,22 0,34 Z', fill: '#8a3f14', stroke: ink, 'stroke-width': 4 }, g);
  /* sonrisa */
  el('path', { d: 'M-22,52 Q0,72 22,52', fill: 'none', stroke: ink, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
  /* sombrero de tres picos con una cuna de queso */
  el('path', { d: 'M-100,-40 Q-60,-70 0,-62 Q60,-70 100,-40 Q70,-120 0,-125 Q-70,-120 -100,-40 Z', fill: '#2b2b38', stroke: ink, 'stroke-width': 5 }, g);
  el('path', { d: 'M-95,-45 Q0,-72 95,-45', fill: 'none', stroke: '#ffd23f', 'stroke-width': 7 }, g);
  el('path', { d: 'M-24,-82 L26,-100 L26,-78 Z', fill: '#ffd23f', stroke: ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
  el('circle', { cx: 12, cy: -86, r: 4, fill: '#e0a800' }, g);
  return g;
};

/* Bocadillo del capitan o del narrador, abajo a la izquierda. Se quita solo. */
PM.bubble = function (parent, who, text, secs) {
  var g = PM.el('g', { transform: 'translate(0,0)' }, parent);
  if (who === 'captain') {
    PM.el('rect', { x: 150, y: 770, width: 760, height: 100, rx: 30, fill: '#fffbe8', stroke: '#3a1d00', 'stroke-width': 6 }, g);
    PM.drawCaptainHead(g, 95, 800, 0.75);
    PM.text(g, 530, 835, text, 40, '#3a1d00');
  } else {
    PM.el('rect', { x: 200, y: 780, width: 1200, height: 90, rx: 30, fill: 'rgba(20,10,40,0.75)', stroke: '#ffd23f', 'stroke-width': 5 }, g);
    PM.text(g, 800, 840, text, 40, '#fff');
  }
  setTimeout(function () { if (g.parentNode) { g.parentNode.removeChild(g); } }, (secs || 2.5) * 1000);
  return g;
};

/* Barco rival (pirata rival): vela morada con una aleta de tiburon */
PM.drawRivalShip = function (parent, color) {
  var el = PM.el, ink = '#2a1200', g = el('g', null, parent);
  el('rect', { x: -8, y: -260, width: 16, height: 250, fill: '#6b3e1f', stroke: ink, 'stroke-width': 4 }, g);
  var sail = el('path', { d: 'M-110,-240 Q0,-270 110,-240 Q120,-150 110,-70 Q0,-95 -110,-70 Q-120,-150 -110,-240 Z', fill: color || '#5b2a86', stroke: ink, 'stroke-width': 5 }, g);
  el('path', { d: 'M-40,-120 Q0,-215 45,-120 Z', fill: '#e6e6f0', stroke: ink, 'stroke-width': 4 }, g);
  el('path', { d: 'M8,-260 L70,-245 L8,-228 Z', fill: '#111', stroke: ink, 'stroke-width': 3 }, g);
  el('path', { d: 'M-170,-40 L170,-40 L135,40 L-135,40 Z', fill: '#7a3b1b', stroke: ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
  el('rect', { x: -168, y: -52, width: 336, height: 14, fill: '#9b5a2e', stroke: ink, 'stroke-width': 4 }, g);
  el('circle', { cx: -80, cy: 0, r: 13, fill: '#2a1200' }, g);
  el('circle', { cx: 0, cy: 0, r: 13, fill: '#2a1200' }, g);
  el('circle', { cx: 80, cy: 0, r: 13, fill: '#2a1200' }, g);
  /* pirata rival asomado (gracioso, no da miedo) */
  var p = el('g', { transform: 'translate(-110,-60)' }, g);
  el('circle', { cx: 0, cy: -20, r: 26, fill: '#e9b38a', stroke: ink, 'stroke-width': 4 }, p);
  el('path', { d: 'M-28,-30 Q0,-62 28,-30 Z', fill: '#c0392b', stroke: ink, 'stroke-width': 4 }, p);
  el('circle', { cx: -9, cy: -20, r: 5, fill: '#111' }, p);
  el('circle', { cx: 9, cy: -20, r: 5, fill: '#111' }, p);
  el('path', { d: 'M-10,-5 Q0,2 10,-5', fill: 'none', stroke: ink, 'stroke-width': 3 }, p);
  return { g: g, sail: sail, pirate: p };
};

PM.drawGull = function (parent) {
  var g = PM.el('g', null, parent);
  PM.el('path', { d: 'M-45,0 Q-22,-28 0,0 Q22,-28 45,0', fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
  PM.el('path', { d: 'M-45,0 Q-22,-28 0,0 Q22,-28 45,0', fill: 'none', stroke: '#3a1d00', 'stroke-width': 3 }, g);
  PM.el('circle', { cx: 0, cy: 2, r: 9, fill: '#fff', stroke: '#3a1d00', 'stroke-width': 3 }, g);
  PM.el('path', { d: 'M6,2 L18,6 L6,8 Z', fill: '#ff9f1c' }, g);
  return g;
};

PM.drawCoin = function (parent, x, y, r) {
  var g = PM.el('g', { transform: 'translate(' + x + ',' + y + ')' }, parent);
  PM.el('circle', { r: r, fill: '#ffd23f', stroke: '#a86b00', 'stroke-width': Math.max(2, r / 5) }, g);
  PM.el('circle', { r: r * 0.6, fill: 'none', stroke: '#e0a800', 'stroke-width': Math.max(2, r / 7) }, g);
  return g;
};

/* Texto que sube y desaparece (puntos, combos) */
PM.popText = function (parent, x, y, s, size, color) {
  var g = PM.bigText(parent, x, y, s, size || 60, color), t0 = Date.now();
  function up() {
    var k = (Date.now() - t0) / 900;
    if (k >= 1) { if (g.parentNode) { g.parentNode.removeChild(g); } return; }
    PM.set(g, { transform: 'translate(0,' + (-90 * k) + ')', opacity: 1 - k * k });
    setTimeout(up, 30);
  }
  up();
};

/* Cuenta atras grande: 3, 2, 1, GO! */
PM.countdown = function (parent, onDone) {
  var n = 3, g = PM.el('g', null, parent);
  function show() {
    PM.clear(g);
    PM.bigText(g, 800, 500, n > 0 ? String(n) : 'GO!', 220, n > 0 ? '#fff' : '#ffd23f');
    PM.sfx(n > 0 ? 'tick' : 'select');
    if (n === 0) { setTimeout(function () { if (g.parentNode) { g.parentNode.removeChild(g); } onDone(); }, 500); return; }
    n--;
    setTimeout(show, 650);
  }
  show();
};

/* Captain Cheesy Toes de cuerpo entero, con los pies descalzos (y apestosos). Pies en (x, y). */
PM.drawCaptain = function (parent, x, y, s) {
  var el = PM.el, ink = '#3a1d00', g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + (s || 1) + ')' }, parent);
  var stink = el('g', { opacity: 0.7 }, g);
  el('path', { d: 'M-60,-20 q-15,-25 0,-50 q15,-25 0,-50', fill: 'none', stroke: '#8bc34a', 'stroke-width': 9, 'stroke-linecap': 'round' }, stink);
  el('path', { d: 'M60,-20 q15,-25 0,-50 q-15,-25 0,-50', fill: 'none', stroke: '#8bc34a', 'stroke-width': 9, 'stroke-linecap': 'round' }, stink);
  var body = el('g', null, g);
  el('rect', { x: -55, y: -95, width: 40, height: 80, rx: 12, fill: '#2d3561', stroke: ink, 'stroke-width': 5 }, body);
  el('rect', { x: 15, y: -95, width: 40, height: 80, rx: 12, fill: '#2d3561', stroke: ink, 'stroke-width': 5 }, body);
  /* pies descalzos con dedos */
  el('ellipse', { cx: -45, cy: -8, rx: 34, ry: 14, fill: '#f0b48a', stroke: ink, 'stroke-width': 5 }, body);
  el('ellipse', { cx: 45, cy: -8, rx: 34, ry: 14, fill: '#f0b48a', stroke: ink, 'stroke-width': 5 }, body);
  var i;
  for (i = 0; i < 4; i++) {
    el('circle', { cx: -72 + i * 9, cy: -16, r: 6, fill: '#f0b48a', stroke: ink, 'stroke-width': 3 }, body);
    el('circle', { cx: 45 + i * 9, cy: -16, r: 6, fill: '#f0b48a', stroke: ink, 'stroke-width': 3 }, body);
  }
  /* barrigon con casaca roja */
  var arms = el('g', null, body);
  el('rect', { x: -112, y: -235, width: 36, height: 110, rx: 18, fill: '#c1121f', stroke: ink, 'stroke-width': 5, transform: 'rotate(15,-94,-230)' }, arms);
  el('rect', { x: 76, y: -235, width: 36, height: 110, rx: 18, fill: '#c1121f', stroke: ink, 'stroke-width': 5, transform: 'rotate(-15,94,-230)' }, arms);
  el('ellipse', { cx: 0, cy: -165, rx: 95, ry: 92, fill: '#c1121f', stroke: ink, 'stroke-width': 6 }, body);
  el('path', { d: 'M-30,-250 L0,-120 L30,-250 Z', fill: '#fffbe8', stroke: ink, 'stroke-width': 4 }, body);
  el('rect', { x: -96, y: -120, width: 192, height: 24, fill: '#3a1d00' }, body);
  el('rect', { x: -16, y: -124, width: 32, height: 32, rx: 4, fill: '#ffd23f', stroke: ink, 'stroke-width': 4 }, body);
  for (i = 0; i < 3; i++) {
    el('circle', { cx: -48, cy: -215 + i * 32, r: 8, fill: '#ffd23f', stroke: ink, 'stroke-width': 3 }, body);
    el('circle', { cx: 48, cy: -215 + i * 32, r: 8, fill: '#ffd23f', stroke: ink, 'stroke-width': 3 }, body);
  }
  var head = el('g', null, body);
  PM.drawCaptainHead(head, 0, -300, 0.95);
  return { g: g, body: body, stink: stink, arms: arms };
};

/* Crackers, el loro (verde y rojo). Patas en (x, y). */
PM.drawParrot = function (parent, x, y, s) {
  var el = PM.el, ink = '#2a1200', g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + (s || 1) + ')' }, parent);
  var b = el('g', null, g);
  el('path', { d: 'M-10,-30 L-40,40 L-20,42 L0,-20 Z', fill: '#1e88e5', stroke: ink, 'stroke-width': 4 }, b);
  el('ellipse', { cx: 0, cy: -55, rx: 30, ry: 42, fill: '#2ecc40', stroke: ink, 'stroke-width': 5 }, b);
  el('path', { d: 'M5,-75 Q40,-55 20,-20 Q0,-40 5,-75 Z', fill: '#e53935', stroke: ink, 'stroke-width': 4 }, b);
  el('circle', { cx: 2, cy: -100, r: 26, fill: '#2ecc40', stroke: ink, 'stroke-width': 5 }, b);
  el('path', { d: 'M-6,-125 q-6,-18 6,-26 M4,-124 q2,-20 16,-22', fill: 'none', stroke: '#e53935', 'stroke-width': 7, 'stroke-linecap': 'round' }, b);
  el('circle', { cx: -6, cy: -106, r: 9, fill: '#fff', stroke: ink, 'stroke-width': 3 }, b);
  el('circle', { cx: -8, cy: -105, r: 4, fill: '#111' }, b);
  var beak = el('path', { d: 'M-22,-100 Q-44,-96 -36,-78 Q-30,-88 -18,-88 Z', fill: '#ffc107', stroke: ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, b);
  el('path', { d: 'M-8,-14 v14 M8,-14 v14', stroke: '#ff9800', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  return { g: g, body: b, beak: beak };
};

/* Bocadillo de comic que sale y se va (p. ej. el loro: "Squawk!") */
PM.speech = function (parent, x, y, s, secs) {
  var g = PM.el('g', { transform: 'translate(' + x + ',' + y + ')' }, parent);
  var w = 30 + s.length * 22;
  PM.el('path', { d: 'M' + (-w / 2) + ',-70 h' + w + ' q20,0 20,20 v30 q0,20 -20,20 h-' + (w / 2 - 20) + ' l-20,25 l0,-25 h-' + (w / 2 - 20) + ' q-20,0 -20,-20 v-30 q0,-20 20,-20 z', fill: '#fff', stroke: '#3a1d00', 'stroke-width': 5 }, g);
  PM.text(g, 0, -32, s, 38, '#3a1d00');
  setTimeout(function () { if (g.parentNode) { g.parentNode.removeChild(g); } }, (secs || 1.5) * 1000);
  return g;
};

/* Palmera (para islas). Base en (x, y). */
PM.drawPalm = function (parent, x, y, s) {
  var el = PM.el, ink = '#2a1200', g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + (s || 1) + ')' }, parent);
  el('path', { d: 'M-8,0 Q-20,-80 10,-160 L22,-158 Q-4,-80 10,0 Z', fill: '#a0632b', stroke: ink, 'stroke-width': 4 }, g);
  var top = el('g', { transform: 'translate(16,-160)' }, g), a;
  for (a = 0; a < 5; a++) {
    el('path', { d: 'M0,0 Q50,-30 95,10 Q50,-8 0,0 Z', fill: a % 2 ? '#2ecc71' : '#27ae60', stroke: ink, 'stroke-width': 4, transform: 'rotate(' + (a * 72 - 20) + ')' }, top);
  }
  el('circle', { cx: 4, cy: 8, r: 10, fill: '#7a4a1e', stroke: ink, 'stroke-width': 3 }, top);
  el('circle', { cx: 20, cy: 6, r: 10, fill: '#7a4a1e', stroke: ink, 'stroke-width': 3 }, top);
  return { g: g, top: top };
};
