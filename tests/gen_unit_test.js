// Unit checks for drill generator (verbs participle + BAT modal) using TS transpile on the fly.
const path = require("path");
const fs = require("fs");
const Module = require("module");
const ts = require("/app/frontend/node_modules/typescript");
const ROOT = "/app/frontend";
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (req, parent, ...rest) {
  if (req.startsWith("@/")) req = path.join(ROOT, req.slice(2));
  for (const ext of ["", ".ts", ".tsx"]) {
    if (fs.existsSync(req + ext) && fs.statSync(req + ext).isFile()) return req + ext;
  }
  return origResolve.call(this, req, parent, ...rest);
};
require.extensions[".ts"] = function (m, filename) {
  const out = ts.transpileModule(fs.readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019, esModuleInterop: true } });
  m._compile(out.outputText, filename);
};
const { generateExercise } = require(path.join(ROOT, "src/practice/generator.ts"));
const { evaluate } = require(path.join(ROOT, "src/practice/evaluate.ts"));
const { VERBS } = require(path.join(ROOT, "src/data/verbs.ts"));

let fails = [];
const seen = { stopPlain: null, stopPast: null, passive: [], batModals: {}, ppCount: 0 };
for (let i = 0; i < 40000; i++) {
  const ex = generateExercise("verbs", "fill");
  if (ex.blankLabel && ex.blankLabel.startsWith("Pasado Participio")) {
    seen.ppCount++;
    if (!ex.instruction.includes("Pasado Participio")) fails.push("pp instruction missing label: " + ex.instruction);
    const r = evaluate([ex.answer], [...ex.accepted, ex.full]);
    if (r.verdict !== "correct") fails.push("pp answer not correct: " + ex.answer);
    if (ex.instruction.includes("voz pasiva")) {
      if (seen.passive.length < 5) seen.passive.push(`${ex.before}___${ex.after} -> ${ex.answer} | ${ex.hint} | full=${ex.full}`);
      if (!/^(I|You|He|She|It|We|They) (am|is|are|was|were) $/.test(ex.before)) fails.push("passive before odd: " + JSON.stringify(ex.before));
      const rf = evaluate([ex.full], [...ex.accepted, ex.full]);
      if (rf.verdict !== "correct") fails.push("passive full sentence not accepted: " + ex.full);
    } else {
      const parts = ex.hint.split(", ");
      if (parts[2] !== "___" || parts[1] === "___") fails.push("pp hint wrong slot: " + ex.hint);
      if (ex.instruction.includes("“stop”")) seen.stopPlain = ex.hint;
    }
    if (ex.options && !ex.options.includes(ex.answer)) fails.push("options missing answer " + ex.answer);
    if (ex.options && new Set(ex.options).size !== ex.options.length) fails.push("dup options " + ex.options);
  }
  if (ex.blankLabel && ex.blankLabel.startsWith("Pasado Simple") && ex.instruction.includes("“stop”")) seen.stopPast = ex.hint;
}
// warn passive context
const warnPassive = (() => { for (let i = 0; i < 300000; i++) { const ex = generateExercise("verbs", "fill"); if (ex.instruction.includes("“warn”") && ex.instruction.includes("voz pasiva") && ex.before === "I was ") return ex; } })();
for (let i = 0; i < 20000; i++) {
  const ex = generateExercise("bat-modal", "mixed");
  const m = (ex.full || "").match(/\b(can|could|may|might|must|shall|should|will|would|gonna|wanna)\b/i);
  const k = m ? m[1].toLowerCase() : "?";
  seen.batModals[k] = (seen.batModals[k] || 0) + 1;
  if (/\b(can|could) be able\b/i.test(ex.full) || /^(can|could)\b/i.test(ex.full)) fails.push("BAT can/could exercise: " + ex.full);
}
const allTopicCanCould = (() => { let n = 0; for (let i = 0; i < 20000; i++) { const ex = generateExercise("all", "mixed"); if (/\b(can|could) be able\b/i.test(ex.full) && ex.tag === "MM1.B") n++; } return n; })();
const intransitive = ["rain", "die", "arrive", "sleep", "happen", "fall", "go", "come", "cry", "laugh", "smile", "survive", "travel", "wait", "lie", "sit", "swim", "run", "walk", "climb", "rise", "exist", "belong", "apologise", "snow"];
const m1Intrans = VERBS.filter((v) => v.group === "M1.A" && intransitive.includes(v.en)).map((v) => v.en);
console.log(JSON.stringify({ ppCount: seen.ppCount, stopPlain: seen.stopPlain, stopPast: seen.stopPast, passiveSamples: seen.passive, warnPassive: warnPassive && { before: warnPassive.before, answer: warnPassive.answer, hint: warnPassive.hint, label: warnPassive.blankLabel }, batModals: seen.batModals, allTopicCanCould, m1IntransitiveInPassiveDrill: m1Intrans, fails: fails.slice(0, 15), failCount: fails.length }, null, 2));
