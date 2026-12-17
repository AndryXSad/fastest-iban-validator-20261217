// Fastest bulk IBAN checksum validator (ISO 13616 mod-97).
// One pass over the raw input bytes: spaces skipped, a-z upper-cased in
// place, pattern/length checked per position, and the mod-97 remainder
// accumulated for the body (chars 4..end) while the 6-digit head value
// (two letters as 10-35 plus the two check digits) is kept aside.
// Final value = (body * 10^6 + head) mod 97, valid iff it equals 1.
// No regex, no BigInt, no per-line allocation; answers are written as
// bytes into one preallocated buffer and flushed with a single write.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const names = readdirSync(inDir);
let inName = names[0];
for (let i = 0; i < names.length; i++) {
  if (names[i].endsWith('.in')) { inName = names[i]; break; }
}
const buf = readFileSync(inDir + '/' + inName);
const n = buf.length;
// Worst case answer is 11 bytes ("XX INVALID\n") per input line, and a
// line is at least 1 byte, so this bound always fits.
const out = Buffer.allocUnsafe(n * 11 + 11);
let op = 0;

// Per-line state.
let len = 0;      // non-space characters seen on this line
let c0 = 88;      // 'X'
let c1 = 88;      // 'X'
let ok = 1;       // pattern still possible and length not yet over 34
let head = 0;     // numeric value of first 4 chars (6 digits when ok)
let rem = 0;      // running mod-97 remainder of chars from position 4

function endLine(): void {
  if (len < 2) { c0 = 88; c1 = 88; }
  let valid = 0;
  if (ok === 1 && len >= 15 && len <= 34) {
    valid = ((rem % 97) * 1000000 + head) % 97 === 1 ? 1 : 0;
  }
  out[op++] = c0;
  out[op++] = c1;
  out[op++] = 32; // space
  if (valid === 1) {
    out[op++] = 86; out[op++] = 65; out[op++] = 76; out[op++] = 73; out[op++] = 68; // VALID
  } else {
    out[op++] = 73; out[op++] = 78; out[op++] = 86; out[op++] = 65;
    out[op++] = 76; out[op++] = 73; out[op++] = 68; // INVALID
  }
  out[op++] = 10; // LF
  len = 0; c0 = 88; c1 = 88; ok = 1; head = 0; rem = 0;
}

for (let i = 0; i < n; i++) {
  let b = buf[i];
  if (b === 10) { endLine(); continue; }
  if (b === 32) continue;
  if (b >= 97 && b <= 122) b -= 32; // a-z -> A-Z
  const pos = len++;
  if (pos === 0) {
    if (b >= 65 && b <= 90) { c0 = b; head = (b - 55) * 10000; }
    else ok = 0;
  } else if (pos === 1) {
    if (ok === 1 && b >= 65 && b <= 90) { c1 = b; head += (b - 55) * 100; }
    else { c0 = 88; c1 = 88; ok = 0; }
  } else if (ok === 1) {
    if (pos === 2 || pos === 3) {
      if (b >= 48 && b <= 57) head += (b - 48) * (pos === 2 ? 10 : 1);
      else ok = 0;
    } else if (pos > 33) {
      ok = 0; // too long; keep scanning only for the line end / CC
    } else if (b >= 48 && b <= 57) {
      rem = rem * 10 + (b - 48);
      if (rem > 1e13) rem %= 97;
    } else if (b >= 65 && b <= 90) {
      rem = rem * 100 + (b - 55);
      if (rem > 1e13) rem %= 97;
    } else {
      ok = 0;
    }
  }
}
// A final line without a trailing LF still gets its answer; a trailing
// LF (or an empty file) starts no further line.
if (n > 0 && buf[n - 1] !== 10) endLine();

writeFileSync(outDir + '/' + inName.replace(/\.in$/, '.out'), out.subarray(0, op));
