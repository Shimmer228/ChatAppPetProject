// Simple password check without obfuscation.
// Usage: node plain-license.js <passphrase>
const PASS = 'DEMO-PASS-123';

const input = process.argv[2] || '';
const ok = input === PASS;

if (ok) {
  console.log('ACCESS GRANTED');
  process.exit(0);
} else {
  console.log('ACCESS DENIED');
  process.exit(1);
}

