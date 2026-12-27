# Satsetku

Aplikasi web untuk mengatur kegiatan harian: visi usaha, misi kecil, rutin usaha, dan kegiatan pribadi dalam satu layar.

- **Usaha:** tiap usaha punya visi dan misi kecil. Misi boleh dipecah jadi langkah, satu tingkat saja.
- **Hari Ini:** paling banyak 3 misi yang belum selesai, ditambah rutin untuk pagi, sore, atau malam.
- **Cek malam:** lanjutkan, kembalikan, atau pecah misi yang belum selesai, lalu tulis satu pelajaran.
- **Nanti Dulu:** tempat ide baru.

Data hanya disimpan di browser HP pemakai. Tidak ada akun dan tidak ada data yang dikirim ke mana pun. Salinan data berupa file, di menu Lainnya.

## Susunan

Tanpa perakitan dan tanpa pustaka luar.

| File | Isi |
| --- | --- |
| `data.js` | Aturan data, tidak menyentuh layar |
| `app.js` | Layar dan tombol |
| `style.css` | Tampilan |
| `sw.js` | Supaya jalan tanpa internet |
| `uji/uji.js` | Uji aturan data |

Uji: `node --test uji/uji.js`

Setiap ada file yang berubah, naikkan `VERSI` di `sw.js` dan `app.js` (harus sama), supaya HP yang sudah memasang mendapat versi baru.

Hari berganti jam 3 pagi. Font Plus Jakarta Sans memakai lisensi OFL (`font/LICENSE.txt`).
