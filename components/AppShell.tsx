"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

const GRUP = [
  {
    label: null as string | null,
    item: [
      { href: "/", label: "Dashboard" },
      { href: "/hari", label: "Hari Ini" },
    ],
  },
  {
    label: "Operasional",
    item: [
      { href: "/penggorengan", label: "Penggorengan" },
      { href: "/pembungkusan", label: "Pembungkusan" },
      { href: "/pengambilan", label: "Pengambilan" },
      { href: "/setoran", label: "Setoran" },
    ],
  },
  {
    label: "Inventory",
    item: [{ href: "/stok", label: "Stok Gudang" }],
  },
  {
    label: "Data & laporan",
    item: [
      { href: "/pedagang", label: "Pedagang & Piutang" },
      { href: "/laporan", label: "Laporan" },
      { href: "/master", label: "Master Data" },
    ],
  },
];

function tanggalTopbar() {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());
}

export default function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [tgl, setTgl] = useState<string>("");

  useEffect(() => { setTgl(tanggalTopbar()); }, [path]);
  useEffect(() => { setOpen(false); }, [path]);

  return (
    <div className="app">
      <aside className={`sidebar${open ? " open" : ""}`} id="sidebar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">K</div>
          <div>
            <div className="brand-name">Dashboard Kerupuk</div>
            <div className="brand-sub">Distributor · Gudang</div>
          </div>
        </div>
        <nav>
          {GRUP.map((g, i) => (
            <div key={i}>
              {g.label && <div className="nav-label">{g.label}</div>}
              {g.item.map((it) => (
                <Link
                  key={it.href}
                  href={it.href}
                  className="nav-item"
                  aria-current={path === it.href ? "page" : undefined}
                >
                  {it.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <span className="topbar-badge">Menu = kategori, bukan tugas</span>
        </div>
      </aside>
      <div className={`scrim${open ? " show" : ""}`} onClick={() => setOpen(false)} />
      <div className="main">
        <header className="topbar">
          <button
            type="button"
            className="btn btn-menu"
            aria-label="Buka menu"
            onClick={() => setOpen(true)}
          >☰ Menu</button>
          <span className="topbar-date" suppressHydrationWarning>{tgl}</span>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
