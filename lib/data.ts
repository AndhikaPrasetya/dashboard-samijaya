import { prisma } from "./prisma";
import { awalHari, tanggalHariIni } from "./format";

/* Stok dihitung dari jumlah pergerakan — tidak ada tabel snapshot */
export async function getStok() {
  const [beli, gorengKeluar, gorengMasuk, bungkusKeluarKg, bungkusMasuk, ambilKeluar] =
    await Promise.all([
      prisma.pembelian.aggregate({ _sum: { jumlahKg: true } }),
      prisma.penggorengan.aggregate({ _sum: { jumlahKg: true } }),
      prisma.penggorengan.aggregate({ _sum: { hasilKg: true } }),
      prisma.pembungkusan.aggregate({ _sum: { kgDipakai: true } }),
      prisma.pembungkusan.aggregate({ _sum: { jumlahBungkus: true } }),
      prisma.pengambilan.aggregate({ _sum: { jumlah2000: true, jumlah5000: true } }),
    ]);

  const mentahKg = (beli._sum.jumlahKg ?? 0) - (gorengKeluar._sum.jumlahKg ?? 0);
  const matangKg = (gorengMasuk._sum.hasilKg ?? 0) - (bungkusKeluarKg._sum.kgDipakai ?? 0);
  const bungkus =
    (bungkusMasuk._sum.jumlahBungkus ?? 0) -
    ((ambilKeluar._sum.jumlah2000 ?? 0) + (ambilKeluar._sum.jumlah5000 ?? 0));

  return {
    mentahKg: Math.round(mentahKg * 100) / 100,
    matangKg: Math.round(matangKg * 100) / 100,
    bungkus: Math.round(bungkus),
  };
}

/* Piutang per pedagang: total pengambilan − total setoran */
export async function getPiutang() {
  const [ambil, setor, daftar] = await Promise.all([
    prisma.pengambilan.groupBy({
      by: ["pedagangId"], _sum: { total: true },
    }),
    prisma.setoran.groupBy({
      by: ["pedagangId"], _sum: { nominal: true },
    }),
    prisma.pedagang.findMany({ orderBy: { nama: "asc" } }),
  ]);
  const ambilMap = new Map(ambil.map((a) => [a.pedagangId, Number(a._sum.total ?? 0)]));
  const setorMap = new Map(setor.map((s) => [s.pedagangId, Number(s._sum.nominal ?? 0)]));

  const perPedagang = daftar.map((p) => {
    const totalAmbil = ambilMap.get(p.id) ?? 0;
    const totalSetor = setorMap.get(p.id) ?? 0;
    return {
      ...p,
      totalAmbil,
      totalSetor,
      saldo: Math.round((totalAmbil - totalSetor) * 100) / 100,
    };
  });
  const total = Math.round(perPedagang.reduce((a, p) => a + p.saldo, 0) * 100) / 100;
  return { perPedagang, total };
}

/* Transaksi hari ini (versi Asia/Jakarta) */
export async function getDataHariIni(iso = tanggalHariIni()) {
  const gte = awalHari(iso);
  const lte = awalHari(iso);
  lte.setUTCDate(lte.getUTCDate() + 1);
  const [beli, goreng, bungkus, ambil, setor] = await Promise.all([
    prisma.pembelian.findMany({ where: { tanggal: { gte, lt: lte } }, include: { supplier: true }, orderBy: { createdAt: "asc" } }),
    prisma.penggorengan.findMany({ where: { tanggal: { gte, lt: lte } }, include: { pekerja: true }, orderBy: { createdAt: "asc" } }),
    prisma.pembungkusan.findMany({ where: { tanggal: { gte, lt: lte } }, include: { pembungkus: true }, orderBy: { createdAt: "asc" } }),
    prisma.pengambilan.findMany({ where: { tanggal: { gte, lt: lte } }, include: { pedagang: true }, orderBy: { createdAt: "asc" } }),
    prisma.setoran.findMany({ where: { tanggal: { gte, lt: lte } }, include: { pedagang: true }, orderBy: { createdAt: "asc" } }),
  ]);
  return { beli, goreng, bungkus, ambil, setor };
}

/* Riwayat + master untuk halaman-halaman */
export async function getRiwayatPembelian() {
  return prisma.pembelian.findMany({ include: { supplier: true }, orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }] });
}
export async function getRiwayatGoreng() {
  return prisma.penggorengan.findMany({
    include: { pekerja: { include: { pekerja: true } } },
    orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }],
  });
}
export async function getRiwayatBungkus() {
  return prisma.pembungkusan.findMany({ include: { pembungkus: true }, orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }] });
}
export async function getRiwayatAmbil() {
  return prisma.pengambilan.findMany({ include: { pedagang: true }, orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }] });
}
export async function getRiwayatSetor() {
  return prisma.setoran.findMany({ include: { pedagang: true }, orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }] });
}
export async function getMasterSemua() {
  const [supplier, pekerja, pembungkus, pedagang] = await Promise.all([
    prisma.supplier.findMany({ orderBy: { nama: "asc" } }),
    prisma.pekerja.findMany({ orderBy: { nama: "asc" } }),
    prisma.pembungkus.findMany({ orderBy: { nama: "asc" } }),
    prisma.pedagang.findMany({ orderBy: { nama: "asc" } }),
  ]);
  return { supplier, pekerja, pembungkus, pedagang };
}

/* Semua master untuk prop form (id + nama saja — serializable) */
export async function getMasterRingkas() {
  const m = await getMasterSemua();
  return {
    supplier: m.supplier.map((s) => ({ id: s.id, nama: s.nama })),
    pekerja: m.pekerja.map((p) => ({ id: p.id, nama: p.nama })),
    pembungkus: m.pembungkus.map((p) => ({ id: p.id, nama: p.nama })),
    pedagang: m.pedagang.map((p) => ({ id: p.id, nama: p.nama })),
  };
}

/* Pergerakan stok: baris dari seluruh kategori transaksi, terbaru dulu */
export type Gerakan = {
  tanggal: Date; ket: string;
  mentah?: number; matang?: number; terbungkus?: number;
};

export async function getGerakan(): Promise<Gerakan[]> {
  const [beli, goreng, bungkus, ambil] = await Promise.all([
    prisma.pembelian.findMany({ include: { supplier: true }, orderBy: { tanggal: "asc" } }),
    prisma.penggorengan.findMany({ orderBy: { tanggal: "asc" } }),
    prisma.pembungkusan.findMany({ include: { pembungkus: true }, orderBy: { tanggal: "asc" } }),
    prisma.pengambilan.findMany({ include: { pedagang: true }, orderBy: { tanggal: "asc" } }),
  ]);
  const rows: Gerakan[] = [];
  for (const x of beli) rows.push({ tanggal: x.tanggal, ket: `Beli dari ${x.supplier.nama}`, mentah: x.jumlahKg });
  for (const x of goreng) rows.push({ tanggal: x.tanggal, ket: `Digoreng ${(x.jumlahKg / 100).toLocaleString("id-ID", { maximumFractionDigits: 1 })} kwintal`, mentah: -x.jumlahKg, matang: x.hasilKg });
  for (const x of bungkus) rows.push({ tanggal: x.tanggal, ket: `Dibungkus oleh ${x.pembungkus.nama}`, matang: -(x.kgDipakai || 0), terbungkus: x.jumlahBungkus });
  for (const x of ambil) rows.push({ tanggal: x.tanggal, ket: `Diambil ${x.pedagang.nama}`, terbungkus: -(x.jumlah2000 + x.jumlah5000) });
  return rows.sort((a, b) => +b.tanggal - +a.tanggal);
}

/* Laporan: rekap per tanggal (60 hari terakhir) */
export async function getRekapHarian() {
  const batas = awalHari(tanggalHariIni());
  batas.setUTCDate(batas.getUTCDate() - 60);
  const [beli, goreng, bungkus, ambil, setor] = await Promise.all([
    prisma.pembelian.findMany({ where: { tanggal: { gte: batas } }, orderBy: { tanggal: "desc" } }),
    prisma.penggorengan.findMany({ where: { tanggal: { gte: batas } }, orderBy: { tanggal: "desc" } }),
    prisma.pembungkusan.findMany({ where: { tanggal: { gte: batas } }, orderBy: { tanggal: "desc" } }),
    prisma.pengambilan.findMany({ where: { tanggal: { gte: batas } }, orderBy: { tanggal: "desc" } }),
    prisma.setoran.findMany({ where: { tanggal: { gte: batas } }, orderBy: { tanggal: "desc" } }),
  ]);
  const map = new Map<string, { tanggal: string; beli: number; goreng: number; bungkus: number; ambil: number; setor: number }>();
  const slot = (iso: string) => {
    let s = map.get(iso);
    if (!s) { s = { tanggal: iso, beli: 0, goreng: 0, bungkus: 0, ambil: 0, setor: 0 }; map.set(iso, s); }
    return s;
  };
  for (const x of beli) slot(x.tanggal.toISOString().slice(0, 10)).beli += Number(x.hargaTotal);
  for (const x of goreng) slot(x.tanggal.toISOString().slice(0, 10)).goreng += Number(x.totalBiaya);
  for (const x of bungkus) slot(x.tanggal.toISOString().slice(0, 10)).bungkus += x.jumlahBungkus;
  for (const x of ambil) slot(x.tanggal.toISOString().slice(0, 10)).ambil += Number(x.total);
  for (const x of setor) slot(x.tanggal.toISOString().slice(0, 10)).setor += Number(x.nominal);
  return [...map.values()].sort((a, b) => b.tanggal.localeCompare(a.tanggal));
}
