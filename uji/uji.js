const t = require('node:test'), a = require('node:assert'), fs = require('fs'), path = require('path');
const D = require('../data.js');
const T = '2027-01-04'; // Senin
function isi() { const s = D.kosong(); D.tambahUsaha(s, 'A', '2027-01-01').id = 'u1'; D.tambahUsaha(s, 'B', T).id = 'u2'; return s; }
t('hari berganti jam 3 pagi', () => {
  a.equal(D.tanggal(new Date(2027, 0, 5, 1, 0)), T); a.equal(D.tanggal(new Date(2027, 0, 5, 3, 0)), '2027-01-05');
  a.equal(D.hariKe(T), 0); a.equal(D.geser('2026-12-31', 1), '2027-01-01');
  a.deepEqual([2, 3, 10, 11, 14, 15, 17, 18, 23].map((h) => D.waktuKini(new Date(2027, 0, 4, h))), [3, 0, 0, 1, 1, 2, 2, 3, 3]);
});
t('paling banyak 3 misi belum selesai', () => {
  const s = isi(), m = [1, 2, 3, 4].map((i) => D.tambahMisi(s, 'u1', 'm' + i, T));
  a.deepEqual(m.map((x) => D.ambil(s, x.id, T)), ['ok', 'ok', 'ok', 'penuh']);
  a.equal(D.ambil(s, m[0].id, T), 'sudah');
  D.centangAktif(s, s.aktif[0].id, T); a.equal(D.status(m[0]), 2); a.equal(D.ambil(s, m[3].id, T), 'ok');
});
t('langkah: berikutnya, sebagian otomatis, selesai otomatis', () => {
  const s = isi(), m = D.tambahMisi(s, 'u1', 'besar', T);
  D.ambil(s, m.id, T); const l1 = D.tambahLangkah(s, m, 'satu'), l2 = D.tambahLangkah(s, m, 'dua');
  a.equal(s.aktif[0].langkah, l1.id); D.centangAktif(s, s.aktif[0].id, T); a.equal(D.status(m), 1);
  a.equal(D.ambil(s, m.id, T), 'ok'); a.equal(s.aktif[1].langkah, l2.id);
  D.centangAktif(s, s.aktif[1].id, T); a.equal(D.status(m), 2);
  D.centangAktif(s, s.aktif[1].id, T); a.equal(D.status(m), 1);
  D.hapusLangkah(s, m, l2.id); a.equal(s.aktif.length, 1); a.equal(D.status(m), 2);
});
t('ganti hari: selesai hilang, belum selesai tertunda', () => {
  const s = isi(), x = D.tambahMisi(s, 'u1', 'x', T), y = D.tambahMisi(s, 'u1', 'y', T);
  D.ambil(s, x.id, T); D.ambil(s, y.id, T); D.centangAktif(s, s.aktif[0].id, T);
  a.equal(D.gantiHari(s, T), false); a.equal(s.aktif.length, 2);
  a.equal(D.gantiHari(s, '2027-01-05'), true); a.equal(s.aktif.length, 1); a.equal(s.aktif[0].tunda, 1);
  a.equal(D.gantiHari(s, '2027-01-05'), false);
});
t('misi yang diambil setelah cek malam tidak dihitung tertunda besoknya', () => {
  const s = isi(), x = D.tambahMisi(s, 'u1', 'x', T); s.tutup = T; D.ambil(s, x.id, T); D.gantiHari(s, '2027-01-05'); a.equal(s.aktif[0].tunda, 0);
});
t('rutin sesuai hari dan tidak menumpuk', () => {
  const s = isi(), r = D.tambahRutin(s, 'usaha', 'u1', 'cek', 1, [1, 0, 0, 1, 0, 0, 0]);
  a.equal(D.rutinHari(s, 'usaha', 1, T).length, 1); a.equal(D.rutinHari(s, 'usaha', 1, '2027-01-05').length, 0); a.equal(D.labelHari(r.hari), 'Sen, Kam');
  D.centangRutin(s, r.id, T); a.ok(D.rutinBeres(s, r.id, T)); a.ok(!D.rutinBeres(s, r.id, '2027-01-07'));
});
t('target: batas waktu, capaian, salinan', () => {
  a.equal(D.tambahBulan('2027-01-31', 1), '2027-02-28'); a.equal(D.tambahBulan('2026-12-27', 3), '2027-03-27'); a.equal(D.selisih(T, '2027-03-31'), 86);
  const s = isi(), u = s.usaha[0]; s.mulai = true; u.target = { teks: 'x', angka: 2, satuan: 'pembeli', kini: 1, sampai: '2027-03-31', mulai: T };
  D.simpanCapaian(u, T); a.ok(u.target); a.deepEqual(D.periksa(JSON.parse(JSON.stringify(s))), s);
  u.target.kini = 2; a.ok(D.tercapai(u)); D.simpanCapaian(u, T); a.equal(u.target, null); a.equal(u.capai.length, 1); a.deepEqual(D.periksa(JSON.parse(JSON.stringify(s))), s);
});
t('data versi 1 dibawa: sore tetap sore, malam tetap malam, visi tetap ada', () => {
  const r = (id, waktu) => ({ id, jenis: 'pribadi', tag: 'Ibadah', teks: id, waktu, hari: [1, 1, 1, 1, 1, 1, 1] });
  const s = D.periksa({ v: 1, usaha: [{ id: 'u', nama: 'A', visi: 'besar' }], misi: [], rutin: [r('a', 0), r('b', 1), r('c', 2)] });
  a.equal(s.v, 4); a.equal(s.rutin[0].tag, 'ibadah'); a.deepEqual(s.rutin.map((x) => D.WAKTU[x.waktu]), ['Pagi', 'Sore', 'Malam']); a.equal(s.usaha[0].visi, 'besar'); a.equal(s.usaha[0].target, null);
  a.deepEqual(D.periksa(JSON.parse(JSON.stringify(s))).rutin, s.rutin);
});
t('jenis kegiatan: tambah, ganti nama, hapus, salinan', () => {
  const s = isi(); s.mulai = true; const k = D.tambahJenis(s, 'Olahraga'), r = D.tambahRutin(s, 'pribadi', k.id, 'lari', 0);
  a.ok(D.samaNama(s, 'olahraga')); a.ok(!D.samaNama(s, 'olahraga', k.id)); k.nama = 'Sehat';
  a.deepEqual(D.periksa(JSON.parse(JSON.stringify(s))), s);
  a.ok(D.hapusJenis(s, k.id)); a.equal(r.tag, 'ibadah'); a.ok(D.hapusJenis(s, 'ibadah')); a.equal(r.tag, 'sosial'); a.ok(D.hapusJenis(s, 'sosial')); a.ok(!D.hapusJenis(s, 'belajar')); a.equal(r.tag, 'belajar');
  a.deepEqual(D.periksa(JSON.parse(JSON.stringify(s))), s);
  const lama = D.periksa({ v: 2, usaha: [], misi: [], rutin: [{ id: 'a', jenis: 'pribadi', tag: 'Belajar', teks: 'x', waktu: 3, hari: [1, 0, 0, 0, 0, 0, 0] }] }); a.equal(lama.rutin[0].tag, 'belajar'); a.equal(lama.rutin[0].waktu, 3);
});
t('agenda: muncul H-1, ditanya sesudahnya, bersih setelah lama, salinan', () => {
  const s = isi(); s.mulai = true; const g = { id: 'g', teks: 'x', tgl: '2027-01-08', jam: '09:00', jenis: 'usaha', tag: 'u1', selesai: '' }; s.agenda.push(g);
  a.deepEqual(['2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09', '2027-01-20'].map((t) => D.agendaDekat(s, t).length), [0, 1, 1, 1, 1]);
  s.agenda.push({ ...g, id: 'h', jam: '' }, { ...g, id: 'i', jam: '08:00' }); a.deepEqual(D.agendaNanti(s).map((x) => x.id), ['i', 'g', 'h']);
  a.deepEqual(D.periksa(JSON.parse(JSON.stringify(s))), s);
  g.selesai = '2027-01-08'; a.equal(D.agendaDekat(s, '2027-01-09').length, 2); a.equal(D.gantiHari(s, '2027-04-01'), true); a.equal(s.agenda.length, 2);
  D.hapusUsaha(s, 'u1'); a.equal(s.agenda.length, 0);
  s.agenda.push({ ...g, jenis: 'pribadi', tag: 'ibadah', jam: '25:99', selesai: '' }); D.hapusJenis(s, 'ibadah'); a.equal(s.agenda[0].tag, 'sosial'); a.equal(D.periksa(JSON.parse(JSON.stringify(s))).agenda[0].jam, '');
});
t('misi kembali ke ide dan jadi misi lagi, langkahnya utuh', () => {
  const s = isi(), m = D.tambahMisi(s, 'u1', 'x', T), n = D.tambahMisi(s, 'u1', 'y', T); s.mulai = true; D.tambahLangkah(s, m, 'satu').selesai = T; D.tambahLangkah(s, m, 'dua'); D.ambil(s, m.id, T);
  const d = D.kembaliKeIde(s, m.id); a.deepEqual([s.misi.length, s.aktif.length, s.ide.length], [1, 0, 1]); a.deepEqual(D.periksa(JSON.parse(JSON.stringify(s))), s);
  const b = D.ideJadiMisi(s, d.id, 'u2', T); a.equal(b.usaha, 'u2'); a.equal(b.langkah.length, 2); a.equal(D.status(b), 1); a.equal(s.ide.length, 0);
  n.selesai = T; a.equal(D.kembaliKeIde(s, n.id), null); a.equal(s.misi.length, 2);
});
t('tautan Google Calendar', () => {
  const p = (g) => new URL(D.tautanKalender({ teks: 'Kirim & cek #1', tgl: '2026-12-31', jam: '', ...g }, 'A', 'Asia/Jakarta')).searchParams;
  a.equal(p({}).get('dates'), '20261231/20270101'); a.equal(p({}).get('text'), 'Kirim & cek #1'); a.equal(p({}).get('ctz'), 'Asia/Jakarta');
  a.equal(p({ jam: '09:05' }).get('dates'), '20261231T090500/20261231T100500'); a.equal(p({ jam: '23:30' }).get('dates'), '20261231T233000/20270101T003000');
});
t('gerak usaha', () => {
  const s = isi(); a.deepEqual(D.gerak(s, 'u1', T), { minggu: 0, diam: 3 });
  const m = D.tambahMisi(s, 'u1', 'x', T); m.selesai = '2027-01-02'; a.deepEqual(D.gerak(s, 'u1', T), { minggu: 1, diam: 2 });
});
t('hapus usaha ikut menghapus misi, Hari Ini dan rutinnya', () => {
  const s = isi(), m = D.tambahMisi(s, 'u1', 'x', T); D.ambil(s, m.id, T); D.tambahRutin(s, 'usaha', 'u1', 'r', 0); D.tambahRutin(s, 'pribadi', 'ibadah', 'p', 0);
  D.hapusUsaha(s, 'u1'); a.deepEqual([s.usaha.length, s.misi.length, s.aktif.length, s.rutin.length], [1, 0, 0, 1]);
});
t('salinan data bolak-balik dan menolak file salah', () => {
  const s = isi(); s.mulai = true; const m = D.tambahMisi(s, 'u1', '<b>x', T); D.ambil(s, m.id, T); D.tambahLangkah(s, m, 'l'); const r = D.tambahRutin(s, 'pribadi', 'ibadah', 'p', 0); D.centangRutin(s, r.id, T);
  s.ide.push({ id: 'i', teks: 'ide' }); s.pelajaran.push({ id: 'p', tgl: T, teks: 'p' });
  a.deepEqual(D.periksa(JSON.parse(JSON.stringify(s))), s);
  [null, 1, {}, { v: 9, usaha: [], misi: [] }, []].forEach((x) => a.equal(D.periksa(x), null));
  a.equal(D.periksa({ v: 1, usaha: [{ id: '"><img', nama: 'x' }], misi: [] }).usaha.length, 0);
});
t('versi sw.js dan app.js sama, semua file simpanan ada', () => {
  const b = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), v = (f) => b(f).match(/VERSI = (\d+)/)[1];
  a.equal(v('sw.js'), v('app.js'));
  b('sw.js').match(/FILE = \[([^\]]+)\]/)[1].match(/'([^']+)'/g).map((x) => x.slice(1, -1)).filter((x) => x !== './').forEach((f) => a.ok(fs.existsSync(path.join(__dirname, '..', f)), f));
});
t('riwayat 7 hari dan hari beruntun', () => {
  const s = isi(), m = D.tambahMisi(s, 'u1', 'x', T), r = D.tambahRutin(s, 'pribadi', 'ibadah', 'r', 0);
  m.selesai = '2027-01-03'; D.centangRutin(s, r.id, '2027-01-02'); D.centangRutin(s, r.id, '2027-01-03');
  const h = D.riwayat(s, T, 7);
  a.equal(h.length, 7); a.equal(h[0].tgl, '2026-12-29'); a.deepEqual(h[5], { tgl: '2027-01-03', rutin: 1, misi: 1 }); a.deepEqual(h[6], { tgl: T, rutin: 0, misi: 0 });
  a.equal(D.beruntun(s, T), 2); D.centangRutin(s, r.id, T); a.equal(D.beruntun(s, T), 3); a.equal(D.beruntun(D.kosong(), T), 0);
});
t('target tanpa angka dan tanpa batas waktu', () => {
  const s = isi(), u = s.usaha[0], lama = D.tambahMisi(s, 'u1', 'lama', T), m = D.tambahMisi(s, 'u1', 'm', T); D.tambahMisi(s, 'u1', 'n', T); s.mulai = true;
  lama.selesai = '2027-01-02'; m.selesai = T; u.target = { teks: 'Ekspor tahun ini', angka: 0, satuan: '', kini: 0, sampai: '', mulai: T };
  a.deepEqual(D.periksa(JSON.parse(JSON.stringify(s))), s); a.equal(D.tercapai(u), false); a.deepEqual(D.misiTarget(s, u), { beres: 1, semua: 2 });
  D.simpanCapaian(u, T); a.ok(u.target); D.simpanCapaian(u, T, true); a.equal(u.target, null); a.equal(u.capai[0].teks, 'Ekspor tahun ini'); a.deepEqual(D.periksa(JSON.parse(JSON.stringify(s))), s);
});
t('kegiatan sekali saja: terbawa sampai beres, hilang besoknya, grafik tetap', () => {
  const s = isi(), r = D.tambahRutin(s, 'pribadi', 'ibadah', 'servis motor', 0), B = '2027-01-05', L = '2027-01-06'; s.mulai = true; r.sekali = T; r.hari = [1, 0, 0, 0, 0, 0, 0];
  D.gantiHari(s, B); a.equal(D.rutinHari(s, 'pribadi', 0, B).length, 1);
  D.centangRutin(s, r.id, B); D.gantiHari(s, B); a.equal(s.rutin.length, 1); a.deepEqual(D.periksa(JSON.parse(JSON.stringify(s))), s);
  a.equal(D.gantiHari(s, L), true); a.equal(s.rutin.length, 0); a.equal(D.riwayat(D.periksa(JSON.parse(JSON.stringify(s))), L, 2)[0].rutin, 1);
});
