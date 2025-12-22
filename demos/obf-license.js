// Obfuscated-ish password check (method: зміна представлення).
// Usage: node obf-license.js <passphrase>

// Password "DEMO-PASS-123" represented as shuffled char codes,
// then XORed with a small key and reordered back at runtime.
const obf = {
  key: 37,
  idx: [4, 1, 6, 0, 3, 2, 5, 7, 9, 8, 10, 11, 12],
  data: [97, 108, 90, 97, 108, 102, 102, 104, 20, 88, 82, 79, 80]
};

function reconstruct() {
  const arr = Array(obf.data.length);
  obf.data.forEach((v, i) => {
    const decoded = String.fromCharCode(v ^ obf.key);
    const target = obf.idx[i];
    arr[target] = decoded;
  });
  return arr.join('');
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

