// Entri Akun 1 untuk bounty makefun-x-reposts-02 di make.fun.
// Akun make.fun: @walta-exchange; akun X: @wantorieta15.
// Program ini hanya melakukan satu pekerjaan kecil: membaca POSTS.json,
// memeriksa setiap URL di dalamnya, lalu menulis dua berkas ke direktori
// output — salinan POSTS.json yang tidak berubah satu byte pun, dan
// entry.txt berisi ringkasan deterministik.
//
// entry.txt adalah bagian yang dibaca grader, jadi isi dan urutan
// barisnya tidak boleh berubah. Yang ditulis ulang di sini hanyalah cara
// program mencapai hasil itu: nama fungsi, susunan langkah, dan kata-kata
// penjelas. Keluaran untuk input yang sama tetap identik.
//
// Aturan main: Node 22, standard library saja. Tidak ada permintaan
// jaringan, tidak ada pembacaan jam, tidak ada angka acak, dan tidak ada
// tulisan ke luar direktori output. Dua kali jalan, dua kali hasil yang
// sama persis. Kalau sukses, program tidak mencetak apa pun.
//
// Menjalankan seperti grader:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Latar bounty: 9 postingan @wantorieta15, masing-masing meng-quote satu
// postingan @makefunai yang berbeda, dengan play code
// makefun-silo-lake-birch. Skor dihitung house: tiap postingan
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

// Baris-baris tetap di ringkasan, dan batas jumlah postingan bounty.
const COMPETITION = 'makefun-x-reposts-02';
const HANDLE_LINE = 'handle: @walta-exchange (make.fun) / @wantorieta15 (X)';
const PLAY_CODE_LINE = 'play code: makefun-silo-lake-birch';
const SCORE_LINE =
  'score: 2 x reposts + 2 x quotes + 1 x likes, summed over all posts';
const MIN_POSTS = 1;
const MAX_POSTS = 15;

// Satu-satunya bentuk URL yang diterima: postingan @wantorieta15 di
// x.com atau twitter.com, diakhiri id status angka. Grup kedua menangkap
// id itu; host di ringkasan selalu ditulis x.com.
const POST_URL_RE =
  /^https:\/\/(x\.com|twitter\.com)\/wantorieta15\/status\/(\d+)$/;

// Direktori baca dan tulis berasal dari environment grader; kalau tidak
// disetel, pakai konvensi make.fun (/bot masuk, /output keluar).
const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Setiap kegagalan berakhir di sini: satu baris ke stderr, keluar kode 1.
// Tidak ada pengecualian yang lolos, tidak ada berkas setengah jadi yang
// dibiarkan seolah-olah berhasil.
function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

// Ambil POSTS.json mentah sebagai teks. Di sini belum diartikan —
// penguraian JSON dilakukan fungsi berikutnya, supaya galat baca berkas
// dan galat isi JSON punya pesannya masing-masing.
function loadPostsText(botDir: string): string {
  const path = join(botDir, 'POSTS.json');
  try {
    return readFileSync(path, 'utf8');
  } catch (err) {
    fail(
      `POSTS.json could not be read from ${botDir}: ${(err as Error).message}`,
    );
  }
}

// Uraikan teks mentah menjadi daftar postingan. Yang diterima hanya objek
// JSON dengan kunci "posts" berisi array berisi 1 sampai 15 entri,
// mengikuti aturan bounty. Bentuk lain ditolak dengan pesan yang
// menjelaskan apa yang salah.
function parsePosts(text: string): unknown[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (err) {
    fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  }
  if (typeof data !== 'object' || data === null) {
    fail('POSTS.json must be an object with a "posts" array.');
  }
  const posts = (data as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    fail('POSTS.json must be an object with a "posts" array.');
  }
  if (posts.length < MIN_POSTS || posts.length > MAX_POSTS) {
    fail(
      `POSTS.json must name ${MIN_POSTS} to ${MAX_POSTS} posts, found ${posts.length}.`,
    );
  }
  return posts;
}

// Periksa satu entri daftar: harus string, harus cocok dengan pola URL
// postingan @wantorieta15, dan belum pernah muncul sebelumnya. Kalau
// lolos, kembalikan id statusnya.
function extractStatusId(url: unknown, seen: Set<string>): string {
  if (typeof url !== 'string') {
    fail('Every entry of POSTS.json "posts" must be a string URL.');
  }
  const match = POST_URL_RE.exec(url);
  if (match === null) {
    fail(`Not a @wantorieta15 post URL: ${url}`);
  }
  if (seen.has(url)) {
    fail(`Duplicate post URL in POSTS.json: ${url}`);
  }
  seen.add(url);
  return match[2] as string;
}

// Jalankan pemeriksaan di atas untuk seluruh daftar, dari pertama sampai
// terakhir, dan kumpulkan id-id status yang lolos.
function collectStatusIds(posts: unknown[]): string[] {
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const url of posts) {
    ids.push(extractStatusId(url, seen));
  }
  return ids;
}

// Susun teks entry.txt dari id-id yang sudah lolos. Tiap id menjadi satu
// baris postingan dengan host x.com, dan baris terakhir pun diakhiri
// newline.
function buildEntryText(ids: string[]): string {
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

// Tulis ringkasan ke <output>/entry.txt, langsung ke berkas tujuan —
// tanpa berkas sementara dan tanpa rename — lalu pasang mode 0644 secara
// eksplisit supaya grader yang berjalan sebagai uid lain tetap bisa
// membacanya.
function writeEntry(outDir: string, text: string): void {
  const target = join(outDir, 'entry.txt');
  try {
    writeFileSync(target, text, 'utf8');
    chmodSync(target, 0o644);
  } catch (err) {
    fail(
      `entry.txt could not be written to ${outDir}: ${(err as Error).message}`,
    );
  }
}

// Salin POSTS.json dari direktori bot ke direktori output tanpa mengubah
// satu byte pun — gate membacanya dari sana.
function copyPosts(botDir: string, outDir: string): void {
  try {
    copyFileSync(join(botDir, 'POSTS.json'), join(outDir, 'POSTS.json'));
  } catch (err) {
    fail(
      `POSTS.json could not be copied to ${outDir}: ${(err as Error).message}`,
    );
  }
}

// Alur utama: baca, uraikan, periksa, susun, lalu tulis. Direktori output
// dibuat dulu (rekursif) supaya kedua penulisan di bawah tidak gagal
// hanya karena direktorinya belum ada.
function main(): void {
  const text = loadPostsText(BOT_DIR);
  const posts = parsePosts(text);
  const ids = collectStatusIds(posts);
  const summary = buildEntryText(ids);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyPosts(BOT_DIR, OUTPUT_DIR);
  writeEntry(OUTPUT_DIR, summary);
}

main();
