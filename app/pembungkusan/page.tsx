import { getStok, getRiwayatBungkus, getMasterRingkas } from "@/lib/data";
import { fmtAngka, fmtTanggal } from "@/lib/format";
import { CatatBungkus } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function PembungkusanPage() {
  const [stok, riwayat, master] = await Promise.all([
    getStok(), getRiwayatBungkus(), getMasterRingkas(),
  ]);
  const totalBungkus = riwayat.reduce((a, x) => a + x.jumlahBungkus, 0);
  const totalKg = riwayat.reduce((a, x) => a + (x.kgDipakai || 0), 0);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page">Pembungkusan</h1>
          <p className="page-sub">Hasil bungkus per orang — dasar upah pembungkus dihitung di luar aplikasi.</p>
        </div>
        <CatatBungkus pembungkus={master.pembungkus} stokMatangKg={stok.matangKg} stokBungkus={stok.bungkus} />
      </div>

      <div className="facts">
        <span className="fact">Stok matang: <b>{fmtAngka(stok.matangKg)} kg</b></span>
        <span className="fact">Stok terbungkus: <b>{fmtAngka(stok.bungkus)} bungkus</b></span>
        <span className="fact">Total dibungkus: <b>{fmtAngka(totalBungkus)} bungkus</b></span>
      </div>

      <div className="table-wrap">
        <table style={{ minWidth: 560 }}>
          <thead><tr>
            <th>Tanggal</th><th>Pembungkus</th><th className="r">Jumlah bungkus</th>
            <th className="r">Berat dipakai</th><th>Catatan / jenis</th>
          </tr></thead>
          <tbody>
            {riwayat.length === 0 && <tr><td colSpan={5}><span className="sub">Belum ada pembungkusan tercatat.</span></td></tr>}
            {riwayat.map((x) => (
              <tr key={x.id}>
                <td><b>{fmtTanggal(x.tanggal)}</b></td>
                <td>{x.pembungkus.nama}</td>
                <td className="r num">{fmtAngka(x.jumlahBungkus)}</td>
                <td className="r num">{x.kgDipakai ? fmtAngka(x.kgDipakai) + " kg" : <span className="sub">—</span>}</td>
                <td>{x.catatan ?? <span className="sub">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
