<div align="center">
  <a href="https://malzofficially-png.github.io/keep-alive/">
    <img src="docs/keep-alive.png" width="100%" alt="Keep Alive V2.0 by MALZ — Akari di atas bumbung kota ketika matahari terbenam">
  </a>
  <h1>Keep Alive V2.0 · Anime Zombie Survival</h1>
  <strong>by <a href="https://github.com/malzofficially-png">MALZ</a></strong>
  <p>
    <a href="https://malzofficially-png.github.io/keep-alive/"><b>Main sekarang</b></a> &nbsp; · &nbsp;
    <a href="https://github.com/malzofficially-png/keep-alive/archive/refs/heads/main.zip">Muat turun ZIP</a> &nbsp; · &nbsp;
    <a href="#kawalan">Kawalan</a>
  </p>
</div>

Dua bumbung, satu jambatan. Bila zombi datang dari kedua-dua arah, kau boleh bertahan di tengah atau berundur dan bina benteng di hujung jambatan.

**Keep Alive** ialah permainan survival zombi bergaya anime dan pixel art untuk pelayar web. Mulakan dengan Akari dan Mochi, hadapi bos setiap lima gelombang dan cuba bertahan dalam mod **Endless** selepas gelombang ke-50.

## Pilih heroin

![Lapan heroin Keep Alive dalam kostum asal — Yuki, Akari, Miyuki, Reina, Luna, Hikari, Kuroha dan Aiko](docs/heroines.png)

Kalau zombi dah mengepung jambatan, gunakan **Frost Nova** milik Yuki untuk membekukan musuh berdekatan. Suka bina pertahanan? **Aiko** menambah 35% kerosakan menara dan boleh membaiki benteng dengan **Overclock**.

## Kenali zombi

![Lapan daripada 15 jenis zombi dan gelombang kemunculan pertama setiap jenis](docs/zombies.png)

**Runner** muncul seawal gelombang 3. Pada gelombang 6, **Tank** pula boleh menyerap banyak serangan sambil musuh lain semakin dekat. Semak nombor gelombang dalam galeri untuk merancang pertahanan.

## Di atas bumbung

![Akari dan Mochi berdepan dengan bos Abyss Titan di jambatan dalam latihan gelombang 15](docs/battle.webp)

*Latihan gelombang 15 · Abyss Titan*

- **Play** membuka pilihan gelombang. Lompat ke gelombang yang belum dibuka untuk berlatih. Diamond dan EXP kekal, rekod utama tak berubah.
- **Missions** memberi 25 diamond harian. Cukup untuk satu peti kayu dan satu Auto Turret.
- **Continue** menyambung sesi terakhir dengan heroin yang sama. Memulakan sesi baharu menggantikan simpanan itu.

## Kawalan

| Aksi | PC / Laptop | Telefon melintang |
| --- | --- | --- |
| Bergerak | WASD atau anak panah | Analog kiri |
| Tukar mod serangan | F | Auto / Manual |
| Serangan manual | Space atau klik arena | Tahan dan seret butang serangan |
| Dash, skill, ultimate | Shift, Q, E | Dash, Skill, Ult |
| Bina pertahanan | B, kemudian seret ke petak hijau | Bina, kemudian seret dan lepas |
| Jeda | P atau Esc | Butang jeda |

## Main secara offline

Muat turun ZIP, ekstrak semua fail dan buka **index.html** dalam pelayar moden. Kekalkan folder **Assets** di sebelah fail itu. Tiada proses build atau pelayan permainan diperlukan.

Simpanan dan papan kedudukan menggunakan `localStorage` jika dibenarkan. Versi GitHub Pages dan fail tempatan mempunyai storan berasingan. Gunakan satu tab dan pelayar yang sama untuk menyambung sesi.

## Struktur projek

| Laluan | Kandungan |
| --- | --- |
| [index.html](index.html) | Antara muka, HTML5 Canvas dan metadata perkongsian |
| [Assets/png](Assets/png) | Sprite heroin, zombi, peralatan dan objek bandar |
| [Assets/css](Assets/css) | Susun atur responsif, animasi dan skrin pemuatan |
| [Assets/js](Assets/js) | Enjin JavaScript, pemuatan aset, data, menu, kawalan, pertempuran, pertahanan, kesan dan paparan |
| [Assets/fonts](Assets/fonts) | Fon Oswald dan lesen SIL OFL 1.1 |
| [docs](docs) | Sepanduk, galeri sprite dan tangkapan skrin permainan |

## Ujian simulasi

Jalankan `python tests/run.py` dengan [Playwright untuk Python](https://playwright.dev/python/) dan Chromium. Ujian menggunakan profil sementara yang berasingan daripada simpanan pemain.

- `suite.js` menyemak kemahiran heroin, bos, ganjaran, 12 binaan dan pemulihan sesi.
- `natural.js` memainkan 15 gelombang pertama dengan HP biasa, pembelian mengikut baki dan kemahiran automatik.
- `check.js` menguji peralihan setiap gelombang hingga 50 secara berasingan dengan 2,000 HP. Ujian ini tidak mengukur tahap kesukaran biasa.

**Keep Alive by MALZ** · Adaptasi pixel art, kod dan audio sintesis dibangunkan bersama ChatGPT. Oswald oleh The Oswald Project Authors di bawah [SIL Open Font License](Assets/fonts/OFL.txt).
