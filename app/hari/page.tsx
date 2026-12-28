import Link from "next/link";
import { getStok, getDataHariIni, getMasterRingkas, getPiutang } from "@/lib/data";
import { fmtAngka, fmtRupiah, fmtTanggal, tanggalHariIni } from "@/lib/format";
import { CatatPembelian, CatatGoreng, CatatBungkus, CatatAmbil, TerimaSetoran } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function HariIni() {
  const [stok, hariIni, master, piutang] = await Promise.all([
    getStok(), getDataHariIni(), getMasterRingkas(), getPiutang(),
  ]);
  const saldoById: Record<string, number> = Object.fromEntries(
    piutang.perPedagang.map((p) => [p.id, p.saldo])
  );

  const kartu = [
    {
      judul: "Kerupuk mentah",
      desc: "Pembelian dari supplier — sesuai kebutuhan, tidak setiap hari",
      status: hariIni.beli.length
        ? `Hari ini masuk ${fmtAngka(hariIni.beli.reduce((a, x) => a + x.jumlahKg, 0))} kg · ${fmtRupiah(hariIni.beli.reduce((a, x) => a + Number(x.hargaTotal), 0))}`
        : `Stok ${fmtAngka(stok.mentahKg)} kg`,
      href: "/stok",
      dialog: <CatatPembelian suppliers={master.supplier} className="btn ghost" label="+ Catat Pembelian" />,
    },
    {
      judul: "Penggorengan",
      desc: "Upah Rp29.000/kwintal dibagi rata ke pekerja hadir",
      status: hariIni.goreng.length
        ? `${fmtAngka(hariIni.goreng.reduce((a, x) => a + x.jumlahKg, 0) / 100, 1)} kwintal · ${hariIni.goreng.reduce((a, x) => a + x.pekerja.length, 0)} orang · biaya ${fmtRupiah(hariIni.goreng.reduce((a, x) => a + Number(x.totalBiaya), 0))}`
        : "Belum ada catatan hari ini",
      href: "/penggorengan",
      dialog: <CatatGoreng pekerja={master.pekerja} stokMentahKg={stok.mentahKg} className="btn ghost" label="+ Catat" />,
    },
    {
      judul: "Pembungkusan",
      desc: "Dasar upah pembungkus",
      status: hariIni.bungkus.length
        ? `${fmtAngka(hariIni.bungkus.reduce((a, x) => a + x.jumlahBungkus, 0))} bungkus oleh ${new Set(hariIni.bungkus.map((x) => x.pembungkusId)).size} pembungkus`
        : "Belum ada catatan hari ini",
      href: "/pembungkusan",
      dialog: <CatatBungkus pembungkus={master.pembungkus} stokMatangKg={stok.matangKg} stokBungkus={stok.bungkus} className="btn ghost" label="+ Catat" />,
    },
    {
      judul: "Pedagang ambil",
      desc: "Menambah piutang pedagang",
      status: hariIni.ambil.length
        ? `${hariIni.ambil.length} transaksi · ${fmtRupiah(hariIni.ambil.reduce((a, x) => a + Number(x.total), 0))}`
        : "Belum ada catatan hari ini",
      href: "/pengambilan",
      dialog: <CatatAmbil pedagang={master.pedagang} stokBungkus={stok.bungkus} className="btn ghost" label="+ Catat" />,
    },
    {
      judul: "Setoran pedagang",
      desc: "Hasil penjualan disetor — piutang berkurang",
      status: hariIni.setor.length
        ? `${hariIni.setor.length} setoran · ${fmtRupiah(hariIni.setor.reduce((a, x) => a + Number(x.nominal), 0))}`
        : "Belum ada catatan hari ini",
      href: "/setoran",
      dialog: <TerimaSetoran pedagang={master.pedagang} saldoById={saldoById} className="btn ghost" label="+ Terima" />,
    },
  ];

  const baris = [
    ...hariIni.beli.map((x) => ({ ket: "Pembelian", isi: `${x.supplier.nama} · ${fmtAngka(x.jumlahKg)} kg`, nilai: Number(x.hargaTotal) })),
    ...hariIni.goreng.map((x) => ({ ket: "Penggorengan", isi: `${fmtAngka(x.jumlahKg)} kg → ${fmtAngka(x.hasilKg)} kg matang · ${x.pekerja.length} pekerja`, nilai: Number(x.totalBiaya) })),
    ...hariIni.bungkus.map((x) => ({ ket: "Pembungkusan", isi: `${x.pembungkus.nama} · ${fmtAngka(x.jumlahBungkus)} bungkus`, nilai: null as number | null })),
    ...hariIni.ambil.map((x) => ({ ket: "Pengambilan", isi: `${x.pedagang.nama} · ${x.jumlah2000 + x.jumlah5000} bungkus`, nilai: Number(x.total) })),
    ...hariIni.setor.map((x) => ({ ket: "Setoran", isi: `${x.pedagang.nama}`, nilai: Number(x.nominal) })),
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page">Hari Ini</h1>
          <p className="page-sub">{fmtTanggal(new Date(tanggalHariIni() + "T00:00:00Z"))} — ringkasan catatan hari ini. Klik + Catat untuk menambah, semuanya dihitung otomatis. Klik kartu untuk membuka halamannya.</p>
        </div>
      </div>

      <div className="steps">
        {kartu.map((k) => (
          <div className="step" key={k.judul}>
            <div className="step-body">
              <div className="step-title"><Link href={k.href} style={{ color: "inherit", textDecoration: "none" }}>{k.judul}</Link></div>
              <div className="step-desc">{k.desc}</div>
              <div className="step-status">{k.status}</div>
            </div>
            {k.dialog}
          </div>
        ))}
      </div>

      <div className="section-head">
        <h2 className="card-title">Semua catatan hari ini</h2>
        <span className="badge neutral">{baris.length} catatan</span>
      </div>
      <div className="table-wrap">
        <table style={{ minWidth: 480 }}>
          <thead><tr><th>Kategori</th><th>Keterangan</th><th className="r">Nilai</th></tr></thead>
          <tbody>
            {baris.length === 0 && <tr><td colSpan={3}><span className="sub">Belum ada catatan hari ini.</span></td></tr>}
            {baris.map((b, i) => (
              <tr key={i}>
                <td><b>{b.ket}</b></td><td>{b.isi}</td>
                <td className="r num">{b.nilai == null ? <span className="sub">—</span> : fmtRupiah(b.nilai)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
