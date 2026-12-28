import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ambilSchema, zodErrors } from "@/lib/validations";
import { awalHari, HARGA_KERUPUK } from "@/lib/format";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = ambilSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid.", detail: zodErrors(parsed.error) }, { status: 400 });
  }
  const d = parsed.data;
  const totalBungkus = d.jumlah2000 + d.jumlah5000;
  if (totalBungkus <= 0) {
    return NextResponse.json({ error: "Isi minimal satu jenis kerupuk." }, { status: 400 });
  }

  const pedagang = await prisma.pedagang.findUnique({ where: { id: d.pedagangId } });
  if (!pedagang) return NextResponse.json({ error: "Pedagang tidak ditemukan." }, { status: 400 });

  // Stok terbungkus = Σ dibungkus − Σ diambil
  const [bungkusMasuk, ambilKeluar] = await Promise.all([
    prisma.pembungkusan.aggregate({ _sum: { jumlahBungkus: true } }),
    prisma.pengambilan.aggregate({ _sum: { jumlah2000: true, jumlah5000: true } }),
  ]);
  const stokBungkus =
    (bungkusMasuk._sum.jumlahBungkus ?? 0) -
    ((ambilKeluar._sum.jumlah2000 ?? 0) + (ambilKeluar._sum.jumlah5000 ?? 0));
  if (totalBungkus > stokBungkus) {
    return NextResponse.json(
      { error: `Stok terbungkus tidak cukup — tersedia ${stokBungkus.toLocaleString("id-ID")} bungkus.` },
      { status: 409 }
    );
  }

  const total = totalBungkus > 0
    ? d.jumlah2000 * HARGA_KERUPUK["2000"] + d.jumlah5000 * HARGA_KERUPUK["5000"]
    : 0;

  const data = await prisma.pengambilan.create({
    data: {
      tanggal: awalHari(d.tanggal),
      pedagangId: d.pedagangId,
      jumlah2000: d.jumlah2000,
      jumlah5000: d.jumlah5000,
      total: total.toFixed(2),
      catatan: d.catatan || null,
    },
  });
  return NextResponse.json({ ok: true, id: data.id });
}
