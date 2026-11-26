// Entri makefun-x-reposts-02 (Node 22, standard library saja): menyalin
// POSTS.json dari root repositori ke <MAKEFUN_OUTPUT_DIR>/POSTS.json, tempat
// gate membacanya, dan menulis ringkasan deterministik ke
// <MAKEFUN_OUTPUT_DIR>/entry.txt. Tidak ada network request, tidak ada jam
// (wall clock), tidak ada file di luar repositori: dua kali jalan menulis
// byte yang sama, karena laporan tidak memuat tanggal, jam, atau nilai acak.
//
// Entrinya adalah postingannya sendiri: 7 postingan @wantorieta15 di X,
// masing-masing meng-quote postingan @makefunai yang berbeda dari pool,
// dengan make.fun / @makefunai dan play code makefun-silo-lake-birch di
// teks masing-masing. Skor dihitung house dari X: 2 x repost + 2 x quote
// + 1 x like per postingan, dijumlahkan; top 50 berbagi $500.
// Deadline: 28 Nov 2026 15:30 WITA.
//
// Jalankan seperti grader:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// Sukses: tidak mencetak apa-apa.

import { chmodSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/wantorieta15\/status\/(\d+)$/;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const postsPath = join(BOT_DIR, 'POSTS.json');
let raw: string;
try {
  raw = readFileSync(postsPath, 'utf8');
} catch (err) {
  fail(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
}

let data: unknown;
try {
  data = JSON.parse(raw as string);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

if (typeof data !== 'object' || data === null || !Array.isArray((data as { posts?: unknown }).posts)) {
  fail('POSTS.json must be an object with a "posts" array.');
}
const posts = (data as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 15) {
  fail(`POSTS.json must name 1 to 15 posts, found ${posts.length}.`);
}

const ids: string[] = [];
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string') {
    fail('Every entry of POSTS.json "posts" must be a string URL.');
  }
  const match = POST_URL.exec(post);
  if (match === null) {
    fail(`Not a @wantorieta15 post URL: ${post}`);
  }
  if (seen.has(post)) {
    fail(`Duplicate post URL in POSTS.json: ${post}`);
  }
  seen.add(post);
  ids.push(match[2] as string);
}

mkdirSync(OUTPUT_DIR, { recursive: true });

// Salinan byte-identik untuk gate: gate membaca POSTS.json dari output.
try {
  copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  fail(`POSTS.json could not be copied to ${OUTPUT_DIR}: ${(err as Error).message}`);
}

// Ringkasan entri, ditulis LANGSUNG ke entry.txt (tanpa file temp, tanpa
// rename) lalu chmod 0644 eksplisit, supaya grader bisa membacanya.
// Isinya hanya berasal dari POSTS.json, tanpa tanggal/jam, jadi deterministik.
const lines: string[] = [
  'makefun-x-reposts-02',
  'handle: @walta-exchange (make.fun) / @wantorieta15 (X)',
  'play code: makefun-silo-lake-birch',
  `posts: ${posts.length}`,
  'score: 2 x reposts + 2 x quotes + 1 x likes, summed over all posts',
  'posts:',
];
for (const id of ids) {
  lines.push(`- https://x.com/wantorieta15/status/${id}`);
}
const report = lines.join('\n') + '\n';
const entryPath = join(OUTPUT_DIR, 'entry.txt');
try {
  writeFileSync(entryPath, report, 'utf8');
  chmodSync(entryPath, 0o644);
} catch (err) {
  fail(`entry.txt could not be written to ${OUTPUT_DIR}: ${(err as Error).message}`);
}
