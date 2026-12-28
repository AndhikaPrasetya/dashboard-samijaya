/* Format Indonesia: rupiah tanpa desimal kecuali ada pecahan (Rp19.333,33) */
export function fmtRupiah(n: number): string {
  const fraksi = Math.abs(n % 1) > 0.0001 ? 2 : 0;
  const tanda = n < 0 ? "−" : "";
  return (
    tanda +
    "Rp" +
    new Intl.NumberFormat("id-ID", {
      minimumFractionDigits: fraksi,
      maximumFractionDigits: 2,
    }).format(Math.abs(n))
  );
}

export function fmtAngka(n: number, desimal = 0): string {
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: desimal,
    maximumFractionDigits: desimal,
  }).format(n);
}

/* Tanggal disimpan sebagai UTC tengah malam — tampilkan dengan timeZone UTC agar tak bergeser */
export function fmtTanggal(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).format(date);
}

/* "Hari ini" versi Asia/Jakarta → "YYYY-MM-DD" */
export function tanggalHariIni(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}

export function awalHari(iso: string): Date {
  return new Date(iso + "T00:00:00.000Z");
}

export function akhirHari(iso: string): Date {
  return new Date(iso + "T23:59:59.999Z");
}

export const KW = 100; // 1 kwintal = 100 kg
export const UPAH_PER_KWINTAL = 29000;
export const MAKAN_PER_ORANG = 12000;
export const AIR_PER_ORANG = 6000;
export const HARGA_KERUPUK = { "2000": 2000, "5000": 5000 } as const;
