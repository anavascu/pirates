/* Pirates Mystery - decorados de Coconut Island y The Snoring Cave. ES5. */
var PM = PM || {};
PM.scenes = PM.scenes || {};

(function () {
  var el = function (a, b, c) { return PM.el(a, b, c); };
  var ink = '#2a1200';
  function grad(root, c1, c2) {
    var id = 'g' + Math.floor(Math.random() * 1e9), defs = el('defs', null, root), g = el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0', 'stop-color': c1 }, g);
    el('stop', { offset: '1', 'stop-color': c2 }, g);
    return 'url(#' + id + ')';
  }
  function runner(ups) { return { update: function (t, dt) { var q; for (q = 0; q < ups.length; q++) { ups[q](t, dt); } } }; }
  function monkey(parent, x, y, s) {
    var g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
    el('path', { d: 'M20,20 q40,10 30,-40', fill: 'none', stroke: '#7a4a1e', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
    el('ellipse', { cx: 0, cy: 20, rx: 26, ry: 30, fill: '#9c6b3e', stroke: ink, 'stroke-width': 4 }, g);
    el('circle', { cx: 0, cy: -22, r: 26, fill: '#9c6b3e', stroke: ink, 'stroke-width': 4 }, g);
    el('circle', { cx: -26, cy: -24, r: 10, fill: '#e0b48a', stroke: ink, 'stroke-width': 3 }, g);
    el('circle', { cx: 26, cy: -24, r: 10, fill: '#e0b48a', stroke: ink, 'stroke-width': 3 }, g);
    el('ellipse', { cx: 0, cy: -16, rx: 18, ry: 15, fill: '#e0b48a' }, g);
    el('circle', { cx: -8, cy: -26, r: 4, fill: '#111' }, g);
    el('circle', { cx: 8, cy: -26, r: 4, fill: '#111' }, g);
    el('path', { d: 'M-8,-10 q8,8 16,0', fill: 'none', stroke: ink, 'stroke-width': 3 }, g);
    return g;
  }
  PM.drawMonkey = monkey;

  /* ---------- Coconut Island: playa con selva y el barco anclado ---------- */
  PM.scenes.island = function (root) {
    var ups = [], i;
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: grad(root, '#46c2f5', '#c8f4ff') }, root);
    var sun = el('circle', { cx: 1450, cy: 110, r: 70, fill: '#ffe066', stroke: '#ffb703', 'stroke-width': 8 }, root);
    /* montana con volcan dormido y selva */
    el('path', { d: 'M300,520 Q520,120 760,140 Q980,120 1200,520 Z', fill: '#2d6a4f', stroke: ink, 'stroke-width': 6 }, root);
    el('path', { d: 'M700,150 L730,110 L790,110 L820,150 Z', fill: '#6b4a2e', stroke: ink, 'stroke-width': 5 }, root);
    var smoke = [];
    for (i = 0; i < 3; i++) { smoke.push(el('circle', { r: 20, fill: '#fff', opacity: 0.7 }, root)); }
    ups.push(function (t) { var q; for (q = 0; q < 3; q++) { var k = (t * 0.25 + q / 3) % 1; PM.set(smoke[q], { cx: 760 + Math.sin(k * 6) * 20, cy: 100 - k * 120, r: 16 + k * 26, opacity: 0.7 * (1 - k) }); } });
    el('path', { d: 'M150,520 Q260,380 420,420 Q560,330 700,420 Q860,330 1000,420 Q1150,360 1300,440 Q1420,400 1500,520 Z', fill: '#40916c', stroke: ink, 'stroke-width': 5 }, root);
    /* mar con el barco anclado */
    el('rect', { x: 0, y: 500, width: 1600, height: 120, fill: grad(root, '#1fd1c8', '#0fa3b1') }, root);
    var ship = PM.drawCheeseShip(root, 1350, 560, 0.35);
    ups.push(function (t) { PM.set(ship.g, { transform: 'translate(1350,' + (560 + Math.sin(t * 1.5) * 4) + ') scale(0.35)' }); });
    /* arena */
    el('path', { d: 'M0,600 Q400,570 800,590 T1600,585 L1600,900 L0,900 Z', fill: '#ffe08a', stroke: '#e9b949', 'stroke-width': 6 }, root);
    var foam = el('path', { fill: '#fff', opacity: 0.8 }, root);
    ups.push(function (t) {
      var s = 'M0,600', x;
      for (x = 0; x <= 1600; x += 50) { s += ' L' + x + ',' + (595 + Math.sin(x / 90 + t * 2) * 6); }
      PM.set(foam, { d: s + ' L1600,612 L0,612 Z' });
      sun.setAttribute('r', 70 + Math.sin(t * 2) * 3);
    });
    var palms = [PM.drawPalm(root, 80, 700, 1.4), PM.drawPalm(root, 1520, 720, 1.5), PM.drawPalm(root, 240, 640, 0.9)];
    ups.push(function (t) { var q; for (q = 0; q < palms.length; q++) { PM.set(palms[q].top, { transform: 'translate(16,-160) rotate(' + (Math.sin(t * 1.3 + q) * 6) + ')' }); } });
    /* mono que se balancea en la palmera */
    var mk = monkey(root, 0, 0, 0.8);
    ups.push(function (t) { PM.set(mk, { transform: 'translate(' + (1540 + Math.sin(t * 2) * 20) + ',' + (520 + Math.abs(Math.sin(t * 2)) * 10) + ') rotate(' + (Math.sin(t * 2) * 15) + ') scale(0.8)' }); });
    /* tortuga que pasea */
    var tur = el('g', null, root);
    el('ellipse', { cx: 0, cy: 0, rx: 44, ry: 26, fill: '#52b788', stroke: ink, 'stroke-width': 4 }, tur);
    el('path', { d: 'M-20,-18 l10,18 l-10,16 M10,-22 l8,20 l-8,18', fill: 'none', stroke: '#2d6a4f', 'stroke-width': 4 }, tur);
    el('circle', { cx: 50, cy: -6, r: 14, fill: '#95d5b2', stroke: ink, 'stroke-width': 4 }, tur);
    el('circle', { cx: 55, cy: -10, r: 3, fill: '#111' }, tur);
    ups.push(function (t) { PM.set(tur, { transform: 'translate(' + ((t * 25) % 1800 - 100) + ',' + (850 + Math.sin(t * 6) * 2) + ')' }); });
    /* hoguera y tienda del campamento */
    el('path', { d: 'M1120,720 L1200,600 L1280,720 Z', fill: '#e76f51', stroke: ink, 'stroke-width': 5 }, root);
    el('path', { d: 'M1180,720 L1200,660 L1220,720 Z', fill: '#6b3e1f' }, root);
    return runner(ups);
  };

  /* ---------- Selva con cascada ---------- */
  PM.scenes.jungle = function (root) {
    var ups = [], i;
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: grad(root, '#74c69d', '#1b4332') }, root);
    /* cascada */
    el('path', { d: 'M1050,0 L1350,0 L1380,560 L1020,560 Z', fill: '#6c757d', stroke: ink, 'stroke-width': 6 }, root);
    var fall = el('g', null, root), lines = [];
    el('rect', { x: 1110, y: 0, width: 180, height: 580, fill: '#90e0ef' }, fall);
    for (i = 0; i < 8; i++) { lines.push(el('line', { x1: 1120 + i * 22, x2: 1120 + i * 22, stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 }, fall)); }
    ups.push(function (t) { var q; for (q = 0; q < lines.length; q++) { var y = ((t * 400 + q * 97) % 620) - 40; PM.set(lines[q], { y1: y, y2: y + 60 }); } });
    el('ellipse', { cx: 1200, cy: 600, rx: 260, ry: 60, fill: '#48cae4', stroke: ink, 'stroke-width': 5 }, root);
    /* arboles y lianas */
    var cols = ['#2d6a4f', '#40916c', '#1b4332'];
    for (i = 0; i < 6; i++) {
      var tx = i * 200 - 40;
      el('rect', { x: tx + 60, y: 200, width: 40, height: 520, fill: '#6b4a2e', stroke: ink, 'stroke-width': 4 }, root);
      el('circle', { cx: tx + 80, cy: 180, r: 120, fill: cols[i % 3], stroke: ink, 'stroke-width': 5 }, root);
    }
    var vines = [];
    for (i = 0; i < 5; i++) { vines.push(el('path', { fill: 'none', stroke: '#52b788', 'stroke-width': 8, 'stroke-linecap': 'round' }, root)); }
    ups.push(function (t) {
      var q;
      for (q = 0; q < vines.length; q++) {
        var x = 120 + q * 210, sw = Math.sin(t * 1.5 + q) * 25;
        PM.set(vines[q], { d: 'M' + x + ',0 Q' + (x + sw) + ',150 ' + (x + sw * 1.6) + ',' + (260 + q * 20) });
      }
    });
    /* suelo con flores */
    el('rect', { x: 0, y: 720, width: 1600, height: 180, fill: '#2d6a4f', stroke: ink, 'stroke-width': 6 }, root);
    var fc = ['#ff5d8f', '#ffd23f', '#ff9f1c', '#c77dff'];
    for (i = 0; i < 12; i++) {
      var fg = el('g', { transform: 'translate(' + (60 + i * 130) + ',' + (760 + (i % 3) * 40) + ')' }, root), p;
      for (p = 0; p < 5; p++) { el('circle', { cx: Math.cos(p * 1.256) * 12, cy: Math.sin(p * 1.256) * 12, r: 9, fill: fc[i % 4] }, fg); }
      el('circle', { r: 7, fill: '#fff3b0' }, fg);
    }
    /* mariposas */
    var bf = [];
    for (i = 0; i < 4; i++) {
      var b = el('g', null, root);
      el('path', { d: 'M0,0 q-20,-20 -24,0 q4,16 24,0 q20,-20 24,0 q-4,16 -24,0', fill: fc[i], stroke: ink, 'stroke-width': 2 }, b);
      bf.push(b);
    }
    ups.push(function (t) { var q; for (q = 0; q < bf.length; q++) { PM.set(bf[q], { transform: 'translate(' + (200 + q * 330 + Math.sin(t * 0.7 + q) * 120) + ',' + (380 + Math.sin(t * 1.3 + q * 2) * 90) + ') scale(' + (1 + Math.sin(t * 14 + q) * 0.4) + ',1)' }); } });
    var mk = monkey(root, 0, 0, 0.7);
    ups.push(function (t) { PM.set(mk, { transform: 'translate(' + (520 + Math.sin(t * 1.5) * 40) + ',' + (300 + Math.abs(Math.sin(t * 3)) * 15) + ') scale(0.7)' }); });
    return runner(ups);
  };

  /* ---------- Dentro de The Snoring Cave ---------- */
  PM.scenes.cave = function (root, opts) {
    var ups = [], i;
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: grad(root, '#2a1b52', '#0f3b4a') }, root);
    for (i = 0; i < 14; i++) {
      var sx = i * 120 + 20, sh = 60 + (i * 37) % 90;
      el('path', { d: 'M' + sx + ',0 L' + (sx + 70) + ',0 L' + (sx + 35) + ',' + sh + ' Z', fill: '#3b2c66', stroke: '#1d1238', 'stroke-width': 5 }, root);
    }
    var cr = [], cp = [[150, 640, 1], [1450, 620, 1.2], [420, 330, 0.7], [1180, 310, 0.8], [90, 330, 0.9], [1520, 300, 0.8], [800, 250, 0.6]];
    for (i = 0; i < cp.length; i++) {
      var cg = el('g', { transform: 'translate(' + cp[i][0] + ',' + cp[i][1] + ') scale(' + cp[i][2] + ')' }, root);
      var gl = el('circle', { r: 90, fill: '#6ee7ff', opacity: 0.25 }, cg);
      el('path', { d: 'M-40,0 L-25,-110 L-5,0 Z M-10,0 L10,-150 L30,0 Z M25,0 L45,-90 L60,0 Z', fill: ['#6ee7ff', '#ff7ad9', '#b4ff7a'][i % 3], stroke: '#1d1238', 'stroke-width': 5, 'stroke-linejoin': 'round' }, cg);
      cr.push(gl);
    }
    ups.push(function (t) { var q; for (q = 0; q < cr.length; q++) { cr[q].setAttribute('opacity', 0.15 + (Math.sin(t * 1.8 + q) + 1) * 0.15); } });
    /* el ronquido: "Zzz" que sale de la oscuridad */
    var zz = el('g', null, root), zt = 0;
    ups.push(function (t, dt) {
      zt -= dt;
      if (zt <= 0) { zt = 2.2; PM.popText(zz, 800 + PM.rand(-300, 300), 300, 'Zzz', 46, '#cfe8ff'); if (PM.snore && !(opts && opts.quiet)) { PM.snore(1.6, 0.25); } }
    });
    /* lago subterraneo */
    el('ellipse', { cx: 800, cy: 760, rx: 700, ry: 120, fill: '#1f6f8b', stroke: '#1d1238', 'stroke-width': 6 }, root);
    var rip = [];
    for (i = 0; i < 3; i++) { rip.push(el('ellipse', { cx: 800, cy: 760, rx: 10, ry: 4, fill: 'none', stroke: '#9be7ff', 'stroke-width': 4 }, root)); }
    ups.push(function (t) { var q; for (q = 0; q < 3; q++) { var k = (t * 0.4 + q / 3) % 1; PM.set(rip[q], { cx: 500 + q * 300, rx: 20 + k * 120, ry: 6 + k * 24, opacity: 1 - k }); } });
    el('path', { d: 'M0,700 Q200,660 360,700 L360,900 L0,900 Z M1240,700 Q1400,660 1600,700 L1600,900 L1240,900 Z', fill: '#6b4a2b', stroke: '#2a1a0c', 'stroke-width': 6 }, root);
    /* luciernagas */
    var fl = [];
    for (i = 0; i < 9; i++) { fl.push(el('circle', { r: 6, fill: '#fff68f' }, root)); }
    ups.push(function (t) { var q; for (q = 0; q < fl.length; q++) { PM.set(fl[q], { cx: 150 + q * 160 + Math.sin(t * 0.7 + q * 2.1) * 60, cy: 420 + Math.sin(t * 0.9 + q) * 120, opacity: 0.4 + (Math.sin(t * 4 + q) + 1) * 0.3 }); } });
    return runner(ups);
  };

  /* ---------- La sala del tesoro ---------- */
  PM.scenes.treasure = function (root) {
    var ups = [], i;
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: grad(root, '#3c1f5c', '#14213d') }, root);
    var rays = el('g', { transform: 'translate(800,560)' }, root);
    for (i = 0; i < 12; i++) { el('path', { d: 'M0,0 L-40,-700 L40,-700 Z', fill: '#ffd23f', opacity: 0.12, transform: 'rotate(' + (i * 30) + ')' }, rays); }
    ups.push(function (t) { PM.set(rays, { transform: 'translate(800,560) rotate(' + (t * 10) + ')' }); });
    /* montones de oro */
    var piles = [[250, 760, 1.2], [1350, 770, 1.3], [520, 820, 0.8], [1100, 830, 0.9]];
    for (i = 0; i < piles.length; i++) {
      var pg = el('g', { transform: 'translate(' + piles[i][0] + ',' + piles[i][1] + ') scale(' + piles[i][2] + ')' }, root), k;
      el('path', { d: 'M-160,40 Q0,-120 160,40 Z', fill: '#ffd23f', stroke: '#a86b00', 'stroke-width': 6 }, pg);
      for (k = 0; k < 7; k++) { PM.drawCoin(pg, -100 + k * 33, 10 - Math.sin(k / 6 * Math.PI) * 60, 16); }
      el('path', { d: 'M-40,-30 l14,-28 l14,28 z', fill: '#ff5dd6', stroke: '#5b0b4a', 'stroke-width': 4 }, pg);
    }
    el('rect', { x: 0, y: 840, width: 1600, height: 60, fill: '#4a3a2a' }, root);
    var sp = [];
    for (i = 0; i < 16; i++) { sp.push(el('path', { d: 'M0,-12 L4,0 L0,12 L-4,0 Z M-12,0 L0,4 L12,0 L0,-4 Z', fill: '#fff', transform: 'translate(' + ((i * 211) % 1600) + ',' + (300 + (i * 97) % 500) + ')' }, root)); }
    ups.push(function (t) { var q; for (q = 0; q < sp.length; q++) { sp[q].setAttribute('opacity', Math.max(0, Math.sin(t * 3 + q * 1.7))); } });
    return runner(ups);
  };

  /* Cofre del tesoro. open: 0 (cerrado) .. 1 (abierto) */
  PM.drawChest = function (parent, x, y, s) {
    var g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
    var glow = el('circle', { cx: 0, cy: -80, r: 10, fill: '#ffe066', opacity: 0 }, g);
    el('rect', { x: -150, y: -110, width: 300, height: 130, rx: 14, fill: '#a0522d', stroke: ink, 'stroke-width': 8 }, g);
    el('rect', { x: -150, y: -70, width: 300, height: 20, fill: '#ffd23f', stroke: ink, 'stroke-width': 4 }, g);
    var lid = el('g', null, g);
    el('path', { d: 'M-150,-110 Q0,-230 150,-110 Z', fill: '#b8653a', stroke: ink, 'stroke-width': 8 }, lid);
    el('rect', { x: -22, y: -135, width: 44, height: 50, rx: 6, fill: '#ffd23f', stroke: ink, 'stroke-width': 5 }, lid);
    return {
      g: g,
      open: function (k) {
        PM.set(lid, { transform: 'translate(0,' + (-k * 40) + ') rotate(' + (-k * 35) + ',-150,-110)' });
        PM.set(glow, { r: 10 + k * 260, opacity: k * 0.6 });
      }
    };
  };
}());
