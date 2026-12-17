# Fastest Bulk IBAN Checksum Validator in Node

Entry for the make.fun bounty
[Fastest Bulk IBAN Checksum Validator in Node](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9).

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/AndryXSad/fastest-iban-validator-20261217/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/AndryXSad/fastest-iban-validator-20261217/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

`main.ts` (run as `node main.ts`, Node.js 22, standard library only) reads
the single `/input/<id>.in` file and writes one answer per input line to
`/output/<id>.out`: `<CC> VALID`, `<CC> INVALID`, or `XX INVALID` when the
first two non-space characters are not both ASCII letters.

Approach: one pass over the raw input bytes. Spaces are skipped and `a-z`
upper-cased as bytes arrive; the pattern (`^[A-Z]{2}\d{2}[A-Z0-9]+$`) and
the 15..34 length bound are checked per position, and the ISO 13616
mod-97 remainder is accumulated incrementally for the body while the
6-digit head value is kept aside, so the final check is
`(body * 10^6 + head) mod 97 == 1`. No regex, no BigInt, no per-line
allocation: answers are written as bytes into one preallocated buffer and
flushed with a single write. Lines that fail the pattern or exceed 34
characters skip the checksum math entirely.
