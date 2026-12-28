import { getStok, getRiwayatGoreng, getMasterRingkas } from "@/lib/data";
import { fmtAngka, fmtRupiah, fmtTanggal, KW } from "@/lib/format";
import { CatatGoreng } from "@/components/forms";

export const dynamic = "force-dynamic";

export default async function PenggorenganPage() {
  const [stok, riwayat, master] = await Promise.all([
    getStok(), getRiwayatGoreng(), getMasterRingkas(),
  ]);
  const totalBiaya = riwayat.reduce((a, x) => a + Number(x.totalBiaya), 0);
  const totalKw = riwayat.reduce((a, x) => a + x.jumlahKg, 0) / KW;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page">Penggorengan</h1>
          <p className="page-sub">Upah {fmtRupiah(29000)}/kwintal dibagi rata ke pekerja hadir, ditambah makan {fmtRupiah(12000)} dan air {fmtRupiah(6000)} per orang.</p>
        </div>
        <CatatGoreng pekerja={master.pekerja} stokMentahKg={stok.mentahKg} />
      </div>

      <div className="facts">
        <span className="fact">Stok mentah sekarang: <b>{fmtAngka(stok.mentahKg)} kg</b></span>
        <span className="fact">Total digoreng: <b>{fmtAngka(totalKw, 1)} kwintal</b></span>
        <span className="fact">Total biaya: <b>{fmtRupiah(totalBiaya)}</b></span>
      </div>

      <div className="table-wrap">
        <table style={{ minWidth: 640 }}>
          <thead><tr>
            <th>Tanggal</th><th>Digoreng</th><th className="r">Hasil matang</th>
            <th>Pekerja</th><th className="r">Biaya total</th><th>Catatan</th>
          </tr></thead>
          <tbody>
            {riwayat.length === 0 && <tr><td colSpan={6}><span className="sub">Belum ada penggorengan tercatat.</span></td></tr>}
            {riwayat.map((x) => (
              <tr key={x.id}>
                <td><b>{fmtTanggal(x.tanggal)}</b></td>
                <td className="num">{fmtAngka(x.jumlahKg / KW, 1)} kwintal ({fmtAngka(x.jumlahKg)} kg)</td>
                <td className="r num">{fmtAngka(x.hasilKg)} kg</td>
                <td>
                  {x.pekerja.map((gp) => (
                    <div key={gp.id}><b>{gp.nama}</b> <span className="sub num">upah {fmtRupiah(Number(gp.upah))}</span></div>
                  ))}
                </td>
                <td className="r num"><b>{fmtRupiah(Number(x.totalBiaya))}</b></td>
                <td>{x.catatan ?? <span className="sub">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
