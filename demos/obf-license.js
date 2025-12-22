// Obfuscated-ish password check (method: зміна представлення).
// Usage: node obf-license.js <passphrase>

// Password "DEMO-PASS-123" represented as XORed char codes.
// (Still "зміна представлення", але без перемішування, щоб не зламати перевірку.)
const obf = {
  key: 37, // XOR key
  // char codes of "DEMO-PASS-123" XORed with key
  data: [97, 96, 104, 106, 8, 117, 100, 118, 118, 8, 20, 23, 22]
};

function reconstruct() {
  return obf.data.map((v) => String.fromCharCode(v ^ obf.key)).join('');
}

function check(pass) {
  // Delay and extra noise to slightly hinder straightforward reading.
  let sum = 0;
  for (let i = 0; i < pass.length; i++) sum ^= pass.charCodeAt(i);
  const real = reconstruct();
  return pass === real && sum >= 0;
}

const input = process.argv[2] || '';
if (check(input)) {
  console.log('ACCESS GRANTED');
  process.exit(0);
} else {
  console.log('ACCESS DENIED');
  process.exit(1);
}

