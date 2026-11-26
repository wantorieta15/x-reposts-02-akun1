// Entri Akun 1 (@walta-exchange di make.fun, @wantorieta15 di X) untuk
// bounty makefun-x-reposts-02: "Get the most reposts and likes on
// make.fun's newest X posts". Tugas program ini sempit saja: ambil daftar
// URL postingan dari POSTS.json, periksa satu per satu, lalu hasilkan dua
// berkas di direktori output — POSTS.json disalin apa adanya dan entry.txt
// berisi ringkasan yang selalu sama untuk input yang sama.
//
// Isi entry.txt adalah kontrak dengan grader, jadi susunan dan ejaan
// barisnya dijaga tetap. Yang boleh berubah hanya cara program sampai ke
// sana, bukan hasil akhirnya.
//
// Batasan yang dipegang teguh: Node 22 dengan standard library saja.
// Tanpa request jaringan, tanpa membaca jam, tanpa angka acak, dan tanpa
// menulis ke mana pun di luar direktori output. Dijalankan dua kali,
// hasilnya byte-identik. Kalau berhasil, program diam total.
//
// Cara jalan (persis seperti grader):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Konteks bounty: 7 postingan @wantorieta15, tiap-tiap meng-quote satu
// postingan @makefunai yang berlainan, dengan play code
// makefun-silo-lake-birch di teksnya. Skor dihitung house: tiap postingan
// 2 x repost + 2 x quote + 1 x like, dijumlahkan; 50 besar berbagi $500.
// Batas akhir 28 Nov 2026 pukul 15:30 WITA.

import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';

// Nilai-nilai tetap yang muncul di ringkasan maupun di aturan validasi.
const COMP_ID = 'makefun-x-reposts-02';
const HANDLE_TEXT = 'handle: @walta-exchange (make.fun) / @wantorieta15 (X)';
const PLAY_CODE_TEXT = 'play code: makefun-silo-lake-birch';
const SCORE_TEXT =
  'score: 2 x reposts + 2 x quotes + 1 x likes, summed over all posts';
const MIN_COUNT = 1;
const MAX_COUNT = 15;

// Pola satu-satunya URL yang sah: postingan @wantorieta15 di x.com atau
// twitter.com, diakhiri id status berupa angka. Grup kedua menangkap id
// itu untuk dipakai di ringkasan (host selalu dinormalisasi ke x.com).
const POST_PATTERN =
  /^https:\/\/(x\.com|twitter\.com)\/wantorieta15\/status\/(\d+)$/;

// Lokasi baca dan lokasi tulis diambil dari environment grader; nilai
// bawaan mengikuti konvensi make.fun (/bot masuk, /output keluar).
const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Semua kegagalan berhenti di sini: satu baris ke stderr, keluar kode 1.
// Tidak ada pengecualian yang lolos ke atas, tidak ada jejak setengah jadi
// yang dibiarkan seolah-olah berhasil.
function abort(message: string): never {
  console.error(message);
  process.exit(1);
}

// Langkah pertama: baca POSTS.json mentah sebagai teks. Isinya belum
// diartikan di sini — parsing ditangani langkah berikutnya supaya pesan
// galat baca berkas dan galat JSON tidak tercampur.
function readPostsDocument(botDir: string): string {
  const sourcePath = join(botDir, 'POSTS.json');
  try {
    return readFileSync(sourcePath, 'utf8');
  } catch (err) {
    abort(
      `POSTS.json could not be read from ${botDir}: ${(err as Error).message}`,
    );
  }
}

// Langkah kedua: ubah teks mentah menjadi daftar postingan. Yang diterima
// hanya objek JSON dengan kunci "posts" berisi array; jumlahnya dibatasi
// 1 sampai 15 mengikuti aturan bounty. Setiap bentuk lain ditolak dengan
// pesan yang menjelaskan apa yang salah.
function decodePostList(raw: string): unknown[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw as string);
  } catch (err) {
    abort(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !Array.isArray(posts)
  ) {
    abort('POSTS.json must be an object with a "posts" array.');
  }
  if (posts.length < MIN_COUNT || posts.length > MAX_COUNT) {
    abort(
      `POSTS.json must name ${MIN_COUNT} to ${MAX_COUNT} posts, found ${posts.length}.`,
    );
  }
  return posts;
}

// Langkah ketiga: periksa satu entri daftar. Entri harus berupa string,
// harus cocok dengan pola URL postingan @wantorieta15, dan belum pernah
// muncul sebelumnya. Kalau lolos, kembalikan id statusnya.
function statusIdOf(entry: unknown, alreadySeen: Set<string>): string {
  if (typeof entry !== 'string') {
    abort('Every entry of POSTS.json "posts" must be a string URL.');
  }
  const found = POST_PATTERN.exec(entry);
  if (found === null) {
    abort(`Not a @wantorieta15 post URL: ${entry}`);
  }
  if (alreadySeen.has(entry)) {
    abort(`Duplicate post URL in POSTS.json: ${entry}`);
  }
  alreadySeen.add(entry);
  return found[2] as string;
}

// Terapkan pemeriksaan di atas ke seluruh daftar, urut dari pertama
// sampai terakhir, dan kumpulkan id-id status yang lolos.
function gatherStatusIds(list: unknown[]): string[] {
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const entry of list) {
    ids.push(statusIdOf(entry, seen));
  }
  return ids;
}

// Satu baris daftar postingan di ringkasan. Host selalu x.com walau URL
// asal memakai twitter.com, dan id ditulis apa adanya tanpa ubahan.
function formatPostLine(id: string): string {
  return `- https://x.com/wantorieta15/status/${id}`;
}

// Langkah keempat: susun teks entry.txt dari id-id yang sudah lolos.
// Tiap id menjadi satu baris lewat formatPostLine di atas. Baris
// penutup selalu diakhiri newline, termasuk baris terakhir.
function renderSummary(ids: string[]): string {
  const head: string[] = [
    COMP_ID,
    HANDLE_TEXT,
    PLAY_CODE_TEXT,
    `posts: ${ids.length}`,
    SCORE_TEXT,
    'posts:',
  ];
  const body = ids.map((id) => formatPostLine(id));
  return [...head, ...body].join('\n') + '\n';
}

// Langkah kelima (a): tulis ringkasan ke <output>/entry.txt. Ditulis
// langsung ke berkas tujuan — tanpa berkas sementara dan tanpa rename —
// lalu mode 0644 dipasang eksplisit supaya grader yang berjalan sebagai
// uid lain tetap bisa membaca berkasnya.
function saveSummary(outDir: string, text: string): void {
  const target = join(outDir, 'entry.txt');
  try {
    writeFileSync(target, text, 'utf8');
    chmodSync(target, 0o644);
  } catch (err) {
    abort(
      `entry.txt could not be written to ${outDir}: ${(err as Error).message}`,
    );
  }
}

// Langkah kelima (b): salin POSTS.json dari direktori bot ke direktori
// output tanpa mengubah satu byte pun — gate membacanya dari sana.
function mirrorPostsFile(botDir: string, outDir: string): void {
  try {
    copyFileSync(join(botDir, 'POSTS.json'), join(outDir, 'POSTS.json'));
  } catch (err) {
    abort(
      `POSTS.json could not be copied to ${outDir}: ${(err as Error).message}`,
    );
  }
}

// Alur utama: baca, uraikan, periksa, susun, lalu tulis. Direktori
// output dibuat dulu (rekursif) supaya kedua penulisan di bawah tidak
// gagal hanya karena direktorinya belum ada.
function run(): void {
  const raw = readPostsDocument(BOT_DIR);
  const list = decodePostList(raw);
  const ids = gatherStatusIds(list);
  const text = renderSummary(ids);
  mkdirSync(OUT_DIR, { recursive: true });
  mirrorPostsFile(BOT_DIR, OUT_DIR);
  saveSummary(OUT_DIR, text);
}

run();
