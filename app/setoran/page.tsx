import { getRiwayatSetor, getPiutang, getMasterRingkas } from "@/lib/data";
import { fmtAngka, fmtRupiah, fmtTanggal } from "@/lib/format";
import { TerimaSetoran } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function SetoranPage() {
  const [riwayat, piutang, master] = await Promise.all([
    getRiwayatSetor(), getPiutang(), getMasterRingkas(),
  ]);
  const totalSetor = riwayat.reduce((a, x) => a + Number(x.nominal), 0);
  const saldoById: Record<string, number> = Object.fromEntries(
    piutang.perPedagang.map((p) => [p.id, p.saldo])
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page">Setoran</h1>
          <p className="page-sub">Hasil penjualan yang disetor pedagang — boleh sebagian atau penuh, piutang otomatis berkurang.</p>
        </div>
        <TerimaSetoran pedagang={master.pedagang} saldoById={saldoById} />
      </div>

      <div className="facts">
        <span className="fact">Total setoran: <b>{fmtRupiah(totalSetor)}</b></span>
        <span className="fact">Piutang tersisa: <b>{fmtRupiah(piutang.total)}</b></span>
      </div>

      <div className="table-wrap">
        <table style={{ minWidth: 560 }}>
          <thead><tr>
            <th>Tanggal</th><th>Pedagang</th><th className="r">Nominal</th><th>Catatan</th>
          </tr></thead>
          <tbody>
            {riwayat.length === 0 && <tr><td colSpan={4}><span className="sub">Belum ada setoran tercatat.</span></td></tr>}
            {riwayat.map((x) => (
              <tr key={x.id}>
                <td><b>{fmtTanggal(x.tanggal)}</b></td>
                <td>{x.pedagang.nama}</td>
                <td className="r num"><b>{fmtRupiah(Number(x.nominal))}</b></td>
                <td>{x.catatan ?? <span className="sub">—</span>}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ fontWeight: 800 }}>
              <td colSpan={2}>Total</td>
              <td className="r num">{fmtRupiah(totalSetor)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </>
  );
}
