/* Satsetku: semua aturan data. Tidak menyentuh layar, jadi bisa diuji dengan node. */
(function (root) {
  'use strict';
  const MAKS_MISI = 3;
  const WAKTU = ['Pagi', 'Siang', 'Sore', 'Malam'];
  const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  // Jenis kegiatan pribadi di awal. Pemakai bebas menambah, mengganti nama, dan menghapus.
  const KATEGORI = () => [{ id: 'ibadah', nama: 'Ibadah' }, { id: 'sosial', nama: 'Sosial' }, { id: 'belajar', nama: 'Belajar' }];
  let urut = 0;
  const id = () => Date.now().toString(36) + (urut++).toString(36) + Math.random().toString(36).slice(2, 6);

  // Hari berganti jam 3 pagi, supaya kerja lewat tengah malam masih dihitung hari yang sama.
  const tulis = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  function tanggal(now) { const d = new Date(now.getTime()); d.setHours(d.getHours() - 3); return tulis(d); }
  const keDate = (t) => { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  function geser(t, n) { const d = keDate(t); d.setDate(d.getDate() + n); return tulis(d); }
  const selisih = (a, b) => Math.round((keDate(b) - keDate(a)) / 864e5);
  const hariKe = (t) => (keDate(t).getDay() + 6) % 7;
  function waktuKini(now) { const h = now.getHours(); return h >= 3 && h < 11 ? 0 : h >= 11 && h < 15 ? 1 : h >= 15 && h < 18 ? 2 : 3; }

  const kosong = () => ({ v: 4, mulai: false, kategori: KATEGORI(), usaha: [], misi: [], aktif: [], rutin: [], centang: {}, agenda: [], ide: [], pelajaran: [], tutup: '' });
  const cari = (arr, i) => arr.find((x) => x.id === i);

  /* Usaha dan targetnya: satu target aktif, yang tercapai dicatat di daftar capai. */
  function tambahUsaha(s, nama, tgl) { const u = { id: id(), nama, visi: '', dibuat: tgl, target: null, capai: [] }; s.usaha.push(u); return u; }
  function tambahBulan(t, n) {
    const d = keDate(t), h = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + n);
    d.setDate(Math.min(h, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    return tulis(d);
  }
  // angka 0 berarti target tanpa hitungan. Pemakai sendiri yang menandai tercapai (paksa).
  const tercapai = (u) => !!u.target && u.target.angka > 0 && u.target.kini >= u.target.angka;
  function simpanCapaian(u, tgl, paksa) {
    if (!u.target || !(paksa || tercapai(u))) return;
    u.capai.push({ id: id(), teks: u.target.teks, angka: u.target.angka, satuan: u.target.satuan, tgl });
    u.target = null;
  }

  /* Misi: status 0 belum, 1 sebagian, 2 selesai */
  const hitung = (m) => ({ beres: m.langkah.filter((l) => l.selesai).length, semua: m.langkah.length });
  function status(m) {
    if (m.langkah.length) { const h = hitung(m); return h.beres === h.semua ? 2 : h.beres ? 1 : 0; }
    return m.selesai ? 2 : m.sebagian ? 1 : 0;
  }
  function tambahMisi(s, usaha, teks, tgl) {
    const m = { id: id(), usaha, teks, sebagian: false, selesai: '', dibuat: tgl, langkah: [] };
    s.misi.push(m); return m;
  }
  function tambahLangkah(s, m, teks) {
    const l = { id: id(), teks, selesai: '' };
    const awal = !m.langkah.length;
    m.langkah.push(l);
    if (awal) {
      // Misi yang tadinya utuh sekarang punya langkah: yang di Hari Ini ikut menunjuk ke langkah pertamanya.
      m.sebagian = false; m.selesai = '';
      s.aktif.forEach((a) => { if (a.misi === m.id) { a.langkah = l.id; a.tunda = 0; } });
    }
    return l;
  }
  function hapusLangkah(s, m, lid) {
    m.langkah = m.langkah.filter((l) => l.id !== lid);
    s.aktif = s.aktif.filter((a) => a.langkah !== lid);
  }
  function hapusMisi(s, mid) {
    s.misi = s.misi.filter((m) => m.id !== mid);
    s.aktif = s.aktif.filter((a) => a.misi !== mid);
  }
  // Langkahnya ikut dititipkan di ide, supaya kembali utuh kalau nanti dijadikan misi lagi.
  function kembaliKeIde(s, mid) {
    const m = cari(s.misi, mid);
    if (!m || status(m) === 2) return null;
    const d = { id: id(), teks: m.teks, ...(m.langkah.length ? { langkah: m.langkah } : {}) };
    s.ide.push(d); hapusMisi(s, mid); return d;
  }
  function ideJadiMisi(s, iid, uid, tgl) {
    const d = cari(s.ide, iid), m = tambahMisi(s, uid, d.teks, tgl);
    if (d.langkah) m.langkah = d.langkah;
    s.ide = s.ide.filter((x) => x !== d); return m;
  }
  function hapusUsaha(s, uid) {
    s.misi.filter((m) => m.usaha === uid).forEach((m) => hapusMisi(s, m.id));
    s.rutin.filter((r) => r.jenis === 'usaha' && r.tag === uid).forEach((r) => hapusRutin(s, r.id));
    s.agenda = s.agenda.filter((g) => !(g.jenis === 'usaha' && g.tag === uid));
    s.usaha = s.usaha.filter((u) => u.id !== uid);
  }

  /* Hari Ini */
  function lihatAktif(s, a) {
    const misi = a && cari(s.misi, a.misi);
    if (!misi) return null;
    const langkah = a.langkah ? cari(misi.langkah, a.langkah) : null;
    if (a.langkah && !langkah) return null;
    const selesai = langkah ? langkah.selesai : misi.selesai;
    return { a, misi, langkah, selesai, sebagian: !langkah && !selesai && misi.sebagian, teks: langkah ? langkah.teks : misi.teks };
  }
  const daftarAktif = (s) => s.aktif.map((a) => lihatAktif(s, a)).filter(Boolean);
  const belumBeres = (s) => daftarAktif(s).filter((x) => !x.selesai);
  const langkahBerikut = (m) => m.langkah.find((l) => !l.selesai) || null;
  const diHariIni = (s, mid) => belumBeres(s).find((x) => x.misi.id === mid) || null;

  function ambil(s, mid, tgl) {
    const m = cari(s.misi, mid);
    if (!m || status(m) === 2) return 'tidak ada';
    if (diHariIni(s, mid)) return 'sudah';
    if (belumBeres(s).length >= MAKS_MISI) return 'penuh';
    const l = langkahBerikut(m);
    const lid = l ? l.id : '';
    s.aktif = s.aktif.filter((a) => !(a.misi === mid && a.langkah === lid));
    s.aktif.push({ id: id(), misi: mid, langkah: lid, tgl: s.tutup === tgl ? geser(tgl, 1) : tgl, tunda: 0 });
    return 'ok';
  }
  function kembalikan(s, mid) { const x = diHariIni(s, mid); if (x) s.aktif = s.aktif.filter((a) => a !== x.a); }
  function centangAktif(s, aid, tgl) {
    const x = lihatAktif(s, cari(s.aktif, aid));
    if (!x) return;
    const t = x.langkah || x.misi;
    t.selesai = t.selesai ? '' : tgl;
    if (!x.langkah) x.misi.sebagian = false;
  }
  function centangLangkah(m, lid, tgl) { const l = cari(m.langkah, lid); if (l) l.selesai = l.selesai ? '' : tgl; }

  // Dipanggil tiap aplikasi dibuka: yang selesai kemarin hilang dari Hari Ini, yang belum terbawa dan dihitung tertunda.
  function gantiHari(s, tgl) {
    let berubah = false;
    s.aktif = s.aktif.filter((a) => {
      const x = lihatAktif(s, a);
      const tetap = !!x && (!x.selesai || x.selesai >= tgl);
      if (!tetap) berubah = true;
      return tetap;
    });
    s.aktif.forEach((a) => { if (a.tgl < tgl) { a.tgl = tgl; a.tunda += 1; berubah = true; } });
    // Kegiatan sekali saja yang sudah beres sebelum hari ini hilang. Centangnya tetap ada supaya grafik tidak berkurang.
    const sisa = s.rutin.filter((r) => !r.sekali || !Object.keys(s.centang).some((k) => k >= r.sekali && k < tgl && s.centang[k][r.id]));
    if (sisa.length !== s.rutin.length) { s.rutin = sisa; berubah = true; }
    const batas = geser(tgl, -60);
    Object.keys(s.centang).forEach((k) => { if (k < batas) { delete s.centang[k]; berubah = true; } });
    const n = s.agenda.length;
    s.agenda = s.agenda.filter((g) => !g.selesai || g.selesai >= batas);
    return berubah || n !== s.agenda.length;
  }

  /* Rutin */
  function tambahRutin(s, jenis, tag, teks, waktu, hari) {
    const r = { id: id(), jenis, tag, teks, waktu, hari: hari || [1, 1, 1, 1, 1, 1, 1] };
    s.rutin.push(r); return r;
  }
  function hapusRutin(s, rid) {
    s.rutin = s.rutin.filter((r) => r.id !== rid);
    Object.values(s.centang).forEach((c) => { delete c[rid]; });
  }
  /* Jenis kegiatan pribadi */
  const samaNama = (s, nama, kecuali) => s.kategori.some((k) => k.id !== kecuali && k.nama.toLowerCase() === nama.toLowerCase());
  function tambahJenis(s, nama) { const k = { id: id(), nama }; s.kategori.push(k); return k; }
  // Kegiatan dari jenis yang dihapus pindah ke jenis pertama yang tersisa. Paling sedikit satu jenis tetap ada.
  function hapusJenis(s, kid) {
    if (s.kategori.length < 2) return false;
    s.kategori = s.kategori.filter((k) => k.id !== kid);
    s.rutin.concat(s.agenda).forEach((r) => { if (r.jenis === 'pribadi' && r.tag === kid) r.tag = s.kategori[0].id; });
    return true;
  }
  const rutinBeres = (s, rid, tgl) => !!(s.centang[tgl] && s.centang[tgl][rid]);
  function centangRutin(s, rid, tgl) {
    const c = s.centang[tgl] || (s.centang[tgl] = {});
    if (c[rid]) delete c[rid]; else c[rid] = 1;
  }
  const rutinHari = (s, jenis, waktu, tgl) => s.rutin.filter((r) => r.jenis === jenis && r.waktu === waktu && (r.sekali ? r.sekali <= tgl : r.hari[hariKe(tgl)]));
  /* Agenda: kegiatan di tanggal tertentu. Tampil mulai sehari sebelumnya, dan terus ditanyakan sesudahnya sampai dijawab. */
  const urutAgenda = (d) => d.slice().sort((a, b) => (a.tgl + (a.jam || '99')).localeCompare(b.tgl + (b.jam || '99')));
  const agendaDekat = (s, tgl) => urutAgenda(s.agenda.filter((g) => (g.selesai ? g.selesai === tgl : selisih(tgl, g.tgl) <= 1)));
  const agendaNanti = (s) => urutAgenda(s.agenda.filter((g) => !g.selesai));
  // Tautan yang membuka Google Calendar dengan isian sudah terisi. Tanpa jam berarti acara sehari penuh, dengan jam berarti satu jam.
  function tautanKalender(g, untuk, zona) {
    const rapat = (t) => t.replace(/-/g, '');
    let waktu = rapat(g.tgl) + '/' + rapat(geser(g.tgl, 1));
    if (g.jam) {
      const [j, m] = g.jam.split(':').map(Number), dua = (n) => String(n).padStart(2, '0');
      waktu = rapat(g.tgl) + 'T' + dua(j) + dua(m) + '00/' + rapat(j === 23 ? geser(g.tgl, 1) : g.tgl) + 'T' + dua((j + 1) % 24) + dua(m) + '00';
    }
    const p = [['action', 'TEMPLATE'], ['text', g.teks], ['dates', waktu], ['details', 'Untuk: ' + untuk + '. Dicatat dari Satsetku.']];
    if (zona) p.push(['ctz', zona]);
    return 'https://calendar.google.com/calendar/render?' + p.map((x) => x[0] + '=' + encodeURIComponent(x[1])).join('&');
  }
  const labelHari = (h) => (h.every(Boolean) ? 'tiap hari' : HARI.filter((n, i) => h[i]).join(', '));

  // Tanggal beres dari satu misi: tiap langkahnya, atau misinya sendiri kalau tidak punya langkah.
  const tglBeres = (m) => (m.langkah.length ? m.langkah.map((l) => l.selesai) : [m.selesai]).filter(Boolean);
  // Misi yang dihitung untuk target tanpa angka: yang belum selesai, dan yang selesai sejak target dibuat.
  function misiTarget(s, u) {
    const m = s.misi.filter((x) => x.usaha === u.id && (status(x) !== 2 || tglBeres(x).sort().pop() >= u.target.mulai));
    return { beres: m.filter((x) => status(x) === 2).length, semua: m.length };
  }
  const beresPada = (s, t) => ({ tgl: t, rutin: Object.keys(s.centang[t] || {}).length, misi: s.misi.reduce((n, m) => n + tglBeres(m).filter((x) => x === t).length, 0) });
  // n hari terakhir, dari yang paling lama sampai hari ini.
  const riwayat = (s, tgl, n) => Array.from({ length: n }, (_, i) => beresPada(s, geser(tgl, i - n + 1)));
  // Berapa hari berturut-turut ada yang beres. Hari ini yang masih kosong belum memutus hitungan.
  function beruntun(s, tgl) {
    const ada = (t) => { const b = beresPada(s, t); return b.rutin + b.misi > 0; };
    let n = 0, t = ada(tgl) ? tgl : geser(tgl, -1);
    while (n < 60 && ada(t)) { n++; t = geser(t, -1); }
    return n;
  }

  const labelUlang = (r) => (r.sekali ? 'sekali saja' : labelHari(r.hari));

  /* Perkembangan tiap usaha */
  function gerak(s, uid, tgl) {
    const tg = s.misi.filter((m) => m.usaha === uid).flatMap(tglBeres).sort();
    const u = cari(s.usaha, uid);
    const akhir = tg.length ? tg[tg.length - 1] : (u && u.dibuat) || tgl;
    const batas = geser(tgl, -6);
    return { minggu: tg.filter((t) => t >= batas).length, diam: Math.max(0, selisih(akhir, tgl)) };
  }

  /* Salinan data: hanya menerima bentuk yang dikenal, supaya file yang salah tidak merusak isi aplikasi. */
  function periksa(d) {
    if (!d || typeof d !== 'object' || ![1, 2, 3, 4].includes(d.v) || !Array.isArray(d.usaha) || !Array.isArray(d.misi)) return null;
    const teks = (x, n) => (typeof x === 'string' ? x.slice(0, n || 300) : '');
    const kode = (x) => (typeof x === 'string' && /^[a-z0-9]{1,40}$/i.test(x) ? x : '');
    const tg = (x) => (typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) ? x : '');
    const arr = (x) => (Array.isArray(x) ? x.filter((y) => y && typeof y === 'object') : []);
    const bulat = (x) => (Number.isFinite(x) && x >= 0 ? Math.min(Math.floor(x), 1e12) : 0);
    // Versi 1 hanya punya Pagi, Sore, Malam. Kegiatan sore tetap di sore.
    const jam = (w) => { const x = d.v === 1 ? [0, 2, 3][w] : w; return [0, 1, 2, 3].includes(x) ? x : 0; };
    const sasaran = (x) => (x && typeof x === 'object' && teks(x.teks) ? { teks: teks(x.teks), angka: bulat(x.angka), satuan: teks(x.satuan, 30), kini: bulat(x.kini), sampai: tg(x.sampai), mulai: tg(x.mulai) } : null);
    const s = kosong();
    s.mulai = true; s.tutup = tg(d.tutup);
    s.usaha = arr(d.usaha).map((u) => ({ id: kode(u.id), nama: teks(u.nama, 60), visi: teks(u.visi), dibuat: tg(u.dibuat), target: sasaran(u.target),
      capai: arr(u.capai).map((c) => ({ id: kode(c.id), teks: teks(c.teks), angka: bulat(c.angka), satuan: teks(c.satuan, 30), tgl: tg(c.tgl) })).filter((c) => c.id && c.teks && c.tgl) })).filter((u) => u.id && u.nama);
    const jenis = arr(d.kategori).map((k) => ({ id: kode(k.id), nama: teks(k.nama, 24) })).filter((k) => k.id && k.nama);
    if (d.v >= 3 && jenis.length) s.kategori = jenis;
    // Sebelum versi 3, jenis disimpan sebagai namanya.
    const tagPribadi = (t) => { const k = s.kategori.find((x) => (d.v >= 3 ? x.id : x.nama) === t); return (k || s.kategori[0]).id; };
    const ada = (i) => s.usaha.some((u) => u.id === i);
    const daftarLangkah = (x) => arr(x).map((l) => ({ id: kode(l.id), teks: teks(l.teks), selesai: tg(l.selesai) })).filter((l) => l.id && l.teks);
    s.misi = arr(d.misi).map((m) => ({ id: kode(m.id), usaha: kode(m.usaha), teks: teks(m.teks), sebagian: !!m.sebagian, selesai: tg(m.selesai), dibuat: tg(m.dibuat),
      langkah: daftarLangkah(m.langkah) })).filter((m) => m.id && m.teks && ada(m.usaha));
    s.aktif = arr(d.aktif).map((a) => ({ id: kode(a.id), misi: kode(a.misi), langkah: kode(a.langkah), tgl: tg(a.tgl), tunda: Math.max(0, Math.floor(Number(a.tunda)) || 0) })).filter((a) => a.id && a.tgl && lihatAktif(s, a));
    s.rutin = arr(d.rutin).map((r) => ({ id: kode(r.id), jenis: r.jenis === 'usaha' ? 'usaha' : 'pribadi', tag: r.jenis === 'usaha' ? kode(r.tag) : tagPribadi(r.tag), teks: teks(r.teks), waktu: jam(r.waktu),
      hari: Array.isArray(r.hari) && r.hari.length === 7 && r.hari.some(Boolean) ? r.hari.map((x) => (x ? 1 : 0)) : [1, 1, 1, 1, 1, 1, 1], ...(r.jenis !== 'usaha' && tg(r.sekali) ? { sekali: tg(r.sekali) } : {}) }))
      .filter((r) => r.id && r.teks && (r.jenis !== 'usaha' || ada(r.tag)));
    s.agenda = arr(d.agenda).map((g) => ({ id: kode(g.id), teks: teks(g.teks), tgl: tg(g.tgl), jam: typeof g.jam === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(g.jam) ? g.jam : '', jenis: g.jenis === 'usaha' ? 'usaha' : 'pribadi', tag: g.jenis === 'usaha' ? kode(g.tag) : tagPribadi(g.tag), selesai: tg(g.selesai), ...(g.kalender ? { kalender: 1 } : {}) }))
      .filter((g) => g.id && g.teks && g.tgl && (g.jenis !== 'usaha' || ada(g.tag)));
    if (d.centang && typeof d.centang === 'object') Object.keys(d.centang).forEach((k) => {
      if (!tg(k) || !d.centang[k] || typeof d.centang[k] !== 'object') return;
      const c = {}; Object.keys(d.centang[k]).forEach((i) => { if (kode(i)) c[i] = 1; }); s.centang[k] = c;
    });
    s.ide = arr(d.ide).map((x) => { const l = daftarLangkah(x.langkah); return { id: kode(x.id), teks: teks(x.teks), ...(l.length ? { langkah: l } : {}) }; }).filter((x) => x.id && x.teks);
    s.pelajaran = arr(d.pelajaran).map((x) => ({ id: kode(x.id), tgl: tg(x.tgl), teks: teks(x.teks, 1000) })).filter((x) => x.id && x.tgl && x.teks);
    return s;
  }

  const D = { MAKS_MISI, WAKTU, HARI, id, tanggal, keDate, geser, selisih, hariKe, waktuKini, kosong, cari, tambahUsaha, tambahBulan, tercapai, simpanCapaian, status, hitung, tambahMisi, tambahLangkah, hapusLangkah, hapusMisi, kembaliKeIde, ideJadiMisi, hapusUsaha,
    daftarAktif, belumBeres, langkahBerikut, diHariIni, ambil, kembalikan, centangAktif, centangLangkah, gantiHari, tambahRutin, hapusRutin, samaNama, tambahJenis, hapusJenis, rutinBeres, centangRutin, rutinHari, agendaDekat, agendaNanti, tautanKalender, labelHari, labelUlang, riwayat, beruntun, misiTarget, gerak, periksa };
  if (typeof module !== 'undefined') module.exports = D; else root.D = D;
})(this);
