/* Pirates Mystery - los seis sospechosos dibujados con codigo. ES5. */
var PM = PM || {};

PM.SUSPECT_LOOK = {
  gus: { skin: '#e8a77c', h: 1.0, w: 1.45, shirt: '#fffbe8', pants: '#5b3a1e' },
  pete: { skin: '#f3c6a0', h: 1.35, w: 0.75, shirt: '#2a9d8f', pants: '#264653' },
  nora: { skin: '#b9733f', h: 1.05, w: 0.9, shirt: '#1d3557', pants: '#3a2a1f' },
  mop: { skin: '#8d5524', h: 0.95, w: 0.85, shirt: '#e9c46a', pants: '#6d597a' },
  pip: { skin: '#f1c27d', h: 0.72, w: 0.8, shirt: '#9d4edd', pants: '#5a189a' },
  johnny: { skin: '#d9a066', h: 1.0, w: 1.2, shirt: '#e76f51', pants: '#3d405b' }
};

/* Dibuja al sospechoso con los pies en (x, y). opts: { scarf: 'red'|'blue', mood: 'scared'|... } */
PM.drawSuspect = function (parent, id, x, y, s, opts) {
  opts = opts || {};
  var el = PM.el, L = PM.SUSPECT_LOOK[id], ink = '#2a1200', sw = 5;
  var g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + (s || 1) + ')' }, parent);
  var R = 58, legH = 70 * L.h, torH = 95 * L.h, bw = 48 * L.w, ty = -legH - torH;
  var body = el('g', null, g);
  /* piernas y botas */
  el('rect', { x: -bw * 0.7, y: -legH, width: bw * 0.55, height: legH, rx: 8, fill: L.pants, stroke: ink, 'stroke-width': sw }, body);
  el('rect', { x: bw * 0.15, y: -legH, width: bw * 0.55, height: legH, rx: 8, fill: L.pants, stroke: ink, 'stroke-width': sw }, body);
  el('ellipse', { cx: -bw * 0.45, cy: -6, rx: bw * 0.42 + 6, ry: 12, fill: '#3a2a1f', stroke: ink, 'stroke-width': sw }, body);
  el('ellipse', { cx: bw * 0.45, cy: -6, rx: bw * 0.42 + 6, ry: 12, fill: '#3a2a1f', stroke: ink, 'stroke-width': sw }, body);
  /* brazos */
  var armL = el('rect', { x: -bw - 24, y: ty + 12, width: 26, height: torH * 0.8, rx: 13, fill: L.skin, stroke: ink, 'stroke-width': sw }, body);
  var armR = el('rect', { x: bw - 2, y: ty + 12, width: 26, height: torH * 0.8, rx: 13, fill: L.skin, stroke: ink, 'stroke-width': sw }, body);
  /* cuerpo */
  if (id === 'gus') {
    el('ellipse', { cx: 0, cy: ty + torH * 0.55, rx: bw, ry: torH * 0.6, fill: '#e76f51', stroke: ink, 'stroke-width': sw }, body);
    el('path', { d: 'M' + (-bw * 0.7) + ',' + (ty + 10) + ' h' + (bw * 1.4) + ' v' + (torH * 0.95) + ' q' + (-bw * 0.7) + ',25 ' + (-bw * 1.4) + ',0 z', fill: L.shirt, stroke: ink, 'stroke-width': sw }, body);
    el('circle', { cx: -12, cy: ty + torH * 0.6, r: 9, fill: '#c9a227', opacity: 0.6 }, body);
    el('circle', { cx: 18, cy: ty + torH * 0.4, r: 6, fill: '#a7c957', opacity: 0.7 }, body);
  } else if (id === 'nora') {
    el('path', { d: 'M' + (-bw) + ',' + ty + ' h' + (bw * 2) + ' l10,' + (torH + 10) + ' h' + (-bw * 2 - 20) + ' z', fill: L.shirt, stroke: ink, 'stroke-width': sw }, body);
    el('line', { x1: 0, y1: ty + 5, x2: 0, y2: ty + torH, stroke: '#ffd23f', 'stroke-width': 4 }, body);
    el('circle', { cx: bw * 0.45, cy: ty + torH * 0.55, r: 15, fill: '#ffd23f', stroke: ink, 'stroke-width': 4 }, body);
    el('path', { d: 'M' + (bw * 0.45) + ',' + (ty + torH * 0.55 - 10) + ' l4,10 l-4,10 l-4,-10 z', fill: '#c1121f' }, body);
  } else {
    el('rect', { x: -bw, y: ty, width: bw * 2, height: torH + 6, rx: 16, fill: L.shirt, stroke: ink, 'stroke-width': sw }, body);
    if (id === 'pete') { var k; for (k = 1; k < 5; k++) { el('rect', { x: -bw + 3, y: ty + k * torH / 5, width: bw * 2 - 6, height: 8, fill: '#fff', opacity: 0.8 }, body); } }
    if (id === 'pip') { el('rect', { x: -12, y: ty + torH * 0.45, width: 24, height: 22, fill: '#ffb4a2', stroke: ink, 'stroke-width': 3 }, body); }
  }
  /* fajin en la cintura (su color cambia en cada partida) */
  if (opts.scarf) {
    var sc = opts.scarf === 'red' ? '#e63946' : '#1e6fd9', sy = ty + torH * 0.68;
    el('rect', { x: -bw - 3, y: sy, width: bw * 2 + 6, height: 20, rx: 6, fill: sc, stroke: ink, 'stroke-width': 4 }, body);
    el('path', { d: 'M' + (-bw * 0.5) + ',' + (sy + 16) + ' l-14,34 l16,-4 l6,-28 z M' + (-bw * 0.35) + ',' + (sy + 16) + ' l8,34 l10,-8 l-6,-26 z', fill: sc, stroke: ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, body);
    el('circle', { cx: -bw * 0.42, cy: sy + 10, r: 9, fill: sc, stroke: ink, 'stroke-width': 4 }, body);
  }
  /* objetos en la mano */
  var hx = bw + 11, hy = ty + torH * 0.8 + 6;
  if (id === 'gus') {
    el('rect', { x: hx - 4, y: hy - 95, width: 9, height: 100, rx: 4, fill: '#adb5bd', stroke: ink, 'stroke-width': 3 }, body);
    el('ellipse', { cx: hx, cy: hy - 100, rx: 22, ry: 15, fill: '#ced4da', stroke: ink, 'stroke-width': 4 }, body);
  } else if (id === 'pete') {
    el('rect', { x: hx - 8, y: hy - 70, width: 16, height: 75, rx: 5, fill: '#b5838d', stroke: ink, 'stroke-width': 4 }, body);
    el('rect', { x: hx - 11, y: hy - 82, width: 22, height: 18, rx: 4, fill: '#ffd23f', stroke: ink, 'stroke-width': 4 }, body);
  } else if (id === 'mop') {
    el('rect', { x: hx - 4, y: hy - 150, width: 9, height: 190, fill: '#c98b4b', stroke: ink, 'stroke-width': 3 }, body);
    el('path', { d: 'M' + (hx - 25) + ',' + (hy + 40) + ' q25,-20 50,0 l5,30 q-30,8 -60,0 z', fill: '#e9ecef', stroke: ink, 'stroke-width': 4 }, body);
  } else if (id === 'pip') {
    el('circle', { cx: hx + 2, cy: hy + 2, r: 16, fill: '#e63946', stroke: ink, 'stroke-width': 4 }, body);
    el('path', { d: 'M' + (hx + 2) + ',' + (hy - 14) + ' q4,-8 10,-10', fill: 'none', stroke: '#2b9348', 'stroke-width': 4 }, body);
  } else if (id === 'johnny') {
    el('rect', { x: hx - 4, y: hy - 60, width: 9, height: 70, fill: '#8b5a2b', stroke: ink, 'stroke-width': 3 }, body);
    el('rect', { x: hx - 22, y: hy - 72, width: 44, height: 18, rx: 4, fill: '#6c757d', stroke: ink, 'stroke-width': 4 }, body);
  }

  /* cabeza */
  var head = el('g', { transform: 'translate(0,' + (ty - R * 0.8) + ')' }, g);
  var hg = head;
  /* pelo de atras */
  if (id === 'pip') {
    el('circle', { cx: -R * 1.05, cy: R * 0.1, r: R * 0.38, fill: '#3c096c', stroke: ink, 'stroke-width': sw }, hg);
    el('circle', { cx: R * 1.05, cy: R * 0.1, r: R * 0.38, fill: '#3c096c', stroke: ink, 'stroke-width': sw }, hg);
  }
  if (id === 'mop' || id === 'pete' || id === 'johnny' || id === 'gus') {
    el('circle', { cx: -R * 0.98, cy: R * 0.1, r: R * 0.22 * (id === 'mop' ? 1.5 : 1), fill: L.skin, stroke: ink, 'stroke-width': sw }, hg);
    el('circle', { cx: R * 0.98, cy: R * 0.1, r: R * 0.22 * (id === 'mop' ? 1.5 : 1), fill: L.skin, stroke: ink, 'stroke-width': sw }, hg);
  }
  el('ellipse', { cx: 0, cy: 0, rx: R * (id === 'pete' ? 0.82 : (id === 'gus' ? 1.08 : 1)), ry: R * (id === 'pete' ? 1.12 : 1), fill: L.skin, stroke: ink, 'stroke-width': sw }, hg);
  /* barba de Johnny, con percebes */
  if (id === 'johnny') {
    el('path', { d: 'M' + (-R * 0.95) + ',' + (R * 0.1) + ' Q' + (-R * 0.9) + ',' + (R * 1.5) + ' 0,' + (R * 1.45) + ' Q' + (R * 0.9) + ',' + (R * 1.5) + ' ' + (R * 0.95) + ',' + (R * 0.1) + ' Q' + (R * 0.4) + ',' + (R * 0.55) + ' 0,' + (R * 0.5) + ' Q' + (-R * 0.4) + ',' + (R * 0.55) + ' ' + (-R * 0.95) + ',' + (R * 0.1) + ' Z', fill: '#8d99ae', stroke: ink, 'stroke-width': sw }, hg);
    el('path', { d: 'M-30,60 l6,-14 l6,14 z M10,72 l6,-14 l6,14 z M-8,40 l5,-12 l5,12 z', fill: '#fffbe8', stroke: ink, 'stroke-width': 3 }, hg);
  }
  /* ojos */
  var ex = R * 0.36, ey = -R * 0.05, er = R * 0.2, scared = opts.mood === 'scared', j;
  for (j = -1; j <= 1; j += 2) {
    el('ellipse', { cx: j * ex, cy: ey, rx: er * 0.85, ry: er * (scared ? 1.3 : 1.05), fill: '#fff', stroke: ink, 'stroke-width': 4 }, hg);
    el('circle', { cx: j * ex + 2, cy: ey + 3, r: er * 0.5, fill: '#2a1200' }, hg);
    el('circle', { cx: j * ex + 5, cy: ey - 2, r: er * 0.15, fill: '#fff' }, hg);
  }
  /* cejas de Pete (pobladas) */
  if (id === 'pete') {
    el('path', { d: 'M' + (-ex - 18) + ',' + (ey - 26) + ' q18,-14 36,0 M' + (ex - 18) + ',' + (ey - 26) + ' q18,-14 36,0', fill: 'none', stroke: '#5a3a1a', 'stroke-width': 9, 'stroke-linecap': 'round' }, hg);
  }
  /* gafas en la punta de la nariz (Nora) */
  if (id === 'nora') {
    el('circle', { cx: -16, cy: R * 0.3, r: 13, fill: 'rgba(255,255,255,0.4)', stroke: '#ffd23f', 'stroke-width': 4 }, hg);
    el('circle', { cx: 16, cy: R * 0.3, r: 13, fill: 'rgba(255,255,255,0.4)', stroke: '#ffd23f', 'stroke-width': 4 }, hg);
  }
  /* nariz */
  if (id === 'pete') {
    el('path', { d: 'M0,' + (R * 0.05) + ' q30,' + (R * 0.35) + ' -4,' + (R * 0.42), fill: L.skin, stroke: ink, 'stroke-width': 4 }, hg);
  } else if (id === 'gus') {
    el('circle', { cx: 0, cy: R * 0.22, r: R * 0.2, fill: '#e07a5f', stroke: ink, 'stroke-width': 4 }, hg);
  } else {
    el('path', { d: 'M-3,' + (R * 0.12) + ' q8,' + (R * 0.15) + ' -5,' + (R * 0.2), fill: 'none', stroke: ink, 'stroke-width': 4, 'stroke-linecap': 'round' }, hg);
  }
  /* pecas */
  if (id === 'mop' || id === 'pip') {
    el('path', { d: 'M' + (-R * 0.6) + ',' + (R * 0.3) + ' h1 m10,6 h1 m10,-6 h1 M' + (R * 0.4) + ',' + (R * 0.3) + ' h1 m10,6 h1 m10,-6 h1', stroke: '#7f4f24', 'stroke-width': 5, 'stroke-linecap': 'round' }, hg);
  }
  /* boca */
  var mouth;
  if (scared) {
    mouth = el('ellipse', { cx: 0, cy: R * 0.62, rx: R * 0.15, ry: R * 0.18, fill: '#7a1d1d', stroke: ink, 'stroke-width': 4 }, hg);
  } else {
    mouth = el('path', { d: 'M' + (-R * 0.3) + ',' + (R * 0.52) + ' Q0,' + (R * 0.88) + ' ' + (R * 0.3) + ',' + (R * 0.52) + ' Z', fill: '#7a1d1d', stroke: ink, 'stroke-width': 4 }, hg);
  }
  /* bigote de Gus */
  if (id === 'gus') {
    el('path', { d: 'M0,' + (R * 0.4) + ' q-30,-16 -58,6 q28,10 58,2 q30,8 58,-2 q-28,-22 -58,-6 z', fill: '#3a2a1f', stroke: ink, 'stroke-width': 3 }, hg);
  }
  /* pelo y sombreros */
  if (id === 'gus') {
    el('path', { d: 'M' + (-R * 0.9) + ',' + (-R * 0.5) + ' Q0,' + (-R * 1.3) + ' ' + (R * 0.9) + ',' + (-R * 0.5) + ' L' + (R * 0.75) + ',' + (-R * 0.35) + ' L' + (-R * 0.75) + ',' + (-R * 0.35) + ' Z', fill: '#e63946', stroke: ink, 'stroke-width': sw }, hg);
    el('circle', { cx: R * 0.95, cy: -R * 0.45, r: 10, fill: '#e63946', stroke: ink, 'stroke-width': 4 }, hg);
  } else if (id === 'pete') {
    el('path', { d: 'M' + (-R * 0.8) + ',' + (-R * 0.55) + ' Q0,' + (-R * 1.55) + ' ' + (R * 0.8) + ',' + (-R * 0.55) + ' Z', fill: '#264653', stroke: ink, 'stroke-width': sw }, hg);
    el('circle', { cx: 0, cy: -R * 1.32, r: 12, fill: '#e76f51', stroke: ink, 'stroke-width': 4 }, hg);
  } else if (id === 'nora') {
    el('path', { d: 'M' + (-R * 1.0) + ',' + (-R * 0.1) + ' Q' + (-R * 1.1) + ',' + (-R * 1.0) + ' 0,' + (-R * 1.0) + ' Q' + (R * 1.1) + ',' + (-R * 1.0) + ' ' + (R * 1.0) + ',' + (-R * 0.1) + ' Q' + (R * 0.5) + ',' + (-R * 0.6) + ' 0,' + (-R * 0.6) + ' Q' + (-R * 0.5) + ',' + (-R * 0.6) + ' ' + (-R * 1.0) + ',' + (-R * 0.1) + ' Z', fill: '#2b2d42', stroke: ink, 'stroke-width': sw }, hg);
    el('path', { d: 'M' + (-R * 1.25) + ',' + (-R * 0.6) + ' Q0,' + (-R * 0.95) + ' ' + (R * 1.25) + ',' + (-R * 0.6) + ' Q' + (R * 0.6) + ',' + (-R * 1.55) + ' 0,' + (-R * 1.5) + ' Q' + (-R * 0.6) + ',' + (-R * 1.55) + ' ' + (-R * 1.25) + ',' + (-R * 0.6) + ' Z', fill: '#1d3557', stroke: ink, 'stroke-width': sw }, hg);
    el('path', { d: 'M' + (R * 0.3) + ',' + (-R * 1.2) + ' q40,-50 70,-30 q-30,0 -60,40 z', fill: '#f4a261', stroke: ink, 'stroke-width': 4 }, hg);
    el('path', { d: 'M' + (R * 0.85) + ',' + (R * 0.1) + ' q20,40 0,90', fill: 'none', stroke: '#2b2d42', 'stroke-width': 16, 'stroke-linecap': 'round' }, hg);
  } else if (id === 'mop') {
    var c2;
    for (c2 = 0; c2 < 7; c2++) { el('circle', { cx: -R * 0.75 + c2 * R * 0.25, cy: -R * 0.82 - (c2 % 2) * 10, r: R * 0.24, fill: '#1b1b1b', stroke: ink, 'stroke-width': 3 }, hg); }
  } else if (id === 'pip') {
    el('path', { d: 'M' + (-R * 0.98) + ',' + (R * 0.05) + ' Q' + (-R * 1.05) + ',' + (-R * 1.1) + ' 0,' + (-R * 1.05) + ' Q' + (R * 1.05) + ',' + (-R * 1.1) + ' ' + (R * 0.98) + ',' + (R * 0.05) + ' Q' + (R * 0.7) + ',' + (-R * 0.5) + ' 0,' + (-R * 0.45) + ' Q' + (-R * 0.7) + ',' + (-R * 0.5) + ' ' + (-R * 0.98) + ',' + (R * 0.05) + ' Z', fill: '#3c096c', stroke: ink, 'stroke-width': sw }, hg);
    el('path', { d: 'M' + (-R * 0.2) + ',' + (-R * 1.05) + ' q6,-25 24,-30', fill: 'none', stroke: '#2b9348', 'stroke-width': 6 }, hg);
  } else if (id === 'johnny') {
    el('path', { d: 'M' + (-R * 0.95) + ',' + (-R * 0.3) + ' Q0,' + (-R * 1.4) + ' ' + (R * 0.95) + ',' + (-R * 0.3) + ' Z', fill: '#2a9d8f', stroke: ink, 'stroke-width': sw }, hg);
    el('path', { d: 'M' + (R * 0.85) + ',' + (-R * 0.4) + ' l30,-8 l-8,26 z', fill: '#2a9d8f', stroke: ink, 'stroke-width': 4 }, hg);
  }
  return { g: g, body: body, head: head, mouth: mouth, top: ty - R * 1.9 };
};

/* Retrato pequeno (solo cabeza y hombros) recortado en un circulo */
PM.drawSuspectBadge = function (parent, id, x, y, r, opts) {
  var g = PM.el('g', { transform: 'translate(' + x + ',' + y + ')' }, parent);
  PM.el('circle', { r: r, fill: '#fffbe8', stroke: '#2a1200', 'stroke-width': 5 }, g);
  var L = PM.SUSPECT_LOOK[id], k = r / 75;
  var clipId = 'clip' + id + Math.floor(Math.random() * 1e6);
  var cp = PM.el('clipPath', { id: clipId }, g);
  PM.el('circle', { r: r - 3 }, cp);
  var inner = PM.el('g', { 'clip-path': 'url(#' + clipId + ')' }, g);
  var headY = (70 * L.h + 95 * L.h + 58 * 0.8);
  PM.drawSuspect(inner, id, 0, headY * k * 0.9 + r * 0.15, k * 0.9, opts);
  return g;
};
