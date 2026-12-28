import { getStok, getRiwayatAmbil, getMasterRingkas } from "@/lib/data";
import { fmtAngka, fmtRupiah, fmtTanggal } from "@/lib/format";
import { CatatAmbil } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function PengambilanPage() {
  const [stok, riwayat, master] = await Promise.all([
    getStok(), getRiwayatAmbil(), getMasterRingkas(),
  ]);
  const totalNilai = riwayat.reduce((a, x) => a + Number(x.total), 0);
  const totalBungkus = riwayat.reduce((a, x) => a + x.jumlah2000 + x.jumlah5000, 0);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page">Pengambilan</h1>
          <p className="page-sub">Kerupuk terbungkus diambil pedagang — total otomatis menjadi piutang.</p>
        </div>
        <CatatAmbil pedagang={master.pedagang} stokBungkus={stok.bungkus} />
      </div>

      <div className="facts">
        <span className="fact">Stok terbungkus: <b>{fmtAngka(stok.bungkus)} bungkus</b></span>
        <span className="fact">Total diambil: <b>{fmtAngka(totalBungkus)} bungkus</b></span>
        <span className="fact">Total nilai: <b>{fmtRupiah(totalNilai)}</b></span>
      </div>

      <div className="table-wrap">
        <table style={{ minWidth: 640 }}>
          <thead><tr>
            <th>Tanggal</th><th>Pedagang</th><th className="r">Rp2.000</th>
            <th className="r">Rp5.000</th><th className="r">Total → piutang</th>
          </tr></thead>
          <tbody>
            {riwayat.length === 0 && <tr><td colSpan={5}><span className="sub">Belum ada pengambilan tercatat.</span></td></tr>}
            {riwayat.map((x) => (
              <tr key={x.id}>
                <td><b>{fmtTanggal(x.tanggal)}</b></td>
                <td>{x.pedagang.nama}</td>
                <td className="r num">{x.jumlah2000 ? `${fmtAngka(x.jumlah2000)} × ${fmtRupiah(2000)}` : <span className="sub">—</span>}</td>
                <td className="r num">{x.jumlah5000 ? `${fmtAngka(x.jumlah5000)} × ${fmtRupiah(5000)}` : <span className="sub">—</span>}</td>
                <td className="r num"><b>{fmtRupiah(Number(x.total))}</b></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ fontWeight: 800 }}>
              <td colSpan={4}>Total</td>
              <td className="r num">{fmtRupiah(totalNilai)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  );
}
