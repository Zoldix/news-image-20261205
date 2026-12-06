// news-image-20261205 entry (Node 22, standard library only, no network).
// The image is the entry.png beside this file; the program copies it to
// /output/entry.png (or $MAKEFUN_OUTPUT_DIR when set, for local runs).
// Before copying it checks the file is a whole PNG inside the gate:
// at most 1 MiB, at most 1024 by 1024 pixels, a valid IHDR header and a
// closing IEND trailer. A failed check exits 1 with the reason on stderr.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const MAX_BYTES = 1048576;
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

const src = new URL('./entry.png', import.meta.url);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const dest = join(outDir, 'entry.png');

const bytes = readFileSync(src);
const problems = pngProblems(bytes);
if (problems.length > 0) {
  for (const p of problems) console.error(`main.ts: entry.png refused: ${p}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dest);
const sha = createHash('sha256').update(bytes).digest('hex');
const size = pngSize(bytes);
console.log(
  `wrote ${dest} (${bytes.length.toLocaleString('en-US')} bytes, ` +
  `${size.width}x${size.height}, sha256 ${sha})`,
);

/** Every gate problem in the PNG's bytes, or [] when it is inside the gate. */
function pngProblems(b: Buffer): string[] {
  const found: string[] = [];
  if (b.length > MAX_BYTES) {
    found.push(`is ${b.length.toLocaleString('en-US')} bytes (max ${MAX_BYTES.toLocaleString('en-US')})`);
  }
  const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 8 || !pngSig.every((v, i) => b[i] === v)) {
    found.push('is not a PNG (bad signature)');
    return found;
  }
  if (b.length < 24 || b.toString('ascii', 12, 16) !== 'IHDR') {
    found.push('has no IHDR chunk');
    return found;
  }
  if (b.readUInt32BE(8) !== 13) {
    found.push('has a malformed IHDR chunk');
    return found;
  }
  const size = pngSize(b);
  if (size.width > MAX_WIDTH || size.height > MAX_HEIGHT) {
    found.push(`is ${size.width}x${size.height} pixels (max ${MAX_WIDTH}x${MAX_HEIGHT})`);
  }
  if (size.width < 1 || size.height < 1) {
    found.push(`is ${size.width}x${size.height} pixels (min 1x1)`);
  }
  // Walk the chunks to the end: every chunk must fit inside the file,
  // and the last 12 bytes must be the IEND trailer (length 0 + 'IEND' + CRC).
  let at = 8;
  let sawIend = false;
  while (at + 8 <= b.length) {
    const len = b.readUInt32BE(at);
    const type = b.toString('ascii', at + 4, at + 8);
    if (at + 12 + len > b.length) {
      found.push(`chunk ${type} overruns the file`);
      break;
    }
    const crcAt = at + 8 + len;
    at += 12 + len;
    if (type === 'IEND') {
      sawIend = true;
      if (b.readUInt32BE(crcAt) !== 0xae426082) {
        found.push('has a bad IEND CRC');
      }
      break;
    }
  }
  if (!sawIend) found.push('has no IEND trailer');
  else if (at !== b.length) found.push('has trailing bytes after IEND');
  return found;
}

/** A PNG's width and height in pixels from its IHDR chunk. */
function pngSize(b: Buffer): { width: number; height: number } {
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
