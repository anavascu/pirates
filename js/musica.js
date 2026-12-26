/* Pirates Mystery - musica de fondo original hecha con Web Audio (sin archivos). Baja cuando habla la voz. ES5. */
var PM = PM || {};

(function () {
  var NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function midi(s) {
    var m = /^([A-G]#?)(\d)$/.exec(s);
    return m ? 12 * (parseInt(m[2], 10) + 1) + NOTE[m[1]] : null;
  }
  function freq(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function parse(str) {
    var a = str.replace(/\|/g, ' ').split(/\s+/), out = [], i;
    for (i = 0; i < a.length; i++) { if (a[i]) { out.push(a[i] === '.' ? null : (a[i] === 'x' ? 'x' : midi(a[i]))); } }
    return out;
  }

  /* ---- canciones (originales) ---- */
  var SONGS = {
    /* jiga de taberna pirata, alegre (Sol mayor, 6/8) */
    shanty: {
      bpm: 300, vol: 0.9,
      tracks: [
        { inst: 'accordion', vol: 0.16, notes: parse('G4 . B4 D5 . B4 | C5 . E5 D5 . B4 | A4 . C5 B4 . G4 | A4 B4 A4 D4 . . | G4 . B4 D5 . G5 | E5 . C5 D5 . B4 | A4 . F#4 G4 A4 B4 | G4 . . G4 . . |' +
          'B4 . D5 G5 . D5 | E5 . G5 F#5 . D5 | C5 . E5 D5 . B4 | A4 B4 C5 D5 . . | B4 . G4 C5 . A4 | D5 . B4 E5 . C5 | D5 . C5 B4 A4 F#4 | G4 . . . . .') },
        { inst: 'pluck', vol: 0.3, notes: parse('G2 . . D3 . . | C3 . . G2 . . | G2 . . D3 . . | D3 . . A2 . . | G2 . . D3 . . | C3 . . G2 . . | D3 . . F#2 . . | G2 . . D3 . . |' +
          'G2 . . D3 . . | C3 . . A2 . . | C3 . . G2 . . | D3 . . A2 . . | E3 . . A2 . . | D3 . . C3 . . | D3 . . D2 . . | G2 . . G2 . .') },
        { inst: 'pluck', vol: 0.12, notes: parse('. B3 D4 . B3 D4 | . C4 E4 . C4 E4 | . B3 D4 . B3 D4 | . A3 F#4 . A3 F#4 | . B3 D4 . B3 D4 | . C4 E4 . C4 E4 | . A3 C4 . A3 C4 | . B3 D4 . B3 D4 |' +
          '. B3 D4 . B3 D4 | . C4 E4 . C4 E4 | . C4 E4 . B3 D4 | . A3 F#4 . A3 F#4 | . B3 E4 . C4 E4 | . A3 F#4 . G3 E4 | . A3 C4 . A3 F#4 | . B3 D4 . B3 D4') },
        { inst: 'kick', vol: 0.5, notes: parse('x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . .') },
        { inst: 'tamb', vol: 0.12, notes: parse('. . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x . . x') }
      ]
    },
    /* rapida y emocionante para los minijuegos (Mi menor) */
    action: {
      bpm: 380, vol: 0.85,
      tracks: [
        { inst: 'lead', vol: 0.12, notes: parse('E5 . E5 G5 . E5 D5 . | B4 . B4 D5 . B4 A4 . | G4 . G4 B4 . G4 F#4 . | E4 F#4 G4 A4 B4 . B4 . |' +
          'E5 . G5 . B5 . A5 G5 | F#5 . D5 . F#5 . E5 D5 | C5 . E5 . D5 . C5 B4 | A4 . B4 . E5 . . .') },
        { inst: 'pluck', vol: 0.3, notes: parse('E2 E3 E2 E3 E2 E3 E2 E3 | G2 G3 G2 G3 G2 G3 G2 G3 | C3 C4 C3 C4 C3 C4 C3 C4 | B2 B3 B2 B3 B2 B3 B2 B3 |' +
          'E2 E3 E2 E3 E2 E3 E2 E3 | D3 D4 D3 D4 D3 D4 D3 D4 | C3 C4 C3 C4 A2 A3 A2 A3 | B2 B3 B2 B3 B2 B3 B2 B3') },
        { inst: 'kick', vol: 0.55, notes: parse('x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . .') },
        { inst: 'clap', vol: 0.22, notes: parse('. . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x .') },
        { inst: 'hat', vol: 0.07, notes: parse('x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x x') }
      ]
    },
    /* sigilosa y graciosa, para investigar (La menor) */
    mystery: {
      bpm: 220, vol: 0.9,
      tracks: [
        { inst: 'pluck', vol: 0.32, notes: parse('A2 . C3 . E3 . D#3 E3 | A2 . C3 . E3 . G3 . | F2 . A2 . C3 . B2 C3 | E2 . G#2 . B2 . E3 . |' +
          'A2 . C3 . E3 . D#3 E3 | A2 . C3 . E3 . G3 . | D3 . F3 . A3 . G#3 A3 | E3 . . B2 . . E2 .') },
        { inst: 'bell', vol: 0.1, notes: parse('. . . . . . D#5 E5 | . . . . C5 . B4 . | . . . . . . B4 C5 | . . . . G#4 . . . |' +
          '. . . . . . D#5 E5 | . . . . A5 . G5 . | . . . . F5 . E5 . | D5 . C5 . B4 . . .') },
        { inst: 'hat', vol: 0.05, notes: parse('. . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x . . . x .') },
        { inst: 'snap', vol: 0.12, notes: parse('. . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . . . . . . x . . .') }
      ]
    },
    /* nana para la noche (Fa mayor) */
    night: {
      bpm: 170, vol: 0.9,
      tracks: [
        { inst: 'bell', vol: 0.11, notes: parse('A5 . . C6 . . | G5 . . F5 . . | A5 . G5 . F5 . | C5 . . . . . | D5 . . F5 . . | E5 . . G5 . . | F5 . E5 . D5 . | F5 . . . . .') },
        { inst: 'pluck', vol: 0.16, notes: parse('F3 . . C4 . . | C3 . . A3 . . | F3 . . C4 . . | C3 . . G3 . . | D3 . . A3 . . | C3 . . G3 . . | A#2 . . F3 . . | F3 . . C4 . .') }
      ]
    }
  };

  /* ---- instrumentos ---- */
  var ctx = null, bus = null, duck = null, cur = null, step = 0, nextT = 0, timer = null, wanted = null;
  var noiseBuf = null;
  function noise() {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0), i;
      for (i = 0; i < d.length; i++) { d[i] = Math.random() * 2 - 1; }
    }
    var s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    return s;
  }
  function env(g, t, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function play(inst, n, t, dur, vol) {
    var g = ctx.createGain(), o, o2, f;
    g.connect(bus);
    if (inst === 'accordion' || inst === 'lead') {
      f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = inst === 'lead' ? 2600 : 1900;
      f.connect(g);
      o = ctx.createOscillator(); o2 = ctx.createOscillator();
      o.type = inst === 'lead' ? 'square' : 'sawtooth'; o2.type = 'sawtooth';
      o.frequency.value = freq(n); o2.frequency.value = freq(n) * 1.004;
      o.connect(f); o2.connect(f);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.02);
      g.gain.setValueAtTime(vol, t + dur * 0.75);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.1);
      o.start(t); o2.start(t); o.stop(t + dur * 1.2); o2.stop(t + dur * 1.2);
    } else if (inst === 'pluck') {
      o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq(n); o.connect(g);
      env(g, t, 0.005, vol, 0.35);
      o.start(t); o.stop(t + 0.4);
    } else if (inst === 'bell') {
      o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq(n); o.connect(g);
      o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq(n) * 3;
      var g2 = ctx.createGain(); g2.gain.value = 0.25; o2.connect(g2); g2.connect(g);
      env(g, t, 0.005, vol, 1.2);
      o.start(t); o2.start(t); o.stop(t + 1.3); o2.stop(t + 1.3);
    } else if (inst === 'kick') {
      o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
      o.connect(g); env(g, t, 0.003, vol, 0.2); o.start(t); o.stop(t + 0.25);
    } else {
      var s = noise(), fl = ctx.createBiquadFilter();
      fl.type = inst === 'hat' ? 'highpass' : 'bandpass';
      fl.frequency.value = inst === 'hat' ? 7000 : (inst === 'tamb' ? 9000 : (inst === 'snap' ? 2500 : 1500));
      s.connect(fl); fl.connect(g);
      env(g, t, 0.002, vol, inst === 'hat' ? 0.05 : (inst === 'clap' ? 0.15 : 0.09));
      s.start(t); s.stop(t + 0.2);
    }
  }
  function tick() {
    if (!cur || !ctx) { return; }
    var sp = 60 / cur.bpm;
    while (nextT < ctx.currentTime + 0.25) {
      var i;
      for (i = 0; i < cur.tracks.length; i++) {
        var tr = cur.tracks[i], n = tr.notes[step % tr.notes.length];
        if (n !== null && n !== undefined) {
          var len = 1;
          while (len < 6 && tr.notes[(step + len) % tr.notes.length] === null) { len++; }
          play(tr.inst, n, nextT, sp * Math.min(len, 3), tr.vol);
        }
      }
      step++;
      nextT += sp;
    }
  }
  PM.musicOn = true;
  PM.music = function (name) {
    wanted = name;
    ctx = PM.audioCtx();
    if (!ctx) { return; }
    if (!bus) {
      duck = ctx.createGain();
      duck.gain.value = 1;
      duck.connect(PM.audioOut());
      bus = ctx.createGain();
      bus.gain.value = 0.32;
      bus.connect(duck);
    }
    if (!PM.musicOn) { name = null; }
    var song = name ? SONGS[name] : null;
    if (song === cur) { return; }
    cur = song;
    step = 0;
    nextT = ctx.currentTime + 0.1;
    if (!timer) { timer = setInterval(tick, 60); }
  };
  PM.musicDuck = function (on) {
    if (!duck || !ctx) { return; }
    duck.gain.cancelScheduledValues(ctx.currentTime);
    duck.gain.setTargetAtTime(on ? 0.3 : 1, ctx.currentTime, 0.12);
  };
  PM.onAudioReady = function () { if (wanted) { var w = wanted; wanted = null; PM.music(w); } };
}());
