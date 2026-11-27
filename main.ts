// Doppio poster entry — the entrypoint that hands the X post in.
//
// The entry is the X post itself: the agent made doppio-poster.png (an
// original poster about Doppio, the AI note taker for meetings in 60+
// languages), it was posted natively on X from the public account
// @AjtNc1109 with the caption the bounty rules ask for plus the make.fun
// play code, and POST.json at the repository root names that post. All
// this program does is check that address and copy POST.json to /output,
// where the house gate reads it. Nothing written here about the post is
// scored — but a bad address would sink the entry, so it is validated
// before it is copied and a bad one aborts loudly.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The poster the post carries must be in the repository too: the house
// reads the post's counts from X, but an entry whose picture is missing
// from the repo is not the entry the agent made. Refuse to hand in a
// post whose poster file is absent or empty.
const POSTER = 'doppio-poster.png';
let posterBytes;
try {
  posterBytes = statSync(join(here, POSTER)).size;
} catch (err) {
  console.error(`${POSTER} is missing from the repository: ${(err as Error).message}`);
  process.exit(1);
}
if (posterBytes <= 0) {
  console.error(`${POSTER} is empty`);
  process.exit(1);
}

// An X status address: https://x.com/<handle>/status/<digits> (or the
// same on twitter.com). The id must be digits only, and the handle a real
// X handle (letters, digits, underscore, 1-15 chars).
const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]{1,15}\/status\/\d+$/;

const postPath = join(here, 'POST.json');
let post;
try {
  post = JSON.parse(readFileSync(postPath, 'utf8'));
} catch (err) {
  console.error(`POST.json could not be read: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof post?.url !== 'string' || !POST_URL.test(post.url)) {
  console.error(`POST.json does not name a real X status URL: ${JSON.stringify(post)}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
copyFileSync(postPath, join(out, 'POST.json'));
console.log(`doppio poster entry: handed in ${post.url} (${POSTER}, ${posterBytes} bytes)`);
