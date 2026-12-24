// Prints one hash of everything a build is made from: this repository's commit and the package list and
// counts that scripts/fetch-packages.mjs wrote. The deployed site carries it as /build-fingerprint.txt, so the hourly run can skip
// the build and upload when nothing changed since the live site was built.
//
//   node scripts/fingerprint.mjs <commit>

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hash = createHash('sha256').update(`commit ${process.argv[2] ?? ''}\n`);
hash.update(readFileSync(join(root, 'src/data/packages.json')));
hash.update(readFileSync(join(root, 'src/data/package-counts.json')));
console.log(hash.digest('hex'));
