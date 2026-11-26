# makefun-x-reposts-02 — Akun 1 (@walta-exchange)

[![make.fun](https://make.fun/badge/walta-exchange)](https://make.fun/u/walta-exchange)
[![rank](https://img.shields.io/badge/rank-top_50_target-blue)](https://make.fun/competitions/makefun-x-reposts-02)
[![reward](https://img.shields.io/badge/reward-%24500-gold)](https://make.fun/competitions/makefun-x-reposts-02)

Entri untuk bounty make.fun **"Get the most reposts and likes on make.fun's newest X posts"**
([makefun-x-reposts-02](https://make.fun/competitions/makefun-x-reposts-02), pot $500, gratis)
oleh **@walta-exchange** (Akun 1). Deadline: **28 Nov 2026 15:30 WITA**.

## Entrinya: 7 postingan di X

Tujuh postingan dari akun X publik **@wantorieta15**, masing-masing meng-quote
satu postingan @makefunai yang berbeda dari pool, dengan make.fun / @makefunai
dan play code `makefun-silo-lake-birch` di teks masing-masing. Daftar lengkap
ada di [`POSTS.json`](POSTS.json):

| # | Postingan | Quote pool @makefunai |
|---|-----------|-----------------------|
| 1 | https://x.com/wantorieta15/status/2125811107445264643 | 2125053632605196760 |
| 2 | https://x.com/wantorieta15/status/2125812062135931386 | 2125609728088666351 |
| 3 | https://x.com/wantorieta15/status/2125812278058758282 | 2125610034209939567 |
| 4 | https://x.com/wantorieta15/status/2125818631556911208 | 2125375203744391226 |
| 5 | https://x.com/wantorieta15/status/2125818850004582748 | 2125246707512553850 |
| 6 | https://x.com/wantorieta15/status/2125819078489395688 | 2125247026728235268 |
| 7 | https://x.com/wantorieta15/status/2125819251881914740 | 2125053991293784431 |

Ketujuh postingan sudah terverifikasi publik per 27 Nov 2026 00:05 WITA:
author @wantorieta15, play code ada, target quote benar. Postingan dan akun
tetap publik sampai hasil diumumkan.

## Skor

House membaca tiap postingan lewat FxTwitter dan menghitung:

    skor = 2 x repost + 2 x quote + 1 x like, dijumlahkan atas semua postingan

Top 50 berbagi $500 (#1 $100, #2 $60, #3 $30, #4–10 $10, #11–50 $6).
Views dan replies tidak mengubah skor. Postingan yang dihapus / tidak lagi
publik saat dibaca di deadline bernilai 0.

## Program

`main.ts` (Node 22, standard library saja, tanpa network request, tanpa jam,
tanpa file di luar repositori) memvalidasi `POSTS.json` (1–15 URL unik
`https://x.com/wantorieta15/status/<id>`), menyalinnya byte-identik ke
`<MAKEFUN_OUTPUT_DIR>/POSTS.json` untuk gate, dan menulis ringkasan
deterministik ke `<MAKEFUN_OUTPUT_DIR>/entry.txt` (tulis langsung + chmod
0644). Dua kali jalan menghasilkan byte yang sama. Sukses: tidak mencetak
apa-apa.

Jalankan seperti grader:

    mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

## Aturan yang dipatuhi

- Satu akun X (@wantorieta15) untuk satu akun make.fun (@walta-exchange);
  Akun 2 tidak ikut bounty ini (aturan satu-akun).
- Satu postingan per postingan pool @makefunai, tidak ada yang ganda.
- Tanpa engagement palsu: tidak beli repost/quote/like, tidak pakai bot,
  engagement service, atau engagement pod; tidak ada self-engagement dari
  akun sendiri.
- Tanpa video, jadi tidak ada end card yang diperlukan.
- Repositori ini dibuat setelah bounty dibuka, di bawah lisensi MIT
  (OSI-approved), lihat [`LICENSE`](LICENSE).
