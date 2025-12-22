// Attack-check: automatically "extracts" passwords from the demo scripts
// and proves they work by running the targets with the recovered passwords.
// Usage: node attack-check.js

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = __dirname;

function extractPlainPass() {
  const txt = fs.readFileSync(path.join(root, 'plain-license.js'), 'utf8');
  const m = txt.match(/const\s+PASS\s*=\s*['"]([^'"]+)['"]/);
  if (!m) throw new Error('Plain pass not found');
  return m[1];
}

function extractObfPass() {
  const txt = fs.readFileSync(path.join(root, 'obf-license.js'), 'utf8');
  const keyMatch = txt.match(/key:\s*(\d+)/);
  const dataMatch = txt.match(/data:\s*\[([^\]]+)\]/);
  if (!keyMatch || !dataMatch) throw new Error('Obf data not found');
  const key = parseInt(keyMatch[1], 10);
  const data = dataMatch[1]
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => parseInt(s, 10));
  const pass = data.map((v) => String.fromCharCode(v ^ key)).join('');
  return pass;
}

function run(script, pass) {
  const res = spawnSync(process.execPath, [path.join(root, script), pass], { encoding: 'utf8' });
  return {
    code: res.status,
    out: (res.stdout || '').trim(),
    err: (res.stderr || '').trim()
  };
}

function attack(label, script, extractor) {
  const recovered = extractor();
  const wrong = 'WRONG';
  const bad = run(script, wrong);
  const good = run(script, recovered);
  return { label, recovered, bad, good };
}

const results = [
  attack('plain', 'plain-license.js', extractPlainPass),
  attack('obf', 'obf-license.js', extractObfPass)
];

console.log('=== ATTACK CHECK (password extraction + execution) ===');
results.forEach((r) => {
  console.log(`\n[${r.label}]`);
  console.log(`recovered password: ${r.recovered}`);
  console.log(`WRONG -> exit ${r.bad.code}, out: "${r.bad.out}"`);
  console.log(`GOOD  -> exit ${r.good.code}, out: "${r.good.out}"`);
});

