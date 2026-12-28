import { getStok, getGerakan, getRiwayatPembelian, getMasterRingkas } from "@/lib/data";
import { fmtAngka, fmtRupiah, fmtTanggal, KW } from "@/lib/format";
import { CatatPembelian } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function StokGudang() {
  const [stok, gerakan, pembelian, master] = await Promise.all([
    getStok(), getGerakan(), getRiwayatPembelian(), getMasterRingkas(),
  ]);

  const kw = stok.mentahKg / KW;
  const totalBeli = pembelian.reduce((a, x) => a + Number(x.hargaTotal), 0);
  const totalKg = pembelian.reduce((a, x) => a + x.jumlahKg, 0);

  const sgn = (v?: number) => {
    if (v == null || !v) return <span className="sub">—</span>;
    const a = Math.abs(v);
    return (v > 0 ? "+" : "−") + fmtAngka(a, Number.isInteger(a) ? 0 : 2);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page">Stok Gudang</h1>
          <p className="page-sub">Posisi stok saat ini dan pergerakannya — kerupuk mentah masuk lewat pembelian. Satuan pergerakan: kg untuk mentah &amp; matang, bungkus untuk kemasan.</p>
        </div>
        <CatatPembelian suppliers={master.supplier} />
      </div>

      <div className="stok-strip">
        <div className="stok-pill">
          <div className="l">Stok mentah</div>
          <div className="v">{fmtAngka(stok.mentahKg)} <small>kg</small></div>
          <div className="l" style={{ fontWeight: 500 }}>≈ {fmtAngka(kw, Number.isInteger(kw) ? 0 : 1)} kwintal</div>
        </div>
        <div className="stok-pill">
          <div className="l">Stok matang</div>
          <div className="v">{fmtAngka(stok.matangKg)} <small>kg</small></div>
          <div className="l" style={{ fontWeight: 500 }}>Siap dibungkus</div>
        </div>
        <div className="stok-pill">
          <div className="l">Stok terbungkus</div>
          <div className="v">{fmtAngka(stok.bungkus)} <small>bungkus</small></div>
          <div className="l" style={{ fontWeight: 500 }}>Siap diambil pedagang</div>
        </div>
      </div>

      <div className="section-head"><h2 className="card-title">Pergerakan stok</h2></div>
      <div className="table-wrap">
        <table style={{ minWidth: 560 }}>
          <thead><tr>
            <th>Tanggal</th><th>Keterangan</th>
            <th className="r">Mentah <span className="sub">kg</span></th>
            <th className="r">Matang <span className="sub">kg</span></th>
            <th className="r">Terbungkus</th>
          </tr></thead>
          <tbody>
            {gerakan.length === 0 && <tr><td colSpan={5}><span className="sub">Belum ada pergerakan tercatat.</span></td></tr>}
            {gerakan.slice(0, 100).map((g, i) => (
              <tr key={i}>
                <td><b>{fmtTanggal(g.tanggal)}</b></td>
                <td>{g.ket}</td>
                <td className="r num">{sgn(g.mentah)}</td>
                <td className="r num">{sgn(g.matang)}</td>
                <td className="r num">{sgn(g.terbungkus)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section-head">
        <h2 className="card-title">Riwayat pembelian</h2>
        <span className="badge neutral">{pembelian.length} catatan</span>
      </div>
      <div className="table-wrap">
        <table style={{ minWidth: 640 }}>
          <thead><tr>
            <th>Tanggal</th><th>Supplier</th><th className="r">Jumlah</th>
            <th className="r">Harga total</th><th className="r">Harga/kg</th><th>Catatan</th>
          </tr></thead>
          <tbody>
            {pembelian.length === 0 && <tr><td colSpan={6}><span className="sub">Belum ada pembelian tercatat.</span></td></tr>}
            {pembelian.map((x) => (
              <tr key={x.id}>
                <td><b>{fmtTanggal(x.tanggal)}</b></td>
                <td>{x.supplier.nama}</td>
                <td className="r num">{fmtAngka(x.jumlahKg)} kg</td>
                <td className="r num">{fmtRupiah(Number(x.hargaTotal))}</td>
                <td className="r num">{fmtRupiah(Number(x.hargaTotal) / x.jumlahKg)}</td>
                <td>{x.catatan ?? <span className="sub">—</span>}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ fontWeight: 800 }}>
              <td colSpan={2}>Total</td>
              <td className="r num">{fmtAngka(totalKg)} kg</td>
              <td className="r num">{fmtRupiah(totalBeli)}</td>
              <td className="r num">{totalKg ? fmtRupiah(totalBeli / totalKg) : "—"}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  );
}
