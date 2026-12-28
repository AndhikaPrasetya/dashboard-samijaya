import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pembelianSchema, zodErrors } from "@/lib/validations";
import { awalHari } from "@/lib/format";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = pembelianSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid.", detail: zodErrors(parsed.error) }, { status: 400 });
  }
  const d = parsed.data;
  const supplier = await prisma.supplier.findUnique({ where: { id: d.supplierId } });
  if (!supplier) return NextResponse.json({ error: "Supplier tidak ditemukan." }, { status: 400 });

  const data = await prisma.pembelian.create({
    data: {
      tanggal: awalHari(d.tanggal),
      supplierId: d.supplierId,
      jumlahKg: d.jumlahKg,
      hargaTotal: d.hargaTotal.toFixed(2),
      catatan: d.catatan || null,
    },
  });
  return NextResponse.json({ ok: true, id: data.id });
}
