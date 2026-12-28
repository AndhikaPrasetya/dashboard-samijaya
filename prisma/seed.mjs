/* Seed data — transaksi tertanggal ≤ 9 Nov 2026, sehingga "hari ini" kosong (netral).
   Target hasil: stok mentah 1.350 kg · matang 134 kg · terbungkus 40 bungkus;
   piutang: Bu Wati 0 · Pak Joko 140.000 · Hj. Rohmah 110.000 · Bu Aminah 180.000 · Mas Andi 120.000 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const D = (s) => new Date(s + "T00:00:00.000Z"); // tanggal UTC tengah malam
const Rp = (n) => n.toFixed(2); // Decimal sebagai string

async function main() {
  const ada = await prisma.pembelian.count();
  if (ada > 0) {
    console.log(`Seed dilewati — database sudah berisi data transaksi.`);
    return;
  }

  // ---------- Master ----------
  const supplier = await Promise.all(
    [
      ["PT Tepung Jaya", "021-555-101"],
      ["UD Makmur", "0812-3456-7890"],
      ["CV Kerupuk Sejahtera", "021-555-303"],
    ].map(([nama, kontak]) => prisma.supplier.create({ data: { nama, kontak } }))
  );
  const [makmur, tepungJaya, sejahtera] = supplier;

  const pekerja = await Promise.all(
    ["Pak Yanto", "Bu Siti", "Pak Idris", "Bu Nur", "Pak Budi", "Bu Lestari"].map((nama) =>
      prisma.pekerja.create({ data: { nama } })
    )
  );
  const [yanto, siti, idris, nur, budi, lestari] = pekerja;

  const pembungkus = await Promise.all(
    ["Bu Sari", "Mas Dedi", "Ningsih"].map((nama) =>
      prisma.pembungkus.create({ data: { nama } })
    )
  );
  const [sari, dedi, ningsih] = pembungkus;

  const pedagang = await Promise.all(
    [
      ["Bu Wati", "0813-2222-1010"],
      ["Pak Joko", "0857-3333-2020"],
      ["Hj. Rohmah", "0819-4444-3030"],
      ["Bu Aminah", "0821-5555-4040"],
      ["Mas Andi", "0852-6666-5050"],
    ].map(([nama, kontak]) => prisma.pedagang.create({ data: { nama, kontak } }))
  );
  const [wati, joko, rohmah, aminah, andi] = pedagang;

  // ---------- Pembelian (total 2.350 kg → stok mentah 1.350) ----------
  await prisma.pembelian.createMany({
    data: [
      { tanggal: D("2026-11-02"), supplierId: makmur.id, jumlahKg: 750, hargaTotal: Rp(2250000), catatan: "Kualitas A" },
      { tanggal: D("2026-11-05"), supplierId: tepungJaya.id, jumlahKg: 900, hargaTotal: Rp(2880000), catatan: "Kirim pagi" },
      { tanggal: D("2026-11-09"), supplierId: sejahtera.id, jumlahKg: 700, hargaTotal: Rp(2100000) },
    ],
  });

  // ---------- Penggorengan (total 1.000 kg, hasil 979) ----------
  const goreng = [
    {
      tgl: "2026-11-03", kg: 300, hasil: 294, catatan: "Minyak baru",
      orang: [yanto.id, siti.id, idris.id], nama: [yanto.nama, siti.nama, idris.nama],
    },
    {
      tgl: "2026-11-05", kg: 400, hasil: 392, catatan: null,
      orang: [yanto.id, siti.id, idris.id, nur.id], nama: [yanto.nama, siti.nama, idris.nama, nur.nama],
    },
    {
      tgl: "2026-11-07", kg: 300, hasil: 293, catatan: "Sesudah hujan, susut agak besar",
      orang: [nur.id, budi.id, lestari.id], nama: [nur.nama, budi.nama, lestari.nama],
    },
  ];
  for (const g of goreng) {
    const kw = g.kg / 100;
    const totalUpah = kw * 29000;
    const per = Math.round((totalUpah / g.orang.length) * 100) / 100;
    const makan = g.orang.length * 12000;
    const air = g.orang.length * 6000;
    await prisma.penggorengan.create({
      data: {
        tanggal: D(g.tgl), jumlahKg: g.kg, hasilKg: g.hasil, catatan: g.catatan,
        totalUpah: Rp(totalUpah), makanTotal: Rp(makan), airTotal: Rp(air),
        totalBiaya: Rp(totalUpah + makan + air),
        pekerja: {
          create: g.orang.map((id, i) => ({
            pekerjaId: id, nama: g.nama[i], upah: Rp(per), makan: Rp(12000), air: Rp(6000),
          })),
        },
      },
    });
  }

  // ---------- Pembungkusan (total 845 bungkus, kg 845 → stok matang 134) ----------
  await prisma.pembungkusan.createMany({
    data: [
      { tanggal: D("2026-11-04"), pembungkusId: sari.id, jumlahBungkus: 200, kgDipakai: 200, catatan: "Kemasan hitam" },
      { tanggal: D("2026-11-05"), pembungkusId: dedi.id, jumlahBungkus: 180, kgDipakai: 180 },
      { tanggal: D("2026-11-06"), pembungkusId: ningsih.id, jumlahBungkus: 160, kgDipakai: 160 },
      { tanggal: D("2026-11-07"), pembungkusId: sari.id, jumlahBungkus: 155, kgDipakai: 155, catatan: "Ukuran kecil" },
      { tanggal: D("2026-11-08"), pembungkusId: dedi.id, jumlahBungkus: 150, kgDipakai: 150 },
    ],
  });

  // ---------- Pengambilan (total 805 bungkus → stok terbungkus 40) ----------
  await prisma.pengambilan.createMany({
    data: [
      { tanggal: D("2026-11-06"), pedagangId: wati.id, jumlah2000: 120, jumlah5000: 60, total: Rp(540000) },
      { tanggal: D("2026-11-07"), pedagangId: joko.id, jumlah2000: 225, jumlah5000: 0, total: Rp(450000) },
      { tanggal: D("2026-11-08"), pedagangId: rohmah.id, jumlah2000: 0, jumlah5000: 250, total: Rp(1250000) },
      { tanggal: D("2026-11-08"), pedagangId: andi.id, jumlah2000: 60, jumlah5000: 0, total: Rp(120000) },
      { tanggal: D("2026-11-09"), pedagangId: aminah.id, jumlah2000: 90, jumlah5000: 0, total: Rp(180000) },
    ],
  });

  // ---------- Setoran ----------
  await prisma.setoran.createMany({
    data: [
      { tanggal: D("2026-11-07"), pedagangId: wati.id, nominal: Rp(540000), catatan: "Tunai — lunas" },
      { tanggal: D("2026-11-09"), pedagangId: joko.id, nominal: Rp(310000), catatan: "Transfer sebagian" },
      { tanggal: D("2026-11-09"), pedagangId: rohmah.id, nominal: Rp(1140000), catatan: "Transfer BCA" },
    ],
  });

  console.log("Seed selesai: 3 supplier, 6 pekerja, 3 pembungkus, 5 pedagang, 17 transaksi.");
  console.log("Stok: mentah 1.350 kg · matang 134 kg · terbungkus 40 bungkus");
  console.log("Piutang: Joko 140.000 · Rohmah 110.000 · Aminah 180.000 · Andi 120.000 · Wati 0");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
