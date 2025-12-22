// Automated check for both plain and obfuscated license demos.
// Runs each script with bad and good passphrases.
const { spawnSync } = require('child_process');
const path = require('path');

const demos = [
  { name: 'plain', file: 'plain-license.js' },
  { name: 'obf', file: 'obf-license.js' }
];

const root = __dirname;
const GOOD = 'DEMO-PASS-123';
const BAD = 'WRONG';

function runDemo(demo, pass) {
  const res = spawnSync(process.execPath, [path.join(root, demo.file), pass], { encoding: 'utf8' });
  return {
    pass,
    code: res.status,
    out: (res.stdout || '').trim()
  };
}

const report = demos.map((demo) => {
  const bad = runDemo(demo, BAD);
  const good = runDemo(demo, GOOD);
  return { demo: demo.name, bad, good };
});

console.log('=== DEMO LICENSE CHECK REPORT ===');
report.forEach(({ demo, bad, good }) => {
  console.log(`\n[${demo}]`);
  console.log(`  BAD  (${bad.pass}) -> exit ${bad.code}, out: "${bad.out}"`);
  console.log(`  GOOD (${good.pass}) -> exit ${good.code}, out: "${good.out}"`);
});

