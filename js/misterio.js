/* Pirates Mystery - motor del misterio. Crea el caso de cada partida (al azar) y dice que sospechosos
   siguen siendo posibles con lo que se sabe. ES5. Tambien se usa desde Node (tools/simulador.js).
   OJO: no contar en el chat ni en docs/diseno.md como funciona (la usuaria tambien juega). */
var PM = PM || {};

PM.SUSPECTS = [
  { id: 'gus', name: 'Greasy Gus', job: 'the cook' },
  { id: 'pete', name: 'Peeky Pete', job: 'the lookout' },
  { id: 'nora', name: 'Nora Knots', job: 'the navigator' },
  { id: 'mop', name: 'Mop', job: 'the cabin boy' },
  { id: 'pip', name: 'Pip', job: 'the stowaway' },
  { id: 'johnny', name: 'Johnny Barnacle', job: 'the carpenter' }
];
PM.suspect = function (id) {
  var i;
  for (i = 0; i < PM.SUSPECTS.length; i++) { if (PM.SUSPECTS[i].id === id) { return PM.SUSPECTS[i]; } }
  return null;
};

/* Donde dice cada uno que estaba la primera noche */
PM.PLACES = [
  { id: 'galley', text: 'in the galley' },
  { id: 'nest', text: "up in the crow's nest" },
  { id: 'hold', text: 'down in the cargo hold' },
  { id: 'deck', text: 'on the deck' },
  { id: 'hammock', text: 'in my hammock' }
];

PM.SOLES = ['star', 'anchor'];
PM.SPOTS = { camp: 'at the beach camp', grove: 'in the coconut grove', falls: 'at the waterfall', lagoon: 'at the lagoon' };
PM.SCARVES = ['red', 'blue'];

PM.shuffle = function (a, rnd) {
  var r = rnd || Math.random, i, j, t;
  for (i = a.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
};

/* Crea un caso nuevo. rnd: funcion aleatoria opcional (para el simulador). */
PM.newCase = function (rnd) {
  var r = rnd || Math.random, ids = [], i;
  for (i = 0; i < PM.SUSPECTS.length; i++) { ids.push(PM.SUSPECTS[i].id); }
  PM.shuffle(ids, r);
  var c = { traitor: ids[0], decoy: ids[1], h1: ids[2], h2: ids[3], rest: [ids[4], ids[5]] };
  var sv = PM.SOLES[Math.floor(r() * 2)], so = sv === 'star' ? 'anchor' : 'star';
  var cv = PM.SCARVES[Math.floor(r() * 2)], co = cv === 'red' ? 'blue' : 'red';
  c.sole = {};
  c.scarf = {};
  /* grupo de la huella: traidor, senuelo y h1. Grupo del panuelo: traidor, senuelo y h2 */
  c.sole[c.traitor] = sv; c.sole[c.decoy] = sv; c.sole[c.h1] = sv; c.sole[c.h2] = so; c.sole[c.rest[0]] = so; c.sole[c.rest[1]] = so;
  c.scarf[c.traitor] = cv; c.scarf[c.decoy] = cv; c.scarf[c.h2] = cv; c.scarf[c.h1] = co; c.scarf[c.rest[0]] = co; c.scarf[c.rest[1]] = co;
  c.soleClue = sv;
  c.scarfClue = cv;
  /* coartadas de la primera noche (solo ambiente) */
  c.alibi = {};
  for (i = 0; i < ids.length; i++) { c.alibi[ids[i]] = PM.PLACES[Math.floor(r() * PM.PLACES.length)].id; }
  /* testigos del acto 1: dos personas (no h1) vieron a h1 cerca del camarote del capitan */
  var others = [];
  for (i = 0; i < ids.length; i++) { if (ids[i] !== c.h1) { others.push(ids[i]); } }
  PM.shuffle(others, r);
  c.witnesses = [others[0], others[1]];
  /* secreto inocente de h1 (se descubre en el acto 2) */
  c.secret1 = Math.floor(r() * 2);
  c.secretOf = {};
  for (i = 0; i < ids.length; i++) { c.secretOf[ids[i]] = Math.floor(r() * 2); }
  c.secretOf[c.h1] = c.secret1;
  /* acto 2, por la tarde: tres pescaban juntos en la laguna; otros tres estaban solos (nadie los vio) */
  c.trio = PM.shuffle([c.h1, c.h2, c.rest[1]], r);
  c.alone = PM.shuffle([c.traitor, c.decoy, c.rest[0]], r);
  c.aloneAt = {};
  var spots = PM.shuffle(['camp', 'grove', 'falls'], r);
  for (i = 0; i < 3; i++) { c.aloneAt[c.alone[i]] = spots[i]; }
  return c;
};

/* Datos que conoce la familia: { sole: bool, scarf: bool, voice: bool } -> sospechosos aun posibles */
PM.candidates = function (c, known) {
  var out = [], i, id;
  for (i = 0; i < PM.SUSPECTS.length; i++) {
    id = PM.SUSPECTS[i].id;
    if (known.sole && c.sole[id] !== c.soleClue) { continue; }
    if (known.scarf && c.scarf[id] !== c.scarfClue) { continue; }
    if (known.voice && id !== c.traitor) { continue; }
    if (known.alone && c.alone.indexOf(id) < 0) { continue; }
    if (known.cleared && known.cleared[id]) { continue; }
    out.push(id);
  }
  return out;
};

if (typeof module !== 'undefined') { module.exports = PM; }
