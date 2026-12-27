# Satsetku

Aplikasi web untuk mengatur kegiatan harian: target usaha, misi kecil, rutin usaha, dan kegiatan pribadi dalam satu layar.

- **Usaha:** tiap usaha punya satu target aktif (kalimat bebas; angka dan batas waktu tidak wajib) dan misi kecil. Visi besar tidak wajib. Misi boleh dipecah jadi langkah, satu tingkat saja.
- **Hari Ini:** paling banyak 3 misi yang belum selesai, ditambah rutin untuk pagi (03-11), siang (11-15), sore (15-18), atau malam. Kegiatan pribadi bisa berulang atau sekali saja; yang sekali saja hilang sehari setelah dicentang.
- **Agenda:** kegiatan di tanggal tertentu. Muncul sehari sebelumnya, dan ditanyakan lagi sesudahnya sampai dijawab. Hanya terlihat saat aplikasi dibuka, tidak ada notifikasi HP. Bisa dibuka di Google Calendar dengan isian terisi (satu arah, tidak tersambung otomatis).
- **Tutup hari (mulai jam 18):** lanjutkan, kembalikan, atau pecah misi yang belum selesai, lalu tulis satu pelajaran.
- **Dashboard:** ringkasan hari ini, kemajuan target tiap usaha, pelajaran, dan salinan data.
- **Ide:** titipan ide yang bisa dijadikan misi.

Data hanya disimpan di browser HP pemakai. Tidak ada akun dan tidak ada data yang dikirim ke mana pun. Salinan data berupa file, di menu Dashboard.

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
