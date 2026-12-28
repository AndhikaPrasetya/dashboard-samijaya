"use client";

import { useEffect, type ReactNode } from "react";

/* Shell modal — gaya identik prototipe (.modal-backdrop.show) */
export default function Modal({
  open, onClose, title, sub, children, maxW,
}: {
  open: boolean; onClose: () => void; title: string;
  sub?: string; children: ReactNode; maxW?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="modal-backdrop show"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal" style={maxW ? { maxWidth: maxW } : undefined} role="dialog" aria-modal="true" aria-label={title}>
        <h3>{title}</h3>
        {sub && <p className="msub">{sub}</p>}
        {children}
      </div>
    </div>
  );
}
