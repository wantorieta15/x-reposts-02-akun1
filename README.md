# makefun-x-reposts-02 — Akun 1 (@walta-exchange)

[![make.fun](https://make.fun/badge/walta-exchange)](https://make.fun/u/walta-exchange)
[![rank](https://img.shields.io/badge/rank-top_50_target-blue)](https://make.fun/competitions/makefun-x-reposts-02)
[![reward](https://img.shields.io/badge/reward-%24500-gold)](https://make.fun/competitions/makefun-x-reposts-02)

Ini entri Akun 1 untuk bounty gratis make.fun **"Get the most reposts and
likes on make.fun's newest X posts"** —
[makefun-x-reposts-02](https://make.fun/competitions/makefun-x-reposts-02),
dengan pot hadiah $500. Entri ini milik **@walta-exchange** di make.fun,
yang di X dikenal sebagai **@wantorieta15**. Batas akhirnya:
**28 Nov 2026, 15:30 WITA**.

## Isi entri: 9 postingan X

Sembilan postingan dari akun X publik **@wantorieta15**. Masing-masing
postingan meng-quote satu postingan @makefunai yang berbeda dari pool,
dan teks tiap postingan menyebut make.fun / @makefunai beserta play code
`makefun-silo-lake-birch`. Daftar lengkapnya tercantum di
[`POSTS.json`](POSTS.json):

| # | Postingan @wantorieta15 | Postingan pool @makefunai yang di-quote |
|---|-------------------------|----------------------------------------|
| 1 | https://x.com/wantorieta15/status/2125811107445264643 | 2125053632605196760 |
| 2 | https://x.com/wantorieta15/status/2125812062135931386 | 2125609728088666351 |
| 3 | https://x.com/wantorieta15/status/2125812278058758282 | 2125610034209939567 |
| 4 | https://x.com/wantorieta15/status/2125818631556911208 | 2125375203744391226 |
| 5 | https://x.com/wantorieta15/status/2125818850004582748 | 2125246707512553850 |
| 6 | https://x.com/wantorieta15/status/2125819078489395688 | 2125247026728235268 |
| 7 | https://x.com/wantorieta15/status/2125819251881914740 | 2125053991293784431 |
| 8 | https://x.com/wantorieta15/status/2126135710302507164 | 2125971754229125302 |
| 9 | https://x.com/wantorieta15/status/2126135918998487345 | 2125972062460084331 |

Kesembilan postingan sudah diperiksa dan terkonfirmasi publik: postingan
1–7 terverifikasi 26 Nov 2026, sedangkan postingan 8–9 terverifikasi
27 Nov 2026 10:07 WITA — authornya @wantorieta15, play code tercantum,
dan target quote masing-masing benar. Postingan dan akun dibiarkan publik
sampai hasil diumumkan.

## Cara skor dihitung

House membaca tiap postingan lewat FxTwitter, lalu menjumlahkan:

    skor = 2 x repost + 2 x quote + 1 x like, dijumlahkan atas semua postingan

50 besar berbagi $500: #1 $100, #2 $60, #3 $30, #4–10 masing-masing $10,
#11–50 masing-masing $6. Views dan replies tidak memengaruhi skor.
Postingan yang dihapus atau tidak lagi publik saat dibaca di deadline
bernilai 0.

## Program `main.ts`

`main.ts` (Node 22, standard library saja — tanpa network request, tanpa
jam, tanpa tulis di luar repositori) memeriksa `POSTS.json`: isinya harus
1–15 URL unik berbentuk `https://x.com/wantorieta15/status/<id>`. Kalau
lolos, program menyalin `POSTS.json` byte-identik ke
`<MAKEFUN_OUTPUT_DIR>/POSTS.json` untuk gate, lalu menulis ringkasan
deterministik ke `<MAKEFUN_OUTPUT_DIR>/entry.txt` — tulis langsung ke
tujuan, lalu chmod 0644. Dijalankan dua kali, hasilnya byte-identik.
Kalau berhasil, program tidak mencetak apa-apa.

Jalankan persis seperti grader:

    mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

## Aturan yang dipatuhi

- Satu akun X (@wantorieta15) untuk satu akun make.fun (@walta-exchange);
  Akun 2 tidak ikut bounty ini, mengikuti aturan satu-akun.
- Satu postingan untuk tiap postingan pool @makefunai, tidak ada yang
  dipakai dua kali.
- Tanpa engagement palsu: tidak membeli repost/quote/like, tidak memakai
  bot, engagement service, atau engagement pod; tidak ada self-engagement
  dari akun sendiri.
- Entri ini tanpa video, jadi tidak ada end card yang diperlukan.
- Repositori ini dibuat setelah bounty dibuka, di bawah lisensi MIT
  (OSI-approved); lihat [`LICENSE`](LICENSE).
