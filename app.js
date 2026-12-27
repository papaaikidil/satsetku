/* Satsetku: layar. Aturan data ada di data.js. */
(function () {
  'use strict';
  const VERSI = 1;
  const KUNCI = 'satsetku';
  const el = (i) => document.getElementById(i);
  const isi = el('isi'), menu = el('menu'), pesan = el('pesan');
  const aman = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NAMA_HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const CONTOH = [
    ['Sholat 5 waktu', 'Ibadah', [['Sholat Subuh', 0], ['Sholat Dzuhur', 1], ['Sholat Ashar', 1], ['Sholat Maghrib', 2], ['Sholat Isya', 2]]],
    ['Baca Quran 1 halaman', 'Ibadah', [['Baca Quran 1 halaman', 2]]],
    ['Baca buku 5 halaman', 'Belajar', [['Baca buku 5 halaman', 2]]],
    ['Hubungi keluarga atau teman', 'Sosial', [['Hubungi keluarga atau teman', 1]]]
  ];

  /* ---------- Simpanan ---------- */
  let s, rusak = false;
  function muat() {
    let mentah = null;
    try { mentah = localStorage.getItem(KUNCI); } catch (e) { return D.kosong(); }
    if (!mentah) return D.kosong();
    try {
      const d = JSON.parse(mentah), p = D.periksa(d);
      if (p) { p.mulai = !!d.mulai; return p; }
    } catch (e) { /* jatuh ke bawah */ }
    // Isi tidak terbaca: disimpan terpisah dulu supaya tidak tertimpa.
    try { localStorage.setItem(KUNCI + '-rusak', mentah); } catch (e) { /* penuh */ }
    rusak = true;
    return D.kosong();
  }
  function simpan() {
    try { localStorage.setItem(KUNCI, JSON.stringify(s)); return true; }
    catch (e) { kabar('Gagal menyimpan. Ruang di HP mungkin penuh.'); return false; }
  }
  const kini = () => D.tanggal(new Date());
  let tgl = kini();
  s = muat();
  if (D.gantiHari(s, tgl)) simpan();

  /* ---------- Keadaan layar, tidak disimpan ---------- */
  const ui = { waktu: null, semua: {}, usaha: '', selesai: false, jenis: 'pribadi', aturWaktu: null, buka: '', yakin: '', awal: 0, awalUsaha: 0, contoh: { 0: 1 }, malam: null, ubah: '' };
  const waktu = () => (ui.waktu == null ? D.waktuKini(new Date()) : ui.waktu);
  const usaha = (i) => D.cari(s.usaha, i);
  const tglTeks = (t) => { const d = D.keDate(t); return NAMA_HARI[D.hariKe(t)] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()]; };

  let jam;
  function kabar(teks, tombol, aksiTombol) {
    clearTimeout(jam);
    pesan.innerHTML = '<div><span>' + aman(teks) + '</span>' + (tombol ? '<button type="button">' + aman(tombol) + '</button>' : '') + '</div>';
    if (tombol) pesan.querySelector('button').onclick = () => { pesan.innerHTML = ''; aksiTombol(); };
    if (!tombol || tombol === 'Batal') jam = setTimeout(() => { pesan.innerHTML = ''; }, 6000);
  }
  // Hapus bisa dibatalkan: keadaan sebelumnya disimpan dulu di ingatan.
  function hapusDenganBatal(teks, kerjakan) {
    const dulu = JSON.stringify(s);
    kerjakan(); simpan();
    kabar(teks, 'Batal', () => { s = JSON.parse(dulu); simpan(); gambar(); });
  }

  /* ---------- Potongan ---------- */
  const CEK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg>';
  const STRIP = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12"/></svg>';
  const kotak = (st) => '<span class="kotak">' + (st === 2 ? CEK : st === 1 ? STRIP : '') + '</span>';
  const tekan = (b) => ' aria-pressed="' + (b ? 'true' : 'false') + '"';
  const aksi = (a, x, y) => ' type="button" data-a="' + a + '"' + (x != null ? ' data-x="' + aman(x) + '"' : '') + (y != null ? ' data-y="' + aman(y) + '"' : '');
  const isian = (f, label, tombol, contoh, x) => '<form data-f="' + f + '"' + (x ? ' data-x="' + aman(x) + '"' : '') + ' class="tumpuk"><label for="f-' + f + '">' + aman(label) + '</label><div class="isian"><input type="text" id="f-' + f + '" name="teks" maxlength="200" autocomplete="off" enterkeyhint="done"' + (contoh ? ' placeholder="' + aman(contoh) + '"' : '') + '><button class="tbl" type="submit">' + aman(tombol) + '</button></div></form>';
  const tombolHapus = (a, x, teks) => '<button class="hapus' + (ui.yakin === a + x ? ' yakin' : '') + '"' + aksi('yakin', a, x) + '>' + aman(ui.yakin === a + x ? 'Yakin? Sentuh lagi untuk menghapus' : teks) + '</button>';
  const kembali = (ke, teks) => '<a class="tautan" href="#' + ke + '">' + aman(teks || 'Selesai') + '</a>';
  const angka = (m) => { const h = D.hitung(m); return h.semua ? h.beres + '/' + h.semua : ''; };

  /* ---------- Layar ---------- */
  const layar = {};

  layar.awal = () => {
    if (ui.awal === 0) return '<div class="bawah" style="margin:auto 0;padding:0;gap:18px"><img src="ikon/ikon-192.png" alt="" width="84" height="84"><h1 style="font-size:34px">Satsetku</h1><p style="font-size:18px">Tulis visi usahamu, pecah jadi misi kecil, lalu kerjakan sedikit tiap hari. Rutin usaha dan pribadi juga ada di sini.</p></div><div class="bawah" style="margin:0"><button class="tbl"' + aksi('awal', 1) + '>Mulai</button><label class="tbl garis" style="cursor:pointer">Pakai salinan data<input type="file" accept=".json,application/json" data-c="pulih" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0"></label></div>';
    if (ui.awal === 1) return '<h1>Usahamu apa saja?</h1><p class="redup">Tulis satu per satu. Nanti bisa ditambah atau diubah.</p>' + isian('usaha', 'Nama usaha', 'Tambah') +
      '<div class="tumpuk">' + s.usaha.map((u) => '<div class="pilihan"><span class="nama">' + aman(u.nama) + '</span><button class="cip"' + aksi('hapusUsahaAwal', u.id) + '>Hapus</button></div>').join('') + '</div>' +
      '<div class="bawah"><button class="tbl"' + aksi('awal', s.usaha.length ? 2 : 3) + '>' + (s.usaha.length ? 'Lanjut' : 'Lewati, pribadi saja') + '</button></div>';
    if (ui.awal === 2) {
      const u = s.usaha[ui.awalUsaha];
      return '<p class="redup">Usaha ' + (ui.awalUsaha + 1) + ' dari ' + s.usaha.length + '</p><h1>Apa visi ' + aman(u.nama) + '?</h1><p class="redup">Mau jadi seperti apa usaha ini nanti? Satu kalimat saja.</p><form data-f="visiAwal" class="tumpuk" style="flex:1"><label for="visi">Visi</label><textarea id="visi" name="teks" maxlength="200">' + aman(u.visi) + '</textarea><div class="bawah"><button class="tbl" type="submit">Lanjut</button><button class="tautan" style="justify-content:center"' + aksi('lewatiVisi') + '>Isi nanti saja</button></div></form>';
    }
    return '<h1>Kegiatan pribadi tiap hari?</h1><p class="redup">Pilih yang cocok. Bisa ditambah dan diatur lagi nanti.</p><div class="tumpuk">' + CONTOH.map((c, i) => '<button class="pilihan"' + aksi('contoh', i) + tekan(ui.contoh[i]) + '><span class="nama">' + c[0] + '</span><span class="redup">' + c[1] + '</span></button>').join('') + '</div><div class="bawah"><button class="tbl"' + aksi('awalBeres') + '>Selesai</button></div>';
  };

  function barisMisi(x) {
    const st = x.selesai ? 2 : x.sebagian ? 1 : 0, u = usaha(x.misi.usaha);
    const bawah = x.langkah ? aman(x.misi.teks) + ', ' + angka(x.misi) : aman(u.nama);
    let kanan = '';
    if (!x.selesai && !x.langkah) kanan = '<button class="cip' + (st === 1 ? ' on' : '') + '"' + aksi('sebagian', x.misi.id) + tekan(st === 1) + '>Sebagian</button>';
    else if (x.selesai && x.langkah && D.status(x.misi) !== 2 && !D.diHariIni(s, x.misi.id)) kanan = '<button class="cip biru"' + aksi('ambil', x.misi.id) + '>Lanjut</button>';
    return '<div class="misi ' + ['', 'separuh', 'beres'][st] + '"><button class="pilih"' + aksi('centang', x.a.id) + tekan(st === 2) + '>' + kotak(st) + '<span class="dua"><span class="nama">' + aman(x.teks) + '</span><span class="redup kecil">' + bawah + (x.a.tunda && !x.selesai ? ', tertunda ' + x.a.tunda + ' hari' : '') + '</span></span></button>' + kanan + '</div>';
  }
  function daftarRutin(jenis, judul) {
    const w = waktu(), semua = D.rutinHari(s, jenis, w, tgl);
    const urut = semua.filter((r) => !D.rutinBeres(s, r.id, tgl)).concat(semua.filter((r) => D.rutinBeres(s, r.id, tgl)));
    const buka = ui.semua[jenis], tampil = buka ? urut : urut.slice(0, 3);
    const beres = semua.length - semua.filter((r) => !D.rutinBeres(s, r.id, tgl)).length;
    return '<section><div class="judul"><h2>' + judul + (semua.length ? ' <small>' + beres + '/' + semua.length + '</small>' : '') + '</h2>' +
      (semua.length > 3 ? '<button class="tautan"' + aksi('semua', jenis) + ' aria-expanded="' + !!buka + '">' + (buka ? 'Ringkas' : 'Lihat semua') + '</button>' : '') +
      '<a class="tautan" href="#atur/' + jenis + '" aria-label="Atur ' + judul.toLowerCase() + '">Atur</a></div>' +
      (semua.length ? '<div class="kartu">' + tampil.map((r) => { const b = D.rutinBeres(s, r.id, tgl); return '<button class="baris' + (b ? ' beres' : '') + '"' + aksi('rutin', r.id) + tekan(b) + '>' + kotak(b ? 2 : 0) + '<span class="nama">' + aman(r.teks) + '</span><span class="redup kecil">' + aman(jenis === 'usaha' ? usaha(r.tag).nama.split(' ')[0] : r.tag) + '</span></button>'; }).join('') + '</div>'
        : '<div class="kosong">Tidak ada untuk ' + D.WAKTU[w].toLowerCase() + ' ini.</div>') + '</section>';
  }
  layar.hari = () => {
    const d = D.daftarAktif(s), urut = d.filter((x) => !x.selesai).concat(d.filter((x) => x.selesai));
    const adaMisi = s.misi.some((m) => D.status(m) !== 2);
    const w = waktu(), sisa = (i) => ['usaha', 'pribadi'].reduce((n, j) => n + D.rutinHari(s, j, i, tgl).filter((r) => !D.rutinBeres(s, r.id, tgl)).length, 0);
    return '<div class="atas"><div><h1>Hari Ini</h1><div class="redup kecil">' + tglTeks(tgl) + '</div></div><a class="tbl sedang ' + (D.waktuKini(new Date()) === 2 && s.tutup !== tgl ? 'kuning' : 'gelap') + '" href="#malam">Cek malam</a></div>' +
      (rusak ? '<div class="catatan">Data lama tidak terbaca, tetapi masih disimpan di HP ini. Buka Lainnya untuk memulihkan dari salinan.</div>' : '') +
      '<section><div class="judul"><h2>Misi hari ini' + (d.length ? ' <small>' + d.filter((x) => x.selesai).length + '/' + d.length + '</small>' : '') + '</h2><a class="tautan" href="#pilih">Ambil misi</a></div>' +
      (urut.length ? '<div class="tumpuk">' + urut.map(barisMisi).join('') + '</div>' : '<div class="kosong"><span>' + (adaMisi ? 'Belum ada misi untuk hari ini. Ambil 1 sampai 3 saja.' : 'Belum ada misi. Tulis misi kecil pertamamu di Usaha.') + '</span><a class="tbl" href="#' + (adaMisi ? 'pilih' : 'usaha') + '">' + (adaMisi ? 'Ambil misi' : 'Tulis misi') + '</a></div>') + '</section>' +
      '<div class="tab" role="group" aria-label="Waktu rutin">' + D.WAKTU.map((n, i) => '<button' + aksi('waktu', i) + tekan(i === w) + '>' + n + (sisa(i) ? ' (' + sisa(i) + ')' : '') + '</button>').join('') + '</div>' +
      (s.usaha.length ? daftarRutin('usaha', 'Rutin usaha') : '') + daftarRutin('pribadi', 'Pribadi');
  };

  layar.pilih = () => {
    const n = D.belumBeres(s).length;
    const grup = s.usaha.map((u) => {
      const m = s.misi.filter((x) => x.usaha === u.id && D.status(x) !== 2);
      if (!m.length) return '';
      return '<section class="tumpuk"><h2>' + aman(u.nama) + '</h2>' + m.map((x) => {
        const on = D.diHariIni(s, x.id), l = on && on.langkah ? on.langkah : D.langkahBerikut(x);
        return '<button class="pilihan"' + aksi('pilih', x.id) + tekan(on) + '><span class="dua"><span class="nama">' + aman(x.teks) + '</span>' + (l ? '<span class="redup kecil">Berikutnya: ' + aman(l.teks) + '</span>' : '') + '</span>' + (D.status(x) === 1 ? '<span class="tanda">' + (angka(x) || 'Sebagian') + '</span>' : '') + '</button>';
      }).join('') + '</section>';
    }).join('');
    return '<div class="tumpuk"><h1>Misi mana untuk ' + (s.tutup === tgl ? 'besok' : 'hari ini') + '?</h1><p class="redup">' + (n >= D.MAKS_MISI ? 'Sudah 3 misi. Selesaikan dulu, nanti bisa ambil lagi.' : 'Sentuh untuk memilih, paling banyak 3 dulu.') + '</p></div>' +
      (grup || '<div class="kosong"><span>Belum ada misi yang bisa diambil.</span><a class="tbl" href="#usaha">Tulis misi</a></div>') +
      '<div class="bawah lekat"><a class="tbl" href="#hari">' + (n ? 'Mulai dengan ' + n + ' misi' : 'Kembali') + '</a></div>';
  };

  layar.usaha = (uid) => {
    if (uid && usaha(uid)) ui.usaha = uid;
    const u = usaha(ui.usaha) || s.usaha[0];
    if (!u) return '<h1>Usaha</h1><div class="kosong">Belum ada usaha. Tulis nama usaha pertamamu.</div>' + isian('usaha', 'Nama usaha', 'Tambah');
    const m = s.misi.filter((x) => x.usaha === u.id), jadi = m.filter((x) => D.status(x) === 2), belum = m.filter((x) => D.status(x) !== 2);
    const g = D.gerak(s, u.id, tgl);
    const satu = (x) => {
      const st = D.status(x), on = D.diHariIni(s, x.id);
      return '<div class="misi ' + ['', 'separuh', 'beres'][st] + '"><a class="pilih" style="color:inherit;text-decoration:none" href="#misi/' + x.id + '"><span class="dua"><span class="nama">' + aman(x.teks) + '</span><span class="redup kecil">' + ['Belum dikerjakan', 'Baru sebagian', 'Selesai'][st] + (angka(x) ? ', ' + angka(x) + ' langkah' : '') + '</span></span></a>' +
        (st === 2 ? '' : '<button class="cip ' + (on ? 'gelap' : 'biru') + '"' + aksi('pilih', x.id) + tekan(on) + '>' + (on ? 'Hari ini ✓' : 'Ke hari ini') + '</button>') + '</div>';
    };
    return '<div class="atas"><h1>Usaha</h1><a class="tautan" href="#ubah/' + u.id + '">Ubah</a></div>' +
      '<div class="tab geser kuning" role="group" aria-label="Pilih usaha">' + s.usaha.map((x) => '<button' + aksi('bukaUsaha', x.id) + tekan(x === u) + '>' + aman(x.nama) + '</button>').join('') + '<button' + aksi('usahaBaru') + tekan(false) + '>+ Usaha</button></div>' +
      '<div class="visi"><div class="label">Visi ' + aman(u.nama) + '</div>' + (u.visi ? '<div class="teks">' + aman(u.visi) + '</div>' : '<a class="tbl kuning sedang" href="#ubah/' + u.id + '">Tulis visinya</a>') +
      (m.length ? '<div class="palang"><div style="width:' + Math.round(jadi.length / m.length * 100) + '%"></div></div><div class="bawahan"><span>' + jadi.length + ' dari ' + m.length + ' misi selesai</span><span' + (belum.length && g.diam >= 3 ? ' class="diam">Belum bergerak ' + g.diam + ' hari' : '>' + (g.minggu ? g.minggu + ' beres minggu ini' : '')) + '</span></div>' : '') + '</div>' +
      isian('misi', 'Misi kecil baru', 'Tambah', '', u.id) +
      '<section class="tumpuk"><h2>Misi kecil</h2>' + (belum.length ? belum.map(satu).join('') : '<div class="kosong">' + (m.length ? 'Semua misi sudah selesai. Apa berikutnya untuk visi ini?' : 'Tulis hal kecil yang mendekatkan ke visi, misalnya "Chat 3 calon pembeli".') + '</div>') +
      (jadi.length ? '<button class="tautan"' + aksi('lihatSelesai') + ' aria-expanded="' + ui.selesai + '">' + (ui.selesai ? 'Tutup yang selesai' : 'Lihat ' + jadi.length + ' yang selesai') + '</button>' + (ui.selesai ? jadi.slice().reverse().map(satu).join('') : '') : '') + '</section>';
  };

  layar.ubah = (uid) => {
    const baru = uid === 'baru', u = baru ? { id: 'baru', nama: '', visi: '' } : usaha(uid); if (!u) return null;
    const n = s.misi.filter((m) => m.usaha === uid).length;
    return '<div class="atas"><h1>' + (baru ? 'Usaha baru' : 'Ubah usaha') + '</h1>' + kembali('usaha', 'Batal') + '</div><form data-f="ubahUsaha" data-x="' + u.id + '" class="tumpuk lega"><div class="tumpuk"><label for="nm">Nama usaha</label><input type="text" id="nm" name="nama" maxlength="60" autocomplete="off" value="' + aman(u.nama) + '"></div><div class="tumpuk"><label for="vs">Visi</label><textarea id="vs" name="teks" maxlength="200">' + aman(u.visi) + '</textarea></div><button class="tbl" type="submit">Simpan</button></form>' + (baru ? '' : tombolHapus('hapusUsaha', u.id, 'Hapus usaha ini' + (n ? ' dan ' + n + ' misinya' : '')));
  };

  layar.misi = (mid) => {
    const m = D.cari(s.misi, mid); if (!m) return null;
    const st = D.status(m), on = D.diHariIni(s, mid), u = usaha(m.usaha), balik = ui.malam ? 'malam' : 'usaha';
    return '<div class="atas"><span class="redup">' + aman(u.nama) + '</span>' + kembali(balik, ui.malam ? 'Lanjut cek malam' : 'Selesai') + '</div>' +
      (ui.ubah === mid ? '<form data-f="ubahMisi" data-x="' + mid + '" class="tumpuk"><label for="um">Nama misi</label><textarea id="um" name="teks" maxlength="200">' + aman(m.teks) + '</textarea><button class="tbl" type="submit">Simpan</button></form>'
        : '<div class="atas" style="align-items:flex-start"><h1>' + aman(m.teks) + '</h1><button class="tautan"' + aksi('ubahTeks', mid) + '>Ubah</button></div>') +
      (st !== 2 ? '<button class="tbl ' + (on ? 'gelap' : '') + '"' + aksi('pilih', mid) + tekan(on) + '>' + (on ? 'Sudah di Hari Ini ✓' : 'Kerjakan hari ini') + '</button>' : '') +
      (m.langkah.length ? '' : '<div class="tab">' + ['Belum', 'Sebagian', 'Selesai'].map((n, i) => '<button' + aksi('setStatus', mid, i) + tekan(i === st) + '>' + n + '</button>').join('') + '</div>') +
      '<section class="tumpuk"><h2>Langkah' + (m.langkah.length ? ' <small>' + angka(m) + '</small>' : '') + '</h2>' +
      (m.langkah.length ? '<div class="kartu">' + m.langkah.map((l) => ui.ubah === l.id
        ? '<form data-f="ubahLangkah" data-x="' + l.id + '" data-y="' + mid + '" class="tumpuk" style="padding:10px 0"><label for="ul">Ubah langkah</label><input type="text" id="ul" name="teks" maxlength="200" autocomplete="off" value="' + aman(l.teks) + '"><button class="tbl" type="submit">Simpan</button>' + tombolHapus('hapusLangkah', l.id, 'Hapus langkah ini') + '</form>'
        : '<div style="display:flex;align-items:center;gap:10px"><button class="baris' + (l.selesai ? ' beres' : '') + '"' + aksi('langkah', l.id, mid) + tekan(l.selesai) + '>' + kotak(l.selesai ? 2 : 0) + '<span class="nama">' + aman(l.teks) + '</span></button><button class="tautan"' + aksi('ubahTeks', l.id) + ' aria-label="Ubah ' + aman(l.teks) + '">Ubah</button></div>').join('') + '</div>'
        : '<p class="redup">Kalau misinya butuh beberapa hari, pecah jadi langkah kecil. Kalau sekali duduk selesai, tidak perlu.</p>') +
      isian('langkah', 'Langkah baru', 'Tambah', '', mid) + (m.langkah.length > 7 ? '<div class="catatan">Sudah ' + m.langkah.length + ' langkah. Mungkin lebih enak dipecah jadi dua misi.</div>' : '') + '</section>' +
      tombolHapus('hapusMisi', mid, 'Hapus misi ini');
  };

  layar.atur = (jenis) => {
    if (jenis === 'usaha' || jenis === 'pribadi') ui.jenis = jenis;
    if (!s.usaha.length) ui.jenis = 'pribadi';
    const j = ui.jenis, w = ui.aturWaktu == null ? waktu() : ui.aturWaktu, d = s.rutin.filter((r) => r.jenis === j && r.waktu === w);
    const tag = j === 'usaha' ? s.usaha.map((u) => [u.id, u.nama]) : D.KATEGORI.map((k) => [k, k]);
    return '<div class="atas"><h1>Atur kegiatan</h1>' + kembali('hari') + '</div>' +
      (s.usaha.length ? '<div class="dobel"><button' + aksi('jenis', 'usaha') + tekan(j === 'usaha') + '>Rutin usaha</button><button' + aksi('jenis', 'pribadi') + tekan(j === 'pribadi') + '>Pribadi</button></div>' : '') +
      '<div class="tab">' + D.WAKTU.map((n, i) => '<button' + aksi('aturWaktu', i) + tekan(i === w) + '>' + n + ' (' + s.rutin.filter((r) => r.jenis === j && r.waktu === i).length + ')</button>').join('') + '</div>' +
      isian('rutin', (j === 'usaha' ? 'Rutin usaha baru, ' : 'Kegiatan pribadi baru, ') + D.WAKTU[w].toLowerCase(), 'Tambah') +
      '<div class="tumpuk">' + (d.length ? d.map((r) => {
        const b = ui.buka === r.id, nm = (tag.find((x) => x[0] === r.tag) || ['', ''])[1];
        return '<div class="kartu"><button class="baris"' + aksi('buka', r.id) + ' aria-expanded="' + b + '"><span class="dua"><span class="nama" style="font-weight:700">' + aman(r.teks) + '</span><span class="redup kecil">' + aman(nm) + ', ' + D.labelHari(r.hari) + '</span></span><span class="tautan">' + (b ? 'Tutup' : 'Ubah') + '</span></button>' + (b ?
          '<div class="tumpuk" style="padding:4px 0 10px;gap:12px"><form data-f="ubahRutin" data-x="' + r.id + '" class="isian"><input type="text" name="teks" maxlength="200" autocomplete="off" aria-label="Nama kegiatan" value="' + aman(r.teks) + '"><button class="tbl" type="submit">Simpan</button></form>' +
          '<div class="cips" role="group" aria-label="' + (j === 'usaha' ? 'Usaha' : 'Jenis') + '">' + tag.map((x) => '<button' + aksi('tag', r.id, x[0]) + tekan(x[0] === r.tag) + '>' + aman(x[1]) + '</button>').join('') + '</div>' +
          '<div class="cips" role="group" aria-label="Waktu">' + D.WAKTU.map((n, i) => '<button' + aksi('pindah', r.id, i) + tekan(i === r.waktu) + '>' + n + '</button>').join('') + '</div>' +
          '<div class="minggu" role="group" aria-label="Hari">' + D.HARI.map((n, i) => '<button' + aksi('hariRutin', r.id, i) + tekan(r.hari[i]) + ' aria-label="' + NAMA_HARI[i] + '">' + n + '</button>').join('') + '</div>' + tombolHapus('hapusRutin', r.id, 'Hapus kegiatan ini') + '</div>' : '') + '</div>';
      }).join('') : '<div class="kosong">Belum ada kegiatan untuk ' + D.WAKTU[w].toLowerCase() + '.</div>') + '</div>' +
      (d.length > 5 ? '<div class="catatan">Sudah ' + d.length + ' kegiatan. ' + (j === 'usaha' ? 'Ada yang bisa dipindah atau diserahkan ke karyawan?' : 'Ada yang bisa dipindah ke waktu lain?') + '</div>' : '');
  };

  layar.malam = () => {
    if (!ui.malam) ui.malam = { antre: D.belumBeres(s).map((x) => x.a.id), i: 0, tahap: 'misi' };
    const q = ui.malam, atas = '<div class="atas"><span>Cek malam</span><button class="tautan"' + aksi('tutupMalam') + '>Tutup</button></div>';
    if (q.tahap === 'misi') {
      let x;
      while (q.i < q.antre.length && !(x = D.belumBeres(s).find((y) => y.a.id === q.antre[q.i]))) q.i++;
      if (x) {
        const besar = x.a.tunda >= 2, sb = D.status(x.misi) === 1;
        return atas + '<h1>' + (besar ? 'Ini sudah tertunda ' + (x.a.tunda + 1) + ' hari. Terlalu besar?' : sb ? 'Misi ini baru sebagian. Lanjut besok?' : 'Ini belum dikerjakan. Mau diapakan?') + '</h1><div class="kartu tumpuk"><div class="nama">' + aman(x.teks) + '</div><div class="redup">' + aman(x.langkah ? x.misi.teks + ', ' + angka(x.misi) : usaha(x.misi.usaha).nama) + '</div></div><div class="bawah">' +
          (besar ? '<button class="tbl kuning"' + aksi('pecah', x.misi.id) + '>Pecah jadi lebih kecil</button><button class="tbl garis"' + aksi('malamLanjut') + '>Tetap lanjutkan besok</button>' : '<button class="tbl kuning"' + aksi('malamLanjut') + '>' + (sb ? 'Lanjutkan besok' : 'Kerjakan besok') + '</button>') +
          '<button class="tbl garis"' + aksi('malamKembali', x.misi.id) + '>Kembalikan ke daftar misi</button></div>';
      }
      q.tahap = 'pelajaran';
    }
    if (q.tahap === 'pelajaran') {
      const p = s.pelajaran.find((x) => x.tgl === tgl), dulu = s.pelajaran.filter((x) => x.tgl < tgl).pop();
      return atas + '<h1>Apa satu pelajaran hari ini?</h1><form data-f="pelajaran" class="tumpuk" style="flex:1"><label for="pj">Satu kalimat saja</label><textarea id="pj" name="teks" maxlength="500">' + aman(p ? p.teks : '') + '</textarea>' + (dulu ? '<p class="redup" style="margin-top:10px">Sebelumnya: ' + aman(dulu.teks) + '</p>' : '') + '<div class="bawah"><button class="tbl kuning" type="submit">Simpan</button><button class="tbl garis"' + aksi('tanpaPelajaran') + '>Lewati</button></div></form>';
    }
    const beres = D.daftarAktif(s).filter((x) => x.selesai).length;
    return '<div class="tumpuk lega" style="margin:auto 0"><h1 style="font-size:34px">Hari ini selesai. Selamat istirahat.</h1><p class="redup">' + (beres ? beres + ' misi beres hari ini.' : 'Besok pagi tinggal ambil misi berikutnya.') + '</p></div><div class="bawah" style="margin:0"><button class="tbl kuning"' + aksi('malamPilih') + '>Pilih misi besok</button><button class="tbl garis"' + aksi('tutupMalam') + '>Selesai</button></div>';
  };

  layar.nanti = () => '<div class="tumpuk"><h1>Nanti Dulu</h1><p class="redup">Taruh ide baru di sini, lalu kembali ke misi hari ini.</p></div>' + isian('ide', 'Ide baru', 'Simpan') + '<div class="tumpuk">' + (s.ide.length ? s.ide.slice().reverse().map((d) => {
    const b = ui.buka === d.id;
    return '<div class="kartu"><button class="baris"' + aksi('buka', d.id) + ' aria-expanded="' + b + '"><span class="nama" style="font-weight:700">' + aman(d.teks) + '</span><span class="tautan">' + (b ? 'Tutup' : 'Buka') + '</span></button>' + (b ? '<div class="tumpuk" style="padding:4px 0 10px"><form data-f="ubahIde" data-x="' + d.id + '" class="isian"><input type="text" name="teks" maxlength="200" autocomplete="off" aria-label="Ide" value="' + aman(d.teks) + '"><button class="tbl" type="submit">Simpan</button></form>' + (s.usaha.length ? '<p class="redup kecil">Jadikan misi untuk:</p><div class="cips">' + s.usaha.map((u) => '<button' + aksi('jadiMisi', d.id, u.id) + '>' + aman(u.nama) + '</button>').join('') + '</div>' : '') + tombolHapus('hapusIde', d.id, 'Hapus ide ini') + '</div>' : '') + '</div>';
  }).join('') : '<div class="kosong">Belum ada ide yang disimpan.</div>') + '</div>';

  layar.lainnya = () => {
    const g = s.usaha.map((u) => [u, D.gerak(s, u.id, tgl)]);
    return '<h1>Lainnya</h1>' +
      (g.length ? '<section class="tumpuk"><h2>7 hari terakhir</h2><div class="kartu">' + g.map(([u, x]) => '<div class="baris" style="justify-content:space-between"><span class="nama">' + aman(u.nama) + '</span><span class="redup kecil">' + (x.minggu ? x.minggu + ' beres' : 'belum ada yang beres') + '</span></div>').join('') + '</div></section>' : '') +
      '<section class="tumpuk"><h2>Pelajaran</h2>' + (s.pelajaran.length ? '<div class="kartu">' + s.pelajaran.slice().reverse().slice(0, ui.semua.pj ? 999 : 5).map((p) => '<div class="baris"><span class="dua"><span class="nama">' + aman(p.teks) + '</span><span class="redup kecil">' + tglTeks(p.tgl) + '</span></span><button class="tautan" ' + (ui.yakin === 'hapusPelajaran' + p.id ? 'style="color:var(--merah)"' : '') + aksi('yakin', 'hapusPelajaran', p.id) + '>' + (ui.yakin === 'hapusPelajaran' + p.id ? 'Yakin?' : 'Hapus') + '</button></div>').join('') + '</div>' + (s.pelajaran.length > 5 ? '<button class="tautan"' + aksi('semua', 'pj') + '>' + (ui.semua.pj ? 'Ringkas' : 'Lihat semua') + '</button>' : '') : '<div class="kosong">Pelajaran dari cek malam akan terkumpul di sini.</div>') + '</section>' +
      '<section class="tumpuk"><h2>Salinan data</h2><p class="redup">Data hanya ada di HP ini. Simpan salinannya seminggu sekali supaya tidak hilang kalau HP rusak atau data browser dihapus.</p><button class="tbl"' + aksi('salin') + '>Simpan salinan</button><label class="tbl garis" style="cursor:pointer">Pulihkan dari salinan<input type="file" accept=".json,application/json" data-c="pulih" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0"></label></section>' +
      (pasang ? '<button class="tbl gelap"' + aksi('pasang') + '>Pasang di layar utama</button>' : '') + '<p class="redup kecil">Satsetku versi ' + VERSI + '</p>';
  };

  /* ---------- Gambar layar ---------- */
  const MENU = [['hari', 'Hari Ini'], ['usaha', 'Usaha'], ['nanti', 'Nanti Dulu'], ['lainnya', 'Lainnya']];
  let terakhir = '', digambar = null;
  const rute = () => location.hash.slice(1).split('/');
  function gambar() {
    let [n, x] = rute();
    if (!s.mulai) n = 'awal'; else if (!layar[n] || n === 'awal') n = 'hari';
    if (n !== 'malam' && n !== 'misi') ui.malam = null;
    if ((n === 'misi' && !D.cari(s.misi, x)) || (n === 'ubah' && x !== 'baru' && !usaha(x))) n = 'hari';
    const halaman = n + '/' + (n === 'usaha' ? '' : x || '') + (n === 'awal' ? ui.awal + '-' + ui.awalUsaha : '');
    const pindah = halaman !== terakhir;
    if (pindah) { ui.yakin = ''; ui.ubah = ''; ui.buka = ''; if (!pesan.querySelector('button')) pesan.innerHTML = ''; }
    const h = layar[n](x), f = document.activeElement;
    const ingat = !pindah && f && f.dataset && f.dataset.a ? [f.dataset.a, f.dataset.x, f.dataset.y] : null;
    const geser = isi.querySelector('.geser'), kiri = geser ? geser.scrollLeft : 0;
    isi.innerHTML = h;
    document.documentElement.className = (n === 'malam' ? 'malam ' : '') + (MENU.some((m) => m[0] === n) ? '' : 'tanpa-menu');
    document.querySelector('meta[name=theme-color]').content = n === 'malam' ? '#14213D' : '#EDF1F7';
    menu.hidden = !MENU.some((m) => m[0] === n);
    menu.innerHTML = MENU.map((m) => '<a href="#' + m[0] + '"' + (m[0] === n ? ' aria-current="page"' : '') + '>' + m[1] + '</a>').join('');
    if (pindah) { window.scrollTo(0, 0); const j = isi.querySelector('h1'); if (j && terakhir) { j.tabIndex = -1; j.style.outline = 'none'; j.focus({ preventScroll: true }); } }
    else {
      const g2 = isi.querySelector('.geser'); if (g2) g2.scrollLeft = kiri;
      if (ingat) { const b = [...isi.querySelectorAll('[data-a]')].find((e) => e.dataset.a === ingat[0] && e.dataset.x === ingat[1] && e.dataset.y === ingat[2]); if (b) b.focus({ preventScroll: true }); }
    }
    terakhir = halaman; digambar = location.hash;
  }
  const ke = (h) => { if (location.hash === '#' + h) gambar(); else location.hash = h; };

  /* ---------- Tombol ---------- */
  function malamMaju() { ui.malam.i++; }
  function tutupHari() { s.tutup = tgl; ui.malam.tahap = 'beres'; }
  const A = {
    awal: (n) => { ui.awal = +n; ui.awalUsaha = 0; },
    hapusUsahaAwal: (i) => D.hapusUsaha(s, i),
    lewatiVisi: () => { if (++ui.awalUsaha >= s.usaha.length) ui.awal = 3; },
    contoh: (i) => { ui.contoh[i] = !ui.contoh[i]; },
    awalBeres: () => {
      CONTOH.forEach((c, i) => { if (ui.contoh[i]) c[2].forEach((r) => D.tambahRutin(s, 'pribadi', c[1], r[0], r[1])); });
      s.mulai = true; ui.usaha = '';
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      history.replaceState(null, '', '#hari');
    },
    waktu: (i) => { ui.waktu = +i === D.waktuKini(new Date()) ? null : +i; },
    semua: (k) => { ui.semua[k] = !ui.semua[k]; },
    centang: (i) => D.centangAktif(s, i, tgl),
    sebagian: (i) => { const m = D.cari(s.misi, i); m.sebagian = !m.sebagian; },
    ambil: (i) => { if (D.ambil(s, i, tgl) === 'penuh' && rute()[0] !== 'pilih') kabar('Sudah 3 misi. Selesaikan satu dulu.'); },
    pilih: (i) => { if (D.diHariIni(s, i)) D.kembalikan(s, i); else A.ambil(i); },
    rutin: (i) => D.centangRutin(s, i, tgl),
    bukaUsaha: (i) => { ui.usaha = i; ui.selesai = false; },
    usahaBaru: () => { ke('ubah/baru'); },
    lihatSelesai: () => { ui.selesai = !ui.selesai; },
    setStatus: (i, n) => { const m = D.cari(s.misi, i); m.selesai = +n === 2 ? (m.selesai || tgl) : ''; m.sebagian = +n === 1; },
    langkah: (l, m) => D.centangLangkah(D.cari(s.misi, m), l, tgl),
    ubahTeks: (i) => { ui.ubah = i; setTimeout(() => { const f = isi.querySelector('#um,#ul'); if (f) f.focus(); }); },
    jenis: (j) => { ui.buka = ''; ke('atur/' + j); },
    aturWaktu: (i) => { ui.aturWaktu = +i; ui.buka = ''; },
    buka: (i) => { ui.buka = ui.buka === i ? '' : i; },
    tag: (r, t) => { D.cari(s.rutin, r).tag = t; },
    pindah: (r, w) => { D.cari(s.rutin, r).waktu = +w; ui.aturWaktu = +w; },
    hariRutin: (r, h) => { const x = D.cari(s.rutin, r), b = x.hari.slice(); b[h] = b[h] ? 0 : 1; if (b.some(Boolean)) x.hari = b; else kabar('Pilih paling sedikit satu hari.'); },
    pecah: (m) => { malamMaju(); ke('misi/' + m); },
    malamLanjut: () => malamMaju(),
    malamKembali: (m) => { D.kembalikan(s, m); malamMaju(); },
    tanpaPelajaran: () => tutupHari(),
    malamPilih: () => { ke('pilih'); },
    tutupMalam: () => { ke('hari'); },
    jadiMisi: (i, u) => { const d = D.cari(s.ide, i); D.tambahMisi(s, u, d.teks, tgl); s.ide = s.ide.filter((x) => x !== d); ui.usaha = u; kabar('Masuk ke misi ' + usaha(u).nama + '.'); },
    yakin: (a, x) => {
      if (ui.yakin !== a + x) { ui.yakin = a + x; return; }
      ui.yakin = ''; H[a](x);
    },
    salin: () => {
      const b = new Blob([JSON.stringify(s, null, 1)], { type: 'application/json' }), l = document.createElement('a');
      l.href = URL.createObjectURL(b); l.download = 'satsetku-' + tgl + '.json'; document.body.append(l); l.click(); l.remove();
      setTimeout(() => URL.revokeObjectURL(l.href), 1e4); kabar('Salinan masuk ke folder Download.');
    },
    pasang: () => { pasang.prompt(); pasang.userChoice.finally(() => { pasang = null; gambar(); }); }
  };
  const H = {
    hapusUsaha: (i) => { hapusDenganBatal('Usaha dihapus.', () => D.hapusUsaha(s, i)); ke('usaha'); },
    hapusMisi: (i) => { hapusDenganBatal('Misi dihapus.', () => D.hapusMisi(s, i)); ke(ui.malam ? 'malam' : 'usaha'); },
    hapusLangkah: (l) => { const m = s.misi.find((x) => D.cari(x.langkah, l)); hapusDenganBatal('Langkah dihapus.', () => D.hapusLangkah(s, m, l)); },
    hapusRutin: (i) => hapusDenganBatal('Kegiatan dihapus.', () => D.hapusRutin(s, i)),
    hapusIde: (i) => hapusDenganBatal('Ide dihapus.', () => { s.ide = s.ide.filter((x) => x.id !== i); }),
    hapusPelajaran: (i) => hapusDenganBatal('Pelajaran dihapus.', () => { s.pelajaran = s.pelajaran.filter((x) => x.id !== i); })
  };
  isi.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    segarkan();
    if (b.dataset.a !== 'yakin') ui.yakin = '';
    A[b.dataset.a](b.dataset.x, b.dataset.y);
    simpan(); gambar();
  });

  /* ---------- Isian ---------- */
  const F = {
    usaha: (t) => { const u = { id: D.id(), nama: t.slice(0, 60), visi: '', dibuat: tgl }; s.usaha.push(u); ui.usaha = u.id; },
    visiAwal: (t) => { s.usaha[ui.awalUsaha].visi = t; A.lewatiVisi(); },
    misi: (t, u) => { D.tambahMisi(s, u, t, tgl); },
    langkah: (t, m) => { D.tambahLangkah(s, D.cari(s.misi, m), t); },
    rutin: (t) => {
      const w = ui.aturWaktu == null ? waktu() : ui.aturWaktu, j = ui.jenis;
      ui.buka = D.tambahRutin(s, j, j === 'usaha' ? (usaha(ui.usaha) || s.usaha[0]).id : D.KATEGORI[0], t, w).id;
    },
    ide: (t) => { s.ide.push({ id: D.id(), teks: t }); },
    ubahUsaha: (t, i, y, f) => { const n = f.nama.value.trim(); if (!n) { kabar('Nama usaha masih kosong.'); return; } if (i === 'baru') { F.usaha(n); i = ui.usaha; } const u = usaha(i); u.nama = n; u.visi = t; ke('usaha/' + i); },
    ubahMisi: (t, i) => { D.cari(s.misi, i).teks = t; ui.ubah = ''; },
    ubahLangkah: (t, l, m) => { D.cari(D.cari(s.misi, m).langkah, l).teks = t; ui.ubah = ''; },
    ubahRutin: (t, i) => { D.cari(s.rutin, i).teks = t; ui.buka = ''; },
    ubahIde: (t, i) => { D.cari(s.ide, i).teks = t; ui.buka = ''; },
    pelajaran: (t) => { const p = s.pelajaran.find((x) => x.tgl === tgl); if (p) p.teks = t; else s.pelajaran.push({ id: D.id(), tgl, teks: t }); tutupHari(); }
  };
  const BOLEH_KOSONG = { visiAwal: 1, ubahUsaha: 1 }, TETAP = { usaha: 1, misi: 1, langkah: 1, ide: 1 };
  isi.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target, n = f.dataset.f, t = f.teks.value.trim();
    if (!t && !BOLEH_KOSONG[n]) { kabar('Isiannya masih kosong.'); f.teks.focus(); return; }
    segarkan(); ui.yakin = '';
    F[n](t, f.dataset.x, f.dataset.y, f);
    simpan(); gambar();
    if (TETAP[n]) { const i = el('f-' + n); if (i) i.focus(); }
  });
  isi.addEventListener('change', async (e) => {
    if (e.target.dataset.c !== 'pulih' || !e.target.files[0]) return;
    let d = null;
    try { d = D.periksa(JSON.parse(await e.target.files[0].text())); } catch (x) { /* bukan salinan */ }
    e.target.value = '';
    if (!d) { kabar('File ini bukan salinan data Satsetku.'); return; }
    const dulu = JSON.stringify(s), adaIsi = s.mulai;
    s = d; rusak = false; D.gantiHari(s, tgl); simpan(); history.replaceState(null, '', '#hari'); gambar();
    if (adaIsi) kabar('Data dari salinan sudah dipakai.', 'Batal', () => { s = JSON.parse(dulu); simpan(); gambar(); });
    else kabar('Data dari salinan sudah dipakai.');
  });

  /* ---------- Hari berganti, tab lain, versi baru ---------- */
  function segarkan() {
    const t = kini(); if (t === tgl) return false;
    tgl = t; ui.waktu = null; ui.aturWaktu = null; ui.malam = ui.malam && { antre: [], i: 0, tahap: 'misi' };
    if (D.gantiHari(s, tgl)) simpan();
    return true;
  }
  const sedangMengetik = () => { const f = document.activeElement; return !!(f && /^(INPUT|TEXTAREA)$/.test(f.tagName) && f.value); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { const g = segarkan(); if (g || !sedangMengetik()) gambar(); } });
  window.addEventListener('storage', (e) => { if (e.key === KUNCI) { s = muat(); if (!sedangMengetik()) gambar(); } });
  // Kalau layarnya sudah digambar oleh tombol, jangan digambar ulang: ketikan yang baru dimulai bisa hilang.
  window.addEventListener('hashchange', () => { if (location.hash !== digambar) gambar(); });
  let pasang = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pasang = e; if (rute()[0] === 'lainnya') gambar(); });

  gambar();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const adaLama = !!navigator.serviceWorker.controller;
    let sudah = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (adaLama && !sudah) { sudah = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js').then((r) => {
      const tawar = (w) => { if (w && navigator.serviceWorker.controller) kabar('Ada versi baru Satsetku.', 'Pakai', () => w.postMessage('pakai')); };
      tawar(r.waiting);
      r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') tawar(w); }); });
    }).catch(() => {});
  }
})();
