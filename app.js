/* Satsetku: layar. Aturan data ada di data.js. */
(function () {
  'use strict';
  const VERSI = 19;
  const KUNCI = 'satsetku';
  const el = (i) => document.getElementById(i);
  const isi = el('isi'), menu = el('menu'), pesan = el('pesan');
  const aman = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NAMA_HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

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
  const ui = { waktu: null, semua: {}, usaha: '', selesai: false, jenis: 'pribadi', aturWaktu: null, buka: '', yakin: '', awal: 0, malam: null, ubah: '', balik: '' };
  const waktu = () => (ui.waktu == null ? D.waktuKini(new Date()) : ui.waktu);
  const usaha = (i) => D.cari(s.usaha, i);
  const tglTeks = (t) => { const d = D.keDate(t); return NAMA_HARI[D.hariKe(t)] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()]; };

  let jam;
  function kabar(teks, tombol, aksiTombol) {
    clearTimeout(jam);
    pesan.innerHTML = '<div><span>' + aman(teks) + '</span>' + (tombol ? '<button type="button">' + aman(tombol) + '</button>' : '') + '</div>';
    if (tombol) pesan.querySelector('button').onclick = () => { pesan.innerHTML = ''; aksiTombol(); };
    if (tombol !== 'Pakai') jam = setTimeout(() => { pesan.innerHTML = ''; }, 6000);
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
    if (ui.awal === 0) return '<div class="bawah" style="margin:auto 0;padding:0;gap:18px"><img src="ikon/ikon-192.png" alt="" width="84" height="84"><h1 style="font-size:34px">Satsetku</h1><p style="font-size:18px">Tentukan target usahamu, pecah jadi misi kecil, lalu kerjakan sedikit tiap hari. Rutin usaha dan pribadi juga ada di sini.</p></div><div class="bawah" style="margin:0"><button class="tbl"' + aksi('awal', 1) + '>Mulai</button><label class="tbl garis" style="cursor:pointer">Pakai salinan data<input type="file" accept=".json,application/json" data-c="pulih" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0"></label></div>';
    if (ui.awal === 1) return '<h1>Usahamu apa saja?</h1><p class="redup">Tulis satu per satu. Nanti bisa ditambah atau diubah.</p>' + isian('usaha', 'Nama usaha', 'Tambah') +
      '<div class="tumpuk">' + s.usaha.map((u) => '<div class="pilihan"><span class="nama">' + aman(u.nama) + '</span><button class="cip"' + aksi('hapusUsahaAwal', u.id) + '>Hapus</button></div>').join('') + '</div>' +
      '<div class="bawah"><button class="tbl"' + aksi('awalBeres') + '>' + (s.usaha.length ? 'Lanjut' : 'Lewati, pribadi saja') + '</button></div>';
    return layar.hari();
  };

  function barisMisi(x) {
    const st = x.selesai ? 2 : x.sebagian ? 1 : 0, u = usaha(x.misi.usaha);
    const bawah = x.langkah ? aman(x.misi.teks) + ', ' + angka(x.misi) : aman(u.nama);
    let kanan = '';
    if (!x.selesai) kanan = '<button class="titik"' + aksi('kaki', x.misi.id) + ' aria-expanded="' + (ui.kaki === x.misi.id) + '" aria-label="Pilihan untuk ' + aman(x.teks) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="19" r="2.2"/></svg></button>' + (ui.kaki !== x.misi.id ? '' : '<div class="kaki">' + (x.langkah ? '' : '<button class="cip' + (st === 1 ? ' on' : '') + '"' + aksi('sebagian', x.misi.id) + tekan(st === 1) + '>Baru sebagian</button>') + '<button class="cip"' + aksi('kembalikan', x.misi.id) + ' aria-label="Kembalikan ' + aman(x.teks) + ' ke daftar misi">Kembalikan</button></div>');
    else if (x.selesai && x.langkah && D.status(x.misi) !== 2 && !D.diHariIni(s, x.misi.id)) kanan = '<button class="cip biru"' + aksi('ambil', x.misi.id) + '>Lanjut</button>';
    return '<div class="misi ' + ['', 'separuh', 'beres'][st] + '"><button class="pilih"' + aksi('centang', x.a.id) + tekan(st === 2) + '>' + kotak(st) + '<span class="dua"><span class="nama">' + aman(x.teks) + '</span><span class="redup kecil">' + bawah + (st === 1 ? ', baru sebagian' : '') + (x.a.tgl > tgl && !x.selesai ? ', untuk besok' : '') + (x.a.tunda && !x.selesai ? ', tertunda ' + x.a.tunda + ' hari' : '') + '</span></span></button>' + kanan + '</div>';
  }
  function daftarRutin(jenis, judul) {
    const w = waktu(), semua = D.rutinHari(s, jenis, w, tgl);
    const urut = semua.filter((r) => !D.rutinBeres(s, r.id, tgl)).concat(semua.filter((r) => D.rutinBeres(s, r.id, tgl)));
    const buka = ui.semua[jenis], tampil = buka ? urut : urut.slice(0, 3);
    const beres = semua.length - semua.filter((r) => !D.rutinBeres(s, r.id, tgl)).length;
    return '<section><div class="judul"><h2>' + judul + (semua.length ? ' <small>' + beres + '/' + semua.length + '</small>' : '') + '</h2>' +
      '<a class="tautan" href="#atur/' + jenis + '" aria-label="Atur/tambah ' + judul.toLowerCase() + '">Atur/tambah</a></div>' +
      (semua.length ? '<div class="kartu">' + tampil.map((r) => { const b = D.rutinBeres(s, r.id, tgl); return '<button class="baris' + (b ? ' beres' : '') + '"' + aksi('rutin', r.id) + tekan(b) + '>' + kotak(b ? 2 : 0) + '<span class="nama">' + aman(r.teks) + '</span><span class="redup kecil">' + aman(jenis === 'usaha' ? usaha(r.tag).nama.split(' ')[0] : r.sekali ? (r.sekali < tgl && !b ? 'Tertunda ' + D.selisih(r.sekali, tgl) + ' hari' : 'Sekali saja') : D.cari(s.kategori, r.tag).nama) + '</span></button>'; }).join('') + (semua.length > 3 ? '<button class="lagi"' + aksi('semua', jenis) + ' aria-expanded="' + !!buka + '">' + (buka ? 'Tampilkan 3 saja' : 'Lihat ' + (semua.length - 3) + ' lagi') + '</button>' : '') + '</div>'
        : s.rutin.some((r) => r.jenis === jenis) ? '<div class="kosong">Tidak ada untuk ' + D.WAKTU[w].toLowerCase() + ' ini.</div>'
          : '<div class="kosong"><span>' + (jenis === 'usaha' ? 'Belum ada rutin usaha.' : 'Belum ada kegiatan pribadi.') + '</span><a class="tbl garis" href="#atur/' + jenis + '">Tambah kegiatan</a></div>') + '</section>';
  }
  const namaTag = (g) => (g.jenis === 'usaha' ? usaha(g.tag).nama : D.cari(s.kategori, g.tag).nama);
  const jamTeks = (g) => (g.jam ? ', jam ' + g.jam.replace(':', '.') : '');
  function kapan(t) { const n = D.selisih(tgl, t); return n === 0 ? 'Hari ini' : n === 1 ? 'Besok' : n === 2 ? 'Lusa' : n === -1 ? 'Kemarin' : n < 0 ? -n + ' hari lalu' : tglTeks(t) + (t.slice(0, 4) !== tgl.slice(0, 4) ? ' ' + t.slice(0, 4) : ''); }
  function barisAgenda(g) {
    if (!g.selesai && g.tgl < tgl) return '<div class="catatan tumpuk"><div><div class="nama">' + aman(g.teks) + '</div><div class="kecil">' + kapan(g.tgl) + ', jadi?</div></div><div class="cips"><button' + aksi('agendaCek', g.id) + '>Sudah</button><button' + aksi('agendaUbah', g.id) + '>Ganti tanggal</button><button' + aksi('agendaBuang', g.id) + '>Tidak jadi</button></div></div>';
    return '<div class="misi' + (g.selesai ? ' beres' : '') + '"><button class="pilih"' + aksi('agendaCek', g.id) + tekan(g.selesai) + '>' + kotak(g.selesai ? 2 : 0) + '<span class="dua"><span class="nama">' + aman(g.teks) + '</span><span class="redup kecil">' + kapan(g.tgl) + jamTeks(g) + ', ' + aman(namaTag(g)) + '</span></span></button><button class="titik"' + aksi('agendaUbah', g.id) + ' aria-label="Ubah ' + aman(g.teks) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="19" r="2.2"/></svg></button></div>';
  }
  layar.agenda = (x) => {
    if (x) {
      const baru = x === 'baru', g = baru ? { id: 'baru', teks: '', tgl: D.geser(tgl, 1), jam: '', jenis: s.usaha.length ? 'usaha' : 'pribadi', tag: s.usaha.length ? (usaha(ui.usaha) || s.usaha[0]).id : s.kategori[0].id } : D.cari(s.agenda, x);
      const untuk = s.usaha.map((u) => ['usaha', u.id, u.nama]).concat(s.kategori.map((k) => ['pribadi', k.id, k.nama]));
      const cepat = [[0, 'Hari ini'], [1, 'Besok'], [7, 'Minggu depan']];
      return '<div class="atas"><h1>' + (baru ? 'Agenda baru' : 'Ubah agenda') + '</h1>' + kembali('agenda', 'Batal') + '</div><form data-f="agenda" data-x="' + g.id + '" class="tumpuk" style="gap:18px"><div class="tumpuk"><label for="at">Kegiatan apa?</label><input type="text" id="at" name="teks" maxlength="200" autocomplete="off" placeholder="Contoh: Kirim sampel ke Surabaya" value="' + aman(g.teks) + '"></div>' +
        '<div class="tumpuk"><label for="ts">Tanggal berapa?</label><div class="cips">' + cepat.map((c) => { const t = D.geser(tgl, c[0]); return '<button' + aksi('isiTgl', t) + tekan(t === g.tgl) + '>' + c[1] + '</button>'; }).join('') + '</div><input type="date" id="ts" name="sampai" value="' + g.tgl + '"></div>' +
        '<div class="tumpuk"><label for="aj">Jam berapa? <span class="redup">(boleh kosong)</span></label><input type="time" id="aj" name="jam" value="' + g.jam + '"></div>' +
        '<fieldset><legend>Untuk apa?</legend><div class="cips">' + untuk.map((u) => '<label class="radio"><input type="radio" name="untuk" value="' + u[0] + ':' + u[1] + '"' + (u[0] === g.jenis && u[1] === g.tag ? ' checked' : '') + '><span>' + aman(u[2]) + '</span></label>').join('') + '</div></fieldset>' +
        '<div class="tumpuk"><button class="tbl" type="submit">Simpan agenda</button><button class="tbl garis" type="submit" value="kalender">Simpan + Google Calendar</button><p class="redup kecil">Pilih yang kedua kalau perlu notifikasi bunyi di HP. Kalender akan terbuka dengan isian terisi, tinggal tekan Simpan di sana.</p></div></form>' + (baru ? '' : tombolHapus('hapusAgenda', g.id, 'Hapus agenda ini'));
    }
    const d = D.agendaNanti(s), jadi = s.agenda.filter((g) => g.selesai).sort((a, b) => b.selesai.localeCompare(a.selesai));
    return '<div class="atas"><h1>Agenda</h1>' + kembali('hari') + '</div><p class="redup">Kegiatan di tanggal tertentu. Muncul di Hari Ini mulai sehari sebelumnya, dan ditanya lagi sehari sesudahnya kalau belum dicentang.</p><a class="tbl" href="#agenda/baru">Tambah agenda</a>' +
      '<div class="tumpuk">' + (d.length ? d.map(barisAgenda).join('') : '<div class="kosong">Belum ada agenda.</div>') + '</div>' +
      (jadi.length ? '<button class="tautan"' + aksi('semua', 'ag') + ' aria-expanded="' + !!ui.semua.ag + '">' + (ui.semua.ag ? 'Tutup yang selesai' : 'Lihat ' + jadi.length + ' yang selesai') + '</button>' + (ui.semua.ag ? '<div class="tumpuk">' + jadi.map(barisAgenda).join('') + '</div>' : '') : '');
  };
  function bagianAgenda() {
    const d = D.agendaDekat(s, tgl), nanti = D.agendaNanti(s).filter((g) => D.selisih(tgl, g.tgl) > 1);
    return '<section><div class="judul"><h2>Agenda</h2>' + (s.agenda.length ? '<a class="tautan" href="#agenda">Semua</a>' : '') + '<a class="tautan" href="#agenda/baru" aria-label="Tambah agenda">Tambah</a></div>' +
      (d.length ? '<div class="tumpuk">' + d.map(barisAgenda).join('') + '</div>' : nanti.length ? '<p class="redup kecil">Berikutnya: ' + aman(nanti[0].teks) + ', ' + kapan(nanti[0].tgl) + '</p>' : '') + '</section>';
  }
  layar.hari = () => {
    const d = D.daftarAktif(s), urut = d.filter((x) => !x.selesai).concat(d.filter((x) => x.selesai));
    const adaMisi = s.misi.some((m) => D.status(m) !== 2);
    const w = waktu(), sisa = (i) => ['usaha', 'pribadi'].reduce((n, j) => n + D.rutinHari(s, j, i, tgl).filter((r) => !D.rutinBeres(s, r.id, tgl)).length, 0);
    return '<div class="atas"><div><h1>Hari Ini</h1><div class="redup kecil">' + tglTeks(tgl) + '</div></div>' + (D.waktuKini(new Date()) === 3 ? '<a class="tbl sedang ' + (s.tutup !== tgl ? 'kuning' : 'garis') + '" href="#malam">Tutup hari</a>' : '') + '</div>' +
      (rusak ? '<div class="catatan">Data lama tidak terbaca, tetapi masih disimpan di HP ini. Buka Dashboard untuk memulihkan dari salinan.</div>' : '') +
      bagianAgenda() +
      '<section><div class="judul"><h2>Misi hari ini' + (d.length ? ' <small>' + d.filter((x) => x.selesai).length + '/' + d.length + '</small>' : '') + '</h2><a class="tautan" href="#pilih">Ambil misi</a></div>' +
      (urut.length ? '<div class="tumpuk">' + urut.map(barisMisi).join('') + '</div>' : '<div class="kosong"><span>' + (adaMisi ? 'Belum ada misi untuk hari ini. Ambil 1 sampai 3 saja.' : 'Belum ada misi. Tulis misi kecil pertamamu di Usaha.') + '</span><a class="tbl" href="#' + (adaMisi ? 'pilih' : 'usaha') + '">' + (adaMisi ? 'Ambil misi' : 'Tulis misi') + '</a></div>') + '</section>' +
      '<div class="harian"><div class="tumpuk"><h2>Kegiatan harian</h2><div class="tab" role="group" aria-label="Waktu kegiatan harian">' + D.WAKTU.map((n, i) => '<button' + aksi('waktu', i) + tekan(i === w) + '>' + n + (sisa(i) ? ' <span class="jml">' + sisa(i) + '</span>' : '') + '</button>').join('') + '</div></div>' +
      (s.usaha.length ? daftarRutin('usaha', 'Rutin usaha') : '') + daftarRutin('pribadi', 'Pribadi') + '</div>';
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

  const nol = (n) => n.toLocaleString('id-ID');
  const tglPendek = (t) => { const d = D.keDate(t); return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
  const batasTeks = (t) => { if (!t.sampai) return ''; const n = D.selisih(tgl, t.sampai); return n < 0 ? 'Lewat ' + -n + ' hari' : n ? 'Sisa ' + n + ' hari' : 'Terakhir hari ini'; };
  // Target berangka diukur dari angkanya. Target tanpa angka diukur dari misi yang beres.
  function kartuTarget(u) {
    const t = u.target, visi = u.visi ? '<div class="bawahan">Visi: ' + aman(u.visi) + '</div>' : '';
    if (!t) return '<div class="visi"><div class="label">Target ' + aman(u.nama) + '</div><div class="teks">' + (u.capai.length ? 'Apa target berikutnya?' : 'Belum ada target') + '</div><div class="bawahan">Tulis bebas, misalnya "Ekspor tahun ini".</div><a class="tbl kuning" href="#target/' + u.id + '">Buat target</a>' + visi + '</div>';
    const jadi = D.tercapai(u), lewat = t.sampai && D.selisih(tgl, t.sampai) < 0, h = t.angka ? { beres: t.kini, semua: t.angka } : D.misiTarget(s, u);
    return '<div class="visi"><div class="atas"><span class="label">Target ' + aman(u.nama) + '</span><a class="tautan" href="#target/' + u.id + '" aria-label="Ubah target">Ubah</a></div><div class="teks">' + aman(t.teks) + '</div>' +
      (h.semua ? '<div class="palang"><div style="width:' + persen(h.beres, h.semua) + '%"></div></div>' : '') +
      '<div class="atas"><span class="' + (h.semua ? 'capaian' : 'bawahan') + '">' + (h.semua ? nol(h.beres) + ' dari ' + nol(h.semua) + ' ' + (t.angka ? aman(t.satuan) : 'misi beres') : 'Tulis misi pertamanya di bawah.') + '</span>' + (jadi || !t.angka ? '' : t.angka <= 50 ? '<button class="tbl kuning sedang"' + aksi('tambahSatu', u.id) + ' aria-label="Tambah 1 ' + aman(t.satuan) + '">+1</button>' : '<a class="tbl kuning sedang" href="#target/' + u.id + '">Catat</a>') + '</div>' +
      (jadi ? '<div class="label">Target tercapai!</div><button class="tbl kuning"' + aksi('capai', u.id) + '>Buat target berikutnya</button>'
        : (t.sampai ? '<div class="bawahan' + (lewat ? ' diam' : '') + '">' + batasTeks(t) + ', batasnya ' + tglPendek(t.sampai) + '</div>' : '') + (t.angka ? '' : '<button class="tautan"' + aksi('tuntas', u.id) + '>Tandai sudah tercapai</button>')) + visi + '</div>';
  }
  // Yang wajib hanya kalimat targetnya. Batas waktu dan angka terlipat, dibuka kalau perlu.
  layar.target = (uid) => {
    const u = usaha(uid), t = u.target, awal = t ? t.sampai : '';
    const lipat = (buka, judul, ket, dalam) => '<details class="kartu lipat"' + (buka ? ' open' : '') + '><summary><span class="dua"><span class="nama">' + judul + '</span><span class="redup kecil">' + ket + '</span></span></summary><div class="tumpuk dalam">' + dalam + '</div></details>';
    return '<div class="tumpuk"><div class="atas"><span class="redup">' + aman(u.nama) + '</span>' + kembali('usaha', 'Batal') + '</div><h1>' + (t ? 'Ubah target' : 'Apa targetmu?') + '</h1></div>' +
      '<form data-f="target" data-x="' + uid + '" class="tumpuk lega" novalidate><div class="tumpuk"><label for="tt">Tulis bebas, pakai bahasamu sendiri</label><textarea id="tt" name="teks" maxlength="200" placeholder="Contoh: Ekspor tahun ini">' + aman(t ? t.teks : '') + '</textarea></div>' +
      lipat(awal, 'Pakai batas waktu', 'Boleh dikosongkan', '<div class="cips">' + [0, 1, 3, 6, 12].map((n) => '<button' + aksi('jangka', n) + tekan((n ? D.tambahBulan(tgl, n) : '') === awal) + '>' + (n === 12 ? '1 tahun' : n ? n + ' bulan' : 'Tanpa batas') + '</button>').join('') + '</div><label for="ts">Atau pilih tanggal</label><input type="date" id="ts" name="sampai" value="' + awal + '">') +
      lipat(t && t.angka, 'Pakai hitungan angka', 'Kalau hasilnya bisa dihitung, misalnya 3 pembeli', '<div class="isian"><span class="tumpuk" style="flex:1;min-width:0"><label for="ta">Jumlah</label><input type="text" inputmode="numeric" id="ta" name="angka" maxlength="16" autocomplete="off" value="' + (t && t.angka ? nol(t.angka) : '') + '"></span><span class="tumpuk" style="flex:2;min-width:0"><label for="tu">Apanya?</label><input type="text" id="tu" name="satuan" maxlength="30" autocomplete="off" placeholder="pembeli, kg, rupiah" value="' + aman(t ? t.satuan : '') + '"></span></div>' +
        (t ? '<label for="tk">Sudah tercapai berapa?</label><input type="text" inputmode="numeric" id="tk" name="kini" maxlength="16" autocomplete="off" value="' + (t.angka ? nol(t.kini) : '') + '">' : '')) +
      '<button class="tbl" type="submit">Simpan target</button></form>' + (t ? tombolHapus('hapusTarget', uid, 'Hapus target ini') : '');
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
      kartuTarget(u) +
      isian('misi', 'Misi kecil baru', 'Tambah', '', u.id) +
      '<section class="tumpuk"><div class="atas"><h2>Misi kecil' + (m.length ? ' <small>' + jadi.length + '/' + m.length + '</small>' : '') + '</h2>' + (belum.length && g.diam >= 3 ? '<span class="tanda">Belum bergerak ' + g.diam + ' hari</span>' : '') + '</div>' + (belum.length ? belum.map(satu).join('') : '<div class="kosong">' + (m.length ? 'Semua misi sudah selesai. Apa berikutnya untuk target ini?' : 'Tulis hal kecil yang mendekatkan ke target, misalnya "Chat 3 calon pembeli".') + '</div>') +
      (jadi.length ? '<button class="tautan"' + aksi('lihatSelesai') + ' aria-expanded="' + ui.selesai + '">' + (ui.selesai ? 'Tutup yang selesai' : 'Lihat ' + jadi.length + ' yang selesai') + '</button>' + (ui.selesai ? jadi.slice().reverse().map(satu).join('') : '') : '') + '</section>';
  };

  layar.ubah = (uid) => {
    const baru = uid === 'baru', u = baru ? { id: 'baru', nama: '', visi: '' } : usaha(uid); if (!u) return null;
    const n = s.misi.filter((m) => m.usaha === uid).length;
    return '<div class="atas"><h1>' + (baru ? 'Usaha baru' : 'Ubah usaha') + '</h1>' + kembali('usaha', 'Batal') + '</div><form data-f="ubahUsaha" data-x="' + u.id + '" class="tumpuk lega"><div class="tumpuk"><label for="nm">Nama usaha</label><input type="text" id="nm" name="nama" maxlength="60" autocomplete="off" value="' + aman(u.nama) + '"></div><div class="tumpuk"><label for="vs">Visi besar <span class="redup">(boleh kosong)</span></label><textarea id="vs" name="teks" maxlength="200">' + aman(u.visi) + '</textarea></div><button class="tbl" type="submit">Simpan</button></form>' + (baru ? '' : tombolHapus('hapusUsaha', u.id, 'Hapus usaha ini' + (n ? ' dan ' + n + ' misinya' : '')));
  };

  layar.misi = (mid) => {
    const m = D.cari(s.misi, mid); if (!m) return null;
    const st = D.status(m), on = D.diHariIni(s, mid), u = usaha(m.usaha), balik = ui.malam ? 'malam' : 'usaha';
    return '<div class="atas"><span class="redup">' + aman(u.nama) + '</span>' + kembali(balik, ui.malam ? 'Lanjut' : 'Selesai') + '</div>' +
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
      '<div class="tumpuk">' + (st !== 2 ? '<button class="tbl garis"' + aksi('keIde', mid) + '>Kembalikan ke Ide</button>' : '') + tombolHapus('hapusMisi', mid, 'Hapus misi ini') + '</div>';
  };

  // Kegiatan yang dibuka hanya menampilkan ringkasan. Pilihannya muncul satu bagian saja, setelah disentuh (ui.ubah).
  function rincian(r, j, tag) {
    const orang = j === 'usaha' ? 'Usaha' : 'Jenis', nm = (tag.find((x) => x[0] === r.tag) || ['', ''])[1];
    const bagian = (k, label, nilai, dalam) => {
      const b = ui.ubah === k;
      return '<div class="bagian"><button class="baris"' + aksi('bagian', k) + ' aria-expanded="' + b + '"><span class="redup">' + label + '</span><span class="nilai">' + aman(nilai) + '</span><span class="ganti">' + (b ? 'Tutup' : 'Ganti') + '</span></button>' + (b ? '<div class="tumpuk dalam">' + dalam() + '</div>' : '') + '</div>';
    };
    return '<div class="rincian">' +
      bagian('nama', 'Nama', r.teks, () => '<form data-f="ubahRutin" data-x="' + r.id + '" class="isian"><input type="text" id="nr" name="teks" maxlength="200" autocomplete="off" aria-label="Nama kegiatan" value="' + aman(r.teks) + '"><button class="tbl" type="submit">Simpan</button></form>') +
      bagian('tag', orang, nm, () => '<div class="cips" role="group" aria-label="' + orang + '">' + tag.map((x) => '<button' + aksi('tag', r.id, x[0]) + tekan(x[0] === r.tag) + '>' + aman(x[1]) + '</button>').join('') + '</div>' + (j === 'pribadi' ? '<button class="tautan"' + aksi('keJenis', r.id) + '>Tambah atau ubah jenis</button>' : '')) +
      bagian('waktu', 'Waktu', D.WAKTU[r.waktu], () => '<div class="tab" role="group" aria-label="Waktu">' + D.WAKTU.map((n, i) => '<button' + aksi('pindah', r.id, i) + tekan(i === r.waktu) + '>' + n + '</button>').join('') + '</div>') +
      bagian('hari', 'Hari', D.labelUlang(r).replace(/^[ts]/, (x) => x.toUpperCase()), () => (j === 'pribadi' ? '<div class="cips" role="group" aria-label="Pengulangan"><button' + aksi('ulang', r.id, 1) + tekan(!r.sekali) + '>Berulang</button><button' + aksi('ulang', r.id, 0) + tekan(!!r.sekali) + '>Sekali saja</button></div>' : '') + (r.sekali ? '<p class="redup kecil">Muncul sampai dicentang, lalu hilang besoknya.</p>' : '<p class="redup kecil">Biru berarti dikerjakan. Sentuh hari yang libur.</p><div class="minggu" role="group" aria-label="Hari">' + D.HARI.map((n, i) => '<button' + aksi('hariRutin', r.id, i) + tekan(r.hari[i]) + ' aria-label="' + NAMA_HARI[i] + '">' + n + '</button>').join('') + '</div>')) +
      '</div>' + tombolHapus('hapusRutin', r.id, 'Hapus kegiatan ini').replace('class="hapus"', 'class="hapus tipis"');
  }

  layar.atur = (jenis) => {
    if (jenis === 'usaha' || jenis === 'pribadi') ui.jenis = jenis;
    if (!s.usaha.length) ui.jenis = 'pribadi';
    const j = ui.jenis, w = ui.aturWaktu == null ? waktu() : ui.aturWaktu, d = s.rutin.filter((r) => r.jenis === j && r.waktu === w), wk = D.WAKTU[w].toLowerCase();
    const tag = j === 'usaha' ? s.usaha.map((u) => [u.id, u.nama]) : s.kategori.map((k) => [k.id, k.nama]);
    return '<div class="atas"><h1>Atur kegiatan</h1>' + kembali('hari') + '</div>' +
      (s.usaha.length ? '<div class="dobel"><button' + aksi('jenis', 'usaha') + tekan(j === 'usaha') + '>Rutin usaha</button><button' + aksi('jenis', 'pribadi') + tekan(j === 'pribadi') + '>Pribadi</button></div>' : '') +
      '<div class="tab">' + D.WAKTU.map((n, i) => '<button' + aksi('aturWaktu', i) + tekan(i === w) + '>' + n + ' <span class="jml">' + s.rutin.filter((r) => r.jenis === j && r.waktu === i).length + '</span></button>').join('') + '</div>' +
      '<div class="tumpuk">' + (d.length ? d.map((r) => {
        const b = ui.buka === r.id, nm = (tag.find((x) => x[0] === r.tag) || ['', ''])[1];
        return '<div class="kartu"><button class="baris"' + aksi('buka', r.id) + ' aria-expanded="' + b + '"><span class="dua"><span class="nama" style="font-weight:700">' + aman(r.teks) + '</span>' + (b ? '' : '<span class="redup kecil">' + aman(nm) + ', ' + D.labelUlang(r) + '</span>') + '</span><span class="tautan">' + (b ? 'Selesai' : 'Ubah') + '</span></button>' + (b ? rincian(r, j, tag) : '') + '</div>';
      }).join('') : '<div class="kosong">Belum ada kegiatan untuk ' + wk + '.</div>') + '</div>' +
      (ui.ubah === 'tambah' ? '<div class="kartu" style="padding:14px 16px">' + '<form data-f="rutin" class="tumpuk"><label for="f-rutin">Nama kegiatan ' + wk + '</label><input type="text" id="f-rutin" name="teks" maxlength="200" autocomplete="off" enterkeyhint="done">' +
        (j === 'pribadi' ? '<div class="ulang" role="radiogroup" aria-label="Pengulangan"><label><input type="radio" name="ulang" value="1" checked><span>Berulang</span></label><label><input type="radio" name="ulang" value="0"><span>Sekali saja</span></label></div>' : '') + '<button class="tbl" type="submit">Tambah</button></form>' + '<button class="hapus tipis batal"' + aksi('bagian', 'tambah') + '>Batal</button></div>'
        : '<button class="tbl"' + aksi('bagian', 'tambah') + '>+ Tambah kegiatan ' + wk + '</button>') +
      (d.length > 5 ? '<div class="catatan">Sudah ' + d.length + ' kegiatan. ' + (j === 'usaha' ? 'Ada yang bisa dipindah atau diserahkan ke karyawan?' : 'Ada yang bisa dipindah ke waktu lain?') + '</div>' : '');
  };

  layar.jenis = () => '<div class="atas"><h1>Jenis kegiatan</h1>' + kembali('atur/pribadi') + '</div><p class="redup">Untuk mengelompokkan kegiatan pribadi. Tambah atau ganti sesuai kebutuhan.</p>' + isian('jenis', 'Jenis baru', 'Tambah', 'Contoh: Olahraga') +
    '<div class="tumpuk">' + s.kategori.map((k) => {
      const b = ui.buka === k.id, n = s.rutin.filter((r) => r.jenis === 'pribadi' && r.tag === k.id).length, ganti = s.kategori.find((x) => x !== k);
      return '<div class="kartu"><button class="baris"' + aksi('buka', k.id) + ' aria-expanded="' + b + '"><span class="dua"><span class="nama" style="font-weight:700">' + aman(k.nama) + '</span><span class="redup kecil">' + (n ? n + ' kegiatan' : 'Belum dipakai') + '</span></span><span class="tautan">' + (b ? 'Tutup' : 'Ubah') + '</span></button>' + (b ?
        '<div class="tumpuk" style="padding:4px 0 10px"><form data-f="ubahJenis" data-x="' + k.id + '" class="isian"><input type="text" name="teks" maxlength="24" autocomplete="off" aria-label="Nama jenis" value="' + aman(k.nama) + '"><button class="tbl" type="submit">Simpan</button></form>' +
        (ganti ? (n ? '<p class="redup kecil">Kalau dihapus, ' + n + ' kegiatannya pindah ke ' + aman(ganti.nama) + '.</p>' : '') + tombolHapus('hapusJenis', k.id, 'Hapus jenis ini') : '<p class="redup kecil">Paling sedikit harus ada satu jenis, jadi yang ini tidak bisa dihapus.</p>') + '</div>' : '') + '</div>';
    }).join('') + '</div>';

  layar.malam = () => {
    if (!ui.malam) ui.malam = { antre: D.belumBeres(s).map((x) => x.a.id), i: 0, tahap: D.daftarAktif(s).length ? 'misi' : 'kosong' };
    const q = ui.malam, atas = '<div class="atas"><span>Tutup hari</span><button class="tautan"' + aksi('tutupMalam') + '>Kembali</button></div>';
    if (q.tahap === 'kosong') {
      const ada = s.misi.some((m) => D.status(m) !== 2);
      return atas + '<div class="tumpuk lega"><h1>Hari ini belum ada misi yang diambil</h1><p class="redup">' + (ada ? 'Tidak apa-apa. Pilih 1 sampai 3 misi sekarang, supaya besok pagi tinggal mulai.' : 'Tulis satu misi kecil dulu di Usaha, supaya besok pagi tinggal mulai.') + '</p></div><div class="bawah">' + (ada ? '<button class="tbl kuning"' + aksi('malamPilih') + '>Pilih misi besok</button>' : '<a class="tbl kuning" href="#usaha">Tulis misi</a>') + '<button class="tbl garis"' + aksi('tutupMalam') + '>Nanti saja</button></div>';
    }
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
      return atas + '<h1>Apa yang hari ini berhasil atau perlu diperbaiki?</h1><form data-f="pelajaran" class="tumpuk" style="flex:1"><label for="pj">Satu kalimat saja</label><textarea id="pj" name="teks" maxlength="500" placeholder="Contoh: Calon pembeli lebih cepat balas kalau dichat sore">' + aman(p ? p.teks : '') + '</textarea>' + (dulu ? '<p class="redup" style="margin-top:10px">Sebelumnya: ' + aman(dulu.teks) + '</p>' : '') + '<div class="bawah"><button class="tbl kuning" type="submit">Simpan</button><button class="tbl garis"' + aksi('tanpaPelajaran') + '>Lewati</button></div></form>';
    }
    const beres = D.daftarAktif(s).filter((x) => x.selesai).length;
    return '<div class="tumpuk lega" style="margin:auto 0"><h1 style="font-size:34px">Hari ini selesai. Selamat istirahat.</h1><p class="redup">' + (beres ? beres + ' misi beres hari ini.' : 'Besok pagi tinggal ambil misi berikutnya.') + '</p>' + D.agendaNanti(s).filter((g) => D.selisih(tgl, g.tgl) === 1).map((g) => '<p class="sorot">Besok: ' + aman(g.teks) + jamTeks(g) + '</p>').join('') + '</div><div class="bawah" style="margin:0"><button class="tbl kuning"' + aksi('malamPilih') + '>Pilih misi besok</button><button class="tbl garis"' + aksi('tutupMalam') + '>Selesai</button></div>';
  };

  layar.nanti = () => '<div class="tumpuk"><h1>Ide</h1><p class="redup">Kepikiran sesuatu saat sedang mengerjakan hal lain? Titip di sini. Kalau nanti masih terasa bagus, jadikan misi.</p></div>' + isian('ide', 'Ide baru', 'Simpan') + '<div class="tumpuk">' + (s.ide.length ? s.ide.slice().reverse().map((d) => {
    const b = ui.buka === d.id;
    return '<div class="kartu"><button class="baris"' + aksi('buka', d.id) + ' aria-expanded="' + b + '"><span class="nama" style="font-weight:700">' + aman(d.teks) + (d.langkah ? '<br><span class="redup kecil">' + d.langkah.length + ' langkah ikut tersimpan</span>' : '') + '</span><span class="tautan">' + (b ? 'Tutup' : 'Buka') + '</span></button>' + (b ? '<div class="tumpuk" style="padding:4px 0 10px"><form data-f="ubahIde" data-x="' + d.id + '" class="isian"><input type="text" name="teks" maxlength="200" autocomplete="off" aria-label="Ide" value="' + aman(d.teks) + '"><button class="tbl" type="submit">Simpan</button></form>' + (s.usaha.length ? '<p class="redup kecil">Jadikan misi untuk:</p><div class="cips">' + s.usaha.map((u) => '<button' + aksi('jadiMisi', d.id, u.id) + '>' + aman(u.nama) + '</button>').join('') + '</div>' : '') + tombolHapus('hapusIde', d.id, 'Hapus ide ini') + '</div>' : '') + '</div>';
  }).join('') : '<div class="kosong">Belum ada ide yang disimpan.</div>') + '</div>';

  // Lingkaran persen. p 0 sampai 100, null berarti belum ada yang bisa dihitung.
  const cincin = (p, isiTengah) => '<span class="cincin"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="rel" cx="50" cy="50" r="43"/>' + (p ? '<circle class="isi" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="' + p + ' 100"/>' : '') + '</svg><span>' + isiTengah + '</span></span>';
  const persen = (n, m) => (m ? (n >= m ? 100 : Math.min(99, Math.floor(n / m * 100))) : 0);

  layar.dashboard = () => {
    const d = D.daftarAktif(s).filter((x) => x.a.tgl <= tgl), r = [0, 1, 2, 3].flatMap((w) => D.rutinHari(s, 'usaha', w, tgl).concat(D.rutinHari(s, 'pribadi', w, tgl)));
    const mb = d.filter((x) => x.selesai).length, rb = r.filter((x) => D.rutinBeres(s, x.id, tgl)).length, semua = d.length + r.length, p = persen(mb + rb, semua), sisa = semua - mb - rb;
    const garis = (n, m, t) => '<span class="ukur"><span class="atas"><span>' + t + '</span><b>' + n + '/' + m + '</b></span><span class="jalur"><span style="width:' + persen(n, m) + '%"></span></span></span>';
    const hero = '<a class="hero" href="#hari"><span class="hero-atas">' + cincin(p, semua ? '<b>' + p + '%</b>beres' : '<b>-</b>') + '<span class="hero-isi"><b>' + (!semua ? 'Belum ada kegiatan hari ini' : !sisa ? 'Beres semua. Mantap!' : p >= 50 ? 'Tinggal ' + sisa + ' lagi' : mb + rb ? 'Sudah jalan, ayo lanjut' : 'Ayo mulai satu dulu') + '</b>' + garis(mb, d.length, 'Misi') + garis(rb, r.length, 'Rutin') + '</span></span></a>';

    const h = D.riwayat(s, tgl, 7), maks = Math.max(1, ...h.map((x) => x.rutin + x.misi)), pilih = ui.grafik == null ? 6 : ui.grafik, x = h[pilih], runtun = D.beruntun(s, tgl);
    const grafik = '<section class="tumpuk"><div class="atas"><h2>7 hari terakhir</h2>' + (runtun > 1 ? '<span class="tanda">' + runtun + ' hari beruntun</span>' : '') + '</div><div class="kartu blok"><div class="batang" role="group" aria-label="Jumlah yang beres tiap hari">' + h.map((y, i) => {
      const n = y.rutin + y.misi;
      return '<button' + aksi('grafik', i) + tekan(i === pilih) + ' aria-label="' + tglTeks(y.tgl) + ', ' + n + ' beres"><span class="angka">' + n + '</span><span class="kolom"><span style="height:' + (n / maks * 100) + '%"></span></span><span class="hr">' + D.HARI[D.hariKe(y.tgl)] + '</span></button>';
    }).join('') + '</div><p class="ket"><b>' + (x.tgl === tgl ? 'Hari ini' : tglTeks(x.tgl)) + '</b><br>' + (x.rutin + x.misi ? x.misi + ' misi atau langkah, ' + x.rutin + ' rutin beres' : 'Belum ada yang beres') + '</p></div></section>';

    const gr = s.usaha.map((u) => ({ u, g: D.gerak(s, u.id, tgl), ada: s.misi.some((m) => m.usaha === u.id && D.status(m) !== 2) })), mg = Math.max(1, ...gr.map((y) => y.g.minggu));
    const gerak = gr.length ? '<section class="tumpuk"><h2>Usaha mana yang bergerak?</h2><div class="kartu blok tumpuk lega"><p class="redup kecil">Misi atau langkah beres dalam 7 hari</p>' + gr.map((y) => '<a class="ukur" href="#usaha/' + y.u.id + '"><span class="atas"><span class="nama">' + aman(y.u.nama) + '</span><b>' + y.g.minggu + '</b></span><span class="jalur"><span style="width:' + y.g.minggu / mg * 100 + '%"></span></span>' + (y.ada && y.g.diam >= 3 ? '<span class="tanda">Belum bergerak ' + y.g.diam + ' hari</span>' : '') + '</a>').join('') + '</div></section>' : '';

    const kartu = (u) => {
      const t = u.target;
      if (!t) return '<a class="kartu target" href="#target/' + u.id + '">' + cincin(0, '<b>?</b>') + '<span class="dua"><span class="nama">' + aman(u.nama) + '</span><span class="redup kecil">Belum ada target</span></span><span class="tautan">Buat</span></a>';
      const h = t.angka ? { beres: t.kini, semua: t.angka } : D.misiTarget(s, u), q = persen(h.beres, h.semua), batas = D.tercapai(u) ? 'Tercapai!' : batasTeks(t);
      return '<a class="kartu target" href="#usaha/' + u.id + '">' + cincin(q, '<b>' + (t.angka ? q + '%' : h.semua ? h.beres + '/' + h.semua : '0') + '</b>') + '<span class="dua"><span class="redup kecil">' + aman(u.nama) + '</span><span class="nama">' + aman(t.teks) + '</span><span class="redup kecil">' + (h.semua ? nol(h.beres) + ' dari ' + nol(h.semua) + ' ' + (t.angka ? aman(t.satuan) : 'misi beres') : 'Belum ada misi') + (batas ? '<br>' + batas : '') + '</span></span></a>';
    };
    return '<div class="atas kepala">' + MEREK + '<h1 class="sembunyi">Dashboard</h1><div class="redup kecil">' + tglTeks(tgl) + '</div></div>' + hero + grafik + gerak +
      '<section class="tumpuk"><h2>Target usaha</h2>' + (s.usaha.length ? s.usaha.map(kartu).join('') : '<div class="kosong"><span>Belum ada usaha.</span><a class="tbl" href="#ubah/baru">Tambah usaha</a></div>') + '</section>' +
      (s.usaha.some((u) => u.capai.length) ? '<section class="tumpuk"><h2>Target tercapai</h2><div class="kartu">' + s.usaha.map((u) => u.capai.slice().reverse().map((c) => '<div class="baris"><span class="dua"><span class="nama">' + aman(c.teks) + '</span><span class="redup kecil">' + aman(u.nama) + (c.angka ? ', ' + nol(c.angka) + ' ' + aman(c.satuan) : '') + ', ' + tglPendek(c.tgl) + '</span></span><button class="tautan"' + (ui.yakin === 'hapusCapaian' + c.id ? ' style="color:var(--merah)"' : '') + aksi('yakin', 'hapusCapaian', c.id) + '>' + (ui.yakin === 'hapusCapaian' + c.id ? 'Yakin?' : 'Hapus') + '</button></div>').join('')).join('') + '</div></section>' : '') +
      '<section class="tumpuk"><h2>Pelajaran</h2>' + (s.pelajaran.length ? '<div class="kartu">' + s.pelajaran.slice().reverse().slice(0, ui.semua.pj ? 999 : 5).map((p) => '<div class="baris"><span class="dua"><span class="nama">' + aman(p.teks) + '</span><span class="redup kecil">' + tglTeks(p.tgl) + '</span></span><button class="tautan" ' + (ui.yakin === 'hapusPelajaran' + p.id ? 'style="color:var(--merah)"' : '') + aksi('yakin', 'hapusPelajaran', p.id) + '>' + (ui.yakin === 'hapusPelajaran' + p.id ? 'Yakin?' : 'Hapus') + '</button></div>').join('') + '</div>' + (s.pelajaran.length > 5 ? '<button class="tautan"' + aksi('semua', 'pj') + '>' + (ui.semua.pj ? 'Ringkas' : 'Lihat semua') + '</button>' : '') : '<div class="kosong">Pelajaran dari Tutup hari akan terkumpul di sini.</div>') + '</section>' +
      '<section class="tumpuk"><h2>Salinan data</h2><p class="redup">Data hanya ada di HP ini. Simpan salinannya seminggu sekali supaya tidak hilang kalau HP rusak atau data browser dihapus.</p><button class="tbl"' + aksi('salin') + '>Simpan salinan</button><label class="tbl garis" style="cursor:pointer">Pulihkan dari salinan<input type="file" accept=".json,application/json" data-c="pulih" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0"></label></section>' +
      (pasang ? '<button class="tbl gelap"' + aksi('pasang') + '>Pasang di layar utama</button>' : '') + '<p class="redup kecil">Satsetku versi ' + VERSI + '</p>';
  };

  /* ---------- Gambar layar ---------- */
  const MENU = [['dashboard', 'Dashboard'], ['hari', 'Hari Ini'], ['usaha', 'Usaha'], ['nanti', 'Ide']];
  let terakhir = '', digambar = null;
  // Logo dan nama aplikasi, tampil di atas keempat menu utama. Di Dashboard sebaris dengan tanggal.
  const MEREK = '<div class="merek"><img src="ikon/ikon-192.png" alt="" width="34" height="34"><span>Satsetku</span></div>';
  const rute = () => location.hash.slice(1).split('/');
  function gambar() {
    let [n, x] = rute();
    if (!s.mulai) n = 'awal'; else if (!layar[n] || n === 'awal') n = 'hari';
    if (n !== 'malam' && n !== 'misi') ui.malam = null;
    if ((n === 'misi' && !D.cari(s.misi, x)) || (n === 'ubah' && x !== 'baru' && !usaha(x)) || (n === 'target' && !usaha(x)) || (n === 'agenda' && x && x !== 'baru' && !D.cari(s.agenda, x))) n = 'hari';
    const halaman = n + '/' + (n === 'usaha' ? '' : x || '') + (n === 'awal' ? ui.awal : '');
    const pindah = halaman !== terakhir;
    if (pindah) { ui.yakin = ''; ui.ubah = ''; ui.kaki = ''; ui.grafik = null; ui.buka = n === 'atur' ? ui.balik : ''; if (ui.buka) ui.ubah = 'tag'; if (n !== 'jenis') ui.balik = ''; if (!pesan.querySelector('button')) pesan.innerHTML = ''; }
    const h = layar[n](x), f = document.activeElement;
    const ingat = !pindah && f && f.dataset && f.dataset.a ? [f.dataset.a, f.dataset.x, f.dataset.y] : null;
    const geser = isi.querySelector('.geser'), kiri = geser ? geser.scrollLeft : 0;
    isi.innerHTML = (n !== 'dashboard' && MENU.some((m) => m[0] === n) ? MEREK : '') + h; isi.className = pindah ? 'masuk' : '';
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
    awal: (n) => { ui.awal = +n; },
    hapusUsahaAwal: (i) => D.hapusUsaha(s, i),
    awalBeres: () => {
      s.mulai = true; ui.usaha = '';
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      history.replaceState(null, '', s.usaha.length ? '#usaha' : '#hari');
    },
    waktu: (i) => { ui.waktu = +i === D.waktuKini(new Date()) ? null : +i; },
    semua: (k) => { ui.semua[k] = !ui.semua[k]; },
    centang: (i) => D.centangAktif(s, i, tgl),
    // Tombol tambahan di kartu misi tersembunyi sampai titik tiga disentuh.
    kaki: (i) => { ui.kaki = ui.kaki === i ? '' : i; },
    sebagian: (i) => { ui.kaki = ''; const m = D.cari(s.misi, i); m.sebagian = !m.sebagian; },
    ambil: (i) => { if (D.ambil(s, i, tgl) === 'penuh' && rute()[0] !== 'pilih') kabar('Sudah 3 misi. Selesaikan satu dulu.'); },
    kembalikan: (i) => {
      ui.kaki = '';
      const dulu = JSON.stringify(s); D.kembalikan(s, i);
      kabar('Dikembalikan ke daftar misi.', 'Batal', () => { s = JSON.parse(dulu); simpan(); gambar(); });
    },
    pilih: (i) => { if (D.diHariIni(s, i)) D.kembalikan(s, i); else A.ambil(i); },
    rutin: (i) => D.centangRutin(s, i, tgl),
    bukaUsaha: (i) => { ui.usaha = i; ui.selesai = false; },
    usahaBaru: () => { ke('ubah/baru'); },
    tambahSatu: (i) => {
      const t = usaha(i).target; t.kini += 1;
      kabar('Jadi ' + nol(t.kini) + ' dari ' + nol(t.angka) + ' ' + t.satuan + '.', 'Batal', () => { const x = usaha(i); if (x && x.target && x.target.kini) x.target.kini -= 1; simpan(); gambar(); });
    },
    capai: (i) => { pesan.innerHTML = ''; D.simpanCapaian(usaha(i), tgl); ke('target/' + i); },
    tuntas: (i) => {
      const dulu = JSON.stringify(s); D.simpanCapaian(usaha(i), tgl, true);
      kabar('Selamat, target tercapai! Tersimpan di Dashboard.', 'Batal', () => { s = JSON.parse(dulu); simpan(); gambar(); });
    },
    lihatSelesai: () => { ui.selesai = !ui.selesai; },
    setStatus: (i, n) => { const m = D.cari(s.misi, i); m.selesai = +n === 2 ? (m.selesai || tgl) : ''; m.sebagian = +n === 1; },
    langkah: (l, m) => D.centangLangkah(D.cari(s.misi, m), l, tgl),
    ubahTeks: (i) => { ui.ubah = i; setTimeout(() => { const f = isi.querySelector('#um,#ul'); if (f) f.focus(); }); },
    agendaCek: (i) => { const g = D.cari(s.agenda, i); g.selesai = g.selesai ? '' : tgl; },
    agendaUbah: (i) => { ke('agenda/' + i); },
    agendaBuang: (i) => H.hapusAgenda(i, true),
    keJenis: (r) => { ui.balik = r; ke('jenis'); },
    bagian: (k) => {
      ui.ubah = ui.ubah === k ? '' : k; if (k === 'tambah') ui.buka = '';
      if (ui.ubah === 'tambah') setTimeout(() => { const f = el('f-rutin'); if (f) f.focus(); });
      if (ui.ubah === 'nama') setTimeout(() => { const f = el('nr'); if (f) f.focus(); });
    },
    grafik: (i) => { ui.grafik = +i; },
    jenis: (j) => { ui.buka = ''; ui.ubah = ''; ke('atur/' + j); },
    aturWaktu: (i) => { ui.aturWaktu = +i; ui.buka = ''; ui.ubah = ''; },
    buka: (i) => { ui.buka = ui.buka === i ? '' : i; ui.ubah = ''; },
    tag: (r, t) => { D.cari(s.rutin, r).tag = t; ui.ubah = ''; },
    pindah: (r, w) => { D.cari(s.rutin, r).waktu = +w; ui.aturWaktu = +w; ui.ubah = ''; kabar('Dipindah ke ' + D.WAKTU[w].toLowerCase() + '.'); },
    ulang: (r, y) => { const x = D.cari(s.rutin, r); if (+y) delete x.sekali; else if (!x.sekali) x.sekali = tgl; },
    hariRutin: (r, h) => { const x = D.cari(s.rutin, r), b = x.hari.slice(); b[h] = b[h] ? 0 : 1; if (b.some(Boolean)) x.hari = b; else kabar('Pilih paling sedikit satu hari.'); },
    pecah: (m) => { malamMaju(); ke('misi/' + m); },
    malamLanjut: () => malamMaju(),
    malamKembali: (m) => { D.kembalikan(s, m); malamMaju(); },
    tanpaPelajaran: () => tutupHari(),
    malamPilih: () => { s.tutup = tgl; ke('pilih'); },
    tutupMalam: () => { ke('hari'); },
    keIde: (i) => { const malam = ui.malam; hapusDenganBatal('Misi dikembalikan ke Ide.', () => D.kembaliKeIde(s, i)); ke(malam ? 'malam' : 'nanti'); },
    jadiMisi: (i, u) => { D.ideJadiMisi(s, i, u, tgl); ui.usaha = u; kabar('Masuk ke misi ' + usaha(u).nama + '.'); },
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
    hapusAgenda: (i, tetap) => { hapusDenganBatal('Agenda dihapus.', () => { s.agenda = s.agenda.filter((g) => g.id !== i); }); if (!tetap) ke('agenda'); },
    hapusTarget: (i) => { hapusDenganBatal('Target dihapus.', () => { usaha(i).target = null; }); ke('usaha'); },
    hapusCapaian: (i) => hapusDenganBatal('Capaian dihapus.', () => s.usaha.forEach((u) => { u.capai = u.capai.filter((c) => c.id !== i); })),
    hapusUsaha: (i) => { hapusDenganBatal('Usaha dihapus.', () => D.hapusUsaha(s, i)); ke('usaha'); },
    hapusMisi: (i) => { hapusDenganBatal('Misi dihapus.', () => D.hapusMisi(s, i)); ke(ui.malam ? 'malam' : 'usaha'); },
    hapusLangkah: (l) => { const m = s.misi.find((x) => D.cari(x.langkah, l)); hapusDenganBatal('Langkah dihapus.', () => D.hapusLangkah(s, m, l)); },
    hapusJenis: (i) => { hapusDenganBatal('Jenis dihapus.', () => D.hapusJenis(s, i)); ui.buka = ''; },
    hapusRutin: (i) => hapusDenganBatal('Kegiatan dihapus.', () => D.hapusRutin(s, i)),
    hapusIde: (i) => hapusDenganBatal('Ide dihapus.', () => { s.ide = s.ide.filter((x) => x.id !== i); }),
    hapusPelajaran: (i) => hapusDenganBatal('Pelajaran dihapus.', () => { s.pelajaran = s.pelajaran.filter((x) => x.id !== i); })
  };
  function tandaiJangka() { const v = isi.querySelector('#ts').value; isi.querySelectorAll('[data-a=jangka]').forEach((c) => c.setAttribute('aria-pressed', String((+c.dataset.x ? D.tambahBulan(tgl, +c.dataset.x) : '') === v))); isi.querySelectorAll('[data-a=isiTgl]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.x === v))); }
  isi.addEventListener('input', (e) => { if (e.target.id === 'ts') tandaiJangka(); });
  isi.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    // Pilihan jangka waktu hanya mengisi tanggal, supaya ketikan di formulir tidak hilang.
    if (b.dataset.a === 'isiTgl') { isi.querySelector('#ts').value = b.dataset.x; tandaiJangka(); return; }
    if (b.dataset.a === 'jangka') { isi.querySelector('#ts').value = +b.dataset.x ? D.tambahBulan(tgl, +b.dataset.x) : ''; tandaiJangka(); return; }
    segarkan();
    if (b.dataset.a !== 'yakin') ui.yakin = '';
    A[b.dataset.a](b.dataset.x, b.dataset.y);
    simpan(); gambar();
  });

  /* ---------- Isian ---------- */
  const F = {
    usaha: (t) => { ui.usaha = D.tambahUsaha(s, t.slice(0, 60), tgl).id; },
    misi: (t, u) => { D.tambahMisi(s, u, t, tgl); },
    langkah: (t, m) => { D.tambahLangkah(s, D.cari(s.misi, m), t); },
    rutin: (t, x, y, f) => {
      const w = ui.aturWaktu == null ? waktu() : ui.aturWaktu, j = ui.jenis;
      ui.buka = D.tambahRutin(s, j, j === 'usaha' ? (usaha(ui.usaha) || s.usaha[0]).id : s.kategori[0].id, t, w).id; ui.ubah = '';
      if (f.ulang && f.ulang.value === '0') D.cari(s.rutin, ui.buka).sekali = tgl;
      kabar('Sudah ditambahkan. Sentuh Ganti kalau ada yang perlu diubah.');
    },
    agenda: (t, i, y, f, tombol) => {
      const [jenis, tag] = f.untuk.value.split(':'), isiBaru = { teks: t, tgl: f.sampai.value, jam: f.jam.value.slice(0, 5), jenis, tag };
      let g = D.cari(s.agenda, i);
      const kalender = tombol === 'kalender', perluUbah = g && g.kalender && !kalender && ['teks', 'tgl', 'jam'].some((k) => g[k] !== isiBaru[k]);
      if (g) Object.assign(g, isiBaru); else s.agenda.push(g = Object.assign({ id: D.id(), selesai: '' }, isiBaru));
      if (kalender) {
        g.kalender = 1;
        window.open(D.tautanKalender(g, namaTag(g), Intl.DateTimeFormat().resolvedOptions().timeZone), '_blank', 'noopener');
      }
      ke('hari'); setTimeout(() => kabar(perluUbah ? 'Agenda diubah. Ubah juga di Google Calendar ya.' : 'Agenda disimpan untuk ' + tglTeks(isiBaru.tgl) + '.'));
    },
    jenis: (t) => { t = t.slice(0, 24); if (D.samaNama(s, t)) kabar('Jenis ' + t + ' sudah ada.'); else { D.tambahJenis(s, t); kabar('Jenis ' + t + ' ditambahkan.'); } },
    ubahJenis: (t, i) => { if (D.samaNama(s, t, i)) { kabar('Jenis ' + t + ' sudah ada.'); return; } D.cari(s.kategori, i).nama = t; ui.buka = ''; },
    ide: (t) => { s.ide.push({ id: D.id(), teks: t }); },
    ubahUsaha: (t, i, y, f) => { const n = f.nama.value.trim(); if (!n) { kabar('Nama usaha masih kosong.'); return; } if (i === 'baru') { F.usaha(n); i = ui.usaha; } const u = usaha(i); u.nama = n; u.visi = t; ke('usaha/' + i); },
    target: (t, i, y, f) => {
      const u = usaha(i), angka = +f.angka.value.replace(/\D/g, ''), kiniBaru = f.kini ? +f.kini.value.replace(/\D/g, '') : 0;
      u.target = { teks: t, angka, satuan: angka ? f.satuan.value.trim() : '', kini: angka ? kiniBaru : 0, sampai: f.sampai.value, mulai: u.target ? u.target.mulai : tgl };
      ui.usaha = i; ke('usaha');
    },
    ubahMisi: (t, i) => { D.cari(s.misi, i).teks = t; ui.ubah = ''; },
    ubahLangkah: (t, l, m) => { D.cari(D.cari(s.misi, m).langkah, l).teks = t; ui.ubah = ''; },
    ubahRutin: (t, i) => { D.cari(s.rutin, i).teks = t; ui.ubah = ''; },
    ubahIde: (t, i) => { D.cari(s.ide, i).teks = t; ui.buka = ''; },
    pelajaran: (t) => { const p = s.pelajaran.find((x) => x.tgl === tgl); if (p) p.teks = t; else s.pelajaran.push({ id: D.id(), tgl, teks: t }); tutupHari(); }
  };
  const BOLEH_KOSONG = { ubahUsaha: 1 }, TETAP = { usaha: 1, misi: 1, langkah: 1, ide: 1, jenis: 1 };
  isi.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target, n = f.dataset.f, t = f.teks.value.trim();
    if (!t && !BOLEH_KOSONG[n]) { kabar('Isiannya masih kosong.'); f.teks.focus(); return; }
    if (n === 'target' && f.satuan.value.trim() && !+f.angka.value.replace(/\D/g, '')) { kabar('Isi jumlahnya juga, atau kosongkan kolom Apanya.'); f.querySelectorAll('details')[1].open = true; f.angka.focus(); return; }
    if (n === 'agenda' && !f.sampai.value) { kabar('Pilih tanggalnya dulu.'); f.sampai.focus(); return; }
    segarkan(); ui.yakin = '';
    F[n](t, f.dataset.x, f.dataset.y, f, e.submitter && e.submitter.value);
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
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pasang = e; if (rute()[0] === 'dashboard') gambar(); });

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
