import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bungkusSchema, zodErrors } from "@/lib/validations";
import { awalHari } from "@/lib/format";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = bungkusSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid.", detail: zodErrors(parsed.error) }, { status: 400 });
  }
  const d = parsed.data;

  const pembungkus = await prisma.pembungkus.findUnique({ where: { id: d.pembungkusId } });
  if (!pembungkus) return NextResponse.json({ error: "Pembungkus tidak ditemukan." }, { status: 400 });

  // Stok matang = Σ hasil goreng − Σ kg dipakai
  const [gorengMasuk, bungkusKeluar] = await Promise.all([
    prisma.penggorengan.aggregate({ _sum: { hasilKg: true } }),
    prisma.pembungkusan.aggregate({ _sum: { kgDipakai: true } }),
  ]);
  const stokMatang = (gorengMasuk._sum.hasilKg ?? 0) - (bungkusKeluar._sum.kgDipakai ?? 0);
  if (d.kgDipakai > stokMatang + 0.0001) {
    return NextResponse.json(
      { error: `Stok matang tidak cukup — tersedia ${stokMatang.toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg.` },
      { status: 409 }
    );
  }

  const data = await prisma.pembungkusan.create({
    data: {
      tanggal: awalHari(d.tanggal),
      pembungkusId: d.pembungkusId,
      jumlahBungkus: d.jumlahBungkus,
      kgDipakai: d.kgDipakai,
      catatan: d.catatan || null,
    },
  });
  return NextResponse.json({ ok: true, id: data.id });
}
