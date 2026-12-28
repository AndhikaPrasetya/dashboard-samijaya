import { getPiutang, getRiwayatAmbil, getRiwayatSetor, getMasterRingkas } from "@/lib/data";
import { fmtAngka, fmtRupiah, fmtTanggal } from "@/lib/format";
import { TerimaSetoran } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function PedagangPage() {
  const [piutang, ambil, setor, master] = await Promise.all([
    getPiutang(), getRiwayatAmbil(), getRiwayatSetor(), getMasterRingkas(),
  ]);
  const saldoById: Record<string, number> = Object.fromEntries(
    piutang.perPedagang.map((p) => [p.id, p.saldo])
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page">Pedagang &amp; Piutang</h1>
          <p className="page-sub">Piutang = total pengambilan − total setoran. Pedagang tidak masuk aplikasi; pencatatan tetap oleh Anda.</p>
        </div>
        <TerimaSetoran pedagang={master.pedagang} saldoById={saldoById} />
      </div>

      <div className="facts">
        <span className="fact">Total piutang: <b>{fmtRupiah(piutang.total)}</b></span>
        <span className="fact">Pedagang berpiutang: <b>{fmtAngka(piutang.perPedagang.filter((p) => p.saldo > 0).length)}</b></span>
      </div>

      <div className="table-wrap">
        <table style={{ minWidth: 680 }}>
          <thead><tr>
            <th>Pedagang</th><th>Kontak</th><th className="r">Total ambil</th>
            <th className="r">Total setoran</th><th className="r">Saldo piutang</th><th></th>
          </tr></thead>
          <tbody>
            {piutang.perPedagang.length === 0 && <tr><td colSpan={6}><span className="sub">Belum ada pedagang terdaftar.</span></td></tr>}
            {piutang.perPedagang.map((p) => (
              <tr key={p.id}>
                <td><b>{p.nama}</b></td>
                <td>{p.kontak ?? <span className="sub">—</span>}</td>
                <td className="r num">{fmtRupiah(p.totalAmbil)}</td>
                <td className="r num">{fmtRupiah(p.totalSetor)}</td>
                <td className="r num">
                  <b>{fmtRupiah(p.saldo)}</b>{" "}
                  {p.totalAmbil > 0 && p.saldo === 0 && <span className="badge success">Lunas</span>}
                </td>
                <td style={{ textAlign: "right" }}>
                  <TerimaSetoran
                    pedagang={piutang.perPedagang.map((q) => ({ id: q.id, nama: q.nama }))}
                    saldoById={saldoById}
                    defaultPedagangId={p.id}
                    className="btn ghost small"
                    label="Terima setoran"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section-head">
        <h2 className="card-title">Setoran terbaru</h2>
        <span className="badge neutral">{setor.length} terakhir</span>
      </div>
      <div className="table-wrap">
        <table style={{ minWidth: 480 }}>
          <thead><tr><th>Tanggal</th><th>Pedagang</th><th className="r">Nominal</th><th>Catatan</th></tr></thead>
          <tbody>
            {setor.length === 0 && <tr><td colSpan={4}><span className="sub">Belum ada setoran.</span></td></tr>}
            {setor.slice(0, 10).map((x) => (
              <tr key={x.id}>
                <td><b>{fmtTanggal(x.tanggal)}</b></td>
                <td>{x.pedagang.nama}</td>
                <td className="r num"><b>{fmtRupiah(Number(x.nominal))}</b></td>
                <td>{x.catatan ?? <span className="sub">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
