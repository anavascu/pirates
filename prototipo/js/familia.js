/* Pirates Mystery - la familia en caricatura, vestidos de piratas. Dibujados con codigo (nunca fotos). ES5. */
var PM = PM || {};

PM.FAMILY = [
  { id: 'papi', name: 'Papi', h: 175, age: 40, skin: '#f2c29e', hair: '#3b2a1f', style: 'side', eyes: '#6f7440', shirt: '#d7263d' },
  { id: 'mami', name: 'Mami', h: 165, age: 40, skin: '#f5cba8', hair: '#6b3d20', tips: '#c08a52', style: 'long', eyes: '#3a2214', glassesHead: '#2e9e4f', shirt: '#1b98e0' },
  { id: 'adelyn', name: 'Adelyn', h: 127, age: 8, skin: '#f7d2b4', hair: '#b8532a', style: 'longkid', eyes: '#3a2214', shirt: '#8e44ad', kid: true },
  { id: 'ewan', name: 'Ewan', h: 123, age: 6, skin: '#f4c9a5', hair: '#6a4528', style: 'messy', eyes: '#3a2214', shirt: '#f39c12', kid: true, strong: true, gap: true },
  { id: 'ander', name: 'Ander', h: 85, age: 4, skin: '#f8d6ba', hair: '#ecc45a', style: 'bob', eyes: '#3a2214', shirt: '#27ae60', kid: true },
  { id: 'maria', name: 'T\u00eda Mar\u00eda', h: 165, age: 38, skin: '#f3c7a2', hair: '#231710', style: 'shoulder', eyes: '#3a2214', glasses: '#7d1f33', shirt: '#e84393', thin: true },
  { id: 'santi', name: 'T\u00edo Santi', h: 178, age: 40, skin: '#eebd96', hair: '#121212', style: 'buzz', eyes: '#3a2214', beard: true, shirt: '#16a085' }
];

PM.member = function (id) {
  var i;
  for (i = 0; i < PM.FAMILY.length; i++) { if (PM.FAMILY[i].id === id) { return PM.FAMILY[i]; } }
  return PM.FAMILY[0];
};

/* Dificultad segun la edad: 1 (Ander) ... 3 (adultos) */
PM.difficulty = function (m) {
  if (m.age <= 4) { return 1; }
  if (m.age <= 6) { return 1.7; }
  if (m.age <= 8) { return 2.2; }
  return 3;
};

/* Dibuja a un miembro de la familia con los pies en (x, y). Devuelve { g, body, head, mouth } */
PM.drawPirate = function (parent, m, x, y, s, mood) {
  var el = PM.el, R = m.kid ? 60 : 64, bodyH = Math.max(50, (m.h - 60) * 1.25), legH = bodyH * 0.42, torH = bodyH * 0.58;
  var bw = (m.kid ? 0.56 : 0.62) * R * (m.strong ? 1.25 : 1) * (m.thin ? 0.82 : 1);
  var g = el('g', { transform: 'translate(' + x + ',' + y + ') scale(' + (s || 1) + ')' }, parent);
  var ty0 = -legH - torH;
  /* el pelo largo va detras del cuerpo, para que no lo tape */
  var hairBack = el('g', { transform: 'translate(0,' + (ty0 - R * 0.8) + ')' }, g);
  var body = el('g', null, g);
  var ink = '#3a1d00', sw = 5;
  /* piernas y botas */
  el('rect', { x: -bw * 0.75, y: -legH, width: bw * 0.6, height: legH, rx: 8, fill: '#2d3561', stroke: ink, 'stroke-width': sw }, body);
  el('rect', { x: bw * 0.15, y: -legH, width: bw * 0.6, height: legH, rx: 8, fill: '#2d3561', stroke: ink, 'stroke-width': sw }, body);
  el('path', { d: 'M' + (-bw * 0.85) + ',-' + (legH * 0.35) + ' h' + (bw * 0.75) + ' v' + (legH * 0.35) + ' h-' + (bw * 0.95) + ' q0,-12 20,-12 z', fill: '#5b3a1e', stroke: ink, 'stroke-width': sw, 'stroke-linejoin': 'round' }, body);
  el('path', { d: 'M' + (bw * 0.1) + ',-' + (legH * 0.35) + ' h' + (bw * 0.75) + ' v' + (legH * 0.35 - 12) + ' q20,0 20,12 h-' + (bw * 0.95) + ' z', fill: '#5b3a1e', stroke: ink, 'stroke-width': sw, 'stroke-linejoin': 'round' }, body);
  /* brazos */
  var ty = -legH - torH;
  el('rect', { x: -bw - 22, y: ty + 10, width: 26, height: torH * 0.85, rx: 13, fill: m.skin, stroke: ink, 'stroke-width': sw }, body);
  el('rect', { x: bw - 4, y: ty + 10, width: 26, height: torH * 0.85, rx: 13, fill: m.skin, stroke: ink, 'stroke-width': sw }, body);
  /* camiseta a rayas */
  var shirt = el('g', null, body);
  el('rect', { x: -bw, y: ty, width: bw * 2, height: torH + 6, rx: 18, fill: '#fff', stroke: ink, 'stroke-width': sw }, shirt);
  var n = Math.max(2, Math.round(torH / 26)), i;
  for (i = 0; i < n; i++) {
    el('rect', { x: -bw + 3, y: ty + 8 + i * (torH / n), width: bw * 2 - 6, height: torH / n / 2, fill: m.shirt }, shirt);
  }
  el('rect', { x: -bw, y: ty, width: bw * 2, height: torH + 6, rx: 18, fill: 'none', stroke: ink, 'stroke-width': sw }, shirt);
  /* fajin */
  el('rect', { x: -bw - 2, y: -legH - 16, width: bw * 2 + 4, height: 20, fill: '#c0392b', stroke: ink, 'stroke-width': 4 }, body);
  el('circle', { cx: bw * 0.35, cy: -legH - 6, r: 8, fill: '#ffd23f', stroke: ink, 'stroke-width': 3 }, body);
  /* cabeza */
  var head = el('g', { transform: 'translate(0,' + (ty - R * 0.8) + ')' }, g);
  PM.drawHead(head, m, R, mood, hairBack);
  return { g: g, body: body, head: head, R: R, top: ty - R * 1.9 };
};

PM.drawHead = function (head, m, R, mood, back) {
  var el = PM.el, ink = '#3a1d00', sw = 5, h = m.hair, hb = back || head;
  /* pelo de atras */
  if (m.style === 'long' || m.style === 'longkid') {
    el('path', { d: 'M' + (-R * 1.05) + ',' + (-R * 0.2) + ' Q' + (-R * 1.2) + ',' + (R * 1.6) + ' ' + (-R * 0.5) + ',' + (R * 1.75) + ' L' + (R * 0.5) + ',' + (R * 1.75) + ' Q' + (R * 1.2) + ',' + (R * 1.6) + ' ' + (R * 1.05) + ',' + (-R * 0.2) + ' Z', fill: h, stroke: ink, 'stroke-width': sw }, hb);
    if (m.tips) { el('path', { d: 'M' + (-R * 1.12) + ',' + (R * 1.2) + ' Q' + (-R * 1.05) + ',' + (R * 1.65) + ' ' + (-R * 0.5) + ',' + (R * 1.72) + ' L' + (R * 0.5) + ',' + (R * 1.72) + ' Q' + (R * 1.05) + ',' + (R * 1.65) + ' ' + (R * 1.12) + ',' + (R * 1.2) + ' Z', fill: m.tips }, hb); }
  } else if (m.style === 'shoulder') {
    el('path', { d: 'M' + (-R * 1.08) + ',' + (-R * 0.2) + ' Q' + (-R * 1.2) + ',' + (R * 1.05) + ' ' + (-R * 0.8) + ',' + (R * 1.15) + ' L' + (R * 0.8) + ',' + (R * 1.15) + ' Q' + (R * 1.2) + ',' + (R * 1.05) + ' ' + (R * 1.08) + ',' + (-R * 0.2) + ' Z', fill: h, stroke: ink, 'stroke-width': sw }, hb);
  } else if (m.style === 'bob') {
    el('path', { d: 'M' + (-R * 1.1) + ',' + (-R * 0.1) + ' Q' + (-R * 1.18) + ',' + (R * 0.75) + ' ' + (-R * 0.85) + ',' + (R * 0.8) + ' L' + (R * 0.85) + ',' + (R * 0.8) + ' Q' + (R * 1.18) + ',' + (R * 0.75) + ' ' + (R * 1.1) + ',' + (-R * 0.1) + ' Z', fill: h, stroke: ink, 'stroke-width': sw }, hb);
  }
  /* orejas (no se ven en Mami, Adelyn, Ander ni Maria) */
  if (m.style === 'side' || m.style === 'messy' || m.style === 'buzz') {
    el('circle', { cx: -R * 0.98, cy: R * 0.1, r: R * 0.22, fill: m.skin, stroke: ink, 'stroke-width': sw }, head);
    el('circle', { cx: R * 0.98, cy: R * 0.1, r: R * 0.22, fill: m.skin, stroke: ink, 'stroke-width': sw }, head);
  }
  /* cara */
  var narrow = m.id === 'papi';
  if (narrow) {
    el('path', { d: 'M' + (-R) + ',0 A' + R + ',' + R + ' 0 0 1 ' + R + ',0 Q' + (R * 0.95) + ',' + (R * 0.85) + ' 0,' + (R * 1.08) + ' Q' + (-R * 0.95) + ',' + (R * 0.85) + ' ' + (-R) + ',0 Z', fill: m.skin, stroke: ink, 'stroke-width': sw }, head);
  } else {
    el('ellipse', { cx: 0, cy: 0, rx: R * (m.thin ? 0.92 : 1), ry: R * 1.0, fill: m.skin, stroke: ink, 'stroke-width': sw }, head);
  }
  /* barba de Santi: patillas, bigote y perilla separados */
  if (m.beard) {
    el('rect', { x: -R * 0.97, y: -R * 0.35, width: R * 0.16, height: R * 0.72, rx: 5, fill: h }, head);
    el('rect', { x: R * 0.81, y: -R * 0.35, width: R * 0.16, height: R * 0.72, rx: 5, fill: h }, head);
    el('path', { d: 'M' + (-R * 0.38) + ',' + (R * 0.43) + ' Q0,' + (R * 0.25) + ' ' + (R * 0.38) + ',' + (R * 0.43) + ' Q0,' + (R * 0.36) + ' ' + (-R * 0.38) + ',' + (R * 0.43) + ' Z', fill: h, stroke: h, 'stroke-width': 6, 'stroke-linejoin': 'round' }, head);
    el('path', { d: 'M' + (-R * 0.18) + ',' + (R * 0.78) + ' Q0,' + (R * 1.12) + ' ' + (R * 0.18) + ',' + (R * 0.78) + ' Z', fill: h }, head);
  }
  /* mofletes */
  if (m.kid) {
    el('circle', { cx: -R * 0.55, cy: R * 0.35, r: R * 0.16, fill: '#ff8a8a', opacity: 0.55 }, head);
    el('circle', { cx: R * 0.55, cy: R * 0.35, r: R * 0.16, fill: '#ff8a8a', opacity: 0.55 }, head);
  }
  /* ojos */
  var ex = R * 0.36, ey = -R * 0.02, er = R * 0.22, scared = mood === 'scared';
  var j;
  for (j = -1; j <= 1; j += 2) {
    el('ellipse', { cx: j * ex, cy: ey, rx: er * 0.85, ry: er * (scared ? 1.25 : 1.05), fill: '#fff', stroke: ink, 'stroke-width': 4 }, head);
    el('circle', { cx: j * ex + 2, cy: ey + 3, r: er * 0.55, fill: m.eyes }, head);
    el('circle', { cx: j * ex + 2, cy: ey + 3, r: er * 0.28, fill: '#111' }, head);
    el('circle', { cx: j * ex + 6, cy: ey - 3, r: er * 0.14, fill: '#fff' }, head);
  }
  /* gafas */
  if (m.glasses) {
    el('circle', { cx: -ex, cy: ey, r: er * 1.35, fill: 'none', stroke: m.glasses, 'stroke-width': 6 }, head);
    el('circle', { cx: ex, cy: ey, r: er * 1.35, fill: 'none', stroke: m.glasses, 'stroke-width': 6 }, head);
    el('line', { x1: -ex + er * 1.35, y1: ey, x2: ex - er * 1.35, y2: ey, stroke: m.glasses, 'stroke-width': 6 }, head);
  }
  /* nariz */
  el('path', { d: 'M-4,' + (R * 0.12) + ' q8,' + (R * 0.16) + ' -6,' + (R * 0.2), fill: 'none', stroke: ink, 'stroke-width': 4, 'stroke-linecap': 'round' }, head);
  /* boca */
  var mouth;
  if (scared) {
    mouth = el('ellipse', { cx: 0, cy: R * 0.6, rx: R * 0.16, ry: R * 0.2, fill: '#7a1d1d', stroke: ink, 'stroke-width': 4 }, head);
  } else {
    mouth = el('path', { d: 'M' + (-R * 0.34) + ',' + (R * 0.5) + ' Q0,' + (R * 0.95) + ' ' + (R * 0.34) + ',' + (R * 0.5) + ' Z', fill: '#7a1d1d', stroke: ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, head);
    el('path', { d: 'M' + (-R * 0.26) + ',' + (R * 0.54) + ' L' + (R * 0.26) + ',' + (R * 0.54) + ' L' + (R * 0.2) + ',' + (R * 0.64) + ' L' + (-R * 0.2) + ',' + (R * 0.64) + ' Z', fill: '#fff' }, head);
    if (m.gap) { el('rect', { x: R * 0.02, y: R * 0.53, width: R * 0.1, height: R * 0.12, fill: '#7a1d1d' }, head); }
  }
  /* pelo de delante */
  if (m.style === 'side') {
    el('path', { d: 'M' + (-R * 0.98) + ',' + (-R * 0.12) + ' Q' + (-R * 1.05) + ',' + (-R * 1.05) + ' ' + (R * 0.05) + ',' + (-R * 1.08) + ' Q' + (R * 1.05) + ',' + (-R * 1.0) + ' ' + (R * 0.98) + ',' + (-R * 0.12) + ' Q' + (R * 0.85) + ',' + (-R * 0.55) + ' ' + (R * 0.45) + ',' + (-R * 0.62) + ' Q' + (-R * 0.25) + ',' + (-R * 0.7) + ' ' + (-R * 0.55) + ',' + (-R * 0.45) + ' Q' + (-R * 0.8) + ',' + (-R * 0.4) + ' ' + (-R * 0.98) + ',' + (-R * 0.12) + ' Z', fill: h, stroke: ink, 'stroke-width': sw, 'stroke-linejoin': 'round' }, head);
    el('path', { d: 'M' + (-R * 0.97) + ',' + (-R * 0.14) + ' Q' + (-R * 0.96) + ',' + (-R * 0.4) + ' ' + (-R * 0.82) + ',' + (-R * 0.45), fill: 'none', stroke: '#9a9a9a', 'stroke-width': 9, 'stroke-linecap': 'round' }, head);
    el('path', { d: 'M' + (R * 0.97) + ',' + (-R * 0.14) + ' Q' + (R * 0.96) + ',' + (-R * 0.4) + ' ' + (R * 0.82) + ',' + (-R * 0.45), fill: 'none', stroke: '#9a9a9a', 'stroke-width': 9, 'stroke-linecap': 'round' }, head);
  } else if (m.style === 'long' || m.style === 'longkid' || m.style === 'shoulder') {
    el('path', { d: 'M' + (-R * 1.02) + ',' + (R * 0.2) + ' Q' + (-R * 1.1) + ',' + (-R * 1.1) + ' 0,' + (-R * 1.1) + ' Q' + (R * 1.1) + ',' + (-R * 1.1) + ' ' + (R * 1.02) + ',' + (R * 0.2) + ' Q' + (R * 0.9) + ',' + (-R * 0.4) + ' ' + (R * 0.1) + ',' + (-R * 0.72) + ' L0,' + (-R * 0.95) + ' L' + (-R * 0.1) + ',' + (-R * 0.72) + ' Q' + (-R * 0.9) + ',' + (-R * 0.4) + ' ' + (-R * 1.02) + ',' + (R * 0.2) + ' Z', fill: h, stroke: ink, 'stroke-width': sw, 'stroke-linejoin': 'round' }, head);
  } else if (m.style === 'messy') {
    el('path', { d: 'M' + (-R * 1.0) + ',' + (-R * 0.1) + ' L' + (-R * 1.15) + ',' + (-R * 0.55) + ' L' + (-R * 0.8) + ',' + (-R * 0.6) + ' L' + (-R * 0.9) + ',' + (-R * 1.05) + ' L' + (-R * 0.45) + ',' + (-R * 0.85) + ' L' + (-R * 0.3) + ',' + (-R * 1.3) + ' L' + (R * 0.05) + ',' + (-R * 0.95) + ' L' + (R * 0.35) + ',' + (-R * 1.3) + ' L' + (R * 0.5) + ',' + (-R * 0.85) + ' L' + (R * 0.95) + ',' + (-R * 1.05) + ' L' + (R * 0.85) + ',' + (-R * 0.6) + ' L' + (R * 1.15) + ',' + (-R * 0.5) + ' L' + (R * 1.0) + ',' + (-R * 0.1) + ' Q' + (R * 0.6) + ',' + (-R * 0.55) + ' 0,' + (-R * 0.55) + ' Q' + (-R * 0.6) + ',' + (-R * 0.55) + ' ' + (-R * 1.0) + ',' + (-R * 0.1) + ' Z', fill: h, stroke: ink, 'stroke-width': sw, 'stroke-linejoin': 'round' }, head);
  } else if (m.style === 'bob') {
    el('path', { d: 'M' + (-R * 1.08) + ',' + (R * 0.1) + ' Q' + (-R * 1.15) + ',' + (-R * 1.15) + ' 0,' + (-R * 1.12) + ' Q' + (R * 1.15) + ',' + (-R * 1.15) + ' ' + (R * 1.08) + ',' + (R * 0.1) + ' Q' + (R * 0.85) + ',' + (-R * 0.3) + ' ' + (R * 0.6) + ',' + (-R * 0.42) + ' L' + (-R * 0.6) + ',' + (-R * 0.42) + ' Q' + (-R * 0.85) + ',' + (-R * 0.3) + ' ' + (-R * 1.08) + ',' + (R * 0.1) + ' Z', fill: h, stroke: ink, 'stroke-width': sw, 'stroke-linejoin': 'round' }, head);
  } else if (m.style === 'buzz') {
    el('path', { d: 'M' + (-R * 0.97) + ',' + (-R * 0.25) + ' Q' + (-R * 0.95) + ',' + (-R * 1.05) + ' 0,' + (-R * 1.04) + ' Q' + (R * 0.95) + ',' + (-R * 1.05) + ' ' + (R * 0.97) + ',' + (-R * 0.25) + ' Q' + (R * 0.6) + ',' + (-R * 0.68) + ' 0,' + (-R * 0.7) + ' Q' + (-R * 0.6) + ',' + (-R * 0.68) + ' ' + (-R * 0.97) + ',' + (-R * 0.25) + ' Z', fill: h, opacity: 0.85 }, head);
  }
  /* gafas verdes de Mami, en la cabeza */
  if (m.glassesHead) {
    el('ellipse', { cx: -R * 0.32, cy: -R * 0.8, rx: R * 0.24, ry: R * 0.16, fill: 'rgba(160,230,200,0.5)', stroke: m.glassesHead, 'stroke-width': 6 }, head);
    el('ellipse', { cx: R * 0.32, cy: -R * 0.8, rx: R * 0.24, ry: R * 0.16, fill: 'rgba(160,230,200,0.5)', stroke: m.glassesHead, 'stroke-width': 6 }, head);
  }
  /* panuelo pirata para los ninos */
  if (m.kid && m.style !== 'messy') {
    el('path', { d: 'M' + (R * 0.75) + ',' + (-R * 0.75) + ' l' + (R * 0.45) + ',' + (-R * 0.1) + ' l-' + (R * 0.12) + ',' + (R * 0.3) + ' z', fill: '#e74c3c', stroke: ink, 'stroke-width': 4 }, head);
  }
  if (m.id === 'santi') { el('circle', { cx: R * 1.0, cy: R * 0.38, r: 7, fill: 'none', stroke: '#ffd23f', 'stroke-width': 4 }, head); }
  return { mouth: mouth };
};
