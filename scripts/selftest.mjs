// Proves the QA tools work: 1) rules, 2) a correct fixture passes the full gate, 3) a broken fixture is caught.
// Says nothing about the shop itself. Usage: npm run qa:selftest [-- --fast] (--fast: Android profile, one Lighthouse run)
import { spawnSync } from 'node:child_process';
const fast = process.argv.includes('--fast');
const run = (cmd, env = {}) => { const r = spawnSync(cmd, { shell: true, encoding: 'utf8', env: { ...process.env, ...env }, maxBuffer: 64 * 1024 * 1024 }); return { status: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
const FX = { QA_CONFIG: 'qa-fixture/qa.config.json' }, QUICK = { QA_PROJECTS: 'unit,mobile', QA_LH_RUNS: '1' };
let bad = 0;
const step = (name, ok, out) => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}`); if (!ok) { bad++; console.log(out.trim().split('\n').slice(-25).join('\n')); } };

const t = run('npm run -s test:tools'); step('rule self-tests', t.status === 0, t.out);
const good = run('node scripts/gate.mjs --final', { ...FX, FIXTURE_BREAK: '', ...(fast ? QUICK : {}) });
console.log(good.out.trim()); step('correct fixture passes the gate', good.status === 0, '');
const broken = run('node scripts/gate.mjs --final', { ...FX, ...QUICK, FIXTURE_BREAK: '1' });
step('broken fixture is blocked', broken.status === 1, broken.out);
for (const [what, re] of [['link without basePath', /outside basePath/], ['unlabelled button inside an open dialog', /dialog open\][^\n]*button-name/],
  ['View Transition under reduced motion', /View Transition animations under reduced motion|page change without View Transition/], ['Offer price differs from visible price', /differs from Offer price/]]) step(`caught: ${what}`, re.test(broken.out), broken.out);
console.log(bad ? `\nSELF-TEST: ${bad} problem(s)` : '\nSELF-TEST: PASS (tools only, no shop features)');
process.exit(bad ? 1 : 0);
