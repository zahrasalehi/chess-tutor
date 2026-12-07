/* Validates every lesson: legal moves, variations, checkmate labels, required fields.
   Run with: node tests/validate.js */
const { parse, applyS, legal, stateAt, START, attacked, F } = require("../js/engine.js");
const { LESSONS } = require("../js/lessons.js");
const CATS = ["opening", "middle", "end", "strat"];
let errors = 0;
const fail = m => { console.error("✗ " + m); errors++; };
const gen = s => { const o = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = s.b[r][c];
  if (p && (p === p.toUpperCase()) === s.w) { const f = F[c] + (8 - r); legal(s, f).forEach(t => o.push(f + t)); } } return o; };
const inCheck = s => { let kr, kc; s.b.forEach((row, i) => row.forEach((x, j) => { if (x === (s.w ? "K" : "k")) { kr = i; kc = j; } })); return attacked(s.b, kr, kc, !s.w); };
const ids = new Set();
for (const l of LESSONS) {
  for (const k of ["id", "cat", "title", "elo", "side", "steps", "end"]) if (!l[k]) fail(`${l.id}: missing "${k}"`);
  if (ids.has(l.id)) fail(`duplicate id ${l.id}`); ids.add(l.id);
  if (!CATS.includes(l.cat)) fail(`${l.id}: unknown category ${l.cat}`);
  const fen = l.fen || START; let s = stateAt(parse(fen), fen.split(" ")[1] === "w", null); const states = [s];
  l.steps.forEach((st, i) => {
    if (!st[1] || !st[2]) fail(`${l.id} step ${i}: label and text are required`);
    if (!gen(s).includes(st[0])) fail(`${l.id} step ${i}: ${st[0]} is illegal`);
    s = applyS(s, st[0]); states.push(s);
    if (st[1].endsWith("#") && !(inCheck(s) && gen(s).length === 0)) fail(`${l.id} step ${i}: labelled mate but position is not checkmate`);
  });
  l.steps.forEach((st, i) => (st[3] || []).forEach(a => { let t = states[i];
    a[1].split(" ").forEach(m => { if (!gen(t).includes(m)) fail(`${l.id} variation "${a[0]}": ${m} is illegal`); else t = applyS(t, m); }); }));
  console.log(`✓ ${l.id}: ${l.steps.length} moves`);
}
console.log(errors ? `\n${errors} problem(s) found` : `\nAll ${LESSONS.length} lessons are valid`);
process.exit(errors ? 1 : 0);
