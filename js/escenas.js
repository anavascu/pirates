/* Pirates Mystery - decorados animados de la historia (playa, puerto, cubierta, camarote). ES5.
   Cada funcion dibuja en 'root' y devuelve { update(t, dt), ... } para animar. */
var PM = PM || {};
PM.scenes = {};

(function () {
  var el = function (a, b, c) { return PM.el(a, b, c); };
  var ink = '#2a1200';

  function grad(root, id, c1, c2) {
    var defs = el('defs', null, root), g = el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: '0', 'stop-color': c1 }, g);
    el('stop', { offset: '1', 'stop-color': c2 }, g);
    return 'url(#' + id + ')';
  }
  function cloud(parent, x, y, s) {
    var c = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
    el('ellipse', { cx: 0, cy: 0, rx: 90, ry: 34, fill: '#fff' }, c);
    el('ellipse', { cx: -40, cy: -22, rx: 50, ry: 34, fill: '#fff' }, c);
    el('ellipse', { cx: 35, cy: -28, rx: 55, ry: 40, fill: '#fff' }, c);
    return c;
  }
  /* cielo de dia con sol y nubes que se mueven */
  function daySky(root, ups, horizon) {
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: grad(root, 'sky' + Math.floor(Math.random() * 1e6), '#46c2f5', '#c8f4ff') }, root);
    var sun = el('g', { transform: 'translate(1420,120)' }, root), i;
    for (i = 0; i < 12; i++) { el('rect', { x: -6, y: -118, width: 12, height: 34, rx: 6, fill: '#ffd23f', transform: 'rotate(' + (i * 30) + ')' }, sun); }
    el('circle', { r: 70, fill: '#ffe066', stroke: '#ffb703', 'stroke-width': 8 }, sun);
    el('path', { d: 'M-25,10 Q0,35 25,10', fill: 'none', stroke: '#e85d04', 'stroke-width': 6, 'stroke-linecap': 'round' }, sun);
    el('circle', { cx: -22, cy: -12, r: 6, fill: '#e85d04' }, sun);
    el('circle', { cx: 22, cy: -12, r: 6, fill: '#e85d04' }, sun);
    var cl = [];
    for (i = 0; i < 4; i++) { cl.push({ g: cloud(root, 0, 0, 0.7 + (i % 2) * 0.3), x: i * 420, y: 90 + (i % 2) * 90, v: 10 + i * 4 }); }
    ups.push(function (t, dt) {
      var q;
      PM.set(sun, { transform: 'translate(1420,120) rotate(' + (t * 8) + ')' });
      for (q = 0; q < cl.length; q++) {
        cl[q].x += cl[q].v * dt;
        if (cl[q].x > 1750) { cl[q].x = -160; }
        PM.set(cl[q].g, { transform: 'translate(' + cl[q].x + ',' + cl[q].y + ') scale(' + (0.7 + (q % 2) * 0.3) + ')' });
      }
    });
    gulls(root, ups, 4, horizon - 220);
  }
  function gulls(root, ups, n, y0) {
    var b = [], i;
    for (i = 0; i < n; i++) { b.push({ n: el('path', { d: 'M-16,0 Q-8,-10 0,0 Q8,-10 16,0', fill: 'none', stroke: '#2b4c6f', 'stroke-width': 4, 'stroke-linecap': 'round' }, root), x: i * 70, y: y0 + (i % 2) * 35 }); }
    ups.push(function (t) {
      var q, f = 1 + Math.sin(t * 8) * 0.35;
      for (q = 0; q < b.length; q++) { PM.set(b[q].n, { transform: 'translate(' + ((b[q].x + t * 50) % 1900 - 150) + ',' + (b[q].y + Math.sin(t * 2 + q) * 12) + ') scale(1,' + f + ')' }); }
    });
  }
  function sea(root, ups, y, h, c1, c2) {
    el('rect', { x: 0, y: y, width: 1600, height: h, fill: grad(root, 'sea' + Math.floor(Math.random() * 1e6), c1 || '#1fd1c8', c2 || '#0a7f9c') }, root);
    var w = el('path', { fill: '#5ff0e0', opacity: 0.7 }, root);
    var sp = [], i;
    for (i = 0; i < 10; i++) { sp.push(el('path', { d: 'M0,-8 L3,0 L0,8 L-3,0 Z M-8,0 L0,3 L8,0 L0,-3 Z', fill: '#fff', transform: 'translate(' + ((i * 173) % 1600) + ',' + (y + 20 + (i * 37) % Math.max(20, h - 40)) + ')' }, root)); }
    ups.push(function (t) {
      var s = 'M0,' + (y + 18) + ' L0,' + y, x, q;
      for (x = 0; x <= 1600; x += 40) { s += ' L' + x + ',' + (y + Math.sin(x / 60 + t * 1.8) * 7); }
      PM.set(w, { d: s + ' L1600,' + (y + 18) + ' Z' });
      for (q = 0; q < sp.length; q++) { sp[q].setAttribute('opacity', Math.max(0, Math.sin(t * 2.4 + q * 1.9))); }
    });
  }

  /* The Stinky Cheese (de lado). Base del casco en (x, y). */
  PM.drawCheeseShip = function (parent, x, y, s) {
    var g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + (s || 1) + ')' }, parent);
    el('rect', { x: -8, y: -420, width: 16, height: 400, fill: '#6b3e1f', stroke: ink, 'stroke-width': 4 }, g);
    var sail = el('path', { d: 'M8,-400 Q190,-340 175,-170 Q100,-120 8,-140 Z', fill: '#fffbe8', stroke: ink, 'stroke-width': 6 }, g);
    el('path', { d: 'M50,-320 L140,-275 L50,-230 Z', fill: '#ffd23f', stroke: ink, 'stroke-width': 5 }, g);
    el('circle', { cx: 80, cy: -276, r: 8, fill: '#e0a800' }, g);
    el('path', { d: 'M-8,-380 Q-150,-320 -140,-200 Q-80,-170 -8,-180 Z', fill: '#fffbe8', stroke: ink, 'stroke-width': 6 }, g);
    el('path', { d: 'M8,-420 L80,-440 L8,-455 Z', fill: '#ffd23f', stroke: ink, 'stroke-width': 4 }, g);
    el('path', { d: 'M-300,-90 L300,-30 L250,60 L-270,60 Z', fill: '#ffcf33', stroke: ink, 'stroke-width': 8, 'stroke-linejoin': 'round' }, g);
    var holes = [[-190, -20, 26], [-70, 5, 20], [50, 0, 30], [170, 20, 22], [-150, 35, 14], [100, 40, 15]], i;
    for (i = 0; i < holes.length; i++) { el('ellipse', { cx: holes[i][0], cy: holes[i][1], rx: holes[i][2], ry: holes[i][2] * 0.75, fill: '#e0a800', stroke: '#b07f00', 'stroke-width': 4 }, g); }
    var stink = el('g', { opacity: 0.6 }, g);
    el('path', { d: 'M230,-60 q20,-30 0,-60 q-20,-30 0,-60', fill: 'none', stroke: '#8bc34a', 'stroke-width': 9, 'stroke-linecap': 'round' }, stink);
    el('path', { d: 'M-230,-90 q20,-30 0,-60 q-20,-30 0,-60', fill: 'none', stroke: '#8bc34a', 'stroke-width': 9, 'stroke-linecap': 'round' }, stink);
    return { g: g, sail: sail, stink: stink };
  };

  /* ---------- Playa ---------- */
  PM.scenes.beach = function (root) {
    var ups = [];
    daySky(root, ups, 420);
    sea(root, ups, 380, 160);
    el('path', { d: 'M0,520 Q400,470 800,500 T1600,490 L1600,900 L0,900 Z', fill: '#ffe08a', stroke: '#e9b949', 'stroke-width': 6 }, root);
    var foam = el('path', { fill: '#fff', opacity: 0.8 }, root);
    ups.push(function (t) {
      var s = 'M0,505', x;
      for (x = 0; x <= 1600; x += 50) { s += ' L' + x + ',' + (500 + Math.sin(x / 90 + t * 2) * 6 + Math.sin(t * 0.8) * 8); }
      PM.set(foam, { d: s + ' L1600,520 L0,520 Z' });
    });
    var palms = [PM.drawPalm(root, 90, 640, 1.3), PM.drawPalm(root, 1500, 660, 1.5), PM.drawPalm(root, 1380, 600, 0.9)];
    ups.push(function (t) { var q; for (q = 0; q < palms.length; q++) { PM.set(palms[q].top, { transform: 'translate(16,-160) rotate(' + (Math.sin(t * 1.3 + q) * 6) + ')' }); } });
    /* conchas, cubo y pala, estrella de mar */
    el('path', { d: 'M300,800 q20,-40 40,0 z', fill: '#ffafcc', stroke: ink, 'stroke-width': 4 }, root);
    el('path', { d: 'M1150,830 l12,-30 l12,30 l30,2 l-24,18 l10,30 l-28,-18 l-28,18 l10,-30 l-24,-18 z', fill: '#ff8c42', stroke: ink, 'stroke-width': 4 }, root);
    el('path', { d: 'M1240,720 l70,0 l-10,70 l-50,0 z', fill: '#e63946', stroke: ink, 'stroke-width': 5 }, root);
    el('path', { d: 'M1245,720 q30,-40 60,0', fill: 'none', stroke: ink, 'stroke-width': 4 }, root);
    /* cangrejo que va de lado */
    var crab = el('g', null, root);
    el('ellipse', { cx: 0, cy: 0, rx: 34, ry: 22, fill: '#ff5d5d', stroke: ink, 'stroke-width': 4 }, crab);
    el('path', { d: 'M-30,-10 l-22,-22 m10,-6 l-12,6 M30,-10 l22,-22 m-10,-6 l12,6', stroke: ink, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, crab);
    el('circle', { cx: -10, cy: -26, r: 7, fill: '#fff', stroke: ink, 'stroke-width': 3 }, crab);
    el('circle', { cx: 10, cy: -26, r: 7, fill: '#fff', stroke: ink, 'stroke-width': 3 }, crab);
    el('circle', { cx: -10, cy: -26, r: 3, fill: '#111' }, crab);
    el('circle', { cx: 10, cy: -26, r: 3, fill: '#111' }, crab);
    ups.push(function (t) { PM.set(crab, { transform: 'translate(' + (500 + Math.sin(t * 0.6) * 300) + ',' + (860 + Math.abs(Math.sin(t * 8)) * -6) + ')' }); });
    return { update: function (t, dt) { var q; for (q = 0; q < ups.length; q++) { ups[q](t, dt); } } };
  };

  /* ---------- Puerto ---------- */
  PM.scenes.port = function (root) {
    var ups = [], i;
    daySky(root, ups, 420);
    /* casas de colores */
    var cols = ['#ff6b6b', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#f78c6b', '#83c5be'];
    for (i = 0; i < 7; i++) {
      var hx = i * 150 - 20, hh = 170 + (i * 53) % 90;
      el('rect', { x: hx, y: 560 - hh, width: 140, height: hh, fill: cols[i], stroke: ink, 'stroke-width': 5 }, root);
      el('path', { d: 'M' + (hx - 10) + ',' + (560 - hh) + ' L' + (hx + 70) + ',' + (500 - hh) + ' L' + (hx + 150) + ',' + (560 - hh) + ' Z', fill: '#9c4a1a', stroke: ink, 'stroke-width': 5 }, root);
      el('rect', { x: hx + 25, y: 590 - hh, width: 34, height: 34, fill: '#fff3b0', stroke: ink, 'stroke-width': 4 }, root);
      el('rect', { x: hx + 80, y: 590 - hh, width: 34, height: 34, fill: '#fff3b0', stroke: ink, 'stroke-width': 4 }, root);
      el('rect', { x: hx + 50, y: 500, width: 40, height: 60, rx: 18, fill: '#6b3e1f', stroke: ink, 'stroke-width': 4 }, root);
    }
    /* banderines entre casas */
    var fl = [], fc = ['#e63946', '#ffd23f', '#2ec4b6', '#8e44ad', '#ff9f1c'];
    el('path', { d: 'M0,330 Q520,420 1040,330', fill: 'none', stroke: '#6b3e1f', 'stroke-width': 4 }, root);
    for (i = 0; i < 14; i++) {
      var bx = 30 + i * 72, by = 330 + Math.sin((bx / 1040) * Math.PI) * 88;
      fl.push(el('path', { d: 'M-15,0 L15,0 L0,34 Z', fill: fc[i % 5], stroke: ink, 'stroke-width': 3, transform: 'translate(' + bx + ',' + by + ')' }, root));
      fl[i].bx = bx;
      fl[i].by = by;
    }
    ups.push(function (t) { var q; for (q = 0; q < fl.length; q++) { PM.set(fl[q], { transform: 'translate(' + fl[q].bx + ',' + fl[q].by + ') rotate(' + (Math.sin(t * 3 + q) * 10) + ')' }); } });
    sea(root, ups, 560, 340);
    /* barco atracado */
    var ship = PM.drawCheeseShip(root, 1250, 700, 0.85);
    ups.push(function (t) {
      PM.set(ship.g, { transform: 'translate(1250,' + (700 + Math.sin(t * 1.5) * 8) + ') rotate(' + (Math.sin(t * 1.1) * 1.5) + ') scale(0.85)' });
      PM.set(ship.stink, { transform: 'translate(' + (Math.sin(t * 3) * 6) + ',0)' });
    });
    /* muelle con barriles y cajas */
    el('rect', { x: 0, y: 700, width: 980, height: 60, fill: '#a0632b', stroke: ink, 'stroke-width': 6 }, root);
    for (i = 0; i < 12; i++) { el('line', { x1: i * 82, y1: 700, x2: i * 82, y2: 760, stroke: ink, 'stroke-width': 3 }, root); }
    for (i = 0; i < 6; i++) { el('rect', { x: 40 + i * 170, y: 755, width: 24, height: 150, fill: '#7a4a1e', stroke: ink, 'stroke-width': 4 }, root); }
    el('rect', { x: 820, y: 610, width: 90, height: 90, fill: '#c98b4b', stroke: ink, 'stroke-width': 5 }, root);
    el('path', { d: 'M820,610 l90,90 M910,610 l-90,90', stroke: ink, 'stroke-width': 4 }, root);
    el('ellipse', { cx: 60, cy: 650, rx: 45, ry: 55, fill: '#8b5a2b', stroke: ink, 'stroke-width': 5 }, root);
    el('path', { d: 'M18,630 h84 M18,670 h84', stroke: ink, 'stroke-width': 4 }, root);
    gulls(root, ups, 3, 250);
    return { update: function (t, dt) { var q; for (q = 0; q < ups.length; q++) { ups[q](t, dt); } } };
  };

  /* ---------- Cubierta (de dia o de noche) ---------- */
  PM.scenes.deck = function (root, night) {
    var ups = [], i;
    if (night) {
      el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: grad(root, 'nsky' + Math.floor(Math.random() * 1e6), '#0b1d4d', '#2a3f8f') }, root);
      var stars = [];
      for (i = 0; i < 40; i++) { stars.push(el('circle', { cx: (i * 397) % 1600, cy: (i * 151) % 380 + 10, r: 2 + (i % 3), fill: '#fff' }, root)); }
      ups.push(function (t) { var q; for (q = 0; q < stars.length; q++) { stars[q].setAttribute('opacity', 0.4 + Math.abs(Math.sin(t * 1.5 + q)) * 0.6); } });
      var moon = el('g', { transform: 'translate(1350,130)' }, root);
      el('circle', { r: 75, fill: '#fff6cc', stroke: '#e9d78a', 'stroke-width': 6 }, moon);
      el('path', { d: 'M-30,0 q12,-10 24,0 M10,0 q12,-10 24,0', fill: 'none', stroke: '#b9a75a', 'stroke-width': 5, 'stroke-linecap': 'round' }, moon);
      el('path', { d: 'M-12,28 q12,10 24,0', fill: 'none', stroke: '#b9a75a', 'stroke-width': 5, 'stroke-linecap': 'round' }, moon);
      sea(root, ups, 470, 140, '#16507a', '#0a2a4a');
    } else {
      daySky(root, ups, 470);
      sea(root, ups, 470, 140);
    }
    /* palo mayor y vela */
    el('rect', { x: 1080, y: 0, width: 34, height: 640, fill: '#7a4a1e', stroke: ink, 'stroke-width': 6 }, root);
    var sail = el('path', { fill: '#fffbe8', stroke: ink, 'stroke-width': 7 }, root);
    var emb = el('path', { d: 'M1150,160 L1260,210 L1150,260 Z', fill: '#ffd23f', stroke: ink, 'stroke-width': 5 }, root);
    ups.push(function (t) {
      var b = Math.sin(t * 1.2) * 12;
      PM.set(sail, { d: 'M1114,40 Q' + (1330 + b) + ',90 ' + (1320 + b) + ',230 Q' + (1310 + b) + ',360 1114,380 Z' });
    });
    /* banderines */
    var fl = [], fc = ['#e63946', '#ffd23f', '#2ec4b6', '#8e44ad', '#ff9f1c'];
    el('path', { d: 'M0,60 Q540,200 1080,40', fill: 'none', stroke: '#6b3e1f', 'stroke-width': 4 }, root);
    for (i = 0; i < 14; i++) {
      var bx = 40 + i * 75, by = 60 + Math.sin((bx / 1080) * Math.PI) * 120 - bx * 0.018;
      fl.push(el('path', { d: 'M-15,0 L15,0 L0,34 Z', fill: fc[i % 5], stroke: ink, 'stroke-width': 3, opacity: night ? 0.7 : 1 }, root));
      fl[i].bx = bx;
      fl[i].by = by;
    }
    ups.push(function (t) { var q; for (q = 0; q < fl.length; q++) { PM.set(fl[q], { transform: 'translate(' + fl[q].bx + ',' + fl[q].by + ') rotate(' + (Math.sin(t * 3 + q) * 10) + ')' }); } });
    /* barandilla y suelo de tablas */
    el('rect', { x: 0, y: 560, width: 1600, height: 30, fill: '#9b5a2e', stroke: ink, 'stroke-width': 5 }, root);
    for (i = 0; i < 17; i++) { el('rect', { x: i * 100 + 10, y: 590, width: 18, height: 70, fill: '#9b5a2e', stroke: ink, 'stroke-width': 4 }, root); }
    el('rect', { x: 0, y: 650, width: 1600, height: 250, fill: night ? '#6b4426' : '#c98b4b', stroke: ink, 'stroke-width': 6 }, root);
    for (i = 0; i < 6; i++) { el('line', { x1: 0, y1: 690 + i * 40, x2: 1600, y2: 690 + i * 40, stroke: night ? '#4a2e18' : '#a8703a', 'stroke-width': 4 }, root); }
    /* barriles, cuerdas y farol */
    el('ellipse', { cx: 1480, cy: 640, rx: 55, ry: 70, fill: '#8b5a2b', stroke: ink, 'stroke-width': 5 }, root);
    el('path', { d: 'M1428,615 h104 M1428,665 h104', stroke: ink, 'stroke-width': 5 }, root);
    el('ellipse', { cx: 1380, cy: 700, rx: 60, ry: 22, fill: 'none', stroke: '#d4a373', 'stroke-width': 10 }, root);
    el('ellipse', { cx: 1380, cy: 700, rx: 38, ry: 13, fill: 'none', stroke: '#d4a373', 'stroke-width': 10 }, root);
    var lamp = el('g', null, root), glow = el('circle', { cx: 0, cy: 70, r: 90, fill: '#ffd166', opacity: night ? 0.35 : 0 }, lamp);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 45, stroke: ink, 'stroke-width': 4 }, lamp);
    el('rect', { x: -20, y: 45, width: 40, height: 50, rx: 8, fill: '#ffe08a', stroke: ink, 'stroke-width': 5 }, lamp);
    ups.push(function (t) {
      PM.set(lamp, { transform: 'translate(1040,330) rotate(' + (Math.sin(t * 1.3) * 8) + ')' });
      if (night) { glow.setAttribute('opacity', 0.3 + Math.abs(Math.sin(t * 6) * Math.sin(t * 2.3)) * 0.15); }
    });
    /* Crackers en la barandilla */
    var parrot = PM.drawParrot(root, 140, 566, 0.85);
    ups.push(function (t) { PM.set(parrot.body, { transform: night ? 'rotate(8,0,-10)' : 'rotate(' + (Math.sin(t * 2.4) * 6) + ',0,-10)' }); });
    return { update: function (t, dt) { var q; for (q = 0; q < ups.length; q++) { ups[q](t, dt); } }, parrot: parrot };
  };

  /* ---------- Camarote del capitan ---------- */
  PM.scenes.cabin = function (root) {
    var ups = [], i;
    el('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#b5713a' }, root);
    for (i = 0; i < 16; i++) { el('line', { x1: i * 100 + 50, y1: 0, x2: i * 100 + 50, y2: 650, stroke: '#8f5527', 'stroke-width': 5 }, root); }
    /* ojos de buey con el mar */
    var port = [], px = [250, 700, 1150];
    for (i = 0; i < 3; i++) {
      el('circle', { cx: px[i], cy: 220, r: 85, fill: '#ffd23f', stroke: ink, 'stroke-width': 6 }, root);
      el('circle', { cx: px[i], cy: 220, r: 66, fill: '#7fdcff', stroke: ink, 'stroke-width': 4 }, root);
      port.push(el('path', { fill: '#1fb5c9' }, root));
    }
    ups.push(function (t) {
      var q;
      for (q = 0; q < 3; q++) {
        var y = 225 + Math.sin(t * 1.5 + q) * 12;
        PM.set(port[q], { d: 'M' + (px[q] - 64) + ',' + y + ' Q' + px[q] + ',' + (y - 14) + ' ' + (px[q] + 64) + ',' + y + ' A66,66 0 0 1 ' + (px[q] - 64) + ',' + y + ' Z' });
      }
    });
    /* cuadro del capitan */
    el('rect', { x: 1340, y: 90, width: 200, height: 240, fill: '#ffd23f', stroke: ink, 'stroke-width': 6 }, root);
    el('rect', { x: 1360, y: 110, width: 160, height: 200, fill: '#a8dadc' }, root);
    PM.drawCaptainHead(root, 1440, 215, 0.6);
    /* suelo */
    el('rect', { x: 0, y: 650, width: 1600, height: 250, fill: '#8b5a2b', stroke: ink, 'stroke-width': 6 }, root);
    for (i = 0; i < 5; i++) { el('line', { x1: 0, y1: 690 + i * 45, x2: 1600, y2: 690 + i * 45, stroke: '#6b4426', 'stroke-width': 4 }, root); }
    /* mesa */
    el('rect', { x: 480, y: 520, width: 640, height: 40, fill: '#6b3e1f', stroke: ink, 'stroke-width': 6 }, root);
    el('rect', { x: 520, y: 560, width: 30, height: 140, fill: '#6b3e1f', stroke: ink, 'stroke-width': 5 }, root);
    el('rect', { x: 1050, y: 560, width: 30, height: 140, fill: '#6b3e1f', stroke: ink, 'stroke-width': 5 }, root);
    /* queso y vela */
    el('path', { d: 'M560,520 L660,470 L660,520 Z', fill: '#ffd23f', stroke: ink, 'stroke-width': 5 }, root);
    el('circle', { cx: 635, cy: 505, r: 6, fill: '#e0a800' }, root);
    el('rect', { x: 1010, y: 440, width: 26, height: 80, fill: '#fffbe8', stroke: ink, 'stroke-width': 4 }, root);
    var flame = el('path', { fill: '#ff9f1c', stroke: '#e85d04', 'stroke-width': 3 }, root);
    var cglow = el('circle', { cx: 1023, cy: 420, r: 60, fill: '#ffd166', opacity: 0.3 }, root);
    ups.push(function (t) {
      var w = Math.sin(t * 13) * 3;
      PM.set(flame, { d: 'M1023,' + (395 + w) + ' Q1040,425 1023,440 Q1006,425 1023,' + (395 + w) + ' Z' });
      cglow.setAttribute('opacity', 0.25 + Math.abs(Math.sin(t * 7)) * 0.12);
    });
    return { update: function (t, dt) { var q; for (q = 0; q < ups.length; q++) { ups[q](t, dt); } } };
  };

  /* Mapa del tesoro (con o sin el trozo arrancado) en (x, y) */
  PM.drawMap = function (parent, x, y, s, torn) {
    var g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + (s || 1) + ')' }, parent);
    var d = torn ? 'M-160,-100 L160,-100 L160,20 L120,40 L135,60 L95,75 L110,100 L-160,100 Z' : 'M-160,-100 L160,-100 L160,100 L-160,100 Z';
    el('path', { d: d, fill: '#f4e1b0', stroke: '#8b5a2b', 'stroke-width': 7, 'stroke-linejoin': 'round' }, g);
    el('path', { d: 'M-120,60 q40,-60 90,-30 t80,-60', fill: 'none', stroke: '#c1121f', 'stroke-width': 6, 'stroke-dasharray': '14 10' }, g);
    el('path', { d: 'M-130,-60 q30,-30 60,0 q-30,30 -60,0 z', fill: '#90be6d', stroke: '#2a1200', 'stroke-width': 4 }, g);
    el('path', { d: 'M-40,40 q40,-40 80,0 q-40,30 -80,0 z', fill: '#90be6d', stroke: '#2a1200', 'stroke-width': 4 }, g);
    if (!torn) { el('path', { d: 'M110,30 l30,30 m0,-30 l-30,30', stroke: '#c1121f', 'stroke-width': 9, 'stroke-linecap': 'round' }, g); }
    return g;
  };
}());
