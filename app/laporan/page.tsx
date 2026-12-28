import { getRekapHarian, getStok, getPiutang } from "@/lib/data";
import { fmtAngka, fmtRupiah, fmtTanggal } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function LaporanPage() {
  const [rekap, stok, piutang] = await Promise.all([getRekapHarian(), getStok(), getPiutang()]);

  const total = rekap.reduce(
    (a, r) => ({
      beli: a.beli + r.beli, goreng: a.goreng + r.goreng,
      bungkus: a.bungkus + r.bungkus, ambil: a.ambil + r.ambil, setor: a.setor + r.setor,
    }),
    { beli: 0, goreng: 0, bungkus: 0, ambil: 0, setor: 0 }
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page">Laporan</h1>
          <p className="page-sub">Rekap per tanggal — 60 hari terakhir. Semua angka dihitung langsung dari catatan transaksi.</p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi"><div className="l">Total pembelian</div><div className="v num">{fmtRupiah(total.beli)}</div></div>
        <div className="kpi"><div className="l">Total biaya goreng</div><div className="v num">{fmtRupiah(total.goreng)}</div></div>
        <div className="kpi"><div className="l">Total pengambilan</div><div className="v num">{fmtRupiah(total.ambil)}</div></div>
        <div className="kpi"><div className="l">Total setoran</div><div className="v num">{fmtRupiah(total.setor)}</div></div>
      </div>

      <div className="section-head">
        <h2 className="card-title">Rekap harian</h2>
        <span className="badge neutral">{rekap.length} tanggal aktif</span>
      </div>
      <div className="table-wrap">
        <table style={{ minWidth: 640 }}>
          <thead><tr>
            <th>Tanggal</th><th className="r">Pembelian</th><th className="r">Biaya goreng</th>
            <th className="r">Bungkus</th><th className="r">Pengambilan</th><th className="r">Setoran</th>
          </tr></thead>
          <tbody>
            {rekap.length === 0 && <tr><td colSpan={6}><span className="sub">Belum ada transaksi dalam 60 hari terakhir.</span></td></tr>}
            {rekap.map((r) => (
              <tr key={r.tanggal}>
                <td><b>{fmtTanggal(r.tanggal + "T00:00:00Z")}</b></td>
                <td className="r num">{r.beli ? fmtRupiah(r.beli) : <span className="sub">—</span>}</td>
                <td className="r num">{r.goreng ? fmtRupiah(r.goreng) : <span className="sub">—</span>}</td>
                <td className="r num">{r.bungkus ? fmtAngka(r.bungkus) : <span className="sub">—</span>}</td>
                <td className="r num">{r.ambil ? fmtRupiah(r.ambil) : <span className="sub">—</span>}</td>
                <td className="r num">{r.setor ? fmtRupiah(r.setor) : <span className="sub">—</span>}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ fontWeight: 800 }}>
              <td>Total</td>
              <td className="r num">{fmtRupiah(total.beli)}</td>
              <td className="r num">{fmtRupiah(total.goreng)}</td>
              <td className="r num">{fmtAngka(total.bungkus)}</td>
              <td className="r num">{fmtRupiah(total.ambil)}</td>
              <td className="r num">{fmtRupiah(total.setor)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="section-head"><h2 className="card-title">Posisi akhir</h2></div>
      <div className="stok-strip">
        <div className="stok-pill"><div className="l">Stok mentah</div><div className="v">{fmtAngka(stok.mentahKg)} <small>kg</small></div></div>
        <div className="stok-pill"><div className="l">Stok matang</div><div className="v">{fmtAngka(stok.matangKg)} <small>kg</small></div></div>
        <div className="stok-pill"><div className="l">Piutang pedagang</div><div className="v">{fmtRupiah(piutang.total)}</div></div>
      </div>
    </>
  );
}
