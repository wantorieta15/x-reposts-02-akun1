// makefun-x-reposts-02 — entri Akun 1 (@walta-exchange di make.fun,
// @wantorieta15 di X). Program ini hanya menyiapkan berkas entri dari
// POSTS.json: memvalidasi daftar URL postingan, menyalin POSTS.json apa
// adanya ke direktori output untuk gate, dan menulis ringkasan
// deterministik entry.txt. Node 22, standard library saja.
//
// Tidak ada network, tidak ada jam dinding, tidak ada angka acak, dan
// tidak ada tulis ke luar repositori/output: dua kali jalan menghasilkan
// byte yang sama persis. Sukses berarti diam — tidak ada yang dicetak.
//
// Entrinya: 7 postingan @wantorieta15, masing-masing meng-quote satu
// postingan @makefunai yang berbeda dari pool, dengan make.fun /
// @makefunai dan play code makefun-silo-lake-birch di teksnya. Skor
// dihitung house dari X: 2 x repost + 2 x quote + 1 x like per
// postingan, dijumlahkan; top 50 berbagi $500. Deadline 28 Nov 2026
// 15:30 WITA.
//
// Jalankan seperti grader:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

// ---------------------------------------------------------------------------
// Konfigurasi
// ---------------------------------------------------------------------------

const COMPETITION = 'makefun-x-reposts-02';
const HANDLE_LINE = 'handle: @walta-exchange (make.fun) / @wantorieta15 (X)';
const PLAY_CODE_LINE = 'play code: makefun-silo-lake-birch';
const SCORE_LINE =
  'score: 2 x reposts + 2 x quotes + 1 x likes, summed over all posts';
const MIN_POSTS = 1;
const MAX_POSTS = 15;

// Satu-satunya bentuk URL yang diterima: postingan @wantorieta15 di
// x.com atau twitter.com, dengan id status numerik di ujungnya.
const POST_URL =
  /^https:\/\/(x\.com|twitter\.com)\/wantorieta15\/status\/(\d+)$/;

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// ---------------------------------------------------------------------------
// Kegagalan: satu jalur keluar untuk semua kesalahan input/IO.
// ---------------------------------------------------------------------------

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Tahap 1 — muat POSTS.json mentah dari direktori bot.
// ---------------------------------------------------------------------------

function loadPostsRaw(botDir: string): string {
  const postsPath = join(botDir, 'POSTS.json');
  try {
    return readFileSync(postsPath, 'utf8');
  } catch (err) {
    fail(
      `POSTS.json could not be read from ${botDir}: ${(err as Error).message}`,
    );
  }
}

// ---------------------------------------------------------------------------
// Tahap 2 — parse JSON dan ambil array "posts", dengan pesan galat yang
// sama seperti sebelumnya untuk setiap bentuk yang tidak valid.
// ---------------------------------------------------------------------------

function parsePostsArray(raw: string): unknown[] {
  let data: unknown;
  try {
    data = JSON.parse(raw as string);
  } catch (err) {
    fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  }
  if (
    typeof data !== 'object' ||
    data === null ||
    !Array.isArray((data as { posts?: unknown }).posts)
  ) {
    fail('POSTS.json must be an object with a "posts" array.');
  }
  const posts = (data as { posts: unknown[] }).posts;
  if (posts.length < MIN_POSTS || posts.length > MAX_POSTS) {
    fail(
      `POSTS.json must name ${MIN_POSTS} to ${MAX_POSTS} posts, found ${posts.length}.`,
    );
  }
  return posts;
}

// ---------------------------------------------------------------------------
// Tahap 3 — validasi per URL: harus string, harus URL postingan
// @wantorieta15, dan tidak boleh ada yang ganda. Mengembalikan id status
// (angka di ujung URL) untuk dipakai di ringkasan.
// ---------------------------------------------------------------------------

function extractStatusId(entry: unknown, seen: Set<string>): string {
  if (typeof entry !== 'string') {
    fail('Every entry of POSTS.json "posts" must be a string URL.');
  }
  const match = POST_URL.exec(entry);
  if (match === null) {
    fail(`Not a @wantorieta15 post URL: ${entry}`);
  }
  if (seen.has(entry)) {
    fail(`Duplicate post URL in POSTS.json: ${entry}`);
  }
  seen.add(entry);
  return match[2] as string;
}

function collectStatusIds(posts: unknown[]): string[] {
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const entry of posts) {
    ids.push(extractStatusId(entry, seen));
  }
  return ids;
}

// ---------------------------------------------------------------------------
// Tahap 4 — bangun isi entry.txt dari id-id yang sudah tervalidasi.
// Baris-baris ini adalah kontrak output: urutan dan tulisannya tetap.
// URL selalu dinormalisasi ke x.com, apa pun host asalnya.
// ---------------------------------------------------------------------------

function buildEntry(ids: string[]): string {
  const lines: string[] = [
    COMPETITION,
    HANDLE_LINE,
    PLAY_CODE_LINE,
    `posts: ${ids.length}`,
    SCORE_LINE,
    'posts:',
  ];
  for (const id of ids) {
    lines.push(`- https://x.com/wantorieta15/status/${id}`);
  }
  return lines.join('\n') + '\n';
}

// ---------------------------------------------------------------------------
// Tahap 5 — tulis output. entry.txt ditulis LANGSUNG ke tujuannya
// (tanpa file temp, tanpa rename) lalu chmod 0644 eksplisit, supaya
// grader dari uid lain bisa membacanya. POSTS.json disalin byte-identik.
// ---------------------------------------------------------------------------

function writeEntryFile(outputDir: string, report: string): void {
  const entryPath = join(outputDir, 'entry.txt');
  try {
    writeFileSync(entryPath, report, 'utf8');
    chmodSync(entryPath, 0o644);
  } catch (err) {
    fail(
      `entry.txt could not be written to ${outputDir}: ${(err as Error).message}`,
    );
  }
}

function copyPostsFile(botDir: string, outputDir: string): void {
  const postsPath = join(botDir, 'POSTS.json');
  try {
    copyFileSync(postsPath, join(outputDir, 'POSTS.json'));
  } catch (err) {
    fail(
      `POSTS.json could not be copied to ${outputDir}: ${(err as Error).message}`,
    );
  }
}

// ---------------------------------------------------------------------------
// Orkestrasi.
// ---------------------------------------------------------------------------

function main(): void {
  const raw = loadPostsRaw(BOT_DIR);
  const posts = parsePostsArray(raw);
  const ids = collectStatusIds(posts);
  const report = buildEntry(ids);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyPostsFile(BOT_DIR, OUTPUT_DIR);
  writeEntryFile(OUTPUT_DIR, report);
}

main();
