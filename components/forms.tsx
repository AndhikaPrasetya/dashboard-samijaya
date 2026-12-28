"use client";

/* Form dialog pencatatan — logika dihitung live seperti prototipe,
   validasi server-side di API route (termasuk batas stok). */
import { useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "./Modal";
import {
  fmtRupiah, fmtAngka, tanggalHariIni,
  KW, UPAH_PER_KWINTAL, MAKAN_PER_ORANG, AIR_PER_ORANG, HARGA_KERUPUK,
} from "@/lib/format";

export type Master = { id: string; nama: string };

/* ---------- util ---------- */
function F({ label, err, children, help }: { label: string; err?: string; children: React.ReactNode; help?: React.ReactNode }) {
  return (
    <div className={`field${err ? " invalid" : ""}`}>
      <label>{label}</label>
      {children}
      {help}
      {err && <p className="err">{err}</p>}
    </div>
  );
}

function useSimpan(url: string, tutup: () => void) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function simpan(payload: Record<string, unknown>) {
    setLoading(true); setError(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) { setError(data.error ?? "Gagal menyimpan."); return; }
      tutup();
      router.refresh();
    } catch {
      setError("Tidak bisa terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }
  return { simpan, loading, error, setError };
}

/* Toggle satuan kg / kwintal */
function UnitSeg({ unit, setUnit }: { unit: "kg" | "kw"; setUnit: (u: "kg" | "kw") => void }) {
  return (
    <div className="seg" role="group" aria-label="Satuan">
      <button type="button" aria-pressed={unit === "kg"} onClick={() => setUnit("kg")}>kg</button>
      <button type="button" aria-pressed={unit === "kw"} onClick={() => setUnit("kw")}>kwintal</button>
    </div>
  );
}

function BtnRow({ onCancel, simpanLabel, loading, disabled }: {
  onCancel: () => void; simpanLabel: string; loading: boolean; disabled?: boolean;
}) {
  return (
    <div className="btn-row">
      <button type="button" className="btn ghost" onClick={onCancel}>Batal</button>
      <button type="submit" className="btn primary" disabled={loading || disabled}>
        {loading ? "Menyimpan…" : simpanLabel}
      </button>
    </div>
  );
}

/* ============ PEMBELIAN ============ */
export function CatatPembelian({ suppliers, label = "+ Catat Pembelian", className = "btn primary" }: {
  suppliers: Master[]; label?: string; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tanggal, setTanggal] = useState(tanggalHariIni());
  const [supplierId, setSupplierId] = useState("");
  const [jumlah, setJumlah] = useState("");
  const [unit, setUnit] = useState<"kg" | "kw">("kg");
  const [harga, setHarga] = useState("");
  const [catatan, setCatatan] = useState("");
  const { simpan, loading, error } = useSimpan("/api/pembelian", () => setOpen(false));

  const kg = jumlah === "" ? 0 : unit === "kg" ? Number(jumlah) : Number(jumlah) * KW;
  const perKg = kg > 0 && Number(harga) > 0 ? Number(harga) / kg : null;
  const err: Record<string, string> = {};
  if (!supplierId) err.supplier = "Pilih supplier.";
  if (kg <= 0) err.jumlah = "Jumlah harus lebih dari 0.";
  if (Number(harga) <= 0) err.harga = "Harga total harus lebih dari 0.";

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{label}</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Kerupuk mentah masuk" sub="Stok mentah bertambah setelah disimpan.">
        <form noValidate onSubmit={(e) => { e.preventDefault(); if (Object.keys(err).length === 0) simpan({ tanggal, supplierId, jumlahKg: kg, hargaTotal: Number(harga), catatan: catatan || null }); }}>
          <F label="Supplier" err={err.supplier}>
            <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
              <option value="">— pilih supplier —</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.nama}</option>)}
            </select>
          </F>
          <F label="Tanggal" err={err.tanggal}>
            <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
          </F>
          <F label="Jumlah kerupuk mentah" err={err.jumlah}>
            <div className="unit-row">
              <input type="number" min="0" step="any" inputMode="decimal" placeholder={unit === "kg" ? "Contoh: 500" : "Contoh: 5"}
                value={jumlah} onChange={(e) => setJumlah(e.target.value)} />
              <UnitSeg unit={unit} setUnit={setUnit} />
            </div>
          </F>
          <F label="Harga total" err={err.harga}
            help={perKg ? <p className="help">Per kg: <b className="num">{fmtRupiah(perKg)}</b></p> : <p className="help">Per kg dihitung otomatis setelah diisi.</p>}>
            <input type="number" min="0" step="any" inputMode="numeric" placeholder="Contoh: 1500000" value={harga} onChange={(e) => setHarga(e.target.value)} />
          </F>
          <F label="Catatan (opsional)">
            <textarea placeholder="Misal: kualitas A, kirim sore" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
          </F>
          {error && <p className="calc-note" style={{ color: "var(--danger)", fontWeight: 600 }}>{error}</p>}
          <BtnRow onCancel={() => setOpen(false)} simpanLabel="Simpan Pembelian" loading={loading} />
        </form>
      </Modal>
    </>
  );
}

/* ============ PENGGORENGAN ============ */
export function CatatGoreng({ pekerja, stokMentahKg, label = "+ Catat Penggorengan", className = "btn primary" }: {
  pekerja: Master[]; stokMentahKg: number; label?: string; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tanggal, setTanggal] = useState(tanggalHariIni());
  const [jumlah, setJumlah] = useState("");
  const [unit, setUnit] = useState<"kg" | "kw">("kg");
  const [hasil, setHasil] = useState("");
  const [dipilih, setDipilih] = useState<Set<string>>(new Set());
  const [catatan, setCatatan] = useState("");
  const { simpan, loading, error } = useSimpan("/api/goreng", () => setOpen(false));

  const kg = jumlah === "" ? 0 : unit === "kg" ? Number(jumlah) : Number(jumlah) * KW;
  const n = dipilih.size;
  const kw = kg / KW;
  const upah = kw * UPAH_PER_KWINTAL;
  const makan = n * MAKAN_PER_ORANG;
  const air = n * AIR_PER_ORANG;
  const total = upah + makan + air;

  const err: Record<string, string> = {};
  if (kg <= 0) err.jumlah = "Jumlah digoreng harus lebih dari 0.";
  else if (kg > stokMentahKg) err.jumlah = `Melebihi stok mentah (${fmtAngka(stokMentahKg)} kg).`;
  if (hasil !== "" && Number(hasil) > kg) err.hasil = "Hasil matang lebih besar dari jumlah digoreng.";
  if (n < 1) err.pekerja = "Pilih minimal 1 pekerja.";

  const toggle = (id: string) => setDipilih((s) => { const t = new Set(s); if (t.has(id)) t.delete(id); else t.add(id); return t; });

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{label}</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Penggorengan"
        sub="Pilih pekerja yang hadir — upah otomatis dibagi rata. (Revisi PRD v1.2)" maxW={520}>
        <form noValidate onSubmit={(e) => {
          e.preventDefault();
          if (Object.keys(err).length === 0)
            simpan({ tanggal, jumlahKg: kg, hasilKg: hasil === "" ? 0 : Number(hasil), pekerjaIds: [...dipilih], catatan: catatan || null });
        }}>
          <F label="Tanggal penggorengan">
            <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
          </F>
          <F label="Jumlah kerupuk yang digoreng" err={err.jumlah}
            help={<p className="help">1 kwintal = 100 kg. Stok mentah: <b className="num">{fmtAngka(stokMentahKg)} kg</b></p>}>
            <div className="unit-row">
              <input type="number" min="0" step="any" inputMode="decimal" placeholder={unit === "kg" ? "Contoh: 200" : "Contoh: 2"}
                value={jumlah} onChange={(e) => setJumlah(e.target.value)} />
              <UnitSeg unit={unit} setUnit={setUnit} />
            </div>
          </F>
          <F label="Hasil kerupuk matang (kg) (opsional)" err={err.hasil}>
            <input type="number" min="0" step="any" inputMode="decimal" placeholder="Contoh: 196" value={hasil} onChange={(e) => setHasil(e.target.value)} />
          </F>
          <F label="Pekerja yang ikut menggoreng" err={err.pekerja}
            help={<p className="help" style={n ? undefined : { fontWeight: 600 }}>
              {n ? `${n} orang dipilih` : "Belum ada pekerja dipilih — jumlah dihitung otomatis."}
            </p>}>
            <div className="chips-worker" role="group" aria-label="Pilih pekerja yang hadir">
              {pekerja.map((p) => (
                <label className="wopt" key={p.id}>
                  <input type="checkbox" checked={dipilih.has(p.id)} onChange={() => toggle(p.id)} />
                  <span>{p.nama}</span>
                </label>
              ))}
            </div>
          </F>
          <F label="Catatan (opsional)">
            <textarea placeholder="Misal: susut 4 kg, minyak baru 5 liter" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
          </F>
          <div className="calc" aria-live="polite">
            <div className="cap"><h3>Ringkasan biaya</h3><span className="badge neutral">Otomatis</span></div>
            <div className="calc-row"><span className="k">Digoreng</span><span className="v num">{fmtAngka(kw, 1)} kwintal ({fmtAngka(kg)} kg)</span></div>
            <div className="calc-row"><span className="k">Pekerja hadir</span><span className="v num">{n} orang</span></div>
            <div className="calc-row"><span className="k">Total upah (kwintal × {fmtRupiah(UPAH_PER_KWINTAL)})</span><span className="v num">{fmtRupiah(upah)}</span></div>
            <div className="calc-row"><span className="k">Upah per pekerja (÷ hadir)</span><span className="v num">{n ? fmtRupiah(upah / n) : "—"}</span></div>
            <div className="calc-row"><span className="k">Makan (× {fmtRupiah(MAKAN_PER_ORANG)})</span><span className="v num">{fmtRupiah(makan)}</span></div>
            <div className="calc-row"><span className="k">Air minum (× {fmtRupiah(AIR_PER_ORANG)})</span><span className="v num">{fmtRupiah(air)}</span></div>
            <div className="calc-row total"><span className="k">Total biaya</span><span className="v num">{fmtRupiah(total)}</span></div>
          </div>
          {error && <p className="calc-note" style={{ color: "var(--danger)", fontWeight: 600 }}>{error}</p>}
          <BtnRow onCancel={() => setOpen(false)} simpanLabel="Simpan Penggorengan" loading={loading} />
        </form>
      </Modal>
    </>
  );
}

/* ============ PEMBUNGKUSAN ============ */
export function CatatBungkus({ pembungkus, stokMatangKg, stokBungkus, label = "+ Catat Pembungkusan", className = "btn primary" }: {
  pembungkus: Master[]; stokMatangKg: number; stokBungkus: number; label?: string; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tanggal, setTanggal] = useState(tanggalHariIni());
  const [pembungkusId, setPembungkusId] = useState("");
  const [jumlah, setJumlah] = useState("");
  const [kg, setKg] = useState("");
  const [catatan, setCatatan] = useState("");
  const { simpan, loading, error } = useSimpan("/api/bungkus", () => setOpen(false));

  const err: Record<string, string> = {};
  if (!pembungkusId) err.pembungkus = "Pilih pembungkus.";
  if (Number(jumlah) <= 0) err.jumlah = "Jumlah bungkus harus lebih dari 0.";
  if (kg !== "" && Number(kg) > stokMatangKg) err.kg = `Berat melebihi stok matang (${fmtAngka(stokMatangKg)} kg).`;

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{label}</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Pembungkusan" sub="Hasil bungkus per orang menjadi dasar upah pembungkus.">
        <form noValidate onSubmit={(e) => {
          e.preventDefault();
          if (Object.keys(err).length === 0)
            simpan({ tanggal, pembungkusId, jumlahBungkus: Number(jumlah), kgDipakai: kg === "" ? 0 : Number(kg), catatan: catatan || null });
        }}>
          <F label="Tanggal">
            <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
          </F>
          <F label="Nama pembungkus" err={err.pembungkus}>
            <select value={pembungkusId} onChange={(e) => setPembungkusId(e.target.value)}>
              <option value="">— pilih pembungkus —</option>
              {pembungkus.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </select>
          </F>
          <div className="two-col">
            <F label="Jumlah bungkus" err={err.jumlah}>
              <input type="number" min="0" step="1" inputMode="numeric" placeholder="Contoh: 120" value={jumlah} onChange={(e) => setJumlah(e.target.value)} />
            </F>
            <F label="Berat dibungkus (kg) (opsional)" err={err.kg}>
              <input type="number" min="0" step="any" inputMode="decimal" placeholder="Contoh: 120" value={kg} onChange={(e) => setKg(e.target.value)} />
            </F>
          </div>
          <F label="Catatan / jenis (opsional)">
            <textarea placeholder="Misal: ukuran besar, kemasan hitam" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
          </F>
          <div className="calc">
            <div className="calc-row"><span className="k">Stok matang</span><span className="v num">{fmtAngka(stokMatangKg)} kg</span></div>
            <div className="calc-row total"><span className="k">Stok terbungkus</span><span className="v num">{fmtAngka(stokBungkus)} bungkus</span></div>
          </div>
          {error && <p className="calc-note" style={{ color: "var(--danger)", fontWeight: 600 }}>{error}</p>}
          <BtnRow onCancel={() => setOpen(false)} simpanLabel="Simpan Pembungkusan" loading={loading} />
        </form>
      </Modal>
    </>
  );
}

/* ============ PENGAMBILAN ============ */
export function CatatAmbil({ pedagang, stokBungkus, label = "+ Catat Pengambilan", className = "btn primary", defaultPedagangId }: {
  pedagang: Master[]; stokBungkus: number; label?: string; className?: string; defaultPedagangId?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tanggal, setTanggal] = useState(tanggalHariIni());
  const [pedagangId, setPedagangId] = useState(defaultPedagangId ?? "");
  const [q1, setQ1] = useState("");
  const [q2, setQ2] = useState("");
  const { simpan, loading, error } = useSimpan("/api/ambil", () => setOpen(false));

  const s1 = (Number(q1) || 0) * HARGA_KERUPUK["2000"];
  const s2 = (Number(q2) || 0) * HARGA_KERUPUK["5000"];
  const totalBungkus = (Number(q1) || 0) + (Number(q2) || 0);
  const lebihStok = totalBungkus > stokBungkus;

  const err: Record<string, string> = {};
  if (!pedagangId) err.pedagang = "Pilih pedagang.";
  if (totalBungkus <= 0) err.jumlah = "Isi minimal satu jenis.";
  else if (lebihStok) err.jumlah = `Melebihi stok terbungkus (${fmtAngka(stokBungkus)} bungkus).`;

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{label}</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Pedagang ambil kerupuk" sub="Total otomatis menjadi piutang pedagang.">
        <form noValidate onSubmit={(e) => {
          e.preventDefault();
          if (Object.keys(err).length === 0)
            simpan({ tanggal, pedagangId, jumlah2000: Number(q1) || 0, jumlah5000: Number(q2) || 0 });
        }}>
          <F label="Pedagang" err={err.pedagang}>
            <select value={pedagangId} onChange={(e) => setPedagangId(e.target.value)}>
              <option value="">— pilih pedagang —</option>
              {pedagang.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
            </select>
          </F>
          <F label="Tanggal">
            <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
          </F>
          <div className="two-col">
            <F label="Kerupuk Rp2.000 (bungkus)">
              <input type="number" min="0" step="1" inputMode="numeric" placeholder="Contoh: 90" value={q1} onChange={(e) => setQ1(e.target.value)} />
            </F>
            <F label="Kerupuk Rp5.000 (bungkus)">
              <input type="number" min="0" step="1" inputMode="numeric" placeholder="Contoh: 30" value={q2} onChange={(e) => setQ2(e.target.value)} />
            </F>
          </div>
          {err.jumlah && <p className="calc-note" style={{ color: "var(--danger)", fontWeight: 600 }}>{err.jumlah}</p>}
          <div className="calc" aria-live="polite">
            <div className="calc-row"><span className="k">Stok terbungkus saat ini</span><span className="v num">{fmtAngka(stokBungkus)} bungkus</span></div>
            <div className="calc-row"><span className="k">Subtotal Rp2.000</span><span className="v num">{fmtRupiah(s1)}</span></div>
            <div className="calc-row"><span className="k">Subtotal Rp5.000</span><span className="v num">{fmtRupiah(s2)}</span></div>
            <div className="calc-row total"><span className="k">Total → piutang</span><span className="v num">{fmtRupiah(s1 + s2)}</span></div>
          </div>
          {error && <p className="calc-note" style={{ color: "var(--danger)", fontWeight: 600 }}>{error}</p>}
          <BtnRow onCancel={() => setOpen(false)} simpanLabel="Simpan Pengambilan" loading={loading} />
        </form>
      </Modal>
    </>
  );
}

/* ============ SETORAN ============ */
export function TerimaSetoran({ pedagang, saldoById, defaultPedagangId, label = "+ Terima Setoran", className = "btn primary" }: {
  pedagang: Master[]; saldoById: Record<string, number>;
  defaultPedagangId?: string; label?: string; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tanggal, setTanggal] = useState(tanggalHariIni());
  const [pedagangId, setPedagangId] = useState(defaultPedagangId ?? "");
  const [nominal, setNominal] = useState("");
  const [catatan, setCatatan] = useState("");
  const [konfirmasi, setKonfirmasi] = useState(false);
  const { simpan, loading, error, setError } = useSimpan("/api/setor", () => setOpen(false));

  const saldo = saldoById[pedagangId] ?? 0;
  const bayar = Number(nominal) || 0;
  const lebih = bayar > saldo && saldo >= 0 && pedagangId !== "";

  const err: Record<string, string> = {};
  if (!pedagangId) err.pedagang = "Pilih pedagang.";
  if (bayar <= 0) err.nominal = "Nominal harus lebih dari 0.";

  const submit = () => simpan({ tanggal, pedagangId, nominal: bayar, catatan: catatan || null });

  const buka = () => { setKonfirmasi(false); setError(null); setOpen(true); };
  const tutup = () => setOpen(false);

  return (
    <>
      <button type="button" className={className} onClick={buka}>{label}</button>
      <Modal open={open} onClose={tutup} title="Setoran pedagang" sub="Boleh sebagian atau penuh — piutang otomatis berkurang.">
        <form noValidate onSubmit={(e) => {
          e.preventDefault();
          if (Object.keys(err).length > 0) return;
          if (lebih && !konfirmasi) { setKonfirmasi(true); return; }
          submit();
        }}>
          <div className="two-col">
            <F label="Pedagang" err={err.pedagang}>
              <select value={pedagangId} onChange={(e) => setPedagangId(e.target.value)}>
                <option value="">— pilih pedagang —</option>
                {pedagang.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
              </select>
            </F>
            <F label="Tanggal">
              <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
            </F>
          </div>
          <F label="Nominal setoran" err={err.nominal}
            help={pedagangId ? <p className="help">Saldo piutang <b className="num">{fmtRupiah(saldo)}</b></p> : <p className="help">Saldo piutang ditampilkan setelah memilih pedagang.</p>}>
            <input type="number" min="0" step="any" inputMode="numeric" placeholder="Contoh: 150000" value={nominal} onChange={(e) => setNominal(e.target.value)} />
          </F>
          <F label="Catatan (opsional)">
            <textarea placeholder="Misal: tunai, transfer BCA" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
          </F>
          <div className="calc">
            <div className="calc-row"><span className="k">Saldo sebelum</span><span className="v num">{pedagangId ? fmtRupiah(saldo) : "—"}</span></div>
            <div className="calc-row"><span className="k">Setoran ini</span><span className="v num">{fmtRupiah(bayar)}</span></div>
            <div className="calc-row total"><span className="k">Saldo setelah</span><span className="v num">{pedagangId ? fmtRupiah(saldo - bayar) : "—"}</span></div>
            {konfirmasi && lebih && (
              <p className="calc-note" style={{ color: "var(--warning)", fontWeight: 600 }}>
                Setoran melebihi saldo piutang ({fmtRupiah(bayar - saldo)} lebih). Kelebihan dicatat pada catatan — tetap simpan?
              </p>
            )}
          </div>
          {error && <p className="calc-note" style={{ color: "var(--danger)", fontWeight: 600 }}>{error}</p>}
          {konfirmasi && lebih ? (
            <div className="btn-row">
              <button type="button" className="btn ghost" onClick={() => setKonfirmasi(false)}>Perbaiki nominal</button>
              <button type="button" className="btn primary" disabled={loading} onClick={submit}>
                {loading ? "Menyimpan…" : "Ya, simpan"}
              </button>
            </div>
          ) : (
            <BtnRow onCancel={tutup} simpanLabel="Simpan Setoran" loading={loading} />
          )}
        </form>
      </Modal>
    </>
  );
}
