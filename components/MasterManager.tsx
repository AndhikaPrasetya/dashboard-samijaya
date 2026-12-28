"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Item = { id: string; nama: string; kontak?: string | null };
type Grup = {
  jenis: "supplier" | "pekerja" | "pembungkus" | "pedagang";
  label: string;
  desc: string;
  adaKontak: boolean;
  items: Item[];
};

/* Kelola master data: tambah + hapus (dipakai di transaksi tidak bisa dihapus — server menolak 409) */
export default function MasterManager({ groups }: { groups: Grup[] }) {
  const router = useRouter();
  const [nama, setNama] = useState<Record<string, string>>({});
  const [kontak, setKontak] = useState<Record<string, string>>({});
  const [konfirmId, setKonfirmId] = useState<string | null>(null);
  const [err, setErr] = useState<Record<string, string | null>>({});
  const [loading, setLoading] = useState<string | null>(null);

  async function tambah(g: Grup) {
    const key = g.jenis;
    setLoading(key);
    setErr((e) => ({ ...e, [key]: null }));
    try {
      const res = await fetch(`/api/master/${g.jenis}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama: nama[key] ?? "", kontak: g.adaKontak ? kontak[key] || null : null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setErr((e) => ({ ...e, [key]: data.error ?? "Gagal menambah." })); return; }
      setNama((n) => ({ ...n, [key]: "" }));
      setKontak((k) => ({ ...k, [key]: "" }));
      router.refresh();
    } catch {
      setErr((e) => ({ ...e, [key]: "Tidak bisa terhubung ke server." }));
    } finally {
      setLoading(null);
    }
  }

  async function hapus(g: Grup, id: string) {
    setLoading(id);
    setErr((e) => ({ ...e, [g.jenis]: null }));
    try {
      const res = await fetch(`/api/master/${g.jenis}?id=${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setErr((e) => ({ ...e, [g.jenis]: data.error ?? "Gagal menghapus." })); return; }
      router.refresh();
    } catch {
      setErr((e) => ({ ...e, [g.jenis]: "Tidak bisa terhubung ke server." }));
    } finally {
      setKonfirmId(null);
      setLoading(null);
    }
  }

  return (
    <div className="master-grid">
      {groups.map((g) => (
        <div className="card card-pad" key={g.jenis}>
          <div className="section-head" style={{ margin: "0 0 10px" }}>
            <div>
              <h2 className="card-title">{g.label}</h2>
              <p className="page-sub" style={{ marginTop: 2 }}>{g.desc}</p>
            </div>
            <span className="badge neutral">{g.items.length}</span>
          </div>
          <div className="table-wrap" style={{ maxHeight: 320, overflowY: "auto" }}>
            <table style={{ minWidth: 0 }}>
              <tbody>
                {g.items.length === 0 && (
                  <tr><td><span className="sub">Belum ada data.</span></td></tr>
                )}
                {g.items.map((it) => (
                  <tr key={it.id}>
                    <td><b>{it.nama}</b>{it.kontak && <div className="sub">{it.kontak}</div>}</td>
                    <td style={{ width: 1, whiteSpace: "nowrap" }}>
                      {konfirmId === it.id ? (
                        <span style={{ display: "inline-flex", gap: 6 }}>
                          <button type="button" className="btn ghost small" style={{ color: "var(--danger)", borderColor: "var(--danger)" }} disabled={loading === it.id} onClick={() => hapus(g, it.id)}>Ya, hapus</button>
                          <button type="button" className="btn ghost sm" onClick={() => setKonfirmId(null)}>Batal</button>
                        </span>
                      ) : (
                        <button type="button" className="btn ghost small" onClick={() => setKonfirmId(it.id)}>Hapus</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <form
            style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}
            onSubmit={(e) => { e.preventDefault(); if ((nama[g.jenis] ?? "").trim()) tambah(g); }}
          >
            <input
              type="text"
              placeholder="Nama"
              value={nama[g.jenis] ?? ""}
              onChange={(e) => setNama((n) => ({ ...n, [g.jenis]: e.target.value }))}
              style={{ flex: "1 1 110px" }}
            />
            {g.adaKontak && (
              <input
                type="text"
                placeholder="Kontak (opsional)"
                value={kontak[g.jenis] ?? ""}
                onChange={(e) => setKontak((k) => ({ ...k, [g.jenis]: e.target.value }))}
                style={{ flex: "1 1 110px" }}
              />
            )}
            <button type="submit" className="btn primary small" disabled={loading === g.jenis}>
              {loading === g.jenis ? "…" : "+ Tambah"}
            </button>
          </form>
          {err[g.jenis] && <p style={{ color: "var(--danger)", fontWeight: 600, fontSize: 12.5, marginTop: 8 }}>{err[g.jenis]}</p>}
        </div>
      ))}
    </div>
  );
}
