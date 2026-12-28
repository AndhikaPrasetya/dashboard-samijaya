import Link from "next/link";
import { getStok, getPiutang, getDataHariIni } from "@/lib/data";
import { fmtAngka, fmtRupiah, KW } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const [stok, piutang, hariIni] = await Promise.all([getStok(), getPiutang(), getDataHariIni()]);

  const kw = stok.mentahKg / KW;
  const cats: Array<[string, string, number, string]> = [
    ["Penggorengan", "/penggorengan", hariIni.goreng.length, "catatan"],
    ["Pembungkusan", "/pembungkusan", hariIni.bungkus.length, "catatan"],
    ["Pengambilan", "/pengambilan", hariIni.ambil.length, "catatan"],
    ["Setoran", "/setoran", hariIni.setor.length, "setoran"],
    ["Pembelian mentah", "/stok", hariIni.beli.length, "catatan"],
  ];

  const totalCatatan = cats.reduce((a, c) => a + c[2], 0);
  const urutPiutang = [...piutang.perPedagang].sort((a, b) => b.saldo - a.saldo);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page">Dashboard</h1>
          <p className="page-sub">Ringkasan posisi gudang, piutang, dan catatan hari ini.</p>
        </div>
      </div>

      <div className="stok-strip" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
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
        <div className="stok-pill">
          <div className="l">Total piutang</div>
          <div className="v">{fmtRupiah(piutang.total)}</div>
          <div className="l" style={{ fontWeight: 500 }}>{piutang.perPedagang.filter((p) => p.saldo > 0).length} pedagang berpiutang</div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="card card-pad">
          <div className="section-head" style={{ margin: "0 0 2px" }}>
            <h2 className="card-title">Catatan hari ini</h2>
            <span className="badge neutral">{totalCatatan} catatan</span>
          </div>
          {cats.map(([label, href, n, satuan]) => (
            <Link key={label} href={href} className="mini-step">
              <span>{label}</span>
              <span className="cnt">{n ? `${n} ${satuan}` : "—"}</span>
            </Link>
          ))}
        </div>

        <div className="card card-pad">
          <div className="section-head" style={{ margin: "0 0 8px" }}>
            <h2 className="card-title">Piutang pedagang</h2>
            <Link href="/pedagang" className="badge neutral" style={{ textDecoration: "none" }}>Lihat semua</Link>
          </div>
          {urutPiutang.length === 0 && <p className="page-sub">Belum ada pedagang terdaftar.</p>}
          {urutPiutang.map((p) => (
            <div className="prow" key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 2px", borderBottom: "1px solid var(--border)" }}>
              <span className="nm">{p.nama}</span>
              <span className="amt num" style={{ marginLeft: "auto", color: p.saldo > 0 ? "var(--text)" : "var(--success)" }}>
                {p.saldo > 0 ? fmtRupiah(p.saldo) : "Lunas"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
